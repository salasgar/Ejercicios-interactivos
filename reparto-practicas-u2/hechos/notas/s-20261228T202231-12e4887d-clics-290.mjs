// Tarea 290 (s-20261228T202231-12e4887d): Chrome headless por CDP, 375 y 1280 px, es y en, perfil y puerto propios
// (sacado de s-20261228T194111-9ca087b3-clics-289.mjs). Para cada caso «slug:ejercicio» abre el ejercicio, responde
// unos ítems (un número en el campo que haya, o un botón de elección al azar), recoge el texto del ítem y el feedback, y
// mira desbordes y errores de consola. Capturas en /tmp/rev290/capturas/.
//   CASOS='situaciones:3,signos-producto:3' INTENTOS=6 node <este fichero>
//   ANCHOS=360,375,1280 (por defecto 375 y 1280); NUMERO=7 (lo que se escribe en los campos); MEDIR=fragmento.js (en vez de responder, evalúa el fragmento y lo imprime)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
const PUERTO = 9790, WEB = 8290;
mkdirSync('/tmp/rev290/capturas', { recursive: true });
const dir = mkdtempSync('/tmp/rev290/perfil-');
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
  const casos = (process.env.CASOS ?? 'situaciones:3').split(',').map(c => { const [s, k] = c.split(':'); return [s, Number(k)]; });
  const resumen = { feedbacks: 0, desbordes: [], errores: [] };
  const NUMERO = process.env.NUMERO ?? '7';
  // El texto del ítem antes de responder; después, una respuesta: un número en el campo (o en cada campo), o una elección.
  const RESPONDER = `(async () => {
    const item = document.querySelector('#item');
    if (!item) return { sin: document.body.innerText.slice(0, 200) };
    const texto = item.innerText.trim().replace(/\\s+/g, ' ').slice(0, 260);
    const campos = [...item.querySelectorAll('input.campo-numero, input[type=text], input[inputmode]')].filter(c => !c.disabled && c.offsetParent);
    if (campos.length) {
      for (const c of campos) { c.value = '${NUMERO}'; c.dispatchEvent(new Event('input', { bubbles: true })); }
      await new Promise(r => setTimeout(r, 50));
      const b = item.querySelector('#comprobar, button.comprobar'); if (b && !b.disabled) b.click();
      else campos[campos.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    } else {
      const bs = [...item.querySelectorAll('button.eleccion, button.opcion, .elecciones button')].filter(b => !b.disabled);
      if (bs.length) bs[Math.floor(Math.random() * bs.length)].click();
    }
    await new Promise(r => setTimeout(r, 350));
    const fb = document.querySelector('.feedback');
    return { texto, campos: campos.length, fb: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 400) : '(sin feedback)', bien: !!document.querySelector('.feedback--bien'), desborda: document.documentElement.scrollWidth > window.innerWidth + 1 };
  })()`;
  for (const [slug, k] of casos) {
    for (const idioma of (process.env.IDIOMAS ?? 'es,en').split(',')) {
      for (const ancho of (process.env.ANCHOS ?? '375,1280').split(',').map(Number)) {
        errores.length = 0;
        await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
        // El servidor local a veces corta alguna carga (ERR_CONNECTION_RESET): se recarga hasta que sale el ítem.
        for (let carga = 0; carga < 4; carga++) {
          errores.length = 0;
          await cdp('Page.navigate', { url: `http://127.0.0.1:${WEB}/practicas/${slug}/?probar=1&ejercicio=${k}&idioma=${idioma}` });
          for (let i = 0; i < 40; i++) { await espera(150); if (await ev(`!!document.querySelector('#item') || [...document.querySelectorAll('button')].some(b => /Empezar|Start/.test(b.innerText))`)) break; }
          await espera(300);
          await ev(`[...document.querySelectorAll('button')].find(b => /^(Empezar|Start)/.test(b.innerText.trim()))?.click()`);
          await espera(500);
          if (await ev(`!!document.querySelector('#item .comprobar, #item button, #item input')`)) break;
        }
        const linea = [`${slug} ej${k} ${idioma} @${ancho}`];
        // MEDIR=fichero.js: un fragmento propio que se evalúa en la página (devuelve algo serializable) y se imprime.
        if (process.env.MEDIR) {
          const r = await ev(readFileSync(process.env.MEDIR, 'utf8'));
          console.log(linea[0], JSON.stringify(r, null, 1));
          const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
          if (cap.result?.data) writeFileSync(`/tmp/rev290/capturas/${slug}-${k}-${idioma}-${ancho}-medir.png`, Buffer.from(cap.result.data, 'base64'));
          continue;
        }
        for (let a = 0; a < Number(process.env.INTENTOS ?? 4); a++) {
          if (a === 0) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev290/capturas/${slug}-${k}-${idioma}-${ancho}-antes.png`, Buffer.from(cap.result.data, 'base64'));
          }
          const r = await ev(RESPONDER);
          if (r?.desborda) resumen.desbordes.push(`${slug}${k} ${idioma}@${ancho}`);
          linea.push(`[${r?.campos ? 'campo' : 'elige'}] ${r?.texto ?? r?.sin}\n      → ${r?.bien ? 'BIEN' : 'MAL'}: ${r?.fb}`);
          resumen.feedbacks++;
          if (a === 0) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev290/capturas/${slug}-${k}-${idioma}-${ancho}-despues.png`, Buffer.from(cap.result.data, 'base64'));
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
