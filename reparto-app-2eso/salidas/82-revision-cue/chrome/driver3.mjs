// Driver CDP para la prueba en el navegador de las 6 prácticas de sistemas (tarea 79, P2E).
// node driver.mjs <slug> <anchos:375,1200> <idiomas:es,en> <puerto>
import { abrir } from './cdp.mjs';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8794';
const CAP = '/tmp/p2e82/capturas3';
fs.mkdirSync(CAP, { recursive: true });

const registro = [];
function anota(fila) { registro.push(fila); }

function guardarRegistro(slug) {
  const cab = ['practica', 'ejercicio', 'ancho', 'idioma', 'paso', 'esperado', 'visto', 'erroresJS', 'desborda', 'pequenos', 'notas'];
  const lineas = [cab.join('\t'), ...registro.map(r => cab.map(c => String(r[c] ?? '').replace(/\t|\n/g, ' ')).join('\t'))];
  fs.writeFileSync(`/tmp/p2e82/registro3-${slug}.tsv`, lineas.join('\n') + '\n');
}

const dormir = ms => new Promise(r => setTimeout(r, ms));

async function comprobarDesborde(b) {
  return b.ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
}

async function consolaNueva(b, antes) {
  const nuevas = b.consola.slice(antes);
  return nuevas;
}

/** Centro del rect del elemento que cumple `sel` (o null). Lo centra en la ventana antes: las coordenadas
 * del clic son relativas al viewport, y un botón fuera de él (menú largo a 375 px) no recibiría el toque. */
async function rectDe(b, sel) {
  return b.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height }; })()`);
}

async function clickSel(b, sel) {
  const r = await rectDe(b, sel);
  if (!r) throw new Error(`no existe ${sel}`);
  await dormir(120);
  await clickXY(b, r.x, r.y);
  return r;
}

async function clickXY(b, x, y) {
  await b.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await b.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

/** Pulsa y suelta en el mismo punto de un <svg> (como un toque): pointerdown/up sintéticos vía ratón real. */
async function tocarSvg(b, x, y) {
  await clickXY(b, x, y);
}

async function escribirEn(b, sel, texto) {
  const r = await rectDe(b, sel);
  if (!r) throw new Error(`no existe ${sel}`);
  await clickXY(b, r.x, r.y);
  await b.cmd('Input.insertText', { text: texto });
}

/** Escribe valores[i] en el casilla i-ésimo localizado por posición en el DOM (selector `sel`, por defecto `.campo-casilla`). */
async function escribirCasillas(b, valores, sel = '.campo-casilla') {
  for (let i = 0; i < valores.length; i++) {
    if (valores[i] == null) continue;
    const r = await b.ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; })()`);
    if (!r) throw new Error(`no existe ${sel}[${i}]`);
    await dormir(80);
    await clickXY(b, r.x, r.y);
    await b.cmd('Input.insertText', { text: String(valores[i]) });
    await dormir(80);
  }
}

/** Tamaños de los elementos tocables (botones, inputs, `.eleccion`) menores de 44 px, con su selector y medidas. */
async function objetivosPequenos(b) {
  return b.ev(`(() => {
    const sels = ['button', 'input', '.eleccion', '.campo-casilla'];
    const vistos = new Set();
    const malos = [];
    for (const sel of sels) {
      document.querySelectorAll(sel).forEach(e => {
        if (vistos.has(e)) return;
        vistos.add(e);
        const r = e.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.width < 44 || r.height < 44) malos.push({ sel: e.tagName + (e.className ? '.' + String(e.className).split(' ').join('.') : ''), w: Math.round(r.width), h: Math.round(r.height) });
      });
    }
    return malos;
  })()`);
}

