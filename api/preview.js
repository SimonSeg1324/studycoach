// GET /api/preview?kurs=&omrade=&moment= – en förhandsvisning av ett låst moment: frågan och svarsfälten, aldrig facit.
// Öppen för alla, så betalväggen kan visa vad man får. Inga tips, ingen lösning, inga rätta svar.
'use strict';
const { skicka, query, arId } = require('../lib/http');
const { forhandsvisning } = require('../lib/innehall');

module.exports = (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return skicka(res, 405, { fel: 'bara-get' }); }
  const q = query(req), kurs = q.get('kurs'), omrade = q.get('omrade'), moment = q.get('moment');
  if (!arId(kurs) || !arId(omrade) || !arId(moment)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
  const f = forhandsvisning(kurs, omrade, moment);
  if (!f) return skicka(res, 404, { fel: 'okant-moment' });
  skicka(res, 200, f);
};
