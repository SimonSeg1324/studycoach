// Bygger public/plugga/katalog.js: kurser, områden, moment och teori, men inga uppgifter.
// Körs automatiskt på Vercel (buildCommand i vercel.json), av dev-servern och av testerna.
'use strict';
const fs = require('fs');
const path = require('path');
const { katalog } = require('../lib/innehall');
const { paketLista, MINUTER } = require('../lib/lektioner');
const { publika, googlePa } = require('../lib/installningar');

// Ett utkast till integritetspolicy får inte publiceras: då stannar produktionsbygget, och den förra versionen ligger kvar live.
const kvar = (fs.readFileSync(path.join(__dirname, '..', 'public', 'integritetspolicy.html'), 'utf8').match(/\[FYLL I/g) || []).length;
if (kvar && process.env.VERCEL_ENV === 'production') {
  console.error('STOPP: integritetspolicyn har ' + kvar + ' ställen kvar att fylla i ([FYLL I]). Se INTEGRITET.md.');
  process.exit(1);
}

const ut = path.join(__dirname, '..', 'public', 'plugga', 'katalog.js');
const js = '/* Byggd av scripts/bygg-katalog.js från lib/innehall. Ändra inte för hand. */\n' +
  'window.PluggaKatalog = ' + JSON.stringify(katalog()) + ';\n' +
  'window.Lektionspaket = ' + JSON.stringify({ minuter: MINUTER, paket: paketLista() }) + ';\n';
fs.writeFileSync(ut, js);
if (require.main === module) console.log('Skrev ' + path.relative(process.cwd(), ut) + ' (' + Math.round(js.length / 1024) + ' KiB)');

// public/installningar.js laddas först i <head> (inte defer), så att köp- och lektionsdelar aldrig hinner blinka förbi.
// Vercel bygger om vid varje deploy, med samma miljövariabler som API-routerna får: de två kan inte hamna i olika lägen.
// Klassen lektioner-pa på <html> visar allt med data-lektion och premiumlage visar allt med data-premium. Utan klasserna
// (även om filen saknas) syns de inte, se tavla.css.
const lage = publika();
const utInst = path.join(__dirname, '..', 'public', 'installningar.js');
fs.writeFileSync(utInst, '/* Byggd av scripts/bygg-katalog.js från lib/installningar.js. Ändra inte för hand. */\n' +
  'window.GRATISLAGE = ' + lage.gratislage + ';\nwindow.PASSKOP_PA = ' + lage.betalning + ';\nwindow.LEKTIONER_PA = ' + lage.lektioner + ';\nwindow.GOOGLE_PA = ' + googlePa() + ';\n' +
  'if (window.GRATISLAGE === false) document.documentElement.classList.add(\'premiumlage\');\n' +
  'if (window.LEKTIONER_PA === true) document.documentElement.classList.add(\'lektioner-pa\');\n');
if (require.main === module) console.log('Skrev ' + path.relative(process.cwd(), utInst) + ' (gratisläge ' + (lage.gratislage ? 'på' : 'av') + ', köp ' + (lage.betalning ? 'på' : 'av') + ', lektioner ' + (lage.lektioner ? 'på' : 'av') + ')');
