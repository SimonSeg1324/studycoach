# Studycoach – mina pluggnoteringar

Det här är mitt eget dokument om Studycoach. Här står vad vi har byggt, varför vi valde som vi
gjorde och vad de tekniska orden betyder, på enkel svenska. Det fylls på under hela projektet.
Den tekniska översikten för arbetsgivare finns i [ARCHITECTURE.md](ARCHITECTURE.md).

> Ärlighet på intervju: koden är skriven tillsammans med en AI-assistent (Claude). Mitt bidrag är
> idén, det matematiska innehållet, kraven, granskningen och besluten. Säg det rakt ut och visa
> att du förstår hur delarna hänger ihop. Det är det som det här dokumentet är till för.

---

## 1. Vad är Studycoach?

En webbplats med två delar:

1. **Handledningssidan**: vem jag är, priser, vanliga frågor och bokning av lektioner.
2. **Pluggverktyget "Plugga"**: elever från åk 7 till Matte 5 väljer kurs och moment, läser
   kort teori och räknar uppgifter som rättas direkt. Uppgifterna slumpas, så de tar aldrig slut.

## 2. Hur filerna hänger ihop (den korta bilden)

Tänk på sajten som ett **hus**:

- `index.html` är **huset med alla rum**. Varje "sida" (Hem, Plugga, Om mig, Priser …) är egentligen
  ett rum i samma hus. Bara ett rum är tänt åt gången.
- **Routern** (funktionen `show()` längst ned i index.html) är **ljusknappen**. Den tittar på slutet
  av adressen, t.ex. `#priser`, och tänder rätt rum.
- `plugga/plugga.js` är **motorn i pluggrummet**. Den vet hur man visar kurser, skapar uppgifter,
  rättar svar och kommer ihåg vad eleven klarat.
- `plugga/innehall/*.js` är **läroböckerna**. En fil per kurs (ak7, ak8, ak9, ma1 … ma5). De innehåller
  bara innehåll: teori och uppgifter. Motorn läser dem.
- `tests/` är **kvalitetskontrollen**. Ett program som provar tusentals uppgifter och skriker om något är fel.

## 3. Var ligger uppgiftslogiken?

På tre ställen, i den här ordningen:

1. **Innehållsfilerna** (`plugga/innehall/ma2.js` m.fl.) bestämmer *vilka* uppgifter som finns.
   En uppgift kan vara en färdig fråga, eller en **funktion** som hittar på nya tal varje gång,
   till exempel "Utveckla $(3x - 5)^2$" där 3 och 5 slumpas. Funktionen räknar ut facit samtidigt,
   så frågan och svaret hör alltid ihop.
2. **`makeTask()` i plugga.js** bestämmer *vilken* uppgift som visas härnäst. Först kommer varje
   uppgift en gång i blandad ordning, sedan slumpas nya varianter.
3. **`parse()` och `check()` i plugga.js** *rättar*. `parse()` gör om det eleven skrev ("0,5", "−3",
   "3/4", "x = 2") till ett tal. `check()` jämför talet med facit och tillåter en liten avvikelse
   (tolerans), så att avrundning inte ger fel.

Matematiskt är en uppgiftsgenerator alltså en funktion från slumpade parametrar till paret
(fråga, facit). Testerna kontrollerar att facit verkligen godkänns för många slumpade parametrar.

## 4. Varför valde vi så här?

| Beslut | Varför | Vad det kostar |
|---|---|---|
| Inget ramverk (bara HTML/CSS/JS) | Sidan är liten; snabbt, enkelt, inget att installera | Mer manuellt arbete när sajten växer |
| Allt på en sida med hash-adresser | Fungerar gratis på GitHub Pages, varje moment får en egen länk | Sökmotorer ser undersidorna sämre |
| Framsteg i webbläsaren (localStorage) | Inga konton, ingen databas, inga personuppgifter | Byter eleven dator är framstegen borta |
| Uppgifter som funktioner | Oändligt många varianter av varje uppgift | Måste testas automatiskt, därav testerna |

## 5. Ordlista

