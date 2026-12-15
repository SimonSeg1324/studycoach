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
            teori: R`<p>En <b>differentialekvation</b> är en ekvation där den obekanta inte är ett tal utan en <b>funktion</b> $y(x)$, och där derivator av funktionen ingår, till exempel $y' = 3y$ eller $y'' + y = 0$. Differentialekvationer används när man vet hur något <em>förändras</em>, till exempel hur snabbt en befolkning växer eller hur snabbt kaffe svalnar, och vill ta reda på hur storheten själv beror av tiden.</p>
<h3>Begrepp</h3>
<ul><li>En <b>lösning</b> är en funktion som gör att ekvationen stämmer för <b>alla</b> $x$.</li>
<li>Ekvationens <b>ordning</b> är den högsta derivata som ingår: $y' = 3y$ är av första ordningen, $y'' + y = 0$ av andra ordningen.</li>
<li>En <b>allmän lösning</b> innehåller godtyckliga konstanter, till exempel $y = Ce^{3x}$. Den beskriver alla lösningar på en gång.</li>
<li>Ett <b>begynnelsevillkor</b>, till exempel $y(0) = 4$, bestämmer konstanten och ger en <b>partikulärlösning</b> (en bestämd lösning), här $y = 4e^{3x}$.</li></ul>
<h3>Så prövar du en lösning</h3>
<ol><li>Derivera funktionen så många gånger som behövs.</li>
<li>Sätt in funktionen och derivatorna i ekvationen.</li>
<li>Förenkla vänster led (VL) och höger led (HL) var för sig. Om VL = HL för alla $x$ är funktionen en lösning.</li></ol>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Det är samma idé som när du prövar en rot till en vanlig ekvation, till exempel om $x = 2$ löser $x^2 = 4$: du sätter in och kontrollerar. Skillnaden är att en differentialekvation ska gälla för <em>varje</em> $x$, så VL och HL måste bli samma uttryck, inte bara samma tal för något enstaka $x$. Konstanten $C$ i den allmänna lösningen dyker upp eftersom derivatan "glömmer" information: både $4e^{3x}$ och $-7e^{3x}$ uppfyller $y' = 3y$. Först när vi vet ett värde, som $y(0)$, blir lösningen entydig.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Är $y = 4e^{3x}$ en lösning till $y' = 3y$?</p><p>$y' = 4 \cdot 3e^{3x} = 12e^{3x}$ (VL) och $3y = 3 \cdot 4e^{3x} = 12e^{3x}$ (HL). VL = HL, alltså ja!</p><p>Är $y = e^{3x} + 1$ en lösning? $y' = 3e^{3x}$ men $3y = 3e^{3x} + 3$. VL $\ne$ HL, alltså nej.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Är $y = 2\cos x$ en lösning till $y'' + y = 0$?</p><p>$y' = -2\sin x$ och $y'' = -2\cos x$.</p><p>VL $= y'' + y = -2\cos x + 2\cos x = 0 =$ HL. Ja!</p><p>Jämför med $y = e^{2x}$: $y'' = 4e^{2x}$, så $y'' + y = 4e^{2x} + e^{2x} = 5e^{2x} \ne 0$. Inte en lösning.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $y = Ce^{-2x}$ är den allmänna lösningen till $y' = -2y$. Bestäm $C$ så att $y(0) = 5$.</p><p>$y(0) = Ce^{0} = C \cdot 1 = C$, så $C = 5$ och partikulärlösningen är $y = 5e^{-2x}$.</p><p>b) Om villkoret i stället är $y(1) = 6$ för $y' = 2y$ med $y = Ce^{2x}$: $Ce^{2} = 6$ ger $C = \dfrac{6}{e^2} \approx 0{,}81$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara jämföra för ett enda $x$-värde. Likheten måste gälla för alla $x$.</li>
<li>Att glömma inre derivatan: $(e^{3x})' = 3e^{3x}$, inte $e^{3x}$.</li>
<li>Att tro att $C = y(0)$ alltid. Det stämmer för $y = Ce^{kx}$ eftersom $e^0 = 1$, men inte om villkoret gäller ett annat $x$ eller om lösningen har fler termer.</li></ul>`,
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
            teori: R`<p>Ekvationen $y' = ky$ säger att <b>förändringshastigheten är proportionell mot mängden</b>: ju mer det finns, desto snabbare ändras det. Den beskriver till exempel bakterietillväxt, ränta på ränta och radioaktivt sönderfall. Den allmänna lösningen är</p>
$$y = Ce^{kx}$$
<ul><li>$C = y(0)$ är startvärdet, eftersom $y(0) = Ce^{0} = C$.</li>
<li>$k > 0$ ger <b>exponentiell tillväxt</b> och $k < 0$ ger <b>exponentiellt avtagande</b>.</li></ul>
<h3>Halveringstid och fördubblingstid</h3>
<p>Om $y$ halveras på tiden $T$ gäller $Ce^{kT} = \frac{C}{2}$, alltså $e^{kT} = \frac12$. Logaritmering ger $kT = \ln\frac12 = -\ln 2$, och</p>
$$k = -\frac{\ln 2}{T}$$
<p>På samma sätt ger en fördubblingstid $T$ att $k = \dfrac{\ln 2}{T}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Att $y = Ce^{kx}$ är en lösning:</b> $y' = C \cdot ke^{kx} = k \cdot Ce^{kx} = ky$.</p><p><b>Att alla lösningar ser ut så:</b> låt $y$ vara en godtycklig lösning och bilda $f(x) = y \cdot e^{-kx}$. Produktregeln ger</p>$$f'(x) = y'e^{-kx} - kye^{-kx} = (y' - ky)e^{-kx} = 0$$<p>eftersom $y' = ky$. En funktion med derivatan $0$ är konstant, alltså $ye^{-kx} = C$, det vill säga $y = Ce^{kx}$. Det finns inga andra lösningar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $y' = 0{,}3y$ med $y(0) = 20$ och beräkna $y(4)$.</p><p>$C = y(0) = 20$, så $y = 20e^{0{,}3x}$.</p><p>$y(4) = 20e^{0{,}3 \cdot 4} = 20e^{1{,}2} \approx 66{,}4$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $y' = -0{,}2y$ med $y(0) = 50$ och beräkna $y(5)$.</p><p>$y = 50e^{-0{,}2x}$ och $y(5) = 50e^{-0{,}2 \cdot 5} = 50e^{-1} \approx 18{,}4$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Ett ämne sönderfaller enligt $y' = ky$ och halveringstiden är $5$ timmar. a) Bestäm $k$. b) Hur mycket återstår av $80$ g efter $12$ timmar?</p><p>a) $e^{5k} = \frac12 \Rightarrow 5k = -\ln 2 \Rightarrow k = -\dfrac{\ln 2}{5} \approx -0{,}139$.</p><p>b) $y = 80e^{kt}$ med det exakta $k$: $y(12) = 80e^{-12\ln 2/5} = 80 \cdot \left(\tfrac12\right)^{12/5} \approx 15{,}2$ g.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Fel tecken på $k$: vid sönderfall och avtagande är $k$ negativt.</li>
<li>Att avrunda $k$ tidigt och sedan räkna vidare. Använd det exakta värdet (eller räknarens minne) och avrunda bara slutsvaret.</li>
<li>Att skriva $y = e^{kx} + C$. Konstanten är en <em>faktor</em>, inte en term.</li></ul>`,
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
            teori: R`<p>Ekvationen $y' + ay = b$ (där $a \ne 0$ och $b$ är konstanter) är en <b>linjär differentialekvation av första ordningen</b>. Den beskriver förlopp som närmar sig ett jämviktsvärde, till exempel kaffe som svalnar mot rumstemperatur eller en tank där vätska både rinner in och ut. Lösningen är summan av den homogena lösningen och en partikulärlösning:</p>
$$y = y_h + y_p = Ce^{-ax} + \frac{b}{a}$$
<h3>Arbetsgång</h3>
<ol><li><b>Homogen lösning:</b> lös $y' + ay = 0$, det vill säga $y' = -ay$. Det ger $y_h = Ce^{-ax}$.</li>
<li><b>Partikulärlösning:</b> sök en konstant lösning. Då är $y' = 0$, så $ay = b$ och $y_p = \frac{b}{a}$.</li>
<li><b>Allmän lösning:</b> $y = Ce^{-ax} + \frac{b}{a}$.</li>
<li><b>Begynnelsevillkor:</b> sätt in till exempel $y(0)$ och lös ut $C$. Observera att $y(0) = C + \frac{b}{a}$, så $C$ är <em>inte</em> lika med $y(0)$.</li></ol>
<p>Newtons avsvalningslag $T' = -k(T - T_{\text{omg}})$ kan skrivas $T' + kT = kT_{\text{omg}}$ och är alltså av den här typen, med jämviktsvärdet $T_{\text{omg}}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Summan är en lösning: $(y_h + y_p)' + a(y_h + y_p) = (y_h' + ay_h) + (y_p' + ay_p) = 0 + b = b$.</p><p>Och det finns inga andra: om $y$ är en lösning så är skillnaden $u = y - y_p$ en lösning till den homogena ekvationen, eftersom $u' + au = (y' + ay) - (y_p' + ay_p) = b - b = 0$. Alla sådana $u$ är $Ce^{-ax}$. Alltså är $y = Ce^{-ax} + y_p$. När $a > 0$ går $Ce^{-ax} \to 0$, så lösningen närmar sig jämviktsvärdet $\frac{b}{a}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $y' + 2y = 10$ med $y(0) = 1$.</p><p>Homogen lösning: $y_h = Ce^{-2x}$.</p><p>Partikulärlösning: $y' = 0$ ger $2y = 10$, så $y_p = 5$.</p><p>$y(0) = C + 5 = 1 \Rightarrow C = -4$, alltså $y = -4e^{-2x} + 5$.</p><p>Kontroll: $y' = 8e^{-2x}$ och $y' + 2y = 8e^{-2x} - 8e^{-2x} + 10 = 10$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $y' - 3y = 6$ med $y(0) = 2$. Här är $a = -3$.</p><p>Homogen lösning: $y_h = Ce^{-(-3)x} = Ce^{3x}$.</p><p>Partikulärlösning: $-3y = 6$ ger $y_p = -2$.</p><p>$y(0) = C + (-2) = 2 \Rightarrow C = 4$, alltså $y = 4e^{3x} - 2$.</p><p>Kontroll: $y' - 3y = 12e^{3x} - 12e^{3x} + 6 = 6$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3 (avsvalning)</span><p>Kaffe svalnar enligt $T' + 0{,}1T = 2$ med $T(0) = 90$, där $t$ är tiden i minuter. När är temperaturen $50^\circ$C?</p><p>$T_h = Ce^{-0{,}1t}$ och $0{,}1T = 2$ ger $T_p = 20$, alltså $T = Ce^{-0{,}1t} + 20$.</p><p>$T(0) = C + 20 = 90 \Rightarrow C = 70$, så $T = 70e^{-0{,}1t} + 20$. Kaffet närmar sig rumstemperaturen $20^\circ$C.</p><p>$70e^{-0{,}1t} + 20 = 50 \Rightarrow e^{-0{,}1t} = \frac{30}{70} = \frac37 \Rightarrow t = -10\ln\frac37 = 10\ln\frac73 \approx 8{,}5$ minuter.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Fel tecken i exponenten: $y' + ay = b$ ger $e^{-ax}$. Med $y' - 3y$ är $a = -3$ och exponenten blir $+3x$.</li>
<li>Att bestämma $C$ innan partikulärlösningen lagts till. Begynnelsevillkoret ska sättas in i hela lösningen $y_h + y_p$.</li></ul>`,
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
            teori: R`<p>En <b>homogen linjär differentialekvation av andra ordningen med konstanta koefficienter</b> har formen $y'' + ay' + by = 0$. Sådana ekvationer beskriver till exempel svängningar hos en fjäder. Metoden är att ansätta $y = e^{rx}$, vilket ger den <b>karakteristiska ekvationen</b></p>
$$r^2 + ar + b = 0$$
<h3>Lösningens form beror på rötterna</h3>
<table><tr><th>Rötter</th><th>Allmän lösning</th></tr>
<tr><td>Två olika reella rötter $r_1, r_2$</td><td>$y = C_1e^{r_1x} + C_2e^{r_2x}$</td></tr>
<tr><td>En dubbelrot $r$</td><td>$y = (C_1x + C_2)e^{rx}$</td></tr>
<tr><td>Komplexa rötter $p \pm qi$</td><td>$y = e^{px}(C_1\cos qx + C_2\sin qx)$</td></tr></table>
<p>Den allmänna lösningen har två konstanter, så det behövs <b>två villkor</b>, ofta $y(0)$ och $y'(0)$, för att få en partikulärlösning.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Om $y = e^{rx}$ så är $y' = re^{rx}$ och $y'' = r^2e^{rx}$. Insättning ger</p>$$r^2e^{rx} + are^{rx} + be^{rx} = e^{rx}(r^2 + ar + b) = 0$$<p>Eftersom $e^{rx}$ aldrig är $0$ måste $r^2 + ar + b = 0$. Varje rot $r$ ger alltså en lösning $e^{rx}$. Ekvationen är dessutom <em>linjär</em>: om $y_1$ och $y_2$ är lösningar så är även $C_1y_1 + C_2y_2$ det, eftersom derivatan av en summa är summan av derivatorna och konstanta faktorer kan brytas ut. Därför kan de två lösningarna kombineras till $C_1e^{r_1x} + C_2e^{r_2x}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $y'' - y' - 6y = 0$.</p><p>Karakteristisk ekvation: $r^2 - r - 6 = 0$.</p><p>pq-formeln: $r = \frac12 \pm \sqrt{\frac14 + 6} = \frac12 \pm \sqrt{\frac{25}{4}} = \frac12 \pm \frac52$, alltså $r_1 = 3$ och $r_2 = -2$. (Kontroll: $(r - 3)(r + 2) = r^2 - r - 6$.)</p><p>$y = C_1e^{3x} + C_2e^{-2x}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm $C_1$ och $C_2$ i $y = C_1e^{3x} + C_2e^{-2x}$ så att $y(0) = 4$ och $y'(0) = 2$.</p><p>$y(0) = C_1 + C_2 = 4$.</p><p>$y' = 3C_1e^{3x} - 2C_2e^{-2x}$, så $y'(0) = 3C_1 - 2C_2 = 2$.</p><p>Sätt in $C_2 = 4 - C_1$: $3C_1 - 2(4 - C_1) = 2 \Rightarrow 5C_1 - 8 = 2 \Rightarrow C_1 = 2$, och $C_2 = 4 - 2 = 2$.</p><p>$y = 2e^{3x} + 2e^{-2x}$. Kontroll: $y'(0) = 6 - 4 = 2$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $y'' + 4y' + 4y = 0$: $r^2 + 4r + 4 = (r + 2)^2 = 0$ ger dubbelroten $r = -2$, så $y = (C_1x + C_2)e^{-2x}$.</p><p>b) $y'' + 2y' + 5y = 0$: $r = -1 \pm \sqrt{1 - 5} = -1 \pm \sqrt{-4} = -1 \pm 2i$. Med $p = -1$ och $q = 2$ blir $y = e^{-x}(C_1\cos 2x + C_2\sin 2x)$, en dämpad svängning.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Teckenfel i pq-formeln: för $r^2 + ar + b = 0$ är $r = -\frac{a}{2} \pm \sqrt{\left(\frac{a}{2}\right)^2 - b}$.</li>
<li>Att glömma faktorn $r$ när man deriverar: $(C_1e^{3x})' = 3C_1e^{3x}$, vilket påverkar ekvationen för $y'(0)$.</li></ul>`,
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
            teori: R`<p>Vårt vanliga talsystem är ett <b>positionssystem</b> med basen $10$: varje siffras värde beror på var den står. Datorer räknar i stället med basen $2$ (<b>binära tal</b>), och programmerare använder ofta basen $16$ (<b>hexadecimala tal</b>) som ett kompakt sätt att skriva binära tal.</p>
<h3>Positionernas värden</h3>
<p>I bas $10$ betyder $347 = 3\cdot10^2 + 4\cdot10^1 + 7\cdot10^0$. I bas $2$ används bara siffrorna $0$ och $1$, och positionerna är potenser av $2$ (från höger: $1, 2, 4, 8, 16, 32, 64, \dots$):</p>
$$1011_2 = 1\cdot2^3 + 0\cdot2^2 + 1\cdot2^1 + 1\cdot2^0 = 8 + 0 + 2 + 1 = 11$$
<p>I bas $16$ behövs sexton siffror: $0$–$9$ samt $A = 10$, $B = 11$, $C = 12$, $D = 13$, $E = 14$, $F = 15$. Positionerna är $1, 16, 256, \dots$</p>
<h3>Från bas 10 till bas 2</h3>
<p>Dela upprepat med $2$ och skriv upp resterna. Fortsätt tills kvoten är $0$. Läs sedan resterna <b>nerifrån och upp</b>.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Varje position är värd basen gånger positionen till höger, så siffrorna räcker precis till för att skriva varje tal på exakt ett sätt. Divisionsmetoden fungerar eftersom $n = 2q + r$ där resten $r$ (0 eller 1) är just den sista binära siffran: alla andra positioner är delbara med $2$. Kvoten $q$ är talet som återstår när den sista siffran strukits, så nästa division ger näst sista siffran, och så vidare. Därför kommer siffrorna i omvänd ordning.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Skriv $101101_2$ i bas $10$.</p><p>$101101_2 = 1\cdot2^5 + 0\cdot2^4 + 1\cdot2^3 + 1\cdot2^2 + 0\cdot2^1 + 1\cdot2^0 = 32 + 0 + 8 + 4 + 0 + 1 = 45$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Skriv $45$ i bas $2$.</p><p>$45 = 2\cdot22 + 1$<br>$22 = 2\cdot11 + 0$<br>$11 = 2\cdot5 + 1$<br>$5 = 2\cdot2 + 1$<br>$2 = 2\cdot1 + 0$<br>$1 = 2\cdot0 + 1$</p><p>Resterna nerifrån och upp: $45 = 101101_2$, vilket stämmer med exempel 1.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Skriv $\mathrm{B7}_{16}$ i bas $10$: $\mathrm{B7}_{16} = 11\cdot16 + 7 = 176 + 7 = 183$.</p><p>b) Skriv $\mathrm{2F}_{16}$ i bas $10$: $2\cdot16 + 15 = 47$.</p><p>c) Skriv $200$ hexadecimalt: $200 = 16\cdot12 + 8$ och $12 = C$, så $200 = \mathrm{C8}_{16}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att läsa resterna uppifrån och ner. Den första resten är den <em>sista</em> siffran.</li>
<li>Att börja med $2^1$ längst till höger. Positionen längst till höger är $2^0 = 1$.</li>
<li>Att glömma nollorna: de behövs för att övriga siffror ska hamna på rätt position.</li></ul>`,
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
            teori: R`<p><b>Kongruensräkning</b> (moduloräkning) är räkning med rester. Man bryr sig bara om vilken rest ett tal ger vid division med ett visst tal $n$. Det används till exempel för klockräkning, veckodagar, kontrollsiffror i personnummer och kryptering.</p>
<h3>Definition</h3>
<p>$a \equiv b \pmod n$ (utläses "$a$ är kongruent med $b$ modulo $n$") betyder att $a$ och $b$ ger samma rest vid division med $n$, vilket är samma sak som att $n$ delar $a - b$. Till exempel är $17 \equiv 2 \pmod 5$, eftersom $17 - 2 = 15$ är delbart med $5$.</p>
<p>Resten $r$ vid division av $a$ med $n$ väljs så att $a = n \cdot q + r$ med $0 \le r < n$.</p>
<h3>Räkneregler</h3>
<p>Om $a \equiv b \pmod n$ och $c \equiv d \pmod n$ gäller</p>
<ul><li>$a + c \equiv b + d \pmod n$ och $a - c \equiv b - d \pmod n$</li>
<li>$a \cdot c \equiv b \cdot d \pmod n$</li>
<li>$a^k \equiv b^k \pmod n$ för positiva heltal $k$</li></ul>
<p>Man kan alltså byta ut ett tal mot dess rest mitt i en uträkning. Det gör att man kan räkna ut resten av enorma tal utan att beräkna dem.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$a \equiv b$ betyder att $a = b + sn$ och $c \equiv d$ att $c = d + tn$ för några heltal $s, t$. Då är</p>$$ac = (b + sn)(d + tn) = bd + n(bt + sd + stn)$$<p>så $ac - bd$ är delbart med $n$, det vill säga $ac \equiv bd \pmod n$. Potensregeln följer genom att använda produktregeln upprepade gånger: $a \cdot a \equiv b \cdot b$, och så vidare upp till $a^k \equiv b^k$. Summor visas på samma sätt: $a + c = b + d + n(s + t)$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Vilken rest ger $247$ vid division med $9$?</p><p>$9 \cdot 27 = 243$ och $247 - 243 = 4$, så $247 = 9 \cdot 27 + 4$. Resten är $4$, alltså $247 \equiv 4 \pmod 9$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Vilken rest ger $2^{100}$ vid division med $7$?</p><p>Leta efter en potens av $2$ som ger resten $1$: $2^3 = 8 \equiv 1 \pmod 7$.</p><p>$100 = 3 \cdot 33 + 1$, så $2^{100} = (2^3)^{33} \cdot 2^1 \equiv 1^{33} \cdot 2 = 2 \pmod 7$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Vilken är sista siffran i $3^{50}$? Sista siffran är resten vid division med $10$.</p><p>$3^2 = 9$, $3^3 = 27 \equiv 7$ och $3^4 = 81 \equiv 1 \pmod{10}$.</p><p>$50 = 4 \cdot 12 + 2$, så $3^{50} = (3^4)^{12} \cdot 3^2 \equiv 1^{12} \cdot 9 = 9 \pmod{10}$. Sista siffran är $9$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att svara med en rest som inte ligger mellan $0$ och $n - 1$. Om du får till exempel $9 \pmod 7$, reducera till $2$.</li>
<li>Att dela exponenten med $n$ i stället för med perioden. I exempel 2 delar man $100$ med $3$ (eftersom $2^3 \equiv 1$), inte med $7$.</li>
<li>Att dividera båda led i en kongruens. Det är inte alltid tillåtet: $2 \equiv 8 \pmod 6$ men $1 \not\equiv 4 \pmod 6$.</li></ul>`,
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
            teori: R`<p><b>Kombinatorik</b> handlar om att räkna hur många sätt något kan göras på, utan att skriva upp alla fall. Den viktigaste frågan är alltid: <b>spelar ordningen roll?</b></p>
<h3>Multiplikationsprincipen och fakultet</h3>
<p>Om ett första val kan göras på $m$ sätt och ett andra val sedan på $n$ sätt, kan båda valen göras på $m \cdot n$ sätt. Antalet sätt att ordna $n$ olika saker i en följd är därför $n! = n \cdot (n-1) \cdots 2 \cdot 1$ (<b>$n$ fakultet</b>). Man definierar $0! = 1$.</p>
<h3>Permutationer och kombinationer</h3>
<ul><li><b>Permutationer</b> (ordningen spelar roll): att välja $k$ av $n$ i ordning kan göras på $P(n,k) = n(n-1)\cdots(n-k+1) = \dfrac{n!}{(n-k)!}$ sätt.</li>
<li><b>Kombinationer</b> (ordningen spelar ingen roll): att välja ut $k$ av $n$ kan göras på $\dbinom{n}{k} = \dfrac{n!}{k!\,(n-k)!}$ sätt. Det utläses "$n$ över $k$" och kallas <b>binomialkoefficient</b>.</li></ul>
<p>Ordningen spelar roll när de valda får olika roller (guld/silver, ordförande/sekreterare, en kod). Den spelar ingen roll när man bara väljer ut en grupp (ett lag, en kommitté, en lottrad).</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Vid permutationer finns $n$ val för första platsen, sedan $n - 1$ kvar för andra platsen, och så vidare ned till $n - k + 1$ för den $k$:te platsen. Multiplikationsprincipen ger produkten $n(n-1)\cdots(n-k+1)$, som är $n!$ där de sista $(n-k)!$ faktorerna strukits, alltså $\frac{n!}{(n-k)!}$.</p><p>Vid kombinationer räknas varje grupp flera gånger i $P(n,k)$: en grupp med $k$ personer kan ordnas på $k!$ sätt. Därför delar vi med $k!$ och får $\binom{n}{k} = \frac{n!}{k!\,(n-k)!}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>I en tävling med $8$ deltagare delas guld, silver och brons ut. På hur många sätt kan prisen fördelas?</p><p>Ordningen spelar roll. Guld: $8$ val, silver: $7$, brons: $6$. Antal sätt: $8 \cdot 7 \cdot 6 = 336$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>På hur många sätt kan man välja ut en grupp på $3$ personer bland $8$?</p><p>Ordningen spelar ingen roll: $\dbinom{8}{3} = \dfrac{8!}{3!\,5!} = \dfrac{8 \cdot 7 \cdot 6}{3 \cdot 2 \cdot 1} = \dfrac{336}{6} = 56$.</p><p>Jämför med exempel 1: varje grupp på $3$ kan fördela guld, silver och brons på $3! = 6$ sätt, och $56 \cdot 6 = 336$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) Ur en klass på $25$ ska ordförande och sekreterare väljas: $25 \cdot 24 = 600$ sätt. Ska i stället en grupp på $2$ väljas: $\binom{25}{2} = \frac{600}{2} = 300$ sätt.</p><p>b) En kommitté på $4$ personer ska väljas bland $10$, och en av dem ska vara ordförande. Välj först ordförande ($10$ sätt) och sedan $3$ övriga bland de $9$ som är kvar: $10 \cdot \binom{9}{3} = 10 \cdot \frac{9 \cdot 8 \cdot 7}{3 \cdot 2 \cdot 1} = 10 \cdot 84 = 840$ sätt.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att använda kombinationer när de valda har olika roller, eller tvärtom. Fråga dig: blir det ett nytt utfall om två av de valda byter plats?</li>
<li>Att räkna ut stora fakulteter i onödan. Förkorta först: $\frac{10!}{7!} = 10 \cdot 9 \cdot 8$.</li></ul>`,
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
            teori: R`<p>En talföljd $a_1, a_2, a_3, \dots$ kan beskrivas på två sätt. En <b>explicit formel</b> ger $a_n$ direkt ur $n$, till exempel $a_n = 2n + 1$. En <b>rekursiv formel</b> (rekursionsformel) talar i stället om hur varje tal beräknas med hjälp av ett eller flera <em>tidigare</em> tal, och kräver därför ett eller flera <b>startvärden</b>. Rekursion är naturligt när man beskriver ett förlopp steg för steg, till exempel ett saldo som ändras varje år.</p>
<h3>Vanliga typer</h3>
<ul><li><b>Aritmetisk talföljd:</b> $a_{n+1} = a_n + d$. Explicit: $a_n = a_1 + (n-1)d$.</li>
<li><b>Geometrisk talföljd:</b> $a_{n+1} = k \cdot a_n$. Explicit: $a_n = a_1 \cdot k^{n-1}$.</li>
<li><b>Blandad form:</b> $a_{n+1} = r \cdot a_n + d$. Räkna fram ett tal i taget.</li>
<li><b>Fibonaccitalen:</b> $F_1 = F_2 = 1$ och $F_{n+2} = F_{n+1} + F_n$ ger $1, 1, 2, 3, 5, 8, 13, \dots$</li></ul>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>En rekursionsformel fungerar som en kedja: känner du startvärdet kan du räkna ut nästa tal, och från det nästa, och så vidare. Därmed är hela följden bestämd. Om formeln använder <em>ett</em> tidigare tal ($a_{n+1}$ ur $a_n$) räcker ett startvärde. Om den använder <em>två</em> tidigare tal ($a_{n+2}$ ur $a_{n+1}$ och $a_n$) behövs två startvärden, annars kan kedjan inte komma igång.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$a_1 = 3$ och $a_{n+1} = 2a_n - 1$. Beräkna $a_5$.</p><p>$a_2 = 2\cdot3 - 1 = 5$<br>$a_3 = 2\cdot5 - 1 = 9$<br>$a_4 = 2\cdot9 - 1 = 17$<br>$a_5 = 2\cdot17 - 1 = 33$</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$a_1 = 2$ och $a_{n+1} = -3a_n + 1$. Beräkna $a_4$.</p><p>$a_2 = -3\cdot2 + 1 = -5$<br>$a_3 = -3\cdot(-5) + 1 = 15 + 1 = 16$<br>$a_4 = -3\cdot16 + 1 = -47$</p><p>Med negativ faktor växlar tecknet. Sätt parentes runt negativa tal.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$a_1 = 2$, $a_2 = 3$ och $a_{n+2} = a_{n+1} + a_n$. Beräkna $a_7$.</p><p>Varje tal är summan av de två föregående:</p><p>$a_3 = 3 + 2 = 5$, $a_4 = 5 + 3 = 8$, $a_5 = 8 + 5 = 13$, $a_6 = 13 + 8 = 21$, $a_7 = 21 + 13 = 34$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att räkna ett steg för mycket eller för lite. Håll koll på indexet: $a_1$ är givet, så $a_5$ kräver fyra steg.</li>
<li>Teckenfel med negativa tal: $-3 \cdot (-5) = +15$.</li></ul>`,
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
            teori: R`<p>En <b>mängd</b> är en samling element, till exempel $A = \{1, 2, 3\}$. Mängdlära ger ett exakt språk för att kombinera och jämföra samlingar och är grunden för både sannolikhetslära och logik. $x \in A$ betyder att $x$ är ett element i $A$, $|A|$ betecknar antalet element och $\emptyset$ är den tomma mängden.</p>
<h3>Operationer</h3>
<ul><li>$A \cup B$ (<b>union</b>): element som finns i $A$ <b>eller</b> $B$ (eller båda).</li>
<li>$A \cap B$ (<b>snitt</b>): element som finns i både $A$ <b>och</b> $B$.</li>
<li>$A \setminus B$ (<b>differens</b>): element i $A$ som inte finns i $B$.</li>
<li>$\overline{A}$ (<b>komplement</b>): element i grundmängden $U$ som inte finns i $A$, alltså $U \setminus A$.</li></ul>
<p>I ett <b>Venndiagram</b> ritas mängderna som cirklar som överlappar. Snittet är det gemensamma området.</p>
<h3>Antal element</h3>
<p>För antal element gäller <b>principen om inklusion och exklusion</b>:</p>
$$|A \cup B| = |A| + |B| - |A \cap B|$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>När man lägger ihop $|A|$ och $|B|$ räknas varje element som finns i <em>båda</em> mängderna två gånger, en gång i $A$ och en gång i $B$. Element som bara finns i en av mängderna räknas en gång. Genom att dra bort $|A \cap B|$ en gång blir varje element räknat exakt en gång.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$A = \{1, 2, 3, 5, 8\}$ och $B = \{2, 4, 6, 8, 10\}$ med grundmängden $U = \{1, 2, \dots, 10\}$.</p><p>$A \cap B = \{2, 8\}$, $2$ element.</p><p>$A \cup B = \{1, 2, 3, 4, 5, 6, 8, 10\}$, $8$ element. Kontroll: $5 + 5 - 2 = 8$ ✓</p><p>$A \setminus B = \{1, 3, 5\}$ men $B \setminus A = \{4, 6, 10\}$. Differensen beror på ordningen!</p><p>$\overline{A} = \{4, 6, 7, 9, 10\}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>I en klass spelar $28$ elever fotboll och $17$ innebandy. $9$ elever spelar båda. Hur många spelar minst en av sporterna?</p><p>$|F \cup I| = 28 + 17 - 9 = 36$.</p><p>Bara fotboll: $28 - 9 = 19$. Bara innebandy: $17 - 9 = 8$. Kontroll: $19 + 8 + 9 = 36$ ✓</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>I en klass med $30$ elever läser $18$ spanska och $15$ tyska. $6$ elever läser inget av språken. Hur många läser båda?</p><p>Minst ett språk: $|S \cup T| = 30 - 6 = 24$.</p><p>$24 = 18 + 15 - |S \cap T| \Rightarrow |S \cap T| = 33 - 24 = 9$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att dra bort snittet och därmed räkna vissa element dubbelt.</li>
<li>Att blanda ihop union (eller) och snitt (och).</li>
<li>Att tro att $A \setminus B = B \setminus A$.</li></ul>`,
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
            teori: R`<p>Inom matematiken räcker det inte att en formel stämmer i några exempel, den måste <b>bevisas</b>. Här möter du två viktiga bevismetoder: <b>induktionsbevis</b>, som används för påståenden om alla positiva heltal, och <b>motsägelsebevis</b>, som används när det är lättare att visa att motsatsen är omöjlig.</p>
<h3>Induktionsbevis</h3>
<p>För att visa att ett påstående $P(n)$ gäller för alla heltal $n \ge 1$:</p>
<ol><li><b>Basfall:</b> visa att $P(1)$ är sant.</li><li><b>Induktionssteg:</b> anta att $P(p)$ är sant för något $p$ (<b>induktionsantagandet</b>) och visa att då även $P(p+1)$ är sant.</li></ol>
<p>Avsluta med en slutsats: enligt induktionsprincipen gäller $P(n)$ för alla $n \ge 1$.</p>
<h3>Motsägelsebevis</h3>
<p>Anta motsatsen till det du vill visa och härled något som är omöjligt (en <b>motsägelse</b>). Då måste antagandet vara fel, och alltså är det ursprungliga påståendet sant.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Tänk på en oändlig rad dominobrickor. Basfallet visar att den första brickan faller. Induktionssteget visar att <em>om</em> en bricka faller, så faller även nästa. Då faller bricka 1, därför bricka 2, därför bricka 3, och så vidare utan slut. Observera att induktionssteget inte påstår att $P(p)$ är sant, bara att $P(p)$ <em>medför</em> $P(p+1)$.</p><p>Ett motsägelsebevis bygger på att ett påstående antingen är sant eller falskt. Om det leder till något omöjligt att anta att det är falskt, återstår bara att det är sant.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Visa att $1 + 2 + \dots + n = \dfrac{n(n+1)}{2}$ för alla $n \ge 1$.</p><p><b>Basfall</b> $n = 1$: VL $= 1$ och HL $= \frac{1 \cdot 2}{2} = 1$ ✓</p><p><b>Induktionssteg:</b> anta att $1 + 2 + \dots + p = \frac{p(p+1)}{2}$. Vi ska visa att $1 + 2 + \dots + p + (p+1) = \frac{(p+1)(p+2)}{2}$.</p>$$\begin{aligned} 1 + \dots + p + (p+1) &= \frac{p(p+1)}{2} + (p+1) \\ &= \frac{p(p+1) + 2(p+1)}{2} = \frac{(p+1)(p+2)}{2} \end{aligned}$$<p>Enligt induktionsprincipen gäller formeln för alla $n \ge 1$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Visa att $\sqrt2$ är irrationellt.</p><p>Anta motsatsen: $\sqrt2 = \frac{a}{b}$ där $a$ och $b$ är positiva heltal och bråket är förkortat så långt det går.</p><p>Kvadrering ger $2 = \frac{a^2}{b^2}$, alltså $a^2 = 2b^2$. Då är $a^2$ jämnt, och därmed är $a$ jämnt (kvadraten på ett udda tal är udda). Skriv $a = 2c$.</p><p>Då är $4c^2 = 2b^2$, alltså $b^2 = 2c^2$, så även $b$ är jämnt. Men då kan bråket $\frac{a}{b}$ förkortas med $2$, vilket motsäger antagandet. Alltså är $\sqrt2$ irrationellt.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Visa att det finns oändligt många primtal.</p><p>Anta motsatsen: det finns bara ändligt många primtal $p_1, p_2, \dots, p_k$.</p><p>Bilda $N = p_1 p_2 \cdots p_k + 1$. Eftersom $N > 1$ har $N$ någon primfaktor, och den måste vara ett av primtalen $p_i$. Men $p_i$ delar både $N$ och produkten $p_1 p_2 \cdots p_k$, alltså även skillnaden $N - p_1 p_2 \cdots p_k = 1$. Inget primtal delar $1$, så vi har en motsägelse. Det finns alltså oändligt många primtal.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att hoppa över basfallet. Utan första dominobrickan faller ingenting.</li>
<li>Att anta det som ska visas, $P(p+1)$, i stället för induktionsantagandet $P(p)$.</li>
<li>Att i ett motsägelsebevis anta fel sak. Motsatsen till "oändligt många" är "ändligt många", inte "inga alls".</li></ul>`,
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
