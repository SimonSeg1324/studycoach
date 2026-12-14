/* "Hitta felet i lösningen": en elevlösning där exakt ett steg är fel.
 * Stegen efter felet räknar vidare med det felaktiga värdet, precis som en elev skulle göra.
 * Varje generator har en kontroll som testet kör: det felaktiga steget måste verkligen ge
 * ett annat resultat än det rätta. Laddas efter kursfilerna. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); }

  // Åk 7: negativa tal
  Plugga.lagg('ak7/tal/negativa-tal', [function () {
    var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9), v = rnd(0, 1);
    var S1 = a + b, S = S1 - c, W1 = a - b;
    var steps, fel, fork;
    if (v === 0) {
      steps = [R`$${a} - (-${b}) = ${a} - ${b}$`, R`$${a} - ${b} = ${num(W1)}$`, R`$${num(W1)} - ${c} = ${num(W1 - c)}$`]; fel = 0;
      fork = R`Två minustecken i rad blir plus: $${a} - (-${b}) = ${a} + ${b}$.`;
    } else {
      steps = [R`$${a} - (-${b}) = ${a} + ${b}$`, R`$${a} + ${b} = ${S1}$`, R`$${S1} - ${c} = ${S1 + c}$`]; fel = 2;
      fork = R`$${S1} - ${c}$ är $${num(S)}$, inte $${S1 + c}$.`;
    }
    var t = H.felet(R`Beräkna $${a} - (-${b}) - ${c}$.`, steps, fel, fork, steg([R`$${a} - (-${b}) = ${a} + ${b} = ${S1}$`, R`$${S1} - ${c} = ${num(S)}$`]));
    t.kontroll = function () { return W1 !== S1 && S1 + c !== S; };
    return t;
  }]);

  // Åk 7: enkla ekvationer
  Plugga.lagg('ak7/algebra/ekvationer', [function () {
    var a = rnd(2, 6), x = rnd(2, 9), b = rnd(2, 12);
    while (x * (a - 1) === a) x = rnd(2, 9);
    var c = a * x + b, D = c - b, v = rnd(0, 1), steps, fel, fork;
    if (v === 0) {
      steps = [R`Flytta över $${b}$: $${a}x = ${c} + ${b}$`, R`$${a}x = ${c + b}$`, R`Dela med $${a}$: $x = ${frac(c + b, a)}$`]; fel = 0;
      fork = R`Man ska <b>subtrahera</b> $${b}$ från båda sidor, så det blir $${a}x = ${c} - ${b}$.`;
    } else {
      steps = [R`Subtrahera $${b}$: $${a}x = ${c} - ${b}$`, R`$${a}x = ${D}$`, R`$x = ${D} - ${a} = ${D - a}$`]; fel = 2;
      fork = R`$${a}x$ betyder $${a}$ gånger $x$, så man ska <b>dela</b> med $${a}$, inte subtrahera.`;
    }
    var t = H.felet(R`Lös ekvationen $${a}x + ${b} = ${c}$.`, steps, fel, fork, steg([R`$${a}x = ${c} - ${b} = ${D}$`, R`$x = \frac{${D}}{${a}} = ${x}$`]));
    t.kontroll = function () { return (c + b) / a !== x && D - a !== x && a * x + b === c; };
    return t;
  }]);

  // Åk 8: parenteser
  Plugga.lagg('ak8/algebra/parenteser', [function () {
    var a = rnd(2, 6), b = rnd(2, 9), c = rnd(1, 9), v = rnd(0, 1), steps, fel, fork;
    while (c === a) c = rnd(1, 9);
    var e = R`-${a}(x - ${b}) + ${ek(c)}x`;
    if (v === 0) {
      steps = [R`$-${a}(x - ${b}) = -${a}x - ${a * b}$`, R`$-${a}x - ${a * b} + ${ek(c)}x$`, R`$= ${H.poly([c - a, -a * b])}$`]; fel = 0;
      fork = R`$-${a} \cdot (-${b}) = +${a * b}$. Minus gånger minus blir plus.`;
    } else {
      steps = [R`$-${a}(x - ${b}) = -${a}x + ${a * b}$`, R`$-${a}x + ${a * b} + ${ek(c)}x$`, R`$= ${H.poly([-a - c, a * b])}$`]; fel = 2;
      fork = R`$-${a}x + ${ek(c)}x = ${H.term(c - a, 'x', true)}$, inte $${H.term(-a - c, 'x', true)}$.`;
    }
    var t = H.felet(R`Förenkla $${e}$.`, steps, fel, fork, steg([R`$-${a}(x - ${b}) = -${a}x + ${a * b}$`, R`$-${a}x + ${a * b} + ${ek(c)}x = ${H.poly([c - a, a * b])}$`]));
    t.kontroll = function () { return -a - c !== c - a && a * b !== -a * b; };
    return t;
  }]);

  // Åk 8: förändringsfaktor
  Plugga.lagg('ak8/procent/forandringsfaktor', [function () {
    var p = pick([10, 20, 25, 30, 40]), N = rnd(2, 20) * 100, up = 1 + p / 100, dn = 1 - p / 100, F = H.round(up * dn, 6), v = rnd(0, 1), steps, fel, fork;
    if (v === 0) {
      steps = [R`Höjning med $${p}\,\%$ ger faktorn $${num(up)}$.`, R`Sänkning med $${p}\,\%$ ger faktorn $${num(dn)}$.`, R`Total faktor: $${num(up)} - ${num(p / 100)} = 1$`, R`Nytt pris: $1 \cdot ${N} = ${N}$ kr`]; fel = 2;
      fork = R`Faktorerna ska <b>multipliceras</b>: $${num(up)} \cdot ${num(dn)} = ${num(F)}$.`;
    } else {
      steps = [R`Höjning med $${p}\,\%$ ger faktorn $${num(up)}$.`, R`Sänkning med $${p}\,\%$ ger faktorn $${num(p / 100)}$.`, R`Total faktor: $${num(up)} \cdot ${num(p / 100)} = ${num(H.round(up * p / 100, 6))}$`, R`Nytt pris: $${num(H.round(up * p / 100, 6))} \cdot ${N} = ${num(H.round(up * p / 100 * N, 6))}$ kr`]; fel = 1;
      fork = R`En sänkning med $${p}\,\%$ ger faktorn $1 - ${num(p / 100)} = ${num(dn)}$.`;
    }
    var t = H.felet(R`Ett pris på $${N}$ kr höjs med $${p}\,\%$ och sänks sedan med $${p}\,\%$. Vad blir priset?`, steps, fel, fork, steg([R`$${num(up)} \cdot ${num(dn)} = ${num(F)}$`, R`$${num(F)} \cdot ${N} = ${num(H.round(F * N, 6))}$ kr`]));
    t.kontroll = function () { return F !== 1 && p / 100 !== dn; };
    return t;
  }]);

  // Åk 9: Pythagoras sats
  Plugga.lagg('ak9/geometri/pythagoras', [function () {
    var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), a = tr[0], b = tr[1], c = tr[2], W = c * c + a * a;
    var steps = [R`$${a}^2 + b^2 = ${c}^2$`, R`$b^2 = ${c}^2 + ${a}^2$`, R`$b^2 = ${c * c} + ${a * a} = ${W}$`, R`$b = \sqrt{${W}} \approx ${num(H.round(Math.sqrt(W), 1))}$ cm`];
    var t = H.felet(R`En rätvinklig triangel har hypotenusan $${c}$ cm och ena kateten $${a}$ cm. Hur lång är den andra kateten?`, steps, 1, R`När $${a}^2$ flyttas till andra sidan ska det <b>subtraheras</b>: $b^2 = ${c}^2 - ${a}^2$. (Kateten måste också vara kortare än hypotenusan.)`, steg([R`$b^2 = ${c * c} - ${a * a} = ${b * b}$`, R`$b = ${b}$ cm`]));
    t.kontroll = function () { return a * a + b * b === c * c && W !== b * b; };
    return t;
  }]);

  // Ma 1: olikheter
  Plugga.lagg('ma1/algebra/olikheter', [function () {
    var a = rnd(2, 5), v0 = nz(-5, 5), b = nz(-9, 9), c = -a * v0 + b, v = rnd(0, 1), steps, fel, fork;
    // -a x + b > c  <=>  x < v0
    if (v === 0) {
      steps = [R`${b > 0 ? 'Subtrahera' : 'Addera'} $${Math.abs(b)}$: $-${a}x > ${c - b}$`, R`Dela med $-${a}$: $x > ${frac(c - b, -a)}$`]; fel = 1;
      fork = R`När man delar med ett <b>negativt</b> tal måste olikhetstecknet vändas: $x < ${v0}$.`;
    } else {
      var w = c + b;
      steps = [R`${b > 0 ? 'Subtrahera' : 'Addera'} $${Math.abs(b)}$: $-${a}x > ${w}$`, R`Dela med $-${a}$ och vänd tecknet: $x < ${frac(w, -a)}$`]; fel = 0;
      fork = R`$${c} ${b > 0 ? '-' : '+'} ${Math.abs(b)} = ${c - b}$, inte $${w}$.`;
    }
    var t = H.felet(R`Lös olikheten $-${a}x ${sgn(b)} ${Math.abs(b)} > ${c}$.`, steps, fel, fork, steg([R`$-${a}x > ${c - b}$`, R`Dela med $-${a}$ och vänd tecknet: $x < ${v0}$`]));
    t.kontroll = function () { return (c - b) / -a === v0 && c + b !== c - b; };
    return t;
  }]);

  // Ma 1: potenslagar
  Plugga.lagg('ma1/algebra/potenslagar', [function () {
    var m = rnd(2, 6), n = rnd(3, 6), p = rnd(1, 5), v = rnd(0, 1), steps, fel, fork;
    while (m * n === m + n) n = rnd(3, 6);
    if (v === 0) {
      steps = [R`$x^{${m}} \cdot x^{${n}} = x^{${m * n}}$`, R`$\frac{x^{${m * n}}}{x^{${p}}} = x^{${m * n - p}}$`]; fel = 0;
      fork = R`Vid multiplikation med samma bas ska exponenterna <b>adderas</b>: $x^{${m} + ${n}} = x^{${m + n}}$.`;
    } else {
      steps = [R`$x^{${m}} \cdot x^{${n}} = x^{${m + n}}$`, R`$\frac{x^{${m + n}}}{x^{${p}}} = x^{${m + n + p}}$`]; fel = 1;
      fork = R`Vid division ska nämnarens exponent <b>subtraheras</b>: $x^{${m + n} - ${p}} = x^{${m + n - p}}$.`;
    }
    var t = H.felet(R`Förenkla $\frac{x^{${m}} \cdot x^{${n}}}{x^{${p}}}$.`, steps, fel, fork, steg([R`$x^{${m}} \cdot x^{${n}} = x^{${m + n}}$`, R`$\frac{x^{${m + n}}}{x^{${p}}} = x^{${m + n - p}}$`]));
    t.kontroll = function () { return m * n !== m + n && p !== 0; };
    return t;
  }]);

  // Ma 2: kvadreringsregeln
  Plugga.lagg('ma2/algebra/kvadreringsregler', [function () {
    var a = rnd(2, 6), c = rnd(1, 9), v = rnd(0, 1), steps, fel, fork;
    while (c === 2 * a) c = rnd(1, 9);
    var right = H.poly([2 * a - c, a * a]);
    if (v === 0) {
      steps = [R`$(x + ${a})^2 = x^2 + ${a * a}$`, R`$x(x + ${c}) = x^2 + ${ek(c)}x$`, R`$x^2 + ${a * a} - (x^2 + ${ek(c)}x) = ${H.poly([-c, a * a])}$`]; fel = 0;
      fork = R`Kvadreringsregeln har en mittenterm: $(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$.`;
    } else {
      steps = [R`$(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$`, R`$x(x + ${c}) = x^2 + ${ek(c)}x$`, R`$x^2 + ${2 * a}x + ${a * a} - (x^2 + ${ek(c)}x) = ${H.poly([2 * a + c, a * a])}$`]; fel = 2;
      fork = R`Minustecknet framför parentesen gäller båda termerna: $-(x^2 + ${ek(c)}x) = -x^2 - ${ek(c)}x$. Då blir det $${right}$.`;
    }
    var t = H.felet(R`Förenkla $(x + ${a})^2 - x(x + ${c})$.`, steps, fel, fork, steg([R`$(x + ${a})^2 - x(x + ${c}) = x^2 + ${2 * a}x + ${a * a} - x^2 - ${ek(c)}x$`, R`$= ${right}$`]));
    t.kontroll = function () { return c !== 0 && 2 * a + c !== 2 * a - c; };
    return t;
  }]);

  // Ma 2: pq-formeln
  Plugga.lagg('ma2/algebra/andragradsekvationer', [function () {
    var r1 = rnd(1, 7), r2 = -rnd(1, 7); if (Math.random() < 0.5) { r1 = rnd(1, 7); r2 = rnd(1, 7); while (r2 === r1) r2 = rnd(1, 7); }
    var p = -(r1 + r2), q = r1 * r2, h = -p / 2, D = h * h - q, s = Math.sqrt(D);
    if (p === 0) { r2 = r2 - 1; p = -(r1 + r2); q = r1 * r2; h = -p / 2; D = h * h - q; s = Math.sqrt(D); }
    var steps = [R`$p = ${p}$ och $q = ${q}$`, R`$x = ${num(-h)} \pm \sqrt{${par(-h)}^2 ${q < 0 ? '+' : '-'} ${Math.abs(q)}}$`, R`$x = ${num(-h)} \pm \sqrt{${num(D)}} = ${num(-h)} \pm ${num(s)}$`, R`$x_1 = ${num(-h + s)}$ och $x_2 = ${num(-h - s)}$`];
    var t = H.felet(R`Lös ekvationen $${H.poly([1, p, q])} = 0$.`, steps, 1, R`pq-formeln börjar med $-\frac{p}{2}$. Med $p = ${p}$ blir det $-\frac{${p}}{2} = ${num(h)}$, inte $${num(-h)}$. Felet gör att båda rötterna får fel tecken.`, steg([R`$x = ${num(h)} \pm \sqrt{${par(h)}^2 ${q < 0 ? '+' : '-'} ${Math.abs(q)}} = ${num(h)} \pm ${num(s)}$`, R`$x_1 = ${num(h + s)}$ och $x_2 = ${num(h - s)}$`]));
    t.kontroll = function () { return h !== 0 && [h + s, h - s].sort().join() === [r1, r2].sort().join(); };
    return t;
  }]);

  // Ma 3: deriveringsregler
  Plugga.lagg('ma3/derivata/deriveringsregler', [function () {
    var a = nz(-4, 4), b = nz(-6, 6), c = nz(-9, 9), d = nz(-9, 9), v = rnd(0, 1), steps, fel, fork;
    var right = H.poly([3 * a, 2 * b, c]);
    if (v === 0) {
      steps = [R`$(${ek(a)}x^3)' = ${3 * a}x^2$`, R`$(${ek(b)}x^2)' = ${ek(b)}x$`, R`$(${ek(c)}x)' = ${c}$ och konstanten ger $0$`, R`$f'(x) = ${H.poly([3 * a, b, c])}$`]; fel = 1;
      fork = R`$(x^2)' = 2x$, så $(${ek(b)}x^2)' = ${2 * b}x$.`;
    } else {
      steps = [R`$(${ek(a)}x^3)' = ${3 * a}x^2$`, R`$(${ek(b)}x^2)' = ${2 * b}x$`, R`$(${ek(c)}x)' = ${c}$ och $(${d})' = ${d}$`, R`$f'(x) = ${H.poly([3 * a, 2 * b, c + d])}$`]; fel = 2;
      fork = R`Derivatan av en konstant är $0$, så $(${d})' = 0$.`;
    }
    var t = H.felet(R`Derivera $f(x) = ${H.poly([a, b, c, d])}$.`, steps, fel, fork, steg([R`$f'(x) = ${right}$`]));
    t.kontroll = function () { return b !== 0 && d !== 0; };
    return t;
  }]);

  // Ma 3: bestämda integraler
  Plugga.lagg('ma3/integraler/bestamda-integraler', [function () {
    var k = 3 * rnd(1, 3), a = rnd(0, 2), b = a + rnd(1, 3), F = function (x) { return k / 3 * x * x * x; }, v = rnd(0, 1), steps, fel, fork;
    if (v === 0) {
      var G = function (x) { return 2 * k * x; };
      steps = [R`En primitiv funktion är $F(x) = ${2 * k}x$`, R`$F(${b}) = ${G(b)}$ och $F(${a}) = ${G(a)}$`, R`$F(${b}) - F(${a}) = ${G(b) - G(a)}$`]; fel = 0;
      fork = R`Eleven har <b>deriverat</b> i stället för att ta fram en primitiv funktion. Rätt är $F(x) = \frac{${k}x^3}{3} = ${ek(k / 3)}x^3$.`;
    } else {
      steps = [R`En primitiv funktion är $F(x) = ${ek(k / 3)}x^3$`, R`$F(${b}) = ${F(b)}$ och $F(${a}) = ${F(a)}$`, R`$F(${a}) - F(${b}) = ${F(a) - F(b)}$`]; fel = 2;
      fork = R`Det ska vara övre gränsen minus undre: $F(${b}) - F(${a})$.`;
    }
    var t = H.felet(R`Beräkna $\displaystyle\int_{${a}}^{${b}} ${k}x^2\,dx$.`, steps, fel, fork, steg([R`$F(x) = ${ek(k / 3)}x^3$`, R`$F(${b}) - F(${a}) = ${F(b)} - ${F(a)} = ${F(b) - F(a)}$`]));
    t.kontroll = function () { return F(b) - F(a) !== 2 * k * (b - a) && F(b) !== F(a); };
    return t;
  }]);

  // Ma 4: multiplikation av komplexa tal
  Plugga.lagg('ma4/komplexa-tal/rektangular-form', [function () {
    var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), v = rnd(0, 1), steps, fel, fork;
    var cz = function (re, im) { return im === 0 ? num(re) : (re === 0 ? '' : num(re)) + (re === 0 ? (im < 0 ? '-' : '') : (im < 0 ? ' - ' : ' + ')) + (Math.abs(im) === 1 ? '' : Math.abs(im)) + 'i'; };
    var Z = cz(a, b), W = cz(c, d), re = a * c - b * d, im = a * d + b * c;
    var exp = num(a * c) + H.term(a * d, 'i') + H.term(b * c, 'i') + H.term(b * d, 'i^2');
    if (v === 0) {
      steps = [R`$(${Z})(${W}) = ${exp}$`, R`Byt $i^2$ mot $1$: $${H.term(b * d, 'i^2', true)} = ${num(b * d)}$`, R`$= ${cz(a * c + b * d, im)}$`]; fel = 1;
      fork = R`$i^2 = -1$, inte $1$. Alltså är $${H.term(b * d, 'i^2', true)} = ${num(-b * d)}$.`;
    } else {
      steps = [R`$(${Z})(${W}) = ${exp}$`, R`Byt $i^2$ mot $-1$: $${H.term(b * d, 'i^2', true)} = ${num(-b * d)}$`, R`$= ${cz(re, a * d - b * c)}$`]; fel = 2;
      fork = R`Imaginärdelarna ska adderas: $${H.term(a * d, 'i', true)}${H.term(b * c, 'i')} = ${H.term(im, 'i', true) || '0'}$.`;
    }
    var t = H.felet(R`Beräkna $(${Z})(${W})$.`, steps, fel, fork, steg([R`$(${Z})(${W}) = ${exp}$`, R`$= ${num(a * c)} ${sgn(-b * d)} ${Math.abs(b * d)} + (${num(a * d)} ${sgn(b * c)} ${Math.abs(b * c)})i = ${cz(re, im)}$`]));
    t.kontroll = function () { return b * d !== 0 && b * c !== 0 && (a * d + b * c) !== (a * d - b * c); };
    return t;
  }]);

  // Ma 4: kedjeregeln
  Plugga.lagg('ma4/derivator/kedjeregeln', [function () {
    var a = rnd(2, 4), b = nz(-3, 3), n = rnd(3, 4), x0 = rnd(0, 2), inner = a * x0 + b, v = rnd(0, 1), steps, fel, fork;
    while (inner === 0 || inner === 1 || inner === -1) { b = nz(-3, 3); inner = a * x0 + b; }
    var right = n * Math.pow(inner, n - 1) * a;
    var f = R`(${a}x ${sgn(b)} ${Math.abs(b)})^{${n}}`;
    if (v === 0) {
      var w = n * Math.pow(inner, n - 1);
      steps = [R`$f'(x) = ${n}(${a}x ${sgn(b)} ${Math.abs(b)})^{${n - 1}}$`, R`$f'(${x0}) = ${n} \cdot ${par(inner)}^{${n - 1}}$`, R`$= ${w}$`]; fel = 0;
      fork = R`Kedjeregeln: man måste också multiplicera med inre derivatan, som är $${a}$.`;
    } else {
      var w2 = n * Math.pow(inner, n) * a;
      steps = [R`$f'(x) = ${n}(${a}x ${sgn(b)} ${Math.abs(b)})^{${n}} \cdot ${a}$`, R`$f'(${x0}) = ${n} \cdot ${par(inner)}^{${n}} \cdot ${a}$`, R`$= ${w2}$`]; fel = 0;
      fork = R`Exponenten ska minska med ett: den yttre derivatan är $${n}(\dots)^{${n - 1}}$.`;
    }
    var t = H.felet(R`$f(x) = ${f}$. Beräkna $f'(${x0})$.`, steps, fel, fork, steg([R`$f'(x) = ${n}(${a}x ${sgn(b)} ${Math.abs(b)})^{${n - 1}} \cdot ${a}$`, R`$f'(${x0}) = ${n} \cdot ${par(inner)}^{${n - 1}} \cdot ${a} = ${right}$`]));
    t.kontroll = function () { return a !== 1 && inner !== 0 && inner !== 1 && inner !== -1; };
    return t;
  }]);

  // Ma 5: y' + ay = b
  Plugga.lagg('ma5/differentialekvationer/y-prim-ay-b', [function () {
    var a = rnd(2, 5), yp = nz(-6, 8), b = a * yp, y0 = nz(-10, 15); while (y0 === yp || y0 === 0) y0 = nz(-10, 15);
    var C = y0 - yp, v = rnd(0, 1), steps, fel, fork;
    if (v === 0) {
      steps = [R`Homogen lösning: $y_h = Ce^{${a}x}$`, R`Partikulärlösning: $y_p = \frac{${b}}{${a}} = ${yp}$`, R`$y = Ce^{${a}x} ${sgn(yp)} ${Math.abs(yp)}$`, R`$y(0) = C ${sgn(yp)} ${Math.abs(yp)} = ${y0}$ ger $C = ${C}$`]; fel = 0;
      fork = R`$y' + ${a}y = 0$ har lösningen $Ce^{-${a}x}$. Exponenten ska ha minustecken.`;
    } else {
      steps = [R`Homogen lösning: $y_h = Ce^{-${a}x}$`, R`Partikulärlösning: $y_p = \frac{${b}}{${a}} = ${yp}$`, R`$y = Ce^{-${a}x} ${sgn(yp)} ${Math.abs(yp)}$`, R`$y(0) = ${y0}$ ger $C = ${y0}$`]; fel = 3;
      fork = R`$y(0) = C ${sgn(yp)} ${Math.abs(yp)}$, så $C = ${y0} ${yp < 0 ? '+' : '-'} ${Math.abs(yp)} = ${C}$.`;
    }
    var t = H.felet(R`Lös $y' + ${a}y = ${b}$ med $y(0) = ${y0}$.`, steps, fel, fork, steg([R`$y = Ce^{-${a}x} ${sgn(yp)} ${Math.abs(yp)}$`, R`$C = ${C}$, alltså $y = ${ek(C)}e^{-${a}x} ${sgn(yp)} ${Math.abs(yp)}$`]));
    t.kontroll = function () { return a * yp === b && C !== y0; };
    return t;
  }]);
})();
