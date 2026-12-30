// Base común de las prácticas de la unidad 2 (practicas/_comun/), panel del
// profesor (practicas/resultados.js) y práctica de plantilla: códigos,
// contador, aritmética por fuerza bruta y el contrato de la base.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as divisores from '../divisores/logica.js';
import { CATALOGO, ID_PLANTILLA, practicaPorSlug, practicaPorId } from '../practicas/_comun/catalogo.js';
import { crearRng } from '../practicas/_comun/rng.js';
import {
  ALFABETO, MAX_ALUMNOS, codigoAlumno, leerCodigoAlumno, leerCodigoResultado, extraerCodigosResultado,
} from '../practicas/_comun/codigos.js';
import { ejercicioNuevo, anotar, queHaPasado, migrarProgreso, diaDe, fechaDeDia, OBJETIVO, PENALIZACION, VIDAS, RACHA, EXTRA } from '../practicas/_comun/contador.js';
import { readFileSync } from 'node:fs';
import {
  validarPractica, parametrosDe, claveProgreso, documentoNube, claveIdiomaFijo,
  modoIdioma, crearSecuenciaIdiomas, sinCodigo, ambitoDe, ubicacionProgreso, progresoGuardado, sincronizarGuardado, tareaSupuesta,
} from '../practicas/_comun/base.js';
import { TAREAS, tareaPorId } from '../practicas/_comun/tareas.js';
import { leerDocumentoRest } from '../practicas/_comun/nube.js';
import {
  PRIMOS, esPrimo, factorizar, valorDe, divisores as divisoresDe, parejasDivisores, raizEntera, mcd, mcm, sumaCifras, cifras,
  criterio, CRITERIOS, multiplicarFact, dividirFact, esMultiploFact, mcdFact, mcmFact, htmlFact, textoFact,
} from '../practicas/_comun/aritmetica.js';
import { T, TRADUCCION, unir, esc, fechaCorta } from '../practicas/_comun/textos.js';
import { pegarSignos, SIGNOS_CIERRE, SIGNOS_APERTURA } from '../practicas/_comun/piezas.js';
import { juntarResultados, juntarResumen, leerDocumentos } from '../practicas/resultados.js';
import {
  generarPrimo, clasePrimo, primosAProbar, generarFactorizacion, esFactorizacionDe, factDe, BASES, EXPONENTE_MAXIMO, NUMEROS,
} from '../practicas/plantilla/logica.js';
import { TX } from '../practicas/plantilla/textos.js';

const LIMITE = 500;

// Definiciones independientes de las del código, por fuerza bruta.
const divideA = (d, n) => { for (let k = 0; k <= n; k++) if (d * k === n) return true; return false; };
const divisoresBrutos = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => divideA(d, n));
const primoBruto = n => n >= 2 && divisoresBrutos(n).length === 2;

// --- Catálogo ---------------------------------------------------------------------

test('catálogo: los ids y los slugs fijados por el reparto, sin repetir', () => {
  assert.deepEqual(CATALOGO.map(p => [p.id, p.slug, p.nEjercicios]), [
    [0, 'divisores', 6], [1, 'semaforo', 4], [2, 'rectangulos', 3], [3, 'recta', 3], [4, 'criba', 3], [5, 'arbol', 3],
    [6, 'divisiones', 3], [7, 'fabrica', 2], [8, 'venn', 4], [9, 'imposibles', 3], [10, 'clasificador', 3], [11, 'reloj', 3],
    [12, 'baldosas', 3], [13, 'errores', 3], [14, 'leelo', 3], [15, 'factorizaciones', 3], [16, 'parentesis', 4],
    [17, 'jerarquia', 4], [18, 'exponente', 3], [19, 'raiz', 3], [20, 'division', 4], [21, 'expresion', 3], [22, 'redondeo', 3],
    [23, 'constructor', 3], [24, 'distributiva', 3], [25, 'potencias10', 3], [26, 'dictado', 3], [27, 'mental', 2],
    [28, 'especiales', 2], [29, 'errores1', 4], [30, 'propiedades', 3], [32, 'por-primos', 5],
    [46, 'fichas-de-pablo', 8],
    [83, 'tabla-propiedades', 1],   // tarea 206: reto de la U2
    // Unidad 3 (tarea 79).
    [33, 'termometro', 5], [34, 'opuestos', 4], [35, 'situaciones', 3], [36, 'saltos', 5], [37, 'dos-signos', 4],
    [38, 'signos-producto', 5], [39, 'potencias-enteros', 4], [40, 'jerarquia-enteros', 4], [41, 'parentesis-enteros', 5],
    [80, 'coloca-enteros', 3],   // tarea 199: fuera del rango 33-44 de la 79
    [42, 'errores3', 3], [43, 'variacion', 5], [44, 'leelo3', 4],
    [45, 'ortografia', 11],
    // Ortografía en bloques (tarea 134): sección propia de la portada.
    [64, 'ortografia-tildes', 4], [65, 'ortografia-letras', 6], [66, 'ortografia-puntuacion', 4],
    [67, 'ortografia-palabras', 3], [68, 'ortografia-ampliacion', 4],
    // Segunda ampliación, con gramática (tarea 245).
    [99, 'ortografia-verbos', 7], [100, 'ortografia-textos', 4], [101, 'gramatica-concordancia', 4], [102, 'gramatica-usos', 4],
    // Unidad 4 (tarea 98).
    [47, 'que-fraccion', 4], [48, 'equivalentes', 4], [49, 'simplifica', 3], [50, 'compara', 4], [51, 'fraccion-de', 5],
    [52, 'suma-resta', 5], [53, 'multiplica-divide', 5], [54, 'combinadas-fracciones', 3], [81, 'coloca-fracciones', 3], [55, 'errores4', 4], [56, 'leelo4', 4],
    // Unidad 5 (tarea 122).
    [57, 'lee-decimales', 4], [58, 'compara-decimales', 4], [59, 'suma-resta-decimales', 4], [60, 'multiplica-divide-decimales', 7],
    [82, 'coloca-decimales', 3], [61, 'fraccion-decimal', 4], [62, 'errores5', 4], [63, 'leelo5', 4],
    // Unidad 6 (tarea 144).
    [69, 'traduce', 4], [70, 'valor-numerico', 4], [71, 'terminos-semejantes', 4], [72, 'es-solucion', 4], [73, 'transposicion', 5],
    [74, 'resuelve', 5], [75, 'parentesis-algebra', 4], [76, 'denominadores', 4], [77, 'problemas-ecuaciones', 7], [78, 'errores6', 4],
    [79, 'leelo6', 4],
    // Unidad 7 (tarea 211).
    [84, 'razones', 4], [85, 'tabla-proporcional', 4], [86, 'regla-de-tres', 4], [87, 'inversa', 4], [88, 'directa-o-inversa', 3],
    [89, 'repartos', 4], [90, 'tres-escrituras', 4], [91, 'tanto-por-ciento', 4], [92, 'que-porcentaje', 4], [93, 'descuentos', 5],
    [94, 'escalas', 4], [95, 'unidades', 5], [96, 'problemas-proporcion', 5], [97, 'errores7', 4], [98, 'leelo7', 4],
    // Unidad 8 (tarea 257).
    [103, 'clasifica-angulo', 3], [104, 'angulo-que-falta', 4], [105, 'unidades-superficie', 4], [106, 'perimetro-o-area', 3],
    [107, 'hipotenusa-o-cateto', 4], [108, 'pitagoras-figura', 4], [109, 'nombra-poligono', 3], [110, 'nombre-mas-preciso', 5],
    [111, 'elementos-circunferencia', 3], [112, 'que-movimiento', 3], [113, 'cuenta-ejes', 3], [114, 'errores8', 4], [115, 'leelo8', 4],
    [116, 'repaso', 8],   // repaso de todo: el ejercicio n, tras el examen final de la unidad n
    // Prácticas de 2.º (reparto P2E, ficha 07).
    [117, '2e-combinadas-enteros', 4], [118, '2e-potencias', 4], [119, '2e-raices', 5], [120, '2e-fracciones-signo', 4],
    [121, '2e-combinadas-fracciones', 4], [122, '2e-decimales', 4], [123, '2e-recta-y-orden', 4], [124, '2e-problemas-fracciones', 3],
    [125, '2e-magnitudes', 3], [126, '2e-proporcionalidad', 4], [127, '2e-porcentajes', 4], [128, '2e-variaciones', 4],
    [129, '2e-lenguaje-algebraico', 4], [130, '2e-identidades-notables', 3], [131, '2e-ecuaciones', 4], [132, '2e-problemas-ecuaciones', 4],
    [133, '2e-segundo-grado', 4], [134, '2e-dos-incognitas', 3], [135, '2e-metodos-sistemas', 5], [136, '2e-sistema-grafico', 3],
    [137, '2e-problemas-sistemas', 3], [138, '2e-coordenadas', 4], [139, '2e-lee-la-grafica', 4], [140, '2e-crecimiento', 4],
    [141, '2e-funcion-lineal', 4], [142, '2e-rectas-y-modelos', 3], [143, '2e-pitagoras', 4], [144, '2e-areas', 4],
    [145, '2e-semejanza', 5], [146, '2e-poliedros', 4], [147, '2e-areas-cuerpos', 5], [148, '2e-volumenes', 5],
    [149, '2e-capacidad', 4], [150, '2e-poblacion-y-variables', 3], [151, '2e-frecuencias', 4], [152, '2e-graficos', 5],
    [153, '2e-centralizacion', 4], [154, '2e-analiza-los-datos', 4], [155, '2e-exponente-negativo', 3], [156, '2e-notacion-cientifica', 5],
    [157, '2e-decimales-periodicos', 4], [158, '2e-aproximacion', 4], [159, '2e-repartos-y-escalas', 4], [160, '2e-compras-y-facturas', 4],
    [161, '2e-monomios', 4], [162, '2e-polinomios', 5], [163, '2e-segundo-grado-problemas', 3], [164, '2e-algoritmos-y-patrones', 4],
    [165, '2e-parabolas', 4], [166, '2e-angulos-y-triangulos', 3], [167, '2e-medir-y-localizar', 5], [168, '2e-movimientos', 5],
    [169, '2e-desarrollos-y-vistas', 3], [170, '2e-leelo-ent', 4], [171, '2e-errores-ent', 4], [172, '2e-leelo-frd', 4],
    [173, '2e-errores-frd', 4], [174, '2e-leelo-pro', 4], [175, '2e-errores-pro', 4], [176, '2e-leelo-alg', 4],
    [177, '2e-errores-alg', 4], [178, '2e-leelo-sis', 4], [179, '2e-errores-sis', 4], [180, '2e-leelo-fun', 4],
    [181, '2e-errores-fun', 4], [182, '2e-leelo-geo', 4], [183, '2e-errores-geo', 4], [184, '2e-leelo-cue', 4],
    [185, '2e-errores-cue', 4], [186, '2e-leelo-est', 4], [187, '2e-errores-est', 4],
    [31, 'plantilla', 2],
  ]);
  const u3 = CATALOGO.filter(p => p.id >= 33 && p.id <= 44);
  assert.ok(u3.every(p => p.unidad === 3 && !p.transversal), 'las doce de la unidad 3');
  assert.equal(u3.reduce((s, p) => s + p.nEjercicios, 0), 51, 'número de ejercicios fijado por el reparto (51 en total)');
  const u4 = CATALOGO.filter(p => p.id >= 47 && p.id <= 56);
  assert.ok(u4.every(p => p.unidad === 4 && !p.transversal), 'las diez de la unidad 4');
  assert.equal(u4.reduce((s, p) => s + p.nEjercicios, 0), 41, 'número de ejercicios fijado por el reparto (41 en total; el 5 de fraccion-de, tarea 254; el 4 de errores4, JL 16-12-2026)');
  const u5 = CATALOGO.filter(p => p.id >= 57 && p.id <= 63);
  assert.ok(u5.every(p => p.unidad === 5 && !p.transversal), 'las siete de la unidad 5');
  assert.equal(u5.reduce((s, p) => s + p.nEjercicios, 0), 31, 'número de ejercicios fijado por el reparto (31 en total, con el 7 de multiplica-divide-decimales, tarea 255, y el 4 de errores5, JL 16-12-2026)');
  const u6 = CATALOGO.filter(p => p.id >= 69 && p.id <= 79);
  assert.ok(u6.every(p => p.unidad === 6 && !p.transversal), 'las once de la unidad 6');
  assert.equal(u6.reduce((s, p) => s + p.nEjercicios, 0), 49, 'número de ejercicios fijado por el reparto (49 en total, con el 4 de errores6, JL 16-12-2026, y los cuatro de la tarea 291: resuelve 5, valor-numerico 4 y problemas-ecuaciones 6 y 7)');
  const u7 = CATALOGO.filter(p => p.id >= 84 && p.id <= 98);
  assert.ok(u7.every(p => p.unidad === 7 && !p.transversal), 'las quince de la unidad 7');
  assert.equal(u7.reduce((s, p) => s + p.nEjercicios, 0), 62, 'número de ejercicios fijado por el reparto (62 en total; 57 sin `unidades`; el 4 de errores7, JL 16-12-2026)');
  const u8 = CATALOGO.filter(p => p.id >= 103 && p.id <= 115);
  assert.ok(u8.every(p => p.unidad === 8 && !p.transversal), 'las trece de la unidad 8');
  assert.equal(u8.reduce((s, p) => s + p.nEjercicios, 0), 47, 'número de ejercicios fijado por el reparto (47 en total: el 4 de errores8, JL 16-12-2026, y los dos de la tarea 293, 30-12-2026)');
  assert.equal(new Set(CATALOGO.map(p => p.id)).size, CATALOGO.length, 'ids distintos');
  assert.equal(new Set(CATALOGO.map(p => p.slug)).size, CATALOGO.length, 'slugs distintos');
  for (const p of CATALOGO) {
    assert.ok(Number.isInteger(p.id) && p.id >= 0, 'el id es un entero no negativo (sin tope: no viaja en ningún código)');
    assert.ok(Number.isInteger(p.nEjercicios) && p.nEjercicios >= 1);
    assert.ok(p.nombre.es && p.nombre.en && p.ruta.endsWith('/'));
    assert.match(p.slug, /^[a-z0-9-]+$/, 'el slug vale para el id del documento de Firestore');
    assert.equal(practicaPorSlug(p.slug), p);
    assert.equal(practicaPorId(p.id), p);
  }
  assert.equal(practicaPorSlug('no-existe'), null);
  assert.equal(practicaPorId(999), null);
  assert.equal(ID_PLANTILLA, 31);
});

