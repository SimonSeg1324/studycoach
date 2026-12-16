/* Webhook-delen för privatlektioner: bokningen blir betald och två mejl skickas (kund + Simon).
 * Varje mejl har en egen flagga i databasen. Kommer samma webhook igen skickas bara det mejl som saknas. */
'use strict';
const { db } = require('./db');
const lek = require('./lektioner');
const epost = require('./epost');

async function lektionBetald(s, meta) {
  const id = meta.booking_id || s.client_reference_id;
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) { console.error('stripe-webhook: lektion utan booking_id', s.id); return { status: 200, ignorerad: 'saknar-bokning' }; }
  const d = db();
  if (!d) return { status: 500, fel: 'ej-konfigurerad' };
  const r = await d.bokningBetald(id);
  if (!r) { console.error('stripe-webhook: okänd bokning', id); return { status: 200, ignorerad: 'okand-bokning' }; }
  const b = r.rad;
  if (b.stripe_session_id && b.stripe_session_id !== s.id) console.error('stripe-webhook: annan session än den sparade', id, s.id);
  if (s.amount_total != null && s.amount_total !== b.amount_sek * 100) console.error('stripe-webhook: beloppet stämmer inte', id, s.amount_total, b.amount_sek);
  const pi = typeof s.payment_intent === 'string' ? s.payment_intent : (s.payment_intent && s.payment_intent.id) || null;
  const uppd = {};
  if (!b.stripe_session_id) uppd.stripe_session_id = s.id;
  if (pi && !b.stripe_payment_intent) uppd.stripe_payment_intent = pi;   // behövs för att känna igen en återbetalning
  if (Object.keys(uppd).length) await d.uppdateraBokning(id, uppd);

  if (!process.env.RESEND_API_KEY) { console.error('stripe-webhook: RESEND_API_KEY saknas, inga bokningsmejl skickade', id); return { status: 200, ok: true, ny: r.ny, mejl: 'ej-konfigurerad' }; }
  let tillfalligtFel = false;
  // Utan verifierad avsändardomän kan kunden inte få mejl. Då står det överst i Simons notis, så att han mejlar själv.
  const kundKan = epost.kanMejlaKunder();
  if (!kundKan) console.error('stripe-webhook: ' + epost.AVSANDARE_SAKNAS + ' Bokning ' + id);
  // Simons notis först: den fungerar även innan en egen domän är verifierad i Resend
  const jobb = [
    ['owner_email_sent', () => epost.skicka(lek.notisMejl(), epost.lektionNotisMejl(b, lek.paketText, lek.kronor, kundKan), 'lektion-notis-' + id)]
  ];
  if (kundKan) jobb.push(['customer_email_sent', () => epost.skicka(b.customer_email, epost.lektionKundMejl(b, lek.paketText, lek.kronor, lek.notisMejl()), 'lektion-kund-' + id)]);
  for (const [flagga, skicka] of jobb) {
    if (b[flagga]) continue;
    try {
      await skicka();
      await d.uppdateraBokning(id, { [flagga]: true });
    } catch (e) {
      // 4xx från Resend (t.ex. ej verifierad domän) blir inte bättre av att Stripe försöker igen; 5xx och nätverksfel kan bli det
      if (!(e.status >= 400 && e.status < 500)) tillfalligtFel = true;
      console.error('stripe-webhook: mejl ' + flagga + ' för bokning ' + id + ' misslyckades:', e && e.message);
    }
  }
  if (tillfalligtFel) return { status: 500, fel: 'mejlfel' };
  return kundKan ? { status: 200, ok: true, ny: r.ny } : { status: 200, ok: true, ny: r.ny, mejl: 'kund-ej-skickad' };
}

module.exports = { lektionBetald };
