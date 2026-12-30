// Portada de las prácticas: una sección por unidad (la actual arriba y abierta;
// las anteriores, plegadas), cada una con sus tareas y sus prácticas
// publicadas (`disponible` en el catálogo). En las unidades 2, 3 y 4 las prácticas
// van ordenadas por la semana de la unidad en que tocan. Lleva lo que ha hecho el
// alumno según lo guardado en este navegador. Debajo de la unidad actual, plegadas,
// las secciones que no son de una unidad (la «Ortografía», desde la tarea 134).
//
// El enlace que reparte el profesor es `practicas/?c=ABCD`: la portada guarda
// el código y todas las prácticas lo encuentran. «Cerrar sesión» lo olvida
// (para un aparato compartido); lo hecho sigue guardado con el código.
//
// En cada unidad, las tareas que ya han llegado a su día (`desde` en
// `_comun/tareas.js`) con su plazo y lo que lleva el alumno en cada una.
//
// Un alumno de 2.º (P2E, tarea 03; docs/diseno-curso-2eso.md, §4) ve las unidades de 2.º y,
// plegado, un bloque de 1.º con sus prácticas y, si tiene 1.º pendiente, sus tareas de la
// unidad 20. Con 2.º apagado (`CURSOS`), todos son de 1.º. `?curso=2` sin código es la vista
// previa de 2.º, con todas sus unidades aunque no tengan fecha.

import { CATALOGO, ID_PLANTILLA, SECCIONES, ejerciciosVisibles, unidadesDe } from './_comun/catalogo.js';
import { bloquePrimero } from './_comun/cursos.js';
import { leerCodigoSecreto } from './_comun/codigos.js';
import { leer, escribir, borrar, cerrarSesion, progresoGuardado } from './_comun/base.js';
import { T, esc } from './_comun/textos.js';
import { TAREAS, estadoTarea, fechaISO, tareaPara } from './_comun/tareas.js';
import { diaDe } from './_comun/contador.js';
import { problemaDe } from './ingenio/logica.js';
import { PROFESOR_UID } from '../src/config.js';
import { progresoDeTarea, asignacionGuardada, cargarAsignacion, asignadaAMi, alumnoGuardado, tocaLeerAsignacion, vistaPlazo, seccionesPorUnidad, seccionesPropias, numeroDeUnidad, unidadesAbiertas, recordarUnidad, contextoGuardado, identificar } from './vista-tareas.js';

// El orden de la portada no es el del catálogo (que no se puede renumerar):
// es el de la unidad. Cada bloque es de una unidad (`unidad`); las unidades sin
// bloques (la 1) enseñan sus prácticas en una lista sin subtítulos. Una
// práctica del catálogo que no esté en ningún bloque de su unidad sale al
// final, en «Otras», para que no se pierda.
export const BLOQUES = [
  {
    unidad: 2,
    titulo: { es: 'Semana 1 · Múltiplos, divisores y criterios', en: 'Week 1 · Multiples, divisors and divisibility rules' },
    slugs: ['semaforo', 'rectangulos', 'recta'],
  },
  {
    unidad: 2,
    titulo: { es: 'Semana 2 · Números primos y factorización', en: 'Week 2 · Prime numbers and factorisation' },
    slugs: ['criba', 'arbol', 'divisiones', 'fabrica', 'factorizaciones'],
  },
  {
    unidad: 2,
    titulo: { es: 'Semana 3 · m.c.d. y m.c.m. con factores primos', en: 'Week 3 · GCD and LCM with prime factors' },
    slugs: ['venn', 'imposibles', 'por-primos'],
  },
  {
    unidad: 2,
    titulo: { es: 'Semana 4 · Problemas y errores típicos', en: 'Week 4 · Word problems and common mistakes' },
    slugs: ['clasificador', 'reloj', 'baldosas', 'errores'],
  },
  {
    unidad: 2,
    titulo: { es: 'Para toda la unidad · Vocabulario', en: 'For the whole unit · Vocabulary' },
    slugs: ['leelo', 'divisores'],
  },
  {
    unidad: 2,
    titulo: { es: 'Para toda la unidad · Refuerzo: las fichas del parchís', en: 'For the whole unit · Support: Ludo counters' },
    slugs: ['fichas-de-pablo'],
  },
  {
    unidad: 2,
    titulo: { es: 'Para toda la unidad · Reto opcional', en: 'For the whole unit · Optional challenge' },
    slugs: ['tabla-propiedades'],
  },
  // Unidad 3 (PU2, tarea 79): cada práctica sale en su bloque cuando su tarea de la semana la publica.
  {
    unidad: 3,
    titulo: { es: 'Semana 1 · Los enteros: recta, orden, sumas y restas', en: 'Week 1 · Integers: number line, order, adding and subtracting' },
    slugs: ['termometro', 'opuestos', 'situaciones', 'saltos'],
  },
  {
    unidad: 3,
    titulo: { es: 'Semana 2 · Dos signos seguidos y la regla de los signos', en: 'Week 2 · Two signs in a row and the rule of signs' },
    slugs: ['dos-signos', 'signos-producto'],
  },
  {
    unidad: 3,
    titulo: { es: 'Semana 3 · Potencias, jerarquía y paréntesis', en: 'Week 3 · Powers, order of operations and brackets' },
    slugs: ['potencias-enteros', 'jerarquia-enteros', 'parentesis-enteros', 'coloca-enteros'],
  },
  {
    unidad: 3,
    titulo: { es: 'Semana 4 · Problemas y errores típicos', en: 'Week 4 · Word problems and common mistakes' },
    slugs: ['variacion', 'errores3'],
  },
  {
    unidad: 3,
    titulo: { es: 'Para toda la unidad · Vocabulario', en: 'For the whole unit · Vocabulary' },
    slugs: ['leelo3'],
  },
  // Unidad 4 (PU2, tarea 98): cada práctica sale en su bloque cuando su tarea de la semana la publica (109-111).
  {
    unidad: 4,
    titulo: { es: 'Semana 1 · Qué es una fracción, equivalentes y comparar', en: 'Week 1 · What a fraction is, equivalent fractions and comparing' },
    slugs: ['que-fraccion', 'equivalentes', 'simplifica', 'compara'],
  },
  {
    unidad: 4,
    titulo: { es: 'Semana 2 · La fracción de una cantidad, sumas y restas', en: 'Week 2 · Fraction of a quantity, adding and subtracting' },
    slugs: ['fraccion-de', 'suma-resta'],
  },
  {
    unidad: 4,
    titulo: { es: 'Semana 3 · Multiplicar, dividir, combinadas y errores', en: 'Week 3 · Multiplying, dividing, mixed operations and mistakes' },
    slugs: ['multiplica-divide', 'combinadas-fracciones', 'coloca-fracciones', 'errores4'],
  },
  {
    unidad: 4,
    titulo: { es: 'Para toda la unidad · Vocabulario', en: 'For the whole unit · Vocabulary' },
    slugs: ['leelo4'],
  },
  // Unidad 5 (PU2, tarea 122): cada práctica sale en su bloque cuando su tarea de la semana la publica (130-131).
  {
    unidad: 5,
    titulo: { es: 'Semana 1 · Leer, comparar, redondear, sumar y restar', en: 'Week 1 · Reading, comparing, rounding, adding and subtracting' },
    slugs: ['lee-decimales', 'compara-decimales', 'suma-resta-decimales'],
  },
  {
    unidad: 5,
    titulo: { es: 'Semana 2 · Multiplicar, dividir, fracciones y decimales, errores', en: 'Week 2 · Multiplying, dividing, fractions and decimals, mistakes' },
    slugs: ['multiplica-divide-decimales', 'coloca-decimales', 'fraccion-decimal', 'errores5'],
  },
  {
    unidad: 5,
    titulo: { es: 'Para toda la unidad · Vocabulario', en: 'For the whole unit · Vocabulary' },
    slugs: ['leelo5'],
  },
  // Unidad 6 (PU2, tarea 144): cada práctica sale en su bloque cuando su tarea de la semana la publica (156-159).
  {
    unidad: 6,
    titulo: { es: 'Semana 1 · El lenguaje algebraico', en: 'Week 1 · Algebraic language' },
    slugs: ['traduce', 'valor-numerico', 'terminos-semejantes'],
  },
  {
    unidad: 6,
    titulo: { es: 'Semana 2 · Las ecuaciones', en: 'Week 2 · Equations' },
    slugs: ['es-solucion', 'transposicion'],
  },
  {
    unidad: 6,
    titulo: { es: 'Semana 3 · Ecuaciones con paréntesis y denominadores', en: 'Week 3 · Brackets and fractions' },
    slugs: ['resuelve', 'parentesis-algebra', 'denominadores'],
  },
  {
    unidad: 6,
    titulo: { es: 'Semana 4 · Problemas', en: 'Week 4 · Word problems' },
    slugs: ['problemas-ecuaciones'],
  },
  {
    unidad: 6,
    titulo: { es: 'Para toda la unidad · Errores y vocabulario', en: 'For the whole unit · Mistakes and vocabulary' },
    slugs: ['errores6', 'leelo6'],
  },
  // Unidad 7 (PU2, tarea 211): cada práctica sale en su bloque cuando su tarea de publicación la publica (227-231).
  // «Semana N» es el paquete N; el bloque 3 dura dos semanas de clase, con las vacaciones en medio.
  {
    unidad: 7,
    titulo: { es: 'Semana 1 · Razones, proporciones y proporcionalidad directa', en: 'Week 1 · Ratios, proportions and direct proportion' },
    slugs: ['razones', 'tabla-proporcional', 'regla-de-tres'],
  },
  {
    unidad: 7,
    titulo: { es: 'Semana 2 · Proporcionalidad inversa y repartos', en: 'Week 2 · Inverse proportion and sharing in a ratio' },
    slugs: ['inversa', 'directa-o-inversa', 'repartos'],
  },
  {
    unidad: 7,
    titulo: { es: 'Semana 3 · Porcentajes', en: 'Week 3 · Percentages' },
    slugs: ['tres-escrituras', 'tanto-por-ciento', 'que-porcentaje', 'descuentos'],
  },
  {
    unidad: 7,
    titulo: { es: 'Semana 4 · Escalas y unidades de medida', en: 'Week 4 · Scales and units' },
    slugs: ['escalas', 'unidades'],
  },
  {
    unidad: 7,
    titulo: { es: 'Semana 5 · Problemas de toda la unidad', en: 'Week 5 · Mixed problems' },
    slugs: ['problemas-proporcion'],
  },
  {
    unidad: 7,
    titulo: { es: 'Para toda la unidad · Errores y vocabulario', en: 'For the whole unit · Mistakes and vocabulary' },
    slugs: ['errores7', 'leelo7'],
  },
  // Unidad 8 (PU2, tarea 257): cada práctica sale en su bloque cuando su tarea de publicación la publica (271-276).
  // «Semana N» es el paquete N; la semana 2 empieza el martes 4-5 (el lunes 3-5 es festivo).
  {
    unidad: 8,
    titulo: { es: 'Semana 1 · Ángulos y perímetros', en: 'Week 1 · Angles and perimeters' },
    slugs: ['clasifica-angulo', 'angulo-que-falta'],
  },
  {
    unidad: 8,
    titulo: { es: 'Semana 2 · Áreas y unidades de superficie', en: 'Week 2 · Areas and units of area' },
    slugs: ['unidades-superficie', 'perimetro-o-area'],
  },
  {
    unidad: 8,
    titulo: { es: 'Semana 3 · Teorema de Pitágoras', en: 'Week 3 · Pythagoras’ theorem' },
    slugs: ['hipotenusa-o-cateto', 'pitagoras-figura'],
  },
  {
    unidad: 8,
    titulo: { es: 'Semana 4 · Polígonos, triángulos y cuadriláteros', en: 'Week 4 · Polygons, triangles and quadrilaterals' },
    slugs: ['nombra-poligono', 'nombre-mas-preciso'],
  },
  {
    unidad: 8,
    titulo: { es: 'Semana 5 · Círculo, semejanza y movimientos', en: 'Week 5 · Circles, similarity and transformations' },
    slugs: ['elementos-circunferencia', 'que-movimiento'],
  },
  {
    unidad: 8,
    titulo: { es: 'Semana 6 · Simetría, frisos y mosaicos', en: 'Week 6 · Symmetry, friezes and tessellations' },
    slugs: ['cuenta-ejes'],
  },
  {
    unidad: 8,
    titulo: { es: 'Para toda la unidad · Errores y vocabulario', en: 'For the whole unit · Mistakes and vocabulary' },
    slugs: ['errores8', 'leelo8'],
  },
];
const OTRAS = { es: 'Otras', en: 'Others' };

