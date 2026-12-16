/* Nivåindelade uppgifter för Matte 5: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ma5.js räknas som C-nivå. Laddas efter ma5.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg, gcd = H.gcd;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.';
  var EN_DEC = 'Svara med en decimal.', TVA_DEC = 'Svara med två decimaler.';
  var ROTTER = 'Fyll i båda värdena, i valfri ordning.', BINARY = 'Skriv bara siffrorna, t.ex. 101101.';
  function uniq(a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(uniq(los)) };
  }
  function F(q, f, format, tips, los, oordnad) {
    var t = { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1], tol: x[2], efter: x[3] }; }), format: format, tips: tips, losning: steg(uniq(los)) };
    if (oordnad) t.oordnad = true;
    return t;
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function koef(c, v) { return c === 1 ? v : c === -1 ? '-' + v : num(c) + v; }
  function d1(x) { return x.toFixed(1).replace('.', '{,}'); }
  function d2(x) { return x.toFixed(2).replace('.', '{,}'); }
  function d3(x) { return x.toFixed(3).replace('.', '{,}'); }
  function fac(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
  function nCr(n, k) { return fac(n) / (fac(k) * fac(n - k)); }
  function modpow(a, n, m) { var r = 1; a %= m; for (var i = 0; i < n; i++) r = r * a % m; return r; }
  function mod(a, m) { return ((a % m) + m) % m; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function sub(b, d) { return d + '_{' + b + '}'; }
  // y' + ay = b, med a utan tecknet 1 framför y
  function yy(a, b) { return "y' " + sgn(a) + ' ' + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'y = ' + b; }
  // y'' + py' + qy = 0
  function ode2(p, q) {
    var t = "y''";
    if (p !== 0) t += ' ' + sgn(p) + ' ' + (Math.abs(p) === 1 ? '' : Math.abs(p)) + "y'";
    if (q !== 0) t += ' ' + sgn(q) + ' ' + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'y';
    return t + ' = 0';
  }
  function kx(k) { return k === 1 ? '' : k === -1 ? '-' : k; }
  function eks(c, k) { return (c === 1 ? '' : c === -1 ? '-' : c) + 'e^{' + kx(k) + 'x}'; }

  /* ===== Prova en lösning ===== */
  Plugga.nivaer('ma5/differentialekvationer/prova-losning', {
    E: [
      function () { var k = rnd(2, 6), c = rnd(2, 6);
        return M(R`Vilken funktion är en lösning till $y' = ${k}y$?`, [R`$y = ${c}e^{${k}x}$`, R`$y = ${c}e^{x}$`, R`$y = x^{${k}}$`, R`$y = e^{x} + ${k}$`], 0, ['Derivera varje alternativ och jämför med ' + k + ' gånger funktionen.'], [R`$y = ${c}e^{${k}x}$ ger $y' = ${c * k}e^{${k}x} = ${k}y$`]); },
      function () { var k = rnd(2, 6), c = rnd(2, 6);
        return N(R`$y = ${c}e^{${k}x}$. Då är $y' = Ae^{${k}x}$. Bestäm $A$.`, c * k, [R`$(e^{kx})' = ke^{kx}$`], [R`$y' = ${c} \cdot ${k}e^{${k}x} = ${c * k}e^{${k}x}$`], { etikett: '$A =$' }); },
      function () { var k = nz(-6, 6), c = rnd(2, 9);
        return N(R`Funktionen $y = ${c}e^{${k}x}$ är en lösning till $y' = ay$. Vad är $a$?`, k, ['Derivera och jämför med y.'], [R`$y' = ${c * k}e^{${k}x} = ${k} \cdot ${c}e^{${k}x}$`, R`$a = ${k}$`], { etikett: '$a =$' }); },
      function () { var c = nz(-5, 5), ja = pick([true, false]);
        return M(R`Är $y = ${ja ? c + 'e^{x}' : 'e^{x} ' + sgn(c) + ' ' + Math.abs(c)}$ en lösning till $y' = y$?`, JN, ja ? 0 : 1, ['Derivera och jämför med y.'], ja ? [R`$y' = ${c}e^{x} = y$, så svaret är ja.`] : [R`$y' = e^{x}$ men $y = e^{x} ${sgn(c)} ${Math.abs(c)}$, så $y' \neq y$.`], true); }
    ],
    C: [
      function () { var k = rnd(2, 5);
        return M(R`Vilken funktion är en lösning till $y'' = ${k * k}y$?`, [R`$y = e^{${k}x}$`, R`$y = \sin ${k}x$`, R`$y = e^{${k * k}x}$`, R`$y = x^{${k}}$`], 0, ['Derivera två gånger och jämför.'], [R`$y = e^{${k}x}$ ger $y'' = ${k * k}e^{${k}x} = ${k * k}y$`]); },
      function () { var r1 = nz(-5, 5), r2 = nz(-5, 5); while (r2 === r1) r2 = nz(-5, 5);
        return F(R`För vilka värden på $k$ är $y = e^{kx}$ en lösning till $${ode2(-(r1 + r2), r1 * r2)}$?`, [['$k_1 =$', r1], ['$k_2 =$', r2]], ROTTER, ['Sätt in y = e^{kx} och bryt ut e^{kx}.'], [R`$k^2e^{kx} ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}ke^{kx} ${sgn(r1 * r2)} ${Math.abs(r1 * r2)}e^{kx} = 0$`, R`$k^2 ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}k ${sgn(r1 * r2)} ${Math.abs(r1 * r2)} = 0$ ger $k = ${r1}$ eller $k = ${r2}$`], true); },
      function () { var c = nz(-5, 5), ja = pick([true, false]);
        return M(R`Är $y = ${ja ? 'x^2 ' + sgn(c) + ' ' + Math.abs(c) : 'x^2 ' + sgn(c) + ' ' + Math.abs(c) + 'x'}$ en lösning till $y' = 2x$?`, JN, ja ? 0 : 1, ['Derivera funktionen.'], ja ? [R`$y' = 2x$, så svaret är ja.`] : [R`$y' = 2x ${sgn(c)} ${Math.abs(c)}$, och det är inte $2x$.`], true); },
      function () { var a = nz(-6, 6), k = nz(-5, 5);
        return N(R`$y = ${eks(a, k)}$. Beräkna $y'(0)$.`, a * k, ['Derivera först och sätt sedan in x = 0.'], [R`$y' = ${a * k}e^{${k}x}$`, R`$y'(0) = ${a * k} \cdot 1 = ${a * k}$`]); }
    ],
    A: [
      function () { var a = nz(-6, 6), k = rnd(2, 5);
        return N(R`$y = ${koef(a, 'x')}e^{${k}x}$. Då är $y' - ${k}y = ce^{${k}x}$. Bestäm $c$.`, a, ['Använd produktregeln på y.'], [R`$y' = ${a}e^{${k}x} ${sgn(a * k)} ${koef(Math.abs(a * k), 'x')}e^{${k}x}$`, R`$y' - ${k}y = ${a}e^{${k}x}$`], { etikett: '$c =$' }); },
      function () { var n = rnd(2, 9);
        return N(R`Vilket värde på $k$ gör $y = x^{k}$ till en lösning till $xy' = ${n}y$?`, n, ['Derivera x^k och sätt in.'], [R`$xy' = x \cdot kx^{k-1} = kx^{k}$`, R`$kx^k = ${n}x^k$ ger $k = ${n}$`], { etikett: '$k =$' }); },
      function () { var k = rnd(2, 6), c = rnd(2, 6);
        return N(R`Hur många av funktionerna $y = ${c}e^{${k}x}$, $y = e^{${k}x} + ${c}$, $y = ${c + 1}e^{${k}x}$ och $y = ${c}e^{x}$ är lösningar till $y' = ${k}y$?`, 2, ['Testa varje funktion för sig.'], [R`$${c}e^{${k}x}$ och $${c + 1}e^{${k}x}$ är lösningar, eftersom derivatan är ${k} gånger funktionen.`, R`$e^{${k}x} + ${c}$ ger $y' = ${k}e^{${k}x} \neq ${k}y$, och $${c}e^{x}$ ger $y' = y$.`, 'Två funktioner är lösningar.']); },
      function () { var k = pick([-5, -4, -3, -2, 2, 3, 4, 5]), D = nz(-6, 6);
        return N(R`$y = Ce^{${k}x} ${sgn(D)} ${Math.abs(D)}$ uppfyller $y' = ${k}y + b$ för alla $C$. Bestäm $b$.`, -k * D, ['Derivera y och uttryck y′ − ' + k + 'y.'], [R`$y' = ${k}Ce^{${k}x}$`, R`$${k}y = ${k}Ce^{${k}x} ${sgn(k * D)} ${Math.abs(k * D)}$`, R`$y' = ${k}y ${sgn(-k * D)} ${Math.abs(k * D)}$, så $b = ${-k * D}$`], { etikett: '$b =$' }); }
    ]
  });

  /* ===== y' = ky ===== */
  Plugga.nivaer('ma5/differentialekvationer/y-prim-ky', {
    E: [
      function () { var k = nz(-5, 5), a = rnd(1, 20);
        return N(R`Lös $y' = ${k}y$ med $y(0) = ${a}$. Lösningen är $y = Ce^{${k}x}$. Bestäm $C$.`, a, ['Sätt in x = 0.'], [R`$y(0) = Ce^0 = C = ${a}$`], { etikett: '$C =$' }); },
      function () { var k = nz(-6, 6), c = rnd(2, 9);
        return N(R`Funktionen $y = ${c}e^{${k}x}$ löser $y' = ky$. Vad är $k$?`, k, ['y = Ce^{kx} har derivatan ky.'], [R`$y = ${c}e^{${k}x}$ har formen $Ce^{kx}$ med $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var a = rnd(1, 9), n = rnd(2, 5);
        return N(R`$y' = (\ln 2)\,y$ och $y(0) = ${a}$. Beräkna $y(${n})$.`, a * Math.pow(2, n), [R`Lösningen är $y = ae^{x\ln 2}$ och $e^{\ln 2} = 2$.`], [R`$y = ${a}e^{x\ln 2} = ${a} \cdot 2^x$`, R`$y(${n}) = ${a} \cdot ${Math.pow(2, n)} = ${a * Math.pow(2, n)}$`]); },
      function () { var m = rnd(2, 4), t = rnd(2, 9), a = t * Math.pow(2, m);
        return N(R`Ett ämne har massan $${a}$ g. Efter hur många halveringstider återstår $${t}$ g?`, m, ['Halvera massan steg för steg.'], [R`$${a} \to ${a / 2} \to \ldots \to ${t}$`, R`Det krävs $${m}$ halveringar.`]); }
    ],
    C: [
      function () { var a = rnd(5, 20), b = rnd(5, 60), x1 = rnd(2, 4); while (b === a) b = rnd(5, 60);
        return N(R`$y' = ky$ med $y(0) = ${a}$ och $y(${x1}) = ${b}$. Bestäm $k$ med tre decimaler.`, Math.log(b / a) / x1, ['Lösningen är y = a·e^{kx}. Sätt in x = ' + x1 + ' och lös ut k.'], [R`$${a}e^{${x1}k} = ${b}$`, R`$e^{${x1}k} = \frac{${b}}{${a}}$`, R`$k = \frac{\ln(${b}/${a})}{${x1}} \approx ${d3(Math.log(b / a) / x1)}$`], { format: 'Svara med tre decimaler.', tol: 0.0006, etikett: '$k \\approx$' }); },
      function () { var a = pick([10, 20, 40, 50]), k = pick([-0.5, -0.25, -0.2, -0.1, 0.1, 0.2, 0.25, 0.5]), c = a * k;
        return N(R`$y' = ky$, $y(0) = ${a}$ och $y'(0) = ${num(c)}$. Beräkna $y(1)$ med två decimaler.`, a * Math.exp(k), ['Ta fram k först: y′(0) = k·y(0).'], [R`$k = \frac{${num(c)}}{${a}} = ${num(k)}$`, R`$y(1) = ${a}e^{${num(k)}} \approx ${d2(a * Math.exp(k))}$`], { format: TVA_DEC, tol: 0.006 }); },
      function () { var m = rnd(20, 100), k = pick([0.02, 0.03, 0.05, 0.08, 0.1]), t = rnd(3, 20);
        return N(R`Ett radioaktivt ämne sönderfaller enligt $y' = -${num(k)}y$, där $t$ mäts i dagar. Från $${m}$ g, hur mycket återstår efter $${t}$ dagar? Avrunda till en decimal.`, m * Math.exp(-k * t), ['Lösningen är y = m·e^{−kt}.'], [R`$y = ${m}e^{-${num(k)}t}$`, R`$y(${t}) = ${m}e^{${num(-k * t)}} \approx ${d1(m * Math.exp(-k * t))}$ g`], { format: EN_DEC, tol: 0.06, efter: 'g' }); },
      function () { var k = pick([0.02, 0.03, 0.04, 0.05, 0.08, 0.1, 0.2]);
        return N(R`Ett ämne sönderfaller enligt $y' = -${num(k)}y$ ($t$ i år). Hur lång är halveringstiden? Avrunda till en decimal.`, Math.log(2) / k, ['Lös e^{−kt} = 1/2.'], [R`$e^{-${num(k)}t} = \frac{1}{2}$`, R`$t = \frac{\ln 2}{${num(k)}} \approx ${d1(Math.log(2) / k)}$ år`], { format: EN_DEC, tol: 0.06, efter: 'år' }); }
    ],
    A: [
      function () { var m = rnd(2, 4), s = rnd(2, 4), p = rnd(2, 5); while (p === s || gcd(p, s) !== 1) p = rnd(2, 5);
        return N(R`$y' = ky$, $y(1) = ${m * s * s}$ och $y(2) = ${m * s * p}$. Beräkna $y(3)$.`, m * p * p, ['Funktionen är exponentiell, så y(x+1)/y(x) är konstant.'], [R`Kvoten är $\frac{${m * s * p}}{${m * s * s}} = ${frac(p, s)}$`, R`$y(3) = ${m * s * p} \cdot ${frac(p, s)} = ${m * p * p}$`]); },
      function () { var a = rnd(10, 40), k = pick([0.1, 0.2, 0.25, 0.5]), up = pick([true, false]), b = up ? a * rnd(2, 4) : Math.max(1, Math.round(a / rnd(2, 4))), kk = up ? k : -k, t = Math.log(b / a) / kk;
        return N(R`$y' = ${num(kk)}y$ och $y(0) = ${a}$. För vilket $x$ är $y = ${b}$? Avrunda till en decimal.`, t, [R`$y = ${a}e^{${num(kk)}x}$. Lös y = ${b}.`], [R`$${a}e^{${num(kk)}x} = ${b}$`, R`$x = \frac{\ln(${b}/${a})}{${num(kk)}} \approx ${d1(t)}$`], { format: EN_DEC, tol: 0.06, etikett: '$x \\approx$' }); },
      function () { var T = rnd(2, 12), m = rnd(3, 5);
        return N(R`Ett ämne har halveringstiden $${T}$ dygn. Efter hur många dygn återstår endast $\dfrac{1}{${Math.pow(2, m)}}$ av mängden?`, m * T, ['Hur många halveringar ger 1/' + Math.pow(2, m) + '?'], [R`$\frac{1}{${Math.pow(2, m)}} = \left(\frac{1}{2}\right)^{${m}}$`, R`$${m} \cdot ${T} = ${m * T}$ dygn`], { efter: 'dygn' }); },
      function () { var m = rnd(1, 4), x1 = pick([1, 2, 3, 4]);
        return N(R`$y' = ky$ och $y(${x1}) = \dfrac{y(0)}{${Math.pow(2, m)}}$. Då är $k = c\ln 2$. Bestäm $c$.`, -m / x1, [R`$y(x) = y(0)e^{kx}$`], [R`$e^{${x1}k} = \frac{1}{${Math.pow(2, m)}}$`, R`$${x1}k = -${m}\ln 2$`, R`$c = ${frac(-m, x1)}$`], { format: TAL, etikett: '$c =$' }); }
    ]
  });

  /* ===== y' + ay = b ===== */
  Plugga.nivaer('ma5/differentialekvationer/y-prim-ay-b', {
    E: [
      function () { var a = nz(-6, 6), D = nz(-8, 8); if (Math.abs(a) === 1) a *= 2;
        return N(R`Ekvationen $${yy(a, a * D)}$ har en konstant lösning $y = D$. Bestäm $D$.`, D, ['En konstant har derivatan 0.'], [R`$y' = 0$, så $${koef(a, 'D')} = ${a * D}$`, R`$D = ${D}$`], { etikett: '$D =$' }); },
      function () { var a = nz(-6, 6); if (Math.abs(a) === 1) a *= 2;
        return N(R`Den homogena ekvationen $y' ${sgn(a)} ${Math.abs(a)}y = 0$ har lösningen $y = Ce^{rx}$. Bestäm $r$.`, -a, ['y′ = ry, så r + a = 0.'], [R`$y' = ry$, så $r ${sgn(a)} ${Math.abs(a)} = 0$`, R`$r = ${-a}$`], { etikett: '$r =$' }); },
      function () { var a = rnd(2, 6), D = nz(-6, 6);
        return N(R`$y = Ce^{-${a}x} ${sgn(D)} ${Math.abs(D)}$. Då är $y' + ${a}y = c$. Bestäm $c$.`, a * D, ['Derivera y. Termerna med C tar ut varandra.'], [R`$y' = -${a}Ce^{-${a}x}$`, R`$y' + ${a}y = ${a} \cdot ${par(D)} = ${a * D}$`], { etikett: '$c =$' }); },
      function () { var a = rnd(2, 6), D = nz(-8, 8);
        return N(R`Lösningarna till $${yy(a, a * D)}$ närmar sig ett värde $L$ när $x \to \infty$. Bestäm $L$.`, D, [R`Termen $Ce^{-${a}x}$ går mot 0.`], [R`$y = Ce^{-${a}x} + ${D}$`, R`$Ce^{-${a}x} \to 0$, så $L = ${D}$`], { etikett: '$L =$' }); }
    ],
    C: [
      function () { var a = nz(-5, 5), D = nz(-8, 8), y0 = nz(-9, 9); if (Math.abs(a) === 1) a *= 2; while (y0 === D) y0 = nz(-9, 9);
        return F(R`Lös $${yy(a, a * D)}$ med $y(0) = ${y0}$. Lösningen kan skrivas $y = Ce^{${-a}x} + D$. Bestäm $C$ och $D$.`, [['$C =$', y0 - D], ['$D =$', D]], 'Fyll i C och D.', ['Hitta först den konstanta lösningen D.', 'Använd sedan y(0) för att få C.'], [R`$y_p = D$ ger $${koef(a, 'D')} = ${a * D}$, så $D = ${D}$`, R`$y(0) = C + ${par(D)} = ${y0}$`, R`$C = ${y0 - D}$`]); },
      function () { var a = nz(-5, 5), b = nz(-20, 20), y0 = nz(-9, 9); if (Math.abs(a) === 1) a *= 2;
        return N(R`$${yy(a, b)}$ och $y(0) = ${y0}$. Beräkna $y'(0)$.`, b - a * y0, ['Du behöver inte lösa ekvationen. Sätt in x = 0 direkt.'], [R`$y'(0) = ${b} - ${par(a)} \cdot ${par(y0)}$`, R`$y'(0) = ${b - a * y0}$`]); },
      function () { var a = rnd(2, 6), D = nz(-6, 6), y0 = nz(-9, 9); while (y0 === D || y0 + D === 0) y0 = nz(-9, 9);
        var b = a * D;
        return H.felet(R`Lös $${yy(a, b)}$ med $y(0) = ${y0}$.`,
          [R`Homogen lösning: $y_h = Ce^{-${a}x}$`, R`Partikulärlösning: $y_p = \frac{${b}}{${a}} = ${D}$`, R`$y = Ce^{-${a}x} ${sgn(D)} ${Math.abs(D)}$`, R`$y(0) = ${y0}$ ger $C = ${y0} + ${par(D)} = ${y0 + D}$`],
          3, R`Från $y(0) = C + ${par(D)} = ${y0}$ ska man dra bort $${D}$, inte addera: $C = ${y0} - ${par(D)}$.`, steg([R`$y(0) = C + ${par(D)} = ${y0}$`, R`$C = ${y0} - ${par(D)} = ${y0 - D}$`])); },
      function () { var k = pick([0.05, 0.1, 0.2]), t = pick([5, 10, 15, 20]), Ta = pick([18, 20, 22]), T0 = pick([70, 80, 90]), v = Ta + (T0 - Ta) * Math.exp(-k * t);
        return N(R`Kaffe med temperaturen $${T0}$ °C ställs i ett rum med $${Ta}$ °C. Temperaturen $T$ uppfyller $T' = -${num(k)}(T - ${Ta})$. Beräkna $T(${t})$ med en decimal.`, v, [R`Skriv som $T' + ${num(k)}T = ${num(k * Ta)}$. Jämviktsvärdet är ${Ta}.`], [R`$T = ${Ta} + Ce^{-${num(k)}t}$ och $T(0) = ${T0}$ ger $C = ${T0 - Ta}$`, R`$T(${t}) = ${Ta} + ${T0 - Ta}e^{${num(-k * t)}} \approx ${d1(v)}$ °C`], { format: EN_DEC, tol: 0.06, efter: '°C' }); }
    ],
    A: [
      function () { var a = rnd(2, 6), D = nz(-8, 8), h = rnd(1, 6), y0 = D + 2 * h;
        return N(R`Lös $${yy(a, a * D)}$ med $y(0) = ${y0}$ och beräkna $y\left(\dfrac{\ln 2}{${a}}\right)$.`, D + h, ['y = Ce^{-' + a + 'x} + D. Vad blir e^{-ln 2} ?'], [R`$D = ${D}$ och $C = ${y0} - ${par(D)} = ${2 * h}$`, R`$y\left(\frac{\ln 2}{${a}}\right) = ${D} + ${2 * h}e^{-\ln 2} = ${D} + ${2 * h} \cdot \frac{1}{2} = ${D + h}$`]); },
      function () { var k = rnd(2, 6), D = nz(-6, 6);
        return F(R`$y = Ce^{-${k}x} ${sgn(D)} ${Math.abs(D)}$ löser $y' + py = q$ för alla $C$. Bestäm $p$ och $q$.`, [['$p =$', k], ['$q =$', k * D]], 'Fyll i p och q.', ['p är talet som gör att Ce^{−' + k + 'x} försvinner.'], [R`$y' = -${k}Ce^{-${k}x}$`, R`$y' + ${k}y = ${k} \cdot ${par(D)} = ${k * D}$`, R`$p = ${k}$ och $q = ${k * D}$`]); },
      function () { var a = rnd(2, 6), D = nz(-6, 6), y0 = D - rnd(2, 8);
        return N(R`$y' + ${a}y = ${a * D}$ och $y(0) = ${y0}$. Efter hur lång tid har $y$ kommit halvvägs mellan startvärdet och jämviktsvärdet? Avrunda till två decimaler.`, Math.log(2) / a, [R`Avståndet till jämvikt är (y0 − D)e^{−${a}x}. När är det hälften?`], [R`$y - ${par(D)} = (${y0} - ${par(D)})e^{-${a}x}$`, R`Avståndet halveras när $e^{-${a}x} = \frac{1}{2}$`, R`$x = \frac{\ln 2}{${a}} \approx ${d2(Math.log(2) / a)}$`], { format: TVA_DEC, tol: 0.006, etikett: '$x \\approx$' }); },
      function () { var a = rnd(2, 5), L = nz(-8, 8), y0 = nz(-9, 9); while (y0 === L) y0 = nz(-9, 9);
        return F(R`Lösningen till $y' + ${a}y = b$ med $y(0) = ${y0}$ går mot $${L}$ när $x \to \infty$. Bestäm $b$ och $y'(0)$.`, [['$b =$', a * L], ["$y'(0) =$", a * (L - y0)]], "Fyll i b och y′(0).", ['Gränsvärdet är den konstanta lösningen b/' + a + '.'], [R`$\frac{b}{${a}} = ${L}$ ger $b = ${a * L}$`, R`$y'(0) = ${a * L} - ${a} \cdot ${par(y0)} = ${a * (L - y0)}$`]); }
    ]
  });

  /* ===== Andra ordningen ===== */
  Plugga.nivaer('ma5/differentialekvationer/andra-ordningen', {
    E: [
      function () { var r1 = nz(-6, 6), r2 = nz(-6, 6); while (r2 === r1) r2 = nz(-6, 6);
        return F(R`Den karakteristiska ekvationen är $(r ${sgn(-r1)} ${Math.abs(r1)})(r ${sgn(-r2)} ${Math.abs(r2)}) = 0$. Ange rötterna.`, [['$r_1 =$', r1], ['$r_2 =$', r2]], ROTTER, ['Nollproduktmetoden.'], [R`$r ${sgn(-r1)} ${Math.abs(r1)} = 0$ eller $r ${sgn(-r2)} ${Math.abs(r2)} = 0$`, R`$r = ${r1}$ eller $r = ${r2}$`], true); },
      function () { var k = nz(-6, 6);
        return N(R`$y = e^{${k}x}$. Då är $y'' = Ae^{${k}x}$. Bestäm $A$.`, k * k, ['Derivera två gånger. Varje gång kommer faktorn ' + k + '.'], [R`$y' = ${k}e^{${k}x}$ och $y'' = ${k * k}e^{${k}x}$`], { etikett: '$A =$' }); },
      function () { var a = nz(-4, 4), b = nz(-4, 4), c1 = nz(-6, 6), c2 = nz(-6, 6); while (b === a) b = nz(-4, 4);
        return N(R`$y = ${eks(c1, a)} ${sgn(c2)} ${eks(Math.abs(c2), b)}$. Beräkna $y(0)$.`, c1 + c2, [R`$e^0 = 1$`], [R`$y(0) = ${c1} \cdot 1 ${sgn(c2)} ${Math.abs(c2)} \cdot 1 = ${c1 + c2}$`]); },
      function () { var r1 = nz(-6, 6), r2 = nz(-6, 6); while (r2 === r1) r2 = nz(-6, 6);
        return N(R`Vad är summan av rötterna till den karakteristiska ekvationen till $${ode2(-(r1 + r2), r1 * r2)}$?`, r1 + r2, ['Den karakteristiska ekvationen är r² + pr + q = 0.', 'Summan av rötterna är −p.'], [R`$r^2 ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}r ${sgn(r1 * r2)} ${Math.abs(r1 * r2)} = 0$`, R`Summan av rötterna är $${r1 + r2}$`]); }
    ],
    C: [
      function () { var r1 = nz(-6, 6), r2 = nz(-6, 6); while (r2 === r1 || r1 + r2 === 0) r2 = nz(-6, 6);
        return F(R`Lös den karakteristiska ekvationen till $${ode2(-(r1 + r2), r1 * r2)}$. Den allmänna lösningen är $y = C_1e^{r_1x} + C_2e^{r_2x}$. Ange $r_1$ och $r_2$.`, [['$r_1 =$', r1], ['$r_2 =$', r2]], ROTTER, ['Sätt y = e^{rx} och lös andragradsekvationen.'], [R`$r^2 ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}r ${sgn(r1 * r2)} ${Math.abs(r1 * r2)} = 0$`, R`$r = ${r1}$ eller $r = ${r2}$`], true); },
      function () { var a = nz(-4, 4), b = nz(-4, 4), c1 = nz(-6, 6), c2 = nz(-6, 6); while (b === a) b = nz(-4, 4);
        return F(R`Den allmänna lösningen är $y = C_1e^{${kx(a)}x} + C_2e^{${kx(b)}x}$. Bestäm $C_1$ och $C_2$ så att $y(0) = ${c1 + c2}$ och $y'(0) = ${a * c1 + b * c2}$.`, [['$C_1 =$', c1], ['$C_2 =$', c2]], 'Fyll i C₁ och C₂.', ["Skriv y(0) och y′(0) med C₁ och C₂.", 'Lös ekvationssystemet.'], [R`$C_1 + C_2 = ${c1 + c2}$ och $${koef(a, 'C_1')} ${sgn(b)} ${koef(Math.abs(b), 'C_2')} = ${a * c1 + b * c2}$`, R`$C_1 = ${c1}$ och $C_2 = ${c2}$`]); },
      function () { var r = nz(-3, 3), a = nz(-6, 6), c = nz(-6, 6);
        return F(R`Lös $${ode2(-2 * r, r * r)}$ med $y(0) = ${a}$ och $y'(0) = ${c}$. Lösningen är $y = (C_1x + C_2)e^{${kx(r)}x}$. Bestäm $C_1$ och $C_2$.`, [['$C_1 =$', c - r * a], ['$C_2 =$', a]], 'Fyll i C₁ och C₂.', ['Ekvationen har en dubbelrot.', 'y′ = C₁e^{rx} + (C₁x + C₂)·r·e^{rx}.'], [R`$y(0) = C_2 = ${a}$`, R`$y'(0) = C_1 ${sgn(r)} ${koef(Math.abs(r), 'C_2')} = ${c}$`, R`$C_1 = ${c - r * a}$`]); },
      function () { var k = rnd(2, 4), a = nz(-6, 6), b = nz(-5, 5);
        return F(R`Lös $y'' + ${k * k}y = 0$ med $y(0) = ${a}$ och $y'(0) = ${k * b}$. Lösningen är $y = C_1\cos ${k}x + C_2\sin ${k}x$. Bestäm $C_1$ och $C_2$.`, [['$C_1 =$', a], ['$C_2 =$', b]], 'Fyll i C₁ och C₂.', ['Rötterna är komplexa: ±' + k + 'i.', 'Sätt in x = 0 i y och y′.'], [R`$y(0) = C_1 = ${a}$`, R`$y'(x) = -${k}C_1\sin ${k}x + ${k}C_2\cos ${k}x$, så $y'(0) = ${k}C_2 = ${k * b}$`, R`$C_2 = ${b}$`]); }
    ],
    A: [
      function () { var r1 = nz(-5, 5), r2 = nz(-5, 5); while (r2 === r1) r2 = nz(-5, 5);
        return F(R`Differentialekvationen $y'' + py' + qy = 0$ har lösningarna $e^{${kx(r1)}x}$ och $e^{${kx(r2)}x}$. Bestäm $p$ och $q$.`, [['$p =$', -(r1 + r2)], ['$q =$', r1 * r2]], 'Fyll i p och q.', ['Den karakteristiska ekvationen har rötterna ' + r1 + ' och ' + r2 + '.'], [R`$(r - ${par(r1)})(r - ${par(r2)}) = r^2 ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}r ${sgn(r1 * r2)} ${Math.abs(r1 * r2)}$`, R`$p = ${-(r1 + r2)}$ och $q = ${r1 * r2}$`]); },
      function () { var r = rnd(2, 6), a = nz(-6, 6);
        return N(R`$y'' - ${r * r}y = 0$, $y(0) = ${a}$ och $y \to 0$ när $x \to \infty$. Beräkna $y'(0)$.`, -r * a, ['Rötterna är ±' + r + '. Vilken rot kan man ha kvar om y → 0?'], [R`$y = C_1e^{${r}x} + C_2e^{-${r}x}$, och $y \to 0$ kräver $C_1 = 0$`, R`$y = ${a}e^{-${r}x}$ ger $y'(0) = ${-r * a}$`]); },
      function () { var r1 = -rnd(1, 5), r2 = rnd(1, 5);
        return N(R`Bestäm det värde på $k$ så att $y = e^{kx}$ löser $${ode2(-(r1 + r2), r1 * r2)}$ och $y \to 0$ när $x \to \infty$.`, r1, ['Lös den karakteristiska ekvationen. Vilken rot är negativ?'], [R`$r^2 ${sgn(-(r1 + r2))} ${Math.abs(r1 + r2)}r ${sgn(r1 * r2)} ${Math.abs(r1 * r2)} = 0$ ger $r = ${r1}$ eller $r = ${r2}$`, R`$e^{${r2}x}$ växer, så $k = ${r1}$`], { etikett: '$k =$' }); },
      function () { var p = nz(-3, 3), q = rnd(1, 4);
        return F(R`Differentialekvationen $y'' + ay' + by = 0$ har lösningen $y = e^{${p}x}(C_1\cos ${q}x + C_2\sin ${q}x)$. Bestäm $a$ och $b$.`, [['$a =$', -2 * p], ['$b =$', p * p + q * q]], 'Fyll i a och b.', ['Rötterna är p ± qi. Skriv (r − (p + qi))(r − (p − qi)).'], [R`Rötterna är $${p} \pm ${q}i$`, R`$(r - ${par(p)})^2 + ${q * q} = r^2 ${sgn(-2 * p)} ${Math.abs(2 * p)}r + ${p * p + q * q}$`, R`$a = ${-2 * p}$ och $b = ${p * p + q * q}$`]); }
    ]
  });

  /* ===== Talbaser ===== */
  var HEX = '0123456789ABCDEF';
  function bas(n, b) { return n.toString(b); }
  function hex(n) { return n.toString(16).toUpperCase(); }
  Plugga.nivaer('ma5/diskret/talbaser', {
    E: [
      function () { var n = rnd(5, 31);
        return N(R`Skriv talet $${n}$ i bas 2.`, parseInt(bas(n, 2), 10), ['Dela med 2 om och om igen och skriv upp resterna.'], [R`$${n} = ${bas(n, 2).split('').map(function (d, i, a) { return d + R`\cdot 2^{${a.length - 1 - i}}`; }).filter(function (t) { return t.charAt(0) === '1'; }).join(' + ')}$`, R`$${n} = ${sub(2, bas(n, 2))}$`], { format: BINARY, efter: '$_2$' }); },
      function () { var n = rnd(5, 31);
        return N(R`Skriv det binära talet $${sub(2, bas(n, 2))}$ i bas 10.`, n, [R`Siffrorna är värda $\ldots, 8, 4, 2, 1$ från vänster.`], [R`$${sub(2, bas(n, 2))} = ${bas(n, 2).split('').map(function (d, i, a) { return d === '1' ? Math.pow(2, a.length - 1 - i) : null; }).filter(function (x) { return x !== null; }).join(' + ')} = ${n}$`]); },
      function () { var d = rnd(10, 15);
        return N(R`Vilket tal i bas 10 motsvarar siffran $\mathrm{${HEX[d]}}$ i bas 16?`, d, ['Efter 9 kommer A = 10, B = 11 och så vidare.'], [R`$\mathrm{${HEX[d]}}_{16} = ${d}$`]); },
      function () { var n = rnd(8, 63);
        return N(R`Hur många siffror har talet $${n}$ skrivet i bas 2?`, bas(n, 2).length, ['Skriv talet i bas 2 och räkna siffrorna.'], [R`$${n} = ${sub(2, bas(n, 2))}$`, R`Antal siffror: $${bas(n, 2).length}$`]); }
    ],
    C: [
      function () { var n = rnd(32, 255);
        return N(R`Skriv talet $${n}$ i bas 2.`, parseInt(bas(n, 2), 10), ['Dela med 2 och skriv upp resterna nerifrån och upp.'], [R`$${n} = ${sub(2, bas(n, 2))}$`], { format: BINARY, efter: '$_2$' }); },
      function () { var n = rnd(32, 255);
        return N(R`Skriv det hexadecimala talet $\mathrm{${hex(n)}}_{16}$ i bas 10.`, n, ['Första siffran är värd 16 gånger så mycket som den andra.'], [R`$\mathrm{${hex(n)}}_{16} = ${HEX.indexOf(hex(n)[0])} \cdot 16 + ${HEX.indexOf(hex(n)[1])} = ${n}$`]); },
      function () { var b = pick([3, 4, 5, 6, 7, 8]), n = rnd(10, 100);
        return N(R`Hur skrivs talet $${n}$ i talsystemet med basen $${b}$?`, parseInt(bas(n, b), 10), ['Dela med ' + b + ' upprepat och skriv upp resterna.'], [R`$${n} = ${sub(b, bas(n, b))}$`], { format: 'Skriv bara siffrorna.', efter: '$_{' + b + '}$' }); },
      function () { var b = pick([3, 4, 5, 6, 7, 8]), n = rnd(10, 100);
        return N(R`Skriv talet $${sub(b, bas(n, b))}$ i bas 10.`, n, ['Varje siffra är värd ' + b + ' gånger mer än siffran till höger.'], [R`$${bas(n, b).split('').map(function (d, i, a) { return d + R`\cdot ${b}^{${a.length - 1 - i}}`; }).join(' + ')} = ${n}$`]); }
    ],
    A: [
      function () { var a = rnd(5, 15), b = rnd(5, 15), s = a + b;
        return N(R`Beräkna $${sub(2, bas(a, 2))} + ${sub(2, bas(b, 2))}$ och svara i bas 2.`, parseInt(bas(s, 2), 10), ['Räkna om till bas 10, addera och räkna tillbaka.', 'Eller addera binärt med minnessiffror.'], [R`$${a} + ${b} = ${s}$`, R`$${s} = ${sub(2, bas(s, 2))}$`], { format: BINARY, efter: '$_2$' }); },
      function () { var k = rnd(5, 12);
        return N(R`Vilket är det största talet (i bas 10) som kan skrivas med $${k}$ siffror i bas 2?`, Math.pow(2, k) - 1, ['Det största talet består av enbart ettor.'], [R`$${'1'.repeat(k)}_2 = 2^{${k}} - 1$`, R`$= ${Math.pow(2, k) - 1}$`]); },
      function () { var b = rnd(3, 9), d2 = rnd(1, b - 1), d1 = rnd(0, b - 1), d0 = rnd(0, b - 1), n = d2 * b * b + d1 * b + d0;
        return N(R`Talet $${d2}${d1}${d0}_b$ är lika med $${n}$ i bas 10. Bestäm $b$.`, b, ['Skriv talet som ' + d2 + ' · b² + ' + d1 + ' · b + ' + d0 + ' och pröva värden på b.', 'Siffrorna måste vara mindre än b.'], [R`$${d2} \cdot b^2 + ${d1} \cdot b + ${d0} = ${n}$`, R`$b = ${b}$ ger $${d2 * b * b} + ${d1 * b} + ${d0} = ${n}$`], { etikett: '$b =$' }); },
      function () { var a = rnd(3, 7), b = rnd(3, 7), p = a * b;
        return N(R`Beräkna $${sub(2, bas(a, 2))} \cdot ${sub(2, bas(b, 2))}$ och svara i bas 2.`, parseInt(bas(p, 2), 10), ['Räkna om till bas 10, multiplicera och räkna tillbaka.'], [R`$${a} \cdot ${b} = ${p}$`, R`$${p} = ${sub(2, bas(p, 2))}$`], { format: BINARY, efter: '$_2$' }); }
    ]
  });

  /* ===== Kongruenser ===== */
  Plugga.nivaer('ma5/diskret/kongruenser', {
    E: [
      function () { var m = rnd(3, 9), n = rnd(20, 100);
        return N(R`Vilken rest ger $${n}$ vid division med $${m}$?`, n % m, ['Hur många gånger går ' + m + ' upp i ' + n + '?'], [R`$${n} = ${Math.floor(n / m)} \cdot ${m} + ${n % m}$`], { etikett: '$r =$' }); },
      function () { var m = rnd(5, 9), r = rnd(0, m - 1), t = rnd(2, 6), good = r + m * t, w = [1, 2, 3].map(function (d) { return mod(r + d, m) + m * rnd(2, 6); });
        return M(R`Vilket av talen är kongruent med $${r}$ modulo $${m}$?`, ['$' + good + '$'].concat(w.map(function (x) { return '$' + x + '$'; })), 0, ['Kongruent betyder att resten vid division med ' + m + ' är densamma.'], [R`$${good} = ${t} \cdot ${m} + ${r}$, så $${good} \equiv ${r} \pmod{${m}}$`]); },
      function () { var m = rnd(5, 12), a = rnd(20, 99), b = rnd(20, 99);
        return N(R`Beräkna $(${a} + ${b}) \bmod ${m}$.`, (a + b) % m, ['Räkna ut summan och dela med ' + m + ', eller ta resten av varje tal först.'], [R`$${a} + ${b} = ${a + b}$`, R`$${a + b} = ${Math.floor((a + b) / m)} \cdot ${m} + ${(a + b) % m}$`]); },
      function () { var m = rnd(5, 12), a = rnd(12, 40), b = rnd(12, 40);
        return N(R`Beräkna $${a} \cdot ${b} \bmod ${m}$.`, (a * b) % m, ['Ta resten av varje tal först om du vill.'], [R`$${a} \equiv ${a % m}$ och $${b} \equiv ${b % m} \pmod{${m}}$`, R`$${a % m} \cdot ${b % m} = ${(a % m) * (b % m)} \equiv ${(a * b) % m}$`]); }
    ],
    C: [
      function () { var m = pick([7, 9, 11, 13, 8, 10]), a, x;
        do { a = rnd(2, m - 1); } while (gcd(a, m) !== 1);
        for (x = 1; x < m; x++) if (a * x % m === 1) break;
        return N(R`Vilket tal $x$ med $0 \le x < ${m}$ uppfyller $${a}x \equiv 1 \pmod{${m}}$?`, x, ['Pröva x = 1, 2, 3, …'], [R`$${a} \cdot ${x} = ${a * x} = ${Math.floor(a * x / m)} \cdot ${m} + 1$`], { etikett: '$x =$' }); },
      function () { var m = pick([5, 7, 11, 13]), a = rnd(2, 12), n = rnd(10, 60), pot = [1, 2, 3, 4, 5, 6].map(function (e) { return modpow(a, e, m); });
        return N(R`Beräkna $${a}^{${n}} \bmod ${m}$.`, modpow(a, n, m), ['Potenserna av ' + a + ' mod ' + m + ' upprepar sig. Hitta perioden.'], [R`Resterna av $${a}^1, ${a}^2, \ldots$ modulo $${m}$ är $${pot.join(', ')}, \ldots$`, R`$${a}^{${n}} \equiv ${modpow(a, n, m)} \pmod{${m}}$`]); },
      function () { var m = pick([7, 9, 11, 13]), a, b, x;
        do { a = rnd(2, m - 1); } while (gcd(a, m) !== 1);
        x = rnd(1, m - 1); b = a * x % m;
        return N(R`Lös $${a}x \equiv ${b} \pmod{${m}}$ för $0 \le x < ${m}$.`, x, ['Pröva alla x, eller multiplicera med inversen till ' + a + '.'], [R`$${a} \cdot ${x} = ${a * x} \equiv ${b} \pmod{${m}}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 19), n = rnd(10, 99); while (a % 10 === 0) a = rnd(2, 19);
        return N(R`Vilken är sista siffran i $${a}^{${n}}$?`, modpow(a, n, 10), ['Sista siffran är resten vid division med 10.'], [R`$${a}^{${n}} \bmod 10$`, R`Sista siffran är $${modpow(a, n, 10)}$`]); }
    ],
    A: [
      function () { var m1 = pick([3, 4, 5]), m2 = pick([5, 7, 8]); while (gcd(m1, m2) !== 1) m2 = pick([5, 7, 8]);
        var x = rnd(1, m1 * m2 - 1), r1 = x % m1, r2 = x % m2;
        return N(R`Bestäm det minsta icke-negativa heltalet $x$ med $x \equiv ${r1} \pmod{${m1}}$ och $x \equiv ${r2} \pmod{${m2}}$.`, x, ['Skriv upp tal som är kongruenta med ' + r2 + ' modulo ' + m2 + ' och leta efter ett som passar.'], [R`Kandidater: $${[0, 1, 2, 3, 4, 5].map(function (j) { return r2 + m2 * j; }).filter(function (v) { return v <= x; }).join(', ')}$`, R`$${x} \equiv ${r1} \pmod{${m1}}$ stämmer`], { etikett: '$x =$' }); },
      function () { var m = pick([6, 8, 9, 10, 12]), a = pick([2, 3, 4]), d, b, t = rnd(2, 5);
        while (gcd(a, m) === 1) a = pick([2, 3, 4]);
        d = gcd(a, m); b = d * rnd(0, m / d - 1);
        return N(R`Hur många tal $x$ med $0 \le x < ${m * t}$ uppfyller $${a}x \equiv ${b} \pmod{${m}}$?`, d * t, ['Hur många lösningar finns bland resterna 0 till ' + (m - 1) + '?', 'Det finns gcd(' + a + ', ' + m + ') lösningar per period.'], [R`$\gcd(${a}, ${m}) = ${d}$ och $${d}$ delar $${b}$`, R`Det finns $${d}$ lösningar per period på $${m}$ tal, och $${t}$ perioder: $${d * t}$`]); },
      function () { var m = pick([5, 7, 11, 13]), a = rnd(2, 12), n = rnd(100, 500);
        return N(R`Vilken rest ger $${a}^{${n}}$ vid division med $${m}$?`, modpow(a, n, m), ['Perioden för potenserna är högst ' + (m - 1) + '. Vilken rest ger ' + n + ' vid division med perioden?'], [R`Perioden för $${a}^k \bmod ${m}$ delar $${m - 1}$ (Fermats lilla sats).`, R`$${n} \bmod ${m - 1} = ${n % (m - 1)}$, så $${a}^{${n}} \equiv ${a}^{${n % (m - 1)}} \equiv ${modpow(a, n, m)}$`]); },
      function () { var m = pick([6, 8, 9, 10, 12, 14, 15]), phi = 0;
        for (var i = 1; i < m; i++) if (gcd(i, m) === 1) phi++;
        return N(R`Hur många av resterna $1, 2, \ldots, ${m - 1}$ saknar invers modulo $${m}$?`, m - 1 - phi, ['Ett tal har invers precis när det är relativt prima med ' + m + '.'], [R`Tal med $\gcd(x, ${m}) > 1$ saknar invers`, R`Antal: $${m - 1} - ${phi} = ${m - 1 - phi}$`]); }
    ]
  });

  /* ===== Kombinatorik ===== */
  function ordSort(s) { return s.split('').sort().join(''); }
  Plugga.nivaer('ma5/diskret/kombinatorik', {
    E: [
      function () { var n = rnd(3, 7);
        return N(R`På hur många sätt kan $${n}$ olika böcker ställas på en hylla?`, fac(n), ['Första platsen kan fyllas på n sätt, nästa på n − 1, …'], [R`$${n}! = ${fac(n)}$`]); },
      function () { var n = rnd(5, 15);
        return N(R`$${n}$ personer ska skaka hand med varandra, alla med alla. Hur många handskakningar blir det?`, n * (n - 1) / 2, ['Varje handskakning är ett val av två personer.'], [R`$\binom{${n}}{2} = \frac{${n} \cdot ${n - 1}}{2} = ${n * (n - 1) / 2}$`]); },
      function () { var k = rnd(2, 5);
        return N(R`Hur många olika koder med $${k}$ siffror (0–9) finns det? Siffrorna får upprepas.`, Math.pow(10, k), ['Varje plats kan fyllas på 10 sätt.'], [R`$10^{${k}} = ${Math.pow(10, k)}$`]); },
      function () { var a = rnd(3, 8), b = rnd(3, 8), c = rnd(2, 4);
        return N(R`En klädsel består av en av $${a}$ tröjor, en av $${b}$ byxor och en av $${c}$ jackor. Hur många olika klädslar finns det?`, a * b * c, ['Multiplikationsprincipen.'], [R`$${a} \cdot ${b} \cdot ${c} = ${a * b * c}$`]); }
    ],
    C: [
      function () { var n = rnd(5, 12);
        return N(R`Av $${n}$ personer ska en ordförande, en sekreterare och en kassör utses. Ingen får ha två poster. På hur många sätt går det?`, n * (n - 1) * (n - 2), ['Ordningen spelar roll.'], [R`$${n} \cdot ${n - 1} \cdot ${n - 2} = ${n * (n - 1) * (n - 2)}$`]); },
      function () { var w = pick(['ANANAS', 'BANAN', 'KAJAK', 'ANNA', 'MAMMA', 'PAPPA', 'LOLLO']), cnt = {}; w.split('').forEach(function (c) { cnt[c] = (cnt[c] || 0) + 1; });
        var v = fac(w.length); Object.keys(cnt).forEach(function (c) { v /= fac(cnt[c]); });
        return N(R`Hur många olika ord (även utan betydelse) kan man bilda med alla bokstäverna i ordet $\text{${w}}$?`, v, ['Dela med antalet sätt att ordna lika bokstäver.'], [R`${w.length}! ordningar, men lika bokstäver ger samma ord`, R`$\frac{${w.length}!}{${Object.keys(cnt).map(function (c) { return cnt[c] + '!'; }).join(' \\cdot ')}} = ${v}$`]); },
      function () { var n = rnd(5, 12), k = rnd(2, n - 2);
        return N(R`Vilken koefficient har $x^{${k}}$ när $(1 + x)^{${n}}$ utvecklas?`, nCr(n, k), ['Binomialsatsen.'], [R`Koefficienten är $\binom{${n}}{${k}} = ${nCr(n, k)}$`]); },
      function () { var n = rnd(4, 12);
        return N(R`Hur många icke-tomma delmängder har en mängd med $${n}$ element?`, Math.pow(2, n) - 1, ['Varje element är antingen med eller inte med.'], [R`Alla delmängder: $2^{${n}} = ${Math.pow(2, n)}$`, R`Utan den tomma: $${Math.pow(2, n) - 1}$`]); }
    ],
    A: [
      function () { var n = rnd(7, 12), k = rnd(3, 5);
        return N(R`En grupp om $${k}$ ska väljas bland $${n}$ personer. Anna och Bo vill inte vara med i samma grupp. På hur många sätt kan gruppen väljas?`, nCr(n, k) - nCr(n - 2, k - 2), ['Räkna alla grupper och dra bort de där båda är med.'], [R`Alla grupper: $\binom{${n}}{${k}} = ${nCr(n, k)}$`, R`Grupper med båda: $\binom{${n - 2}}{${k - 2}} = ${nCr(n - 2, k - 2)}$`, R`Skillnad: $${nCr(n, k) - nCr(n - 2, k - 2)}$`]); },
      function () { var r = rnd(4, 8), b = rnd(3, 6), x = rnd(2, 3);
        return N(R`I en påse ligger $${r}$ röda och $${b}$ blå kulor. På hur många sätt kan man välja $${x}$ röda och $1$ blå kula?`, nCr(r, x) * b, ['Välj de röda och den blå för sig och multiplicera.'], [R`Röda: $\binom{${r}}{${x}} = ${nCr(r, x)}$, blå: $${b}$`, R`$${nCr(r, x)} \cdot ${b} = ${nCr(r, x) * b}$`]); },
      function () { var n = rnd(8, 14), k = rnd(3, 5);
        return N(R`Det gäller att $\dbinom{${n}}{${k}} = \dbinom{${n}}{m}$ med $m \ne ${k}$. Bestäm $m$.`, n - k, [R`Symmetri: $\binom{n}{k} = \binom{n}{n - k}$`], [R`$m = ${n} - ${k} = ${n - k}$`], { etikett: '$m =$' }); },
      function () { var n = rnd(4, 12);
        return N(R`$${n}$ personer delas i två lag, Rött och Blått. Båda lagen måste ha minst en person. På hur många sätt går det?`, Math.pow(2, n) - 2, ['Varje person väljer lag. Vilka val är inte tillåtna?'], [R`Alla val: $2^{${n}} = ${Math.pow(2, n)}$`, R`Dra bort alla röda och alla blå: $${Math.pow(2, n)} - 2 = ${Math.pow(2, n) - 2}$`]); }
    ]
  });

  /* ===== Rekursion ===== */
  Plugga.nivaer('ma5/diskret/rekursion', {
    E: [
      function () { var a = rnd(1, 9), d = rnd(2, 6), k = rnd(4, 8);
        return N(R`$a_1 = ${a}$ och $a_{n+1} = a_n + ${d}$. Beräkna $a_{${k}}$.`, a + d * (k - 1), ['Räkna ut termerna en i taget.'], [R`$a_${k} = ${a} + ${k - 1} \cdot ${d} = ${a + d * (k - 1)}$`]); },
      function () { var a = rnd(1, 5), k = rnd(4, 7);
        return N(R`$a_1 = ${a}$ och $a_{n+1} = 2a_n$. Beräkna $a_{${k}}$.`, a * Math.pow(2, k - 1), ['Dubbla föregående term.'], [R`$a_${k} = ${a} \cdot 2^{${k - 1}} = ${a * Math.pow(2, k - 1)}$`]); },
      function () { var a = rnd(1, 4), b = rnd(1, 4), k = rnd(5, 7), x = [a, b]; for (var i = 2; i < k; i++) x.push(x[i - 1] + x[i - 2]);
        return N(R`$a_1 = ${a}$, $a_2 = ${b}$ och $a_{n+2} = a_{n+1} + a_n$. Beräkna $a_{${k}}$.`, x[k - 1], ['Varje term är summan av de två föregående.'], [R`Termerna: $${x.join(', ')}$`]); },
      function () { var a = rnd(10, 30), d = rnd(2, 5), k = rnd(3, 5), s = 0; for (var i = 0; i < k; i++) s += a - d * i;
        return N(R`$a_1 = ${a}$ och $a_{n+1} = a_n - ${d}$. Beräkna $a_1 + a_2 + \dots + a_{${k}}$.`, s, ['Skriv ut alla termer och addera.'], [R`Termerna: $${Array.apply(null, Array(k)).map(function (_, i) { return a - d * i; }).join(', ')}$`, R`Summan är $${s}$`]); }
    ],
    C: [
      function () { var a = rnd(1, 4), p = rnd(2, 4), q = nz(-3, 5), k = rnd(4, 5), v = a; for (var i = 1; i < k; i++) v = p * v + q;
        return N(R`$a_1 = ${a}$ och $a_{n+1} = ${p}a_n ${sgn(q)} ${Math.abs(q)}$. Beräkna $a_{${k}}$.`, v, ['Räkna en term i taget.'], [R`Termerna: $${(function () { var t = [a]; for (var i = 1; i < k; i++) t.push(p * t[i - 1] + q); return t.join(', '); })()}$`]); },
      function () { var a = rnd(1, 3), b = rnd(2, 5), k = rnd(7, 9), x = [a, b]; for (var i = 2; i < k; i++) x.push(x[i - 1] + x[i - 2]);
        return N(R`$a_1 = ${a}$, $a_2 = ${b}$ och $a_{n+2} = a_{n+1} + a_n$. Beräkna $a_{${k}}$.`, x[k - 1], ['Fortsätt tills du når term nummer ' + k + '.'], [R`Termerna: $${x.join(', ')}$`]); },
      function () { var a1 = rnd(2, 9), d = rnd(2, 6), k = rnd(5, 8);
        return N(R`$a_{n+1} = a_n + ${d}$ och $a_{${k}} = ${a1 + d * (k - 1)}$. Bestäm $a_1$.`, a1, ['Gå baklänges: a_n = a_{n+1} − ' + d + '.'], [R`$a_1 = ${a1 + d * (k - 1)} - ${k - 1} \cdot ${d} = ${a1}$`], { etikett: '$a_1 =$' }); },
      function () { var a = rnd(1, 5), k = rnd(4, 8), v = a; for (var n = 1; n < k; n++) v += 2 * n;
        return N(R`$a_1 = ${a}$ och $a_{n+1} = a_n + 2n$. Beräkna $a_{${k}}$.`, v, ['Först a₂ = a₁ + 2·1, sedan a₃ = a₂ + 2·2, …'], [R`Termerna: $${(function () { var t = [a]; for (var n = 1; n < k; n++) t.push(t[n - 1] + 2 * n); return t.join(', '); })()}$`]); }
    ],
    A: [
      function () { var A = rnd(2, 5), B = nz(-4, 4);
        return N(R`Talföljden $a_n = ${A}\cdot 2^n ${sgn(B)} ${Math.abs(B)}$ uppfyller $a_{n+1} = 2a_n + c$. Bestäm $c$.`, -B, ['Sätt in a_n i båda leden.'], [R`$a_{n+1} = ${2 * A}\cdot 2^n ${sgn(B)} ${Math.abs(B)}$`, R`$2a_n + c = ${2 * A}\cdot 2^n ${sgn(2 * B)} ${Math.abs(2 * B)} + c$`, R`$c = ${B} - ${par(2 * B)} = ${-B}$`], { etikett: '$c =$' }); },
      function () { var lim = pick([100, 500, 1000, 5000, 10000]), n = 1; while (Math.pow(2, n) - 1 <= lim) n++;
        return N(R`$a_1 = 1$ och $a_{n+1} = 2a_n + 1$, vilket ger $a_n = 2^n - 1$. Vilket är det minsta $n$ så att $a_n > ${lim}$?`, n, [R`Lös $2^n - 1 > ${lim}$ genom att pröva.`], [R`$2^{${n - 1}} - 1 = ${Math.pow(2, n - 1) - 1}$ är för litet`, R`$2^{${n}} - 1 = ${Math.pow(2, n) - 1} > ${lim}$`], { etikett: '$n =$' }); },
      function () { var a = rnd(1, 3), b = rnd(1, 3), x = [a, b]; for (var i = 2; i < 12; i++) x.push(x[i - 1] + x[i - 2]);
        var cnt = x.slice(0, 10).filter(function (v) { return v % 2 === 0; }).length;
        return N(R`$a_1 = ${a}$, $a_2 = ${b}$ och $a_{n+2} = a_{n+1} + a_n$. Hur många av $a_1, \ldots, a_{10}$ är jämna?`, cnt, ['Räkna ut termerna, eller titta på jämn/udda-mönstret.'], [R`Termerna: $${x.slice(0, 10).join(', ')}$`, R`Jämna termer: $${cnt}$`]); },
      function () { var k = rnd(5, 9);
        return N(R`Tornen i Hanoi: att flytta $n$ skivor tar $T_n$ drag där $T_1 = 1$ och $T_{n+1} = 2T_n + 1$. Beräkna $T_{${k}}$.`, Math.pow(2, k) - 1, ['Räkna upp stegvis, eller hitta formeln.'], [R`$T_1, T_2, \ldots = ${(function () { var t = [1]; for (var i = 1; i < k; i++) t.push(2 * t[i - 1] + 1); return t.join(', '); })()}$`, R`$T_n = 2^n - 1$, så $T_{${k}} = ${Math.pow(2, k) - 1}$`]); }
    ]
  });

  /* ===== Mängdlära ===== */
  function mset(a) { return '\\{' + a.join(', ') + '\\}'; }
  function rset(lo, hi, k) { var s = {}, a = []; while (a.length < k) { var v = rnd(lo, hi); if (!s[v]) { s[v] = 1; a.push(v); } } return a.sort(function (x, y) { return x - y; }); }
  Plugga.nivaer('ma5/diskret/mangdlara', {
    E: [
      function () { var a = rnd(5, 30), b = rnd(5, 30), both = rnd(1, Math.min(a, b) - 1);
        return N(R`$|A| = ${a}$, $|B| = ${b}$ och $|A \cap B| = ${both}$. Beräkna $|A \cup B|$.`, a + b - both, ['Elementen i snittet är räknade två gånger.'], [R`$|A \cup B| = ${a} + ${b} - ${both} = ${a + b - both}$`]); },
      function () { var A = rset(1, 12, 6), B = rset(1, 12, 6), cnt = A.filter(function (x) { return B.indexOf(x) >= 0; }).length;
        return N(R`$A = ${mset(A)}$ och $B = ${mset(B)}$. Hur många element har $A \cap B$?`, cnt, ['Vilka tal finns i båda mängderna?'], [R`$A \cap B = ${mset(A.filter(function (x) { return B.indexOf(x) >= 0; }))}$`, R`Antal: $${cnt}$`]); },
      function () { var n = rnd(3, 8);
        return N(R`Hur många delmängder har mängden $${mset(rset(1, 20, n))}$?`, Math.pow(2, n), ['Varje element är med eller inte med.'], [R`$2^{${n}} = ${Math.pow(2, n)}$`]); },
      function () { var N0 = rnd(20, 60), k = rnd(2, 5);
        return N(R`$U = \{1, 2, \ldots, ${N0}\}$ och $A$ är de tal i $U$ som är delbara med $${k}$. Hur många element har komplementet $A^c$?`, N0 - Math.floor(N0 / k), ['Hur många tal i U är delbara med ' + k + '?'], [R`$|A| = \lfloor ${N0} / ${k} \rfloor = ${Math.floor(N0 / k)}$`, R`$|A^c| = ${N0} - ${Math.floor(N0 / k)} = ${N0 - Math.floor(N0 / k)}$`]); }
    ],
    C: [
      function () { var A = rset(1, 14, 6), B = rset(1, 14, 6), u = {}; A.concat(B).forEach(function (x) { u[x] = 1; });
        return N(R`$A = ${mset(A)}$ och $B = ${mset(B)}$. Hur många element har $A \cup B$?`, Object.keys(u).length, ['Räkna varje element en gång.'], [R`$A \cup B = ${mset(Object.keys(u).map(Number).sort(function (x, y) { return x - y; }))}$`, R`Antal: $${Object.keys(u).length}$`]); },
      function () { var A = rnd(10, 30), B = rnd(10, 30), un = rnd(Math.max(A, B) + 1, A + B - 1);
        return N(R`$|A| = ${A}$, $|B| = ${B}$ och $|A \cup B| = ${un}$. Beräkna $|A \cap B|$.`, A + B - un, [R`$|A \cup B| = |A| + |B| - |A \cap B|$`], [R`$|A \cap B| = ${A} + ${B} - ${un} = ${A + B - un}$`]); },
      function () { var n = rnd(25, 40), a = rnd(8, 18), b = rnd(8, 18), both = rnd(2, Math.min(a, b) - 1);
        return N(R`I en klass med $${n}$ elever spelar $${a}$ fotboll och $${b}$ basket. $${both}$ spelar båda. Hur många spelar ingen av sporterna?`, n - (a + b - both), ['Räkna först hur många som spelar minst en sport.'], [R`Minst en: $${a} + ${b} - ${both} = ${a + b - both}$`, R`Ingen: $${n} - ${a + b - both} = ${n - (a + b - both)}$`]); },
      function () { var N0 = rnd(60, 200), a = pick([2, 3, 4]), b = pick([5, 7]);
        return N(R`Hur många av talen $1, 2, \ldots, ${N0}$ är delbara med $${a}$ eller $${b}$?`, Math.floor(N0 / a) + Math.floor(N0 / b) - Math.floor(N0 / lcm(a, b)), ['Dra bort de som räknats två gånger.'], [R`Delbara med ${a}: $${Math.floor(N0 / a)}$, med ${b}: $${Math.floor(N0 / b)}$, med båda ($${lcm(a, b)}$): $${Math.floor(N0 / lcm(a, b))}$`, R`$${Math.floor(N0 / a)} + ${Math.floor(N0 / b)} - ${Math.floor(N0 / lcm(a, b))} = ${Math.floor(N0 / a) + Math.floor(N0 / b) - Math.floor(N0 / lcm(a, b))}$`]); }
    ],
    A: [
      function () { var a = rnd(10, 20), b = rnd(10, 20), c = rnd(10, 20), ab = rnd(2, 6), ac = rnd(2, 6), bc = rnd(2, 6), abc = rnd(1, 2);
        return N(R`$|A| = ${a}$, $|B| = ${b}$, $|C| = ${c}$, $|A \cap B| = ${ab}$, $|A \cap C| = ${ac}$, $|B \cap C| = ${bc}$ och $|A \cap B \cap C| = ${abc}$. Beräkna $|A \cup B \cup C|$.`, a + b + c - ab - ac - bc + abc, ['Inklusion–exklusion: addera ensamma, dra bort par, lägg till trippeln.'], [R`$${a} + ${b} + ${c} - ${ab} - ${ac} - ${bc} + ${abc} = ${a + b + c - ab - ac - bc + abc}$`]); },
      function () { var n = rnd(20, 40), a = rnd(n - 10, n - 2), b = rnd(n - 10, n - 2);
        return N(R`I en mängd $U$ med $${n}$ element har $A$ $${a}$ element och $B$ har $${b}$ element. Vad är det minsta möjliga värdet på $|A \cap B|$?`, Math.max(0, a + b - n), [R`$|A \cup B| \le |U|$`], [R`$|A \cap B| = |A| + |B| - |A \cup B| \ge ${a} + ${b} - ${n} = ${a + b - n}$`, R`Minsta värde: $${Math.max(0, a + b - n)}$`]); },
      function () { var N0 = rnd(50, 150), a = pick([2, 3]), b = pick([5, 7]), ct = N0 - (Math.floor(N0 / a) + Math.floor(N0 / b) - Math.floor(N0 / lcm(a, b)));
        return N(R`Hur många av talen $1, 2, \ldots, ${N0}$ är varken delbara med $${a}$ eller $${b}$?`, ct, ['Räkna dem som är delbara med minst ett av talen, och dra bort från ' + N0 + '.'], [R`Delbara med minst ett: $${N0 - ct}$`, R`$${N0} - ${N0 - ct} = ${ct}$`]); },
      function () { var n = rnd(4, 10);
        return N(R`Hur många delmängder av $\{1, 2, \ldots, ${n}\}$ innehåller talet $1$?`, Math.pow(2, n - 1), ['Talet 1 är med. De övriga elementen väljs fritt.'], [R`Övriga: $${n - 1}$ element, var och en med eller inte med`, R`$2^{${n - 1}} = ${Math.pow(2, n - 1)}$`]); }
    ]
  });

  /* ===== Bevis ===== */
  var PAST = [
    { p: 'Alla primtal är udda.', c: '$2$', w: ['$3$', '$9$', '$15$'], l: 'Talet 2 är ett primtal men det är jämnt.' },
    { p: 'Alla tal $n \\ge 1$ uppfyller $n^2 > n$.', c: '$1$', w: ['$2$', '$3$', '$10$'], l: 'För $n = 1$ är $1^2 = 1$, och $1 > 1$ är falskt.' },
    { p: 'Alla positiva heltal är summan av två kvadrater.', c: '$3$', w: ['$2$', '$5$', '$8$'], l: 'Kvadraterna är 0, 1, 4, 9, … och 3 är inte summan av två av dem.' },
    { p: '$n^2 + n + 41$ är ett primtal för alla $n \\ge 0$.', c: '$40$', w: ['$10$', '$20$', '$41$'].filter(function (x) { return x !== '$41$'; }).concat(['$5$']), l: 'För $n = 40$ blir uttrycket $1681 = 41^2$.' }
  ];
  Plugga.nivaer('ma5/diskret/bevis', {
    E: [
      function () { var s = pick(PAST);
        return M(R`Vilket tal är ett motexempel till påståendet: ${s.p}`, [s.c].concat(s.w), 0, ['Sätt in varje värde och se när påståendet blir falskt.'], [s.l]); },
      function () { var m = rnd(2, 6), w = [1, 0, m + 1, m - 1];
        return M(R`Du vill visa att ett påstående gäller för alla heltal $n \ge ${m}$ med induktion. Vilket $n$ prövar du i basfallet?`, ['$n = ' + m + '$', '$n = 1$', '$n = 0$', '$n = ' + (m + 1) + '$'], 0, ['Basfallet är det första värdet påståendet ska gälla för.'], [R`Påståendet ska gälla från $n = ${m}$, så basfallet är $n = ${m}$.`]); },
      function () { var i = rnd(0, 3), Q = [
        ['Du antar motsatsen till det du ska visa och härleder en motsägelse. Vad kallas metoden?', 'Motsägelsebevis (indirekt bevis)', 'Induktion', 'Direkt bevis', 'Motexempel'],
        ['Vad räcker det med för att visa att ett påstående om alla tal är falskt?', 'Ett enda motexempel', 'Många exempel där det gäller', 'Ett induktionsbevis', 'Ett motsägelsebevis'],
        ['Vad visar det att ett påstående gäller för många exempel?', 'Ingenting säkert, det är inget bevis', 'Att påståendet är sant', 'Att påståendet är falskt', 'Att påståendet är ett motexempel'],
        ['Vilken bevismetod passar för att visa att en formel gäller för alla positiva heltal $n$?', 'Induktion', 'Att pröva några värden', 'Att hitta ett motexempel', 'Att räkna ut ett exempel']][i];
        return M(Q[0], Q.slice(1), 0, ['Tänk på vad som krävs för att ett bevis ska gälla i alla fall.'], [Q[1] + ' är rätt svar.']); },
      function () { var Q = [['Om $n$ är jämnt så är $n^2$ jämnt', 'Om $n^2$ inte är jämnt så är $n$ inte jämnt', 'Om $n^2$ är jämnt så är $n$ jämnt', 'Om $n$ inte är jämnt så är $n^2$ inte jämnt', 'Om $n$ är jämnt så är $n^2$ inte jämnt'],
        ['Om det regnar så är gatan blöt', 'Om gatan inte är blöt så regnar det inte', 'Om gatan är blöt så regnar det', 'Om det inte regnar så är gatan inte blöt', 'Om det regnar så är gatan inte blöt']][rnd(0, 1)];
        return M(R`Vilket påstående är kontrapositivet till "${Q[0]}"?`, Q.slice(1), 0, ['Kontrapositivet vänder på påståendet och negerar båda delarna.'], [R`Kontrapositivet till "om p så q" är "om inte q så inte p".`]); }
    ],
    C: [
      function () { var i = rnd(0, 2), T = [
        [R`$2 + 4 + \dots + 2n = n(n+1)$`, R`$2 + 4 + \dots + 2p + 2(p+1) = (p+1)(p+2)$`, R`$2 + 4 + \dots + 2p = p(p+1)$`, R`$2 = 1 \cdot 2$`, R`$2(p+1) = (p+1)(p+2)$`],
        [R`$1 + 3 + \dots + (2n-1) = n^2$`, R`$1 + 3 + \dots + (2p-1) + (2p+1) = (p+1)^2$`, R`$1 + 3 + \dots + (2p-1) = p^2$`, R`$1 = 1^2$`, R`$2p + 1 = (p+1)^2$`],
        [R`$1 + 2 + \dots + n = \frac{n(n+1)}{2}$`, R`$1 + 2 + \dots + p + (p+1) = \frac{(p+1)(p+2)}{2}$`, R`$1 + 2 + \dots + p = \frac{p(p+1)}{2}$`, R`$1 = \frac{1 \cdot 2}{2}$`, R`$p + 1 = \frac{(p+1)(p+2)}{2}$`]][i];
        return M(R`I ett induktionsbevis av $${T[0].slice(1, -1)}$ har du antagit att formeln gäller för $n = p$. Vad ska du visa i induktionssteget?`, T.slice(1), 0, ['Du ska visa formeln för nästa värde, n = p + 1.'], [R`Steget är att visa formeln för $n = p + 1$, och det är $${T[1].slice(1, -1)}$.`]); },
      function () { var n = rnd(3, 7), v = n * (n + 1) * (2 * n + 1) / 6;
        return N(R`Kontrollera formeln $1^2 + 2^2 + \dots + n^2 = \dfrac{n(n+1)(2n+1)}{6}$ för $n = ${n}$. Vilket värde har båda leden?`, v, ['Beräkna vänster led genom att addera, och höger led genom att sätta in.'], [R`Vänster: $${Array.apply(null, Array(n)).map(function (_, i) { return (i + 1) * (i + 1); }).join(' + ')} = ${v}$`, R`Höger: $\frac{${n} \cdot ${n + 1} \cdot ${2 * n + 1}}{6} = ${v}$`]); },
      function () { var T = [[R`$\sqrt{2}$ är irrationellt`, R`Att $\sqrt{2} = \frac{a}{b}$ för heltal $a$ och $b$ utan gemensam delare`, R`Att $\sqrt{2}$ är ett heltal`, R`Att $\sqrt{2}^2 = 2$`, R`Att $\sqrt{2}$ är negativt`],
        [R`Det finns oändligt många primtal`, R`Att det finns ändligt många primtal`, R`Att alla primtal är udda`, R`Att varje tal är ett primtal`, R`Att det finns exakt ett primtal`]][rnd(0, 1)];
        return M(R`Du ska visa med motsägelsebevis att ${T[0]}. Vad antar du i början av beviset?`, T.slice(1), 0, ['Du antar motsatsen till det du vill visa.'], [R`Motsatsen till påståendet är det du antar: ${T[1]}.`]); },
      function () { var Q = [['Om $n^2$ är jämnt så är $n$ jämnt', 'Om $n$ är udda så är $n^2$ udda', 'Om $n$ är jämnt så är $n^2$ jämnt', 'Om $n^2$ är udda så är $n$ jämnt', 'Om $n$ är udda så är $n^2$ jämnt'],
        ['Om en triangel är liksidig så är den likbent', 'Om en triangel inte är likbent så är den inte liksidig', 'Om en triangel är likbent så är den liksidig', 'Om en triangel inte är liksidig så är den inte likbent', 'Om en triangel är liksidig så är den inte likbent']][rnd(0, 1)];
        return M(R`Vilket påstående är ekvivalent med "${Q[0]}"?`, Q.slice(1), 0, ['Ett påstående är ekvivalent med sitt kontrapositiv.', 'Omvändningen är inte ekvivalent.'], [R`Det kontrapositiva påståendet är alltid ekvivalent med det ursprungliga: ${Q[1]}.`]); }
    ],
    A: [
      function () { var a = rnd(2, 5), b = pick([2, 3, 4]);
        return H.felet(R`Visa med induktion att $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ (induktionssteget).`,
          [R`Antag att $1 + 2 + \dots + p = \frac{p(p+1)}{2}$.`, R`Då är $1 + 2 + \dots + p + (p+1) = \frac{p(p+1)}{2} + (p+1)$.`, R`$= \frac{p(p+1) + p + 1}{2} = \frac{(p+1)(p+1)}{2}$.`, R`Alltså gäller formeln för $n = p + 1$ om den gäller för $n = p$.`],
          2, R`Täljaren är $p(p+1) + 2(p+1)$, eftersom $(p+1)$ ska skrivas med nämnaren 2. Det blir $(p+1)(p+2)$.`, steg([R`$\frac{p(p+1)}{2} + (p+1) = \frac{p(p+1) + 2(p+1)}{2}$`, R`$= \frac{(p+1)(p+2)}{2}$`])); },
      function () { var m = rnd(3, 7);
        return M(R`Du ska visa att $2^n > n^2$ för alla heltal $n \ge ${m}$. Vilket påstående ska basfallet och induktionssteget handla om?`, [R`Basfall $n = ${m}$, och steg: gäller för $n = p \ge ${m}$ så gäller för $n = p + 1$`, R`Basfall $n = 1$, och steg: gäller för $n = p$ så gäller för $n = p + 1$`, R`Basfall $n = ${m}$, och steg: gäller för $n = p$ så gäller för $n = ${m}$`, R`Basfall $n = ${m + 1}$, och steg: gäller för $n = p + 1$ så gäller för $n = p$`], 0, ['Påståendet ska bara gälla från ett visst n, så basfallet ska väljas därefter.'], [R`Basfallet är det första $n$ som påståendet gäller för: $n = ${m}$. Steget går från $p$ till $p + 1$ för alla $p \ge ${m}$.`]); },
      function () {
        return M(R`Du ska visa att summan av två udda tal är jämn. Tal skrivs $2a + 1$ och $2b + 1$. Hur kan summan skrivas som $2k$?`, ['$k = a + b + 1$', '$k = a + b$', '$k = 2a + 2b + 2$', '$k = a + b + 2$'], 0, ['Addera talen och bryt ut 2.'], [R`$(2a + 1) + (2b + 1) = 2a + 2b + 2 = 2(a + b + 1)$`, R`Alltså $k = a + b + 1$ och summan är jämn.`]); },
      function () { var p = pick([11, 17, 41, 5, 7, 13]), up = pick([true, false]), f = function (n) { return up ? n * n + n + p : n * n - n + p; }, n = 1;
        while (isPrime(f(n))) n++;
        return N(R`Påståendet "$n^2 ${up ? '+' : '-'} n + ${p}$ är ett primtal för alla positiva heltal $n$" är falskt. Vad är det minsta $n$ som är ett motexempel?`, n, ['Pröva n = 1, 2, 3, … tills uttrycket blir sammansatt.'], [R`Uttrycket ger ett primtal för $n = 1, \ldots, ${n - 1}$`, R`För $n = ${n}$: $${f(n)} = ${(function () { for (var d = 2; d * d <= f(n); d++) if (f(n) % d === 0) return d + ' \\cdot ' + f(n) / d; return f(n); })()}$, vilket inte är ett primtal`], { etikett: '$n =$' }); }
    ]
  });
})();
