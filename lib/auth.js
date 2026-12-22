/* Vem är inloggad? Används av de skyddade API-routerna. Vad eleven får öva på avgör harStudieatkomst i lib/pass.js. */
'use strict';
const { db } = require('./db');
const { token } = require('./http');

// -> {status, fel} vid problem, annars {anvandare, profil}
async function inloggad(req) {
  const d = db();
  if (!d) return { status: 503, fel: 'ej-konfigurerad' };
  const t = token(req);
  if (!t) return { status: 401, fel: 'inte-inloggad' };
  const anvandare = await d.anvandare(t);
  if (!anvandare) return { status: 401, fel: 'inte-inloggad' };
  const profil = await d.profil(anvandare.id);
  if (!profil) return { status: 401, fel: 'profil-saknas' };
  return { anvandare, profil };
}

module.exports = { inloggad };
