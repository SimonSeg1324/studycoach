// POST /api/stripe-webhook – Stripe talar om att en betalning gått igenom.
// Kroppen måste läsas som rå text: signaturen (header "Stripe-Signature") räknas på exakt de byten.
// Utan giltig signatur svarar vi 400 och gör ingenting, så ingen kan låtsas vara Stripe.
// Webhooken är öppen även när nya köp är avstängda (lib/installningar.js), så att en betalning som redan är gjord inte
// tappas bort. Den behöver bara STRIPE_WEBHOOK_SECRET, inte någon API-nyckel. Hur råkroppen läses på Vercel: lib/http.js.
'use strict';
const { skicka, lasRaText } = require('../lib/http');
const { webhooks } = require('stripe');
const { hanteraHandelse } = require('../lib/betalning');

async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  const hemlig = process.env.STRIPE_WEBHOOK_SECRET;
  if (!hemlig) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  const rå = await lasRaText(req);
  const sig = req.headers && req.headers['stripe-signature'];
  if (rå == null || !sig) return skicka(res, 400, { fel: 'ogiltig-signatur' });
  let ev;
  try { ev = webhooks.constructEvent(rå, sig, hemlig); } catch (e) { return skicka(res, 400, { fel: 'ogiltig-signatur' }); }
  try {
    const r = await hanteraHandelse(ev);
    const { status, ...resten } = r;
    skicka(res, status, resten);
  } catch (e) {
    console.error('stripe-webhook', ev.id, e && e.message);
    skicka(res, 500, { fel: 'databasfel' });   // Stripe försöker igen senare
  }
}

module.exports = handler;
