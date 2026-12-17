# Supabase setup — what you do, what I do

**Status: completed.** The project was created and migrations `0001`–`0005` are applied. The owner account (`lokeshanon680@gmail.com`) exists. This page is kept as a setup record.

Your five points are approved. This file lists the smallest set of steps to get a
real database, and who does each step.

The project must live under **your** Supabase account, so I cannot create it for
you. Sign up, make one project, copy three values. That is all I need.

---

## Step 1 — make the account and the project (about 5 minutes)

1. Open the sign-up page from the link in the chat.
2. Sign up with the office email address.
3. In the dashboard, choose **New project**.
   - Name: `maanikkam-pathira`
   - Database password: let Supabase generate one, then save it somewhere safe.
     This password is **not** needed by the website. Keep it for backups.
   - Region: **Southeast Asia (Singapore)** — the closest region to Tamil Nadu.
   - Plan: Free.
4. Wait until the project says **Active**.

## Step 2 — copy three values

In the project, open **Settings → API** (or **Project Settings → API Keys**).

| Value on that page | Goes into `.env` as |
|---|---|
| Project URL | `SUPABASE_URL` |
| `anon` / publishable key | `SUPABASE_ANON_KEY` |
| `service_role` / secret key | `SUPABASE_SERVICE_ROLE_KEY` |

The `service_role` key can read and write everything. It stays on the server only.

## Step 3 — put the values in a local file (do not paste them in chat)

In the project folder:

```bash
cp .env.example .env
```

Open `.env` in a text editor and fill the lines you need. `.env` is already
ignored by git, so it never goes to GitHub. There is no `SESSION_SECRET` value.
The Worker needs only `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The service role
key is for local setup, test and backup scripts only and must never go into the
Worker.

Then tell me: "keys are in .env". I read the file from disk; the values never
appear in the chat.

## Step 4 — what I do next (no action from you)

1. Apply `supabase/migrations/0001_init.sql`, then `0002_seed_services.sql`.
   There is no `psql` or Supabase CLI on this computer, so I run each file in the
   dashboard **SQL Editor** through the browser, in one transaction each.
2. Test the security rules in both directions:
   - `anon` read of `bookings` and `customers` must fail.
   - `api_create_booking()` must succeed and return an `MPE-…` reference.
   - `api_track_booking()` must fail with the wrong phone digits.
   - a second call with the same idempotency key must not make a second booking.
3. Create the owner admin user (you give the email and password at that point),
   then add the `admins` row with role `owner`.
4. Put the keys into the Worker environment and build the `/api` routes.

## Optional: office email

- The old government email address was removed.
- The office email is now optional. The owner can enter it in the dashboard
  **Settings** tab. The contact page shows it automatically when it is set. If
  it is empty, the contact page hides the email row.

## Owner login

The owner admin account was created (`lokeshanon680@gmail.com`, admin name
`Ramu`, role `owner`). No public sign-up exists. See `docs/ADMIN-GUIDE.md` for
adding staff and resetting passwords.

## Stop rules

- I do not deploy anything.
- I do not change the live site.
- If a migration fails, I stop and report the error. I do not edit the SQL until
  you see the failure.
