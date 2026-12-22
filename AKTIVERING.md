# Byta läge: gratis, betalning och lektioner

Studycoach är just nu helt gratis. Premium, Stripe och lektionsbokningen finns kvar i koden men är avstängda. Du byter läge med
miljövariabler i Vercel. Ingen kod behöver ändras och databasen påverkas inte.

**Var:** Vercel → projektet `studycoach` → Settings → Environment Variables. Välj miljön **Production** för den riktiga sidan.
**En ny deploy krävs:** Deployments → den senaste → ⋯ → Redeploy. Variabler gäller aldrig driftsättningar som redan är gjorda.

## Lägena

| Läge | `GRATISLAGE` | `BETALNINGAR_PA` | `LEKTIONER_PA` | Vad som händer |
|---|---|---|---|---|
| **A – gratis (nu)** | `true` | `false` | `false` | Allt studieinnehåll öppet, även utan konto. Inget går att köpa eller boka. |
| **B – betalplattform** | `false` | `true` | `false` | Ett gratis moment per kurs, resten kräver pass. Pluggpasset (149 kr) går att köpa. |
| **C – full lansering** | `false` | `true` | `true` | Som B, plus privatlektioner. |
| **D – test** | valfritt | `true` | valfritt | Lokalt eller i Preview med ett eget Supabase-projekt, aldrig i Production. |

Bara `true` och `false` räknas. Saknas en variabel, eller är den felstavad, gäller den variabelns värde i läge A. Övriga kombinationer:

- `GRATISLAGE=true` och `BETALNINGAR_PA=true`: allt är gratis och passet säljs **inte**. Lektioner kan säljas om `LEKTIONER_PA=true`.
- `BETALNINGAR_PA=false` och `LEKTIONER_PA=true`: lektionerna förblir stängda, eftersom alla lektionspaket betalas i Stripe.
- `GRATISLAGE=false` och `BETALNINGAR_PA=false`: vanliga premiumregler, elevkoder fungerar, köp visas som "öppnar snart".

En Stripe-nyckel öppnar aldrig betalningar. Alla villkoren nedan måste stämma, annars svarar köpen 403 (`betalningsSparr` i
`lib/installningar.js`):

1. `BETALNINGAR_PA=true`
2. `STRIPE_LAGE` är `test` (standard) eller `live`, och `STRIPE_SECRET_KEY` är av samma sort (`sk_test_` eller `sk_live_`)
3. `STRIPE_WEBHOOK_SECRET` finns
4. testläge används inte i Production eller mot produktionens databas
5. liveläge används bara i Production

## Läge D: testa betalningarna

**Enklast, helt lokalt** (låtsas-Stripe och låtsasdatabas, inget lämnar datorn):

```bash
GRATISLAGE=false BETALNINGAR_PA=true LEKTIONER_PA=true STUDYCOACH_FAKE_DB=1 STUDYCOACH_FAKE_STRIPE=1 npm run dev
```

Öppna `http://localhost:3000/?elev=gratis` eller `?elev=premium`. `npm test` och `npm run test:e2e` kör hela flödet automatiskt.

**Med Stripes riktiga testläge:** skapa ett **separat** Supabase-projekt och kör filerna i `supabase/migrations/` där. Lägg det
projektets variabler, `sk_test_`-nyckeln och hemligheten från en egen testwebhook i `.env.local` eller i Vercels miljö **Preview**.
Sätt `BETALNINGAR_PA=true` och `GRATISLAGE=false`. Webhooken måste kunna nå servern, annars går testköpet
igenom utan att passet ges: lokalt behövs Stripe CLI (`stripe listen --forward-to localhost:3000/api/stripe-webhook`), och en Preview
kräver ett undantag i Vercels Deployment Protection. Pekar `SUPABASE_URL` på produktionens projekt vägrar servern. Byter du
produktionsprojekt i Supabase: uppdatera `PRODUKTIONSPROJEKT` i `lib/installningar.js`.

## Öppna riktiga betalningar (läge B eller C)

Gör det i den här ordningen. Först när du får bedriva verksamhet.

1. **Stripe:** aktivera livekontot (företagsuppgifter, bank). Skapa en webhook i **liveläge** till
   `https://studycoachsimon.se/api/stripe-webhook` med `checkout.session.completed` och `checkout.session.async_payment_succeeded`.
2. **Resend och cron:** kontrollera att domänen är verifierad och att `RESEND_API_KEY`, `RESEND_FROM` (adress på den domänen) och
   `CRON_SECRET` finns i Vercel, Production. `LEKTION_NOTIS_MEJL` är valfri: dit skickas notiser om nya lektionsbokningar.
