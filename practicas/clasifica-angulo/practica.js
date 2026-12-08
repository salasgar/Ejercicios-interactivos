// «Clasifica el ángulo» (PU2, tarea 258), unidad 8. Tres ejercicios:
//   1. Por su medida   «125°», en una frase o solo el número; cinco casillas fijas      (U8-1C-04)
//   2. En la figura    un ángulo sin valor; las mismas cinco casillas                   (U8-1C-04)
//   3. ¿Cuál es…?      cuatro ángulos A-D, se toca el que es de la clase pedida          (U8-1C-04)
// La lógica está en `logica.js`; los textos, las explicaciones y el feedback, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { CLASES, generarMedida, generarFigura, generarCual, errorDe, claseDe } from './logica.js';
import {
  TX, CASILLA, enunciadoMedida, explicaMedida, feedbackMedida, enunciadoFigura, explicaFigura, feedbackFigura,
  preguntaCual, opcionCual, enunciadoCual, explicaCual, feedbackCual,
} from './textos.js';

function montarClasificar(contenedor, item, api, { enunciado, explica, feedback }) {
  contenedor.innerHTML = enunciado(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--cinco',
    opciones: CLASES.map(c => ({ valor: c, html: api.tt(CASILLA[c]) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([item.clase], elegida);
      if (elegida === item.clase) return api.responder({ acierto: true, html: ({ idioma }) => explica(item, idioma), espera: 'boton' });
      api.responder({
        acierto: false,
        error: errorDe(item.clase, elegida),
        respuesta: elegida,
        html: ({ idioma }) => feedback(item, elegida, idioma),
        espera: 'boton',
      });
    },
  });
}

function montarCual(contenedor, item, api) {
  contenedor.innerHTML = preguntaCual(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--4 elecciones--angulos',
    opciones: item.angulos.map((_, i) => ({ valor: i, html: opcionCual(item, i, api.idioma) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([item.correcta], elegida);
      if (elegida === item.correcta) return api.responder({ acierto: true, html: ({ idioma }) => explicaCual(item, idioma), espera: 'boton' });
      api.responder({
        acierto: false,
        error: errorDe(claseDe(item.angulos[elegida].g), item.pedido),
        respuesta: String(elegida),
        html: ({ idioma }) => feedbackCual(item, elegida, idioma),
        espera: 'boton',
      });
    },
  });
}

const claveMedida = i => `${i.g}|${i.forma}|${i.frase}`;
const claveFigura = i => `${i.g}|${i.giro}|${i.brazos.join(',')}`;
const claveCual = i => `${i.pedido}|${i.conValor}|${i.angulos.map(a => a.g).join(',')}`;

arrancar({
  slug: 'clasifica-angulo',
  ejercicios: [
    {
      nombre: TX.medida.nombre,
      detalle: TX.medida.detalle,
      introduccion: TX.medida.introduccion,
      generar: generarMedida,
      clave: claveMedida,
      montar: (c, item, api) => montarClasificar(c, item, api, { enunciado: enunciadoMedida, explica: explicaMedida, feedback: feedbackMedida }),
      enunciado: (item, { idioma }) => enunciadoMedida(item, idioma),
      explicacion: (item, { idioma }) => explicaMedida(item, idioma),
    },
    {
      nombre: TX.figura.nombre,
      detalle: TX.figura.detalle,
      introduccion: TX.figura.introduccion,
      generar: generarFigura,
      clave: claveFigura,
      montar: (c, item, api) => montarClasificar(c, item, api, { enunciado: enunciadoFigura, explica: explicaFigura, feedback: feedbackFigura }),
      enunciado: (item, { idioma }) => enunciadoFigura(item, idioma),
      explicacion: (item, { idioma }) => explicaFigura(item, idioma),
    },
    {
      nombre: TX.cual.nombre,
      detalle: TX.cual.detalle,
      introduccion: TX.cual.introduccion,
      generar: generarCual,
      clave: claveCual,
      montar: montarCual,
      enunciado: (item, { idioma }) => enunciadoCual(item, idioma),
      explicacion: (item, { idioma }) => explicaCual(item, idioma),
    },
  ],
});
