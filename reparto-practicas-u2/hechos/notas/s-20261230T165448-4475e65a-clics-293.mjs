// Tarea 293 (s-20261230T165448-4475e65a): mira los dos ejercicios nuevos en Chrome headless por CDP, 375 y 1280 px, es y en.
// Para cada uno: carga, «Empezar», 4 ítems respondiendo (bien, mal, «No lo sé»), desborde y errores de consola; capturas.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
const PUERTO = 9793, WEB = 8293;
const dir = mkdtempSync('/tmp/rev293/perfil-');
const servidor = spawn('python3', ['-m', 'http.server', String(WEB), '--bind', '127.0.0.1'], { cwd: '/Users/salasgar/Documents/git/Ejercicios-interactivos', stdio: 'ignore' });
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank',
], { stdio: 'ignore', detached: true });
const espera = ms => new Promise(r => setTimeout(r, ms));
let ws;
try {
  let ver;
  for (let i = 0; i < 30; i++) { await espera(200); try { await fetch(`http://127.0.0.1:${WEB}/practicas/`); break; } catch {} }
  for (let i = 0; i < 50 && !ver; i++) { await espera(200); try { ver = await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json(); } catch {} }
  ws = new WebSocket(ver.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); const errores = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errores.push('EXC ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errores.push(m.params.type + ' ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push('LOG ' + m.params.entry.text.slice(0, 200) + ' ' + (m.params.entry.url ?? ''));
  });
  const cdp = (method, params = {}) => new Promise(r => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable');
  const casos = [['nombre-mas-preciso', 5], ['hipotenusa-o-cateto', 4]];
  for (const [slug, k] of casos) {
    for (const idioma of ['es', 'en']) {
      for (const ancho of [375, 1280]) {
        errores.length = 0;
        await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
        await cdp('Page.navigate', { url: `http://127.0.0.1:${WEB}/practicas/${slug}/?probar=1&ejercicio=${k}&idioma=${idioma}` });
        for (let i = 0; i < 40; i++) { await espera(150); if (await ev(`!!document.querySelector('#item, #empezar') || [...document.querySelectorAll('button')].some(b => /Empezar|Start/.test(b.innerText))`)) break; }
        await espera(300);
        await ev(`[...document.querySelectorAll('button')].find(b => /^(Empezar|Start)/.test(b.innerText.trim()))?.click()`);
        await espera(500);
        const linea = [`${slug} ej${k} ${idioma} @${ancho}:`];
        for (let a = 0; a < 6; a++) {
          const r = await ev(`(async () => {
            const item = document.querySelector('#item');
            if (!item) return { sin: document.body.innerText.slice(0, 300) };
            const texto = item.innerText.trim().replace(/\\s+/g, ' ').slice(0, 160);
            const accion = ${a} % 3;
            const campo = item.querySelector('input[type=text]');
            if (accion === 2 && document.querySelector('#no-lo-se')) document.querySelector('#no-lo-se').click();
            else if (campo) { campo.value = accion === 0 ? '7' : '151'; campo.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 50)); item.querySelector('#comprobar')?.click(); }
            else { const bs = [...item.querySelectorAll('button.eleccion')]; bs[(accion % 3) % bs.length]?.click(); }
            await new Promise(r => setTimeout(r, 300));
            const fb = document.querySelector('.feedback, .feedback--ayuda');
            const desborda = document.documentElement.scrollWidth > window.innerWidth + 1;
            return { texto, fb: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 220) : '(sin feedback)', desborda };
          })()`);
          linea.push(JSON.stringify(r));
          if (a === 1 && ancho === 375) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev293/capturas/${slug}-${k}-${idioma}.png`, Buffer.from(cap.result.data, 'base64'));
          }
          if (a === 0 && ancho === 1280 && idioma === 'es') {
            const cap = await cdp('Page.captureScreenshot', { format: 'png' });
            if (cap.result?.data) writeFileSync(`/tmp/rev293/capturas/${slug}-${k}-1280.png`, Buffer.from(cap.result.data, 'base64'));
          }
          await ev(`document.querySelector('#siguiente')?.click()`);
          await espera(700);
        }
        if (errores.length) linea.push('ERRORES: ' + errores.join(' | '));
        console.log(linea.join('\n   '));
      }
    }
  }
} finally {
  try { ws?.close(); } catch {}
  try { process.kill(-chrome.pid); } catch { try { chrome.kill('SIGKILL'); } catch {} }
  servidor.kill();
}
