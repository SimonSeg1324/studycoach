// Kör: node tests/lektioner.test.js
// Testar betalda privatlektioner: formulärkontroll, priser, create-lesson-checkout (gäst och inloggad),
// webhooken för type 'lesson' (betald, dubblett, mejl till kund och Simon, mejlfel) och lesson-status.
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1';
delete process.env.VERCEL;
const { Readable } = require('stream');
const Stripe = require('stripe');
const { db, nollstallFake } = require('../lib/db');
const bet = require('../lib/betalning');
const lek = require('../lib/lektioner');
const route = n => require('../api/' + n);

let errors = 0;
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 400)); } }
function tok(sub) { const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); return b({ alg: 'none' }) + '.' + b({ sub }) + '.x'; }
function resMock() { return { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { this.body = s; } }; }
async function kor(name, req) { const res = resMock(); await route(name)(req, res); let data = null; try { data = JSON.parse(res.body); } catch (e) {} return { status: res.statusCode, data }; }
const post = (body, token) => kor('create-lesson-checkout', { method: 'POST', url: '/api/create-lesson-checkout', headers: Object.assign({ host: 'studycoach-self.vercel.app' }, token ? { authorization: 'Bearer ' + token } : {}), body });
const HEMLIG = 'whsec_lektionstest';
function webhook(ev) {
  const text = JSON.stringify(ev), req = Readable.from([Buffer.from(text)]);
  req.method = 'POST'; req.url = '/api/stripe-webhook';
  req.headers = { 'stripe-signature': Stripe.webhooks.generateTestHeaderString({ payload: text, secret: HEMLIG }) };
  return kor('stripe-webhook', req);
}
const betaldLektion = (bokning, extra) => ({ id: 'evt_' + Math.random(), type: 'checkout.session.completed', data: { object: Object.assign({
  id: bokning.stripe_session_id, payment_intent: 'pi_' + bokning.id, payment_status: 'paid', amount_total: bokning.amount_sek * 100, currency: 'sek', client_reference_id: bokning.id,
  metadata: { type: 'lesson', booking_id: bokning.id } }, extra || {}) } });
const GILTIG = { paket: 'pack_6', namn: 'Anna Andersson', epost: 'Anna@Exempel.se ', telefon: '070-123 45 67', kurs: 'Matte 2c', plats: 'digitalt',
  tid: 'Tisdagar efter 16', meddelande: 'Prov <b>vecka 3</b>' };

