import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, elegirOpcion, guardarRegistro,
} from './driver.mjs';

const SLUG = '2e-leelo-fun';

// Los 4 ejercicios son de elegir entre 4 opciones: correctaDe(it) da el índice.
const handler = {
  fallo: async b => { const c = await b.ev('window.__logica.correctaDe(window.__item)'); await elegirOpcion(b, (c + 1) % 4); },
  acierto: async b => { const c = await b.ev('window.__logica.correctaDe(window.__item)'); await elegirOpcion(b, c); },
};
const handlers = [handler, handler, handler, handler];

const PUERTO = Number(process.argv[2] ?? 9806);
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
