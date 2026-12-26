// Práctica «Resuelve» de la unidad 6 (Algebra): lógica pura (sin DOM ni red). PU2, tarea 150.
// Cuatro ejercicios (semana 3, sesión 9; el 2 también trae «reducir antes de resolver», de la sesión 7):
//   1. El primer paso     ax + b = cx + d: elegir entre cuatro líneas la que pasa bien los términos
//   2. Paso a paso        tres huecos en cadena: Ax = C, y después x = solución
//   3. Resuélvela         escribir la solución (o elegirla entre cuatro, salvo x = 0)
//   4. ¿Está bien resuelta?  tocar el paso malo de una resolución de tres pasos (un tercio, sin error)
//   5. ¿Cuántas soluciones?  una, ninguna o infinitas (tarea 291, D6.9: U6-3C-04, 3C-03 y 3B-02; sesión 9)
//
// Un ítem es DATOS (números sueltos, sin funciones ni HTML). Un término es { c, x, d? }: coeficiente
// entero (o c/d si hay denominador, solo en la línea final «x = 3/2») y si lleva x. Toda cuenta es
// exacta con `Fraccion` (nunca coma flotante) y todo error lleva nombre y se calcula con los números
// del ítem; ninguna opción vale lo mismo que otra POR SOLUCIÓN.

import {
  Ecuacion, termino, huellaCanonica, leerExpresion, distractores, deEcuacion,
  transponerSinSigno, pasarFactorRestando, multiplicarEnVezDeDividir, invertirCoeficiente, signoAlDividir, signoDeLaSolucion,
  ERRORES_TIPICOS, terminosATexto,
} from '../_comun/algebra.js';
import { Fraccion, fraccion } from '../_comun/fracciones.js';

// --- Cotas (regla 7: nada de contextos, pero los números tienen que ser razonables) --------------
export const COEF_MAX = 9;          // |coeficiente de x| ≤ 9
export const NUM_MAX = 12;          // |número suelto| ≤ 12 (en «dos miembros»)
export const NUM_MAX_REDUCIR = 40;  // el número del otro miembro en «reducir» (2x + 3x = 20)
export const SOL_ENTERA_MAX = 12;   // |solución entera| ≤ 12
export const SOL_NUM_MAX = 20;      // fracción: |numerador| ≤ 20 y denominador ≤ 9
export const SOL_DEN_MAX = 9;

export const ERRORES_PROPIOS = {
  'x-sin-signo': { nombre: { es: 'Ha pasado el término con x al otro miembro sin cambiarle el signo', en: 'Moved the term with x to the other side without changing its sign' } },
  'numero-sin-signo': { nombre: { es: 'Ha pasado el número al otro miembro sin cambiarle el signo', en: 'Moved the number to the other side without changing its sign' } },
  'pierde-un-termino': { nombre: { es: 'Ha perdido un término al pasarlo al otro miembro', en: 'Lost a term when moving it to the other side' } },
  'reduce-mal-las-x': { nombre: { es: 'Ha sumado mal los coeficientes de la x (sin respetar el signo)', en: 'Added the coefficients of x wrongly (ignoring the signs)' } },
  'reduce-mal-los-numeros': { nombre: { es: 'Ha sumado mal los números (sin respetar el signo)', en: 'Added the numbers wrongly (ignoring the signs)' } },
  'otra-respuesta': { nombre: { es: 'Ha dado otro número', en: 'Gave a different number' } },
  'no-ve-el-error': { nombre: { es: 'No ha visto el paso con el error', en: 'Did not spot the step with the mistake' } },
  've-error-donde-no-lo-hay': { nombre: { es: 'Ha marcado como malo un paso que está bien', en: 'Marked a correct step as wrong' } },
};

