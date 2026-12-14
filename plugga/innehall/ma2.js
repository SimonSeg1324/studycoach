(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); } // koefficient framför variabel
  var lg = function (x) { return Math.log(x) / Math.LN10; };

  Plugga.kurs({
    id: 'ma2', kort: 'Ma 2', namn: 'Matte 2', grupp: 'gy',
    beskr: 'Kvadreringsregler, andragradsekvationer, ekvationssystem, logaritmer, andragradsfunktioner, geometri, statistik och logik.',
    omraden: [
      {
        id: 'algebra', namn: 'Algebra och ekvationer', beskr: 'Kvadrerings- och konjugatregler, andragradsekvationer, ekvationssystem och rotekvationer.',
        moment: [
          {
            id: 'kvadreringsregler', namn: 'Kvadrerings- och konjugatregeln', kort: 'Utveckla och faktorisera snabbt.', sok: 'kvadreringsregeln konjugatregeln utveckla faktorisera',
            teori: R`$$(a + b)^2 = a^2 + 2ab + b^2$$
$$(a - b)^2 = a^2 - 2ab + b^2$$
$$(a + b)(a - b) = a^2 - b^2$$
<p>Reglerna fungerar åt båda hållen, så du kan också använda dem för att <b>faktorisera</b>: $x^2 - 9 = (x + 3)(x - 3)$.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$(2x - 3)^2 = 4x^2 - 12x + 9$</p></div>`,
            uppg: [
              function () {
                var t = rnd(0, 1), a = rnd(1, 4), b = nz(-7, 7), e, A, B, C, l;
                if (t === 0) { e = R`(${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2`; A = a * a; B = 2 * a * b; C = b * b; l = [R`Kvadreringsregeln med $${a === 1 ? '' : a}x$ och $${Math.abs(b)}$.`, R`$${a === 1 ? 'x^2' : '(' + a + 'x)^2'} = ${ek(A)}x^2$, $\;2 \cdot ${a === 1 ? '' : a}x \cdot ${par(b)} = ${B}x$, $\;${par(b)}^2 = ${C}$`, R`$= ${H.poly([A, B, C])}$`]; }
                else { b = Math.abs(b); e = R`(${a === 1 ? '' : a}x + ${b})(${a === 1 ? '' : a}x - ${b})`; A = a * a; B = 0; C = -b * b; l = [R`Konjugatregeln: $(a + b)(a - b) = a^2 - b^2$`, R`$= ${a === 1 ? 'x^2' : '(' + a + 'x)^2'} - ${b}^2 = ${H.poly([A, 0, C])}$`]; }
                return { q: R`Utveckla $${e}$ och skriv svaret som $ax^2 + bx + c$.`, svar: [{ etikett: '$a =$', v: A }, { etikett: '$b =$', v: B }, { etikett: '$c =$', v: C }], format: 'Fyll i a, b och c (skriv 0 om en term saknas).', tips: t === 0 ? 'Glöm inte dubbla produkten 2ab.' : 'Konjugatregeln.', losning: steg(l) };
              },
              function () {
                var b = rnd(2, 10), x2 = b * b;
                return { q: R`Faktorisera $x^2 - ${x2}$ som $(x + p)(x - p)$. Vad är $p$?`, svar: [{ etikett: '$p =$', v: b }], format: 'Svara med ett positivt heltal.', tips: R`$${x2}$ är en kvadrat. Vilken?`, losning: steg([R`$${x2} = ${b}^2$`, R`Konjugatregeln baklänges: $x^2 - ${b}^2 = (x + ${b})(x - ${b})$`]) };
              }
            ]
          },
          {
            id: 'andragradsekvationer', namn: 'Andragradsekvationer', kort: 'pq-formeln och nollproduktmetoden.', sok: 'pq-formeln andragradsekvation nollproduktmetoden',
            teori: R`<p>En andragradsekvation på formen $x^2 + px + q = 0$ löses med <b>pq-formeln</b>:</p>
$$x = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$$
<p>Står det ett tal framför $x^2$, dela först hela ekvationen med det.</p>
<p>Saknas konstanttermen kan du bryta ut $x$ och använda <b>nollproduktmetoden</b>: $x^2 - 5x = 0 \Rightarrow x(x - 5) = 0 \Rightarrow x_1 = 0,\ x_2 = 5$.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$x^2 - 2x - 8 = 0 \quad\Rightarrow\quad x = 1 \pm \sqrt{1 + 8} = 1 \pm 3$$<p>Alltså $x_1 = 4$ och $x_2 = -2$.</p></div>`,
            uppg: [
              function () {
                var r1 = rnd(-8, 8), r2 = rnd(-8, 8); while (r2 === r1) r2 = rnd(-8, 8);
                var a = pick([1, 1, 1, 2, 3]), p = -(r1 + r2), q = r1 * r2;
                var ph = -p / 2, disc = ph * ph - q;
                return {
                  q: R`Lös ekvationen $${H.poly([a, a * p, a * q])} = 0$.`, svar: [{ etikett: '$x_1 =$', v: r1 }, { etikett: '$x_2 =$', v: r2 }], oordnad: true, format: 'Fyll i båda lösningarna, i valfri ordning.',
                  tips: a > 1 ? R`Dela först med $${a}$ så att det står $x^2$ ensamt.` : 'Använd pq-formeln.',
                  losning: steg((a > 1 ? [R`Dela med $${a}$: $${H.poly([1, p, q])} = 0$`] : []).concat([R`$p = ${p}$, $q = ${q}$`, R`$x = ${num(ph)} \pm \sqrt{${par(ph)}^2 ${q < 0 ? '+' : '-'} ${Math.abs(q)}} = ${num(ph)} \pm \sqrt{${num(disc)}}$`, R`$\sqrt{${num(disc)}} = ${num(Math.sqrt(disc))}$, så $x_1 = ${num(ph + Math.sqrt(disc))}$ och $x_2 = ${num(ph - Math.sqrt(disc))}$`])),
                  kontroll: function () { return a * r1 * r1 + a * p * r1 + a * q === 0 && a * r2 * r2 + a * p * r2 + a * q === 0; }
                };
              },
              function () {
                var a = rnd(1, 4), b = nz(-12, 12); if (b % a) b = a * nz(-5, 5);
                var r = -b / a;
                return { q: R`Lös ekvationen $${H.poly([a, b, 0])} = 0$.`, svar: [{ etikett: '$x_1 =$', v: 0 }, { etikett: '$x_2 =$', v: r }], oordnad: true, format: 'Fyll i båda lösningarna.', tips: 'Bryt ut x och använd nollproduktmetoden.', losning: steg([R`Bryt ut $x$: $x(${H.poly([a, b])}) = 0$`, R`Antingen $x = 0$ eller $${H.poly([a, b])} = 0$, alltså $x = ${num(r)}$.`]) };
              }
            ]
          },
          {
            id: 'ekvationssystem', namn: 'Ekvationssystem', kort: 'Additionsmetoden och substitutionsmetoden.', sok: 'additionsmetoden linjärt ekvationssystem',
            teori: R`<p><b>Additionsmetoden:</b> multiplicera ekvationerna så att en variabel får motsatta koefficienter, och addera dem. Då försvinner den variabeln.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\begin{cases} 2x + 3y = 12 \\ 4x - 3y = 6 \end{cases}$$<p>Addera: $6x = 18$, så $x = 3$. Sätt in: $6 + 3y = 12$, så $y = 2$.</p></div>
<p>Grafiskt är lösningen skärningspunkten mellan två linjer.</p>`,
            uppg: [
              function () {
                var x = nz(-5, 6), y = nz(-5, 6), a = nz(-4, 5), b = nz(-4, 5), c = nz(-4, 5), d = nz(-4, 5);
                while (a * d - b * c === 0) d = nz(-4, 5);
                var e1 = a * x + b * y, e2 = c * x + d * y, det = a * d - b * c;
                var L1 = H.term(a, 'x', true) + H.term(b, 'y'), L2 = H.term(c, 'x', true) + H.term(d, 'y');
                return { q: R`Lös ekvationssystemet $\begin{cases} ${L1} = ${e1} \\ ${L2} = ${e2} \end{cases}$`, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Fyll i x och y.', tips: R`Multiplicera ekvationerna så att $y$-termerna tar ut varandra när du adderar.`, losning: steg([R`Multiplicera första ekvationen med $${par(d)}$ och andra med $${par(-b)}$, och addera.`, R`$y$-termerna försvinner: $(${a}\cdot${par(d)} - ${par(b)}\cdot${par(c)})x = ${e1}\cdot${par(d)} - ${par(b)}\cdot${par(e2)}$`, (det === 1 ? R`$x = ${x}$` : R`$${ek(det)}x = ${e1 * d - b * e2}$, så $x = ${x}$`), R`Sätt in $x = ${x}$ i första ekvationen: $${a * x}${H.term(b, 'y')} = ${e1}$, så $y = ${y}$`]), kontroll: function () { return (e1 * d - b * e2) / det === x; } };
              }
            ]
          },
          {
            id: 'rotekvationer', namn: 'Rotekvationer', kort: 'Kvadrera, men pröva alltid svaret.', sok: 'rotekvation falsk rot kvadrera',
            teori: R`<p>En rotekvation har den obekanta under ett rottecken. Isolera roten och <b>kvadrera</b> båda leden.</p>
<div class="pl-box"><b>Pröva alltid!</b>När man kvadrerar kan det uppstå <b>falska rötter</b> som inte löser den ursprungliga ekvationen.</div>
<div class="pl-example"><span class="lbl">Exempel</span><p>$\sqrt{x + 7} = x + 1$. Kvadrera: $x + 7 = x^2 + 2x + 1$, alltså $x^2 + x - 6 = 0$ med $x = 2$ eller $x = -3$. Prövning: $x = 2$ ger $3 = 3$ ✓, men $x = -3$ ger $2 = -2$ ✗. Svar: $x = 2$.</p></div>`,
            uppg: [
              function () {
                var b = rnd(2, 9), a = nz(-10, 10), x = b * b - a;
                return { q: R`Lös ekvationen $\sqrt{x ${a < 0 ? '-' : '+'} ${Math.abs(a)}} = ${b}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: 'Kvadrera båda leden.', losning: steg([R`Kvadrera: $x ${a < 0 ? '-' : '+'} ${Math.abs(a)} = ${b * b}$`, R`$x = ${x}$`, R`Prövning: $\sqrt{${x} ${a < 0 ? '-' : '+'} ${Math.abs(a)}} = \sqrt{${b * b}} = ${b}$ ✓`]) };
              },
              function () {
                // sqrt(x + c) = x + d. Kvadrering ger x^2 + (2d - 1)x + d^2 - c = 0 med rötterna r (sann) och r2 (falsk).
                var d = rnd(-2, 3), r = rnd(Math.max(0, 2 - d), 6), r2 = 1 - 2 * d - r, c = d * d - r * r2, s = r + d;
                var lhs = R`\sqrt{x${H.term(c, '')}}`;
                return {
                  q: R`Lös ekvationen $${lhs} = ${H.poly([1, d])}$.`, svar: [{ etikett: '$x =$', v: r }], format: 'Svara med den lösning som stämmer (det finns bara en).',
                  tips: 'Kvadrera, lös andragradsekvationen och pröva båda rötterna i den ursprungliga ekvationen.',
                  losning: steg([R`Kvadrera båda leden: $x${H.term(c, '')} = ${d === 0 ? 'x^2' : H.poly([1, 2 * d, d * d])}$`, R`Samla allt på ena sidan: $${H.poly([1, 2 * d - 1, d * d - c])} = 0$`, R`pq-formeln ger $x = ${r}$ och $x = ${r2}$.`, R`Pröva $x = ${r}$: vänster led $\sqrt{${r + c}} = ${s}$, höger led $${s}$ ✓`, R`Pröva $x = ${r2}$: vänster led $\sqrt{${r2 + c}} = ${-(r2 + d)}$, höger led $${r2 + d}$ ✗ (falsk rot)`, R`Svar: $x = ${r}$`]),
                  kontroll: function () { return r + c >= 0 && Math.sqrt(r + c) === s && r2 + d < 0 && r2 + c >= 0 && Math.sqrt(r2 + c) === -(r2 + d) && r2 * r2 + (2 * d - 1) * r2 + d * d - c === 0; }
                };
              }
            ]
          }
        ]
      },
      {
        id: 'logaritmer', namn: 'Logaritmer', beskr: 'Tiologaritmer och exponentialekvationer.',
        moment: [
          {
            id: 'lg', namn: 'Tiologaritmer', kort: 'lg x är exponenten som ger x.', sok: 'logaritm lg',
            teori: R`<p>Tiologaritmen $\lg x$ är det tal som $10$ ska upphöjas till för att bli $x$:</p>
$$10^y = x \iff y = \lg x$$
<p>Exempel: $\lg 1000 = 3$ eftersom $10^3 = 1000$, och $\lg 0{,}01 = -2$.</p>
<ul><li>$\lg(ab) = \lg a + \lg b$</li><li>$\lg\frac{a}{b} = \lg a - \lg b$</li><li>$\lg a^n = n \lg a$</li></ul>`,
            uppg: [
              function () {
                var n = rnd(-4, 6), x = n >= 0 ? String(Math.pow(10, n)) : num(H.round(Math.pow(10, n), 8));
                return { q: R`Beräkna $\lg ${x}$ utan räknare.`, svar: [{ v: n }], format: HELTAL, tips: R`Vilken tiopotens är $${x}$?`, losning: steg([R`$${x} = 10^{${n}}$`, R`Alltså $\lg ${x} = ${n}$`]) };
              },
              function () {
                var a = pick([2, 4, 5, 20, 25, 50]), b = 1000 / a;
                if (b !== Math.round(b)) { a = 2; b = 500; }
                return { q: R`Beräkna $\lg ${a} + \lg ${b}$ exakt.`, svar: [{ v: 3 }], format: HELTAL, tips: R`$\lg a + \lg b = \lg(ab)$`, losning: steg([R`$\lg ${a} + \lg ${b} = \lg(${a} \cdot ${b}) = \lg ${a * b}$`, R`$= 3$`]) };
              }
            ]
          },
          {
            id: 'exponentialekvationer', namn: 'Exponentialekvationer', kort: 'Lös ut x ur exponenten med lg.', sok: 'exponentialekvation logaritmera',
            teori: R`<p>När $x$ sitter i exponenten logaritmerar du båda leden och använder $\lg a^x = x \lg a$:</p>
$$a^x = b \;\Rightarrow\; x \lg a = \lg b \;\Rightarrow\; x = \frac{\lg b}{\lg a}$$
<div class="pl-example"><span class="lbl">Exempel</span><p>Hur lång tid tar det för $5000$ kr att bli $8000$ kr med $4\,\%$ ränta? $5000 \cdot 1{,}04^x = 8000$ ger $1{,}04^x = 1{,}6$ och $x = \frac{\lg 1{,}6}{\lg 1{,}04} \approx 12{,}0$ år.</p></div>`,
            uppg: [
              function () {
                var n = rnd(1, 4), b = Math.pow(10, n) * pick([1]), t = rnd(0, 1);
                if (t === 0) return { q: R`Lös ekvationen $10^x = ${b}$.`, svar: [{ etikett: '$x =$', v: n }], format: HELTAL, tips: 'Skriv högerledet som en tiopotens.', losning: steg([R`$${b} = 10^{${n}}$, så $x = ${n}$`]) };
                var a = pick([2, 3, 5, 1.05, 1.1, 0.8]), y = pick([7, 12, 20, 50, 1.5, 3]);
                if (a < 1 && y > 1) y = pick([0.5, 0.3, 0.1]);
                var x = lg(y) / lg(a);
                return { q: R`Lös ekvationen $${num(a)}^x = ${num(y)}$. Avrunda till två decimaler.`, svar: [{ etikett: '$x \\approx$', v: x, tol: 0.006 }], format: 'Svara med två decimaler.', tips: 'Logaritmera båda leden.', losning: steg([R`Logaritmera: $x \lg ${num(a)} = \lg ${num(y)}$`, R`$x = \frac{\lg ${num(y)}}{\lg ${num(a)}} \approx ${num(H.round(x, 2))}$`]) };
              },
              function () {
                var P = pick([2000, 5000, 10000]), r = pick([3, 4, 5, 6, 8]), k = pick([1.5, 2]), f = 1 + r / 100, x = lg(k) / lg(f);
                return { q: R`Ett belopp på $${P}$ kr växer med $${r}\,\%$ per år. Efter hur många år har det blivit $${num(P * k)}$ kr? Avrunda till en decimal.`, svar: [{ v: x, tol: 0.06, efter: 'år' }], format: 'Svara med en decimal.', tips: R`Ställ upp $${P} \cdot ${num(f)}^x = ${num(P * k)}$.`, losning: steg([R`$${P} \cdot ${num(f)}^x = ${num(P * k)}$`, R`Dela med $${P}$: $${num(f)}^x = ${num(k)}$`, R`$x = \frac{\lg ${num(k)}}{\lg ${num(f)}} \approx ${num(H.round(x, 1))}$ år`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'andragradsfunktioner', namn: 'Andragradsfunktioner', beskr: 'Nollställen, symmetrilinje och extrempunkt.',
        moment: [
          {
            id: 'extrempunkt', namn: 'Symmetrilinje och extrempunkt', kort: 'Hitta högsta eller lägsta punkten.', sok: 'parabel vertex maximum minimum nollställen symmetrilinje',
            teori: R`<p>Grafen till $f(x) = ax^2 + bx + c$ är en <b>parabel</b>. Om $a > 0$ har den en minimipunkt, om $a < 0$ en maximipunkt.</p>
<ul><li>Symmetrilinjen ligger mitt emellan nollställena: $x_s = \dfrac{x_1 + x_2}{2}$.</li>
<li>Extrempunktens $y$-värde är $f(x_s)$.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$f(x) = x^2 - 6x + 5$ har nollställena $1$ och $5$. Symmetrilinjen är $x = 3$ och minimipunkten $(3, f(3)) = (3, -4)$.</p></div>`,
            uppg: [
              function () {
                var r1 = rnd(-6, 5), r2 = r1 + 2 * rnd(1, 4), a = pick([1, 1, -1, 2, -2]);
                var b = -a * (r1 + r2), c = a * r1 * r2, xs = (r1 + r2) / 2, ys = a * xs * xs + b * xs + c;
                return { q: R`Bestäm extrempunkten till $f(x) = ${H.poly([a, b, c])}$.`, svar: [{ etikett: '$x =$', v: xs }, { etikett: '$y =$', v: ys }], format: 'Fyll i koordinaterna.', tips: 'Hitta nollställena först. Symmetrilinjen ligger mitt emellan dem.', losning: steg([R`Nollställen: lös $${H.poly([a, b, c])} = 0$${a !== 1 ? R` (dela med $${a}$ först)` : ''}. Det ger $x_1 = ${r1}$ och $x_2 = ${r2}$.`, R`Symmetrilinje: $x = \frac{${r1} + ${par(r2)}}{2} = ${num(xs)}$`, R`$f(${num(xs)}) = ${num(ys)}$`, R`Extrempunkten är en ${a > 0 ? 'minimipunkt' : 'maximipunkt'}: $(${num(xs)}, ${num(ys)})$`]) };
              },
              { q: R`Vilken av parablerna har en <b>maximipunkt</b>?`, val: ['$y = -2x^2 + 4x + 1$', '$y = x^2 - 4x$', '$y = 3x^2 + 1$', '$y = 0{,}5x^2 - 2$'], ratt: 0, tips: 'Titta på tecknet framför x².', losning: steg([R`En parabel har en maximipunkt när koefficienten framför $x^2$ är negativ.`, R`Bara $y = -2x^2 + 4x + 1$ har negativ koefficient ($-2$).`]) }
            ]
          }
        ]
      },
      {
        id: 'geometri', namn: 'Geometri och logik', beskr: 'Randvinkelsatsen, avståndsformeln och logiska begrepp.',
        moment: [
          {
            id: 'randvinkelsatsen', namn: 'Randvinkelsatsen', kort: 'Medelpunktsvinkeln är dubbelt så stor.', sok: 'randvinkel medelpunktsvinkel cirkel',
            teori: R`<p>En <b>randvinkel</b> har sitt vertex på cirkeln. En <b>medelpunktsvinkel</b> har sitt vertex i cirkelns medelpunkt.</p>
<div class="pl-box"><b>Randvinkelsatsen</b>En randvinkel är hälften så stor som medelpunktsvinkeln på samma båge.</div>
<p>Följdsats: alla randvinklar på samma båge är lika stora. En randvinkel som står på en diameter är $90^\circ$ (Thales sats).</p>`,
            uppg: [
              function () {
                var t = rnd(0, 2), v, s, q, l;
                if (t === 0) { v = 2 * rnd(15, 85); s = v / 2; q = R`En medelpunktsvinkel är $${v}^\circ$. Hur stor är en randvinkel på samma båge?`; l = [R`Randvinkeln är hälften av medelpunktsvinkeln: $\frac{${v}^\circ}{2} = ${s}^\circ$`]; }
                else if (t === 1) { v = rnd(15, 85); s = 2 * v; q = R`En randvinkel är $${v}^\circ$. Hur stor är medelpunktsvinkeln på samma båge?`; l = [R`Medelpunktsvinkeln är dubbelt så stor: $2 \cdot ${v}^\circ = ${s}^\circ$`]; }
                else { v = rnd(20, 70); s = 90 - v; q = R`Triangeln $ABC$ är inskriven i en cirkel och $AB$ är en diameter. Vinkeln vid $A$ är $${v}^\circ$. Hur stor är vinkeln vid $B$?`; l = [R`Vinkeln vid $C$ står på diametern, så den är $90^\circ$ (Thales sats).`, R`$180^\circ - 90^\circ - ${v}^\circ = ${s}^\circ$`]; }
                return { q: q, svar: [{ v: s, efter: R`$^\circ$` }], format: 'Svara i grader.', tips: t === 2 ? 'Vad vet du om en randvinkel som står på en diameter?' : 'Randvinkeln är hälften av medelpunktsvinkeln.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'avstand', namn: 'Avståndsformeln och mittpunkt', kort: 'Pythagoras sats i koordinatsystemet.', sok: 'avståndsformeln mittpunktsformeln koordinater',
            teori: R`<p>Avståndet mellan punkterna $(x_1, y_1)$ och $(x_2, y_2)$:</p>
$$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$
<p>Mittpunkten mellan dem: $\left(\dfrac{x_1 + x_2}{2},\ \dfrac{y_1 + y_2}{2}\right)$.</p>`,
            uppg: [
              function () {
                var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), x1 = rnd(-5, 5), y1 = rnd(-5, 5), dx = pick([1, -1]) * tr[0], dy = pick([1, -1]) * tr[1];
                if (Math.random() < 0.5) { var t = dx; dx = dy; dy = t; }
                var x2 = x1 + dx, y2 = y1 + dy;
                return { q: R`Beräkna avståndet mellan punkterna $(${x1}, ${y1})$ och $(${x2}, ${y2})$.`, svar: [{ etikett: '$d =$', v: tr[2] }], format: HELTAL, tips: 'Avståndsformeln.', losning: steg([R`$\Delta x = ${x2} - ${par(x1)} = ${dx}$ och $\Delta y = ${y2} - ${par(y1)} = ${dy}$`, R`$d = \sqrt{${par(dx)}^2 + ${par(dy)}^2} = \sqrt{${dx * dx + dy * dy}} = ${tr[2]}$`]) };
              },
              function () {
                var x1 = rnd(-8, 8), y1 = rnd(-8, 8), x2 = rnd(-8, 8), y2 = rnd(-8, 8);
                return { q: R`Bestäm mittpunkten mellan $(${x1}, ${y1})$ och $(${x2}, ${y2})$.`, svar: [{ etikett: '$x =$', v: (x1 + x2) / 2 }, { etikett: '$y =$', v: (y1 + y2) / 2 }], format: 'Fyll i koordinaterna (decimaltal går bra).', tips: 'Medelvärdet av x-koordinaterna och av y-koordinaterna.', losning: steg([R`$x = \frac{${x1} + ${par(x2)}}{2} = ${num((x1 + x2) / 2)}$`, R`$y = \frac{${y1} + ${par(y2)}}{2} = ${num((y1 + y2) / 2)}$`]) };
              }
            ]
          },
          {
            id: 'logik', namn: 'Implikation och ekvivalens', kort: '⇒, ⇔ och vad ett bevis är.', sok: 'implikation ekvivalens logik bevis',
            teori: R`<ul><li><b>Implikation</b> $A \Rightarrow B$: om $A$ är sant så är $B$ sant. Exempel: $x = 3 \Rightarrow x^2 = 9$.</li>
<li>Det omvända gäller inte alltid: $x^2 = 9$ betyder inte att $x = 3$ (det kan vara $-3$).</li>
<li><b>Ekvivalens</b> $A \Leftrightarrow B$: implikationen gäller åt båda hållen. Exempel: $2x = 6 \Leftrightarrow x = 3$.</li></ul>
<p>En <b>sats</b> är ett påstående som har bevisats. Ett <b>motexempel</b> räcker för att visa att ett påstående är falskt.</p>`,
            uppg: [
              { q: R`Vilken pil ska stå mellan påståendena? $\quad x^2 = 25 \quad ? \quad x = 5$`, val: ['$\\Leftarrow$ (bara från höger till vänster)', '$\\Rightarrow$ (bara från vänster till höger)', '$\\Leftrightarrow$', 'Ingen pil gäller'], ratt: 0, tips: 'Om x² = 25, måste x vara 5? Om x = 5, måste x² vara 25?', losning: steg([R`Om $x = 5$ så är $x^2 = 25$. Alltså gäller $\Leftarrow$.`, R`Men $x^2 = 25$ kan också betyda $x = -5$, så $\Rightarrow$ gäller inte.`]) },
              { q: R`Vilken pil ska stå mellan påståendena? $\quad 3x + 1 = 7 \quad ? \quad x = 2$`, val: ['$\\Leftrightarrow$', '$\\Rightarrow$ (bara från vänster till höger)', '$\\Leftarrow$ (bara från höger till vänster)', 'Ingen pil gäller'], ratt: 0, tips: 'Har ekvationen någon annan lösning än x = 2?', losning: steg([R`$3x + 1 = 7 \Leftrightarrow 3x = 6 \Leftrightarrow x = 2$`, R`Varje steg går att vända, så påståendena är ekvivalenta.`]) },
              { q: R`Påstående: "Alla primtal är udda." Vad visar att påståendet är falskt?`, val: ['Talet $2$, som är ett jämnt primtal', 'Talet $9$, som är udda men inte ett primtal', 'Att det finns oändligt många primtal', 'Påståendet är sant'], ratt: 0, tips: 'Leta efter ett motexempel.', losning: steg([R`Ett enda motexempel räcker.`, R`$2$ är ett primtal och jämnt, så påståendet är falskt.`, R`Talet $9$ säger inget om påståendet, eftersom det inte är ett primtal.`]) }
            ]
          }
        ]
      },
      {
        id: 'statistik', namn: 'Statistik', beskr: 'Standardavvikelse och normalfördelning.',
        moment: [
          {
            id: 'standardavvikelse', namn: 'Standardavvikelse', kort: 'Hur mycket värdena avviker från medelvärdet.', sok: 'spridningsmått standardavvikelse',
            teori: R`<p><b>Standardavvikelsen</b> $s$ mäter hur mycket värdena i ett stickprov i genomsnitt avviker från medelvärdet $\bar x$:</p>
$$s = \sqrt{\frac{\sum (x_i - \bar x)^2}{n - 1}}$$
<p>I praktiken räknar man med räknare eller kalkylprogram. Stor standardavvikelse betyder stor spridning.</p>`,
            uppg: [
              function () {
                var m = rnd(4, 12), d = pick([[-2, 0, 2], [-1, 0, 1], [-3, 0, 3], [-2, -1, 1, 2], [-4, 0, 4], [-1, -1, 1, 1]]);
                var v = d.map(function (x) { return m + x; }), n = v.length, ss = d.reduce(function (a, x) { return a + x * x; }, 0), s = Math.sqrt(ss / (n - 1));
                return { q: R`Beräkna standardavvikelsen (stickprov, dela med $n - 1$) för värdena $${v.join(',\\ ')}$. Avrunda till två decimaler.`, svar: [{ etikett: '$s \\approx$', v: s, tol: 0.006 }], format: 'Svara med två decimaler.', tips: 'Räkna ut medelvärdet först, sedan kvadraterna på avvikelserna.', losning: steg([R`Medelvärde: $\bar x = ${m}$`, R`Avvikelser: $${d.join(',\\ ')}$, kvadrater: $${d.map(function (x) { return x * x; }).join(',\\ ')}$, summa $${ss}$`, R`$s = \sqrt{\frac{${ss}}{${n - 1}}} \approx ${num(H.round(s, 2))}$`]) };
              }
            ]
          },
          {
            id: 'normalfordelning', namn: 'Normalfördelning', kort: '68 %, 95 % och 99,7 %.', sok: 'normalfördelad klockkurva',
            teori: R`<p>Många storheter, till exempel längder, är ungefär <b>normalfördelade</b>. Fördelningen bestäms av medelvärdet $\mu$ och standardavvikelsen $\sigma$:</p>
<ul><li>ca $68\,\%$ av värdena ligger inom $\mu \pm \sigma$</li><li>ca $95\,\%$ inom $\mu \pm 2\sigma$</li><li>ca $99{,}7\,\%$ inom $\mu \pm 3\sigma$</li></ul>
<p>Kurvan är symmetrisk, så hälften av det som ligger utanför ligger på varje sida.</p>`,
            uppg: [
              function () {
                var mu = pick([170, 100, 50, 30, 400]), sg = pick([5, 10, 4, 2, 20]), t = rnd(0, 3), s, q, l;
                if (t === 0) { s = 68; q = R`En storhet är normalfördelad med medelvärdet $${mu}$ och standardavvikelsen $${sg}$. Ungefär hur många procent av värdena ligger mellan $${mu - sg}$ och $${mu + sg}$?`; l = [R`Intervallet är $\mu \pm \sigma$, som innehåller ca $68\,\%$.`]; }
                else if (t === 1) { s = 95; q = R`En storhet är normalfördelad med medelvärdet $${mu}$ och standardavvikelsen $${sg}$. Ungefär hur många procent av värdena ligger mellan $${mu - 2 * sg}$ och $${mu + 2 * sg}$?`; l = [R`Intervallet är $\mu \pm 2\sigma$, som innehåller ca $95\,\%$.`]; }
                else if (t === 2) { s = 16; q = R`En storhet är normalfördelad med medelvärdet $${mu}$ och standardavvikelsen $${sg}$. Ungefär hur många procent av värdena är större än $${mu + sg}$?`; l = [R`Inom $\mu \pm \sigma$ ligger ca $68\,\%$, så $32\,\%$ ligger utanför.`, R`Hälften av dessa ligger ovanför: $32 / 2 = 16\,\%$`]; }
                else { s = 2.5; q = R`En storhet är normalfördelad med medelvärdet $${mu}$ och standardavvikelsen $${sg}$. Ungefär hur många procent av värdena är mindre än $${mu - 2 * sg}$?`; l = [R`Inom $\mu \pm 2\sigma$ ligger ca $95\,\%$, så $5\,\%$ ligger utanför.`, R`Hälften av dessa ligger under: $5 / 2 = 2{,}5\,\%$`]; }
                return { q: q, svar: [{ v: s, efter: R`$\%$` }], format: 'Svara med ett tal (utan procenttecken).', tips: 'Hur många standardavvikelser från medelvärdet ligger gränserna?', losning: steg(l) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
