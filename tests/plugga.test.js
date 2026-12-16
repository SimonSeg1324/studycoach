// Kör: node tests/plugga.test.js
// Skapar många varianter av varje uppgift och kontrollerar att allt går att räkna,
// att all matematik går att rendera med KaTeX och att facit faktiskt godkänns.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Innehållet och uppgiftsmotorn körs på servern (lib/), rättningen (parse/check) i webbläsaren (public/plugga/plugga.js).
const I = require('../lib/innehall');
const { notationsfel, avrundningsfel } = require('./notation');
const pub = path.join(__dirname, '..', 'public', 'plugga');
const katex = require(path.join(pub, 'katex', 'katex.min.js'));
const ctx = { window: {}, katex, console, Math, String, Number, JSON, localStorage: { getItem() { return null; }, setItem() {} } };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(pub, 'plugga.js'), 'utf8'), ctx, { filename: 'plugga.js' });
const onDisk = fs.readdirSync(path.join(__dirname, '..', 'lib', 'innehall')).filter(f => f.endsWith('.js'));
onDisk.forEach(f => { if (!I.FILER.includes(f)) { console.log('FEL', f, 'laddas inte i lib/innehall.js'); process.exitCode = 1; } });

const P = I.ladda();
P.check = ctx.Plugga.check; P.parse = ctx.Plugga.parse;
const RUNS = +(process.env.RUNS || 300);
let errors = 0, tasks = 0, moments = 0, felet = 0, nivaMoment = 0;
function fail(where, msg) { msg = String(msg).replace(/<svg[\s\S]*<\/svg>/g, '[graf]'); errors++; if (errors < 60) console.log('FEL', where, '-', msg); }