/** El nombre de un error (propio o de `algebra.js`), o null. */
export const nombreDe = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Casos reservados: la hoja 3 y la 4 (en claro) y los exámenes de la U6 (por huella FNV-1a) ---------
// CASOS_HOJA: los enunciados de las hojas 3 y 4 de la unidad 6, como ecuaciones tecleadas (el papel es del
// alumno y no es secreto). HUELLAS_EXAMEN: la huella de la forma canónica (`huellaCanonica`, calculada fuera
// del repositorio, en los dos órdenes de miembros) de las ecuaciones del examen 3 y su extra, el examen 4 y
// su extra y los cinco finales. Los exámenes NUNCA se escriben en claro: el repositorio es público.
// Listas calculadas por la tarea de publicación de la semana 3 (158, 18-11) y copiadas aquí por la 150.
export const CASOS_HOJA = [
  '8x + 3 = x + 45',
  '9x − 7 = 2x + 21',
  'x + 14 = 3x − 2',
  '9 − 3x = x + 1',
  '3x + 5 + 2x = x + 49',
  '5x + 4 = 2x + 13',
  '3x + 7 = x − 5',
  '4x − 1 = 10x + 2',
  '2x + 9 = 8x + 1',
  '5 − x = 4x + 8',
  '9x − 4 = 3x + 6',
  '3x − 2 = 7x + 4',
  '4x + 1 = 4x + 6',
  '2x = 8x',
  '6 − 3x + 2 = 8 − 3x',
  '6x − 1 = x + 39',
  'x + 7 − 3x = 2 − 2x + 4',
  '−6x = 0',
  '10x − 3 = 4x + 27',
  '10x − 4x = 27 − 3',
  'x + 2 = 20',
  'x + 8 = 5',
  'x + 8 = 20',
  '1.5x − 2 = 0.5x + 3',
  '0.4x + 1 = 2.2',
  '2.3x − 1 = 0.3x + 7',
  '9 − x = 20',
  'x − 9 = 20',
  'x + 9 = 20',
  '9x = 20',
  '4x = 85',
  'x + 4x = 85',
  '4x − x = 85',
  'x + x + 6 = 32',
];
export const HUELLAS_EXAMEN = new Set([
  '125chs5', '1s833h5', 'y9y7dw', 'evejpc', '133qotf', '3wb4qj', 'tzt85v', 'g05nih',
  'oi4i36', 'k7ania', '10wgk30', '1jfxpd0', 'l50pi3', 'yttz83', '1nxawbt', '467uw1',
  'bhrbrd', 'r0cntr', '1hcv1u7', 'w5yx15', 'miypyy', '18cefui', 'rikt47', '1wvy2it',
  'w9yw1l', 'usmcqt', '10cd0rb', 'eobflb', '1953i0d', '15tfxk1', 'ntycbm', 'rbdjb0',
  'mx6h9x', 'f6penj', 'oflf0x', '6lgkab', 'aiuii9', '1bkknih', '7irbjm', '7a0f0a',
  'g2v09g', 'yx8xo8', '2x9efg', '1q6e5c4', 'm8z49z', 'm0wz93', 'd3p3wt', '1uusb5x',
  'qdvx90', '1yfgbp2', '18tys2y', '1bns943', 'wdn40n', 'dnggr9', '1pg3m7l', '1dlpv8',
  '1hrni0c', '1iavr6d', '1rhcy1d', 'wrnp2d', 'e8jr6h', 'sy5c70', '139icy4', 'yb3fld',
  'chs5vn', '1qkymrn', 'yp1wot', '8ofkv9', '6iy4vx', 'lyzil0', '8qneio', '37904f',
  '5mmdqj', 't1456k', '1qrkgm8', '3x8bqx', 'ugjk8j', '1ygt3v0', 'ctkp60', '1fvx4vb',
  '1jg5bp7', 'qbqrxy', 'u0laze', '1dkaj96', 'q492sm', 'th3gzc', 'nthglv', '1oomzhn',
  '1nm7y4x', '1csd2gl', '1t5ycga', '1mus0rm', 'rb3sil', '1xwh2kh', '4m8wmr', '10ztukv',
  '5egqbc', '1lpxlq0', '1pdi6x3', '1mm2go9', '19uql2z', 'o488rt', '1gy3t1q', '1drwaje',
  'w0p3nv', '1tcsmy5', '188lso3', '7qrcgz', 'dovkej', '980qip', '1d7gnik', '1dym51g',
  'hgevgv', '1xozyrr', 'rjq9oz', '1ljrqrf', '15n5exb', '1sew7dp', 'hmlh63', 'krc12f',
  '150n21r', '52qrst', '17ejtb7', '15v2xa3', 'spvo2g', '10vpmjo', '49nnle', '8tzolu',
  'zl4wda', 'ql7ptq', 'ns057p', '15kfwqp', '1t88q6f', '1aenpg3', '1tpnzi1', '17zpwhn',
  'dwzahb', 'wcq3g5', 'h5cwd2', 'io0uk6', 'r9qo00', '1hjx52w', '8epcuc', '1b4a1ks',
  'y9jzff', '1lhgwcb',
]);

