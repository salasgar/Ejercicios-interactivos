// Práctica de 2.º «Léelo en inglés» del tema Álgebra y ecuaciones (`2e-leelo-alg`, ficha 69 del reparto P2E, destreza 2E-ALG-38):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-alg.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una expresión o ecuación y cuatro lecturas en inglés (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro tareas en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada: { texto, correcta, error }.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. En cada pregunta de lectura todas las opciones usan el mismo
// estilo (siempre «plus», «minus», «equals», «over», «squared», «cubed», «to the power of», «open brackets … close brackets») y
// describen una expresión distinta (se compara por la tupla de números, o por el valor reducido en las fracciones algebraicas).

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'otro-numero': { nombre: P('Ha leído otro número (un coeficiente o un término independiente)', 'Read a different number (a coefficient or a constant)') },
  'otro-exponente': { nombre: P('Ha leído otro exponente (squared, cubed…)', 'Read a different power (squared, cubed…)') },
  'signo-cambiado': { nombre: P('Ha leído plus donde había un menos (o al revés)', 'Read plus where there was a minus (or the other way round)') },
  'coef-y-numero': { nombre: P('Ha cambiado de sitio el número de la x y el otro número', 'Swapped the number with the x and the other number') },
  'coef-y-exponente': { nombre: P('Ha cambiado el coeficiente y el exponente', 'Swapped the coefficient and the power') },
  'miembros-cambiados': { nombre: P('Ha cambiado el miembro de la izquierda y el de la derecha', 'Swapped the left side and the right side') },
  'numerador-denominador': { nombre: P('Ha cambiado el numerador y el denominador', 'Swapped the numerator and the denominator') },
  'sin-parentesis': { nombre: P('Ha leído la expresión sin el paréntesis', 'Read the expression without the brackets') },
  'cuadrado-de-suma': { nombre: P('Ha confundido (x + b)² con x² + b²', 'Mixed up (x + b)² with x² + b²') },
  'consigna-confundida': { nombre: P('Ha entendido otra tarea distinta de la que pide la consigna', 'Understood a different task from the one the instruction asks for') },
  'palabra-que-no-encaja': { nombre: P('Ha elegido una palabra que no encaja en la frase', 'Chose a word that does not fit the sentence') },
};
export const nombreDe = id => ERRORES_LEELO[id]?.nombre ?? null;

// --- Reservados ---------------------------------------------------------------------------------

const CLAVES = {};
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return (rng, sesion = {}) => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng, sesion);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng, sesion);
  };
}
const reintentar = f => { for (;;) { const it = f(); if (it) return it; } };
const idiomaDe = sesion => (sesion.idioma === 'en' ? 'en' : 'es');
const entre = (rng, a, b) => a + Math.floor(rng.azar() * (b - a + 1));
const masMenos = (rng, v, deltas) => v + rng.elegir(deltas);
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const enRango = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const SG = s => (s > 0 ? '+' : MENOS);
/** Un entero con el signo menos de verdad («−2», no «-2»: tarea 78). */
const conMenos = n => String(n).replace('-', MENOS);
const W = s => (s > 0 ? 'plus' : 'minus');
const sign = rng => (rng.azar() < 0.5 ? 1 : -1);

// --- Cantidades en inglés ---------------------------------------------------------------------------

const UNIDADES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DECENAS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 0-99 en inglés, con guion («twenty-one»). */
export const palabras = n => {
  if (n < 20) return UNIDADES[n];
  return DECENAS[Math.floor(n / 10)] + (n % 10 ? `-${UNIDADES[n % 10]}` : '');
};
const SUP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' };
const potEn = n => (n === 2 ? 'squared' : n === 3 ? 'cubed' : `to the power of ${palabras(n)}`);
/** «x» si el coeficiente es 1; «3x» si no. Y su lectura. */
const cx = a => (a === 1 ? 'x' : `${a}x`);
const cxw = a => (a === 1 ? 'x' : `${palabras(a)} x`);

// --- Ej. 2: las formas que se leen -----------------------------------------------------------------------
// Una «forma» es { tipo, gen, nota, lee, valor, valido, candidatos }: una tupla de enteros, su notación, su lectura, su valor
// (para comparar) y las tuplas falsas con su error.

