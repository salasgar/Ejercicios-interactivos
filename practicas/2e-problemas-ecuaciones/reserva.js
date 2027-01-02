// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Algebra and equations/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 78 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 10 a. «The sum of three consecutive numbers is 99» (x = 32), en sus dos formas del ej. 1 (dar el número o elegir la ecuación)
  { ejercicio: 1, clave: 'consecutivos|32|numero' }, { ejercicio: 1, clave: 'consecutivos|32|ecuacion' },
];
export const HUELLAS_EXAMEN = new Set([]);
