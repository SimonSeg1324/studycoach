/* Nivåindelade uppgifter för Matte 1: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ma1.js räknas som C-nivå. Laddas efter ma1.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.', BRAK = 'Svara med ett bråk, t.ex. 3/4, eller ett heltal.';
  var EN_DEC = 'Svara med en decimal.', TRE_DEC = 'Svara med tre decimaler.', PROC = 'Svara med ett tal (utan procenttecken).';
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(uniq(los)) };
  }
  function uniq(a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }
  function F(q, f, format, tips, los) {
    return { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1], tol: x[2] }; }), format: format, tips: tips, losning: steg(uniq(los)) };
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function fr(p, q) { return frac(p, q); }
  function rad(v) { return v * Math.PI / 180; }
  function deg(x) { return x * 180 / Math.PI; }
  function lin(k, m) { return koef(k, 'x') + (m === 0 ? '' : ' ' + sgn(m) + ' ' + Math.abs(m)); }
  function koef(c, v) { return c === 1 ? v : c === -1 ? '-' + v : num(c) + v; }

  /* ===== Potenslagar ===== */
  Plugga.nivaer('ma1/algebra/potenslagar', {
    E: [
      function () { var m = rnd(2, 9), n = rnd(2, 9);
        return N(R`Förenkla $x^${m} \cdot x^${n}$ till $x^k$. Vad är $k$?`, m + n, [R`$a^m \cdot a^n = a^{m+n}$`], [R`$x^${m} \cdot x^${n} = x^{${m} + ${n}} = x^{${m + n}}$`], { etikett: '$k =$' }); },
      function () { var m = rnd(2, 9), n = rnd(2, 9); while (m === n) n = rnd(2, 9);
        return N(R`Förenkla $\dfrac{x^${m}}{x^${n}}$ till $x^k$. Vad är $k$?`, m - n, [R`$\frac{a^m}{a^n} = a^{m-n}$`, 'Exponenten kan bli negativ.'], [R`$x^{${m} - ${n}} = x^{${m - n}}$`], { etikett: '$k =$' }); },
      function () { var a = pick([2, 3, 4, 5, 10]), n = rnd(1, a > 4 ? 2 : 3);
        return N(R`Beräkna $${a}^{-${n}}$ exakt.`, Math.pow(a, -n), [R`$a^{-n} = \frac{1}{a^n}$`], [R`$${a}^{-${n}} = \frac{1}{${a}^${n}} = \frac{1}{${Math.pow(a, n)}}$`], { format: BRAK }); },
      function () { var m = rnd(2, 6), n = rnd(2, 5);
        return N(R`Förenkla $(x^${m})^${n}$ till $x^k$. Vad är $k$?`, m * n, [R`$(a^m)^n = a^{m \cdot n}$`], [R`$(x^${m})^${n} = x^{${m} \cdot ${n}} = x^{${m * n}}$`], { etikett: '$k =$' }); }
    ],
    C: [
      function () { var p = pick([[4, 2, 2], [9, 2, 3], [25, 2, 5], [8, 3, 2], [27, 3, 3], [64, 3, 4], [16, 4, 2], [100, 2, 10]]);
        return N(R`Beräkna $${p[0]}^{1/${p[1]}}$.`, p[2], [R`$a^{1/n}$ är det tal som upphöjt till $n$ blir $a$.`], [R`$${p[2]}^${p[1]} = ${p[0]}$, så $${p[0]}^{1/${p[1]}} = ${p[2]}$`]); },
      function () { var b = pick([4, 8]), n = rnd(2, 5), e = b === 4 ? 2 : 3;
        return N(R`Skriv $${b}^${n}$ som en potens med basen $2$. Vad blir exponenten?`, e * n, [R`Skriv först $${b}$ som en potens av $2$.`], [R`$${b} = 2^${e}$`, R`$${b}^${n} = (2^${e})^${n} = 2^{${e * n}}$`], { etikett: '$2^k$, $k =$' }); },
      function () { var a = rnd(2, 6), b = rnd(2, 6), c = rnd(1, a + b - 1);
        return N(R`Förenkla $\dfrac{x^${a} \cdot x^${b}}{x^${c}}$ till $x^k$. Vad är $k$?`, a + b - c, ['Förenkla täljaren först.'], [R`Täljaren: $x^{${a + b}}$`, R`$\frac{x^{${a + b}}}{x^${c}} = x^{${a + b - c}}$`], { etikett: '$k =$' }); },
      function () { var p = pick([[2, 3], [3, 4], [2, 5], [3, 2], [4, 3]]), n = pick([1, 2]);
        return N(R`Beräkna $\left(\dfrac{${p[0]}}{${p[1]}}\right)^{-${n}}$ exakt.`, Math.pow(p[1] / p[0], n), ['En negativ exponent vänder på bråket.'], [R`$\left(\frac{${p[0]}}{${p[1]}}\right)^{-${n}} = \left(\frac{${p[1]}}{${p[0]}}\right)^${n} = ${fr(Math.pow(p[1], n), Math.pow(p[0], n))}$`], { format: BRAK }); }
    ],
    A: [
      function () { var a = pick([2, 3, 5]), n = rnd(1, a === 2 ? 5 : 3);
        return N(R`Lös ekvationen $${a}^x = \dfrac{1}{${Math.pow(a, n)}}$.`, -n, [R`Skriv $${Math.pow(a, n)}$ som en potens av $${a}$.`, R`$\frac{1}{a^n} = a^{-n}$`], [R`$\frac{1}{${Math.pow(a, n)}} = \frac{1}{${a}^${n}} = ${a}^{-${n}}$`, R`$x = -${n}$`], { etikett: '$x =$' }); },
      function () { var p = pick([[8, 3, 2], [27, 3, 2], [16, 4, 3], [4, 2, 3], [9, 2, 3], [32, 5, 2]]), r = Math.round(Math.pow(p[0], 1 / p[1]));
        return N(R`Beräkna $${p[0]}^{${p[2]}/${p[1]}}$ utan räknare.`, Math.pow(r, p[2]), [R`$a^{m/n} = \left(a^{1/n}\right)^m$`, R`Börja med $${p[0]}^{1/${p[1]}}$.`], [R`$${p[0]}^{1/${p[1]}} = ${r}$`, R`$${r}^${p[2]} = ${Math.pow(r, p[2])}$`]); },
      function () { var n = rnd(2, 5), m = rnd(1, 3);
        return N(R`Skriv $${Math.pow(2, m)} \cdot 8^${n}$ som en potens med basen $2$. Vad blir exponenten?`, m + 3 * n, [R`$8 = 2^3$ och $${Math.pow(2, m)} = 2^${m}$.`], [R`$${Math.pow(2, m)} \cdot 8^${n} = 2^${m} \cdot 2^{${3 * n}} = 2^{${m + 3 * n}}$`], { etikett: '$2^k$, $k =$' }); },
      function () { var p = pick([[2, 30, 3, 20, 10], [2, 40, 5, 20, 20], [3, 30, 5, 20, 10], [2, 50, 3, 30, 10]]);
        var A = p[1] * Math.log(p[0]), B = p[3] * Math.log(p[2]);
        var g = p[4], a1 = Math.pow(p[0], p[1] / g), b1 = Math.pow(p[2], p[3] / g);
        return M(R`Vilket tal är störst, $${p[0]}^{${p[1]}}$ eller $${p[2]}^{${p[3]}}$?`, [R`$${p[0]}^{${p[1]}}$`, R`$${p[2]}^{${p[3]}}$`, 'De är lika stora'], A > B ? 0 : 1, ['Skriv båda med samma exponent.', R`Till exempel $a^{30} = (a^3)^{10}$.`], [R`$${p[0]}^{${p[1]}} = (${p[0]}^{${p[1] / g}})^{${g}} = ${a1}^{${g}}$`, R`$${p[2]}^{${p[3]}} = (${p[2]}^{${p[3] / g}})^{${g}} = ${b1}^{${g}}$`, R`Störst är $${A > B ? p[0] + '^{' + p[1] + '}' : p[2] + '^{' + p[3] + '}'}$.`], true); }
    ]
  });

  /* ===== Ekvationer med bråk och parenteser ===== */
  Plugga.nivaer('ma1/algebra/ekvationer', {
    E: [
      function () { var a = pick([2, 3, 4]), b = a * pick([2, 3]), x = b * rnd(1, 5), c = x / a + x / b;
        return N(R`Lös ekvationen $\dfrac{x}{${a}} + \dfrac{x}{${b}} = ${c}$.`, x, ['Multiplicera alla termer med ' + b + '.'], [R`$${b / a}x + x = ${c * b}$`, R`$${b / a + 1}x = ${c * b}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 7), b = rnd(1, 9), x = rnd(-5, 12), c = a * (x - b);
        return N(R`Lös ekvationen $${a}(x - ${b}) = ${num(c)}$.`, x, ['Dela båda sidor med ' + a + ', eller multiplicera in.'], [R`$x - ${b} = ${num(x - b)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var b = rnd(2, 9), c = rnd(2, 9), k = rnd(1, 5), x = b * k, y = c * k;
        return N(R`Lös ekvationen $\dfrac{x}{${y}} = \dfrac{${b}}{${c}}$.`, x, ['Multiplicera båda sidor med ' + y + '.'], [R`$x = \frac{${b} \cdot ${y}}{${c}} = ${x}$`], { etikett: '$x =$' }); },
      function () { var b = rnd(2, 6), c = rnd(-4, 9), a = rnd(1, 9), x = b * c - a;
        return N(R`Lös ekvationen $\dfrac{x + ${a}}{${b}} = ${num(c)}$.`, x, ['Multiplicera båda sidor med ' + b + ' först.'], [R`$x + ${a} = ${num(b * c)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var a = rnd(2, 5), b = rnd(1, 6), c = rnd(2, 5), d = rnd(1, 6), x = nz(-6, 8); while (a === c) c = rnd(2, 5);
        var e = a * (x + b) - c * (x - d);
        return N(R`Lös ekvationen $${a}(x + ${b}) - ${c}(x - ${d}) = ${num(e)}$.`, x, ['Multiplicera in. Tänk på minustecknet framför den andra parentesen.'], [R`$${a}x + ${a * b} - ${c}x + ${c * d} = ${num(e)}$`, R`$${koef(a - c, 'x')} = ${num(e - a * b - c * d)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var p = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6]]), L = p[0] * p[1] / H.gcd(p[0], p[1]), x = L * rnd(1, 4), c = x / p[0] - x / p[1];
        return N(R`Lös ekvationen $\dfrac{x}{${p[0]}} - \dfrac{x}{${p[1]}} = ${num(c)}$.`, x, ['Multiplicera alla termer med minsta gemensamma nämnaren ' + L + '.'], [R`$${L / p[0]}x - ${L / p[1]}x = ${num(c * L)}$`, R`$${koef(L / p[0] - L / p[1], 'x')} = ${num(c * L)}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var b = pick([2, 3, 4]), d = pick([3, 5, 6]), x = rnd(-6, 12), a, c; while (d === b) d = pick([3, 5, 6]); // b = d gav 0x = 0
        a = rnd(1, 9); c = (x + a) * d / b - x;
        while (c !== Math.round(c)) { x++; c = (x + a) * d / b - x; }
        return N(R`Lös ekvationen $\dfrac{x + ${a}}{${b}} = \dfrac{x ${sgn(c)} ${Math.abs(c)}}{${d}}$.`, x, ['Korsmultiplicera: multiplicera båda sidor med ' + b + ' och ' + d + '.'], [R`$${d}(x + ${a}) = ${b}(x ${sgn(c)} ${Math.abs(c)})$`, R`$${d}x + ${d * a} = ${b}x ${sgn(b * c)} ${Math.abs(b * c)}$`, R`$${koef(d - b, 'x')} = ${num(b * c - d * a)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var a = pick([2, 3, 4, 5, 6, 8, 9, 10, 12]), b = pick([2, 4, 5, 8]);
        return N(R`Lös ekvationen $\dfrac{${a}}{x} = ${b}$.`, a / b, ['Multiplicera båda sidor med x.'], [R`$${a} = ${b}x$`, R`$x = \frac{${a}}{${b}} = ${num(a / b)}$`], { etikett: '$x =$', format: TAL }); }
    ],
    A: [
      function () { var a = rnd(1, 9), b = rnd(1, 9), c = pick([2, 4, 5]);
        return N(R`Lös ekvationen $\dfrac{${a}}{x} + \dfrac{${b}}{x} = ${c}$.`, (a + b) / c, ['Bråken har samma nämnare.', R`Obs: $x \neq 0$.`], [R`$\frac{${a + b}}{x} = ${c}$`, R`$x = \frac{${a + b}}{${c}} = ${num((a + b) / c)}$`], { etikett: '$x =$', format: TAL }); },
      function () { var a = rnd(1, 6), b = rnd(1, 6), x = nz(-5, 6), c = (a + b) * x + a * b;
        return N(R`Lös ekvationen $(x + ${a})(x + ${b}) = x^2 ${sgn(c)} ${Math.abs(c)}$.`, x, ['Multiplicera ihop parenteserna.', R`$x^2$-termerna tar ut varandra.`], [R`$x^2 + ${a + b}x + ${a * b} = x^2 ${sgn(c)} ${Math.abs(c)}$`, R`$${a + b}x = ${num(c - a * b)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var p = pick([[2, 3], [3, 4], [2, 5], [4, 6]]), L = p[0] * p[1] / H.gcd(p[0], p[1]), a = rnd(1, 5), c = rnd(1, 5), x = L * rnd(1, 3) - a;
        var e = (x + a) / p[0] + (x - c) / p[1];
        while (e !== Math.round(e)) { x += 1; e = (x + a) / p[0] + (x - c) / p[1]; }
        return N(R`Lös ekvationen $\dfrac{x + ${a}}{${p[0]}} + \dfrac{x - ${c}}{${p[1]}} = ${num(e)}$.`, x, ['Multiplicera alla termer med ' + L + '.', 'Sätt parentes runt täljarna när du multiplicerar.'], [R`$${L / p[0]}(x + ${a}) + ${L / p[1]}(x - ${c}) = ${num(e * L)}$`, R`$${L / p[0] + L / p[1]}x + ${L / p[0] * a - L / p[1] * c} = ${num(e * L)}$`.replace('+ -', '- '), R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var t = rnd(2, 5), s1 = rnd(40, 70), s2 = s1 + pick([10, 20, 30]), tot = s1 * t + s2 * t;
        return N(R`Två bilar kör mot varandra från två orter som ligger $${tot}$ km från varandra. Den ena kör $${s1}$ km/h och den andra $${s2}$ km/h. Efter hur många timmar möts de?`, t, ['Avståndet mellan bilarna minskar med summan av hastigheterna.', 'Ställ upp en ekvation med t timmar.'], [R`$${s1}t + ${s2}t = ${tot}$`, R`$${s1 + s2}t = ${tot}$`, R`$t = ${t}$`], { efter: 'h' }); }
    ]
  });

  /* ===== Olikheter ===== */
  function olk(x, op) { return R`$x ${op} ${num(x)}$`; }
  function oval(g, op) {
    var flip = { '>': '<', '<': '>', '\\ge': '\\le', '\\le': '\\ge' }[op], c = g !== 0 ? -g : g + 3, d = pick([1, -1, 2]);
    while (g + d === c) d++;
    return [olk(g, op), olk(g, flip), olk(c, op), olk(g + d, op)];
  }
  Plugga.nivaer('ma1/algebra/olikheter', {
    E: [
      function () { var a = rnd(1, 9), b = rnd(2, 15);
        return M(R`Lös olikheten $x + ${a} > ${b}$.`, oval(b - a, '>'), 0, ['Lös som en ekvation: dra bort ' + a + ' från båda sidor.'], [R`$x > ${b} - ${a} = ${num(b - a)}$`]); },
      function () { var a = rnd(2, 6), g = nz(-5, 6);
        return M(R`Lös olikheten $${a}x < ${a * g}$.`, oval(g, '<'), 0, ['Dela med ' + a + '. Ett positivt tal ändrar inte olikhetstecknet.'], [R`$x < \frac{${a * g}}{${a}} = ${num(g)}$`]); },
      function () { var g = rnd(1, 6), v = H.shuffle([g - 2, g - 1, g, g + 1]), ok = v.filter(function (x) { return x > g; })[0];
        return M(R`Vilket av talen uppfyller olikheten $x > ${g}$?`, v.map(function (x) { return '$' + num(x) + '$'; }), v.indexOf(ok), [R`$x > ${g}$ betyder att $x$ ska vara större än $${g}$, inte lika med.`], [R`Bara $${ok}$ är större än $${g}$.`]); },
      function () { var a = rnd(1, 9);
        return M(R`Lös olikheten $-x > ${a}$.`, oval(-a, '<'), 0, ['Multiplicera båda sidor med −1.', 'Vid multiplikation med ett negativt tal vänds olikhetstecknet.'], [R`$-x > ${a}$ ger $x < -${a}$.`]); }
    ],
    C: [
      function () { var c = rnd(1, 4), a = c + rnd(1, 4), g = nz(-4, 6), b = rnd(-5, 9), d = (a - c) * g + b;
        return M(R`Lös olikheten $${a}x ${sgn(b)} ${Math.abs(b)} \ge ${lin(c, d)}$.`, oval(g, '\\ge'), 0, ['Samla x-termerna på vänster sida.'], [R`$${koef(a - c, 'x')} \ge ${num(d - b)}$`, R`$x \ge ${num(g)}$`]); },
      function () { var a = rnd(2, 5), g = nz(-4, 6), b = rnd(1, 9), c = -a * g + b;
        return M(R`Lös olikheten $${b} - ${a}x < ${num(c)}$.`, oval(g, '>'), 0, ['Dra bort ' + b + ' från båda sidor.', 'Dela sedan med −' + a + '. Vad händer med tecknet?'], [R`$-${a}x < ${num(c - b)}$`, R`Dela med $-${a}$ och vänd tecknet: $x > ${num(g)}$`]); },
      function () { var a = rnd(2, 5), b = rnd(1, 6), c = b + a * rnd(3, 8) + rnd(1, a - 1 || 1), n = 0; for (var x = 1; a * x + b < c; x++) n++;
        return N(R`Hur många positiva heltal uppfyller $${a}x + ${b} < ${c}$?`, n, ['Lös olikheten först.', 'Räkna sedan heltalen 1, 2, 3, … som ryms.'], [R`$${a}x < ${c - b}$, så $x < ${num(H.round((c - b) / a, 3))}$`, R`De positiva heltalen är $1, \ldots, ${n}$: $${n}$ stycken.`]); },
      function () { var f1 = rnd(1, 3) * 50, k1 = rnd(3, 6), k2 = k1 + rnd(1, 3), g = Math.floor(f1 / (k2 - k1));
        return N(R`Mobilabonnemang A kostar $${f1}$ kr plus $${k1}$ kr per GB. Abonnemang B kostar $${k2}$ kr per GB och ingen fast avgift. För högst hur många hela GB är B billigare än A?`, (f1 % (k2 - k1) === 0) ? g - 1 : g, ['Ställ upp olikheten: kostnad B < kostnad A.'], [R`$${k2}x < ${f1} + ${k1}x$`, R`$${koef(k2 - k1, 'x')} < ${f1}$, så $x < ${num(H.round(f1 / (k2 - k1), 3))}$`, R`Största heltalet: $${(f1 % (k2 - k1) === 0) ? g - 1 : g}$`], { efter: 'GB' }); }
    ],
    A: [
      function () { var lo = rnd(-3, 3), hi = lo + rnd(3, 6), A = 2 * lo + 1, B = 2 * hi + 1, n = 0;
        for (var x = -20; x <= 20; x++) if (A < 2 * x + 1 && 2 * x + 1 < B) n++;
        return N(R`Hur många heltal $x$ uppfyller $${A} < 2x + 1 < ${B}$?`, n, ['Behandla alla tre delarna på samma sätt.', 'Dra först bort 1, dela sedan med 2.'], [R`$${A - 1} < 2x < ${B - 1}$`, R`$${lo} < x < ${hi}$`, R`Heltalen $${lo + 1}, \ldots, ${hi - 1}$: $${n}$ stycken.`]); },
      function () { var b = rnd(2, 5), c = rnd(1, 6), a = rnd(1, 9), g = b * c - a;
        return M(R`Lös olikheten $\dfrac{x + ${a}}{${b}} \le ${c}$.`, oval(g, '\\le'), 0, ['Multiplicera båda sidor med ' + b + '.'], [R`$x + ${a} \le ${b * c}$`, R`$x \le ${num(g)}$`]); },
      function () { var typ = rnd(0, 2), st = [R`Om $a < b$ så är $-a > -b$.`, R`Om $a < b$ så är $a^2 < b^2$.`, R`Om $a < b$ så är $\frac{1}{a} > \frac{1}{b}$.`];
        var ratt = [0, 1, 1][typ];
        return M(R`Gäller påståendet för alla reella tal $a$ och $b$? ${st[typ]}`, JN, ratt, ['Prova med negativa tal också.'], [[R`Multiplikation med $-1$ vänder alltid olikheten. Påståendet gäller.`], [R`Motexempel: $a = -3$, $b = 1$. Då är $a^2 = 9 > 1 = b^2$.`], [R`Motexempel: $a = -1$, $b = 2$. Då är $\frac{1}{a} = -1 < \frac{1}{2}$.`]][typ], true); },
      function () { var a = rnd(10, 30), b = rnd(2, 5), c = rnd(-10, 5), g = (a - c) / b, n = Math.ceil(g) - 1;
        if (g === Math.round(g)) n = g - 1;
        return N(R`Vilket är det största heltal $x$ som uppfyller $${a} - ${b}x > ${num(c)}$?`, n, ['Lös olikheten. Tänk på tecknet när du delar med ett negativt tal.'], [R`$-${b}x > ${num(c - a)}$`, R`$x < ${num(H.round(g, 3))}$`, R`Största heltalet: $${n}$`]); }
    ]
  });

  /* ===== Linjära funktioner ===== */
  Plugga.nivaer('ma1/funktioner/linjara', {
    E: [
      function () { var k = nz(-5, 5), m = rnd(-6, 6), x1 = rnd(-3, 2), x2 = x1 + rnd(1, 4);
        return N(R`En linje går genom $(${x1}, ${k * x1 + m})$ och $(${x2}, ${k * x2 + m})$. Bestäm lutningen $k$.`, k, [R`$k = \frac{\Delta y}{\Delta x}$`], [R`$k = \frac{${k * x2 + m} - ${par(k * x1 + m)}}{${x2} - ${par(x1)}} = \frac{${k * (x2 - x1)}}{${x2 - x1}} = ${k}$`], { etikett: '$k =$' }); },
      function () { var k = nz(-5, 5), m = nz(-9, 9), x = rnd(-4, 6);
        return N(R`$f(x) = ${lin(k, m)}$. Beräkna $f(${x})$.`, k * x + m, ['Byt ut x mot ' + x + '.'], [R`$f(${x}) = ${k} \cdot ${par(x)} ${sgn(m)} ${Math.abs(m)} = ${k * x + m}$`]); },
      function () { var k = nz(-4, 4), m = nz(-9, 9);
        return F(R`Linjen $y = ${lin(k, m)}$. Ange lutningen och var linjen skär $y$-axeln.`, [['$k =$', k], ['$m =$', m]], 'Fyll i k och m.', [R`I $y = kx + m$ är $k$ lutningen och $m$ skärningen med $y$-axeln.`], [R`$k = ${k}$, $m = ${m}$`]); },
      function () { var k = nz(-4, 4), m = nz(-5, 5), x = rnd(-3, 4), on = Math.random() < 0.5, y = k * x + m + (on ? 0 : pick([-1, 1]));
        return M(R`Ligger punkten $(${x}, ${y})$ på linjen $y = ${lin(k, m)}$?`, JN, on ? 0 : 1, ['Sätt in x-värdet och jämför med y-värdet.'], [R`$${k} \cdot ${par(x)} ${sgn(m)} ${Math.abs(m)} = ${k * x + m}$`, on ? 'Samma som y-värdet, så punkten ligger på linjen.' : R`Det är inte $${y}$, så punkten ligger inte på linjen.`], true); }
    ],
    C: [
      function () { var k = nz(-4, 4), m = rnd(-8, 8), x1 = rnd(-4, 1), x2 = x1 + rnd(2, 5);
        return F(R`Bestäm ekvationen för linjen genom $(${x1}, ${k * x1 + m})$ och $(${x2}, ${k * x2 + m})$ på formen $y = kx + m$.`, [['$k =$', k], ['$m =$', m]], 'Fyll i k och m.', ['Räkna ut k först.', 'Sätt in en av punkterna för att få m.'], [R`$k = \frac{${k * (x2 - x1)}}{${x2 - x1}} = ${k}$`, R`$${k * x1 + m} = ${k} \cdot ${par(x1)} + m$ ger $m = ${m}$`]); },
      function () { var k = nz(-4, 4), x0 = rnd(-4, 4), y0 = rnd(-6, 6), m0 = rnd(-5, 5); while (m0 === y0 - k * x0) m0++;
        return N(R`Linjen $L$ är parallell med $y = ${lin(k, m0)}$ och går genom $(${x0}, ${y0})$. Bestäm $m$ i $L$:s ekvation $y = kx + m$.`, y0 - k * x0, ['Parallella linjer har samma lutning.'], [R`$k = ${k}$`, R`$${y0} = ${k} \cdot ${par(x0)} + m$`, R`$m = ${y0 - k * x0}$`], { etikett: '$m =$' }); },
      function () { var k = nz(-5, 5), m = rnd(-9, 9), x = rnd(-5, 7), c = k * x + m;
        return N(R`$f(x) = ${lin(k, m)}$. För vilket $x$ är $f(x) = ${c}$?`, x, ['Sätt uttrycket lika med ' + c + ' och lös ekvationen.'], [R`$${lin(k, m)} = ${c}$`, R`$${koef(k, 'x')} = ${c - m}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var k = pick([2, 4, 5, -2, -4, -5]), x0 = nz(-4, 4), m = -k * x0;
        return N(R`Var skär linjen $y = ${lin(k, m)}$ $x$-axeln? Ange $x$-koordinaten.`, x0, ['På x-axeln är y = 0.'], [R`$0 = ${lin(k, m)}$`, R`$x = ${x0}$`], { etikett: '$x =$' }); }
    ],
    A: [
      function () { var x = rnd(-3, 4), y = rnd(-5, 5), k1 = nz(-3, 3), k2 = nz(-3, 3); while (k1 === k2) k2 = nz(-3, 3);
        var m1 = y - k1 * x, m2 = y - k2 * x;
        return F(R`Var skär linjerna $y = ${lin(k1, m1)}$ och $y = ${lin(k2, m2)}$ varandra?`, [['$x =$', x], ['$y =$', y]], 'Fyll i skärningspunktens koordinater.', ['I skärningspunkten har båda linjerna samma y.', 'Sätt högerleden lika med varandra.'], [R`$${lin(k1, m1)} = ${lin(k2, m2)}$`, k1 - k2 === 1 ? R`$x = ${x}$` : R`$${koef(k1 - k2, 'x')} = ${m2 - m1}$, $x = ${x}$`, R`$y = ${y}$`]); },
      function () { var p = pick([[1, 2], [1, 3], [2, 3], [3, 2], [-1, 2], [-3, 4]]), k = p[0] / p[1], m = rnd(-3, 4), x2 = p[1] * rnd(1, 2), y2 = m + k * x2;
        return F(R`En linje går genom $(0, ${m})$ och $(${x2}, ${num(y2)})$. Bestäm $k$ och $m$.`, [['$k =$', k], ['$m =$', m]], 'Fyll i k och m. Bråk går bra.', [R`Punkten $(0, ${m})$ ger $m$ direkt.`], [R`$m = ${m}$`, R`$k = \frac{${num(y2)} - ${par(m)}}{${x2}} = ${fr(p[0] * x2 / p[1], x2)}$`]); },
      function () { var f = rnd(3, 6) * 10, p = rnd(10, 20), s = rnd(5, 25), c = f + p * s;
        return N(R`En taxiresa kostar $${f}$ kr i startavgift plus ett fast pris per km. En resa på $${s}$ km kostade $${c}$ kr. Vad kostar en resa på $${s + 10}$ km?`, f + p * (s + 10), ['Ta reda på priset per km först.'], [R`Per km: $\frac{${c} - ${f}}{${s}} = ${p}$ kr`, R`$${f} + ${p} \cdot ${s + 10} = ${f + p * (s + 10)}$ kr`], { efter: 'kr' }); },
      function () { var ks = H.shuffle([nz(-5, 5), nz(-5, 5), nz(-5, 5)]); while (Math.abs(ks[0]) === Math.abs(ks[1]) || Math.abs(ks[1]) === Math.abs(ks[2]) || Math.abs(ks[0]) === Math.abs(ks[2])) ks = [nz(-5, 5), nz(-5, 5), nz(-5, 5)];
        var ms = [nz(-5, 5), nz(-5, 5), nz(-5, 5)], best = 0; for (var i = 1; i < 3; i++) if (Math.abs(ks[i]) > Math.abs(ks[best])) best = i;
        return M('Vilken linje är brantast?', ks.map(function (k, i) { return R`$y = ${lin(k, ms[i])}$`; }), best, ['Brantheten beror på hur stort k är, oavsett tecken.'], [R`Störst $|k|$ har $k = ${ks[best]}$.`]); }
    ]
  });

  /* ===== Exponentialfunktioner ===== */
  Plugga.nivaer('ma1/funktioner/exponentialfunktioner', {
    E: [
      function () { var C = rnd(2, 9) * 10, a = pick([2, 3]), x = rnd(2, 4);
        return N(R`$f(x) = ${C} \cdot ${a}^x$. Beräkna $f(${x})$.`, C * Math.pow(a, x), ['Räkna potensen först.'], [R`$${a}^${x} = ${Math.pow(a, x)}$`, R`$${C} \cdot ${Math.pow(a, x)} = ${C * Math.pow(a, x)}$`]); },
      function () { var p = pick([2, 3, 5, 8, 12, 15]), up = Math.random() < 0.5;
        return N(R`Ett värde ${up ? 'ökar' : 'minskar'} med $${p}\,\%$ per år. Vad är $a$ i $y = C \cdot a^x$?`, up ? 1 + p / 100 : 1 - p / 100, ['a är förändringsfaktorn per år.'], [R`$a = ${up ? '1 + ' : '1 - '}${num(p / 100)} = ${num(up ? 1 + p / 100 : 1 - p / 100)}$`], { etikett: '$a =$', format: TAL }); },
      function () { var a = pick([0.5, 0.8, 0.95, 1.05, 1.2, 2]);
        return M(R`Är funktionen $y = 100 \cdot ${num(a)}^x$ växande eller avtagande?`, ['Växande', 'Avtagande'], a > 1 ? 0 : 1, ['Jämför a med 1.'], [R`$a = ${num(a)} ${a > 1 ? '>' : '<'} 1$, så funktionen är ${a > 1 ? 'växande' : 'avtagande'}.`], true); },
      function () { var C = rnd(2, 50) * 100, a = pick([1.04, 1.1, 0.9, 0.85]);
        return N(R`En population beskrivs av $P(t) = ${C} \cdot ${num(a)}^t$. Hur stor var populationen när $t = 0$?`, C, [R`$a^0 = 1$`], [R`$P(0) = ${C} \cdot 1 = ${C}$`]); }
    ],
    C: [
      function () { var C = rnd(5, 40) * 1000, p = pick([2, 3, 4, 5, 6]), n = rnd(4, 10), v = C * Math.pow(1 + p / 100, n);
        return N(R`$${C}$ kr sätts in på ett konto med $${p}\,\%$ ränta per år. Hur mycket finns det efter $${n}$ år? Avrunda till hela kronor.`, Math.round(v), ['Använd y = C · aˣ.'], [R`$${C} \cdot ${num(1 + p / 100)}^{${n}} \approx ${Math.round(v)}$ kr`], { efter: 'kr', tol: 1.01 }); },
      function () { var a = pick([0.97, 0.92, 0.88, 0.85, 0.75]);
        return N(R`En bils värde beskrivs av $V(t) = 250\,000 \cdot ${num(a)}^t$. Med hur många procent minskar värdet per år?`, H.round((1 - a) * 100, 4), ['Hur långt under 1 är förändringsfaktorn?'], [R`$1 - ${num(a)} = ${num(H.round(1 - a, 4))} = ${num(H.round((1 - a) * 100, 4))}\,\%$`], { efter: R`$\%$`, format: PROC }); },
      function () { var C = rnd(2, 20) * 100, a = pick([1.1, 1.2, 1.25, 0.8, 0.9, 1.5]);
        return F(R`En exponentialfunktion $f(x) = C \cdot a^x$ har $f(0) = ${C}$ och $f(1) = ${num(C * a)}$. Bestäm $C$ och $a$.`, [['$C =$', C], ['$a =$', a]], 'Fyll i C och a.', [R`$f(0) = C$.`, R`$f(1) = C \cdot a$.`], [R`$C = ${C}$`, R`$a = \frac{${num(C * a)}}{${C}} = ${num(a)}$`]); },
      function () { var m = pick([80, 160, 200, 400, 640]), n = rnd(2, 4), T = pick([5, 8, 30]);
        return N(R`Ett radioaktivt ämne har halveringstiden $${T}$ år. Från början finns $${m}$ g. Hur mycket finns kvar efter $${n * T}$ år?`, m / Math.pow(2, n), [R`Hur många halveringstider är $${n * T}$ år?`], [R`$${n * T} / ${T} = ${n}$ halveringar`, R`$${m} \cdot \left(\frac{1}{2}\right)^${n} = ${num(m / Math.pow(2, n))}$ g`], { efter: 'g', format: TAL }); }
    ],
    A: [
      function () { var p = pick([4, 6, 8, 10, 12]), n = Math.ceil(Math.log(2) / Math.log(1 + p / 100));
        return N(R`En stad växer med $${p}\,\%$ per år. Efter hur många hela år har invånarantalet fördubblats?`, n, [R`Lös $${num(1 + p / 100)}^x = 2$ genom att prova.`], [R`$${num(1 + p / 100)}^{${n - 1}} \approx ${num(H.round(Math.pow(1 + p / 100, n - 1), 3))}$`, R`$${num(1 + p / 100)}^{${n}} \approx ${num(H.round(Math.pow(1 + p / 100, n), 3))} > 2$`, R`Efter $${n}$ år.`], { efter: 'år' }); },
      function () { var n = rnd(3, 8), C = rnd(2, 9) * 1000, a = pick([2, 3]);
        return N(R`$f(x) = ${C} \cdot ${a}^x$. För vilket $x$ är $f(x) = ${C * Math.pow(a, n)}$?`, n, ['Dela båda sidor med ' + C + ' först.'], [R`$${a}^x = ${Math.pow(a, n)}$`, R`$x = ${n}$`], { etikett: '$x =$' }); },
      function () { var p = pick([3, 4, 5, 6, 8]), n = rnd(5, 10), C = rnd(10, 50) * 100, slut = Math.round(C * Math.pow(1 + p / 100, n));
        var pp = (Math.pow(slut / C, 1 / n) - 1) * 100;
        return N(R`En aktie steg från $${C}$ kr till $${slut}$ kr på $${n}$ år. Med hur många procent steg den i genomsnitt per år? Avrunda till en decimal.`, H.round(pp, 1), [R`Lös $${C} \cdot a^{${n}} = ${slut}$.`, R`$a = \left(\frac{${slut}}{${C}}\right)^{1/${n}}$`], [R`$a = \left(\frac{${slut}}{${C}}\right)^{1/${n}} \approx ${num(H.round(1 + pp / 100, 4))}$`, R`Ungefär $${num(H.round(pp, 1))}\,\%$ per år.`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var k = rnd(20, 60), C = rnd(1, 5) * 100;
        var n = 1; while (C * Math.pow(1.1, n) <= C + k * n) n++;
        return N(R`Konto A börjar på $${C}$ kr och ökar med $${k}$ kr per år. Konto B börjar också på $${C}$ kr men ökar med $10\,\%$ per år. Efter hur många hela år har B för första gången mer än A?`, n, ['A växer linjärt, B exponentiellt.', 'Prova år för år.'], [R`A: $${C} + ${k}x$, B: $${C} \cdot 1{,}1^x$`, R`År $${n - 1}$: A $= ${C + k * (n - 1)}$, B $\approx ${Math.round(C * Math.pow(1.1, n - 1))}$`, R`År $${n}$: A $= ${C + k * n}$, B $\approx ${Math.round(C * Math.pow(1.1, n))}$`], { efter: 'år' }); }
    ]
  });

  /* ===== Definitionsmängd och värdemängd ===== */
  Plugga.nivaer('ma1/funktioner/definitionsmangd', {
    E: [
      function () { var a = nz(-6, 6);
        return M(R`Vad är definitionsmängden för $f(x) = \sqrt{x ${sgn(-a)} ${Math.abs(a)}}$?`, [R`$x \ge ${a}$`, R`$x \ge ${-a}$`, R`$x > ${a}$`, 'Alla reella tal'], 0, ['Det som står under rottecknet får inte vara negativt.'], [R`$x ${sgn(-a)} ${Math.abs(a)} \ge 0$ ger $x \ge ${a}$.`]); },
      function () { var a = nz(-8, 8);
        return N(R`För vilket $x$ är $f(x) = \dfrac{1}{x ${sgn(-a)} ${Math.abs(a)}}$ inte definierad?`, a, ['Man kan inte dela med noll.'], [R`Nämnaren är noll när $x = ${a}$.`], { etikett: '$x =$' }); },
      function () { var c = rnd(-5, 5);
        return M(R`Vad är värdemängden för $f(x) = x^2 ${sgn(c)} ${Math.abs(c)}$?`, [R`$y \ge ${c}$`, R`$y \le ${c}$`, 'Alla reella tal', R`$y \ge ${c === 0 ? 1 : 0}$`], 0, [R`$x^2$ är aldrig negativt. Vilket är det minsta värdet?`], [R`$x^2 \ge 0$, så $f(x) \ge ${c}$.`]); },
      function () { var k = rnd(2, 5), m = nz(-3, 5), b = rnd(2, 6);
        return N(R`$f(x) = ${k}x ${sgn(m)} ${Math.abs(m)}$ där $0 \le x \le ${b}$. Vilket är det största värdet i värdemängden?`, k * b + m, ['Funktionen är växande. Var blir den störst?'], [R`$f(${b}) = ${k} \cdot ${b} ${sgn(m)} ${Math.abs(m)} = ${k * b + m}$`]); }
    ],
    C: [
      function () { var a = rnd(1, 9);
        return M(R`Vad är definitionsmängden för $f(x) = \sqrt{${a} - x}$?`, [R`$x \le ${a}$`, R`$x \ge ${a}$`, R`$x \ge -${a}$`, R`$x < ${a}$`], 0, ['Lös olikheten ' + a + ' − x ≥ 0.'], [R`$${a} - x \ge 0$ ger $x \le ${a}$.`]); },
      function () { var k = nz(-4, 4), m = rnd(-5, 5), p = rnd(-3, 1), q = p + rnd(2, 5), lo = Math.min(k * p, k * q) + m, hi = Math.max(k * p, k * q) + m;
        return F(R`$f(x) = ${lin(k, m)}$ har definitionsmängden $${p} \le x \le ${q}$. Bestäm värdemängden.`, [['minsta', lo], ['största', hi]], 'Fyll i minsta och största värde.', ['En linjär funktion har sina extremvärden i ändpunkterna.'], [R`$f(${p}) = ${k * p + m}$, $f(${q}) = ${k * q + m}$`, R`Värdemängd: $${lo} \le y \le ${hi}$`]); },
      function () { var a = rnd(1, 6);
        return N(R`$f(x) = \dfrac{5}{x^2 - ${a * a}}$. För hur många reella $x$ är $f$ inte definierad?`, 2, ['När blir nämnaren noll?', R`Lös $x^2 = ${a * a}$.`], [R`$x^2 = ${a * a}$ ger $x = ${a}$ och $x = -${a}$.`, 'Två värden.']); },
      function () { var a = nz(-4, 4), c = rnd(-5, 5);
        return N(R`Vilket är det minsta värdet i värdemängden för $f(x) = (x ${sgn(-a)} ${Math.abs(a)})^2 ${sgn(c)} ${Math.abs(c)}$?`, c, ['En kvadrat är aldrig negativ.', 'När är parentesen noll?'], [R`$(x ${sgn(-a)} ${Math.abs(a)})^2 \ge 0$, med likhet när $x = ${a}$.`, R`Minsta värde: $${c}$`]); }
    ],
    A: [
      function () { var a = nz(-4, 2), b = a + rnd(2, 8);
        return M(R`Vad är definitionsmängden för $f(x) = \sqrt{x ${sgn(-a)} ${Math.abs(a)}} + \sqrt{${b} - x}$?`, [R`$${a} \le x \le ${b}$`, R`$x \ge ${a}$`, R`$x \le ${b}$`, R`$${a} < x < ${b}$`], 0, ['Båda rötterna måste vara definierade samtidigt.'], [R`Första roten: $x \ge ${a}$. Andra: $x \le ${b}$.`, R`Båda: $${a} \le x \le ${b}$`]); },
      function () { var a = rnd(-5, 5);
        return M(R`Vad är definitionsmängden för $f(x) = \dfrac{1}{\sqrt{x ${sgn(-a)} ${Math.abs(a)}}}$?`, [R`$x > ${a}$`, R`$x \ge ${a}$`, R`$x \neq ${a}$`, 'Alla reella tal'], 0, ['Roten måste vara definierad.', 'Nämnaren får inte vara noll.'], [R`Under roten: $x \ge ${a}$. Men roten får inte vara $0$, så $x \neq ${a}$.`, R`Svar: $x > ${a}$`]); },
      function () { var a = nz(-4, 4), b = rnd(-3, 9);
        return N(R`Vilket är det största värdet i värdemängden för $f(x) = ${b} - (x ${sgn(-a)} ${Math.abs(a)})^2$?`, b, ['Kvadraten är alltid noll eller positiv.', 'Vad drar du bort som minst?'], [R`$(x ${sgn(-a)} ${Math.abs(a)})^2 \ge 0$, så $f(x) \le ${b}$.`, R`Likhet när $x = ${a}$. Största värde: $${b}$`]); },
      function () { var o = rnd(5, 15) * 4;
        return F(R`En rektangel har omkretsen $${o}$ cm. Bredden är $x$ cm och arean är $A(x) = x(${o / 2} - x)$. Vilken definitionsmängd är rimlig?`, [['$x >$', 0], ['$x <$', o / 2]], 'Fyll i den nedre och övre gränsen.', ['Både bredden och längden måste vara positiva.'], [R`Bredd $x > 0$ och längd $${o / 2} - x > 0$.`, R`Alltså $0 < x < ${o / 2}$.`]); }
    ]
  });

  /* ===== Upprepade procentuella förändringar ===== */
  Plugga.nivaer('ma1/procent/flera-steg', {
    E: [
      function () { var p = pick([10, 20, 25]), q = pick([10, 20, 50]), n = rnd(2, 10) * 100;
        return N(R`Ett pris på $${n}$ kr höjs med $${p}\,\%$ och sedan med $${q}\,\%$. Vad blir priset?`, H.round(n * (1 + p / 100) * (1 + q / 100), 2), ['Multiplicera med båda förändringsfaktorerna.'], [R`$${n} \cdot ${num(1 + p / 100)} \cdot ${num(1 + q / 100)} = ${num(H.round(n * (1 + p / 100) * (1 + q / 100), 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var p = pick([10, 20, 25, 50]), n = rnd(4, 20) * 100;
        return N(R`En vara på $${n}$ kr sänks med $${p}\,\%$ två gånger i rad. Vad kostar den till slut?`, H.round(n * Math.pow(1 - p / 100, 2), 2), ['Den andra sänkningen räknas på det nya priset.'], [R`$${n} \cdot ${num(1 - p / 100)}^2 = ${num(H.round(n * Math.pow(1 - p / 100, 2), 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var p = pick([5, 10, 20]), q = pick([10, 20, 30]);
        return N(R`Vilken förändringsfaktor motsvarar en ökning med $${p}\,\%$ följd av en minskning med $${q}\,\%$?`, H.round((1 + p / 100) * (1 - q / 100), 4), ['Multiplicera förändringsfaktorerna.'], [R`$${num(1 + p / 100)} \cdot ${num(1 - q / 100)} = ${num(H.round((1 + p / 100) * (1 - q / 100), 4))}$`], { format: TAL }); },
      function () { var p = pick([2, 3, 5]), n = pick([2, 3]), C = rnd(1, 9) * 1000;
        return N(R`En lön på $${C}$ kr höjs med $${p}\,\%$ varje år i $${n}$ år. Vad blir lönen? Avrunda till hela kronor.`, Math.round(C * Math.pow(1 + p / 100, n)), ['Samma faktor används varje år.'], [R`$${C} \cdot ${num(1 + p / 100)}^${n} \approx ${Math.round(C * Math.pow(1 + p / 100, n))}$ kr`], { efter: 'kr', tol: 1.01 }); }
    ],
    C: [
      function () { var p = pick([10, 20, 30, 50]), q = pick([10, 20, 40]), up = Math.random() < 0.5;
        var f = (1 + (up ? p : -p) / 100) * (1 + (up ? -q : q) / 100), ch = H.round((f - 1) * 100, 2);
        return N(R`Ett pris ${up ? 'höjs' : 'sänks'} först med $${p}\,\%$ och ${up ? 'sänks' : 'höjs'} sedan med $${q}\,\%$. Hur många procent har priset ändrats totalt? (Svara med minus om det har minskat.)`, ch, ['Multiplicera faktorerna och jämför med 1.'], [R`$${num(1 + (up ? p : -p) / 100)} \cdot ${num(1 + (up ? -q : q) / 100)} = ${num(H.round(f, 4))}$`, R`Förändring: $${num(ch)}\,\%$`], { efter: R`$\%$`, format: PROC }); },
      function () { var p = pick([10, 20, 25]), q = pick([10, 20]), C = rnd(2, 10) * 100, slut = C * (1 + p / 100) * (1 - q / 100);
        return N(R`Ett pris höjdes med $${p}\,\%$ och sänktes sedan med $${q}\,\%$. Nu är det $${num(slut)}$ kr. Vad var priset från början?`, C, ['Total faktor gånger ursprungspriset ger slutpriset.'], [R`Total faktor: $${num(1 + p / 100)} \cdot ${num(1 - q / 100)} = ${num((1 + p / 100) * (1 - q / 100))}$`, R`$${num(slut)} / ${num((1 + p / 100) * (1 - q / 100))} = ${C}$ kr`], { efter: 'kr' }); },
      function () { var a = pick([10, 20]), b = pick([5, 10]), c = pick([10, 20, 25]), C = rnd(2, 8) * 1000;
        var v = H.round(C * (1 + a / 100) * (1 - b / 100) * (1 + c / 100), 2);
        return N(R`Ett hus värderas till $${C}$ tkr. Värdet ökar $${a}\,\%$ första året, minskar $${b}\,\%$ andra året och ökar $${c}\,\%$ tredje året. Vad är värdet då?`, v, ['Multiplicera med tre förändringsfaktorer.'], [R`$${C} \cdot ${num(1 + a / 100)} \cdot ${num(1 - b / 100)} \cdot ${num(1 + c / 100)} = ${num(v)}$ tkr`], { efter: 'tkr', format: TAL }); },
      function () { var p = pick([20, 25, 50]), q = H.round(100 * (1 - 1 / (1 + p / 100)), 1);
        return N(R`Ett pris höjs med $${p}\,\%$. Hur många procent måste det sänkas för att bli som förut? Avrunda till en decimal.`, q, [R`Vilken faktor $f$ gör att $${num(1 + p / 100)} \cdot f = 1$?`], [R`$f = \frac{1}{${num(1 + p / 100)}} \approx ${num(H.round(1 / (1 + p / 100), 4))}$`, R`Sänkning: $\approx ${num(q)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); }
    ],
    A: [
      function () { var a = pick([10, 20, 30]), b = pick([5, 15, 25]), m = H.round((Math.sqrt((1 + a / 100) * (1 + b / 100)) - 1) * 100, 1);
        return N(R`Ett pris ökade $${a}\,\%$ ena året och $${b}\,\%$ andra året. Vilken genomsnittlig procentuell ökning per år motsvarar det? Avrunda till en decimal.`, m, ['Det är inte medelvärdet av procentsatserna.', R`Sök $a$ så att $a^2 = ${num(1 + a / 100)} \cdot ${num(1 + b / 100)}$.`], [R`$a^2 = ${num((1 + a / 100) * (1 + b / 100))}$`, R`$a = \sqrt{${num((1 + a / 100) * (1 + b / 100))}} \approx ${num(H.round(1 + m / 100, 4))}$`, R`Ungefär $${num(m)}\,\%$ per år.`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var p = pick([5, 8, 10, 15, 20]), n = Math.ceil(Math.log(0.5) / Math.log(1 - p / 100));
        return N(R`En sjö förlorar $${p}\,\%$ av sitt vatten varje månad. Efter hur många hela månader har mer än hälften försvunnit?`, n, [R`Sök minsta $n$ så att $${num(1 - p / 100)}^n < 0{,}5$.`], [R`$${num(1 - p / 100)}^{${n - 1}} \approx ${num(H.round(Math.pow(1 - p / 100, n - 1), 3))}$`, R`$${num(1 - p / 100)}^{${n}} \approx ${num(H.round(Math.pow(1 - p / 100, n), 3))} < 0{,}5$`], { efter: 'månader' }); },
      function () { var p = pick([20, 30]), q = pick([10, 15]), n = 2;
        var A = 1 - p / 100, B = Math.pow(1 - q / 100, n);
        return M(R`Butik A sänker priset med $${p}\,\%$ en gång. Butik B sänker samma pris med $${q}\,\%$ två gånger i rad. Var blir varan billigast?`, ['A', 'B', 'Lika'], A < B ? 0 : A > B ? 1 : 2, ['Jämför förändringsfaktorerna.'], [R`A: $${num(A)}$`, R`B: $${num(1 - q / 100)}^2 = ${num(H.round(B, 4))}$`, R`Lägst faktor ger billigast: ${A < B ? 'A' : A > B ? 'B' : 'lika'}.`], true); },
      function () { var p = pick([3, 5, 7]), n = pick([5, 10]), t = H.round((Math.pow(1 + p / 100, n) - 1) * 100, 1);
        return N(R`En kostnad ökar med $${p}\,\%$ per år i $${n}$ år. Hur många procent har den ökat totalt? Avrunda till en decimal.`, t, ['Den totala faktorn är faktorn per år upphöjt till antalet år.'], [R`$${num(1 + p / 100)}^{${n}} \approx ${num(H.round(Math.pow(1 + p / 100, n), 4))}$`, R`Total ökning: $\approx ${num(t)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); }
    ]
  });

  /* ===== Rätvinklig trigonometri ===== */
  var VTOL = 0.51, LTOL = 0.06, CM = { efter: 'cm' };
  Plugga.nivaer('ma1/trigonometri/ratvinklig', {
    E: [
      function () { var c = rnd(5, 20), v = rnd(20, 70), x = c * Math.sin(rad(v));
        return N(R`I en rätvinklig triangel är hypotenusan $${c}$ cm och vinkeln $v = ${v}^\circ$. Hur lång är kateten mitt emot $v$? Avrunda till en decimal.`, H.round(x, 1), [R`$\sin v = \frac{\text{motstående}}{\text{hypotenusa}}$`], [R`$x = ${c} \cdot \sin ${v}^\circ \approx ${num(H.round(x, 1))}$ cm`], { efter: 'cm', tol: LTOL, format: EN_DEC }); },
      function () { var c = rnd(5, 20), v = rnd(20, 70), x = c * Math.cos(rad(v));
        return N(R`I en rätvinklig triangel är hypotenusan $${c}$ cm och vinkeln $v = ${v}^\circ$. Hur lång är kateten som ligger intill $v$? Avrunda till en decimal.`, H.round(x, 1), [R`$\cos v = \frac{\text{närliggande}}{\text{hypotenusa}}$`], [R`$x = ${c} \cdot \cos ${v}^\circ \approx ${num(H.round(x, 1))}$ cm`], { efter: 'cm', tol: LTOL, format: EN_DEC }); },
      function () { var a = rnd(3, 15), v = rnd(20, 65), x = a * Math.tan(rad(v));
        return N(R`I en rätvinklig triangel är kateten intill vinkeln $v = ${v}^\circ$ lika med $${a}$ cm. Hur lång är den motstående kateten? Avrunda till en decimal.`, H.round(x, 1), [R`$\tan v = \frac{\text{motstående}}{\text{närliggande}}$`], [R`$x = ${a} \cdot \tan ${v}^\circ \approx ${num(H.round(x, 1))}$ cm`], { efter: 'cm', tol: LTOL, format: EN_DEC }); },
      function () { var t = rnd(0, 2), namn = ['sin', 'cos', 'tan'][t];
        return M('Vilket förhållande är $\\' + namn + '\\,v$ i en rätvinklig triangel?', [R`$\frac{\text{motstående katet}}{\text{hypotenusa}}$`, R`$\frac{\text{närliggande katet}}{\text{hypotenusa}}$`, R`$\frac{\text{motstående katet}}{\text{närliggande katet}}$`], t, ['Tänk på SOH CAH TOA.'], [[R`$\sin v$ = motstående / hypotenusa`, R`$\cos v$ = närliggande / hypotenusa`, R`$\tan v$ = motstående / närliggande`][t]], true); }
    ],
    C: [
      function () { var c = rnd(8, 20), a = rnd(2, c - 2), v = deg(Math.asin(a / c));
        return N(R`I en rätvinklig triangel är hypotenusan $${c}$ cm och kateten mitt emot vinkeln $v$ är $${a}$ cm. Hur stor är $v$? Avrunda till heltal.`, Math.round(v), [R`$\sin v = \frac{${a}}{${c}}$`, R`Använd $\sin^{-1}$ på räknaren.`], [R`$v = \sin^{-1}\left(\frac{${a}}{${c}}\right) \approx ${Math.round(v)}^\circ$`], { efter: R`$^\circ$`, tol: VTOL }); },
      function () { var a = rnd(3, 12), v = rnd(25, 65), c = a / Math.sin(rad(v));
        return N(R`Kateten mitt emot vinkeln $${v}^\circ$ är $${a}$ cm. Hur lång är hypotenusan? Avrunda till en decimal.`, H.round(c, 1), [R`$\sin ${v}^\circ = \frac{${a}}{c}$`, 'Lös ut c.'], [R`$c = \frac{${a}}{\sin ${v}^\circ} \approx ${num(H.round(c, 1))}$ cm`], { efter: 'cm', tol: LTOL, format: EN_DEC }); },
      function () { var p = pick([[5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [6, 8, 10], [20, 21, 29]]);
        return N(R`En rätvinklig triangel har hypotenusan $${p[2]}$ cm och en katet $${p[0]}$ cm. Hur lång är den andra kateten?`, p[1], [R`Pythagoras sats: $a^2 + b^2 = c^2$.`], [R`$b^2 = ${p[2]}^2 - ${p[0]}^2 = ${p[2] * p[2] - p[0] * p[0]}$`, R`$b = ${p[1]}$ cm`], { efter: 'cm' }); },
      function () { var L = rnd(4, 9), v = rnd(60, 80), h = L * Math.sin(rad(v));
        return N(R`En stege som är $${L}$ m lång står lutad mot en vägg och bildar vinkeln $${v}^\circ$ med marken. Hur högt upp på väggen når stegen? Avrunda till en decimal.`, H.round(h, 1), ['Rita en figur. Stegen är hypotenusan.'], [R`$h = ${L} \cdot \sin ${v}^\circ \approx ${num(H.round(h, 1))}$ m`], { efter: 'm', tol: LTOL, format: EN_DEC }); }
    ],
    A: [
      function () { var a = rnd(3, 12), b = rnd(3, 12), v = deg(Math.atan(a / b));
        return N(R`En rätvinklig triangel har kateterna $${a}$ cm och $${b}$ cm. Hur stor är vinkeln mitt emot kateten $${a}$ cm? Avrunda till heltal.`, Math.round(v), ['Vilket förhållande använder båda kateterna?'], [R`$\tan v = \frac{${a}}{${b}}$`, R`$v = \tan^{-1}\left(\frac{${a}}{${b}}\right) \approx ${Math.round(v)}^\circ$`], { efter: R`$^\circ$`, tol: VTOL }); },
      function () { var c = rnd(6, 15), v = rnd(25, 65), A = c * Math.sin(rad(v)) * c * Math.cos(rad(v)) / 2;
        return N(R`En rätvinklig triangel har hypotenusan $${c}$ cm och en spetsig vinkel $${v}^\circ$. Hur stor är arean? Avrunda till en decimal.`, H.round(A, 1), ['Räkna ut båda kateterna först.', 'Arean är katet gånger katet delat med 2.'], [R`Kateter: $${c} \sin ${v}^\circ \approx ${num(H.round(c * Math.sin(rad(v)), 3))}$ och $${c} \cos ${v}^\circ \approx ${num(H.round(c * Math.cos(rad(v)), 3))}$`, R`Area $\approx ${num(H.round(A, 1))}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$`, tol: 0.11, format: EN_DEC }); },
      function () { var d = rnd(10, 40), v = rnd(20, 50), o = pick([1.5, 1.6, 1.7]), h = d * Math.tan(rad(v)) + o;
        return N(R`Du står $${d}$ m från ett träd. Ögonen är $${num(o)}$ m över marken och du ser toppen i vinkeln $${v}^\circ$ över horisontalplanet. Hur högt är trädet? Avrunda till en decimal.`, H.round(h, 1), ['Rita en rätvinklig triangel från ögonen till toppen.', 'Glöm inte ögonhöjden.'], [R`$${d} \cdot \tan ${v}^\circ \approx ${num(H.round(d * Math.tan(rad(v)), 2))}$ m`, R`$+ ${num(o)} \approx ${num(H.round(h, 1))}$ m`], { efter: 'm', tol: LTOL, format: EN_DEC }); },
      function () { var s = rnd(6, 15), b = rnd(4, 2 * s - 2), v = deg(Math.acos(b / 2 / s));
        return N(R`En likbent triangel har de lika långa sidorna $${s}$ cm och basen $${b}$ cm. Hur stora är basvinklarna? Avrunda till heltal.`, Math.round(v), ['Dra höjden mot basen. Den delar triangeln i två rätvinkliga.', 'Halva basen är närliggande katet.'], [R`$\cos v = \frac{${num(b / 2)}}{${s}}$`, R`$v \approx ${Math.round(v)}^\circ$`], { efter: R`$^\circ$`, tol: VTOL }); }
    ]
  });

  /* ===== Vektorer ===== */
  function vek(a, b) { return '(' + a + ', ' + b + ')'; }
  Plugga.nivaer('ma1/trigonometri/vektorer', {
    E: [
      function () { var a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6);
        return F(R`$\vec u = ${vek(a, b)}$ och $\vec v = ${vek(c, d)}$. Beräkna $\vec u + \vec v$.`, [['$x$:', a + c], ['$y$:', b + d]], 'Fyll i x- och y-koordinaten.', ['Addera koordinat för koordinat.'], [R`$(${a} + ${par(c)}, ${b} + ${par(d)}) = ${vek(a + c, b + d)}$`]); },
      function () { var p = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 5, 13]]), s1 = pick([1, -1]), s2 = pick([1, -1]);
        return N(R`Beräkna längden av $\vec u = ${vek(s1 * p[0], s2 * p[1])}$.`, p[2], [R`$|\vec u| = \sqrt{x^2 + y^2}$`], [R`$\sqrt{${p[0] * p[0]} + ${p[1] * p[1]}} = \sqrt{${p[2] * p[2]}} = ${p[2]}$`]); },
      function () { var k = nz(-4, 4), a = nz(-6, 6), b = nz(-6, 6);
        return F(R`$\vec u = ${vek(a, b)}$. Beräkna $${k}\vec u$.`, [['$x$:', k * a], ['$y$:', k * b]], 'Fyll i x- och y-koordinaten.', ['Multiplicera båda koordinaterna med ' + k + '.'], [R`$${vek(k + ' \\cdot ' + par(a), k + ' \\cdot ' + par(b))} = ${vek(k * a, k * b)}$`]); },
      function () { var x1 = rnd(-5, 5), y1 = rnd(-5, 5), x2 = rnd(-5, 5), y2 = rnd(-5, 5); while (x1 === x2 && y1 === y2) x2++;
        return F(R`$A = ${vek(x1, y1)}$ och $B = ${vek(x2, y2)}$. Bestäm vektorn $\overrightarrow{AB}$.`, [['$x$:', x2 - x1], ['$y$:', y2 - y1]], 'Fyll i x- och y-koordinaten.', ['Slutpunkt minus startpunkt.'], [R`$\overrightarrow{AB} = (${x2} - ${par(x1)}, ${y2} - ${par(y1)}) = ${vek(x2 - x1, y2 - y1)}$`]); }
    ],
    C: [
      function () { var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), s = rnd(2, 4), t = nz(-3, 3);
        return F(R`$\vec u = ${vek(a, b)}$ och $\vec v = ${vek(c, d)}$. Beräkna $${s}\vec u ${sgn(t)} ${Math.abs(t) === 1 ? '' : Math.abs(t)}\vec v$.`, [['$x$:', s * a + t * c], ['$y$:', s * b + t * d]], 'Fyll i x- och y-koordinaten.', ['Multiplicera först, addera sedan.'], [R`$${s}\vec u = ${vek(s * a, s * b)}$, $${t}\vec v = ${vek(t * c, t * d)}$`, R`Summa: $${vek(s * a + t * c, s * b + t * d)}$`]); },
      function () { var a = nz(-7, 7), b = nz(-7, 7), L = Math.sqrt(a * a + b * b); while (L === Math.round(L)) { b = nz(-7, 7); L = Math.sqrt(a * a + b * b); }
        return N(R`Beräkna längden av $\vec u = ${vek(a, b)}$. Avrunda till en decimal.`, H.round(L, 1), [R`$|\vec u| = \sqrt{x^2 + y^2}$`], [R`$\sqrt{${a * a} + ${b * b}} = \sqrt{${a * a + b * b}} \approx ${num(H.round(L, 1))}$`], { tol: 0.051, format: EN_DEC }); },
      function () { var x1 = rnd(-5, 5), y1 = rnd(-5, 5), dx = nz(-6, 6), dy = nz(-6, 6);
        return F(R`$A = ${vek(x1, y1)}$ och $\overrightarrow{AB} = ${vek(dx, dy)}$. Vilka koordinater har $B$?`, [['$x$:', x1 + dx], ['$y$:', y1 + dy]], 'Fyll i B:s koordinater.', [R`$B = A + \overrightarrow{AB}$`], [R`$B = (${x1} + ${par(dx)}, ${y1} + ${par(dy)}) = ${vek(x1 + dx, y1 + dy)}$`]); },
      function () { var a = nz(-4, 4), b = nz(-4, 4), k = nz(-3, 3), par1 = Math.random() < 0.5, c = k * a, d = k * b + (par1 ? 0 : pick([1, -1]));
        return M(R`Är $\vec u = ${vek(a, b)}$ och $\vec v = ${vek(c, d)}$ parallella?`, JN, par1 ? 0 : 1, [R`Parallella vektorer: $\vec v = k\vec u$ för något tal $k$.`], [R`$\frac{${c}}{${a}} = ${num(c / a)}$ och $\frac{${d}}{${b}} = ${num(H.round(d / b, 3))}$`, par1 ? 'Samma kvot, alltså parallella.' : 'Olika kvoter, alltså inte parallella.'], true); }
    ],
    A: [
      function () { var a = nz(-4, 4), b = nz(-4, 4), c = nz(-6, 6), d = nz(-6, 6), k = nz(-4, 4); c = -k * a;
        return N(R`$\vec u = ${vek(a, b)}$ och $\vec v = ${vek(c, d)}$. För vilket $k$ blir $x$-koordinaten i $k\vec u + \vec v$ lika med $0$?`, k, ['Skriv x-koordinaten med k.'], [R`$x$: $${a}k + ${par(c)} = 0$`, R`$k = ${k}$`], { etikett: '$k =$' }); },
      function () { var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), dx = a - c, dy = b - d, L = Math.sqrt(dx * dx + dy * dy);
        return N(R`$\vec u = ${vek(a, b)}$ och $\vec v = ${vek(c, d)}$. Beräkna $|\vec u - \vec v|$. Avrunda till en decimal.`, H.round(L, 1), ['Räkna ut vektorn u − v först.'], [R`$\vec u - \vec v = ${vek(dx, dy)}$`, R`$\sqrt{${dx * dx} + ${dy * dy}} \approx ${num(H.round(L, 1))}$`], { tol: 0.051, format: EN_DEC }); },
      function () { var s = nz(-3, 3), t = nz(-3, 3), u = [1, 2], v = [3, -1], w = [s * u[0] + t * v[0], s * u[1] + t * v[1]];
        return F(R`$\vec u = (1, 2)$ och $\vec v = (3, -1)$. Bestäm $s$ och $t$ så att $s\vec u + t\vec v = ${vek(w[0], w[1])}$.`, [['$s =$', s], ['$t =$', t]], 'Fyll i s och t.', ['Skriv ett ekvationssystem: ett för x och ett för y.'], [R`$x$: $s + 3t = ${w[0]}$, $y$: $2s - t = ${w[1]}$`, R`Lösning: $s = ${s}$, $t = ${t}$`]); },
      function () { var p = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), sw = Math.random() < 0.5, kand = sw ? p[1] : p[0], kand2 = sw ? p[0] : p[1];
        return N(R`Vektorn $(t, ${kand2})$ har längden $${p[2]}$. Bestäm $t$ om $t > 0$.`, kand, [R`$t^2 + ${kand2}^2 = ${p[2]}^2$`], [R`$t^2 = ${p[2] * p[2]} - ${kand2 * kand2} = ${kand * kand}$`, R`$t = ${kand}$`], { etikett: '$t =$' }); }
    ]
  });

  /* ===== Komplementhändelse ===== */
  Plugga.nivaer('ma1/sannolikhet/komplement', {
    E: [
      function () { var p = pick([0.15, 0.2, 0.35, 0.4, 0.62, 0.85]);
        return N(R`Sannolikheten att det snöar i morgon är $${num(p)}$. Vad är sannolikheten att det inte snöar?`, H.round(1 - p, 4), [R`$P(\text{inte } A) = 1 - P(A)$`], [R`$1 - ${num(p)} = ${num(H.round(1 - p, 4))}$`], { format: TAL, etikett: '$P =$' }); },
      function () { var n = rnd(1, 6);
        return N(R`Du kastar en tärning. Vad är sannolikheten att inte få en ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'][n - 1]}?`, 5 / 6, ['Komplementet till att få en viss siffra.'], [R`$1 - \frac{1}{6} = \frac{5}{6}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var n = rnd(2, 4);
        return N(R`Du singlar en slant $${n}$ gånger. Vad är sannolikheten att få minst en krona?`, 1 - Math.pow(0.5, n), ['Komplementet till minst en krona är ingen krona alls.'], [R`Ingen krona: $\left(\frac{1}{2}\right)^${n} = \frac{1}{${Math.pow(2, n)}}$`, R`Minst en: $1 - \frac{1}{${Math.pow(2, n)}} = \frac{${Math.pow(2, n) - 1}}{${Math.pow(2, n)}}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var f = pick([['ett hjärter', 13], ['en kung', 4], ['ett klätt kort (knekt, dam eller kung)', 12]]);
        return N(R`Du drar ett kort ur en vanlig kortlek med $52$ kort. Vad är sannolikheten att det inte är ${f[0]}?`, 1 - f[1] / 52, ['Räkna sannolikheten för händelsen först.'], [R`$P = \frac{${f[1]}}{52}$`, R`Inte: $1 - \frac{${f[1]}}{52} = ${fr(52 - f[1], 52)}$`], { format: BRAK, etikett: '$P =$' }); }
    ],
    C: [
      function () { var n = rnd(3, 6), v = 1 - Math.pow(5 / 6, n);
        return N(R`Du kastar en tärning $${n}$ gånger. Vad är sannolikheten att få minst en sexa? Avrunda till tre decimaler.`, H.round(v, 3), ['Räkna sannolikheten för ingen sexa.'], [R`$1 - \left(\frac{5}{6}\right)^${n} \approx ${num(H.round(v, 3))}$`], { tol: 0.0011, format: TRE_DEC, etikett: R`$P \approx$` }); },
      function () { var p = pick([0.9, 0.95, 0.98, 0.99]), n = rnd(3, 6), v = 1 - Math.pow(p, n);
        return N(R`En maskin har $${n}$ delar. Varje del fungerar med sannolikheten $${num(p)}$, oberoende av de andra. Vad är sannolikheten att minst en del går sönder? Avrunda till tre decimaler.`, H.round(v, 3), ['Komplementet: alla delar fungerar.'], [R`Alla fungerar: $${num(p)}^${n} \approx ${num(H.round(Math.pow(p, n), 4))}$`, R`Minst en går sönder: $\approx ${num(H.round(v, 3))}$`], { tol: 0.0011, format: TRE_DEC, etikett: R`$P \approx$` }); },
      function () { var n = rnd(3, 4);
        return N(R`En familj har $${n}$ barn. Anta att pojke och flicka är lika sannolikt. Vad är sannolikheten att minst ett barn är en flicka?`, 1 - Math.pow(0.5, n), ['Komplementet: alla är pojkar.'], [R`$1 - \left(\frac{1}{2}\right)^${n} = \frac{${Math.pow(2, n) - 1}}{${Math.pow(2, n)}}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var p = pick([0.05, 0.1, 0.2]), n = rnd(3, 8), v = 1 - Math.pow(1 - p, n);
        return N(R`Sannolikheten att vinna på en lott är $${num(p)}$. Du köper $${n}$ lotter. Vad är sannolikheten att vinna minst en gång? Avrunda till tre decimaler.`, H.round(v, 3), ['Komplementet: ingen vinst på någon lott.'], [R`Ingen vinst: $${num(1 - p)}^${n} \approx ${num(H.round(Math.pow(1 - p, n), 4))}$`, R`Minst en vinst: $\approx ${num(H.round(v, 3))}$`], { tol: 0.0011, format: TRE_DEC, etikett: R`$P \approx$` }); }
    ],
    A: [
      function () { var g = pick([0.5, 0.75, 0.9]), n = Math.ceil(Math.log(1 - g) / Math.log(5 / 6));
        return N(R`Hur många gånger måste du minst kasta en tärning för att sannolikheten att få minst en sexa ska bli större än $${num(g)}$?`, n, [R`Lös $1 - \left(\frac{5}{6}\right)^n > ${num(g)}$ genom att prova.`], [R`$n = ${n - 1}$: $\approx ${num(H.round(1 - Math.pow(5 / 6, n - 1), 3))}$`, R`$n = ${n}$: $\approx ${num(H.round(1 - Math.pow(5 / 6, n), 3))}$`, R`Minst $${n}$ kast.`], { efter: 'kast' }); },
      function () { var p = [pick([0.6, 0.7, 0.8]), pick([0.5, 0.6, 0.9]), pick([0.3, 0.4, 0.7])], v = 1 - (1 - p[0]) * (1 - p[1]) * (1 - p[2]);
        return N(R`Tre skyttar träffar en tavla med sannolikheterna $${num(p[0])}$, $${num(p[1])}$ och $${num(p[2])}$, oberoende av varandra. Vad är sannolikheten att minst en träffar? Avrunda till tre decimaler.`, H.round(v, 3), ['Komplementet: alla missar.'], [R`Alla missar: $${num(1 - p[0])} \cdot ${num(1 - p[1])} \cdot ${num(H.round(1 - p[2], 2))} = ${num(H.round(1 - v, 4))}$`, R`Minst en träffar: $${num(H.round(v, 3))}$`], { tol: 0.0011, format: TRE_DEC, etikett: R`$P \approx$` }); },
      function () { var n = pick([2, 3]);
        return N(R`Du kastar $${n}$ tärningar. Vad är sannolikheten att inte alla visar samma siffra?`, 1 - 6 / Math.pow(6, n), ['Komplementet: alla visar samma.', 'Hur många utfall har alla lika?'], [R`Alla lika: $\frac{6}{${Math.pow(6, n)}}$`, R`Inte alla lika: $1 - \frac{6}{${Math.pow(6, n)}} = ${fr(Math.pow(6, n) - 6, Math.pow(6, n))}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var p = pick([0.02, 0.05, 0.1]), n = Math.ceil(Math.log(0.5) / Math.log(1 - p));
        return N(R`Sannolikheten att vinna på en lott är $${num(p)}$. Hur många lotter måste du minst köpa för att sannolikheten att vinna minst en gång ska bli större än $0{,}5$?`, n, [R`Lös $1 - ${num(1 - p)}^n > 0{,}5$ genom att prova.`], [R`$n = ${n - 1}$: $\approx ${num(H.round(1 - Math.pow(1 - p, n - 1), 3))}$`, R`$n = ${n}$: $\approx ${num(H.round(1 - Math.pow(1 - p, n), 3))}$`], { efter: 'lotter' }); }
    ]
  });

  /* ===== Beroende händelser ===== */
  function brak(p, q) { return R`\frac{${p}}{${q}}`; }
  Plugga.nivaer('ma1/sannolikhet/beroende', {
    E: [
      function () { var r = rnd(3, 7), b = rnd(2, 6), t = r + b;
        return N(R`En skål har $${r}$ röda och $${b}$ blå godisbitar. Du tar två utan att lägga tillbaka. Vad är sannolikheten att båda är röda?`, r * (r - 1) / (t * (t - 1)), ['Efter första biten är det en röd och en bit totalt mindre.'], [R`$${brak(r, t)} \cdot ${brak(r - 1, t - 1)} = ${fr(r * (r - 1), t * (t - 1))}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(3, 7), b = rnd(2, 6), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ vita kulor. Den första kulan du drog var röd och den läggs inte tillbaka. Vad är sannolikheten att nästa också är röd?`, (r - 1) / (t - 1), ['Hur många kulor, och hur många röda, finns kvar?'], [R`Kvar: $${t - 1}$ kulor, varav $${r - 1}$ röda`, R`$P = ${fr(r - 1, t - 1)}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var p = pick([0.4, 0.5, 0.6, 0.7]), a = pick([0.1, 0.2, 0.3]), b = pick([0.05, 0.1, 0.2]), v = p * a + (1 - p) * b;
        return N(R`Sannolikheten att Ali cyklar till skolan är $${num(p)}$, annars går han. Om han cyklar kommer han sent med sannolikheten $${num(a)}$, om han går med sannolikheten $${num(b)}$. Vad är sannolikheten att han kommer sent?`, H.round(v, 4), ['Rita ett träddiagram.', 'Lägg ihop de två grenar som slutar med sen.'], [R`$${num(p)} \cdot ${num(a)} + ${num(1 - p)} \cdot ${num(b)} = ${num(H.round(v, 4))}$`], { format: TAL, etikett: '$P =$' }); },
      function () { return M('Du drar en kula, lägger tillbaka den och drar igen. Är dragningarna beroende av varandra?', JN, 1, ['Ändras innehållet i påsen mellan dragningarna?'], ['Kulan läggs tillbaka, så påsen är likadan. Dragningarna är oberoende.'], true); }
    ],
    C: [
      function () { var r = rnd(2, 6), b = rnd(2, 6), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ gröna kulor. Du drar två utan återläggning. Vad är sannolikheten att de får olika färg?`, 2 * r * b / (t * (t - 1)), ['Olika färg: röd–grön eller grön–röd.'], [R`$${brak(r, t)} \cdot ${brak(b, t - 1)} + ${brak(b, t)} \cdot ${brak(r, t - 1)} = ${fr(2 * r * b, t * (t - 1))}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var p = pick([0.3, 0.4, 0.6]), a = pick([0.7, 0.8, 0.9]), b = pick([0.2, 0.3, 0.4]), v = p * a + (1 - p) * b;
        return N(R`Sannolikheten att det regnar på lördag är $${num(p)}$. Om det regnar går Mia på bio med sannolikheten $${num(a)}$, annars med sannolikheten $${num(b)}$. Vad är sannolikheten att Mia går på bio?`, H.round(v, 4), ['Två vägar leder till bio. Räkna båda och lägg ihop.'], [R`$${num(p)} \cdot ${num(a)} + ${num(H.round(1 - p, 2))} \cdot ${num(b)} = ${num(H.round(v, 4))}$`], { format: TAL, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), b = rnd(3, 6), t = r + b, v = 1 - b * (b - 1) / (t * (t - 1));
        return N(R`En påse har $${r}$ röda och $${b}$ svarta kulor. Du drar två utan återläggning. Vad är sannolikheten att minst en är röd?`, v, ['Komplementet: ingen röd, alltså två svarta.'], [R`Två svarta: $${brak(b, t)} \cdot ${brak(b - 1, t - 1)} = ${fr(b * (b - 1), t * (t - 1))}$`, R`Minst en röd: $1 - ${fr(b * (b - 1), t * (t - 1))} = ${fr(t * (t - 1) - b * (b - 1), t * (t - 1))}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var f = pick([['ess', 4], ['kungar', 4], ['hjärter', 13]]);
        return N(R`Du drar två kort ur en kortlek med $52$ kort utan återläggning. Vad är sannolikheten att båda är ${f[0]}?`, f[1] * (f[1] - 1) / (52 * 51), ['Efter första kortet är det 51 kort kvar.'], [R`$${brak(f[1], 52)} \cdot ${brak(f[1] - 1, 51)} = ${fr(f[1] * (f[1] - 1), 52 * 51)}$`], { format: BRAK, etikett: '$P =$' }); }
    ],
    A: [
      function () { var p = pick([0.4, 0.5, 0.6]), a = pick([0.3, 0.4]), b = pick([0.1, 0.2]), v = p * a / (p * a + (1 - p) * b);
        return N(R`Sannolikheten att Ella cyklar är $${num(p)}$, annars tar hon bussen. Cyklar hon kommer hon sent med sannolikheten $${num(a)}$, tar hon bussen med sannolikheten $${num(b)}$. En dag kom hon sent. Vad är sannolikheten att hon cyklade? Avrunda till tre decimaler.`, H.round(v, 3), ['Räkna först den totala sannolikheten att komma sent.', 'Hur stor del av den kommer från cykelgrenen?'], [R`Sent: $${num(p)} \cdot ${num(a)} + ${num(1 - p)} \cdot ${num(b)} = ${num(H.round(p * a + (1 - p) * b, 4))}$`, R`$\frac{${num(H.round(p * a, 4))}}{${num(H.round(p * a + (1 - p) * b, 4))}} \approx ${num(H.round(v, 3))}$`], { tol: 0.0011, format: TRE_DEC, etikett: R`$P \approx$` }); },
      function () { var r = rnd(4, 7), b = rnd(2, 5), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar tre utan återläggning. Vad är sannolikheten att alla tre är röda?`, r * (r - 1) * (r - 2) / (t * (t - 1) * (t - 2)), ['Både antalet röda och totalen minskar för varje dragning.'], [R`$${brak(r, t)} \cdot ${brak(r - 1, t - 1)} \cdot ${brak(r - 2, t - 2)} = ${fr(r * (r - 1) * (r - 2), t * (t - 1) * (t - 2))}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 6), b = rnd(2, 6), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två utan återläggning men tittar inte på den första. Vad är sannolikheten att den andra är röd?`, r / t, ['Dela upp i två fall: första röd eller första blå.', 'Jämför svaret med sannolikheten för röd vid första dragningen.'], [R`$${brak(r, t)} \cdot ${brak(r - 1, t - 1)} + ${brak(b, t)} \cdot ${brak(r, t - 1)} = \frac{${r * (r - 1) + b * r}}{${t * (t - 1)}} = ${fr(r, t)}$`, 'Samma som för första kulan. Utan information om den första ändras inget.'], { format: BRAK, etikett: '$P =$' }); },
      function () { var pa = pick([0.5, 0.4]), pb = pick([0.6, 0.3]), ober = Math.random() < 0.5, pab = ober ? H.round(pa * pb, 4) : H.round(pa * pb + 0.1, 4);
        return M(R`$P(A) = ${num(pa)}$, $P(B) = ${num(pb)}$ och $P(A \text{ och } B) = ${num(pab)}$. Är $A$ och $B$ oberoende?`, JN, ober ? 0 : 1, [R`Oberoende betyder $P(A \text{ och } B) = P(A) \cdot P(B)$.`], [R`$P(A) \cdot P(B) = ${num(H.round(pa * pb, 4))}$`, ober ? 'Det stämmer, så händelserna är oberoende.' : R`Det är inte $${num(pab)}$, så händelserna är beroende.`], true); }
    ]
  });
})();
