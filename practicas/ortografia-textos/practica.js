// Ortografía: corrige el texto (id 100; tarea 247, 2026-12-01). Cuatro ejercicios, en orden de
// dificultad, cada uno con tres niveles (../_comun/nivel.js):
//
//   1. Caza la falta              una frase; se toca la palabra mal escrita o «Ninguna»
//   2. Escríbela bien             una palabra subrayada; se teclea bien escrita
//   3. Pon las comas y los puntos se toca el hueco donde falta cada signo
//   4. El mensaje                 un mensaje corto con 3, 4 o 5 faltas; se tocan todas
//
// Los otros bloques son de reconocer; aquí hay que encontrar la falta y escribir la buena. Los
// bancos, las explicaciones y los idError están en logica.js; las piezas, en
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { montarTocar, montarEscribir, montarPuntuar } from '../_comun/ortografia.js';
import { etiquetaNivel, nivelForzado } from '../_comun/nivel.js';
import { TX } from './textos.js';
import {
  CAZA, generarCaza, explicacionCaza, idErrorCaza, ayudaCaza,
  ESCRIBE, generarEscribe, explicacionEscribe, idErrorEscribe, ayudaEscribe,
  PUNTUA, generarPuntua, explicacionPuntua, idErrorPuntua, ayudaPuntua,
  MENSAJES, generarMensaje, explicacionMensaje, idErrorMensaje, ayudaMensaje,
} from './logica.js';

/** Lo común a los cuatro: textos, generador con `?nivel=`, clave para no repetir y «No lo sé». */
const ejercicio = (textos, banco, generar, ayuda, montar) => ({
  nombre: textos.nombre,
  detalle: textos.detalle,
  introduccion: textos.introduccion,
  generar: (rng, sesion) => generar(rng, sesion, { forzado: nivelForzado() }),
  clave: item => String(item.i),
  explicacion: item => ayuda(banco[item.i]),
  montar: (contenedor, item, api) => montar(contenedor, banco[item.i], api, etiquetaNivel(item.nivel, api.esc)),
});

arrancar({
  slug: 'ortografia-textos',
  idioma: 'es',
  ejercicios: [
    ejercicio(TX.caza, CAZA, generarCaza, ayudaCaza, (contenedor, it, api, etiqueta) => {
      montarTocar(contenedor, api, {
        etiqueta,
        instruccion: TX.caza.instruccion,
        piezas: it.palabras,
        buenas: it.faltas.map(f => f.i),
        ninguna: true,
        explicacion: explicacionCaza(it),
        idError: idErrorCaza(it),
        espera: 4000,
      });
    }),
    ejercicio(TX.escribe, ESCRIBE, generarEscribe, ayudaEscribe, (contenedor, it, api, etiqueta) => {
      montarEscribir(contenedor, api, {
        etiqueta,
        antes: it.antes,
        mala: it.mala,
        despues: it.despues,
        buena: it.buena,
        validas: it.validas,
        explicacion: explicacionEscribe(it),
        idError: idErrorEscribe(it),
        espera: 3500,
      });
    }),
    ejercicio(TX.puntua, PUNTUA, generarPuntua, ayudaPuntua, (contenedor, it, api, etiqueta) => {
      montarPuntuar(contenedor, api, {
        etiqueta,
        palabras: it.palabras,
        signos: it.signos,
        tipo: it.tipo,
        explicacion: explicacionPuntua(it),
        idError: marcados => idErrorPuntua(it, marcados),
        espera: 4000,
      });
    }),
    ejercicio(TX.mensaje, MENSAJES, generarMensaje, ayudaMensaje, (contenedor, it, api, etiqueta) => {
      montarTocar(contenedor, api, {
        etiqueta,
        instruccion: TX.mensaje.instruccion(it.faltas.length),
        piezas: it.palabras,
        buenas: it.faltas.map(f => f.i),
        multiple: true,
        explicacion: tocadas => explicacionMensaje(it, tocadas),
        idError: tocadas => idErrorMensaje(it, tocadas),
        espera: 'boton',
      });
      // El mensaje, como un bocadillo de chat, con sus renglones (solo aspecto: los botones son los de la pieza).
      const fila = contenedor.querySelector('.piezas-tocar');
      fila.classList.add('bocadillo');
      const botones = fila.querySelectorAll('[data-i]');
      for (const k of it.saltos) botones[k].insertAdjacentHTML('beforebegin', '<span class="salto" aria-hidden="true"></span>');
    }),
  ],
});
