// Casos de las hojas y los exámenes de 2.º reservados para el papel. Las huellas de un examen no se escriben nunca en claro.
//   CASOS_HOJA        { ejercicio, clave }, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(ejercicio, item)` de logica.js
// Tarea 81: los de la hoja «Before we start» del tema (reparto SEG, `Plane geometry/hojas-de-repaso/antes-de-empezar.tex`) que la práctica
// podría sacar tal cual. El rombo de 18 y 8 cm, el triángulo del dibujo, la rueda de 60 cm y la pizza de 40 cm no los saca.

export const CASOS_HOJA = [
  // 7 a. El romboide de base 12 cm, altura 4 cm y lados de 5 cm (se pide el área; el perímetro también se reserva)
  { ejercicio: 1, clave: '1|romboide|area|b=12,h=4,s=5|cm' }, { ejercicio: 1, clave: '1|romboide|perimetro|b=12,h=4,s=5|cm' },
  // 7 d. El trapecio de bases 18 y 6 cm y altura 8 cm
  { ejercicio: 1, clave: '1|trapecio|area|B=18,b=6,h=8,s=10|cm' },
  // 9. El jardín de 18 m por 12 m: la valla y el césped
  { ejercicio: 1, clave: '1|rectangulo|area|b=18,h=12|m' }, { ejercicio: 1, clave: '1|rectangulo|perimetro|b=18,h=12|m' },
  { ejercicio: 1, clave: '1|rectangulo|area|b=12,h=18|m' }, { ejercicio: 1, clave: '1|rectangulo|perimetro|b=12,h=18|m' },
  // 11 (reto). La pista de rectas de 80 m y semicírculos de 60 m de diámetro: una vuelta
  { ejercicio: 4, clave: '4|pista|perimetro|D=60,L=80' },
];
export const HUELLAS_EXAMEN = new Set([]);
