# Technical Audit — Maanikkam Pathira Ezhuthagam

Date: 16 December 2026
Audited by: Freebuff (Buffy)
Scope: the full project folder (static site + Cloudflare Worker), the live site, and the public GitHub repository.

**Progress:** C2 (false government identity) is fixed and verified in the browser in both languages. All migrations (`0001`–`0005`) are applied and tested. The Worker API, admin dashboard, API-connected public pages, legal pages and PDF forms are built on `dev` and tested locally. **Not deployed.** See `docs/DB-SCHEMA.md`, `docs/FRONTEND.md` and `docs/SECURITY.md`.

---

## 1. What was inspected

| Item | Result |
|---|---|
| Project folder | `worker.js`, `manifest.json`, `public/` (9 HTML pages, `style.css`, `script.js`, `i18n.js`, `layout.js`, `assets/logo.webp`) |
| Server code | `worker.js` — 5 lines: `return env.ASSETS.fetch(request)` |
| Build / package config | None. No `package.json`, no build step, no dependency list |
| Database | None. No client library, no connection string, no `.env` |
| GitHub repo | Public, `main`, 2 commits, 14 files at root (flat: `booking.html`, `script.js`, ... — no `public/` folder, no logo asset) |
| Deployed site | `maanikkam-pathira-ezhuthagam-cdgots.freebuff.site` — same pages as the folder |
| Backup | Copy at `/tmp/mpe-backup`, git baseline commit `e1ed3e0`, tag `baseline-v1`, branch `dev` created |
| Lines of code | ~1,400 lines of site code (script.js 886, style.css 276, i18n.js 247, layout.js 114) |

The GitHub repo is **not** an exact copy of this project: it is flat, has no `assets/logo.webp`, and has no `manifest.json`/`worker.js`.
So GitHub and the deployed site have already drifted apart. This must be fixed before any new deploy.

---

## 2. Summary

The site is a **well-made brochure**: good bilingual pages, clear service lists, a fee calculator, readable CSS, working mobile menu.

It is **not an office management system**. There is no server, no database, and no admin. Every booking a customer makes is saved **only in that customer's own browser**. The office never sees it.

Three problems must be fixed before the site can go live as a real system:

1. **No backend** — data is lost, invisible, and not shared.
2. **False government identity** — the header says "Government of Tamil Nadu" and the site uses a `tnreginet.gov.in` email address.
3. **Unsafe tokens and input handling** — token collisions are likely, and customer text is inserted as HTML.

---

## 3. Findings, by priority

### CRITICAL

**C1. No backend. Bookings and grievances exist only in the customer's browser.**
Evidence: `worker.js:3`, `script.js:494-496` (`store` = `localStorage`), `script.js:682` (`BOOK_KEY = "sro_bookings"`), `script.js:859` (`GR_KEY`).
Impact: The office cannot see a single booking. Clearing browser data deletes all records. A second device sees nothing.
The site itself admits this: the status page prints "in this demo site, you can only see tokens booked in your own browser" (`script.js:836`).

**C2. The site claims to be the Government of Tamil Nadu.**
Evidence:
- `layout.js:22` — top bar: "தமிழ்நாடு அரசு | Government of Tamil Nadu" with a shield emblem.
- `layout.js:41-42` — "கள்ளக்குறிச்சி மாவட்டம் · ஊரகப் பதிவு இயக்ககம்" and "Registration Department".
- `index.html:44`, `layout.js:63`, `contact.html:33` — email `sr-office@tnreginet.gov.in`.
- `layout.js:80` — "குறைதீர்ப்பு: 1100" (state grievance line).

Impact: This is a **private documentation assistance office**. Claiming to be a government department is a legal risk (impersonation, consumer protection, DPDP consent validity) and a trust risk. It also contradicts the footer, which already says "This website is a demo design".
This is the highest-risk content issue in the project.

**C3. Tokens can collide and are easy to guess.**
Evidence: `script.js:691-694`:
```js
const n = Math.floor(1000 + Math.random() * 9000);
return `SRO-${today.getFullYear()}-${n}`;
```
Only 9,000 possible values per year. No uniqueness check, no database constraint, `Math.random()` is not secure.
Impact: two customers can get the same token; anyone can walk the number range and read other people's bookings once a database exists.

