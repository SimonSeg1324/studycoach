/* Återbetalningar (Stripe-händelsen charge.refunded). Bara HELA återbetalningar räknas (charge.refunded === true);
 * en delåterbetalning lämnar passet och bokningen orörda.
 *   Pass: månaderna dras av från slutdatumet (refund_premium i databasen, idempotent).
 *   Lektion: bokningen blir 'refunded' och Simon får en notis.
 * Händelsen måste vara påslagen för webhooken i Stripe Dashboard. */
'use strict';
const { db } = require('./db');

async function aterbetald(charge) {
  if (!charge || charge.refunded !== true) return { status: 200, ignorerad: 'delvis-eller-saknas' };
  const pi = typeof charge.payment_intent === 'string' ? charge.payment_intent : (charge.payment_intent && charge.payment_intent.id);
  if (!pi) return { status: 200, ignorerad: 'saknar-payment-intent' };
  const d = db();
  if (!d) return { status: 500, fel: 'ej-konfigurerad' };

  const r = await d.aterbetalaPass(pi);
  if (r && r.ok) return { status: 200, ok: true, typ: 'pass', dubblett: !!r.dubblett };

  const b = await d.bokningAterbetald(pi);
  if (!b) return { status: 200, ignorerad: 'okand-betalning' };
  if (!b.ny) return { status: 200, ok: true, typ: 'lektion', dubblett: true };
  const epost = require('./epost'), lek = require('./lektioner');
  if (process.env.RESEND_API_KEY) {
    const rad = b.rad;
    try {
      await epost.skicka(epost.agarAdress(), epost.agarNotis('återbetald bokning: ' + rad.customer_name, [['Namn', rad.customer_name], ['E-post', rad.customer_email],
        ['Paket', lek.paketText(rad.lessons_total)], ['Belopp', lek.kronor(rad.amount_sek)], ['Boknings-id', rad.id]],
        'En lektionsbokning har återbetalats i Stripe och är nu markerad som återbetald. Stryk eventuella inbokade tider.'), 'aterbetald-' + rad.id);
    } catch (e) {
      console.error('stripe-webhook: notis om återbetald bokning misslyckades', rad.id, e && e.message);
      if (!(e.status >= 400 && e.status < 500)) return { status: 500, fel: 'mejlfel' };
    }
  }
  return { status: 200, ok: true, typ: 'lektion', dubblett: false };
}

module.exports = { aterbetald };