// Los ejemplos de las introducciones (textos.js) tampoco salen como ítem.
export const EJEMPLOS_INTRO = ['6x − 2 = 2x + 14', '4x − 3 = 7x − 18'];

const clavesHoja = new WeakMap();
function clavesDe(lista) {
  const guardado = clavesHoja.get(lista);
  if (guardado && guardado.n === lista.length) return guardado.claves;
  const claves = new Set();
  for (const t of lista) {
    const e = deEcuacion(t);
    if (!e) continue;
    claves.add(e.clave());
    claves.add(`${e.der.clave()}=${e.izq.clave()}`);
  }
  clavesHoja.set(lista, { n: lista.length, claves });
  return claves;
}

/** ¿Es una ecuación de la hoja o del examen? (por forma canónica: el orden de los términos no cuenta). */
export function esReservada(ec, hoja = CASOS_HOJA, huellas = HUELLAS_EXAMEN) {
  return clavesDe(hoja).has(ec.clave()) || clavesDe(EJEMPLOS_INTRO).has(ec.clave()) || huellas.has(huellaCanonica(ec));
}

// --- Datos ↔ Ecuacion ---------------------------------------------------------------------------

const T = (c, x = false, d = 1) => (d === 1 ? { c, x } : { c, x, d });
const aTerminos = ts => ts.map(t => termino(fraccion(t.c, t.d ?? 1), t.x ? 'x' : null));

/** La Ecuacion de un ítem { izq, der }. */
export const ecDe = ({ izq, der }) => new Ecuacion(aTerminos(izq), aTerminos(der));

/** Los datos de una Ecuacion (los términos tal como están escritos). */
export function datosDe(ec) {
  const f = ts => ts.map(t => { const c = t.coef.simplificar(); return T(c.num, t.letra !== null, c.den); });
  return { izq: f(ec.terminosIzq), der: f(ec.terminosDer) };
}

/** La ecuación «Ax = C» ya reducida. */
export const ecuacionAC = (A, C) => new Ecuacion([termino(A, 'x')], [termino(C)]);

/** x = s */
export const ecuacionSolucion = s => new Ecuacion([termino(1, 'x')], [termino(s)]);

export const solucionDe = ec => {
  const s = ec.resolver();
  if (!(s instanceof Fraccion)) throw new Error('La ecuación no tiene una solución única');
  return s;
};

/** Los términos de una lista de datos, para escribirlos con `terminosAHtml`. */
export const terminosDe = aTerminos;

const datosSol = s => [s.num, s.den];
const solDeDatos = ([n, d]) => fraccion(n, d);

// --- Generar ecuaciones -------------------------------------------------------------------------

const nz = (rng, m) => { let v; do v = rng.entero(-m, m); while (v === 0); return v; };

const TIPOS_SOL = ['entera+', 'entera-', 'fraccion+', 'fraccion-', 'cero'];
const tipoSol = s => (s.num === 0 ? 'cero' : s.den === 1 ? (s.num > 0 ? 'entera+' : 'entera-') : (s.num > 0 ? 'fraccion+' : 'fraccion-'));
const solucionValida = s => (s.den === 1 ? Math.abs(s.num) <= SOL_ENTERA_MAX : s.den <= SOL_DEN_MAX && Math.abs(s.num) <= SOL_NUM_MAX);

function elegirTipoSol(rng, conCero) {
  const r = rng.azar() * (conCero ? 1 : 0.92);
  if (r < 0.28) return 'entera+';
  if (r < 0.52) return 'entera-';
  if (r < 0.66) return 'fraccion+';
  if (r < 0.92) return 'fraccion-';
  return 'cero';
}

/** Una constante, y a veces dos que suman lo mismo (3 − 2x + 7 en vez de 10 − 2x). */
function constantes(rng, n, cortar) {
  if (n === 0) return [];
  if (cortar && rng.azar() < 0.35) {
    const p = nz(rng, NUM_MAX), resto = n - p;
    if (resto !== 0 && Math.abs(resto) <= NUM_MAX) return [T(p), T(resto)];
  }
  return [T(n)];
}

/** Un miembro con x y números en el orden que toque (la x primero casi siempre). */
function miembro(rng, xCoef, numeros) {
  const lista = [...numeros];
  lista.splice(rng.azar() < 0.65 ? 0 : rng.entero(0, lista.length), 0, T(xCoef, true));
  return lista;
}

