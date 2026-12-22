# Integritet: underlag, beslut och källor

Underlag till `public/integritetspolicy.html`. Det här är en teknisk och källbaserad genomgång, **inte juridisk rådgivning**.
Källorna lästes 22 december 2026.

**Policyn är ett utkast.** Allt som Simon måste bestämma är markerat `[FYLL I: …]`. Så länge en sådan markering finns kvar stoppar
`scripts/bygg-katalog.js` produktionsbygget på Vercel. Den förra versionen av sidan ligger då kvar live.

## Beslut som bara Simon kan fatta

1. **Vem är personuppgiftsansvarig**, och vilken kontaktuppgift ska elever använda? Krävs av art. 13.1 a.
2. **Rättslig grund** för konto, loggar och tidigare köp (art. 6.1). Kandidater att bedöma: avtal, intresseavvägning, samtycke. Vid avtal
   påpekar IMY att barns rättshandlingsförmåga är begränsad. Vid intresseavvägning väger barns intressen extra tungt.
3. **Elever under 13.** Bygger kontot på samtycke krävs vårdnadshavarens godkännande under 13 år (lag 2018:218, 2 kap. 4 §), och
   rimliga försök att kontrollera det (art. 8.2). Årskurs 7 kan vara 12. Val: konto från 13 år, godkännande av vårdnadshavare, eller annan
   grund. I dag frågar sidan inte efter ålder. Att plugga utan konto fungerar för alla.
4. **Lagringstider:** oanvända konton, loggar och tidigare köp. Bokföringslagens sju år gäller bara den som är bokföringsskyldig.
   Avgör om det gäller dig, även för gamla testköp.
5. **Vercels avtal.** Deras biträdesavtal gäller enligt texten Pro och Enterprise, **inte gratisplanen Hobby**, där Studycoach ligger.
   Art. 28.3 kräver ett avtal med ett biträde. Val: fråga Vercel, byt plan (kostar pengar) eller byt leverantör.
6. **Överföring till USA:** kontrollera och skriv in vilket skydd som gäller per leverantör (Data Privacy Framework eller standardavtalsklausuler).
7. **Konsekvensbedömning.** IMY:s huvudregel är att den krävs när minst två av nio kriterier är uppfyllda. Barn räknas till ett av dem.
   Gå igenom listan och dokumentera svaret, även om det blir nej.
8. **Register över behandlingar.** Undantaget för små verksamheter gäller inte när behandlingen är regelbunden. Tabellerna nedan är en början.
9. **Hur elever får veta** om policyn ändras, och vem som hanterar en personuppgiftsincident (anmälan till IMY normalt inom 72 timmar).
10. **Vem skickar kontomejlen?** Se Supabase → Authentication → Emails → SMTP. Står Resend där ska det stå i policyn.

## Inställningar i Supabase som måste kontrolleras före publicering

1. **Kräv nuvarande lösenord vid lösenordsbyte** (Authentication → Sign In / Providers → Email). Utan det kan den som hittar en inloggad
   dator byta lösenord från webbläsarens konsol, och sedan radera kontot. Sidan visar bara lösenordsbytet via mejllänken, men det
   stoppar inte den som kan använda konsolen. Kontrollera att länken i "Glömt lösenordet?" fortfarande fungerar med inställningen på.
2. **Audit Logs:** kontohändelser kan ligga kvar i `auth.audit_log_entries` med e-postadress efter en radering. Se vad som sparas.
3. **Region och säkerhetskopior** under Project Settings och Database → Backups.

## Vad som sparas

| Uppgift | Var | Behövs för | Vid radering |
|---|---|---|---|
| E-post, lösenordshash, inloggningstider, sessioner | Supabase `auth` | inloggning | tas bort |
| E-post (kopia), streak, pass, Stripe-kundnummer | `profiles` | Mitt konto, påminnelser | tas bort |
| Klarade uppgifter per moment och nivå | `user_progress` | framsteg | tas bort |
| Inlösta koder, felaktiga kodförsök | `code_redemptions`, `code_attempts` | elevkoder, missbruksskydd | tas bort |
| Kvitto: belopp, datum, Stripes sessions-id | `payments` | betalningar | blir kvar utan koppling till kontot |
| Obetald bokning | `lesson_bookings` | lektioner (av) | tas bort |
| Betald bokning | `lesson_bookings` | lektioner (av) | namn, e-post, paket, belopp och datum blir kvar. Telefon, kurs, tid och meddelande töms |

**Utanför databasen:** bokningsmejlen (namn, telefon, kurs, tid, meddelande) kan finnas i Simons inkorg och hos Resend, och kunder och
betalningar hos Stripe. De raderas inte automatiskt.

Svar, nivåtestresultat, namn, ålder och skola sparas inte. Gästbokningar (utan konto) hör inte till något konto och raderas på begäran.

