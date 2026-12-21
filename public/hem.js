/* Startsidan: triangeln i kapitel 2, uppgiften i kapitel 3, länken till senaste momentet och kritstrecken. */
(function () {
  'use strict';
  function id(x) { return document.getElementById(x); }

  /* ---------- kritstrecken ritas när figuren syns ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('rita-pa');
    var io = new IntersectionObserver(function (poster) {
      poster.forEach(function (p) { if (p.isIntersecting) { p.target.classList.add('sedd'); io.unobserve(p.target); } });
    }, { threshold: 0.35 });
    document.querySelectorAll('.ritas').forEach(function (el) { io.observe(el); });
  }

  /* ---------- fortsätt där du var (sparas av plugga.js när ett moment öppnas) ---------- */
  window.Hem = {
    visa: function () {
      var ut = id('fortsatt'), s = null;
      try { s = JSON.parse(localStorage.getItem('studycoach-senast')); } catch (e) {}
      ut.textContent = '';
      if (!s || !/^#plugga\/[a-z0-9]+\/[a-z0-9-]+\/[a-z0-9-]+$/.test(s.lank)) return;
      var a = document.createElement('a');
      a.href = s.lank; a.textContent = s.namn + ', ' + s.kurs;
      ut.appendChild(document.createTextNode('Fortsätt där du var: ')); ut.appendChild(a);
    }
  };

  /* ---------- räta linjen att dra i (samma labb som i Plugga) ---------- */
  if (window.Labb) window.Labb.starta(id('hem-labb'), 'linje', { liten: true });

  /* ---------- triangeln: basen 6, höjden 4. 1 cm = 400/6 enheter i bilden ---------- */
  var x = id('tri-x');
  function rita() {
    var v = +x.value, px = Math.round(40 + v * 400 / 6), d = 'M40 284L' + px + ' 20L440 284Z';
    id('tri-yta').setAttribute('d', d);
    id('tri-kant').setAttribute('d', d);
    id('tri-h').setAttribute('d', 'M' + px + ' 26V280');
    var t = id('tri-ht'), hoger = v < 4;
    t.setAttribute('x', hoger ? px + 14 : px - 14);
    t.setAttribute('text-anchor', hoger ? 'start' : 'end');
    x.setAttribute('aria-valuetext', 'Toppen är ' + String(v).replace('.', ',') + ' cm från vänstra hörnet. Arean är 12 cm².');
  }
  if (window.Labb) window.Labb.scrollaForbi(x);
  x.addEventListener('input', function () {
    rita();
    id('tri-ut').textContent = '6 · 4 / 2 = 12 cm². Fortfarande hälften av rektangeln.';
  });
  rita();

  /* ---------- uppgiften: 8 · 5 / 2 = 20 ---------- */
  var LEDTRADAR = ['Rita en rektangel runt triangeln, med samma bas och höjd.', 'Rektangeln har arean 8 · 5 = 40 cm². Hur stor del av den täcker triangeln?'];
  var AR_FEL = {
    40: 'Nära. 40 cm² är hela rektangeln. Hur stor del av den täcker triangeln?',
    13: 'Du har lagt ihop basen och höjden. Arean av rektangeln runt triangeln får du genom att multiplicera.',
    80: 'Du har multiplicerat med två. Tänk på figuren: är triangeln större eller mindre än rektangeln?'
  };
  var form = id('prov'), inp = id('prov-in'), svar = id('prov-svar'), tips = id('prov-tips'), lista = id('prov-ledtradar'), n = 0;
  function sag(t, k) { svar.className = 'prov-svar' + (k ? ' ' + k : ''); svar.textContent = t; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = window.Plugga ? window.Plugga.parse(inp.value.replace(/\s*cm(2|²)?\s*$/i, '')) : parseFloat(inp.value.replace(',', '.'));
    if (inp.value.trim() === '') { sag('Skriv ditt svar först.'); inp.focus(); return; }
    if (isNaN(v)) { sag('Skriv svaret som ett tal, till exempel 12 eller 7,5.', 'bad'); inp.focus(); return; }
    if (Math.abs(v - 20) < 1e-9) { sag('Rätt! Triangeln är hälften av rektangeln: 8 · 5 / 2 = 20 cm².', 'ok'); return; }
    sag(AR_FEL[v] || 'Inte riktigt. Börja med rektangeln runt triangeln: vilken area har den?', 'bad');
  });
  tips.addEventListener('click', function () {
    var li = document.createElement('li');
    li.textContent = LEDTRADAR[n++];
    lista.appendChild(li);
    if (n >= LEDTRADAR.length) tips.disabled = true; else tips.textContent = 'Nästa ledtråd';
  });
})();
