// GET /api/diagnostic?kurs=ak9 – nivåtestet. Alltid gratis och utan inloggning.
'use strict';
const { skicka, query, arId } = require('../lib/http');
const { nivatest } = require('../lib/innehall');

module.exports = (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return skicka(res, 405, { fel: 'bara-get' }); }
  const kurs = query(req).get('kurs');
  if (!arId(kurs)) return skicka(res, 400, { fel: 'ogiltig-fraga' });
  const uppgifter = nivatest(kurs);
  if (!uppgifter) return skicka(res, 404, { fel: 'okand-kurs' });
  skicka(res, 200, { kurs, uppgifter });
};
