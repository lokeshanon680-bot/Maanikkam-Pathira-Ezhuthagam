# Deployment guide

Status: **not deployed.** `main` and the live website are unchanged.
Deploy only after the owner gives explicit approval.

## 1. What is deployed

| Item | Notes |
|---|---|
| `worker.js` | Serves the static site from `public/` and runs all `/api/*` routes |
| `public/` | HTML, CSS, JS, images, and `public/assets/forms/*.pdf` |
| `manifest.json` | Entry point `worker.js`, assets directory `public`, `spa: false` |
| `supabase/migrations/` | Applied by the owner in Supabase SQL Editor (`0001`–`0005`). No migration is pending |

There is no build step. The site is static files plus one Worker file.

## 2. Required Worker environment variables

| Name | Value | Notes |
|---|---|---|
| `SUPABASE_URL` | Supabase project URL | Public value |
| `SUPABASE_ANON_KEY` | Supabase anon / publishable key | Public value; RLS limits access |
| `ASSETS` | Static assets binding | Existing binding for `public/` |

Do **not** add `SUPABASE_SERVICE_ROLE_KEY` to the Worker. It bypasses Row Level
Security and belongs only on local setup, test and backup scripts.
`SESSION_SECRET` is not used. Admin sessions use Supabase login tokens in
`HttpOnly` cookies.

`PUBLIC_SITE_URL` in `.env.example` is only a reference value for local work.
The Worker does not read it.

## 3. Before deployment (checklist)

1. Owner approval is recorded (chat or written message).
2. `dev` tests pass: API suite, browser tests, and anon permission checks.
3. Confirm the `dev` commit to deploy. Do not merge into `main` without approval.
4. Take a manual database backup first. See `docs/BACKUP-RESTORE.md`.
5. Check Supabase migrations `0001`–`0005` are applied.
6. Check the owner admin account (`admins` row, role `owner`, `is_active = true`)
   can sign in at `/admin.html`.
7. Check office settings: phone, address, email, slot capacity, notice days,
   booking window. The office email is set by the owner in **Settings**; the
   contact page shows it only when it is set.
8. Confirm the live site URL and custom domain are known. The current live site
   is `https://maanikkam-pathira-ezhuthagam-cdgots.freebuff.site/`.

## 4. Deployment steps

The project has no `wrangler.toml` and no deploy script. Deploy through the
existing hosting dashboard or the owner's normal Worker deployment process.

1. Select the `dev` branch (or the approved commit) as the source.
2. Set the three Worker bindings in section 2. Do not add the service role key.
3. Confirm the entry point is `worker.js` and the assets directory is `public/`.
4. Deploy to the live host only after approval. For a safer first step, deploy
   to a preview/staging URL and run section 5 there.
5. Do not change DNS, custom domain, database, or production data unless the
   owner approves that specific change.

## 5. Post-deploy verification

Run these checks on the deployed URL:

- `GET /` returns the home page with security headers.
- `GET /api/health` returns `{"ok":true,...}`.
- `GET /api/services` returns the 18 active services and no `private_fee`.
- `GET /api/office` returns office settings, hours and holidays; no `slot_capacity`.
- `services.html` and `fees.html` show live service names and fees.
- `forms.html` downloads real `.pdf` files (`Content-Type: application/pdf`).
- Footer links open `privacy.html`, `accessibility.html` and `terms.html`.
- Booking create, status tracking and grievance create work end to end.
- Owner login at `/admin.html` works; session cookie starts with `mpe_at` and
  has `HttpOnly`, `SameSite=Strict`, `Secure` on https, `Path=/api/admin`.
- Staff account cannot save settings (`403 OWNER_ONLY`).
- Admin dashboard loads bookings, grievances, customers, services, audit and
  reports from the real database.
- `curl -I https://<site>/` shows `Content-Security-Policy`,
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`.

Record test data, then delete it. Do not leave test bookings or test admins in
the production database.

## 6. Rollback

- Keep the previous working deployment commit ready. The baseline `main` is
  `e802f37`; the latest tested `dev` commit is in the final report and git log.
- To roll back, redeploy the previous commit or restore the previous Worker
  version in the hosting dashboard.
- No migration rollback is needed for this release: no new database migration
  is part of it.
- Do not delete production data during a rollback.
- If a database change is ever needed, take a backup first and use
  `docs/BACKUP-RESTORE.md`.

## 7. Post-deploy housekeeping

- Give the owner the live admin URL and a short reminder of `docs/ADMIN-GUIDE.md`.
- Set the office email in **Settings** if it is still empty.
- Set a backup schedule (manual on free plan).
- Watch Worker logs for `5xx` errors and `RATE_LIMITED` spikes after launch.
