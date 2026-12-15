# CLAUDE.md – gäller ENBART Studycoach-projektet (detta repo)

Studycoach = Simons sida för mattehandledning + pluggverktyget "Plugga". `main` = gamla statiska sidan, live på
GitHub Pages (används i jobbansökningar). SaaS-uppgraderingen byggs på `feat/saas-upgrade` och ska till Vercel.
Rör aldrig `main` och slå inte ihop något förrän Simon säger att hela uppgraderingen är färdigtestad.

## Tech-stack
- Frontend: ren HTML/CSS/JS (ES5, IIFE:er) i `public/`. Backend: Vercel Serverless Functions (Node, CommonJS) i `api/`.
- Supabase: Auth (e-post/lösenord + Google, PKCE) + Postgres med RLS. Stripe Checkout (betalning), Resend (mejl), Vercel Cron.
- Beroenden: `@supabase/supabase-js`, `stripe`. KaTeX, GSAP, Lenis, Supabase UMD ligger i `public/`. CSS-variabler i index.html.

## Filer
- `public/index.html` – vyer, meny, CSS, routern `show()`. `public/plugga/plugga.js` – vyer, övningskort, betalvägg,
  köp (`#plugga/kop`), tack (`#plugga/tack`), förnyelsebanderoll, nivåtest, framsteg, konto. `konto.js` – `Konto` (session, `api()`, `kop()`).
- `public/plugga/katalog.js` BYGGS (gitignorerad) av `scripts/bygg-katalog.js`: kurser + teori, inga uppgifter.
- `lib/innehall/*.js` – kursinnehåll och generatorer, BARA på servern. `lib/innehall.js` (nyUppgift, nivatest, forhandsvisning),
  `lib/motor.js`, `lib/gratis.js` (ett gratis moment per kurs), `lib/pass.js`, `lib/auth.js`, `lib/http.js` (inkl. `lasRaText`).
- `lib/db.js` – Supabase med service_role, eller låtsasdatabas (`STUDYCOACH_FAKE_DB=1`, aldrig på Vercel).
- `lib/betalning.js` (Stripe: session + webhook-logik), `lib/epost.js` (Resend), `lib/site.js` (sidans adress).
- `supabase/migrations/`: `…grund.sql` (tabeller, RLS, record_progress, redeem_student_code), `…betalningar.sql` (payments, grant_premium).

## API (`api/*.js`)
- `GET /api/config` – Supabase-URL, anon-nyckel, `betalning` (true om STRIPE_SECRET_KEY finns). `GET /api/diagnostic?kurs=` – nivåtest, gratis.
- `POST /api/generate-task` – gratis moment utan login, annars JWT + giltigt pass (401, 403 `kraver-pass`). `GET /api/preview` – låst moments fråga, aldrig facit.
- `POST /api/record-progress`, `POST /api/redeem-code {kod}` – inloggad.
- `POST /api/create-checkout` – inloggad; Stripe Checkout 149 kr SEK, engångsköp; svarar `{url}`. Ger INTE pass.
- `POST /api/stripe-webhook` – verifierar signaturen på rå kropp; `checkout.session.completed` (+ `async_payment_succeeded`) med
  `payment_status=paid` -> `grant_premium` (+3 mån på det längsta av nu/slutdatum, nollställer påminnelse, idempotent via `payments`).
- `GET /api/cron/check-renewals` – Vercel Cron 07:00 UTC dagligen; kräver `Authorization: Bearer CRON_SECRET`. Pass som går ut
  inom 7 dagar och `renewal_reminder_sent=false` får mejl via Resend, sedan flaggan true. Misslyckat mejl försöks igen nästa dygn.

## Miljövariabler (Vercel, Production; aldrig i repot)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
  `RESEND_API_KEY`, `RESEND_FROM` (verifierad domän krävs för att mejla elever), `CRON_SECRET`, valfri `SITE_URL`.

## Starta och testa
- `npm install`, `node scripts/dev.js` (localhost:3000), `.env.local` enligt `.env.example`, eller `STUDYCOACH_FAKE_DB=1`
  (+ `STUDYCOACH_FAKE_STRIPE=1`: köp ger pass direkt; elever elev-gratis/elev-premium, kod SIMON-TEST).
- `npm test`: plugga, teori, api, betalning, db (db kräver PGHOST/PGPORT/PGUSER). Känd bugg: `parse()` läser "2 1/2" som 10,5.
- Ta INTE Playwright-skärmbilder om Simon inte uttryckligen ber om det (tester och konsolkontroller går bra).
