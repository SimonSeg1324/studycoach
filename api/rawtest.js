// TILLFÄLLIG testroute: kontrollerar att Vercel ger oss råkroppen oförändrad (tas bort direkt efter testet).
'use strict';
const Stripe = require('stripe');
const { lasRaText } = require('../lib/http');
async function handler(req, res) {
  const raw = await lasRaText(req);
  let ok = false, fel = null;
  try { Stripe.webhooks.constructEvent(raw, req.headers['stripe-signature'], 'whsec_rawtest_hemlighet'); ok = true; } catch (e) { fel = String(e.message).slice(0, 120); }
  res.statusCode = 200; res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ok, fel, langd: raw == null ? null : Buffer.byteLength(raw), typ: typeof req.body, har_text: typeof req.text }));
}
module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
