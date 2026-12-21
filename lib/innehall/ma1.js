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
            teori: R`<p>En <b>potens</b> $a^n$ består av en <b>bas</b> $a$ och en <b>exponent</b> $n$. När exponenten är ett positivt heltal betyder den upprepad multiplikation: $2^3 = 2\cdot 2\cdot 2 = 8$. Potenslagarna gör att du kan förenkla uttryck med potenser och ge mening åt exponenter som är noll, negativa eller bråk.</p>
<h3>Potenslagarna</h3>
<p>För $a > 0$ gäller för alla exponenter $m$ och $n$:</p>
$$a^m \cdot a^n = a^{m+n} \qquad \frac{a^m}{a^n} = a^{m-n} \qquad (a^m)^n = a^{m\cdot n}$$
<p>Dessutom gäller $(ab)^n = a^n b^n$.</p>
<h3>Noll, negativa exponenter och bråkexponenter</h3>
<ul><li>$a^0 = 1$</li>
<li>$a^{-n} = \dfrac{1}{a^n}$. Till exempel $2^{-3} = \dfrac{1}{2^3} = \dfrac{1}{8}$.</li>
<li>$a^{1/n} = \sqrt[n]{a}$. Till exempel $27^{1/3} = \sqrt[3]{27} = 3$ och $25^{1/2} = \sqrt{25} = 5$.</li>
<li>$a^{m/n} = \left(\sqrt[n]{a}\right)^m$. Till exempel $8^{2/3} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4$.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Multiplikation:</b> $a^3\cdot a^2 = (a\cdot a\cdot a)\cdot(a\cdot a)$. Det är $5$ faktorer $a$, alltså $a^{3+2} = a^5$.</p><p><b>Division:</b> i $\dfrac{a^5}{a^2}$ kan två $a$ förkortas bort, så $3$ blir kvar: $a^{5-2} = a^3$.</p><p><b>Noll och negativa exponenter:</b> vi vill att divisionslagen ska fortsätta gälla. Då måste $a^0 = a^{2-2} = \dfrac{a^2}{a^2} = 1$, och $a^{-3} = a^{0-3} = \dfrac{a^0}{a^3} = \dfrac{1}{a^3}$.</p><p><b>Bråkexponenter:</b> enligt lagen $(a^m)^n = a^{mn}$ är $\left(a^{1/3}\right)^3 = a^1 = a$. Alltså är $a^{1/3}$ det tal som upphöjt till $3$ blir $a$, och det är just $\sqrt[3]{a}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $5^{-2}$ och $2^{-4}$ exakt.</p><p>$5^{-2} = \dfrac{1}{5^2} = \dfrac{1}{25}$</p><p>$2^{-4} = \dfrac{1}{2^4} = \dfrac{1}{16}$</p><p>Observera att svaren är positiva. En negativ exponent ger "ett genom", inte ett negativt tal.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $4^{3/2}$ och $27^{2/3}$ exakt.</p><p>$4^{3/2} = \left(4^{1/2}\right)^3 = \left(\sqrt{4}\right)^3 = 2^3 = 8$</p><p>$27^{2/3} = \left(27^{1/3}\right)^2 = \left(\sqrt[3]{27}\right)^2 = 3^2 = 9$</p><p>Tips: ta roten först, så blir talen små.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Förenkla $\dfrac{x^{5}\cdot x^{-3}}{x^{-4}}$.</p><p>Täljaren: $x^5\cdot x^{-3} = x^{5 + (-3)} = x^2$</p><p>Division: $\dfrac{x^2}{x^{-4}} = x^{2 - (-4)} = x^{2 + 4} = x^6$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att $2^{-3} = -8$. Rätt är $2^{-3} = \frac18$.</li>
<li>Att multiplicera exponenterna vid multiplikation: $a^3\cdot a^2$ är $a^5$, inte $a^6$.</li>
<li>Teckenfel när man subtraherar en negativ exponent: $2 - (-4) = 6$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 2), b, e, s, q, l;
                if (t === 0) { b = rnd(2, 5); e = rnd(1, b === 2 ? 4 : 2); s = 1 / Math.pow(b, e); q = R`$${b}^{-${e}}$`; l = [R`$${b}^{-${e}} = \frac{1}{${b}^{${e}}}$`, R`$= \frac{1}{${Math.pow(b, e)}}$`]; }
                else if (t === 1) { var r = rnd(2, 5), n = pick([2, 3]); b = Math.pow(r, n); s = r; q = R`$${b}^{1/${n}}$`; l = [R`$${b}^{1/${n}} = ${n === 2 ? '\\sqrt{' + b + '}' : '\\sqrt[3]{' + b + '}'}$`, R`$= ${r}$ eftersom $${r}^{${n}} = ${b}$`]; }
                else { var r2 = rnd(2, 3), n2 = pick([2, 3]), m = 5 - n2; b = Math.pow(r2, n2); s = Math.pow(r2, m); q = R`$${b}^{${m}/${n2}}$`; l = [R`$${b}^{${m}/${n2}} = \left(${b}^{1/${n2}}\right)^{${m}}$`, R`$${b}^{1/${n2}} = ${r2}$`, R`$${r2}^{${m}} = ${s}$`]; }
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
            teori: R`<p>Att lösa en ekvation betyder att hitta det värde på $x$ som gör vänster led lika med höger led. När ekvationen innehåller bråk eller parenteser blir det lättare om du först gör om den till en enklare ekvation, steg för steg.</p>
