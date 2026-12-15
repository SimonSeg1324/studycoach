# Studycoach – mina pluggnoteringar

Det här är mitt eget dokument om Studycoach. Här står vad vi har byggt, varför vi valde som vi
gjorde och vad de tekniska orden betyder, på enkel svenska. Det fylls på under hela projektet.
Den tekniska översikten för arbetsgivare finns i [ARCHITECTURE.md](ARCHITECTURE.md).

**Utgångsläge:** jag kan lite Python och MATLAB (funktioner, listor, dictionaries, generators,
for/if/while). Därför jämförs JavaScript med Python, och begreppen förklaras både med liknelser
och med matte.

> Ärlighet på intervju: koden är skriven tillsammans med en AI-assistent (Claude). Var öppen med
> det, beskriv vad som var ditt eget bidrag (idé, krav, innehåll, granskning, beslut) och visa
> att du förstår hur delarna hänger ihop. Det är det som det här dokumentet är till för.

---

## 1. Vad är Studycoach?

En webbplats med två delar:

1. **Handledningssidan**: vem jag är, priser, vanliga frågor och bokning av lektioner.
2. **Pluggverktyget "Plugga"**: elever från åk 7 till Matte 5 väljer kurs och moment, läser
   kort teori och räknar uppgifter som rättas direkt. Uppgifterna slumpas, så de tar aldrig slut.

## 2. De fem nya begreppen

### HTML och CSS
- **Liknelse:** HTML är husets *väggar och rum*, CSS är *tapeten, färgen och möbleringen*.
- HTML säger *vad* som finns: `<h1>Rubrik</h1>`, `<a href="#priser">Priser</a>` (en länk), `<button>`.
- CSS säger *hur det ser ut*: `h1 { font-size: 56px; color: var(--ink); }`.
- **Mattekoppling:** CSS-variabler (`--blue: #2456D6`) är som att definiera en konstant en gång och
  sedan bara referera till den. Byter du värdet ändras allt som använder det.

### Frontend och backend
- **Liknelse:** en restaurang. *Frontend* är matsalen: det gästen ser och rör vid. *Backend* är köket:
  där maten lagas och förrådet (databasen) finns. Gästen går aldrig in i köket utan beställer via servitören (API:t).
- **Frontend** = kod som körs *i användarens webbläsare* (HTML, CSS, JavaScript).
- **Backend** = kod som körs *på en server* någon annanstans, t.ex. Python-kod som kollar lösenord.
- **Studycoach idag är bara frontend.** Det finns inget kök. Allt, även rättningen, sker i elevens
  webbläsare. Det är därför SaaS-uppgraderingen blir ett stort steg: vi behöver bygga köket.

### Databas
- **Liknelse:** ett arkivskåp på servern som alla gäster delar, i stället för en lapp i fickan.
- Idag sparas framsteg i `localStorage`, alltså en lapp i *just den webbläsarens* ficka. Byter eleven
  dator är lappen borta.
- **Mattekoppling:** en tabell i en databas är som en *relation* i mängdläran: en mängd rader (tupler),
  t.ex. `(elev, moment, antal_rätt)`. En sökning ("alla moment där elev = Anna och antal_rätt ≥ 3") är
  en delmängd som uppfyller ett villkor.

### API
- **Liknelse:** servitören och menyn. Menyn listar exakt vad du får beställa och hur; du behöver inte
  veta hur köket lagar maten.
- Tekniskt: en uppsättning adresser som frontend kan skicka förfrågningar till, t.ex.
  `POST /api/svar` med `{"moment": "ma2/algebra/kvadreringsregler", "ratt": true}`.
- **Mattekoppling:** ett API är som en *funktion med definierad definitionsmängd och målmängd*.
  Du vet vad du får skicka in och vad du får tillbaka; hur den räknas ut inuti spelar ingen roll.

### Git, commit och branch
- **Liknelse:** Git är *versionshistoriken i ett Google-dokument*, fast för en hel mapp och mycket noggrannare.
- **Commit:** en sparpunkt med ett meddelande, t.ex. "Lägg till STUDY_NOTES.md". Man kan alltid gå tillbaka till den.
- **Branch (gren):** en *parallell kopia* där man kan ändra utan att röra originalet. `main` är det som
  är live. Vi jobbar på `feat/saas-upgrade`, så live-sidan i dina jobbansökningar påverkas inte.
- **Pull request (PR):** "jag vill slå ihop min gren med main, granska gärna först". Först när du
  godkänner och slår ihop blir ändringen live.
