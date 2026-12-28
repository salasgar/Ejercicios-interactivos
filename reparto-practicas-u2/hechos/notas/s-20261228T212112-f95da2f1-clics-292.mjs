// Tarea 292 (s-20261228T212112-f95da2f1): Chrome headless por CDP, 375 y 1280 px, es y en, perfil y puerto propios
// (sacado de s-20261228T202231-12e4887d-clics-290.mjs). Los ítems nuevos de la 292 solo salen desde el tercer acierto,
// así que aquí se ACIERTA leyendo el enunciado: en `repartos` 2, el reparto normal (los dos campos) y el reparto al
// revés (un campo); en `que-porcentaje` 2, el «¿de cuánto?» normal y el del complementario. En cada ítem nuevo, la
// primera vez se contesta con un error típico (para ver su feedback) y después bien. Capturas en /tmp/rev292/capturas/.
//   CASOS='repartos:2,que-porcentaje:2' INTENTOS=14 node <este fichero>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
const PUERTO = 9792, WEB = 8292;
mkdirSync('/tmp/rev292/capturas', { recursive: true });
const dir = mkdtempSync('/tmp/rev292/perfil-');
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
  // Lee el enunciado y contesta: bien en los ítems normales; en los nuevos, la primera vez con un error típico.
  const RESPONDER = idioma => `(async () => {
    const es = ${JSON.stringify(idioma)} === 'es';
    const item = document.querySelector('#item');
    if (!item) return { sin: document.body.innerText.slice(0, 200) };
    const texto = item.innerText.trim().replace(/\\s+/g, ' ');
    const num = s => Number(es ? s.replace(/\\./g, '').replace(',', '.') : s.replace(/,/g, ''));
    const fmt = (x, dos) => { const s = dos ? x.toFixed(2) : String(Math.round(x * 100) / 100); return es ? s.replace('.', ',') : s; };
    window.__vistos292 = window.__vistos292 ?? 0;
    const campos = [...item.querySelectorAll('input.campo-numero')].filter(c => !c.disabled && c.offsetParent);
    let valores = null, tipo = 'normal';
    const r = texto.match(/(?:razón|ratio) (\\d+)\\s:\\s(\\d+)/);
    const pc = texto.match(es ? /El (\\d+)\\s%\\sde una cantidad es ([\\d.,]+)/ : /(\\d+)% of an amount is ([\\d.,]+)/);
    const comp = texto.match(es ? /el (\\d+)\\s%\\sde los alumnos .*? son (\\d+)\\./ : /(\\d+)% of the pupils .*?, and (\\d+) pupils/);
    if (r && campos.length === 2) {
      const a = +r[1], b = +r[2], T = num(texto.match(/(\\d[\\d.,]*)/)[1]), dos = /€/.test(texto);
      valores = [fmt(a * T / (a + b), dos), fmt(b * T / (a + b), dos)];
    } else if (r && campos.length === 1) {
      tipo = 'reves';
      const a = +r[1], b = +r[2], dos = /€/.test(texto);
      const m = texto.match(es ? /A (\\S+) le han tocado €?([\\d.,]*\\d)/ : /(\\S+) got €?([\\d.,]*\\d)/), quien = m[1], dado = num(m[2]);
      const kd = +texto.match(new RegExp(quien + ', (\\\\d+) ')) [1], ko = a + b - kd, u = dado / kd;
      const total = !/^(?!Entre|Altogether)/.test(item.querySelector('label')?.innerText ?? '');
      const bien = total ? (a + b) * u : ko * u;
      const unidad = dos ? 1 : 1, dif = Math.abs(ko - kd) * unidad, sumando = ko > kd ? dado + dif : dado - dif;
      valores = [fmt(window.__vistos292++ % 2 === 0 ? (total ? dado + sumando : sumando) : bien, dos)];
    } else if (comp) {
      tipo = 'complementario';
      const q = +comp[1], A = +comp[2], T = A * 100 / (100 - q), olvido = A * 100 / q;
      valores = [fmt(window.__vistos292++ % 2 === 0 ? (Number.isInteger(olvido) ? olvido : A + q) : T)];
    } else if (pc) valores = [fmt(num(pc[2]) * 100 / +pc[1])];
    else valores = campos.map(() => '7');
    campos.forEach((c, k) => { c.value = valores[k] ?? '7'; c.dispatchEvent(new Event('input', { bubbles: true })); });
    await new Promise(r => setTimeout(r, 50));
    const b = item.querySelector('#comprobar, button.comprobar'); if (b && !b.disabled) b.click();
    await new Promise(r => setTimeout(r, 350));
    const fb = document.querySelector('.feedback');
    const caja = item.querySelector('.unidad-campo, .etiqueta-campo');
    return { tipo, texto: texto.slice(0, 330), escrito: valores.join(' ; '), etiquetas: [...item.querySelectorAll('.etiqueta-campo, .unidad-campo')].map(e => e.innerText).join(' | '),
      campos: campos.length, fb: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 600) : '(sin feedback)', bien: !!document.querySelector('.feedback--bien'),
      desborda: document.documentElement.scrollWidth > window.innerWidth + 1 };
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
          if (cap.result?.data) writeFileSync(`/tmp/rev292/capturas/${slug}-${k}-${idioma}-${ancho}-medir.png`, Buffer.from(cap.result.data, 'base64'));
          continue;
        }
        for (let a = 0; a < Number(process.env.INTENTOS ?? 4); a++) {
          if (a === 0) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev292/capturas/${slug}-${k}-${idioma}-${ancho}-antes.png`, Buffer.from(cap.result.data, 'base64'));
          }
          const r = await ev(RESPONDER(idioma));
          if (r?.desborda) resumen.desbordes.push(`${slug}${k} ${idioma}@${ancho}`);
          linea.push(`[${r?.tipo}] ${r?.texto ?? r?.sin}\n      escrito: ${r?.escrito} (${r?.etiquetas})\n      → ${r?.bien ? 'BIEN' : 'MAL'}: ${r?.fb}`);
          if (r?.tipo && r.tipo !== 'normal') resumen.nuevos = (resumen.nuevos ?? 0) + 1;
          resumen.feedbacks++;
          if (a === 0) {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev292/capturas/${slug}-${k}-${idioma}-${ancho}-despues.png`, Buffer.from(cap.result.data, 'base64'));
          }
          if (r?.tipo && r.tipo !== 'normal') {
            const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            if (cap.result?.data) writeFileSync(`/tmp/rev292/capturas/${slug}-${k}-${idioma}-${ancho}-${r.tipo}-${a}.png`, Buffer.from(cap.result.data, 'base64'));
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
