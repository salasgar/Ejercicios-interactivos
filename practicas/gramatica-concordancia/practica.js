// Gramática: la concordancia (id 101; tarea 248, 2026-12-01). Cuatro ejercicios, en orden de
// dificultad, cada uno con tres niveles (../_comun/nivel.js):
//
//   1. El sujeto y el verbo           una frase con hueco; las dos formas del verbo
//   2. El, la y los adjetivos         una frase con hueco; las dos formas del adjetivo o del determinante
//   3. Cuando el sujeto se esconde    una frase con hueco; el sujeto va detrás (y haber y hacer, sin sujeto)
//   4. La frase de respuesta          un problema ya resuelto y tres frases de respuesta: una bien escrita
//
// Los bancos, las explicaciones y los idError están en logica.js; las piezas, en
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { montarHueco, montarElegir, TXO } from '../_comun/ortografia.js';
import { etiquetaNivel, nivelForzado } from '../_comun/nivel.js';
import { TX, TXG } from './textos.js';
import {
  partes, opcionesHueco,
  SUJETO, generarSujeto, explicacionSujeto, idErrorSujeto, ayudaSujeto,
  ADJETIVOS, generarAdjetivos, explicacionAdjetivo, idErrorAdjetivo, ayudaAdjetivo,
  ESCONDIDO, generarEscondido, explicacionEscondido, idErrorEscondido, ayudaEscondido,
  RESPUESTAS, generarRespuesta, opcionesRespuesta, explicacionRespuesta, idErrorRespuesta, ayudaRespuesta,
} from './logica.js';

/** Un ejercicio de hueco con dos botones: el banco, su generador, la explicación, el idError y la ayuda. */
const ejercicioHueco = ({ textos, banco, generar, explicacion, idError, ayuda }) => ({
  nombre: textos.nombre,
  detalle: textos.detalle,
  introduccion: textos.introduccion,
  generar: (rng, sesion) => generar(rng, sesion, { forzado: nivelForzado() }),
  clave: item => String(item.i),
  enunciado: () => `<p class="instruccion">${TXO.hueco}</p>`,
  explicacion: item => ayuda(banco[item.i]),
  montar(contenedor, item, api) {
    const it = banco[item.i];
    montarHueco(contenedor, api, {
      ...partes(it.frase),
      opciones: opcionesHueco(it, item.orden),
      buena: it.buena,
      explicacion: explicacion(it),
      idError: idError(it),
      etiqueta: etiquetaNivel(item.nivel, api.esc),
    });
  },
});

const respuesta = {
  nombre: TX.respuesta.nombre,
  detalle: TX.respuesta.detalle,
  introduccion: TX.respuesta.introduccion,
  generar: (rng, sesion) => generarRespuesta(rng, sesion, { forzado: nivelForzado() }),
  clave: item => String(item.i),
  enunciado: () => `<p class="instruccion">${TXG.respuesta_instruccion}</p>`,
  explicacion: item => ayudaRespuesta(RESPUESTAS[item.i]),
  montar(contenedor, item, api) {
    const it = RESPUESTAS[item.i];
    montarElegir(contenedor, api, {
      contexto: it.problema,
      instruccion: TXG.respuesta_instruccion,
      opciones: opcionesRespuesta(it, item.orden),
      buena: 0,
      explicacion: k => explicacionRespuesta(it, k),
      idError: k => idErrorRespuesta(it, k),
      etiqueta: etiquetaNivel(item.nivel, api.esc),
    });
  },
};

arrancar({
  slug: 'gramatica-concordancia',
  idioma: 'es',
  ejercicios: [
    ejercicioHueco({ textos: TX.sujeto, banco: SUJETO, generar: generarSujeto, explicacion: explicacionSujeto, idError: idErrorSujeto, ayuda: ayudaSujeto }),
    ejercicioHueco({ textos: TX.adjetivos, banco: ADJETIVOS, generar: generarAdjetivos, explicacion: explicacionAdjetivo, idError: idErrorAdjetivo, ayuda: ayudaAdjetivo }),
    ejercicioHueco({ textos: TX.escondido, banco: ESCONDIDO, generar: generarEscondido, explicacion: explicacionEscondido, idError: idErrorEscondido, ayuda: ayudaEscondido }),
    respuesta,
  ],
});