function texParts(s) {
  const out = [];
  String(s).replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => { out.push(t); return ''; })
    .replace(/\$([^$]+?)\$/g, (_, t) => { out.push(t); return ''; });
  return out;
}
function checkTex(where, s) {
  if (s == null) return;
  if (/undefined|NaN|Infinity|\[object/.test(s)) fail(where, 'konstig text: ' + s.slice(0, 160));
  const dollars = (String(s).replace(/\$\$/g, '').match(/\$/g) || []).length;
  if (dollars % 2) fail(where, 'udda antal $: ' + s.slice(0, 160));
  for (const t of texParts(s)) {
    try { katex.renderToString(t, { throwOnError: true, strict: 'ignore' }); }
    catch (e) { fail(where, 'KaTeX: ' + e.message.slice(0, 120) + ' i ' + t.slice(0, 80)); }
  }
}
// format som en elev skulle skriva svaret
function asInput(v) { return String(Math.round(v * 1e6) / 1e6).replace('.', ','); }

const ids = new Set();
for (const k of P.kurser) {
  for (const o of k.omraden) {
    checkTex(k.id + '/' + o.id, o.beskr);
    for (const m of o.moment) {
      moments++;
      const where0 = k.id + '/' + o.id + '/' + m.id;
      if (ids.has(where0)) fail(where0, 'dubblett-id'); ids.add(where0);
      checkTex(where0 + ' teori', m.teori);
      checkTex(where0 + ' kort', m.kort);
      if (!m.uppg || !m.uppg.length) { if (!m.niva) fail(where0, 'saknar uppgifter'); }
      // moment med nivåer: minst fyra olika uppgiftstyper per nivå
      const lists = [['', m.uppg || []]];
      if (m.niva) {
        nivaMoment++;
        ['E', 'C', 'A'].forEach(l => {
          const arr = m.niva[l] || [];
          if (arr.length < 4) fail(where0, 'nivå ' + l + ' har bara ' + arr.length + ' uppgiftstyper (minst 4)');
          if (new Set(arr).size !== arr.length) fail(where0, 'dubbletter i nivå ' + l);
          lists.push([l, arr]);
        });
        if (P.pool(m, 'EC').length < 8) fail(where0, 'för få uppgifter i nivåtestets pool');
      }
      lists.forEach(([lbl, list]) => list.forEach((u, i) => {
        const n = typeof u === 'function' ? RUNS : 1;
        for (let r = 0; r < n; r++) {
          const where = where0 + (lbl ? ' ' + lbl : '') + ' #' + i;
          let t;
          // samma väg som till eleven: mallen körs och texten snyggas till (P.snygga), men alternativen blandas inte
          try { t = P.snygga(typeof u === 'function' ? u(P.H) : u); } catch (e) { fail(where, 'krasch: ' + e.message); continue; }
          tasks++;
          // uppgiften skickas som JSON från servern: inga funktioner får behövas i webbläsaren
          for (const key in t) if (typeof t[key] === 'function' && key !== 'kontroll') fail(where, 'fältet ' + key + ' är en funktion och försvinner i JSON');
          if (JSON.stringify(JSON.parse(JSON.stringify(t)).svar) !== JSON.stringify(t.svar)) fail(where, 'svar överlever inte JSON');
          ['q', 'losning', 'format'].forEach(f => checkTex(where + ' ' + f, t[f]));
          [].concat(t.tips || []).forEach((h, hi) => { checkTex(where + ' tips' + hi, h); if (!String(h).trim()) fail(where, 'tomt tips'); });
          if (!t.q) fail(where, 'saknar fråga');
          if (!t.tips) fail(where, 'saknar tips');
          if (!t.losning) fail(where, 'saknar lösning');
          if (t.val) {
            t.val.forEach(v => checkTex(where + ' val', v));
            if (!(t.ratt >= 0 && t.ratt < t.val.length)) fail(where, 'ratt utanför val');
            if (new Set(t.val).size !== t.val.length) fail(where, 'två likadana alternativ: ' + t.val.join(' | '));
          } else {
            if (!t.svar || !t.svar.length) { fail(where, 'saknar svar'); continue; }
            t.svar.forEach(f => {
              if (typeof f.v !== 'number' || !isFinite(f.v)) fail(where, 'svar ej tal: ' + f.v + ' fråga: ' + t.q);
              checkTex(where + ' etikett', f.etikett); checkTex(where + ' efter', f.efter);
            });
            // facit, skrivet som en elev skriver det, ska godkännas
            const vals = t.svar.map(f => asInput(f.v));
            if (!P.check(t, vals).ok) fail(where, 'facit godkänns inte: ' + vals.join(';') + ' fråga: ' + t.q);
            if (t.oordnad && !P.check(t, vals.slice().reverse()).ok) fail(where, 'oordnad i omvänd ordning godkänns inte');
            // ett tydligt fel svar ska inte godkännas
            const wrong = t.svar.map(f => asInput(f.v + 1 + Math.abs(f.v)));
            if (P.check(t, wrong).ok) fail(where, 'fel svar godkänns');
          }
          // så som eleven ser det: inga "1x", "+ -3", "e^{1}", flyttal med punkt, halva personer eller avrundningar som godkänner flera svar
          notationsfel(t).concat(avrundningsfel(t)).forEach(f => fail(where, f));
          // extra egen kontroll från uppgiften
          if (t.kontroll && !t.kontroll()) fail(where, 'egen kontroll misslyckades: ' + t.q);
          if (t.typ === 'felet') felet++;
        }
      }));
    }
  }
}
// nivåtestet: en uppgift per moment (högst 10), spridda över områdena, och uppgifterna går att lösa
for (const k of P.kurser) {
  for (let r = 0; r < 20; r++) {
    const items = I.nivatest(k.id).map(x => ({ o: { id: x.omrade }, m: { id: x.moment }, t: x.uppgift })), total = k.omraden.reduce((a, o) => a + o.moment.length, 0);
    if (items.length !== Math.min(10, total)) fail('nivåtest ' + k.id, 'fel antal uppgifter: ' + items.length);
    if (new Set(items.map(x => x.m.id)).size !== items.length) fail('nivåtest ' + k.id, 'samma moment två gånger');
    if (k.omraden.length > 1 && new Set(items.map(x => x.o.id)).size < Math.min(k.omraden.length, 3)) fail('nivåtest ' + k.id, 'uppgifterna är inte spridda över områden');
    items.forEach(it => { checkTex('nivåtest ' + k.id, it.t.q); if (!it.t.val && !P.check(it.t, it.t.svar.map(f => asInput(f.v))).ok) fail('nivåtest ' + k.id, 'facit godkänns inte'); });
  }
}
// slumpgeneratorn växlar mellan uppgiftstyper: alla typer i en nivå ska ge olika frågor
for (const k of P.kurser) for (const o of k.omraden) for (const m of o.moment) if (m.niva) for (const l of ['E', 'C', 'A']) {
  const first = new Set(m.niva[l].map(u => { const t = P.build(u); return t.q.replace(/\d+/g, '#'); }));
  if (first.size < 4) fail(k.id + '/' + m.id + ' ' + l, 'uppgiftstyperna liknar varandra för mycket (' + first.size + ' olika frågeformer av minst 4)');
}
// finputsningen av texten (lib/motor.js, Plugga.snygga): rätt omskrivningar, och inget som ändrar matematiken
const snygg = (q, losning) => { const t = P.snygga({ q: q, losning: losning || '', tips: '', svar: [{ v: 1 }] }); return losning ? t.losning : t.q; };
[
  ['$7a - 1a$', '$7a - a$'], ['$1x + 10$', '$x + 10$'], ['$-1x = 1$', '$-x = 1$'], ['$e^{-1x}$', '$e^{-x}$'], ['$-1\\vec u$', '$-\\vec u$'],
  ['$1(x + 6)$', '$(x + 6)$'], ['$3x + 3 = x + -1$', '$3x + 3 = x - 1$'], ['$y = Ce^{-6x} + -6$', '$y = Ce^{-6x} - 6$'], ['$f(x) = 2 - -3x$', '$f(x) = 2 + 3x$'],
  ['$x - -\\frac{3}{x}$', '$x + \\frac{3}{x}$'], ['$F(x) = -\\frac{-3}{x} + C$', '$F(x) = \\frac{3}{x} + C$'], ['$N = 100e^{1}$', '$N = 100e$'],
  ['$2x - 3 = x + 0$', '$2x - 3 = x$'], ['$3x^2 + 0x - 12$', '$3x^2 - 12$'],
  // ska INTE ändras
  ['$21x + 10x$', '$21x + 10x$'], ['$\\frac{1}{x}$', '$\\frac{1}{x}$'], ['$x_1x$', '$x_1x$'], ['$0{,}1x$', '$0{,}1x$'], ['$1 \\cdot b^2 + 0 \\cdot b + 2$', '$1 \\cdot b^2 + 0 \\cdot b + 2$'],
  ['$\\text{1 liter}$', '$\\text{1 liter}$'], ['$x = -5$', '$x = -5$'], ['$(-3)$', '$(-3)$'], ['$e^{10}$', '$e^{10}$'], ['$x + 0{,}5$', '$x + 0{,}5$'], ['$10 - 0$', '$10$']
].forEach(([in_, ut]) => { const fick = snygg(in_); if (fick !== ut) fail('snygga', JSON.stringify(in_) + ' gav ' + JSON.stringify(fick) + ', väntat ' + JSON.stringify(ut)); });
[
  ['$P = \\frac{5}{36} = \\frac{5}{36}$', '$P = \\frac{5}{36}$'],
  ['$\\frac{4}{8} \\cdot \\frac{4}{7} + \\frac{4}{8} \\cdot \\frac{4}{7} = \\frac{4}{7}$', null], // 4/7 är svaret, inte en upprepning
  ['$1 - \\frac{3}{6} = \\frac{3}{6}$', null], ['$x = -\\frac{-6}{2} = 3$', null], ['$8 - 0 = 8$', null]
].forEach(([in_, ut]) => { ut = ut || in_; const fick = snygg('', in_); if (fick !== ut) fail('snygga lösning', JSON.stringify(in_) + ' gav ' + JSON.stringify(fick)); });
// avrundning: "Avrunda till en decimal" godkänner bara det korrekt avrundade talet
{ const t = P.snygga({ q: 'Beräkna. Avrunda till en decimal.', svar: [{ v: 153.938, tol: 0.15 }] });
  if (!P.check(t, ['153,9']).ok || P.check(t, ['154,0']).ok || P.check(t, ['153,8']).ok) fail('avrundning', 'en decimal godkänner fel värden (tol ' + t.svar[0].tol + ')'); }
// tolkning av inmatning
const pc = [['3', 3], ['-2,5', -2.5], ['−7/4', -1.75], ['x = 3', 3], ['x1=4', 4], ['0.5', 0.5], [' 12 ', 12], ['3/4', 0.75], ['25%', 25]];
pc.forEach(([s, v]) => { if (Math.abs(P.parse(s) - v) > 1e-12) fail('parse', s + ' gav ' + P.parse(s)); });
['abc', '', '3x', '1/'].forEach(s => { if (!isNaN(P.parse(s))) fail('parse', JSON.stringify(s) + ' borde vara ogiltigt'); });

console.log(`${nivaMoment} moment har nivåer (E/C/A).`);
console.log(`${P.kurser.length} kurser, ${moments} moment, ${tasks} uppgiftsvarianter testade (varav ${felet} "hitta felet").`);
if (errors) { console.log(errors + ' fel.'); process.exit(1); }
console.log('Allt OK.');