/** «ax + b = cx + d»: la x en los dos miembros. `minA` es el mínimo de |a − c|. */
function muestraDos(rng, tipoObjetivo, minA) {
  for (let i = 0; i < 50000; i++) {
    const a = nz(rng, COEF_MAX), c = nz(rng, COEF_MAX), b = nz(rng, NUM_MAX);
    const d = tipoObjetivo === 'cero' ? b : nz(rng, NUM_MAX);
    const A = a - c, C = d - b;
    if (Math.abs(A) < minA) continue;
    const s = fraccion(C, A).simplificar();
    if (!solucionValida(s) || (tipoObjetivo && tipoSol(s) !== tipoObjetivo)) continue;
    return { izq: miembro(rng, a, constantes(rng, b, rng.azar() < 0.4)), der: miembro(rng, c, constantes(rng, d, true)) };
  }
  throw new Error(`No sale una ecuación de tipo ${tipoObjetivo}`);
}

/** «2x + 3x = 20», «3x − x + 2 = 12»: las x se reducen en un miembro. */
function muestraReducir(rng, tipoObjetivo) {
  for (let i = 0; i < 50000; i++) {
    const n = rng.azar() < 0.65 ? 2 : 3;
    const cs = Array.from({ length: n }, () => nz(rng, COEF_MAX));
    const A = cs.reduce((s, c) => s + c, 0);
    if (Math.abs(A) < 2) continue;
    const k = rng.azar() < 0.5 ? 0 : nz(rng, NUM_MAX);
    const m = nz(rng, NUM_MAX_REDUCIR);
    const C = tipoObjetivo === 'cero' ? 0 : m - k;
    const rhs = tipoObjetivo === 'cero' ? k : m;
    const s = fraccion(C, A).simplificar();
    if (!solucionValida(s) || (tipoObjetivo && tipoSol(s) !== tipoObjetivo)) continue;
    const izq = cs.map(c => T(c, true));
    if (k !== 0) izq.splice(rng.entero(0, izq.length), 0, T(k));
    return { izq, der: [T(rhs)] };
  }
  throw new Error(`No sale una ecuación «reducir» de tipo ${tipoObjetivo}`);
}

// --- Ejercicio 1: el primer paso -----------------------------------------------------------------

const eqIgualSol = (a, b) => a.equivalente(b);

/** Las cuatro líneas del ejercicio 1 para una ecuación: la buena y los candidatos con su error. */
export function movimientos(ec) {
  const L = t => t.letra !== null;
  const noCero = t => t.coef.num !== 0;
  const xi = ec.terminosIzq.filter(L), ci = ec.terminosIzq.filter(t => !L(t) && noCero(t));
  const xd = ec.terminosDer.filter(L), cd = ec.terminosDer.filter(t => !L(t) && noCero(t));
  const neg = t => termino(t.coef.opuesta(), t.letra);
  return {
    xi, ci, xd, cd,
    buena: new Ecuacion([...xi, ...xd.map(neg)], [...cd, ...ci.map(neg)]),
    candidatos: [
      ['transponer-sin-signo', transponerSinSigno(ec)],
      ['x-sin-signo', new Ecuacion([...xi, ...xd], [...cd, ...ci.map(neg)])],
      ['numero-sin-signo', new Ecuacion([...xi, ...xd.map(neg)], [...cd, ...ci])],
      ['pierde-un-termino', new Ecuacion([...xi, ...xd.map(neg)], [...cd, ...ci.slice(0, -1).map(neg)])],
    ].filter(([, e]) => e !== null),
  };
}

/** Ítem: { izq, der, opciones: [{ izq, der, error }], buena }. Solo una opción es equivalente a la original. */
export function generarPrimerPaso(rng) {
  for (let i = 0; i < 2000; i++) {
    const datos = muestraDos(rng, elegirTipoSol(rng, false), 1);
    const ec = ecDe(datos);
    if (esReservada(ec)) continue;
    const m = movimientos(ec);
    const validos = [];
    for (const [error, e] of m.candidatos) {
      if (eqIgualSol(e, ec) || validos.some(v => eqIgualSol(v.e, e))) continue;
      validos.push({ error, e });
    }
    if (validos.length < 3) continue;
    const malos = rng.barajar(validos).slice(0, 3);
    const opciones = rng.barajar([{ error: null, e: m.buena }, ...malos]).map(({ error, e }) => ({ ...datosDe(e), error }));
    return { ...datos, opciones, buena: opciones.findIndex(o => o.error === null) };
  }
  throw new Error('No sale un ítem de «el primer paso»');
}

