# Studycoach

Studycoach is a freemium study platform for Swedish upper-secondary and lower-secondary mathematics, from year 7 to Matematik 5, with paid private tutoring on top. Students read theory and practise on **procedurally generated tasks that are graded instantly**, at three difficulty levels that mirror the Swedish grading scale (E, C and A).

- **Staging deployment (this branch):** https://studycoach-self.vercel.app
- **Original static site (`main`):** https://simonseg1324.github.io/studycoach/
- **Scope:** 8 courses, 97 moments, 97 theory sections. Every moment has E, C and A generators.

> This README describes the `feat/saas-upgrade` branch. Payments run in Stripe test mode until live keys are added.

## Highlights

- **Parametric task generation** with grade-level (E/C/A) generators, validated by a 300-run-per-generator test suite.
- **Server-side content.** Generators never reach the browser, so the paid material cannot be read from the page source.
- **KaTeX** for all mathematical typesetting, self-hosted.
- **Diagnostic placement test** that is free and needs no account.
- **Serverless full-stack** on Vercel Functions with Supabase Auth and PostgreSQL (Row Level Security).
- **Stripe webhooks** as the only path to premium access and to paid lesson bookings.
- **Transactional email and scheduled reminders** through Resend and Vercel Cron.
- No front-end framework: plain HTML, CSS and ES5 JavaScript, with a hash router.

## Architecture

```
Browser (public/)                          Vercel Functions (api/)                 Supabase
─────────────────                          ───────────────────────                 ────────
index.html   views, hash router            GET  /api/config                        Auth (email, Google, PKCE)
plugga/katalog.js  courses + theory        GET  /api/diagnostic        (free)      Postgres + RLS:
plugga/konto.js    Supabase Auth, JWT ───► POST /api/generate-task (pass check)      profiles
plugga/plugga.js   views, grading          POST /api/record-progress ───────────►    user_progress
                                           POST /api/redeem-code     ───────────►    student_codes, code_attempts
                                           GET  /api/preview   (question, no key)    payments
                                           POST /api/create-checkout ──► Stripe Checkout
                                           POST /api/stripe-webhook ◄── Stripe (signed) ──► grant_premium()
                                           GET  /api/cron/check-renewals ◄── Vercel Cron ──► Resend
lektion.js   packages, booking form ─────► POST /api/create-lesson-checkout ──► lesson_bookings + Stripe
                                           GET  /api/lesson-status
```

### Parametric task generation and E/C/A levels

Each moment (for example `ma3/algebra/rationella-uttryck`) registers generators for three levels through a small engine in `lib/motor.js`:

```js
Plugga.nivaer('ma3/algebra/rationella-uttryck', { E: [...], C: [...], A: [...] });
```

A generator draws random parameters and returns a task object with the question (TeX), one or more accepted answers with tolerance, optional multiple-choice options, a hint, and a worked solution. The engine provides helpers for reduced fractions, polynomials, signed terms, TeX decimal commas and plotted graphs, and shuffles multiple-choice options.

- **E** tests the basic procedure, **C** adds multi-step reasoning, **A** asks for generalisation, proof-like reasoning or unfamiliar combinations.
- A "find the mistake" task type shows a worked solution with one wrong step.
- Content files in `lib/innehall/` run in a Node `vm` sandbox (`lib/innehall.js`). For each request the server picks a template (never repeating one until all have been used) and returns a single task as JSON, only to callers with a valid pass or for a free moment. Grading runs in the browser, so an entitled student's task includes its answer; the generators and the full task pool stay on the server. `GET /api/preview` shows a locked moment's question and answer format, never the key.

### Diagnostic placement test

`GET /api/diagnostic` builds a test of up to 10 tasks, one per moment, spread across a course's areas and mixing E and C difficulty. It is free and needs no login, so a visitor can find their level before deciding to buy. The browser never receives answers, hints or solutions: the key travels in an AES-256-GCM encrypted ticket, `POST /api/diagnostic` grades on the server (same parser as the browser) and returns only right/wrong per task, with a per-IP rate limit stored in Postgres. One introductory moment per course (`lib/gratis.js`) is also free. Theory is always free to read.

