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
            teori: R`<p>Ett rationellt uttryck är ett bråk med polynom i täljare och nämnare. För att förkorta måste du <b>faktorisera</b> först. Du får bara stryka gemensamma <b>faktorer</b>, aldrig termer.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\frac{x^2 - 9}{2x + 6} = \frac{(x + 3)(x - 3)}{2(x + 3)} = \frac{x - 3}{2}, \quad x \ne -3$$</div>`,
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
            teori: R`<p>Absolutbeloppet $|a|$ är avståndet från $a$ till $0$ på tallinjen: $|5| = 5$ och $|-5| = 5$.</p>
<p>$|x - a|$ är avståndet mellan $x$ och $a$. Ekvationen $|x - 2| = 5$ betyder "$x$ ligger $5$ steg från $2$", alltså $x = 7$ eller $x = -3$.</p>`,
            uppg: [
              function () {
                var a = nz(-6, 6), b = rnd(1, 8);
                return { q: R`Lös ekvationen $|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| = ${b}$.`, svar: [{ etikett: '$x_1 =$', v: a + b }, { etikett: '$x_2 =$', v: a - b }], oordnad: true, format: 'Fyll i båda lösningarna.', tips: R`Vilka tal ligger $${b}$ steg från $${a}$?`, losning: steg([R`$x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = ${b}$ eller $x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = -${b}$`, R`$x = ${a + b}$ eller $x = ${a - b}$`]) };
              }
            ]
          },
          {
            id: 'gransvarden', namn: 'Gränsvärden', kort: 'Vad närmar sig uttrycket?', sok: 'gränsvärde lim',
            teori: R`<p>$\displaystyle\lim_{x \to a} f(x)$ är det värde som $f(x)$ närmar sig när $x$ närmar sig $a$.</p>
<p>Om insättning ger $\frac{0}{0}$, försök faktorisera och förkorta först.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\lim_{x \to 3} \frac{x^2 - 9}{x - 3} = \lim_{x \to 3} \frac{(x+3)(x-3)}{x - 3} = \lim_{x \to 3} (x + 3) = 6$$</div>
<p>När $x \to \infty$ går till exempel $\frac{1}{x} \to 0$.</p>`,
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
            teori: R`<p><b>Ändringskvoten</b> mellan $x = a$ och $x = b$ är sekantens lutning, alltså medelförändringen:</p>
$$\frac{\Delta y}{\Delta x} = \frac{f(b) - f(a)}{b - a}$$
<p><b>Derivatan</b> $f'(a)$ är lutningen på tangenten i punkten där $x = a$:</p>
$$f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$$`,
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
            teori: R`<table style="border-collapse:collapse"><tbody>
<tr><td style="padding:4px 18px 4px 0">$f(x)$</td><td>$f'(x)$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$k$ (konstant)</td><td>$0$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$kx$</td><td>$k$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$x^n$</td><td>$nx^{n-1}$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\dfrac{1}{x} = x^{-1}$</td><td>$-\dfrac{1}{x^2}$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\sqrt{x} = x^{1/2}$</td><td>$\dfrac{1}{2\sqrt{x}}$</td></tr>
</tbody></table>
<p>En summa deriveras term för term, och en konstant faktor följer med: $(5x^3)' = 15x^2$.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$f(x) = 2x^3 - 4x^2 + 7x - 1 \Rightarrow f'(x) = 6x^2 - 8x + 7$</p></div>`,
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
            teori: R`<p>Talet $e \approx 2{,}718$ är valt så att $f(x) = e^x$ är sin egen derivata.</p>
<ul><li>$f(x) = e^x \Rightarrow f'(x) = e^x$</li><li>$f(x) = e^{kx} \Rightarrow f'(x) = ke^{kx}$</li><li>$f(x) = a^x \Rightarrow f'(x) = a^x \ln a$</li></ul>
<p>Den <b>naturliga logaritmen</b> $\ln x$ är logaritmen med basen $e$: $e^y = x \iff y = \ln x$.</p>`,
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
            teori: R`<p>Tangenten till $y = f(x)$ i punkten där $x = a$ har lutningen $k = f'(a)$ och går genom $(a, f(a))$.</p>
<ol><li>Räkna ut $f(a)$ och $f'(a)$.</li><li>Sätt in i $y = kx + m$ och lös ut $m$.</li></ol>
<div class="pl-example"><span class="lbl">Exempel</span><p>$f(x) = x^2$ i $x = 3$: $f(3) = 9$, $f'(3) = 6$. Insättning i $y = kx + m$: $9 = 6\cdot 3 + m$ ger $m = -9$. Tangenten är $y = 6x - 9$.</p></div>`,
            uppg: [
              function () {
                var cs = [nz(-3, 3), rnd(-5, 5), rnd(-6, 6)], a = nz(-3, 3), fa = evalPoly(cs, a), k = evalPoly(derivPoly(cs), a), m = fa - k * a;
                return { q: R`Bestäm tangentens ekvation till $f(x) = ${H.poly(cs)}$ i punkten där $x = ${a}$. Skriv den som $y = kx + m$.`, svar: [{ etikett: '$k =$', v: k }, { etikett: '$m =$', v: m }], format: 'Fyll i k och m.', tips: 'k = f′(a). Tangenten går genom (a, f(a)).', losning: steg([R`$f'(x) = ${H.poly(derivPoly(cs))}$, så $k = f'(${a}) = ${k}$`, R`$f(${a}) = ${fa}$, så tangenten går genom $(${a}, ${fa})$`, R`$${fa} = ${k} \cdot ${par(a)} + m \Rightarrow m = ${m}$`, R`Tangent: $y = ${H.poly([k, m])}$`]) };
              }
            ]
          },
          {
            id: 'extrempunkter', namn: 'Extrempunkter och teckentabell', kort: 'Där derivatan är noll.', sok: 'extrempunkt maximipunkt minimipunkt terrasspunkt teckentabell andraderivata',
            teori: R`<p>I en <b>stationär punkt</b> är tangenten vågrät, alltså $f'(x) = 0$. Extrempunkterna (maximi- och minimipunkter) hittar du bland dem. Undersök vilken sorts punkt det är:</p>
<ul><li>Med <b>teckentabell</b>: $f'$ byter från $+$ till $-$ ger maximipunkt, från $-$ till $+$ minimipunkt. Inget teckenbyte ger terrasspunkt, som inte är en extrempunkt.</li>
<li>Med <b>andraderivatan</b>: $f''(a) < 0$ ger maximipunkt, $f''(a) > 0$ minimipunkt.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$f(x) = x^3 - 3x$: $f'(x) = 3x^2 - 3 = 0$ ger $x = \pm 1$. $f''(x) = 6x$, så $x = -1$ är en maximipunkt och $x = 1$ en minimipunkt.</p></div>`,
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
            teori: R`<p>$F$ är en <b>primitiv funktion</b> till $f$ om $F'(x) = f(x)$. Glöm inte konstanten $C$.</p>
<table style="border-collapse:collapse"><tbody>
<tr><td style="padding:4px 18px 4px 0">$f(x)$</td><td>$F(x)$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$k$</td><td>$kx + C$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$x^n$ ($n \ne -1$)</td><td>$\dfrac{x^{n+1}}{n+1} + C$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$e^{kx}$</td><td>$\dfrac{e^{kx}}{k} + C$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\dfrac{1}{x}$</td><td>$\ln|x| + C$</td></tr>
</tbody></table>`,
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
            teori: R`$$\int_a^b f(x)\,dx = \Big[F(x)\Big]_a^b = F(b) - F(a)$$
<p>Om $f(x) \ge 0$ på intervallet är integralen lika med arean mellan kurvan och $x$-axeln.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\int_0^2 3x^2\,dx = \Big[x^3\Big]_0^2 = 8 - 0 = 8$$</div>`,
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
            teori: R`<p>I enhetscirkeln (radie $1$) motsvarar vinkeln $v$ punkten $(\cos v, \sin v)$. Därför kan sinus och cosinus användas för alla vinklar, även trubbiga.</p>
<table style="border-collapse:collapse"><tbody>
<tr><td style="padding:4px 16px 4px 0">$v$</td><td style="padding:4px 16px">$30^\circ$</td><td style="padding:4px 16px">$45^\circ$</td><td style="padding:4px 16px">$60^\circ$</td></tr>
<tr><td style="padding:4px 16px 4px 0">$\sin v$</td><td style="padding:4px 16px">$\frac12$</td><td style="padding:4px 16px">$\frac{1}{\sqrt2}$</td><td style="padding:4px 16px">$\frac{\sqrt3}{2}$</td></tr>
<tr><td style="padding:4px 16px 4px 0">$\cos v$</td><td style="padding:4px 16px">$\frac{\sqrt3}{2}$</td><td style="padding:4px 16px">$\frac{1}{\sqrt2}$</td><td style="padding:4px 16px">$\frac12$</td></tr>
<tr><td style="padding:4px 16px 4px 0">$\tan v$</td><td style="padding:4px 16px">$\frac{1}{\sqrt3}$</td><td style="padding:4px 16px">$1$</td><td style="padding:4px 16px">$\sqrt3$</td></tr>
</tbody></table>
<p>Symmetrier: $\sin(180^\circ - v) = \sin v$ och $\cos(180^\circ - v) = -\cos v$.</p>`,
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
            teori: R`<p>I en triangel med sidorna $a, b, c$ och motstående vinklar $A, B, C$ gäller:</p>
<ul><li><b>Areasatsen:</b> $T = \dfrac{ab \sin C}{2}$</li>
<li><b>Sinussatsen:</b> $\dfrac{\sin A}{a} = \dfrac{\sin B}{b} = \dfrac{\sin C}{c}$</li>
<li><b>Cosinussatsen:</b> $c^2 = a^2 + b^2 - 2ab\cos C$</li></ul>
<p>Använd cosinussatsen när du känner två sidor och vinkeln mellan dem, eller alla tre sidor.</p>`,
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
