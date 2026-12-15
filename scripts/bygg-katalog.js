// Bygger public/plugga/katalog.js: kurser, områden, moment och teori, men inga uppgifter.
// Körs automatiskt på Vercel (buildCommand i vercel.json), av dev-servern och av testerna.
'use strict';
const fs = require('fs');
const path = require('path');
const { katalog } = require('../lib/innehall');
const { paketLista, MINUTER } = require('../lib/lektioner');

const ut = path.join(__dirname, '..', 'public', 'plugga', 'katalog.js');
const js = '/* Byggd av scripts/bygg-katalog.js från lib/innehall. Ändra inte för hand. */\n' +
  'window.PluggaKatalog = ' + JSON.stringify(katalog()) + ';\n' +
  'window.Lektionspaket = ' + JSON.stringify({ minuter: MINUTER, paket: paketLista() }) + ';\n';
fs.writeFileSync(ut, js);
if (require.main === module) console.log('Skrev ' + path.relative(process.cwd(), ut) + ' (' + Math.round(js.length / 1024) + ' KiB)');
