// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/hojas-de-repaso/antes-de-empezar.tex`,
// reparto SEG): sus ejercicios que esta práctica podría sacar tal cual (mismos números y la misma pregunta, aunque el contexto
// cambie) están aquí (revisión del tema, tarea 77 del reparto P2E). Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 4 b. Un coche gasta 21 L en 300 km: ¿cuántos en 500 km? · 5 a. 4 pintores tardan 9 días: ¿cuánto tardan 6?
  { ejercicio: 1, clave: 'coche|300|21|500' }, { ejercicio: 2, clave: 'obreros|4|9|6' },
];
export const HUELLAS_EXAMEN = new Set([]);
