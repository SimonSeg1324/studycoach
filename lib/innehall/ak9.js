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
            teori: R`<p>En <b>funktion</b> är en regel som till varje $x$-värde ger <b>exakt ett</b> $y$-värde. Du kan tänka på den som en maskin: du stoppar in ett tal $x$, maskinen räknar enligt regeln och ut kommer ett tal $y$. Funktioner används för att beskriva samband, till exempel hur priset beror på antalet kilo eller hur sträckan beror på tiden.</p>
<h3>Skrivsätt</h3>
<p>Regeln kan skrivas $y = 2x + 1$ eller $f(x) = 2x + 1$. Båda betyder samma sak. Skrivsättet $f(x)$ läses "f av x".</p>
<ul><li>$f(3)$ betyder "funktionens värde när $x = 3$". Du byter ut varje $x$ mot $3$: $f(3) = 2\cdot 3 + 1 = 7$.</li>
<li>Det betyder att punkten $(3, 7)$ ligger på funktionens graf.</li>
<li>$f(3)$ betyder <b>inte</b> $f$ gånger $3$.</li></ul>
<h3>Värdetabell</h3>
<p>I en värdetabell räknar du ut $y$ för flera $x$-värden. Tabellen nedan gäller $y = 2x + 1$:</p>
<table><tr><th>$x$</th><td>$-1$</td><td>$0$</td><td>$1$</td><td>$2$</td><td>$3$</td></tr><tr><th>$y$</th><td>$-1$</td><td>$1$</td><td>$3$</td><td>$5$</td><td>$7$</td></tr></table>
<p>Varje kolumn är en punkt $(x, y)$ som du kan pricka in i ett koordinatsystem. Här ligger punkterna på en rät linje.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Att "sätta in" ett värde betyder bara att $x$ står för ett visst tal. Därför byter du ut $x$ mot talet och räknar med vanlig prioriteringsordning: först parenteser, sedan potenser, sedan multiplikation och division, sist addition och subtraktion.</p><p>Sätt alltid en <b>parentes</b> runt negativa tal som du sätter in. Det är skillnad på $(-3)^2 = (-3)\cdot(-3) = 9$ och $-3^2 = -(3\cdot 3) = -9$. Med parentesen får du rätt tecken.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = 3x - 4$. Beräkna $f(5)$.</p><p>Byt $x$ mot $5$: $f(5) = 3\cdot 5 - 4 = 15 - 4 = 11$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = -2x + 7$. Beräkna $f(-3)$.</p><p>Byt $x$ mot $(-3)$: $f(-3) = -2\cdot(-3) + 7$.</p><p>Minus gånger minus blir plus: $-2\cdot(-3) = 6$. Alltså $f(-3) = 6 + 7 = 13$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$f(x) = -2x^2 + 5$. Beräkna $f(-3)$.</p><p>Byt $x$ mot $(-3)$: $f(-3) = -2\cdot(-3)^2 + 5$.</p><p>Potensen först: $(-3)^2 = 9$.</p><p>Sedan multiplikationen: $-2\cdot 9 = -18$.</p><p>Sist additionen: $f(-3) = -18 + 5 = -13$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma parentesen runt ett negativt tal, så att $(-3)^2$ blir $-9$ i stället för $9$.</li>
<li>Att multiplicera innan man räknat ut potensen. I $-2x^2$ ska bara $x$ kvadreras, inte $-2x$.</li>
<li>Att tro att $f(3)$ betyder $f\cdot 3$.</li></ul>`,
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
            teori: R`<p>En rät linje i ett koordinatsystem kan alltid (om den inte är lodrät) skrivas på formen</p>
$$y = kx + m$$
<p>Formen kallas <b>räta linjens ekvation</b>. Med den kan du snabbt se hur linjen lutar och var den skär $y$-axeln, och du kan räkna ut vilken punkt som helst på linjen.</p>
<div class="pl-lab" data-lab="linje"><h3>k-värdet och m-värdet</h3>
<ul><li>$k$ är <b>lutningen</b> (riktningskoefficienten): hur mycket $y$ ändras när $x$ ökar med $1$. Är $k > 0$ lutar linjen uppåt, är $k < 0$ lutar den nedåt och är $k = 0$ är linjen vågrät.</li>
<li>$m$ är $y$-koordinaten där linjen skär $y$-axeln. Skärningspunkten är $(0, m)$.</li></ul></div>
<p>Har du två punkter $(x_1, y_1)$ och $(x_2, y_2)$ på linjen får du lutningen med</p>
$$k = \frac{y_2 - y_1}{x_2 - x_1} = \frac{\text{ändring i } y}{\text{ändring i } x}$$
<p>När du vet $k$ sätter du in en av punkterna i $y = kx + m$ och löser ut $m$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>På $y$-axeln är $x = 0$. Sätter du in $x = 0$ får du $y = k\cdot 0 + m = m$. Därför skär linjen $y$-axeln i $(0, m)$.</p><p>På en rät linje är lutningen lika stor överallt. Ökar $x$ med $1$ ökar $y$ med $k$, ökar $x$ med $2$ ökar $y$ med $2k$, och så vidare. Därför är ändringen i $y$ delad med ändringen i $x$ alltid lika med $k$, vilka två punkter du än väljer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Linjen $y = -3x + 5$. Vad är lutningen och var skär linjen $y$-axeln?</p><p>Talet framför $x$ är $k = -3$, så linjen lutar nedåt.</p><p>Sätt $x = 0$: $y = -3\cdot 0 + 5 = 5$. Linjen skär $y$-axeln i $(0, 5)$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En linje går genom $(1, 5)$ och $(3, 9)$. Bestäm $k$ och $m$.</p><p>$k = \dfrac{9 - 5}{3 - 1} = \dfrac{4}{2} = 2$, så linjen är $y = 2x + m$. Sätt in punkten $(1, 5)$:</p>$$\begin{aligned} 5 &= 2\cdot 1 + m && \text{räkna ut } 2\cdot 1\\ 5 &= 2 + m && \text{subtrahera 2 från båda sidor}\\ 3 &= m \end{aligned}$$<p>Linjen är $y = 2x + 3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En linje går genom $(-2, 7)$ och $(1, -2)$. Bestäm $k$ och $m$.</p><p>$k = \dfrac{-2 - 7}{1 - (-2)} = \dfrac{-9}{3} = -3$</p><p>Sätt in $(1, -2)$ i $y = -3x + m$: $-2 = -3\cdot 1 + m$, alltså $-2 = -3 + m$ och $m = -2 + 3 = 1$.</p><p>Linjen är $y = -3x + 1$.</p><p>Kontroll med den andra punkten: $-3\cdot(-2) + 1 = 6 + 1 = 7$. Stämmer!</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att ta punkterna i olika ordning i täljare och nämnare. Börjar du med punkt 2 uppe måste du börja med punkt 2 nere också.</li>
<li>Att glömma att $x_1$ kan vara negativ: $1 - (-2) = 3$, inte $-1$.</li>
<li>Att läsa fel när linjen är skriven i annan ordning. I $y = 4 - 2x$ är $k = -2$ och $m = 4$.</li></ul>`,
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
            teori: R`<p>Många mönster växer med lika mycket i varje steg, till exempel figurer av tändstickor eller talföljder som $5, 8, 11, 14, \dots$ En sådan talföljd kallas en <b>aritmetisk talföljd</b>. I stället för att räkna steg för steg fram till figur nummer $100$ tar man fram en <b>formel</b> för figur nummer $n$.</p>
<h3>Formeln</h3>
$$a_n = d \cdot n + c$$
<ul><li>$a_n$ är talet på plats nummer $n$ (eller antalet i figur nummer $n$).</li>
<li>$d$ är ökningen per steg, skillnaden mellan två tal som står bredvid varandra.</li>
<li>$c$ är ett fast tal som du får fram med hjälp av första talet: $c = a_1 - d$.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Varje steg lägger till $d$. Om du tänker dig en "figur noll" före den första har den $a_1 - d$ i sig, det är $c$. Figur nummer $n$ får man sedan genom att lägga till $d$ hela $n$ gånger: $a_n = c + d\cdot n$.</p><p>Exempel: $5, 8, 11, 14$ ökar med $3$. Figur noll skulle vara $5 - 3 = 2$. Figur $n$ blir $2 + 3n$, alltså $a_n = 3n + 2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Talföljden $5, 8, 11, 14, \dots$ Vilket tal står på plats $20$?</p><p>Ökningen är $d = 3$, så $a_n = 3n + c$.</p><p>Första talet: $3\cdot 1 + c = 5$, alltså $c = 2$ och $a_n = 3n + 2$.</p><p>$a_{20} = 3\cdot 20 + 2 = 60 + 2 = 62$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Talföljden $3, 7, 11, 15, \dots$ Vilket tal står på plats $50$?</p><p>Ökningen är $d = 4$, så $a_n = 4n + c$.</p><p>Första talet: $4\cdot 1 + c = 3$, alltså $c = 3 - 4 = -1$ och $a_n = 4n - 1$.</p><p>Kontroll: $a_2 = 4\cdot 2 - 1 = 7$. Stämmer.</p><p>$a_{50} = 4\cdot 50 - 1 = 200 - 1 = 199$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Man bygger kvadrater i en rad med tändstickor. Figur $1$ (en kvadrat) har $4$ stickor, figur $2$ har $7$ och figur $3$ har $10$. Hur många stickor behövs till figur $100$?</p><p>Varje ny kvadrat kräver $3$ nya stickor, eftersom den delar en sida med kvadraten bredvid. Alltså $d = 3$.</p><p>$3\cdot 1 + c = 4$ ger $c = 1$, så $a_n = 3n + 1$.</p><p>$a_{100} = 3\cdot 100 + 1 = 301$ stickor.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera första talet med $n$. I exempel 1 är $a_{20}$ inte $20 \cdot 5 = 100$.</li>
<li>Att glömma $c$ och bara räkna $d\cdot n$.</li>
<li>Att inte kontrollera formeln. Sätt alltid in $n = 1$ och $n = 2$ och se att du får de två första talen.</li></ul>`,
            uppg: [
              function () {
                var d = rnd(2, 7), c = rnd(-3, 6), seq = [1, 2, 3, 4].map(function (n) { return d * n + c; }), N = pick([10, 15, 20, 25, 50, 100]), s = d * N + c;
                return { q: R`Talföljden börjar $${seq.join(',\\ ')},\ \dots$ Vilket tal står på plats nummer $${N}$?`, svar: [{ v: s }], format: HELTAL, tips: R`Talföljden ökar med $${d}$ varje steg. Skriv en formel $a_n = ${d}n + c$.`, losning: steg([R`Ökningen är $${d}$, så $a_n = ${d}n + c$.`, R`$a_1 = ${seq[0]}$ ger $${d} + c = ${seq[0]}$, alltså $c = ${c}$.`, R`$a_n = ${H.poly([d, c], 'n')}$`, R`$a_{${N}} = ${d}\cdot${N} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${s}$`]) };
              }
            ]
          },
          {
            id: 'ekvationssystem', namn: 'Ekvationssystem', kort: 'Två ekvationer, två obekanta.', sok: 'substitutionsmetoden additionsmetoden',
            teori: R`<p>Ett <b>ekvationssystem</b> är två ekvationer med två obekanta, oftast $x$ och $y$, som ska gälla <b>samtidigt</b>. Lösningen är det talpar $(x, y)$ som gör att båda ekvationerna stämmer. Ekvationssystem används när man har två villkor, till exempel "två saker kostar tillsammans 50 kr och den ena kostar 10 kr mer än den andra".</p>
<h3>Substitutionsmetoden</h3>
<ol><li>Lös ut en av variablerna ur en ekvation (ofta står den redan utlöst, som $y = 2x + 1$).</li>
<li>Sätt in (substituera) uttrycket i den andra ekvationen. Sätt parentes runt det!</li>
<li>Nu finns bara en obekant kvar. Lös ekvationen.</li>
<li>Sätt in värdet i den första ekvationen och räkna ut den andra variabeln.</li>
<li>Kontrollera genom att sätta in båda värdena i båda ekvationerna.</li></ol>
<h3>Additionsmetoden</h3>
<p>Om man adderar ekvationerna och en variabel försvinner kan man använda additionsmetoden. Exempel: $x + y = 7$ och $x - y = 1$. Addera leden: $2x = 8$, så $x = 4$ och $y = 7 - 4 = 3$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Eftersom båda ekvationerna ska gälla samtidigt betyder $y$ samma tal i båda. Säger första ekvationen att $y$ är lika med $2x + 1$ kan vi därför byta ut $y$ mot $2x + 1$ i den andra. Då får vi en vanlig ekvation med bara $x$.</p><p>Grafiskt är varje ekvation en rät linje. Lösningen är punkten där linjerna <b>skär varandra</b>, den enda punkt som ligger på båda linjerna.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span>$$\begin{cases} y = 2x + 1 \\ x + y = 7 \end{cases}$$<p>Sätt in $y = 2x + 1$ i andra ekvationen: $x + (2x + 1) = 7$.</p><p>Förenkla: $3x + 1 = 7$, så $3x = 6$ och $x = 2$.</p><p>Första ekvationen: $y = 2\cdot 2 + 1 = 5$.</p><p>Kontroll: $2 + 5 = 7$. Lösningen är $x = 2$, $y = 5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span>$$\begin{cases} y = 3x - 2 \\ 3x + 2y = 14 \end{cases}$$<p>Sätt in: $3x + 2(3x - 2) = 14$.</p><p>Multiplicera in: $3x + 6x - 4 = 14$, alltså $9x - 4 = 14$.</p><p>$9x = 18$, så $x = 2$.</p><p>$y = 3\cdot 2 - 2 = 4$.</p><p>Kontroll: $3\cdot 2 + 2\cdot 4 = 6 + 8 = 14$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span>$$\begin{cases} y = -x + 4 \\ 2x - 3y = 13 \end{cases}$$<p>Sätt in: $2x - 3(-x + 4) = 13$.</p><p>Se upp med minustecknet: $-3\cdot(-x) = 3x$ och $-3\cdot 4 = -12$. Det ger $2x + 3x - 12 = 13$.</p><p>$5x - 12 = 13$, så $5x = 25$ och $x = 5$.</p><p>$y = -5 + 4 = -1$.</p><p>Kontroll: $2\cdot 5 - 3\cdot(-1) = 10 + 3 = 13$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma parentesen när man sätter in, så att bara första termen multipliceras.</li>
<li>Teckenfel när det står minus framför parentesen: $-3(-x + 4) = 3x - 12$.</li>
<li>Att sluta efter att ha hittat $x$. Lösningen är ett talpar, så du måste också ta fram $y$.</li></ul>`,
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
            teori: R`<p><b>Pythagoras sats</b> beskriver sambandet mellan sidorna i en <b>rätvinklig triangel</b>. Med den kan du räkna ut den tredje sidan när du vet två av sidorna. Den används till exempel för att räkna ut diagonalen i en rektangel eller hur långt det är "fågelvägen".</p>
<h3>Namn på sidorna</h3>
<p>De två sidorna som bildar den räta vinkeln kallas <b>kateter</b> ($a$ och $b$). Den längsta sidan, mitt emot den räta vinkeln, är <b>hypotenusan</b> ($c$).</p>
<h3>Satsen</h3>
$$a^2 + b^2 = c^2$$
<ul><li>Söker du hypotenusan: $c = \sqrt{a^2 + b^2}$.</li>
<li>Söker du en katet: $b^2 = c^2 - a^2$, alltså $b = \sqrt{c^2 - a^2}$.</li></ul>
<p>Det omvända gäller också: om sidorna i en triangel uppfyller $a^2 + b^2 = c^2$ så är triangeln rätvinklig.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Rita en stor kvadrat med sidan $a + b$. Lägg in fyra likadana rätvinkliga trianglar med kateterna $a$ och $b$ på två olika sätt.</p><p><b>Sätt 1:</b> en triangel i varje hörn, så att hypotenusorna bildar en lutande kvadrat i mitten. Den tomma ytan är en kvadrat med sidan $c$, alltså arean $c^2$.</p><p><b>Sätt 2:</b> trianglarna parvis så att de bildar två rektanglar. Då blir det kvar två tomma kvadrater med sidorna $a$ och $b$, alltså arean $a^2 + b^2$.</p><p>Den stora kvadraten och de fyra trianglarna är desamma i båda fallen, så den tomma ytan måste vara lika stor: $a^2 + b^2 = c^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Kateterna är $6$ cm och $8$ cm. Hur lång är hypotenusan?</p><p>$c^2 = 6^2 + 8^2 = 36 + 64 = 100$</p><p>$c = \sqrt{100} = 10$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Hypotenusan är $13$ cm och ena kateten $5$ cm. Hur lång är den andra kateten?</p><p>$5^2 + b^2 = 13^2$, alltså $25 + b^2 = 169$.</p><p>$b^2 = 169 - 25 = 144$</p><p>$b = \sqrt{144} = 12$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Kateterna är $4$ m och $7$ m. Hur lång är hypotenusan? Avrunda till en decimal.</p><p>$c^2 = 4^2 + 7^2 = 16 + 49 = 65$</p><p>$c = \sqrt{65} \approx 8{,}06$, alltså $c \approx 8{,}1$ m.</p><p>Rimlighet: hypotenusan ska vara längre än den längsta kateten ($7$ m) men kortare än $4 + 7 = 11$ m. Det stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera när man söker en katet. Då ska du <b>subtrahera</b>: $b^2 = c^2 - a^2$.</li>
<li>Att glömma att dra roten ur på slutet.</li>
<li>Att tro att $c = a + b$. I exempel 1 är $c = 10$, inte $14$.</li></ul>`,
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
            teori: R`<p>Två figurer är <b>likformiga</b> om de har exakt samma form men kanske olika storlek. Det betyder att alla motsvarande vinklar är lika stora och att alla sidor har förstorats (eller förminskats) med samma faktor, <b>skalfaktorn</b> $k$. Likformighet används i kartor, ritningar, modeller och när man förstorar bilder.</p>
<h3>Skalfaktor och skala</h3>
<ul><li>Skalfaktorn får du genom att dela en sida i den stora figuren med motsvarande sida i den lilla: $k = \dfrac{\text{stor sida}}{\text{liten sida}}$.</li>
<li><b>Skala</b> $1:500$ betyder att $1$ cm på ritningen är $500$ cm i verkligheten. Det är en förminskning.</li>
<li>Skala $5:1$ betyder att $5$ cm på bilden är $1$ cm i verkligheten. Det är en förstoring.</li></ul>
<p>Kom ihåg enheterna: $100$ cm $= 1$ m och $1000$ m $= 1$ km.</p>
<h3>Area och volym</h3>
<div class="pl-box"><b>Area och volym</b>Om längderna förstoras $k$ gånger blir arean $k^2$ gånger större och volymen $k^3$ gånger större.</div>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Tänk på en rektangel med sidorna $a$ och $b$. Arean är $a\cdot b$. Förstoras båda sidorna $k$ gånger blir arean $ka \cdot kb = k^2\cdot ab$. Arean har alltså blivit $k^2$ gånger större, eftersom <b>två</b> längder har förstorats.</p><p>För en låda med sidorna $a$, $b$ och $c$ förstoras <b>tre</b> längder: $ka\cdot kb\cdot kc = k^3\cdot abc$. Därför växer volymen med $k^3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En karta har skalan $1:2000$. En sträcka är $7$ cm på kartan. Hur lång är den i verkligheten?</p><p>$7\cdot 2000 = 14\,000$ cm</p><p>$14\,000$ cm $= 140$ m (dela med $100$).</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Två trianglar är likformiga. I den lilla är två sidor $4$ cm och $6$ cm. I den stora är sidan som motsvarar $4$ cm lika med $12$ cm. Hur lång är sidan som motsvarar $6$ cm?</p><p>Skalfaktor: $k = \dfrac{12}{4} = 3$</p><p>$6\cdot 3 = 18$ cm</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En figur med arean $5\ \text{cm}^2$ förstoras så att alla längder blir $3$ gånger så stora. Vilken area får den stora figuren?</p><p>Areaskalan är $3^2 = 9$.</p><p>$5\cdot 9 = 45\ \text{cm}^2$</p><p>Obs! Svaret är inte $5 \cdot 3 = 15\ \text{cm}^2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera arean med $k$ i stället för $k^2$.</li>
<li>Att glömma att byta enhet, till exempel svara i cm när frågan gäller meter.</li>
<li>Att dela åt fel håll när man räknar skalfaktorn. Den stora figuren ska ha de större sidorna.</li></ul>`,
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
            teori: R`<p>När du sätter in pengar på ett sparkonto betalar banken dig <b>ränta</b>, en viss procent av beloppet per år. Räntan i procent kallas <b>räntesats</b>. När du lånar pengar är det tvärtom: då betalar du ränta till banken.</p>
<h3>Ränta under ett år</h3>
$$\text{ränta} = \text{räntesats} \cdot \text{belopp}$$
<p>$3\,\%$ ränta på $5000$ kr ger $0{,}03\cdot 5000 = 150$ kr på ett år.</p>
<h3>Ränta på ränta</h3>
<p>Låter du räntan stå kvar på kontot får du nästa år ränta även på den. Med $3\,\%$ ränta blir beloppet $103\,\%$ av det förra varje år, alltså multipliceras det med <b>förändringsfaktorn</b> $1{,}03$. Efter $n$ år har du</p>
$$\text{slutbelopp} = \text{startbelopp} \cdot 1{,}03^n$$
<p>Generellt: med räntesatsen $p\,\%$ är förändringsfaktorn $1 + \frac{p}{100}$. Till exempel ger $4\,\%$ faktorn $1{,}04$ och $5\,\%$ faktorn $1{,}05$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Varje år blir det nya beloppet det gamla plus räntan: $B + 0{,}03B = 1{,}03B$. Nästa år multiplicerar du igen med $1{,}03$, och så vidare. Efter $n$ år har du multiplicerat med $1{,}03$ hela $n$ gånger, och det skrivs $1{,}03^n$.</p><p>Eftersom räntan varje år räknas på ett större belopp växer pengarna lite snabbare för varje år. Det är därför ränta på ränta ger mer än att bara lägga till samma ränta varje år.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Du sätter in $5000$ kr med $3\,\%$ årsränta. Hur mycket ränta får du efter ett år?</p><p>$3\,\% = 0{,}03$</p><p>$0{,}03\cdot 5000 = 150$ kr</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$5000$ kr står i $3$ år med $4\,\%$ årsränta. Räkna år för år och jämför med formeln.</p><p>År 1: $5000\cdot 1{,}04 = 5200$ kr</p><p>År 2: $5200\cdot 1{,}04 = 5408$ kr</p><p>År 3: $5408\cdot 1{,}04 = 5624{,}32$ kr</p><p>Med formeln direkt: $5000\cdot 1{,}04^3 = 5624{,}32 \approx 5624$ kr.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$10\,000$ kr står i $8$ år med $5\,\%$ årsränta. Hur mycket finns på kontot? Avrunda till hela kronor.</p><p>Förändringsfaktor: $1{,}05$</p><p>$10\,000\cdot 1{,}05^8 \approx 14\,774{,}55 \approx 14\,775$ kr</p><p>Jämför: utan ränta på ränta hade du fått $500$ kr per år, alltså $10\,000 + 8\cdot 500 = 14\,000$ kr. Ränta på ränta gav ungefär $775$ kr mer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva förändringsfaktorn $1{,}3$ för $3\,\%$. Rätt är $1{,}03$.</li>
<li>Att räkna $5000\cdot 1{,}04\cdot 3$ i stället för $5000\cdot 1{,}04^3$.</li>
<li>Att svara med bara räntan när frågan gäller hela beloppet på kontot, eller tvärtom.</li></ul>`,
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
            teori: R`<p>När du drar kulor ur en påse (eller kort ur en kortlek) kan du antingen lägga tillbaka det du drog eller inte. Drar du <b>utan återläggning</b> ändras sannolikheterna i andra draget, eftersom det finns en kula mindre i påsen. Händelserna är då <b>beroende</b> av varandra.</p>
<h3>Så räknar du</h3>
<ul><li>Sannolikheten för ett utfall är $\dfrac{\text{antal gynnsamma}}{\text{antal möjliga}}$.</li>
<li>För två drag efter varandra <b>multiplicerar</b> du sannolikheterna.</li>
<li>I andra draget har både täljaren (om du drog en kula av samma färg) och nämnaren minskat med $1$.</li>
<li>Om flera vägar i ett träddiagram leder till det du söker <b>adderar</b> du deras sannolikheter.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Tänk dig att du gör försöket väldigt många gånger. I $\frac35$ av försöken blir första kulan röd. Av <b>de</b> försöken blir andra kulan röd i $\frac24$ av fallen, eftersom det då finns $2$ röda kvar av $4$ kulor. Andelen där båda blir röda är alltså $\frac24$ av $\frac35$, och "av" betyder gånger: $\frac35\cdot\frac24$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En påse har $3$ röda och $2$ blå kulor. Du drar två utan återläggning. Vad är sannolikheten att båda är röda?</p><p>Första kulan röd: $\frac35$. Då finns $2$ röda av $4$ kvar.</p><p>Andra kulan röd: $\frac24$.</p><p>$P = \dfrac35\cdot\dfrac24 = \dfrac{6}{20} = \dfrac{3}{10}$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En påse har $4$ röda och $5$ blå kulor. Vad är sannolikheten att båda är blå?</p><p>Totalt $9$ kulor. Första blå: $\frac59$.</p><p>Kvar: $4$ blå av $8$. Andra blå: $\frac48$.</p><p>$P = \dfrac59\cdot\dfrac48 = \dfrac{20}{72} = \dfrac{5}{18}$</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Samma påse som i exempel 1 ($3$ röda, $2$ blå). Vad är sannolikheten att få en kula av varje färg?</p><p>Det finns två vägar i träddiagrammet:</p><p>Röd sedan blå: $\frac35\cdot\frac24 = \frac{6}{20}$</p><p>Blå sedan röd: $\frac25\cdot\frac34 = \frac{6}{20}$</p><p>Addera: $P = \dfrac{6}{20} + \dfrac{6}{20} = \dfrac{12}{20} = \dfrac35$</p><p>Kontroll: röd-röd $\frac{6}{20}$, blå-blå $\frac25\cdot\frac14 = \frac{2}{20}$. Alla fyra vägar tillsammans: $\frac{6 + 6 + 6 + 2}{20} = 1$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att nämnaren minskar i andra draget, alltså räkna $\frac35\cdot\frac35$ som om kulan lades tillbaka.</li>
<li>Att minska täljaren fast första kulan hade en annan färg.</li>
<li>Att inte förkorta svaret.</li></ul>`,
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
            teori: R`<p>Medelvärde och median säger var värdena ligger "i mitten". Men två grupper kan ha samma medelvärde och ändå vara mycket olika: i den ena ligger alla nära varandra, i den andra är de utspridda. För att beskriva det använder man <b>spridningsmått</b>.</p>
<h3>Variationsbredd</h3>
$$\text{variationsbredd} = \text{största värdet} - \text{minsta värdet}$$
<h3>Kvartiler och kvartilavstånd</h3>
<ol><li>Sortera värdena i storleksordning.</li>
<li>Dela dem i en nedre och en övre halva. (Är antalet udda räknar man vanligen inte med medianen i någon av halvorna.)</li>
<li><b>Nedre kvartilen</b> är medianen av den nedre halvan, <b>övre kvartilen</b> är medianen av den övre halvan.</li>
<li>$\text{kvartilavstånd} = \text{övre kvartil} - \text{nedre kvartil}$</li></ol>
<p>Kvartilerna delar värdena i fyra lika stora delar. Minsta värdet, nedre kvartilen, medianen, övre kvartilen och största värdet ritas i ett <b>lådagram</b>.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Variationsbredden använder bara de två mest extrema värdena. Ett enda ovanligt värde (ett så kallat extremvärde) kan därför göra den mycket stor.</p><p>Mellan nedre och övre kvartilen ligger den <b>mittersta hälften</b> av värdena. Kvartilavståndet mäter alltså hur utspridd mitten är och påverkas inte av ett enstaka extremt värde. Byter du till exempel det största värdet mot ett jättestort tal ändras variationsbredden mycket, men kvartilavståndet är oftast detsamma.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm variationsbredden för $12,\ 5,\ 30,\ 18,\ 9,\ 21$.</p><p>Största värdet: $30$. Minsta värdet: $5$.</p><p>Variationsbredd: $30 - 5 = 25$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm kvartilavståndet för $4,\ 9,\ 15,\ 7,\ 22,\ 11$.</p><p>Sortera: $4,\ 7,\ 9,\ 11,\ 15,\ 22$</p><p>Nedre halvan $4,\ 7,\ 9$ har medianen $7$. Övre halvan $11,\ 15,\ 22$ har medianen $15$.</p><p>Kvartilavstånd: $15 - 7 = 8$</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm kvartilavståndet för $3,\ 17,\ 8,\ 25,\ 12,\ 6,\ 20,\ 14$.</p><p>Sortera: $3,\ 6,\ 8,\ 12,\ 14,\ 17,\ 20,\ 25$</p><p>Nedre halvan: $3,\ 6,\ 8,\ 12$. Medianen ligger mitt emellan $6$ och $8$: $\frac{6 + 8}{2} = 7$.</p><p>Övre halvan: $14,\ 17,\ 20,\ 25$. Medianen: $\frac{17 + 20}{2} = 18{,}5$.</p><p>Kvartilavstånd: $18{,}5 - 7 = 11{,}5$</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att sortera värdena först.</li>
<li>Att ta det mittersta talet i en halva med jämnt antal värden. Då ska du ta medelvärdet av de två mittersta.</li>
<li>Att blanda ihop variationsbredd (största minus minsta) med kvartilavstånd (övre minus nedre kvartil).</li></ul>`,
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
