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

## Not tested yet

- Admin login and admin reads of the private tables (no admin user exists yet).
- `api_submit_grievance`, `api_issue_token`, `api_reschedule_booking`,
  `api_set_booking_status` with a signed-in admin.
- Capacity limit: a fourth booking in one slot must fail.
- The Worker API and the website forms.
