# Studycoach – arkitektur

Studycoach är en webbplats för mattehandledning med ett inbyggt pluggverktyg ("Plugga")
där elever från årskurs 7 till Matematik 5 kan läsa teori och räkna slumpgenererade uppgifter
som rättas direkt. Version 2 (grenen `feat/saas-upgrade`) är en freemium-tjänst med konton.

- Live (version 1, statisk): https://simonseg1324.github.io/studycoach/
- Kod: https://github.com/SimonSeg1324/studycoach
- Omfattning (december 2026): 8 kurser, 97 moment, 97 teoriavsnitt.

## Översikt (version 2)

```
Webbläsare (public/)                       Vercel Functions (api/)                Supabase
────────────────────                       ───────────────────────                ────────
index.html   vyer, meny, hash-router       GET  /api/config                       Auth (e-post, Google)
plugga/katalog.js  kurser + teori          GET  /api/diagnostic   (gratis)        Postgres + RLS:
plugga/konto.js    Supabase Auth, JWT ───► POST /api/generate-task (pass-skydd)     profiles
plugga/plugga.js   vyer, rättning          POST /api/record-progress ──────────►   user_progress
                                           POST /api/redeem-code     ──────────►   student_codes
                                           GET  /api/preview (fråga, aldrig facit)  payments
                                           POST /api/create-checkout ──► Stripe Checkout (149 kr)
                                           POST /api/stripe-webhook ◄── Stripe (signerad) ──► grant_premium
                                           GET  /api/cron/check-renewals ◄── Vercel Cron ──► Resend (mejl)
lektion.js   paket, bokningsformulär ────► POST /api/create-lesson-checkout ──► lesson_bookings + Stripe
                                           GET  /api/lesson-status (tack-sidan)
         ▲  läser egna rader direkt (RLS)  lib/innehall/  generatorer (bara här)   SQL-funktioner:
         └───────────────────────────────────────────────────────────────────────  record_progress,
                                                                                  redeem_student_code
```

**Lägen:** sidan körs just nu i gratisläget. `lib/installningar.js` tolkar `GRATISLAGE`, `BETALNINGAR_PA` och `LEKTIONER_PA` (säkra
standardvärden) och är den enda källan för API:t, byggfilen `public/installningar.js` och `/api/config`. Studierätten är
`gratisläge || gratis moment || giltigt pass` (`harStudieatkomst` i `lib/pass.js`) och räknas ut vid varje anrop. Betalningsstatusen i
databasen ändras aldrig av läget. Alla lägen, spärren och hur man byter: `AKTIVERING.md`.

**Freemium (när gratisläget är av):** nivåtestet och ett introduktionsmoment per kurs (`lib/gratis.js`) är gratis utan inloggning. Övriga
moment kräver ett aktivt pass: `has_premium = true` och `premium_expires_at > now()`. Teorin är fri att läsa.

## Tekniska val

| Val | Varför |
|---|---|
| Ren HTML/CSS/JS i frontend, inget ramverk | Liten sajt, snabb laddning, inget byggsteg utöver katalogen. |
| Vercel Serverless Functions (Node) | Statisk frontend och API i samma projekt, betalar bara för anrop, ingen server att sköta. |
| Generatorerna bara på servern | Betalinnehållet kan inte läsas i webbläsarens källkod. Klienten får en uppgift i taget som JSON. |
| Supabase (Postgres + Auth) | Färdig inloggning med Google och e-post, riktig SQL-databas och Row Level Security. |
| Skrivningar via SQL-funktioner med `service_role` | Eleven kan aldrig ändra `has_premium` själv; framsteg, streak och kodinlösning blir atomära transaktioner. |
| Läsningar direkt från klienten med RLS | "Mina framsteg" behöver ingen egen endpoint; databasen ser till att man bara ser sina egna rader. |
| Supabase-biblioteket laddas lat | Gratisbesökare (nivåtest, gratis moment) laddar aldrig de ca 57 KB komprimerade. |
| Hash-routing | Varje moment får en delbar länk utan serverkonfiguration. |

## Moduler

