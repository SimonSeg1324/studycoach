// Linjelabbet (public/plugga/linjelabb.js): ekvationen skrivs rätt, gissningarna har rätt facit och alla mål går att nå med reglagen.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { katalog } = require('../lib/innehall');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../public/plugga/linjelabb.js'), 'utf8'), ctx);
const L = ctx.window.LinjeLabb;

let fel = 0;
function ok(namn, villkor) { if (!villkor) { fel++; console.log('FEL ' + namn); } }

for (const [k, m, ut] of [[1, 1, 'y = x + 1'], [-1, 3, 'y = −x + 3'], [2, -2, 'y = 2x − 2'], [0, 4, 'y = 4'], [0, 0, 'y = 0'], [0.5, 0, 'y = 0,5x'], [-1.5, -5, 'y = −1,5x − 5']]) {
  ok(`ekvation(${k}, ${m}) = ${L.ekvation(k, m)}`, L.ekvation(k, m) === ut);
}
// reglagen: k från −3 till 3 i steg om 0,5 och m från −5 till 5 i steg om 1. Grafen visar −6 till 6.
for (const [k, m] of L.MAL) {
  ok(`mål ${k}, ${m} finns på reglagen`, Number.isInteger(k * 2) && Math.abs(k) <= 3 && Number.isInteger(m) && Math.abs(m) <= 5);
  ok(`mål ${k}, ${m} syns i grafen`, Math.abs(2 * k + m) <= 6);
  ok(`mål ${k}, ${m} är inte startläget`, !(k === 1 && m === 1));
}
for (const f of L.FRAGOR) {
  ok(`${f.reglage}: facit finns`, !!f.val[f.ratt]);
  ok(`${f.reglage}: målet skiljer sig från start`, f.start[f.reglage] !== f.mal);
}
// labbet ligger i teorin för räta linjens ekvation och ingen annanstans (piloten)
const med = [];
katalog().kurser.forEach(k => k.omraden.forEach(o => o.moment.forEach(m => { if (m.teori.includes('data-lab="linje"')) med.push(k.id + '/' + o.id + '/' + m.id); })));
ok('labbet finns i ak9/funktioner/rata-linjen: ' + med, med.length === 1 && med[0] === 'ak9/funktioner/rata-linjen');

if (fel) { console.log(fel + ' fel.'); process.exit(1); }
console.log('Linjelabbet: allt OK (ekvationer, gissningar, mål inom reglagen och grafen).');
