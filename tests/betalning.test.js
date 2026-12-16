// Kör: node tests/betalning.test.js
// Testar betalflödet (Stripe Checkout + webhook), förhandsvisningen och påminnelserna (cron + Resend).
// Stripe och Resend är låtsas: ingen riktig betalning eller mejlutskick sker.
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1';
delete process.env.VERCEL;
const { Readable } = require('stream');
const Stripe = require('stripe');
const { db, nollstallFake } = require('../lib/db');
const bet = require('../lib/betalning');
const route = n => require('../api/' + n);

let errors = 0;
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 400)); } }
function tok(sub) {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  return b({ alg: 'none' }) + '.' + b({ sub, exp: Math.floor(Date.now() / 1000) + 3600 }) + '.x';
}
function resMock() { return { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { this.body = s; } }; }
async function kor(name, req) {
  const res = resMock();
  await route(name)(req, res);
  let data = null; try { data = JSON.parse(res.body); } catch (e) {}
  return { status: res.statusCode, data };
}
const call = (name, { method = 'POST', body, token, host = 'studycoach-self.vercel.app', headers = {} } = {}) =>
  kor(name, { method, url: '/api/' + name, headers: Object.assign({ host }, token ? { authorization: 'Bearer ' + token } : {}, headers), body });

// webhook-anrop med rå ström och riktig Stripe-signatur
const HEMLIG = 'whsec_testhemlighet';
function webhook(handelse, { sig, raText } = {}) {
  const text = raText || JSON.stringify(handelse);
  const header = sig !== undefined ? sig : Stripe.webhooks.generateTestHeaderString({ payload: text, secret: HEMLIG });
  const req = Readable.from([Buffer.from(text)]);
  req.method = 'POST'; req.url = '/api/stripe-webhook'; req.headers = header ? { 'stripe-signature': header } : {};
  return kor('stripe-webhook', req);
}
let n = 0;
const betald = (uid, extra) => ({ id: 'evt_' + (++n), type: 'checkout.session.completed', data: { object: Object.assign({
  id: 'cs_test_' + n, payment_status: 'paid', customer: 'cus_123', amount_total: 14900, currency: 'sek',
  client_reference_id: uid, metadata: { produkt: 'pass-3-manader', user_id: uid } }, extra || {}) } });
const dagarTill = iso => (Date.parse(iso) - Date.now()) / 864e5;