- **Mattekoppling:** historiken är en *riktad graf* där varje commit pekar på sin förälder. En branch är
  bara ett namn som pekar på en nod i grafen. En sammanslagning (merge) är en nod med två föräldrar.

## 3. JavaScript för dig som kan Python

| Python | JavaScript (som i Studycoach) |
|---|---|
| `def f(a, b): return a + b` | `function f(a, b) { return a + b; }` |
| lista `[1, 2, 3]` | array `[1, 2, 3]` |
| dict `{"q": "...", "tips": "..."}` | objekt `{ q: '...', tips: '...' }` |
| `uppg["tips"]` | `uppg.tips` (eller `uppg['tips']`) |
| `for x in lista:` | `lista.forEach(function (x) { ... })` |
| `[f(x) for x in lista]` | `lista.map(f)` |
| `[x for x in lista if p(x)]` | `lista.filter(p)` |
| `f"x = {x}"` | `` `x = ${x}` `` (template literal, används för all matte-text) |
| `random.randint(a, b)` | `H.rnd(a, b)` (egen hjälpfunktion i plugga.js) |
| indrag avgör block | `{ }` avgör block, `;` avslutar rader |

**IIFE:** varje fil börjar med `(function () { ... })();`. Det är en funktion som körs direkt. Poängen
är att variablerna inuti blir *lokala*, precis som variabler inne i en Python-funktion, så att två filer
inte råkar skriva över varandras variabler.

## 4. Hur filerna hänger ihop

Tänk på sajten som ett **hus**:

- `index.html` är **huset med alla rum**. Varje "sida" (Hem, Plugga, Om mig, Priser …) är egentligen
  ett rum i samma hus. Bara ett rum är tänt åt gången.
- **Routern** (funktionen `show()` längst ned i index.html) är **ljusknappen**. Den läser slutet av
  adressen, t.ex. `#priser`, och tänder rätt rum. Matematiskt är den en avbildning från adress till vy.
- **Toppmenyn** är vanliga länkar (`<a href="#priser">`). Ett klick ändrar bara adressen; routern märker
  det och byter rum. Sidan laddas aldrig om.
- `plugga/plugga.js` är **motorn i pluggrummet**: visar kurser, skapar uppgifter, rättar svar och
  kommer ihåg vad eleven klarat.
- `plugga/innehall/*.js` är **läroböckerna**, en fil per kurs (ak7–ak9, ma1–ma5). Bara innehåll.
  Varje fil "anmäler" sin kurs till motorn med `Plugga.kurs({...})`.
- `tests/` är **kvalitetskontrollen**: ett program som provar tusentals uppgifter och säger till om något är fel.

**State (tillstånd)** = det appen kommer ihåg just nu. I Studycoach finns två sorter:
- kortlivat, i variabeln `current` i plugga.js: vilket moment som är öppet, hur många rätt i rad (försvinner när du laddar om);
- långlivat, i `localStorage`: antal rätt per moment, sparat som JSON (i princip en Python-dict omgjord till text).

## 5. Var ligger uppgiftslogiken?

Kursinnehållet är ett träd av nästlade dicts och listor: kurs → områden → moment → uppgifter.

Steg för steg:

1. **Innehållsfilerna** (t.ex. `plugga/innehall/ma2.js`) bestämmer *vilka* uppgifter som finns. En uppgift
   är antingen en färdig dict, eller en **funktion** som slumpar nya tal och returnerar en ny dict. Förenklat:

   ```js
   function () {
     var a = rnd(1, 4), b = nz(-7, 7);           // slumpa parametrar
     return {
       q: `Utveckla $(${a}x + ${b})^2$`,           // frågan
       svar: [{ etikett: 'a', v: a*a }, { etikett: 'b', v: 2*a*b }, { etikett: 'c', v: b*b }],
       tips: 'Glöm inte dubbla produkten 2ab.'
     };
   }
   ```

   **Mattekoppling:** generatorn är en funktion $g:\Omega \to (\text{fråga}, \text{facit})$, där $\Omega$
   är mängden tillåtna parametrar. Facit räknas ut från samma $a, b$ som frågan, så de kan inte hamna isär.
   **Pythonkoppling:** det liknar en generator i Python i den meningen att varje anrop ger ett nytt
   element, men tekniskt är det en vanlig funktion som anropas på nytt varje gång.

2. **`makeTask()` i plugga.js** bestämmer *vilken* uppgift som visas härnäst. Först kommer varje uppgift
   en gång i blandad ordning, sedan slumpas nya varianter i all oändlighet.

