/* Betalda privatlektioner: paketkorten på Priser, bokningsformuläret (#lektion/<paket>) och tack-sidan (#lektion/tack).
 *
 * Priserna kommer från window.Lektionspaket, som byggs från lib/lektionspaket.json (samma fil som servern använder).
 * Servern räknar alltid fram priset själv; det som visas här är bara för eleven.
 * Man behöver inget konto. Är man inloggad skickar Konto.api() med inloggningen, så att bokningen syns på kontot. */
(function () {
  'use strict';

  var Lektion = window.Lektion = {};
  // Lektionsförsäljningen kan stängas av i lib/installningar.js (byggs till public/installningar.js).
  // Avstängt ritas varken priskort eller formulär; tack-sidan finns kvar för betalningar som redan är på väg.
  function lektionerPa() { return window.LEKTIONER_PA === true; }
  var LP = window.Lektionspaket || { minuter: 60, paket: [] };
  var SID = 'studycoach-lektion-session', FORM = 'studycoach-lektion-formular';
  var root = null, tackTok = 0;
  // villkor för paket enligt Simon (15 dec 2026); samma text står under priskorten i index.html
  var VILLKOR = 'Paketen gäller i 12 månader från köp. Fri ombokning fram till 24 timmar före lektion. 14 dagars ångerrätt på oanvända lektioner; vid senare avbrott återbetalas oanvända lektioner med avdrag för genomförda lektioner till styckpris (370 kr).';

  // Tillbaka från Stripe: ?lektion=klar&session_id=cs_... eller ?lektion=avbruten&paket=... skrivs om till hash-sidor
  // (innan routern i index.html läser adressen).
  (function () {
    var q = new URLSearchParams(location.search), l = q.get('lektion');
    if (!l) return;
    if (l === 'klar' && /^cs_[A-Za-z0-9_]+$/.test(q.get('session_id') || '')) { lagra(SID, q.get('session_id')); history.replaceState(null, '', location.pathname + '#lektion/tack'); }
    else if (l === 'avbruten') history.replaceState(null, '', location.pathname + '#lektion/' + (/^[a-z0-9_]+$/.test(q.get('paket') || '') ? q.get('paket') : 'single') + '/avbruten');
  })();

  function lagra(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function lasLagrat(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kr(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr'; }
  function hitta(id) { return LP.paket.filter(function (p) { return p.id === id; })[0] || null; }
  function lektioner(n) { return n === 1 ? '1 lektion' : n + ' lektioner'; }
  function perLektion(p) { return Math.round(p.pris / p.antal); }

  /* ---------- paketkorten på Priser ---------- */
  function ritaPriser() {
    var g = document.getElementById('lektion-paket');
    if (!g || g.getAttribute('data-ritad') || !lektionerPa()) return;
    var billigast = LP.paket.reduce(function (m, p) { return Math.min(m, perLektion(p)); }, Infinity), max = LP.paket.reduce(function (m, p) { return Math.max(m, perLektion(p)); }, 0);
    g.insertAdjacentHTML('beforeend', LP.paket.map(function (p) {
      var basta = p.antal > 1 && perLektion(p) === billigast && billigast < max;
      return '<div class="card' + (basta ? ' hl' : '') + '" style="padding:' + (basta ? 27 : 28) + 'px;gap:10px"><b style="font-size:18px">' + esc(p.namn) + '</b>' +
        '<span class="price">' + kr(p.pris) + '</span>' +
        '<span class="muted" style="font-size:15px">' + (p.antal === 1 ? LP.minuter + ' minuter' : p.antal + ' × ' + LP.minuter + ' min, ' + kr(perLektion(p)) + ' per lektion') + '</span>' +
        '<a class="btn btn-' + (basta ? 'p' : 'g') + ' btn-sm" href="#lektion/' + p.id + '" style="align-self:flex-start;margin-top:auto">Boka och betala</a></div>';
    }).join(''));
    g.setAttribute('data-ritad', '1');
  }

  /* ---------- bokningsformuläret ---------- */
  var FEL = {
    namn: 'Skriv ditt namn.', epost: 'Skriv en giltig e-postadress.', telefon: 'Skriv ett telefonnummer, t.ex. 070-123 45 67.',
    kurs: 'Skriv vilken kurs eller årskurs det gäller.', plats: 'Välj digitalt eller på plats.', tid: 'Skriv när det passar dig.',
    meddelande: 'Meddelandet får vara högst 1000 tecken.', paket: 'Välj ett paket.'
  };
  var SERVERFEL = {
    'ej-konfigurerad': 'Betalning är inte påslagen ännu. Boka gärna via kalendern eller sms så länge.',
    betalfel: 'Stripe svarade inte. Inget har dragits. Försök igen om en stund.',
    databasfel: 'Bokningen kunde inte sparas just nu. Försök igen om en stund.',
    natverk: 'Kunde inte nå servern. Kolla internetanslutningen och försök igen.'
  };
  var KURSER = ['Åk 7', 'Åk 8', 'Åk 9', 'Matte 1a', 'Matte 1b', 'Matte 1c', 'Matte 2a', 'Matte 2b', 'Matte 2c', 'Matte 3b', 'Matte 3c', 'Matte 4', 'Matte 5', 'Högskola/universitet'];

  function falt(id, label, input, hint) {
    return '<div class="lk-falt" id="lk-f-' + id + '"><label class="pl-lbl" for="lk-' + id + '">' + label + '</label>' + input +
      (hint ? '<small class="muted" id="lk-' + id + '-hint">' + hint + '</small>' : '') + '<small class="lk-fel" id="lk-' + id + '-fel" role="alert"></small></div>';
  }

  function viewForm(paketId, avbruten) {
    var p = hitta(paketId) || LP.paket[0];
    if (!p) { root.innerHTML = '<section><div class="wrap"><p>Inga lektionspaket är upplagda.</p></div></section>'; return; }
    document.title = 'Boka ' + p.namn.toLowerCase() + ' | Studycoach';
    var val = LP.paket.map(function (x) {
      return '<label class="lk-paket"><input type="radio" name="paket" value="' + x.id + '"' + (x.id === p.id ? ' checked' : '') + '>' +
        '<span><b>' + esc(x.namn) + '</b><small>' + kr(x.pris) + (x.antal > 1 ? ' · ' + kr(perLektion(x)) + '/lektion' : '') + '</small></span></label>';
    }).join('');
    root.innerHTML = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      '<nav class="pl-crumbs" aria-label="Var du är"><a href="#priser">Priser</a><span class="sep" aria-hidden="true">/</span><b aria-current="page">Boka lektion</b></nav>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><span class="eyebrow">Privatlektioner</span><h1 style="font-size:2.8rem">Boka och betala</h1>' +
      '<p class="lead" style="max-width:620px">Fyll i dina uppgifter och när det passar. Efter betalningen hör jag av mig inom 24 timmar så att vi bestämmer exakt tid. Inget konto behövs.</p></div>' +
      (avbruten ? '<p class="pl-note-s" role="status">Betalningen avbröts. Ingenting har dragits. Dina uppgifter finns kvar nedan.</p>' : '') +
      '<div class="lk-grid"><form class="card lk-form" id="lk-form" novalidate>' +
      '<fieldset class="lk-val"><legend class="pl-lbl">Paket</legend><div class="lk-paketrad">' + val + '</div></fieldset>' +
      falt('namn', 'Namn', '<input class="pl-inp" id="lk-namn" name="namn" autocomplete="name" maxlength="120" required>', 'Bokar du åt ditt barn? Skriv ditt namn här och elevens namn i meddelandet.') +
      '<div class="lk-tva">' + falt('epost', 'E-post', '<input class="pl-inp" id="lk-epost" name="epost" type="email" autocomplete="email" maxlength="254" required>') +
      falt('telefon', 'Telefon', '<input class="pl-inp" id="lk-telefon" name="telefon" type="tel" autocomplete="tel" maxlength="20" required>') + '</div>' +
      falt('kurs', 'Kurs eller nivå', '<input class="pl-inp" id="lk-kurs" name="kurs" list="lk-kurser" maxlength="80" placeholder="T.ex. Matte 2c" required><datalist id="lk-kurser">' +
        KURSER.map(function (k) { return '<option value="' + k + '">'; }).join('') + '</datalist>') +
      '<fieldset class="lk-falt" id="lk-f-plats"><legend class="pl-lbl">Var vill du ha lektionerna?</legend><div class="lk-radio">' +
        '<label><input type="radio" name="plats" value="digitalt" checked> Digitalt via Google Meet</label>' +
        '<label><input type="radio" name="plats" value="goteborg"> På plats i Göteborg</label></div>' +
        '<small class="muted">Utanför centrala Göteborg tillkommer 70 kr reseavgift per lektion, som betalas separat.</small><small class="lk-fel" id="lk-plats-fel" role="alert"></small></fieldset>' +
      falt('tid', 'Önskad dag och tid', '<input class="pl-inp" id="lk-tid" name="tid" maxlength="300" placeholder="T.ex. tisdagar efter 16 eller lördag förmiddag" required>') +
      falt('meddelande', 'Meddelande <small class="muted">(valfritt)</small>', '<textarea class="pl-inp lk-text" id="lk-meddelande" name="meddelande" rows="4" maxlength="1000" placeholder="Vad vill du ha hjälp med? Har du ett prov snart?"></textarea>') +
      '<div class="lk-honung" aria-hidden="true"><label for="lk-webbplats">Lämna tomt</label><input id="lk-webbplats" name="webbplats" tabindex="-1" autocomplete="off"></div>' +
      '<p class="pl-auth-msg bad" id="lk-msg" role="alert"></p>' +
      '<button type="submit" class="btn btn-p" id="lk-go">Gå vidare till betalning</button>' +
      '<small class="muted">Du betalar säkert hos Stripe. Kortuppgifterna hamnar aldrig hos Studycoach.</small></form>' +
      '<aside class="aside lk-sum" aria-live="polite" id="lk-sum"></aside></div></div></section>';

    var f = document.getElementById('lk-form');
    function summa() {
      var v = hitta(f.paket.value) || p;
      document.getElementById('lk-sum').innerHTML = '<span class="display" style="font-size:22px">' + esc(v.namn) + '</span>' +
        '<div class="kv"><span>Lektioner</span><span>' + v.antal + ' × ' + LP.minuter + ' min</span></div>' +
        (v.antal > 1 ? '<div class="kv"><span>Per lektion</span><span>' + kr(perLektion(v)) + '</span></div>' : '') +
        '<div class="kv lk-total"><span>Att betala</span><span>' + kr(v.pris) + '</span></div>' +
        '<span class="muted" style="font-size:14px">Engångsbetalning. ' + (v.antal > 1 ? VILLKOR + ' ' : 'Avbokning senast 24 timmar innan är kostnadsfri. ') + '<a href="#boka">Se avbokningsregler</a>.</span>' +
        '<span class="muted" style="font-size:14px">Ny elev? Börja gärna med en <a href="#intro">gratis introlektion</a>.</span>';
      history.replaceState(null, '', '#lektion/' + v.id + (avbruten ? '/avbruten' : ''));
    }
    Array.prototype.forEach.call(f.paket, function (r) { r.onchange = summa; });
    summa();

    // fyll i det som fanns (efter avbruten betalning) och e-posten för den som är inloggad
    var sparat = null; try { sparat = JSON.parse(lasLagrat(FORM) || 'null'); } catch (e) {}
    if (sparat) ['namn', 'epost', 'telefon', 'kurs', 'tid', 'meddelande'].forEach(function (k) { if (sparat[k]) f[k].value = sparat[k]; });
    if (sparat && sparat.plats) Array.prototype.forEach.call(f.plats, function (r) { r.checked = r.value === sparat.plats; });
    if (window.Konto) Konto.session().then(function (s) { if (s && s.user && !f.epost.value) f.epost.value = s.user.email || ''; }).catch(function () {});

    function visaFel(k, text) {
      var el = document.getElementById('lk-' + k + '-fel'), inp = document.getElementById('lk-' + k);
      if (el) el.textContent = text || '';
      if (inp) { if (text) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', 'lk-' + k + '-fel'); } else { inp.removeAttribute('aria-invalid'); inp.removeAttribute('aria-describedby'); } }
    }
    function data() {
      var plats = ''; Array.prototype.forEach.call(f.plats, function (r) { if (r.checked) plats = r.value; });
      return { paket: f.paket.value, namn: f.namn.value.trim(), epost: f.epost.value.trim(), telefon: f.telefon.value.trim(), kurs: f.kurs.value.trim(),
        plats: plats, tid: f.tid.value.trim(), meddelande: f.meddelande.value.trim(), webbplats: f.webbplats.value };
    }
    function kontroll(d) {   // samma regler som servern (lib/lektioner.js)
      var fel = {};
      if (d.namn.length < 2) fel.namn = 1;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.epost)) fel.epost = 1;
      if (!/^\+?[0-9 ()-]{7,20}$/.test(d.telefon)) fel.telefon = 1;
      if (d.kurs.length < 2) fel.kurs = 1;
      if (!d.plats) fel.plats = 1;
      if (d.tid.length < 2) fel.tid = 1;
      if (d.meddelande.length > 1000) fel.meddelande = 1;
      return Object.keys(fel);
    }
    ['namn', 'epost', 'telefon', 'kurs', 'tid', 'meddelande'].forEach(function (k) { f[k].addEventListener('input', function () { visaFel(k, ''); }); });
    var go = document.getElementById('lk-go'), msg = document.getElementById('lk-msg');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = data(), fel = kontroll(d);
      ['namn', 'epost', 'telefon', 'kurs', 'plats', 'tid', 'meddelande'].forEach(function (k) { visaFel(k, fel.indexOf(k) !== -1 ? FEL[k] : ''); });
      msg.textContent = '';
      if (fel.length) { var forsta = document.getElementById('lk-' + fel[0]) || f.querySelector('[name="' + fel[0] + '"]'); if (forsta) forsta.focus(); return; }
      var kopia = {}; for (var k in d) if (k !== 'webbplats') kopia[k] = d[k];
      lagra(FORM, JSON.stringify(kopia));
      go.disabled = true; go.textContent = 'Skickar dig till Stripe …';
      var anrop = window.Konto ? Konto.api('create-lesson-checkout', d)
        : fetch('/api/create-lesson-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
          .then(function (r) { return r.json().then(function (x) { return { status: r.status, data: x }; }); }, function () { return { status: 0, data: { fel: 'natverk' } }; });
      anrop.then(function (r) {
        if (r.status === 200 && r.data.url) { location.href = r.data.url; return; }
        go.disabled = false; go.textContent = 'Gå vidare till betalning';
        if (r.status === 400 && r.data.falt && FEL[r.data.falt]) { visaFel(r.data.falt, FEL[r.data.falt]); var el = document.getElementById('lk-' + r.data.falt); if (el) el.focus(); return; }
        msg.textContent = SERVERFEL[r.data && r.data.fel] || 'Något gick fel. Försök igen om en stund.';
      });
    };
  }

  /* ---------- tack-sidan ---------- */
  function viewTack() {
    var tok = ++tackTok, sid = lasLagrat(SID);
    document.title = 'Tack för din bokning | Studycoach';
    root.innerHTML = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      '<div style="display:flex;flex-direction:column;gap:10px"><span class="eyebrow">Privatlektioner</span><h1 style="font-size:2.8rem">Tack för din bokning</h1></div>' +
      '<div class="card pl-auth" id="lk-tack" aria-live="polite" style="max-width:560px;gap:12px"></div></div></section>';
    var box = document.getElementById('lk-tack'), start = Date.now();
    if (!sid) {
      box.innerHTML = '<b>Vi hittar ingen pågående betalning i den här webbläsaren.</b><span class="muted">Har du betalat får du en bekräftelse och jag hör av mig inom 24 timmar. Frågor? Mejla <a href="mailto:simon.segerstedt2@gmail.com">simon.segerstedt2@gmail.com</a>.</span>' +
        '<a class="btn btn-g btn-sm" href="#priser" data-lektion style="align-self:flex-start">Till priserna</a>';
      return;
    }
    box.innerHTML = '<div class="pl-spin" aria-hidden="true"></div><b>Vi bekräftar din betalning …</b><span class="muted">Det tar oftast några sekunder.</span>';
    function klart(x) {
      lagra(FORM, null);
      box.innerHTML = '<span class="pl-tag free" style="align-self:flex-start">Betalning mottagen</span>' +
        '<b style="font-size:20px">Tack, ' + esc(x.fornamn) + '! Din bokning är klar.</b>' +
        '<div class="kv"><span>Paket</span><span>' + esc(x.paket) + '</span></div><div class="kv"><span>Betalt</span><span>' + kr(x.belopp) + '</span></div>' +
        '<div class="kv"><span>Önskad tid</span><span>' + esc(x.tid) + '</span></div>' +
        '<span class="muted">Jag hör av mig <b>inom 24 timmar</b> för att spika exakt tid.' + (x.bekraftelse_skickad ? ' En bekräftelse har skickats till din e-post.' : '') + '</span>' +
        '<div class="pl-actions"><a class="btn btn-p btn-sm" href="#plugga">Plugga under tiden</a><a class="btn btn-g btn-sm" href="#hem">Till startsidan</a></div>';
    }
    function langsam() {
      box.innerHTML = '<b>Betalningen är på väg</b><span class="muted">Stripe har inte hunnit bekräfta ännu. Du behöver inte göra något: bokningen registreras automatiskt så fort det sker, och jag hör av mig inom 24 timmar. Har du frågor, mejla <a href="mailto:simon.segerstedt2@gmail.com">simon.segerstedt2@gmail.com</a>.</span>' +
        '<button type="button" class="btn btn-g btn-sm" id="lk-igen" style="align-self:flex-start">Kolla igen</button>';
      document.getElementById('lk-igen').onclick = function () { start = Date.now(); box.innerHTML = '<div class="pl-spin" aria-hidden="true"></div><b>Vi bekräftar din betalning …</b>'; titta(); };
    }
    function titta() {
      if (tok !== tackTok) return;
      fetch('/api/lesson-status?session_id=' + encodeURIComponent(sid), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) {
        if (tok !== tackTok) return;
        if (x && x.status === 'paid') return klart(x);
        if (Date.now() - start > 40000) return langsam();
        setTimeout(titta, 1500);
      }, function () { if (tok === tackTok) { if (Date.now() - start > 40000) langsam(); else setTimeout(titta, 3000); } });
    }
    titta();
  }

  Lektion.render = function (parts) {
    root = document.getElementById('lektion-root');
    if (!root) return;
    tackTok++;
    if (parts[0] === 'tack') return viewTack();
    if (!lektionerPa()) { root.innerHTML = ''; return; }
    viewForm(parts[0], parts[1] === 'avbruten');
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ritaPriser); else ritaPriser();
})();
