// POST /api/redeem-code  {kod}  (Authorization: Bearer <token>)
// Löser in en elevkod från Simon: kontrollerar koden, räknar upp used_count och ger ett pass i
// valid_months månader. Allt sker i databasfunktionen redeem_student_code, i en transaktion.
// Högst 5 felaktiga försök per elev och 15 minuter (svar 429 'for-manga-forsok').
'use strict';
const { skicka, lasKropp } = require('../lib/http');
const { inloggad } = require('../lib/auth');
const { db } = require('../lib/db');
const { gratislage } = require('../lib/installningar');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  // I gratisläget skulle koden bara förbrukas och börja räknas ner utan att ge något. Den sparas till senare.
  if (gratislage()) return skicka(res, 403, { ok: false, fel: 'inte-tillgangligt' });
  const b = await lasKropp(req);
  const kod = b && typeof b.kod === 'string' ? b.kod.trim() : '';
  if (kod.length < 4 || kod.length > 40) return skicka(res, 400, { ok: false, fel: 'ogiltig' });
  try {
    const a = await inloggad(req);
    if (a.fel) return skicka(res, a.status, { ok: false, fel: a.fel });
    const r = await db().losInKod(a.anvandare.id, kod);
    skicka(res, r.ok ? 200 : r.fel === 'for-manga-forsok' ? 429 : 400, r);
  } catch (e) {
    console.error('redeem-code', e);
    skicka(res, 502, { ok: false, fel: 'databasfel' });
  }
};
