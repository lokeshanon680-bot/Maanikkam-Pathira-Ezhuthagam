# Frontend — public pages and admin dashboard

Status: built and tested locally on 2026-12-17. **Not deployed.**
Live website and `main` branch are unchanged.

## 1. New and changed pages

| File | Purpose |
|---|---|
| `public/admin.html` | Admin sign-in page. No public sign-up. Checks `/api/admin/me` and redirects to the dashboard when a valid session exists |
| `public/admin.js` | Login form logic (loading, error, success states) |
| `public/admin-dashboard.html` | Admin workspace shell |
| `public/admin-dashboard.js` | Dashboard tabs and actions |
| `public/admin.css` | Admin styles (login, tabs, tables, badges, detail panels, print styles) |
| `public/admin-common.js` | Language toggle, safe DOM builder (`textContent` only), admin fetch helper, messages |
| `public/api.js` | Shared `/api` fetch helper, bilingual error messages, status/category labels, date helpers |
| `public/booking.html` | Public booking form wired to `/api/services`, `/api/office`, `/api/slots`, `/api/bookings` |
| `public/status.html` | Public status tracking wired to `/api/track` (booking reference + last 4 digits of mobile) |
| `public/grievance.html` | Public grievance form wired to `/api/grievances` |
| `public/script.js` | Booking, status and grievance sections rewritten for the API; no `localStorage` as a data store and no unescaped customer text in HTML |
| `public/i18n.js` | New Tamil → English entries for the updated pages |
| `public/style.css` | Small responsive fix for the status timeline labels; policy page and download-link styles |
| `public/services.html` | Services grid now loads active services from `/api/services` |
| `public/fees.html` | Fee calculator service list now loads from `/api/services` |
| `public/forms.html` | Downloads real PDF application forms from `public/assets/forms/` |
| `public/contact.html` | Shows the office email when the owner sets it in Settings |
| `public/privacy.html` | Privacy Policy page (Tamil + English) |
| `public/accessibility.html` | Accessibility page (Tamil + English) |
| `public/terms.html` | Terms of Use page (Tamil + English) |
| `public/assets/forms/*.pdf` | 8 bilingual PDF application forms (marriage, birth, death, EC, patta transfer, certified copy, document search, grievance) |

`api.js` is included in `index.html`, `services.html`, `fees.html`, `forms.html`, `notices.html`, `contact.html` and the three policy pages before `script.js`. The footer policy links now point to the real pages.

## 2. Public pages

### Booking (`booking.html`)
- Services come from `GET /api/services` (18 active services, no private fee).
- Minimum and maximum dates come from `GET /api/office` (`booking_notice_days`, `max_days_ahead`).
- When a date is chosen, `POST /api/slots` loads the open slots with remaining places. Closed days, holidays and full slots show a clear message.
- Submit sends `POST /api/bookings` with an idempotency key (one key per form content). A retry or a duplicate returns the same booking instead of a second record.
- Success shows the `MPE-…` reference, service, date, slot, status and a link to `status.html?ref=…`.
- The "Recent bookings (this device)" list keeps only reference, service, date, slot and status in `localStorage` for convenience. The server is the only source of truth. The clear button removes only this device list.
- All API values are inserted with escaping (`textContent` or escaped templates).

### Status (`status.html`)
- Needs the booking reference (`MPE-` + 12 hex characters) and the last 4 digits of the mobile number, as the API requires.
- `?ref=…` prefills the reference from the booking ticket or recent list.
- Shows status badge, service, date, slot, booked time, instructions and a 7-step status timeline. Cancelled bookings show a separate note.
- A wrong pair shows one generic message. The API returns no phone or full name.

### Grievance (`grievance.html`)
- Fields: name, mobile, category (delay / document / fee / conduct / other), optional booking reference, message.
- Submit sends `POST /api/grievances`.
- Success shows the `GRV-…` number, status and a reminder to keep the number.
- `?ref=…` prefills the optional booking reference.

### Services and fee calculator (`services.html`, `fees.html`)
- Both pages call `GET /api/services` and use the live database data: active services only, with live names, descriptions, government fees, processing time and documents.
- Inactive services are hidden from both pages and cannot be booked.
- While loading, the grid and fee dropdown show a loading message. If the API fails, they show a plain bilingual error message instead of stale data.
- The fee calculator still uses approximate rates for sale, gift, partition, lease and agreement. Other services show the live government fee text.

### Forms (`forms.html`)
- Lists 8 real PDF files from `public/assets/forms/` with a direct download link.
- The forms are bilingual private office application forms, not official government forms.

