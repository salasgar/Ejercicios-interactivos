// Tarea 84 del reparto P2E: antes (HEAD) y después (árbol de trabajo) de publicar las prácticas de 2.º, en Chrome
// sin pantalla y con el firebase de prueba de la 06: portada sin código y con códigos, panel sin ?previa=2, y la
// vista previa de 2.º. Uso, desde la raíz: node reparto-app-2eso/salidas/84-publicar-catalogo-2eso/comprobar.mjs
// (solo vale antes de comitear el cambio, o cambiando HEAD por el commit anterior en BASE).
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = execSync('git rev-parse --show-toplevel', { cwd: AQUI }).toString().trim();
const TMP = '/tmp/p2e84';
const BASE = process.env.BASE ?? 'HEAD';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIOS = ['practicas/_comun/catalogo.js', 'practicas/profesor.js', 'practicas/profesor-vista.js'];
const NOMBRES = ['Alumno Uno Inventado', 'Alumna Dos Inventada', 'Alumno Tres Inventado', 'Alumna Cuatro Inventada', 'Alumno Cinco Inventado', 'Alumna Seis Inventada', 'Alumno Siete Sin Código'];
const UID = 'profe-de-prueba';

function preparar() {
  rmSync(TMP, { recursive: true, force: true });
  for (const lado of ['antes', 'despues']) {
    mkdirSync(join(TMP, lado), { recursive: true });
    execSync(`git archive ${BASE} | tar -x -C ${join(TMP, lado)}`, { cwd: RAIZ });
  }
  for (const f of MIOS) copyFileSync(join(RAIZ, f), join(TMP, 'despues', f));
  for (const lado of ['antes', 'despues']) copyFileSync(join(AQUI, '../06-panel-e-informe/firebase-de-prueba.js'), join(TMP, lado, 'src/firebase.js'));
}

const esperar = ms => new Promise(r => setTimeout(r, ms));

async function conectar(puerto) {
  for (let i = 0; i < 50; i++) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json();
      const pagina = lista.find(t => t.type === 'page');
      if (pagina) return pagina.webSocketDebuggerUrl;
    } catch { /* aún no */ }
    await esperar(200);
  }
  throw new Error('Chrome no responde');
}

function cliente(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pendientes = new Map();
  const abierto = new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pendientes.has(m.id)) { const { ok, mal } = pendientes.get(m.id); pendientes.delete(m.id); m.error ? mal(new Error(m.error.message)) : ok(m.result); }
  };
  const enviar = async (method, params = {}) => { await abierto; return new Promise((ok, mal) => { const n = ++id; pendientes.set(n, { ok, mal }); ws.send(JSON.stringify({ id: n, method, params })); }); };
  const evaluar = async expr => {
    const r = await enviar('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description ?? ''}`);
    return r.result.value;
  };
  return { enviar, evaluar, cerrar: () => ws.close() };
}

/** Quita lo que cambia entre dos cargas (el puerto de cada copia, las horas). */
const normalizar = t => t.replace(/127\.0\.0\.1:876[12]/g, 'SERVIDOR').replace(/\d{1,2}:\d{2}:\d{2}/g, 'HH:MM:SS').replace(/\d{1,2}\/\d{1,2},? \d{1,2}:\d{2}/g, 'D/M HH:MM');

