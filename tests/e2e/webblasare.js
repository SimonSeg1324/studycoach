/* Styr en riktig Chrome utan extra beroenden, via DevTools-protokollet och Nodes inbyggda WebSocket (Node 22 eller nyare).
 * CHROME = sökväg om webbläsaren inte ligger på standardplatsen. */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
const vila = ms => new Promise(r => setTimeout(r, ms));

async function starta() {
  if (!CHROME) throw new Error('Hittar ingen Chrome. Sätt CHROME till sökvägen.');
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'studycoach-e2e-'));
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--hide-scrollbars', '--user-data-dir=' + profil, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, fel) => { let s = ''; p.stderr.on('data', d => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) ok(m[0]); }); p.on('exit', () => fel(new Error('Chrome startade inte'))); });
  const w = new WebSocket(ws); await new Promise(ok => { w.onopen = ok; });
  let nr = 0; const vantar = {}, lyssnar = {};
  w.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const x = vantar[m.id]; delete vantar[m.id]; if (m.error) x.fel(new Error(m.error.message)); else x.ok(m.result); } else if (lyssnar[m.sessionId]) lyssnar[m.sessionId](m); };
  const skicka = (method, params, sessionId) => new Promise((ok, fel) => { const id = ++nr; vantar[id] = { ok, fel }; w.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });

  // En egen, tom webbläsarsession (egna kakor och localStorage), som en annan dator
  async function session() {
    const { browserContextId } = await skicka('Target.createBrowserContext');
    const { targetId } = await skicka('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await skicka('Target.attachToTarget', { targetId, flatten: true });
    const s = { anrop: [], fel: [] }, cdp = (m, q) => skicka(m, q, sessionId);
    lyssnar[sessionId] = m => {
      if (m.method === 'Network.requestWillBeSent') s.anrop.push(m.params.request.method + ' ' + m.params.request.url);
      if (m.method === 'Runtime.exceptionThrown') s.fel.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) s.fel.push(m.params.args.map(a => a.value || a.description).join(' '));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') s.fel.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    };
    for (const d of ['Page', 'Network', 'Runtime', 'Log']) await cdp(d + '.enable');
    // spara uppgifterna som sidan hämtar, så att testet kan svara rätt; minns också om köp- eller bokningsdelar någonsin syns
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const f = window.fetch; window.__svar = []; window.fetch = (...a) => f(...a).then(r => { r.clone().json().then(d => window.__svar.push({ url: String(a[0]), d })).catch(() => {}); return r; });
      window.__blink = []; const kolla = () => { if (document.body) { const t = document.body.innerText; const m = /149 kr|Lås upp|pluggpaket|introlektion|ditt pass/i.exec(t); if (m) window.__blink.push(m[0]); } requestAnimationFrame(kolla); }; requestAnimationFrame(kolla); })()` });
    s.js = async kod => { const r = await cdp('Runtime.evaluate', { expression: '(async () => {' + kod + '})()', awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description + '\n' + kod); return r.result.value; };
    s.vanta = async (kod, ms = 8000) => { const slut = Date.now() + ms; while (Date.now() < slut) { const v = await s.js('return ' + kod).catch(() => null); if (v) return v; await vila(40); } throw new Error('Väntade förgäves på: ' + kod + ' (' + await s.js('return location.href + " | " + document.body.innerText.slice(0, 300)') + ')'); };
    s.bredd = b => cdp('Emulation.setDeviceMetricsOverride', { width: b, height: b < 600 ? 812 : 900, deviceScaleFactor: 1, mobile: b < 600 });
    s.ga = async url => { await cdp('Page.navigate', { url: 'about:blank' }); await cdp('Page.navigate', { url }); await s.vanta('document.readyState === "complete" && location.href !== "about:blank" && !!window.SC'); await vila(150); };
    s.hash = async h => { await s.js('location.hash = ' + JSON.stringify(h)); await vila(150); };
    s.klicka = async sel => { await s.vanta('!!document.querySelector(' + JSON.stringify(sel) + ')'); await s.js('document.querySelector(' + JSON.stringify(sel) + ').click()'); };
    s.skriv = (sel, v) => s.js('const e = document.querySelector(' + JSON.stringify(sel) + '); e.value = ' + JSON.stringify(v) + '; e.dispatchEvent(new Event("input", { bubbles: true }))');
    s.bild = async (fil, hel) => { const q = { format: 'png' }; if (hel) { const m = await cdp('Page.getLayoutMetrics'); q.captureBeyondViewport = true; q.clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 3000), scale: 1 }; } const r = await cdp('Page.captureScreenshot', q); fs.writeFileSync(fil, Buffer.from(r.data, 'base64')); };
    s.cdp = cdp;
    return s;
  }
  return { session, stang: () => { w.close(); p.kill(); } };
}
module.exports = { starta, vila };