// --- Ejercicio 2: paso a paso --------------------------------------------------------------------

/** Ítem: { tipo: 'dos' | 'reducir', izq, der, A, C, sol: [num, den] }. Tres huecos: A, C y la solución. */
export function generarPasoAPaso(rng) {
  for (let i = 0; i < 2000; i++) {
    const tipoSolObj = elegirTipoSol(rng, true);
    const tipo = rng.azar() < 0.6 ? 'dos' : 'reducir';
    const datos = tipo === 'dos' ? muestraDos(rng, tipoSolObj, 2) : muestraReducir(rng, tipoSolObj);
    const ec = ecDe(datos);
    if (esReservada(ec)) continue;
    const { A, C } = ec.forma();
    if (Math.abs(A.num) < 2 || A.den !== 1 || C.den !== 1) continue;
    return { tipo, ...datos, A: A.num, C: C.num, sol: datosSol(solucionDe(ec)) };
  }
  throw new Error('No sale un ítem de «paso a paso»');
}

/** Las líneas que se ven antes de los huecos: la ecuación y, si hace falta, la que pasa los términos. */
export function lineasPrevias(item) {
  const ec = ecDe(item);
  const pasos = ec.pasos();
  const trans = pasos.find(p => p.tipo === 'transponer');
  return trans ? [ec, trans.ecuacion] : [ec];
}

/** ¿Cuál es el primer hueco mal? 'A', 'C' o 'sol'; null si los tres están bien. Valores: Fraccion o null. */
export function huecoMalo(item, { A, C, sol }) {
  if (A === null || !A.equals(item.A)) return 'A';
  if (C === null || !C.equals(item.C)) return 'C';
  if (sol === null || !sol.equals(solDeDatos(item.sol))) return 'sol';
  return null;
}

/** El nombre del error de un hueco mal (los de `ERRORES_TIPICOS` para la solución, con A y C buenos). */
export function errorHueco(item, hueco, valor) {
  if (hueco === 'A') return 'reduce-mal-las-x';
  if (hueco === 'C') return 'reduce-mal-los-numeros';
  return errorSolucion(ecuacionAC(item.A, item.C), valor);
}

// --- Ejercicio 3: resuélvela ---------------------------------------------------------------------

/** Lo que escribe el alumno: «3», «-5/2», «x = 1,5», «6/4». { ok: true, valor: Fraccion } o { ok: false, mensaje }. */
export function leerSolucion(texto) {
  const t = String(texto ?? '').replace(/^\s*x\s*=\s*/i, '');
  const r = leerExpresion(t);
  if (!r.ok) return { ok: false, motivo: r.motivo, mensaje: r.mensaje };
  if (!r.valor.esConstante()) {
    return { ok: false, motivo: 'no-es-numero', mensaje: { es: 'Escribe solo un número o una fracción, sin letras.', en: 'Write just a number or a fraction, with no letters.' } };
  }
  return { ok: true, valor: r.valor.b };
}

/** Los errores típicos de la solución de `ec` con sus valores: [[id, Fraccion], …] (sin repetir ni coincidir con la buena). */
export function erroresDeSolucion(ec) {
  const { A, C } = ec.forma();
  if (A.num === 0) return [];
  const s = solucionDe(ec);
  const eqAC = ecuacionAC(A, C);
  const candidatos = [
    ['transponer-sin-signo', ec],
    ['pasar-factor-restando', eqAC],
    ['multiplicar-en-vez-de-dividir', eqAC],
    ['invertir-coeficiente', eqAC],
    ['signo-al-dividir', eqAC],
    ['signo-de-la-solucion', ec],
  ];
  return distractores(candidatos.map(([id, e]) => [id, e]), s)
    .map(({ valor, error }) => [error, valor.resolver()])
    .filter(([, v]) => v instanceof Fraccion);
}

/** El nombre del error de una solución mal escrita (o 'otra-respuesta'). null si es la buena. */
export function errorSolucion(ec, valor) {
  const s = solucionDe(ec);
  if (valor.equals(s)) return null;
  const hit = erroresDeSolucion(ec).find(([, v]) => v.equals(valor));
  return hit ? hit[0] : 'otra-respuesta';
}

/**
 * Ítem: { modo: 'escribir' | 'elegir', izq, der, sol, opciones? }. Con x = 0 siempre se escribe (no hay
 * tres errores distintos que dar como opción). `opciones` (modo elegir): cuatro [num, den] distintos, con su error.
 */
