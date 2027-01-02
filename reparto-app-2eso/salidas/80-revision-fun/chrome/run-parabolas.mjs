import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, clickSel, clickXY, escribirYComprobar, elegirOpcion,
  guardarRegistro, dormir, puntoEnPantalla,
} from './driver.mjs';

const SLUG = '2e-parabolas';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;

// --- ej1: valor de y, elegir gráfica, o dibujar 3 puntos ----------------------------------------------------
const ej1 = {
  fallo: async (b, it) => {
    if (it.modo === 'grafica') { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, (c + 1) % 4); return; }
    if (it.modo === 'dibujar') {
      const puntos = await b.ev(`(() => {
        const espejo = { a: -window.__item.a, b: -window.__item.b, c: -window.__item.c };
        return window.__logica.puntosRed(espejo).slice(0, 3);
      })()`);
      for (const p of puntos) { const px = await puntoEnPantalla(b, 'svg', MARCO, p); await clickXY(b, px.x, px.y); await dormir(200); }
      await clickSel(b, '.comprobar');
      return;
    }
    const v = await b.ev(`(() => {
      const es = window.__logica.errores1Valor(window.__item);
      if (es.length) return String(es[0].valor);
      return String(window.__item.resp + 1);
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async (b, it) => {
    if (it.modo === 'grafica') { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, c); return; }
    if (it.modo === 'dibujar') {
      const puntos = await b.ev(`window.__logica.puntosRed(window.__item).slice(0, 3)`);
      for (const p of puntos) { const px = await puntoEnPantalla(b, 'svg', MARCO, p); await clickXY(b, px.x, px.y); await dormir(200); }
      await clickSel(b, '.comprobar');
      return;
    }
    const v = await b.ev('String(window.__item.resp)');
    await escribirYComprobar(b, '#campo', v);
  },
};

// --- ej2: vértice (campo), eje (campo), o máximo/mínimo (botones) ----------------------------------------------
const OPCIONES_EXTREMO = ['maximo', 'minimo'];
const ej2 = {
  fallo: async (b, it) => {
    if (it.modo.startsWith('extremo')) { const r = await b.ev('window.__item.resp'); await elegirOpcion(b, 1 - OPCIONES_EXTREMO.indexOf(r)); return; }
    if (it.modo.startsWith('vertice')) {
      const p = await b.ev(`(() => {
        const es = window.__logica.errores2Vertice(window.__item);
        if (es.length) return es[0].valor;
        return [window.__item.h + 1, window.__item.k];
      })()`);
      await escribirYComprobar(b, '#campo', `(${p[0]}, ${p[1]})`);
      return;
    }
    const v = await b.ev(`(() => {
      const es = window.__logica.errores2Eje(window.__item);
      if (es.length) return String(es[0].valor);
      return String(window.__item.h + 1);
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async (b, it) => {
    if (it.modo.startsWith('extremo')) { const r = await b.ev('window.__item.resp'); await elegirOpcion(b, OPCIONES_EXTREMO.indexOf(r)); return; }
    if (it.modo.startsWith('vertice')) { await escribirYComprobar(b, '#campo', `(${it.h}, ${it.k})`); return; }
    await escribirYComprobar(b, '#campo', String(it.h));
  },
};

// --- ej3: tipo de función (4 botones) -----------------------------------------------------------------------
const TIPOS3 = ['directa', 'afin', 'cuadratica', 'inversa'];
const ej3 = {
  fallo: async (b, it) => { await elegirOpcion(b, (TIPOS3.indexOf(it.tipo) + 1) % 4); },
  acierto: async (b, it) => { await elegirOpcion(b, TIPOS3.indexOf(it.tipo)); },
};

// --- ej4: lineal o cuadrático (2 botones) -----------------------------------------------------------------------
const TIPOS4 = ['lineal', 'cuadratica'];
const ej4 = {
  fallo: async (b, it) => { await elegirOpcion(b, 1 - TIPOS4.indexOf(it.tipo)); },
  acierto: async (b, it) => { await elegirOpcion(b, TIPOS4.indexOf(it.tipo)); },
};

const handlers = [ej1, ej2, ej3, ej4];

const PUERTO = Number(process.argv[2] ?? 9805);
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
