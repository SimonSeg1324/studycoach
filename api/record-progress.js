// POST /api/record-progress  {kurs, omrade, moment, niva}  (Authorization: Bearer <token>)
// Anropas när en inloggad elev svarar rätt (låsta moment kräver pass när gratisläget är av). Räknar upp user_progress och uppdaterar streaken.
// Moment utan E/C/A-nivåer sparas som C (samma regel som i uppgiftsmotorn).
'use strict';
const { skicka, lasKropp, arId } = require('../lib/http');
const { ladda, NIVAER, arGratis } = require('../lib/innehall');
const { inloggad } = require('../lib/auth');
const { harStudieatkomst } = require('../lib/pass');
const { db } = require('../lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  const b = await lasKropp(req);
  if (!b || !arId(b.kurs) || !arId(b.omrade) || !arId(b.moment)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
  const m = ladda().hitta(b.kurs + '/' + b.omrade + '/' + b.moment);
  if (!m) return skicka(res, 404, { fel: 'okant-moment' });
  const niva = m.niva ? b.niva : 'C';
  if (NIVAER.indexOf(niva) === -1) return skicka(res, 400, { fel: 'ogiltig-niva' });
  try {
    const a = await inloggad(req);
    if (a.fel) return skicka(res, a.status, { fel: a.fel });
    // låsta moment räknas bara för elever med pass (samma regel som för uppgifterna)
    if (!harStudieatkomst(a.profil, arGratis(b.kurs, b.omrade, b.moment))) return skicka(res, 403, { fel: 'kraver-pass' });
    const r = await db().sparaFramsteg(a.anvandare.id, b.kurs, b.omrade + '/' + b.moment, niva);
    skicka(res, 200, r);
  } catch (e) {
    console.error('record-progress', e);
    skicka(res, 502, { fel: 'databasfel' });
  }
};
