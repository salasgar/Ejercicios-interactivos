import { abrir, abrirPractica, cargarModulos, correrEjercicio, guardarRegistro } from './driver3.mjs';
import { campoNumero, elegirPorIndice } from './comun3.mjs';

const SLUG = '2e-poliedros';

const handlers = [
  campoNumero({ resultadoExpr: 'window.__logica.resultado1(window.__item)', candsExpr: 'window.__logica.cands1(window.__item)' }),
  elegirPorIndice('window.__logica.correcta2(window.__item)'),
  campoNumero({ resultadoExpr: 'window.__logica.resultado3(window.__item)', candsExpr: 'window.__logica.cands3(window.__item)' }),
  elegirPorIndice('window.__logica.correcta4(window.__item)'),
];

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
