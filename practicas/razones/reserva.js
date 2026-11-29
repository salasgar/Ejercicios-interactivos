// Casos de la hoja y del examen de la unidad 7 (sesión 1), solo por huella FNV-1a del caso normalizado por valor
// (`huellaCaso` de ../_comun/proporcion.js). Los de la hoja llevan su descripción; los del examen, nunca en claro.
// Calculados recorriendo todo el espacio de cada generador (tarea 227, reabierta de la 212, 26-11-2026).

export const HUELLAS_RESERVADAS = new Set([
  // Hoja 1
  '1811jcg', // ej. 1 a) 15 chicas y 12 chicos: chicas a chicos
  '1lucmzk', // ej. 1 b) chicos a chicas
  'znvqre', // ej. 1 c) chicos a toda la clase
  '1yifiiq', // ej. 1 d) chicas a toda la clase
  'r9ych9', // ej. 5 a) 3 manzanas por cada 7 naranjas: fracción de manzanas
  'tvoyhv', // ej. 5 c) chicos a chicas 3 a 5: fracción de chicos
  '1kehp2r', // apoyo: 14 rojos y 6 verdes, rojos a verdes
  '1x200ij', // apoyo: verdes a rojos
  '1g8mshh', // ej. 2 b) razones equivalentes a 5/6
  '1pym68i', // ej. 2 c) ¿cuál es equivalente a 6/10?
  'p1sh1h', // ej. 2 a) 20 a 35
  '298vp8', // ej. 2 a) 24/36
  '1uplflt', // ej. 2 a) 45 a 30
  '1ietol6', // ej. 2 a) 16/40
  '1y20m6', // ej. 1 a) 15 a 12
  '7xfon4', // ej. 1 b) 12 a 15
  'ilc8nm', // apoyo: 14 a 6
  '1q1e9e2', // apoyo: 6 a 14
  '4e3ecg', // ej. 3 a) 3/8 y 9/24
  '19npto', // ej. 3 a) 3/8 y 9/24
  '13fv4fk', // ej. 3 a) 3/8 y 9/24
  '12jzyoc', // ej. 3 a) 3/8 y 9/24
  'secggr', // ej. 3 c) 7/4 y 21/12
  '4fh9jx', // ej. 3 c) 7/4 y 21/12
  '4f5r7h', // ej. 3 c) 7/4 y 21/12
  '9x3tx1', // ej. 3 c) 7/4 y 21/12
  '1can9v4', // ej. 3 d) 2/3 y 4/5
  '18goebs', // ej. 3 d) 2/3 y 4/5
  '8ne6nw', // ej. 3 d) 2/3 y 4/5
  '1m6jbjw', // ej. 3 d) 2/3 y 4/5
  '1xkjb6t', // apoyo: 2/5 = 8/20
  '1v8l745', // apoyo: 2/5 = 8/20
  '11n5chb', // apoyo: 2/5 = 8/20
  'sjxoz3', // apoyo: 2/5 = 8/20
  '18z35nk', // ej. 4 a) x/9 = 8/12
  '7rjzyq', // ej. 4 a) x/9 = 8/12
  'y2dt81', // ej. 4 b) 5/8 = x/40
  '1o5ur9t', // ej. 4 c) 6/x = 9/15
  '66bt17', // ej. 4 c) 6/x = 9/15
  '12wiew2', // ej. 4 d) 4/10 = 14/x
  'p5dsju', // ej. 4 d) 4/10 = 14/x
  '1sx9za4', // ej. 4 e) 3/7 = x/35
  '1nmobb4', // apoyo: 4/7 = 12/x
  // Examen 1
  '10kx7fv',
  '1vo9e63',
  '1epuwpl',
  '1uiv9dz',
  'smu8qn',
  'd87elp',
  '187v45a',
  '1lf8muo',
  'q8egt8',
  '1o7e7y7',
  'yg0dz8',
  'n3l0d4',
  '1emzx9s',
  'ay9di8',
  '1hzgfk',
  'xae1rb',
  '1gru0rn',
  '11v4ff5',
  'bqby5b',
  '1x2yb0j',
  '1o6km53',
  'wu2i75',
  '4wzah9',
  '198sivm',
  'uveykm',
  '1p4zoua',
  '7asoo2',
  // Examen 2 (repaso del ej. 4: los cuatro casos de U7-1C-04)
  '18gi1cp',
  '19mumif',
  '40nk0w',
  '1dbrlwm',
  'q2dgpv',
  '45en41',
  'a836ux',
  '5lhot5',
  // Hoja 5 (repaso, ej. 7-16)
  'blfov6', // ej. 14 a) coro de 54, chicos y chicas en la razón 2 a 7
  '1ajeo4y', // ej. 14 a) coro de 54, razón 2 a 7
  '81zjso', // ej. 14 a) coro de 54, razón 2 a 7
  'un3v3s', // ej. 14 a) coro de 54, razón 2 a 7
  '17ujjhy', // ej. 14 a) coro de 54, razón 2 a 7
  '5s5gus', // ej. 14 a) coro de 54, razón 2 a 7
  '8yf7hg', // ej. 14 b) 6/x = 15/35
  '1izgics', // ej. 14 b) 6/x = 15/35
  // Examenes (tipo test 5 y finales de la U7)
  'lmlopx',
  'nf75h4',
  '12cqas0',
  'jdm45d',
  '1jiffk6',
  '1j5i2yy',
  '6p0kj2',
  'an7flg',
  '1v9c55u',
  'xzdaeu',
  '13t1xpk',
  '1uwbwq2',
  'oom7bi',
  '88oeo0',
  'px1dps',
  '1458b9i',
  'qsb6by',
  'cdxijk',
  '17k25w0',
  'ek9zby',
  '13f9rqf',
  '1sovxcr',
]);
