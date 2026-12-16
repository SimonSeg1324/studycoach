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
// tolkas som JSON och sedan skrivas om.
//
// VIKTIGT om Vercel: Vercels Node-runtime läser kroppen själv innan funktionen körs ("helpers") och gör
// req.body till ett färdigtolkat objekt för application/json. Inställningen `config.api.bodyParser = false`
// gäller bara Next.js och har ingen effekt här. Därför rör vi aldrig req.body först, utan läser kroppen via
// strömmens 'data'/'end'. Det fungerar i båda lägena: Vercels helpers spelar upp den inlästa kroppen igen
// via req.on('data'), och utan helpers (NODEJS_HELPERS=0, eller dev-servern) är det den vanliga strömmen.
// tests/vercel-webhook.test.js kör webhooken bakom en kopia av Vercels helpers så att felet inte kommer tillbaka.
const MAX_KROPP = 1e6;
function lasStrom(req, ms) {
  return new Promise(resolve => {
    const delar = [];
    let n = 0, klar = false;
    const sluta = v => { if (!klar) { klar = true; clearTimeout(t); resolve(v); } };
    const t = setTimeout(() => sluta(null), ms);   // kommer ingen kropp alls: svara hellre 400 än att hänga
    req.on('data', chunk => {
      if (klar) return;
      const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      n += b.length;
      if (n > MAX_KROPP) return sluta(null);
      delar.push(b);
    });
    req.on('end', () => sluta(Buffer.concat(delar).toString('utf8')));
    req.on('error', () => sluta(null));
  });
}
async function lasRaText(req, ms) {
  if (typeof req.text === 'function') return req.text();                 // Web Request
  if (typeof req.on === 'function') return lasStrom(req, ms || 8000);   // Node-ström, med eller utan Vercels helpers
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  return null;   // redan tolkad kropp utan ström -> signaturen går inte att kontrollera
}

module.exports = { skicka, lasKropp, lasRaText, token, query, arId };