export function generarResuelve(rng) {
  for (let i = 0; i < 2000; i++) {
    const objetivo = elegirTipoSol(rng, true);
    const datos = muestraDos(rng, objetivo, 1);
    const ec = ecDe(datos);
    if (esReservada(ec)) continue;
    const s = solucionDe(ec);
    const item = { modo: 'escribir', ...datos, sol: datosSol(s) };
    if (s.num !== 0 && rng.azar() < 0.4) {
      const candidatos = rng.barajar(erroresDeSolucion(ec));
      if (candidatos.length >= 3) {
        const malos = candidatos.slice(0, 3).map(([error, v]) => ({ v: datosSol(v), error }));
        const todos = rng.barajar([{ v: datosSol(s), error: null }, ...malos]);
        item.modo = 'elegir';
        item.opciones = todos.map(o => ({ num: o.v[0], den: o.v[1], error: o.error }));
      }
    }
    return item;
  }
  throw new Error('No sale un ítem de «resuélvela»');
}

export const solDe = item => solDeDatos(item.sol);

// --- Ejercicio 4: ¿está bien resuelta? -----------------------------------------------------------

/** Cómo se equivocaría cada paso (los candidatos de cada uno). */
function cadenaBuena(ec) {
  const pasos = ec.pasos();
  if (pasos.map(p => p.tipo).join() !== 'transponer,reducir,despejar') return null;
  return pasos.map(p => p.ecuacion);
}

/** Un paso 2 equivocado: la suma de los coeficientes o de los números sin respetar el signo. */
function reducirMal(p1, p2) {
  const sumaAbs = ts => ts.reduce((s, t) => s + Math.abs(t.coef.simplificar().num), 0);
  const x = p1.terminosIzq.filter(t => t.letra !== null), n = p1.terminosDer.filter(t => t.letra === null);
  const { A, C } = p2.forma();
  const candidatos = [];
  const A2 = sumaAbs(x), C2 = sumaAbs(n);
  if (A2 !== A.num) candidatos.push(['reduce-mal-las-x', ecuacionAC(A2, C.num)]);
  if (C2 !== C.num) candidatos.push(['reduce-mal-los-numeros', ecuacionAC(A.num, C2)]);
  return candidatos;
}

/**
 * Ítem: { lineas: [ec, paso1, paso2, paso3] (datos), malo: 0 | 1 | 2 | 3, error, correcta }.
 * `malo` es el paso que NO sale de la línea anterior (0 = ninguno); desde él, el resto sigue bien
 * a partir de su propia línea. `correcta`: la línea que tendría que ser en el paso malo (datos).
 */
export function generarResolucion(rng) {
  for (let i = 0; i < 3000; i++) {
    const datos = muestraDos(rng, elegirTipoSol(rng, false), 2);
    const ec = ecDe(datos);
    if (esReservada(ec)) continue;
    const buena = cadenaBuena(ec);
    if (!buena) continue;
    const [p1, p2, p3] = buena;
    const malo = rng.azar() < 1 / 3 ? 0 : rng.elegir([1, 2, 3]);
    let lineas = buena, error = null;
    if (malo === 1) {
      const cand = rng.barajar(movimientos(ec).candidatos).filter(([, e]) => !eqIgualSol(e, ec));
      for (const [id, e] of cand) {
        const resto = e.pasos();
        if (resto.map(p => p.tipo).join() !== 'reducir,despejar') continue;
        lineas = [e, resto[0].ecuacion, resto[1].ecuacion]; error = id; break;
      }
      if (!error) continue;
    } else if (malo === 2) {
      const cand = rng.barajar(reducirMal(p1, p2));
      for (const [id, e] of cand) {
        const resto = e.pasos();
        if (resto.map(p => p.tipo).join() !== 'despejar' || eqIgualSol(e, p1)) continue;
        lineas = [p1, e, resto[0].ecuacion]; error = id; break;
      }
      if (!error) continue;
    } else if (malo === 3) {
      const cand = rng.barajar([
        ['invertir-coeficiente', invertirCoeficiente(p2)], ['signo-al-dividir', signoAlDividir(p2)],
        ['pasar-factor-restando', pasarFactorRestando(p2)], ['multiplicar-en-vez-de-dividir', multiplicarEnVezDeDividir(p2)],
        ['signo-de-la-solucion', signoDeLaSolucion(p3)],
      ]).filter(([, e]) => e !== null && !eqIgualSol(e, p3));
      if (!cand.length) continue;
      lineas = [p1, p2, cand[0][1]]; error = cand[0][0];
    }
    // La cadena tiene que ser coherente: solo el paso malo rompe la equivalencia con la línea anterior.
    const todas = [ec, ...lineas];
    const rotos = [1, 2, 3].filter(k => !eqIgualSol(todas[k], todas[k - 1]));
    if (malo === 0 ? rotos.length !== 0 : rotos.length !== 1 || rotos[0] !== malo) continue;
    if (todas.some(e => !(e.resolver() instanceof Fraccion))) continue;
    return {
      lineas: todas.map(datosDe), malo, error,
      correcta: malo === 0 ? null : datosDe(buena[malo - 1]),
    };
  }
  throw new Error('No sale un ítem de «¿está bien resuelta?»');
}

