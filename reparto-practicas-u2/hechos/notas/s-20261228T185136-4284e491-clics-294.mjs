// Tarea 294 (s-20261228T185136-4284e491): Chrome headless por CDP, 375 y 1280 px, es y en, perfil y puerto propios.
// Recarga cada ejercicio hasta dar con el caso arreglado y lo juega: semaforo ej. 3 (la trampa del 24, contestando
// «sí»), jerarquia-enteros ej. 2 (−b² al principio, eligiendo −b² en la potencia), razones ej. 2 (b) (la razón más
// sencilla, escribiendo los dos números sin simplificar) y razones ej. 3 (contestando «sí» hasta un término desviado).
// Mira desbordes, errores de consola y el texto del feedback; guarda capturas en /tmp/rev294/capturas/.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
const PUERTO = 9794, WEB = 8294;
mkdirSync('/tmp/rev294/capturas', { recursive: true });
const dir = mkdtempSync('/tmp/rev294/perfil-');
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

  const AYUDA = `const dormir = ms => new Promise(r => setTimeout(r, ms));
    const texto = el => (el?.innerText ?? '').replace(/\\s+/g, ' ').trim();
    const pulsar = i => document.querySelectorAll('#item button.eleccion')[i]?.click();`;
  // Cada caso: ¿es el ítem buscado? (expresión) y cómo jugarlo (cuerpo async que devuelve el feedback).
  const SOLO = process.argv[2];
  const CASOS = [
    { slug: 'semaforo', k: 3,
      es: `/(4 y entre 6|by 4 and by 6)/.test(texto(document.querySelector('#item')))`,
      juega: `pulsar(0); await dormir(500);` },
    { slug: 'jerarquia-enteros', k: 2,
      // −b² al principio: el texto de la línea empieza por «−» y la potencia (con <sup>) cuelga de ese menos (ruta …arg).
      es: `/^−\\d/.test(texto(document.querySelector('#item .jer-linea'))) && [...document.querySelectorAll('#item .ent-op')].some(m => /(^|\\.)arg$/.test(m.dataset.ruta) && m.querySelector('sup'))`,
      juega: `const pot = [...document.querySelectorAll('#item .ent-op')].find(m => /(^|\\.)arg$/.test(m.dataset.ruta) && m.querySelector('sup'));
        if (!pot) return '(sin potencia tocable)';
        pot.click(); await dormir(300);
        const pide = texto(document.querySelector('#item .instruccion:not([hidden])'));
        const botones = [...document.querySelectorAll('#item button.eleccion')];
        const negativo = botones.find(b => /^−/.test(b.innerText.trim()));
        negativo?.click(); await dormir(1600);
        for (let i = 0; i < 12 && !document.querySelector('.feedback'); i++) {
          const op = document.querySelector('#item .ent-op:not(.ent-op--quieto)'); op?.click(); await dormir(400);
          const b = document.querySelector('#item button.eleccion:not([disabled])'); b?.click(); await dormir(1900);
        }
        window.__pide = pide + ' → ' + (negativo?.innerText ?? '?');` },
    { slug: 'razones', k: 2,
      es: `!!document.querySelector('#item #comprobar')`,
      juega: `const nums = texto(document.querySelector('#item .instruccion, #item p')).match(/\\d+/g) ?? [];
        window.__pide = nums.join(' ');
        const campos = [...document.querySelectorAll('#item input')];
        const enunciado = texto(document.querySelector('#item'));
        const [a, b] = (enunciado.match(/\\d+/g) ?? []).map(Number);
        campos[0].value = String(a); campos[0].dispatchEvent(new Event('input', { bubbles: true }));
        campos[1].value = String(b); campos[1].dispatchEvent(new Event('input', { bubbles: true }));
        await dormir(100); document.querySelector('#item #comprobar').click(); await dormir(500);` },
    { slug: 'razones', k: 3,
      es: `true`,
      juega: `pulsar(0); await dormir(500);`,
      hasta: /Casi forman|nearly form/ },
  ];
  const resumen = { desbordes: [], errores: [], feedback: [] };
  for (const caso of CASOS.filter(c => !SOLO || c.slug === SOLO)) {
    for (const idioma of ['es', 'en']) {
      for (const ancho of [375, 1280]) {
        errores.length = 0;
        await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
        let hecho = null;
        for (let intento = 0; intento < 80 && !hecho; intento++) {
          await cdp('Page.navigate', { url: `http://127.0.0.1:${WEB}/practicas/${caso.slug}/?probar=1&ejercicio=${caso.k}&idioma=${idioma}&r=${intento}` });
          for (let i = 0; i < 40; i++) { await espera(120); if (await ev(`!!document.querySelector('#item') || [...document.querySelectorAll('button')].some(b => /Empezar|Start/.test(b.innerText))`)) break; }
          await ev(`[...document.querySelectorAll('button')].find(b => /^(Empezar|Start)/.test(b.innerText.trim()))?.click()`);
          for (let i = 0; i < 20 && !(await ev(`!!document.querySelector('#item')`)); i++) await espera(100);
          await espera(200);
          if (!(await ev(`(() => { ${AYUDA} return ${caso.es}; })()`))) continue;
          const enun = await ev(`document.querySelector('#item').innerText.replace(/\\s+/g, ' ').slice(0, 160)`);
          const r = await ev(`(async () => { ${AYUDA} ${caso.juega} return { fb: texto(document.querySelector('.feedback')), pide: window.__pide ?? '', desborda: document.documentElement.scrollWidth > window.innerWidth + 1 }; })()`);
          if (caso.hasta && !caso.hasta.test(r?.fb ?? '')) continue;
          hecho = { enun, ...r, intento };
        }
        const cap = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
        if (cap.result?.data) writeFileSync(`/tmp/rev294/capturas/${caso.slug}-${caso.k}-${idioma}-${ancho}.png`, Buffer.from(cap.result.data, 'base64'));
        console.log(`${caso.slug} ej${caso.k} ${idioma} @${ancho}: ${JSON.stringify(hecho)}`);
        if (!hecho) resumen.feedback.push(`${caso.slug}${caso.k} ${idioma}@${ancho}: NO SALIÓ EL CASO`);
        else resumen.feedback.push(`${caso.slug}${caso.k} ${idioma}@${ancho}: ${hecho.pide ? `[${hecho.pide}] ` : ''}${hecho.fb.slice(0, 200)}`);
        if (hecho?.desborda) resumen.desbordes.push(`${caso.slug}${caso.k} ${idioma}@${ancho}`);
        if (errores.length) resumen.errores.push(`${caso.slug}${caso.k} ${idioma}@${ancho}: ${errores.join(' | ')}`);
      }
    }
  }
  console.log('\nRESUMEN ' + JSON.stringify(resumen, null, 1));
} finally {
  try { ws?.close(); } catch {}
  try { process.kill(-chrome.pid); } catch { try { chrome.kill('SIGKILL'); } catch {} }
  servidor.kill();
}
