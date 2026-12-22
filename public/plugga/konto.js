/* Konto och server: inloggning med Supabase Auth och anrop till API-routerna (/api/...).
 *
 * Supabase-biblioteket (vendor/supabase.min.js, ca 57 KB komprimerat) laddas först när det behövs:
 * på kontosidan, i ett låst moment eller när det redan finns en sparad inloggning. Gratis besökare
 * som bara gör nivåtestet laddar det aldrig.
 *
 * Säkerhet: allt här är bara för att visa rätt saker. Det är servern som avgör vem som får uppgifter
 * (has_premium kontrolleras i /api/generate-task) och databasens RLS som avgör vem som får läsa vad. */
(function () {
  'use strict';

  var Konto = window.Konto = {};
  var cfgP = null, klientP = null, sb = null, session = null, profilP = null, lyssnare = [];
  var VANTANDE_KOD = 'studycoach-elevkod';
  var FORE_KOP = 'studycoach-fore-kop', FRAN = 'studycoach-fran', TILLBAKA = 'studycoach-tillbaka';

  // Tillbaka från Stripe: /?betalning=klar eller ?betalning=avbruten skrivs om till sidorna #plugga/tack och #plugga/kop.
  // Görs direkt här, innan routern i index.html läser adressen.
  (function () {
    var m = /[?&]betalning=(klar|avbruten)/.exec(location.search);
    if (m) history.replaceState(null, '', location.pathname + (m[1] === 'klar' ? '#plugga/tack' : '#plugga/kop/avbruten'));
  })();

  // Tillbaka från Google eller från en länk i ett mejl, men med ett fel (avbrutet, för gammal länk): ?error=... och/eller #error=...
  // Bara felkoden används. Texten i adressen kan vem som helst skriva, så den visas aldrig.
  var returfel = null;
  (function () {
    var f = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
    var kod = f.get('error') || h.get('error');
    if (!kod) return;
    var orsak = f.get('error_code') || h.get('error_code');
    returfel = orsak === 'otp_expired' ? 'gammal-lank' : kod === 'access_denied' ? 'avbruten' : 'misslyckad';
    history.replaceState(null, '', location.pathname + '#plugga/konto');
  })();
  // Felet visas en gång.
  Konto.returfel = function () { var r = returfel; returfel = null; return r; };

  function config() {
    if (!cfgP) {
      cfgP = fetch('/api/config').then(function (r) { return r.ok ? r.json() : { konfigurerad: false }; })
        .catch(function () { return { konfigurerad: false }; });
    }
    return cfgP;
  }

  function laddaSkript(src) {
    return new Promise(function (ok, fel) {
      var s = document.createElement('script');
      s.src = src; s.async = true; s.onload = ok; s.onerror = fel;
      document.head.appendChild(s);
    });
  }

  // Finns det en sparad inloggning i webbläsaren? (Supabase sparar den som sb-<projekt>-auth-token.)
  function sparadSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) { if (/^sb-.+-auth-token$/.test(localStorage.key(i))) return true; }
    } catch (e) {}
    return false;
  }
  // Tillbaka från Google eller från en länk i ett mejl: ?code=... i adressen. Läses en gång vid start, eftersom
  // Supabase-biblioteket tar bort koden ur adressen så fort den är använd.
  var kodVidStart = /[?&]code=/.test(location.search), nyttLosenVidStart = /[?&]nytt-losenord=1/.test(location.search);

  // Supabase-klienten, eller null om inloggning inte är konfigurerad på servern.
  Konto.klient = function () {
    if (klientP) return klientP;
    klientP = config().then(function (c) {
      if (!c.konfigurerad) return null;
      return laddaSkript('vendor/supabase.min.js').then(function () {
        sb = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, {
          auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        sb.auth.onAuthStateChange(function (handelse, s) {
          var bytt = (s && s.user && s.user.id) !== (session && session.user && session.user.id);
          session = s;
          if (!bytt && handelse !== 'SIGNED_OUT') return;   // t.ex. förnyad token: inget att rita om
          profilP = null;
          lyssnare.forEach(function (fn) { try { fn(s, handelse); } catch (e) {} });
        });
        return sb.auth.getSession().then(function (r) {
          session = r.data.session;
          if (kodVidStart) {
            kodVidStart = false;
            if (!session) returfel = nyttLosenVidStart ? 'annan-webblasare' : 'ej-klar';   // koden var förbrukad eller hör till en annan webbläsare
            if (session && nyttLosenVidStart) fickBytaLosen = true;
            // städa adressen efter inloggningen och gå till kontosidan (eller till "välj nytt lösenord")
            history.replaceState(null, '', location.pathname + (session && nyttLosenVidStart ? '#plugga/konto/nytt-losenord' : '#plugga/konto'));
            window.dispatchEvent(new HashChangeEvent('hashchange'));
          }
          return sb;
        });
      });
    }).catch(function () { return null; });
    return klientP;
  };

  // Lägena (lib/installningar.js på servern). De kommer från installningar.js. Saknas filen räknas allt som gratis och alla köp som avstängda.
  // Det styr bara vad som visas: servern nekar köp och låsta uppgifter oavsett vad som står här.
  Konto.gratislage = function () { return window.GRATISLAGE !== false; };
  Konto.betalning = function () { return Promise.resolve(window.PASSKOP_PA === true); };   // inte /api/config: det svaret cachas i fem minuter

  Konto.konfigurerad = function () { return config().then(function (c) { return !!c.konfigurerad; }); };

  // Inloggad session eller null. Laddar inte biblioteket i onödan.
  Konto.session = function () {
    if (!klientP && !sparadSession() && !kodVidStart) return Promise.resolve(null);
    return Konto.klient().then(function () { return session; });
  };
  Konto.arInloggad = function () { return !!session; };
  Konto.pa = function (fn) { lyssnare.push(fn); };

  // Elevens profil (läses direkt från databasen; RLS gör att man bara ser sin egen rad).
  Konto.profil = function (tvinga) {
    if (tvinga) profilP = null;
    if (profilP) return profilP;
    profilP = Konto.session().then(function (s) {
      if (!s) return null;
      return sb.from('profiles').select('email,has_premium,premium_expires_at,unlocked_via_code,current_streak,last_active_date').eq('id', s.user.id).maybeSingle()
        .then(function (r) { if (r.error) throw r.error; return r.data; });
    });
    profilP.catch(function () { profilP = null; });
    return profilP;
  };

  // Framsteg per moment och nivå (bara elevens egna rader, tack vare RLS).
  Konto.framsteg = function () {
    return Konto.session().then(function (s) {
      if (!s) return [];
      return sb.from('user_progress').select('course_id,topic_id,difficulty,solved_count,updated_at').eq('user_id', s.user.id)
        .then(function (r) { if (r.error) throw r.error; return r.data || []; });
    });
  };

  // Elevens betalda lektionsbokningar (RLS: bara egna rader).
  Konto.lektioner = function () {
    return Konto.session().then(function (s) {
      if (!s) return [];
      return sb.from('lesson_bookings').select('id,package_type,lessons_total,amount_sek,preferred_time,meeting_place,paid_at,created_at')
        .eq('user_id', s.user.id).eq('payment_status', 'paid').order('created_at', { ascending: false })
        .then(function (r) { if (r.error) throw r.error; return r.data || []; });
    });
  };

  // Samma regel som servern: has_premium och ett slutdatum i framtiden.
  Konto.harPass = function (p) { return !!(p && p.has_premium && p.premium_expires_at && new Date(p.premium_expires_at).getTime() > Date.now()); };
  // Hela dagar kvar av passet (0 om det saknas eller gått ut). Rundas uppåt: 0,2 dygn kvar = 1 dag.
  Konto.dagarKvar = function (p) { return Konto.harPass(p) ? Math.max(0, Math.ceil((new Date(p.premium_expires_at).getTime() - Date.now()) / 864e5)) : 0; };

  // Streaken som den ser ut idag: har eleven missat en hel dag är den bruten (0).
  function svDatum(d) { return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  Konto.streakIdag = function (p) {
    if (!p || !p.last_active_date || !p.current_streak) return 0;
    // igår = dagens svenska datum minus en kalenderdag (inte minus 24 timmar, som blir fel vid sommartid)
    var d = new Date(svDatum(new Date()) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1);
    return p.last_active_date >= d.toISOString().slice(0, 10) ? p.current_streak : 0;
  };
  Konto.idag = function () { return svDatum(new Date()); };

  /* ---------- inloggning ---------- */
  function tillbaka() { return location.origin + location.pathname; }
  Konto.loggaIn = function (epost, losen) {
    return Konto.klient().then(function (c) { return c.auth.signInWithPassword({ email: epost, password: losen }); });
  };
  Konto.registrera = function (epost, losen) {
    return Konto.klient().then(function (c) { return c.auth.signUp({ email: epost, password: losen, options: { emailRedirectTo: tillbaka() } }); });
  };
  // Supabase avslöjar inte om en adress redan är registrerad (skydd mot att gissa konton). Med
  // e-postbekräftelse påslagen svarar signUp då med en användare utan identiteter och skickar inget mejl.
  Konto.finnsRedan = function (r) {
    var u = r && r.data && r.data.user;
    return !!(u && !r.data.session && Array.isArray(u.identities) && u.identities.length === 0);
  };
  Konto.googlePa = function () { return window.GOOGLE_PA === true; };
  // Bara namn, e-post och profilbild begärs (Supabase standard). select_account: på en delad skoldator väljer eleven alltid konto.
  Konto.google = function () {
    return Konto.klient().then(function (c) {
      return c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: tillbaka(), queryParams: { prompt: 'select_account' } } });
    });
  };
  Konto.glomtLosen = function (epost) {
    return Konto.klient().then(function (c) { return c.auth.resetPasswordForEmail(epost, { redirectTo: tillbaka() + '?nytt-losenord=1' }); });
  };
  // Lösenordet byts bara via länken i mejlet. Annars kunde den som hittar en inloggad skoldator byta det och ta över kontot.
  // Det här döljer bara sidan: det riktiga skyddet är Supabase-inställningen i INTEGRITET.md.
  var fickBytaLosen = false;
  Konto.farBytaLosen = function () { return fickBytaLosen; };
  Konto.nyttLosen = function (losen) {
    return Konto.klient().then(function (c) { return c.auth.updateUser({ password: losen }); });
  };
  // Raderar kontot: ny inloggning med lösenordet, sedan servern. Svarar {ok:true} eller {fel}. Konton utan lösenord (Google)
  // skickas direkt till servern, som kräver att inloggningen är högst tio minuter gammal.
  Konto.harLosen = function () {
    var a = session && session.user && session.user.app_metadata, p = a && a.providers;
    return !Array.isArray(p) || p.indexOf('email') !== -1;
  };
  Konto.radera = function (losen) {
    return Konto.klient().then(function (c) {
      if (!session) return { fel: 'inte-inloggad' };
      return (Konto.harLosen() ? c.auth.signInWithPassword({ email: session.user.email, password: losen }) : Promise.resolve({})).then(function (r) {
        if (r.error) return { fel: r.error.status === 400 ? 'fel-losen' : r.error.status === 429 ? 'for-manga-forsok' : 'inloggning' };
        return Konto.api('delete-account', { bekrafta: 'RADERA' }).then(function (s) {
          if (s.status !== 200) return { fel: s.status === 401 || s.status === 403 ? s.data && s.data.fel : 'oklart' };
          return c.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { Konto.rensaLokalt(); return { ok: true }; });
        });
      });
    }).catch(function () { return { fel: 'inloggning' }; });
  };
  // Tar bort allt som sidan har sparat i den här webbläsaren: framsteg, vald nivå, senaste moment och inloggning.
  Konto.rensaLokalt = function () {
    [window.localStorage, window.sessionStorage].forEach(function (s) {
      try { Object.keys(s).forEach(function (k) { if (/^studycoach-|^sb-.+-auth-token/.test(k)) s.removeItem(k); }); } catch (e) {}
    });
  };
  Konto.loggaUt = function () {
    return Konto.klient().then(function (c) { profilP = null; return c && c.auth.signOut(); });
  };

  /* ---------- API ---------- */
  // -> {status, data}. Skickar med inloggningens JWT om eleven är inloggad.
  Konto.api = function (vag, kropp) {
    return Konto.session().then(function (s) {
      var h = { 'Content-Type': 'application/json' };
      if (s) h.Authorization = 'Bearer ' + s.access_token;
      return fetch('/api/' + vag, kropp === undefined ? { headers: h } : { method: 'POST', headers: h, body: JSON.stringify(kropp) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; });
    }, function () { return { status: 0, data: { fel: 'natverk' } }; });
  };

  /* ---------- köp ---------- */
  function lagra(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function lasLagrat(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  Konto.foreKop = function () { return lasLagrat(FORE_KOP); };
  Konto.glomForeKop = function () { lagra(FORE_KOP, null); };
  // sidan eleven var på när hen möttes av betalväggen, så att "Fortsätt plugga" tar hen tillbaka
  Konto.sparaFran = function (hash) { lagra(FRAN, hash); };
  Konto.fran = function () { return lasLagrat(FRAN); };
  // dit eleven ska skickas efter inloggningen (t.ex. köpsidan)
  Konto.sparaTillbaka = function (hash) { lagra(TILLBAKA, hash); };
  Konto.tillbaka = function () { var h = lasLagrat(TILLBAKA); lagra(TILLBAKA, null); return h; };
  // Skapar en Stripe Checkout-session och skickar eleven dit. Svarar {fel} om något går snett (annars lämnar sidan).
  var kopP = null;
  Konto.kop = function () {
    if (kopP) return kopP;
    kopP = Konto.profil(true).then(function (p) {
      lagra(FORE_KOP, (p && p.premium_expires_at) || '');   // för att tack-sidan ska se att slutdatumet flyttats
      return Konto.api('create-checkout', {});
    }).then(function (r) {
      if (r.status === 200 && r.data.url) { location.href = r.data.url; return new Promise(function () {}); }
      kopP = null;
      return { fel: (r.data && r.data.fel) || 'okant' };
    }, function () { kopP = null; return { fel: 'natverk' }; });
    return kopP;
  };

  // Elevkod som skrevs in innan eleven loggade in löses in direkt efter inloggningen.
  Konto.sparaKod = function (kod) { try { sessionStorage.setItem(VANTANDE_KOD, kod); } catch (e) {} };
  Konto.vantandeKod = function () { try { return sessionStorage.getItem(VANTANDE_KOD); } catch (e) { return null; } };
  Konto.glomKod = function () { try { sessionStorage.removeItem(VANTANDE_KOD); } catch (e) {} };
  // Samma kod skickas bara en gång åt gången.
  var losP = {};
  Konto.losInKod = function (kod) {
    var k = String(kod).trim().toUpperCase();
    if (losP[k]) return losP[k];
    losP[k] = Konto.api('redeem-code', { kod: k }).then(function (r) {
      delete losP[k];
      if (r.status === 200 && r.data.ok) profilP = null;
      return r;
    });
    return losP[k];
  };
  // Koden som skrevs in före inloggningen löses in EN gång. Ritas kontosidan om strax efter
  // (t.ex. av inloggningshändelsen) får den samma resultat i stället för att skicka koden igen.
  var vantande = null;
  Konto.losInVantande = function () {
    if (Konto.gratislage()) return null;   // koden sparas: den ska inte börja räknas ner när allt ändå är gratis
    var kod = Konto.vantandeKod();
    if (kod) { Konto.glomKod(); vantande = { kod: kod, tid: Date.now(), p: Konto.losInKod(kod) }; }
    return vantande && Date.now() - vantande.tid < 15000 ? vantande : null;
  };

  // Starta direkt om det finns en sparad inloggning eller om eleven kommer tillbaka från inloggningen.
  if (sparadSession() || kodVidStart) Konto.klient();
})();
