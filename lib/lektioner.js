/* Betalda privatlektioner: paket och priser, kontroll av bokningsformuläret och Stripe-sessionen.
 * Priserna finns i lib/lektionspaket.json och kan skrivas över med miljövariabeln LEKTION_PRISER
 * ("single=370,pack_6=2040"). Samma priser byggs in i webbläsarens katalog (scripts/bygg-katalog.js),
 * men det är alltid serverns pris som skickas till Stripe. */
'use strict';
const KONFIG = require('./lektionspaket.json');

function paketLista() {
  const over = {};
  String(process.env.LEKTION_PRISER || '').split(',').forEach(d => {
    const m = /^\s*([a-z0-9_]+)\s*=\s*(\d{2,6})\s*$/.exec(d);
    if (m) over[m[1]] = +m[2];
  });
  return KONFIG.paket.map(p => Object.assign({}, p, over[p.id] ? { pris: over[p.id] } : {}));
}
function hittaPaket(id) { return paketLista().find(p => p.id === id) || null; }
function notisMejl() { return process.env.LEKTION_NOTIS_MEJL || KONFIG.notisMejl; }
const MINUTER = KONFIG.minuter;
const PLATSER = { digitalt: 'Digitalt (Google Meet)', goteborg: 'På plats i Göteborg' };

/* Kontrollerar formuläret. -> {ok:true, bokning} eller {ok:false, fel, falt} */
function kontrollera(b) {
  if (!b || typeof b !== 'object') return { ok: false, fel: 'ogiltig-fraga' };
  if (b.webbplats) return { ok: false, fel: 'spam' };   // dolt fält som bara robotar fyller i
  const s = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '').slice(0, max + 1);
  const paket = hittaPaket(b.paket);
  if (!paket) return { ok: false, fel: 'okant-paket', falt: 'paket' };
  const namn = s(b.namn, 120), epost = s(b.epost, 254).toLowerCase(), telefon = s(b.telefon, 40);
  const kurs = s(b.kurs, 80), tid = s(b.tid, 300), plats = PLATSER[b.plats] ? b.plats : null;
  const meddelande = typeof b.meddelande === 'string' ? b.meddelande.trim().slice(0, 1001) : '';
  if (namn.length < 2 || namn.length > 120) return { ok: false, fel: 'namn', falt: 'namn' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(epost) || epost.length > 254) return { ok: false, fel: 'epost', falt: 'epost' };
  if (!/^\+?[0-9 ()-]{7,20}$/.test(telefon)) return { ok: false, fel: 'telefon', falt: 'telefon' };
  if (kurs.length < 2 || kurs.length > 80) return { ok: false, fel: 'kurs', falt: 'kurs' };
  if (!plats) return { ok: false, fel: 'plats', falt: 'plats' };
  if (tid.length < 2 || tid.length > 300) return { ok: false, fel: 'tid', falt: 'tid' };
  if (meddelande.length > 1000) return { ok: false, fel: 'meddelande', falt: 'meddelande' };
  return { ok: true, bokning: {
    customer_name: namn, customer_email: epost, customer_phone: telefon, course_level: kurs, meeting_place: plats,
    package_type: paket.id, lessons_total: paket.antal, preferred_time: tid, notes: meddelande || null, amount_sek: paket.pris
  }, paket };
}

function paketText(antal) { return antal === 1 ? '1 lektion à ' + MINUTER + ' min' : antal + ' lektioner à ' + MINUTER + ' min'; }
function kronor(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr'; }

function sessionsParametrar(rad, paket, sajt) {
  const meta = { type: 'lesson', booking_id: rad.id };
  return {
    mode: 'payment',
    locale: 'sv',
    // betalsätt (kort, Swish, Klarna) slås på i Stripes Dashboard; Stripe visar de som passar kunden
    line_items: [{ quantity: 1, price_data: { currency: 'sek', unit_amount: rad.amount_sek * 100,
      product_data: { name: 'Privatlektion i matte – ' + paket.namn, description: paketText(paket.antal) + '. Simon återkommer inom 24 timmar om exakt tid.' } } }],
    customer_email: rad.customer_email,
    client_reference_id: rad.id,
    metadata: meta,
    payment_intent_data: { metadata: meta },
    success_url: sajt + '/?lektion=klar&session_id={CHECKOUT_SESSION_ID}',
    cancel_url: sajt + '/?lektion=avbruten&paket=' + paket.id
  };
}

module.exports = { paketLista, hittaPaket, notisMejl, kontrollera, sessionsParametrar, paketText, kronor, MINUTER, PLATSER };
