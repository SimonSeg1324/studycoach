/* Nivåindelade uppgifter för Åk 8: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ak8.js räknas som C-nivå. Laddas efter ak8.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.', BRAK = 'Svara med ett bråk, t.ex. 3/4, eller ett heltal.';
  var EN_DEC = 'Svara med en decimal.', PROC = 'Svara med ett tal (utan procenttecken).';
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(los) };
  }
  // flera svarsfält: f = [[etikett, värde], ...]
  function F(q, f, format, tips, los) {
    return { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1] }; }), format: format, tips: tips, losning: steg(los) };
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  // tolerans för svar med pi: räknar man med 3,14 eller avrundar till en decimal ska det godkännas
  function piTol(v) { return Math.max(0.051, Math.abs(v) * 0.003); }
  var PI_FORMAT = 'Svara med en decimal. Räkna med π på räknaren (3,14 går också bra).';

  /* ===== Potenser ===== */
  Plugga.nivaer('ak8/tal/potenser', {
    E: [
      function () { var a = rnd(2, 5), n = rnd(2, 4); var v = Math.pow(a, n);
        return N(R`Beräkna $${a}^${n}$.`, v, [R`$${a}^${n}$ betyder $${a}$ gånger sig själv $${n}$ gånger.`], [R`$${a}^${n} = ${Array(n + 1).join(a + ' \\cdot ').slice(0, -7)} = ${v}$`]); },
      function () { var n = rnd(2, 6);
        return N(R`Skriv $10^${n}$ som ett vanligt tal.`, Math.pow(10, n), ['Exponenten säger hur många nollor det blir efter ettan.'], [R`$10^${n}$ är en etta följd av $${n}$ nollor: $${Math.pow(10, n)}$`]); },
      function () { var a = rnd(2, 9), n = rnd(3, 6);
        return N(R`Skriv $${Array(n + 1).join(a + ' \\cdot ').slice(0, -7)}$ som en potens $${a}^n$. Vad är $n$?`, n, ['Räkna hur många gånger talet förekommer.'], [R`$${a}$ förekommer $${n}$ gånger, så det blir $${a}^${n}$.`], { etikett: '$n =$' }); },
      function () { var a = rnd(2, 99), e = pick([0, 1]);
        return N(R`Vad är $${a}^${e}$?`, e === 0 ? 1 : a, [e === 0 ? 'Tänk på mönstret 10³ = 1000, 10² = 100, 10¹ = 10, … Vad kommer sedan?' : 'Talet förekommer bara en gång.'], [e === 0 ? R`Varje tal (utom 0) upphöjt till $0$ är $1$.` : R`$${a}^1 = ${a}$`]); }
    ],
    C: [
      function () { var a = rnd(2, 9), m = rnd(2, 8), n = rnd(2, 8);
        return N(R`Skriv $${a}^${m} \cdot ${a}^${n}$ som en potens $${a}^k$. Vad är $k$?`, m + n, ['Hur många faktorer $' + a + '$ blir det totalt?'], [R`$${a}^${m} \cdot ${a}^${n} = ${a}^{${m} + ${n}} = ${a}^{${m + n}}$`], { etikett: '$k =$' }); },
      function () { var a = rnd(2, 9), n = rnd(2, 6), m = n + rnd(1, 6);
        return N(R`Skriv $\dfrac{${a}^{${m}}}{${a}^${n}}$ som en potens $${a}^k$. Vad är $k$?`, m - n, ['Lika många faktorer i täljare och nämnare tar ut varandra.'], [R`$\frac{${a}^{${m}}}{${a}^${n}} = ${a}^{${m} - ${n}} = ${a}^{${m - n}}$`], { etikett: '$k =$' }); },
      function () { var a = rnd(2, 9), m = rnd(2, 5), n = rnd(2, 4);
        return N(R`Skriv $(${a}^${m})^${n}$ som en potens $${a}^k$. Vad är $k$?`, m * n, [R`Det är $${n}$ stycken $${a}^${m}$ gånger varandra.`], [R`$(${a}^${m})^${n} = ${a}^{${m} \cdot ${n}} = ${a}^{${m * n}}$`], { etikett: '$k =$' }); },
      function () { var p = pick([[2, 5], [3, 4], [2, 6], [3, 5], [4, 5], [2, 3]]), a = p[0], b = p[1];
        var x = Math.pow(a, b), y = Math.pow(b, a);
        return M(R`Vilket är störst, $${a}^${b}$ eller $${b}^${a}$?`, [R`$${a}^${b}$`, R`$${b}^${a}$`, 'De är lika stora'], x > y ? 0 : x < y ? 1 : 2, ['Räkna ut båda.'], [R`$${a}^${b} = ${x}$ och $${b}^${a} = ${y}$`], true); }
    ],
    A: [
      function () { var n = rnd(1, 4);
        return N(R`Skriv $10^{-${n}}$ som ett decimaltal.`, Math.pow(10, -n), [R`$10^{-1} = \frac{1}{10}$.`, 'Negativ exponent betyder ett delat med potensen.'], [R`$10^{-${n}} = \frac{1}{10^${n}} = ${num(Math.pow(10, -n))}$`], { format: TAL }); },
      function () { var b = rnd(2, 4), n = pick([2, 4]);
        return N(R`Beräkna $-${b}^${n}$.`, -Math.pow(b, n), ['Potensen räknas före minustecknet.', R`Jämför med $(-${b})^${n}$, där minustecknet är med i basen.`], [R`$${b}^${n} = ${Math.pow(b, n)}$`, R`$-${b}^${n} = -${Math.pow(b, n)}$`]); },
      function () { var a = pick([2, 3, 5]), x = rnd(2, a === 2 ? 7 : 4);
        return N(R`Lös ekvationen $${a}^x = ${Math.pow(a, x)}$.`, x, ['Hur många gånger ska du multiplicera ' + a + ' med sig självt?'], [R`$${a}^${x} = ${Math.pow(a, x)}$, så $x = ${x}$.`], { etikett: '$x =$' }); },
      function () { var n = rnd(2, 4), a = pick([2, 4, 5]), b = num(10 / a);
        return N(R`Beräkna $${b}^${n} \cdot ${a}^${n}$ utan räknare.`, Math.pow(10, n), ['Faktorerna kan paras ihop två och två.', R`$a^n \cdot b^n = (a \cdot b)^n$`], [R`$${b}^${n} \cdot ${a}^${n} = (${b} \cdot ${a})^${n} = 10^${n} = ${Math.pow(10, n)}$`]); }
    ]
  });

  /* ===== Grundpotensform ===== */
  Plugga.nivaer('ak8/tal/grundpotensform', {
    E: [
      function () { var a = rnd(11, 99) / 10, n = rnd(3, 7), x = Math.round(a * Math.pow(10, n));
        return F(R`Skriv $${x}$ i grundpotensform $a \cdot 10^n$.`, [['$a =$', a], ['$n =$', n]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['Flytta kommat tills det står en siffra före det.', 'Antalet steg blir exponenten.'], [R`$${x} = ${num(a)} \cdot 10^${n}$`]); },
      function () { var a = rnd(11, 99) / 10, n = rnd(2, 5), x = Math.round(a * Math.pow(10, n));
        return N(R`Skriv $${num(a)} \cdot 10^${n}$ som ett vanligt tal.`, x, ['Flytta kommat ' + n + ' steg åt höger.'], [R`$${num(a)} \cdot 10^${n} = ${x}$`]); },
      function () { var a = rnd(2, 9), n = rnd(3, 8);
        return M('Vilket tal är skrivet i grundpotensform?', [R`$${a}{,}5 \cdot 10^${n}$`, R`$${a}5 \cdot 10^${n - 1}$`, R`$0{,}${a}5 \cdot 10^${n + 1}$`], 0, ['I grundpotensform står talet före tiopotensen mellan 1 och 10.'], [R`Bara $${a}{,}5$ ligger mellan $1$ och $10$.`]); },
      function () { var n = rnd(4, 9), ord = { 4: 'tiotusen', 5: 'hundratusen', 6: 'en miljon', 7: 'tio miljoner', 8: 'hundra miljoner', 9: 'en miljard' }[n];
        return N(R`Talet ${ord} skrivs $10^n$. Vad är $n$?`, n, ['Räkna nollorna.'], [R`${ord.charAt(0).toUpperCase() + ord.slice(1)} $= 1${Array(n + 1).join('0')} = 10^${n}$`], { etikett: '$n =$' }); }
    ],
    C: [
      function () { var a = rnd(11, 99) / 10, n = rnd(2, 5), x = H.round(a * Math.pow(10, -n), 8);
        return F(R`Skriv $${num(x)}$ i grundpotensform $a \cdot 10^n$.`, [['$a =$', a], ['$n =$', -n]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['Flytta kommat åt höger tills det står en siffra (inte noll) före det.', 'Flyttar du åt höger blir exponenten negativ.'], [R`Kommat flyttas $${n}$ steg åt höger: $${num(a)}$`, R`$${num(x)} = ${num(a)} \cdot 10^{-${n}}$`]); },
      function () { var a = pick([2, 3, 4]), b = pick([1.5, 2]), m = rnd(2, 6), n = rnd(2, 6);
        return F(R`Beräkna $(${a} \cdot 10^${m}) \cdot (${num(b)} \cdot 10^${n})$ och svara i grundpotensform $a \cdot 10^n$.`, [['$a =$', a * b], ['$n =$', m + n]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['Multiplicera talen för sig och tiopotenserna för sig.'], [R`$${a} \cdot ${num(b)} = ${num(a * b)}$`, R`$10^${m} \cdot 10^${n} = 10^{${m + n}}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), m = rnd(4, 8), n = m - rnd(1, 2);
        var x = a * Math.pow(10, m), y = b * Math.pow(10, n);
        return M(R`Vilket tal är störst, $${a} \cdot 10^${m}$ eller $${b} \cdot 10^${n}$?`, [R`$${a} \cdot 10^${m}$`, R`$${b} \cdot 10^${n}$`], x > y ? 0 : 1, ['Titta först på exponenterna.'], [R`$${a} \cdot 10^${m} = ${x}$ och $${b} \cdot 10^${n} = ${y}$`], true); },
      function () { var a = rnd(11, 99) / 10, ord = pick([['miljoner', 6], ['miljarder', 9]]);
        return F(R`Ett land har $${num(a)}$ ${ord[0]} invånare. Skriv antalet i grundpotensform $a \cdot 10^n$.`, [['$a =$', a], ['$n =$', ord[1]]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['En miljon är $10^6$ och en miljard är $10^9$.'], [R`$${num(a)}$ ${ord[0]} $= ${num(a)} \cdot 10^${ord[1]}$`]); }
    ],
    A: [
      function () { var b = pick([2, 3, 4]), q = pick([2, 1.5, 2.5]), a = b * q, m = rnd(6, 10), n = rnd(2, 5);
        return F(R`Beräkna $\dfrac{${num(a)} \cdot 10^{${m}}}{${b} \cdot 10^${n}}$ och svara i grundpotensform $a \cdot 10^n$.`, [['$a =$', q], ['$n =$', m - n]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['Dela talen för sig och tiopotenserna för sig.'], [R`$${num(a)} / ${b} = ${num(q)}$`, R`$10^{${m}} / 10^${n} = 10^{${m - n}}$`]); },
      function () { var a = rnd(3, 9), b = rnd(3, 9), m = rnd(2, 5), n = rnd(2, 5), p = a * b;
        return F(R`Beräkna $(${a} \cdot 10^${m}) \cdot (${b} \cdot 10^${n})$ och svara i grundpotensform $a \cdot 10^n$.`, [['$a =$', p / 10], ['$n =$', m + n + 1]], 'Fyll i a (mellan 1 och 10) och exponenten n.', ['Multiplicera talen och tiopotenserna för sig.', R`Blir talet framför större än $10$ måste du flytta kommat ett steg till.`], [R`$${a} \cdot ${b} = ${p}$ och $10^${m} \cdot 10^${n} = 10^{${m + n}}$`, R`$${p} \cdot 10^{${m + n}} = ${num(p / 10)} \cdot 10^{${m + n + 1}}$`]); },
      function () { var a = rnd(2, 9), b = rnd(1, 9), m = rnd(3, 5);
        var v = a * Math.pow(10, m) + b * Math.pow(10, m - 1);
        return N(R`Beräkna $${a} \cdot 10^${m} + ${b} \cdot 10^${m - 1}$. Svara som ett vanligt tal.`, v, ['Skriv om båda talen som vanliga tal först.', 'Tiopotenser kan inte adderas genom att lägga ihop exponenterna.'], [R`$${a * Math.pow(10, m)} + ${b * Math.pow(10, m - 1)} = ${v}$`]); },
      function () { var a = pick([2, 3, 4]), k = pick([2, 3]), m = rnd(7, 10), n = m - rnd(2, 4);
        return N(R`En stjärna är $${a * k} \cdot 10^{${m}}$ km bort och en annan $${a} \cdot 10^${n}$ km bort. Hur många gånger längre bort är den första?`, k * Math.pow(10, m - n), ['Dela avstånden med varandra.'], [R`$\frac{${a * k} \cdot 10^{${m}}}{${a} \cdot 10^${n}} = ${k} \cdot 10^{${m - n}} = ${k * Math.pow(10, m - n)}$`]); }
    ]
  });

  /* ===== Kvadratrötter ===== */
  Plugga.nivaer('ak8/tal/kvadratrotter', {
    E: [
      function () { var a = rnd(2, 15);
        return N(R`Beräkna $\sqrt{${a * a}}$.`, a, ['Vilket positivt tal gånger sig självt blir ' + a * a + '?'], [R`$${a} \cdot ${a} = ${a * a}$, så $\sqrt{${a * a}} = ${a}$.`]); },
      function () { var a = rnd(2, 9), n = a * a + rnd(1, 2 * a);
        return M(R`Mellan vilka heltal ligger $\sqrt{${n}}$?`, [R`$${a}$ och $${a + 1}$`, R`$${a - 1}$ och $${a}$`, R`$${a + 1}$ och $${a + 2}$`], 0, ['Vilka kvadrattal ligger närmast ' + n + '?'], [R`$${a}^2 = ${a * a}$ och $${a + 1}^2 = ${(a + 1) * (a + 1)}$`, R`$${n}$ ligger mellan dem, så $\sqrt{${n}}$ ligger mellan $${a}$ och $${a + 1}$.`]); },
      function () { var s = rnd(3, 12);
        return N(R`En kvadrat har arean $${s * s}\ \text{cm}^2$. Hur lång är sidan?`, s, ['Arean är sidan gånger sidan.'], [R`$\sqrt{${s * s}} = ${s}$ cm`], { efter: 'cm' }); },
      function () { var a = pick([2, 3, 5, 6, 7, 10, 11]);
        return N(R`Beräkna $\sqrt{${a}} \cdot \sqrt{${a}}$.`, a, ['Roten ur ett tal är det tal som gånger sig självt blir talet.'], [R`$\sqrt{${a}} \cdot \sqrt{${a}} = ${a}$`]); }
    ],
    C: [
      function () { var k = rnd(3, 15);
        return N(R`Lös ekvationen $\sqrt{x} = ${k}$.`, k * k, ['Vilket tal har kvadratroten ' + k + '?'], [R`$x = ${k}^2 = ${k * k}$`], { etikett: '$x =$' }); },
      function () { var n = pick([2, 3, 5, 6, 7, 8, 10, 12, 15, 20, 30, 40, 50]), v = H.round(Math.sqrt(n), 1);
        return N(R`Beräkna $\sqrt{${n}}$ med räknare. Avrunda till en decimal.`, v, ['Använd √-knappen.'], [R`$\sqrt{${n}} \approx ${num(H.round(Math.sqrt(n), 4))} \approx ${num(v)}$`], { tol: 0.051, format: EN_DEC }); },
      function () { var p = pick([[3, 4], [6, 8], [5, 12], [8, 15], [9, 12]]);
        return N(R`Beräkna $\sqrt{${p[0]}^2 + ${p[1]}^2}$.`, Math.sqrt(p[0] * p[0] + p[1] * p[1]), ['Räkna ut det som står under rottecknet först.', R`Obs: $\sqrt{a^2 + b^2}$ är inte $a + b$.`], [R`$${p[0]}^2 + ${p[1]}^2 = ${p[0] * p[0]} + ${p[1] * p[1]} = ${p[0] * p[0] + p[1] * p[1]}$`, R`$\sqrt{${p[0] * p[0] + p[1] * p[1]}} = ${Math.sqrt(p[0] * p[0] + p[1] * p[1])}$`]); },
      function () { var a = rnd(2, 9);
        return N(R`Beräkna $\sqrt{${num(a * a / 100)}}$.`, a / 10, [R`Skriv talet som ett bråk med nämnaren $100$.`], [R`$${num(a * a / 100)} = \frac{${a * a}}{100}$`, R`$\sqrt{\frac{${a * a}}{100}} = \frac{${a}}{10} = ${num(a / 10)}$`], { format: TAL }); }
    ],
    A: [
      function () { var a = rnd(2, 12);
        return M(R`Hur många lösningar har ekvationen $x^2 = ${a * a}$?`, ['Ingen', 'En', 'Två'], 2, ['Prova både ett positivt och ett negativt tal.'], [R`$${a}^2 = ${a * a}$ och $(-${a})^2 = ${a * a}$`, R`Två lösningar: $x = ${a}$ och $x = -${a}$.`], true); },
      function () { var a = rnd(2, 9), b = rnd(2, 9); while (a === b) b = rnd(2, 9);
        return N(R`Beräkna $\sqrt{\dfrac{${a * a}}{${b * b}}}$.`, a / b, ['Ta roten ur täljare och nämnare var för sig.'], [R`$\sqrt{\frac{${a * a}}{${b * b}}} = \frac{${a}}{${b}}${H.gcd(a, b) > 1 ? ' = ' + frac(a, b) : ''}$`], { format: BRAK }); },
      function () { var k = rnd(4, 12), d = pick([-2, -1, 1, 2]), n = k * k + d;
        return M(R`Vilket är störst, $\sqrt{${n}}$ eller $${k}$?`, [R`$\sqrt{${n}}$`, R`$${k}$`], d > 0 ? 0 : 1, [R`Skriv $${k}$ som en kvadratrot.`], [R`$${k} = \sqrt{${k * k}}$`, R`$${n} ${d > 0 ? '>' : '<'} ${k * k}$, så ${d > 0 ? R`$\sqrt{${n}}$` : R`$${k}$`} är störst.`], true); },
      function () { var s = rnd(3, 9), A = 2 * s * s;
        return N(R`En kvadrat har arean $${A}\ \text{cm}^2$. Hur lång är sidan? Avrunda till en decimal.`, H.round(Math.sqrt(A), 1), ['Sidan är roten ur arean.'], [R`$\sqrt{${A}} \approx ${num(H.round(Math.sqrt(A), 3))} \approx ${num(H.round(Math.sqrt(A), 1))}$ cm`], { efter: 'cm', tol: 0.051, format: EN_DEC }); }
    ]
  });

  /* ===== Förändringsfaktor ===== */
  Plugga.nivaer('ak8/procent/forandringsfaktor', {
    E: [
      function () { var p = pick([5, 8, 12, 15, 20, 25, 30, 40]);
        return N(R`Ett pris ökar med $${p}\,\%$. Vilken är förändringsfaktorn?`, 1 + p / 100, [R`Det nya priset är $100\,\% + ${p}\,\%$ av det gamla.`], [R`$100\,\% + ${p}\,\% = ${100 + p}\,\% = ${num(1 + p / 100)}$`], { format: TAL }); },
      function () { var p = pick([5, 10, 15, 20, 25, 30, 35, 40]);
        return N(R`En vara sänks med $${p}\,\%$. Vilken är förändringsfaktorn?`, 1 - p / 100, [R`Hur många procent av det gamla priset är kvar?`], [R`$100\,\% - ${p}\,\% = ${100 - p}\,\% = ${num(1 - p / 100)}$`], { format: TAL }); },
      function () { var f = pick([1.04, 1.15, 1.3, 0.92, 0.75, 0.6]), up = f > 1, p = Math.round(Math.abs(f - 1) * 100);
        return M(R`Förändringsfaktorn är $${num(f)}$. Vad betyder det?`, [R`En ökning med $${p}\,\%$`, R`En minskning med $${p}\,\%$`, R`En ökning med $${num(f * 100)}\,\%$`], up ? 0 : 1, ['Är faktorn större eller mindre än 1?'], [R`$${num(f)} ${up ? '>' : '<'} 1$, så det är en ${up ? 'ökning' : 'minskning'}.`, R`$|${num(f)} - 1| = ${num(p / 100)} = ${p}\,\%$`]); },
      function () { var f = pick([1.1, 1.2, 0.8, 0.9, 1.25, 0.75]), n = rnd(2, 20) * 20;
        return N(R`Ett pris på $${n}$ kr multipliceras med förändringsfaktorn $${num(f)}$. Vad blir det nya priset?`, H.round(n * f, 2), ['Nytt värde = gammalt värde · förändringsfaktor.'], [R`$${n} \cdot ${num(f)} = ${num(H.round(n * f, 2))}$ kr`], { efter: 'kr', format: TAL }); }
    ],
    C: [
      function () { var p = pick([10, 20, 25]), q = pick([10, 20]), n = rnd(2, 10) * 100;
        var f = (1 + p / 100) * (1 - q / 100);
        return N(R`Ett pris på $${n}$ kr höjs med $${p}\,\%$ och sänks sedan med $${q}\,\%$. Vad blir priset? Använd förändringsfaktorer.`, H.round(n * f, 2), ['Multiplicera förändringsfaktorerna.'], [R`$${n} \cdot ${num(1 + p / 100)} \cdot ${num(1 - q / 100)} = ${num(H.round(n * f, 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var f = pick([1.25, 0.8, 1.5, 0.75, 1.2]), gammal = rnd(2, 20) * 20, ny = H.round(gammal * f, 2);
        return N(R`Efter en förändring med faktorn $${num(f)}$ kostar en vara $${num(ny)}$ kr. Vad kostade den innan?`, gammal, ['Gammalt · faktor = nytt. Räkna baklänges.'], [R`$\text{gammalt} = ${num(ny)} / ${num(f)} = ${gammal}$ kr`], { efter: 'kr' }); },
      function () { var g = rnd(4, 20) * 50, f = pick([1.1, 1.2, 0.9, 0.85, 1.35, 0.7]), ny = H.round(g * f, 2);
        return N(R`En cykel kostade $${g}$ kr och kostar nu $${num(ny)}$ kr. Vilken är förändringsfaktorn?`, f, ['Förändringsfaktor = nytt värde / gammalt värde.'], [R`$${num(ny)} / ${g} = ${num(f)}$`], { format: TAL }); },
      function () { var p = pick([2, 3, 5]), n = rnd(10, 50) * 1000, ar = 3;
        var v = H.round(n * Math.pow(1 + p / 100, ar), 0);
        return N(R`Du sätter in $${n}$ kr på ett konto med $${p}\,\%$ ränta per år. Hur mycket finns på kontot efter $3$ år? Avrunda till hela kronor.`, v, ['Varje år multipliceras beloppet med samma faktor.'], [R`Faktor: $${num(1 + p / 100)}$`, R`$${n} \cdot ${num(1 + p / 100)}^3 \approx ${v}$ kr`], { efter: 'kr', tol: 1.01 }); }
    ],
    A: [
      function () { var p = pick([10, 20, 25, 50]);
        var f = (1 + p / 100) * (1 - p / 100), ch = H.round((1 - f) * 100, 2);
        return N(R`Ett pris höjs med $${p}\,\%$ och sänks sedan med $${p}\,\%$. Med hur många procent har priset ändrats totalt? Svara med minskningen i procent.`, ch, ['Multiplicera de två faktorerna.', 'Jämför produkten med 1.'], [R`$${num(1 + p / 100)} \cdot ${num(1 - p / 100)} = ${num(f)}$`, R`$1 - ${num(f)} = ${num(1 - f)}$, alltså en minskning med $${num(ch)}\,\%$.`], { efter: R`$\%$`, format: PROC }); },
      function () { var p = pick([5, 7, 10, 12, 15]), n = 0, x = 1; while (x < 2) { x *= 1 + p / 100; n++; }
        return N(R`Ett belopp växer med $${p}\,\%$ per år. Efter hur många hela år har det för första gången mer än fördubblats?`, n, ['Fördubblat betyder faktorn 2 jämfört med starten.', R`Prova: $${num(1 + p / 100)}^n$ för olika $n$.`], [R`$${num(1 + p / 100)}^{${n - 1}} \approx ${num(H.round(Math.pow(1 + p / 100, n - 1), 3))}$ och $${num(1 + p / 100)}^{${n}} \approx ${num(H.round(Math.pow(1 + p / 100, n), 3))}$`, R`Första gången över $2$ är efter $${n}$ år.`], { efter: 'år' }); },
      function () { var p = pick([10, 20, 25, 40, 50]), q = H.round(100 * (1 - 1 / (1 + p / 100)), 1);
        return N(R`Ett pris höjdes med $${p}\,\%$. Med hur många procent måste det nya priset sänkas för att bli som förut? Avrunda till en decimal.`, q, [R`Vilken faktor $f$ gör att $${num(1 + p / 100)} \cdot f = 1$?`], [R`$f = 1 / ${num(1 + p / 100)} \approx ${num(H.round(1 / (1 + p / 100), 4))}$`, R`Sänkning: $1 - ${num(H.round(1 / (1 + p / 100), 4))} \approx ${num(q)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var p = pick([10, 20, 30]), n = rnd(2, 4);
        var f = Math.pow(1 - p / 100, n);
        return N(R`En bil tappar $${p}\,\%$ av sitt värde varje år. Hur stor andel av ursprungsvärdet är kvar efter $${n}$ år? Svara i procent med en decimal.`, H.round(f * 100, 1), [R`Faktorn per år är $${num(1 - p / 100)}$.`], [R`$${num(1 - p / 100)}^${n} \approx ${num(H.round(f, 4))}$`, R`Det är $${num(H.round(f * 100, 1))}\,\%$ av ursprungsvärdet.`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); }
    ]
  });

  /* ===== Procent och procentenheter ===== */
  Plugga.nivaer('ak8/procent/procentenheter', {
    E: [
      function () { var a = rnd(10, 30), b = a + rnd(2, 9);
        return N(R`Ett parti hade $${a}\,\%$ av rösterna och fick sedan $${b}\,\%$. Hur många procentenheter ökade partiet?`, b - a, ['Procentenheter är skillnaden mellan procentsatserna.'], [R`$${b} - ${a} = ${b - a}$ procentenheter`], { efter: 'procentenheter' }); },
      function () { var a = pick([1.5, 2, 2.5, 3, 3.5]), b = a + pick([0.5, 1, 1.5]);
        return N(R`Räntan höjs från $${num(a)}\,\%$ till $${num(b)}\,\%$. Hur många procentenheter höjdes den?`, b - a, ['Dra den gamla räntan från den nya.'], [R`$${num(b)} - ${num(a)} = ${num(b - a)}$ procentenheter`], { efter: 'procentenheter', format: TAL }); },
      function () { var a = rnd(20, 40), d = rnd(2, 8);
        return N(R`Andelen elever som cyklar till skolan minskade från $${a}\,\%$ med $${d}$ procentenheter. Hur många procent cyklar nu?`, a - d, ['Procentenheter dras av direkt.'], [R`$${a}\,\% - ${d} = ${a - d}\,\%$`], { efter: R`$\%$`, format: PROC }); },
      function () { var a = pick([10, 20, 25]), b = a * 2;
        return M(R`Arbetslösheten steg från $${a}\,\%$ till $${b}\,\%$. Vilket påstående stämmer?`, [R`Den ökade med $${b - a}$ procentenheter`, R`Den ökade med $${b - a}\,\%$`, 'Den ökade med 2 procentenheter'], 0, ['Skillnaden mellan två procentsatser mäts i procentenheter.'], [R`$${b} - ${a} = ${b - a}$ procentenheter.`, R`I procent räknat ökade den med $100\,\%$, eftersom den fördubblades.`]); }
    ],
    C: [
      function () { var a = pick([10, 20, 25, 40, 50]), d = pick([5, 10]), b = a + d;
        return N(R`Ett parti gick från $${a}\,\%$ till $${b}\,\%$. Hur många procent ökade partiets andel?`, d / a * 100, [R`Ökningen är $${d}$ procentenheter. Hur stor del är det av $${a}$?`], [R`$\frac{${d}}{${a}} = ${num(d / a)} = ${num(d / a * 100)}\,\%$`], { efter: R`$\%$`, format: PROC }); },
      function () { var a = pick([4, 5, 8, 10]), b = a - pick([1, 2]);
        var p = H.round((a - b) / a * 100, 1);
        return F(R`Räntan sänks från $${a}\,\%$ till $${b}\,\%$. Hur många procentenheter och hur många procent sänks den?`, [['procentenheter', a - b], ['procent', p]], 'Fyll i båda talen. Procenten med en decimal om det behövs.', ['Procentenheter: skillnaden.', 'Procent: skillnaden delat med det ursprungliga.'], [R`$${a} - ${b} = ${a - b}$ procentenheter`, R`$\frac{${a - b}}{${a}} \approx ${num(p)}\,\%$`]); },
      function () { var a = pick([20, 30, 40]), p = pick([10, 25, 50]), b = a * (1 + p / 100);
        return N(R`Andelen som tränar ökade med $${p}\,\%$ från $${a}\,\%$. Vilken är andelen nu?`, b, [R`$${p}\,\%$ ökning räknas på $${a}$.`], [R`$${a} \cdot ${num(1 + p / 100)} = ${num(b)}$`, R`Andelen är nu $${num(b)}\,\%$.`], { efter: R`$\%$`, format: PROC }); },
      function () { var a = pick([2, 4, 5]), b = a * 2;
        return M(R`Ett partis stöd gick från $${a}\,\%$ till $${b}\,\%$. En tidning skriver att stödet ökade med $${b - a}\,\%$. Har tidningen rätt?`, JN, 1, ['Vad är skillnaden mellan procent och procentenheter?'], [R`Ökningen är $${b - a}$ procentenheter.`, R`Räknat i procent är det $\frac{${b - a}}{${a}} = 100\,\%$, eftersom stödet fördubblades.`], true); }
    ],
    A: [
      function () { var a = rnd(12, 30), b = a + rnd(1, 6), p = H.round((b - a) / a * 100, 1);
        return N(R`Andelen som röstade ökade från $${a}\,\%$ till $${b}\,\%$. Hur många procent ökade andelen? Avrunda till en decimal.`, p, ['Räkna först ut ökningen i procentenheter.', 'Dela sedan med den gamla andelen.'], [R`Ökning: $${b - a}$ procentenheter`, R`$\frac{${b - a}}{${a}} \approx ${num(p)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var a = pick([20, 25, 40, 50]), p = pick([10, 20]), d = a * p / 100;
        return N(R`Ett partis stöd är $${a}\,\%$ och ska öka med $${p}\,\%$. Hur många procentenheter blir det?`, d, [R`Räkna ut $${p}\,\%$ av $${a}$.`], [R`$${num(p / 100)} \cdot ${a} = ${num(d)}$ procentenheter`], { efter: 'procentenheter', format: TAL }); },
      function () { var a = pick([4, 5, 6, 8]), b = a + pick([1, 2]);
        return M(R`Ränta A höjs från $${a}\,\%$ till $${b}\,\%$. Ränta B höjs från $${a + 4}\,\%$ till $${b + 4}\,\%$. Vilken höjning är störst i procent räknat?`, ['A', 'B', 'Lika stora'], 0, ['Båda höjs lika många procentenheter.', 'Jämför höjningen med startvärdet.'], [R`A: $\frac{${b - a}}{${a}} \approx ${num(H.round((b - a) / a * 100, 1))}\,\%$`, R`B: $\frac{${b - a}}{${a + 4}} \approx ${num(H.round((b - a) / (a + 4) * 100, 1))}\,\%$`, 'A har lägre startvärde, så samma ökning blir mer i procent.'], true); },
      function () { var a = pick([30, 40, 50, 60]), p = pick([10, 20, 25]), b = a * (1 - p / 100);
        return N(R`Andelen elever som går till skolan minskade med $${p}\,\%$ från $${a}\,\%$. Hur många procentenheter minskade den?`, a - b, [R`Räkna först ut den nya andelen.`], [R`Ny andel: $${a} \cdot ${num(1 - p / 100)} = ${num(b)}\,\%$`, R`Minskning: $${a} - ${num(b)} = ${num(a - b)}$ procentenheter`], { efter: 'procentenheter', format: TAL }); }
    ]
  });

  /* ===== Parenteser ===== */
  Plugga.nivaer('ak8/algebra/parenteser', {
    E: [
      function () { var a = rnd(2, 9), b = rnd(1, 9);
        return F(R`Multiplicera in: $${a}(x + ${b})$. Skriv som $ax + b$.`, [['$a =$', a], ['$b =$', a * b]], 'Fyll i talen a och b.', ['Talet framför parentesen multipliceras med båda termerna.'], [R`$${a}(x + ${b}) = ${a}x + ${a * b}$`]); },
      function () { var a = rnd(2, 9), b = rnd(1, 9);
        return F(R`Multiplicera in: $${a}(${b} - x)$. Skriv som $ax + b$.`, [['$a =$', -a], ['$b =$', a * b]], 'Fyll i talen a och b. Tänk på tecknet.', ['Båda termerna i parentesen multipliceras med ' + a + '.'], [R`$${a}(${b} - x) = ${a * b} - ${a}x = -${a}x + ${a * b}$`]); },
      function () { var b = rnd(2, 9);
        return M(R`Vilket uttryck är lika med $-(x - ${b})$?`, [R`$-x + ${b}$`, R`$-x - ${b}$`, R`$x - ${b}$`, R`$x + ${b}$`], 0, ['Ett minustecken framför parentesen byter tecken på alla termer inuti.'], [R`$-(x - ${b}) = -x + ${b}$`]); },
      function () { var a = rnd(2, 6), b = rnd(1, 9), x = rnd(2, 9);
        return N(R`Multiplicera in och beräkna sedan $${a}(x + ${b})$ för $x = ${x}$.`, a * (x + b), ['Du kan multiplicera in först eller sätta in direkt. Svaret blir detsamma.'], [R`$${a}x + ${a * b}$`, R`$${a} \cdot ${x} + ${a * b} = ${a * (x + b)}$`]); }
    ],
    C: [
      function () { var a = rnd(2, 5), b = rnd(1, 6), c = rnd(2, 5), d = rnd(1, 6);
        return F(R`Förenkla $${a}(x + ${b}) + ${c}(x + ${d})$. Skriv som $ax + b$.`, [['$a =$', a + c], ['$b =$', a * b + c * d]], 'Fyll i talen a och b.', ['Multiplicera in i båda parenteserna först.'], [R`$${a}x + ${a * b} + ${c}x + ${c * d}$`, R`$= ${a + c}x + ${a * b + c * d}$`]); },
      function () { var a = nz(-9, 9);
        return F(R`Multiplicera in: $x(x ${sgn(a)} ${Math.abs(a)})$. Skriv som $x^2 + bx$.`, [['$b =$', a]], 'Fyll i talet b.', [R`$x \cdot x = x^2$`], [R`$x(x ${sgn(a)} ${Math.abs(a)}) = x^2 ${sgn(a)} ${Math.abs(a)}x$`]); },
      function () { var a = rnd(1, 7), b = rnd(1, 7);
        return F(R`Multiplicera ihop $(x + ${a})(x + ${b})$. Skriv som $x^2 + px + q$.`, [['$p =$', a + b], ['$q =$', a * b]], 'Fyll i talen p och q.', ['Varje term i första parentesen multipliceras med varje term i den andra.'], [R`$x \cdot x + x \cdot ${b} + ${a} \cdot x + ${a} \cdot ${b}$`, R`$= x^2 + ${a + b}x + ${a * b}$`]); },
      function () { var a = rnd(3, 6), b = rnd(1, 6), c = rnd(2, 5), d = rnd(1, 6); while (c === a) c = rnd(2, 5);
        return F(R`Förenkla $${a}(x + ${b}) - ${c}(x - ${d})$. Skriv som $ax + b$.`, [['$a =$', a - c], ['$b =$', a * b + c * d]], 'Fyll i talen a och b.', ['Minustecknet framför den andra parentesen påverkar båda termerna.'], [R`$${a}x + ${a * b} - ${c}x + ${c * d}$`, R`$= ${a - c === 1 ? '' : a - c === -1 ? '-' : a - c}x + ${a * b + c * d}$`]); }
    ],
    A: [
      function () { var a = rnd(1, 8), b = rnd(1, 8); while (a === b) b = rnd(1, 8);
        return F(R`Multiplicera ihop $(x + ${a})(x - ${b})$. Skriv som $x^2 + px + q$.`, [['$p =$', a - b], ['$q =$', -a * b]], 'Fyll i talen p och q. Tänk på tecknen.', ['Multiplicera varje term med varje term.', 'Plus gånger minus blir minus.'], [R`$x^2 - ${b}x + ${a}x - ${a * b}$`, R`$= x^2 ${sgn(a - b)} ${Math.abs(a - b)}x - ${a * b}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9);
        return N(R`Bryt ut $${a}$: $${a}x + ${a * b} = ${a}(x + \square)$. Vad står i rutan?`, b, ['Vad ska ' + a + ' multipliceras med för att bli ' + a * b + '?'], [R`$${a} \cdot ${b} = ${a * b}$, så $${a}x + ${a * b} = ${a}(x + ${b})$`]); },
      function () { var a = rnd(1, 9);
        return F(R`Utveckla $(x + ${a})^2$. Skriv som $x^2 + px + q$.`, [['$p =$', 2 * a], ['$q =$', a * a]], 'Fyll i talen p och q.', [R`$(x + ${a})^2 = (x + ${a})(x + ${a})$`, 'Glöm inte de två mittentermerna.'], [R`$x^2 + ${a}x + ${a}x + ${a * a} = x^2 + ${2 * a}x + ${a * a}$`]); },
      function () { var a = rnd(2, 5), b = rnd(1, 6), x = rnd(1, 9), c = rnd(1, a - 1), rhs = a * (x + b) - c * x;
        return N(R`Lös ekvationen $${a}(x + ${b}) = ${c === 1 ? '' : c}x + ${rhs}$.`, x, ['Multiplicera in först.', 'Samla x på ena sidan.'], [R`$${a}x + ${a * b} = ${c === 1 ? '' : c}x + ${rhs}$`, R`$${a - c === 1 ? '' : a - c}x = ${rhs - a * b}$`, R`$x = ${x}$`], { etikett: '$x =$' }); }
    ]
  });

  /* ===== Ekvationer med x på båda sidor ===== */
  Plugga.nivaer('ak8/algebra/ekvationer', {
    E: [
      function () { var c = rnd(1, 5), a = c + rnd(1, 4), x = rnd(1, 9), d = (a - c) * x;
        return N(R`Lös ekvationen $${a}x = ${c === 1 ? '' : c}x + ${d}$.`, x, ['Dra bort ' + (c === 1 ? '' : c) + 'x från båda sidor.'], (a - c === 1 ? [R`$x = ${d}$`] : [R`$${a - c}x = ${d}$`, R`$x = ${x}$`]), { etikett: '$x =$' }); },
      function () { var a = rnd(2, 6), b = rnd(1, 9), x = rnd(1, 9), c = (a - 1) * x + b;
        return N(R`Lös ekvationen $${a}x + ${b} = x + ${c}$.`, x, ['Samla x-termerna på vänster sida och talen på höger.'], [R`$${a}x - x = ${c} - ${b}$`, R`$${a - 1 === 1 ? '' : a - 1}x = ${c - b}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var x = rnd(1, 12), b = rnd(1, 9), c = x + b;
        return N(R`Lös ekvationen $2x - ${b} = x + ${c - 2 * b}$.`.replace('+ -', '- '), x, ['Dra bort x från båda sidor.'], [R`$x - ${b} = ${num(c - 2 * b)}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(3, 7), x = rnd(2, 9), b = rnd(1, Math.min(3, a - 1)); // a = b gav 0x = 0 (alla x är lösningar)
        return N(R`Lös ekvationen $${a}x - ${b === 1 ? '' : b}x = ${(a - b) * x}$.`, x, ['Förenkla vänster sida först.'], a - b === 1 ? [R`$x = ${x}$`] : [R`$${a - b}x = ${(a - b) * x}$`, R`$x = ${(a - b) * x} / ${a - b} = ${x}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var a = rnd(2, 5), b = rnd(1, 5), c = a + rnd(1, 3), x = nz(-5, 8), d = a * (x + b) - c * x;
        return N(R`Lös ekvationen $${a}(x + ${b}) = ${c}x ${sgn(d)} ${Math.abs(d)}$.`, x, ['Multiplicera in först.'], [R`$${a}x + ${a * b} = ${c}x ${sgn(d)} ${Math.abs(d)}$`, R`$${a * b - d} = ${c - a === 1 ? '' : c - a}x$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 5), x = a * rnd(1, 8), b = rnd(1, 9), c = x / a + b;
        return N(R`Lös ekvationen $\dfrac{x}{${a}} + ${b} = ${c}$.`, x, ['Ta bort ' + b + ' först.', 'Multiplicera sedan med ' + a + '.'], [R`$\frac{x}{${a}} = ${c - b}$`, R`$x = ${c - b} \cdot ${a} = ${x}$`], { etikett: '$x =$' }); },
      function () { var f1 = rnd(0, 3) * 50, p1 = rnd(3, 6), p2 = p1 - rnd(1, 2), x = rnd(5, 20) * 5, f2 = f1 + (p1 - p2) * x;
        return N(R`Abonnemang A kostar $${f1}$ kr i månaden plus $${p1}$ kr per samtal. Abonnemang B kostar $${f2}$ kr plus $${p2}$ kr per samtal. Vid hur många samtal kostar de lika mycket?`, x, ['Kalla antalet samtal x och skriv kostnaden för båda.', 'Sätt uttrycken lika med varandra.'], [R`$${f1} + ${p1}x = ${f2} + ${p2}x$`, R`$${p1 - p2 === 1 ? '' : p1 - p2}x = ${f2 - f1}$`, R`$x = ${x}$`], { efter: 'samtal' }); },
      function () { var a = rnd(2, 6), x = nz(-6, 6), b = rnd(1, 9), c = -a * x + b;
        return N(R`Lös ekvationen $${b} - ${a}x = ${num(c)}$.`, x, ['Dra bort ' + b + ' från båda sidor.', 'Dela med talet framför x, minustecknet inräknat.'], [R`$-${a}x = ${num(c - b)}$`, R`$x = ${num(c - b)} / (-${a}) = ${num(x)}$`], { etikett: '$x =$' }); }
    ],
    A: [
      function () { var a = rnd(2, 4), b = rnd(1, 5), c = rnd(2, 4), d = rnd(1, 5), x = nz(-5, 6);
        while (a === c) c = rnd(2, 4);
        var e = a * (x + b) - c * (x - d);
        return N(R`Lös ekvationen $${a}(x + ${b}) = ${c}(x - ${d}) ${sgn(e)} ${Math.abs(e)}$.`, x, ['Multiplicera in på båda sidor.', 'Samla x på ena sidan och talen på den andra.'], [R`$${a}x + ${a * b} = ${c}x - ${c * d} ${sgn(e)} ${Math.abs(e)}$`, R`$${num(a - c)}x = ${num(e - c * d - a * b)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var p = pick([[2, 3], [3, 4], [2, 5], [4, 6]]), k = p[0] * p[1] / H.gcd(p[0], p[1]), x = k * rnd(1, 4), c = x / p[0] - x / p[1];
        return N(R`Lös ekvationen $\dfrac{x}{${p[0]}} = \dfrac{x}{${p[1]}} + ${num(c)}$.`, x, ['Multiplicera alla termer med ' + k + ' så att bråken försvinner.'], [R`$${k / p[0]}x = ${k / p[1]}x + ${num(c * k)}$`].concat(k / p[0] - k / p[1] === 1 ? [R`$x = ${x}$`] : [R`$${k / p[0] - k / p[1]}x = ${num(c * k)}$`, R`$x = ${x}$`]), { etikett: '$x =$' }); },
      // Om x år är mamman k gånger så gammal: M0 + x = k(b + x)
      function () { var b = rnd(8, 14), k = pick([3, 4]), x = rnd(2, 8), M0 = k * (b + x) - x;
        return N(R`Ella är $${b}$ år och hennes mamma $${M0}$ år. Om hur många år är mamman exakt $${k}$ gånger så gammal som Ella?`, x, ['Kalla antalet år x. Hur gamla är de då?', 'Mammans ålder ska vara ' + k + ' gånger Ellas.'], [R`$${M0} + x = ${k}(${b} + x)$`, R`$${M0} + x = ${k * b} + ${k}x$`, R`$${M0 - k * b} = ${k - 1}x$, så $x = ${x}$`], { efter: 'år' }); },
      function () { var a = rnd(2, 5), b = rnd(1, 9), typ = pick([0, 1]);
        var q = typ === 0 ? R`$${a}(x + ${b}) = ${a}x + ${a * b}$` : R`$${a}(x + ${b}) = ${a}x + ${a * b + 1}$`;
        return M(R`Hur många lösningar har ekvationen ${q}?`, ['Ingen lösning', 'Exakt en', 'Oändligt många'], typ === 0 ? 2 : 0, ['Multiplicera in och jämför sidorna.'], [R`Vänster sida: $${a}x + ${a * b}$`, typ === 0 ? 'Båda sidor är exakt lika, så alla x är lösningar.' : R`Dra bort $${a}x$: $${a * b} = ${a * b + 1}$, vilket aldrig stämmer. Ingen lösning.`], true); }
    ]
  });

  /* ===== Cirkeln ===== */
  Plugga.nivaer('ak8/geometri/cirkeln', {
    E: [
      function () { var d = rnd(2, 20), v = Math.PI * d;
        return N(R`En cirkel har diametern $${d}$ cm. Hur lång är omkretsen? Avrunda till en decimal.`, H.round(v, 1), [R`Omkrets $= \pi \cdot d$.`], [R`$\pi \cdot ${d} \approx ${num(H.round(v, 1))}$ cm`], { efter: 'cm', tol: piTol(v), format: PI_FORMAT }); },
      function () { var r = rnd(2, 12), v = Math.PI * r * r;
        return N(R`En cirkel har radien $${r}$ cm. Hur stor är arean? Avrunda till en decimal.`, H.round(v, 1), [R`Area $= \pi \cdot r^2$.`, 'Kvadrera radien först.'], [R`$\pi \cdot ${r}^2 = \pi \cdot ${r * r} \approx ${num(H.round(v, 1))}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$`, tol: piTol(v), format: PI_FORMAT }); },
      function () { var r = rnd(2, 15), v = 2 * Math.PI * r;
        return N(R`Ett runt bord har radien $${r}$ dm. Hur lång är kanten runt bordet? Avrunda till en decimal.`, H.round(v, 1), ['Diametern är dubbla radien.', R`Omkrets $= \pi \cdot d$.`], [R`$d = 2 \cdot ${r} = ${2 * r}$ dm`, R`$\pi \cdot ${2 * r} \approx ${num(H.round(v, 1))}$ dm`], { efter: 'dm', tol: piTol(v), format: PI_FORMAT }); },
      function () { var r = rnd(3, 30);
        return M(R`En cirkel har radien $${r}$ cm. Vilket påstående stämmer?`, [R`Diametern är $${2 * r}$ cm`, R`Diametern är $${r}$ cm`, R`Diametern är $${num(r / 2)}$ cm`], 0, ['Diametern går genom mittpunkten från kant till kant.'], [R`Diametern är två radier: $2 \cdot ${r} = ${2 * r}$ cm.`]); }
    ],
    C: [
      function () { var d = rnd(4, 30), O = H.round(Math.PI * d, 1);
        return N(R`En cirkel har omkretsen $${num(O)}$ cm. Hur stor är diametern? Avrunda till heltal.`, d, [R`Omkrets $= \pi \cdot d$. Räkna baklänges.`], [R`$d = ${num(O)} / \pi \approx ${d}$ cm`], { efter: 'cm', tol: 0.51 }); },
      function () { var d = rnd(2, 12) * 2, v = Math.PI * d * d / 4;
        return N(R`En pizza har diametern $${d}$ cm. Hur stor är arean? Avrunda till en decimal.`, H.round(v, 1), ['Arean räknas med radien.'], [R`$r = ${d} / 2 = ${d / 2}$ cm`, R`$\pi \cdot ${d / 2}^2 \approx ${num(H.round(v, 1))}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$`, tol: piTol(v), format: PI_FORMAT }); },
      function () { var r = rnd(2, 10), v = Math.PI * r * r / 2;
        return N(R`En halvcirkel har radien $${r}$ m. Hur stor är arean? Avrunda till en decimal.`, H.round(v, 1), ['Räkna ut arean av hela cirkeln först.'], [R`Hel cirkel: $\pi \cdot ${r * r} \approx ${num(H.round(2 * v, 2))}$`, R`Halva: $\approx ${num(H.round(v, 1))}\ \text{m}^2$`], { efter: R`$\text{m}^2$`, tol: piTol(v), format: PI_FORMAT }); },
      function () { var d = rnd(2, 10) * 2, v = Math.PI * d / 2 + d;
        return N(R`En halvcirkel har diametern $${d}$ cm. Hur lång är omkretsen av hela figuren (bågen plus den raka kanten)? Avrunda till en decimal.`, H.round(v, 1), ['Bågen är halva cirkelns omkrets.', 'Glöm inte den raka sidan.'], [R`Bågen: $\pi \cdot ${d} / 2 \approx ${num(H.round(Math.PI * d / 2, 2))}$`, R`Plus diametern: $${num(H.round(Math.PI * d / 2, 2))} + ${d} \approx ${num(H.round(v, 1))}$ cm`], { efter: 'cm', tol: piTol(v), format: PI_FORMAT }); }
    ],
    A: [
      function () { var r = rnd(2, 12), A = H.round(Math.PI * r * r, 1);
        return N(R`En cirkel har arean $${num(A)}\ \text{cm}^2$. Hur stor är radien? Avrunda till heltal.`, r, [R`Dela arean med $\pi$ först.`, 'Ta sedan roten ur.'], [R`$r^2 = ${num(A)} / \pi \approx ${num(H.round(A / Math.PI, 2))}$`, R`$r \approx ${r}$ cm`], { efter: 'cm', tol: 0.51 }); },
      function () { var R1 = rnd(5, 12), r = rnd(2, R1 - 2), v = Math.PI * (R1 * R1 - r * r);
        return N(R`En ring består av en cirkel med radien $${R1}$ cm där en cirkel med radien $${r}$ cm (samma mittpunkt) är bortklippt. Hur stor är ringens area? Avrunda till en decimal.`, H.round(v, 1), ['Stora cirkelns area minus lilla cirkelns area.'], [R`$\pi \cdot ${R1 * R1} - \pi \cdot ${r * r} = \pi \cdot ${R1 * R1 - r * r} \approx ${num(H.round(v, 1))}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$`, tol: piTol(v), format: PI_FORMAT }); },
      function () { var k = pick([2, 3, 4]);
        return N(R`Radien i en cirkel blir $${k}$ gånger så stor. Hur många gånger större blir arean?`, k * k, ['Prova med radien 1 och radien ' + k + '.'], [R`$\pi \cdot (${k}r)^2 = ${k * k} \cdot \pi r^2$`, R`Arean blir $${k * k}$ gånger så stor.`]); },
      function () { var d = pick([50, 60, 70]), s = rnd(2, 9) * 100, v = s * 100 / (Math.PI * d);
        while (v % 1 < 0.05 || v % 1 > 0.95) { s += 100; v = s * 100 / (Math.PI * d); } // inte så nära ett heltal att 3,14 för π ger ett annat svar
        return N(R`Ett cykelhjul har diametern $${d}$ cm. Hur många hela varv snurrar hjulet på $${s}$ m?`, Math.floor(v), ['Hur långt rullar hjulet på ett varv?', 'Gör om till samma enhet.'], [R`Ett varv: $\pi \cdot ${d} \approx ${num(H.round(Math.PI * d, 1))}$ cm`, R`$${s}$ m $= ${s * 100}$ cm`, R`$${s * 100} / ${num(H.round(Math.PI * d, 1))} \approx ${num(H.round(v, 1))}$, alltså $${Math.floor(v)}$ hela varv`], { efter: 'varv' }); }
    ]
  });

  /* ===== Volym ===== */
  Plugga.nivaer('ak8/geometri/volym', {
    E: [
      function () { var l = rnd(2, 12), b = rnd(2, 9), h = rnd(2, 9);
        return N(R`Ett rätblock är $${l}$ cm långt, $${b}$ cm brett och $${h}$ cm högt. Vad är volymen?`, l * b * h, ['Volym = längd · bredd · höjd.'], [R`$${l} \cdot ${b} \cdot ${h} = ${l * b * h}\ \text{cm}^3$`], { efter: R`$\text{cm}^3$` }); },
      function () { var s = rnd(2, 10);
        return N(R`En kub har sidan $${s}$ dm. Vad är volymen?`, s * s * s, ['Alla sidor är lika långa.'], [R`$${s}^3 = ${s * s * s}\ \text{dm}^3$`], { efter: R`$\text{dm}^3$` }); },
      function () { var B = rnd(5, 40), h = rnd(2, 12);
        return N(R`Ett prisma har basytan $${B}\ \text{cm}^2$ och höjden $${h}$ cm. Vad är volymen?`, B * h, ['Volym = basyta · höjd.'], [R`$${B} \cdot ${h} = ${B * h}\ \text{cm}^3$`], { efter: R`$\text{cm}^3$` }); },
      function () { var v = rnd(2, 60);
        return N(R`En hink rymmer $${v}\ \text{dm}^3$. Hur många liter är det?`, v, [R`$1\ \text{dm}^3 = 1$ liter.`], [R`$${v}\ \text{dm}^3 = ${v}$ liter`], { efter: 'liter' }); }
    ],
    C: [
      function () { var r = rnd(2, 10), h = rnd(3, 20), v = Math.PI * r * r * h;
        return N(R`En cylinder har radien $${r}$ cm och höjden $${h}$ cm. Vad är volymen? Avrunda till heltal.`, Math.round(v), ['Basytan är en cirkel.', 'Volym = basyta · höjd.'], [R`Basyta: $\pi \cdot ${r * r} \approx ${num(H.round(Math.PI * r * r, 2))}$`, R`Volym: $\approx ${Math.round(v)}\ \text{cm}^3$`], { efter: R`$\text{cm}^3$`, tol: Math.max(0.51, v * 0.003) }); },
      function () { var l = rnd(3, 10), b = rnd(2, 8), h = rnd(2, 9);
        return N(R`Ett rätblock har volymen $${l * b * h}\ \text{cm}^3$. Bottnen är $${l}$ cm × $${b}$ cm. Hur högt är det?`, h, ['Räkna ut bottenytan.', 'Volym = bottenyta · höjd. Räkna baklänges.'], [R`Bottenyta: $${l} \cdot ${b} = ${l * b}\ \text{cm}^2$`, R`Höjd: $${l * b * h} / ${l * b} = ${h}$ cm`], { efter: 'cm' }); },
      function () { var b = rnd(2, 8) * 2, h = rnd(2, 9), L = rnd(5, 20);
        return N(R`Ett tält har formen av ett prisma. Gaveln är en triangel med basen $${b}$ dm och höjden $${h}$ dm. Tältet är $${L}$ dm långt. Vad är volymen?`, b * h / 2 * L, ['Basytan är triangeln.', 'Multiplicera med längden.'], [R`Triangel: $\frac{${b} \cdot ${h}}{2} = ${b * h / 2}\ \text{dm}^2$`, R`Volym: $${b * h / 2} \cdot ${L} = ${b * h / 2 * L}\ \text{dm}^3$`], { efter: R`$\text{dm}^3$` }); },
      function () { var l = rnd(4, 10) * 10, b = rnd(2, 5) * 10, h = rnd(2, 5) * 10;
        return N(R`Ett akvarium är $${l}$ cm långt, $${b}$ cm brett och $${h}$ cm högt. Hur många liter rymmer det?`, l * b * h / 1000, [R`$1$ liter $= 1000\ \text{cm}^3$.`, 'Eller räkna i dm direkt.'], [R`$${l / 10} \cdot ${b / 10} \cdot ${h / 10} = ${l * b * h / 1000}\ \text{dm}^3$`, R`$= ${l * b * h / 1000}$ liter`], { efter: 'liter' }); }
    ],
    A: [
      function () { var r = rnd(2, 8), h = rnd(3, 12), v = Math.PI * r * r * h / 3;
        return N(R`En kon har radien $${r}$ cm och höjden $${h}$ cm. Vad är volymen? Avrunda till heltal.`, Math.round(v), [R`En kon rymmer en tredjedel av en cylinder med samma bas och höjd.`], [R`$\frac{\pi \cdot ${r * r} \cdot ${h}}{3} \approx ${Math.round(v)}\ \text{cm}^3$`], { efter: R`$\text{cm}^3$`, tol: Math.max(0.51, v * 0.003) }); },
      function () { var k = pick([2, 3, 10]);
        return N(R`Sidan i en kub blir $${k}$ gånger så lång. Hur många gånger större blir volymen?`, k * k * k, ['Prova med sidan 1.'], [R`$(${k}s)^3 = ${k * k * k}s^3$`, R`Volymen blir $${k * k * k}$ gånger så stor.`]); },
      function () { var s = rnd(2, 6) * 3, h = rnd(2, 8) * 3;
        return N(R`En pyramid har en kvadratisk bas med sidan $${s}$ m och höjden $${h}$ m. Vad är volymen?`, s * s * h / 3, [R`Pyramidens volym $= \frac{\text{basyta} \cdot h}{3}$.`], [R`Basyta: $${s * s}\ \text{m}^2$`, R`$\frac{${s * s} \cdot ${h}}{3} = ${s * s * h / 3}\ \text{m}^3$`], { efter: R`$\text{m}^3$` }); },
      function () { var l = rnd(4, 10), b = rnd(2, 5), h = rnd(1, 2), q = pick([5, 10, 20]);
        var lit = l * b * h * 1000, min = lit / q;
        return N(R`En pool är $${l}$ m lång, $${b}$ m bred och $${h}$ m djup. En pump fyller $${q}$ liter per minut. Hur många timmar tar det att fylla poolen? Avrunda till heltal.`, Math.round(min / 60), [R`Räkna ut volymen i $\text{m}^3$ och gör om till liter.`, R`$1\ \text{m}^3 = 1000$ liter.`], [R`Volym: $${l * b * h}\ \text{m}^3 = ${lit}$ liter`, R`Tid: $${lit} / ${q} = ${min}$ min $\approx ${num(H.round(min / 60, 1))}$ h`], { efter: 'h', tol: 0.51 }); }
    ]
  });

  /* ===== Area- och volymenheter ===== */
  Plugga.nivaer('ak8/geometri/areaenheter', {
    E: [
      function () { var a = rnd(2, 30);
        return N(R`Hur många $\text{dm}^2$ är $${a}\ \text{m}^2$?`, a * 100, [R`$1\ \text{m} = 10\ \text{dm}$, så $1\ \text{m}^2 = 10 \cdot 10\ \text{dm}^2$.`], [R`$${a} \cdot 100 = ${a * 100}\ \text{dm}^2$`], { efter: R`$\text{dm}^2$` }); },
      function () { var a = rnd(2, 50);
        return N(R`Hur många $\text{mm}^2$ är $${a}\ \text{cm}^2$?`, a * 100, [R`$1\ \text{cm}^2 = 10 \cdot 10\ \text{mm}^2$.`], [R`$${a} \cdot 100 = ${a * 100}\ \text{mm}^2$`], { efter: R`$\text{mm}^2$` }); },
      function () { var a = rnd(2, 9) / 2;
        return N(R`Hur många liter är $${num(a)}\ \text{m}^3$?`, a * 1000, [R`$1\ \text{m}^3 = 1000\ \text{dm}^3 = 1000$ liter.`], [R`$${num(a)} \cdot 1000 = ${a * 1000}$ liter`], { efter: 'liter' }); },
      function () { var a = rnd(2, 40) * 100;
        return N(R`Hur många liter är $${a}\ \text{cm}^3$?`, a / 1000, [R`$1000\ \text{cm}^3 = 1\ \text{dm}^3 = 1$ liter.`], [R`$${a} / 1000 = ${num(a / 1000)}$ liter`], { efter: 'liter', format: TAL }); }
    ],
    C: [
      function () { var a = rnd(2, 99) * 100;
        return N(R`Hur många $\text{m}^2$ är $${a}\ \text{cm}^2$?`, a / 10000, [R`$1\ \text{m}^2 = 100 \cdot 100\ \text{cm}^2$.`], [R`$1\ \text{m}^2 = 10\,000\ \text{cm}^2$`, R`$${a} / 10\,000 = ${num(a / 10000)}\ \text{m}^2$`], { efter: R`$\text{m}^2$`, format: TAL }); },
      function () { var h = rnd(2, 30) / 2;
        return N(R`En åker är $${num(h)}$ hektar. Hur många $\text{m}^2$ är det?`, h * 10000, [R`$1$ hektar är en kvadrat med sidan $100$ m.`], [R`$1\ \text{ha} = 100 \cdot 100 = 10\,000\ \text{m}^2$`, R`$${num(h)} \cdot 10\,000 = ${h * 10000}\ \text{m}^2$`], { efter: R`$\text{m}^2$` }); },
      function () { var ml = rnd(2, 40) * 25;
        return N(R`En flaska innehåller $${ml}$ ml. Hur många $\text{cm}^3$ är det?`, ml, [R`$1$ liter $= 1000$ ml $= 1000\ \text{cm}^3$.`], [R`$1\ \text{ml} = 1\ \text{cm}^3$, så $${ml}\ \text{ml} = ${ml}\ \text{cm}^3$`], { efter: R`$\text{cm}^3$` }); },
      function () { var l = rnd(2, 9), b = rnd(11, 90);
        return N(R`En rektangel är $${l}$ m lång och $${b}$ cm bred. Vad är arean i $\text{m}^2$?`, H.round(l * b / 100, 4), ['Gör om till samma enhet innan du multiplicerar.'], [R`$${b}$ cm $= ${num(b / 100)}$ m`, R`$${l} \cdot ${num(b / 100)} = ${num(H.round(l * b / 100, 4))}\ \text{m}^2$`], { efter: R`$\text{m}^2$`, format: TAL }); }
    ],
    A: [
      function () { var a = rnd(2, 9);
        return N(R`Hur många $\text{m}^2$ är $${a}\ \text{km}^2$?`, a * 1000000, [R`$1\ \text{km} = 1000\ \text{m}$.`, 'Kvadrera omvandlingstalet.'], [R`$1\ \text{km}^2 = 1000 \cdot 1000 = 1\,000\,000\ \text{m}^2$`, R`$${a} \cdot 1\,000\,000 = ${a * 1000000}\ \text{m}^2$`], { efter: R`$\text{m}^2$` }); },
      function () { var a = rnd(2, 9) * 1000;
        return N(R`Hur många $\text{m}^3$ är $${a}\ \text{dm}^3$?`, a / 1000, [R`$1\ \text{m}^3 = 10 \cdot 10 \cdot 10\ \text{dm}^3$.`], [R`$1\ \text{m}^3 = 1000\ \text{dm}^3$`, R`$${a} / 1000 = ${a / 1000}\ \text{m}^3$`], { efter: R`$\text{m}^3$` }); },
      function () { var l = rnd(2, 8) * 50, b = rnd(2, 6) * 50, p = rnd(2, 9) * 1000;
        var ha = l * b / 10000;
        return N(R`En tomt är $${l}$ m × $${b}$ m. Mark kostar $${p}$ kr per hektar. Vad kostar tomten?`, H.round(ha * p, 2), ['Räkna ut arean i m² och gör om till hektar.', R`$1\ \text{ha} = 10\,000\ \text{m}^2$.`], [R`Area: $${l * b}\ \text{m}^2 = ${num(ha)}$ ha`, R`Pris: $${num(ha)} \cdot ${p} = ${num(H.round(ha * p, 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var all = H.shuffle([['$2\\ \\text{m}^2$', 20000], ['$15\\,000\\ \\text{cm}^2$', 15000], ['$180\\ \\text{dm}^2$', 18000], ['$1\\,900\\,000\\ \\text{mm}^2$', 19000]]);
        var max = all.reduce(function (m, x) { return x[1] > m[1] ? x : m; });
        return M('Vilken area är störst?', all.map(function (x) { return x[0]; }), all.indexOf(max), [R`Gör om alla till $\text{cm}^2$.`], [R`$2\ \text{m}^2 = 20\,000\ \text{cm}^2$, $180\ \text{dm}^2 = 18\,000\ \text{cm}^2$, $1\,900\,000\ \text{mm}^2 = 19\,000\ \text{cm}^2$`, R`Störst är $2\ \text{m}^2$.`]); }
    ]
  });

  /* ===== Kombinationer ===== */
  function fak(n) { var p = 1; for (var i = 2; i <= n; i++) p *= i; return p; }
  Plugga.nivaer('ak8/sannolikhet/kombinationer', {
    E: [
      function () { var t = rnd(2, 6), b = rnd(2, 5);
        return N(R`Du har $${t}$ tröjor och $${b}$ par byxor. På hur många sätt kan du klä dig?`, t * b, ['Till varje tröja kan du välja vilka byxor som helst.'], [R`$${t} \cdot ${b} = ${t * b}$ sätt`]); },
      function () { var f = rnd(2, 4), h = rnd(2, 5), e = rnd(2, 4);
        return N(R`En restaurang har $${f}$ förrätter, $${h}$ varmrätter och $${e}$ efterrätter. Hur många olika trerättersmenyer finns?`, f * h * e, ['Multiplicera antalet val i varje steg.'], [R`$${f} \cdot ${h} \cdot ${e} = ${f * h * e}$`]); },
      function () { var n = rnd(2, 5);
        return N(R`Du singlar $${n}$ slantar efter varandra. Hur många olika utfall (ordningsföljder av krona och klave) finns?`, Math.pow(2, n), ['Varje slant har 2 utfall.'], [R`$${Array(n + 1).join('2 \\cdot ').slice(0, -7)} = 2^${n} = ${Math.pow(2, n)}$`]); },
      function () { var n = rnd(2, 4);
        return N(R`En kod består av $${n}$ siffror (0–9). Hur många olika koder finns?`, Math.pow(10, n), ['Varje position kan vara 10 olika siffror.'], [R`$10^${n} = ${Math.pow(10, n)}$`]); }
    ],
    C: [
      function () { var n = rnd(3, 6);
        return N(R`$${n}$ personer ska stå i kö. På hur många sätt kan kön se ut?`, fak(n), ['Hur många kan stå först? Hur många är kvar till plats två?'], [R`$${Array(n).join('#').split('#').map(function (_, i) { return n - i; }).join(' \\cdot ')} = ${fak(n)}$`]); },
      function () { var n = rnd(5, 12);
        return N(R`I en tävling med $${n}$ deltagare delas guld och silver ut. På hur många sätt kan det ske?`, n * (n - 1), ['Hur många kan vinna guld? Hur många är kvar för silver?'], [R`$${n} \cdot ${n - 1} = ${n * (n - 1)}$`]); },
      function () { var n = rnd(4, 12);
        return N(R`$${n}$ personer hälsar på varandra. Alla tar alla i hand en gång. Hur många handskakningar blir det?`, n * (n - 1) / 2, ['Varje person tar ' + (n - 1) + ' andra i hand.', 'Varje handskakning räknas då två gånger.'], [R`$\frac{${n} \cdot ${n - 1}}{2} = ${n * (n - 1) / 2}$`]); },
      function () { var n = rnd(3, 4);
        return N(R`En kod har $${n}$ siffror (0–9) och ingen siffra får förekomma två gånger. Hur många koder finns?`, 10 * 9 * (n > 2 ? 8 : 1) * (n > 3 ? 7 : 1), ['Första siffran har 10 val. Hur många har nästa?'], [R`$${[10, 9, 8, 7].slice(0, n).join(' \\cdot ')} = ${10 * 9 * 8 * (n > 3 ? 7 : 1)}$`]); }
    ],
    A: [
      function () { var n = rnd(4, 6);
        return N(R`$${n}$ vänner ska sitta på en rad. Anna ska sitta längst till vänster. På hur många sätt kan de sätta sig?`, fak(n - 1), ['Annas plats är bestämd.', 'Hur många ska placeras på de övriga platserna?'], [R`De övriga $${n - 1}$ kan placeras på $${fak(n - 1)}$ sätt.`]); },
      function () { var b = pick([2, 3]), s = pick([2, 3]);
        return N(R`En registreringsskylt har $${b}$ bokstäver (av 26) följt av $${s}$ siffror (0–9). Hur många skyltar går att göra?`, Math.pow(26, b) * Math.pow(10, s), ['Multiplicera antalet val för varje position.'], [R`$26^${b} \cdot 10^${s} = ${Math.pow(26, b)} \cdot ${Math.pow(10, s)} = ${Math.pow(26, b) * Math.pow(10, s)}$`]); },
      function () { var n = rnd(5, 9), v = n * (n - 1) * (n - 2) / 6;
        return N(R`Av $${n}$ elever ska $3$ väljas till en grupp. Ordningen spelar ingen roll. Hur många grupper är möjliga?`, v, ['Räkna först som om ordningen spelade roll.', R`Varje grupp räknas då $3 \cdot 2 \cdot 1 = 6$ gånger.`], [R`Med ordning: $${n} \cdot ${n - 1} \cdot ${n - 2} = ${n * (n - 1) * (n - 2)}$`, R`Utan ordning: $${n * (n - 1) * (n - 2)} / 6 = ${v}$`]); },
      function () { var d = pick([[1, 2, 3, 4], [2, 3, 5, 7], [1, 3, 4, 6], [2, 4, 5, 9]]), jamn = d.filter(function (x) { return x % 2 === 0; }).length;
        return N(R`Med siffrorna $${d.join(',\\ ')}$ bildas tresiffriga tal där ingen siffra upprepas. Hur många av talen är jämna?`, jamn * 3 * 2, ['Ett tal är jämnt om sista siffran är jämn. Börja med den.', 'Hur många val finns sedan för de andra två platserna?'], [R`Sista siffran: $${jamn}$ val (${d.filter(function (x) { return x % 2 === 0; }).join(' eller ')})`, R`Sedan $3$ och $2$ val: $${jamn} \cdot 3 \cdot 2 = ${jamn * 6}$`]); }
    ]
  });

  /* ===== Sannolikhet i två steg ===== */
  Plugga.nivaer('ak8/sannolikhet/tva-steg', {
    E: [
      function () { var n = rnd(1, 6);
        return N(R`Du kastar en tärning och singlar en slant. Vad är sannolikheten att få en ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'][n - 1]} och krona?`, 1 / 12, ['Multiplicera sannolikheterna för varje steg.'], [R`$\frac{1}{6} \cdot \frac{1}{2} = \frac{1}{12}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { return N(R`Du kastar två tärningar. Vad är sannolikheten att båda visar en sexa?`, 1 / 36, ['Sannolikheten för en sexa är 1/6 på varje tärning.'], [R`$\frac{1}{6} \cdot \frac{1}{6} = \frac{1}{36}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), b = rnd(2, 5), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar en kula, lägger tillbaka den och drar igen. Vad är sannolikheten att båda är röda?`, r * r / (t * t), ['Kulan läggs tillbaka, så sannolikheten är samma båda gångerna.'], [R`$\frac{${r}}{${t}} \cdot \frac{${r}}{${t}} = \frac{${r * r}}{${t * t}}${H.gcd(r * r, t * t) > 1 ? ' = ' + frac(r * r, t * t) : ''}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var p = pick([0.2, 0.3, 0.4, 0.5]);
        return N(R`Sannolikheten att en buss är sen är $${num(p)}$ varje dag, oberoende av andra dagar. Vad är sannolikheten att den är sen två dagar i rad?`, H.round(p * p, 4), ['Multiplicera sannolikheterna.'], [R`$${num(p)} \cdot ${num(p)} = ${num(H.round(p * p, 4))}$`], { format: TAL, etikett: '$P =$' }); }
    ],
    C: [
      function () { var r = rnd(2, 6), b = rnd(2, 6), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två kulor utan att lägga tillbaka. Vad är sannolikheten att båda är röda?`, r * (r - 1) / (t * (t - 1)), ['Efter första dragningen finns en röd kula och en kula totalt mindre.'], [R`$\frac{${r}}{${t}} \cdot \frac{${r - 1}}{${t - 1}} = \frac{${r * (r - 1)}}{${t * (t - 1)}}${H.gcd(r * (r - 1), t * (t - 1)) > 1 ? ' = ' + frac(r * (r - 1), t * (t - 1)) : ''}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { return N(R`Du kastar två tärningar. Vad är sannolikheten att få minst en sexa?`, 11 / 36, ['Räkna först sannolikheten att inte få någon sexa alls.', 'Minst en = 1 − ingen.'], [R`Ingen sexa: $\frac{5}{6} \cdot \frac{5}{6} = \frac{25}{36}$`, R`Minst en: $1 - \frac{25}{36} = \frac{11}{36}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), b = rnd(2, 5), t = r + b, v = (r * r + b * b) / (t * t);
        return N(R`En påse har $${r}$ röda och $${b}$ gröna kulor. Du drar en kula, lägger tillbaka den och drar igen. Vad är sannolikheten att båda får samma färg?`, v, ['Samma färg betyder två röda eller två gröna.', 'Räkna båda fallen och lägg ihop.'], [R`Två röda: $\frac{${r * r}}{${t * t}}$, två gröna: $\frac{${b * b}}{${t * t}}$`, R`Summa: $\frac{${r * r + b * b}}{${t * t}}${H.gcd(r * r + b * b, t * t) > 1 ? ' = ' + frac(r * r + b * b, t * t) : ''}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), b = rnd(2, 5), t = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två kulor utan återläggning. Vad är sannolikheten att först få en röd och sedan en blå?`, r * b / (t * (t - 1)), ['Rita ett träddiagram.', 'Efter en röd kula finns alla blå kvar, men en kula färre totalt.'], [R`$\frac{${r}}{${t}} \cdot \frac{${b}}{${t - 1}} = \frac{${r * b}}{${t * (t - 1)}}${H.gcd(r * b, t * (t - 1)) > 1 ? ' = ' + frac(r * b, t * (t - 1)) : ''}$`], { format: BRAK, etikett: '$P =$' }); }
    ],
    A: [
      function () { var n = rnd(3, 5), v = 1 - Math.pow(5 / 6, n);
        return N(R`Du kastar en tärning $${n}$ gånger. Vad är sannolikheten att få minst en sexa? Svara som decimaltal med tre decimaler.`, H.round(v, 3), ['Räkna sannolikheten för ingen sexa på något kast.'], [R`Ingen sexa: $\left(\frac{5}{6}\right)^${n} \approx ${num(H.round(Math.pow(5 / 6, n), 4))}$`, R`Minst en: $1 - ${num(H.round(Math.pow(5 / 6, n), 4))} \approx ${num(H.round(v, 3))}$`], { tol: 0.0011, format: 'Svara med tre decimaler.', etikett: '$P =$' }); },
      function () { return N(R`Du singlar en slant två gånger. Vad är sannolikheten att få exakt en krona?`, 0.5, ['Vilka utfall ger exakt en krona?'], [R`Utfallen KK, KC, CK, CC är lika troliga.`, R`Exakt en krona: KC och CK, alltså $\frac{2}{4} = \frac{1}{2}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var k = rnd(9, 11), cnt = 0; for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) if (i + j >= k) cnt++;
        return N(R`Du kastar två tärningar. Vad är sannolikheten att summan blir minst $${k}$?`, cnt / 36, ['Det finns 36 lika troliga utfall.', 'Räkna de par som ger summan ' + k + ' eller mer.'], [R`Gynnsamma par: $${cnt}$`, R`$P = \frac{${cnt}}{36}${H.gcd(cnt, 36) > 1 ? ' = ' + frac(cnt, 36) : ''}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), b = rnd(2, 5), t = r + b, v = 2 * r * b / (t * (t - 1));
        return N(R`En påse har $${r}$ röda och $${b}$ gula kulor. Du drar två kulor utan återläggning. Vad är sannolikheten att de får olika färg?`, v, ['Olika färg kan hända på två sätt: röd–gul eller gul–röd.'], [R`Röd–gul: $\frac{${r}}{${t}} \cdot \frac{${b}}{${t - 1}}$, gul–röd: $\frac{${b}}{${t}} \cdot \frac{${r}}{${t - 1}}$`, R`Summa: $\frac{${2 * r * b}}{${t * (t - 1)}}${H.gcd(2 * r * b, t * (t - 1)) > 1 ? ' = ' + frac(2 * r * b, t * (t - 1)) : ''}$`], { format: BRAK, etikett: '$P =$' }); }
    ]
  });
})();