### Frontend (`public/`)
- `index.html` – alla vyer, designsystemet (CSS-variabler) och routern `show()`, som skickar `#plugga/...` till `Plugga.render()`.
- `plugga/plugga.js` – vyer (start, kurs, område, moment, teori, nivåtest, Mina framsteg, konto), övningskortet,
  betalväggen och rättningen (`parse()`/`check()`). Hämtar uppgifter från API:t och förhämtar nästa uppgift.
- `INTEGRITET.md` – vad som sparas, hur konton raderas, externa tjänster, källor och beslut som återstår
- `GOOGLE-INLOGGNING.md` – hur Google-inloggningen slås på, kontolänkning och personuppgifter
- `plugga/konto.js` – `window.Konto`: Supabase-klienten (PKCE), session, profil, framsteg, inloggning och `Konto.api()`
  som skickar elevens JWT i `Authorization: Bearer`.
- `plugga/katalog.js` – byggs av `scripts/bygg-katalog.js` (Vercel `buildCommand`): kurser, områden, moment och teori
  med flaggorna `nivaer` och `gratis`, men inga uppgifter.

### Server (`api/`, `lib/`)
- `lib/motor.js` – uppgiftsmotorn: hjälpfunktioner för generatorer (`Plugga.H`), registrering (`kurs`, `lagg`, `nivaer`),
  `pool()` (E/C/A) och `build()` (kör generatorn, blandar flervalsalternativ).
- `lib/innehall/*.js` – kursinnehållet. Körs i en `vm`-sandlåda av `lib/innehall.js`, som också bygger katalogen,
  skapar uppgifter (`nyUppgift`, aldrig samma mall igen förrän alla använts) och nivåtest (`nivatest`).
- `lib/auth.js` – verifierar JWT:n hos Supabase Auth, hämtar profilen och avgör om passet gäller (`lib/pass.js`).
- `lib/betalning.js` – `skapaSession()` (enda vägen till Stripe Checkout, med spärren), Stripe-sessionens parametrar och webhook-logiken (bara `paid` och vår produkt ger pass).
  `lib/epost.js` – påminnelsemejlet och Resend-anropet. `lib/site.js` – sidans adress för länkar.
- `lib/db.js` – Supabase med `service_role`, eller en låtsasdatabas i minnet för lokal utveckling och tester
  (`STUDYCOACH_FAKE_DB=1`, går inte att slå på på Vercel).

### Databas (`supabase/migrations/`)
- `profiles` (1 rad per konto, skapas av en trigger på `auth.users`), `user_progress` (unik per elev, kurs, moment
  och nivå), `student_codes`.
- RLS: `select` på egna rader för inloggade; inga skrivpolicys; `student_codes` helt stängd för klienter.
- `record_progress()` – låser profilraden, räknar streak i svensk tid och gör upsert på framsteget i en transaktion.
- `payments` + `grant_premium()` (migration `…betalningar.sql`) – kvitto per Stripe-session (primärnyckel = idempotens),
  +3 månader på det längsta av nu och nuvarande slutdatum, nollställer `renewal_reminder_sent`.
- `redeem_student_code()` – låser kodraden (`for update`), kontrollerar aktiv/förbrukad/redan inlöst, räknar upp och ger pass.

## Flöde: en låst uppgift (gratisläget av; på hoppar man direkt till steg 3 utan JWT)

1. `#plugga/ak9/geometri/pythagoras` → `viewMoment()` → momentet är inte gratis → `Konto.session()` + `Konto.profil()`.
2. Inget pass: betalväggen (paketets innehåll, logga in, intresseanmälan, elevkod). Pass: nivåväljare och övningskort.
3. `POST /api/generate-task` med JWT. Servern: gratis? annars giltig JWT (401) och aktivt pass (403). Sedan genereras uppgiften.
4. Eleven svarar; `check()` rättar i webbläsaren. Rätt svar → `POST /api/record-progress` → `record_progress()`.

## Flöde: köp och förnyelse

1. Betalväggen / köpsidan / banderollen → `Konto.kop()` → `POST /api/create-checkout` → Stripe Checkout.
2. Stripe → `POST /api/stripe-webhook` (signatur på rå kropp) → `grant_premium()`. Eleven landar på `/?betalning=klar`,
   som `konto.js` skriver om till `#plugga/tack`; den sidan läser profilen var 1,5 s tills slutdatumet har flyttats.
