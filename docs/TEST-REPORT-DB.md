# Test report — database and security rules

Date: 2026-12-16
Project: Supabase `maanikkam-pathira`, region Singapore
Migrations applied by the owner in the SQL Editor: `0001_init.sql`, `0002_seed_services.sql`

## Result

**25 checks, 25 passed.** The test used only the `anon` key, the same key a
public visitor gets. No admin login was used.

| # | Check | Result |
|---|---|---|
| 1 | anon reads `services` → 18 rows | pass |
| 2 | anon cannot read `services.private_fee` | pass |
| 3 | anon reads `time_slots` → 6 rows | pass |
| 4 | anon reads the public `office_settings` columns | pass |
| 5 | anon cannot read `office_settings.slot_capacity` | pass |
| 6–13 | anon cannot read `bookings`, `customers`, `admins`, `audit_logs`, `grievances`, `appointments`, `tokens`, `booking_status_history` | pass (8 of 8) |
| 14 | anon cannot insert into `bookings` directly | pass |
| 15 | anon cannot update `bookings` directly | pass |
| 16 | anon cannot call `api_set_booking_status` | pass |
| 17 | anon cannot call `api_issue_token` | pass |
| 18 | `api_available_slots` returns the slots for an open day | pass |
| 19 | `api_create_booking` rejects a bad phone number | pass |
| 20 | `api_create_booking` rejects a past date | pass |
| 21 | `api_create_booking` succeeds and returns `MPE-…` | pass |
| 22 | same idempotency key returns the same booking, no second row | pass |
| 23 | `api_track_booking` fails with wrong phone digits | pass |
| 24 | `api_track_booking` succeeds with right digits, returns no phone | pass |
| 25 | `api_track_booking` fails with an unknown reference | pass |

Test data written to the database by check 21:

- reference `MPE-9249FDF342A3`
- name `Security Test`, phone `9000000001`
- date 2026-12-21, slot `10:00 – 11:00`

This row must be deleted before launch. See "Clean-up" below.

## Two security details found by the tests

### 1. Correct and kept: `office_settings` column protection

`select *` on `office_settings` fails for anon. Only the named public columns
can be read. `slot_capacity` is not among them. The first test run used
`select *` and got `permission denied`, which is the wanted result.

### 2. Fixed: the service key lost its rights

`0001` used `revoke all on function … from public`. In PostgreSQL, `public` is
the group of **all** roles, so this also removed the rights of `service_role`.
The service key also had no table grants on tables made in the SQL Editor.

The public API was not affected, because it uses the anon key and explicit
grants. The service key is needed for the owner seed and for backups.

Fix: `supabase/migrations/0003_grant_service_role.sql`.
`0001_init.sql` is also corrected for future installs.

**Status: 0003 was run in the SQL Editor on 2026-12-16. Fixed and verified.**
After `0003`, the service key read all 13 tables (HTTP 200) and called
`api_available_slots` (HTTP 200).

## Clean-up after the tests

Done on 2026-12-16 with the service key, after a check that the rows matched
the test reference and phone:

- deleted 1 `booking_status_history` row
- deleted 2 `audit_logs` rows for `MPE-9249FDF342A3`
- deleted the booking `MPE-9249FDF342A3`
- deleted the test customer `Security Test`, phone `9000000001`

After the clean-up: `bookings` 0 rows, `customers` 0 rows, `admins` 0 rows.

## Owner account

- Owner: Ramu, email `lokeshanon680@gmail.com`
- Auth user created by the owner in the Supabase Dashboard.
- `public.admins` row added with role `owner`, `is_active = true`.

## Admin and RLS tests (2026-12-16)

Test method: a throw-away auth user was made with the service key, signed in
with the password grant (real login), and tested as: (a) signed-in non-admin,
(b) staff admin, (c) owner. The throw-away user and all test rows were deleted
after the run. The owner password was never seen or used.