### Rendering with KaTeX

All maths is TeX, rendered client-side by a self-hosted KaTeX build in `public/plugga/katex/`. The test suite renders every generated question, option and solution with KaTeX, so a generator that produces invalid TeX fails the build.

### Authentication and database

Supabase Auth handles email/password and Google sign-in (PKCE). Postgres holds:

| Table | Purpose |
|---|---|
| `profiles` | One row per account, created by a trigger on `auth.users`. Holds `has_premium`, `premium_expires_at`, streak and reminder flags. |
| `user_progress` | One row per student, course, moment and level. |
| `student_codes` | Invitation codes that grant a pass; fully closed to clients. |
| `code_attempts` | Rate limiting for code redemption. |
| `payments` | One receipt per Stripe session; the primary key makes grants idempotent. |
| `lesson_bookings` | Private-lesson bookings, `pending` then `paid`. `user_id` is null for guests. |

Design decisions:

- **Reads go straight from the browser under Row Level Security.** A student can only select their own rows, so "My progress" needs no endpoint.
- **Writes go through SQL functions** called with the service role: `record_progress()` (locks the profile row, computes the streak in Swedish time and upserts progress in one transaction), `redeem_student_code()` (row lock, checks for active, used and already redeemed codes) and `grant_premium()`. There are no write policies, so a student cannot set their own premium flag.

### Payments with Stripe

- `POST /api/create-checkout` creates a Checkout Session for the 149 SEK study pass. It does **not** grant access.
- `POST /api/stripe-webhook` verifies the signature against the **raw request body**, then acts on `checkout.session.completed` and `checkout.session.async_payment_succeeded` only when the payment status is `paid`. It branches on `metadata.type`:
  - `study_pass` calls `grant_premium()`: three months, added to the later of now and the current expiry, idempotent per Stripe session.
  - `lesson` marks the booking paid with a conditional `pending → paid` update, then sends two emails, each guarded by its own flag so retries never duplicate them.
- Failures return a 5xx so Stripe retries.
- **Private lessons:** `POST /api/create-lesson-checkout` accepts guests as well as signed-in users, validates the form, takes the price from `lib/lektionspaket.json` (never from the client), stores a pending booking and starts Checkout. Packages: 1, 6 and 10 lessons. `GET /api/lesson-status` lets the thank-you page poll until the booking is paid, without exposing personal data.

### Transactional email and scheduled reminders

- **Resend** sends the lesson confirmation to the customer, a notification to the tutor, and renewal reminders.
- **Vercel Cron** calls `GET /api/cron/check-renewals` daily at 07:00 UTC. The route requires `Authorization: Bearer $CRON_SECRET`, finds passes expiring within 7 days that have not been reminded, sends the email and sets `renewal_reminder_sent`. An in-app banner appears at 14 days or fewer.
- Without a verified sending domain, Resend only delivers to the account owner. Customer emails need a verified domain and a matching `RESEND_FROM`.

### Performance

Fonts are self-hosted with `font-display: swap`. The Supabase client is loaded lazily, so anonymous visitors using the free test never download it. The catalogue (`public/plugga/katalog.js`) is generated at build time by `scripts/bygg-katalog.js` and contains no tasks.

## Repository layout

```
public/             Front end: index.html, plugga/ (app), lektion.js, vendor/, fonts/
api/                Vercel Functions (one file per route), api/cron/ for the scheduled job
lib/                Server code: motor.js (task engine), innehall.js, innehall/*.js (generators),
                    auth.js, pass.js, betalning.js, lektioner.js, epost.js, db.js, gratis.js
supabase/migrations/  Schema, RLS and SQL functions
scripts/            bygg-katalog.js (build), dev.js (local server)
tests/              Test suites
```

## Getting started

Requires Node 20 or later.

```bash
npm install
# Option A: run entirely offline with an in-memory database and a fake Stripe
STUDYCOACH_FAKE_DB=1 STUDYCOACH_FAKE_STRIPE=1 node scripts/dev.js   # http://localhost:3000
# Option B: real services; copy .env.example to .env.local and fill it in
node scripts/dev.js
```

