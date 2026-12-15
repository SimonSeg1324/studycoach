/* Nivåindelade uppgifter för Åk 9: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Varje moment har minst fyra olika uppgiftstyper per nivå, inte bara nya siffror i samma mall.
 * Tips är en lista: första ledtråden pekar ut vägen, nästa går längre men avslöjar aldrig svaret.
 * Laddas efter ak9.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.';
  function sg(x) { return x < 0 ? '-' : '+'; }
  // en uppgift med ett numeriskt svar
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(los) };
  }
  // flerval; ordnad = true behåller alternativens ordning
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function lst(a) { return a.join(',\\ '); }

  /* ===== Funktioner och värdetabeller ===== */
  Plugga.nivaer('ak9/funktioner/funktionsvarden', {
    E: [
      function () { var a = nz(-5, 6), b = nz(-8, 8), x = rnd(-3, 6), s = a * x + b;
        return N(R`$f(x) = ${H.poly([a, b])}$. Beräkna $f(${num(x)})$.`, s, [R`Byt ut varje $x$ mot $${par(x)}$.`], [R`$f(${num(x)}) = ${num(a)} \cdot ${par(x)} ${sg(b)} ${Math.abs(b)} = ${num(s)}$`]); },
      function () { var a = nz(-4, 5), b = nz(-5, 5), y = [1, 2, 3].map(function (x) { return a * x + b; });
        return N(R`Tabellen visar en rät linje.$$\begin{array}{c|ccc} x & 1 & 2 & 3 \\ \hline y & ${y[0]} & ${y[1]} & ${y[2]} \end{array}$$Vilket $y$ hör till $x = 4$?`, a * 4 + b,
          ['Se hur mycket $y$ ändras när $x$ ökar med 1.', 'Samma ändring gäller varje steg.'], [R`$y$ ändras med $${num(y[1] - y[0])}$ för varje steg i $x$.`, R`$x = 4$: $${num(y[2])} ${sg(a)} ${Math.abs(a)} = ${num(a * 4 + b)}$`]); },
      function () { var a = nz(-3, 4), x = -rnd(2, 5), s = a * x * x;
        return N(R`$f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2$. Beräkna $f(${x})$.`, s, [R`Kvadrera först: $(${x})^2$. Ett negativt tal i kvadrat blir positivt.`], [R`$(${x})^2 = ${x * x}$`, R`$f(${x}) = ${num(a)} \cdot ${x * x} = ${num(s)}$`]); },
      function () { var a = nz(-4, 5), b = nz(-6, 6), p = rnd(-3, 4), yes = Math.random() < 0.5, q = a * p + b + (yes ? 0 : nz(-3, 3));
        return M(R`Ligger punkten $(${num(p)},\ ${num(q)})$ på grafen till $y = ${H.poly([a, b])}$?`, JN, yes ? 0 : 1, ['Sätt in $x$-värdet i funktionen och jämför med $y$-värdet.'],
          [R`$x = ${num(p)}$ ger $y = ${num(a)} \cdot ${par(p)} ${sg(b)} ${Math.abs(b)} = ${num(a * p + b)}$`, yes ? R`Det stämmer med $${num(q)}$, så punkten ligger på linjen.` : R`Det är inte $${num(q)}$, så punkten ligger inte på linjen.`], true); }
    ],
    C: [
      function () { var a = nz(-5, 6), b = nz(-9, 9), x = rnd(-5, 6), y = a * x + b;
        return N(R`$f(x) = ${H.poly([a, b])}$. För vilket $x$ är $f(x) = ${num(y)}$?`, x, [R`Skriv $${H.poly([a, b])} = ${num(y)}$ och lös ut $x$.`, R`Flytta över $${num(b)}$ först, dela sedan med $${num(a)}$.`],
          [R`$${H.poly([a, b])} = ${num(y)}$`, R`$${num(a)}x = ${num(y - b)}$`, R`$x = ${num(x)}$`]); },
      function () { var b = rnd(30, 60), a = rnd(10, 20), d = rnd(3, 15), P = b + a * d;
        return N(R`En taxiresa kostar $${b}$ kr i startavgift plus $${a}$ kr per kilometer. Resan kostade $${P}$ kr. Hur många kilometer åkte du?`, d, [R`Kostnaden är $${b} + ${a} \cdot \text{antal km}$.`, 'Sätt kostnaden lika med det du betalade och lös ut antalet kilometer.'],
          [R`$${b} + ${a}x = ${P}$`, R`$${a}x = ${P - b}$`, R`$x = ${d}$ km`], { efter: 'km' }); },
      function () { var a = nz(-4, 5), b = nz(-6, 6), x1 = rnd(-2, 2), x2 = x1 + rnd(1, 3), x3 = x2 + rnd(1, 4), y1 = a * x1 + b, y2 = a * x2 + b;
        return N(R`En linjär funktion har $f(${num(x1)}) = ${num(y1)}$ och $f(${num(x2)}) = ${num(y2)}$. Bestäm $f(${num(x3)})$.`, a * x3 + b, ['Räkna ut hur mycket $f(x)$ ändras när $x$ ökar med 1.', 'Fortsätt från ett av värdena, steg för steg.'],
          [R`$k = \frac{${num(y2)} - ${par(y1)}}{${num(x2)} - ${par(x1)}} = ${num(a)}$`, R`$f(${num(x3)}) = ${num(y2)} + ${num(a)} \cdot ${num(x3 - x2)} = ${num(a * x3 + b)}$`]); },
      function () { var a = nz(-4, 5), c = nz(-4, 5), b = nz(-6, 6), x = rnd(-4, 5); while (c === a) c = nz(-4, 5);
        var d = (a - c) * x + b;
        return N(R`$f(x) = ${H.poly([a, b])}$ och $g(x) = ${H.poly([c, d])}$. För vilket $x$ är $f(x) = g(x)$?`, x, ['Sätt uttrycken lika med varandra.', R`Samla $x$-termerna på ena sidan och talen på den andra.`],
          [R`$${H.poly([a, b])} = ${H.poly([c, d])}$`, R`$${num(a - c)}x = ${num(d - b)}$`, R`$x = ${num(x)}$`]); }
    ],
    A: [
      function () { var a = nz(-6, 6), h = rnd(2, 7);
        return N(R`För funktionen $f(x) = ${H.poly([a, rnd(-5, 5) || 1])}$ ökar $x$ med $${h}$. Hur mycket ändras $f(x)$? Svara med ett negativt tal om $f(x)$ minskar.`, a * h, [R`Jämför $f(x + ${h})$ med $f(x)$.`, 'Konstanttermen är lika i båda och tar ut varandra.'],
          [R`$f(x + ${h}) - f(x) = ${num(a)}(x + ${h}) + b - (${num(a)}x + b)$`, R`$= ${num(a)} \cdot ${h} = ${num(a * h)}$`], { format: 'Svara med ett heltal (minustecken om det minskar).' }); },
      function () { var a = nz(-4, 4), m = rnd(2, 5);
        return N(R`Funktionen är $f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2$. Om $x$ multipliceras med $${m}$, med vilken faktor multipliceras då $f(x)$?`, m * m, [R`Skriv $f(${m}x)$ och jämför med $f(x)$.`], [R`$f(${m}x) = ${num(a)}(${m}x)^2 = ${num(a)} \cdot ${m * m}x^2$`, R`Alltså är $f(${m}x) = ${m * m} \cdot f(x)$. Faktorn är $${m * m}$.`]); },
      function () { var a = nz(-3, 3), b = nz(-4, 4), x = rnd(-3, 3), s = a * x + b;
        return N(R`$f(x) = ${H.poly([a, b])}$. Beräkna $f(f(${num(x)}))$.`, a * s + b, ['Räkna ut det inre värdet $f(' + x + ')$ först.', 'Använd det som nytt $x$-värde.'],
          [R`$f(${num(x)}) = ${num(a)} \cdot ${par(x)} ${sg(b)} ${Math.abs(b)} = ${num(s)}$`, R`$f(${num(s)}) = ${num(a)} \cdot ${par(s)} ${sg(b)} ${Math.abs(b)} = ${num(a * s + b)}$`]); },
      function () { var k = nz(-5, 5), b = nz(-8, 8), x = nz(-4, 5), y = k * x + b;
        return N(R`Funktionen $f(x) = kx ${sg(b)} ${Math.abs(b)}$ har $f(${num(x)}) = ${num(y)}$. Bestäm $k$.`, k, [R`Sätt in $x = ${num(x)}$ och $f(x) = ${num(y)}$ i uttrycket.`, 'Du får en ekvation där bara $k$ är okänd.'],
          [R`$k \cdot ${par(x)} ${sg(b)} ${Math.abs(b)} = ${num(y)}$`, R`$${num(x)}k = ${num(y - b)}$`, R`$k = ${num(k)}$`], { etikett: '$k =$' }); }
    ]
  });

  /* ===== Räta linjens ekvation ===== */
  Plugga.nivaer('ak9/funktioner/rata-linjen', {
    E: [
      function () { var k = nz(-6, 6), m = nz(-9, 9);
        return N(R`Vad är lutningen $k$ för linjen $y = ${H.poly([k, m])}$?`, k, ['I $y = kx + m$ är $k$ talet framför $x$.'], [R`$k = ${num(k)}$`], { etikett: '$k =$' }); },
      function () { var k = nz(-4, 4), m = nz(-6, 6), x = rnd(-3, 5);
        return N(R`Linjen är $y = ${H.poly([k, m])}$. Vilket $y$ får du när $x = ${num(x)}$?`, k * x + m, [R`Byt ut $x$ mot $${par(x)}$.`], [R`$y = ${num(k)} \cdot ${par(x)} ${sg(m)} ${Math.abs(m)} = ${num(k * x + m)}$`], { etikett: '$y =$' }); },
      function () { var k = nz(-4, 4), m = nz(-6, 6), x1 = rnd(-3, 2), x2 = x1 + rnd(1, 4);
        return N(R`En linje går genom $(${x1},\ ${k * x1 + m})$ och $(${x2},\ ${k * x2 + m})$. Vilken lutning har den?`, k, ['Lutningen är $y$-ändringen delat med $x$-ändringen.'],
          [R`$k = \frac{${num(k * x2 + m)} - ${par(k * x1 + m)}}{${num(x2)} - ${par(x1)}} = ${num(k)}$`], { etikett: '$k =$' }); },
      function () { var neg = pick([-1, -2, -3, -4]), eqs = H.shuffle(H.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3).concat([neg])).map(function (k) { return { k: k, m: nz(-5, 5) }; });
        return M('Vilken av linjerna är avtagande, det vill säga går nedåt när $x$ ökar?', eqs.map(function (e) { return R`$y = ${H.poly([e.k, e.m])}$`; }),
          eqs.findIndex(function (e) { return e.k < 0; }), ['Titta på lutningen $k$. Vad betyder ett negativt $k$?'], [R`En linje är avtagande när $k < 0$. Här är det linjen med $k = ${neg}$.`], true); }
    ],
    C: [
      function () { var k = nz(-5, 5), m = nz(-8, 8), x1 = rnd(-3, 4), y1 = k * x1 + m;
        return N(R`En rät linje har lutningen $${num(k)}$ och går genom punkten $(${num(x1)},\ ${num(y1)})$. Bestäm $m$ i $y = kx + m$.`, m, [R`Sätt in $k$, $x$ och $y$ i $y = kx + m$.`, R`Lös ut $m$.`],
          [R`$${num(y1)} = ${num(k)} \cdot ${par(x1)} + m$`, R`$m = ${num(y1)} - ${par(k * x1)} = ${num(m)}$`], { etikett: '$m =$' }); },
      function () { var k = rnd(5, 15), m = rnd(10, 50), t1 = 2, t2 = rnd(4, 8);
        return N(R`Ett badkar fylls med vatten i jämn takt. Efter $${t1}$ minuter finns det $${k * t1 + m}$ liter och efter $${t2}$ minuter $${k * t2 + m}$ liter. Hur många liter fanns det i badkaret från början?`, m,
          ['Räkna först ut hur många liter som kommer per minut.', 'Backa sedan tillbaka till tiden 0.'], [R`Per minut: $\frac{${k * t2 + m} - ${k * t1 + m}}{${t2} - ${t1}} = ${k}$ liter`, R`Från början: $${k * t1 + m} - ${t1} \cdot ${k} = ${m}$ liter`], { efter: 'liter' }); },
      function () { var k = nz(-4, 4), x0 = nz(-6, 6), m = -k * x0;
        return N(R`Var skär linjen $y = ${H.poly([k, m])}$ $x$-axeln? Ange $x$-koordinaten.`, x0, [R`På $x$-axeln är $y = 0$.`, R`Lös ekvationen $${H.poly([k, m])} = 0$.`], [R`$${H.poly([k, m])} = 0$`, R`$${H.term(k, 'x', true)} = ${num(-m)}$`, R`$x = ${num(x0)}$`], { etikett: '$x =$' }); },
      function () { var k = nz(-4, 4), m = nz(-6, 6), x1 = rnd(-3, 4), y1 = nz(-8, 8), m2 = y1 - k * x1;
        return N(R`Linje A har ekvationen $y = ${H.poly([k, m])}$. Linje B är parallell med A och går genom $(${num(x1)},\ ${num(y1)})$. Vilket $m$-värde har linje B?`, m2, ['Parallella linjer har samma lutning.', R`Sätt in punkten i $y = kx + m$.`],
          [R`Samma lutning: $k = ${num(k)}$`, R`$${num(y1)} = ${num(k)} \cdot ${par(x1)} + m$ ger $m = ${num(m2)}$`], { etikett: '$m =$' }); }
    ],
    A: [
      function () { var x = nz(-4, 5), k1 = nz(-3, 3), k2 = nz(-3, 3), m1 = nz(-5, 5); while (k2 === k1) k2 = nz(-3, 3);
        var m2 = m1 + (k1 - k2) * x, y = k1 * x + m1;
        return { q: R`Linjerna $y = ${H.poly([k1, m1])}$ och $y = ${H.poly([k2, m2])}$ skär varandra. Bestäm skärningspunkten.`, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Fyll i x och y.',
          tips: ['I skärningspunkten har linjerna samma $y$-värde.', 'Sätt högerleden lika och lös ut $x$. Räkna sedan ut $y$.'],
          losning: steg([R`$${H.poly([k1, m1])} = ${H.poly([k2, m2])}$`, R`$${num(k1 - k2)}x = ${num(m2 - m1)}$, så $x = ${num(x)}$`, R`$y = ${num(k1)} \cdot ${par(x)} ${sg(m1)} ${Math.abs(m1)} = ${num(y)}$`]) }; },
      function () { var x0 = nz(-6, 6), k = nz(-4, 4), m = -k * x0, area = Math.abs(m * x0) / 2;
        return N(R`Linjen $y = ${H.poly([k, m])}$ och de båda koordinataxlarna bildar en triangel. Hur stor är triangelns area?`, area, ['Räkna ut var linjen skär $y$-axeln och $x$-axeln.', 'Skärningspunkterna och origo är triangelns hörn, med rät vinkel i origo.'],
          [R`Skär $y$-axeln: $y = ${num(m)}$. Skär $x$-axeln: $x = ${num(x0)}$.`, R`Area $= \frac{${Math.abs(m)} \cdot ${Math.abs(x0)}}{2} = ${num(area)}$`], { format: TAL }); },
      function () { var k = nz(-3, 3), m = nz(-4, 4), x1 = rnd(-3, 1), x2 = x1 + rnd(2, 4), x3 = rnd(-4, 6), yes = Math.random() < 0.5, y3 = k * x3 + m + (yes ? 0 : nz(-3, 3));
        return M(R`En linje går genom $(${num(x1)},\ ${num(k * x1 + m)})$ och $(${num(x2)},\ ${num(k * x2 + m)})$. Ligger även punkten $(${num(x3)},\ ${num(y3)})$ på linjen?`, JN, yes ? 0 : 1, ['Ta först reda på linjens ekvation.', 'Sätt sedan in punktens $x$-värde och jämför.'],
          [R`$k = ${num(k)}$ och $m = ${num(m)}$, alltså $y = ${H.poly([k, m])}$`, R`För $x = ${num(x3)}$ ger linjen $y = ${num(k * x3 + m)}$`, yes ? 'Det är samma $y$-värde, så punkten ligger på linjen.' : R`Punktens $y$-värde är $${num(y3)}$, så den ligger inte på linjen.`], true); },
      function () { var k = nz(-3, 3), m = nz(-4, 4), x0 = rnd(-4, 5), c = rnd(2, 4);
        return N(R`Linjen $y = ${H.poly([k, m])}$ ändras så att $k$ ökar med $${c}$, medan $m$ är oförändrat. Hur mycket ändras $y$-värdet vid $x = ${num(x0)}$?`, c * x0, [R`Jämför $y$ före och efter ändringen vid samma $x$.`, 'Bara termen med $k$ ändras.'],
          [R`Före: $y = ${H.poly([k, m])}$. Efter: $y = ${H.poly([k + c, m])}$.`, R`Ändringen är $${c}x = ${c} \cdot ${par(x0)} = ${num(c * x0)}$`], { format: 'Svara med ett heltal (minustecken om det minskar).' }); }
    ]
  });

  /* ===== Mönster och talföljder ===== */
  Plugga.nivaer('ak9/algebra/monster', {
    E: [
      function () { var d = rnd(2, 8), c = rnd(-3, 8), s = [1, 2, 3, 4].map(function (n) { return d * n + c; });
        return N(R`Fortsätt mönstret: $${lst(s)},\ \dots$ Vilket tal kommer härnäst?`, d * 5 + c, ['Hur mycket ökar talen mellan varje steg?'], [R`Skillnaden är $${d}$ varje gång.`, R`$${s[3]} + ${d} = ${d * 5 + c}$`]); },
      function () { var d = rnd(2, 9), c = rnd(-2, 7), s = [1, 2, 3, 4].map(function (n) { return d * n + c; });
        return N(R`Talföljden är $${lst(s)},\ \dots$ Hur mycket ökar den med i varje steg?`, d, ['Subtrahera ett tal med det som står före.'], [R`$${s[1]} - ${s[0]} = ${d}$`]); },
      function () { var d = rnd(2, 6), c = rnd(1, 5), n = rnd(5, 12);
        return N(R`Figur $n$ byggs av $${d}n + ${c}$ tändstickor. Hur många tändstickor har figur $${n}$?`, d * n + c, [R`Byt ut $n$ mot $${n}$.`], [R`$${d} \cdot ${n} + ${c} = ${d * n + c}$`]); },
      function () { var d = rnd(2, 7), c = rnd(-2, 6), s = [1, 2, 3, 4].map(function (n) { return d * n + c; });
        return N(R`Talföljden börjar $${lst(s)},\ \dots$ Vilket tal står på plats $6$?`, d * 6 + c, ['Du kan fortsätta räkna steg för steg.', R`Lägg till skillnaden två gånger efter plats 4.`], [R`Skillnaden är $${d}$.`, R`Plats 5: $${s[3] + d}$, plats 6: $${d * 6 + c}$`]); }
    ],
    C: [
      function () { var d = rnd(2, 7), c = rnd(-2, 6), n = rnd(6, 20), s = [1, 2, 3].map(function (i) { return d * i + c; });
        return N(R`Figur 1 har $${s[0]}$ stickor, figur 2 har $${s[1]}$ och figur 3 har $${s[2]}$. Antalet ökar lika mycket varje gång. Vilket figurnummer har $${d * n + c}$ stickor?`, n,
          ['Ta först reda på hur många stickor som läggs till per figur.', R`Skriv en formel $${d}n + c$ och sätt den lika med antalet stickor.`], [R`Ökning: $${d}$ per figur, så formeln är $${d}n ${sg(c)} ${Math.abs(c)}$.`, R`$${d}n ${sg(c)} ${Math.abs(c)} = ${d * n + c}$`, R`$n = ${n}$`], { etikett: 'Figur' }); },
      function () { var d = rnd(2, 8), a1 = rnd(-4, 12), t5 = a1 + 4 * d;
        return N(R`I en talföljd ökar talen med $${d}$ i varje steg. Tal nummer $5$ är $${t5}$. Vilket är det första talet?`, a1, ['Gå bakåt fyra steg från tal nummer 5.'], [R`Fyra steg bakåt: $4 \cdot ${d} = ${4 * d}$`, R`$${t5} - ${4 * d} = ${a1}$`]); },
      function () { var c = rnd(100, 400), d = rnd(20, 60), n = rnd(4, 15), S = c + d * n;
        return N(R`Du har $${c}$ kr och sparar $${d}$ kr varje vecka. Efter hur många veckor har du $${S}$ kr?`, n, [R`Skriv hur mycket du har efter $n$ veckor.`, 'Sätt det lika med målet och lös ut antalet veckor.'], [R`$${c} + ${d}n = ${S}$`, R`$${d}n = ${S - c}$`, R`$n = ${n}$ veckor`], { efter: 'veckor' }); },
      function () { var d = rnd(4, 9), c = rnd(1, 6), n = rnd(3, 12), v = d * n + c;
        var opts = [v, v + 1, v + 2, v + 3].map(function (x) { return String(x); });
        return M(R`Talföljden har formeln $a_n = ${d}n + ${c}$. Vilket av talen finns i talföljden?`, opts, 0, ['Ett tal finns i talföljden om det går att få fram med ett heltal $n$.', R`Lös $${d}n + ${c} = \text{talet}$ för varje alternativ.`], [R`$${d}n + ${c} = ${v}$ ger $n = ${n}$, ett heltal.`, 'För de andra talen blir $n$ inte ett heltal.']); }
    ],
    A: [
      function () { var d = rnd(2, 7), c = rnd(2, 6), s; while (c === d) c = rnd(2, 6); s = [1, 2, 3].map(function (n) { return d * n + c; });
        var right = R`$a_n = ${d}n + ${c}$`, opts = [right, R`$a_n = ${c}n + ${d}$`, R`$a_n = ${d + c}n$`, R`$a_n = ${d}n - ${c}$`];
        return M(R`Talföljden börjar $${lst(s)},\ \dots$ Vilken formel beskriver den för plats $n$?`, opts, 0, ['Ta reda på skillnaden mellan termerna. Den står framför $n$.', 'Kontrollera sedan din formel med $n = 1$.'],
          [R`Skillnaden är $${d}$, så formeln börjar med $${d}n$.`, R`För $n = 1$ ska värdet vara $${s[0]}$, så $${d} \cdot 1 + c = ${s[0]}$ ger $c = ${c}$.`, R`$a_n = ${d}n + ${c}$`]); },
      function () { var d = rnd(2, 6), e = rnd(-2, 4), c = d * e, T = d * 3 + c + d * 5 + c, n = (T - c) / d;
        return N(R`I talföljden $a_n = ${H.poly([d, c], 'n')}$ är $a_3 + a_5$ lika med $a_n$ för något $n$. Bestäm $n$.`, n, [R`Räkna först ut $a_3$ och $a_5$ och addera dem.`, R`Lös sedan $a_n = $ summan.`],
          [R`$a_3 = ${d * 3 + c}$ och $a_5 = ${d * 5 + c}$, summan är $${T}$`, R`$${H.poly([d, c], 'n')} = ${T}$ ger $n = ${n}$`]); },
      function () { var d = pick([2, 4, 6]), c = nz(-5, 5), ratt = c % 2 === 0 ? 0 : 1;
        return M(R`Talföljden har formeln $a_n = ${d}n ${c < 0 ? '-' : '+'} ${Math.abs(c)}$. Vad gäller för talen i talföljden?`, ['Alla tal är jämna', 'Alla tal är udda', 'Det beror på $n$'], ratt,
          [R`$${d}n$ är alltid ett jämnt tal. Vad händer när du adderar $${num(c)}$?`], [R`$${d}n$ är jämnt för alla heltal $n$.`, c % 2 === 0 ? R`Ett jämnt tal plus $${num(c)}$ (jämnt) blir jämnt.` : R`Ett jämnt tal plus $${num(c)}$ (udda) blir udda.`], true); },
      function () { var d = nz(-5, 6), a1 = rnd(-6, 10), p = rnd(2, 4), q = p + rnd(2, 4), r = q + rnd(2, 5), tp = a1 + (p - 1) * d, tq = a1 + (q - 1) * d;
        return N(R`I en talföljd med lika stor ökning i varje steg är term $${p}$ lika med $${num(tp)}$ och term $${q}$ lika med $${num(tq)}$. Vilket värde har term $${r}$?`, a1 + (r - 1) * d, [R`Hur många steg är det mellan term $${p}$ och term $${q}$, och hur mycket ändras värdet?`, 'Dela värdeändringen med antalet steg.'],
          [R`Steg: $${q} - ${p} = ${q - p}$. Ändring: $${num(tq)} - ${par(tp)} = ${num(tq - tp)}$`, R`Ökning per steg: $${num(d)}$`, R`Term $${r}$: $${num(tq)} + ${r - q} \cdot ${par(d)} = ${num(a1 + (r - 1) * d)}$`]); }
    ]
  });

  /* ===== Ekvationssystem ===== */
  Plugga.nivaer('ak9/algebra/ekvationssystem', {
    E: [
      function () { var x = rnd(2, 9), y = rnd(1, x - 1);
        return { q: R`Lös systemet $\begin{cases} x + y = ${x + y} \\ x - y = ${x - y} \end{cases}$`, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Fyll i x och y.', tips: ['Addera ekvationerna så försvinner $y$.', 'Sätt in $x$ i en av ekvationerna för att få $y$.'],
          losning: steg([R`Addera: $2x = ${2 * x}$, så $x = ${x}$`, R`$${x} + y = ${x + y}$ ger $y = ${y}$`]) }; },
      function () { var x = rnd(-3, 5), y = rnd(-3, 5), a = rnd(1, 4), b = rnd(1, 4), c = a * x + b * y, d = rnd(1, 4), e = rnd(1, 4), yes = Math.random() < 0.5, f = d * x + e * y + (yes ? 0 : nz(-3, 3));
        return M(R`Är $x = ${num(x)}$ och $y = ${num(y)}$ en lösning till systemet $\begin{cases} ${a}x + ${b}y = ${num(c)} \\ ${d}x + ${e}y = ${num(f)} \end{cases}$?`, JN, yes ? 0 : 1, ['Sätt in värdena i båda ekvationerna.', 'Båda måste stämma för att det ska vara en lösning.'],
          [R`Första: $${a} \cdot ${par(x)} + ${b} \cdot ${par(y)} = ${num(c)}$ stämmer.`, R`Andra: $${d} \cdot ${par(x)} + ${e} \cdot ${par(y)} = ${num(d * x + e * y)}$`, yes ? 'Det är samma som högerledet, så det är en lösning.' : R`Högerledet är $${num(f)}$, så det är inte en lösning.`], true); },
      function () { var x = nz(-4, 6), y = rnd(-4, 6), b = nz(-3, 4), a = nz(-3, 4), c = a * x + b * y;
        return N(R`$\begin{cases} x = ${num(x)} \\ ${H.term(a, 'x', true)}${H.term(b, 'y')} = ${num(c)} \end{cases}$ Bestäm $y$.`, y, [R`Du vet redan $x$. Sätt in det i den andra ekvationen.`],
          [R`$${num(a)} \cdot ${par(x)} ${sg(b)} ${Math.abs(b)}y = ${num(c)}$`, R`$${num(a * x)} ${sg(b)} ${Math.abs(b)}y = ${num(c)}$`, R`$${num(b)}y = ${num(c - a * x)}$`, R`$y = ${num(y)}$`], { etikett: '$y =$' }); },
      function () { var big = rnd(6, 15), small = rnd(1, big - 2);
        return N(R`Summan av två tal är $${big + small}$ och differensen är $${big - small}$. Vilket är det större talet?`, big, ['Kalla talen $x$ och $y$ och skriv två ekvationer.', 'Addera ekvationerna.'], [R`$x + y = ${big + small}$ och $x - y = ${big - small}$`, R`Addera: $2x = ${2 * big}$, så $x = ${big}$`]); }
    ],
    C: [
      function () { var v = rnd(60, 120), b = rnd(30, 55), A = 2 * v + b, B = v + 2 * b;
        return N(R`Två vuxna och ett barn kostar $${A}$ kr på bio. En vuxen och två barn kostar $${B}$ kr. Vad kostar en vuxenbiljett?`, v, ['Kalla priserna $v$ och $b$ och skriv två ekvationer.', 'Multiplicera den andra ekvationen med 2 så försvinner $b$ när du subtraherar.'],
          [R`$2v + b = ${A}$ och $v + 2b = ${B}$`, R`Andra gånger 2: $2v + 4b = ${2 * B}$`, R`Subtrahera första: $3b = ${2 * B - A}$, så $b = ${b}$`, R`$v = \frac{${A} - ${b}}{2} = ${v}$ kr`], { efter: 'kr' }); },
      function () { var f = rnd(3, 12), t = rnd(3, 12), n = f + t, V = 5 * f + 10 * t;
        return N(R`Du har $${n}$ mynt som antingen är femkronor eller tiokronor. Tillsammans är de värda $${V}$ kr. Hur många tiokronor har du?`, t, [R`Kalla antalet femkronor $x$ och tiokronor $y$.`, R`Skriv ett system: $x + y = ${n}$ och $5x + 10y = ${V}$.`], [R`$x + y = ${n}$ ger $x = ${n} - y$`, R`$5(${n} - y) + 10y = ${V}$`, R`$5y = ${V - 5 * n}$, så $y = ${t}$`], { efter: 'st' }); },
      function () { var x = nz(-4, 5), y = nz(-4, 5), a = rnd(2, 4), b = rnd(2, 4), d = rnd(2, 4), e = rnd(2, 4); while (a * e === b * d) e = rnd(2, 5);
        return { q: R`Lös systemet $\begin{cases} ${a}x + ${b}y = ${num(a * x + b * y)} \\ ${d}x - ${e}y = ${num(d * x - e * y)} \end{cases}$`, svar: [{ etikett: '$x =$', v: x }, { etikett: '$y =$', v: y }], format: 'Fyll i x och y.', tips: ['Gör så att $y$-termerna (eller $x$-termerna) blir lika stora.', 'Multiplicera ekvationerna med lämpliga tal och addera eller subtrahera.'],
          losning: steg([R`Lösningen är $x = ${num(x)}$ och $y = ${num(y)}$.`, R`Kontroll: $${a} \cdot ${par(x)} + ${b} \cdot ${par(y)} = ${num(a * x + b * y)}$ och $${d} \cdot ${par(x)} - ${e} \cdot ${par(y)} = ${num(d * x - e * y)}$`]) }; },
      function () { var p = nz(-3, 4), q = nz(-3, 4), k = nz(-3, 4), c = 2 * p + k * q;
        return N(R`Systemet $\begin{cases} 2x + ky = ${num(c)} \\ x - y = ${num(p - q)} \end{cases}$ har lösningen $x = ${num(p)}$, $y = ${num(q)}$. Bestäm konstanten $k$.`, k, ['Sätt in lösningen i den första ekvationen.', 'Du får en ekvation där bara $k$ är okänd.'],
          [R`$2 \cdot ${par(p)} + k \cdot ${par(q)} = ${num(c)}$`, R`$${num(q)}k = ${num(c - 2 * p)}$`, R`$k = ${num(k)}$`], { etikett: '$k =$' }); }
    ],
    A: [
      function () { var k = nz(-3, 3), m = nz(-4, 4), t = rnd(0, 2), kk = k, n = m, res;
        var c2 = rnd(2, 3), second = null;
        if (t === 0) { n = m + nz(-3, 3); res = 0; } else if (t === 1) { res = 2; second = R`${c2}y = ${H.poly([c2 * k, c2 * m])}`; } else { while (kk === k) kk = k + nz(-2, 2); n = m + nz(-3, 3); res = 1; }
        return M(R`Hur många lösningar har systemet $\begin{cases} y = ${H.poly([k, m])} \\ ${second || 'y = ' + H.poly([kk, n])} \end{cases}$`, ['Ingen lösning', 'Exakt en lösning', 'Oändligt många lösningar'], res === 0 ? 0 : res === 1 ? 1 : 2,
          ['Jämför lutningarna och $m$-värdena.', 'Linjerna kan vara parallella, sammanfalla eller skära varandra.'],
          [res === 1 ? 'Lutningarna är olika, så linjerna skär varandra i exakt en punkt.' : res === 0 ? 'Lutningarna är lika men $m$-värdena olika: linjerna är parallella och skär aldrig.' : 'Både lutning och $m$ är lika: det är samma linje, så alla punkter är lösningar.'], true); },
      function () { var k = nz(-4, 4), m1 = nz(-5, 5), m2 = m1 + nz(-4, 4);
        return N(R`För vilket värde på $a$ saknar systemet $\begin{cases} y = ${H.poly([k, m1])} \\ y = ax ${sg(m2)} ${Math.abs(m2)} \end{cases}$ lösning?`, k, ['Ett system av två linjer saknar lösning när linjerna är parallella.', R`Parallella linjer har samma lutning, men olika $m$.`],
          [R`Linjerna måste ha samma lutning: $a = ${num(k)}$`, R`$m$-värdena är olika ($${num(m1)}$ och $${num(m2)}$), så linjerna sammanfaller inte.`], { etikett: '$a =$' }); },
      function () { var a = rnd(5, 15), p = rnd(3, 12), A = 3 * a + 2 * p, B = a + 4 * p;
        return N(R`Tre äpplen och två päron kostar $${A}$ kr. Ett äpple och fyra päron kostar $${B}$ kr. Vad kostar ett äpple och ett päron tillsammans?`, a + p, ['Räkna först ut priset på ett äpple och på ett päron.', 'Lägg ihop dem.'],
          [R`$3a + 2p = ${A}$ och $a + 4p = ${B}$`, R`Första minus tre gånger andra: $-10p = ${A - 3 * B}$, så $p = ${p}$`, R`$a = ${B} - 4 \cdot ${p} = ${a}$`, R`$a + p = ${a + p}$ kr`], { efter: 'kr' }); },
      function () { var x = nz(-4, 5), k1 = nz(-3, 3), k2 = nz(-3, 3), m1 = nz(-4, 4); while (k2 === k1) k2 = nz(-3, 3);
        var m2 = m1 + (k1 - k2) * x, area = Math.abs(m1 - m2) * Math.abs(x) / 2;
        return N(R`Linjerna $y = ${H.poly([k1, m1])}$ och $y = ${H.poly([k2, m2])}$ skär varandra. Tillsammans med $y$-axeln bildar de en triangel. Hur stor är dess area?`, area, ['Räkna ut skärningspunkten mellan linjerna.', R`Basen ligger längs $y$-axeln (mellan $m$-värdena), höjden är skärningspunktens avstånd till $y$-axeln.`],
          [R`Skärningspunktens $x$: $${num(x)}$`, R`Basen: $|${num(m1)} - ${par(m2)}| = ${Math.abs(m1 - m2)}$`, R`Area $= \frac{${Math.abs(m1 - m2)} \cdot ${Math.abs(x)}}{2} = ${num(area)}$`], { format: TAL }); }
    ]
  });

  /* ===== Pythagoras sats ===== */
  var TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function tri() { var t = pick(TRI), k = pick([1, 1, 2, 3]); return [t[0] * k, t[1] * k, t[2] * k]; }
  Plugga.nivaer('ak9/geometri/pythagoras', {
    E: [
      function () { var t = tri();
        return N(R`En rätvinklig triangel har kateterna $${t[0]}$ cm och $${t[1]}$ cm. Hur lång är hypotenusan?`, t[2], [R`$c^2 = a^2 + b^2$`], [R`$c^2 = ${t[0]}^2 + ${t[1]}^2 = ${t[0] * t[0] + t[1] * t[1]}$`, R`$c = ${t[2]}$ cm`], { efter: 'cm' }); },
      function () { var t = tri();
        return N(R`Hypotenusan i en rätvinklig triangel är $${t[2]}$ cm och ena kateten $${t[0]}$ cm. Hur lång är den andra kateten?`, t[1], [R`$a^2 + b^2 = c^2$, så $b^2 = c^2 - a^2$.`], [R`$b^2 = ${t[2] * t[2]} - ${t[0] * t[0]} = ${t[1] * t[1]}$`, R`$b = ${t[1]}$ cm`], { efter: 'cm' }); },
      function () { var t = tri(), yes = Math.random() < 0.5, c = yes ? t[2] : t[2] + pick([-1, 1]);
        return M(R`En triangel har sidorna $${t[0]}$, $${t[1]}$ och $${c}$ cm. Är den rätvinklig?`, JN, yes ? 0 : 1, ['Kontrollera om $a^2 + b^2 = c^2$ med den längsta sidan som $c$.'], [R`$${t[0]}^2 + ${t[1]}^2 = ${t[0] * t[0] + t[1] * t[1]}$ och $${c}^2 = ${c * c}$`, yes ? 'Talen är lika, så triangeln är rätvinklig.' : 'Talen är olika, så triangeln är inte rätvinklig.'], true); },
      function () { var t = tri();
        return N(R`En rektangel är $${t[0]}$ cm bred och $${t[1]}$ cm hög. Hur lång är diagonalen?`, t[2], ['Diagonalen delar rektangeln i två rätvinkliga trianglar.'], [R`Diagonalen är hypotenusa: $d^2 = ${t[0]}^2 + ${t[1]}^2 = ${t[0] * t[0] + t[1] * t[1]}$`, R`$d = ${t[2]}$ cm`], { efter: 'cm' }); }
    ],
    C: [
      function () { var t = tri();
        return N(R`En stege är $${t[2]}$ dm lång och står $${t[0]}$ dm från en vägg. Hur högt upp på väggen når stegen?`, t[1], ['Rita en rätvinklig triangel: marken, väggen och stegen.', 'Stegen är hypotenusa.'], [R`$h^2 = ${t[2]}^2 - ${t[0]}^2 = ${t[1] * t[1]}$`, R`$h = ${t[1]}$ dm`], { efter: 'dm' }); },
      function () { var t = tri(), x1 = rnd(-3, 3), y1 = rnd(-3, 3);
        return N(R`Punkterna $A(${num(x1)},\ ${num(y1)})$ och $B(${num(x1 + t[0])},\ ${num(y1 + t[1])})$ ligger i ett koordinatsystem. Hur långt är det mellan dem?`, t[2], ['Räkna ut avståndet i $x$-led och i $y$-led. Det är katetrarna i en rätvinklig triangel.'], [R`Avstånd i $x$-led: $${t[0]}$, i $y$-led: $${t[1]}$`, R`$d^2 = ${t[0]}^2 + ${t[1]}^2 = ${t[2] * t[2]}$`, R`$d = ${t[2]}$`]); },
      function () { var t = tri();
        return N(R`En likbent triangel har basen $${2 * t[0]}$ cm och benen $${t[2]}$ cm. Hur hög är triangeln?`, t[1], ['Höjden delar basen på mitten och bildar två rätvinkliga trianglar.'], [R`Halva basen: $${t[0]}$ cm`, R`$h^2 = ${t[2]}^2 - ${t[0]}^2 = ${t[1] * t[1]}$`, R`$h = ${t[1]}$ cm`], { efter: 'cm' }); },
      function () { var t = tri();
        return N(R`Diagonalen i en rektangel är $${t[2]}$ cm och ena sidan är $${t[0]}$ cm. Hur stor är rektangelns area?`, t[0] * t[1], ['Räkna först ut den andra sidan med Pythagoras sats.', 'Area är bas gånger höjd.'], [R`$b^2 = ${t[2]}^2 - ${t[0]}^2 = ${t[1] * t[1]}$, så $b = ${t[1]}$`, R`Area $= ${t[0]} \cdot ${t[1]} = ${t[0] * t[1]}$ cm$^2$`], { efter: R`$\text{cm}^2$` }); }
    ],
    A: [
      function () { var b = pick([[1, 2, 2], [2, 3, 6], [4, 4, 7], [2, 10, 11], [6, 6, 7]]), d = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
        return N(R`En låda är $${b[0]}$ dm bred, $${b[1]}$ dm djup och $${b[2]}$ dm hög. Hur lång är den längsta raka sträckan inne i lådan (rymddiagonalen)?`, d, ['Använd Pythagoras två gånger: först diagonalen i botten, sedan upp till motsatta hörnet.'],
          [R`Diagonal i botten: $s^2 = ${b[0]}^2 + ${b[1]}^2 = ${b[0] * b[0] + b[1] * b[1]}$`, R`Rymddiagonal: $d^2 = ${b[0] * b[0] + b[1] * b[1]} + ${b[2]}^2 = ${d * d}$`, R`$d = ${d}$ dm`], { efter: 'dm' }); },
      function () { var m = pick([2, 3, 5]);
        return N(R`Alla sidor i en rätvinklig triangel görs $${m}$ gånger så långa. Med vilken faktor ändras triangelns area?`, m * m, ['Arean är bas gånger höjd delat med 2. Båda längderna ändras.'], [R`Basen och höjden blir $${m}$ gånger större.`, R`Arean blir $${m} \cdot ${m} = ${m * m}$ gånger större.`]); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [12, 16, 20]]), d = t[1] - t[0];
        return N(R`En rätvinklig triangel har kateterna $x$ cm och $(x + ${d})$ cm. Hypotenusan är $${t[2]}$ cm. Bestäm $x$.`, t[0], [R`Ställ upp $x^2 + (x + ${d})^2 = ${t[2]}^2$.`, 'Du kan lösa den genom att pröva heltal för $x$ och se vilket som stämmer.'],
          [R`$x^2 + (x + ${d})^2 = ${t[2] * t[2]}$`, R`Pröva $x = ${t[0]}$: $${t[0]}^2 + ${t[1]}^2 = ${t[0] * t[0] + t[1] * t[1]}$. Det stämmer.`, R`$x = ${t[0]}$`], { etikett: '$x =$' }); },
      function () { var A = pick([8, 18, 32, 50, 72, 98]);
        return N(R`En kvadrat har arean $${A}$ cm$^2$. Diagonalen är $d$. Bestäm $d^2$.`, 2 * A, ['Sidan i kvadraten är $s$ och $s^2 = A$.', 'Diagonalen är hypotenusa i en triangel med kateterna $s$ och $s$.'], [R`$d^2 = s^2 + s^2 = 2s^2 = 2 \cdot ${A}$`, R`$d^2 = ${2 * A}$`], { etikett: '$d^2 =$' }); }
    ]
  });

  /* ===== Likformighet och skala ===== */
  Plugga.nivaer('ak9/geometri/likformighet', {
    E: [
      function () { var s = pick([2, 5, 10, 20]), cm = rnd(2, 9);
        return N(R`Skalan är $1:${s}$. En sträcka på ritningen är $${cm}$ cm. Hur lång är den i verkligheten, i cm?`, cm * s, ['Multiplicera med skalans andra tal.'], [R`$${cm} \cdot ${s} = ${cm * s}$ cm`], { efter: 'cm' }); },
      function () { var w = rnd(2, 6), h = rnd(3, 8), k = rnd(2, 5);
        return N(R`En rektangel som är $${w}$ cm bred och $${h}$ cm hög förstoras till $${w * k}$ cm bred och $${h * k}$ cm hög. Vilken är skalfaktorn?`, k, ['Skalfaktorn är ny längd delat med gammal längd.'], [R`$\frac{${w * k}}{${w}} = ${k}$`]); },
      function () { var k = rnd(2, 6), a = rnd(2, 9);
        return N(R`En figur förstoras med skalfaktorn $${k}$. En sida är $${a}$ cm i originalet. Hur lång blir den?`, a * k, ['Multiplicera längden med skalfaktorn.'], [R`$${a} \cdot ${k} = ${a * k}$ cm`], { efter: 'cm' }); },
      function () { var right = pick(['Två kvadrater', 'Två cirklar', 'Två liksidiga trianglar']);
        return M('Vilket par av figurer är alltid likformiga?', [right, 'Två rektanglar', 'Två romber', 'Två rätvinkliga trianglar'], 0, ['Likformiga figurer har samma form, men kan ha olika storlek. Alla vinklar och förhållanden mellan sidor måste stämma.'], ['Alla kvadrater, cirklar och liksidiga trianglar har samma form. Rektanglar kan vara smala eller breda, och romber och rätvinkliga trianglar kan ha olika vinklar.']); }
    ],
    C: [
      function () { var h = pick([1.5, 2]), s = rnd(2, 5), k = rnd(3, 9), T = h * k;
        return N(R`En person som är $${num(h)}$ m lång kastar skuggan $${s}$ m. Samtidigt kastar ett träd skuggan $${s * k}$ m. Hur högt är trädet?`, T, ['Solstrålarna gör att person och träd bildar likformiga trianglar.', 'Skuggan är $' + k + '$ gånger längre för trädet.'], [R`Skalfaktor: $\frac{${s * k}}{${s}} = ${k}$`, R`Trädets höjd: $${num(h)} \cdot ${k} = ${num(T)}$ m`], { efter: 'm', format: TAL }); },
      function () { var s = pick([100, 200, 500]), a = rnd(2, 6), b = rnd(2, 6), area = a * b * (s / 100) * (s / 100);
        return N(R`En ritning har skalan $1:${s}$. Ett rum är $${a}$ cm gånger $${b}$ cm på ritningen. Hur stor är rummets verkliga area i m$^2$?`, area, ['Räkna först ut de verkliga sidorna i meter.', R`$100$ cm är $1$ m.`], [R`Sidor: $${a * s / 100}$ m och $${b * s / 100}$ m`, R`Area: $${a * s / 100} \cdot ${b * s / 100} = ${area}$ m$^2$`], { efter: R`$\text{m}^2$` }); },
      function () { var x = pick([25000, 50000, 100000, 200000]), d = rnd(2, 8), D = d * x / 100000;
        return N(R`På en karta är avståndet mellan två orter $${d}$ cm. I verkligheten är det $${num(D)}$ km. Vilken skala har kartan? Svara med $x$ i $1:x$.`, x, [R`Gör om kilometer till centimeter: $1$ km är $100\,000$ cm.`, 'Dela verkligt avstånd med avståndet på kartan.'], [R`$${num(D)}$ km $= ${num(D * 100000)}$ cm`, R`$\frac{${num(D * 100000)}}{${d}} = ${x}$`, R`Skalan är $1:${x}$`], { etikett: '$x =$' }); },
      function () { var k = rnd(2, 4), a = rnd(3, 9), b = rnd(3, 9), c = rnd(4, 10), p = a + b + c;
        return N(R`Två trianglar är likformiga. Den lilla har omkretsen $${p}$ cm och en sida på $${a}$ cm. Den stora har omkretsen $${p * k}$ cm. Hur lång är motsvarande sida i den stora?`, a * k, ['Omkretsarna har samma förhållande som sidorna.'], [R`Skalfaktor: $\frac{${p * k}}{${p}} = ${k}$`, R`$${a} \cdot ${k} = ${a * k}$ cm`], { efter: 'cm' }); }
    ],
    A: [
      function () { var s = pick([2, 3, 4, 5, 10]);
        return N(R`En modell är byggd i skala $1:${s}$ (längder). Hur många gånger så stor är den verkliga föremålets volym jämfört med modellens?`, s * s * s, ['Volym har tre dimensioner: längd, bredd och höjd.', 'Varje längd är ' + s + ' gånger större.'], [R`Längd, bredd och höjd är alla $${s}$ gånger större.`, R`Volymen blir $${s}^3 = ${s * s * s}$ gånger större.`]); },
      function () { var k = rnd(2, 5), A1 = rnd(2, 9), l = rnd(2, 8);
        return N(R`Två likformiga figurer har areorna $${A1}$ cm$^2$ och $${A1 * k * k}$ cm$^2$. En sida i den lilla är $${l}$ cm. Hur lång är motsvarande sida i den stora?`, l * k, ['Areaskalan är skalfaktorn i kvadrat.', R`Ta kvadratroten av areaförhållandet för att få längdskalan.`], [R`Areaförhållande: $\frac{${A1 * k * k}}{${A1}} = ${k * k}$`, R`Längdskala: $\sqrt{${k * k}} = ${k}$`, R`$${l} \cdot ${k} = ${l * k}$ cm`], { efter: 'cm' }); },
      function () { var p = rnd(2, 5), q = rnd(2, 5), m = rnd(2, 4);
        return N(R`I triangeln $ABC$ dras en linje $DE$ parallell med $BC$, där $D$ ligger på $AB$ och $E$ på $AC$. $AD = ${p}$ cm, $DB = ${q}$ cm och $BC = ${m * (p + q)}$ cm. Hur lång är $DE$?`, m * p, ['Trianglarna $ADE$ och $ABC$ är likformiga.', R`Förhållandet mellan $AD$ och $AB$ är samma som mellan $DE$ och $BC$.`], [R`$AB = ${p} + ${q} = ${p + q}$`, R`$\frac{DE}{BC} = \frac{AD}{AB} = \frac{${p}}{${p + q}}$`, R`$DE = ${m * (p + q)} \cdot \frac{${p}}{${p + q}} = ${m * p}$ cm`], { efter: 'cm' }); },
      function () { var p = pick([10, 20, 30, 50]), f = (100 + p) / 100;
        return N(R`Alla sidor i en figur ökas med $${p}\,\%$. Med hur många procent ökar figurens area?`, H.round((f * f - 1) * 100, 6), ['Förändringsfaktorn för längderna är $' + num(f) + '$.', 'Arean ändras med kvadraten på den faktorn.'], [R`Längdfaktor: $${num(f)}$`, R`Areafaktor: $${num(f)}^2 = ${num(H.round(f * f, 4))}$`, R`Ökning: $${num(H.round((f * f - 1) * 100, 6))}\,\%$`], { efter: '%', format: 'Svara i procent, utan %-tecken.' }); }
    ]
  });

  /* ===== Ränta ===== */
  Plugga.nivaer('ak9/ekonomi/ranta', {
    E: [
      function () { var P = pick([1000, 2000, 5000, 10000]), r = pick([2, 3, 4, 5]);
        return N(R`Du sätter in $${P}$ kr på ett konto med $${r}\,\%$ årsränta. Hur mycket ränta får du efter ett år?`, P * r / 100, [R`Räkna ut $${r}\,\%$ av $${P}$.`], [R`$${num(r / 100)} \cdot ${P} = ${num(P * r / 100)}$ kr`], { efter: 'kr' }); },
      function () { var r = pick([2, 3, 4, 5, 6, 8]);
        return N(R`Räntan är $${r}\,\%$ per år. Vilken förändringsfaktor motsvarar det?`, 1 + r / 100, [R`$100\,\%$ är $1$. Lägg till räntan som decimaltal.`], [R`$1 + ${num(r / 100)} = ${num(1 + r / 100)}$`], { format: 'Svara med ett decimaltal, t.ex. 1,05.', etikett: 'Faktor' }); },
      function () { var P = pick([1000, 2000, 5000]), r = pick([2, 4, 5, 10]);
        return N(R`Du har $${P}$ kr på ett konto med $${r}\,\%$ ränta per år. Hur mycket har du på kontot efter ett år?`, P * (1 + r / 100), [R`Multiplicera med förändringsfaktorn $${num(1 + r / 100)}$.`], [R`$${P} \cdot ${num(1 + r / 100)} = ${num(P * (1 + r / 100))}$ kr`], { efter: 'kr' }); },
      function () { var P = pick([1000, 2000, 5000]), r = pick([2, 4, 5, 10]);
        return N(R`Du satte in $${P}$ kr och fick $${P * r / 100}$ kr i ränta på ett år. Hur många procent ränta var det?`, r, [R`Räntan delat med det du satte in ger räntan som tal. Gångra med 100.`], [R`$\frac{${P * r / 100}}{${P}} = ${num(r / 100)}$`, R`Det är $${r}\,\%$.`], { efter: '%', format: 'Svara i procent, utan %-tecken.' }); }
    ],
    C: [
      function () { var L = pick([10000, 20000, 50000]), r = pick([2, 3, 4, 5]), n = rnd(2, 3), s = Math.round(L * Math.pow(1 + r / 100, n) * 100) / 100;
        return N(R`Du lånar $${L}$ kr med $${r}\,\%$ ränta per år och betalar inget under $${n}$ år. Hur stor är skulden efter $${n}$ år? Avrunda till hela kronor.`, s, [R`Skulden multipliceras med $${num(1 + r / 100)}$ varje år.`, R`Gör det $${n}$ gånger.`], [R`$${L} \cdot ${num(1 + r / 100)}^{${n}} = ${num(H.round(s, 2))}$`, R`Avrundat: $${Math.round(s)}$ kr`], { efter: 'kr', tol: 1, format: 'Svara i hela kronor.' }); },
      function () { var P = pick([1000, 2000, 2500, 5000]), r = pick([2, 4, 5, 10]), S = P * (1 + r / 100);
        return N(R`Efter ett år med $${r}\,\%$ ränta finns det $${num(S)}$ kr på kontot. Hur mycket sattes in från början?`, P, ['Idag har du $S = P \\cdot \\text{faktor}$.', 'Dela det du har nu med förändringsfaktorn.'], [R`Faktor: $${num(1 + r / 100)}$`, R`$P = \frac{${num(S)}}{${num(1 + r / 100)}} = ${P}$ kr`], { efter: 'kr' }); },
      function () { var r = pick([2, 3, 4, 5, 6, 10]), S = (100 + r) * (100 + r);
        return N(R`Du satte in $10\,000$ kr och efter två år med samma ränta varje år hade du $${S}$ kr. Vilken årsränta var det?`, r, [R`Efter två år har summan multiplicerats med faktorn två gånger.`, R`Ta kvadratroten av $\frac{${S}}{10\,000}$.`], [R`$10\,000 \cdot f^2 = ${S}$ ger $f^2 = ${num(S / 10000)}$`, R`$f = \sqrt{${num(S / 10000)}} = ${num((100 + r) / 100)}$`, R`Räntan är $${r}\,\%$.`], { efter: '%', format: 'Svara i procent, utan %-tecken.' }); },
      function () { var r1 = pick([3, 4, 5]), r2 = pick([2, 6, 8]), n1 = pick([3, 4]), n2 = pick([2, 3]), A = 10000 * Math.pow(1 + r1 / 100, n1), B = 10000 * Math.pow(1 + r2 / 100, n2);
        return M(R`Bank A ger $${r1}\,\%$ ränta per år i $${n1}$ år. Bank B ger $${r2}\,\%$ per år i $${n2}$ år. Du sätter in $10\,000$ kr. Vilken bank ger mest pengar?`, ['Bank A', 'Bank B'], A > B ? 0 : 1, ['Räkna ut slutsumman i varje bank.'],
          [R`Bank A: $10\,000 \cdot ${num(1 + r1 / 100)}^{${n1}} \approx ${Math.round(A)}$ kr`, R`Bank B: $10\,000 \cdot ${num(1 + r2 / 100)}^{${n2}} \approx ${Math.round(B)}$ kr`, A > B ? 'Bank A ger mest.' : 'Bank B ger mest.'], true); }
    ],
    A: [
      function () { var r = pick([10, 20, 25, 50]), n = 0, v = 1; while (v < 2) { v *= 1 + r / 100; n++; }
        return N(R`Du sätter in en summa med $${r}\,\%$ ränta per år. Efter hur många hela år har summan minst fördubblats?`, n, ['Pröva dig fram: multiplicera med förändringsfaktorn år för år.', 'Stanna när du kommer upp i 2 gånger startsumman.'], [R`Faktor per år: $${num(1 + r / 100)}$`, R`Efter $${n - 1}$ år: $${num(H.round(Math.pow(1 + r / 100, n - 1), 3))}$ gånger summan, efter $${n}$ år: $${num(H.round(v, 3))}$ gånger.`, R`Svar: $${n}$ år.`], { efter: 'år' }); },
      function () { var r1 = pick([2, 3, 4, 5]), r2 = pick([6, 8, 10]);
        return N(R`Du sätter in $10\,000$ kr. Första året är räntan $${r1}\,\%$ och andra året $${r2}\,\%$. Hur mycket har du efter två år?`, (100 + r1) * (100 + r2), ['Använd två olika förändringsfaktorer, en per år.'], [R`$10\,000 \cdot ${num(1 + r1 / 100)} \cdot ${num(1 + r2 / 100)}$`, R`$= ${(100 + r1) * (100 + r2)}$ kr`], { efter: 'kr' }); },
      function () { var P = pick([5000, 8000, 12000]), r = pick([2, 3, 4]), n = rnd(4, 8), f = (1 + r / 100).toFixed(2).replace('.', '{,}');
        var opts = [R`$${P} \cdot ${f}^{${n}}$`, R`$${P} \cdot ${f} \cdot ${n}$`, R`$${P} + ${n} \cdot 0{,}0${r}$`, R`$${P} \cdot ${(r / 100).toFixed(2).replace('.', '{,}')}^{${n}}$`];
        return M(R`Du sätter in $${P}$ kr med $${r}\,\%$ ränta per år. Vilket uttryck ger saldot efter $${n}$ år?`, opts, 0, ['Saldot multipliceras med samma förändringsfaktor varje år.', 'Upprepad multiplikation skrivs som potens.'],
          [R`Förändringsfaktorn är $${f}$ per år.`, R`Efter $${n}$ år har saldot multiplicerats med den $${n}$ gånger: $${P} \cdot ${f}^{${n}}$.`]); },
      function () { var r = pick([10, 20, 50]), P = 10000, comp = P * Math.pow(1 + r / 100, 3), simple = P + 3 * P * r / 100;
        return N(R`Du sätter in $10\,000$ kr i $3$ år. Hur mycket mer får du med $${r}\,\%$ ränta på ränta jämfört med att få räntan på bara den ursprungliga summan varje år?`, H.round(comp - simple, 2), ['Räkna ut slutsumman på båda sätten.', 'Ta skillnaden.'],
          [R`Ränta på ränta: $10\,000 \cdot ${num(1 + r / 100)}^3 = ${num(H.round(comp, 2))}$ kr`, R`Utan ränta på ränta: $10\,000 + 3 \cdot ${P * r / 100} = ${simple}$ kr`, R`Skillnad: $${num(H.round(comp - simple, 2))}$ kr`], { efter: 'kr', format: TAL, tol: 0.01 }); }
    ]
  });

  /* ===== Dragning utan återläggning ===== */
  Plugga.nivaer('ak9/sannolikhet/utan-aterlaggning', {
    E: [
      function () { var r = rnd(2, 7), b = rnd(2, 7), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar en kula. Vad är sannolikheten att den är röd?`, r / n, ['Sannolikhet är antal gynnsamma delat med antal möjliga.'], [R`$\frac{${r}}{${n}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { var r = rnd(3, 7), b = rnd(2, 6), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar en röd kula och lägger den inte tillbaka. Vad är sannolikheten att nästa kula också är röd?`, (r - 1) / (n - 1), ['Hur många röda och hur många kulor totalt finns kvar?'], [R`Kvar: $${r - 1}$ röda av $${n - 1}$ kulor.`, R`$\frac{${r - 1}}{${n - 1}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { var r = rnd(2, 7), b = rnd(2, 7), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar en kula. Vad är sannolikheten att den inte är röd?`, b / n, ['Inte röd betyder blå.'], [R`$\frac{${b}}{${n}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { return M('Vad betyder det att man drar utan återläggning?', ['Kulan läggs inte tillbaka, så antalet kulor minskar', 'Kulan läggs tillbaka och blandas om', 'Man drar alltid samma färg', 'Man drar två kulor samtidigt och ser bara en'], 0, ['Tänk på vad som händer med påsen efter första draget.'], ['Utan återläggning betyder att den dragna kulan inte läggs tillbaka. Då finns det färre kulor till nästa drag.']); }
    ],
    C: [
      function () { var r = rnd(2, 6), b = rnd(2, 6), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två kulor utan återläggning. Vad är sannolikheten att först få röd och sedan blå?`, r * b / (n * (n - 1)), ['Multiplicera sannolikheterna för de två dragen.', 'Efter första draget har påsen en kula mindre.'], [R`Första röd: $\frac{${r}}{${n}}$`, R`Sedan blå: $\frac{${b}}{${n - 1}}$`, R`$\frac{${r}}{${n}} \cdot \frac{${b}}{${n - 1}} = \frac{${r * b}}{${n * (n - 1)}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { var r = rnd(2, 6), b = rnd(2, 6), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två kulor utan återläggning. Vad är sannolikheten att de har olika färg?`, 2 * r * b / (n * (n - 1)), ['Det finns två sätt: röd-blå eller blå-röd.', 'Räkna ut båda och addera.'], [R`Röd-blå: $\frac{${r}}{${n}} \cdot \frac{${b}}{${n - 1}} = \frac{${r * b}}{${n * (n - 1)}}$`, R`Blå-röd ger samma tal.`, R`Summa: $\frac{${2 * r * b}}{${n * (n - 1)}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { var r = pick([2, 3]), n = rnd(r + 1, 8);
        return N(R`I en påse finns $${r}$ röda kulor och några blå. Sannolikheten att två kulor som dras utan återläggning båda är röda är $${frac(r * (r - 1), n * (n - 1))}$. Hur många kulor finns det totalt i påsen?`, n, ['Skriv sannolikheten för två röda som en produkt av bråk.', 'Pröva olika totalantal.'], [R`$\frac{${r}}{n} \cdot \frac{${r - 1}}{n - 1} = ${frac(r * (r - 1), n * (n - 1))}$`, R`Pröva $n = ${n}$: $\frac{${r * (r - 1)}}{${n * (n - 1)}}$, vilket förkortat stämmer.`], { etikett: 'Totalt' }); },
      function () { var g = rnd(3, 6), p = rnd(3, 6), n = g + p;
        return N(R`I en klass med $${n}$ elever är $${g}$ tjejer. Två elever lottas ut utan återläggning. Vad är sannolikheten att minst en är tjej?`, 1 - p * (p - 1) / (n * (n - 1)), ['Det är lättare att räkna ut motsatsen: ingen av dem är tjej.', 'Subtrahera från 1.'], [R`Båda killar: $\frac{${p}}{${n}} \cdot \frac{${p - 1}}{${n - 1}} = \frac{${p * (p - 1)}}{${n * (n - 1)}}$`, R`Minst en tjej: $1 - \frac{${p * (p - 1)}}{${n * (n - 1)}} = \frac{${n * (n - 1) - p * (p - 1)}}{${n * (n - 1)}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); }
    ],
    A: [
      function () { var r = rnd(4, 8), b = rnd(2, 6), n = r + b;
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar tre kulor utan återläggning. Vad är sannolikheten att alla tre är röda?`, r * (r - 1) * (r - 2) / (n * (n - 1) * (n - 2)), ['Multiplicera tre sannolikheter. Täljare och nämnare minskar med 1 för varje drag.'], [R`$\frac{${r}}{${n}} \cdot \frac{${r - 1}}{${n - 1}} \cdot \frac{${r - 2}}{${n - 2}} = \frac{${r * (r - 1) * (r - 2)}}{${n * (n - 1) * (n - 2)}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); },
      function () { var r = rnd(2, 6), b = rnd(2, 6);
        return M(R`En påse har $${r}$ röda och $${b}$ blå kulor. Du drar två kulor. Är sannolikheten att båda är röda större med eller utan återläggning?`, ['Större utan återläggning', 'Större med återläggning', 'Lika stor i båda fallen'], 1,
          ['Jämför $\\frac{r}{n}$ med $\\frac{r-1}{n-1}$. Vilken är störst?', 'Fundera på vad som händer med andelen röda kulor när du tar bort en röd.'], [R`Med återläggning: $\left(\frac{${r}}{${r + b}}\right)^2$`, R`Utan återläggning: $\frac{${r}}{${r + b}} \cdot \frac{${r - 1}}{${r + b - 1}}$`, 'Utan återläggning blir andra draget mindre sannolikt, eftersom det finns färre röda kulor kvar. Sannolikheten är större med återläggning.']); },
      function () { var r = rnd(3, 8), n = rnd(r + 2, r + 7);
        var right = R`$\frac{${r}}{${n}} \cdot \frac{${r - 1}}{${n - 1}}$`, opts = [right, R`$\frac{${r}}{${n}} \cdot \frac{${r}}{${n}}$`, R`$\frac{${r}}{${n}} + \frac{${r - 1}}{${n - 1}}$`, R`$\frac{${r - 1}}{${n}} \cdot \frac{${r - 1}}{${n - 1}}$`];
        return M(R`En påse har $${n}$ kulor, varav $${r}$ är röda. Du drar två kulor utan återläggning. Vilket uttryck ger sannolikheten att båda är röda?`, opts, 0, ['Båda händelserna ska inträffa, så sannolikheterna multipliceras.', 'Efter en röd kula finns både färre röda och färre kulor totalt.'], [R`Första draget: $\frac{${r}}{${n}}$`, R`Andra draget: $\frac{${r - 1}}{${n - 1}}$`, R`Produkten: $\frac{${r}}{${n}} \cdot \frac{${r - 1}}{${n - 1}}$`]); },
      function () { var r = rnd(3, 9);
        return N(R`En påse har $${r}$ röda kulor och en blå kula. Du drar två kulor utan återläggning. Vad är sannolikheten att den blå kulan är en av dem?`, 2 / (r + 1), ['Den blå kan komma först eller sist.', 'Räkna ut båda fallen och addera, eller tänk på att den blå kulan har två "chanser" bland ' + (r + 1) + ' kulor.'],
          [R`Blå först: $\frac{1}{${r + 1}}$`, R`Röd först, sedan blå: $\frac{${r}}{${r + 1}} \cdot \frac{1}{${r}} = \frac{1}{${r + 1}}$`, R`Summa: $\frac{2}{${r + 1}}$`], { etikett: '$P =$', format: 'Svara med ett bråk, t.ex. 3/10.' }); }
    ]
  });

  /* ===== Variationsbredd och kvartiler ===== */
  function nums(n, lo, hi) { var v = []; for (var i = 0; i < n; i++) v.push(rnd(lo, hi)); return v; }
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length; return m % 2 ? a[(m - 1) / 2] : (a[m / 2 - 1] + a[m / 2]) / 2; }
  Plugga.nivaer('ak9/sannolikhet/spridning', {
    E: [
      function () { var v = nums(rnd(5, 8), 1, 40), s = v.slice().sort(function (a, b) { return a - b; });
        return N(R`Bestäm variationsbredden för talen $${lst(v)}$.`, s[s.length - 1] - s[0], ['Variationsbredd är största värdet minus minsta värdet.'], [R`Största: $${s[s.length - 1]}$, minsta: $${s[0]}$`, R`$${s[s.length - 1]} - ${s[0]} = ${s[s.length - 1] - s[0]}$`]); },
      function () { var v = nums(rnd(2, 4) * 2 + 1, 1, 30);
        return N(R`Bestäm medianen för talen $${lst(v)}$.`, med(v), ['Sortera talen i storleksordning först.', 'Medianen är talet i mitten.'], [R`Sorterat: $${lst(v.slice().sort(function (a, b) { return a - b; }))}$`, R`Medianen är det mittersta talet: $${med(v)}$`]); },
      function () { var n = rnd(4, 6), v = nums(n, 2, 20), S = v.reduce(function (a, b) { return a + b; }, 0);
        return N(R`Bestäm medelvärdet av talen $${lst(v)}$.`, S / n, ['Medelvärde är summan delat med antalet tal.'], [R`Summan är $${S}$ och antalet tal är $${n}$.`, R`$\frac{${S}}{${n}} = ${num(S / n)}$`], { format: TAL }); },
      function () { var v = nums(rnd(2, 3) * 2, 1, 40).sort(function (a, b) { return a - b; });
        return N(R`Talen är sorterade: $${lst(v)}$. Bestäm medianen.`, med(v), ['Med ett jämnt antal tal tar du medelvärdet av de två mittersta.'], [R`De mittersta talen är $${v[v.length / 2 - 1]}$ och $${v[v.length / 2]}$.`, R`Medianen är $${num(med(v))}$`], { format: TAL }); }
    ],
    C: [
      function () { var m = rnd(3, 20), R1 = rnd(8, 30);
        return N(R`Variationsbredden för en talrad är $${R1}$ och det minsta talet är $${m}$. Vilket är det största talet?`, m + R1, ['Variationsbredd är största minus minsta.', 'Lös ut det största talet.'], [R`största $- ${m} = ${R1}$`, R`största $= ${R1} + ${m} = ${m + R1}$`], { etikett: 'Största' }); },
      function () { var m = rnd(5, 15), v = nums(4, 3, 25), S = v.reduce(function (a, b) { return a + b; }, 0), x = 5 * m - S;
        if (x < 1) { m += 20; x = 5 * m - S; }
        return N(R`Medelvärdet av fem tal är $${m}$. Fyra av talen är $${lst(v)}$. Vilket är det femte talet?`, x, ['Summan av alla fem tal är medelvärdet gånger 5.', 'Subtrahera de fyra kända talen.'], [R`Summan av fem tal: $5 \cdot ${m} = ${5 * m}$`, R`Summan av de fyra: $${S}$`, R`Femte talet: $${5 * m} - ${S} = ${x}$`]); },
      function () { var mn = rnd(2, 10), q1 = mn + rnd(2, 6), md = q1 + rnd(2, 6), q3 = md + rnd(2, 6), mx = q3 + rnd(2, 8);
        return { q: R`Ett lådagram visar: minsta värde $${mn}$, nedre kvartil $${q1}$, median $${md}$, övre kvartil $${q3}$ och största värde $${mx}$. Bestäm variationsbredd och kvartilavstånd.`, svar: [{ etikett: 'Variationsbredd', v: mx - mn }, { etikett: 'Kvartilavstånd', v: q3 - q1 }], format: 'Fyll i båda.',
          tips: ['Variationsbredd: största minus minsta.', 'Kvartilavstånd: övre kvartilen minus nedre kvartilen.'], losning: steg([R`Variationsbredd: $${mx} - ${mn} = ${mx - mn}$`, R`Kvartilavstånd: $${q3} - ${q1} = ${q3 - q1}$`]) }; },
      function () { var v = nums(rnd(5, 7), 3, 40); while (new Set(v).size < v.length) v = nums(v.length, 3, 40);
        var s = v.slice().sort(function (a, b) { return a - b; });
        return N(R`Talraden är $${lst(v)}$. Vad blir variationsbredden om du tar bort det största talet?`, s[s.length - 2] - s[0], ['Ta bort det största talet. Vilket är nu det största och minsta?'], [R`Sorterat: $${lst(s)}$`, R`Utan $${s[s.length - 1]}$ är största $${s[s.length - 2]}$ och minsta $${s[0]}$.`, R`$${s[s.length - 2]} - ${s[0]} = ${s[s.length - 2] - s[0]}$`]); }
    ],
    A: [
      function () { var p = rnd(2, 9), q = rnd(1, 8);
        return N(R`Det största värdet i en talrad ökar med $${p}$ och det minsta ökar med $${q}$. Alla andra värden är oförändrade. Hur ändras variationsbredden? Svara med ett negativt tal om den minskar.`, p - q, ['Variationsbredd är största minus minsta.', 'Jämför bredden före och efter: hur mycket har varje ände flyttats?'], [R`Före: största $-$ minsta $= R$`, R`Efter: $(\text{största} + ${p}) - (\text{minsta} + ${q}) = R + ${p} - ${q}$`, R`Ändringen är $${p} - ${q} = ${p - q}$`], { format: 'Svara med ett heltal (minustecken om den minskar).' }); },
      function () { var k = rnd(2, 5), c = rnd(1, 10), Rr = rnd(4, 15);
        return N(R`En talrad har variationsbredden $${Rr}$. Alla tal multipliceras med $${k}$ och sedan adderas $${c}$ till alla tal. Vad blir den nya variationsbredden?`, Rr * k, ['Vad händer med skillnaden mellan två tal när du adderar samma tal till båda?', 'Och när du multiplicerar båda med samma tal?'], [R`Att addera $${c}$ till alla tal ändrar inte skillnaden mellan dem.`, R`Att multiplicera med $${k}$ multiplicerar skillnaden med $${k}$.`, R`Ny bredd: $${Rr} \cdot ${k} = ${Rr * k}$`]); },
      function () { var n = pick([4, 5, 10]), m = rnd(5, 20), x = rnd(2, 15), y = x + n * rnd(1, 5) * pick([1, -1]);
        return N(R`Medelvärdet av $${n}$ tal är $${m}$. Ett av talen, $${x}$, byts ut mot $${y}$. Vad blir det nya medelvärdet?`, m + (y - x) / n, ['Hur mycket ändras summan av alla tal?', 'Dela ändringen med antalet tal.'], [R`Summan ändras med $${y} - ${x} = ${y - x}$`, R`Medelvärdet ändras med $\frac{${y - x}}{${n}} = ${num((y - x) / n)}$`, R`Nytt medelvärde: $${num(m + (y - x) / n)}$`], { format: TAL, tol: 1e-6 }); },
      function () { var most = Math.random() < 0.5;
        return M(most ? 'Ett enda extremt stort värde läggs till i en talrad. Vilket spridningsmått påverkas mest?' : 'Ett enda extremt stort värde läggs till i en talrad. Vilket spridningsmått påverkas minst?',
          ['Variationsbredden', 'Kvartilavståndet', 'Båda påverkas exakt lika mycket', 'Inget av dem påverkas'], most ? 0 : 1, ['Vilka värden använder variationsbredden? Och kvartilavståndet?'],
          ['Variationsbredden använder det största och minsta värdet, så ett extremt värde ändrar den direkt.', 'Kvartilavståndet bygger på den mittersta halvan av värdena och påverkas oftast knappt av ett enda extremvärde.']); }
    ]
  });
})();
