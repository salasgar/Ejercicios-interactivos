// «Elementos de la circunferencia» (PU2, tarea 266). Tres ejercicios de la unidad 8 (U8-5C-01):
//   1. ¿Qué es lo resaltado?        un elemento resaltado y cinco nombres
//   2. ¿Circunferencia o círculo?   una figura o una frase; dos botones
//   3. Elige en la figura           cuatro elementos con letras y una pregunta
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generarQue, claveQue, erroresQue, nombreDe, generarCual, claveCual, errorCual, PARTES, NOMBRES_PARTE,
  generarElige, claveElige, erroresElige, etiquetas,
} from './logica.js';
import {
  TX, INTRO, enunciadoQue, explicaQue, feedbackQue, enunciadoCual, explicaCual, feedbackCual,
  enunciadoElige, explicaElige, feedbackElige,
} from './textos.js';

function montarQue(contenedor, item, api) {
  contenedor.innerHTML = enunciadoQue(item, api.idioma);
  const errores = erroresQue(item);
  const botones = elecciones(contenedor, {
    opciones: item.opciones.map(m => ({ valor: m, html: nombreDe(m, api.idioma) })),
    alElegir(m) {
      if (api.respondido()) return;
      botones.marcar([item.elemento], m);
      if (m === item.elemento) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaQue(item, idioma) });
      api.responder({
        acierto: false, espera: 'boton', error: errores[item.opciones.indexOf(m)], respuesta: nombreDe(m, 'es'),
        html: ({ idioma }) => feedbackQue(item, m, idioma),
      });
    },
  });
}

function montarCual(contenedor, item, api) {
  contenedor.innerHTML = enunciadoCual(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'si-no',
    opciones: PARTES.map(p => ({ valor: p, html: NOMBRES_PARTE[api.idioma][p] })),
    alElegir(p) {
      if (api.respondido()) return;
      botones.marcar([item.parte], p);
      if (p === item.parte) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaCual(item, idioma) });
      api.responder({ acierto: false, espera: 'boton', error: errorCual(item, p), respuesta: NOMBRES_PARTE.es[p], html: ({ idioma }) => feedbackCual(item, p, idioma) });
    },
  });
}

function montarElige(contenedor, item, api) {
  contenedor.innerHTML = enunciadoElige(item, api.idioma);
  const etq = etiquetas(item, api.idioma);
  const errores = erroresElige(item);
  const botones = elecciones(contenedor, {
    opciones: etq.map((t, i) => ({ valor: i, html: t })),
    alElegir(i) {
      if (api.respondido()) return;
      botones.marcar([item.buena], i);
      if (i === item.buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaElige(item, idioma) });
      api.responder({ acierto: false, espera: 'boton', error: errores[i], respuesta: etiquetas(item, 'es')[i], html: ({ idioma }) => feedbackElige(item, i, idioma) });
    },
  });
}

arrancar({
  slug: 'elementos-circunferencia',
  ejercicios: [
    {
      nombre: TX.que.nombre, detalle: TX.que.detalle, introduccion: INTRO.que,
      generar: generarQue, clave: claveQue,
      montar: montarQue, enunciado: (item, { idioma }) => enunciadoQue(item, idioma),
      explicacion: (item, { idioma }) => explicaQue(item, idioma),
    },
    {
      nombre: TX.cual.nombre, detalle: TX.cual.detalle, introduccion: INTRO.cual,
      generar: generarCual, clave: claveCual,
      montar: montarCual, enunciado: (item, { idioma }) => enunciadoCual(item, idioma),
      explicacion: (item, { idioma }) => explicaCual(item, idioma),
    },
    {
      nombre: TX.elige.nombre, detalle: TX.elige.detalle, introduccion: INTRO.elige,
      generar: generarElige, clave: claveElige,
      montar: montarElige, enunciado: (item, { idioma }) => enunciadoElige(item, idioma),
      explicacion: (item, { idioma }) => explicaElige(item, idioma),
    },
  ],
});
