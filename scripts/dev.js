// Lokal server: node scripts/dev.js  ->  http://localhost:3000
// Visar public/ och kör API-routerna i api/ på samma sätt som Vercel gör.
// Läser miljövariabler från .env.local om filen finns (den checkas aldrig in).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROT = path.join(__dirname, '..');
const envFil = path.join(ROT, '.env.local');
if (fs.existsSync(envFil) && !process.env.INGEN_ENV_FIL) {   // webbläsartestet kör utan .env.local, så att det aldrig når riktiga tjänster
  fs.readFileSync(envFil, 'utf8').split('\n').forEach(rad => {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(rad);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  });
}
require('./bygg-katalog');

const TYPER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
const PORT = +(process.env.PORT || 3000);

// Körs i webbläsaren: byter ut Supabase-sessionen mot en låtsaselev ur lib/db.js. Servern godtar den bara med låtsasdatabasen.
function latsasElev(id) {
  const b = o => btoa(JSON.stringify(o)).replace(/=+$/, '');
  const session = { user: { id }, access_token: b({ alg: 'none' }) + '.' + b({ sub: id }) + '.x' };
  const slut = new Date(Date.now() + 80 * 864e5).toISOString();
  window.Konto.session = () => Promise.resolve(session);
  window.Konto.arInloggad = () => true;
  window.Konto.profil = () => Promise.resolve({ email: id + '@exempel.se', has_premium: id === 'elev-premium', premium_expires_at: id === 'elev-premium' ? slut : null, current_streak: 0, last_active_date: null });
  window.Konto.framsteg = window.Konto.lektioner = () => Promise.resolve([]);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const api = /^\/api\/([a-z-]+(?:\/[a-z-]+)?)$/.exec(url.pathname);
  if (api) {
    const fil = path.join(ROT, 'api', api[1] + '.js');
    if (!fs.existsSync(fil)) { res.statusCode = 404; return res.end('{"fel":"okand-route"}'); }
    try { await require(fil)(req, res); } catch (e) { console.error(e); res.statusCode = 500; res.end('{"fel":"serverfel"}'); }
    return;
  }
  if (process.env.STUDYCOACH_FAKE_DB === '1' && url.pathname === '/dev-elev.js') { res.setHeader('Content-Type', TYPER['.js']); return res.end('(' + latsasElev + ')(' + JSON.stringify('elev-' + (url.searchParams.get('elev') === 'gratis' ? 'gratis' : 'premium')) + ');'); }
  let vag;
  try { vag = decodeURIComponent(url.pathname); } catch (e) { res.statusCode = 400; return res.end(); }
  let fil = path.normalize(path.join(ROT, 'public', vag));
  if (fil !== path.join(ROT, 'public') && !fil.startsWith(path.join(ROT, 'public') + path.sep)) { res.statusCode = 403; return res.end(); }
  if (fs.existsSync(fil) && fs.statSync(fil).isDirectory()) fil = path.join(fil, 'index.html');
  if (!fs.existsSync(fil)) { res.statusCode = 404; return res.end('Hittades inte'); }
  // Bara lokalt med låtsasdatabasen: /?elev=premium (eller gratis) visar sidan som en inloggad låtsaselev.
  const elev = url.searchParams.get('elev');
  if (process.env.STUDYCOACH_FAKE_DB === '1' && /^(premium|gratis)$/.test(elev || '') && path.basename(fil) === 'index.html') {
    res.setHeader('Content-Type', TYPER['.html']);
    return res.end(fs.readFileSync(fil, 'utf8').replace(/(<script defer src="plugga\/konto\.js"><\/script>)/, '$1\n<script defer src="/dev-elev.js?elev=' + elev + '"></script>'));
  }
  res.setHeader('Content-Type', TYPER[path.extname(fil)] || 'application/octet-stream');
  fs.createReadStream(fil).pipe(res);
}).listen(PORT, () => console.log('Studycoach körs på http://localhost:' + PORT +
  (process.env.STUDYCOACH_FAKE_DB === '1' ? ' (låtsasdatabas)' : process.env.SUPABASE_URL ? '' : ' (utan Supabase: bara gratis moment och nivåtest)')));
