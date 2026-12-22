/* Plattformens lägen: den enda källan för vad som är gratis, vad som går att köpa och om lektionerna är öppna.
 *
 * Tre miljövariabler (Vercel → Settings → Environment Variables), alla med ett säkert standardvärde:
 *   GRATISLAGE       true  = alla studiefunktioner är öppna för alla (standard)
 *   BETALNINGAR_PA   false = inget går att köpa, oavsett vilka Stripe-nycklar som finns (standard)
 *   LEKTIONER_PA     false = privatlektionerna är stängda (standard)
 * Bara orden true och false räknas (stora/små bokstäver spelar ingen roll). Saknas värdet, eller är det felstavat,
 * gäller standardvärdet. Ett fel i konfigurationen kan alltså aldrig öppna en betalning.
 *
 * GOOGLE_INLOGGNING = false (standard) döljer knappen "Fortsätt med Google". Sätt true först när Google är påslaget i
 * Supabase och integritetspolicyn finns, se GOOGLE-INLOGGNING.md. E-postinloggningen påverkas aldrig.
 *
 * STRIPE_LAGE = test (standard) eller live. Måste stämma med nyckelns typ, se betalningsSparr().
 *
 * Servern läser det här vid varje anrop. Webbläsaren får samma svar via public/installningar.js
 * (scripts/bygg-katalog.js) och /api/config, men det styr bara vad som visas: servern bestämmer.
 * Hur man byter läge står i AKTIVERING.md. */
'use strict';

const STANDARD = { GRATISLAGE: true, BETALNINGAR_PA: false, LEKTIONER_PA: false, GOOGLE_INLOGGNING: false };

// Produktionens Supabase-projekt (syns redan öppet i /api/config). Testbetalningar vägras mot den databasen, i alla miljöer.
const PRODUKTIONSPROJEKT = 'paduaoxyrwzxotxsdpjr';

function lasBool(namn, env) {
  const v = String((env || process.env)[namn] == null ? '' : (env || process.env)[namn]).trim().toLowerCase();
  return v === 'true' ? true : v === 'false' ? false : STANDARD[namn];
}

function lokalt(env) { return !env.VERCEL; }
function latsasStripe(env) { return env.STUDYCOACH_FAKE_STRIPE === '1' && lokalt(env); }

// Är det riktiga elevers data bakom db()?
function produktionsdata(env) {
  env = env || process.env;
  if (env.STUDYCOACH_FAKE_DB === '1' && lokalt(env)) return false;
  return env.VERCEL_ENV === 'production' || String(env.SUPABASE_URL || '').indexOf(PRODUKTIONSPROJEKT) !== -1;
}

function nyckeltyp(nyckel) {
  const m = /^(?:sk|rk)_(test|live)_/.exec(String(nyckel || '').trim());
  return m ? m[1] : null;
}

/* Varför går det inte att betala? null = allt stämmer, betalningar är på. Annars en kort orsak (för loggar och tester).
 * En Stripe-nyckel räcker aldrig: BETALNINGAR_PA måste vara true, STRIPE_LAGE måste stämma med nyckeln, webhooken måste
 * ha sin hemlighet (annars dras pengar utan att passet ges), testläge får inte röra riktiga elevers data och
 * liveläge får bara köras i produktion. */
function betalningsSparr(env) {
  env = env || process.env;
  if (!lasBool('BETALNINGAR_PA', env)) return 'avstangt';
  const lage = String(env.STRIPE_LAGE || 'test').trim().toLowerCase();
  if (lage !== 'test' && lage !== 'live') return 'ogiltigt-stripe-lage';
  if (lage === 'test' && produktionsdata(env)) return 'testlage-mot-riktiga-elever';
  if (latsasStripe(env)) return lage === 'test' ? null : 'fel-nyckeltyp';
  if (!env.STRIPE_SECRET_KEY) return 'nyckel-saknas';
  if (nyckeltyp(env.STRIPE_SECRET_KEY) !== lage) return 'fel-nyckeltyp';
  if (!env.STRIPE_WEBHOOK_SECRET) return 'webhook-saknas';
  if (lage === 'live' && env.VERCEL_ENV !== 'production') return 'live-utanfor-produktion';
  return null;
}

function gratislage(env) { return lasBool('GRATISLAGE', env); }
function betalningarPa(env) { return betalningsSparr(env) === null; }
// Pluggpasset säljs aldrig när allt redan är gratis.
function passkopPa(env) { return betalningarPa(env) && !gratislage(env); }
// Alla lektionspaket betalas i Stripe, så lektionerna öppnar först när betalningarna också är på.
function lektionerPa(env) { return lasBool('LEKTIONER_PA', env) && betalningarPa(env); }

function googlePa(env) { return lasBool('GOOGLE_INLOGGNING', env); }

// Det webbläsaren får veta. Inga nycklar och inga orsaker.
function publika(env) { return { gratislage: gratislage(env), betalning: passkopPa(env), lektioner: lektionerPa(env) }; }

module.exports = { STANDARD, PRODUKTIONSPROJEKT, lasBool, produktionsdata, betalningsSparr, gratislage, betalningarPa, passkopPa, lektionerPa, googlePa, publika };