// --- Azar -------------------------------------------------------------------------

test('rng: da exactamente lo mismo que el de divisores/', () => {
  const a = crearRng(123), b = divisores.crearRng(123);
  for (let i = 0; i < 200; i++) assert.equal(a.azar(), b.azar());
  assert.deepEqual(crearRng(7).barajar([1, 2, 3, 4, 5, 6]), divisores.crearRng(7).barajar([1, 2, 3, 4, 5, 6]));
  assert.equal(crearRng(9).entero(1, 1000), divisores.crearRng(9).entero(1, 1000));
});

// --- Códigos ----------------------------------------------------------------------

test('códigos de alumno: los mismos que en divisores/ para los 1024', () => {
  assert.equal(ALFABETO, divisores.ALFABETO);
  assert.equal(MAX_ALUMNOS, divisores.MAX_ALUMNOS);
  for (let i = 0; i < MAX_ALUMNOS; i++) {
    const c = codigoAlumno(i);
    assert.equal(c, divisores.codigoAlumno(i));
    assert.equal(leerCodigoAlumno(c), i);
    assert.equal(leerCodigoAlumno(` ${c.toLowerCase()} `), i, 'da igual en minúsculas o con espacios');
  }
  for (const malo of ['', 'ABC', 'ABCDE', 'AB1D', 'ABOD']) assert.equal(leerCodigoAlumno(malo), null);
});

test('códigos de alumno: los inventados se leen igual que en divisores/', () => {
  const rng = crearRng(5);
  for (let i = 0; i < 5000; i++) {
    const texto = Array.from({ length: 4 }, () => rng.elegir([...ALFABETO])).join('');
    assert.equal(leerCodigoAlumno(texto), divisores.leerCodigoAlumno(texto));
  }
});

test('código de resultado: el de 12 caracteres de divisores/ se lee como práctica 0', () => {
  const ejercicios = divisores.EJERCICIOS.map(n => ({ terminado: n < 3, fallos: n }));
  const viejo = divisores.codigoResultado(17, ejercicios, 36);
  // El código antiguo solo trae los cinco ejercicios de entonces (el 6, los bichos, llegó después).
  assert.deepEqual(leerCodigoResultado(viejo), { practica: 0, indice: 17, ejercicios, dia: 36 });
  assert.deepEqual(leerCodigoResultado(viejo.toLowerCase().replaceAll('-', ' ')), { practica: 0, indice: 17, ejercicios, dia: 36 });
  assert.equal(leerCodigoResultado('ABCD-EFGH-JKLM'), null);
});

test('código de resultado: el de 16 caracteres por práctica ya no existe, y uno al azar tampoco vale', () => {
  const rng = crearRng(21);
  let validos = 0;
  for (const largo of [12, 16]) {
    for (let i = 0; i < 10000; i++) {
      if (leerCodigoResultado(Array.from({ length: largo }, () => rng.elegir([...ALFABETO])).join('')) !== null) validos++;
    }
  }
  assert.equal(validos, 0, `${validos} códigos al azar válidos`);
  for (const malo of ['', 'ABCD-EFGH', 'ABCD-EFGH-JKLM-NPQR', 'ABCD-EFGH-JKLM-NPQR-STUV']) assert.equal(leerCodigoResultado(malo), null);
});

test('extraerCodigosResultado: encuentra los de 12 en un texto cualquiera y avisa de los de 16', () => {
  const de12 = divisores.codigoResultado(3, divisores.EJERCICIOS.map(() => ({ terminado: true, fallos: 0 })), 36);
  const otro12 = divisores.codigoResultado(9, divisores.EJERCICIOS.map(() => ({ terminado: false, fallos: 2 })), 37);
  const texto = `Hola profe, soy Ana. El de divisores: ${de12.toLowerCase()}. Gracias.
    Luis: ${otro12.replaceAll('-', ' ')}   (y otra vez ${de12})
    Sin guiones: ${de12.replaceAll('-', '')}`;
  assert.deepEqual(extraerCodigosResultado(texto), [de12, otro12]);
  assert.deepEqual(extraerCodigosResultado('nada que ver, 123456'), []);
  // Uno de 12 pegado a una palabra de cuatro letras no se toma por uno más largo.
  assert.deepEqual(extraerCodigosResultado(`${de12} para`), [de12]);
  assert.deepEqual(extraerCodigosResultado(`casa ${de12}`), [de12]);
  // Lo que tiene la forma pero no es válido sale también, para avisar: un código de 16
  // (el de práctica, que ya no existe) sale con sus doce primeros caracteres.
  assert.deepEqual(extraerCodigosResultado('ABCD-EFGH-JKLM-NPQR'), ['ABCD-EFGH-JKLM']);
  assert.equal(leerCodigoResultado('ABCD-EFGH-JKLM-NPQR'), null);
});

// --- Contador ---------------------------------------------------------------------

test('contador: por defecto 10 puntos, −1 por fallo, 5 vidas y 5 seguidos dan 1 extra', () => {
  assert.deepEqual([OBJETIVO, PENALIZACION, VIDAS, RACHA, EXTRA], [10, 1, 5, 5, 1]);
  assert.deepEqual(ejercicioNuevo(), { puntos: 0, objetivo: 10, vidas: 5, racha: 0, aciertos: 0, fallos: 0, rapidos: 0, reinicios: 0, terminado: false, dia: 0, repeticiones: 0 });
  let ej = ejercicioNuevo();
  const vistos = [];
  for (let i = 0; i < 9; i++) { ej = anotar(ej, true, 7); vistos.push(ej.puntos); }
  assert.deepEqual(vistos, [1, 2, 3, 4, 6, 7, 8, 9, 10], 'el quinto seguido vale doble');
  assert.deepEqual([ej.terminado, ej.dia, ej.aciertos, ej.racha], [true, 7, 9, 9]);
  assert.equal(anotar(ej, false, 10), ej, 'una vez terminado ya no cambia');
  // Sin racha: 10 aciertos justos; el fallo quita 1 punto y 1 vida y corta la racha.
  let b = ejercicioNuevo();
  for (let i = 0; i < 4; i++) b = anotar(b, true, 1);
  b = anotar(b, false, 1);
  assert.deepEqual([b.puntos, b.vidas, b.racha, b.aciertos, b.fallos], [3, 4, 0, 4, 1]);
  for (let i = 0; i < 4; i++) b = anotar(b, true, 1);
  assert.deepEqual([b.puntos, b.racha, b.terminado], [7, 4, false], 'la racha empieza de nuevo tras el fallo');
  b = anotar(b, true, 2);
  assert.deepEqual([b.puntos, b.terminado], [9, false]);
  b = anotar(b, true, 3);
  assert.deepEqual([b.puntos, b.terminado, b.dia], [10, true, 3]);
  // Los puntos nunca pasan del objetivo ni bajan de 0.
  let c = ejercicioNuevo(5);
  for (let i = 0; i < 5; i++) c = anotar(c, true, 1);
  assert.deepEqual([c.puntos, c.terminado], [5, true], 'el extra del quinto no pasa del objetivo');
  assert.deepEqual([anotar(ejercicioNuevo(), false, 1).puntos, anotar(ejercicioNuevo(), false, 1).fallos], [0, 1]);
});

