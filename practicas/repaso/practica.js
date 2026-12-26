// Práctica «Repaso de todo» (2026-12-26, pedida por Juan Luis): ocho ejercicios; el n se hace después del
// examen final de la unidad n y repasa las unidades 1 a n con el mismo peso. Qué pregunta toca, en
// `logica.js`; el contrato de las preguntas, en `comun.js`; las preguntas, en `banco/uN.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, campoNumero } from '../_comun/piezas.js';
import { campoEntero, fmt } from '../_comun/enteros.js';
import { TX } from './textos.js';
import { enIdioma, plano } from './comun.js';
import { generadorDe, claveItem, acierta, OBJETIVOS, VIDAS_DE, PREGUNTAS_SIN_FALLOS } from './logica.js';

const enunciado = (item, { idioma }) => `
  <p class="instruccion instruccion--enunciado">${enIdioma(item.enunciado, idioma)}</p>
  ${item.figura ? `<div class="repaso-figura">${enIdioma(item.figura, idioma)}</div>` : ''}
  ${item.cuenta ? `<div class="operacion">${enIdioma(item.cuenta, idioma)}</div>` : ''}`;

/** Cómo se hace, y de qué unidad es (para saber dónde repasarlo). */
const explicacion = (item, { idioma, tt }) => `${enIdioma(item.solucion, idioma)} <span class="repaso-unidad">${tt(TX.esDe)(item.unidad)}</span>`;

/** Dos columnas solo si las opciones son cortas; si no, una debajo de otra. */
function claseOpciones(item, idioma) {
  if (item.opciones.length === 2) return 'si-no';
  const cortas = item.opciones.every(o => plano(enIdioma(o.texto, idioma)).length <= 14);
  return `elecciones elecciones--${cortas ? item.opciones.length : 1}`;
}

function montarElegir(contenedor, item, api) {
  const botones = elecciones(contenedor.querySelector('.repaso-respuesta'), {
    clase: claseOpciones(item, api.idioma),
    opciones: item.opciones.map((o, i) => ({ valor: i, html: enIdioma(o.texto, api.idioma) })),
    alElegir(i) {
      if (api.respondido()) return;
      const elegida = item.opciones[i];
      botones.marcar([item.opciones.findIndex(o => o.correcta)], i);
      api.responder({
        acierto: acierta(item, i),
        error: elegida.error,
        respuesta: plano(enIdioma(elegida.texto, api.idioma)),
        espera: 2200,
        html: textos => (elegida.correcta ? enIdioma(item.solucion, textos.idioma)
          : `${enIdioma(elegida.porque, textos.idioma)} ${explicacion(item, textos)}`.trim()),
      });
    },
  });
}

function montarNumero(contenedor, item, api) {
  const zona = contenedor.querySelector('.repaso-respuesta');
  zona.innerHTML = `<div class="repaso-campo"></div><button type="button" class="comprobar">${api.t.comprobar}</button>`;
  const boton = zona.querySelector('.comprobar');
  // Con signo en las unidades en las que puede salir negativo, salga o no en este ítem (no da pistas).
  const conSigno = [3, 6].includes(item.unidad) || item.respuesta < 0;
  const campo = (conSigno ? campoEntero : campoNumero)(zona.querySelector('.repaso-campo'), {
    nombre: api.tt(TX.tuRespuesta), cifras: 5, idioma: api.idioma, boton, alEnviar: comprobar,
  });
  boton.addEventListener('click', () => comprobar(campo.valor()));
  function comprobar(valor) {
    if (api.respondido() || valor === null) return;
    campo.bloquear();
    boton.hidden = true;
    const acierto = acierta(item, valor);
    api.responder({
      acierto,
      respuesta: fmt(valor),
      espera: 2200,
      html: textos => (acierto ? enIdioma(item.solucion, textos.idioma) : explicacion(item, textos)),
    });
  }
}

function montar(contenedor, item, api) {
  contenedor.innerHTML = `${enunciado(item, api)}<div class="repaso-respuesta"></div>`;
  (item.tipo === 'numero' ? montarNumero : montarElegir)(contenedor, item, api);
}

arrancar({
  slug: 'repaso',
  ejercicios: OBJETIVOS.map((objetivo, i) => ({
    nombre: TX.nombre(i + 1),
    detalle: TX.detalle(i + 1),
    introduccion: TX.introduccion(i + 1, PREGUNTAS_SIN_FALLOS[i]),
    objetivo,
    vidas: VIDAS_DE[i],
    generar: generadorDe(i + 1),
    clave: claveItem,
    montar,
    enunciado,
    explicacion,
  })),
});
