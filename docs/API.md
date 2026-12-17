# Worker API (`worker.js`)

Status: implemented and tested locally on 2026-12-17. **Not deployed.**
The live website is unchanged.

## How it works

- The Worker serves the static site from `env.ASSETS` and adds security headers.
- `/api/*` is the backend. No framework, no build step, one file.
- Public calls use the Supabase anon key and call `security definer` database
  functions. The database checks every rule (slot capacity, dates, phone, etc.).
- Admin calls use the admin's own Supabase login, kept in HttpOnly cookies.
  Row Level Security decides what each admin can see and change.
- The Worker never uses the service role key. It needs only two bindings:
  `SUPABASE_URL` and `SUPABASE_ANON_KEY` (plus the existing `ASSETS`).

## Security

| Item | What the Worker does |
|---|---|
| Security headers | CSP (no inline scripts), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP — on pages and API |
| Admin session | Supabase access + refresh token in `HttpOnly; SameSite=Strict; Path=/api/admin` cookies (`Secure` on https). Tokens never go in JSON or browser storage |
| CSRF | SameSite=Strict cookies + `Origin` check on every admin POST/PATCH |
| Role check | Every admin request re-reads `public.admins` (active row required). Non-admin accounts get `403 NOT_ADMIN` and their Supabase session is ended |
| Login | Generic `INVALID_CREDENTIALS` for wrong email or password; rate limit 12 / 10 min per IP |
| Bad tokens | One refresh attempt, then `401 SESSION_EXPIRED` and cookies cleared |
| Input checks | JSON content-type only, 16 KB body limit, field length/regex checks, enum checks, UUID checks |
| Error messages | Short codes only. No stack traces, no database detail, no secrets in logs |
| Rate limits | In-memory per IP: slots 120/min, bookings 20/10 min, tracking 30/10 min, grievances 10/10 min, login 12/10 min. Best effort per Worker isolate; the database is the final guard |
| Admin writes | Status, token, reschedule and grievance edits all go through audited database functions (`api_set_booking_status`, `api_issue_token`, `api_reschedule_booking`, `api_update_grievance`) |

## Public endpoints

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `/api/health` | — | `{ok:true}` |
| GET | `/api/services` | — | Active services, public columns only (no `private_fee`) |
| GET | `/api/office` | — | Public office settings, `office_hours`, `office_holidays` |
| POST | `/api/slots` | `{date}` | Open slots with `taken`/`remaining` |
| POST | `/api/bookings` | `{name, phone, service_code, date, slot, note?, idempotency?}` | `201` new booking, `200` duplicate (same idempotency key or same customer in slot), `409 SLOT_FULL` |
| POST | `/api/track` | `{reference, last4}` | Booking status without phone number; wrong check → `404` |
| POST | `/api/grievances` | `{name, phone, category, message, reference?}` | `201` with `GRV-…` reference |

Error codes: `INVALID_*`, `DATE_TOO_SOON`, `DATE_TOO_FAR`, `OFFICE_CLOSED`,
`OFFICE_HOLIDAY`, `SLOT_FULL`, `SERVICE_UNAVAILABLE`, `RATE_LIMITED` (429),
`BODY_TOO_LARGE` (413), `UNSUPPORTED_MEDIA_TYPE` (415), `INVALID_JSON` (400).

- `GET /api/services` returns only active services. The booking form,
  `services.html` and `fees.html` read service names, fees, descriptions,
  processing time, documents and active state from this endpoint.
- `GET /api/office` includes `email` (nullable). `contact.html` shows the email
  only when it is set.