test('contador: sin vidas, el ejercicio vuelve a empezar y los fallos se conservan', () => {
  let ej = ejercicioNuevo();
  for (let i = 0; i < 3; i++) ej = anotar(ej, true, 1);
  const vidas = [];
  for (let i = 0; i < 4; i++) { ej = anotar(ej, false, 1); vidas.push(ej.vidas); }
  assert.deepEqual(vidas, [4, 3, 2, 1]);
  assert.deepEqual([ej.puntos, ej.aciertos, ej.fallos, ej.reinicios], [0, 3, 4, 0]);
  ej = anotar(ej, false, 1);
  assert.deepEqual([ej.puntos, ej.vidas, ej.aciertos, ej.fallos, ej.reinicios, ej.racha, ej.terminado], [0, 5, 0, 5, 1, 0, false]);
  // Con vidas a medida (el juego puede pedir 3), se reponen las declaradas.
  let g = ejercicioNuevo(10, 3);
  for (let i = 0; i < 3; i++) g = anotar(g, false, 1, { vidas: 3 });
  assert.deepEqual([g.vidas, g.reinicios], [3, 1]);
});

test('contador: objetivo y penalización a medida (la criba usa 5; los paréntesis, 0 de penalización)', () => {
  let ej = ejercicioNuevo(5);
  assert.deepEqual([ej.puntos, ej.objetivo], [0, 5]);
  ej = anotar(anotar(ej, true, 1), false, 1, { penalizacion: 0 });
  assert.deepEqual([ej.puntos, ej.vidas, ej.fallos], [1, 4, 1], 'con penalización 0 se pierde la vida pero no el punto');
  for (let i = 0; i < 4; i++) ej = anotar(ej, true, 2);
  assert.ok(ej.terminado);
  assert.equal(ej.dia, 2);
  assert.equal(anotar({ ...ejercicioNuevo(), puntos: 7 }, false, 1, { penalizacion: 3 }).puntos, 4);
  assert.equal(anotar({ ...ejercicioNuevo(), puntos: 2 }, false, 1, { penalizacion: 3 }).puntos, 0, 'nunca por debajo de 0');
  assert.equal(anotar(ejercicioNuevo(), true, 1, { racha: 0 }).puntos, 1, 'racha 0 = sin extra');
  let r = ejercicioNuevo();
  for (let i = 0; i < 3; i++) r = anotar(r, true, 1, { racha: 3, extra: 2 });
  assert.equal(r.puntos, 5, 'racha y extra a medida');
});

test('contador: las pistas se suman a los fallos sin tocar puntos ni vidas', () => {
  let ej = anotar(ejercicioNuevo(4), true, 1, { pistas: 2 });
  assert.deepEqual([ej.puntos, ej.vidas, ej.aciertos, ej.fallos, ej.racha], [1, 5, 1, 2, 1]);
  ej = anotar(ej, false, 1, { pistas: 1 });
  assert.deepEqual([ej.puntos, ej.vidas, ej.aciertos, ej.fallos], [0, 4, 1, 4], 'un fallo con una pista: dos fallos');
  ej = anotar(ej, true, 1);
  assert.equal(ej.fallos, 4);
});

test('contador: queHaPasado resume el cambio para el feedback', () => {
  const a = { ...ejercicioNuevo(), puntos: 4, aciertos: 4, racha: 4 };
  assert.deepEqual(queHaPasado(a, anotar(a, true, 1)), { ganados: 2, perdidos: 0, extra: true, reinicio: false, vidas: 5 });
  const b = { ...ejercicioNuevo(), puntos: 3, aciertos: 3, racha: 1 };
  assert.deepEqual(queHaPasado(b, anotar(b, true, 1)), { ganados: 1, perdidos: 0, extra: false, reinicio: false, vidas: 5 });
  assert.deepEqual(queHaPasado(b, anotar(b, false, 1)), { ganados: 0, perdidos: 1, extra: false, reinicio: false, vidas: 4 });
  const c = { ...b, vidas: 1 };
  assert.deepEqual(queHaPasado(c, anotar(c, false, 1)), { ganados: 0, perdidos: 3, extra: false, reinicio: true, vidas: 5 });
  const d = { ...b, puntos: 0 };
  assert.deepEqual(queHaPasado(d, anotar(d, false, 1)).perdidos, 0);
});

test('contador: migra lo guardado con el modelo antiguo o con otro objetivo, sin perder lo terminado', () => {
  // Modelo antiguo (pendientes): si estaba terminado, sigue terminado con sus fallos y su día.
  const viejoHecho = { pendientes: 0, aciertos: 12, fallos: 3, rapidos: 0, terminado: true, dia: 30, repeticiones: 1 };
  const m = migrarProgreso(viejoHecho, { objetivo: 10, vidas: 5 });
  assert.deepEqual([m.terminado, m.fallos, m.dia, m.repeticiones, m.puntos, m.objetivo, m.vidas], [true, 3, 30, 1, 10, 10, 5]);
  // Sin terminar: se empieza de cero (nadie lo había usado), conservando los fallos.
  assert.deepEqual(migrarProgreso({ pendientes: 7, aciertos: 5, fallos: 2, terminado: false }, { objetivo: 10, vidas: 5 }),
    { ...ejercicioNuevo(10, 5), fallos: 2 });
  // Modelo nuevo con los mismos parámetros: el mismo objeto.
  const igual = { ...ejercicioNuevo(10, 5), puntos: 4, aciertos: 4 };
  assert.equal(migrarProgreso(igual, { objetivo: 10, vidas: 5 }), igual);
  // Si el objetivo baja por debajo de los puntos, no se da por terminado solo: queda a 1 del final.
  assert.deepEqual(migrarProgreso({ ...igual, puntos: 8, aciertos: 8 }, { objetivo: 6, vidas: 5 }).puntos, 5);
  assert.deepEqual(migrarProgreso({ ...igual, puntos: 8, aciertos: 8 }, { objetivo: 6, vidas: 5 }).objetivo, 6);
  // Si las vidas bajan, no se tienen más de las nuevas; si suben, se conservan las que había.
  assert.equal(migrarProgreso(igual, { objetivo: 10, vidas: 3 }).vidas, 3);
  assert.equal(migrarProgreso({ ...igual, vidas: 2 }, { objetivo: 10, vidas: 3 }).vidas, 2);
  const terminado = { ...ejercicioNuevo(10, 5), puntos: 10, terminado: true, dia: 4 };
  assert.equal(migrarProgreso(terminado, { objetivo: 20, vidas: 3 }), terminado, 'terminado con otras normas sigue terminado');
});

test('fechas: las mismas que en divisores/', () => {
  assert.equal(diaDe(new Date(2026, 8, 1)), 0);
  assert.equal(fechaDeDia(diaDe(new Date(2026, 9, 7, 23, 30))), '7/10/2026');
  assert.equal(fechaDeDia(diaDe(new Date(2027, 5, 20, 0, 5))), '20/6/2027');
  assert.equal(diaDe(new Date(2020, 0, 1)), 0);
  assert.equal(diaDe(new Date(2040, 0, 1)), 1023);
  for (const f of [new Date(2026, 9, 25, 2, 30), new Date(2027, 2, 28, 3, 0), new Date(2026, 11, 31, 23, 59)]) {
    assert.equal(diaDe(f), divisores.diaDe(f));
    assert.equal(fechaDeDia(diaDe(f)), divisores.fechaDeDia(divisores.diaDe(f)));
  }
});

// --- Aritmética -------------------------------------------------------------------

test('aritmética: primos, frente a la definición', () => {
  for (let n = 0; n <= LIMITE; n++) assert.equal(esPrimo(n), primoBruto(n), `${n}`);
  assert.deepEqual(PRIMOS, Array.from({ length: 200 }, (_, n) => n).filter(primoBruto));
  assert.equal(PRIMOS.at(-1), 199);
  assert.equal(esPrimo(1), false);
  assert.equal(esPrimo(0), false);
  assert.equal(esPrimo(2.5), false);
});

test('aritmética: factorizar da primos crecientes cuyo producto es el número', () => {
  for (let n = 1; n <= LIMITE; n++) {
    const f = factorizar(n);
    assert.equal(valorDe(f), n);
    f.forEach(([p, e], i) => {
      assert.ok(primoBruto(p), `${p} es primo`);
      assert.ok(e >= 1);
      if (i) assert.ok(p > f[i - 1][0], 'bases de menor a mayor');
    });
  }
  assert.deepEqual(factorizar(1), []);
  assert.deepEqual(factorizar(72), [[2, 3], [3, 2]]);
  assert.deepEqual(factorizar(363), [[3, 1], [11, 2]]);
  assert.deepEqual(factorizar(338), [[2, 1], [13, 2]]);
  assert.throws(() => factorizar(0));
});

test('aritmética: divisores, parejas y raíz entera', () => {
  for (let n = 1; n <= LIMITE; n++) {
    assert.deepEqual(divisoresDe(n), divisoresBrutos(n), `divisores de ${n}`);
    const parejas = parejasDivisores(n);
    for (const [a, b] of parejas) { assert.equal(a * b, n); assert.ok(a <= b); }
    assert.deepEqual([...new Set(parejas.flat())].sort((a, b) => a - b), divisoresBrutos(n));
    assert.equal(parejas.length, Math.ceil(divisoresBrutos(n).length / 2));
    const r = raizEntera(n);
    assert.ok(r * r <= n && (r + 1) * (r + 1) > n, `raíz entera de ${n}`);
  }
  assert.deepEqual(parejasDivisores(24), [[1, 24], [2, 12], [3, 8], [4, 6]]);
  assert.deepEqual(parejasDivisores(36).at(-1), [6, 6]);
  assert.deepEqual(divisoresDe(36), [1, 2, 3, 4, 6, 9, 12, 18, 36]);
  assert.deepEqual(divisoresDe(1), [1]);
});