| Ord | Betyder |
|---|---|
| **HTML** | Sidans innehåll och struktur: rubriker, text, knappar. |
| **CSS** | Utseendet: färger, typsnitt, avstånd, layout. |
| **JavaScript (JS)** | Programmeringsspråket som körs i webbläsaren och gör sidan interaktiv. |
| **Frontend** | Det som körs hos användaren, i webbläsaren. Hela Studycoach är frontend idag. |
| **Backend** | Program som körs på en server (t.ex. konton, databas). Studycoach har ingen än. |
| **Statisk sida** | Filerna skickas som de är; ingen server räknar ut något per besökare. |
| **GitHub Pages** | GitHubs gratistjänst som publicerar en statisk sida direkt från ett repo. |
| **Repo (repository)** | Projektmappen med hela historiken, lagrad i Git/GitHub. |
| **Git** | Versionshantering: sparar varje ändring så att man kan gå tillbaka. |
| **Commit** | En sparad ändring med ett meddelande om vad som ändrades. |
| **Branch (gren)** | En parallell version av koden. Vi jobbar på `feat/saas-upgrade` så att `main` (det som är live) inte påverkas. |
| **main** | Huvudgrenen. Det som ligger där är live på sajten. |
| **Pull request (PR)** | En förfrågan att slå ihop en gren med main, där ändringarna kan granskas först. |
| **Routing / router** | Logiken som avgör vad som visas utifrån adressen. |
| **Hash (#)** | Delen av adressen efter `#`. Ändras den laddas inte sidan om, men routern märker det. |
| **Vy** | En "skärm" eller ett läge i appen, t.ex. startsidan eller ett moment. |
| **State (tillstånd)** | Det appen kommer ihåg just nu: vilken uppgift som visas, hur många rätt i rad osv. |
| **localStorage** | En liten lagringsplats i webbläsaren där sidan kan spara text mellan besök. |
| **JSON** | Ett textformat för data, t.ex. `{"ma2/algebra/kvadreringsregler": 3}`. |
| **Funktion** | En namngiven bit kod som tar in värden och ger tillbaka ett resultat, precis som i matten. |
| **Objekt** | En samling namngivna värden, t.ex. en uppgift med `q`, `svar` och `tips`. |
| **IIFE** | En funktion som körs direkt när filen laddas, så att variablerna inuti inte krockar med andra filer. |
| **Bibliotek** | Färdig kod som någon annan skrivit. Här: KaTeX (matteformler), GSAP (animation), Lenis (mjuk scroll). |
| **KaTeX / TeX** | TeX är språket för att skriva matte (`\frac{1}{2}`); KaTeX gör om det till snygga formler på webben. |
| **Test** | Ett program som kontrollerar att ett annat program gör rätt. |
| **Tolerans** | Hur mycket ett svar får avvika från facit och ändå räknas som rätt. |
| **SaaS** | Software as a Service: programvara som används via webben, ofta med konton och abonnemang. |

## 6. Hur man startar projektet

1. Öppna en terminal i projektmappen.
2. Kör `python3 -m http.server 8000` och öppna http://localhost:8000/ i webbläsaren.
3. Kör testerna med `node tests/plugga.test.js` och `node tests/teori.test.js`.

## 7. Så kan du beskriva projektet

**På CV:t (en rad):** Byggde Studycoach, en webbplats för mattehandledning med ett pluggverktyg
för åk 7–Matte 5 (97 moment) med slumpgenererade uppgifter, automatisk rättning och
automatiska tester av tiotusentals uppgiftsvarianter.

**På intervju (30 sekunder):** "Jag ville att mina elever skulle kunna öva mellan lektionerna. Varje
uppgift är en funktion som slumpar nya tal och räknar ut facit samtidigt, så det finns oändligt
många varianter. För att lita på det har jag ett test som skapar runt 47 000 varianter och
kontrollerar att varje facit godkänns och att alla formler går att visa. Sidan är statisk och
publiceras med GitHub Pages, och nu bygger jag vidare mot en version med konton."

## 8. Logg

| Datum | Vad vi gjorde | Varför |
|---|---|---|
| 2026-12-15 | Skapade grenen `feat/saas-upgrade`, gick igenom koden, skrev CLAUDE.md, ARCHITECTURE.md och den här filen. Ingen appkod ändrad. | Förbereda SaaS-uppgraderingen utan att röra det som är live. |
