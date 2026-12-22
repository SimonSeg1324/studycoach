// Kör: node tests/radera.test.js
// Radera kontot (api/delete-account.js): bara det egna kontot, bara med färsk inloggning och uttrycklig bekräftelse.
// Kontrollerar också anropen till den riktiga databaskopplingen, och att en ofärdig integritetspolicy inte kan publiceras.
'use strict';
process.env.STUDYCOACH_FAKE_DB = '1'; delete process.env.VERCEL;
const http = require('http'), path = require('path'), fs = require('fs');
const { spawnSync } = require('child_process');
const { db, nollstallFake } = require('../lib/db');
const { nyligenInloggad } = require('../lib/auth');
const ROT = path.join(__dirname, '..');
let fel = 0;
function ok(namn, v, extra) { if (!v) { fel++; console.log('FEL', namn, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)); } }
const nu = () => Math.floor(Date.now() / 1000);
const tok = (sub, amr) => { const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); return b({ alg: 'none' }) + '.' + b({ sub, amr }) + '.x'; };
const farsk = [{ method: 'password', timestamp: nu() - 5 }];
async function anropa(token, body, method = 'POST') {
  const res = { statusCode: 200, setHeader() {}, end(s) { this.body = s; } };
  await require('../api/delete-account')({ method, url: '/api/delete-account', headers: token ? { authorization: 'Bearer ' + token } : {}, body }, res);
  return { status: res.statusCode, data: JSON.parse(res.body) };
}
const JA = { bekrafta: 'RADERA' };

