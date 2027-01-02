// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
// Hoja del reparto SEG (tarea 75, revisión de ENT): «Before we start» de Integers, powers and roots
// (`mat/2º ESO/apuntes-2eso-bilingue/Integers, powers and roots/hojas-de-repaso/antes-de-empezar.tex`): aquí, los casos
// que esta práctica podía sacar tal cual. No hay exámenes de 2.º del tema.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 7 a. 10⁶ con todas sus cifras y 100 000 como potencia de 10; 7 b. 1 000 000 000 como potencia de 10
  { ejercicio: 1, clave: 'decimal|1e6' }, { ejercicio: 1, clave: 'cient|1e5' }, { ejercicio: 1, clave: 'cient|1e9' },
];
export const HUELLAS_EXAMEN = new Set([]);