test('aritmética: m.c.d. y m.c.m., frente a la definición', () => {
  for (let a = 1; a <= 60; a++) {
    for (let b = 1; b <= 60; b++) {
      const comunes = divisoresBrutos(a).filter(d => divideA(d, b));
      assert.equal(mcd(a, b), Math.max(...comunes), `mcd(${a}, ${b})`);
      let m = Math.max(a, b);
      while (m % a || m % b) m++;
      assert.equal(mcm(a, b), m, `mcm(${a}, ${b})`);
      assert.equal(mcd(a, b) * mcm(a, b), a * b);
    }
  }
  assert.equal(mcd(12, 18, 30), 6);
  assert.equal(mcm(4, 6, 10), 60);
  assert.equal(mcd(7), 7);
  assert.equal(mcd(0, 9), 9);
});

test('aritmética: cifras y suma de cifras', () => {
  assert.deepEqual(cifras(308), [3, 0, 8]);
  assert.deepEqual(cifras(0), [0]);
  assert.equal(sumaCifras(308), 11);
  for (let n = 0; n <= LIMITE; n++) assert.equal(sumaCifras(n), [...String(n)].reduce((s, c) => s + Number(c), 0));
});

test('criterios de divisibilidad: aciertan siempre y dan la razón con los números', () => {
  assert.deepEqual(CRITERIOS, [2, 3, 5, 9, 10, 11]);
  for (const d of CRITERIOS) {
    for (let n = 0; n <= 3000; n++) {
      const c = criterio(n, d);
      assert.equal(c.divisible, n % d === 0, `${n} entre ${d}`);
      assert.ok(c.razon.es && c.razon.en);
      assert.doesNotMatch(c.razon.es + c.razon.en, /undefined|NaN|-\d|×/);
    }
  }
  assert.equal(criterio(51, 3).razon.es, 'la suma de sus cifras es 5 + 1 = 6, que es múltiplo de 3');
  assert.equal(criterio(52, 3).razon.en, 'the sum of its digits is 5 + 2 = 7, which is not a multiple of 3');
  assert.equal(criterio(7, 9).razon.es, 'la suma de sus cifras es 7, que no es múltiplo de 9');
  assert.equal(criterio(138, 2).razon.es, 'acaba en 8, que es una cifra par');
  assert.equal(criterio(135, 2).razon.en, 'it ends in 5, which is an odd digit');
  assert.equal(criterio(135, 5).razon.es, 'acaba en 5');
  assert.equal(criterio(132, 5).razon.es, 'acaba en 2, y no en 0 ni en 5');
  assert.equal(criterio(130, 10).razon.en, 'it ends in 0');
  assert.equal(criterio(135, 10).razon.es, 'acaba en 5, y no en 0');
  // Tarea 287: con una sola cifra en un lado, «la de lugar par es 3» (no «suman 3»).
  assert.equal(criterio(539, 11).razon.es, 'las cifras de lugar impar suman 5 + 9 = 14 y la de lugar par es 3; la diferencia es 14 − 3 = 11, que es múltiplo de 11');
  assert.equal(criterio(286, 11).razon.es, 'las cifras de lugar impar suman 2 + 6 = 8 y la de lugar par es 8; la diferencia es 8 − 8 = 0, que es múltiplo de 11');
  assert.equal(criterio(286, 11).razon.en, 'the digits in odd places add up to 2 + 6 = 8 and the digit in an even place is 8; the difference is 8 − 8 = 0, which is a multiple of 11');
  assert.equal(criterio(4235, 11).razon.es, 'las cifras de lugar impar suman 4 + 3 = 7 y las de lugar par suman 2 + 5 = 7; la diferencia es 7 − 7 = 0, que es múltiplo de 11');
  assert.equal(criterio(66, 11).razon.es, 'la cifra de lugar impar es 6 y la de lugar par es 6; la diferencia es 6 − 6 = 0, que es múltiplo de 11');
  assert.equal(criterio(7, 11).razon.en, 'the digit in an odd place is 7 and there are none in even places; the difference is 7 − 0 = 7, which is not a multiple of 11');
  assert.throws(() => criterio(12, 7));
});

test('factorizaciones: producto, cociente, múltiplo, m.c.d. y m.c.m.', () => {
  for (let a = 1; a <= 80; a++) {
    for (let b = 1; b <= 80; b++) {
      const f = factorizar(a), g = factorizar(b);
      assert.deepEqual(multiplicarFact(f, g), factorizar(a * b));
      assert.equal(esMultiploFact(f, g), a % b === 0, `¿${a} es múltiplo de ${b}?`);
      assert.deepEqual(dividirFact(f, g), a % b === 0 ? factorizar(a / b) : null);
      assert.deepEqual(mcdFact(f, g), factorizar(mcd(a, b)));
      assert.deepEqual(mcmFact(f, g), factorizar(mcm(a, b)));
    }
  }
  assert.deepEqual(mcdFact(factorizar(12), factorizar(18), factorizar(30)), factorizar(6));
  assert.deepEqual(mcmFact(factorizar(4), factorizar(6), factorizar(10)), factorizar(60));
  const f = factorizar(72);
  multiplicarFact(f, f);
  assert.deepEqual(f, [[2, 3], [3, 2]], 'no se modifican los argumentos');
});

test('factorizaciones: cómo se escriben', () => {
  assert.equal(htmlFact(factorizar(360)), '2<sup>3</sup> · 3<sup>2</sup> · 5');
  assert.equal(textoFact(factorizar(360)), '2^3 · 3^2 · 5');
  assert.equal(htmlFact(factorizar(286)), '2 · 11 · 13');
  assert.equal(htmlFact(factorizar(97)), '97');
  assert.equal(htmlFact([]), '1');
  assert.equal(textoFact([]), '1');
  for (let n = 2; n <= LIMITE; n++) assert.doesNotMatch(htmlFact(factorizar(n)), /×|\*|<sup>1<\/sup>/);
});

// --- Textos -----------------------------------------------------------------------

test('textos comunes: los dos idiomas tienen lo mismo, con producto de punto', () => {
  assert.deepEqual(Object.keys(T.es).sort(), Object.keys(T.en).sort());
  for (const clave of Object.keys(T.es)) assert.equal(typeof T.es[clave], typeof T.en[clave], clave);
  assert.equal(T.es.animos.length, T.en.animos.length);
  assert.match(T.es.menu_regla(10, 1, 5), /llegar a 10 puntos.*5 aciertos seguidos dan 1 extra.*quita 1 punto y una vida: tienes 5/);
  assert.match(T.es.menu_regla(6, 0, 3), /quita una vida: tienes 3/);
  assert.match(T.en.menu_regla(10, 2, 5), /reach 10 points.*5 correct answers in a row give 1 extra.*takes away 2 points and one life: you have 5/);
  assert.match(T.es.menu_regla_varia(5, 1), /5 aciertos seguidos/);
  assert.equal(T.es.penalizacion(1), '−1 punto');
  assert.equal(T.en.penalizacion(2), '−2 points');
  assert.equal(T.es.penalizacion(0), 'No pierdes puntos (estás en 0)');
  assert.equal(T.es.puntos(3, 10), '3/10 puntos');
  assert.equal(T.es.vidas_quedan(1), 'Te queda 1 vida');
  assert.equal(T.en.racha_extra(5, 1), '5 in a row! +1 extra point.');
  assert.equal(T.es.ejercicio(1), 'Ejercicio 1');
  assert.match(T.en.resultado_completo(3), /finished the 3 exercises/);
  // El alumno no recibe ninguna petición de enviar el código (la nube ya lo cuenta).
  assert.doesNotMatch(JSON.stringify([T], (k, v) => (typeof v === 'function' ? v(2, 3, 5, 4) : v)), /envíaselo|send it to your teacher|Copia este código|Copy this code/);
  assert.doesNotMatch(JSON.stringify([T, TX], (k, v) => (typeof v === 'function' ? v(2, 3, 5) : v)), /×|HCF|\bfactor de\b/);
});

test('textos: unir y esc', () => {
  assert.equal(unir(['a', 'b', 'c'], 'es'), 'a, b y c');
  assert.equal(unir(['a', 'b'], 'en'), 'a and b');
  assert.equal(unir(['2', '3', '5'], 'es', 'o'), '2, 3 o 5');
  assert.equal(unir(['a'], 'es'), 'a');
  assert.equal(unir([], 'es'), '');
  assert.equal(esc('<b a="1">&\'</b>'), '&lt;b a=&quot;1&quot;&gt;&amp;&#39;&lt;/b&gt;');
});

// --- El contrato de la base ---------------------------------------------------------

const ejercicioValido = () => ({ nombre: { es: 'a', en: 'a' }, detalle: { es: 'b', en: 'b' }, generar: () => ({}), montar: () => {} });

test('base: una práctica bien declarada pasa, y se dice qué le falta a la que no', () => {
  assert.equal(validarPractica({ slug: 'plantilla', ejercicios: [ejercicioValido(), ejercicioValido()] }), practicaPorSlug('plantilla'));
  assert.throws(() => validarPractica({ slug: 'inventada', ejercicios: [] }), /no está en practicas\/_comun\/catalogo\.js/);
  assert.throws(() => validarPractica({ slug: 'plantilla', ejercicios: [ejercicioValido()] }), /tiene que declarar 2 ejercicios.*declara 1/);
  assert.throws(() => validarPractica({ slug: 'plantilla' }), /declara 0/);
  const con = cambios => ({ slug: 'plantilla', ejercicios: [ejercicioValido(), { ...ejercicioValido(), ...cambios }] });
  assert.throws(() => validarPractica(con({ nombre: 'solo en español' })), /ejercicio 2: falta «nombre» como \{ es, en \}/);
  assert.throws(() => validarPractica(con({ detalle: { es: 'x' } })), /falta «detalle»/);
  assert.throws(() => validarPractica(con({ montar: undefined })), /falta la función «montar»/);
  assert.throws(() => validarPractica(con({ generar: 'x' })), /falta la función «generar»/);
  assert.throws(() => validarPractica(con({ introduccion: '<p>hola</p>' })), /«introduccion» tiene que ser \{ es, en \}/);
  assert.throws(() => validarPractica(con({ enunciado: '<p>hola</p>' })), /«enunciado» tiene que ser una función/);
  assert.doesNotThrow(() => validarPractica(con({ enunciado: () => '<p>hola</p>' })));
  // `idioma`: una práctica de un solo idioma (la de ortografía española).
  assert.doesNotThrow(() => validarPractica({ ...con({}), idioma: 'es' }));
  assert.throws(() => validarPractica({ ...con({}), idioma: 'fr' }), /«idioma» tiene que ser 'es' o 'en'/);
  assert.throws(() => validarPractica(con({ objetivo: 0 })), /enteros/);
  assert.throws(() => validarPractica(con({ vidas: 0 })), /vidas ≥ 1/);
  assert.throws(() => validarPractica(con({ penalizacion: 1.5 })), /enteros/);
  assert.throws(() => validarPractica(con({ penalizacion: -1 })), /penalizacion ≥ 0/);
  assert.throws(() => validarPractica(con({ inicial: 10 })), /«inicial» ya no existe/);
  assert.throws(() => validarPractica(con({ maximo: 20 })), /«maximo» ya no existe/);
  assert.ok(validarPractica(con({ objetivo: 5, penalizacion: 0, introduccion: { es: 'a', en: 'b' }, clave: () => 'x' })));
  assert.ok(validarPractica(con({ objetivo: 50, vidas: 3 })));
});