/** Qué se practica en cada una, en una línea. */
export const DESCRIPCION = {
  divisores: { es: '«Divisor de», «múltiplo de» o «divisible entre»: completa la frase a partir de una multiplicación o de una división.', en: '“Divisor of”, “multiple of” or “divisible by”: complete the sentence from a multiplication or a division.' },
  semaforo: { es: 'Los criterios del 2, 3, 5, 9, 10 y 11, los criterios compuestos y la cifra que falta.', en: 'The divisibility rules for 2, 3, 5, 9, 10 and 11, the combined rules and the missing digit.' },
  rectangulos: { es: 'Todos los divisores de un número, por parejas, y cuándo se deja de buscar.', en: 'All the divisors of a number, in pairs, and when to stop looking.' },
  recta: { es: 'Múltiplos y divisores en la recta numérica, con el 0 y el 1, y frases de verdadero o falso.', en: 'Multiples and divisors on the number line, with 0 and 1, and true or false sentences.' },
  criba: { es: 'La criba de Eratóstenes, primo o compuesto, y hasta qué primo hay que probar.', en: 'The sieve of Eratosthenes, prime or composite, and how far you need to try.' },
  arbol: { es: 'Descompón un número con un árbol de factores hasta que solo queden primos.', en: 'Break a number down with a factor tree until only primes are left.' },
  divisiones: { es: 'Factoriza dividiendo entre el menor primo, escríbelo con potencias y comprueba multiplicando.', en: 'Factorise by dividing by the smallest prime, write it with powers and check by multiplying.' },
  fabrica: { es: 'Cuenta los divisores de un número con su factorización y decide sin dividir si uno es divisor de otro.', en: 'Count the divisors of a number from its factorisation and decide without dividing if one number is a divisor of another.' },
  factorizaciones: { es: 'Multiplica, divide y decide si un número es múltiplo de otro mirando solo las factorizaciones.', en: 'Multiply, divide and decide if a number is a multiple of another by looking only at the factorisations.' },
  venn: { es: 'Reparte los factores primos de dos números: lo común es el m.c.d. y todo junto es el m.c.m.', en: 'Sort the prime factors of two numbers: the common part is the GCD and everything together is the LCM.' },
  imposibles: { es: 'Respuestas que no pueden ser: lo que el m.c.d. y el m.c.m. cumplen siempre, y cómo se nombra la respuesta.', en: 'Answers that cannot be right: what the GCD and the LCM always satisfy, and how to name the answer.' },
  'por-primos': { es: 'Toca · 2, : 3… hasta que el número sea múltiplo o divisor del objetivo, y busca el m.c.m. y el m.c.d., o fabrica todos los divisores de un número.', en: 'Tap · 2, : 3… until the number is a multiple or a divisor of the target, and find the LCM and the GCD, or build all the divisors of a number.' },
  'tabla-propiedades': { es: 'Reto por niveles: arrastra las etiquetas (primo, par, divisor de 60…) a las cabeceras y cada número a una casilla en la que cumpla las dos propiedades. Hay muchas soluciones y comprobar no cuesta nada.', en: 'A challenge with levels: drag the labels (prime, even, divisor of 60…) to the headings and each number to a cell where it has both properties. There are many solutions and checking costs nothing.' },
  'fichas-de-pablo': { es: 'Cada número es un montón de fichas de colores: multiplicar es juntar, dividir es quitar, el m.c.d. son las fichas que tienen los dos y el m.c.m. es el montón más pequeño que contiene a los dos.', en: 'Every number is a pile of coloured counters: multiplying is putting them together, dividing is taking them away, the GCD is the counters they both have and the LCM is the smallest pile that contains both.' },
  clasificador: { es: 'Lee el problema y decide, sin calcular, si pide el m.c.d. o el m.c.m., y por qué.', en: 'Read the problem and decide, without calculating, if it asks for the GCD or the LCM, and why.' },
  reloj: { es: 'Problemas de coincidencias: cada cuánto coinciden y a qué hora.', en: 'Coincidence problems: how often things coincide and at what time.' },
  baldosas: { es: 'La baldosa más grande que cubre un suelo sin cortar y los trozos de cuerda iguales más largos.', en: 'The biggest tile that covers a floor without cutting and the longest equal pieces of rope.' },
  errores: { es: 'Procedimientos de toda la unidad: decide si hay un error, en qué línea está y qué error es.', en: 'Worked answers from the whole unit: decide if there is a mistake, which line it is in and what mistake it is.' },
  leelo: { es: 'Escucha y lee en inglés factorizaciones, m.c.d. y m.c.m., y completa frases con la palabra que falta.', en: 'Listen to and read factorisations, GCDs and LCMs in English, and complete sentences with the missing word.' },
  jerarquia: { es: 'Toca la operación que se hace primero, paso a paso, con potencias, raíces y paréntesis.', en: 'Tap the operation that comes first, step by step, with powers, roots and brackets.' },
  parentesis: { es: 'Coloca paréntesis en una expresión para conseguir el resultado que se pide.', en: 'Place brackets in an expression to get the result you are asked for.' },
  exponente: { es: 'A qué afecta el exponente, la potencia como multiplicación repetida y el cuadrado de una suma.', en: 'What the index applies to, a power as repeated multiplication and the square of a sum.' },
  raiz: { es: 'La raíz cuadrada formando cuadrados con fichas: raíz exacta, raíz entera y resto.', en: 'Square roots by making squares with counters: exact root, whole root and remainder.' },
  division: { es: 'Reparte en cajas: cociente, resto, la prueba de la división y qué significa el resto.', en: 'Share into boxes: quotient, remainder, checking a division and what the remainder means.' },
  expresion: { es: 'Del enunciado de un problema a su expresión, con paréntesis solo donde hacen falta.', en: 'From a word problem to its expression, with brackets only where they are needed.' },
  redondeo: { es: 'Redondea en la recta y a tres órdenes, estima y decide si un resultado es razonable.', en: 'Round on the number line and to three place values, estimate and decide if a result is reasonable.' },
  constructor: { es: 'Construye números con sus cifras, di cuánto vale cada cifra y escríbelos con cifras y con palabras.', en: 'Build numbers from their digits, say the value of each digit and write them in figures and in words.' },
  distributiva: { es: 'La propiedad distributiva y el factor común con rectángulos, y multiplicar por 99 de cabeza.', en: 'The distributive property and the common factor with rectangles, and multiplying by 99 in your head.' },
  potencias10: { es: 'Potencias de 10, sus ceros y sus nombres: million, billion y trillion frente al español.', en: 'Powers of 10, their zeros and their names: million, billion and trillion compared with Spanish.' },
  dictado: { es: 'Escucha un número y escríbelo con cifras; cómo se escriben los números en inglés y en español.', en: 'Listen to a number and write it in figures; how to spell numbers in English and in Spanish.' },
  mental: { es: 'Compensar, descomponer y elegir la estrategia que conviene a cada cuenta.', en: 'Compensating, splitting a factor and choosing the best strategy for each calculation.' },
  especiales: { es: 'Exponentes 0 y 1, potencias de 10 y las igualdades con las que todos se confunden.', en: 'Indices 0 and 1, powers of 10 and the equalities that everyone gets wrong.' },
  errores1: { es: 'Procedimientos de la unidad 1: decide si hay un error, en qué línea está y qué error es.', en: 'Worked answers from unit 1: decide if there is a mistake, which line it is in and what mistake it is.' },
  propiedades: { es: 'Ampliación: producto, cociente y potencia de potencias de la misma base, y el reto de la última cifra.', en: 'Extension: product, quotient and power of powers with the same base, and the last-digit challenge.' },
  termometro: { es: 'Coloca y lee enteros en la recta y en el termómetro, compáralos y ordénalos.', en: 'Place and read integers on the number line and on a thermometer, compare them and put them in order.' },
  opuestos: { es: 'El opuesto, como el simétrico respecto del 0, y el valor absoluto, como la distancia al 0.', en: 'The opposite, as the mirror image across 0, and the absolute value, as the distance from 0.' },
  situaciones: { es: 'Temperaturas, plantas, saldos, buceo y años: de la situación al entero y del entero a la situación.', en: 'Temperatures, floors, money, diving and years: from the situation to the integer and back.' },
  saltos: { es: 'Sumas y restas sin paréntesis con saltos en la recta, el signo antes de calcular y cadenas de varios términos.', en: 'Adding and subtracting without brackets with jumps on the number line, the sign before you calculate and chains of several terms.' },
  'dos-signos': { es: 'Sumar y restar un negativo: de dos signos seguidos a uno solo, y quitar los paréntesis de los números.', en: 'Adding and subtracting a negative number: from two signs in a row to just one, and removing the brackets around numbers.' },
  'signos-producto': { es: 'Multiplica y divide con la regla de los signos, sin confundirla con la de la suma.', en: 'Multiply and divide with the rule of signs, without mixing it up with addition.' },
  'potencias-enteros': { es: 'El signo de un producto de varios factores y de una potencia de base negativa: (−3)² frente a −3².', en: 'The sign of a product of several factors and of a power with a negative base: (−3)² compared with −3².' },
  'jerarquia-enteros': { es: 'Toca la operación que va primero, paso a paso, con enteros, productos y potencias.', en: 'Tap the operation that comes first, step by step, with integers, products and powers.' },
  'parentesis-enteros': { es: 'Quita paréntesis precedidos de + y de −, opera de dentro afuera y coloca paréntesis para conseguir un resultado.', en: 'Remove brackets after + and after −, work from the inside out and place brackets to get a result.' },
  'coloca-enteros': { es: 'Coloca paréntesis en una operación con enteros y encuentra todos los resultados que salen, también con una potencia y con divisiones.', en: 'Place brackets in a calculation with integers and find all the results you can get, also with a power and with divisions.' },
  errores3: { es: 'Procedimientos de la unidad 3: el mismo cálculo hecho de varias formas, qué error es y qué no es un error.', en: 'Worked answers from unit 3: the same calculation done in several ways, which mistake it is and what is not a mistake.' },
  variacion: { es: 'Cuánto ha subido o bajado, diferencias de temperaturas y de alturas, el dato que falta y los años antes de Cristo.', en: 'How much it has risen or fallen, differences of temperatures and heights, the missing piece and years BC.' },
  leelo3: { es: 'Lee en inglés enteros, sumas, productos y potencias con signo, y pasa de las palabras a los símbolos.', en: 'Read integers, sums, products and powers with signs in English, and go from words to symbols.' },
  'que-fraccion': { es: 'Partes iguales de un todo: lee la fracción de una figura, sombréala, sácala de una frase y dila en inglés.', en: 'Equal parts of a whole: read the fraction in a picture, shade it, find it in a sentence and say it in English.' },
  equivalentes: { es: 'Amplía y reduce, completa el término que falta, decide si dos fracciones son equivalentes y busca el común denominador.', en: 'Make equivalent fractions, fill in the missing number, decide if two fractions are equivalent and find a common denominator.' },
  simplifica: { es: 'Simplifica paso a paso o de una vez con el m.c.d. hasta la fracción irreducible, también con negativas.', en: 'Simplify step by step or in one go with the GCD until the fraction is in lowest terms, also with negative fractions.' },
  compara: { es: 'Compara con el mismo denominador, con el mismo numerador o con común denominador, frente a 1 y a un medio; ordena y sitúa en la recta, también con negativas.', en: 'Compare with the same denominator, the same numerator or a common denominator, against 1 and a half; put in order and place on the number line, also with negative fractions.' },
  'fraccion-de': { es: 'La fracción de una cantidad, la fracción que es una parte y problemas con contexto.', en: 'A fraction of a quantity, the fraction that a part is, and word problems.' },
  'suma-resta': { es: 'Suma y resta con el mismo y con distinto denominador, con naturales y con negativas, lo que queda y los errores típicos.', en: 'Add and subtract with the same and with different denominators, with whole numbers and negative fractions, what is left and the common mistakes.' },
  'multiplica-divide': { es: 'Producto, fracción de una fracción, potencias, la inversa y la división por los dos métodos.', en: 'Multiplying, a fraction of a fraction, powers, the reciprocal and dividing in two ways.' },
  'combinadas-fracciones': { es: 'Toca la operación que va primero y resuelve paso a paso, con fracciones y paréntesis.', en: 'Tap the operation that comes first and work it out step by step, with fractions and brackets.' },
  'coloca-fracciones': { es: 'Coloca paréntesis en una operación con fracciones: encuentra todos los resultados y consigue el que se pide.', en: 'Place brackets in a calculation with fractions: find all the results and get the one you are asked for.' },
  errores4: { es: 'Procedimientos de la unidad 4: si están bien o mal, en qué línea está el error y cómo se arregla.', en: 'Worked answers from unit 4: right or wrong, which line has the mistake and how to fix it.' },
  leelo4: { es: 'El vocabulario de las fracciones en inglés: empareja, lee fracciones y cuentas, entiende la pregunta y escribe lo que oyes.', en: 'Fraction vocabulary in English: match, read fractions and calculations, understand the question and write what you hear.' },
  // Unidad 5 (tarea 122), sacadas de las fichas 123-129.
  'lee-decimales': { es: 'Lee y escribe decimales en inglés, di cuánto vale cada cifra, pásalos a fracción decimal y sitúalos en la recta.', en: 'Read and write decimals in English, say what each digit is worth, write them as decimal fractions and place them on the number line.' },
  'compara-decimales': { es: 'Compara sin caer en la trampa de las cifras, ordena, busca un decimal entre dos y redondea a la unidad, a la décima y a la centésima.', en: 'Compare without falling for the number of digits, put decimals in order, find one in between and round to the nearest whole number, tenth and hundredth.' },
  'suma-resta-decimales': { es: 'Suma y resta con las comas en columna, también con naturales, problemas de compras y de medidas, y multiplica y divide por 10, 100 y 1000.', en: 'Add and subtract lining up the decimal points, also with whole numbers, shopping and measurement problems, and multiply and divide by 10, 100 and 1000.' },
  'multiplica-divide-decimales': { es: 'Coloca la coma en el producto, divide entre un natural y entre un decimal, comprueba una división con su resto y resuelve problemas de precios y repartos.', en: 'Place the point in a product, divide by a whole number and by a decimal, check a division with its remainder and solve price and sharing problems.' },
  'coloca-decimales': { es: 'Coloca paréntesis en una operación con decimales: encuentra todos los resultados, también con un cuadrado, y consigue el que se pide.', en: 'Place brackets in a calculation with decimals: find all the results, also with a square, and get the one you are asked for.' },
  'fraccion-decimal': { es: 'De fracción a decimal dividiendo, exacto o periódico, de decimal a fracción irreducible, los pares que hay que saberse y una fracción frente a un decimal.', en: 'Fractions to decimals by dividing, terminating or recurring, decimals to fractions in their simplest form, the pairs to learn by heart and a fraction against a decimal.' },
  errores5: { es: 'Cálculos con decimales de la unidad 5: si están bien o mal, en qué paso está el error, qué error es y cómo se arregla.', en: 'Worked calculations with decimals from unit 5: right or wrong, which step has the mistake, what the mistake is and how to fix it.' },
  leelo5: { es: 'El vocabulario de los decimales en inglés: la palabra, lee decimales y cantidades de dinero, entiende la consigna y completa la frase.', en: 'Decimal vocabulary in English: learn the words, read decimals and amounts of money, understand the instruction and fill in the sentence.' },
  // Unidad 6 (tarea 144), sacadas de las fichas 145-155.
  traduce: { es: 'Pasa frases como «el doble de un número» o «tres menos que un número» a una expresión con letras, y al revés, también en situaciones de precios.', en: 'Turn phrases like «twice a number» or «three less than a number» into an expression with a letter, and back again, also with prices.' },
  'valor-numerico': { es: 'Sustituye la letra por un número, también negativo, respetando la jerarquía, completa tablas de valores, busca para qué valor sale un resultado y cuenta las cerillas de una figura.', en: 'Replace the letter with a number, also a negative one, following the order of operations, fill in tables of values, find which value gives a result and count the matchsticks in a figure.' },
  'terminos-semejantes': { es: 'Reconoce los términos semejantes, el coeficiente y la parte literal, reduce expresiones y caza los errores al sumar términos que no se pueden sumar.', en: 'Spot like terms, the coefficient and the variable part, simplify expressions and catch the mistakes made when adding terms that cannot be added.' },
  'es-solucion': { es: 'Comprueba si un número es solución sustituyendo en los dos miembros, elige la ecuación que tiene una solución dada e inventa la tuya.', en: 'Check whether a number is a solution by substituting on both sides, choose the equation with a given solution and make up your own.' },
  transposicion: { es: 'Lo que suma pasa restando y lo que multiplica pasa dividiendo: primero con números y después en ecuaciones de una y de dos operaciones.', en: 'What is added moves across subtracting and what multiplies moves across dividing: first with numbers, then in one-step and two-step equations.' },
  resuelve: { es: 'Ecuaciones con la x en los dos miembros: el primer paso, la resolución paso a paso, la solución entera, negativa o en fracción, el paso que está mal y cuántas soluciones tiene.', en: 'Equations with x on both sides: the first step, solving step by step, a whole, negative or fraction solution, the step that is wrong and how many solutions it has.' },
  'parentesis-algebra': { es: 'Quita paréntesis con un número o un signo menos delante, elige el desarrollo correcto y resuelve ecuaciones con paréntesis.', en: 'Expand brackets with a number or a minus sign in front, choose the right expansion and solve equations with brackets.' },
  denominadores: { es: 'Busca el m.c.m. de los denominadores, multiplica todos los términos por él y resuelve la ecuación que queda.', en: 'Find the LCM of the denominators, multiply every term by it and solve the equation that is left.' },
  'problemas-ecuaciones': { es: 'Problemas de números, consecutivos, repartos, edades, cerillas y dos clases de cosas: qué es la x, qué ecuación los plantea, la respuesta a lo que se pregunta y si tiene sentido.', en: 'Problems about numbers, consecutive numbers, sharing, ages, matchsticks and two kinds of things: what x is, which equation fits, the answer to the question and whether it makes sense.' },
  errores6: { es: 'Resoluciones de la unidad 6 con un paso mal: dónde está el error, qué error es y cómo se corrige.', en: 'Worked solutions from unit 6 with one wrong step: where the mistake is, what the mistake is and how to fix it.' },
  leelo6: { es: 'El vocabulario del álgebra en inglés: la palabra, lee expresiones y ecuaciones, entiende la consigna y completa la frase.', en: 'Algebra vocabulary in English: learn the words, read expressions and equations, understand the instruction and fill in the sentence.' },
  // Unidad 7 (tarea 211), sacadas de las fichas 212-226.
  razones: { es: 'Escribe la razón entre dos cantidades, parte con parte y parte con el total, busca razones equivalentes y la más sencilla, mira si forman proporción y halla el término que falta.', en: 'Write the ratio of two amounts, part to part and part to whole, find equivalent ratios and the simplest one, check whether they form a proportion and find the missing term.' },
  'tabla-proporcional': { es: 'Mira si una tabla es de proporcionalidad directa, complétala, calcula el precio por unidad y decide qué situaciones son proporcionales.', en: 'Check whether a table shows direct proportion, complete it, work out the unit rate and decide which situations are proportional.' },
  'regla-de-tres': { es: 'Problemas de proporcionalidad directa: cuánto cuesta uno, qué planteamiento les va, la respuesta con su unidad y si tiene sentido.', en: 'Direct proportion problems: how much one costs, which set-up fits, the answer with its unit and whether it makes sense.' },
  inversa: { es: 'Mira si una tabla es de proporcionalidad inversa, complétala, resuelve problemas de obreros, grifos y viajes y caza el error de tratarla como directa.', en: 'Check whether a table shows inverse proportion, complete it, solve problems about workers, taps and journeys and catch the mistake of treating it as direct.' },
  'directa-o-inversa': { es: 'Decide si una situación o una tabla es de proporcionalidad directa, inversa o de ninguna de las dos, y elige el planteamiento de un problema.', en: 'Decide whether a situation or a table shows direct proportion, inverse proportion or neither, and choose the set-up for a problem.' },
  repartos: { es: 'Reparte una cantidad en una razón: cuántas partes hay, cuánto vale cada una, cuánto le toca a cada uno y si el reparto está bien hecho.', en: 'Share an amount in a ratio: how many parts there are, how much each part is worth, how much each person gets and whether the sharing is right.' },
  'tres-escrituras': { es: 'Pasa un porcentaje a fracción y a decimal y al revés, aprende los porcentajes fáciles, une las tres escrituras y ordénalas.', en: 'Turn a percentage into a fraction and a decimal and back, learn the easy percentages, match the three ways of writing them and put them in order.' },
  'tanto-por-ciento': { es: 'Calcula el tanto por ciento de una cantidad de cabeza y con el decimal, elige la operación que lo calcula y resuelve problemas.', en: 'Work out a percentage of an amount in your head and with the decimal, choose the calculation that gives it and solve problems.' },
  'que-porcentaje': { es: 'Qué porcentaje es una cantidad de otra, cuál es el total si sabes una parte y su porcentaje, y cuál de los tres problemas te piden.', en: 'What percentage one amount is of another, what the total is when you know a part and its percentage, and which of the three problems you are asked.' },
  descuentos: { es: 'Rebajas y subidas en dos pasos y en uno, el IVA, qué te piden, el descuento o lo que se paga, y el error de subir y bajar lo mismo.', en: 'Discounts and increases in two steps and in one, VAT, what you are asked, the discount or the price you pay, and the mistake of going up and down by the same amount.' },
  escalas: { es: 'Del plano o el mapa a la realidad y al revés, con el cambio de unidad, halla la escala y elige la escala sensata.', en: 'From a plan or a map to real life and back, changing the unit, find the scale and choose a sensible scale.' },
  unidades: { es: 'Cambia de unidad de longitud, de masa y de capacidad, pasa horas a minutos y al revés, de complejo a incomplejo, y elige la unidad sensata.', en: 'Convert units of length, mass and capacity, change hours to minutes and back, change between mixed and single units and choose a sensible unit.' },
  'problemas-proporcion': { es: 'Problemas de toda la unidad: qué tipo de problema es, velocidad, tiempo y distancia, cambio de moneda, la mejor oferta y si la respuesta tiene sentido.', en: 'Problems from the whole unit: what kind of problem it is, speed, time and distance, changing money, the best buy and whether the answer makes sense.' },
  errores7: { es: 'Resoluciones de la unidad 7 con un paso mal: dónde está el error, qué error es y cómo se corrige.', en: 'Worked solutions from unit 7 with one wrong step: where the mistake is, what the mistake is and how to fix it.' },
  leelo7: { es: 'El vocabulario de la proporcionalidad y los porcentajes en inglés: la palabra, lee razones, porcentajes y escalas, entiende la consigna y completa la frase.', en: 'Proportion and percentage vocabulary in English: learn the words, read ratios, percentages and scales, understand the instruction and fill in the sentence.' },
  // Unidad 8 (tarea 257), sacadas de las fichas 258-270.
  'clasifica-angulo': { es: 'Agudo, recto, obtuso, llano o completo: clasifica el ángulo por su medida y en la figura, aunque esté girado, y elige el que se pide.', en: 'Acute, right, obtuse, straight or full turn: classify the angle by its size and in the picture, even when it is turned, and pick the one asked for.' },
  'angulo-que-falta': { es: 'Halla el ángulo que falta entre dos rectas que se cortan, en un triángulo, sobre una recta y entre dos paralelas.', en: 'Find the missing angle between two crossing lines, in a triangle, on a straight line and between two parallel lines.' },
  'unidades-superficie': { es: 'Cambia de unidad de superficie de cien en cien, pasa a hectáreas y al revés, y decide qué superficie es mayor.', en: 'Convert units of area in steps of a hundred, change to and from hectares, and decide which area is bigger.' },
  'perimetro-o-area': { es: 'Decide si un problema pide el perímetro, que es el borde, o el área, que es lo de dentro, y calcula los dos con su unidad.', en: 'Decide whether a problem asks for the perimeter, the edge, or the area, the inside, and work out both with their units.' },
  'hipotenusa-o-cateto': { es: 'Señala la hipotenusa en cualquier posición, decide si se suma o se resta, elige el planteamiento de un problema de Pitágoras y decide si una escalera llega o una varilla cabe.', en: 'Find the hypotenuse in any position, decide whether to add or subtract, pick the set-up for a Pythagoras problem and decide whether a ladder reaches or a stick fits.' },
  'pitagoras-figura': { es: 'Calcula con el teorema de Pitágoras la hipotenusa, un cateto y la diagonal de un rectángulo, sin calculadora.', en: 'Use Pythagoras’ theorem to work out the hypotenuse, a leg and the diagonal of a rectangle, without a calculator.' },
  'nombra-poligono': { es: 'Del triángulo al decágono: nombra el polígono por sus lados, aunque sea irregular o cóncavo, y elige el que se pide.', en: 'From the triangle to the decagon: name the polygon by its sides, even if it is irregular or concave, and pick the one asked for.' },
  'nombre-mas-preciso': { es: 'Cuadrado, rectángulo, rombo o romboide: el nombre más preciso por las marcas, las propiedades y todos los nombres que le valen; y si tres lados forman un triángulo.', en: 'Square, rectangle, rhombus or rhomboid: the most precise name from the marks, the properties, and all the names that fit; and whether three sides make a triangle.' },
  'elementos-circunferencia': { es: 'Centro, radio, diámetro, cuerda y arco: reconoce lo resaltado, distingue circunferencia de círculo y elige en la figura.', en: 'Centre, radius, diameter, chord and arc: recognise what is highlighted, tell a circle’s edge from its inside and pick it in the picture.' },
  'que-movimiento': { es: 'Traslación, giro o simetría: qué movimiento lleva una figura a otra en la cuadrícula, cuál es la imagen y cómo se describe.', en: 'Translation, rotation or reflection: which transformation takes one shape to another on the grid, which is the image and how to describe it.' },
  'cuenta-ejes': { es: 'Cuenta los ejes de simetría de cuadriláteros, triángulos, polígonos regulares y letras, y decide si una recta es un eje.', en: 'Count the lines of symmetry of quadrilaterals, triangles, regular polygons and letters, and decide whether a line is a line of symmetry.' },
  errores8: { es: 'Resoluciones de la unidad 8 con un paso mal: quién se ha equivocado, qué error es y cómo se corrige.', en: 'Worked solutions from unit 8 with one wrong step: who got it wrong, what the mistake is and how to fix it.' },
  leelo8: { es: 'El vocabulario de la geometría en inglés: la palabra, lee ángulos, medidas y fórmulas, entiende la consigna y completa la frase.', en: 'Geometry vocabulary in English: learn the words, read angles, measurements and formulas, understand the instruction and fill in the sentence.' },
  // La sección «Ortografía» (tarea 134): las prácticas van solo en español; la descripción, en los dos idiomas.
  ortografia: { es: 'Lo que más se escribe mal: a o ha, e o he, echo o hecho, porque o por qué, las comas, los signos ¿ ¡ y las tildes de qué, cómo, tú, él…', en: 'The most common slips in Spanish: a or ha, e or he, echo or hecho, porque or por qué, commas, ¿ ¡ and the accents on qué, cómo, tú, él…' },
  'ortografia-tildes': { es: 'La sílaba tónica, cuándo lleva tilde una palabra, diptongos e hiatos, y las palabras de Matemáticas.', en: 'The stressed syllable, when a word takes an accent, diphthongs and hiatus, and maths words.' },
  'ortografia-letras': { es: 'Hay, ahí o ay; a ver o haber; b o v; g o j; y las demás letras que se confunden.', en: 'Hay, ahí or ay; a ver or haber; b or v; g or j; and the other letters that get mixed up.' },
  'ortografia-puntuacion': { es: 'Las mayúsculas, el punto y la coma, los dos puntos y los puntos suspensivos, y cómo se escribe un correo al profesor.', en: 'Capital letters, full stops and commas, colons and ellipses, and how to write an email to your teacher.' },
  'ortografia-palabras': { es: 'Palabras juntas o separadas, palabras que suenan igual y se escriben distinto, y los números y los símbolos.', en: 'Words written together or apart, words that sound the same but are spelt differently, and numbers and symbols.' },
  'ortografia-ampliacion': { es: 'Para ir más allá de 1.º: porque, por qué, porqué y por que; formas verbales; siglas y prefijos; y la puntuación avanzada.', en: 'Going further: porque, por qué, porqué and por que; verb forms; acronyms and prefixes; and advanced punctuation.' },

  // Prácticas de 2.º (reparto P2E, ficha 07): de momento, los títulos de sus ejercicios; la ficha de cada práctica pone la suya.
  '2e-combinadas-enteros': { es: 'Corchetes, de dentro afuera, Con potencias y raíces, Problemas con signo, Cálculo mental.', en: 'Brackets, from the inside out, With powers and square roots, Problems with signs, Mental maths.' },
  '2e-potencias': { es: '(−a)ⁿ y −aⁿ, Producto y cociente de la misma base, Potencia de potencia y mismo exponente, A una sola potencia.', en: '(−a)ⁿ and −aⁿ, Multiplying and dividing powers, Power of a power and same index, As a single power.' },
  '2e-raices': { es: 'Raíz exacta y x² = a, Operaciones inversas, Entre dos enteros, Raíz de un producto, La raíz en un contexto.', en: 'Exact roots and x² = a, Inverse operations, Between two whole numbers, Root of a product, Roots in context.' },
  '2e-fracciones-signo': { es: 'Sumar y restar, Multiplicar y dividir, Calcula mejor, El número que falta.', en: 'Adding and subtracting, Multiplying and dividing, Work it out the smart way, The missing number.' },
  '2e-combinadas-fracciones': { es: 'Potencia de una fracción, Propiedades con fracciones, Combinada con un paréntesis, Combinada larga.', en: 'Power of a fraction, Laws of indices with fractions, Mixed calculation with brackets, Long mixed calculation.' },
  '2e-decimales': { es: 'Dividir entre un decimal, Combinada con decimales, ¿Más o menos?, Cálculo mental.', en: 'Dividing by a decimal, Mixed calculation with decimals, Bigger or smaller?, Mental maths.' },
  '2e-recta-y-orden': { es: 'Compara fracciones, En la recta, Ordena e intercala decimales, Fracciones, decimales y porcentajes.', en: 'Compare fractions, On the number line, Order and insert decimals, Fractions, decimals and percentages.' },
  '2e-problemas-fracciones': { es: 'Fracción de, de una fracción y del resto, El total a partir de una parte, Varios pasos con decimales.', en: 'Fraction of, of a fraction and of the rest, The whole from a part, Multi-step problems with decimals.' },
  '2e-magnitudes': { es: 'El término que falta, ¿Qué relación es?, Completa la tabla.', en: 'The missing term, What kind of relationship?, Complete the table.' },
  '2e-proporcionalidad': { es: 'Directa, Inversa, Compuesta, ¿Qué método?.', en: 'Direct proportion, Inverse proportion, Compound proportion, Which method?.' },
  '2e-porcentajes': { es: 'Porcentaje, fracción y decimal, Más de 100, menos de 1, El tanto por ciento de una cantidad, ¿Qué porcentaje? ¿Cuál es el total?.', en: 'Percentage, fraction and decimal, Over 100, under 1, Percentage of an amount, What percentage? What is the whole?.' },
  '2e-variaciones': { es: 'En un paso, con el índice, La cantidad inicial, El porcentaje de variación, Encadenados.', en: 'In one step, with the multiplier, The original amount, The percentage change, Successive changes.' },
  '2e-lenguaje-algebraico': { es: 'Traduce, Expresa con letras, ¿Para qué es la letra?, La fórmula de la relación.', en: 'Translate, Write it with letters, What is the letter for?, The formula.' },
  '2e-identidades-notables': { es: 'Cuadrado de una suma o de una diferencia, Suma por diferencia, Al revés.', en: 'Square of a sum or a difference, Difference of two squares, The other way round.' },
  '2e-ecuaciones': { es: 'Con paréntesis, Con denominadores, ¿Sin solución o infinitas?, Paréntesis y denominadores.', en: 'With brackets, With fractions, No solution or infinitely many?, Brackets and fractions together.' },
  '2e-problemas-ecuaciones': { es: 'Plantea y resuelve, Fracciones del total o del resto, ¿Vale la solución?, El mismo problema.', en: 'Set up and solve, Fractions of the whole or of the rest, Does the solution make sense?, The same problem.' },
  '2e-segundo-grado': { es: 'a, b y c, ax² + c = 0, ax² + bx = 0, Con la fórmula.', en: 'a, b and c, ax² + c = 0, ax² + bx = 0, Using the formula.' },
  '2e-dos-incognitas': { es: 'Soluciones de una ecuación, ¿Cuál es solución del sistema?, Despeja.', en: 'Solutions of an equation, Which pair solves the system?, Make y the subject.' },
  '2e-metodos-sistemas': { es: 'Sustitución, Igualación, Reducción, ¿Qué método?, Prepara antes.', en: 'Substitution, Equating, Elimination, Which method?, Tidy it up first.' },
  '2e-sistema-grafico': { es: 'Tabla y recta, El punto de corte, ¿Cuántas soluciones?.', en: 'Table and line, The intersection, How many solutions?.' },
  '2e-problemas-sistemas': { es: 'Plantea el sistema, Resuelve el problema, ¿Qué dice la solución?.', en: 'Set up the system, Solve the problem, What does the solution mean?.' },
  '2e-coordenadas': { es: 'Puntos en los cuatro cuadrantes, ¿Es una función?, Variables y unidades, Tabla de valores.', en: 'Points in the four quadrants, Is it a function?, Variables and units, Table of values.' },
  '2e-lee-la-grafica': { es: 'Valores, Dominio y recorrido, ¿Continua o discontinua?, Cortes con los ejes.', en: 'Values, Domain and range, Continuous or not?, Where it crosses the axes.' },
  '2e-crecimiento': { es: 'Crece y decrece, Máximos y mínimos, ¿Qué gráfica es?, Conclusiones.', en: 'Increasing and decreasing, Maximum and minimum, Which graph?, Conclusions.' },
  '2e-funcion-lineal': { es: 'Proporcionalidad directa, La pendiente, Ordenada en el origen, Constante, directa o afín.', en: 'Direct proportion, The gradient, The y-intercept, Constant, direct or linear.' },
  '2e-rectas-y-modelos': { es: 'La expresión de la recta, Modeliza y predice, ¿La misma función?.', en: 'The equation of a line, Model and predict, The same function?.' },
  '2e-pitagoras': { es: '¿Es rectángulo?, Hipotenusa o cateto, Dentro de la figura, En un contexto.', en: 'Is it right-angled?, Hypotenuse or leg, Inside a shape, In context.' },
  '2e-areas': { es: 'Triángulos y cuadriláteros, Polígono regular, Círculo, arco, sector y corona, Figura compuesta.', en: 'Triangles and quadrilaterals, Regular polygon, Circle, arc, sector and annulus, Compound shape.' },
  '2e-semejanza': { es: '¿Semejantes? La razón, El lado que falta, Tales, Sombras, planos y maquetas, Perímetros y áreas.', en: 'Similar? The scale factor, The missing side, Thales, Shadows, plans and models, Perimeters and areas.' },
  '2e-poliedros': { es: 'Caras, aristas y vértices, Clasifica el cuerpo, Euler, Poliedros regulares.', en: 'Faces, edges and vertices, Classify the solid, Euler\'s formula, Regular polyhedra.' },
  '2e-areas-cuerpos': { es: 'Prisma recto, Cilindro, Pirámide, Cono y esfera, Pitágoras en el espacio.', en: 'Right prism, Cylinder, Pyramid, Cone and sphere, Pythagoras in 3D.' },
  '2e-volumenes': { es: 'Prisma, Cilindro, Pirámide y cono, Esfera, Compuesto o hueco.', en: 'Prism, Cylinder, Pyramid and cone, Sphere, Compound or hollow.' },
  '2e-capacidad': { es: 'Unidades, Problemas de capacidad, ¿Qué se mide?, ¿Es creíble?.', en: 'Units, Capacity problems, What is being measured?, Is it realistic?.' },
  '2e-poblacion-y-variables': { es: 'Población, muestra, individuo y variable, ¿Qué tipo de variable?, Recogida y sesgo.', en: 'Population, sample, individual and variable, What type of variable?, Collecting data and bias.' },
  '2e-frecuencias': { es: 'Recuento, Acumuladas, Intervalos y marca de clase, La tabla con huecos.', en: 'Tally, Cumulative frequency, Class intervals and midpoint, Fill the gaps.' },
  '2e-graficos': { es: 'Barras, polígono y sectores, El ángulo del sector, Histograma, ¿Qué gráfico?, Gráfico engañoso.', en: 'Bar charts, line graphs and pie charts, The angle of a sector, Histogram, Which chart?, Misleading chart.' },
  '2e-centralizacion': { es: 'Media, Moda y mediana, En una tabla, Cuartiles.', en: 'Mean, Mode and median, From a table, Quartiles.' },
  '2e-analiza-los-datos': { es: 'El dato que falta, ¿Qué medida representa mejor?, Con hoja de cálculo, Conclusiones.', en: 'The missing value, Which average is best?, With a spreadsheet, Conclusions.' },
  '2e-exponente-negativo': { es: 'a⁰ = 1, a⁻ⁿ = 1/aⁿ, Propiedades con negativos.', en: 'a⁰ = 1, a⁻ⁿ = 1/aⁿ, Laws with negative indices.' },
  '2e-notacion-cientifica': { es: 'Números grandes, Números pequeños, Ordena, Multiplica y divide, La pantalla de la calculadora.', en: 'Large numbers, Small numbers, Put them in order, Multiply and divide, The calculator display.' },
  '2e-decimales-periodicos': { es: '¿Exacto o periódico?, Notación y partes, Fracción generatriz, ¿Qué forma conviene?.', en: 'Terminating or recurring?, Notation and parts, Fraction from a recurring decimal, Which form is best?.' },
  '2e-aproximacion': { es: 'Redondea y trunca, Error absoluto y relativo, ¿Con qué precisión?, Estima.', en: 'Round and truncate, Absolute and relative error, How precise?, Estimate.' },
  '2e-repartos-y-escalas': { es: 'Reparto directo, Reparto inverso, Escalas, Velocidad, distancia y tiempo.', en: 'Sharing in a ratio, Inverse sharing, Scales, Speed, distance and time.' },
  '2e-compras-y-facturas': { es: 'Cambio de moneda, IVA, La factura, ¿Qué oferta sale mejor?.', en: 'Currency exchange, VAT, The bill, Which is the best deal?.' },
  '2e-monomios': { es: 'Valor numérico, Coeficiente, parte literal y grado, Suma monomios semejantes, Multiplica y divide monomios.', en: 'Substitution, Coefficient, letters and degree, Add like terms, Multiply and divide monomials.' },
  '2e-polinomios': { es: 'Reconoce y ordena, Suma y resta, Monomio por polinomio, Polinomio por polinomio, Saca factor común.', en: 'Recognise and order, Add and subtract, Monomial times polynomial, Polynomial times polynomial, Take out a common factor.' },
  '2e-segundo-grado-problemas': { es: '¿Cuántas soluciones?, Prepara antes, Problemas.', en: 'How many solutions?, Tidy it up first, Problems.' },
  '2e-algoritmos-y-patrones': { es: 'El término general, Sigue el algoritmo, Cámbialo, Por tanteo.', en: 'The nth term, Follow the algorithm, Change it, Trial and improvement.' },
  '2e-parabolas': { es: 'Tabla y gráfica, Vértice y eje, ¿Qué tipo de función?, ¿Lineal o cuadrática?.', en: 'Table and graph, Vertex and axis, What kind of function?, Linear or quadratic?.' },
  '2e-angulos-y-triangulos': { es: 'Ángulos de un polígono, ¿Se puede construir?, ¿Qué datos lo determinan?.', en: 'Angles in a polygon, Can it be built?, Which data fix the triangle?.' },
  '2e-medir-y-localizar': { es: 'Unidades de longitud y superficie, ¿Qué se mide y en qué?, Conjeturas, ¿Con qué precisión?, En el plano o el mapa.', en: 'Units of length and area, What is measured, and in what?, Conjectures, How precise?, On the plan or map.' },
  '2e-movimientos': { es: 'Traslación, Simetría, Giro, ¿Qué movimiento?, Ejes y orden de giro.', en: 'Translation, Reflection, Rotation, Which transformation?, Lines of symmetry and order of rotation.' },
  '2e-desarrollos-y-vistas': { es: 'Cuerpos de revolución, ¿Cierra el desarrollo?, Vistas.', en: 'Solids of revolution, Does the net fold up?, Views.' },
  '2e-leelo-ent': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-ent': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-frd': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-frd': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-pro': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-pro': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-alg': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-alg': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-sis': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-sis': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-fun': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-fun': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-geo': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-geo': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-cue': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-cue': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
  '2e-leelo-est': { es: 'Léelo en inglés (2.º ESO).', en: 'Say it in English (year 8).' },
  '2e-errores-est': { es: 'Caza el error (2.º ESO).', en: 'Spot the mistake (year 8).' },
};

