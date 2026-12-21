(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); } // koefficient framför variabel
  var DEG = Math.PI / 180;
  function evalPoly(cs, x) { return cs.reduce(function (acc, c) { return acc * x + c; }, 0); }
  function derivPoly(cs) { var n = cs.length - 1; return cs.slice(0, n).map(function (c, i) { return c * (n - i); }); }

  Plugga.kurs({
    id: 'ma3', kort: 'Ma 3', namn: 'Matte 3', grupp: 'gy',
    beskr: 'Rationella uttryck, gränsvärden, derivator, extrempunkter, integraler och trigonometri.',
    omraden: [
      {
        id: 'algebra', namn: 'Algebra', beskr: 'Rationella uttryck, absolutbelopp och gränsvärden.',
        moment: [
          {
            id: 'rationella-uttryck', namn: 'Rationella uttryck', kort: 'Faktorisera och förkorta.', sok: 'förkorta rationellt uttryck faktorisera',
            teori: R`<p>Ett <b>rationellt uttryck</b> är ett bråk med polynom i täljare och nämnare, till exempel $\dfrac{x^2 - 9}{2x + 6}$. Precis som vanliga bråk kan de ofta förkortas, och det gör senare beräkningar (till exempel gränsvärden och derivator) mycket enklare.</p>
<h3>Så förkortar du</h3>
<ol><li><b>Faktorisera</b> täljare och nämnare så långt det går: bryt ut gemensamma faktorer och använd kvadrerings- och konjugatreglerna.</li>
<li>Stryk faktorer som finns i både täljare och nämnare.</li>
<li>Ange vilka $x$ som inte är tillåtna, det vill säga där den ursprungliga nämnaren är noll.</li></ol>
<p>Du får bara stryka gemensamma <b>faktorer</b>, aldrig termer.</p>
<div class="pl-why"><span class="lbl">Varför bara faktorer?</span><p>Att förkorta betyder att dela täljare och nämnare med samma tal, och det är samma sak som att stryka en faktor $\frac{a}{a} = 1$. Med en faktor gäller till exempel $\frac{2 \cdot 5}{2 \cdot 7} = \frac{5}{7}$. Med termer går det inte: $\frac{2 + 5}{2 + 7} = \frac{7}{9}$, men om man strök tvåorna skulle man få $\frac{5}{7}$, vilket är fel.</p><p>Uttrycket är inte definierat där nämnaren är noll. Efter förkortningen kan den faktorn ha försvunnit, men villkoret gäller fortfarande för det ursprungliga uttrycket.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Förenkla $\dfrac{x^2 - 9}{2x + 6}$ och beräkna värdet för $x = 5$.</p>$$\frac{x^2 - 9}{2x + 6} = \frac{(x + 3)(x - 3)}{2(x + 3)} = \frac{x - 3}{2}, \quad x \ne -3$$<p>För $x = 5$: $\frac{5 - 3}{2} = 1$. Kontroll i ursprungsuttrycket: $\frac{25 - 9}{10 + 6} = \frac{16}{16} = 1$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Förenkla $\dfrac{x^2 - 16}{3x + 12}$ och beräkna värdet för $x = 2$.</p><p>Konjugatregeln i täljaren och bryt ut $3$ i nämnaren:</p>$$\frac{(x + 4)(x - 4)}{3(x + 4)} = \frac{x - 4}{3}, \quad x \ne -4$$<p>För $x = 2$: $\frac{2 - 4}{3} = -\frac{2}{3}$. Kontroll: $\frac{4 - 16}{6 + 12} = \frac{-12}{18} = -\frac{2}{3}$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Förenkla $\dfrac{x^2 - 6x + 9}{x^2 - 9}$.</p><p>Andra kvadreringsregeln i täljaren och konjugatregeln i nämnaren:</p>$$\frac{(x - 3)^2}{(x + 3)(x - 3)} = \frac{x - 3}{x + 3}, \quad x \ne \pm 3$$</div>
<h3>Vanliga misstag</h3>
<ul><li>Att stryka termer, till exempel att "förkorta bort" $x^2$ i $\frac{x^2 - 9}{x^2 + 3}$.</li>
<li>Att missa att $3 - x = -(x - 3)$. Därför är $\frac{3 - x}{x - 3} = -1$, inte $1$.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(1, 8), k = rnd(2, 5), x0 = nz(-5, 8); while (x0 === -a) x0 = nz(-5, 8);
                // (x^2 - a^2) / (k(x + a)) = (x - a)/k
                var v = (x0 - a) / k;
                return { q: R`Förenkla $\dfrac{x^2 - ${a * a}}{${k}x + ${k * a}}$ och beräkna sedan uttryckets värde för $x = ${x0}$.`, svar: [{ v: v }], format: 'Svara exakt, t.ex. 3/2.', tips: 'Konjugatregeln i täljaren och bryt ut i nämnaren.', losning: steg([R`Täljaren: $x^2 - ${a * a} = (x + ${a})(x - ${a})$`, R`Nämnaren: $${k}x + ${k * a} = ${k}(x + ${a})$`, R`Förkorta: $\frac{x - ${a}}{${k}}$`, R`För $x = ${x0}$: $\frac{${x0} - ${a}}{${k}} = ${frac(x0 - a, k)}$`]) };
              }
            ]
          },
          {
            id: 'absolutbelopp', namn: 'Absolutbelopp', kort: 'Avståndet till noll.', sok: 'belopp absolutbelopp',
            teori: R`<p><b>Absolutbeloppet</b> $|a|$ av ett tal är talets avstånd till $0$ på tallinjen. Ett avstånd är aldrig negativt, så $|5| = 5$ och $|-5| = 5$. Absolutbelopp används när bara storleken spelar roll, till exempel för avstånd och fel i mätningar.</p>
<h3>Definition</h3>
$$|a| = \begin{cases} a & \text{om } a \ge 0 \\ -a & \text{om } a < 0 \end{cases}$$
<p>Om $a$ är negativt är $-a$ positivt, till exempel $|-5| = -(-5) = 5$.</p>
<h3>Avstånd mellan två tal</h3>
<p>$|x - a|$ är avståndet mellan $x$ och $a$ på tallinjen. Ekvationen $|x - a| = b$ med $b > 0$ har därför två lösningar: talet $b$ steg till höger om $a$ och talet $b$ steg till vänster.</p>
$$|x - a| = b \iff x - a = b \;\text{ eller }\; x - a = -b \iff x = a + b \;\text{ eller }\; x = a - b$$
<div class="pl-why"><span class="lbl">Varför är $|x - a|$ ett avstånd?</span><p>Avståndet mellan två tal på tallinjen är det största minus det minsta. Är $x \ge a$ blir det $x - a$, och är $x < a$ blir det $a - x = -(x - a)$. Det är precis definitionen av $|x - a|$. Till exempel är avståndet mellan $7$ och $2$ lika med $|7 - 2| = 5$, och mellan $-3$ och $2$ lika med $|-3 - 2| = |-5| = 5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $|x - 2| = 5$.</p><p>$x$ ligger $5$ steg från $2$: $x - 2 = 5$ eller $x - 2 = -5$, alltså $x = 7$ eller $x = -3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $|x + 4| = 3$.</p><p>Skriv om: $x + 4 = x - (-4)$, så $x$ ligger $3$ steg från $-4$.</p><p>$x + 4 = 3$ ger $x = -1$, och $x + 4 = -3$ ger $x = -7$.</p><p>Kontroll: $|-1 + 4| = 3$ ✓ och $|-7 + 4| = |-3| = 3$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Lös $|2x - 1| = 7$. Antingen $2x - 1 = 7$, som ger $x = 4$, eller $2x - 1 = -7$, som ger $x = -3$.</p><p>b) Ekvationen $|x - 3| = -2$ saknar lösning, eftersom ett absolutbelopp aldrig är negativt.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara ta med den positiva lösningen.</li>
<li>Teckenfel vid $|x + 4|$: talet man mäter avståndet till är $-4$, inte $4$.</li></ul>`,
            uppg: [
              function () {
                var a = nz(-6, 6), b = rnd(1, 8);
                return { q: R`Lös ekvationen $|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| = ${b}$.`, svar: [{ etikett: '$x_1 =$', v: a + b }, { etikett: '$x_2 =$', v: a - b }], oordnad: true, format: 'Fyll i båda lösningarna.', tips: R`Vilka tal ligger $${b}$ steg från $${a}$?`, losning: steg([R`$x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = ${b}$ eller $x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = -${b}$`, R`$x = ${a + b}$ eller $x = ${a - b}$`]) };
              }
            ]
          },
          {
            id: 'gransvarden', namn: 'Gränsvärden', kort: 'Vad närmar sig uttrycket?', sok: 'gränsvärde lim',
            teori: R`<p>Ett <b>gränsvärde</b> beskriver vad ett uttryck närmar sig, även när man inte kan sätta in värdet direkt. Gränsvärden är grunden för derivatan, som du snart möter.</p>
$$\lim_{x \to a} f(x)$$
<p>betyder det värde som $f(x)$ närmar sig när $x$ närmar sig $a$ (men aldrig blir lika med $a$).</p>
<h3>Metoder</h3>
<ul><li>Prova först att <b>sätta in</b> $x = a$. Blir det ett vanligt tal är det gränsvärdet.</li>
<li>Ger insättning $\frac{0}{0}$: <b>faktorisera och förkorta</b>, och sätt sedan in.</li>
<li>När $x \to \infty$: dela täljare och nämnare med den högsta potensen av $x$, och använd att $\frac{k}{x} \to 0$.</li></ul>
<div class="pl-why"><span class="lbl">Varför får man förkorta?</span><p>Vid gränsvärdet $x \to 3$ är $x$ nära $3$ men aldrig lika med $3$. Då är $x - 3 \ne 0$, och man får dela bort faktorn. Uttrycket $\frac{x^2 - 9}{x - 3}$ är alltså exakt lika med $x + 3$ för alla $x \ne 3$, och därför närmar det sig $6$. En tabell bekräftar det: $x = 2{,}9$ ger $5{,}9$ och $x = 3{,}01$ ger $6{,}01$.</p><p>När $x \to \infty$ blir $\frac{1}{x}$ hur litet som helst: $\frac{1}{1000} = 0{,}001$, $\frac{1}{1\,000\,000} = 0{,}000001$ och så vidare. Därför går $\frac{k}{x} \to 0$ för varje konstant $k$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$\displaystyle\lim_{x \to 2} (3x + 1)$. Insättning går bra: $3 \cdot 2 + 1 = 7$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\displaystyle\lim_{x \to -4} \frac{x^2 - 16}{x + 4}$.</p><p>Insättning ger $\frac{0}{0}$. Faktorisera täljaren med konjugatregeln:</p>$$\lim_{x \to -4} \frac{(x + 4)(x - 4)}{x + 4} = \lim_{x \to -4} (x - 4) = -4 - 4 = -8$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\displaystyle\lim_{x \to \infty} \frac{6x - 5}{2x + 3}$.</p><p>Dela täljare och nämnare med $x$:</p>$$\frac{6 - \frac{5}{x}}{2 + \frac{3}{x}}$$<p>När $x \to \infty$ går $\frac{5}{x} \to 0$ och $\frac{3}{x} \to 0$, så gränsvärdet är $\frac{6}{2} = 3$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att $\frac{0}{0}$ är svaret, eller att det är $0$ eller $1$. Det betyder bara att du måste förenkla först.</li>
<li>Att stryka termer i stället för faktorer.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1);
                if (t === 0) { var a = nz(-6, 6), s = 2 * a; return { q: R`Beräkna $\displaystyle\lim_{x \to ${a}} \frac{x^2 - ${a * a}}{x ${a < 0 ? '+' : '-'} ${Math.abs(a)}}$.`, svar: [{ v: s }], format: HELTAL, tips: 'Faktorisera täljaren med konjugatregeln.', losning: steg([R`$\frac{x^2 - ${a * a}}{x ${a < 0 ? '+' : '-'} ${Math.abs(a)}} = \frac{(x ${a < 0 ? '-' : '+'} ${Math.abs(a)})(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})}{x ${a < 0 ? '+' : '-'} ${Math.abs(a)}} = x ${a < 0 ? '-' : '+'} ${Math.abs(a)}$`, R`Sätt in $x = ${a}$: $${a} ${a < 0 ? '-' : '+'} ${Math.abs(a)} = ${s}$`]) }; }
                var p = rnd(1, 9), q = rnd(1, 9), r = nz(-9, 9), u = nz(-9, 9);
                return { q: R`Beräkna $\displaystyle\lim_{x \to \infty} \frac{${ek(p)}x ${r < 0 ? '-' : '+'} ${Math.abs(r)}}{${ek(q)}x ${u < 0 ? '-' : '+'} ${Math.abs(u)}}$.`, svar: [{ v: p / q }], format: 'Svara exakt, t.ex. 3/4.', tips: 'Dela täljare och nämnare med x.', losning: steg([R`Dela med $x$: $\frac{${p} ${r < 0 ? '-' : '+'} \frac{${Math.abs(r)}}{x}}{${q} ${u < 0 ? '-' : '+'} \frac{${Math.abs(u)}}{x}}$`, R`När $x \to \infty$ går $\frac{${Math.abs(r)}}{x}$ och $\frac{${Math.abs(u)}}{x}$ mot $0$.`, R`Gränsvärdet är $\frac{${p}}{${q}}${H.gcd(p, q) > 1 || q === 1 ? ' = ' + frac(p, q) : ''}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'derivata', namn: 'Derivata', beskr: 'Ändringskvot, deriveringsregler, tangenter och extrempunkter.',
        moment: [
          {
            id: 'andringskvot', namn: 'Ändringskvot och derivatans definition', kort: 'Medellutning och lutning i en punkt.', sok: 'ändringskvot sekant derivatans definition',
            teori: R`<p>Hur snabbt ändras en funktion? Det kan man mäta på två sätt: som en <b>medelförändring</b> över ett intervall, eller som en <b>momentan förändring</b> i en enda punkt. Den första kallas ändringskvot, den andra derivata.</p>
<h3>Ändringskvot</h3>
<p><b>Ändringskvoten</b> mellan $x = a$ och $x = b$ är lutningen på <b>sekanten</b>, den räta linjen genom punkterna $(a, f(a))$ och $(b, f(b))$:</p>
$$\frac{\Delta y}{\Delta x} = \frac{f(b) - f(a)}{b - a}$$
<p>Om $f(t)$ till exempel är sträckan i km efter $t$ timmar, är ändringskvoten medelhastigheten i km/h.</p>
<h3>Derivatans definition</h3>
<p><b>Derivatan</b> $f'(a)$ är lutningen på <b>tangenten</b> i punkten där $x = a$:</p>
$$f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$$
<div class="pl-lab" data-lab="derivata"></div>
<div class="pl-why"><span class="lbl">Varför blir det tangentens lutning?</span><p>Kvoten $\frac{f(a + h) - f(a)}{h}$ är ändringskvoten mellan $x = a$ och $x = a + h$, alltså lutningen på en sekant. När $h$ krymper mot $0$ glider den andra punkten närmare och närmare, och sekanten vrider sig mot tangenten. Gränsvärdet blir därför tangentens lutning.</p><p>För $f(x) = x^2$ blir det</p>$$\frac{(a + h)^2 - a^2}{h} = \frac{a^2 + 2ah + h^2 - a^2}{h} = \frac{2ah + h^2}{h} = 2a + h \;\to\; 2a$$<p>Alltså är $f'(a) = 2a$ för $f(x) = x^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = x^2 + 1$. Beräkna ändringskvoten mellan $x = 1$ och $x = 3$.</p><p>$f(3) = 10$ och $f(1) = 2$, så $\frac{\Delta y}{\Delta x} = \frac{10 - 2}{3 - 1} = \frac{8}{2} = 4$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = -2x^2 + 3x + 1$. Beräkna ändringskvoten mellan $x = -1$ och $x = 2$.</p><p>$f(2) = -2 \cdot 4 + 3 \cdot 2 + 1 = -8 + 6 + 1 = -1$</p><p>$f(-1) = -2 \cdot 1 + 3 \cdot (-1) + 1 = -2 - 3 + 1 = -4$</p>$$\frac{\Delta y}{\Delta x} = \frac{-1 - (-4)}{2 - (-1)} = \frac{3}{3} = 1$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm $f'(3)$ för $f(x) = x^2$ med derivatans definition.</p>$$\begin{aligned} f'(3) &= \lim_{h \to 0}\frac{(3 + h)^2 - 9}{h} && \text{utveckla kvadraten}\\ &= \lim_{h \to 0}\frac{9 + 6h + h^2 - 9}{h} && \text{9 och } -9 \text{ tar ut varandra}\\ &= \lim_{h \to 0}\frac{6h + h^2}{h} && \text{förkorta med } h\\ &= \lim_{h \to 0}(6 + h) && \text{låt } h \text{ gå mot 0}\\ &= 6 \end{aligned}$$<p>Med $h = 0{,}1$ får man $6{,}1$, vilket är nära.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Teckenfel när $f(a)$ eller $a$ är negativt. Sätt parentes: $f(b) - (f(a))$ och $b - (a)$.</li>
<li>Att byta ordning bara i täljaren eller bara i nämnaren. Ordningen ska vara densamma i båda.</li></ul>`,
            uppg: [
              function () {
                var A = nz(-3, 3), B = nz(-6, 6), C = rnd(-5, 5), a = rnd(-3, 2), b = a + rnd(1, 4);
                var fa = A * a * a + B * a + C, fb = A * b * b + B * b + C, s = (fb - fa) / (b - a);
                return { q: R`$f(x) = ${H.poly([A, B, C])}$. Beräkna ändringskvoten mellan $x = ${a}$ och $x = ${b}$.`, svar: [{ v: s }], format: 'Svara med ett tal.', tips: R`Räkna ut $f(${b})$ och $f(${a})$ först.`, losning: steg([R`$f(${b}) = ${fb}$ och $f(${a}) = ${fa}$`, R`$\frac{\Delta y}{\Delta x} = \frac{${fb} - ${par(fa)}}{${b} - ${par(a)}} = \frac{${fb - fa}}{${b - a}} = ${num(s)}$`]) };
              }
            ]
          },
          {
            id: 'deriveringsregler', namn: 'Deriveringsregler', kort: 'Derivera polynom och potenser.', sok: 'derivera derivata polynom potensfunktion',
            teori: R`<p>Att räkna ut derivatan med definitionen varje gång är krångligt. Därför använder man <b>deriveringsregler</b>, som alla kan härledas ur definitionen. Med dem kan du derivera polynom och potensfunktioner direkt.</p>
<h3>Regler</h3>
<table><tr><th>$f(x)$</th><th>$f'(x)$</th></tr>
<tr><td>$k$ (konstant)</td><td>$0$</td></tr>
<tr><td>$kx$</td><td>$k$</td></tr>
<tr><td>$x^n$</td><td>$nx^{n-1}$</td></tr>
<tr><td>$\dfrac{1}{x} = x^{-1}$</td><td>$-\dfrac{1}{x^2}$</td></tr>
<tr><td>$\sqrt{x} = x^{1/2}$</td><td>$\dfrac{1}{2\sqrt{x}}$</td></tr></table>
<p>En summa deriveras term för term, och en konstant faktor följer med: $(5x^3)' = 5 \cdot 3x^2 = 15x^2$. Regeln $(x^n)' = nx^{n-1}$ gäller för alla reella $n$, även negativa tal och bråk (när $n$ inte är ett heltal gäller den för $x > 0$). Skriv därför om $\frac{1}{x}$ och $\sqrt{x}$ som potenser innan du deriverar.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>En konstant funktion är en vågrät linje, så lutningen är $0$. För $f(x) = x^3$ ger definitionen, med $(x + h)^3 = x^3 + 3x^2h + 3xh^2 + h^3$:</p>$$\frac{(x + h)^3 - x^3}{h} = \frac{3x^2h + 3xh^2 + h^3}{h} = 3x^2 + 3xh + h^2 \;\to\; 3x^2$$<p>På samma sätt ger $x^2$ derivatan $2x$. Mönstret är att exponenten hamnar framför och att exponenten minskar med ett, alltså $nx^{n-1}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = 2x^3 - 4x^2 + 7x - 1$. Beräkna $f'(-2)$.</p><p>Term för term: $f'(x) = 6x^2 - 8x + 7$ (konstanten $-1$ försvinner).</p><p>$f'(-2) = 6 \cdot 4 - 8 \cdot (-2) + 7 = 24 + 16 + 7 = 47$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = \dfrac{6}{x}$. Beräkna $f'(2)$ exakt.</p><p>Skriv om: $f(x) = 6x^{-1}$. Då är $f'(x) = 6 \cdot (-1)x^{-2} = -\dfrac{6}{x^2}$.</p><p>$f'(2) = -\frac{6}{4} = -\frac{3}{2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $f(x) = 3\sqrt{x}$. Beräkna $f'(4)$.</p><p>$f(x) = 3x^{1/2}$, så $f'(x) = 3 \cdot \frac{1}{2}x^{-1/2} = \dfrac{3}{2\sqrt{x}}$ och $f'(4) = \frac{3}{2 \cdot 2} = \frac{3}{4}$.</p><p>b) $f(x) = 2x^5$. Då är $f'(x) = 10x^4$ och $f'(2) = 10 \cdot 2^4 = 160$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Negativa exponenter: $(x^{-1})' = -x^{-2}$. Exponenten minskar med ett, från $-1$ till $-2$, inte till $0$.</li>
<li>Att glömma att konstanttermen blir $0$.</li>
<li>Att derivera $\frac{1}{x}$ som om det vore $\frac{1}{1}$. Skriv alltid om som potens först.</li></ul>`,
            uppg: [
              function () {
                var cs = [nz(-4, 4), rnd(-6, 6), rnd(-9, 9), rnd(-9, 9)], a = rnd(-3, 3), d = derivPoly(cs), s = evalPoly(d, a);
                return { q: R`$f(x) = ${H.poly(cs)}$. Beräkna $f'(${a})$.`, svar: [{ v: s }], format: HELTAL, tips: R`Derivera term för term med $(x^n)' = nx^{n-1}$ och sätt sedan in $x = ${a}$.`, losning: steg([R`$f'(x) = ${H.poly(d)}$`, R`$f'(${a}) = ${num(s)}$`]) };
              },
              function () {
                var t = rnd(0, 2), k = rnd(1, 6), a, s, e, l;
                if (t === 0) { a = pick([1, 2, 3, 4]); e = R`\frac{${k}}{x}`; s = -k / (a * a); l = [R`$\frac{${k}}{x} = ${ek(k)}x^{-1}$, så $f'(x) = -${ek(k)}x^{-2} = -\frac{${k}}{x^2}$`, a === 1 ? R`$f'(1) = -\frac{${k}}{1} = ${-k}$` : R`$f'(${a}) = -\frac{${k}}{${a * a}}${H.gcd(k, a * a) > 1 ? ' = ' + frac(-k, a * a) : ''}$`]; }
                else if (t === 1) { a = pick([1, 4, 9, 16, 25]); e = R`${k === 1 ? '' : k}\sqrt{x}`; s = k / (2 * Math.sqrt(a)); l = [R`$${k === 1 ? '' : k}\sqrt{x} = ${k === 1 ? '' : k}x^{1/2}$, så $f'(x) = ${k === 1 ? '' : k + '\\cdot'}\frac{1}{2}x^{-1/2} = \frac{${k}}{2\sqrt{x}}$`, R`$f'(${a}) = \frac{${k}}{2 \cdot ${Math.sqrt(a)}} = ${frac(k, 2 * Math.sqrt(a))}$`]; }
                else { a = rnd(1, 3); var n = rnd(4, 6); e = R`${k === 1 ? '' : k}x^{${n}}`; s = k * n * Math.pow(a, n - 1); l = [R`$f'(x) = ${k * n}x^{${n - 1}}$`, R`$f'(${a}) = ${k * n} \cdot ${a}^{${n - 1}} = ${s}$`]; }
                return { q: R`$f(x) = ${e}$. Beräkna $f'(${a})$ exakt.`, svar: [{ v: s }], format: 'Svara exakt, t.ex. −3/4.', tips: 'Skriv om som en potens av x först.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'exponential', namn: 'Derivatan av eˣ och talet e', kort: 'Funktionen som är sin egen derivata.', sok: 'e^x naturliga logaritmen ln derivera exponentialfunktion',
            teori: R`<p>Exponentialfunktioner som $2^x$ och $1{,}05^x$ beskriver tillväxt och avtagande. Bland alla möjliga baser finns en speciell: talet $e \approx 2{,}718$. Det är valt så att $f(x) = e^x$ är sin egen derivata, vilket gör $e$ till den naturliga basen i matematiken.</p>
<h3>Regler</h3>
<ul><li>$f(x) = e^x \Rightarrow f'(x) = e^x$</li><li>$f(x) = Ce^{kx} \Rightarrow f'(x) = Cke^{kx}$</li><li>$f(x) = a^x \Rightarrow f'(x) = a^x \ln a$</li></ul>
<h3>Naturliga logaritmen</h3>
<p>Den <b>naturliga logaritmen</b> $\ln x$ är logaritmen med basen $e$:</p>
$$e^y = x \iff y = \ln x$$
<p>Ekvationen $e^x = b$ har alltså lösningen $x = \ln b$ (för $b > 0$). Det gäller också att $\ln e = 1$ och $\ln 1 = 0$.</p>
<div class="pl-why"><span class="lbl">Varför är talet e speciellt?</span><p>Med derivatans definition får man för $f(x) = a^x$:</p>$$\frac{a^{x + h} - a^x}{h} = a^x \cdot \frac{a^h - 1}{h}$$<p>Derivatan är alltså $a^x$ gånger en konstant, nämligen gränsvärdet av $\frac{a^h - 1}{h}$ när $h \to 0$. För $a = 2$ är konstanten ungefär $0{,}693$ och för $a = 3$ ungefär $1{,}099$. Talet $e$, som ligger mellan $2$ och $3$, är just den bas där konstanten blir exakt $1$. Konstanten för en godtycklig bas $a$ är $\ln a$, och därför är $(a^x)' = a^x \ln a$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = 4e^{3x}$. Beräkna $f'(0)$.</p><p>$f'(x) = 4 \cdot 3e^{3x} = 12e^{3x}$, så $f'(0) = 12 \cdot e^0 = 12 \cdot 1 = 12$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = -2e^{-5x}$. Beräkna $f'(0)$.</p><p>$f'(x) = -2 \cdot (-5)e^{-5x} = 10e^{-5x}$, så $f'(0) = 10$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Lös $e^x = 5$ med tre decimaler. $\;x = \ln 5 \approx 1{,}609$.</p><p>b) Lös $e^x = 0{,}5$. $\;x = \ln 0{,}5 \approx -0{,}693$. Negativt, eftersom $0{,}5 < 1$.</p><p>c) Lös $3e^{2x} = 30$. Dela med $3$: $e^{2x} = 10$. Då är $2x = \ln 10$ och $x = \frac{\ln 10}{2} \approx 1{,}151$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma faktorn $k$: $(e^{3x})' = 3e^{3x}$, inte $e^{3x}$.</li>
<li>Att derivera $e^x$ som en potens: $(e^x)'$ är <b>inte</b> $xe^{x - 1}$. Potensregeln gäller bara när $x$ står i basen.</li>
<li>Att tro att $e^0 = 0$. Det är $1$.</li></ul>`,
            uppg: [
              function () {
                var C = nz(-5, 6), k = nz(-4, 5), s = C * k;
                return { q: R`$f(x) = ${C === 1 ? '' : (C === -1 ? '-' : C)}e^{${k === 1 ? '' : (k === -1 ? '-' : k)}x}$. Beräkna $f'(0)$.`, svar: [{ v: s }], format: HELTAL, tips: R`$(e^{kx})' = ke^{kx}$ och $e^0 = 1$.`, losning: steg([R`$f'(x) = ${C} \cdot ${par(k)} e^{${ek(k)}x} = ${ek(s)}e^{${ek(k)}x}$`, R`$f'(0) = ${s} \cdot e^0 = ${s}$`]) };
              },
              function () {
                var b = pick([2, 5, 10, 20, 0.5]), x = Math.log(b);
                return { q: R`Lös ekvationen $e^x = ${num(b)}$. Avrunda till tre decimaler.`, svar: [{ etikett: '$x \\approx$', v: x, tol: 0.0006 }], format: 'Svara med tre decimaler.', tips: 'Ta ln av båda leden.', losning: steg([R`$x = \ln ${num(b)} \approx ${num(H.round(x, 3))}$`]) };
              }
            ]
          },
          {
            id: 'tangent', namn: 'Tangentens ekvation', kort: 'Rät linje som nuddar grafen.', sok: 'tangent normal ekvation',
            teori: R`<p>En <b>tangent</b> är en rät linje som nuddar grafen i en punkt och har samma lutning som grafen just där. Tangenten är det bästa sättet att approximera en kurva med en rät linje nära en punkt.</p>
<h3>Metod</h3>
<p>Tangenten till $y = f(x)$ i punkten där $x = a$ har lutningen $k = f'(a)$ och går genom punkten $(a, f(a))$.</p>
<ol><li>Räkna ut $f(a)$, så att du har punkten.</li><li>Derivera och räkna ut $k = f'(a)$.</li><li>Sätt in punkten och $k$ i $y = kx + m$ och lös ut $m$.</li></ol>
<p>En <b>normal</b> är en linje som är vinkelrät mot tangenten i samma punkt. För vinkelräta linjer gäller $k_1 \cdot k_2 = -1$.</p>
<div class="pl-lab" data-lab="tangent"></div>
<div class="pl-why"><span class="lbl">Varför fungerar det?</span><p>En rät linje bestäms helt av sin lutning och en punkt den går genom. Derivatan $f'(a)$ är per definition tangentens lutning, och tangenten går genom grafens punkt $(a, f(a))$. När punkten sätts in i $y = kx + m$ får man en ekvation där bara $m$ är okänt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm tangenten till $f(x) = x^2$ där $x = 3$.</p><p>$f(3) = 9$, så punkten är $(3, 9)$. $f'(x) = 2x$, så $k = f'(3) = 6$.</p><p>Insättning: $9 = 6 \cdot 3 + m \Rightarrow m = 9 - 18 = -9$. Tangenten är $y = 6x - 9$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm tangenten till $f(x) = -2x^2 + 3x + 1$ där $x = -1$.</p><p>$f(-1) = -2 - 3 + 1 = -4$, så punkten är $(-1, -4)$.</p><p>$f'(x) = -4x + 3$, så $k = f'(-1) = 4 + 3 = 7$.</p><p>Insättning: $-4 = 7 \cdot (-1) + m \Rightarrow m = -4 + 7 = 3$. Tangenten är $y = 7x + 3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm normalen till $f(x) = x^2$ där $x = 3$.</p><p>Tangentens lutning är $6$ (Exempel 1), så normalens lutning är $k = -\frac{1}{6}$, eftersom $6 \cdot \left(-\frac{1}{6}\right) = -1$.</p><p>Normalen går också genom $(3, 9)$: $9 = -\frac{1}{6} \cdot 3 + m \Rightarrow m = 9 + 0{,}5 = 9{,}5$.</p><p>Normalen är $y = -\frac{x}{6} + 9{,}5$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda derivatans uttryck $f'(x)$ som lutning i stället för talet $f'(a)$.</li>
<li>Att sätta in $f'(a)$ som $y$-värde. Punkten ska ha $y = f(a)$.</li></ul>`,
            uppg: [
              function () {
                var cs = [nz(-3, 3), rnd(-5, 5), rnd(-6, 6)], a = nz(-3, 3), fa = evalPoly(cs, a), k = evalPoly(derivPoly(cs), a), m = fa - k * a;
                return { q: R`Bestäm tangentens ekvation till $f(x) = ${H.poly(cs)}$ i punkten där $x = ${a}$. Skriv den som $y = kx + m$.`, svar: [{ etikett: '$k =$', v: k }, { etikett: '$m =$', v: m }], format: 'Fyll i k och m.', tips: 'k = f′(a). Tangenten går genom (a, f(a)).', losning: steg([R`$f'(x) = ${H.poly(derivPoly(cs))}$, så $k = f'(${a}) = ${k}$`, R`$f(${a}) = ${fa}$, så tangenten går genom $(${a}, ${fa})$`, R`$${fa} = ${k} \cdot ${par(a)} + m \Rightarrow m = ${m}$`, R`Tangent: $y = ${H.poly([k, m])}$`]) };
              }
            ]
          },
          {
            id: 'extrempunkter', namn: 'Extrempunkter och teckentabell', kort: 'Där derivatan är noll.', sok: 'extrempunkt maximipunkt minimipunkt terrasspunkt teckentabell andraderivata',
            teori: R`<p>Med derivatan kan man hitta en funktions högsta och lägsta punkter utan att rita grafen. Det används också för <b>optimering</b>: att hitta till exempel största area eller lägsta kostnad.</p>
<h3>Stationära punkter</h3>
<p>I en <b>stationär punkt</b> är tangenten vågrät, alltså $f'(x) = 0$. Extrempunkterna (maximi- och minimipunkter) hittar du bland dem. Undersök sedan vilken sorts punkt det är:</p>
<ul><li>Med <b>teckentabell</b>: $f'$ byter tecken från $+$ till $-$ ger maximipunkt, från $-$ till $+$ minimipunkt. Inget teckenbyte ger terrasspunkt, som inte är en extrempunkt.</li>
<li>Med <b>andraderivatan</b>: $f''(a) < 0$ ger maximipunkt, $f''(a) > 0$ minimipunkt. Om $f''(a) = 0$ säger testet ingenting, och du måste använda teckentabell.</li></ul>
<div class="pl-why"><span class="lbl">Varför fungerar det?</span><p>Om $f'(x) > 0$ är funktionen växande och om $f'(x) < 0$ är den avtagande. I en maximipunkt slutar grafen att växa och börjar avta, därför byter $f'$ tecken från $+$ till $-$.</p><p>Andraderivatan är derivatans derivata och talar om hur lutningen ändras. Om $f''(a) > 0$ ökar lutningen, från negativ via noll till positiv, och grafen buktar uppåt som en dal. Det är en minimipunkt. Om $f''(a) < 0$ buktar grafen nedåt som en kulle, och det är en maximipunkt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1 (teckentabell)</span><p>$f(x) = x^3 - 3x$. Derivera: $f'(x) = 3x^2 - 3 = 0 \Rightarrow x^2 = 1 \Rightarrow x = \pm 1$.</p><p>Testa tecknet på $f'$ med punkterna $x = -2$, $0$ och $2$: $f'(-2) = 9$, $f'(0) = -3$, $f'(2) = 9$.</p>
<table><tr><th>$x$</th><th></th><th>$-1$</th><th></th><th>$1$</th><th></th></tr>
<tr><td>$f'(x)$</td><td>$+$</td><td>$0$</td><td>$-$</td><td>$0$</td><td>$+$</td></tr>
<tr><td>$f(x)$</td><td>växer</td><td>max</td><td>avtar</td><td>min</td><td>växer</td></tr></table>
<p>$f(-1) = -1 + 3 = 2$ och $f(1) = 1 - 3 = -2$. Maximipunkt $(-1, 2)$ och minimipunkt $(1, -2)$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2 (andraderivatan)</span><p>$f(x) = -x^3 + 12x + 1$. Derivera: $f'(x) = -3x^2 + 12 = 0 \Rightarrow x^2 = 4 \Rightarrow x = \pm 2$.</p><p>$f''(x) = -6x$. $\;f''(2) = -12 < 0$ ger maximipunkt och $f''(-2) = 12 > 0$ ger minimipunkt.</p><p>$f(2) = -8 + 24 + 1 = 17$ och $f(-2) = 8 - 24 + 1 = -15$. Maximipunkten är $(2, 17)$ och minimipunkten $(-2, -15)$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (optimering)</span><p>En rektangulär hage ska stängslas in med $40$ m stängsel. Vilken är den största möjliga arean?</p><p>Kalla ena sidan $x$. Två sidor plus två sidor är $40$ m, så den andra sidan är $20 - x$ och $0 < x < 20$.</p><p>$A(x) = x(20 - x) = 20x - x^2$, så $A'(x) = 20 - 2x = 0 \Rightarrow x = 10$.</p><p>$A''(x) = -2 < 0$, alltså maximum. Största arean är $A(10) = 10 \cdot 10 = 100\ \text{m}^2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att svara med bara $x$-värdet. En punkt har två koordinater, och $y$ räknas ut i $f$, inte i $f'$.</li>
<li>Att tro att $f'(a) = 0$ alltid betyder extrempunkt. $f(x) = x^3$ har $f'(0) = 0$, men $f'(x) = 3x^2$ byter aldrig tecken, så det är en terrasspunkt.</li></ul>`,
            uppg: [
              function () {
                // f(x) = x^3 - 3a^2 x + c -> f'(x) = 3(x^2 - a^2), max i -a, min i a (för ledande koefficient 1)
                var a = rnd(1, 4), c = rnd(-5, 5), s = pick([1, -1]);
                var cs = [s, 0, -3 * s * a * a, c], maxX = s > 0 ? -a : a, minX = -maxX;
                var t = Math.random() < 0.5, x0 = t ? maxX : minX, y0 = evalPoly(cs, x0);
                return { q: R`$f(x) = ${H.poly(cs)}$. Bestäm koordinaterna för funktionens ${t ? 'maximipunkt' : 'minimipunkt'}.`, svar: [{ etikett: '$x =$', v: x0 }, { etikett: '$y =$', v: y0 }], format: 'Fyll i koordinaterna.', tips: 'Lös f′(x) = 0 och använd andraderivatan för att avgöra vilken punkt som är vad.', losning: steg([R`$f'(x) = ${H.poly(derivPoly(cs))} = 0 \Rightarrow x^2 = ${a * a} \Rightarrow x = \pm ${a}$`, R`$f''(x) = ${H.poly(derivPoly(derivPoly(cs)))}$`, R`$f''(${maxX}) = ${evalPoly(derivPoly(derivPoly(cs)), maxX)} < 0$ ger maximipunkt i $x = ${maxX}$; $f''(${minX}) = ${evalPoly(derivPoly(derivPoly(cs)), minX)} > 0$ ger minimipunkt i $x = ${minX}$.`, R`$f(${x0}) = ${y0}$, så ${t ? 'maximipunkten' : 'minimipunkten'} är $(${x0}, ${y0})$.`]), kontroll: function () { var dd = evalPoly(derivPoly(derivPoly(cs)), maxX); return dd < 0 && evalPoly(derivPoly(cs), maxX) === 0; } };
              },
              function () {
                // optimering: rektangel med given omkrets har max area
                var P = 4 * rnd(5, 30), side = P / 4;
                return { q: R`En rektangulär hage ska stängslas in med $${P}$ m stängsel. Vilken är den största area hagen kan få?`, svar: [{ v: side * side, efter: R`$\text{m}^2$` }], format: HELTAL, tips: R`Kalla ena sidan $x$. Då är andra sidan $${P / 2} - x$. Maximera $A(x)$.`, losning: steg([R`Sidorna $x$ och $${P / 2} - x$ ger $A(x) = x(${P / 2} - x) = ${P / 2}x - x^2$`, R`$A'(x) = ${P / 2} - 2x = 0 \Rightarrow x = ${side}$`, R`$A''(x) = -2 < 0$, alltså maximum.`, R`$A(${side}) = ${side} \cdot ${side} = ${side * side}\ \text{m}^2$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'integraler', namn: 'Integraler', beskr: 'Primitiva funktioner och bestämda integraler.',
        moment: [
          {
            id: 'primitiva', namn: 'Primitiva funktioner', kort: 'Derivera baklänges.', sok: 'primitiv funktion antiderivata',
            teori: R`<p>Att ta fram en <b>primitiv funktion</b> är att derivera baklänges: man söker en funktion vars derivata är den givna. Primitiva funktioner behövs för att räkna integraler och areor.</p>
<h3>Definition och regler</h3>
<p>$F$ är en primitiv funktion till $f$ om $F'(x) = f(x)$. Varje funktion har oändligt många primitiva funktioner, som skiljer sig åt med en konstant $C$. Glöm inte $C$.</p>
<table><tr><th>$f(x)$</th><th>$F(x)$</th></tr>
<tr><td>$k$</td><td>$kx + C$</td></tr>
<tr><td>$x^n$ ($n \ne -1$)</td><td>$\dfrac{x^{n+1}}{n+1} + C$</td></tr>
<tr><td>$e^{kx}$, $k \ne 0$</td><td>$\dfrac{e^{kx}}{k} + C$</td></tr>
<tr><td>$\dfrac{1}{x}$</td><td>$\ln|x| + C$</td></tr></table>
<p>Om du vet ett värde på $F$, till exempel $F(0) = 5$, kan du bestämma $C$ och få en enda primitiv funktion.</p>
<div class="pl-why"><span class="lbl">Varför ser reglerna ut så?</span><p>Kontrollera genom att derivera: $\left(\frac{x^{n+1}}{n+1}\right)' = \frac{(n + 1)x^n}{n + 1} = x^n$. Exponenten ökar alltså med ett och man delar med den nya exponenten, precis tvärtom mot deriveringen. Villkoret $n \ne -1$ behövs eftersom man annars skulle dela med noll.</p><p>Konstanten $C$ finns med eftersom derivatan av en konstant är noll: både $x^2$, $x^2 + 3$ och $x^2 - 7$ har derivatan $2x$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm de primitiva funktionerna till $f(x) = 6x^2 + 4x - 3$.</p><p>Term för term: $\;F(x) = \frac{6x^3}{3} + \frac{4x^2}{2} - 3x + C = 2x^3 + 2x^2 - 3x + C$.</p><p>Kontroll: $F'(x) = 6x^2 + 4x - 3$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$F$ är en primitiv funktion till $f(x) = 6x^2 + 4x - 3$ och $F(0) = 5$. Beräkna $F(2)$.</p><p>Från Exempel 1: $F(x) = 2x^3 + 2x^2 - 3x + C$. Villkoret ger $F(0) = C = 5$.</p><p>$F(2) = 2 \cdot 8 + 2 \cdot 4 - 3 \cdot 2 + 5 = 16 + 8 - 6 + 5 = 23$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm de primitiva funktionerna till $f(x) = 4e^{2x} - \dfrac{3}{x^2}$.</p><p>$4e^{2x}$ ger $4 \cdot \frac{e^{2x}}{2} = 2e^{2x}$.</p><p>Skriv $-\frac{3}{x^2} = -3x^{-2}$. Det ger $-3 \cdot \frac{x^{-1}}{-1} = 3x^{-1} = \frac{3}{x}$.</p><p>Alltså $F(x) = 2e^{2x} + \dfrac{3}{x} + C$. Kontroll: $F'(x) = 4e^{2x} - \frac{3}{x^2}$ ✓</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att dela med den nya exponenten.</li>
<li>Att glömma konstanten $C$, eller att inte bestämma den när ett villkor är givet.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(1, 4) * 3, b = rnd(1, 5) * 2, c = nz(-6, 6), F0 = rnd(-5, 5);
                // f(x) = a x^2 + b x + c -> F(x) = a/3 x^3 + b/2 x^2 + c x + C, F(0) = F0 -> C = F0
                var x1 = rnd(1, 2), val = a / 3 * Math.pow(x1, 3) + b / 2 * x1 * x1 + c * x1 + F0;
                return { q: R`$F$ är en primitiv funktion till $f(x) = ${H.poly([a, b, c])}$ och $F(0) = ${F0}$. Beräkna $F(${x1})$.`, svar: [{ v: val }], format: HELTAL, tips: 'Ta fram F(x) med konstanten C och bestäm C med villkoret.', losning: steg([R`$F(x) = ${H.poly([a / 3, b / 2, c, 0])} + C$`, R`$F(0) = C = ${F0}$`, R`$F(${x1}) = ${num(a / 3 * Math.pow(x1, 3))} + ${num(b / 2 * x1 * x1)} ${c * x1 < 0 ? '-' : '+'} ${Math.abs(c * x1)} ${F0 < 0 ? '-' : '+'} ${Math.abs(F0)} = ${num(val)}$`]) };
              }
            ]
          },
          {
            id: 'bestamda-integraler', namn: 'Bestämda integraler', kort: 'Arean under en kurva.', sok: 'integral area under kurva',
            teori: R`<p>En <b>bestämd integral</b> beräknar arean mellan en kurva och $x$-axeln över ett intervall. Den används också för att räkna ut till exempel en sträcka ur en hastighet eller en total mängd ur en förändringstakt.</p>
<h3>Integralkalkylens huvudsats</h3>
$$\int_a^b f(x)\,dx = \Big[F(x)\Big]_a^b = F(b) - F(a)$$
<p>där $F$ är en primitiv funktion till $f$. Talen $a$ och $b$ kallas undre och övre <b>integrationsgräns</b>.</p>
<ul><li>Om $f(x) \ge 0$ på intervallet är integralen lika med arean mellan kurvan och $x$-axeln.</li>
<li>Om $f(x) < 0$ på intervallet blir integralen negativ. Arean är då integralens belopp.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Låt $A(x)$ vara arean under kurvan från $a$ fram till $x$. Om $x$ ökar en liten bit $h$ tillkommer en smal remsa med bredden $h$ och höjden ungefär $f(x)$, alltså arean $A(x + h) - A(x) \approx f(x) \cdot h$. Delar vi med $h$ och låter $h \to 0$ får vi $A'(x) = f(x)$. Areafunktionen är alltså en primitiv funktion till $f$.</p><p>Eftersom $A(a) = 0$ blir arean från $a$ till $b$ lika med $A(b) - A(a)$, och det gäller för vilken primitiv funktion som helst, eftersom konstanten $C$ tar ut sig själv: $(F(b) + C) - (F(a) + C) = F(b) - F(a)$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span>$$\int_0^2 3x^2\,dx = \Big[x^3\Big]_0^2 = 2^3 - 0^3 = 8$$</div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\displaystyle\int_1^3 (6x^2 + 2x - 1)\,dx$.</p><p>Primitiv funktion: $F(x) = 2x^3 + x^2 - x$.</p><p>$F(3) = 2 \cdot 27 + 9 - 3 = 60$ och $F(1) = 2 + 1 - 1 = 2$.</p><p>Integralen är $F(3) - F(1) = 60 - 2 = 58$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\displaystyle\int_0^1 e^{2x}\,dx$ med två decimaler.</p>$$\int_0^1 e^{2x}\,dx = \Big[\frac{e^{2x}}{2}\Big]_0^1 = \frac{e^2}{2} - \frac{e^0}{2} = \frac{e^2 - 1}{2} \approx 3{,}19$$<p>Observera att $e^0 = 1$, inte $0$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att räkna $F(a) - F(b)$ i stället för $F(b) - F(a)$.</li>
<li>Att glömma att undre gränsen kan ge ett bidrag skilt från noll, till exempel $e^0 = 1$.</li>
<li>Teckenfel när $F(a)$ är negativt. Sätt parentes runt $F(a)$.</li></ul>`,
            uppg: [
              function () {
                var A = rnd(1, 3) * 3, B = rnd(0, 3) * 2, C = rnd(-3, 5), a = rnd(0, 1), b = a + rnd(1, 3);
                var F = function (x) { return A / 3 * x * x * x + B / 2 * x * x + C * x; }, s = F(b) - F(a);
                return { q: R`Beräkna $\displaystyle\int_{${a}}^{${b}} (${H.poly([A, B, C])})\,dx$.`, svar: [{ v: s }], format: HELTAL, tips: 'Ta fram en primitiv funktion och räkna F(b) − F(a).', losning: steg([R`$F(x) = ${H.poly([A / 3, B / 2, C, 0])}$`, R`$F(${b}) = ${num(F(b))}$ och $F(${a}) = ${num(F(a))}$`, R`$F(${b}) - F(${a}) = ${num(s)}$`]) };
              },
              function () {
                var k = pick([1, 2, 3]), b = pick([1, 2]), s = (Math.exp(k * b) - 1) / k;
                return { q: R`Beräkna $\displaystyle\int_0^{${b}} e^{${k === 1 ? '' : k}x}\,dx$. Avrunda till två decimaler.`, svar: [{ v: s, tol: 0.006 }], format: 'Svara med två decimaler.', tips: R`En primitiv funktion till $e^{kx}$ är $\frac{e^{kx}}{k}$.`, losning: steg([R`$F(x) = ${k === 1 ? 'e^{x}' : '\\frac{e^{' + k + 'x}}{' + k + '}'}$`, R`$F(${b}) - F(0) = ${k === 1 ? '' : '\\frac{1}{' + k + '}'}(e^{${k * b}} - 1) \approx ${num(H.round(s, 2))}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'trigonometri', namn: 'Trigonometri', beskr: 'Enhetscirkeln och triangelsatserna.',
        moment: [
          {
            id: 'enhetscirkeln', namn: 'Enhetscirkeln och exakta värden', kort: 'sin, cos och tan för 30°, 45° och 60°.', sok: 'enhetscirkeln exakta värden',
            teori: R`<p>I rätvinkliga trianglar definieras sinus, cosinus och tangens bara för spetsiga vinklar. Med <b>enhetscirkeln</b> kan man definiera dem för alla vinklar, även trubbiga. Det behövs till exempel i areasatsen och cosinussatsen.</p>
<h3>Definition</h3>
<p>Enhetscirkeln har medelpunkt i origo och radien $1$. Vinkeln $v$ mäts från positiva $x$-axeln, moturs. Punkten på cirkeln som hör till vinkeln $v$ har koordinaterna $(\cos v, \sin v)$, och $\tan v = \dfrac{\sin v}{\cos v}$.</p>
<h3>Exakta värden</h3>
<table><tr><th>$v$</th><th>$0^\circ$</th><th>$30^\circ$</th><th>$45^\circ$</th><th>$60^\circ$</th><th>$90^\circ$</th></tr>
<tr><td>$\sin v$</td><td>$0$</td><td>$\frac12$</td><td>$\frac{1}{\sqrt2}$</td><td>$\frac{\sqrt3}{2}$</td><td>$1$</td></tr>
<tr><td>$\cos v$</td><td>$1$</td><td>$\frac{\sqrt3}{2}$</td><td>$\frac{1}{\sqrt2}$</td><td>$\frac12$</td><td>$0$</td></tr>
<tr><td>$\tan v$</td><td>$0$</td><td>$\frac{1}{\sqrt3}$</td><td>$1$</td><td>$\sqrt3$</td><td>ej def.</td></tr></table>
<h3>Symmetrier</h3>
$$\sin(180^\circ - v) = \sin v \qquad \cos(180^\circ - v) = -\cos v$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>30° och 60°:</b> Dela en liksidig triangel med sidan $2$ mitt itu. Du får en rätvinklig triangel med vinklarna $30^\circ$, $60^\circ$ och $90^\circ$, hypotenusan $2$ och den korta kateten $1$. Pythagoras sats ger den långa kateten $\sqrt{2^2 - 1^2} = \sqrt3$. Alltså är $\sin 30^\circ = \frac12$ och $\sin 60^\circ = \frac{\sqrt3}{2}$.</p><p><b>45°:</b> En likbent rätvinklig triangel med kateterna $1$ har hypotenusan $\sqrt{1^2 + 1^2} = \sqrt2$, så $\sin 45^\circ = \cos 45^\circ = \frac{1}{\sqrt2}$.</p><p><b>Symmetrin:</b> Punkterna för $v$ och $180^\circ - v$ är spegelbilder i $y$-axeln. De har samma $y$-koordinat (samma sinus) men motsatt $x$-koordinat (motsatt cosinus).</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm $\sin 150^\circ$ exakt.</p><p>$150^\circ = 180^\circ - 30^\circ$, så $\sin 150^\circ = \sin 30^\circ = \frac{1}{2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm $\cos 120^\circ$ exakt.</p><p>$120^\circ = 180^\circ - 60^\circ$, så $\cos 120^\circ = -\cos 60^\circ = -\frac{1}{2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $\cos 135^\circ = -\cos 45^\circ = -\frac{1}{\sqrt2}$ och $\sin 135^\circ = \sin 45^\circ = \frac{1}{\sqrt2}$.</p><p>b) $\cos 180^\circ = -1$, eftersom vinkeln $180^\circ$ motsvarar punkten $(-1, 0)$.</p><p>c) $\tan 120^\circ = \dfrac{\sin 120^\circ}{\cos 120^\circ} = \dfrac{\frac{\sqrt3}{2}}{-\frac12} = -\sqrt3$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att blanda ihop sinus och cosinus för $30^\circ$ och $60^\circ$. Sinus är $y$-koordinaten och växer när vinkeln växer från $0^\circ$ till $90^\circ$.</li>
<li>Att glömma minustecknet: cosinus är negativ för trubbiga vinklar, men sinus är positiv.</li></ul>`,
            uppg: [
              function () {
                var vals = [
                  ['\\sin 30^\\circ', '\\frac{1}{2}'], ['\\cos 60^\\circ', '\\frac{1}{2}'], ['\\sin 60^\\circ', '\\frac{\\sqrt{3}}{2}'], ['\\cos 30^\\circ', '\\frac{\\sqrt{3}}{2}'],
                  ['\\tan 45^\\circ', '1'], ['\\sin 150^\\circ', '\\frac{1}{2}'], ['\\cos 120^\\circ', '-\\frac{1}{2}'], ['\\cos 150^\\circ', '-\\frac{\\sqrt{3}}{2}'],
                  ['\\sin 90^\\circ', '1'], ['\\cos 180^\\circ', '-1'], ['\\tan 60^\\circ', '\\sqrt{3}'], ['\\sin 135^\\circ', '\\frac{1}{\\sqrt{2}}']
                ];
                var pool = ['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '1', '-1', '\\sqrt{3}', '\\frac{1}{\\sqrt{2}}', '0'];
                var v = pick(vals), opts = [v[1]];
                while (opts.length < 4) { var o = pick(pool); if (opts.indexOf(o) === -1) opts.push(o); }
                opts = H.shuffle(opts);
                var sym = /150|120|135|180/.test(v[0]);
                return { q: R`Vad är det exakta värdet av $${v[0]}$?`, val: opts.map(function (o) { return '$' + o + '$'; }), ratt: opts.indexOf(v[1]), tips: sym ? 'Använd symmetrin i enhetscirkeln: jämför med vinkeln 180° − v.' : 'Tänk på tabellen eller rita en halv liksidig triangel.', losning: steg([sym ? R`Använd $\sin(180^\circ - v) = \sin v$ och $\cos(180^\circ - v) = -\cos v$ för att gå till en spetsig vinkel.` : R`Läs av i tabellen över exakta värden.`, R`$${v[0]} = ${v[1]}$`]) };
              }
            ]
          },
          {
            id: 'triangelsatser', namn: 'Areasatsen, sinussatsen och cosinussatsen', kort: 'Trigonometri i alla trianglar.', sok: 'sinussatsen cosinussatsen areasatsen triangel',
            teori: R`<p>Med sinus och cosinus för alla vinklar kan man räkna på <b>alla</b> trianglar, inte bara rätvinkliga. De tre triangelsatserna täcker i stort sett alla fall.</p>
<p>I en triangel med sidorna $a, b, c$ och motstående vinklar $A, B, C$ gäller:</p>
<ul><li><b>Areasatsen:</b> $T = \dfrac{ab \sin C}{2}$</li>
<li><b>Sinussatsen:</b> $\dfrac{\sin A}{a} = \dfrac{\sin B}{b} = \dfrac{\sin C}{c}$</li>
<li><b>Cosinussatsen:</b> $c^2 = a^2 + b^2 - 2ab\cos C$</li></ul>
<h3>Vilken sats ska jag välja?</h3>
<table><tr><th>Känt</th><th>Använd</th></tr>
<tr><td>Två sidor och vinkeln mellan dem, sök arean</td><td>Areasatsen</td></tr>
<tr><td>En vinkel och dess motstående sida, plus en sida eller vinkel till</td><td>Sinussatsen</td></tr>
<tr><td>Två sidor och vinkeln mellan dem, sök tredje sidan</td><td>Cosinussatsen</td></tr>
<tr><td>Alla tre sidor, sök en vinkel</td><td>Cosinussatsen</td></tr></table>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Areasatsen:</b> Dra höjden $h$ från hörnet $A$ ned mot sidan $a$. I den rätvinkliga triangel som bildas vid $C$ är $\sin C = \frac{h}{b}$, så $h = b \sin C$. Arean är basen gånger höjden delat med två: $T = \frac{a \cdot b \sin C}{2}$.</p><p><b>Sinussatsen:</b> Arean kan skrivas på tre sätt: $\frac{ab \sin C}{2} = \frac{bc \sin A}{2} = \frac{ac \sin B}{2}$. Multiplicera med $2$ och dela med $abc$, så får du $\frac{\sin C}{c} = \frac{\sin A}{a} = \frac{\sin B}{b}$.</p><p><b>Cosinussatsen</b> är en utvidgning av Pythagoras sats. Om $C = 90^\circ$ är $\cos C = 0$, och satsen blir $c^2 = a^2 + b^2$. Termen $-2ab\cos C$ korrigerar för att vinkeln inte är rät.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1 (areasatsen)</span><p>En triangel har sidorna $7$ cm och $9$ cm med vinkeln $50^\circ$ mellan dem. Beräkna arean.</p>$$T = \frac{7 \cdot 9 \cdot \sin 50^\circ}{2} \approx \frac{63 \cdot 0{,}7660}{2} \approx 24{,}1\ \text{cm}^2$$</div>
<div class="pl-example"><span class="lbl">Exempel 2 (cosinussatsen)</span><p>En triangel har sidorna $a = 8$ cm och $b = 5$ cm med vinkeln $C = 110^\circ$ mellan dem. Hur lång är sidan $c$?</p>$$c^2 = 8^2 + 5^2 - 2 \cdot 8 \cdot 5 \cos 110^\circ \approx 64 + 25 - 80 \cdot (-0{,}3420) \approx 116{,}36$$<p>$c \approx \sqrt{116{,}36} \approx 10{,}8$ cm. Eftersom vinkeln är trubbig är $\cos C$ negativ, och $c$ blir längre än med Pythagoras.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (sinussatsen)</span><p>I triangeln $ABC$ är $A = 40^\circ$, $B = 65^\circ$ och $a = 12$ cm. Hur lång är sidan $b$?</p><p>Sinussatsen med $A$ och $B$: $\dfrac{b}{\sin 65^\circ} = \dfrac{12}{\sin 40^\circ}$, så</p>$$b = \frac{12 \sin 65^\circ}{\sin 40^\circ} \approx \frac{12 \cdot 0{,}9063}{0{,}6428} \approx 16{,}9 \text{ cm}$$</div>
<h3>Vanliga misstag</h3>
<ul><li>Att ha räknaren inställd på radianer i stället för grader.</li>
<li>Att glömma att dra roten ur $c^2$ i cosinussatsen.</li>
<li>Att para ihop fel sida och vinkel. Sidan $a$ står alltid mittemot vinkeln $A$.</li>
<li>När man söker en <b>vinkel</b> med sinussatsen kan det finnas två lösningar, $v$ och $180^\circ - v$, eftersom de har samma sinus.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 2), a = rnd(4, 15), b = rnd(4, 15), C = rnd(25, 140), s, q, l, tol = 0.06;
                if (t === 0) { s = a * b * Math.sin(C * DEG) / 2; q = R`En triangel har sidorna $${a}$ cm och $${b}$ cm, och vinkeln mellan dem är $${C}^\circ$. Beräkna arean.`; l = [R`Areasatsen: $T = \frac{${a} \cdot ${b} \cdot \sin ${C}^\circ}{2} \approx ${num(H.round(s, 1))}\ \text{cm}^2$`]; }
                else if (t === 1) { s = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * DEG)); q = R`En triangel har sidorna $${a}$ cm och $${b}$ cm, och vinkeln mellan dem är $${C}^\circ$. Hur lång är den tredje sidan?`; l = [R`Cosinussatsen: $c^2 = ${a}^2 + ${b}^2 - 2 \cdot ${a} \cdot ${b} \cos ${C}^\circ \approx ${num(H.round(s * s, 2))}$`, R`$c \approx ${num(H.round(s, 1))}$ cm`]; }
                else { var A = rnd(30, 70), B = rnd(30, 70); s = a * Math.sin(B * DEG) / Math.sin(A * DEG); q = R`I triangeln $ABC$ är vinkeln $A = ${A}^\circ$, vinkeln $B = ${B}^\circ$ och sidan $a = ${a}$ cm. Hur lång är sidan $b$?`; l = [R`Sinussatsen: $\frac{b}{\sin ${B}^\circ} = \frac{${a}}{\sin ${A}^\circ}$`, R`$b = \frac{${a} \sin ${B}^\circ}{\sin ${A}^\circ} \approx ${num(H.round(s, 1))}$ cm`]; }
                return { q: q + ' Avrunda till en decimal.', svar: [{ v: s, tol: tol, efter: t === 0 ? R`$\text{cm}^2$` : 'cm' }], format: 'Svara med en decimal.', tips: ['Två sidor och mellanliggande vinkel: areasatsen.', 'Två sidor och mellanliggande vinkel, sök tredje sidan: cosinussatsen.', 'Vinkel och motstående sida är kända: sinussatsen.'][t], losning: steg(l) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
