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
  function save() { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) {} }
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
      '<a role="tab" href="#plugga' + tail + '" class="' + (mode === 'teori' ? '' : 'on') + '" aria-selected="' + (mode !== 'teori') + '">Träna</a>' +
      '<a role="tab" href="#plugga/teori' + tail + '" class="' + (mode === 'teori' ? 'on' : '') + '" aria-selected="' + (mode === 'teori') + '">Teori</a></div>';
  }

  // Simons pluggtips: visas överst när man väljer kurs
  var TIPS = [
    { t: 'Kort och fokuserat slår långt', d: 'En timme med full fokus och mobilen i ett annat rum ger ofta mer än fyra timmar med den bredvid dig.' },
    { t: 'Förstå varför, inte bara hur', d: 'Försök verkligen förstå teorin bakom. Den som förstår en formel behöver inte plugga in den rakt upp och ner.' },
    { t: 'Se matten som ett pussel', d: 'Tänk på en uppgift som ett korsord eller ett pussel. Det är lite roligt att hitta vägen fram.' },
    { t: 'Plugga med kompisar', d: 'Ta hjälp av varandra. Sitt och plugga tillsammans och förklara för varandra när någon fastnar.' },
    { t: 'Svårt, men inte omöjligt', d: 'Matte kan vara jättesvårt. Men det är också jättekul när man klarar det.' }
  ];
  function tipsBlock() {
    return '<aside class="pl-tips" aria-label="Simons pluggtips"><div class="pl-tips-head"><span class="eyebrow">Innan du börjar</span><h2 class="pl-tips-title">Simons pluggtips</h2></div>' +
      '<ol class="pl-tips-list">' + TIPS.map(function (x, i) {
        return '<li><span class="pl-tips-n">' + (i + 1) + '</span><div><b>' + esc(x.t) + '</b><p>' + esc(x.d) + '</p></div></li>';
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
    current = { k: k, o: o, m: m, streak: 0, num: 0, queue: [] };
    startTasks();
  }

  /* ---------- uppgifter ----------
   * Uppgifterna visas som en lång lista med kort. Ordningen slumpas vid varje besök,
   * och fler kort laddas när man scrollar ner (eller trycker på "Fler uppgifter"). */
  var FORSTA = 5, PER_LADDNING = 5;

  function makeTask() {
    var list = current.m.uppg, item;
    if (current.queue.length) item = current.queue.shift();
    else {
      var gens = list.filter(function (x) { return typeof x === 'function'; });
      item = gens.length ? H.pick(gens) : H.pick(list);
    }
    var t = typeof item === 'function' ? item(H) : item;
    if (t.val && !t.ordnad) {
      // blanda svarsalternativen så att rätt svar inte alltid står på samma plats
      var order = H.shuffle(t.val.map(function (_, i) { return i; }));
      var copy = {}; for (var key in t) copy[key] = t[key];
      copy.val = order.map(function (i) { return t.val[i]; });
      copy.ratt = order.indexOf(t.ratt);
      t = copy;
    }
    return t;
  }

  function startTasks() {
    // varje uppgift i listan kommer en gång i slumpad ordning, sedan slumpas nya varianter
    current.queue = H.shuffle(current.m.uppg.slice());
    current.num = 0;
    var wrap = document.getElementById('pl-task-wrap');
    wrap.innerHTML = '<div class="pl-tasks-head"><span class="display" style="font-size:24px">Träna</span><span class="pl-streak" id="pl-streak" hidden></span></div>' +
      '<div id="pl-tasks" class="pl-tasks"></div>' +
      '<button type="button" class="btn btn-g" id="pl-more" style="align-self:center">Fler uppgifter ↓</button>' +
      '<p class="muted" style="font-size:14px;text-align:center">Uppgifterna slumpas om varje gång du går in här, så det tar aldrig slut.</p>';
    document.getElementById('pl-more').onclick = function () { addTasks(PER_LADDNING); };
    addTasks(FORSTA);
    if (window.IntersectionObserver) {
      if (current.obs) current.obs.disconnect();
      current.obs = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && current.num < 60) addTasks(PER_LADDNING);
      }, { rootMargin: '300px' });
      current.obs.observe(document.getElementById('pl-more'));
    }
  }

  function addTasks(n) {
    var box = document.getElementById('pl-tasks');
    if (!box) return;
    for (var i = 0; i < n; i++) box.appendChild(taskCard(makeTask(), ++current.num));
  }

  function setStreak() {
    var el = document.getElementById('pl-streak');
    if (!el) return;
    el.hidden = current.streak < 2;
    el.textContent = current.streak + ' rätt i rad';
  }

  function taskCard(t, nr) {
    var st = { wrong: 0, revealed: false, solved: false, sel: null };
    var card = document.createElement('div');
    card.className = 'pl-task';
    var inputs;
    if (t.val) {
      inputs = '<div class="pl-mc' + (t.ordnad ? ' row' : '') + '" role="radiogroup" aria-label="Svarsalternativ">' + t.val.map(function (v, i) {
        return '<button type="button" class="pl-opt" role="radio" aria-checked="false" data-i="' + i + '">' + (t.ordnad ? '' : '<span class="k">' + 'ABCDEF'[i] + '</span>') + '<span>' + tx(v) + '</span></button>';
      }).join('') + '</div>';
    } else {
      inputs = '<div class="pl-fields">' + t.svar.map(function (f, i) {
        var id = 'pl-in-' + nr + '-' + i;
        return '<label class="pl-field" for="' + id + '"><span>' + tx(f.etikett || '') + '</span><input id="' + id + '" type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="Svar ' + (i + 1) + ' på uppgift ' + nr + '">' + (f.efter ? '<span>' + tx(f.efter) + '</span>' : '') + '</label>';
      }).join('') + '</div>' +
      '<span class="pl-format">' + tx(t.format || 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.') + '</span>';
    }
    card.innerHTML = '<div class="pl-task-head"><span class="display">Uppgift ' + nr + '</span>' +
      (t.typ === 'felet' ? '<span class="pl-tag felet">Hitta felet</span>' : '') + (t.graf ? '<span class="pl-tag graf">Graf</span>' : '') + '</div>' +
      '<div class="pl-q">' + tx(t.q, t.typ === 'felet') + '</div>' + inputs +
      '<div class="pl-feedback" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions">' + (t.val ? '' : '<button type="button" class="btn btn-p btn-sm" data-a="svara">Svara</button>') +
      '<button type="button" class="btn btn-g btn-sm" data-a="tips">Visa tips</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-a="losning">Visa lösning</button></div>' +
      '<div class="pl-extra"></div>';

    var fb = card.querySelector('.pl-feedback'), extra = card.querySelector('.pl-extra');
    var q = function (sel) { return card.querySelector(sel); };

    function finish() {
      st.solved = true;
      var b = q('[data-a="svara"]'); if (b) { b.disabled = true; b.classList.remove('btn-p'); b.classList.add('btn-g'); }
      card.querySelectorAll('.pl-field input').forEach(function (x) { x.readOnly = true; });
    }

    function submit() {
      if (st.solved) return;
      var ok, res;
      if (t.val) {
        if (st.sel == null) return;
        ok = st.sel === t.ratt;
        var btn = q('.pl-opt[data-i="' + st.sel + '"]');
        btn.classList.remove('sel'); btn.classList.add(ok ? 'ok' : 'bad');
      } else {
        var ins = card.querySelectorAll('.pl-field input');
        var vals = Array.prototype.map.call(ins, function (x) { return x.value; });
        if (vals.some(function (v) { return v.trim() === ''; })) { fb.className = 'pl-feedback'; fb.textContent = 'Fyll i ' + (ins.length > 1 ? 'alla rutor' : 'ditt svar') + ' först.'; return; }
        if (vals.some(function (v) { return isNaN(parse(v)); })) { fb.className = 'pl-feedback bad'; fb.textContent = 'Det där kunde jag inte läsa som ett tal. Skriv t.ex. 12, −3, 0,5 eller 3/4.'; return; }
        res = check(t, vals); ok = res.ok;
        ins.forEach(function (x, i) { x.classList.remove('ok', 'bad'); x.classList.add(res.per[i] ? 'ok' : 'bad'); });
      }
      card.classList.remove('ok', 'bad'); void card.offsetWidth;
      if (ok) {
        finish();
        card.classList.add('ok');
        fb.className = 'pl-feedback ok';
        fb.innerHTML = '<span class="pl-badge">' + ICON_OK + '</span><span>' + H.pick(PRAISE) + '</span>';
        burst(card);
        current.streak++; setStreak();
        var key = mkey(current.k, current.o, current.m);
        progress[key] = (progress[key] || 0) + 1; save();
        if (!q('.pl-reveal.sol')) {
          var cmp = document.createElement('button');
          cmp.type = 'button'; cmp.className = 'btn btn-g btn-sm'; cmp.style.alignSelf = 'flex-start';
          cmp.textContent = 'Jämför med lösningen';
          cmp.onclick = function () { cmp.remove(); showSol(); };
          extra.appendChild(cmp);
        }
      } else {
        st.wrong++; current.streak = 0; setStreak();
        card.classList.add('bad');
        fb.className = 'pl-feedback bad';
        var msg = st.wrong === 1 ? 'Inte riktigt. Försök igen, eller ta ett tips.' : 'Fortfarande fel. Kolla tipset eller visa hela lösningen.';
        if (!t.val && res && t.svar.length > 1 && res.per.some(Boolean)) msg = 'Delvis rätt, de gröna rutorna stämmer. ' + msg;
        fb.innerHTML = '<span class="pl-badge">' + ICON_BAD + '</span><span>' + msg + '</span>';
      }
    }

    function showTip() {
      if (q('.pl-reveal.tip')) return;
      st.revealed = true;
      var d = document.createElement('div');
      d.className = 'pl-reveal tip';
      d.innerHTML = '<span class="lbl">Tips</span>' + tx(t.tips || 'Gå tillbaka till teorin ovanför och leta efter ett liknande exempel.', true);
      extra.insertBefore(d, extra.firstChild);
    }

    function showSol() {
      if (q('.pl-reveal.sol')) return;
      var d = document.createElement('div');
      d.className = 'pl-reveal sol';
      d.innerHTML = '<span class="lbl">Lösning</span>' + tx(t.losning, true) + (t.val ? '<p style="margin-top:8px"><b>Rätt svar: ' + (t.ordnad ? tx(t.val[t.ratt]) : 'ABCDEF'[t.ratt]) + '</b></p>' : '');
      extra.appendChild(d);
      if (!st.solved) {
        current.streak = 0; setStreak();
        if (t.val) { var b = q('.pl-opt[data-i="' + t.ratt + '"]'); if (b) b.classList.add('ok'); }
        finish();
      }
    }

    var sb = q('[data-a="svara"]'); if (sb) sb.onclick = submit;
    q('[data-a="tips"]').onclick = showTip;
    q('[data-a="losning"]').onclick = showSol;
    card.querySelectorAll('.pl-field input').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      inp.addEventListener('input', function () { inp.classList.remove('ok', 'bad'); });
    });
    card.querySelectorAll('.pl-opt').forEach(function (b) {
      b.onclick = function () {
        if (st.solved) return;
        card.querySelectorAll('.pl-opt').forEach(function (x) { x.classList.remove('sel', 'bad'); x.setAttribute('aria-checked', 'false'); });
        b.classList.add('sel'); b.setAttribute('aria-checked', 'true');
        st.sel = +b.getAttribute('data-i');
        submit();
      };
    });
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
    var k = findCourse(parts[0]), o = findArea(k, parts[1]), m = findMoment(o, parts[2]);
    if (m) { viewMoment(k, o, m); title = m.namn + ' – ' + k.namn; }
    else if (o) { viewArea(k, o); title = o.namn + ' – ' + k.namn; }
    else if (k) { viewCourse(k); title = k.namn; }
    else viewStart();
    document.title = title + ' | Studycoach';
  };
})();
