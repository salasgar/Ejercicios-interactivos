// Práctica de 2.º «Léelo en inglés» del tema Funciones (`2e-leelo-fun`, ficha 71 del reparto P2E, destreza 2E-FUN-24):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-fun.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una función, una recta, un punto o una parábola y cuatro lecturas en inglés (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada:
// { texto, correcta, error }. Los textos de las instrucciones y los por qué están en `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Todas las opciones de una pregunta de lectura usan
// el mismo estilo («minus», «equals», «squared») y describen una notación distinta (se comparan por sus números).

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'operador-cambiado': { nombre: P('Ha leído «plus» por «minus» (o al revés)', 'Read “plus” as “minus” (or the other way round)') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'signo-cambiado': { nombre: P('Ha puesto o quitado un «minus»', 'Added or dropped a “minus”') },
  'valores-cambiados': { nombre: P('Ha cambiado de sitio dos números (la pendiente y la ordenada, o la x y la y)', 'Swapped two numbers (the slope and the intercept, or x and y)') },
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

// --- Cantidades en inglés ---------------------------------------------------------------------------

const UNIDADES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DECENAS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 0-99 en inglés, con guion («twenty-one»). */
export const palabras = n => {
  if (n < 20) return UNIDADES[n];
  return DECENAS[Math.floor(n / 10)] + (n % 10 ? `-${UNIDADES[n % 10]}` : '');
};
export const num = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
const numEn = n => `${n < 0 ? 'minus ' : ''}${palabras(Math.abs(n))}`;
const coefTxt = (k, l) => (k === 1 ? l : k === -1 ? `${MENOS}${l}` : `${num(k)}${l}`);
const terminoEn = (k, l) => `${Math.abs(k) === 1 ? '' : `${palabras(Math.abs(k))} `}${l}`;
const sg = n => (n < 0 ? MENOS : '+');
const cf = (n, l) => `${Math.abs(n) === 1 ? '' : Math.abs(n)}${l}`;

/** Parejas que se confunden al oír: thirteen/thirty… (13 ↔ 30, 14 ↔ 40…). */
const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const cifrasDe = n => (n >= 10 && n % 11 !== 0 && n % 10 !== 0 ? Number(String(n).split('').reverse().join('')) : null);

// --- Ej. 2: las cuatro formas que se leen -----------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, cotas, candidatos }: una tupla de enteros, su notación, su lectura y las tuplas falsas con su error.

const nz = (rng, max) => rng.elegir([...Array(max).keys()].flatMap(i => [i + 1, -(i + 1)]));
const d4 = rng => rng.elegir([-2, -1, 1, 2]);
const d6 = rng => rng.elegir([-3, -2, -1, 1, 2, 3]);
const dentro = cotas => t => t.every((v, i) => v !== 0 && Math.abs(v) <= cotas[i]);

/** Candidatos de una función o una recta [k, n]: k·x + n. */
function candidatosLineal([k, n], rng) {
  const lista = [
    { t: [k, -n], error: 'operador-cambiado' },
    { t: [-k, n], error: 'signo-cambiado' },
    { t: [k + d4(rng), n], error: 'otro-numero' },
    { t: [k, n + d6(rng)], error: 'otro-numero' },
    { t: [n, k], error: 'valores-cambiados' },
  ];
  if (teenDe(Math.abs(n))) lista.push({ t: [k, Math.sign(n) * teenDe(Math.abs(n))], error: 'teen-ty' });
  if (cifrasDe(Math.abs(n))) lista.push({ t: [k, Math.sign(n) * cifrasDe(Math.abs(n))], error: 'cifras-cambiadas' });
  return lista;
}

export const COTAS = { funcion: [9, 45], recta: [9, 20], punto: [10, 10], parabola: [4, 8, 15] };

export const FORMAS = {
  funcion: {
    gen: rng => [nz(rng, 9), nz(rng, 45)],
    nota: ([k, n]) => `f(x) = ${coefTxt(k, 'x')} ${sg(n)} ${Math.abs(n)}`,
    lee: ([k, n]) => `f of x equals ${k < 0 ? 'minus ' : ''}${terminoEn(k, 'x')} ${n < 0 ? 'minus' : 'plus'} ${palabras(Math.abs(n))}`,
    candidatos: candidatosLineal,
  },
  recta: {
    gen: rng => [nz(rng, 9), nz(rng, 20)],
    nota: ([k, n]) => `y = ${coefTxt(k, 'x')} ${sg(n)} ${Math.abs(n)}`,
    lee: ([k, n]) => `y equals ${k < 0 ? 'minus ' : ''}${terminoEn(k, 'x')} ${n < 0 ? 'minus' : 'plus'} ${palabras(Math.abs(n))}`,
    candidatos: candidatosLineal,
  },
  punto: {
    gen: rng => { const x = nz(rng, 10), y = nz(rng, 10); return x === y ? null : [x, y]; },
    nota: ([x, y]) => `(${num(x)}, ${num(y)})`,
    lee: ([x, y]) => `the point with coordinates ${numEn(x)}, ${numEn(y)}`,
    candidatos: ([x, y], rng) => [
      { t: [y, x], error: 'valores-cambiados' },
      { t: [-x, y], error: 'signo-cambiado' },
      { t: [x, -y], error: 'signo-cambiado' },
      { t: [x + d4(rng), y], error: 'otro-numero' },
      { t: [x, y + d4(rng)], error: 'otro-numero' },
    ],
  },
  parabola: {
    gen: rng => [rng.elegir([1, 1, 1, 2, 3, 4]), nz(rng, 8), nz(rng, 15)],
    nota: ([a, b, c]) => `y = ${cf(a, 'x²')} ${sg(b)} ${cf(b, 'x')} ${sg(c)} ${Math.abs(c)}`,
    lee: ([a, b, c]) => `y equals ${a === 1 ? '' : `${palabras(a)} `}x squared ${b < 0 ? 'minus' : 'plus'} ${Math.abs(b) === 1 ? '' : `${palabras(Math.abs(b))} `}x ${c < 0 ? 'minus' : 'plus'} ${palabras(Math.abs(c))}`,
    candidatos: ([a, b, c], rng) => [
      { t: [a, -b, c], error: 'operador-cambiado' },
      { t: [a, b, -c], error: 'signo-cambiado' },
      { t: [a + d4(rng), b, c], error: 'otro-numero' },
      { t: [a, b + d4(rng), c], error: 'otro-numero' },
      { t: [a, b, c + d6(rng)], error: 'otro-numero' },
      { t: [a, c, b], error: 'valores-cambiados' },
    ],
  },
};
export const TIPOS_FORMA = Object.keys(FORMAS);
const claveTupla = t => t.join(',');

/** Tres tuplas falsas, distintas entre sí y de la buena; con errores distintos si se puede. */
function falsas(rng, forma, t) {
  const vistos = new Set([claveTupla(t)]);
  const elegidas = [];
  const usados = new Set();
  const buenas = t => dentro(COTAS[forma])(t) && (forma !== 'parabola' || t[0] > 0);
  const cand = rng.barajar(FORMAS[forma].candidatos(t, rng).filter(c => buenas(c.t))).filter(c => { const k = claveTupla(c.t); if (vistos.has(k)) return false; vistos.add(k); return true; });
  for (const c of cand) if (elegidas.length < 3 && !usados.has(c.error)) { usados.add(c.error); elegidas.push(c); }
  for (const c of cand) if (elegidas.length < 3 && !elegidas.includes(c)) elegidas.push(c);
  return elegidas.length === 3 ? elegidas : null;
}

function generar2Bruto(rng, sesion) {
  const forma = rng.elegir(TIPOS_FORMA);
  const sentido = rng.elegir(['lee', 'escribe']);
  const t = FORMAS[forma].gen(rng);
  if (!t) return null;
  const malas = falsas(rng, forma, t);
  if (!malas) return null;
  const F = FORMAS[forma];
  const visto = sentido === 'lee' ? F.nota : F.lee;
  const opcion = (tp, error) => ({ texto: sentido === 'lee' ? F.lee(tp) : F.nota(tp), tupla: tp, error });
  const opciones = rng.barajar([opcion(t, null), ...malas.map(m => opcion(m.t, m.error))]).map(o => ({ ...o, correcta: o.error === null }));
  return {
    plantilla: `${forma}-${sentido}`, forma, sentido, tupla: t,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${forma}`,
    notacion: sentido === 'lee' ? `<p class="ecuacion">${visto(t)}</p>` : `<p class="texto-en" lang="en">${visto(t)}</p>`,
    opciones, idioma: sesion.idioma === 'en' ? 'en' : 'es',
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
  T('axis', 'el eje (la recta numérica en la que se miden las coordenadas)', 'eje'),
  T('x-axis', 'el eje horizontal, el eje de las x', 'eje'),
  T('y-axis', 'el eje vertical, el eje de las y', 'eje'),
  T('axis of symmetry', 'el eje de simetría (la recta vertical que divide la parábola en dos mitades iguales)', ['eje', 'extremo']),
  T('coordinates', 'las coordenadas (los dos números que dicen dónde está un punto)', 'coordenadas'),
  T('origin', 'el origen (el punto (0, 0), donde se cruzan los ejes)', 'origen'),
  T('quadrant', 'el cuadrante (cada una de las cuatro zonas en que los ejes dividen el plano)', 'cuadrante'),
  T('slope', 'la pendiente (lo que sube o baja la recta cuando x aumenta una unidad)', 'pendiente'),
  T('gradient', 'la pendiente (lo que sube o baja la recta cuando x aumenta una unidad)', 'pendiente'),
  T('y-intercept', 'la ordenada en el origen (el punto donde la recta corta el eje y)', 'corte'),
  T('x-intercept', 'el punto donde la recta corta el eje x (allí y vale 0)', 'corte'),
  T('increasing', 'creciente (al aumentar x, aumenta y)', 'crecimiento'),
  T('decreasing', 'decreciente (al aumentar x, disminuye y)', 'crecimiento'),
  T('constant', 'constante (y no cambia al cambiar x)', 'crecimiento'),
  T('maximum', 'el máximo (el valor más alto de la función)', 'extremo'),
  T('minimum', 'el mínimo (el valor más bajo de la función)', 'extremo'),
  T('vertex', 'el vértice (el punto más alto o más bajo de una parábola)', 'extremo'),
  T('parabola', 'la parábola (la curva con forma de U, o de U al revés, de y = x² + bx + c)', 'parabola'),
  T('function', 'la función (una regla que da un solo valor de y para cada x)', 'funcion'),
  T('graph', 'la gráfica (el dibujo de la función en los ejes)', 'funcion'),
  T('linear function', 'la función lineal (una función cuya gráfica es una recta)', 'funcion'),
  T('line', 'la recta (una línea sin curvas, como la gráfica de y = 2x + 1)', 'funcion'),
  T('table of values', 'la tabla de valores (pares de valores de x y de y de la función)', 'tabla'),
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
    opciones, idioma: sesion.idioma === 'en' ? 'en' : 'es',
  };
}
CLAVES[1] = it => `1|${it.plantilla}|${it.termino}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar1 = sinReservados(1, (rng, sesion) => reintentar(() => generar1Bruto(rng, sesion)));
export const clave1 = CLAVES[1];

// --- Ej. 3: la consigna -------------------------------------------------------------------------------------------------------
// Cada consigna es { id, fam, en, es } con los datos del ítem `d`. Una consigna y las falsas comparten los datos.

const rectaTxt = ([k, n]) => `y = ${coefTxt(k, 'x')} ${sg(n)} ${Math.abs(n)}`;
const parTxt = ([x, y]) => `(${num(x)}, ${num(y)})`;
const parabolaTxt = ([a, b, c]) => `y = ${cf(a, 'x²')} ${sg(b)} ${cf(b, 'x')} ${sg(c)} ${Math.abs(c)}`;
const funcionTxt = ([k, n]) => `f(x) = ${coefTxt(k, 'x')} ${sg(n)} ${Math.abs(n)}`;

export const CONSIGNAS = [
  { id: 'pendiente', fam: 'pendiente', en: d => `Find the slope of the line ${rectaTxt(d.r)}.`, es: d => `Halla la pendiente de la recta ${rectaTxt(d.r)}.` },
  { id: 'pendiente_puntos', fam: 'pendiente', en: d => `Find the slope of the line through ${parTxt(d.p1)} and ${parTxt(d.p2)}.`, es: d => `Halla la pendiente de la recta que pasa por ${parTxt(d.p1)} y ${parTxt(d.p2)}.` },
  { id: 'ecuacion_puntos', fam: 'ecuacion', en: d => `Write the equation of the line through ${parTxt(d.p1)} and ${parTxt(d.p2)}.`, es: d => `Escribe la ecuación de la recta que pasa por ${parTxt(d.p1)} y ${parTxt(d.p2)}.` },
  { id: 'ecuacion_datos', fam: 'ecuacion', en: d => `Write the equation of the line with slope ${num(d.r[0])} and y-intercept ${num(d.r[1])}.`, es: d => `Escribe la ecuación de la recta con pendiente ${num(d.r[0])} y ordenada en el origen ${num(d.r[1])}.` },
  { id: 'ordenada', fam: 'corte', en: () => 'Read the y-intercept from the graph.', es: () => 'Lee en la gráfica la ordenada en el origen.' },
  { id: 'corte_x', fam: 'corte', en: d => `Find the coordinates of the point where the line ${rectaTxt(d.r)} crosses the x-axis.`, es: d => `Halla las coordenadas del punto en que la recta ${rectaTxt(d.r)} corta el eje x.` },
  { id: 'creciente', fam: 'crecimiento', en: () => 'State where the function is increasing.', es: () => 'Indica en qué tramo la función es creciente.' },
  { id: 'decreciente', fam: 'crecimiento', en: () => 'State where the function is decreasing.', es: () => 'Indica en qué tramo la función es decreciente.' },
  { id: 'maximo', fam: 'extremo', en: () => 'Find the maximum of the function shown in the graph.', es: () => 'Halla el máximo de la función de la gráfica.' },
  { id: 'vertice', fam: 'extremo', en: d => `Find the vertex of the parabola ${parabolaTxt(d.par)}.`, es: d => `Halla el vértice de la parábola ${parabolaTxt(d.par)}.` },
  { id: 'representa', fam: 'dibuja', en: d => `Plot the point ${parTxt(d.p1)} on the axes.`, es: d => `Representa el punto ${parTxt(d.p1)} en los ejes.` },
  { id: 'dibuja', fam: 'dibuja', en: d => `Draw the graph of the line ${rectaTxt(d.r)}.`, es: d => `Dibuja la gráfica de la recta ${rectaTxt(d.r)}.` },
  { id: 'tabla', fam: 'tabla', en: d => `Complete the table of values of ${rectaTxt(d.r)}.`, es: d => `Completa la tabla de valores de ${rectaTxt(d.r)}.` },
  { id: 'valor', fam: 'valor', en: d => `Find f(${num(d.x0)}) for ${funcionTxt(d.f)}.`, es: d => `Calcula el valor de ${funcionTxt(d.f)} cuando x = ${num(d.x0)}.` },
  { id: 'comprueba', fam: 'comprueba', en: d => `Check whether the point ${parTxt(d.p1)} is on the line ${rectaTxt(d.r)}.`, es: d => `Comprueba si el punto ${parTxt(d.p1)} está en la recta ${rectaTxt(d.r)}.` },
];

export const COTAS_CONSIGNA = { pendiente: 5, ordenada: 10, coordenada: 8, parabolaB: 8, parabolaC: 10, x0: 5 };

function datosConsigna(rng) {
  const k = nz(rng, 5), n = nz(rng, 10);
  if (k === n || k === -n) return null;
  const p1 = [nz(rng, 8), nz(rng, 8)], p2 = [nz(rng, 8), nz(rng, 8)];
  if (p1[0] === p2[0] || (p1[0] === p2[0] && p1[1] === p2[1])) return null;
  return {
    r: [k, n], p1, p2, par: [1, nz(rng, 8), nz(rng, 10)], f: [nz(rng, 5), nz(rng, 10)], x0: nz(rng, 5),
  };
}

function generar3Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d) return null;
  const buena = rng.elegir(CONSIGNAS);
  const malas = [];
  for (const c of rng.barajar(CONSIGNAS)) {
    if (malas.length === 3) break;
    if (c.fam === buena.fam || malas.some(m => m.fam === c.fam)) continue;
    malas.push(c);
  }
  const opcion = (c, ok) => ({ texto: c.es(d), id: c.id, correcta: ok, error: ok ? null : 'consigna-confundida' });
  const opciones = rng.barajar([opcion(buena, true), ...malas.map(c => opcion(c, false))]);
  return {
    plantilla: `consigna-${buena.id}`, consigna: buena.id, d, instruccion: 'consigna',
    notacion: `<p class="texto-en" lang="en">${buena.en(d)}</p>`, opciones, idioma: sesion.idioma === 'en' ? 'en' : 'es',
  };
}
CLAVES[3] = it => `3|${it.consigna}|${JSON.stringify(it.d)}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar3 = sinReservados(3, (rng, sesion) => reintentar(() => generar3Bruto(rng, sesion)));
export const clave3 = CLAVES[3];

// --- Ej. 4: completa -----------------------------------------------------------------------------------------------------------
// Cada frase lleva su palabra buena y las falsas que no encajan ni por significado ni por gramática. Las palabras que no
// encajan se han comprobado una a una (regla de oro): con cada una, la frase es falsa o no tiene sentido.

const PALABRAS = {
  axis: 'el eje', 'x-axis': 'el eje horizontal (el de las x)', 'y-axis': 'el eje vertical (el de las y)', origin: 'el origen, el punto (0, 0)',
  coordinates: 'las coordenadas (los dos números de un punto)', slope: 'la pendiente', gradient: 'la pendiente (es sinónimo de «slope»)',
  intercept: 'la ordenada en el origen (donde la recta corta el eje y)', 'y-intercept': 'la ordenada en el origen (donde la recta corta el eje y)',
  increasing: 'creciente', decreasing: 'decreciente', constant: 'constante', maximum: 'el máximo', minimum: 'el mínimo', vertex: 'el vértice',
  parabola: 'la parábola', parabolas: 'las parábolas', line: 'la recta', vertical: 'vertical (de arriba abajo)', horizontal: 'horizontal (de izquierda a derecha)',
  zero: 'cero', one: 'uno', two: 'dos', ten: 'diez', quadrants: 'los cuadrantes', slopes: 'las pendientes', vertices: 'los vértices',
  highest: 'el más alto', lowest: 'el más bajo', steepest: 'el más empinado', function: 'la función', graph: 'la gráfica', table: 'la tabla',
  decrease: 'disminuir', increase: 'aumentar', 'the x-axis': 'el eje horizontal (el de las x)',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const FRASES = [
  { id: 'eje_x', en: () => 'The horizontal axis is called the x-___.', ok: 'axis', no: ['slope', 'vertex', 'origin'] },
  { id: 'origen', en: () => 'The point (0, 0), where the two axes cross, is called the ___.', ok: 'origin', no: ['slope', 'vertex', 'maximum'] },
  { id: 'coordenadas', en: () => 'The two numbers that tell us where a point is are its ___.', ok: 'coordinates', no: ['slope', 'intercept', 'vertex'] },
  { id: 'empinada', en: () => 'The ___ of a line tells us how steep it is.', ok: 'slope', no: ['origin', 'vertex', 'intercept'] },
  { id: 'numero_ordenada', en: d => `In ${rectaTxt(d.r)}, the number ${num(d.r[1])} is the y-___.`, ok: 'intercept', no: ['slope', 'axis', 'vertex'] },
  { id: 'numero_pendiente', en: d => `In ${rectaTxt(d.r)}, the number ${num(d.r[0])} is the ___ of the line.`, ok: 'slope', no: ['origin', 'vertex', 'maximum'] },
  { id: 'creciente', en: () => 'If y gets bigger when x gets bigger, the function is ___.', ok: 'increasing', no: ['decreasing', 'constant', 'vertical'] },
  { id: 'decreciente', en: () => 'If y gets smaller when x gets bigger, the function is ___.', ok: 'decreasing', no: ['increasing', 'constant', 'vertical'] },
  { id: 'maximo', en: () => 'The graph of y = −x² + 4 goes up and then down. Its highest value, 4, is the ___.', ok: 'maximum', no: ['minimum', 'slope', 'origin'] },
  { id: 'vertice', en: () => 'The ___ is the highest or lowest point of a parabola.', ok: 'vertex', no: ['slope', 'intercept', 'axis'] },
  { id: 'parabola', en: d => `The graph of ${parabolaTxt(d.par)} is a ___.`, ok: 'parabola', no: ['line', 'axis', 'slope'] },
  { id: 'recta', en: d => `The graph of ${rectaTxt(d.r)} is a straight ___.`, ok: 'line', no: ['parabola', 'vertex', 'axis'] },
  { id: 'cero', en: () => 'To find the y-intercept of a line, we put x = ___ in its equation.', ok: 'zero', no: ['one', 'two', 'ten'] },
  { id: 'vertical', en: () => 'A ___ line goes straight up and down, like the y-axis.', ok: 'vertical', no: ['horizontal', 'increasing', 'maximum'] },
  { id: 'horizontal', en: () => 'A ___ line is parallel to the x-axis.', ok: 'horizontal', no: ['vertical', 'increasing', 'maximum'] },
  { id: 'en_eje_x', en: d => `The point ${parTxt([d.p1[0], 0])} is on the ___ because its y-coordinate is zero.`, ok: 'x-axis', no: ['y-axis', 'origin', 'vertex'] },
  { id: 'en_eje_y', en: d => `The point ${parTxt([0, d.p1[1]])} is on the ___ because its x-coordinate is zero.`, ok: 'y-axis', no: ['x-axis', 'origin', 'slope'] },
  { id: 'gradient', en: () => 'Slope and ___ mean the same.', ok: 'gradient', no: ['intercept', 'vertex', 'origin'] },
  { id: 'cuadrantes', en: () => 'The two axes divide the plane into four ___.', ok: 'quadrants', no: ['slopes', 'vertices', 'parabolas'] },
  { id: 'mas_alto', en: () => 'The vertex of a parabola that opens downwards is its ___ point.', ok: 'highest', no: ['lowest', 'steepest', 'constant'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d) return null;
  const f = rng.elegir(FRASES);
  // Tarea 80: «In y = x − 10, the number 1 is the ___» no vale: el número tiene que verse en la expresión (m ≠ ±1, n ≠ 0), y
  // con m = n («y = 3x + 3, the number 3») no se sabe de cuál se habla.
  const [m, n] = d.r;
  if ((f.id === 'numero_pendiente' || f.id === 'numero_ordenada') && (Math.abs(m) === 1 || n === 0 || m === n)) return null;
  const opciones = rng.barajar([
    { texto: f.ok, correcta: true, error: null },
    ...f.no.map(p => ({ texto: p, correcta: false, error: 'palabra-que-no-encaja' })),
  ]);
  return {
    plantilla: `completa-${f.id}`, frase: f.id, d, instruccion: 'completa',
    notacion: `<p class="texto-en" lang="en">${f.en(d)}</p>`, textoFrase: f.en(d), opciones, idioma: sesion.idioma === 'en' ? 'en' : 'es',
  };
}
CLAVES[4] = it => `4|${it.frase}|${it.textoFrase}`;
export const generar4 = sinReservados(4, (rng, sesion) => reintentar(() => generar4Bruto(rng, sesion)));
export const clave4 = CLAVES[4];

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const correctaDe = it => it.opciones.findIndex(o => o.correcta);
export const errorDe = (it, i) => it.opciones[i].error;
export { rectaTxt, parTxt, parabolaTxt, funcionTxt, numEn };
