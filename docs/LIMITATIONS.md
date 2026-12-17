# Known limitations

These limits are current. They do not block the core booking, tracking,
grievance and admin functions, but the owner should know them.

## 1. Working hours

- The admin dashboard and API are **read-only** for working hours. There is no
  editor in the dashboard yet.
- Booking rules read `public.office_hours` from the database.
- Change hours in Supabase Table Editor or SQL Editor (see `docs/ADMIN-GUIDE.md`,
  section 5).
- The home page office-hours box is static text in `public/index.html`. If the
  hours change, update that text too.

## 2. Holidays

- The admin dashboard and API are **read-only** for holidays.
- Holidays can be added or removed in Supabase (`public.office_holidays`).
- The booking engine and `/api/slots` check the database holiday table.
- There is no yearly holiday list screen.

## 3. Staff management

- There is no staff-management screen or API in the dashboard.
- Add staff in Supabase: create an Auth user, then add a `public.admins` row
  with role `staff`. See `docs/ADMIN-GUIDE.md`, section 6.
- Disable staff by setting `admins.is_active = false` or by deleting the user.
- There is no website password-reset page. Use Supabase Auth to reset
  passwords.
- There is no public admin registration and no self-service sign-up.

## 4. Rate limiting

- Worker rate limits are in memory, per IP, per Worker isolate. Limits are
  best effort and reset when an isolate restarts. With several isolates, the
  effective limit can be higher.
- Limits: slots 120/min, bookings 20/10 min, tracking 30/10 min, grievances
  10/10 min, login 12/10 min.
- The database is the final guard: unique references, idempotency keys, one
  customer per slot, and row locks on slot capacity.
- For a hard global IP limit, add a Cloudflare WAF/rate-limit rule or a shared
  store. Neither is configured today.

## 5. Other current limits

- No SMS or email notifications. The system does not send messages.
- No online payment. Fees are paid at the office only.
- Office email is optional. The contact page shows it only after the owner sets
  it in **Settings**.
- Services can be edited and deactivated in the dashboard, but not added or
  deleted. The required-documents list is not editable in the dashboard form.
- Notices and FAQ on the public pages are still static page content, not
  database content.
- Fee calculator rates are approximate and shown for information only.
- PDF forms are private office application forms, not official government forms.
  Official government forms must be obtained from the government portal/office.
- Reports output CSV and browser print/PDF only.
- Supabase free plan has no scheduled backups. Use the manual process in
  `docs/BACKUP-RESTORE.md`.
- Home page hero stats and office-hours text are static.
- Screen-reader testing has not been done; keyboard focus styles and mobile
  widths were checked.
