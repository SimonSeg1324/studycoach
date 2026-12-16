/* Rättning på servern: samma regler som i webbläsaren (public/plugga/plugga.js, parse/close/check).
 * tests/nivatest.test.js kontrollerar att de två ger samma resultat. Används av nivåtestet, där
 * facit aldrig skickas till webbläsaren. */
'use strict';

// Tolkar t.ex. "3", "-2,5", "−7/4", "x = 3". Blandad form ("2 1/2") tolkas medvetet inte.
function parse(str) {
  if (str == null) return NaN;
  let s = String(str).trim().replace(/−/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
  s = s.replace(/^[a-zA-ZåäöÅÄÖ_0-9]*[a-zA-ZåäöÅÄÖ][a-zA-ZåäöÅÄÖ_0-9]*=/, '');
  s = s.replace(/%$/, '');
  if (s === '') return NaN;
  if (/^[-+]?\d*\.?\d+(\/[-+]?\d*\.?\d+)?$/.test(s)) {
    const parts = s.split('/');
    let v = parseFloat(parts[0]);
    if (parts.length === 2) v = v / parseFloat(parts[1]);
    return v;
  }
  return NaN;
}
function close(a, b, tol) {
  if (!isFinite(a)) return false;
  const t = tol != null ? tol : 1e-6 * Math.max(1, Math.abs(b));
  return Math.abs(a - b) <= t + 1e-12;
}
// facit = {svar: [{v, tol}], oordnad} -> {ok, per}
function check(facit, values) {
  const f = facit.svar, vals = (values || []).map(parse);
  if (vals.length !== f.length) return { ok: false, per: f.map(() => false) };
  if (!facit.oordnad) {
    const per = f.map((fl, i) => close(vals[i], fl.v, fl.tol));
    return { ok: per.every(Boolean), per };
  }
  const used = f.map(() => false);
  const per = vals.map(v => {
    for (let j = 0; j < f.length; j++) if (!used[j] && close(v, f[j].v, f[j].tol)) { used[j] = true; return true; }
    return false;
  });
  return { ok: per.every(Boolean), per };
}
// Ett svar på en uppgift: flerval -> index (heltal), annars en lista med strängar. null = överhoppad.
function rattaSvar(facit, svar) {
  if (svar == null) return false;
  if (facit.ratt != null) return Number.isInteger(svar) && svar === facit.ratt;
  if (!Array.isArray(svar) || svar.length > 10 || svar.some(x => typeof x !== 'string' || x.length > 40)) return false;
  return check(facit, svar).ok;
}

module.exports = { parse, close, check, rattaSvar };
