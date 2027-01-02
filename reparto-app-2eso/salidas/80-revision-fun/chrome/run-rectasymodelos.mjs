import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, escribirYComprobar, escribirDosYComprobar, elegirOpcion,
  guardarRegistro,
} from './driver.mjs';

const SLUG = '2e-rectas-y-modelos';
// `Q`/`txt`: aritmética y formato exactos (nunca decimales aproximados de una fracción al teclear).
const PRELUDIO = 'const Q = window.__graficas.exacto; const txt = v => window.__logica.txt(v, "es");';

// --- ej1: escribir m y n (dos casillas) ----------------------------------------------------------------------
const ej1 = {
  fallo: async b => {
    const o = await b.ev(`(() => { ${PRELUDIO}
      const es = window.__logica.errores1(window.__item);
      if (es.length) return { m: txt(es[0].m), n: txt(es[0].n) };
      return { m: txt(window.__item.m), n: txt(Q(window.__item.n).sumar(Q(1)).simplificar()) };
    })()`);
    await escribirDosYComprobar(b, '#campo-m', '#campo-n', o.m, o.n);
  },
  acierto: async b => {
    const o = await b.ev(`(() => { ${PRELUDIO} return { m: txt(window.__item.m), n: txt(window.__item.n) }; })()`);
    await escribirDosYComprobar(b, '#campo-m', '#campo-n', o.m, o.n);
  },
};

// --- ej2: modeliza y predice (un número con su unidad) ----------------------------------------------------------
const ej2 = {
  fallo: async b => {
    const v = await b.ev(`(() => { ${PRELUDIO}
      const es = window.__logica.errores2(window.__item);
      return txt(es.length ? es[0].valor : Q(window.__item.resp).sumar(Q(1)).simplificar());
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async b => {
    const v = await b.ev(`(() => { ${PRELUDIO} return txt(window.__item.resp); })()`);
    await escribirYComprobar(b, '#campo', v);
  },
};

// --- ej3: ¿la misma función? (4 opciones) -------------------------------------------------------------------------
const ej3 = {
  fallo: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, (c + 1) % 4); },
  acierto: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, c); },
};

const handlers = [ej1, ej2, ej3];

const PUERTO = Number(process.argv[2] ?? 9804);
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