<h3>Ekvationer med bråk</h3>
<p>Multiplicera <b>båda leden</b> (alla termer!) med <b>minsta gemensamma nämnaren</b> (MGN). Då försvinner bråken.</p>
<h3>Ekvationer med parenteser</h3>
<ul><li>Multiplicera in i parenteserna: $a(x + b) = ax + ab$.</li>
<li>Står det minus framför en parentes byter alla termer i parentesen tecken: $-3(x + 4) = -3x - 12$.</li>
<li>Samla $x$-termerna på ena sidan och talen på den andra. Dela sist med talet framför $x$.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>En ekvation är som en våg i balans. Gör du samma sak med båda leden, till exempel multiplicerar båda med $12$, är vågen fortfarande i balans och lösningen är densamma. (Du får dock inte multiplicera med $0$.)</p><p>MGN fungerar eftersom varje nämnare går jämnt upp i den. I $\frac{x}{3}\cdot 12$ förkortas $3$ bort och kvar blir $4x$.</p><p>Minustecknet framför en parentes betyder "$-1$ gånger hela parentesen", och därför byter varje term tecken.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $\dfrac{x}{3} + \dfrac{x}{4} = 7$.</p><p>MGN är $12$. Multiplicera alla termer med $12$: $\dfrac{12x}{3} + \dfrac{12x}{4} = 84$</p><p>$4x + 3x = 84$</p><p>$7x = 84$, så $x = 12$.</p><p>Kontroll: $\frac{12}{3} + \frac{12}{4} = 4 + 3 = 7$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $\dfrac{x}{2} + \dfrac{x}{5} = -14$.</p><p>MGN är $10$: $5x + 2x = -140$</p><p>$7x = -140$, så $x = -20$.</p><p>Kontroll: $\frac{-20}{2} + \frac{-20}{5} = -10 + (-4) = -14$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $5(x - 2) - 3(x + 4) = 4$.</p><p>Multiplicera in. Minustecknet framför $3$ följer med: $5x - 10 - 3x - 12 = 4$</p><p>Förenkla: $2x - 22 = 4$</p><p>Addera $22$: $2x = 26$</p><p>Dela med $2$: $x = 13$</p><p>Kontroll: $5\cdot 11 - 3\cdot 17 = 55 - 51 = 4$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara multiplicera bråken med MGN och glömma högerledet.</li>
<li>Att skriva $-3(x + 4) = -3x + 12$. Rätt är $-3x - 12$.</li>
<li>Att hoppa över kontrollen. Sätt in svaret i den ursprungliga ekvationen.</li></ul>`,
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
            teori: R`<p>En <b>olikhet</b> säger att ett uttryck är större eller mindre än ett annat, till exempel $3x - 4 < 11$. Lösningen är inte ett enda tal utan <b>alla</b> tal som gör olikheten sann, till exempel $x < 5$.</p>