const PANEL = { es: 'Panel del profesor', en: 'Teacher’s panel' };

/**
 * Las prácticas publicadas de una unidad, agrupadas en los bloques de la
 * portada (sin bloques vacíos). Si la unidad no tiene bloques, un solo grupo
 * sin título (`titulo: null`).
 */
export function bloquesPublicados(catalogo = CATALOGO, unidad = 2) {
  const publicadas = catalogo.filter(p => p.disponible && p.id !== ID_PLANTILLA && p.unidad === unidad);
  const propios = BLOQUES.filter(b => b.unidad === unidad);
  if (!propios.length) return publicadas.length ? [{ titulo: null, practicas: publicadas }] : [];
  const colocadas = new Set(propios.flatMap(b => b.slugs));
  const bloques = propios.map(b => ({
    titulo: b.titulo,
    practicas: b.slugs.map(slug => publicadas.find(p => p.slug === slug)).filter(Boolean),
  }));
  bloques.push({ titulo: OTRAS, practicas: publicadas.filter(p => !colocadas.has(p.slug)) });
  return bloques.filter(b => b.practicas.length);
}

const enNavegador = typeof document !== 'undefined';
const app = enNavegador ? document.querySelector('#app') : null;
let idioma = leer('practicas.idioma') === 'en' ? 'en' : 'es';

