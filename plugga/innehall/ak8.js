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
            teori: R`<p>En potens är ett kortare sätt att skriva upprepad multiplikation: $2^4 = 2\cdot2\cdot2\cdot2 = 16$. Talet $2$ är <b>basen</b> och $4$ är <b>exponenten</b>.</p>
<ul><li>$a^m \cdot a^n = a^{m+n}$</li><li>$\dfrac{a^m}{a^n} = a^{m-n}$</li><li>$(a^m)^n = a^{m\cdot n}$</li><li>$a^0 = 1$</li></ul>
<div class="pl-box"><b>Se upp</b>$(-3)^2 = 9$ men $-3^2 = -9$, eftersom potensen räknas före minustecknet.</div>`,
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
            teori: R`<p>Ett tal i <b>grundpotensform</b> skrivs $a \cdot 10^n$ där $1 \le a < 10$.</p>
<ul><li>$45\,000 = 4{,}5 \cdot 10^4$ (kommat flyttas 4 steg åt vänster)</li><li>$0{,}0032 = 3{,}2 \cdot 10^{-3}$ (kommat flyttas 3 steg åt höger)</li></ul>`,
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
            teori: R`<p>Kvadratroten ur ett tal $a$, skrivet $\sqrt{a}$, är det positiva tal som multiplicerat med sig självt blir $a$. $\sqrt{49} = 7$ eftersom $7 \cdot 7 = 49$.</p>
<p>Lär dig kvadraterna $1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144$ utantill, så går rötterna snabbt.</p>`,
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
            teori: R`<p>När något ökar eller minskar med en viss procent kan du räkna ut det nya värdet direkt med en <b>förändringsfaktor</b>.</p>
<ul><li>Ökning med $p\,\%$: faktor $1 + \frac{p}{100}$. En ökning med $12\,\%$ ger faktorn $1{,}12$.</li>
<li>Minskning med $p\,\%$: faktor $1 - \frac{p}{100}$. En minskning med $30\,\%$ ger faktorn $0{,}70$.</li></ul>
$$\text{nytt värde} = \text{förändringsfaktor} \cdot \text{gammalt värde}$$
<div class="pl-example"><span class="lbl">Exempel</span><p>En tröja för $400$ kr sänks med $25\,\%$: $0{,}75 \cdot 400 = 300$ kr.</p></div>`,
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
            teori: R`<p>När en andel som redan anges i procent förändras kan man beskriva förändringen på två sätt:</p>
<ul><li><b>Procentenheter</b>: skillnaden mellan procentsatserna. Från $20\,\%$ till $25\,\%$ är en ökning med $5$ procentenheter.</li>
<li><b>Procent</b>: förändringen jämfört med startvärdet. $\frac{5}{20} = 0{,}25$, alltså en ökning med $25\,\%$.</li></ul>`,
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
            teori: R`<p>När ett tal står framför en parentes multipliceras det med <b>varje</b> term i parentesen:</p>
$$3(x + 4) = 3x + 12 \qquad -2(x - 5) = -2x + 10$$
<p>Ett minustecken framför en parentes byter tecken på alla termer inuti: $-(x - 3) = -x + 3$.</p>`,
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
            teori: R`<p>Om $x$ finns på båda sidor flyttar du först alla $x$-termer till ena sidan och alla tal till den andra.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\begin{aligned} 5x - 3 &= 2x + 9 && \text{dra bort } 2x\\ 3x - 3 &= 9 && \text{addera 3}\\ 3x &= 12 && \text{dela med 3}\\ x &= 4 \end{aligned}$$</div>`,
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
            teori: R`<p>För en cirkel med radien $r$ och diametern $d = 2r$ gäller:</p>
$$O = \pi d = 2\pi r \qquad A = \pi r^2$$
<p>$\pi \approx 3{,}14$. Använd gärna $\pi$-knappen på räknaren.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Radien $5$ cm ger arean $\pi \cdot 5^2 = 25\pi \approx 78{,}5\ \text{cm}^2$.</p></div>`,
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
            teori: R`<p>För ett <b>rätblock</b>, ett <b>prisma</b> och en <b>cylinder</b> gäller samma idé:</p>
$$V = \text{basytans area} \cdot \text{höjden}$$
<ul><li>Rätblock: $V = l \cdot b \cdot h$</li><li>Cylinder: $V = \pi r^2 h$</li></ul>
<p>$1\ \text{dm}^3 = 1$ liter och $1\ \text{cm}^3 = 1$ milliliter.</p>`,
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
            teori: R`<p>När du byter <b>areaenhet</b> blir faktorn i kvadrat: $1\ \text{m} = 10\ \text{dm}$, så $1\ \text{m}^2 = 10 \cdot 10 = 100\ \text{dm}^2$.</p>
<p>För <b>volym</b> blir faktorn i kubik: $1\ \text{m}^3 = 1000\ \text{dm}^3 = 1000$ liter.</p>`,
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
            teori: R`<p>Om du ska välja en sak av varje sort multiplicerar du antalet val: har du $3$ tröjor och $4$ byxor kan du klä dig på $3 \cdot 4 = 12$ sätt.</p>
<p>Ska du ställa $n$ saker i ordning finns $n \cdot (n-1) \cdots 2 \cdot 1$ sätt. Tre personer kan ställa sig i kö på $3\cdot2\cdot1 = 6$ sätt.</p>`,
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
            teori: R`<p>Om två händelser inte påverkar varandra multiplicerar du sannolikheterna:</p>
$$P(A \text{ och } B) = P(A) \cdot P(B)$$
<div class="pl-example"><span class="lbl">Exempel</span><p>Sannolikheten att få krona två gånger med ett mynt: $\frac12 \cdot \frac12 = \frac14$.</p></div>
<p>Ett <b>träddiagram</b> hjälper dig att se alla möjliga vägar.</p>`,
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
