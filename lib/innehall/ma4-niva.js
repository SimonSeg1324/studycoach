/* Nivåindelade uppgifter för Matte 4: E (grunder), C (baklänges, textuppgifter) och A (resonemang, flerstegs).
 * Samma upplägg som ak9-niva.js: minst fyra olika uppgiftstyper per nivå, tips i steg som inte avslöjar svaret.
 * De äldre uppgifterna i ma4.js räknas som C-nivå. Laddas efter ma4.js. */
(function () {
  var H = Plugga.H, R = H.R, rnd = H.rnd, nz = H.nz, pick = H.pick, num = H.num, par = H.par, frac = H.frac, steg = H.steg, gcd = H.gcd;
  var HELTAL = 'Svara med ett heltal.', TAL = 'Svara med ett tal. Bråk som 3/4 och decimaltal som 0,75 går bra.';
  var EN_DEC = 'Svara med en decimal.', TVA_DEC = 'Svara med två decimaler.';
  var ZF = 'Fyll i realdelen a och imaginärdelen b i a + bi (skriv 0 om en del saknas).';
  var ROTTER = 'Fyll i lösningarna, i valfri ordning.', GRADER = 'Fyll i lösningarna i grader, i valfri ordning.';
  function uniq(a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }
  function N(q, v, tips, los, o) {
    o = o || {};
    return { q: q, svar: [{ etikett: o.etikett, v: v, tol: o.tol, efter: o.efter }], format: o.format || HELTAL, tips: tips, losning: steg(uniq(los)) };
  }
  function F(q, f, format, tips, los, oordnad) {
    var t = { q: q, svar: f.map(function (x) { return { etikett: x[0], v: x[1], tol: x[2], efter: x[3] }; }), format: format, tips: tips, losning: steg(uniq(los)) };
    if (oordnad) t.oordnad = true;
    return t;
  }
  function M(q, val, ratt, tips, los) { return { q: q, val: val, ratt: ratt, tips: tips, losning: steg(los) }; }
  function Z(q, a, b, tips, los) { return F(q, [['Realdel $a =$', a], ['Imaginärdel $b =$', b]], ZF, tips, los); }
  var JN = ['Ja', 'Nej'];
  function sgn(x) { return x < 0 ? '-' : '+'; }
  function koef(c, v) { return c === 1 ? v : c === -1 ? '-' + v : num(c) + v; }
  function lin(k, m) { return koef(k, 'x') + (m === 0 ? '' : ' ' + sgn(m) + ' ' + num(Math.abs(m))); }
  function kv(a, b, c) { return H.poly([a, b, c]); }
  // komplext tal a + bi i TeX
  function cz(a, b) {
    if (b === 0) return num(a);
    var bs = Math.abs(b) === 1 ? 'i' : num(Math.abs(b)) + 'i';
    if (a === 0) return (b < 0 ? '-' : '') + bs;
    return num(a) + (b < 0 ? ' - ' : ' + ') + bs;
  }
  function eq(p, q) { var f = frac(p, q), g = R`\frac{${p}}{${q}}`; return f === g ? g : (q === 1 || f === String(p / q) ? f : g + ' = ' + f); }
  function bi(b) { return (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i'; }
  function ex(s) { return s.charAt(0) === '-' ? '(' + s + ')' : s; }
  function pz(a, b) { return '(' + cz(a, b) + ')'; }
  function mul(z, w) { return [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]]; }
  function pot(z, n) { var r = [1, 0]; for (var i = 0; i < n; i++) r = mul(r, z); return [Math.round(r[0]), Math.round(r[1])]; }
  function mod360(v) { return ((v % 360) + 360) % 360; }
  function rad(v) { return v * Math.PI / 180; }
  function deg(x) { return x * 180 / Math.PI; }
  function d1(x) { return x.toFixed(1).replace('.', '{,}'); }
  function d2(x) { return x.toFixed(2).replace('.', '{,}'); }
  function pi(k) { return k === 1 ? R`\pi` : k === -1 ? R`-\pi` : (Number.isInteger(k) ? k + R`\pi` : R`\frac{${Math.abs(k * 12) / gcd(k * 12, 12)}\pi}{${12 / gcd(k * 12, 12)}}`.replace(/^/, k < 0 ? '-' : '')); }
  var TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]];
  // exakta värden (grader): cos (i = 0) och sin (i = 1)
  var EX = { 0: ['1', '0'], 30: [R`\frac{\sqrt{3}}{2}`, R`\frac{1}{2}`], 45: [R`\frac{1}{\sqrt{2}}`, R`\frac{1}{\sqrt{2}}`], 60: [R`\frac{1}{2}`, R`\frac{\sqrt{3}}{2}`], 90: ['0', '1'] };
  function exakt(v, i) {
    var r = mod360(v), ref = r <= 90 ? r : r <= 180 ? 180 - r : r <= 270 ? r - 180 : 360 - r;
    var s = EX[ref][i], x = Math.round((i === 0 ? Math.cos(rad(r)) : Math.sin(rad(r))) * 1e9);
    return x < 0 && s !== '0' ? '-' + s : s;
  }

  /* ===== Rektangulär form ===== */
  Plugga.nivaer('ma4/komplexa-tal/rektangular-form', {
    E: [
      function () { var a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9), d = nz(-9, 9);
        return Z(R`Beräkna $${pz(a, b)} + ${pz(c, d)}$.`, a + c, b + d, ['Addera realdelarna för sig och imaginärdelarna för sig.'], [R`Realdel: $${a} + ${par(c)} = ${a + c}$`, R`Imaginärdel: $${b} + ${par(d)} = ${b + d}$`]); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`Vad är imaginärdelen av $z = ${cz(a, b)}$?`, b, ['Imaginärdelen är talet framför i.'], [R`$z = ${cz(a, b)}$ har imaginärdelen $${b}$`], { etikett: R`$\operatorname{Im} z =$` }); },
      function () { var k = nz(-6, 6), a = nz(-6, 6), b = nz(-6, 6); if (k === 1) k = 2;
        return Z(R`Beräkna $${par(k)}${pz(a, b)}$.`, k * a, k * b, ['Multiplicera båda delarna med ' + k + '.'], [R`$${par(k)} \cdot ${par(a)} + ${par(k)} \cdot ${par(b)}i = ${cz(k * a, k * b)}$`]); },
      function () { var n = rnd(2, 8), z = pot([0, 1], n);
        return Z(R`Beräkna $i^{${n}}$.`, z[0], z[1], [R`$i^2 = -1$. Mönstret upprepas efter fyra steg.`], [R`$i^2 = -1$, $i^3 = -i$, $i^4 = 1$`, R`$i^{${n}} = ${cz(z[0], z[1])}$`]); }
    ],
    C: [
      function () { var a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6), p = mul([a, b], [c, d]);
        return Z(R`Beräkna $${pz(a, b)}${pz(c, d)}$.`, p[0], p[1], ['Multiplicera in varje term. Kom ihåg att i² = −1.'], [R`$${a * c} ${sgn(a * d)} ${Math.abs(a * d)}i ${sgn(b * c)} ${Math.abs(b * c)}i ${sgn(b * d)} ${Math.abs(b * d)}i^2$`, R`$= ${a * c} ${sgn(-b * d)} ${Math.abs(b * d)} ${sgn(a * d + b * c)} ${Math.abs(a * d + b * c)}i = ${cz(p[0], p[1])}$`]); },
      function () { var a = nz(-7, 7), b = nz(-7, 7);
        return Z(R`Beräkna $${pz(a, b)}^2$.`, a * a - b * b, 2 * a * b, [R`$(a + b)^2 = a^2 + 2ab + b^2$, och $i^2 = -1$.`], [R`$${par(a)}^2 + 2 \cdot ${par(a)} \cdot ${par(b)}i + ${par(b)}^2 i^2$`, R`$= ${a * a} ${sgn(2 * a * b)} ${Math.abs(2 * a * b)}i - ${b * b} = ${cz(a * a - b * b, 2 * a * b)}$`]); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`$z = ${cz(a, b)}$. Beräkna $z \cdot \bar{z}$.`, a * a + b * b, [R`$\bar{z}$ är konjugatet: byt tecken på imaginärdelen.`], [R`$\bar{z} = ${cz(a, -b)}$`, R`$z\bar{z} = ${par(a)}^2 + ${par(b)}^2 = ${a * a + b * b}$`]); },
      function () { var a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9), d = nz(-9, 9);
        return Z(R`Bestäm $z$ så att $z + ${pz(a, b)} = ${cz(c, d)}$.`, c - a, d - b, ['Lös ut z som i en vanlig ekvation.'], [R`$z = ${pz(c, d)} - ${pz(a, b)} = ${cz(c - a, d - b)}$`]); }
    ],
    A: [
      function () { var x = nz(-6, 6), y = nz(-6, 6);
        return Z(R`$z = x + yi$. Lös ekvationen $z + 2\bar{z} = ${cz(3 * x, -y)}$.`, x, y, [R`Skriv $z + 2\bar{z}$ med x och y.`, 'Jämför realdel och imaginärdel.'], [R`$z + 2\bar{z} = x + yi + 2x - 2yi = 3x - yi$`, R`$3x = ${3 * x}$ och $-y = ${-y}$`, R`$z = ${cz(x, y)}$`]); },
      function () { var n = rnd(20, 99), z = pot([0, 1], n % 4);
        return Z(R`Beräkna $i^{${n}}$.`, z[0], z[1], ['Dela exponenten med 4. Vilken rest blir det?'], [R`$${n} = 4 \cdot ${Math.floor(n / 4)} + ${n % 4}$`, R`$i^{${n}} = (i^4)^{${Math.floor(n / 4)}} \cdot i^{${n % 4}} = ${cz(z[0], z[1])}$`]); },
      function () { var b = nz(-6, 6), c = nz(-6, 6), d = pick([1, 2, 3]); while ((b * c) % d !== 0) d = 1;
        var k = b * c / d;
        return N(R`Bestäm det reella talet $k$ så att $(k ${sgn(b)} ${bi(b)})(${c} - ${bi(d)})$ blir ett reellt tal.`, k, ['Räkna ut imaginärdelen av produkten.', 'Ett reellt tal har imaginärdelen 0.'], [R`Imaginärdel: $-${d === 1 ? '' : d}k + ${par(b)} \cdot ${par(c)} = ${-d === -1 ? '-' : -d}k ${sgn(b * c)} ${Math.abs(b * c)}$`, R`$= 0$ ger $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var a = rnd(1, 6), b = nz(-6, 6), p = a * a - b * b, q = 2 * a * b;
        return Z(R`Bestäm $z = a + bi$ med $a > 0$ så att $z^2 = ${cz(p, q)}$.`, a, b, [R`$(a + bi)^2 = a^2 - b^2 + 2abi$`, 'Jämför realdelar och imaginärdelar och pröva heltal.'], [R`$a^2 - b^2 = ${p}$ och $2ab = ${q}$`, R`$a = ${a}$ och $b = ${b}$ passar: $${a * a} - ${b * b} = ${p}$`]); }
    ]
  });

  /* ===== Konjugat och division ===== */
  Plugga.nivaer('ma4/komplexa-tal/konjugat-division', {
    E: [
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return Z(R`Vad är konjugatet $\bar{z}$ till $z = ${cz(a, b)}$?`, a, -b, ['Byt tecken på imaginärdelen.'], [R`$\bar{z} = ${cz(a, -b)}$`]); },
      function () { var t = pick(TRIP), s1 = pick([1, -1]), s2 = pick([1, -1]), a = s1 * t[0], b = s2 * t[1];
        return N(R`Beräkna $${pz(a, b)}${pz(a, -b)}$.`, a * a + b * b, [R`Konjugatregeln: $(a + bi)(a - bi) = a^2 + b^2$`], [R`$${par(a)}^2 + ${par(b)}^2 = ${a * a + b * b}$`]); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return Z(R`Beräkna $\dfrac{${cz(a, b)}}{i}$.`, b, -a, ['Förläng med i, eller med −i.', R`$i \cdot i = -1$`], [R`$\frac{${cz(a, b)}}{i} \cdot \frac{-i}{-i} = \frac{${cz(b, -a)}}{1}$`, R`$= ${cz(b, -a)}$`]); },
      function () { var k = rnd(2, 6), a = nz(-8, 8), b = nz(-8, 8);
        return Z(R`Beräkna $\dfrac{${cz(k * a, k * b)}}{${k}}$.`, a, b, ['Dela både realdel och imaginärdel med ' + k + '.'], [R`$\frac{${k * a}}{${k}} + \frac{${k * b}}{${k}}i = ${cz(a, b)}$`]); }
    ],
    C: [
      function () { var p = nz(-5, 5), q = nz(-5, 5), c = nz(-4, 4), d = nz(-4, 4), w = mul([p, q], [c, d]);
        return Z(R`Beräkna $\dfrac{${cz(w[0], w[1])}}{${cz(c, d)}}$.`, p, q, ['Förläng med nämnarens konjugat.'], [R`Förläng med $${cz(c, -d)}$: nämnaren blir $${c * c + d * d}$`, R`Täljaren blir $${cz(p * (c * c + d * d), q * (c * c + d * d))}$`, R`Svar: $${cz(p, q)}$`]); },
      function () { var a = nz(-3, 3), b = nz(-3, 3), n = a * a + b * b;
        return F(R`Skriv $\dfrac{1}{${cz(a, b)}}$ på formen $a + bi$.`, [['Realdel $a =$', a / n], ['Imaginärdel $b =$', -b / n]], 'Fyll i a och b. Bråk som 3/4 går bra.', ['Förläng med nämnarens konjugat.'], [R`$\frac{1}{${cz(a, b)}} \cdot \frac{${cz(a, -b)}}{${cz(a, -b)}} = \frac{${cz(a, -b)}}{${n}}$`, R`$a = ${frac(a, n)}$, $b = ${frac(-b, n)}$`]); },
      function () { var p = nz(-5, 5), q = nz(-5, 5), c = nz(-4, 4), d = nz(-4, 4), w = mul([p, q], [c, d]);
        return Z(R`Lös ekvationen $${pz(c, d)}z = ${cz(w[0], w[1])}$.`, p, q, ['Dela båda sidor med ' + cz(c, d) + '.'], [R`$z = \frac{${cz(w[0], w[1])}}{${cz(c, d)}}$`, R`Förläng med $${cz(c, -d)}$: $z = ${cz(p, q)}$`]); },
      function () { var t = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]]), a = t[0] * pick([1, -1]), b = t[1] * pick([1, -1]), n = t[2] * t[2];
        return F(R`$z = ${cz(a, b)}$. Skriv $\dfrac{z}{\bar{z}}$ på formen $a + bi$.`, [['Realdel $a =$', (a * a - b * b) / n], ['Imaginärdel $b =$', 2 * a * b / n]], 'Fyll i a och b. Bråk som 3/4 går bra.', [R`Förläng med $z$: nämnaren blir $z\bar{z}$.`], [R`$\frac{z}{\bar{z}} = \frac{z^2}{z\bar{z}} = \frac{${cz(a * a - b * b, 2 * a * b)}}{${n}}$`, R`$a = ${frac(a * a - b * b, n)}$, $b = ${frac(2 * a * b, n)}$`]); }
    ],
    A: [
      function () { var b = nz(-6, 6), c = pick([1, 2, 3]), d = nz(-6, 6); while ((b * d) % c !== 0) c = 1; var k = -b * d / c;
        return N(R`Bestäm det reella talet $k$ så att $\dfrac{k ${sgn(b)} ${bi(b)}}{${cz(c, d)}}$ blir rent imaginärt.`, k, ['Förläng med konjugatet och titta på realdelen av täljaren.'], [R`Täljaren gånger $${cz(c, -d)}$ får realdelen $${koef(c, 'k')} ${sgn(b * d)} ${Math.abs(b * d)}$`, R`Rent imaginärt: $${koef(c, 'k')} ${sgn(b * d)} ${Math.abs(b * d)} = 0$, $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var t = pick(TRIP), z = [t[0], t[1]], w = [nz(-4, 4), nz(-4, 4)], n2 = w[0] * w[0] + w[1] * w[1], v = mul([z[0], z[1]], w);
        return N(R`Beräkna $\left|\dfrac{${cz(v[0], v[1])}}{${cz(w[0], w[1])}}\right|$.`, t[2], [R`$\left|\frac{z}{w}\right| = \frac{|z|}{|w|}$`, 'Eller: gör divisionen först.'], [R`$\frac{${cz(v[0], v[1])}}{${cz(w[0], w[1])}} = ${cz(z[0], z[1])}$`, R`$|${cz(z[0], z[1])}| = \sqrt{${z[0] * z[0]} + ${z[1] * z[1]}} = ${t[2]}$`]); },
      function () { var a = nz(-4, 4), b = nz(-4, 4), n = a * a + b * b;
        return N(R`$z = ${cz(a, b)}$. Beräkna $\dfrac{1}{z} + \dfrac{1}{\bar{z}}$.`, 2 * a / n, ['Skriv på gemensam nämnare z·z̄.'], [R`$\frac{1}{z} + \frac{1}{\bar{z}} = \frac{\bar{z} + z}{z\bar{z}} = ${eq(2 * a, n)}$`], { format: TAL }); },
      function () { var p = nz(-4, 4), q = nz(-4, 4), c = nz(-3, 3), d = nz(-3, 3), w = mul([c, d], [p, -q]);
        return Z(R`Lös ekvationen $${pz(c, d)}\bar{z} = ${cz(w[0], w[1])}$. Ange $z$.`, p, q, [R`Lös först ut $\bar{z}$.`, 'Ta sedan konjugatet.'], [R`$\bar{z} = \frac{${cz(w[0], w[1])}}{${cz(c, d)}} = ${cz(p, -q)}$`, R`$z = \overline{${cz(p, -q)}} = ${cz(p, q)}$`]); }
    ]
  });

  /* ===== Belopp och argument ===== */
  Plugga.nivaer('ma4/komplexa-tal/belopp-argument', {
    E: [
      function () { var t = pick(TRIP), a = t[0] * pick([1, -1]), b = t[1] * pick([1, -1]);
        return N(R`Beräkna $|${cz(a, b)}|$.`, t[2], [R`$|a + bi| = \sqrt{a^2 + b^2}$`], [R`$\sqrt{${a * a} + ${b * b}} = \sqrt{${t[2] * t[2]}} = ${t[2]}$`]); },
      function () { var k = nz(-12, 12);
        return N(R`Beräkna $|${cz(0, k)}|$.`, Math.abs(k), ['Beloppet är avståndet till origo.'], [R`$${cz(0, k)}$ ligger på imaginära axeln, $${Math.abs(k)}$ steg från origo.`]); },
      function () { var p = pick([[1, 0, 0], [0, 1, 90], [-1, 0, 180], [0, -1, 270]]), k = rnd(2, 9);
        return N(R`Bestäm argumentet för $z = ${cz(k * p[0], k * p[1])}$ med $0^\circ \le \arg z < 360^\circ$.`, p[2], ['Rita talet i det komplexa talplanet.'], [R`$z$ ligger på ${p[1] === 0 ? 'reella' : 'imaginära'} axeln, så $\arg z = ${p[2]}^\circ$`], { efter: '°' }); },
      function () { var r = rnd(2, 15);
        return N(R`$|z| = ${r}$. Vad är $|\bar{z}|$?`, r, ['Konjugatet är spegelbilden i reella axeln.'], [R`Spegling ändrar inte avståndet till origo: $|\bar{z}| = ${r}$`]); }
    ],
    C: [
      function () { var k = rnd(1, 9), q = pick([[1, 1, 45], [-1, 1, 135], [-1, -1, 225], [1, -1, 315]]);
        return N(R`Bestäm argumentet för $z = ${cz(k * q[0], k * q[1])}$ med $0^\circ \le \arg z < 360^\circ$.`, q[2], ['Vilken kvadrant ligger talet i?', 'Realdel och imaginärdel är lika stora.'], [R`Talet ligger på diagonalen i kvadrant ${[45, 135, 225, 315].indexOf(q[2]) + 1}`, R`$\arg z = ${q[2]}^\circ$`], { efter: '°' }); },
      function () { var r = rnd(2, 9), s = rnd(2, 9);
        return N(R`$|z| = ${r}$ och $|w| = ${s}$. Beräkna $|zw|$.`, r * s, [R`$|zw| = |z| \cdot |w|$`], [R`$|zw| = ${r} \cdot ${s} = ${r * s}$`]); },
      function () { var p = pick([[1, R`\sqrt{3}`, 60], [R`\sqrt{3}`, 1, 30], [-1, R`\sqrt{3}`, 120], [R`-\sqrt{3}`, 1, 150]]);
        return N(R`Bestäm argumentet för $z = ${p[0]} + ${p[1] === 1 ? '' : p[1]}i$ med $0^\circ \le \arg z < 360^\circ$.`, p[2], [R`$\tan v = \frac{b}{a}$. Tänk på vilken kvadrant talet ligger i.`], [R`$\tan v = \frac{${p[1]}}{${p[0]}}$`, R`$\arg z = ${p[2]}^\circ$`], { efter: '°' }); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`$z = ${cz(a, b)}$. Beräkna $|z|^2$.`, a * a + b * b, [R`$|z|^2 = a^2 + b^2$`], [R`$${par(a)}^2 + ${par(b)}^2 = ${a * a + b * b}$`]); }
    ],
    A: [
      function () { var v = 10 * rnd(1, 30), w = 10 * rnd(1, 30);
        return N(R`$\arg z = ${v}^\circ$ och $\arg w = ${w}^\circ$. Bestäm $\arg(zw)$ med $0^\circ \le \arg < 360^\circ$.`, mod360(v + w), [R`$\arg(zw) = \arg z + \arg w$`], [R`$${v}^\circ + ${w}^\circ = ${v + w}^\circ$`, R`Inom intervallet: $${mod360(v + w)}^\circ$`], { efter: '°' }); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10]]), n = rnd(2, 4);
        return N(R`Beräkna $|(${cz(t[0], t[1])})^{${n}}|$.`, Math.pow(t[2], n), [R`$|z^n| = |z|^n$`], [R`$|${cz(t[0], t[1])}| = ${t[2]}$`, R`$${t[2]}^{${n}} = ${Math.pow(t[2], n)}$`]); },
      function () { var t = pick(TRIP), a = t[0] * pick([1, -1]);
        return N(R`$|${a} + bi| = ${t[2]}$ och $b > 0$. Bestäm $b$.`, t[1], [R`$a^2 + b^2 = |z|^2$`], [R`$${a * a} + b^2 = ${t[2] * t[2]}$`, R`$b^2 = ${t[1] * t[1]}$, $b = ${t[1]}$`], { etikett: '$b =$' }); },
      function () { var a = -rnd(1, 9), b = rnd(1, 9), v = 180 - deg(Math.atan(b / -a));
        return N(R`Bestäm argumentet för $z = ${cz(a, b)}$ i grader. Avrunda till en decimal.`, v, ['Talet ligger i andra kvadranten.', R`Räkna ut vinkeln mot negativa reella axeln med $\tan$.`], [R`$\tan u = \frac{${b}}{${-a}}$ ger $u \approx ${d1(deg(Math.atan(b / -a)))}^\circ$`, R`$\arg z = 180^\circ - u \approx ${d1(v)}^\circ$`], { format: EN_DEC, tol: 0.06, efter: '°' }); }
    ]
  });

  /* ===== Polär form ===== */
  function pol(r, v) { return (r === 1 ? '' : r) + R`(\cos ${v}^\circ + i\sin ${v}^\circ)`; }
  Plugga.nivaer('ma4/komplexa-tal/polar-form', {
    E: [
      function () { var r = rnd(2, 9), v = pick([0, 90, 180, 270]), z = [Math.round(r * Math.cos(rad(v))), Math.round(r * Math.sin(rad(v)))];
        return Z(R`Skriv $z = ${pol(r, v)}$ på formen $a + bi$.`, z[0], z[1], [R`$\cos ${v}^\circ$ och $\sin ${v}^\circ$ är 0, 1 eller −1.`], [R`$\cos ${v}^\circ = ${exakt(v, 0)}$ och $\sin ${v}^\circ = ${exakt(v, 1)}$`, R`$z = ${cz(z[0], z[1])}$`]); },
      function () { var r = rnd(2, 6), s = rnd(2, 6), v = 5 * rnd(2, 30), w = 5 * rnd(2, 30);
        return F(R`$z = ${pol(r, v)}$ och $w = ${pol(s, w)}$. Skriv $zw$ på polär form.`, [['Belopp $r =$', r * s], ['Argument $v =$', v + w, 0, '°']], 'Fyll i belopp och argument.', ['Multiplicera beloppen och addera argumenten.'], [R`$r = ${r} \cdot ${s} = ${r * s}$`, R`$v = ${v}^\circ + ${w}^\circ = ${v + w}^\circ$`]); },
      function () { var k = rnd(2, 9), p = pick([[0, 1, 90], [0, -1, 270], [-1, 0, 180]]);
        return F(R`Skriv $z = ${cz(k * p[0], k * p[1])}$ på polär form.`, [['Belopp $r =$', k], ['Argument $v =$', p[2], 0, '°']], 'Fyll i belopp och argument (0° ≤ v < 360°).', ['Rita talet. Hur långt från origo och i vilken riktning?'], [R`$r = ${k}$ och $v = ${p[2]}^\circ$`]); },
      function () { var s = rnd(2, 5), q = rnd(2, 5), r = s * q, w = 5 * rnd(2, 20), v = w + 5 * rnd(2, 30);
        return F(R`$z = ${pol(r, v)}$ och $w = ${pol(s, w)}$. Skriv $\dfrac{z}{w}$ på polär form.`, [['Belopp $r =$', q], ['Argument $v =$', v - w, 0, '°']], 'Fyll i belopp och argument.', ['Dividera beloppen och subtrahera argumenten.'], [R`$r = \frac{${r}}{${s}} = ${q}$`, R`$v = ${v}^\circ - ${w}^\circ = ${v - w}^\circ$`]); }
    ],
    C: [
      function () { var r = 2 * rnd(1, 6), v = pick([60, 120, 240, 300]), a = r * Math.cos(rad(v)), b = r * Math.sin(rad(v));
        return F(R`Skriv $z = ${pol(r, v)}$ på formen $a + bi$. Avrunda $b$ till två decimaler.`, [['Realdel $a =$', Math.round(a)], ['Imaginärdel $b =$', b, 0.006]], 'Fyll i a (exakt) och b (två decimaler).', [R`$\cos ${v}^\circ = ${exakt(v, 0)}$ och $\sin ${v}^\circ = ${exakt(v, 1)}$`], [R`$a = ${r} \cdot ${ex(exakt(v, 0))} = ${Math.round(a)}$`, R`$b = ${r} \cdot ${ex(exakt(v, 1))} \approx ${d2(b)}$`]); },
      function () { var k = rnd(2, 12);
        return F(R`Skriv $z = -${k}$ på polär form.`, [['Belopp $r =$', k], ['Argument $v =$', 180, 0, '°']], 'Fyll i belopp och argument (0° ≤ v < 360°).', ['Beloppet är alltid positivt. Vilken riktning pekar −' + k + ' åt?'], [R`$r = ${k}$, och negativa reella axeln har $v = 180^\circ$`]); },
      function () { var r = rnd(2, 9), v = 5 * rnd(1, 71);
        return F(R`$z = ${pol(r, v)}$. Skriv $\bar{z}$ på polär form.`, [['Belopp $r =$', r], ['Argument $v =$', 360 - v, 0, '°']], 'Fyll i belopp och argument (0° ≤ v < 360°).', ['Konjugatet speglar talet i reella axeln.'], [R`Beloppet är oförändrat: $${r}$`, R`Argumentet byter tecken: $-${v}^\circ$, alltså $${360 - v}^\circ$`]); },
      function () { var s = rnd(2, 5), q = rnd(2, 5), r = s * q, v = 5 * rnd(2, 20), w = v + 5 * rnd(2, 30);
        return F(R`$z = ${pol(r, v)}$ och $w = ${pol(s, w)}$. Skriv $\dfrac{z}{w}$ på polär form med $0^\circ \le v < 360^\circ$.`, [['Belopp $r =$', q], ['Argument $v =$', mod360(v - w), 0, '°']], 'Fyll i belopp och argument.', ['Subtrahera argumenten. Hamnar du under 0°, lägg till 360°.'], [R`$r = ${q}$`, R`$${v}^\circ - ${w}^\circ = ${v - w}^\circ$, alltså $${mod360(v - w)}^\circ$`]); }
    ],
    A: [
      function () { var r = rnd(2, 3), n = rnd(3, 5), v = 5 * rnd(4, 30);
        return F(R`$z = ${pol(r, v)}$. Skriv $z^{${n}}$ på polär form med $0^\circ \le v < 360^\circ$.`, [['Belopp $r =$', Math.pow(r, n)], ['Argument $v =$', mod360(n * v), 0, '°']], 'Fyll i belopp och argument.', ['Upphöj beloppet och multiplicera argumentet.'], [R`$r = ${r}^{${n}} = ${Math.pow(r, n)}$`, R`$${n} \cdot ${v}^\circ = ${n * v}^\circ${n * v === mod360(n * v) ? '$' : R`$, alltså $${mod360(n * v)}^\circ$`}`]); },
      function () { var r = pick([2, 4, 5, 10]), v = 5 * rnd(1, 71);
        return F(R`$z = ${pol(r, v)}$. Skriv $\dfrac{1}{z}$ på polär form med $0^\circ \le v < 360^\circ$.`, [['Belopp $r =$', 1 / r], ['Argument $v =$', 360 - v, 0, '°']], 'Fyll i belopp (bråk eller decimaltal) och argument.', [R`Skriv $1 = 1(\cos 0^\circ + i\sin 0^\circ)$ och dividera.`], [R`$r = \frac{1}{${r}}$`, R`$v = 0^\circ - ${v}^\circ = -${v}^\circ$, alltså $${360 - v}^\circ$`]); },
      function () { var s = rnd(2, 5), q = rnd(2, 4), w = 5 * rnd(2, 20), u = 5 * rnd(2, 30);
        return F(R`$z = ${pol(s, w)}$ och $zw = ${pol(s * q, w + u)}$. Bestäm $w$ på polär form.`, [['Belopp $r =$', q], ['Argument $v =$', u, 0, '°']], 'Fyll i belopp och argument.', ['w = zw / z.'], [R`$r = \frac{${s * q}}{${s}} = ${q}$`, R`$v = ${w + u}^\circ - ${w}^\circ = ${u}^\circ$`]); },
      function () { var k = rnd(1, 6), q = pick([[1, 1, 45], [-1, 1, 135], [-1, -1, 225], [1, -1, 315]]);
        return F(R`Skriv $z = ${cz(k * q[0], k * q[1])}$ på polär form. Avrunda beloppet till två decimaler.`, [['Belopp $r =$', k * Math.SQRT2, 0.006], ['Argument $v =$', q[2], 0, '°']], 'Fyll i belopp och argument (0° ≤ v < 360°).', [R`$r = \sqrt{a^2 + b^2}$`, 'Vilken kvadrant ligger talet i?'], [R`$r = \sqrt{${k * k} + ${k * k}} = ${k}\sqrt{2} \approx ${d2(k * Math.SQRT2)}$`, R`$v = ${q[2]}^\circ$`]); }
    ]
  });

  /* ===== de Moivres formel ===== */
  Plugga.nivaer('ma4/komplexa-tal/de-moivre', {
    E: [
      function () { var r = rnd(2, 3), n = rnd(2, 5), v = 5 * rnd(2, 14);
        return F(R`Beräkna $\left[${pol(r, v)}\right]^{${n}}$ på polär form.`, [['Belopp $r =$', Math.pow(r, n)], ['Argument $v =$', n * v, 0, '°']], 'Fyll i belopp och argument.', ['de Moivre: upphöj beloppet, multiplicera argumentet.'], [R`$r = ${r}^{${n}} = ${Math.pow(r, n)}$`, R`$v = ${n} \cdot ${v}^\circ = ${n * v}^\circ$`]); },
      function () { var n = rnd(5, 15), z = pot([0, 1], n % 4);
        return Z(R`Skriv $i = \cos 90^\circ + i\sin 90^\circ$ och beräkna $i^{${n}}$ med de Moivres formel.`, z[0], z[1], [R`$i^{${n}}$ har argumentet $${n} \cdot 90^\circ$.`], [R`$i^{${n}} = \cos ${90 * n}^\circ + i\sin ${90 * n}^\circ$`, R`$${90 * n}^\circ$ motsvarar $${mod360(90 * n)}^\circ$, så $i^{${n}} = ${cz(z[0], z[1])}$`]); },
      function () { var m = pick([3, 4, 5, 6, 8, 9, 10, 12]), v = 360 / m;
        return Z(R`Beräkna $(\cos ${v}^\circ + i\sin ${v}^\circ)^{${m}}$.`, 1, 0, ['Vad blir argumentet?'], [R`$${m} \cdot ${v}^\circ = 360^\circ$`, R`$\cos 360^\circ + i\sin 360^\circ = 1$`]); },
      function () { var r = rnd(2, 4), n = rnd(2, 5), v = 5 * rnd(2, 14);
        return N(R`$z = ${pol(r, v)}$. Beräkna $|z^{${n}}|$.`, Math.pow(r, n), [R`$|z^n| = |z|^n$`], [R`$${r}^{${n}} = ${Math.pow(r, n)}$`]); }
    ],
    C: [
      function () { var n = pick([2, 4, 6, 8]), z = pot([1, 1], n);
        return Z(R`Beräkna $(1 + i)^{${n}}$ med de Moivres formel.`, z[0], z[1], [R`$1 + i = \sqrt{2}(\cos 45^\circ + i\sin 45^\circ)$`], [R`$(\sqrt{2})^{${n}} = ${Math.pow(2, n / 2)}$ och $${n} \cdot 45^\circ = ${45 * n}^\circ$`, R`$(1 + i)^{${n}} = ${cz(z[0], z[1])}$`]); },
      function () { var n = pick([2, 4, 6, 8]), z = pot([1, -1], n);
        return Z(R`Beräkna $(1 - i)^{${n}}$ med de Moivres formel.`, z[0], z[1], [R`$1 - i = \sqrt{2}(\cos 315^\circ + i\sin 315^\circ)$`], [R`$(\sqrt{2})^{${n}} = ${Math.pow(2, n / 2)}$ och $${n} \cdot 315^\circ = ${315 * n}^\circ$, som motsvarar $${mod360(315 * n)}^\circ$`, R`$(1 - i)^{${n}} = ${cz(z[0], z[1])}$`]); },
      function () { var n = pick([3, 6]), s = pick([1, -1]), v = s === 1 ? 30 : 150, R2 = Math.pow(2, n), a = Math.round(R2 * Math.cos(rad(n * v))), b = Math.round(R2 * Math.sin(rad(n * v)));
        return Z(R`Beräkna $(${s === 1 ? '' : '-'}\sqrt{3} + i)^{${n}}$ med de Moivres formel.`, a, b, ['Skriv talet på polär form först.'], [R`$${s === 1 ? '' : '-'}\sqrt{3} + i = 2(\cos ${v}^\circ + i\sin ${v}^\circ)$`, R`$2^{${n}} = ${R2}$ och $${n} \cdot ${v}^\circ = ${n * v}^\circ$`, R`Svar: $${cz(a, b)}$`]); },
      function () { var m = pick([5, 7, 8, 9, 10, 12]), k = rnd(1, m - 1); while (gcd(k, m) !== 1) k = rnd(1, m - 1); var v = 360 * k / m;
        return N(R`Bestäm det minsta positiva heltalet $n$ så att $(\cos ${num(v)}^\circ + i\sin ${num(v)}^\circ)^n = 1$.`, m, [R`Argumentet $n \cdot ${num(v)}^\circ$ ska vara en multipel av $360^\circ$.`], [R`$n \cdot ${num(v)}^\circ = 360^\circ \cdot k$ ger $n = \frac{${m}k}{${k}}$`, R`Minsta heltal: $n = ${m}$`], { etikett: '$n =$' }); }
    ],
    A: [
      function () { var a = rnd(2, 3), n = pick([2, 3, 4, 6]), z = pot([a, a], n);
        return Z(R`Beräkna $(${a} + ${a}i)^{${n}}$.`, z[0], z[1], ['Skriv talet på polär form.'], [R`$${a} + ${a}i = ${a}\sqrt{2}(\cos 45^\circ + i\sin 45^\circ)$`, R`Beloppet upphöjt: $(${a}\sqrt{2})^{${n}}$, argumentet: $${45 * n}^\circ$`, R`Svar: $${cz(z[0], z[1])}$`]); },
      function () { var p = pick([[R`1 + i`, 45], [R`\sqrt{3} + i`, 30], [R`1 + \sqrt{3}i`, 60], [R`-1 + i`, 135]]), n = 1; while (mod360(n * p[1]) !== 180) n++;
        return N(R`Bestäm det minsta positiva heltalet $n$ så att $(${p[0]})^n$ är ett negativt reellt tal.`, n, ['Vilket argument har ett negativt reellt tal?'], [R`Argumentet är $${p[1]}^\circ$`, R`$n \cdot ${p[1]}^\circ$ ska motsvara $180^\circ$: $n = ${n}$`], { etikett: '$n =$' }); },
      function () { var r = rnd(2, 4), v = 5 * rnd(1, 23);
        return F(R`$z^3 = ${pol(r * r * r, 3 * v)}$. Bestäm den lösning $z$ som har argument mellan $0^\circ$ och $120^\circ$.`, [['Belopp $r =$', r], ['Argument $v =$', v, 0, '°']], 'Fyll i belopp och argument.', ['Ansätt z = r(cos v + i sin v) och använd de Moivre.'], [R`$r^3 = ${r * r * r}$ ger $r = ${r}$`, R`$3v = ${3 * v}^\circ + n \cdot 360^\circ$, och $v = ${v}^\circ$ ligger i intervallet`]); },
      function () { var t = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10]]), n = rnd(2, 3), s = pick([1, -1]);
        return N(R`Beräkna $|(${cz(t[0] * s, t[1])})^{${n}} \cdot (${cz(t[0], -t[1] * s)})|$.`, Math.pow(t[2], n + 1), [R`$|zw| = |z||w|$ och $|z^n| = |z|^n$`], [R`Båda talen har beloppet $${t[2]}$`, R`$${t[2]}^{${n}} \cdot ${t[2]} = ${Math.pow(t[2], n + 1)}$`]); }
    ]
  });

  /* ===== Komplexa rötter ===== */
  Plugga.nivaer('ma4/komplexa-tal/komplexa-rotter', {
    E: [
      function () { var k = rnd(2, 12);
        return N(R`Lös ekvationen $x^2 = -${k * k}$. Lösningarna är $x = \pm bi$. Ange $b$ ($b > 0$).`, k, [R`$i^2 = -1$`], [R`$x = \pm\sqrt{-${k * k}} = \pm ${k}i$`], { etikett: '$b =$' }); },
      function () { var c = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13]);
        return N(R`Lös ekvationen $x^2 + ${c} = 0$. Lösningarna är $x = \pm bi$. Ange $b$ med två decimaler.`, Math.sqrt(c), ['Flytta över ' + c + ' och dra roten ur.'], [R`$x^2 = -${c}$`, R`$x = \pm\sqrt{${c}}\,i \approx \pm ${d2(Math.sqrt(c))}i$`], { format: TVA_DEC, tol: 0.006, etikett: '$b =$' }); },
      function () { var p = nz(-6, 6), q = rnd(1, 9);
        return F(R`Lös ekvationen $(${lin(1, -p)})^2 = -${q * q}$. Lösningarna är $x = a \pm bi$.`, [['$a =$', p], ['$b =$', q]], 'Fyll i a och b (b > 0).', ['Dra roten ur båda sidor först.'], [R`$${lin(1, -p)} = \pm ${q}i$`, R`$x = ${p} \pm ${q}i$`]); },
      function () { var a = nz(-5, 5), b = rnd(1, 6), ok = pick([true, false]), q = a * a + b * b + (ok ? 0 : nz(-3, 3));
        return M(R`Är $x = ${cz(a, b)}$ en lösning till $${kv(1, -2 * a, q)} = 0$?`, JN, ok ? 0 : 1, ['Rötterna till x² + px + q = 0 är −p/2 ± √((p/2)² − q).'], [R`$-\frac{p}{2} = ${a}$ och $\left(\frac{p}{2}\right)^2 - q = ${a * a} - ${q} = ${a * a - q}$`, ok ? R`$\sqrt{${a * a - q}} = ${b}i$, så $x = ${cz(a, b)}$ är en lösning.` : R`Det ger inte $\pm ${b}i$, så $${cz(a, b)}$ är ingen lösning.`]); }
    ],
    C: [
      function () { var a = nz(-6, 6), b = rnd(1, 8);
        return F(R`Lös ekvationen $${kv(1, -2 * a, a * a + b * b)} = 0$. Lösningarna är $x = a \pm bi$.`, [['$a =$', a], ['$b =$', b]], 'Fyll i a och b (b > 0).', ['Använd pq-formeln. Roten blir ur ett negativt tal.'], [R`$x = ${a} \pm \sqrt{${a * a} - ${a * a + b * b}} = ${a} \pm \sqrt{-${b * b}}$`, R`$x = ${a} \pm ${b}i$`]); },
      function () { var a = nz(-6, 6), b = rnd(1, 8);
        return F(R`Ekvationen $x^2 + px + q = 0$ har roten $x = ${cz(a, b)}$, och $p$ och $q$ är reella. Bestäm $p$ och $q$.`, [['$p =$', -2 * a], ['$q =$', a * a + b * b]], 'Fyll i p och q.', ['Den andra roten är konjugatet.', 'Summan av rötterna är −p och produkten är q.'], [R`Rötter: $${cz(a, b)}$ och $${cz(a, -b)}$`, R`Summa: $${2 * a} = -p$, produkt: $${a * a + b * b} = q$`]); },
      function () { var k = rnd(2, 5), a = nz(-4, 4), b = rnd(1, 5);
        return F(R`Lös ekvationen $${H.poly([k, -2 * a * k, k * (a * a + b * b)])} = 0$. Lösningarna är $x = a \pm bi$.`, [['$a =$', a], ['$b =$', b]], 'Fyll i a och b (b > 0).', ['Dela med ' + k + ' först.'], [R`$${kv(1, -2 * a, a * a + b * b)} = 0$`, R`$x = ${a} \pm ${b}i$`]); },
      function () { var a = rnd(1, 6);
        return F(R`Lös ekvationen $z^2 = ${2 * a * a}i$. Ange lösningen med positiv realdel på formen $a + bi$.`, [['Realdel $a =$', a], ['Imaginärdel $b =$', a]], ZF, [R`Ansätt $z = a + bi$ och jämför real- och imaginärdel.`], [R`$a^2 - b^2 = 0$ och $2ab = ${2 * a * a}$`, R`$a = b = ${a}$`]); }
    ],
    A: [
      function () { var a = rnd(1, 5), b = nz(-5, 5);
        return Z(R`Lös ekvationen $z^2 = ${cz(a * a - b * b, 2 * a * b)}$. Ange lösningen med positiv realdel.`, a, b, [R`Ansätt $z = a + bi$.`, R`Använd även $|z|^2 = |z^2|$ om du vill.`], [R`$a^2 - b^2 = ${a * a - b * b}$ och $2ab = ${2 * a * b}$`, R`$a^2 + b^2 = |z^2| = ${a * a + b * b}$`, R`$a = ${a}$, $b = ${b}$`]); },
      function () { var k = rnd(1, 6);
        return F(R`Ekvationen $z^3 = -${k * k * k}$ har en rot med positiv imaginärdel och positiv realdel. Ange den på formen $a + bi$ (b med två decimaler).`, [['Realdel $a =$', k / 2], ['Imaginärdel $b =$', k * Math.sqrt(3) / 2, 0.006]], 'Fyll i a och b.', [R`$-${k * k * k} = ${k * k * k}(\cos 180^\circ + i\sin 180^\circ)$`, 'Dela argumentet med 3.'], [R`$|z| = ${k}$ och $v = 60^\circ$`, R`$z = ${k}(\cos 60^\circ + i\sin 60^\circ) = ${num(k / 2)} + ${d2(k * Math.sqrt(3) / 2)}i$`]); },
      function () { var m = rnd(1, 4), n = rnd(m + 1, 6);
        return F(R`Ekvationen $x^4 + ${m * m + n * n}x^2 + ${m * m * n * n} = 0$ har fyra rötter $\pm b_1 i$ och $\pm b_2 i$. Ange $b_1$ och $b_2$ (båda positiva).`, [['$b_1 =$', m], ['$b_2 =$', n]], ROTTER, ['Sätt t = x².'], [R`$t^2 + ${m * m + n * n}t + ${m * m * n * n} = 0$ ger $t = -${m * m}$ eller $t = -${n * n}$`, R`$x = \pm ${m === 1 ? '' : m}i$ eller $x = \pm ${n}i$`], true); },
      function () { var p = 2 * nz(-6, 6);
        return N(R`För vilka reella $k$ har $${kv(1, p, 0)} + k = 0$ icke-reella rötter? Svaret är $k > c$. Ange $c$.`, p * p / 4, ['Rötterna blir icke-reella när uttrycket under rottecknet är negativt.'], [R`$x = ${-p / 2} \pm \sqrt{${p * p / 4} - k}$`, R`$${p * p / 4} - k < 0$ ger $k > ${p * p / 4}$`], { etikett: '$c =$' }); }
    ]
  });

  /* ===== Polynomekvationer ===== */
  function kub(r) { return [1, -(r[0] + r[1] + r[2]), r[0] * r[1] + r[0] * r[2] + r[1] * r[2], -r[0] * r[1] * r[2]]; }
  Plugga.nivaer('ma4/komplexa-tal/polynomekvationer', {
    E: [
      function () { var a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6); while (b === a) b = nz(-6, 6); while (c === a || c === b) c = nz(-6, 6);
        return F(R`Lös ekvationen $(${lin(1, -a)})(${lin(1, -b)})(${lin(1, -c)}) = 0$.`, [['$x_1 =$', a], ['$x_2 =$', b], ['$x_3 =$', c]], ROTTER, ['Nollproduktmetoden: någon faktor måste vara noll.'], [R`$x = ${a}$, $x = ${b}$ eller $x = ${c}$`], true); },
      function () { var k = rnd(2, 9);
        return F(R`Lös ekvationen $x^3 - ${k * k}x = 0$.`, [['$x_1 =$', 0], ['$x_2 =$', k], ['$x_3 =$', -k]], ROTTER, ['Bryt ut x.'], [R`$x(x^2 - ${k * k}) = 0$`, R`$x = 0$ eller $x = \pm ${k}$`], true); },
      function () { var r = nz(-4, 4), b = nz(-9, 9), ok = pick([true, false]), c = -(r * r * r + b * r) + (ok ? 0 : nz(-3, 3));
        return M(R`Är $x = ${r}$ en rot till $p(x) = ${H.poly([1, 0, b, c])}$?`, JN, ok ? 0 : 1, ['Sätt in x = ' + r + '.'], [R`$p(${r}) = ${r * r * r + b * r + c}$`, ok ? 'p(' + r + ') = 0, så det är en rot.' : 'p(' + r + ') ≠ 0, så det är ingen rot.']); },
      function () { var r = nz(-3, 3), a = nz(-5, 5), b = nz(-9, 9), c = rnd(-9, 9);
        return N(R`Vilken rest får man när $p(x) = ${H.poly([1, a, b, c])}$ delas med $${lin(1, -r)}$?`, r * r * r + a * r * r + b * r + c, ['Faktorsatsen: resten är p(' + r + ').'], [R`$p(${r}) = ${r * r * r} ${sgn(a * r * r)} ${Math.abs(a * r * r)} ${sgn(b * r)} ${Math.abs(b * r)} ${sgn(c)} ${Math.abs(c)} = ${r * r * r + a * r * r + b * r + c}$`]); }
    ],
    C: [
      function () { var r = [nz(-5, 5), nz(-5, 5), nz(-5, 5)], p = kub(r);
        return F(R`Ekvationen $${H.poly(p)} = 0$ har roten $x = ${r[0]}$. Bestäm de två andra rötterna.`, [['$x_2 =$', r[1]], ['$x_3 =$', r[2]]], ROTTER, ['Dividera polynomet med (x − ' + r[0] + ').'], [R`$${H.poly(p)} = (${lin(1, -r[0])})(${kv(1, -(r[1] + r[2]), r[1] * r[2])})$`, R`$x = ${r[1]}$ eller $x = ${r[2]}$`], true); },
      function () { var r = nz(-3, 3), b = nz(-6, 6), c = nz(-9, 9), k = -(r * r * r + b * r + c) / (r * r);
        if (!Number.isInteger(k)) { c = -(r * r * r + b * r) - r * r * (k = nz(-4, 4)); }
        return N(R`$p(x) = x^3 + kx^2 ${sgn(b)} ${Math.abs(b)}x ${sgn(c)} ${Math.abs(c)}$ har roten $x = ${r}$. Bestäm $k$.`, k, ['Sätt in x = ' + r + ' och sätt p(' + r + ') = 0.'], [R`$${r * r * r} + ${r * r}k ${sgn(b * r)} ${Math.abs(b * r)} ${sgn(c)} ${Math.abs(c)} = 0$`, R`$${r * r}k = ${-(r * r * r + b * r + c)}$, $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var a = nz(-5, 5), b = rnd(1, 6);
        return Z(R`Ett polynom med reella koefficienter har roten $x = ${cz(a, b)}$. Vilken annan rot måste det ha?`, a, -b, ['Icke-reella rötter kommer i par.'], [R`Konjugatet är också en rot: $${cz(a, -b)}$`]); },
      function () { var m = rnd(1, 4), n = rnd(m + 1, 6);
        return F(R`Lös ekvationen $x^4 - ${m * m + n * n}x^2 + ${m * m * n * n} = 0$. Ange de två positiva rötterna.`, [['$x_1 =$', m], ['$x_2 =$', n]], ROTTER, ['Sätt t = x².'], [R`$t^2 - ${m * m + n * n}t + ${m * m * n * n} = 0$ ger $t = ${m * m}$ eller $t = ${n * n}$`, R`Positiva rötter: $x = ${m}$ och $x = ${n}$`], true); }
    ],
    A: [
      function () { var r = nz(-5, 5), a = nz(-3, 3), b = rnd(1, 4), q = [1, -2 * a, a * a + b * b], p = [1, q[1] - r, q[2] - r * q[1], -r * q[2]];
        return N(R`Ekvationen $${H.poly(p)} = 0$ har roten $x = ${cz(a, b)}$. Bestäm den reella roten.`, r, ['Även konjugatet är en rot.', 'Multiplicera ihop de komplexa faktorerna och dividera.'], [R`$(x - (${cz(a, b)}))(x - (${cz(a, -b)})) = ${kv(1, -2 * a, a * a + b * b)}$`, R`$${H.poly(p)} = (${kv(1, -2 * a, a * a + b * b)})(${lin(1, -r)})$`, R`Reell rot: $x = ${r}$`], { etikett: '$x =$' }); },
      function () { var r = nz(-3, 3), p = nz(-5, 5), q = nz(-9, 9), c = [1, p - r, q - r * p, -r * q];
        return F(R`Dividera $${H.poly(c)}$ med $${lin(1, -r)}$. Kvoten är $x^2 + px + q$.`, [['$p =$', p], ['$q =$', q]], 'Fyll i p och q.', ['Polynomdivision, eller jämför koefficienter i (x − ' + r + ')(x² + px + q).'], [R`$(${lin(1, -r)})(x^2 + px + q) = x^3 + (p ${sgn(-r)} ${Math.abs(r)})x^2 + \ldots$`, R`$p ${sgn(-r)} ${Math.abs(r)} = ${p - r}$ ger $p = ${p}$, och $${-r}q = ${-r * q}$ ger $q = ${q}$`]); },
      function () { var r = [nz(-4, 4), nz(-4, 4), nz(-4, 4)], p = kub(r);
        return F(R`Bestäm $a$, $b$ och $c$ så att $x^3 + ax^2 + bx + c = 0$ har rötterna $${r[0]}$, $${r[1]}$ och $${r[2]}$.`, [['$a =$', p[1]], ['$b =$', p[2]], ['$c =$', p[3]]], 'Fyll i a, b och c.', ['Skriv polynomet som en produkt av faktorer och multiplicera ut.'], [R`$(${lin(1, -r[0])})(${lin(1, -r[1])})(${lin(1, -r[2])}) = ${H.poly(p)}$`]); },
      function () { var r = nz(-4, 4), a = nz(-3, 3), b = rnd(1, 3), q = [1, -2 * a, a * a + b * b], p = [1, q[1] - r, q[2] - r * q[1], -r * q[2]];
        return F(R`Ett polynom $x^3 + ax^2 + bx + c$ med reella koefficienter har rötterna $x = ${r}$ och $x = ${cz(a, b)}$. Bestäm $a$, $b$ och $c$.`, [['$a =$', p[1]], ['$b =$', p[2]], ['$c =$', p[3]]], 'Fyll i a, b och c.', ['Vilken är den tredje roten?'], [R`Tredje roten: $${cz(a, -b)}$`, R`$(${lin(1, -r)})(${kv(1, -2 * a, a * a + b * b)}) = ${H.poly(p)}$`]); }
    ]
  });

  /* ===== Radianer ===== */
  Plugga.nivaer('ma4/trigonometri/radianer', {
    E: [
      function () { var v = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 330, 360]);
        return N(R`Skriv $${v}^\circ$ i radianer. Svaret är $k\pi$. Vad är $k$?`, v / 180, [R`$180^\circ = \pi$ radianer.`], [R`$${v}^\circ = \frac{${v}}{180}\pi = ${frac(v, 180)}\pi$`], { format: 'Svara exakt, t.ex. 2/3.', etikett: '$k =$' }); },
      function () { var n = pick([2, 3, 4, 5, 6, 9, 10, 12]), m = rnd(1, 2 * n - 1); while (gcd(m, n) !== 1) m = rnd(1, 2 * n - 1);
        return N(R`Skriv $\dfrac{${m === 1 ? '' : m}\pi}{${n}}$ i grader.`, 180 * m / n, [R`Byt $\pi$ mot $180^\circ$.`], [R`$\frac{${m} \cdot 180^\circ}{${n}} = ${num(180 * m / n)}^\circ$`], { efter: '°', format: TAL }); },
      function () { var r = rnd(2, 15), v = pick([0.5, 1, 1.5, 2, 2.5, 3]);
        return N(R`En cirkelsektor har radien $${r}$ cm och medelpunktsvinkeln $${num(v)}$ radianer. Hur lång är cirkelbågen?`, r * v, [R`Bågen $= r \cdot v$ när $v$ är i radianer.`], [R`$${r} \cdot ${num(v)} = ${num(r * v)}$ cm`], { format: TAL, efter: 'cm' }); },
      function () { var k = rnd(1, 6);
        return N(R`Hur många grader är $${k}$ radian${k > 1 ? 'er' : ''}? Avrunda till en decimal.`, 180 * k / Math.PI, [R`$1$ radian $= \frac{180^\circ}{\pi}$`], [R`$${k} \cdot \frac{180^\circ}{\pi} \approx ${d1(180 * k / Math.PI)}^\circ$`], { format: EN_DEC, tol: 0.06, efter: '°' }); }
    ],
    C: [
      function () { var r = rnd(3, 20), v = 5 * rnd(4, 60), s = r * rad(v);
        return N(R`En cirkelbåge har radien $${r}$ cm och medelpunktsvinkeln $${v}^\circ$. Hur lång är bågen? Avrunda till en decimal.`, s, ['Gör om vinkeln till radianer först.'], [R`$${v}^\circ = \frac{${v}\pi}{180}$ rad`, R`$s = ${r} \cdot \frac{${v}\pi}{180} \approx ${d1(s)}$ cm`], { format: EN_DEC, tol: 0.06, efter: 'cm' }); },
      function () { var r = rnd(2, 12), v = pick([0.5, 0.8, 1, 1.2, 1.5, 2]), A = r * r * v / 2;
        return N(R`En cirkelsektor har radien $${r}$ m och vinkeln $${num(v)}$ radianer. Beräkna arean.`, A, [R`Sektorns area $= \frac{r^2 v}{2}$ (v i radianer).`], [R`$\frac{${r * r} \cdot ${num(v)}}{2} = ${num(A)}$ m²`], { format: TAL, efter: 'm²' }); },
      function () { var r = rnd(2, 10), v = pick([0.5, 1.5, 2, 2.5, 3]), s = r * v;
        return N(R`En cirkelbåge är $${num(s)}$ cm lång och radien är $${r}$ cm. Hur stor är medelpunktsvinkeln i radianer?`, v, [R`$s = r \cdot v$`], [R`$v = \frac{${num(s)}}{${r}} = ${num(v)}$ rad`], { format: TAL, efter: 'rad' }); },
      function () { var n = pick([5, 7, 9, 11, 13, 15, 17, 19]), v = Math.round(Math.sin(n * Math.PI / 2));
        return N(R`Beräkna $\sin\dfrac{${n}\pi}{2}$ exakt.`, v, [R`Dra bort hela varv ($2\pi$) först.`], [R`$\frac{${n}\pi}{2} = ${Math.floor(n / 4)} \cdot 2\pi + ${n % 4 === 1 ? R`\frac{\pi}{2}` : R`\frac{3\pi}{2}`}$`, R`$\sin ${n % 4 === 1 ? R`\frac{\pi}{2}` : R`\frac{3\pi}{2}`} = ${v}$`]); }
    ],
    A: [
      function () { var r = H.round(rnd(25, 60) / 100, 2), n = rnd(2, 12), v = 2 * Math.PI * r * n;
        return N(R`Ett hjul med radien $${num(r)}$ m snurrar $${n}$ varv per sekund. Hur snabbt rör sig en punkt på kanten? Avrunda till en decimal.`, v, ['Ett varv är 2π radianer.', 'Hastighet = båge per sekund.'], [R`Vinkel per sekund: $${n} \cdot 2\pi$ rad`, R`$v = ${num(r)} \cdot ${2 * n}\pi \approx ${d1(v)}$ m/s`], { format: EN_DEC, tol: 0.06, efter: 'm/s' }); },
      function () { var r = rnd(2, 10), A = rnd(2, r * r * 2), v = 2 * A / (r * r);
        return N(R`En cirkelsektor med radien $${r}$ cm har arean $${A}$ cm². Hur stor är vinkeln i radianer? Avrunda till två decimaler.`, v, [R`$A = \frac{r^2 v}{2}$`], [R`$v = \frac{2 \cdot ${A}}{${r * r}} \approx ${d2(v)}$ rad`], { format: TVA_DEC, tol: 0.006, efter: 'rad' }); },
      function () { var t = pick([1, 2, 3, 4, 5, 0.5, 2.5]);
        return N(R`En punkt startar i $(1, 0)$ och rör sig $${num(t)}$ längdenheter moturs längs enhetscirkeln. Vad är punktens x-koordinat? Avrunda till två decimaler.`, Math.cos(t), ['På enhetscirkeln är bågen lika med vinkeln i radianer.'], [R`Vinkeln är $${num(t)}$ rad`, R`$x = \cos ${num(t)} \approx ${d2(Math.cos(t))}$`], { format: TVA_DEC, tol: 0.006 }); },
      function () { var n = pick([3, 4, 6]), m = rnd(2 * n + 1, 6 * n); while (gcd(m, n) !== 1) m++; var k = (m / n) % 2;
        return N(R`Vinkeln $v$ ligger i $0 \le v < 2\pi$ och pekar åt samma håll som $\dfrac{${m}\pi}{${n}}$. Skriv $v = k\pi$. Vad är $k$?`, k, [R`Dra bort hela varv, $2\pi$, tills vinkeln är under $2\pi$.`], [R`$\frac{${m}\pi}{${n}} - ${Math.floor(m / n / 2)} \cdot 2\pi = ${frac(Math.round(k * n), n)}\pi$`], { format: 'Svara exakt, t.ex. 5/6.', etikett: '$k =$' }); }
    ]
  });

  /* ===== Trigonometriska ekvationer ===== */
  Plugga.nivaer('ma4/trigonometri/trigonometriska-ekvationer', {
    E: [
      function () { var v = pick([30, 45, 60]), s = pick([1, -1]), x1 = s === 1 ? v : 180 + v, x2 = s === 1 ? 180 - v : 360 - v;
        return F(R`Lös ekvationen $\sin x = ${s === 1 ? '' : '-'}${exakt(v, 1)}$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', x1, 0, '°'], ['$x_2 =$', x2, 0, '°']], GRADER, ['Rita enhetscirkeln. Vilka två punkter har den y-koordinaten?'], [R`Referensvinkel: $${v}^\circ$`, R`$x = ${x1}^\circ$ eller $x = ${x2}^\circ$`], true); },
      function () { var c = pick([0, 1, -1]), lsg = c === 0 ? [90, 270] : c === 1 ? [0] : [180];
        return F(R`Lös ekvationen $\cos x = ${c}$ för $0^\circ \le x < 360^\circ$.`, lsg.map(function (v, i) { return ['$x_' + (i + 1) + ' =$', v, 0, '°']; }), lsg.length > 1 ? GRADER : 'Svara i grader.', ['Cosinus är x-koordinaten på enhetscirkeln.'], [R`$x = ${lsg.join('^\\circ$ eller $x = ')}^\circ$`], true); },
      function () { var p = pick([[1, 45], [-1, 135], [R`\sqrt{3}`, 60], [R`-\sqrt{3}`, 120], [R`\frac{1}{\sqrt{3}}`, 30]]);
        return F(R`Lös ekvationen $\tan x = ${p[0]}$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', p[1], 0, '°'], ['$x_2 =$', p[1] + 180, 0, '°']], GRADER, ['Tangens har perioden 180°.'], [R`$x = ${p[1]}^\circ$ eller $x = ${p[1]}^\circ + 180^\circ = ${p[1] + 180}^\circ$`], true); },
      function () { var s = pick([1, -1]), k = rnd(2, 9);
        return N(R`Lös ekvationen $${k}\sin x = ${s * k}$ för $0^\circ \le x < 360^\circ$.`, s === 1 ? 90 : 270, ['Dela med ' + k + '.'], [R`$\sin x = ${s}$`, R`$x = ${s === 1 ? 90 : 270}^\circ$`], { efter: '°' }); }
    ],
    C: [
      function () { var k = rnd(2, 6), m = nz(-9, 9), v = pick([30, 60]), n = k * (v === 30 ? 0.5 : 0) + m;
        if (v === 60) { return F(R`Lös ekvationen $2\cos x ${sgn(m)} ${Math.abs(m)} = ${1 + m}$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', 60, 0, '°'], ['$x_2 =$', 300, 0, '°']], GRADER, ['Lös ut cos x först.'], [R`$2\cos x = 1$, $\cos x = \frac{1}{2}$`, R`$x = 60^\circ$ eller $x = 300^\circ$`], true); }
        return F(R`Lös ekvationen $${2 * k}\sin x ${sgn(m)} ${Math.abs(m)} = ${k + m}$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', 30, 0, '°'], ['$x_2 =$', 150, 0, '°']], GRADER, ['Lös ut sin x först.'], [R`$${2 * k}\sin x = ${k}$, $\sin x = \frac{1}{2}$`, R`$x = 30^\circ$ eller $x = 150^\circ$`], true); },
      function () { var p = pick([[R`\frac{1}{2}`, 30], [R`\frac{\sqrt{3}}{2}`, 60], ['1', 90]]), k = pick([2, 3]);
        var l = p[1] === 90 ? [90 / k] : [p[1] / k, (180 - p[1]) / k];
        return F(R`Lös ekvationen $\sin ${k}x = ${p[0]}$ för $0^\circ \le x < ${180 / k}^\circ$.`, l.map(function (v, i) { return ['$x_' + (i + 1) + ' =$', v, 0.01, '°']; }), l.length > 1 ? GRADER : 'Svara i grader.', ['Lös först för vinkeln ' + k + 'x i intervallet 0° till 180°.'], [R`$${k}x = ${p[1]}^\circ${p[1] === 90 ? '' : R`$ eller $${k}x = ${180 - p[1]}^\circ`}$`, R`$x = ${l.map(num).join(R`^\circ$ eller $x = `)}^\circ$`], true); },
      function () { var k = pick([1, -1]);
        return F(R`Lös ekvationen $\sin x = ${k === 1 ? '' : '-'}\cos x$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', k === 1 ? 45 : 135, 0, '°'], ['$x_2 =$', k === 1 ? 225 : 315, 0, '°']], GRADER, ['Dela båda sidor med cos x.'], [R`$\tan x = ${k}$`, R`$x = ${k === 1 ? 45 : 135}^\circ$ eller $x = ${k === 1 ? 225 : 315}^\circ$`], true); },
      function () { var w = 10 * rnd(1, 8);
        return F(R`Lös ekvationen $\cos(x - ${w}^\circ) = 0$ för $0^\circ \le x < 360^\circ$.`, [['$x_1 =$', 90 + w, 0, '°'], ['$x_2 =$', 270 + w, 0, '°']], GRADER, ['Vilka vinklar har cosinus noll?'], [R`$x - ${w}^\circ = 90^\circ$ eller $270^\circ$`, R`$x = ${90 + w}^\circ$ eller $x = ${270 + w}^\circ$`], true); }
    ],
    A: [
      function () { var p = pick([[R`\frac{1}{4}`, 30], [R`\frac{3}{4}`, 60], [R`\frac{1}{2}`, 45]]);
        return F(R`Lös ekvationen $\sin^2 x = ${p[0]}$ för $0^\circ \le x \le 180^\circ$.`, [['$x_1 =$', p[1], 0, '°'], ['$x_2 =$', 180 - p[1], 0, '°']], GRADER, ['Dra roten ur. I intervallet är sin x ≥ 0.'], [R`$\sin x = ${exakt(p[1], 1)}$ (negativa roten ger inget i intervallet)`, R`$x = ${p[1]}^\circ$ eller $x = ${180 - p[1]}^\circ$`], true); },
      function () { var s = pick([1, -1]);
        return F(R`Lös ekvationen $2\cos^2 x ${s === 1 ? '+' : '-'} \cos x - 1 = 0$ för $0^\circ \le x < 360^\circ$.`, s === 1 ? [['$x_1 =$', 60, 0, '°'], ['$x_2 =$', 180, 0, '°'], ['$x_3 =$', 300, 0, '°']] : [['$x_1 =$', 0, 0, '°'], ['$x_2 =$', 120, 0, '°'], ['$x_3 =$', 240, 0, '°']], GRADER, ['Sätt t = cos x och lös andragradsekvationen.'], s === 1 ? [R`$2t^2 + t - 1 = 0$ ger $t = \frac{1}{2}$ eller $t = -1$`, R`$x = 60^\circ$, $300^\circ$ eller $180^\circ$`] : [R`$2t^2 - t - 1 = 0$ ger $t = 1$ eller $t = -\frac{1}{2}$`, R`$x = 0^\circ$, $120^\circ$ eller $240^\circ$`], true); },
      function () { var c = H.round(rnd(10, 90) / 100, 2), v = deg(Math.asin(c));
        return F(R`Lös ekvationen $\sin x = ${num(c)}$ för $0^\circ \le x < 360^\circ$. Avrunda till en decimal.`, [['$x_1 =$', v, 0.06, '°'], ['$x_2 =$', 180 - v, 0.06, '°']], 'Fyll i båda lösningarna med en decimal, i valfri ordning.', [R`Räknaren ger en lösning med $\sin^{-1}$. Var finns den andra?`], [R`$x_1 = \sin^{-1} ${num(c)} \approx ${d1(v)}^\circ$`, R`$x_2 = 180^\circ - ${d1(v)}^\circ = ${d1(180 - v)}^\circ$`], true); },
      function () { var k = rnd(2, 6), c = pick([R`\frac{1}{2}`, R`\frac{1}{3}`, R`0{,}8`]);
        return N(R`Hur många lösningar har ekvationen $\sin ${k}x = ${c}$ i intervallet $0^\circ \le x < 360^\circ$?`, 2 * k, ['Hur många hela perioder får plats i intervallet?', 'Hur många lösningar finns per period?'], [R`Perioden är $\frac{360^\circ}{${k}}$, så $${k}$ hela perioder får plats.`, R`Två lösningar per period: $${2 * k}$ lösningar`]); }
    ]
  });

  /* ===== Trigonometriska grafer ===== */
  Plugga.nivaer('ma4/trigonometri/trigonometriska-grafer', {
    E: [
      function () { var A = nz(-9, 9), B = rnd(1, 6), C = rnd(-5, 5);
        return N(R`Vilken amplitud har $y = ${koef(A, R`\sin ${B === 1 ? '' : B}x`)}${C === 0 ? '' : ' ' + sgn(C) + ' ' + Math.abs(C)}$?`, Math.abs(A), ['Amplituden är talet framför sin, utan tecken.'], [R`Amplituden är $|${A}| = ${Math.abs(A)}$`]); },
      function () { var B = pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
        return N(R`Bestäm perioden i grader för $y = \sin ${B}x$.`, 360 / B, [R`Perioden för $\sin kx$ är $\frac{360^\circ}{k}$.`], [R`$\frac{360^\circ}{${B}} = ${num(360 / B)}^\circ$`], { efter: '°', format: TAL }); },
      function () { var A = rnd(1, 9), C = nz(-9, 9);
        return N(R`Vilket är det största värdet som $y = ${A}\sin x ${sgn(C)} ${Math.abs(C)}$ kan anta?`, A + C, ['sin x är som störst 1.'], [R`$${A} \cdot 1 ${sgn(C)} ${Math.abs(C)} = ${A + C}$`]); },
      function () { var A = rnd(1, 9), C = nz(-9, 9);
        return N(R`Vilket är det minsta värdet som $y = ${A}\cos x ${sgn(C)} ${Math.abs(C)}$ kan anta?`, -A + C, ['cos x är som minst −1.'], [R`$${A} \cdot (-1) ${sgn(C)} ${Math.abs(C)} = ${C - A}$`]); }
    ],
    C: [
      function () { var k = pick([2, 3, 4, 5, 6]);
        return N(R`Bestäm perioden för $y = \cos ${k}x$ i radianer. Svaret är $c\pi$. Vad är $c$?`, 2 / k, [R`Perioden för $\cos kx$ är $\frac{2\pi}{k}$.`], [R`$\frac{2\pi}{${k}} = ${frac(2, k)}\pi$`], { format: 'Svara exakt, t.ex. 2/3.', etikett: '$c =$' }); },
      function () { var A = rnd(1, 6), C = nz(-6, 6);
        return F(R`En kurva $y = A\sin x + C$ har största värdet $${A + C}$ och minsta värdet $${C - A}$. Bestäm $A$ ($A > 0$) och $C$.`, [['$A =$', A], ['$C =$', C]], 'Fyll i A och C.', ['Amplituden är halva skillnaden. C ligger mitt emellan.'], [R`$A = \frac{${A + C} - ${par(C - A)}}{2} = ${A}$`, R`$C = \frac{${A + C} + ${par(C - A)}}{2} = ${C}$`]); },
      function () { var v = 10 * rnd(1, 17);
        return N(R`Kurvan $y = \sin(x - ${v}^\circ)$ är $y = \sin x$ förskjuten åt höger. Ange det minsta positiva nollstället.`, v, ['Var har sin x sitt första nollställe efter 0°? Hur flyttas det?'], [R`$\sin(x - ${v}^\circ) = 0$ när $x - ${v}^\circ = 0^\circ$`, R`$x = ${v}^\circ$`], { efter: '°' }); },
      function () { var A = rnd(2, 9), B = pick([2, 3, 4, 6]);
        return F(R`Kurvan $y = A\sin Bx$ har största värdet $${A}$ och perioden $${360 / B}^\circ$. Bestäm $A$ och $B$ ($A, B > 0$).`, [['$A =$', A], ['$B =$', B]], 'Fyll i A och B.', [R`Perioden är $\frac{360^\circ}{B}$.`], [R`$A = ${A}$`, R`$\frac{360^\circ}{B} = ${360 / B}^\circ$ ger $B = ${B}$`]); }
    ],
    A: [
      function () { var A = H.round(rnd(5, 25) / 10, 1), C = H.round(rnd(20, 40) / 10, 1), B = pick([15, 30]);
        return N(R`Vattendjupet i en hamn är $h(t) = ${num(C)} + ${num(A)}\sin(${B}t^\circ)$ meter, där $t$ är tiden i timmar efter midnatt. När är det högvatten första gången?`, 90 / B, [R`Högvatten när $\sin = 1$.`], [R`$${B}t = 90$`, R`$t = ${num(90 / B)}$ h efter midnatt`], { format: TAL, efter: 'h' }); },
      function () { var a = nz(-6, 6), b = nz(-6, 6), p = a + b, q = b - a;
        return F(R`$f(x) = a\sin x + b$. Man vet att $f(90^\circ) = ${p}$ och $f(270^\circ) = ${q}$. Bestäm $a$ och $b$.`, [['$a =$', a], ['$b =$', b]], 'Fyll i a och b.', ['sin 90° = 1 och sin 270° = −1.'], [R`$a + b = ${p}$ och $-a + b = ${q}$`, R`$b = ${b}$, $a = ${a}$`]); },
      function () { var B = rnd(2, 9);
        return N(R`Hur många gånger antar $y = \sin ${B}x$ sitt största värde i intervallet $0^\circ \le x < 360^\circ$?`, B, ['Ett maximum per period.'], [R`Perioden är $\frac{360^\circ}{${B}}$, så $${B}$ perioder ryms. Ett maximum per period: $${B}$`]); },
      function () { var t = pick(TRIP);
        return N(R`$${t[0]}\sin x + ${t[1]}\cos x$ kan skrivas som $R\sin(x + v)$. Bestäm $R$ ($R > 0$).`, t[2], [R`$R = \sqrt{a^2 + b^2}$`], [R`$R = \sqrt{${t[0] * t[0]} + ${t[1] * t[1]}} = ${t[2]}$`], { etikett: '$R =$' }); }
    ]
  });

  /* ===== Trigonometriska formler ===== */
  Plugga.nivaer('ma4/trigonometri/trigonometriska-formler', {
    E: [
      function () { var v = rnd(1, 89);
        return N(R`Beräkna $\sin^2 ${v}^\circ + \cos^2 ${v}^\circ$.`, 1, ['Trigonometriska ettan.'], [R`$\sin^2 v + \cos^2 v = 1$ för alla $v$`]); },
      function () { var t = pick(TRIP), s = t[0], c = t[1], h = t[2];
        return N(R`$\sin v = \frac{${s}}{${h}}$ och $\cos v = \frac{${c}}{${h}}$. Beräkna $\sin 2v$.`, 2 * s * c / (h * h), [R`$\sin 2v = 2\sin v \cos v$`], [R`$2 \cdot \frac{${s}}{${h}} \cdot \frac{${c}}{${h}} = \frac{${2 * s * c}}{${h * h}} = ${frac(2 * s * c, h * h)}$`], { format: TAL }); },
      function () { var q = rnd(3, 9), p = rnd(1, q - 1); while (gcd(p, q) !== 1) p = rnd(1, q - 1);
        return N(R`$\sin v = \frac{${p}}{${q}}$. Beräkna $\cos 2v$ exakt.`, 1 - 2 * p * p / (q * q), [R`$\cos 2v = 1 - 2\sin^2 v$`], [R`$1 - 2 \cdot \frac{${p * p}}{${q * q}} = ${frac(q * q - 2 * p * p, q * q)}$`], { format: TAL }); },
      function () { var v = rnd(10, 80), k = H.round(Math.sin(rad(v)), 2);
        return N(R`$\sin ${v}^\circ \approx ${num(k)}$. Vad är $\sin(-${v}^\circ)$?`, -k, [R`Sinus är en udda funktion: $\sin(-v) = -\sin v$.`], [R`$\sin(-${v}^\circ) = -\sin ${v}^\circ \approx ${num(-k)}$`], { format: TAL }); }
    ],
    C: [
      function () { var A = pick(TRIP), B = pick(TRIP), sa = A[0], ca = A[1], ha = A[2], sb = B[0], cb = B[1], hb = B[2];
        return N(R`$\sin u = \frac{${sa}}{${ha}}$, $\cos u = \frac{${ca}}{${ha}}$, $\sin w = \frac{${sb}}{${hb}}$ och $\cos w = \frac{${cb}}{${hb}}$. Beräkna $\sin(u + w)$.`, (sa * cb + ca * sb) / (ha * hb), [R`$\sin(u + w) = \sin u \cos w + \cos u \sin w$`], [R`$\frac{${sa} \cdot ${cb} + ${ca} \cdot ${sb}}{${ha * hb}} = ${frac(sa * cb + ca * sb, ha * hb)}$`], { format: TAL }); },
      function () { var q = rnd(3, 9), p = rnd(1, q - 1); while (gcd(p, q) !== 1) p = rnd(1, q - 1);
        return N(R`$\cos v = \frac{${p}}{${q}}$. Beräkna $\cos 2v$ exakt.`, 2 * p * p / (q * q) - 1, [R`$\cos 2v = 2\cos^2 v - 1$`], [R`$2 \cdot \frac{${p * p}}{${q * q}} - 1 = ${frac(2 * p * p - q * q, q * q)}$`], { format: TAL }); },
      function () { var A = pick(TRIP), B = pick(TRIP);
        return N(R`$u$ och $w$ är spetsiga, $\cos u = \frac{${A[1]}}{${A[2]}}$ och $\cos w = \frac{${B[1]}}{${B[2]}}$. Beräkna $\cos(u - w)$.`, (A[1] * B[1] + A[0] * B[0]) / (A[2] * B[2]), [R`$\cos(u - w) = \cos u \cos w + \sin u \sin w$`, 'Ta fram sinusvärdena med trigonometriska ettan.'], [R`$\sin u = \frac{${A[0]}}{${A[2]}}$ och $\sin w = \frac{${B[0]}}{${B[2]}}$`, R`$\frac{${A[1] * B[1]} + ${A[0] * B[0]}}{${A[2] * B[2]}} = ${frac(A[1] * B[1] + A[0] * B[0], A[2] * B[2])}$`], { format: TAL }); },
      function () { var t = pick(TRIP);
        return N(R`$v$ är trubbig och $\sin v = \frac{${t[0]}}{${t[2]}}$. Beräkna $\sin 2v$.`, -2 * t[0] * t[1] / (t[2] * t[2]), ['Ta fram cos v först. Vilket tecken har den?'], [R`$\cos v = -\frac{${t[1]}}{${t[2]}}$`, R`$\sin 2v = 2 \cdot \frac{${t[0]}}{${t[2]}} \cdot \left(-\frac{${t[1]}}{${t[2]}}\right) = ${frac(-2 * t[0] * t[1], t[2] * t[2])}$`], { format: TAL }); }
    ],
    A: [
      function () { var q = rnd(2, 7), p = rnd(1, 9);
        return N(R`$\tan v = \frac{${p}}{${q}}$. Beräkna $\cos 2v$ exakt.`, (q * q - p * p) / (q * q + p * p), [R`$\cos 2v = \cos^2 v - \sin^2 v$. Dela med $\cos^2 v + \sin^2 v$.`], [R`$\cos 2v = \frac{1 - \tan^2 v}{1 + \tan^2 v}$`, R`$= \frac{${q * q} - ${p * p}}{${q * q} + ${p * p}} = ${frac(q * q - p * p, q * q + p * p)}$`], { format: TAL }); },
      function () { var A = pick(TRIP), B = pick(TRIP);
        return N(R`$u$ är trubbig med $\sin u = \frac{${A[0]}}{${A[2]}}$, och $w$ är spetsig med $\sin w = \frac{${B[0]}}{${B[2]}}$. Beräkna $\sin(u + w)$.`, (A[0] * B[1] - A[1] * B[0]) / (A[2] * B[2]), ['Ta fram cosinusvärdena. Tänk på tecknet för den trubbiga vinkeln.'], [R`$\cos u = -\frac{${A[1]}}{${A[2]}}$ och $\cos w = \frac{${B[1]}}{${B[2]}}$`, R`$\sin(u + w) = \frac{${A[0] * B[1]} - ${A[1] * B[0]}}{${A[2] * B[2]}} = ${frac(A[0] * B[1] - A[1] * B[0], A[2] * B[2])}$`], { format: TAL }); },
      function () {
        return F(R`Lös ekvationen $\sin 2x = \sin x$ för $0^\circ \le x \le 180^\circ$.`, [['$x_1 =$', 0, 0, '°'], ['$x_2 =$', 60, 0, '°'], ['$x_3 =$', 180, 0, '°']], GRADER, [R`Skriv $\sin 2x = 2\sin x\cos x$ och bryt ut $\sin x$.`], [R`$\sin x(2\cos x - 1) = 0$`, R`$\sin x = 0$ ger $0^\circ$ och $180^\circ$, $\cos x = \frac{1}{2}$ ger $60^\circ$`], true); },
      function () { var q = rnd(3, 9), p = nz(-q + 1, q - 1); while (gcd(p, q) !== 1) p = nz(-q + 1, q - 1);
        return N(R`$\cos 2v = \frac{${p}}{${q}}$. Beräkna $\cos^2 v$.`, (q + p) / (2 * q), [R`$\cos 2v = 2\cos^2 v - 1$`], [R`$\cos^2 v = \frac{1 + \cos 2v}{2} = \frac{${q} + ${par(p)}}{${2 * q}} = ${frac(q + p, 2 * q)}$`], { format: TAL }); }
    ]
  });

  /* ===== Kedjeregeln ===== */
  Plugga.nivaer('ma4/derivator/kedjeregeln', {
    E: [
      function () { var a = nz(-4, 4), b = nz(-5, 5), n = rnd(2, 4), x = rnd(-2, 2), v = n * a * Math.pow(a * x + b, n - 1);
        return N(R`$f(x) = (${lin(a, b)})^{${n}}$. Beräkna $f'(${x})$.`, v, ['Yttre derivata gånger inre derivata.'], [R`$f'(x) = ${n}(${lin(a, b)})${n === 2 ? '' : '^{' + (n - 1) + '}'} \cdot ${par(a)}$`, R`$f'(${x}) = ${n * a} \cdot ${n === 2 ? par(a * x + b) : par(a * x + b) + '^{' + (n - 1) + '}'} = ${v}$`]); },
      function () { var a = nz(-6, 6), k = nz(-5, 5);
        return N(R`$f(x) = ${koef(a, 'e^{' + k + 'x}')}$. Beräkna $f'(0)$.`, a * k, ['Inre derivatan av ' + k + 'x är ' + k + '.'], [R`$f'(x) = ${a * k}e^{${k}x}$`, R`$f'(0) = ${a * k}$`]); },
      function () { var k = nz(-6, 6), a = nz(-5, 5);
        return N(R`$f(x) = ${koef(a, R`\sin(${k}x)`)}$. Beräkna $f'(0)$.`, a * k, [R`$(\sin kx)' = k\cos kx$`], [R`$f'(x) = ${a * k}\cos(${k}x)$`, R`$f'(0) = ${a * k} \cdot 1 = ${a * k}$`]); },
      function () { var a = rnd(1, 5), s = rnd(1, 6), x = rnd(0, 6), b = s * s - a * x;
        return N(R`$f(x) = \sqrt{${lin(a, b)}}$. Beräkna $f'(${x})$.`, a / (2 * s), [R`$\sqrt{u} = u^{1/2}$, derivatan är $\frac{u'}{2\sqrt{u}}$`], [R`$f'(x) = \frac{${a}}{2\sqrt{${lin(a, b)}}}$`, R`$f'(${x}) = \frac{${a}}{2\sqrt{${s * s}}} = ${frac(a, 2 * s)}$`], { format: TAL }); }
    ],
    C: [
      function () { var b = nz(-9, 9), a = rnd(1, 5);
        return N(R`$f(x) = ${koef(a, 'e^{x^2 ' + sgn(b) + ' ' + Math.abs(b) + 'x}')}$. Beräkna $f'(0)$.`, a * b, ['Inre derivatan är 2x ' + sgn(b) + ' ' + Math.abs(b) + '.'], [R`$f'(x) = ${a}(${lin(2, b)})e^{x^2 ${sgn(b)} ${Math.abs(b)}x}$`, R`$f'(0) = ${a} \cdot ${par(b)} \cdot 1 = ${a * b}$`]); },
      function () { var a = nz(-3, 3), n = rnd(2, 4), v = n * Math.pow(1 + a, n - 1) * 2;
        return N(R`$f(x) = (x^2 ${sgn(a)} ${Math.abs(a)})^{${n}}$. Beräkna $f'(1)$.`, v, ['Inre derivatan är 2x.'], [R`$f'(x) = ${n}(x^2 ${sgn(a)} ${Math.abs(a)})${n === 2 ? '' : '^{' + (n - 1) + '}'} \cdot 2x$`, R`$f'(1) = ${n} \cdot ${n === 2 ? par(1 + a) : par(1 + a) + '^{' + (n - 1) + '}'} \cdot 2 = ${v}$`]); },
      function () { var a = nz(-6, 6);
        return N(R`$f(x) = ${koef(a, R`\sin^2 x`)}$. Beräkna $f'\left(\frac{\pi}{4}\right)$.`, a, [R`$\sin^2 x = (\sin x)^2$. Yttre derivata gånger inre.`], [R`$f'(x) = ${2 * a}\sin x\cos x$`, R`$f'\left(\frac{\pi}{4}\right) = ${2 * a} \cdot \frac{1}{\sqrt{2}} \cdot \frac{1}{\sqrt{2}} = ${a}$`]); },
      function () { var a = nz(-4, 4), b = nz(-6, 6), x = rnd(-2, 2); while (a * x + b === 0) x++;
        return N(R`$f(x) = \dfrac{1}{${lin(a, b)}}$. Beräkna $f'(${x})$.`, -a / Math.pow(a * x + b, 2), [R`$\frac{1}{u} = u^{-1}$`], [R`$f'(x) = \frac{${-a}}{(${lin(a, b)})^2}$`, R`$f'(${x}) = ${eq(-a, Math.pow(a * x + b, 2))}$`], { format: TAL }); }
    ],
    A: [
      function () { var a = rnd(1, 4), x = nz(-2, 2); while (x * x === a) x = nz(-2, 2); var v = 3 * Math.pow(x * x - a, 2) * 2 * x;
        return N(R`Bestäm lutningen för tangenten till $y = (x^2 - ${a})^3$ i punkten där $x = ${x}$.`, v, ['Kedjeregeln: inre derivatan är 2x.'], [R`$y' = 3(x^2 - ${a})^2 \cdot 2x$`, R`$y'(${x}) = 3 \cdot ${par(x * x - a)}^2 \cdot ${2 * x} = ${v}$`]); },
      function () { var a = pick([1, 2, 3]), x = pick([1, 2]), v = -a * x * Math.exp(-a * x * x / 2);
        return N(R`$f(x) = e^{-${a === 1 ? '' : a}x^2/2}$. Beräkna $f'(${x})$ med tre decimaler.`, v, ['Inre derivatan av −' + (a === 1 ? '' : a) + 'x²/2 är −' + (a === 1 ? '' : a) + 'x.'], [R`$f'(x) = -${a === 1 ? '' : a}x\,e^{-${a === 1 ? '' : a}x^2/2}$`, R`$f'(${x}) = ${-a * x}e^{${-a * x * x / 2 === Math.round(-a * x * x / 2) ? -a * x * x / 2 : num(-a * x * x / 2)}} \approx ${v.toFixed(3).replace('.', '{,}')}$`], { format: 'Svara med tre decimaler.', tol: 0.0006 }); },
      function () { var k = nz(-5, 5), n = rnd(2, 4), m = n * k;
        return N(R`$f(x) = (kx + 1)^{${n}}$ och $f'(0) = ${m}$. Bestäm $k$.`, k, ['Derivera med k kvar och sätt in x = 0.'], [R`$f'(x) = ${n}(kx + 1)^{${n - 1}} \cdot k$`, R`$f'(0) = ${n}k = ${m}$, $k = ${k}$`], { etikett: '$k =$' }); },
      function () { var c = pick([2, 3, 4, 5]), Rr = pick([10, 20, 30, 50]), v = 2 * Math.PI * Rr * c;
        return N(R`Radien i en cirkelformad oljefläck ökar med $${c}$ cm/s. Hur snabbt ökar arean när radien är $${Rr}$ cm? Avrunda till heltal.`, v, [R`$A = \pi r^2$, där $r$ beror på tiden.`, 'Kedjeregeln: dA/dt = dA/dr · dr/dt.'], [R`$\frac{dA}{dt} = 2\pi r \cdot \frac{dr}{dt}$`, R`$2\pi \cdot ${Rr} \cdot ${c} \approx ${Math.round(v)}$ cm²/s`], { tol: 1, efter: 'cm²/s' }); }
    ]
  });

  /* ===== Produkt- och kvotregeln ===== */
  Plugga.nivaer('ma4/derivator/produkt-kvot', {
    E: [
      function () { var a = nz(-9, 9);
        return N(R`$f(x) = ${koef(a, 'x')}e^x$. Beräkna $f'(0)$.`, a, ["Produktregeln: (uv)′ = u′v + uv′."], [R`$f'(x) = ${a}e^x + ${a}xe^x$`, R`$f'(0) = ${a} + 0 = ${a}$`]); },
      function () { var a = nz(-6, 6), b = nz(-6, 6), t = nz(-4, 4);
        return N(R`$f(x) = (${lin(1, a)})(${lin(1, b)})$. Beräkna $f'(${t})$ med produktregeln.`, 2 * t + a + b, ["(uv)′ = u′v + uv′, där u′ = v′ = 1."], [R`$f'(x) = (${lin(1, b)}) + (${lin(1, a)}) = ${lin(2, a + b)}$`, R`$f'(${t}) = ${2 * t + a + b}$`]); },
      function () { var a = nz(-5, 5);
        return N(R`$f(x) = ${koef(a, 'x^2')}e^x$. Då är $f'(1) = A e$. Bestäm $A$.`, 3 * a, ['Produktregeln.'], [R`$f'(x) = ${2 * a}xe^x + ${a}x^2e^x$`, R`$f'(1) = ${2 * a}e + ${a}e = ${3 * a}e$`], { etikett: '$A =$' }); },
      function () { var a = nz(-9, 9);
        return N(R`$f(x) = \dfrac{x}{${lin(1, a)}}$. Beräkna $f'(0)$.`, 1 / a, [R`Kvotregeln: $\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$`], [R`$f'(x) = \frac{(${lin(1, a)}) - x}{(${lin(1, a)})^2} = \frac{${a}}{(${lin(1, a)})^2}$`, R`$f'(0) = \frac{${a}}{${a * a}} = ${frac(1, a)}$`], { format: TAL }); }
    ],
    C: [
      function () { var a = nz(-6, 6), b = nz(-6, 6), t = rnd(-3, 4); while (t + b === 0) t++;
        return N(R`$f(x) = \dfrac{${lin(1, a)}}{${lin(1, b)}}$. Beräkna $f'(${t})$.`, (b - a) / Math.pow(t + b, 2), ['Kvotregeln.'], [R`$f'(x) = \frac{(${lin(1, b)}) - (${lin(1, a)})}{(${lin(1, b)})^2} = \frac{${b - a}}{(${lin(1, b)})^2}$`, R`$f'(${t}) = ${eq(b - a, Math.pow(t + b, 2))}$`], { format: TAL }); },
      function () { var a = nz(-6, 6);
        return N(R`$f(x) = ${koef(a, 'x')}\sin x$. Då är $f'(\pi) = c\pi$. Bestäm $c$.`, -a, ['Produktregeln.', 'sin π = 0 och cos π = −1.'], [R`$f'(x) = ${koef(a, R`\sin x`)} ${sgn(a)} ${koef(Math.abs(a), R`x\cos x`)}$`, R`$f'(\pi) = ${a} \cdot 0 ${sgn(a)} ${Math.abs(a)}\pi \cdot (-1) = ${-a}\pi$`], { etikett: '$c =$' }); },
      function () { var k = nz(-5, 5); if (Math.abs(k) === 1) k *= 2;
        return N(R`$f(x) = \dfrac{e^{${k}x}}{x}$. Lös ekvationen $f'(x) = 0$.`, 1 / k, ['Kvotregeln, och bryt ut e^{' + k + 'x}.'], [R`$f'(x) = \frac{${k}xe^{${k}x} - e^{${k}x}}{x^2} = \frac{e^{${k}x}(${k}x - 1)}{x^2}$`, R`$${k}x - 1 = 0$ ger $x = ${frac(1, k)}$`], { format: TAL, etikett: '$x =$' }); },
      function () { var a = rnd(1, 6), t = rnd(1, 4);
        return N(R`$f(x) = \dfrac{x^2}{x + ${a}}$. Beräkna $f'(${t})$.`, (t * t + 2 * a * t) / Math.pow(t + a, 2), ['Kvotregeln.'], [R`$f'(x) = \frac{2x(x + ${a}) - x^2}{(x + ${a})^2} = \frac{x^2 + ${2 * a}x}{(x + ${a})^2}$`, R`$f'(${t}) = ${eq(t * t + 2 * a * t, Math.pow(t + a, 2))}$`], { format: TAL }); }
    ],
    A: [
      function () { var k = pick([1, 2, 3, 4, 5, 0.5]);
        return N(R`Bestäm x-koordinaten för maximipunkten till $f(x) = xe^{-${num(k)}x}$.`, 1 / k, ["Produktregeln, sätt f′(x) = 0."], [R`$f'(x) = e^{-${num(k)}x} - ${num(k)}xe^{-${num(k)}x} = e^{-${num(k)}x}(1 - ${num(k)}x)$`, R`$1 - ${num(k)}x = 0$ ger $x = ${num(1 / k)}$`], { format: TAL, etikett: '$x =$' }); },
      function () { var n = rnd(2, 6);
        return N(R`$f(x) = x^{${n}}e^{-x}$ för $x > 0$. För vilket x har $f$ sitt största värde?`, n, ['Produktregeln och bryt ut x^{' + (n - 1) + '}e^{−x}.'], [R`$f'(x) = ${n}x^{${n - 1}}e^{-x} - x^{${n}}e^{-x} = x^{${n - 1}}e^{-x}(${n} - x)$`, R`$f'(x) = 0$ för $x = ${n}$, där derivatan byter tecken från + till −`], { etikett: '$x =$' }); },
      function () { var a = nz(-4, 4), m = nz(-3, 3), b = a * m;
        return N(R`$f(x) = (${lin(a, b)})e^x$. Lös ekvationen $f'(x) = 0$.`, -(a + b) / a, ['Produktregeln och bryt ut e^x.'], [R`$f'(x) = ${a}e^x + (${lin(a, b)})e^x = (${lin(a, a + b)})e^x$`, R`$${lin(a, a + b)} = 0$ ger $x = ${num(-(a + b) / a)}$`], { etikett: '$x =$' }); },
      function () { var a = rnd(1, 6);
        return N(R`Bestäm det största värdet av $f(x) = \dfrac{x}{x^2 + ${a * a}}$.`, 1 / (2 * a), ['Kvotregeln. Var är derivatan noll?'], [R`$f'(x) = \frac{${a * a} - x^2}{(x^2 + ${a * a})^2}$, noll för $x = \pm ${a}$`, R`Maximum i $x = ${a}$: $f(${a}) = \frac{${a}}{${2 * a * a}} = ${frac(1, 2 * a)}$`], { format: TAL }); }
    ]
  });

  /* ===== ln och trigonometriska funktioner ===== */
  Plugga.nivaer('ma4/derivator/ln-trig', {
    E: [
      function () { var a = nz(-9, 9), t = rnd(1, 8);
        return N(R`$f(x) = ${koef(a, R`\ln x`)}$. Beräkna $f'(${t})$.`, a / t, [R`$(\ln x)' = \frac{1}{x}$`], [R`$f'(x) = \frac{${a}}{x}$`, R`$f'(${t}) = ${frac(a, t)}$`], { format: TAL }); },
      function () { var a = nz(-9, 9);
        return N(R`$f(x) = ${koef(a, R`\sin x`)}$. Beräkna $f'(0)$.`, a, [R`$(\sin x)' = \cos x$`], [R`$f'(x) = ${koef(a, R`\cos x`)}$`, R`$f'(0) = ${a} \cdot 1 = ${a}$`]); },
      function () { var a = nz(-9, 9);
        return N(R`$f(x) = ${koef(a, R`\cos x`)}$. Beräkna $f'\left(\frac{\pi}{2}\right)$.`, -a, [R`$(\cos x)' = -\sin x$`], [R`$f'(x) = ${koef(-a, R`\sin x`)}$`, R`$f'\left(\frac{\pi}{2}\right) = ${-a} \cdot 1 = ${-a}$`]); },
      function () { var k = rnd(2, 9), t = rnd(1, 9);
        return N(R`$f(x) = \ln ${k}x$. Beräkna $f'(${t})$.`, 1 / t, [R`$\ln ${k}x = \ln ${k} + \ln x$`], [R`$f'(x) = \frac{1}{x}$ (konstanten $\ln ${k}$ försvinner)`, R`$f'(${t}) = ${frac(1, t)}$`], { format: TAL }); }
    ],
    C: [
      function () { var a = rnd(1, 9), t = nz(-4, 4);
        return N(R`$f(x) = \ln(x^2 + ${a})$. Beräkna $f'(${t})$.`, 2 * t / (t * t + a), [R`$(\ln u)' = \frac{u'}{u}$`], [R`$f'(x) = \frac{2x}{x^2 + ${a}}$`, R`$f'(${t}) = ${eq(2 * t, t * t + a)}$`], { format: TAL }); },
      function () { var a = nz(-5, 5), k = rnd(1, 5), b = rnd(1, 9), t = rnd(0, 4);
        return N(R`$f(x) = ${koef(a, R`\ln(${lin(k, b)})`)}$. Beräkna $f'(${t})$.`, a * k / (k * t + b), [R`$(\ln u)' = \frac{u'}{u}$`], [R`$f'(x) = \frac{${a * k}}{${lin(k, b)}}$`, R`$f'(${t}) = ${eq(a * k, k * t + b)}$`], { format: TAL }); },
      function () { var a = nz(-6, 6);
        return N(R`$f(x) = ${koef(a, R`\tan x`)}$. Beräkna $f'\left(\frac{\pi}{4}\right)$.`, 2 * a, [R`$(\tan x)' = \frac{1}{\cos^2 x}$`], [R`$\cos^2\frac{\pi}{4} = \frac{1}{2}$`, R`$f'\left(\frac{\pi}{4}\right) = ${a} \cdot 2 = ${2 * a}$`]); },
      function () { var k = rnd(1, 4);
        return N(R`$f(x) = x\ln x$. Beräkna $f'(e^{${k}})$.`, k + 1, ['Produktregeln.', R`$\ln e^k = k$`], [R`$f'(x) = \ln x + 1$`, R`$f'(e^{${k}}) = ${k} + 1 = ${k + 1}$`]); }
    ],
    A: [
      function () {
        return N(R`Bestäm x-koordinaten för minimipunkten till $f(x) = x\ln x$. Svara med två decimaler.`, 1 / Math.E, ["f′(x) = ln x + 1."], [R`$\ln x + 1 = 0$ ger $x = e^{-1}$`, R`$x = \frac{1}{e} \approx 0{,}37$`], { format: TVA_DEC, tol: 0.006, etikett: '$x =$' }); },
      function () { var a = nz(-6, 6);
        return N(R`$f(x) = ${koef(a, R`\ln(\cos x)`)}$. Beräkna $f'\left(\frac{\pi}{4}\right)$.`, -a, [R`$(\ln u)' = \frac{u'}{u}$`], [R`$f'(x) = ${a} \cdot \frac{-\sin x}{\cos x} = ${koef(-a, R`\tan x`)}$`, R`$f'\left(\frac{\pi}{4}\right) = ${-a}$`]); },
      function () { var k = rnd(1, 4);
        return F(R`Bestäm tangenten till $y = \ln x$ i punkten där $x = e^{${k}}$. Skriv den som $y = kx + m$ och ange $m$.`, [['$m =$', k - 1]], 'Svara med ett heltal.', [R`Lutningen är $\frac{1}{e^{${k}}}$.`, 'Punkten är (e^' + k + ', ' + k + ').'], [R`$y = \frac{1}{e^{${k}}}(x - e^{${k}}) + ${k} = \frac{x}{e^{${k}}} - 1 + ${k}$`, R`$m = ${k - 1}$`]); },
      function () { var p = pick([[R`x - 2\sin x`, 'minimipunkt', 1 / 3, R`1 - 2\cos x = 0`, R`\cos x = \frac{1}{2}`], [R`x + 2\cos x`, 'maximipunkt', 1 / 6, R`1 - 2\sin x = 0`, R`\sin x = \frac{1}{2}`]]);
        return N(R`$f(x) = ${p[0]}$, $0 \le x \le \frac{\pi}{2}$. Funktionen har en ${p[1]}. Ange dess x-koordinat som $k\pi$. Vad är $k$?`, p[2], ["Lös f′(x) = 0."], [R`$f'(x) = ${p[3]}$`, R`$${p[4]}$ ger $x = ${frac(1, 1 / p[2])}\pi$`], { format: 'Svara exakt, t.ex. 1/4.', etikett: '$k =$' }); }
    ]
  });

  /* ===== Trigonometriska integraler ===== */
  Plugga.nivaer('ma4/integraler/trig-integraler', {
    E: [
      function () { var a = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\int_0^{\pi} ${koef(a, R`\sin x`)}\,dx$.`, 2 * a, [R`En primitiv till $\sin x$ är $-\cos x$.`], [R`$\left[${koef(-a, R`\cos x`)}\right]_0^{\pi} = ${-a} \cdot (-1) - ${par(-a)} \cdot 1 = ${2 * a}$`]); },
      function () { var a = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\int_0^{\pi/2} ${koef(a, R`\cos x`)}\,dx$.`, a, [R`En primitiv till $\cos x$ är $\sin x$.`], [R`$\left[${koef(a, R`\sin x`)}\right]_0^{\pi/2} = ${a} \cdot 1 - 0 = ${a}$`]); },
      function () { var k = nz(-6, 6); if (Math.abs(k) === 1) k = 2;
        return N(R`En primitiv funktion till $\cos(${k}x)$ är $F(x) = c\sin(${k}x)$. Bestäm $c$.`, 1 / k, [R`Derivera $c\sin ${k}x$ och jämför.`], [R`$(c\sin(${k}x))' = ${k}c\cos(${k}x)$`, R`$${k}c = 1$ ger $c = ${frac(1, k)}$`], { format: TAL, etikett: '$c =$' }); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`$\displaystyle\int_0^{2\pi} (${koef(a, R`\sin x`)} ${sgn(b)} ${Math.abs(b)})\,dx = c\pi$. Bestäm $c$.`, 2 * b, [R`Vad blir $\int_0^{2\pi}\sin x\,dx$? Tänk på arean över och under axeln.`], [R`$\int_0^{2\pi} \sin x\,dx = 0$`, R`$\int_0^{2\pi} ${b}\,dx = ${2 * b}\pi$`], { etikett: '$c =$' }); }
    ],
    C: [
      function () { var k = rnd(2, 6);
        return N(R`Beräkna $\displaystyle\int_0^{\pi/${k}} \sin ${k}x\,dx$ exakt.`, 2 / k, [R`En primitiv: $-\frac{1}{${k}}\cos ${k}x$`], [R`$\left[-\frac{1}{${k}}\cos ${k}x\right]_0^{\pi/${k}} = -\frac{1}{${k}}(-1 - 1) = ${frac(2, k)}$`], { format: TAL }); },
      function () { var a = nz(-9, 9), b = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\int_0^{\pi/2} (${koef(a, R`\sin x`)} ${sgn(b)} ${Math.abs(b)}\cos x)\,dx$.`, a + b, ['Ta en term i taget.'], [R`$\int_0^{\pi/2} \sin x\,dx = 1$ och $\int_0^{\pi/2} \cos x\,dx = 1$`, R`$${a} \cdot 1 ${sgn(b)} ${Math.abs(b)} \cdot 1 = ${a + b}$`]); },
      function () { var a = rnd(1, 9);
        return N(R`Beräkna arean mellan kurvan $y = ${koef(a, R`\cos x`)}$ och x-axeln för $-\frac{\pi}{2} \le x \le \frac{\pi}{2}$.`, 2 * a, ['Kurvan ligger över x-axeln i hela intervallet.'], [R`$\left[${koef(a, R`\sin x`)}\right]_{-\pi/2}^{\pi/2} = ${a} - (${-a}) = ${2 * a}$`], { efter: 'ae' }); },
      function () { var a = nz(-9, 9);
        return N(R`Beräkna $\displaystyle\int_0^{\pi/4} \frac{${a}}{\cos^2 x}\,dx$.`, a, [R`$(\tan x)' = \frac{1}{\cos^2 x}$`], [R`$\left[${koef(a, R`\tan x`)}\right]_0^{\pi/4} = ${a} \cdot 1 - 0 = ${a}$`]); }
    ],
    A: [
      function () { var a = nz(-6, 6);
        return N(R`$\displaystyle\int_0^{\pi} ${koef(a, R`\sin^2 x`)}\,dx = c\pi$. Bestäm $c$.`, a / 2, [R`$\sin^2 x = \frac{1 - \cos 2x}{2}$`], [R`$\int_0^{\pi} \frac{1 - \cos 2x}{2}\,dx = \left[\frac{x}{2} - \frac{\sin 2x}{4}\right]_0^{\pi} = \frac{\pi}{2}$`, R`$c = \frac{${a}}{2} = ${num(a / 2)}$`], { format: TAL, etikett: '$c =$' }); },
      function () { var a = nz(-8, 8);
        return N(R`Beräkna $\displaystyle\int_0^{\pi/2} ${koef(a, R`\sin x\cos x`)}\,dx$.`, a / 2, [R`$\sin x\cos x = \frac{\sin 2x}{2}$`], [R`$\int_0^{\pi/2} \frac{\sin 2x}{2}\,dx = \left[-\frac{\cos 2x}{4}\right]_0^{\pi/2} = \frac{1}{4} + \frac{1}{4} = \frac{1}{2}$`, R`$${a} \cdot \frac{1}{2} = ${num(a / 2)}$`], { format: TAL }); },
      function () { var a = rnd(1, 5), v = 2 * Math.SQRT2 * a;
        return N(R`Beräkna arean mellan kurvorna $y = ${koef(a, R`\sin x`)}$ och $y = ${koef(a, R`\cos x`)}$ för $\frac{\pi}{4} \le x \le \frac{5\pi}{4}$. Avrunda till två decimaler.`, v, ['Vilken kurva ligger överst i intervallet?'], [R`$\int_{\pi/4}^{5\pi/4} ${a}(\sin x - \cos x)\,dx = ${a}\left[-\cos x - \sin x\right]_{\pi/4}^{5\pi/4}$`, R`$= ${a}(\sqrt{2} + \sqrt{2}) = ${2 * a}\sqrt{2} \approx ${d2(v)}$`], { format: TVA_DEC, tol: 0.006, efter: 'ae' }); },
      function () { var p = pick([[1, R`\frac{1}{2}`, 1 / 6], [1, '1', 1 / 2], [2, '1', 1 / 6], [2, '2', 1 / 2], [4, '2', 1 / 6]]);
        return N(R`Bestäm det minsta $b > 0$ så att $\displaystyle\int_0^{b} ${koef(p[0], R`\cos x`)}\,dx = ${p[1]}$. Svara som $b = k\pi$, ange $k$.`, p[2], [R`Integralen blir $${koef(p[0], R`\sin b`)}$.`], [R`Integralen blir $${koef(p[0], R`\sin b`)}$, så $\sin b = ${p[2] === 0.5 ? '1' : R`\frac{1}{2}`}$`, R`Det ger $b = ${frac(1, 1 / p[2])}\pi$`], { format: 'Svara exakt, t.ex. 1/4.', etikett: '$k =$' }); }
    ]
  });

  /* ===== Rotationsvolym ===== */
  var VOLF = 'Svara exakt, t.ex. 8/3.';
  Plugga.nivaer('ma4/integraler/rotationsvolym', {
    E: [
      function () { var k = rnd(1, 6), h = rnd(1, 9);
        return N(R`Området under linjen $y = ${k}$ mellan $x = 0$ och $x = ${h}$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, k * k * h, [R`$V = \pi\int y^2\,dx$. Det blir en cylinder.`], [R`$V = \pi\int_0^{${h}} ${k * k}\,dx = ${k * k * h}\pi$`], { etikett: '$c =$' }); },
      function () { var a = rnd(1, 9);
        return N(R`Området under $y = \sqrt{x}$ mellan $x = 0$ och $x = ${a}$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, a * a / 2, [R`$y^2 = x$`], [R`$V = \pi\int_0^{${a}} x\,dx = \pi\left[\frac{x^2}{2}\right]_0^{${a}} = ${frac(a * a, 2)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var k = rnd(1, 4), h = rnd(1, 6);
        return N(R`Området under $y = ${koef(k, 'x')}$ mellan $x = 0$ och $x = ${h}$ roterar kring x-axeln (en kon). Volymen är $V = c\pi$. Bestäm $c$.`, k * k * h * h * h / 3, [R`$y^2 = ${k * k}x^2$`], [R`$V = \pi\int_0^{${h}} ${koef(k * k, 'x^2')}\,dx = \pi\left[\frac{${koef(k * k, 'x^3')}}{3}\right]_0^{${h}} = ${frac(k * k * h * h * h, 3)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var a = rnd(0, 3), b = a + rnd(1, 5);
        return M(R`Kurvan $y = f(x)$ roterar kring x-axeln mellan $x = ${a}$ och $x = ${b}$. Vilken integral ger volymen?`, [R`$\pi\int_{${a}}^{${b}} f(x)^2\,dx$`, R`$\int_{${a}}^{${b}} f(x)^2\,dx$`, R`$2\pi\int_{${a}}^{${b}} f(x)\,dx$`, R`$\pi\int_{${a}}^{${b}} f(x)\,dx$`], 0, ['Varje tunn skiva är en cirkel med radien f(x).'], [R`En skiva har arean $\pi f(x)^2$ och tjockleken $dx$, så $V = \pi\int f(x)^2\,dx$`]); }
    ],
    C: [
      function () { var a = rnd(1, 3);
        return N(R`Området under $y = x^2$ mellan $x = 0$ och $x = ${a}$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, Math.pow(a, 5) / 5, [R`$y^2 = x^4$`], [R`$V = \pi\int_0^{${a}} x^4\,dx = \pi\left[\frac{x^5}{5}\right]_0^{${a}} = ${frac(Math.pow(a, 5), 5)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var a = rnd(2, 9);
        return N(R`Området under $y = e^x$ mellan $x = 0$ och $x = \ln ${a}$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, (a * a - 1) / 2, [R`$y^2 = e^{2x}$`], [R`$V = \pi\left[\frac{e^{2x}}{2}\right]_0^{\ln ${a}} = \pi\left(\frac{${a * a}}{2} - \frac{1}{2}\right) = ${frac(a * a - 1, 2)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var a = rnd(2, 9);
        return N(R`Området under $y = \frac{1}{x}$ mellan $x = 1$ och $x = ${a}$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, 1 - 1 / a, [R`$y^2 = \frac{1}{x^2}$`], [R`$V = \pi\left[-\frac{1}{x}\right]_1^{${a}} = \pi\left(1 - \frac{1}{${a}}\right) = ${frac(a - 1, a)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var r = rnd(1, 6);
        return N(R`Halvcirkeln $y = \sqrt{${r * r} - x^2}$ roterar kring x-axeln och bildar ett klot. Volymen är $V = c\pi$. Bestäm $c$.`, 4 * r * r * r / 3, [R`$y^2 = ${r * r} - x^2$, integrera från $-${r}$ till $${r}$.`], [R`$V = \pi\left[${r * r}x - \frac{x^3}{3}\right]_{-${r}}^{${r}} = 2\pi\left(${r * r * r} - \frac{${r * r * r}}{3}\right) = ${frac(4 * r * r * r, 3)}\pi$`], { format: VOLF, etikett: '$c =$' }); }
    ],
    A: [
      function () { var h = rnd(1, 9);
        return N(R`Området mellan $y = x^2$, y-axeln och linjen $y = ${h}$ roterar kring y-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, h * h / 2, [R`Kring y-axeln: $V = \pi\int x^2\,dy$, och $x^2 = y$.`], [R`$V = \pi\int_0^{${h}} y\,dy = \pi\left[\frac{y^2}{2}\right]_0^{${h}} = ${frac(h * h, 2)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var k = rnd(1, 3);
        return N(R`Området mellan $y = ${koef(k, 'x')}$ och $y = x^2$ roterar kring x-axeln. Volymen är $V = c\pi$. Bestäm $c$.`, 2 * Math.pow(k, 5) / 15, ['Var skär kurvorna varandra?', R`$V = \pi\int (y_{\text{övre}}^2 - y_{\text{undre}}^2)\,dx$`], [R`Skärning i $x = 0$ och $x = ${k}$`, R`$V = \pi\int_0^{${k}} (${koef(k * k, 'x^2')} - x^4)\,dx = \pi\left(\frac{${Math.pow(k, 5)}}{3} - \frac{${Math.pow(k, 5)}}{5}\right) = ${frac(2 * Math.pow(k, 5), 15)}\pi$`], { format: VOLF, etikett: '$c =$' }); },
      function () { var a = 2 * rnd(1, 6), c = a * a / 2;
        return N(R`Området under $y = \sqrt{x}$ mellan $x = 0$ och $x = a$ roterar kring x-axeln. Volymen blir $${c}\pi$. Bestäm $a$.`, a, ['Ställ upp volymen uttryckt i a.'], [R`$V = \pi\frac{a^2}{2} = ${c}\pi$`, R`$a^2 = ${2 * c}$, $a = ${a}$`], { etikett: '$a =$' }); },
      function () { var a = rnd(1, 4), v = a * a * Math.PI * Math.PI / 2;
        return N(R`Området under $y = ${koef(a, R`\sin x`)}$ mellan $x = 0$ och $x = \pi$ roterar kring x-axeln. Beräkna volymen med en decimal.`, v, [R`$\sin^2 x = \frac{1 - \cos 2x}{2}$`], [R`$V = \pi\int_0^{\pi} ${a * a}\sin^2 x\,dx = ${a * a}\pi \cdot \frac{\pi}{2}$`, R`$V = \frac{${a * a}\pi^2}{2} \approx ${d1(v)}$ ve`], { format: EN_DEC, tol: 0.06, efter: 've' }); }
    ]
  });
})();