async function abrir(c, url, ancho) {
  await c.enviar('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
  await c.enviar('Page.navigate', { url });
  await esperar(800);
  await c.evaluar(`localStorage.setItem('practicas.profesor.${UID}.lista', ${JSON.stringify(NOMBRES.join('\n'))}); true`);
  await c.enviar('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    await esperar(250);
    if (await c.evaluar(`(document.getElementById('estado-nube')?.textContent ?? '').startsWith('Cargados')`)) break;
  }
  await esperar(300);
}

/** Todo lo que se ve: el panel entero y cada vista de «Ver:», «Hoy», el editor, «Asignar tareas» y los fallos. */
async function foto(c) {
  const salida = {};
  salida.panel = normalizar(await c.evaluar(`document.getElementById('panel').innerText`));
  salida.secciones = await c.evaluar(`[...document.querySelectorAll('section.tarjeta')].filter(s => s.offsetParent).map(s => s.querySelector('h2')?.textContent ?? '(sin título)')`);
  const opciones = await c.evaluar(`[...document.getElementById('vista').options].map(o => o.value)`);
  for (const v of opciones) {
    salida[`ver:${v}`] = normalizar(await c.evaluar(`(() => { const s = document.getElementById('vista'); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event('change')); return document.getElementById('tabla-resultados').innerText; })()`));
  }
  await c.evaluar(`document.getElementById('fallos-desde').value = '2026-09-01'; document.getElementById('fallos-cargar').click(); true`);
  await esperar(600);
  salida.fallos = normalizar(await c.evaluar(`document.getElementById('tabla-fallos').innerText + '\\n' + document.getElementById('fallos-tarea').innerText`));
  salida.hoy = normalizar(await c.evaluar(`document.getElementById('panel-hoy').innerText`));
  salida.editor = normalizar(await c.evaluar(`document.getElementById('editor-tareas').innerText`));
  salida.asignar = normalizar(await c.evaluar(`document.getElementById('tabla-asignar').innerText`));
  salida.anchoDesborda = await c.evaluar(`document.documentElement.scrollWidth > window.innerWidth + 1 && [...document.querySelectorAll('#panel > *')].some(e => e.getBoundingClientRect().right > window.innerWidth + 1)`);
  return salida;
}

const diferencias = (a, b) => Object.keys({ ...a, ...b }).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));

