/* Pluggverktyget på Studycoach.
 * Innehållet ligger i plugga/innehall/*.js och registreras med Plugga.kurs({...}).
 * Varje moment har teori (HTML med $tex$) och en lista uppgifter. En uppgift är
 * antingen ett objekt eller en funktion som skapar en ny variant varje gång.
 *
 * Uppgiftsobjekt:
 *   q        frågan (HTML med $tex$)
 *   svar     [{etikett, v, tol}]  sifferfält (v = rätt värde, tol = tillåten avvikelse)
 *   oordnad  true om fältens ordning inte spelar roll (t.ex. två rötter)
 *   val      ['alt A', 'alt B', ...] flervalsalternativ, ratt = index för rätt svar
 *   format   kort text om hur man svarar
 *   tips     ledtråd
 *   losning  fullständig lösning (HTML/tex), gärna som steg i en <ol>
 */
(function () {
  'use strict';

  var Plugga = window.Plugga = { kurser: [], H: {} };

  /* ---------- hjälpfunktioner för innehållsfilerna ---------- */
  var H = Plugga.H;
  H.R = String.raw;
  H.rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  H.nz = function (a, b) { var x; do { x = H.rnd(a, b); } while (x === 0); return x; };
  H.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  H.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  H.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; };
  H.round = function (x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; };
  // tal i tex med decimalkomma
  H.num = function (x) {
    var s = String(H.round(x, 6));
    if (s.indexOf('e') !== -1) s = x.toFixed(6).replace(/0+$/, '');
    return s.replace('.', '{,}');
  };
  // tal i vanlig text med decimalkomma
  H.sv = function (x) { return String(H.round(x, 6)).replace('.', ',').replace('-', '−'); };
  // tal med parentes om det är negativt
  H.par = function (x) { return x < 0 ? '(' + H.num(x) + ')' : H.num(x); };
  // förkortat bråk i tex
  H.frac = function (p, q) {
    if (q < 0) { p = -p; q = -q; }
    var g = H.gcd(p, q) || 1; p /= g; q /= g;
    if (q === 1) return String(p);
    return (p < 0 ? '-' : '') + '\\frac{' + Math.abs(p) + '}{' + q + '}';
  };
  // tecken + term, t.ex. term(-3,'x') = "- 3x", term(1,'x',true) = "x"
  H.term = function (c, v, first) {
    if (c === 0) return '';
    var abs = Math.abs(c);
    var body = (abs === 1 && v) ? v : H.num(abs) + (v || '');
    if (first) return (c < 0 ? '-' : '') + body;
    return (c < 0 ? ' - ' : ' + ') + body;
  };
  // polynom från koefficienter, högsta graden först
  H.poly = function (cs, v) {
    v = v || 'x';
    var n = cs.length - 1, out = '', first = true;
    cs.forEach(function (c, i) {
      var d = n - i;
      if (c === 0) return;
      var vv = d === 0 ? '' : (d === 1 ? v : v + '^{' + d + '}');
      out += H.term(c, vv, first);
      first = false;
    });
    return out || '0';
  };
  /* Graf som SVG. o = {x: [min, max], y: [min, max], xsteg, ysteg, xetikett (fn för text på x-axeln),
   *   kurvor: [{f, farg, namn, streck}], punkter: [[x, y]], namnX: 'x', namnY: 'y'}
   * Rutnätet följer xsteg/ysteg så att värden kan läsas av exakt. */
  var grafNr = 0;
  H.graf = function (o) {
    var W = 520, Hh = 380, P = 34, id = 'plg' + (++grafNr);
    var x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1], xs = o.xsteg || 1, ys = o.ysteg || 1;
    var sx = function (x) { return P + (x - x0) / (x1 - x0) * (W - 2 * P); };
    var sy = function (y) { return Hh - P - (y - y0) / (y1 - y0) * (Hh - 2 * P); };
    var r = function (v) { return Math.round(v * 10) / 10; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + (o.alt || 'Graf') + '" xmlns="http://www.w3.org/2000/svg">';
    out += '<defs><clipPath id="' + id + '"><rect x="' + P + '" y="' + P + '" width="' + (W - 2 * P) + '" height="' + (Hh - 2 * P) + '"/></clipPath></defs>';
    out += '<rect x="' + P + '" y="' + P + '" width="' + (W - 2 * P) + '" height="' + (Hh - 2 * P) + '" fill="#fff"/>';
    var i, v, lbl = o.xetikett || function (x) { return String(x).replace('-', '−'); };
    var nx = Math.round((x1 - x0) / xs), ny = Math.round((y1 - y0) / ys);
    var everyX = nx > 16 ? 2 : 1, everyY = ny > 14 ? 2 : 1;
    for (i = 0; i <= nx; i++) { v = x0 + i * xs; out += '<line x1="' + r(sx(v)) + '" y1="' + P + '" x2="' + r(sx(v)) + '" y2="' + (Hh - P) + '" stroke="#E6E6DF" stroke-width="1"/>'; }
    for (i = 0; i <= ny; i++) { v = y0 + i * ys; out += '<line x1="' + P + '" y1="' + r(sy(v)) + '" x2="' + (W - P) + '" y2="' + r(sy(v)) + '" stroke="#E6E6DF" stroke-width="1"/>'; }
    var ax = (y0 <= 0 && y1 >= 0) ? sy(0) : Hh - P, ay = (x0 <= 0 && x1 >= 0) ? sx(0) : P;
    out += '<line x1="' + P + '" y1="' + r(ax) + '" x2="' + (W - P + 10) + '" y2="' + r(ax) + '" stroke="#16181D" stroke-width="1.5"/>';
    out += '<line x1="' + r(ay) + '" y1="' + (Hh - P) + '" x2="' + r(ay) + '" y2="' + (P - 10) + '" stroke="#16181D" stroke-width="1.5"/>';
    out += '<path d="M' + (W - P + 10) + ' ' + r(ax) + ' l-8 -4 v8 z" fill="#16181D"/><path d="M' + r(ay) + ' ' + (P - 10) + ' l-4 8 h8 z" fill="#16181D"/>';
    out += '<text x="' + (W - P + 6) + '" y="' + r(ax + 18) + '" font-size="14" font-style="italic" fill="#16181D">' + (o.namnX || 'x') + '</text>';
    out += '<text x="' + r(ay + 8) + '" y="' + (P - 6) + '" font-size="14" font-style="italic" fill="#16181D">' + (o.namnY || 'y') + '</text>';
    for (i = 0; i <= nx; i++) { v = x0 + i * xs; if (Math.abs(v) < 1e-9 || i % everyX) continue; out += '<text x="' + r(sx(v)) + '" y="' + r(Math.min(ax + 16, Hh - 6)) + '" font-size="12" text-anchor="middle" fill="#555A64">' + lbl(H.round(v, 6)) + '</text>'; }
    for (i = 0; i <= ny; i++) { v = y0 + i * ys; if (Math.abs(v) < 1e-9 || i % everyY) continue; out += '<text x="' + r(Math.max(ay - 6, 26)) + '" y="' + r(sy(v) + 4) + '" font-size="12" text-anchor="end" fill="#555A64">' + String(H.round(v, 6)).replace('-', '−').replace('.', ',') + '</text>'; }
    if (x0 <= 0 && x1 >= 0 && y0 <= 0 && y1 >= 0) out += '<text x="' + r(sx(0) - 6) + '" y="' + r(sy(0) + 16) + '" font-size="12" text-anchor="end" fill="#555A64">0</text>';
    var cols = ['#2456D6', '#D9480F', '#2E9E4F'];
    (o.kurvor || []).forEach(function (k, j) {
      var pts = [], N = 400, prev = null;
      for (i = 0; i <= N; i++) {
        var x = x0 + (x1 - x0) * i / N, y = k.f(x);
        if (!isFinite(y) || y > y1 + (y1 - y0) || y < y0 - (y1 - y0)) { prev = null; continue; }
        pts.push((prev === null ? 'M' : 'L') + r(sx(x)) + ' ' + r(sy(y))); prev = y;
      }
      out += '<path d="' + pts.join(' ') + '" fill="none" stroke="' + (k.farg || cols[j % 3]) + '" stroke-width="' + (k.streck ? 2 : 3) + '"' + (k.streck ? ' stroke-dasharray="7 5"' : '') + ' clip-path="url(#' + id + ')" stroke-linecap="round"/>';
      if (k.namn) {
        var lx = k.namnX != null ? k.namnX : x1 - (x1 - x0) * 0.08, ly = k.f(lx);
        if (isFinite(ly) && ly < y1 && ly > y0) out += '<text x="' + r(sx(lx) + 6) + '" y="' + r(sy(ly) - 8) + '" font-size="15" font-style="italic" font-weight="600" fill="' + (k.farg || cols[j % 3]) + '">' + k.namn + '</text>';
      }
    });
    (o.punkter || []).forEach(function (p) { out += '<circle cx="' + r(sx(p[0])) + '" cy="' + r(sy(p[1])) + '" r="4.5" fill="#16181D"/>'; });
    return '<div class="pl-graf">' + out + '</svg></div>';
  };

  // "Hitta felet": en elevlösning där exakt ett steg är fel. felIndex räknas från 0.
  H.felet = function (uppgift, steps, felIndex, forklaring, rattLosning) {
    return {
      typ: 'felet', ordnad: true,
      q: 'En elev löste uppgiften: ' + uppgift + '<div class="pl-elev">' + H.steg(steps) + '</div>I vilket steg blev det fel?',
      val: steps.map(function (_, i) { return 'Steg ' + (i + 1); }), ratt: felIndex,
      tips: 'Kontrollera stegen ett i taget. Stämmer varje steg med det som stod i steget innan?',
      losning: '<p>Felet är i steg ' + (felIndex + 1) + '. ' + forklaring + '</p>' + (rattLosning ? '<p style="margin-top:8px">Rätt lösning:</p>' + rattLosning : '')
    };
  };
  H.steg = function (arr) { return '<ol>' + arr.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; };

  /* ---------- registrering ---------- */
  Plugga.kurs = function (k) { Plugga.kurser.push(k); };
  // lägg till uppgifter i ett befintligt moment, t.ex. Plugga.lagg('ma4/komplexa-tal/polar-form', [fn])
  Plugga.lagg = function (path, uppg) {
    var p = path.split('/'), m = findMoment(findArea(findCourse(p[0]), p[1]), p[2]);
    if (!m) throw new Error('Okänt moment: ' + path);
    m.uppg = m.uppg.concat(uppg);
  };
  function findCourse(id) { return Plugga.kurser.filter(function (k) { return k.id === id; })[0]; }
  function findArea(k, id) { return k && k.omraden.filter(function (o) { return o.id === id; })[0]; }
  function findMoment(o, id) { return o && o.moment.filter(function (m) { return m.id === id; })[0]; }

  /* ---------- framsteg (sparas i webbläsaren) ---------- */
  var KEY = 'studycoach-plugga-v1';
  var progress = {};
  try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { progress = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) {} syncNav(); }
  // knappen "Mina framsteg" i menyn visas först när eleven har gjort något
  function syncNav() { if (typeof document === 'undefined') return; var el = document.getElementById('nav-framsteg'); if (el) el.hidden = !Object.keys(progress).length; }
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
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, function (_, t) {
      return katex.renderToString(t, { displayMode: true, throwOnError: false });
    });
    return s.replace(/\$([^$]+?)\$/g, function (_, t) {
      return katex.renderToString(t, { throwOnError: false });
    });
  }
  Plugga.tx = tx;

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

  var ICON_OK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg>';
  var ICON_BAD = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICON_SEARCH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#555A64" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';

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
        return '<a class="pl-hit" href="#plugga/' + (teori ? 'teori/' : '') + x.k.id + '/' + x.o.id + '/' + x.m.id + '"><span><b style="font-weight:600">' + esc(x.m.namn) + '</b><br><small>' + esc(x.k.namn) + ' · ' + esc(x.o.namn) + '</small></span><span class="pl-card-arrow" aria-hidden="true">→</span></a>';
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
    { t: 'Börja med ett gammalt prov eller ett diagnostiskt test', d: 'Det bästa sättet att börja plugga inför ett prov är att göra ett gammalt prov eller ett diagnostiskt test. Då ser du vad du behöver träna mest på i stället för att gissa.', link: 'Gör det gratis nivåtestet', href: '#plugga/nivatest' },
    { t: 'Kort och fokuserat slår långt', d: 'En timme med full fokus och mobilen i ett annat rum ger ofta mer än fyra timmar med den bredvid dig.' },
    { t: 'Förstå varför, inte bara hur', d: 'Försök verkligen förstå teorin bakom. Den som förstår en formel behöver inte plugga in den rakt upp och ner.' },
    { t: 'Se matten som ett pussel', d: 'Tänk på en uppgift som ett korsord eller ett pussel. Det är lite roligt att hitta vägen fram.' },
    { t: 'Plugga med kompisar', d: 'Ta hjälp av varandra. Sitt och plugga tillsammans och förklara för varandra när någon fastnar.' },
    { t: 'Svårt, men inte omöjligt', d: 'Matte kan vara jättesvårt. Men det är också jättekul när man klarar det.' }
  ];
  function tipsBlock() {
    return '<aside class="pl-tips" aria-label="Simons pluggtips"><div class="pl-tips-head"><span class="eyebrow">Innan du börjar</span><h2 class="pl-tips-title">Simons pluggtips</h2></div>' +
      '<ol class="pl-tips-list">' + TIPS.map(function (x, i) {
        return '<li><span class="pl-tips-n">' + (i + 1) + '</span><div><b>' + esc(x.t) + '</b><p>' + esc(x.d) + '</p>' + (x.link ? '<a class="pl-tips-link" href="' + x.href + '">' + esc(x.link) + '</a>' : '') + '</div></li>';
      }).join('') + '</ol></aside>';
  }

  function viewStart(mode) {
    var teori = mode === 'teori', base = teori ? '#plugga/teori/' : '#plugga/';
    var groups = [
      { id: 'hs', t: 'Högstadiet' },
      { id: 'gy', t: 'Gymnasiet' }
    ];
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:36px">' +
      '<div class="pl-top stagger"><span class="eyebrow">Pluggverktyget</span>' +
      (teori ? '<h1 style="font-size:2.8rem">Läs på om<br>det du behöver.</h1>' +
        '<p class="lead" style="max-width:640px">All teori samlad per kurs och område, med förklaringar och exempel. När du har läst kan du gå direkt till uppgifter om samma sak.</p></div>'
        : '<h1 style="font-size:2.8rem">Plugga matte själv,<br>steg för steg.</h1>' +
        '<p class="lead" style="max-width:640px">Välj din årskurs eller kurs, sedan område och moment. Varje moment har en kort teoridel och uppgifter som rättas direkt, med tips och fullständiga lösningar.</p></div>') +
      modeTabs(mode) +
      searchBox('', teori ? 'Sök teori, t.ex. "komplexa tal" eller "procent"' : 'Sök moment, t.ex. "komplexa tal" eller "procent"', mode);
    html += tipsBlock();
    groups.forEach(function (g) {
      var ks = Plugga.kurser.filter(function (k) { return k.grupp === g.id; });
      html += '<div class="pl-group"><h3>' + g.t + '</h3><div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">';
      ks.forEach(function (k) {
        var s = courseStats(k);
        html += '<a class="card pl-course" href="' + base + k.id + '"><span class="big">' + esc(k.kort) + '</span><b>' + esc(k.namn) + '</b>' +
          '<span class="muted" style="font-size:15px">' + esc(k.beskr) + '</span>' +
          (teori ? '<span class="pl-meta"><span class="pl-tag">' + k.omraden.length + ' områden · ' + s.total + ' moment</span><span class="pl-card-arrow" style="margin-left:auto">Läs →</span></span></a>'
            : '<span class="pl-meta"><span class="pl-tag' + (s.done ? ' done' : '') + '">' + s.done + ' av ' + s.total + ' moment klara</span>' + bar(s) + '</span></a>');
      });
      html += '</div></div>';
    });
    if (!teori) html += npBlock();
    html += '<p class="muted" style="font-size:14px;max-width:760px">Innehållet följer Skolverkets centrala innehåll för matematik i årskurs 7–9 (Lgr22) och gymnasiets kurser Matematik 1c–5. Går du a- eller b-spåret finns det mesta av ditt innehåll också här. Dina framsteg sparas bara i den här webbläsaren.</p>';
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
    var html = '<div class="pl-group" id="pl-np"><h3>Gamla nationella prov</h3>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">';
    NP.forEach(function (n) {
      html += '<a class="card pl-np" href="' + n.href + '" target="_blank" rel="noopener"><span class="display" style="font-size:22px">' + esc(n.t) + '</span>' +
        '<span class="muted" style="font-size:15px">' + esc(n.d) + '</span><span class="pl-np-link">Öppna proven ↗</span></a>';
    });
    html += '</div><p class="muted" style="font-size:14px;margin-top:12px;max-width:760px">Proven publiceras av PRIM-gruppen vid Stockholms universitet. Tips: gör provet på tid, rätta själv med bedömningsanvisningarna och öva sedan på momenten du tappade poäng på här i pluggverktyget.</p></div>';
    return html;
  }

  function viewCourse(k, mode) {
    var teori = mode === 'teori', base = teori ? '#plugga/teori/' : '#plugga/';
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs(teori ? [{ t: 'Plugga', href: '#plugga' }, { t: 'Teori', href: '#plugga/teori' }, { t: k.namn }] : [{ t: 'Plugga', href: '#plugga' }, { t: k.namn }]) +
      '<div class="pl-top stagger"><span class="eyebrow">' + esc(k.kort) + (teori ? ' · Teori' : '') + '</span><h1 style="font-size:2.6rem">' + esc(k.namn) + '</h1>' +
      '<p class="lead" style="max-width:640px">' + esc(k.beskr) + (teori ? ' Välj vilket område du vill läsa om.' : ' Välj ett område.') + '</p></div>' +
      modeTabs(mode, k.id) +
      searchBox(k.id, 'Sök i ' + k.namn + ' …', mode) +
      '<div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">';
    k.omraden.forEach(function (o) {
      var s = areaStats(k, o);
      html += '<a class="card" href="' + base + k.id + '/' + o.id + '"><span class="display" style="font-size:22px">' + esc(o.namn) + '</span>' +
        '<span class="muted" style="font-size:15px">' + esc(o.beskr) + '</span>' +
        (teori ? '<span class="pl-meta"><span class="pl-tag">' + o.moment.length + ' moment</span><span class="pl-card-arrow" style="margin-left:auto">Läs →</span></span></a>'
          : '<span class="pl-meta"><span class="pl-tag' + (s.done === s.total ? ' done' : '') + '">' + s.done + '/' + s.total + ' klara</span>' + bar(s) + '</span></a>');
    });
    html += '</div>';
    if (!teori) html += '<p style="font-size:15px">Osäker på var du ska börja? <a href="#plugga/nivatest/' + k.id + '">Gör det gratis nivåtestet för ' + esc(k.namn) + '</a>.</p>';
    var np = !teori && NP.filter(function (n) { return n.id === k.id; })[0];
    if (np) html += '<p style="font-size:15px">Inför provet: <a href="' + np.href + '" target="_blank" rel="noopener">gamla nationella prov för ' + esc(np.t) + ' ↗</a></p>';
    html += '</div></section>';
    root.innerHTML = html;
    wireSearch();
  }

  // Teori: allt om ett område på en sida. Om ett moment anges scrollar sidan dit.
  function viewTheory(k, o, mId) {
    var ai = k.omraden.indexOf(o), prev = k.omraden[ai - 1], next = k.omraden[ai + 1];
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:24px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Teori', href: '#plugga/teori' }, { t: k.namn, href: '#plugga/teori/' + k.id }, { t: o.namn }]) +
      '<div class="pl-moment"><div class="pl-main">' +
      '<div class="pl-top"><span class="eyebrow">' + esc(k.kort) + ' · Teori</span><h1 style="font-size:2.4rem">' + esc(o.namn) + '</h1>' +
      '<p class="lead" style="max-width:640px">' + esc(o.beskr) + '</p></div>';
    o.moment.forEach(function (m, i) {
      html += '<article class="pl-theory pl-tsec" id="pl-t-' + m.id + '"><span class="pl-tag" style="align-self:flex-start">Moment ' + (i + 1) + '</span>' +
        '<h2 class="pl-th">' + esc(m.namn) + '</h2>' + tx(m.teori) +
        '<a class="btn btn-g btn-sm pl-train" href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '">Träna på ' + esc(m.namn.toLowerCase()) + ' →</a></article>';
    });
    html += '<div class="pl-tnav">' +
      (prev ? '<a class="card" href="#plugga/teori/' + k.id + '/' + prev.id + '"><small class="muted">← Föregående område</small><b>' + esc(prev.namn) + '</b></a>' : '<span></span>') +
      (next ? '<a class="card" href="#plugga/teori/' + k.id + '/' + next.id + '" style="text-align:right"><small class="muted">Nästa område →</small><b>' + esc(next.namn) + '</b></a>' : '<span></span>') +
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
      '<div class="pl-help"><span>Vill du gå igenom ' + esc(o.namn.toLowerCase()) + ' med någon? Första lektionen är gratis.</span> <a href="#intro">Läs om introlektionen</a></div>' +
      '</aside></div></div></section>';
    root.innerHTML = html;
    if (mId) {
      var el = document.getElementById('pl-t-' + mId);
      if (el) setTimeout(function () { if (window.SC) window.SC.scrollToEl(el, 96); else el.scrollIntoView({ block: 'start' }); }, 30);
    }
  }

  function viewArea(k, o) {
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: k.namn, href: '#plugga/' + k.id }, { t: o.namn }]) +
      '<div class="pl-top stagger"><span class="eyebrow">' + esc(k.namn) + '</span><h1 style="font-size:2.6rem">' + esc(o.namn) + '</h1>' +
      '<p class="lead" style="max-width:640px">' + esc(o.beskr) + '</p></div>' +
      '<div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">';
    o.moment.forEach(function (m, i) {
      var n = rightCount(k, o, m), done = n >= KLAR;
      html += '<a class="card" href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '"><span class="pl-tag" style="align-self:flex-start">Moment ' + (i + 1) + '</span>' +
        '<span class="display" style="font-size:21px">' + esc(m.namn) + '</span>' +
        (m.kort ? '<span class="muted" style="font-size:15px">' + tx(m.kort) + '</span>' : '') +
        '<span class="pl-meta">' + (done ? '<span class="pl-tag done">Klar · ' + n + ' rätt</span>' : (n ? '<span class="pl-tag">' + n + ' rätt</span>' : '')) +
        '<span class="pl-card-arrow" style="margin-left:auto">Teori och uppgifter →</span></span></a>';
    });
    html += '</div></div></section>';
    root.innerHTML = html;
  }

  function viewMoment(k, o, m) {
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:24px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: k.namn, href: '#plugga/' + k.id }, { t: o.namn, href: '#plugga/' + k.id + '/' + o.id }, { t: m.namn }]) +
      '<div class="pl-moment"><div class="pl-main">' +
      '<div class="pl-top"><span class="eyebrow">' + esc(k.kort + ' · ' + o.namn) + '</span><h1 style="font-size:2.4rem">' + esc(m.namn) + '</h1></div>' +
      '<details class="pl-tfold"><summary><span><span class="eyebrow">Teori</span><br>' + esc(m.namn) + '</span></summary><article class="pl-theory">' + tx(m.teori) + '</article></details>' +
      '<div id="pl-task-wrap"></div>' +
      '</div><aside class="pl-side">' +
      '<div class="card"><b>Fler moment i ' + esc(o.namn.toLowerCase()) + '</b><ul class="pl-list">' +
      o.moment.map(function (mm) {
        return '<li><a class="' + (mm === m ? 'on' : '') + '" href="#plugga/' + k.id + '/' + o.id + '/' + mm.id + '"><span>' + esc(mm.namn) + '</span>' + (isDone(k, o, mm) ? '<span class="pl-check" aria-label="klar">✓</span>' : '') + '</a></li>';
      }).join('') + '</ul></div>' +
      '<a class="pl-side-link" href="#plugga/teori/' + k.id + '/' + o.id + '/' + m.id + '">Läs all teori om ' + esc(o.namn.toLowerCase()) + ' →</a>' +
      '<div class="pl-help"><span>Vill du gå igenom ' + esc(m.namn.toLowerCase()) + ' med någon? Första lektionen är gratis.</span> <a href="#intro">Läs om introlektionen</a></div>' +
      '</aside></div></div></section>';
    root.innerHTML = html;
    if (current.obs) current.obs.disconnect();
    current = { k: k, o: o, m: m, streak: 0, num: 0, queue: [], stuck: 0 };
    startTasks();
  }

  /* ---------- nivåer ----------
   * Ett moment kan ha uppgifter per nivå: m.niva = { E: [...], C: [...], A: [...] }, satt med
   * Plugga.nivaer('kurs/omrade/moment', {...}). Moment utan nivåer använder m.uppg som förut.
   * Äldre uppgifter i m.uppg räknas som C-nivå när momentet har nivåer. */
  var NIV = {
    E: { namn: 'E-nivå', kort: 'Grunder', beskr: 'Grundläggande beräkningar och raka standarduppgifter.' },
    C: { namn: 'C-nivå', kort: 'Tillämpa', beskr: 'Baklängesproblem, ekvationstänk och vardagsnära textuppgifter.' },
    A: { namn: 'A-nivå', kort: 'Resonera', beskr: 'Resonemang, algebraiska uttryck och flerstegsproblem.' }
  };
  Plugga.NIV = NIV;
  var NKEY = 'studycoach-plugga-niva';
  function savedLevel() { try { var v = localStorage.getItem(NKEY); if (NIV[v]) return v; } catch (e) {} return 'E'; }
  function saveLevel(v) { try { localStorage.setItem(NKEY, v); } catch (e) {} }
  Plugga.nivaer = function (path, sets) {
    var p = path.split('/'), m = findMoment(findArea(findCourse(p[0]), p[1]), p[2]);
    if (!m) throw new Error('Okänt moment: ' + path);
    m.niva = sets;
  };
  // lvl: 'E' | 'C' | 'A', eller 'EC' (nivåtestet: E och C blandat)
  function pool(m, lvl) {
    if (!m.niva) return m.uppg;
    var n = m.niva;
    if (lvl === 'EC') return (n.E || []).concat(n.C || [], m.uppg);
    var p = (n[lvl] || []).slice();
    return lvl === 'C' ? p.concat(m.uppg) : p;
  }
  Plugga.pool = pool;

  // gör en uppgift av en mall (objekt eller generatorfunktion); blandar flervalsalternativen
  function build(item) {
    var t = typeof item === 'function' ? item(H) : item;
    if (t.val && !t.ordnad) {
      var order = H.shuffle(t.val.map(function (_, i) { return i; }));
      var copy = {}; for (var key in t) copy[key] = t[key];
      copy.val = order.map(function (i) { return t.val[i]; });
      copy.ratt = order.indexOf(t.ratt);
      t = copy;
    }
    return t;
  }
  Plugga.build = build;

  /* ---------- övningskortet: en uppgift i taget ---------- */
  var STUCK = 3;
  function makeTask() {
    if (!current.queue.length) {
      // varje mall används en gång innan någon upprepas, och aldrig samma två gånger i rad
      var q = H.shuffle(pool(current.m, current.niva));
      if (q.length > 1 && q[0] === current.last) q.push(q.shift());
      current.queue = q;
    }
    current.last = current.queue.shift();
    return build(current.last);
  }

  function levelPicker() {
    var html = '<div class="pl-levels" role="group" aria-label="Välj nivå">';
    ['E', 'C', 'A'].forEach(function (v) {
      html += '<button type="button" class="pl-level' + (v === current.niva ? ' on' : '') + '" data-v="' + v + '" aria-pressed="' + (v === current.niva) + '"><b>' + NIV[v].namn + '</b><span>' + NIV[v].kort + '</span></button>';
    });
    return html + '</div><p class="muted pl-level-desc" id="pl-ldesc">' + NIV[current.niva].beskr + '</p>';
  }

  function startTasks() {
    current.niva = current.m.niva ? savedLevel() : null;
    current.queue = [];
    var wrap = document.getElementById('pl-task-wrap');
    wrap.innerHTML = '<div class="pl-tasks-head"><span class="display" style="font-size:24px">Träna</span><span class="pl-streak" id="pl-streak" hidden></span></div>' +
      (current.niva ? levelPicker() : '') + '<div id="pl-tasks" class="pl-tasks"></div>';
    wrap.querySelectorAll('.pl-level').forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-v');
        if (v === current.niva) return;
        current.niva = v; current.queue = []; current.num = 0; current.streak = 0; setStreak();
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
    var card = taskCard(makeTask(), ++current.num);
    box.innerHTML = '';
    box.appendChild(card);
    if (focus) {
      card.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 90 && window.SC) window.SC.scrollToEl(card, 96);
    }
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

  function taskCard(t, nr) {
    var st = { wrong: 0, solved: false, sel: null, tip: 0, sol: false };
    var hints = [].concat(t.tips || 'Gå tillbaka till teorin ovanför och leta efter ett liknande exempel.');
    var card = document.createElement('div');
    card.className = 'pl-task';
    card.tabIndex = -1;
    card.innerHTML = '<div class="pl-task-head"><span class="display">Uppgift ' + nr + '</span>' +
      (t.typ === 'felet' ? '<span class="pl-tag felet">Hitta felet</span>' : '') + (t.graf ? '<span class="pl-tag graf">Graf</span>' : '') + '</div>' +
      '<div class="pl-q">' + tx(t.q, t.typ === 'felet') + '</div>' + answerHtml(t, 'pl-in-' + nr) +
      '<div class="pl-feedback" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" data-a="svara"' + (t.val ? ' disabled' : '') + '>Kontrollera svar</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="tips">Visa tips</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="losning">Visa fullständig lösning</button>' +
      '<button type="button" class="btn btn-g btn-sm pl-new" data-a="ny">Ny uppgift</button></div>' +
      '<div class="pl-extra"><div data-x="tips"></div><div data-x="losning"></div><div data-x="fastnat"></div></div>';

    var fb = card.querySelector('.pl-feedback');
    var q = function (sel) { return card.querySelector(sel); };

    function finish() {
      st.solved = true;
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
        if (current.stuck >= STUCK) {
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
    var cols = ['#2456D6', '#2E9E4F', '#9DB0FF', '#F2B33D', '#16181D'];
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('i');
      var a = (i / 18) * Math.PI * 2, d = 90 + Math.random() * 90;
      p.style.background = cols[i % cols.length];
      p.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px');
      p.style.setProperty('--y', Math.round(Math.sin(a) * d * 0.7) + 'px');
      p.style.setProperty('--r', Math.round(Math.random() * 540) + 'deg');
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
  var PAKET_MAIL = 'mailto:simon.segerstedt2@gmail.com?subject=' + encodeURIComponent('Intresse för pluggpaketet (149 kr)') +
    '&body=' + encodeURIComponent('Hej Simon! Jag vill gärna veta mer om pluggpaketet.');

  // text enligt Simon (15 dec 2026)
  var PAKET = [
    'Obegränsat med dynamiska matteuppgifter i alla kurser (Åk 7–9 och Matte 1–5)',
    'Uppgifter anpassade efter E-, C- och A-nivå med stegvisa tips och fullständiga lösningar',
    'Diagnostiska nivåtester som visar vad du behöver träna mest på inför prov',
    '149 kr för 3 månaders full tillgång (engångsbetalning – ingen prenumeration)'
  ];

  function diagItems(k) {
    var all = [];
    k.omraden.forEach(function (o, oi) { o.moment.forEach(function (m, mi) { all.push({ o: o, m: m, oi: oi, mi: mi, ord: all.length }); }); });
    // ta första momentet i varje område, sedan andra osv., tills det är 10; visa i kursens ordning
    var chosen = all.slice().sort(function (a, b) { return a.mi - b.mi || a.oi - b.oi; }).slice(0, DIAG_N);
    chosen.sort(function (a, b) { return a.ord - b.ord; });
    return chosen.map(function (x) { return { o: x.o, m: x.m, t: build(H.pick(pool(x.m, 'EC'))), ok: false }; });
  }
  Plugga.diagItems = diagItems;

  function viewDiagStart() {
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest' }]) +
      '<div class="pl-top stagger"><span class="eyebrow">Gratis, ingen inloggning</span><h1 style="font-size:2.8rem">Nivåtest: se vad du behöver öva.</h1>' +
      '<p class="lead" style="max-width:640px">Åtta till tio blandade uppgifter, en från varje del av kursen. Du ser inte facit under tiden. Efteråt får du en genomgång av vad som satt och vad du bör träna mer på.</p></div>' +
      modeTabs('nivatest') +
      '<div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">';
    Plugga.kurser.forEach(function (k) {
      var n = Math.min(DIAG_N, k.omraden.reduce(function (s, o) { return s + o.moment.length; }, 0));
      html += '<a class="card pl-course" href="#plugga/nivatest/' + k.id + '"><span class="big">' + esc(k.kort) + '</span><b>' + esc(k.namn) + '</b>' +
        '<span class="pl-meta"><span class="pl-tag">' + n + ' uppgifter</span><span class="pl-card-arrow" style="margin-left:auto">Starta →</span></span></a>';
    });
    root.innerHTML = html + '</div></div></section>';
  }

  function viewDiag(k) {
    diag = { k: k, items: diagItems(k), i: 0 };
    diagQuestion();
  }

  function diagQuestion() {
    var d = diag, it = d.items[d.i], t = it.t, n = d.items.length, last = d.i === n - 1;
    root.innerHTML = '<section><div class="wrap pl-diag">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest', href: '#plugga/nivatest' }, { t: d.k.namn }]) +
      '<div class="pl-top"><span class="eyebrow">Nivåtest · ' + esc(d.k.namn) + '</span><h1 style="font-size:2.2rem">Uppgift ' + (d.i + 1) + ' av ' + n + '</h1></div>' +
      '<div class="pl-bar pl-diag-bar" role="progressbar" aria-label="Framsteg i nivåtestet" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + d.i + '"><i style="width:' + Math.round(100 * d.i / n) + '%"></i></div>' +
      '<div class="pl-task" id="pl-diag-card"><div class="pl-q">' + tx(t.q, t.typ === 'felet') + '</div>' + answerHtml(t, 'pl-d') +
      '<div class="pl-feedback" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" data-a="nasta"' + (t.val ? ' disabled' : '') + '>' + (last ? 'Se resultatet' : 'Nästa uppgift') + '</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="skip">Hoppa över</button></div></div></div></section>';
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
    root.innerHTML = '<section><div class="wrap pl-diag" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Nivåtest', href: '#plugga/nivatest' }, { t: d.k.namn }]) +
      '<div class="pl-top"><span class="eyebrow">Resultat · ' + esc(d.k.namn) + '</span><h1 style="font-size:2.8rem">' + right.length + ' av ' + n + ' rätt</h1><p class="lead" style="max-width:620px">' + msg + '</p></div>' +
      '<div class="pl-res">' +
      (weak.length ? '<div class="card pl-res-col"><h2 class="display" style="font-size:26px">Öva mer på</h2><ul class="pl-res-list">' + weak.map(function (x) { return row(x, true); }).join('') + '</ul></div>' : '') +
      (good.length ? '<div class="card pl-res-col"><h2 class="display" style="font-size:26px">Det här klarade du</h2><ul class="pl-res-list">' + good.map(function (x) { return row(x, false); }).join('') + '</ul></div>' : '') +
      '</div>' +
      '<div class="pl-paket"><div class="pl-paket-main"><span class="display" style="font-size:34px;line-height:1.05">Lås upp hela pluggpaketet</span>' +
      '<ul class="pl-paket-list">' + PAKET.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="muted" style="font-size:14px">Köp är inte öppet ännu. Anmäl intresse så hör Simon av sig. Tills vidare går allt i pluggverktyget att använda gratis.</p></div>' +
      '<div class="pl-paket-btns"><a class="btn btn-p" href="' + PAKET_MAIL + '">Anmäl intresse</a><a class="btn btn-g" href="#intro">Boka gratis introlektion</a></div></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-g btn-sm" id="pl-diag-again">Gör om testet med nya uppgifter</button><a class="btn btn-g btn-sm" href="#plugga/nivatest">Välj annan kurs</a></div>' +
      '</div></section>';
    document.getElementById('pl-diag-again').onclick = function () { viewDiag(d.k); if (window.SC) window.SC.scrollTop(); };
    if (window.SC) window.SC.scrollTop();
  }

  /* ---------- mina framsteg (sparas i webbläsaren, ingen inloggning) ---------- */
  function viewProgress() {
    var started = Plugga.kurser.filter(function (k) { return courseStats(k).done || k.omraden.some(function (o) { return o.moment.some(function (m) { return rightCount(k, o, m); }); }); });
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: 'Mina framsteg' }]) +
      '<div class="pl-top stagger"><span class="eyebrow">Mina framsteg</span><h1 style="font-size:2.8rem">Så långt har du kommit.</h1>' +
      '<p class="lead" style="max-width:640px">Ett moment räknas som klart efter ' + KLAR + ' rätt. Framstegen sparas bara i den här webbläsaren.</p></div>';
    if (!started.length) {
      html += '<div class="card" style="max-width:560px"><b>Du har inte börjat ännu.</b><span class="muted">Gör nivåtestet för att se var du ska börja, eller välj en kurs direkt.</span>' +
        '<div class="pl-actions" style="margin-top:8px"><a class="btn btn-p btn-sm" href="#plugga/nivatest">Gör nivåtestet</a><a class="btn btn-g btn-sm" href="#plugga">Välj kurs</a></div></div>';
    }
    started.forEach(function (k) {
      var s = courseStats(k);
      html += '<div class="card pl-prog"><div class="pl-prog-head"><span class="display" style="font-size:26px">' + esc(k.namn) + '</span><span class="pl-tag' + (s.done === s.total ? ' done' : '') + '">' + s.done + ' av ' + s.total + ' klara</span></div>' + bar(s) + '<ul class="pl-prog-list">';
      k.omraden.forEach(function (o) {
        o.moment.forEach(function (m) {
          var n = rightCount(k, o, m); if (!n) return;
          html += '<li><a href="#plugga/' + k.id + '/' + o.id + '/' + m.id + '"><span>' + esc(m.namn) + '</span><span class="pl-tag' + (n >= KLAR ? ' done' : '') + '">' + (n >= KLAR ? 'Klar · ' : '') + n + ' rätt</span></a></li>';
        });
      });
      html += '</ul></div>';
    });
    root.innerHTML = html + '</div></section>';
  }

  /* ---------- routing ---------- */
  function o_title(o, k) { return 'Teori: ' + o.namn + ' – ' + k.namn; }
  Plugga.render = function (parts) {
    root = document.getElementById('plugga-root');
    if (!root) return;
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
      if (dk) { viewDiag(dk); title = 'Nivåtest – ' + dk.namn; } else { viewDiagStart(); title = 'Gratis nivåtest'; }
      document.title = title + ' | Studycoach';
      return;
    }
    if (parts[0] === 'framsteg') { viewProgress(); document.title = 'Mina framsteg | Studycoach'; return; }
    var k = findCourse(parts[0]), o = findArea(k, parts[1]), m = findMoment(o, parts[2]);
    if (m) { viewMoment(k, o, m); title = m.namn + ' – ' + k.namn; }
    else if (o) { viewArea(k, o); title = o.namn + ' – ' + k.namn; }
    else if (k) { viewCourse(k); title = k.namn; }
    else viewStart();
    document.title = title + ' | Studycoach';
  };
  syncNav();
})();