**C4. Customer input is rendered as HTML (stored XSS).**
Evidence: `script.js:707` (booking list), `script.js:765-773` (ticket), `script.js:820-844` (status result), `script.js:855` (grievance message).
Customer name and note go into `innerHTML` without escaping.
Impact: a customer can store a script that runs in the browser of anyone who opens that record — including, later, the admin dashboard.

**C5. No server-side validation, no slot control.**
Evidence: `booking.html` uses `novalidate`; checks exist only in `script.js:737-745`; `#bkDate` `min` is set client-side only (`script.js:685`).
No check for: Sunday/holiday, office hours, slot capacity, conflicting slots, past dates (bypassable), duplicate submissions.
Impact: the office can be over-booked without limit, and bookings can land on closed days.

**C6. Grievances are unreachable.**
Evidence: `script.js:857-861`. Random 3-digit id, saved to `localStorage` only. No admin view, no status, no history.
Impact: a grievance is functionally lost. The page promises "a reply within 15 working days" — that promise cannot be kept.

### HIGH

**H1.** No authentication, no admin area, no roles, no sessions. (Phase 5 and 6 are entirely missing.)

**H2.** The status page shows the applicant's full name with only a guessable token as verification (`script.js:820-844`). No second check, no rate limit.

**H3.** No security headers. The Worker can add CSP, HSTS, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options` — none are set (`worker.js`).

**H4.** The customer list of "your bookings" is not cancellable or reschedulable, and "Clear all" silently deletes records that the office may consider real (`script.js:775-783`).

**H5.** The Forms page is misleading. It offers "PDF · 240 KB" downloads that produce a plain `.txt` file (`script.js:868-884`), and the sample sheet asks the user to write an **Aadhaar number** on it. Two problems: false labelling, and soliciting an ID number the office does not need. **Resolved:** the forms page now links 8 real PDF forms in `public/assets/forms/`; the forms contain no Aadhaar number field.

**H6.** Footer links "Privacy Policy", "Accessibility" and "Terms" are `href="#"` (`layout.js:89-91`). They are dead buttons. No privacy policy, no terms, no consent notice, no retention/deletion policy exists (Phase 10 missing). **Resolved:** the footer links now open `public/privacy.html`, `public/accessibility.html` and `public/terms.html`.

**H7.** Fee data is partly placeholders: "₹—" in `script.js` for patta, copy, search (`fee` strings), and `RATES` rates are hardcoded with a flat 10% urban uplift. Fine as an estimate, but it must be labelled and owned by the office, not by code.

**H8.** GitHub and the live site have drifted (see section 1). No `package.json`, no README for operations, no tests, no CI.

### MEDIUM

**M1.** Duplicate submission: the submit handler has no lock or idempotency key, so a double click or a slow phone can create two bookings (`script.js:715-773`).
**M2.** `i18n.js` translates by exact-string lookup in a 150-entry dictionary. Any wording change silently falls back to Tamil in English mode. Dynamic content must be translated in code (`t()`), which the new pages should do directly.
**M3.** `style.css:275` targets `.notification-list`, a class that does not exist in any page (dead rule).
**M4.** The `resume/` folder (4 PDFs + `resume.html`) sits inside the deployed project but is unrelated to this office. It is excluded from git now, but it is still served by the current deploy.
**M5.** No `robots.txt`, no 404 page, no sitemap, no canonical URLs.
**M6.** Modal has no focus trap (`script.js:588-596`); Escape and restore-focus do work.
**M7.** Font-size and contrast choices are not saved between pages (reset on every navigation).
**M8.** No `lang`/`dir` attributes are updated per page beyond `i18n.js:apply()`; acceptable, but `<html lang>` starts as `ta` on every page even for English users.

### LOW

**L1.** Email `sr-office@tnreginet.gov.in` on a private site (same as C2).
**L2.** "3-7 வேலை நாட்கள்" hero stat contradicts several services listed as 15–30 days.
**L3.** Print CSS hides `.section` entirely (`style.css:271`), so printing the booking page from a browser prints only the ticket — but a user who prints the status result gets a blank page.
**L4.** No `maxlength` on any free-text input.
**L5.** No monitoring or error reporting of any kind.

---

## 4. What already works and must be preserved

- Tamil-first identity, typography (Noto Sans Tamil) and the navy/saffron/green palette.
- English toggle covering static text and attribute text (`i18n.js`).
- 18 services with documents, fees and processing times, in both languages.
- Category filter, service search, service modal with documents.
- Fee calculator layout and its disclaimer.
- Notices and FAQ pages.
- Mobile menu, skip link, focus styles, high-contrast mode, font-size tools.
- Print-friendly ticket.

**Rule:** no existing page, colour, service entry or language feature is removed. New pages are added.

---

## 5. Root cause

The project is a static site with a 5-line asset Worker. Phases 3–12 all need one thing the project does not have: **a server with a database**. That single decision drives everything else.

### Recommended architecture (no new framework, no build step)

- **Frontend:** the existing static pages, unchanged in structure. New pages: `admin.html` (dashboard), `login.html`, `privacy.html`, `terms.html`.
- **Backend:** the same Cloudflare Worker, extended into an API (`/api/...`). It already deploys here; nothing new to host.
- **Database + Auth:** Supabase (PostgreSQL, Row Level Security, email/password auth for the office).
- **Secrets:** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. The service-role key stays in the Worker only, never in a browser file. An `.env.example` will be provided.
- **Tokens:** generated in the Worker from a cryptographic source, with a `UNIQUE` database column and retry on conflict.
- **Reports:** server-generated CSV (opens in Excel) and print-to-PDF. No heavy client libraries.

---

## 6. Prioritised implementation plan

| Step | Work | Approval needed |
|---|---|---|
| 0 | Done: backup, git baseline, `dev` branch | — |
| 1 | Fix C2 false government identity, H6 legal pages, H5 forms page, L2 stat. Pure content/code. | No |
| 2 | Add Worker security headers (H3) and an `/api` skeleton with error handling | No |
| 3 | Write `supabase/schema.sql` + migration files: admins, customers, services, bookings, appointments, tokens, status history, grievances, audit logs; constraints, indexes, RLS | No (files only) |
| 4 | Admin login + protected dashboard shell | No (code), yes (Supabase project) |
| 5 | Booking + appointment + token backend, server validation, slot capacity, cancel/reschedule | yes (apply schema) |
| 6 | Grievance + status tracking with second-factor verification | yes (apply schema) |
| 7 | Dashboard modules: booking, appointment, customer, work status, services, grievances, reports, settings, notifications | No |
| 8 | Security test + functional test (Phases 9, 12) and reports | No |
| 9 | Production deploy | **explicit approval** |

### Approval points that need your answer now

1. **Create a Supabase project** under your email, and later apply the schema to it. Your keys will be written only into the Worker's environment, never into a page.
2. **Correct the government branding** on the pages (header top bar, subtitle, email address, helpline). This is a content change to the live pages, but it does not touch data or hosting.

Rollback for steps 1–8: `git checkout main` (baseline tag `baseline-v1`), or restore `/tmp/mpe-backup`. Nothing on the live site changes until step 9.

---

## 7. What cannot be done by me

- I cannot push to GitHub or change the live deploy without your approval and your credentials.
- I cannot test on a real phone. I will test at mobile widths in a browser.
- A real "automatic backup and restore test" (Phase 11) depends on the Supabase plan. The free plan does not include scheduled backups; I will document a restore procedure and a manual dump command, and say plainly what is not automatic.

```chart
{
  "type": "bar",
  "title": "Chart title",
  "x": "label",
  "series": [
    {
      "key": "value",
      "label": "Value"
    }
  ],
  "data": [
    {
      "label": "A",
      "value": 3
    },
    {
      "label": "B",
      "value": 5
    },
    {
      "label": "C",
      "value": 4
    }
  ]
}
```
