/* Vem är inloggad, och har eleven ett aktivt pass? Används av de skyddade API-routerna. */
'use strict';
const { db } = require('./db');
const { token } = require('./http');
const { harPass } = require('./pass');

// -> {status, fel} vid problem, annars {anvandare, profil, pass}
async function inloggad(req) {
  const d = db();
  if (!d) return { status: 503, fel: 'ej-konfigurerad' };
  const t = token(req);
  if (!t) return { status: 401, fel: 'inte-inloggad' };
  const anvandare = await d.anvandare(t);
  if (!anvandare) return { status: 401, fel: 'inte-inloggad' };
  const profil = await d.profil(anvandare.id);
  if (!profil) return { status: 401, fel: 'profil-saknas' };
  return { anvandare, profil, pass: harPass(profil) };
}

module.exports = { inloggad };
