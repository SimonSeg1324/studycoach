/* Nivåtestet utan facit i webbläsaren.
 *
 * GET  /api/diagnostic skickar frågorna UTAN svar, tips, lösning eller rätt flervalsalternativ. Facit läggs i
 *      en krypterad "biljett" (AES-256-GCM) som webbläsaren skickar tillbaka. Biljetten går inte att läsa
 *      eller ändra utan serverns nyckel, och den gäller i 6 timmar.
 * POST /api/diagnostic rättar svaren på servern och svarar bara rätt/fel per uppgift. Inga lösningar.
 *
 * Nyckeln härleds från NIVATEST_SECRET, annars från SUPABASE_SERVICE_ROLE_KEY (finns alltid på servern).
 * Lokalt utan någon av dem används en slumpad nyckel per process. */
'use strict';
const crypto = require('crypto');
const { nivatest } = require('./innehall');
const { rattaSvar } = require('./rattning');

const GILTIG_MS = 6 * 3600e3;
let lokalNyckel = null;
function nyckel() {
  const hemlig = process.env.NIVATEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (hemlig) return crypto.createHash('sha256').update('studycoach-nivatest|' + hemlig).digest();
  return lokalNyckel || (lokalNyckel = crypto.randomBytes(32));
}
function las(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', nyckel(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64url');
}
function oppna(biljett) {
  try {
    const b = Buffer.from(String(biljett), 'base64url');
    if (b.length < 29 || b.length > 20000) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', nyckel(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch (e) { return null; }
}

// Det enda webbläsaren får se av en uppgift.
function utanFacit(t) {
  const ut = { q: String(t.q || ''), format: t.format || '' };
  if (t.typ) ut.typ = t.typ;
  if (Array.isArray(t.val)) { ut.val = t.val.map(v => String(v)); if (t.ordnad) ut.ordnad = true; }
  else ut.svar = (t.svar || []).map(s => ({ etikett: s.etikett || '', efter: s.efter || '' }));
  return ut;
}
function facit(t) {
  if (Array.isArray(t.val)) return { ratt: t.ratt };
  return { svar: (t.svar || []).map(s => (s.tol != null ? { v: s.v, tol: s.tol } : { v: s.v })), oordnad: !!t.oordnad };
}

function skapa(kurs, nu) {
  const lista = nivatest(kurs);
  if (!lista) return null;
  const biljett = las({ k: kurs, exp: (nu || Date.now()) + GILTIG_MS, m: lista.map(x => [x.omrade, x.moment]), f: lista.map(x => facit(x.uppgift)) });
  return { kurs, uppgifter: lista.map(x => ({ omrade: x.omrade, moment: x.moment, uppgift: utanFacit(x.uppgift) })), biljett };
}

// -> {status, data}
function ratta(body, nu) {
  if (!body || typeof body.biljett !== 'string' || !Array.isArray(body.svar)) return { status: 400, data: { fel: 'ogiltig-fraga' } };
  const b = oppna(body.biljett);
  if (!b || !Array.isArray(b.f)) return { status: 400, data: { fel: 'ogiltig-biljett' } };
  if (b.exp < (nu || Date.now())) return { status: 410, data: { fel: 'utgangen-biljett' } };
  if (body.svar.length !== b.f.length) return { status: 400, data: { fel: 'fel-antal-svar' } };
  const resultat = b.f.map((f, i) => ({ omrade: b.m[i][0], moment: b.m[i][1], ratt: rattaSvar(f, body.svar[i]) }));
  return { status: 200, data: { kurs: b.k, resultat, ratt: resultat.filter(x => x.ratt).length, totalt: resultat.length } };
}

module.exports = { skapa, ratta, utanFacit, oppna, GILTIG_MS };
