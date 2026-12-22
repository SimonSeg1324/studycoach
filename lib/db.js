/* Allt som API-routerna behöver från Supabase, samlat på ett ställe:
 *   anvandare(token)      -> {id, email} eller null (verifierar JWT:n hos Supabase Auth)
 *   profil(id)            -> raden i profiles eller null
 *   sparaFramsteg(...)    -> {current_streak, solved_count, ...} (databasfunktionen record_progress)
 *   losInKod(id, kod)     -> {ok, fel?, premium_expires_at?} (databasfunktionen redeem_student_code)
 *   raderaKonto(id)       -> tar bort kontot och elevens uppgifter
 *
 * På riktigt används service_role-nyckeln, som bara finns på servern (miljövariabel på Vercel).
 * För lokal utveckling och tester finns en låtsasdatabas i minnet (STUDYCOACH_FAKE_DB=1), som följer
 * samma regler som SQL-funktionerna. Den går aldrig att slå på på Vercel. */
'use strict';
const { idag, nyStreak } = require('./pass');

const RENSAD_BOKNING = { customer_phone: 'raderad', course_level: 'raderad', preferred_time: 'raderad', notes: null };

let riktig = null;
function skapaRiktig() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const { createClient } = require('@supabase/supabase-js');
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    async anvandare(token) {
      const { data, error } = await sb.auth.getUser(token);
      // 4xx = ogiltig eller utgången token -> inte inloggad. Annat (nätverk, 5xx) -> fel, så att routen svarar 502.
      if (error) { if (error.status >= 400 && error.status < 500) return null; throw error; }
      if (!data || !data.user) return null;
      return { id: data.user.id, email: data.user.email };
    },
    async profil(id) {
      const { data, error } = await sb.from('profiles').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data;
    },
    async sparaFramsteg(id, kurs, amne, niva) {
      const { data, error } = await sb.rpc('record_progress', { p_user_id: id, p_course_id: kurs, p_topic_id: amne, p_difficulty: niva });
      if (error) throw error;
      return data;
    },
    async losInKod(id, kod) {
      const { data, error } = await sb.rpc('redeem_student_code', { p_user_id: id, p_code: kod });
      if (error) throw error;
      return data;
    },
    async beviljaPass(id, sessionId, kundId, belopp, valuta, manader) {
      const { data, error } = await sb.rpc('grant_premium', { p_user_id: id, p_session_id: sessionId, p_customer_id: kundId || null,
        p_amount: belopp, p_currency: valuta, p_months: manader || 3 });
      if (error) throw error;
      return data;
    },
    // profiler som ska få påminnelse: pass som går ut inom 'dagar' dagar och som inte redan fått mejl
    async paminnelseKandidater(nu, dagar) {
      const till = new Date(nu.getTime() + dagar * 864e5).toISOString();
      const { data, error } = await sb.from('profiles').select('id,email,premium_expires_at')
        .eq('has_premium', true).eq('renewal_reminder_sent', false)
        .gt('premium_expires_at', nu.toISOString()).lte('premium_expires_at', till)
        .order('premium_expires_at').limit(500);
      if (error) throw error;
      return data || [];
    },
    async markeraPaminnelse(id) {
      const { error } = await sb.from('profiles').update({ renewal_reminder_sent: true }).eq('id', id);
      if (error) throw error;
    },
    /* Raderar kontot. Profil, framsteg, inlösta koder och kodförsök försvinner med kontot (on delete cascade).
     * Bokningar gör inte det (user_id blir tom), så de städas först: obetalda tas bort, i betalda töms det som inte hör till
     * kvittot. Kvittoraderna (payments) blir kvar utan koppling till kontot. */
    async raderaKonto(id) {
      let r = await sb.from('lesson_bookings').delete().eq('user_id', id).eq('payment_status', 'pending');
      if (r.error) throw r.error;
      r = await sb.from('lesson_bookings').update(RENSAD_BOKNING).eq('user_id', id);
      if (r.error) throw r.error;
      const { error } = await sb.auth.admin.deleteUser(id);
      if (error && error.status !== 404) throw error;
    },
    // ---- lektionsbokningar ----
    async skapaBokning(rad) {
      const { data, error } = await sb.from('lesson_bookings').insert(rad).select('*').single();
      if (error) throw error;
      return data;
    },
    async uppdateraBokning(id, falt) {
      const { error } = await sb.from('lesson_bookings').update(falt).eq('id', id);
      if (error) throw error;
    },
    // pending -> paid i ett enda villkorat anrop. -> {rad, ny} där ny = det var detta anrop som markerade betald. null = finns inte.
    async bokningBetald(id) {
      const { data, error } = await sb.from('lesson_bookings').update({ payment_status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', id).eq('payment_status', 'pending').select('*');
      if (error) throw error;
      if (data && data.length) return { rad: data[0], ny: true };
      const r = await sb.from('lesson_bookings').select('*').eq('id', id).maybeSingle();
      if (r.error) throw r.error;
      return r.data ? { rad: r.data, ny: false } : null;
    },
    async bokningPaSession(sessionId) {
      const { data, error } = await sb.from('lesson_bookings').select('*').eq('stripe_session_id', sessionId).maybeSingle();
      if (error) throw error;
      return data;
    }
  };
}

