/* Vem är inloggad? Används av de skyddade API-routerna. Vad eleven får öva på avgör harStudieatkomst i lib/pass.js. */
'use strict';
const { db } = require('./db');
const { token } = require('./http');

// -> {status, fel} vid problem, annars {anvandare, profil}
async function inloggad(req) {
  const d = db();
  if (!d) return { status: 503, fel: 'ej-konfigurerad' };
  const t = token(req);
  if (!t) return { status: 401, fel: 'inte-inloggad' };
  const anvandare = await d.anvandare(t);
  if (!anvandare) return { status: 401, fel: 'inte-inloggad' };
  const profil = await d.profil(anvandare.id);
  if (!profil) return { status: 401, fel: 'profil-saknas' };
  return { anvandare, profil };
}

/* Har eleven själv loggat in de senaste tio minuterna? Supabase skriver i token hur och när inloggningen gjordes (amr).
 * En token som bara förnyats i bakgrunden (token_refresh) räknas inte. Anropa bara med en token som db().anvandare() har godkänt:
 * här läses innehållet, signaturen kontrolleras inte. */
const FARSK = 10 * 60;   // sekunder
const METODER = ['password', 'oauth', 'otp', 'magiclink', 'recovery'];
function nyligenInloggad(t, nu) {
  let p;
  try { p = JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url').toString()); } catch (e) { return false; }
  const s = Math.floor((nu || Date.now()) / 1000);
  return !!p && Array.isArray(p.amr) && p.amr.some(a => a && METODER.indexOf(a.method) !== -1 &&
    Number.isFinite(a.timestamp) && s - a.timestamp <= FARSK && a.timestamp - s <= 60);
}

module.exports = { inloggad, nyligenInloggad };