3. Dagligen 07:00 UTC: `GET /api/cron/check-renewals` (Bearer `CRON_SECRET`) → mejl via Resend till pass som går ut inom
   7 dagar → `renewal_reminder_sent = true`. Banderollen i Plugga och Mina framsteg visas vid högst 14 dagar kvar.

## Flöde: betald privatlektion

1. Priser → `#lektion/<paket>` (formulär, ingen inloggning krävs) → `POST /api/create-lesson-checkout`: servern kontrollerar fälten,
   tar priset från `lib/lektionspaket.json`, sparar `lesson_bookings` (pending, user_id om inloggad) och skapar Checkout
   (`metadata {type:'lesson', booking_id}`).
2. Webhooken väljer på `metadata.type`: `lesson` → `paid` (villkorad uppdatering pending→paid) → notis till Simon + bekräftelse
   till kunden via Resend, en flagga per mejl. Tack-sidan `#lektion/tack` frågar `/api/lesson-status` tills bokningen är betald.

## Kvalitet och test (`npm test`)

- `tests/plugga.test.js` – kör varje generator 300 gånger (cirka 79 000 varianter): facit godkänns av `check()`, fel svar
  underkänns, all TeX renderas, uppgifterna överlever JSON, minst fyra uppgiftstyper per nivå, nivåtestets urval.
- `tests/teori.test.js` – teorin i katalogen renderas och har balanserade HTML-taggar.
- `tests/api.test.js` – alla routes med låtsasdatabasen (401/403/404/400, gratis vs låst, kodinlösning, streak) och att
  den riktiga Supabase-kopplingen gör rätt anrop mot Auth och PostgREST.
- `tests/betalning.test.js` – checkout-parametrar, webhook med riktig Stripe-signatur (fel signatur, dubbletter, unpaid,
  annan produkt, databasfel → 500), förhandsvisning utan facit, cron (hemlighet, 7-dagarsfönster, flaggor, Resend-fel).
- `tests/lagen.test.js` – tolkning av variablerna, spärren, köpförsök från alla användartyper, allt innehåll öppet utan konto, premium
  orört, pausade mejl, testhändelser och byte A-B-C-A. `tests/vercel-webhook.test.js` – webhooken bakom en kopia av Vercels helpers.
- `tests/e2e/elevresan.js` (`npm run test:e2e`, eget jobb i CI) – Chrome i fem bredder, registrering, nivåtest, statistik, två webbläsare, läge C.
- `tests/lektioner.test.js` – formulärregler, priser (inkl. `LEKTION_PRISER`), checkout som gäst/inloggad, webhook för lektioner
  (mejl, dubbletter, 403/500 från Resend), lesson-status utan persondata och att passet fortfarande fungerar.
- `tests/db.test.js` – migrationen mot en riktig Postgres 16: RLS (elev ser bara sig själv, kan inte ge sig premium),
  streak över dagar, kodinlösning (förbrukad, inaktiv, samma kod två gånger, längre pass behålls), `grant_premium` och kaskadradering.
- Webbläsartest med Playwright i 375/768/1280 px och Lighthouse (mobil) före varje release.

## Begränsningar och nästa steg

- Betalning kräver läge B eller C (`AKTIVERING.md`), att Simon lägger in Stripe-, Resend- och Cron-variablerna (se CLAUDE.md) och kör migrationen `…betalningar.sql`. I premiumläget utan påslagna betalningar visas "Köp öppnar snart" och intresseanmälan.
- Resends gratisplan får utan egen verifierad domän bara mejla kontoägaren: påminnelsemejl till elever kräver en domän.
- Cron på Hobby-planen körs en gång per dygn, någon gång under den timmen.
- E/C/A finns för alla 97 moment (`lib/innehall/*-niva.js`). Läs exempel för hand när du lägger till nya: testerna kontrollerar bara facit mot sig självt.
- `/api/redeem-code` har spärr mot gissning av koder (tabell `code_attempts`, migrationen `…kodforsok.sql`); elevkoder bör ändå vara långa och slumpade.
- `record-progress` litar på att klienten säger att svaret var rätt (påverkar bara elevens egen statistik).
- CI (`.github/workflows/test.yml`) kör `npm test` vid varje push. Känd bugg: `parse()` tar bort mellanslag, så "2 1/2" tolkas som 10,5.
