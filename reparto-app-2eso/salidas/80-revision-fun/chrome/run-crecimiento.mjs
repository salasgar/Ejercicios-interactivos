import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, clickSel, clickXY, escribirYComprobar, elegirOpcion,
  guardarRegistro, dormir, puntoEnPantalla, tocarTramo, clickComprobarSiVisible,
} from './driver.mjs';

const SLUG = '2e-crecimiento';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;
const TRAMOS = `window.__graficas.tramosDelEje(${MARCO}, window.__logica.cortesDe(window.__item.caso.grafica))`;

// --- ej1: tramos en que crece o decrece (tocar franjas del eje) -----------------------------------------------
const ej1 = {
  fallo: async b => {
    const idx = await b.ev(`(() => {
      const sg = window.__logica.signos(window.__item.caso.grafica);
      const sol = window.__logica.solucion1(window.__item);
      const want = window.__item.que === 'crece' ? -1 : 1;
      const contrario = sg.flatMap((v, i) => (v === want ? [i] : []));
      if (contrario.length) return contrario;
      const flat = sg.flatMap((v, i) => (v === 0 ? [i] : []));
      return [...sol, flat[0]];
    })()`);
    for (const i of idx) await tocarTramo(b, 'svg', MARCO, TRAMOS, i);
    await clickSel(b, '.comprobar');
  },
  acierto: async b => {
    const idx = await b.ev('window.__logica.solucion1(window.__item)');
    for (const i of idx) await tocarTramo(b, 'svg', MARCO, TRAMOS, i);
    await clickSel(b, '.comprobar');
  },
};

// --- ej2: máximo o mínimo (tocar un punto) --------------------------------------------------------------------
const ej2 = {
  fallo: async b => {
    const p = await b.ev(`(() => {
      const val = v => (typeof v === 'number' ? v : v.valor());
      const e = window.__logica.extremosDe(window.__item.caso);
      const otro = e[window.__item.pide === 'maximo' ? 'minimo' : 'maximo'];
      if (otro) return [val(otro[0]), val(otro[1])];
      const s = window.__logica.solucion2(window.__item);
      const paso = val(window.__item.caso.ejes.y.paso);
      const maxY = val(window.__item.caso.ejes.y.max), sy = val(s[1]);
      const newY = sy + paso <= maxY ? sy + paso : sy - paso;
      return [val(s[0]), newY];
    })()`);
    const px = await puntoEnPantalla(b, 'svg', MARCO, p);
    await clickXY(b, px.x, px.y);
    await dormir(250);
    await clickComprobarSiVisible(b);
  },
  acierto: async b => {
    const p = await b.ev(`(() => { const val = v => (typeof v === 'number' ? v : v.valor()); const s = window.__logica.solucion2(window.__item); return [val(s[0]), val(s[1])]; })()`);
    const px = await puntoEnPantalla(b, 'svg', MARCO, p);
    await clickXY(b, px.x, px.y);
    await dormir(250);
    await clickComprobarSiVisible(b);
  },
};

// --- ej3: asociar gráfica y situación (4 opciones) ---------------------------------------------------------------
const ej3 = {
  fallo: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, (c + 1) % 4); },
  acierto: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, c); },
};

// --- ej4: conclusiones de la carrera ('quien': 2 botones; 'cuanto'/'antes': número) --------------------------------
const ej4 = {
  fallo: async b => {
    const modo = await b.ev('window.__item.modo');
    if (modo === 'quien') { const r = await b.ev('window.__item.resp'); await elegirOpcion(b, 1 - r); return; }
    const v = await b.ev(`(() => {
      const Q = window.__graficas.exacto, txt = x => window.__logica.txt(x, 'es');
      const es = window.__logica.errores4(window.__item);
      return txt(es.length ? es[0].valor : Q(window.__item.resp).sumar(Q(1)).simplificar());
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async b => {
    const modo = await b.ev('window.__item.modo');
    if (modo === 'quien') { const r = await b.ev('window.__item.resp'); await elegirOpcion(b, r); return; }
    const v = await b.ev(`window.__logica.txt(window.__item.resp, 'es')`);
    await escribirYComprobar(b, '#campo', v);
  },
};

const handlers = [ej1, ej2, ej3, ej4];

const PUERTO = Number(process.argv[2] ?? 9802);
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