**I webbläsaren:** `studycoach-plugga-v1` (framsteg), `studycoach-plugga-niva`, `studycoach-senast`, `sb-…-auth-token` (inloggning) och
några tillfälliga `studycoach-*` i sessionStorage. Inga kakor sätts av sidan. Supabase (Cloudflare) svarar med `__cf_bm`, ett
robotskydd som webbläsaren kan spara när en mejllänk öppnas via supabase.co. Allt detta gäller det eleven själv ber om, och sådan
lagring kräver inte samtycke enligt LEK 9 kap. 28 § andra stycket 2. PTS vägledning gick inte att läsa, så den bedömningen bör bekräftas.

## Externa tjänster

| Tjänst | Får | Plats och loggar | Avtal |
|---|---|---|---|
| Supabase | konto, framsteg, loggar | Databas i eu-west-1 (Irland, härlett ur databasens IP-adress). API-loggar 1 dag på gratisplanen | Biträde. Avtalet gäller genom villkoren. SCC |
| Vercel | IP, tekniska loggar. Token och kontodata passerar | Funktionerna kördes i Washington (iad1). Flyttas till Dublin (`regions` i `vercel.json`). Körloggar 1 timme på Hobby | **Biträdesavtalet nämner bara Pro och Enterprise.** DPF |
| Resend | e-post och mejlens innehåll | påminnelser och bokningsmejl, båda pausade | Biträde. SCC och DPF |
| Stripe | e-post, betalning | avstängt, testläge. Kunder och betalningar som redan finns där raderas inte automatiskt | Biträde och delvis egen ansvarig. DPF och SCC |
| Google | namn, e-post, bild, id | avstängt. Google avråder från inloggningen i appar riktade till barn, se deras policy innan den slås på | egen ansvarig |

Supabase skriver att tjänsten inte är avsedd för barn under 13, Vercel under 16 och Stripe under 13. Det gäller deras egna kunder i
första hand, men bör vägas in i beslut 3.

## Dataminimering

- **Gjort:** servern körs i EU nära databasen. Raderingen loggar inga personuppgifter. Betalda bokningar töms på det som inte hör till kvittot.
- **Redan bra:** inga analysverktyg, inga typsnitt eller skript från andra, inga svar sparas, inget namn begärs.
- **Att överväga:** gäst- och kontoframsteg delar lagring i webbläsaren och ligger kvar efter utloggning. Det märks på delade datorer.
  Policyn har en rensa-knapp. Automatisk rensning av oanvända konton kräver beslut 4.

## Så raderas ett konto

1. Eleven skriver sitt lösenord och kryssar i en ruta (`#plugga/konto/radera`). Webbläsaren loggar in på nytt.
2. `POST /api/delete-account` kontrollerar token hos Supabase och att inloggningen (`amr`) är högst tio minuter gammal. Vems konto det
   gäller tas bara ur token.
3. `raderaKonto` i `lib/db.js` städar bokningarna och raderar sedan användaren. Resten försvinner genom databasens kaskad.
4. Webbläsaren rensas. En gammal token på en annan enhet slutar fungera, eftersom servern frågar Supabase vid varje anrop.

Ingen migrering behövs. Stegen är inte en enda transaktion: avbryts det mellan dem finns kontot kvar och raderingen kan göras om.
**Köp:** efter raderingen går en rad i `payments` inte att koppla till personen, och Simon får ingen signal. Ber någon om radering hos Stripe:
sök på e-postadressen där. Innan betalningar öppnas igen måste det här lösas, se `AKTIVERING.md`.

## Källor

- GDPR art. 6, 8, 13, 17 och 28: [IMY:s fulltext](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/dataskyddsforordningen-i-fulltext/) (EUR-Lex svarade inte)
- [Lag (2018:218)](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2018218-med-kompletterande-bestammelser_sfs-2018-218/) 2 kap. 4 §, [lag (2022:482)](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2022482-om-elektronisk-kommunikation_sfs-2022-482/) 9 kap. 28 §, [bokföringslagen](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/bokforingslag-19991078_sfs-1999-1078/) 2 kap. 6 § och 7 kap. 2 §
- IMY: [barn](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/personuppgifter-om-barn/), [konsekvensbedömning](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/konsekvensbedomning/nar-ska-en-konsekvensbedomning-genomforas/), [biträdesavtal](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/personuppgiftsansvariga-och-personuppgiftsbitraden/personuppgiftsbitradesavtal/), [register](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/fora-register-over-behandling/), [incidenter](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/personuppgiftsincidenter/), [USA](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/overforing-till-tredje-land/overforingar-till-usa/)
- Leverantörer: [Supabase DPA](https://supabase.com/legal/dpa), [radera användare](https://supabase.com/docs/guides/auth/managing-user-data), [JWT-fält](https://supabase.com/docs/guides/auth/jwt-fields), [Vercel DPA](https://vercel.com/legal/dpa), [regioner](https://vercel.com/docs/functions/configuring-functions/region), [Resend DPA](https://resend.com/legal/dpa), [Stripe DPA](https://stripe.com/legal/dpa), [Googles policy](https://developers.google.com/terms/api-services-user-data-policy)

Inte lästa eller oklara: PTS vägledning om kakor, leverantörernas listor över underbiträden, om Supabase säkerhetskopierar gratisprojekt
(deras sidor säger olika), och hur länge kontohändelser loggas.
