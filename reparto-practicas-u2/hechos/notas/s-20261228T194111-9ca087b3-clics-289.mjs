// Tarea 289 (s-20261228T194111-9ca087b3): Chrome headless por CDP, 375 y 1280 px, es y en, perfil y puerto propios.
// Falla a propósito en cada ejercicio de leelo3 a leelo6 (en el emparejar de leelo4, dos contrarios; en el dictado,
// una cuenta mal escrita) y recoge el feedback: el porqué tiene que ir en segunda persona y sin ejemplos fijos.
// También mira desbordes y errores de consola. Capturas en /tmp/rev289/capturas/.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
const PUERTO = 9789, WEB = 8289;
const dir = mkdtempSync('/tmp/rev289/perfil-');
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
  // CASOS='leelo4:1' INTENTOS=30 para repetir un ejercicio con más ítems (el par de contrarios del emparejar sale al azar).
  const casos = process.env.CASOS ? process.env.CASOS.split(',').map(c => { const [s, k] = c.split(':'); return [s, Number(k)]; }) : [['leelo3', 1], ['leelo3', 2], ['leelo3', 3], ['leelo3', 4], ['leelo4', 1], ['leelo4', 2], ['leelo4', 3], ['leelo4', 4], ['leelo5', 2], ['leelo5', 3], ['leelo6', 2], ['leelo6', 3]];
  const resumen = { feedbacks: [], tercera: [], desbordes: [], errores: [] };
  // Una respuesta mala: en el emparejar, dos contrarios cambiados (o dos cualesquiera); en el dictado, 1/2 + 1/3 = 1/7.
  const RESPONDER = `(async () => {
    const item = document.querySelector('#item');
    if (!item) return { sin: document.body.innerText.slice(0, 200) };
    const texto = item.innerText.trim().replace(/\\s+/g, ' ').slice(0, 170);
    const enBs = [...item.querySelectorAll('button.par[data-lado=en]')];
    if (enBs.length) {
      const L = await import('/practicas/leelo4/logica.js');
      const ids = enBs.map(b => b.dataset.id);
      let x = ids.find(i => ids.includes(L.terminoDe(i).contrario)); let y = x ? L.terminoDe(x).contrario : ids[1]; if (!x) x = ids[0];
      const destino = i => (i === x ? y : i === y ? x : i);
      for (const i of ids) { item.querySelector('button.par[data-lado=en][data-id="' + i + '"]').click(); await new Promise(r => setTimeout(r, 30)); item.querySelector('button.par[data-lado=es][data-id="' + destino(i) + '"]').click(); await new Promise(r => setTimeout(r, 30)); }
      item.querySelector('#comprobar').click();
    } else if (item.querySelector('.campo-fraccion')) {
      const pon = (k, v) => { const c = item.querySelector('.campo-fraccion[data-k=' + k + ']'); c.value = v; c.dispatchEvent(new Event('input', { bubbles: true })); };
      pon('a', '1/2'); item.querySelector('.op[data-op="+"]').click(); pon('b', '1/3'); pon('c', '1/7');
      await new Promise(r => setTimeout(r, 50)); item.querySelector('#comprobar').click();
    } else {
      const bs = [...item.querySelectorAll('button.eleccion, button.opcion, .elecciones button')].filter(b => !b.disabled);
      if (bs.length) bs[Math.floor(Math.random() * bs.length)].click();
    }
    await new Promise(r => setTimeout(r, 350));
    const fb = document.querySelector('.feedback');
    return { texto, fb: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 400) : '(sin feedback)', bien: !!document.querySelector('.feedback--bien'), desborda: document.documentElement.scrollWidth > window.innerWidth + 1 };
  })()`;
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
        const linea = [`${slug} ej${k} ${idioma} @${ancho}`];
        let malas = 0, capturada = false;
        for (let a = 0; a < Number(process.env.INTENTOS ?? 8) && malas < 3; a++) {
          const r = await ev(RESPONDER);
          if (r?.desborda) resumen.desbordes.push(`${slug}${k} ${idioma}@${ancho}`);
          if (r && !r.bien && r.fb && r.fb !== '(sin feedback)' && (!process.env.BUSCA || new RegExp(process.env.BUSCA).test(r.fb))) {
            malas++;
            linea.push(r.fb);
            resumen.feedbacks.push(`${slug}${k} ${idioma}: ${r.fb}`);
            if (/(^|[:.] )(ha|se ha) \p{L}+(ado|ido|ído)\b/iu.test(r.fb) || /: (read|mixed|swapped|changed|added|subtracted|multiplied|put|left|forgot|got|chose|matched)\b/.test(r.fb)) resumen.tercera.push(`${slug}${k} ${idioma}: ${r.fb}`);
            if (!capturada) {
              const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
              if (cap.result?.data) writeFileSync(`/tmp/rev289/capturas/${slug}-${k}-${idioma}-${ancho}.png`, Buffer.from(cap.result.data, 'base64'));
              capturada = true;
            }
          }
          await ev(`document.querySelector('#siguiente')?.click()`);
          await espera(1500);
        }
        if (errores.length) { linea.push('ERRORES: ' + errores.join(' | ')); resumen.errores.push(`${slug}${k} ${idioma}@${ancho}: ${errores.join(' | ')}`); }
        console.log(linea.join('\n   '));
      }
    }
  }
  console.log('\nRESUMEN ' + JSON.stringify({ ...resumen, feedbacks: resumen.feedbacks.length }, null, 1));
} finally {
  try { ws?.close(); } catch {}
  try { process.kill(-chrome.pid); } catch { try { chrome.kill('SIGKILL'); } catch {} }
  servidor.kill();
}
