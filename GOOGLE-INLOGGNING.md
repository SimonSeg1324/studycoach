# Google-inloggning

Koden är klar men knappen är dold (`GOOGLE_INLOGGNING=false`, standard). E-post och lösenord fungerar som vanligt och påverkas inte.
Inget här kostar pengar: hoppa över Google Clouds erbjudande "Start free" och koppla aldrig något betalkort.

## Så fungerar det

1. Knappen skickar eleven till Google via Supabase (PKCE). Google visar alltid kontoväljaren, för delade skoldatorers skull.
2. Google skickar tillbaka till Supabase, som skickar vidare till `https://studycoachsimon.se/?code=…`. Koden byts mot en inloggning.
3. `public/plugga/konto.js` städar adressen och öppnar Mitt konto. Avbrott och fel ger ett meddelande på svenska.

**Inga dubbletter:** Supabase kopplar Google till det konto som redan har samma e-post. Användar-id:t är detsamma, så framsteg, streak
och pass följer med. Det är tryggt eftersom e-postadresser måste bekräftas ("Confirm email" ska alltid vara på). Använder eleven en
**annan** adress hos Google blir det ett nytt, tomt konto. Det går inte att upptäcka automatiskt.

## Slå på: i den här ordningen

1. **Integritetspolicy** på studycoachsimon.se, länkad från startsidan. Google kräver det för en publicerad app. Se nedan.
2. **Google Cloud** (console.cloud.google.com): godkänn villkoren, skapa projektet `Studycoach`.
   - Google Auth Platform → Branding: appnamn `Studycoach`, supportmejl, startsida `https://studycoachsimon.se`, länk till policyn,
     auktoriserade domäner `studycoachsimon.se` och `paduaoxyrwzxotxsdpjr.supabase.co`. Ladda inte upp någon logga (den kräver granskning).
   - Audience: External. Data Access: bara `openid`, `userinfo.email` och `userinfo.profile`.
   - Clients → Create → Web application.
     - Authorized JavaScript origins: `https://studycoachsimon.se`
     - Authorized redirect URI: `https://paduaoxyrwzxotxsdpjr.supabase.co/auth/v1/callback`
3. **Supabase** → Authentication → Sign In / Providers → Google: slå på, klistra in Client ID och Client Secret. Låt "Skip nonce checks"
   och "Allow users without an email" vara av. Hemligheten hör bara hemma här, aldrig i koden, Vercel eller chatten.
4. **Kontrollera** med ett testkonto innan knappen syns: kör `Konto.google()` i webbläsarens konsol på sidan.
5. Google Auth Platform → Audience: Publish app.
6. **Vercel**, Production: `GOOGLE_INLOGGNING=true` → Redeploy.

Redirect URLs i Supabase är redan rätt (`https://studycoachsimon.se/**` och `https://studycoach-self.vercel.app/**`). "Allow manual
linking" ska vara av.

**Stänga av:** `GOOGLE_INLOGGNING=false` → Redeploy döljer bara knappen. Stäng också av Google i Supabase, annars går inloggningen
fortfarande att nå utan knapp. Den som bara har använt Google når sitt konto via "Glömt lösenordet?".

## Personuppgifter och minderåriga

Det här är en teknisk genomgång, inte juridisk rådgivning. Punkterna måste bedömas innan knappen visas.

- **Vad som sparas:** Google lämnar namn, e-post, profilbild och ett id till Supabase (`auth.users`). Studycoach använder bara e-posten.
  Namn och bild visas eller kopieras aldrig, men ligger kvar hos Supabase. Policyn måste säga det.
- **Ålder:** den som är under 13 år får normalt inte hantera ett eget Google-konto (Family Link krävs). Årskurs 7 kan vara 12–13 år.
  E-postinloggning och att plugga utan konto måste därför alltid finnas kvar som likvärdiga val.
- **Rättslig grund:** i Sverige kan den som fyllt 13 själv samtycka till en onlinetjänst. För yngre krävs vårdnadshavare, om samtycke är
  grunden. Policyn ska vara lätt att förstå för en trettonåring.
- **Saknas i dag:** integritetspolicy och ett sätt att radera sitt konto. Gäller även e-postkontona som redan finns.
