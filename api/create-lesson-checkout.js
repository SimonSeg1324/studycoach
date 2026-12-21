// POST /api/create-lesson-checkout {paket, namn, epost, telefon, kurs, plats, tid, meddelande}
// Gäster kan boka utan konto. Är man inloggad (Bearer-JWT) sparas user_id, så bokningen syns på kontosidan.
// Skapar en rad i lesson_bookings (pending) och en Stripe Checkout-session, svarar {url}. Bokningen blir
// betald först när Stripes webhook säger det.
'use strict';
const { skicka, lasKropp, token } = require('../lib/http');
const { db } = require('../lib/db');
const { stripe, skapaSession } = require('../lib/betalning');
const lek = require('../lib/lektioner');
const { siteUrl } = require('../lib/site');
const installningar = require('../lib/installningar');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  // Lektionsförsäljningen är avstängd (lib/installningar.js): ingen bokning sparas och ingen Stripe-session skapas.
  if (!installningar.lektionerPa()) return skicka(res, 403, { fel: 'inte-tillgangligt' });
  const d = db(), s = stripe();
  if (!d || !s) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  const k = lek.kontrollera(await lasKropp(req));
  if (!k.ok) return skicka(res, 400, { fel: k.fel, falt: k.falt });
  let rad;
  try {
    let userId = null;
    const t = token(req);
    if (t) { const a = await d.anvandare(t); if (a) userId = a.id; }   // ogiltig token = boka som gäst
    rad = await d.skapaBokning(Object.assign({ user_id: userId }, k.bokning));
  } catch (e) {
    console.error('create-lesson-checkout', e && e.message);
    return skicka(res, 502, { fel: 'databasfel' });
  }
  try {
    const sess = await skapaSession('lesson', lek.sessionsParametrar(rad, k.paket, siteUrl(req)));
    await d.uppdateraBokning(rad.id, { stripe_session_id: sess.id });
    skicka(res, 200, { url: sess.url });
  } catch (e) {
    console.error('create-lesson-checkout', e && e.message);
    skicka(res, 502, { fel: 'betalfel' });
  }
};
