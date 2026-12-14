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
            teori: R`<p>Negativa tal är tal som är mindre än noll. På tallinjen ligger de till vänster om noll: $-3$ är mindre än $-1$.</p>
<ul><li><b>Addera ett negativt tal</b> är samma sak som att subtrahera: $5 + (-2) = 5 - 2 = 3$.</li>
<li><b>Subtrahera ett negativt tal</b> är samma sak som att addera: $5 - (-2) = 5 + 2 = 7$.</li>
<li><b>Multiplikation och division:</b> lika tecken ger plus, olika tecken ger minus. $(-4)\cdot(-3) = 12$ och $(-12)/3 = -4$.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$-6 - (-9) = -6 + 9 = 3$</p></div>`,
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
            teori: R`<p>När ett uttryck har flera räknesätt räknar man i en bestämd ordning:</p>
<ul><li>1. Parenteser</li><li>2. Potenser</li><li>3. Multiplikation och division (från vänster)</li><li>4. Addition och subtraktion (från vänster)</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$4 + 3 \cdot 5 = 4 + 15 = 19$, men $(4 + 3)\cdot 5 = 7 \cdot 5 = 35$.</p></div>`,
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
            teori: R`<p>Ett bråk $\frac{a}{b}$ består av <b>täljaren</b> $a$ och <b>nämnaren</b> $b$. Man kan förlänga eller förkorta ett bråk genom att multiplicera eller dividera täljare och nämnare med samma tal: $\frac{2}{3} = \frac{8}{12}$.</p>
<p>För att <b>addera eller subtrahera</b> bråk måste de ha samma nämnare. Förläng till en gemensam nämnare och addera sedan täljarna.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\frac{1}{4} + \frac{2}{3} = \frac{3}{12} + \frac{8}{12} = \frac{11}{12}$$</div>`,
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
            teori: R`<p>I decimaltalet $3{,}47$ står $4$ för fyra tiondelar och $7$ för sju hundradelar.</p>
<ul><li><b>Gånger 10, 100, 1000:</b> decimalkommat flyttas 1, 2 eller 3 steg åt höger. $0{,}35 \cdot 100 = 35$.</li>
<li><b>Delat med 10, 100, 1000:</b> decimalkommat flyttas åt vänster. $42 / 1000 = 0{,}042$.</li>
<li><b>Avrundning:</b> titta på siffran efter den du ska avrunda till. Är den 5 eller större avrundar du uppåt, annars nedåt. $2{,}46 \approx 2{,}5$ (en decimal).</li></ul>`,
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
            teori: R`<p><b>Procent</b> betyder hundradelar: $1\,\% = \frac{1}{100} = 0{,}01$.</p>
<ul><li>Decimaltal till procent: gånger 100. $0{,}35 = 35\,\%$.</li>
<li>Procent till decimaltal: delat med 100. $8\,\% = 0{,}08$.</li>
<li>Bråk till procent: skriv om till hundradelar, eller dela täljaren med nämnaren. $\frac{3}{4} = \frac{75}{100} = 75\,\%$.</li></ul>`,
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
            teori: R`<p>För att räkna ut en viss procent av ett tal skriver du procenten som decimaltal och multiplicerar.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$15\,\%$ av $240$ kr: $0{,}15 \cdot 240 = 36$ kr.</p></div>
<div class="pl-box"><b>Huvudräkning</b>$10\,\%$ är en tiondel. $10\,\%$ av $240$ är $24$, så $5\,\%$ är $12$ och $15\,\%$ är $24 + 12 = 36$.</div>`,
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
            teori: R`<p>För att ta reda på hur många procent en del är av det hela räknar du ut <b>andelen</b>:</p>
$$\text{andelen} = \frac{\text{delen}}{\text{det hela}}$$
<p>Skriv sedan andelen i procent.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$9$ av $25$ elever har hund. $\frac{9}{25} = 0{,}36 = 36\,\%$.</p></div>`,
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
            teori: R`<p>En <b>variabel</b> är en bokstav som står för ett tal. I uttrycket $3x + 5$ betyder $3x$ att $3$ multipliceras med $x$.</p>
<p>För att beräkna värdet av ett uttryck sätter du in talet i stället för bokstaven. Sätt gärna negativa tal inom parentes.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Värdet av $3x + 5$ när $x = 4$: $3 \cdot 4 + 5 = 17$.</p></div>`,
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
            teori: R`<p>Termer av samma sort kan slås ihop. $x$-termer läggs ihop med $x$-termer och tal med tal.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$4x + 7 - x + 2 = (4 - 1)x + (7 + 2) = 3x + 9$$</div>
<div class="pl-box"><b>Tänk på</b>$x$ betyder $1x$, och tecknet framför en term hör till termen.</div>`,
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
            teori: R`<p>En ekvation är som en våg i balans. Gör du samma sak på båda sidor är den fortfarande i balans. Målet är att få $x$ ensamt.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\begin{aligned} 3x + 4 &= 19 && \text{dra bort 4 på båda sidor}\\ 3x &= 15 && \text{dela med 3}\\ x &= 5 \end{aligned}$$</div>
<p><b>Kontrollera</b> genom att sätta in svaret: $3\cdot 5 + 4 = 19$. Det stämmer!</p>`,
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
            teori: R`<ul><li>Vinkelsumman i en <b>triangel</b> är $180^\circ$.</li>
<li>Vinkelsumman i en <b>fyrhörning</b> är $360^\circ$.</li>
<li><b>Sidovinklar</b> ligger bredvid varandra på en rät linje och är tillsammans $180^\circ$.</li>
<li><b>Vertikalvinklar</b> ligger mitt emot varandra där två linjer korsas och är lika stora.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>En triangel har vinklarna $50^\circ$ och $65^\circ$. Den tredje vinkeln är $180^\circ - 50^\circ - 65^\circ = 65^\circ$.</p></div>`,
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
            teori: R`<p><b>Omkretsen</b> är sträckan runt figuren. <b>Arean</b> är hur stor yta figuren täcker och mäts i t.ex. $\text{cm}^2$.</p>
<ul><li>Rektangel: $A = b \cdot h$</li><li>Parallellogram: $A = b \cdot h$ (höjden mäts vinkelrätt mot basen)</li><li>Triangel: $A = \dfrac{b \cdot h}{2}$</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>En triangel med basen $8$ cm och höjden $5$ cm har arean $\frac{8\cdot5}{2} = 20\ \text{cm}^2$.</p></div>`,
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
            teori: R`<p>$1\ \text{km} = 1000\ \text{m}$, $1\ \text{m} = 10\ \text{dm} = 100\ \text{cm} = 1000\ \text{mm}$.</p>
<p>Går du till en <b>mindre</b> enhet blir talet <b>större</b> (multiplicera). Går du till en större enhet blir talet mindre (dividera).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$3{,}5\ \text{m} = 3{,}5 \cdot 100\ \text{cm} = 350\ \text{cm}$</p></div>`,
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
            teori: R`<ul><li><b>Medelvärde:</b> summan av alla värden delat med antalet värden.</li>
<li><b>Median:</b> det mittersta värdet när värdena står i storleksordning. Är antalet jämnt tar man medelvärdet av de två mittersta.</li>
<li><b>Typvärde:</b> det värde som förekommer flest gånger.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>Värdena $2, 3, 3, 6, 11$: medelvärdet är $\frac{25}{5} = 5$, medianen är $3$ och typvärdet är $3$.</p></div>`,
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
            teori: R`<p>Om alla utfall är lika sannolika gäller</p>
$$P(\text{händelse}) = \frac{\text{antal gynnsamma utfall}}{\text{antal möjliga utfall}}$$
<p>En sannolikhet ligger alltid mellan $0$ (omöjligt) och $1$ (säkert).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>Sannolikheten att slå minst en femma med en vanlig tärning: utfallen 5 och 6 är gynnsamma, så $P = \frac{2}{6} = \frac{1}{3}$.</p></div>`,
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
