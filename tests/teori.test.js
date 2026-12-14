// Kontrollerar teoritexterna: att all matte renderas med KaTeX, att HTML-taggarna är balanserade
// och att inga mallvariabler läckt ut. Kör: node tests/teori.test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const katex = require(path.join(root, 'plugga/katex/katex.min.js'));
const ctx = { katex, Math, String, Number, JSON, console, localStorage: { getItem() { return null; }, setItem() {} } };
ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/src="(plugga\/[^"]+\.js)"/g)) {
  if (/katex/.test(m[1])) continue;
  vm.runInContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), ctx, { filename: m[1] });
}
let fel = 0, n = 0, tecken = 0;
const bad = (where, msg) => { fel++; console.log('FEL', where + ':', msg); };
for (const k of ctx.Plugga.kurser) for (const o of k.omraden) for (const m of o.moment) {
  const where = k.id + '/' + o.id + '/' + m.id, s = m.teori || '';
  n++; tecken += s.replace(/<[^>]+>/g, '').length;
  if (!s.trim()) { bad(where, 'teori saknas'); continue; }
  if (/undefined|NaN|\$\{/.test(s)) bad(where, 'undefined/NaN/${ i texten');
  let rest = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => { try { katex.renderToString(t, { displayMode: true, throwOnError: true }); } catch (e) { bad(where, e.message.slice(0, 160)); } return ''; });
  rest = rest.replace(/\$([^$]+?)\$/g, (_, t) => { try { katex.renderToString(t, { throwOnError: true }); } catch (e) { bad(where, e.message.slice(0, 160)); } return ''; });
  if (rest.includes('$')) bad(where, 'udda antal $');
  for (const tag of ['p', 'ul', 'ol', 'li', 'div', 'b', 'h3', 'table', 'tr', 'td', 'th', 'em', 'i']) {
    const open = (s.match(new RegExp('<' + tag + '(\\s[^>]*)?>', 'g')) || []).length, close = (s.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    if (open !== close) bad(where, `<${tag}> öppnas ${open} och stängs ${close} gånger`);
  }
}
console.log(`${n} teoriavsnitt, ${tecken} tecken text.`);
console.log(fel ? fel + ' fel.' : 'Allt OK.');
process.exit(fel ? 1 : 0);
