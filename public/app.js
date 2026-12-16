/* Sidans router och vyer (flyttad ur index.html så att sidan kan ha en strikt Content-Security-Policy utan inline-skript). */
document.addEventListener('DOMContentLoaded', function () {
  var views = ['hem', 'plugga', 'om', 'intro', 'priser', 'fragor', 'boka', 'lektion'];
  var baseTitle = document.title;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gs = !reduce && window.gsap ? window.gsap : null;
  // Mjuk scroll (Lenis). Av om användaren har bett om mindre rörelse.
  var lenis = null;
  if (!reduce && window.Lenis) {
    try { lenis = new Lenis({ autoRaf: true, lerp: 0.12, wheelMultiplier: 1 }); } catch (e) { lenis = null; }
  }
  window.SC = {
    scrollTop: function () { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else { try { window.scrollTo(0, 0); } catch (e) {} } },
    scrollToEl: function (el, offset) {
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.1 }); // scroll-margin-top på målet ger avståndet till menyn
      else el.scrollIntoView({ block: 'start' });
    }
  };
  var entered = false;
  function enterHero() {
    if (entered || !gs) return;
    entered = true;
    var main = document.querySelector('[data-enter]'), side = document.querySelector('[data-enter-side]');
    if (!main) return;
    var tl = gs.timeline({ defaults: { ease: 'power3.out' } });
    // bara rörelse, ingen toning: texten syns direkt (bättre LCP), och glider lätt på plats
    tl.from(main.children, { y: 20, duration: 0.7, stagger: 0.07, clearProps: 'transform' });
    if (side) tl.from(side, { y: 24, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' }, 0.2);
  }
  function show() {
    var parts = decodeURIComponent((location.hash || '').replace('#', '')).split('/');
    var h = parts[0];
    if (views.indexOf(h) === -1) h = 'hem';
    if (h === 'plugga' && window.Plugga) Plugga.render(parts.slice(1));
    else if (h === 'lektion' && window.Lektion) Lektion.render(parts.slice(1));
    else document.title = baseTitle;
    views.forEach(function (v) {
      var el = document.getElementById('v-' + v);
      if (v === h) {
        var was = el.classList.contains('active');
        el.classList.add('active');
        if (!was && gs && v !== 'hem') gs.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out', clearProps: 'opacity' });
      } else {
        el.classList.remove('active');
      }
    });
    // Priser, Frågor, Boka och Introlektion hör ihop under "Priser & boka"; Mina framsteg har egen markering
    var navKey = h === 'plugga' && (parts[1] === 'framsteg' || parts[1] === 'konto') ? parts[1] : ({ fragor: 'priser', boka: 'priser', intro: 'priser', lektion: 'priser' }[h] || h);
    document.querySelectorAll('[data-view]').forEach(function (a) {
      var on = a.getAttribute('data-view') === navKey;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.SC.scrollTop();
    if (h === 'hem') enterHero();
  }
  window.addEventListener('hashchange', show);
  show();
});
