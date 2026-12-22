/* Pluggverktyget på Studycoach – det som körs i webbläsaren.
 *
 * Kurser, områden, moment och teori kommer från katalogen (plugga/katalog.js, byggd från lib/innehall).
 * Uppgifterna skapas på servern: /api/generate-task (övningskortet) och /api/diagnostic (nivåtestet).
 * Generatorerna skickas alltså aldrig hit; webbläsaren får färdiga uppgifter som JSON:
 *   q        frågan (HTML med $tex$)
 *   svar     [{etikett, v, tol, efter}]  sifferfält (v = rätt värde, tol = tillåten avvikelse)
 *   oordnad  true om fältens ordning inte spelar roll (t.ex. två rötter)
 *   val      ['alt A', 'alt B', ...] flervalsalternativ, ratt = index för rätt svar
 *   format   kort text om hur man svarar
 *   tips     ledtråd, eller en lista med stegvisa ledtrådar
 *   losning  fullständig lösning (HTML/tex), gärna som steg i en <ol>
 *
 * Gratisläget (window.GRATISLAGE, från lib/installningar.js): allt är öppet utan inloggning, inget om pass eller köp visas.
 * Annars: ett introduktionsmoment per kurs (m.gratis) och nivåtestet är gratis, övriga moment kräver ett aktivt pass.
 * Inloggning och pass hanteras i plugga/konto.js. Servern avgör alltid vad eleven får. */
