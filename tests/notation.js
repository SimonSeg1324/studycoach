/* Kontroller av hur uppgifterna SER UT för eleven (används av tests/plugga.test.js).
 * Facit kan vara rätt men texten slarvig: "1x", "x + -3", "1 - -1", "3.3333333333333335", "12,5 personer",
 * "\frac{1}{6} = \frac{1}{6}", "Avrunda till heltal" som godkänner två olika heltal. Varje funktion
 * returnerar en lista med fel (tom = OK). */
'use strict';

const strip = s => String(s == null ? '' : s).replace(/<svg[\s\S]*?<\/svg>/g, ' ');
function texDelar(s) {
  const ut = [];
  strip(s).replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => { ut.push(t); return ''; }).replace(/\$([^$]+?)\$/g, (_, t) => { ut.push(t); return ''; });
  return ut;
}
const utanTex = s => strip(s).replace(/\$\$[\s\S]+?\$\$/g, ' ').replace(/\$[^$]+?\$/g, ' ').replace(/<[^>]+>/g, ' ');

// Regler för TeX. [namn, regex, gäller bara frågan?]
const TEX_REGLER = [
  ['koefficienten 1 utskriven ("1x", "-1x", "e^{-1x}", "1\\vec u")', /(^|[^\d.,{}_^\\a-zA-Z]|\^\{)-?\s*1\s*(?=[(]|[a-zA-Z]|\\(vec|sin|cos|tan|ln|lg|pi|sqrt)\b)(?!\s*\\(cdot|text|,|;|circ|%|le|ge|pm|times|quad))/],
  ['koefficienten 0 utskriven ("0x")', /(^|[^\d.,{}_^])0\s*(?=[a-z]\b|\\(sin|cos|tan)\b)/],
  ['"+ 0" i frågan', /[+-]\s*0(?![\d.,{}])(?!\s*\\cdot)/, true],
  ['dubbla tecken ("+ -3", "x - -1", "+ −")', /(\+|(?<=([\d)\]}!]|(?<!\\[a-zA-Z]*)[a-zA-Z])\s*)-)\s*[-−]\s*[\d\\a-zA-Z(]/],
  ['dubbelt minus i bråk ("-\\frac{-4}{x}")', /-\s*\\d?frac\{\s*-[^{}]+\}\{[^{}]+\}(?!\s*(=|\\pm))/], // insättning "x = -\frac{-6}{2} = 3" är ok
  ['samma bråk två gånger ("\\frac{1}{6} = \\frac{1}{6}")', /(?<=(^|=)\s*)(\\d?frac\{[^{}]+\}\{[^{}]+\})\s*=\s*\2(?![\d{])(?!\s*(\\cdot|[-+*\/^]))/, false, true],
  ['"e^{1}" i stället för "e"', /e\^\{?1\}?(?![\d.,{])/],
  ['flyttal med punkt', /\d\.\d/]
];

function notationsfel(t) {
  const fel = [];
  const falt = [['q', t.q], ['losning', t.losning], ['format', t.format]]
    .concat([].concat(t.tips || []).map((h, i) => ['tips' + i, h]))
    .concat((t.val || []).map((v, i) => ['val' + i, v]))
    .concat((t.svar || []).map((f, i) => ['etikett' + i, (f.etikett || '') + ' ' + (f.efter || '')]));
  for (const [namn, text] of falt) {
    for (const del of texDelar(text)) {
      for (const [regel, re, baraFraga, baraLosning] of TEX_REGLER) {
        if (baraFraga && namn !== 'q') continue;
        if (baraLosning && namn === 'q') continue; // "\frac{x+9}{3} = \frac{x+9}{3}"-liknande ekvationer får stå i frågan
        const m = re.exec(del);
        if (m) fel.push(regel + ' i ' + namn + ': $' + del.slice(Math.max(0, m.index - 25), m.index + 30) + '$');
      }
    }
    const vanlig = utanTex(text);
    if (/\d\.\d/.test(vanlig)) fel.push('flyttal med punkt i text (' + namn + '): ' + vanlig.match(/.{0,25}\d\.\d.{0,20}/)[0]);
  }
  // halva personer, burkar, kulor ...
  const q = strip(t.q).replace(/\{,\}/g, ',');
  const m = /(\d+[.,]\d+)\$?\s*(personer|elever|av dem|vänsterhänta|kulor|burkar|bilar|lotter|barn|st)(?![\wåäö])/.exec(q);
  if (m) fel.push('antal som inte är ett heltal i frågan: "' + m[0] + '"');
  return fel;
}

/* Avrundning: säger uppgiften "Avrunda till heltal / en decimal / två decimaler" ska exakt ETT tal med så många
 * decimaler godkännas, och det ska vara det korrekt avrundade facit. Undantag: uppgifter som uttryckligen
 * godkänner 3,14 för π (då är två närmevärden rätt). */
function avrundningsfel(t) {
  if (!t.svar || t.val) return [];
  const text = strip(t.q) + ' ' + (t.format || '');
  let g = null;
  if (/[Aa]vrunda till heltal|hela (kronor|cm|minuter|meter|år|grader)|[Ss]vara (med ett heltal|i hela)/.test(text) && /[Aa]vrunda|hela/.test(text)) g = 1;
  if (/en decimal\b/.test(text)) g = 0.1;
  if (/två decimaler/.test(text)) g = 0.01;
  if (/tre decimaler/.test(text)) g = 0.001;
  if (g == null || /3,14/.test(text)) return [];
  const fel = [];
  t.svar.forEach((f, i) => {
    const tol = f.tol != null ? f.tol : 1e-6 * Math.max(1, Math.abs(f.v));
    const lo = Math.ceil((f.v - tol) / g - 1e-9), hi = Math.floor((f.v + tol) / g + 1e-9);
    const antal = hi - lo + 1, ratt = Math.round(f.v / g + 1e-9);
    const halva = Math.abs(Math.abs(f.v / g - Math.trunc(f.v / g)) - 0.5) < 1e-6; // exakt på en halva: båda närmevärdena ok
    if (halva ? (antal !== 2) : (antal !== 1 || lo !== ratt)) fel.push('svar ' + i + ': "' + (g === 1 ? 'heltal' : g + '') + '" men ' + antal + ' värden godkänns (v=' + f.v + ', tol=' + tol + ')');
  });
  return fel;
}

module.exports = { notationsfel, avrundningsfel, texDelar };
