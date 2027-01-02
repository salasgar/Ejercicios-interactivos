// Práctica de 2.º «Léelo en inglés» del tema Enteros, potencias y raíces (`2e-leelo-ent`, ficha 66 del reparto P2E, destreza
// 2E-ENT-26): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-ent.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una potencia, una raíz o un número en notación científica y cuatro lecturas en inglés (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, ..., opciones, idioma } con `opciones` ya barajada: { id | tupla | texto,
// correcta, error }. Cómo se escriben y se leen los números está aquí; los textos de las instrucciones y los por qué, en
// `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Aquí todas las opciones de una pregunta de
// lectura usan el mismo estilo («to the power of», «the square root of», «times ten to the power of») y describen un número
// distinto (se comparan por sus tuplas). Tampoco entran «squared» o «exponent» como distractor de una lectura buena.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'base-e-indice': { nombre: P('Ha confundido la base con el exponente', 'Mixed up the base and the index') },
  'potencia-como-producto': { nombre: P('Ha leído una potencia como un producto (2³ no es 2 · 3)', 'Read a power as a product (2³ is not 2 · 3)') },
  'raiz-como-cuadrado': { nombre: P('Ha confundido la raíz cuadrada con el cuadrado', 'Mixed up the square root and the square') },
  'signo-del-exponente': { nombre: P('Ha puesto o quitado el «minus» del exponente', 'Added or dropped the “minus” of the index') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'numero-delante-e-indice': { nombre: P('Ha dado el valor del número de delante al exponente y al revés', 'Gave the front number’s value to the index and the other way round') },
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

/** Parejas que se confunden al oír: thirteen/thirty… (13 ↔ 30, 14 ↔ 40…). */
const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const cifrasDe = n => (n >= 10 && n % 11 !== 0 && n % 10 !== 0 ? Number(String(n).split('').reverse().join('')) : null);
const nz = (rng, max) => rng.elegir([...Array(max).keys()].flatMap(i => [i + 1, -(i + 1)]));
const entre = (rng, a, b) => rng.elegir(Array.from({ length: b - a + 1 }, (_, i) => a + i));

// --- Ej. 2: las tres formas que se leen -----------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, candidatos }: una tupla de enteros, su notación (en html; depende del idioma por la coma
// decimal), su lectura y las tuplas falsas con su error.

const sup = e => `<sup>${num(e)}</sup>`;
/** 4,5 (es) o 4.5 (en), desde la mantisa ×10 (45). */
export const mantisaTxt = (m10, idioma) => `${Math.floor(m10 / 10)}${idioma === 'en' ? '.' : ','}${m10 % 10}`;
const mantisaEn = m10 => `${UNIDADES[Math.floor(m10 / 10)]} point ${UNIDADES[m10 % 10]}`;

export const FORMAS = {
  // [base, exponente, tipo] tipo 0 = potencia, 1 = producto (el error típico)
  potencia: {
    gen: rng => [entre(rng, 2, 12), entre(rng, 2, 9), 0],
    nota: ([a, n, tipo], idioma) => (tipo === 0 ? `${a}${sup(n)}` : `${a} · ${n}`),
    lee: ([a, n, tipo]) => (tipo === 0 ? `${palabras(a)} to the power of ${palabras(n)}` : `${palabras(a)} times ${palabras(n)}`),
    candidatos: ([a, n], rng) => {
      const lista = [
        { t: [n, a, 0], error: 'base-e-indice' },
        { t: [a, n, 1], error: 'potencia-como-producto' },
        { t: [a + rng.elegir([-2, -1, 1, 2]), n, 0], error: 'otro-numero' },
        { t: [a, n + rng.elegir([-1, 1, 2]), 0], error: 'otro-numero' },
      ];
      if (teenDe(a)) lista.push({ t: [teenDe(a), n, 0], error: 'teen-ty' });
      if (cifrasDe(a)) lista.push({ t: [cifrasDe(a), n, 0], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] >= 2 && t[0] <= 99 && t[1] >= 2 && t[1] <= 12);
    },
  },
  // [N, tipo] tipo 0 = raíz cuadrada, 1 = cuadrado (el error típico)
  raiz: {
    gen: rng => [entre(rng, 2, 99), 0],
    nota: ([n, tipo]) => (tipo === 0 ? `√${n}` : `${n}${sup(2)}`),
    lee: ([n, tipo]) => (tipo === 0 ? `the square root of ${palabras(n)}` : `${palabras(n)} squared`),
    candidatos: ([n], rng) => {
      const lista = [
        { t: [n, 1], error: 'raiz-como-cuadrado' },
        { t: [n + rng.elegir([-3, -2, -1, 1, 2, 3]), 0], error: 'otro-numero' },
        { t: [n + rng.elegir([-9, -7, 5, 7, 9]), 0], error: 'otro-numero' },
      ];
      if (teenDe(n)) lista.push({ t: [teenDe(n), 0], error: 'teen-ty' });
      if (cifrasDe(n)) lista.push({ t: [cifrasDe(n), 0], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] >= 2 && t[0] <= 99);
    },
  },
  // [mantisa ×10, exponente]
  cientifica: {
    gen: rng => {
      const m10 = entre(rng, 11, 99);
      return m10 % 10 === 0 ? null : [m10, rng.elegir([...entre2(2, 9), ...entre2(2, 9).map(x => -x)])];
    },
    nota: ([m10, e], idioma) => `${mantisaTxt(m10, idioma)} · 10${sup(e)}`,
    lee: ([m10, e]) => `${mantisaEn(m10)} times ten to the power of ${e < 0 ? 'minus ' : ''}${UNIDADES[Math.abs(e)]}`,
    candidatos: ([m10, e], rng) => {
      const ent = Math.floor(m10 / 10), dec = m10 % 10;
      const lista = [
        { t: [m10, -e], error: 'signo-del-exponente' },
        { t: [m10, e + rng.elegir([-2, -1, 1, 2]) * Math.sign(e)], error: 'otro-numero' },
        { t: [m10 + rng.elegir([-3, -2, -1, 1, 2, 3]), e], error: 'otro-numero' },
        { t: [dec * 10 + ent, e], error: 'cifras-cambiadas' },
        { t: [Math.abs(e) * 10 + dec, Math.sign(e) * ent], error: 'numero-delante-e-indice' },
      ];
      return lista.filter(({ t }) => t[0] >= 11 && t[0] <= 99 && t[0] % 10 !== 0 && Math.abs(t[1]) >= 2 && Math.abs(t[1]) <= 9);
    },
  },
};
function entre2(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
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
  const opciones = rng.barajar([{ tupla: t, error: null }, ...malas.map(m => ({ tupla: m.t, error: m.error }))]).map(o => ({ ...o, correcta: o.error === null }));
  return {
    plantilla: `${forma}-${sentido}`, forma, sentido, tupla: t,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${forma}`,
    opciones, idioma: sesion.idioma === 'en' ? 'en' : 'es',
  };
}
CLAVES[2] = it => `2|${it.plantilla}|${claveTupla(it.tupla)}`;
export const generar2 = sinReservados(2, (rng, sesion) => reintentar(() => generar2Bruto(rng, sesion)));
export const clave2 = CLAVES[2];

/** Lo que se ve de una opción del ej. 2: una lectura en inglés (sentido «lee») o una notación (sentido «escribe»). */
export const textoDeOpcion = (it, o, idioma) => (it.sentido === 'lee' ? FORMAS[it.forma].lee(o.tupla) : FORMAS[it.forma].nota(o.tupla, idioma));

// --- Ej. 1: la palabra -------------------------------------------------------------------------------------------------------
// Cada término lleva `fam`: dos términos solo entran juntos en un ítem si sus familias son disjuntas (si no, serían casi
// sinónimos, o uno describiría al otro). No hay «exponent» ni «indices»: «index» ya es la traducción de «exponente».

const T = (en, es, fam) => ({ id: en, en, es, fam: [].concat(fam) });
export const VOCABULARIO = [
  T('power', 'la potencia (una base elevada a un exponente, como 2⁵)', ['potencia', 'base', 'indice']),
  T('base', 'la base (el número que se multiplica por sí mismo en una potencia)', ['potencia', 'base']),
  T('index', 'el exponente (dice cuántas veces se multiplica la base)', ['potencia', 'indice']),
  T('square root', 'la raíz cuadrada (el número que multiplicado por sí mismo da el número de partida)', ['raiz', 'cuadrado']),
  T('perfect square', 'el cuadrado perfecto (un número cuya raíz cuadrada es exacta, como 25)', ['raiz', 'cuadrado']),
  T('inverse operation', 'la operación inversa (la que deshace a otra, como la raíz cuadrada deshace el cuadrado)', ['raiz', 'cuadrado', 'inversa']),
  T('standard form', 'la notación científica (un número entre 1 y 10 multiplicado por una potencia de 10)', ['cientifica']),
  T('front number', 'la mantisa (el número entre 1 y 10 que va delante de la potencia de 10)', ['cientifica']),
  T('estimate', 'estimar (dar un valor aproximado sin calcularlo exacto)', 'aproximar'),
  T('brackets', 'los paréntesis (se calculan primero en una operación combinada)', 'parentesis'),
  T('product', 'el producto (el resultado de multiplicar)', 'producto'),
  T('quotient', 'el cociente (el resultado de dividir)', 'cociente'),
  T('negative number', 'el número negativo (menor que cero)', 'negativo'),
  T('integer', 'el número entero (positivo, negativo o cero, sin decimales)', 'entero'),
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
// Cada consigna es { id, en, es } con los datos del ítem `d`. Una consigna y las falsas comparten los datos que pueden.

/** 45000000 → «45,000,000» (en) o «45 000 000» (es). */
export const agrupar = (n, idioma) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, idioma === 'en' ? ',' : ' ');
const pot = (a, n) => `${a}<sup>${n}</sup>`;
const cient = (m10, e, idioma) => `${mantisaTxt(m10, idioma)} · 10<sup>${num(e)}</sup>`;
const combinada = d => `${d.k} · (${d.p} + ${d.q}) ${MENOS} ${d.s}`;

export const CONSIGNAS = [
  { id: 'calcula', en: d => `Work out ${pot(d.a, d.n)}.`, es: d => `Calcula ${pot(d.a, d.n)}.` },
  { id: 'una-potencia', en: d => `Write ${pot(d.a, d.n)} · ${pot(d.a, d.m)} as a single power.`, es: d => `Escribe ${pot(d.a, d.n)} · ${pot(d.a, d.m)} como una sola potencia.` },
  { id: 'raiz', en: d => `Find the square root of ${d.N2}.`, es: d => `Halla la raíz cuadrada de ${d.N2}.` },
  { id: 'soluciones', en: d => `Find the two solutions of x<sup>2</sup> = ${d.N2}.`, es: d => `Halla las dos soluciones de x<sup>2</sup> = ${d.N2}.` },
  { id: 'estima', en: d => `Estimate the square root of ${d.M} between two whole numbers.`, es: d => `Estima la raíz cuadrada de ${d.M} entre dos números enteros.` },
  { id: 'cientifica', en: d => `Write ${agrupar(d.grande, 'en')} in standard form.`, es: d => `Escribe ${agrupar(d.grande, 'es')} en notación científica.` },
  { id: 'ordinario', en: d => `Write ${cient(d.c1[0], d.c1[1], 'en')} as an ordinary number.`, es: d => `Escribe ${cient(d.c1[0], d.c1[1], 'es')} como un número normal, con todas sus cifras.` },
  { id: 'combinada', en: d => `Work out ${combinada(d)}. Do the brackets first.`, es: d => `Calcula ${combinada(d)}. Haz primero los paréntesis.` },
  { id: 'ordena', en: d => `Put these numbers in order, smallest first: ${d.orden.map(c => cient(c[0], c[1], 'en')).join('; ')}.`, es: d => `Ordena estos números de menor a mayor: ${d.orden.map(c => cient(c[0], c[1], 'es')).join(' ; ')}.` },
];

function datosConsigna(rng) {
  const a = entre(rng, 2, 9), n = entre(rng, 2, 6), m = entre(rng, 2, 6);
  if (n === m) return null;
  const r = entre(rng, 2, 15), N2 = r * r;
  const M = entre(rng, 10, 150);
  if (Number.isInteger(Math.sqrt(M)) || M === N2) return null;
  const mant = entre(rng, 2, 9) * 1000 + entre(rng, 1, 9) * 100;
  const grande = mant * 10 ** entre(rng, 1, 4);
  const orden = [];
  const usados = new Set();
  while (orden.length < 3) {
    const c = [entre(rng, 11, 99), rng.elegir([...entre2(2, 9), ...entre2(2, 9).map(x => -x)])];
    if (c[0] % 10 === 0 || usados.has(c[1])) continue;
    usados.add(c[1]);
    orden.push(c);
  }
  const k = entre(rng, 2, 9), p = entre(rng, 2, 9), q = entre(rng, 2, 9), s = entre(rng, 2, 9);
  return { a, n, m, N2, M, grande, c1: [entre(rng, 11, 99), entre(rng, 3, 7)], orden, k, p, q, r, s };
}

function generar3Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d || d.c1[0] % 10 === 0) return null;
  const buena = rng.elegir(CONSIGNAS);
  const malas = rng.barajar(CONSIGNAS.filter(c => c.id !== buena.id)).slice(0, 3);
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
// encajan se han comprobado una a una (regla de oro): con cada una, la frase es falsa o no tiene sentido. «power» nunca es
// distractor de una frase sobre la base o el exponente (en clase «power» se usa a veces por «exponente»).

const PALABRAS = {
  base: 'la base (el número que se multiplica por sí mismo)', index: 'el exponente', power: 'la potencia', 'square root': 'la raíz cuadrada', 
  'standard form': 'la notación científica', 'front number': 'la mantisa (el número entre 1 y 10 de delante)', estimate: 'estimar (dar un valor aproximado)',
  brackets: 'los paréntesis', product: 'el producto (resultado de multiplicar)', quotient: 'el cociente (resultado de dividir)', 'inverse operation': 'la operación inversa',
  'square roots': 'las raíces cuadradas', 'negative number': 'el número negativo', integers: 'los números enteros', 'perfect square': 'el cuadrado perfecto',
  integer: 'el número entero', estimates: 'las estimaciones',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const FRASES = [
  { id: 'base', en: d => `In ${pot(d.a, d.n)}, the number ${d.a} is the ___.`, ok: 'base', no: ['index', 'square root', 'product'] },
  { id: 'indice', en: d => `In ${pot(d.a, d.n)}, the number ${d.n} is the ___.`, ok: 'index', no: ['base', 'square root', 'product'] },
  { id: 'lectura', en: d => `We read ${pot(d.a, d.n)} as “${palabras(d.a)} to the ___ of ${palabras(d.n)}”.`, ok: 'power', no: ['base', 'index', 'root'] },
  { id: 'raiz', en: d => `The ___ of ${d.N2} is ${d.r}, because ${d.r} · ${d.r} = ${d.N2}.`, ok: 'square root', no: ['index', 'brackets', 'product'] },
  { id: 'cuadrado-perfecto', en: d => `${d.N2} is a perfect square because its ___ is ${d.r}, a whole number.`, ok: 'square root', no: ['index', 'brackets', 'quotient'] },
  { id: 'cientifica', en: d => `We write ${agrupar(d.grande, 'en')} in ___ as ${cient(Math.floor(d.grande / 10 ** (String(d.grande).length - 2)), String(d.grande).length - 1, 'en')}.`, ok: 'standard form', no: ['front number', 'square root', 'perfect squares'] },
  { id: 'mantisa', en: d => `In ${cient(d.c1[0], d.c1[1], 'en')}, the number ${mantisaTxt(d.c1[0], 'en')} is the ___.`, ok: 'front number', no: ['index', 'base', 'square root'] },
  { id: 'exp-cient', en: d => `In ${cient(d.c1[0], d.c1[1], 'en')}, the number ${d.c1[1]} is the ___.`, ok: 'index', no: ['front number', 'base', 'square root'] },
  { id: 'parentesis', en: d => `In ${d.k} · (${d.p} + ${d.q}), we work out the ___ first.`, ok: 'brackets', no: ['index', 'base', 'square root'] },
  { id: 'inversa', en: d => `Squaring ${d.r} gives ${d.N2}. Taking the square root of ${d.N2} gives ${d.r} again, so it is the ___ of squaring.`, ok: 'inverse operation', no: ['product', 'quotient', 'base'] },
  { id: 'producto', en: d => `The result of ${d.k} · ${d.p} is called the ___.`, ok: 'product', no: ['quotient', 'base', 'index'] },
  { id: 'cociente', en: d => `The result of ${d.k * d.p} : ${d.p} is called the ___.`, ok: 'quotient', no: ['product', 'base', 'index'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d || d.c1[0] % 10 === 0) return null;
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