## Admin endpoints (cookie login required)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/admin/login` | `{email, password}`. Sets cookies. Returns `{admin:{id, full_name, role}}` |
| POST | `/api/admin/logout` | Ends the Supabase session, clears cookies |
| GET | `/api/admin/me` | Current admin |
| GET | `/api/admin/bookings` | Filters: `date`, `status`, `q` (reference, phone, customer name), `limit`, `offset`. Includes customer, service, token, appointments and `total` |
| GET | `/api/admin/bookings/:id` | Booking, customer, service, token, appointments, status history |
| POST | `/api/admin/bookings/:id/status` | `{status, note?}` — audited database function |
| POST | `/api/admin/bookings/:id/token` | Issues or returns the day's queue token — audited |
| POST | `/api/admin/bookings/:id/reschedule` | `{date, slot}` — capacity checked — audited |
| GET | `/api/admin/customers` | Filters: `q` (name or phone), `limit`, `offset`; includes booking count |
| GET | `/api/admin/grievances` | Filter: `status`, `limit`, `offset` |
| PATCH | `/api/admin/grievances/:id` | `{status?, admin_note?}` — calls audited function `api_update_grievance()` (migration 0005); sets `resolved_at` when resolved/closed/rejected; writes `grievance.update` to `audit_logs` |
| GET | `/api/admin/services` | All columns, including `private_fee` |
| PATCH | `/api/admin/services/:id` | Whitelisted fields only (names, descriptions, fees, documents, active, order) |
| GET | `/api/admin/settings` | `office_settings` (all columns), hours, holidays |
| PATCH | `/api/admin/settings` | Owner only (`403 OWNER_ONLY` for staff). Whitelisted fields |
| GET | `/api/admin/audit` | `limit`, `offset`; includes actor name |
| GET | `/api/admin/stats` | Today's bookings, next 7 days, active/total, by status, open grievances, customers |
| GET | `/api/admin/reports/bookings.csv` | `from`, `to` optional. UTF-8 BOM CSV (opens in Excel); formula-injection guarded |

## Local run (no deploy)

```bash
"$FREEBUFF_BUN" .freebuff/worker-serve.mjs
# http://127.0.0.1:8790/api/health
```

The temporary harness reads `.env` and serves `public/` as `ASSETS`.
It is gitignored and not part of the deploy.

## Test results (2026-12-16, local only; re-run 2026-12-17 with migration 0005)

**The 74-check suite passed on 2026-12-16. On 2026-12-17 it was extended to
78 checks (grievance audit log, note-only update, resolved_at) after migration
0005 was applied by the owner, and all 78 passed.** The suite runs against the
real Supabase project, using the real Worker code under Bun at `127.0.0.1`
with a temporary auth user and a temporary staff/owner admin row. All test
data and the temporary user were deleted after the run.

- Static site: served, security headers on page and API (7 checks)
- Public API: services (18, no private_fee), office config, slots, booking
  create / duplicate / SLOT_FULL, tracking right and wrong digits, grievance,
  method and input errors (400, 404, 405, 413, 415) (21 checks)
- Admin login: no login 401, wrong password 401 with no cookie, signed-in
  non-admin 403 with no cookie, staff login 200 with no token in body,
  cookie flags HttpOnly/SameSite=Strict/Path, /me, bad Origin 403 (9 checks)
- Admin bookings: list with total and embedded data, search by reference /
  phone / name, detail with history, status, token issue + repeat, reschedule
  full -> 409, reschedule free -> 200, validation (19 checks)
- Admin data: customers with search, grievances list/patch/filter + audit row + note-only + resolved_at, services with private_fee + patch, settings read, staff 403 / owner 200, audit log, stats, CSV report, logout (21 checks; 78 checks in total after 4 grievance checks were added)
- Rate limits: 429 after 30 track calls and after 12 login attempts (2 checks)
- `worker.js` contains no service role key or its name (1 check)

Re-run on 2026-12-17 after the production-readiness page changes: **78/78
pass** (no API code changed).

After clean-up: 1 admin (Ramu, owner), 1 auth user, 0 bookings, 0 customers,
0 grievances, 0 tokens, 0 appointments.

## Notes and limits

- Grievance updates from the dashboard are written to `audit_logs` through
  `api_update_grievance()` (migration `0005_audited_grievance_update.sql`,
  applied by the owner in the Supabase SQL Editor on 2026-12-17). Each update
  writes one `grievance.update` row with the actor and the changed fields.
- Office hours and holidays are read-only in the API for now.
- Rate limits are in-memory; with many Worker isolates the real limit is higher.
  The database unique keys and capacity lock still prevent duplicate rows and
  overbooking.
- CSV is the current report format. Print-to-PDF comes with the dashboard pages.
