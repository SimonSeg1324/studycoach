// Kör: node tests/api.test.js
// Testar API-routerna (api/*.js) med låtsasdatabasen i lib/db.js. Ingen riktig Supabase behövs.
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1';
delete process.env.VERCEL;
const { nollstallFake } = require('../lib/db');
const pass = require('../lib/pass');
const route = n => require('../api/' + n);

let errors = 0;
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 300)); } }

// en osignerad JWT med elevens id, samma form som Supabase-token (bara låtsasläget läser den så här)
function tok(sub) {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  return b({ alg: 'none' }) + '.' + b({ sub, exp: Math.floor(Date.now() / 1000) + 3600 }) + '.x';
}
// anropar en route som Vercel gör: req med method/url/headers/body, res med statusCode/setHeader/end
async function call(name, { method = 'POST', body, token, url } = {}) {
  const req = { method, url: url || '/api/' + name, headers: token ? { authorization: 'Bearer ' + token } : {}, body };
  const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { this.body = s; } };
  await route(name)(req, res);
  let data = null; try { data = JSON.parse(res.body); } catch (e) {}
  return { status: res.statusCode, data, headers: res.headers };
}

async function riktigKoppling() {
  const http = require('http');
  const seen = [];
  const srv = http.createServer((req, res) => {
    let body = ''; req.on('data', c => body += c); req.on('end', () => {
      seen.push({ m: req.method, u: req.url, auth: req.headers.authorization, key: req.headers.apikey, body });
      res.setHeader('Content-Type', 'application/json');
      if (req.url.startsWith('/auth/v1/user')) {
        if (req.headers.authorization === 'Bearer trasig-auth') { res.statusCode = 500; return res.end('{"msg":"oops"}'); }
        if (req.headers.authorization !== 'Bearer elevens-jwt') { res.statusCode = 401; return res.end('{"msg":"invalid JWT"}'); }
        return res.end(JSON.stringify({ id: 'u1', email: 'e@exempel.se', aud: 'authenticated' }));
      }
      if (req.url.startsWith('/rest/v1/profiles')) return res.end(JSON.stringify({ id: 'u1', has_premium: true, premium_expires_at: '2999-01-01T00:00:00Z' }));
      if (req.url.startsWith('/rest/v1/rpc/')) return res.end(JSON.stringify({ ok: true, current_streak: 1 }));
      res.statusCode = 404; res.end('{}');
    });
  });
  await new Promise(r => srv.listen(0, r));
  const old = { ...process.env };
  process.env.STUDYCOACH_FAKE_DB = '0';
  process.env.SUPABASE_URL = 'http://127.0.0.1:' + srv.address().port;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-nyckel';
  delete require.cache[require.resolve('../lib/db')];
  const { db } = require('../lib/db');
  const d = db();
  try {
    ok('riktig: fel token -> null', (await d.anvandare('fel')) === null);
    let kastade = false; try { await d.anvandare('trasig-auth'); } catch (e) { kastade = true; }
    ok('riktig: Auth nere -> fel (502), inte utloggad', kastade);
    const u = await d.anvandare('elevens-jwt');
    ok('riktig: token verifieras hos Supabase Auth', u && u.id === 'u1', u);
    const p = await d.profil('u1');
    ok('riktig: profil', p && p.has_premium === true, p);
    const pr = seen.find(x => x.u.startsWith('/rest/v1/profiles'));
    ok('riktig: profil filtreras på id', pr && /id=eq\.u1/.test(pr.u) && pr.key === 'service-nyckel', pr);
    await d.sparaFramsteg('u1', 'ak9', 'algebra/monster', 'E');
    const rp = seen.find(x => x.u === '/rest/v1/rpc/record_progress');
    ok('riktig: record_progress med rätt parametrar', rp && JSON.stringify(JSON.parse(rp.body)) === JSON.stringify({ p_user_id: 'u1', p_course_id: 'ak9', p_topic_id: 'algebra/monster', p_difficulty: 'E' }), rp);
    await d.losInKod('u1', 'KOD-1');
    const rc = seen.find(x => x.u === '/rest/v1/rpc/redeem_student_code');
    ok('riktig: redeem_student_code med rätt parametrar', rc && JSON.parse(rc.body).p_code === 'KOD-1' && JSON.parse(rc.body).p_user_id === 'u1', rc);
  } finally {
    srv.close();
    for (const k of ['STUDYCOACH_FAKE_DB', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; }
  }
}

(async () => {
  nollstallFake();
  const FREE = tok('elev-gratis'), PREM = tok('elev-premium'), OLD = tok('elev-utgangen');
  const lastMoment = { kurs: 'ak9', omrade: 'funktioner', moment: 'funktionsvarden' };
  const fritt = { kurs: 'ak9', omrade: 'algebra', moment: 'monster' };

  // /api/config: bara publika värden
  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_ANON_KEY;
  let r = await call('config', { method: 'GET' });
  ok('config utan env', r.status === 200 && r.data.konfigurerad === false, r.data);
  process.env.SUPABASE_URL = 'https://exempel.supabase.co'; process.env.SUPABASE_ANON_KEY = 'publik-anon'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'HEMLIG-SERVICE';
  r = await call('config', { method: 'GET' });
  ok('config med env', r.data.konfigurerad && r.data.supabaseUrl === 'https://exempel.supabase.co' && r.data.supabaseAnonKey === 'publik-anon', r.data);
  ok('service-nyckeln läcker aldrig', !JSON.stringify(r.data).includes('HEMLIG'));

  // /api/generate-task
  r = await call('generate-task', { body: { ...fritt, niva: 'E' } });
  ok('gratis moment utan inloggning', r.status === 200 && r.data.uppgift && r.data.uppgift.q && r.data.niva === 'E', r.data);
  ok('ingen cache av uppgifter', r.headers['cache-control'] === 'no-store');
  r = await call('generate-task', { body: { ...lastMoment, niva: 'E' } });
  ok('låst utan inloggning -> 401', r.status === 401 && r.data.fel === 'inte-inloggad', r);
  r = await call('generate-task', { body: { ...lastMoment, niva: 'E' }, token: 'skräp' });
  ok('ogiltig token -> 401', r.status === 401, r);
  r = await call('generate-task', { body: { ...lastMoment, niva: 'E' }, token: FREE });
  ok('inloggad utan pass -> 403', r.status === 403 && r.data.fel === 'kraver-pass', r);
  r = await call('generate-task', { body: { ...lastMoment, niva: 'E' }, token: OLD });
  ok('utgånget pass -> 403', r.status === 403, r);
  r = await call('generate-task', { body: { ...lastMoment, niva: 'A' }, token: PREM });
  ok('premium -> uppgift', r.status === 200 && r.data.niva === 'A' && typeof r.data.uppgift.q === 'string', r.data);
  ok('inga funktioner i svaret', !/function|=>/.test(JSON.stringify(r.data)));
  r = await call('generate-task', { body: { kurs: 'ak9', omrade: 'algebra', moment: 'finns-inte' }, token: PREM });
  ok('okänt moment -> 404', r.status === 404, r);
  r = await call('generate-task', { body: { kurs: '../etc', omrade: 'a', moment: 'b' } });
  ok('konstiga id -> 400', r.status === 400, r);
  r = await call('generate-task', { method: 'GET' });
  ok('GET -> 405', r.status === 405, r);
  // ett gratis moment som (ännu) saknar E/C/A; när alla moment har nivåer hoppas kontrollen över
  const utanNiva = (() => {
    const P = require('../lib/innehall').ladda();
    for (const g of require('../lib/gratis')) {
      const [k, o, m] = g.split('/');
      const mm = P.kurser.find(x => x.id === k).omraden.find(x => x.id === o).moment.find(x => x.id === m);
      if (!mm.niva) return { kurs: k, omrade: o, moment: m };
    }
    return null;
  })();
  if (utanNiva) {
    r = await call('generate-task', { body: { ...utanNiva, niva: 'A' } });
    ok('moment utan nivåer: ingen nivå', r.status === 200 && r.data.niva === null, r.data);
  }

  // varje mall kommer en gång innan någon upprepas (klienten skickar hoppa = nyss använda)
  let used = [], seen = [];
  for (let i = 0; i < 8; i++) {
    r = await call('generate-task', { body: { ...fritt, niva: 'C', hoppa: used } });
    seen.push(r.data.mall); used.push(r.data.mall);
    if (used.length >= r.data.antal) used = [r.data.mall];
  }
  const n = r.data.antal;
  ok('alla mallar innan upprepning', new Set(seen.slice(0, n)).size === n, { seen, n });
  ok('aldrig samma två i rad', seen.every((x, i) => i === 0 || x !== seen[i - 1]), seen);

  // /api/diagnostic: gratis
  r = await call('diagnostic', { method: 'GET', url: '/api/diagnostic?kurs=ak9' });
  ok('nivåtest utan inloggning', r.status === 200 && r.data.uppgifter.length === 9 && r.data.uppgifter.every(x => x.uppgift.q && x.omrade && x.moment), r.data);
  r = await call('diagnostic', { method: 'GET', url: '/api/diagnostic?kurs=ma4' });
  ok('nivåtest ma4 = 10 uppgifter', r.data.uppgifter.length === 10, r.data.uppgifter.length);
  r = await call('diagnostic', { method: 'GET', url: '/api/diagnostic?kurs=xx' });
  ok('okänd kurs -> 404', r.status === 404, r);
  r = await call('diagnostic', { method: 'GET', url: '/api/diagnostic' });
  ok('ingen kurs -> 400', r.status === 400, r);

  // /api/record-progress
  r = await call('record-progress', { body: { ...fritt, niva: 'E' } });
  ok('framsteg kräver inloggning', r.status === 401, r);
  r = await call('record-progress', { body: { ...fritt, niva: 'E' }, token: FREE });
  ok('första rätt', r.status === 200 && r.data.solved_count === 1 && r.data.current_streak === 1, r.data);
  r = await call('record-progress', { body: { ...fritt, niva: 'E' }, token: FREE });
  ok('andra rätt, samma dag', r.data.solved_count === 2 && r.data.current_streak === 1, r.data);
  r = await call('record-progress', { body: { ...fritt, niva: 'X' }, token: FREE });
  ok('ogiltig nivå -> 400', r.status === 400, r);
  const { _framsteg } = require('../lib/db').db();
  if (utanNiva) {
    r = await call('record-progress', { body: { ...utanNiva, niva: 'A' }, token: FREE });
    const nyckel = 'elev-gratis|' + utanNiva.kurs + '|' + utanNiva.omrade + '/' + utanNiva.moment + '|C';
    ok('moment utan nivåer sparas som C', r.status === 200 && _framsteg[nyckel] === 1, _framsteg);
  }
  r = await call('record-progress', { body: { ...lastMoment, niva: 'E' }, token: FREE });
  ok('låst moment utan pass räknas inte', r.status === 403, r);

  // /api/redeem-code
  r = await call('redeem-code', { body: { kod: 'SIMON-TEST' } });
  ok('kod kräver inloggning', r.status === 401, r);
  r = await call('redeem-code', { body: { kod: 'FEL-KOD' }, token: FREE });
  ok('fel kod', r.status === 400 && r.data.fel === 'ogiltig', r);
  r = await call('redeem-code', { body: { kod: 'x' }, token: FREE });
  ok('för kort kod', r.status === 400, r);
  r = await call('redeem-code', { body: { kod: ' simon-test ' }, token: FREE });
  ok('kod inlöst', r.status === 200 && r.data.ok && new Date(r.data.premium_expires_at) > new Date(Date.now() + 85 * 864e5), r.data);
  r = await call('generate-task', { body: { ...lastMoment, niva: 'C' }, token: FREE });
  ok('efter kod: låst moment öppet', r.status === 200, r);
  r = await call('redeem-code', { body: { kod: 'SIMON-TEST' }, token: FREE });
  ok('samma kod igen', r.status === 400 && r.data.fel === 'redan-inlost', r);
  // gräns för felaktiga kodförsök: 5 per 15 minuter, sedan 429 även för en giltig kod
  for (const k in require('../lib/db').db()._forsok) delete require('../lib/db').db()._forsok[k];
  for (let i = 0; i < 4; i++) await call('redeem-code', { body: { kod: 'FEL-KOD-' + i }, token: FREE });
  r = await call('redeem-code', { body: { kod: 'FEL-KOD-X' }, token: FREE });
  ok('femte felaktiga försöket svarar fortfarande ogiltig', r.status === 400 && r.data.fel === 'ogiltig', r);
  r = await call('redeem-code', { body: { kod: 'FEL-KOD-Y' }, token: FREE });
  ok('sjätte försöket: 429', r.status === 429 && r.data.fel === 'for-manga-forsok', r);
  r = await call('redeem-code', { body: { kod: 'SIMON-TEST' }, token: PREM });
  ok('gränsen gäller per elev', r.status === 200 && r.data.ok, r);

  // på Vercel går låtsasdatabasen aldrig att slå på
  process.env.VERCEL = '1'; delete process.env.SUPABASE_SERVICE_ROLE_KEY; nollstallFake();
  r = await call('generate-task', { body: { ...lastMoment }, token: PREM });
  ok('VERCEL + fake -> ingen låtsasdatabas', r.status === 503, r);
  delete process.env.VERCEL;

  // den riktiga Supabase-kopplingen: rätt anrop mot Auth och PostgREST (mot en låtsasserver lokalt)
  await riktigKoppling();

  // elevkoder: utöver 5 felaktiga per konto finns en gräns per IP (10 per timme), så att nya konton inte kringgår spärren
  const fdb = require('../lib/db').db();
  Object.keys(fdb._takt).forEach(k => delete fdb._takt[k]); Object.keys(fdb._forsok).forEach(k => delete fdb._forsok[k]);
  const koder = [];
  for (const [t, n] of [[FREE, 4], [PREM, 4], [OLD, 2]]) for (let i = 0; i < n; i++) koder.push((await call('redeem-code', { body: { kod: 'GISSA-' + i }, token: t })).status);
  r = await call('redeem-code', { body: { kod: 'GISSA-X' }, token: OLD });
  ok('elevkod: 10 försök från samma IP över tre konton, det 11:e stoppas', koder.every(x => x === 400) && r.status === 429 && r.data.fel === 'for-manga-forsok', [koder, r]);

  // regler för streak och pass
  ok('streak: första dagen', pass.nyStreak(0, null, '2026-12-15') === 1);
  ok('streak: samma dag', pass.nyStreak(3, '2026-12-15', '2026-12-15') === 3);
  ok('streak: dagen efter', pass.nyStreak(3, '2026-12-14', '2026-12-15') === 4);
  ok('streak: över månadsskifte', pass.nyStreak(3, '2026-11-30', '2026-12-01') === 4);
  ok('streak: uppehåll', pass.nyStreak(9, '2026-12-10', '2026-12-15') === 1);
  ok('pass: utgånget', !pass.harPass({ has_premium: true, premium_expires_at: '2020-01-01' }));
  ok('pass: has_premium false', !pass.harPass({ has_premium: false, premium_expires_at: '2999-01-01' }));
  ok('pass: aktivt', pass.harPass({ has_premium: true, premium_expires_at: '2999-01-01' }));
  ok('svensk dag efter midnatt', pass.idag(new Date('2026-12-15T23:30:00Z')) === '2026-12-16');

  if (errors) { console.log(errors + ' fel.'); process.exit(1); }
  console.log('API-testet: allt OK (config, generate-task, diagnostic, record-progress, redeem-code, streak).');
})().catch(e => { console.error(e); process.exit(1); });
