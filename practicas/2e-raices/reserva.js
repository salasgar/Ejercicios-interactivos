// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
// Hoja del reparto SEG (tarea 75, revisión de ENT): «Before we start» de Integers, powers and roots
// (`mat/2º ESO/apuntes-2eso-bilingue/Integers, powers and roots/hojas-de-repaso/antes-de-empezar.tex`): aquí, los casos
// que esta práctica podía sacar tal cual. No hay exámenes de 2.º del tema.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(item)` de logica.js

export const CASOS_HOJA = [
  // 8 a, b, c. √81, √100 y √225; 8 e. los dos enteros cuyo cuadrado es 169
  { ejercicio: 1, clave: 'raiz|9' }, { ejercicio: 1, clave: 'raiz|10' }, { ejercicio: 1, clave: 'raiz|15' }, { ejercicio: 1, clave: 'ecuacion|13' },
  // 8 f. ¿Entre qué dos enteros consecutivos está √50?
  { ejercicio: 3, clave: 'entre|50' },
];
export const HUELLAS_EXAMEN = new Set([]);
