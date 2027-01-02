// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 76 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 5 f. (2/5)², y el reto 12: (−2/5)², (−2/5)³
  { ejercicio: 1, clave: 'pos|2/5|2' }, { ejercicio: 1, clave: 'neg|-2/5|2' }, { ejercicio: 1, clave: 'neg|-2/5|3' },
  // 6 d. 5/8 : (1/3 + 1/6), con la clave sin orden de `claveSinOrden`
  { ejercicio: 3, clave: '+P[5/8,S[+1/3,+1/6]|:]#0#5/4' },
];
export const HUELLAS_EXAMEN = new Set([]);
