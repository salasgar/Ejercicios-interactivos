// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js
// Tarea 81: los de la hoja «Before we start» del tema (reparto SEG, `Plane geometry/hojas-de-repaso/antes-de-empezar.tex`) que la práctica
// podría sacar tal cual. La hoja trae también el ejemplo resuelto 4,2 y 5,6 → 7 (no es un ejercicio) y la estantería de
// 1,2 y 1,3 m (la práctica no saca hipotenusas de menos de 3).

export const CASOS_HOJA = [
  // 4 a. Catetos de 2,4 cm y 3,2 cm: la hipotenusa
  { ejercicio: 2, clave: '2|c|2,4|3,2|-|cm' }, { ejercicio: 2, clave: '2|c|3,2|2,4|-|cm' },
  // 5 a. La escalera de 5 m que llega a 4,8 m de la pared: el pie
  { ejercicio: 4, clave: '4|escalera|pie|altura=4,8,largo=5' },
  // 5 b. El rombo de diagonales 9,6 cm y 7,2 cm: el lado
  { ejercicio: 3, clave: '3|lado-rombo|D=9,6,d=7,2|cm' }, { ejercicio: 3, clave: '3|lado-rombo|D=7,2,d=9,6|cm' },
];
export const HUELLAS_EXAMEN = new Set([]);
