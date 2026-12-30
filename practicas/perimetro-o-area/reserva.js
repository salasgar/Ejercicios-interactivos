// Casos de la hoja y del examen del paquete 2 de la unidad 8 que la práctica no puede sacar (consulta `esReservado` de logica.js).
//   CASOS_HOJA        pares [base, altura] de la hoja, en claro (la hoja se reparte a los alumnos)
//   HUELLAS_EXAMEN    huellas de `huellaCaso('rectangulo', { base, altura })` de geometria.js; el examen nunca en claro

// Tarea 295 (30-12-2026), con todo el papel de la U8: de las hojas 2, 5 y 6 y del banco, el cuadrado de 100 cm (1 m²), los
// rectángulos de «¿cuál es semejante?» y de las fotos, y el de 12 por 5 cm (el lado que falta); de los exámenes 3, 5 y 6 y
// los cuestionarios 1, 2, 5 y 6, sus rectángulos sueltos (no las figuras compuestas ni las de cuadrícula, como la 272).
export const CASOS_HOJA = [[13, 4], [8, 6], [9, 9], [110, 70], [18, 12], [50, 50], [70, 50], [12, 7], [34, 21], [120, 80], [90, 60],
  [100, 100], [8, 5], [16, 5], [11, 8], [16, 10], [9, 7], [15, 10], [30, 20], [12, 5]];
export const HUELLAS_EXAMEN = new Set([
  '13qcjqr', '16mzxif', '17l1x0o', '17zaz0n', '1g7mlh0', '1i88htj', '1j1gyix', '1mivyek', '1q1uni5', '1qvd8e3',
  '1rrn928', '1shyhi4', '1xg3yss', '2540j6', '2d2s44', '69i534', '91ribt', 'a1vhdj', 'b3pqi7', 'kwxgtb', 'lb2sp5',
  'lyk3f6', 't6llhd', 'tbnzqr', 'vx20o6', 'whx2sx', 'yi3asn', 'ymercl', 'zl5hg3', 'zmgu6b',
  '14az0m', '155uem4', '15e23gn', '15e5s6t', '16o36ox', '176al1f', '19nfdkb', '1cjpat8', '1ibssat', '1l0c1us',
  '1q6ratf', '1rgtuvj', '1u6notg', '1ui5g6x', '1w9zxd1', '1xn3m1d', '1xr0t0c', '1yubx7u', '35iei9', '55fs5x',
  '8xjst0', '936ral', '96v7x7', 'bqfmlb', 'dwth8o', 'folzqk', 'g728m6', 'hapfri', 'je3bd6', 'nqk7lz', 'qmnns',
  'r24bdo', 'r6ye8n', 'tgm7lc', 'uaof6f', 'uu1an5', 'wwou2g', 'x9ahu4',
]);