export const lineasDeResolucion = item => item.lineas.map(ecDe);

// --- Ayudas para el feedback ---------------------------------------------------------------------

/** «3 − 5 = −2», «3 + 7 + 4 = 14»: la suma de un lado de la línea que pasa los términos. */
export function sumaDe(terminos) {
  return terminosATexto(terminos);
}

/** Las ecuaciones de la resolución completa de un ítem (para el feedback): [{ tipo, ecuacion, divisor? }]. */
export const resolucionDe = item => ecDe(item).pasos();

// --- Ejercicio 5: ¿cuántas soluciones? (tarea 291) -----------------------------------------------
// ax + b = cx + d con coeficientes de −6 a 6 y números de −10 a 10 (IDEAS-DE-LA-WEB, D6.9). Reparto: un sexto
// con a = c y b = d (infinitas), un sexto con a = c y b ≠ d (ninguna), un tercio con b = d y a ≠ c (x = 0, la
// trampa buena) y un tercio corriente. Para que «infinitas» no sea ver dos miembros iguales, los términos cambian
// de orden y a veces se parten (3x + 5 = 2 + 3x + 3; 5x − 2x + 4 = 3x + 4). Una sola pregunta: cuántas; el valor
// de x sale en el feedback (regla 10).

export const COEF_MAX_CUANTAS = 6;
export const NUM_MAX_CUANTAS = 10;
export const CLASES_CUANTAS = ['una', 'ninguna', 'infinitas'];

// La lista «Ecuaciones con o sin solución» de Juan Luis (D6.9): es para clase, en la sesión 9; la app no la repite.
export const CASOS_LISTA_CUANTAS = [
  '0x = 3', '0x = 0', '3x = 3x', '−x = −7', '3x = 0', '5x = 3x', '−x = 7', '3 + x = 0', '−3x = 3', '2x = −x',
  '1 − 5x = 3 − x', 'x = x + 1', '−x = x', '−x = −x', 'x = x',
];
// Los ejemplos de la introducción del ejercicio 5 (textos.js).
export const EJEMPLOS_INTRO_CUANTAS = ['6x + 4 = 2x + 4', '5x − 2 = 5x + 3', '7 − 2x = −2x + 7'];

export const ERRORES_CUANTAS = {
  'cero-como-sin-solucion': { es: 'Ha dicho que no tiene solución porque sale 0 (y x = 0 es una solución)', en: 'Said it has no solution because the result is 0 (and x = 0 is a solution)' },
  'cero-como-infinitas': { es: 'Ha dicho que tiene infinitas soluciones, y solo tiene una: x = 0', en: 'Said it has infinitely many solutions, but it has only one: x = 0' },
  'infinitas-como-ninguna': { es: 'Ha dicho que no tiene solución porque «las x se van» (y se van también los números: 0x = 0)', en: 'Said it has no solution because “the x terms cancel” (and so do the numbers: 0x = 0)' },
  'ninguna-como-infinitas': { es: 'Ha dicho que tiene infinitas soluciones, pero queda 0x igual a un número que no es 0', en: 'Said it has infinitely many solutions, but 0x equals a number that is not 0' },
  'sin-x-como-una': { es: 'Ha dicho que tiene una solución, pero las x se van', en: 'Said it has one solution, but the x terms cancel out' },
  'una-como-ninguna': { es: 'Ha dicho que no tiene solución, y tiene una', en: 'Said it has no solution, but it has one' },
  'una-como-infinitas': { es: 'Ha dicho que tiene infinitas soluciones, y solo tiene una', en: 'Said it has infinitely many solutions, but it has only one' },
};
Object.assign(ERRORES_PROPIOS, Object.fromEntries(Object.entries(ERRORES_CUANTAS).map(([id, nombre]) => [id, { nombre }])));