test('base: parámetros del contador y nombres de lo guardado', () => {
  assert.deepEqual(parametrosDe({}), { objetivo: 10, penalizacion: 1, vidas: 5 });
  assert.deepEqual(parametrosDe({ objetivo: 5 }), { objetivo: 5, penalizacion: 1, vidas: 5 });
  assert.deepEqual(parametrosDe({ penalizacion: 0, vidas: 3 }), { objetivo: 10, penalizacion: 0, vidas: 3 });
  assert.equal(claveProgreso('semaforo', 'ABCD'), 'practicas.v1.semaforo.ABCD');
  assert.equal(claveIdiomaFijo('ABCD'), 'practicas.idioma_fijo.ABCD');
  // El id del documento tiene que cumplir la regla de Firestore.
  const regla = /^[a-z0-9-]+--[A-HJ-NP-Z2-9]{4}$/;
  for (const p of CATALOGO) for (const i of [0, 77, 1023]) assert.match(documentoNube(p.slug, codigoAlumno(i)), regla);
});

test('base: el modo de idioma sale del parámetro de la URL o, si no, de lo guardado', () => {
  assert.equal(modoIdioma('?idioma=es', null), 'es');
  assert.equal(modoIdioma('?c=ABCD&idioma=en', 'es'), 'en', 'el parámetro manda sobre lo guardado');
  assert.equal(modoIdioma('?idioma=alterno', 'en'), null, 'alterno quita lo fijado');
  assert.equal(modoIdioma('?c=ABCD', 'en'), 'en', 'sin parámetro, lo guardado');
  assert.equal(modoIdioma('?c=ABCD', null), null, 'sin parámetro ni nada guardado: alterno');
  assert.equal(modoIdioma('?idioma=fr', 'es'), 'es', 'un valor que no es es/en/alterno no cambia nada');
});

test('base: la secuencia de idiomas alterna de forma equilibrada', () => {
  // Por bloques de 4 (dos «es» y dos «en»): en cada bloque completo, exactos
  // 2 y 2; en 10 ítems (dos bloques y medio), cerca de 5 y 5 pero no siempre
  // exacto (el bloque a medias puede caer del mismo lado). Nunca más de 4
  // iguales seguidos (como mucho los dos últimos de un bloque y los dos
  // primeros del siguiente).
  for (let semilla = 0; semilla < 1000; semilla++) {
    const secuencia = crearSecuenciaIdiomas(crearRng(semilla));
    const ocho = Array.from({ length: 8 }, () => secuencia.siguiente());
    assert.equal(ocho.filter(i => i === 'es').length, 4, `semilla ${semilla}: dos bloques completos`);
    assert.equal(ocho.filter(i => i === 'en').length, 4, `semilla ${semilla}`);
  }
  let es = 0, en = 0, maxRacha = 0;
  for (let semilla = 0; semilla < 1000; semilla++) {
    const secuencia = crearSecuenciaIdiomas(crearRng(semilla));
    const diez = Array.from({ length: 10 }, () => secuencia.siguiente());
    diez.forEach(i => (i === 'es' ? es++ : en++));
    let racha = 1;
    for (let i = 1; i < diez.length; i++) {
      racha = diez[i] === diez[i - 1] ? racha + 1 : 1;
      assert.ok(racha <= 4, `semilla ${semilla}: más de 4 seguidos del mismo idioma`);
      maxRacha = Math.max(maxRacha, racha);
    }
  }
  assert.ok(es > 4500 && es < 5500, `desequilibrado: ${es} es de ${es + en}`);
  assert.equal(maxRacha, 4, 'el caso de 4 seguidos (fin de un bloque y principio del siguiente) tiene que darse alguna vez en 1000 intentos');
});

test('textos: el botón de traducción nombra el idioma AL QUE se cambia', () => {
  assert.deepEqual(Object.keys(TRADUCCION).sort(), ['en', 'es']);
  assert.match(TRADUCCION.es, /español/i);
  assert.match(TRADUCCION.en, /english/i);
});

// --- Panel del profesor -------------------------------------------------------------

test('panel: tabla de una práctica con lista, códigos y nube', () => {
  const hecho = { terminado: true, fallos: 2 }, sin = { terminado: false, fallos: 0 };
  const filas = juntarResultados(
    ['Ana', 'Luis', '', 'Eva'],
    [{ indice: 0, ejercicios: [hecho, sin, sin], dia: 40 }, { indice: 7, ejercicios: [hecho, sin, sin], dia: 41 }, { indice: 3, ejercicios: [{ terminado: true, fallos: 15 }], dia: 39 }],
    [{ indice: 0, ej: [0, 1, 2].map(() => ({ puntos: 10, objetivo: 10, aciertos: 10, fallos: 0, terminado: true, dia: 42 })) },
      { indice: 3, ej: [{ puntos: 10, objetivo: 10, aciertos: 12, fallos: 16, terminado: true, dia: 39 }, { puntos: 6, objetivo: 10, vidas: 4, aciertos: 8, fallos: 1, terminado: false, dia: 0 }] }],
    3,
  );
  assert.deepEqual(filas.map(f => [f.indice, f.nombre, f.hechos, f.fuente, f.dia]), [
    [0, 'Ana', 3, 'nube', 42],      // la nube tiene más ejercicios terminados que el código
    [1, 'Luis', 0, '', 0],          // está en la lista y no ha hecho nada
    [3, 'Eva', 1, 'nube', 39],      // a igualdad de terminados gana la nube, que trae más detalle
    [7, '', 1, 'código', 41],       // envió código pero no está en la lista
  ]);
  for (const f of filas) assert.equal(f.ejercicios.length, 3);
  assert.equal(filas[2].ejercicios[1].puntos, 6);
  assert.equal(filas[2].ejercicios[0].fallos, 16);
  assert.equal(filas[3].ejercicios[0].tope, false);
  // Solo con el código, 15 fallos son «15 o más».
  assert.equal(juntarResultados([], [{ indice: 3, ejercicios: [{ terminado: true, fallos: 15 }], dia: 39 }], [], 2)[0].ejercicios[0].tope, true);
  assert.deepEqual(juntarResultados([], [], [{ indice: 2 }], 3), [], 'un documento de la nube sin ejercicios se ignora');
});

test('panel: resumen de alumnos por prácticas', () => {
  const hecho = { terminado: true, fallos: 0 }, sin = { terminado: false, fallos: 0 };
  const practicas = [practicaPorId(0), practicaPorId(1), practicaPorId(31)];
  const filas = juntarResumen(
    ['Ana', 'Luis'],
    [
      { practica: 31, indice: 0, ejercicios: [hecho, hecho], dia: 40 },
      { practica: 1, indice: 0, ejercicios: [hecho, sin, sin, sin], dia: 41 },
      { practica: 1, indice: 5, ejercicios: [hecho, hecho, hecho, hecho], dia: 41 },
      { practica: 7, indice: 1, ejercicios: [hecho, hecho, hecho], dia: 41 },   // práctica que no está entre las columnas
    ],
    [{ practica: 0, indice: 1, ej: [{ puntos: 5, objetivo: 10, aciertos: 5, fallos: 0, terminado: false }] }],
    practicas,
  );
  assert.deepEqual(filas.map(f => [f.indice, f.nombre, f.completas, f.practicas.map(p => `${p.hechos}/${p.n}`).join(' ')]), [
    [0, 'Ana', 1, '0/6 1/4 2/2'],
    [1, 'Luis', 0, '0/6 0/4 0/2'],
    [5, '', 1, '0/6 4/4 0/2'],
  ]);
  assert.equal(filas[1].practicas[0].empezada, true, 'Luis va a medias en divisores');
  assert.equal(filas[1].practicas[1].empezada, false);
  assert.deepEqual(filas[0].practicas.map(p => p.id), [0, 1, 31]);
});

test('panel: documentos de la nube del progreso libre (la colección `divisores` ya no se lee: tarea 71)', () => {
  const estado = JSON.stringify({ v: 1, idioma: 'es', ej: [{ pendientes: 0, aciertos: 20, fallos: 1, terminado: true, dia: 36 }] });
  const c = codigoAlumno(4);
  // `indiceDe` de prueba: el de los códigos de 4 de siempre (en el panel, el de los códigos del profesor).
  const nuevos = leerDocumentos([
    { id: documentoNube('semaforo', c), estado, actualizado: 5 },
    { id: documentoNube('divisores', c), estado, actualizado: 6 },
    { id: `inventada--${c}`, estado },          // práctica que no existe
    { id: 'semaforo--ZZZZ', estado },           // código que no es de nadie
    { id: documentoNube('recta', c), estado: '{roto' },
    { id: 'semaforo', estado },
  ], 'progreso-libre', leerCodigoAlumno);
  assert.deepEqual(nuevos.map(d => [d.practica, d.indice, d.actualizado, d.ej[0].fallos]), [[1, 4, 5, 1], [0, 4, 6, 1]]);
  assert.throws(() => leerDocumentos([{ id: c, estado, actualizado: 7 }], 'divisores', leerCodigoAlumno), /colección desconocida/);
  // Y de ahí a la tabla.
  assert.equal(juntarResultados(['a', 'b', 'c', 'd', 'Eva'], [], nuevos.filter(d => d.practica === 1), 4)[4].hechos, 1);
});

// --- Práctica de plantilla ------------------------------------------------------------

