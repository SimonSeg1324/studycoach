// GET /api/config – de publika Supabase-värdena som webbläsaren behöver för inloggningen, och vilka lägen som gäller.
// Anon-nyckeln är gjord för att synas i webbläsaren; RLS i databasen skyddar datan.
'use strict';
const { skicka } = require('../lib/http');
const { publika } = require('../lib/installningar');

module.exports = (req, res) => {
  const url = process.env.SUPABASE_URL, anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) return skicka(res, 200, Object.assign({ konfigurerad: false }, publika()));
  skicka(res, 200, Object.assign({ konfigurerad: true, supabaseUrl: url, supabaseAnonKey: anon }, publika()), 'public, max-age=300');
};
