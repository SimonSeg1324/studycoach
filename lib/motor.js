/* Uppgiftsmotorn på servern.
 * Innehållsfilerna i lib/innehall/*.js registrerar kurser med Plugga.kurs({...}) och lägger till
 * uppgifter med Plugga.lagg(...) och Plugga.nivaer(...). De körs bara här, på servern, så att
 * uppgiftsgeneratorerna aldrig skickas till webbläsaren. Webbläsaren får färdiga uppgifter som JSON.
 *
 * Uppgiftsobjekt:
 *   q        frågan (HTML med $tex$)
 *   svar     [{etikett, v, tol, efter}]  sifferfält (v = rätt värde, tol = tillåten avvikelse)
 *   oordnad  true om fältens ordning inte spelar roll (t.ex. två rötter)
 *   val      ['alt A', 'alt B', ...] flervalsalternativ, ratt = index för rätt svar (ordnad = behåll ordningen)
 *   format   kort text om hur man svarar
 *   tips     ledtråd, eller en lista med stegvisa ledtrådar
 *   losning  fullständig lösning (HTML/tex), gärna som steg i en <ol>
 */
'use strict';

function skapaMotor() {
  var Plugga = { kurser: [], H: {} };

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
    var m = Plugga.hitta(path);
    if (!m) throw new Error('Okänt moment: ' + path);
    m.uppg = m.uppg.concat(uppg);
  };
  // E/C/A-uppgifter: Plugga.nivaer('kurs/omrade/moment', {E: [...], C: [...], A: [...]})
  // Äldre uppgifter i m.uppg räknas som C-nivå när momentet har nivåer.
  Plugga.nivaer = function (path, sets) {
    var m = Plugga.hitta(path);
    if (!m) throw new Error('Okänt moment: ' + path);
    m.niva = sets;
  };
  function forsta(arr, id) { return (arr || []).filter(function (x) { return x.id === id; })[0]; }
  // 'kurs/omrade/moment' -> momentet (eller undefined)
  Plugga.hitta = function (path) {
    var p = String(path).split('/'), k = forsta(Plugga.kurser, p[0]), o = k && forsta(k.omraden, p[1]);
    return o && forsta(o.moment, p[2]);
  };

  // lvl: 'E' | 'C' | 'A', eller 'EC' (nivåtestet: E och C blandat). Moment utan nivåer: alla uppgifter.
  Plugga.pool = function (m, lvl) {
    if (!m.niva) return m.uppg;
    var n = m.niva;
    if (lvl === 'EC') return (n.E || []).concat(n.C || [], m.uppg);
    var p = (n[lvl] || []).slice();
    return lvl === 'C' ? p.concat(m.uppg) : p;
  };

  // gör en uppgift av en mall (objekt eller generatorfunktion); blandar flervalsalternativen
  Plugga.build = function (item) {
    var t = typeof item === 'function' ? item(H) : item;
    if (t.val && !t.ordnad) {
      var order = H.shuffle(t.val.map(function (_, i) { return i; }));
      var copy = {}; for (var key in t) copy[key] = t[key];
      copy.val = order.map(function (i) { return t.val[i]; });
      copy.ratt = order.indexOf(t.ratt);
      t = copy;
    }
    return t;
  };

  return Plugga;
}

module.exports = { skapaMotor: skapaMotor };
