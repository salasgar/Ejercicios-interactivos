import { abrir, abrirPractica, cargarModulos, correrEjercicio, guardarRegistro } from './driver3.mjs';
import { elegirPorIndice } from './comun3.mjs';

const SLUG = '2e-errores-cue';

// Los 4 ejercicios son de elegir una opción; `it.correcta` es el índice directamente (como errores-alg).
const handler = elegirPorIndice('window.__item.correcta');
const handlers = [handler, handler, handler, handler];

const PUERTO = Number(process.argv[2] ?? 9882);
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