<h3>Tecknen</h3>
<ul><li>$<$ mindre än, $>$ större än</li>
<li>$\le$ mindre än eller lika med, $\ge$ större än eller lika med</li></ul>
<h3>Regler</h3>
<p>Olikheter löses nästan som ekvationer. Du får addera och subtrahera samma tal i båda leden, och multiplicera eller dividera båda leden med samma <b>positiva</b> tal.</p>
<div class="pl-box"><b>Fällan</b>Multiplicerar eller dividerar du med ett <b>negativt</b> tal måste olikhetstecknet vändas.</div>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Titta på en sann olikhet: $2 < 5$. Multiplicera båda leden med $-1$: vänster blir $-2$ och höger blir $-5$. Men $-2$ är <b>större</b> än $-5$, så nu gäller $-2 > -5$.</p><p>Att multiplicera med ett negativt tal speglar talen i nollan på tallinjen. Det som låg längst till höger hamnar längst till vänster, så ordningen vänds. Att addera eller subtrahera flyttar bara alla tal lika mycket, så där behåller tecknet sin riktning.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $3x - 4 < 11$.</p><p>Addera $4$: $3x < 15$</p><p>Dela med $3$ (positivt, tecknet behålls): $x < 5$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $-2x + 5 > 11$.</p><p>Subtrahera $5$: $-2x > 6$</p><p>Dela med $-2$ (negativt, tecknet vänds): $x < -3$</p><p>Kontroll med $x = -4$: $-2\cdot(-4) + 5 = 8 + 5 = 13$ och $13 > 11$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $-4x - 7 \le 9$.</p><p>Addera $7$: $-4x \le 16$</p><p>Dela med $-4$ (tecknet vänds): $x \ge -4$</p><p>Kontroll med $x = 0$: $-4\cdot 0 - 7 = -7$ och $-7 \le 9$. Stämmer. Med $x = -5$ fås $20 - 7 = 13$, som inte är $\le 9$, precis som det ska vara eftersom $-5 < -4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att vända tecknet när man delar med ett negativt tal.</li>
<li>Att vända tecknet när högerledet är negativt men man delar med ett positivt tal: $2x > -6$ ger $x > -3$, utan vändning.</li>
<li>Att vända tecknet när man adderar eller subtraherar.</li></ul>`,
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
            teori: R`<p>En <b>linjär funktion</b> skrivs $f(x) = kx + m$ och grafen är en rät linje. Linjära funktioner beskriver situationer där något ändras med <b>lika mycket</b> för varje steg, till exempel en kostnad som består av en fast avgift plus ett pris per enhet.</p>
<h3>k-värde och m-värde</h3>
<ul><li>$k = \dfrac{\Delta y}{\Delta x} = \dfrac{y_2 - y_1}{x_2 - x_1}$ är <b>lutningen</b>: hur mycket $y$ ändras när $x$ ökar med $1$.</li>
<li>$m$ är $y$-värdet där linjen skär $y$-axeln, alltså $f(0) = m$.</li></ul>
<div class="pl-lab" data-lab="linje"></div>
<p>För att bestämma linjen genom två punkter räknar du först ut $k$, och sätter sedan in en av punkterna i $y = kx + m$ för att få $m$.</p>
<h3>Parallella och vinkelräta linjer</h3>
<ul><li>Två linjer är <b>parallella</b> om de har samma lutning: $k_1 = k_2$.</li>
<li>Två linjer är <b>vinkelräta</b> om $k_1 \cdot k_2 = -1$, alltså $k_2 = -\dfrac{1}{k_1}$.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Parallella:</b> har linjerna samma lutning stiger de lika mycket för varje steg åt höger. Avståndet mellan dem ändras aldrig, så de möts aldrig (om de inte är samma linje).</p><p><b>Vinkelräta:</b> på en linje med lutningen $k$ kan man gå steget "$1$ åt höger, $k$ uppåt". Vrid den linjen ett kvarts varv ($90^\circ$) moturs. Då blir steget "$k$ åt vänster, $1$ uppåt", och lutningen blir $\dfrac{1}{-k} = -\dfrac{1}{k}$. Produkten av lutningarna blir $k \cdot \left(-\dfrac{1}{k}\right) = -1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm linjen genom $(-1, 4)$ och $(3, -4)$.</p><p>$k = \dfrac{-4 - 4}{3 - (-1)} = \dfrac{-8}{4} = -2$</p><p>Sätt in $(-1, 4)$: $4 = -2\cdot(-1) + m = 2 + m$, så $m = 2$.</p><p>Linjen: $y = -2x + 2$. Kontroll med $(3, -4)$: $-2\cdot 3 + 2 = -4$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Linjen $L$ är vinkelrät mot $y = 3x - 1$. Vad är lutningen för $L$?</p><p>$3\cdot k_2 = -1$, så $k_2 = -\dfrac{1}{3}$.</p><p>Hade $L$ varit parallell med $y = 3x - 1$ hade lutningen varit $3$. Vinkelrät mot $y = -4x + 2$ ger $k_2 = -\dfrac{1}{-4} = \dfrac14$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (modell)</span><p>En taxiresa på $12$ km kostar $245$ kr och en resa på $20$ km kostar $365$ kr. Priset är en startavgift plus ett fast pris per km. Ställ upp en modell.</p><p>$k = \dfrac{365 - 245}{20 - 12} = \dfrac{120}{8} = 15$ kr/km</p><p>Sätt in $(12, 245)$: $245 = 15\cdot 12 + m = 180 + m$, så $m = 65$ kr.</p><p>Modell: $K(x) = 15x + 65$, där $x$ är antal km. Här är $k = 15$ priset per km och $m = 65$ startavgiften.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att ta punkterna i olika ordning i täljaren och nämnaren.</li>
<li>Att tro att vinkelrät lutning bara är $-k$ eller bara $\frac1k$. Det ska vara båda: $-\frac{1}{k}$.</li>
<li>Teckenfel med negativa koordinater: $3 - (-1) = 4$.</li></ul>`,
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
            teori: R`<p>När något ändras med <b>samma procent</b> varje tidsenhet beskrivs det med en <b>exponentialfunktion</b>. Exempel är befolkningstillväxt, bakterier som förökar sig, pengar med ränta på ränta och en bils värdeminskning.</p>
