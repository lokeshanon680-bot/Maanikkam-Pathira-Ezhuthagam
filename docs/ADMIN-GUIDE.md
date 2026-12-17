# Admin user guide

This guide is for the office owner and staff. There is **no public admin
registration**. Accounts are created by the owner in Supabase.

## 1. Roles

| Role | Can do |
|---|---|
| `owner` | Everything staff can do, plus edit and save office settings |
| `staff` | View and work with bookings, grievances, customers, services, audit log and reports. Settings are read-only |

The Worker checks `public.admins` on every admin request. A Supabase login
without an active `admins` row gets `403 NOT_ADMIN` and its session is ended.

## 2. Sign in and sign out

1. Open `/admin.html`.
2. Enter the admin email and password. There is no sign-up link.
3. After sign-in you go to `/admin-dashboard.html`.
4. Use **Logout** when you finish, especially on a shared computer.

The session is kept only in secure `HttpOnly` cookies (`mpe_at`, `mpe_rt`).
The page never stores the login token in browser storage.

## 3. Dashboard tabs

| Tab | How to use it |
|---|---|
| Overview | Today's bookings, next 7 days, active and total bookings, open grievances, customers and status counts |
| Bookings | Search by reference, phone or name; filter by status or date; open a booking to see customer, service, note, token and history. Change status, issue or view the queue token, and reschedule to a free slot |
| Grievances | Filter by status; open a grievance; set status (`open`, `under_review`, `resolved`, `closed`, `rejected`) and an internal note |
| Customers | Search by name or phone; see booking count |
| Services | List all 18 services with private office fee; edit names, descriptions, government fee, processing time, private fee, sort order and active state |
| Settings | View office details, slot capacity, notice days, booking window, working hours and holidays. Owner can edit office details and booking limits |
| Audit log | Recent actions: booking created, status changed, token issued, reschedule, tracking attempts, grievance updates |
| Reports | Choose optional from/to dates; download bookings CSV; print or save as PDF from the browser |

### Booking status order

`received` → `pending_confirmation` → `confirmed` → `in_progress` →
`documents_preparation` → `ready_for_collection` → `completed`, plus
`cancelled`.

### Services

Changes to service names, fees, descriptions, processing time and active state
show on the public **Services** and **Fee calculator** pages through
`/api/services`. Inactive services are hidden from public pages and cannot be
booked. The private office fee is never shown publicly.

The dashboard form does not edit the required-documents list. Documents can be
changed only through the API/database.

## 4. Office email

1. Sign in as `owner`.
2. Open **Settings**.
3. Enter the office email in **Email (optional)** and save.
4. The contact page shows the email automatically when it is set. If the email
   is empty, the email row is hidden.

## 5. Working hours and holidays (read-only in dashboard)

The dashboard shows working hours and holidays, but they cannot be changed
there yet. Booking rules always use the database values.

Use the Supabase **Table Editor** or **SQL Editor** to change them.

### Change working hours

`weekday`: 0 = Sunday, 1 = Monday, ... 6 = Saturday.

```sql
-- Example: make Saturday closed
update public.office_hours
set is_open = false
where weekday = 6;

-- Example: change Monday closing time
update public.office_hours
set opens_at = '10:00', closes_at = '17:45'
where weekday = 1;
```

`closes_at` must be later than `opens_at`.

### Add or remove a holiday

```sql
-- Add a holiday
insert into public.office_holidays (holiday_date, reason)
values ('2026-12-25', 'Christmas holiday')
on conflict (holiday_date) do update set reason = excluded.reason;

-- Remove a holiday
delete from public.office_holidays where holiday_date = '2026-12-25';
```

Holidays close booking for that date. Remove test or old holidays.

Note: the home page office-hours box is static text. If the hours change,
update `public/index.html` too.

## 6. Adding staff, resetting passwords and disabling access

There is no staff-management screen yet. Use Supabase.

### Add a staff member

1. Supabase Dashboard → **Authentication → Users → Add user**.
2. Enter the staff email and a strong password. Confirm the email if needed.
3. In **SQL Editor**, link the auth user to an `admins` row:

```sql
insert into public.admins (id, full_name, role, is_active)
select id, 'Staff Name', 'staff', true
from auth.users
where email = 'staff@example.com';
```

Use role `staff`. Use role `owner` only for the owner account.

### Reset a password

Use Supabase Dashboard → **Authentication → Users** to reset or update the
password. The website has no password-reset page.

### Disable a staff member

```sql
update public.admins set is_active = false where id = '<user-id>';
```

Their next admin request is refused. Deleting the auth user also removes the
linked `admins` row (`on delete cascade`).

## 7. Reports and data

- Reports download a CSV of bookings for the chosen date range. It opens in
  Excel. The file is UTF-8 with BOM and guards against formula injection.
- Use the browser print dialog to print or save a dashboard page as PDF.
- Do not send customer data over personal chat. Follow the privacy policy.
- The system stores customer name and mobile number only. Do not enter Aadhaar
  numbers, biometric data, original document scans or bank details in notes.

## 8. Security reminders

- Use a strong, unique password for the owner account.
- Do not share the owner account. Create a staff account for staff.
- Always logout on shared computers.
- Never ask for or share the `service_role` key in chat or in a web page.
- If you think an account is compromised: disable it in Supabase, change the
  password, rotate the Supabase keys, and review the Audit log.

See `docs/LIMITATIONS.md` for current system limits.
