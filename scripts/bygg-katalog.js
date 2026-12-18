// Bygger public/plugga/katalog.js: kurser, områden, moment och teori, men inga uppgifter.
// Körs automatiskt på Vercel (buildCommand i vercel.json), av dev-servern och av testerna.
'use strict';
const fs = require('fs');
const path = require('path');
const { katalog } = require('../lib/innehall');
const { paketLista, MINUTER } = require('../lib/lektioner');
const { LEKTIONER_PA } = require('../lib/installningar');

const ut = path.join(__dirname, '..', 'public', 'plugga', 'katalog.js');
const js = '/* Byggd av scripts/bygg-katalog.js från lib/innehall. Ändra inte för hand. */\n' +
  'window.PluggaKatalog = ' + JSON.stringify(katalog()) + ';\n' +
  'window.Lektionspaket = ' + JSON.stringify({ minuter: MINUTER, paket: paketLista() }) + ';\n';
fs.writeFileSync(ut, js);
if (require.main === module) console.log('Skrev ' + path.relative(process.cwd(), ut) + ' (' + Math.round(js.length / 1024) + ' KiB)');

// public/installningar.js laddas först i <head> (inte defer), så att lektionsdelarna aldrig hinner blinka förbi.
// Klassen lektioner-pa på <html> visar allt med data-lektion; utan den syns de inte (se CSS i index.html).
const utInst = path.join(__dirname, '..', 'public', 'installningar.js');
fs.writeFileSync(utInst, '/* Byggd av scripts/bygg-katalog.js från lib/installningar.js. Ändra inte för hand. */\n' +
  'window.LEKTIONER_PA = ' + (LEKTIONER_PA === true) + ';\n' +
  'if (window.LEKTIONER_PA === true) document.documentElement.classList.add(\'lektioner-pa\');\n');
if (require.main === module) console.log('Skrev ' + path.relative(process.cwd(), utInst) + ' (lektioner ' + (LEKTIONER_PA === true ? 'på' : 'av') + ')');
