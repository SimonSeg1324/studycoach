// Labben (public/plugga/labb.js): matten stämmer, startvärdena ryms på reglagen, facit till "Prova om du vill"
// stämmer med labbets egna funktioner, och varje labb ligger i rätt moment.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { katalog } = require('../lib/innehall');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../public/plugga/labb.js'), 'utf8'), ctx);
const L = ctx.window.Labb;

let fel = 0, n = 0;
function ok(namn, villkor) { n++; if (!villkor) { fel++; console.log('FEL ' + namn); } }
const nara = (a, b, tol) => Math.abs(a - b) <= (tol || 1e-9);

for (const [k, m, ut] of [[1, 1, 'y = x + 1'], [-1, 3, 'y = −x + 3'], [2, -2, 'y = 2x − 2'], [0, 4, 'y = 4'], [0, 0, 'y = 0'], [0.5, 0, 'y = 0,5x'], [-1.5, -5, 'y = −1,5x − 5'], [0.1 + 0.2, -0, 'y = 0,3x']]) {
  ok(`ekvation(${k}, ${m}) = ${L.ekvation(k, m)}`, L.ekvation(k, m) === ut);
}

// negativa tal: alla lägen på reglagen räknas rätt och hamnar på tallinjen (−12 till 12)
for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) for (const op of ['+', '-']) {
  const r = L.summa(a, b, op), led = L.rakning(a, b, op);
  ok(`${a} ${op} ${b}`, r === (op === '+' ? a + b : a - b) && Math.abs(r) <= 12);
  const tal = led.map(s => vm.runInNewContext(s.replace(/−/g, '-').replace(/,/g, '.')));
  ok(`leden är lika: ${led.join(' = ')}`, tal.every(x => x === r) && led.length === (b < 0 ? 3 : 2));
}

// derivatorna stämmer med en central differenskvot, och sekanten går mot tangenten
for (const id of Object.keys(L.FUNK)) {
  const F = L.FUNK[id];
  for (let x = -3; x <= 3; x += 0.5) {
    ok(`${F.namn}: derivatan i ${x}`, nara((F.f(x + 1e-5) - F.f(x - 1e-5)) / 2e-5, F.d(x), 1e-5));
    ok(`${F.namn}: sekanten mot tangenten i ${x}`, nara(L.sekant(F, x, 1e-6), F.d(x), 1e-4) && nara(L.sekant(F, x, -1e-6), F.d(x), 1e-4));
  }
}

// rotationsvolymerna stämmer med numerisk integration, och skivornas summa minskar mot den exakta volymen
for (const id of Object.keys(L.KROPP)) {
  const K = L.KROPP[id];
  for (let b = 0.5; b <= K.max; b += 0.5) {
    const N = 20000, dx = b / N; let s = 0;
    for (let i = 0; i < N; i++) s += Math.pow(K.f((i + 0.5) * dx), 2) * dx;
    ok(`${K.namn}: volymen till ${b}`, nara(s, K.vol(b), 1e-5));
    let forra = Infinity;
    for (let i = 1; i <= 20; i++) { const v = L.skivor(K, b, i); ok(`${K.namn}: ${i} skivor till ${b}`, v < forra && v > K.vol(b)); forra = v; }
  }
  ok(`${K.namn}: största radien`, nara(K.f(K.max), K.r));
}

// facit som nämns i frågorna
ok('linjen genom (0, −1) och (2, 3)', 2 * 2 - 1 === 3);
ok('√x: fyra gånger så stor volym', nara(L.KROPP.rot.vol(4), 4 * L.KROPP.rot.vol(2)) && L.KROPP.rot.vol(4) === 8);
ok('x/2: samma som konformeln', nara(L.KROPP.kon.vol(4), Math.pow(4 / 2, 2) * 4 / 3));
ok('x² i a = 1', L.FUNK.x2.d(1) === 2 && L.FUNK.x2.d(-1) === -2);
ok('x³ − 3x', L.FUNK.x3.d(1) === 0 && L.FUNK.x3.d(-1) === 0 && L.FUNK.x3.d(2) === 9 && L.FUNK.x3.d(-2) === 9);
ok('−2 på tre sätt', L.summa(-5, 3, '+') === -2 && L.summa(1, 3, '-') === -2 && L.summa(-4, -2, '-') === -2);

for (const typ of Object.keys(L.LABB)) {
  const l = L.LABB[typ];
  for (const r of l.reglage) {
    const v = l.start[r.id];
    ok(`${typ}: start för ${r.id} finns på reglaget`, v >= r.min && v <= r.max && nara(Math.round((v - r.min) / r.steg), (v - r.min) / r.steg));
  }
  for (const v of l.val || []) ok(`${typ}: startvalet ${v.id} finns`, v.alt.some(a => a[0] === l.start[v.id]));
  // varje handtag som går att dra i måste finnas i figuren, annars kraschar sidan
  let figur = '';
  const ram = { delar: {}, svg: (vb, inre) => { figur = inre; return { classList: { add() {} } }; } };
  const F = l.skapa(ram);
  ok(`${typ}: handtagen finns i figuren`, Object.keys(F.dra || {}).sort().join() === (figur.match(/data-h="[a-z]+"/g) || []).map(x => x.slice(8, -1)).sort().join());
  if (F.rader) ok(`${typ}: värdena går att visa`, F.rader(l.start).every(x => x[0] && x[1] && !/NaN|undefined/.test(x[1])));
  ok(`${typ}: frågor med svar`, l.prova.length >= 3 && l.prova.every(p => p[0] && p[1]));
}

const VANTAT = {
  'ak7/tal/negativa-tal': 'tallinje', 'ak9/funktioner/rata-linjen': 'linje', 'ma1/funktioner/linjara': 'linje',
  'ma3/derivata/andringskvot': 'derivata', 'ma3/derivata/tangent': 'tangent', 'ma4/integraler/rotationsvolym': 'rotation'
};
const har = {};
katalog().kurser.forEach(k => k.omraden.forEach(o => o.moment.forEach(m => { const x = m.teori.match(/data-lab="([a-z]+)"/g); if (x) har[k.id + '/' + o.id + '/' + m.id] = x.map(y => y.slice(10, -1)).join(); })));
ok('labben ligger i rätt moment: ' + JSON.stringify(har), Object.keys(har).length === Object.keys(VANTAT).length && Object.keys(VANTAT).every(k => har[k] === VANTAT[k]));

if (fel) { console.log(fel + ' fel av ' + n + '.'); process.exit(1); }
console.log('Labben: allt OK (' + n + ' kontroller).');
