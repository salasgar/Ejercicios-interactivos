// Catálogo de las prácticas de la unidad 2. Lo fija el reparto PU2 (ficha de
// la tarea 01): el `id` lo usan el panel y el progreso guardado, así que NO se
// renumera ni se reordena; una práctica nueva lleva el siguiente entero libre
// (ya no hay tope: el código de resultado por práctica, que limitaba los ids a
// 0-31, se eliminó el 2026-10-16). `ruta` es relativa a `practicas/`;
// `nEjercicios` es el número de ejercicios que la práctica tiene que declarar
// (la base lo comprueba al arrancar). `disponible` decide si la portada la enlaza.
// `unidad` es la unidad del curso a la que pertenece (ver UNIDADES, más abajo);
// la plantilla lleva `null` y no sale nunca en la portada.
//
// Las que siguen con `disponible: false` existen y funcionan, pero la revisión
// final (tarea 18, 2026-10-08) encontró en ellas algo que penaliza una
// respuesta correcta o que no se puede contestar. Cada una tiene su reapertura
// en `reparto-practicas-u2/hechos/reabiertas/`; quien la cierre pone aquí su
// `disponible: true` (solo ese campo de su fila).
//
// `quitados` (opcional): ejercicios que la práctica tenía y ya no tiene. El
// progreso se guarda por posición (lista `ej`, en el navegador y en la nube),
// así que una lista guardada antes del cambio no casa con los ejercicios de
// ahora. `{ antes: 3, posiciones: [1] }` dice que la práctica tenía 3
// ejercicios y se quitó el 1 (empezando en 1). `adaptarProgreso` (abajo) quita
// esas posiciones de toda lista que tenga exactamente `antes` elementos, y
// todo lo que lee un `ej` guardado pasa por ella antes de fusionar o contar.
// Un ejercicio nuevo va siempre al final (la lista corta de antes sigue
// valiendo tal cual). OJO: si una práctica con `quitados` vuelve a tener
// `antes` ejercicios, las listas nuevas se confundirían con las viejas; antes
// de eso hay que cambiar este mecanismo (o ese ejercicio va a otra práctica).
// Fábrica: el 1, «Construye el divisor», se quitó el 2026-10-18 (tarea 76).
//
// `ocultos` (opcional): ejercicios que siguen en el código pero ya no se
// ofrecen: no salen en el menú de la práctica ni en el editor de tareas, y la
// portada y el menú cuentan la práctica como completa sin ellos. Se abren
// solo por enlace (`?ejercicio=n`), o sea desde una tarea ya mandada que los
// lleve. Es la forma de retirar un ejercicio a mitad de curso: con `quitados`
// (o bajando `nEjercicios`) las tareas guardadas que lo llevan dejarían de
// validar (`erroresTareas`) y su progreso cambiaría de significado.
// Caza el error (U2): el 3, «Nombra el error», oculto el 2026-12-16 (JL: «no me gusta»; lo lleva la tarea 4).
// Caza el error (U3): el 2, «¿Qué error es?», oculto el 2026-12-16 (JL: «elimínalo»; lo lleva la tarea 19 como ★).
// Caza el error (U4): el 1, el 2 y el 3, ocultos el 2026-12-16 (JL: mejor un tipo test con los errores típicos como
// distractores, que es el 4, nuevo). La tarea 22 (aún sin empezar) los cambia por el 4.