const FORMAS_DEF = {
  // a x^n
  monomio: {
    tipo: 'expresion',
    gen: rng => [entre(rng, 2, 9), entre(rng, 2, 5)],
    nota: ([a, n]) => `${a}x${SUP[n]}`,
    lee: ([a, n]) => `${palabras(a)} x ${potEn(n)}`,
    valido: ([a, n]) => enRango(a, 2, 9) && enRango(n, 2, 5),
    candidatos: ([a, n], rng) => [
      { t: [masMenos(rng, a, [-2, -1, 1, 2]), n], error: 'otro-numero' },
      { t: [masMenos(rng, a, [-3, 3, 4]), n], error: 'otro-numero' },
      { t: [a, masMenos(rng, n, [-2, -1, 1, 2])], error: 'otro-exponente' },
      { t: [n, a], error: 'coef-y-exponente' },
    ],
  },
  // a x ± b
  lineal: {
    tipo: 'expresion',
    gen: rng => [entre(rng, 2, 9), sign(rng), entre(rng, 1, 12)],
    nota: ([a, s, b]) => `${a}x ${SG(s)} ${b}`,
    lee: ([a, s, b]) => `${palabras(a)} x ${W(s)} ${palabras(b)}`,
    valido: ([a, s, b]) => enRango(a, 2, 9) && (s === 1 || s === -1) && enRango(b, 1, 12),
    candidatos: ([a, s, b], rng) => [
      { t: [masMenos(rng, a, [-2, -1, 1, 2]), s, b], error: 'otro-numero' },
      { t: [a, s, masMenos(rng, b, [-2, -1, 1, 2])], error: 'otro-numero' },
      { t: [a, -s, b], error: 'signo-cambiado' },
      { t: [b, s, a], error: 'coef-y-numero' },
    ],
  },
  // a x ± b = c
  ecuacion: {
    tipo: 'ecuacion',
    gen: rng => [entre(rng, 2, 9), sign(rng), entre(rng, 1, 15), entre(rng, 1, 40)],
    nota: ([a, s, b, c]) => `${a}x ${SG(s)} ${b} = ${c}`,
    lee: ([a, s, b, c]) => `${palabras(a)} x ${W(s)} ${palabras(b)} equals ${palabras(c)}`,
    valido: ([a, s, b, c]) => enRango(a, 2, 9) && (s === 1 || s === -1) && enRango(b, 1, 15) && enRango(c, 1, 40),
    candidatos: ([a, s, b, c], rng) => [
      { t: [masMenos(rng, a, [-2, -1, 1, 2]), s, b, c], error: 'otro-numero' },
      { t: [a, s, masMenos(rng, b, [-2, -1, 1, 2]), c], error: 'otro-numero' },
      { t: [a, s, b, masMenos(rng, c, [-3, -2, -1, 1, 2, 3])], error: 'otro-numero' },
      { t: [a, -s, b, c], error: 'signo-cambiado' },
      { t: [b, s, a, c], error: 'coef-y-numero' },
    ],
  },
  // a x = b x ± c
  'dos-miembros': {
    tipo: 'ecuacion',
    gen: rng => { const a = entre(rng, 1, 9), b = entre(rng, 1, 9); return a === b ? null : [a, b, sign(rng), entre(rng, 1, 12)]; },
    nota: ([a, b, s, c]) => `${cx(a)} = ${cx(b)} ${SG(s)} ${c}`,
    lee: ([a, b, s, c]) => `${cxw(a)} equals ${cxw(b)} ${W(s)} ${palabras(c)}`,
    valido: ([a, b, s, c]) => enRango(a, 1, 9) && enRango(b, 1, 9) && a !== b && (s === 1 || s === -1) && enRango(c, 1, 12),
    candidatos: ([a, b, s, c], rng) => [
      { t: [masMenos(rng, a, [-2, -1, 1, 2]), b, s, c], error: 'otro-numero' },
      { t: [a, masMenos(rng, b, [-2, -1, 1, 2]), s, c], error: 'otro-numero' },
      { t: [a, b, s, masMenos(rng, c, [-3, -2, -1, 1, 2, 3])], error: 'otro-numero' },
      { t: [a, b, -s, c], error: 'signo-cambiado' },
      { t: [b, a, s, c], error: 'miembros-cambiados' },
    ],
  },
  // [k, a, b]: k = 0: a x / b;  k = 1: b / x
  fraccion: {
    tipo: 'expresion',
    gen: rng => {
      const b = entre(rng, 2, 9);
      if (rng.azar() < 0.3) return [1, 1, b];
      const a = entre(rng, 1, 9);
      return gcd(a, b) === 1 ? [0, a, b] : null;
    },
    nota: ([k, a, b]) => (k === 1 ? `${b}/x` : `${cx(a)}/${b}`),
    lee: ([k, a, b]) => (k === 1 ? `${palabras(b)} over x` : `${cxw(a)} over ${palabras(b)}`),
    valor: ([k, a, b]) => (k === 1 ? `1|${b}` : `0|${a / gcd(a, b)}|${b / gcd(a, b)}`),
    valido: ([k, a, b]) => (k === 1 ? a === 1 && enRango(b, 2, 9) : enRango(a, 1, 9) && enRango(b, 2, 9) && gcd(a, b) === 1),
    candidatos: ([k, a, b], rng) => [
      k === 1 ? { t: [0, 1, b], error: 'numerador-denominador' } : a === 1 ? { t: [1, 1, b], error: 'numerador-denominador' } : { t: [0, b, a], error: 'numerador-denominador' },
      { t: [k, k === 1 ? 1 : masMenos(rng, a, [-2, -1, 1, 2]), b], error: 'otro-numero' },
      { t: [k, a, masMenos(rng, b, [-2, -1, 1, 2])], error: 'otro-numero' },
      { t: [k, a, masMenos(rng, b, [-3, 3])], error: 'otro-numero' },
    ],
  },
  // [k, a, s, b]: k = 0: a(x ± b);  k = 1: a x ± b
  parentesis: {
    tipo: 'expresion',
    gen: rng => [0, entre(rng, 2, 9), sign(rng), entre(rng, 1, 9)],
    nota: ([k, a, s, b]) => (k === 0 ? `${a}(x ${SG(s)} ${b})` : `${a}x ${SG(s)} ${b}`),
    lee: ([k, a, s, b]) => (k === 0 ? `${palabras(a)} open brackets x ${W(s)} ${palabras(b)} close brackets` : `${palabras(a)} x ${W(s)} ${palabras(b)}`),
    valido: ([k, a, s, b]) => (k === 0 || k === 1) && enRango(a, 2, 9) && (s === 1 || s === -1) && enRango(b, 1, 9),
    candidatos: ([k, a, s, b], rng) => [
      { t: [k, masMenos(rng, a, [-2, -1, 1, 2]), s, b], error: 'otro-numero' },
      { t: [k, a, s, masMenos(rng, b, [-2, -1, 1, 2])], error: 'otro-numero' },
      { t: [k, a, -s, b], error: 'signo-cambiado' },
      { t: [k, b, s, a], error: 'coef-y-numero' },
      { t: [1 - k, a, s, b], error: 'sin-parentesis' },
    ].filter((c, i, todos) => {
      // una falsa no puede valer lo mismo que la que se lee sin paréntesis (3(x + 1) y 3x + 3 son iguales aunque se lean distinto)
      const val = ([kk, aa, ss, bb]) => (kk === 0 ? [aa, ss * aa * bb] : [aa, ss * bb]).join();
      const sp = todos[todos.length - 1].t;
      return i === todos.length - 1 || (val(c.t) !== val(sp) && val(c.t) !== val([k, a, s, b]));
    }),
  },
  // [k, s, b, n]: k = 0: (x ± b)^n;  k = 1: x² ± b²
  cuadrado: {
    tipo: 'expresion',
    gen: rng => [rng.azar() < 0.7 ? 0 : 1, sign(rng), entre(rng, 1, 9), 2],
    nota: ([k, s, b, n]) => (k === 0 ? `(x ${SG(s)} ${b})${SUP[n]}` : `x² ${SG(s)} ${b * b}`),
    lee: ([k, s, b, n]) => (k === 0 ? `open brackets x ${W(s)} ${palabras(b)} close brackets ${potEn(n)}` : `x squared ${W(s)} ${palabras(b * b)}`),
    valido: ([k, s, b, n]) => (k === 0 ? enRango(n, 2, 3) : k === 1 && n === 2) && (s === 1 || s === -1) && enRango(b, 1, 9),
    candidatos: ([k, s, b], rng) => [
      { t: [k, s, masMenos(rng, b, [-2, -1, 1, 2]), 2], error: 'otro-numero' },
      { t: [k, -s, b, 2], error: 'signo-cambiado' },
      { t: [1 - k, s, b, 2], error: 'cuadrado-de-suma' },
      { t: [0, s, b, 3], error: 'otro-exponente' },
      { t: [k, s, masMenos(rng, b, [-3, 3]), 2], error: 'otro-numero' },
    ],
  },
  // a x² ± b x ± c = 0
  cuadratica: {
    tipo: 'ecuacion',
    gen: rng => [entre(rng, 1, 5), sign(rng), entre(rng, 1, 9), sign(rng), entre(rng, 1, 9)],
    nota: ([a, s1, b, s2, c]) => `${a === 1 ? '' : a}x² ${SG(s1)} ${cx(b)} ${SG(s2)} ${c} = 0`,
    lee: ([a, s1, b, s2, c]) => `${cxw(a)} squared ${W(s1)} ${cxw(b)} ${W(s2)} ${palabras(c)} equals zero`,
    valido: ([a, s1, b, s2, c]) => enRango(a, 1, 5) && (s1 === 1 || s1 === -1) && enRango(b, 1, 9) && (s2 === 1 || s2 === -1) && enRango(c, 1, 9),
    candidatos: ([a, s1, b, s2, c], rng) => [
      { t: [masMenos(rng, a, [-2, -1, 1, 2]), s1, b, s2, c], error: 'otro-numero' },
      { t: [a, s1, masMenos(rng, b, [-2, -1, 1, 2]), s2, c], error: 'otro-numero' },
      { t: [a, s1, b, s2, masMenos(rng, c, [-2, -1, 1, 2])], error: 'otro-numero' },
      { t: [a, -s1, b, s2, c], error: 'signo-cambiado' },
      { t: [a, s1, b, -s2, c], error: 'signo-cambiado' },
      { t: [b, s1, a, s2, c], error: 'coef-y-numero' },
    ],
  },
};
export const FORMAS = Object.fromEntries(Object.entries(FORMAS_DEF).map(([k, f]) => [k, { valor: t => t.join('|'), ...f }]));
export const TIPOS_FORMA = Object.keys(FORMAS);
const claveTupla = t => t.join(',');