test('plantilla, ejercicio 1: la opción buena es verdad y la otra es falsa', () => {
  const rng = crearRng(31);
  const veces = { primo: 0, compuesto: 0 };
  const vistos = new Set();
  for (let i = 0; i < 3000; i++) {
    const item = generarPrimo(rng);
    assert.ok(Number.isInteger(item.n) && item.n >= 2 && item.n <= 150, 'ni el 0 ni el 1, que no son primos ni compuestos');
    const clase = clasePrimo(item);
    assert.equal(clase === 'primo', primoBruto(item.n));
    assert.equal(clase === 'compuesto', divisoresBrutos(item.n).length > 2);
    veces[clase]++;
    vistos.add(item.n);
    assert.deepEqual(JSON.parse(JSON.stringify(item)), item, 'el ítem es datos puros');
  }
  assert.ok(veces.primo > 1200 && veces.compuesto > 1200, 'no gana quien pulsa siempre lo mismo');
  assert.ok(vistos.size > 100, 'hay variedad');
  for (const n of [51, 57, 87, 91, 119, 143]) assert.ok(vistos.has(n), `sale el ${n}, que parece primo`);
});

test('plantilla, ejercicio 1: la explicación de por qué un número es primo', () => {
  assert.deepEqual(primosAProbar(97), { probados: [2, 3, 5, 7], siguiente: 11 });
  assert.deepEqual(primosAProbar(2), { probados: [], siguiente: 2 });
  assert.deepEqual(primosAProbar(149), { probados: [2, 3, 5, 7, 11], siguiente: 13 });
  for (const p of PRIMOS.filter(q => q <= 150)) {
    const { probados, siguiente } = primosAProbar(p);
    assert.ok(siguiente * siguiente > p);
    for (const q of probados) { assert.ok(q * q <= p); assert.notEqual(p % q, 0); }
  }
});

test('plantilla, ejercicio 2: solo vale la factorización, y siempre se puede construir', () => {
  assert.deepEqual(BASES, [2, 3, 5, 7, 11, 13]);
  for (const n of [242, 286, 338, 363]) assert.ok(NUMEROS.includes(n), `sale el ${n} (factores 11 y 13)`);
  for (const n of NUMEROS) {
    const f = factorizar(n);
    assert.ok(f.length >= 2 || f[0][1] >= 2, `${n} no es primo`);
    assert.ok(f.every(([p, e]) => BASES.includes(p) && e <= EXPONENTE_MAXIMO), `${n} se puede escribir con los botones`);
    const buenos = BASES.map(p => f.find(([q]) => q === p)?.[1] ?? 0);
    assert.ok(esFactorizacionDe({ n }, buenos));
    assert.deepEqual(factDe(buenos), f);
    // Cualquier otro juego de exponentes da otro número: no hay dos respuestas buenas.
    buenos.forEach((e, i) => {
      for (const otro of [e - 1, e + 1]) {
        if (otro < 0 || otro > EXPONENTE_MAXIMO) continue;
        assert.ok(!esFactorizacionDe({ n }, buenos.with(i, otro)));
      }
    });
  }
  assert.ok(!esFactorizacionDe({ n: 72 }, [0, 0, 0, 0, 0, 0]), 'sin elegir nada no es 72');
  const rng = crearRng(2);
  const vistos = new Set();
  for (let i = 0; i < 500; i++) vistos.add(generarFactorizacion(rng).n);
  assert.equal(vistos.size, NUMEROS.length);
});

test('plantilla: textos propios en los dos idiomas', () => {
  const hojas = (obj, ruta = '') => Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' && !('es' in v) ? hojas(v, `${ruta}${k}.`) : [[`${ruta}${k}`, v]]));
  for (const [ruta, v] of hojas(TX)) {
    assert.deepEqual(Object.keys(v).sort(), ['en', 'es'], ruta);
    assert.equal(typeof v.es, typeof v.en, ruta);
  }
  assert.equal(TX.primo.es_compuesto.es(51), '51 es compuesto');
  assert.match(TX.primo.se_pasa.en(97, 11), /11 · 11 = 121/);
});

test('cerrar sesión: el código se quita de la dirección y lo demás se queda', () => {
  const base = 'https://salasgar.github.io/Ejercicios-interactivos/practicas/';
  assert.equal(sinCodigo(`${base}?c=AJJN`), base);
  assert.equal(sinCodigo(`${base}semana.html?t=1&c=AJJN`), `${base}semana.html?t=1`);
  assert.equal(sinCodigo(`${base}recta/?c=AJJN&idioma=en#x`), `${base}recta/?idioma=en#x`);
  assert.equal(sinCodigo(`${base}recta/`), `${base}recta/`);
});

// --- Ámbito de una tarea (tarea 51, DISENO.md C.2 y D) ---------------------------------

// Una tarea v2 de prueba (sin progresoPorPractica) y la tarea 1 de verdad.
const TAREA_V2 = { id: 7, unidad: 2, titulo: { es: 'a', en: 'b' }, estrella: [['semaforo', 3]], elegir: [['criba', 1]], nElegir: 1 };

test('ámbito: sin tarea, la práctica; en una tarea v2 con el ejercicio dentro, la tarea; fuera, la práctica libre', () => {
  assert.deepEqual(ambitoDe(null, null, 'semaforo', 3), { tipo: 'practica', tareaId: null, semana: null });
  assert.deepEqual(ambitoDe(7, TAREA_V2, 'semaforo', 3), { tipo: 'tarea', tareaId: 7, semana: 7 }, 'un ★');
  assert.deepEqual(ambitoDe(7, TAREA_V2, 'criba', 1), { tipo: 'tarea', tareaId: 7, semana: 7 }, 'uno de elegir');
  assert.deepEqual(ambitoDe(7, TAREA_V2, 'semaforo', 1), { tipo: 'practica', tareaId: null, semana: null }, 'enlace tocado a mano: se ignora la tarea');
  assert.deepEqual(ambitoDe(7, TAREA_V2, 'recta', 3), { tipo: 'practica', tareaId: null, semana: null });
  assert.deepEqual(ambitoDe(999, null, 'semaforo', 3), { tipo: 'practica', tareaId: null, semana: 999 }, 'una tarea que no existe, como antes');
  // Las tareas v2 de tareas.js: cada uno de sus ejercicios abre en el ámbito de la tarea.
  for (const tarea of TAREAS.filter(t => !t.progresoPorPractica)) {
    for (const [slug, n] of [...tarea.estrella, ...tarea.elegir]) assert.equal(ambitoDe(tarea.id, tarea, slug, n).tipo, 'tarea', `${tarea.id}: ${slug}/${n}`);
  }
});

const UID_A = 'uidProfesorA0001';
const SECRETO = 'K7QMP3XA';   // inventado

test('regla de publicación: la tarea 1 sigue con el progreso de la práctica (clave y documento de siempre, en el espacio)', () => {
  const tarea1 = tareaPorId(1);
  assert.equal(tarea1.progresoPorPractica, true);
  const codigo = codigoAlumno(59);
  for (const [slug, n] of [...tarea1.estrella, ...tarea1.elegir, ['semaforo', 3]]) {
    const ambito = ambitoDe(1, tarea1, slug, n);
    assert.deepEqual(ambito, { tipo: 'practica', tareaId: 1, semana: 1 }, `${slug}/${n}`);
    assert.deepEqual(ubicacionProgreso(slug, codigo, ambito.tipo === 'tarea' ? ambito.tareaId : null, UID_A), {
      clave: claveProgreso(slug, codigo), nube: { coleccion: `practicas-espacios/${UID_A}/progreso-libre`, id: documentoNube(slug, codigo) },
    });
  }
});

