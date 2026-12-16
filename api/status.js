// GET /api/status – visar vad som är inställt på servern, som ja/nej. Inga hemligheter, inga värden.
// Öppna https://<sidan>/api/status efter varje ändring i Vercel och kontrollera att allt är true.
'use strict';
const { skicka } = require('../lib/http');
const epost = require('../lib/epost');

module.exports = (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return skicka(res, 405, { fel: 'bara-get' }); }
  const e = process.env;
  const s = {
    databas: !!(e.SUPABASE_URL && e.SUPABASE_ANON_KEY && e.SUPABASE_SERVICE_ROLE_KEY),
    betalning: !!e.STRIPE_SECRET_KEY,
    stripe_testlage: !!e.STRIPE_SECRET_KEY && /^sk_test_/.test(e.STRIPE_SECRET_KEY),
    webhook: !!e.STRIPE_WEBHOOK_SECRET,
    mejl: !!e.RESEND_API_KEY,
    mejl_till_kunder: !!e.RESEND_API_KEY && epost.kanMejlaKunder(),
    cron: !!e.CRON_SECRET
  };
  s.allt_klart = s.databas && s.betalning && !s.stripe_testlage && s.webhook && s.mejl_till_kunder && s.cron;
  skicka(res, 200, s, 'no-store');
};
