// Ortografía: los verbos (id 99; ESQUELETO puesto por la tarea 245, 2026-12-01).
// Los 7 ejercicios, en orden de dificultad, los escribe la tarea 246:
//
//   1. ¿-bir o -vir?
//   2. -aba, iba, tuve
//   3. g o j en los verbos
//   4. La letra que cambia
//   5. La tilde de los verbos
//   6. ¿Cuál es la forma?
//   7. Escribe el verbo
//
// Cada ejercicio con tres niveles (../_comun/nivel.js) y las piezas de
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { enConstruccion } from '../_comun/ortografia.js';
import { TX } from './textos.js';

arrancar({
  slug: 'ortografia-verbos',
  idioma: 'es',
  ejercicios: [
    { ...enConstruccion(246), ...TX.bir },
    { ...enConstruccion(246), ...TX.formasBV },
    { ...enConstruccion(246), ...TX.formasGJ },
    { ...enConstruccion(246), ...TX.letra },
    { ...enConstruccion(246), ...TX.tilde },
    { ...enConstruccion(246), ...TX.forma },
    { ...enConstruccion(246), ...TX.escribe },
  ],
});
