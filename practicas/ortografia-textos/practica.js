// Ortografía: corrige el texto (id 100; ESQUELETO puesto por la tarea 245, 2026-12-01).
// Los 4 ejercicios, en orden de dificultad, los escribe la tarea 247:
//
//   1. Caza la falta
//   2. Escríbela bien
//   3. Pon las comas y los puntos
//   4. El mensaje
//
// Cada ejercicio con tres niveles (../_comun/nivel.js) y las piezas de
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { enConstruccion } from '../_comun/ortografia.js';
import { TX } from './textos.js';

arrancar({
  slug: 'ortografia-textos',
  idioma: 'es',
  ejercicios: [
    { ...enConstruccion(247), ...TX.caza },
    { ...enConstruccion(247), ...TX.escribe },
    { ...enConstruccion(247), ...TX.puntua },
    { ...enConstruccion(247), ...TX.mensaje },
  ],
});