// Con código (4 u 8 caracteres, registrado), las tareas y las fechas son las de su profesor, de su
// espacio en la nube. Mientras llega la respuesta, la copia del navegador; sin copia, las de `tareas.js`
// (y cambian al saber de quién es).
const textoCodigo = enNavegador ? new URLSearchParams(location.search).get('c') ?? leer('practicas.codigo') ?? '' : '';
let contexto = contextoGuardado(textoCodigo);
let codigo = contexto?.codigo ?? leerCodigoSecreto(textoCodigo);
// Vista previa de 2.º: solo sin código (con código manda el suyo). Sin código no se guarda nada.
const pideCurso2 = enNavegador && new URLSearchParams(location.search).get('curso') === '2';
/** La marca sin código: 1.º, o 2.º en la vista previa. */
const marcaSinCodigo = () => (pideCurso2 && !codigo ? { curso: 2, pendientes: [] } : { curso: 1, pendientes: [] });
let marca = contexto?.marca ?? marcaSinCodigo();
let tareas = contexto?.tareas ?? TAREAS;
let unidades = contexto?.unidades ?? unidadesDe(marca.curso);
let profesor = contexto?.profesor ?? null;
let avisoEspacio = null;       // 'no-existe' | 'sin-red' | 'sin-tareas' | null: lo que se dice sobre el espacio del profesor
if (codigo) escribir('practicas.codigo', codigo);

