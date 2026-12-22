// POST /api/delete-account  {bekrafta: "RADERA"}  (Authorization: Bearer <token>)
// Raderar den inloggade elevens eget konto. Vems konto det gäller tas bara ur token, aldrig ur kroppen.
// Kräver att eleven nyss har loggat in på nytt (nyligenInloggad i lib/auth.js), så att ingen annan kan radera kontot på
// en dator där eleven glömt att logga ut. Går att köra om: avbryts raderingen halvvägs tas resten nästa gång.
// Vad som tas bort och vad som kan behöva sparas: INTEGRITET.md.
'use strict';
const { skicka, lasKropp, token } = require('../lib/http');
const { nyligenInloggad } = require('../lib/auth');
const { db } = require('../lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  const b = await lasKropp(req);
  if (!b || b.bekrafta !== 'RADERA') return skicka(res, 400, { fel: 'bekraftelse-saknas' });
  const d = db();
  if (!d) return skicka(res, 503, { fel: 'ej-konfigurerad' });
  const t = token(req);
  if (!t) return skicka(res, 401, { fel: 'inte-inloggad' });
  try {
    const anvandare = await d.anvandare(t);   // frågar Supabase: signaturen är äkta och kontot finns
    if (!anvandare) return skicka(res, 401, { fel: 'inte-inloggad' });
    if (!nyligenInloggad(t)) return skicka(res, 403, { fel: 'logga-in-igen' });
    await d.raderaKonto(anvandare.id);
    skicka(res, 200, { ok: true });
  } catch (e) {
    console.error('delete-account', e && (e.code || e.status || e.name));   // inga personuppgifter i loggen
    skicka(res, 502, { fel: 'databasfel' });
  }
};