(async () => {
  /* färsk inloggning */
  const f = amr => nyligenInloggad(tok('x', amr));
  ok('färsk: lösenord, Google och mejllänk', ['password', 'oauth', 'otp', 'recovery'].every(m => f([{ method: m, timestamp: nu() }])));
  ok('gammal inloggning räcker inte', !f([{ method: 'password', timestamp: nu() - 601 }]));
  ok('förnyad token räcker inte', !f([{ method: 'password', timestamp: nu() - 9999 }, { method: 'token_refresh', timestamp: nu() }]));
  ok('framtida, saknad eller konstig amr räcker inte', ![[{ method: 'password', timestamp: nu() + 9999 }], [{ method: 'password', timestamp: '1' }], [null], ['password'], [], undefined, 'password'].some(f));
  ok('skräptoken räcker inte', !['', 'x', 'a.b.c', null].some(t => nyligenInloggad(t)));

  /* routen */
  const d = db(); const finns = id => !!d._profiler[id];
  await d.sparaFramsteg('elev-gratis', 'ak9', 'algebra/monster', 'E'); await d.sparaFramsteg('elev-premium', 'ak9', 'algebra/monster', 'E');
  await d.losInKod('elev-gratis', 'SIMON-TEST'); await d.beviljaPass('elev-gratis', 'cs_test_radera', 'cus_x', 14900, 'sek', 3);
  const bokning = { user_id: 'elev-gratis', customer_name: 'Elev E', customer_email: 'gratis@exempel.se', customer_phone: '0700000000', course_level: 'Ma 2c', preferred_time: 'tisdag', notes: 'hemligt', amount_sek: 2040 };
  const obetald = await d.skapaBokning(bokning), betald = await d.skapaBokning(bokning), annans = await d.skapaBokning(Object.assign({}, bokning, { user_id: 'elev-premium' })); await d.bokningBetald(betald.id);
  let r;
  r = await anropa(tok('elev-gratis', farsk), JA, 'GET'); ok('GET -> 405', r.status === 405);
  r = await anropa(null, JA); ok('utan inloggning -> 401', r.status === 401);
  r = await anropa(tok('finns-inte', farsk), JA); ok('okänt konto -> 401', r.status === 401);
  for (const b of [{}, { bekrafta: true }, { bekrafta: 'radera' }, null]) { r = await anropa(tok('elev-gratis', farsk), b === null ? '{trasig' : b); ok('utan bekräftelse -> 400', r.status === 400, r); }
  r = await anropa(tok('elev-gratis', [{ method: 'password', timestamp: nu() - 3600 }]), JA); ok('gammal inloggning -> 403', r.status === 403 && r.data.fel === 'logga-in-igen', r);
  ok('inget är raderat efter nekade försök', finns('elev-gratis') && Object.keys(d._bokningar).length === 3);
  r = await anropa(tok('elev-gratis', farsk), { bekrafta: 'RADERA', id: 'elev-premium', user_id: 'elev-premium' });
  ok('raderar det egna kontot, inte det i kroppen', r.status === 200 && !finns('elev-gratis') && finns('elev-premium'), r);
  ok('framsteg och koder borta, andras kvar', Object.keys(d._framsteg).join() === 'elev-premium|ak9|algebra/monster|E' && d._inlosta.size === 0);
  const b = d._bokningar[betald.id];
  ok('obetald bokning borta, andras orörd', !d._bokningar[obetald.id] && d._bokningar[annans.id].customer_phone === '0700000000');
  ok('betald bokning: bara kvittot kvar', b.user_id === null && b.amount_sek === 2040 && b.notes === null && [b.customer_phone, b.course_level, b.preferred_time].every(x => x === 'raderad'), b);
  ok('kvittot kvar utan koppling', d._betalningar.cs_test_radera && d._betalningar.cs_test_radera.user_id === null);
  r = await anropa(tok('elev-gratis', farsk), JA); ok('samma token efteråt -> 401', r.status === 401);
  nollstallFake();

  /* den riktiga kopplingen: rätt anrop i rätt ordning, och fel ger 502 utan att kontot raderas */
  const sett = []; let krasch = null, saknas = false;
  const srv = http.createServer((req, res) => {
    let kropp = ''; req.on('data', c => { kropp += c; }); req.on('end', () => {
      sett.push({ m: req.method, u: decodeURIComponent(req.url), kropp }); res.setHeader('Content-Type', 'application/json');
      if (krasch && krasch.test(req.method + ' ' + req.url)) { res.statusCode = 500; return res.end('{"message":"trasig"}'); }
      if (req.url === '/auth/v1/user') return res.end(JSON.stringify({ id: '33333333-3333-4333-8333-333333333333', email: 'r@exempel.se' }));
      if (req.url.startsWith('/auth/v1/admin/users/') && saknas) { res.statusCode = 404; return res.end('{"code":404,"error_code":"user_not_found","msg":"User not found"}'); }
      if (req.url.startsWith('/auth/v1/admin/users/')) return res.end('{}');
      res.statusCode = 204; res.end();
    });
  });
  await new Promise(k => srv.listen(0, '127.0.0.1', k));
  delete process.env.STUDYCOACH_FAKE_DB; process.env.SUPABASE_URL = 'http://127.0.0.1:' + srv.address().port; process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-test';
  r = await anropa(tok('33333333-3333-4333-8333-333333333333', farsk), JA); ok('riktig koppling: 200', r.status === 200, r);
  const ord = sett.map(x => x.m + ' ' + x.u.split('?')[0]).join(' | ');
  ok('ordning: bokningar först, kontot sist', ord === 'GET /auth/v1/user | DELETE /rest/v1/lesson_bookings | PATCH /rest/v1/lesson_bookings | GET /auth/v1/admin/users/33333333-3333-4333-8333-333333333333 | DELETE /auth/v1/admin/users/33333333-3333-4333-8333-333333333333', ord);
  ok('bara obetalda raderas, bara egna rader rörs', /user_id=eq\.33333333-3333-4333-8333-333333333333/.test(sett[1].u) && /payment_status=eq\.pending/.test(sett[1].u) && /user_id=eq\.33333333-3333-4333-8333-333333333333/.test(sett[2].u), sett);
  ok('hård radering', !/"should_soft_delete":true/.test(sett[4].kropp), sett[4]);
  const logg = [], ce = console.error; console.error = (...a) => logg.push(a.join(' '));
  for (const k of [/^DELETE \/rest/, /^PATCH/]) { sett.length = 0; krasch = k; r = await anropa(tok('33333333-3333-4333-8333-333333333333', farsk), JA); ok('databasfel -> 502 och kontot kvar', r.status === 502 && !sett.some(x => /admin/.test(x.u)), sett); }
  krasch = /admin/; r = await anropa(tok('33333333-3333-4333-8333-333333333333', farsk), JA); ok('fel vid raderingen -> 502', r.status === 502);
  console.error = ce; ok('inga personuppgifter i loggen', logg.length === 3 && !/exempel\.se|33333333-3333-4333-8333-333333333333/.test(logg.join()), logg);
  krasch = null; saknas = true; r = await anropa(tok('33333333-3333-4333-8333-333333333333', farsk), JA); ok('redan raderat räknas som klart', r.status === 200, r);
  srv.close();

  /* policyn: länkas överallt, och ett utkast stoppar bara produktionsbygget */
  const las = f => fs.readFileSync(path.join(ROT, f), 'utf8');
  const policy = las('public/integritetspolicy.html'), utkast = /\[FYLL I/.test(policy);
  const bygg = env => spawnSync(process.execPath, [path.join(ROT, 'scripts', 'bygg-katalog.js')], { env: Object.assign({ PATH: process.env.PATH }, env), encoding: 'utf8' });
  ok('utkast stoppar produktionen, färdig policy gör det inte', (bygg({ VERCEL: '1', VERCEL_ENV: 'production' }).status !== 0) === utkast);
  ok('preview och lokalt byggs', bygg({ VERCEL: '1', VERCEL_ENV: 'preview' }).status === 0 && bygg({}).status === 0);
  ok('policyn länkas i sidfoten, på kontosidan och i sajtkartan', /<footer>[\s\S]*integritetspolicy\.html/.test(las('public/index.html')) && (las('public/plugga/plugga.js').match(/\/integritetspolicy\.html/g) || []).length >= 3 && /integritetspolicy/.test(las('public/sitemap.xml')));

  if (fel) { console.log(fel + ' fel.'); process.exit(1); }
  console.log('Raderingstestet: allt OK (färsk inloggning, bara eget konto, bokningar och kvitton, fel halvvägs, policyspärr).');
})().catch(e => { console.error(e); process.exit(1); });
