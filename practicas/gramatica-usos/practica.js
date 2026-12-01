// Gramática: así se dice (id 102; tarea 249, 2026-12-01). Cuatro ejercicios, en orden de
// dificultad, cada uno con tres niveles (../_comun/nivel.js); los cuatro, una frase con hueco y
// dos botones:
//
//   1. ¿Cómo se dice?                 la forma buena y la que no vale (se me / me se, mejor / más mejor…)
//   2. Si tuviera…                    el verbo detrás de «si», «como si» y «ojalá»
//   3. ¿Que o de que?                 botones «que» y «de que»
//   4. ¿Con preposición o sin ella?   cada ítem con su pareja (al / a el, fijé en que / fijé que…)
//
// Los bancos, las explicaciones y los idError están en logica.js; las piezas, en
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { montarHueco, TXO } from '../_comun/ortografia.js';
import { etiquetaNivel, nivelForzado } from '../_comun/nivel.js';
import { TX } from './textos.js';
import {
  partes, opcionesHueco,
  COMO, generarComo, explicacionComo, idErrorComo, ayudaComo,
  SI, generarSi, explicacionSi, idErrorSi, ayudaSi,
  DEQUE, generarDeque, explicacionDeque, idErrorDeque, ayudaDeque,
  PREP, generarPrep, explicacionPrep, idErrorPrep, ayudaPrep,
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

arrancar({
  slug: 'gramatica-usos',
  idioma: 'es',
  ejercicios: [
    ejercicioHueco({ textos: TX.comoSeDice, banco: COMO, generar: generarComo, explicacion: explicacionComo, idError: idErrorComo, ayuda: ayudaComo }),
    ejercicioHueco({ textos: TX.siTuviera, banco: SI, generar: generarSi, explicacion: explicacionSi, idError: idErrorSi, ayuda: ayudaSi }),
    ejercicioHueco({ textos: TX.dequeismo, banco: DEQUE, generar: generarDeque, explicacion: explicacionDeque, idError: idErrorDeque, ayuda: ayudaDeque }),
    ejercicioHueco({ textos: TX.preposiciones, banco: PREP, generar: generarPrep, explicacion: explicacionPrep, idError: idErrorPrep, ayuda: ayudaPrep }),
  ],
});
