// GET /api/cron/check-renewals – körs av Vercel Cron en gång per dygn (se vercel.json).
// Hittar elever vars pass går ut inom 7 dagar och som inte fått mejl än, skickar en påminnelse via Resend
// och sätter renewal_reminder_sent = true. Skyddad av CRON_SECRET: Vercel skickar "Authorization: Bearer <CRON_SECRET>" själv.
'use strict';
const crypto = require('crypto');
const { skicka } = require('../../lib/http');
const { db } = require('../../lib/db');
const epost = require('../../lib/epost');
const { paminnelseMejl, skicka: skickaMejl } = epost;
const { siteUrl } = require('../../lib/site');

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
  const d = db();
  if (!d) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  if (!process.env.RESEND_API_KEY) return skicka(res, 503, { fel: 'resend-saknas' });

  const nu = new Date();
  let kandidater;
  try { kandidater = await d.paminnelseKandidater(nu, FONSTER_DAGAR); } catch (e) { console.error('check-renewals', e); return skicka(res, 502, { fel: 'databasfel' }); }

  // Utan verifierad avsändardomän går påminnelserna inte fram. Säg det till Simon (högst ett mejl per dygn) i
  // stället för att tyst misslyckas, och låt flaggorna vara så att påminnelserna skickas när domänen finns.
  if (!epost.kanMejlaKunder()) {
    console.error('check-renewals: ' + epost.AVSANDARE_SAKNAS + ' ' + kandidater.length + ' påminnelser väntar.');
    if (kandidater.length) {
      try {
        await skickaMejl(epost.agarAdress(), epost.agarNotis('påminnelser skickas inte', [['Väntande påminnelser', String(kandidater.length)], ['Orsak', epost.AVSANDARE_SAKNAS]],
          'Elever vars pass går ut snart får ingen påminnelse, eftersom avsändardomänen saknas i Resend. Verifiera en domän i Resend och lägg in RESEND_FROM i Vercel.'),
          'resend-from-saknas-' + nu.toISOString().slice(0, 10));
      } catch (e) { console.error('check-renewals: varningen till Simon misslyckades:', e && e.message); }
    }
    return skicka(res, 503, { fel: 'resend-from-saknas', kandidater: kandidater.length });
  }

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
