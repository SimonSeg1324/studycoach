// Kör: npm run test:e2e   (kräver Chrome och Node 22 eller nyare; ingår inte i npm test)
// Hela elevresan i en riktig webbläsare mot en låtsas-Supabase: utan konto, registrering, nivåtest, uppgifter, statistik,
// utloggning, inloggning och två webbläsare samtidigt. Sedan betalläget (låtsas-Stripe) och tillbaka till gratisläget.
// BILDER=<mapp> sparar skärmbilder. Inga anrop får lämna datorn.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { starta: startaSupabase, SERVICE } = require('./supabase-latsas');
const { starta: startaChrome, vila } = require('./webblasare');
const ROT = path.join(__dirname, '..', '..'), SB = 54390, BILDER = process.env.BILDER;
const KOMMERS = /149\s*kr|köp\b|köpa|betal|pluggpass|pluggpaket|lås upp|premium|stripe|prenumeration|ditt pass|inget aktivt pass|elevkod|introlektion|boka|privatlektion|prislista|priser/i;

let fel = 0, antal = 0;
function ok(namn, v, extra) { antal++; if (!v) { fel++; console.log('FEL', namn, extra === undefined ? '' : '→ ' + JSON.stringify(extra).slice(0, 500)); } }

const servrar = [];
async function server(port, env) {
  const p = spawn(process.execPath, [path.join(ROT, 'scripts', 'dev.js')], { env: Object.assign({ PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(port), INGEN_ENV_FIL: '1',
    SUPABASE_URL: 'http://127.0.0.1:' + SB, SUPABASE_ANON_KEY: 'anon-e2e', SUPABASE_SERVICE_ROLE_KEY: SERVICE }, env), stdio: ['ignore', 'pipe', 'inherit'] });
  servrar.push(p); await new Promise((k, f) => { p.stdout.on('data', k); p.on('exit', () => f(new Error('servern stannade'))); });
  return { url: 'http://127.0.0.1:' + port, stang: () => new Promise(k => { p.removeAllListeners('exit'); p.on('exit', k); p.kill(); }) };
}
const senaste = (s, del) => s.js('const x = window.__svar.filter(y => y.url.includes(' + JSON.stringify(del) + ')); return x.length ? x[x.length - 1].d : null');

// svarar rätt på kortet som visas
async function svaraRatt(s, uppgift, knapp) {
  await s.js(`const t = ${JSON.stringify(uppgift)}; if (t.val) document.querySelectorAll('.pl-task .pl-opt')[t.ratt].click(); else { const f = document.querySelectorAll('.pl-task .pl-field input'); t.svar.forEach((x, i) => { f[i].value = String(x.v).replace('.', ','); f[i].dispatchEvent(new Event('input', { bubbles: true })); }); }`);
  await s.klicka(knapp);
}
async function losUppgift(s) {   // övningskortet: första hämtade uppgiften för sidan
  await s.vanta('!!document.querySelector(\'.pl-task [data-a="svara"]\')');
  const t = await s.js('return window.__svar.filter(y => y.url.includes("generate-task")).map(y => y.d.uppgift)[0]');
  await svaraRatt(s, t, '.pl-task [data-a="svara"]');
  await s.vanta('!!document.querySelector(".pl-task .ok")');
}
async function registrera(s, bas, epost) {
  await s.ga(bas + '/#plugga/konto/ny'); await s.vanta('!!document.getElementById("pl-auth-form")');
  await s.skriv('#pl-email', epost); await s.skriv('#pl-pw', 'losenord-e2e'); await s.klicka('#pl-auth-go');
  await s.vanta('document.body.innerText.includes("Mitt konto") && !!document.getElementById("pl-logout")');
}
async function loggaIn(s, bas, epost) {
  await s.ga(bas + '/#plugga/konto'); await s.vanta('!!document.getElementById("pl-auth-form")');
  await s.skriv('#pl-email', epost); await s.skriv('#pl-pw', 'losenord-e2e'); await s.klicka('#pl-auth-go');
  await s.vanta('!!document.getElementById("pl-logout")');
}
const bild = async (s, namn, hel) => { if (BILDER) await s.bild(path.join(BILDER, namn + '.png'), hel); };
const synlig = s => s.js('return document.body.innerText');