$$f(x) = C \cdot a^x$$
<ul><li>$C$ är startvärdet, värdet när $x = 0$.</li>
<li>$a$ är <b>förändringsfaktorn</b>. $a > 1$ betyder ökning och $0 < a < 1$ betyder minskning.</li>
<li>$x$ är antalet tidsenheter, till exempel år.</li></ul>
<h3>Från procent till förändringsfaktor</h3>
<table><tr><th>Förändring</th><td>$+5\,\%$</td><td>$+12\,\%$</td><td>$-3\,\%$</td><td>$-15\,\%$</td></tr><tr><th>Faktor $a$</th><td>$1{,}05$</td><td>$1{,}12$</td><td>$0{,}97$</td><td>$0{,}85$</td></tr></table>
<p>Ökning med $p\,\%$ ger $a = 1 + \frac{p}{100}$ och minskning med $p\,\%$ ger $a = 1 - \frac{p}{100}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Ökar något med $5\,\%$ är det nya värdet $100\,\% + 5\,\% = 105\,\%$ av det gamla, alltså gamla värdet gånger $1{,}05$. Efter $x$ år har du multiplicerat med $1{,}05$ hela $x$ gånger, och det är $1{,}05^x$.</p><p>När $x = 0$ är $a^0 = 1$, så $f(0) = C\cdot 1 = C$. Därför är $C$ startvärdet.</p><p>Jämför med en linjär funktion: den ändras med lika <b>mycket</b> (samma antal) varje steg, medan exponentialfunktionen ändras med lika många <b>procent</b> (samma faktor) varje steg.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En population är $2000$ och ökar med $5\,\%$ per år. Hur stor är den efter $6$ år?</p><p>$a = 1{,}05$ och $f(x) = 2000\cdot 1{,}05^x$.</p><p>$f(6) = 2000\cdot 1{,}05^6 \approx 2680{,}19 \approx 2680$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En bil köps för $250\,000$ kr och tappar $15\,\%$ i värde per år. Vad är den värd efter $4$ år?</p><p>Minskning med $15\,\%$: $a = 1 - 0{,}15 = 0{,}85$.</p><p>$V(x) = 250\,000\cdot 0{,}85^x$</p><p>$V(4) = 250\,000\cdot 0{,}85^4 \approx 130\,501{,}56 \approx 130\,502$ kr</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$f(x) = C\cdot a^x$ har $f(0) = 300$ och $f(3) = 2400$. Bestäm $a$.</p><p>$f(0) = C\cdot a^0 = C$, så $C = 300$.</p><p>$300\cdot a^3 = 2400$, dela med $300$: $a^3 = 8$.</p><p>Vilket tal upphöjt till $3$ blir $8$? $a = 2$, eftersom $2^3 = 8$.</p><p>På samma sätt: $f(0) = 800$ och $f(2) = 200$ ger $a^2 = \frac{200}{800} = 0{,}25$, alltså $a = 0{,}5$ (förändringsfaktorn är alltid positiv).</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda $0{,}15$ som faktor vid en minskning med $15\,\%$. Rätt faktor är $0{,}85$.</li>
<li>Att räkna $C\cdot a\cdot x$ i stället för $C\cdot a^x$.</li>
<li>Att skriva $1{,}5$ för en ökning med $5\,\%$. Rätt är $1{,}05$.</li></ul>`,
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
            teori: R`<p>Alla tal går inte alltid att sätta in i en funktion, och en funktion kan inte alltid anta alla värden. Därför pratar man om definitionsmängd och värdemängd.</p>
