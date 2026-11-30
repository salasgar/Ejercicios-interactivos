// Casos de la hoja 3 y del examen 3 de la unidad 7 (sesión 9), por huella FNV-1a del caso normalizado por valor
// (`huellaCaso('porcentaje-escrito', [p/100])` de ../_comun/proporcion.js): el 35 %, el 0,35 y el 7/20 son el mismo
// caso. La hoja lleva su descripción; el examen, nunca en claro (tarea 218, reabierta del 28-11-2026).

export const HUELLAS_RESERVADAS = new Set([
  'uu27wm', // ej. 1 a) 35 %
  '6wrlc3', // ej. 1 b) 4 %
  '2j3lnh', // ej. 1 c) 0,7
  'work6k', // ej. 1 d) 0,08
  '1d6wku9', // ej. 1 e) 17/20
  '1gkqejm', // ej. 1 f) 13/50
  'bj9wde', // apoyo: 15 % = 15/100 = 3/20 = 0,15
  '7qqef0', // ej. 2 a) 5 % como decimal
  '9v94pl', // ej. 2 b) 0,3 como porcentaje
  '1dwlobo', // ej. 2 c) 40 % = 0,04
  '1362yzf', '1j6y5sq', '1y7t893', 'd6chw4', // examen 3
  'ccdot7', // hoja 5, ej. 14 c) 0,36 como porcentaje
  '1e0vdx6', '7tpmsx', '5dly27', // examen 5 y finales de la U7
]);
