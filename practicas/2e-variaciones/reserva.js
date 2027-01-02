// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/hojas-de-repaso/antes-de-empezar.tex`,
// reparto SEG): sus ejercicios que esta práctica podría sacar tal cual (mismos números y la misma pregunta, aunque el contexto
// cambie) están aquí (revisión del tema, tarea 77 del reparto P2E). Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 11 a. Tras un 20 % de descuento cuesta 64 €: ¿cuánto costaba? · 11 b. +20 % y después −20 % (la clave no guarda los signos:
  // también queda fuera +20 % y +20 % del mismo contexto)
  { ejercicio: 2, clave: 'rebajas|80|20' },
  { ejercicio: 4, clave: 'variacion|precio|20|20' }, { ejercicio: 4, clave: 'indice|precio|20|20' },
];
export const HUELLAS_EXAMEN = new Set([]);
