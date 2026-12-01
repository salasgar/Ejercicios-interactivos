// Gramática: la concordancia (id 101; ESQUELETO puesto por la tarea 245, 2026-12-01).
// Los 4 ejercicios, en orden de dificultad, los escribe la tarea 248:
//
//   1. El sujeto y el verbo
//   2. El, la y los adjetivos
//   3. Cuando el sujeto se esconde
//   4. La frase de respuesta
//
// Cada ejercicio con tres niveles (../_comun/nivel.js) y las piezas de
// ../_comun/ortografia.js. El contrato, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { enConstruccion } from '../_comun/ortografia.js';
import { TX } from './textos.js';

arrancar({
  slug: 'gramatica-concordancia',
  idioma: 'es',
  ejercicios: [
    { ...enConstruccion(248), ...TX.sujeto },
    { ...enConstruccion(248), ...TX.adjetivos },
    { ...enConstruccion(248), ...TX.escondido },
    { ...enConstruccion(248), ...TX.respuesta },
  ],
});
