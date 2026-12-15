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
    body: JSON.stringify({ from: process.env.RESEND_FROM || 'Studycoach <onboarding@resend.dev>', to: [till], subject: mejl.amne, html: mejl.html, text: mejl.text })
  });
  if (!r.ok) { let t = ''; try { t = (await r.text()).slice(0, 300); } catch (e) { /* ignore */ } const e = new Error('Resend ' + r.status + ' ' + t); e.status = r.status; throw e; }
  return r.json().catch(() => ({}));
}

module.exports = { paminnelseMejl, skicka, dagarKvar, datumSv };
