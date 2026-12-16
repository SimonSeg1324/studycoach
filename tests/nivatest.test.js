// Kör: node tests/nivatest.test.js
// Nivåtestet rättas på servern: webbläsaren får aldrig facit, tips eller lösningar (det var en läcka förut:
// /api/diagnostic gav fullständiga lösningar för 79 av 97 moment utan inloggning).
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1';
delete process.env.VERCEL;
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { db, nollstallFake } = require('../lib/db');
const niva = require('../lib/nivatest');
const R = require('../lib/rattning');
const I = require('../lib/innehall');
const route = require('../api/diagnostic');

let errors = 0;
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 300)); } }
function resMock() { return { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { this.body = s; } }; }
async function kor(req) { const res = resMock(); await route(req, res); let data = null; try { data = JSON.parse(res.body); } catch (e) {} return { status: res.statusCode, data, raw: res.body }; }
const hamta = kurs => kor({ method: 'GET', url: '/api/diagnostic?kurs=' + kurs, headers: {} });
const ratta = (body, ip) => kor({ method: 'POST', url: '/api/diagnostic', headers: { 'x-forwarded-for': ip || '192.0.2.1' }, body });
const asInput = v => String(Math.round(v * 1e6) / 1e6).replace('.', ',');

(async () => {
  const kurser = I.ladda().kurser.map(k => k.id);
  // ---- inga facit i svaret, för någon kurs, i många omgångar ----
  for (const k of kurser) for (let i = 0; i < 25; i++) {
    const r = await hamta(k);
    ok(k + ': 200', r.status === 200 && r.data.uppgifter.length >= 8 && typeof r.data.biljett === 'string', r.status);
    ok(k + ': inga facit-, tips- eller lösningsfält', !/"(v|tol|ratt|tips|losning|kontroll|oordnad)"\s*:/.test(r.raw), r.raw.slice(0, 200));
    ok(k + ': biljetten är krypterad (facit syns inte)', !/losning|"v"|ratt/.test(Buffer.from(r.data.biljett, 'base64url').toString('latin1')));
    r.data.uppgifter.forEach(u => ok(k + ': varje uppgift har fråga och svarsform', u.uppgift.q && (Array.isArray(u.uppgift.val) || Array.isArray(u.uppgift.svar)), u));
  }

  // ---- rättning ----
  const t = await hamta('ma2');
  const b = niva.oppna(t.data.biljett);
  const ratt = b.f.map(f => (f.ratt != null ? f.ratt : f.svar.map(s => asInput(s.v))));
  let r = await ratta({ biljett: t.data.biljett, svar: ratt });
  ok('alla rätt', r.status === 200 && r.data.ratt === r.data.totalt && r.data.totalt === t.data.uppgifter.length, r.data);
  ok('svaret innehåller bara rätt/fel per moment', r.data.resultat.every(x => Object.keys(x).sort().join() === 'moment,omrade,ratt'), r.data.resultat[0]);
  ok('svaret innehåller inga lösningar', !/losning|tips|"v"/.test(JSON.stringify(r.data)));
  const fel = b.f.map(f => (f.ratt != null ? -1 : f.svar.map(s => asInput(s.v + 1 + Math.abs(s.v)))));
  r = await ratta({ biljett: t.data.biljett, svar: fel });
  ok('alla fel', r.status === 200 && r.data.ratt === 0, r.data);
  r = await ratta({ biljett: t.data.biljett, svar: ratt.map((x, i) => (i === 0 ? (Array.isArray(x) ? x.map(() => '999999') : -1) : x)) });
  ok('ett fel ger totalt - 1', r.status === 200 && r.data.ratt === r.data.totalt - 1 && r.data.resultat[0].ratt === false, r.data);
  r = await ratta({ biljett: t.data.biljett, svar: b.f.map(() => null) });
  ok('överhoppade räknas som fel', r.status === 200 && r.data.ratt === 0, r.data);
  r = await ratta({ biljett: t.data.biljett, svar: ratt.slice(1) });
  ok('fel antal svar -> 400', r.status === 400 && r.data.fel === 'fel-antal-svar', r);
  const andrad = t.data.biljett.slice(0, -3) + (t.data.biljett.slice(-3) === 'AAA' ? 'BBB' : 'AAA');
  r = await ratta({ biljett: andrad, svar: ratt });
  ok('ändrad biljett -> 400', r.status === 400 && r.data.fel === 'ogiltig-biljett', r);
  r = await ratta({ biljett: 'x', svar: [] }); ok('skräpbiljett -> 400', r.status === 400);
  r = await ratta(null); ok('ingen kropp -> 400', r.status === 400);
  r = await ratta({ biljett: t.data.biljett, svar: ratt.map(x => (Array.isArray(x) ? x.map(() => 'x'.repeat(100)) : x)) });
  ok('orimligt långa svar räknas som fel', r.status === 200, r);
  const gammal = niva.ratta({ biljett: t.data.biljett, svar: ratt }, Date.now() + niva.GILTIG_MS + 1000);
  ok('utgången biljett -> 410', gammal.status === 410, gammal);
  r = await kor({ method: 'PUT', url: '/api/diagnostic', headers: {} }); ok('bara GET/POST', r.status === 405);

  // ---- hastighetsgräns för rättningen ----
  const svar = [];
  for (let i = 0; i < 41; i++) svar.push((await ratta({ biljett: t.data.biljett, svar: ratt }, '203.0.113.9')).status);
  ok('rättning: 40 per 10 min och IP, sedan 429', svar.slice(0, 40).every(x => x === 200) && svar[40] === 429, svar.slice(38));
  ok('annan IP rättas fortfarande', (await ratta({ biljett: t.data.biljett, svar: ratt }, '198.51.100.9')).status === 200);
  ok('IP sparas bara som hash', Object.keys(db()._takt).every(k => !k.includes('203.0.113.9')), Object.keys(db()._takt));

  // ---- serverns rättning = webbläsarens rättning ----
  const pub = path.join(__dirname, '..', 'public', 'plugga');
  const ctx = { window: {}, console, Math, String, Number, JSON, localStorage: { getItem() { return null; }, setItem() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(pub, 'plugga.js'), 'utf8'), ctx, { filename: 'plugga.js' });
  const W = ctx.Plugga;
  const inmatningar = ['3', '-2,5', '−7/4', 'x = 3', 'x1=4', '0.5', ' 12 ', '3/4', '25%', 'abc', '', '3x', '1/', '2 1/2', '1e3', '+4', '-0', '1/0', ',5', '7,', 'y=-2', '½'];
  inmatningar.forEach(s => { const a = R.parse(s), w = W.parse(s); ok('parse lika: ' + JSON.stringify(s), (isNaN(a) && isNaN(w)) || a === w, [a, w]); });
  const facit = [{ svar: [{ v: 0.75 }] }, { svar: [{ v: 2, tol: 0.5 }, { v: -3 }], oordnad: true }, { svar: [{ v: 1 / 3 }] }, { svar: [{ v: 1e6 }] }];
  const prov = [['3/4'], ['0,75'], ['0,7'], ['-3', '2,4'], ['2', '-3'], ['1/3'], ['0,333'], ['1000000'], ['999999']];
  facit.forEach(f => prov.forEach(p => { if (p.length !== f.svar.length) return; ok('check lika ' + JSON.stringify([f, p]), R.check(f, p).ok === W.check(f, p).ok); }));

  nollstallFake();
  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('Nivåtestet: allt OK (inga facit till webbläsaren, rättning på servern, krypterad biljett, hastighetsgräns).');
})().catch(e => { console.error(e); process.exit(1); });
