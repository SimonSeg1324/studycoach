/* En liten låtsas-Supabase för webbläsartestet: Auth (registrera, logga in, förnya, logga ut) och de tabeller och
 * databasfunktioner som sidan använder. Allt ligger i minnet. Reglerna för framsteg och pass kommer från lib/db.js.
 * Läsningar följer samma princip som RLS: en elev ser bara sina egna rader, och bara service-nyckeln får köra rpc. */
'use strict';
const http = require('http');
const crypto = require('crypto');
const SERVICE = 'service-e2e';

function starta(port) {
  const gammal = process.env.STUDYCOACH_FAKE_DB; process.env.STUDYCOACH_FAKE_DB = '1';
  const d = require('../../lib/db').db();
  if (gammal === undefined) delete process.env.STUDYCOACH_FAKE_DB; else process.env.STUDYCOACH_FAKE_DB = gammal;
  const konton = {}, tokens = {}, refresh = {}, nekade = [];
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const anv = k => ({ id: k.id, aud: 'authenticated', role: 'authenticated', email: k.email, identities: [{ id: k.id }], app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
  function session(k) {
    const exp = Math.floor(Date.now() / 1000) + 3600, t = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: k.id, exp, role: 'authenticated', n: crypto.randomUUID() }) + '.' + b64('e2e'), r = crypto.randomUUID();
    tokens[t] = k; refresh[r] = k;
    return { access_token: t, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: r, user: anv(k) };
  }
  const srv = http.createServer((req, res) => {
    let raw = ''; req.on('data', c => raw += c); req.on('end', async () => {
      const u = new URL(req.url, 'http://x'), b = raw ? JSON.parse(raw) : {};
      res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*, authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile'); res.setHeader('Access-Control-Allow-Methods', '*');
      res.setHeader('Content-Type', 'application/json');
      const svar = (s, o) => { res.statusCode = s; res.end(o === undefined ? '' : JSON.stringify(o)); };
      if (req.method === 'OPTIONS') return svar(204);
      const t = (req.headers.authorization || '').replace(/^Bearer /, ''), jag = tokens[t], service = t === SERVICE;
      const id = (u.searchParams.get('id') || u.searchParams.get('user_id') || '').replace(/^eq\./, '');
      if (u.pathname === '/auth/v1/signup') {
        if (konton[b.email]) return svar(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
        const k = konton[b.email] = { id: crypto.randomUUID(), email: b.email, password: b.password };
        d._profiler[k.id] = { id: k.id, email: k.email, has_premium: false, premium_expires_at: null, current_streak: 0, last_active_date: null, unlocked_via_code: null, renewal_reminder_sent: false };
        return svar(200, session(k));
      }
      if (u.pathname === '/auth/v1/token') {
        const k = u.searchParams.get('grant_type') === 'refresh_token' ? refresh[b.refresh_token] : konton[b.email] && konton[b.email].password === b.password && konton[b.email];
        return k ? svar(200, session(k)) : svar(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      }
      if (u.pathname === '/auth/v1/user') return jag ? svar(200, anv(jag)) : svar(403, { code: 403, msg: 'invalid JWT' });
      if (u.pathname === '/auth/v1/logout') { delete tokens[t]; return svar(204); }
      if (u.pathname.startsWith('/rest/v1/rpc/')) {
        if (!service) { nekade.push(u.pathname); return svar(403, { message: 'permission denied' }); }
        const f = u.pathname.split('/').pop();
        if (f === 'record_progress') return svar(200, await d.sparaFramsteg(b.p_user_id, b.p_course_id, b.p_topic_id, b.p_difficulty));
        if (f === 'redeem_student_code') return svar(200, await d.losInKod(b.p_user_id, b.p_code));
        if (f === 'grant_premium') return svar(200, await d.beviljaPass(b.p_user_id, b.p_session_id, b.p_customer_id, b.p_amount, b.p_currency, b.p_months));
      }
      if (req.method !== 'GET') { nekade.push(req.method + ' ' + u.pathname); return svar(403, { message: 'permission denied' }); }   // inga skrivpolicys
      const far = x => service || (jag && jag.id === x);
      if (u.pathname === '/rest/v1/profiles') return svar(200, Object.values(d._profiler).filter(p => (!id || p.id === id) && far(p.id)));
      if (u.pathname === '/rest/v1/user_progress') return svar(200, Object.entries(d._framsteg).map(([k, n]) => { const x = k.split('|'); return { user_id: x[0], course_id: x[1], topic_id: x[2], difficulty: x[3], solved_count: n }; }).filter(r => (!id || r.user_id === id) && far(r.user_id)));
      if (u.pathname === '/rest/v1/lesson_bookings') return svar(200, Object.values(d._bokningar).filter(r => r.user_id && far(r.user_id) && r.payment_status === 'paid'));
      svar(404, { message: 'okänd' });
    });
  });
  return new Promise(ok => srv.listen(port, '127.0.0.1', () => ok({ srv, d, konton, nekade })));
}
module.exports = { starta, SERVICE };
