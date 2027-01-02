// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Algebra and equations/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 78 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 3 a, c, d, e y f. El valor numérico de 4x + 3 con x = 5, 4 + 5x con x = 2, 3x + 7 con x = −2, 10 − 4x con x = −3 y −2x + 1 con
  // x = −5 (el 3 b, x/3 + 4 con x = 12, no sale: los coeficientes son enteros y x no pasa de 6)
  { ejercicio: 1, clave: '4/1:x;3/1:|x=5/1' }, { ejercicio: 1, clave: '5/1:x;4/1:|x=2/1' }, { ejercicio: 1, clave: '3/1:x;7/1:|x=-2/1' },
  { ejercicio: 1, clave: '-4/1:x;10/1:|x=-3/1' }, { ejercicio: 1, clave: '-2/1:x;1/1:|x=-5/1' },
];
export const HUELLAS_EXAMEN = new Set([]);
