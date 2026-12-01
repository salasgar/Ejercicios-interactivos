// Gramática: así se dice (id 102; ESQUELETO puesto por la tarea 245, 2026-12-01).
// Los 3 ejercicios, en orden de dificultad, los escribe la tarea 249:
//
//   1. ¿Cómo se dice?
//   2. Si tuviera…
//   3. ¿Que o de que?
//
// Cada ejercicio con tres niveles (../_comun/nivel.js) y las piezas de
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { enConstruccion } from '../_comun/ortografia.js';
import { TX } from './textos.js';

arrancar({
  slug: 'gramatica-usos',
  idioma: 'es',
  ejercicios: [
    { ...enConstruccion(249), ...TX.comoSeDice },
    { ...enConstruccion(249), ...TX.siTuviera },
    { ...enConstruccion(249), ...TX.dequeismo },
  ],
});
