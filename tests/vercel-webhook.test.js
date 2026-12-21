// Kör: node tests/vercel-webhook.test.js
// Kör Stripe-webhooken bakom en trogen kopia av Vercels Node-"helpers" (från @vercel/node, dev-server.mjs:
// addHelpers/readBody/restoreBody/getBodyParser). Vercel läser och tolkar kroppen INNAN funktionen körs, och
// `config.api.bodyParser = false` gäller bara Next.js. Den första versionen av webhooken rörde req.body och
// svarade därför 400 på varje riktig betalning på Vercel. Det här testet ska fånga det om det händer igen.
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1';
delete process.env.VERCEL;
process.env.STRIPE_SECRET_KEY = 'sk_test_x';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_vercel_test';
const http = require('http');
const { PassThrough } = require('stream');
const Stripe = require('stripe');
const { db, nollstallFake } = require('../lib/db');
const bet = require('../lib/betalning');
const handler = require('../api/stripe-webhook');

let errors = 0;
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 300)); } }

// ---- kopia av Vercels helpers (samma steg och ordning) ----
async function serializeBody(req) { const c = []; for await (const x of req) c.push(x); return Buffer.concat(c); }
function restoreBody(req, body) {
  const replicateBody = new PassThrough();
  const on = replicateBody.on.bind(replicateBody), originalOn = req.on.bind(req);
  req.read = replicateBody.read.bind(replicateBody);
  req.on = req.addListener = (name, cb) => (name === 'data' || name === 'end' ? on(name, cb) : originalOn(name, cb));
  replicateBody.write(body);
  replicateBody.end();
}
function getBodyParser(body, contentType) {
  return function parseBody() {
    const type = String(contentType || 'text/plain').split(';')[0].trim();
    if (type === 'application/json') { const s = body.toString(); return s ? JSON.parse(s) : {}; }
    if (type === 'application/octet-stream') return body;
    if (type === 'text/plain') return body.toString();
    return undefined;
  };
}
function setLazyProp(req, prop, getter) {
  const opts = { configurable: true, enumerable: true };
  Object.defineProperty(req, prop, Object.assign({}, opts, { get: () => { const value = getter(); Object.defineProperty(req, prop, Object.assign({}, opts, { value })); return value; } }));
}
async function addHelpers(req) {
  const contentType = req.headers['content-type'];
  const body = contentType === undefined ? Buffer.from('') : await serializeBody(req);
  if (contentType !== undefined) restoreBody(req, body);
  setLazyProp(req, 'body', getBodyParser(body, contentType));
}

function server(medHelpers) {
  return new Promise(resolve => {
    const s = http.createServer(async (req, res) => {
      if (medHelpers) await addHelpers(req);
      await handler(req, res);
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}
async function skicka(s, text, sig) {
  const r = await fetch('http://127.0.0.1:' + s.address().port + '/api/stripe-webhook', {
    method: 'POST', headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, sig ? { 'stripe-signature': sig } : {}), body: text });
  return { status: r.status, data: await r.json() };
}
const handelse = (id, uid) => JSON.stringify({ id: 'evt_' + id, type: 'checkout.session.completed', data: { object: {
  id: 'cs_vercel_' + id, payment_status: 'paid', customer: 'cus_v', amount_total: 14900, currency: 'sek',
  client_reference_id: uid, metadata: { type: 'study_pass', produkt: 'pass-3-manader', user_id: uid } } } });
const signera = text => Stripe.webhooks.generateTestHeaderString({ payload: text, secret: process.env.STRIPE_WEBHOOK_SECRET });

(async () => {
  bet.settStripe(null);
  for (const medHelpers of [true, false]) {
    const namn = medHelpers ? 'med Vercels helpers' : 'utan helpers (NODEJS_HELPERS=0)';
    nollstallFake();
    const s = await server(medHelpers);
    const text = handelse(medHelpers ? 1 : 2, 'elev-gratis');
    let r = await skicka(s, text, signera(text));
    ok(namn + ': korrekt signerad betalning -> 200', r.status === 200 && r.data.ok === true, r);
    ok(namn + ': eleven fick passet', db()._profiler['elev-gratis'].has_premium === true);
    r = await skicka(s, text, signera(text));
    ok(namn + ': samma händelse igen -> dubblett', r.status === 200 && r.data.dubblett === true, r);
    const annan = handelse(9, 'elev-utgangen');
    r = await skicka(s, annan, 't=1,v1=abc');
    ok(namn + ': fel signatur -> 400', r.status === 400, r);
    r = await skicka(s, annan, null);
    ok(namn + ': ingen signatur -> 400', r.status === 400, r);
    // blanksteg och åäö: signaturen räknas på exakt de byte som Stripe skickade
    const konstig = '{ "id":"evt_k", "type":"checkout.session.completed",  "data":{"object":{"id":"cs_åäö_' + medHelpers + '","payment_status":"paid","metadata":{"type":"study_pass","produkt":"pass-3-manader","user_id":"elev-utgangen"},"customer":"cus_9","amount_total":14900,"currency":"sek"}}}\n';
    r = await skicka(s, konstig, signera(konstig));
    ok(namn + ': rå kropp med konstig blankning och åäö -> 200', r.status === 200 && r.data.ok, r);
    s.close();
  }
  nollstallFake();
  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('Vercel-webhooktestet: allt OK (signerad betalning godkänns både med och utan Vercels helpers).');
})().catch(e => { console.error(e); process.exit(1); });