### Contact (`contact.html`)
- Calls `GET /api/office`. If `office.email` is set, the email row appears with a `mailto:` link.
- If the email is empty, the email row stays hidden.

### Policy pages (`privacy.html`, `accessibility.html`, `terms.html`)
- Linked from the footer on every page.
- Static bilingual pages (Tamil default, English with the language switch).
- They explain data collected, purpose, cookies, security, sharing, rights, accessibility features/limits and terms of use.

### Common behaviour
- Loading state on every button; success message and plain error message for every action.
- Rate limit (`429`) and server errors show a short bilingual message.
- Tamil is the default language; the existing `#langBtn` switches between Tamil and English. Messages and API content re-render in the selected language.

## 3. Admin pages

### Login (`admin.html`)
- Email + password only. Posts to `POST /api/admin/login`.
- Wrong email/password: `INVALID_CREDENTIALS` message. Non-admin account: `NOT_ADMIN` message. Rate limit and network errors show their own message.
- The session is kept only in the `mpe_at` / `mpe_rt` HttpOnly cookies set by the Worker. The browser page never sees or stores a token.

### Dashboard (`admin-dashboard.html`)
Eight tabs, all connected to the real API:

| Tab | What it does |
|---|---|
| Overview | `GET /api/admin/stats`: today, next 7 days, active, total bookings, open grievances, customers, counts by status |
| Bookings | Search by reference/phone/name, filter by status/date, paginate; open a booking to see customer, service, token, notes and status history; change status with note; issue queue token; reschedule using live slot availability (`POST /api/slots`) |
| Grievances | Filter by status; open a grievance; change status and internal admin note (`PATCH /api/admin/grievances/:id`) |
| Customers | Search by name/phone; list with booking count |
| Services | List 18 services with private office fee; edit names, descriptions, government fee, processing time, private fee, sort order and active state |
| Settings | View office details, slot capacity, notice days, booking window, working hours and holidays. **Owner only**: edit and save office details and booking limits |
| Audit log | Recent `audit_logs` rows with actor, action, entity and details |
| Reports | Choose optional from/to dates; download the bookings CSV (`GET /api/admin/reports/bookings.csv`); print or save as PDF with the browser print dialog |

### Owner and staff permissions
- The Worker re-reads `public.admins` on every admin call. The role is shown in the header.
- **Staff**: can view and work with bookings, grievances, customers, services, audit log and reports. Settings are read-only: a notice explains this, inputs and the save button are disabled. The API also refuses `PATCH /api/admin/settings` with `403 OWNER_ONLY`.
- **Owner**: can do everything staff can, and can save settings (`PATCH /api/admin/settings`).
- The owner-only rules are enforced by the Worker and the database, not only by the page.

### Error handling
- `401` / `NOT_ADMIN` goes back to `admin.html`.
- `OWNER_ONLY`, `SLOT_FULL`, `RATE_LIMITED`, validation errors and server errors show a plain message in the form or panel.
- Each asynchronous tab has a guard so a slow response cannot overwrite a different tab.
- Dynamic text is built with DOM nodes and `textContent` (no `innerHTML` with API data).

## 4. Grievance audit fix (migration 0005, applied)

`supabase/migrations/0005_audited_grievance_update.sql` adds
`public.api_update_grievance()`: an admin-only security definer function that
updates the grievance and writes one `audit_logs` row (`grievance.update`) in
the same transaction. The owner approved and applied it in the Supabase SQL
Editor on 2026-12-17. `worker.js` now calls this function for
`PATCH /api/admin/grievances/:id`; the direct table `PATCH` is no longer used.
The local API test confirms the audit row, actor, changed fields, note-only
update and `resolved_at`.

## 5. Local run

```bash
"$FREEBUFF_BUN" .freebuff/worker-serve.mjs
# open http://127.0.0.1:8790/booking.html
# admin login: http://127.0.0.1:8790/admin.html
```

The local harness and test scripts are in `.freebuff/` (gitignored).

## 6. Deployment needs (later, only with approval)

- Worker bindings: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, existing `ASSETS`.
- No service role key in the Worker or frontend.
- Migration 0005 is applied. No further database changes are pending.
- Existing security headers apply to all new static pages. Scripts are
  external files only (CSP `script-src 'self'`).
- Deployment, backup/restore, admin, security and limitation guides are in
  `docs/DEPLOYMENT.md`, `docs/BACKUP-RESTORE.md`, `docs/ADMIN-GUIDE.md`,
  `docs/SECURITY.md` and `docs/LIMITATIONS.md`.
