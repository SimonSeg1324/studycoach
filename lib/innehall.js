/* Laddar allt kursinnehåll på servern och gör uppgifter av det.
 * Används av API-routerna (api/*.js), byggskriptet för katalogen och testerna. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { skapaMotor } = require('./motor');
const GRATIS = require('./gratis');

// samma ordning som förut i index.html: kurserna först, sedan filer som lägger till uppgifter
const FILER = ['ak7.js', 'ak8.js', 'ak9.js', 'ma1.js', 'ma2.js', 'ma3.js', 'ma4.js', 'ma5.js',
  'hitta-felet.js', 'grafer.js', 'ak9-niva.js', 'ak7-niva.js', 'ak8-niva.js', 'ma1-niva.js', 'ma2-niva.js', 'ma3-niva.js', 'ma4-niva.js', 'ma5-niva.js'];
const DIR = path.join(__dirname, 'innehall');
const NIVAER = ['E', 'C', 'A'];
const DIAG_N = 10;

let cache = null;
function ladda() {
  if (cache) return cache;
  const Plugga = skapaMotor();
  const ctx = vm.createContext({ Plugga, Math, String, Number, JSON, Array, Object, isFinite, isNaN, parseFloat, parseInt });
  for (const f of FILER) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  cache = Plugga;
  return Plugga;
}

function arGratis(kurs, omrade, moment) { return GRATIS.indexOf(kurs + '/' + omrade + '/' + moment) !== -1; }

// Uppgiften som ren JSON: funktioner (t.ex. testkontroller) tas bort, bara data skickas.
function somJson(t) { return JSON.parse(JSON.stringify(t)); }

/* Katalogen som webbläsaren får: namn, beskrivningar och teori, men inga uppgifter.
 * nivaer = momentet har E/C/A, gratis = går att öva på utan pass. */
function katalog() {
  const P = ladda();
  return {
    kurser: P.kurser.map(k => ({
      id: k.id, kort: k.kort, namn: k.namn, grupp: k.grupp, beskr: k.beskr,
      omraden: k.omraden.map(o => ({
        id: o.id, namn: o.namn, beskr: o.beskr,
        moment: o.moment.map(m => {
          const ut = { id: m.id, namn: m.namn, kort: m.kort, sok: m.sok, teori: m.teori };
          if (m.niva) ut.nivaer = true;
          if (arGratis(k.id, o.id, m.id)) ut.gratis = true;
          return ut;
        })
      }))
    }))
  };
}

/* En ny uppgift i ett moment.
 * hoppa = index för mallar som eleven nyss har fått (så att samma typ inte kommer direkt igen).
 * Returnerar null om momentet inte finns. */
function nyUppgift(kurs, omrade, moment, niva, hoppa) {
  const P = ladda();
  const m = P.hitta(kurs + '/' + omrade + '/' + moment);
  if (!m) return null;
  const lvl = m.niva ? (NIVAER.indexOf(niva) !== -1 ? niva : 'E') : null;
  const pool = P.pool(m, lvl);
  const skip = new Set((hoppa || []).filter(i => Number.isInteger(i)));
  let kandidater = pool.map((_, i) => i).filter(i => !skip.has(i));
  if (!kandidater.length) kandidater = pool.map((_, i) => i);
  const mall = P.H.pick(kandidater);
  return { mall, antal: pool.length, niva: lvl, uppgift: somJson(P.build(pool[mall])) };
}

/* Förhandsvisning av ett låst moment: bara frågan och hur svaret ska skrivas, aldrig facit.
 * Uppgiften byggs om från grunden till en ny lista med bara de fält som får visas. */
function forhandsvisning(kurs, omrade, moment) {
  const u = nyUppgift(kurs, omrade, moment, 'E', []);
  if (!u) return null;
  const t = u.uppgift;
  const svar = (t.svar || []).map(s => ({ etikett: s.etikett || '', efter: s.efter || '' }));
  const ut = { q: String(t.q || ''), svar, format: t.format || '', antal: u.antal };
  if (t.val && Array.isArray(t.val)) ut.val = t.val.map(v => String(v && v.t !== undefined ? v.t : v));
  return ut;
}

/* Nivåtestet: en uppgift från vart och ett av upp till 10 moment, spridda över kursens områden. */
function nivatest(kurs) {
  const P = ladda();
  const k = P.kurser.find(x => x.id === kurs);
  if (!k) return null;
  const all = [];
  k.omraden.forEach((o, oi) => o.moment.forEach((m, mi) => all.push({ o, m, oi, mi, ord: all.length })));
  // första momentet i varje område, sedan andra osv., tills det är 10; visas i kursens ordning
  const valda = all.slice().sort((a, b) => a.mi - b.mi || a.oi - b.oi).slice(0, DIAG_N);
  valda.sort((a, b) => a.ord - b.ord);
  return valda.map(x => ({ omrade: x.o.id, moment: x.m.id, uppgift: somJson(P.build(P.H.pick(P.pool(x.m, 'EC')))) }));
}

module.exports = { ladda, katalog, nyUppgift, forhandsvisning, nivatest, arGratis, NIVAER, DIAG_N, FILER };