3. **Supabase:** ingen migrering behövs. Rensa kvar testköp (rader i `payments` vars id börjar på `cs_test_`) och de testkonton som
   fått pass av dem. Titta igenom listan först.
4. **Vercel, Production:**
   - `STRIPE_SECRET_KEY` = `sk_live_…`
   - `STRIPE_WEBHOOK_SECRET` = livewebhookens `whsec_…`
   - `STRIPE_LAGE` = `live`
   - `GRATISLAGE` = `false`, `BETALNINGAR_PA` = `true`, `LEKTIONER_PA` = `false` (B) eller `true` (C)
5. **Settings → Environment Variables → System Environment Variables** ska vara påslaget (ger `VERCEL_ENV`, som liveläget kräver).
6. Gå igenom priser, villkor, ångerrätt och integritetstext. Berätta för eleverna i god tid.
7. **Kontoradering och köp (måste byggas först):** raderar någon sitt konto med en öppen Stripe-sida och sedan betalar, tas pengarna men
   varken kvitto eller pass sparas. Avsluta öppna Stripe-sessioner vid radering, larma vid okänd betalning och hantera Stripe-kunden.
8. **Redeploy**, och kontrollera enligt nästa avsnitt.

**Påminnelsemejl** startar av sig själva: cron-jobbet körs varje dag men gör ingenting så länge pass inte går att köpa. Efter
aktiveringen mejlas bara den som har ett pass som går ut inom 7 dagar. Gamla, utgångna pass får aldrig något mejl.

**Befintliga elever** behåller konto, resultat, historik och streak. Den som har kvar tid på ett pass eller en elevkod har den kvar.
Slutdatumen har inte pausats under gratisläget. Alla andra möter betalväggen, men kan se allt de har gjort. Elevkoder går inte att
lösa in i gratisläget (403), så att de inte förbrukas i onödan.

## Kontrollera läget

1. `https://studycoachsimon.se/api/config` ska visa `gratislage`, `betalning` och `lektioner` enligt tabellen.
2. Läge A: öppna ett moment utan att logga in. Uppgiften ska visas direkt. `#plugga/kop` och `#priser` ska leda till Plugga.
3. Läge B och C: samma moment ska visa betalväggen. Gör ett riktigt köp själv, kontrollera att passet dyker upp och betala tillbaka.
4. Webhooken: Stripe → webhooken → välj en tidigare leverans → Resend. Svaret ska vara 200. En testhändelse mot den riktiga sidan ska
   svara `"ignorerad":"testhandelse"`: signaturen godkändes och ingen elev påverkades. Gör det även efter första deployen av gratisläget.

Syns inte det du väntar dig stämmer något av de fem villkoren inte. Då är betalningarna stängda, inte halvöppna.

## Stänga av snabbt, och backa säkert

- **Stoppa köp:** `BETALNINGAR_PA=false` → Redeploy. **Tillbaka till gratis:** sätt också `GRATISLAGE=true`.
- En Stripe-sida som redan var öppen när du stängde av kan betalas i upp till 24 timmar. Kunden hamnar då på Plugga utan tacksida, men
  betalningen registreras. Vill du stoppa dem också: avsluta sessionerna i Stripe.
- Redan gjorda riktiga betalningar tas emot även när köp är av. Låt därför `STRIPE_WEBHOOK_SECRET` ligga kvar.
- **Använd inte Instant Rollback till en driftsättning från före gratisläget.** Den gamla koden öppnar köp så fort en Stripe-nyckel
  finns, och en gammal driftsättning har kvar sina gamla variabler. Samma sak gäller `git revert` av gratisläget.
- Gamla driftsättningar har egna adresser (`…vercel.app`) som ligger kvar. De ska kräva inloggning i Vercel: låt Settings → Deployment
  Protection → Vercel Authentication vara på (Standard Protection).
- Måste du ändå backa så långt: byt först ut nyckeln i Stripe (Roll key, låt den gamla sluta gälla direkt). Då kan ingen gammal
  driftsättning skapa en betalning. Backa sedan.
- Fel i något annat: rätta framåt med en ny PR, eller backa till en driftsättning **efter** gratisläget.

## Var det sitter i koden

- `lib/installningar.js` – lägena och spärren. `lib/pass.js` – `harStudieatkomst()`, den enda regeln för vem som får öva.
- `lib/betalning.js` – `skapaSession()`, den enda platsen som skapar betalningar. Testhändelser når aldrig riktiga elever.
- `public/installningar.js` byggs vid varje deploy ur samma variabler. I HTML: `data-premium` (köp), `data-gratislage`, `data-lektion`.
- Tester: `tests/lagen.test.js` (alla lägen och spärrar) och `tests/e2e/elevresan.js` (Chrome, A → C → A).
