// GET /api/cron/check-renewals – körs av Vercel Cron en gång per dygn (se vercel.json).
// Hittar elever vars pass går ut inom 7 dagar och som inte fått mejl än, skickar en påminnelse via Resend
// och sätter renewal_reminder_sent = true. Skyddad av CRON_SECRET: Vercel skickar "Authorization: Bearer <CRON_SECRET>" själv.
'use strict';
const crypto = require('crypto');
const { skicka } = require('../../lib/http');
const { db } = require('../../lib/db');
const { paminnelseMejl, skicka: skickaMejl } = require('../../lib/epost');
const { siteUrl } = require('../../lib/site');
const { passkopPa } = require('../../lib/installningar');

const FONSTER_DAGAR = 7;
const PAUS_MS = 600;   // Resend tillåter 10 anrop per sekund per team; vi håller oss långt under

function arBehorig(req) {
  const hemlig = process.env.CRON_SECRET;
  if (!hemlig) return null;
  const h = (req.headers && req.headers.authorization) || '';
  const a = crypto.createHash('sha256').update(h).digest(), b = crypto.createHash('sha256').update('Bearer ' + hemlig).digest();
  return crypto.timingSafeEqual(a, b);
}
const vila = ms => new Promise(r => setTimeout(r, ms));

module.exports = async (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return skicka(res, 405, { fel: 'bara-get' }); }
  const ok = arBehorig(req);
  if (ok === null) return skicka(res, 503, { fel: 'cron-secret-saknas' });
  if (!ok) return skicka(res, 401, { fel: 'inte-behorig' });
  // Går det inte att köpa ett pass ska ingen påminnas om det. Flaggorna lämnas orörda. När köpen öppnas igen får bara den
  // som har ett pass som går ut inom 7 dagar ett mejl: redan utgångna pass plockas aldrig upp (se paminnelseKandidater).
  if (!passkopPa()) return skicka(res, 200, { pausad: true, skickade: 0 });
  const d = db();
  if (!d) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  if (!process.env.RESEND_API_KEY) return skicka(res, 503, { fel: 'resend-saknas' });

  const nu = new Date();
  let kandidater;
  try { kandidater = await d.paminnelseKandidater(nu, FONSTER_DAGAR); } catch (e) { console.error('check-renewals', e); return skicka(res, 502, { fel: 'databasfel' }); }

  const lank = siteUrl(req) + '/#plugga/kop';
  let skickade = 0, misslyckade = 0;
  for (let i = 0; i < kandidater.length; i++) {
    const p = kandidater[i];
    if (!p.email) { misslyckade++; continue; }
    try {
      // samma elev och samma slutdatum ger samma nyckel: ett omkört cron-jobb skickar inte mejlet två gånger
      await skickaMejl(p.email, paminnelseMejl(p, lank, nu), 'paminnelse-' + p.id + '-' + String(p.premium_expires_at).slice(0, 10));
      await d.markeraPaminnelse(p.id);
      skickade++;
    } catch (e) {
      misslyckade++;   // flaggan lämnas orörd, så nästa dygns körning försöker igen
      console.error('check-renewals: mejl till ' + p.id + ' misslyckades:', e && e.message);
    }
    if (i < kandidater.length - 1) await vila(PAUS_MS);
  }
  skicka(res, 200, { kandidater: kandidater.length, skickade, misslyckade });
};
