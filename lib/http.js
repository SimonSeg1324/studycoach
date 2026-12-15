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

module.exports = { skicka, lasKropp, token, query, arId };