test('ubicación: la de una tarea v2 es suya, y la regla de Firestore acepta su id', () => {
  const codigo = codigoAlumno(59);
  assert.deepEqual(ubicacionProgreso('semaforo', codigo, 2, UID_A), {
    clave: `practicas.v1.semaforo.${codigo}.t2`, nube: { coleccion: `practicas-espacios/${UID_A}/progreso-tareas`, id: `t2--semaforo--${codigo}` },
  });
  assert.deepEqual(ubicacionProgreso('semaforo', codigo, null, UID_A), ubicacionProgreso('semaforo', codigo, undefined, UID_A));
  const reglas = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const bloque = reglas.slice(reglas.indexOf('match /progreso-tareas/{doc}'));
  const patron = new RegExp(bloque.match(/doc\.matches\('([^']+)'\)/)[1]);
  for (const p of CATALOGO) for (const id of [1, 2, 1023]) for (const i of [0, 59, 1023]) assert.match(ubicacionProgreso(p.slug, codigoAlumno(i), id, UID_A).nube.id, patron);
});

test('base: dentro de arrancar, el progreso solo se lee, se guarda y se sube por la ubicación del ámbito', () => {
  const base = readFileSync(new URL('../practicas/_comun/base.js', import.meta.url), 'utf8');
  const arranque = base.slice(base.indexOf('export function arrancar('));
  assert.doesNotMatch(arranque, /claveProgreso\(/, 'nada de la clave de la práctica a mano');
  assert.match(arranque, /tareaDelProgreso = ambito\.tipo === 'tarea' \? ambito\.tareaId : null;/);
  assert.match(arranque, /const \{ nube \} = ubicacion\(\);\s+if \(!nube\) \{[\s\S]*?leerNube\(ficha\.slug, codigo, nube\)/);
  assert.match(arranque, /subirFusionado\(slug, codigo, ej, idioma, \{ ultimo: ultimoRemoto, \.\.\.nube \}\)/);
  assert.match(arranque, /tarea: ambito\.tareaId/, 'los fallos llevan la tarea (también la 1)');
  // Varios profesores (tarea 64): la ubicación lleva el profesor del espacio, y los fallos también.
  assert.match(arranque, /ubicacionProgreso\(ficha\.slug, estado\.codigo, tareaDelProgreso, estado\.espacio\?\.profesor \?\? null\)/);
  assert.match(arranque, /\{ profesor: estado\.espacio\?\.profesor \?\? null \}\);/);
  // Con código, el ámbito sale de la configuración de su profesor; sin código, de tareas.js (la plantilla).
  assert.doesNotMatch(arranque, /'antiguo'/, 'ya no hay modo antiguo (tarea 71)');
  // Sin configuración legible (copia vieja o corrupta del navegador), el ámbito es el supuesto y la
  // práctica no se queda en «Cargando…» (hallazgo de la tarea 97, 2026-10-25).
  assert.match(arranque, /fijarAmbito\(estado\.espacio && !estado\.espacio\.sinConfig \? \(estado\.espacio\.config\?\.tareas \?\? null\) : null\)/);
  assert.match(arranque, /sinConfig: Boolean\(r\.sinConfig\) \|\| !r\.config/);
});

// --- Varios profesores: la base en el espacio del profesor (tarea 64) ---------------------

test('espacio: con un código y su profesor, la ubicación es la del espacio; sin profesor, sin nube (también con uno de 4: tarea 71)', () => {
  assert.deepEqual(ubicacionProgreso('semaforo', SECRETO, null, UID_A), {
    clave: `practicas.v1.semaforo.${SECRETO}`, nube: { coleccion: `practicas-espacios/${UID_A}/progreso-libre`, id: `semaforo--${SECRETO}` },
  });
  assert.deepEqual(ubicacionProgreso('semaforo', SECRETO, 7, UID_A), {
    clave: `practicas.v1.semaforo.${SECRETO}.t7`, nube: { coleccion: `practicas-espacios/${UID_A}/progreso-tareas`, id: `t7--semaforo--${SECRETO}` },
  });
  assert.deepEqual(ubicacionProgreso('semaforo', SECRETO), { clave: `practicas.v1.semaforo.${SECRETO}`, nube: null }, 'sin saber el profesor no se sube a ningún sitio');
  assert.deepEqual(ubicacionProgreso('semaforo', SECRETO, 7), { clave: `practicas.v1.semaforo.${SECRETO}.t7`, nube: null });
  // Un código de 4 calculable sin profesor ya no va a las colecciones del modo antiguo (tarea 71): solo el navegador.
  for (const i of [0, 59, 1023]) {
    const c = codigoAlumno(i);
    assert.deepEqual(ubicacionProgreso('criba', c), { clave: `practicas.v1.criba.${c}`, nube: null });
    assert.deepEqual(ubicacionProgreso('criba', c, 3), { clave: `practicas.v1.criba.${c}.t3`, nube: null });
  }
  assert.throws(() => ubicacionProgreso('semaforo', SECRETO, null, 'uid/raro'), /uid/);
  // Las reglas publicadas (tarea 61) aceptan los ids de los dos documentos del espacio.
  const reglas = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const patron = bloque => new RegExp(reglas.slice(reglas.indexOf(`match /${bloque}/{doc}`)).match(/doc\.matches\('([^']+)'\)/)[1]);
  for (const p of CATALOGO) {
    assert.match(ubicacionProgreso(p.slug, SECRETO, null, UID_A).nube.id, patron('progreso-libre'));
    for (const id of [1, 2, 1023]) assert.match(ubicacionProgreso(p.slug, SECRETO, id, UID_A).nube.id, patron('progreso-tareas'));
  }
});

test('espacio: una tarea de la que solo se sabe el id se supone v2 con el ejercicio dentro', () => {
  assert.deepEqual(ambitoDe(5, tareaSupuesta(5, 'criba', 2), 'criba', 2), { tipo: 'tarea', tareaId: 5, semana: 5 });
  // Con las tareas de un profesor (la lista como parámetro), el ámbito sale de las suyas y no de tareas.js.
  const suyas = [{ ...TAREA_V2, id: 1, estrella: [['recta', 1]], elegir: [] }];
  assert.deepEqual(ambitoDe(1, tareaPorId(1, suyas), 'recta', 1), { tipo: 'tarea', tareaId: 1, semana: 1 }, 'su tarea 1 no es la de Juan Luis');
  assert.deepEqual(ambitoDe(1, tareaPorId(1), 'recta', 1), { tipo: 'practica', tareaId: 1, semana: 1 }, 'la tarea 1 de tareas.js sigue igual');
});

test('espacio: sincronizarGuardado con un código de 8 lee y sube en el espacio de su profesor; sin profesor no pregunta a nadie', async () => {
  const almacen = new Map();
  globalThis.localStorage = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: k => almacen.delete(k) };
  try {
    const docs = new Map();
    const urls = [];
    const fetch = async (url, opciones = {}) => {
      urls.push(`${opciones.method ?? 'GET'} ${new URL(url).pathname.split('/documents/')[1]}`);
      const ruta = new URL(url).pathname.split('/documents/')[1];
      if (opciones.method === 'PATCH') { docs.set(ruta, JSON.parse(opciones.body)); return { ok: true, status: 200, json: async () => ({}) }; }
      return docs.has(ruta) ? { ok: true, status: 200, json: async () => docs.get(ruta) } : { ok: false, status: 404, json: async () => ({}) };
    };
    const op = { fetch, config: { apiKey: 'clave', projectId: 'proyecto' } };
    const hecho = { puntos: 10, objetivo: 10, aciertos: 10, fallos: 2, terminado: true, dia: 50 };
    almacen.set(`practicas.v1.semaforo.${SECRETO}`, JSON.stringify({ ej: [hecho] }));
    almacen.set(`practicas.v1.semaforo.${SECRETO}.t4`, JSON.stringify({ ej: [null, { ...hecho, fallos: 5 }] }));
    // Sin profesor: ni una petición, y lo del navegador intacto.
    assert.equal((await sincronizarGuardado('semaforo', SECRETO, op)).estado, 'error');
    assert.deepEqual(urls, []);
    // Con profesor: el documento del espacio (libre y de la tarea), y nada en las colecciones de hoy.
    assert.equal((await sincronizarGuardado('semaforo', SECRETO, { ...op, profesor: UID_A })).estado, 'vacio');
    assert.equal((await sincronizarGuardado('semaforo', SECRETO, { ...op, profesor: UID_A, tareaId: 4 })).estado, 'vacio');
    assert.deepEqual(urls, [
      `GET practicas-espacios/${UID_A}/progreso-libre/semaforo--${SECRETO}`,
      `PATCH practicas-espacios/${UID_A}/progreso-libre/semaforo--${SECRETO}`,
      `GET practicas-espacios/${UID_A}/progreso-tareas/t4--semaforo--${SECRETO}`,
      `PATCH practicas-espacios/${UID_A}/progreso-tareas/t4--semaforo--${SECRETO}`,
    ]);
    assert.equal(leerDocumentoRest(docs.get(`practicas-espacios/${UID_A}/progreso-libre/semaforo--${SECRETO}`)).ej[0].fallos, 2);
    assert.equal(leerDocumentoRest(docs.get(`practicas-espacios/${UID_A}/progreso-tareas/t4--semaforo--${SECRETO}`)).ej[1].fallos, 5);
    // Mismo formato de documento que hoy: { estado, actualizado }, que es lo que deja pasar la regla.
    assert.deepEqual(Object.keys(docs.get(`practicas-espacios/${UID_A}/progreso-libre/semaforo--${SECRETO}`).fields).sort(), ['actualizado', 'estado']);
    // Un código de 4 calculable sin profesor (tarea 71): ni una petición, tampoco a las colecciones viejas.
    urls.length = 0;
    const antiguo = codigoAlumno(13);
    almacen.set(`practicas.v1.semaforo.${antiguo}`, JSON.stringify({ ej: [hecho] }));
    assert.equal((await sincronizarGuardado('semaforo', antiguo, op)).estado, 'error');
    assert.deepEqual(urls, []);
    // Un código de 4 del sistema nuevo (sin la comprobación antigua) se trata como uno de 8 (tarea 72).
    urls.length = 0;
    const nuevo4 = 'K7QM';
    assert.equal(leerCodigoAlumno(nuevo4), null);
    almacen.set(`practicas.v1.semaforo.${nuevo4}`, JSON.stringify({ ej: [hecho] }));
    assert.equal((await sincronizarGuardado('semaforo', nuevo4, op)).estado, 'error');
    assert.deepEqual(urls, [], 'sin profesor, a ningún sitio');
    await sincronizarGuardado('semaforo', nuevo4, { ...op, profesor: UID_A });
    assert.deepEqual(urls, [`GET practicas-espacios/${UID_A}/progreso-libre/semaforo--${nuevo4}`, `PATCH practicas-espacios/${UID_A}/progreso-libre/semaforo--${nuevo4}`]);
    // Y uno de 4 calculable registrado (la base pasa su profesor): a su espacio.
    urls.length = 0;
    await sincronizarGuardado('semaforo', antiguo, { ...op, profesor: UID_A });
    assert.deepEqual(urls, [`GET practicas-espacios/${UID_A}/progreso-libre/semaforo--${antiguo}`, `PATCH practicas-espacios/${UID_A}/progreso-libre/semaforo--${antiguo}`]);
  } finally {
    delete globalThis.localStorage;
  }
});

test('página de la tarea: progresoGuardado y sincronizarGuardado con tareaId van a lo de la tarea, sin tocar la práctica', async () => {
  const almacen = new Map();
  globalThis.localStorage = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: k => almacen.delete(k) };
  try {
    const docs = new Map();
    const fetch = async (url, opciones = {}) => {
      const ruta = new URL(url).pathname.split('/documents/')[1];
      if (opciones.method === 'PATCH') { docs.set(ruta, JSON.parse(opciones.body)); return { ok: true, status: 200, json: async () => ({}) }; }
      return docs.has(ruta) ? { ok: true, status: 200, json: async () => docs.get(ruta) } : { ok: false, status: 404, json: async () => ({}) };
    };
    const op = { fetch, config: { apiKey: 'clave', projectId: 'proyecto' }, profesor: UID_A };
    const hecho = { puntos: 10, objetivo: 10, aciertos: 10, fallos: 1, terminado: true, dia: 50 };
    const c = codigoAlumno(13);   // uno de 4 de siempre, registrado en el espacio de A
    const [deTarea, libre] = [`practicas-espacios/${UID_A}/progreso-tareas/t2--semaforo--${c}`, `practicas-espacios/${UID_A}/progreso-libre/semaforo--${c}`];
    almacen.set(claveProgreso('semaforo', c), JSON.stringify({ ej: [hecho] }));
    assert.deepEqual(progresoGuardado('semaforo', c, 2), [], 'lo de la práctica libre no cuenta en la tarea');
    assert.equal(progresoGuardado('semaforo', c)[0].terminado, true);
    almacen.set(`practicas.v1.semaforo.${c}.t2`, JSON.stringify({ ej: [null, null, { ...hecho, fallos: 4 }] }));
    assert.equal(progresoGuardado('semaforo', c, 2)[2].fallos, 4);
    assert.equal((await sincronizarGuardado('semaforo', c, { ...op, tareaId: 2 })).estado, 'vacio');
    assert.deepEqual([...docs.keys()], [deTarea], 'solo sube el documento de la tarea');
    assert.equal(leerDocumentoRest(docs.get(deTarea)).ej[2].fallos, 4);
    // Sin tareaId, como siempre: el documento de la práctica.
    await sincronizarGuardado('semaforo', c, op);
    assert.deepEqual([...docs.keys()].sort(), [libre, deTarea].sort());
    assert.equal(leerDocumentoRest(docs.get(libre)).ej[0].fallos, 1);
    assert.equal(leerDocumentoRest(docs.get(deTarea)).ej.length, 3, 'la tarea no se entera');
  } finally {
    delete globalThis.localStorage;
  }
});

test('textos de las tareas v2: plazo, retraso, tipo y unidades en los dos idiomas', () => {
  assert.equal(fechaCorta('2026-10-22', 'es'), 'jueves 22-10');
  assert.equal(fechaCorta('2026-10-22', 'en'), 'Thursday 22/10');
  assert.equal(fechaCorta('2026-11-02', 'es'), 'lunes 02-11');
  assert.equal(fechaCorta('mañana', 'es'), 'mañana');
  assert.equal(T.es.tarea_plazo('2026-10-22'), 'Plazo: jueves 22-10');
  assert.equal(T.en.tarea_plazo('2026-10-22'), 'Deadline: Thursday 22/10');
  assert.equal(T.es.tarea_fuera_de_plazo(3), 'Fuera de plazo · 3 días de retraso');
  assert.equal(T.es.tarea_fuera_de_plazo(1), 'Fuera de plazo · 1 día de retraso');
  assert.equal(T.en.tarea_fuera_de_plazo(1), 'Past the deadline · 1 day late');
  assert.equal(T.es.tarea_entregada_tarde(3), 'Entregada con 3 días de retraso');
  assert.equal(T.en.tarea_entregada_tarde(3), 'Handed in 3 days late');
  assert.equal(T.es.tarea_entregada, '✓ Entregada');
  assert.equal(T.es.unidad_titulo(2, 'Divisibilidad'), 'Unidad 2 · Divisibilidad');
  assert.equal(T.en.unidad_titulo(2, 'Divisibility'), 'Unit 2 · Divisibility');
  assert.equal(T.es.repaso_de_unidad(1), '· repaso U1');
  assert.equal(T.en.repaso_de_unidad(1), '· U1 review');
  assert.equal(T.es.tarea_obligatoria_para_ti, 'Obligatoria para ti');
});

// ─── Tarea 197: el signo va pegado a la cuenta ───────────────────────────────────

test('pegarSignos: el signo que sigue a una cuenta entra en ella (punto, coma con texto, varios signos)', () => {
  const S = s => `<span class="signo-cuenta">${s}</span>`;
  assert.equal(pegarSignos('Es <span class="cuenta">3 · 4 = 12</span>.'), `Es <span class="cuenta">3 · 4 = 12${S('.')}</span>`);
  assert.equal(pegarSignos('<span class="cuenta">2 + 3</span>, y luego <b>no</b>.'), `<span class="cuenta">2 + 3${S(',')}</span> y luego <b>no</b>.`);
  assert.equal(pegarSignos('«<span class="cuenta">7²</span>».'), `<span class="cuenta">${S('«')}7²${S('».')}</span>`);
  assert.equal(pegarSignos('Mira (<span class="cuenta">5 − 2</span>): sale'), `Mira <span class="cuenta">${S('(')}5 − 2${S('):')}</span> sale`);
  assert.equal(pegarSignos('¿<span class="cuenta">8 : 2</span>?'), `<span class="cuenta">${S('¿')}8 : 2${S('?')}</span>`);
});

test('pegarSignos: dos cuentas seguidas, cuenta al final sin signo, clase con más nombres y .cuenta-frac', () => {
  const S = s => `<span class="signo-cuenta">${s}</span>`;
  assert.equal(pegarSignos('<span class="cuenta">a</span>;<span class="cuenta">b</span>.'),
    `<span class="cuenta">a${S(';')}</span><span class="cuenta">b${S('.')}</span>`);
  assert.equal(pegarSignos('<span class="cuenta">a</span> y (<span class="cuenta">b</span>)'),
    `<span class="cuenta">a</span> y <span class="cuenta">${S('(')}b${S(')')}</span>`);
  assert.equal(pegarSignos('Sale <span class="cuenta">10</span>'), 'Sale <span class="cuenta">10</span>');
  assert.equal(pegarSignos('<span class="cuenta venn-larga">x</span>.'), `<span class="cuenta venn-larga">x${S('.')}</span>`);
  // La cuenta acaba en una fracción (inline-flex): el signo entra en la cuenta y va junto a la fracción en un .frac-y-signo.
  const f1 = '<span class="frac"><span>1</span><span>2</span></span>', f2 = '<span class="frac"><span>1</span><span>3</span></span>';
  assert.equal(pegarSignos(`<span class="cuenta-frac">${f1} + ${f2}</span>.`), `<span class="cuenta-frac">${f1} + <span class="frac-y-signo">${f2}.</span></span>`);
  // Una cuenta dentro de otra no se toca: el signo va a la de fuera.
  assert.equal(pegarSignos('<span class="cuenta"><span class="cuenta">1</span>.</span>.'), `<span class="cuenta"><span class="cuenta">1</span>.${S('.')}</span>`);
  // Etiquetas vacías y sin cierre dentro de la cuenta no la descuadran.
  assert.equal(pegarSignos('<span class="cuenta">3<sup>2</sup><br>9</span>.'), `<span class="cuenta">3<sup>2</sup><br>9${S('.')}</span>`);
});

test('pegarSignos: el signo salta el <strong> que envuelve la cuenta, y la fracción no se separa de su signo', () => {
  const S = s => `<span class="signo-cuenta">${s}</span>`;
  // fraccion-decimal, ej. 3: «The answer is <strong><cuenta-frac>…</cuenta-frac></strong>.»
  assert.equal(pegarSignos('es <strong><span class="cuenta-frac">1 : 8 = 0,125</span></strong>.\n<p>x</p>'),
    `es <strong><span class="cuenta-frac">1 : 8 = 0,125${S('.')}</span></strong>\n<p>x</p>`);
  assert.equal(pegarSignos('(<strong><span class="cuenta">3 + 4</span></strong>) y'),
    `<strong><span class="cuenta">${S('(')}3 + 4${S(')')}</span></strong> y`);
  // Sin signo al lado, las etiquetas no se mueven.
  assert.equal(pegarSignos('<b><span class="cuenta">3</span></b> y'), '<b><span class="cuenta">3</span></b> y');
  // Una fracción fuera de cuenta (equivalentes) y una dentro, seguida de «)» (combinadas-fracciones).
  const f = '<span class="frac"><span>4</span><span>18</span></span>';
  const J = s => `<span class="frac-y-signo">${s}</span>`;
  assert.equal(pegarSignos(`${f}: sale`), `${J(`${f}:`)} sale`);
  assert.equal(pegarSignos(`(${f}`), J(`(${f}`));
  assert.equal(pegarSignos(`<span class="cuenta">(1 + ${f}) · 2</span>`), `<span class="cuenta">(1 + ${J(`${f})`)} · 2</span>`);
  // Con <strong> en medio (multiplica-divide: «La respuesta es <strong>⅓</strong>.»), y la cuenta que acaba en fracción dentro de <strong>.
  assert.equal(pegarSignos(`es <strong>${f}</strong>.`), `es <strong>${J(`${f}.`)}</strong>`);
  assert.equal(pegarSignos(`es <strong><span class="cuenta-frac">1 + ${f}</span></strong>.`),
    `es <strong><span class="cuenta-frac">1 + ${J(`${f}.`)}</span></strong>`);
  assert.equal(pegarSignos(`«<b>${f}</b>»`), `<b>${J(`«${f}»`)}</b>`);
  // Una fracción sin signo al lado no se envuelve.
  assert.equal(pegarSignos(`${f} y ${f}`), `${f} y ${f}`);
  for (const html of [`es <strong>${f}</strong>.`, `es <strong><span class="cuenta-frac">1 + ${f}</span></strong>.`, `«<b>${f}</b>»`]) {
    const una = pegarSignos(html);
    assert.equal(pegarSignos(una), una, html);
    assert.equal(una.replace(/<[^>]+>/g, ''), html.replace(/<[^>]+>/g, ''), html);
  }
  for (const html of [`${f}: sale`, `<span class="cuenta">(1 + ${f}) · 2</span>.`, '(<strong><span class="cuenta">3</span></strong>).']) {
    assert.equal(pegarSignos(pegarSignos(html)), pegarSignos(html), html);
  }
});

