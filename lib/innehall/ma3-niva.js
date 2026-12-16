/* Nivåindelade uppgifter för Matte 3: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ma3.js räknas som C-nivå. Laddas efter ma3.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.';
  var EN_DEC = 'Svara med en decimal.', TVA_DEC = 'Svara med två decimaler.';
  function uniq(a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(uniq(los)) };
  }
  function F(q, f, format, tips, los, oordnad) {
    var t = { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1], tol: x[2] }; }), format: format, tips: tips, losning: steg(uniq(los)) };
    if (oordnad) t.oordnad = true;
    return t;
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function koef(c, v) { return c === 1 ? v : c === -1 ? '-' + v : num(c) + v; }
  function lin(k, m) { if (k === 0) return num(m); return koef(k, 'x') + (m === 0 ? '' : ' ' + sgn(m) + ' ' + Math.abs(m)); }
  function kv(a, b, c, v) { return H.poly([a, b, c], v || 'x'); }
  function plus(m) { return m === 0 ? '' : ' ' + sgn(m) + ' ' + num(Math.abs(m)); }   // " + 3", " - 3" eller ""
  function rad(v) { return v * Math.PI / 180; }
  function deg(x) { return x * 180 / Math.PI; }
  function d2(x) { return x.toFixed(2).replace('.', '{,}'); }
  function eq(p, q) { var f = frac(p, q); return q === 1 || f === R`\frac{${p}}{${q}}` ? f : R`\frac{${p}}{${q}} = ` + f; }   // a/b = förkortat, utan dubblett
  var ROTTER = 'Fyll i båda lösningarna, i valfri ordning.';
  var TYP = ['Maximipunkt', 'Minimipunkt', 'Terrasspunkt', 'Ingen extrempunkt'];

  /* ===== Rationella uttryck ===== */
  Plugga.nivaer('ma3/algebra/rationella-uttryck', {
    E: [
      function () { var k = rnd(2, 9), m = nz(-9, 9);
        return N(R`Förkorta $\dfrac{${k}x ${sgn(k * m)} ${Math.abs(k * m)}}{${k}}$ och skriv svaret som $x + m$. Vad är $m$?`, m, ['Bryt ut ' + k + ' ur täljaren.'], [R`$${k}x ${sgn(k * m)} ${Math.abs(k * m)} = ${k}(${lin(1, m)})$`, R`Förkorta med $${k}$: $${lin(1, m)}$`], { etikett: '$m =$' }); },
      function () { var a = nz(-9, 9), b = rnd(1, 9);
        return N(R`För vilket värde på $x$ är uttrycket $\dfrac{${b}}{${lin(1, -a)}}$ inte definierat?`, a, ['Man får inte dela med noll.', 'När blir nämnaren noll?'], [R`Nämnaren är noll när $${lin(1, -a)} = 0$`, R`$x = ${a}$`], { etikett: '$x =$' }); },
      function () { var a = nz(-9, 9), t = nz(-6, 6);
        return N(R`Förenkla $\dfrac{${kv(1, a, 0)}}{x}$ och beräkna sedan uttryckets värde för $x = ${t}$.`, t + a, ['Bryt ut x i täljaren och förkorta.'], [R`$${kv(1, a, 0)} = x(${lin(1, a)})$`, R`$\dfrac{x(${lin(1, a)})}{x} = ${lin(1, a)}$`, R`För $x = ${t}$: $${t} ${sgn(a)} ${Math.abs(a)} = ${t + a}$`]); },
      function () { var a = rnd(2, 9), t = nz(-8, 8); while (t === a) t = nz(-8, 8);
        return N(R`Förkorta $\dfrac{x^2 - ${a * a}}{x - ${a}}$ med konjugatregeln och beräkna värdet för $x = ${t}$.`, t + a, ['Konjugatregeln: $a^2 - b^2 = (a + b)(a - b)$'], [R`$x^2 - ${a * a} = (x + ${a})(x - ${a})$`, R`Förkorta: $x + ${a}$`, R`För $x = ${t}$: $${t} + ${a} = ${t + a}$`]); }
    ],
    C: [
      function () { var a = nz(-7, 7), b = nz(-7, 7); while (b === a) b = nz(-7, 7);
        return N(R`Förkorta $\dfrac{${kv(1, a + b, a * b)}}{${lin(1, a)}}$ och skriv svaret som $x + m$. Vad är $m$?`, b, ['Faktorisera täljaren. En faktor ska vara nämnaren.', 'Vilka två tal har summan ' + (a + b) + ' och produkten ' + a * b + '?'], [R`$${kv(1, a + b, a * b)} = (${lin(1, a)})(${lin(1, b)})$`, R`Förkorta: $${lin(1, b)}$, så $m = ${b}$`], { etikett: '$m =$' }); },
      function () { var a = rnd(1, 9), b = nz(-9, 9);
        return N(R`Skriv $\dfrac{${a}}{x} ${sgn(b)} \dfrac{${Math.abs(b)}}{2x}$ som ett enda bråk $\dfrac{c}{2x}$. Vad är $c$?`, 2 * a + b, ['Förläng första bråket med 2.'], [R`$\dfrac{${a}}{x} = \dfrac{${2 * a}}{2x}$`, R`$\dfrac{${2 * a} ${sgn(b)} ${Math.abs(b)}}{2x} = \dfrac{${2 * a + b}}{2x}$`], { etikett: '$c =$' }); },
      function () { var a = rnd(1, 8), b = rnd(1, 8), x = a + 2 * b;
        return N(R`Lös ekvationen $\dfrac{x + ${a}}{x - ${b}} = 2$.`, x, ['Multiplicera båda sidor med nämnaren.', 'Kontrollera att nämnaren inte blir noll.'], [R`$x + ${a} = 2(x - ${b}) = 2x - ${2 * b}$`, R`$x = ${a} + ${2 * b} = ${x}$`, R`Kontroll: nämnaren blir $${x - b} \neq 0$`], { etikett: '$x =$' }); },
      function () { var k = rnd(2, 9), m = rnd(1, 9);
        return N(R`Uttrycket $\dfrac{${k}x - ${k * m}}{${m} - x}$ kan förenklas till ett tal. Vilket?`, -k, ['Bryt ut ' + k + ' i täljaren.', R`Jämför $x - ${m}$ med $${m} - x$.`], [R`$${k}x - ${k * m} = ${k}(x - ${m})$`, R`$${m} - x = -(x - ${m})$`, R`$\dfrac{${k}(x - ${m})}{-(x - ${m})} = -${k}$`]); }
    ],
    A: [
      function () { var a = rnd(2, 8), x = nz(-8, 8); while (x === a) x = nz(-8, 8); var c = x + a;
        return N(R`Lös ekvationen $\dfrac{x^2 - ${a * a}}{x - ${a}} = ${c}$.`, x, ['Förenkla vänster led först.', R`Vilket värde får $x$ inte ha?`], [R`$\dfrac{(x + ${a})(x - ${a})}{x - ${a}} = x + ${a}$ (för $x \neq ${a}$)`, R`$x + ${a} = ${c}$ ger $x = ${x}$`, R`$${x} \neq ${a}$, så lösningen godkänns.`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 5), k = rnd(1, 4), b = a * k, x = k * (a + 1);
        return N(R`Lös ekvationen $\dfrac{1}{x} + \dfrac{1}{${a}x} = \dfrac{1}{${b}}$.`, x, ['Skriv vänster led med gemensam nämnare.', 'Korsmultiplicera.'], [R`$\dfrac{${a}}{${a}x} + \dfrac{1}{${a}x} = \dfrac{${a + 1}}{${a}x}$`, R`$\dfrac{${a + 1}}{${a}x} = \dfrac{1}{${b}}$ ger $${a}x = ${b * (a + 1)}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(1, 6), t = nz(-9, 9); while (Math.abs(t) === a) t = nz(-9, 9);
        return N(R`Förenkla $\dfrac{x^2 - ${a * a}}{${kv(1, 2 * a, a * a)}}$ och beräkna värdet för $x = ${t}$.`, (t - a) / (t + a), ['Faktorisera både täljare och nämnare.', 'Nämnaren är en kvadrat.'], [R`$\dfrac{(x + ${a})(x - ${a})}{(x + ${a})^2} = \dfrac{x - ${a}}{x + ${a}}$`, R`För $x = ${t}$: $\dfrac{${t} - ${a}}{${t} + ${a}} = ${frac(t - a, t + a)}$`], { format: TAL }); },
      function () { var a = rnd(2, 9);
        return M(R`Hur många lösningar har ekvationen $\dfrac{x^2 - ${a * a}}{x - ${a}} = ${2 * a}$?`, ['Ingen', 'En', 'Två', 'Oändligt många'], 0, ['Förenkla vänster led.', 'Vilket x-värde är förbjudet?'], [R`Vänster led är $x + ${a}$ när $x \neq ${a}$.`, R`$x + ${a} = ${2 * a}$ ger $x = ${a}$.`, R`Men $x = ${a}$ gör nämnaren noll. Ekvationen saknar alltså lösning.`]); }
    ]
  });

  /* ===== Absolutbelopp ===== */
  Plugga.nivaer('ma3/algebra/absolutbelopp', {
    E: [
      function () { var a = nz(-12, -1), b = nz(-12, 12);
        return N(R`Beräkna $|${a}| + |${b}|$.`, Math.abs(a) + Math.abs(b), ['Absolutbeloppet är avståndet till noll. Det är aldrig negativt.'], [R`$|${a}| = ${-a}$ och $|${b}| = ${Math.abs(b)}$`, R`$${-a} + ${Math.abs(b)} = ${Math.abs(a) + Math.abs(b)}$`]); },
      function () { var a = rnd(1, 9), b = rnd(a + 2, 18);
        return N(R`Beräkna $|${a} - ${b}|$.`, b - a, ['Räkna först inuti beloppstecknen.'], [R`$${a} - ${b} = ${a - b}$`, R`$|${a - b}| = ${b - a}$`]); },
      function () { var a = rnd(2, 15);
        return F(R`Lös ekvationen $|x| = ${a}$.`, [['$x_1 =$', a], ['$x_2 =$', -a]], ROTTER, ['Vilka tal ligger ' + a + ' steg från noll?'], [R`$x = ${a}$ eller $x = -${a}$`], true); },
      function () { var a = nz(-12, 12), b = nz(-12, 12); while (b === a) b = nz(-12, 12);
        return N(R`Hur långt från varandra ligger talen $${a}$ och $${b}$ på tallinjen?`, Math.abs(a - b), ['Avståndet mellan a och b är |a − b|.'], [R`$|${a} - ${par(b)}| = |${a - b}| = ${Math.abs(a - b)}$`]); }
    ],
    C: [
      function () { var a = nz(-9, 9), b = rnd(1, 12);
        return F(R`Lös ekvationen $|${lin(1, a)}| = ${b}$.`, [['$x_1 =$', b - a], ['$x_2 =$', -b - a]], ROTTER, ['Det som står innanför beloppet är antingen ' + b + ' eller −' + b + '.'], [R`$${lin(1, a)} = ${b}$ eller $${lin(1, a)} = -${b}$`, R`$x = ${b - a}$ eller $x = ${-b - a}$`], true); },
      function () { var r1 = nz(-8, 8), r2 = nz(-8, 8); while (r2 === r1) r2 = nz(-8, 8); var m = r1 + r2, n = Math.abs(r1 - r2);
        return F(R`Lös ekvationen $|2x ${m === 0 ? '' : (m < 0 ? '+ ' + (-m) : '- ' + m)}| = ${n}$.`, [['$x_1 =$', r1], ['$x_2 =$', r2]], ROTTER, ['Dela upp i två fall: uttrycket är ' + n + ' eller −' + n + '.'], [R`$2x = ${m} + ${n}$ eller $2x = ${m} - ${n}$`, R`$x = ${Math.max(r1, r2)}$ eller $x = ${Math.min(r1, r2)}$`], true); },
      function () { var a = nz(-9, 9), b = rnd(1, 9);
        return M(R`Hur många lösningar har ekvationen $|${lin(1, a)}| = -${b}$?`, ['Ingen', 'En', 'Två', 'Oändligt många'], 0, ['Kan ett absolutbelopp vara negativt?'], [R`Ett absolutbelopp är alltid $\ge 0$.`, R`Det kan aldrig bli $-${b}$, så ekvationen saknar lösning.`]); },
      function () { var a = rnd(-9, 5), b = a + rnd(1, 9);
        return N(R`Lös ekvationen $|${lin(1, -a)}| = |${lin(1, -b)}|$.`, (a + b) / 2, ['Ekvationen frågar efter det x som ligger lika långt från ' + a + ' som från ' + b + '.'], [R`$x$ ligger mitt emellan $${a}$ och $${b}$.`, R`$x = \dfrac{${a} + ${par(b)}}{2} = ${num((a + b) / 2)}$`], { format: TAL, etikett: '$x =$' }); }
    ],
    A: [
      function () { var a = nz(-9, 9), b = rnd(1, 9);
        return F(R`Lös olikheten $|${lin(1, -a)}| < ${b}$. Skriv svaret som $c < x < d$.`, [['$c =$', a - b], ['$d =$', a + b]], 'Fyll i c och d.', ['Olikheten betyder att avståndet från x till ' + a + ' är mindre än ' + b + '.'], [R`$-${b} < x ${sgn(-a)} ${Math.abs(a)} < ${b}$`, R`$${a - b} < x < ${a + b}$`]); },
      function () { var k = rnd(1, 6), a = 3 * k;
        return N(R`Lös ekvationen $|x - ${a}| = 2x$.`, k, ['Höger led kan inte vara negativt. Vad betyder det för x?', 'Dela upp i två fall och pröva lösningarna.'], [R`Fall 1: $x - ${a} = 2x$ ger $x = -${a}$. Då blir höger led negativt, så den förkastas.`, R`Fall 2: $x - ${a} = -2x$ ger $3x = ${a}$, $x = ${k}$`, R`Kontroll: $|${k} - ${a}| = ${2 * k} = 2 \cdot ${k}$`], { etikett: '$x =$' }); },
      function () { var a = nz(-9, 9), b = rnd(2, 9);
        return N(R`Hur många heltal $x$ uppfyller $|${lin(1, -a)}| \le ${b}$?`, 2 * b + 1, ['Skriv olikheten som ett intervall.'], [R`$${a - b} \le x \le ${a + b}$`, R`Antal heltal: $${a + b} - ${par(a - b)} + 1 = ${2 * b + 1}$`]); },
      function () { var a = rnd(1, 6), h = rnd(a + 1, a + 6), c = 2 * h;
        return F(R`Lös ekvationen $|x + ${a}| + |x - ${a}| = ${c}$.`, [['$x_1 =$', h], ['$x_2 =$', -h]], ROTTER, [R`Dela upp i intervallen $x < -${a}$, $-${a} \le x \le ${a}$ och $x > ${a}$.`, 'I mittintervallet blir summan konstant.'], [R`$x > ${a}$: $2x = ${c}$ ger $x = ${h}$`, R`$-${a} \le x \le ${a}$: summan är $${2 * a} \neq ${c}$`, R`$x < -${a}$: $-2x = ${c}$ ger $x = -${h}$`], true); }
    ]
  });

  /* ===== Gränsvärden ===== */
  Plugga.nivaer('ma3/algebra/gransvarden', {
    E: [
      function () { var a = nz(-5, 5), b = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to ${a}} (${kv(1, b, 0)})$.`, a * a + b * a, ['Uttrycket är ett polynom. Sätt in x-värdet direkt.'], [R`$${par(a)}^2 ${sgn(b)} ${Math.abs(b)} \cdot ${par(a)} = ${a * a + b * a}$`]); },
      function () { var k = rnd(1, 20), m = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to \infty} \left(\frac{${k}}{x} ${sgn(m)} ${Math.abs(m)}\right)$.`, m, ['Vad händer med ' + k + '/x när x blir mycket stort?'], [R`$\frac{${k}}{x} \to 0$`, R`Gränsvärdet är $${m}$`]); },
      function () { var a = rnd(1, 9), c = rnd(1, 9), b = nz(-9, 9), d = rnd(1, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to \infty} \frac{${lin(a, b)}}{${lin(c, d)}}$.`, a / c, ['Dela täljare och nämnare med x.'], [R`$\frac{${a} ${sgn(b)} \frac{${Math.abs(b)}}{x}}{${c} + \frac{${d}}{x}} \to ${eq(a, c)}$`], { format: TAL }); },
      function () { var m = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to \infty} \left(${m} + \left(\tfrac{1}{2}\right)^x\right)$.`, m, ['Vad händer med en halv gånger sig själv många gånger?'], [R`$\left(\tfrac{1}{2}\right)^x \to 0$ när $x \to \infty$`, R`Gränsvärdet är $${m}$`]); }
    ],
    C: [
      function () { var a = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to ${a}} \frac{x^2 - ${a * a}}{${lin(1, -a)}}$.`, 2 * a, ['Insättning ger 0/0. Faktorisera täljaren.'], [R`$\frac{(${lin(1, a)})(${lin(1, -a)})}{${lin(1, -a)}} = ${lin(1, a)}$ för $x \neq ${a}$`, R`Gränsvärdet: $${a} ${sgn(a)} ${Math.abs(a)} = ${2 * a}$`]); },
      function () { var a = nz(-9, 9), c = rnd(1, 9), b = nz(-9, 9), d = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to \infty} \frac{${kv(a, 0, b)}}{${kv(c, d, 0)}}$.`, a / c, ['Dela täljare och nämnare med x².'], [R`$\frac{${a} ${sgn(b)} \frac{${Math.abs(b)}}{x^2}}{${c} ${sgn(d)} \frac{${Math.abs(d)}}{x}} \to ${frac(a, c)}$`], { format: TAL }); },
      function () { var a = nz(-6, 6);
        return N(R`Beräkna $\displaystyle\lim_{h \to 0} \frac{(${a} + h)^2 - ${par(a)}^2}{h}$.`, 2 * a, ['Utveckla kvadraten i täljaren.', 'Bryt ut h.'], [R`$(${a} + h)^2 - ${a * a} = ${2 * a}h + h^2$`, R`$\frac{${2 * a}h + h^2}{h} = ${2 * a} + h \to ${2 * a}$`]); },
      function () { var a = rnd(1, 9), b = nz(-9, 9), c = rnd(1, 9);
        return N(R`Beräkna $\displaystyle\lim_{x \to \infty} \frac{${lin(a, b)}}{x^2 + ${c}}$.`, 0, ['Vilken grad har täljaren och vilken har nämnaren?'], [R`Dela med $x^2$: $\frac{\frac{${a}}{x} ${sgn(b)} \frac{${Math.abs(b)}}{x^2}}{1 + \frac{${c}}{x^2}}$`, R`Täljaren går mot $0$ och nämnaren mot $1$, så gränsvärdet är $0$.`]); }
    ],
    A: [
      function () { var a = nz(-6, 6), b = nz(-6, 6); while (b === -a) b = nz(-6, 6);
        return N(R`Beräkna $\displaystyle\lim_{x \to ${a}} \frac{${kv(1, b - a, -a * b)}}{${lin(1, -a)}}$.`, a + b, ['Insättning ger 0/0, så nämnaren är en faktor i täljaren.'], [R`$${kv(1, b - a, -a * b)} = (${lin(1, -a)})(${lin(1, b)})$`, R`Förkorta: $${lin(1, b)} \to ${a} ${sgn(b)} ${Math.abs(b)} = ${a + b}$`]); },
      function () { var a = nz(-4, 4);
        return N(R`Beräkna $\displaystyle\lim_{h \to 0} \frac{(${a} + h)^3 - ${par(a)}^3}{h}$.`, 3 * a * a, [R`$(a + h)^3 = a^3 + 3a^2h + 3ah^2 + h^3$`], [R`Täljaren: $${3 * a * a}h ${sgn(3 * a)} ${Math.abs(3 * a)}h^2 + h^3$`, R`Dela med $h$: $${3 * a * a} ${sgn(3 * a)} ${Math.abs(3 * a)}h + h^2 \to ${3 * a * a}$`]); },
      function () { var c = rnd(2, 9), L = nz(-5, 5), d = nz(-9, 9), k = L * c;
        return N(R`Bestäm konstanten $k$ så att $\displaystyle\lim_{x \to \infty} \frac{kx^2 + 1}{${kv(c, d, 0)}} = ${L}$.`, k, ['Vad blir gränsvärdet uttryckt i k?'], [R`Dela med $x^2$: gränsvärdet blir $\frac{k}{${c}}$`, R`$\frac{k}{${c}} = ${L}$ ger $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var a = rnd(2, 9);
        return N(R`Beräkna $\displaystyle\lim_{h \to 0} \frac{\frac{1}{${a} + h} - \frac{1}{${a}}}{h}$.`, -1 / (a * a), ['Skriv täljarens två bråk på gemensam nämnare.'], [R`$\frac{1}{${a} + h} - \frac{1}{${a}} = \frac{${a} - (${a} + h)}{${a}(${a} + h)} = \frac{-h}{${a}(${a} + h)}$`, R`Dela med $h$: $\frac{-1}{${a}(${a} + h)} \to -\frac{1}{${a * a}}$`], { format: TAL }); }
    ]
  });

  /* ===== Ändringskvot ===== */
  Plugga.nivaer('ma3/derivata/andringskvot', {
    E: [
      function () { var k = nz(-9, 9), m = nz(-9, 9), a = rnd(-5, 2), b = a + rnd(1, 6);
        return N(R`$f(x) = ${lin(k, m)}$. Beräkna ändringskvoten mellan $x = ${a}$ och $x = ${b}$.`, k, ['Ändringskvoten är Δy/Δx.'], [R`$f(${b}) = ${k * b + m}$ och $f(${a}) = ${k * a + m}$`, R`$\frac{${k * b + m} - ${par(k * a + m)}}{${b} - ${par(a)}} = \frac{${k * (b - a)}}{${b - a}} = ${k}$`]); },
      function () { var a = rnd(0, 5), d = rnd(1, 5), b = a + d, k = nz(-6, 6), p = rnd(-10, 10), q = p + k * d;
        return N(R`För en funktion gäller $f(${a}) = ${p}$ och $f(${b}) = ${q}$. Beräkna ändringskvoten mellan $x = ${a}$ och $x = ${b}$.`, k, ['Δy/Δx: skillnaden i y delat med skillnaden i x.'], [R`$\frac{${q} - ${par(p)}}{${b} - ${a}} = \frac{${q - p}}{${d}} = ${k}$`]); },
      function () { var a = rnd(-5, 4), b = a + rnd(1, 5);
        return N(R`$f(x) = x^2$. Beräkna ändringskvoten mellan $x = ${a}$ och $x = ${b}$.`, a + b, ['Räkna ut f i båda punkterna först.'], [R`$f(${b}) = ${b * b}$ och $f(${a}) = ${a * a}$`, R`$\frac{${b * b} - ${a * a}}{${b} - ${par(a)}} = \frac{${b * b - a * a}}{${b - a}} = ${a + b}$`]); },
      function () { var t1 = rnd(1, 3), t2 = t1 + rnd(1, 4), v = pick([50, 60, 70, 80, 90]), s1 = rnd(20, 90), s2 = s1 + v * (t2 - t1);
        return N(R`En bil har kört $${s1}$ km efter $${t1}$ h och $${s2}$ km efter $${t2}$ h. Vad var medelhastigheten mellan dessa tidpunkter?`, v, ['Medelhastighet = ändringskvoten för sträckan.'], [R`$\frac{${s2} - ${s1}}{${t2} - ${t1}} = \frac{${s2 - s1}}{${t2 - t1}} = ${v}$ km/h`], { efter: 'km/h' }); }
    ],
    C: [
      function () { var a = nz(-3, 3), b = nz(-6, 6), c = rnd(-5, 5), x1 = rnd(-3, 1), x2 = x1 + rnd(1, 4);
        var f = function (x) { return a * x * x + b * x + c; };
        return N(R`$f(x) = ${kv(a, b, c)}$. Beräkna ändringskvoten mellan $x = ${x1}$ och $x = ${x2}$.`, a * (x1 + x2) + b, ['Räkna ut f i båda punkterna.'], [R`$f(${x2}) = ${f(x2)}$ och $f(${x1}) = ${f(x1)}$`, R`$\frac{${f(x2)} - ${par(f(x1))}}{${x2 - x1}} = ${a * (x1 + x2) + b}$`]); },
      function () { var a = nz(-5, 5);
        return N(R`Uppskatta $f'(${a})$ för $f(x) = x^2$ genom att beräkna ändringskvoten mellan $x = ${a}$ och $x = ${num(a + 0.01)}$.`, 2 * a + 0.01, ['Använd en liten ökning h = 0,01.'], [R`$\frac{(${a} + 0{,}01)^2 - ${par(a)}^2}{0{,}01} = \frac{${num(2 * a * 0.01 + 0.0001)}}{0{,}01} = ${num(2 * a + 0.01)}$`], { format: TVA_DEC, tol: 0.006 }); },
      function () { var k = pick([6, 12, 24]), a = pick([1, 2, 3]), b = pick([4, 6, 8]);
        return N(R`$f(x) = \dfrac{${k}}{x}$. Beräkna ändringskvoten mellan $x = ${a}$ och $x = ${b}$.`, -k / (a * b), ['Räkna ut f i båda punkterna.'], [R`$f(${b}) = ${frac(k, b)}$ och $f(${a}) = ${frac(k, a)}$`, R`$\frac{${frac(k, b)} - ${frac(k, a)}}{${b - a}} = ${frac(-k, a * b)}$`], { format: TAL }); },
      function () { var b = rnd(2, 5);
        return N(R`$f(x) = x^3$. Beräkna ändringskvoten mellan $x = 1$ och $x = ${b}$.`, b * b + b + 1, ['Räkna ut f(1) och f(' + b + ').'], [R`$f(${b}) = ${b * b * b}$ och $f(1) = 1$`, R`$\frac{${b * b * b} - 1}{${b} - 1} = \frac{${b * b * b - 1}}{${b - 1}} = ${b * b + b + 1}$`]); }
    ],
    A: [
      function () { var c = nz(-5, 5), a = nz(-4, 4);
        return F(R`$f(x) = ${koef(c, 'x^2')}$. Ändringskvoten $\dfrac{f(${a} + h) - f(${a})}{h}$ kan skrivas som $p + qh$. Bestäm $p$ och $q$.`, [['$p =$', 2 * c * a], ['$q =$', c]], 'Fyll i p och q.', ['Utveckla (' + a + ' + h)² och förenkla.'], [R`$f(${a} + h) = ${c}(${a * a} ${sgn(2 * a)} ${Math.abs(2 * a)}h + h^2)$`, R`$f(${a} + h) - f(${a}) = ${2 * c * a}h ${sgn(c)} ${Math.abs(c)}h^2$`, R`Dela med $h$: $${2 * c * a} ${sgn(c)} ${Math.abs(c)}h$`]); },
      function () { var b = nz(-6, 6), t = rnd(1, 9), m = t + b;
        return N(R`$f(x) = ${kv(1, b, 0)}$. Ändringskvoten mellan $x = 0$ och $x = t$ är $${m}$. Bestäm $t$ ($t > 0$).`, t, ['Skriv ändringskvoten med t och förenkla.'], [R`$\frac{f(t) - f(0)}{t} = \frac{t^2 ${sgn(b)} ${Math.abs(b)}t}{t} = t ${sgn(b)} ${Math.abs(b)}$`, R`$t ${sgn(b)} ${Math.abs(b)} = ${m}$ ger $t = ${t}$`], { etikett: '$t =$' }); },
      function () { var b = nz(-6, 6), c = rnd(-5, 5), a = nz(-4, 4);
        return N(R`Använd derivatans definition för att bestämma $f'(${a})$ då $f(x) = ${kv(1, b, c)}$.`, 2 * a + b, [R`$f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$`, 'Konstanten c försvinner i skillnaden.'], [R`$f(${a} + h) - f(${a}) = (${a} + h)^2 - ${par(a)}^2${H.term(b, 'h')} = ${2 * a}h + h^2${H.term(b, 'h')}$`, R`Dela med $h$: $${2 * a + b} + h \to ${2 * a + b}$`]); },
      function () { var k = rnd(1, 9), a = rnd(1, 4);
        return N(R`$f(x) = \dfrac{${k}}{x}$. Bestäm $\displaystyle\lim_{h \to 0} \frac{f(${a} + h) - f(${a})}{h}$.`, -k / (a * a), ['Skriv skillnaden som ett bråk.'], [R`$\frac{${k}}{${a} + h} - \frac{${k}}{${a}} = \frac{-${k}h}{${a}(${a} + h)}$`, R`Dela med $h$: $\frac{-${k}}{${a}(${a} + h)} \to ${frac(-k, a * a)}$`], { format: TAL }); }
    ]
  });

  /* ===== Deriveringsregler ===== */
  Plugga.nivaer('ma3/derivata/deriveringsregler', {
    E: [
      function () { var a = nz(-9, 9), n = rnd(2, 7);
        return F(R`$f(x) = ${koef(a, 'x^{' + n + '}')}$. Skriv $f'(x)$ som $cx^m$.`, [['$c =$', a * n], ['$m =$', n - 1]], 'Fyll i c och m.', [R`$(x^n)' = nx^{n-1}$`], [R`$f'(x) = ${a} \cdot ${n}x^{${n - 1}} = ${a * n}x^{${n - 1}}$`]); },
      function () { var a = nz(-5, 5), b = nz(-9, 9), c = rnd(-9, 9), t = nz(-4, 4);
        return N(R`$f(x) = ${kv(a, b, c)}$. Beräkna $f'(${t})$.`, 2 * a * t + b, ['Derivera term för term. Konstanten blir 0.'], [R`$f'(x) = ${lin(2 * a, b)}$`, R`$f'(${t}) = ${2 * a} \cdot ${par(t)} ${sgn(b)} ${Math.abs(b)} = ${2 * a * t + b}$`]); },
      function () { var k = nz(-12, 12), m = nz(-20, 20);
        return N(R`$f(x) = ${lin(k, m)}$. Vad är $f'(x)$?`, k, ['Derivatan är lutningen. Vad händer med konstanten?'], [R`$f'(x) = ${k}$ (konstanten $${m}$ har derivatan $0$)`]); },
      function () { var a = nz(-4, 4), t = nz(-3, 3);
        return N(R`$f(x) = ${koef(a, 'x^3')}$. Beräkna $f'(${t})$.`, 3 * a * t * t, [R`$(x^3)' = 3x^2$`], [R`$f'(x) = ${3 * a}x^2$`, R`$f'(${t}) = ${3 * a} \cdot ${par(t)}^2 = ${3 * a * t * t}$`]); }
    ],
    C: [
      function () { var a = nz(-9, 9), s = rnd(1, 6), t = s * s;
        return N(R`$f(x) = ${koef(a, R`\sqrt{x}`)}$. Beräkna $f'(${t})$.`, a / (2 * s), [R`$\sqrt{x} = x^{1/2}$`], [R`$f'(x) = ${a} \cdot \frac{1}{2}x^{-1/2} = \frac{${a}}{2\sqrt{x}}$`, R`$f'(${t}) = \frac{${a}}{2 \cdot ${s}} = ${frac(a, 2 * s)}$`], { format: TAL }); },
      function () { var a = nz(-12, 12), t = pick([1, 2, 3, -2, -1]);
        return N(R`$f(x) = \dfrac{${a}}{x}$. Beräkna $f'(${t})$.`, -a / (t * t), [R`$\frac{1}{x} = x^{-1}$`], [R`$f'(x) = -${par(a)}x^{-2} = -\frac{${a}}{x^2}$`, R`$f'(${t}) = -\frac{${a}}{${t * t}} = ${frac(-a, t * t)}$`], { format: TAL }); },
      function () { var a = nz(-6, 6), t = nz(-4, 4);
        return N(R`$f(x) = (${lin(1, a)})^2$. Beräkna $f'(${t})$.`, 2 * (t + a), ['Utveckla kvadraten först.'], [R`$f(x) = ${kv(1, 2 * a, a * a)}$`, R`$f'(x) = ${lin(2, 2 * a)}$`, R`$f'(${t}) = ${2 * (t + a)}$`]); },
      function () { var k = nz(-9, 9), m = 12 + k;
        return N(R`$f(x) = x^3 + kx$ och $f'(2) = ${m}$. Bestäm $k$.`, k, ['Derivera med k kvar som en bokstav.'], [R`$f'(x) = 3x^2 + k$`, R`$f'(2) = 12 + k = ${m}$`, R`$k = ${k}$`], { etikett: '$k =$' }); }
    ],
    A: [
      function () { var k = nz(-5, 5), a = 3 * k;
        return F(R`$f(x) = x^3 ${sgn(-a)} ${Math.abs(a)}x^2$. Lös ekvationen $f'(x) = 0$.`, [['$x_1 =$', 0], ['$x_2 =$', 2 * k]], ROTTER, ['Derivera och bryt ut x.'], [R`$f'(x) = 3x^2 ${sgn(-2 * a)} ${Math.abs(2 * a)}x = 3x(x ${sgn(-2 * k)} ${Math.abs(2 * k)})$`, R`$x = 0$ eller $x = ${2 * k}$`], true); },
      function () { var a = nz(-9, 9), t = pick([1, 2, 3]);
        return N(R`$f(x) = \dfrac{x^2 ${sgn(a)} ${Math.abs(a)}}{x}$. Beräkna $f'(${t})$.`, 1 - a / (t * t), ['Dela upp bråket i två termer innan du deriverar.'], [R`$f(x) = x ${sgn(a)} \frac{${Math.abs(a)}}{x}$`, R`$f'(x) = 1 ${sgn(-a)} \frac{${Math.abs(a)}}{x^2}$`, R`$f'(${t}) = 1 ${sgn(-a)} \frac{${Math.abs(a)}}{${t * t}} = ${frac(t * t - a, t * t)}$`], { format: TAL }); },
      function () { var a = nz(-5, 5), b = nz(-9, 9), p = 2 * a + b, q = 4 * a + b;
        return F(R`$f(x) = ax^2 + bx$. Man vet att $f'(1) = ${p}$ och $f'(2) = ${q}$. Bestäm $a$ och $b$.`, [['$a =$', a], ['$b =$', b]], 'Fyll i a och b.', ["Skriv f'(x) med a och b.", 'Du får ett ekvationssystem.'], [R`$f'(x) = 2ax + b$`, R`$2a + b = ${p}$ och $4a + b = ${q}$`, R`Subtrahera: $2a = ${q - p}$, $a = ${a}$, $b = ${b}$`]); },
      function () { var s = rnd(1, 6), t = s * s;
        return N(R`$f(x) = x\sqrt{x}$. Beräkna $f'(${t})$.`, 1.5 * s, [R`Skriv $x\sqrt{x}$ som en potens av x.`], [R`$x\sqrt{x} = x^{3/2}$`, R`$f'(x) = \frac{3}{2}x^{1/2} = \frac{3}{2}\sqrt{x}$`, R`$f'(${t}) = \frac{3}{2} \cdot ${s} = ${num(1.5 * s)}$`], { format: TAL }); }
    ]
  });

  /* ===== Derivatan av e^x ===== */
  Plugga.nivaer('ma3/derivata/exponential', {
    E: [
      function () { var a = nz(-12, 12);
        return N(R`$f(x) = ${koef(a, 'e^x')}$. Beräkna $f'(0)$.`, a, [R`$(e^x)' = e^x$ och $e^0 = 1$.`], [R`$f'(x) = ${koef(a, 'e^x')}$`, R`$f'(0) = ${a} \cdot 1 = ${a}$`]); },
      function () { var k = nz(-9, 9); if (k === 1) k = 2;
        return N(R`Derivera $f(x) = e^{${k}x}$ och skriv svaret som $f'(x) = ce^{${k}x}$. Vad är $c$?`, k, [R`$(e^{kx})' = ke^{kx}$`], [R`$f'(x) = ${k}e^{${k}x}$`], { etikett: '$c =$' }); },
      function () { var d = rnd(1, 3), v = H.round(Math.E, d);
        return N(R`Talet $e$ är basen för den naturliga exponentialfunktionen. Ange $e$ avrundat till $${d}$ decimal${d > 1 ? 'er' : ''}.`, v, [R`$e$ ligger mellan 2 och 3.`], [R`$e = 2{,}71828\ldots$`, R`Avrundat: $${num(v)}$`], { format: 'Svara med ' + d + ' decimal' + (d > 1 ? 'er' : '') + '.', tol: 0.4 * Math.pow(10, -d) }); },
      function () { var a = nz(-9, 9);
        return N(R`$f(x) = ${koef(a, 'x')} + e^x$. Beräkna $f'(0)$.`, a + 1, ['Derivera term för term.'], [R`$f'(x) = ${a} + e^x$`, R`$f'(0) = ${a} + 1 = ${a + 1}$`]); }
    ],
    C: [
      function () { var a = nz(-5, 5), k = nz(-4, 4), b = nz(-9, 9);
        return N(R`$f(x) = ${koef(a, 'e^{' + k + 'x}')} ${sgn(b)} ${Math.abs(b)}x$. Beräkna $f'(0)$.`, a * k + b, [R`$(e^{kx})' = ke^{kx}$`], [R`$f'(x) = ${a * k}e^{${k}x} ${sgn(b)} ${Math.abs(b)}$`, R`$f'(0) = ${a * k} ${sgn(b)} ${Math.abs(b)} = ${a * k + b}$`]); },
      function () { var a = rnd(2, 9), b = pick([2, 3, 5, 10]), v = a * Math.log(b);
        return N(R`$f(x) = ${a} \cdot ${b}^x$. Beräkna $f'(0)$. Avrunda till två decimaler.`, v, [R`$(a^x)' = a^x \ln a$`], [R`$f'(x) = ${a} \cdot ${b}^x \ln ${b}$`, R`$f'(0) = ${a} \ln ${b} \approx ${d2(v)}$`], { format: TVA_DEC, tol: 0.006 }); },
      function () { var C = nz(-6, 6), k = nz(-4, 4), b = C * k;
        return F(R`$f(x) = Ce^{kx}$ där $f(0) = ${C}$ och $f'(0) = ${b}$. Bestäm $C$ och $k$.`, [['$C =$', C], ['$k =$', k]], 'Fyll i C och k.', ['Sätt in x = 0 i f och i f′.'], [R`$f(0) = C = ${C}$`, R`$f'(x) = Cke^{kx}$, så $f'(0) = Ck = ${b}$`, R`$k = \frac{${b}}{${C}} = ${k}$`]); },
      function () { var k = rnd(2, 20), v = Math.log(k);
        return N(R`I vilken punkt har kurvan $y = e^x$ lutningen $${k}$? Ange x-koordinaten med två decimaler.`, v, [R`Lutningen är $y' = e^x$.`], [R`$e^x = ${k}$`, R`$x = \ln ${k} \approx ${d2(v)}$`], { format: TVA_DEC, tol: 0.006, etikett: '$x =$' }); }
    ],
    A: [
      function () { var a = rnd(3, 20), v = Math.log(a / 2) / 2;
        return N(R`$f(x) = e^{2x} - ${a}x$. Lös $f'(x) = 0$. Svara med två decimaler.`, v, ['Derivera och lös ut e^{2x}.'], [R`$f'(x) = 2e^{2x} - ${a} = 0$`, R`$e^{2x} = ${num(a / 2)}$`, R`$x = \frac{\ln ${num(a / 2)}}{2} \approx ${d2(v)}$`], { format: TVA_DEC, tol: 0.006, etikett: '$x =$' }); },
      function () { var N0 = pick([200, 500, 1000, 2000]), k = pick([0.02, 0.03, 0.05, 0.08, 0.1]), t = rnd(5, 20), v = k * N0 * Math.exp(k * t);
        return N(R`Antalet bakterier efter $t$ timmar är $N(t) = ${N0}e^{${num(k)}t}$. Med vilken hastighet ökar antalet efter $${t}$ timmar? Avrunda till heltal.`, v, ["Hastigheten är N′(t).", R`$(e^{kt})' = ke^{kt}$`], [R`$N'(t) = ${num(k * N0)}e^{${num(k)}t}$`, R`$N'(${t}) = ${num(k * N0)}e^{${num(k * t)}} \approx ${Math.round(v)}$ bakterier per timme`], { tol: 1, efter: 'per timme' }); },
      function () { var a = rnd(2, 6);
        return N(R`$f(x) = e^x + e^{-x}$. Beräkna $f'(\ln ${a})$ exakt.`, a - 1 / a, [R`$(e^{-x})' = -e^{-x}$`, R`$e^{\ln a} = a$ och $e^{-\ln a} = \frac{1}{a}$`], [R`$f'(x) = e^x - e^{-x}$`, R`$f'(\ln ${a}) = ${a} - \frac{1}{${a}} = ${frac(a * a - 1, a)}$`], { format: TAL }); },
      function () { var k = rnd(2, 7), m = k * k;
        return N(R`Bestäm $k > 0$ så att $f(x) = e^{kx}$ uppfyller $f''(x) = ${m}f(x)$.`, k, ['Derivera två gånger.'], [R`$f'(x) = ke^{kx}$ och $f''(x) = k^2e^{kx}$`, R`$k^2 = ${m}$ ger $k = ${k}$`], { etikett: '$k =$' }); }
    ]
  });

  /* ===== Tangent ===== */
  Plugga.nivaer('ma3/derivata/tangent', {
    E: [
      function () { var a = nz(-6, 6);
        return N(R`Vilken lutning har tangenten till $f(x) = x^2$ i punkten där $x = ${a}$?`, 2 * a, ["Tangentens lutning är f′(a)."], [R`$f'(x) = 2x$`, R`$k = f'(${a}) = ${2 * a}$`], { etikett: '$k =$' }); },
      function () { var a = nz(-5, 5), k = nz(-6, 6), p = rnd(-9, 9);
        return N(R`För en funktion gäller $f(${a}) = ${p}$ och $f'(${a}) = ${k}$. Tangenten i $x = ${a}$ skrivs $y = kx + m$. Bestäm $m$.`, p - k * a, ['Tangenten går genom punkten (' + a + ', ' + p + ') och har lutningen ' + k + '.'], [R`$${p} = ${k} \cdot ${par(a)} + m$`, R`$m = ${p} - ${par(k * a)} = ${p - k * a}$`], { etikett: '$m =$' }); },
      function () { var a = nz(-4, 4), b = nz(-9, 9), t = nz(-4, 4);
        return N(R`Vilken lutning har tangenten till $f(x) = ${kv(a, b, 0)}$ där $x = ${t}$?`, 2 * a * t + b, ["Lutningen är f′(" + t + ")."], [R`$f'(x) = ${lin(2 * a, b)}$`, R`$f'(${t}) = ${2 * a * t + b}$`], { etikett: '$k =$' }); },
      function () { var a = nz(-6, 6); if (Math.abs(a) === 1) a = 2 * a;
        return M(R`Funktionen $f$ har en maximipunkt där $x = ${a}$. Vilken lutning har tangenten i den punkten?`, ['$0$', R`$${a}$`, R`$${-a}$`, '$1$'], 0, ['Hur ser grafen ut precis vid en topp?'], [R`I en maximipunkt är tangenten vågrät, så $f'(${a}) = 0$.`]); }
    ],
    C: [
      function () { var a = nz(-3, 3);
        return F(R`Bestäm tangenten till $f(x) = x^3$ i punkten där $x = ${a}$. Skriv den som $y = kx + m$.`, [['$k =$', 3 * a * a], ['$m =$', -2 * a * a * a]], 'Fyll i k och m.', ['k = f′(a). Tangenten går genom (a, f(a)).'], [R`$f'(x) = 3x^2$, $k = ${3 * a * a}$`, R`$f(${a}) = ${a * a * a}$`, R`$${a * a * a} = ${3 * a * a} \cdot ${par(a)} + m$ ger $m = ${-2 * a * a * a}$`]); },
      function () { var c = nz(-4, 4), t = pick([1, 2, 3]), a = c * t * t;
        return F(R`Bestäm tangenten till $f(x) = \dfrac{${a}}{x}$ i punkten där $x = ${t}$. Skriv den som $y = kx + m$.`, [['$k =$', -c], ['$m =$', 2 * c * t]], 'Fyll i k och m.', [R`$\frac{1}{x} = x^{-1}$`], [R`$f'(x) = ${a < 0 ? '' : '-'}\frac{${Math.abs(a)}}{x^2}$, $k = ${a < 0 ? '' : '-'}\frac{${Math.abs(a)}}{${t * t}} = ${-c}$`, R`$f(${t}) = ${c * t}$`, R`$m = ${c * t} - ${par(-c)} \cdot ${t} = ${2 * c * t}$`]); },
      function () { var b = nz(-8, 8), x = nz(-5, 5), k = 2 * x + b;
        return F(R`I vilken punkt på kurvan $y = ${kv(1, b, 0)}$ har tangenten lutningen $${k}$?`, [['$x =$', x], ['$y =$', x * x + b * x]], 'Fyll i koordinaterna.', ["Lös y′ = " + k + '.'], [R`$y' = ${lin(2, b)} = ${k}$ ger $x = ${x}$`, R`$y = ${par(x)}^2 ${sgn(b)} ${Math.abs(b)} \cdot ${par(x)} = ${x * x + b * x}$`]); },
      function () { var a = nz(-6, 6);
        return N(R`Tangenten till $f(x) = x^2$ i punkten där $x = ${a}$ skär x-axeln. Var? Ange x-koordinaten.`, a / 2, ['Ta fram tangentens ekvation och sätt y = 0.'], [R`$k = ${2 * a}$ och $f(${a}) = ${a * a}$`, R`Tangenten: $y = ${2 * a}x - ${a * a}$`, R`$y = 0$ ger $x = \frac{${a * a}}{${2 * a}} = ${num(a / 2)}$`], { format: TAL, etikett: '$x =$' }); }
    ],
    A: [
      function () { var b = nz(-6, 6), c = rnd(-9, 9), x = nz(-4, 4), k = 2 * x + b, y = x * x + b * x + c;
        return N(R`Tangenten till $f(x) = ${kv(1, b, c)}$ är parallell med linjen $y = ${lin(k, 3)}$. Bestäm tangentens m-värde.`, y - k * x, ['Parallella linjer har samma lutning.', 'Leta upp punkten där f′(x) har den lutningen.'], [R`$f'(x) = ${lin(2, b)} = ${k}$ ger $x = ${x}$`, R`$f(${x}) = ${y}$`, R`$m = ${y} - ${par(k)} \cdot ${par(x)} = ${y - k * x}$`], { etikett: '$m =$' }); },
      function () { var s = rnd(1, 6), c = s * s;
        return N(R`Två tangenter till $f(x) = x^2 + ${c}$ går genom origo. Bestäm lutningen för den som har positiv lutning.`, 2 * s, ['Tangenten i x = a har ekvationen y = f′(a)(x − a) + f(a).', 'Sätt in origo.'], [R`Tangenten i $x = a$: $y = 2a(x - a) + a^2 + ${c}$`, R`Origo: $0 = -2a^2 + a^2 + ${c}$, så $a^2 = ${c}$`, R`$a = ${s}$ ger $k = ${2 * s}$`]); },
      function () { var a = nz(-5, 5), k = nz(-4, 4);
        return F(R`Bestäm tangenten till $f(x) = ${koef(a, 'e^{' + k + 'x}')}$ i punkten där $x = 0$. Skriv den som $y = kx + m$.`, [['$k =$', a * k], ['$m =$', a]], 'Fyll i k och m.', [R`$e^0 = 1$`], [R`$f'(x) = ${a * k}e^{${k}x}$, $k = f'(0) = ${a * k}$`, R`$f(0) = ${a}$, så tangenten skär y-axeln i $${a}$: $m = ${a}$`]); },
      function () { var a = nz(-9, 9), t = nz(-3, 3);
        return N(R`Var skär tangenten till $f(x) = x^3 ${sgn(-a)} ${Math.abs(a)}x$ i punkten där $x = ${t}$ y-axeln? Ange y-koordinaten.`, -2 * t * t * t, ['Skärningen med y-axeln är m i y = kx + m.'], [R`$f'(${t}) = ${3 * t * t} ${sgn(-a)} ${Math.abs(a)} = ${3 * t * t - a}$`, R`$f(${t}) = ${t * t * t - a * t}$`, R`$m = ${t * t * t - a * t} - ${par(3 * t * t - a)} \cdot ${par(t)} = ${-2 * t * t * t}$`], { etikett: '$y =$' }); }
    ]
  });

  /* ===== Extrempunkter ===== */
  Plugga.nivaer('ma3/derivata/extrempunkter', {
    E: [
      function () { var p = nz(-6, 6), c = rnd(-9, 9);
        return N(R`$f(x) = ${kv(1, -2 * p, c)}$. För vilket x har funktionen sin minimipunkt?`, p, ["Lös f′(x) = 0."], [R`$f'(x) = ${lin(2, -2 * p)} = 0$`, R`$x = ${p}$`], { etikett: '$x =$' }); },
      function () { var a = nz(-6, 6), up = pick([true, false]);
        return M(R`Derivatan $f'(x)$ byter tecken från ${up ? '+ till −' : '− till +'} i $x = ${a}$. Vad har $f$ i den punkten?`, TYP, up ? 0 : 1, ['Växer eller avtar f före och efter punkten?'], [up ? 'f växer före och avtar efter: en topp, alltså en maximipunkt.' : 'f avtar före och växer efter: en dal, alltså en minimipunkt.']); },
      function () { var p = nz(-6, 6), b = 2 * p;
        return N(R`Vilket är det största värdet som $f(x) = -x^2 ${sgn(b)} ${Math.abs(b)}x$ kan anta?`, p * p, ["Hitta x där f′(x) = 0 och räkna ut f där."], [R`$f'(x) = -2x ${sgn(b)} ${Math.abs(b)} = 0$ ger $x = ${p}$`, R`$f(${p}) = -${p * p} ${sgn(b * p)} ${Math.abs(b * p)} = ${p * p}$`]); },
      function () { var s = rnd(1, 6), pos = pick([true, false]), a = pos ? s : -3 * s * s;
        return N(R`Hur många extrempunkter har $f(x) = x^3 ${sgn(a)} ${Math.abs(a)}x$?`, pos ? 0 : 2, ["Hur många lösningar har f′(x) = 0?", 'Byter derivatan tecken där?'], pos ? [R`$f'(x) = 3x^2 + ${a} > 0$ för alla $x$`, 'Ingen lösning, alltså inga extrempunkter.'] : [R`$f'(x) = 3x^2 - ${-a} = 0$ ger $x = \pm ${s}$`, 'Derivatan byter tecken i båda, alltså två extrempunkter.']); }
    ],
    C: [
      function () { var a = rnd(1, 4);
        return F(R`$f(x) = x^3 - ${3 * a * a}x$. Bestäm koordinaterna för maximipunkten.`, [['$x =$', -a], ['$y =$', 2 * a * a * a]], 'Fyll i koordinaterna.', ["Lös f′(x) = 0 och avgör vilken punkt som är en topp."], [R`$f'(x) = 3x^2 - ${3 * a * a} = 0$ ger $x = \pm ${a}$`, R`$f''(x) = 6x$, $f''(-${a}) < 0$: maximum`, R`$f(-${a}) = -${a * a * a} + ${3 * a * a * a} = ${2 * a * a * a}$`]); },
      function () { var c = rnd(-9, 9), a = pick([1, -1]);
        return M(R`Vilken typ av punkt har $f(x) = ${a === 1 ? '' : '-'}x^3 ${c === 0 ? '' : sgn(c) + ' ' + Math.abs(c)}$ där $x = 0$?`, TYP, 2, ["f′(0) = 0. Byter f′ tecken där?"], [R`$f'(x) = ${a === 1 ? '' : '-'}3x^2$, som är noll i $x = 0$.`, R`$f'$ har samma tecken på båda sidor, så det är en terrasspunkt.`]); },
      function () { var a = nz(-5, 5), k = nz(-9, 9);
        return M(R`För en funktion gäller $f'(${a}) = 0$ och $f''(${a}) = ${k}$. Vad har $f$ i $x = ${a}$?`, TYP, k < 0 ? 0 : 1, ['Vad säger andraderivatans tecken om grafens form?'], [k < 0 ? R`$f''(${a}) < 0$: grafen buktar nedåt, så det är en maximipunkt.` : R`$f''(${a}) > 0$: grafen buktar uppåt, så det är en minimipunkt.`]); },
      function () { var P = 4 * rnd(3, 15), s = P / 4;
        return N(R`En rektangel har omkretsen $${P}$ cm. Vilken är den största area den kan ha?`, s * s, ['Kalla ena sidan x. Uttryck den andra med x.', 'Derivera arean.'], [R`Andra sidan: $${P / 2} - x$. $A(x) = x(${P / 2} - x) = ${P / 2}x - x^2$`, R`$A'(x) = ${P / 2} - 2x = 0$ ger $x = ${s}$`, R`$A = ${s} \cdot ${s} = ${s * s}$ cm²`], { efter: 'cm²' }); }
    ],
    A: [
      function () { var a = rnd(1, 4), b = rnd(a + 1, 2 * a + 3), c = rnd(-9, 9), f0 = c, fb = b * b - 2 * a * b + c;
        return N(R`Bestäm det största värdet som $f(x) = ${kv(1, -2 * a, c)}$ antar i intervallet $0 \le x \le ${b}$.`, Math.max(f0, fb), ['Jämför värdet i extrempunkten med värdena i intervallets ändpunkter.'], [R`$f'(x) = 0$ ger $x = ${a}$ (minimum), $f(${a}) = ${c - a * a}$`, R`Ändpunkter: $f(0) = ${f0}$ och $f(${b}) = ${fb}$`, R`Största värdet: $${Math.max(f0, fb)}$`]); },
      function () { var k = rnd(2, 10), L = 4 * k;
        return N(R`Mot en vägg ska ett rektangulärt område hägnas in med $${L}$ m staket på tre sidor. Vilken är den största area området kan få?`, 2 * k * k, ['Kalla de två sidorna vinkelräta mot väggen x.', 'Uttryck arean med x och derivera.'], [R`Sidan längs väggen: $${L} - 2x$. $A(x) = x(${L} - 2x) = ${L}x - 2x^2$`, R`$A'(x) = ${L} - 4x = 0$ ger $x = ${k}$`, R`$A = ${k} \cdot ${L - 2 * k} = ${2 * k * k}$ m²`], { efter: 'm²' }); },
      function () { var p = nz(-4, 4), q = nz(-4, 4); while (q === p || (p + q) % 2 !== 0) q = nz(-4, 4);
        return F(R`$f(x) = x^3 + ax^2 + bx$ har extrempunkter där $x = ${p}$ och $x = ${q}$. Bestäm $a$ och $b$.`, [['$a =$', -3 * (p + q) / 2], ['$b =$', 3 * p * q]], 'Fyll i a och b.', ["f′(x) har nollställena " + p + ' och ' + q + '.', "Skriv f′(x) = 3(x − p)(x − q) och jämför."], [R`$f'(x) = 3x^2 + 2ax + b = 3(x ${sgn(-p)} ${Math.abs(p)})(x ${sgn(-q)} ${Math.abs(q)})$`, R`$= 3x^2 ${sgn(-3 * (p + q))} ${Math.abs(3 * (p + q))}x ${sgn(3 * p * q)} ${Math.abs(3 * p * q)}$`, R`$2a = ${-3 * (p + q)}$ ger $a = ${-3 * (p + q) / 2}$, och $b = ${3 * p * q}$`]); },
      function () { var s = rnd(1, 6), m = nz(-9, 9), c = m + s * s, k = 2 * s;
        return N(R`$f(x) = x^2 + kx + ${par(c)}$ har minimivärdet $${m}$. Bestäm $k$ om $k > 0$.`, k, ['Var ligger minimipunkten uttryckt i k?', 'Sätt in den i f och lös ut k.'], [R`$f'(x) = 2x + k = 0$ ger $x = -\frac{k}{2}$`, R`$f(-\frac{k}{2}) = ${c} - \frac{k^2}{4} = ${m}$`, R`$k^2 = ${4 * s * s}$, $k = ${k}$`], { etikett: '$k =$' }); }
    ]
  });

  /* ===== Primitiva funktioner ===== */
  Plugga.nivaer('ma3/integraler/primitiva', {
    E: [
      function () { var n = rnd(1, 5), c = nz(-6, 6), a = c * (n + 1);
        return F(R`$f(x) = ${koef(a, n === 1 ? 'x' : 'x^{' + n + '}')}$. En primitiv funktion är $F(x) = cx^m$. Bestäm $c$ och $m$.`, [['$c =$', c], ['$m =$', n + 1]], 'Fyll i c och m.', [R`Primitiv till $x^n$: $\frac{x^{n+1}}{n+1}$`], [R`$F(x) = \frac{${a}x^{${n + 1}}}{${n + 1}} = ${koef(c, 'x^{' + (n + 1) + '}')}$`]); },
      function () { var b = nz(-9, 9), t = nz(-5, 5);
        return N(R`$F$ är en primitiv funktion till $f(x) = ${lin(2, b)}$ och $F(0) = 0$. Beräkna $F(${t})$.`, t * t + b * t, ['Vilken funktion har derivatan 2x?'], [R`$F(x) = ${kv(1, b, 0)} + C$`, R`$F(0) = 0$ ger $C = 0$`, R`$F(${t}) = ${t * t} ${sgn(b * t)} ${Math.abs(b * t)} = ${t * t + b * t}$`]); },
      function () { var k = nz(-6, 6); if (Math.abs(k) === 1) k = 2 * k;
        return N(R`En primitiv funktion till $f(x) = e^{${k}x}$ kan skrivas $F(x) = ce^{${k}x}$. Bestäm $c$.`, 1 / k, [R`Derivera $ce^{${k}x}$ och jämför med f.`], [R`$(ce^{${k}x})' = ${k}c\,e^{${k}x}$`, R`$${k}c = 1$ ger $c = ${frac(1, k)}$`], { format: TAL, etikett: '$c =$' }); },
      function () { var k = nz(-4, 4), a = 3 * k;
        return M(R`Vilken funktion är en primitiv funktion till $f(x) = ${koef(a, 'x^2')}$?`, [R`$${koef(k, 'x^3')}$`, R`$${koef(2 * a, 'x')}$`, R`$${koef(a, 'x^3')}$`, R`$${koef(a / 2, 'x^2')}$`], 0, ['Derivera alternativen. Vilket ger f(x)?'], [R`$(${koef(k, 'x^3')})' = ${koef(3 * k, 'x^2')}$`]); }
    ],
    C: [
      function () { var a = 2 * nz(-4, 4), b = nz(-9, 9), c = rnd(-9, 9), t = nz(-4, 4);
        return N(R`$F$ är en primitiv funktion till $f(x) = ${lin(a, b)}$ och $F(0) = ${c}$. Beräkna $F(${t})$.`, a / 2 * t * t + b * t + c, ['Ta fram F med konstanten C.'], [R`$F(x) = ${kv(a / 2, b, 0)} + C$`, R`$F(0) = C = ${c}$`, R`$F(${t}) = ${a / 2 * t * t} ${sgn(b * t)} ${Math.abs(b * t)} ${sgn(c)} ${Math.abs(c)} = ${a / 2 * t * t + b * t + c}$`]); },
      function () { var a = nz(-9, 9), t = pick([2, 3, 4, 5]);
        return N(R`$F$ är en primitiv funktion till $f(x) = \dfrac{${a}}{x^2}$ och $F(1) = 0$. Beräkna $F(${t})$.`, a - a / t, [R`$\frac{1}{x^2} = x^{-2}$`], [R`$F(x) = -\frac{${a}}{x} + C$`, R`$F(1) = -${par(a)} + C = 0$ ger $C = ${a}$`, R`$F(${t}) = -\frac{${a}}{${t}} + ${a} = ${frac(a * (t - 1), t)}$`], { format: TAL }); },
      function () { var k = nz(-4, 4), m = nz(-5, 5), a = k * m;
        return N(R`$F$ är en primitiv funktion till $f(x) = ${koef(a, 'e^{' + k + 'x}')}$ och $F(0) = 0$. Skriv $F(x) = ${koef(m, 'e^{' + k + 'x}')} + C$. Bestäm $C$.`, -m, ['Sätt in x = 0.'], [R`$F(0) = ${m} \cdot 1 + C = 0$`, R`$C = ${-m}$`], { etikett: '$C =$' }); },
      function () { var c = nz(-3, 3), a = 3 * c, s = rnd(1, 4), t = s * s;
        return N(R`$F$ är en primitiv funktion till $f(x) = ${koef(a, R`\sqrt{x}`)}$ och $F(0) = 0$. Beräkna $F(${t})$.`, 2 * c * s * s * s, [R`$\sqrt{x} = x^{1/2}$`], [R`$F(x) = ${a} \cdot \frac{x^{3/2}}{3/2} = ${2 * c}x^{3/2}$`, R`$F(${t}) = ${2 * c} \cdot ${s}^3 = ${2 * c * s * s * s}$`]); }
    ],
    A: [
      function () { var b = nz(-6, 6), p = rnd(-9, 9), C = p - 1 - b;
        return N(R`Kurvan $y = F(x)$ går genom punkten $(1, ${p})$ och $F'(x) = 3x^2 ${sgn(b)} ${Math.abs(b)}$. Beräkna $F(2)$.`, 8 + 2 * b + C, ['Ta fram F med en konstant och bestäm konstanten med punkten.'], [R`$F(x) = x^3 ${sgn(b)} ${Math.abs(b)}x + C$`, R`$F(1) = 1 ${sgn(b)} ${Math.abs(b)} + C = ${p}$ ger $C = ${C}$`, R`$F(2) = 8 ${sgn(2 * b)} ${Math.abs(2 * b)} ${sgn(C)} ${Math.abs(C)} = ${8 + 2 * b + C}$`]); },
      function () { var a = 2 * rnd(1, 4), b = rnd(1, 9), T = rnd(2, 8);
        return N(R`En kropp startar i $s = 0$ och har hastigheten $v(t) = ${lin(a, b).replace('x', 't')}$ m/s. Hur långt har den rört sig efter $${T}$ s?`, a / 2 * T * T + b * T, ['Sträckan är en primitiv funktion till hastigheten.'], [R`$s(t) = ${kv(a / 2, b, 0, 't')} + C$ och $s(0) = 0$ ger $C = 0$`, R`$s(${T}) = ${a / 2 * T * T} + ${b * T} = ${a / 2 * T * T + b * T}$ m`], { efter: 'm' }); },
      function () { var k = 2 * rnd(1, 5), m = nz(-9, 9), t = nz(-4, 4);
        return N(R`$F'(x) = ${k}x$ och $F$ har minimivärdet $${m}$. Beräkna $F(${t})$.`, k / 2 * t * t + m, ['Var har F sin minimipunkt?'], [R`$F(x) = ${koef(k / 2, 'x^2')} + C$`, R`Minimum i $x = 0$: $F(0) = C = ${m}$`, R`$F(${t}) = ${k / 2 * t * t} ${sgn(m)} ${Math.abs(m)} = ${k / 2 * t * t + m}$`]); },
      function () { var a = 2 * nz(-3, 3), b = nz(-6, 6), c = rnd(-9, 9), t = nz(-3, 3);
        return N(R`$f''(x) = ${a}$, $f'(0) = ${b}$ och $f(0) = ${c}$. Beräkna $f(${t})$.`, a / 2 * t * t + b * t + c, ["Gå baklänges två gånger: först f′, sedan f."], [R`$f'(x) = ${a}x + C_1$ och $f'(0) = ${b}$ ger $f'(x) = ${lin(a, b)}$`, R`$f(x) = ${kv(a / 2, b, 0)} + C_2$ och $f(0) = ${c}$ ger $C_2 = ${c}$`, R`$f(${t}) = ${a / 2 * t * t + b * t + c}$`]); }
    ]
  });

  /* ===== Bestämda integraler ===== */
  Plugga.nivaer('ma3/integraler/bestamda-integraler', {
    E: [
      function () { var k = nz(-9, 9), b = rnd(1, 9);
        return N(R`Beräkna $\displaystyle\int_0^{${b}} ${par(k)}\,dx$.`, k * b, ['Integralen av en konstant är en rektangel.'], [R`$\left[${k}x\right]_0^{${b}} = ${k} \cdot ${b} - 0 = ${k * b}$`]); },
      function () { var c = 2 * nz(-4, 4), a = rnd(0, 3), b = a + rnd(1, 4);
        return N(R`Beräkna $\displaystyle\int_{${a}}^{${b}} ${c < 0 ? '(' + c + 'x)' : c + 'x'}\,dx$.`, c / 2 * (b * b - a * a), ['Ta fram en primitiv funktion.'], [R`$F(x) = ${koef(c / 2, 'x^2')}$`, R`$F(${b}) - F(${a}) = ${c / 2 * b * b} - ${par(c / 2 * a * a)} = ${c / 2 * (b * b - a * a)}$`]); },
      function () { var b = rnd(1, 6);
        return N(R`Beräkna $\displaystyle\int_0^{${b}} x^2\,dx$.`, b * b * b / 3, [R`En primitiv till $x^2$ är $\frac{x^3}{3}$.`], [R`$\left[\frac{x^3}{3}\right]_0^{${b}} = ${eq(b * b * b, 3)}$`], { format: TAL }); },
      function () { var a = rnd(0, 4), b = a + rnd(1, 5), p = nz(-20, 20);
        return N(R`Man vet att $\displaystyle\int_{${a}}^{${b}} f(x)\,dx = ${p}$. Vad är $\displaystyle\int_{${b}}^{${a}} f(x)\,dx$?`, -p, ['Vad händer när gränserna byter plats?'], [R`$\int_b^a f\,dx = -\int_a^b f\,dx = ${-p}$`]); }
    ],
    C: [
      function () { var a = rnd(2, 12);
        return N(R`Beräkna $\displaystyle\int_0^{\ln ${a}} e^x\,dx$ exakt.`, a - 1, [R`$e^{\ln a} = a$`], [R`$\left[e^x\right]_0^{\ln ${a}} = e^{\ln ${a}} - e^0 = ${a} - 1 = ${a - 1}$`]); },
      function () { var s = rnd(1, 4), a = s * s;
        return N(R`Beräkna arean av området som begränsas av kurvan $y = ${a} - x^2$ och x-axeln.`, 4 * s * s * s / 3, ['Var skär kurvan x-axeln?'], [R`$${a} - x^2 = 0$ ger $x = \pm ${s}$`, R`$\int_{-${s}}^{${s}} (${a} - x^2)\,dx = \left[${a}x - \frac{x^3}{3}\right]_{-${s}}^{${s}}$`, R`$= 2\left(${a * s} - \frac{${s * s * s}}{3}\right) = ${frac(4 * s * s * s, 3)}$`], { format: TAL, efter: 'ae' }); },
      function () { var b = rnd(2, 9);
        return N(R`Beräkna $\displaystyle\int_1^{${b}} \frac{1}{x^2}\,dx$.`, 1 - 1 / b, [R`$\frac{1}{x^2} = x^{-2}$`], [R`En primitiv: $-\frac{1}{x}$`, R`$-\frac{1}{${b}} - (-1) = ${frac(b - 1, b)}$`], { format: TAL }); },
      function () { var k = rnd(1, 9), m = k * k;
        return N(R`Bestäm $k > 0$ så att $\displaystyle\int_0^{k} 2x\,dx = ${m}$.`, k, ['Beräkna integralen med k som övre gräns.'], [R`$\left[x^2\right]_0^k = k^2$`, R`$k^2 = ${m}$ ger $k = ${k}$`], { etikett: '$k =$' }); }
    ],
    A: [
      function () { var c = rnd(1, 6);
        return N(R`Beräkna arean av området mellan kurvan $y = x^2$ och linjen $y = ${koef(c, 'x')}$.`, c * c * c / 6, ['Var skär de varandra?', 'Integrera den övre minus den undre.'], [R`$x^2 = ${c}x$ ger $x = 0$ och $x = ${c}$`, R`$\int_0^{${c}} (${c}x - x^2)\,dx = \left[\frac{${c}x^2}{2} - \frac{x^3}{3}\right]_0^{${c}}$`, R`$= \frac{${c * c * c}}{2} - \frac{${c * c * c}}{3} = ${frac(c * c * c, 6)}$`], { format: TAL, efter: 'ae' }); },
      function () { var a = rnd(1, 6), c = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\int_{-${a}}^{${a}} (x^3 ${sgn(c)} ${Math.abs(c)})\,dx$.`, 2 * a * c, [R`Vad blir $\int_{-a}^{a} x^3\,dx$? Tänk på symmetrin.`], [R`$\int_{-${a}}^{${a}} x^3\,dx = 0$ (udda funktion)`, R`$\int_{-${a}}^{${a}} ${c}\,dx = ${c} \cdot ${2 * a} = ${2 * a * c}$`]); },
      function () { var a = rnd(1, 8);
        return N(R`Beräkna den totala arean mellan linjen $y = x - ${a}$ och x-axeln för $0 \le x \le ${2 * a}$.`, a * a, [R`Linjen ligger under x-axeln en bit. Vad blir integralen där?`, 'Area är alltid positiv.'], [R`Linjen skär x-axeln i $x = ${a}$.`, R`Två trianglar, var och en med area $\frac{${a} \cdot ${a}}{2}$`, R`Total area: $${a * a}$ ae (integralen $\int_0^{${2 * a}}$ själv är $0$)`], { efter: 'ae' }); },
      function () { var k = rnd(1, 6), b = nz(-5, 5), m = k * k + b * k;
        while (m <= 0 || (b < 0 && k <= -b)) { k = rnd(1, 6); b = nz(-5, 5); m = k * k + b * k; }
        return N(R`Bestäm $k > 0$ så att $\displaystyle\int_0^{k} (2x ${sgn(b)} ${Math.abs(b)})\,dx = ${m}$.`, k, ['Beräkna integralen uttryckt i k.', 'Du får en andragradsekvation.'], [R`$\left[x^2 ${sgn(b)} ${Math.abs(b)}x\right]_0^k = k^2 ${sgn(b)} ${Math.abs(b)}k$`, R`$k^2 ${sgn(b)} ${Math.abs(b)}k - ${m} = 0$`, R`Den positiva roten är $k = ${k}$`], { etikett: '$k =$' }); }
    ]
  });

  /* ===== Enhetscirkeln ===== */
  var EX = { 0: [1, 0], 30: [R`\frac{\sqrt{3}}{2}`, R`\frac{1}{2}`], 45: [R`\frac{1}{\sqrt{2}}`, R`\frac{1}{\sqrt{2}}`], 60: [R`\frac{1}{2}`, R`\frac{\sqrt{3}}{2}`], 90: [0, 1] };
  var EXV = ['0', R`\frac{1}{2}`, R`\frac{1}{\sqrt{2}}`, R`\frac{\sqrt{3}}{2}`, '1'];
  function neg(s) { return s === '0' ? '0' : '-' + s; }
  // exakt cos (i = 0) eller sin (i = 1) för en vinkel 0–360 som är en multipel av 30 eller 45
  function exakt(v, i) {
    var r = ((v % 360) + 360) % 360, ref = r <= 90 ? r : r <= 180 ? 180 - r : r <= 270 ? r - 180 : 360 - r;
    var s = String(EX[ref][i]), x = Math.round((i === 0 ? Math.cos(rad(r)) : Math.sin(rad(r))) * 1e9);
    return x < 0 ? neg(s) : s;
  }
  function exVal(rattTex, alla) {   // fyra olika alternativ, rätt först
    var ut = [rattTex]; H.shuffle(alla.slice()).forEach(function (s) { if (ut.length < 4 && ut.indexOf(s) === -1) ut.push(s); });
    return ut.map(function (s) { return '$' + s + '$'; });
  }
  var ALLA = EXV.concat(EXV.slice(1).map(neg));
  Plugga.nivaer('ma3/trigonometri/enhetscirkeln', {
    E: [
      function () { var v = pick([30, 45, 60, 90]), s = exakt(v, 1);
        return M(R`Vad är det exakta värdet av $\sin ${v}^\circ$?`, exVal(s, EXV), 0, ['Rita en halv liksidig triangel eller en halv kvadrat.'], [R`$\sin ${v}^\circ = ${s}$`]); },
      function () { var v = pick([0, 90, 180, 270]), x = Math.round(Math.cos(rad(v)));
        return N(R`Punkten på enhetscirkeln för vinkeln $${v}^\circ$ har koordinaterna $(\cos ${v}^\circ, \sin ${v}^\circ)$. Vad är x-koordinaten?`, x, ['Rita enhetscirkeln och gå ' + v + '° moturs från positiva x-axeln.'], [R`Punkten är $(${x}, ${Math.round(Math.sin(rad(v)))})$, så $\cos ${v}^\circ = ${x}$`]); },
      function () { var v = pick([0, 45, 135, 180, 225, 315]), t = Math.round(Math.tan(rad(v)));
        return N(R`Beräkna $\tan ${v}^\circ$ exakt.`, t, [R`$\tan v = \frac{\sin v}{\cos v}$`], [R`$\sin ${v}^\circ = ${exakt(v, 1)}$ och $\cos ${v}^\circ = ${exakt(v, 0)}$`, R`$\tan ${v}^\circ = ${t}$`]); },
      function () { var v = rnd(5, 85);
        return N(R`Ange en annan vinkel mellan $0^\circ$ och $180^\circ$ som har samma sinusvärde som $${v}^\circ$.`, 180 - v, ['Sinus är y-koordinaten. Spegla i y-axeln.'], [R`$\sin v = \sin(180^\circ - v)$`, R`$180^\circ - ${v}^\circ = ${180 - v}^\circ$`], { efter: '°' }); }
    ],
    C: [
      function () { var v = pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), c = exakt(v, 0);
        return M(R`Vad är det exakta värdet av $\cos ${v}^\circ$?`, exVal(c, ALLA), 0, ['Vilken kvadrant ligger vinkeln i? Vilket tecken har x-koordinaten där?'], [R`Referensvinkel och tecken ger $\cos ${v}^\circ = ${c}$`]); },
      function () { var v = pick([30, 45, 60]), s = exakt(v, 1);
        return F(R`Lös ekvationen $\sin v = ${s}$ för $0^\circ \le v \le 180^\circ$.`, [['$v_1 =$', v], ['$v_2 =$', 180 - v]], ROTTER + ' Svara i grader.', ['Det finns två vinklar i intervallet.', R`$\sin v = \sin(180^\circ - v)$`], [R`$v = ${v}^\circ$ eller $v = 180^\circ - ${v}^\circ = ${180 - v}^\circ$`], true); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), sw = pick([0, 1]), a = t[sw], b = t[1 - sw], c = t[2];
        return N(R`$v$ är en spetsig vinkel och $\sin v = \frac{${a}}{${c}}$. Beräkna $\cos v$ exakt.`, b / c, [R`$\sin^2 v + \cos^2 v = 1$`], [R`$\cos^2 v = 1 - \frac{${a * a}}{${c * c}} = \frac{${b * b}}{${c * c}}$`, R`Spetsig vinkel: $\cos v = \frac{${b}}{${c}}$`], { format: TAL }); },
      function () { var v = rnd(10, 80), k = H.round(Math.cos(rad(v)), 2);
        return N(R`$\cos ${v}^\circ \approx ${num(k)}$. Vad är då $\cos ${180 - v}^\circ$?`, -k, ['Spegla punkten i y-axeln. Vad händer med x-koordinaten?'], [R`$\cos(180^\circ - v) = -\cos v$`, R`$\cos ${180 - v}^\circ \approx ${num(-k)}$`], { format: TAL }); }
    ],
    A: [
      function () { var v = pick([30, 45, 60, 120, 135, 150]), c = exakt(v, 0);
        return F(R`Lös ekvationen $\cos v = ${c}$ för $0^\circ \le v < 360^\circ$.`, [['$v_1 =$', v], ['$v_2 =$', 360 - v]], ROTTER + ' Svara i grader.', ['Cosinus är x-koordinaten. Vilka två punkter har den x-koordinaten?'], [R`$v = ${v}^\circ$ eller $v = 360^\circ - ${v}^\circ = ${360 - v}^\circ$`], true); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), sw = pick([0, 1]), a = t[sw], b = t[1 - sw], c = t[2];
        return N(R`$90^\circ < v < 180^\circ$ och $\sin v = \frac{${a}}{${c}}$. Beräkna $\cos v$ exakt.`, -b / c, [R`$\sin^2 v + \cos^2 v = 1$`, 'Vilket tecken har cosinus i andra kvadranten?'], [R`$\cos^2 v = \frac{${b * b}}{${c * c}}$`, R`Andra kvadranten: $\cos v < 0$, så $\cos v = -\frac{${b}}{${c}}$`], { format: TAL }); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), sw = pick([0, 1]), a = t[sw], b = t[1 - sw], c = t[2];
        return N(R`$v$ är en trubbig vinkel och $\sin v = \frac{${a}}{${c}}$. Beräkna $\tan v$ exakt.`, -a / b, [R`Ta fram $\cos v$ först.`, R`$\tan v = \frac{\sin v}{\cos v}$`], [R`$\cos v = -\frac{${b}}{${c}}$ (trubbig vinkel)`, R`$\tan v = \frac{${a}/${c}}{-${b}/${c}} = -\frac{${a}}{${b}}$`], { format: TAL }); },
      function () { var v = pick([30, 45, 60, 120, 135, 150]), w = Math.round(Math.sin(rad(2 * v)) * 1e9) / 1e9;
        var tex = w === 1 ? '1' : w === -1 ? '-1' : w > 0 ? R`\frac{\sqrt{3}}{2}` : R`-\frac{\sqrt{3}}{2}`;
        return M(R`Beräkna $2\sin ${v}^\circ \cos ${v}^\circ$ exakt.`, exVal(tex, ['1', '-1', R`\frac{\sqrt{3}}{2}`, R`-\frac{\sqrt{3}}{2}`, R`\frac{1}{2}`, R`-\frac{1}{2}`]), 0, ['Sätt in de exakta värdena och multiplicera.'], [R`$\sin ${v}^\circ = ${exakt(v, 1)}$ och $\cos ${v}^\circ = ${exakt(v, 0)}$`, R`$2 \cdot ${exakt(v, 1)} \cdot \left(${exakt(v, 0)}\right) = ${tex}$`]); }
    ]
  });

  /* ===== Triangelsatser ===== */
  function d1(x) { return x.toFixed(1).replace('.', '{,}'); }
  Plugga.nivaer('ma3/trigonometri/triangelsatser', {
    E: [
      function () { var a = rnd(3, 12), b = rnd(3, 12), C = rnd(20, 150), T = a * b * Math.sin(rad(C)) / 2;
        return N(R`En triangel har sidorna $${a}$ cm och $${b}$ cm, och vinkeln mellan dem är $${C}^\circ$. Beräkna arean. Avrunda till en decimal.`, T, ['Areasatsen: T = ab·sin C / 2.'], [R`$T = \frac{${a} \cdot ${b} \cdot \sin ${C}^\circ}{2} \approx ${d1(T)}$ cm²`], { format: EN_DEC, tol: 0.06, efter: 'cm²' }); },
      function () { var a = 2 * rnd(2, 8), b = 2 * rnd(2, 8);
        return N(R`En triangel har två sidor som är $${a}$ m och $${b}$ m, och mellanliggande vinkel $30^\circ$. Beräkna arean exakt.`, a * b / 4, [R`$\sin 30^\circ = \frac{1}{2}$`], [R`$T = \frac{${a} \cdot ${b} \cdot \frac{1}{2}}{2} = ${num(a * b / 4)}$ m²`], { format: TAL, efter: 'm²' }); },
      function () { var A = rnd(30, 80), B = rnd(30, 80), b = rnd(4, 15), a = b * Math.sin(rad(A)) / Math.sin(rad(B));
        return N(R`I triangeln $ABC$ är $A = ${A}^\circ$, $B = ${B}^\circ$ och $b = ${b}$ cm. Beräkna sidan $a$. Avrunda till en decimal.`, a, ['Sinussatsen: a / sin A = b / sin B.'], [R`$a = \frac{${b} \sin ${A}^\circ}{\sin ${B}^\circ} \approx ${d1(a)}$ cm`], { format: EN_DEC, tol: 0.06, efter: 'cm' }); },
      function () { var f = pick([0, 1, 2]);
        var q = ['Du vet två sidor och vinkeln mellan dem, och vill veta arean.', 'Du vet två vinklar och en sida, och vill veta en annan sida.', 'Du vet alla tre sidorna och vill veta en vinkel.'][f];
        return M(R`${q} Vilken sats använder du?`, ['Areasatsen', 'Sinussatsen', 'Cosinussatsen', 'Pythagoras sats'], f, ['Vilken sats kopplar ihop just de storheterna?'], [['Areasatsen: T = ab·sin C / 2.', 'Sinussatsen kopplar vinklar och motstående sidor.', 'Cosinussatsen kopplar tre sidor och en vinkel.'][f]]); }
    ],
    C: [
      function () { var a = rnd(4, 12), b = rnd(4, 12), c = rnd(Math.abs(a - b) + 1, a + b - 1), C = deg(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
        return N(R`En triangel har sidorna $a = ${a}$, $b = ${b}$ och $c = ${c}$. Beräkna vinkeln $C$. Avrunda till en decimal.`, C, ['Cosinussatsen, löst för cos C.'], [R`$\cos C = \frac{${a * a} + ${b * b} - ${c * c}}{2 \cdot ${a} \cdot ${b}} = \frac{${a * a + b * b - c * c}}{${2 * a * b}}$`, R`$C \approx ${d1(C)}^\circ$`], { format: EN_DEC, tol: 0.06, efter: '°' }); },
      function () { var a = rnd(4, 12), C = rnd(25, 150), b = rnd(4, 12), T = H.round(a * b * Math.sin(rad(C)) / 2, 1), bb = 2 * T / (a * Math.sin(rad(C)));
        return N(R`En triangel har arean $${num(T)}$ cm². En sida är $${a}$ cm och vinkeln mellan den och sidan $b$ är $${C}^\circ$. Beräkna $b$. Avrunda till en decimal.`, bb, ['Ställ upp areasatsen och lös ut b.'], [R`$${num(T)} = \frac{${a} \cdot b \cdot \sin ${C}^\circ}{2}$`, R`$b = \frac{2 \cdot ${num(T)}}{${a} \sin ${C}^\circ} \approx ${d1(bb)}$ cm`], { format: EN_DEC, tol: 0.06, efter: 'cm' }); },
      function () { var A = rnd(25, 70), a = rnd(6, 14), b = rnd(3, a - 1), B = deg(Math.asin(b * Math.sin(rad(A)) / a));
        return N(R`I triangeln $ABC$ är $A = ${A}^\circ$, $a = ${a}$ cm och $b = ${b}$ cm. Beräkna vinkeln $B$. Avrunda till en decimal.`, B, ['Sinussatsen: sin B / b = sin A / a.', 'B är mindre än A eftersom b < a.'], [R`$\sin B = \frac{${b} \sin ${A}^\circ}{${a}}$`, R`$B \approx ${d1(B)}^\circ$`], { format: EN_DEC, tol: 0.06, efter: '°' }); },
      function () { var a = rnd(2, 12), b = rnd(2, 12);
        return N(R`I en triangel är två sidor $${a}$ och $${b}$, och vinkeln mellan dem är $60^\circ$. Beräkna kvadraten på den tredje sidan exakt.`, a * a + b * b - a * b, [R`Cosinussatsen. $\cos 60^\circ = \frac{1}{2}$.`], [R`$c^2 = ${a * a} + ${b * b} - 2 \cdot ${a} \cdot ${b} \cdot \frac{1}{2}$`, R`$c^2 = ${a * a + b * b - a * b}$`], { etikett: '$c^2 =$' }); }
    ],
    A: [
      function () {
        var A, a, b, h, n;
        do { A = rnd(20, 70); b = rnd(5, 14); h = b * Math.sin(rad(A)); a = rnd(2, 16); } while (Math.abs(a - h) < 0.3 || a === b);
        n = a < h ? 0 : a < b ? 2 : 1;
        return N(R`I en triangel är $A = ${A}^\circ$, $a = ${a}$ cm och $b = ${b}$ cm. Hur många olika trianglar uppfyller detta?`, n, ['Jämför a med höjden b · sin A.', 'Om a ligger mellan höjden och b finns två lägen.'], [R`$b \sin A = ${b} \sin ${A}^\circ \approx ${d1(h)}$`, n === 0 ? R`$a < ${d1(h)}$: sidan a når inte fram. Ingen triangel.` : n === 2 ? R`$${d1(h)} < a < b$: sidan a kan läggas på två sätt. Två trianglar.` : R`$a > b$: bara ett läge. En triangel.`]); },
      function () { var a = rnd(4, 12), b = rnd(4, 12), c = rnd(Math.abs(a - b) + 1, a + b - 1), C = Math.acos((a * a + b * b - c * c) / (2 * a * b)), T = a * b * Math.sin(C) / 2;
        return N(R`En triangel har sidorna $${a}$ cm, $${b}$ cm och $${c}$ cm. Beräkna arean. Avrunda till en decimal.`, T, ['Ta fram en vinkel med cosinussatsen.', 'Använd sedan areasatsen.'], [R`$\cos C = \frac{${a * a + b * b - c * c}}{${2 * a * b}}$, $C \approx ${d1(deg(C))}^\circ$`, R`$T = \frac{${a} \cdot ${b} \sin C}{2} \approx ${d1(T)}$ cm²`], { format: EN_DEC, tol: 0.06, efter: 'cm²' }); },
      function () { var a = rnd(5, 12), b = rnd(5, 12), C = rnd(100, 160), T = H.round(a * b * Math.sin(rad(C)) / 2, 1), Cc = 180 - deg(Math.asin(2 * T / (a * b)));
        return N(R`En triangel har sidorna $${a}$ cm och $${b}$ cm och arean $${num(T)}$ cm². Vinkeln mellan sidorna är trubbig. Bestäm vinkeln. Avrunda till en decimal.`, Cc, ['Lös ut sin C ur areasatsen.', 'sin C = sin(180° − C). Vilken av de två vinklarna är trubbig?'], [R`$\sin C = \frac{2 \cdot ${num(T)}}{${a} \cdot ${b}}$`, R`Den spetsiga vinkeln är $\approx ${d1(180 - Cc)}^\circ$`, R`Trubbig: $C \approx 180^\circ - ${d1(180 - Cc)}^\circ = ${d1(Cc)}^\circ$`], { format: EN_DEC, tol: 0.11, efter: '°' }); },
      function () { var d = pick([40, 50, 60, 80, 100]), al = rnd(40, 80), be = rnd(40, 80), x = d * Math.sin(rad(be)) / Math.sin(rad(180 - al - be));
        return N(R`Från två punkter $A$ och $B$ på ena sidan av en å, $${d}$ m från varandra, siktar man mot ett träd $T$ på andra sidan. Vinkeln $TAB = ${al}^\circ$ och vinkeln $TBA = ${be}^\circ$. Hur långt är det från $A$ till trädet? Avrunda till en decimal.`, x, ['Ta fram den tredje vinkeln i triangeln.', 'Använd sinussatsen.'], [R`Vinkeln vid $T$: $180^\circ - ${al}^\circ - ${be}^\circ = ${180 - al - be}^\circ$`, R`$AT = \frac{${d} \sin ${be}^\circ}{\sin ${180 - al - be}^\circ} \approx ${d1(x)}$ m`], { format: EN_DEC, tol: 0.06, efter: 'm' }); }
    ]
  });
})();
