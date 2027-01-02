// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 76 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 2 a y c. 5/6 ? 5/8 y −3/5 ? −3/4 (en los dos órdenes)
  { ejercicio: 1, clave: '5/6|5/8' }, { ejercicio: 1, clave: '5/8|5/6' }, { ejercicio: 1, clave: '-3/5|-3/4' }, { ejercicio: 1, clave: '-3/4|-3/5' },
];
export const HUELLAS_EXAMEN = new Set([]);
