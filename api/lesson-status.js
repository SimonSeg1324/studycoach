// GET /api/lesson-status?session_id=cs_... – tack-sidan frågar om lektionsbetalningen har kommit in.
// Stripe-sessionens id fungerar som nyckel (bara den som betalade har den). Svarar bara med det tack-sidan visar.
'use strict';
const { skicka, query } = require('../lib/http');
const { db } = require('../lib/db');
const lek = require('../lib/lektioner');

module.exports = async (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return skicka(res, 405, { fel: 'bara-get' }); }
  const sid = query(req).get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]{8,250}$/.test(sid)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
  const d = db();
  if (!d) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  try {
    const b = await d.bokningPaSession(sid);
    if (!b) return skicka(res, 404, { fel: 'okand-bokning' });
    skicka(res, 200, { status: b.payment_status, fornamn: String(b.customer_name).split(' ')[0], paket: lek.paketText(b.lessons_total),
      belopp: b.amount_sek, tid: b.preferred_time, bekraftelse_skickad: !!b.customer_email_sent });
  } catch (e) {
    console.error('lesson-status', e && e.message);
    skicka(res, 502, { fel: 'databasfel' });
  }
};
