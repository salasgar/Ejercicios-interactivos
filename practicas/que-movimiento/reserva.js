// Casos de la hoja y del examen del paquete 5 de la unidad 8 que la práctica no puede sacar. Al escribirla
// (tarea 267, 9-12-2026) no existían ni la hoja 5 ni el examen 5: las dos listas están vacías y las consulta
// `esReservado` de logica.js (la reabierta de la 267, 21-12-2026, pegó la lista de examen calculada por la 275).
//   CASOS_HOJA        datos { tipo, clave } de la hoja, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaDe(item)` de logica.js; el examen nunca en claro
// La 297 (31-12-2026) aparta además la pareja del ejercicio B2 del banco de la U8 (banco-ejercicios-unidad8.tex): el
// triángulo escaleno girado 180° alrededor de un vértice, en sus ocho orientaciones, para el ej. 1 y para el 3b. El
// banco no es examen y va en claro; se aparta porque se reutiliza en refuerzo, recuperación y repaso.

const BANCO_B2 = ['0e|180|0,0', '0|180|3,0', '1e|180|2,0', '1|180|2,3', '2e|180|3,2', '2|180|0,2', '3e|180|0,3', '3|180|0,0']
  .map(c => `giro|triangulo-escaleno|${c}`);
export const CASOS_HOJA = [
  ...BANCO_B2.map(clave => ({ tipo: 'giro', clave })),
  ...BANCO_B2.map(clave => ({ tipo: 'giro', clave: `b|${clave}` })),
];
export const HUELLAS_EXAMEN = new Set(["525vxk", "nfk56z", "1eu84p1", "1v24kkw", "x5u4lq", "1hjzsjp", "hi39pb", "gsdg7a", "1tpz39l", "213h2s", "1wz7ore", "nwh3jl", "1udn3ob", "18p8yea", "19es8g8", "1vkmze3"]);