/* ---------- låtsasdatabas för lokal utveckling och tester ---------- */
// Token i låtsasläget: en osignerad JWT där "sub" är elevens id (samma form som Supabase använder).
function lasSub(token) {
  try { return JSON.parse(Buffer.from(String(token).split('.')[1], 'base64url').toString()).sub || null; } catch (e) { return null; }
}
function skapaFake() {
  const om3man = () => { const d = new Date(); d.setMonth(d.getMonth() + 3); return d.toISOString(); };
  const profiler = {
    'elev-gratis': { id: 'elev-gratis', email: 'gratis@exempel.se', has_premium: false, premium_expires_at: null, current_streak: 0, last_active_date: null, unlocked_via_code: null },
    'elev-premium': { id: 'elev-premium', email: 'premium@exempel.se', has_premium: true, premium_expires_at: om3man(), current_streak: 2, last_active_date: null, unlocked_via_code: null },
    'elev-utgangen': { id: 'elev-utgangen', email: 'utgangen@exempel.se', has_premium: true, premium_expires_at: '2026-01-01T00:00:00Z', current_streak: 0, last_active_date: null, unlocked_via_code: null }
  };
  const framsteg = {};
  const koder = { 'SIMON-TEST': { code: 'SIMON-TEST', is_active: true, max_uses: null, used_count: 0, valid_months: 3 } };
  const inlosta = new Set();   // 'elev|KOD', som tabellen code_redemptions
  const betalningar = {};      // som tabellen payments
  const bokningar = {};        // som tabellen lesson_bookings
  const forsok = {};           // som tabellen code_attempts: elev -> tidpunkter för felaktiga kodförsök
  return {
    _forsok: forsok, _bokningar: bokningar, _betalningar: betalningar, _profiler: profiler, _framsteg: framsteg, _koder: koder, _inlosta: inlosta,
    async anvandare(token) { const id = lasSub(token); return id && profiler[id] ? { id, email: profiler[id].email } : null; },
    async profil(id) { return profiler[id] || null; },
    async sparaFramsteg(id, kurs, amne, niva) {
      const p = profiler[id]; if (!p) throw new Error('profil saknas');
      const dag = idag();
      p.current_streak = nyStreak(p.current_streak, p.last_active_date, dag);
      if (!p.last_active_date || p.last_active_date < dag) p.last_active_date = dag;
      const k = [id, kurs, amne, niva].join('|');
      framsteg[k] = (framsteg[k] || 0) + 1;
      return { current_streak: p.current_streak, last_active_date: dag, solved_count: framsteg[k] };
    },
    async losInKod(id, kod) {
      // samma gräns som SQL-funktionen: högst 5 felaktiga försök per 15 minuter
      const nu = Date.now(), f = (forsok[id] = (forsok[id] || []).filter(t => nu - t < 15 * 60e3));
      if (f.length >= 5) return { ok: false, fel: 'for-manga-forsok' };
      const r = await this._losInKod(id, kod);
      if (!r.ok && r.fel !== 'profil-saknas') f.push(nu);
      return r;
    },
    async _losInKod(id, kod) {
      const norm = String(kod || '').trim().toUpperCase(), c = koder[norm], p = profiler[id];
      if (!c || !c.is_active) return { ok: false, fel: 'ogiltig' };
      if (c.max_uses != null && c.used_count >= c.max_uses) return { ok: false, fel: 'forbrukad' };
      if (!p) return { ok: false, fel: 'profil-saknas' };
      if (inlosta.has(id + '|' + norm)) return { ok: false, fel: 'redan-inlost' };
      const d = new Date(); d.setMonth(d.getMonth() + c.valid_months);
      let until = d.toISOString();
      if (p.has_premium && p.premium_expires_at && p.premium_expires_at > until) until = p.premium_expires_at;
      c.used_count++; inlosta.add(id + '|' + norm);
      Object.assign(p, { has_premium: true, premium_expires_at: until, unlocked_via_code: norm });
      return { ok: true, premium_expires_at: until, valid_months: c.valid_months };
    },
    async beviljaPass(id, sessionId, kundId, belopp, valuta, manader) {
      const p = profiler[id];
      if (!p) return { ok: false, fel: 'profil-saknas' };
      if (betalningar[sessionId]) return { ok: true, dubblett: true, premium_expires_at: p.premium_expires_at };
      betalningar[sessionId] = { user_id: id, amount: belopp, currency: valuta, months: manader || 3 };
      const nu = new Date(), start = p.premium_expires_at && new Date(p.premium_expires_at) > nu ? new Date(p.premium_expires_at) : nu;
      start.setMonth(start.getMonth() + (manader || 3));
      Object.assign(p, { has_premium: true, premium_expires_at: start.toISOString(), renewal_reminder_sent: false,
        stripe_customer_id: kundId || p.stripe_customer_id || null });
      return { ok: true, dubblett: false, premium_expires_at: p.premium_expires_at };
    },
    async paminnelseKandidater(nu, dagar) {
      const till = nu.getTime() + dagar * 864e5;
      return Object.values(profiler).filter(p => p.has_premium && !p.renewal_reminder_sent && p.premium_expires_at &&
        Date.parse(p.premium_expires_at) > nu.getTime() && Date.parse(p.premium_expires_at) <= till)
        .map(p => ({ id: p.id, email: p.email, premium_expires_at: p.premium_expires_at }));
    },
    async markeraPaminnelse(id) { if (profiler[id]) profiler[id].renewal_reminder_sent = true; },
    async raderaKonto(id) {
      Object.keys(bokningar).forEach(k => {
        const b = bokningar[k]; if (b.user_id !== id) return;
        if (b.payment_status === 'pending') delete bokningar[k]; else Object.assign(b, RENSAD_BOKNING, { user_id: null });
      });
      Object.values(betalningar).forEach(b => { if (b.user_id === id) b.user_id = null; });
      Object.keys(framsteg).forEach(k => { if (k.split('|')[0] === id) delete framsteg[k]; });
      inlosta.forEach(k => { if (k.split('|')[0] === id) inlosta.delete(k); });
      delete forsok[id]; delete profiler[id];
    },
    async skapaBokning(rad) {
      const id = require('crypto').randomUUID();
      bokningar[id] = Object.assign({ id, user_id: null, notes: null, stripe_session_id: null, payment_status: 'pending', paid_at: null,
        customer_email_sent: false, owner_email_sent: false, created_at: new Date().toISOString() }, rad, { id });
      return Object.assign({}, bokningar[id]);
    },
    async uppdateraBokning(id, falt) { if (bokningar[id]) Object.assign(bokningar[id], falt); },
    async bokningBetald(id) {
      const b = bokningar[id];
      if (!b) return null;
      if (b.payment_status === 'pending') { Object.assign(b, { payment_status: 'paid', paid_at: new Date().toISOString() }); return { rad: Object.assign({}, b), ny: true }; }
      return { rad: Object.assign({}, b), ny: false };
    },
    async bokningPaSession(sid) { const b = Object.values(bokningar).find(x => x.stripe_session_id === sid); return b ? Object.assign({}, b) : null; }
  };
}

let fake = null;
// null = Supabase är inte konfigurerat (miljövariablerna saknas)
function db() {
  if (process.env.STUDYCOACH_FAKE_DB === '1' && !process.env.VERCEL) return fake || (fake = skapaFake());
  return riktig || (riktig = skapaRiktig());
}
// bara för tester: nollställ låtsasdatabasen
function nollstallFake() { fake = null; }

module.exports = { db, nollstallFake, lasSub, RENSAD_BOKNING };