The fake database refuses to start on Vercel. In fake mode, a purchase grants a pass immediately and the redemption code `SIMON-TEST` works.

### Environment variables

Set these in Vercel (Production). Never commit real values.

| Variable | Purpose |
|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase access |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Checkout and webhook verification |
| `RESEND_API_KEY`, `RESEND_FROM` | Email (a verified domain is needed for customer email) |
| `CRON_SECRET` | Authorises the cron route |
| `SITE_URL`, `LEKTION_PRISER`, `LEKTION_NOTIS_MEJL` | Optional overrides |
| `NIVATEST_SECRET` | Optional. Key for the encrypted answer ticket of the placement test (defaults to a key derived from `SUPABASE_SERVICE_ROLE_KEY`) |
| `NODEJS_HELPERS=0` | Optional. The webhook reads the raw body correctly with or without Vercel's Node helpers (see `lib/http.js`); setting this turns the helpers off for all functions |

After every change in Vercel, open `/api/status`. It shows each setting as true/false (never the values), and `allt_klart` is true when payments, webhook, customer email and cron are all configured with a live Stripe key.

### Database setup

Run the files in `supabase/migrations/` in order in the Supabase SQL editor: `grund`, `betalningar`, `lektioner`, `kodforsok`, `granskning`. Then add a Stripe webhook endpoint at `/api/stripe-webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded`, and send a test event from the Stripe Dashboard to check that it answers 200.

GitHub Pages: the repository root holds only a small `index.html`/`404.html` that forwards the old address (simonseg1324.github.io/studycoach, including `#` links) to the Vercel site, so links in CVs keep working after the merge.

## Testing

```bash
npm test
```

CI (`.github/workflows/test.yml`) runs the same command on every push and pull request against a real PostgreSQL 16 service, with no secrets.

| Suite | What it checks |
|---|---|
| `plugga.test.js` | Runs every generator 300 times: the key passes the grader, wrong answers fail, all TeX renders in KaTeX, tasks survive JSON, each level has at least four distinct question forms, diagnostic selection. Also checks what the student actually sees (`tests/notation.js`): no `1x`, `0x`, `x + -3`, `e^{1}`, repeated fractions, floats with a dot or half people, and an "Avrunda till …" task accepts exactly the correctly rounded value. The text clean-up itself lives in `Plugga.snygga` in `lib/motor.js`. |
| `teori.test.js` | Theory renders and has balanced HTML. |
| `api.test.js` | Every route and its 400/401/403/404 paths, free versus locked moments, code redemption, streaks, and the real Supabase calls. |
| `betalning.test.js` | Checkout parameters, webhook with a genuine Stripe signature (bad signature, duplicates, unpaid, other product, database error), payment without a profile (owner notice), refunds, cron windows and flags, missing sender domain, `/api/status`. |
| `vercel-webhook.test.js` | The webhook behind a copy of Vercel's Node helpers (which pre-parse the body), and without them. |
| `nivatest.test.js` | The placement test never sends answers/hints/solutions, server grading equals browser grading, tampered or expired tickets, rate limit. |
| `lektioner.test.js` | Form rules, prices, guest and signed-in checkout, lesson webhook and email failures, missing sender domain, refunds, booking rate limit. |
| `konto.test.js` | Detection of an already registered email at sign-up. |
| `db.test.js` | The migrations against real Postgres: RLS, streaks, code redemption, `grant_premium`, cascading deletes. Runs when `PGHOST` is set. |

The generator tests verify that an answer key agrees with the grader, not that the key is mathematically right, so new generators should also be read by hand.

## Known limitations

- `record-progress` trusts the client's claim that an answer was correct; this only affects a student's own statistics.
- The answer parser strips whitespace, so `2 1/2` is read as `21/2`.
- On Vercel's Hobby plan, cron runs once per day within the scheduled hour, and runtime logs are kept for 30 minutes.

## Further documentation

- [`ARCHITECTURE.md`](ARCHITECTURE.md) – detailed design notes (in Swedish).

## License

Copyright © Simon Segerstedt. All rights reserved. No licence is granted for reuse.