/** La clase de la respuesta de un tipo de ítem: 'una' (también con x = 0), 'ninguna' o 'infinitas'. */
export const claseDe = tipo => (tipo === 'cero' ? 'una' : tipo);

/** El error de elegir `elegida` en un ítem de tipo `tipo` (null si está bien). */
export function errorCuantas(tipo, elegida) {
  if (elegida === claseDe(tipo)) return null;
  if (tipo === 'cero') return elegida === 'ninguna' ? 'cero-como-sin-solucion' : 'cero-como-infinitas';
  if (tipo === 'una') return elegida === 'ninguna' ? 'una-como-ninguna' : 'una-como-infinitas';
  if (elegida === 'una') return 'sin-x-como-una';
  return tipo === 'infinitas' ? 'infinitas-como-ninguna' : 'ninguna-como-infinitas';
}

/** El tipo de una ecuación: 'una', 'cero' (x = 0), 'ninguna' o 'infinitas'. */
export function tipoCuantas(ec) {
  const s = ec.resolver();
  if (s instanceof Fraccion) return s.num === 0 ? 'cero' : 'una';
  return s.tipo;
}

const LISTA_E_INTRO_CUANTAS = [...CASOS_LISTA_CUANTAS, ...EJEMPLOS_INTRO_CUANTAS];
const clavesLista = () => clavesDe(LISTA_E_INTRO_CUANTAS);
const nzC = (rng, m) => nz(rng, m);
const numC = rng => rng.entero(-NUM_MAX_CUANTAS, NUM_MAX_CUANTAS);

/** Un miembro: la x (a veces partida en dos términos) y el número (a veces partido en dos), en un orden al azar. */
function miembroCuantas(rng, coef, num) {
  const xs = [];
  if (rng.azar() < 0.25) {
    for (let i = 0; i < 20 && !xs.length; i++) {
      const p = nzC(rng, 9), q = coef - p;
      if (q !== 0 && Math.abs(q) <= 9 && p !== coef) xs.push(T(p, true), T(q, true));
    }
  }
  if (!xs.length) xs.push(T(coef, true));
  const ns = num === 0 ? [] : constantes(rng, num, rng.azar() < 0.5);
  const lista = [...xs];
  for (const n of ns) lista.splice(rng.entero(0, lista.length), 0, n);
  return lista;
}

/** Ítem: { tipo: 'una' | 'cero' | 'ninguna' | 'infinitas', izq, der }. */
export function generarCuantas(rng) {
  const r = rng.azar();
  const tipo = r < 1 / 6 ? 'infinitas' : r < 1 / 3 ? 'ninguna' : r < 2 / 3 ? 'cero' : 'una';
  for (let i = 0; i < 5000; i++) {
    const a = nzC(rng, COEF_MAX_CUANTAS);
    const c = tipo === 'infinitas' || tipo === 'ninguna' ? a : nzC(rng, COEF_MAX_CUANTAS);
    const b = numC(rng);
    const d = tipo === 'infinitas' || tipo === 'cero' ? b : numC(rng);
    if ((tipo === 'cero' || tipo === 'una') && a === c) continue;
    if ((tipo === 'ninguna' || tipo === 'una') && b === d) continue;
    if (tipo === 'una' && !solucionValida(fraccion(d - b, a - c).simplificar())) continue;
    const datos = { izq: miembroCuantas(rng, a, b), der: miembroCuantas(rng, c, d) };
    if (rng.azar() < 0.5) [datos.izq, datos.der] = [datos.der, datos.izq];
    const ec = ecDe(datos);
    if (tipoCuantas(ec) !== tipo) continue;
    // Dos miembros escritos igual (2x + 8 = 2x + 8) solo a veces: lo normal es que haya que reducir para verlo.
    if (terminosATexto(ec.terminosIzq) === terminosATexto(ec.terminosDer) && rng.azar() < 0.7) continue;
    if (esReservada(ec) || clavesLista().has(ec.clave())) continue;
    return { tipo, ...datos };
  }
  throw new Error(`No sale un ítem de «¿cuántas soluciones?» de tipo ${tipo}`);
}

export { fraccion };
export { TIPOS_SOL, tipoSol };