<ul><li><b>Definitionsmängden</b> $D_f$ är alla $x$-värden man får sätta in i funktionen.</li>
<li><b>Värdemängden</b> $V_f$ är alla $y$-värden funktionen kan anta.</li></ul>
<h3>Varifrån kommer begränsningarna?</h3>
<ul><li><b>Matematiken:</b> man kan inte dela med noll, och man kan inte ta kvadratroten ur ett negativt tal (inom de reella talen).</li>
<li><b>Verkligheten:</b> i en modell kan till exempel tid, längd eller antal inte vara negativa, och en tank kan inte innehålla mindre än $0$ liter.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Division med noll:</b> $\frac{6}{2} = 3$ eftersom $3\cdot 2 = 6$. Om $\frac{6}{0}$ vore ett tal skulle det tal gånger $0$ bli $6$. Men allt gånger $0$ blir $0$, så något sådant tal finns inte.</p><p><b>Kvadratrot:</b> $\sqrt{a}$ är det icke-negativa tal som i kvadrat blir $a$. Ett reellt tal i kvadrat är aldrig negativt, så $\sqrt{-4}$ saknas bland de reella talen. Däremot är $\sqrt{0} = 0$ tillåtet, och därför blir det $\ge$ och inte $>$.</p><p><b>Kvadrater:</b> $x^2 \ge 0$ för alla $x$, och det minsta värdet $0$ fås när $x = 0$. Det är nyckeln till värdemängden för funktioner som $x^2 + 1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm definitionsmängd och värdemängd för $f(x) = \sqrt{x - 2}$.</p><p>Under rottecknet får det inte vara negativt: $x - 2 \ge 0$, alltså $D_f$: $x \ge 2$.</p><p>En kvadratrot är aldrig negativ, och $f(2) = 0$. Alltså $V_f$: $y \ge 0$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>a) Bestäm definitionsmängden för $g(x) = \dfrac{3}{x + 1}$.</p><p>Nämnaren får inte vara noll: $x + 1 \ne 0$, alltså $x \ne -1$. $D_g$: alla reella tal utom $x = -1$.</p><p>b) Bestäm värdemängden för $h(x) = x^2 - 3$.</p><p>$x^2 \ge 0$, så $x^2 - 3 \ge 0 - 3 = -3$. Minsta värdet $-3$ fås när $x = 0$. $V_h$: $y \ge -3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (modell)</span><p>En tank med $60$ liter vatten töms med $4$ liter per minut. Volymen är $V(t) = 60 - 4t$. Bestäm en rimlig definitionsmängd och värdemängd.</p><p>Tiden kan inte vara negativ: $t \ge 0$.</p><p>Tanken är tom när $60 - 4t = 0$, alltså $4t = 60$ och $t = 15$.</p><p>Definitionsmängd: $0 \le t \le 15$. Värdemängd: $0 \le V \le 60$ (liter).</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva $x > -3$ för $\sqrt{x + 3}$. Även $x = -3$ fungerar, eftersom $\sqrt{0} = 0$.</li>
<li>Teckenfel med nämnaren: för $\frac{5}{x - 4}$ är det $x = 4$ som är förbjudet, inte $x = -4$.</li>
<li>Att glömma verklighetens begränsningar i en modell.</li></ul>`,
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
            teori: R`<p>Ofta ändras ett värde flera gånger i rad, till exempel ett pris som först höjs och sedan sänks, eller ett sparande som växer varje år. Då ska du <b>multiplicera förändringsfaktorerna</b>. Den totala förändringsfaktorn visar hur mycket värdet har ändrats sammanlagt.</p>
<h3>Metod</h3>
<ol><li>Skriv varje förändring som en förändringsfaktor: $+20\,\%$ ger $1{,}20$ och $-20\,\%$ ger $0{,}80$.</li>
<li>Multiplicera faktorerna. Samma förändring $n$ gånger ger faktorn upphöjt till $n$, till exempel $1{,}04^5$.</li>
<li>Gör om den totala faktorn till procent: $\text{total faktor} - 1$, sedan gånger $100$. Positivt svar betyder ökning, negativt betyder minskning.</li></ol>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Varje ny procentuell förändring räknas på det <b>nya</b> värdet, inte på startvärdet. Ett pris på $500$ kr som höjs med $20\,\%$ blir $500\cdot 1{,}20 = 600$ kr. Sänks det sedan med $20\,\%$ räknas sänkningen på $600$ kr: $600\cdot 0{,}80 = 480$ kr. Totalt har du räknat $500\cdot 1{,}20\cdot 0{,}80$.</p><p>Eftersom $480 / 500 = 0{,}96$ har priset minskat med $4\,\%$, fast höjningen och sänkningen var lika många procent. Ordningen spelar ingen roll, eftersom $1{,}20\cdot 0{,}80 = 0{,}80\cdot 1{,}20$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Ett pris höjs med $20\,\%$ och sänks sedan med $20\,\%$. Hur mycket har det ändrats totalt?</p><p>Faktorer: $1{,}20$ och $0{,}80$.</p><p>Total faktor: $1{,}20\cdot 0{,}80 = 0{,}96$</p><p>$0{,}96 - 1 = -0{,}04$, alltså en minskning med $4\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Ett pris höjs med $25\,\%$ och sänks sedan med $40\,\%$. Hur mycket har det ändrats totalt?</p><p>Faktorer: $1{,}25$ och $0{,}60$.</p><p>Total faktor: $1{,}25\cdot 0{,}60 = 0{,}75$</p><p>$0{,}75 - 1 = -0{,}25$, alltså en minskning med $25\,\%$ (inte $15\,\%$).</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Ett värde ökar med $4\,\%$ per år i $5$ år. Hur många procent har det ökat totalt? Avrunda till en decimal.</p><p>Total faktor: $1{,}04^5 \approx 1{,}2167$</p><p>$1{,}2167 - 1 = 0{,}2167$, alltså en ökning med ungefär $21{,}7\,\%$.</p><p>Det är mer än $5\cdot 4\,\% = 20\,\%$, eftersom varje års ökning räknas på ett större värde.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera procentsatserna: $+20\,\%$ och $-20\,\%$ blir inte $0\,\%$.</li>
<li>Att räkna $4\,\%$ i $5$ år som $20\,\%$.</li>
<li>Att glömma att dra bort $1$ från den totala faktorn innan man gör om till procent.</li></ul>`,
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
            teori: R`<p>Med <b>trigonometri</b> kan du räkna ut sidor och vinklar i en rätvinklig triangel när du bara känner till en sida och en vinkel, eller två sidor. Det används till exempel för att beräkna höjden på ett träd eller lutningen på en ramp.</p>