(async () => {
  const GRATIS = tok('elev-gratis'), PREM = tok('elev-premium'), UTG = tok('elev-utgangen');
  let r;
  process.env.SUPABASE_URL = 'https://x.supabase.co'; process.env.SUPABASE_ANON_KEY = 'sb_publishable_x';
  delete process.env.STRIPE_SECRET_KEY; delete process.env.STRIPE_WEBHOOK_SECRET; bet.settStripe(null);

  // ---- konfigurering ----
  r = await call('config');
  ok('config: betalning av utan nyckel', r.data.betalning === false, r.data);
  r = await call('create-checkout', { token: GRATIS });
  ok('create-checkout: 503 utan Stripe-nyckel', r.status === 503, r);
  r = await call('stripe-webhook', { body: '{}' });
  ok('webhook: 503 utan hemlighet', r.status === 503, r);

  // ---- create-checkout med låtsas-Stripe som sparar anropet ----
  const anrop = [];
  process.env.STRIPE_SECRET_KEY = 'sk_test_x'; process.env.STRIPE_WEBHOOK_SECRET = HEMLIG;
  bet.settStripe({ checkout: { sessions: { async create(p) { anrop.push(p); return { id: 'cs_x', url: 'https://checkout.stripe.com/c/pay/cs_x' }; } } }, webhooks: Stripe.webhooks });
  r = await call('config'); ok('config: betalning på', r.data.betalning === true, r.data);
  r = await call('create-checkout', { method: 'GET', token: GRATIS }); ok('create-checkout: bara POST', r.status === 405, r);
  r = await call('create-checkout'); ok('create-checkout: 401 utan inloggning', r.status === 401, r);
  r = await call('create-checkout', { token: GRATIS });
  ok('create-checkout: url', r.status === 200 && r.data.url === 'https://checkout.stripe.com/c/pay/cs_x', r);
  const p = anrop[0];
  ok('checkout: engångsbetalning', p.mode === 'payment');
  ok('checkout: 149 kr i SEK', p.line_items[0].price_data.unit_amount === 14900 && p.line_items[0].price_data.currency === 'sek' && p.line_items[0].quantity === 1, p.line_items);
  ok('checkout: kopplad till eleven', p.client_reference_id === 'elev-gratis' && p.metadata.user_id === 'elev-gratis' && p.metadata.produkt === 'pass-3-manader', p.metadata);
  ok('checkout: ny kund skapas, e-post förifylld', p.customer_creation === 'always' && p.customer_email === 'gratis@exempel.se' && !p.customer, p);
  ok('checkout: tillbaka-adresser', p.success_url === 'https://studycoach-self.vercel.app/?betalning=klar' && p.cancel_url === 'https://studycoach-self.vercel.app/?betalning=avbruten', [p.success_url, p.cancel_url]);
  ok('checkout: ingen prenumeration', !p.subscription_data);
  db()._profiler['elev-gratis'].stripe_customer_id = 'cus_gammal';
  await call('create-checkout', { token: GRATIS });
  const p2 = anrop[1];
  ok('checkout: känd kund återanvänds (inte e-post samtidigt)', p2.customer === 'cus_gammal' && !p2.customer_email && !p2.customer_creation, p2);
  db()._profiler['elev-gratis'].stripe_customer_id = null;
  r = await call('create-checkout', { token: PREM });
  ok('create-checkout: elev med pass kan fylla på', r.status === 200, r);
  bet.settStripe({ checkout: { sessions: { async create() { throw new Error('stripe nere'); } } }, webhooks: Stripe.webhooks });
  r = await call('create-checkout', { token: GRATIS });
  ok('create-checkout: Stripe-fel -> 502 betalfel', r.status === 502 && r.data.fel === 'betalfel', r);
  bet.settStripe(null);

  // ---- webhook ----
  const g = db()._profiler['elev-gratis'];
  r = await webhook(betald('elev-gratis'), { sig: '' });
  ok('webhook: saknad signatur -> 400', r.status === 400, r);
  r = await webhook(betald('elev-gratis'), { sig: 't=1,v1=abc' });
  ok('webhook: fel signatur -> 400 och inget pass', r.status === 400 && !g.has_premium, [r, g]);
  const fel = JSON.stringify(betald('elev-gratis')), sigFel = Stripe.webhooks.generateTestHeaderString({ payload: fel, secret: 'whsec_annan' });
  r = await webhook(null, { sig: sigFel, raText: fel });
  ok('webhook: signatur med annan hemlighet -> 400', r.status === 400 && !g.has_premium, r);
  const ev1 = betald('elev-gratis');
  r = await webhook(ev1);
  ok('webhook: betald session -> 200', r.status === 200 && r.data.ok === true && r.data.dubblett === false, r);
  ok('pass efter betalning: ~3 månader', g.has_premium && dagarTill(g.premium_expires_at) > 88 && dagarTill(g.premium_expires_at) < 93, g.premium_expires_at);
  ok('kund-id sparat', g.stripe_customer_id === 'cus_123', g);
  ok('kvitto sparat', db()._betalningar[ev1.data.object.id].amount === 14900);
  const slut1 = g.premium_expires_at;
  r = await webhook(ev1);
  ok('webhook: samma händelse igen förlänger inte', r.status === 200 && r.data.dubblett === true && g.premium_expires_at === slut1, [r, g.premium_expires_at]);
  // påfyllning före utgång: de nya månaderna läggs EFTER det gamla slutdatumet
  g.renewal_reminder_sent = true;
  r = await webhook(betald('elev-gratis'));
  ok('påfyllning före utgång lägger på', Math.abs(dagarTill(g.premium_expires_at) - (dagarTill(slut1) + 91)) < 3, [slut1, g.premium_expires_at]);
  ok('påminnelseflaggan nollställs', g.renewal_reminder_sent === false);
  // utgånget pass: räknas från nu
  const u = db()._profiler['elev-utgangen'];
  await webhook(betald('elev-utgangen'));
  ok('utgånget pass: 3 månader från nu', dagarTill(u.premium_expires_at) > 88 && dagarTill(u.premium_expires_at) < 93, u.premium_expires_at);
  // ej betald, annan produkt, annan händelse, okänd elev
  const e0 = db()._profiler['elev-premium'].premium_expires_at;
  r = await webhook(betald('elev-premium', { payment_status: 'unpaid' })); ok('webhook: unpaid ignoreras', r.status === 200 && r.data.ignorerad && db()._profiler['elev-premium'].premium_expires_at === e0, r);
  r = await webhook(betald('elev-premium', { metadata: { produkt: 'nagot-annat', user_id: 'elev-premium' } })); ok('webhook: annan produkt ignoreras', r.data.ignorerad === 'annan-produkt' && db()._profiler['elev-premium'].premium_expires_at === e0, r);
  r = await webhook(Object.assign(betald('elev-premium'), { type: 'charge.refunded' })); ok('webhook: annan händelsetyp ignoreras', r.status === 200 && db()._profiler['elev-premium'].premium_expires_at === e0, r);
  r = await webhook(Object.assign(betald('elev-premium', { payment_status: 'paid' }), { type: 'checkout.session.async_payment_succeeded' })); ok('webhook: async_payment_succeeded ger pass', r.status === 200 && r.data.ok && db()._profiler['elev-premium'].premium_expires_at > e0, r);
  r = await webhook(betald('finns-inte')); ok('webhook: okänd elev -> 200 (Stripe ska inte tjata)', r.status === 200 && r.data.ignorerad === 'profil-saknas', r);
  // rå text: konstig blankning och å/ä/ö får inte ändra signaturen
  const konstig = '{ "id":"evt_x",  "type" : "checkout.session.completed", "data":{"object":{"id":"cs_åäö","payment_status":"paid","metadata":{"produkt":"pass-3-manader","user_id":"elev-gratis"},"customer":"cus_9","amount_total":14900,"currency":"sek"}}}\n';
  r = await webhook(null, { raText: konstig });
  ok('webhook: rå text med konstig blankning och åäö godkänns', r.status === 200 && r.data.ok, r);
  r = await call('stripe-webhook', { method: 'GET' }); ok('webhook: bara POST', r.status === 405, r);
  // databasfel -> 500 så att Stripe försöker igen
  const orig = db().beviljaPass; db().beviljaPass = async () => { throw new Error('db nere'); };
  r = await webhook(betald('elev-gratis')); ok('webhook: databasfel -> 500', r.status === 500, r);
  db().beviljaPass = orig;
  // lasRaText med redan tolkad kropp ska inte gå att verifiera
  const { lasRaText } = require('../lib/http');
  ok('lasRaText: Buffer', (await lasRaText({ body: Buffer.from('åäö') })) === 'åäö');
  ok('lasRaText: Web-Request', (await lasRaText({ text: async () => 'abc' })) === 'abc');
  ok('lasRaText: tolkat objekt -> null', (await lasRaText({ body: { a: 1 }, readable: false })) === null);

  // ---- förhandsvisning: aldrig facit ----
  const kat = require('../lib/innehall').katalog().kurser;
  let antalPrev = 0;
  for (const k of kat) for (const o of k.omraden) for (const m of o.moment) {
    if (m.gratis) continue;
    const q = '?kurs=' + k.id + '&omrade=' + o.id + '&moment=' + m.id;
    r = await call('preview', { method: 'GET', url: '/api/preview' + q });
    // call() använder inte url från argumentet, bygg req själv
    const res = resMock();
    await route('preview')({ method: 'GET', url: '/api/preview' + q, headers: {} }, res);
    const d = JSON.parse(res.body);
    antalPrev++;
    ok('preview ' + q + ' finns', res.statusCode === 200 && d.q, d);
    const nycklar = Object.keys(d).sort().join();
    ok('preview ' + q + ': bara tillåtna fält', /^(antal,)?format,q,svar(,val)?$/.test(nycklar.replace('antal,format', 'antal,format')) || nycklar === 'antal,format,q,svar' || nycklar === 'antal,format,q,svar,val', nycklar);
    const s = res.body;
    ok('preview ' + q + ': inga tips/lösning/facit', !/"(tips|losning|ratt|v|tol)"\s*:/.test(s), s.slice(0, 200));
    if (antalPrev >= 40) break;
  }
  const res = resMock();
  await route('preview')({ method: 'GET', url: '/api/preview?kurs=x&omrade=y&moment=z', headers: {} }, res);
  ok('preview: okänt moment 404', res.statusCode === 404);
  await route('preview')({ method: 'GET', url: '/api/preview?kurs=../x&omrade=y&moment=z', headers: {} }, res);
  ok('preview: ogiltigt id 400', res.statusCode === 400);

  // ---- cron + Resend ----
  const mejl = [];
  const riktigFetch = globalThis.fetch;
  let resendStatus = 200;
  globalThis.fetch = async (url, o) => {
    if (String(url) !== 'https://api.resend.com/emails') return riktigFetch(url, o);
    const body = JSON.parse(o.body); mejl.push({ o, body });
    if (resendStatus !== 200 && body.to[0] === 'misslyckas@exempel.se') return { ok: false, status: resendStatus, text: async () => 'fel', json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ id: 'mejl_1' }) };
  };
  const cron = (auth, extra) => kor('cron/check-renewals', { method: 'GET', url: '/api/cron/check-renewals', headers: Object.assign({ host: 'studycoach-self.vercel.app' }, auth ? { authorization: auth } : {}, extra) });
  const route0 = route; // eslint-disable-line
  delete process.env.CRON_SECRET;
  r = await cron(null); ok('cron: 503 utan CRON_SECRET', r.status === 503, r);
  process.env.CRON_SECRET = 'en-lang-slumpmassig-hemlighet-123';
  r = await cron(null); ok('cron: 401 utan header', r.status === 401, r);
  r = await cron('Bearer fel'); ok('cron: 401 med fel hemlighet', r.status === 401, r);
  r = await cron('Bearer en-lang-slumpmassig-hemlighet-123'); ok('cron: 503 utan Resend-nyckel', r.status === 503 && r.data.fel === 'resend-saknas', r);
  process.env.RESEND_API_KEY = 're_test'; delete process.env.RESEND_FROM;
  const P = db()._profiler;
  const dagIn = d => new Date(Date.now() + d * 864e5).toISOString();
  const mk = (id, email, utg, extra) => { P[id] = Object.assign({ id, email, has_premium: true, premium_source: 'stripe', premium_expires_at: utg, renewal_reminder_sent: false, current_streak: 0 }, extra); };
  mk('nara', 'nara@exempel.se', dagIn(3)); mk('imorgon', 'imorgon@exempel.se', dagIn(0.5));
  mk('langt', 'langt@exempel.se', dagIn(30)); mk('redan', 'redan@exempel.se', dagIn(2), { renewal_reminder_sent: true });
  mk('utgangen2', 'ut@exempel.se', dagIn(-1)); mk('ejpremium', 'ej@exempel.se', dagIn(2), { has_premium: false });
  mk('misslyckas', 'misslyckas@exempel.se', dagIn(4));
  mk('kodpass', 'kod@exempel.se', dagIn(3), { premium_source: 'code', unlocked_via_code: 'SIMON-TEST' });   // fick passet av Simon: ingen säljpåminnelse
  for (const id of ['elev-gratis', 'elev-premium', 'elev-utgangen']) P[id].renewal_reminder_sent = true;  // håll de andra testerna utanför
  // utan RESEND_FROM: inga påminnelser, 503 och EN varning till Simon per dygn; flaggorna lämnas orörda
  r = await cron('Bearer en-lang-slumpmassig-hemlighet-123');
  ok('cron utan RESEND_FROM: 503 resend-from-saknas', r.status === 503 && r.data.fel === 'resend-from-saknas' && r.data.kandidater === 3, r);
  ok('cron utan RESEND_FROM: bara en varning till Simon', mejl.length === 1 && mejl[0].body.to[0] === 'simon.segerstedt2@gmail.com' && /påminnelser skickas inte/.test(mejl[0].body.subject) && /^resend-from-saknas-\d{4}-\d{2}-\d{2}$/.test(mejl[0].o.headers['Idempotency-Key']), mejl.map(m => m.body.subject));
  ok('cron utan RESEND_FROM: inga flaggor satta', !P.nara.renewal_reminder_sent && !P.imorgon.renewal_reminder_sent);
  mejl.length = 0;
  process.env.RESEND_FROM = 'Studycoach <hej@exempel.se>';
  resendStatus = 500;
  r = await cron('Bearer en-lang-slumpmassig-hemlighet-123');
  ok('cron: 200 och räknar rätt', r.status === 200 && r.data.kandidater === 3 && r.data.skickade === 2 && r.data.misslyckade === 1, r);
  const till = mejl.map(m => m.body.to[0]).sort();
  ok('cron: mejl bara till rätt elever', JSON.stringify(till) === JSON.stringify(['imorgon@exempel.se', 'misslyckas@exempel.se', 'nara@exempel.se']), till);
  ok('cron: flagga satt för skickade', P.nara.renewal_reminder_sent && P.imorgon.renewal_reminder_sent);
  ok('cron: flagga kvar för misslyckad (försöker igen i morgon)', !P.misslyckas.renewal_reminder_sent);
  ok('cron: ej berörda orörda', !P.langt.renewal_reminder_sent && !P.utgangen2.renewal_reminder_sent && !P.ejpremium.renewal_reminder_sent);
  ok('cron: pass från elevkod får ingen "fyll på"-påminnelse', !P.kodpass.renewal_reminder_sent && !mejl.some(x => x.body.to[0] === 'kod@exempel.se'));
  const m = mejl.find(x => x.body.to[0] === 'nara@exempel.se');
  ok('mejl: avsändare, ämne, länk, belopp', m.body.from === 'Studycoach <hej@exempel.se>' && /går ut om 3 dagar/.test(m.body.subject) &&
    m.body.html.includes('https://studycoach-self.vercel.app/#plugga/kop') && m.body.text.includes('149 kr') && /ingen prenumeration/.test(m.body.text), m.body);
  ok('mejl: Idempotency-Key och Bearer', /^paminnelse-nara-\d{4}-\d{2}-\d{2}$/.test(m.o.headers['Idempotency-Key']) && m.o.headers.Authorization === 'Bearer re_test', m.o.headers);
  ok('mejl: ämne dagen innan', /imorgon/.test(mejl.find(x => x.body.to[0] === 'imorgon@exempel.se').body.subject));
  const antalFore = mejl.length;
  resendStatus = 200;
  r = await cron('Bearer en-lang-slumpmassig-hemlighet-123');
  ok('cron: andra körningen mejlar bara den som misslyckades', r.data.kandidater === 1 && r.data.skickade === 1 && mejl.length === antalFore + 1, r);
  r = await cron('Bearer en-lang-slumpmassig-hemlighet-123');
  ok('cron: tredje körningen gör inget', r.data.kandidater === 0 && r.data.skickade === 0 && mejl.length === antalFore + 1, r);
  // betalning efter påminnelse nollställer flaggan så att nästa pass kan få ny påminnelse
  await webhook(betald('nara'));
  ok('betalning nollställer flagga', P.nara.renewal_reminder_sent === false);

  // betalning utan profil: Simon får en notis (en gång), Stripe får 200
  mejl.length = 0;
  r = await webhook(betald('raderat-konto', { payment_intent: 'pi_raderat', customer_details: { email: 'borta@exempel.se' } }));
  ok('betalning utan profil: 200 + notis', r.status === 200 && r.data.ignorerad === 'profil-saknas' && r.data.notis === 'skickad', r);
  ok('betalning utan profil: notisen till Simon med e-post och belopp', mejl.length === 1 && mejl[0].body.to[0] === 'simon.segerstedt2@gmail.com' && /betalning utan pass/.test(mejl[0].body.subject) &&
    /borta@exempel\.se/.test(mejl[0].body.text) && /149 SEK/.test(mejl[0].body.text) && /^betalning-utan-pass-cs_test_/.test(mejl[0].o.headers['Idempotency-Key']), mejl[0] && mejl[0].body);
  resendStatus = 500; const fore = mejl.length;
  const orig2 = globalThis.fetch; globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => 'nere', json: async () => ({}) });
  r = await webhook(betald('raderat-konto2'));
  ok('betalning utan profil + Resend nere: 500 så att Stripe försöker igen', r.status === 500, r);
  globalThis.fetch = orig2; resendStatus = 200;

  // återbetalning av ett pass: månaderna dras av, en gång
  const ar = P.imorgon; const fore2 = ar.premium_expires_at;
  r = await webhook(betald('imorgon', { payment_intent: 'pi_imorgon' }));
  const efterKop = ar.premium_expires_at;
  ok('köp sparar payment_intent', Object.values(db()._betalningar).some(b => b.payment_intent === 'pi_imorgon'));
  const refund = (pi, extra) => webhook({ id: 'evt_re' + Math.random(), type: 'charge.refunded', data: { object: Object.assign({ id: 'ch_x', payment_intent: pi, refunded: true }, extra || {}) } });
  r = await refund('pi_imorgon', { refunded: false });
  ok('delåterbetalning av pass: oförändrat', r.status === 200 && ar.premium_expires_at === efterKop, r);
  r = await refund('pi_imorgon');
  ok('hel återbetalning: tillbaka till slutdatumet före köpet', r.status === 200 && r.data.typ === 'pass' && Math.abs(Date.parse(ar.premium_expires_at) - Date.parse(fore2)) < 2 * 864e5, [fore2, ar.premium_expires_at]);
  const efterRefund = ar.premium_expires_at;
  r = await refund('pi_imorgon');
  ok('återbetalning två gånger drar bara av en gång', r.data.dubblett === true && ar.premium_expires_at === efterRefund, r);
  P.ensam = { id: 'ensam', email: 'e@exempel.se', has_premium: false, premium_expires_at: null };
  await webhook(betald('ensam', { payment_intent: 'pi_ensam' }));
  await refund('pi_ensam');
  ok('återbetalt enda pass: inget aktivt pass kvar', P.ensam.has_premium === false, P.ensam);
  globalThis.fetch = riktigFetch;

  // /api/status: bara ja/nej, inga värden
  r = await call('status', { method: 'GET' });
  ok('status: visar inställningar utan hemligheter', r.status === 200 && r.data.mejl_till_kunder === true && r.data.webhook === true && !JSON.stringify(r.data).includes('re_test') && !JSON.stringify(r.data).includes('whsec'), r.data);

  // pass.js-regler som banderollen bygger på
  const { dagarKvar } = require('../lib/epost');
  ok('dagarKvar rundar upp', dagarKvar(new Date(Date.now() + 2.2 * 864e5).toISOString()) === 3);
  nollstallFake();
  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('Betalningstestet: allt OK (checkout, webhook med signatur, dubbletter, förhandsvisning utan facit, cron + Resend).');
})().catch(e => { console.error(e); process.exit(1); });