async function granska(s, namn, { mobil } = {}) {
  // matteinnehållet räknas inte: "köpa äpplen för 40 kr" är en uppgift, inte ett erbjudande
  const t = await s.js('const d = [...document.querySelectorAll(".pl-theory, .pl-task, .pl-list, .pl-omr")]; d.forEach(e => { e.style.display = "none"; }); const x = document.body.innerText; d.forEach(e => { e.style.display = ""; }); return x'), m = KOMMERS.exec(t);
  ok(namn + ': inget om köp, pris, pass eller bokning', !m, m && t.slice(Math.max(0, m.index - 60), m.index + 60));
  const html = await s.js('return document.documentElement.outerHTML.replace(/<script[\\s\\S]*?<\\/script>|<!--[\\s\\S]*?-->/g, "")');
  const h = /149 kr|calendar\.app\.google|Stripe|data-premium|data-lektion/.exec(html); ok(namn + ': inte heller dolt i sidan', !h, h && html.slice(Math.max(0, h.index - 60), h.index + 60));
  const o = await s.js('return [document.documentElement.scrollWidth, window.innerWidth]');
  ok(namn + ': ingen sidledes scroll', o[0] <= o[1], o);
  const tom = await s.js('return [...document.querySelectorAll(".view.active .card, .view.active section")].filter(e => e.offsetParent && !e.innerText.trim() && !e.querySelector("svg,canvas,input")).length');
  ok(namn + ': inga tomma kort eller sektioner', tom === 0, tom);
  const dod = await s.js('return [...document.querySelectorAll("a[href^=\\"#\\"]")].map(a => a.getAttribute("href")).filter(h => /^#(priser|boka|intro|fragor|lektion|plugga\\/(kop|tack))/.test(h))');
  ok(namn + ': inga länkar till avstängda sidor', dod.length === 0, dod);
}

