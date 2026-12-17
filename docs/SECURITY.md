# Security summary

Scope: `worker.js`, `public/`, Supabase project, and admin authentication.
Local test results are in `docs/API.md` and `docs/TEST-REPORT-FRONTEND.md`.
This document describes controls that were built and tested locally. The site
is not deployed yet.

## 1. Secrets

- No secret is hardcoded in `worker.js` or `public/`.
- The Worker uses only `SUPABASE_URL` and `SUPABASE_ANON_KEY` (public values).
- `SUPABASE_SERVICE_ROLE_KEY` is never in the Worker or frontend. It is used
  only by local setup, test and backup scripts and stays in `.env`.
- `.env` is gitignored. Tracked files were scanned and contain no key values.
- `SESSION_SECRET` is not used. Admin sessions use Supabase login tokens in
  `HttpOnly` cookies.
- No public admin sign-up exists. No default or hardcoded admin password exists.

## 2. Data minimisation

- Public booking collects name, mobile number, service, date, slot and optional
  note.
- Grievance collects name, mobile, category, message and optional booking ref.
- Customers store name, mobile and optional email/address.
- The system does **not** collect Aadhaar numbers, fingerprints, biometrics,
  original document scans or bank details.
- Tracking needs both the booking reference and the last 4 digits of the mobile
  number. It returns no full phone number and no full name.

## 3. Database access control

- Row Level Security is enabled on all 13 public tables.
- Anon can read only the public catalogue (`services` public columns),
  `office_settings` public columns, `office_hours`, `office_holidays` and
  `time_slots`.
- Anon cannot read `bookings`, `customers`, `admins`, `audit_logs`,
  `grievances`, `tokens`, `appointments`, `booking_status_history`,
  `services.private_fee` or `office_settings.slot_capacity`.
- Public writes go through `security definer` functions that re-check every
  rule: name, phone, service, date window, office hours, holiday, slot,
  capacity and duplicates.
- Admin writes use audited database functions:
  `api_set_booking_status`, `api_issue_token`, `api_reschedule_booking`,
  `api_update_grievance`.
- Anon permission checks: 15/15 pass (2026-12-17).

## 4. Admin authentication and session

- Login is email + password through Supabase Auth.
- The Worker checks `public.admins` for an active row on every admin request.
- Non-admin accounts get `403 NOT_ADMIN`; the Supabase session is ended.
- Wrong email or password returns the same `INVALID_CREDENTIALS` message.
- Session cookies: `mpe_at` and `mpe_rt`, `HttpOnly`, `SameSite=Strict`,
  `Path=/api/admin`, `Secure` on https. No token in JSON or browser storage.
- Logout ends the Supabase session and clears cookies.
- Admin POST/PATCH requests from another origin get `403 BAD_ORIGIN` (second
  CSRF guard after `SameSite=Strict`).
- Staff get `403 OWNER_ONLY` on settings changes. Owner-only rules are enforced
  by the Worker and the database.

## 5. Web security

- Security headers on pages and API: CSP (`script-src 'self'`, no inline
  scripts), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, COOP.
- No inline scripts or inline event handlers in HTML.
- Admin pages use DOM nodes and `textContent` for API data.
- Public pages escape API values before inserting HTML.
- JSON API only: content-type check, 16 KB body limit, field length/regex/enum
  and UUID checks.
- Error messages return short codes only. No stack traces, database detail or
  secrets in responses or logs.
- CSV exports guard against spreadsheet formula injection.
- Admin pages have `noindex, nofollow`.

## 6. Audit logging

`audit_logs` records booking create, tracking success and failure, grievance
create, booking status change, token issue, reschedule and grievance update.
Rows include actor kind/id, action, entity and details. Admin edits go through
audited functions so the data change and the log row commit together.

Admins can read audit rows in the dashboard **Audit log** tab and through
`GET /api/admin/audit`. Anon cannot read audit rows.

## 7. Rate limits

The Worker has best-effort in-memory limits per IP: slots 120/min, bookings
20/10 min, tracking 30/10 min, grievances 10/10 min, login 12/10 min. Limits
are per Worker isolate and are not a hard global limit. Database unique keys
and capacity locks are the final guard. See `docs/LIMITATIONS.md`.

## 8. Tests and known gaps

- API suite: 78/78 pass.
- Browser E2E suite: pass (see final test report).
- Anon permission checks: 15/15 pass.
- Known limits are listed in `docs/LIMITATIONS.md`, including no staff UI, no
  working-hours/holiday editor, in-memory rate limits and no scheduled backups
  on the Supabase free plan.

## 9. Reporting a security problem

Contact the office owner directly. Do not post customer data, keys or
screenshots with personal details in public issues or chat.
