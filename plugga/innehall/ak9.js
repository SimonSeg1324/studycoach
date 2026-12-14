(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';

  Plugga.kurs({
    id: 'ak9', kort: 'Åk 9', namn: 'Årskurs 9', grupp: 'hs',
    beskr: 'Funktioner och räta linjen, mönster, Pythagoras sats, likformighet, ränta och sannolikhet.',
    omraden: [
      {
        id: 'funktioner', namn: 'Funktioner', beskr: 'Koordinatsystem, värdetabeller och räta linjens ekvation.',
        moment: [
          {
            id: 'funktionsvarden', namn: 'Funktioner och värdetabeller', kort: 'Vad är y när x är 3?', sok: 'funktion f(x) värdetabell',
            teori: R`<p>En <b>funktion</b> är en regel som ger exakt ett $y$-värde för varje $x$-värde. Regeln skrivs ofta $y = 2x + 1$ eller $f(x) = 2x + 1$.</p>
<p>$f(3)$ betyder "funktionens värde när $x = 3$": $f(3) = 2\cdot 3 + 1 = 7$. Punkten $(3, 7)$ ligger då på grafen.</p>`,
            uppg: [
              function () {
                var a = nz(-5, 6), b = nz(-8, 8), x = nz(-4, 6), t = rnd(0, 1), s, e, l;
                if (t === 0) { e = H.poly([a, b]); s = a * x + b; l = [R`Sätt in $x = ${num(x)}$: $f(${num(x)}) = ${num(a)} \cdot ${par(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, R`$= ${num(a * x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(s)}$`]; }
                else { a = nz(-3, 3); e = H.poly([a, 0, b]); s = a * x * x + b; l = [R`Sätt in $x = ${num(x)}$: $f(${num(x)}) = ${num(a)} \cdot ${par(x)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, R`$${par(x)}^2 = ${x * x}$, så $f(${num(x)}) = ${num(a * x * x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(s)}$`]; }
                return { q: R`$f(x) = ${e}$. Beräkna $f(${num(x)})$.`, svar: [{ v: s }], format: HELTAL, tips: R`Byt ut varje $x$ mot $${par(x)}$.`, losning: steg(l) };
              }
            ]
          },
          {
            id: 'rata-linjen', namn: 'Räta linjens ekvation', kort: 'k-värde och m-värde i y = kx + m.', sok: 'lutning linjär k m',
            teori: R`<p>En rät linje kan skrivas $y = kx + m$.</p>
<ul><li>$k$ är <b>lutningen</b>: hur mycket $y$ ändras när $x$ ökar med $1$.</li>
<li>$m$ är var linjen skär $y$-axeln.</li></ul>
<p>Har du två punkter $(x_1, y_1)$ och $(x_2, y_2)$ på linjen får du lutningen med</p>
$$k = \frac{y_2 - y_1}{x_2 - x_1}$$
<div class="pl-example"><span class="lbl">Exempel</span><p>Genom $(1, 5)$ och $(3, 9)$: $k = \frac{9 - 5}{3 - 1} = 2$. Sätt in $(1, 5)$: $5 = 2 \cdot 1 + m$, så $m = 3$. Linjen är $y = 2x + 3$.</p></div>`,
            uppg: [
              function () {
                var k = nz(-4, 4), m = nz(-6, 6), x1 = rnd(-3, 2), x2 = x1 + rnd(1, 4), y1 = k * x1 + m, y2 = k * x2 + m;
                return { q: R`En rät linje går genom punkterna $(${x1}, ${y1})$ och $(${x2}, ${y2})$. Bestäm $k$ och $m$ i $y = kx + m$.`, svar: [{ etikett: '$k =$', v: k }, { etikett: '$m =$', v: m }], format: 'Fyll i k och m.', tips: 'Räkna ut lutningen först. Sätt sedan in en av punkterna för att få m.', losning: steg([R`$k = \frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \frac{${y2 - y1}}{${x2 - x1}} = ${k}$`, R`Sätt in $(${x1}, ${y1})$: $${y1} = ${k} \cdot ${par(x1)} + m$`, R`$m = ${y1} - ${par(k * x1)} = ${m}$`, R`Linjen: $y = ${H.poly([k, m])}$`]), kontroll: function () { return (y2 - y1) / (x2 - x1) === k && y1 - k * x1 === m; } };
              },
              function () {
                var k = nz(-5, 5), m = nz(-9, 9), t = rnd(0, 1), e = R`y = ${H.poly([k, m])}`;
                if (t === 0) return { q: R`Linjen $${e}$. Var skär den $y$-axeln? Ange $y$-koordinaten.`, svar: [{ etikett: '$y =$', v: m }], format: HELTAL, tips: 'På y-axeln är x = 0.', losning: steg([R`Sätt $x = 0$: $y = ${num(k)}\cdot 0 ${m < 0 ? '-' : '+'} ${Math.abs(m)} = ${m}$`]) };
                return { q: R`Vad är lutningen för linjen $${e}$?`, svar: [{ etikett: '$k =$', v: k }], format: HELTAL, tips: 'Lutningen är talet framför x.', losning: steg([R`I formen $y = kx + m$ är $k$ talet framför $x$, alltså $k = ${k}$.`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'algebra', namn: 'Algebra', beskr: 'Mönster, formler och ekvationssystem.',
        moment: [
          {
            id: 'monster', namn: 'Mönster och talföljder', kort: 'Hitta en formel för figur nummer n.', sok: 'talföljd formel n',
            teori: R`<p>I en talföljd där man lägger till lika mycket varje gång (en <b>aritmetisk talföljd</b>) kan figur nummer $n$ skrivas</p>
$$a_n = d \cdot n + c$$
<p>där $d$ är ökningen per steg.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$5, 8, 11, 14, \dots$ ökar med $3$. Första talet är $5 = 3 \cdot 1 + 2$, så $a_n = 3n + 2$ och $a_{20} = 62$.</p></div>`,
            uppg: [
              function () {
                var d = rnd(2, 7), c = rnd(-3, 6), seq = [1, 2, 3, 4].map(function (n) { return d * n + c; }), N = pick([10, 15, 20, 25, 50, 100]), s = d * N + c;
                return { q: R`Talföljden börjar $${seq.join(',\\ ')},\ \dots$ Vilket tal står på plats nummer $${N}$?`, svar: [{ v: s }], format: HELTAL, tips: R`Talföljden ökar med $${d}$ varje steg. Skriv en formel $a_n = ${d}n + c$.`, losning: steg([R`Ökningen är $${d}$, så $a_n = ${d}n + c$.`, R`$a_1 = ${seq[0]}$ ger $${d} + c = ${seq[0]}$, alltså $c = ${c}$.`, R`$a_n = ${H.poly([d, c], 'n')}$`, R`$a_{${N}} = ${d}\cdot${N} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${s}$`]) };
              }
            ]
          },
          {
            id: 'ekvationssystem', namn: 'Ekvationssystem', kort: 'Två ekvationer, två obekanta.', sok: 'substitutionsmetoden additionsmetoden',
            teori: R`<p>Ett ekvationssystem är två ekvationer som ska gälla samtidigt. Lösningen är det talpar $(x, y)$ som uppfyller båda.</p>
<p><b>Substitutionsmetoden:</b> lös ut en variabel ur ena ekvationen och sätt in i den andra.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\begin{cases} y = 2x + 1 \\ x + y = 7 \end{cases}$$<p>Sätt in $y = 2x + 1$ i andra: $x + 2x + 1 = 7$, så $3x = 6$ och $x = 2$. Då är $y = 2\cdot2 + 1 = 5$.</p></div>`,
            uppg: [
              function () {
                var x = nz(-5, 6), y = nz(-5, 6), k = nz(-3, 3), m = y - k * x, a = rnd(1, 3), b = nz(-2, 3);
                while (a + b * k === 0) b = nz(-2, 3);
                var c = a * x + b * y;
                var e2 = H.term(a, 'x', true) + H.term(b, 'y');
                return { q: R`Lös ekvationssystemet $\begin{cases} y = ${H.poly([k, m])} \\ ${e2} = ${c} \end{cases}$`, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Fyll i x och y.', tips: 'Sätt in uttrycket för y i den andra ekvationen.', losning: steg([R`Sätt in $y = ${H.poly([k, m])}$ i andra ekvationen: $${H.term(a, 'x', true)} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(${H.poly([k, m])}) = ${c}$`, R`Förenkla: $${H.poly([a + b * k, b * m])} = ${c}$`, R`$${H.term(a + b * k, 'x', true)} = ${c - b * m}$` + (a + b * k !== 1 ? R`, dela med $${a + b * k}$: ` : ', alltså ') + R`$x = ${x}$`, R`Sätt in i första ekvationen: $y = ${num(k)} \cdot ${par(x)}${H.term(m, '')} = ${y}$`]), kontroll: function () { return y === k * x + m && a * x + b * y === c; } };
              }
            ]
          }
        ]
      },
      {
        id: 'geometri', namn: 'Geometri', beskr: 'Pythagoras sats, likformighet och skala.',
        moment: [
          {
            id: 'pythagoras', namn: 'Pythagoras sats', kort: 'Sidorna i en rätvinklig triangel.', sok: 'hypotenusa katet rätvinklig',
            teori: R`<p>I en <b>rätvinklig triangel</b> kallas de två sidorna som bildar den räta vinkeln <b>kateter</b> ($a$ och $b$). Den längsta sidan, mitt emot den räta vinkeln, är <b>hypotenusan</b> ($c$).</p>
$$a^2 + b^2 = c^2$$
<div class="pl-example"><span class="lbl">Exempel</span><p>Kateterna $6$ och $8$: $c^2 = 36 + 64 = 100$, så $c = 10$.</p></div>`,
            uppg: [
              function () {
                var tr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), k = pick([1, 1, 2, 3]);
                var a = tr[0] * k, b = tr[1] * k, c = tr[2] * k;
                if (Math.random() < 0.5) return { q: R`En rätvinklig triangel har kateterna $${a}$ cm och $${b}$ cm. Hur lång är hypotenusan?`, svar: [{ v: c, efter: 'cm' }], format: HELTAL, tips: R`$c^2 = a^2 + b^2$`, losning: steg([R`$c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`, R`$c = \sqrt{${c * c}} = ${c}$ cm`]) };
                return { q: R`I en rätvinklig triangel är hypotenusan $${c}$ cm och ena kateten $${a}$ cm. Hur lång är den andra kateten?`, svar: [{ v: b, efter: 'cm' }], format: HELTAL, tips: R`$b^2 = c^2 - a^2$`, losning: steg([R`$${a}^2 + b^2 = ${c}^2$`, R`$b^2 = ${c * c} - ${a * a} = ${b * b}$`, R`$b = \sqrt{${b * b}} = ${b}$ cm`]) };
              },
              function () {
                var a = rnd(2, 9), b = rnd(2, 9), c = Math.sqrt(a * a + b * b);
                return { q: R`En rätvinklig triangel har kateterna $${a}$ m och $${b}$ m. Hur lång är hypotenusan? Avrunda till en decimal.`, svar: [{ v: c, tol: 0.06, efter: 'm' }], format: 'Svara med en decimal.', tips: R`$c = \sqrt{a^2 + b^2}$`, losning: steg([R`$c^2 = ${a * a} + ${b * b} = ${a * a + b * b}$`, R`$c = \sqrt{${a * a + b * b}} \approx ${num(H.round(c, 1))}$ m`]) };
              }
            ]
          },
          {
            id: 'likformighet', namn: 'Likformighet och skala', kort: 'Förstora, förminska och skalor.', sok: 'skala ritning karta likformiga trianglar',
            teori: R`<p>Två figurer är <b>likformiga</b> om de har samma form: alla vinklar är lika och alla sidor har förstorats med samma faktor, <b>skalfaktorn</b>.</p>
<p><b>Skala</b> $1:500$ betyder att $1$ cm på ritningen är $500$ cm i verkligheten.</p>
<div class="pl-box"><b>Area och volym</b>Om längderna förstoras $k$ gånger blir arean $k^2$ gånger större och volymen $k^3$ gånger större.</div>`,
            uppg: [
              function () {
                var t = rnd(0, 2);
                if (t === 0) { var sk = pick([100, 200, 500, 1000, 2000, 50000]), cm = rnd(2, 12), real = cm * sk, m = real / 100; return { q: R`En karta har skalan $1:${sk}$. En sträcka är $${cm}$ cm på kartan. Hur lång är den i verkligheten, i meter?`, svar: [{ v: m, efter: 'm' }], format: 'Svara med ett tal.', tips: R`$1$ cm på kartan är $${sk}$ cm i verkligheten.`, losning: steg([R`$${cm} \cdot ${sk} = ${real}$ cm`, R`$${real}$ cm $= ${num(m)}$ m`]) }; }
                if (t === 1) { var a = rnd(2, 8), k = rnd(2, 4), b = rnd(3, 9); while (b === a) b = rnd(3, 9); return { q: R`Två trianglar är likformiga. I den lilla triangeln är två av sidorna $${a}$ cm och $${b}$ cm. I den stora är sidan som motsvarar $${a}$ cm lika med $${a * k}$ cm. Hur lång är sidan som motsvarar $${b}$ cm?`, svar: [{ v: b * k, efter: 'cm' }], format: HELTAL, tips: 'Räkna ut skalfaktorn först.', losning: steg([R`Skalfaktor: $\frac{${a * k}}{${a}} = ${k}$`, R`$${b} \cdot ${k} = ${b * k}$ cm`]) }; }
                var k2 = rnd(2, 4), A = rnd(3, 20);
                return { q: R`En figur förstoras så att alla längder blir $${k2}$ gånger så stora. Den lilla figuren har arean $${A}\ \text{cm}^2$. Vilken area får den stora?`, svar: [{ v: A * k2 * k2, efter: R`$\text{cm}^2$` }], format: HELTAL, tips: 'Arean ändras med skalfaktorn i kvadrat.', losning: steg([R`Areaskala: $${k2}^2 = ${k2 * k2}$`, R`$${A} \cdot ${k2 * k2} = ${A * k2 * k2}\ \text{cm}^2$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'ekonomi', namn: 'Privatekonomi', beskr: 'Ränta, lån och upprepade procentuella förändringar.',
        moment: [
          {
            id: 'ranta', namn: 'Ränta och ränta på ränta', kort: 'Hur pengar växer på banken.', sok: 'sparande lån räntesats',
            teori: R`<p>Sätter du in pengar på ett konto med $3\,\%$ ränta per år växer beloppet med faktorn $1{,}03$ varje år. Efter $n$ år har du</p>
$$\text{slutbelopp} = \text{startbelopp} \cdot 1{,}03^n$$
<p>Det kallas <b>ränta på ränta</b>, eftersom räntan också ger ränta.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$5000$ kr i $3$ år med $4\,\%$ ränta: $5000 \cdot 1{,}04^3 \approx 5624$ kr.</p></div>`,
            uppg: [
              function () {
                var P = pick([1000, 2000, 5000, 10000, 20000]), r = pick([2, 3, 4, 5, 6]), t = rnd(0, 1);
                if (t === 0) { var s1 = P * r / 100; return { q: R`Du sätter in $${P}$ kr på ett konto med $${r}\,\%$ årsränta. Hur mycket ränta får du efter ett år?`, svar: [{ v: s1, efter: 'kr' }], format: 'Svara med ett tal.', tips: R`Räkna ut $${r}\,\%$ av $${P}$.`, losning: steg([R`$${num(r / 100)} \cdot ${P} = ${num(s1)}$ kr`]) }; }
                var n = rnd(2, 10), f = 1 + r / 100, s = P * Math.pow(f, n);
                return { q: R`Du sätter in $${P}$ kr på ett konto med $${r}\,\%$ årsränta och låter pengarna stå i $${n}$ år. Hur mycket finns på kontot då? Avrunda till hela kronor.`, svar: [{ v: s, tol: 1, efter: 'kr' }], format: 'Svara i hela kronor.', tips: R`Förändringsfaktorn är $${num(f)}$ per år. Multiplicera $${n}$ gånger.`, losning: steg([R`Förändringsfaktor per år: $${num(f)}$`, R`$${P} \cdot ${num(f)}^{${n}} \approx ${Math.round(s)}$ kr`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'sannolikhet', namn: 'Sannolikhet och statistik', beskr: 'Dragning utan återläggning och att läsa diagram.',
        moment: [
          {
            id: 'utan-aterlaggning', namn: 'Dragning utan återläggning', kort: 'När första draget påverkar det andra.', sok: 'träddiagram beroende',
            teori: R`<p>Om du drar två kulor <b>utan att lägga tillbaka</b> den första ändras sannolikheterna i andra draget, eftersom det finns en kula mindre.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>En påse har $3$ röda och $2$ blå kulor. Sannolikheten att dra två röda: $\frac35 \cdot \frac24 = \frac{6}{20} = \frac{3}{10}$.</p></div>`,
            uppg: [
              function () {
                var r = rnd(2, 6), b = rnd(2, 6), n = r + b, col = pick(['röda', 'blå']), c = col === 'röda' ? r : b;
                var num1 = c * (c - 1), den = n * (n - 1);
                return { q: R`En påse innehåller $${r}$ röda och $${b}$ blå kulor. Du drar två kulor utan återläggning. Vad är sannolikheten att båda är ${col}?`, svar: [{ etikett: '$P =$', v: num1 / den }], format: 'Svara med ett bråk, t.ex. 3/10.', tips: 'I andra draget finns det en kula mindre av den färgen och en kula mindre totalt.', losning: steg([R`Första kulan: $\frac{${c}}{${n}}$`, R`Andra kulan: $\frac{${c - 1}}{${n - 1}}$`, R`$P = \frac{${c}}{${n}} \cdot \frac{${c - 1}}{${n - 1}} = \frac{${num1}}{${den}}${H.gcd(num1, den) > 1 ? ' = ' + frac(num1, den) : ''}$`]) };
              }
            ]
          },
          {
            id: 'spridning', namn: 'Variationsbredd och kvartiler', kort: 'Hur utspridda är värdena?', sok: 'spridningsmått lådagram',
            teori: R`<ul><li><b>Variationsbredd</b> = största värdet − minsta värdet.</li>
<li><b>Nedre kvartilen</b> är medianen av den nedre halvan av värdena, <b>övre kvartilen</b> medianen av den övre halvan.</li>
<li><b>Kvartilavstånd</b> = övre kvartil − nedre kvartil.</li></ul>`,
            uppg: [
              function () {
                var n = pick([6, 8]), v = []; for (var i = 0; i < n; i++) v.push(rnd(1, 40));
                v.sort(function (a, b) { return a - b; });
                var lo = v.slice(0, n / 2), hi = v.slice(n / 2);
                var med = function (a) { var m = a.length; return m % 2 ? a[(m - 1) / 2] : (a[m / 2 - 1] + a[m / 2]) / 2; };
                var q1 = med(lo), q3 = med(hi), t = rnd(0, 1), shown = H.shuffle(v).join(',\\ ');
                if (t === 0) return { q: R`Bestäm variationsbredden för värdena $${shown}$.`, svar: [{ v: v[n - 1] - v[0] }], format: HELTAL, tips: 'Största minus minsta.', losning: steg([R`Största: $${v[n - 1]}$, minsta: $${v[0]}$`, R`$${v[n - 1]} - ${v[0]} = ${v[n - 1] - v[0]}$`]) };
                return { q: R`Bestäm kvartilavståndet för värdena $${shown}$.`, svar: [{ v: q3 - q1 }], format: 'Svara med ett tal.', tips: 'Sortera, dela i en nedre och en övre halva och ta medianen av varje halva.', losning: steg([R`Sortera: $${v.join(',\\ ')}$`, R`Nedre halvan $${lo.join(',\\ ')}$ har medianen $${num(q1)}$.`, R`Övre halvan $${hi.join(',\\ ')}$ har medianen $${num(q3)}$.`, R`Kvartilavstånd: $${num(q3)} - ${num(q1)} = ${num(q3 - q1)}$`]) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