3. **`parse()` och `check()` i plugga.js** *rättar*. `parse()` gör om text som "0,5", "−3", "3/4" eller
   "x = 2" till ett tal. `check()` godkänner svaret om $|\text{svar} - \text{facit}| \le \text{tol}$,
   så avrundning inte ger fel. Finns två rötter får eleven skriva dem i valfri ordning.

4. **Testerna** anropar varje generator 300 gånger (cirka 47 000 varianter totalt) och kontrollerar att
   facit verkligen godkänns av `check()` och att alla formler går att visa. Det är ett slags
   empiriskt bevis: inte ett riktigt bevis, men tusentals stickprov.

## 6. Varför valde vi så här?

| Beslut | Varför | Vad det kostar |
|---|---|---|
| Inget ramverk (bara HTML/CSS/JS) | Sidan är liten; snabbt, enkelt, inget att installera | Mer manuellt arbete när sajten växer |
| Allt på en sida med hash-adresser | Fungerar gratis på GitHub Pages, varje moment får en egen länk | Sökmotorer ser undersidorna sämre |
| Framsteg i webbläsaren (localStorage) | Inga konton, ingen databas, inga personuppgifter | Byter eleven dator är framstegen borta |
| Uppgifter som funktioner | Oändligt många varianter av varje uppgift | Måste testas automatiskt, därav testerna |

## 7. Ordlista

