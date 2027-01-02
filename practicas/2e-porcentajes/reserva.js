// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/hojas-de-repaso/antes-de-empezar.tex`,
// reparto SEG): sus ejercicios que esta práctica podría sacar tal cual (mismos números y la misma pregunta, aunque el contexto
// cambie) están aquí (revisión del tema, tarea 77 del reparto P2E). Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 7 b. El 15 % de 200 · 8 a y b. 22 de 40 y 19 de 25, en porcentaje · 8 d. El 40 % son 360: ¿cuál es el total?
  { ejercicio: 3, clave: 'tienda|200|150' },
  { ejercicio: 4, clave: 'parte|examen|22|40' }, { ejercicio: 4, clave: 'parte|examen|19|25' },
  { ejercicio: 4, clave: 'total|alumnos|360|900' }, { ejercicio: 4, clave: 'total|bici|360|900' },
];
export const HUELLAS_EXAMEN = new Set([]);