test('pegarSignos: HTML sin cuentas sale igual, no toca clases parecidas, y es idempotente', () => {
  for (const html of ['', 'Hola.', '<p>La cuenta es 5.</p>', '<span class="cuenta-campo">3</span>.', '<span class="juntador__cuenta">3</span>.', '<div class="cuentas">x</div>.']) {
    assert.equal(pegarSignos(html), html);
  }
  assert.equal(pegarSignos(null), null);
  const muestras = [
    'Es <span class="cuenta">3 · 4 = 12</span>.',
    '«<span class="cuenta">7²</span>»; y (<span class="cuenta">5 − 2</span>), ¡<span class="cuenta-frac">½</span>!',
    '<div class="feedback"><strong>✓</strong> <span class="cuenta">1 + 1</span>.<p class="animo">Bien.</p></div>',
  ];
  for (const html of muestras) {
    const una = pegarSignos(html);
    assert.equal(pegarSignos(una), una, html);
    // No se pierde ni se inventa texto: quitando las etiquetas, es lo mismo.
    const plano = h => h.replace(/<[^>]+>/g, '');
    assert.equal(plano(una), plano(html));
  }
  assert.ok(SIGNOS_CIERRE.includes('.') && SIGNOS_APERTURA.includes('('));
});

test('pegarSignos: el signo pegado no va en negrita (estilos.css) y la cuenta sigue sin nowrap (la 37: no ensancha a 375 px)', () => {
  const css = readFileSync(new URL('../practicas/_comun/estilos.css', import.meta.url), 'utf8');
  assert.match(css, /\.cuenta > \.signo-cuenta \{ font-weight: 400; \}/);
  assert.match(css, /\.frac-y-signo \{ display: inline-block; \}/);
  const regla = css.match(/^\.cuenta \{[^}]*\}/m)[0];
  assert.match(regla, /display: inline-block/);
  assert.match(regla, /overflow-wrap: anywhere/);
  assert.doesNotMatch(regla, /nowrap/);
  assert.doesNotMatch(css.match(/^\.cuenta-frac \{[^}]*\}/m)[0], /nowrap/);
});
