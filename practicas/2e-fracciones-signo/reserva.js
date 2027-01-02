// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 76 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(item)` de logica.js

export const CASOS_HOJA = [
  // 4 a-d. 4/5 − 1/6, 7/8 + 1/12 (en los dos órdenes), 1/3 − 5/6, 3 − 5/4
  { ejercicio: 1, clave: 'fracs|4/5|-|1/6' }, { ejercicio: 1, clave: 'fracs|7/8|+|1/12' }, { ejercicio: 1, clave: 'fracs|1/12|+|7/8' },
  { ejercicio: 1, clave: 'fracs|1/3|-|5/6' }, { ejercicio: 1, clave: 'entero|3/1|-|5/4' },
  // 5 a y e. 2/3 · 9/10 (en los dos órdenes), −5/6 : 10/3
  { ejercicio: 2, clave: '2/3|*|9/10' }, { ejercicio: 2, clave: '9/10|*|2/3' }, { ejercicio: 2, clave: '-5/6|:|10/3' },
];
export const HUELLAS_EXAMEN = new Set([]);
