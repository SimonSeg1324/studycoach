// GET /api/config – de publika Supabase-värdena som webbläsaren behöver för inloggningen.
// Anon-nyckeln är gjord för att synas i webbläsaren; RLS i databasen skyddar datan.
'use strict';
const { skicka } = require('../lib/http');
const { arKonfigurerad } = require('../lib/betalning');

module.exports = (req, res) => {
  const url = process.env.SUPABASE_URL, anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) return skicka(res, 200, { konfigurerad: false });
  skicka(res, 200, { konfigurerad: true, supabaseUrl: url, supabaseAnonKey: anon, betalning: arKonfigurerad() }, 'public, max-age=300');
};