export const CATALOGO = [
  { id: 0, slug: 'divisores', ruta: '../divisores/', unidad: 2, nombre: { es: 'Divisor, múltiplo, divisible', en: 'Divisor, multiple, divisible' }, nEjercicios: 6, disponible: true },
  { id: 1, slug: 'semaforo', ruta: 'semaforo/', unidad: 2, nombre: { es: 'Semáforo de divisibilidad', en: 'Divisibility traffic light' }, nEjercicios: 4, disponible: true },
  { id: 2, slug: 'rectangulos', ruta: 'rectangulos/', unidad: 2, nombre: { es: 'Divisores por parejas', en: 'Divisors in pairs' }, nEjercicios: 3, disponible: true },
  { id: 3, slug: 'recta', ruta: 'recta/', unidad: 2, nombre: { es: 'Múltiplos y divisores en la recta', en: 'Multiples and divisors on the number line' }, nEjercicios: 3, disponible: true },
  { id: 4, slug: 'criba', ruta: 'criba/', unidad: 2, nombre: { es: 'Criba y números primos', en: 'Sieve and prime numbers' }, nEjercicios: 3, disponible: true },
  { id: 5, slug: 'arbol', ruta: 'arbol/', unidad: 2, nombre: { es: 'Árbol de factores', en: 'Factor tree' }, nEjercicios: 3, disponible: true },
  { id: 6, slug: 'divisiones', ruta: 'divisiones/', unidad: 2, nombre: { es: 'Divisiones sucesivas', en: 'Repeated division' }, nEjercicios: 3, disponible: true },
  { id: 7, slug: 'fabrica', ruta: 'fabrica/', unidad: 2, nombre: { es: 'Fábrica de divisores', en: 'Divisor factory' }, nEjercicios: 2, quitados: { antes: 3, posiciones: [1] }, disponible: true },
  { id: 8, slug: 'venn', ruta: 'venn/', unidad: 2, nombre: { es: 'm.c.d. y m.c.m. con factores primos', en: 'GCD and LCM with prime factors' }, nEjercicios: 4, disponible: true },
  { id: 9, slug: 'imposibles', ruta: 'imposibles/', unidad: 2, nombre: { es: 'Detector de imposibles', en: 'Impossible answers' }, nEjercicios: 3, disponible: true },
  { id: 10, slug: 'clasificador', ruta: 'clasificador/', unidad: 2, nombre: { es: '¿m.c.d. o m.c.m.?', en: 'GCD or LCM?' }, nEjercicios: 3, disponible: true },
  { id: 11, slug: 'reloj', ruta: 'reloj/', unidad: 2, nombre: { es: 'Reloj de coincidencias', en: 'Coincidence clock' }, nEjercicios: 3, disponible: true },
  { id: 12, slug: 'baldosas', ruta: 'baldosas/', unidad: 2, nombre: { es: 'Baldosas y cuerdas', en: 'Tiles and ropes' }, nEjercicios: 3, disponible: true },
  { id: 13, slug: 'errores', ruta: 'errores/', unidad: 2, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 3, ocultos: [3], disponible: true },
  { id: 14, slug: 'leelo', ruta: 'leelo/', unidad: 2, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 3, disponible: true },
  { id: 15, slug: 'factorizaciones', ruta: 'factorizaciones/', unidad: 2, nombre: { es: 'Operar con factorizaciones', en: 'Working with factorisations' }, nEjercicios: 3, disponible: true },
  { id: 16, slug: 'parentesis', ruta: 'parentesis/', unidad: 1, nombre: { es: 'Coloca los paréntesis', en: 'Place the brackets' }, nEjercicios: 4, disponible: true },
  { id: 17, slug: 'jerarquia', ruta: 'jerarquia/', unidad: 1, nombre: { es: '¿Qué se hace primero?', en: 'What comes first?' }, nEjercicios: 4, disponible: true },
  { id: 18, slug: 'exponente', ruta: 'exponente/', unidad: 1, nombre: { es: 'El exponente y su base', en: 'The index and its base' }, nEjercicios: 3, disponible: true },
  { id: 19, slug: 'raiz', ruta: 'raiz/', unidad: 1, nombre: { es: 'Raíz cuadrada con cuadrados', en: 'Square roots with squares' }, nEjercicios: 3, disponible: true },
  { id: 20, slug: 'division', ruta: 'division/', unidad: 1, nombre: { es: 'División entera: cajas y resto', en: 'Division with remainder: boxes' }, nEjercicios: 4, disponible: true },
  { id: 21, slug: 'expresion', ruta: 'expresion/', unidad: 1, nombre: { es: 'Del enunciado a la expresión', en: 'From words to expression' }, nEjercicios: 3, disponible: true },
  { id: 22, slug: 'redondeo', ruta: 'redondeo/', unidad: 1, nombre: { es: 'Redondeo y estimación', en: 'Rounding and estimating' }, nEjercicios: 3, disponible: true },
  { id: 23, slug: 'constructor', ruta: 'constructor/', unidad: 1, nombre: { es: 'Constructor de números', en: 'Number builder' }, nEjercicios: 3, disponible: true },
  { id: 24, slug: 'distributiva', ruta: 'distributiva/', unidad: 1, nombre: { es: 'Distributiva con rectángulos', en: 'Distributive property with rectangles' }, nEjercicios: 3, disponible: true },
  { id: 25, slug: 'potencias10', ruta: 'potencias10/', unidad: 1, nombre: { es: 'Potencias de 10 y números grandes', en: 'Powers of 10 and big numbers' }, nEjercicios: 3, disponible: true },
  { id: 26, slug: 'dictado', ruta: 'dictado/', unidad: 1, nombre: { es: 'Dictado de números', en: 'Number dictation' }, nEjercicios: 3, disponible: true },
  { id: 27, slug: 'mental', ruta: 'mental/', unidad: 1, nombre: { es: 'Cálculo mental con estrategia', en: 'Mental maths strategies' }, nEjercicios: 2, disponible: true },
  { id: 28, slug: 'especiales', ruta: 'especiales/', unidad: 1, nombre: { es: 'Potencias especiales: ¿verdadero o falso?', en: 'Special powers: true or false?' }, nEjercicios: 2, disponible: true },
  { id: 29, slug: 'errores1', ruta: 'errores1/', unidad: 1, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [3], disponible: true },
  { id: 30, slug: 'propiedades', ruta: 'propiedades/', unidad: 1, nombre: { es: 'Propiedades de las potencias (ampliación)', en: 'Laws of indices (extension)' }, nEjercicios: 3, disponible: true },
  { id: 32, slug: 'por-primos', ruta: 'por-primos/', unidad: 2, nombre: { es: 'Multiplica y divide por primos', en: 'Multiply and divide by primes' }, nEjercicios: 5, disponible: true },
  // El slug se queda (es la clave del progreso guardado y de las tareas); la carpeta y la URL, sin Pablo desde el 27-10.
  { id: 46, slug: 'fichas-de-pablo', ruta: 'fichas-del-parchis/', unidad: 2, nombre: { es: 'Las fichas del parchís', en: 'Ludo counters' }, nEjercicios: 8, disponible: true },
  // Reto de la unidad 2 (PU2, tarea 206): se escribe sin publicar; la publica la 207.
  { id: 83, slug: 'tabla-propiedades', ruta: 'tabla-propiedades/', unidad: 2, nombre: { es: 'Tabla de propiedades (reto)', en: 'Properties table (challenge)' }, nEjercicios: 1, disponible: true },
  // Unidad 3, Integers (PU2, tareas 80-91; filas puestas por la 79 el 2026-10-25, con un esqueleto en
  // cada carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de la semana (93-96).
  { id: 33, slug: 'termometro', ruta: 'termometro/', unidad: 3, nombre: { es: 'La recta y el termómetro', en: 'The number line and the thermometer' }, nEjercicios: 5, disponible: true },
  { id: 34, slug: 'opuestos', ruta: 'opuestos/', unidad: 3, nombre: { es: 'Opuesto y valor absoluto', en: 'Opposite and absolute value' }, nEjercicios: 4, disponible: true },
  { id: 35, slug: 'situaciones', ruta: 'situaciones/', unidad: 3, nombre: { es: 'Enteros en la vida real', en: 'Integers in real life' }, nEjercicios: 3, disponible: true },
  { id: 36, slug: 'saltos', ruta: 'saltos/', unidad: 3, nombre: { es: 'Sumas y restas con saltos', en: 'Adding and subtracting with jumps' }, nEjercicios: 5, disponible: true },
  { id: 37, slug: 'dos-signos', ruta: 'dos-signos/', unidad: 3, nombre: { es: 'Dos signos seguidos', en: 'Two signs in a row' }, nEjercicios: 4, disponible: true },
  { id: 38, slug: 'signos-producto', ruta: 'signos-producto/', unidad: 3, nombre: { es: 'La regla de los signos', en: 'The rule of signs' }, nEjercicios: 5, disponible: true },
  { id: 39, slug: 'potencias-enteros', ruta: 'potencias-enteros/', unidad: 3, nombre: { es: 'Productos y potencias con signo', en: 'Signs in products and powers' }, nEjercicios: 4, disponible: true },
  { id: 40, slug: 'jerarquia-enteros', ruta: 'jerarquia-enteros/', unidad: 3, nombre: { es: '¿Qué se hace primero? Con enteros', en: 'What comes first? With integers' }, nEjercicios: 4, disponible: true },
  { id: 41, slug: 'parentesis-enteros', ruta: 'parentesis-enteros/', unidad: 3, nombre: { es: 'Paréntesis y corchetes', en: 'Brackets' }, nEjercicios: 5, disponible: true },
  // Coloca los paréntesis con enteros (PU2: fila y esqueleto de la 199, sobre `_comun/parentesis-motor.js`; la escribe la 200 y la publica la 203).
  { id: 80, slug: 'coloca-enteros', ruta: 'coloca-enteros/', unidad: 3, nombre: { es: 'Coloca los paréntesis. Con enteros', en: 'Place the brackets: with integers' }, nEjercicios: 3, disponible: true },
  { id: 42, slug: 'errores3', ruta: 'errores3/', unidad: 3, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 3, ocultos: [2], disponible: true },
  { id: 43, slug: 'variacion', ruta: 'variacion/', unidad: 3, nombre: { es: 'Subidas, bajadas y diferencias', en: 'Rises, falls and differences' }, nEjercicios: 5, disponible: true },
  { id: 44, slug: 'leelo3', ruta: 'leelo3/', unidad: 3, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Ortografía española (2026-10-23): no es de Matemáticas. Un ejercicio ★ en cada tarea
  // semanal desde la U3 (decisión de Juan Luis; el reparto por semanas, en
  // apuntes-1eso-bilingue/comun/CALENDARIO-CURSO-2026-27.md). `unidad: 3` ya no decide nada en
  // la portada (manda `seccion`); `transversal` hace que en las tareas de otras unidades no salga
  // como «repaso U3». El 45 porque del 33 al 44 son de la unidad 3 (PU2, tareas 79-91).
  //
  // `seccion` (opcional; desde el 2026-11-03, tarea 134): la práctica no sale en la sección de su
  // unidad sino en una sección propia de la portada (ver SECCIONES, más abajo). La ortografía son
  // diez prácticas («bloques»): la 45, «lo más frecuente», las 64-68, una por tema, y desde el
  // 2026-12-01 las 99-102 (verbos, textos y las dos de gramática). Son bloques
  // separados y no ejercicios nuevos de la 45 porque el progreso se guarda por posición y las
  // tareas citan `['ortografia', n]`: en una práctica, lo nuevo solo podría ir al final.
  { id: 45, slug: 'ortografia', ruta: 'ortografia/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: lo más frecuente', en: 'Spanish spelling: the most frequent slips' }, nEjercicios: 11, disponible: true },
  // Los bloques nuevos (PU2, tareas 135-139; filas y esqueletos puestos por la 134). Cada uno pone
  // su `disponible: true` cuando lo publique su tarea de revisión (140-142).
  { id: 64, slug: 'ortografia-tildes', ruta: 'ortografia-tildes/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: las tildes', en: 'Spanish spelling: accents' }, nEjercicios: 4, disponible: true },
  { id: 65, slug: 'ortografia-letras', ruta: 'ortografia-letras/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: las letras', en: 'Spanish spelling: letters' }, nEjercicios: 6, disponible: true },
  { id: 66, slug: 'ortografia-puntuacion', ruta: 'ortografia-puntuacion/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: puntuación y mayúsculas', en: 'Spanish spelling: punctuation and capitals' }, nEjercicios: 4, disponible: true },
  { id: 67, slug: 'ortografia-palabras', ruta: 'ortografia-palabras/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: palabras que se confunden', en: 'Spanish spelling: confusable words' }, nEjercicios: 3, disponible: true },
  { id: 68, slug: 'ortografia-ampliacion', ruta: 'ortografia-ampliacion/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: ampliación', en: 'Spanish spelling: going further' }, nEjercicios: 4, disponible: true },
  // La segunda ampliación, con gramática (PU2, tareas 246-249; filas y esqueletos puestos por la 245 el
  // 2026-12-01). La gramática va en bloques propios (`gramatica-*`) de la misma sección. Las publican
  // la 250 (99 y 101) y la 251 (100 y 102).
  { id: 99, slug: 'ortografia-verbos', ruta: 'ortografia-verbos/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: los verbos', en: 'Spanish spelling: verbs' }, nEjercicios: 7, disponible: true },
  { id: 100, slug: 'ortografia-textos', ruta: 'ortografia-textos/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Ortografía: corrige el texto', en: 'Spanish spelling: fix the text' }, nEjercicios: 4, disponible: true },
  { id: 101, slug: 'gramatica-concordancia', ruta: 'gramatica-concordancia/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Gramática: la concordancia', en: 'Spanish grammar: agreement' }, nEjercicios: 4, disponible: true },
  { id: 102, slug: 'gramatica-usos', ruta: 'gramatica-usos/', unidad: 3, transversal: true, seccion: 'ortografia', nombre: { es: 'Gramática: así se dice', en: 'Spanish grammar: say it right' }, nEjercicios: 4, disponible: true },
  // Unidad 4, Fractions (PU2, tareas 99-108; filas puestas por la 98 el 2026-10-26, con un esqueleto en
  // cada carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de la semana (109-111).
  { id: 47, slug: 'que-fraccion', ruta: 'que-fraccion/', unidad: 4, nombre: { es: '¿Qué fracción es?', en: 'What fraction is it?' }, nEjercicios: 4, disponible: true },
  { id: 48, slug: 'equivalentes', ruta: 'equivalentes/', unidad: 4, nombre: { es: 'Fracciones equivalentes', en: 'Equivalent fractions' }, nEjercicios: 4, disponible: true },
  { id: 49, slug: 'simplifica', ruta: 'simplifica/', unidad: 4, nombre: { es: 'Simplifica', en: 'Simplify' }, nEjercicios: 3, disponible: true },
  { id: 50, slug: 'compara', ruta: 'compara/', unidad: 4, nombre: { es: 'Compara y ordena', en: 'Compare and order' }, nEjercicios: 4, disponible: true },
  { id: 51, slug: 'fraccion-de', ruta: 'fraccion-de/', unidad: 4, nombre: { es: 'La fracción de una cantidad', en: 'A fraction of a quantity' }, nEjercicios: 5, disponible: true },
  { id: 52, slug: 'suma-resta', ruta: 'suma-resta/', unidad: 4, nombre: { es: 'Suma y resta', en: 'Adding and subtracting' }, nEjercicios: 5, disponible: true },
  { id: 53, slug: 'multiplica-divide', ruta: 'multiplica-divide/', unidad: 4, nombre: { es: 'Multiplica y divide', en: 'Multiply and divide' }, nEjercicios: 5, disponible: true },
  { id: 54, slug: 'combinadas-fracciones', ruta: 'combinadas-fracciones/', unidad: 4, nombre: { es: '¿Qué se hace primero? Con fracciones', en: 'What comes first? With fractions' }, nEjercicios: 3, disponible: true },
  // Coloca los paréntesis con fracciones (PU2: fila y esqueleto de la 199; la escribe la 201 y la publica la 204).
  { id: 81, slug: 'coloca-fracciones', ruta: 'coloca-fracciones/', unidad: 4, nombre: { es: 'Coloca los paréntesis. Con fracciones', en: 'Place the brackets: with fractions' }, nEjercicios: 3, disponible: true },
  { id: 55, slug: 'errores4', ruta: 'errores4/', unidad: 4, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [1, 2, 3], disponible: true },
  { id: 56, slug: 'leelo4', ruta: 'leelo4/', unidad: 4, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Unidad 5, Decimals (PU2, tareas 123-129; filas puestas por la 122 el 2026-11-05, con un esqueleto en
  // cada carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de la semana (130-131).
  { id: 57, slug: 'lee-decimales', ruta: 'lee-decimales/', unidad: 5, nombre: { es: 'Lee y escribe decimales', en: 'Read and write decimals' }, nEjercicios: 4, disponible: true },
  { id: 58, slug: 'compara-decimales', ruta: 'compara-decimales/', unidad: 5, nombre: { es: 'Compara, ordena y redondea', en: 'Compare, order and round' }, nEjercicios: 4, disponible: true },
  { id: 59, slug: 'suma-resta-decimales', ruta: 'suma-resta-decimales/', unidad: 5, nombre: { es: 'Suma y resta decimales', en: 'Add and subtract decimals' }, nEjercicios: 4, disponible: true },
  { id: 60, slug: 'multiplica-divide-decimales', ruta: 'multiplica-divide-decimales/', unidad: 5, nombre: { es: 'Multiplica y divide decimales', en: 'Multiply and divide decimals' }, nEjercicios: 7, disponible: true },
  // Coloca los paréntesis con decimales (PU2: fila y esqueleto de la 199; la escribe la 202 y la publica la 204).
  { id: 82, slug: 'coloca-decimales', ruta: 'coloca-decimales/', unidad: 5, nombre: { es: 'Coloca los paréntesis. Con decimales', en: 'Place the brackets: with decimals' }, nEjercicios: 3, disponible: true },
  { id: 61, slug: 'fraccion-decimal', ruta: 'fraccion-decimal/', unidad: 5, nombre: { es: 'De fracción a decimal y vuelta', en: 'Fractions and decimals' }, nEjercicios: 4, disponible: true },
  { id: 62, slug: 'errores5', ruta: 'errores5/', unidad: 5, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [1, 2, 3], disponible: true },
  { id: 63, slug: 'leelo5', ruta: 'leelo5/', unidad: 5, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Unidad 6, Algebra (PU2, tareas 145-155; filas puestas por la 144 el 2026-11-08, con un esqueleto en
  // cada carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de la semana (156-159).
  { id: 69, slug: 'traduce', ruta: 'traduce/', unidad: 6, nombre: { es: 'Del enunciado al álgebra', en: 'From words to algebra' }, nEjercicios: 4, disponible: true },
  { id: 70, slug: 'valor-numerico', ruta: 'valor-numerico/', unidad: 6, nombre: { es: 'Valor numérico', en: 'Evaluate' }, nEjercicios: 4, disponible: true },
  { id: 71, slug: 'terminos-semejantes', ruta: 'terminos-semejantes/', unidad: 6, nombre: { es: 'Términos semejantes', en: 'Like terms' }, nEjercicios: 4, disponible: true },
  { id: 72, slug: 'es-solucion', ruta: 'es-solucion/', unidad: 6, nombre: { es: '¿Es solución?', en: 'Is it a solution?' }, nEjercicios: 4, disponible: true },
  { id: 73, slug: 'transposicion', ruta: 'transposicion/', unidad: 6, nombre: { es: 'Pasa al otro lado', en: 'Move it across' }, nEjercicios: 5, disponible: true },
  { id: 74, slug: 'resuelve', ruta: 'resuelve/', unidad: 6, nombre: { es: 'Resuelve', en: 'Solve it' }, nEjercicios: 5, disponible: true },
  { id: 75, slug: 'parentesis-algebra', ruta: 'parentesis-algebra/', unidad: 6, nombre: { es: 'Paréntesis', en: 'Brackets' }, nEjercicios: 4, disponible: true },
  { id: 76, slug: 'denominadores', ruta: 'denominadores/', unidad: 6, nombre: { es: 'Quita denominadores', en: 'Clear the fractions' }, nEjercicios: 4, disponible: true },
  { id: 77, slug: 'problemas-ecuaciones', ruta: 'problemas-ecuaciones/', unidad: 6, nombre: { es: 'Problemas con ecuaciones', en: 'Word problems' }, nEjercicios: 7, disponible: true },
  { id: 78, slug: 'errores6', ruta: 'errores6/', unidad: 6, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [1, 2, 3], disponible: true },
  { id: 79, slug: 'leelo6', ruta: 'leelo6/', unidad: 6, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Unidad 7, Proportionality and percentages (PU2, tareas 212-226; filas puestas por la 211 el 2026-11-19, con un
  // esqueleto en cada carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de publicación (227-231).
  // `unidades` (95) depende del acta de la 02 de la U7 (punto n): si manda las unidades de medida a la U8, no se publica.
  { id: 84, slug: 'razones', ruta: 'razones/', unidad: 7, nombre: { es: 'Razones y proporciones', en: 'Ratios and proportions' }, nEjercicios: 4, disponible: true },
  { id: 85, slug: 'tabla-proporcional', ruta: 'tabla-proporcional/', unidad: 7, nombre: { es: 'Tablas de proporcionalidad', en: 'Proportion tables' }, nEjercicios: 4, disponible: true },
  { id: 86, slug: 'regla-de-tres', ruta: 'regla-de-tres/', unidad: 7, nombre: { es: 'Problemas de proporcionalidad directa', en: 'Direct proportion problems' }, nEjercicios: 4, disponible: true },
  { id: 87, slug: 'inversa', ruta: 'inversa/', unidad: 7, nombre: { es: 'Proporcionalidad inversa', en: 'Inverse proportion' }, nEjercicios: 4, disponible: true },
  { id: 88, slug: 'directa-o-inversa', ruta: 'directa-o-inversa/', unidad: 7, nombre: { es: '¿Directa, inversa o ninguna?', en: 'Direct, inverse or neither?' }, nEjercicios: 3, disponible: true },
  { id: 89, slug: 'repartos', ruta: 'repartos/', unidad: 7, nombre: { es: 'Repartos proporcionales', en: 'Sharing in a ratio' }, nEjercicios: 4, disponible: true },
  { id: 90, slug: 'tres-escrituras', ruta: 'tres-escrituras/', unidad: 7, nombre: { es: 'Porcentaje, fracción y decimal', en: 'Percentage, fraction, decimal' }, nEjercicios: 4, disponible: true },
  { id: 91, slug: 'tanto-por-ciento', ruta: 'tanto-por-ciento/', unidad: 7, nombre: { es: 'El tanto por ciento de una cantidad', en: 'Percentage of an amount' }, nEjercicios: 4, disponible: true },
  { id: 92, slug: 'que-porcentaje', ruta: 'que-porcentaje/', unidad: 7, nombre: { es: '¿Qué porcentaje? ¿De cuánto?', en: 'What percentage? Of how much?' }, nEjercicios: 4, disponible: true },
  { id: 93, slug: 'descuentos', ruta: 'descuentos/', unidad: 7, nombre: { es: 'Descuentos y aumentos', en: 'Discounts and increases' }, nEjercicios: 5, disponible: true },
  { id: 94, slug: 'escalas', ruta: 'escalas/', unidad: 7, nombre: { es: 'Escalas', en: 'Scales' }, nEjercicios: 4, disponible: true },
  { id: 95, slug: 'unidades', ruta: 'unidades/', unidad: 7, nombre: { es: 'Cambia de unidad', en: 'Converting units' }, nEjercicios: 5, disponible: true },
  { id: 96, slug: 'problemas-proporcion', ruta: 'problemas-proporcion/', unidad: 7, nombre: { es: 'Problemas de toda la unidad', en: 'Mixed problems' }, nEjercicios: 5, disponible: true },
  { id: 97, slug: 'errores7', ruta: 'errores7/', unidad: 7, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [1, 2, 3], disponible: true },
  { id: 98, slug: 'leelo7', ruta: 'leelo7/', unidad: 7, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Unidad 8, Geometry (PU2, tareas 258-270; filas puestas por la 257 el 2026-12-08, con un esqueleto en cada
  // carpeta). Cada una pone su `disponible: true` cuando la publique su tarea de publicación (271-276).
  { id: 103, slug: 'clasifica-angulo', ruta: 'clasifica-angulo/', unidad: 8, nombre: { es: 'Clasifica el ángulo', en: 'Classify the angle' }, nEjercicios: 3, disponible: true },
  { id: 104, slug: 'angulo-que-falta', ruta: 'angulo-que-falta/', unidad: 8, nombre: { es: 'El ángulo que falta', en: 'The missing angle' }, nEjercicios: 4, disponible: true },
  { id: 105, slug: 'unidades-superficie', ruta: 'unidades-superficie/', unidad: 8, nombre: { es: 'Unidades de superficie', en: 'Units of area' }, nEjercicios: 4, disponible: true },
  { id: 106, slug: 'perimetro-o-area', ruta: 'perimetro-o-area/', unidad: 8, nombre: { es: '¿Perímetro o área?', en: 'Perimeter or area?' }, nEjercicios: 3, disponible: true },
  { id: 107, slug: 'hipotenusa-o-cateto', ruta: 'hipotenusa-o-cateto/', unidad: 8, nombre: { es: '¿Hipotenusa o cateto?', en: 'Hypotenuse or leg?' }, nEjercicios: 4, disponible: true },
  { id: 108, slug: 'pitagoras-figura', ruta: 'pitagoras-figura/', unidad: 8, nombre: { es: 'Pitágoras en la figura', en: 'Pythagoras in the shape' }, nEjercicios: 4, disponible: true },
  { id: 109, slug: 'nombra-poligono', ruta: 'nombra-poligono/', unidad: 8, nombre: { es: 'Nombra el polígono', en: 'Name the polygon' }, nEjercicios: 3, disponible: true },
  { id: 110, slug: 'nombre-mas-preciso', ruta: 'nombre-mas-preciso/', unidad: 8, nombre: { es: 'El nombre más preciso', en: 'The most precise name' }, nEjercicios: 5, disponible: true },
  { id: 111, slug: 'elementos-circunferencia', ruta: 'elementos-circunferencia/', unidad: 8, nombre: { es: 'Elementos de la circunferencia', en: 'Parts of a circle' }, nEjercicios: 3, disponible: false },
  { id: 112, slug: 'que-movimiento', ruta: 'que-movimiento/', unidad: 8, nombre: { es: '¿Qué movimiento es?', en: 'Which transformation?' }, nEjercicios: 3, disponible: false },
  { id: 113, slug: 'cuenta-ejes', ruta: 'cuenta-ejes/', unidad: 8, nombre: { es: 'Cuenta los ejes', en: 'Count the lines of symmetry' }, nEjercicios: 3, disponible: false },
  { id: 114, slug: 'errores8', ruta: 'errores8/', unidad: 8, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, ocultos: [1, 2, 3], disponible: true },
  { id: 115, slug: 'leelo8', ruta: 'leelo8/', unidad: 8, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: true },
  // Repaso de todo (2026-12-26, pedida por Juan Luis): el ejercicio n, para después del examen final de la unidad n,
  // repasa las unidades 1 a n con el mismo peso. No es de ninguna unidad: sección propia de la portada, y `transversal`
  // para que en una tarea semanal no salga como «repaso U1».
  { id: 116, slug: 'repaso', ruta: 'repaso/', unidad: 1, transversal: true, seccion: 'repaso', nombre: { es: 'Repaso de todo', en: 'Review of everything' }, nEjercicios: 8, disponible: true },
  // Prácticas de 2.º (reparto P2E, ficha 07; plan en docs/practicas-2eso.md §4). Todas ocultas hasta la ficha 84; la unidad es la 21-29 de UNIDADES_2.
  { id: 117, slug: '2e-combinadas-enteros', ruta: '2e-combinadas-enteros/', unidad: 21, nombre: { es: 'Combinadas con enteros', en: 'Mixed calculations with integers' }, nEjercicios: 4, disponible: false },
  { id: 118, slug: '2e-potencias', ruta: '2e-potencias/', unidad: 21, nombre: { es: 'Potencias y sus propiedades', en: 'Powers and their laws' }, nEjercicios: 4, disponible: false },
  { id: 119, slug: '2e-raices', ruta: '2e-raices/', unidad: 21, nombre: { es: 'Raíces cuadradas', en: 'Square roots' }, nEjercicios: 5, disponible: false },
  { id: 120, slug: '2e-fracciones-signo', ruta: '2e-fracciones-signo/', unidad: 22, nombre: { es: 'Operaciones con fracciones', en: 'Operations with fractions' }, nEjercicios: 4, disponible: false },
  { id: 121, slug: '2e-combinadas-fracciones', ruta: '2e-combinadas-fracciones/', unidad: 22, nombre: { es: 'Combinadas y potencias de fracciones', en: 'Mixed calculations and powers of fractions' }, nEjercicios: 4, disponible: false },
  { id: 122, slug: '2e-decimales', ruta: '2e-decimales/', unidad: 22, nombre: { es: 'Operaciones con decimales', en: 'Operations with decimals' }, nEjercicios: 4, disponible: false },
  { id: 123, slug: '2e-recta-y-orden', ruta: '2e-recta-y-orden/', unidad: 22, nombre: { es: 'Ordenar y situar en la recta', en: 'Ordering and the number line' }, nEjercicios: 4, disponible: false },
  { id: 124, slug: '2e-problemas-fracciones', ruta: '2e-problemas-fracciones/', unidad: 22, nombre: { es: 'Problemas con fracciones y decimales', en: 'Problems with fractions and decimals' }, nEjercicios: 3, disponible: false },
  { id: 125, slug: '2e-magnitudes', ruta: '2e-magnitudes/', unidad: 23, nombre: { es: '¿Directa, inversa o ninguna?', en: 'Direct, inverse or neither?' }, nEjercicios: 3, disponible: false },
  { id: 126, slug: '2e-proporcionalidad', ruta: '2e-proporcionalidad/', unidad: 23, nombre: { es: 'Problemas de proporcionalidad', en: 'Proportion problems' }, nEjercicios: 4, disponible: false },
  { id: 127, slug: '2e-porcentajes', ruta: '2e-porcentajes/', unidad: 23, nombre: { es: 'Porcentajes', en: 'Percentages' }, nEjercicios: 4, disponible: false },
  { id: 128, slug: '2e-variaciones', ruta: '2e-variaciones/', unidad: 23, nombre: { es: 'Aumentos y disminuciones', en: 'Percentage increase and decrease' }, nEjercicios: 4, disponible: false },
  { id: 129, slug: '2e-lenguaje-algebraico', ruta: '2e-lenguaje-algebraico/', unidad: 24, nombre: { es: 'Lenguaje algebraico', en: 'Algebraic language' }, nEjercicios: 4, disponible: false },
  { id: 130, slug: '2e-identidades-notables', ruta: '2e-identidades-notables/', unidad: 24, nombre: { es: 'Identidades notables', en: 'Special products' }, nEjercicios: 3, disponible: false },
  { id: 131, slug: '2e-ecuaciones', ruta: '2e-ecuaciones/', unidad: 24, nombre: { es: 'Ecuaciones de primer grado', en: 'Linear equations' }, nEjercicios: 4, disponible: false },
  { id: 132, slug: '2e-problemas-ecuaciones', ruta: '2e-problemas-ecuaciones/', unidad: 24, nombre: { es: 'Problemas con ecuaciones', en: 'Problems with equations' }, nEjercicios: 4, disponible: false },
  { id: 133, slug: '2e-segundo-grado', ruta: '2e-segundo-grado/', unidad: 24, nombre: { es: 'Ecuaciones de segundo grado', en: 'Quadratic equations' }, nEjercicios: 4, disponible: false },
  { id: 134, slug: '2e-dos-incognitas', ruta: '2e-dos-incognitas/', unidad: 25, nombre: { es: 'Ecuaciones con dos incógnitas', en: 'Equations in two unknowns' }, nEjercicios: 3, disponible: false },
  { id: 135, slug: '2e-metodos-sistemas', ruta: '2e-metodos-sistemas/', unidad: 25, nombre: { es: 'Métodos de resolución', en: 'Solving methods' }, nEjercicios: 5, disponible: false },
  { id: 136, slug: '2e-sistema-grafico', ruta: '2e-sistema-grafico/', unidad: 25, nombre: { es: 'Sistemas gráficos', en: 'Solving systems graphically' }, nEjercicios: 3, disponible: false },
  { id: 137, slug: '2e-problemas-sistemas', ruta: '2e-problemas-sistemas/', unidad: 25, nombre: { es: 'Problemas con sistemas', en: 'Problems with systems' }, nEjercicios: 3, disponible: false },
  { id: 138, slug: '2e-coordenadas', ruta: '2e-coordenadas/', unidad: 26, nombre: { es: 'Coordenadas y funciones', en: 'Coordinates and functions' }, nEjercicios: 4, disponible: false },
  { id: 139, slug: '2e-lee-la-grafica', ruta: '2e-lee-la-grafica/', unidad: 26, nombre: { es: 'Lee la gráfica', en: 'Read the graph' }, nEjercicios: 4, disponible: false },
  { id: 140, slug: '2e-crecimiento', ruta: '2e-crecimiento/', unidad: 26, nombre: { es: 'Crecimiento, máximos y mínimos', en: 'Increasing, maximum and minimum' }, nEjercicios: 4, disponible: false },
  { id: 141, slug: '2e-funcion-lineal', ruta: '2e-funcion-lineal/', unidad: 26, nombre: { es: 'Función lineal y afín', en: 'Linear functions' }, nEjercicios: 4, disponible: false },
  { id: 142, slug: '2e-rectas-y-modelos', ruta: '2e-rectas-y-modelos/', unidad: 26, nombre: { es: 'Rectas y modelos', en: 'Lines and models' }, nEjercicios: 3, disponible: false },
  { id: 143, slug: '2e-pitagoras', ruta: '2e-pitagoras/', unidad: 27, nombre: { es: 'Teorema de Pitágoras', en: 'Pythagoras\' theorem' }, nEjercicios: 4, disponible: false },
  { id: 144, slug: '2e-areas', ruta: '2e-areas/', unidad: 27, nombre: { es: 'Áreas y perímetros', en: 'Area and perimeter' }, nEjercicios: 4, disponible: false },
  { id: 145, slug: '2e-semejanza', ruta: '2e-semejanza/', unidad: 27, nombre: { es: 'Semejanza y Tales', en: 'Similarity and Thales' }, nEjercicios: 5, disponible: false },
  { id: 146, slug: '2e-poliedros', ruta: '2e-poliedros/', unidad: 28, nombre: { es: 'Poliedros y cuerpos', en: 'Polyhedra and solids' }, nEjercicios: 4, disponible: false },
  { id: 147, slug: '2e-areas-cuerpos', ruta: '2e-areas-cuerpos/', unidad: 28, nombre: { es: 'Áreas de cuerpos', en: 'Surface area' }, nEjercicios: 5, disponible: false },
  { id: 148, slug: '2e-volumenes', ruta: '2e-volumenes/', unidad: 28, nombre: { es: 'Volúmenes', en: 'Volume' }, nEjercicios: 5, disponible: false },
  { id: 149, slug: '2e-capacidad', ruta: '2e-capacidad/', unidad: 28, nombre: { es: 'Volumen y capacidad', en: 'Volume and capacity' }, nEjercicios: 4, disponible: false },
  { id: 150, slug: '2e-poblacion-y-variables', ruta: '2e-poblacion-y-variables/', unidad: 29, nombre: { es: 'Población, muestra y variables', en: 'Population, sample and variables' }, nEjercicios: 3, disponible: false },
  { id: 151, slug: '2e-frecuencias', ruta: '2e-frecuencias/', unidad: 29, nombre: { es: 'Tablas de frecuencias', en: 'Frequency tables' }, nEjercicios: 4, disponible: false },
  { id: 152, slug: '2e-graficos', ruta: '2e-graficos/', unidad: 29, nombre: { es: 'Gráficos estadísticos', en: 'Statistical charts' }, nEjercicios: 5, disponible: false },
  { id: 153, slug: '2e-centralizacion', ruta: '2e-centralizacion/', unidad: 29, nombre: { es: 'Media, mediana y moda', en: 'Mean, median and mode' }, nEjercicios: 4, disponible: false },
  { id: 154, slug: '2e-analiza-los-datos', ruta: '2e-analiza-los-datos/', unidad: 29, nombre: { es: 'Analiza los datos', en: 'Analyse the data' }, nEjercicios: 4, disponible: false },
  { id: 155, slug: '2e-exponente-negativo', ruta: '2e-exponente-negativo/', unidad: 21, nombre: { es: 'Exponente cero y negativo', en: 'Zero and negative indices' }, nEjercicios: 3, disponible: false },
  { id: 156, slug: '2e-notacion-cientifica', ruta: '2e-notacion-cientifica/', unidad: 21, nombre: { es: 'Notación científica', en: 'Standard form' }, nEjercicios: 5, disponible: false },
  { id: 157, slug: '2e-decimales-periodicos', ruta: '2e-decimales-periodicos/', unidad: 22, nombre: { es: 'Decimales periódicos', en: 'Recurring decimals' }, nEjercicios: 4, disponible: false },
  { id: 158, slug: '2e-aproximacion', ruta: '2e-aproximacion/', unidad: 22, nombre: { es: 'Redondeo y error', en: 'Rounding and error' }, nEjercicios: 4, disponible: false },
  { id: 159, slug: '2e-repartos-y-escalas', ruta: '2e-repartos-y-escalas/', unidad: 23, nombre: { es: 'Repartos, escalas y velocidad', en: 'Sharing, scales and speed' }, nEjercicios: 4, disponible: false },
  { id: 160, slug: '2e-compras-y-facturas', ruta: '2e-compras-y-facturas/', unidad: 23, nombre: { es: 'Compras, divisas y facturas', en: 'Shopping, currency and bills' }, nEjercicios: 4, disponible: false },
  { id: 161, slug: '2e-monomios', ruta: '2e-monomios/', unidad: 24, nombre: { es: 'Valor numérico y monomios', en: 'Substitution and monomials' }, nEjercicios: 4, disponible: false },
  { id: 162, slug: '2e-polinomios', ruta: '2e-polinomios/', unidad: 24, nombre: { es: 'Polinomios', en: 'Polynomials' }, nEjercicios: 5, disponible: false },
  { id: 163, slug: '2e-segundo-grado-problemas', ruta: '2e-segundo-grado-problemas/', unidad: 24, nombre: { es: 'Más segundo grado', en: 'More quadratics' }, nEjercicios: 3, disponible: false },
  { id: 164, slug: '2e-algoritmos-y-patrones', ruta: '2e-algoritmos-y-patrones/', unidad: 24, nombre: { es: 'Patrones y algoritmos', en: 'Patterns and algorithms' }, nEjercicios: 4, disponible: false },
  { id: 165, slug: '2e-parabolas', ruta: '2e-parabolas/', unidad: 26, nombre: { es: 'Parábolas', en: 'Parabolas' }, nEjercicios: 4, disponible: false },
  { id: 166, slug: '2e-angulos-y-triangulos', ruta: '2e-angulos-y-triangulos/', unidad: 27, nombre: { es: 'Ángulos de polígonos y triángulos', en: 'Polygon angles and triangles' }, nEjercicios: 3, disponible: false },
  { id: 167, slug: '2e-medir-y-localizar', ruta: '2e-medir-y-localizar/', unidad: 27, nombre: { es: 'Medir y localizar', en: 'Measure and locate' }, nEjercicios: 5, disponible: false },
  { id: 168, slug: '2e-movimientos', ruta: '2e-movimientos/', unidad: 27, nombre: { es: 'Movimientos en el plano', en: 'Transformations' }, nEjercicios: 5, disponible: false },
  { id: 169, slug: '2e-desarrollos-y-vistas', ruta: '2e-desarrollos-y-vistas/', unidad: 28, nombre: { es: 'Desarrollos y vistas', en: 'Nets and views' }, nEjercicios: 3, disponible: false },
  { id: 170, slug: '2e-leelo-ent', ruta: '2e-leelo-ent/', unidad: 21, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 171, slug: '2e-errores-ent', ruta: '2e-errores-ent/', unidad: 21, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 172, slug: '2e-leelo-frd', ruta: '2e-leelo-frd/', unidad: 22, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 173, slug: '2e-errores-frd', ruta: '2e-errores-frd/', unidad: 22, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 174, slug: '2e-leelo-pro', ruta: '2e-leelo-pro/', unidad: 23, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 175, slug: '2e-errores-pro', ruta: '2e-errores-pro/', unidad: 23, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 176, slug: '2e-leelo-alg', ruta: '2e-leelo-alg/', unidad: 24, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 177, slug: '2e-errores-alg', ruta: '2e-errores-alg/', unidad: 24, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 178, slug: '2e-leelo-sis', ruta: '2e-leelo-sis/', unidad: 25, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 179, slug: '2e-errores-sis', ruta: '2e-errores-sis/', unidad: 25, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 180, slug: '2e-leelo-fun', ruta: '2e-leelo-fun/', unidad: 26, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 181, slug: '2e-errores-fun', ruta: '2e-errores-fun/', unidad: 26, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 182, slug: '2e-leelo-geo', ruta: '2e-leelo-geo/', unidad: 27, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 183, slug: '2e-errores-geo', ruta: '2e-errores-geo/', unidad: 27, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 184, slug: '2e-leelo-cue', ruta: '2e-leelo-cue/', unidad: 28, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 185, slug: '2e-errores-cue', ruta: '2e-errores-cue/', unidad: 28, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  { id: 186, slug: '2e-leelo-est', ruta: '2e-leelo-est/', unidad: 29, nombre: { es: 'Léelo en inglés', en: 'Say it in English' }, nEjercicios: 4, disponible: false },
  { id: 187, slug: '2e-errores-est', ruta: '2e-errores-est/', unidad: 29, nombre: { es: 'Caza el error', en: 'Spot the mistake' }, nEjercicios: 4, disponible: false },
  // La plantilla es el ejemplo del contrato: funciona, pero no sale en la portada.
  { id: 31, slug: 'plantilla', ruta: 'plantilla/', unidad: null, nombre: { es: 'Práctica de plantilla', en: 'Template practice' }, nEjercicios: 2, disponible: true },
];

/** Id de la práctica de plantilla (la portada no la enseña). */
export const ID_PLANTILLA = 31;

/**
 * Las unidades del curso. `desde` ('AAAA-MM-DD') es el día en que la portada
 * pasa a tenerla por unidad actual. Las fechas de la 1 y la 2 son de relleno
 * (importan las de las unidades 3 a 8: el 16-11, el 14-12, el 18-1, el 1-2, el 1-3 y el 26-4 la portada cambia sola). Una
 * unidad sin prácticas ni tareas publicadas no sale.
 */
export const UNIDADES = [
  { n: 1, desde: '2026-09-14', titulo: { es: 'Números naturales, potencias y raíces', en: 'Natural numbers, powers and roots' } },
  { n: 2, desde: '2026-10-13', titulo: { es: 'Divisibilidad', en: 'Divisibility' } },
  { n: 3, desde: '2026-11-16', titulo: { es: 'Números enteros', en: 'Integers' } },
  { n: 4, desde: '2026-12-14', titulo: { es: 'Fracciones', en: 'Fractions' } },
  { n: 5, desde: '2027-01-18', titulo: { es: 'Números decimales', en: 'Decimals' } },
  { n: 6, desde: '2027-02-01', titulo: { es: 'Álgebra', en: 'Algebra' } },
  { n: 7, desde: '2027-03-01', titulo: { es: 'Proporcionalidad y porcentajes', en: 'Proportionality and percentages' } },
  { n: 8, desde: '2027-04-26', titulo: { es: 'Geometría', en: 'Geometry' } },
];

/**
 * Las secciones de la portada que no son una unidad (las prácticas con `seccion`). Salen debajo
 * de la unidad actual, plegadas: el alumno llega a sus ejercicios por la tarea semanal, y la
 * sección es para practicar por su cuenta. El `id` no se cambia (los navegadores lo guardan para
 * recordar si el alumno la dejó abierta); el título, «Ortografía y gramática» desde el 2026-12-01.
 * `cursos`: los cursos que la ven en su portada (P2E, tarea 03). «Repaso de todo» repasa 1.º: un alumno
 * de 2.º la tiene dentro de su bloque de 1.º (`_comun/cursos.js`), no suelta.
 */
export const SECCIONES = [
  { id: 'repaso', cursos: [1], titulo: { es: 'Repaso de todo', en: 'Review of everything' } },
  { id: 'ortografia', cursos: [1, 2], titulo: { es: 'Ortografía y gramática', en: 'Spanish spelling and grammar' } },
];

/** La unidad actual el día `hoy` ('AAAA-MM-DD'): la última cuyo `desde` ya ha llegado (o la primera, antes de empezar el curso). */
export function unidadActual(hoy, unidades = UNIDADES) {
  const llegadas = unidades.filter(u => u.desde <= hoy);
  return (llegadas.length ? llegadas[llegadas.length - 1] : unidades[0]).n;
}

/**
 * Las unidades con las fechas de un profesor: los títulos comunes de `UNIDADES`
 * (o de las del curso `curso`, ver `unidadesDe`) y el `desde` de `fechas` ([{ n, desde }],
 * lo que guarda su configuración). Una unidad sin fecha suya conserva la del curso.
 */
export function unidadesCon(fechas = [], curso = 1) {
  return unidadesDe(curso).map(u => {
    const suya = fechas.find(f => f?.n === u.n);
    return { ...u, desde: suya?.desde ?? u.desde };
  });
}

// --- Cursos: 1.º y 2.º en la misma app (reparto P2E, tarea 03; docs/diseno-curso-2eso.md) ----------
//
// El número de una unidad dice su curso: del 1 al 19, 1.º (hoy, 1-8 en `UNIDADES`, que no cambia);
// el 20, las tareas de los alumnos de 2.º con las Matemáticas de 1.º pendientes; del 21 al 29, los
// nueve temas de 2.º, con `n` fijo por tema. En general, la unidad `n` es del curso `Math.ceil(n / 20)`.
// Ni las tareas ni las prácticas llevan un campo de curso: lo dice su unidad.

/**
 * Los cursos de la app. `activo` es el interruptor: con el de 2.º apagado, todo alumno es de 1.º
 * aunque su código diga otra cosa (`marcaDelAlumno`, en `cursos.js`), y el panel no enseña nada
 * de 2.º sin `?previa=2`. Encenderlo es una tarea propia, con la firma de Juan Luis (un test lo vigila).
 */
export const CURSOS = [
  { n: 1, nombre: { es: '1.º ESO', en: '1.º ESO' }, activo: true },
  { n: 2, nombre: { es: '2.º ESO', en: '2.º ESO' }, activo: false },
];

/** Las tareas de los alumnos de 2.º con 1.º pendiente: es una unidad sin prácticas propias, solo para sus tareas. */
export const UNIDAD_PENDIENTES_1 = {
  n: 20, curso: 1, pendientes: true,
  titulo: { es: 'Matemáticas de 1.º pendientes', en: 'Pending maths from 1.º ESO' },
};

/**
 * Los nueve temas de 2.º. `n` no cambia nunca (lo citan las tareas y el catálogo); `numero` es el
 * número que se enseña y el orden de la portada, y `desde`, la fecha de comienzo. Los dos son
 * provisionales hasta que haya temporización de 2.º: entonces se cambian aquí y nada más. Una unidad
 * con `desde: null` no sale en la portada (salvo en la vista previa) mientras el profesor no le
 * ponga fecha. Los títulos en inglés son las carpetas del reparto SEG; los españoles, los de
 * `docs/inventario-2eso.md`.
 */
export const UNIDADES_2 = [
  { n: 21, curso: 2, tema: 'ENT', numero: 1, desde: null, titulo: { es: 'Enteros, potencias y raíces', en: 'Integers, powers and roots' } },
  { n: 22, curso: 2, tema: 'FRD', numero: 2, desde: null, titulo: { es: 'Fracciones y decimales', en: 'Fractions and decimals' } },
  { n: 23, curso: 2, tema: 'PRO', numero: 3, desde: null, titulo: { es: 'Proporcionalidad y porcentajes', en: 'Proportionality and percentages' } },
  { n: 24, curso: 2, tema: 'ALG', numero: 4, desde: null, titulo: { es: 'Álgebra y ecuaciones', en: 'Algebra and equations' } },
  { n: 25, curso: 2, tema: 'SIS', numero: 5, desde: null, titulo: { es: 'Sistemas de ecuaciones', en: 'Systems of equations' } },
  { n: 26, curso: 2, tema: 'FUN', numero: 6, desde: null, titulo: { es: 'Funciones', en: 'Functions' } },
  { n: 27, curso: 2, tema: 'GEO', numero: 7, desde: null, titulo: { es: 'Geometría plana', en: 'Plane geometry' } },
  { n: 28, curso: 2, tema: 'CUE', numero: 8, desde: null, titulo: { es: 'Cuerpos geométricos', en: 'Solid shapes' } },
  { n: 29, curso: 2, tema: 'EST', numero: 9, desde: null, titulo: { es: 'Estadística', en: 'Statistics' } },
];

/** Todas las unidades a las que puede apuntar una tarea. */
export const TODAS_LAS_UNIDADES = [...UNIDADES, UNIDAD_PENDIENTES_1, ...UNIDADES_2];

export const unidadPorN = n => TODAS_LAS_UNIDADES.find(u => u.n === n) ?? null;

/** El curso de la unidad `n` (sin unidad conocida, 1). */
export const cursoDeUnidad = n => (Number.isInteger(n) && n >= 1 ? Math.ceil(n / 20) : 1);

/** Las unidades de un curso, en el orden de la portada: 1 → `UNIDADES` (el mismo array); 2 → `UNIDADES_2` por `numero`. */
export function unidadesDe(curso) {
  if (curso === 1) return UNIDADES;
  return UNIDADES_2.filter(u => u.curso === curso).sort((a, b) => a.numero - b.numero);
}

/** El curso de una práctica del catálogo: el de su unidad (la plantilla, sin unidad, null). */
export const cursoDePractica = p => (p?.unidad ? cursoDeUnidad(p.unidad) : null);

/** ¿Está encendido el curso `n`? (`cursos` se inyecta en los tests.) */
export const cursoActivo = (n, cursos = CURSOS) => Boolean(cursos.find(c => c.n === n)?.activo);

export function practicaPorSlug(slug) {
  return CATALOGO.find(p => p.slug === slug) ?? null;
}

/** ¿Está oculto el ejercicio n (empezando en 1) de la práctica `slug`? (campo `ocultos`) */
export function ejercicioOculto(slug, n) {
  return practicaPorSlug(slug)?.ocultos?.includes(n) ?? false;
}

/** Los números (empezando en 1) de los ejercicios que se ofrecen de la práctica `p`: todos menos los `ocultos`. */
export function ejerciciosVisibles(p) {
  return Array.from({ length: p.nEjercicios }, (_, i) => i + 1).filter(n => !p.ocultos?.includes(n));
}

export function practicaPorId(id) {
  return CATALOGO.find(p => p.id === id) ?? null;
}

/**
 * Una lista `ej` guardada (navegador, nube, espacio) puesta al día con los
 * ejercicios que tiene hoy la práctica `slug`: si la práctica declara
 * `quitados` y la lista tiene exactamente `quitados.antes` elementos, se le
 * quitan esas posiciones (los demás ejercicios se quedan en su sitio nuevo).
 * Cualquier otra cosa se devuelve tal cual (la misma lista, no una copia).
 */
export function adaptarProgreso(slug, ej) {
  const quitados = practicaPorSlug(slug)?.quitados;
  if (!quitados || !Array.isArray(ej) || ej.length !== quitados.antes) return ej;
  return ej.filter((_, i) => !quitados.posiciones.includes(i + 1));
}
