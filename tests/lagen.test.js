// Kör: node tests/lagen.test.js
// Plattformens lägen (lib/installningar.js): gratisläget öppnar alla studiefunktioner, inget går att köpa eller boka när
// det är avstängt, och premiumsystemet är orört när gratisläget stängs av igen. Inga riktiga köp, mejl eller databaser.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Readable } = require('stream');
const { execFileSync } = require('child_process');
const Stripe = require('stripe');
const ROT = path.join(__dirname, '..');
const inst = require('../lib/installningar');
const { db, nollstallFake } = require('../lib/db');
const bet = require('../lib/betalning');
const katalog = require('../lib/innehall').katalog().kurser;

let errors = 0;
function ok(namn, villkor, extra) { if (!villkor) { errors++; console.log('FEL', namn, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 400)); } }
function tok(sub) { const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); return b({ alg: 'none' }) + '.' + b({ sub }) + '.x'; }
async function kor(route, req) {
  const res = { statusCode: 200, h: {}, setHeader(k, v) { this.h[k.toLowerCase()] = v; }, end(s) { this.body = s; } };
  await require('../api/' + route)(req, res);
  return { status: res.statusCode, data: JSON.parse(res.body), h: res.h };
}
const call = (route, { method = 'POST', body = {}, token, url, headers } = {}) =>
  kor(route, { method, url: url || '/api/' + route, headers: Object.assign({ host: 'x.se' }, token ? { authorization: 'Bearer ' + token } : {}, headers), body });

const NYCKLAR = ['GRATISLAGE', 'BETALNINGAR_PA', 'LEKTIONER_PA', 'STRIPE_LAGE', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STUDYCOACH_FAKE_STRIPE', 'VERCEL', 'VERCEL_ENV', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'];
function lage(env) { NYCKLAR.forEach(k => delete process.env[k]); Object.assign(process.env, { STUDYCOACH_FAKE_DB: '1' }, env); }
const TEST = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_lagen' };
const A = Object.assign({ GRATISLAGE: 'true', BETALNINGAR_PA: 'false', LEKTIONER_PA: 'false' }, TEST);
const B = Object.assign({ GRATISLAGE: 'false', BETALNINGAR_PA: 'true', LEKTIONER_PA: 'false' }, TEST);
const C = Object.assign({}, B, { LEKTIONER_PA: 'true' });
const LEKTION = { paket: 'single', namn: 'Test Testsson', epost: 'test@exempel.se', telefon: '070-000 00 00', kurs: 'Matte 1c', plats: 'digitalt', tid: 'måndag' };

