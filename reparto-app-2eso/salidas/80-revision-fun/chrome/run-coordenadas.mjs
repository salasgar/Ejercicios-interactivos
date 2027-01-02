import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, clickSel, clickXY, escribirEn, escribirYComprobar,
  elegirOpcion, guardarRegistro, dormir, puntoEnPantalla,
} from './driver.mjs';

const SLUG = '2e-coordenadas';
const MARCO1 = `window.__logica.figura1(window.__item, 'es').marco`;

async function tocarPunto(b, punto) {
  const p = await puntoEnPantalla(b, 'svg', MARCO1, punto);
  await clickXY(b, p.x, p.y);
  await dormy(b);
}
async function dormy(b) { await dormir(150); }

// --- ej1: puntos en los cuatro cuadrantes (variante 'tocar' o 'leer'; nunca x = y) ------------------------------
const ej1 = {
  fallo: async (b, it) => {
    const [x, y] = it.punto; // [y, x] es siempre distinto de [x, y] porque x != y
    if (it.variante === 'tocar') { await tocarPunto(b, [y, x]); await clickSel(b, '.comprobar'); }
    else await escribirYComprobar(b, '#campo', `(${y}, ${x})`);
  },
  acierto: async (b, it) => {
    const [x, y] = it.punto;
    if (it.variante === 'tocar') { await tocarPunto(b, [x, y]); await clickSel(b, '.comprobar'); }
    else await escribirYComprobar(b, '#campo', `(${x}, ${y})`);
  },
};

// --- ej2: ¿es función? (variante 'grafica': sí/no; 'tablas': 4 opciones) ----------------------------------------
const ej2 = {
  fallo: async b => {
    const variante = await b.ev('window.__item.variante');
    if (variante === 'grafica') {
      const i = await b.ev(`['si','no'].indexOf(window.__logica.correcta2(window.__item))`);
      await elegirOpcion(b, 1 - i);
    } else {
      const c = await b.ev('window.__item.correcta');
      await elegirOpcion(b, (c + 1) % 4);
    }
  },
  acierto: async b => {
    const variante = await b.ev('window.__item.variante');
    if (variante === 'grafica') {
      const i = await b.ev(`['si','no'].indexOf(window.__logica.correcta2(window.__item))`);
      await elegirOpcion(b, i);
    } else {
      const c = await b.ev('window.__item.correcta');
      await elegirOpcion(b, c);
    }
  },
};

// --- ej3: variables y unidades (variante 'variable': 2 opciones; 'unidad': 4 opciones) ---------------------------
const ej3 = {
  fallo: async b => {
    const variante = await b.ev('window.__item.variante');
    if (variante === 'variable') {
      const i = await b.ev(`window.__logica.opciones3(window.__item).findIndex(o => o.valor === window.__logica.correcta3(window.__item))`);
      await elegirOpcion(b, 1 - i);
    } else {
      const c = await b.ev('window.__item.correcta');
      await elegirOpcion(b, (c + 1) % 4);
    }
  },
  acierto: async b => {
    const variante = await b.ev('window.__item.variante');
    if (variante === 'variable') {
      const i = await b.ev(`window.__logica.opciones3(window.__item).findIndex(o => o.valor === window.__logica.correcta3(window.__item))`);
      await elegirOpcion(b, i);
    } else {
      const c = await b.ev('window.__item.correcta');
      await elegirOpcion(b, c);
    }
  },
};

// --- ej4: hueco de la tabla y = mx + n (campo de texto) -----------------------------------------------------------
const ej4 = {
  fallo: async b => {
    const v = await b.ev(`(() => { const es = window.__logica.errores4(window.__item); return String(es.length ? es[0].valor : window.__item.solucion + 1); })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async b => {
    const v = await b.ev('String(window.__item.solucion)');
    await escribirYComprobar(b, '#campo', v);
  },
};

const handlers = [ej1, ej2, ej3, ej4];

const PUERTO = Number(process.argv[2] ?? 9800);
const b = await abrir(PUERTO);
try {
  for (const ancho of [375, 1200]) {
    for (const idioma of ['es', 'en']) {
      await abrirPractica(b, SLUG, ancho, idioma);
      await cargarModulos(b, SLUG);
      for (let n = 0; n < handlers.length; n++) {
        console.log(SLUG, ancho, idioma, 'ej', n + 1);
        try {
          await correrEjercicio(b, { slug: SLUG, ejLabel: n + 1, ejIndex: n, ancho, idioma, handler: handlers[n] });
        } catch (e) {
          console.error('ERROR', SLUG, ancho, idioma, n + 1, e.message);
        }
      }
    }
  }
} finally {
  guardarRegistro(SLUG);
  b.cerrar();
}
