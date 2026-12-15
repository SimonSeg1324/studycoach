# CLAUDE.md – gäller ENBART Studycoach-projektet (detta repo)

Studycoach = Simons sida för mattehandledning + pluggverktyget "Plugga". `main` = gamla statiska sidan, live på
GitHub Pages (används i jobbansökningar). SaaS-uppgraderingen byggs på `feat/saas-upgrade` och ska till Vercel.
Rör aldrig `main` och slå inte ihop något förrän Simon säger att hela uppgraderingen är färdigtestad.

## Tech-stack
- Frontend: ren HTML/CSS/JS (ES5, IIFE:er) i `public/`. Backend: Vercel Serverless Functions (Node, CommonJS) i `api/`.
- Supabase: Auth (e-post/lösenord + Google, PKCE) och Postgres med RLS. Enda beroendet: `@supabase/supabase-js`.
- KaTeX (`public/plugga/katex/`), GSAP + Lenis + Supabase UMD (`public/vendor/`). Instrument Serif/Sans, CSS-variabler i index.html.

## Filer
- `public/index.html` – vyer, meny (Plugga-pill, Mina framsteg, Logga in/Mitt konto), CSS, routern `show()`.
- `public/plugga/plugga.js` – vyer, övningskort, betalvägg, nivåtest, Mina framsteg, konto, `parse`/`check`.
- `public/plugga/konto.js` – `Konto`: Supabase-klienten (laddas lat), session, profil, `Konto.api(...)`.
- `public/plugga/katalog.js` – BYGGS (gitignorerad) av `scripts/bygg-katalog.js`: kurser + teori, inga uppgifter.
- `lib/innehall/*.js` – kursinnehåll och generatorer, BARA på servern. `lib/motor.js` (Plugga.H, kurs/lagg/nivaer,
  pool, build), `lib/innehall.js` (ladda, katalog, nyUppgift, nivatest), `lib/gratis.js` (gratis moment, ett per kurs).
- `lib/db.js` (Supabase med service_role, eller låtsasdatabas om `STUDYCOACH_FAKE_DB=1`, aldrig på Vercel),
  `lib/auth.js` (JWT -> användare + profil + pass), `lib/pass.js` (harPass, streak i svensk tid), `lib/http.js`.
- `supabase/migrations/20261215000000_grund.sql` – tabeller, RLS, trigger, `record_progress`, `redeem_student_code`.

## API (`api/*.js`)
- `GET /api/config` – publik Supabase-URL + anon-nyckel. `GET /api/diagnostic?kurs=` – nivåtest, alltid gratis.
- `POST /api/generate-task {kurs,omrade,moment,niva,hoppa}` – gratis moment utan login; annars Bearer-JWT +
  has_premium + premium_expires_at > now (401 inte inloggad, 403 `kraver-pass`).
- `POST /api/record-progress {kurs,omrade,moment,niva}` – inloggad; user_progress +1 och streak. Utan nivåer = C.
- `POST /api/redeem-code {kod}` – inloggad; giltig kod -> pass i valid_months.

## Databas (Supabase)
- `profiles` (id=auth.users, email, has_premium, premium_expires_at, stripe_customer_id, unlocked_via_code,
  current_streak, last_active_date, renewal_reminder_sent), `user_progress` (user_id, course_id, topic_id =
  'omrade/moment', difficulty E/C/A, solved_count; unik per elev+moment+nivå), `student_codes` (code VERSALER).
- RLS: elever får bara SELECT på egna rader. Alla skrivningar via servern/SQL-funktionerna. Koderna syns aldrig.

## Starta och testa
- `npm install`, sedan `node scripts/dev.js` (http://localhost:3000). `.env.local` med variablerna i `.env.example`,
  eller `STUDYCOACH_FAKE_DB=1` (användare elev-gratis/elev-premium, koden SIMON-TEST).
- `npm test`: plugga, teori, api, db (db kräver PGHOST/PGPORT/PGUSER). Känd bugg: `parse()` läser "2 1/2" som 10,5.
- Ta INTE Playwright-skärmbilder om Simon inte uttryckligen ber om det (tester och konsolkontroller går bra).
