/* Betalningen: Stripe Checkout (engångsköp, 149 kr = 3 månaders pass) och webhooken som ger passet.
 * Passet ges ALDRIG när eleven kommer tillbaka till sidan, bara när Stripe själv meddelar (webhook med signatur). */
'use strict';
const { db } = require('./db');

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
function arKonfigurerad() { return !!process.env.STRIPE_SECRET_KEY || (process.env.STUDYCOACH_FAKE_STRIPE === '1' && !process.env.VERCEL); }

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
  const s = stripe();
  if (!s) return null;
  const sess = await s.checkout.sessions.create(sessionsParametrar(anv, profil, sajt));
  return sess.url;
}

/* Tar emot en verifierad Stripe-händelse. -> {status, ...} som routen svarar med.
 * 2xx = Stripe slutar försöka. 5xx = Stripe försöker igen (databasfel, tillfälligt mejlfel).
 * metadata.type avgör vilken produkt betalningen gäller: 'study_pass' (3-månaderspasset) eller 'lesson' (privatlektion). */
const BETALDA = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
async function hanteraHandelse(ev) {
  if (ev && ev.type === 'charge.refunded') return require('./aterbetalning').aterbetald(ev.data && ev.data.object);
  if (!ev || BETALDA.indexOf(ev.type) === -1) return { status: 200, ignorerad: true };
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
  const r = await d.beviljaPass(uid, s.id, kund, s.amount_total == null ? PRIS_ORE : s.amount_total, s.currency || VALUTA, MANADER, idAv(s.payment_intent));
  if (!r || !r.ok) {
    // Pengarna är dragna men passet gick inte att ge (t.ex. kontot raderat). En människa måste titta: mejla Simon.
    console.error('stripe-webhook: kunde inte ge pass', s.id, r);
    return betaltUtanPass(s, uid, (r && r.fel) || 'okant-fel');
  }
  return { status: 200, ok: true, dubblett: !!r.dubblett };
}

function idAv(x) { return typeof x === 'string' ? x : (x && x.id) || null; }

// Notis till Simon när någon har betalat men inte fick något pass. 5xx från Resend -> Stripe försöker igen (samma
// Idempotency-Key, så mejlet kommer bara en gång). Utan Resend-nyckel finns bara loggraden kvar.
async function betaltUtanPass(s, uid, fel) {
  const epost = require('./epost');
  if (!process.env.RESEND_API_KEY) { console.error('stripe-webhook: RESEND_API_KEY saknas, ingen notis om betalning utan pass', s.id); return { status: 200, ignorerad: fel, notis: 'ej-konfigurerad' }; }
  const kr = s.amount_total == null ? '' : (s.amount_total / 100) + ' ' + String(s.currency || VALUTA).toUpperCase();
  const mejl = epost.agarNotis('betalning utan pass (' + fel + ')', [['Stripe-session', s.id], ['Betalning', idAv(s.payment_intent) || '–'],
    ['Belopp', kr || '–'], ['Elevens id', uid], ['Kundens e-post', (s.customer_details && s.customer_details.email) || s.customer_email || '–'], ['Fel', fel]],
    'Någon har betalat för ett 3-månaderspass men fick inget pass, eftersom elevens konto inte hittades. Ge passet för hand eller återbetala i Stripe.');
  try {
    await epost.skicka(epost.agarAdress(), mejl, 'betalning-utan-pass-' + s.id);
  } catch (e) {
    console.error('stripe-webhook: notisen om betalning utan pass misslyckades', s.id, e && e.message);
    if (!(e.status >= 400 && e.status < 500)) return { status: 500, fel: 'mejlfel' };
  }
  return { status: 200, ignorerad: fel, notis: 'skickad' };
}

module.exports = { idAv, PRODUKT, PRIS_ORE, VALUTA, MANADER, stripe, settStripe, arKonfigurerad, sessionsParametrar, skapaCheckout, hanteraHandelse };
