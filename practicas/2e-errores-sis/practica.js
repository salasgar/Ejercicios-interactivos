// Práctica de 2.º «Caza el error» (sistemas) (ficha 70 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-errores-sis.test.js`. Los cuatro ejercicios son de
// elegir una opción: tres son errores típicos del tema y una es la correcta.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { htmlSistema } from '../2e-problemas-sistemas/logica.js';
import { generadores, claves, errorDe } from './logica.js';
import { TX, enunciadoDe, textoOpcion, explicaciones, feedback } from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

const montarElegir = ej => (contenedor, it, api) => {
  const { idioma } = api;
  const html = ej === 4 ? (o => htmlSistema(o.eqs, idioma)) : (o => api.esc(textoOpcion[ej](it, o, idioma)));
  const texto = ej === 4 ? (o => o.eqs.map(e => e.join(',')).join(' | ')) : (o => textoOpcion[ej](it, o, idioma));
  contenedor.innerHTML = enunciadoDe[ej](it, idioma);
  const botones = elecciones(contenedor, {
    clase: ej === 4 ? 'elecciones elecciones--sistemas' : 'elecciones elecciones--textos',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: html(o) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explicaciones[ej](it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      api.responder({
        acierto: false, error, respuesta: texto(it.opciones[elegida]),
        html: textos => feedback(ej === 4 ? html(it.opciones[elegida]) : api.esc(texto(it.opciones[elegida])), explicaciones[ej](it, textos), textos, error),
        espera: 'boton',
      });
    },
  });
};

arrancar({
  slug: '2e-errores-sis',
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