/** Pone las tareas, las fechas y el espacio de un alumno (`null`: sin código, lo de siempre). */
function ponerContexto(c) {
  contexto = c;
  marca = c?.marca ?? marcaSinCodigo();
  tareas = c?.tareas ?? TAREAS;
  unidades = c?.unidades ?? unidadesDe(marca.curso);
  profesor = c?.profesor ?? null;
  avisoEspacio = null;
}

/** Ejercicios terminados de una práctica, según lo guardado en este navegador. */
function hechos(practica) {
  if (!codigo) return 0;
  // (`progresoGuardado` mira también la clave antigua de `divisores/`.) Los `ocultos` no cuentan.
  const ej = progresoGuardado(practica.slug, codigo);
  return ejerciciosVisibles(practica).filter(n => ej[n - 1]?.terminado).length;
}

// Ids de las tareas asignadas a este alumno (copia del navegador; la nube la pone al día en `arrancar`).
let asignacion = codigo ? asignacionGuardada(codigo) : null;
// Su marca (tarea 281: versión breve, plazos propios), del mismo documento; copia del navegador.
let alumno = codigo ? alumnoGuardado(codigo) : null;

/**
 * En qué orden salen las tareas de una unidad: en la actual, de la más nueva a la más
 * antigua (la de esta semana, arriba); en las anteriores, en su orden (semana 1, 2…).
 */
