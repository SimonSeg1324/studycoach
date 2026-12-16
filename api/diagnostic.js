// GET  /api/diagnostic?kurs=ak9 – nivåtestets frågor, utan facit, tips eller lösningar, plus en krypterad biljett.
// POST /api/diagnostic {biljett, svar: [...]} – rättar på servern och svarar bara rätt/fel per uppgift.
// Alltid gratis och utan inloggning. Rättningen har en hastighetsgräns per IP. Se lib/nivatest.js.
'use strict';
const { skicka, query, arId, lasKropp } = require('../lib/http');
const niva = require('../lib/nivatest');
const takt = require('../lib/takt');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const kurs = query(req).get('kurs');
    if (!arId(kurs)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
    const t = niva.skapa(kurs);
    if (!t) return skicka(res, 404, { fel: 'okand-kurs' });
    return skicka(res, 200, t);
  }
  if (req.method === 'POST') {
    const [max, sek] = takt.GRANSER.nivatest;
    if (!(await takt.tillat(req, 'nivatest', max, sek))) return skicka(res, 429, { fel: 'for-manga-forsok' });
    const r = niva.ratta(await lasKropp(req));
    return skicka(res, r.status, r.data);
  }
  res.setHeader('Allow', 'GET, POST');
  skicka(res, 405, { fel: 'bara-get-post' });
};
