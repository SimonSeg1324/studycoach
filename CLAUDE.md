# CLAUDE.md – gäller ENBART Studycoach-projektet (detta repo)

Studycoach = Simons sida för mattehandledning + pluggverktyget "Plugga". Live via
GitHub Pages från `main`: https://simonseg1324.github.io/studycoach/ (används i
jobbansökningar). Allt som hamnar på `main` blir live: jobba på egen gren + PR, aldrig direkt på main.

## Tech-stack
- Statisk sida: ren HTML/CSS/JavaScript (ES5-stil, IIFE:er). Inget ramverk, inget byggsteg, ingen package.json.
- Ingen backend, inga konton. Framsteg sparas i webbläsarens `localStorage` (nyckel `studycoach-plugga-v1`).
- Lokala bibliotek: KaTeX (`plugga/katex/`, matte-rendering), GSAP + Lenis (`vendor/`, animation och mjuk scroll).
- Typsnitt: Instrument Serif/Sans från Google Fonts. Färger som CSS-variabler i `<style>` i `index.html`.

## Mappstruktur
- `index.html` – hela sajten: alla vyer (`#v-hem`, `#v-plugga`, `#v-om`, `#v-intro`, `#v-priser`, `#v-fragor`, `#v-boka`), toppmenyn, sajtens CSS och hash-routern (`show()` längst ned).
- `plugga/plugga.js` – motorn: hjälpfunktioner `Plugga.H`, registrering, framsteg, svarstolkning (`parse`/`check`), alla Plugga-vyer och `Plugga.render(parts)`.
- `plugga/plugga.css` – stilar för pluggverktyget (klasser `pl-*`).
- `plugga/innehall/*.js` – innehållet: `ak7–ak9`, `ma1–ma5` (en kurs per fil via `Plugga.kurs({...})`), `hitta-felet.js` och `grafer.js` (lägger till uppgifter i befintliga moment via `Plugga.lagg('kurs/omrade/moment', [...])`).
- `tests/` – `plugga.test.js` (genererar varianter av varje uppgift) och `teori.test.js` (KaTeX + HTML i teoritexterna).

## Routing
Hash-baserad: `#hem`, `#plugga/<kurs>/<omrade>/<moment>`, `#plugga/teori/<kurs>/<omrade>/<moment>`.
`show()` i index.html växlar vy och anropar `Plugga.render(delar)` för allt under `#plugga`.

## Uppgiftslogiken
- Datamodell: kurs → områden (`omraden`) → moment (`moment`) med `teori` (HTML med `$tex$`) och `uppg`.
- En uppgift är ett objekt eller en funktion som returnerar ett nytt slumpat objekt: `q`, `svar:[{etikett,v,tol}]` eller `val`+`ratt`, `tips`, `losning`.
- `makeTask()`/`startTasks()` i plugga.js väljer uppgifter; `check()` rättar mot facit med tolerans.
- Ny innehållsfil måste läggas till som `<script defer>` i index.html (testet kontrollerar det).

## Starta och testa
- Starta: `python3 -m http.server 8000` i roten, öppna http://localhost:8000/
- Tester: `node tests/plugga.test.js` (RUNS=300 standard, t.ex. `RUNS=1000`) och `node tests/teori.test.js`. Ingen CI.

## Övrigt
- Dokumentation: `ARCHITECTURE.md` (teknisk översikt) och `STUDY_NOTES.md` (Simons pluggdokument, uppdatera vid varje större ändring).
- Känd bugg: `parse()` tar bort mellanslag, så "2 1/2" tolkas som 10,5.
