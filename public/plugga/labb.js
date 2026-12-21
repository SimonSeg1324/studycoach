/* Labben: eleven drar i matten och ser vad som händer. Allt går att ändra direkt, inget är låst.
 *
 * Teorin markerar platsen med <div class="pl-lab" data-lab="linje|tallinje|derivata|tangent|rotation">text</div>
 * (lib/innehall). Labb.starta(el, typ, {klart, knapp, liten}) bygger labbet runt texten.
 *
 * Ett labb är ett objekt i LABB: start (värden), reglage, val (knappar), prova (frivilliga frågor) och
 * skapa(ram), som ritar figuren en gång och ger tillbaka {rita(s, jmf), ekv(s), rader(s), dra}.
 * jmf är värdena eleven jämför med: starten, eller läget när "Jämför härifrån" trycktes. */
(function () {
  'use strict';

  /* ---------- tal och ekvationer ---------- */
  function avr(x, n) { var p = Math.pow(10, n === undefined ? 2 : n); return Math.round(x * p) / p + 0; }
  function sv(x, n) { return String(avr(x, n)).replace('.', ',').replace('-', '−'); }
  function par(x) { return x < 0 ? '(' + sv(x) + ')' : sv(x); }
  function klamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function punkt(x, y) { return '(' + sv(x) + ', ' + sv(y) + ')'; }
  // y = kx + m som man skriver det för hand: y = x + 1, y = −2x, y = 3
  function ekvation(k, m) {
    k = avr(k); m = avr(m);
    var kx = k === 0 ? '' : (k === 1 ? '' : k === -1 ? '−' : sv(k)) + 'x';
    if (!kx) return 'y = ' + sv(m);
    return 'y = ' + kx + (m === 0 ? '' : (m < 0 ? ' − ' : ' + ') + sv(Math.abs(m)));
  }
  function summa(a, b, op) { return op === '+' ? a + b : a - b; }
  // −4 − (−3) = −4 + 3 = −1. Mellanledet finns bara när två tecken möts.
  function rakning(a, b, op) {
    var led = [sv(a) + ' ' + (op === '+' ? '+' : '−') + ' ' + par(b)];
    if (b < 0) led.push(sv(a) + ' ' + (op === '+' ? '−' : '+') + ' ' + sv(-b));
    led.push(sv(summa(a, b, op)));
    return led;
  }

  var FUNK = {
    x2: { namn: 'x²', f: function (x) { return x * x; }, d: function (x) { return 2 * x; }, y: [-3, 9], dt: '2x' },
    x3: { namn: 'x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, d: function (x) { return 3 * x * x - 3; }, y: [-6, 6], dt: '3x² − 3' }
  };
  function sekant(fn, a, h) { return (fn.f(a + h) - fn.f(a)) / h; }

  // Rotationskroppar. vol(b) är den exakta volymen delad med π.
  var KROPP = {
    rot: { namn: '√x', f: Math.sqrt, max: 4, r: 2, vol: function (b) { return b * b / 2; } },
    kon: { namn: 'x/2', f: function (x) { return x / 2; }, max: 4, r: 2, vol: function (b) { return b * b * b / 12; } },
    par: { namn: 'x²/4', f: function (x) { return x * x / 4; }, max: 3, r: 2.25, vol: function (b) { return Math.pow(b, 5) / 80; } }
  };
  function voltal(v) { return '≈ ' + sv(v, v > 0 && v < 0.1 ? 4 : 2); }
  // n cylindrar med radien i varje skivas högra kant, delat med π
  function skivor(kr, b, n) {
    var s = 0, dx = b / n;
    for (var i = 1; i <= n; i++) s += Math.pow(kr.f(i * dx), 2) * dx;
    return s;
  }

  /* ---------- svg ---------- */
  var nr = 0, B = 480, KANT = 24;
  function satt(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  function vis(el, pa) { el.style.display = pa ? '' : 'none'; }
  function handtag(namn, farg) {
    // den osynliga cirkeln är träffytan; matt() i starta gör den minst 44 px på skärmen
    return '<g class="lab-hand ' + farg + '" data-h="' + namn + '"><circle class="traff" r="35"/><circle class="ring" r="15"/><circle class="prick" r="8"/></g>';
  }
  function axlar(id, x0, x1, y0, y1, topp) {
    topp = topp || 0;
    var sx = (B - 2 * KANT) / (x1 - x0), sy = (B - 2 * KANT) / (y1 - y0);
    function X(x) { return KANT + (x - x0) * sx; }
    function Y(y) { return topp + B - KANT - (y - y0) * sy; }
    var rut = '', tal = '', i;
    for (i = x0; i <= x1; i++) { rut += 'M' + X(i) + ' ' + Y(y0) + 'V' + Y(y1); if (i && i % 2 === 0 && i < x1) tal += '<text x="' + X(i) + '" y="' + (Y(0) + 21) + '" text-anchor="middle">' + sv(i) + '</text>'; }
    for (i = y0; i <= y1; i++) { rut += 'M' + X(x0) + ' ' + Y(i) + 'H' + X(x1); if (i && i % 2 === 0 && i < y1) tal += '<text x="' + (X(0) - 12) + '" y="' + (Y(i) + 6) + '" text-anchor="end">' + sv(i) + '</text>'; }
    return { X: X, Y: Y, tillX: function (px) { return x0 + (px - KANT) / sx; }, tillY: function (py) { return y0 + (topp + B - KANT - py) / sy; },
      html: '<defs><clipPath id="' + id + '"><rect x="' + X(x0) + '" y="' + Y(y1) + '" width="' + (X(x1) - X(x0)) + '" height="' + (Y(y0) - Y(y1)) + '"/></clipPath></defs>' +
        '<path class="g-rut" d="' + rut + '"/>' + tal +
        '<path class="g-axel" d="M' + X(x0) + ' ' + Y(0) + 'H' + (B - 8) + 'M' + X(0) + ' ' + Y(y0) + 'V' + (topp + 8) + '"/>' +
        '<path class="g-pil" d="M' + (B - 4) + ' ' + Y(0) + 'l-11-5v10zM' + X(0) + ' ' + (topp + 4) + 'l-5 11h10z"/>' +
        '<text class="g-namn" x="' + (B - 16) + '" y="' + (Y(0) - 12) + '">x</text><text class="g-namn" x="' + (X(0) + 12) + '" y="' + (topp + 18) + '">y</text>' };
  }
  function linjeGenom(ax, el, x0, x1, k, m) { satt(el, { x1: ax.X(x0), y1: ax.Y(k * x0 + m), x2: ax.X(x1), y2: ax.Y(k * x1 + m) }); }
  // en kritpil: böjd linje och en spets i pilens riktning
  function pil(x0, y0, cx, cy, x1, y1) {
    var v = Math.atan2(y1 - cy, x1 - cx), l = 13;
    function s(d) { return (x1 - l * Math.cos(v + d)).toFixed(1) + ' ' + (y1 - l * Math.sin(v + d)).toFixed(1); }
    return 'M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + 'M' + s(0.5) + 'L' + x1 + ' ' + y1 + 'L' + s(-0.5);
  }

  /* ---------- labben ---------- */
  var LABB = {};

  LABB.linje = {
    namn: 'Räta linjen', start: { k: 1, m: 1 },
    reglage: [{ id: 'k', namn: 'k', min: -4, max: 4, steg: 0.5, farg: 'gul' }, { id: 'm', namn: 'm', min: -5, max: 5, steg: 1, farg: 'bla' }],
    tips: 'Dra i punkterna i grafen eller i reglagen.',
    prova: [
      ['Gissa först: vad händer med linjen om du bara ändrar m?', 'Hela linjen flyttas uppåt eller nedåt. Den är lika brant hela tiden, för k är detsamma.'],
      ['Kan du få linjen att luta nedåt?', 'Det gör den när k är negativt. Då minskar y för varje steg åt höger.'],
      ['Hur ser linjen ut när k = 0?', 'Den blir vågrät. y är lika stort överallt, alltså y = m.'],
      ['Kan du få linjen att gå genom (0, −1) och (2, 3)?', 'Ja, med m = −1 och k = 2. Från den första punkten går du 2 steg åt höger och 4 uppåt, alltså 2 uppåt per steg.']
    ],
    skapa: function (ram) {
      var T = 64, id = 'lab-klipp-' + (++nr), ax = axlar(id, -6, 6, -6, 6, T);
      var svg = ram.svg('0 0 ' + B + ' ' + (B + T), ax.html +
        '<text class="lab-ekvt" x="24" y="40">y = <tspan class="t-gul" data-d="tk"></tspan>x <tspan data-d="tt"></tspan> <tspan class="t-bla" data-d="tm"></tspan></text>' +
        '<g clip-path="url(#' + id + ')"><line class="lab-spok" data-d="spok"/><line class="lab-linje" data-d="linje"/></g>' +
        '<path class="lab-tri" data-d="tri"/><text class="lab-et" data-d="ett" text-anchor="middle"></text><text class="lab-kt" data-d="kt"></text>' +
        '<path class="lab-pil bla" data-d="pil"/>' + handtag('m', 'bla') + handtag('k', 'gul'));
      var D = ram.delar;
      // x = 2 om punkten syns där, annars där linjen lämnar grafen, eller x = −2 om det blir för nära y-axeln
      function handX(k, m) {
        if (Math.abs(m + 2 * k) <= 6) return 2;
        var kant = ((k > 0 ? 6 : -6) - m) / k;
        return kant >= 1 ? kant : -2;
      }
      return {
        rita: function (s, j) {
          var k = s.k, m = s.m, X = ax.X, Y = ax.Y;
          linjeGenom(ax, D.linje, -6, 6, k, m); linjeGenom(ax, D.spok, -6, 6, j.k, j.m);
          vis(D.spok, j.k !== k || j.m !== m);
          D.tk.textContent = sv(k); D.tt.textContent = m < 0 ? '−' : '+'; D.tm.textContent = sv(Math.abs(m));
          var tri = k !== 0 && Math.abs(m + k) <= 6;
          D.tri.setAttribute('d', tri ? 'M' + X(0) + ' ' + Y(m) + 'H' + X(1) + 'V' + Y(m + k) : '');
          D.ett.textContent = tri ? '1' : ''; satt(D.ett, { x: X(0.5), y: Y(m) + (k > 0 ? 22 : -10) });
          D.kt.textContent = tri ? sv(k) : ''; satt(D.kt, { x: X(1) + 10, y: Y(m + k / 2) + (k > 0 ? 16 : 0) });
          ram.flytta('m', X(0), Y(m)); var hx = handX(k, m); ram.flytta('k', X(hx), Y(m + hx * k));
          // pilen från m i ekvationen till punkten på y-axeln
          var mx = 178; try { mx = D.tm.getStartPositionOfChar(0).x + 8; } catch (e) {}
          D.pil.setAttribute('d', pil(mx, 52, X(-2.8), Y(m) - 36, X(0) - (m && m % 2 === 0 ? 40 : 18), Y(m) - 7));
          svg.setAttribute('aria-label', 'Graf av linjen ' + ekvation(k, m) + '. Den skär y-axeln i ' + punkt(0, m) + ' och har lutningen ' + sv(k) + '.');
        },
        rader: function (s) { return [['Linjen', ekvation(s.k, s.m)], ['Skär y-axeln i', punkt(0, s.m)], ['Ett steg åt höger', s.k === 0 ? 'y ändras inte' : sv(Math.abs(s.k)) + (s.k > 0 ? ' uppåt' : ' nedåt')]]; },
        dra: { m: function (x, y) { return { m: ax.tillY(y) }; }, k: function (x, y, s) { var v = ax.tillX(x); return { k: (ax.tillY(y) - s.m) / (v < 0 ? Math.min(-1, v) : Math.max(1, v)) }; } }
      };
    }
  };

  LABB.tallinje = {
    namn: 'Tallinjen', start: { a: -4, b: 3, op: '-' },
    val: [{ id: 'op', namn: 'Räknesätt', alt: [['+', 'Addera (+)'], ['-', 'Subtrahera (−)']] }],
    reglage: [{ id: 'a', namn: 'start', min: -6, max: 6, steg: 1, farg: 'krita' }, { id: 'b', namn: 'tal', min: -6, max: 6, steg: 1, farg: 'bla' }],
    tips: 'Dra i punkterna på tallinjen eller i reglagen.',
    prova: [
      ['Gissa först: hamnar −4 − (−3) till höger eller till vänster om −4? Ställ in det och se.', 'Till höger, på −1. Att subtrahera −3 är samma sak som att addera 3.'],
      ['Byt mellan + och − utan att ändra talen. Vad händer med pilen?', 'Den byter håll men är lika lång. Subtraktion går åt motsatt håll mot addition.'],
      ['Kan du hitta två olika sätt att få svaret −2?', 'Det finns många. Till exempel −5 + 3, 1 − 3 och −4 − (−2).']
    ],
    skapa: function (ram) {
      var smal = window.innerWidth <= 640, W = smal ? 400 : 640, M = smal ? 24 : 32, Y0 = 176, sx = (W - 2 * M) / 24;
      function X(v) { return M + (v + 12) * sx; }
      var h = '', i;
      for (i = -12; i <= 12; i++) h += '<path class="' + (i ? 'lab-streck' : 'lab-streck noll') + '" d="M' + X(i) + ' ' + (Y0 - (i % 2 ? 6 : 11)) + 'v' + (i % 2 ? 12 : 22) + '"/>' + (i % 4 === 0 ? '<text class="lab-tal" x="' + X(i) + '" y="' + (Y0 + 50) + '" text-anchor="middle">' + sv(i) + '</text>' : '');
      var svg = ram.svg('0 48 ' + W + ' 192', '<path class="g-axel" d="M8 ' + Y0 + 'H' + (W - 10) + '"/><path class="g-pil" d="M' + (W - 4) + ' ' + Y0 + 'l-12-6v12z"/>' + h +
        '<circle class="lab-ring" data-d="spok" r="19"/><path class="lab-pil bla tjock" data-d="pil"/><text class="lab-pt t-bla" data-d="pt" text-anchor="middle"></text>' +
        handtag('a', 'krita') + handtag('b', 'gul'));
      var D = ram.delar;
      return {
        rita: function (s, j) {
          var r = summa(s.a, s.b, s.op), n = Math.abs(s.b), jr = summa(j.a, j.b, j.op), x0 = X(s.a), x1 = X(r), mitt = (x0 + x1) / 2;
          var hojd = 36 + n * 12, d = r > s.a ? 1 : -1, halva = 100;
          D.pil.setAttribute('d', n ? pil(x0, Y0 - 20, mitt, Y0 - 20 - hojd, x1, Y0 - 20) : '');
          D.pt.textContent = n ? n + ' steg åt ' + (d > 0 ? 'höger' : 'vänster') : 'Inga steg';
          try { halva = D.pt.getComputedTextLength() / 2 + 4; } catch (e) {}
          satt(D.pt, { x: klamp(mitt, halva, W - halva), y: Y0 - 34 - hojd / 2 });
          ram.flytta('a', x0, Y0); ram.flytta('b', x1, Y0);
          satt(D.spok, { cx: X(jr), cy: Y0 }); vis(D.spok, jr !== r);
          svg.setAttribute('aria-label', 'Tallinje från −12 till 12. Du startar på ' + sv(s.a) + (n ? ', går ' + D.pt.textContent : '') + ' och hamnar på ' + sv(r) + '.');
        },
        ekv: function (s) {
          var l = rakning(s.a, s.b, s.op);
          return l.slice(0, -1).join(' = ') + ' = <span class="t-gul">' + l[l.length - 1] + '</span>';
        },
        mening: function (s) {
          if (!s.b) return 'Noll ändrar ingenting.';
          var ord = s.op === '+' ? 'addera' : 'subtrahera';
          return s.b < 0 ? 'Att ' + ord + ' ett negativt tal är samma sak som att ' + (s.op === '+' ? 'subtrahera' : 'addera') + '. Du går åt ' + (s.op === '+' ? 'vänster' : 'höger') + '.'
            : 'Att ' + ord + ' ett positivt tal betyder att du går åt ' + (s.op === '+' ? 'höger' : 'vänster') + '.';
        },
        visaTal: { b: function (s) { return par(s.b); } },
        marke: 'Den streckade ringen visar ',
        jmf: function (j) { return rakning(j.a, j.b, j.op)[0] + ' = ' + sv(summa(j.a, j.b, j.op)); },
        dra: { a: function (x) { return { a: (x - M) / sx - 12 }; }, b: function (x, y, s) { var d = (x - M) / sx - 12 - s.a; return { b: s.op === '+' ? d : -d }; } }
      };
    }
  };

  var FVAL = { id: 'f', namn: 'Funktion', alt: [['x2', 'f(x) = x²'], ['x3', 'f(x) = x³ − 3x']] };
  function derivata(bara) {   // bara = true: bara tangenten
    return function (ram) {
      var id = 'lab-klipp-' + (++nr), ax, sett = null, svg = ram.svg('0 0 ' + B + ' ' + B, '<g data-d="bas"></g><g clip-path="url(#' + id + ')"><path class="lab-kurva" data-d="kurva"/>' +
        '<line class="lab-spok" data-d="spok"/><line class="lab-linje bla" data-d="sek"/><line class="lab-linje" data-d="tan"/></g>' +
        '<path class="lab-tri" data-d="tri"/><text class="lab-et" data-d="dx" text-anchor="middle"></text><text class="lab-et" data-d="dy"></text>' +
        handtag('a', 'gul') + (bara ? '' : handtag('h', 'bla')));
      var D = ram.delar;
      function byt(f) {
        var F = FUNK[f], d = '';
        ax = axlar(id, -4, 4, F.y[0], F.y[1]); D.bas.innerHTML = ax.html;
        for (var x = -4; x <= 4.001; x += 0.1) d += (d ? 'L' : 'M') + ax.X(x).toFixed(1) + ' ' + klamp(ax.Y(F.f(x)), -400, 900).toFixed(1);
        D.kurva.setAttribute('d', d); sett = f;
      }
      function syns(F, x) { var y = F.f(x); return x >= -4 && x <= 4 && y >= F.y[0] - 0.01 && y <= F.y[1] + 0.01; }
      return {
        rita: function (s, j) {
          if (sett !== s.f) byt(s.f);
          var F = FUNK[s.f], a = s.a, ya = F.f(a), kt = F.d(a), X = ax.X, Y = ax.Y;
          linjeGenom(ax, D.tan, -4, 4, kt, ya - kt * a);
          ram.flytta('a', X(a), Y(ya));
          var jk = bara ? F.d(j.a) : (j.h ? sekant(F, j.a, j.h) : F.d(j.a));
          linjeGenom(ax, D.spok, -4, 4, jk, F.f(j.a) - jk * j.a);
          vis(D.spok, j.f === s.f && (j.a !== a || (!bara && j.h !== s.h)));
          if (bara) {
            vis(D.sek, false);
            svg.setAttribute('aria-label', 'Grafen till f(x) = ' + F.namn + ' med tangenten ' + ekvation(kt, ya - kt * a) + ' i punkten ' + punkt(a, ya) + '.');
            return;
          }
          var h = s.h, b = a + h, yb = F.f(b), ks = h ? sekant(F, a, h) : 0, tri = h && syns(F, b);
          vis(D.sek, !!h); if (h) linjeGenom(ax, D.sek, -4, 4, ks, ya - ks * a);
          var bh = b; while (!syns(F, bh) && Math.abs(bh - a) > 0.05) bh += h > 0 ? -0.05 : 0.05;   // handtaget stannar i grafens kant
          ram.flytta('h', X(bh), Y(F.f(bh)));
          D.tri.setAttribute('d', tri ? 'M' + X(a) + ' ' + Y(ya) + 'H' + X(b) + 'V' + Y(yb) : '');
          var text = tri && Math.abs(h) >= 0.6 && Math.abs(yb - ya) >= 0.9;
          D.dx.textContent = text ? 'Δx' : ''; satt(D.dx, { x: X(a + h / 2), y: Y(ya) + (yb > ya ? 24 : -12) });
          D.dy.textContent = text ? 'Δy' : ''; satt(D.dy, { x: X(b) + (h > 0 ? 12 : -12), y: Y((ya + yb) / 2) + 6, 'text-anchor': h > 0 ? 'start' : 'end' });
          svg.setAttribute('aria-label', 'Grafen till f(x) = ' + F.namn + '. ' + (h ? 'Sekanten genom x = ' + sv(a) + ' och x = ' + sv(b) + ' har lutningen ' + sv(ks) + '. ' : '') + 'Tangenten i x = ' + sv(a) + ' har lutningen ' + sv(kt) + '.');
        },
        rader: function (s) {
          var F = FUNK[s.f], ya = F.f(s.a), kt = F.d(s.a);
          if (bara) return [['Punkten', punkt(s.a, ya)], ['Lutningen f′(' + sv(s.a) + ')', sv(kt), 'gul'], ['Tangenten', ekvation(kt, ya - kt * s.a), 'gul']];
          var ks = s.h ? sekant(F, s.a, s.h) : null;
          return [['Sekantens lutning', s.h ? sv(ks) : 'går inte att räkna ut', 'bla'], ['Tangentens lutning', sv(kt), 'gul'], ['Skillnad', s.h ? sv(Math.abs(ks - kt)) : '–']];
        },
        mening: bara ? null : function (s) {
          return s.h ? 'Sekanten går genom x = ' + sv(s.a) + ' och x = ' + sv(s.a + s.h) + '.' : 'När h = 0 ligger punkterna på varandra och kvoten blir 0/0. Därför låter man h gå mot 0 och ser vad lutningen närmar sig.';
        },
        dra: bara ? { a: function (x) { return { a: ax.tillX(x) }; } } : { a: function (x) { return { a: ax.tillX(x) }; }, h: function (x, y, s) { return { h: ax.tillX(x) - s.a }; } }
      };
    };
  }
  LABB.derivata = {
    namn: 'Från sekant till tangent', start: { f: 'x2', a: 1, h: 1.5 }, val: [FVAL],
    reglage: [{ id: 'a', namn: 'a', min: -2, max: 2, steg: 0.1, farg: 'gul' }, { id: 'h', namn: 'h', min: -2, max: 2, steg: 0.1, farg: 'bla' }],
    tips: 'Dra i punkterna på kurvan eller i reglagen.',
    prova: [
      ['Gissa först: vad närmar sig sekantens lutning när h går mot 0?', 'Tangentens lutning, alltså derivatan i punkten. För f(x) = x² och a = 1 blir den 2.'],
      ['Fungerar det lika bra om h är negativt?', 'Ja. Då kommer den andra punkten från vänster, men sekanten vrider sig mot samma tangent.'],
      ['Kan du hitta en punkt där tangenten är vågrät?', 'För x² är det i x = 0. För x³ − 3x finns det två, i x = −1 och x = 1. Där är derivatan 0.']
    ],
    skapa: derivata(false)
  };
  LABB.tangent = {
    namn: 'Följ tangenten', start: { f: 'x2', a: 1 }, val: [FVAL],
    reglage: [{ id: 'a', namn: 'a', min: -2, max: 2, steg: 0.5, farg: 'gul' }],
    tips: 'Dra i punkten på kurvan eller i reglaget.',
    prova: [
      ['Gissa tangentens lutning i x = −1 innan du drar dit.', 'För x² är f′(x) = 2x, så lutningen är −2. För x³ − 3x är den 0.'],
      ['Välj x². Vad har tangentens m-värde med punkten att göra?', 'm är minus punktens y-värde. I (2, 4) är tangenten y = 4x − 4.'],
      ['Välj x³ − 3x. Kan två olika punkter ha lika branta tangenter?', 'Ja, till exempel x = −2 och x = 2. Båda har lutningen 9.']
    ],
    skapa: derivata(true)
  };

  LABB.rotation = {
    namn: 'Rotera kurvan', start: { f: 'rot', b: 4, v: 120, n: 0 },
    val: [{ id: 'f', namn: 'Kurva', alt: [['rot', 'y = √x'], ['kon', 'y = x/2'], ['par', 'y = x²/4']] }],
    reglage: [{ id: 'v', namn: 'varv', min: 0, max: 360, steg: 10, farg: 'gul', rad: 1 }, { id: 'b', namn: 'b', min: 0.5, max: 4, steg: 0.5, farg: 'krita' }, { id: 'n', namn: 'skivor', min: 0, max: 20, steg: 1, farg: 'bla' }],
    tips: 'Dra figuren åt sidan för att rotera området, eller använd reglagen.',
    prova: [
      ['Gissa först: vad händer med volymen under √x om b går från 2 till 4?', 'Den blir fyra gånger så stor: från 2π till 8π. Kroppen blir både längre och bredare.'],
      ['Välj x/2 och rotera hela varvet. Känner du igen kroppen?', 'Det är en kon med höjden b och radien b/2. Integralen ger samma volym som formeln πr²h/3.'],
      ['Dra upp antalet skivor. Vad händer med summan?', 'Den närmar sig den exakta volymen. Skivorna sticker ut lite, så summan är för stor, men mindre och mindre för varje ny skiva.']
    ],
    skapa: function (ram) {
      var OX = 76, OY = 210;
      var svg = ram.svg('0 0 480 420', '<path class="lab-bak" data-d="bak"/><path class="lab-yt0" data-d="yta0"/><path class="g-axel" data-d="ax"/><path class="lab-yt1" data-d="yta1"/><path class="lab-fram" data-d="fram"/>' +
        '<path class="lab-kant" data-d="kant"/><text class="g-namn" data-d="xn">x</text><text class="g-namn" x="' + (OX - 8) + '" y="22" text-anchor="end">y</text><text class="lab-et" data-d="bt" text-anchor="middle"></text>');
      svg.classList.add('dragbar');
      var D = ram.delar;
      return {
        fixa: function (s) { s.b = Math.min(s.b, KROPP[s.f].max); },
        max: { b: function (s) { return KROPP[s.f].max; } },
        rita: function (s) {
          var K = KROPP[s.f], sk = Math.min(320 / K.max, 170 / K.r), fi = s.v * Math.PI / 180, N = s.n;
          function P(x, r, t) { return (OX + x * sk + r * Math.sin(t) * sk * 0.32).toFixed(1) + ' ' + (OY - r * Math.cos(t) * sk + r * Math.sin(t) * sk * 0.16).toFixed(1); }
          // profilen: [x, radie]. Med skivor blir den en trappa.
          var prof = [], i, dx;
          if (N) { dx = s.b / N; for (i = 0; i < N; i++) prof.push([i * dx, K.f((i + 1) * dx)], [(i + 1) * dx, K.f((i + 1) * dx)]); }
          else for (i = 0; i <= 24; i++) { var u = i / 24; prof.push([s.b * u * u, K.f(s.b * u * u)]); }
          function profil(t) { return 'M' + prof.map(function (p) { return P(p[0], p[1], t); }).join('L'); }
          function omrade(t) { return 'M' + P(0, 0, 0) + 'L' + prof.map(function (p) { return P(p[0], p[1], t); }).join('L') + 'L' + P(s.b, 0, 0) + 'Z'; }
          var fram = '', bak = '', ST = 10;
          function bage(x, r) {
            var forra = null;
            for (var g = 0; g < s.v; g += ST) {
              var f = g < 180, d = (forra === f ? '' : 'M' + P(x, r, g * Math.PI / 180)) + 'L' + P(x, r, Math.min(g + ST, s.v) * Math.PI / 180);
              if (f) fram += d; else bak += d;
              forra = f;
            }
          }
          if (N) for (i = 0; i < N; i++) { bage(prof[2 * i][0], prof[2 * i][1]); bage(prof[2 * i + 1][0], prof[2 * i + 1][1]); }
          else for (i = 1; i <= 8; i++) bage(s.b * i / 8, K.f(s.b * i / 8));
          for (var g = 45; g < s.v; g += 45) { if (g < 180) fram += profil(g * Math.PI / 180); else bak += profil(g * Math.PI / 180); }
          D.fram.setAttribute('d', fram); D.bak.setAttribute('d', bak);
          D.yta0.setAttribute('d', omrade(0)); D.yta1.setAttribute('d', omrade(fi)); D.kant.setAttribute('d', profil(0) + profil(fi));
          var xs = OX + s.b * sk;
          D.ax.setAttribute('d', 'M' + (OX - 44) + ' ' + OY + 'H462M' + OX + ' ' + (OY + 186) + 'V14');
          satt(D.xn, { x: 456, y: OY - 14 }); satt(D.bt, { x: xs, y: OY + 26 }); D.bt.textContent = 'b';
          svg.setAttribute('aria-label', 'Området under y = ' + K.namn + ' från 0 till ' + sv(s.b) + ', roterat ' + s.v + ' grader kring x-axeln' + (N ? ' och delat i ' + N + ' skivor' : '') + '.');
        },
        rader: function (s) {
          var K = KROPP[s.f], v = K.vol(s.b), r = [['Hela kroppen', (avr(v, 3) === avr(v, 6) ? sv(v, 3) + 'π ' : '') + voltal(v * Math.PI)]];
          r.push(['Så långt har du roterat', voltal(v * Math.PI * s.v / 360), 'gul']);
          if (s.n) r.push([s.n + (s.n === 1 ? ' skiva' : ' skivor') + ', hela varvet', voltal(skivor(K, s.b, s.n) * Math.PI), 'bla']); else r.push(['Skivor', 'inga än', 'bla']);
          return r;
        },
        visaTal: { v: function (s) { return s.v + '°'; } },
        jmf: function (j) { return 'V ' + voltal(KROPP[j.f].vol(j.b) * Math.PI) + ' (y = ' + KROPP[j.f].namn + ', b = ' + sv(j.b) + ')'; },
        svep: function (dx, s0) { return { v: s0.v + dx * 0.9 }; }
      };
    }
  };

  // Ett svep som börjar på ett reglage men blir en scroll ska inte ändra värdet: webbläsaren avbryter pekaren, och då läggs värdet tillbaka.
  function scrollaForbi(inp) {
    var fore = null;
    inp.addEventListener('pointerdown', function (e) { fore = e.pointerType === 'touch' ? inp.value : null; });
    inp.addEventListener('pointercancel', function () {
      if (fore === null) return;
      inp.value = fore; fore = null;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  /* ---------- ramen runt labbet: reglage, värden, jämförelse, frågor och knappar ---------- */
  function starta(el, typ, val) {
    var L = LABB[typ];
    if (!L) return null;
    val = val || {};
    var id = 'lab' + (++nr), s = kopia(L.start), jmf = kopia(L.start), sparad = false, vantar = false;
    function kopia(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
    function mk(tag, klass, html) { var e = document.createElement(tag); if (klass) e.className = klass; if (html) e.innerHTML = html; return e; }

    var forkl = mk('div', 'lab-forkl');
    while (el.firstChild) forkl.appendChild(el.firstChild);
    el.classList.add('lab', 'typ-' + typ);
    if (!val.liten) el.appendChild(mk('div', 'lab-topp', '<span class="lab-namn">Labb: ' + L.namn + '</span><span class="muted">' + L.tips + '</span>'));
    if (forkl.textContent.trim()) el.appendChild(forkl);
    var yta = mk('div', 'lab-yta'), fig = mk('div', 'lab-figur'), panel = mk('div', 'lab-panel');
    yta.appendChild(fig); yta.appendChild(panel); el.appendChild(yta);

    var ram = {
      delar: {}, lage: {},
      svg: function (vb, inre) {
        fig.innerHTML = '<svg class="lab-graf" viewBox="' + vb + '" role="img">' + inre + '</svg>';
        fig.querySelectorAll('[data-d]').forEach(function (x) { ram.delar[x.getAttribute('data-d')] = x; });
        fig.querySelectorAll('[data-h]').forEach(function (x) { ram.delar['h_' + x.getAttribute('data-h')] = x; });
        return fig.firstChild;
      },
      flytta: function (h, x, y) { ram.lage[h] = [x, y]; var g = ram.delar['h_' + h]; g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); }
    };
    var F = L.skapa(ram), svg = fig.firstChild;

    panel.innerHTML = (F.ekv ? '<p class="lab-ekv"></p>' : '') +
      (L.val || []).map(function (v) {
        return '<div class="lab-val" role="group" aria-label="' + v.namn + '">' + v.alt.map(function (a) { return '<button type="button" data-v="' + v.id + '" data-a="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      L.reglage.map(function (r) {
        return '<div class="lab-rad"><label for="' + id + r.id + '">' + r.namn + ' = <span class="t-' + r.farg + '" data-t="' + r.id + '"></span></label>' +
          '<input class="reglage ' + r.farg + '" id="' + id + r.id + '" data-r="' + r.id + '" type="range" min="' + r.min + '" max="' + r.max + '" step="' + r.steg + '"></div>';
      }).join('') +
      (F.rader ? '<dl class="lab-varden"></dl>' : '') + (F.mening ? '<p class="lab-mening"></p>' : '') +
      '<p class="lab-jmf"></p>' +
      '<div class="lab-knappar"><button type="button" class="btn btn-g btn-sm" data-k="ater">Återställ</button>' + (val.liten ? '' : '<button type="button" class="btn btn-g btn-sm" data-k="jmf">Jämför härifrån</button>') + '</div>';
    if (!val.liten) {
      el.appendChild(mk('div', 'lab-prova', '<h3>Prova om du vill</h3><div class="lab-fragor' + (L.prova.length % 2 ? ' udda' : '') + '">' + L.prova.map(function (p) { return '<details><summary>' + p[0] + '</summary><p>' + p[1] + '</p></details>'; }).join('') + '</div>'));
      if (val.klart) {
        var v = mk('div', 'lab-vidare', '<span>Redo att räkna? Du kan alltid komma tillbaka hit.</span>'), b = mk('button', 'btn btn-p btn-sm');
        b.type = 'button'; b.textContent = val.knapp || 'Till uppgifterna'; b.onclick = val.klart;
        v.appendChild(b); el.appendChild(v);
      }
    }
    function hitta(q) { return panel.querySelector(q); }
    var E = { ekv: hitta('.lab-ekv'), rader: hitta('.lab-varden'), mening: hitta('.lab-mening'), jmf: hitta('.lab-jmf') };
    var R = L.reglage.map(function (r) { return { r: r, inp: hitta('[data-r="' + r.id + '"]'), ut: hitta('[data-t="' + r.id + '"]') }; });
    if (F.rader) E.rader.innerHTML = F.rader(s).map(function () { return '<div><dt></dt><dd></dd></div>'; }).join('');

    function text(r, v) { return F.visaTal && F.visaTal[r.id] ? F.visaTal[r.id](v) : sv(v[r.id]); }
    function skillnad() {
      var fran = sparad ? 'ditt sparade läge' : 'starten';
      if (F.jmf) return F.jmf(s) === F.jmf(jmf) ? 'Du jämför med ' + fran + ': ' + F.jmf(jmf) + '.' : F.marke ? F.marke + fran + ': ' + F.jmf(jmf) + '.' : (sparad ? 'Sparat läge: ' : 'I starten: ') + F.jmf(jmf) + '. Nu: ' + F.jmf(s) + '.';
      var andrat = [], lika = [];
      L.reglage.forEach(function (r) { if (s[r.id] === jmf[r.id]) lika.push(r.namn); else andrat.push(r.namn + ' från ' + text(r, jmf) + ' till ' + text(r, s)); });
      if (s.f !== jmf.f) return 'Du har bytt funktion. Tryck på Jämför härifrån för att jämföra med det här läget.';
      return andrat.length ? 'Ändrat: ' + andrat.join(' och ') + (lika.length ? '. ' + lika.join(' och ') + ' är samma som förut' : '') + '.' : 'Inget är ändrat än. En streckad linje visar ' + fran + ' när du drar.';
    }
    function rita() {
      vantar = false;
      F.rita(s, jmf);
      if (E.ekv) E.ekv.innerHTML = F.ekv(s);
      if (E.rader) F.rader(s).forEach(function (x, i) {
        var d = E.rader.children[i]; d.firstChild.textContent = x[0]; d.lastChild.textContent = x[1]; d.lastChild.className = x[2] ? 't-' + x[2] : '';
      });
      if (E.mening) E.mening.textContent = F.mening(s);
      E.jmf.textContent = skillnad();
      R.forEach(function (x) {
        if (F.max && F.max[x.r.id]) x.inp.max = F.max[x.r.id](s);
        x.inp.value = s[x.r.id]; x.ut.textContent = text(x.r, s);
        x.inp.setAttribute('aria-valuetext', x.r.namn + ' = ' + text(x.r, s) + (F.ekv ? '. ' + E.ekv.textContent : F.rader ? '. ' + F.rader(s)[x.r.rad || 0].slice(0, 2).join(': ') : ''));
      });
      panel.querySelectorAll('.lab-val button').forEach(function (b) { b.setAttribute('aria-pressed', String(s[b.getAttribute('data-v')] === b.getAttribute('data-a'))); });
    }
    // högst en omritning per bildruta, hur snabbt eleven än drar
    function snart() { if (!vantar) { vantar = true; requestAnimationFrame(rita); } }
    function andra(ny) {
      L.reglage.forEach(function (r) {
        if (ny[r.id] === undefined) return;
        s[r.id] = avr(klamp(Math.round(ny[r.id] / r.steg) * r.steg, r.min, F.max && F.max[r.id] ? F.max[r.id](s) : r.max));
      });
      if (F.fixa) F.fixa(s);
      snart();
    }

    R.forEach(function (x) { scrollaForbi(x.inp); x.inp.addEventListener('input', function () { var o = {}; o[x.r.id] = +x.inp.value; andra(o); }); });
    panel.querySelectorAll('.lab-val button').forEach(function (b) { b.onclick = function () { s[b.getAttribute('data-v')] = b.getAttribute('data-a'); andra({}); }; });
    hitta('[data-k="ater"]').onclick = function () { s = kopia(L.start); jmf = kopia(L.start); sparad = false; rita(); };
    var kj = hitta('[data-k="jmf"]');
    if (kj) kj.onclick = function () { jmf = kopia(s); sparad = true; rita(); };

    /* Dra i figuren. Bara handtagen stoppar scrollen; resten av figuren går att scrolla förbi med tummen. */
    function dragning(mal, vidDrag, scrollaForbi) {
      mal.addEventListener('pointerdown', function (e) {
        if (e.button) return;
        var box = svg.getBoundingClientRect(), sk = svg.viewBox.baseVal.width / box.width, x0 = e.clientX, s0 = kopia(s), gor = vidDrag;
        if (!gor) {   // träffytorna kan ligga på varandra: ta handtaget som är närmast fingret
          var bast = Infinity;
          Object.keys(F.dra).forEach(function (h) {
            var p = ram.lage[h], d = Math.hypot((e.clientX - box.left) * sk - p[0], (e.clientY - box.top) * sk + svg.viewBox.baseVal.y - p[1]);
            if (d <= bast) { bast = d; gor = F.dra[h]; }
          });
        }
        try { mal.setPointerCapture(e.pointerId); } catch (x) {}
        mal.classList.add('dras');
        function flytt(ev) {
          if (ev.pointerId !== e.pointerId) return;
          var b = svg.getBoundingClientRect();
          andra(gor((ev.clientX - b.left) * sk, (ev.clientY - b.top) * sk + svg.viewBox.baseVal.y, s, (ev.clientX - x0) * sk, s0));
        }
        function slut(ev) {
          if (ev.pointerId !== e.pointerId) return;
          mal.classList.remove('dras');
          mal.removeEventListener('pointermove', flytt); mal.removeEventListener('pointerup', slut); mal.removeEventListener('pointercancel', slut);
        }
        mal.addEventListener('pointermove', flytt); mal.addEventListener('pointerup', slut); mal.addEventListener('pointercancel', slut);
        if (!scrollaForbi) e.preventDefault();
      });
      if (!scrollaForbi) mal.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
    }
    Object.keys(F.dra || {}).forEach(function (h) { dragning(ram.delar['h_' + h], null, false); });
    if (F.svep) dragning(svg, function (x, y, nu, dx, s0) { return F.svep(dx, s0); }, true);

    // Träffytorna är minst 44 px på skärmen, hur liten figuren än är
    var traffar = fig.querySelectorAll('.traff');
    function matt() {
      var w = svg.getBoundingClientRect().width;
      if (w) traffar.forEach(function (t) { t.setAttribute('r', (23 * svg.viewBox.baseVal.width / w).toFixed(1)); });
    }
    if (traffar.length && window.ResizeObserver) new ResizeObserver(matt).observe(svg);
    matt();
    rita();
    // pilen i linjelabbet mäter texten, så den ritas om när typsnittet är på plats
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (el.isConnected) rita(); });
    return { satt: andra, varden: function () { return kopia(s); } };
  }

  window.Labb = { starta: starta, scrollaForbi: scrollaForbi, LABB: LABB, ekvation: ekvation, rakning: rakning, summa: summa, sekant: sekant, FUNK: FUNK, KROPP: KROPP, skivor: skivor };
})();
