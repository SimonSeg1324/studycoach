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
            teori: R`<p>Den <b>imaginära enheten</b> $i$ är definierad så att $i^2 = -1$. Ett komplext tal skrivs i <b>rektangulär form</b></p>
$$z = a + bi$$
<p>där $a = \operatorname{Re} z$ är <b>realdelen</b> och $b = \operatorname{Im} z$ är <b>imaginärdelen</b>.</p>
<ul><li><b>Addition/subtraktion:</b> räkna realdelar för sig och imaginärdelar för sig. $(2 + 3i) + (4 - i) = 6 + 2i$</li>
<li><b>Multiplikation:</b> multiplicera som vanliga parenteser och byt $i^2$ mot $-1$.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span>$$(2 + 3i)(4 - i) = 8 - 2i + 12i - 3i^2 = 8 + 10i + 3 = 11 + 10i$$</div>
<div class="pl-box"><b>Potenser av i</b>$i^1 = i,\ i^2 = -1,\ i^3 = -i,\ i^4 = 1$, och sedan upprepas mönstret var fjärde steg.</div>`,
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
            teori: R`<p><b>Konjugatet</b> till $z = a + bi$ är $\bar z = a - bi$. Produkten av ett tal och dess konjugat är alltid reell:</p>
$$z \cdot \bar z = (a + bi)(a - bi) = a^2 + b^2$$
<p>För att dividera förlänger du bråket med nämnarens konjugat. Då blir nämnaren reell.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$\frac{5 + i}{1 + i} = \frac{(5 + i)(1 - i)}{(1 + i)(1 - i)} = \frac{5 - 5i + i - i^2}{1 + 1} = \frac{6 - 4i}{2} = 3 - 2i$$</div>`,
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
            teori: R`<p>Talet $z = a + bi$ kan ritas som punkten $(a, b)$ i det <b>komplexa talplanet</b>.</p>
<ul><li><b>Absolutbeloppet</b> $|z| = \sqrt{a^2 + b^2}$ är avståndet till origo.</li>
<li><b>Argumentet</b> $\arg z$ är vinkeln från positiva reella axeln, moturs, till punkten. Rita alltid en figur så att du hamnar i rätt kvadrant.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$z = -2 + 2i$ ligger i andra kvadranten. $|z| = \sqrt{8} = 2\sqrt2$ och $\arg z = 135^\circ$.</p></div>`,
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
            teori: R`<p>Ett komplext tal med beloppet $r$ och argumentet $v$ kan skrivas i <b>polär form</b>:</p>
$$z = r(\cos v + i \sin v)$$
<p>Polär form gör multiplikation och division enkla:</p>
<ul><li>$z_1 z_2$: multiplicera beloppen och <b>addera</b> argumenten.</li><li>$\dfrac{z_1}{z_2}$: dividera beloppen och <b>subtrahera</b> argumenten.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>$2(\cos 40^\circ + i\sin 40^\circ) \cdot 3(\cos 50^\circ + i\sin 50^\circ) = 6(\cos 90^\circ + i\sin 90^\circ) = 6i$</p></div>`,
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
            teori: R`<p>Upprepad multiplikation i polär form ger <b>de Moivres formel</b>:</p>
$$\big(r(\cos v + i\sin v)\big)^n = r^n(\cos nv + i\sin nv)$$
<div class="pl-example"><span class="lbl">Exempel</span><p>$(1 + i)^8$: $|1 + i| = \sqrt2$ och $\arg(1 + i) = 45^\circ$. Då är $(1 + i)^8 = (\sqrt2)^8(\cos 360^\circ + i\sin 360^\circ) = 16$.</p></div>`,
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
            teori: R`<p>Om det blir ett negativt tal under rottecknet i pq-formeln har ekvationen två <b>komplexa</b> lösningar. Använd att $\sqrt{-k} = i\sqrt{k}$ för $k > 0$.</p>
<div class="pl-example"><span class="lbl">Exempel</span>$$x^2 - 4x + 13 = 0 \;\Rightarrow\; x = 2 \pm \sqrt{4 - 13} = 2 \pm \sqrt{-9} = 2 \pm 3i$$</div>
<div class="pl-box"><b>Bra att veta</b>Har en ekvation med reella koefficienter en komplex rot $a + bi$, så är även konjugatet $a - bi$ en rot.</div>`,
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
            teori: R`<p><b>Faktorsatsen:</b> om $p(a) = 0$ så är $(x - a)$ en faktor i polynomet $p(x)$.</p>
<p>Känner du en rot till en tredjegradsekvation kan du dividera bort faktorn $(x - a)$ med <b>polynomdivision</b> och lösa den andragradsekvation som blir kvar.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$x^3 - 6x^2 + 11x - 6 = 0$ har roten $x = 1$. Polynomdivision med $(x - 1)$ ger $x^2 - 5x + 6$, som har rötterna $2$ och $3$. Alla rötter: $1, 2, 3$.</p></div>`,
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
            teori: R`<p>Ett varv är $360^\circ = 2\pi$ radianer. Därför gäller $180^\circ = \pi$ rad.</p>
<ul><li>Grader till radianer: multiplicera med $\dfrac{\pi}{180^\circ}$. $\;60^\circ = \dfrac{\pi}{3}$</li><li>Radianer till grader: multiplicera med $\dfrac{180^\circ}{\pi}$. $\;\dfrac{3\pi}{4} = 135^\circ$</li></ul>`,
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
            teori: R`<p>En trigonometrisk ekvation har oftast <b>oändligt många</b> lösningar, eftersom sinus och cosinus upprepar sig var $360^\circ$.</p>
<ul><li>$\sin x = a$ ger $x = v + n\cdot360^\circ$ eller $x = (180^\circ - v) + n\cdot360^\circ$</li>
<li>$\cos x = a$ ger $x = \pm v + n\cdot360^\circ$</li></ul>
<p>där $v$ är en vinkel med $\sin v = a$ respektive $\cos v = a$, och $n$ är ett heltal.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$\sin x = \frac12$ i intervallet $0^\circ \le x < 360^\circ$: $x = 30^\circ$ eller $x = 150^\circ$.</p></div>`,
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
            teori: R`<p>För kurvan $y = A\sin(kx) + d$ (och likadant för cosinus) gäller:</p>
<ul><li><b>Amplitud:</b> $|A|$, halva avståndet mellan största och minsta värde.</li>
<li><b>Period:</b> $\dfrac{360^\circ}{|k|}$ (eller $\dfrac{2\pi}{|k|}$ i radianer).</li>
<li><b>Jämviktslinje:</b> $y = d$. Största värdet är $d + |A|$ och minsta $d - |A|$.</li></ul>`,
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
            teori: R`<ul><li><b>Trigonometriska ettan:</b> $\sin^2 v + \cos^2 v = 1$</li>
<li><b>Dubbla vinkeln:</b> $\sin 2v = 2\sin v\cos v$ och $\cos 2v = \cos^2 v - \sin^2 v$</li>
<li><b>Additionsformler:</b> $\sin(u + v) = \sin u\cos v + \cos u\sin v$ och $\cos(u + v) = \cos u\cos v - \sin u\sin v$</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span><p>Om $\sin v = \frac35$ och $v$ är spetsig: $\cos v = \sqrt{1 - \frac{9}{25}} = \frac45$, och $\sin 2v = 2\cdot\frac35\cdot\frac45 = \frac{24}{25}$.</p></div>`,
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
            teori: R`<p>För en sammansatt funktion $f(g(x))$ gäller <b>kedjeregeln</b>:</p>
$$\big(f(g(x))\big)' = f'(g(x)) \cdot g'(x)$$
<p>Derivera den yttre funktionen och låt det inre stå kvar, multiplicera sedan med inre derivatan.</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$y = (3x + 1)^5 \Rightarrow y' = 5(3x + 1)^4 \cdot 3 = 15(3x + 1)^4$<br>$y = e^{x^2} \Rightarrow y' = e^{x^2} \cdot 2x$</p></div>`,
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
            teori: R`<p><b>Produktregeln:</b> $\big(f \cdot g\big)' = f' g + f g'$</p>
<p><b>Kvotregeln:</b> $\left(\dfrac{f}{g}\right)' = \dfrac{f' g - f g'}{g^2}$</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$y = x^2 e^x \Rightarrow y' = 2x e^x + x^2 e^x = e^x(x^2 + 2x)$</p></div>`,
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
            teori: R`<table style="border-collapse:collapse"><tbody>
<tr><td style="padding:4px 18px 4px 0">$f(x)$</td><td>$f'(x)$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\ln x$</td><td>$\dfrac{1}{x}$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\sin x$</td><td>$\cos x$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\cos x$</td><td>$-\sin x$</td></tr>
<tr><td style="padding:4px 18px 4px 0">$\tan x$</td><td>$\dfrac{1}{\cos^2 x}$</td></tr>
</tbody></table>
<p>Här mäts $x$ i <b>radianer</b>. Med kedjeregeln: $(\sin kx)' = k\cos kx$.</p>`,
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
            teori: R`<ul><li>En primitiv funktion till $\sin x$ är $-\cos x$.</li><li>En primitiv funktion till $\cos x$ är $\sin x$.</li>
<li>Med en konstant inuti: $\int \cos(kx)\,dx = \frac{\sin(kx)}{k} + C$.</li></ul>
<div class="pl-example"><span class="lbl">Exempel</span>$$\int_0^{\pi} \sin x\,dx = \Big[-\cos x\Big]_0^{\pi} = -\cos\pi + \cos 0 = 1 + 1 = 2$$</div>`,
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
            teori: R`<p>När området under $y = f(x)$ mellan $x = a$ och $x = b$ roterar kring $x$-axeln bildas en kropp med volymen</p>
$$V = \pi \int_a^b \big(f(x)\big)^2\,dx$$
<p>Varje tvärsnitt är en cirkel med radien $f(x)$ och arean $\pi f(x)^2$ (skivmetoden).</p>
<div class="pl-example"><span class="lbl">Exempel</span><p>$y = \sqrt{x}$, $0 \le x \le 4$: $V = \pi\int_0^4 x\,dx = \pi\left[\frac{x^2}{2}\right]_0^4 = 8\pi$.</p></div>`,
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