async function main() {
  preparar();
  const servidores = ['antes', 'despues'].map((lado, i) => spawn('python3', ['-m', 'http.server', String(8761 + i), '--bind', '127.0.0.1'], { cwd: join(TMP, lado), stdio: 'ignore' }));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9484', `--user-data-dir=${join(TMP, 'perfil')}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
  const informe = [];
  let fallos = 0;
  const comprobar = (bien, texto) => { informe.push(`${bien ? 'OK ' : 'MAL'} ${texto}`); if (!bien) fallos++; };
  let c;
  try {
    await esperar(1500);
    c = cliente(await conectar(9484));
    await c.enviar('Page.enable');
    await c.enviar('Runtime.enable');

    // 1. Sin ?previa=2: igual que antes, a 375 y a 1280 px.
    for (const ancho of [375, 1280]) {
      await abrir(c, 'http://127.0.0.1:8761/practicas/profesor.html', ancho);
      const antes = await foto(c);
      await abrir(c, 'http://127.0.0.1:8762/practicas/profesor.html', ancho);
      const despues = await foto(c);
      const d = diferencias(antes, despues);
      comprobar(d.length === 0, `sin ?previa=2, ${ancho} px: igual que antes (${Object.keys(antes).length} trozos comparados${d.length ? `; distintos: ${d.join(', ')}` : ''})`);
      comprobar(antes.panel.includes('Alumna Cuatro Inventada') && despues.panel.includes('Alumna Cuatro Inventada'), `${ancho} px: el n.º 4 (curso: 2 escrito antes de tiempo) sigue en el panel`);
      comprobar(despues['ver:tareas'].includes('Alumna Cuatro Inventada') && despues['ver:tareas'].includes('Alumno Cinco Inventado'), `${ancho} px: y en «Tareas de la semana», con el 5 (pendiente)`);
      comprobar(!despues.panel.includes('2.º en preparación') && !despues.panel.includes('Pendiente de 1.º'), `${ancho} px: ni aviso de vista previa ni columnas de curso`);
      if (ancho === 1280) writeFileSync(join(TMP, 'sin-previa-despues.json'), JSON.stringify(despues, null, 2));
      for (const k of d) writeFileSync(join(TMP, `dif-${ancho}-${k.replace(/[^a-z0-9-]/gi, '_')}.txt`), `ANTES\n${antes[k]}\n\nDESPUÉS\n${despues[k]}`);
    }

    // 2. La portada: sin código y con un código (de 1.º, y marcado como 2.º con 2.º apagado), igual que antes.
    const portada = async (puerto, consulta, ancho) => {
      await c.enviar('Emulation.setDeviceMetricsOverride', { width: ancho, height: 900, deviceScaleFactor: 1, mobile: ancho < 500 });
      await c.enviar('Page.navigate', { url: `http://127.0.0.1:${puerto}/practicas/${consulta}` });
      await esperar(600);
      await c.evaluar('localStorage.clear(); sessionStorage.clear(); true');
      await c.enviar('Page.navigate', { url: `http://127.0.0.1:${puerto}/practicas/${consulta}` });
      await esperar(1800);
      return c.evaluar(`({ texto: document.body.innerText, enlaces: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')), ancho: document.documentElement.scrollWidth <= window.innerWidth + 1 })`);
    };
    for (const ancho of [375, 1280]) {
      for (const consulta of ['', '?c=K7QMP3XA', '?c=M5PQ7RFG']) {
        const antes = await portada(8761, consulta, ancho);
        const despues = await portada(8762, consulta, ancho);
        const t = x => normalizar(x.texto);
        comprobar(t(antes) === t(despues) && JSON.stringify(antes.enlaces) === JSON.stringify(despues.enlaces) && !despues.enlaces.some(h => h.includes('2e-')), `portada «${consulta || 'sin código'}», ${ancho} px: igual que antes (${despues.enlaces.length} enlaces, ninguno de 2.º)`);
      }
      const dos = await portada(8762, '?curso=2', ancho);
      await c.evaluar(`document.querySelectorAll('details').forEach(d => { d.open = true; }); true`);
      await esperar(500);
      const v = await c.evaluar(`({ texto: document.body.innerText, slugs: [...new Set([...document.querySelectorAll('a[href]')].map(a => (a.getAttribute('href').match(/(?:^|\\/)(2e-[a-z0-9-]+)\\//) ?? [])[1]).filter(Boolean))] })`);
      const titulos = ['Enteros, potencias y raíces', 'Fracciones y decimales', 'Proporcionalidad y porcentajes', 'Álgebra y ecuaciones', 'Sistemas de ecuaciones', 'Funciones', 'Geometría plana', 'Cuerpos geométricos', 'Estadística'];
      const faltan = titulos.filter(x => !v.texto.toLowerCase().includes(x.toLowerCase()));
      comprobar(v.slugs.length === 71 && !faltan.length, `?curso=2, ${ancho} px: ${v.slugs.length} prácticas de 2.º enlazadas, ${9 - faltan.length} de 9 unidades`);
      comprobar(dos.ancho, `?curso=2, ${ancho} px: sin desbordamiento horizontal`);
      const shot = await c.enviar('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(TMP, `curso2-${ancho}.png`), Buffer.from(shot.data, 'base64'));
    }

    // 3. Panel con ?previa=2, vista 2.º: las 71 en el selector; vista 1.º, ninguna.
    await abrir(c, 'http://127.0.0.1:8762/practicas/profesor.html?previa=2', 1280);
    for (const [id, cuantas] of [['1', 0], ['2', 71]]) {
      const n = await c.evaluar(`(async () => { const s = document.getElementById('vista-curso'); s.value = '${id}'; s.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 300)); const { CATALOGO } = await import('./_comun/catalogo.js'); const ids = new Set(CATALOGO.filter(p => p.slug.startsWith('2e-')).map(p => String(p.id))); return [...document.getElementById('vista').options].filter(o => ids.has(o.value)).length; })()`);
      comprobar(n === cuantas, `?previa=2, vista ${id}: ${n} prácticas de 2.º en «Ver:»`);
    }
  } finally {
    c?.cerrar();
    chrome.kill('SIGKILL');
    for (const s of servidores) s.kill();
    try { execSync(`pkill -f "user-data-dir=${join(TMP, 'perfil')}"`); } catch { /* ninguno */ }
  }
  console.log(informe.join('\n'));
  console.log(fallos ? `\n${fallos} MAL` : '\nTodo bien.');
  process.exitCode = fallos ? 1 : 0;
}

main().catch(e => { console.error(e); process.exitCode = 2; });
