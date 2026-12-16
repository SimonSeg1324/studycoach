/* Nivåindelade uppgifter för Åk 7: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ak7.js räknas som C-nivå. Laddas efter ak7.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.', BRAK = 'Svara med ett bråk, t.ex. 3/4, eller ett heltal.';
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(los) };
  }
  function M(q, val, ratt, tips, los, ordnad) { return { q: q, val: val, ratt: ratt, ordnad: !!ordnad, tips: tips, losning: steg(los) }; }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function pc(x) { return num(x) + R`\,\%`; }

  /* ===== Negativa tal ===== */
  Plugga.nivaer('ak7/tal/negativa-tal', {
    E: [
      function () { var a = rnd(-9, 9), b = rnd(2, 12), s = a - b;
        return N(R`Beräkna $${num(a)} - ${b}$.`, s, ['Börja på $' + num(a) + '$ på tallinjen och gå åt vänster.'], [R`Från $${num(a)}$ går du $${b}$ steg åt vänster: $${num(s)}$.`]); },
      function () { var a = rnd(-15, -1), b = rnd(1, 15), s = a + b;
        return N(R`Temperaturen är $${a}^\circ$C på morgonen. Till lunch har den stigit $${b}$ grader. Vad är temperaturen då?`, s, ['Stiger temperaturen går du åt höger på tallinjen.'], [R`$${a} + ${b} = ${num(s)}$`], { efter: R`$^\circ$C` }); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`Beräkna $${par(a)} \cdot ${par(b)}$.`, a * b, ['Räkna först utan tecken.', 'Lika tecken ger plus, olika tecken ger minus.'], [R`Utan tecken: $${Math.abs(a)} \cdot ${Math.abs(b)} = ${Math.abs(a * b)}$`, R`Tecknet: ${(a < 0) === (b < 0) ? 'lika tecken ger plus' : 'olika tecken ger minus'}, så svaret är $${num(a * b)}$.`]); },
      function () { var v = H.shuffle([rnd(-12, -6), rnd(-5, -1), 0, rnd(1, 9)]);
        var minst = Math.min.apply(null, v);
        return M('Vilket tal är minst?', v.map(function (x) { return '$' + num(x) + '$'; }), v.indexOf(minst), ['Talet som ligger längst till vänster på tallinjen är minst.'], [R`$${num(minst)}$ ligger längst till vänster, så det är minst.`]); }
    ],
    C: [
      function () { var a = rnd(-12, 12), s = rnd(-12, 12), b = a - s;
        return N(R`Vilket tal ska stå i rutan? $${num(a)} - \square = ${num(s)}$`, b, ['Hur långt är det från $' + num(a) + '$ till $' + num(s) + '$ på tallinjen?', 'Tänk på åt vilket håll du går. Åt höger betyder att du drar bort ett negativt tal.'], [R`$\square = ${num(a)} - ${par(s)} = ${num(b)}$`, R`Kontroll: $${num(a)} - ${par(b)} = ${num(s)}$`]); },
      function () { var hi = rnd(-3, 8), lo = rnd(-18, -6);
        return N(R`Under en dag var den högsta temperaturen $${hi}^\circ$C och den lägsta $${lo}^\circ$C. Hur stor var skillnaden?`, hi - lo, ['Skillnaden är högsta minus lägsta.', 'Två minustecken i rad blir plus.'], [R`$${hi} - (${lo}) = ${hi} + ${-lo} = ${hi - lo}$`], { efter: 'grader' }); },
      function () { var s = rnd(-5, -1), x = rnd(-6, -2);
        var p = rnd(2, 5), y = s * p;
        return N(R`Beräkna $\dfrac{${num(y)}}{${p}} \cdot ${par(x)}$.`, s * x, ['Gör divisionen först.', 'Räkna med tecknen i varje steg.'], [R`$\frac{${num(y)}}{${p}} = ${num(s)}$`, R`$${num(s)} \cdot ${par(x)} = ${num(s * x)}$`]); },
      function () { var start = rnd(-400, 200), ut = rnd(100, 600), in1 = rnd(50, 400), s = start - ut + in1;
        return N(R`Ett konto har saldot $${num(start)}$ kr. Sedan dras $${ut}$ kr och därefter sätts $${in1}$ kr in. Vad är saldot nu?`, s, ['Dras pengar subtraherar du, sätts pengar in adderar du.'], [R`$${num(start)} - ${ut} = ${num(start - ut)}$`, R`$${num(start - ut)} + ${in1} = ${num(s)}$`], { efter: 'kr' }); }
    ],
    A: [
      function () { var a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 5);
        var s = -a * -b - c * a;
        return N(R`Beräkna $(-${a}) \cdot (-${b}) - ${c} \cdot ${a}$.`, s, ['Gör multiplikationerna först.', 'Negativt gånger negativt blir positivt.'], [R`$(-${a}) \cdot (-${b}) = ${a * b}$`, R`$${c} \cdot ${a} = ${c * a}$`, R`$${a * b} - ${c * a} = ${num(s)}$`]); },
      function () { var n = pick([2, 3, 4, 5]), b = -pick([2, 3]); var s = Math.pow(b, n);
        return N(R`Beräkna $(${b})^${n}$.`, s, [R`$(${b})^${n}$ betyder $${n}$ faktorer $(${b})$ gånger varandra.`, 'Räkna antalet minustecken: jämnt antal ger plus, udda ger minus.'], [R`$(${b})^${n} = ${Array(n + 1).join('(' + b + ')\\cdot ').slice(0, -6)}$`, R`Det är ${n % 2 ? 'ett udda' : 'ett jämnt'} antal minustecken, så svaret är $${num(s)}$.`]); },
      function () { var x = nz(-6, 6), y = nz(-6, 6); while (x * y > 0) y = nz(-6, 6);
        return N(R`Två tal har summan $${num(x + y)}$ och produkten $${num(x * y)}$. Det ena talet är $${num(x)}$. Vilket är det andra?`, y, ['Använd summan för att hitta det andra talet.', 'Kontrollera sedan att produkten stämmer.'], [R`Andra talet $= ${num(x + y)} - ${par(x)} = ${num(y)}$`, R`Kontroll: $${par(x)} \cdot ${par(y)} = ${num(x * y)}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), yes = Math.random() < 0.5;
        var q = yes ? R`$-${a} - ${b}$ och $-(${a} + ${b})$` : R`$-${a} - ${b}$ och $-${a} + ${b}$`;
        return M(R`Har uttrycken samma värde? ${q}`, JN, yes ? 0 : 1, ['Räkna ut båda uttrycken var för sig.'],
          yes ? [R`$-${a} - ${b} = ${-a - b}$`, R`$-(${a} + ${b}) = -${a + b} = ${-a - b}$`, 'Samma värde.'] : [R`$-${a} - ${b} = ${-a - b}$`, R`$-${a} + ${b} = ${b - a}$`, 'Olika värden.'], true); }
    ]
  });

  /* ===== Räkneordning ===== */
  Plugga.nivaer('ak7/tal/rakneordning', {
    E: [
      function () { var a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9);
        return N(R`Beräkna $${a} + ${b} \cdot ${c}$.`, a + b * c, ['Multiplikation görs före addition.'], [R`$${b} \cdot ${c} = ${b * c}$`, R`$${a} + ${b * c} = ${a + b * c}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 6);
        return N(R`Beräkna $(${a} + ${b}) \cdot ${c}$.`, (a + b) * c, ['Parentesen räknas först.'], [R`$${a} + ${b} = ${a + b}$`, R`$${a + b} \cdot ${c} = ${(a + b) * c}$`]); },
      function () { var c = rnd(2, 9), q = rnd(2, 9), a = rnd(20, 60);
        return N(R`Beräkna $${a} - ${c * q} / ${c}$.`, a - q, ['Division görs före subtraktion.'], [R`$${c * q} / ${c} = ${q}$`, R`$${a} - ${q} = ${a - q}$`]); },
      function () { var a = rnd(2, 5), b = rnd(1, 9);
        return N(R`Beräkna $${a}^2 + ${b}$.`, a * a + b, ['Potensen räknas före additionen.'], [R`$${a}^2 = ${a * a}$`, R`$${a * a} + ${b} = ${a * a + b}$`]); }
    ],
    C: [
      function () { var a, b, c, v;
        do { a = rnd(2, 9); b = rnd(2, 9); c = rnd(2, 9); v = [a + b * c, (a + b) * c, a * b + c, a + b + c]; }
        while (v.some(function (x, i) { return v.indexOf(x) !== i; }));
        return M(R`Vilket uttryck har värdet $${v[1]}$?`, [R`$${a} + ${b} \cdot ${c}$`, R`$(${a} + ${b}) \cdot ${c}$`, R`$${a} \cdot ${b} + ${c}$`, R`$${a} + ${b} + ${c}$`], 1, ['Räkna ut varje uttryck med rätt räkneordning.'], [R`$(${a} + ${b}) \cdot ${c} = ${a + b} \cdot ${c} = ${v[1]}$`, R`De andra: $${a} + ${b} \cdot ${c} = ${v[0]}$, $${a} \cdot ${b} + ${c} = ${v[2]}$ och $${a} + ${b} + ${c} = ${v[3]}$.`]); },
      function () { var p = rnd(3, 9), n = rnd(2, 5), k = rnd(10, 25);
        return N(R`Du köper $${n}$ bullar för $${p}$ kr styck och en dryck för $${k}$ kr. Vad kostar det totalt?`, n * p + k, ['Bullarna kostar antal gånger pris.', 'Lägg sedan till drycken.'], [R`$${n} \cdot ${p} = ${n * p}$`, R`$${n * p} + ${k} = ${n * p + k}$ kr`], { efter: 'kr' }); },
      function () { var a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 4), d = rnd(1, 5);
        var s = a * (b + c * d);
        return N(R`Beräkna $${a}(${b} + ${c} \cdot ${d})$.`, s, ['Inne i parentesen: multiplikation före addition.', 'Multiplicera sedan med talet framför parentesen.'], [R`$${c} \cdot ${d} = ${c * d}$`, R`$${b} + ${c * d} = ${b + c * d}$`, R`$${a} \cdot ${b + c * d} = ${s}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 5), t = a * b + c;
        return N(R`Vilket tal ska stå i rutan? $${a} \cdot \square + ${c} = ${t}$`, b, ['Vad måste $' + a + ' \\cdot \\square$ vara?', 'Räkna baklänges: ta bort $' + c + '$ först.'], [R`$${a} \cdot \square = ${t} - ${c} = ${a * b}$`, R`$\square = ${a * b} / ${a} = ${b}$`]); }
    ],
    A: [
      function () { var a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 6), d = rnd(2, 4);
        var s = (a * b - c) * d - a;
        return N(R`Beräkna $(${a} \cdot ${b} - ${c}) \cdot ${d} - ${a}$.`, s, ['Börja inne i parentesen, multiplikation först.', 'Sedan multiplikationen utanför, sist subtraktionen.'], [R`$${a} \cdot ${b} - ${c} = ${a * b - c}$`, R`$${a * b - c} \cdot ${d} = ${(a * b - c) * d}$`, R`$${(a * b - c) * d} - ${a} = ${num(s)}$`]); },
      function () { var a = rnd(2, 5), b = rnd(2, 5), c = rnd(2, 4);
        var s = Math.pow(a + b, 2) - c * a * a;
        return N(R`Beräkna $(${a} + ${b})^2 - ${c} \cdot ${a}^2$.`, s, ['Parentes, sedan potenser, sedan multiplikation, sist subtraktion.'], [R`$(${a} + ${b})^2 = ${a + b}^2 = ${(a + b) * (a + b)}$`, R`$${c} \cdot ${a}^2 = ${c} \cdot ${a * a} = ${c * a * a}$`, R`$${(a + b) * (a + b)} - ${c * a * a} = ${num(s)}$`]); },
      function () { var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9);
        var target = (a + b) * c;
        return M(R`Var ska parentesen sättas för att $${a} + ${b} \cdot ${c}$ ska bli $${target}$?`, [R`$(${a} + ${b}) \cdot ${c}$`, R`$${a} + (${b} \cdot ${c})$`, 'Det behövs ingen parentes'], 0, ['Prova båda placeringarna och räkna.'], [R`$(${a} + ${b}) \cdot ${c} = ${target}$`, R`$${a} + (${b} \cdot ${c}) = ${a + b * c}$, vilket är samma som utan parentes.`], true); },
      function () { var d = rnd(2, 5), q = rnd(2, 6), a = d * q * rnd(2, 3), b = rnd(1, 4);
        var s = a / d / q + b;
        return N(R`Beräkna $${a} / ${d} / ${q} + ${b}$.`, s, ['Divisioner i rad räknas från vänster till höger.'], [R`$${a} / ${d} = ${a / d}$`, R`$${a / d} / ${q} = ${a / d / q}$`, R`$${a / d / q} + ${b} = ${s}$`]); }
    ]
  });

  /* ===== Bråk ===== */
  Plugga.nivaer('ak7/tal/brak', {
    E: [
      function () { var n = pick([4, 5, 6, 7, 8, 9, 10, 12]), a = rnd(1, n - 2), b = rnd(1, n - 1 - a);
        return N(R`Beräkna $\dfrac{${a}}{${n}} + \dfrac{${b}}{${n}}$.`, (a + b) / n, ['Nämnarna är lika, så du adderar bara täljarna.'], [R`$\frac{${a} + ${b}}{${n}} = \frac{${a + b}}{${n}}${H.gcd(a + b, n) > 1 ? ' = ' + frac(a + b, n) : ''}$`], { format: BRAK }); },
      function () { var d = pick([2, 3, 4, 5]), k = rnd(2, 5), a = rnd(1, d - 1); while (H.gcd(a, d) !== 1) a = rnd(1, d - 1);
        return N(R`Förläng $\dfrac{${a}}{${d}}$ så att nämnaren blir $${d * k}$. Vad blir täljaren?`, a * k, [R`Vad har nämnaren multiplicerats med?`, 'Täljaren ska multipliceras med samma tal.'], [R`$${d} \cdot ${k} = ${d * k}$, så täljaren blir $${a} \cdot ${k} = ${a * k}$.`]); },
      function () { var d = pick([2, 3, 4, 5, 6, 8, 10]), a = rnd(1, d - 1), n = d * rnd(2, 12); while (H.gcd(a, d) !== 1) a = rnd(1, d - 1);
        return N(R`Beräkna $\dfrac{${a}}{${d}}$ av $${n}$.`, a * n / d, ['Ta först en ' + d + '-del: dela med nämnaren.', 'Multiplicera sedan med täljaren.'], [R`$${n} / ${d} = ${n / d}$`, R`$${n / d} \cdot ${a} = ${a * n / d}$`]); },
      function () { var g = rnd(2, 6), a = rnd(1, 5), b = a + rnd(1, 6); while (H.gcd(a, b) !== 1) b++;
        return N(R`Förkorta $\dfrac{${a * g}}{${b * g}}$ så långt det går. Vad blir nämnaren?`, b, ['Hitta det största tal som går jämnt upp i både täljare och nämnare.'], [R`Dela båda med $${g}$: $\frac{${a * g}}{${b * g}} = \frac{${a}}{${b}}$`]); }
    ],
    C: [
      function () { var p = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [2, 6]]), b = p[0], d = p[1], a = rnd(1, b - 1), c = rnd(1, d - 1);
        return N(R`Beräkna $\dfrac{${a}}{${b}} + \dfrac{${c}}{${d}}$.`, a / b + c / d, ['Gör om bråken så att de får samma nämnare.', 'Den minsta gemensamma nämnaren är ' + (b * d / H.gcd(b, d)) + '.'], [R`$\frac{${a}}{${b}} + \frac{${c}}{${d}} = \frac{${a * d}}{${b * d}} + \frac{${c * b}}{${b * d}} = \frac{${a * d + c * b}}{${b * d}}${H.gcd(a * d + c * b, b * d) > 1 ? ' = ' + frac(a * d + c * b, b * d) : ''}$`], { format: BRAK }); },
      function () { var d = pick([3, 4, 5, 6, 8]), a = rnd(1, d - 1), del = rnd(2, 15); while (H.gcd(a, d) !== 1) a = rnd(1, d - 1);
        var hel = del * d, part = del * a; // a och d saknar gemensam faktor, så en d-del (del) blir alltid ett heltal
        return N(R`$\dfrac{${a}}{${d}}$ av en summa är $${part}$ kr. Hur stor är hela summan?`, hel, [a === 1 ? R`$${part}$ kr är en av ${d} lika stora delar av summan.` : R`Om $\frac{${a}}{${d}}$ är $${part}$ kr, hur mycket är då $\frac{1}{${d}}$?`, 'Hela summan är ' + d + ' sådana delar.'], [a === 1 ? R`$\frac{1}{${d}}$ av summan är $${part}$ kr.` : R`$\frac{1}{${d}}$ av summan är $${part} / ${a} = ${part / a}$ kr.`, R`Hela summan: $${part / a} \cdot ${d} = ${hel}$ kr.`], { efter: 'kr' }); },
      function () { var b = pick([3, 4, 5, 6, 8]), a = rnd(1, b - 1), d = pick([3, 4, 5, 6, 8]), c = rnd(1, d - 1);
        while (a * d === c * b) c = rnd(1, d - 1);
        var big = a / b > c / d;
        return M(R`Vilket bråk är störst?`, [R`$\dfrac{${a}}{${b}}$`, R`$\dfrac{${c}}{${d}}$`], big ? 0 : 1, ['Gör om till samma nämnare, eller till decimaltal.'], [R`$\frac{${a}}{${b}} = \frac{${a * d}}{${b * d}}$ och $\frac{${c}}{${d}} = \frac{${c * b}}{${b * d}}$`, R`Störst är $\frac{${big ? a : c}}{${big ? b : d}}$.`], true); },
      function () { var n = pick([12, 20, 24, 30, 36, 40]), d1 = pick([2, 3, 4]), d2 = pick([3, 4, 5, 6]); while (n % d1 || n % d2 || d1 === d2) { d1 = pick([2, 3, 4]); d2 = pick([3, 4, 5, 6]); }
        var x = n / d1, y = n / d2, rest = n - x - y;
        if (rest <= 0) { d2 = 6; y = n / 6; rest = n - x - y; }
        return N(R`I en klass med $${n}$ elever går $\frac{1}{${d1}}$ till fots och $\frac{1}{${d2}}$ cyklar. Resten åker buss. Hur många åker buss?`, rest, ['Räkna ut hur många som går och hur många som cyklar.', 'Resten är det som blir kvar av ' + n + '.'], [R`Går: $${n} / ${d1} = ${x}$, cyklar: $${n} / ${d2} = ${y}$`, R`Buss: $${n} - ${x} - ${y} = ${rest}$`]); }
    ],
    A: [
      function () { var b = pick([2, 3, 4, 5]), a = rnd(1, b - 1), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1);
        return N(R`Beräkna $\dfrac{${a}}{${b}} \cdot \dfrac{${c}}{${d}}$.`, a * c / (b * d), ['Täljare gånger täljare och nämnare gånger nämnare.', 'Förkorta om det går.'], [R`$\frac{${a} \cdot ${c}}{${b} \cdot ${d}} = \frac{${a * c}}{${b * d}} = ${frac(a * c, b * d)}$`], { format: BRAK }); },
      function () { var t = pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4]]), k = pick([2, 3, 4, 5]);
        return N(R`Beräkna $${k} - \dfrac{${t[0]}}{${t[1]}}$.`, k - t[0] / t[1], [R`Skriv $${k}$ som ett bråk med nämnaren $${t[1]}$.`], [R`$${k} = \frac{${k * t[1]}}{${t[1]}}$`, R`$\frac{${k * t[1]}}{${t[1]}} - \frac{${t[0]}}{${t[1]}} = \frac{${k * t[1] - t[0]}}{${t[1]}}$`], { format: BRAK }); },
      function () { var d = pick([3, 4, 5, 6]), a = rnd(1, d - 1), rest = (d - a), kvar = rest * rnd(2, 9), hel = kvar * d / rest;
        return N(R`Lisa läste $\frac{${a}}{${d}}$ av en bok. Hon har $${kvar}$ sidor kvar. Hur många sidor har boken?`, hel, ['Hur stor del av boken är kvar?', 'Den delen motsvarar ' + kvar + ' sidor.'], [R`Kvar: $1 - \frac{${a}}{${d}} = \frac{${rest}}{${d}}$`, R`$\frac{1}{${d}}$ av boken: $${kvar} / ${rest} = ${kvar / rest}$ sidor`, R`Hela boken: $${kvar / rest} \cdot ${d} = ${hel}$ sidor`], { efter: 'sidor' }); },
      function () { var b = pick([2, 3, 4, 5, 6]), a = rnd(1, b - 1), x = a + 1;
        return M(R`Om man lägger till $1$ i både täljaren och nämnaren i $\dfrac{${a}}{${b}}$, blir bråket då större eller mindre?`, ['Större', 'Mindre', 'Lika stort'], 0, ['Prova och jämför som decimaltal.', 'Hur långt från 1 är bråket före och efter?'], [R`$\frac{${a}}{${b}} \approx ${num(H.round(a / b, 3))}$ och $\frac{${a + 1}}{${b + 1}} \approx ${num(H.round((a + 1) / (b + 1), 3))}$`, R`Bråket blir större. Avståndet till $1$ är $\frac{${b - a}}{${b}}$ före och $\frac{${b - a}}{${b + 1}}$ efter, och det senare är mindre.`], true); }
    ]
  });

  /* ===== Decimaltal ===== */
  Plugga.nivaer('ak7/tal/decimaltal', {
    E: [
      function () { var a = rnd(11, 99) / 10, b = rnd(101, 999) / 100;
        return N(R`Beräkna $${num(a)} + ${num(b)}$.`, H.round(a + b, 4), ['Ställ upp så att decimalkommana hamnar under varandra.'], [R`$${num(a)} + ${num(b)} = ${num(H.round(a + b, 4))}$`], { format: TAL }); },
      function () { var a = rnd(2, 9), b = rnd(11, 49) / 10;
        return N(R`Beräkna $${a} \cdot ${num(b)}$.`, H.round(a * b, 4), [R`Räkna $${a} \cdot ${Math.round(b * 10)}$ och flytta sedan kommat ett steg.`], [R`$${a} \cdot ${Math.round(b * 10)} = ${a * Math.round(b * 10)}$`, R`En decimal: $${num(H.round(a * b, 4))}$`], { format: TAL }); },
      function () { var h = rnd(101, 199); while (h % 10 === 0) h = rnd(101, 199);
        var v = H.shuffle([rnd(11, 19) / 10, h / 100, rnd(2, 9) / 10]), max = Math.max.apply(null, v);
        return M('Vilket tal är störst?', v.map(function (x) { return '$' + num(x) + '$'; }), v.indexOf(max), ['Jämför heltalsdelen först, sedan tiondelarna och hundradelarna.'], [R`Störst är $${num(max)}$.`]); },
      function () { var x = rnd(1001, 9999) / 1000, d = pick([0, 1, 2]), s = H.round(x, d);
        return N(R`Avrunda $${num(x)}$ till ${['heltal', 'en decimal', 'två decimaler'][d]}.`, s, ['Titta på siffran direkt efter den du ska avrunda till.', '0–4 avrundas nedåt, 5–9 uppåt.'], [R`$${num(x)} \approx ${num(s)}$`], { format: TAL }); }
    ],
    C: [
      function () { var p = rnd(105, 495) / 10, n = rnd(2, 6);
        return N(R`Ett kilo äpplen kostar $${num(p)}$ kr. Vad kostar $${n}$ kg?`, H.round(p * n, 2), ['Multiplicera priset per kilo med antal kilo.'], [R`$${num(p)} \cdot ${n} = ${num(H.round(p * n, 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var b = pick([0.5, 0.2, 0.25, 0.4]), q = rnd(2, 30), a = H.round(b * q, 4);
        return N(R`Beräkna $${num(a)} / ${num(b)}$.`, q, ['Förläng så att du delar med ett heltal.', R`Multiplicera båda talen med samma tiopotens.`], [R`$\frac{${num(a)}}{${num(b)}} = \frac{${num(a * 100)}}{${num(b * 100)}} = ${q}$`]); },
      function () { var total = rnd(150, 500), a = rnd(150, 900) / 10, b = rnd(150, 900) / 10;
        var s = H.round(total - a - b, 2); if (s <= 0) { total += 200; s = H.round(total - a - b, 2); }
        return N(R`Du har $${total}$ kr och köper två saker för $${num(a)}$ kr och $${num(b)}$ kr. Hur mycket har du kvar?`, s, ['Lägg ihop det du köpt, och dra det från det du hade.'], [R`$${num(a)} + ${num(b)} = ${num(H.round(a + b, 2))}$`, R`$${total} - ${num(H.round(a + b, 2))} = ${num(s)}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var k = pick([10, 100, 1000]), s = rnd(2, 9999) / 100, x = H.round(s / k, 6);
        return N(R`Vilket tal ska stå i rutan? $\square \cdot ${k} = ${num(s)}$`, x, ['Gör tvärtom: dela med ' + k + '.', 'Att dela med ' + k + ' flyttar kommat ' + (String(k).length - 1) + ' steg åt vänster.'], [R`$\square = ${num(s)} / ${k} = ${num(x)}$`], { format: TAL }); }
    ],
    A: [
      function () { var a = rnd(11, 39), b = rnd(11, 39); while (a % 10 === 0) a++; while (b % 10 === 0) b++; a /= 10; b /= 10;
        return N(R`Beräkna $${num(a)} \cdot ${num(b)}$.`, H.round(a * b, 4), [R`Räkna $${Math.round(a * 10)} \cdot ${Math.round(b * 10)}$ utan komma.`, 'Svaret ska ha lika många decimaler som faktorerna har tillsammans.'], [R`$${Math.round(a * 10)} \cdot ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}$`, R`Två decimaler: $${num(H.round(a * b, 4))}$`], { format: TAL }); },
      function () { var x = rnd(2, 9) / 10;
        return M(R`Är $${num(x)} \cdot ${num(x)}$ större eller mindre än $${num(x)}$?`, ['Större', 'Mindre'], 1, ['Vad händer när du multiplicerar med ett tal mindre än 1?'], [R`$${num(x)} \cdot ${num(x)} = ${num(H.round(x * x, 4))}$`, 'Att multiplicera med ett tal mellan 0 och 1 gör talet mindre.'], true); },
      function () { var v = [rnd(10, 30) / 10, rnd(10, 30) / 10, rnd(10, 30) / 10, rnd(10, 30) / 10], s = H.round(v.reduce(function (a, b) { return a + b; }) / 4, 4);
        return N(R`Fyra hopp mätte $${v.map(num).join(R`,\ `)}$ meter. Vad var medellängden?`, s, ['Lägg ihop alla och dela med antalet.'], [R`Summa: $${num(H.round(v[0] + v[1] + v[2] + v[3], 4))}$`, R`$${num(H.round(v[0] + v[1] + v[2] + v[3], 4))} / 4 = ${num(s)}$ m`], { efter: 'm', format: TAL }); },
      function () { var p = rnd(12, 29) / 10, n = rnd(3, 6), P = H.round(p * n, 2);
        return N(R`$${n}$ liter mjölk kostade $${num(P)}$ kr. Vad kostar $${n + 2}$ liter?`, H.round(p * (n + 2), 2), ['Räkna ut priset för en liter först.'], [R`En liter: $${num(P)} / ${n} = ${num(p)}$ kr`, R`$${n + 2}$ liter: $${num(p)} \cdot ${n + 2} = ${num(H.round(p * (n + 2), 2))}$ kr`], { efter: 'kr', format: TAL }); }
    ]
  });

  /* ===== Bråk, decimaltal och procent ===== */
  Plugga.nivaer('ak7/procent/brak-decimal-procent', {
    E: [
      function () { var p = pick([5, 10, 15, 20, 25, 40, 50, 60, 75, 80, 90]);
        return N(R`Skriv $${p}\,\%$ som decimaltal.`, p / 100, ['Procent betyder hundradelar. Dela med 100.'], [R`$${p}\,\% = \frac{${p}}{100} = ${num(p / 100)}$`], { format: TAL }); },
      function () { var x = pick([0.05, 0.1, 0.12, 0.25, 0.3, 0.45, 0.6, 0.75, 0.08]);
        return N(R`Skriv $${num(x)}$ i procent.`, H.round(x * 100, 4), ['Multiplicera med 100.'], [R`$${num(x)} = ${num(H.round(x * 100, 4))}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); },
      function () { var p = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10]]);
        return N(R`Skriv $\dfrac{${p[0]}}{${p[1]}}$ som decimaltal.`, p[0] / p[1], ['Dela täljaren med nämnaren.'], [R`$${p[0]} / ${p[1]} = ${num(p[0] / p[1])}$`], { format: TAL }); },
      function () { var p = pick([[10, 1, 10], [20, 1, 5], [25, 1, 4], [50, 1, 2], [75, 3, 4], [40, 2, 5]]);
        return N(R`Skriv $${p[0]}\,\%$ som ett förkortat bråk. Vad blir nämnaren?`, p[2], [R`Skriv först $\frac{${p[0]}}{100}$ och förkorta.`], [R`$${p[0]}\,\% = \frac{${p[0]}}{100} = \frac{${p[1]}}{${p[2]}}$`]); }
    ],
    C: [
      function () { var v = H.shuffle([[1, 4, 0.25], [2, 5, 0.4], [3, 4, 0.75], [1, 5, 0.2]]).slice(0, 3), ans = pick(v);
        return M(R`Vilket bråk är lika med $${num(ans[2] * 100)}\,\%$?`, v.map(function (x) { return R`$\dfrac{${x[0]}}{${x[1]}}$`; }), v.indexOf(ans), ['Gör om bråken till procent.'], [R`$\frac{${ans[0]}}{${ans[1]}} = ${num(ans[2])} = ${num(ans[2] * 100)}\,\%$`]); },
      function () { var p = pick([[1, 8, 12.5], [3, 8, 37.5], [1, 20, 5], [7, 20, 35], [9, 25, 36], [1, 40, 2.5]]);
        return N(R`Skriv $\dfrac{${p[0]}}{${p[1]}}$ i procent.`, p[2], ['Gör om till decimaltal först, eller förläng till nämnaren 100.'], [R`$\frac{${p[0]}}{${p[1]}} = ${num(p[2] / 100)} = ${num(p[2])}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); },
      function () { var a = pick([[0.3, 3, 10], [0.35, 7, 20], [0.45, 9, 20], [0.6, 3, 5], [0.125, 1, 8], [0.08, 2, 25]]);
        return N(R`Skriv $${num(a[0])}$ som ett förkortat bråk. Vad blir täljaren?`, a[1], ['Skriv som tiondelar, hundradelar eller tusendelar och förkorta.'], [R`$${num(a[0])} = \frac{${a[1]}}{${a[2]}}$`]); },
      function () { var p = rnd(1, 9) * 10 + pick([0, 5]), n = 100;
        var del = p;
        return N(R`I en undersökning svarade $${del}$ av $${n * 2}$ personer ja. Hur många procent är det?`, del / 2, ['Andelen är delen delat med det hela.'], [R`$\frac{${del}}{${n * 2}} = ${num(del / (2 * n))} = ${num(del / 2)}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); }
    ],
    A: [
      function () { var v = H.shuffle([['a', 0.4], ['b', 3 / 8], ['c', 0.35], ['d', 9 / 25]]);
        var lbl = { a: R`$40\,\%$`, b: R`$\dfrac{3}{8}$`, c: R`$0{,}35$`, d: R`$\dfrac{9}{25}$` };
        var max = v.reduce(function (m, x) { return x[1] > m[1] ? x : m; });
        return M('Vilket tal är störst?', v.map(function (x) { return lbl[x[0]]; }), v.indexOf(max), ['Skriv alla som decimaltal.'], [R`$40\,\% = 0{,}4$, $\frac{3}{8} = 0{,}375$, $0{,}35$, $\frac{9}{25} = 0{,}36$`, R`Störst är $40\,\%$.`]); },
      function () { var p = pick([[1, 3], [2, 3], [1, 6], [5, 6]]), v = H.round(p[0] / p[1] * 100, 1);
        return N(R`Skriv $\dfrac{${p[0]}}{${p[1]}}$ i procent avrundat till en decimal.`, v, ['Dela täljaren med nämnaren och multiplicera med 100.'], [R`$${p[0]} / ${p[1]} \approx ${num(H.round(p[0] / p[1], 4))}$`, R`$\approx ${num(v)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var a = pick([[1, 4], [1, 5], [3, 10], [2, 5]]), p = pick([10, 20, 25, 50]), n = 200;
        var s = n * a[0] / a[1] + n * p / 100;
        return N(R`Av $${n}$ elever spelar $\frac{${a[0]}}{${a[1]}}$ fotboll och $${p}\,\%$ spelar handboll. Ingen spelar båda. Hur många spelar fotboll eller handboll?`, s, ['Räkna ut varje grupp för sig.'], [R`Fotboll: $${n} \cdot \frac{${a[0]}}{${a[1]}} = ${n * a[0] / a[1]}$`, R`Handboll: $${num(p / 100)} \cdot ${n} = ${n * p / 100}$`, R`Totalt: $${s}$`]); },
      function () { var p = pick([0.5, 0.25, 0.2, 0.1]), pcs = p * 100;
        return M(R`Stämmer det att $${num(p)}\,\%$ är samma sak som $${num(pcs)}\,\%$?`, JN, 1, ['Vad är $' + num(p) + '$ i procent?'], [R`$${num(p)}\,\% = ${num(p / 100)}$, medan $${num(p)} = ${num(pcs)}\,\%$.`, 'Påståendet stämmer alltså inte.'], true); }
    ]
  });

  /* ===== Procent av ===== */
  Plugga.nivaer('ak7/procent/procent-av', {
    E: [
      function () { var p = pick([10, 20, 50]), n = rnd(2, 30) * 10;
        return N(R`Beräkna $${p}\,\%$ av $${n}$.`, p * n / 100, [p === 50 ? '50 % är hälften.' : p === 10 ? '10 % är en tiondel.' : '20 % är två tiondelar.'], [R`$${num(p / 100)} \cdot ${n} = ${p * n / 100}$`]); },
      function () { var n = rnd(2, 40) * 4;
        return N(R`Hur mycket är $25\,\%$ av $${n}$ kr?`, n / 4, ['25 % är en fjärdedel.'], [R`$${n} / 4 = ${n / 4}$ kr`], { efter: 'kr' }); },
      function () { var p = pick([5, 10, 15, 20, 30]), n = rnd(4, 30) * 20;
        return N(R`En tröja kostar $${n}$ kr. Den sänks med $${p}\,\%$. Hur många kronor billigare blir den?`, p * n / 100, ['Räkna ut ' + p + ' % av priset.'], [R`$${num(p / 100)} \cdot ${n} = ${p * n / 100}$ kr`], { efter: 'kr' }); },
      function () { var p = pick([1, 2, 3, 4, 5]), n = rnd(2, 30) * 100;
        return N(R`På ett sparkonto finns $${n}$ kr. Räntan är $${p}\,\%$ per år. Hur mycket ränta blir det på ett år?`, p * n / 100, ['1 % är en hundradel av beloppet.'], [R`$1\,\%$ av $${n}$ kr är $${n / 100}$ kr, så $${p}\,\%$ är $${p * n / 100}$ kr.`], { efter: 'kr' }); }
    ],
    C: [
      function () { var p = pick([10, 20, 25, 30, 40]), n = rnd(4, 30) * 20, s = n - p * n / 100;
        return N(R`En jacka kostar $${n}$ kr. På rean sänks priset med $${p}\,\%$. Vad kostar jackan på rean?`, s, ['Räkna ut sänkningen och dra bort den.'], [R`Sänkning: $${num(p / 100)} \cdot ${n} = ${p * n / 100}$ kr`, R`Nytt pris: $${n} - ${p * n / 100} = ${s}$ kr`], { efter: 'kr' }); },
      function () { var p = pick([10, 20, 25, 50]), del = rnd(2, 30) * (100 / p > 4 ? 1 : 2), hel = del * 100 / p;
        return N(R`$${p}\,\%$ av ett tal är $${del}$. Vilket är talet?`, hel, ['Hur många gånger ryms ' + p + ' % i 100 %?'], [R`$100 / ${p} = ${100 / p}$`, R`Talet är $${del} \cdot ${100 / p} = ${hel}$`]); },
      function () { var p = pick([10, 15, 20, 25]), n = rnd(5, 40) * 20, s = n + p * n / 100;
        return N(R`En lön på $${n}$ kr höjs med $${p}\,\%$. Vad blir den nya lönen?`, s, ['Räkna ut höjningen och lägg till den.'], [R`Höjning: $${p * n / 100}$ kr`, R`Ny lön: $${n} + ${p * n / 100} = ${s}$ kr`], { efter: 'kr' }); },
      function () { var p = pick([12, 18, 35, 64, 85]), n = pick([200, 300, 400, 500]);
        return N(R`$${p}\,\%$ av $${n}$ elever har en cykel. Hur många har ingen cykel?`, n - p * n / 100, ['Hur många procent har ingen cykel?'], [R`Ingen cykel: $100\,\% - ${p}\,\% = ${100 - p}\,\%$`, R`$${num((100 - p) / 100)} \cdot ${n} = ${n - p * n / 100}$`]); }
    ],
    A: [
      function () { var n = rnd(5, 20) * 100;
        return N(R`Ett pris på $${n}$ kr höjs först med $10\,\%$ och sänks sedan med $10\,\%$. Vad blir priset?`, H.round(n * 1.1 * 0.9, 2), ['Den andra procentsatsen räknas på det nya priset.'], [R`Efter höjning: $${n} \cdot 1{,}1 = ${num(n * 1.1)}$ kr`, R`Efter sänkning: $${num(n * 1.1)} \cdot 0{,}9 = ${num(H.round(n * 1.1 * 0.9, 2))}$ kr`, 'Priset blir alltså lägre än från början.'], { efter: 'kr', format: TAL }); },
      function () { var a = pick([20, 30, 40]), b = pick([10, 20, 25]), n = 400;
        var s = n * (100 - a) / 100 * b / 100;
        return N(R`Av $${n}$ elever åker $${a}\,\%$ buss. Av de övriga cyklar $${b}\,\%$. Hur många cyklar?`, s, ['Räkna först ut hur många som inte åker buss.', b + ' % räknas av de övriga, inte av alla.'], [R`Inte buss: $${n} - ${num(a / 100)} \cdot ${n} = ${n * (100 - a) / 100}$`, R`Cyklar: $${num(b / 100)} \cdot ${n * (100 - a) / 100} = ${num(s)}$`]); },
      function () { var p = pick([20, 25, 50]), ny = rnd(4, 20) * 30, gammal = ny / (1 + p / 100);
        if (gammal !== Math.round(gammal)) { p = 50; gammal = ny / 1.5; }
        return N(R`Efter en höjning med $${p}\,\%$ kostar en vara $${ny}$ kr. Vad kostade den före höjningen?`, H.round(gammal, 2), [R`Det nya priset är $${100 + p}\,\%$ av det gamla.`, R`Dela med $${num(1 + p / 100)}$.`], [R`$${num(1 + p / 100)} \cdot \text{gamla priset} = ${ny}$`, R`Gamla priset $= ${ny} / ${num(1 + p / 100)} = ${num(H.round(gammal, 2))}$ kr`], { efter: 'kr', format: TAL }); },
      function () { var a = pick([20, 30, 40]), b = pick([20, 30, 40]);
        var s = 100 - (100 - a) * (100 - b) / 100;
        return M(R`En vara sänks först med $${a}\,\%$ och sedan med $${b}\,\%$. Är det samma sak som en sänkning med $${a + b}\,\%$?`, JN, 1, ['Den andra sänkningen räknas på ett lägre pris.'], [R`Kvar efter båda: $${num((100 - a) / 100)} \cdot ${num((100 - b) / 100)} = ${num((100 - a) * (100 - b) / 10000)}$`, R`Det är en sänkning med $${num(s)}\,\%$, inte $${a + b}\,\%$.`], true); }
    ]
  });

  /* ===== Andel ===== */
  Plugga.nivaer('ak7/procent/andel', {
    E: [
      function () { var hel = pick([10, 20, 50, 100]), del = rnd(1, hel - 1);
        return N(R`$${del}$ av $${hel}$ elever är sjuka. Hur många procent är det?`, del * 100 / hel, ['Dela delen med det hela och gör om till procent.'], [R`$\frac{${del}}{${hel}} = ${num(del / hel)} = ${num(del * 100 / hel)}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); },
      function () { var hel = pick([4, 5, 8, 10, 20]), del = rnd(1, hel - 1);
        return N(R`$${del}$ av $${hel}$ bitar är uppätna. Skriv andelen som decimaltal.`, del / hel, ['Andelen är delen delat med det hela.'], [R`$\frac{${del}}{${hel}} = ${num(del / hel)}$`], { format: TAL }); },
      function () { var hel = pick([4, 5, 10]), del = rnd(1, hel - 1);
        return M(R`Vad är andelen om $${del}$ av $${hel}$ är röda?`, [R`$\dfrac{${del}}{${hel}}$`, R`$\dfrac{${hel}}{${del}}$`, R`$\dfrac{${del}}{${hel - del}}$`], 0, ['Andel = delen delat med det hela.'], [R`Andelen är $\frac{${del}}{${hel}}$.`]); },
      function () { var hel = pick([25, 50, 200]), p = pick([10, 20, 40, 60]); while (hel * p % 100) p = pick([10, 20, 40, 60]); // hela burkar
        var del = hel * p / 100;
        return N(R`En klass samlade in $${hel}$ burkar. $${del}$ av dem var läskburkar. Hur många procent var läskburkar?`, p, ['Dela delen med det hela.'], [R`$\frac{${del}}{${hel}} = ${num(p / 100)} = ${p}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); }
    ],
    C: [
      function () { var hel = pick([40, 80, 120, 160]), p = pick([15, 25, 35, 45]), del = hel * p / 100;
        if (del !== Math.round(del)) { p = 25; del = hel / 4; }
        return N(R`I ett lag med $${hel}$ spelare är $${del}$ vänsterfotade. Hur många procent är högerfotade?`, 100 - p, ['Räkna först ut andelen vänsterfotade.', 'Resten är högerfotade.'], [R`Vänster: $\frac{${del}}{${hel}} = ${p}\,\%$`, R`Höger: $100\,\% - ${p}\,\% = ${100 - p}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); },
      function () { var a = rnd(3, 9), b = rnd(3, 9), c = rnd(2, 8), tot = a + b + c;
        return N(R`En påse innehåller $${a}$ röda, $${b}$ gröna och $${c}$ gula godisbitar. Hur stor andel är gröna? Svara i procent, avrundat till heltal.`, Math.round(b * 100 / tot), ['Hur många godisbitar finns det totalt?'], [R`Totalt: $${tot}$`, R`$\frac{${b}}{${tot}} \approx ${num(H.round(b / tot, 4))} \approx ${Math.round(b * 100 / tot)}\,\%$`], { efter: R`$\%$`, tol: 0.5, format: 'Svara med ett heltal (utan procenttecken).' }); },
      function () { var hel = pick([30, 60, 90]), ratt = rnd(hel / 2, hel);
        var p = H.round(ratt * 100 / hel, 1);
        return N(R`På ett prov fick Omar $${ratt}$ av $${hel}$ poäng. Hur många procent är det? Avrunda till en decimal.`, p, ['Dela poängen med maxpoängen.'], [R`$\frac{${ratt}}{${hel}} \approx ${num(H.round(ratt / hel, 4))} \approx ${num(p)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var a1 = pick([12, 15, 18]), h1 = pick([20, 25, 30]), a2 = pick([14, 16, 21]), h2 = pick([28, 32, 35]);
        while (a1 * h2 === a2 * h1) a2++;
        var forsta = a1 / h1 > a2 / h2;
        return M(R`Klass A: $${a1}$ av $${h1}$ elever har husdjur. Klass B: $${a2}$ av $${h2}$. I vilken klass är andelen med husdjur störst?`, ['Klass A', 'Klass B'], forsta ? 0 : 1, ['Jämför andelarna, inte antalen.'], [R`A: $\frac{${a1}}{${h1}} \approx ${num(H.round(a1 / h1 * 100, 1))}\,\%$`, R`B: $\frac{${a2}}{${h2}} \approx ${num(H.round(a2 / h2 * 100, 1))}\,\%$`, R`Störst andel i klass ${forsta ? 'A' : 'B'}.`], true); }
    ],
    A: [
      function () { var hel = pick([20, 25, 40, 50]), del = rnd(2, hel / 2), extra = rnd(1, 5);
        var p = H.round((del + extra) * 100 / (hel + extra), 1);
        return N(R`I en grupp på $${hel}$ personer är $${del}$ under 15 år. Sedan kommer $${extra}$ till, alla under 15. Hur stor andel är nu under 15 år? Svara i procent med en decimal.`, p, ['Både delen och det hela ändras.'], [R`Under 15: $${del + extra}$, totalt: $${hel + extra}$`, R`$\frac{${del + extra}}{${hel + extra}} \approx ${num(p)}\,\%$`], { efter: R`$\%$`, tol: 0.051, format: 'Svara med en decimal (utan procenttecken).' }); },
      function () { var p = pick([20, 25, 40]), del = rnd(3, 12) * (p === 40 ? 2 : 1);
        return N(R`$${del}$ elever är $${p}\,\%$ av en årskurs. Hur många elever går i årskursen?`, del * 100 / p, ['Hur många elever är 1 %?', 'Eller: hur många gånger ryms ' + p + ' % i 100 %?'], [R`$100 / ${p} = ${num(100 / p)}$`, R`$${del} \cdot ${num(100 / p)} = ${del * 100 / p}$`]); },
      function () { var hel = pick([40, 50, 80]), a = rnd(5, 15), b = rnd(5, 15);
        var s = H.round((a + b) * 100 / hel, 2);
        return N(R`I en skolkör med $${hel}$ medlemmar sjunger $${a}$ sopran och $${b}$ alt. Resten sjunger tenor eller bas. Hur många procent sjunger tenor eller bas?`, 100 - s, ['Räkna andelen sopran och alt tillsammans först.'], [R`Sopran + alt: $\frac{${a + b}}{${hel}} = ${num(s)}\,\%$`, R`Tenor eller bas: $100\,\% - ${num(s)}\,\% = ${num(100 - s)}\,\%$`], { efter: R`$\%$`, format: 'Svara med ett tal (utan procenttecken).' }); },
      function () { var a = rnd(2, 5);
        return M(R`I en klass ökar antalet flickor med $${a}$ och antalet pojkar med $${a}$. Andelen flickor var $40\,\%$ före. Vad händer med andelen flickor?`, ['Den ökar', 'Den minskar', 'Den är oförändrad'], 0, ['Prova med en klass på 20 elever: 8 flickor och 12 pojkar.'], [R`Före: $\frac{8}{20} = 40\,\%$. Efter: $\frac{${8 + a}}{${20 + 2 * a}} \approx ${num(H.round((8 + a) * 100 / (20 + 2 * a), 1))}\,\%$`, 'Lika många tillkommer av båda, så andelen dras mot 50 %. Den ökar alltså.'], true); }
    ]
  });

  /* ===== Uttryck ===== */
  Plugga.nivaer('ak7/algebra/uttryck', {
    E: [
      function () { var a = rnd(2, 9), b = rnd(1, 15), x = rnd(1, 9);
        return N(R`Beräkna $${a}x + ${b}$ när $x = ${x}$.`, a * x + b, [R`$${a}x$ betyder $${a} \cdot x$.`], [R`$${a} \cdot ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}$`]); },
      function () { var a = rnd(2, 6), b = rnd(2, 6), x = rnd(2, 8);
        return N(R`Beräkna $${a}(x + ${b})$ när $x = ${x}$.`, a * (x + b), ['Räkna parentesen först.'], [R`$${a}(${x} + ${b}) = ${a} \cdot ${x + b} = ${a * (x + b)}$`]); },
      function () { var p = rnd(5, 20);
        return M(R`En glass kostar $${p}$ kr. Vilket uttryck beskriver priset för $n$ glassar?`, [R`$${p}n$`, R`$${p} + n$`, R`$n - ${p}$`, R`$\dfrac{n}{${p}}$`], 0, ['Hur räknar du ut priset för 3 glassar?'], [R`$n$ glassar kostar $${p} \cdot n = ${p}n$ kr.`]); },
      function () { var x = rnd(2, 9);
        return N(R`Beräkna $x^2 - x$ när $x = ${x}$.`, x * x - x, ['Potensen räknas först.'], [R`$${x}^2 - ${x} = ${x * x} - ${x} = ${x * x - x}$`]); }
    ],
    C: [
      function () { var a = rnd(2, 6), b = rnd(2, 9), x = -rnd(1, 6);
        return N(R`Beräkna $${a}x - ${b}$ när $x = ${x}$.`, a * x - b, ['Sätt det negativa talet inom parentes.'], [R`$${a} \cdot (${x}) - ${b} = ${a * x} - ${b} = ${a * x - b}$`]); },
      function () { var f = rnd(30, 60), k = rnd(10, 25), t = rnd(2, 6);
        return N(R`Ett gym kostar $${f}$ kr i inträde plus $${k}$ kr per timme. Kostnaden blir $${f} + ${k}t$ kr för $t$ timmar. Vad kostar $${t}$ timmar?`, f + k * t, ['Sätt in antalet timmar i uttrycket.'], [R`$${f} + ${k} \cdot ${t} = ${f} + ${k * t} = ${f + k * t}$ kr`], { efter: 'kr' }); },
      function () { var s = rnd(2, 6);
        return M(R`En kvadrat har sidan $s$. Vilket uttryck är omkretsen?`, [R`$4s$`, R`$s^2$`, R`$s + 4$`, R`$2s$`], 0, ['Omkretsen är summan av alla sidor.'], [R`Fyra sidor: $s + s + s + s = 4s$`]); },
      function () { var a = rnd(2, 5), b = rnd(2, 5), x = rnd(1, 5), y = rnd(1, 5);
        return N(R`Beräkna $${a}x + ${b}y$ när $x = ${x}$ och $y = ${y}$.`, a * x + b * y, ['Sätt in båda värdena.'], [R`$${a} \cdot ${x} + ${b} \cdot ${y} = ${a * x} + ${b * y} = ${a * x + b * y}$`]); }
    ],
    A: [
      function () { var a = rnd(2, 6), b = rnd(1, 9), y = a * rnd(2, 8) + b, x = (y - b) / a;
        return N(R`Uttrycket $${a}x + ${b}$ har värdet $${y}$. Vilket värde har $x$?`, x, ['Räkna baklänges.', 'Ta bort ' + b + ' först, dela sedan.'], [R`$${a}x = ${y} - ${b} = ${y - b}$`, R`$x = ${y - b} / ${a} = ${x}$`]); },
      function () { var n = rnd(5, 12);
        return N(R`Figur $n$ i ett mönster består av $3n + 1$ stickor. Hur många stickor har figur $${n}$?`, 3 * n + 1, ['Sätt in figurens nummer.'], [R`$3 \cdot ${n} + 1 = ${3 * n + 1}$`]); },
      function () { var x = rnd(2, 6);
        return M(R`Vilket uttryck har störst värde när $x = ${x}$?`, [R`$x^2$`, R`$2x$`, R`$x + 5$`, R`$\dfrac{x}{2}$`], [x * x, 2 * x, x + 5, x / 2].indexOf(Math.max(x * x, 2 * x, x + 5, x / 2)), ['Räkna ut varje uttryck.'],
          [R`$x^2 = ${x * x}$, $2x = ${2 * x}$, $x + 5 = ${x + 5}$, $\frac{x}{2} = ${num(x / 2)}$`]); },
      function () { var a = rnd(2, 5), b = rnd(2, 5);
        return M(R`Är $${a}(x + ${b})$ och $${a}x + ${b}$ lika för alla $x$?`, JN, 1, ['Prova med $x = 0$.'], [R`$x = 0$: $${a}(0 + ${b}) = ${a * b}$ men $${a} \cdot 0 + ${b} = ${b}$.`, R`De är olika. Rätt är $${a}(x + ${b}) = ${a}x + ${a * b}$.`], true); }
    ]
  });

  /* ===== Förenkla uttryck ===== */
  Plugga.nivaer('ak7/algebra/forenkla', {
    E: [
      function () { var a = rnd(2, 9), b = rnd(2, 9);
        return N(R`Förenkla $${a}x + ${b}x$. Hur många $x$ blir det?`, a + b, ['Termer med $x$ kan läggas ihop.'], [R`$${a}x + ${b}x = ${a + b}x$`], { etikett: R`Antal $x$:` }); },
      function () { var a = rnd(5, 12), b = rnd(1, a - 1);
        return N(R`Förenkla $${a}a - ${b}a$. Hur många $a$ blir det?`, a - b, ['Dra bort antalet $a$.'], [R`$${a}a - ${b}a = ${a - b}a$`], { etikett: R`Antal $a$:` }); },
      function () { var a = rnd(2, 6), b = rnd(1, 9), c = rnd(2, 6), d = rnd(1, 9);
        return { q: R`Förenkla $${a}x + ${b} + ${c}x + ${d}$ och skriv som $ax + b$.`, svar: [{ etikett: '$a =$', v: a + c }, { etikett: '$b =$', v: b + d }], format: 'Fyll i talen a och b.', tips: ['Lägg ihop $x$-termerna för sig och talen för sig.'], losning: steg([R`$x$-termer: $${a}x + ${c}x = ${a + c}x$`, R`Tal: $${b} + ${d} = ${b + d}$`, R`Svar: $${a + c}x + ${b + d}$`]) }; },
      function () { var a = rnd(2, 6), b = rnd(2, 6);
        return M(R`Vilket uttryck är lika med $${a}x + ${b}y + x$?`, [R`$${a + 1}x + ${b}y$`, R`$${a + b + 1}xy$`, R`$${a}x + ${b + 1}y$`, R`$${a + b}x$`], 0, ['Bara termer av samma sort kan läggas ihop.'], [R`$${a}x + x = ${a + 1}x$, $y$-termen står kvar: $${a + 1}x + ${b}y$`]); }
    ],
    C: [
      function () { var a = rnd(2, 6), b = nz(-7, 7), c = rnd(2, 6);
        return { q: R`Förenkla $${a}(x ${sgn(b)} ${Math.abs(b)}) + ${c}x$ och skriv som $ax + b$.`, svar: [{ etikett: '$a =$', v: a + c }, { etikett: '$b =$', v: a * b }], format: 'Fyll i talen a och b.', tips: ['Multiplicera in i parentesen först.'], losning: steg([R`$${a}(x ${sgn(b)} ${Math.abs(b)}) = ${a}x ${sgn(a * b)} ${Math.abs(a * b)}$`, R`$${a}x ${sgn(a * b)} ${Math.abs(a * b)} + ${c}x = ${a + c}x ${sgn(a * b)} ${Math.abs(a * b)}$`]) }; },
      function () { var a = rnd(4, 9), b = rnd(1, 9), c = rnd(2, a - 1), d = rnd(1, 9);
        return { q: R`Förenkla $${a}x + ${b} - ${c}x - ${d}$ och skriv som $ax + b$.`, svar: [{ etikett: '$a =$', v: a - c }, { etikett: '$b =$', v: b - d }], format: 'Fyll i talen a och b.', tips: ['Tecknet framför en term hör till termen.'], losning: steg([R`$${a}x - ${c}x = ${a - c}x$`, R`$${b} - ${d} = ${num(b - d)}$`]) }; },
      function () { var a = rnd(2, 5), b = rnd(2, 5), x = rnd(2, 6);
        return N(R`Förenkla $${a}x + ${b}x - x$ och beräkna sedan värdet när $x = ${x}$.`, (a + b - 1) * x, ['Förenkla först, sätt sedan in värdet.'], [R`$${a}x + ${b}x - x = ${a + b - 1}x$`, R`$${a + b - 1} \cdot ${x} = ${(a + b - 1) * x}$`]); },
      function () { var l = rnd(2, 6), b = rnd(1, 4);
        return { q: R`En rektangel har sidorna $x + ${l}$ och $x + ${b}$. Skriv omkretsen förenklad som $ax + b$.`, svar: [{ etikett: '$a =$', v: 4 }, { etikett: '$b =$', v: 2 * l + 2 * b }], format: 'Fyll i talen a och b.', tips: ['Omkretsen är summan av alla fyra sidor.'], losning: steg([R`$2(x + ${l}) + 2(x + ${b}) = 2x + ${2 * l} + 2x + ${2 * b}$`, R`$= 4x + ${2 * l + 2 * b}$`]) }; }
    ],
    A: [
      function () { var a = rnd(2, 5), b = rnd(1, 6), c = rnd(2, 5), d = rnd(1, 6); while (c === a) c = rnd(2, 5);
        return { q: R`Förenkla $${a}(x + ${b}) - ${c}(x - ${d})$ och skriv som $ax + b$.`, svar: [{ etikett: '$a =$', v: a - c }, { etikett: '$b =$', v: a * b + c * d }], format: 'Fyll i talen a och b.', tips: ['Minustecknet framför parentesen påverkar båda termerna inuti.'], losning: steg([R`$${a}(x + ${b}) = ${a}x + ${a * b}$`, R`$-${c}(x - ${d}) = -${c}x + ${c * d}$`, R`Summa: $${a - c === -1 ? '-' : num(a - c)}x + ${a * b + c * d}$`]) }; },
      function () { var a = rnd(2, 6), b = rnd(3, 6);
        return M(R`Vilket uttryck är lika med $${a}x \cdot ${b}$?`, [R`$${a * b}x$`, R`$${a + b}x$`, R`$${a * b}x^2$`, R`$${a}x + ${b}$`], 0, ['Talen multipliceras, $x$ står kvar en gång.'], [R`$${a}x \cdot ${b} = ${a} \cdot ${b} \cdot x = ${a * b}x$`]); },
      function () { var a = rnd(2, 6);
        return { q: R`Förenkla $x \cdot x + ${a}x + x^2$ och skriv som $ax^2 + bx$.`, svar: [{ etikett: '$a =$', v: 2 }, { etikett: '$b =$', v: a }], format: 'Fyll i talen a och b.', tips: [R`$x \cdot x = x^2$.`], losning: steg([R`$x \cdot x + x^2 = 2x^2$`, R`Svar: $2x^2 + ${a}x$`]) }; },
      function () { var n = rnd(3, 6);
        return { q: R`Tre på varandra följande heltal är $n$, $n + 1$ och $n + 2$. Skriv deras summa förenklad som $an + b$.`, svar: [{ etikett: '$a =$', v: 3 }, { etikett: '$b =$', v: 3 }], format: 'Fyll i talen a och b.', tips: ['Lägg ihop alla tre uttrycken.'], losning: steg([R`$n + (n + 1) + (n + 2) = 3n + 3$`, R`Summan är alltid delbar med $3$, eftersom $3n + 3 = 3(n + 1)$.`]) }; }
    ]
  });

  /* ===== Ekvationer ===== */
  Plugga.nivaer('ak7/algebra/ekvationer', {
    E: [
      function () { var x = rnd(1, 20), b = rnd(1, 20);
        return N(R`Lös ekvationen $x + ${b} = ${x + b}$.`, x, ['Subtrahera ' + b + ' på båda sidor.'], [R`$x = ${x + b} - ${b} = ${x}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 9), x = rnd(1, 12);
        return N(R`Lös ekvationen $${a}x = ${a * x}$.`, x, ['Dela båda sidor med ' + a + '.'], [R`$x = ${a * x} / ${a} = ${x}$`], { etikett: '$x =$' }); },
      function () { var x = rnd(1, 20), b = rnd(1, 9);
        return N(R`Lös ekvationen $x - ${b} = ${x - b}$.`, x, ['Addera ' + b + ' på båda sidor.'], [R`$x = ${x - b} + ${b} = ${x}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(2, 6), x = rnd(2, 10);
        return N(R`Lös ekvationen $\dfrac{x}{${a}} = ${x}$.`, a * x, ['Multiplicera båda sidor med ' + a + '.'], [R`$x = ${x} \cdot ${a} = ${a * x}$`], { etikett: '$x =$' }); }
    ],
    C: [
      function () { var a = rnd(3, 7), c = rnd(1, a - 2), x = nz(-6, 9), b = rnd(1, 12), d = (a - c) * x + b;
        return N(R`Lös ekvationen $${a}x + ${b} = ${c === 1 ? '' : c}x + ${num(d)}$.`, x, ['Samla $x$-termerna på vänster sida.', 'Samla talen på höger sida.'], [R`$${a}x - ${c === 1 ? '' : c}x = ${num(d)} - ${b}$`, R`$${a - c}x = ${num(d - b)}$`, R`$x = ${num(x)}$`], { etikett: '$x =$' }); },
      function () { var p = rnd(8, 25), n = rnd(3, 9), extra = rnd(10, 40);
        return N(R`Sara köper $${n}$ biljetter och betalar en avgift på $${extra}$ kr. Totalt kostar det $${n * p + extra}$ kr. Ställ upp en ekvation och räkna ut vad en biljett kostar.`, p, ['Kalla priset för $x$: $' + n + 'x + ' + extra + ' = ' + (n * p + extra) + '$.'], [R`$${n}x + ${extra} = ${n * p + extra}$`, R`$${n}x = ${n * p}$`, R`$x = ${p}$ kr`], { efter: 'kr' }); },
      function () { var a = rnd(2, 5), b = rnd(1, 6), x = rnd(1, 8);
        return N(R`Lös ekvationen $${a}(x - ${b}) = ${a * (x - b)}$.`, x, ['Dela först båda sidor med ' + a + ', eller multiplicera in.'], [R`$x - ${b} = ${num(x - b)}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var x = rnd(5, 30);
        return N(R`När man adderar $7$ till ett tal och multiplicerar summan med $2$ blir det $${2 * (x + 7)}$. Vilket är talet?`, x, ['Skriv ekvationen $2(x + 7) = ' + 2 * (x + 7) + '$.'], [R`$2(x + 7) = ${2 * (x + 7)}$`, R`$x + 7 = ${x + 7}$`, R`$x = ${x}$`]); }
    ],
    A: [
      function () { var x = rnd(2, 12), a = rnd(2, 4), b = rnd(1, 9), c = rnd(2, 4);
        var rhs = (a * x + b) / c; if (rhs !== Math.round(rhs)) { b += c - ((a * x + b) % c); rhs = (a * x + b) / c; }
        return N(R`Lös ekvationen $\dfrac{${a}x + ${b}}{${c}} = ${rhs}$.`, x, ['Multiplicera båda sidor med ' + c + ' först.'], [R`$${a}x + ${b} = ${rhs * c}$`, R`$${a}x = ${rhs * c - b}$`, R`$x = ${x}$`], { etikett: '$x =$' }); },
      function () { var x = rnd(3, 15);
        return N(R`Summan av tre på varandra följande heltal är $${3 * x + 3}$. Vilket är det minsta talet?`, x, ['Kalla det minsta talet $n$. Skriv summan med $n$.'], [R`$n + (n + 1) + (n + 2) = 3n + 3$`, R`$3n + 3 = ${3 * x + 3}$`, R`$n = ${x}$`]); },
      function () { var b = rnd(5, 15), x = rnd(20, 60), s = x + b + 2 * x;
        return N(R`Anna, Bo och Cia har tillsammans $${s}$ kr. Bo har $${b}$ kr mer än Anna, och Cia har dubbelt så mycket som Anna. Hur mycket har Anna?`, x, ['Kalla Annas pengar för $x$. Skriv de andras med $x$.'], [R`Bo: $x + ${b}$, Cia: $2x$`, R`$x + x + ${b} + 2x = ${s}$`, R`$4x = ${s - b}$, $x = ${x}$`], { efter: 'kr' }); },
      function () { var a = rnd(2, 5);
        return M(R`Hur många lösningar har ekvationen $${a}x + 1 = ${a}x + 3$?`, ['Ingen lösning', 'Exakt en', 'Oändligt många'], 0, ['Vad händer om du drar bort ' + a + 'x från båda sidor?'], [R`Dra bort $${a}x$: $1 = 3$, vilket aldrig stämmer.`, 'Ekvationen saknar lösning.'], true); }
    ]
  });

  /* ===== Vinklar ===== */
  Plugga.nivaer('ak7/geometri/vinklar', {
    E: [
      function () { var a = rnd(20, 160);
        return N(R`Två sidovinklar bildar en rak linje. Den ena är $${a}^\circ$. Hur stor är den andra?`, 180 - a, ['Sidovinklar är tillsammans 180°.'], [R`$180^\circ - ${a}^\circ = ${180 - a}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var a = rnd(10, 80);
        return N(R`En rät vinkel delas i två delar. Den ena delen är $${a}^\circ$. Hur stor är den andra?`, 90 - a, ['En rät vinkel är 90°.'], [R`$90^\circ - ${a}^\circ = ${90 - a}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var v = rnd(5, 175), typ = v < 90 ? 0 : v === 90 ? 1 : 2;
        return M(R`Vilken sorts vinkel är $${v}^\circ$?`, ['Spetsig', 'Rät', 'Trubbig'], typ, ['Jämför med 90°.'], [R`$${v}^\circ$ är ${['mindre än', 'lika med', 'större än'][typ]} $90^\circ$, så vinkeln är ${['spetsig', 'rät', 'trubbig'][typ]}.`], true); },
      function () { var a = rnd(30, 150);
        return N(R`Två linjer korsar varandra. En av vinklarna är $${a}^\circ$. Hur stor är vertikalvinkeln mitt emot?`, a, ['Vertikalvinklar är lika stora.'], [R`Vertikalvinkeln är också $${a}^\circ$.`], { efter: R`$^\circ$` }); }
    ],
    C: [
      function () { var a = rnd(30, 75);
        return N(R`En likbent triangel har toppvinkeln $${180 - 2 * a}^\circ$. Hur stor är var och en av basvinklarna?`, a, ['Basvinklarna är lika stora.', 'Vinkelsumman i en triangel är 180°.'], [R`$180^\circ - ${180 - 2 * a}^\circ = ${2 * a}^\circ$`, R`$${2 * a}^\circ / 2 = ${a}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var x = rnd(15, 50);
        return N(R`Vinklarna i en triangel är $x$, $2x$ och $${180 - 3 * x}^\circ$. Vad är $x$?`, x, ['Vinkelsumman är 180°.'], [R`$x + 2x + ${180 - 3 * x} = 180$`, R`$3x = ${3 * x}$`, R`$x = ${x}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var a = rnd(40, 140);
        return N(R`Två parallella linjer skärs av en tredje linje. En av vinklarna vid den första korsningen är $${a}^\circ$. Hur stor är den motsvarande vinkeln (likbelägna vinkeln) vid den andra korsningen?`, a, ['Likbelägna vinklar vid parallella linjer är lika stora.'], [R`Likbelägna vinklar är lika: $${a}^\circ$.`], { efter: R`$^\circ$` }); },
      function () { var a = rnd(60, 130), b = rnd(60, 130), c = rnd(Math.max(30, 190 - a - b), Math.min(170, 330 - a - b));
        return N(R`Tre av vinklarna i en fyrhörning är $${a}^\circ$, $${b}^\circ$ och $${c}^\circ$. Hur stor är den fjärde?`, 360 - a - b - c, ['Vinkelsumman i en fyrhörning är 360°.'], [R`$360^\circ - ${a}^\circ - ${b}^\circ - ${c}^\circ = ${360 - a - b - c}^\circ$`], { efter: R`$^\circ$` }); }
    ],
    A: [
      function () { var n = pick([5, 6, 8, 10]);
        return N(R`Hur stor är vinkelsumman i en ${{ 5: 'femhörning', 6: 'sexhörning', 8: 'åttahörning', 10: 'tiohörning' }[n]}?`, (n - 2) * 180, ['Dela månghörningen i trianglar från ett hörn.', 'En n-hörning kan delas i n − 2 trianglar.'], [R`$${n} - 2 = ${n - 2}$ trianglar`, R`$${n - 2} \cdot 180^\circ = ${(n - 2) * 180}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var n = pick([5, 6, 8, 9, 10, 12]);
        return N(R`Hur stor är varje vinkel i en regelbunden ${n}-hörning?`, (n - 2) * 180 / n, ['Räkna först ut vinkelsumman.', 'Alla vinklar är lika stora.'], [R`Vinkelsumma: $${n - 2} \cdot 180^\circ = ${(n - 2) * 180}^\circ$`, R`$${(n - 2) * 180}^\circ / ${n} = ${num((n - 2) * 180 / n)}^\circ$`], { efter: R`$^\circ$`, format: TAL }); },
      function () { var a = rnd(25, 70), b = rnd(25, 70);
        return N(R`I en triangel är två vinklar $${a}^\circ$ och $${b}^\circ$. Hur stor är yttervinkeln vid det tredje hörnet?`, a + b, ['Räkna ut den tredje vinkeln, och sedan sidovinkeln till den.', 'Eller: yttervinkeln är lika med summan av de två andra vinklarna.'], [R`Tredje vinkeln: $180^\circ - ${a}^\circ - ${b}^\circ = ${180 - a - b}^\circ$`, R`Yttervinkel: $180^\circ - ${180 - a - b}^\circ = ${a + b}^\circ$`], { efter: R`$^\circ$` }); },
      function () { var a = rnd(91, 120);
        return M(R`Kan en triangel ha två vinklar som båda är $${a}^\circ$?`, JN, 1, ['Vad blir summan av de två vinklarna?'], [R`$2 \cdot ${a}^\circ = ${2 * a}^\circ > 180^\circ$`, 'Vinkelsumman i en triangel är bara 180°, så det går inte.'], true); }
    ]
  });

  /* ===== Omkrets och area ===== */
  Plugga.nivaer('ak7/geometri/omkrets-area', {
    E: [
      function () { var s = rnd(2, 15);
        return N(R`En kvadrat har sidan $${s}$ cm. Vad är arean?`, s * s, ['Arean är sida gånger sida.'], [R`$${s} \cdot ${s} = ${s * s}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$` }); },
      function () { var s = rnd(2, 25);
        return N(R`En kvadrat har sidan $${s}$ cm. Vad är omkretsen?`, 4 * s, ['Omkretsen är alla fyra sidorna tillsammans.'], [R`$4 \cdot ${s} = ${4 * s}$ cm`], { efter: 'cm' }); },
      function () { var a = rnd(3, 12), b = rnd(3, 12), c = rnd(Math.abs(a - b) + 1, a + b - 1);
        return N(R`En triangel har sidorna $${a}$ cm, $${b}$ cm och $${c}$ cm. Vad är omkretsen?`, a + b + c, ['Lägg ihop sidorna.'], [R`$${a} + ${b} + ${c} = ${a + b + c}$ cm`], { efter: 'cm' }); },
      function () { var b = rnd(2, 12) * 2, h = rnd(2, 12);
        return N(R`En triangel har basen $${b}$ cm och höjden $${h}$ cm. Vad är arean?`, b * h / 2, ['Arean är bas gånger höjd delat med 2.'], [R`$\frac{${b} \cdot ${h}}{2} = ${b * h / 2}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$` }); }
    ],
    C: [
      function () { var b = rnd(3, 15), A = b * rnd(2, 12);
        return N(R`En rektangel har arean $${A}\ \text{cm}^2$ och längden $${b}$ cm. Hur bred är den?`, A / b, ['Arean är längd gånger bredd. Räkna baklänges.'], [R`$\text{bredd} = ${A} / ${b} = ${A / b}$ cm`], { efter: 'cm' }); },
      function () { var l = rnd(4, 20), o = 2 * l + 2 * rnd(2, 15), b = (o - 2 * l) / 2;
        return N(R`En rektangel har omkretsen $${o}$ cm och längden $${l}$ cm. Hur bred är den?`, b, ['Två längder och två bredder blir omkretsen.'], [R`$2 \cdot ${l} = ${2 * l}$`, R`$${o} - ${2 * l} = ${o - 2 * l}$, delat på två bredder: $${b}$ cm`], { efter: 'cm' }); },
      function () { var a = rnd(4, 10), b = rnd(2, 6), c = rnd(2, a - 1), d = rnd(2, 6);
        return N(R`En L-formad figur består av en rektangel $${a}$ cm × $${b}$ cm och en rektangel $${c}$ cm × $${d}$ cm som sitter ihop utan att överlappa. Vad är den totala arean?`, a * b + c * d, ['Räkna ut varje rektangel för sig och lägg ihop.'], [R`$${a} \cdot ${b} = ${a * b}$ och $${c} \cdot ${d} = ${c * d}$`, R`Totalt: $${a * b + c * d}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$` }); },
      function () { var a = rnd(4, 12), b = rnd(3, 9), h = rnd(2, 8);
        if ((a + b) * h % 2) h++;
        return N(R`Ett parallelltrapets har de parallella sidorna $${a}$ cm och $${b}$ cm och höjden $${h}$ cm. Vad är arean?`, (a + b) * h / 2, ['Arean är medelvärdet av de parallella sidorna gånger höjden.'], [R`$\frac{(${a} + ${b}) \cdot ${h}}{2} = \frac{${(a + b) * h}}{2} = ${(a + b) * h / 2}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$` }); }
    ],
    A: [
      function () { var s = rnd(2, 6);
        return N(R`En kvadrats sida fördubblas från $${s}$ cm till $${2 * s}$ cm. Hur många gånger större blir arean?`, 4, ['Räkna ut arean före och efter.'], [R`Före: $${s * s}\ \text{cm}^2$, efter: $${4 * s * s}\ \text{cm}^2$`, R`$${4 * s * s} / ${s * s} = 4$`]); },
      function () { var o = 4 * rnd(3, 12), s = o / 4;
        return N(R`En kvadrat har omkretsen $${o}$ cm. Vad är arean?`, s * s, ['Ta reda på sidans längd först.'], [R`Sida: $${o} / 4 = ${s}$ cm`, R`Area: $${s} \cdot ${s} = ${s * s}\ \text{cm}^2$`], { efter: R`$\text{cm}^2$` }); },
      function () { var A = rnd(4, 12) * 2, b = rnd(2, 6) * 2, h = A * 2 / b;
        while (h !== Math.round(h)) { b = rnd(2, 6) * 2; h = A * 2 / b; }
        return N(R`En triangel har arean $${A}\ \text{cm}^2$ och basen $${b}$ cm. Hur hög är den?`, h, ['Arean är bas gånger höjd delat med 2.', 'Multiplicera arean med 2 först.'], [R`$b \cdot h = 2 \cdot ${A} = ${2 * A}$`, R`$h = ${2 * A} / ${b} = ${num(h)}$ cm`], { efter: 'cm', format: TAL }); },
      function () { var l = rnd(5, 12), b = rnd(3, l - 1), r = rnd(1, b - 1);
        return N(R`Ur en rektangel som är $${l}$ cm × $${b}$ cm klipps en kvadrat med sidan $${r}$ cm bort i ett hörn. Vad blir omkretsen av figuren som är kvar?`, 2 * l + 2 * b, ['Rita figuren. Vad händer med kanterna vid hörnet?', 'Två kanter blir kortare, men två nya kanter tillkommer.'], [R`De två nya kanterna är lika långa som bitarna som försvann.`, R`Omkretsen blir alltså densamma: $2 \cdot ${l} + 2 \cdot ${b} = ${2 * l + 2 * b}$ cm`], { efter: 'cm' }); }
    ]
  });

  /* ===== Enheter ===== */
  Plugga.nivaer('ak7/geometri/enheter', {
    E: [
      function () { var m = rnd(2, 50);
        return N(R`Hur många centimeter är $${m}$ meter?`, m * 100, ['1 m = 100 cm.'], [R`$${m} \cdot 100 = ${m * 100}$ cm`], { efter: 'cm' }); },
      function () { var g = rnd(1, 9) * 500;
        return N(R`Hur många kilogram är $${g}$ gram?`, g / 1000, ['1 kg = 1000 g.'], [R`$${g} / 1000 = ${num(g / 1000)}$ kg`], { efter: 'kg', format: TAL }); },
      function () { var l = rnd(2, 9);
        return N(R`Hur många deciliter är $${l}$ liter?`, l * 10, ['1 l = 10 dl.'], [R`$${l} \cdot 10 = ${l * 10}$ dl`], { efter: 'dl' }); },
      function () { var mm = rnd(11, 99) * 10;
        return N(R`Hur många centimeter är $${mm}$ mm?`, mm / 10, ['1 cm = 10 mm.'], [R`$${mm} / 10 = ${mm / 10}$ cm`], { efter: 'cm' }); }
    ],
    C: [
      function () { var km = rnd(11, 99) / 10;
        return N(R`Hur många meter är $${num(km)}$ km?`, H.round(km * 1000, 4), ['1 km = 1000 m.'], [R`$${num(km)} \cdot 1000 = ${num(H.round(km * 1000, 4))}$ m`], { efter: 'm', format: TAL }); },
      function () { var h = rnd(1, 3), m = rnd(5, 55);
        return N(R`Hur många minuter är $${h}$ h och $${m}$ min?`, h * 60 + m, ['1 h = 60 min.'], [R`$${h} \cdot 60 + ${m} = ${h * 60 + m}$ min`], { efter: 'min' }); },
      function () { var a = rnd(2, 9) * 100, b = rnd(1, 9) / 10;
        return N(R`Beräkna $${a}$ g $+ ${num(b)}$ kg. Svara i gram.`, a + b * 1000, ['Gör om till samma enhet först.'], [R`$${num(b)}$ kg $= ${b * 1000}$ g`, R`$${a} + ${b * 1000} = ${a + b * 1000}$ g`], { efter: 'g' }); },
      function () { var ml = rnd(2, 9) * 250, n = rnd(2, 6);
        return N(R`Ett glas rymmer $${ml}$ ml. Hur många liter är $${n}$ sådana glas?`, ml * n / 1000, ['Räkna ut den totala volymen i ml först.', '1 l = 1000 ml.'], [R`$${n} \cdot ${ml} = ${n * ml}$ ml`, R`$${n * ml} / 1000 = ${num(n * ml / 1000)}$ l`], { efter: 'l', format: TAL }); }
    ],
    A: [
      function () { var s = rnd(2, 9) * 100, t = rnd(2, 6);
        return N(R`En cyklist cyklar $${s}$ m på $${t}$ minuter. Hur många km/h är det? Avrunda till en decimal.`, H.round(s / t * 60 / 1000, 1), ['Räkna ut hur långt cyklisten kommer på 60 minuter.', 'Gör om till km.'], [R`På en minut: $${s} / ${t} = ${num(H.round(s / t, 3))}$ m`, R`På en timme: $${num(H.round(s / t * 60, 2))}$ m $\approx ${num(H.round(s / t * 60 / 1000, 1))}$ km`], { efter: 'km/h', tol: 0.051, format: 'Svara med en decimal.' }); },
      function () { var v = H.shuffle([['$1{,}2$ m', 120], ['$95$ cm', 95], ['$1100$ mm', 110], ['$0{,}013$ km', 1300]]);
        var max = v.reduce(function (m, x) { return x[1] > m[1] ? x : m; });
        return M('Vilken längd är störst?', v.map(function (x) { return x[0]; }), v.indexOf(max), ['Gör om alla till samma enhet, till exempel cm.'], [R`$1{,}2$ m $= 120$ cm, $1100$ mm $= 110$ cm, $0{,}013$ km $= 13$ m $= 1300$ cm`, R`Störst är $0{,}013$ km.`]); },
      function () { var start = rnd(7, 10), m1 = pick([0, 15, 30, 45]), d = rnd(70, 200);
        var slutMin = start * 60 + m1 + d, h = Math.floor(slutMin / 60), m = slutMin % 60;
        return { q: R`Ett tåg går klockan $${start}{:}${m1 < 10 ? '0' + m1 : m1}$ och resan tar $${d}$ minuter. När kommer tåget fram?`, svar: [{ etikett: 'timme', v: h }, { etikett: 'minut', v: m }], format: 'Skriv timme och minut som heltal.', tips: ['Gör om ' + d + ' minuter till timmar och minuter.'], losning: steg([R`$${d}$ min $= ${Math.floor(d / 60)}$ h $${d % 60}$ min`, R`Framme klockan $${h}{:}${m < 10 ? '0' + m : m}$`]) }; },
      function () { var p = rnd(15, 45), g = pick([200, 250, 400, 500]);
        return N(R`Ost kostar $${p * 10}$ kr per kilo. Vad kostar $${g}$ g?`, p * 10 * g / 1000, [R`Hur stor del av ett kilo är $${g}$ g?`], [R`$${g}$ g $= ${num(g / 1000)}$ kg`, R`$${num(g / 1000)} \cdot ${p * 10} = ${num(p * 10 * g / 1000)}$ kr`], { efter: 'kr', format: TAL }); }
    ]
  });

  /* ===== Lägesmått ===== */
  function lista(v) { return v.map(num).join(R`,\ `); }
  function median(v) { var s = v.slice().sort(function (a, b) { return a - b; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  Plugga.nivaer('ak7/statistik/lagesmatt', {
    E: [
      function () { var v = [rnd(1, 10), rnd(1, 10), rnd(1, 10), rnd(1, 10)], s = v[0] + v[1] + v[2] + v[3]; v[3] += (4 - s % 4) % 4; s = v[0] + v[1] + v[2] + v[3];
        return N(R`Beräkna medelvärdet av $${lista(v)}$.`, s / 4, ['Lägg ihop och dela med antalet tal.'], [R`Summa: $${s}$`, R`$${s} / 4 = ${s / 4}$`]); },
      function () { var v = [rnd(1, 20), rnd(1, 20), rnd(1, 20), rnd(1, 20), rnd(1, 20)];
        return N(R`Bestäm medianen av $${lista(v)}$.`, median(v), ['Sortera talen i storleksordning.', 'Medianen är talet i mitten.'], [R`Sorterat: $${lista(v.slice().sort(function (a, b) { return a - b; }))}$`, R`Mitten: $${median(v)}$`]); },
      function () { var t = rnd(1, 9), v = H.shuffle([t, t, t, rnd(10, 15), rnd(16, 20), rnd(21, 25)]);
        return N(R`Bestäm typvärdet av $${lista(v)}$.`, t, ['Typvärdet är det värde som förekommer flest gånger.'], [R`$${t}$ förekommer tre gånger.`]); },
      function () { var v = [rnd(1, 30), rnd(1, 30), rnd(1, 30), rnd(1, 30), rnd(1, 30)];
        return N(R`Bestäm variationsbredden för $${lista(v)}$.`, Math.max.apply(null, v) - Math.min.apply(null, v), ['Största värdet minus minsta värdet.'], [R`$${Math.max.apply(null, v)} - ${Math.min.apply(null, v)} = ${Math.max.apply(null, v) - Math.min.apply(null, v)}$`]); }
    ],
    C: [
      function () { var v = [rnd(2, 20), rnd(2, 20), rnd(2, 20), rnd(2, 20), rnd(2, 20), rnd(2, 20)];
        return N(R`Bestäm medianen av $${lista(v)}$.`, median(v), ['Sortera först.', 'Med ett jämnt antal tal är medianen medelvärdet av de två mittersta.'], [R`Sorterat: $${lista(v.slice().sort(function (a, b) { return a - b; }))}$`, R`Medianen: $${num(median(v))}$`], { format: TAL }); },
      function () { var m = rnd(10, 20), n = 4, v = [rnd(5, 25), rnd(5, 25), rnd(5, 25)], x = m * n - v[0] - v[1] - v[2];
        if (x < 0) { m += 10; x = m * n - v[0] - v[1] - v[2]; }
        return N(R`Fyra tal har medelvärdet $${m}$. Tre av dem är $${lista(v)}$. Vilket är det fjärde?`, x, ['Vad måste summan av alla fyra vara?'], [R`Summa: $4 \cdot ${m} = ${4 * m}$`, R`Fjärde: $${4 * m} - ${v[0] + v[1] + v[2]} = ${x}$`]); },
      function () { var v = [rnd(10, 20), rnd(10, 20), rnd(10, 20), rnd(10, 20)], ext = rnd(80, 120), m1 = (v[0] + v[1] + v[2] + v[3]) / 4, all = v.concat([ext]);
        return M(R`Talen $${lista(all)}$. Vilket lägesmått beskriver bäst ett typiskt värde?`, ['Medianen', 'Medelvärdet'], 0, ['Ett tal sticker ut. Hur påverkar det medelvärdet?'], [R`Medelvärdet blir $${num(H.round((m1 * 4 + ext) / 5, 1))}$ eftersom $${ext}$ drar upp det, medan medianen är $${num(median(all))}$.`, 'Medianen påverkas inte av ett extremvärde och beskriver bättre det typiska.'], true); },
      function () { var n = rnd(18, 28), m = rnd(14, 18) + pick([0, 0.5]);
        return N(R`En klass med $${n}$ elever fick i medel $${num(m)}$ poäng på ett prov. Hur många poäng fick klassen sammanlagt?`, n * m, ['Medelvärde = summa / antal.'], [R`Summa $= ${num(m)} \cdot ${n} = ${num(n * m)}$`], { format: TAL }); }
    ],
    A: [
      function () { var n = rnd(4, 8), m = rnd(12, 20), ny = rnd(22, 35);
        return N(R`$${n}$ tal har medelvärdet $${m}$. Talet $${ny}$ läggs till. Vad blir det nya medelvärdet? Avrunda till en decimal.`, H.round((n * m + ny) / (n + 1), 1), ['Räkna ut summan av de gamla talen.'], [R`Gammal summa: $${n} \cdot ${m} = ${n * m}$`, R`Ny summa: $${n * m + ny}$, antal: $${n + 1}$`, R`$${n * m + ny} / ${n + 1} \approx ${num(H.round((n * m + ny) / (n + 1), 1))}$`], { tol: 0.051, format: 'Svara med en decimal.' }); },
      function () { var a = rnd(1, 9), b = a + rnd(1, 5), c = b + rnd(1, 5); c += (3 - (a + b + c) % 3) % 3;
        return N(R`Tre heltal har medianen $${b}$, medelvärdet $${num((a + b + c) / 3)}$ och det minsta talet är $${a}$. Vilket är det största talet?`, c, ['Medianen är det mittersta talet.', 'Använd medelvärdet för att få summan.'], [R`Summa: $3 \cdot ${num((a + b + c) / 3)} = ${a + b + c}$`, R`Största: $${a + b + c} - ${a} - ${b} = ${c}$`]); },
      function () { var na = rnd(10, 15), ma = rnd(12, 16), nb = rnd(10, 15), mb = rnd(17, 20);
        return N(R`Grupp A ($${na}$ elever) har medelvärdet $${ma}$ och grupp B ($${nb}$ elever) har medelvärdet $${mb}$. Vad är medelvärdet för alla tillsammans? Avrunda till en decimal.`, H.round((na * ma + nb * mb) / (na + nb), 1), ['Du kan inte ta medelvärdet av medelvärdena när grupperna är olika stora.', 'Räkna ut den totala summan.'], [R`Summa: $${na} \cdot ${ma} + ${nb} \cdot ${mb} = ${na * ma + nb * mb}$`, R`$${na * ma + nb * mb} / ${na + nb} \approx ${num(H.round((na * ma + nb * mb) / (na + nb), 1))}$`], { tol: 0.051, format: 'Svara med en decimal.' }); },
      function () { var t = rnd(3, 8), n = pick([4, 5]), ja = n === 4, sum = n * (t + 0.5);
        return M(R`Kan medelvärdet av ${n === 4 ? 'fyra' : 'fem'} heltal vara $${t}{,}5$?`, JN, ja ? 0 : 1, ['Medelvärde gånger antal ger summan.', 'Kan summan av heltal bli ett decimaltal?'],
          ja ? [R`Summan måste vara $4 \cdot ${t}{,}5 = ${num(sum)}$, vilket är ett heltal.`, R`Det går, till exempel $${t},\ ${t},\ ${t + 1},\ ${t + 1}$.`]
             : [R`Summan måste vara $5 \cdot ${t}{,}5 = ${num(sum)}$, vilket inte är ett heltal.`, 'Summan av heltal är alltid ett heltal, så det går inte.'], true); }
    ]
  });

  /* ===== Sannolikhet ===== */
  Plugga.nivaer('ak7/statistik/sannolikhet', {
    E: [
      function () { var n = pick([1, 2, 3, 4, 5, 6]);
        return N(R`Du kastar en vanlig tärning. Vad är sannolikheten att få en ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'][n - 1]}?`, 1 / 6, ['Hur många utfall finns det, och hur många är gynnsamma?'], [R`Ett gynnsamt utfall av sex: $P = \frac{1}{6}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 9), b = rnd(2, 9);
        return N(R`En påse har $${r}$ röda och $${b}$ blå kulor. Vad är sannolikheten att dra en röd?`, r / (r + b), ['Antal röda delat med antal kulor totalt.'], [R`$P = \frac{${r}}{${r + b}}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { return M('Du singlar en slant. Vad är sannolikheten för krona?', [R`$\dfrac{1}{2}$`, R`$\dfrac{1}{3}$`, R`$1$`, R`$0$`], 0, ['Det finns två lika troliga utfall.'], [R`Två utfall, ett gynnsamt: $\frac{1}{2}$.`]); },
      function () { var p = pick([0.1, 0.25, 0.3, 0.6, 0.75]);
        return N(R`Sannolikheten att det regnar i morgon är $${num(p)}$. Vad är sannolikheten att det inte regnar?`, H.round(1 - p, 4), ['Sannolikheterna för en händelse och dess motsats är tillsammans 1.'], [R`$1 - ${num(p)} = ${num(H.round(1 - p, 4))}$`], { format: TAL, etikett: '$P =$' }); }
    ],
    C: [
      function () { var n = pick([['ett udda tal', 3], ['ett tal större än 4', 2], ['ett primtal', 3], ['minst 3', 4]]);
        return N(R`Du kastar en tärning. Vad är sannolikheten att få ${n[0]}?`, n[1] / 6, ['Skriv upp vilka utfall som är gynnsamma.'], [R`Gynnsamma: $${n[1]}$ av $6$`, R`$P = \frac{${n[1]}}{6} = ${frac(n[1], 6)}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 8), tot = r + rnd(2, 10), p = r / tot;
        return N(R`I en påse med $${tot}$ kulor är sannolikheten att dra en grön $\frac{${r}}{${tot}}$. Du drar en kula $${tot * 2}$ gånger och lägger tillbaka den varje gång. Hur många gröna kan du förvänta dig?`, 2 * r, ['Förväntat antal = sannolikhet gånger antal försök.'], [R`$\frac{${r}}{${tot}} \cdot ${tot * 2} = ${2 * r}$`]); },
      function () { var r = rnd(2, 6), b = rnd(2, 6), g = rnd(2, 6), tot = r + b + g;
        return N(R`En påse har $${r}$ röda, $${b}$ blå och $${g}$ gula kulor. Vad är sannolikheten att inte dra en blå?`, (r + g) / tot, ['Räkna antalet kulor som inte är blå.'], [R`Inte blå: $${r} + ${g} = ${r + g}$`, R`$P = \frac{${r + g}}{${tot}}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var a = pick([1, 2, 3]), b = pick([4, 5, 6]);
        return M(R`Vilken händelse är mest sannolik när du kastar en tärning?`, [R`Att få minst ${a + 1}`, R`Att få en ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'][b - 1]}`, 'Att få 7'], 0, ['Räkna gynnsamma utfall för varje händelse.'], [R`Minst ${a + 1}: $${6 - a}$ utfall, en ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa'][b - 1]}: $1$ utfall, 7: $0$ utfall.`]); }
    ],
    A: [
      function () { return N(R`Du singlar två slantar. Vad är sannolikheten att få krona på båda?`, 0.25, ['Skriv upp alla möjliga utfall: KK, KC, CK, CC.'], [R`Fyra lika troliga utfall, ett gynnsamt: $P = \frac{1}{4}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var s = pick([7, 6, 8, 5, 9]), cnt = 6 - Math.abs(7 - s);
        return N(R`Du kastar två tärningar och adderar ögonen. Vad är sannolikheten att summan blir $${s}$?`, cnt / 36, ['Det finns 6 · 6 = 36 lika troliga utfall.', 'Räkna de par som ger summan ' + s + '.'], [R`Par med summan $${s}$: $${cnt}$ stycken`, R`$P = \frac{${cnt}}{36} = ${frac(cnt, 36)}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { var r = rnd(2, 5), tot = r + rnd(3, 6);
        return N(R`En påse har $${tot}$ kulor, varav $${r}$ är röda. Du drar en röd kula och lägger den åt sidan. Vad är sannolikheten att nästa kula också är röd?`, (r - 1) / (tot - 1), ['Hur många kulor, och hur många röda, finns kvar?'], [R`Kvar: $${tot - 1}$ kulor, varav $${r - 1}$ röda`, R`$P = \frac{${r - 1}}{${tot - 1}}$`], { format: BRAK, etikett: '$P =$' }); },
      function () { return M('Du har fått fem kronor i rad när du singlat en slant. Vad är sannolikheten för krona på nästa kast?', [R`$\dfrac{1}{2}$`, 'Mindre än 1/2', 'Större än 1/2'], 0, ['Kommer slanten ihåg tidigare kast?'], ['Varje kast är oberoende av de tidigare. Sannolikheten är fortfarande $\\frac{1}{2}$.'], true); }
    ]
  });
})();
