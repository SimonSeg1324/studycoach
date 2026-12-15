/* Sidans adress, för länkar i Stripe och i mejl. Ordning: SITE_URL, Vercels produktionsadress, annars den adress anropet kom till. */
'use strict';
function siteUrl(req) {
  const s = process.env.SITE_URL;
  if (s && /^https?:\/\//.test(s)) return s.replace(/\/+$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const h = req && req.headers && req.headers.host;
  if (h && /^[a-z0-9.\-:]+$/i.test(h)) return (/^localhost|^127\./.test(h) ? 'http://' : 'https://') + h;
  return 'http://localhost:3000';
}
module.exports = { siteUrl };
