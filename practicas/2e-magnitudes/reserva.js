// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/hojas-de-repaso/antes-de-empezar.tex`,
// reparto SEG): sus ejercicios que esta práctica podría sacar tal cual (mismos números y la misma pregunta, aunque el contexto
// cambie) están aquí (revisión del tema, tarea 77 del reparto P2E). Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 2 a-c. x/9 = 8/12, 5/8 = x/40, 6/x = 9/15
  { ejercicio: 1, clave: '6/9/8/12|0' }, { ejercicio: 1, clave: '5/8/25/40|2' }, { ejercicio: 1, clave: '6/10/9/15|1' },
];
export const HUELLAS_EXAMEN = new Set([]);
