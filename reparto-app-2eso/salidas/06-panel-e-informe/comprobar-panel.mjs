// Comprobación en Chrome sin pantalla del panel (tarea 06 del reparto P2E): antes (HEAD) y después (el árbol
// de trabajo), con `firebase-de-prueba.js` en lugar de src/firebase.js, sin cuenta ni red. Compara el texto
// del panel entero, de cada vista de «Ver:», de «Hoy», del editor, de «Asignar tareas» y de los fallos, a 375
// y a 1280 px; después prueba ?previa=2 (selector, vistas, curso al generar, cambio de curso y «permiso
// denegado»). Uso, desde la raíz del repositorio:
//   node reparto-app-2eso/salidas/06-panel-e-informe/comprobar-panel.mjs
// Chrome va con perfil propio en /tmp y se mata en `finally` (memoria «Chrome headless huérfano»).

import { execSync, spawn } from 'node:child_process';
import { mkdirSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = execSync('git rev-parse --show-toplevel', { cwd: AQUI }).toString().trim();
const TMP = '/tmp/p2e06-panel';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIOS = ['src/firebase.js', 'practicas/profesor.html', 'practicas/profesor.js', 'practicas/profesor-tareas.js', 'practicas/profesor-hoy.js', 'practicas/profesor-vista.js', 'herramientas/informe-actividad.mjs'];
const NOMBRES = ['Alumno Uno Inventado', 'Alumna Dos Inventada', 'Alumno Tres Inventado', 'Alumna Cuatro Inventada', 'Alumno Cinco Inventado', 'Alumna Seis Inventada', 'Alumno Siete Sin Código'];
const UID = 'profe-de-prueba';

function preparar() {
  rmSync(TMP, { recursive: true, force: true });
  for (const lado of ['antes', 'despues']) {
    mkdirSync(join(TMP, lado), { recursive: true });
    execSync(`git archive HEAD | tar -x -C ${join(TMP, lado)}`, { cwd: RAIZ });
  }
  for (const f of MIOS) copyFileSync(join(RAIZ, f), join(TMP, 'despues', f));
  for (const lado of ['antes', 'despues']) copyFileSync(join(AQUI, 'firebase-de-prueba.js'), join(TMP, lado, 'src/firebase.js'));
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
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9461', `--user-data-dir=${join(TMP, 'perfil')}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
  const informe = [];
  let fallos = 0;
  const comprobar = (bien, texto) => { informe.push(`${bien ? 'OK ' : 'MAL'} ${texto}`); if (!bien) fallos++; };
  let c;
  try {
    await esperar(1500);
    c = cliente(await conectar(9461));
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

    // 2. Con ?previa=2.
    await abrir(c, 'http://127.0.0.1:8762/practicas/profesor.html?previa=2', 1280);
    const previa = await c.evaluar(`({ aviso: document.getElementById('aviso-previa').offsetParent !== null && document.getElementById('aviso-previa').innerText, opciones: [...document.getElementById('vista-curso').options].map(o => o.text), cabecera: [...document.querySelectorAll('#tabla-espacio th')].map(t => t.textContent) })`);
    comprobar(/2\.º en preparación: los alumnos no lo ven/.test(previa.aviso || ''), `?previa=2: aviso «${(previa.aviso || '').split('.')[0]}…»`);
    comprobar(JSON.stringify(previa.opciones) === JSON.stringify(['1.º ESO', '2.º ESO', 'Pendientes de 1.º']), `?previa=2: selector con ${previa.opciones.join(' · ')}`);
    comprobar(previa.cabecera.includes('Curso') && previa.cabecera.includes('Pendiente de 1.º'), `?previa=2: «Mis alumnos» con columnas ${previa.cabecera.join(' | ')}`);
    const enVista = async id => {
      await c.evaluar(`(() => { const s = document.getElementById('vista-curso'); s.value = '${id}'; s.dispatchEvent(new Event('change')); const v = document.getElementById('vista'); v.value = 'tareas'; v.dispatchEvent(new Event('change')); return true; })()`);
      await esperar(200);
      return c.evaluar(`({ tabla: document.getElementById('tabla-resultados').innerText, cabeceras: [...document.querySelectorAll('#tabla-resultados thead th')].map(t => t.innerText.split('\\n')[0]), hoy: document.getElementById('panel-hoy').innerText, editor: [...document.querySelectorAll('#editor-tareas h3')].map(h => h.textContent), asignar: document.getElementById('tabla-asignar').innerText, tareas: document.getElementById('tabla-tareas-espacio').innerText, plantilla: document.getElementById('editor-plantilla').disabled, mis: document.getElementById('tabla-espacio').innerText })`);
    };
    const quien = t => NOMBRES.filter(n => t.includes(n)).map(n => NOMBRES.indexOf(n) + 1);
    const v1 = await enVista('1');
    comprobar(JSON.stringify(quien(v1.tabla)) === '[1,2,3,6,7]', `vista 1.º: filas ${quien(v1.tabla).join(', ')} (sin el 4 ni el 5)`);
    comprobar(v1.cabeceras.includes('Semana 1') && !v1.cabeceras.includes('Repaso para 2.º') && !v1.cabeceras.includes('Pendientes: bloque 1'), `vista 1.º: columnas ${v1.cabeceras.slice(3).join(' | ')}`);
    comprobar(v1.editor.length === 8 && !v1.plantilla, `vista 1.º: editor con las 8 unidades de 1.º y la plantilla`);
    const v2 = await enVista('2');
    comprobar(JSON.stringify(quien(v2.tabla)) === '[4,5]', `vista 2.º: filas ${quien(v2.tabla).join(', ')}`);
    comprobar(v2.tabla.includes('(pendiente de 1.º)'), 'vista 2.º: «(pendiente de 1.º)» junto al 5');
    comprobar(JSON.stringify(v2.cabeceras.slice(3, -2)) === '["Repaso para 2.º"]', `vista 2.º: columnas ${v2.cabeceras.slice(3).join(' | ')}`);
    comprobar(v2.editor.length === 9 && v2.editor[0].startsWith('2.º · Unidad 1') && v2.plantilla, `vista 2.º: editor con las 9 unidades de 2.º (${v2.editor[0]}) y la plantilla desactivada`);
    comprobar(v2.hoy.includes('Repaso para 2.º') && /de 2 \(/.test(v2.hoy), `vista 2.º: «Hoy» con su tarea y sus 2 alumnos (${(v2.hoy.match(/Han entrado[^\n]*/) ?? [''])[0]})`);
    comprobar(quien(v2.mis).length === 7, 'vista 2.º: «Mis alumnos» sigue con todos');
    comprobar(v2.tareas.includes('Repaso para 2.º') && !v2.tareas.includes('Semana 1'), 'vista 2.º: la tabla de tareas con enlace, solo la de 2.º');
    const p1 = await enVista('p1');
    comprobar(JSON.stringify(quien(p1.tabla)) === '[5]', `vista pendientes: filas ${quien(p1.tabla).join(', ')}`);
    comprobar(JSON.stringify(p1.cabeceras.slice(3, -2)) === '["Pendientes: bloque 1"]', `vista pendientes: columnas ${p1.cabeceras.slice(3).join(' | ')}`);
    comprobar(p1.editor.length === 1 && p1.editor[0] === 'Matemáticas de 1.º pendientes', `vista pendientes: editor con ${p1.editor.join(', ')}`);
    comprobar(!p1.asignar.includes('Refuerzo'), 'vista pendientes: «Asignar tareas» sin la asignada de 1.º');

    // El editor en pendientes: nueva tarea, sin ejercicios propios; se añaden de 1.º.
    await c.evaluar(`document.querySelector('[data-nueva="20"]').click(); true`);
    await esperar(800);
    const nueva = await c.evaluar(`({ h3: document.querySelector('#editor-tareas h3')?.textContent, filas: document.querySelectorAll('#editor-tareas tbody tr').length, otro: document.querySelector('label:has(#f-otro)')?.innerText.split('\\n')[0], dos: [...(document.getElementById('f-otro')?.options ?? [])].filter(o => o.text.includes('2.º')).length, boton: document.getElementById('f-otro-anadir')?.textContent })`);
    comprobar(nueva.filas === 0 && /Añadir un ejercicio de 1\.º/.test(nueva.otro ?? '') && nueva.dos === 0 && nueva.boton === 'Añadir (★ obligatorio)', `editor pendientes: «${nueva.h3}», ${nueva.filas} filas propias, «${nueva.otro}», botón «${nueva.boton}»`);
    await c.evaluar(`(() => { const s = document.getElementById('f-otro'); s.value = s.options[1].value; document.getElementById('f-otro-anadir').click(); return true; })()`);
    await esperar(800);
    const tras = await c.evaluar(`({ filas: document.querySelectorAll('#editor-tareas tbody tr').length, tipo: document.querySelector('#editor-tareas tbody select')?.value })`);
    comprobar(tras.filas === 1 && tras.tipo === 'estrella', `editor pendientes: tras añadir, ${tras.filas} fila como ${tras.tipo}`);
    await c.evaluar(`document.getElementById('f-cancelar').click(); true`);

    // Curso en «Mis alumnos»: con las reglas sin publicar, frase clara; con permiso, se guarda.
    await c.evaluar(`localStorage.setItem('prueba.permiso', 'no'); (() => { const s = document.querySelector('[data-curso="K7QMP3XA"]'); s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await esperar(400);
    const denegado = await c.evaluar(`document.getElementById('estado-curso').textContent`);
    comprobar(/faltan por publicar las reglas de Firestore/.test(denegado), `curso sin reglas publicadas: «${denegado.slice(0, 90)}…»`);
    await c.evaluar(`localStorage.removeItem('prueba.permiso'); (() => { const s = document.querySelector('[data-curso="K7QMP3XA"]'); s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await esperar(400);
    const guardado = await c.evaluar(`({ estado: document.getElementById('estado-curso').textContent, escrituras: JSON.stringify(globalThis.__escrituras ?? []), pendiente: Boolean(document.querySelector('[data-pendiente="K7QMP3XA"]')) })`);
    comprobar(/Guardado el curso de un alumno/.test(guardado.estado) && guardado.escrituras.includes('"cambiarMarcaCurso","K7QMP3XA",2,[]') && guardado.pendiente, `curso con permiso: «${guardado.estado}» y casilla de pendiente en su fila`);
    await c.evaluar(`(() => { document.getElementById('curso-bloque').value = '2'; document.getElementById('curso-desde').value = '1'; document.getElementById('curso-hasta').value = '3'; document.getElementById('curso-bloque-poner').click(); return true; })()`);
    await esperar(500);
    const bloque = await c.evaluar(`document.getElementById('estado-curso').textContent`);
    comprobar(/Guardado el curso de 2 alumnos/.test(bloque), `cambio en bloque del 1 al 3 (el 1 ya estaba): «${bloque}»`);
    // Curso al generar: el 7 no tiene código.
    await c.evaluar(`document.getElementById('curso-nuevos').value = '2'; document.getElementById('generar-codigos').click(); true`);
    await esperar(600);
    const generado = await c.evaluar(`({ estado: document.getElementById('estado-codigos').textContent, escrituras: JSON.stringify(globalThis.__escrituras) })`);
    comprobar(/Un código nuevo/.test(generado.estado) && generado.escrituras.includes('"curso":2'), `generar con curso 2.º: «${generado.estado.split('.')[0]}» y crearCodigos con { curso: 2 }`);
    await c.enviar('Emulation.setDeviceMetricsOverride', { width: 375, height: 900, deviceScaleFactor: 1, mobile: true });
    await esperar(300);
    const desborda = await c.evaluar(`['seccion-vista', 'caja-curso', 'tabla-espacio'].filter(id => { const e = document.getElementById(id); return e.getBoundingClientRect().right > window.innerWidth + 1 || (id !== 'tabla-espacio' && e.scrollWidth > e.clientWidth + 1); })`);
    comprobar(!desborda.length, `?previa=2 a 375 px: el selector y la caja de curso no desbordan${desborda.length ? ` (desbordan: ${desborda.join(', ')})` : ''}`);
    const shot = await c.enviar('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(join(TMP, 'previa-375.png'), Buffer.from(shot.data, 'base64'));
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
