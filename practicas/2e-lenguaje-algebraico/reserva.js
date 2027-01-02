// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Algebra and equations/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 78 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 1 f y h. «twice a number, plus seven» (7 + 2x) y «twice the sum of a number and five» (2(x + 5)), con la letra x de la hoja
  { ejercicio: 1, clave: 'mas-mult|x||7|2||' }, { ejercicio: 1, clave: 'mult-suma|x||5|2||' },
  // 2 a. La edad «in 6 years' time» y «3 years ago», con x
  { ejercicio: 2, clave: 'edad-dentro|x|6||||' }, { ejercicio: 2, clave: 'edad-hace|x|3||||' },
];
export const HUELLAS_EXAMEN = new Set([]);