/** Tres tuplas falsas de valor distinto entre sí y de la buena; con errores distintos si se puede. */
function falsas(rng, forma, t) {
  const F = FORMAS[forma];
  const vistos = new Set([F.valor(t)]);
  const cand = rng.barajar(F.candidatos(t, rng)).filter(c => {
    if (!F.valido(c.t)) return false;
    const v = F.valor(c.t);
    if (vistos.has(v)) return false;
    vistos.add(v);
    return true;
  });
  const elegidas = [], usados = new Set();
  for (const c of cand) if (elegidas.length < 3 && !usados.has(c.error)) { usados.add(c.error); elegidas.push(c); }
  for (const c of cand) if (elegidas.length < 3 && !elegidas.includes(c)) elegidas.push(c);
  return elegidas.length === 3 ? elegidas : null;
}

function generar2Bruto(rng, sesion) {
  const forma = rng.elegir(TIPOS_FORMA);
  const sentido = rng.elegir(['lee', 'escribe']);
  const F = FORMAS[forma];
  const t = F.gen(rng);
  if (!t || !F.valido(t)) return null;
  const malas = falsas(rng, forma, t);
  if (!malas) return null;
  const opcion = (tp, error) => ({ texto: sentido === 'lee' ? F.lee(tp) : F.nota(tp), tupla: tp, error });
  const opciones = rng.barajar([opcion(t, null), ...malas.map(m => opcion(m.t, m.error))]).map(o => ({ ...o, correcta: o.error === null }));
  return {
    plantilla: `${forma}-${sentido}`, forma, sentido, tupla: t,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${F.tipo}`,
    notacion: sentido === 'lee' ? `<p class="ecuacion">${F.nota(t)}</p>` : `<p class="texto-en" lang="en">${F.lee(t)}</p>`,
    opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[2] = it => `2|${it.plantilla}|${claveTupla(it.tupla)}`;
export const generar2 = sinReservados(2, (rng, sesion) => reintentar(() => generar2Bruto(rng, sesion)));
export const clave2 = CLAVES[2];

// --- Ej. 1: la palabra -------------------------------------------------------------------------------------------------------
// Cada término lleva `fam`: dos términos solo entran juntos en un ítem si sus familias son disjuntas (si no, serían casi
// sinónimos, o uno describiría al otro).

const T = (en, es, fam) => ({ id: en, en, es, fam: [].concat(fam) });
export const VOCABULARIO = [
  T('term', 'el término (cada parte de una expresión que se suma o se resta, como 3x en 3x + 5)', 'term'),
  T('coefficient', 'el coeficiente (el número que multiplica a la letra, con su signo: en 5x es 5)', 'term'),
  T('constant term', 'el término independiente (el término que no lleva letra, como 5 en 3x + 5)', 'term'),
  T('like terms', 'los términos semejantes (los que llevan la misma letra con el mismo exponente, como 3x y 5x)', 'term'),
  T('monomial', 'el monomio (una expresión con un solo término, como 7x²)', ['term', 'poly']),
  T('polynomial', 'el polinomio (una suma de monomios, como 3x² + 5x − 7)', ['term', 'poly', 'expr']),
  T('expression', 'la expresión algebraica (números y letras unidos con operaciones, sin signo igual)', ['expr', 'eq']),
  T('degree', 'el grado (el mayor exponente de la letra, como 3 en 5x³ + 2x)', ['grado', 'term']),
  T('power', 'la potencia (un número o una letra multiplicados por sí mismos varias veces)', ['pot', 'grado']),
  T('unknown', 'la incógnita (la letra de una ecuación cuyo valor queremos hallar)', 'var'),
  T('variable', 'la variable (una letra que puede tomar distintos valores)', 'var'),
  T('equation', 'la ecuación (una igualdad con una incógnita que solo se cumple para algunos valores)', ['eq', 'expr', 'id']),
  T('identity', 'la identidad (una igualdad que se cumple para cualquier valor de la letra)', ['eq', 'id']),
  T('linear equation', 'la ecuación de primer grado (el mayor exponente de la incógnita es 1)', ['eq', 'grado', 'id']),
  T('quadratic equation', 'la ecuación de segundo grado (el mayor exponente de la incógnita es 2)', ['eq', 'grado', 'id']),
  T('linear', 'de primer grado (el mayor exponente de la letra es 1)', ['grado', 'eq']),
  T('quadratic', 'de segundo grado (el mayor exponente de la letra es 2)', ['grado', 'eq']),
  T('solve', 'resolver (hallar el valor de la incógnita que cumple una ecuación)', ['sol', 'eq', 'oper']),
  T('solution', 'la solución (un valor de la incógnita que hace cierta la ecuación)', ['sol', 'eq', 'oper']),
  T('both sides', 'los dos miembros (la parte de la izquierda y la de la derecha del signo igual)', ['side', 'eq']),
  T('expand', 'desarrollar (quitar los paréntesis multiplicando, como 2(x + 3) = 2x + 6)', ['oper', 'brk', 'fact']),
  T('factorise', 'factorizar (escribir una expresión como un producto, como 2x + 6 = 2(x + 3))', ['oper', 'fact', 'brk']),
  T('common factor', 'el factor común (lo que multiplica a todos los términos, como 3 en 3x + 6)', ['fact', 'term']),
  T('simplify', 'simplificar (escribir una expresión más corta juntando los términos semejantes)', ['oper', 'term']),
  T('substitute', 'sustituir (cambiar la letra por un número)', ['oper', 'var']),
  T('brackets', 'los paréntesis (agrupan una parte de la expresión: se hace primero lo de dentro)', 'brk'),
  T('square root', 'la raíz cuadrada (el número que multiplicado por sí mismo da otro, como 3 para 9)', 'pot'),
  T('sequence', 'la sucesión (una lista de números ordenados con una regla)', 'seq'),
  T('nth term', 'el término general (una expresión con n que da cualquier término de una sucesión)', ['seq', 'term']),
  T('difference of two squares', 'la diferencia de cuadrados (una identidad: (a + b)(a − b) = a² − b²)', ['ident', 'pot', 'fact']),
  T('square of a sum', 'el cuadrado de una suma (una identidad: (a + b)² = a² + 2ab + b²)', ['ident', 'pot', 'brk']),
];
const POR_ID = new Map(VOCABULARIO.map(t => [t.id, t]));
export const terminoDe = id => POR_ID.get(id);
const disjuntas = (a, b) => !a.fam.some(f => b.fam.includes(f));

function generar1Bruto(rng, sesion) {
  const sentido = rng.elegir(['en_es', 'es_en']);
  const bueno = rng.elegir(VOCABULARIO);
  const malos = [];
  for (const t of rng.barajar(VOCABULARIO)) {
    if (malos.length === 3) break;
    if (!disjuntas(bueno, t) || malos.some(m => !disjuntas(m, t))) continue;
    malos.push(t);
  }
  if (malos.length < 3) return null;
  const opcion = (t, ok) => ({ texto: sentido === 'en_es' ? t.es : t.en, id: t.id, correcta: ok, error: ok ? null : 'vocabulario-confundido' });
  const opciones = rng.barajar([opcion(bueno, true), ...malos.map(t => opcion(t, false))]);
  return {
    plantilla: `palabra-${sentido}`, sentido, termino: bueno.id,
    instruccion: `palabra_${sentido}`,
    notacion: sentido === 'en_es' ? `<p class="texto-en" lang="en">${bueno.en}</p>` : `<p>${bueno.es}</p>`,
    opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[1] = it => `1|${it.plantilla}|${it.termino}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar1 = sinReservados(1, (rng, sesion) => reintentar(() => generar1Bruto(rng, sesion)));
export const clave1 = CLAVES[1];

// --- Ej. 3: la consigna -------------------------------------------------------------------------------------------------------
// Cada consigna es { id, tipos, en, es }; `tipos` dice con qué clase de datos tiene sentido. Una consigna y las falsas comparten
// los datos (las cuatro opciones son tareas distintas sobre la misma expresión o ecuación).
//   X expresión con términos semejantes (4x + 3 − 2x + 6)   M polinomio de grado 3 (2x³ − 5x² + 4x − 7)   P producto (x + 3)(x + 3)
//   S suma con factor común (6x² + 9x)   L ecuación lineal (3x + 5 = 20)   Q ecuación de segundo grado (x² − 5x + 6 = 0)   N sucesión

export const CONSIGNAS = [
  { id: 'simplifica', tipos: ['X'], en: d => `Simplify ${d.obj}.`, es: d => `Simplifica ${d.obj}.` },
  { id: 'semejantes', tipos: ['X'], en: d => `Write down the like terms in ${d.obj}.`, es: d => `Escribe los términos semejantes de ${d.obj}.` },
  { id: 'sustituye', tipos: ['X', 'M', 'P', 'S'], en: d => `Substitute x = ${conMenos(d.v)} into ${d.obj}.`, es: d => `Sustituye x = ${conMenos(d.v)} en ${d.obj}.` },
  { id: 'grado', tipos: ['X', 'M', 'P', 'S'], en: d => `Find the degree of ${d.obj}.`, es: d => `Halla el grado de ${d.obj}.` },
  { id: 'independiente', tipos: ['M'], en: d => `Write down the constant term of ${d.obj}.`, es: d => `Escribe el término independiente de ${d.obj}.` },
  { id: 'coeficiente', tipos: ['M'], en: d => `Write down the coefficient of x² in ${d.obj}.`, es: d => `Escribe el coeficiente de x² en ${d.obj}.` },
  { id: 'desarrolla', tipos: ['P'], en: d => `Expand ${d.obj}.`, es: d => `Desarrolla ${d.obj}.` },
  { id: 'potencia', tipos: ['P'], en: d => `Write ${d.obj} as a power.`, es: d => `Escribe ${d.obj} como una potencia.` },
  { id: 'factoriza', tipos: ['S'], en: d => `Factorise ${d.obj}.`, es: d => `Factoriza ${d.obj}.` },
  { id: 'factor-comun', tipos: ['S'], en: d => `Write down a common factor of ${d.obj}.`, es: d => `Escribe un factor común de ${d.obj}.` },
  { id: 'resuelve', tipos: ['L', 'Q'], en: d => `Solve ${d.obj}.`, es: d => `Resuelve ${d.obj}.` },
  { id: 'comprueba', tipos: ['L', 'Q'], en: d => `Check whether x = ${conMenos(d.v)} is a solution of ${d.obj}.`, es: d => `Comprueba si x = ${conMenos(d.v)} es solución de ${d.obj}.` },
  { id: 'miembros', tipos: ['L', 'Q'], en: d => `Write down both sides of ${d.obj}.`, es: d => `Escribe los dos miembros de ${d.obj}.` },
  { id: 'clasifica', tipos: ['L', 'Q'], en: d => `Say whether ${d.obj} is linear or quadratic.`, es: d => `Indica si ${d.obj} es de primer o de segundo grado.` },
  { id: 'coeficientes', tipos: ['Q'], en: d => `Write down the coefficients of ${d.obj}.`, es: d => `Escribe los coeficientes de ${d.obj}.` },
  { id: 'siguiente', tipos: ['N'], en: d => `Write down the next term of the sequence: ${d.obj}`, es: d => `Escribe el siguiente término de la sucesión: ${d.obj}` },
  { id: 'general', tipos: ['N'], en: d => `Find the nth term of the sequence: ${d.obj}`, es: d => `Halla el término general de la sucesión: ${d.obj}` },
  { id: 'diferencia', tipos: ['N'], en: d => `Find the common difference of the sequence: ${d.obj}`, es: d => `Halla la diferencia común de la sucesión: ${d.obj}` },
  { id: 'decimo', tipos: ['N'], en: d => `Find the 10th term of the sequence: ${d.obj}`, es: d => `Halla el término 10 de la sucesión: ${d.obj}` },
];
export const TIPOS_DATOS = ['X', 'M', 'P', 'S', 'L', 'Q', 'N'];
const cq = (s, v) => `${SG(s)} ${v}`;

/** Datos de un ítem de la consigna; null si no salen bien (se reintenta). */
function datosConsigna(rng, tipo) {
  if (tipo === 'X') {
    const a = entre(rng, 2, 9), c = entre(rng, 2, 9), s1 = sign(rng), s2 = sign(rng), b = entre(rng, 1, 9), d = entre(rng, 1, 9);
    if (a + s1 * c === 0 || b + s2 * d === 0) return null;
    return { tipo, obj: `${a}x + ${b} ${SG(s1)} ${c}x ${SG(s2)} ${d}`, v: entre(rng, 2, 5) };
  }
  if (tipo === 'M') {
    const a = entre(rng, 2, 9), b = entre(rng, 2, 9), c = entre(rng, 2, 9), d = entre(rng, 2, 9);
    return { tipo, obj: `${a}x³ ${cq(sign(rng), `${b}x²`)} ${cq(sign(rng), `${c}x`)} ${cq(sign(rng), d)}`, v: entre(rng, 1, 3) };
  }
  if (tipo === 'P') {
    const b = entre(rng, 1, 9), s = sign(rng);
    return { tipo, obj: `(x ${SG(s)} ${b})(x ${SG(s)} ${b})`, v: entre(rng, 1, 5) };
  }
  if (tipo === 'S') {
    const k = entre(rng, 2, 6), p = entre(rng, 1, 5), q = entre(rng, 1, 5);
    if (p === q || gcd(p, q) !== 1) return null;
    return { tipo, obj: `${k * p}x² + ${k * q}x`, v: entre(rng, 1, 5) };
  }
  if (tipo === 'L') {
    const a = entre(rng, 2, 9), b = entre(rng, 1, 15), s = sign(rng), xs = entre(rng, 1, 9), c = a * xs + s * b;
    if (c < 1 || c > 99) return null;
    return { tipo, obj: `${a}x ${SG(s)} ${b} = ${c}`, v: Math.max(1, xs + rng.elegir([-1, 0, 0, 1, 2])) };
  }
  if (tipo === 'Q') {
    const r1 = entre(rng, 1, 6) * sign(rng), r2 = entre(rng, 1, 6) * sign(rng), b = -(r1 + r2), c = r1 * r2;
    if (b === 0 || r1 === r2) return null;
    const bx = `${Math.abs(b) === 1 ? '' : Math.abs(b)}x`;
    return { tipo, obj: `x² ${SG(b)} ${bx} ${SG(c)} ${Math.abs(c)} = 0`, v: rng.elegir([r1, r2, r1 + 1, r2 - 1]) };
  }
  const a1 = entre(rng, 1, 20), d = entre(rng, 2, 9);
  return { tipo, obj: `${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, …`, v: 0 };
}

function generar3Bruto(rng, sesion) {
  const tipo = rng.elegir(TIPOS_DATOS);
  const d = datosConsigna(rng, tipo);
  if (!d) return null;
  const posibles = CONSIGNAS.filter(c => c.tipos.includes(tipo));
  const buena = rng.elegir(posibles);
  const malas = rng.barajar(posibles.filter(c => c !== buena)).slice(0, 3);
  if (malas.length < 3) return null;
  const opcion = (c, ok) => ({ texto: c.es(d), id: c.id, correcta: ok, error: ok ? null : 'consigna-confundida' });
  const opciones = rng.barajar([opcion(buena, true), ...malas.map(c => opcion(c, false))]);
  return {
    plantilla: `consigna-${buena.id}`, consigna: buena.id, d, instruccion: 'consigna',
    notacion: `<p class="texto-en" lang="en">${buena.en(d)}</p>`, opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[3] = it => `3|${it.consigna}|${JSON.stringify(it.d)}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar3 = sinReservados(3, (rng, sesion) => reintentar(() => generar3Bruto(rng, sesion)));
export const clave3 = CLAVES[3];

// --- Ej. 4: completa -----------------------------------------------------------------------------------------------------------
// Cada frase lleva su palabra buena y tres que no encajan. Las malas se han comprobado una a una (regla de oro): con cada una la
// frase es falsa o no tiene sentido (y cuando los datos podrían hacerla cierta —«coefficient» con 3x³—, el generador los evita).
// Ninguna frase lleva «a/an» pegado al hueco (el test lo comprueba).

const PALABRAS = {
  term: 'el término', terms: 'los términos', coefficient: 'el coeficiente', degree: 'el grado', like: 'semejantes', expand: 'desarrollar',
  factorise: 'factorizar', 'common factor': 'un factor común', solve: 'resolver', 'both sides': 'los dos miembros', linear: 'de primer grado',
  quadratic: 'de segundo grado', constant: 'independiente', simplify: 'simplificar', substitute: 'sustituir', solution: 'la solución',
  solutions: 'las soluciones', 'nth term': 'el término general',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const potTxt = (a, n) => `${a}x${SUP[n]}`;
const aDistintoN = rng => { for (;;) { const n = entre(rng, 2, 4), a = entre(rng, 2, 9); if (a !== n) return { a, n }; } };
const coprimos = rng => { for (;;) { const p = entre(rng, 1, 5), q = entre(rng, 1, 5); if (p !== q && gcd(p, q) === 1) return { p, q }; } };

const FRASES = [
  { id: 'coeficiente-dato', datos: aDistintoN, en: d => `In the term ${potTxt(d.a, d.n)}, the ___ is ${d.a}.`, ok: 'coefficient', no: ['degree', 'equation', 'solution'] },
  { id: 'grado-dato', datos: aDistintoN, en: d => `In the term ${potTxt(d.a, d.n)}, the ___ is ${d.n}.`, ok: 'degree', no: ['coefficient', 'equation', 'solution'] },
  { id: 'semejantes', datos: rng => { for (;;) { const a = entre(rng, 2, 9), b = entre(rng, 2, 9); if (a !== b) return { a, b }; } },
    en: d => `Terms with the same letter and the same power, like ${d.a}x and ${d.b}x, are called ___ terms.`, ok: 'like', no: ['constant', 'quadratic', 'negative'] },
  { id: 'grado-polinomio', datos: rng => { for (;;) { const n = entre(rng, 2, 4), a = entre(rng, 2, 9), b = entre(rng, 2, 9), c = entre(rng, 2, 9); if (![a, b, c].includes(n)) return { n, a, b, c, s: sign(rng) }; } },
    en: d => `The ___ of ${potTxt(d.a, d.n)} + ${d.b}x ${SG(d.s)} ${d.c} is ${d.n}, because the largest power of x is ${d.n}.`, ok: 'degree', no: ['coefficient', 'solution', 'equation'] },
  { id: 'desarrollar', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9) }), en: d => `If we ___ ${d.a}(x + ${d.b}), we get ${d.a}x + ${d.a * d.b}.`, ok: 'expand', no: ['factorise', 'solve', 'substitute'] },
  { id: 'factorizar', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9) }), en: d => `If we ___ ${d.a}x + ${d.a * d.b}, we get ${d.a}(x + ${d.b}).`, ok: 'factorise', no: ['expand', 'solve', 'substitute'] },
  { id: 'resolver', en: () => 'To ___ an equation, we find the value of x that makes it true.', ok: 'solve', no: ['expand', 'factorise', 'substitute'] },
  { id: 'ambos', datos: rng => { const b = entre(rng, 1, 9); return { b, c: b + entre(rng, 1, 15) }; },
    en: d => `To solve x + ${d.b} = ${d.c}, we subtract ${d.b} from ___.`, ok: 'both sides', no: ['the left side only', 'the right side only', 'the coefficient'] },
  { id: 'lineal', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 1, 15), c: entre(rng, 20, 60) }),
    en: d => `Equations like ${d.a}x + ${d.b} = ${d.c} are called ___ equations, because the highest power of x is 1.`, ok: 'linear', no: ['quadratic', 'constant', 'cubic'] },
  { id: 'cuadratica', datos: rng => { const r1 = entre(rng, 1, 6), r2 = entre(rng, 1, 6); return { r1, r2 }; },
    en: d => `Equations like x² − ${d.r1 + d.r2}x + ${d.r1 * d.r2} = 0 are called ___ equations, because the highest power of x is 2.`, ok: 'quadratic', no: ['linear', 'constant', 'cubic'] },
  { id: 'soluciones', datos: rng => { for (;;) { const r1 = entre(rng, 1, 6), r2 = entre(rng, 1, 6); if (r1 < r2) return { r1, r2 }; } },
    en: d => `The ___ of x² − ${d.r1 + d.r2}x + ${d.r1 * d.r2} = 0 are x = ${d.r1} and x = ${d.r2}.`, ok: 'solutions', no: ['coefficients', 'terms', 'brackets'] },
  { id: 'solucion-dato', datos: rng => { const a = entre(rng, 2, 9), b = entre(rng, 1, 15), xs = entre(rng, 1, 9); return { a, b, xs, c: a * xs + b }; },
    en: d => `In the equation ${d.a}x + ${d.b} = ${d.c}, the value x = ${d.xs} is the ___.`, ok: 'solution', no: ['coefficient', 'degree', 'equation'] },
  { id: 'sustituir', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 1, 9), v: entre(rng, 2, 6) }),
    en: d => `If we replace x by ${d.v} in ${d.a}x + ${d.b}, we ___ ${d.v} into the expression.`, ok: 'substitute', no: ['expand', 'factorise', 'solve'] },
  { id: 'independiente', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9), c: entre(rng, 2, 9), s1: sign(rng), s2: sign(rng) }),
    en: d => `The ___ term of ${d.a}x² ${SG(d.s1)} ${d.b}x ${SG(d.s2)} ${d.c} is ${d.s2 > 0 ? '' : MENOS}${d.c}: it is the term without a letter.`, ok: 'constant', no: ['quadratic', 'linear', 'like'] },
  { id: 'cuadratico', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9), c: entre(rng, 2, 9), s1: sign(rng), s2: sign(rng) }),
    en: d => `In ${d.a}x² ${SG(d.s1)} ${d.b}x ${SG(d.s2)} ${d.c}, the ___ term is ${d.a}x².`, ok: 'quadratic', no: ['constant', 'linear', 'like'] },
  { id: 'reunir', datos: rng => { for (;;) { const a = entre(rng, 2, 9), b = entre(rng, 2, 9); if (a !== b) return { a, b }; } },
    en: d => `When we simplify ${d.a}x + ${d.b}x, we collect the ___ terms and get ${d.a + d.b}x.`, ok: 'like', no: ['constant', 'quadratic', 'negative'] },
  { id: 'simplificar', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9) }),
    en: d => `To ___ ${d.a}x + ${d.b}x, we add the coefficients: ${d.a} + ${d.b} = ${d.a + d.b}, so we get ${d.a + d.b}x.`, ok: 'simplify', no: ['expand', 'solve', 'substitute'] },
  { id: 'terminos', datos: rng => ({ a: entre(rng, 2, 9), b: entre(rng, 2, 9), c: entre(rng, 2, 9), s1: sign(rng), s2: sign(rng) }),
    en: d => `In ${d.a}x² ${SG(d.s1)} ${d.b}x ${SG(d.s2)} ${d.c} there are three ___ separated by the signs + and −.`, ok: 'terms', no: ['solutions', 'equations', 'brackets'] },
  { id: 'termino-general', datos: rng => { const a1 = entre(rng, 1, 20), d = entre(rng, 2, 9); return { a1, d, k: a1 - d }; },
    en: d => `The ___ of the sequence ${d.a1}, ${d.a1 + d.d}, ${d.a1 + 2 * d.d}, ${d.a1 + 3 * d.d}, … is ${d.d}n${d.k === 0 ? '' : ` ${SG(d.k)} ${Math.abs(d.k)}`}.`, ok: 'nth term', no: ['degree', 'equation', 'solution'] },
  { id: 'factor-comun', datos: rng => { const { p, q } = coprimos(rng); return { k: entre(rng, 2, 6), p, q }; },
    en: d => `The number ${d.k} is a ___ of ${d.k * d.p}x and ${d.k * d.q}, because it divides both.`, ok: 'common factor', no: ['solution', 'degree', 'power'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const f = rng.elegir(FRASES);
  const d = f.datos ? f.datos(rng) : {};
  const opciones = rng.barajar([
    { texto: f.ok, correcta: true, error: null },
    ...f.no.map(p => ({ texto: p, correcta: false, error: 'palabra-que-no-encaja' })),
  ]);
  const textoFrase = f.en(d);
  return {
    plantilla: `completa-${f.id}`, frase: f.id, d, instruccion: 'completa',
    notacion: `<p class="texto-en" lang="en">${textoFrase}</p>`, textoFrase, opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[4] = it => `4|${it.frase}|${it.textoFrase}`;
export const generar4 = sinReservados(4, (rng, sesion) => reintentar(() => generar4Bruto(rng, sesion)));
export const clave4 = CLAVES[4];

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const correctaDe = it => it.opciones.findIndex(o => o.correcta);
export const errorDe = (it, i) => it.opciones[i].error;
