# CLAUDE.md – gäller ENBART Studycoach-projektet (detta repo)

Studycoach = Simons sida för mattehandledning + pluggverktyget "Plugga". Live via GitHub Pages
från `main`: https://simonseg1324.github.io/studycoach/ (används i jobbansökningar). Allt på `main`
blir live: jobba på egen gren + PR, aldrig direkt på main, slå aldrig ihop utan Simons ja.

## Tech-stack
- Statisk sida: ren HTML/CSS/JavaScript (ES5-stil, IIFE:er). Inget ramverk, byggsteg eller package.json.
- Ingen backend/inloggning. Framsteg och vald nivå ligger i `localStorage` (`studycoach-plugga-v1`, `studycoach-plugga-niva`).
- Lokala bibliotek: KaTeX (`plugga/katex/`, all matte som `$tex$`/`$$tex$$` via `Plugga.tx()`), GSAP + Lenis (`vendor/`).
- Typsnitt Instrument Serif/Sans (Google Fonts). Färger som CSS-variabler i `<style>` i `index.html`.

## Filer
- `index.html` – alla vyer (`#v-hem`, `#v-plugga`, `#v-om`, `#v-intro`, `#v-priser`, `#v-fragor`, `#v-boka`), menyn (Hem, Om mig, Priser & boka + Plugga-pill + Mina framsteg), sajtens CSS och routern `show()` längst ned.
- `plugga/plugga.js` – motorn: `Plugga.H` (hjälpfunktioner), `parse`/`check` (rättning), vyer, övningskort, nivåtest, Mina framsteg, `Plugga.render(delar)`.
- `plugga/plugga.css` – stilar (`pl-*`). `plugga/innehall/*.js` – kurser `ak7–ak9`, `ma1–ma5`, `hitta-felet.js`, `grafer.js`.
- `plugga/innehall/ak9-niva.js` – E/C/A-uppgifter för Åk 9 via `Plugga.nivaer('kurs/omrade/moment', {E:[],C:[],A:[]})`.
- `tests/plugga.test.js`, `tests/teori.test.js`. Docs: `ARCHITECTURE.md`, `STUDY_NOTES.md`.

## Routing (hash)
`#hem` … `#plugga`, `#plugga/<kurs>/<omrade>/<moment>`, `#plugga/teori/…`, `#plugga/nivatest[/<kurs>]`, `#plugga/framsteg`.

## Uppgiftslogiken
- Kurs → områden → moment med `teori` och `uppg`. Uppgift = objekt eller generatorfunktion: `q`, `svar:[{etikett,v,tol,efter}]` eller `val`+`ratt` (+`ordnad`), `tips` (sträng eller lista, stegvisa ledtrådar), `losning`.
- Moment med `m.niva` har E/C/A (minst 4 mallar per nivå; testet kräver det). Gamla `m.uppg` räknas som C. Moment utan `niva` har ingen väljare. Än så länge bara Åk 9; övriga 88 moment tas i en senare PR.
- Övningskortet visar en uppgift i taget (`makeTask`/`newTask`), knappar: Kontrollera svar, Visa tips, Visa fullständig lösning, Ny uppgift. 3 lösningar i rad (`current.stuck`) ger Fastnat-rutan med länk till `#boka`.
- Nivåtestet (`diagItems`, `viewDiag`, `diagResult`) tar en uppgift från upp till 10 moment (E+C-poolen). Pluggpaketet (149 kr, 3 månader, texten i `PAKET` i plugga.js, bestämd av Simon) är bara en mailto-intresseanmälan, inget är låst.
- Ny innehållsfil ska in som `<script defer>` i index.html efter kursfilerna.

## Starta och testa
- `python3 -m http.server 8000` i roten → http://localhost:8000/
- `node tests/plugga.test.js` (RUNS=300, t.ex. `RUNS=1000`) och `node tests/teori.test.js`. Ingen CI.
- Känd bugg: `parse()` tar bort mellanslag, så "2 1/2" tolkas som 10,5.
