# Frontend test report — 2026-12-17

Scope: local only. Real `worker.js` under Bun on `127.0.0.1`, real Supabase
project, real Google Chrome (headless) for the browser checks. Nothing was
deployed. The live site and `main` branch were not touched.

## Summary

| Suite | Result |
|---|---|
| Existing API regression (`api-test.mjs`) | **78 / 78 PASS** (re-run on 2026-12-17 after production-readiness changes) |
| Browser end-to-end (`e2e-test.mjs`, headless Chrome) | **51 / 51 PASS** (43 existing + 8 new production-readiness checks) |

Test data was deleted after each run. Final database state: 1 auth user
(`lokeshanon680@gmail.com`), 1 admin (`Ramu`, owner), 0 bookings, 0 customers,
0 grievances, 0 tokens, 0 appointments.

> Migration `0005_audited_grievance_update.sql` was approved by the owner and
> applied in the Supabase SQL Editor on 2026-12-17. `worker.js` now calls the
> audited `api_update_grievance()` function. The API suite was extended to 78
> checks: grievance update writes `grievance.update` to `audit_logs` with the
> actor and changed fields, note-only update works, and `resolved_at` is set
> for `resolved`; all 78 pass. The browser suite was re-run: 43 / 43 pass.

## Browser test results (51 checks)

Environment: temporary staff admin user (created through the service key for
the test only and deleted afterwards). Booking test phone `9000000021`.

**Public booking page (11 checks)**

- Loads 18 services from `/api/services`
- Sets the date minimum from `/api/office`
- Scripts load under the strict CSP
- Tamil → English switch re-renders the page
- Loads free slots for a chosen open date (3 slots on test date `2026-12-19`)
- Creates a booking and shows an `MPE-…` reference (`201`)
- Ticket links to `status.html?ref=…`
- Recent list on the device shows the booking
- Success message shown
- Submitting the same customer and slot again returns the same reference (no second booking)
- All status/success messages are bilingual

**Public status page (5 checks)**

- Reference is prefilled from `?ref=…`
- Wrong last 4 digits show an error and no result card
- Correct last 4 digits show reference, status, service (Tamil)
- English switch shows the translated status, service, steps and labels
- After admin changes, public status shows the confirmed status and the new slot

**Public grievance page (4 checks)**

- Booking reference is prefilled from `?ref=…`
- Submission returns a `GRV-…` reference and shows the success message
- Empty form shows a validation error
- Category values map to the API (`delay`, `document`, `fee`, `conduct`, `other`)

**Admin login and session (4 checks)**

- Wrong password shows an error and stays on the login page
- Valid staff login redirects to the dashboard and shows the role
- Session cookie is `HttpOnly` and `SameSite=Strict` (read through Chrome DevTools)
- Overview shows 6 stat cards from `/api/admin/stats`

**Permissions (3 checks)**

- Staff sees Settings as read-only (notice, disabled inputs)
- Staff `PATCH /api/admin/settings` is refused by the API (`OWNER_ONLY`, verified in the API suite)
- Owner (role switched in the test) gets editable settings and saves them successfully

**Booking-to-admin workflow (9 checks)**

- Admin finds the public booking by reference (`GET /api/admin/bookings?q=…`)
- Opens details with customer, service, note, token and history
- Changes status to `confirmed` with note (audited)
- Issues queue token `#1` and shows it
- Reschedules to another free slot (checked in the detail grid)
- Status history is visible (received + confirmed)
- Public tracking reflects the admin change (status + new slot)
- The same booking is traced through the real `/api/track` path
- The new booking appears in the dashboard without any mock data

**Grievances, customers, services, audit, reports (8 checks)**

- Admin sees the new grievance in the list and opens it
- Updates status to `under_review` with admin note, value persisted
- Customers search by phone finds the customer
- Services list shows 18 services; edit form saves through `PATCH /api/admin/services/:id`
- Audit log shows `booking.status`, `token.issue` and the staff actor
- Reports tab downloads the CSV and shows a success message
- Reports tab has the print / Save as PDF button
- CSV response and headers verified in the API suite

**Responsive checks (4 checks)**

- Admin dashboard at 390×844: no page-level horizontal overflow (`scrollWidth = 390`)
- Booking page at 390×844: no page-level horizontal overflow
- Status page at 390×844: no page-level horizontal overflow
- Grievance page at 390×844: no page-level horizontal overflow

**Production-readiness pages (8 checks)**

- Privacy page loads and footer links point to `privacy.html`, `accessibility.html` and `terms.html`
- Privacy page switches to English
- Accessibility page loads
- Terms page loads
- Forms page offers 8 real PDF downloads; each file returns `application/pdf`
- Services page loads 18 live services from `/api/services`
- Fees page loads 18 live services and calculates a fee
- Contact page shows the office email only when it is set (currently empty, so the row is hidden)

## API regression test

The API test was run again after the production-readiness changes: **78/78
pass** (no API code changed). After migration 0005 was applied, `worker.js`
grievance update switched to the audited function and 4 checks were added; the
suite then passed **78/78**, covering public endpoints, admin auth, bookings,
customers, grievances (including `grievance.update` audit row, note-only
update and `resolved_at`), services, settings, audit, stats, CSV and rate
limits. See `docs/API.md`.

## Screenshots

All screenshots were captured from the local run in `docs/screenshots/`:

| File | View |
|---|---|
| `01-booking-desktop.png` | Public booking form, Tamil, desktop |
| `02-booking-success.png` | Booking success with `MPE-…` reference |
| `03-status-result.png` | Status tracking result and timeline, Tamil |
| `04-status-english.png` | Status tracking result in English |
| `05-grievance-success.png` | Grievance form after success (`GRV-…`) |
| `06-admin-login.png` | Admin login page |
| `07-admin-overview.png` | Dashboard overview (staff) |
| `08-admin-settings-staff.png` | Settings, staff read-only |
| `09-admin-booking-detail.png` | Booking detail after status, token and reschedule |
| `10-admin-grievances.png` | Grievance detail after status + note update |
| `11-admin-settings-owner.png` | Settings, owner editable, saved |
| `12-admin-mobile.png` | Admin dashboard on mobile width (390 px) |
| `13-booking-mobile.png` | Public booking page on mobile width (390 px) |

## Not tested here

- Deployment on Cloudflare/Freebuff (not allowed yet).
- The real owner password/login (the test used a temporary admin user; the owner row was not modified).
- Real email/SMS (the system does not send any).
- None for migration 0005: it is applied and tested.
- Screen-reader testing; only keyboard focus styles and mobile width were checked.
