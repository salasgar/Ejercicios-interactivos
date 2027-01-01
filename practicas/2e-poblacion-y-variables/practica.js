// Práctica de 2.º «Población, muestra y variables» (ficha 46 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-poblacion-y-variables.test.js`.
// Los tres ejercicios son de elegir: la destreza es reconocer o decidir, no calcular.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { generar1, clave1, generar2, clave2, generar3, clave3, correcta, errorDe, etiqueta } from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, explica, feedback } from './textos.js';

const montarElegir = enunciado => (contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = enunciado(it, idioma);
  const buena = correcta(it);
  const botones = elecciones(contenedor, {
    clase: it.ej === 2 ? 'elecciones elecciones--3' : 'elecciones',
    opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(etiqueta(it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiqueta(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos), textos, error),
        espera: 'boton',
      });
    },
  });
};

const defs = [
  { generar: generar1, clave: clave1, ej: 'ej1', enunciado: enunciado1 },
  { generar: generar2, clave: clave2, ej: 'ej2', enunciado: enunciado2 },
  { generar: generar3, clave: clave3, ej: 'ej3', enunciado: enunciado3 },
];

arrancar({
  slug: '2e-poblacion-y-variables',
  ejercicios: defs.map(({ ej, enunciado, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    montar: montarElegir(enunciado),
    explicacion: explica,
    enunciado: (it, { idioma }) => enunciado(it, idioma),
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
