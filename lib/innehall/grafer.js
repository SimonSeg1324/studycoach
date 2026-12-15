/* Grafuppgifter: en graf ritas och eleven läser av eller analyserar den.
 * Alla värden som ska läsas av ligger på rutnätet, så svaren är exakta.
 * Laddas efter kursfilerna. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); }
  function g(o, t) { t.graf = true; return t; }

  // Åk 9: räta linjen, läs av k och m
  Plugga.lagg('ak9/funktioner/rata-linjen', [function () {
    var k = pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), m = nz(-4, 4);
    var xp = Math.abs(2 * k + m) <= 8 ? 2 : 1, yp = k * xp + m; // andra punkten ska synas i grafen
    var gr = H.graf({ x: [-6, 6], y: [-8, 8], kurvor: [{ f: function (x) { return k * x + m; } }], punkter: [[0, m], [xp, yp]], alt: 'En rät linje' });
    return g(0, { q: R`Grafen visar en rät linje. Bestäm $k$ och $m$ i $y = kx + m$.` + gr, svar: [{ etikett: '$k =$', v: k }, { etikett: '$m =$', v: m }], format: 'Läs av i grafen. Decimaltal som 0,5 går bra.', tips: 'm är där linjen skär y-axeln. För k: gå ett steg åt höger och se hur mycket linjen går upp eller ner (eller använd de två markerade punkterna).', losning: steg([R`Linjen skär $y$-axeln i $(0, ${m})$, så $m = ${m}$.`, R`De markerade punkterna är $(0, ${m})$ och $(${xp}, ${num(yp)})$. $k = \frac{${num(yp)} - ${par(m)}}{${xp} - 0} = ${xp === 1 ? '' : R`\frac{${num(yp - m)}}{2} = `}${num(k)}$`, R`Linjen är $y = ${H.poly([k, m])}$.`]), kontroll: function () { return Number.isInteger(yp) && Math.abs(yp) <= 8 && Math.abs(m) <= 8; } });
  }]);

  // Åk 9: funktionsvärden, läs av f(a) och lös f(x) = c
  Plugga.lagg('ak9/funktioner/funktionsvarden', [function () {
    var k = pick([-2, -1, 1, 2]), m = nz(-3, 3), t = rnd(0, 1), f = function (x) { return k * x + m; };
    var gr = H.graf({ x: [-6, 6], y: [-8, 8], kurvor: [{ f: f, namn: 'f' }], alt: 'Grafen till f' });
    if (t === 0) { var a = rnd(-3, 3); while (Math.abs(f(a)) > 8) a = rnd(-3, 3); return g(0, { q: R`Grafen visar funktionen $f$. Bestäm $f(${a})$.` + gr, svar: [{ v: f(a) }], format: HELTAL, tips: R`Gå till $x = ${a}$ på $x$-axeln, rakt ${f(a) >= 0 ? 'upp' : 'ner'} till grafen och läs av $y$.`, losning: steg([R`I $x = ${a}$ har grafen $y$-värdet $${f(a)}$.`, R`$f(${a}) = ${f(a)}$`]), kontroll: function () { return Math.abs(f(a)) <= 8; } }); }
    var x = rnd(-3, 3); while (Math.abs(f(x)) > 8) x = rnd(-3, 3); var c = f(x);
    return g(0, { q: R`Grafen visar funktionen $f$. Lös ekvationen $f(x) = ${c}$ med hjälp av grafen.` + gr, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: R`Leta upp $y = ${c}$ på $y$-axeln och gå vågrätt till grafen.`, losning: steg([R`Grafen har $y$-värdet $${c}$ när $x = ${x}$.`, R`Lösning: $x = ${x}$`]), kontroll: function () { return Math.abs(c) <= 8; } });
  }]);

  // Ma 1: exponentialfunktion, läs av C och a
  Plugga.lagg('ma1/funktioner/exponentialfunktioner', [function () {
    var C = pick([1, 2, 3, 4]), a = pick([2, 3, 0.5]), f = function (x) { return C * Math.pow(a, x); };
    if (a === 3 && C > 2) C = 1;
    if (a === 0.5) C = pick([2, 4]); // så att (1, C·a) hamnar på rutnätet
    var gr = H.graf({ x: [-3, 4], y: [0, 16], ysteg: 1, kurvor: [{ f: f }], punkter: [[0, C], [1, C * a]], alt: 'En exponentialfunktion' });
    return g(0, { q: R`Grafen visar $y = C \cdot a^x$. Bestäm $C$ och $a$ med hjälp av de markerade punkterna.` + gr, svar: [{ etikett: '$C =$', v: C }, { etikett: '$a =$', v: a }], format: 'Decimaltal som 0,5 går bra.', kontroll: function () { return Number.isInteger(C * a) && C * a <= 16; }, tips: 'C är y-värdet när x = 0. a är hur många gånger större y blir när x ökar med 1.', losning: steg([R`I $x = 0$ är $y = C \cdot a^0 = C$, och grafen ger $y = ${C}$. Alltså $C = ${C}$.`, R`I $x = 1$ är $y = ${num(C * a)}$, så $a = \frac{${num(C * a)}}{${C}} = ${num(a)}$.`]) });
  }]);

  // Ma 2: ekvationssystem grafiskt
  Plugga.lagg('ma2/algebra/ekvationssystem', [function () {
    var x = rnd(-3, 3), y = rnd(-3, 3), k1 = pick([-2, -1, 1, 2]), k2 = pick([-2, -1, 0.5, 1, 2, 3]);
    while (k2 === k1) k2 = pick([-2, -1, 0.5, 1, 2, 3]);
    var m1 = y - k1 * x, m2 = y - k2 * x;
    var gr = H.graf({ x: [-6, 6], y: [-8, 8], kurvor: [{ f: function (t) { return k1 * t + m1; }, namn: 'f', namnX: -5 }, { f: function (t) { return k2 * t + m2; }, namn: 'g', namnX: 4.6 }], alt: 'Två räta linjer' });
    return g(0, { q: R`Graferna visar de två linjerna i ett ekvationssystem. Vad är lösningen?` + gr, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Läs av skärningspunkten.', tips: 'Lösningen till ett ekvationssystem är punkten där linjerna skär varandra.', losning: steg([R`Linjerna skär varandra i $(${x}, ${y})$.`, R`Lösningen är $x = ${x}$, $y = ${y}$.`]), kontroll: function () { return k1 * x + m1 === y && k2 * x + m2 === y; } });
  }]);

  // Ma 2: andragradsfunktioner, nollställen och extrempunkt
  Plugga.lagg('ma2/andragradsfunktioner/extrempunkt', [function () {
    var r1 = rnd(-5, 1), r2 = r1 + 2 * rnd(1, 3), a = pick([1, -1]), f = function (x) { return a * (x - r1) * (x - r2); };
    var xs = (r1 + r2) / 2, ys = f(xs);
    if (Math.abs(ys) > 9) { r2 = r1 + 4; xs = r1 + 2; ys = f(xs); }
    var t = rnd(0, 1);
    var gr = H.graf({ x: [-7, 7], y: [-10, 10], kurvor: [{ f: f }], alt: 'En parabel' });
    if (t === 0) return g(0, { q: R`Grafen visar en andragradsfunktion $f$. Bestäm nollställena.` + gr, svar: [{ etikett: '$x_1 =$', v: r1 }, { etikett: '$x_2 =$', v: r2 }], oordnad: true, format: 'Fyll i båda, i valfri ordning.', tips: 'Nollställena är där grafen skär x-axeln.', losning: steg([R`Grafen skär $x$-axeln i $x = ${r1}$ och $x = ${r2}$.`]) });
    return g(0, { q: R`Grafen visar en andragradsfunktion $f$. Bestäm koordinaterna för ${a > 0 ? 'minimipunkten' : 'maximipunkten'}.` + gr, svar: [{ etikett: '$x =$', v: xs }, { etikett: '$y =$', v: ys }], format: 'Fyll i koordinaterna.', tips: 'Extrempunkten ligger på symmetrilinjen, mitt emellan nollställena.', losning: steg([R`Nollställena är $${r1}$ och $${r2}$, så symmetrilinjen är $x = \frac{${r1} + ${par(r2)}}{2} = ${num(xs)}$.`, R`Där är $y = ${ys}$, så ${a > 0 ? 'minimipunkten' : 'maximipunkten'} är $(${num(xs)}, ${ys})$.`]), kontroll: function () { return Number.isInteger(xs) && Number.isInteger(ys) && ys <= 10 && ys >= -10; } });
  }]);

  // Ma 3: tangentens lutning från graf
  Plugga.lagg('ma3/derivata/tangent', [function () {
    // f(x) = (x - h)^2 / 2 + v  =>  f'(a) = a - h
    var h = rnd(-2, 2), v = rnd(-4, 0), a = h + pick([-2, -1, 1, 2]) * 2, f = function (x) { return (x - h) * (x - h) / 2 + v; }, k = a - h, fa = f(a);
    var dx = (a + 1 <= 6 && fa + k <= 10 && fa + k >= -6) ? 1 : -1, x2 = a + dx, y2 = fa + dx * k; // andra punkten ska synas
    var gr = H.graf({ x: [-6, 6], y: [-6, 10], kurvor: [{ f: f, namn: 'f', namnX: h - 3.6 }, { f: function (x) { return fa + k * (x - a); }, streck: true, farg: '#D9480F' }], punkter: [[a, fa]], alt: 'En kurva med en tangent' });
    return g(0, { q: R`Grafen visar $y = f(x)$ och tangenten (streckad) i punkten där $x = ${a}$. Bestäm $f'(${a})$.` + gr, svar: [{ v: k }], format: HELTAL, tips: R`$f'(${a})$ är tangentens lutning. Läs av två punkter på tangenten.`, losning: steg([R`Tangenten går genom $(${a}, ${num(fa)})$ och $(${x2}, ${num(y2)})$.`, R`Lutningen är $\frac{${num(y2)} - ${par(fa)}}{${x2} - ${par(a)}} = \frac{${num(y2 - fa)}}{${dx}} = ${k}$, alltså $f'(${a}) = ${k}$.`]), kontroll: function () { return Number.isInteger(fa) && fa <= 10 && fa >= -6 && x2 >= -6 && x2 <= 6 && y2 <= 10 && y2 >= -6; } });
  }]);

  // Ma 3: läs av extrempunkt ur grafen till derivatan
  Plugga.lagg('ma3/derivata/extrempunkter', [function () {
    var p = rnd(-4, 0), q = p + rnd(2, 5), s = pick([1, -1]), fp = function (x) { return s * (x - p) * (x - q) / 2; };
    var maxX = s > 0 ? p : q, minX = s > 0 ? q : p, askMax = Math.random() < 0.5;
    var gr = H.graf({ x: [-6, 6], y: [-8, 8], kurvor: [{ f: fp, namn: "f′", namnX: q + 0.6 }], alt: 'Grafen till derivatan' });
    return g(0, { q: R`Grafen visar <b>derivatan</b> $f'(x)$, inte $f(x)$. För vilket $x$ har $f$ en ${askMax ? 'maximipunkt' : 'minimipunkt'}?` + gr, svar: [{ etikett: '$x =$', v: askMax ? maxX : minX }], format: HELTAL, tips: R`Extrempunkter finns där $f'(x) = 0$. Titta på om $f'$ går från plus till minus eller från minus till plus.`, losning: steg([R`$f'(x) = 0$ för $x = ${p}$ och $x = ${q}$.`, R`I $x = ${maxX}$ byter $f'$ tecken från $+$ till $-$: maximipunkt.`, R`I $x = ${minX}$ byter $f'$ tecken från $-$ till $+$: minimipunkt.`, R`Svar: $x = ${askMax ? maxX : minX}$`]) });
  }]);

  // Ma 3: integral som area
  Plugga.lagg('ma3/integraler/bestamda-integraler', [function () {
    var k = pick([0.5, 1, 2]), m = rnd(1, 3), a = k === 0.5 ? pick([0, 2]) : rnd(0, 2), b = a + 2 * rnd(1, 2), f = function (x) { return k * x + m; };
    while (b - 2 > a && f(b) > 11) b -= 2;
    if (f(b) > 11) m = 1;
    var area = (f(a) + f(b)) / 2 * (b - a);
    var gr = H.graf({ x: [-1, 8], y: [-1, 12], kurvor: [{ f: f, namn: 'f', namnX: 6.6 }], punkter: [[a, f(a)], [b, f(b)]], alt: 'En rät linje' });
    return g(0, { q: R`Grafen visar $y = f(x)$. Beräkna $\displaystyle\int_{${a}}^{${b}} f(x)\,dx$ genom att räkna ut arean under grafen.` + gr, svar: [{ v: area }], format: 'Svara med ett tal.', tips: R`Området mellan grafen och $x$-axeln från $x = ${a}$ till $x = ${b}$ är en parallelltrapets.`, losning: steg([R`$f(${a}) = ${num(f(a))}$ och $f(${b}) = ${num(f(b))}$ (läs av de markerade punkterna).`, R`Arean av parallelltrapetsen: $\frac{${num(f(a))} + ${num(f(b))}}{2} \cdot (${b} - ${a}) = ${num(area)}$`, R`Eftersom $f(x) > 0$ på intervallet är integralen lika med arean: $${num(area)}$.`]), kontroll: function () { return f(b) <= 12 && f(a) > 0; } });
  }]);

  // Ma 4: amplitud, period och jämviktslinje ur graf
  Plugga.lagg('ma4/trigonometri/trigonometriska-grafer', [function () {
    var A = rnd(1, 4), k = pick([1, 2, 3, 4]), d = rnd(-2, 2), fn = pick(['sin', 'cos']), t = rnd(0, 2);
    var f = function (x) { return A * (fn === 'sin' ? Math.sin(k * x * Math.PI / 180) : Math.cos(k * x * Math.PI / 180)) + d; };
    var gr = H.graf({ x: [0, 360], y: [-7, 7], xsteg: k >= 3 ? 30 : 45, xetikett: function (x) { return (x % 90 === 0 ? x + '°' : ''); }, kurvor: [{ f: f }], alt: 'En trigonometrisk kurva' });
    var asks = [
      ['amplituden', A, '', R`Största värdet är $${d + A}$ och minsta $${d - A}$. Amplituden är halva skillnaden: $\frac{${d + A} - ${par(d - A)}}{2} = ${A}$.`, 'Halva avståndet mellan högsta och lägsta värdet.'],
      ['perioden i grader', 360 / k, R`$^\circ$`, R`Kurvan upprepar sig ${k === 1 ? 'en gång' : k + ' gånger'} på $360^\circ$, så perioden är $\frac{360^\circ}{${k}} = ${360 / k}^\circ$.`, 'Hur långt är det mellan två toppar?'],
      ['jämviktslinjen $y = d$. Vad är $d$', d, '', R`Kurvan svänger mellan $${d - A}$ och $${d + A}$. Mitt emellan ligger $\frac{${d + A} + ${par(d - A)}}{2} = ${d}$.`, 'Jämviktslinjen ligger mitt emellan högsta och lägsta värdet.']
    ];
    var x = asks[t];
    return g(0, { q: R`Grafen visar en funktion av typen $y = A${'\\' + fn}(kx) + d$ (med $A > 0$). Bestäm ${x[0]}.` + gr, svar: [{ v: x[1], efter: x[2] }], format: 'Svara med ett tal.', tips: x[4], losning: steg([x[3]]) });
  }]);
})();