(function () {
  'use strict';

  var Plugga = window.Plugga = { kurser: (window.PluggaKatalog || {}).kurser || [], H: {} };
  function lektionerPa() { return window.LEKTIONER_PA === true; }
  function gratislage() { return window.GRATISLAGE !== false; }

  /* ---------- små hjälpfunktioner ---------- */
  var H = Plugga.H;
  H.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  H.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  var Konto = window.Konto || null;

  function findCourse(id) { return Plugga.kurser.filter(function (k) { return k.id === id; })[0]; }
  function findArea(k, id) { return k && k.omraden.filter(function (o) { return o.id === id; })[0]; }
  function findMoment(o, id) { return o && o.moment.filter(function (m) { return m.id === id; })[0]; }

  /* ---------- framsteg (sparas i webbläsaren) ---------- */
  var KEY = 'studycoach-plugga-v1';
  var progress = {};
  try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { progress = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) {} syncNav(); }
  // knappen "Mina framsteg" i menyn visas först när eleven har gjort något
  function syncNav() { if (typeof document === 'undefined') return; var el = document.getElementById('nav-framsteg'); if (el) el.hidden = !Object.keys(progress).length && !(window.Konto && window.Konto.arInloggad()); }
  function mkey(k, o, m) { return k.id + '/' + o.id + '/' + m.id; }
  function rightCount(k, o, m) { return (progress[mkey(k, o, m)] || 0); }
  var KLAR = 3;
  function isDone(k, o, m) { return rightCount(k, o, m) >= KLAR; }
  function areaStats(k, o) {
    var d = 0; o.moment.forEach(function (m) { if (isDone(k, o, m)) d++; });
    return { done: d, total: o.moment.length };
  }
  function courseStats(k) {
    var d = 0, t = 0;
    k.omraden.forEach(function (o) { var s = areaStats(k, o); d += s.done; t += s.total; });
    return { done: d, total: t };
  }

  /* ---------- tex-rendering ---------- */
  // big = true ger stora bråk även i löptext (används i tips och lösningar)
  function tx(s, big) {
    if (!s) return '';
    if (!window.katex) return s;
    if (big) s = s.replace(/\\frac(?=\{)/g, '\\dfrac');
    s = s.replace(/\$\$\s*\\begin\{aligned\}([\s\S]+?)\\end\{aligned\}\s*\$\$/g, function (hel, rader) { return rader.indexOf('&&') === -1 ? hel : stegHtml(rader); });
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, function (_, t) {
      return katex.renderToString(t, { displayMode: true, throwOnError: false });
    });
    return s.replace(/\$([^$]+?)\$/g, function (_, t) {
      return katex.renderToString(t, { throwOnError: false });
    });
  }
  Plugga.tx = tx;

  /* Lösning i steg med kritpilar: rader ur aligned där "&& \\text{...}" säger vad som görs på väg till nästa rad.
   * En rad är "vänster &= höger" eller ett ensamt uttryck. Ordningen i koden är läsordningen. */
  var STEGPIL = '<svg viewBox="0 0 28 44" aria-hidden="true"><path pathLength="1" d="M4 4Q30 20 7 39"/><path pathLength="1" d="M17 38L6 40L9 28"/></svg>';
  function stegHtml(rader) {
    var k = function (t) { return katex.renderToString(t, { throwOnError: false }); };
    var html = '';
    rader.split('\\\\').forEach(function (rad, i) {
      if (!rad.trim()) return;
      var d = rad.split('&&'), m = d[0].split('&='), text = (d[1] || '').trim(), st = 'style="--r:' + (i + 1) + ';--i:' + i + '"';
      html += '<div class="steg-rad" ' + st + '>' + (m.length > 1 ? '<span class="v">' + (m[0].trim() ? k(m[0]) : '') + '</span><span class="h">' + k('\\displaystyle {}=' + m[1]) + '</span>' : '<span class="hel">' + k('\\displaystyle ' + m[0].replace(/&/g, '')) + '</span>') + '</div>';
      if (text) html += '<div class="steg-pil" ' + st + '>' + STEGPIL + '<span>' + text.split(/(\\text\{[^}]*\})/).map(function (t) { var x = /^\\text\{([^}]*)\}$/.exec(t); return x ? x[1] : t.trim() ? k(t) : ''; }).join('') + '</span></div>';
    });
    return '<div class="steg-l">' + html + '</div>';
  }
  // "Skriv steg för steg" spelar upp lösningen. Hela lösningen syns från början och kommer tillbaka med ett tryck.
  function spelbar(tavla) {
    var l = tavla.querySelector('.steg-l');
    if (!l || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var b = document.createElement('button'), slut = null, vila = 'Visa steg för steg';
    b.type = 'button'; b.className = 'pl-linkbtn steg-knapp'; b.textContent = vila;
    function klar() { clearTimeout(slut); slut = null; tavla.classList.remove('spelas'); b.textContent = vila; }
    b.onclick = function () {
      if (slut) return klar();
      tavla.classList.add('spelas'); b.textContent = 'Visa hela lösningen';
      slut = setTimeout(klar, l.querySelectorAll('.steg-rad').length * 1100 + 400);
    };
    tavla.appendChild(b);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- svarskontroll ---------- */
  // Tolkar t.ex. "3", "-2,5", "−7/4", "x = 3", "2 1/2" saknas medvetet (blandad form tolkas inte).
  function parse(str) {
    if (str == null) return NaN;
    var s = String(str).trim().replace(/−/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
    s = s.replace(/^[a-zA-ZåäöÅÄÖ_0-9]*[a-zA-ZåäöÅÄÖ][a-zA-ZåäöÅÄÖ_0-9]*=/, ''); // ta bort "x=" o.d.
    s = s.replace(/%$/, '');
    if (s === '') return NaN;
    if (/^[-+]?\d*\.?\d+(\/[-+]?\d*\.?\d+)?$/.test(s)) {
      var parts = s.split('/');
      var v = parseFloat(parts[0]);
      if (parts.length === 2) v = v / parseFloat(parts[1]);
      return v;
    }
    return NaN;
  }
  Plugga.parse = parse;
  function close(a, b, tol) {
    if (!isFinite(a)) return false;
    var t = tol != null ? tol : 1e-6 * Math.max(1, Math.abs(b));
    return Math.abs(a - b) <= t + 1e-12;
  }
  // returnerar {ok, perField:[bool]}
  function check(task, values) {
    var f = task.svar, vals = values.map(parse);
    if (!task.oordnad) {
      var per = f.map(function (fl, i) { return close(vals[i], fl.v, fl.tol); });
      return { ok: per.every(Boolean), per: per };
    }
    // oordnad: matcha varje inmatning mot ett oanvänt facit
    var used = f.map(function () { return false; });
    var per2 = vals.map(function (v) {
      for (var j = 0; j < f.length; j++) {
        if (!used[j] && close(v, f[j].v, f[j].tol)) { used[j] = true; return true; }
      }
      return false;
    });
    return { ok: per2.every(Boolean), per: per2 };
  }
  Plugga.check = check;

  /* ---------- vyer ---------- */
  var root, current = {};

  var ICON_OK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg>';
  var ICON_BAD = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICON_SEARCH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';

  function crumbs(items) {
    var out = '<nav class="pl-crumbs" aria-label="Var du är">';
    items.forEach(function (it, i) {
      if (i) out += '<span class="sep" aria-hidden="true">/</span>';
      out += it.href ? '<a href="' + it.href + '">' + esc(it.t) + '</a>' : '<b aria-current="page">' + esc(it.t) + '</b>';
    });
    return out + '</nav>';
  }

  function bar(s) {
    var p = s.total ? Math.round(100 * s.done / s.total) : 0;
    return '<span class="pl-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>';
  }

  function allMoments(onlyCourse) {
    var list = [];
    Plugga.kurser.forEach(function (k) {
      if (onlyCourse && k.id !== onlyCourse) return;
      k.omraden.forEach(function (o) {
        o.moment.forEach(function (m) { list.push({ k: k, o: o, m: m }); });
      });
    });
    return list;
  }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function searchBox(courseId, placeholder, mode) {
    return '<div class="pl-search">' + ICON_SEARCH +
      '<input type="search" id="pl-q" autocomplete="off" placeholder="' + esc(placeholder) + '" aria-label="Sök moment" data-course="' + (courseId || '') + '" data-mode="' + (mode || '') + '"></div>' +
      '<div class="pl-results" id="pl-results" aria-live="polite"></div>';
  }
  function wireSearch() {
    var inp = document.getElementById('pl-q');
    if (!inp) return;
    var out = document.getElementById('pl-results');
    var list = allMoments(inp.getAttribute('data-course') || null), teori = inp.getAttribute('data-mode') === 'teori';
    inp.addEventListener('input', function () {
      var q = norm(inp.value.trim());
      if (q.length < 2) { out.innerHTML = ''; return; }
      var words = q.split(/\s+/);
      var hits = list.filter(function (x) {
        var hay = norm([x.m.namn, x.o.namn, x.k.namn, x.k.kort, (x.m.sok || '')].join(' '));
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      }).slice(0, 12);
      out.innerHTML = hits.length ? hits.map(function (x) {
        return '<a class="pl-hit" href="#plugga/' + (teori ? 'teori/' : '') + x.k.id + '/' + x.o.id + '/' + x.m.id + '"><span><b style="font-weight:600">' + esc(x.m.namn) + '</b><br><small>' + esc(x.k.namn) + ' · ' + esc(x.o.namn) + '</small></span></a>';
      }).join('') : '<p class="pl-empty">Inga moment matchar. Testa ett annat ord, t.ex. "ekvation" eller "procent".</p>';
    });
  }

  // Flikar högst upp i pluggverktyget: Träna (uppgifter) och Teori (läsa)
  function modeTabs(mode, kId) {
    var tail = kId ? '/' + kId : '';
    return '<div class="pl-modes" role="tablist" aria-label="Välj del">' +
      '<a role="tab" href="#plugga' + tail + '" class="' + (mode === 'teori' || mode === 'nivatest' ? '' : 'on') + '" aria-selected="' + (mode !== 'teori' && mode !== 'nivatest') + '">Träna</a>' +
      '<a role="tab" href="#plugga/teori' + tail + '" class="' + (mode === 'teori' ? 'on' : '') + '" aria-selected="' + (mode === 'teori') + '">Teori</a>' +
      '<a role="tab" href="#plugga/nivatest' + tail + '" class="' + (mode === 'nivatest' ? 'on' : '') + '" aria-selected="' + (mode === 'nivatest') + '">Nivåtest</a></div>';
  }

  // Simons pluggtips: visas överst när man väljer kurs
  var TIPS = [
    { t: 'Börja med ett gammalt prov eller ett diagnostiskt test', d: 'Det bästa sättet att börja plugga inför ett prov är att göra ett gammalt prov eller ett diagnostiskt test. Då ser du vad du behöver träna mest på i stället för att gissa.', link: 'Gör nivåtestet', href: '#plugga/nivatest' },
    { t: 'Kort och fokuserat slår långt', d: 'En timme med full fokus och mobilen i ett annat rum ger ofta mer än fyra timmar med den bredvid dig.' },
    { t: 'Förstå varför, inte bara hur', d: 'Försök verkligen förstå teorin bakom. Den som förstår en formel behöver inte plugga in den rakt upp och ner.' },
    { t: 'Se matten som ett pussel', d: 'Tänk på en uppgift som ett korsord eller ett pussel. Det är lite roligt att hitta vägen fram.' },
    { t: 'Plugga med kompisar', d: 'Ta hjälp av varandra. Sitt och plugga tillsammans och förklara för varandra när någon fastnar.' },
    { t: 'Svårt, men inte omöjligt', d: 'Matte kan vara jättesvårt. Men det är också jättekul när man klarar det.' }
  ];
  function tipsBlock() {
    return '<aside class="pl-tips" aria-label="Simons pluggtips"><h2 class="pl-tips-title">Simons pluggtips</h2>' +
      '<ul class="pl-tips-list">' + TIPS.map(function (x) {
        return '<li><b>' + esc(x.t) + '</b><p>' + esc(x.d) + '</p>' + (x.link ? '<a class="pl-tips-link" href="' + x.href + '">' + esc(x.link) + '</a>' : '') + '</li>';
      }).join('') + '</ul></aside>';
  }

  function viewStart(mode) {
    var teori = mode === 'teori', base = teori ? '#plugga/teori/' : '#plugga/';
    var groups = [
      { id: 'hs', t: 'Högstadiet' },
      { id: 'gy', t: 'Gymnasiet' }
    ];
    var html = '<section><div class="wrap pl-sida">' +
      '<div class="pl-top">' +
      (teori ? '<h1>Läs på om det du behöver.</h1>' +
        '<p class="lead">All teori samlad per kurs och område, med förklaringar och exempel. När du har läst kan du gå direkt till uppgifter om samma sak.</p></div>'
        : '<h1>Plugga matte själv, steg för steg.</h1>' +
        '<p class="lead">Välj din årskurs eller kurs, sedan område och moment. Varje moment har en kort teoridel och uppgifter som rättas direkt, med tips och fullständiga lösningar.</p></div>') +
      modeTabs(mode) +
      searchBox('', teori ? 'Sök teori, t.ex. "komplexa tal" eller "procent"' : 'Sök moment, t.ex. "komplexa tal" eller "procent"', mode);
    html += '<div class="pl-grupper">';
    groups.forEach(function (g) {
      var ks = Plugga.kurser.filter(function (k) { return k.grupp === g.id; });
      html += '<div class="pl-group"><h2>' + g.t + '</h2><ul class="pl-rader">';
      ks.forEach(function (k) {
        var s = courseStats(k);
        html += '<li><a class="pl-rad" href="' + base + k.id + '"><span class="big">' + esc(k.kort) + '</span><span><b>' + esc(k.namn) + '</b><small>' + esc(k.beskr) + '</small></span>' +
          '<span class="pl-tag' + (!teori && s.done ? ' done' : '') + '">' + (!teori && s.done ? s.done + ' av ' + s.total + ' klara' : s.total + ' moment') + '</span></a></li>';
      });
      html += '</ul>';
      if (g.id === 'hs') html += '<div class="pl-start"><h3>Osäker på var du ska börja?</h3><p>Nivåtestet visar vilka delar som sitter och vilka du behöver öva på. Gratis, utan inloggning.</p><a class="btn btn-p btn-sm" href="#plugga/nivatest">Gör nivåtestet</a></div>';
      html += '</div>';
    });
    html += '</div>';
    if (!teori) html += tipsBlock() + npBlock();
    html += '<p class="pl-fot">Innehållet följer Skolverkets centrala innehåll för matematik i årskurs 7–9 (Lgr22) och gymnasiets kurser Matematik 1c–5. Går du a- eller b-spåret finns det mesta av ditt innehåll också här. ' +
      (gratislage() ? 'Alla kurser och övningar är just nu gratis.' : 'Ett moment per kurs är gratis att öva på, resten ingår i pluggpaketet. Teorin är fri att läsa.') + '</p>';
    html += '</div></section>';
    root.innerHTML = html;
    wireSearch();
  }

  // Gamla nationella prov: länkar till de officiella sidorna (PRIM-gruppen, Stockholms universitet)
  var NP = [
    { id: 'ak9', t: 'Årskurs 9', d: 'Frisläppta nationella prov i matematik för åk 9, med bedömningsanvisningar.', href: 'https://www.su.se/enheter/prim-gruppen/nationella-prov/arskurs-9' },
    { id: 'ma1', t: 'Matematik 1', d: 'Frisläppta prov för kurs 1a, 1b och 1c, med bedömningsanvisningar.', href: 'https://www.su.se/enheter/prim-gruppen/nationella-prov/niva-1-kurs-1' }
  ];
  function npBlock() {
    var html = '<div class="pl-group" id="pl-np"><h2>Gamla nationella prov</h2>' +
      '<div class="pl-omr">';
    NP.forEach(function (n) {
      html += '<a class="card pl-np" href="' + n.href + '" target="_blank" rel="noopener"><span class="display">' + esc(n.t) + '</span>' +
        '<span class="muted" style="font-size:15px">' + esc(n.d) + '</span><span class="pl-np-link">Öppna proven ↗</span></a>';
    });
    html += '</div><p class="pl-fot">Proven publiceras av PRIM-gruppen vid Stockholms universitet. Tips: gör provet på tid, rätta själv med bedömningsanvisningarna och öva sedan på momenten du tappade poäng på här i pluggverktyget.</p></div>';
    return html;
  }

  function viewCourse(k, mode) {
    var teori = mode === 'teori', base = teori ? '#plugga/teori/' : '#plugga/';
    var html = '<section><div class="wrap pl-sida">' +
      crumbs(teori ? [{ t: 'Plugga', href: '#plugga' }, { t: 'Teori', href: '#plugga/teori' }, { t: k.namn }] : [{ t: 'Plugga', href: '#plugga' }, { t: k.namn }]) +
      '<div class="pl-top"><h1>' + esc(k.namn) + '</h1>' +
      '<p class="lead">' + esc(k.beskr) + (teori ? ' Välj vilket område du vill läsa om.' : ' Välj ett område.') + '</p></div>' +
      modeTabs(mode, k.id) +
      searchBox(k.id, 'Sök i ' + k.namn + ' …', mode) +
      '<div class="pl-omr">';
    k.omraden.forEach(function (o) {
      var s = areaStats(k, o);
      html += '<a class="card" href="' + base + k.id + '/' + o.id + '"><span class="display">' + esc(o.namn) + '</span>' +
        '<span class="muted" style="font-size:15px">' + esc(o.beskr) + '</span>' +
        (teori ? '<span class="pl-meta"><span class="pl-tag">' + o.moment.length + ' moment</span><span class="pl-card-arrow">Läs</span></span></a>'
          : '<span class="pl-meta"><span class="pl-tag' + (s.done === s.total ? ' done' : '') + '">' + s.done + '/' + s.total + ' klara</span>' + bar(s) + '</span></a>');
    });
    html += '</div>';
    if (!teori) html += '<p style="font-size:15px">Osäker på var du ska börja? <a href="#plugga/nivatest/' + k.id + '">Gör nivåtestet för ' + esc(k.namn) + '</a>.</p>';
    var np = !teori && NP.filter(function (n) { return n.id === k.id; })[0];
    if (np) html += '<p style="font-size:15px">Inför provet: <a href="' + np.href + '" target="_blank" rel="noopener">gamla nationella prov för ' + esc(np.t) + ' ↗</a></p>';
    html += '</div></section>';
    root.innerHTML = html;
    wireSearch();
  }

  // Teorin står i läsordning. Labben startas där teorin har en plats för dem, och lösningar i steg går att spela upp.
  function ordnaTeori(art, labbVal) {
    art.querySelectorAll('.pl-lab').forEach(function (l) { if (window.Labb) Labb.starta(l, l.getAttribute('data-lab'), labbVal); });
    art.querySelectorAll('.pl-example').forEach(spelbar);
  }

  // Teori: allt om ett område på en sida. Om ett moment anges scrollar sidan dit.
  function viewTheory(k, o, mId) {
    var ai = k.omraden.indexOf(o), prev = k.omraden[ai - 1], next = k.omraden[ai + 1];
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Teori', href: '#plugga/teori' }, { t: k.namn, href: '#plugga/teori/' + k.id }, { t: o.namn }]) +
      '<div class="pl-moment"><div class="pl-main">' +
      '<div class="pl-top"><h1>' + esc(o.namn) + '</h1>' +
      '<p class="lead">' + esc(o.beskr) + '</p></div>';
    o.moment.forEach(function (m, i) {
      html += '<article class="pl-tsec pl-sida" id="pl-t-' + m.id + '"><h2 class="pl-th">' + esc(m.namn) + '</h2><div class="pl-theory" data-moment="' + m.id + '">' + tx(m.teori) + '</div>' +
        '<a class="btn btn-g btn-sm pl-train" href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '">Träna på ' + esc(m.namn.toLowerCase()) + '</a></article>';
    });
    html += '<div class="pl-tnav">' +
      (prev ? '<a class="card" href="#plugga/teori/' + k.id + '/' + prev.id + '"><small class="muted">Föregående område</small><b>' + esc(prev.namn) + '</b></a>' : '<span></span>') +
      (next ? '<a class="card" href="#plugga/teori/' + k.id + '/' + next.id + '" style="text-align:right"><small class="muted">Nästa område</small><b>' + esc(next.namn) + '</b></a>' : '<span></span>') +
      '</div>';
    html += '</div><aside class="pl-side">' +
      '<div class="card"><b>I det här området</b><ul class="pl-list">' +
      o.moment.map(function (mm) {
        return '<li><a class="' + (mm.id === mId ? 'on' : '') + '" href="#plugga/teori/' + k.id + '/' + o.id + '/' + mm.id + '"><span>' + esc(mm.namn) + '</span></a></li>';
      }).join('') + '</ul></div>' +
      '<div class="card"><b>Andra områden i ' + esc(k.namn) + '</b><ul class="pl-list">' +
      k.omraden.filter(function (oo) { return oo !== o; }).map(function (oo) {
        return '<li><a href="#plugga/teori/' + k.id + '/' + oo.id + '"><span>' + esc(oo.namn) + '</span></a></li>';
      }).join('') + '</ul></div>' +
      (lektionerPa() ? '<div class="pl-help"><span>Vill du gå igenom ' + esc(o.namn.toLowerCase()) + ' med någon? Första lektionen är gratis.</span> <a href="#intro">Läs om introlektionen</a></div>' : '') +
      '</aside></div></div></section>';
    root.innerHTML = html;
    root.querySelectorAll('.pl-theory').forEach(function (art) {
      ordnaTeori(art, { knapp: 'Till uppgifterna', klart: function () { hoppaTillUppgifter = true; location.hash = '#plugga/' + k.id + '/' + o.id + '/' + art.getAttribute('data-moment'); } });
    });
    if (mId) {
      var el = document.getElementById('pl-t-' + mId);
      if (el) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 30);
    }
  }

  function viewArea(k, o) {
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: k.namn, href: '#plugga/' + k.id }, { t: o.namn }]) +
      '<div class="pl-top"><h1>' + esc(o.namn) + '</h1>' +
      '<p class="lead">' + esc(o.beskr) + '</p></div>' +
      '<div class="pl-omr">';
    o.moment.forEach(function (m, i) {
      var n = rightCount(k, o, m), done = n >= KLAR;
      html += '<a class="card" href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '"><span class="pl-tag" style="align-self:flex-start">Moment ' + (i + 1) + '</span>' +
        '<span class="display">' + esc(m.namn) + '</span>' +
        (m.kort ? '<span class="muted" style="font-size:15px">' + tx(m.kort) + '</span>' : '') +
        '<span class="pl-meta">' + (m.gratis && !gratislage() ? '<span class="pl-tag free">Gratis</span>' : '') + (done ? '<span class="pl-tag done">Klar · ' + n + ' rätt</span>' : (n ? '<span class="pl-tag">' + n + ' rätt</span>' : '')) +
        '<span class="pl-card-arrow">Öppna</span></span></a>';
    });
    html += '</div></div></section>';
    root.innerHTML = html;
  }

  var hoppaTillUppgifter = false;   // sätts när eleven är klar med labbet på teorisidan
  // Öppnade moment sparas så att startsidan kan visa "Fortsätt där du var"
  function sparaSenast(k, o, m) {
    try { localStorage.setItem('studycoach-senast', JSON.stringify({ lank: '#plugga/' + k.id + '/' + o.id + '/' + m.id, namn: m.namn, kurs: k.namn })); } catch (e) {}
  }

  function viewMoment(k, o, m, tillLabb) {
    var labb = m.teori.indexOf('data-lab=') !== -1;   // teori som eleven provar i visas öppen
    sparaSenast(k, o, m);
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: k.namn, href: '#plugga/' + k.id }, { t: o.namn, href: '#plugga/' + k.id + '/' + o.id }, { t: m.namn }]) +
      '<div class="pl-moment"><div class="pl-main">' +
      '<div class="pl-top"><h1>' + esc(m.namn) + '</h1></div>' +
      (labb ? '<div class="knappar"><button type="button" class="btn btn-p btn-sm" id="pl-labbet">Till labbet</button><button type="button" class="btn btn-g btn-sm" id="pl-hoppa">Hoppa till uppgifterna</button></div>' : '') +
      '<details class="pl-tfold"' + (labb ? ' open' : '') + '><summary><h2>Teori</h2></summary><article class="pl-theory">' + tx(m.teori) + '</article></details>' +
      '<div id="pl-task-wrap" tabindex="-1" role="region" aria-label="Uppgifter"></div>' +
      '</div><aside class="pl-side">' +
      '<div class="card"><b>Fler moment i ' + esc(o.namn.toLowerCase()) + '</b><ul class="pl-list">' +
      o.moment.map(function (mm) {
        return '<li><a class="' + (mm === m ? 'on' : '') + '" href="#plugga/' + k.id + '/' + o.id + '/' + mm.id + '"><span>' + esc(mm.namn) + '</span>' + (isDone(k, o, mm) ? '<span class="pl-check" aria-label="klar">✓</span>' : '') + '</a></li>';
      }).join('') + '</ul></div>' +
      '<a class="pl-side-link" href="#plugga/teori/' + k.id + '/' + o.id + '/' + m.id + '">Läs all teori om ' + esc(o.namn.toLowerCase()) + '</a>' +
      (lektionerPa() ? '<div class="pl-help"><span>Vill du gå igenom ' + esc(m.namn.toLowerCase()) + ' med någon? Första lektionen är gratis.</span> <a href="#intro">Läs om introlektionen</a></div>' : '') +
      '</aside></div></div></section>';
    root.innerHTML = html;
    if (current.obs) current.obs.disconnect();
    current = { k: k, o: o, m: m, streak: 0, num: 0, used: [], gen: 1, stuck: 0 };
    var tillUppgifter = function () {
      var mal = document.getElementById('pl-task-wrap');
      mal.focus({ preventScroll: true });
      if (window.SC) window.SC.scrollToEl(mal);
    };
    ordnaTeori(root.querySelector('.pl-theory'), { knapp: 'Vidare till uppgifterna', klart: tillUppgifter });
    if (labb) {
      var fold = root.querySelector('.pl-tfold'), labbet = root.querySelector('.pl-lab');
      var tillLabbet = function (direkt) { fold.open = true; if (window.SC) window.SC.scrollToEl(labbet, direkt === true); };
      document.getElementById('pl-hoppa').onclick = tillUppgifter;
      document.getElementById('pl-labbet').onclick = tillLabbet;
      if (tillLabb) setTimeout(function () { tillLabbet(true); }, 0);   // #plugga/kurs/område/moment/labb
    }
    if (hoppaTillUppgifter) setTimeout(tillUppgifter, 0);   // efter att routern har scrollat upp
    hoppaTillUppgifter = false;
    startTasks();
  }

  /* ---------- nivåer ----------
   * Moment med m.nivaer (från katalogen) har E/C/A-uppgifter på servern. Övriga moment har ingen väljare. */
  var NIV = {
    E: { namn: 'E-nivå', kort: 'Grunder', beskr: 'Grundläggande beräkningar och raka standarduppgifter.' },
    C: { namn: 'C-nivå', kort: 'Tillämpa', beskr: 'Baklängesproblem, ekvationstänk och vardagsnära textuppgifter.' },
    A: { namn: 'A-nivå', kort: 'Resonera', beskr: 'Resonemang, algebraiska uttryck och flerstegsproblem.' }
  };
  Plugga.NIV = NIV;
  var NKEY = 'studycoach-plugga-niva';
  function savedLevel() { try { var v = localStorage.getItem(NKEY); if (NIV[v]) return v; } catch (e) {} return 'E'; }
  function saveLevel(v) { try { localStorage.setItem(NKEY, v); } catch (e) {} }
  /* ---------- övningskortet: en uppgift i taget ---------- */
  var STUCK = 3;
  // Hämtar en uppgift från servern. current.used = mallar som eleven nyss fått, så att varje typ
  // kommer en gång innan någon upprepas (servern väljer bland de övriga).
  function fetchTask(gen) {
    var c = current;
    return (Konto ? Konto.api('generate-task', { kurs: c.k.id, omrade: c.o.id, moment: c.m.id, niva: c.niva || undefined, hoppa: c.used })
      : Promise.resolve({ status: 0, data: {} })).then(function (r) {
      if (gen !== c.gen || c !== current) return null;   // eleven har bytt nivå eller sida
      if (r.status === 200 && r.data.uppgift) {
        c.used.push(r.data.mall);
        if (c.used.length >= r.data.antal) c.used = r.data.antal > 1 ? [r.data.mall] : [];
        return { t: r.data.uppgift };
      }
      return { fel: r.status, kod: r.data && r.data.fel };
    });
  }
  // nästa uppgift hämtas i förväg så att "Ny uppgift" går direkt
  function takeTask() {
    var p = current.next || fetchTask(current.gen);
    current.next = null;
    return p;
  }
  function prefetch() {
    if (!current.next && current.m) {
      var c = current, p = c.next = fetchTask(c.gen).then(function (x) { if (!(x && x.t) && c.next === p) c.next = null; return x; });
    }
  }

  function levelPicker() {
    var html = '<div class="pl-levels" role="group" aria-label="Välj nivå">';
    ['E', 'C', 'A'].forEach(function (v) {
      html += '<button type="button" class="pl-level' + (v === current.niva ? ' on' : '') + '" data-v="' + v + '" aria-pressed="' + (v === current.niva) + '"><b>' + NIV[v].namn + '</b><span>' + NIV[v].kort + '</span></button>';
    });
    return html + '</div><p class="muted pl-level-desc" id="pl-ldesc">' + NIV[current.niva].beskr + '</p>';
  }

  // Gratisläget och gratis moment visar uppgifterna direkt. Låsta moment kollar först inloggning och pass.
  function startTasks() {
    var c = current, wrap = document.getElementById('pl-task-wrap');
    if (gratislage() || c.m.gratis) return showTasks();
    wrap.innerHTML = '<div class="pl-task pl-loading" aria-busy="true"><span class="muted">Kollar ditt pass …</span></div>';
    var sess = Konto ? Konto.session() : Promise.resolve(null);
    sess.then(function (s) { return s ? Konto.profil() : null; }).then(function (p) {
      if (c !== current) return;
      if (Konto && Konto.harPass(p)) showTasks(); else paywall(wrap, !!(Konto && Konto.arInloggad()));
    }, function () { if (c === current) paywall(wrap, !!(Konto && Konto.arInloggad())); });
  }

  function showTasks() {
    current.niva = current.m.nivaer ? savedLevel() : null;
    current.used = []; current.gen = 1; current.next = null;
    var wrap = document.getElementById('pl-task-wrap');
    wrap.innerHTML = '<div class="pl-tasks-head"><span class="display">Träna</span>' +
      (current.m.gratis && !gratislage() ? '<span class="pl-tag">Gratis moment</span>' : '') + '<span class="pl-streak" id="pl-streak" hidden></span></div>' +
      (current.niva ? levelPicker() : '') + '<div id="pl-tasks" class="pl-tasks"></div>';
    wrap.querySelectorAll('.pl-level').forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-v');
        if (v === current.niva) return;
        current.niva = v; current.used = []; current.gen++; current.next = null; current.num = 0; current.streak = 0; setStreak();
        saveLevel(v);
        wrap.querySelectorAll('.pl-level').forEach(function (x) {
          var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
        });
        document.getElementById('pl-ldesc').textContent = NIV[v].beskr;
        newTask(false);
      };
    });
    newTask(false);
  }

  function newTask(focus) {
    var box = document.getElementById('pl-tasks');
    if (!box) return;
    var c = current, gen = c.gen, old = box.firstChild;
    if (old) old.setAttribute('aria-busy', 'true'); else box.innerHTML = '<div class="pl-task pl-loading" aria-busy="true"><span class="muted">Hämtar en uppgift …</span></div>';
    takeTask().then(function (x) {
      if (!x || c !== current || gen !== c.gen) return;
      if (!x.t) {
        if (x.fel === 401 || x.fel === 403) return paywall(document.getElementById('pl-task-wrap'), x.fel === 403);
        box.innerHTML = '<div class="pl-task"><p class="pl-feedback bad" role="alert">Uppgiften gick inte att hämta. Kolla internetanslutningen och försök igen.</p>' +
          '<div class="pl-actions"><button type="button" class="btn btn-g btn-sm" id="pl-retry">Försök igen</button></div></div>';
        document.getElementById('pl-retry').onclick = function () { newTask(true); };
        return;
      }
      var card = taskCard(x.t, ++c.num);
      box.innerHTML = '';
      box.appendChild(card);
      if (focus) {
        card.focus({ preventScroll: true });
        if (card.getBoundingClientRect().top < 90 && window.SC) window.SC.scrollToEl(card);
      }
      prefetch();
    });
  }

  /* ---------- betalväggen ---------- */
  function codeForm(id) {
    return '<form class="pl-code" id="' + id + '" novalidate><label for="' + id + '-in"><b>Har du en elevkod från Simon?</b> Lös in den här.</label>' +
      '<div class="pl-code-row"><input id="' + id + '-in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="T.ex. SIMON-VT27" maxlength="40">' +
      '<button type="submit" class="btn btn-g btn-sm">Lös in</button></div><p class="pl-code-msg" role="status" aria-live="polite"></p></form>';
  }
  var KOD_FEL = {
    ogiltig: 'Koden finns inte eller är inte aktiv. Kolla stavningen.',
    forbrukad: 'Koden har redan använts så många gånger som den får.',
    'redan-inlost': 'Du har redan löst in den här koden.',
    'for-manga-forsok': 'För många felaktiga försök. Vänta en kvart och försök igen.',
    'inte-inloggad': 'Logga in först, sedan löses koden in.',
    'ej-konfigurerad': 'Inloggningen är inte igång än. Försök igen senare.'
  };
  // onOk körs när koden är inlöst
  function wireCode(id, onOk) {
    var f = document.getElementById(id);
    if (!f) return;
    var inp = f.querySelector('input'), msg = f.querySelector('.pl-code-msg'), btn = f.querySelector('button');
    f.onsubmit = function (e) {
      e.preventDefault();
      var kod = inp.value.trim();
      if (kod.length < 4) { msg.className = 'pl-code-msg bad'; msg.textContent = 'Skriv in hela koden.'; inp.focus(); return; }
      if (!Konto || !Konto.arInloggad()) {
        if (Konto) Konto.sparaKod(kod.toUpperCase());
        location.hash = '#plugga/konto';
        return;
      }
      btn.disabled = true; msg.className = 'pl-code-msg'; msg.textContent = 'Löser in …';
      Konto.losInKod(kod).then(function (r) {
        btn.disabled = false;
        if (r.status === 200 && r.data.ok) {
          msg.className = 'pl-code-msg ok'; msg.textContent = 'Klart! Ditt pass gäller till ' + datum(r.data.premium_expires_at) + '.';
          if (onOk) setTimeout(onOk, 900);
        } else {
          msg.className = 'pl-code-msg bad'; msg.textContent = KOD_FEL[r.data && r.data.fel] || 'Något gick fel. Försök igen om en stund.';
        }
      });
    };
  }
  function datum(iso) {
    try { return new Date(iso).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(iso).slice(0, 10); }
  }
  function freeMoment(k) {
    var hit = null;
    k.omraden.forEach(function (o) { o.moment.forEach(function (m) { if (!hit && m.gratis) hit = { o: o, m: m }; }); });
    return hit;
  }

  // En låst uppgift visas som förhandsvisning: frågan och svarsrutorna, men rutorna går inte att använda och facit skickas aldrig hit.
  function previewHtml(pv) {
    if (!pv) return '';
    var svar = pv.val
      ? '<ul class="pl-prev-val">' + pv.val.map(function (v, i) { return '<li><span class="k">' + 'ABCDEF'[i] + '</span><span>' + tx(v) + '</span></li>'; }).join('') + '</ul>'
      : '<div class="pl-prev-fields">' + (pv.svar || []).map(function (f) {
        return '<span class="pl-prev-field">' + (f.etikett ? '<span>' + tx(f.etikett) + '</span>' : '') + '<span class="pl-prev-box"></span>' + (f.efter ? '<span>' + tx(f.efter) + '</span>' : '') + '</span>';
      }).join('') + '</div>';
    return '<div class="pl-prev" role="group" aria-label="Förhandsvisning av en uppgift i momentet"><span class="pl-prev-tag">Förhandsvisning</span>' +
      '<p class="pl-prev-q">' + tx(pv.q) + '</p>' + svar +
      '<p class="pl-prev-lock">Rättning, tips i flera steg och fullständig lösning låses upp med passet.</p></div>';
  }
  var PRIS_RAD = '149 kr, engångsbetalning. 3 månaders full tillgång, ingen prenumeration.';

  // inloggad = eleven är inloggad men saknar pass
  function paywall(wrap, inloggad) {
    var c = current, fri = freeMoment(c.k);
    var pvP = fetch('/api/preview?kurs=' + encodeURIComponent(c.k.id) + '&omrade=' + encodeURIComponent(c.o.id) + '&moment=' + encodeURIComponent(c.m.id))
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    var betP = Konto ? Konto.betalning() : Promise.resolve(false);
    wrap.innerHTML = '<div class="pl-task pl-loading" aria-busy="true"><span class="muted">Laddar …</span></div>';
    Promise.all([pvP, betP]).then(function (r) {
      if (c !== current) return;
      var pv = r[0], bet = r[1];
      wrap.innerHTML = '<div class="pl-wall" role="region" aria-labelledby="pl-wall-h">' +
        '<div class="pl-wall-main"><span class="pl-tag">Ingår i pluggpaketet</span>' +
        '<h2 class="display" id="pl-wall-h">Uppgifterna i ' + esc(c.m.namn.toLowerCase()) + ' kräver ett pass.</h2>' +
        '<p class="muted">' + (inloggad ? 'Du är inloggad men har inget aktivt pass.' : 'Teorin ovanför är fri att läsa.') + ' Så här ser en uppgift ut:</p>' +
        previewHtml(pv) +
        '<p><b>Lås upp hela Studycoach för 149 kr.</b> Engångsbetalning, 3 månaders full tillgång, ingen prenumeration.</p>' +
        '<ul class="pl-paket-list">' + PAKET.slice(0, 3).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="pl-actions">' + (bet
          ? '<a class="btn btn-p" id="pl-wall-buy" href="' + (inloggad ? '#plugga/kop' : '#plugga/konto/ny') + '">' + (inloggad ? 'Lås upp för 149 kr' : 'Skapa konto och lås upp för 149 kr') + '</a>' +
            (inloggad ? '' : '<a class="btn btn-g btn-sm" href="#plugga/konto">Logga in</a>')
          : (inloggad ? '' : '<a class="btn btn-p btn-sm" href="#plugga/konto">Logga in eller skapa konto</a>') +
            '<a class="btn btn-' + (inloggad ? 'p' : 'g') + ' btn-sm" href="' + PAKET_MAIL + '">Anmäl intresse för paketet</a>') + '</div>' +
        (bet ? '' : '<p class="muted" style="font-size:14px">Köp öppnar snart.</p>') +
        '<p class="muted" style="font-size:14px">Gratis just nu: ' +
        (fri ? '<a href="#plugga/' + c.k.id + '/' + fri.o.id + '/' + fri.m.id + '">' + esc(fri.m.namn) + '</a> och ' : '') +
        '<a href="#plugga/nivatest/' + c.k.id + '">nivåtestet</a>.</p></div>' +
        codeForm('pl-wall-code') + '</div>';
      var buy = document.getElementById('pl-wall-buy');
      if (buy) buy.onclick = function () { if (Konto) { Konto.sparaFran(location.hash); if (!inloggad) Konto.sparaTillbaka('#plugga/kop'); } };
      wireCode('pl-wall-code', function () { if (c === current) startTasks(); });
    });
  }

  function setStreak() {
    var el = document.getElementById('pl-streak');
    if (!el) return;
    el.hidden = current.streak < 2;
    el.textContent = current.streak + ' rätt i rad';
  }

  // inmatningsfält eller flervalsknappar för en uppgift (används av övningskortet och nivåtestet)
  function answerHtml(t, uid) {
    if (t.val) {
      return '<div class="pl-mc' + (t.ordnad ? ' row' : '') + '" role="radiogroup" aria-label="Svarsalternativ">' + t.val.map(function (v, i) {
        return '<button type="button" class="pl-opt" role="radio" aria-checked="false" data-i="' + i + '">' + (t.ordnad ? '' : '<span class="k">' + 'ABCDEF'[i] + '</span>') + '<span>' + tx(v) + '</span></button>';
      }).join('') + '</div>';
    }
    return '<div class="pl-fields">' + t.svar.map(function (f, i) {
      var id = uid + '-' + i;
      return '<label class="pl-field" for="' + id + '"><span>' + tx(f.etikett || '') + '</span><input id="' + id + '" type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="Svar ' + (i + 1) + '">' + (f.efter ? '<span>' + tx(f.efter) + '</span>' : '') + '</label>';
    }).join('') + '</div>' +
      '<span class="pl-format">' + tx(t.format || 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.') + '</span>';
  }
  // läser av svaret: {s: 'tom' | 'ogiltigt' | 'klart', ok, per}
  function readAnswer(card, t, sel) {
    if (t.val) return sel == null ? { s: 'tom' } : { s: 'klart', ok: sel === t.ratt };
    var ins = card.querySelectorAll('.pl-field input');
    var vals = Array.prototype.map.call(ins, function (x) { return x.value; });
    if (vals.some(function (v) { return v.trim() === ''; })) return { s: 'tom', flera: ins.length > 1 };
    if (vals.some(function (v) { return isNaN(parse(v)); })) return { s: 'ogiltigt' };
    var res = check(t, vals);
    return { s: 'klart', ok: res.ok, per: res.per, ins: ins };
  }
  // grafen ligger sist i frågan; här blir den en egen del av kortet så att den kan stå bredvid frågan och svaret
  function flyttaGraf(card) {
    var g = card.querySelector('.pl-q .pl-graf'), inre = card.querySelector('.pl-inre');
    if (!g || !inre) return;
    inre.classList.add('med-graf');
    inre.insertBefore(g, inre.querySelector('.pl-svar'));
  }
  function wireOptions(card, st, onPick) {
    card.querySelectorAll('.pl-opt').forEach(function (b) {
      b.onclick = function () {
        if (st.solved) return;
        card.querySelectorAll('.pl-opt').forEach(function (x) { x.classList.remove('sel', 'bad'); x.setAttribute('aria-checked', 'false'); });
        b.classList.add('sel'); b.setAttribute('aria-checked', 'true');
        st.sel = +b.getAttribute('data-i');
        if (onPick) onPick();
      };
    });
  }

  // Inloggad elev: rätt svar sparas också på servern (framsteg per nivå + streak).
  function recordServer() {
    if (!Konto || !Konto.arInloggad()) return;
    var c = current;
    Konto.api('record-progress', { kurs: c.k.id, omrade: c.o.id, moment: c.m.id, niva: c.niva || undefined }).then(function (r) {
      if (r.status === 200) Konto.profil(true);
    });
  }

  function taskCard(t, nr) {
    var st = { wrong: 0, solved: false, sel: null, tip: 0, sol: false };
    var hints = [].concat(t.tips || 'Gå tillbaka till teorin ovanför och leta efter ett liknande exempel.');
    var card = document.createElement('div');
    card.className = 'pl-task';
    card.tabIndex = -1;
    card.innerHTML = '<div class="pl-task-head"><span class="display">Uppgift ' + nr + '</span>' +
      (t.typ === 'felet' ? '<span class="pl-tag felet">Hitta felet</span>' : '') + (t.graf ? '<span class="pl-tag graf">Graf</span>' : '') + '</div>' +
      '<div class="pl-inre"><div class="pl-q">' + tx(t.q, t.typ === 'felet') + '</div><div class="pl-svar">' + answerHtml(t, 'pl-in-' + nr) +
      '<div class="pl-feedback" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" data-a="svara"' + (t.val ? ' disabled' : '') + '>Kontrollera svar</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="tips">Visa tips</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="losning">Visa fullständig lösning</button>' +
      '<button type="button" class="btn btn-g btn-sm pl-new" data-a="ny">Ny uppgift</button></div></div></div>' +
      '<div class="pl-extra"><div data-x="tips"></div><div data-x="losning"></div><div data-x="fastnat"></div></div>';

    flyttaGraf(card);
    var fb = card.querySelector('.pl-feedback');
    var q = function (sel) { return card.querySelector(sel); };

    function finish() {
      st.solved = true;
      var ny = q('[data-a="ny"]'); ny.classList.remove('btn-g'); ny.classList.add('btn-p');
      var b = q('[data-a="svara"]'); if (b) { b.disabled = true; b.classList.remove('btn-p'); b.classList.add('btn-g'); }
      card.querySelectorAll('.pl-field input').forEach(function (x) { x.readOnly = true; });
    }

    function submit() {
      if (st.solved) return;
      var r = readAnswer(card, t, st.sel);
      if (r.s === 'tom') { fb.className = 'pl-feedback'; fb.textContent = 'Fyll i ' + (r.flera ? 'alla rutor' : 'ditt svar') + ' först.'; return; }
      if (r.s === 'ogiltigt') { fb.className = 'pl-feedback bad'; fb.textContent = 'Det där kunde jag inte läsa som ett tal. Skriv t.ex. 12, −3, 0,5 eller 3/4.'; return; }
      var ok = r.ok;
      if (t.val) {
        var btn = q('.pl-opt[data-i="' + st.sel + '"]');
        btn.classList.remove('sel'); btn.classList.add(ok ? 'ok' : 'bad');
      } else {
        r.ins.forEach(function (x, i) { x.classList.remove('ok', 'bad'); x.classList.add(r.per[i] ? 'ok' : 'bad'); });
      }
      card.classList.remove('ok', 'bad'); void card.offsetWidth;
      if (ok) {
        finish();
        card.classList.add('ok');
        fb.className = 'pl-feedback ok';
        fb.innerHTML = '<span class="pl-badge">' + ICON_OK + '</span><span>' + H.pick(PRAISE) + '</span>';
        burst(card);
        current.streak++; current.stuck = 0; setStreak();
        var key = mkey(current.k, current.o, current.m);
        progress[key] = (progress[key] || 0) + 1; save();
        recordServer();
      } else {
        st.wrong++; current.streak = 0; setStreak();
        card.classList.add('bad');
        fb.className = 'pl-feedback bad';
        var msg = st.wrong === 1 ? 'Inte riktigt. Försök igen, eller ta ett tips.' : 'Fortfarande fel. Ta ett tips eller visa den fullständiga lösningen.';
        if (!t.val && r.per.length > 1 && r.per.some(Boolean)) msg = 'Delvis rätt, de gröna rutorna stämmer. ' + msg;
        fb.innerHTML = '<span class="pl-badge">' + ICON_BAD + '</span><span>' + msg + '</span>';
      }
    }

    // tips: en ledtråd i taget, ledtråd 2 går längre än ledtråd 1 men avslöjar aldrig svaret
    function showTip() {
      if (st.tip >= hints.length) return;
      st.tip++;
      var d = q('[data-x="tips"]');
      d.innerHTML = '<div class="pl-reveal tip"><span class="lbl">Tips' + (hints.length > 1 ? ' ' + st.tip + ' av ' + hints.length : '') + '</span>' +
        (st.tip === 1 ? tx(hints[0], true) : '<ol>' + hints.slice(0, st.tip).map(function (h) { return '<li>' + tx(h, true) + '</li>'; }).join('') + '</ol>') + '</div>';
      var b = q('[data-a="tips"]');
      if (st.tip >= hints.length) b.disabled = true; else b.textContent = 'Nästa tips';
    }

    function showSol() {
      if (st.sol) return;
      st.sol = true;
      q('[data-x="losning"]').innerHTML = '<div class="pl-reveal sol"><span class="lbl">Fullständig lösning</span>' + tx(t.losning, true) +
        (t.val ? '<p style="margin-top:8px"><b>Rätt svar: ' + (t.ordnad ? tx(t.val[t.ratt]) : 'ABCDEF'[t.ratt]) + '</b></p>' : '') + '</div>';
      q('[data-a="losning"]').disabled = true;
      if (!st.solved) {
        current.streak = 0; setStreak();
        current.stuck++;
        if (t.val) { var b = q('.pl-opt[data-i="' + t.ratt + '"]'); if (b) b.classList.add('ok'); }
        finish();
        // Fastnat: tre eller fler lösningar i rad utan eget rätt svar emellan
        if (current.stuck >= STUCK && lektionerPa()) {
          q('[data-x="fastnat"]').innerHTML = '<div class="pl-stuck"><div><b>Verkar ' + esc(current.m.namn.toLowerCase()) + ' klurigt?</b>' +
            '<p>Boka en gratis 30-minuters genomgång med Simon så knäcker vi det tillsammans.</p></div>' +
            '<a class="btn btn-p btn-sm" href="#boka">Boka genomgången</a></div>';
        }
      }
    }

    q('[data-a="svara"]').onclick = submit;
    q('[data-a="tips"]').onclick = showTip;
    q('[data-a="losning"]').onclick = showSol;
    q('[data-a="ny"]').onclick = function () { newTask(true); };
    card.querySelectorAll('.pl-field input').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      inp.addEventListener('input', function () { inp.classList.remove('ok', 'bad'); });
    });
    wireOptions(card, st, function () { q('[data-a="svara"]').disabled = false; });
    return card;
  }

  function burst(el) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var b = document.createElement('div'); b.className = 'pl-burst';
    var cols = ['#F3F1EA', '#F0CF65', '#93D6A4'];
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('i');
      var a = (i / 18) * Math.PI * 2, d = 90 + Math.random() * 90;
      p.style.background = cols[i % cols.length];
      p.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px');
      p.style.setProperty('--y', Math.round(Math.sin(a) * d * 0.7) + 'px');
      b.appendChild(p);
    }
    el.appendChild(b);
    setTimeout(function () { b.remove(); }, 1000);
  }

  var PRAISE = ['Rätt! Snyggt jobbat.', 'Helt rätt!', 'Rätt, du har koll på det här.', 'Precis! Fortsätt så.', 'Rätt svar!'];

  /* ---------- nivåtest (gratis, utan inloggning) ----------
   * En uppgift från vart och ett av upp till 10 moment i kursen, spridda över områdena.
   * Ingen återkoppling under testet. Resultatsidan visar vad som satt och vad som behöver övas. */
  var DIAG_N = 10, diag = null;
  var BET = false;   // är betalning påslagen? (hämtas direkt, sparas här så att sidor kan ritas utan hopp)
  if (Konto) Konto.betalning().then(function (b) { BET = b; });
  var PAKET_MAIL = 'mailto:simon.segerstedt2@gmail.com?subject=' + encodeURIComponent('Intresse för pluggpaketet (149 kr)') +
    '&body=' + encodeURIComponent('Hej Simon! Jag vill gärna veta mer om pluggpaketet.');

  // text enligt Simon (15 dec 2026)
  var PAKET = [
    'Obegränsat med dynamiska matteuppgifter i alla kurser (Åk 7–9 och Matte 1–5)',
    'Uppgifter anpassade efter E-, C- och A-nivå med stegvisa tips och fullständiga lösningar',
    'Diagnostiska nivåtester som visar vad du behöver träna mest på inför prov',
    '149 kr för 3 månaders full tillgång (engångsbetalning – ingen prenumeration)'
  ];

  // Nivåtestets uppgifter skapas på servern (/api/diagnostic), alltid gratis.
  function findById(arr, id) { return arr.filter(function (x) { return x.id === id; })[0]; }

  function viewDiagStart() {
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest' }]) +
      '<div class="pl-top"><h1>Nivåtest: se vad du behöver öva.</h1>' +
      '<p class="lead">Gratis och utan inloggning. Åtta till tio blandade uppgifter, en från varje del av kursen. Du ser inte facit under tiden. Efteråt får du en genomgång av vad som satt och vad du bör träna mer på.</p></div>' +
      modeTabs('nivatest') +
      '<div class="pl-grupper">';
    [{ id: 'hs', t: 'Högstadiet' }, { id: 'gy', t: 'Gymnasiet' }].forEach(function (g) {
      html += '<div class="pl-group"><h2>' + g.t + '</h2><ul class="pl-rader">';
      Plugga.kurser.forEach(function (k) {
        if (k.grupp !== g.id) return;
        var n = Math.min(DIAG_N, k.omraden.reduce(function (s, o) { return s + o.moment.length; }, 0));
        html += '<li><a class="pl-rad" href="#plugga/nivatest/' + k.id + '"><span class="big">' + esc(k.kort) + '</span><span><b>' + esc(k.namn) + '</b><small>' + n + ' uppgifter</small></span><span class="pl-card-arrow">Starta</span></a></li>';
      });
      html += '</ul></div>';
    });
    root.innerHTML = html + '</div></div></section>';
  }

  function viewDiag(k) {
    var mine = diag = { k: k, items: null, i: 0 };
    root.innerHTML = '<section><div class="wrap pl-sida">' + crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest', href: '#plugga/nivatest' }, { t: k.namn }]) +
      '<div class="pl-top"><h1>Förbereder testet …</h1></div>' +
      '<div class="pl-task pl-loading" aria-busy="true"><span class="muted">Hämtar uppgifterna …</span></div></div></section>';
    var get = Konto ? Konto.api('diagnostic?kurs=' + encodeURIComponent(k.id)) : Promise.resolve({ status: 0 });
    get.then(function (r) {
      if (diag !== mine) return;
      if (r.status !== 200 || !r.data.uppgifter) {
        root.querySelector('.pl-loading').outerHTML = '<div class="pl-task"><p class="pl-feedback bad" role="alert">Testet gick inte att hämta. Kolla internetanslutningen och försök igen.</p>' +
          '<div class="pl-actions"><button type="button" class="btn btn-g btn-sm" id="pl-retry">Försök igen</button></div></div>';
        document.getElementById('pl-retry').onclick = function () { viewDiag(k); };
        return;
      }
      mine.items = r.data.uppgifter.map(function (x) {
        var o = findById(k.omraden, x.omrade);
        return { o: o, m: findById(o.moment, x.moment), t: x.uppgift, ok: false };
      });
      diagQuestion();
    });
  }

  function diagQuestion() {
    var d = diag, it = d.items[d.i], t = it.t, n = d.items.length, last = d.i === n - 1;
    root.innerHTML = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest', href: '#plugga/nivatest' }, { t: d.k.namn }]) +
      '<div class="pl-top"><h1>Uppgift ' + (d.i + 1) + ' av ' + n + '</h1></div>' +
      '<div class="pl-steg" role="progressbar" aria-label="Framsteg i nivåtestet" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + d.i + '">' +
      d.items.map(function (_, i) { return '<i class="' + (i < d.i ? 'gjord' : i === d.i ? 'nu' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="pl-moment"><div class="pl-main"><div class="pl-task" id="pl-diag-card"><div class="pl-inre"><div class="pl-q">' + tx(t.q, t.typ === 'felet') + '</div><div class="pl-svar">' + answerHtml(t, 'pl-d') +
      '<div class="pl-feedback" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" data-a="nasta"' + (t.val ? ' disabled' : '') + '>' + (last ? 'Se resultatet' : 'Nästa uppgift') + '</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="skip">Hoppa över</button></div></div></div></div></div>' +
      '<aside class="pl-side"><div class="card"><b>Så fungerar testet</b><p class="pl-rad-text">Du får inte veta svaren under tiden. Hoppa över det du inte kan, så hamnar det bland det du ska öva på.</p></div></aside></div></div></section>';
    flyttaGraf(document.getElementById('pl-diag-card'));
    var card = document.getElementById('pl-diag-card'), fb = card.querySelector('.pl-feedback'), st = { sel: null, solved: false };
    function advance(ok) {
      it.ok = ok;
      if (last) diagResult(); else { d.i++; diagQuestion(); if (window.SC) window.SC.scrollTop(); }
    }
    function next() {
      var r = readAnswer(card, t, st.sel);
      if (r.s === 'tom') { fb.className = 'pl-feedback'; fb.textContent = 'Fyll i ' + (r.flera ? 'alla rutor' : 'ditt svar') + ', eller välj Hoppa över.'; return; }
      if (r.s === 'ogiltigt') { fb.className = 'pl-feedback bad'; fb.textContent = 'Det där kunde jag inte läsa som ett tal. Skriv t.ex. 12, −3, 0,5 eller 3/4.'; return; }
      advance(r.ok);
    }
    card.querySelector('[data-a="nasta"]').onclick = next;
    card.querySelector('[data-a="skip"]').onclick = function () { advance(false); };
    card.querySelectorAll('.pl-field input').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    });
    wireOptions(card, st, function () { card.querySelector('[data-a="nasta"]').disabled = false; });
  }

  function diagResult() {
    var d = diag, n = d.items.length, right = d.items.filter(function (x) { return x.ok; });
    var good = d.items.filter(function (x) { return x.ok; }), weak = d.items.filter(function (x) { return !x.ok; });
    var row = function (x, link) {
      var href = '#plugga/' + d.k.id + '/' + x.o.id + '/' + x.m.id;
      return '<li><span class="pl-res-ico ' + (x.ok ? 'ok' : 'bad') + '" aria-hidden="true">' + (x.ok ? '✓' : '✗') + '</span><span class="pl-res-txt"><b>' + esc(x.m.namn) + '</b><small>' + esc(x.o.namn) + '</small></span>' +
        (link ? '<a class="pl-res-link" href="' + href + '">Öva</a>' : '') + '</li>';
    };
    var msg = right.length === n ? 'Du klarade alla delar. Det är dags för uppgifter på A-nivå.' :
      right.length >= n * 0.7 ? 'Du har bra koll. Fokusera på delarna nedan så sitter resten.' :
      right.length >= n * 0.4 ? 'Du har en bra grund. Det finns några delar att öva extra på.' : 'Här finns mycket att vinna. Börja med delarna nedan, ett moment i taget.';
    var introKnapp = lektionerPa() ? '<a class="btn btn-g" href="#intro">Boka gratis introlektion</a>' : '';
    root.innerHTML = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest', href: '#plugga/nivatest' }, { t: d.k.namn }]) +
      '<div class="pl-top"><h1>' + right.length + ' av ' + n + ' rätt</h1><p class="lead">' + msg + '</p></div>' +
      '<div class="pl-res">' +
      (weak.length ? '<div class="card pl-res-col"><h2 class="display">Öva mer på</h2><ul class="pl-res-list">' + weak.map(function (x) { return row(x, true); }).join('') + '</ul></div>' : '') +
      (good.length ? '<div class="card pl-res-col"><h2 class="display">Det här klarade du</h2><ul class="pl-res-list">' + good.map(function (x) { return row(x, false); }).join('') + '</ul></div>' : '') +
      '</div>' +
      (gratislage() ? diagVidare(d.k, weak, introKnapp) :
      '<div class="pl-paket"><div class="pl-paket-main"><span class="display">Lås upp hela pluggpaketet</span>' +
      '<ul class="pl-paket-list">' + PAKET.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (BET ? '<p class="muted" style="font-size:14px">Har du en elevkod från Simon löser du in den på <a href="#plugga/konto">ditt konto</a>.</p></div>' +
        '<div class="pl-paket-btns"><a class="btn btn-p" href="#plugga/kop" id="pl-diag-buy">Lås upp för 149 kr</a>' + introKnapp + '</div></div>'
      : '<p class="muted" style="font-size:14px">Köp öppnar snart. Anmäl intresse så hör Simon av sig. Har du en elevkod från Simon löser du in den på <a href="#plugga/konto">ditt konto</a>.</p></div>' +
        '<div class="pl-paket-btns"><a class="btn btn-p" href="' + PAKET_MAIL + '">Anmäl intresse</a>' + introKnapp + '</div></div>')) +
      '<div class="pl-actions"><button type="button" class="btn btn-g btn-sm" id="pl-diag-again">Gör om testet med nya uppgifter</button><a class="btn btn-g btn-sm" href="#plugga/nivatest">Välj annan kurs</a></div>' +
      '</div></section>';
    var dbuy = document.getElementById('pl-diag-buy');
    if (dbuy && Konto) dbuy.onclick = function () { Konto.sparaFran(location.hash); };
    document.getElementById('pl-diag-again').onclick = function () { viewDiag(d.k); if (window.SC) window.SC.scrollTop(); };
    if (window.SC) window.SC.scrollTop();
  }

  // Gratisläget: vägen vidare från resultatet är rakt till uppgifterna (och ett konto för den som vill spara)
  function diagVidare(k, weak, extra) {
    var x = weak[0], inl = !!(Konto && Konto.arInloggad());
    return '<div class="pl-paket"><div class="pl-paket-main"><span class="display">' + (x ? 'Börja med ' + esc(x.m.namn.toLowerCase()) : 'Fortsätt träna') + '</span>' +
      '<p class="muted">Varje moment har kort teori och obegränsat med uppgifter på olika nivåer, med tips och fullständiga lösningar.' +
      (inl ? '' : ' Med ett gratis konto sparas dina framsteg mellan dina enheter.') + '</p></div>' +
      '<div class="pl-paket-btns"><a class="btn btn-p" href="#plugga/' + k.id + (x ? '/' + x.o.id + '/' + x.m.id : '') + '">' + (x ? 'Öva på momentet' : 'Välj område') + '</a>' +
      (inl ? '' : '<a class="btn btn-g" href="#plugga/konto/ny">Skapa ett gratis konto</a>') + extra + '</div></div>';
  }

  /* ---------- mina framsteg ----------
   * Inloggad: streak, lösta uppgifter per moment och nivå (user_progress) och passets slutdatum (inte i gratisläget).
   * Inte inloggad: det som sparats i den här webbläsaren, plus en uppmaning att logga in. */
  function viewProgress() {
    var s = Konto ? Konto.session() : Promise.resolve(null);
    root.innerHTML = '<section><div class="wrap" style="min-height:60vh"></div></section>';
    s.then(function (sess) {
      if (!sess) return viewProgressLocal();
      return Promise.all([Konto.profil(), Konto.framsteg()]).then(function (r) { viewProgressServer(r[0], r[1]); }, function () { viewProgressLocal(true); });
    }, function () { viewProgressLocal(); });
  }

  function viewProgressServer(p, rows) {
    var streak = Konto.streakIdag(p), today = p && p.last_active_date === Konto.idag();
    var pass = Konto.harPass(p), total = 0;
    // course_id + topic_id ('omrade/moment') -> {E, C, A}
    var by = {};
    rows.forEach(function (r) {
      var key = r.course_id + '/' + r.topic_id;
      (by[key] = by[key] || {})[r.difficulty] = r.solved_count;
      total += r.solved_count;
    });
    var days = pass ? Math.max(0, Math.ceil((new Date(p.premium_expires_at) - Date.now()) / 864e5)) : 0;
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Mina framsteg' }]) +
      '<div class="pl-top"><h1>Så långt har du kommit.</h1></div>' +
      '<div class="pl-sum">' +
      '<div class="pl-sum-streak"><span class="pl-sum-n">' + streak + '</span><span><b>' + (streak === 1 ? 'dag' : 'dagar') + ' i rad</b>' +
      '<small>' + (today ? 'Du har pluggat idag. Snyggt!' : streak ? 'Lös en uppgift idag så håller du streaken vid liv.' : 'Lös en uppgift idag så startar en ny streak.') + '</small></span></div>' +
      '<div class="pl-sum-side"><div><small class="muted">Lösta uppgifter</small><b>' + total + '</b></div>' +
      (gratislage() ? '<div><small class="muted">Övade moment</small><b>' + Object.keys(by).length + '</b></div>' :
      '<div><small class="muted">Ditt pass</small>' + (pass ? '<b>Gäller till ' + esc(datum(p.premium_expires_at)) + '</b><small class="muted">' + days + (days === 1 ? ' dag' : ' dagar') + ' kvar</small>'
        : '<b>Inget aktivt pass</b><a href="#plugga/konto">Lös in en elevkod eller anmäl intresse</a>') + '</div>') + '</div></div>';
    var any = false;
    html += '<div class="pl-prog-kol">';
    Plugga.kurser.forEach(function (k) {
      var list = [];
      k.omraden.forEach(function (o) { o.moment.forEach(function (m) { var v = by[k.id + '/' + o.id + '/' + m.id]; if (v) list.push({ o: o, m: m, v: v }); }); });
      if (!list.length) return;
      any = true;
      html += '<div class="card pl-prog"><div class="pl-prog-head"><span class="display">' + esc(k.namn) + '</span></div>' +
        '<div class="pl-table-wrap"><table class="pl-table"><caption class="sr">Lösta uppgifter per moment och nivå i ' + esc(k.namn) + '</caption>' +
        '<thead><tr><th scope="col">Moment</th><th scope="col"><abbr title="E-nivå">E</abbr></th><th scope="col"><abbr title="C-nivå">C</abbr></th><th scope="col"><abbr title="A-nivå">A</abbr></th></tr></thead><tbody>';
      list.forEach(function (x) {
        var cell = function (l) { return x.m.nivaer || l === 'C' ? '<td>' + (x.v[l] || 0) + '</td>' : '<td class="muted" aria-label="ingen nivå">–</td>'; };
        html += '<tr><th scope="row"><a href="#plugga/' + k.id + '/' + x.o.id + '/' + x.m.id + '">' + esc(x.m.namn) + '</a><small>' + esc(x.o.namn) + '</small></th>' + cell('E') + cell('C') + cell('A') + '</tr>';
      });
      html += '</tbody></table></div></div>';
    });
    html += '</div>';
    if (!any) {
      html += '<div class="card pl-tom"><b>Inga lösta uppgifter än.</b><span class="muted">Varje rätt svar sparas här, per moment och nivå. Gör nivåtestet för att se var du ska börja.</span>' +
        '<div class="pl-actions"><a class="btn btn-p btn-sm" href="#plugga/nivatest">Gör nivåtestet</a><a class="btn btn-g btn-sm" href="#plugga">Välj kurs</a></div></div>';
    }
    html += '<p class="muted" style="font-size:14px">Moment utan E/C/A-nivåer räknas som C. Nivåer för fler kurser kommer.</p>';
    root.innerHTML = html + '</div></section>';
  }

  function viewProgressLocal(failed) {
    var started = Plugga.kurser.filter(function (k) { return courseStats(k).done || k.omraden.some(function (o) { return o.moment.some(function (m) { return rightCount(k, o, m); }); }); });
    var html = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Mina framsteg' }]) +
      '<div class="pl-top"><h1>Så långt har du kommit.</h1>' +
      '<p class="lead">Ett moment räknas som klart efter ' + KLAR + ' rätt. Framstegen sparas bara i den här webbläsaren.</p></div>' +
      (failed ? '<p class="pl-feedback bad" role="alert">Dina sparade framsteg gick inte att hämta just nu. Här är det som finns i den här webbläsaren.</p>' :
      '<div class="pl-note"><span><b>Logga in för att spara streak och framsteg per nivå</b> och se dem på alla dina enheter.</span><a class="btn btn-g btn-sm" href="#plugga/konto">Logga in</a></div>');
    if (!started.length) {
      html += '<div class="card pl-tom"><b>Du har inte börjat ännu.</b><span class="muted">Gör nivåtestet för att se var du ska börja, eller välj en kurs direkt.</span>' +
        '<div class="pl-actions"><a class="btn btn-p btn-sm" href="#plugga/nivatest">Gör nivåtestet</a><a class="btn btn-g btn-sm" href="#plugga">Välj kurs</a></div></div>';
    }
    html += '<div class="pl-prog-kol">';
    started.forEach(function (k) {
      var s = courseStats(k);
      html += '<div class="card pl-prog"><div class="pl-prog-head"><span class="display">' + esc(k.namn) + '</span><span class="pl-tag' + (s.done === s.total ? ' done' : '') + '">' + s.done + ' av ' + s.total + ' klara</span></div>' + bar(s) + '<ul class="pl-prog-list">';
      k.omraden.forEach(function (o) {
        o.moment.forEach(function (m) {
          var n = rightCount(k, o, m); if (!n) return;
          html += '<li><a href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '"><span>' + esc(m.namn) + '</span><span class="pl-tag' + (n >= KLAR ? ' done' : '') + '">' + (n >= KLAR ? 'Klar · ' : '') + n + ' rätt</span></a></li>';
        });
      });
      html += '</ul></div>';
    });
    root.innerHTML = html + '</div></div></section>';
  }

  /* ---------- kontot: logga in, skapa konto, elevkod ---------- */
  var AUTH_FEL = {
    'Invalid login credentials': 'Fel e-post eller lösenord.',
    'Email not confirmed': 'Bekräfta din e-post först. Kolla inkorgen (och skräpposten).',
    'User already registered': 'Det finns redan ett konto med den e-posten. Logga in i stället.',
    'Password should be at least 6 characters.': 'Lösenordet måste vara minst 6 tecken.'
  };
  function authFel(e) { var m = e && (e.message || e.msg) || ''; return AUTH_FEL[m] || (/rate limit/i.test(m) ? 'För många försök. Vänta en stund och försök igen.' : 'Något gick fel. Försök igen om en stund.'); }
  // Googles egen logga i standardfärgerna. Enligt deras riktlinjer får den inte ändras.
  var GOOGLE_ICON = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var RETURFEL = {
    'avbruten': 'Inloggningen avbröts. Försök igen när du vill.',
    'gammal-lank': 'Länken är för gammal eller redan använd. Logga in, eller välj "Glömt lösenordet?" för att få en ny.',
    'annan-webblasare': 'Öppna länken i samma webbläsare som du begärde den i, eller välj "Glömt lösenordet?" för att få en ny.',
    'ej-klar': 'Vi kunde inte logga in dig automatiskt. Logga in här i stället.',
    'misslyckad': 'Inloggningen gick inte igenom. Försök igen.'
  };

  function viewKonto(sub) {
    root.innerHTML = '<section><div class="wrap" style="min-height:60vh"></div></section>';
    if (!Konto) return;
    Konto.konfigurerad().then(function (ok) {
      if (!ok) return kontoShell('<div class="card pl-auth"><b>Inloggningen är inte igång ännu.</b><span class="muted">' + (gratislage() ? 'Du kan plugga och göra nivåtestet utan konto.' : 'Nivåtestet och ett moment per kurs går att använda utan konto.') + '</span><a class="btn btn-g btn-sm" href="#plugga/nivatest" style="align-self:flex-start">Gör nivåtestet</a></div>', 'Konto');
      return Konto.session().then(function (sess) { if (sess) Konto.returfel();   // redan inloggad: felet ska inte ligga kvar till nästa person
        if (sub === 'raderat') kontoRaderat(); else if (sess && sub === 'nytt-losenord' && Konto.farBytaLosen()) kontoNyttLosen(); else if (sess && sub === 'radera') kontoRadera(); else if (sess) kontoInloggad(); else kontoLogin(sub === 'ny' ? 'ny' : 'in'); });
    });
  }
  function kontoShell(inner, h1, lead) {
    root.innerHTML = '<section><div class="wrap pl-sida">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: h1 }]) +
      '<div class="pl-top"><h1>' + esc(h1) + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</div>' +
      inner + '</div></section>';
  }

  // mode: 'in' (logga in) eller 'ny' (skapa konto)
  function kontoLogin(mode, forifylld) {
    var ny = mode === 'ny', gratis = gratislage(), kod = gratis ? null : Konto.vantandeKod();
    kontoShell('<div class="pl-login"><div class="card pl-auth">' +
      (kod ? '<p class="pl-note-s">Logga in eller skapa ett konto, så löses elevkoden <b>' + esc(kod) + '</b> in direkt.</p>' : '') +
      (Konto.googlePa() ? '<button type="button" class="btn btn-g pl-google" id="pl-google">' + GOOGLE_ICON + 'Fortsätt med Google</button>' +
      '<div class="pl-or" aria-hidden="true"><span>eller med e-post</span></div>' : '') +
      '<form id="pl-auth-form" novalidate>' +
      '<label class="pl-lbl" for="pl-email">E-post</label><input class="pl-inp" id="pl-email" type="email" autocomplete="email" required>' +
      '<label class="pl-lbl" for="pl-pw">Lösenord' + (ny ? ' <small class="muted">(minst 8 tecken)</small>' : '') + '</label>' +
      '<input class="pl-inp" id="pl-pw" type="password" autocomplete="' + (ny ? 'new-password' : 'current-password') + '" required minlength="' + (ny ? 8 : 1) + '">' +
      '<p class="pl-auth-msg" role="status" aria-live="polite"></p>' +
      '<div class="pl-auth-hint" id="pl-auth-hint" hidden></div>' +
      '<button type="submit" class="btn btn-p" id="pl-auth-go">' + (ny ? 'Skapa konto' : 'Logga in') + '</button></form>' +
      '<p class="pl-auth-int">' + (ny ? 'Vi sparar din e-post och dina framsteg. ' : '') + 'Läs <a href="/integritetspolicy.html">integritetspolicyn</a>' + (ny ? ' innan du skapar ett konto' : '') + '.</p>' +
      '<div class="pl-auth-alt">' + (ny ? '<span>Har du redan ett konto?</span> <button type="button" class="pl-linkbtn" id="pl-switch">Logga in</button>'
        : '<span>Inget konto än?</span> <button type="button" class="pl-linkbtn" id="pl-switch">Skapa konto</button><button type="button" class="pl-linkbtn" id="pl-forgot">Glömt lösenordet?</button>') + '</div>' +
      '</div><div class="pl-login-info"><h2 class="display">Det här får du med ett konto</h2><ul><li>Din streak och dina framsteg per nivå sparas och följer med mellan dina enheter.</li>' + (gratis ? '<li>Kontot är gratis.</li>' : '<li>Du kan lösa in en elevkod från Simon.</li>') + '</ul>' +
      '<p class="muted">' + (gratis ? 'Du behöver inget konto för att plugga. Teorin, uppgifterna, labben och nivåtestet är öppna för alla.' : 'Du behöver inget konto för teorin, nivåtestet eller det gratis momentet i varje kurs.') + '</p></div></div>', ny ? 'Skapa konto' : 'Logga in');
    var f = document.getElementById('pl-auth-form'), msg = f.querySelector('.pl-auth-msg'), go = document.getElementById('pl-auth-go');
    var email = document.getElementById('pl-email'), pw = document.getElementById('pl-pw'), hint = document.getElementById('pl-auth-hint');
    if (forifylld) email.value = forifylld;
    function say(t, cls) { msg.className = 'pl-auth-msg' + (cls ? ' ' + cls : ''); msg.textContent = t; hint.hidden = true; }
    var rf = Konto.returfel(); if (rf) say(RETURFEL[rf], 'bad');
    // efter registrering: väg vidare om mejlet aldrig kommer eller adressen redan har ett konto
    function visaHint(text) {
      hint.innerHTML = '<p>' + esc(text) + '</p><div class="pl-auth-hint-v"><button type="button" class="pl-linkbtn" id="pl-hint-in">Logga in</button>' +
        '<button type="button" class="pl-linkbtn" id="pl-hint-reset">Återställ lösenordet</button></div>';
      hint.hidden = false;
      var adr = email.value.trim();
      document.getElementById('pl-hint-in').onclick = function () { kontoLogin('in', adr); };
      document.getElementById('pl-hint-reset').onclick = function () {
        this.disabled = true;
        Konto.glomtLosen(adr).then(function () { msg.className = 'pl-auth-msg ok'; msg.textContent = 'Om det finns ett konto med ' + adr + ' har vi skickat en länk för att välja nytt lösenord.'; });
      };
    }
    document.getElementById('pl-switch').onclick = function () { kontoLogin(ny ? 'in' : 'ny', email.value.trim()); };
    var forgot = document.getElementById('pl-forgot');
    if (forgot) forgot.onclick = function () {
      if (!/.+@.+\..+/.test(email.value)) { say('Skriv din e-post ovanför först.', 'bad'); email.focus(); return; }
      Konto.glomtLosen(email.value.trim()).then(function () { say('Om det finns ett konto med den e-posten har vi skickat en länk för att välja nytt lösenord.', 'ok'); });
    };
    var gk = document.getElementById('pl-google');
    if (gk) gk.onclick = function () {
      gk.disabled = true;
      Konto.google().then(function (r) { if (r && r.error) { say(authFel(r.error), 'bad'); gk.disabled = false; } },
        function () { say('Kunde inte nå inloggningen. Kolla internetanslutningen.', 'bad'); gk.disabled = false; });
    };
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!/.+@.+\..+/.test(email.value)) { say('Skriv en giltig e-postadress.', 'bad'); email.focus(); return; }
      if (ny && pw.value.length < 8) { say('Lösenordet måste vara minst 8 tecken.', 'bad'); pw.focus(); return; }
      if (!pw.value) { say('Skriv ditt lösenord.', 'bad'); pw.focus(); return; }
      go.disabled = true; say(ny ? 'Skapar kontot …' : 'Loggar in …');
      (ny ? Konto.registrera(email.value.trim(), pw.value) : Konto.loggaIn(email.value.trim(), pw.value)).then(function (r) {
        go.disabled = false;
        if (r.error) return say(authFel(r.error), 'bad');
        if (ny && Konto.finnsRedan(r)) { say('Det finns redan ett konto med ' + email.value.trim() + '.', 'bad'); return visaHint('Logga in med ditt lösenord' + (Konto.googlePa() ? ' eller med Google' : '') + ', eller välj ett nytt lösenord.'); }
        if (ny && !r.data.session) { say('Kontot är skapat. Vi har skickat ett mejl till ' + email.value.trim() + '. Klicka på länken i det för att logga in.', 'ok'); return visaHint('Får du inget mejl inom några minuter? Titta i skräpposten. Du kanske redan har ett konto med den här adressen.'); }
        // inloggad: Konto.pa() ritar om sidan
      }, function () { go.disabled = false; say('Kunde inte nå inloggningen. Kolla internetanslutningen.', 'bad'); });
    };
  }

  // efter länken i "glömt lösenordet"-mejlet: eleven är inloggad och väljer ett nytt lösenord
  function kontoNyttLosen() {
    kontoShell('<div class="card pl-auth"><form id="pl-auth-form" novalidate>' +
      '<label class="pl-lbl" for="pl-pw">Nytt lösenord <small class="muted">(minst 8 tecken)</small></label>' +
      '<input class="pl-inp" id="pl-pw" type="password" autocomplete="new-password" required minlength="8">' +
      '<p class="pl-auth-msg" role="status" aria-live="polite"></p>' +
      '<button type="submit" class="btn btn-p" id="pl-auth-go">Spara lösenordet</button></form></div>', 'Välj nytt lösenord');
    var f = document.getElementById('pl-auth-form'), msg = f.querySelector('.pl-auth-msg'), pw = document.getElementById('pl-pw'), go = document.getElementById('pl-auth-go');
    f.onsubmit = function (e) {
      e.preventDefault();
      if (pw.value.length < 8) { msg.className = 'pl-auth-msg bad'; msg.textContent = 'Lösenordet måste vara minst 8 tecken.'; pw.focus(); return; }
      go.disabled = true;
      Konto.nyttLosen(pw.value).then(function (r) {
        go.disabled = false;
        if (r.error) { msg.className = 'pl-auth-msg bad'; msg.textContent = authFel(r.error); return; }
        msg.className = 'pl-auth-msg ok'; msg.textContent = 'Klart! Ditt nya lösenord är sparat.';
        setTimeout(function () { location.hash = '#plugga/konto'; }, 1200);
      });
    };
  }

  var RADERA_FEL = {
    'fel-losen': 'Fel lösenord, eller så är kontot redan raderat.',
    'for-manga-forsok': 'För många försök. Vänta en stund och försök igen.',
    'logga-in-igen': 'Logga ut och in igen, och radera sedan kontot inom tio minuter.',
    'inloggning': 'Kunde inte nå inloggningen. Kolla internetanslutningen och försök igen.',
    'oklart': 'Vi fick inget tydligt svar. Kontot kan redan vara raderat. Logga ut och försök logga in igen för att se.',
    'inte-inloggad': 'Du är inte inloggad längre. Logga in och försök igen.'
  };
  function kontoRadera() {
    var losen = Konto.harLosen();
    kontoShell('<div class="card pl-auth"><p><b>Det här tas bort för alltid:</b></p>' +
      '<ul class="pl-radera-lista"><li>ditt konto och din e-postadress</li><li>dina framsteg och din streak</li><li>' + (gratislage() ? 'allt annat som hör till kontot' : 'pass och inlösta elevkoder') + '</li><li>det som sidan har sparat i den här webbläsaren</li></ul>' +
      '<p class="muted">Det går inte att ångra. ' + (gratislage() ? 'En del kan finnas kvar en tid, till exempel i loggar. Läs mer i' : 'Har du betalat för något kan kvittot behöva sparas. Läs mer i') + ' <a href="/integritetspolicy.html#radera">integritetspolicyn</a>. Du kan fortsätta plugga utan konto.</p>' +
      '<form id="pl-radera-form" novalidate>' +
      (losen ? '<label class="pl-lbl" for="pl-pw">Ditt lösenord</label><input class="pl-inp" id="pl-pw" type="password" autocomplete="current-password" required>' : '') +
      '<label class="pl-kryss"><input type="checkbox" id="pl-radera-ja"><span>Jag förstår att kontot och mina framsteg försvinner för alltid.</span></label>' +
      '<p class="pl-auth-msg" role="status" aria-live="polite"></p>' +
      '<div class="pl-actions"><button type="submit" class="btn pl-fara" id="pl-radera-go">Radera kontot</button><a class="btn btn-g" href="#plugga/konto">Avbryt</a></div></form></div>', 'Radera kontot');
    var f = document.getElementById('pl-radera-form'), msg = f.querySelector('.pl-auth-msg'), go = document.getElementById('pl-radera-go');
    var pw = document.getElementById('pl-pw'), ja = document.getElementById('pl-radera-ja');
    function say(t) { msg.className = 'pl-auth-msg bad'; msg.textContent = t; }
    f.onsubmit = function (e) {
      e.preventDefault();
      if (go.disabled) return;
      if (pw && !pw.value) { say('Skriv ditt lösenord.'); pw.focus(); return; }
      if (!ja.checked) { say('Kryssa i rutan för att bekräfta.'); ja.focus(); return; }
      go.disabled = true; msg.className = 'pl-auth-msg'; msg.textContent = 'Raderar kontot …';
      Konto.radera(pw ? pw.value : '').then(function (r) {
        if (r.ok) { progress = {}; location.replace(location.pathname + '#plugga/konto/raderat'); location.reload(); return; }   // ny laddning: inget ligger kvar i minnet
        go.disabled = false; if (pw) pw.value = '';
        say(RADERA_FEL[r.fel] || 'Det gick inte att radera kontot just nu. Försök igen om en stund.');
      });
    };
  }
  function kontoRaderat() {
    kontoShell('<div class="card pl-auth"><b>Kontot är borta, och dina framsteg med det.</b><span class="muted">Uppgifter som sparats i andra webbläsare du har använt ligger kvar där tills du rensar dem. Du kan fortsätta plugga utan konto.</span>' +
      '<div class="pl-actions"><a class="btn btn-p btn-sm" href="#plugga">Till Plugga</a></div></div>', 'Kontot är raderat');
  }

  function kontoInloggad() {
    var v = Konto.losInVantande(), kod = v && v.kod;
    if (!v) { var tb = Konto.tillbaka(); if (tb) { location.hash = tb; return; } }   // t.ex. till köpsidan efter inloggningen
    var losKod = v ? v.p : Promise.resolve(null);
    losKod.then(function (kr) { return Konto.profil(!!kr).then(function (p) { return Konto.betalning().then(function (b) { return { p: p, kr: kr, bet: b }; }); }); }).then(function (x) {
      if (!x.p) return Konto.loggaUt();   // kontot är raderat, t.ex. från en annan enhet
      var p = x.p, pass = Konto.harPass(p), kr = x.kr, bet = x.bet, gratis = gratislage();
      var days = Konto.dagarKvar(p);
      kontoShell('<div class="pl-acct">' +
        '<div class="card pl-auth"><small class="muted">Inloggad som</small><b class="pl-email">' + esc(p.email || '') + '</b>' +
        (gratis ? '' : '<div class="pl-pass ' + (pass ? 'on' : '') + '"><small class="muted">Pluggpaketet</small>' +
        (pass ? '<b>Aktivt till ' + esc(datum(p.premium_expires_at)) + '</b><small>' + days + (days === 1 ? ' dag' : ' dagar') + ' kvar' + (p.unlocked_via_code ? ' · upplåst med elevkod' : '') + '</small>'
          : '<b>Inget aktivt pass</b><small>Ett moment per kurs och nivåtestet är gratis.</small>') + '</div>') +
        '<div class="pl-actions"><a class="btn btn-p btn-sm" href="#plugga/framsteg">Mina framsteg</a>' +
        (bet ? '<a class="btn btn-g btn-sm" href="#plugga/kop">' + (pass ? 'Fyll på 3 månader' : 'Lås upp för 149 kr') + '</a>' : '') +
        '<button type="button" class="btn btn-g btn-sm" id="pl-logout">Logga ut</button></div></div>' +
        (gratis ? '<div class="card pl-auth"><b>Fortsätt plugga</b><span class="muted">Alla kurser och övningar är just nu gratis. Rätta svar sparas på ditt konto, per moment och nivå.</span>' +
          '<div class="pl-actions"><a class="btn btn-g btn-sm" href="#plugga">Välj kurs</a><a class="btn btn-g btn-sm" href="#plugga/nivatest">Gör nivåtestet</a></div></div>' :
        '<div class="card pl-auth">' + codeForm('pl-acct-code') +
        (pass || bet ? '' : '<p class="muted" style="font-size:14px">Ingen kod? Köp öppnar snart. <a href="' + PAKET_MAIL + '">Anmäl intresse för pluggpaketet</a>.</p>') + '</div>') +
        '<div class="card pl-auth"><b>Dina uppgifter</b><span class="muted">Läs vad vi sparar och varför i <a href="/integritetspolicy.html">integritetspolicyn</a>. Du kan när som helst radera ditt konto.</span>' +
        '<div class="pl-actions"><a class="btn btn-g btn-sm" href="#plugga/konto/radera">Radera kontot</a></div></div>' +
        '</div>', 'Mitt konto');
      wireCode('pl-acct-code', function () { Konto.profil(true).then(kontoInloggad); });
      // Mina lektioner: betalda privatlektioner (bokade inloggad)
      // Avstängt visas kortet bara för den som redan har betalat, och utan bokningsknapp.
      var acct = root.querySelector('.pl-acct');
      Konto.lektioner().then(function (rows) {
        if (!acct.isConnected || (!lektionerPa() && !rows.length)) return;
        acct.insertAdjacentHTML('beforeend', '<div class="card pl-auth"><b>Mina lektioner</b>' + (rows.length
          ? '<ul class="lk-mina">' + rows.map(function (r) {
            return '<li><b>' + r.lessons_total + (r.lessons_total === 1 ? ' lektion' : ' lektioner') + (lektionerPa() ? ' · ' + r.amount_sek + ' kr' : '') + '</b>' +
              '<small class="muted">Betald ' + esc(datum(r.paid_at || r.created_at)) + ' · ' + (r.meeting_place === 'goteborg' ? 'på plats i Göteborg' : 'digitalt') + '</small>' +
              '<small class="muted">Önskad tid: ' + esc(r.preferred_time) + '</small></li>';
          }).join('') + '</ul><small class="muted">Simon hör av sig om exakta tider. Frågor? Svara på bekräftelsemejlet.</small>'
          : '<span class="muted">Du har inga betalda lektioner än.</span>') +
          (!lektionerPa() ? '' : rows.length
            ? '<a class="btn btn-p btn-sm" href="https://calendar.app.google/rZuH5xMf2R5YRBeV6" target="_blank" rel="noopener" style="align-self:flex-start">Boka lektioner</a>'
            : '<a class="btn btn-g btn-sm" href="#priser" style="align-self:flex-start">Boka lektioner</a>') + '</div>');
      }, function () {});
      if (kr) {
        var m = document.querySelector('#pl-acct-code .pl-code-msg');
        document.getElementById('pl-acct-code-in').value = kod;
        if (kr.status === 200 && kr.data.ok) { m.className = 'pl-code-msg ok'; m.textContent = 'Elevkoden är inlöst. Ditt pass gäller till ' + datum(kr.data.premium_expires_at) + '.'; }
        else { m.className = 'pl-code-msg bad'; m.textContent = KOD_FEL[kr.data && kr.data.fel] || 'Koden gick inte att lösa in.'; }
      }
      document.getElementById('pl-logout').onclick = function () { Konto.loggaUt(); };
    }, function () {
      kontoShell('<div class="card pl-auth"><p class="pl-feedback bad" role="alert">Kontot gick inte att hämta just nu. Försök igen om en stund.</p><button type="button" class="btn btn-g btn-sm" id="pl-logout">Logga ut</button></div>', 'Mitt konto');
      document.getElementById('pl-logout').onclick = function () { Konto.loggaUt(); };
    });
  }

  /* ---------- köp: sidan där betalningen startas, och tack-sidan efter Stripe ---------- */
  var KOP_FEL = {
    'ej-konfigurerad': 'Köp är inte påslaget ännu. Försök igen senare.',
    'inte-tillgangligt': 'Köp är inte öppna just nu.',
    betalfel: 'Stripe svarade inte. Inget har dragits. Försök igen om en stund.',
    'inte-inloggad': 'Du blev utloggad. Logga in igen och försök på nytt.',
    natverk: 'Kunde inte nå servern. Kolla internetanslutningen och försök igen.'
  };

  function viewKop(sub) {
    root.innerHTML = '<section><div class="wrap" style="min-height:60vh"></div></section>';
    if (!Konto) return;
    Promise.all([Konto.betalning(), Konto.session()]).then(function (r) {
      var bet = r[0], sess = r[1];
      if (!bet) return kontoShell('<div class="card pl-auth"><b>Köp öppnar snart.</b><span class="muted">Anmäl intresse så hör Simon av sig. Har du en elevkod löser du in den på ditt konto.</span>' +
        '<div class="pl-actions"><a class="btn btn-p btn-sm" href="' + PAKET_MAIL + '">Anmäl intresse</a><a class="btn btn-g btn-sm" href="#plugga/konto">Mitt konto</a></div></div>', 'Lås upp Studycoach');
      if (!sess) {
        return kontoShell('<div class="card pl-auth"><b>Skapa ett konto först</b><span class="muted">Passet knyts till ditt konto, så att du kan logga in från vilken enhet som helst och inte tappar dina framsteg.</span>' +
          '<div class="pl-actions"><a class="btn btn-p" href="#plugga/konto/ny" id="pl-kop-ny">Skapa konto</a><a class="btn btn-g" href="#plugga/konto" id="pl-kop-in">Logga in</a></div></div>', 'Lås upp Studycoach',
          'Du betalar 149 kr en gång och får 3 månaders full tillgång. Ingen prenumeration.');
      }
      Konto.profil(true).then(function (p) {
        var pass = Konto.harPass(p);
        kontoShell((sub === 'avbruten' ? '<p class="pl-note-s" role="status">Betalningen avbröts. Ingenting har dragits från ditt kort.</p>' : '') +
          '<div class="pl-paket"><div class="pl-paket-main"><span class="display">' + (pass ? 'Fyll på med 3 månader' : 'Hela Studycoach i 3 månader') + '</span>' +
          '<ul class="pl-paket-list">' + PAKET.slice(0, 3).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<p class="muted" style="font-size:15px">' + (pass ? 'Ditt pass gäller till ' + esc(datum(p.premium_expires_at)) + '. De nya månaderna läggs på efter det, så du förlorar inga dagar. ' : '') +
          'Du betalar säkert hos Stripe. ' + PRIS_RAD + '</p>' +
          '<p class="pl-code-msg bad" id="pl-kop-fel" role="alert"></p></div>' +
          '<div class="pl-paket-btns"><button type="button" class="btn btn-p" id="pl-kop-go">' + (pass ? 'Fyll på för 149 kr' : 'Betala 149 kr') + '</button></div></div>' +
          '<p class="muted" style="font-size:15px">Har du en elevkod från Simon? Lös in den på <a href="#plugga/konto">ditt konto</a>.</p>',
          pass ? 'Fyll på ditt pass' : 'Lås upp Studycoach');
        var go = document.getElementById('pl-kop-go'), fel = document.getElementById('pl-kop-fel');
        go.onclick = function () {
          go.disabled = true; fel.textContent = ''; go.textContent = 'Skickar dig till Stripe …';
          Konto.kop().then(function (x) {
            go.disabled = false; go.textContent = pass ? 'Fyll på för 149 kr' : 'Betala 149 kr';
            fel.textContent = KOP_FEL[x.fel] || 'Något gick fel. Försök igen om en stund.';
          });
        };
      }, function () {
        kontoShell('<div class="card pl-auth"><p class="pl-feedback bad" role="alert">Kontot gick inte att hämta just nu. Försök igen om en stund.</p></div>', 'Lås upp Studycoach');
      });
    });
  }

  // Efter betalningen: vänta tills webhooken har gett passet, utan att eleven behöver logga ut och in.
  function viewTack() {
    var tack = current.tack = {}, fore = Konto ? Konto.foreKop() : null;
    root.innerHTML = '<section><div class="wrap" style="min-height:60vh"></div></section>';
    if (!Konto) return;
    Konto.session().then(function (sess) {
      if (current.tack !== tack) return;
      if (!sess) return kontoShell('<div class="card pl-auth"><b>Logga in för att se ditt pass</b><span class="muted">Har du precis betalat? Logga in, så ligger passet där.</span><a class="btn btn-p" href="#plugga/konto">Logga in</a></div>', 'Tack för ditt köp');
      kontoShell('<div class="card pl-auth" id="pl-tack" aria-live="polite"></div>', 'Tack för ditt köp');
      var box = document.getElementById('pl-tack'), start = Date.now();
      function vantar() {
        box.innerHTML = '<div class="pl-spin" aria-hidden="true"></div><b>Vi bekräftar din betalning …</b><span class="muted">Det tar oftast några sekunder. Du behöver inte logga ut eller ladda om.</span>';
      }
      function klart(p) {
        Konto.glomForeKop();
        var till = Konto.fran() || '#plugga';
        Konto.sparaFran(null);
        box.innerHTML = '<span class="pl-tag free" style="align-self:flex-start">Betalning mottagen</span><b style="font-size:20px">Hela Studycoach är upplåst.</b>' +
          '<span class="muted">Ditt pass gäller till <b>' + esc(datum(p.premium_expires_at)) + '</b> (' + Konto.dagarKvar(p) + ' dagar). Ett kvitto skickas av Stripe till din e-post.</span>' +
          '<div class="pl-actions"><a class="btn btn-p" href="' + esc(till) + '">Fortsätt plugga</a><a class="btn btn-g" href="#plugga/framsteg">Mina framsteg</a></div>';
        syncAccountNav();
      }
      function seglare() {
        box.innerHTML = '<b>Betalningen är på väg</b><span class="muted">Stripe har inte hunnit bekräfta ännu. Passet aktiveras automatiskt så fort det sker, och du förlorar ingenting. Kolla igen om en liten stund. Har det gått mer än en timme: skriv till Simon så ordnar han det.</span>' +
          '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" id="pl-tack-igen">Kolla igen</button><a class="btn btn-g btn-sm" href="' + PAKET_MAIL.replace(/subject=[^&]*/, 'subject=' + encodeURIComponent('Betalning utan pass')) + '">Skriv till Simon</a></div>';
        document.getElementById('pl-tack-igen').onclick = function () { start = Date.now(); vantar(); titta(); };
      }
      function titta() {
        if (current.tack !== tack || !document.getElementById('pl-tack')) return;
        Konto.profil(true).then(function (p) {
          if (current.tack !== tack) return;
          // klart när passet gäller och (om vi vet det) slutdatumet har flyttats sedan innan köpet
          var ny = Konto.harPass(p) && (fore == null || fore === '' || new Date(p.premium_expires_at).getTime() > new Date(fore).getTime());
          if (ny) return klart(p);
          if (Date.now() - start > 40000) return seglare();
          setTimeout(titta, 1500);
        }, function () { if (current.tack === tack) { if (Date.now() - start > 40000) seglare(); else setTimeout(titta, 3000); } });
      }
      vantar(); titta();
    });
  }

  /* ---------- banderoll: passet går snart ut ---------- */
  var bannerTok = 0;
  function visaBanner(rutt) {
    var el = document.getElementById('plugga-banner'), tok = ++bannerTok;
    if (!el) return;
    el.innerHTML = '';
    if (!Konto || window.PASSKOP_PA !== true || ['kop', 'tack', 'konto', 'nivatest'].indexOf(rutt) !== -1) return;
    Konto.session().then(function (sess) {
      if (!sess || tok !== bannerTok) return;
      return Promise.all([Konto.profil(), Konto.betalning()]).then(function (r) {
        var p = r[0], dagar = Konto.dagarKvar(p);
        if (tok !== bannerTok || !r[1] || !dagar || dagar > 14) return;
        el.innerHTML = '<section class="pl-renew-wrap"><div class="wrap"><div class="pl-renew" role="region" aria-label="Ditt pass går snart ut">' +
          '<p>Ditt 3-månaderspass går ut om <b>' + dagar + (dagar === 1 ? ' dag' : ' dagar') + '</b>. Vill du fortsätta plugga inför proven? Fyll på med 3 nya månader för 149 kr (engångsbetalning, ingen prenumeration).</p>' +
          '<div class="pl-renew-act"><button type="button" class="btn btn-p btn-sm" id="pl-renew-go">Fyll på 3 månader – 149 kr</button><span class="pl-code-msg bad" id="pl-renew-fel" role="alert"></span></div></div></div></section>';
        var go = document.getElementById('pl-renew-go');
        go.onclick = function () {
          go.disabled = true; go.textContent = 'Skickar dig till Stripe …';
          Konto.kop().then(function (x) {
            go.disabled = false; go.textContent = 'Fyll på 3 månader – 149 kr';
            document.getElementById('pl-renew-fel').textContent = KOP_FEL[x.fel] || 'Något gick fel. Försök igen om en stund.';
          });
        };
      });
    }).catch(function () {});
  }

  // Menyn: "Logga in" eller "Mitt konto", och Mina framsteg när det finns något att visa
  function syncAccountNav() {
    if (typeof document === 'undefined') return;
    var a = document.getElementById('nav-konto'), inl = !!(Konto && Konto.arInloggad());
    if (a) { a.querySelector('span').textContent = inl ? 'Mitt konto' : 'Logga in'; a.setAttribute('aria-label', inl ? 'Mitt konto' : 'Logga in'); }
    var f = document.getElementById('nav-framsteg');
    if (f) f.hidden = !inl && !Object.keys(progress).length;
  }
  // inloggning/utloggning: rita om sidan om den beror på kontot
  if (Konto) Konto.pa(function (sess, handelse) {
    syncAccountNav();
    if (handelse !== 'SIGNED_IN' && handelse !== 'SIGNED_OUT') return;
    var h = decodeURIComponent((location.hash || '').replace('#', '')).split('/');
    if (h[0] !== 'plugga') return;
    if (h[1] === 'konto' || h[1] === 'framsteg') return Plugga.render(h.slice(1));
    var k = findCourse(h[1]), m = findMoment(findArea(k, h[2]), h[3]);
    if (m && !m.gratis && !gratislage()) Plugga.render(h.slice(1));
  });

  /* ---------- routing ---------- */
  function o_title(o, k) { return 'Teori: ' + o.namn + ' – ' + k.namn; }
  Plugga.render = function (parts) {
    root = document.getElementById('plugga-root');
    if (!root) return;
    if (current.obs) current.obs.disconnect();
    current = {};
    visaBanner(parts[0]);
    var title = 'Plugga matte';
    if (parts[0] === 'teori') {
      var tk = findCourse(parts[1]), to = findArea(tk, parts[2]);
      if (current.obs) current.obs.disconnect();
      if (to) { viewTheory(tk, to, parts[3]); title = o_title(to, tk); }
      else if (tk) { viewCourse(tk, 'teori'); title = 'Teori – ' + tk.namn; }
      else { viewStart('teori'); title = 'Teori i matte'; }
      document.title = title + ' | Studycoach';
      return;
    }
    if (parts[0] === 'nivatest') {
      var dk = findCourse(parts[1]);
      if (dk) { viewDiag(dk); title = 'Nivåtest – ' + dk.namn; } else { viewDiagStart(); title = 'Nivåtest i matte'; }
      document.title = title + ' | Studycoach';
      return;
    }
    if (parts[0] === 'framsteg') { viewProgress(); document.title = 'Mina framsteg | Studycoach'; return; }
    if (parts[0] === 'konto') { viewKonto(parts[1]); document.title = 'Konto | Studycoach'; return; }
    if (parts[0] === 'kop') { viewKop(parts[1]); document.title = 'Lås upp Studycoach | Studycoach'; return; }
    if (parts[0] === 'tack') { viewTack(); document.title = 'Tack för ditt köp | Studycoach'; return; }
    var k = findCourse(parts[0]), o = findArea(k, parts[1]), m = findMoment(o, parts[2]);
    if (m) { viewMoment(k, o, m, parts[3] === 'labb'); title = m.namn + ' – ' + k.namn; }
    else if (o) { viewArea(k, o); title = o.namn + ' – ' + k.namn; }
    else if (k) { viewCourse(k); title = k.namn; }
    else viewStart();
    document.title = title + ' | Studycoach';
  };
  syncNav();
  syncAccountNav();
})();
