// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js
// Tarea 81: los de la hoja «Before we start» del tema (reparto SEG, `Plane geometry/hojas-de-repaso/antes-de-empezar.tex`) que la práctica
// podría sacar tal cual. La cocina de 3,4 m a escala 1 : 50 (se pide la medida en el plano) no la saca.

export const CASOS_HOJA = [
  // 10 b. El dormitorio de 8 cm por 7 cm en un plano a escala 1 : 50: sus medidas reales y su área
  { ejercicio: 4, clave: '4|plano|real|plano=8|50' }, { ejercicio: 4, clave: '4|plano|real|plano=7|50' },
  { ejercicio: 5, clave: '5|superficie|50|8|7' }, { ejercicio: 5, clave: '5|superficie|50|7|8' },
];
export const HUELLAS_EXAMEN = new Set([]);
