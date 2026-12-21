/* Linjelabbet: eleven gissar, drar i k och m i y = kx + m och löser sedan en uppgift med samma reglage.
 *
 * Teorin markerar platsen med <div class="pl-lab" data-lab="linje">förklaringen av k och m</div>
 * (lib/innehall/ak9.js). LinjeLabb.starta(el, {klart, knapp}) bygger labbet runt förklaringen.
 *
 * Steg: 0 = gissa och ändra k, 1 = gissa och ändra m, 2 = ställ in linjen genom två punkter.
 * I steg 0 och 1 är reglaget låst tills eleven har gissat. */
(function () {
  'use strict';

  var START = { k: 1, m: 1 };
  var FRAGOR = [
    { reglage: 'k', start: { k: 1, m: 1 }, mal: 2,
      fraga: 'Linjen är y = x + 1. Vad händer när k ändras från 1 till 2?',
      val: ['Hela linjen flyttas uppåt', 'Linjen blir brantare men skär y-axeln på samma ställe', 'Linjen blir flackare'], ratt: 1,
      gor: 'Dra k till 2 och se om det stämmer.',
      facit: 'Linjen blev brantare. När k är 2 går den upp 2 steg för varje steg åt höger. Den skär fortfarande y-axeln i (0, 1), för m är detsamma.' },
    { reglage: 'm', start: { k: 2, m: 1 }, mal: -2,
      fraga: 'Nu är linjen y = 2x + 1. Vad händer när m ändras från 1 till −2?',
      val: ['Linjen börjar luta nedåt', 'Linjen blir flackare', 'Hela linjen flyttas nedåt, lika brant som förut'], ratt: 2,
      gor: 'Dra m till −2 och se om det stämmer.',
      facit: 'Hela linjen flyttades nedåt. Den skär y-axeln i (0, −2), för m är −2. Lutningen är densamma, för k är fortfarande 2.' }
  ];
  // [k, m]: linjen genom (0, m) och (2, 2k + m). Alla värden finns på reglagen och alla punkter syns i grafen.
  var MAL = [[2, -1], [-1, 3], [0.5, 2], [-2, 2], [3, -4], [-0.5, -2], [1.5, -3], [-1.5, 4]];

  function sv(x) { return String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'); }
  // y = kx + m som man skriver det för hand: y = x + 1, y = −2x, y = 3
  function ekvation(k, m, html) {
    var a = html ? function (s, c) { return '<span class="' + c + '">' + s + '</span>'; } : function (s) { return s; };
    var kx = k === 0 ? '' : (k === 1 ? '' : k === -1 ? a('−', 'k') : a(sv(k), 'k')) + 'x';
    if (!kx) return 'y = ' + a(sv(m), 'm');
    return 'y = ' + kx + (m === 0 ? '' : (m < 0 ? ' − ' : ' + ') + a(sv(Math.abs(m)), 'm'));
  }
  function punkt(x, y) { return '(' + sv(x) + ', ' + sv(y) + ')'; }

  /* ---------- grafen: x och y från −6 till 6, lika långa steg på båda axlarna ---------- */
  var B = 480, KANT = 24, ENHET = (B - 2 * KANT) / 12;
  function X(x) { return KANT + (x + 6) * ENHET; }
  function Y(y) { return B - KANT - (y + 6) * ENHET; }
  var nr = 0;
  function grafHtml() {
    var id = 'lab-klipp-' + (++nr), h = '<svg class="lab-graf krita" viewBox="0 0 ' + B + ' ' + B + '" role="img"><defs><clipPath id="' + id + '"><rect x="' + KANT + '" y="' + KANT + '" width="' + 12 * ENHET + '" height="' + 12 * ENHET + '"/></clipPath></defs>';
    for (var i = -6; i <= 6; i++) {
      h += '<path class="g-rut" d="M' + X(i) + ' ' + KANT + 'V' + (B - KANT) + 'M' + KANT + ' ' + Y(i) + 'H' + (B - KANT) + '"/>';
      if (i && i % 2 === 0 && i < 6) h += '<text x="' + X(i) + '" y="' + (Y(0) + 20) + '" text-anchor="middle">' + sv(i) + '</text><text x="' + (X(0) - 18) + '" y="' + (Y(i) + 5) + '" text-anchor="end">' + sv(i) + '</text>';
    }
    return h + '<path class="g-axel" d="M' + KANT + ' ' + Y(0) + 'H' + (B - 8) + 'M' + X(0) + ' ' + (B - KANT) + 'V8"/>' +
      '<path class="g-pil" d="M' + (B - 4) + ' ' + Y(0) + 'l-11-5v10zM' + X(0) + ' 4l-5 11h10z"/>' +
      '<text class="g-namn" x="' + (B - 16) + '" y="' + (Y(0) + 24) + '">x</text><text class="g-namn" x="' + (X(0) + 12) + '" y="18">y</text>' +
      '<g clip-path="url(#' + id + ')"><line class="lab-spok" data-d="spok"/><line class="lab-linje" data-d="linje"/></g>' +
      '<path class="lab-tri" data-d="tri"/><text class="lab-et" data-d="ett" text-anchor="middle">1</text><text class="lab-kt" data-d="kt"></text>' +
      '<g data-d="mal"></g><circle class="lab-m" data-d="m" r="8"/></svg>';
  }

  function starta(el, val) {
    var s = { k: START.k, m: START.m, steg: 0, gissat: null, provat: false, mal: null, senast: -1, tips: 0, klar: false };
    val = val || {};
    var id = 'lab' + (++nr);
    var forkl = document.createElement('div');
    forkl.className = 'lab-forkl';
    while (el.firstChild) forkl.appendChild(el.firstChild);
    el.classList.add('lab');
    el.appendChild(forkl);
    var yta = document.createElement('div');
    yta.className = 'lab-yta';
    yta.innerHTML = '<div class="lab-steg" tabindex="-1"></div>' + grafHtml() +
      '<div class="lab-kontroll"><div class="lab-ekv" data-d="ekv"></div>' +
      ['k', 'm'].map(function (n) {
        return '<div class="lab-rad"><label for="' + id + n + '"><span class="' + n + '">' + n + '</span> = <span data-d="v' + n + '"></span></label>' +
          '<input class="reglage ' + n + '" id="' + id + n + '" type="range" ' + (n === 'k' ? 'min="-3" max="3" step="0.5"' : 'min="-5" max="5" step="1"') + '></div>';
      }).join('') +
      '<div class="lab-knappar"><button type="button" class="btn btn-p btn-sm" data-d="kolla" hidden>Kontrollera linjen</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-d="tips" hidden>Visa ledtråd</button>' +
      '<button type="button" class="btn btn-g btn-sm" data-d="ater">Återställ värdena</button></div></div>' +
      '<div class="lab-svar"><ol class="lab-tips" aria-live="polite"></ol><div class="lab-besked" role="status"></div></div>';
    el.appendChild(yta);

    function d(n) { return yta.querySelector('[data-d="' + n + '"]'); }
    var stegEl = yta.querySelector('.lab-steg'), svar = yta.querySelector('.lab-besked'), tipsEl = yta.querySelector('.lab-tips'), svg = yta.querySelector('svg');
    var rk = document.getElementById(id + 'k'), rm = document.getElementById(id + 'm');
    var D = {}; ['spok', 'linje', 'tri', 'ett', 'kt', 'mal', 'm', 'ekv', 'vk', 'vm', 'kolla', 'tips', 'ater'].forEach(function (n) { D[n] = d(n); });

    function start() { return s.steg < 2 ? FRAGOR[s.steg].start : START; }
    function satt(linje, k, m) {
      linje.setAttribute('x1', X(-6)); linje.setAttribute('y1', Y(-6 * k + m));
      linje.setAttribute('x2', X(6)); linje.setAttribute('y2', Y(6 * k + m));
    }
    function rita() {
      var k = s.k, m = s.m;
      satt(D.linje, k, m);
      D.m.setAttribute('cx', X(0)); D.m.setAttribute('cy', Y(m));
      // trappsteget: 1 åt höger, k uppåt eller nedåt. Ryms det inte ovanför m = 5 klipps inget, för m + k är högst 8 (döljs då).
      var syns = Math.abs(m + k) <= 6 && k !== 0;
      D.tri.setAttribute('d', syns ? 'M' + X(0) + ' ' + Y(m) + 'H' + X(1) + 'V' + Y(m + k) : '');
      D.ett.setAttribute('x', X(0.5)); D.ett.setAttribute('y', Y(m) + (k > 0 ? 22 : -8));
      D.kt.setAttribute('x', X(1) + 10); D.kt.setAttribute('y', Y(m + k / 2) + 7);
      D.ett.textContent = syns ? '1' : ''; D.kt.textContent = syns ? sv(k) : '';
      D.ekv.innerHTML = ekvation(k, m, true);
      D.vk.textContent = sv(k); D.vm.textContent = sv(m);
      rk.value = k; rm.value = m;
      rk.setAttribute('aria-valuetext', sv(k) + ', linjen är ' + ekvation(k, m));
      rm.setAttribute('aria-valuetext', sv(m) + ', linjen är ' + ekvation(k, m));
      svg.setAttribute('aria-label', 'Graf av linjen ' + ekvation(k, m) + '. Den skär y-axeln i ' + punkt(0, m) + (s.mal ? '. Målpunkterna är ' + punkt(0, s.mal[1]) + ' och ' + punkt(2, 2 * s.mal[0] + s.mal[1]) : '') + '.');
    }
    function lasUpp() {
      var f = FRAGOR[s.steg];
      rk.disabled = !!f && (f.reglage !== 'k' || s.gissat === null);
      rm.disabled = !!f && (f.reglage !== 'm' || s.gissat === null);
    }
    function knapp(text, klass, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-sm ' + klass; b.textContent = text; b.onclick = fn;
      return b;
    }
    function sag(text, klass) {
      svar.innerHTML = '';
      var p = document.createElement('p');
      p.textContent = text; if (klass) p.className = klass;
      svar.appendChild(p);
    }

    function ledtrad(text) { var li = document.createElement('li'); li.textContent = text; tipsEl.appendChild(li); }

    function visaSteg(fokus) {
      var f = FRAGOR[s.steg], st = start();
      s.k = st.k; s.m = st.m; s.gissat = null; s.provat = false; s.tips = 0; s.klar = false;
      svar.innerHTML = tipsEl.innerHTML = '';
      rk.removeAttribute('aria-describedby'); rm.removeAttribute('aria-describedby');
      D.kolla.hidden = D.tips.hidden = !!f;
      D.tips.disabled = D.kolla.disabled = D.ater.disabled = false; D.tips.textContent = 'Visa ledtråd';
      if (f) {
        s.mal = null; D.mal.innerHTML = '';
        satt(D.spok, st.k, st.m); D.spok.style.display = '';
        stegEl.innerHTML = '<p class="lab-fraga">' + f.fraga + '</p><div class="pl-mc" role="group" aria-label="Din gissning">' +
          f.val.map(function (v, i) { return '<button type="button" class="pl-opt" data-i="' + i + '">' + v + '</button>'; }).join('') + '</div>' +
          '<p class="muted">Gissa först, så låses reglaget för ' + f.reglage + ' upp.</p>';
        stegEl.querySelectorAll('.pl-opt').forEach(function (b) { b.onclick = function () { gissa(+b.getAttribute('data-i')); }; });
      } else {
        var i; do { i = Math.floor(Math.random() * MAL.length); } while (i === s.senast);
        s.senast = i; s.mal = MAL[i];
        var a = [0, s.mal[1]], b = [2, 2 * s.mal[0] + s.mal[1]];
        D.spok.style.display = 'none';
        D.mal.innerHTML = [a, b].map(function (p) { return '<circle class="lab-mal" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="13"/>'; }).join('');
        stegEl.innerHTML = '<p class="lab-fraga">Din tur. Ställ in k och m så att linjen går genom ' + punkt(a[0], a[1]) + ' och ' + punkt(b[0], b[1]) + '.</p>' +
          '<p class="muted">Punkterna är inringade i grafen. Försök räkna ut värdena innan du drar.</p>';
      }
      lasUpp(); rita();
      if (fokus) stegEl.focus();
    }

    function gissa(i) {
      var f = FRAGOR[s.steg];
      s.gissat = i;
      stegEl.innerHTML = '<p class="lab-fraga">' + f.fraga + '</p><p id="' + id + 'gor">Din gissning: <b>' + f.val[i] + '.</b> ' + f.gor + '</p>';
      lasUpp();
      var r = f.reglage === 'k' ? rk : rm;
      r.setAttribute('aria-describedby', id + 'gor');   // skärmläsaren får instruktionen när fokus flyttas
      r.focus();
    }
    function andrad() {
      s.k = +rk.value; s.m = +rm.value;
      rita();
      var f = FRAGOR[s.steg];
      if (f) {
        if (!s.provat && s[f.reglage] === f.mal) {
          s.provat = true;
          sag((s.gissat === f.ratt ? 'Din gissning stämde. ' : 'Det blev inte som du gissade. ') + f.facit);
          svar.appendChild(knapp(s.steg === 0 ? 'Nästa: ändra m' : 'Vidare till uppgiften', 'btn-p', function () { s.steg++; visaSteg(true); }));
        }
      } else if (!s.klar) svar.innerHTML = '';
    }
    rk.addEventListener('input', andrad);
    rm.addEventListener('input', andrad);

    D.kolla.onclick = function () {
      var k = s.mal[0], m = s.mal[1], y2 = 2 * k + m;
      if (s.k === k && s.m === m) {
        s.klar = true; D.kolla.disabled = D.tips.disabled = D.ater.disabled = true; rk.disabled = rm.disabled = true;
        sag('Rätt! ' + ekvation(k, m) + ' går genom båda punkterna.', 'ok');
        var rad = document.createElement('div'); rad.className = 'lab-knappar';
        if (val.klart) rad.appendChild(knapp(val.knapp || 'Fler uppgifter', 'btn-p', val.klart));
        rad.appendChild(knapp('Ny linje', 'btn-g', function () { visaSteg(true); }));
        svar.appendChild(rad);
        rad.firstChild.focus();
        return;
      }
      if (s.m !== m && s.k === k) sag('Lutningen stämmer, men linjen ska skära y-axeln i ' + punkt(0, m) + '. Vilket av talen bestämmer det?', 'bad');
      else if (s.m === m) sag('m stämmer: linjen skär y-axeln i ' + punkt(0, m) + '. Titta på lutningen. Hur mycket ändras y på vägen till ' + punkt(2, y2) + '?', 'bad');
      else sag('Inte än. Börja med punkten på y-axeln, ' + punkt(0, m) + '. Vad säger den om m?', 'bad');
    };
    D.tips.onclick = function () {
      var k = s.mal[0], m = s.mal[1], dy = 2 * k;
      s.tips++;
      if (s.tips === 1) { ledtrad('m är det y-värde där linjen skär y-axeln, alltså där x = 0. Läs av den inringade punkten på y-axeln.'); D.tips.textContent = 'Nästa ledtråd'; }
      else { ledtrad('Från ' + punkt(0, m) + ' till ' + punkt(2, dy + m) + ' går du 2 steg åt höger och ' + sv(Math.abs(dy)) + ' steg ' + (dy < 0 ? 'nedåt' : 'uppåt') + '. Hur mycket blir det per steg åt höger?'); D.tips.disabled = true; }
    };
    // Återställ: tillbaka till stegets startvärden. Gissningen och uppgiften finns kvar.
    D.ater.onclick = function () {
      var st = start(); s.k = st.k; s.m = st.m; rita();
      if (s.steg === 2) svar.innerHTML = '';
      else if (s.provat) svar.querySelector('p').textContent = 'Värdena är tillbaka på start. Dra igen om du vill jämföra, eller gå vidare.';
    };
    visaSteg(false);
  }

  window.LinjeLabb = { starta: starta, ekvation: ekvation, FRAGOR: FRAGOR, MAL: MAL };
})();