/** La unidad actual sale siempre abierta (ahí está la tarea nueva); las demás, solo si el alumno la abrió. */
export const unidadSaleAbierta = (seccion, abiertas = {}) => Boolean(seccion.actual) || Boolean(abiertas[seccion.unidad.n]);

export const ordenTareas =(tareas, actual) => (actual ? [...tareas].reverse() : [...tareas]);

/** Las tareas de una unidad, con su plazo y lo que lleva el alumno en cada una. */
function htmlTareas(t, tareas, actual) {
  if (!tareas.length) return '';
  const hoyDia = diaDe(new Date());
  const fila = general => {
    // La tarea del alumno (versión breve, plazo propio; tarea 281): de ella salen su nota y su plazo.
    const tarea = codigo ? tareaPara(general, alumno) : general;
    const est = codigo ? estadoTarea(tarea, progresoDeTarea(tarea, codigo)) : null;
    const plazo = est ? vistaPlazo(tarea, est, hoyDia, asignadaAMi(tarea, asignacion), t) : null;
    // Con reto (tarea 205), lo que suma encima de los 100.
    const extra = est?.extra ? ` <span class="etiqueta etiqueta--ok">${t.semana_reto_extra(est.extra)}</span>` : '';
    const etiqueta = !est?.empezada ? ''
      : est.cumplida ? `<span class="etiqueta etiqueta--ok">✓ ${t.semana_cumplida}</span>${extra}`
        : `<span class="etiqueta">${t.semana_marcador_puntos(est.base, est.maximo)}</span>${extra}`;
    const tipo = plazo ? `<span class="etiqueta etiqueta--${plazo.tipo}">${plazo.etiqueta}</span>` : '';
    const frase = plazo?.frase ? `<span class="portada__plazo portada__plazo--${plazo.estado}">${plazo.frase}</span>` : '';
    return `
      <li class="lista__item">
        <div><h3>${esc(tarea.titulo[idioma])}</h3><div class="portada__estado">${tipo}${frase}</div>${etiqueta}</div>
        <a class="boton ${est?.cumplida ? 'secundario' : ''}" href="semana.html?t=${tarea.id}${codigo ? `&c=${codigo}` : ''}">${t.portada_abrir}</a>
      </li>`;
  };
  return `
      <h3 class="portada__bloque">${t.unidad_tareas}</h3>
      <ul class="lista">${ordenTareas(tareas, actual).map(fila).join('')}</ul>`;
}

