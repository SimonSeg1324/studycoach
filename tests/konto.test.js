// Klientkoden i public/plugga/konto.js: känner igen att en e-postadress redan har ett konto vid registrering.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { location: { search: '', hash: '', origin: 'http://x', pathname: '/' }, history: { replaceState() {} },
  localStorage: { length: 0, key() { return null; }, getItem() { return null; }, setItem() {}, removeItem() {} },
  sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }, console, URLSearchParams };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../public/plugga/konto.js'), 'utf8'), ctx);
const K = ctx.Konto;

let fel = 0;
function ok(namn, villkor) { if (!villkor) { fel++; console.log('FEL ' + namn); } }

// Supabase med e-postbekräftelse: ny adress ger en användare med en identitet och ingen session
ok('ny adress', !K.finnsRedan({ data: { user: { id: 'a', identities: [{ id: 'i' }] }, session: null }, error: null }));
// redan registrerad adress: användare utan identiteter, ingen session, inget fel
ok('adressen finns redan', K.finnsRedan({ data: { user: { id: 'a', identities: [] }, session: null }, error: null }));
// utan e-postbekräftelse loggas man in direkt
ok('inloggad direkt', !K.finnsRedan({ data: { user: { id: 'a', identities: [] }, session: { access_token: 't' } }, error: null }));
ok('fel från Supabase', !K.finnsRedan({ data: { user: null, session: null }, error: { message: 'x' } }));
ok('tomt svar', !K.finnsRedan(null));

if (fel) { console.log(fel + ' fel.'); process.exit(1); }
console.log('Kontotestet: allt OK (registrering med adress som redan har konto).');
