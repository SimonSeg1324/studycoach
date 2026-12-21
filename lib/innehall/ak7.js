(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';

  Plugga.kurs({
    id: 'ak7', kort: 'Åk 7', namn: 'Årskurs 7', grupp: 'hs',
    beskr: 'Negativa tal, bråk, procent, uttryck, ekvationer, geometri och statistik.',
    omraden: [
      {
        id: 'tal', namn: 'Tal och räkning', beskr: 'Negativa tal, räkneordning, bråk och decimaltal.',
        moment: [
          {
            id: 'negativa-tal', namn: 'Negativa tal', kort: 'Räkna med tal under noll.', sok: 'minus tallinje',
            teori: R`<p><b>Negativa tal</b> är tal som är mindre än noll. Du stöter på dem när temperaturen är under nollan, när ett konto har en skuld eller när något ligger under havsytan. På tallinjen ligger de negativa talen till vänster om noll. Ju längre till vänster ett tal ligger, desto mindre är det: $-3$ är mindre än $-1$, vilket skrivs $-3 < -1$.</p>
<h3>Addition och subtraktion</h3>
<ul><li><b>Addera ett negativt tal</b> är samma sak som att subtrahera: $5 + (-2) = 5 - 2 = 3$.</li>
<li><b>Subtrahera ett negativt tal</b> är samma sak som att addera: $5 - (-2) = 5 + 2 = 7$.</li></ul>
<p>Kort sagt: två olika tecken i rad ($+-$ eller $-+$) blir minus, och två minustecken i rad ($--$) blir plus.</p>
<div class="pl-lab" data-lab="tallinje"></div>
<h3>Multiplikation och division</h3>
<p>Räkna först ut svaret utan tecken. Bestäm sedan tecknet: <b>lika tecken ger plus, olika tecken ger minus</b>.</p>
<ul><li>$(-4)\cdot(-3) = 12$ (lika tecken, plus)</li>
<li>$4 \cdot (-3) = -12$ (olika tecken, minus)</li>
<li>$\dfrac{-12}{3} = -4$ (olika tecken, minus)</li>
<li>$\dfrac{-12}{-3} = 4$ (lika tecken, plus)</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Subtraktion:</b> Titta på mönstret $5 - 2 = 3$, $5 - 1 = 4$, $5 - 0 = 5$. Varje gång talet vi drar bort minskar med $1$ blir svaret $1$ större. Fortsätter mönstret får vi $5 - (-1) = 6$ och $5 - (-2) = 7$. Att dra bort ett negativt tal ger alltså samma resultat som att addera.</p><p><b>Multiplikation:</b> $3 \cdot (-4)$ betyder $(-4) + (-4) + (-4) = -12$, så positivt gånger negativt blir negativt. Titta sedan på mönstret $2 \cdot (-3) = -6$, $1 \cdot (-3) = -3$, $0 \cdot (-3) = 0$. Svaret ökar med $3$ för varje steg, så nästa steg måste bli $(-1)\cdot(-3) = 3$ och sedan $(-2)\cdot(-3) = 6$. Negativt gånger negativt blir alltså positivt. Division är multiplikation baklänges, så samma teckenregel gäller där.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $-4 + (-7)$.</p>$$\begin{aligned} -4 + (-7) && \text{plus och minus i rad blir minus}\\ {}= -4 - 7 && \text{gå 7 steg åt vänster från } -4\\ {}= -11 \end{aligned}$$</div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $-6 - (-9)$.</p>$$\begin{aligned} -6 - (-9) && \text{två minustecken i rad blir plus}\\ {}= -6 + 9 && \text{gå 9 steg åt höger från } -6\\ {}= 3 \end{aligned}$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $(-5)\cdot(-6)$ och $\dfrac{-48}{6}$.</p><p>Utan tecken: $5 \cdot 6 = 30$. Båda talen är negativa (lika tecken), så $(-5)\cdot(-6) = 30$.</p><p>Utan tecken: $48 / 6 = 8$. Täljaren är negativ och nämnaren positiv (olika tecken), så $\dfrac{-48}{6} = -8$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att $-3 - 5$ blir $2$ eller $-2$. Rätt svar är $-8$: du startar på $-3$ och går ytterligare $5$ steg åt vänster.</li>
<li>Att använda teckenregeln för multiplikation på addition. Regeln "minus gånger minus blir plus" gäller bara multiplikation och division, inte $-3 - 5$.</li>
<li>Att tro att $-8$ är större än $-2$ för att $8$ är större än $2$. På tallinjen ligger $-8$ längre till vänster, så $-8 < -2$.</li></ul>`,
            uppg: [
              function () {
                var t = pick(['+', '-', '*', '/']), a, b, s, sol;
                if (t === '+') { a = nz(-12, 12); b = rnd(-12, -1); s = a + b; sol = steg([R`Att addera ett negativt tal är samma sak som att subtrahera: $${num(a)} + (${num(b)}) = ${num(a)} - ${num(-b)}$.`, R`$${num(a)} - ${num(-b)} = ${num(s)}$`]); return { q: R`Beräkna $${num(a)} + (${num(b)})$.`, svar: [{ v: s }], format: HELTAL, tips: 'Plus minus blir minus.', losning: sol }; }
                if (t === '-') { a = nz(-12, 12); b = rnd(-12, -1); s = a - b; sol = steg([R`Två minustecken i rad blir plus: $${num(a)} - (${num(b)}) = ${num(a)} + ${num(-b)}$.`, R`$${num(a)} + ${num(-b)} = ${num(s)}$`]); return { q: R`Beräkna $${num(a)} - (${num(b)})$.`, svar: [{ v: s }], format: HELTAL, tips: 'Minus minus blir plus.', losning: sol }; }
                if (t === '*') { a = nz(-9, 9); b = rnd(-9, -2); s = a * b; return { q: R`Beräkna $${par(a)} \cdot (${num(b)})$.`, svar: [{ v: s }], format: HELTAL, tips: 'Räkna först utan tecken. Lika tecken ger plus, olika tecken ger minus.', losning: steg([R`Utan tecken: $${Math.abs(a)} \cdot ${Math.abs(b)} = ${Math.abs(s)}$.`, (a < 0 ? 'Båda talen är negativa (lika tecken), så svaret blir positivt.' : 'Talen har olika tecken, så svaret blir negativt.'), R`Svar: $${num(s)}$`]) }; }
                b = nz(-9, 9); s = nz(-9, 9); a = b * s;
                return { q: R`Beräkna $\dfrac{${num(a)}}{${num(b)}}$.`, svar: [{ v: s }], format: HELTAL, tips: 'Samma teckenregel som för multiplikation.', losning: steg([R`Utan tecken: $${Math.abs(a)} / ${Math.abs(b)} = ${Math.abs(s)}$.`, ((a < 0) === (b < 0) ? 'Lika tecken ger plus.' : 'Olika tecken ger minus.'), R`Svar: $${num(s)}$`]) };
              }
            ]
          },
          {
            id: 'rakneordning', namn: 'Räkneordning', kort: 'Vilket räknesätt kommer först?', sok: 'prioriteringsregler parentes',
            teori: R`<p>När ett uttryck innehåller flera räknesätt kan man få olika svar beroende på vad man räknar först. För att alla ska få samma svar finns <b>prioriteringsregler</b> som bestämmer i vilken ordning man räknar.</p>
<h3>Räkneordningen</h3>
<ol><li><b>Parenteser</b> räknas först.</li><li><b>Potenser</b>, till exempel $2^3$.</li><li><b>Multiplikation och division</b>, i den ordning de står från vänster till höger.</li><li><b>Addition och subtraktion</b>, i den ordning de står från vänster till höger.</li></ol>
<p>Multiplikation och division är lika viktiga. Det är alltså inte så att multiplikation alltid kommer före division, utan du tar dem från vänster. Samma sak gäller för addition och subtraktion.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Multiplikation är ett kortare sätt att skriva upprepad addition. I $4 + 3 \cdot 5$ betyder $3 \cdot 5$ tre femmor: $4 + 5 + 5 + 5 = 19$. Produkten $3 \cdot 5$ hör ihop som ett paket och räknas därför först. Vill man att additionen ska göras först sätter man en parentes: $(4 + 3)\cdot 5 = 7 \cdot 5 = 35$.</p><p>Regeln "från vänster" behövs för att undvika olika svar: $20 - 5 - 3 = 15 - 3 = 12$. Räknar man i stället $5 - 3$ först blir det $20 - 2 = 18$, vilket är fel.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $4 + 3 \cdot 5$ och $(4 + 3)\cdot 5$.</p><p>Utan parentes kommer multiplikationen först: $4 + 3 \cdot 5 = 4 + 15 = 19$.</p><p>Med parentes räknas parentesen först: $(4 + 3)\cdot 5 = 7 \cdot 5 = 35$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $6 \cdot 7 - 4 \cdot 5$.</p><p>Båda multiplikationerna först: $6 \cdot 7 = 42$ och $4 \cdot 5 = 20$.</p><p>Sedan subtraktionen: $42 - 20 = 22$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $5 \cdot 4 - 36 / 9 + 2^3$.</p><p>Potensen först: $2^3 = 8$.</p><p>Sedan multiplikation och division: $5 \cdot 4 = 20$ och $36 / 9 = 4$. Uttrycket blir $20 - 4 + 8$.</p><p>Sist addition och subtraktion från vänster: $20 - 4 = 16$ och $16 + 8 = 24$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att räkna rakt från vänster till höger: $4 + 3 \cdot 5$ blir då $7 \cdot 5 = 35$, vilket är fel.</li>
<li>Att räkna addition före subtraktion: $20 - 4 + 8$ är $24$, inte $20 - 12 = 8$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 3), a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9), d = rnd(2, 6), s, q, l;
                if (t === 0) { s = a + b * c; q = R`$${a} + ${b} \cdot ${c}$`; l = [R`Multiplikation först: $${b}\cdot${c} = ${b * c}$.`, R`Sedan addition: $${a} + ${b * c} = ${s}$.`]; }
                else if (t === 1) { s = (a + b) * c; q = R`$(${a} + ${b}) \cdot ${c}$`; l = [R`Parentesen först: $${a} + ${b} = ${a + b}$.`, R`Sedan $${a + b} \cdot ${c} = ${s}$.`]; }
                else if (t === 2) { s = a * b - c * d; q = R`$${a} \cdot ${b} - ${c} \cdot ${d}$`; l = [R`Båda multiplikationerna först: $${a}\cdot${b} = ${a * b}$ och $${c}\cdot${d} = ${c * d}$.`, R`Sedan $${a * b} - ${c * d} = ${num(s)}$.`]; }
                else { var e = c * d; s = a * 4 - e / d; q = R`$${a} \cdot 4 - ${e} / ${d}$`; l = [R`Multiplikation och division först: $${a}\cdot 4 = ${4 * a}$ och $${e}/${d} = ${c}$.`, R`Sedan $${4 * a} - ${c} = ${s}$.`]; }
                return { q: 'Beräkna ' + q + '.', svar: [{ v: s }], format: HELTAL, tips: 'Parenteser först, sedan gånger och delat, sist plus och minus.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'brak', namn: 'Bråk', kort: 'Förlänga, förkorta och addera bråk.', sok: 'täljare nämnare minsta gemensamma nämnare',
            teori: R`<p>Ett <b>bråk</b> beskriver en del av en helhet. I bråket $\frac{a}{b}$ kallas $a$ för <b>täljaren</b> och $b$ för <b>nämnaren</b>. Nämnaren talar om hur många lika stora delar helheten är delad i, och täljaren räknar hur många sådana delar man har. $\frac{3}{4}$ av en pizza betyder att pizzan är delad i $4$ lika stora bitar och att du tar $3$ av dem.</p>
<h3>Förlänga och förkorta</h3>
<p>Man kan <b>förlänga</b> ett bråk genom att multiplicera täljare och nämnare med samma tal, och <b>förkorta</b> genom att dividera täljare och nämnare med samma tal. Bråkets värde ändras inte.</p>
$$\frac{2}{3} = \frac{2 \cdot 4}{3 \cdot 4} = \frac{8}{12} \qquad \frac{8}{12} = \frac{8 / 4}{12 / 4} = \frac{2}{3}$$
<p>Ett bråk är <b>förkortat så långt det går</b> när täljare och nämnare inte längre har någon gemensam delare större än $1$.</p>
<h3>Addition och subtraktion</h3>
<p>För att addera eller subtrahera bråk måste de ha <b>samma nämnare</b>. Förläng bråken till en gemensam nämnare. Sedan adderar (eller subtraherar) du täljarna, medan nämnaren är kvar som den är.</p>
<p>En gemensam nämnare är ett tal som båda nämnarna går jämnt upp i. Produkten av nämnarna fungerar alltid, men det blir enklast med den <b>minsta gemensamma nämnaren</b>. Leta bland multiplerna av den största nämnaren: för nämnarna $4$ och $6$ provar du $6, 12, \ldots$ och ser att $12$ fungerar.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Förlänga:</b> Om varje tredjedel av en pizza delas i $4$ mindre bitar blir det $12$ bitar totalt, och dina $2$ tredjedelar blir $2 \cdot 4 = 8$ bitar. Du har lika mycket pizza som förut: $\frac{2}{3} = \frac{8}{12}$. Att multiplicera täljare och nämnare med $4$ är samma sak som att multiplicera med $\frac{4}{4} = 1$, och det ändrar inte värdet.</p><p><b>Samma nämnare:</b> Man kan bara lägga ihop bitar som är lika stora. En fjärdedel och en tredjedel är olika stora bitar. Gör man om dem till tolftedelar, $\frac{3}{12}$ och $\frac{4}{12}$, är bitarna lika stora och man kan räkna dem: $3 + 4 = 7$ tolftedelar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Förkorta $\dfrac{18}{24}$ så långt det går.</p><p>Båda talen är jämna, så dela med $2$: $\dfrac{18}{24} = \dfrac{9}{12}$.</p><p>Båda talen är delbara med $3$: $\dfrac{9}{12} = \dfrac{3}{4}$.</p><p>$3$ och $4$ har ingen gemensam delare större än $1$, så svaret är $\dfrac{3}{4}$. (Du kunde också ha delat med $6$ direkt.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\dfrac{1}{4} + \dfrac{2}{3}$.</p><p>Gemensam nämnare: $12$, eftersom både $4$ och $3$ går jämnt upp i $12$.</p><p>Förläng: $\dfrac{1}{4} = \dfrac{3}{12}$ och $\dfrac{2}{3} = \dfrac{8}{12}$.</p><p>Addera täljarna: $\dfrac{3}{12} + \dfrac{8}{12} = \dfrac{11}{12}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\dfrac{5}{6} - \dfrac{3}{8}$.</p><p>Multiplerna av $8$ är $8, 16, 24, \ldots$ och $6$ går jämnt upp i $24$. Gemensam nämnare: $24$.</p><p>Förläng: $\dfrac{5}{6} = \dfrac{5 \cdot 4}{6 \cdot 4} = \dfrac{20}{24}$ och $\dfrac{3}{8} = \dfrac{3 \cdot 3}{8 \cdot 3} = \dfrac{9}{24}$.</p><p>Subtrahera täljarna: $\dfrac{20}{24} - \dfrac{9}{24} = \dfrac{11}{24}$. Det går inte att förkorta.</p></div>
<div class="pl-example"><span class="lbl">Exempel 4</span><p>Beräkna $\dfrac{1}{2} + \dfrac{1}{6}$ och förkorta svaret.</p><p>Gemensam nämnare: $6$. $\dfrac{1}{2} = \dfrac{3}{6}$.</p><p>$\dfrac{3}{6} + \dfrac{1}{6} = \dfrac{4}{6}$. Förkorta med $2$: $\dfrac{4}{6} = \dfrac{2}{3}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera nämnarna: $\frac{1}{4} + \frac{2}{3}$ är <b>inte</b> $\frac{3}{7}$. Nämnaren ändras inte när man adderar bråk med samma nämnare.</li>
<li>Att bara förlänga täljaren eller bara nämnaren. Båda måste multipliceras med samma tal.</li>
<li>Att glömma att förkorta svaret när uppgiften ber om det.</li></ul>`,
            uppg: [
              function () {
                var b = pick([2, 3, 4, 5, 6]), d = pick([2, 3, 4, 5, 6, 8]);
                while (d === b) d = pick([2, 3, 4, 5, 6, 8]);
                var a = rnd(1, b - 1), c = rnd(1, d - 1), minus = Math.random() < 0.4;
                var g = H.gcd(b, d), n = b * d / g, a2 = a * n / b, c2 = c * n / d;
                if (minus && a2 === c2) minus = false; // undvik svaret 0
                if (minus && a2 < c2) { var tt = a; a = c; c = tt; tt = b; b = d; d = tt; tt = a2; a2 = c2; c2 = tt; } // undvik negativt svar
                var top = minus ? a2 - c2 : a2 + c2;
                var op = minus ? '-' : '+';
                return {
                  q: R`Beräkna $\dfrac{${a}}{${b}} ${op} \dfrac{${c}}{${d}}$.`, svar: [{ v: top / n }],
                  format: 'Svara med ett bråk, t.ex. 7/12.',
                  tips: R`Hitta en gemensam nämnare. Både $${b}$ och $${d}$ går jämnt upp i $${n}$.`,
                  losning: steg([R`Gemensam nämnare: $${n}$.`, R`$\frac{${a}}{${b}} = \frac{${a2}}{${n}}$ och $\frac{${c}}{${d}} = \frac{${c2}}{${n}}$.`, R`$\frac{${a2}}{${n}} ${op} \frac{${c2}}{${n}} = \frac{${top}}{${n}}` + (H.gcd(top, n) !== 1 ? ' = ' + frac(top, n) : '') + '$'])
                };
              },
              function () {
                var p = rnd(1, 4), q = rnd(p + 1, 9); while (H.gcd(p, q) !== 1) { p = rnd(1, 4); q = rnd(p + 1, 9); }
                var k = rnd(2, 6);
                return { q: R`Förkorta $\dfrac{${p * k}}{${q * k}}$ så långt det går.`, svar: [{ v: p / q }], format: 'Svara med ett bråk, t.ex. 2/3.', tips: R`Vilket tal går jämnt upp i både $${p * k}$ och $${q * k}$?`, losning: steg([R`Både täljare och nämnare är delbara med $${k}$.`, R`$\frac{${p * k}}{${q * k}} = \frac{${p * k}/${k}}{${q * k}/${k}} = \frac{${p}}{${q}}$`]) };
              }
            ]
          },
          {
            id: 'decimaltal', namn: 'Decimaltal och avrundning', kort: 'Positionssystemet, avrundning och gånger 10, 100, 1000.', sok: 'tiondelar hundradelar',
            teori: R`<p>Vårt talsystem är ett <b>positionssystem</b>: en siffras värde beror på var i talet den står. Varje plats är värd tio gånger mer än platsen till höger om den. Till höger om decimalkommat kommer tiondelar, hundradelar och tusendelar.</p>
<table><tr><th>tiotal</th><th>ental</th><th>,</th><th>tiondelar</th><th>hundradelar</th><th>tusendelar</th></tr><tr><td>$1$</td><td>$2$</td><td>,</td><td>$3$</td><td>$4$</td><td>$5$</td></tr></table>
<p>I $12{,}345$ står $3$ för tre tiondelar, $4$ för fyra hundradelar och $5$ för fem tusendelar. I decimaltalet $3{,}47$ står $4$ för fyra tiondelar och $7$ för sju hundradelar.</p>
<h3>Gånger och delat med 10, 100 och 1000</h3>
<ul><li><b>Gånger 10, 100, 1000:</b> decimalkommat flyttas 1, 2 eller 3 steg åt <b>höger</b>. $0{,}35 \cdot 100 = 35$.</li>
<li><b>Delat med 10, 100, 1000:</b> decimalkommat flyttas 1, 2 eller 3 steg åt <b>vänster</b>. $42 / 1000 = 0{,}042$.</li></ul>
<p>Antalet nollor i $10$, $100$ eller $1000$ talar om hur många steg kommat flyttas. Saknas det siffror fyller du på med nollor.</p>
<h3>Avrundning</h3>
<p>Titta på siffran <b>direkt efter</b> den sista siffran du ska behålla. Är den $5$ eller större avrundar du uppåt, annars nedåt. Alla siffror efter den stryks.</p>
<p>$2{,}46 \approx 2{,}5$ (en decimal), eftersom siffran efter tiondelarna är $6$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Gånger 10:</b> När ett tal multipliceras med $10$ blir varje siffra värd tio gånger mer. Tiondelar blir ental, ental blir tiotal och så vidare. Varje siffra flyttar alltså ett steg åt vänster, och det ser ut som att kommat flyttar ett steg åt höger. Till exempel är $0{,}3 \cdot 10 = 3$, eftersom tre tiondelar tio gånger blir tre hela.</p><p><b>Avrundning:</b> $2{,}46$ ligger mellan $2{,}4$ och $2{,}5$. Avståndet till $2{,}5$ är $0{,}04$ och avståndet till $2{,}4$ är $0{,}06$, så $2{,}5$ ligger närmast. Siffran $5$ ligger precis på mitten, och då har man bestämt att man avrundar uppåt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $4{,}07 \cdot 100$.</p><p>$100$ har två nollor, så kommat flyttas $2$ steg åt höger: $4{,}07 \to 40{,}7 \to 407$.</p><p>Svar: $4{,}07 \cdot 100 = 407$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $3{,}8 / 100$.</p><p>Kommat ska flyttas $2$ steg åt vänster. Det finns bara en siffra framför kommat, så fyll på med en nolla: $3{,}8 = 03{,}8$.</p><p>Flytta $2$ steg åt vänster: $03{,}8 \to 0{,}38 \to 0{,}038$.</p><p>Svar: $3{,}8 / 100 = 0{,}038$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Avrunda $7{,}846$ till heltal, till en decimal och till två decimaler.</p><p><b>Heltal:</b> siffran efter entalen är $8$. Den är $5$ eller större, så vi avrundar uppåt: $7{,}846 \approx 8$.</p><p><b>En decimal:</b> siffran efter tiondelarna är $4$. Den är mindre än $5$, så vi avrundar nedåt: $7{,}846 \approx 7{,}8$.</p><p><b>Två decimaler:</b> siffran efter hundradelarna är $6$, så vi avrundar uppåt: $7{,}846 \approx 7{,}85$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att lägga till nollor i slutet i stället för att flytta kommat: $4{,}07 \cdot 100$ är <b>inte</b> $4{,}0700$.</li>
<li>Att avrunda i flera steg: $2{,}449$ till en decimal är $2{,}4$. Avrundar man först till $2{,}45$ och sedan till $2{,}5$ blir det fel. Titta bara på siffran direkt efter.</li>
<li>Att glömma att en avrundning uppåt kan ändra flera siffror: $3{,}97$ avrundat till en decimal blir $4{,}0$.</li></ul>`,
            uppg: [
              function () {
                var x = rnd(101, 9999) / 100, k = pick([10, 100, 1000]), mul = Math.random() < 0.5;
                var s = mul ? H.round(x * k, 6) : H.round(x / k, 8), steps = String(k).length - 1;
                return { q: R`Beräkna $${num(x)} ${mul ? '\\cdot' : '/'} ${k}$.`, svar: [{ v: s }], format: 'Svara med ett decimaltal, t.ex. 0,25.', tips: R`Flytta decimalkommat ${steps} steg åt ${mul ? 'höger' : 'vänster'}.`, losning: steg([R`${mul ? 'Gånger' : 'Delat med'} $${k}$ betyder att kommat flyttas ${steps} steg åt ${mul ? 'höger' : 'vänster'}.`, R`$${num(x)} ${mul ? '\\cdot' : '/'} ${k} = ${num(s)}$`]) };
              },
              function () {
                var x = rnd(1001, 99999) / 1000, d = pick([0, 1, 2]);
                while (Math.round(x * 1000) % 10 === 0) x = rnd(1001, 99999) / 1000; // tre riktiga decimaler
                // undvik gränsfall där sista siffran är exakt 5 efteråt pga flyttal
                var s = Number((Math.round(x * Math.pow(10, d) + 1e-9) / Math.pow(10, d)).toFixed(d));
                var which = ['heltal', 'en decimal', 'två decimaler'][d];
                var next = String(x.toFixed(3)).split('.')[1][d];
                return { q: R`Avrunda $${num(x)}$ till ${which}.`, svar: [{ v: s }], format: 'Svara med ett tal.', tips: d === 0 ? 'Titta på första siffran efter kommat.' : R`Titta på siffran på plats ${d + 1} efter kommat.`, losning: steg([R`Siffran efter den sista vi ska behålla är $${next}$.`, (+next >= 5 ? 'Den är 5 eller större, så vi avrundar uppåt.' : 'Den är mindre än 5, så vi avrundar nedåt.'), R`$${num(x)} \approx ${s.toFixed(d).replace('.', '{,}')}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'procent', namn: 'Procent', beskr: 'Procent, bråk och decimaltal, procent av ett tal och andelar.',
        moment: [
          {
            id: 'brak-decimal-procent', namn: 'Bråk, decimaltal och procent', kort: 'Samma tal skrivet på tre sätt.', sok: 'omvandla',
            teori: R`<p>Samma tal kan skrivas på tre sätt: som <b>bråk</b>, som <b>decimaltal</b> och i <b>procent</b>. Till exempel är $\frac{1}{2} = 0{,}5 = 50\,\%$. Procent används ofta när man jämför andelar, till exempel rabatter och undersökningar.</p>
<h3>Procent betyder hundradelar</h3>
<p>$1\,\% = \frac{1}{100} = 0{,}01$. Därför gäller:</p>
<ul><li><b>Decimaltal till procent:</b> gånger 100 (kommat två steg åt höger). $0{,}35 = 35\,\%$.</li>
<li><b>Procent till decimaltal:</b> delat med 100 (kommat två steg åt vänster). $8\,\% = 0{,}08$.</li>
<li><b>Bråk till procent:</b> förläng så att nämnaren blir $100$, eller dela täljaren med nämnaren. $\frac{3}{4} = \frac{75}{100} = 75\,\%$.</li></ul>
<table><tr><th>Bråk</th><th>Decimaltal</th><th>Procent</th></tr>
<tr><td>$\frac{1}{2}$</td><td>$0{,}5$</td><td>$50\,\%$</td></tr>
<tr><td>$\frac{1}{4}$</td><td>$0{,}25$</td><td>$25\,\%$</td></tr>
<tr><td>$\frac{3}{4}$</td><td>$0{,}75$</td><td>$75\,\%$</td></tr>
<tr><td>$\frac{1}{5}$</td><td>$0{,}2$</td><td>$20\,\%$</td></tr>
<tr><td>$\frac{1}{10}$</td><td>$0{,}1$</td><td>$10\,\%$</td></tr>
<tr><td>$\frac{1}{20}$</td><td>$0{,}05$</td><td>$5\,\%$</td></tr>
<tr><td>$\frac{1}{25}$</td><td>$0{,}04$</td><td>$4\,\%$</td></tr>
<tr><td>$\frac{1}{50}$</td><td>$0{,}02$</td><td>$2\,\%$</td></tr></table>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Ordet procent kommer från latinets <em>per centum</em>, som betyder "per hundra". $35\,\%$ betyder alltså $35$ hundradelar: $35\,\% = \frac{35}{100} = 0{,}35$. Att dela med $100$ flyttar kommat två steg åt vänster, och att gå åt andra hållet (från decimaltal till procent) är att multiplicera med $100$.</p><p>När man förlänger ett bråk ändras inte värdet. Därför kan man förlänga till hundradelar och direkt läsa av procenten i täljaren.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Skriv $\dfrac{3}{20}$ i procent.</p><p>$20 \cdot 5 = 100$, så förläng med $5$: $\dfrac{3}{20} = \dfrac{3 \cdot 5}{20 \cdot 5} = \dfrac{15}{100}$.</p><p>$15$ hundradelar är $15\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Skriv $2{,}5\,\%$ och $120\,\%$ som decimaltal.</p><p>$2{,}5\,\% = \dfrac{2{,}5}{100}$. Kommat två steg åt vänster: $0{,}025$.</p><p>$120\,\% = \dfrac{120}{100} = 1{,}2$. Mer än $100\,\%$ ger ett decimaltal större än $1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Skriv $\dfrac{3}{8}$ i procent.</p><p>$8$ går inte jämnt upp i $100$, så dela täljaren med nämnaren: $3 / 8 = 0{,}375$.</p><p>Gånger $100$: $0{,}375 = 37{,}5\,\%$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>$8\,\%$ är <b>inte</b> $0{,}8$. Det är $0{,}08$, eftersom kommat ska flyttas två steg. ($0{,}8$ är $80\,\%$.)</li>
<li>$0{,}5\,\%$ är $0{,}005$, inte $0{,}5$.</li></ul>`,
            uppg: [
              function () {
                var pairs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25], [3, 25], [1, 50], [7, 50]];
                var p = pick(pairs), pc = p[0] * 100 / p[1], k = 100 / p[1];
                return { q: R`Skriv $\dfrac{${p[0]}}{${p[1]}}$ i procent.`, svar: [{ v: pc, efter: R`$\%$` }], format: 'Svara med ett tal (utan procenttecken).', tips: 'Förläng bråket så att nämnaren blir 100.', losning: steg([R`Förläng med $${k}$: $\frac{${p[0]}}{${p[1]}} = \frac{${p[0] * k}}{100}$.`, R`$\frac{${p[0] * k}}{100} = ${pc}\,\%$`]) };
              },
              function () {
                var p = pick([3, 5, 8, 12, 25, 40, 65, 120, 2.5, 0.5]);
                return { q: R`Skriv $${num(p)}\,\%$ som decimaltal.`, svar: [{ v: p / 100 }], format: 'Svara med ett decimaltal, t.ex. 0,07.', tips: 'Procent betyder hundradelar. Dela med 100.', losning: steg([R`$${num(p)}\,\% = \frac{${num(p)}}{100}$`, R`$= ${num(p / 100)}$`]) };
              }
            ]
          },
          {
            id: 'procent-av', namn: 'Procent av ett tal', kort: 'Hur mycket är 15 % av 240?', sok: 'rabatt',
            teori: R`<p>Att räkna ut <b>procent av ett tal</b> behöver du till exempel när en vara är nedsatt med en viss procent, eller när du vill veta hur många i en grupp en viss procent motsvarar.</p>
<h3>Metod</h3>
<p>Skriv procenten som decimaltal och multiplicera med talet:</p>
$$p\,\% \text{ av } x = \frac{p}{100} \cdot x$$
<div class="pl-box"><b>Huvudräkning</b>$10\,\%$ är en tiondel. $10\,\%$ av $240$ är $24$, så $5\,\%$ är $12$ och $15\,\%$ är $24 + 12 = 36$.</div>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Ordet "av" betyder gånger, precis som "hälften av $240$" är $\frac{1}{2}\cdot 240$. $15\,\%$ betyder $15$ hundradelar, så $15\,\%$ av $240$ är $\frac{15}{100} \cdot 240 = 0{,}15 \cdot 240$.</p><p>Man kan också gå via $1\,\%$: $1\,\%$ av $240$ är $240/100 = 2{,}4$. Då är $15\,\%$ femton gånger så mycket: $15 \cdot 2{,}4 = 36$. Samma svar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $25\,\%$ av $360$.</p><p>$25\,\% = 0{,}25$.</p><p>$0{,}25 \cdot 360 = 90$. (Kontroll: $25\,\%$ är en fjärdedel, och $360 / 4 = 90$.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En jacka kostar $840$ kr och är nedsatt med $15\,\%$. Hur många kronor sparar man?</p><p>$15\,\% = 0{,}15$.</p><p>$0{,}15 \cdot 840 = 126$. Man sparar $126$ kr.</p><p>Observera att frågan gäller hur mycket man <b>sparar</b>, inte det nya priset. (Det nya priset skulle vara $840 - 126 = 714$ kr.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>I en skola går $460$ elever. $35\,\%$ av dem cyklar till skolan. Hur många cyklar?</p><p>$35\,\% = 0{,}35$, och $0{,}35 \cdot 460 = 161$.</p><p>Med huvudräkning: $10\,\%$ är $46$, så $30\,\%$ är $3 \cdot 46 = 138$. $5\,\%$ är hälften av $46$, alltså $23$. Totalt $138 + 23 = 161$ elever.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva $5\,\%$ som $0{,}5$. Rätt är $0{,}05$.</li>
<li>Att svara med det nya priset när frågan gäller hur mycket man sparar, eller tvärtom. Läs frågan noga.</li></ul>`,
            uppg: [
              function () {
                var p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]), n = rnd(2, 40) * 20, s = p * n / 100;
                var ctx = pick([R`En jacka kostar $${n}$ kr och är nedsatt med $${p}\,\%$. Hur många kronor sparar man?`, R`Beräkna $${p}\,\%$ av $${n}$.`, R`I en skola går $${n}$ elever. $${p}\,\%$ av dem cyklar till skolan. Hur många cyklar?`]);
                return { q: ctx, svar: [{ v: s }], format: 'Svara med ett tal.', tips: R`Skriv $${p}\,\%$ som decimaltal och multiplicera med $${n}$.`, losning: steg([R`$${p}\,\% = ${num(p / 100)}$`, R`$${num(p / 100)} \cdot ${n} = ${num(s)}$`]) };
              }
            ]
          },
          {
            id: 'andel', namn: 'Hur många procent?', kort: 'Andelen = delen / det hela.', sok: 'andel procentsats',
            teori: R`<p>Ibland vet du hur stor en del är och hur stort det hela är, och vill veta hur många procent delen utgör. Det kallas att räkna ut <b>andelen</b> (eller <b>procentsatsen</b>).</p>
<h3>Metod</h3>
$$\text{andelen} = \frac{\text{delen}}{\text{det hela}}$$
<p>Andelen blir ett bråk eller ett decimaltal. Skriv sedan andelen i procent genom att multiplicera med $100$, eller genom att förlänga bråket så att nämnaren blir $100$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Om $9$ av $25$ elever har hund, så har $\frac{9}{25}$ av klassen hund. Bråket säger hur stor del av helheten det är. Procent betyder hundradelar, så frågan "hur många procent?" är samma sak som "hur många hundradelar?". Förlänger man med $4$ får man $\frac{9}{25} = \frac{36}{100}$, alltså $36$ hundradelar, $36\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$9$ av $25$ elever har hund. Hur många procent är det?</p><p>Andelen: $\dfrac{9}{25}$. Förläng med $4$: $\dfrac{9 \cdot 4}{25 \cdot 4} = \dfrac{36}{100}$.</p><p>Det är $36\,\%$. (Eller med division: $9/25 = 0{,}36 = 36\,\%$.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>I en grupp på $80$ personer är $12$ vänsterhänta. Hur många procent är vänsterhänta?</p><p>Andelen: $\dfrac{12}{80} = 0{,}15$.</p><p>$0{,}15 = 15\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$175$ av $250$ personer svarade ja i en enkät. Hur många procent är det?</p><p>Andelen: $\dfrac{175}{250}$. Förkorta med $25$: $\dfrac{175}{250} = \dfrac{7}{10}$.</p><p>$\dfrac{7}{10} = 0{,}7 = 70\,\%$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att dela det hela med delen: $\frac{25}{9}$ är fel. <b>Delen</b> ska stå i täljaren.</li>
<li>Att glömma att göra om till procent: svaret $0{,}36$ ska skrivas som $36\,\%$ om frågan gäller procent.</li></ul>`,
            uppg: [
              function () {
                var whole = pick([20, 25, 40, 50, 80, 200, 250, 400, 500]), pc = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80, 90]);
                var part = whole * pc / 100; if (part !== Math.round(part)) { pc = 50; part = whole / 2; }
                return { q: R`I en grupp på $${whole}$ personer är $${part}$ vänsterhänta. Hur många procent är vänsterhänta?`, svar: [{ v: pc, efter: R`$\%$` }], format: 'Svara med ett tal (utan procenttecken).', tips: 'Dela delen med det hela.', losning: steg([R`Andelen $= \frac{${part}}{${whole}} = ${num(part / whole)}$`, R`$${num(part / whole)} = ${pc}\,\%$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'algebra', namn: 'Algebra', beskr: 'Variabler, uttryck och enkla ekvationer.',
        moment: [
          {
            id: 'uttryck', namn: 'Variabler och uttryck', kort: 'Sätt in ett värde i ett uttryck.', sok: 'värdet av uttryck variabel',
            teori: R`<p>En <b>variabel</b> är en bokstav som står för ett tal. Ett <b>uttryck</b> är en kombination av tal, variabler och räknesätt, till exempel $3x + 5$. Variabler används när man vill beskriva något som kan ha olika värden, som priset för $x$ biljetter.</p>
<h3>Hur man skriver</h3>
<ul><li>$3x$ betyder $3 \cdot x$. Gångertecknet mellan tal och bokstav brukar inte skrivas ut.</li>
<li>$x^2$ betyder $x \cdot x$.</li>
<li>$x$ betyder samma sak som $1x$.</li></ul>
<h3>Värdet av ett uttryck</h3>
<p>För att beräkna värdet av ett uttryck sätter du in talet i stället för bokstaven. Skriv ut gångertecknet och sätt <b>negativa tal inom parentes</b>. Räkna sedan enligt räkneordningen: potenser först, sedan multiplikation, sist addition och subtraktion.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Om $x = 4$ betyder $3x$ "tre gånger fyra", alltså $3 \cdot 4 = 12$, inte $34$. Därför ska du skriva ut gångertecknet när du sätter in talet.</p><p>Parentesen behövs för att tecknet ska följa med talet. Om $x = -4$ betyder $x^2$ att $-4$ ska multipliceras med sig självt: $(-4)^2 = (-4)\cdot(-4) = 16$. Skriver man $-4^2$ utan parentes räknas potensen först och minustecknet sist: $-4^2 = -(4 \cdot 4) = -16$. Det är något helt annat.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna värdet av $3x + 5$ när $x = 4$.</p><p>Sätt in: $3 \cdot 4 + 5$.</p><p>Multiplikation först: $12 + 5 = 17$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna värdet av $-2x + 7$ när $x = -3$.</p><p>Sätt in med parentes: $-2 \cdot (-3) + 7$.</p><p>Lika tecken ger plus: $-2 \cdot (-3) = 6$. Sedan $6 + 7 = 13$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna värdet av $x^2 - 6$ när $x = -4$.</p><p>Sätt in med parentes: $(-4)^2 - 6$.</p><p>Potensen först: $(-4)^2 = (-4)\cdot(-4) = 16$. Sedan $16 - 6 = 10$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva talet direkt efter siffran: $3x$ med $x = 4$ blir $3 \cdot 4 = 12$, inte $34$.</li>
<li>Att glömma parentesen runt ett negativt tal, så att $(-4)^2 = 16$ blir $-16$.</li>
<li>Att tro att $x^2$ betyder $2x$. Med $x = 5$ är $x^2 = 25$ men $2x = 10$.</li></ul>`,
            uppg: [
              function () {
                var a = nz(-6, 9), b = nz(-10, 10), x = nz(-5, 6), t = rnd(0, 1), s, e, l;
                if (t === 0) { s = a * x + b; e = H.poly([a, b]); l = [R`Sätt in $x = ${num(x)}$: $${num(a)} \cdot ${par(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, R`$= ${num(a * x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(s)}$`]; }
                else { s = x * x + b; e = H.poly([1, 0, b]); l = [R`Sätt in $x = ${num(x)}$: $${par(x)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, R`$${par(x)}^2 = ${x * x}$, så värdet är $${x * x} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(s)}$`]; }
                return { q: R`Beräkna värdet av $${e}$ när $x = ${num(x)}$.`, svar: [{ v: s }], format: HELTAL, tips: 'Byt ut x mot talet. Sätt negativa tal inom parentes.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'forenkla', namn: 'Förenkla uttryck', kort: 'Slå ihop termer av samma sort.', sok: 'termer',
            teori: R`<p>Att <b>förenkla</b> ett uttryck betyder att skriva det så kort och tydligt som möjligt, utan att ändra vad det betyder. Ett uttryck består av <b>termer</b>, alltså delar som skiljs åt av plus- och minustecken. I $4x + 7 - x + 2$ är termerna $4x$, $7$, $-x$ och $2$.</p>
<h3>Regler</h3>
<ul><li>Termer av samma sort kan slås ihop: $x$-termer med $x$-termer och tal med tal.</li>
<li>$x$-termer och tal kan <b>inte</b> slås ihop. $3x + 2$ går inte att förenkla mer.</li>
<li>Tecknet framför en term hör till termen. I $7 - x$ är termen $-x$.</li></ul>
<div class="pl-box"><b>Tänk på</b>$x$ betyder $1x$, och tecknet framför en term hör till termen.</div>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$4x$ betyder $x + x + x + x$, alltså fyra $x$. Har du fyra $x$ och tar bort ett $x$ har du tre $x$ kvar: $4x - x = 3x$. Det fungerar som med saker: $4$ äpplen minus $1$ äpple blir $3$ äpplen. Däremot kan du inte slå ihop äpplen och päron till en sort, och på samma sätt kan $3x$ och $2$ inte bli $5x$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Förenkla $4x + 7 - x + 2$.</p><p>$x$-termer: $4x - x = (4 - 1)x = 3x$.</p><p>Tal: $7 + 2 = 9$.</p><p>Svar: $3x + 9$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Förenkla $5x - 8 - 7x + 3$.</p><p>$x$-termer: $5x - 7x = (5 - 7)x = -2x$.</p><p>Tal: $-8 + 3 = -5$.</p><p>Svar: $-2x - 5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Förenkla $-x - 6 - 4x + 10$ och skriv svaret som $ax + b$.</p><p>$x$-termer: $-x - 4x = (-1 - 4)x = -5x$.</p><p>Tal: $-6 + 10 = 4$.</p><p>Svar: $-5x + 4$, alltså $a = -5$ och $b = 4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att slå ihop olika sorter: $3x + 2$ är <b>inte</b> $5x$.</li>
<li>Att tappa minustecknet när termerna flyttas om. I $5x - 8 - 7x$ är det $-7x$ som ska räknas ihop med $5x$.</li>
<li>Att räkna $x$ som $0$. Ett ensamt $x$ är $1x$.</li></ul>`,
            uppg: [
              function () {
                var a = nz(-6, 9), b = nz(-9, 9), c = nz(-6, 6), d = nz(-9, 9);
                while (a + c === 0) c = nz(-6, 6);
                var e = H.term(a, 'x', true) + H.term(b, '') + H.term(c, 'x') + H.term(d, '');
                return {
                  q: R`Förenkla $${e}$ och skriv svaret som $ax + b$.`, svar: [{ etikett: '$a =$', v: a + c }, { etikett: '$b =$', v: b + d }], format: 'Fyll i talen a och b.',
                  tips: R`Samla $x$-termerna för sig och talen för sig.`,
                  losning: steg([R`$x$-termer: $${H.term(a, 'x', true)}${H.term(c, 'x')} = ${H.term(a + c, 'x', true)}$`, R`Tal: $${num(b)} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${num(b + d)}$`, R`Svar: $${H.poly([a + c, b + d])}$, alltså $a = ${num(a + c)}$ och $b = ${num(b + d)}$.`])
                };
              }
            ]
          },
          {
            id: 'ekvationer', namn: 'Enkla ekvationer', kort: 'Lös ekvationer som 3x + 4 = 19.', sok: 'lösa ekvation balans',
            teori: R`<p>En <b>ekvation</b> innehåller ett likhetstecken och en okänd variabel, till exempel $3x + 4 = 19$. Att <b>lösa</b> ekvationen betyder att ta reda på vilket värde på $x$ som gör att vänster led och höger led blir lika stora.</p>
<h3>Balansmetoden</h3>
<p>En ekvation är som en våg i balans. Gör du samma sak på båda sidor är den fortfarande i balans. Målet är att få $x$ ensamt på ena sidan. Använd motsatta räknesätt:</p>
<ul><li>Står det $+4$ på samma sida som $x$: subtrahera $4$ på båda sidor.</li>
<li>Står det $-7$: addera $7$ på båda sidor.</li>
<li>Står det $3x$: dela båda sidor med $3$.</li>
<li>Står det $\dfrac{x}{4}$: multiplicera båda sidor med $4$.</li></ul>
<div class="pl-example"><span class="lbl">Ett steg i taget</span>$$\begin{aligned} x + 3 &= 7 && \text{subtrahera 3 från båda sidor}\\ x &= 4 \end{aligned}$$</div>
<p>Ta först bort talet som adderas eller subtraheras, och dela sist. <b>Kontrollera</b> alltid genom att sätta in svaret i den ursprungliga ekvationen.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Om två saker är lika stora är de fortfarande lika stora om du lägger till, tar bort, multiplicerar eller dividerar dem med samma tal. Därför ändras inte lösningen.</p><p>Ordningen beror på hur uttrycket är byggt. I $3x + 4$ har man först tagit $x$ gånger $3$ och sedan lagt till $4$. För att komma tillbaka till $x$ gör man det baklänges: först tar man bort $4$, sedan delar man med $3$. Det är som att först ta av skorna och sedan strumporna.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös ekvationen $3x + 4 = 19$.</p>$$\begin{aligned} 3x + 4 &= 19 && \text{subtrahera 4 från båda sidor}\\ 3x &= 15 && \text{dela båda sidor med 3}\\ x &= 5 \end{aligned}$$<p>Kontroll: $3\cdot 5 + 4 = 15 + 4 = 19$. Det stämmer!</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös ekvationen $5x - 7 = -22$.</p>$$\begin{aligned} 5x - 7 &= -22 && \text{addera 7 på båda sidor}\\ 5x &= -15 && \text{dela båda sidor med 5}\\ x &= -3 \end{aligned}$$<p>Kontroll: $5\cdot(-3) - 7 = -15 - 7 = -22$. Det stämmer!</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös ekvationen $\dfrac{x}{4} = 9$.</p><p>$x$ delas med $4$. Gör tvärtom: multiplicera båda sidor med $4$.</p><p>$x = 9 \cdot 4 = 36$.</p><p>Kontroll: $\dfrac{36}{4} = 9$. Det stämmer!</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara ändra på ena sidan. Allt du gör måste göras på <b>båda</b> sidor.</li>
<li>Att dela före subtraktionen och bara dela en term: från $3x + 4 = 19$ blir det fel att skriva $x + 4 = \frac{19}{3}$.</li>
<li>Att tappa minustecknet: $5x = -15$ ger $x = -3$, inte $3$.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(2, 9), x = nz(-8, 12), b = nz(-15, 15), c = a * x + b;
                return {
                  q: R`Lös ekvationen $${H.poly([a, b])} = ${num(c)}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL,
                  tips: R`Börja med att ${b > 0 ? 'subtrahera' : 'addera'} $${Math.abs(b)}$ på båda sidor.`,
                  losning: steg([R`${b > 0 ? 'Subtrahera' : 'Addera'} $${Math.abs(b)}$ på båda sidor: $${a}x = ${num(c)} ${b > 0 ? '-' : '+'} ${Math.abs(b)} = ${num(a * x)}$`, R`Dela med $${a}$: $x = \frac{${num(a * x)}}{${a}} = ${num(x)}$`, R`Kontroll: $${a}\cdot${par(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(c)}$ ✓`])
                };
              },
              function () {
                var a = rnd(2, 6), x = rnd(2, 12), y = a * x;
                return { q: R`Lös ekvationen $\dfrac{x}{${a}} = ${x}$.`, svar: [{ etikett: '$x =$', v: y }], format: HELTAL, tips: R`Multiplicera båda sidor med $${a}$.`, losning: steg([R`Multiplicera båda sidor med $${a}$: $x = ${x}\cdot ${a}$`, R`$x = ${y}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'geometri', namn: 'Geometri', beskr: 'Vinklar, omkrets, area och enheter.',
        moment: [
          {
            id: 'vinklar', namn: 'Vinklar', kort: 'Vinkelsumma, sidovinklar och vertikalvinklar.', sok: 'triangel grader',
            teori: R`<p>En <b>vinkel</b> mäts i grader. Ett helt varv är $360^\circ$, ett halvt varv (en rak linje) är $180^\circ$ och en rät vinkel är $90^\circ$. En vinkel mindre än $90^\circ$ kallas <b>spetsig</b> och en vinkel mellan $90^\circ$ och $180^\circ$ kallas <b>trubbig</b>.</p>
<h3>Regler</h3>
<ul><li>Vinkelsumman i en <b>triangel</b> är $180^\circ$.</li>
<li>Vinkelsumman i en <b>fyrhörning</b> är $360^\circ$.</li>
<li><b>Sidovinklar</b> ligger bredvid varandra på en rät linje och är tillsammans $180^\circ$.</li>
<li><b>Vertikalvinklar</b> ligger mitt emot varandra där två linjer korsas och är lika stora.</li></ul>
<p>När en vinkel saknas: börja med summan ($180^\circ$ eller $360^\circ$) och dra bort de vinklar du känner till.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Sidovinklar:</b> tillsammans bildar de en rak linje, alltså ett halvt varv, $180^\circ$.</p><p><b>Vertikalvinklar:</b> två vertikalvinklar $u$ och $w$ är båda sidovinklar till samma vinkel $v$. Därför är $u + v = 180^\circ$ och $w + v = 180^\circ$. Då måste $u = w$.</p><p><b>Triangeln:</b> klipp ut en triangel av papper, riv av de tre hörnen och lägg dem bredvid varandra. De bildar tillsammans en rak linje, alltså $180^\circ$.</p><p><b>Fyrhörningen:</b> en diagonal delar fyrhörningen i två trianglar. Varje triangel har vinkelsumman $180^\circ$, så fyrhörningen har $2 \cdot 180^\circ = 360^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En triangel har vinklarna $50^\circ$ och $65^\circ$. Hur stor är den tredje vinkeln?</p><p>Vinkelsumman i en triangel är $180^\circ$.</p><p>$180^\circ - 50^\circ - 65^\circ = 65^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Två linjer korsas. En av vinklarna är $128^\circ$. Hur stor är dess sidovinkel och dess vertikalvinkel?</p><p>Sidovinkeln: $180^\circ - 128^\circ = 52^\circ$.</p><p>Vertikalvinkeln är lika stor som vinkeln själv: $128^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En fyrhörning har vinklarna $85^\circ$, $110^\circ$ och $95^\circ$. Hur stor är den fjärde vinkeln?</p><p>Vinkelsumman i en fyrhörning är $360^\circ$.</p><p>Summan av de kända: $85^\circ + 110^\circ + 95^\circ = 290^\circ$.</p><p>Den fjärde vinkeln: $360^\circ - 290^\circ = 70^\circ$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda $180^\circ$ för en fyrhörning. Fyrhörningar har vinkelsumman $360^\circ$.</li>
<li>Att blanda ihop sidovinklar (summa $180^\circ$) och vertikalvinklar (lika stora).</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 2), a, b, s, q, l, tip;
                if (t === 0) { a = rnd(25, 95); b = rnd(20, 150 - a); s = 180 - a - b; q = R`En triangel har två vinklar som är $${a}^\circ$ och $${b}^\circ$. Hur stor är den tredje vinkeln?`; l = [R`Vinkelsumman i en triangel är $180^\circ$.`, R`$180^\circ - ${a}^\circ - ${b}^\circ = ${s}^\circ$`]; tip = 'Vinkelsumman i en triangel är 180°.'; }
                else if (t === 1) { a = rnd(20, 160); s = 180 - a; q = R`Två vinklar är sidovinklar. Den ena är $${a}^\circ$. Hur stor är den andra?`; l = [R`Sidovinklar är tillsammans $180^\circ$.`, R`$180^\circ - ${a}^\circ = ${s}^\circ$`]; tip = 'Sidovinklar bildar tillsammans en rak linje.'; }
                else { a = rnd(60, 120); b = rnd(60, 110); var c = rnd(Math.max(50, 181 - a - b), Math.min(170, 349 - a - b)); s = 360 - a - b - c; /* alla vinklar under 180° */ q = R`En fyrhörning har vinklarna $${a}^\circ$, $${b}^\circ$ och $${c}^\circ$. Hur stor är den fjärde vinkeln?`; l = [R`Vinkelsumman i en fyrhörning är $360^\circ$.`, R`$360^\circ - ${a}^\circ - ${b}^\circ - ${c}^\circ = ${s}^\circ$`]; tip = 'Vinkelsumman i en fyrhörning är 360°.'; }
                return { q: q, svar: [{ v: s, efter: R`$^\circ$` }], format: 'Svara med antal grader.', tips: tip, losning: steg(l) };
              }
            ]
          },
          {
            id: 'omkrets-area', namn: 'Omkrets och area', kort: 'Rektangel, triangel och parallellogram.', sok: 'rektangel triangel parallellogram kvadratcentimeter',
            teori: R`<p><b>Omkretsen</b> är sträckan runt en figur, alltså summan av alla sidor. Den mäts i en längdenhet, till exempel cm. <b>Arean</b> är hur stor yta figuren täcker och mäts i areaenheter, till exempel $\text{cm}^2$ (kvadratcentimeter). $1\ \text{cm}^2$ är ytan av en kvadrat med sidan $1$ cm.</p>
<h3>Formler</h3>
<ul><li>Rektangel: $A = b \cdot h$ och $O = 2b + 2h$</li><li>Parallellogram: $A = b \cdot h$ (höjden mäts vinkelrätt mot basen)</li><li>Triangel: $A = \dfrac{b \cdot h}{2}$</li></ul>
<p>Här är $b$ basen och $h$ höjden. För en rektangel är basen och höjden samma sak som längden och bredden.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Rektangel:</b> en rektangel som är $5$ cm lång och $3$ cm bred kan fyllas med $3$ rader med $5$ rutor på $1\ \text{cm}^2$ i varje. Det blir $5 \cdot 3 = 15\ \text{cm}^2$.</p><p><b>Parallellogram:</b> klipp bort en triangel på ena sidan och flytta den till andra sidan. Då blir parallellogrammet en rektangel med samma bas och höjd, och arean är därför $b \cdot h$.</p><p><b>Triangel:</b> två likadana trianglar kan läggas ihop till ett parallellogram med samma bas och höjd. Triangeln är alltså hälften av parallellogrammet: $\frac{b \cdot h}{2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En rektangel är $9$ cm lång och $4$ cm bred. Beräkna arean och omkretsen.</p><p>Arean: $A = 9 \cdot 4 = 36\ \text{cm}^2$.</p><p>Omkretsen: $9 + 4 + 9 + 4 = 26$ cm.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En triangel har basen $8$ cm och höjden $5$ cm. Beräkna arean.</p><p>$A = \dfrac{b \cdot h}{2} = \dfrac{8 \cdot 5}{2} = \dfrac{40}{2} = 20\ \text{cm}^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Ett parallellogram har basen $12$ cm, de sneda sidorna $8$ cm och höjden $7$ cm. Beräkna arean och omkretsen.</p><p>Arean: höjden ska vara vinkelrät mot basen, så den sneda sidan används inte. $A = 12 \cdot 7 = 84\ \text{cm}^2$.</p><p>Omkretsen: alla sidor runt om, $12 + 8 + 12 + 8 = 40$ cm.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda den sneda sidan som höjd i ett parallellogram eller en triangel.</li>
<li>Att glömma att dela med $2$ för triangeln.</li>
<li>Att blanda ihop enheterna: omkrets i cm, area i $\text{cm}^2$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 3), b = rnd(3, 15), h = rnd(2, 12), s, q, l, u = R`\text{cm}^2`;
                if (t === 0) { s = b * h; q = R`En rektangel är $${b}$ cm lång och $${h}$ cm bred. Vad är arean?`; l = [R`$A = b\cdot h = ${b}\cdot${h} = ${s}\ \text{cm}^2$`]; }
                else if (t === 1) { s = 2 * b + 2 * h; u = R`\text{cm}`; q = R`En rektangel är $${b}$ cm lång och $${h}$ cm bred. Vad är omkretsen?`; l = [R`Omkretsen är summan av alla fyra sidor.`, R`$${b} + ${h} + ${b} + ${h} = ${s}$ cm`]; }
                else if (t === 2) { if (b * h % 2) b++; s = b * h / 2; q = R`En triangel har basen $${b}$ cm och höjden $${h}$ cm. Vad är arean?`; l = [R`$A = \frac{b\cdot h}{2} = \frac{${b}\cdot${h}}{2} = \frac{${b * h}}{2} = ${s}\ \text{cm}^2$`]; }
                else { s = b * h; q = R`Ett parallellogram har basen $${b}$ cm och höjden $${h}$ cm. Vad är arean?`; l = [R`$A = b\cdot h = ${b}\cdot${h} = ${s}\ \text{cm}^2$`]; }
                return { q: q, svar: [{ v: s, efter: '$' + u + '$' }], format: 'Svara med ett tal.', tips: t === 1 ? 'Lägg ihop alla fyra sidorna.' : (t === 2 ? 'Triangelns area är bas gånger höjd delat med två.' : 'Bas gånger höjd.'), losning: steg(l) };
              }
            ]
          },
          {
            id: 'enheter', namn: 'Enheter för längd', kort: 'km, m, dm, cm och mm.', sok: 'omvandla meter centimeter',
            teori: R`<p>Längder kan mätas i olika enheter. Vilken enhet man väljer beror på hur långt något är: avståndet mellan två städer anges i km, men en myra mäts i mm. Ofta behöver man byta enhet.</p>
<h3>Samband</h3>
<p>$1\ \text{km} = 1000\ \text{m}$, $1\ \text{m} = 10\ \text{dm} = 100\ \text{cm} = 1000\ \text{mm}$.</p>
<table><tr><th>km</th><th></th><th>m</th><th></th><th>dm</th><th></th><th>cm</th><th></th><th>mm</th></tr>
<tr><td></td><td>$\cdot 1000$</td><td></td><td>$\cdot 10$</td><td></td><td>$\cdot 10$</td><td></td><td>$\cdot 10$</td><td></td></tr></table>
<p>Går du till en <b>mindre</b> enhet blir talet <b>större</b> (multiplicera). Går du till en större enhet blir talet mindre (dividera). Hoppar du flera steg multiplicerar du ihop faktorerna, till exempel $1\ \text{km} = 1000 \cdot 10 \cdot 10\ \text{cm} = 100\,000\ \text{cm}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Namnen på enheterna berättar hur stora de är: <em>kilo</em> betyder tusen, <em>deci</em> en tiondel, <em>centi</em> en hundradel och <em>milli</em> en tusendel. En centimeter är alltså en hundradels meter, och det går $100$ centimeter på en meter.</p><p>Mäter du samma sträcka med en mindre enhet behövs fler av dem. Därför blir talet större när du byter till en mindre enhet.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Hur många cm är $3{,}5$ m?</p><p>$1\ \text{m} = 100\ \text{cm}$. Mindre enhet, så multiplicera.</p><p>$3{,}5 \cdot 100 = 350$, alltså $3{,}5\ \text{m} = 350\ \text{cm}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Hur många dm är $47$ mm?</p><p>Från mm till dm är två steg uppåt: $1\ \text{dm} = 100\ \text{mm}$, alltså $1\ \text{mm} = 0{,}01\ \text{dm}$. Större enhet, så talet blir mindre.</p><p>$47 \cdot 0{,}01 = 47 / 100 = 0{,}47$, alltså $47\ \text{mm} = 0{,}47\ \text{dm}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Hur många cm är $2{,}35$ km?</p><p>$1\ \text{km} = 1000\ \text{m}$ och $1\ \text{m} = 100\ \text{cm}$, så $1\ \text{km} = 1000 \cdot 100 = 100\,000\ \text{cm}$.</p><p>$2{,}35 \cdot 100\,000 = 235\,000$, alltså $2{,}35\ \text{km} = 235\,000\ \text{cm}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera när man ska dividera. Fråga dig: blir det fler eller färre av den nya enheten?</li>
<li>Att tro att $1\ \text{km} = 100\ \text{m}$. Det är $1000\ \text{m}$.</li></ul>`,
            uppg: [
              function () {
                var units = [['km', 1000], ['m', 1], ['dm', 0.1], ['cm', 0.01], ['mm', 0.001]];
                var i = rnd(0, 4), j = rnd(0, 4); while (j === i || Math.abs(i - j) > 3) j = rnd(0, 4);
                var x = pick([rnd(2, 90), rnd(11, 99) / 10, rnd(101, 999) / 100]);
                var f = units[i][1] / units[j][1], s = H.round(x * f, 9);
                return { q: R`Hur många ${units[j][0]} är $${num(x)}$ ${units[i][0]}?`, svar: [{ v: s, efter: units[j][0] }], format: 'Svara med ett tal.', tips: i < j ? 'Du går till en mindre enhet, så talet blir större.' : 'Du går till en större enhet, så talet blir mindre.', losning: steg([R`$1$ ${units[i][0]} $= ${num(f)}$ ${units[j][0]}.`, R`$${num(x)} \cdot ${num(f)} = ${num(s)}$ ${units[j][0]}`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'statistik', namn: 'Statistik och sannolikhet', beskr: 'Lägesmått och enkel sannolikhet.',
        moment: [
          {
            id: 'lagesmatt', namn: 'Medelvärde, median och typvärde', kort: 'Tre sätt att beskriva ett typiskt värde.', sok: 'lägesmått medel',
            teori: R`<p>När man har samlat in många värden, till exempel längder eller provresultat, vill man ofta beskriva vad som är ett typiskt värde med ett enda tal. Sådana tal kallas <b>lägesmått</b>. De tre vanligaste är medelvärde, median och typvärde.</p>
<h3>De tre lägesmåtten</h3>
<ul><li><b>Medelvärde:</b> summan av alla värden delat med antalet värden.</li>
<li><b>Median:</b> det mittersta värdet när värdena står i storleksordning. Är antalet jämnt tar man medelvärdet av de två mittersta.</li>
<li><b>Typvärde:</b> det värde som förekommer flest gånger.</li></ul>
$$\text{medelvärde} = \frac{\text{summan av alla värden}}{\text{antalet värden}}$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Medelvärdet</b> svarar på frågan: om alla värden jämnades ut så att de blev lika stora, hur stort skulle varje värde då bli? Summan delas lika mellan alla.</p><p><b>Medianen</b> påverkas inte av enstaka extrema värden. I $2, 3, 3, 6, 11$ drar det stora värdet $11$ upp medelvärdet till $5$, men medianen är fortfarande $3$.</p><p><b>Typvärdet</b> kan användas även när värdena inte är tal, till exempel för att beskriva den vanligaste favoritfärgen i en klass.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Bestäm medelvärde, median och typvärde för $2, 3, 3, 6, 11$.</p><p>Medelvärde: $\dfrac{2 + 3 + 3 + 6 + 11}{5} = \dfrac{25}{5} = 5$.</p><p>Median: värdena står redan i ordning. Det mittersta av fem värden är nummer $3$, alltså $3$.</p><p>Typvärde: $3$ förekommer två gånger, oftare än något annat, så typvärdet är $3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm medianen för $7, 12, 4, 9, 15, 4$.</p><p>Sortera: $4, 4, 7, 9, 12, 15$.</p><p>Antalet är $6$, alltså jämnt. De två mittersta är $7$ och $9$.</p><p>Medianen: $\dfrac{7 + 9}{2} = \dfrac{16}{2} = 8$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm medelvärde, median och typvärde för $13, 4, 8, 4, 20, 1, 6$.</p><p>Medelvärde: summan är $13 + 4 + 8 + 4 + 20 + 1 + 6 = 56$ och antalet är $7$. $\dfrac{56}{7} = 8$.</p><p>Median: sortera, $1, 4, 4, 6, 8, 13, 20$. Det mittersta av sju värden är nummer $4$, alltså $6$.</p><p>Typvärde: $4$ förekommer två gånger, så typvärdet är $4$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att ta det mittersta värdet utan att först sortera värdena.</li>
<li>Att dela med fel antal när man räknar medelvärde. Räkna hur många värden det finns, även de som är lika.</li></ul>`,
            uppg: [
              function () {
                var n = pick([5, 6, 7]), t = rnd(0, 2), v = [];
                for (var i = 0; i < n; i++) v.push(rnd(1, 20));
                if (t === 2) {
                  var m = v[0];
                  v = [m, m, m];
                  while (v.length < n) { var y = rnd(1, 20); if (y !== m && v.filter(function (z) { return z === y; }).length < 2) v.push(y); }
                  v = H.shuffle(v);
                }
                var sorted = v.slice().sort(function (a, b) { return a - b; }), sum = v.reduce(function (a, b) { return a + b; }, 0);
                if (t === 0 && sum % n) { v[0] += n - sum % n; sum = v.reduce(function (a, b) { return a + b; }, 0); sorted = v.slice().sort(function (a, b) { return a - b; }); }
                var vs = v.map(num).join(',\\ '), s, l, name = ['medelvärdet', 'medianen', 'typvärdet'][t];
                if (t === 0) { s = sum / n; l = [R`Summan: $${v.join(' + ')} = ${sum}$`, R`Antal värden: $${n}$`, R`Medelvärde: $\frac{${sum}}{${n}} = ${num(s)}$`]; }
                else if (t === 1) {
                  var mid = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2; s = mid;
                  l = [R`Sortera: $${sorted.join(',\\ ')}$`, n % 2 ? R`Det mittersta (nummer $${(n + 1) / 2}$) är $${num(s)}$.` : R`Antalet är jämnt. De två mittersta är $${sorted[n / 2 - 1]}$ och $${sorted[n / 2]}$, så medianen är $\frac{${sorted[n / 2 - 1]} + ${sorted[n / 2]}}{2} = ${num(s)}$.`];
                } else { s = m; l = [R`Sortera: $${sorted.join(',\\ ')}$`, R`$${s}$ förekommer flest gånger, så typvärdet är $${s}$.`]; }
                return { q: R`Bestäm ${name} för värdena $${vs}$.`, svar: [{ v: s }], format: 'Svara med ett tal.', tips: t === 0 ? 'Summera och dela med antalet.' : (t === 1 ? 'Sortera värdena först.' : 'Vilket värde finns flest gånger?'), losning: steg(l) };
              }
            ]
          },
          {
            id: 'sannolikhet', namn: 'Sannolikhet', kort: 'Gynnsamma utfall delat med möjliga utfall.', sok: 'tärning chans',
            teori: R`<p><b>Sannolikhet</b> är ett mått på hur troligt det är att något händer. Varje möjligt resultat av ett försök kallas ett <b>utfall</b>. När man slår en tärning finns sex möjliga utfall: $1, 2, 3, 4, 5$ och $6$. De utfall man är ute efter kallas <b>gynnsamma utfall</b>.</p>
<h3>Formeln</h3>
<p>Om alla utfall är lika sannolika gäller</p>
$$P(\text{händelse}) = \frac{\text{antal gynnsamma utfall}}{\text{antal möjliga utfall}}$$
<p>En sannolikhet ligger alltid mellan $0$ (omöjligt) och $1$ (säkert). Den kan skrivas som bråk, decimaltal eller i procent: $\frac{1}{4} = 0{,}25 = 25\,\%$.</p>
<p>Sannolikheten att något <b>inte</b> händer är $1$ minus sannolikheten att det händer.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Om det finns $6$ lika sannolika utfall får vart och ett en lika stor del av chansen, alltså $\frac{1}{6}$. En händelse som består av $2$ av utfallen får $2$ sådana delar: $\frac{2}{6}$.</p><p>Sannolikheten säger också vad som händer i längden. Slår man en tärning $600$ gånger blir det ungefär $\frac{1}{6} \cdot 600 = 100$ sexor, även om det sällan blir exakt $100$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Vad är sannolikheten att slå minst en femma med en vanlig tärning?</p><p>Möjliga utfall: $6$. Gynnsamma utfall: $5$ och $6$, alltså $2$ st.</p><p>$P = \dfrac{2}{6} = \dfrac{1}{3}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Vad är sannolikheten att slå ett jämnt tal?</p><p>Gynnsamma utfall: $2$, $4$ och $6$, alltså $3$ st av $6$ möjliga.</p><p>$P = \dfrac{3}{6} = \dfrac{1}{2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>I en påse finns $4$ röda, $7$ blå och $3$ gröna kulor. Du drar en kula utan att titta. Vad är sannolikheten att den är röd? Att den inte är grön?</p><p>Totalt antal kulor: $4 + 7 + 3 = 14$.</p><p>Röd: $P = \dfrac{4}{14} = \dfrac{2}{7}$.</p><p>Inte grön: $14 - 3 = 11$ kulor är inte gröna, så $P = \dfrac{11}{14}$. (Kontroll: $1 - \frac{3}{14} = \frac{11}{14}$.)</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att dela med antalet <b>andra</b> kulor i stället för det totala antalet: $\frac{4}{10}$ är fel för röd kula ovan, nämnaren ska vara $14$.</li>
<li>Att glömma att förkorta bråket när uppgiften vill ha svaret i enklaste form.</li></ul>`,
            uppg: [
              function () {
                if (Math.random() < 0.5) {
                  var r = rnd(1, 8), b = rnd(1, 8), g = rnd(1, 6), tot = r + b + g, col = pick(['röd', 'blå']), fav = col === 'röd' ? r : b;
                  return { q: R`I en påse finns $${r}$ röda, $${b}$ blå och $${g}$ gröna kulor. Du drar en kula utan att titta. Vad är sannolikheten att den är ${col}?`, svar: [{ etikett: '$P =$', v: fav / tot }], format: 'Svara med ett bråk, t.ex. 3/10.', tips: 'Hur många kulor finns det totalt?', losning: steg([R`Totalt: $${r} + ${b} + ${g} = ${tot}$ kulor.`, R`Gynnsamma: $${fav}$ ${col === 'röd' ? 'röda' : 'blå'}.`, R`$P = \frac{${fav}}{${tot}}${H.gcd(fav, tot) !== 1 ? ' = ' + frac(fav, tot) : ''}$`]) };
                }
                var opts = [['ett jämnt tal', 3, '2, 4 och 6'], ['en sexa', 1, '6'], ['minst en fyra', 3, '4, 5 och 6'], ['högst en tvåa', 2, '1 och 2'], ['ett tal som är delbart med 3', 2, '3 och 6']];
                var o = pick(opts);
                return { q: R`Du slår en vanlig tärning. Vad är sannolikheten att du får ${o[0]}?`, svar: [{ etikett: '$P =$', v: o[1] / 6 }], format: 'Svara med ett bråk, t.ex. 1/6.', tips: 'En tärning har sex lika sannolika utfall. Vilka av dem är gynnsamma?', losning: steg([R`Gynnsamma utfall: ${o[2]}, alltså $${o[1]}$ st.`, R`$P = \frac{${o[1]}}{6}${o[1] > 1 ? ' = ' + frac(o[1], 6) : ''}$`]) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