**First run: 37 of 42 passed.** Four failed checks came from one missing grant
(see `0004_admin_grants.sql`); one was a wrong test expectation, not a bug.

**After `0004`: 42 of 42 passed** (re-run on 2026-12-16). The four fixed checks:
`services.private_fee` read, `office_settings.slot_capacity` read,
`office_settings` with `select *`, owner update of `office_settings`.
The test rows and the throw-away admin user were deleted again. Final state:
1 admin (Ramu, owner), 1 auth user, 0 bookings, 0 customers, 0 grievances,
0 tokens, 0 appointments.

| Check | Result |
|---|---|
| temporary user can sign in (real password login) | pass |
| signed-in non-admin reads 0 rows from `bookings`, `customers`, `admins`, `grievances`, `audit_logs` | pass (5) |
| signed-in non-admin cannot insert a customer (403) | pass |
| signed-in non-admin gets `NOT_AUTHORIZED` on `api_set_booking_status` and `api_issue_token` | pass (2) |
| staff admin reads `bookings`, `customers`, `appointments`, `tokens`, `booking_status_history`, `grievances`, `audit_logs` | pass (7) |
| staff admin sees own admin row only | pass |
| staff admin can insert and update a customer | pass (2) |
| staff admin cannot make self owner | pass |
| staff admin cannot update `office_settings` (owner only) | pass (403) |
| owner sees all admin rows | pass |
| public booking 1–3 in one slot | pass (3) |
| 4th booking in the same slot refused `SLOT_FULL` | pass |
| public grievance submission → `GRV-…` | pass |
| admin reads the 3 new bookings | pass |
| `api_issue_token` gives token 1, next gives token 2, repeat gives same token (duplicate, no second row) | pass (3) |
| `api_set_booking_status` → confirmed, history row added | pass (2) |
| `api_set_booking_status` → cancelled | pass |
| `api_reschedule_booking` to a full slot refused `SLOT_FULL` | pass |
| `api_reschedule_booking` to a free slot succeeds, appointment row created | pass (2) |
| staff admin reads `services.private_fee` | pass after 0004 |
| staff admin reads `office_settings.slot_capacity` | pass after 0004 |
| staff admin reads `office_settings` with `select *` | pass after 0004 |
| owner updates `office_settings` | pass after 0004 |
| appointment row has new slot scheduled | pass (fixed test expectation: a new booking has no appointment row until a reschedule) |

## Fix for the 4 failed checks: `0004_admin_grants.sql`

`0001` gave `authenticated` only a column-limited SELECT on `services` and
`office_settings`, and no write grant. Row Level Security policies existed,
but the base SQL privileges were missing.

`0004_admin_grants.sql` adds:

- `select (private_fee, created_at, updated_at)` on `services` to `authenticated`
- `insert, update, delete` on `services` to `authenticated`
- `select (slot_capacity)` on `office_settings` to `authenticated`
- `update` on `office_settings` to `authenticated`

Safety: RLS still limits rows. Non-admins get 0 rows and cannot write.
`services` delete is owner-only by policy. `office_settings` update is
owner-only by policy. `0001_init.sql` is also updated for fresh installs.

**Status: 0004 was run in the SQL Editor on 2026-12-16. Verified: 42/42 pass.**

## Clean-up after the admin tests

All test rows were deleted with the service key and checked to be gone:
bookings, customers, grievances, tokens, appointments, status history and
the related audit rows (6 bookings, 7 customers, 1 grievance, 2 tokens,
1 appointment, 10 history rows, 13 audit rows). The throw-away auth user was
deleted. Final state: 1 admin (Ramu, owner), 1 auth user, 0 bookings,
0 customers, 0 grievances, 0 tokens, 0 appointments.

## Not tested yet

- Owner sign-in with the owner's own password (owner password was not used).
- `api_create_booking` with a real paid service flow from the website.
- The Worker API and the website forms.
