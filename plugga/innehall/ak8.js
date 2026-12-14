(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';

  Plugga.kurs({
    id: 'ak8', kort: 'Åk 8', namn: 'Årskurs 8', grupp: 'hs',
    beskr: 'Potenser, förändringsfaktor, parenteser, ekvationer, cirklar, volym och sannolikhet.',
    omraden: [
      {
        id: 'tal', namn: 'Potenser och rötter', beskr: 'Potenser, grundpotensform och kvadratrötter.',
        moment: [
          {
            id: 'potenser', namn: 'Potenser', kort: 'Bas, exponent och potenslagar.', sok: 'exponent upphöjt',
            teori: R`<p>En <b>potens</b> är ett kortare sätt att skriva upprepad multiplikation av samma tal: $2^4 = 2\cdot2\cdot2\cdot2 = 16$. Talet $2$ är <b>basen</b> och $4$ är <b>exponenten</b>. Exponenten talar om hur många gånger basen ska multipliceras med sig själv. Potenser används när man räknar med mycket stora eller mycket små tal, och med areor och volymer.</p>
<h3>Potenslagarna</h3>
<p>När basen är densamma gäller:</p>
<ul><li>$a^m \cdot a^n = a^{m+n}$ (addera exponenterna)</li><li>$\dfrac{a^m}{a^n} = a^{m-n}$ (subtrahera exponenterna)</li><li>$(a^m)^n = a^{m\cdot n}$ (multiplicera exponenterna)</li><li>$a^0 = 1$ (för $a \ne 0$)</li></ul>
<div class="pl-box"><b>Se upp</b>$(-3)^2 = 9$ men $-3^2 = -9$, eftersom potensen räknas före minustecknet.</div>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Multiplikation:</b> $a^3 \cdot a^2 = (a \cdot a \cdot a)\cdot(a \cdot a)$. Det är fem $a$ som multipliceras, alltså $a^5 = a^{3+2}$.</p><p><b>Division:</b> $\dfrac{a^5}{a^2} = \dfrac{a \cdot a \cdot a \cdot a \cdot a}{a \cdot a}$. Två $a$ i nämnaren tar ut två $a$ i täljaren, och kvar blir $a \cdot a \cdot a = a^3 = a^{5-2}$.</p><p><b>Potens av potens:</b> $(a^2)^3 = a^2 \cdot a^2 \cdot a^2 = a^{2+2+2} = a^6 = a^{2 \cdot 3}$.</p><p><b>Exponenten noll:</b> $\dfrac{a^3}{a^3} = 1$ eftersom ett tal delat med sig självt är $1$. Enligt divisionsregeln är det också $a^{3-3} = a^0$. Därför måste $a^0 = 1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $3^4$.</p><p>$3^4 = 3 \cdot 3 \cdot 3 \cdot 3$.</p><p>$3 \cdot 3 = 9$, $9 \cdot 3 = 27$, $27 \cdot 3 = 81$. Svar: $81$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Skriv som en potens: $5^3 \cdot 5^6$ och $\dfrac{7^8}{7^3}$.</p><p>Samma bas, multiplikation: addera exponenterna. $5^3 \cdot 5^6 = 5^{3+6} = 5^9$.</p><p>Samma bas, division: subtrahera exponenterna. $\dfrac{7^8}{7^3} = 7^{8-3} = 7^5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Skriv $(2^3)^4$ som en potens med basen $2$ och beräkna värdet.</p><p>Potens av potens: multiplicera exponenterna. $(2^3)^4 = 2^{3 \cdot 4} = 2^{12}$.</p><p>Kontroll: $2^3 = 8$ och $8^4 = 8 \cdot 8 \cdot 8 \cdot 8 = 4096$. Samtidigt är $2^{12} = 4096$. Det stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera basen med exponenten: $2^4$ är <b>inte</b> $2 \cdot 4 = 8$, utan $16$.</li>
<li>Att multiplicera exponenterna vid multiplikation: $3^2 \cdot 3^4 = 3^6$, inte $3^8$.</li>
<li>Att multiplicera baserna: $3^2 \cdot 3^4$ är inte $9^6$. Basen är kvar som den är.</li></ul>`,
            uppg: [
              function () {
                var b = rnd(2, 5), e = rnd(2, b === 2 ? 6 : (b === 3 ? 4 : 3)), s = Math.pow(b, e);
                return { q: R`Beräkna $${b}^{${e}}$.`, svar: [{ v: s }], format: HELTAL, tips: R`Multiplicera $${b}$ med sig själv $${e}$ gånger.`, losning: steg([R`$${b}^{${e}} = ${Array(e).fill(b).join(' \\cdot ')}$`, R`$= ${s}$`]) };
              },
              function () {
                var t = rnd(0, 2), a = rnd(2, 9), m = rnd(2, 9), n = rnd(2, 9), s, q, l;
                if (t === 0) { s = m + n; q = R`$${a}^{${m}} \cdot ${a}^{${n}} = ${a}^{\,?}$`; l = [R`Samma bas: addera exponenterna.`, R`$${m} + ${n} = ${s}$, alltså $${a}^{${s}}$.`]; }
                else if (t === 1) { if (n > m) { var tmp = m; m = n; n = tmp; } s = m - n; q = R`$\dfrac{${a}^{${m}}}{${a}^{${n}}} = ${a}^{\,?}$`; l = [R`Samma bas: subtrahera exponenterna.`, R`$${m} - ${n} = ${s}$, alltså $${a}^{${s}}$.`]; }
                else { m = rnd(2, 5); n = rnd(2, 5); s = m * n; q = R`$(${a}^{${m}})^{${n}} = ${a}^{\,?}$`; l = [R`Potens av en potens: multiplicera exponenterna.`, R`$${m} \cdot ${n} = ${s}$, alltså $${a}^{${s}}$.`]; }
                return { q: 'Vilken exponent ska stå där frågetecknet är? ' + q, svar: [{ etikett: 'Exponent:', v: s }], format: HELTAL, tips: 'Använd potenslagarna i teorin.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'grundpotensform', namn: 'Grundpotensform', kort: 'Skriv stora och små tal smidigt.', sok: 'tiopotens vetenskaplig form',
            teori: R`<p>Mycket stora och mycket små tal är jobbiga att skriva och läsa. Avståndet till solen är ungefär $150\,000\,000$ km, och det är lätt att räkna fel på nollorna. I <b>grundpotensform</b> skrivs talet i stället som $1{,}5 \cdot 10^8$ km.</p>
<h3>Definition</h3>
<p>Ett tal i grundpotensform skrivs $a \cdot 10^n$ där $1 \le a < 10$ och $n$ är ett heltal.</p>
<table><tr><th>$10^{3}$</th><th>$10^{2}$</th><th>$10^{1}$</th><th>$10^{0}$</th><th>$10^{-1}$</th><th>$10^{-2}$</th><th>$10^{-3}$</th></tr>
<tr><td>$1000$</td><td>$100$</td><td>$10$</td><td>$1$</td><td>$0{,}1$</td><td>$0{,}01$</td><td>$0{,}001$</td></tr></table>
<h3>Metod</h3>
<ol><li>Flytta kommat så att det står exakt en siffra (som inte är noll) före kommat. Det ger $a$.</li>
<li>Räkna hur många steg du flyttade kommat. Det ger exponentens storlek.</li>
<li>Flyttade du <b>åt vänster</b> (talet var stort) blir exponenten <b>positiv</b>. Flyttade du <b>åt höger</b> (talet var mindre än $1$) blir den <b>negativ</b>.</li></ol>
<ul><li>$45\,000 = 4{,}5 \cdot 10^4$ (kommat flyttas 4 steg åt vänster)</li><li>$0{,}0032 = 3{,}2 \cdot 10^{-3}$ (kommat flyttas 3 steg åt höger)</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$4{,}5 \cdot 10^4 = 4{,}5 \cdot 10\,000 = 45\,000$. Att multiplicera med $10\,000$ flyttar kommat $4$ steg åt höger. När vi skriver om $45\,000$ gör vi det baklänges: kommat flyttas $4$ steg åt vänster, och exponenten blir $4$.</p><p>Negativa exponenter följer samma mönster. Varje gång exponenten minskar med $1$ delas värdet med $10$: $10^1 = 10$, $10^0 = 1$, $10^{-1} = 0{,}1$, $10^{-2} = 0{,}01$, $10^{-3} = 0{,}001$. Därför är $3{,}2 \cdot 10^{-3} = 3{,}2 \cdot 0{,}001 = 0{,}0032$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Skriv $45\,000$ i grundpotensform.</p><p>Kommat står efter sista nollan: $45\,000{,}0$. Flytta det tills en siffra står före: $4{,}5$.</p><p>Kommat flyttades $4$ steg åt vänster, så $n = 4$. Svar: $4{,}5 \cdot 10^4$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Skriv $7\,300\,000$ i grundpotensform.</p><p>Flytta kommat så att talet blir $7{,}3$. Det är $6$ steg åt vänster.</p><p>Svar: $7{,}3 \cdot 10^6$. Kontroll: $7{,}3 \cdot 1\,000\,000 = 7\,300\,000$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Skriv $0{,}00058$ i grundpotensform.</p><p>Kommat ska stå efter den första siffran som inte är noll, alltså efter $5$: $5{,}8$.</p><p>Kommat flyttas förbi $0$, $0$, $0$ och $5$, alltså $4$ steg åt höger. Då är $n = -4$.</p><p>Svar: $5{,}8 \cdot 10^{-4}$. Kontroll: $5{,}8 \cdot 0{,}0001 = 0{,}00058$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>$45 \cdot 10^3$ har rätt värde men är <b>inte</b> grundpotensform, eftersom $45$ inte ligger mellan $1$ och $10$.</li>
<li>Att få fel tecken på exponenten. Stora tal ger positiv exponent, tal mindre än $1$ ger negativ exponent.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(11, 99) / 10, n = pick([3, 4, 5, 6, 7, -2, -3, -4]), x = a * Math.pow(10, n);
                var xs = n > 0 ? String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : num(H.round(x, 8));
                return { q: R`Skriv $${xs}$ i grundpotensform $a \cdot 10^n$.`, svar: [{ etikett: '$a =$', v: a }, { etikett: '$n =$', v: n }], format: 'Fyll i a (mellan 1 och 10) och exponenten n.', tips: R`Flytta kommat tills det står en siffra framför det. Räkna stegen.`, losning: steg([R`Flytta kommat så att talet hamnar mellan 1 och 10: $${num(a)}$.`, R`Kommat flyttades $${Math.abs(n)}$ steg åt ${n > 0 ? 'vänster, så exponenten blir positiv' : 'höger, så exponenten blir negativ'}.`, R`$${xs} = ${num(a)} \cdot 10^{${n}}$`]) };
              }
            ]
          },
          {
            id: 'kvadratrotter', namn: 'Kvadratrötter', kort: 'Vilket tal gånger sig självt blir ...?', sok: 'roten ur',
            teori: R`<p>Att dra <b>kvadratroten</b> ur ett tal är motsatsen till att kvadrera (upphöja till $2$). Har en kvadrat arean $49\ \text{cm}^2$ är sidan $\sqrt{49} = 7$ cm, eftersom $7 \cdot 7 = 49$.</p>
<h3>Definition</h3>
<p>Kvadratroten ur ett tal $a$, skrivet $\sqrt{a}$, är det positiva tal som multiplicerat med sig självt blir $a$. $\sqrt{49} = 7$ eftersom $7 \cdot 7 = 49$. (Även $(-7)\cdot(-7) = 49$, men $\sqrt{49}$ betyder alltid den positiva lösningen, $7$.)</p>
<p>Lär dig kvadraterna utantill, så går rötterna snabbt:</p>
<table><tr><th>$x$</th><td>$1$</td><td>$2$</td><td>$3$</td><td>$4$</td><td>$5$</td><td>$6$</td><td>$7$</td><td>$8$</td><td>$9$</td><td>$10$</td><td>$11$</td><td>$12$</td><td>$13$</td><td>$14$</td><td>$15$</td></tr>
<tr><th>$x^2$</th><td>$1$</td><td>$4$</td><td>$9$</td><td>$16$</td><td>$25$</td><td>$36$</td><td>$49$</td><td>$64$</td><td>$81$</td><td>$100$</td><td>$121$</td><td>$144$</td><td>$169$</td><td>$196$</td><td>$225$</td></tr></table>
<p>Är talet inte en kvadrat blir roten inte ett heltal. Då kan du uppskatta: $\sqrt{20}$ ligger mellan $\sqrt{16} = 4$ och $\sqrt{25} = 5$. Med räknare får du $\sqrt{20} \approx 4{,}47$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>En kvadrat med sidan $s$ har arean $s \cdot s = s^2$. Kvadratroten går åt andra hållet: från arean tillbaka till sidan. Att kvadrera och att dra roten tar alltså ut varandra, till exempel $\sqrt{7^2} = \sqrt{49} = 7$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $\sqrt{144}$.</p><p>Vilket tal gånger sig självt blir $144$? $12 \cdot 12 = 144$.</p><p>Svar: $\sqrt{144} = 12$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\sqrt{81} + \sqrt{16}$.</p><p>Räkna varje rot för sig: $\sqrt{81} = 9$ eftersom $9 \cdot 9 = 81$, och $\sqrt{16} = 4$ eftersom $4 \cdot 4 = 16$.</p><p>Addera: $9 + 4 = 13$.</p><p>Observera att $\sqrt{81 + 16} = \sqrt{97} \approx 9{,}85$, vilket är något annat.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\sqrt{196}$ utan räknare.</p><p>$13^2 = 169$ och $15^2 = 225$, så roten ligger mellan $13$ och $15$.</p><p>Prova $14$: $14 \cdot 14 = 196$. Svar: $\sqrt{196} = 14$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att dela med $2$: $\sqrt{64}$ är $8$, inte $32$.</li>
<li>Att tro att $\sqrt{a + b} = \sqrt{a} + \sqrt{b}$. Till exempel är $\sqrt{9 + 16} = \sqrt{25} = 5$, medan $\sqrt{9} + \sqrt{16} = 3 + 4 = 7$.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(2, 15), b = rnd(2, 9), t = rnd(0, 1);
                if (t === 0) return { q: R`Beräkna $\sqrt{${a * a}}$.`, svar: [{ v: a }], format: HELTAL, tips: R`Vilket tal gånger sig självt blir $${a * a}$?`, losning: steg([R`$${a} \cdot ${a} = ${a * a}$`, R`Alltså är $\sqrt{${a * a}} = ${a}$.`]) };
                return { q: R`Beräkna $\sqrt{${a * a}} + \sqrt{${b * b}}$.`, svar: [{ v: a + b }], format: HELTAL, tips: 'Räkna ut varje rot för sig först.', losning: steg([R`$\sqrt{${a * a}} = ${a}$ och $\sqrt{${b * b}} = ${b}$`, R`$${a} + ${b} = ${a + b}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'procent', namn: 'Procent och förändring', beskr: 'Förändringsfaktor, ökning, minskning och procentenheter.',
        moment: [
          {
            id: 'forandringsfaktor', namn: 'Förändringsfaktor', kort: 'Ökning och minskning i ett steg.', sok: 'öka minska procent ny',
            teori: R`<p>När något ökar eller minskar med en viss procent kan du räkna ut det nya värdet direkt, i ett enda steg, med en <b>förändringsfaktor</b>. Det är särskilt smidigt vid prisändringar, löneökningar och rabatter.</p>
<h3>Från procent till förändringsfaktor</h3>
<ul><li>Ökning med $p\,\%$: faktor $1 + \frac{p}{100}$. En ökning med $12\,\%$ ger faktorn $1{,}12$.</li>
<li>Minskning med $p\,\%$: faktor $1 - \frac{p}{100}$. En minskning med $30\,\%$ ger faktorn $0{,}70$.</li></ul>
$$\text{nytt värde} = \text{förändringsfaktor} \cdot \text{gammalt värde}$$
<h3>Från förändringsfaktor till procent</h3>
<p>Är faktorn större än $1$ är det en ökning, är den mindre än $1$ är det en minskning. Jämför med $1$: faktorn $1{,}08$ betyder en ökning med $0{,}08 = 8\,\%$, och faktorn $0{,}85$ betyder en minskning med $1 - 0{,}85 = 0{,}15 = 15\,\%$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Det gamla värdet är $100\,\%$. Ökar det med $12\,\%$ blir det nya värdet $100\,\% + 12\,\% = 112\,\%$ av det gamla, och $112\,\% = 1{,}12$. Därför kan man multiplicera med $1{,}12$ direkt.</p><p>Minskar något med $30\,\%$ är $100\,\% - 30\,\% = 70\,\%$ kvar, och $70\,\% = 0{,}70$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En tröja för $400$ kr sänks med $25\,\%$. Vad blir det nya priset?</p><p>Förändringsfaktor: $1 - 0{,}25 = 0{,}75$.</p><p>Nytt pris: $0{,}75 \cdot 400 = 300$ kr.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Ett pris på $360$ kr höjs med $15\,\%$. Vad blir det nya priset?</p><p>Förändringsfaktor: $1 + 0{,}15 = 1{,}15$.</p><p>Nytt pris: $1{,}15 \cdot 360 = 414$ kr.</p><p>Kontroll i två steg: $0{,}15 \cdot 360 = 54$ och $360 + 54 = 414$ kr.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Vilken procentuell förändring motsvarar förändringsfaktorerna $1{,}4$ och $0{,}9$?</p><p>$1{,}4 > 1$, alltså en ökning: $1{,}4 - 1 = 0{,}4 = 40\,\%$.</p><p>$0{,}9 < 1$, alltså en minskning: $1 - 0{,}9 = 0{,}1 = 10\,\%$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att en minskning med $5\,\%$ ger faktorn $0{,}5$ eller $0{,}05$. Rätt är $1 - 0{,}05 = 0{,}95$.</li>
<li>Att läsa faktorn $1{,}4$ som en ökning med $4\,\%$. Det är $40\,\%$, eftersom $0{,}4 = 40\,\%$. ($4\,\%$ ökning ger faktorn $1{,}04$.)</li></ul>`,
            uppg: [
              function () {
                var up = Math.random() < 0.5, p = pick([5, 10, 15, 20, 25, 30, 40, 50]), n = rnd(2, 30) * 20, f = up ? 1 + p / 100 : 1 - p / 100, s = H.round(f * n, 6);
                return { q: up ? R`Ett pris på $${n}$ kr höjs med $${p}\,\%$. Vad blir det nya priset?` : R`Ett pris på $${n}$ kr sänks med $${p}\,\%$. Vad blir det nya priset?`, svar: [{ v: s, efter: 'kr' }], format: 'Svara med ett tal.', tips: R`Förändringsfaktorn är $${num(f)}$.`, losning: steg([R`${up ? 'Ökning' : 'Minskning'} med $${p}\,\%$ ger förändringsfaktorn $${num(f)}$.`, R`$${num(f)} \cdot ${n} = ${num(s)}$ kr`]) };
              },
              function () {
                var f = pick([1.05, 1.08, 1.12, 1.25, 1.4, 0.95, 0.9, 0.85, 0.7, 0.6]), p = H.round(Math.abs(f - 1) * 100, 6), up = f > 1;
                return { q: R`En förändringsfaktor är $${num(f)}$. Hur många procent ${up ? 'ökning' : 'minskning'} motsvarar det?`, svar: [{ v: p, efter: R`$\%$` }], format: 'Svara med ett tal (utan procenttecken).', tips: 'Jämför faktorn med 1.', losning: steg([up ? R`$${num(f)} - 1 = ${num(H.round(f - 1, 6))}$` : R`$1 - ${num(f)} = ${num(H.round(1 - f, 6))}$`, R`$${num(H.round(Math.abs(f - 1), 6))} = ${num(p)}\,\%$, alltså en ${up ? 'ökning' : 'minskning'} med $${num(p)}\,\%$.`]) };
              }
            ]
          },
          {
            id: 'procentenheter', namn: 'Procent och procentenheter', kort: 'Skillnaden mellan procent och procentenheter.', sok: 'procentenhet',
            teori: R`<p>I nyheter talas det ofta om räntor, arbetslöshet och valresultat som redan anges i procent. När en sådan andel förändras kan man beskriva förändringen på två sätt, och det är viktigt att hålla isär dem.</p>
<h3>Två sätt att beskriva förändringen</h3>
<ul><li><b>Procentenheter</b>: skillnaden mellan procentsatserna. Från $20\,\%$ till $25\,\%$ är en ökning med $25 - 20 = 5$ procentenheter.</li>
<li><b>Procent</b>: förändringen jämfört med startvärdet. $\frac{5}{20} = 0{,}25$, alltså en ökning med $25\,\%$.</li></ul>
$$\text{ökning i procent} = \frac{\text{ökning i procentenheter}}{\text{startvärdet}}$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Procentenheter är bara en vanlig skillnad, som när man räknar ut hur många grader varmare det blev. Procent beskriver däremot hur stor förändringen är <b>i förhållande till</b> det man började med.</p><p>Tänk på ett parti som går från $2\,\%$ till $4\,\%$ av rösterna. Det är bara $2$ procentenheter, men partiet har fördubblat sitt stöd. Ökningen i procent är $\frac{2}{2} = 1 = 100\,\%$. Därför kan samma förändring låta liten eller stor beroende på vilket mått man använder.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Andelen ökade från $20\,\%$ till $25\,\%$.</p><p>Procentenheter: $25 - 20 = 5$ procentenheter.</p><p>Procent: $\dfrac{5}{20} = 0{,}25 = 25\,\%$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Andelen ökade från $10\,\%$ till $15\,\%$.</p><p>Procentenheter: $15 - 10 = 5$ procentenheter.</p><p>Procent: $\dfrac{5}{10} = 0{,}5 = 50\,\%$. Samma antal procentenheter som i exempel 1, men en mycket större ökning i procent, eftersom startvärdet var mindre.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Andelen ökade från $40\,\%$ till $45\,\%$.</p><p>Procentenheter: $45 - 40 = 5$ procentenheter.</p><p>Procent: $\dfrac{5}{40} = 0{,}125 = 12{,}5\,\%$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att säga "ökade med $5\,\%$" när man menar $5$ procentenheter.</li>
<li>Att dela med det nya värdet. Vid ökning i procent ska man alltid jämföra med <b>startvärdet</b>.</li></ul>`,
            uppg: [
              function () {
                var a = pick([10, 20, 25, 40, 50]), d = pick([5, 10]), b = a + d, t = Math.random() < 0.5;
                if (t) return { q: R`Andelen elever som går till skolan ökade från $${a}\,\%$ till $${b}\,\%$. Hur många <b>procentenheter</b> ökade andelen?`, svar: [{ v: d, efter: 'procentenheter' }], format: 'Svara med ett tal.', tips: 'Procentenheter är bara skillnaden.', losning: steg([R`$${b} - ${a} = ${d}$ procentenheter.`]) };
                return { q: R`Andelen elever som går till skolan ökade från $${a}\,\%$ till $${b}\,\%$. Hur många <b>procent</b> ökade andelen?`, svar: [{ v: d / a * 100, efter: R`$\%$`, tol: 0.05 }], format: 'Svara med ett tal (utan procenttecken).', tips: 'Jämför ökningen med startvärdet.', losning: steg([R`Ökningen är $${d}$ procentenheter.`, R`Jämfört med startvärdet: $\frac{${d}}{${a}} = ${num(H.round(d / a, 4))}$`, R`Det är en ökning med $${num(H.round(d / a * 100, 2))}\,\%$.`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'algebra', namn: 'Algebra', beskr: 'Parenteser och ekvationer med x på båda sidor.',
        moment: [
          {
            id: 'parenteser', namn: 'Parenteser', kort: 'Multiplicera in och ta bort parenteser.', sok: 'distributiva lagen multiplicera in',
            teori: R`<p>Ett uttryck som $3(x + 4)$ betyder $3$ gånger hela parentesen. För att kunna förenkla uttrycket, eller lösa ekvationer som innehåller parenteser, behöver man kunna <b>multiplicera in</b> talet i parentesen. Regeln kallas den <b>distributiva lagen</b>.</p>
<h3>Regler</h3>
<p>När ett tal står framför en parentes multipliceras det med <b>varje</b> term i parentesen:</p>
$$a(b + c) = ab + ac$$
$$3(x + 4) = 3x + 12 \qquad -2(x - 5) = -2x + 10$$
<ul><li>Ett <b>minustecken</b> framför en parentes byter tecken på alla termer inuti: $-(x - 3) = -x + 3$.</li>
<li>Ett <b>plustecken</b> framför en parentes kan tas bort utan att något ändras: $+(x - 3) = x - 3$.</li>
<li>Efter att parentesen är borta förenklar du genom att slå ihop $x$-termer och tal.</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$3(x + 4)$ betyder $(x + 4) + (x + 4) + (x + 4)$. Där finns tre $x$ och tre fyror, alltså $3x + 12$.</p><p>Man kan också tänka på area. En rektangel med höjden $3$ och längden $x + 4$ kan delas i två rektanglar: en med arean $3 \cdot x$ och en med arean $3 \cdot 4$. Hela arean är $3x + 12$.</p><p>Kontrollera med siffror: $3(10 + 4) = 3 \cdot 14 = 42$ och $3 \cdot 10 + 3 \cdot 4 = 30 + 12 = 42$.</p><p>Ett minustecken framför parentesen betyder $-1$ gånger parentesen, så varje term multipliceras med $-1$ och byter tecken.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Förenkla $4(x - 3) + 2x - 5$.</p><p>Multiplicera in: $4 \cdot x = 4x$ och $4 \cdot (-3) = -12$. Uttrycket blir $4x - 12 + 2x - 5$.</p><p>Slå ihop: $4x + 2x = 6x$ och $-12 - 5 = -17$. Svar: $6x - 17$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Multiplicera in $-2(x - 5)$.</p><p>$(-2) \cdot x = -2x$.</p><p>$(-2) \cdot (-5) = 10$ (lika tecken ger plus).</p><p>Svar: $-2x + 10$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Förenkla $-3(x + 2) + 5x + 9$ och skriv svaret som $ax + b$.</p><p>Multiplicera in: $(-3)\cdot x = -3x$ och $(-3)\cdot 2 = -6$. Uttrycket blir $-3x - 6 + 5x + 9$.</p><p>$x$-termer: $-3x + 5x = 2x$. Tal: $-6 + 9 = 3$.</p><p>Svar: $2x + 3$, alltså $a = 2$ och $b = 3$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara multiplicera den första termen: $3(x + 4)$ är <b>inte</b> $3x + 4$.</li>
<li>Att glömma teckenregeln: $-2(x - 5)$ blir $-2x + 10$, inte $-2x - 10$.</li></ul>`,
            uppg: [
              function () {
                var a = nz(-6, 7), b = nz(-9, 9), c = nz(-5, 5), d = nz(-9, 9);
                while (a + c === 0) c = nz(-5, 5);
                var e = R`${a === 1 ? '' : (a === -1 ? '-' : num(a))}(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})${H.term(c, 'x')}${H.term(d, '')}`;
                return { q: R`Förenkla $${e}$ och skriv svaret som $ax + b$.`, svar: [{ etikett: '$a =$', v: a + c }, { etikett: '$b =$', v: a * b + d }], format: 'Fyll i talen a och b.', tips: R`Multiplicera $${num(a)}$ med både $x$ och $${num(b)}$ först.`, losning: steg([R`$${a === 1 ? '' : (a === -1 ? '-' : num(a))}(x ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = ${H.poly([a, a * b])}$`, R`Hela uttrycket: $${H.poly([a, a * b])}${H.term(c, 'x')}${H.term(d, '')}$`, R`Slå ihop: $${H.poly([a + c, a * b + d])}$`]) };
              }
            ]
          },
          {
            id: 'ekvationer', namn: 'Ekvationer med x på båda sidor', kort: 'Samla x på ena sidan.', sok: 'lösa ekvation',
            teori: R`<p>I många ekvationer finns $x$ på <b>båda sidor</b> om likhetstecknet, till exempel $5x - 3 = 2x + 9$. Sådana ekvationer löses med samma balansmetod som tidigare: gör samma sak på båda sidor. Det nya är att du också kan addera eller subtrahera $x$-termer på båda sidor.</p>
<h3>Metod</h3>
<ol><li>Finns det parenteser: multiplicera in dem först.</li>
<li>Samla alla $x$-termer på ena sidan genom att subtrahera (eller addera) en $x$-term på båda sidor.</li>
<li>Samla alla tal på den andra sidan.</li>
<li>Dela med talet framför $x$.</li>
<li>Kontrollera genom att sätta in svaret i båda leden i den ursprungliga ekvationen.</li></ol>
<p>Tips: samla gärna $x$ på den sida där det finns flest $x$, så slipper du negativa tal framför $x$. Båda sätten ger samma svar.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$x$ står för ett tal, så $2x$ är också ett tal, även om vi inte vet vilket. Om båda sidor är lika stora är de fortfarande lika stora om man drar bort samma tal $2x$ från båda. Därför ändras inte lösningen när man flyttar över $x$-termer på det här sättet.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös ekvationen $5x - 3 = 2x + 9$.</p>$$\begin{aligned} 5x - 3 &= 2x + 9 && \text{dra bort } 2x\\ 3x - 3 &= 9 && \text{addera 3}\\ 3x &= 12 && \text{dela med 3}\\ x &= 4 \end{aligned}$$<p>Kontroll: vänster led $5 \cdot 4 - 3 = 17$, höger led $2 \cdot 4 + 9 = 17$. Det stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös ekvationen $3x + 5 = 7x - 3$.</p>$$\begin{aligned} 3x + 5 &= 7x - 3 && \text{dra bort } 7x\\ -4x + 5 &= -3 && \text{dra bort 5}\\ -4x &= -8 && \text{dela med } -4\\ x &= 2 \end{aligned}$$<p>Alternativt kan du dra bort $3x$ i första steget: $5 = 4x - 3$, sedan $8 = 4x$ och $x = 2$. Samma svar.</p><p>Kontroll: vänster led $3 \cdot 2 + 5 = 11$, höger led $7 \cdot 2 - 3 = 11$. Det stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös ekvationen $3(x - 4) = 5x + 2$.</p>$$\begin{aligned} 3(x - 4) &= 5x + 2 && \text{multiplicera in}\\ 3x - 12 &= 5x + 2 && \text{dra bort } 5x\\ -2x - 12 &= 2 && \text{addera 12}\\ -2x &= 14 && \text{dela med } -2\\ x &= -7 \end{aligned}$$<p>Kontroll: vänster led $3(-7 - 4) = 3 \cdot (-11) = -33$, höger led $5 \cdot (-7) + 2 = -35 + 2 = -33$. Det stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att "flytta över" en term utan att byta tecken. Tänk i stället: vad gör jag på båda sidor?</li>
<li>Att bara multiplicera in i den första termen i parentesen: $3(x - 4)$ är $3x - 12$, inte $3x - 4$.</li>
<li>Att tappa minustecknet när man delar med ett negativt tal: $-4x = -8$ ger $x = 2$.</li></ul>`,
            uppg: [
              function () {
                var x = nz(-7, 9), a = rnd(2, 9), c = rnd(1, 8); while (c === a) c = rnd(1, 8);
                var b = nz(-12, 12), d = (a - c) * x + b;
                var L = H.poly([a, b]), Rr = H.poly([c, d]);
                return { q: R`Lös ekvationen $${L} = ${Rr}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: R`Subtrahera $${c === 1 ? '' : c}x$ från båda sidor först.`, losning: steg([R`Subtrahera $${c === 1 ? '' : c}x$: $${H.poly([a - c, b])} = ${num(d)}$`, R`${b > 0 ? 'Subtrahera' : 'Addera'} $${Math.abs(b)}$: $${H.term(a - c, 'x', true)} = ${num(d - b)}$`, (a - c !== 1 ? R`Dela med $${a - c}$: ` : '') + R`$x = ${num(x)}$`, R`Kontroll: vänster led $= ${num(a * x + b)}$, höger led $= ${num(c * x + d)}$ ✓`]), kontroll: function () { return a * x + b === c * x + d; } };
              },
              function () {
                var x = nz(-6, 8), a = rnd(2, 5), b = nz(-6, 6), c = rnd(2, 9);
                var rhs = a * (x + b) - c * x;
                // a(x + b) = c x + rhs  -> lös ut x
                if (a === c) { c = a + 1; rhs = a * (x + b) - c * x; }
                return { q: R`Lös ekvationen $${a}(x ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = ${H.poly([c, rhs])}$.`, svar: [{ etikett: '$x =$', v: x }], format: HELTAL, tips: 'Multiplicera in i parentesen först.', losning: steg([R`Multiplicera in: $${H.poly([a, a * b])} = ${H.poly([c, rhs])}$`, R`Samla $x$ till vänster och tal till höger: $${H.term(a - c, 'x', true)} = ${num(rhs - a * b)}$`, R`Dela med $${num(a - c)}$: $x = ${num(x)}$`]), kontroll: function () { return a * (x + b) === c * x + rhs; } };
              }
            ]
          }
        ]
      },
      {
        id: 'geometri', namn: 'Geometri', beskr: 'Cirkeln, volym och areaenheter.',
        moment: [
          {
            id: 'cirkeln', namn: 'Cirkelns omkrets och area', kort: 'Räkna med π.', sok: 'pi radie diameter',
            teori: R`<p>En <b>cirkel</b> består av alla punkter som ligger på samma avstånd från en mittpunkt. Avståndet från mittpunkten till cirkeln kallas <b>radien</b> $r$. En sträcka tvärs över cirkeln genom mittpunkten kallas <b>diametern</b> $d$, och den är dubbelt så lång som radien: $d = 2r$.</p>
<h3>Formler</h3>
<p>För en cirkel med radien $r$ och diametern $d = 2r$ gäller:</p>
$$O = \pi d = 2\pi r \qquad A = \pi r^2$$
<p>$\pi \approx 3{,}14$. Använd gärna $\pi$-knappen på räknaren, så blir svaret noggrannare. Svaret kan också skrivas exakt med $\pi$, till exempel $25\pi\ \text{cm}^2$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Omkretsen:</b> för alla cirklar, stora som små, är omkretsen ungefär $3{,}14$ gånger så lång som diametern. Det talet kallas $\pi$ (pi). Alltså är $O = \pi \cdot d$, och eftersom $d = 2r$ är $O = 2\pi r$.</p><p><b>Arean:</b> dela cirkeln i många smala tårtbitar och lägg dem omväxlande upp och ner bredvid varandra. Då bildas nästan en rektangel. Höjden är radien $r$, och längden är halva omkretsen, $\pi r$. Arean blir $\pi r \cdot r = \pi r^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>En cirkel har radien $5$ cm. Beräkna arean.</p><p>$A = \pi r^2 = \pi \cdot 5^2 = 25\pi$.</p><p>$25\pi \approx 78{,}5\ \text{cm}^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En cirkel har radien $7$ cm. Beräkna omkretsen.</p><p>$O = 2\pi r = 2 \cdot \pi \cdot 7 = 14\pi$.</p><p>$14\pi \approx 44{,}0$ cm.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En cirkel har diametern $18$ cm. Beräkna arean.</p><p>Radien är halva diametern: $r = 18 / 2 = 9$ cm.</p><p>$A = \pi \cdot 9^2 = 81\pi \approx 254{,}5\ \text{cm}^2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att sätta in diametern i stället för radien i $A = \pi r^2$. Med $d = 18$ skulle man få $324\pi$, vilket är fyra gånger för stort.</li>
<li>Att räkna $r^2$ som $2r$: $5^2 = 25$, inte $10$.</li>
<li>Att blanda ihop enheterna: omkrets i cm, area i $\text{cm}^2$.</li></ul>`,
            uppg: [
              function () {
                var r = rnd(2, 15), t = rnd(0, 2), s, q, l;
                if (t === 0) { s = Math.PI * r * r; q = R`En cirkel har radien $${r}$ cm. Beräkna arean.`; l = [R`$A = \pi r^2 = \pi \cdot ${r}^2 = ${r * r}\pi$`, R`$\approx ${num(H.round(s, 1))}\ \text{cm}^2$`]; }
                else if (t === 1) { s = 2 * Math.PI * r; q = R`En cirkel har radien $${r}$ cm. Beräkna omkretsen.`; l = [R`$O = 2\pi r = 2\pi \cdot ${r} = ${2 * r}\pi$`, R`$\approx ${num(H.round(s, 1))}$ cm`]; }
                else { s = Math.PI * r * r; q = R`En cirkel har diametern $${2 * r}$ cm. Beräkna arean.`; l = [R`Radien är halva diametern: $r = ${r}$ cm.`, R`$A = \pi \cdot ${r}^2 = ${r * r}\pi \approx ${num(H.round(s, 1))}\ \text{cm}^2$`]; }
                return { q: q, svar: [{ v: s, tol: 0.15 }], format: 'Svara med en decimal, t.ex. 12,6.', tips: t === 1 ? 'Omkretsen är 2πr.' : 'Arean är πr². Kom ihåg att det är radien som ska in.', losning: steg(l) };
              }
            ]
          },
          {
            id: 'volym', namn: 'Volym', kort: 'Rätblock, prisma och cylinder.', sok: 'liter kubikcentimeter',
            teori: R`<p><b>Volym</b> beskriver hur mycket plats en kropp tar, eller hur mycket som får plats i den. Volym mäts i kubikenheter, till exempel $\text{cm}^3$ (kubikcentimeter), som är volymen av en kub med sidan $1$ cm.</p>
<h3>Formler</h3>
<p>För ett <b>rätblock</b>, ett <b>prisma</b> och en <b>cylinder</b> gäller samma idé:</p>
$$V = \text{basytans area} \cdot \text{höjden}$$
<ul><li>Rätblock: basytan är en rektangel, så $V = l \cdot b \cdot h$.</li><li>Prisma: basytan kan till exempel vara en triangel. Räkna först ut basytans area $B$, sedan $V = B \cdot h$.</li><li>Cylinder: basytan är en cirkel med arean $\pi r^2$, så $V = \pi r^2 h$.</li></ul>
<p>$1\ \text{dm}^3 = 1$ liter och $1\ \text{cm}^3 = 1$ milliliter.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Tänk dig ett rätblock som är $4$ cm långt, $3$ cm brett och $2$ cm högt. På bottnen får det plats $4 \cdot 3 = 12$ kuber på $1\ \text{cm}^3$. Höjden är $2$ cm, så det får plats $2$ sådana lager: $12 \cdot 2 = 24\ \text{cm}^3$.</p><p>Basytans area talar alltså om hur många kubikcentimeter som får plats i ett lager som är $1$ cm högt, och höjden talar om hur många lager det finns. Samma resonemang fungerar för prismor och cylindrar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Ett rätblock har längden $6$ cm, bredden $4$ cm och höjden $5$ cm. Beräkna volymen.</p><p>$V = l \cdot b \cdot h = 6 \cdot 4 \cdot 5 = 24 \cdot 5 = 120\ \text{cm}^3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Ett prisma har en triangel som basyta. Triangeln har basen $6$ cm och höjden $4$ cm, och prismat är $10$ cm långt. Beräkna volymen.</p><p>Basytans area: $B = \dfrac{6 \cdot 4}{2} = 12\ \text{cm}^2$.</p><p>Volym: $V = 12 \cdot 10 = 120\ \text{cm}^3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En cylinder har radien $3$ cm och höjden $10$ cm. Beräkna volymen i hela $\text{cm}^3$.</p><p>Basytan: $\pi \cdot 3^2 = 9\pi\ \text{cm}^2$.</p><p>Volym: $V = 9\pi \cdot 10 = 90\pi \approx 282{,}7$, alltså ungefär $283\ \text{cm}^3$.</p><p>Det motsvarar ungefär $283$ ml, eftersom $1\ \text{cm}^3 = 1$ ml.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda diametern i stället för radien i $\pi r^2 h$.</li>
<li>Att skriva svaret i $\text{cm}^2$. Volym har alltid kubikenhet, till exempel $\text{cm}^3$.</li></ul>`,
            uppg: [
              function () {
                if (Math.random() < 0.5) {
                  var l = rnd(2, 12), b = rnd(2, 10), h = rnd(2, 10);
                  return { q: R`Ett rätblock har längden $${l}$ cm, bredden $${b}$ cm och höjden $${h}$ cm. Beräkna volymen.`, svar: [{ v: l * b * h, efter: R`$\text{cm}^3$` }], format: HELTAL, tips: 'Längd gånger bredd gånger höjd.', losning: steg([R`$V = ${l} \cdot ${b} \cdot ${h} = ${l * b * h}\ \text{cm}^3$`]) };
                }
                var r = rnd(2, 8), hh = rnd(3, 15), v = Math.PI * r * r * hh;
                return { q: R`En cylinder har radien $${r}$ cm och höjden $${hh}$ cm. Beräkna volymen.`, svar: [{ v: v, tol: 1, efter: R`$\text{cm}^3$` }], format: 'Svara i hela cm³.', tips: 'Basytan är en cirkel: πr².', losning: steg([R`Basytan: $\pi \cdot ${r}^2 = ${r * r}\pi\ \text{cm}^2$`, R`$V = ${r * r}\pi \cdot ${hh} = ${r * r * hh}\pi \approx ${Math.round(v)}\ \text{cm}^3$`]) };
              }
            ]
          },
          {
            id: 'areaenheter', namn: 'Area- och volymenheter', kort: 'cm², dm², m² och liter.', sok: 'enheter omvandla kvadrat',
            teori: R`<p>När du byter enhet för <b>area</b> eller <b>volym</b> räcker det inte att tänka som för längder. En meter är $10$ decimeter, men en kvadratmeter är <b>inte</b> $10$ kvadratdecimeter.</p>
<h3>Areaenheter</h3>
<p>När du byter <b>areaenhet</b> blir faktorn i kvadrat: $1\ \text{m} = 10\ \text{dm}$, så $1\ \text{m}^2 = 10 \cdot 10 = 100\ \text{dm}^2$.</p>
<ul><li>$1\ \text{m}^2 = 100\ \text{dm}^2$</li><li>$1\ \text{dm}^2 = 100\ \text{cm}^2$</li><li>$1\ \text{m}^2 = 100 \cdot 100 = 10\,000\ \text{cm}^2$</li></ul>
<h3>Volymenheter</h3>
<p>För <b>volym</b> blir faktorn i kubik: $1\ \text{m}^3 = 10 \cdot 10 \cdot 10 = 1000\ \text{dm}^3 = 1000$ liter.</p>
<ul><li>$1\ \text{m}^3 = 1000\ \text{dm}^3$</li><li>$1\ \text{dm}^3 = 1000\ \text{cm}^3$</li><li>$1\ \text{dm}^3 = 1$ liter, så $1\ \text{m}^3 = 1000$ liter</li></ul>
<p>Precis som för längder: till en <b>mindre</b> enhet multiplicerar du, till en <b>större</b> enhet dividerar du.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>En kvadrat med sidan $1$ m har sidan $10$ dm. Den kan delas in i $10$ rader med $10$ små kvadrater på $1\ \text{dm}^2$ i varje, alltså $10 \cdot 10 = 100$ stycken. Därför är $1\ \text{m}^2 = 100\ \text{dm}^2$.</p><p>En kub med sidan $1$ m har sidan $10$ dm. Den rymmer $10$ lager med $10 \cdot 10 = 100$ små kuber på $1\ \text{dm}^3$, alltså $10 \cdot 100 = 1000$ stycken.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Hur många $\text{dm}^2$ är $3{,}5\ \text{m}^2$?</p><p>$1\ \text{m}^2 = 100\ \text{dm}^2$. Mindre enhet, så multiplicera.</p><p>$3{,}5 \cdot 100 = 350$, alltså $350\ \text{dm}^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Hur många $\text{dm}^2$ är $450\ \text{cm}^2$?</p><p>$1\ \text{dm}^2 = 100\ \text{cm}^2$. Större enhet, så dividera.</p><p>$450 / 100 = 4{,}5$, alltså $4{,}5\ \text{dm}^2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Hur många $\text{cm}^2$ är $0{,}06\ \text{m}^2$? Hur många liter är $2500\ \text{cm}^3$?</p><p>$1\ \text{m}^2 = 10\,000\ \text{cm}^2$, så $0{,}06 \cdot 10\,000 = 600\ \text{cm}^2$.</p><p>$1\ \text{dm}^3 = 1000\ \text{cm}^3$, så $2500 / 1000 = 2{,}5\ \text{dm}^3$. Eftersom $1\ \text{dm}^3 = 1$ liter är det $2{,}5$ liter.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda längdfaktorn: $1\ \text{m}^2$ är $100\ \text{dm}^2$, inte $10\ \text{dm}^2$.</li>
<li>Att tro att $1\ \text{m}^3 = 100\ \text{dm}^3$. Volym ger faktorn $10 \cdot 10 \cdot 10 = 1000$.</li></ul>`,
            uppg: [
              function () {
                var opts = [['m^2', 'dm^2', 100], ['dm^2', 'cm^2', 100], ['m^2', 'cm^2', 10000], ['m^3', 'dm^3', 1000], ['dm^3', 'cm^3', 1000], ['m^3', 'liter', 1000]];
                var o = pick(opts), toSmall = Math.random() < 0.6, x, s;
                if (toSmall) { x = pick([rnd(2, 9), rnd(11, 99) / 10, rnd(1, 9) / 100]); s = x * o[2]; }
                else { x = pick([rnd(2, 99), rnd(2, 99) * 10, rnd(2, 9) * o[2]]); s = x / o[2]; }
                var from = toSmall ? o[0] : o[1], to = toSmall ? o[1] : o[0];
                var u = function (z) { return z === 'liter' ? '\\text{liter}' : '\\text{' + z.replace('^', '}^'); };
                x = H.round(x, 6); s = H.round(s, 8);
                return { q: R`Hur många $${u(to)}$ är $${num(x)}\ ${u(from)}$?`, svar: [{ v: s, efter: '$' + u(to) + '$' }], format: 'Svara med ett tal.', tips: R`$1\ ${u(o[0])} = ${o[2]}\ ${u(o[1])}$`, losning: steg([R`$1\ ${u(o[0])} = ${o[2]}\ ${u(o[1])}$`, toSmall ? R`$${num(x)} \cdot ${o[2]} = ${num(s)}\ ${u(to)}$` : R`$${num(x)} / ${o[2]} = ${num(s)}\ ${u(to)}$`]) };
              }
            ]
          }
        ]
      },
      {
        id: 'sannolikhet', namn: 'Sannolikhet och kombinatorik', beskr: 'Sannolikhet i flera steg och att räkna kombinationer.',
        moment: [
          {
            id: 'kombinationer', namn: 'Kombinationer', kort: 'Multiplikationsprincipen.', sok: 'kombinatorik hur många sätt',
            teori: R`<p><b>Kombinatorik</b> handlar om att räkna hur många sätt något kan göras på, utan att behöva skriva upp alla möjligheter. Det behövs till exempel för att räkna ut hur många olika koder, menyer eller köer som är möjliga.</p>
<h3>Multiplikationsprincipen</h3>
<p>Om du ska välja en sak av varje sort multiplicerar du antalet val: har du $3$ tröjor och $4$ byxor kan du klä dig på $3 \cdot 4 = 12$ sätt. Det fungerar för hur många steg som helst.</p>
<h3>Saker i ordning</h3>
<p>Ska du ställa $n$ saker i ordning finns $n \cdot (n-1) \cdots 2 \cdot 1$ sätt. Tre personer kan ställa sig i kö på $3\cdot2\cdot1 = 6$ sätt.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Multiplikationsprincipen:</b> rita ett träddiagram. Först väljer du tröja, och det ger $3$ grenar. Från varje tröja går $4$ grenar, en för varje byxa. Det blir $3$ grupper med $4$ grenar i varje, alltså $3 \cdot 4 = 12$ olika vägar genom trädet.</p><p><b>Kö:</b> till första platsen kan vem som helst av de $n$ personerna gå. När den platsen är tagen finns $n - 1$ personer kvar till andra platsen, sedan $n - 2$ till tredje, och så vidare tills det bara finns $1$ kvar till sista platsen. Enligt multiplikationsprincipen blir det $n \cdot (n-1) \cdots 2 \cdot 1$ sätt. För tre personer A, B och C är de $6$ köerna ABC, ACB, BAC, BCA, CAB och CBA.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Du har $3$ tröjor och $4$ byxor. På hur många sätt kan du välja en tröja och en byxa?</p><p>$3 \cdot 4 = 12$ sätt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>En restaurang har $4$ förrätter, $5$ varmrätter och $3$ efterrätter. På hur många sätt kan man välja en trerättersmiddag?</p><p>Ett val i varje steg, så multiplicera: $4 \cdot 5 \cdot 3$.</p><p>$4 \cdot 5 = 20$ och $20 \cdot 3 = 60$ sätt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>På hur många sätt kan $5$ personer ställa sig i en kö?</p><p>Plats 1: $5$ val. Plats 2: $4$ val. Plats 3: $3$ val. Plats 4: $2$ val. Plats 5: $1$ val.</p><p>$5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120$ sätt.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera i stället för att multiplicera: $3$ tröjor och $4$ byxor ger $12$ kombinationer, inte $7$.</li>
<li>Att glömma att det blir en person färre för varje plats i kön: $5$ personer ger $5 \cdot 4 \cdot 3 \cdot 2 \cdot 1$, inte $5 \cdot 5 \cdot 5 \cdot 5 \cdot 5$.</li></ul>`,
            uppg: [
              function () {
                if (Math.random() < 0.6) {
                  var a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 5);
                  return { q: R`En restaurang har $${a}$ förrätter, $${b}$ varmrätter och $${c}$ efterrätter. På hur många sätt kan man välja en trerättersmiddag?`, svar: [{ v: a * b * c }], format: HELTAL, tips: 'Multiplicera antalet val i varje steg.', losning: steg([R`$${a} \cdot ${b} \cdot ${c} = ${a * b * c}$ sätt`]) };
                }
                var n = rnd(3, 6), f = 1, parts = []; for (var i = n; i >= 1; i--) { f *= i; parts.push(i); }
                return { q: R`På hur många sätt kan $${n}$ personer ställa sig i en kö?`, svar: [{ v: f }], format: HELTAL, tips: 'Hur många kan stå först? Hur många är kvar till plats två?', losning: steg([R`Först finns $${n}$ val, sedan $${n - 1}$, och så vidare.`, R`$${parts.join(' \\cdot ')} = ${f}$`]) };
              }
            ]
          },
          {
            id: 'tva-steg', namn: 'Sannolikhet i två steg', kort: 'Multiplicera längs grenarna.', sok: 'träddiagram oberoende',
            teori: R`<p>Ibland består ett slumpförsök av flera steg, till exempel att singla slant två gånger eller att slå två tärningar. Om stegen inte påverkar varandra kallas händelserna <b>oberoende</b>. Myntet minns inte vad det visade förra gången.</p>
<h3>Multiplicera längs grenarna</h3>
<p>Om två händelser inte påverkar varandra multiplicerar du sannolikheterna:</p>
$$P(A \text{ och } B) = P(A) \cdot P(B)$$
<p>Ett <b>träddiagram</b> hjälper dig att se alla möjliga vägar. Skriv sannolikheten på varje gren och multiplicera längs vägen du är intresserad av. Det fungerar på samma sätt för tre eller fler steg.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Singlar man slant två gånger finns fyra lika sannolika utfall: krona-krona, krona-klave, klave-krona och klave-klave. Bara ett av dem är krona båda gångerna, så sannolikheten är $\frac{1}{4}$. Det är samma sak som $\frac{1}{2} \cdot \frac{1}{2}$.</p><p>Med två tärningar finns $6 \cdot 6 = 36$ lika sannolika utfall (multiplikationsprincipen). Att båda visar sexa är $1$ av dem, alltså $\frac{1}{36} = \frac{1}{6} \cdot \frac{1}{6}$. Multiplikationen räknar alltså ut andelen gynnsamma utfall utan att man behöver skriva upp alla.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Sannolikheten att få krona två gånger med ett mynt:</p><p>$P = \dfrac{1}{2} \cdot \dfrac{1}{2} = \dfrac{1}{4}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Du singlar slant $3$ gånger. Vad är sannolikheten att det blir krona varje gång?</p><p>Varje kast ger krona med sannolikheten $\frac{1}{2}$, och kasten påverkar inte varandra.</p><p>$P = \dfrac{1}{2} \cdot \dfrac{1}{2} \cdot \dfrac{1}{2} = \dfrac{1}{8}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Du slår två tärningar. Vad är sannolikheten att båda visar minst en femma?</p><p>För en tärning: gynnsamma utfall är $5$ och $6$, så $P(\text{minst en femma}) = \dfrac{2}{6}$.</p><p>Båda: $\dfrac{2}{6} \cdot \dfrac{2}{6} = \dfrac{4}{36} = \dfrac{1}{9}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att addera i stället för att multiplicera: $\frac{1}{2} + \frac{1}{2} = 1$ skulle betyda att det är säkert att få krona två gånger, vilket inte stämmer.</li>
<li>Att glömma att förkorta: $\frac{4}{36}$ kan förkortas till $\frac{1}{9}$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1);
                if (t === 0) { var k = rnd(2, 3); return { q: R`Du singlar slant $${k}$ gånger. Vad är sannolikheten att det blir krona varje gång?`, svar: [{ etikett: '$P =$', v: Math.pow(0.5, k) }], format: 'Svara med ett bråk, t.ex. 1/8.', tips: 'Multiplicera sannolikheten för krona med sig själv.', losning: steg([R`$P = ${Array(k).fill('\\frac12').join(' \\cdot ')} = \frac{1}{${Math.pow(2, k)}}$`]) }; }
                var o = pick([[1, 'en sexa', 'sexa'], [3, 'ett jämnt tal', 'jämnt tal'], [2, 'minst en femma', 'minst en femma']]);
                return { q: R`Du slår två tärningar. Vad är sannolikheten att <b>båda</b> visar ${o[0] === 1 ? 'en sexa' : o[1]}?`, svar: [{ etikett: '$P =$', v: (o[0] / 6) * (o[0] / 6) }], format: 'Svara med ett bråk, t.ex. 1/36.', tips: 'Tärningarna påverkar inte varandra. Multiplicera.', losning: steg([R`För en tärning: $P(\text{${o[2]}}) = \frac{${o[0]}}{6}$`, R`Båda: $\frac{${o[0]}}{6} \cdot \frac{${o[0]}}{6} = \frac{${o[0] * o[0]}}{36}${H.gcd(o[0] * o[0], 36) > 1 ? ' = ' + frac(o[0] * o[0], 36) : ''}$`]) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
