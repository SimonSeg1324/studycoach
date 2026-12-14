(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  function fak(n) { var f = 1; for (var i = 2; i <= n; i++) f *= i; return f; }
  function binom(n, k) { return fak(n) / (fak(k) * fak(n - k)); }
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); } // koefficient i exponent

  Plugga.kurs({
    id: 'ma5', kort: 'Ma 5', namn: 'Matte 5', grupp: 'gy',
    beskr: 'Differentialekvationer och diskret matematik: talbaser, kongruenser, kombinatorik, rekursion, mängdlära och bevis.',
    omraden: [
      {
        id: 'differentialekvationer', namn: 'Differentialekvationer', beskr: 'Pröva lösningar, y′ = ky, y′ + ay = b och andra ordningens ekvationer.',
        moment: [
          {
            id: 'prova-losning', namn: 'Vad är en differentialekvation?', kort: 'Pröva om en funktion är en lösning.', sok: 'differentialekvation lösning pröva verifiera',
            teori: R`<p>En <b>differentialekvation</b> är en ekvation där den obekanta är en <b>funktion</b> och där derivator av funktionen ingår, till exempel $y' = 3y$.</p>
<p>För att pröva om en funktion är en lösning sätter du in den och dess derivator i ekvationen och kontrollerar att vänster led blir lika med höger led.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Är $y = 4e^{3x}$ en lösning till $y' = 3y$? $y' = 12e^{3x}$ och $3y = 12e^{3x}$. Ja!</p></div>
<p>En <b>allmän lösning</b> innehåller konstanter (till exempel $y = Ce^{3x}$). Ett <b>begynnelsevillkor</b> som $y(0) = 4$ bestämmer konstanten och ger en <b>partikulärlösning</b>.</p>`,
            uppg: [
              { q: R`Vilken funktion är en lösning till $y' = 3y$?`, val: ['$y = 5e^{3x}$', '$y = 3e^{x}$', '$y = e^{x} + 3$', '$y = x^3$'], ratt: 0, tips: 'Derivera varje alternativ och jämför med 3y.', losning: steg([R`$y = 5e^{3x}$ ger $y' = 15e^{3x}$ och $3y = 15e^{3x}$. Lika!`, R`$y = 3e^x$ ger $y' = 3e^x$ men $3y = 9e^x$. Inte lika.`]) },
              { q: R`Vilken funktion är en lösning till $y'' + y = 0$?`, val: ['$y = \\sin x$', '$y = e^{x}$', '$y = x^2$', '$y = e^{-x}$'], ratt: 0, tips: 'Derivera två gånger.', losning: steg([R`$y = \sin x$: $y' = \cos x$, $y'' = -\sin x$.`, R`$y'' + y = -\sin x + \sin x = 0$ ✓`, R`För $e^x$ blir $y'' + y = 2e^x \ne 0$.`]) },
              function () {
                var k = nz(-4, 4), y0 = nz(-8, 9);
                return { q: R`$y = Ce^{${ek(k)}x}$ är den allmänna lösningen till $y' = ${ek(k)}y$. Bestäm $C$ så att $y(0) = ${y0}$.`, svar: [{ etikett: '$C =$', v: y0 }], format: HELTAL, tips: R`Sätt in $x = 0$. Vad är $e^0$?`, losning: steg([R`$y(0) = Ce^{0} = C$`, R`Alltså $C = ${y0}$ och partikulärlösningen är $y = ${ek(y0)}e^{${ek(k)}x}$.`]) };
              }
            ]
          },
          {
            id: 'y-prim-ky', namn: 'Ekvationen y′ = ky', kort: 'Exponentiell tillväxt och avtagande.', sok: 'y prim ky exponentiell tillväxt avklingning halveringstid',
            teori: R`<p>Ekvationen $y' = ky$ säger att förändringshastigheten är proportionell mot mängden. Den allmänna lösningen är</p>
$$y = Ce^{kx}$$
<p>$k > 0$ ger tillväxt (bakterier, ränta) och $k < 0$ avtagande (radioaktivt sönderfall, avsvalning mot $0$).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$y' = -0{,}2y$, $y(0) = 50$ ger $y = 50e^{-0{,}2x}$, och $y(5) = 50e^{-1} \approx 18{,}4$.</p></div>`,
            uppg: [
              function () {
                var k = pick([0.1, 0.2, 0.3, 0.05, -0.1, -0.2, -0.3, -0.05]), y0 = pick([10, 20, 50, 100, 200]), x = rnd(2, 10), v = y0 * Math.exp(k * x);
                return { q: R`Lös $y' = ${num(k)}y$ med $y(0) = ${y0}$ och beräkna $y(${x})$. Avrunda till en decimal.`, svar: [{ v: v, tol: 0.06 }], format: 'Svara med en decimal.', tips: R`Lösningen är $y = Ce^{kx}$ där $C = y(0)$.`, losning: steg([R`$y = ${y0}e^{${num(k)}x}$`, R`$y(${x}) = ${y0}e^{${num(H.round(k * x, 4))}} \approx ${num(H.round(v, 1))}$`]) };
              },
              function () {
                var T = pick([2, 3, 4, 5, 8, 10]), k = -Math.log(2) / T;
                return { q: R`Ett ämne sönderfaller enligt $y' = ky$ och halveringstiden är $${T}$ timmar. Bestäm $k$. Avrunda till tre decimaler.`, svar: [{ etikett: '$k \\approx$', v: k, tol: 0.0006 }], format: 'Svara med tre decimaler (k är negativt).', tips: R`Efter $${T}$ timmar är $y = \frac{C}{2}$, alltså $e^{${T}k} = \frac12$.`, losning: steg([R`$Ce^{${T}k} = \frac{C}{2} \Rightarrow e^{${T}k} = \frac12$`, R`$${T}k = \ln\frac12 = -\ln 2$`, R`$k = -\frac{\ln 2}{${T}} \approx ${num(H.round(k, 3))}$`]) };
              }
            ]
          },
          {
            id: 'y-prim-ay-b', namn: 'Ekvationen y′ + ay = b', kort: 'Homogen lösning plus partikulärlösning.', sok: 'inhomogen differentialekvation första ordningen avsvalning newton',
            teori: R`<p>Lösningen till $y' + ay = b$ är summan av den homogena lösningen och en partikulärlösning:</p>
$$y = y_h + y_p = Ce^{-ax} + \frac{b}{a}$$
<ul><li>$y_h = Ce^{-ax}$ löser $y' + ay = 0$.</li><li>$y_p = \frac{b}{a}$ är en konstant lösning (sätt $y' = 0$).</li></ul>
<div class="pl-example"><span class="lbl">Exempel (avsvalning)</span><p>Kaffe svalnar enligt $T' + 0{,}1T = 2$ med $T(0) = 90$. Då är $T = Ce^{-0{,}1t} + 20$ och $90 = C + 20$ ger $C = 70$. Kaffet närmar sig rumstemperaturen $20^\circ$C.</p></div>`,
            uppg: [
              function () {
                var a = nz(-4, 5), yp = nz(-6, 8), b = a * yp, y0 = nz(-10, 15); while (y0 === yp) y0 = nz(-10, 15);
                var C = y0 - yp;
                return { q: R`Lös $y' ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}y = ${b}$ med $y(0) = ${y0}$. Lösningen kan skrivas $y = Ce^{${ek(-a)}x} + D$. Bestäm $C$ och $D$.`, svar: [{ etikett: '$C =$', v: C }, { etikett: '$D =$', v: yp }], format: 'Fyll i C och D.', tips: 'D är den konstanta lösningen (sätt y′ = 0). Bestäm sedan C med begynnelsevillkoret.', losning: steg([R`Homogen lösning: $y_h = Ce^{${ek(-a)}x}$`, R`Partikulärlösning: $y' = 0$ ger $${H.term(a, 'y', true)} = ${b}$, alltså $y_p = ${yp}$`, R`$y(0) = C + ${par(yp)} = ${y0} \Rightarrow C = ${C}$`, R`$y = ${ek(C)}e^{${ek(-a)}x}${H.term(yp, '')}$`]), kontroll: function () { return a * yp === b && C + yp === y0; } };
              }
            ]
          },
          {
            id: 'andra-ordningen', namn: 'Andra ordningens ekvationer', kort: 'Karakteristiska ekvationen.', sok: 'andra ordningens differentialekvation karakteristisk ekvation homogen',
            teori: R`<p>För $y'' + ay' + by = 0$ ansätter man $y = e^{rx}$. Det ger den <b>karakteristiska ekvationen</b></p>
$$r^2 + ar + b = 0$$
<ul><li>Två olika reella rötter $r_1, r_2$: $\;y = C_1e^{r_1x} + C_2e^{r_2x}$</li>
<li>En dubbelrot $r$: $\;y = (C_1x + C_2)e^{rx}$</li>
<li>Komplexa rötter $p \pm qi$: $\;y = e^{px}(C_1\cos qx + C_2\sin qx)$</li></ul>`,
            uppg: [
              function () {
                var r1 = nz(-5, 5), r2 = nz(-5, 5); while (r2 === r1) r2 = nz(-5, 5);
                var a = -(r1 + r2), b = r1 * r2;
                var e = R`y''${H.term(a, "y'")}${H.term(b, 'y')} = 0`;
                return { q: R`Lös den karakteristiska ekvationen till $${e}$. Den allmänna lösningen är $y = C_1e^{r_1x} + C_2e^{r_2x}$. Ange $r_1$ och $r_2$.`, svar: [{ etikett: '$r_1 =$', v: r1 }, { etikett: '$r_2 =$', v: r2 }], oordnad: true, format: 'Fyll i båda rötterna, i valfri ordning.', tips: R`Karakteristisk ekvation: $${H.poly([1, a, b], 'r')} = 0$.`, losning: steg([R`Karakteristisk ekvation: $${H.poly([1, a, b], 'r')} = 0$`, R`pq-formeln eller faktorisering: $(r ${r1 <= 0 ? '+' : '-'} ${Math.abs(r1)})(r ${r2 <= 0 ? '+' : '-'} ${Math.abs(r2)}) = 0$`, R`$r_1 = ${r1}$ och $r_2 = ${r2}$, så $y = C_1e^{${ek(r1)}x} + C_2e^{${ek(r2)}x}$`]) };
              },
              function () {
                var r1 = nz(-3, 3), r2 = nz(-3, 3); while (r2 === r1) r2 = nz(-3, 3);
                var C1 = nz(-4, 4), C2 = nz(-4, 4), A = C1 + C2, B = r1 * C1 + r2 * C2;
                return { q: R`Den allmänna lösningen till en differentialekvation är $y = C_1e^{${ek(r1)}x} + C_2e^{${ek(r2)}x}$. Bestäm $C_1$ och $C_2$ så att $y(0) = ${A}$ och $y'(0) = ${B}$.`, svar: [{ etikett: '$C_1 =$', v: C1 }, { etikett: '$C_2 =$', v: C2 }], format: 'Fyll i C₁ och C₂.', tips: R`Ställ upp ett ekvationssystem med $y(0)$ och $y'(0)$.`, losning: steg([R`$y(0) = C_1 + C_2 = ${A}$`, R`$y' = ${H.term(r1, 'C_1e^{' + ek(r1) + 'x}', true)}${H.term(r2, 'C_2e^{' + ek(r2) + 'x}')}$, så $y'(0) = ${H.term(r1, 'C_1', true)}${H.term(r2, 'C_2')} = ${B}$`, R`Lös systemet: $C_2 = ${A} - C_1$ insatt ger $${H.term(r1, 'C_1', true)} ${r2 < 0 ? '-' : '+'} ${Math.abs(r2) === 1 ? '' : Math.abs(r2)}(${A} - C_1) = ${B}$, alltså $${H.term(r1 - r2, 'C_1', true)} = ${B - r2 * A}$`, R`$C_1 = ${C1}$ och $C_2 = ${C2}$`]), kontroll: function () { return (B - r2 * A) / (r1 - r2) === C1; } };
              }
            ]
          }
        ]
      },
      {
        id: 'diskret', namn: 'Diskret matematik', beskr: 'Talbaser, kongruensräkning, kombinatorik, rekursion, mängdlära och bevismetoder.',
        moment: [
          {
            id: 'talbaser', namn: 'Talbaser', kort: 'Binärt, decimalt och hexadecimalt.', sok: 'binära tal bas 2 hexadecimal talsystem',
            teori: R`<p>I bas $10$ betyder $347 = 3\cdot10^2 + 4\cdot10 + 7$. I bas $2$ (binärt) används bara siffrorna $0$ och $1$ och positionerna är potenser av $2$:</p>
$$1011_2 = 1\cdot2^3 + 0\cdot2^2 + 1\cdot2 + 1 = 11$$
<p>Från bas $10$ till bas $2$: dela upprepat med $2$ och läs resterna nerifrån och upp. I bas $16$ (hexadecimalt) används $0$–$9$ och $A$–$F$ ($A = 10, \dots, F = 15$).</p>`,
            uppg: [
              function () {
                var n = rnd(5, 120), b = n.toString(2);
                var terms = b.split('').map(function (d, i) { return d + '\\cdot 2^{' + (b.length - 1 - i) + '}'; }).join(' + ');
                if (Math.random() < 0.5) return { q: R`Skriv $${b}_2$ i bas 10.`, svar: [{ v: n }], format: HELTAL, tips: 'Varje position är en potens av 2.', losning: steg([R`$${b}_2 = ${terms}$`, R`$= ${n}$`]) };
                var steps = [], m = n; while (m > 0) { steps.push(R`$${m} = 2 \cdot ${Math.floor(m / 2)} + ${m % 2}$`); m = Math.floor(m / 2); }
                return { q: R`Skriv talet $${n}$ i bas 2.`, svar: [{ v: Number(b), efter: R`$_2$` }], format: 'Skriv bara ettor och nollor, t.ex. 101101.', tips: 'Dela upprepat med 2 och läs resterna nerifrån och upp.', losning: steg(steps.concat([R`Resterna nerifrån och upp: $${b}_2$`])) };
              },
              function () {
                var n = rnd(26, 255), h = n.toString(16).toUpperCase(), d = h.split('');
                var val = function (c) { return parseInt(c, 16); };
                return { q: R`Skriv det hexadecimala talet $\mathrm{${h}}_{16}$ i bas 10.`, svar: [{ v: n }], format: HELTAL, tips: R`$A = 10$, $B = 11$, …, $F = 15$. Positionerna är $16^1$ och $16^0$.`, losning: steg([R`$\mathrm{${h}}_{16} = ${d.length === 2 ? val(d[0]) + ' \\cdot 16 + ' + val(d[1]) : val(d[0])}$`, R`$= ${n}$`]) };
              }
            ]
          },
          {
            id: 'kongruenser', namn: 'Kongruensräkning', kort: 'Räkna med rester.', sok: 'kongruens modulo rest mod',
            teori: R`<p>$a \equiv b \pmod n$ betyder att $a$ och $b$ ger samma rest vid division med $n$. Till exempel $17 \equiv 2 \pmod 5$.</p>
<p>Man får addera, subtrahera, multiplicera och ta potenser av kongruenser. Det gör att man kan räkna ut resten av enorma tal.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Vilken rest ger $2^{100}$ vid division med $7$? $2^3 = 8 \equiv 1 \pmod 7$, så $2^{100} = (2^3)^{33}\cdot 2 \equiv 1^{33}\cdot2 = 2 \pmod 7$.</p></div>`,
            uppg: [
              function () {
                var n = rnd(3, 12), a = rnd(20, 500), r = a % n;
                return { q: R`Vilken rest ger $${a}$ vid division med $${n}$? Alltså, vilket tal $r$ med $0 \le r < ${n}$ uppfyller $${a} \equiv r \pmod{${n}}$?`, svar: [{ etikett: '$r =$', v: r }], format: HELTAL, tips: R`Hur många hela gånger går $${n}$ i $${a}$?`, losning: steg([R`$${a} = ${n} \cdot ${Math.floor(a / n)} + ${r}$`, R`Resten är $${r}$.`]) };
              },
              function () {
                var cases = [[2, 7, 3], [3, 7, 6], [2, 5, 4], [3, 5, 4], [3, 4, 2], [2, 3, 2], [4, 7, 3], [3, 10, 4], [7, 10, 4], [2, 9, 6]];
                var c = pick(cases), base = c[0], n = c[1], per = c[2], e = rnd(20, 200), r = e % per;
                var res = Math.pow(base, r) % n;
                return { q: R`Vilken rest ger $${base}^{${e}}$ vid division med $${n}$?`, svar: [{ v: res }], format: HELTAL, tips: R`Leta efter en potens av $${base}$ som är $\equiv 1 \pmod{${n}}$.`, losning: steg([R`$${base}^{${per}} = ${Math.pow(base, per)} \equiv 1 \pmod{${n}}$`, R`$${e} = ${per} \cdot ${Math.floor(e / per)} + ${r}$`, R`$${base}^{${e}} = (${base}^{${per}})^{${Math.floor(e / per)}} \cdot ${base}^{${r}} \equiv 1 \cdot ${base}^{${r}} = ${Math.pow(base, r)} \equiv ${res} \pmod{${n}}$`]), kontroll: function () { return Math.pow(base, per) % n === 1; } };
              }
            ]
          },
          {
            id: 'kombinatorik', namn: 'Permutationer och kombinationer', kort: 'Spelar ordningen roll?', sok: 'permutation kombination binomialkoefficient fakultet',
            teori: R`<ul><li><b>Permutationer</b> (ordningen spelar roll): välja $k$ av $n$ i ordning kan göras på $P(n,k) = \dfrac{n!}{(n-k)!}$ sätt.</li>
<li><b>Kombinationer</b> (ordningen spelar ingen roll): $\dbinom{n}{k} = \dfrac{n!}{k!\,(n-k)!}$ sätt.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>Ur en klass på $25$ ska ordförande och sekreterare väljas: $25 \cdot 24 = 600$ sätt. Ska i stället en grupp på $2$ väljas: $\binom{25}{2} = 300$ sätt.</p></div>`,
            uppg: [
              function () {
                var n = rnd(5, 12), k = rnd(2, Math.min(4, n - 1)), ordered = Math.random() < 0.5;
                if (ordered) { var P = fak(n) / fak(n - k), parts = []; for (var i = 0; i < k; i++) parts.push(n - i); return { q: R`I en tävling med $${n}$ deltagare delas ${k === 2 ? 'guld och silver' : k === 3 ? 'guld, silver och brons' : '$' + k + '$ olika priser'} ut. På hur många sätt kan prisen fördelas?`, svar: [{ v: P }], format: HELTAL, tips: 'Ordningen spelar roll.', losning: steg([R`Ordningen spelar roll, så det är permutationer.`, R`$${parts.join(' \\cdot ')} = ${P}$`]) }; }
                var C = binom(n, k);
                return { q: R`På hur många sätt kan man välja ut en grupp på $${k}$ personer bland $${n}$?`, svar: [{ v: C }], format: HELTAL, tips: 'Ordningen spelar ingen roll.', losning: steg([R`Ordningen spelar ingen roll, så det är kombinationer.`, R`$\binom{${n}}{${k}} = \frac{${n}!}{${k}!\,${n - k}!} = ${C}$`]) };
              }
            ]
          },
          {
            id: 'rekursion', namn: 'Rekursion och talföljder', kort: 'Varje tal beräknas från det förra.', sok: 'rekursiv talföljd rekursionsformel',
            teori: R`<p>En talföljd kan definieras <b>rekursivt</b>, det vill säga varje tal beräknas med hjälp av tidigare tal.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$a_1 = 3$ och $a_{n+1} = 2a_n - 1$ ger $a_2 = 5$, $a_3 = 9$, $a_4 = 17$, …</p></div>
<p>Fibonaccitalen definieras av $F_1 = F_2 = 1$ och $F_{n+2} = F_{n+1} + F_n$.</p>`,
            uppg: [
              function () {
                var r = pick([2, 3, -1, -2]), d = nz(-3, 3), a1 = nz(-3, 4), N = rnd(4, 5), a = [a1];
                while (r * a1 + d === a1) a1 = nz(-3, 4);
                a = [a1];
                for (var i = 1; i < N; i++) a.push(r * a[i - 1] + d);
                return { q: R`En talföljd ges av $a_1 = ${a1}$ och $a_{n+1} = ${r === -1 ? '-' : r}a_n ${d < 0 ? '-' : '+'} ${Math.abs(d)}$. Beräkna $a_{${N}}$.`, svar: [{ v: a[N - 1] }], format: HELTAL, tips: 'Räkna fram ett tal i taget.', losning: steg(a.slice(1).map(function (v, i) { return R`$a_{${i + 2}} = ${r === -1 ? '-' : r + '\\cdot'}${par(a[i])} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${v}$`; })) };
              },
              function () {
                var x = rnd(1, 4), y = rnd(1, 5), N = rnd(6, 8), a = [x, y];
                for (var i = 2; i < N; i++) a.push(a[i - 1] + a[i - 2]);
                return { q: R`En talföljd ges av $a_1 = ${x}$, $a_2 = ${y}$ och $a_{n+2} = a_{n+1} + a_n$. Beräkna $a_{${N}}$.`, svar: [{ v: a[N - 1] }], format: HELTAL, tips: 'Varje tal är summan av de två föregående.', losning: steg([R`$${a.join(',\\ ')}$`, R`$a_{${N}} = ${a[N - 1]}$`]) };
              }
            ]
          },
          {
            id: 'mangdlara', namn: 'Mängdlära', kort: 'Union, snitt och komplement.', sok: 'mängd union snitt komplement venndiagram',
            teori: R`<ul><li>$A \cup B$ (<b>union</b>): element som finns i $A$ <b>eller</b> $B$ (eller båda).</li>
<li>$A \cap B$ (<b>snitt</b>): element som finns i både $A$ <b>och</b> $B$.</li>
<li>$A \setminus B$ (<b>differens</b>): element i $A$ som inte finns i $B$.</li></ul>
<p>För antal element gäller <b>principen om inklusion och exklusion</b>:</p>
$$|A \cup B| = |A| + |B| - |A \cap B|$$`,
            uppg: [
              function () {
                var a = rnd(10, 40), b = rnd(10, 40), c = rnd(2, Math.min(a, b) - 1);
                return { q: R`I en klass spelar $${a}$ elever fotboll och $${b}$ spelar innebandy. $${c}$ elever spelar båda. Hur många spelar minst en av sporterna?`, svar: [{ v: a + b - c }], format: HELTAL, tips: R`$|A \cup B| = |A| + |B| - |A \cap B|$`, losning: steg([R`$|A \cup B| = ${a} + ${b} - ${c} = ${a + b - c}$`, R`De som spelar båda räknas annars två gånger.`]) };
              },
              function () {
                var U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], A = H.shuffle(U).slice(0, rnd(4, 6)).sort(function (x, y) { return x - y; }), B = H.shuffle(U).slice(0, rnd(4, 6)).sort(function (x, y) { return x - y; });
                var ops = [['A \\cap B', A.filter(function (x) { return B.indexOf(x) !== -1; })], ['A \\cup B', U.filter(function (x) { return A.indexOf(x) !== -1 || B.indexOf(x) !== -1; })], ['A \\setminus B', A.filter(function (x) { return B.indexOf(x) === -1; })]];
                var o = pick(ops);
                return { q: R`$A = \{${A.join(', ')}\}$ och $B = \{${B.join(', ')}\}$. Hur många element har $${o[0]}$?`, svar: [{ v: o[1].length }], format: HELTAL, tips: o[0].indexOf('cap') !== -1 ? 'Snitt: element som finns i båda.' : o[0].indexOf('cup') !== -1 ? 'Union: element som finns i minst en av mängderna.' : 'Differens: element i A som inte finns i B.', losning: steg([R`$${o[0]} = ${o[1].length ? '\\{' + o[1].join(', ') + '\\}' : '\\emptyset'}$`, R`Antal element: $${o[1].length}$`]) };
              }
            ]
          },
          {
            id: 'bevis', namn: 'Bevismetoder', kort: 'Induktion och motsägelsebevis.', sok: 'induktionsbevis motsägelsebevis bevis',
            teori: R`<p><b>Induktionsbevis</b> visar att ett påstående $P(n)$ gäller för alla heltal $n \ge 1$:</p>
<ol><li><b>Basfall:</b> visa att $P(1)$ är sant.</li><li><b>Induktionssteg:</b> anta att $P(p)$ är sant (induktionsantagandet) och visa att då även $P(p+1)$ är sant.</li></ol>
<p><b>Motsägelsebevis:</b> anta motsatsen till det du vill visa och härled något som är omöjligt. Då måste antagandet vara fel.</p>
<div class="pl-example"><span class="lbl">Klassiskt exempel</span><p>$\sqrt2$ är irrationellt: anta att $\sqrt2 = \frac{a}{b}$ med bråket förkortat så långt det går. Då är $a^2 = 2b^2$, så $a$ är jämnt, $a = 2c$. Det ger $b^2 = 2c^2$, så även $b$ är jämnt. Men då gick bråket att förkorta – en motsägelse.</p></div>`,
            uppg: [
              { q: R`Du vill visa med induktion att $1 + 2 + \dots + n = \frac{n(n+1)}{2}$. Vad visar du i <b>basfallet</b>?`, val: ['Att formeln stämmer för $n = 1$: $1 = \\frac{1 \\cdot 2}{2}$', 'Att formeln stämmer för alla $n$', 'Att formeln stämmer för $n = p + 1$', 'Att $n(n + 1)$ alltid är jämnt'], ratt: 0, tips: 'Basfallet är det första fallet.', losning: steg([R`Basfallet är att kontrollera påståendet för det minsta $n$, här $n = 1$.`, R`$\text{VL} = 1$ och $\text{HL} = \frac{1\cdot 2}{2} = 1$ ✓`]) },
              { q: R`I induktionssteget för $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ antar du att formeln gäller för $n = p$. Vad ska du då visa?`, val: ['$1 + 2 + \\dots + p + (p + 1) = \\frac{(p+1)(p+2)}{2}$', '$1 + 2 + \\dots + p = \\frac{p(p+1)}{2}$', '$p + 1 = \\frac{(p+1)(p+2)}{2}$', 'Att formeln gäller för $n = 1$'], ratt: 0, tips: 'Sätt in n = p + 1 i formeln.', losning: steg([R`Du ska visa att formeln då även gäller för $n = p + 1$.`, R`Med antagandet: $\frac{p(p+1)}{2} + (p+1) = \frac{(p+1)(p+2)}{2}$ ✓`]) },
              { q: R`Hur inleds ett motsägelsebevis för påståendet "det finns oändligt många primtal"?`, val: ['Anta att det bara finns ändligt många primtal', 'Anta att det finns oändligt många primtal', 'Kontrollera att $2$ är ett primtal', 'Visa att påståendet gäller för $n = 1$'], ratt: 0, tips: 'I ett motsägelsebevis antar du motsatsen.', losning: steg([R`Anta motsatsen: det finns bara ändligt många primtal $p_1, \dots, p_k$.`, R`Talet $p_1 p_2 \cdots p_k + 1$ är inte delbart med något av dem, vilket leder till en motsägelse.`]) }
            ]
          }
        ]
      }
    ]
  });
})();
