// Casos de la hoja 3 y del examen 3 de la unidad 7 (sesión 10), por huella FNV-1a del caso normalizado por valor
// (`huellaCaso('porcentaje-de', [p/100, total])` de ../_comun/proporcion.js). La hoja lleva su descripción;
// el examen, nunca en claro (tarea 219, reabierta del 28-11-2026).

export const HUELLAS_RESERVADAS = new Set([
  '10w9l23', // ej. 3 a) 50 % de 70
  'blj183', // ej. 3 b) 25 % de 120
  '1dk818a', // ej. 3 c) 10 % de 450
  '1mxlbgg', // ej. 3 d) 75 % de 40
  '13g7c3g', // ej. 3 e) 20 % de 85
  '1g91wwj', // ej. 3 f) 1 % de 600
  '1k77ztf', // ej. 3 g) 10 % de 480
  '4dxxhc', // ej. 3 g) 5 % de 480
  'dvj4vt', // ej. 3 g) 20 % de 480
  '1guocqa', // ej. 3 g) 15 % de 480
  '8lkkdo', // ej. 4 d) 150 % de 60
  '1yv6quy', // ej. 4 e) 0,5 % de 600
  '1blqdl8', // apoyo: 35 % de 60
  'zsye7w', // ej. 5 a) 15 % de 200
  'czac48', // ej. 5 b) 40 % de 35
  '2ouuer', // ej. 5 c) 8 % de 650
  'bixp3n', // ej. 5 d) 65 % de 40
  '136rb2u', // ej. 5 e) 20 % de 90
  '6r17pg', // ej. 6 a) 850 alumnos, 12 % en autobús
  '7zobsj', // ej. 6 a) los que no (88 %)
  'bqz3gy', // ej. 6 b) 450 butacas, 64 % vendidas
  '5hh3ce', // ej. 6 b) las vacías (36 %)
  '1teq92h', // ej. 7 a) 2,5 % de 1200 huevos
  'xvh589', // ej. 7 b) 12,5 % de 3 km
  '1fgd3ew', // apoyo: 16 de 64
  '1ewzlpr', // apoyo: 40 % son 18
  'z0108x', // ej. 8 a) 22 de 40
  '1b0stze', // ej. 8 b) 21 de 28
  '10c72uh', // ej. 8 c) 6 de 120
  '177cr6t', // ej. 8 d) 45 de 75
  '1ojm8ld', // ej. 8 e) 19 de 25 tiros libres
  's8bol8', // ej. 9 a) 25 % son 17
  '9zbmi', // ej. 9 b) 10 % son 23
  'xju3h6', // ej. 9 c) 70 % son 63
  '16b7pi1', // ej. 9 d) 252 alumnos, 45 %
  '1fbkalj', // ej. 10) 360 novelas, 40 %
  '1xp0jhr', // ej. 11) 196 coches, 30 % libres
  '1m6totn', // ej. 11) las libres
  '12uif99', // ej. 14 a) 1200 socios, 35 % mujeres
  '1huz4yb', // ej. 14 b) 240 mujeres, 60 %
  'qd5yv6', // ej. 14 c) 270 de 900
  '108g71k', '10n3ky', '10wfehd', '16srv7t', '18wr3x0', '1agn7ho', '1az4fxl', '1bhcjc3', // examen 3
  '1c29erw', '1c94ujp', '1djqk7t', '1kbndd3', '1mm3hne', '1oefigb', '1px3rm', '1qqdrsv',
  '1rivji', '1rtmnxj', '1suh83t', '1t8jyed', '1v6ybua', '1x8qorh', '1y1fgue', '1y7f2si',
  '2eslq5', '4z7i0i', '5f0e3s', '83ce0k', 'c6bfsc', 'ccdoso', 'd2a1p8', 'er77pd',
  'etxanm', 'fechz6', 'k116u4', 'm5abx6', 'mckid1', 'me5lm0', 'okhw29', 'pr2mlg',
  'qh1b3o', 'u4qiwu', 'v5jn6b', 'vjdgue', 'w72dqp', 'xwvf6h',
  '1jbbnpu', 'p1z2g3', '1mxlt1g', '9exycq', 'xql5mx', 'tls3tw', '1pwtyuv', 'lavv1', // repaso del examen 4
  '6ksrw1', // hoja 5, ej. 8 a) 3 % de 600
  '1bgb7df', // hoja 5, apoyo de «Money» 3 % de 800
  '1o5ih92', // hoja 5, ej. 15 a) 60 % de 300
  '1d0rg9e', // hoja 5, ej. 13 25 % de 40
  'hq3azg', // hoja 5, ej. 15 b) 28 % de 300
  '1d43zfl', // hoja 5, ej. 10 c) 15 % de 320
  '15axnmv', // hoja 5, ej. 15 c) 20 % de 35
  '1dhle9d', // hoja 5, ej. 12 d) 40 % de 25
  'xttmx9', '3uigpg', '17yxia1', 'afaebe', '1ag12u1', '10r5bud', 'r8uxdl', 'yavm7t', // examen 5 y finales de la U7
  '16re8kx', 'h3ec1j', 'sw2i58', '1w69xgg', 'vl0gpu', '1g60yna', '18o9lfq', 'h81iu8',
  '18cnnkc', '1xkzfea', 'cf3ef6', '15ni2a2', 't0jz8k', 'kea6kk', 'hy2ea6', '1jaqpwp',
  '11m2oor', '1dh2o9y', 'v3u2cr', '1td7z71', '1icusph', '7epvgw', '1cikvkb', 'ises1y',
  'jit7ld', 'pb04b1',
]);