| Ord | Betyder |
|---|---|
| **HTML / CSS / JavaScript** | Innehåll / utseende / beteende. Se avsnitt 2 och 3. |
| **Frontend / backend** | Matsalen / köket. Se avsnitt 2. |
| **Databas** | Gemensamt arkivskåp på en server. Se avsnitt 2. |
| **API** | Menyn och servitören mellan frontend och backend. Se avsnitt 2. |
| **Server** | En dator som står på och svarar på förfrågningar från andra datorer. |
| **Statisk sida** | Filerna skickas som de är; ingen server räknar ut något per besökare. |
| **GitHub** | Webbtjänst där Git-repon lagras och PR:er granskas. |
| **GitHub Pages** | GitHubs gratistjänst som publicerar en statisk sida direkt från ett repo. |
| **Repo (repository)** | Projektmappen med hela historiken. |
| **Git, commit, branch, PR, merge** | Se avsnitt 2. |
| **main** | Huvudgrenen. Det som ligger där är live på sajten. |
| **Routing / router** | Logiken som avgör vad som visas utifrån adressen. |
| **Hash (#)** | Delen av adressen efter `#`. Ändras den laddas inte sidan om, men routern märker det. |
| **Vy** | En "skärm" i appen, t.ex. startsidan eller ett moment. |
| **State (tillstånd)** | Det appen kommer ihåg just nu. Se avsnitt 4. |
| **localStorage** | En liten lagringsplats i webbläsaren där sidan kan spara text mellan besök. |
| **JSON** | Textformat för data, ser ut nästan exakt som en Python-dict. |
| **Objekt / array** | JavaScripts dict / lista. |
| **IIFE** | Funktion som körs direkt så att variablerna inuti blir lokala. |
| **Bibliotek** | Färdig kod som någon annan skrivit: KaTeX (formler), GSAP (animation), Lenis (mjuk scroll). |
| **KaTeX / TeX** | TeX är språket för matte (`\frac{1}{2}`); KaTeX visar det snyggt på webben. |
| **Test** | Ett program som kontrollerar att ett annat program gör rätt. |
| **Tolerans** | Hur mycket ett svar får avvika från facit och ändå räknas som rätt. |
| **SaaS** | Software as a Service: programvara som används via webben, ofta med konton och abonnemang. |

## 8. Hur man startar projektet

1. Öppna en terminal i projektmappen.
2. Kör `python3 -m http.server 8000` (Pythons inbyggda minimala webbserver) och öppna http://localhost:8000/.
3. Kör testerna med `node tests/plugga.test.js` och `node tests/teori.test.js`. Node är JavaScript
   utanför webbläsaren, ungefär som när du kör `python fil.py`.

## 9. Så kan du beskriva projektet

**På CV:t (en rad):** Byggde Studycoach, en webbplats för mattehandledning med ett pluggverktyg
för åk 7–Matte 5 (97 moment) med slumpgenererade uppgifter på tre nivåer (E, C, A), gratis nivåtest med
resultatanalys, automatisk rättning och automatiska tester av cirka 79 000 uppgiftsvarianter.

**På intervju (30 sekunder):** "Jag ville att mina elever skulle kunna öva mellan lektionerna. Varje
uppgift är en funktion som slumpar nya tal och räknar ut facit samtidigt, så det finns oändligt
många varianter. För att lita på det har jag ett test som skapar runt 47 000 varianter och
kontrollerar att varje facit godkänns och att alla formler går att visa. Sidan är statisk och
publiceras med GitHub Pages, och nu bygger jag vidare mot en version med konton."

## 10. Uppgraderingen: meny, KaTeX, nivåer och nivåtest

### 10.1 Hur vi gjorde om navigationen
- **Före:** sju länkar i menyn (Hem, Plugga, Om mig, Gratis introlektion, Priser, Frågor, Boka lektion). Det blev trångt, särskilt på mobil.
- **Nu:** tre vanliga länkar (Hem, Om mig, Priser & boka) och en tydlig **pill** (rundad knapp) för Plugga längst
  till höger. Sidorna Priser, Frågor, Boka och Introlektion finns kvar, men hör ihop under "Priser & boka".
- **Hur det fungerar:** i `show()` (routern) finns en liten uppslagstabell, ungefär som en Python-dict:
  `{ fragor: 'priser', boka: 'priser', intro: 'priser' }`. Den översätter vilken vy som visas till vilket menyval som
  ska lysa. Introlektion och Frågor ligger också i sidfoten och i hero-knapparna så att inget försvann.
- **Mina framsteg:** knappen är dold (`hidden`) tills det finns data i `localStorage`. Funktionen `syncNav()` i plugga.js
  tänder den när första rätta svaret sparas. Det finns ingen inloggning, så "inloggad" betyder här "har börjat plugga i den här webbläsaren".
- **Mobil:** med CSS-egenskapen `order` flyttas Plugga-pillen upp på samma rad som loggan, och de tre länkarna hamnar på en egen rad under.

### 10.2 Hur KaTeX renderar matte
- Matte skrivs som text i **TeX**, t.ex. `$\frac{a}{b}$` eller `$x^2$`. Webbläsare kan inte rita sådant själva.
- **KaTeX** är ett bibliotek som läser TeX-texten, bygger upp en trädstruktur av uttrycket (som när du själv tolkar
  $(a+b)^2$ som "en potens av en summa") och skickar tillbaka HTML med exakt positionerade tecken i ett matematiskt typsnitt.
- I koden gör funktionen `Plugga.tx(s)` tre saker: (1) letar med reguljära uttryck upp `$$...$$` (stor formel) och `$...$`
  (inline), (2) kallar `katex.renderToString(tex)` på varje träff, (3) byter ut träffen mot HTML:en. Resultatet sätts sedan in i sidan.
- Alla texter går genom `tx()`: teori, frågor, tips, lösningar, svarsalternativ. Därför är ingenting råtext som `x^2`.
- KaTeX ligger som filer i repot (`plugga/katex/`), inte på ett CDN (en extern server). Det är snabbare, fungerar offline och ingen annan sajt kan ändra det.
- **Varför KaTeX och inte MathJax?** KaTeX är snabbare och synkront, så sidan hoppar inte medan formler dyker upp.

### 10.3 Hur uppgiftsmotorerna för E, C och A är byggda
- Varje moment kan ha tre listor: `niva = { E: [...], C: [...], A: [...] }`. Varje element är en **generator**,
  en funktion som slumpar värden och returnerar en uppgift (fråga, facit, tips, lösning).
- **De tre nivåerna är olika slags uppgifter, inte samma mall med svårare tal:**
  - **E:** direkt beräkning. "Beräkna f(3)." "Bestäm variationsbredden."
  - **C:** baklänges och text. "f(x) = 8, vilket x?" "Variationsbredden är 14 och det minsta talet 8. Vilket är det största?"
  - **A:** resonemang och flera steg. "Vad händer med variationsbredden om största värdet ökar med 5 och minsta med 2?"
    (svar: den ökar med 3, och det förklarar man i stället för att räkna med tal).
- Exempel på en generator (förenklad):

  ```js
  function () {
    var p = rnd(2, 9), q = rnd(1, 8);          // slumpa parametrar
    return { q: `Största värdet ökar med ${p} och minsta med ${q}. Hur ändras variationsbredden?`,
             svar: [{ v: p - q }],              // facit räknas ur samma p och q
             tips: ['Variationsbredd är största minus minsta.'], losning: '...' };
  }
  ```
  I Python hade det varit en funktion som returnerar en dict. Skillnaden är bara skrivsättet.
- **Poolen:** `pool(moment, nivå)` ger listan med generatorer för vald nivå. Gamla uppgifter som fanns före nivåerna räknas som C.
- **Ny uppgift:** `makeTask()` blandar poolen och tar en i taget. Tar poolen slut blandas den om, och samma mall kommer aldrig
  två gånger i rad. Därför växlar uppgiftstypen varje gång, och siffrorna slumpas på nytt varje gång en mall används.
- **Tips i steg:** `tips` är en lista. Knappen visar en ledtråd i taget. Ledtråd 2 hjälper mer än ledtråd 1, men avslöjar inte svaret.
- **Fastnat:** variabeln `current.stuck` räknar hur många lösningar i rad som visats utan att eleven själv svarat rätt.
  Vid tre eller fler visas rutan med länken `#boka`. Ett rätt svar nollställer räknaren.
- **Nivåtestet:** funktionen `diagItems(kurs)` tar ett moment från varje område i omgångar (högst 10 uppgifter) och en
  slumpad uppgift ur E- och C-poolen. Svaren rättas först på slutet. Resultatsidan delar upp momenten i "klarade" och "öva mer på",
  med länk till varje moment. Rutan för pluggpaketet (149 kr för 3 månader, engångsbetalning) listar fyra punkter, som ligger i listan `PAKET`
  i plugga.js, och har en knapp som är en intresseanmälan via mejl, eftersom det ännu inte finns konton eller betalning.
- **Testerna** kräver nu minst fyra olika uppgiftstyper per nivå, att varje facit godkänns, att fel svar underkänns,
  att varje tips går att rendera och att nivåtestet ger rätt antal uppgifter spridda över områdena.
- **Ärlig begränsning:** testerna visar att facit stämmer med sig självt, inte att uppgiften är matematiskt rätt ställd.
  Därför granskades ett exempel från varje mall för hand. Nivåerna finns än så länge bara för Åk 9. Övriga kurser (88 moment) använder sina gamla uppgifter tills en senare PR bygger ut dem, och paketets löfte om E-, C- och A-nivå i alla kurser måste vara uppfyllt innan köp öppnas.

### 10.4 Två frågor en intervjuare kan ställa

**1. "Hur vet appen att ett svar är rätt, och hur kan du lita på att facit stämmer?"**
> Varje uppgift är en funktion som slumpar parametrar och räknar ut facit ur samma parametrar, så frågan och facit
> kan inte komma ur synk. Elevens text tolkas av en funktion som hanterar decimalkomma, bråk och minustecken, och jämförs
> med facit inom en tolerans. Jag har ett test som skapar ungefär 79 000 varianter och kontrollerar att facit godkänns, att
> ett tydligt fel svar underkänns och att all matte går att rendera. Testet bevisar inte att en uppgift är matematiskt
> rätt ställd, så jag gick dessutom igenom ett exempel från varje mall för hand. Det är också något jag skulle automatisera
> mer med en oberoende lösare om projektet växte.

**2. "Varför ingen backend eller databas, och hur skulle du göra det till en riktig SaaS-tjänst?"**
> Det var ett medvetet val: sidan är statisk, ligger gratis på GitHub Pages och har inga drifts- eller säkerhetskostnader.
> Framsteg sparas i webbläsarens `localStorage`, vilket räcker för ett första steg men betyder att de försvinner om man byter enhet.
> För en SaaS skulle jag lägga till inloggning, en databas för framsteg och köp, ett API mellan frontend och databas, och en
> betaltjänst. Det är en stor förändring, så jag gör den i en egen gren och låter den live-sidan vara orörd tills det fungerar.

---

## 11. Logg

| Datum | Vad vi gjorde | Varför |
|---|---|---|
| 2026-12-15 | Skapade grenen `feat/saas-upgrade`, gick igenom koden, skrev CLAUDE.md, ARCHITECTURE.md och den här filen. Ingen appkod ändrad. | Förbereda SaaS-uppgraderingen utan att röra det som är live. |
| 2026-12-15 | Anpassade STUDY_NOTES efter min nivå: Python-jämförelser, liknelser och mattekopplingar. | Så att jag kan förklara projektet själv. |
| 2026-12-15 | Ny meny med Plugga-pill, startsidesektion, ett övningskort i taget med Fastnat-ruta, nivåer E/C/A för Åk 9 (9 moment), gratis nivåtest för alla kurser och Mina framsteg. | Göra Plugga till en tydlig, interaktiv del av sajten, och få en naturlig väg från gratis övning till lektion eller betalpaket. |