<h3>Namn på sidorna</h3>
<p>Utgå alltid från den vinkel $v$ du räknar med (inte den räta vinkeln). <b>Hypotenusan</b> är den längsta sidan, mitt emot den räta vinkeln. <b>Motstående katet</b> ligger mitt emot $v$. <b>Närliggande katet</b> är den katet som ligger intill $v$.</p>
<h3>Definitionerna</h3>
$$\sin v = \frac{\text{motstående katet}}{\text{hypotenusa}} \qquad \cos v = \frac{\text{närliggande katet}}{\text{hypotenusa}} \qquad \tan v = \frac{\text{motstående katet}}{\text{närliggande katet}}$$
<ul><li>Söker du en <b>sida</b>: ställ upp rätt samband och multiplicera upp, till exempel $x = 10\sin 30^\circ$.</li>
<li>Söker du en <b>vinkel</b>: använd $\sin^{-1}$, $\cos^{-1}$ eller $\tan^{-1}$ på räknaren. Ställ räknaren i grader (DEG).</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Alla rätvinkliga trianglar som har samma vinkel $v$ har också samma tredje vinkel ($90^\circ - v$). De är därför <b>likformiga</b>: den ena är bara en förstoring av den andra. Vid en förstoring multipliceras alla sidor med samma skalfaktor, så <b>kvoten</b> mellan två sidor ändras inte.</p><p>Kvoterna beror alltså bara på vinkeln $v$, inte på hur stor triangeln är. Därför kan man ge dem namn (sinus, cosinus, tangens) och räknaren kan ge värdet för varje vinkel.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Hypotenusan är $10$ cm och $v = 30^\circ$. Hur lång är kateten mitt emot $v$?</p><p>Motstående katet och hypotenusa: sinus. $\sin 30^\circ = \dfrac{x}{10}$</p><p>$x = 10\sin 30^\circ = 10\cdot 0{,}5 = 5$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Hypotenusan är $12$ cm och $v = 40^\circ$. Hur lång är kateten som ligger intill $v$? Svara med en decimal.</p><p>Närliggande katet och hypotenusa: cosinus. $\cos 40^\circ = \dfrac{x}{12}$</p><p>$x = 12\cos 40^\circ \approx 12\cdot 0{,}766 \approx 9{,}2$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Kateten intill $v = 35^\circ$ är $8$ cm. Hur lång är kateten mitt emot $v$? Svara med en decimal.</p><p>Två kateter: tangens. $\tan 35^\circ = \dfrac{x}{8}$</p><p>$x = 8\tan 35^\circ \approx 8\cdot 0{,}700 \approx 5{,}6$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 4</span><p>Kateterna är $5$ cm och $7$ cm. Hur stor är vinkeln $v$ mitt emot kateten $5$ cm? Svara med en decimal.</p><p>Motstående katet $5$, närliggande katet $7$: $\tan v = \dfrac{5}{7}$</p><p>$v = \tan^{-1}\left(\dfrac{5}{7}\right) \approx 35{,}5^\circ$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att blanda ihop motstående och närliggande katet. Utgå alltid från vinkeln $v$.</li>
<li>Att ha räknaren inställd på radianer (RAD) i stället för grader (DEG).</li>
<li>Att dela i stället för att multiplicera: ur $\sin 30^\circ = \frac{x}{10}$ får du $x = 10\sin 30^\circ$.</li></ul>`,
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
            teori: R`<p>En <b>vektor</b> är en storhet som har både <b>riktning</b> och <b>längd</b>, till exempel en förflyttning, en hastighet eller en kraft. Man ritar den som en pil. Två pilar med samma längd och riktning är samma vektor, var de än är placerade.</p>
