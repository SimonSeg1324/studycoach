# Studycoach – arkitektur

Studycoach är en webbplats för mattehandledning med ett inbyggt pluggverktyg ("Plugga")
där elever från årskurs 7 till Matematik 5 kan läsa teori och räkna slumpgenererade uppgifter
som rättas direkt.

- Live: https://simonseg1324.github.io/studycoach/
- Kod: https://github.com/SimonSeg1324/studycoach
- Omfattning (december 2026): 8 kurser, 97 moment, 97 teoriavsnitt, knappt 5 000 rader egen kod (HTML, CSS, JS och tester).

## Översikt

```
Webbläsare
│
├── index.html ─────────── sajtens vyer, toppmeny, CSS-variabler, hash-router
│     │
│     ├── vendor/ ───────── GSAP (animation), Lenis (mjuk scroll)
│     ├── plugga/katex/ ─── KaTeX (renderar matematik)
│     │
│     └── plugga/plugga.js ─ pluggmotorn (window.Plugga)
│           │  ├── Plugga.H        hjälpfunktioner för uppgiftsgeneratorer
│           │  ├── Plugga.kurs()   registrerar en kurs
│           │  ├── Plugga.lagg()   lägger uppgifter i ett befintligt moment
│           │  ├── parse()/check() tolkar och rättar elevens svar
│           │  └── Plugga.render() ritar rätt vy utifrån URL:en
│           │
│           └── plugga/innehall/*.js  kursinnehåll (data + generatorer)
│
└── localStorage ───────── elevens framsteg (antal rätt per moment)
```

Det finns ingen server-logik. GitHub Pages serverar filerna statiskt och allt körs i webbläsaren.

## Tekniska val

| Val | Varför |
|---|---|
| Ren HTML/CSS/JS, inget ramverk eller byggsteg | Liten sajt, snabb laddning, inga beroenden att underhålla. Publiceras direkt från `main`. |
| Hash-routing (`#plugga/ma2/algebra/...`) | Fungerar på GitHub Pages utan serverkonfiguration; varje moment får en delbar länk. |
| Innehåll som JavaScript-moduler | Uppgifter kan vara funktioner som slumpar nya tal, så eleven aldrig får slut på uppgifter. |
| KaTeX lokalt i repot | Snabb och korrekt matte-rendering utan externt CDN. |
| `localStorage` för framsteg | Inga konton eller databas behövs; data stannar hos eleven. |

## Moduler

### index.html – skal och router
Innehåller alla vyer som `<div class="view" id="v-...">`. En liten router (`show()`) lyssnar på
`hashchange`, visar rätt vy, markerar aktivt menyval (`aria-current`) och skickar resten av
sökvägen till `Plugga.render()` när användaren är under `#plugga`. Designsystemet (färger,
typsnitt, radier) ligger som CSS-variabler i `:root`.

### plugga/plugga.js – pluggmotorn
En IIFE som exponerar `window.Plugga`. Ansvarsområden:

1. **Hjälpbibliotek (`Plugga.H`)**: slumptal (`rnd`, `nz`, `pick`, `shuffle`), formatering med
   decimalkomma (`num`, `sv`), bråk och polynom i TeX (`frac`, `poly`, `term`), grafer som SVG
   (`graf`) och mallen för "Hitta felet" (`felet`).
2. **Registrering**: `Plugga.kurs(k)` lägger till en kurs, `Plugga.lagg(sökväg, uppgifter)`
   lägger till uppgifter i ett moment som redan finns.
3. **Framsteg**: antal rätt per moment sparas under nyckeln `studycoach-plugga-v1`. Ett moment
   räknas som klart efter 3 rätt.
4. **Rättning**: `parse()` tolkar elevens text (decimalkomma, minus, bråk, procent, "x=" framför)
   till ett tal; `check()` jämför med facit inom en tolerans och hanterar oordnade svar
   (t.ex. två rötter i valfri ordning).
5. **Vyer**: startsida, kurs, område, moment, teori och sök. Uppgiftskort byggs med
   `taskCard()`; fler uppgifter laddas när användaren scrollar (IntersectionObserver).

### plugga/innehall/ – kursinnehåll
Datamodellen är ett träd:

```
kurs { id, kort, namn, grupp: 'hs' | 'gy', omraden: [
  område { id, namn, beskr, moment: [
    moment { id, namn, kort, sok, teori: HTML+TeX, uppg: [uppgift | () => uppgift] }
  ]}
]}
```

En uppgift har `q` (fråga), antingen `svar: [{etikett, v, tol}]` (sifferfält) eller `val` + `ratt`
(flerval), samt `tips` och `losning`. Generatorfunktioner räknar ut facit samtidigt som de
skapar frågan, så facit och fråga alltid hör ihop.

`hitta-felet.js` och `grafer.js` laddas efter kursfilerna och lägger till specialuppgifter i
befintliga moment.

## Flöde: en uppgift

1. Användaren öppnar `#plugga/ma2/algebra/kvadreringsregler`.
2. `show()` anropar `Plugga.render(['ma2','algebra','kvadreringsregler'])`.
3. `viewMoment()` ritar teorin och `startTasks()` blandar momentets uppgiftslista.
4. `makeTask()` tar nästa uppgift; är den en funktion körs den och ger en ny variant.
   Flervalsalternativ blandas.
5. Eleven svarar; `check()` rättar, framsteg sparas i `localStorage` och feedback visas.

## Kvalitet och test

- `node tests/plugga.test.js` laddar motorn och allt innehåll i en Node-sandlåda (`vm`), kör
  varje generator 300 gånger (cirka 47 000 varianter) och kontrollerar att texten inte innehåller
  `undefined`/`NaN`, att all TeX renderas av KaTeX och att facit faktiskt godkänns av `check()`.
- `node tests/teori.test.js` kontrollerar att teoritexterna renderas och har balanserade HTML-taggar.
- Manuell kontroll i webbläsare (375/768/1280 px) och Lighthouse före varje release.

## Begränsningar idag

- Ingen inloggning: framsteg finns bara i den webbläsare eleven använder.
- Ingen server: ingen statistik, inga lärarvyer, ingen synk mellan enheter.
- All kod laddas på en gång (inga moduler eller bundling); fungerar bra i nuvarande storlek.
- Ingen CI: testerna körs manuellt.
- Känd bugg: `parse()` tar bort mellanslag, så "2 1/2" tolkas som 10,5.

Nästa steg (grenen `feat/saas-upgrade`) bygger vidare härifrån utan att ändra det som redan
fungerar live.
