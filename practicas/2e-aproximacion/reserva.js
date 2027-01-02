// Casos de las hojas y los exámenes de 2.º reservados para el papel. De este tema hay, de momento, la hoja de repaso
// «Before we start» (`mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/hojas-de-repaso/antes-de-empezar.tex`, reparto SEG):
// sus ejercicios que esta práctica podría sacar tal cual están aquí (revisión del tema, tarea 76 del reparto P2E). Las huellas
// de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js

export const CASOS_HOJA = [
  // 9 d. Redondea 4,726 a las décimas y a las centésimas (a las unidades no lo saca el generador: k = 3 y 0 cifras)
  { ejercicio: 1, clave: '4726|3|1|redondear' }, { ejercicio: 1, clave: '4726|3|2|redondear' },
];
export const HUELLAS_EXAMEN = new Set([]);