<h3>Koordinatform</h3>
<p>En vektor kan skrivas $\vec u = (u_x, u_y)$. Det betyder: gå $u_x$ steg i $x$-led och $u_y$ steg i $y$-led. Till exempel är $(3, -1)$ "tre steg åt höger och ett steg nedåt".</p>
<h3>Räkneregler</h3>
<ul><li>Addition: $(a, b) + (c, d) = (a + c,\ b + d)$</li>
<li>Multiplikation med tal: $k(a, b) = (ka,\ kb)$. Med $k < 0$ vänds riktningen.</li>
<li>Längd (belopp): $|\vec u| = \sqrt{u_x^2 + u_y^2}$</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Addition:</b> $\vec u + \vec v$ betyder att du först går enligt $\vec u$ och sedan enligt $\vec v$ (pilarna läggs efter varandra). Stegen i $x$-led läggs ihop och stegen i $y$-led läggs ihop var för sig.</p><p><b>Multiplikation:</b> $2\vec u$ är samma förflyttning två gånger, så både $x$-steget och $y$-steget fördubblas.</p><p><b>Längd:</b> pilen är hypotenusan i en rätvinklig triangel med kateterna $|u_x|$ och $|u_y|$. Pythagoras sats ger $|\vec u|^2 = u_x^2 + u_y^2$. Kvadraten gör att tecknet inte spelar någon roll.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$\vec u = (3, -1)$ och $\vec v = (1, 4)$. Beräkna $2\vec u + \vec v$.</p><p>$2\vec u = (2\cdot 3,\ 2\cdot(-1)) = (6, -2)$</p><p>$2\vec u + \vec v = (6 + 1,\ -2 + 4) = (7, 2)$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$\vec u = (-2, 5)$ och $\vec v = (4, -3)$. Beräkna $-3\vec u + \vec v$.</p><p>$-3\vec u = (-3\cdot(-2),\ -3\cdot 5) = (6, -15)$</p><p>$-3\vec u + \vec v = (6 + 4,\ -15 + (-3)) = (10, -18)$</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna längden av $\vec u = (-6, 8)$.</p><p>$|\vec u| = \sqrt{(-6)^2 + 8^2} = \sqrt{36 + 64} = \sqrt{100} = 10$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva $(-6)^2 = -36$. En kvadrat är aldrig negativ: $(-6)^2 = 36$.</li>
<li>Teckenfel när man multiplicerar med ett negativt tal: $-3\cdot(-2) = 6$.</li>
<li>Att tro att längden är $u_x + u_y$. Längden kräver Pythagoras sats.</li></ul>`,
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
            teori: R`<p>Komplementhändelsen till en händelse $A$ är att $A$ <b>inte</b> inträffar. Antingen inträffar $A$ eller så gör den det inte, så sannolikheterna tillsammans blir $1$:</p>
$$P(\text{inte } A) = 1 - P(A)$$
<p>Det används mest för frågor om <b>"minst en"</b>. "Minst en sexa" kan hända på väldigt många sätt (en sexa, två sexor, ...), men motsatsen "ingen sexa alls" kan bara hända på ett sätt. Därför räknar man</p>
$$P(\text{minst en}) = 1 - P(\text{ingen})$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Alla utfall i ett försök har tillsammans sannolikheten $1$. Händelsen $A$ och "inte $A$" delar upp alla utfall i två delar som inte överlappar: varje utfall hör till exakt en av dem. Därför är $P(A) + P(\text{inte } A) = 1$.</p><p>Motsatsen till "minst en" är "ingen". För att ingen sexa ska komma måste <b>varje</b> kast bli något annat än sexa, sannolikheten $\frac56$ per kast. Kasten är oberoende, så sannolikheterna multipliceras: $\left(\frac56\right)^n$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Du slår en tärning två gånger. Vad är sannolikheten för minst en sexa?</p><p>$P(\text{ingen sexa}) = \dfrac56\cdot\dfrac56 = \dfrac{25}{36}$</p><p>$P(\text{minst en sexa}) = 1 - \dfrac{25}{36} = \dfrac{11}{36} \approx 0{,}306$</p><p>Kontroll: av de $36$ möjliga utfallen innehåller $11$ minst en sexa ($6$ där första är sexa och $5$ till där bara andra är sexa).</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Du slår en tärning tre gånger. Vad är sannolikheten för minst en sexa?</p><p>$P(\text{ingen sexa}) = \left(\dfrac56\right)^3 = \dfrac{125}{216}$</p><p>$P(\text{minst en}) = 1 - \dfrac{125}{216} = \dfrac{91}{216} \approx 0{,}421$</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En lampa går sönder under ett år med sannolikheten $0{,}2$. Du har $3$ lampor som går sönder oberoende av varandra. Vad är sannolikheten att minst en går sönder?</p><p>En lampa håller: $1 - 0{,}2 = 0{,}8$</p><p>Alla tre håller: $0{,}8^3 = 0{,}512$</p><p>Minst en går sönder: $1 - 0{,}512 = 0{,}488$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera: tre kast ger inte $\frac16 + \frac16 + \frac16 = \frac12$. Med sex kast skulle det bli $1$, alltså helt säkert, och det stämmer inte.</li>
<li>Att glömma att ta $1$ minus på slutet och svara med sannolikheten för "ingen".</li>
<li>Att använda sannolikheten att lampan går sönder ($0{,}2$) i stället för att den håller ($0{,}8$) när man räknar "ingen".</li></ul>`,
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
            teori: R`<p>När ett försök sker i flera steg kan man rita ett <b>träddiagram</b>. Varje gren får en sannolikhet, och varje väg genom trädet är ett möjligt utfall.</p>
