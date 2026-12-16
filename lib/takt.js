/* Enkel hastighetsgräns per IP-adress, lagrad i databasen (tabellen rate_limits, funktionen rate_limit_hit).
 * Serverlösa funktioner delar inget minne, så räknaren måste ligga i Postgres. IP-adressen sparas aldrig i
 * klartext, bara som en hash. Saknas databasen (lokalt utan Supabase) släpps anropet igenom, men det loggas. */
'use strict';
const crypto = require('crypto');
const { db } = require('./db');

// Vercel sätter x-real-ip och x-forwarded-for; den första adressen i x-forwarded-for är klientens.
function klientIp(req) {
  const h = (req && req.headers) || {};
  const ff = String(h['x-forwarded-for'] || '').split(',')[0].trim();
  return String(h['x-real-ip'] || ff || (req.socket && req.socket.remoteAddress) || 'okand').slice(0, 64);
}
function ipNyckel(req) {
  const salt = process.env.NIVATEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'lokal';
  return crypto.createHash('sha256').update('ip|' + salt + '|' + klientIp(req)).digest('base64url').slice(0, 32);
}

// -> true = tillåtet (och anropet räknas), false = för många anrop
async function tillat(req, namn, max, sekunder) {
  const d = db();
  if (!d || !d.taktGrans) { console.error('takt: ingen databas, gränsen "' + namn + '" kontrolleras inte'); return true; }
  try { return await d.taktGrans(namn + ':' + ipNyckel(req), sekunder, max); }
  catch (e) { console.error('takt: databasfel, släpper igenom', namn, e && e.message); return true; }
}

// Gränserna samlade på ett ställe
const GRANSER = {
  nivatest: [40, 600],          // 40 rättningar per 10 min och IP
  bokning: [6, 600],            // 6 lektionsbokningar per 10 min och IP
  elevkod: [10, 3600]           // 10 kodförsök per timme och IP (utöver 5 felaktiga per 15 min och konto)
};

module.exports = { tillat, klientIp, ipNyckel, GRANSER };
