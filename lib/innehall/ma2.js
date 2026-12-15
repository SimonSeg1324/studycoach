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
            teori: R`<p>Kvadreringsreglerna och konjugatregeln är genvägar för att multiplicera ihop vissa parenteser snabbt. De dyker upp hela tiden i Matte 2: när du löser andragradsekvationer, förenklar uttryck och faktoriserar.</p>
<h3>Reglerna</h3>
$$(a + b)^2 = a^2 + 2ab + b^2 \qquad \text{(första kvadreringsregeln)}$$
$$(a - b)^2 = a^2 - 2ab + b^2 \qquad \text{(andra kvadreringsregeln)}$$
$$(a + b)(a - b) = a^2 - b^2 \qquad \text{(konjugatregeln)}$$
<p>Termen $2ab$ kallas <b>dubbla produkten</b>. Reglerna fungerar åt båda hållen, så du kan också använda dem för att <b>faktorisera</b>, till exempel $x^2 - 9 = (x + 3)(x - 3)$ och $x^2 + 6x + 9 = (x + 3)^2$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Multiplicera ut parenteserna, varje term i den ena gånger varje term i den andra:</p>
$$(a + b)^2 = (a + b)(a + b) = a^2 + ab + ba + b^2 = a^2 + 2ab + b^2$$
<p>De två mittentermerna $ab$ och $ba$ är lika, därför blir det $2ab$. I konjugatregeln tar mittentermerna i stället ut varandra:</p>
$$(a + b)(a - b) = a^2 - ab + ba - b^2 = a^2 - b^2$$
<p>Man kan också se första kvadreringsregeln som en area: en kvadrat med sidan $a + b$ delas upp i en kvadrat $a^2$, en kvadrat $b^2$ och två rektanglar med arean $ab$ vardera.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Utveckla $(x + 5)^2$.</p><p>Här är $a = x$ och $b = 5$: $\;x^2 + 2 \cdot x \cdot 5 + 5^2 = x^2 + 10x + 25$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Utveckla $(3x - 4)^2$ och skriv svaret som $ax^2 + bx + c$.</p><p>Andra kvadreringsregeln, med $3x$ i stället för $a$ och $4$ i stället för $b$, ger</p>$$(3x)^2 - 2 \cdot 3x \cdot 4 + 4^2 = 9x^2 - 24x + 16$$<p>Alltså $a = 9$, $b = -24$ och $c = 16$. Observera att $(3x)^2 = 9x^2$, inte $3x^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Utveckla $(2x + 7)(2x - 7)$. Konjugatregeln: $(2x)^2 - 7^2 = 4x^2 - 49$. Här saknas $x$-term, så $b = 0$.</p><p>b) Faktorisera $x^2 - 64$. Eftersom $64 = 8^2$ ger konjugatregeln baklänges $x^2 - 8^2 = (x + 8)(x - 8)$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>$(a + b)^2 \ne a^2 + b^2$. Pröva med $a = 1$ och $b = 2$: $(1 + 2)^2 = 9$, men $1^2 + 2^2 = 5$. Dubbla produkten fattas.</li>
<li>Att glömma att kvadrera koefficienten: $(3x)^2 = 9x^2$.</li>
<li>Teckenfel: sista termen i $(a - b)^2$ är $+b^2$, eftersom $(-b)^2 = b^2$.</li></ul>`,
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
            teori: R`<p>En andragradsekvation innehåller $x^2$ men ingen högre potens av $x$. Den kan ha två, en eller inga reella lösningar. De två viktigaste metoderna är <b>pq-formeln</b>, som alltid fungerar, och <b>nollproduktmetoden</b>, som är snabbast när konstanttermen saknas.</p>
<h3>pq-formeln</h3>
<p>En ekvation på formen $x^2 + px + q = 0$ har lösningarna</p>
$$x = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$$
<p>Står det ett tal framför $x^2$ måste du först <b>dela hela ekvationen</b> med det talet, så att koefficienten framför $x^2$ blir $1$.</p>
<ul><li>Är uttrycket under rottecknet positivt finns två lösningar.</li><li>Är det noll finns en lösning (en dubbelrot).</li><li>Är det negativt saknas reella lösningar.</li></ul>
<h3>Nollproduktmetoden</h3>
<p>Om en produkt är noll måste minst en av faktorerna vara noll. Saknas konstanttermen kan du bryta ut $x$: $\;x^2 - 5x = 0 \Rightarrow x(x - 5) = 0 \Rightarrow x_1 = 0,\ x_2 = 5$.</p>
<div class="pl-why"><span class="lbl">Varför gäller pq-formeln?</span><p>Formeln kommer från <b>kvadratkomplettering</b>. Flytta över $q$ och lägg till $\left(\frac{p}{2}\right)^2$ i båda leden:</p>
$$x^2 + px + \left(\frac{p}{2}\right)^2 = \left(\frac{p}{2}\right)^2 - q$$
<p>Vänsterledet är nu en jämn kvadrat enligt första kvadreringsregeln, eftersom $2 \cdot x \cdot \frac{p}{2} = px$:</p>
$$\left(x + \frac{p}{2}\right)^2 = \left(\frac{p}{2}\right)^2 - q$$
<p>Ett tal vars kvadrat är $A$ är $\pm\sqrt{A}$, så $x + \frac{p}{2} = \pm\sqrt{\left(\frac{p}{2}\right)^2 - q}$. Flytta över $\frac{p}{2}$ så får du pq-formeln. Härledningen visar också varför det inte finns någon lösning när uttrycket under roten är negativt: ingen kvadrat är negativ.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $x^2 - 2x - 8 = 0$.</p><p>Här är $p = -2$ och $q = -8$, så $-\frac{p}{2} = 1$:</p>$$x = 1 \pm \sqrt{1^2 - (-8)} = 1 \pm \sqrt{9} = 1 \pm 3$$<p>Alltså $x_1 = 4$ och $x_2 = -2$. Kontroll: $4^2 - 2 \cdot 4 - 8 = 0$ och $(-2)^2 - 2 \cdot (-2) - 8 = 4 + 4 - 8 = 0$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $2x^2 + 4x - 30 = 0$.</p><p>Dela först med $2$: $\;x^2 + 2x - 15 = 0$. Nu är $p = 2$ och $q = -15$:</p>$$x = -1 \pm \sqrt{(-1)^2 + 15} = -1 \pm \sqrt{16} = -1 \pm 4$$<p>Alltså $x_1 = 3$ och $x_2 = -5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $3x^2 - 12x = 0$.</p><p>Konstantterm saknas, så bryt ut $3x$: $\;3x(x - 4) = 0$.</p><p>Nollproduktmetoden: $3x = 0$ eller $x - 4 = 0$, alltså $x_1 = 0$ och $x_2 = 4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att dela med koefficienten framför $x^2$ innan pq-formeln används.</li>
<li>Teckenfel: formeln börjar med $-\frac{p}{2}$, och när $q$ är negativt blir $-q$ positivt under roten.</li>
<li>Att dela båda leden med $x$ i $x^2 - 5x = 0$. Då försvinner lösningen $x = 0$.</li></ul>`,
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
            teori: R`<p>Ett <b>ekvationssystem</b> består av två (eller fler) ekvationer som ska gälla samtidigt. Med två obekanta $x$ och $y$ söker vi de värden som uppfyller båda ekvationerna. Grafiskt är varje linjär ekvation en rät linje, och lösningen är linjernas <b>skärningspunkt</b>.</p>
<h3>Additionsmetoden</h3>
<ol><li>Multiplicera en eller båda ekvationerna med lämpliga tal så att den ena variabeln får <b>motsatta koefficienter</b>, till exempel $3y$ och $-3y$.</li>
<li>Addera ekvationerna. Då försvinner den variabeln.</li>
<li>Lös ut den variabel som är kvar och sätt in värdet i en av de ursprungliga ekvationerna.</li></ol>
<h3>Substitutionsmetoden</h3>
<p>Lös ut en variabel ur den ena ekvationen och sätt in (substituera) uttrycket i den andra. Metoden är smidig när en variabel redan står ensam, till exempel $y = 2x - 1$.</p>
<div class="pl-why"><span class="lbl">Varför får man göra så?</span><p>Om två likheter är sanna samtidigt får vi en ny sann likhet genom att addera vänsterleden och högerleden var för sig: lika plus lika blir lika. Att multiplicera en ekvation med ett tal som inte är noll ändrar inte dess lösningar. Därför har det nya systemet samma lösning som det ursprungliga.</p><p>Grafiskt kan två linjer skära varandra i en punkt (en lösning), vara parallella (ingen lösning) eller sammanfalla (oändligt många lösningar).</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span>$$\begin{cases} 2x + 3y = 12 \\ 4x - 3y = 6 \end{cases}$$<p>$y$-termerna har redan motsatta koefficienter. Addera: $6x = 18$, så $x = 3$.</p><p>Sätt in i första ekvationen: $2 \cdot 3 + 3y = 12 \Rightarrow 3y = 6 \Rightarrow y = 2$.</p><p>Kontroll i andra ekvationen: $4 \cdot 3 - 3 \cdot 2 = 6$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span>$$\begin{cases} 3x + 2y = 4 \\ 2x + 5y = -1 \end{cases}$$<p>Multiplicera första ekvationen med $5$ och andra med $-2$:</p>$$\begin{cases} 15x + 10y = 20 \\ -4x - 10y = 2 \end{cases}$$<p>Addera: $11x = 22$, så $x = 2$. Sätt in i första: $3 \cdot 2 + 2y = 4 \Rightarrow 2y = -2 \Rightarrow y = -1$.</p><p>Kontroll i andra: $2 \cdot 2 + 5 \cdot (-1) = -1$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (substitutionsmetoden)</span>$$\begin{cases} y = 2x - 1 \\ 3x + y = 9 \end{cases}$$<p>Sätt in $y = 2x - 1$ i andra ekvationen: $3x + (2x - 1) = 9 \Rightarrow 5x = 10 \Rightarrow x = 2$.</p><p>Då är $y = 2 \cdot 2 - 1 = 3$. Kontroll: $3 \cdot 2 + 3 = 9$ ✓</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara multiplicera vänsterledet. Hela ekvationen, även högerledet, ska multipliceras.</li>
<li>Teckenfel när man multiplicerar med ett negativt tal.</li>
<li>Att glömma att räkna ut den andra variabeln. Svaret är ett talpar $x$ och $y$.</li></ul>`,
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
            teori: R`<p>En <b>rotekvation</b> har den obekanta under ett rottecken, till exempel $\sqrt{x + 7} = x + 1$. Metoden är att först <b>isolera roten</b> på ena sidan och sedan <b>kvadrera</b> båda leden så att rottecknet försvinner.</p>
<ol><li>Isolera rotuttrycket.</li><li>Kvadrera båda leden.</li><li>Lös den ekvation du får (ofta en andragradsekvation).</li><li>Pröva varje lösning i den ursprungliga ekvationen.</li></ol>
<div class="pl-box"><b>Pröva alltid!</b>När man kvadrerar kan det uppstå <b>falska rötter</b> som inte löser den ursprungliga ekvationen.</div>
<div class="pl-why"><span class="lbl">Varför uppstår falska rötter?</span><p>Kvadrering är en implikation, inte en ekvivalens: om $A = B$ så är $A^2 = B^2$, men om $A^2 = B^2$ kan det lika gärna vara så att $A = -B$. Till exempel är $2 \ne -2$ trots att $2^2 = (-2)^2$.</p><p>Dessutom är en kvadratrot $\sqrt{A}$ alltid större än eller lika med noll. En lösning som gör högerledet negativt kan därför aldrig stämma, även om den löser den kvadrerade ekvationen.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $\sqrt{x - 3} = 5$.</p><p>Kvadrera: $x - 3 = 25$, så $x = 28$.</p><p>Prövning: $\sqrt{28 - 3} = \sqrt{25} = 5$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $\sqrt{x + 7} = x + 1$.</p><p>Kvadrera, med kvadreringsregeln i högerledet: $x + 7 = x^2 + 2x + 1$.</p><p>Samla allt på ena sidan: $x^2 + x - 6 = 0$. pq-formeln:</p>$$x = -\frac{1}{2} \pm \sqrt{\frac{1}{4} + 6} = -\frac{1}{2} \pm \sqrt{\frac{25}{4}} = -\frac{1}{2} \pm \frac{5}{2}$$<p>Alltså $x = 2$ eller $x = -3$.</p><p>Prövning: $x = 2$ ger vänster led $\sqrt{9} = 3$ och höger led $3$ ✓. Men $x = -3$ ger vänster led $\sqrt{4} = 2$ och höger led $-2$ ✗ (falsk rot).</p><p>Svar: $x = 2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $\sqrt{x + 5} + 1 = x$.</p><p>Isolera roten först: $\sqrt{x + 5} = x - 1$.</p><p>Kvadrera: $x + 5 = x^2 - 2x + 1$, alltså $x^2 - 3x - 4 = 0$.</p>$$x = \frac{3}{2} \pm \sqrt{\frac{9}{4} + 4} = \frac{3}{2} \pm \sqrt{\frac{25}{4}} = \frac{3}{2} \pm \frac{5}{2}$$<p>Alltså $x = 4$ eller $x = -1$.</p><p>Prövning: $x = 4$ ger $\sqrt{9} + 1 = 4$ ✓. $x = -1$ ger $\sqrt{4} + 1 = 3 \ne -1$ ✗.</p><p>Svar: $x = 4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att kvadrera term för term: $(x + 1)^2$ är $x^2 + 2x + 1$, inte $x^2 + 1$.</li>
<li>Att kvadrera innan roten är isolerad. Då försvinner inte rottecknet.</li>
<li>Att hoppa över prövningen och svara med båda rötterna.</li></ul>`,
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
            teori: R`<p>Logaritmer används när man vill veta vilken <b>exponent</b> som behövs. Tiologaritmen $\lg x$ är det tal som $10$ ska upphöjas till för att bli $x$:</p>
$$10^y = x \iff y = \lg x$$
<p>Till exempel är $\lg 1000 = 3$ eftersom $10^3 = 1000$, och $\lg 0{,}01 = -2$ eftersom $10^{-2} = \frac{1}{100} = 0{,}01$. Några värden att kunna: $\lg 1 = 0$ och $\lg 10 = 1$. Eftersom $10^y$ alltid är positivt är $\lg x$ bara definierat för $x > 0$.</p>
<h3>Logaritmlagarna</h3>
<p>För positiva tal $a$ och $b$ gäller</p>
<ul><li>$\lg(ab) = \lg a + \lg b$</li><li>$\lg\dfrac{a}{b} = \lg a - \lg b$</li><li>$\lg a^n = n \lg a$</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Logaritmlagarna är potenslagarna skrivna baklänges. Sätt $\lg a = u$ och $\lg b = v$, alltså $a = 10^u$ och $b = 10^v$. Då är</p>
$$ab = 10^u \cdot 10^v = 10^{u + v}$$
<p>så exponenten som ger $ab$ är $u + v$, det vill säga $\lg(ab) = \lg a + \lg b$. På samma sätt ger $\frac{10^u}{10^v} = 10^{u - v}$ den andra lagen, och $a^n = (10^u)^n = 10^{nu}$ ger $\lg a^n = n \lg a$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $\lg 100\,000$ och $\lg 0{,}001$ utan räknare.</p><p>$100\,000 = 10^5$, så $\lg 100\,000 = 5$.</p><p>$0{,}001 = \frac{1}{1000} = 10^{-3}$, så $\lg 0{,}001 = -3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\lg 4 + \lg 250$ exakt.</p><p>Första lagen: $\lg 4 + \lg 250 = \lg(4 \cdot 250) = \lg 1000 = 3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $\lg 500 - \lg 5 = \lg \frac{500}{5} = \lg 100 = 2$.</p><p>b) $2\lg 5 + \lg 4 = \lg 5^2 + \lg 4 = \lg 25 + \lg 4 = \lg(25 \cdot 4) = \lg 100 = 2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>$\lg(a + b)$ är <b>inte</b> $\lg a + \lg b$. Lagen gäller för produkter, inte summor.</li>
<li>$\dfrac{\lg a}{\lg b}$ är <b>inte</b> $\lg \dfrac{a}{b}$.</li>
<li>Att tro att $\lg$ av ett tal mellan $0$ och $1$ är positivt. Det är negativt, till exempel $\lg 0{,}1 = -1$.</li></ul>`,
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
            teori: R`<p>I en <b>exponentialekvation</b> sitter den obekanta i exponenten, till exempel $1{,}04^x = 1{,}6$. Sådana ekvationer dyker upp vid ränta, befolkningstillväxt och radioaktivt sönderfall, där något ändras med samma procent varje tidsenhet.</p>
<h3>Metod</h3>
<p>Om basen är $10$ kan du använda definitionen direkt: $10^x = b \iff x = \lg b$. Annars <b>logaritmerar</b> du båda leden och använder $\lg a^x = x \lg a$:</p>
$$a^x = b \;\Rightarrow\; \lg a^x = \lg b \;\Rightarrow\; x \lg a = \lg b \;\Rightarrow\; x = \frac{\lg b}{\lg a}$$
<p>Står det en faktor framför potensen, till exempel $5000 \cdot 1{,}04^x = 8000$, dela först bort den så att potensen står ensam.</p>
<div class="pl-why"><span class="lbl">Varför får man logaritmera?</span><p>Om två positiva tal är lika är deras logaritmer också lika, eftersom varje positivt tal har exakt en logaritm. Logaritmeringen gör om ekvationen till en vanlig förstagradsekvation, där $x$ inte längre sitter i exponenten tack vare lagen $\lg a^x = x \lg a$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>a) $10^x = 1000$. Eftersom $1000 = 10^3$ är $x = 3$.</p><p>b) $10^x = 50$. Då är $x = \lg 50 \approx 1{,}70$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $3^x = 20$. Avrunda till två decimaler.</p><p>Logaritmera: $x \lg 3 = \lg 20$, så</p>$$x = \frac{\lg 20}{\lg 3} \approx \frac{1{,}3010}{0{,}4771} \approx 2{,}73$$<p>Rimlighet: $3^2 = 9$ och $3^3 = 27$, så $x$ ska ligga mellan $2$ och $3$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Hur lång tid tar det för $5000$ kr att växa till $8000$ kr med $4\,\%$ ränta per år?</p><p>Förändringsfaktorn är $1{,}04$, så $5000 \cdot 1{,}04^x = 8000$.</p><p>Dela med $5000$: $1{,}04^x = 1{,}6$.</p>$$x = \frac{\lg 1{,}6}{\lg 1{,}04} \approx 11{,}98 \approx 12{,}0 \text{ år}$$</div>
<h3>Vanliga misstag</h3>
<ul><li>Att slå ihop faktorn och basen: $5000 \cdot 1{,}04^x$ är <b>inte</b> $5200^x$. Dela först bort $5000$ så att potensen står ensam.</li>
<li>Att räkna $\frac{\lg 1{,}6}{\lg 1{,}04}$ som $\lg \frac{1{,}6}{1{,}04}$. Det är två olika saker.</li>
<li>Att bli förvirrad när basen är mindre än $1$, som i $0{,}8^x = 0{,}3$. Då är både $\lg 0{,}8$ och $\lg 0{,}3$ negativa, men kvoten blir positiv: $x \approx 5{,}40$.</li></ul>`,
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
            teori: R`<p>Grafen till en andragradsfunktion $f(x) = ax^2 + bx + c$ är en <b>parabel</b>. Parabeln är symmetrisk kring en lodrät linje, <b>symmetrilinjen</b>, och på den linjen ligger parabelns <b>extrempunkt</b> (vertex).</p>
<ul><li>Om $a > 0$ öppnar sig parabeln uppåt och har en <b>minimipunkt</b>.</li><li>Om $a < 0$ öppnar den sig nedåt och har en <b>maximipunkt</b>.</li></ul>
<h3>Så hittar du extrempunkten</h3>
<ol><li>Bestäm nollställena $x_1$ och $x_2$ genom att lösa $f(x) = 0$.</li>
<li>Symmetrilinjen ligger mitt emellan nollställena: $x_s = \dfrac{x_1 + x_2}{2}$.</li>
<li>Extrempunktens $y$-värde är $f(x_s)$. Sätt in i den <b>ursprungliga</b> funktionen.</li></ol>
<p>Saknar parabeln nollställen kan du i stället använda att symmetrilinjen är $x = -\frac{p}{2}$ när ekvationen skrivs som $x^2 + px + q = 0$.</p>
<div class="pl-why"><span class="lbl">Varför ligger symmetrilinjen mitt emellan nollställena?</span><p>pq-formeln ger nollställena $x = -\frac{p}{2} + \sqrt{\left(\frac{p}{2}\right)^2 - q}$ och $x = -\frac{p}{2} - \sqrt{\left(\frac{p}{2}\right)^2 - q}$. De ligger lika långt åt varsitt håll från $-\frac{p}{2}$, så medelvärdet av dem är just $-\frac{p}{2}$. Parabeln är symmetrisk kring den linjen, och därför måste den lägsta eller högsta punkten ligga där.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm extrempunkten till $f(x) = x^2 - 6x + 5$.</p><p>Nollställen: $x = 3 \pm \sqrt{9 - 5} = 3 \pm 2$, alltså $x_1 = 1$ och $x_2 = 5$.</p><p>Symmetrilinje: $x_s = \frac{1 + 5}{2} = 3$.</p><p>$f(3) = 9 - 18 + 5 = -4$. Eftersom $a = 1 > 0$ är $(3, -4)$ en minimipunkt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm extrempunkten till $f(x) = -2x^2 - 4x + 6$.</p><p>Lös $-2x^2 - 4x + 6 = 0$. Dela med $-2$: $\;x^2 + 2x - 3 = 0$, så $x = -1 \pm \sqrt{1 + 3} = -1 \pm 2$. Nollställena är $x_1 = 1$ och $x_2 = -3$.</p><p>Symmetrilinje: $x_s = \frac{1 + (-3)}{2} = -1$.</p><p>I den ursprungliga funktionen: $f(-1) = -2 \cdot 1 - 4 \cdot (-1) + 6 = -2 + 4 + 6 = 8$.</p><p>Eftersom $a = -2 < 0$ är $(-1, 8)$ en maximipunkt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm extrempunkten till $f(x) = x^2 + 4x + 7$.</p><p>Här är $\left(\frac{p}{2}\right)^2 - q = 4 - 7 = -3 < 0$, så nollställen saknas. Symmetrilinjen är ändå $x = -\frac{p}{2} = -2$.</p><p>$f(-2) = 4 - 8 + 7 = 3$, så minimipunkten är $(-2, 3)$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att räkna ut $y$-värdet i den ekvation man har delat med $a$. Divisionen ändrar inte nollställena, men den ändrar funktionsvärdena.</li>
<li>Att blanda ihop maximi- och minimipunkt. Titta på tecknet framför $x^2$.</li></ul>`,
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
            teori: R`<p>Randvinkelsatsen handlar om vinklar i en cirkel. Den gör att man kan räkna ut vinklar i figurer där en triangel eller fyrhörning är inskriven i en cirkel.</p>
<ul><li>En <b>randvinkel</b> har sitt vertex på cirkeln och båda vinkelbenen är kordor.</li>
<li>En <b>medelpunktsvinkel</b> har sitt vertex i cirkelns medelpunkt.</li>
<li>Vinklarna <b>står på samma båge</b> om vinkelbenen skär cirkeln i samma två punkter.</li></ul>
<div class="pl-box"><b>Randvinkelsatsen</b>En randvinkel är hälften så stor som medelpunktsvinkeln på samma båge.</div>
<h3>Följdsatser</h3>
<ul><li>Alla randvinklar som står på samma båge är lika stora.</li>
<li>En randvinkel som står på en diameter är $90^\circ$ (Thales sats). Medelpunktsvinkeln är då $180^\circ$, och hälften av den är $90^\circ$.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Titta på fallet där det ena vinkelbenet i randvinkeln går genom medelpunkten $O$. Kalla randvinkelns vertex $C$, och låt benen gå till $A$ och $B$, där $CA$ är en diameter. Triangeln $OCB$ är likbent eftersom $OC$ och $OB$ båda är radier. Därför är basvinklarna lika, säg $v$ vardera.</p><p>Medelpunktsvinkeln $\angle AOB$ är yttervinkel till triangeln $OCB$, och en yttervinkel är lika stor som summan av de två motstående inre vinklarna: $v + v = 2v$. Medelpunktsvinkeln är alltså dubbelt så stor som randvinkeln $v$. Övriga fall bevisas genom att dra diametern genom randvinkelns vertex. Då blir både randvinkeln och medelpunktsvinkeln summan (eller skillnaden) av två sådana delar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En medelpunktsvinkel är $128^\circ$. Hur stor är en randvinkel på samma båge?</p><p>Randvinkeln är hälften: $\frac{128^\circ}{2} = 64^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En randvinkel är $37^\circ$. Hur stor är medelpunktsvinkeln på samma båge?</p><p>Den är dubbelt så stor: $2 \cdot 37^\circ = 74^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Triangeln $ABC$ är inskriven i en cirkel och $AB$ är en diameter. Vinkeln vid $A$ är $52^\circ$. Hur stor är vinkeln vid $B$?</p><p>Vinkeln vid $C$ står på diametern $AB$, så den är $90^\circ$ enligt Thales sats.</p><p>Vinkelsumman i en triangel är $180^\circ$: $\;180^\circ - 90^\circ - 52^\circ = 38^\circ$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att dubblera när man ska halvera. Medelpunktsvinkeln är alltid den större.</li>
<li>Att använda satsen på vinklar som inte står på samma båge.</li></ul>`,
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
            teori: R`<p>Med koordinater kan man räkna ut avstånd och mittpunkter utan att mäta. Avståndsformeln är egentligen Pythagoras sats, använd i ett koordinatsystem.</p>
<h3>Avståndsformeln</h3>
<p>Avståndet mellan punkterna $(x_1, y_1)$ och $(x_2, y_2)$ är</p>
$$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$
<h3>Mittpunktsformeln</h3>
<p>Mittpunkten mellan punkterna har koordinaterna</p>
$$\left(\frac{x_1 + x_2}{2},\ \frac{y_1 + y_2}{2}\right)$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Rita en rätvinklig triangel där sträckan mellan punkterna är hypotenusan. Den vågräta kateten är $x_2 - x_1$ lång och den lodräta $y_2 - y_1$ (räknat utan tecken). Pythagoras sats ger $d^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2$. Eftersom differenserna kvadreras spelar det ingen roll i vilken ordning du tar punkterna, eller om differensen blir negativ.</p><p>Mittpunktens $x$-koordinat ligger mitt emellan $x_1$ och $x_2$, och det är just medelvärdet av dem. Samma sak gäller $y$-koordinaten.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna avståndet mellan $(1, 2)$ och $(4, 6)$.</p><p>$\Delta x = 4 - 1 = 3$ och $\Delta y = 6 - 2 = 4$.</p><p>$d = \sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna avståndet mellan $(-3, 5)$ och $(2, -7)$.</p><p>$\Delta x = 2 - (-3) = 5$ och $\Delta y = -7 - 5 = -12$.</p><p>$d = \sqrt{5^2 + (-12)^2} = \sqrt{25 + 144} = \sqrt{169} = 13$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm mittpunkten mellan $(-3, 5)$ och $(2, -7)$.</p><p>$x = \frac{-3 + 2}{2} = \frac{-1}{2} = -0{,}5$</p><p>$y = \frac{5 + (-7)}{2} = \frac{-2}{2} = -1$</p><p>Mittpunkten har $x = -0{,}5$ och $y = -1$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Teckenfel när man drar bort ett negativt tal: $2 - (-3) = 5$, inte $-1$.</li>
<li>Att glömma roten på slutet, och svara med $d^2$ i stället för $d$.</li>
<li>Att ta differensen i mittpunktsformeln. Där ska koordinaterna <b>adderas</b>.</li></ul>`,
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
            teori: R`<p>I matematik måste man kunna säga exakt hur två påståenden hänger ihop. Det gör man med implikation och ekvivalens. Begreppen behövs bland annat när du löser ekvationer och när du läser eller skriver bevis.</p>
<h3>Implikation och ekvivalens</h3>
<ul><li><b>Implikation</b> $A \Rightarrow B$: om $A$ är sant så är $B$ sant. Utläses "$A$ medför $B$". Exempel: $x = 3 \Rightarrow x^2 = 9$.</li>
<li>Det omvända gäller inte alltid: $x^2 = 9$ betyder inte att $x = 3$ (det kan vara $-3$). Pilen kan då bara skrivas åt andra hållet: $x^2 = 9 \Leftarrow x = 3$.</li>
<li><b>Ekvivalens</b> $A \Leftrightarrow B$: implikationen gäller åt båda hållen. Exempel: $2x = 6 \Leftrightarrow x = 3$.</li></ul>
<h3>Sats, bevis och motexempel</h3>
<p>En <b>sats</b> är ett påstående som har bevisats. Ett <b>bevis</b> är en kedja av korrekta slutsatser från sådant man redan vet. Ett <b>motexempel</b> räcker för att visa att ett påstående är falskt.</p>
<div class="pl-why"><span class="lbl">Varför räcker ett motexempel, men inte tio exempel?</span><p>Ett påstående som "alla tal av en viss sort har en egenskap" säger något om <em>alla</em> tal. Ett enda tal som saknar egenskapen visar alltså att påståendet är falskt. Men även tusen exempel som stämmer bevisar inget, eftersom nästa tal skulle kunna vara ett undantag. Därför behövs ett allmänt resonemang, ett bevis.</p><p>Bevis som exempel: summan av två udda tal är jämn. Två udda tal kan skrivas $2m + 1$ och $2n + 1$, där $m$ och $n$ är heltal. Summan är $2m + 2n + 2 = 2(m + n + 1)$, som är delbar med $2$, alltså jämn. Resonemanget gäller för alla udda tal på en gång.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Vilken pil ska stå mellan $x^2 = 25$ och $x = 5$?</p><p>Om $x = 5$ så är $x^2 = 25$. Alltså gäller $x^2 = 25 \Leftarrow x = 5$.</p><p>Men $x^2 = 25$ kan också betyda $x = -5$, så $\Rightarrow$ gäller inte. Rätt pil är $\Leftarrow$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Vilken pil ska stå mellan $3x + 1 = 7$ och $x = 2$?</p><p>$3x + 1 = 7 \Leftrightarrow 3x = 6 \Leftrightarrow x = 2$. Varje steg går att vända (dra bort $1$, dela med $3$), så påståendena är ekvivalenta: $\Leftrightarrow$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Påstående: "Alla primtal är udda." Talet $2$ är ett primtal och jämnt. Det är ett motexempel, så påståendet är falskt.</p><p>b) "Om $n$ är delbart med $4$ så är $n$ jämnt" är sant, eftersom $n = 4k = 2 \cdot 2k$. Det omvända är falskt: $6$ är jämnt men inte delbart med $4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva $\Leftrightarrow$ fast bara en riktning gäller.</li>
<li>Att tro att ett exempel som stämmer bevisar ett påstående om alla tal.</li>
<li>Att välja ett "motexempel" som inte uppfyller villkoret, till exempel talet $9$ mot påståendet om primtal. $9$ är inget primtal och säger därför ingenting om påståendet.</li></ul>`,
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
            teori: R`<p>Medelvärdet säger var värdena ligger i genomsnitt, men inte hur utspridda de är. Det mäter <b>standardavvikelsen</b> $s$: ungefär hur långt värdena i genomsnitt ligger från medelvärdet $\bar x$. Stor standardavvikelse betyder stor spridning.</p>
<h3>Formeln (stickprov)</h3>
$$s = \sqrt{\frac{\sum (x_i - \bar x)^2}{n - 1}}$$
<ol><li>Beräkna medelvärdet $\bar x$.</li><li>Beräkna varje värdes avvikelse $x_i - \bar x$.</li><li>Kvadrera avvikelserna och summera.</li><li>Dela med $n - 1$, där $n$ är antalet värden.</li><li>Dra roten ur.</li></ol>
<p>Har man data för hela populationen delar man med $n$ i stället och skriver $\sigma$. I praktiken räknar man oftast med räknare eller kalkylprogram.</p>
<div class="pl-why"><span class="lbl">Varför ser formeln ut så?</span><p>Avvikelserna från medelvärdet summerar alltid till noll, eftersom de positiva och negativa tar ut varandra. Därför kvadrerar man dem, så att alla blir positiva. Till sist drar man roten ur, så att $s$ får samma enhet som värdena (till exempel cm i stället för $\text{cm}^2$).</p><p>Att man delar med $n - 1$ och inte $n$ för ett stickprov beror på att avvikelserna mäts från stickprovets eget medelvärde, som ligger närmare värdena än det okända sanna medelvärdet. Summan blir därför lite för liten, och $n - 1$ kompenserar för det.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $s$ för värdena $4,\ 6,\ 8$.</p><p>$\bar x = \frac{4 + 6 + 8}{3} = 6$. Avvikelser: $-2,\ 0,\ 2$. Kvadrater: $4,\ 0,\ 4$ med summan $8$.</p><p>$s = \sqrt{\frac{8}{3 - 1}} = \sqrt{4} = 2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $s$ för värdena $5,\ 6,\ 8,\ 9$ med två decimaler.</p><p>$\bar x = \frac{28}{4} = 7$. Avvikelser: $-2,\ -1,\ 1,\ 2$. Kvadrater: $4,\ 1,\ 1,\ 4$ med summan $10$.</p><p>$s = \sqrt{\frac{10}{4 - 1}} = \sqrt{\frac{10}{3}} \approx 1{,}83$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Jämför $9,\ 10,\ 11$ och $5,\ 10,\ 15$. Båda har medelvärdet $10$.</p><p>Första: kvadratsumman är $1 + 0 + 1 = 2$, så $s = \sqrt{\frac{2}{2}} = 1$.</p><p>Andra: kvadratsumman är $25 + 0 + 25 = 50$, så $s = \sqrt{\frac{50}{2}} = 5$.</p><p>Samma medelvärde, men den andra datamängden har fem gånger så stor spridning.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att kvadrera avvikelserna, eller att glömma roten på slutet.</li>
<li>Att dela med $n$ när uppgiften säger stickprov ($n - 1$).</li></ul>`,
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
            teori: R`<p>Många storheter, till exempel längder, vikter och mätfel, är ungefär <b>normalfördelade</b>. Det betyder att de flesta värdena ligger nära medelvärdet och att det blir allt ovanligare ju längre bort man kommer. Ritar man ett histogram får det formen av en symmetrisk klockkurva. Fördelningen bestäms helt av medelvärdet $\mu$ och standardavvikelsen $\sigma$.</p>
<h3>Tumregler</h3>
<ul><li>ca $68\,\%$ av värdena ligger inom $\mu \pm \sigma$</li><li>ca $95\,\%$ inom $\mu \pm 2\sigma$</li><li>ca $99{,}7\,\%$ inom $\mu \pm 3\sigma$</li></ul>
<p>Eftersom kurvan är symmetrisk kan man dela upp den i bitar. Från medelvärdet och åt ena hållet gäller:</p>
<table><tr><th>Intervall</th><th>Andel</th></tr>
<tr><td>$\mu$ till $\mu + \sigma$</td><td>$34\,\%$</td></tr>
<tr><td>$\mu + \sigma$ till $\mu + 2\sigma$</td><td>$13{,}5\,\%$</td></tr>
<tr><td>$\mu + 2\sigma$ till $\mu + 3\sigma$</td><td>$2{,}35\,\%$</td></tr>
<tr><td>över $\mu + 3\sigma$</td><td>$0{,}15\,\%$</td></tr></table>
<p>Samma andelar gäller på andra sidan om medelvärdet.</p>
<div class="pl-why"><span class="lbl">Varför kan man dela på två?</span><p>Andelarna motsvarar arean under kurvan. Kurvan är symmetrisk kring $\mu$, så hälften av allt ligger under medelvärdet och hälften över. Det som ligger utanför ett symmetriskt intervall fördelar sig därför lika på båda sidorna. Till exempel ligger $100 - 68 = 32\,\%$ utanför $\mu \pm \sigma$, och hälften av det, $16\,\%$, ligger ovanför $\mu + \sigma$. Tabellens $13{,}5\,\%$ får man som $\frac{95}{2} - \frac{68}{2} = 47{,}5 - 34$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Längden hos en grupp är normalfördelad med $\mu = 170$ cm och $\sigma = 10$ cm. Hur stor andel är mellan $160$ och $180$ cm?</p><p>$160 = 170 - 10$ och $180 = 170 + 10$, alltså $\mu \pm \sigma$. Andelen är ca $68\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Samma grupp. Hur stor andel är längre än $180$ cm?</p><p>Utanför $\mu \pm \sigma$ ligger $100 - 68 = 32\,\%$. Hälften ligger ovanför: $\frac{32}{2} = 16\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Hur stor andel är kortare än $150$ cm? $\;150 = 170 - 2 \cdot 10 = \mu - 2\sigma$. Utanför $\mu \pm 2\sigma$ ligger $5\,\%$, och hälften av det ligger under: $2{,}5\,\%$.</p><p>b) Hur stor andel är mellan $160$ och $190$ cm? Det är från $\mu - \sigma$ till $\mu + 2\sigma$: $\;34 + 34 + 13{,}5 = 81{,}5\,\%$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att dela med två när frågan bara gäller ena sidan.</li>
<li>Att räkna fel på hur många standardavvikelser gränsen ligger från medelvärdet. Räkna alltid ut $\frac{\text{gräns} - \mu}{\sigma}$ först.</li></ul>`,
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
