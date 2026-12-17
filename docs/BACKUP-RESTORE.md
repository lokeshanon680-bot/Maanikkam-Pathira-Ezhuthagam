# Backup and restore guide

The Supabase free plan has **no scheduled backups**. Backups are manual.
Keep backups encrypted and outside the git repository. Never commit a `.dump`,
`.sql` export or `.csv` with customer data.

## 1. What to back up

| Item | Where it lives | How to back up |
|---|---|---|
| Database tables | Supabase Postgres `public` schema | `pg_dump` or Supabase dashboard backup/export |
| Admin auth users | Supabase Auth | Recreate or export from Authentication → Users; note user IDs |
| `admins` rows | `public.admins` | Included in the database dump |
| Worker code and site files | Git repository | Push `dev`; keep the tested commit hash |
| Worker environment variables | Hosting provider | Keep `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the provider's secret store; do not put the service role key in the Worker |
| Local `.env` secrets | Owner's computer only | Keep safe; never send in chat or commit |

There are no uploaded customer files or document scans in this system.

## 2. When to back up

- Before any deployment.
- Before any database migration or bulk edit.
- Before cleaning test data in production.
- On a regular schedule (for example, weekly and before month-end reports).
- Before changing office settings in bulk.

## 3. Backup with `pg_dump`

Get the database connection string from Supabase:
**Project Settings → Database → Connection string → URI**. Use the database
password saved when the project was created. Do not save this password in the
website `.env`.

```bash
pg_dump "postgresql://postgres:<DB_PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres" \
  --schema=public --format=custom --no-owner --no-privileges \
  --file="mpe-backup-$(date +%F).dump"
```

This backs up the `public` schema (tables, data, functions, RLS policies,
grants). Store the file in a safe place.

If `pg_dump` is not available on the computer, use the Supabase dashboard:
**Database → Backups** (if the plan shows it) or the SQL Editor to export the
needed tables. As a minimum, export `bookings`, `customers`, `grievances`,
`admins`, `services`, `office_settings`, `office_hours`, `office_holidays`,
`tokens`, `appointments`, `booking_status_history`, `audit_logs`.

## 4. Restore

Restore into a new Supabase project first when testing. Do not test a restore on
the live production database.

### Full schema + data restore to a new project

1. Create a new Supabase project in the same region.
2. Run `pg_restore` against the new project's database:

```bash
pg_restore --no-owner --no-privileges \
  --dbname="postgresql://postgres:<NEW_DB_PASSWORD>@db.<NEW_PROJECT_REF>.supabase.co:5432/postgres" \
  "mpe-backup-YYYY-MM-DD.dump"
```

3. Recreate admin auth users in **Authentication → Users** (or with the Admin
   API). `public.admins.id` must match `auth.users.id`. If user IDs change,
   update `admins` rows to the new IDs.
4. Put the new project URL and anon key into the Worker environment.
5. Run the verification steps in section 5.

### Data-only restore into the existing project

Use only when the schema is already correct.

```bash
pg_restore --data-only --disable-triggers --no-owner --no-privileges \
  --dbname="postgresql://postgres:<DB_PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres" \
  "mpe-backup-YYYY-MM-DD.dump"
```

Take a fresh backup before a data-only restore. A restore overwrites rows.

### SQL dump restore

If the backup is a `.sql` file, run it in the Supabase SQL Editor. If it
fails, stop and read the first error; do not edit the SQL blindly.

## 5. Verify a restore

- `GET /api/health` returns `ok: true`.
- `GET /api/services` returns 18 active services.
- Row counts in `bookings`, `customers`, `grievances`, `admins` match the backup.
- Anon key cannot read `bookings`, `customers`, `admins`, `audit_logs`,
  `private_fee` or `slot_capacity`.
- Owner can sign in at `/admin.html` and see existing bookings and grievances.
- Public booking and tracking work on a test phone number; delete the test row
  afterwards.
- `audit_logs` rows are present and readable by admins.

## 6. Admin CSV export (not a full backup)

The dashboard **Reports** tab downloads a bookings CSV for a date range. It is
useful for accounts, but it is **not** a full database backup. It does not
include customers, grievances, admin accounts, settings, audit logs or admin
accounts.
