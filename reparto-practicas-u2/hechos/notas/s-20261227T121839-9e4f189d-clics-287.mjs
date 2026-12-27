// Tarea 287 (s-20261227T121839-9e4f189d): Chrome headless por CDP, 375 y 1280 px, es y en.
// Mira: el «€» con espacio duro en todo lo pintado, el «¡Bien!» sin «Correcto:» detrás, el estilos.css de
// problemas-proporcion, desbordes y errores de consola.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
const PUERTO = 9787, WEB = 8287;
const dir = mkdtempSync('/tmp/rev287/perfil-');
const servidor = spawn('python3', ['-m', 'http.server', String(WEB), '--bind', '127.0.0.1'], { cwd: '/Users/salasgar/Documents/git/Ejercicios-interactivos', stdio: 'ignore' });
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank',
], { stdio: 'ignore', detached: true });
const espera = ms => new Promise(r => setTimeout(r, ms));
let ws;
try {
  let ver;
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
  const casos = [['leelo3', 4], ['especiales', 1], ['especiales', 2], ['que-fraccion', 3], ['problemas-proporcion', 1], ['problemas-proporcion', 4], ['regla-de-tres', 1], ['hipotenusa-o-cateto', 3], ['repartos', 1]];
  const resumen = { aciertos: [], eurosSueltos: [], desbordes: [], errores: [] };
  for (const [slug, k] of casos) {
    for (const idioma of ['es', 'en']) {
      for (const ancho of [375, 1280]) {
        errores.length = 0;
        await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
        await cdp('Page.navigate', { url: `http://127.0.0.1:${WEB}/practicas/${slug}/?probar=1&ejercicio=${k}&idioma=${idioma}` });
        for (let i = 0; i < 40; i++) { await espera(150); if (await ev(`!!document.querySelector('#item') || [...document.querySelectorAll('button')].some(b => /Empezar|Start/.test(b.innerText))`)) break; }
        await espera(300);
        await ev(`[...document.querySelectorAll('button')].find(b => /^(Empezar|Start)/.test(b.innerText.trim()))?.click()`);
        await espera(500);
        const css = await ev(`[...document.styleSheets].map(s => (s.href ?? '').replace(/^.*\\/practicas\\//, '')).filter(Boolean).join(' ')`);
        const linea = [`${slug} ej${k} ${idioma} @${ancho}: css=[${css}]`];
        for (let a = 0; a < 6; a++) {
          const r = await ev(`(async () => {
            const item = document.querySelector('#item');
            if (!item) return { sin: document.body.innerText.slice(0, 200) };
            const texto = item.innerText.trim().replace(/\\s+/g, ' ').slice(0, 170);
            const sueltos = (document.body.innerText.match(/\\d[ ]+€/g) ?? []).length;
            const duros = (document.body.innerText.match(/\\d\\u00a0€/g) ?? []).length;
            const bs = [...item.querySelectorAll('button.eleccion, button.opcion, .elecciones button')].filter(b => !b.disabled);
            const campo = item.querySelector('input[type=text], input[inputmode]');
            if (bs.length) bs[Math.floor(Math.random() * bs.length)].click();
            else if (campo) { campo.value = '7'; campo.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 50)); (item.querySelector('#comprobar') ?? item.querySelector('button[type=submit]') ?? [...item.querySelectorAll('button')].at(-1))?.click(); }
            await new Promise(r => setTimeout(r, 350));
            const fb = document.querySelector('.feedback');
            const bien = document.querySelector('.feedback--bien');
            const sueltosFb = (document.body.innerText.match(/\\d[ ]+€/g) ?? []).length;
            return { texto, sueltos: sueltos + sueltosFb, duros, fb: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 160) : '(sin feedback)', bien: !!bien, desborda: document.documentElement.scrollWidth > window.innerWidth + 1 };
          })()`);
          linea.push(JSON.stringify(r));
          if (r?.bien) resumen.aciertos.push(`${slug}${k} ${idioma}: ${r.fb.slice(0, 90)}`);
          if (r?.sueltos) resumen.eurosSueltos.push(`${slug}${k} ${idioma}@${ancho}: ${r.texto}`);
          if (r?.desborda) resumen.desbordes.push(`${slug}${k} ${idioma}@${ancho}`);
          if (a === 0 && ancho === 375) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev287/capturas/${slug}-${k}-${idioma}.png`, Buffer.from(cap.result.data, 'base64'));
          }
          await ev(`document.querySelector('#siguiente')?.click()`);
          await espera(1500);
        }
        if (errores.length) { linea.push('ERRORES: ' + errores.join(' | ')); resumen.errores.push(`${slug}${k} ${idioma}@${ancho}: ${errores.join(' | ')}`); }
        console.log(linea.join('\n   '));
      }
    }
  }
  console.log('\nRESUMEN ' + JSON.stringify(resumen, null, 1));
} finally {
  try { ws?.close(); } catch {}
  try { process.kill(-chrome.pid); } catch { try { chrome.kill('SIGKILL'); } catch {} }
  servidor.kill();
}
