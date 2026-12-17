# Database schema — review package

**Status: applied.** All migrations `0001`–`0005` ran in the Supabase SQL Editor (`0001` and `0002` on 2026-12-16; `0003` and `0004` on 2026-12-16; `0005` on 2026-12-17 after owner approval). No database change is pending. Test results: `docs/TEST-REPORT-DB.md`.

Files:

| File | Purpose |
|---|---|
| `supabase/migrations/0001_init.sql` | Tables, constraints, indexes, row-level security, API functions, starter office settings |
| `supabase/migrations/0002_seed_services.sql` | The 18 services from the current website |
| `supabase/migrations/0003_grant_service_role.sql` | Restores the rights of the server-only service key |
| `supabase/migrations/0004_admin_grants.sql` | Column and write grants for signed-in admins (RLS still limits rows) |
| `supabase/migrations/0005_audited_grievance_update.sql` | Adds `api_update_grievance()` so admin grievance edits are written to `audit_logs`. Applied in the Supabase SQL Editor on 2026-12-17 after owner approval |
| `supabase/migrations/0001_init.down.sql` | Full rollback |
| `.env.example` | Environment variable names for local work. The Worker needs only `SUPABASE_URL`, `SUPABASE_ANON_KEY` and the `ASSETS` binding |

---

## 1. What the schema does

### Tables (13)

| Table | Holds | Who can read it |
|---|---|---|
| `admins` | Office accounts, linked to Supabase Auth users. Role `owner` or `staff` | An admin sees own row; `owner` sees all |
| `customers` | Name, mobile, optional email/address. **No Aadhaar, no ID scans** | Admins only |
| `services` | 18 services, Tamil + English, documents, government fee, private office fee | Active rows: public. Private fee: admins only |
| `bookings` | One row per booking. Public `reference`, date, slot, status | Admins only; customers create and track only through functions |
| `appointments` | Calendar entries for a booking, including the reschedule chain | Admins only |
| `tokens` | Daily queue number, `unique (appointment_date, token_number)` | Admins only |
| `booking_status_history` | Every status change, who made it and when | Admins only |
| `grievances` | Complaint with `GRV-…` reference and status | Admins only |
| `audit_logs` | Every action: booking created, status changed, token issued, tracking attempt | Admins only |
| `office_settings` | Slot capacity, notice days, booking window, address, phone | Public columns only, admins full |
| `office_hours` | Per weekday: open/closed, opening and closing time | Public (needed by the booking form) |
| `office_holidays` | Special closed days | Public |
| `time_slots` | The six bookable slots | Public |

### The eight booking statuses
`received` → `pending_confirmation` → `confirmed` → `in_progress` → `documents_preparation` → `ready_for_collection` → `completed`, plus `cancelled`.

### How the three risks from the audit are closed

| Audit finding | Fix in this schema |
|---|---|
| C3 — token collisions and weak randomness | `reference` is `MPE-` + 12 hex characters from `gen_random_bytes` (48 random bits) with a `unique` column. Callers cannot choose it. Queue tokens get `unique (appointment_date, token_number)`, and `api_issue_token()` takes a lock before reading `max + 1` |
| C4 — stored XSS | Customer text is stored as data, never as HTML. The browser step will render it with `textContent`, not `innerHTML` |
| C5 — no server-side validation | `api_create_booking()` re-checks name, phone, service, date window, office hours, holiday, slot, capacity and duplicates. The browser check becomes a convenience, not the control |

Also handled:

- **Double submission:** `idempotency_key` has a partial unique index. A retry returns the first booking instead of making a second one.
- **Two people taking the last place:** `pg_advisory_xact_lock` per date and slot, then a capacity count.
- **One customer, one slot:** partial unique index on `(customer_id, appointment_date, slot)` where the booking is not cancelled.
- **Tracking privacy:** `api_track_booking()` needs the reference *and* the last 4 digits of the phone. A wrong pair returns `NOT_FOUND` and writes an audit row. It returns no phone number and no full name.
- **No secret key in the browser:** public writes go through `security definer` functions. The browser only ever holds the anon key.

---

## 2. What will be affected

| Item | Effect |
|---|---|
| Existing website pages | On `dev`, booking, status, grievance, services, fees, forms and contact pages now use the API. The live site is unchanged until deployment |
| Existing customer data | None exists. The old data was in each visitor's browser and cannot be recovered |
| Live site | Not touched |
| Your files | SQL migrations, Worker API, admin pages, public pages, PDF forms and documentation |
| Cost | Supabase free plan is enough to start. Confirm limits before you rely on it |

---

## 3. Risks

1. **RLS mistakes are the main risk.** The migration revokes default grants first, then grants specific rights. If a grant is wrong, either the dashboard cannot read (visible immediately) or a table is too open (not visible). I will test both directions after applying: anon must NOT read `customers`/`bookings`; admin must.
2. **`revoke all on all tables in schema public`** affects every table in `public` on that project. That is correct for a new empty project. Do not run it on a project that already holds other applications.
3. **Migrations run in one transaction.** If a statement fails, nothing is applied.
4. **Seed fees.** Government fee text is copied from the current site. Confirm each line with the office before launch; a wrong fee is a trust problem, not a technical one.
5. **Free-plan backups.** Supabase free has no scheduled backups. Recovery relies on a manual dump (documented later). This is a real limitation, not a promise.

---

## 4. Rollback

- Before applying: nothing to roll back.
- After applying, before real data: run `0001_init.down.sql`. It drops every object this migration created.
- After real data: take a dump first (`supabase db dump` or the dashboard backup), then roll back. Without a dump there is no way back — the down migration deletes records.

---

## 5. Approval and applied steps

1. The owner approved creating one Supabase project under their email.
2. The owner approved applying the migrations to it.
3. The project is new and empty, so `revoke all` on `public` was safe here.
4. The owner supplied the owner account (`lokeshanon680@gmail.com`, admin name `Ramu`). There is **no** public sign-up.
5. The owner approved storing customer name and mobile number — and nothing more sensitive — in this database.

Applied steps:

1. Created the project and copied `SUPABASE_URL` and the two keys into `.env`.
2. Applied `0001` through `0005` in the Supabase SQL Editor.
3. Created the owner auth user and added the `public.admins` row with role `owner`.
4. Tested: anon read of `bookings` fails, `api_create_booking` succeeds, `api_track_booking` fails with a wrong phone. Results: `docs/TEST-REPORT-DB.md`.

---

## 6. Delivered after this schema

- Worker API that calls these functions (`worker.js`).
- Admin dashboard pages (`public/admin*.html`, `public/admin*.js`).
- Legal pages: privacy policy, accessibility and terms of use.
- PDF application forms in `public/assets/forms/`.
- Backup and restore runbook (`docs/BACKUP-RESTORE.md`).
- Deployment guide, admin guide, security summary and limitations (`docs/`).