(async () => {
  /* ---------- tolkning av värdena ---------- */
  for (const [v, vantat] of [['true', true], ['false', false], [' TRUE ', true], ['False', false]]) {
    for (const n of Object.keys(inst.STANDARD)) ok('lasBool ' + n + '=' + v, inst.lasBool(n, { [n]: v }) === vantat);
  }
  for (const v of [undefined, null, '', ' ', '1', '0', 'ja', 'nej', 'on', 'ture', '"true"', "'false'", 'true;', 'null'])
    for (const n of Object.keys(inst.STANDARD)) ok('ogiltigt värde ger standard: ' + n + '=' + v, inst.lasBool(n, { [n]: v }) === inst.STANDARD[n]);
  ok('standard utan variabler = läge A', JSON.stringify(inst.publika({})) === '{"gratislage":true,"betalning":false,"lektioner":false}', inst.publika({}));

  /* ---------- spärren ---------- */
  const PROD = { VERCEL: '1', VERCEL_ENV: 'production', SUPABASE_URL: 'https://x.supabase.co' };
  const LIVE = Object.assign({ BETALNINGAR_PA: 'true', GRATISLAGE: 'false', STRIPE_LAGE: 'live', STRIPE_SECRET_KEY: 'sk_live_x', STRIPE_WEBHOOK_SECRET: 'w' }, PROD);
  const sparr = (env, vantat, namn) => ok('spärr: ' + namn, inst.betalningsSparr(env) === vantat, inst.betalningsSparr(env));
  sparr(Object.assign({}, PROD, { STRIPE_SECRET_KEY: 'sk_live_x', STRIPE_WEBHOOK_SECRET: 'w' }), 'avstangt', 'bara en livenyckel räcker inte');
  sparr(Object.assign({}, PROD, { STRIPE_SECRET_KEY: 'sk_live_x', STRIPE_WEBHOOK_SECRET: 'w', STRIPE_LAGE: 'live', BETALNINGAR_PA: 'ja' }), 'avstangt', 'felstavat värde');
  sparr(LIVE, null, 'medveten livekonfiguration i produktion');
  sparr(Object.assign({}, LIVE, { STRIPE_LAGE: undefined }), 'testlage-mot-riktiga-elever', 'STRIPE_LAGE saknas i produktion');
  sparr(Object.assign({}, LIVE, { STRIPE_LAGE: 'skarpt' }), 'ogiltigt-stripe-lage', 'okänt STRIPE_LAGE');
  sparr(Object.assign({}, LIVE, { STRIPE_SECRET_KEY: 'sk_test_x' }), 'fel-nyckeltyp', 'testnyckel i liveläge');
  sparr(Object.assign({}, LIVE, { STRIPE_SECRET_KEY: '' }), 'nyckel-saknas', 'nyckel saknas');
  sparr(Object.assign({}, LIVE, { STRIPE_WEBHOOK_SECRET: '' }), 'webhook-saknas', 'webhookens hemlighet saknas');
  sparr(Object.assign({}, LIVE, { VERCEL_ENV: 'preview' }), 'live-utanfor-produktion', 'live i preview');
  sparr(Object.assign({}, LIVE, { STRIPE_LAGE: 'test', STRIPE_SECRET_KEY: 'sk_test_x' }), 'testlage-mot-riktiga-elever', 'testläge i produktion');
  sparr({ BETALNINGAR_PA: 'true', VERCEL: '1', VERCEL_ENV: 'preview', SUPABASE_URL: 'https://' + inst.PRODUKTIONSPROJEKT + '.supabase.co', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'w' }, 'testlage-mot-riktiga-elever', 'preview mot produktionsdatabasen');
  sparr({ BETALNINGAR_PA: 'true', VERCEL: '1', VERCEL_ENV: 'preview', SUPABASE_URL: 'https://testprojekt.supabase.co', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'w' }, null, 'läge D: preview med egen databas');
  sparr({ BETALNINGAR_PA: 'true', VERCEL: '1', VERCEL_ENV: 'preview', SUPABASE_URL: 'https://t.supabase.co', STUDYCOACH_FAKE_STRIPE: '1' }, 'nyckel-saknas', 'låtsas-Stripe går inte att slå på på Vercel');
  // kombinationer
  const komb = (g, b, l) => { const p = inst.publika(Object.assign({}, TEST, { STUDYCOACH_FAKE_DB: '1', GRATISLAGE: g, BETALNINGAR_PA: b, LEKTIONER_PA: l })); return [p.gratislage, p.betalning, p.lektioner].map(Number).join(''); };
  ok('alla åtta kombinationer', [['true', 'false', 'false', '100'], ['true', 'false', 'true', '100'], ['true', 'true', 'false', '100'], ['true', 'true', 'true', '101'],
    ['false', 'false', 'false', '000'], ['false', 'false', 'true', '000'], ['false', 'true', 'false', '010'], ['false', 'true', 'true', '011']].every(x => komb(x[0], x[1], x[2]) === x[3]));

  /* ---------- läge A: varje försök att betala stoppas innan Stripe rörs ---------- */
  let stripeAnrop = 0; const externa = []; const riktigFetch = globalThis.fetch;
  bet.settStripe({ checkout: { sessions: { async create() { stripeAnrop++; return { id: 'cs_x', url: 'https://checkout.stripe.com/x' }; } } } });
  globalThis.fetch = async u => { externa.push(String(u)); return { ok: true, status: 200, json: async () => ({}), text: async () => '' }; };
  const ELEVER = { gratis: 'elev-gratis', premium: 'elev-premium', utgangen: 'elev-utgangen', kod: 'elev-kod', ny: 'elev-ny' };
  const nyaProfiler = () => {
    nollstallFake();
    const P = db()._profiler, om = d => new Date(Date.now() + d * 864e5).toISOString();
    P['elev-kod'] = { id: 'elev-kod', email: 'kod@exempel.se', has_premium: true, premium_expires_at: om(3), current_streak: 4, last_active_date: null, unlocked_via_code: 'SIMON-TEST', renewal_reminder_sent: false };
    P['elev-ny'] = { id: 'elev-ny', email: 'ny@exempel.se', has_premium: false, premium_expires_at: null, current_streak: 0, last_active_date: null, unlocked_via_code: null };
    db()._framsteg['elev-kod|ak9|algebra/monster|E'] = 7;
  };
  const sparrade = [['A', A], ['A utan variabler men med nycklar', TEST], ['A med ogiltiga värden', Object.assign({}, TEST, { GRATISLAGE: 'ja', BETALNINGAR_PA: 'ja', LEKTIONER_PA: '1' })],
    ['A i produktion med livenyckel', Object.assign({}, A, PROD, { STRIPE_LAGE: 'live', STRIPE_SECRET_KEY: 'sk_live_x' })], ['A helt utan Stripe', { GRATISLAGE: 'true' }],
    ['gratis men betalningar på', Object.assign({}, A, { BETALNINGAR_PA: 'true' })]];
  for (const [namn, env] of sparrade) {
    lage({}); nyaProfiler(); const d0 = db(); lage(env);   // på Vercel går låtsasdatabasen inte att nå
    const fore = JSON.stringify([d0._betalningar, d0._bokningar]);
    for (const t of [undefined, 'skräp'].concat(Object.values(ELEVER).map(tok))) {
      for (const [route, body] of [['create-checkout', {}], ['create-checkout', { betalning: true, GRATISLAGE: false, PASSKOP_PA: true }], ['create-lesson-checkout', LEKTION]]) {
        const r = await call(route, { token: t, body, url: '/api/' + route + '?betalning=true&BETALNINGAR_PA=true' });
        ok(namn + ': ' + route + ' -> 403 utan adress', r.status === 403 && r.data.fel === 'inte-tillgangligt' && !r.data.url && !/stripe/i.test(JSON.stringify(r.data)), r);
      }
    }
    for (const m of ['GET', 'PUT', 'DELETE', 'OPTIONS']) ok(namn + ': ' + m + ' nekas', (await call('create-checkout', { method: m })).status === 405);
    ok(namn + ': inget sparat', JSON.stringify([d0._betalningar, d0._bokningar]) === fore);
    const c = await call('config', { method: 'GET' });
    ok(namn + ': config', c.data.betalning === false && c.data.gratislage === true && c.data.lektioner === false && !/sk_|whsec|Stripe/i.test(JSON.stringify(c.data)), c.data);
    for (const typ of ['study_pass', 'lesson', 'annat', undefined]) ok(namn + ': skapaSession vägrar ' + typ, await bet.skapaSession(typ, {}).then(() => false, () => true));
  }
  ok('läge A: noll anrop till Stripe, noll externa anrop', stripeAnrop === 0 && externa.length === 0, { stripeAnrop, externa });

  /* ---------- läge A: allt studieinnehåll är öppet för alla ---------- */
  lage(A); nyaProfiler();
  const profilerFore = JSON.parse(JSON.stringify(db()._profiler));
  let antal = 0;
  for (const k of katalog) for (const o of k.omraden) for (const m of o.moment) for (const niva of m.nivaer ? ['E', 'C', 'A'] : ['E']) {
    const r = await call('generate-task', { body: { kurs: k.id, omrade: o.id, moment: m.id, niva } }); antal++;
    ok('öppet utan konto: ' + k.id + '/' + o.id + '/' + m.id + ' ' + niva, r.status === 200 && r.data.uppgift && r.data.uppgift.q && r.data.uppgift.losning, r);
  }
  ok('alla 8 kurser och 97 moment provade', katalog.length === 8 && antal >= 97, antal);
  for (const k of katalog) ok('nivåtest ' + k.id, (await call('diagnostic', { method: 'GET', url: '/api/diagnostic?kurs=' + k.id })).status === 200);
  const LAST = { kurs: 'ak9', omrade: 'funktioner', moment: 'funktionsvarden', niva: 'A' };
  ok('trasig inloggning stoppar inte övningen', (await call('generate-task', { body: LAST, token: 'skräp' })).status === 200);
  for (const [typ, id] of Object.entries(ELEVER)) {
    ok(typ + ': uppgift', (await call('generate-task', { body: LAST, token: tok(id) })).status === 200);
    let r = await call('record-progress', { body: LAST, token: tok(id) });
    ok(typ + ': framsteg sparas', r.status === 200 && r.data.solved_count === 1, r);
    // user_id från klienten ignoreras: framsteg hamnar alltid på den inloggade
    r = await call('record-progress', { body: Object.assign({ user_id: 'elev-premium', p_user_id: 'elev-premium', id: 'elev-premium' }, LAST), token: tok(id) });
    ok(typ + ': kan inte skriva åt någon annan', r.status === 200 && r.data.solved_count === 2 && db()._framsteg[id + '|ak9|funktioner/funktionsvarden|A'] === 2, r);
    for (const f of ['has_premium', 'premium_expires_at', 'unlocked_via_code', 'stripe_customer_id', 'renewal_reminder_sent'])
      ok(typ + ': ' + f + ' orört', db()._profiler[id][f] === profilerFore[id][f], db()._profiler[id]);
  }
  ok('framsteg kräver fortfarande inloggning', (await call('record-progress', { body: LAST })).status === 401 && (await call('record-progress', { body: LAST, token: 'skräp' })).status === 401);
  ok('elevkoder förbrukas inte i gratisläget', (await call('redeem-code', { body: { kod: 'SIMON-TEST' }, token: tok('elev-ny') })).status === 403 && db()._koder['SIMON-TEST'].used_count === 0 && db()._inlosta.size === 0);
  ok('äldre framsteg finns kvar', db()._framsteg['elev-kod|ak9|algebra/monster|E'] === 7);
  // utan databas (t.ex. fel i Supabase-variablerna) går det fortfarande att plugga
  lage(Object.assign({}, A, { VERCEL: '1' })); delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  ok('övningarna fungerar utan databas', (await call('generate-task', { body: LAST })).status === 200);

  /* ---------- mejl: inga köpmejl i läge A ---------- */
  process.env.CRON_SECRET = 'cron-hemlighet'; process.env.RESEND_API_KEY = 're_x';
  const cron = h => call('cron/check-renewals', { method: 'GET', headers: { authorization: 'Bearer ' + h } });
  lage(A); let r = await cron('cron-hemlighet');
  ok('cron pausad, inga mejl, flaggan orörd', r.status === 200 && r.data.pausad === true && externa.length === 0 && db()._profiler['elev-kod'].renewal_reminder_sent === false, r);
  ok('cron: fel hemlighet nekas även pausad', (await cron('fel')).status === 401);
  lage(Object.assign({}, A, { GRATISLAGE: 'false' })); r = await cron('cron-hemlighet');
  ok('cron pausad när bara köpen är av', r.data.pausad === true && externa.length === 0, r);

  /* ---------- webhooken: gjorda betalningar tas emot, testköp når aldrig riktiga elever ---------- */
  let n = 0;
  const webhook = (id, live) => {
    const text = JSON.stringify({ id: 'evt_' + (++n), livemode: live, type: 'checkout.session.completed', data: { object: { id: 'cs_lage_' + n, payment_status: 'paid', customer: 'cus_1', amount_total: 14900, currency: 'sek', metadata: { type: 'study_pass', produkt: 'pass-3-manader', user_id: id } } } });
    const req = Readable.from([Buffer.from(text)]);
    Object.assign(req, { method: 'POST', url: '/', headers: { 'stripe-signature': Stripe.webhooks.generateTestHeaderString({ payload: text, secret: TEST.STRIPE_WEBHOOK_SECRET }) } });
    return kor('stripe-webhook', req);
  };
  lage(A); delete process.env.STRIPE_SECRET_KEY;
  r = await webhook('elev-ny', true);
  ok('riktig betalning registreras även när köp är av (och utan API-nyckel)', r.status === 200 && r.data.ok && db()._profiler['elev-ny'].has_premium === true, r);
  // låtsasdatabasen räknas som testdata, så produktionen simuleras genom att bara byta ut frågan om vems data det är
  const { hanteraHandelse } = bet;
  let skrivningar = 0; const dbm = db(); const org = dbm.beviljaPass; dbm.beviljaPass = async (...a) => { skrivningar++; return org.apply(dbm, a); };
  const ev = live => ({ type: 'checkout.session.completed', livemode: live, data: { object: { id: 'cs_p' + (++n), payment_status: 'paid', metadata: { type: 'study_pass', produkt: 'pass-3-manader', user_id: 'elev-gratis' } } } });
  const orgProd = inst.produktionsdata; inst.produktionsdata = () => true;
  for (const live of [false, undefined, 'true']) { const x = await hanteraHandelse(ev(live)); ok('testhändelse mot riktiga elever ignoreras', x.status === 200 && x.ignorerad === 'testhandelse' && skrivningar === 0, x); }
  ok('livehändelse mot riktiga elever ger pass', (await hanteraHandelse(ev(true))).ok === true && skrivningar === 1);
  inst.produktionsdata = orgProd; dbm.beviljaPass = org;
  ok('produktionsdata: Vercel production', inst.produktionsdata(PROD) && inst.produktionsdata(Object.assign({ STUDYCOACH_FAKE_DB: '1' }, PROD)));
  ok('produktionsdata: låtsasdatabas lokalt är testdata', !inst.produktionsdata({ STUDYCOACH_FAKE_DB: '1', SUPABASE_URL: 'https://' + inst.PRODUKTIONSPROJEKT + '.supabase.co' }));

  /* ---------- A -> B -> C -> A: premiumsystemet är som förut och inget har gått förlorat ---------- */
  nyaProfiler(); lage(A);
  await call('record-progress', { body: LAST, token: tok('elev-gratis') });
  const status = async id => (await call('generate-task', { body: LAST, token: id && tok(id) })).status;
  lage(B);
  ok('B: utloggad 401', await status() === 401);
  ok('B: gratiselev, ny elev och utgånget pass 403', await status('elev-gratis') === 403 && await status('elev-ny') === 403 && await status('elev-utgangen') === 403);
  ok('B: premium och elevkod har kvar sina pass', await status('elev-premium') === 200 && await status('elev-kod') === 200);
  ok('B: framsteg från gratisläget finns kvar', db()._framsteg['elev-gratis|ak9|funktioner/funktionsvarden|A'] === 1);
  ok('B: låst moment räknas inte utan pass', (await call('record-progress', { body: LAST, token: tok('elev-gratis') })).status === 403);
  r = await call('config', { method: 'GET' }); process.env.SUPABASE_URL = 'https://t.supabase.co';
  ok('B: config', r.data.betalning === true && r.data.gratislage === false && r.data.lektioner === false, r.data);
  r = await call('create-checkout', { token: tok('elev-gratis') });
  ok('B: pluggpasset går att köpa', r.status === 200 && r.data.url === 'https://checkout.stripe.com/x' && stripeAnrop === 1, r);
  ok('B: lektioner fortsatt stängda', (await call('create-lesson-checkout', { body: LEKTION })).status === 403 && stripeAnrop === 1);
  ok('B: elevkoder fungerar', (await call('redeem-code', { body: { kod: 'SIMON-TEST' }, token: tok('elev-utgangen') })).status === 200);
  r = await webhook('elev-gratis', false);
  ok('B: testbetalning i testmiljön öppnar rätt elev', r.data.ok && await status('elev-gratis') === 200 && await status('elev-ny') === 403, r);
  db()._profiler.gammal = { id: 'gammal', email: 'gammal@exempel.se', has_premium: true, premium_expires_at: '2026-02-01T00:00:00Z', renewal_reminder_sent: false };
  externa.length = 0; r = await cron('cron-hemlighet');
  ok('B: bara pass som går ut inom 7 dagar får mejl, inga gamla', r.data.kandidater === 1 && r.data.skickade === 1 && externa.length === 1, r);
  lage(C);
  r = await call('create-lesson-checkout', { body: LEKTION });
  ok('C: lektioner går att boka', r.status === 200 && r.data.url && Object.keys(db()._bokningar).length === 1, r);
  const sessioner = stripeAnrop;
  lage(A);
  ok('tillbaka till A: köp och bokning stängda direkt, allt öppet', (await call('create-checkout', { token: tok('elev-gratis') })).status === 403 && (await call('create-lesson-checkout', { body: LEKTION })).status === 403 && stripeAnrop === sessioner && await status() === 200);
  globalThis.fetch = riktigFetch; bet.settStripe(null);

  /* ---------- koden: ingen väg runt spärren, inget Stripe i webbläsaren ---------- */
  const filer = d => fs.readdirSync(path.join(ROT, d), { withFileTypes: true }).flatMap(f => f.isDirectory() ? filer(d + '/' + f.name) : [d + '/' + f.name]);
  const js = filer('api').concat(filer('lib')).filter(f => f.endsWith('.js'));
  const skapar = js.filter(f => /sessions\.create|paymentLinks|paymentIntents|billingPortal|subscriptions\.create|invoices\./.test(fs.readFileSync(path.join(ROT, f), 'utf8')));
  ok('bara lib/betalning.js skapar betalningar', skapar.join() === 'lib/betalning.js', skapar);
  const webb = filer('public').filter(f => /\.(js|html|css)$/.test(f) && !/vendor|katex/.test(f));
  const lankar = webb.filter(f => /(js|buy|checkout|billing)\.stripe\.com|pk_(test|live)_|serviceWorker/.test(fs.readFileSync(path.join(ROT, f), 'utf8')));
  ok('inget Stripe-skript, ingen betallänk och ingen service worker i public/', lankar.length === 0, lankar);

  /* ---------- byggfilen som webbläsaren får följer samma källa ---------- */
  const fil = path.join(ROT, 'public', 'installningar.js');
  const bygg = env => {
    const e = Object.assign({}, process.env); NYCKLAR.forEach(k => delete e[k]);
    execFileSync(process.execPath, [path.join(ROT, 'scripts', 'bygg-katalog.js')], { env: Object.assign(e, { STUDYCOACH_FAKE_DB: '1' }, env) });
    const klasser = [], w = {}; vm.runInNewContext(fs.readFileSync(fil, 'utf8'), { window: w, document: { documentElement: { classList: { add: c => klasser.push(c) } } } });
    return [w.GRATISLAGE, w.PASSKOP_PA, w.LEKTIONER_PA].map(Number).join('') + klasser.join();
  };
  try {
    ok('bygg A', bygg(A) === '100', bygg(A)); ok('bygg utan variabler', bygg({}) === '100'); ok('bygg ogiltigt', bygg({ GRATISLAGE: 'nej', BETALNINGAR_PA: 'ja', LEKTIONER_PA: 'ja' }) === '100');
    ok('bygg B', bygg(B) === '010premiumlage', bygg(B)); ok('bygg C', bygg(C) === '011premiumlage,lektioner-pa', bygg(C));
    const google = env => { bygg(env); return /GOOGLE_PA = true/.test(fs.readFileSync(fil, 'utf8')); };
    ok('Google-knappen är dold utan variabel och vid felstavning', !google({}) && !google({ GOOGLE_INLOGGNING: 'ja' }) && google({ GOOGLE_INLOGGNING: 'true' }));
  } finally { bygg({}); }   // lämna läge A efter testet

  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('Lägestestet: allt OK (' + antal + ' moment/nivåer öppna utan konto, köp och bokning spärrade, premium orört, byte A-B-C-A).');
})().catch(e => { console.error(e); process.exit(1); });