/** Una sección propia (la ortografía) se pliega y solo sale abierta si el alumno la abrió (se recuerda por su id). */
export const seccionSaleAbierta = (id, abiertas = {}) => Boolean(abiertas[id]);

/**
 * La sección del problema de ingenio de la semana (voluntario): sale abierta mientras el alumno no la pliegue,
 * y solo los días en que hay algo que enseñar. Los problemas los programa Juan Luis para sus alumnos
 * (y para quien entra sin código): los de otros profesores no la ven.
 */
export const veIngenio = profesor => !profesor || profesor === PROFESOR_UID;

function htmlIngenio(t, abiertas) {
  const toca = veIngenio(profesor) ? problemaDe(fechaISO(new Date())) : null;
  if (!toca) return '';
  const { actual, anterior } = toca;
  return `<details class="portada__unidad" data-seccion="ingenio"${abiertas.ingenio === false ? '' : ' open'}>
          <summary><h2 class="portada__titulo-unidad">${t.ingenio_titulo}</h2></summary>
          <ul class="lista"><li class="lista__item">
            <div><h3>${esc((actual ?? anterior).titulo[idioma])}</h3><div class="detalle">${actual ? t.ingenio_ayuda(Boolean(anterior)) : t.ingenio_solo_solucion}</div></div>
            <a class="boton" href="ingenio/">${t.portada_abrir}</a>
          </li></ul></details>`;
}

/** Una sección de unidad: sus tareas y sus prácticas (con subtítulos si la unidad tiene bloques). */
function htmlUnidad(t, seccion, filaPractica) {
  // Las de una sección propia (`seccion` en el catálogo) salen en la suya, no en la de su unidad.
  const grupos = bloquesPublicados(CATALOGO.filter(p => !p.seccion), seccion.unidad.n);
  const practicas = grupos.map(b => `
      ${b.titulo ? `<h4 class="portada__subbloque">${b.titulo[idioma]}</h4>` : ''}
      <ul class="lista">${b.practicas.map(filaPractica).join('')}</ul>`).join('');
  return `
      ${htmlTareas(t, seccion.tareas, seccion.actual)}
      ${practicas ? `<h3 class="portada__bloque portada__bloque--todas">${t.unidad_practicas}</h3>${practicas}` : ''}`;
}

