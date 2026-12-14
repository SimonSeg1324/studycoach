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
  H.steg = function (arr) { return '<ol>' + arr.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; };

  /* ---------- registrering ---------- */
  Plugga.kurs = function (k) { Plugga.kurser.push(k); };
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
  function searchBox(courseId, placeholder) {
    return '<div class="pl-search">' + ICON_SEARCH +
      '<input type="search" id="pl-q" autocomplete="off" placeholder="' + esc(placeholder) + '" aria-label="Sök moment" data-course="' + (courseId || '') + '"></div>' +
      '<div class="pl-results" id="pl-results" aria-live="polite"></div>';
  }
  function wireSearch() {
    var inp = document.getElementById('pl-q');
    if (!inp) return;
    var out = document.getElementById('pl-results');
    var list = allMoments(inp.getAttribute('data-course') || null);
    inp.addEventListener('input', function () {
      var q = norm(inp.value.trim());
      if (q.length < 2) { out.innerHTML = ''; return; }
      var words = q.split(/\s+/);
      var hits = list.filter(function (x) {
        var hay = norm([x.m.namn, x.o.namn, x.k.namn, x.k.kort, (x.m.sok || '')].join(' '));
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      }).slice(0, 12);
      out.innerHTML = hits.length ? hits.map(function (x) {
        return '<a class="pl-hit" href="#plugga/' + x.k.id + '/' + x.o.id + '/' + x.m.id + '"><span><b style="font-weight:600">' + esc(x.m.namn) + '</b><br><small>' + esc(x.k.namn) + ' · ' + esc(x.o.namn) + '</small></span><span class="pl-card-arrow" aria-hidden="true">→</span></a>';
      }).join('') : '<p class="pl-empty">Inga moment matchar. Testa ett annat ord, t.ex. "ekvation" eller "procent".</p>';
    });
  }

  function viewStart() {
    var groups = [
      { id: 'hs', t: 'Högstadiet' },
      { id: 'gy', t: 'Gymnasiet' }
    ];
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:36px">' +
      '<div class="pl-top stagger"><span class="eyebrow">Pluggverktyget</span>' +
      '<h1 style="font-size:2.8rem">Plugga matte själv,<br>steg för steg.</h1>' +
      '<p class="lead" style="max-width:640px">Välj din årskurs eller kurs, sedan område och moment. Varje moment har en kort teoridel och uppgifter som rättas direkt, med tips och fullständiga lösningar.</p></div>' +
      searchBox('', 'Sök moment, t.ex. "komplexa tal" eller "procent"');
    groups.forEach(function (g) {
      var ks = Plugga.kurser.filter(function (k) { return k.grupp === g.id; });
      html += '<div class="pl-group"><h3>' + g.t + '</h3><div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">';
      ks.forEach(function (k) {
        var s = courseStats(k);
        html += '<a class="card pl-course" href="#plugga/' + k.id + '"><span class="big">' + esc(k.kort) + '</span><b>' + esc(k.namn) + '</b>' +
          '<span class="muted" style="font-size:15px">' + esc(k.beskr) + '</span>' +
          '<span class="pl-meta"><span class="pl-tag' + (s.done ? ' done' : '') + '">' + s.done + ' av ' + s.total + ' moment klara</span>' + bar(s) + '</span></a>';
      });
      html += '</div></div>';
    });
    html += '<p class="muted" style="font-size:14px;max-width:760px">Innehållet följer Skolverkets centrala innehåll för matematik i årskurs 7–9 (Lgr22) och gymnasiets kurser Matematik 1c–5. Går du a- eller b-spåret finns det mesta av ditt innehåll också här. Dina framsteg sparas bara i den här webbläsaren.</p>';
    html += '</div></section>';
    root.innerHTML = html;
    wireSearch();
  }

  function viewCourse(k) {
    var html = '<section><div class="wrap" style="display:flex;flex-direction:column;gap:28px">' +
      crumbs([{ t: 'Plugga', href: '#plugga' }, { t: k.namn }]) +
      '<div class="pl-top stagger"><span class="eyebrow">' + esc(k.kort) + '</span><h1 style="font-size:2.6rem">' + esc(k.namn) + '</h1>' +
      '<p class="lead" style="max-width:640px">' + esc(k.beskr) + ' Välj ett område.</p></div>' +
      searchBox(k.id, 'Sök i ' + k.namn + ' …') +
      '<div class="grid stagger" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">';
    k.omraden.forEach(function (o) {
      var s = areaStats(k, o);
      html += '<a class="card" href="#plugga/' + k.id + '/' + o.id + '"><span class="display" style="font-size:22px">' + esc(o.namn) + '</span>' +
        '<span class="muted" style="font-size:15px">' + esc(o.beskr) + '</span>' +
        '<span class="pl-meta"><span class="pl-tag' + (s.done === s.total ? ' done' : '') + '">' + s.done + '/' + s.total + ' klara</span>' + bar(s) + '</span></a>';
    });
    html += '</div></div></section>';
    root.innerHTML = html;
    wireSearch();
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
      '<article class="pl-theory">' + tx(m.teori) + '</article>' +
      '<div id="pl-task-wrap"></div>' +
      '</div><aside class="pl-side">' +
      '<div class="card"><b>Fler moment i ' + esc(o.namn.toLowerCase()) + '</b><ul class="pl-list">' +
      o.moment.map(function (mm) {
        return '<li><a class="' + (mm === m ? 'on' : '') + '" href="#plugga/' + k.id + '/' + o.id + '/' + mm.id + '"><span>' + esc(mm.namn) + '</span>' + (isDone(k, o, mm) ? '<span class="pl-check" aria-label="klar">✓</span>' : '') + '</a></li>';
      }).join('') + '</ul></div>' +
      '<div class="aside" style="flex:none;gap:12px;padding:24px"><span class="display" style="font-size:20px">Vill du ha hjälp på riktigt?</span><span class="muted" style="font-size:15px">Vi kan gå igenom ' + esc(m.namn.toLowerCase()) + ' tillsammans. Första lektionen är gratis.</span><a class="btn btn-p btn-block" href="#intro">Boka gratis introlektion</a></div>' +
      '</aside></div></div></section>';
    root.innerHTML = html;
    current = { k: k, o: o, m: m, idx: 0, streak: 0, num: 0 };
    nextTask();
  }

  /* ---------- uppgifter ---------- */
  function makeTask() {
    var list = current.m.uppg, item;
    if (current.idx < list.length) { item = list[current.idx]; }
    else {
      var gens = list.filter(function (x) { return typeof x === 'function'; });
      item = gens.length ? H.pick(gens) : list[current.idx % list.length];
    }
    current.idx++;
    var t = typeof item === 'function' ? item(H) : item;
    if (t.val) {
      // blanda svarsalternativen så att rätt svar inte alltid står på samma plats
      var order = H.shuffle(t.val.map(function (_, i) { return i; }));
      var copy = {}; for (var key in t) copy[key] = t[key];
      copy.val = order.map(function (i) { return t.val[i]; });
      copy.ratt = order.indexOf(t.ratt);
      t = copy;
    }
    return t;
  }

  function nextTask() {
    var t = makeTask();
    current.task = t; current.num++; current.wrong = 0; current.revealed = false; current.solved = false; current.sel = null;
    var wrap = document.getElementById('pl-task-wrap');
    var inputs = '';
    if (t.val) {
      inputs = '<div class="pl-mc" role="radiogroup" aria-label="Svarsalternativ">' + t.val.map(function (v, i) {
        return '<button type="button" class="pl-opt" role="radio" aria-checked="false" data-i="' + i + '"><span class="k">' + 'ABCDEF'[i] + '</span><span>' + tx(v) + '</span></button>';
      }).join('') + '</div>';
    } else {
      inputs = '<div class="pl-fields">' + t.svar.map(function (f, i) {
        var id = 'pl-in-' + i;
        return '<label class="pl-field" for="' + id + '"><span>' + tx(f.etikett || '') + '</span><input id="' + id + '" type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="Svar ' + (i + 1) + '">' + (f.efter ? '<span>' + tx(f.efter) + '</span>' : '') + '</label>';
      }).join('') + '</div>' +
      '<span class="pl-format">' + tx(t.format || 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.') + '</span>';
    }
    wrap.innerHTML = '<div class="pl-task" id="pl-task">' +
      '<div class="pl-task-head"><span class="display">Uppgift ' + current.num + '</span>' +
      (current.streak >= 2 ? '<span class="pl-streak">' + current.streak + ' rätt i rad</span>' : '') + '</div>' +
      '<div class="pl-q">' + tx(t.q) + '</div>' + inputs +
      '<div class="pl-feedback" id="pl-fb" role="status" aria-live="polite"></div>' +
      '<div class="pl-actions"><button type="button" class="btn btn-p btn-sm" id="pl-check">Svara</button>' +
      '<button type="button" class="btn btn-g btn-sm" id="pl-tip">Visa tips</button>' +
      '<button type="button" class="btn btn-g btn-sm" id="pl-sol">Visa lösning</button>' +
      '<button type="button" class="btn btn-g btn-sm" id="pl-next" style="margin-left:auto">Ny uppgift →</button></div>' +
      '<div id="pl-extra" style="display:flex;flex-direction:column;gap:12px"></div></div>';

    document.getElementById('pl-check').onclick = submit;
    document.getElementById('pl-tip').onclick = showTip;
    document.getElementById('pl-sol').onclick = showSol;
    document.getElementById('pl-next').onclick = function () { nextTask(); document.getElementById('pl-task').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    wrap.querySelectorAll('.pl-field input').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      inp.addEventListener('input', function () { inp.classList.remove('ok', 'bad'); });
    });
    wrap.querySelectorAll('.pl-opt').forEach(function (b) {
      b.onclick = function () {
        if (current.solved) return;
        wrap.querySelectorAll('.pl-opt').forEach(function (x) { x.classList.remove('sel', 'bad'); x.setAttribute('aria-checked', 'false'); });
        b.classList.add('sel'); b.setAttribute('aria-checked', 'true');
        current.sel = +b.getAttribute('data-i');
        submit();
      };
    });
  }

  function burst(el) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var b = document.createElement('div'); b.className = 'pl-burst';
    var cols = ['#1F3FD1', '#2E9E4F', '#9DB0FF', '#F2B33D', '#16181D'];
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

  var PRAISE = ['Rätt! Snyggt jobbat.', 'Helt rätt!', 'Rätt – du har koll på det här.', 'Precis! Fortsätt så.', 'Rätt svar!'];

  function submit() {
    var t = current.task, card = document.getElementById('pl-task'), fb = document.getElementById('pl-fb');
    if (current.solved) return;
    var ok, res;
    if (t.val) {
      if (current.sel == null) { fb.className = 'pl-feedback'; fb.textContent = 'Välj ett alternativ.'; return; }
      ok = current.sel === t.ratt;
      var btn = card.querySelector('.pl-opt[data-i="' + current.sel + '"]');
      btn.classList.remove('sel'); btn.classList.add(ok ? 'ok' : 'bad');
    } else {
      var ins = card.querySelectorAll('.pl-field input');
      var vals = Array.prototype.map.call(ins, function (x) { return x.value; });
      if (vals.some(function (v) { return v.trim() === ''; })) { fb.className = 'pl-feedback'; fb.textContent = 'Fyll i ' + (ins.length > 1 ? 'alla rutor' : 'ditt svar') + ' först.'; return; }
      var bad = vals.filter(function (v) { return isNaN(parse(v)); }).length;
      if (bad) { fb.className = 'pl-feedback bad'; fb.innerHTML = 'Det där kunde jag inte läsa som ett tal. Skriv t.ex. 12, −3, 0,5 eller 3/4.'; return; }
      res = check(t, vals); ok = res.ok;
      ins.forEach(function (x, i) { x.classList.remove('ok', 'bad'); x.classList.add(res.per[i] ? 'ok' : 'bad'); });
    }
    card.classList.remove('ok', 'bad'); void card.offsetWidth;
    if (ok) {
      current.solved = true;
      card.classList.add('ok');
      fb.className = 'pl-feedback ok';
      fb.innerHTML = '<span class="pl-badge">' + ICON_OK + '</span><span>' + H.pick(PRAISE) + (current.revealed ? ' (Tipset räknas, lösningen gör det inte.)' : '') + '</span>';
      burst(card);
      current.streak++;
      var key = mkey(current.k, current.o, current.m);
      progress[key] = (progress[key] || 0) + 1; save();
      var nb = document.getElementById('pl-next'); nb.classList.remove('btn-g'); nb.classList.add('btn-p'); nb.focus({ preventScroll: true });
      var cb = document.getElementById('pl-check'); cb.classList.remove('btn-p'); cb.classList.add('btn-g'); cb.disabled = true;
      if (!document.getElementById('pl-solbox')) {
        var x = document.createElement('div');
        x.innerHTML = '<button type="button" class="btn btn-g btn-sm" style="align-self:flex-start">Jämför med min lösning</button>';
        x.firstChild.onclick = function () { x.remove(); showSol(true); };
        document.getElementById('pl-extra').appendChild(x.firstChild);
      }
    } else {
      current.wrong++; current.streak = 0;
      card.classList.add('bad');
      fb.className = 'pl-feedback bad';
      var msg = current.wrong === 1 ? 'Inte riktigt. Försök igen, eller ta ett tips.' : 'Fortfarande fel. Kolla tipset eller visa hela lösningen.';
      if (!t.val && res && t.svar.length > 1 && res.per.some(Boolean)) msg = 'Delvis rätt – de gröna rutorna stämmer. ' + msg;
      fb.innerHTML = '<span class="pl-badge">' + ICON_BAD + '</span><span>' + msg + '</span>';
      if (current.wrong === 2) nudge();
    }
  }

  function nudge() {
    if (document.getElementById('pl-nudge')) return;
    var d = document.createElement('div');
    d.className = 'pl-nudge'; d.id = 'pl-nudge';
    d.innerHTML = '<span>Kört fast? Det är precis sånt vi löser på en lektion.</span><a class="btn btn-p btn-sm" href="#intro">Boka gratis introlektion</a>';
    document.getElementById('pl-extra').appendChild(d);
  }

  function showTip() {
    if (document.getElementById('pl-tipbox')) return;
    current.revealed = true;
    var d = document.createElement('div');
    d.className = 'pl-reveal tip'; d.id = 'pl-tipbox';
    d.innerHTML = '<span class="lbl">Tips</span>' + tx(current.task.tips || 'Gå tillbaka till teorin ovanför och leta efter ett liknande exempel.', true);
    var ex = document.getElementById('pl-extra'); ex.insertBefore(d, ex.firstChild);
  }

  function showSol(afterRight) {
    if (document.getElementById('pl-solbox')) return;
    var t = current.task;
    var d = document.createElement('div');
    d.className = 'pl-reveal sol'; d.id = 'pl-solbox';
    d.innerHTML = '<span class="lbl">Lösning</span>' + tx(t.losning, true) + (t.val ? '<p style="margin-top:8px"><b>Rätt svar: ' + 'ABCDEF'[t.ratt] + '</b></p>' : '');
    document.getElementById('pl-extra').appendChild(d);
    if (afterRight !== true && !current.solved) {
      current.solved = true; current.streak = 0;
      var card = document.getElementById('pl-task');
      if (t.val) {
        var b = card.querySelector('.pl-opt[data-i="' + t.ratt + '"]'); if (b) b.classList.add('ok');
      }
      var cb = document.getElementById('pl-check'); cb.disabled = true; cb.classList.remove('btn-p'); cb.classList.add('btn-g');
      var nb = document.getElementById('pl-next'); nb.classList.remove('btn-g'); nb.classList.add('btn-p');
    }
  }

  /* ---------- routing ---------- */
  Plugga.render = function (parts) {
    root = document.getElementById('plugga-root');
    if (!root) return;
    var k = findCourse(parts[0]), o = findArea(k, parts[1]), m = findMoment(o, parts[2]);
    var title = 'Plugga matte';
    if (m) { viewMoment(k, o, m); title = m.namn + ' – ' + k.namn; }
    else if (o) { viewArea(k, o); title = o.namn + ' – ' + k.namn; }
    else if (k) { viewCourse(k); title = k.namn; }
    else viewStart();
    document.title = title + ' | Studycoach';
  };
})();