(async () => {
  let r;
  // ---- priser och formulär ----
  ok('tre paket', lek.paketLista().map(p => p.id + ':' + p.pris).join() === 'single:370,pack_6:2040,pack_10:3200', lek.paketLista());
  process.env.LEKTION_PRISER = 'pack_6=2100, ogiltig, single=abc';
  ok('LEKTION_PRISER skriver över', lek.hittaPaket('pack_6').pris === 2100 && lek.hittaPaket('single').pris === 370);
  delete process.env.LEKTION_PRISER;
  const k = lek.kontrollera(GILTIG);
  ok('giltigt formulär', k.ok && k.bokning.customer_email === 'anna@exempel.se' && k.bokning.amount_sek === 2040 && k.bokning.lessons_total === 6, k);
  for (const [falt, varde] of [['namn', 'A'], ['epost', 'inte-en-adress'], ['telefon', '12'], ['kurs', ''], ['plats', 'manen'], ['tid', ''], ['paket', 'gratis'], ['meddelande', 'x'.repeat(1001)]]) {
    const x = lek.kontrollera(Object.assign({}, GILTIG, { [falt]: varde }));
    ok('formulär: fel i ' + falt, !x.ok && x.falt === falt, x);
  }
  ok('formulär: robotfältet', !lek.kontrollera(Object.assign({}, GILTIG, { webbplats: 'http://spam' })).ok);
  ok('formulär: pris från klienten ignoreras', lek.kontrollera(Object.assign({}, GILTIG, { pris: 1, amount_sek: 1 })).bokning.amount_sek === 2040);

  // ---- create-lesson-checkout ----
  delete process.env.STRIPE_SECRET_KEY; bet.settStripe(null);
  r = await post(GILTIG); ok('503 utan Stripe', r.status === 503, r);
  const anrop = [];
  process.env.STRIPE_SECRET_KEY = 'sk_test_x'; process.env.STRIPE_WEBHOOK_SECRET = HEMLIG;
  let stripeFel = false;
  bet.settStripe({ checkout: { sessions: { async create(p) { if (stripeFel) throw new Error('nere'); anrop.push(p); return { id: 'cs_test_lektion' + anrop.length, url: 'https://checkout.stripe.com/x' + anrop.length }; } } }, webhooks: Stripe.webhooks });
  r = await kor('create-lesson-checkout', { method: 'GET', url: '/', headers: {} }); ok('bara POST', r.status === 405);
  r = await post(Object.assign({}, GILTIG, { telefon: 'x' })); ok('400 med fältnamn', r.status === 400 && r.data.falt === 'telefon', r);
  r = await post(GILTIG);
  ok('gäst: url', r.status === 200 && r.data.url === 'https://checkout.stripe.com/x1', r);
  const B = db()._bokningar, gast = Object.values(B)[0];
  ok('gäst: pending-rad utan user_id', gast.payment_status === 'pending' && gast.user_id === null && gast.amount_sek === 2040 && gast.stripe_session_id === 'cs_test_lektion1', gast);
  ok('gäst: meddelandet sparas oförändrat', gast.notes === 'Prov <b>vecka 3</b>');
  const p = anrop[0];
  ok('session: engångsbetalning i SEK', p.mode === 'payment' && p.line_items[0].price_data.currency === 'sek' && p.line_items[0].price_data.unit_amount === 204000, p.line_items);
  ok('session: metadata type lesson + booking_id', p.metadata.type === 'lesson' && p.metadata.booking_id === gast.id && p.client_reference_id === gast.id, p.metadata);
  ok('session: förifylld e-post', p.customer_email === 'anna@exempel.se');
  ok('session: tack-adress med session-id', p.success_url === 'https://studycoach-self.vercel.app/?lektion=klar&session_id={CHECKOUT_SESSION_ID}' && /lektion=avbruten&paket=pack_6$/.test(p.cancel_url), p);
  ok('session: inga hårdkodade betalsätt (styrs i Dashboard)', !p.payment_method_types);
  r = await post(Object.assign({}, GILTIG, { paket: 'single' }), tok('elev-premium'));
  const inl = Object.values(B).find(x => x.package_type === 'single');
  ok('inloggad: user_id sparas', r.status === 200 && inl.user_id === 'elev-premium', inl);
  r = await post(GILTIG, tok('finns-inte'));
  ok('ogiltig token: bokar som gäst', r.status === 200 && Object.values(B).filter(x => x.user_id === null).length === 2, r);
  stripeFel = true; r = await post(GILTIG); ok('Stripe-fel: 502', r.status === 502 && r.data.fel === 'betalfel', r); stripeFel = false;

  // ---- lesson-status före betalning ----
  const status = sid => kor('lesson-status', { method: 'GET', url: '/api/lesson-status?session_id=' + sid, headers: {} });
  r = await status(gast.stripe_session_id);
  ok('status: pending', r.status === 200 && r.data.status === 'pending' && r.data.fornamn === 'Anna' && r.data.paket === '6 lektioner à 60 min', r);
  ok('status: avslöjar inte kontaktuppgifter', !JSON.stringify(r.data).includes('exempel.se') && !JSON.stringify(r.data).includes('070'), r.data);
  r = await status('cs_finnsinte123'); ok('status: okänd 404', r.status === 404);
  r = await status('x'); ok('status: ogiltig 400', r.status === 400);

  // ---- webhook: lektion betald + mejl ----
  const mejl = []; const riktigFetch = globalThis.fetch; let resendSvar = 200, felTill = null;
  globalThis.fetch = async (url, o) => {
    const body = JSON.parse(o.body); mejl.push({ body, key: o.headers['Idempotency-Key'] });
    if (felTill && body.to[0] === felTill) return { ok: false, status: resendSvar, text: async () => 'fel', json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ id: 'm' }) };
  };
  delete process.env.RESEND_API_KEY;
  r = await webhook(betaldLektion(gast));
  ok('webhook utan Resend: betald ändå', r.status === 200 && B[gast.id].payment_status === 'paid' && B[gast.id].paid_at, r);
  ok('webhook utan Resend: inga mejl', mejl.length === 0 && !B[gast.id].owner_email_sent);
  process.env.RESEND_API_KEY = 're_test'; process.env.RESEND_FROM = 'Studycoach <hej@exempel.se>';
  r = await webhook(betaldLektion(gast));
  ok('samma webhook igen: skickar mejlen som saknas', r.status === 200 && mejl.length === 2 && B[gast.id].owner_email_sent && B[gast.id].customer_email_sent, [r, mejl.length]);
  const notis = mejl.find(m => m.body.to[0] === 'simon.segerstedt2@gmail.com'), kund = mejl.find(m => m.body.to[0] === 'anna@exempel.se');
  ok('notis till Simon: kontaktuppgifter, paket, tid', notis && /070-123 45 67/.test(notis.body.text) && /anna@exempel\.se/.test(notis.body.text) && /6 lektioner/.test(notis.body.text) && /Tisdagar efter 16/.test(notis.body.text) && notis.body.reply_to === 'anna@exempel.se', notis && notis.body);
  ok('kundmejl: sammanfattning och 24 timmar', kund && /6 lektioner à 60 min/.test(kund.body.text) && /2 040 kr/.test(kund.body.text) && /inom 24 timmar/.test(kund.body.text) && kund.body.reply_to === 'simon.segerstedt2@gmail.com', kund && kund.body);
  ok('mejl: HTML escapas', !kund.body.html.includes('<b>vecka 3</b>') && kund.body.html.includes('&lt;b&gt;vecka 3'), kund.body.html);
  ok('mejl: idempotensnycklar', notis.key === 'lektion-notis-' + gast.id && kund.key === 'lektion-kund-' + gast.id);
  r = await webhook(betaldLektion(gast));
  ok('tredje gången: inga fler mejl', r.status === 200 && mejl.length === 2, r);
  r = await status(gast.stripe_session_id);
  ok('status: paid + bekräftelse skickad', r.data.status === 'paid' && r.data.bekraftelse_skickad === true, r.data);

  // kundmejlet nekas av Resend (ingen verifierad domän): Simon får notisen, Stripe ska inte försöka om
  felTill = 'anna@exempel.se'; resendSvar = 403;
  const b2 = Object.values(B).find(x => x.payment_status === 'pending' && x.user_id === null);
  r = await webhook(betaldLektion(b2));
  ok('kundmejl 403: 200, notis skickad, kundflagga kvar', r.status === 200 && B[b2.id].owner_email_sent && !B[b2.id].customer_email_sent && B[b2.id].payment_status === 'paid', [r, B[b2.id]]);
  // tillfälligt fel (500) -> Stripe försöker igen, och då skickas bara det som saknas
  resendSvar = 500;
  const b3 = Object.values(B).find(x => x.user_id === 'elev-premium');
  felTill = b3.customer_email;
  const fore = mejl.length;
  r = await webhook(betaldLektion(b3));
  ok('kundmejl 500: webhook 500 så att Stripe försöker igen', r.status === 500 && B[b3.id].payment_status === 'paid' && B[b3.id].owner_email_sent, r);
  felTill = null;
  r = await webhook(betaldLektion(b3));
  ok('omförsök: bara kundmejlet skickas', r.status === 200 && mejl.length === fore + 3 && B[b3.id].customer_email_sent, [r, mejl.length - fore]);

  ok('payment_intent sparas (behövs vid återbetalning)', B[gast.id].stripe_payment_intent === 'pi_' + gast.id, B[gast.id].stripe_payment_intent);

  // ingen avsändardomän (RESEND_FROM saknas): kunden mejlas inte, Simons notis säger det överst
  delete process.env.RESEND_FROM;
  const b4 = await (async () => { await post(Object.assign({}, GILTIG, { epost: 'utan@exempel.se' })); return Object.values(B).find(x => x.customer_email === 'utan@exempel.se'); })();
  const fore4 = mejl.length;
  r = await webhook(betaldLektion(b4));
  const notis4 = mejl.slice(fore4).find(m => m.body.to[0] === 'simon.segerstedt2@gmail.com');
  ok('utan RESEND_FROM: 200, bara Simons notis', r.status === 200 && r.data.mejl === 'kund-ej-skickad' && mejl.length === fore4 + 1 && notis4, [r, mejl.length - fore4]);
  ok('utan RESEND_FROM: notisen varnar att kunden inte fått bekräftelse', notis4 && /INTE fått någon bekräftelse/.test(notis4.body.text) && /INTE fått någon bekräftelse/.test(notis4.body.html), notis4 && notis4.body.text);
  ok('utan RESEND_FROM: kundflaggan inte satt', !B[b4.id].customer_email_sent && B[b4.id].owner_email_sent);
  const epostMod = require('../lib/epost');
  let fel412 = null; try { await epostMod.skicka('kund@exempel.se', { amne: 'x', text: 'x', html: 'x' }); } catch (e) { fel412 = e; }
  ok('utan RESEND_FROM: mejl till kund stoppas med 412', fel412 && fel412.status === 412 && fel412.kod === 'avsandare-saknas', fel412 && fel412.message);
  process.env.RESEND_FROM = 'Studycoach <onboarding@resend.dev>';
  ok('Resends testadress räknas inte som egen domän', epostMod.kanMejlaKunder() === false);
  process.env.RESEND_FROM = 'Studycoach <hej@exempel.se>';

  // återbetalning (hel) av en lektion: bokningen blir refunded och Simon får en notis, en gång
  const aterbet = (pi, extra) => webhook({ id: 'evt_r' + Math.random(), type: 'charge.refunded', data: { object: Object.assign({ id: 'ch_1', payment_intent: pi, refunded: true }, extra || {}) } });
  const fore5 = mejl.length;
  r = await aterbet('pi_' + gast.id, { refunded: false });
  ok('delåterbetalning: ingenting ändras', r.status === 200 && B[gast.id].payment_status === 'paid', r);
  r = await aterbet('pi_' + gast.id);
  ok('hel återbetalning: bokningen refunded', r.status === 200 && r.data.typ === 'lektion' && B[gast.id].payment_status === 'refunded' && B[gast.id].refunded_at, r);
  ok('hel återbetalning: notis till Simon', mejl.length === fore5 + 1 && /återbetald/.test(mejl[fore5].body.subject), mejl.slice(fore5).map(m => m.body.subject));
  r = await aterbet('pi_' + gast.id);
  ok('återbetalning igen: ingen ny notis', r.status === 200 && r.data.dubblett && mejl.length === fore5 + 1, r);
  r = await aterbet('pi_okand');
  ok('okänd återbetalning ignoreras', r.status === 200 && r.data.ignorerad === 'okand-betalning', r);

  // hastighetsgräns: högst 6 bokningar per IP och 10 minuter
  db()._takt && Object.keys(db()._takt).forEach(k => delete db()._takt[k]);
  const fran = ip => kor('create-lesson-checkout', { method: 'POST', url: '/api/create-lesson-checkout', headers: { host: 'studycoach-self.vercel.app', 'x-forwarded-for': ip + ', 10.0.0.1' }, body: GILTIG });
  const svar = [];
  for (let i = 0; i < 7; i++) svar.push((await fran('203.0.113.7')).status);
  ok('bokning: 6 tillåtna, den 7:e får 429', svar.slice(0, 6).every(x => x === 200) && svar[6] === 429, svar);
  ok('bokning: annan IP påverkas inte', (await fran('198.51.100.2')).status === 200);

  // andra fall
  r = await webhook(betaldLektion(Object.values(B).find(x => x.payment_status === 'pending'), { payment_status: 'unpaid' }));
  ok('unpaid lektion ignoreras', r.status === 200 && r.data.ignorerad === 'ej-betald', r);
  r = await webhook({ id: 'evt_x', type: 'checkout.session.completed', data: { object: { id: 'cs_x', payment_status: 'paid', metadata: { type: 'lesson', booking_id: '00000000-0000-0000-0000-000000000000' } } } });
  ok('okänd bokning: 200 ignorerad', r.status === 200 && r.data.ignorerad === 'okand-bokning', r);
  r = await webhook({ id: 'evt_y', type: 'checkout.session.completed', data: { object: { id: 'cs_y', payment_status: 'paid', metadata: { type: 'tshirt' } } } });
  ok('okänd typ ignoreras', r.status === 200 && r.data.ignorerad === 'annan-produkt', r);
  // passet fungerar fortfarande, både nya (type study_pass) och gamla (bara produkt) sessioner
  for (const meta of [{ type: 'study_pass', produkt: 'pass-3-manader', user_id: 'elev-gratis' }, { produkt: 'pass-3-manader', user_id: 'elev-gratis' }]) {
    r = await webhook({ id: 'evt_p', type: 'checkout.session.completed', data: { object: { id: 'cs_pass_' + Math.random(), payment_status: 'paid', amount_total: 14900, currency: 'sek', metadata: meta } } });
    ok('pass via webhook (' + (meta.type || 'gammal') + ')', r.status === 200 && r.data.ok && db()._profiler['elev-gratis'].has_premium, r);
  }
  ok('pass-sessionen får type study_pass', bet.sessionsParametrar({ id: 'u', email: 'e@x.se' }, {}, 'https://x').metadata.type === 'study_pass');
  globalThis.fetch = riktigFetch;
  nollstallFake();
  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('Lektionstestet: allt OK (priser, formulär, checkout gäst/inloggad, webhook + mejl, status).');
})().catch(e => { console.error(e); process.exit(1); });
