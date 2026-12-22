/* Betalningen: Stripe Checkout (engångsköp, 149 kr = 3 månaders pass) och webhooken som ger passet.
 * Passet ges ALDRIG när eleven kommer tillbaka till sidan, bara när Stripe själv meddelar (webhook med signatur). */
'use strict';
const { db } = require('./db');
const installningar = require('./installningar');

const PRODUKT = 'pass-3-manader';
const PRIS_ORE = 14900;
const VALUTA = 'sek';
const MANADER = 3;

let stripeKlient = null;
// Testerna kan sätta en egen klient (injicera); annars skapas den riktiga från STRIPE_SECRET_KEY.
function stripe() {
  if (stripeKlient) return stripeKlient;
  if (process.env.STUDYCOACH_FAKE_STRIPE === '1' && !process.env.VERCEL) return stripeKlient = fakeStripe();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  const Stripe = require('stripe');
  return stripeKlient = new Stripe(key);
}
function settStripe(k) { stripeKlient = k; }

/* Den enda platsen som skapar betalningar hos Stripe. Spärren kontrolleras här också, inte bara i API-routerna,
 * så att en ny eller ändrad route aldrig kan ta sig förbi den. */
async function skapaSession(typ, parametrar) {
  const pa = typ === 'study_pass' ? installningar.passkopPa() : typ === 'lesson' ? installningar.lektionerPa() : false;
  if (!pa) throw new Error('betalningar är avstängda');
  return stripe().checkout.sessions.create(parametrar);
}

// Låtsas-Stripe för lokal utveckling: "betalningssidan" är direkt tillbaka-sidan, och passet ges av /api/stripe-webhook-anropet nedan.
function fakeStripe() {
  return { checkout: { sessions: { async create(p) {
    const id = 'cs_fake_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    await hanteraHandelse({ type: 'checkout.session.completed', data: { object: { id, payment_status: 'paid', metadata: p.metadata,
      client_reference_id: p.client_reference_id, customer: 'cus_fake', amount_total: PRIS_ORE, currency: VALUTA } } });
    return { id, url: p.success_url.replace('{CHECKOUT_SESSION_ID}', id) };
  } } }, webhooks: require('stripe').webhooks };
}

/* Allt som Stripe får veta om köpet. Prisraden skapas på plats (price_data), så inget behöver läggas upp i Stripe i förväg. */
function sessionsParametrar(anv, profil, sajt) {
  const p = {
    mode: 'payment',
    locale: 'sv',
    line_items: [{ quantity: 1, price_data: { currency: VALUTA, unit_amount: PRIS_ORE,
      product_data: { name: 'Studycoach – 3 månaders full tillgång', description: 'Engångsbetalning. Ingen prenumeration.' } } }],
    client_reference_id: anv.id,
    metadata: { type: 'study_pass', produkt: PRODUKT, user_id: anv.id },
    payment_intent_data: { metadata: { type: 'study_pass', produkt: PRODUKT, user_id: anv.id } },
    success_url: sajt + '/?betalning=klar',
    cancel_url: sajt + '/?betalning=avbruten'
  };
  // customer och customer_email kan inte kombineras: har eleven köpt förut återanvänds Stripe-kunden.
  if (profil && profil.stripe_customer_id) p.customer = profil.stripe_customer_id;
  else { p.customer_email = anv.email || undefined; p.customer_creation = 'always'; }
  return p;
}

async function skapaCheckout(anv, profil, sajt) {
  if (!stripe()) return null;
  const sess = await skapaSession('study_pass', sessionsParametrar(anv, profil, sajt));
  return sess.url;
}

/* Tar emot en verifierad Stripe-händelse. -> {status, ...} som routen svarar med.
 * 2xx = Stripe slutar försöka. 5xx = Stripe försöker igen (databasfel, tillfälligt mejlfel).
 * metadata.type avgör vilken produkt betalningen gäller: 'study_pass' (3-månaderspasset) eller 'lesson' (privatlektion). */
const BETALDA = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
async function hanteraHandelse(ev) {
  if (!ev || BETALDA.indexOf(ev.type) === -1) return { status: 200, ignorerad: true };
  // Ett testköp får aldrig ge en riktig elev ett pass. Riktiga betalningar (livemode) tas alltid emot, även när nya köp är stängda.
  if (ev.livemode !== true && installningar.produktionsdata()) return { status: 200, ignorerad: 'testhandelse' };
  const s = ev.data && ev.data.object;
  if (!s || s.payment_status !== 'paid') return { status: 200, ignorerad: 'ej-betald' };   // t.ex. bankbetalning som ännu inte gått igenom
  const meta = s.metadata || {};
  // sessioner från före typ-fältet har bara produkt = 'pass-3-manader'
  const typ = meta.type || (meta.produkt === PRODUKT ? 'study_pass' : null);
  if (typ === 'study_pass' && meta.produkt === PRODUKT) return passBetalt(s, meta);
  if (typ === 'lesson') return require('./lektionsbetalning').lektionBetald(s, meta);
  return { status: 200, ignorerad: 'annan-produkt' };
}

async function passBetalt(s, meta) {
  const uid = meta.user_id || s.client_reference_id;
  if (!uid) { console.error('stripe-webhook: sessionen saknar user_id', s.id); return { status: 200, ignorerad: 'saknar-elev' }; }
  const d = db();
  if (!d) return { status: 500, fel: 'ej-konfigurerad' };
  const kund = typeof s.customer === 'string' ? s.customer : (s.customer && s.customer.id) || null;
  const r = await d.beviljaPass(uid, s.id, kund, s.amount_total == null ? PRIS_ORE : s.amount_total, s.currency || VALUTA, MANADER);
  if (!r || !r.ok) { console.error('stripe-webhook: kunde inte ge pass', s.id, r); return { status: 200, ignorerad: (r && r.fel) || 'okant-fel' }; }
  return { status: 200, ok: true, dubblett: !!r.dubblett };
}

module.exports = { PRODUKT, PRIS_ORE, VALUTA, MANADER, stripe, settStripe, skapaSession, sessionsParametrar, skapaCheckout, hanteraHandelse };
