# CLAUDE.md – gäller ENBART Studycoach-projektet (detta repo)

Studycoach = Simons sida för mattehandledning + pluggverktyget "Plugga". `main` = gamla statiska sidan, live på
GitHub Pages (används i jobbansökningar). SaaS-uppgraderingen byggs på `feat/saas-upgrade` och ska till Vercel.
Rör aldrig `main` och slå inte ihop något förrän Simon säger att hela uppgraderingen är färdigtestad.

## Lägen (viktigast)
- Sidan är i **gratisläget**: `GRATISLAGE=true`, `BETALNINGAR_PA=false`, `LEKTIONER_PA=false` (miljövariabler, tolkas bara i `lib/installningar.js`,
  säkra standardvärden). Ändra aldrig standardvärdena och öppna aldrig betalningar utan Simons uttryckliga ja. Hur man byter: `AKTIVERING.md`.
- Vem får öva: bara `harStudieatkomst()` i `lib/pass.js`. Skapa betalning: bara `skapaSession()` i `lib/betalning.js`. Skriv aldrig premium till databasen för gratislägets skull.
- Google-knappen är dold (`GOOGLE_INLOGGNING=false`) tills allt i `GOOGLE-INLOGGNING.md` är klart. Visa den inte utan Simons ja.
- Personuppgifter: `INTEGRITET.md` och `public/integritetspolicy.html`. Sparar du något nytt om en elev ska båda, och `raderaKonto` i `lib/db.js`, uppdateras. Fyll aldrig i [FYLL I] utan Simons besked.
- Ny text om pris/köp/pass: bakom `gratislage()` i JS eller `data-premium` i HTML. Lektioner: `data-lektion`.

## Tech-stack
- Frontend: ren HTML/CSS/JS (ES5, IIFE:er) i `public/`. Backend: Vercel Functions (Node, CommonJS) i `api/`. Beroenden: supabase-js, stripe.
- Supabase Auth (e-post + Google, PKCE) + Postgres med RLS. Stripe Checkout, Resend (mejl), Vercel Cron. KaTeX i `public/` (vanlig scroll, inget animationsbibliotek).

## Filer
- `public/index.html` (vyer, router `show()`; `#om` är ett kapitel på startsidan), `tavla.css` (designsystem: krittavlan), `hem.js` (startsidan), `plugga/plugga.js` (Plugga, betalvägg, `#plugga/kop|tack`, banderoll, konto), `konto.js`.
- `public/plugga/labb.js` – labben (`linje`, `tallinje`, `derivata`, `tangent`, `rotation`). Platsen markeras med `<div class="pl-lab" data-lab="linje"></div>` i teorin (`lib/innehall/*.js`). Direktlänk: `#plugga/<kurs>/<område>/<moment>/labb`. Plan för fler: `LABB-PLAN.md`.
- Steg med kritpilar i teorin: `$$\begin{aligned} x + 3 &= 7 && \text{subtrahera 3 från båda sidor}\\ x &= 4 \end{aligned}$$` (`stegHtml` i `plugga.js`).
- `public/lektion.js` – betalda privatlektioner: paketkort på Priser, formulär `#lektion/<paket>`, tack `#lektion/tack`.
- `public/plugga/katalog.js` BYGGS (gitignorerad) av `scripts/bygg-katalog.js`: kurser + teori, inga uppgifter.
- `lib/innehall/*.js` – generatorer, BARA på servern (`lib/innehall.js`, `motor.js`, `gratis.js`). `lib/auth.js`, `pass.js`, `http.js`.
- `lib/db.js` – Supabase med service_role, eller låtsasdatabas (`STUDYCOACH_FAKE_DB=1`, aldrig på Vercel).
- `lib/betalning.js` (Stripe + webhook, väljer på `metadata.type`), `lib/lektioner.js` + `lektionsbetalning.js` (lektioner),
  `lib/lektionspaket.json` (PRISER, ändras här eller med env `LEKTION_PRISER`), `lib/epost.js` (Resend), `lib/site.js`.
- `supabase/migrations/`: `…grund.sql`, `…betalningar.sql` (payments, grant_premium), `…lektioner.sql` (lesson_bookings:
  user_id kan vara null = gäst, payment_status pending|paid; RLS: inloggad ser egna, ingen klient skriver).

## API (`api/*.js`)
- `GET /api/config` (+ `gratislage`, `betalning`, `lektioner`), `GET /api/diagnostic`, `GET /api/preview` (aldrig facit), `POST /api/generate-task` (öppen i
  gratisläget; annars krävs pass utom för gratis moment: 401/403), `POST /api/record-progress`, `POST /api/redeem-code` (inloggad).
- `POST /api/delete-account` – raderar det egna kontot. Kräver `{bekrafta:"RADERA"}` och inloggning högst tio minuter gammal (403 `logga-in-igen`).
- `POST /api/create-checkout` – 403 `inte-tillgangligt` när köp är av; annars inloggad; Stripe Checkout 149 kr SEK, engångsköp; svarar `{url}`. Ger INTE pass.
- `POST /api/create-lesson-checkout` – 403 när lektioner eller betalningar är av; annars gäst eller inloggad (då user_id); kontrollerar formuläret, skapar `lesson_bookings`
  (pending) + Checkout med `metadata {type:'lesson', booking_id}`. `GET /api/lesson-status?session_id=` – för tack-sidan.
- `POST /api/stripe-webhook` – signatur på rå kropp; öppen även när köp är av, men testhändelser ignoreras mot riktiga elever; `checkout.session.completed`/`async_payment_succeeded` + `paid`. `type`
  `study_pass` -> `grant_premium` (+3 mån, idempotent via `payments`); `lesson` -> paid + mejl till kund och Simon (flaggor per mejl).
- `GET /api/cron/check-renewals` – Cron 07:00 UTC, `Bearer CRON_SECRET`; mejlar pass som går ut inom 7 dagar (renewal_reminder_sent). Pausad när pass inte går att köpa.

## Miljövariabler (Vercel, Production; aldrig i repot)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`,
  `RESEND_FROM` (verifierad domän krävs för mejl till kunder), `CRON_SECRET`; valfria `GRATISLAGE`, `BETALNINGAR_PA`, `LEKTIONER_PA`, `STRIPE_LAGE`, `GOOGLE_INLOGGNING`, `SITE_URL`, `LEKTION_PRISER`, `LEKTION_NOTIS_MEJL`.

## Starta och testa
- `npm install`, `node scripts/dev.js` (localhost:3000), `.env.local` enligt `.env.example`, eller `STUDYCOACH_FAKE_DB=1`
  (+ `STUDYCOACH_FAKE_STRIPE=1 BETALNINGAR_PA=true GRATISLAGE=false`: köp ger pass direkt; elever elev-gratis/elev-premium, öppna `/?elev=premium` för att se sidan som inloggad, kod SIMON-TEST).
- `npm test` (körs även av CI vid push): plugga, teori, labb, api, lagen, betalning, vercel-webhook, lektioner, konto, db (db kräver PGHOST/PGPORT/PGUSER). Känd bugg: `parse()` läser "2 1/2" som 10,5.
- `npm run test:e2e`: hela elevresan i Chrome mot en låtsas-Supabase (`tests/e2e/`), inga nya beroenden. Kör den när vyer, konto eller lägen ändras.
- Ta INTE Playwright-skärmbilder om Simon inte uttryckligen ber om det (tester och konsolkontroller går bra).
