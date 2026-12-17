# Database schema — review package

**Status: applied.** `0001_init.sql` and `0002_seed_services.sql` ran in the Supabase SQL Editor on 2026-12-16. `0003_grant_service_role.sql` fixes the rights of the server key and waits to be run. Test results: `docs/TEST-REPORT-DB.md`.

Files:

| File | Purpose |
|---|---|
| `supabase/migrations/0001_init.sql` | Tables, constraints, indexes, row-level security, API functions, starter office settings |
| `supabase/migrations/0002_seed_services.sql` | The 18 services from the current website |
| `supabase/migrations/0003_grant_service_role.sql` | Restores the rights of the server-only service key |
| `supabase/migrations/0004_admin_grants.sql` | Column and write grants for signed-in admins (RLS still limits rows) |
| `supabase/migrations/0005_audited_grievance_update.sql` | Adds `api_update_grievance()` so admin grievance edits are written to `audit_logs`. Applied in the Supabase SQL Editor on 2026-12-17 after owner approval |
| `supabase/migrations/0001_init.down.sql` | Full rollback |
| `.env.example` | The 5 environment variables the Worker needs |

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
| Existing website pages | None. They keep working as they do now until the Worker API step |
| Existing customer data | None exists. The old data was in each visitor's browser and cannot be recovered |
| Live site | Not touched |
| Your files | Three new SQL files, one `.env.example`, this document |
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

## 5. To apply it, you must confirm these five points

1. You approve creating one Supabase project under your email.
2. You approve applying `0001_init.sql` and `0002_seed_services.sql` to it.
3. You understand the project is new and empty, so `revoke all` on `public` is safe here.
4. You will supply, or let me create, the office owner account (email + strong password). There is **no** public sign-up.
5. You approve storing customer name and mobile number — and nothing more sensitive — in this database.

When you say yes, the steps are:

1. Create the project, copy `SUPABASE_URL` and the two keys into the Worker environment.
2. Apply `0001`, then `0002`.
3. Run the admin seed: create the auth user, then `insert into public.admins (id, full_name, role) values ('<user-id>', '<name>', 'owner');`
4. Test: anon read of `bookings` must fail, `api_create_booking` must succeed, `api_track_booking` must fail with a wrong phone.

---

## 6. Not in this package yet

- The Worker API that calls these functions.
- The admin dashboard pages.
- Legal pages (privacy, terms) and the consent notice.
- Backup and restore runbook.

These come in the next steps, in the order of the plan.