/**
 * El bloque de 1.º de un alumno de 2.º (null si es de 1.º): sus tareas de pendientes, si las tiene, y
 * las prácticas de 1.º por unidad, cada unidad plegada. Sale abierto mientras le quede alguna tarea de
 * pendientes sin cumplir; si no, como lo dejó el alumno.
 */
function htmlPrimero(t, abiertas, filaPractica) {
  const bloque = bloquePrimero(marca, { hoy: fechaISO(new Date()), tareas });
  if (!bloque) return '';
  const porHacer = codigo && bloque.tareas.some(g => {
    const tarea = tareaPara(g, alumno);
    return !estadoTarea(tarea, progresoDeTarea(tarea, codigo)).cumplida;
  });
  const abierto = porHacer || seccionSaleAbierta('primero', abiertas);
  const unidadesDePrimero = bloque.unidades.map(({ unidad, practicas }) => `
      <details class="portada__primero" data-unidad-primero="${unidad.n}">
        <summary style="cursor:pointer;padding:.45rem 0"><h3 class="portada__subbloque" style="display:inline">${t.unidad_titulo(unidad.n, unidad.titulo[idioma])}</h3></summary>
        <ul class="lista">${practicas.map(filaPractica).join('')}</ul>
      </details>`).join('');
  const repaso = SECCIONES.filter(s => bloque.repaso.some(p => p.seccion === s.id)).map(s => `
      <h3 class="portada__bloque">${s.titulo[idioma]}</h3>
      <ul class="lista">${bloque.repaso.filter(p => p.seccion === s.id).map(filaPractica).join('')}</ul>`).join('');
  return `<details class="portada__unidad" data-seccion="primero"${abierto ? ' open' : ''}>
          <summary><h2 class="portada__titulo-unidad">${bloque.titulo[idioma]}</h2></summary>
          ${htmlTareas(t, bloque.tareas, false)}
          ${unidadesDePrimero ? `<h3 class="portada__bloque portada__bloque--todas">${t.unidad_practicas}</h3>${unidadesDePrimero}` : ''}
          ${repaso}</details>`;
}

function pintar() {
  const t = T[idioma];
  document.documentElement.lang = idioma;
  document.title = t.portada_titulo;
  document.querySelector('#cabecera-titulo').textContent = t.portada_titulo;
  document.querySelector('#idiomas').innerHTML = ['es', 'en']
    .map(i => `<button type="button" data-idioma="${i}" aria-pressed="${i === idioma}">${i.toUpperCase()}</button>`).join('');

  const fila = p => {
    const n = hechos(p);
    const total = ejerciciosVisibles(p).length;
    const completa = n === total;
    const etiqueta = n ? `<span class="etiqueta ${completa ? 'etiqueta--ok' : ''}">${completa ? '✓ ' : ''}${t.portada_hechos(n, total)}</span>` : '';
    return `
      <li class="lista__item">
        <div><h3>${esc(p.nombre[idioma])}</h3><div class="detalle">${DESCRIPCION[p.slug]?.[idioma] ?? ''}</div>${etiqueta}</div>
        <a class="boton ${completa ? 'secundario' : ''}" href="${p.ruta}${codigo ? `?c=${codigo}` : ''}">${t.portada_abrir}</a>
      </li>`;
  };
  // Todas las unidades se pliegan. La actual sale siempre abierta; las anteriores, plegadas salvo las que abrió el alumno (se recuerda).
  const abiertas = unidadesAbiertas();
  const previa = marca.curso === 2 && !codigo;
  const porUnidad = seccionesPorUnidad(fechaISO(new Date()), { tareas, unidades, previa });
  const deUnidades = porUnidad.map(s => {
    const titulo = t.unidad_titulo(numeroDeUnidad(s.unidad), s.unidad.titulo[idioma]);
    return `<details class="portada__unidad" data-unidad="${s.unidad.n}" data-actual="${Boolean(s.actual)}"${unidadSaleAbierta(s, abiertas) ? ' open' : ''}>
          <summary><h2 class="portada__titulo-unidad">${titulo}</h2></summary>${htmlUnidad(t, s, fila)}</details>`;
  });
  const propias = seccionesPropias({ curso: marca.curso }).map(({ seccion, practicas }) => `<details class="portada__unidad" data-seccion="${seccion.id}"${seccionSaleAbierta(seccion.id, abiertas) ? ' open' : ''}>
          <summary><h2 class="portada__titulo-unidad">${seccion.titulo[idioma]}</h2></summary>
          <ul class="lista">${practicas.map(fila).join('')}</ul></details>`);
  // El problema de ingenio, lo primero: es una sola tarjeta, y debajo de la unidad actual no se vería.
  // Las secciones propias, debajo de la unidad actual y encima de las anteriores (arriba del todo si la actual no sale).
  // El bloque de 1.º de un alumno de 2.º, detrás de las secciones propias.
  const hayActual = Boolean(porUnidad[0]?.actual);
  const primero = htmlPrimero(t, abiertas, fila);
  const secciones = [htmlIngenio(t, abiertas), ...deUnidades.slice(0, hayActual ? 1 : 0), ...propias, primero, ...deUnidades.slice(hayActual ? 1 : 0)].join('');
  const frase = { 'no-existe': t.entrada_no_existe, 'sin-red': t.espacio_sin_red, 'sin-tareas': t.espacio_sin_tareas }[avisoEspacio];
  app.innerHTML = `
    <section>
      ${previa ? `<div class="aviso">${t.portada_previa_2}</div>` : ''}
      ${frase ? `<div class="aviso ${avisoEspacio === 'sin-tareas' ? '' : 'aviso--error'}">${frase}</div>` : ''}
      <p>${t.portada_ayuda}${codigo ? ` <span class="portada__codigo">${t.portada_codigo(codigo)}</span>
        <button type="button" class="discreto" id="cerrar-sesion">${t.cambiar_codigo}</button>` : ''}</p>
      ${secciones || `<p class="vacio">${t.portada_vacia}</p>`}
      <p class="portada__pie"><a href="profesor.html">${PANEL[idioma]}</a></p>
    </section>`;
  for (const d of app.querySelectorAll('details[data-unidad]:not([data-actual="true"])')) {
    d.addEventListener('toggle', () => recordarUnidad(d.dataset.unidad, d.open));
  }
  for (const d of app.querySelectorAll('details[data-seccion]')) {
    d.addEventListener('toggle', () => recordarUnidad(d.dataset.seccion, d.open));
  }
  app.querySelector('#cerrar-sesion')?.addEventListener('click', () => {
    cerrarSesion();
    codigo = null;
    ponerContexto(null);
    asignacion = null;
    alumno = null;
    pintar();
  });
}

if (enNavegador) {
  document.querySelector('#idiomas').addEventListener('click', ev => {
    const elegido = ev.target.closest('[data-idioma]')?.dataset.idioma;
    if (!elegido || elegido === idioma) return;
    idioma = elegido;
    escribir('practicas.idioma', idioma);
    pintar();
  });
  // Al volver atrás desde una práctica, se actualiza lo hecho.
  addEventListener('pageshow', pintar);
  pintar();
  arrancar();
}

/**
 * Con código, de qué profesor es y cuáles son sus tareas (la copia del navegador ya está pintada).
 */
async function arrancar() {
  const suyo = codigo;
  if (suyo) {
    const c = await identificar(suyo);
    if (suyo !== codigo) return;
    if (c.error === 'no-existe') {
      // Un código que la nube no conoce no se recuerda: se vuelve a la portada sin sesión.
      borrar('practicas.codigo');
      cerrarSesion();
      codigo = null;
      ponerContexto(null);
      avisoEspacio = 'no-existe';
      return pintar();
    }
    if (c.error) {
      // Sin red y sin copia: las prácticas se pueden hacer; las tareas, no se saben.
      ponerContexto(null);
      tareas = [];
      avisoEspacio = 'sin-red';
      return pintar();
    }
    ponerContexto(c);
    avisoEspacio = c.sinConfig ? 'sin-red' : tareas.length ? null : 'sin-tareas';
    asignacion = asignacionGuardada(codigo);
    alumno = alumnoGuardado(codigo);
    pintar();
  }
  // Con alguna tarea asignada, se mira la asignación en la nube (como mucho 4 s) y se repinta si cambia.
  // Sin ninguna, también, por la marca del alumno (tarea 281), pero como mucho una vez cada media hora.
  if (codigo && tocaLeerAsignacion(suyo, { asignada: tareas.some(x => x.asignada) })) {
    const antes = JSON.stringify([asignacion, alumno?.breve, alumno?.plazos]);
    cargarAsignacion(suyo, { profesor }).then(lista => {
      if (suyo !== codigo) return;
      asignacion = lista;
      alumno = alumnoGuardado(suyo);
      if (JSON.stringify([asignacion, alumno?.breve, alumno?.plazos]) !== antes) pintar();
    });
  }
}
