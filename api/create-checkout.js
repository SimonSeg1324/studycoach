// POST /api/create-checkout  (Authorization: Bearer <token>)
// Skapar en Stripe Checkout-session för 149 kr (3 månaders pass, engångsbetalning) och svarar med {url}
// som webbläsaren skickar eleven till. Passet ges inte här, utan av /api/stripe-webhook när betalningen gått igenom.
// Man kan fylla på även med ett pass som fortfarande gäller: de nya månaderna läggs efter slutdatumet.
'use strict';
const { skicka } = require('../lib/http');
const { inloggad } = require('../lib/auth');
const { skapaCheckout } = require('../lib/betalning');
const { passkopPa } = require('../lib/installningar');
const { siteUrl } = require('../lib/site');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  // Först av allt: är köp på? Annars rörs varken inloggningen, databasen eller Stripe.
  if (!passkopPa()) return skicka(res, 403, { fel: 'inte-tillgangligt' });
  let a;
  try { a = await inloggad(req); } catch (e) { console.error('create-checkout', e); return skicka(res, 502, { fel: 'databasfel' }); }
  if (a.fel) return skicka(res, a.status, { fel: a.fel });
  try {
    const url = await skapaCheckout(a.anvandare, a.profil, siteUrl(req));
    if (!url) return skicka(res, 503, { fel: 'ej-konfigurerad' });
    skicka(res, 200, { url });
  } catch (e) {
    console.error('create-checkout', e && e.message);
    skicka(res, 502, { fel: 'betalfel' });
  }
};
