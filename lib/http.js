/* Små hjälpfunktioner för API-routerna. De fungerar både på Vercel och i scripts/dev.js. */
'use strict';

function skicka(res, status, data, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cache || 'no-store');
  res.end(JSON.stringify(data));
}

// Vercel har redan tolkat JSON-kroppen i req.body; i dev-servern läser vi den själva.
async function lasKropp(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') { try { return JSON.parse(req.body || '{}'); } catch (e) { return null; } }
    return req.body || {};
  }
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 1e5) return null; }
  if (!raw) return {};
  try { return JSON.parse(raw); } catch (e) { return null; }
}

// "Authorization: Bearer <token>" -> token
function token(req) {
  const h = req.headers && (req.headers.authorization || req.headers.Authorization);
  const m = /^Bearer\s+(.+)$/i.exec(h || '');
  return m ? m[1].trim() : null;
}

function query(req) {
  return new URL(req.url, 'http://x').searchParams;
}

// slug-id:n i katalogen: små bokstäver, siffror och bindestreck
function arId(s) { return typeof s === 'string' && /^[a-z0-9-]{1,60}$/.test(s); }

// Råkroppen som text, byte för byte. Stripes signatur räknas på exakt de byten, så kroppen får inte
// tolkas som JSON och sedan skrivas om. Hanterar Web-Request, redan inläst text/Buffer och en ostartad ström.
async function lasRaText(req) {
  if (typeof req.text === 'function') return req.text();
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  if (req.body !== undefined && req.body !== null && typeof req.body === 'object' && !req.readable) return null;   // redan tolkad -> signaturen går inte att kontrollera
  const delar = [];
  let n = 0;
  for await (const chunk of req) { n += chunk.length; if (n > 1e6) return null; delar.push(Buffer.from(chunk)); }
  return Buffer.concat(delar).toString('utf8');
}

module.exports = { skicka, lasKropp, lasRaText, token, query, arId };