(async () => {
  const sb = await startaSupabase(SB), chrome = await startaChrome();
  const A = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x' };   // nycklar finns, inga lägen satta: standard = gratisläget
  let srv = await server(3190, A), bas = srv.url;
  try {
    /* ---------- 1. besökare utan konto, alla vyer och bredder ---------- */
    const g = await chrome.session();
    const VYER = { start: '', plugga: '#plugga', kurs: '#plugga/ma2', omrade: '#plugga/ak9/funktioner', moment: '#plugga/ak9/funktioner/funktionsvarden', teori: '#plugga/teori/ma3', nivatest: '#plugga/nivatest', konto: '#plugga/konto', skapakonto: '#plugga/konto/ny', framsteg: '#plugga/framsteg', om: '#om' };
    for (const b of [375, 390, 768, 1280, 1440]) {
      await g.bredd(b);
      for (const [namn, h] of Object.entries(VYER)) {
        await g.ga(bas + '/' + h);
        if (namn === 'moment') await g.vanta('!!document.querySelector(\'.pl-task [data-a="svara"]\')');
        if (/konto/.test(namn)) await g.vanta('!!document.getElementById("pl-auth-form")');
        await granska(g, namn + ' ' + b);
        const blink = await g.js('return window.__blink'); ok(namn + ' ' + b + ': inget blinkar förbi', blink.length === 0, blink.slice(0, 3));
        await bild(g, 'ut-' + namn + '-' + b, true);
      }
    }
    // alla länkar i alla kurser leder till en sida som finns
    await g.bredd(1280); await g.ga(bas + '/#plugga');
    const moment = await g.js('return window.PluggaKatalog.kurser.flatMap(k => k.omraden.flatMap(o => o.moment.map(m => k.id + "/" + o.id + "/" + m.id)))');
    for (const m of moment) {
      await g.js('window.__svar = []; location.hash = "#plugga/' + m + '"');
      await g.vanta('!!document.querySelector(\'.pl-task [data-a="svara"]\') && location.hash === "#plugga/' + m + '"');
      if (await g.js('return !!document.querySelector(".pl-wall, .pl-tag.free")')) ok('ingen betalvägg: ' + m, false);
    }
    ok('alla 97 moment öppnar utan konto', moment.length === 97, moment.length);
    // de fem labben
    const labbLank = await g.js('return window.PluggaKatalog.kurser.flatMap(k => k.omraden.flatMap(o => o.moment.filter(m => m.teori.includes("data-lab=")).map(m => [/data-lab="(\\w+)"/.exec(m.teori)[1], "#plugga/" + k.id + "/" + o.id + "/" + m.id + "/labb"])))');
    ok('fem olika labb finns i Plugga', new Set(labbLank.map(x => x[0])).size === 5, labbLank);
    for (const b of [375, 1280]) { await g.bredd(b); for (const [typ, l] of labbLank) { await g.ga(bas + '/' + l); await g.vanta('!!document.querySelector(".pl-lab svg")'); await granska(g, 'labb ' + typ + ' ' + b); await vila(300); await bild(g, 'labb-' + typ + '-' + b); } }

    /* ---------- 2. gamla länkar och manipulerad webbläsare ---------- */
    for (const l of ['#plugga/kop', '#plugga/kop/avbruten', '#plugga/tack', '?betalning=klar', '?betalning=avbruten', '#priser', '#boka', '#intro', '#fragor', '#lektion', '#lektion/pack_6', '#lektion/tack', '#lektion/pack_10/avbruten', '?lektion=klar&session_id=cs_test_abcdefghijk', '?lektion=avbruten&paket=pack_6']) {
      await g.ga(bas + '/' + l); await vila(100);
      ok('gammal länk ' + l + ' -> Plugga', await g.js('return location.hash === "#plugga" && location.search === "" && document.querySelector(".view.active h1").innerText.startsWith("Plugga matte")'), await g.js('return location.href'));
      await granska(g, 'gammal länk ' + l);
    }
    await g.ga(bas + '/#plugga');
    // eleven ändrar i webbläsaren: även om köpknappen tvingas fram nekar servern
    const manip = await g.js('window.PASSKOP_PA = true; window.GRATISLAGE = false; window.LEKTIONER_PA = true; localStorage.setItem("betalning", "true"); const r = await Konto.kop(); const l = await Konto.api("create-lesson-checkout", { paket: "single", namn: "Test", epost: "a@b.se", telefon: "0700000000", kurs: "Ma1", plats: "digitalt", tid: "nu" }); return [r.fel, l.status, location.host]');
    ok('manipulerad webbläsare: 403 och kvar på sidan', manip[0] === 'inte-tillgangligt' && manip[1] === 403 && manip[2] === '127.0.0.1:3190', manip);
    g.fel = g.fel.filter(f => !/403/.test(f)); // förväntade svar från försöken ovan

    /* ---------- 3. elevresan ---------- */
    const s = await chrome.session(); await s.bredd(390);
    await registrera(s, bas, 'elev@exempel.se');
    await vila(200); await granska(s, 'mitt konto'); await bild(s, 'in-konto-390', true);
    ok('ny elev har inget pass i databasen', Object.values(sb.d._profiler).find(p => p.email === 'elev@exempel.se').has_premium === false);
    // nivåtestet: rätt på alla utom de två första
    await s.ga(bas + '/#plugga/nivatest/ak9'); await s.vanta('!!document.querySelector(\'.pl-task [data-a="nasta"]\')');
    const test = (await senaste(s, 'diagnostic')).uppgifter;
    for (let i = 0; i < test.length; i++) {
      if (i < 2) await s.klicka('.pl-task [data-a="skip"]'); else await svaraRatt(s, test[i].uppgift, '.pl-task [data-a="nasta"]');
      if (i < test.length - 1) await s.vanta('document.querySelectorAll(".gjord").length === ' + (i + 1));
    }
    await s.vanta('/av 9 rätt/.test(document.querySelector(".view.active h1").innerText)');
    ok('nivåtestet rättas: 7 av 9', (await s.js('return document.querySelector(".view.active h1").innerText')) === '7 av 9 rätt', await s.js('return document.querySelector(".view.active h1").innerText'));
    await granska(s, 'nivåtestets resultat'); await bild(s, 'in-resultat-390', true);
    ok('resultatet leder till momentet', (await s.js('return document.querySelector(".pl-paket .btn-p").getAttribute("href")')) === '#plugga/ak9/' + test[0].omrade + '/' + test[0].moment);
    // lös tre uppgifter i ett moment som förut krävde pass
    for (let i = 0; i < 3; i++) { await s.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await losUppgift(s); await vila(150); }
    await granska(s, 'löst uppgift'); await bild(s, 'in-uppgift-390', true);
    const tal = x => x.js('return [...document.querySelectorAll(".pl-sum-side b")].map(b => b.innerText)');
    await s.ga(bas + '/#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")');
    let f = await tal(s); ok('statistik: 3 uppgifter i 1 moment', f[0] === '3' && f[1] === '1', f);
    ok('streak: 1 dag', (await s.js('return document.querySelector(".pl-sum-n").innerText')) === '1');
    await granska(s, 'mina framsteg'); await bild(s, 'in-framsteg-390', true);
    for (const b of [768, 1280]) { await s.bredd(b); await granska(s, 'mina framsteg ' + b); await bild(s, 'in-framsteg-' + b, true); await s.hash('#plugga/konto'); await s.vanta('!!document.getElementById("pl-logout")'); await granska(s, 'mitt konto ' + b); await bild(s, 'in-konto-' + b, true); await s.hash('#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")'); }
    await s.hash('#plugga/konto'); await s.klicka('#pl-logout'); await s.vanta('!!document.getElementById("pl-auth-form")');
    ok('utloggad', await s.js('return !Konto.arInloggad()'));
    await loggaIn(s, bas, 'elev@exempel.se');
    await s.ga(bas + '/#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")');
    f = await tal(s); ok('framstegen finns kvar efter ny inloggning', f[0] === '3', f);
    // två webbläsare
    const s2 = await chrome.session(); await s2.bredd(1280); await loggaIn(s2, bas, 'elev@exempel.se');
    await s2.ga(bas + '/#plugga/framsteg'); await s2.vanta('!!document.querySelector(".pl-sum-side")');
    ok('andra webbläsaren ser samma framsteg', (await tal(s2))[0] === '3');
    await s2.ga(bas + '/#plugga/ma1/algebra/potenslagar'); await losUppgift(s2); await vila(200);
    await s.ga(bas + '/#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")');
    f = await tal(s); ok('första webbläsaren ser det nya', f[0] === '4' && f[1] === '2', f);
    // en annan elev ser ingenting av detta, inte ens med direkta frågor
    const e2 = await chrome.session(); await registrera(e2, bas, 'annan@exempel.se');
    const mig = Object.values(sb.d._profiler).find(p => p.email === 'elev@exempel.se').id;
    await e2.ga(bas + '/#plugga/framsteg'); await e2.vanta('!!document.querySelector(".pl-sum-side")');
    ok('annan elev börjar på noll', (await tal(e2))[0] === '0');
    ok('profilen i databasen är orörd av gratisläget', sb.d._profiler[mig].has_premium === false && sb.d._profiler[mig].premium_expires_at === null && Object.keys(sb.d._betalningar).length === 0);

    /* ---------- 3b. Google-inloggningen (låtsas-Google) ---------- */
    await g.ga(bas + '/#plugga/konto'); await g.vanta('!!document.getElementById("pl-auth-form")');
    ok('Google-knappen är dold som standard', await g.js('return !document.getElementById("pl-google") && !/google/i.test(document.querySelector(".pl-auth").innerText)'));
    await srv.stang(); srv = await server(3190, Object.assign({ GOOGLE_INLOGGNING: 'true' }, A));
    const go = await chrome.session(); await go.bredd(390);
    const meddelande = () => go.js('return document.querySelector(".pl-auth-msg").innerText');
    const viaGoogle = async epost => { sb.google.epost = epost; sb.google.fel = null; await go.ga(bas + '/#plugga/konto'); await go.klicka('#pl-google'); await go.vanta('!!document.getElementById("pl-logout")'); };
    for (const b of [375, 390, 768, 1280, 1440]) { await go.bredd(b); await go.ga(bas + '/#plugga/konto'); await go.vanta('!!document.getElementById("pl-google")'); await granska(go, 'Google-knappen ' + b); await bild(go, 'google-konto-' + b, true); }
    await go.bredd(390); const antalKonton = () => Object.keys(sb.d._profiler).length; let innan = antalKonton();
    await viaGoogle('elev@exempel.se');
    ok('Google med samma e-post: samma konto, ingen dubblett', antalKonton() === innan && (await go.js('return (await Konto.session()).user.id')) === mig);
    ok('Google: adressen städas', await go.js('return location.search === "" && location.hash === "#plugga/konto"'), await go.js('return location.href'));
    await go.ga(bas + '/#plugga/framsteg'); await go.vanta('!!document.querySelector(".pl-sum-side")');
    ok('Google: framstegen från e-postkontot finns', (await tal(go))[0] === '4', await tal(go));
    ok('Google: PKCE, kontoväljare och rätt retur', (x => x.provider === 'google' && x.prompt === 'select_account' && x.code_challenge_method === 's256' && x.redirect_to === bas + '/')(sb.google.anrop[0]), sb.google.anrop[0]);
    await go.hash('#plugga/konto'); await go.klicka('#pl-logout'); await go.vanta('!!document.getElementById("pl-google")');
    await loggaIn(go, bas, 'elev@exempel.se'); ok('e-post och lösenord fungerar fortfarande på samma konto', (await go.js('return (await Konto.session()).user.id')) === mig);
    await go.klicka('#pl-logout'); await go.vanta('!!document.getElementById("pl-google")');
    innan = antalKonton(); await viaGoogle('ny-google@exempel.se'); ok('Google med ny e-post: ett nytt konto', antalKonton() === innan + 1);
    await go.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await losUppgift(go); await vila(200);
    await go.ga(bas + '/#plugga/konto'); await go.klicka('#pl-logout'); await go.vanta('!!document.getElementById("pl-google")');
    await viaGoogle('ny-google@exempel.se'); ok('Google igen: inget nytt konto', antalKonton() === innan + 1);
    await go.ga(bas + '/#plugga/framsteg'); await go.vanta('!!document.querySelector(".pl-sum-side")'); ok('Google: framstegen kvar efter ny inloggning', (await tal(go))[0] === '1');
    await go.ga(bas + '/#plugga/konto'); await go.klicka('#pl-logout'); await go.vanta('!!document.getElementById("pl-google")');
    // avbrutet hos Google, gammal mejllänk, okänt fel och en kod som hör till en annan webbläsare
    sb.google.fel = 'error=access_denied&error_description=<b>elakt</b>'; await go.klicka('#pl-google'); await go.vanta('/avbröts/.test((document.querySelector(".pl-auth-msg") || {}).innerText)');
    ok('avbruten: adressen städas och texten i adressen visas inte', await go.js('return location.search === "" && location.hash === "#plugga/konto" && !/elakt/.test(document.body.innerText)'));
    await bild(go, 'google-avbruten-390', true); await go.hash('#plugga'); await go.hash('#plugga/konto'); await go.vanta('!!document.querySelector(".pl-auth-msg")'); ok('felet visas bara en gång', (await meddelande()) === '');
    for (const [l, m] of [['?error=access_denied&error_code=otp_expired#error=access_denied&error_code=otp_expired', /för gammal/], ['#error=server_error', /gick inte igenom/], ['?code=00000000-0000-0000-0000-000000000000', /automatiskt/], ['?nytt-losenord=1&code=00000000-0000-0000-0000-000000000000', /samma webbläsare/]]) {
      await go.ga(bas + '/' + l); await go.vanta('!!(document.querySelector(".pl-auth-msg") || {}).innerText'); ok('retur ' + l.slice(0, 40), m.test(await meddelande()) && await go.js('return location.search === "" && location.hash === "#plugga/konto"'), await meddelande());
    }
    // redan inloggad elev öppnar en gammal länk: felet får inte dyka upp hos nästa person efter utloggningen
    await loggaIn(go, bas, 'elev@exempel.se'); await go.ga(bas + '/#error=access_denied&error_code=otp_expired'); await go.klicka('#pl-logout'); await go.vanta('!!document.querySelector(".pl-auth-msg")');
    ok('gammal länk som inloggad: inget kvarglömt fel', (await meddelande()) === '', await meddelande());
    // glömt lösenordet: länken i mejlet leder till "Välj nytt lösenord" och det nya lösenordet gäller
    await go.ga(bas + '/#plugga/konto'); await go.vanta('!!document.getElementById("pl-forgot")'); await go.skriv('#pl-email', 'ny-google@exempel.se'); await go.klicka('#pl-forgot'); await go.vanta('/skickat en länk/.test(document.querySelector(".pl-auth-msg").innerText)');
    await go.ga(sb.google.mejl); await go.vanta('location.hash === "#plugga/konto/nytt-losenord" && !!document.getElementById("pl-pw")');
    await go.skriv('#pl-pw', 'losenord-e2e'); await go.klicka('#pl-auth-go'); await go.vanta('!!document.getElementById("pl-logout")'); await go.klicka('#pl-logout'); await go.vanta('!!document.getElementById("pl-google")');
    await loggaIn(go, bas, 'ny-google@exempel.se'); ok('Google-konto som valt lösenord: samma konto', antalKonton() === innan + 1);
    go.fel = go.fel.filter(f => !/400/.test(f));   // väntat svar på den ogiltiga koden
    await srv.stang(); srv = await server(3190, A);

    /* ---------- 3c. integritetspolicyn och radera kontot ---------- */
    const r1 = await chrome.session(), r2 = await chrome.session(); await r2.bredd(1280);
    for (const b of [375, 390, 768, 1280, 1440]) {
      await r1.bredd(b); await r1.cdp('Page.navigate', { url: bas + '/integritetspolicy.html' }); await r1.vanta('document.readyState === "complete" && !!document.getElementById("rensa")');
      const o = await r1.js('return [document.documentElement.scrollWidth, innerWidth]'); ok('policyn ' + b + ': ingen sidledes scroll', o[0] <= o[1], o); await bild(r1, 'policy-' + b, true);
    }
    ok('policyns egna länkar finns', await r1.js('return [...document.querySelectorAll("main a[href^=\\"#\\"]")].every(a => document.getElementById(a.getAttribute("href").slice(1)))'));
    await r1.bredd(390); await r1.ga(bas + '/#plugga/konto/ny'); await r1.vanta('!!document.getElementById("pl-auth-form")');
    ok('policyn länkas vid registrering och i sidfoten', await r1.js('return !!document.querySelector(".pl-auth-int a[href=\\"/integritetspolicy.html\\"]") && !!document.querySelector("footer a[href=\\"integritetspolicy.html\\"]")'));
    await registrera(r1, bas, 'radera@exempel.se'); await r1.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await losUppgift(r1); await vila(200);
    await loggaIn(r2, bas, 'radera@exempel.se');
    const rid = await r1.js('return (await Konto.session()).user.id'), finns = () => !!sb.d._profiler[rid];
    await r1.ga(bas + '/#plugga/konto'); await r1.vanta('!!document.querySelector("a[href=\\"#plugga/konto/radera\\"]")'); ok('policyn länkas på kontosidan', await r1.js('return !!document.querySelector(".pl-acct a[href=\\"/integritetspolicy.html\\"]")'));
    for (const b of [375, 768, 1280, 390]) { await r1.bredd(b); await r1.ga(bas + '/#plugga/konto/radera'); await r1.vanta('!!document.getElementById("pl-radera-form")'); await granska(r1, 'radera ' + b); await bild(r1, 'radera-' + b, true); }
    await r1.ga(bas + '/#plugga/konto/nytt-losenord'); await r1.vanta('!!document.getElementById("pl-logout")'); ok('lösenordet går bara att byta via mejllänken', await r1.js('return !document.getElementById("pl-pw")')); await r1.ga(bas + '/#plugga/konto/radera'); await r1.vanta('!!document.getElementById("pl-radera-form")');
    const raderaMsg = () => r1.js('return document.querySelector(".pl-auth-msg").innerText');
    await r1.klicka('#pl-radera-go'); ok('radera: lösenord krävs', /lösenord/.test(await raderaMsg()) && finns());
    await r1.skriv('#pl-pw', 'losenord-e2e'); await r1.klicka('#pl-radera-go'); ok('radera: kryss krävs', /Kryssa/.test(await raderaMsg()) && finns());
    await r1.skriv('#pl-pw', 'fel-losenord'); await r1.klicka('#pl-radera-ja'); await r1.klicka('#pl-radera-go'); await r1.vanta('/Fel lösenord/.test(document.querySelector(".pl-auth-msg").innerText)'); ok('radera: fel lösenord raderar inget', finns());
    await r1.skriv('#pl-pw', 'losenord-e2e'); await r1.klicka('#pl-radera-go'); await r1.vanta('/Kontot är raderat/.test((document.querySelector(".view.active h1") || {}).innerText)');
    ok('kontot och framstegen är borta ur databasen', !finns() && !Object.keys(sb.d._framsteg).some(k => k.startsWith(rid)));
    ok('webbläsaren är rensad', (await r1.js('return Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter(k => /^studycoach-|^sb-/.test(k))')).length === 0); await bild(r1, 'raderat-390', true);
    ok('andra elever är orörda', !!sb.d._profiler[mig] && Object.keys(sb.d._framsteg).some(k => k.startsWith(mig)));
    await r2.ga(bas + '/#plugga/konto'); await r2.vanta('!!document.getElementById("pl-auth-form")'); ok('andra enheten loggas ut', !finns());
    r1.fel = r1.fel.filter(f => !/400/.test(f)); r2.fel = r2.fel.filter(f => !/40[0-9]/.test(f));   // väntade svar: fel lösenord, raderat konto

    /* ---------- 4. inga externa anrop, inga fel ---------- */
    for (const [namn, x] of Object.entries({ gäst: g, elev: s, 'elev 2': s2, annan: e2, google: go, raderad: r1, 'raderad 2': r2 })) {
      const ut = x.anrop.filter(u => !/^\w+ (http:\/\/127\.0\.0\.1:|data:|about:)/.test(u)); ok(namn + ': inga anrop utanför datorn (t.ex. Stripe)', ut.length === 0, ut.slice(0, 5));
      ok(namn + ': inga konsolfel', x.fel.length === 0, x.fel.slice(0, 5));
    }

    /* ---------- 5. framtida betalläge (C) i testmiljö: samma elev, samma data ---------- */
    await srv.stang();
    srv = await server(3190, { GRATISLAGE: 'false', BETALNINGAR_PA: 'true', LEKTIONER_PA: 'true', STUDYCOACH_FAKE_STRIPE: '1' });
    const bg = await chrome.session(); await bg.bredd(1280);
    await bg.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await bg.vanta('!!document.querySelector(".pl-wall")');
    ok('C: betalväggen är tillbaka för besökare', /149 kr/.test(await synlig(bg))); await bild(bg, 'C-betalvagg-1280', true);
    await bg.ga(bas + '/#priser'); ok('C: lektionspriserna visas', /2\s040\skr/.test(await synlig(bg))); await bild(bg, 'C-priser-1280', true);
    await bg.ga(bas + '/#lektion/single'); await bg.vanta('!!document.getElementById("lk-form")');
    for (const [k, v] of Object.entries({ namn: 'Test Testsson', epost: 'test@exempel.se', telefon: '0700000000', kurs: 'Ma 1c', tid: 'måndag' })) await bg.skriv('#lk-' + k, v);
    ok('C: bokningsformuläret fungerar', await bg.js('return !!document.getElementById("lk-go")'));
    await s.ga(bas + '/#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")');
    f = await tal(s); ok('C: eleven är kvar inloggad med alla framsteg', f[0] === '4' && /Inget aktivt pass/.test(f[1]), f);
    await s.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await s.vanta('!!document.querySelector(".pl-wall")');
    await s.klicka('#pl-wall-buy'); await s.klicka('#pl-kop-go');
    await s.vanta('/Hela Studycoach är upplåst/.test(document.body.innerText)', 15000); await bild(s, 'C-tack-1280', true);
    ok('C: testköpet gav pass via webhooklogiken', sb.d._profiler[mig].has_premium === true && Object.keys(sb.d._betalningar).length === 1);
    await s.ga(bas + '/#plugga/ak9/funktioner/funktionsvarden'); await losUppgift(s); await vila(300); ok('C: uppgifterna är upplåsta', true);

    /* ---------- 6. tillbaka till gratisläget ---------- */
    const passFore = sb.d._profiler[mig].premium_expires_at;
    sb.d._profiler[mig].premium_expires_at = new Date(Date.now() + 5 * 864e5).toISOString();   // går snart ut: ingen banderoll i gratisläget
    await srv.stang(); srv = await server(3190, A);
    await s.ga(bas + '/#plugga'); await vila(400); await granska(s, 'A igen, elev med pass som snart går ut');
    await s.ga(bas + '/#plugga/framsteg'); await s.vanta('!!document.querySelector(".pl-sum-side")'); await granska(s, 'A igen, framsteg');
    ok('A igen: framstegen kvar', (await tal(s))[0] === '5'); ok('A igen: passet orört', !!passFore && sb.d._profiler[mig].has_premium === true);
    await s.ga(bas + '/#plugga/konto'); await s.vanta('!!document.getElementById("pl-logout")'); await granska(s, 'A igen, konto');
    ok('inga konsolfel i betalläget', bg.fel.length === 0 && s.fel.length === 0, [bg.fel, s.fel]);
  } finally {
    servrar.forEach(p => { p.removeAllListeners('exit'); p.kill(); }); chrome.stang(); sb.srv.close();
    require('child_process').execFileSync(process.execPath, [path.join(ROT, 'scripts', 'bygg-katalog.js')]);
  }
  console.log(fel ? fel + ' fel av ' + antal + ' kontroller.' : 'Elevresan: allt OK (' + antal + ' kontroller).');
  process.exit(fel ? 1 : 0);
})().catch(e => { console.error(e); servrar.forEach(p => p.kill()); process.exit(1); });
