// POST /api/create-lesson-checkout {paket, namn, epost, telefon, kurs, plats, tid, meddelande}
// Gäster kan boka utan konto. Är man inloggad (Bearer-JWT) sparas user_id, så bokningen syns på kontosidan.
// Skapar en rad i lesson_bookings (pending) och en Stripe Checkout-session, svarar {url}. Bokningen blir
// betald först när Stripes webhook säger det.
'use strict';
const { skicka, lasKropp, token } = require('../lib/http');
const { db } = require('../lib/db');
const { stripe } = require('../lib/betalning');
const lek = require('../lib/lektioner');
const { siteUrl } = require('../lib/site');
const takt = require('../lib/takt');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  const d = db(), s = stripe();
  if (!d || !s) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  const k = lek.kontrollera(await lasKropp(req));
  if (!k.ok) return skicka(res, 400, { fel: k.fel, falt: k.falt });
  // högst några bokningar per IP och 10 minuter, så att ingen kan fylla databasen och Stripe med påhittade bokningar
  const [max, sek] = takt.GRANSER.bokning;
  if (!(await takt.tillat(req, 'bokning', max, sek))) return skicka(res, 429, { fel: 'for-manga-forsok' });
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
    const sess = await s.checkout.sessions.create(lek.sessionsParametrar(rad, k.paket, siteUrl(req)));
    await d.uppdateraBokning(rad.id, { stripe_session_id: sess.id });
    skicka(res, 200, { url: sess.url });
  } catch (e) {
    console.error('create-lesson-checkout', e && e.message);
    skicka(res, 502, { fel: 'betalfel' });
  }
};
