// Práctica de 2.º «Caza el error» (proporcionalidad y porcentajes) (ficha 68 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-errores-pro.test.js`. Los cuatro ejercicios son de
// elegir una opción: tres son errores típicos del tema y una es la correcta.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { generadores, claves, errorDe } from './logica.js';
import { TX, enunciadoDe, explicaciones, feedback, textoOpcion } from './textos.js';

const montarElegir = ej => (contenedor, it, api) => {
  const { idioma } = api;
  const texto = o => textoOpcion(it, o, idioma);
  contenedor.innerHTML = enunciadoDe[ej](it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--textos',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: api.esc(texto(o)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explicaciones[ej](it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      api.responder({
        acierto: false, error, respuesta: texto(it.opciones[elegida]),
        html: textos => feedback(api.esc(texto(it.opciones[elegida])), explicaciones[ej](it, textos), textos, error, it),
        espera: 'boton',
      });
    },
  });
};

arrancar({
  slug: '2e-errores-pro',
  ejercicios: [1, 2, 3, 4].map(ej => ({
    nombre: TX.ejercicios[ej - 1].nombre,
    detalle: TX.ejercicios[ej - 1].detalle,
    introduccion: TX[`ej${ej}`].introduccion,
    generar: generadores[ej - 1],
    clave: claves[ej - 1],
    enunciado: (it, { idioma }) => enunciadoDe[ej](it, idioma),
    explicacion: explicaciones[ej],
    montar: montarElegir(ej),
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
