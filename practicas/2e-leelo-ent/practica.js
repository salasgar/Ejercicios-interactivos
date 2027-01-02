// Práctica de 2.º «Léelo en inglés» (enteros, potencias y raíces) (ficha 66 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-leelo-ent.test.js`. Los cuatro ejercicios son de
// elegir una opción entre cuatro.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { generadores, claves, errorDe, correctaDe } from './logica.js';
import { TX, enunciadoDe, textoOpcion, htmlOpcion, explicaciones, feedback } from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

const montarElegir = ej => (contenedor, it, api) => {
  const { idioma } = api;
  const correcta = correctaDe(it);
  contenedor.innerHTML = enunciadoDe[ej](it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--textos',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: htmlOpcion(it, o, api.esc, idioma) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([correcta], elegida);
      if (elegida === correcta) return api.responder({ acierto: true, html: textos => explicaciones[ej](it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      api.responder({
        acierto: false, error, respuesta: textoOpcion(it, it.opciones[elegida], idioma),
        html: textos => feedback(htmlOpcion(it, it.opciones[elegida], api.esc, idioma), explicaciones[ej](it, textos), textos, error),
        espera: 'boton',
      });
    },
  });
};

arrancar({
  slug: '2e-leelo-ent',
  ejercicios: [1, 2, 3, 4].map(ej => ({
    nombre: TX.ejercicios[ej - 1].nombre,
    detalle: TX.ejercicios[ej - 1].detalle,
    introduccion: TX[`ej${ej}`].introduccion,
    generar: generadores[ej - 1],
    clave: claves[ej - 1],
    enunciado: (it, { idioma }) => enunciadoDe[ej](it, idioma),
    explicacion: explicaciones[ej],
    montar: montarElegir(ej),
    noLoSe: NO_SE_HACERLO,
  })),
});
