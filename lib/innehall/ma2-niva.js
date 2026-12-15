/* Nivåindelade uppgifter för Matte 2: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ma2.js räknas som C-nivå. Laddas efter ma2.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.';
  var EN_DEC = 'Svara med en decimal.', TVA_DEC = 'Svara med två decimaler.', PROC = 'Svara med ett tal (utan procenttecken).';
  function uniq(a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(uniq(los)) };
  }
  // flera svarsfält; oordnad = fälten får fyllas i valfri ordning (t.ex. två rötter)
  function F(q, f, format, tips, los, oordnad) {
    var t = { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1], tol: x[2] }; }), format: format, tips: tips, losning: steg(uniq(los)) };
    if (oordnad) t.oordnad = true;
    return t;
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function koef(c, v) { return c === 1 ? v : c === -1 ? '-' + v : num(c) + v; }
  // polynom ax^2 + bx + c utan nolltermer
  function kv(a, b, c, v) { v = v || 'x'; return H.poly([a, b, c], v); }
  function lin(k, m) { return koef(k, 'x') + (m === 0 ? '' : ' ' + sgn(m) + ' ' + Math.abs(m)); }
  var ROTTER = 'Fyll i båda lösningarna, i valfri ordning.';
  function lg(x) { return Math.log(x) / Math.LN10; }

  /* ===== Kvadreringsregler och konjugatregeln ===== */
  Plugga.nivaer('ma2/algebra/kvadreringsregler', {
    E: [
      function () { var a = rnd(1, 9);
        return F(R`Utveckla $(x + ${a})^2$ och skriv som $x^2 + px + q$.`, [['$p =$', 2 * a], ['$q =$', a * a]], 'Fyll i p och q.', [R`$(a + b)^2 = a^2 + 2ab + b^2$`], [R`$(x + ${a})^2 = x^2 + 2 \cdot ${a} \cdot x + ${a}^2 = x^2 + ${2 * a}x + ${a * a}$`]); },
      function () { var a = rnd(1, 9);
        return F(R`Utveckla $(x - ${a})^2$ och skriv som $x^2 + px + q$.`, [['$p =$', -2 * a], ['$q =$', a * a]], 'Fyll i p och q. Tänk på tecknet.', [R`$(a - b)^2 = a^2 - 2ab + b^2$`], [R`$(x - ${a})^2 = x^2 - ${2 * a}x + ${a * a}$`]); },
      function () { var a = rnd(2, 12);
        return N(R`Utveckla $(x + ${a})(x - ${a})$ till $x^2 - c$. Vad är $c$?`, a * a, [R`Konjugatregeln: $(a + b)(a - b) = a^2 - b^2$`], [R`$(x + ${a})(x - ${a}) = x^2 - ${a * a}$`], { etikett: '$c =$' }); },
      function () { var a = rnd(2, 15);
        return N(R`Faktorisera $x^2 - ${a * a}$ som $(x + p)(x - p)$. Vad är $p$ ($p > 0$)?`, a, ['Konjugatregeln baklänges. Vilket tal i kvadrat är ' + a * a + '?'], [R`$${a * a} = ${a}^2$, så $x^2 - ${a * a} = (x + ${a})(x - ${a})$`], { etikett: '$p =$' }); }
    ],
    C: [
      function () { var a = rnd(2, 5), b = nz(-7, 7);
        return F(R`Utveckla $(${a}x ${sgn(b)} ${Math.abs(b)})^2$ och skriv som $ax^2 + bx + c$.`, [['$a =$', a * a], ['$b =$', 2 * a * b], ['$c =$', b * b]], 'Fyll i a, b och c.', ['Kvadrera första termen, dubbla produkten, kvadrera andra termen.'], [R`$(${a}x)^2 ${sgn(b)} 2 \cdot ${a}x \cdot ${Math.abs(b)} + ${b * b} = ${kv(a * a, 2 * a * b, b * b)}$`]); },
      function () { var a = nz(-9, 9);
        return N(R`Skriv $${kv(1, 2 * a, a * a)}$ som $(x + p)^2$. Vad är $p$?`, a, ['Mittentermen är 2 · p · x.', 'Sista termen ska vara p².'], [R`$2p = ${2 * a}$ ger $p = ${a}$, och $${par(a)}^2 = ${a * a}$ stämmer.`], { etikett: '$p =$' }); },
      function () { var b = pick([20, 30, 40, 50, 60, 70, 80, 90]), d = pick([-2, -1, 1, 2]);
        return N(R`Beräkna $${b + d}^2$ utan räknare med en kvadreringsregel.`, (b + d) * (b + d), [R`Skriv $${b + d} = ${b} ${sgn(d)} ${Math.abs(d)}$.`], [R`$(${b} ${sgn(d)} ${Math.abs(d)})^2 = ${b * b} ${sgn(d)} ${2 * b * Math.abs(d)} + ${d * d} = ${(b + d) * (b + d)}$`]); },
      function () { var a = rnd(1, 9);
        return N(R`Förenkla $(x + ${a})^2 - (x - ${a})^2$. Det blir $kx$. Vad är $k$?`, 4 * a, ['Utveckla båda kvadraterna.', 'x²-termerna och konstanterna tar ut varandra.'], [R`$(x^2 + ${2 * a}x + ${a * a}) - (x^2 - ${2 * a}x + ${a * a}) = ${4 * a}x$`], { etikett: '$k =$' }); }
    ],
    A: [
      function () { var a = rnd(1, 6), x = nz(-6, 6), c = 2 * a * x + a * a;
        return N(R`Lös ekvationen $(x + ${a})^2 = x^2 ${sgn(c)} ${Math.abs(c)}$.`, x, ['Utveckla vänster sida.', R`$x^2$ försvinner.`], [R`$x^2 + ${2 * a}x + ${a * a} = x^2 ${sgn(c)} ${Math.abs(c)}$`, R`$${2 * a}x = ${c - a * a}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var b = pick([20, 30, 40, 50, 60, 100]), d = rnd(1, 4);
        return N(R`Beräkna $${b - d} \cdot ${b + d}$ utan räknare.`, b * b - d * d, ['Talen ligger lika långt från ' + b + '.', 'Använd konjugatregeln.'], [R`$(${b} - ${d})(${b} + ${d}) = ${b}^2 - ${d}^2 = ${b * b} - ${d * d} = ${b * b - d * d}$`]); },
      function () { var p = rnd(2, 5), q = rnd(1, 9);
        return F(R`Faktorisera $${p * p}x^2 - ${q * q}$ som $(px + q)(px - q)$ med $p, q > 0$.`, [['$p =$', p], ['$q =$', q]], 'Fyll i p och q.', ['Båda termerna är kvadrater.'], [R`$${p * p}x^2 = (${p}x)^2$ och $${q * q} = ${q}^2$`, R`$(${p}x + ${q})(${p}x - ${q})$`]); },
      function () { var p = nz(-5, 5), q = nz(-9, 9), b = 2 * p, c = p * p + q;
        return F(R`Kvadratkomplettera: skriv $${kv(1, b, c)}$ som $(x + p)^2 + q$.`, [['$p =$', p], ['$q =$', q]], 'Fyll i p och q.', ['p är halva x-koefficienten.', R`Dra bort det som $(x + p)^2$ ger extra.`], [R`$p = ${b} / 2 = ${p}$`, R`$(x ${sgn(p)} ${Math.abs(p)})^2 = ${kv(1, b, p * p)}$`, R`$q = ${c} - ${p * p} = ${q}$`]); }
    ]
  });

  /* ===== Andragradsekvationer ===== */
  Plugga.nivaer('ma2/algebra/andragradsekvationer', {
    E: [
      function () { var a = rnd(2, 12);
        return F(R`Lös ekvationen $x^2 = ${a * a}$.`, [['$x_1 =$', a], ['$x_2 =$', -a]], ROTTER, ['Både ett positivt och ett negativt tal ger samma kvadrat.'], [R`$x = \pm\sqrt{${a * a}} = \pm ${a}$`], true); },
      function () { var r = nz(-7, 7), s = nz(-7, 7); while (r === s) s = nz(-7, 7);
        return F(R`Lös ekvationen $${kv(1, -(r + s), r * s)} = 0$.`, [['$x_1 =$', r], ['$x_2 =$', s]], ROTTER, ['Använd pq-formeln.', R`$x = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$`], [R`$p = ${-(r + s)}$, $q = ${r * s}$`, R`$x = ${num((r + s) / 2)} \pm \sqrt{${num((r + s) * (r + s) / 4)} - ${par(r * s)}} = ${num((r + s) / 2)} \pm ${num(Math.abs(r - s) / 2)}$`, R`$x_1 = ${Math.max(r, s)}$, $x_2 = ${Math.min(r, s)}$`], true); },
      function () { var a = nz(-9, 9);
        return F(R`Lös ekvationen $x(x ${sgn(-a)} ${Math.abs(a)}) = 0$.`, [['$x_1 =$', 0], ['$x_2 =$', a]], ROTTER, ['Nollproduktmetoden: en produkt är noll om någon faktor är noll.'], [R`$x = 0$ eller $x ${sgn(-a)} ${Math.abs(a)} = 0$`, R`$x = 0$ eller $x = ${a}$`], true); },
      function () { var a = nz(-8, 8), b = nz(-8, 8); while (a === b) b = nz(-8, 8);
        return F(R`Lös ekvationen $(x ${sgn(-a)} ${Math.abs(a)})(x ${sgn(-b)} ${Math.abs(b)}) = 0$.`, [['$x_1 =$', a], ['$x_2 =$', b]], ROTTER, ['Nollproduktmetoden.'], [R`$x = ${a}$ eller $x = ${b}$`], true); }
    ],
    C: [
      function () { var k = rnd(2, 4), r = nz(-5, 5), s = nz(-5, 5); while (r === s) s = nz(-5, 5);
        return F(R`Lös ekvationen $${kv(k, -k * (r + s), k * r * s)} = 0$.`, [['$x_1 =$', r], ['$x_2 =$', s]], ROTTER, ['Dela först alla termer med ' + k + '.'], [R`$${kv(1, -(r + s), r * s)} = 0$`, R`pq-formeln ger $x_1 = ${Math.max(r, s)}$, $x_2 = ${Math.min(r, s)}$`], true); },
      function () { var k = nz(-9, 9);
        return F(R`Lös ekvationen $x^2 = ${k}x$.`, [['$x_1 =$', 0], ['$x_2 =$', k]], ROTTER, ['Dela inte med x, då tappar du en lösning.', 'Flytta allt till ena sidan och bryt ut x.'], [R`$x^2 ${sgn(-k)} ${Math.abs(k)}x = 0$`, R`$x(x ${sgn(-k)} ${Math.abs(k)}) = 0$`, R`$x = 0$ eller $x = ${k}$`], true); },
      function () { var p = nz(-8, 8), typ = rnd(0, 2), d = [rnd(1, 9), 0, -rnd(1, 9)][typ], q = p * p / 4 - d;
        if (p % 2) { p = p + 1; q = p * p / 4 - d; }
        return M(R`Hur många reella lösningar har $${kv(1, p, q)} = 0$?`, ['Två', 'En', 'Ingen'], typ, [R`Titta på uttrycket under rottecknet i pq-formeln.`], [R`$\left(\frac{p}{2}\right)^2 - q = ${p * p / 4} - ${par(q)} = ${d}$`, ['Positivt: två lösningar.', 'Noll: en (dubbel)rot.', 'Negativt: inga reella lösningar.'][typ]], true); },
      function () { var x = rnd(3, 12), a = rnd(1, 6), A = x * (x + a);
        return N(R`En rektangel är $${a}$ cm längre än den är bred och har arean $${A}\ \text{cm}^2$. Hur bred är den?`, x, ['Kalla bredden x. Ställ upp en andragradsekvation.', 'Bara den positiva lösningen är rimlig.'], [R`$x(x + ${a}) = ${A}$`, R`$${kv(1, a, -A)} = 0$`, R`$x = ${x}$ (den negativa roten förkastas)`], { efter: 'cm' }); }
    ],
    A: [
      function () { var p = nz(-6, 6), q = nz(-9, 3), D = p * p / 4 - q; while (D <= 0 || Math.sqrt(D) === Math.round(Math.sqrt(D))) { q = nz(-9, 3); D = p * p / 4 - q; }
        var r1 = -p / 2 + Math.sqrt(D), r2 = -p / 2 - Math.sqrt(D);
        return F(R`Lös ekvationen $${kv(1, p, q)} = 0$. Avrunda till två decimaler.`, [['$x_1 \\approx$', H.round(r1, 2), 0.006], ['$x_2 \\approx$', H.round(r2, 2), 0.006]], ROTTER + ' Två decimaler.', ['pq-formeln.'], [R`$x = ${num(-p / 2)} \pm \sqrt{${num(D)}}$`, R`$x_1 \approx ${num(H.round(r1, 2))}$, $x_2 \approx ${num(H.round(r2, 2))}$`], true); },
      function () { var p = pick([-10, -8, -6, -4, 4, 6, 8, 10]);
        return N(R`För vilket värde på $q$ har $x^2 ${sgn(p)} ${Math.abs(p)}x + q = 0$ exakt en lösning?`, p * p / 4, [R`Exakt en lösning när rotuttrycket i pq-formeln är noll.`], [R`$\left(\frac{${p}}{2}\right)^2 - q = 0$`, R`$q = ${p * p / 4}$`], { etikett: '$q =$' }); },
      function () { var r = nz(-6, 6), s = nz(-6, 6); while (r === s) s = nz(-6, 6);
        return F(R`En andragradsekvation $x^2 + px + q = 0$ har lösningarna $x_1 = ${r}$ och $x_2 = ${s}$. Bestäm $p$ och $q$.`, [['$p =$', -(r + s)], ['$q =$', r * s]], 'Fyll i p och q.', [R`Ekvationen kan skrivas $(x - x_1)(x - x_2) = 0$.`], [R`$(x ${sgn(-r)} ${Math.abs(r)})(x ${sgn(-s)} ${Math.abs(s)}) = ${kv(1, -(r + s), r * s)}$`, R`$p = ${-(r + s)}$, $q = ${r * s}$`]); },
      function () { var v = pick([10, 15, 20, 25, 30]), t = v / 5;
        return N(R`En boll skjuts rakt upp. Höjden är $h(t) = ${v}t - 5t^2$ meter efter $t$ sekunder. Efter hur många sekunder landar bollen?`, t, ['Bollen landar när h(t) = 0.', 'Bryt ut t.'], [R`$t(${v} - 5t) = 0$`, R`$t = 0$ (start) eller $t = ${t}$`], { efter: 's' }); }
    ]
  });

  /* ===== Ekvationssystem ===== */
  function sys(a, b, c, d, e, f) { return R`$\begin{cases} ${lin2(a, b)} = ${c} \\ ${lin2(d, e)} = ${f} \end{cases}$`; }
  function lin2(a, b) { return (a === 0 ? '' : koef(a, 'x')) + (b === 0 ? '' : (a === 0 ? koef(b, 'y') : ' ' + sgn(b) + ' ' + koef(Math.abs(b), 'y'))); }
  Plugga.nivaer('ma2/algebra/ekvationssystem', {
    E: [
      function () { var x = rnd(-5, 6), y = rnd(-5, 6), k1 = nz(-3, 3), k2 = nz(-3, 3); while (k1 === k2) k2 = nz(-3, 3);
        var m1 = y - k1 * x, m2 = y - k2 * x;
        return F(R`Lös ekvationssystemet $\begin{cases} y = ${lin(k1, m1)} \\ y = ${lin(k2, m2)} \end{cases}$`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Båda uttrycken är lika med y. Sätt dem lika med varandra.'], [R`$${lin(k1, m1)} = ${lin(k2, m2)}$`, R`$x = ${x}$`, R`$y = ${y}$`]); },
      function () { var x = rnd(-6, 9), y = rnd(-6, 9);
        return F(R`Lös ekvationssystemet ${sys(1, 1, x + y, 1, -1, x - y)}`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Addera ekvationerna, då försvinner y.'], [R`$2x = ${2 * x}$, $x = ${x}$`, R`$y = ${x + y} - ${par(x)} = ${y}$`]); },
      function () { var x = rnd(-6, 9), y = rnd(-6, 9), a = rnd(2, 4), b = nz(-3, 3);
        return F(R`Lös ekvationssystemet $\begin{cases} y = ${y} \\ ${lin2(a, b)} = ${a * x + b * y} \end{cases}$`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Sätt in y i den andra ekvationen.'], [R`$${a}x ${sgn(b * y)} ${Math.abs(b * y)} = ${a * x + b * y}$`, R`$x = ${x}$`]); },
      function () { var k = nz(-3, 3), m1 = rnd(-5, 5), m2 = m1 + nz(-4, 4);
        return M(R`Hur många lösningar har ekvationssystemet $\begin{cases} y = ${lin(k, m1)} \\ y = ${lin(k, m2)} \end{cases}$?`, ['Ingen', 'Exakt en', 'Oändligt många'], 0, ['Jämför lutningarna och m-värdena.'], ['Linjerna har samma lutning men olika m. De är parallella och skär aldrig varandra.'], true); }
    ],
    C: [
      function () { var x = nz(-5, 6), y = nz(-5, 6), a = nz(-4, 4), b = nz(-4, 4), d = nz(-4, 4), e = nz(-4, 4); while (a * e - b * d === 0) e = nz(-4, 4);
        return F(R`Lös ekvationssystemet ${sys(a, b, a * x + b * y, d, e, d * x + e * y)}`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Använd additionsmetoden eller substitution.'], [R`Lösning: $x = ${x}$, $y = ${y}$`, R`Kontroll: $${a} \cdot ${par(x)} ${sgn(b)} ${Math.abs(b)} \cdot ${par(y)} = ${a * x + b * y}$`]); },
      function () { var pv = rnd(8, 15) * 10, pb = rnd(4, 7) * 10, v = rnd(2, 8), b = rnd(2, 8);
        return F(R`En familj köper $${v + b}$ biljetter för totalt $${v * pv + b * pb}$ kr. En vuxenbiljett kostar $${pv}$ kr och en barnbiljett $${pb}$ kr. Hur många av varje sort köpte de?`, [['vuxna', v], ['barn', b]], 'Fyll i antalen.', ['Kalla antalen x och y och skriv två ekvationer.'], [R`$x + y = ${v + b}$ och $${pv}x + ${pb}y = ${v * pv + b * pb}$`, R`$x = ${v}$, $y = ${b}$`]); },
      function () { var y = nz(-5, 6), k = nz(-3, 4), m = rnd(-5, 5), x = k * y + m, a = nz(-3, 3), b = nz(-4, 4);
        while (a * k + b === 0) b = nz(-4, 4);
        return F(R`Lös ekvationssystemet $\begin{cases} x = ${koef(k, 'y')}${m === 0 ? '' : ' ' + sgn(m) + ' ' + Math.abs(m)} \\ ${lin2(a, b)} = ${a * x + b * y} \end{cases}$`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Substitutionsmetoden: ersätt x i den andra ekvationen.'], [R`$${a}(${koef(k, 'y')}${m === 0 ? '' : ' ' + sgn(m) + ' ' + Math.abs(m)}) ${sgn(b)} ${koef(Math.abs(b), 'y')} = ${a * x + b * y}$`, R`$y = ${y}$, $x = ${x}$`]); },
      function () { var x = nz(-4, 5), y = nz(-4, 5), a = rnd(2, 3), b = rnd(2, 5), d = rnd(2, 5), e = rnd(2, 3);
        return F(R`Lös ekvationssystemet ${sys(a, b, a * x + b * y, d, -e, d * x - e * y)}`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Multiplicera ekvationerna så att y-termerna tar ut varandra.'], [R`Multiplicera första med $${e}$ och andra med $${b}$, och addera.`, R`$${a * e + b * d}x = ${(a * e + b * d) * x}$, $x = ${x}$`, R`$y = ${y}$`]); }
    ],
    A: [
      function () { var a = nz(-4, 4), b = nz(-4, 4), k = pick([2, 3, -2]);
        return N(R`För vilket värde på $c$ saknar ekvationssystemet $\begin{cases} ${lin2(a, b)} = 1 \\ ${koef(k * a, 'x')} + cy = 5 \end{cases}$ lösning?`, k * b, ['Systemet saknar lösning när linjerna är parallella men inte sammanfaller.', R`Andra ekvationens vänsterled ska vara en multipel av den första.`], [R`$${k}$ gånger första vänsterledet: $${lin2(k * a, k * b)}$`, R`Alltså $c = ${k * b}$. Högerleden blir $${k}$ och $5$, olika, så ingen lösning.`], { etikett: '$c =$' }); },
      function () { var t = rnd(3, 9), f = rnd(2, 8), tot = t * 10 + f * 5;
        return F(R`I en spargris finns $${t + f}$ mynt, bara tior och femmor. Värdet är $${tot}$ kr. Hur många av varje?`, [['tior', t], ['femmor', f]], 'Fyll i antalen.', ['Två obekanta, två samband: antal och värde.'], [R`$x + y = ${t + f}$, $10x + 5y = ${tot}$`, R`$5x = ${tot - 5 * (t + f)}$, $x = ${t}$, $y = ${f}$`]); },
      function () { var x = 2 * nz(-4, 4), y = 3 * nz(-3, 3);
        return F(R`Lös ekvationssystemet $\begin{cases} \dfrac{x}{2} + \dfrac{y}{3} = ${x / 2 + y / 3} \\ x - y = ${x - y} \end{cases}$`, [['$x =$', x], ['$y =$', y]], 'Fyll i x och y.', ['Multiplicera första ekvationen med 6 så att bråken försvinner.'], [R`$3x + 2y = ${3 * x + 2 * y}$`, R`$x = y ${sgn(x - y)} ${Math.abs(x - y)}$ insatt ger $5y = ${5 * y}$`, R`$y = ${y}$, $x = ${x}$`]); },
      function () { var e = rnd(8, 14), d = rnd(25, 35);
        return F(R`Ella och hennes pappa är tillsammans $${e + d + e}$ år. Pappan är $${d}$ år äldre än Ella. Hur gamla är de?`, [['Ella', e], ['pappan', e + d]], 'Fyll i åldrarna.', ['Kalla åldrarna x och y.'], [R`$x + y = ${2 * e + d}$ och $y = x + ${d}$`, R`$2x + ${d} = ${2 * e + d}$, $x = ${e}$, $y = ${e + d}$`]); }
    ]
  });

  /* ===== Rotekvationer ===== */
  Plugga.nivaer('ma2/algebra/rotekvationer', {
    E: [
      function () { var a = nz(-9, 9), b = rnd(2, 9);
        return N(R`Lös ekvationen $\sqrt{x ${sgn(a)} ${Math.abs(a)}} = ${b}$.`, b * b - a, ['Kvadrera båda sidor.'], [R`$x ${sgn(a)} ${Math.abs(a)} = ${b * b}$`, R`$x = ${b * b - a}$`], { etikett: '$x =$' }); },
      function () { var b = rnd(2, 12);
        return N(R`Lös ekvationen $\sqrt{x} = ${b}$.`, b * b, ['Kvadrera båda sidor.'], [R`$x = ${b}^2 = ${b * b}$`], { etikett: '$x =$' }); },
      function () { var a = pick([2, 3, 5, 6]), x = a * pick([1, 4, 9, 16]), b = Math.sqrt(a * x);
        return N(R`Lös ekvationen $\sqrt{${a}x} = ${b}$.`, x, ['Kvadrera båda sidor och dela sedan.'], [R`$${a}x = ${b * b}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var k = rnd(2, 4), s = rnd(2, 6);
        return N(R`Lös ekvationen $${k}\sqrt{x} = ${k * s}$.`, s * s, ['Dela med ' + k + ' först, kvadrera sedan.'], [R`$\sqrt{x} = ${s}$`, R`$x = ${s * s}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var x = rnd(3, 10), b = rnd(1, x - 1), a = (x - b) * (x - b) - x;
        return N(R`Lös ekvationen $\sqrt{x ${sgn(a)} ${Math.abs(a)}} = x - ${b}$.`, x, ['Kvadrera båda sidor och lös andragradsekvationen.', 'Pröva lösningarna i ursprungsekvationen.'], [R`$x ${sgn(a)} ${Math.abs(a)} = x^2 - ${2 * b}x + ${b * b}$`, R`Lös och pröva: bara $x = ${x}$ stämmer (den andra roten ger negativt högerled).`], { etikett: '$x =$' }); },
      function () { var x = rnd(1, 9), a = rnd(2, 5), c = rnd(1, a - 1), b = rnd(-3, 5), d = (a - c) * x + b;
        return N(R`Lös ekvationen $\sqrt{${lin(a, b)}} = \sqrt{${lin(c, d)}}$.`, x, ['Kvadrera båda sidor, då försvinner rötterna.', 'Pröva svaret.'], [R`$${lin(a, b)} = ${lin(c, d)}$`, a - c === 1 ? R`$x = ${x}$` : R`$${koef(a - c, 'x')} = ${d - b}$, $x = ${x}$`, R`Pröva: $\sqrt{${a * x + b}}$ på båda sidor. Stämmer.`], { etikett: '$x =$' }); },
      function () { var x = rnd(2, 9), a = rnd(1, 20), b = Math.sqrt(x * x + a); while (b !== Math.round(b)) { a++; b = Math.sqrt(x * x + a); }
        return N(R`Lös ekvationen $\sqrt{x^2 + ${a}} = ${b}$ för $x > 0$.`, x, ['Kvadrera båda sidor.'], [R`$x^2 + ${a} = ${b * b}$`, R`$x^2 = ${b * b - a}$, $x = ${x}$ (positiva roten)`], { etikett: '$x =$' }); },
      function () { var b = rnd(2, 5), c = rnd(1, 4);
        return M(R`Kvadrering av $\sqrt{x} = -${b}$ ger $x = ${b * b}$. Är $x = ${b * b}$ en lösning?`, JN, 1, ['Pröva i ursprungsekvationen.', 'Kan en kvadratrot vara negativ?'], [R`$\sqrt{${b * b}} = ${b} \neq -${b}$`, 'Det är en falsk rot. Ekvationen saknar lösning.'], true); }
    ],
    A: [
      function () { var t = rnd(2, 6), c = t * t - t;
        return N(R`Lös ekvationen $x - \sqrt{x} = ${c}$.`, t * t, [R`Sätt $t = \sqrt{x}$, då är $x = t^2$.`, 'Lös andragradsekvationen i t och kom ihåg att t ≥ 0.'], [R`$t^2 - t - ${c} = 0$`, R`$t = ${t}$ (den negativa roten förkastas)`, R`$x = t^2 = ${t * t}$`], { etikett: '$x =$' }); },
      function () { var x = rnd(4, 12), b = rnd(1, x - 2), a = (x - b) * (x - b) - x;
        return N(R`Lös ekvationen $\sqrt{x ${sgn(a)} ${Math.abs(a)}} + ${b} = x$.`, x, ['Isolera roten först.', 'Kvadrera och pröva båda lösningarna.'], [R`$\sqrt{x ${sgn(a)} ${Math.abs(a)}} = x - ${b}$`, R`$x ${sgn(a)} ${Math.abs(a)} = x^2 - ${2 * b}x + ${b * b}$`, R`Pröva: bara $x = ${x}$ fungerar.`], { etikett: '$x =$' }); },
      function () { var a = rnd(1, 9), typ = pick([0, 1]);
        return M(R`Hur många lösningar har $\sqrt{x + ${a}} = ${typ === 0 ? '-' : ''}${a}$?`, ['Ingen', 'En', 'Två'], typ === 0 ? 0 : 1, ['En kvadratrot är alltid noll eller positiv.'], typ === 0 ? [R`Vänsterledet är $\ge 0$ och högerledet negativt. Ingen lösning.`] : [R`$x + ${a} = ${a * a}$ ger $x = ${a * a - a}$, och prövning stämmer. En lösning.`], true); },
      function () { var x = rnd(2, 8), a = x * x + 1;
        return N(R`Lös ekvationen $\sqrt{2x + ${a}} = x + 1$.`, x, ['Kvadrera båda sidor.', 'Pröva lösningarna.'], [R`$2x + ${a} = x^2 + 2x + 1$`, R`$x^2 = ${x * x}$, $x = \pm ${x}$`, R`Pröva: $x = -${x}$ ger högerledet $${1 - x} < 0$, en falsk rot. Svar: $x = ${x}$.`], { etikett: '$x =$' }); }
    ]
  });

  /* ===== Logaritmer (lg) ===== */
  Plugga.nivaer('ma2/logaritmer/lg', {
    E: [
      function () { var n = rnd(1, 7);
        return N(R`Beräkna $\lg ${Math.pow(10, n)}$ utan räknare.`, n, [R`$\lg x$ är det tal man upphöjer $10$ till för att få $x$.`], [R`$10^${n} = ${Math.pow(10, n)}$, så $\lg ${Math.pow(10, n)} = ${n}$`]); },
      function () { var n = rnd(1, 4);
        return N(R`Beräkna $\lg ${num(Math.pow(10, -n))}$ utan räknare.`, -n, ['Skriv talet som en tiopotens.'], [R`$${num(Math.pow(10, -n))} = 10^{-${n}}$, så logaritmen är $-${n}$`]); },
      function () { var a = pick([1, 10, 100]);
        return N(R`Beräkna $\lg ${a} + \lg 1$.`, lg(a), [R`$10^0 = 1$.`], [R`$\lg ${a} = ${Math.round(lg(a))}$ och $\lg 1 = 0$`, R`Summa: $${Math.round(lg(a))}$`]); },
      function () { var n = rnd(2, 6);
        return N(R`Lös ekvationen $\lg x = ${n}$.`, Math.pow(10, n), [R`$\lg x = n$ betyder $x = 10^n$.`], [R`$x = 10^${n} = ${Math.pow(10, n)}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var p = pick([[2, 50], [4, 25], [5, 20], [20, 50], [25, 40], [2, 500]]);
        return N(R`Beräkna $\lg ${p[0]} + \lg ${p[1]}$ exakt.`, Math.round(lg(p[0] * p[1])), [R`$\lg a + \lg b = \lg(ab)$`], [R`$\lg(${p[0]} \cdot ${p[1]}) = \lg ${p[0] * p[1]} = ${Math.round(lg(p[0] * p[1]))}$`]); },
      function () { var p = pick([[200, 2], [5000, 5], [300, 3], [70, 7], [8000, 8]]);
        return N(R`Beräkna $\lg ${p[0]} - \lg ${p[1]}$ exakt.`, Math.round(lg(p[0] / p[1])), [R`$\lg a - \lg b = \lg\frac{a}{b}$`], [R`$\lg\frac{${p[0]}}{${p[1]}} = \lg ${p[0] / p[1]} = ${Math.round(lg(p[0] / p[1]))}$`]); },
      function () { var n = rnd(2, 5);
        return N(R`Det gäller att $\lg 2 \approx 0{,}301$. Beräkna $\lg ${Math.pow(2, n)}$ med hjälp av det. Svara med tre decimaler.`, H.round(0.301 * n, 3), [R`$\lg a^n = n \lg a$`], [R`$\lg ${Math.pow(2, n)} = \lg 2^${n} = ${n} \cdot 0{,}301 = ${num(H.round(0.301 * n, 3))}$`], { tol: 0.0021, format: 'Svara med tre decimaler.' }); },
      function () { var n = rnd(1, 3);
        return N(R`Lös ekvationen $\lg x = -${n}$.`, Math.pow(10, -n), [R`$x = 10^{-${n}}$`], [R`$x = 10^{-${n}} = ${num(Math.pow(10, -n))}$`], { etikett: '$x =$', format: TAL }); }
    ],
    A: [
      function () { var p = pick([[2, 1, 5], [5, 1, 2], [4, 2, 25], [20, 2, 5], [25, 2, 4]]);
        return N(R`Lös ekvationen $\lg x + \lg ${p[0]} = ${p[1]}$.`, p[2], [R`Skriv vänsterledet som en logaritm.`], [R`$\lg(${p[0]}x) = ${p[1]}$`, R`$${p[0]}x = ${Math.pow(10, p[1])}$, $x = ${p[2]}$`], { etikett: '$x =$' }); },
      function () { var n = rnd(1, 3);
        return N(R`Lös ekvationen $\lg(x^2) = ${2 * n}$ för $x > 0$.`, Math.pow(10, n), [R`$\lg(x^2) = 2\lg x$`], [R`$2 \lg x = ${2 * n}$`, R`$\lg x = ${n}$, $x = ${Math.pow(10, n)}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(11, 99) / 10, n = rnd(3, 9), ph = -lg(a * Math.pow(10, -n));
        return N(R`pH-värdet är $\text{pH} = -\lg[\text{H}^+]$. Beräkna pH om $[\text{H}^+] = ${num(a)} \cdot 10^{-${n}}$ mol/dm³. Avrunda till en decimal.`, H.round(ph, 1), ['Använd lg-knappen på räknaren.'], [R`$-\lg(${num(a)} \cdot 10^{-${n}}) = -(\lg ${num(a)} - ${n}) \approx ${num(H.round(ph, 2))}$`], { tol: 0.051, format: EN_DEC }); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), c = a * b;
        return M(R`Vilket är störst: $\lg ${a} + \lg ${b}$ eller $\lg ${a + b}$?`, [R`$\lg ${a} + \lg ${b}$`, R`$\lg ${a + b}$`, 'De är lika'], c > a + b ? 0 : c < a + b ? 1 : 2, [R`Skriv summan som en logaritm: $\lg a + \lg b = \lg(ab)$.`, 'lg är växande.'], [R`$\lg ${a} + \lg ${b} = \lg ${c}$`, R`Jämför $${c}$ och $${a + b}$.`], true); }
    ]
  });

  /* ===== Exponentialekvationer ===== */
  Plugga.nivaer('ma2/logaritmer/exponentialekvationer', {
    E: [
      function () { var c = pick([2, 3, 5, 7, 20, 50, 300]);
        return N(R`Lös ekvationen $10^x = ${c}$. Avrunda till två decimaler.`, H.round(lg(c), 2), [R`$x = \lg ${c}$`], [R`$x = \lg ${c} \approx ${num(H.round(lg(c), 2))}$`], { etikett: R`$x \approx$`, tol: 0.006, format: TVA_DEC }); },
      function () { var a = pick([2, 3, 5]), n = rnd(2, a === 2 ? 8 : 4);
        return N(R`Lös ekvationen $${a}^x = ${Math.pow(a, n)}$.`, n, ['Skriv högerledet som en potens av ' + a + '.'], [R`$${Math.pow(a, n)} = ${a}^${n}$, så $x = ${n}$`], { etikett: '$x =$' }); },
      function () { var n = rnd(1, 4);
        return N(R`Lös ekvationen $10^x = ${num(Math.pow(10, -n))}$.`, -n, ['Skriv högerledet som en tiopotens.'], [R`$${num(Math.pow(10, -n))} = 10^{-${n}}$, $x = -${n}$`], { etikett: '$x =$' }); },
      function () { var k = rnd(2, 9), n = rnd(1, 4);
        return N(R`Lös ekvationen $${k} \cdot 10^x = ${k * Math.pow(10, n)}$.`, n, ['Dela båda sidor med ' + k + ' först.'], [R`$10^x = ${Math.pow(10, n)}$`, R`$x = ${n}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var a = pick([2, 3, 1.5, 1.2]), b = pick([10, 20, 50, 100]), x = lg(b) / lg(a);
        return N(R`Lös ekvationen $${num(a)}^x = ${b}$. Avrunda till två decimaler.`, H.round(x, 2), ['Logaritmera båda sidor.', R`$\lg a^x = x \lg a$`], [R`$x \lg ${num(a)} = \lg ${b}$`, R`$x = \frac{\lg ${b}}{\lg ${num(a)}} \approx ${num(H.round(x, 2))}$`], { etikett: R`$x \approx$`, tol: 0.006, format: TVA_DEC }); },
      function () { var p = pick([3, 4, 5, 6, 8]), k = pick([1.5, 2, 3]), x = lg(k) / lg(1 + p / 100);
        return N(R`Ett belopp växer med $${p}\,\%$ per år. Efter hur många år har det blivit $${num(k)}$ gånger så stort? Avrunda till en decimal.`, H.round(x, 1), [R`Lös $${num(1 + p / 100)}^x = ${num(k)}$.`], [R`$x = \frac{\lg ${num(k)}}{\lg ${num(1 + p / 100)}} \approx ${num(H.round(x, 1))}$ år`], { efter: 'år', tol: 0.06, format: EN_DEC }); },
      function () { var k = rnd(2, 9), n = rnd(2, 6);
        return N(R`Lös ekvationen $${k} \cdot 2^x = ${k * Math.pow(2, n)}$.`, n, ['Dela båda sidor med ' + k + '.'], [R`$2^x = ${Math.pow(2, n)}$`, R`$x = ${n}$`], { etikett: '$x =$' }); },
      function () { var T = pick([5, 8, 12, 30]), r = pick([0.2, 0.1, 0.3]), t = T * lg(r) / lg(0.5);
        return N(R`Ett ämne har halveringstiden $${T}$ år. Efter hur lång tid återstår $${num(r * 100)}\,\%$? Avrunda till en decimal.`, H.round(t, 1), [R`Lös $0{,}5^{t/${T}} = ${num(r)}$.`], [R`$\frac{t}{${T}} = \frac{\lg ${num(r)}}{\lg 0{,}5}$`, R`$t \approx ${num(H.round(t, 1))}$ år`], { efter: 'år', tol: 0.06, format: EN_DEC }); }
    ],
    A: [
      function () { var n = rnd(1, 6);
        return N(R`Lös ekvationen $2^{x+1} = 2^x + ${Math.pow(2, n)}$.`, n, [R`$2^{x+1} = 2 \cdot 2^x$`], [R`$2 \cdot 2^x - 2^x = ${Math.pow(2, n)}$`, R`$2^x = ${Math.pow(2, n)}$, $x = ${n}$`], { etikett: '$x =$' }); },
      function () { var n = rnd(1, 3);
        return N(R`Lös ekvationen $10^{2x} = ${Math.pow(10, n)} \cdot 10^x$.`, n, [R`Dela båda sidor med $10^x$.`], [R`$10^{2x - x} = 10^${n}$`, R`$x = ${n}$`], { etikett: '$x =$' }); },
      function () { var A = rnd(5, 10) * 1000, B = A * pick([2, 3]), pa = pick([8, 10, 12]), pb = pick([2, 3, 4]);
        var x = lg(B / A) / lg((1 + pa / 100) / (1 + pb / 100));
        return N(R`Konto A har $${A}$ kr och växer $${pa}\,\%$ per år. Konto B har $${B}$ kr och växer $${pb}\,\%$ per år. Efter hur många år är de lika stora? Avrunda till en decimal.`, H.round(x, 1), [R`Lös $${A} \cdot ${num(1 + pa / 100)}^x = ${B} \cdot ${num(1 + pb / 100)}^x$.`, 'Samla potenserna på ena sidan.'], [R`$\left(\frac{${num(1 + pa / 100)}}{${num(1 + pb / 100)}}\right)^x = ${B / A}$`, R`$x = \frac{\lg ${B / A}}{\lg(${num(1 + pa / 100)} / ${num(1 + pb / 100)})} \approx ${num(H.round(x, 1))}$`], { efter: 'år', tol: 0.06, format: EN_DEC }); },
      function () { var n = rnd(1, 3), b = pick([3, 2]);
        return N(R`Lös ekvationen $${b * b}^x = ${Math.pow(b, 2 * n + 2)} / ${b * b}$.`, n, [R`Skriv allt som potenser av $${b}$.`], [R`$${b}^{2x} = ${b}^{${2 * n + 2}} / ${b}^2 = ${b}^{${2 * n}}$`, R`$2x = ${2 * n}$, $x = ${n}$`], { etikett: '$x =$' }); }
    ]
  });

  /* ===== Andragradsfunktioner: extrempunkt ===== */
  Plugga.nivaer('ma2/andragradsfunktioner/extrempunkt', {
    E: [
      function () { var a = pick([1, 2, -1, -2, 3]), h = nz(-5, 5), k = rnd(-6, 6);
        return F(R`Bestäm extrempunkten till $f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}(x ${sgn(-h)} ${Math.abs(h)})^2 ${k === 0 ? '' : sgn(k) + ' ' + Math.abs(k)}$.`, [['$x =$', h], ['$y =$', k]], 'Fyll i extrempunktens koordinater.', ['Kvadraten är minst (noll) när parentesen är noll.'], [R`Parentesen är noll när $x = ${h}$.`, R`Då är $f(${h}) = ${k}$.`]); },
      function () { var a = nz(-3, 3), b = rnd(-6, 6), c = rnd(-5, 5);
        return M(R`Har $f(x) = ${kv(a, b, c)}$ en maximi- eller minimipunkt?`, ['Maximipunkt', 'Minimipunkt'], a < 0 ? 0 : 1, [R`Titta på tecknet framför $x^2$.`], [R`Koefficienten framför $x^2$ är ${a < 0 ? 'negativ: parabeln är "ledsen" och har en maximipunkt' : 'positiv: parabeln är "glad" och har en minimipunkt'}.`], true); },
      function () { var b = 2 * nz(-6, 6), c = rnd(-9, 9);
        return N(R`Bestäm symmetrilinjen $x = ?$ för $f(x) = ${kv(1, b, c)}$.`, -b / 2, [R`Symmetrilinjen för $x^2 + px + q$ är $x = -\frac{p}{2}$.`], [R`$x = -\frac{${b}}{2} = ${-b / 2}$`], { etikett: '$x =$' }); },
      function () { var c = rnd(1, 20);
        return N(R`Vilket är det största värdet för $f(x) = ${c} - x^2$?`, c, [R`$x^2 \ge 0$. När är $-x^2$ störst?`], [R`Störst när $x = 0$: $f(0) = ${c}$`]); }
    ],
    C: [
      function () { var a = pick([1, -1, 2, -2]), h = nz(-4, 4), k = rnd(-6, 6), b = -2 * a * h, c = a * h * h + k;
        return F(R`Bestäm extrempunkten till $f(x) = ${kv(a, b, c)}$.`, [['$x =$', h], ['$y =$', k]], 'Fyll i extrempunktens koordinater.', [R`x-koordinaten: $x = -\frac{b}{2a}$.`, 'Sätt in x i funktionen för att få y.'], [R`$x = -\frac{${b}}{2 \cdot ${par(a)}} = ${h}$`, R`$f(${h}) = ${k}$`]); },
      function () { var r = nz(-6, 6), s = nz(-6, 6); while (r === s || (r + s) % 2) s = nz(-6, 6);
        return N(R`En parabel skär $x$-axeln i $x = ${r}$ och $x = ${s}$. Vilken är symmetrilinjen?`, (r + s) / 2, ['Symmetrilinjen ligger mitt emellan nollställena.'], [R`$x = \frac{${r} + ${par(s)}}{2} = ${(r + s) / 2}$`], { etikett: '$x =$' }); },
      function () { var L = rnd(6, 30) * 4;
        return N(R`Du har $${L}$ m staket och ska hägna in en rektangulär hage. Vilken är den största area hagen kan få?`, L * L / 16, [R`Bredden $x$ ger längden $${L / 2} - x$.`, R`Arean $A(x) = x(${L / 2} - x)$. Var ligger maximum?`], [R`Maximum mitt emellan nollställena $0$ och $${L / 2}$: $x = ${L / 4}$`, R`$A = ${L / 4} \cdot ${L / 4} = ${L * L / 16}\ \text{m}^2$`], { efter: R`$\text{m}^2$` }); },
      function () { var h = nz(-4, 4), k = nz(-5, 5);
        var alt = [[h, k], [-h, k], [h, -k], [k, h]].map(function (p) { return R`$y = (x ${sgn(-p[0])} ${Math.abs(p[0])})^2 ${sgn(p[1])} ${Math.abs(p[1])}$`; });
        if (Math.abs(h) === Math.abs(k)) alt[3] = R`$y = (x ${sgn(-h)} ${Math.abs(h)})^2 ${sgn(k)} ${Math.abs(k) + 1}$`;
        return M(R`Vilken parabel har sin minimipunkt i $(${h}, ${k})$?`, alt, 0, [R`$y = (x - a)^2 + b$ har minimipunkten $(a, b)$.`], [R`$(x ${sgn(-h)} ${Math.abs(h)})^2$ är noll när $x = ${h}$, och då är $y = ${k}$.`]); }
    ],
    A: [
      function () { var v = pick([10, 12, 15, 20]), h0 = pick([1, 1.5, 2]), t = v / 10, max = h0 + v * t - 5 * t * t;
        return N(R`En boll kastas uppåt. Höjden är $h(t) = ${num(h0)} + ${v}t - 5t^2$ meter. Hur högt når bollen som mest? Avrunda till en decimal.`, H.round(max, 1), [R`Maximum vid $t = -\frac{b}{2a}$.`], [R`$t = \frac{${v}}{10} = ${num(t)}$ s`, R`$h(${num(t)}) = ${num(H.round(max, 2))}$ m`], { efter: 'm', tol: 0.06, format: EN_DEC }); },
      function () { var b = 2 * nz(-6, 6);
        return N(R`För vilket värde på $c$ har $f(x) = ${kv(1, b, 0)} + c$ minsta värdet $0$?`, b * b / 4, ['Bestäm x-koordinaten för minimipunkten först.'], [R`$x = ${-b / 2}$`, R`$f(${-b / 2}) = ${-b * b / 4} + c = 0$`, R`$c = ${b * b / 4}$`], { etikett: '$c =$' }); },
      function () { var a = pick([2, 4, 5]), p0 = rnd(4, 10) * 10;
        var x = p0 / (2 * a), v = a * x * x;
        return N(R`Vinsten $V$ (kr) när $x$ varor säljs är $V(x) = ${p0}x - ${a}x^2$. Hur stor är den största möjliga vinsten?`, v, ['Hitta x där maximum finns.'], [R`$x = \frac{${p0}}{2 \cdot ${a}} = ${num(x)}$`, R`$V(${num(x)}) = ${num(p0 * x)} - ${num(a * x * x)} = ${num(v)}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var r = nz(-5, 5), s = nz(-5, 5); while (r === s || (r + s) % 2) s = nz(-5, 5);
        var h = (r + s) / 2, k = (h - r) * (h - s);
        return N(R`Bestäm det minsta värdet av $f(x) = (x ${sgn(-r)} ${Math.abs(r)})(x ${sgn(-s)} ${Math.abs(s)})$.`, k, ['Nollställena ger symmetrilinjen.', 'Minimum ligger på symmetrilinjen.'], [R`Symmetrilinje: $x = \frac{${r} + ${par(s)}}{2} = ${h}$`, R`$f(${h}) = (${h - r})(${h - s}) = ${k}$`]); }
    ]
  });

  /* ===== Randvinkelsatsen ===== */
  var GR = { efter: R`$^\circ$` };
  Plugga.nivaer('ma2/geometri/randvinkelsatsen', {
    E: [
      function () { var v = rnd(15, 85);
        return N(R`En randvinkel är $${v}^\circ$. Hur stor är medelpunktsvinkeln på samma båge?`, 2 * v, ['Randvinkelsatsen: medelpunktsvinkeln är dubbelt så stor.'], [R`$2 \cdot ${v}^\circ = ${2 * v}^\circ$`], GR); },
      function () { var v = 2 * rnd(15, 85);
        return N(R`En medelpunktsvinkel är $${v}^\circ$. Hur stor är en randvinkel på samma båge?`, v / 2, ['Randvinkeln är hälften av medelpunktsvinkeln.'], [R`$${v}^\circ / 2 = ${v / 2}^\circ$`], GR); },
      function () { var a = rnd(20, 70);
        return N(R`Triangeln $ABC$ är inskriven i en cirkel där $AB$ är en diameter. Vinkeln vid $A$ är $${a}^\circ$. Hur stor är vinkeln vid $B$?`, 90 - a, ['Vinkeln vid C står på en diameter.', 'Vinkelsumman i en triangel är 180°.'], [R`Vinkeln vid $C$ är $90^\circ$ (randvinkel på halvcirkel).`, R`$180^\circ - 90^\circ - ${a}^\circ = ${90 - a}^\circ$`], GR); },
      function () { var v = rnd(20, 80);
        return N(R`Två randvinklar står på samma båge. Den ena är $${v}^\circ$. Hur stor är den andra?`, v, ['Randvinklar på samma båge är lika stora.'], [R`Den andra är också $${v}^\circ$.`], GR); }
    ],
    C: [
      function () { var a = rnd(60, 120);
        return N(R`En fyrhörning $ABCD$ är inskriven i en cirkel. Vinkeln $A$ är $${a}^\circ$. Hur stor är vinkeln $C$ mitt emot?`, 180 - a, ['Motstående vinklar i en inskriven fyrhörning är tillsammans 180°.'], [R`$180^\circ - ${a}^\circ = ${180 - a}^\circ$`], GR); },
      function () { var v = 2 * rnd(20, 70);
        return N(R`$O$ är medelpunkt i en cirkel och $A$, $B$ ligger på cirkeln. Vinkeln $AOB$ är $${v}^\circ$. Hur stor är vinkeln $OAB$?`, (180 - v) / 2, ['OA och OB är båda radier. Vad betyder det för triangeln?'], [R`Triangeln $OAB$ är likbent.`, R`$\frac{180^\circ - ${v}^\circ}{2} = ${(180 - v) / 2}^\circ$`], GR); },
      function () { var b = 2 * rnd(30, 150);
        return N(R`En båge är $${b}^\circ$ (medelpunktsvinkeln). Hur stor är randvinkeln som står på bågen?`, b / 2, ['Randvinkeln är halva medelpunktsvinkeln.'], [R`$${b}^\circ / 2 = ${b / 2}^\circ$`], GR); },
      function () { var p = pick([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        return N(R`Triangeln $ABC$ är inskriven i en cirkel med diametern $AB = ${p[2]}$ cm. $AC = ${p[0]}$ cm. Hur lång är $BC$?`, p[1], ['Vilken vinkel är rät?', 'Använd Pythagoras sats.'], [R`Vinkeln vid $C$ är rät (randvinkel på halvcirkel).`, R`$BC = \sqrt{${p[2]}^2 - ${p[0]}^2} = ${p[1]}$ cm`], { efter: 'cm' }); }
    ],
    A: [
      function () { var r = rnd(20, 80);
        return N(R`$A$, $B$ och $C$ ligger på en cirkel med medelpunkten $O$. Randvinkeln $ACB$ är $${r}^\circ$ och $C$ ligger på den stora bågen. Hur stor är randvinkeln $ADB$ om $D$ ligger på den lilla bågen mellan $A$ och $B$?`, 180 - r, ['ACBD är en inskriven fyrhörning.'], [R`$C$ och $D$ är motstående hörn i en inskriven fyrhörning.`, R`$180^\circ - ${r}^\circ = ${180 - r}^\circ$`], GR); },
      function () { var k = pick([[1, 2], [1, 3], [2, 3], [1, 5], [2, 7], [4, 5]]), a = 90 * k[0] / (k[0] + k[1]);
        return N(R`$AB$ är en diameter och $C$ ligger på cirkeln. Vinklarna vid $A$ och $B$ förhåller sig som $${k[0]}:${k[1]}$. Hur stor är vinkeln vid $A$?`, a, ['Vinkeln vid C är rät.', R`Vinklarna vid A och B är tillsammans $90^\circ$.`], [R`$${k[0]}t + ${k[1]}t = 90^\circ$, $t = ${num(90 / (k[0] + k[1]))}^\circ$`, R`Vinkel $A = ${num(a)}^\circ$`], { efter: R`$^\circ$`, format: TAL }); },
      function () { var x = rnd(20, 40), a = rnd(2, 3), b = rnd(10, 30), c = 180 - (a * x + b);
        return N(R`I en inskriven fyrhörning är två motstående vinklar $(${a}x + ${b})^\circ$ och $${c}^\circ$. Bestäm $x$.`, x, ['Motstående vinklar summerar till 180°.'], [R`$${a}x + ${b} + ${c} = 180$`, R`$${a}x = ${a * x}$, $x = ${x}$`], { etikett: '$x =$' }); },
      function () { return M('Kan en randvinkel vara större än 90°?', JN, 0, ['Tänk på en randvinkel som står på den stora bågen.'], ['Ja. Står randvinkeln på en båge större än en halvcirkel blir den större än 90°.'], true); }
    ]
  });

  /* ===== Avstånd och mittpunkt ===== */
  var TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
  Plugga.nivaer('ma2/geometri/avstand', {
    E: [
      function () { var x1 = rnd(-8, 3), x2 = x1 + rnd(2, 10), y = rnd(-5, 5);
        return N(R`Punkterna $(${x1}, ${y})$ och $(${x2}, ${y})$ ligger på samma vågräta linje. Hur långt är det mellan dem?`, x2 - x1, ['Punkterna har samma y. Avståndet är skillnaden i x.'], [R`$${x2} - ${par(x1)} = ${x2 - x1}$`], { etikett: '$d =$' }); },
      function () { var p = pick(TRIP), x1 = rnd(-6, 4), y1 = rnd(-6, 4), sx = pick([1, -1]), sy = pick([1, -1]);
        return N(R`Beräkna avståndet mellan $(${x1}, ${y1})$ och $(${x1 + sx * p[0]}, ${y1 + sy * p[1]})$.`, p[2], [R`$d = \sqrt{(\Delta x)^2 + (\Delta y)^2}$`], [R`$\Delta x = ${p[0] * sx}$, $\Delta y = ${p[1] * sy}$`, R`$d = \sqrt{${p[0] * p[0]} + ${p[1] * p[1]}} = ${p[2]}$`], { etikett: '$d =$' }); },
      function () { var x1 = rnd(-8, 8), y1 = rnd(-8, 8), x2 = rnd(-8, 8), y2 = rnd(-8, 8);
        return F(R`Bestäm mittpunkten mellan $(${x1}, ${y1})$ och $(${x2}, ${y2})$.`, [['$x =$', (x1 + x2) / 2], ['$y =$', (y1 + y2) / 2]], 'Fyll i koordinaterna. Decimaltal går bra.', ['Ta medelvärdet av x-koordinaterna och av y-koordinaterna.'], [R`$x = \frac{${x1} + ${par(x2)}}{2} = ${num((x1 + x2) / 2)}$, $y = \frac{${y1} + ${par(y2)}}{2} = ${num((y1 + y2) / 2)}$`]); },
      function () { var p = pick(TRIP), sx = pick([1, -1]), sy = pick([1, -1]);
        return N(R`Hur långt från origo ligger punkten $(${sx * p[0]}, ${sy * p[1]})$?`, p[2], [R`Avståndet till $(0, 0)$.`], [R`$\sqrt{${p[0] * p[0]} + ${p[1] * p[1]}} = ${p[2]}$`], { etikett: '$d =$' }); }
    ],
    C: [
      function () { var x1 = rnd(-6, 6), y1 = rnd(-6, 6), dx = nz(-7, 7), dy = nz(-7, 7), d = Math.sqrt(dx * dx + dy * dy);
        while (d === Math.round(d)) { dy = nz(-7, 7); d = Math.sqrt(dx * dx + dy * dy); }
        return N(R`Beräkna avståndet mellan $(${x1}, ${y1})$ och $(${x1 + dx}, ${y1 + dy})$. Avrunda till en decimal.`, H.round(d, 1), ['Avståndsformeln.'], [R`$\sqrt{${dx * dx} + ${dy * dy}} = \sqrt{${dx * dx + dy * dy}} \approx ${num(H.round(d, 1))}$`], { etikett: R`$d \approx$`, tol: 0.051, format: EN_DEC }); },
      function () { var x1 = rnd(-6, 6), y1 = rnd(-6, 6), mx = rnd(-6, 6), my = rnd(-6, 6);
        return F(R`Mittpunkten på sträckan $AB$ är $(${mx}, ${my})$ och $A = (${x1}, ${y1})$. Bestäm $B$.`, [['$x =$', 2 * mx - x1], ['$y =$', 2 * my - y1]], 'Fyll i B:s koordinater.', ['Mittpunkten är medelvärdet. Räkna baklänges.'], [R`$\frac{${x1} + x}{2} = ${mx}$ ger $x = ${2 * mx - x1}$`, R`$\frac{${y1} + y}{2} = ${my}$ ger $y = ${2 * my - y1}$`]); },
      function () { var x = rnd(-4, 4), y = rnd(-4, 4), a = nz(-4, 4), b = nz(-4, 4), t = pick([1, 2]), ratt = Math.random() < 0.5;
        var B = [x + a, y + b], C = ratt ? [x - b * t, y + a * t] : [x - b * t + pick([1, -1]), y + a * t];
        var d2 = function (P, Q) { return (P[0] - Q[0]) * (P[0] - Q[0]) + (P[1] - Q[1]) * (P[1] - Q[1]); }, A = [x, y];
        var s1 = d2(A, B), s2 = d2(A, C), s3 = d2(B, C), sid = [s1, s2, s3].sort(function (u, v) { return u - v; }), rv = sid[0] + sid[1] === sid[2];
        return M(R`Är triangeln med hörnen $(${x}, ${y})$, $(${B[0]}, ${B[1]})$ och $(${C[0]}, ${C[1]})$ rätvinklig?`, JN, rv ? 0 : 1, ['Räkna ut sidornas längder i kvadrat.', 'Gäller Pythagoras sats?'], [R`Sidorna i kvadrat: $${s1}$, $${s2}$ och $${s3}$`, rv ? R`$${sid[0]} + ${sid[1]} = ${sid[2]}$, så triangeln är rätvinklig.` : R`$${sid[0]} + ${sid[1]} \neq ${sid[2]}$, så den är inte rätvinklig.`], true); },
      function () { var p = pick(TRIP), x = rnd(-4, 4), y = rnd(-4, 4);
        return N(R`En triangel har hörnen $(${x}, ${y})$, $(${x + p[0]}, ${y})$ och $(${x + p[0]}, ${y + p[1]})$. Beräkna omkretsen.`, p[0] + p[1] + p[2], ['Två sidor är vågräta eller lodräta. Den tredje räknas med avståndsformeln.'], [R`Sidor: $${p[0]}$, $${p[1]}$ och $\sqrt{${p[0] * p[0]} + ${p[1] * p[1]}} = ${p[2]}$`, R`Omkrets: $${p[0] + p[1] + p[2]}$`]); }
    ],
    A: [
      function () { var p = pick(TRIP), x0 = rnd(-4, 4), y0 = rnd(-4, 4);
        return N(R`Punkten $(a, ${y0 + p[1]})$ ligger på avståndet $${p[2]}$ från $(${x0}, ${y0})$. Bestäm $a$ om $a > ${x0}$.`, x0 + p[0], [R`$(a - ${par(x0)})^2 + ${p[1]}^2 = ${p[2]}^2$`], [R`$(a - ${par(x0)})^2 = ${p[0] * p[0]}$`, R`$a - ${par(x0)} = ${p[0]}$, $a = ${x0 + p[0]}$`], { etikett: '$a =$' }); },
      function () { var x1 = rnd(-6, 0), x2 = rnd(1, 7), y1 = rnd(1, 6), y2 = rnd(1, 6), x = (x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1) / (2 * (x2 - x1));
        return N(R`Vilken punkt $(x, 0)$ på $x$-axeln ligger lika långt från $(${x1}, ${y1})$ och $(${x2}, ${y2})$? Ange $x$. Avrunda till en decimal.`, H.round(x, 1), ['Sätt avstånden i kvadrat lika med varandra.', R`$x^2$-termerna tar ut varandra.`], [R`$(x - ${par(x1)})^2 + ${y1 * y1} = (x - ${par(x2)})^2 + ${y2 * y2}$`, R`$x = ${num(H.round(x, 3))}$`], { etikett: '$x \\approx$', tol: 0.051, format: EN_DEC }); },
      function () { var b = rnd(2, 10), h = rnd(2, 8), x = rnd(-4, 2), y = rnd(-4, 2), s = rnd(-3, 3);
        return N(R`Beräkna arean av triangeln med hörnen $(${x}, ${y})$, $(${x + b}, ${y})$ och $(${x + s}, ${y + h})$.`, b * h / 2, ['Basen ligger vågrätt. Hur hög är triangeln?'], [R`Bas $${b}$, höjd $${h}$`, R`Area $= \frac{${b} \cdot ${h}}{2} = ${num(b * h / 2)}$`], { format: TAL }); },
      function () { var k = nz(-3, 3), m = rnd(-4, 4), x1 = rnd(-4, 0), x2 = x1 + rnd(1, 3), x3 = x2 + rnd(1, 3), ratt = Math.random() < 0.5;
        var y3 = k * x3 + m + (ratt ? 0 : pick([-1, 1]));
        return M(R`Ligger punkterna $(${x1}, ${k * x1 + m})$, $(${x2}, ${k * x2 + m})$ och $(${x3}, ${y3})$ på en rät linje?`, JN, ratt ? 0 : 1, ['Jämför lutningen mellan första och andra punkten med lutningen mellan andra och tredje.'], [R`Lutning 1–2: $${k}$. Lutning 2–3: $${num(H.round((y3 - k * x2 - m) / (x3 - x2), 3))}$`, ratt ? 'Samma lutning, så punkterna ligger på en linje.' : 'Olika lutning, så de ligger inte på en linje.'], true); }
    ]
  });

  /* ===== Logik ===== */
  var PIL = [R`$\Rightarrow$`, R`$\Leftarrow$`, R`$\Leftrightarrow$`, 'Ingen pil gäller'];
  function pilFraga(v, h, ratt, los) { return M(R`Vilken pil ska stå mellan påståendena? $\quad ${v} \quad ? \quad ${h}$`, PIL, ratt, ['Fråga dig: om vänster är sant, måste höger vara sant? Och tvärtom?'], los, true); }
  Plugga.nivaer('ma2/geometri/logik', {
    E: [
      function () { var a = rnd(2, 9);
        return pilFraga(R`x = ${a}`, R`x^2 = ${a * a}`, 0, [R`Om $x = ${a}$ är $x^2 = ${a * a}$. Men $x^2 = ${a * a}$ kan också betyda $x = -${a}$.`, R`Alltså bara $\Rightarrow$.`]); },
      function () { var a = rnd(1, 9), b = rnd(2, 6);
        return pilFraga(R`x + ${a} = ${a + b}`, R`x = ${b}`, 2, ['Ekvationerna har exakt samma lösning.', R`Alltså $\Leftrightarrow$.`]); },
      function () { var a = rnd(1, 9);
        return pilFraga(R`x > ${a}`, R`x > ${a - 1}`, 0, [R`Är $x > ${a}$ så är också $x > ${a - 1}$. Men $x = ${a}$ uppfyller höger och inte vänster.`]); },
      function () { return pilFraga(R`\text{triangeln är liksidig}`, R`\text{triangeln är likbent}`, 0, ['En liksidig triangel är alltid likbent, men en likbent behöver inte vara liksidig.']); }
    ],
    C: [
      function () { var a = rnd(2, 9);
        return pilFraga(R`x^2 = ${a * a}`, R`x = ${a}`, 1, [R`$x = ${a}$ ger $x^2 = ${a * a}$, så höger medför vänster.`, R`Men $x = -${a}$ uppfyller vänster utan höger. Alltså $\Leftarrow$.`]); },
      function () { var t = pick([['alla elever har en cykel', 'minst en elev har ingen cykel', 'ingen elev har en cykel'], ['det regnar och det blåser', 'det regnar inte eller det blåser inte', 'det regnar inte och det blåser inte'], ['någon klarade provet', 'ingen klarade provet', 'någon klarade inte provet']]);
        return M(R`Vilken är negationen av påståendet "${t[0]}"?`, [t[1], t[2]], 0, ['Negationen är sann precis när påståendet är falskt.'], [R`"${t[0]}" är falskt precis när "${t[1]}".`]); },
      function () { return pilFraga(R`ab = 0`, R`a = 0 \text{ eller } b = 0`, 2, ['Nollproduktmetoden fungerar åt båda hållen.']); },
      function () { var a = rnd(2, 6);
        return pilFraga(R`x > ${a}`, R`x^2 > ${a * a}`, 0, [R`$x > ${a}$ ger $x^2 > ${a * a}$.`, R`Men $x = -${a + 1}$ ger $x^2 > ${a * a}$ utan att $x > ${a}$. Alltså bara $\Rightarrow$.`]); }
    ],
    A: [
      function () { var t = pick([['Om det regnar är marken blöt.', 'Om marken är blöt regnar det.', 'Om marken inte är blöt regnar det inte.'], ['Om x = 3 är x² = 9.', 'Om x² = 9 är x = 3.', 'Om x² ≠ 9 är x ≠ 3.']]);
        return M(R`Vilket påstående betyder samma sak som "${t[0]}"?`, [t[2], t[1]], 0, ['Kontrapositionen (om inte Q så inte P) är alltid likvärdig.', 'Omvändningen (om Q så P) behöver inte gälla.'], [R`"${t[2]}" är kontrapositionen och betyder samma sak.`, R`"${t[1]}" är omvändningen och behöver inte stämma.`]); },
      function () { return M(R`Villkoret "$x > 0$" för att "$x^2 > 0$" är …`, ['tillräckligt men inte nödvändigt', 'nödvändigt men inte tillräckligt', 'både nödvändigt och tillräckligt', 'varken nödvändigt eller tillräckligt'], 0, [R`Tillräckligt: $x > 0 \Rightarrow x^2 > 0$?`, R`Nödvändigt: $x^2 > 0 \Rightarrow x > 0$?`], [R`$x > 0$ ger $x^2 > 0$, så villkoret är tillräckligt.`, R`$x = -1$ ger $x^2 > 0$ utan att $x > 0$, så det är inte nödvändigt.`], true); },
      function () {
        return pilFraga(R`n \text{ är delbart med } 6`, R`n \text{ är delbart med } ${pick([2, 3])}`, 0, ['Är n delbart med 6 är det delbart med både 2 och 3.', 'Omvänt: 4 är delbart med 2 men inte med 6, och 9 med 3 men inte med 6.']); },
      function () { var a = rnd(2, 5);
        return M(R`Påståendet "$x^2 > x$ för alla reella $x$" är falskt. Vilket är ett motexempel?`, [R`$x = \frac{1}{${a}}$`, R`$x = ${a}$`, R`$x = -${a}$`], 0, ['Prova tal mellan 0 och 1.'], [R`$\left(\frac{1}{${a}}\right)^2 = \frac{1}{${a * a}} < \frac{1}{${a}}$`, R`De andra ger $x^2 > x$.`]); }
    ]
  });

  /* ===== Standardavvikelse ===== */
  function medel(v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; }
  function sd(v) { var m = medel(v); return Math.sqrt(v.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (v.length - 1)); }
  function lst(v) { return v.map(num).join(R`,\ `); }
  Plugga.nivaer('ma2/statistik/standardavvikelse', {
    E: [
      function () { var v = [rnd(1, 20), rnd(1, 20), rnd(1, 20), rnd(1, 20)], s = v[0] + v[1] + v[2] + v[3]; v[3] += (4 - s % 4) % 4;
        return N(R`Beräkna medelvärdet av $${lst(v)}$.`, medel(v), ['Summan delat med antalet.'], [R`$\frac{${v[0] + v[1] + v[2] + v[3]}}{4} = ${medel(v)}$`]); },
      function () { var m = rnd(4, 15), d = rnd(1, 4), v = [m - d, m, m + d];
        return N(R`Beräkna standardavvikelsen (stickprov, dela med $n - 1$) för $${lst(v)}$.`, d, [R`Medelvärdet är $${m}$.`, R`$s = \sqrt{\frac{\sum (x - \bar x)^2}{n - 1}}$`], [R`Avvikelser: $-${d}, 0, ${d}$`, R`$s = \sqrt{\frac{${d * d} + 0 + ${d * d}}{2}} = ${d}$`]); },
      function () { var m = rnd(10, 20);
        var A = [m - 1, m, m + 1, m], B = [m - 5, m + 5, m - 4, m + 4];
        return M(R`Vilken mätserie har störst standardavvikelse? A: $${lst(A)}$. B: $${lst(B)}$.`, ['A', 'B'], 1, ['Vilken serie är mest utspridd kring medelvärdet?'], ['Båda har samma medelvärde, men B:s värden ligger mycket längre från det.'], true); },
      function () { var v = [rnd(1, 30), rnd(1, 30), rnd(1, 30), rnd(1, 30), rnd(1, 30)];
        return N(R`Vad är variationsbredden för $${lst(v)}$?`, Math.max.apply(null, v) - Math.min.apply(null, v), ['Största minus minsta värdet.'], [R`$${Math.max.apply(null, v)} - ${Math.min.apply(null, v)} = ${Math.max.apply(null, v) - Math.min.apply(null, v)}$`]); }
    ],
    C: [
      function () { var v = [rnd(2, 15), rnd(2, 15), rnd(2, 15), rnd(2, 15), rnd(2, 15)];
        return N(R`Beräkna standardavvikelsen (stickprov) för $${lst(v)}$. Avrunda till två decimaler.`, H.round(sd(v), 2), ['Använd statistikfunktionen på räknaren, eller formeln.'], [R`$\bar x = ${num(medel(v))}$`, R`$s \approx ${num(H.round(sd(v), 2))}$`], { etikett: R`$s \approx$`, tol: 0.006, format: TVA_DEC }); },
      function () { var s = rnd(2, 9) + pick([0, 0.5]), k = rnd(5, 50);
        return N(R`En mätserie har standardavvikelsen $${num(s)}$. Alla värden ökas med $${k}$. Vad blir den nya standardavvikelsen?`, s, ['Ändras avstånden mellan värdena och medelvärdet?'], ['Alla värden och medelvärdet flyttas lika mycket. Avvikelserna är desamma.', R`Standardavvikelsen är fortfarande $${num(s)}$.`], { format: TAL }); },
      function () { var s = rnd(2, 9), k = rnd(2, 5);
        return N(R`En mätserie har standardavvikelsen $${s}$. Alla värden multipliceras med $${k}$. Vad blir den nya standardavvikelsen?`, s * k, ['Hur ändras avståndet till medelvärdet?'], [R`Alla avvikelser blir $${k}$ gånger så stora.`, R`$${s} \cdot ${k} = ${s * k}$`]); },
      function () { return M('Du har mätt längden på alla elever i din klass och vill beskriva spridningen just i klassen. Vilken standardavvikelse ska du använda?', ['Populationens (dela med n)', 'Stickprovets (dela med n − 1)'], 0, ['Är klassen hela gruppen du vill beskriva, eller ett urval ur en större grupp?'], ['Hela gruppen är mätt, alltså populationsstandardavvikelsen.'], true); }
    ],
    A: [
      function () { var m = rnd(10, 20), v = [m - rnd(1, 5), m + rnd(1, 5), m + rnd(-3, 3)], x = 4 * m - v[0] - v[1] - v[2];
        return N(R`Fyra värden har medelvärdet $${m}$. Tre av dem är $${lst(v)}$. Beräkna standardavvikelsen (stickprov) för alla fyra. Avrunda till två decimaler.`, H.round(sd(v.concat([x])), 2), ['Bestäm det fjärde värdet först.'], [R`Fjärde: $4 \cdot ${m} - ${v[0] + v[1] + v[2]} = ${x}$`, R`$s \approx ${num(H.round(sd(v.concat([x])), 2))}$`], { etikett: R`$s \approx$`, tol: 0.006, format: TVA_DEC }); },
      function () { var m = rnd(10, 30), d = rnd(1, 6), v = [m - d, m - d, m + d, m + d], s = sd(v);
        return N(R`Beräkna standardavvikelsen (stickprov) för $${lst(v)}$. Avrunda till två decimaler.`, H.round(s, 2), [R`Alla avvikelser är $\pm ${d}$.`], [R`$s = \sqrt{\frac{4 \cdot ${d * d}}{3}} \approx ${num(H.round(s, 2))}$`], { etikett: R`$s \approx$`, tol: 0.006, format: TVA_DEC }); },
      function () { var v = [rnd(5, 10), rnd(5, 10), rnd(5, 10), rnd(5, 10)], ext = rnd(40, 60);
        return M(R`Mätserien $${lst(v)}$ får ett nytt värde $${ext}$. Vad händer med standardavvikelsen?`, ['Den ökar mycket', 'Den ändras nästan inte', 'Den minskar'], 0, ['Ett extremvärde ligger långt från medelvärdet.'], [R`Före: $s \approx ${num(H.round(sd(v), 2))}$. Efter: $s \approx ${num(H.round(sd(v.concat([ext])), 2))}$.`, 'Standardavvikelsen är känslig för extremvärden.'], true); },
      function () { var s1 = rnd(2, 5), s2 = s1 + rnd(1, 3), m1 = rnd(50, 70), m2 = m1 + rnd(1, 5);
        return M(R`Klass A fick medelvärdet $${m1}$ med standardavvikelsen $${s1}$ på ett prov, klass B medelvärdet $${m2}$ med standardavvikelsen $${s2}$. Vilket påstående stämmer?`, ['Resultaten i A är jämnare än i B', 'Resultaten i B är jämnare än i A', 'A har högre medelvärde'], 0, ['Liten standardavvikelse betyder liten spridning.'], [R`$${s1} < ${s2}$, så A:s resultat ligger tätare kring medelvärdet.`, 'A har inte högre medelvärde.'], true); }
    ]
  });

  /* ===== Normalfördelning ===== */
  Plugga.nivaer('ma2/statistik/normalfordelning', {
    E: [
      function () { var m = rnd(10, 90) * 2, s = rnd(2, 8);
        return N(R`En storhet är normalfördelad med medelvärdet $${m}$ och standardavvikelsen $${s}$. Ungefär hur många procent ligger mellan $${m - s}$ och $${m + s}$?`, 68, ['Intervallet är medelvärdet ± en standardavvikelse.'], [R`$\mu \pm \sigma$ innehåller ungefär $68\,\%$.`], { efter: R`$\%$`, format: PROC }); },
      function () { var m = rnd(10, 90) * 2, s = rnd(2, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger mellan $${m - 2 * s}$ och $${m + 2 * s}$?`, 95, ['Intervallet är ± två standardavvikelser.'], [R`$\mu \pm 2\sigma$ innehåller ungefär $95\,\%$.`], { efter: R`$\%$`, format: PROC }); },
      function () { var m = rnd(20, 80), s = rnd(2, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Hur många procent ligger över $${m}$?`, 50, ['Normalfördelningen är symmetrisk kring medelvärdet.'], [R`Hälften ligger över medelvärdet: $50\,\%$.`], { efter: R`$\%$`, format: PROC }); },
      function () { var m = rnd(10, 90) * 2, s = rnd(2, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger mellan $${m - 3 * s}$ och $${m + 3 * s}$? Svara med en decimal.`, 99.7, ['Intervallet är ± tre standardavvikelser.'], [R`$\mu \pm 3\sigma$ innehåller ungefär $99{,}7\,\%$.`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); }
    ],
    C: [
      function () { var m = rnd(50, 80), s = rnd(3, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger över $${m + s}$?`, 16, ['68 % ligger inom en standardavvikelse. Resten delas lika på båda sidor.'], [R`$100 - 68 = 32\,\%$ utanför, hälften över: $16\,\%$`], { efter: R`$\%$`, format: PROC }); },
      function () { var m = rnd(50, 80), s = rnd(3, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger under $${m - 2 * s}$? Svara med en decimal.`, 2.5, ['95 % ligger inom två standardavvikelser.'], [R`$5\,\%$ utanför, hälften under: $2{,}5\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var m = rnd(50, 80), s = rnd(3, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger mellan $${m}$ och $${m + 2 * s}$? Svara med en decimal.`, 47.5, ['Halva intervallet ±2σ.'], [R`$95\,\% / 2 = 47{,}5\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var n = pick([200, 500, 1000, 2000]), m = rnd(160, 180), s = rnd(5, 9);
        return N(R`Längden hos $${n}$ personer är normalfördelad med $\mu = ${m}$ cm och $\sigma = ${s}$ cm. Ungefär hur många är mellan $${m - s}$ och $${m + s}$ cm?`, Math.round(0.68 * n), ['Hur stor andel ligger inom en standardavvikelse?'], [R`$0{,}68 \cdot ${n} \approx ${Math.round(0.68 * n)}$`], { efter: 'personer', tol: Math.max(1, n * 0.005) }); }
    ],
    A: [
      function () { var m = rnd(50, 80), s = rnd(3, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger mellan $${m - s}$ och $${m + 2 * s}$? Svara med en decimal.`, 81.5, ['Dela upp intervallet vid medelvärdet.'], [R`$${m - s}$ till $${m}$: $34\,\%$`, R`$${m}$ till $${m + 2 * s}$: $47{,}5\,\%$`, R`Summa: $81{,}5\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var m = rnd(40, 80), s = rnd(2, 9);
        return N(R`En normalfördelad storhet har medelvärdet $${m}$, och ungefär $95\,\%$ av värdena ligger mellan $${m - 2 * s}$ och $${m + 2 * s}$. Vilken är standardavvikelsen?`, s, ['95 % ligger inom μ ± 2σ.'], [R`$2\sigma = ${m + 2 * s} - ${m} = ${2 * s}$`, R`$\sigma = ${s}$`]); },
      function () { var m = rnd(50, 80), s = rnd(3, 8);
        return N(R`Normalfördelning med $\mu = ${m}$ och $\sigma = ${s}$. Ungefär hur många procent ligger över $${m + 3 * s}$? Svara med två decimaler.`, 0.15, ['99,7 % ligger inom tre standardavvikelser.'], [R`$0{,}3\,\%$ utanför, hälften över: $0{,}15\,\%$`], { efter: R`$\%$`, tol: 0.0051, format: 'Svara med två decimaler (utan procenttecken).' }); },
      function () { var n = pick([400, 800, 1000, 2000]), m = rnd(60, 80), s = rnd(4, 8);
        return N(R`Vikten hos $${n}$ äpplen är normalfördelad med $\mu = ${m}$ g och $\sigma = ${s}$ g. Ungefär hur många äpplen väger mer än $${m + 2 * s}$ g?`, Math.round(0.025 * n), ['Hur stor andel ligger över μ + 2σ?'], [R`$2{,}5\,\%$ ligger över $\mu + 2\sigma$.`, R`$0{,}025 \cdot ${n} = ${num(0.025 * n)}$`], { efter: 'äpplen', tol: 1 }); }
    ]
  });
})();