/** El punto [x,y] de datos al píxel de cliente, dado el <svg> ya en el DOM y el `marco` (mismo item y figura). */
async function puntoEnPantalla(b, svgSel, marcoExpr, punto) {
  const expr = `(() => {
    const svg = document.querySelector(${JSON.stringify(svgSel)});
    const r = svg.getBoundingClientRect();
    const marco = ${marcoExpr};
    const [vx, vy, vw, vh] = marco.viewBox;
    const k = Math.min(r.width / vw, r.height / vh);
    const [qx, qy] = window.__graficas.aSvg(marco, ${JSON.stringify(punto)});
    return { x: r.left + (r.width - vw * k) / 2 + k * (qx - vx), y: r.top + (r.height - vh * k) / 2 + k * (qy - vy) };
  })()`;
  return b.ev(expr);
}

async function esperarMenu(b) {
  for (let i = 0; i < 30; i++) {
    const n = await b.ev(`document.querySelectorAll('[data-ejercicio]').length`);
    if (n > 0) return;
    await dormir(200);
  }
  throw new Error('no aparece el menú');
}

async function abrirPractica(b, slug, ancho, idioma) {
  await b.ancho(ancho);
  await dormir(150);
  for (let intento = 0; intento < 3; intento++) {
    await b.ir(`${BASE}/practicas/${slug}/?idioma=${idioma}&probar=1`);
    try { await esperarMenu(b); return; } catch { /* reintenta */ }
  }
  throw new Error(`no aparece el menú de ${slug} (${ancho}, ${idioma})`);
}

async function abrirEjercicioN(b, n) {
  await clickSel(b, `[data-ejercicio="${n}"]`);
  await dormir(300);
  // introducción, si la hay
  const hayIntro = await b.ev(`!!document.querySelector('#empezar')`);
  return hayIntro;
}

async function foto(b, ruta) {
  await b.foto(ruta);
}

async function esperarItem(b) {
  for (let i = 0; i < 30; i++) {
    const hay = await b.ev(`window.__item !== undefined && window.__item !== null && !!document.querySelector('#item')`);
    if (hay) return;
    await dormir(150);
  }
}

async function cargarModulos(b, slug) {
  await b.ev(`(async () => {
    window.__logica = await import('/practicas/${slug}/logica.js');
    window.__graficas = await import('/practicas/_comun/graficas.js');
  })()`);
}

/**
 * Ejecuta el recorrido completo de un ejercicio ya abierto (intro si la hay, enunciado, fallo,
 * acierto, no-lo-sé) y vuelve al menú. `handler` = { fallo(b, it), acierto(b, it) } hace la
 * interacción (escribir, elegir, tocar) SIN pulsar «Comprobar» si el montaje no lo necesita
 * (las de elección no tienen botón comprobar: el propio `alElegir` resuelve).
 */
