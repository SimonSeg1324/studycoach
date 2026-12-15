/* Mejl via Resend (https://resend.com). Ett enda anrop mot deras API, ingen extra modul.
 * RESEND_API_KEY = nyckeln. RESEND_FROM = avsändare på en domän som är verifierad i Resend.
 * Utan egen domän får onboarding@resend.dev bara skicka till ägarens egen adress (Resends regel). */
'use strict';

const DAG = 864e5;
function datumSv(iso) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
}
function dagarKvar(iso, nu) { return Math.max(0, Math.ceil((Date.parse(iso) - (nu || new Date()).getTime()) / DAG)); }
function htmlEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// Själva påminnelsemejlet (text + HTML). 'lank' är sidans adress till köpsidan.
function paminnelseMejl(profil, lank, nu) {
  const kvar = dagarKvar(profil.premium_expires_at, nu);
  const dagar = kvar === 1 ? '1 dag' : kvar + ' dagar';
  const slut = datumSv(profil.premium_expires_at);
  const amne = kvar <= 1 ? 'Ditt Studycoach-pass går ut imorgon' : 'Ditt Studycoach-pass går ut om ' + dagar;
  const text = 'Hej!\n\nDitt 3-månaderspass på Studycoach går ut om ' + dagar + ' (' + slut + ').\n\n' +
    'Vill du fortsätta plugga inför proven? Fyll på med 3 nya månader för 149 kr. Det är en engångsbetalning, ingen prenumeration. ' +
    'Dagarna du har kvar ligger kvar, de nya månaderna läggs på efter dem.\n\n' + lank + '\n\nHälsningar\nSimon, Studycoach\n';
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#1c1b19;line-height:1.55">' +
    '<p>Hej!</p><p>Ditt 3-månaderspass på Studycoach går ut om <strong>' + htmlEsc(dagar) + '</strong> (' + htmlEsc(slut) + ').</p>' +
    '<p>Vill du fortsätta plugga inför proven? Fyll på med 3 nya månader för 149 kr. Det är en engångsbetalning, ingen prenumeration. ' +
    'Dagarna du har kvar ligger kvar, de nya månaderna läggs på efter dem.</p>' +
    '<p><a href="' + htmlEsc(lank) + '" style="display:inline-block;background:#1c1b19;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Fyll på 3 månader – 149 kr</a></p>' +
    '<p style="color:#6b675f;font-size:14px">Hälsningar<br>Simon, Studycoach</p></div>';
  return { amne, text, html };
}

// Skickar ett mejl. Kastar vid fel. 'nyckel' gör att samma mejl inte skickas två gånger inom 24 h (Resends Idempotency-Key).
async function skicka(till, mejl, nyckel) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY saknas');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: Object.assign({ Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, nyckel ? { 'Idempotency-Key': String(nyckel).slice(0, 256) } : {}),
    body: JSON.stringify(Object.assign({ from: process.env.RESEND_FROM || 'Studycoach <onboarding@resend.dev>', to: [till], subject: mejl.amne, html: mejl.html, text: mejl.text },
      mejl.svaraTill ? { reply_to: mejl.svaraTill } : {}))
  });
  if (!r.ok) { let t = ''; try { t = (await r.text()).slice(0, 300); } catch (e) { /* ignore */ } const e = new Error('Resend ' + r.status + ' ' + t); e.status = r.status; throw e; }
  return r.json().catch(() => ({}));
}

/* ---------- lektionsbokningar ---------- */
const PLATS = { digitalt: 'Digitalt via Google Meet', goteborg: 'På plats i Göteborg' };
function rader(par) {   // [[rubrik, värde], ...] -> text och HTML-tabell (värdena escapas, de kommer från formuläret)
  const text = par.map(([k, v]) => k + ': ' + v).join('\n');
  const html = '<table style="border-collapse:collapse;font-size:15px;margin:12px 0">' + par.map(([k, v]) =>
    '<tr><td style="padding:4px 16px 4px 0;color:#6b675f;vertical-align:top">' + htmlEsc(k) + '</td><td style="padding:4px 0;white-space:pre-wrap">' + htmlEsc(v) + '</td></tr>').join('') + '</table>';
  return { text, html };
}
const RAM = inner => '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#1c1b19;line-height:1.55">' + inner + '</div>';

// Bekräftelse till kunden. paketText och kronor kommer från lib/lektioner.js.
function lektionKundMejl(b, paketText, kronor, simonsMejl) {
  const r = rader([['Paket', paketText(b.lessons_total)], ['Betalt', kronor(b.amount_sek)], ['Kurs/nivå', b.course_level],
    ['Var', PLATS[b.meeting_place] || b.meeting_place], ['Önskad dag/tid', b.preferred_time]].concat(b.notes ? [['Ditt meddelande', b.notes]] : []));
  const fornamn = String(b.customer_name).split(' ')[0];
  const text = 'Hej ' + fornamn + '!\n\nTack för din bokning. Betalningen är klar.\n\n' + r.text + '\n\n' +
    'Jag återkommer inom 24 timmar för att spika exakt tid. Har du frågor kan du svara på det här mejlet.\n\nHälsningar\nSimon, Studycoach\n';
  const html = RAM('<p>Hej ' + htmlEsc(fornamn) + '!</p><p>Tack för din bokning. Betalningen är klar.</p>' + r.html +
    '<p>Jag återkommer <strong>inom 24 timmar</strong> för att spika exakt tid. Har du frågor kan du svara på det här mejlet.</p>' +
    '<p style="color:#6b675f;font-size:14px">Hälsningar<br>Simon, Studycoach</p>');
  return { amne: 'Bokningsbekräftelse: ' + paketText(b.lessons_total), text, html, svaraTill: simonsMejl };
}
// Notis till Simon med allt han behöver för att höra av sig.
function lektionNotisMejl(b, paketText, kronor) {
  const r = rader([['Namn', b.customer_name], ['E-post', b.customer_email], ['Telefon', b.customer_phone], ['Paket', paketText(b.lessons_total) + ' (' + b.package_type + ')'],
    ['Betalt', kronor(b.amount_sek)], ['Kurs/nivå', b.course_level], ['Var', PLATS[b.meeting_place] || b.meeting_place], ['Önskad dag/tid', b.preferred_time],
    ['Meddelande', b.notes || '–'], ['Konto', b.user_id ? 'inloggad elev' : 'gäst'], ['Boknings-id', b.id]]);
  return { amne: 'Ny betald bokning: ' + b.customer_name + ', ' + paketText(b.lessons_total), text: 'Ny betald lektionsbokning.\n\n' + r.text + '\n',
    html: RAM('<p><strong>Ny betald lektionsbokning.</strong> Hör av dig inom 24 timmar.</p>' + r.html), svaraTill: b.customer_email };
}

module.exports = { paminnelseMejl, lektionKundMejl, lektionNotisMejl, skicka, dagarKvar, datumSv };
