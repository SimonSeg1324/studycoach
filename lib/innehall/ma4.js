(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.';
  function ek(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); } // koefficient framför variabel
  var DEG = Math.PI / 180;

  // komplexa tal som [re, im] med heltal
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  // a + bi i tex
  function pf(c, k, fn) { var cc = c === 1 ? '' : String(c); return k === 1 ? cc + '\\' + fn + ' x' : '\\frac{' + cc + '\\' + fn + '(' + k + 'x)}{' + k + '}'; } // primitiv funktion c·sin/cos(kx)/k utan ettor
  function cz(z) {
    var re = z[0], im = z[1];
    if (im === 0) return num(re);
    var imPart = (Math.abs(im) === 1 ? '' : num(Math.abs(im))) + 'i';
    if (re === 0) return (im < 0 ? '-' : '') + imPart;
    return num(re) + (im < 0 ? ' - ' : ' + ') + imPart;
  }
  function pz(z) { return (z[0] !== 0 && z[1] !== 0) || z[0] < 0 || (z[0] === 0 && z[1] < 0) ? '(' + cz(z) + ')' : cz(z); }
  var REIM = 'Fyll i realdelen a och imaginärdelen b i a + bi (skriv 0 om en del saknas).';
  function reim(z) { return [{ etikett: 'Realdel $a =$', v: z[0] }, { etikett: 'Imaginärdel $b =$', v: z[1] }]; }
  function normDeg(v) { v = v % 360; if (v < 0) v += 360; return v; }

  Plugga.kurs({
    id: 'ma4', kort: 'Ma 4', namn: 'Matte 4', grupp: 'gy',
    beskr: 'Komplexa tal, polynomekvationer, trigonometri, fler deriveringsregler och integraler.',
    omraden: [
      {
        id: 'komplexa-tal', namn: 'Komplexa tal', beskr: 'Räkna med i, konjugat och division, polär form, de Moivres formel och komplexa lösningar till ekvationer.',
        moment: [
          {
            id: 'rektangular-form', namn: 'Räkna med komplexa tal', kort: 'Addition, subtraktion och multiplikation på formen a + bi.', sok: 'imaginära enheten i komplexa tal rektangulär form realdel imaginärdel',
            teori: R`<p>Ekvationen $x^2 = -1$ saknar lösning bland de reella talen, eftersom ett reellt tal i kvadrat aldrig blir negativt. Därför utvidgar man talsystemet med ett nytt tal, den <b>imaginära enheten</b> $i$, som är definierad så att</p>
$$i^2 = -1$$
<p>Tal som byggs med $i$ kallas <b>komplexa tal</b>. Du använder dem bland annat när en andragradsekvation får ett negativt tal under rottecknet.</p>
<h3>Rektangulär form</h3>
<p>Ett komplext tal skrivs i <b>rektangulär form</b></p>
$$z = a + bi$$
<p>där $a$ och $b$ är reella tal. $a = \operatorname{Re} z$ kallas <b>realdelen</b> och $b = \operatorname{Im} z$ kallas <b>imaginärdelen</b>. Observera att imaginärdelen är talet $b$, inte $bi$. För $z = 4 - 7i$ är realdelen $4$ och imaginärdelen $-7$.</p>
<h3>Räkneregler</h3>
<ul><li><b>Addition och subtraktion:</b> räkna realdelar för sig och imaginärdelar för sig, precis som när du förenklar $x$-termer och konstanttermer. $(2 + 3i) + (4 - i) = 6 + 2i$.</li>
<li><b>Multiplikation:</b> multiplicera som vanliga parenteser (varje term med varje term) och byt sedan $i^2$ mot $-1$.</li></ul>
<h3>Potenser av i</h3>
<table><tr><th>$i^1$</th><th>$i^2$</th><th>$i^3$</th><th>$i^4$</th></tr>
<tr><td>$i$</td><td>$-1$</td><td>$-i$</td><td>$1$</td></tr></table>
<p>Eftersom $i^4 = 1$ upprepas mönstret var fjärde steg. För att beräkna $i^n$ delar du $n$ med $4$ och tittar på <b>resten</b>: $i^n = i^{\text{resten}}$ (rest $0$ ger $i^0 = 1$).</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Vi vill att alla vanliga räkneregler (kommutativa, associativa och distributiva lagen) ska fortsätta gälla. Då kan man räkna med $i$ som med en variabel, och den enda nya regeln är $i^2 = -1$. Potenserna följer direkt: $i^3 = i^2 \cdot i = -i$ och $i^4 = i^2 \cdot i^2 = (-1)(-1) = 1$. Därefter blir $i^5 = i^4 \cdot i = i$, och allt börjar om.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $(3 - 2i) - (-1 + 5i)$.</p><p>Minustecknet framför parentesen byter tecken på båda delarna: $3 - 2i + 1 - 5i$.</p><p>Realdelar: $3 + 1 = 4$. Imaginärdelar: $-2 - 5 = -7$.</p><p>Svar: $4 - 7i$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $(-2 + 3i)(4 - 5i)$.</p>$$\begin{aligned}(-2 + 3i)(4 - 5i) &= -8 + 10i + 12i - 15i^2 \\ &= -8 + 22i - 15 \cdot (-1) \\ &= -8 + 22i + 15 \\ &= 7 + 22i\end{aligned}$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $i^{23}$ och $i^{42}$.</p><p>$23 = 4 \cdot 5 + 3$, så $i^{23} = (i^4)^5 \cdot i^3 = 1 \cdot i^3 = -i$.</p><p>$42 = 4 \cdot 10 + 2$, så $i^{42} = (i^4)^{10} \cdot i^2 = 1 \cdot (-1) = -1$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att byta $i^2$ mot $-1$, eller att byta tecken fel: $-15i^2 = +15$.</li>
<li>Att bara byta tecken på första termen vid subtraktion: $-(-1 + 5i) = 1 - 5i$.</li>
<li>Att tro att $(2 + 3i)^2 = 4 + 9i^2$. Kvadreringsregeln ger $(2 + 3i)^2 = 4 + 12i + 9i^2 = -5 + 12i$.</li></ul>`,
            uppg: [
              function () {
                var z = [nz(-6, 6), nz(-6, 6)], w = [nz(-6, 6), nz(-6, 6)], t = rnd(0, 1);
                if (t === 0) { var s = cadd(z, w); return { q: R`Beräkna $(${cz(z)}) + (${cz(w)})$.`, svar: reim(s), format: REIM, tips: 'Addera realdelarna för sig och imaginärdelarna för sig.', losning: steg([R`Realdelar: $${z[0]} + ${par(w[0])} = ${s[0]}$`, R`Imaginärdelar: $${z[1]} + ${par(w[1])} = ${s[1]}$`, R`Svar: $${cz(s)}$`]) }; }
                var d = [z[0] - w[0], z[1] - w[1]];
                return { q: R`Beräkna $(${cz(z)}) - (${cz(w)})$.`, svar: reim(d), format: REIM, tips: 'Minustecknet framför parentesen byter tecken på både realdel och imaginärdel.', losning: steg([R`Realdelar: $${z[0]} - ${par(w[0])} = ${d[0]}$`, R`Imaginärdelar: $${z[1]} - ${par(w[1])} = ${d[1]}$`, R`Svar: $${cz(d)}$`]) };
              },
              function () {
                var z = [nz(-5, 5), nz(-5, 5)], w = [nz(-5, 5), nz(-5, 5)], p = cmul(z, w);
                var ac = z[0] * w[0], ad = z[0] * w[1], bc = z[1] * w[0], bd = z[1] * w[1];
                return { q: R`Beräkna $(${cz(z)})(${cz(w)})$.`, svar: reim(p), format: REIM, tips: R`Multiplicera varje term med varje term. Kom ihåg att $i^2 = -1$.`, losning: steg([R`$(${cz(z)})(${cz(w)}) = ${num(ac)} ${ad < 0 ? '-' : '+'} ${Math.abs(ad)}i ${bc < 0 ? '-' : '+'} ${Math.abs(bc)}i ${bd < 0 ? '-' : '+'} ${Math.abs(bd)}i^2$`, R`$i^2 = -1$ ger $${num(ac)} ${bd < 0 ? '+' : '-'} ${Math.abs(bd)} + (${num(ad)} ${bc < 0 ? '-' : '+'} ${Math.abs(bc)})i$`, R`$= ${cz(p)}$`]), kontroll: function () { return p[0] === ac - bd && p[1] === ad + bc; } };
              },
              function () {
                var n = rnd(2, 40), r = n % 4, val = [[1, 0], [0, 1], [-1, 0], [0, -1]][r];
                return { q: R`Beräkna $i^{${n}}$.`, svar: reim(val), format: REIM, tips: R`Potenserna av $i$ upprepas var fjärde steg. Vad blir resten när $${n}$ delas med $4$?`, losning: steg([R`$${n} = 4 \cdot ${Math.floor(n / 4)} + ${r}$`, R`$i^{${n}} = (i^4)^{${Math.floor(n / 4)}} \cdot i^{${r}} = 1 \cdot i^{${r}} = ${cz(val)}$`]) };
              }
            ]
          },
          {
            id: 'konjugat-division', namn: 'Konjugat och division', kort: 'Förläng med konjugatet.', sok: 'konjugat dela division komplexa tal',
            teori: R`<p>När du ska dividera två komplexa tal behöver du bli av med $i$ i nämnaren. Verktyget för det är <b>konjugatet</b>.</p>
<h3>Konjugat</h3>
<p>Konjugatet till $z = a + bi$ är</p>
$$\bar z = a - bi$$
<p>Du byter alltså tecken på imaginärdelen, men inte på realdelen. I det komplexa talplanet är $\bar z$ spegelbilden av $z$ i den reella axeln. Produkten av ett tal och dess konjugat är alltid ett reellt tal:</p>
$$z \cdot \bar z = (a + bi)(a - bi) = a^2 + b^2$$
<h3>Division</h3>
<p>För att beräkna $\dfrac{z}{w}$ förlänger du bråket med <b>nämnarens konjugat</b> $\bar w$. Då blir nämnaren reell, och du kan dela realdel och imaginärdel för sig:</p>
$$\frac{z}{w} = \frac{z \cdot \bar w}{w \cdot \bar w}$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Det är konjugatregeln $(x + y)(x - y) = x^2 - y^2$ med $x = a$ och $y = bi$:</p>$$(a + bi)(a - bi) = a^2 - (bi)^2 = a^2 - b^2 i^2 = a^2 + b^2$$<p>Imaginärdelarna tar ut varandra och kvar blir ett reellt tal. Att förlänga med konjugatet ändrar inte bråkets värde, eftersom du multiplicerar täljare och nämnare med samma tal. Det är samma idé som när man förlänger $\frac{1}{\sqrt2}$ med $\sqrt2$ för att få bort roten ur nämnaren.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$z = 3 - 4i$. Beräkna $z \cdot \bar z$.</p><p>$\bar z = 3 + 4i$ och $z \cdot \bar z = 3^2 + (-4)^2 = 9 + 16 = 25$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\dfrac{5 + i}{1 + i}$. Nämnarens konjugat är $1 - i$.</p>$$\begin{aligned}\frac{5 + i}{1 + i} &= \frac{(5 + i)(1 - i)}{(1 + i)(1 - i)} = \frac{5 - 5i + i - i^2}{1^2 + 1^2} \\ &= \frac{5 - 4i + 1}{2} = \frac{6 - 4i}{2} = 3 - 2i\end{aligned}$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\dfrac{1 + 8i}{3 - 2i}$. Förläng med $3 + 2i$.</p><p>Nämnaren: $(3 - 2i)(3 + 2i) = 3^2 + 2^2 = 13$.</p><p>Täljaren: $(1 + 8i)(3 + 2i) = 3 + 2i + 24i + 16i^2 = 3 + 26i - 16 = -13 + 26i$.</p><p>$\dfrac{-13 + 26i}{13} = -1 + 2i$.</p><p>Kontroll: $(-1 + 2i)(3 - 2i) = -3 + 2i + 6i - 4i^2 = -3 + 8i + 4 = 1 + 8i$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara multiplicera nämnaren med konjugatet. Täljaren måste förlängas med samma tal.</li>
<li>Att byta tecken på realdelen också. Konjugatet till $-2 + 5i$ är $-2 - 5i$, inte $2 - 5i$.</li>
<li>Att skriva $(a + bi)(a - bi) = a^2 - b^2$. Rätt är $a^2 + b^2$, eftersom $i^2 = -1$.</li></ul>`,
            uppg: [
              function () {
                var w = [nz(-5, 5), nz(-5, 5)], d = [nz(-4, 4), nz(-4, 4)], n = cmul(w, d), dc = [d[0], -d[1]];
                var top = cmul(n, dc), den = d[0] * d[0] + d[1] * d[1];
                return { q: R`Beräkna $\dfrac{${cz(n)}}{${cz(d)}}$.`, svar: reim(w), format: REIM, tips: R`Förläng med nämnarens konjugat $${cz(dc)}$.`, losning: steg([R`Förläng med $${cz(dc)}$: $\frac{(${cz(n)})(${cz(dc)})}{(${cz(d)})(${cz(dc)})}$`, R`Nämnaren: $${par(d[0])}^2 + ${par(d[1])}^2 = ${den}$`, R`Täljaren: $(${cz(n)})(${cz(dc)}) = ${cz(top)}$`, R`$\frac{${cz(top)}}{${den}} = ${cz(w)}$`]), kontroll: function () { return top[0] === w[0] * den && top[1] === w[1] * den; } };
              },
              function () {
                var z = [nz(-7, 7), nz(-7, 7)], p = z[0] * z[0] + z[1] * z[1];
                return { q: R`$z = ${cz(z)}$. Beräkna $z \cdot \bar z$.`, svar: [{ v: p }], format: HELTAL, tips: R`$z\bar z = a^2 + b^2$`, losning: steg([R`$\bar z = ${cz([z[0], -z[1]])}$`, R`$z \bar z = ${par(z[0])}^2 + ${par(z[1])}^2 = ${p}$`]) };
              }
            ]
          },
          {
            id: 'belopp-argument', namn: 'Absolutbelopp och argument', kort: 'Komplexa talplanet.', sok: 'komplexa talplanet absolutbelopp argument vinkel',
            teori: R`<p>Ett komplext tal $z = a + bi$ kan ritas som punkten $(a, b)$ i det <b>komplexa talplanet</b>. Den vågräta axeln är den <b>reella axeln</b> och den lodräta är den <b>imaginära axeln</b>. Med bilden kan du beskriva talet med ett avstånd och en vinkel i stället för med $a$ och $b$.</p>
<h3>Absolutbelopp</h3>
<p><b>Absolutbeloppet</b> $|z|$ är avståndet från origo till punkten:</p>
$$|z| = |a + bi| = \sqrt{a^2 + b^2}$$
<h3>Argument</h3>
<p><b>Argumentet</b> $\arg z$ är vinkeln från positiva reella axeln, moturs, till sträckan från origo till punkten. Här anger vi det i grader med $0^\circ \le \arg z < 360^\circ$. Gör så här:</p>
<ol><li>Rita punkten och avgör vilken kvadrant den ligger i.</li>
<li>Bestäm en <b>referensvinkel</b> $\alpha$ (spetsig) med $\tan \alpha = \dfrac{|b|}{|a|}$.</li>
<li>Räkna ut argumentet utifrån kvadranten:</li></ol>
<table><tr><th>Kvadrant</th><th>Tecken</th><th>$\arg z$</th></tr>
<tr><td>Första</td><td>$a > 0,\ b > 0$</td><td>$\alpha$</td></tr>
<tr><td>Andra</td><td>$a < 0,\ b > 0$</td><td>$180^\circ - \alpha$</td></tr>
<tr><td>Tredje</td><td>$a < 0,\ b < 0$</td><td>$180^\circ + \alpha$</td></tr>
<tr><td>Fjärde</td><td>$a > 0,\ b < 0$</td><td>$360^\circ - \alpha$</td></tr></table>
<p>Punkter på axlarna: positiva reella axeln $0^\circ$, positiva imaginära $90^\circ$, negativa reella $180^\circ$ och negativa imaginära $270^\circ$. Bra referensvinklar att känna igen: $\tan \alpha = 1$ ger $45^\circ$, $\tan \alpha = \sqrt3$ ger $60^\circ$ och $\tan \alpha = \frac{1}{\sqrt3}$ ger $30^\circ$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Punkten $(a, b)$, origo och punkten $(a, 0)$ bildar en rätvinklig triangel med kateterna $|a|$ och $|b|$. Pythagoras sats ger hypotenusan $\sqrt{a^2 + b^2}$, som är avståndet till origo. I samma triangel är $\tan \alpha = \frac{|b|}{|a|}$. Men tangens har perioden $180^\circ$: punkterna $1 + i$ och $-1 - i$ ger samma kvot $\frac{b}{a} = 1$ fast de ligger åt motsatta håll. Därför räcker inte $\tan^{-1}$ ensamt, och du måste titta på kvadranten.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $|-5 + 12i|$.</p><p>$|-5 + 12i| = \sqrt{(-5)^2 + 12^2} = \sqrt{25 + 144} = \sqrt{169} = 13$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Bestäm $\arg z$ för $z = -\sqrt3 + i$.</p><p>$a < 0$ och $b > 0$, så punkten ligger i andra kvadranten.</p><p>$\tan \alpha = \dfrac{1}{\sqrt3}$ ger $\alpha = 30^\circ$.</p><p>$\arg z = 180^\circ - 30^\circ = 150^\circ$. (Dessutom är $|z| = \sqrt{3 + 1} = 2$.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Bestäm $\arg z$ för $z = -2 - 2\sqrt3\,i$.</p><p>$a < 0$ och $b < 0$, så punkten ligger i tredje kvadranten.</p><p>$\tan \alpha = \dfrac{2\sqrt3}{2} = \sqrt3$ ger $\alpha = 60^\circ$.</p><p>$\arg z = 180^\circ + 60^\circ = 240^\circ$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att slå $\tan^{-1}\frac{b}{a}$ direkt. För $-2 + 2i$ ger räknaren $-45^\circ$, men punkten ligger i andra kvadranten och $\arg z = 135^\circ$.</li>
<li>Att ta med $i$ i beloppet: $|3 + 4i| = \sqrt{3^2 + 4^2} = 5$, inte $\sqrt{9 + 16i^2}$.</li>
<li>Att ange en negativ vinkel när svaret ska ligga mellan $0^\circ$ och $360^\circ$. Lägg då till $360^\circ$.</li></ul>`,
            uppg: [
              function () {
                var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [0, 7, 7], [9, 12, 15]]), sw = Math.random() < 0.5;
                var z = [pick([1, -1]) * (sw ? tr[1] : tr[0]), pick([1, -1]) * (sw ? tr[0] : tr[1])];
                return { q: R`Beräkna $|${cz(z)}|$.`, svar: [{ v: tr[2] }], format: HELTAL, tips: R`$|a + bi| = \sqrt{a^2 + b^2}$`, losning: steg([R`$|${cz(z)}| = \sqrt{${par(z[0])}^2 + ${par(z[1])}^2} = \sqrt{${tr[2] * tr[2]}} = ${tr[2]}$`]) };
              },
              function () {
                // [realdel, imaginärdel] som multipler av k, där 's' betyder k·√3
                var list = [[[1, 1], 45], [[-1, 1], 135], [[-1, -1], 225], [[1, -1], 315], [[0, 1], 90], [[-1, 0], 180], [[0, -1], 270],
                  [['s', 1], 30], [[1, 's'], 60], [['-s', 1], 150], [[-1, 's'], 120], [['s', -1], 330], [[-1, '-s'], 240]];
                var it = pick(list), k = rnd(1, 4), kk = k === 1 ? '' : String(k);
                var part = function (c, isIm) {
                  if (c === 0) return '';
                  var neg = c === -1 || c === '-s', body;
                  if (c === 's' || c === '-s') body = kk + '\\sqrt{3}' + (isIm ? '\\,i' : '');
                  else body = isIm ? kk + 'i' : String(k);
                  return (neg ? '-' : '') + body;
                };
                var re = part(it[0][0], false), im = part(it[0][1], true);
                var z = re && im ? re + (im[0] === '-' ? ' - ' + im.slice(1) : ' + ' + im) : (re || im);
                return { q: R`Bestäm argumentet för $z = ${z}$. Ange vinkeln i grader, $0^\circ \le \arg z < 360^\circ$.`, svar: [{ etikett: R`$\arg z =$`, v: it[1], efter: R`$^\circ$` }], format: 'Svara i grader.', tips: 'Rita punkten i det komplexa talplanet. I vilken kvadrant ligger den?', losning: steg([R`Punkten ligger ${it[1] < 90 ? 'i första kvadranten' : it[1] === 90 ? 'på positiva imaginära axeln' : it[1] < 180 ? 'i andra kvadranten' : it[1] === 180 ? 'på negativa reella axeln' : it[1] < 270 ? 'i tredje kvadranten' : it[1] === 270 ? 'på negativa imaginära axeln' : 'i fjärde kvadranten'}.`, R`Jämför med de exakta värdena: $\tan v = \frac{b}{a}$ ger en referensvinkel på ${[30, 150, 210, 330].indexOf(it[1]) !== -1 ? '$30^\\circ$' : [60, 120, 240, 300].indexOf(it[1]) !== -1 ? '$60^\\circ$' : it[1] % 90 === 0 ? '$0^\\circ$ (punkten ligger på en axel)' : '$45^\\circ$'}.`, R`$\arg z = ${it[1]}^\circ$`]) };
              }
            ]
          },
          {
            id: 'polar-form', namn: 'Polär form', kort: 'Multiplicera belopp, addera argument.', sok: 'polär form cos i sin multiplikation division',
            teori: R`<p>Ett komplext tal kan bestämmas av sitt belopp $r = |z|$ och sitt argument $v = \arg z$. Att skriva talet med dem kallas <b>polär form</b>. Polär form är mycket praktisk när du ska multiplicera, dividera eller ta potenser av komplexa tal.</p>
<h3>Från polär till rektangulär form och tillbaka</h3>
<p>Punkten med avståndet $r$ till origo och vinkeln $v$ har koordinaterna $a = r\cos v$ och $b = r\sin v$. Därför är</p>
$$z = a + bi = r(\cos v + i \sin v)$$
<p>Åt andra hållet får du $r = \sqrt{a^2 + b^2}$, och $v$ bestämmer du som argumentet (rita och tänk på kvadranten).</p>
<h3>Multiplikation och division</h3>
<p>Om $z_1 = r_1(\cos v_1 + i\sin v_1)$ och $z_2 = r_2(\cos v_2 + i\sin v_2)$ gäller</p>
$$z_1 z_2 = r_1 r_2\big(\cos(v_1 + v_2) + i\sin(v_1 + v_2)\big)$$
$$\frac{z_1}{z_2} = \frac{r_1}{r_2}\big(\cos(v_1 - v_2) + i\sin(v_1 - v_2)\big)$$
<ul><li>Multiplikation: multiplicera beloppen och <b>addera</b> argumenten.</li><li>Division: dividera beloppen och <b>subtrahera</b> argumenten.</li></ul>
<p>Om vinkeln hamnar utanför $0^\circ \le v < 360^\circ$ drar du bort eller lägger till $360^\circ$. Det är samma riktning, så talet ändras inte.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Multiplicera ut och använd additionsformlerna för sinus och cosinus:</p>$$\begin{aligned}z_1 z_2 &= r_1 r_2(\cos v_1 + i\sin v_1)(\cos v_2 + i\sin v_2) \\ &= r_1 r_2\big((\cos v_1\cos v_2 - \sin v_1\sin v_2) + i(\sin v_1\cos v_2 + \cos v_1\sin v_2)\big) \\ &= r_1 r_2\big(\cos(v_1 + v_2) + i\sin(v_1 + v_2)\big)\end{aligned}$$<p>Att multiplicera med ett komplext tal betyder alltså geometriskt att man <b>skalar</b> med beloppet och <b>vrider</b> med argumentet. Division är det omvända: om $\frac{z_1}{z_2} = w$ så är $z_1 = w \cdot z_2$, och då måste $\arg w + v_2 = v_1$, alltså $\arg w = v_1 - v_2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Skriv $z = 4(\cos 150^\circ + i\sin 150^\circ)$ på formen $a + bi$.</p><p>$\cos 150^\circ = -\frac{\sqrt3}{2}$ och $\sin 150^\circ = \frac12$.</p><p>$a = 4 \cdot \left(-\frac{\sqrt3}{2}\right) = -2\sqrt3$ och $b = 4 \cdot \frac12 = 2$, så $z = -2\sqrt3 + 2i$.</p><p>På samma sätt är $5(\cos 270^\circ + i\sin 270^\circ) = 5(0 + i \cdot (-1)) = -5i$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$z_1 = 3(\cos 200^\circ + i\sin 200^\circ)$ och $z_2 = 4(\cos 250^\circ + i\sin 250^\circ)$. Beräkna $z_1 z_2$.</p><p>Belopp: $3 \cdot 4 = 12$. Argument: $200^\circ + 250^\circ = 450^\circ$, vilket är samma vinkel som $450^\circ - 360^\circ = 90^\circ$.</p><p>$z_1 z_2 = 12(\cos 90^\circ + i\sin 90^\circ) = 12i$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$z_1 = 6(\cos 40^\circ + i\sin 40^\circ)$ och $z_2 = 2(\cos 115^\circ + i\sin 115^\circ)$. Skriv $\dfrac{z_1}{z_2}$ på polär form med $0^\circ \le v < 360^\circ$.</p><p>Belopp: $\frac{6}{2} = 3$. Argument: $40^\circ - 115^\circ = -75^\circ$, vilket är samma vinkel som $-75^\circ + 360^\circ = 285^\circ$.</p><p>$\dfrac{z_1}{z_2} = 3(\cos 285^\circ + i\sin 285^\circ)$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera argumenten i stället för att addera dem.</li>
<li>Att addera beloppen i stället för att multiplicera dem.</li>
<li>Att glömma att justera vinkeln till intervallet $0^\circ \le v < 360^\circ$.</li></ul>`,
            uppg: [
              function () {
                var r1 = rnd(2, 6), r2 = rnd(2, 6), v1 = 5 * rnd(2, 30), v2 = 5 * rnd(2, 30), div = Math.random() < 0.4;
                if (div && r1 % r2) r1 = r2 * rnd(1, 3);
                var r = div ? r1 / r2 : r1 * r2, v = normDeg(div ? v1 - v2 : v1 + v2);
                var z1 = R`${r1}(\cos ${v1}^\circ + i\sin ${v1}^\circ)`, z2 = R`${r2}(\cos ${v2}^\circ + i\sin ${v2}^\circ)`;
                return { q: R`$z_1 = ${z1}$ och $z_2 = ${z2}$. Skriv $${div ? '\\dfrac{z_1}{z_2}' : 'z_1 z_2'}$ på polär form. Ange argumentet $v$ med $0^\circ \le v < 360^\circ$.`, svar: [{ etikett: 'Belopp $r =$', v: r }, { etikett: 'Argument $v =$', v: v, efter: R`$^\circ$` }], format: 'Fyll i belopp och argument.', tips: div ? 'Dela beloppen och subtrahera argumenten.' : 'Multiplicera beloppen och addera argumenten.', losning: steg([div ? R`Belopp: $\frac{${r1}}{${r2}} = ${num(r)}$` : R`Belopp: $${r1} \cdot ${r2} = ${r}$`, div ? R`Argument: $${v1}^\circ - ${v2}^\circ = ${v1 - v2}^\circ$${v1 - v2 < 0 ? R`, vilket är samma vinkel som $${v}^\circ$` : ''}` : R`Argument: $${v1}^\circ + ${v2}^\circ = ${v1 + v2}^\circ$${v1 + v2 >= 360 ? R`, vilket är samma vinkel som $${v}^\circ$` : ''}`, R`Svar: $${num(r)}(\cos ${v}^\circ + i \sin ${v}^\circ)$`]) };
              },
              function () {
                var r = rnd(2, 8), v = pick([0, 90, 180, 270, 60, 30, 120, 150]), re, im, l;
                var c = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };
                if (c[v]) { re = r * c[v][0]; im = r * c[v][1]; l = [R`$\cos ${v}^\circ = ${c[v][0]}$ och $\sin ${v}^\circ = ${c[v][1]}$`, R`$z = ${r}\left(${cz(c[v])}\right) = ${cz([re, im])}$`]; }
                else {
                  // välj v så att realdelen eller imaginärdelen blir rationell; fråga efter den delen
                  var co = Math.cos(v * DEG), si = Math.sin(v * DEG);
                  var askRe = (v === 60 || v === 120);
                  re = r * co; im = r * si;
                  var exact = askRe ? (v === 60 ? '\\frac12' : '-\\frac12') : '\\frac12';
                  return { q: R`$z = ${r}(\cos ${v}^\circ + i \sin ${v}^\circ)$. Bestäm ${askRe ? 'realdelen' : 'imaginärdelen'} av $z$ exakt.`, svar: [{ etikett: askRe ? R`$\operatorname{Re} z =$` : R`$\operatorname{Im} z =$`, v: askRe ? re : im }], format: 'Svara exakt, t.ex. 5/2.', tips: askRe ? R`Realdelen är $r\cos v$.` : R`Imaginärdelen är $r\sin v$.`, losning: steg([askRe ? R`$\cos ${v}^\circ = ${exact}$` : R`$\sin ${v}^\circ = ${exact}$`, R`$${askRe ? '\\operatorname{Re}' : '\\operatorname{Im}'}\, z = ${r} \cdot ${exact[0] === '-' ? '\\left(' + exact + '\\right)' : exact} = ${frac(r * (askRe && v === 120 ? -1 : 1), 2)}$`]), kontroll: function () { return Math.abs((askRe ? re : im) - r * (askRe && v === 120 ? -1 : 1) / 2) < 1e-9; } };
                }
                return { q: R`Skriv $z = ${r}(\cos ${v}^\circ + i \sin ${v}^\circ)$ på formen $a + bi$.`, svar: reim([re, im]), format: REIM, tips: R`$a = r\cos v$ och $b = r\sin v$.`, losning: steg(l) };
              }
            ]
          },
          {
            id: 'de-moivre', namn: 'de Moivres formel', kort: 'Höga potenser av komplexa tal.', sok: 'de moivre potens komplexa tal',
            teori: R`<p>Att beräkna till exempel $(1 + i)^8$ genom att multiplicera ut åtta parenteser är tidsödande. I polär form går det snabbt med <b>de Moivres formel</b>:</p>
$$\big(r(\cos v + i\sin v)\big)^n = r^n(\cos nv + i\sin nv)$$
<p>Upphöj beloppet till $n$ och multiplicera argumentet med $n$.</p>
<h3>Arbetsgång</h3>
<ol><li>Bestäm belopp $r$ och argument $v$ för talet.</li>
<li>Beräkna $r^n$ och $n \cdot v$.</li>
<li>Dra bort hela varv ($360^\circ$) tills vinkeln ligger mellan $0^\circ$ och $360^\circ$.</li>
<li>Använd exakta värden på cos och sin och skriv om till $a + bi$.</li></ol>
<p>För talen $\pm 1 \pm i$ är beloppet alltid $\sqrt2$, och argumentet är $45^\circ$, $135^\circ$, $225^\circ$ eller $315^\circ$. Potenser av $\sqrt2$: $(\sqrt2)^2 = 2$, $(\sqrt2)^3 = 2\sqrt2$, $(\sqrt2)^4 = 4$, $(\sqrt2)^5 = 4\sqrt2$, $(\sqrt2)^6 = 8$, $(\sqrt2)^8 = 16$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Vid multiplikation i polär form multipliceras beloppen och argumenten adderas. Då blir</p>$$z^2 = z \cdot z = r \cdot r\big(\cos(v + v) + i\sin(v + v)\big) = r^2(\cos 2v + i\sin 2v)$$<p>Multiplicerar du med $z$ en gång till får du $r^3(\cos 3v + i\sin 3v)$, och så vidare. Varje ny faktor vrider talet ytterligare $v$ grader och skalar med $r$, så efter $n$ faktorer har talet vridits $nv$ och skalats med $r^n$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $(1 + i)^8$.</p><p>$|1 + i| = \sqrt2$ och $\arg(1 + i) = 45^\circ$.</p><p>$(\sqrt2)^8 = 16$ och $8 \cdot 45^\circ = 360^\circ$, samma vinkel som $0^\circ$.</p><p>$(1 + i)^8 = 16(\cos 0^\circ + i\sin 0^\circ) = 16$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $(-1 + i)^5$.</p><p>$|-1 + i| = \sqrt2$. Punkten ligger i andra kvadranten, så argumentet är $180^\circ - 45^\circ = 135^\circ$.</p><p>$(\sqrt2)^5 = 4\sqrt2$ och $5 \cdot 135^\circ = 675^\circ$, samma vinkel som $675^\circ - 360^\circ = 315^\circ$.</p>$$4\sqrt2(\cos 315^\circ + i\sin 315^\circ) = 4\sqrt2\left(\frac{\sqrt2}{2} - \frac{\sqrt2}{2}i\right) = 4 - 4i$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $(1 - i)^6$.</p><p>$|1 - i| = \sqrt2$ och argumentet är $315^\circ$ (fjärde kvadranten).</p><p>$(\sqrt2)^6 = 8$ och $6 \cdot 315^\circ = 1890^\circ$. Dra bort fem varv: $1890^\circ - 5 \cdot 360^\circ = 90^\circ$.</p><p>$(1 - i)^6 = 8(\cos 90^\circ + i\sin 90^\circ) = 8i$.</p><p>Kontroll: $(1 - i)^2 = 1 - 2i + i^2 = -2i$, så $(1 - i)^6 = (-2i)^3 = -8i^3 = 8i$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att upphöja beloppet: $(\sqrt2)^5$ ska med, inte bara $\sqrt2$.</li>
<li>Att upphöja argumentet i stället för att multiplicera det med $n$.</li>
<li>Att välja fel kvadrant för grundtalet, till exempel $45^\circ$ för $1 - i$ i stället för $315^\circ$.</li></ul>`,
            uppg: [
              function () {
                var base = pick([[1, 1, 45], [1, -1, 315], [-1, 1, 135], [-1, -1, 225]]), n = pick([2, 4, 6, 8, 3, 5]);
                var z = [1, 0]; for (var i = 0; i < n; i++) z = cmul(z, [base[0], base[1]]);
                var mod = Math.pow(2, n / 2), ang = normDeg(base[2] * n);
                var modTex = n % 2 === 0 ? String(mod) : (Math.pow(2, (n - 1) / 2) === 1 ? '' : Math.pow(2, (n - 1) / 2)) + '\\sqrt2';
                return { q: R`Beräkna $(${cz([base[0], base[1]])})^{${n}}$ med de Moivres formel. Svara på formen $a + bi$.`, svar: reim(z), format: REIM, tips: R`Bestäm belopp och argument för $${cz([base[0], base[1]])}$ först.`, losning: steg([R`$|${cz([base[0], base[1]])}| = \sqrt2$ och argumentet är $${base[2]}^\circ$.`, R`$(\sqrt2)^{${n}} = ${modTex}$ och $${n} \cdot ${base[2]}^\circ = ${base[2] * n}^\circ$${base[2] * n >= 360 ? R`, samma vinkel som $${ang}^\circ$` : ''}.`, R`$${modTex}(\cos ${ang}^\circ + i\sin ${ang}^\circ) = ${cz(z)}$`]), kontroll: function () { return Math.abs(z[0] - mod * Math.cos(ang * DEG)) < 1e-6 && Math.abs(z[1] - mod * Math.sin(ang * DEG)) < 1e-6; } };
              }
            ]
          },
          {
            id: 'komplexa-rotter', namn: 'Andragradsekvationer med komplexa rötter', kort: 'När det blir negativt under rottecknet.', sok: 'komplexa rötter andragradsekvation negativ diskriminant pq',
            teori: R`<p>När du löser en andragradsekvation med pq-formeln kan det bli ett negativt tal under rottecknet. Bland de reella talen saknar ekvationen då lösningar, men med komplexa tal får den alltid två lösningar.</p>
<h3>Roten ur ett negativt tal</h3>
<p>För $k > 0$ gäller</p>
$$\sqrt{-k} = i\sqrt{k}, \qquad \text{t.ex. } \sqrt{-9} = 3i$$
<h3>Två typer av ekvationer</h3>
<ul><li><b>Ren andragradsekvation</b> $cx^2 + d = 0$: lös ut $x^2$ och dra roten ur. $x^2 = -k$ ger $x = \pm i\sqrt{k}$.</li>
<li><b>Fullständig andragradsekvation</b> $x^2 + px + q = 0$: använd pq-formeln</li></ul>
$$x = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$$
<p>Om uttrycket under roten är negativt blir lösningarna $x = a \pm bi$, där $a = -\frac{p}{2}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Kontrollera genom att kvadrera: $(i\sqrt{k})^2 = i^2 \cdot k = -k$ och även $(-i\sqrt{k})^2 = -k$. Alltså har $x^2 = -k$ de två lösningarna $\pm i\sqrt{k}$.</p><p>Lösningarna kommer i <b>konjugatpar</b> $a + bi$ och $a - bi$. Det syns på $\pm$ i pq-formeln. Omvänt gäller</p>$$\big(x - (a + bi)\big)\big(x - (a - bi)\big) = (x - a)^2 - (bi)^2 = x^2 - 2ax + a^2 + b^2$$<p>så en ekvation med rötterna $a \pm bi$ har $p = -2a$ och $q = a^2 + b^2$. Det är ett snabbt sätt att kontrollera svaret.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $3x^2 + 75 = 0$.</p><p>Dela med $3$: $x^2 + 25 = 0$, alltså $x^2 = -25$.</p><p>$x = \pm\sqrt{-25} = \pm 5i$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $x^2 - 4x + 13 = 0$. Här är $p = -4$ och $q = 13$.</p>$$x = 2 \pm \sqrt{2^2 - 13} = 2 \pm \sqrt{-9} = 2 \pm 3i$$<p>Kontroll med $p = -2a$ och $q = a^2 + b^2$: $-2 \cdot 2 = -4$ och $2^2 + 3^2 = 13$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $x^2 + 6x + 34 = 0$. Här är $p = 6$ och $q = 34$.</p>$$x = -3 \pm \sqrt{(-3)^2 - 34} = -3 \pm \sqrt{9 - 34} = -3 \pm \sqrt{-25} = -3 \pm 5i$$<p>Insättning av $x = -3 + 5i$: $(-3 + 5i)^2 = 9 - 30i - 25 = -16 - 30i$ och $6(-3 + 5i) = -18 + 30i$. Summan $-16 - 30i - 18 + 30i + 34 = 0$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att skriva $\sqrt{-9} = -3$. Rätt är $\sqrt{-9} = 3i$.</li>
<li>Teckenfel i pq-formeln: första termen är $-\frac{p}{2}$. Med $p = 6$ blir den $-3$.</li>
<li>Att bara ange en lösning. Det finns alltid två, $a + bi$ och $a - bi$.</li></ul>`,
            uppg: [
              function () {
                var a = rnd(-5, 5), b = rnd(1, 6), p = -2 * a, q = a * a + b * b;
                return { q: R`Lös ekvationen $${H.poly([1, p, q])} = 0$. Lösningarna är $x = a \pm bi$. Ange $a$ och $b$ (med $b > 0$).`, svar: [{ etikett: '$a =$', v: a }, { etikett: '$b =$', v: b }], format: 'Fyll i a och b.', tips: 'Använd pq-formeln och skriv roten ur det negativa talet med i.', losning: steg([R`$x = ${num(-p / 2)} \pm \sqrt{${par(-p / 2)}^2 - ${q}} = ${num(-p / 2)} \pm \sqrt{${a * a - q}}$`, R`$\sqrt{${a * a - q}} = \sqrt{${b * b}}\,i = ${b}i$`, R`$x = ${cz([a, b])}$ eller $x = ${cz([a, -b])}$`]), kontroll: function () { var z = [a, b], z2 = cmul(z, z); return z2[0] + p * a + q === 0 && z2[1] + p * b === 0; } };
              },
              function () {
                var k = rnd(1, 9), c = pick([1, 2, 3, 4]);
                return { q: R`Lös ekvationen $${c === 1 ? '' : c}x^2 + ${c * k * k} = 0$. Lösningarna är $x = \pm bi$. Vad är $b$ (positivt)?`, svar: [{ etikett: '$b =$', v: k }], format: HELTAL, tips: 'Lös ut x² först.', losning: steg((c > 1 ? [R`Dela med $${c}$: $x^2 + ${k * k} = 0$`] : []).concat([R`$x^2 = -${k * k}$`, R`$x = \pm\sqrt{-${k * k}} = \pm ${k}i$`])) };
              }
            ]
          },
          {
            id: 'polynomekvationer', namn: 'Faktorsatsen och polynomekvationer', kort: 'Hitta alla rötter till en tredjegradsekvation.', sok: 'faktorsatsen polynomdivision tredjegradsekvation polynomekvation',
            teori: R`<p>En polynomekvation av grad tre eller högre går oftast inte att lösa med en färdig formel. Men om du känner till (eller kan gissa) en rot kan du sänka graden och lösa resten med pq-formeln. Verktyget är <b>faktorsatsen</b>.</p>
<h3>Faktorsatsen</h3>
<p>Om $p(a) = 0$ så är $(x - a)$ en faktor i polynomet $p(x)$, och tvärtom. Det betyder att</p>
$$p(x) = (x - a) \cdot q(x)$$
<p>där kvoten $q(x)$ har en grad lägre än $p(x)$. Observera tecknet: roten $x = -2$ ger faktorn $(x + 2)$.</p>
<h3>Arbetsgång för en tredjegradsekvation</h3>
<ol><li>Hitta en rot $a$ (given i uppgiften, eller pröva små heltal som delar konstanttermen).</li>
<li>Dividera polynomet med $(x - a)$ med <b>polynomdivision</b>, eller ansätt $(x - a)(x^2 + bx + c)$ och jämför koefficienter.</li>
<li>Lös andragradsekvationen $q(x) = 0$.</li></ol>
<h3>Antal rötter och konjugatpar</h3>
<p>En ekvation av grad $n$ har exakt $n$ rötter om man räknar med komplexa tal (och räknar dubbelrötter två gånger). Har polynomet <b>reella koefficienter</b> kommer de icke-reella rötterna i konjugatpar: är $a + bi$ en rot så är även $a - bi$ det.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Faktorsatsen:</b> när du dividerar $p(x)$ med $(x - a)$ får du en kvot och en rest $r$, som är en konstant: $p(x) = (x - a)q(x) + r$. Sätt in $x = a$: $p(a) = 0 \cdot q(a) + r = r$. Resten är alltså lika med $p(a)$, och divisionen går jämnt precis när $p(a) = 0$.</p><p><b>Konjugatpar:</b> konjugatet av en summa är summan av konjugaten och konjugatet av en produkt är produkten av konjugaten. Reella koefficienter ändras inte av konjugering. Om $p(z) = 0$ så är därför $p(\bar z) = \overline{p(z)} = \overline{0} = 0$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$x^3 - 6x^2 + 11x - 6 = 0$ har roten $x = 1$. Bestäm alla rötter.</p><p>Polynomdivision med $(x - 1)$, steg för steg:</p><ul><li>$x^3 / x = x^2$. Dra bort $x^2(x - 1) = x^3 - x^2$. Kvar: $-5x^2 + 11x - 6$.</li><li>$-5x^2 / x = -5x$. Dra bort $-5x(x - 1) = -5x^2 + 5x$. Kvar: $6x - 6$.</li><li>$6x / x = 6$. Dra bort $6(x - 1) = 6x - 6$. Kvar: $0$.</li></ul><p>Kvoten är $x^2 - 5x + 6 = (x - 2)(x - 3)$. Alla rötter: $x = 1$, $x = 2$ och $x = 3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$x^3 + 2x^2 - 5x - 6 = 0$ har roten $x = -1$. Bestäm de andra rötterna.</p><p>Faktorn är $(x + 1)$. Ansätt $(x + 1)(x^2 + bx + c) = x^3 + (b + 1)x^2 + (b + c)x + c$.</p><p>Jämför koefficienter: $c = -6$ och $b + 1 = 2$, så $b = 1$. Kontroll: $b + c = 1 - 6 = -5$. Stämmer.</p><p>$x^2 + x - 6 = 0$ ger $x = -\frac12 \pm \sqrt{\frac14 + 6} = -\frac12 \pm \frac52$, alltså $x = 2$ eller $x = -3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $x^3 - x^2 + 2 = 0$.</p><p>Pröva $x = -1$: $(-1)^3 - (-1)^2 + 2 = -1 - 1 + 2 = 0$. Alltså är $(x + 1)$ en faktor.</p><p>Division ger $x^3 - x^2 + 2 = (x + 1)(x^2 - 2x + 2)$.</p><p>$x^2 - 2x + 2 = 0$ ger $x = 1 \pm \sqrt{1 - 2} = 1 \pm i$.</p><p>Rötterna är $-1$, $1 + i$ och $1 - i$. De komplexa rötterna är konjugat till varandra, som de ska vara eftersom koefficienterna är reella.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Teckenfel i faktorn: roten $x = 3$ ger $(x - 3)$, roten $x = -3$ ger $(x + 3)$.</li>
<li>Att glömma en term som saknas i polynomet. Skriv gärna $x^3 - x^2 + 0x + 2$ vid polynomdivision.</li>
<li>Att tro att konjugatregeln gäller även när koefficienterna inte är reella.</li></ul>`,
            uppg: [
              function () {
                var r1 = nz(-4, 4), r2 = rnd(-5, 5), r3 = rnd(-5, 5); while (r2 === r1) r2 = rnd(-5, 5); while (r3 === r1 || r3 === r2) r3 = rnd(-5, 5);
                var p2 = -(r2 + r3), q2 = r2 * r3;
                // (x - r1)(x^2 + p2 x + q2)
                var cs = [1, p2 - r1, q2 - r1 * p2, -r1 * q2];
                return { q: R`Ekvationen $${H.poly(cs)} = 0$ har roten $x = ${r1}$. Bestäm de två andra rötterna.`, svar: [{ etikett: '$x_2 =$', v: r2 }, { etikett: '$x_3 =$', v: r3 }], oordnad: true, format: 'Fyll i de två andra rötterna, i valfri ordning.', tips: R`Dividera polynomet med $(x ${r1 < 0 ? '+' : '-'} ${Math.abs(r1)})$.`, losning: steg([R`Polynomdivision med $(x ${r1 < 0 ? '+' : '-'} ${Math.abs(r1)})$ ger kvoten $${H.poly([1, p2, q2])}$.`, R`Lös $${H.poly([1, p2, q2])} = 0$ med pq-formeln eller faktorisering: $${[r2, r3].sort(function (p, q) { return (p === 0 ? -1 : 0) - (q === 0 ? -1 : 0); }).map(function (r) { return r === 0 ? 'x' : '(x ' + (r < 0 ? '+' : '-') + ' ' + Math.abs(r) + ')'; }).join('')} = 0$`, R`$x_2 = ${r2}$ och $x_3 = ${r3}$`]), kontroll: function () { var f = function (x) { return ((cs[0] * x + cs[1]) * x + cs[2]) * x + cs[3]; }; return f(r1) === 0 && f(r2) === 0 && f(r3) === 0; } };
              },
              { q: R`Ekvationen $x^3 + ax^2 + bx + c = 0$ har reella koefficienter och en rot $x = 2 - 3i$. Vilket tal är då säkert också en rot?`, val: ['$2 + 3i$', '$-2 + 3i$', '$-2 - 3i$', '$3 - 2i$'], ratt: 0, tips: 'Tänk på konjugatet.', losning: steg([R`Har en polynomekvation reella koefficienter kommer komplexa rötter i konjugatpar.`, R`Konjugatet till $2 - 3i$ är $2 + 3i$.`]) }
            ]
          }
        ]
      },
      {
        id: 'trigonometri', namn: 'Trigonometri', beskr: 'Radianer, trigonometriska ekvationer, grafer och formler.',
        moment: [
          {
            id: 'radianer', namn: 'Radianer', kort: 'Vinklar mätta i π.', sok: 'radianer grader omvandla',
            teori: R`<p>Hittills har du mätt vinklar i grader. I högre matematik, till exempel när man deriverar trigonometriska funktioner, använder man i stället <b>radianer</b>. Ett varv är $2\pi$ radianer.</p>
<h3>Omvandling</h3>
<p>Eftersom $360^\circ = 2\pi$ rad gäller</p>
$$180^\circ = \pi \text{ rad}$$
<ul><li>Grader till radianer: multiplicera med $\dfrac{\pi}{180^\circ}$ och förkorta bråket.</li>
<li>Radianer till grader: multiplicera med $\dfrac{180^\circ}{\pi}$, alltså byt ut $\pi$ mot $180^\circ$.</li></ul>
<table><tr><th>Grader</th><td>$30^\circ$</td><td>$45^\circ$</td><td>$60^\circ$</td><td>$90^\circ$</td><td>$180^\circ$</td><td>$270^\circ$</td><td>$360^\circ$</td></tr>
<tr><th>Radianer</th><td>$\frac{\pi}{6}$</td><td>$\frac{\pi}{4}$</td><td>$\frac{\pi}{3}$</td><td>$\frac{\pi}{2}$</td><td>$\pi$</td><td>$\frac{3\pi}{2}$</td><td>$2\pi$</td></tr></table>
<p>Ofta skrivs ingen enhet alls efter en vinkel i radianer: $\frac{\pi}{2}$ betyder $\frac{\pi}{2}$ radianer.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Rita en cirkel med radien $1$ (<b>enhetscirkeln</b>). En vinkel mätt i radianer är längden av den båge som vinkeln skär ut på enhetscirkeln. En hel cirkel har omkretsen $2\pi \cdot 1 = 2\pi$, så ett helt varv är $2\pi$ radianer och ett halvt varv $\pi$ radianer. En radian är den vinkel där bågen är lika lång som radien, ungefär $\frac{180^\circ}{\pi} \approx 57{,}3^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Skriv $225^\circ$ i radianer.</p>$$225^\circ \cdot \frac{\pi}{180^\circ} = \frac{225}{180}\pi = \frac{5}{4}\pi = \frac{5\pi}{4}$$<p>(Förkorta med $45$.)</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Skriv $\dfrac{5\pi}{6}$ i grader.</p>$$\frac{5\pi}{6} \cdot \frac{180^\circ}{\pi} = \frac{5 \cdot 180^\circ}{6} = 5 \cdot 30^\circ = 150^\circ$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>a) $720^\circ = \frac{720}{180}\pi = 4\pi$, alltså två hela varv.</p><p>b) $\frac{7\pi}{4} = 7 \cdot \frac{180^\circ}{4} = 7 \cdot 45^\circ = 315^\circ$.</p><p>c) Vinkeln $2$ rad (utan $\pi$) är $2 \cdot \frac{180^\circ}{\pi} \approx 114{,}6^\circ$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att multiplicera med fel bråk. Kontrollera rimligheten: $90^\circ$ ska bli ungefär $1{,}57$ rad, inte ett stort tal.</li>
<li>Att inte förkorta: $\frac{120}{180}\pi$ ska skrivas $\frac{2\pi}{3}$.</li>
<li>Att ha räknaren i fel läge (DEG eller RAD).</li></ul>`,
            uppg: [
              function () {
                var v = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360, 720]), g = H.gcd(v, 180), p = v / g, q = 180 / g;
                                var radT = q === 1 ? (p === 1 ? '\\pi' : p + '\\pi') : '\\frac{' + (p === 1 ? '' : p) + '\\pi}{' + q + '}';
                if (Math.random() < 0.5) return { q: R`Skriv $${v}^\circ$ i radianer. Svaret är $k\pi$. Vad är $k$?`, svar: [{ etikett: '$k =$', v: v / 180, efter: R`$\cdot\,\pi$` }], format: 'Svara exakt, t.ex. 2/3.', tips: R`Multiplicera med $\frac{\pi}{180^\circ}$.`, losning: steg([R`$${v}^\circ \cdot \frac{\pi}{180^\circ} = \frac{${v}}{180}\pi = ${radT}$`, R`$k = ${frac(v, 180)}$`]) };
                return { q: R`Skriv $${radT}$ radianer i grader.`, svar: [{ v: v, efter: R`$^\circ$` }], format: HELTAL, tips: R`Byt ut $\pi$ mot $180^\circ$.`, losning: steg([R`$${radT} \cdot \frac{180^\circ}{\pi} = ${v}^\circ$`]) };
              }
            ]
          },
          {
            id: 'trigonometriska-ekvationer', namn: 'Trigonometriska ekvationer', kort: 'Hitta alla lösningar i ett intervall.', sok: 'trigonometrisk ekvation sin x cos x lösning period',
            teori: R`<p>En trigonometrisk ekvation, till exempel $\sin x = \frac12$, har oftast <b>oändligt många</b> lösningar, eftersom sinus och cosinus upprepar sig efter ett helt varv. I uppgifter söker man därför ofta lösningarna i ett visst intervall, till exempel $0^\circ \le x < 360^\circ$.</p>
<h3>Enhetscirkeln</h3>
<p>En punkt på enhetscirkeln med vinkeln $v$ har koordinaterna $(\cos v, \sin v)$. Sinus är alltså $y$-koordinaten och cosinus är $x$-koordinaten. Av symmetrin följer</p>
<ul><li>$\sin v = \sin(180^\circ - v)$ (spegling i $y$-axeln)</li>
<li>$\cos v = \cos(-v) = \cos(360^\circ - v)$ (spegling i $x$-axeln)</li></ul>
<h3>Allmänna lösningar</h3>
<ul><li>$\sin x = a$ ger $x = v + n\cdot360^\circ$ eller $x = (180^\circ - v) + n\cdot360^\circ$</li>
<li>$\cos x = a$ ger $x = \pm v + n\cdot360^\circ$</li></ul>
<p>där $v$ är en vinkel med $\sin v = a$ respektive $\cos v = a$, och $n$ är ett heltal. Välj sedan de $n$ som ger lösningar i det sökta intervallet.</p>
<h3>Exakta värden</h3>
<table><tr><th>$v$</th><td>$30^\circ$</td><td>$45^\circ$</td><td>$60^\circ$</td></tr>
<tr><th>$\sin v$</th><td>$\frac12$</td><td>$\frac{1}{\sqrt2}$</td><td>$\frac{\sqrt3}{2}$</td></tr>
<tr><th>$\cos v$</th><td>$\frac{\sqrt3}{2}$</td><td>$\frac{1}{\sqrt2}$</td><td>$\frac12$</td></tr></table>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Linjen $y = a$ (med $-1 < a < 1$) skär enhetscirkeln i två punkter. De ligger symmetriskt kring $y$-axeln, så om den ena har vinkeln $v$ har den andra vinkeln $180^\circ - v$. För cosinus drar man i stället den lodräta linjen $x = a$, och de två skärningspunkterna ligger symmetriskt kring $x$-axeln, med vinklarna $v$ och $-v$. Varje gång man går ett helt varv till hamnar man i samma punkt, därav $n \cdot 360^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Lös $\cos x = -\frac12$ för $0^\circ \le x < 360^\circ$.</p><p>Referensvinkeln är $60^\circ$ eftersom $\cos 60^\circ = \frac12$. Cosinus är negativt i andra och tredje kvadranten.</p><p>$x = 180^\circ - 60^\circ = 120^\circ$ och $x = 180^\circ + 60^\circ = 240^\circ$.</p><p>Med formeln: $x = \pm 120^\circ + n \cdot 360^\circ$, och $-120^\circ + 360^\circ = 240^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Lös $\sin x = -\frac{1}{\sqrt2}$ för $0^\circ \le x < 360^\circ$.</p><p>En lösning är $v = -45^\circ$. Formeln ger</p><p>$x = -45^\circ + n \cdot 360^\circ$, och $n = 1$ ger $x = 315^\circ$.</p><p>$x = 180^\circ - (-45^\circ) + n \cdot 360^\circ = 225^\circ + n \cdot 360^\circ$, och $n = 0$ ger $x = 225^\circ$.</p><p>Svar: $x = 225^\circ$ eller $x = 315^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Lös $\sin x = 0{,}6$ för $0^\circ \le x < 360^\circ$. Svara med en decimal.</p><p>$x_1 = \sin^{-1}(0{,}6) \approx 36{,}87^\circ \approx 36{,}9^\circ$.</p><p>$x_2 = 180^\circ - 36{,}87^\circ = 143{,}13^\circ \approx 143{,}1^\circ$.</p><p>Fler lösningar i intervallet finns inte, eftersom nästa varv ger vinklar större än $360^\circ$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att bara ange lösningen som räknaren ger. Det finns oftast två lösningar per varv.</li>
<li>Att blanda ihop symmetrierna: för sinus är den andra lösningen $180^\circ - v$, för cosinus $-v$ (alltså $360^\circ - v$).</li>
<li>Att avrunda innan du räknar ut den andra lösningen. Räkna med fler decimaler och avrunda sist.</li></ul>`,
            uppg: [
              function () {
                var cases = [
                  ['\\sin x = \\frac{1}{2}', [30, 150], R`$\sin 30^\circ = \frac12$, och sinus är lika stort för $180^\circ - 30^\circ = 150^\circ$.`],
                  ['\\sin x = \\frac{\\sqrt3}{2}', [60, 120], R`$\sin 60^\circ = \frac{\sqrt3}{2}$, och $180^\circ - 60^\circ = 120^\circ$.`],
                  ['\\sin x = -\\frac{1}{2}', [210, 330], R`Referensvinkeln är $30^\circ$. Sinus är negativt i tredje och fjärde kvadranten: $180^\circ + 30^\circ = 210^\circ$ och $360^\circ - 30^\circ = 330^\circ$.`],
                  ['\\cos x = \\frac{1}{2}', [60, 300], R`$\cos 60^\circ = \frac12$, och $\cos(-60^\circ) = \frac12$, vilket i intervallet är $300^\circ$.`],
                  ['\\cos x = -\\frac{1}{2}', [120, 240], R`$\cos 120^\circ = -\frac12$, och $-120^\circ + 360^\circ = 240^\circ$.`],
                  ['\\cos x = \\frac{\\sqrt3}{2}', [30, 330], R`$\cos 30^\circ = \frac{\sqrt3}{2}$, och $-30^\circ + 360^\circ = 330^\circ$.`],
                  ['\\sin x = -\\frac{1}{\\sqrt2}', [225, 315], R`Referensvinkeln är $45^\circ$. Sinus är negativt i tredje och fjärde kvadranten: $225^\circ$ och $315^\circ$.`],
                  ['\\cos x = \\frac{1}{\\sqrt2}', [45, 315], R`$\cos 45^\circ = \frac{1}{\sqrt2}$, och $-45^\circ + 360^\circ = 315^\circ$.`]
                ];
                var c = pick(cases);
                return { q: R`Lös ekvationen $${c[0]}$ för $0^\circ \le x < 360^\circ$.`, svar: [{ etikett: '$x_1 =$', v: c[1][0], efter: R`$^\circ$` }, { etikett: '$x_2 =$', v: c[1][1], efter: R`$^\circ$` }], oordnad: true, format: 'Fyll i båda lösningarna i grader.', tips: 'Hitta en lösning med de exakta värdena och använd sedan enhetscirkelns symmetri.', losning: steg([c[2], R`Lösningar: $x = ${c[1][0]}^\circ$ och $x = ${c[1][1]}^\circ$`]), kontroll: function () { return c[1].every(function (x) { var t = c[0].indexOf('sin') !== -1 ? Math.sin(x * DEG) : Math.cos(x * DEG); var target = { '\\frac{1}{2}': 0.5, '-\\frac{1}{2}': -0.5, '\\frac{\\sqrt3}{2}': Math.sqrt(3) / 2, '-\\frac{1}{\\sqrt2}': -Math.SQRT1_2, '\\frac{1}{\\sqrt2}': Math.SQRT1_2 }[c[0].split('= ')[1]]; return Math.abs(t - target) < 1e-9; }); } };
              },
              function () {
                var a = pick([0.3, 0.4, 0.6, 0.7, 0.8]), v = Math.asin(a) / DEG, x1 = v, x2 = 180 - v;
                return { q: R`Lös ekvationen $\sin x = ${num(a)}$ för $0^\circ \le x < 360^\circ$. Avrunda till en decimal.`, svar: [{ etikett: '$x_1 \\approx$', v: x1, tol: 0.06, efter: R`$^\circ$` }, { etikett: '$x_2 \\approx$', v: x2, tol: 0.06, efter: R`$^\circ$` }], oordnad: true, format: 'Fyll i båda lösningarna i grader.', tips: R`Använd $\sin^{-1}$ för den första lösningen. Den andra är $180^\circ$ minus den första.`, losning: steg([R`$x_1 = \sin^{-1}(${num(a)}) \approx ${num(H.round(x1, 1))}^\circ$`, R`$x_2 = 180^\circ - ${num(H.round(x1, 1))}^\circ \approx ${num(H.round(x2, 1))}^\circ$`]) };
              }
            ]
          },
          {
            id: 'trigonometriska-grafer', namn: 'Trigonometriska grafer', kort: 'Amplitud, period och förskjutning.', sok: 'amplitud period sinuskurva graf',
            teori: R`<p>Många periodiska förlopp, som tidvatten, ljudvågor och växelström, kan beskrivas med sinus- och cosinuskurvor. Genom att ändra konstanterna i $y = A\sin(kx) + d$ kan man sträcka, trycka ihop och flytta kurvan.</p>
<h3>Egenskaper hos y = A sin(kx) + d</h3>
<p>Samma regler gäller för $y = A\cos(kx) + d$.</p>
<ul><li><b>Amplitud:</b> $|A|$. Det är halva avståndet mellan största och minsta värde.</li>
<li><b>Period:</b> $\dfrac{360^\circ}{|k|}$ (eller $\dfrac{2\pi}{|k|}$ i radianer). Det är hur lång en hel svängning är i $x$-led.</li>
<li><b>Jämviktslinje:</b> $y = d$. Kurvan svänger lika mycket över som under den.</li>
<li><b>Största värde:</b> $d + |A|$. <b>Minsta värde:</b> $d - |A|$.</li></ul>
<p>Om $A$ är negativt speglas kurvan i jämviktslinjen, men amplituden är fortfarande $|A|$.</p>
<h3>Från graf till formel</h3>
<p>Läs av största värdet $y_{\max}$ och minsta värdet $y_{\min}$. Då är</p>
$$|A| = \frac{y_{\max} - y_{\min}}{2}, \qquad d = \frac{y_{\max} + y_{\min}}{2}, \qquad k = \frac{360^\circ}{\text{perioden}}$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>$\sin(kx)$ varierar alltid mellan $-1$ och $1$. Multiplicerar man med $A$ varierar uttrycket mellan $-|A|$ och $|A|$, och adderar man $d$ flyttas allt uppåt $d$ steg, så att värdena hamnar mellan $d - |A|$ och $d + |A|$.</p><p>$\sin$ gör en hel svängning när vinkeln går ett varv, $360^\circ$. Vinkeln är här $kx$, och $kx = 360^\circ$ när $x = \frac{360^\circ}{k}$. Med $k = 2$ går kurvan alltså dubbelt så fort och perioden halveras till $180^\circ$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$y = 3\sin 2x$.</p><p>Amplitud $|3| = 3$. Period $\frac{360^\circ}{2} = 180^\circ$. Jämviktslinje $y = 0$, största värde $3$ och minsta värde $-3$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$y = -4\cos(3x) + 2$.</p><p>Amplitud $|-4| = 4$. Period $\frac{360^\circ}{3} = 120^\circ$.</p><p>Jämviktslinje $y = 2$. Största värde $2 + 4 = 6$ och minsta värde $2 - 4 = -2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>En sinuskurva på formen $y = A\sin(kx) + d$ har största värdet $5$, minsta värdet $-1$ och perioden $90^\circ$. Bestäm $A > 0$, $k > 0$ och $d$.</p><p>$A = \frac{5 - (-1)}{2} = 3$, $d = \frac{5 + (-1)}{2} = 2$ och $k = \frac{360^\circ}{90^\circ} = 4$.</p><p>Kurvan är $y = 3\sin 4x + 2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att räkna perioden som $360^\circ \cdot k$. Det ska vara $360^\circ$ <b>delat</b> med $k$.</li>
<li>Att ange en negativ amplitud. Amplituden är alltid $|A|$.</li>
<li>Att räkna största värdet som $A + d$ när $A$ är negativt. Använd $d + |A|$.</li></ul>`,
            uppg: [
              function () {
                var A = nz(-5, 5), k = pick([1, 2, 3, 4, 6]), d = rnd(-4, 4), f = pick(['sin', 'cos']), t = rnd(0, 2);
                var e = R`y = ${A === 1 ? '' : A === -1 ? '-' : A}${'\\' + f}(${k === 1 ? '' : k}x)${H.term(d, '')}`;
                var asks = [['amplituden', Math.abs(A), R`Amplituden är $|${A}| = ${Math.abs(A)}$.`, '', 'Amplituden är beloppet av talet framför sin/cos.'], ['perioden (i grader)', 360 / k, R`Perioden är $\frac{360^\circ}{${k}} = ${360 / k}^\circ$.`, R`$^\circ$`, 'Perioden är 360° delat med talet framför x.'], ['funktionens största värde', d + Math.abs(A), R`Största värdet är $d + |A| = ${d} + ${Math.abs(A)} = ${d + Math.abs(A)}$.`, '', 'Jämviktslinjen plus amplituden.']];
                var a = asks[t];
                return { q: R`Bestäm ${a[0]} för $${e}$.`, svar: [{ v: a[1], efter: a[3] }], format: 'Svara med ett tal.', tips: a[4], losning: steg([a[2]]) };
              }
            ]
          },
          {
            id: 'trigonometriska-formler', namn: 'Trigonometriska formler', kort: 'Trigonometriska ettan och dubbla vinkeln.', sok: 'trigonometriska ettan dubbla vinkeln additionsformler',
            teori: R`<p>De trigonometriska formlerna är samband mellan sinus och cosinus för olika vinklar. Med dem kan du räkna ut exakta värden, förenkla uttryck och lösa svårare ekvationer.</p>
<h3>Trigonometriska ettan</h3>
$$\sin^2 v + \cos^2 v = 1$$
<p>Känner du $\sin v$ får du $\cos v = \pm\sqrt{1 - \sin^2 v}$. Tecknet bestäms av kvadranten: om $v$ är <b>spetsig</b> (mellan $0^\circ$ och $90^\circ$) är både sin och cos positiva.</p>
<h3>Additionsformler</h3>
$$\sin(u + v) = \sin u\cos v + \cos u\sin v$$
$$\cos(u + v) = \cos u\cos v - \sin u\sin v$$
<h3>Formler för dubbla vinkeln</h3>
$$\sin 2v = 2\sin v\cos v$$
$$\cos 2v = \cos^2 v - \sin^2 v = 2\cos^2 v - 1 = 1 - 2\sin^2 v$$
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Punkten $(\cos v, \sin v)$ ligger på enhetscirkeln, alltså på avståndet $1$ från origo. Pythagoras sats ger direkt $\cos^2 v + \sin^2 v = 1^2 = 1$.</p><p>Formlerna för dubbla vinkeln får du genom att sätta $u = v$ i additionsformlerna: $\sin(v + v) = \sin v\cos v + \cos v\sin v = 2\sin v\cos v$ och $\cos(v + v) = \cos^2 v - \sin^2 v$. De två andra formerna av $\cos 2v$ får du genom att byta ut $\sin^2 v$ eller $\cos^2 v$ med hjälp av trigonometriska ettan.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$v$ är spetsig och $\sin v = \frac{5}{13}$. Beräkna $\cos v$.</p>$$\cos^2 v = 1 - \left(\frac{5}{13}\right)^2 = 1 - \frac{25}{169} = \frac{144}{169}$$<p>Eftersom $v$ är spetsig är $\cos v > 0$, så $\cos v = \sqrt{\frac{144}{169}} = \frac{12}{13}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Med samma $v$: beräkna $\sin 2v$.</p>$$\sin 2v = 2\sin v\cos v = 2 \cdot \frac{5}{13} \cdot \frac{12}{13} = \frac{120}{169}$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$v$ är spetsig och $\sin v = \frac{8}{17}$. Beräkna $\cos 2v$ exakt.</p><p>Trigonometriska ettan: $\cos^2 v = 1 - \frac{64}{289} = \frac{225}{289}$, så $\cos v = \frac{15}{17}$.</p>$$\cos 2v = \cos^2 v - \sin^2 v = \frac{225}{289} - \frac{64}{289} = \frac{161}{289}$$<p>Kontroll med den andra formen: $1 - 2\sin^2 v = 1 - \frac{128}{289} = \frac{161}{289}$. Stämmer.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att $\sin 2v = 2\sin v$. Använd formeln $2\sin v\cos v$.</li>
<li>Att tro att $\sin(u + v) = \sin u + \sin v$.</li>
<li>Att glömma att $\sin^2 v$ betyder $(\sin v)^2$, så $\left(\frac{5}{13}\right)^2 = \frac{25}{169}$.</li></ul>`,
            uppg: [
              function () {
                var tr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), sw = Math.random() < 0.5, a = sw ? tr[1] : tr[0], b = sw ? tr[0] : tr[1], c = tr[2], t = rnd(0, 2);
                // sin v = a/c, cos v = b/c (v spetsig)
                var q0 = R`Vinkeln $v$ är spetsig och $\sin v = \frac{${a}}{${c}}$.`, val, l, what;
                if (t === 0) { what = R`$\cos v$`; val = b / c; l = [R`Trigonometriska ettan: $\cos^2 v = 1 - \left(\frac{${a}}{${c}}\right)^2 = \frac{${b * b}}{${c * c}}$`, R`$v$ är spetsig, så $\cos v > 0$: $\cos v = \frac{${b}}{${c}}$`]; }
                else if (t === 1) { what = R`$\sin 2v$`; val = 2 * a * b / (c * c); l = [R`$\cos v = \frac{${b}}{${c}}$ (trigonometriska ettan, $v$ spetsig)`, R`$\sin 2v = 2 \cdot \frac{${a}}{${c}} \cdot \frac{${b}}{${c}} = \frac{${2 * a * b}}{${c * c}}$`]; }
                else { what = R`$\cos 2v$`; val = (b * b - a * a) / (c * c); l = [R`$\cos v = \frac{${b}}{${c}}$ (trigonometriska ettan, $v$ spetsig)`, R`$\cos 2v = \cos^2 v - \sin^2 v = \frac{${b * b}}{${c * c}} - \frac{${a * a}}{${c * c}} = ${frac(b * b - a * a, c * c)}$`]; }
                return { q: q0 + ' Beräkna ' + what + ' exakt.', svar: [{ v: val }], format: 'Svara exakt med ett bråk, t.ex. 24/25.', tips: t === 0 ? 'Trigonometriska ettan.' : 'Ta fram cos v med trigonometriska ettan först, och använd sedan formeln för dubbla vinkeln.', losning: steg(l) };
              }
            ]
          }
        ]
      },
      {
        id: 'derivator', namn: 'Derivator', beskr: 'Kedjeregeln, produkt- och kvotregeln, ln och trigonometriska funktioner.',
        moment: [
          {
            id: 'kedjeregeln', namn: 'Kedjeregeln', kort: 'Yttre derivata gånger inre derivata.', sok: 'kedjeregeln sammansatt funktion inre derivata',
            teori: R`<p>En <b>sammansatt funktion</b> är en funktion av en funktion, till exempel $y = (3x + 1)^5$ eller $y = e^{x^2}$. Här finns en <b>inre funktion</b> ($3x + 1$ respektive $x^2$) och en <b>yttre funktion</b> (femte potensen respektive $e$ upphöjt till något). Sådana funktioner deriverar du med <b>kedjeregeln</b>.</p>
<h3>Kedjeregeln</h3>
$$\big(f(g(x))\big)' = f'(g(x)) \cdot g'(x)$$
<p>Med ord: derivera den yttre funktionen och låt det inre stå kvar orört, multiplicera sedan med <b>inre derivatan</b>. Med $u = g(x)$ kan regeln också skrivas</p>
$$\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}$$
<h3>Vanliga specialfall</h3>
<table><tr><th>$y$</th><th>$y'$</th></tr>
<tr><td>$(ax + b)^n$</td><td>$n(ax + b)^{n-1} \cdot a$</td></tr>
<tr><td>$e^{kx}$</td><td>$ke^{kx}$</td></tr>
<tr><td>$e^{g(x)}$</td><td>$e^{g(x)} \cdot g'(x)$</td></tr>
<tr><td>$\sqrt{g(x)}$</td><td>$\dfrac{g'(x)}{2\sqrt{g(x)}}$</td></tr></table>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Derivatan är en förändringshastighet. Om $u = 3x + 1$ ändras $u$ tre gånger så snabbt som $x$. Om $y = u^5$ ändras $y$ med hastigheten $5u^4$ i förhållande till $u$. Då ändras $y$ med hastigheten $5u^4 \cdot 3$ i förhållande till $x$: hastigheterna multipliceras, precis som när en kugghjulsväxel med utväxlingen $3$ driver en annan med utväxlingen $5u^4$. Därav $\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = (2x - 3)^4$. Beräkna $f'(1)$.</p><p>Yttre derivata: $4(2x - 3)^3$. Inre derivata: $2$.</p><p>$f'(x) = 4(2x - 3)^3 \cdot 2 = 8(2x - 3)^3$.</p><p>$f'(1) = 8 \cdot (2 - 3)^3 = 8 \cdot (-1)^3 = -8$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = 3e^{-2x^2}$. Då är $f'(1) = Ae^{-2}$. Bestäm $A$.</p><p>Inre funktion $-2x^2$ med derivatan $-4x$.</p><p>$f'(x) = 3e^{-2x^2} \cdot (-4x) = -12x\,e^{-2x^2}$.</p><p>$f'(1) = -12 \cdot 1 \cdot e^{-2} = -12e^{-2}$, så $A = -12$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$f(x) = \sqrt{x^2 + 9}$. Beräkna $f'(4)$.</p><p>Skriv som potens: $f(x) = (x^2 + 9)^{1/2}$.</p><p>$f'(x) = \frac12(x^2 + 9)^{-1/2} \cdot 2x = \dfrac{x}{\sqrt{x^2 + 9}}$.</p><p>$f'(4) = \dfrac{4}{\sqrt{16 + 9}} = \dfrac{4}{5}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma inre derivatan: $\big((3x + 1)^5\big)' = 15(3x + 1)^4$, inte $5(3x + 1)^4$.</li>
<li>Att derivera det inre uttrycket inuti parentesen också: det inre ska stå kvar orört i den yttre derivatan.</li>
<li>Att tro att $(e^{x^2})' = e^{x^2}$. Inre derivatan $2x$ måste med.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1);
                if (t === 0) {
                  var a = nz(-3, 3), b = nz(-3, 3), n = rnd(2, 4), x0 = rnd(-1, 1);
                  var inner = a * x0 + b, s = n * Math.pow(inner, n - 1) * a;
                  return { q: R`$f(x) = (${H.poly([a, b])})^{${n}}$. Beräkna $f'(${x0})$.`, svar: [{ v: s }], format: HELTAL, tips: 'Yttre derivata gånger inre derivata.', losning: steg([R`$f'(x) = ${n}(${H.poly([a, b])})^{${n - 1}} \cdot ${par(a)}$`, R`$f'(${x0}) = ${n} \cdot ${par(inner)}^{${n - 1}} \cdot ${par(a)} = ${s}$`]) };
                }
                var k = nz(-3, 3), c = nz(-4, 4);
                // f(x) = c e^{k x^2}, f'(x) = c e^{kx^2} 2kx, f'(1)= 2kc e^k -> fråga efter koefficient framför e^k
                return { q: R`$f(x) = ${c === 1 ? '' : c === -1 ? '-' : c}e^{${k === 1 ? '' : k === -1 ? '-' : k}x^2}$. Då är $f'(1) = A e^{${k}}$. Bestäm $A$.`, svar: [{ etikett: '$A =$', v: 2 * k * c }], format: HELTAL, tips: R`Inre funktionen är $${k === 1 ? '' : k === -1 ? '-' : k}x^2$ med derivatan $${2 * k}x$.`, losning: steg([R`$f'(x) = ${c === 1 ? '' : c === -1 ? '-' : c}e^{${k === 1 ? '' : k === -1 ? '-' : k}x^2} \cdot ${k < 0 ? '(' + 2 * k + 'x)' : 2 * k + 'x'}$`, R`$f'(1) = ${c} \cdot ${par(2 * k)} \cdot e^{${k}} = ${2 * k * c}e^{${k}}$`]) };
              }
            ]
          },
          {
            id: 'produkt-kvot', namn: 'Produkt- och kvotregeln', kort: 'Derivera produkter och kvoter.', sok: 'produktregeln kvotregeln',
            teori: R`<p>När en funktion är en <b>produkt</b> eller en <b>kvot</b> av två funktioner, till exempel $x^2e^x$ eller $\frac{x - 3}{x + 2}$, kan du inte derivera faktorerna var för sig och multiplicera. I stället använder du produktregeln och kvotregeln.</p>
<h3>Produktregeln</h3>
$$\big(f \cdot g\big)' = f' g + f g'$$
<p>Derivera den första faktorn och behåll den andra, plus behåll den första och derivera den andra.</p>
<h3>Kvotregeln</h3>
$$\left(\frac{f}{g}\right)' = \frac{f' g - f g'}{g^2}$$
<p>Ordningen i täljaren spelar roll eftersom det är ett minustecken. Nämnaren $g^2$ brukar man låta stå kvar outvecklad, alltså utan att kvadrera ut parentesen.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Tänk på $f \cdot g$ som arean av en rektangel med sidorna $f$ och $g$. När $x$ ökar en liten bit $h$ växer sidorna med ungefär $f'h$ och $g'h$. Arean växer då med två smala remsor, $f'h \cdot g$ och $f \cdot g'h$, plus en liten hörnruta $f'h \cdot g'h$. Dela ökningen med $h$:</p>$$\frac{\Delta(fg)}{h} \approx f'g + fg' + f'g'h \;\to\; f'g + fg' \quad \text{när } h \to 0$$<p>Hörnrutan försvinner eftersom den innehåller $h^2$. Kvotregeln kan härledas ur produktregeln genom att skriva $f = \frac{f}{g} \cdot g$ och lösa ut derivatan av $\frac{f}{g}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = x^2e^{3x}$. Då är $f'(1) = Ae^3$. Bestäm $A$.</p><p>Faktorerna är $x^2$ med derivatan $2x$, och $e^{3x}$ med derivatan $3e^{3x}$.</p><p>$f'(x) = 2x \cdot e^{3x} + x^2 \cdot 3e^{3x} = e^{3x}(3x^2 + 2x)$.</p><p>$f'(1) = e^3(3 + 2) = 5e^3$, så $A = 5$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = xe^{-2x}$. Beräkna $f'(1)$.</p><p>$f'(x) = 1 \cdot e^{-2x} + x \cdot (-2)e^{-2x} = e^{-2x}(1 - 2x)$.</p><p>$f'(1) = e^{-2}(1 - 2) = -e^{-2}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$f(x) = \dfrac{x - 3}{x + 2}$. Beräkna $f'(1)$ exakt.</p><p>Täljaren $x - 3$ och nämnaren $x + 2$ har båda derivatan $1$.</p>$$f'(x) = \frac{1 \cdot (x + 2) - (x - 3) \cdot 1}{(x + 2)^2} = \frac{x + 2 - x + 3}{(x + 2)^2} = \frac{5}{(x + 2)^2}$$<p>$f'(1) = \dfrac{5}{3^2} = \dfrac{5}{9}$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Att tro att $(f \cdot g)' = f' \cdot g'$. Det stämmer inte: $(x \cdot x)' = 2x$, men $1 \cdot 1 = 1$.</li>
<li>Att byta ordning i kvotregelns täljare. Det ger fel tecken på svaret.</li>
<li>Att glömma parentesen runt $(x - 3)$ när den multipliceras med minustecknet: $-(x - 3) = -x + 3$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1);
                if (t === 0) {
                  var n = rnd(1, 3), k = nz(-2, 3);
                  // f(x) = x^n e^{kx}; f'(1) = (n + k) e^k
                  var xn = n === 1 ? 'x' : 'x^{' + n + '}', xn1 = n === 1 ? '1 \\cdot ' : n === 2 ? '2x' : n + 'x^{' + (n - 1) + '}', ex = 'e^{' + ek(k) + 'x}';
                  return { q: R`$f(x) = ${xn}${ex}$. Då är $f'(1) = A e^{${k}}$. Bestäm $A$.`, svar: [{ etikett: '$A =$', v: n + k }], format: HELTAL, tips: R`Produktregeln med $f = ${xn}$ och $g = ${ex}$.`, losning: steg([R`$f'(x) = ${xn1}${ex} + ${xn} \cdot ${par(k)}${ex}$`, R`$f'(1) = ${n}e^{${k}} + ${par(k)}e^{${k}} = ${n + k === 0 ? '0' : (n + k === 1 ? '' : n + k === -1 ? '-' : n + k) + 'e^{' + k + '}'}$`]) };
                }
                var a = nz(-4, 4), b = nz(-4, 4), x0 = rnd(0, 3);
                // f(x) = (x + a)/(x + b), f'(x) = (b - a)/(x + b)^2
                while (a === b || x0 + b === 0) { a = nz(-4, 4); b = nz(-4, 4); }
                var s = (b - a) / Math.pow(x0 + b, 2);
                return { q: R`$f(x) = \dfrac{x ${a < 0 ? '-' : '+'} ${Math.abs(a)}}{x ${b < 0 ? '-' : '+'} ${Math.abs(b)}}$. Beräkna $f'(${x0})$ exakt.`, svar: [{ v: s }], format: 'Svara exakt, t.ex. −3/4.', tips: 'Kvotregeln. Täljarens och nämnarens derivator är båda 1.', losning: steg([R`$f'(x) = \frac{1 \cdot (x ${b < 0 ? '-' : '+'} ${Math.abs(b)}) - (x ${a < 0 ? '-' : '+'} ${Math.abs(a)}) \cdot 1}{(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2} = \frac{${b - a}}{(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2}$`, R`$f'(${x0}) = \frac{${b - a}}{${(x0 + b) * (x0 + b)}} = ${frac(b - a, (x0 + b) * (x0 + b))}$`]) };
              }
            ]
          },
          {
            id: 'ln-trig', namn: 'Derivatan av ln x, sin x och cos x', kort: 'Fler standardderivator.', sok: 'derivera ln sin cos logaritm',
            teori: R`<p>I Matematik 4 utökar du listan över standardderivator med den naturliga logaritmen och de trigonometriska funktionerna. Tillsammans med kedjeregeln, produktregeln och kvotregeln kan du sedan derivera de flesta funktioner du stöter på.</p>
<h3>Derivator</h3>
<table><tr><th>$f(x)$</th><th>$f'(x)$</th></tr>
<tr><td>$\ln x$</td><td>$\dfrac{1}{x}$</td></tr>
<tr><td>$\sin x$</td><td>$\cos x$</td></tr>
<tr><td>$\cos x$</td><td>$-\sin x$</td></tr>
<tr><td>$\tan x$</td><td>$\dfrac{1}{\cos^2 x}$</td></tr>
<tr><td>$\sin kx$</td><td>$k\cos kx$</td></tr>
<tr><td>$\cos kx$</td><td>$-k\sin kx$</td></tr></table>
<p>Här mäts $x$ i <b>radianer</b>. De två sista raderna följer av kedjeregeln med inre derivatan $k$. En konstant faktor följer med som vanligt: $(5\ln x)' = \frac{5}{x}$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p><b>Sinus:</b> titta på grafen till $y = \sin x$. I $x = 0$ lutar den uppåt med lutningen $1$, i $x = \frac{\pi}{2}$ är den vågrät (lutning $0$) och i $x = \pi$ lutar den nedåt med lutningen $-1$. Det är precis värdena $\cos 0 = 1$, $\cos\frac{\pi}{2} = 0$ och $\cos\pi = -1$. Att lutningen i origo blir exakt $1$ hänger på gränsvärdet</p>$$\lim_{h \to 0} \frac{\sin h}{h} = 1$$<p>som bara gäller när $h$ mäts i radianer (till exempel är $\frac{\sin 0{,}01}{0{,}01} \approx 0{,}99998$). Därför används radianer i analysen.</p><p><b>Logaritmen:</b> $y = \ln x$ betyder $x = e^y$. Deriverar man båda leden med avseende på $x$ med kedjeregeln får man $1 = e^y \cdot y'$, alltså $y' = \frac{1}{e^y} = \frac{1}{x}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>$f(x) = 3\ln x$. Beräkna $f'(4)$.</p><p>$f'(x) = 3 \cdot \frac{1}{x} = \frac{3}{x}$, så $f'(4) = \frac{3}{4}$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>$f(x) = \sin(-4x)$. Beräkna $f'(0)$.</p><p>Kedjeregeln med inre derivatan $-4$: $f'(x) = -4\cos(-4x)$.</p><p>$f'(0) = -4\cos 0 = -4 \cdot 1 = -4$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>$f(x) = \cos 2x$. Beräkna $f'\left(\frac{\pi}{4}\right)$ exakt.</p><p>$f'(x) = -2\sin 2x$.</p><p>$f'\left(\frac{\pi}{4}\right) = -2\sin\left(2 \cdot \frac{\pi}{4}\right) = -2\sin\frac{\pi}{2} = -2 \cdot 1 = -2$.</p></div>
<h3>Vanliga misstag</h3>
<ul><li>Teckenfel: $(\cos x)' = -\sin x$, men $(\sin x)' = +\cos x$.</li>
<li>Att glömma inre derivatan: $(\sin 3x)' = 3\cos 3x$, inte $\cos 3x$.</li>
<li>Att räkna i grader. $\sin\frac{\pi}{2}$ betyder sinus för $\frac{\pi}{2}$ radianer, som är $1$.</li>
<li>Att tro att $(\ln 5x)' = \frac{5}{x}$. Eftersom $\ln 5x = \ln 5 + \ln x$ är derivatan $\frac{1}{x}$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 2), k = nz(-5, 5), a, s, e, l;
                if (t === 0) { a = pick([1, 2, 4, 5]); e = R`${k === 1 ? '' : k === -1 ? '-' : k}\ln x`; s = k / a; l = [R`$f'(x) = \frac{${k}}{x}$`, R`$f'(${a}) = ${frac(k, a)}$`]; }
                else if (t === 1) { a = 0; e = R`\sin(${k === 1 ? '' : k === -1 ? '-' : k}x)`; s = k; l = [R`$f'(x) = ${ek(k)}\cos(${ek(k)}x)$`, R`$f'(0) = ${k} \cdot \cos 0 = ${k}$`]; }
                else { var kk = rnd(1, 3); k = kk; a = '\\frac{\\pi}{' + (2 * kk) + '}'; e = R`\cos(${kk === 1 ? '' : kk}x)`; s = -kk; l = [R`$f'(x) = -${kk === 1 ? '' : kk}\sin(${kk === 1 ? '' : kk}x)$`, R`$f'\left(${a}\right) = -${kk === 1 ? '' : kk}\sin\frac{\pi}{2} = ${-kk}$`]; }
                return { q: R`$f(x) = ${e}$. Beräkna $f'\left(${a}\right)$ exakt.`, svar: [{ v: s }], format: 'Svara exakt.', tips: 'Använd tabellen och kedjeregeln.', losning: steg(l) };
              }
            ]
          }
        ]
      },
      {
        id: 'integraler', namn: 'Integraler', beskr: 'Trigonometriska integraler och rotationsvolymer.',
        moment: [
          {
            id: 'trig-integraler', namn: 'Integraler med sin och cos', kort: 'Primitiva funktioner till trigonometriska funktioner.', sok: 'integral sin cos primitiv',
            teori: R`<p>Att integrera är att derivera baklänges. Eftersom du vet hur sinus och cosinus deriveras kan du också hitta deras primitiva funktioner, och därmed beräkna integraler och areor under sinus- och cosinuskurvor.</p>
<h3>Primitiva funktioner</h3>
<table><tr><th>$f(x)$</th><th>$F(x)$</th></tr>
<tr><td>$\sin x$</td><td>$-\cos x + C$</td></tr>
<tr><td>$\cos x$</td><td>$\sin x + C$</td></tr>
<tr><td>$\sin kx$</td><td>$-\dfrac{\cos kx}{k} + C$</td></tr>
<tr><td>$\cos kx$</td><td>$\dfrac{\sin kx}{k} + C$</td></tr></table>
<p>En konstant faktor följer med: $\int 4\cos 3x\,dx = \frac{4\sin 3x}{3} + C$. Integrationsgränserna anges i <b>radianer</b>.</p>
<h3>Bestämd integral</h3>
$$\int_a^b f(x)\,dx = \Big[F(x)\Big]_a^b = F(b) - F(a)$$
<p>Bra värden att kunna: $\sin 0 = 0$, $\sin\frac{\pi}{2} = 1$, $\sin\pi = 0$, $\cos 0 = 1$, $\cos\frac{\pi}{2} = 0$ och $\cos\pi = -1$.</p>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Kontrollera genom att derivera. $\left(-\frac{\cos kx}{k}\right)' = -\frac{1}{k} \cdot (-k\sin kx) = \sin kx$. Kedjeregeln ger en faktor $k$ när man deriverar, så när man integrerar måste man i stället <b>dela</b> med $k$ för att den faktorn ska ta ut sig. Minustecknet framför $\cos$ behövs eftersom $(\cos x)' = -\sin x$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Beräkna $\displaystyle\int_0^{\pi} \sin x\,dx$.</p>$$\int_0^{\pi} \sin x\,dx = \Big[-\cos x\Big]_0^{\pi} = -\cos\pi - (-\cos 0) = -(-1) + 1 = 2$$<p>Arean under en hel "båge" av sinuskurvan är alltså $2$.</p></div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Beräkna $\displaystyle\int_0^{\pi/6} 4\cos 3x\,dx$ exakt.</p>$$\int_0^{\pi/6} 4\cos 3x\,dx = \left[\frac{4\sin 3x}{3}\right]_0^{\pi/6} = \frac43\left(\sin\frac{\pi}{2} - \sin 0\right) = \frac43(1 - 0) = \frac43$$</div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Beräkna $\displaystyle\int_0^{\pi/2} 3\sin 2x\,dx$ exakt.</p>$$\begin{aligned}\int_0^{\pi/2} 3\sin 2x\,dx &= \left[-\frac{3\cos 2x}{2}\right]_0^{\pi/2} = -\frac32\left(\cos\pi - \cos 0\right) \\ &= -\frac32(-1 - 1) = -\frac32 \cdot (-2) = 3\end{aligned}$$</div>
<h3>Vanliga misstag</h3>
<ul><li>Fel tecken: en primitiv funktion till $\sin x$ är $-\cos x$, inte $\cos x$.</li>
<li>Att multiplicera med $k$ i stället för att dela: $\int \cos 3x\,dx = \frac{\sin 3x}{3} + C$.</li>
<li>Att tappa minustecknet vid insättning av den undre gränsen. Sätt parentes: $F(b) - F(a)$.</li>
<li>Att ha räknaren i grader.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1), k = rnd(1, 4), c = rnd(1, 5);
                if (t === 0) return { q: R`Beräkna $\displaystyle\int_0^{${k === 1 ? '\\pi' : '\\pi/' + k}} ${c === 1 ? '' : c}\sin(${k === 1 ? '' : k}x)\,dx$ exakt.`, svar: [{ v: 2 * c / k }], format: 'Svara exakt, t.ex. 3/2.', tips: R`En primitiv funktion till $\sin(kx)$ är $-\frac{\cos(kx)}{k}$.`, losning: steg([R`Primitiv funktion: $-${pf(c, k, 'cos')}$`, R`Insättning: $-${frac(c, k)}\left(\cos \pi - \cos 0\right) = -${frac(c, k)}(-1 - 1) = ${frac(2 * c, k)}$`]) };
                return { q: R`Beräkna $\displaystyle\int_0^{\pi/${2 * k}} ${c === 1 ? '' : c}\cos(${k === 1 ? '' : k}x)\,dx$ exakt.`, svar: [{ v: c / k }], format: 'Svara exakt, t.ex. 3/2.', tips: R`En primitiv funktion till $\cos(kx)$ är $\frac{\sin(kx)}{k}$.`, losning: steg([R`Primitiv funktion: $${pf(c, k, 'sin')}$`, R`Insättning: $${frac(c, k)}\left(\sin\frac{\pi}{2} - \sin 0\right) = ${frac(c, k)}$`]) };
              }
            ]
          },
          {
            id: 'rotationsvolym', namn: 'Rotationsvolymer', kort: 'Volymen när en kurva roterar.', sok: 'rotationsvolym skivmetoden rotationskropp volym integral',
            teori: R`<p>Om området under en kurva roterar ett helt varv kring $x$-axeln bildas en <b>rotationskropp</b>, till exempel en kon, en skål eller en vas. Dess volym kan beräknas med en integral.</p>
<h3>Skivmetoden</h3>
<p>När området under $y = f(x)$ mellan $x = a$ och $x = b$ roterar kring $x$-axeln blir volymen</p>
$$V = \pi \int_a^b \big(f(x)\big)^2\,dx$$
<div class="pl-lab" data-lab="rotation"></div>
<h3>Arbetsgång</h3>
<ol><li>Kvadrera funktionen och förenkla, till exempel $(\sqrt{x})^2 = x$ och $(2x)^2 = 4x^2$.</li>
<li>Bestäm en primitiv funktion.</li>
<li>Sätt in gränserna och multiplicera med $\pi$.</li></ol>
<div class="pl-why"><span class="lbl">Varför gäller det?</span><p>Skär kroppen i tunna skivor vinkelrätt mot $x$-axeln. Varje skiva är nästan en cylinder (ett mynt) med radien $f(x)$ och tjockleken $\Delta x$. Dess volym är basarean gånger höjden:</p>$$\Delta V \approx \pi\big(f(x)\big)^2 \cdot \Delta x$$<p>Hela volymen är summan av alla skivor. När skivorna görs oändligt tunna blir summan en integral, $V = \int_a^b \pi f(x)^2\,dx$. Det är samma idé som när arean under en kurva fås som en summa av smala rektanglar.</p></div>
<div class="pl-example"><span class="lbl">Exempel 1</span><p>Området under $y = \sqrt{x}$, $0 \le x \le 4$, roterar kring $x$-axeln.</p>$$\begin{aligned} V &= \pi\int_0^4 (\sqrt{x})^2\,dx && \text{kvadrera funktionen}\\ V &= \pi\int_0^4 x\,dx && \text{hitta en primitiv funktion}\\ V &= \pi\left[\frac{x^2}{2}\right]_0^4 && \text{sätt in gränserna}\\ V &= 8\pi \end{aligned}$$</div>
<div class="pl-example"><span class="lbl">Exempel 2</span><p>Området under $y = 2x$, $0 \le x \le 3$, roterar kring $x$-axeln.</p>$$V = \pi\int_0^3 (2x)^2\,dx = \pi\int_0^3 4x^2\,dx = \pi\left[\frac{4x^3}{3}\right]_0^3 = \pi \cdot \frac{4 \cdot 27}{3} = 36\pi$$<p>Kontroll: kroppen är en kon med radien $2 \cdot 3 = 6$ och höjden $3$. Konformeln ger $\frac{\pi r^2 h}{3} = \frac{\pi \cdot 36 \cdot 3}{3} = 36\pi$. Stämmer.</p></div>
<div class="pl-example"><span class="lbl">Exempel 3</span><p>Området under $y = x^2$, $0 \le x \le 2$, roterar kring $x$-axeln.</p>$$V = \pi\int_0^2 (x^2)^2\,dx = \pi\int_0^2 x^4\,dx = \pi\left[\frac{x^5}{5}\right]_0^2 = \frac{32\pi}{5} \approx 20{,}1$$</div>
<h3>Vanliga misstag</h3>
<ul><li>Att glömma att kvadrera funktionen: det är $f(x)^2$ som ska integreras, inte $f(x)$.</li>
<li>Att kvadrera fel: $(2x)^2 = 4x^2$, inte $2x^2$.</li>
<li>Att glömma faktorn $\pi$.</li></ul>`,
            uppg: [
              function () {
                var t = rnd(0, 1), b, k, coef, e, l;
                if (t === 0) { b = 2 * rnd(1, 4); coef = b * b / 2; e = R`y = \sqrt{x}`; l = [R`$V = \pi\int_0^{${b}} (\sqrt{x})^2\,dx = \pi\int_0^{${b}} x\,dx$`, R`$= \pi\left[\frac{x^2}{2}\right]_0^{${b}} = \pi \cdot \frac{${b * b}}{2} = ${coef}\pi$`]; }
                else { k = rnd(1, 3); b = 3 * rnd(1, 2); coef = k * k * b * b * b / 3; e = R`y = ${k === 1 ? '' : k}x`; l = [R`$V = \pi\int_0^{${b}} (${k === 1 ? '' : k}x)^2\,dx = \pi\int_0^{${b}} ${k * k === 1 ? '' : k * k}x^2\,dx$`, R`$= \pi\left[\frac{${k * k === 1 ? '' : k * k}x^3}{3}\right]_0^{${b}} = \pi \cdot \frac{${k * k * b * b * b}}{3} = ${coef}\pi$`]; }
                return { q: R`Området under kurvan $${e}$ mellan $x = 0$ och $x = ${b}$ roterar kring $x$-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, svar: [{ etikett: '$c =$', v: coef, efter: R`$\cdot\,\pi$` }], format: 'Svara exakt.', tips: R`$V = \pi\int_a^b f(x)^2\,dx$`, losning: steg(l) };
              }
            ]
          }
        ]
      }
    ]
  });
})();
