// POST /api/generate-task  {kurs, omrade, moment, niva: 'E'|'C'|'A', hoppa: [mallindex]}
// Gratisläget (lib/installningar.js) och gratis introduktionsmoment: ingen inloggning. Annars: giltig Supabase-JWT i
// "Authorization: Bearer <token>" och ett aktivt pass (has_premium och premium_expires_at > nu).
'use strict';
const { skicka, lasKropp, arId } = require('../lib/http');
const { nyUppgift, arGratis } = require('../lib/innehall');
const { inloggad } = require('../lib/auth');
const { harStudieatkomst } = require('../lib/pass');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return skicka(res, 405, { fel: 'bara-post' }); }
  const b = await lasKropp(req);
  if (!b || !arId(b.kurs) || !arId(b.omrade) || !arId(b.moment)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
  const hoppa = Array.isArray(b.hoppa) ? b.hoppa.slice(0, 50) : [];

  const gratis = arGratis(b.kurs, b.omrade, b.moment);
  if (!harStudieatkomst(null, gratis)) {
    try {
      const a = await inloggad(req);
      if (a.fel) return skicka(res, a.status, { fel: a.fel });
      if (!harStudieatkomst(a.profil, gratis)) return skicka(res, 403, { fel: 'kraver-pass' });
    } catch (e) {
      console.error('generate-task', e);
      return skicka(res, 502, { fel: 'databasfel' });
    }
  }

  const ut = nyUppgift(b.kurs, b.omrade, b.moment, b.niva, hoppa);
  if (!ut) return skicka(res, 404, { fel: 'okant-moment' });
  skicka(res, 200, ut);
};
