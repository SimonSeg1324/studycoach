(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  var DEG = Math.PI / 180;

  Plugga.kurs({
    id: 'ma1', kort: 'Ma 1', namn: 'Matte 1', grupp: 'gy',
    beskr: 'Potenser, ekvationer och olikheter, linjära och exponentiella funktioner, trigonometri, vektorer och sannolikhet.',
    omraden: [
      {
        id: 'algebra', namn: 'Algebra', beskr: 'Potenslagar, ekvationer och olikheter.',
        moment: [
          {
            id: 'potenslagar', namn: 'Potenslagar', kort: 'Negativa exponenter och bråkexponenter.', sok: 'potens exponent rot',
            teori: R`<p>Potenslagarna gäller för alla exponenter:</p>
$$a^m \cdot a^n = a^{m+n} \qquad \frac{a^m}{a^n} = a^{m-n} \qquad (a^m)^n = a^{mn}$$
<p>Ur dem följer:</p>
<ul><li>$a^0 = 1$ och $a^{-n} = \dfrac{1}{a^n}$. Till exempel $2^{-3} = \frac{1}{8}$.</li>
<li>$a^{1/n} = \sqrt[n]{a}$. Till exempel $27^{1/3} = 3$.</li>
<li>$a^{m/n} = \left(\sqrt[n]{a}\right)^m$. Till exempel $8^{2/3} = 2^2 = 4$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 2), b, e, s, q, l;
                if (t === 0) { b = rnd(2, 5); e = rnd(1, b === 2 ? 4 : 2); s = 1 / Math.pow(b, e); q = R`$${b}^{-${e}}$`; l = [R`$${b}^{-${e}} = \frac{1}{${b}^{${e}}}$`, R`$= \frac{1}{${Math.pow(b, e)}}$`]; }
                else if (t === 1) { var r = rnd(2, 5), n = pick([2, 3]); b = Math.pow(r, n); s = r; q = R`$${b}^{1/${n}}$`; l = [R`$${b}^{1/${n}} = ${n === 2 ? '\\sqrt{' + b + '}' : '\\sqrt[3]{' + b + '}'}$`, R`$= ${r}$ eftersom $${r}^{${n}} = ${b}$`]; }
                else { var r2 = rnd(2, 3), n2 = pick([2, 3]), m = rnd(2, 3); b = Math.pow(r2, n2); s = Math.pow(r2, m); q = R`$${b}^{${m}/${n2}}$`; l = [R`$${b}^{${m}/${n2}} = \left(${b}^{1/${n2}}\right)^{${m}}$`, R`$${b}^{1/${n2}} = ${r2}$`, R`$${r2}^{${m}} = ${s}$`]; }
                return { q: 'Beräkna ' + q + ' exakt.', svar: [{ v: s }], format: 'Svara exakt, t.ex. 1/8 eller 4.', tips: t === 0 ? 'Negativ exponent betyder ett genom.' : 'Bråkexponent betyder rot.', losning: steg(l) };
              },
              function () {
                var m = nz(-5, 8), n = nz(-5, 8), p = nz(-4, 6), s = m + n - p;
                return { q: R`Förenkla $\dfrac{x^{${m}} \cdot x^{${n}}}{x^{${p}}}$ till formen $x^k$. Vad är $k$?`, svar: [{ etikett: '$k =$', v: s }], format: HELTAL, tips: 'Addera exponenterna i täljaren, subtrahera nämnarens.', losning: steg([R`Täljaren: $x^{${m}} \cdot x^{${n}} = x^{${m + n}}$`, R`$\frac{x^{${m + n}}}{x^{${p}}} = x^{${m + n} - ${par(p)}} = x^{${s}}$`]) };
              }
            ]
          },
          {
            id: 'ekvationer', namn: 'Ekvationer med bråk och parenteser', kort: 'Gör ekvationen enklare steg för steg.', sok: 'lösa ekvation nämnare',
            teori: R`<p>Har ekvationen bråk kan du multiplicera <b>båda leden</b> med minsta gemensamma nämnaren. Då försvinner bråken.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\frac{x}{3} + \frac{x}{4} = 7 \quad\Big|\cdot 12 \qquad 4x + 3x = 84 \qquad x = 12$$</div>`,
            uppg: [
              function () {
                var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 5, 6]); while (q === p) q = pick([2, 3, 4, 5, 6]);
                var L = p * q / H.gcd(p, q), k = nz(-4, 6), x = k * L, rhs = x / p + x / q;
                return { q: R`Lös ekvationen $\dfrac{x}{${p}} + \dfrac{x}{${q}} = ${num(rhs)}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: R`Multiplicera båda leden med $${L}$.`, losning: steg([R`Multiplicera med $${L}$: $${H.term(L / p, 'x', true)}${H.term(L / q, 'x')} = ${num(rhs * L)}$`, R`$${L / p + L / q}x = ${num(rhs * L)}$`, R`$x = ${x}$`]), kontroll: function () { return Math.abs(x / p + x / q - rhs) < 1e-9; } };
              },
              function () {
                var x = nz(-6, 6), a = rnd(2, 5), b = nz(-5, 5), c = rnd(2, 4), d = nz(-5, 5);
                while (a === c) c = rnd(2, 4);
                var rhs = a * (x + b) - c * (x + d);
                return { q: R`Lös ekvationen $${a}(x ${b < 0 ? '-' : '+'} ${Math.abs(b)}) - ${c}(x ${d < 0 ? '-' : '+'} ${Math.abs(d)}) = ${rhs}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: R`Multiplicera in. Se upp med minustecknet framför $${c}$.`, losning: steg([R`$${H.poly([a, a * b])} ${H.term(-c, 'x')}${H.term(-c * d, '')} = ${rhs}$`, R`$${H.poly([a - c, a * b - c * d])} = ${rhs}$`, R`$${H.term(a - c, 'x', true)} = ${rhs - (a * b - c * d)}$`].concat(a - c === 1 ? [] : [R`$x = ${x}$`])), kontroll: function () { return a * (x + b) - c * (x + d) === rhs; } };
              }
            ]
          },
          {
            id: 'olikheter', namn: 'Olikheter', kort: 'Som ekvationer, men med en fälla.', sok: 'olikhet större än mindre än',
            teori: R`<p>Olikheter löses nästan som ekvationer. Du får addera, subtrahera, multiplicera och dividera båda leden med samma tal.</p>
<div class="pl-box"><b>Fällan</b>Multiplicerar eller dividerar du med ett <b>negativt</b> tal måste olikhetstecknet vändas.</div>
<div class="pl-example"><span class="lbl">Exempel</span>$$-2x + 5 > 11 \;\Rightarrow\; -2x > 6 \;\Rightarrow\; x < -3$$</div>`,
            uppg: [
              function () {
                var a = nz(-5, 5), v = nz(-6, 6), b = nz(-9, 9), sign = pick(['<', '>']);
                if (a === 1 || a === -1) a = a * 2;
                var c = a * v + b, flip = a < 0, res = flip ? (sign === '<' ? '>' : '<') : sign, wrong = res === '<' ? '>' : '<';
                var opts = H.shuffle(['x ' + res + ' ' + v, 'x ' + wrong + ' ' + v, 'x ' + res + ' ' + (-v), 'x ' + wrong + ' ' + (-v)]);
                return { q: R`Lös olikheten $${H.poly([a, b])} ${sign} ${c}$.`, val: opts.map(function (o) { return '$' + o + '$'; }), ratt: opts.indexOf('x ' + res + ' ' + v), tips: a < 0 ? 'Du kommer att dela med ett negativt tal. Vad händer då med tecknet?' : 'Lös den som en ekvation.', losning: steg([R`${b > 0 ? 'Subtrahera' : 'Addera'} $${Math.abs(b)}$: $${a}x ${sign} ${c - b}$`, R`Dela med $${a}$${flip ? ' (negativt, så tecknet vänds)' : ''}: $x ${res} ${v}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'funktioner', namn: 'Funktioner', beskr: 'Linjära funktioner, exponentialfunktioner och definitionsmängd.',
        moment: [
          {
            id: 'linjara', namn: 'Linjära funktioner', kort: 'k-värde, m-värde och linjära modeller.', sok: 'rät linje lutning k m modell',
            teori: R`<p>En linjär funktion skrivs $f(x) = kx + m$. Grafen är en rät linje.</p>
<ul><li>$k = \dfrac{\Delta y}{\Delta x} = \dfrac{y_2 - y_1}{x_2 - x_1}$ är lutningen.</li><li>$m$ är $y$-värdet där linjen skär $y$-axeln.</li>
<li>Två linjer är <b>parallella</b> om de har samma $k$. De är <b>vinkelräta</b> om $k_1 \cdot k_2 = -1$.</li></ul>
<div class="pl-example"><span class="lbl">Exempel (modell)</span><p>Ett mobilabonnemang kostar $99$ kr i månaden plus $0{,}5$ kr per sms: $K(x) = 0{,}5x + 99$. Här är $k = 0{,}5$ kr/sms och $m = 99$ kr.</p></div>`,
            uppg: [
              function () {
                var k = nz(-4, 4), m = nz(-6, 6), x1 = rnd(-3, 2), x2 = x1 + rnd(1, 4), y1 = k * x1 + m, y2 = k * x2 + m;
                return { q: R`Bestäm ekvationen för linjen genom $(${x1}, ${y1})$ och $(${x2}, ${y2})$ på formen $y = kx + m$.`, svar: [{ etikett: '$k =$', v: k }, { etikett: '$m =$', v: m }], format: 'Fyll i k och m.', tips: R`$k = \frac{\Delta y}{\Delta x}$. Sätt sedan in en punkt.`, losning: steg([R`$k = \frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = ${k}$`, R`$${y1} = ${k}\cdot${par(x1)} + m \Rightarrow m = ${m}$`, R`$y = ${H.poly([k, m])}$`]) };
              },
              function () {
                var k = pick([2, 3, -2, -3, 4, -4, 1, -1]), m = nz(-5, 5), perp = Math.random() < 0.5;
                var ans = perp ? -1 / k : k;
                return { q: R`Linjen $L$ är ${perp ? 'vinkelrät' : 'parallell'} mot $y = ${H.poly([k, m])}$. Vad är lutningen för $L$?`, svar: [{ etikett: '$k =$', v: ans }], format: 'Svara exakt, t.ex. −1/2.', tips: perp ? 'Vinkelräta linjer: k₁ · k₂ = −1.' : 'Parallella linjer har samma lutning.', losning: steg(perp ? [R`$k_1 \cdot k_2 = -1$ ger $${k} \cdot k_2 = -1$`, R`$k_2 = ${frac(-1, k)}$`] : [R`Parallella linjer har samma lutning: $k = ${k}$`]) };
              }
            ]
          },
          {
            id: 'exponentialfunktioner', namn: 'Exponentialfunktioner', kort: 'Tillväxt och minskning med samma procent.', sok: 'exponentiell tillväxt förändringsfaktor',
            teori: R`<p>När något ändras med <b>samma procent</b> varje tidsenhet beskrivs det med en exponentialfunktion</p>
$$f(x) = C \cdot a^x$$
<ul><li>$C$ är startvärdet (värdet när $x = 0$).</li><li>$a$ är förändringsfaktorn. $a > 1$ betyder ökning, $0 < a < 1$ minskning.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>En bil köps för $250\,000$ kr och tappar $15\,\%$ i värde per år: $V(x) = 250\,000 \cdot 0{,}85^x$. Efter $4$ år: $V(4) \approx 130\,502$ kr.</p></div>`,
            uppg: [
              function () {
                var up = Math.random() < 0.5, p = pick(up ? [2, 3, 5, 8, 10, 12, 20] : [3, 5, 10, 15, 20, 25]), a = up ? 1 + p / 100 : 1 - p / 100, C = pick([500, 1200, 2000, 8000, 15000, 40000]), n = rnd(2, 8), v = C * Math.pow(a, n);
                var what = up ? pick(['En bakteriekultur', 'Antalet följare på ett konto', 'En population']) : pick(['Värdet på en dator', 'Mängden läkemedel i blodet', 'En sjös fiskbestånd']);
                return { q: R`${what} är $${C}$ från början och ${up ? 'ökar' : 'minskar'} med $${p}\,\%$ per år. Vad är värdet efter $${n}$ år? Avrunda till heltal.`, svar: [{ v: v, tol: 1 }], format: 'Svara med ett heltal.', tips: R`Skriv modellen $f(x) = ${C}\cdot a^x$. Vad är $a$?`, losning: steg([R`Förändringsfaktor: $a = ${num(a)}$`, R`$f(x) = ${C} \cdot ${num(a)}^x$`, R`$f(${n}) = ${C} \cdot ${num(a)}^{${n}} \approx ${Math.round(v)}$`]) };
              },
              function () {
                var C = pick([200, 300, 500, 800]), a = pick([2, 3, 0.5]), x = rnd(1, 3), y = C * Math.pow(a, x);
                return { q: R`En exponentialfunktion $f(x) = C \cdot a^x$ har $f(0) = ${C}$ och $f(${x}) = ${num(y)}$. Bestäm $a$.`, svar: [{ etikett: '$a =$', v: a }], format: 'Svara exakt.', tips: R`$f(0) = C$. Sätt sedan in $x = ${x}$.`, losning: steg([R`$f(0) = C \cdot a^0 = C$, så $C = ${C}$.`, R`$${C} \cdot a^{${x}} = ${num(y)} \Rightarrow a^{${x}} = ${num(y / C)}$`, R`$a = ${num(a)}$`]) };
              }
            ]
          },
          {
            id: 'definitionsmangd', namn: 'Definitionsmängd och värdemängd', kort: 'Vilka x och y är tillåtna?', sok: 'definitionsmängd värdemängd',
            teori: R`<ul><li><b>Definitionsmängden</b> $D_f$ är alla $x$-värden man får sätta in i funktionen.</li>
<li><b>Värdemängden</b> $V_f$ är alla $y$-värden funktionen kan anta.</li></ul>
<p>Begränsningar kan komma från matematiken (man kan inte dela med noll eller ta kvadratroten ur ett negativt tal) eller från verkligheten (en tid kan inte vara negativ).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$f(x) = \sqrt{x - 2}$ kräver $x - 2 \ge 0$, alltså $D_f$: $x \ge 2$. Värdemängden är $y \ge 0$.</p></div>`,
            uppg: [
              { q: R`Vad är definitionsmängden för $f(x) = \sqrt{x + 3}$?`, val: ['$x \\ge -3$', '$x \\ge 3$', '$x > -3$', 'Alla reella tal'], ratt: 0, tips: 'Det som står under rottecknet får inte vara negativt.', losning: steg([R`Kräv $x + 3 \ge 0$.`, R`Det ger $x \ge -3$.`]) },
              { q: R`Vad är definitionsmängden för $f(x) = \dfrac{5}{x - 4}$?`, val: ['Alla reella tal utom $x = 4$', 'Alla reella tal utom $x = -4$', '$x > 4$', 'Alla reella tal'], ratt: 0, tips: 'Man får inte dela med noll.', losning: steg([R`Nämnaren får inte vara noll: $x - 4 \ne 0$.`, R`Alltså alla reella tal utom $x = 4$.`]) },
              { q: R`$f(x) = x^2 + 1$. Vad är värdemängden?`, val: ['$y \\ge 1$', '$y \\ge 0$', 'Alla reella tal', '$y > 1$'], ratt: 0, tips: 'Hur litet kan x² bli?', losning: steg([R`$x^2 \ge 0$ för alla $x$, med minsta värdet $0$ när $x = 0$.`, R`Då är $x^2 + 1 \ge 1$, så $V_f$: $y \ge 1$.`]) },
              { q: R`En simbassäng på $50\ \text{m}^3$ töms med $2\ \text{m}^3$ per timme. Volymen är $V(t) = 50 - 2t$. Vilken är en rimlig definitionsmängd?`, val: ['$0 \\le t \\le 25$', '$t \\ge 0$', '$0 \\le t \\le 50$', 'Alla reella tal'], ratt: 0, tips: 'När är bassängen tom?', losning: steg([R`Tiden kan inte vara negativ: $t \ge 0$.`, R`Bassängen är tom när $50 - 2t = 0$, alltså $t = 25$.`, R`$D_V$: $0 \le t \le 25$`]) }
            ]
          }
        ]
      },
      {
        id: 'procent', namn: 'Procent', beskr: 'Förändringar i flera steg.',
        moment: [
          {
            id: 'flera-steg', namn: 'Upprepade procentuella förändringar', kort: 'Multiplicera förändringsfaktorerna.', sok: 'förändringsfaktor total förändring',
            teori: R`<p>Sker flera procentuella förändringar efter varandra multiplicerar du förändringsfaktorerna. Den totala förändringsfaktorn säger hur mycket det har ändrats totalt.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Ett pris höjs med $20\,\%$ och sänks sedan med $20\,\%$: $1{,}20 \cdot 0{,}80 = 0{,}96$. Priset har alltså <b>minskat</b> med $4\,\%$ totalt, inte $0\,\%$.</p></div>`,
            uppg: [
              function () {
                var p = pick([10, 20, 25, 30, 40, 50]), q = pick([10, 20, 25, 30, 40, 50]), f = (1 + p / 100) * (1 - q / 100), ch = H.round((f - 1) * 100, 4);
                return { q: R`Ett pris höjs först med $${p}\,\%$ och sänks sedan med $${q}\,\%$. Hur många procent har priset ändrats totalt? (Svara med minus om det har minskat.)`, svar: [{ v: ch, efter: R`$\%$` }], format: 'Svara med ett tal, t.ex. −4.', tips: 'Multiplicera förändringsfaktorerna och jämför med 1.', losning: steg([R`Faktorer: $${num(1 + p / 100)}$ och $${num(1 - q / 100)}$`, R`Total faktor: $${num(1 + p / 100)} \cdot ${num(1 - q / 100)} = ${num(H.round(f, 6))}$`, R`$${num(H.round(f, 6))} - 1 = ${num(H.round(f - 1, 6))}$, alltså ${ch >= 0 ? 'en ökning' : 'en minskning'} med $${num(Math.abs(ch))}\,\%$.`]) };
              },
              function () {
                var p = pick([2, 3, 4, 5, 10]), n = rnd(2, 6), f = Math.pow(1 + p / 100, n), ch = (f - 1) * 100;
                return { q: R`Ett värde ökar med $${p}\,\%$ per år i $${n}$ år. Hur många procent har det ökat totalt? Avrunda till en decimal.`, svar: [{ v: ch, tol: 0.06, efter: R`$\%$` }], format: 'Svara med en decimal.', tips: R`Total faktor: $${num(1 + p / 100)}^{${n}}$.`, losning: steg([R`$${num(1 + p / 100)}^{${n}} \approx ${num(H.round(f, 4))}$`, R`Ökning: $${num(H.round(f, 4))} - 1 \approx ${num(H.round(f - 1, 4))}$, alltså ungefär $${num(H.round(ch, 1))}\,\%$.`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'trigonometri', namn: 'Trigonometri och vektorer', beskr: 'Sinus, cosinus och tangens i rätvinkliga trianglar, och vektorer.',
        moment: [
          {
            id: 'ratvinklig', namn: 'Sinus, cosinus och tangens', kort: 'Beräkna sidor och vinklar i rätvinkliga trianglar.', sok: 'sin cos tan rätvinklig triangel trigonometri',
            teori: R`<p>I en rätvinklig triangel med vinkeln $v$ gäller</p>
$$\sin v = \frac{\text{motstående katet}}{\text{hypotenusa}} \qquad \cos v = \frac{\text{närliggande katet}}{\text{hypotenusa}} \qquad \tan v = \frac{\text{motstående katet}}{\text{närliggande katet}}$$
<p>För att få fram en vinkel använder du $\sin^{-1}$, $\cos^{-1}$ eller $\tan^{-1}$ på räknaren. Ställ räknaren i grader (DEG).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Hypotenusan är $10$ cm och $v = 30^\circ$. Motstående katet: $10 \sin 30^\circ = 5$ cm.</p></div>`,
            uppg: [
              function () {
                var v = rnd(20, 70), c = rnd(5, 20), t = rnd(0, 2), s, q, l, tip;
                if (t === 0) { s = c * Math.sin(v * DEG); q = R`I en rätvinklig triangel är hypotenusan $${c}$ cm och vinkeln $v = ${v}^\circ$. Hur lång är kateten mitt emot $v$?`; l = [R`$\sin ${v}^\circ = \frac{x}{${c}}$`, R`$x = ${c} \sin ${v}^\circ \approx ${num(H.round(s, 1))}$ cm`]; tip = 'Motstående katet och hypotenusa: sinus.'; }
                else if (t === 1) { s = c * Math.cos(v * DEG); q = R`I en rätvinklig triangel är hypotenusan $${c}$ cm och vinkeln $v = ${v}^\circ$. Hur lång är kateten som ligger intill $v$?`; l = [R`$\cos ${v}^\circ = \frac{x}{${c}}$`, R`$x = ${c} \cos ${v}^\circ \approx ${num(H.round(s, 1))}$ cm`]; tip = 'Närliggande katet och hypotenusa: cosinus.'; }
                else { s = c * Math.tan(v * DEG); q = R`I en rätvinklig triangel är kateten intill vinkeln $v = ${v}^\circ$ lika med $${c}$ cm. Hur lång är kateten mitt emot $v$?`; l = [R`$\tan ${v}^\circ = \frac{x}{${c}}$`, R`$x = ${c} \tan ${v}^\circ \approx ${num(H.round(s, 1))}$ cm`]; tip = 'Två kateter: tangens.'; }
                return { q: q, svar: [{ v: s, tol: 0.06, efter: 'cm' }], format: 'Svara med en decimal.', tips: tip, losning: steg(l) };
              },
              function () {
                var a = rnd(2, 12), b = rnd(2, 12), v = Math.atan(a / b) / DEG;
                return { q: R`En rätvinklig triangel har kateterna $${a}$ cm och $${b}$ cm. Hur stor är vinkeln $v$ mitt emot kateten $${a}$ cm? Avrunda till en decimal.`, svar: [{ v: v, tol: 0.06, efter: R`$^\circ$` }], format: 'Svara i grader med en decimal.', tips: 'Två kateter: använd tan⁻¹.', losning: steg([R`$\tan v = \frac{${a}}{${b}}$`, R`$v = \tan^{-1}\left(\frac{${a}}{${b}}\right) \approx ${num(H.round(v, 1))}^\circ$`]) };
              }
            ]
          },
          {
            id: 'vektorer', namn: 'Vektorer', kort: 'Addera vektorer och räkna ut längden.', sok: 'vektor koordinater längd',
            teori: R`<p>En vektor har både riktning och längd. I koordinatform skrivs den $\vec u = (u_x, u_y)$.</p>
<ul><li>Addition: $(a, b) + (c, d) = (a + c,\ b + d)$</li><li>Multiplikation med tal: $k(a, b) = (ka,\ kb)$</li>
<li>Längd: $|\vec u| = \sqrt{u_x^2 + u_y^2}$</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$\vec u = (3, -1)$ och $\vec v = (1, 4)$: $2\vec u + \vec v = (7, 2)$.</p></div>`,
            uppg: [
              function () {
                var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), k = nz(-3, 3), x = k * a + c, y = k * b + d;
                return { q: R`$\vec u = (${a}, ${b})$ och $\vec v = (${c}, ${d})$. Beräkna $${k === 1 ? '' : (k === -1 ? '-' : k)}\vec u + \vec v$.`, svar: [{ etikett: '$x$:', v: x }, { etikett: '$y$:', v: y }], format: 'Fyll i x- och y-koordinaten.', tips: 'Räkna koordinat för koordinat.', losning: steg([R`$${k === 1 ? '' : (k === -1 ? '-' : k)}\vec u = (${k * a}, ${k * b})$`, R`$(${k * a}, ${k * b}) + (${c}, ${d}) = (${x}, ${y})$`]) };
              },
              function () {
                var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), sx = pick([1, -1]), sy = pick([1, -1]), sw = Math.random() < 0.5;
                var x = sx * (sw ? tr[1] : tr[0]), y = sy * (sw ? tr[0] : tr[1]);
                return { q: R`Beräkna längden av $\vec u = (${x}, ${y})$.`, svar: [{ etikett: R`$|\vec u| =$`, v: tr[2] }], format: HELTAL, tips: 'Pythagoras sats på koordinaterna.', losning: steg([R`$|\vec u| = \sqrt{${par(x)}^2 + ${par(y)}^2} = \sqrt{${x * x + y * y}} = ${tr[2]}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'sannolikhet', namn: 'Sannolikhet', beskr: 'Komplementhändelse, beroende och oberoende händelser.',
        moment: [
          {
            id: 'komplement', namn: 'Komplementhändelse', kort: '"Minst en" – räkna baklänges.', sok: 'minst en komplement',
            teori: R`<p>Komplementhändelsen till $A$ är att $A$ <b>inte</b> inträffar:</p>
$$P(\text{inte } A) = 1 - P(A)$$
<p>Det är ofta enklast att räkna "minst en" som $1 - P(\text{ingen})$.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Minst en sexa på tre kast: $1 - \left(\frac56\right)^3 = 1 - \frac{125}{216} = \frac{91}{216} \approx 0{,}42$.</p></div>`,
            uppg: [
              function () {
                if (Math.random() < 0.5) {
                  var n = rnd(2, 5), s = 1 - Math.pow(5 / 6, n);
                  return { q: R`Du slår en tärning $${n}$ gånger. Vad är sannolikheten att få minst en sexa? Avrunda till tre decimaler.`, svar: [{ etikett: '$P \\approx$', v: s, tol: 0.0011 }], format: 'Svara med tre decimaler, t.ex. 0,421.', tips: 'Räkna sannolikheten för ingen sexa alls och ta 1 minus den.', losning: steg([R`$P(\text{ingen sexa}) = \left(\frac56\right)^{${n}}$`, R`$P(\text{minst en}) = 1 - \left(\frac56\right)^{${n}} \approx ${num(H.round(s, 3))}$`]) };
                }
                var p = pick([0.1, 0.2, 0.05, 0.3]), n2 = rnd(2, 4), s2 = 1 - Math.pow(1 - p, n2);
                return { q: R`En lampa går sönder under ett år med sannolikheten $${num(p)}$. Du har $${n2}$ lampor som går sönder oberoende av varandra. Vad är sannolikheten att minst en går sönder under året? Avrunda till tre decimaler.`, svar: [{ etikett: '$P \\approx$', v: s2, tol: 0.0011 }], format: 'Svara med tre decimaler.', tips: 'Ta 1 minus sannolikheten att ingen går sönder.', losning: steg([R`$P(\text{en håller}) = 1 - ${num(p)} = ${num(1 - p)}$`, R`$P(\text{alla håller}) = ${num(1 - p)}^{${n2}}$`, R`$P(\text{minst en går sönder}) = 1 - ${num(1 - p)}^{${n2}} \approx ${num(H.round(s2, 3))}$`]) };
              }
            ]
          },
          {
            id: 'beroende', namn: 'Beroende händelser och träddiagram', kort: 'När sannolikheten beror på första steget.', sok: 'träddiagram beroende oberoende',
            teori: R`<p>I ett <b>träddiagram</b> multiplicerar du sannolikheterna längs en gren och <b>adderar</b> grenarna som leder till samma resultat.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Det regnar med sannolikheten $0{,}3$. Om det regnar kommer bussen sent med sannolikheten $0{,}4$, annars $0{,}1$.
$$P(\text{sen}) = 0{,}3 \cdot 0{,}4 + 0{,}7 \cdot 0{,}1 = 0{,}12 + 0{,}07 = 0{,}19$$</p></div>`,
            uppg: [
              function () {
                var pr = pick([0.2, 0.3, 0.4, 0.6]), a = pick([0.3, 0.4, 0.5, 0.6]), b = pick([0.1, 0.2]), s = H.round(pr * a + (1 - pr) * b, 6);
                return { q: R`Sannolikheten att Ella tar cykeln till skolan är $${num(pr)}$, annars tar hon bussen. Om hon cyklar är sannolikheten att hon kommer sent $${num(a)}$, och om hon tar bussen $${num(b)}$. Vad är sannolikheten att hon kommer sent?`, svar: [{ etikett: '$P =$', v: s }], format: 'Svara med ett decimaltal.', tips: 'Rita ett träddiagram. Det finns två grenar som slutar med "sent".', losning: steg([R`Cykel och sent: $${num(pr)} \cdot ${num(a)} = ${num(H.round(pr * a, 6))}$`, R`Buss och sent: $${num(H.round(1 - pr, 6))} \cdot ${num(b)} = ${num(H.round((1 - pr) * b, 6))}$`, R`Summa: $${num(s)}$`]) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