<h3>Reglerna</h3>
<ul><li><b>Multiplicera</b> sannolikheterna längs en gren (väg) för att få sannolikheten för just den vägen.</li>
<li><b>Addera</b> sannolikheterna för alla vägar som leder till det resultat du söker.</li>
<li>Grenarna som utgår från samma punkt ska tillsammans ha sannolikheten $1$.</li></ul>
<h3>Beroende och oberoende</h3>
<p>Två händelser är <b>oberoende</b> om sannolikheten för den andra är densamma oavsett hur det gick i det första steget, till exempel två tärningskast. De är <b>beroende</b> om sannolikheten i andra steget påverkas av första steget, till exempel att komma sent beror på om man cyklar eller åker buss, eller dragning utan återläggning.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Multiplikation:</b> om det regnar $30\,\%$ av dagarna och bussen är sen $40\,\%$ av regndagarna, så är den sen och det regnar på $40\,\%$ av $30\,\%$ av dagarna. "Av" betyder gånger: $0{,}4\cdot 0{,}3 = 0{,}12$.</p><p><b>Addition:</b> olika vägar i trädet kan inte hända samtidigt (det kan inte både regna och inte regna samma dag). Därför kan deras sannolikheter läggas ihop.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Det regnar med sannolikheten $0{,}3$. Om det regnar kommer bussen sent med sannolikheten $0{,}4$, annars $0{,}1$. Vad är sannolikheten att bussen kommer sent?</p><p>Regn och sen: $0{,}3\cdot 0{,}4 = 0{,}12$</p><p>Inte regn och sen: $0{,}7\cdot 0{,}1 = 0{,}07$</p>$$P(\text{sen}) = 0{,}12 + 0{,}07 = 0{,}19$$</div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Sannolikheten att Ella cyklar till skolan är $0{,}4$, annars tar hon bussen. Om hon cyklar kommer hon sent med sannolikheten $0{,}3$, om hon tar bussen $0{,}1$. Vad är sannolikheten att hon kommer sent?</p><p>Buss: $1 - 0{,}4 = 0{,}6$</p><p>Cykel och sent: $0{,}4\cdot 0{,}3 = 0{,}12$</p><p>Buss och sent: $0{,}6\cdot 0{,}1 = 0{,}06$</p><p>$P(\text{sent}) = 0{,}12 + 0{,}06 = 0{,}18$</p><p>Kontroll: alla fyra vägar är $0{,}12 + 0{,}28 + 0{,}06 + 0{,}54 = 1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En påse har $4$ röda och $6$ blå kulor. Du drar två utan återläggning. Vad är sannolikheten att kulorna har samma färg?</p><p>Röd, röd: $\dfrac{4}{10}\cdot\dfrac{3}{9} = \dfrac{12}{90}$</p><p>Blå, blå: $\dfrac{6}{10}\cdot\dfrac{5}{9} = \dfrac{30}{90}$</p><p>$P(\text{samma färg}) = \dfrac{12}{90} + \dfrac{30}{90} = \dfrac{42}{90} = \dfrac{7}{15} \approx 0{,}47$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara räkna med en av grenarna som leder till resultatet.</li>
<li>Att addera längs en gren i stället för att multiplicera.</li>
<li>Att glömma att räkna ut sannolikheten för den andra grenen, till exempel $1 - 0{,}4 = 0{,}6$.</li></ul>`,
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
