// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
// Hoja del reparto SEG (tarea 75, revisión de ENT): «Before we start» de Integers, powers and roots
// (`mat/2º ESO/apuntes-2eso-bilingue/Integers, powers and roots/hojas-de-repaso/antes-de-empezar.tex`): aquí, los casos
// que esta práctica podía sacar tal cual. No hay exámenes de 2.º del tema.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(item)` de logica.js

export const CASOS_HOJA = [
  // 5 d, g, h. (−4)³, (−9)² y −9²
  { ejercicio: 1, clave: 'con|4|3' }, { ejercicio: 1, clave: 'con|9|2' }, { ejercicio: 1, clave: 'sin|9|2' },
  // 6 a, b, d. 3² · 3⁴, 5⁷ : 5³ y 2⁴ · 2⁵
  { ejercicio: 2, clave: 'mul|3|2|4' }, { ejercicio: 2, clave: 'div|5|7|3' }, { ejercicio: 2, clave: 'mul|2|4|5' },
  // 6 c. (2³)²
  { ejercicio: 3, clave: 'pp|2|3|2' },
];
export const HUELLAS_EXAMEN = new Set([]);
