// Práctica de 2.º «Léelo en inglés» del tema Sistemas de ecuaciones (`2e-leelo-sis`, ficha 70 del reparto P2E, destreza
// 2E-SIS-15): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-sis.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una ecuación, una recta o una solución y cuatro lecturas en inglés (o al revés: cómo se escribe)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, solucion, idioma } con `opciones` ya barajada:
// { texto, html?, correcta, error }. Los textos de las instrucciones y los por qué están en `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Aquí todas las opciones de una pregunta de
// lectura usan el mismo estilo («minus», «equals») y describen una ecuación distinta (se comparan por sus números).

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'metodo-confundido': { nombre: P('Ha confundido dos métodos de resolución (sustitución, igualación, reducción)', 'Mixed up two solving methods (substitution, equating, elimination)') },
  'operador-cambiado': { nombre: P('Ha leído «plus» por «minus» (o al revés)', 'Read “plus” as “minus” (or the other way round)') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'letra-cambiada': { nombre: P('Ha leído x por y (o al revés)', 'Read x as y (or the other way round)') },
  'signo-cambiado': { nombre: P('Ha puesto o quitado un «minus»', 'Added or dropped a “minus”') },
  'valores-cambiados': { nombre: P('Ha dado el valor de x a y y el de y a x', 'Gave x’s value to y and y’s value to x') },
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

/** Parejas que se confunden al oír: thirteen/thirty… (13 ↔ 30, 14 ↔ 40…). */
const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const cifrasDe = n => (n >= 10 && n % 11 !== 0 && n % 10 !== 0 ? Number(String(n).split('').reverse().join('')) : null);

// --- Ej. 2: las tres formas que se leen -----------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, candidatos }: una tupla de enteros, su notación, su lectura y las tuplas falsas con su error.

const nz = (rng, max) => rng.elegir([...Array(max).keys()].flatMap(i => [i + 1, -(i + 1)]));
const total = rng => nz(rng, 45);

export const FORMAS = {
  ecuacion: {
    gen: rng => { const a = nz(rng, 9), b = nz(rng, 9), c = total(rng); return Math.abs(a) === Math.abs(b) && rng.azar() < 0.5 ? null : [a, b, c]; },
    nota: ([a, b, c]) => `${coefTxt(a, 'x')} ${b < 0 ? MENOS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${num(c)}`,
    lee: ([a, b, c]) => `${a < 0 ? 'minus ' : ''}${terminoEn(a, 'x')} ${b < 0 ? 'minus' : 'plus'} ${terminoEn(b, 'y')} equals ${numEn(c)}`,
    candidatos: ([a, b, c], rng) => {
      const lista = [
        { t: [a, -b, c], error: 'operador-cambiado' },
        { t: [a, b, -c], error: 'signo-cambiado' },
        { t: [b, a, c], error: 'letra-cambiada' },
        { t: [a + rng.elegir([-2, -1, 1, 2]), b, c], error: 'otro-numero' },
        { t: [a, b + rng.elegir([-2, -1, 1, 2]), c], error: 'otro-numero' },
        { t: [a, b, c + rng.elegir([-3, -2, -1, 1, 2, 3])], error: 'otro-numero' },
      ];
      if (teenDe(Math.abs(c))) lista.push({ t: [a, b, Math.sign(c) * teenDe(Math.abs(c))], error: 'teen-ty' });
      if (cifrasDe(Math.abs(c))) lista.push({ t: [a, b, Math.sign(c) * cifrasDe(Math.abs(c))], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] !== 0 && t[1] !== 0 && t[2] !== 0 && Math.abs(t[0]) <= 9 && Math.abs(t[1]) <= 9 && Math.abs(t[2]) <= 45);
    },
  },
  recta: {
    gen: rng => [nz(rng, 9), nz(rng, 20)],
    nota: ([k, n]) => `y = ${coefTxt(k, 'x')} ${n < 0 ? MENOS : '+'} ${Math.abs(n)}`,
    lee: ([k, n]) => `y equals ${k < 0 ? 'minus ' : ''}${terminoEn(k, 'x')} ${n < 0 ? 'minus' : 'plus'} ${palabras(Math.abs(n))}`,
    candidatos: ([k, n], rng) => {
      const lista = [
        { t: [k, -n], error: 'operador-cambiado' },
        { t: [-k, n], error: 'signo-cambiado' },
        { t: [k + rng.elegir([-2, -1, 1, 2]), n], error: 'otro-numero' },
        { t: [k, n + rng.elegir([-3, -2, -1, 1, 2, 3])], error: 'otro-numero' },
        { t: [n, k], error: 'valores-cambiados' },
      ];
      if (teenDe(Math.abs(n))) lista.push({ t: [k, Math.sign(n) * teenDe(Math.abs(n))], error: 'teen-ty' });
      if (cifrasDe(Math.abs(n))) lista.push({ t: [k, Math.sign(n) * cifrasDe(Math.abs(n))], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] !== 0 && t[1] !== 0 && Math.abs(t[0]) <= 9 && Math.abs(t[1]) <= 20);
    },
  },
  solucion: {
    gen: rng => { const x = nz(rng, 20), y = nz(rng, 20); return x === y || x === -y ? null : [x, y]; },
    nota: ([x, y]) => `x = ${num(x)}, y = ${num(y)}`,
    lee: ([x, y]) => `x equals ${numEn(x)} and y equals ${numEn(y)}`,
    candidatos: ([x, y], rng) => {
      const lista = [
        { t: [y, x], error: 'valores-cambiados' },
        { t: [-x, y], error: 'signo-cambiado' },
        { t: [x, -y], error: 'signo-cambiado' },
        { t: [x + rng.elegir([-2, -1, 1, 2]), y], error: 'otro-numero' },
        { t: [x, y + rng.elegir([-2, -1, 1, 2])], error: 'otro-numero' },
      ];
      if (teenDe(Math.abs(x))) lista.push({ t: [Math.sign(x) * teenDe(Math.abs(x)), y], error: 'teen-ty' });
      if (teenDe(Math.abs(y))) lista.push({ t: [x, Math.sign(y) * teenDe(Math.abs(y))], error: 'teen-ty' });
      if (cifrasDe(Math.abs(x))) lista.push({ t: [Math.sign(x) * cifrasDe(Math.abs(x)), y], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] !== 0 && t[1] !== 0 && Math.abs(t[0]) <= 20 && Math.abs(t[1]) <= 20);
    },
  },
};
export const TIPOS_FORMA = Object.keys(FORMAS);
const claveTupla = t => t.join(',');

/** Tres tuplas falsas, distintas entre sí y de la buena; con errores distintos si se puede. */
function falsas(rng, forma, t) {
  const vistos = new Set([claveTupla(t)]);
  const elegidas = [];
  const usados = new Set();
  const cand = rng.barajar(FORMAS[forma].candidatos(t, rng)).filter(c => { const k = claveTupla(c.t); if (vistos.has(k)) return false; vistos.add(k); return true; });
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
  const opcion = (tp, error) => (sentido === 'lee'
    ? { texto: F.lee(tp), tupla: tp, error }
    : { texto: F.nota(tp), tupla: tp, error });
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

const T = (en, es, fam, extra = {}) => ({ id: en, en, es, fam: [].concat(fam), ...extra });
export const VOCABULARIO = [
  T('unknown', 'la incógnita (la letra cuyo valor hay que hallar)', 'incognita'),
  T('equation', 'la ecuación (una igualdad con una o más incógnitas)', 'ecuacion'),
  T('simultaneous equations', 'el sistema de ecuaciones (dos ecuaciones que se cumplen a la vez)', 'sistema'),
  T('system of equations', 'el sistema de ecuaciones (dos ecuaciones que se cumplen a la vez)', 'sistema'),
  T('coefficient', 'el coeficiente (el número que multiplica a la incógnita)', 'coeficiente'),
  T('solution', 'la solución (los valores que cumplen las ecuaciones)', ['solucion', 'corte']),
  T('substitution', 'la sustitución (despejar una letra y ponerla en la otra ecuación)', 'sustitucion', { metodo: true }),
  T('equating', 'la igualación (despejar la misma letra en las dos ecuaciones e igualar lo que sale)', 'igualacion', { metodo: true }),
  T('elimination', 'la reducción (sumar o restar las dos ecuaciones para que desaparezca una letra)', 'reduccion', { metodo: true }),
  T('graph', 'la gráfica (el dibujo de la ecuación en los ejes)', ['grafica', 'recta']),
  T('line', 'la recta (lo que se dibuja para una ecuación con x e y)', ['grafica', 'recta']),
  T('intersection', 'el punto de corte (donde se cruzan dos rectas)', ['corte', 'solucion']),
  T('parallel lines', 'las rectas paralelas (nunca se cortan)', ['paralelas', 'sin-solucion']),
  T('no solution', 'sin solución (ningún par de valores cumple las dos ecuaciones)', ['paralelas', 'sin-solucion']),
  T('table of values', 'la tabla de valores (pares de valores de x y de y de una recta)', 'tabla'),
  T('axes', 'los ejes (las dos rectas numéricas en las que se dibuja)', 'ejes'),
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
  const error = t => (bueno.metodo && t.metodo ? 'metodo-confundido' : 'vocabulario-confundido');
  const opcion = (t, ok) => ({ texto: sentido === 'en_es' ? t.es : t.en, id: t.id, correcta: ok, error: ok ? null : error(t) });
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

const ecTxt = ([a, b, c]) => `${coefTxt(a, 'x')} ${b < 0 ? MENOS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${num(c)}`;
const sisTxt = ([e1, e2]) => `${ecTxt(e1)}, ${ecTxt(e2)}`;
const rectaTxt = ([k, n]) => `y = ${coefTxt(k, 'x')} ${n < 0 ? MENOS : '+'} ${Math.abs(n)}`;
const parTxt = ([x, y]) => `(${num(x)}, ${num(y)})`;

export const CONSIGNAS = [
  { id: 'sustitucion', fam: 'metodo-sust', en: d => `Solve the system ${sisTxt(d.sis)} by substitution.`, es: d => `Resuelve el sistema ${sisTxt(d.sis)} por sustitución.` },
  { id: 'reduccion', fam: 'metodo-red', en: d => `Solve the system ${sisTxt(d.sis)} by elimination.`, es: d => `Resuelve el sistema ${sisTxt(d.sis)} por reducción.` },
  { id: 'igualacion', fam: 'metodo-igu', en: d => `Solve the system ${sisTxt(d.sis)} by equating.`, es: d => `Resuelve el sistema ${sisTxt(d.sis)} por igualación.` },
  { id: 'grafico', fam: 'grafico', en: d => `Solve the system ${sisTxt(d.sis)} graphically.`, es: d => `Resuelve el sistema ${sisTxt(d.sis)} dibujando las dos rectas.` },
  { id: 'corte', fam: 'grafico', en: d => `Find the intersection of the lines ${rectaTxt(d.r1)} and ${rectaTxt(d.r2)}.`, es: d => `Halla el punto de corte de las rectas ${rectaTxt(d.r1)} e ${rectaTxt(d.r2)}.` },
  { id: 'dibuja', fam: 'grafico', en: d => `Draw the line ${rectaTxt(d.r1)}.`, es: d => `Dibuja la recta ${rectaTxt(d.r1)}.` },
  { id: 'tabla', fam: 'tabla', en: d => `Complete the table of values of ${rectaTxt(d.r1)}.`, es: d => `Completa la tabla de valores de ${rectaTxt(d.r1)}.` },
  { id: 'comprueba', fam: 'comprueba', en: d => `Check that ${parTxt(d.par)} is a solution of the system ${sisTxt(d.sis)}.`, es: d => `Comprueba que ${parTxt(d.par)} es solución del sistema ${sisTxt(d.sis)}.` },
  { id: 'despeja', fam: 'despeja', en: d => `Make y the subject of ${ecTxt(d.eq)}.`, es: d => `Despeja la y en ${ecTxt(d.eq)}.` },
  { id: 'cuantas', fam: 'cuantas', en: d => `How many solutions does the system ${sisTxt(d.sis)} have?`, es: d => `¿Cuántas soluciones tiene el sistema ${sisTxt(d.sis)}?` },
  { id: 'plantea', fam: 'plantea', en: () => 'Set up a system of equations for the problem.', es: () => 'Plantea un sistema de ecuaciones para el problema.' },
];

function datosConsigna(rng) {
  const x0 = nz(rng, 6), y0 = nz(rng, 6);
  const a1 = nz(rng, 5), b1 = nz(rng, 5), a2 = nz(rng, 5), b2 = nz(rng, 5);
  if (a1 * b2 - a2 * b1 === 0) return null;
  const k1 = nz(rng, 5), k2 = nz(rng, 5);
  if (k1 === k2) return null;
  return {
    sis: [[a1, b1, a1 * x0 + b1 * y0], [a2, b2, a2 * x0 + b2 * y0]],
    par: [x0, y0], eq: [nz(rng, 6), rng.elegir([2, 3, 4, 5, -2, -3]), nz(rng, 12)],
    r1: [k1, nz(rng, 9)], r2: [k2, nz(rng, 9)],
  };
}

function generar3Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d || d.sis.some(e => e[2] === 0)) return null;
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
  unknowns: 'las incógnitas (las letras cuyo valor hay que hallar)', solutions: 'las soluciones', coefficients: 'los coeficientes (los números que acompañan a las letras)',
  lines: 'las rectas', tables: 'las tablas', elimination: 'la reducción', substitution: 'la sustitución', equating: 'la igualación', graphing: 'dibujar las rectas',
  point: 'el punto', equation: 'la ecuación', table: 'la tabla', coefficient: 'el coeficiente', unknown: 'la incógnita', intersection: 'el punto de corte',
  parallel: 'paralelas', crossing: 'secantes (se cruzan)', 'the same': 'la misma recta', substitute: 'sustituir', draw: 'dibujar', solve: 'resolver', graph: 'dibujar la gráfica',
  solution: 'la solución', simultaneous: 'simultáneas', perpendicular: 'perpendiculares', solved: 'resueltas', isolate: 'despejar (dejar sola una letra)', add: 'sumar',
  subtract: 'restar', check: 'comprobar', equate: 'igualar', divide: 'dividir', cross: 'cortarse', multiply: 'multiplicar', axes: 'los ejes',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const FRASES = [
  { id: 'letras', en: d => `In the system ${sisTxt(d.sis)}, the letters x and y are the ___.`, ok: 'unknowns', no: ['solutions', 'coefficients', 'tables'] },
  { id: 'reduccion', en: () => 'To solve by ___, we add or subtract the equations so that one unknown disappears.', ok: 'elimination', no: ['substitution', 'equating', 'graphing'] },
  { id: 'corte', en: () => 'The ___ of two lines is the point where they cross.', ok: 'intersection', no: ['coefficient', 'equation', 'table'] },
  { id: 'paralelas', en: () => 'If the two lines are ___, the system has no solution.', ok: 'parallel', no: ['crossing', 'the same', 'perpendicular'] },
  { id: 'sustituir', en: d => `We ___ the value of x into the other equation: x = ${num(d.par[0])}.`, ok: 'substitute', no: ['draw', 'solve', 'graph'] },
  { id: 'comprobar', en: d => `To check the pair ${parTxt(d.par)}, we ___ it in both equations.`, ok: 'substitute', no: ['draw', 'isolate', 'multiply'] },
  { id: 'coeficiente', en: d => `In ${ecTxt(d.eq)}, the number ${num(d.eq[0])} is the ___ of x.`, ok: 'coefficient', no: ['solution', 'intersection', 'graph'] },
  { id: 'simultaneas', en: () => 'A system with two equations and two unknowns is also called ___ equations.', ok: 'simultaneous', no: ['parallel', 'perpendicular', 'solved'] },
  { id: 'rectas', en: () => 'To solve a system graphically, we draw the two ___ and look at where they cross.', ok: 'lines', no: ['unknowns', 'coefficients', 'tables'] },
  { id: 'despejar', en: d => `When we ___ y in ${ecTxt(d.eq)}, we leave y alone on one side of the equation.`, ok: 'isolate', no: ['substitute', 'draw', 'add'] },
  { id: 'par', en: d => `The pair ${parTxt(d.par)} is a ___ of the system if it satisfies both equations.`, ok: 'solution', no: ['coefficient', 'unknown', 'graph'] },
  { id: 'sumar', en: () => 'If the y terms are opposite (for example +y and −y), we ___ the two equations and y disappears.', ok: 'add', no: ['subtract', 'draw', 'check'] },
  { id: 'restar', en: () => 'If the y terms are equal (for example +y and +y), we ___ the two equations and y disappears.', ok: 'subtract', no: ['add', 'draw', 'check'] },
  { id: 'igualar', en: d => `When we ___ the two expressions for y, we get an equation with only x: ${rectaTxt(d.r1).slice(4)} = ${rectaTxt(d.r2).slice(4)}.`, ok: 'equate', no: ['draw', 'divide', 'graph'] },
  { id: 'cortarse', en: () => 'Two parallel lines never ___.', ok: 'cross', no: ['solve', 'equate', 'substitute'] },
  { id: 'ejes', en: d => `To draw the line ${rectaTxt(d.r1)}, we first draw the ___ and then mark the points of the table of values.`, ok: 'axes', no: ['unknowns', 'coefficients', 'solutions'] },
];
// Los tres distractores de cada frase: ninguno encaja (el «no» está comprobado a mano en `textos.js`, por frase).
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d || d.sis.some(e => e[2] === 0)) return null;
  const f = rng.elegir(FRASES);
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
export { ecTxt, sisTxt, rectaTxt, parTxt, numEn };