async function correrEjercicio(b, { slug, ejLabel, ejIndex, ancho, idioma, handler, tieneComprobar = true, tieneAyuda = true }) {
  const base = { practica: slug, ejercicio: ejLabel, ancho, idioma };
  const antesErr = b.consola.length;
  const hayIntro = await abrirEjercicioN(b, ejIndex);
  if (hayIntro) {
    await foto(b, `${CAP}/${slug}-ej${ejLabel}-${ancho}-${idioma}-intro.png`);
    await clickSel(b, '#empezar');
    await dormir(350);
  }
  await esperarItem(b);
  await dormir(150);
  await foto(b, `${CAP}/${slug}-ej${ejLabel}-${ancho}-${idioma}-enunciado.png`);
  let desborda = await comprobarDesborde(b);
  const pequenos = await objetivosPequenos(b);
  anota({ ...base, paso: 'enunciado', esperado: '', visto: '', erroresJS: consolaResumen(b, antesErr), desborda, pequenos: pequenos.length ? JSON.stringify(pequenos) : '' });

  // --- fallo ---
  let it = await b.ev('window.__item');
  const antesErr2 = b.consola.length;
  await handler.fallo(b, it);
  await dormir(500);
  await foto(b, `${CAP}/${slug}-ej${ejLabel}-${ancho}-${idioma}-fallo.png`);
  desborda = await comprobarDesborde(b);
  const vistoFallo = await b.ev(`document.querySelector('.feedback--mal') ? 'fallo' : document.querySelector('.feedback--bien') ? 'acierto' : 'sin-feedback'`);
  anota({ ...base, paso: 'fallo', esperado: 'fallo', visto: vistoFallo, erroresJS: consolaResumen(b, antesErr2), desborda, notas: vistoFallo !== 'fallo' ? `item=${JSON.stringify(it)}` : '' });
  // siguiente (el fallo siempre lleva botón)
  if (await b.ev(`!!document.querySelector('#siguiente')`)) await clickSel(b, '#siguiente');
  await dormir(600);
  await esperarItem(b);
  await dormir(150);

  // --- acierto ---
  it = await b.ev('window.__item');
  const antesErr3 = b.consola.length;
  await handler.acierto(b, it);
  await dormir(500);
  await foto(b, `${CAP}/${slug}-ej${ejLabel}-${ancho}-${idioma}-acierto.png`);
  desborda = await comprobarDesborde(b);
  const vistoAcierto = await b.ev(`document.querySelector('.feedback--bien') ? 'acierto' : document.querySelector('.feedback--mal') ? 'fallo' : 'sin-feedback'`);
  anota({ ...base, paso: 'acierto', esperado: 'acierto', visto: vistoAcierto, erroresJS: consolaResumen(b, antesErr3), desborda, notas: vistoAcierto !== 'acierto' ? `item=${JSON.stringify(it)}` : '' });
  // puede haber botón «Siguiente» (elección) o autoavance (texto/plano)
  if (await b.ev(`!!document.querySelector('#siguiente')`)) await clickSel(b, '#siguiente');
  else await dormir(3000);
  await esperarItem(b);
  await dormir(150);

  // --- no lo sé ---
  if (tieneAyuda) {
    const antesErr4 = b.consola.length;
    const hayBoton = await b.ev(`!!document.querySelector('#no-lo-se')`);
    if (hayBoton) {
      await clickSel(b, '#no-lo-se');
      await dormir(400);
      await foto(b, `${CAP}/${slug}-ej${ejLabel}-${ancho}-${idioma}-no-se.png`);
      desborda = await comprobarDesborde(b);
      anota({ ...base, paso: 'no-se', esperado: 'explicacion', visto: await b.ev(`document.querySelector('.feedback--ayuda') ? 'explicacion' : 'sin-explicacion'`), erroresJS: consolaResumen(b, antesErr4), desborda });
      if (await b.ev(`!!document.querySelector('#siguiente')`)) await clickSel(b, '#siguiente');
      await dormir(400);
    } else {
      anota({ ...base, paso: 'no-se', esperado: 'explicacion', visto: 'sin-boton', notas: 'no aparece #no-lo-se' });
    }
  }
  // volver al menú
  await dormir(200);
  if (await b.ev(`!!document.querySelector('#salir')`)) await clickSel(b, '#salir');
  await esperarMenu(b);
}

async function escribirYComprobar(b, sel, texto) {
  await escribirEn(b, sel, texto);
  await dormir(200);
  await clickSel(b, '.comprobar');
}

/** El texto (vía `.toString()`, que en Polinomio/Fraccion es su `aTexto()`) de una expresión evaluada en la página. */
async function textoDe(b, expr) {
  return b.ev(`String(${expr})`);
}

async function escribirCasillasYComprobar(b, valores, sel = '.campo-casilla') {
  await escribirCasillas(b, valores, sel);
  await dormir(200);
  await clickSel(b, '.comprobar');
}

async function elegirOpcion(b, i) {
  await clickSel(b, `.eleccion[data-i="${i}"]`);
}

function consolaResumen(b, desde) {
  const nuevas = b.consola.slice(desde);
  return nuevas.join(' | ');
}

export {
  abrir, dormir, comprobarDesborde, consolaNueva, rectDe, clickSel, clickXY, tocarSvg, escribirEn, puntoEnPantalla,
  esperarMenu, abrirPractica, abrirEjercicioN, foto, esperarItem, cargarModulos, anota, guardarRegistro, registro, CAP,
  correrEjercicio, escribirYComprobar, elegirOpcion, escribirCasillas, objetivosPequenos, textoDe, escribirCasillasYComprobar,
};
