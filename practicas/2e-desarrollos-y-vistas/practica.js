// Práctica de 2.º «Desarrollos y vistas» (ficha 65 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-desarrollos-y-vistas.test.js`.
// Ej. 1: elegir el cuerpo (texto). Ej. 2 y 3: elegir entre cuatro dibujos (A–D).

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, LETRAS,
} from './logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback,
  figura1, figuraCuerpo2, figuraOpcion2, figuraCuerpo3, figuraOpcion3, etiquetaOpcion1,
} from './textos.js';

const ENUNCIADOS = [null, enunciado1, enunciado2, enunciado3];
const EXPLICAS = [null, explica1, explica2, explica3];
const ERRORES = [null, error1, error2, error3];

function elegir(contenedor, it, api, { figura, opcion }) {
  const { idioma } = api;
  contenedor.innerHTML = `${ENUNCIADOS[it.ej](it, idioma)}${figura ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}`;
  const botones = elecciones(contenedor, {
    clase: opcion ? 'elecciones elecciones--dibujos' : 'elecciones elecciones--tipos',
    opciones: it.opciones.map((_, i) => ({
      valor: i,
      html: opcion ? `<span class="opc-letra">${LETRAS[i]}</span><span class="opc-fig">${opcion(it, i, idioma).svg}</span>` : api.esc(etiquetaOpcion1(it, i, idioma)),
    })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => EXPLICAS[it.ej](it, textos), espera: 'boton' });
      const error = ERRORES[it.ej](it, elegida);
      const suya = opcion ? `${idioma === 'es' ? 'opción' : 'option'} ${LETRAS[elegida]}` : etiquetaOpcion1(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), EXPLICAS[it.ej](it, textos), textos, error),
        espera: 'boton',
      });
    },
  });
}

const montar1 = (c, it, api) => elegir(c, it, api, { figura: figura1 });
const montar2 = (c, it, api) => elegir(c, it, api, { figura: figuraCuerpo2, opcion: figuraOpcion2 });
const montar3 = (c, it, api) => elegir(c, it, api, { figura: figuraCuerpo3, opcion: figuraOpcion3 });

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-desarrollos-y-vistas',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montar1 },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montar2 },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montar3 },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
