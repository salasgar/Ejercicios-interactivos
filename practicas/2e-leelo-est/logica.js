// Práctica de 2.º «Léelo en inglés» del tema Estadística (`2e-leelo-est`, ficha 74 del reparto P2E, destreza 2E-EST-21):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-est.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        un porcentaje, un decimal, una fracción o una medida y cuatro lecturas en inglés (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada:
// { texto, correcta, error }. Los textos de las instrucciones y los por qué están en `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Aquí todas las opciones de una pregunta de
// lectura usan el mismo estilo («percent», «eighths», «point») y describen un valor distinto (se comparan por sus números).

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const NBSP = ' ';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'medida-confundida': { nombre: P('Ha leído una medida (media, mediana, moda, cuartil) por otra', 'Read one measure (mean, median, mode, quartile) as another') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'numerador-denominador': { nombre: P('Ha cambiado el numerador y el denominador', 'Swapped the numerator and the denominator') },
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

// --- Cantidades en inglés ---------------------------------------------------------------------------

const UNIDADES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DECENAS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 0-99 en inglés, con guion («twenty-one»). */
export const palabras = n => {
  if (n < 20) return UNIDADES[n];
  return DECENAS[Math.floor(n / 10)] + (n % 10 ? `-${UNIDADES[n % 10]}` : '');
};
const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const cifrasDe = n => (n >= 10 && n % 11 !== 0 && n % 10 !== 0 ? Number(String(n).split('').reverse().join('')) : null);
const ORDINALES = { 3: 'third', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 20: 'twentieth' };
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

// --- Ej. 2: las cuatro formas que se leen -----------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, candidatos }: una tupla de enteros, su notación, su lectura y las tuplas falsas con su error.

const entre = (rng, a, b) => a + Math.floor(rng.azar() * (b - a + 1));
const MEDIDAS = [
  { id: 'media', nota: 'x̄', lee: 'the mean' },
  { id: 'mediana', nota: 'Me', lee: 'the median' },
  { id: 'moda', nota: 'Mo', lee: 'the mode' },
  { id: 'q1', nota: 'Q1', lee: 'Q one' },
  { id: 'q3', nota: 'Q3', lee: 'Q three' },
];
const masMenos = (rng, v, deltas) => v + rng.elegir(deltas);

export const FORMAS = {
  porcentaje: {
    gen: rng => [entre(rng, 2, 98)],
    nota: ([p], idioma) => `${p}${idioma === 'en' ? '' : NBSP}%`,
    lee: ([p]) => `${palabras(p)} percent`,
    candidatos: ([p], rng) => {
      const lista = [
        { t: [masMenos(rng, p, [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [masMenos(rng, p, [-5, -3, 3, 5])], error: 'otro-numero' },
      ];
      if (teenDe(p)) lista.push({ t: [teenDe(p)], error: 'teen-ty' });
      if (cifrasDe(p)) lista.push({ t: [cifrasDe(p)], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[0] >= 1 && t[0] <= 99);
    },
  },
  decimal: {
    gen: rng => { const a = entre(rng, 0, 9), b = entre(rng, 1, 9); return [a, b]; },
    nota: ([a, b], idioma) => `0${idioma === 'en' ? '.' : ','}${a}${b}`,
    lee: ([a, b]) => `zero point ${UNIDADES[a]} ${UNIDADES[b]}`,
    candidatos: ([a, b], rng) => {
      const lista = [
        { t: [b, a], error: 'cifras-cambiadas' },
        { t: [a, masMenos(rng, b, [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [masMenos(rng, a, [-2, -1, 1, 2]), b], error: 'otro-numero' },
        { t: [masMenos(rng, a, [-3, 3]), masMenos(rng, b, [-3, 3])], error: 'otro-numero' },
      ];
      return lista.filter(({ t }) => t[0] >= 0 && t[0] <= 9 && t[1] >= 1 && t[1] <= 9);
    },
  },
  fraccion: {
    gen: rng => {
      const d = rng.elegir(Object.keys(ORDINALES).map(Number));
      const n = entre(rng, 1, d - 1);
      return gcd(n, d) === 1 ? [n, d] : null;
    },
    nota: ([n, d]) => `${n}/${d}`,
    lee: ([n, d]) => `${palabras(n)} ${ORDINALES[d]}${n > 1 ? 's' : ''}`,
    candidatos: ([n, d], rng) => {
      const lista = [
        { t: [d, n], error: 'numerador-denominador' },
        { t: [masMenos(rng, n, [-2, -1, 1, 2]), d], error: 'otro-numero' },
        { t: [n, rng.elegir(Object.keys(ORDINALES).map(Number))], error: 'otro-numero' },
        { t: [n, masMenos(rng, d, [-1, 1, 2])], error: 'otro-numero' },
      ];
      return lista.filter(({ t, error }) => t[0] >= 1 && t[0] <= 19 && ORDINALES[t[1]] && (error === 'numerador-denominador' || t[0] < t[1]));
    },
  },
  medida: {
    gen: rng => [entre(rng, 0, MEDIDAS.length - 1), entre(rng, 2, 60)],
    nota: ([k, v]) => `${MEDIDAS[k].nota} = ${v}`,
    lee: ([k, v]) => `${MEDIDAS[k].lee} equals ${palabras(v)}`,
    candidatos: ([k, v], rng) => {
      const otras = MEDIDAS.map((_, i) => i).filter(i => i !== k);
      const lista = [
        { t: [rng.elegir(otras), v], error: 'medida-confundida' },
        { t: [rng.elegir(otras), v], error: 'medida-confundida' },
        { t: [k, masMenos(rng, v, [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [k, masMenos(rng, v, [-5, -3, 3, 5])], error: 'otro-numero' },
      ];
      if (teenDe(v)) lista.push({ t: [k, teenDe(v)], error: 'teen-ty' });
      if (cifrasDe(v)) lista.push({ t: [k, cifrasDe(v)], error: 'cifras-cambiadas' });
      return lista.filter(({ t }) => t[1] >= 1 && t[1] <= 99);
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
  const idioma = idiomaDe(sesion);
  const forma = rng.elegir(TIPOS_FORMA);
  const sentido = rng.elegir(['lee', 'escribe']);
  const t = FORMAS[forma].gen(rng);
  if (!t) return null;
  const malas = falsas(rng, forma, t);
  if (!malas) return null;
  const F = FORMAS[forma];
  const opcion = (tp, error) => ({ texto: sentido === 'lee' ? F.lee(tp) : F.nota(tp, idioma), tupla: tp, error });
  const opciones = rng.barajar([opcion(t, null), ...malas.map(m => opcion(m.t, m.error))]).map(o => ({ ...o, correcta: o.error === null }));
  return {
    plantilla: `${forma}-${sentido}`, forma, sentido, tupla: t,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${forma}`,
    notacion: sentido === 'lee' ? `<p class="ecuacion">${F.nota(t, idioma)}</p>` : `<p class="texto-en" lang="en">${F.lee(t)}</p>`,
    opciones, idioma,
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
  T('data', 'los datos (la información que se recoge)', 'datos'),
  T('variable', 'la variable (lo que se mide o se pregunta)', 'variable'),
  T('qualitative variable', 'la variable cualitativa (sus valores son palabras)', 'variable'),
  T('discrete variable', 'la variable cuantitativa discreta (toma valores sueltos, como 1, 2, 3)', 'variable'),
  T('continuous variable', 'la variable cuantitativa continua (puede tomar cualquier valor de un intervalo)', 'variable'),
  T('population', 'la población (todos los individuos que se estudian)', 'estudio'),
  T('sample', 'la muestra (una parte de la población, la que se estudia)', 'estudio'),
  T('bias', 'el sesgo (un defecto que hace que la muestra no represente a la población)', 'estudio'),
  T('survey', 'la encuesta (unas preguntas que se hacen a un grupo de personas)', 'encuesta'),
  T('frequency', 'la frecuencia (cuántas veces sale un dato)', 'frecuencia'),
  T('absolute frequency', 'la frecuencia absoluta (cuántas veces sale un valor)', 'frecuencia'),
  T('relative frequency', 'la frecuencia relativa (la frecuencia absoluta dividida entre el total)', 'frecuencia'),
  T('cumulative frequency', 'la frecuencia acumulada (la suma de las frecuencias hasta un valor)', 'frecuencia'),
  T('percentage', 'el porcentaje (la frecuencia relativa multiplicada por 100)', 'frecuencia'),
  T('frequency table', 'la tabla de frecuencias (recoge cada valor con su frecuencia)', 'frecuencia'),
  T('tally', 'el recuento (contar cuántas veces sale cada valor)', 'frecuencia'),
  T('bar chart', 'el diagrama de barras (barras separadas, una por valor)', 'grafico', { grafico: true }),
  T('pie chart', 'el diagrama de sectores (un círculo dividido en sectores)', 'grafico', { grafico: true }),
  T('histogram', 'el histograma (barras juntas, para datos agrupados en intervalos)', 'grafico', { grafico: true }),
  T('frequency polygon', 'el polígono de frecuencias (la línea que une los puntos de las frecuencias)', 'grafico', { grafico: true }),
  T('class interval', 'el intervalo de clase (un tramo de valores en el que se agrupan los datos)', 'intervalo'),
  T('midpoint', 'la marca de clase (el punto medio de un intervalo)', 'intervalo'),
  T('mean', 'la media (la suma de los datos dividida entre cuántos son)', 'media', { medida: true }),
  T('median', 'la mediana (el dato central una vez ordenados)', 'mediana', { medida: true }),
  T('mode', 'la moda (el valor que más se repite)', 'moda', { medida: true }),
  T('quartile', 'el cuartil (divide los datos ordenados en cuatro partes)', 'cuartil', { medida: true }),
  T('range', 'el recorrido (el dato mayor menos el dato menor)', 'recorrido', { medida: true }),
  T('outlier', 'el dato atípico (un dato muy alejado de los demás)', 'atipico'),
  T('spreadsheet', 'la hoja de cálculo (un programa para hacer tablas y cuentas)', 'hoja'),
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
  const error = t => (bueno.medida && t.medida ? 'medida-confundida' : 'vocabulario-confundido');
  const opcion = (t, ok) => ({ texto: sentido === 'en_es' ? t.es : t.en, id: t.id, correcta: ok, error: ok ? null : error(t) });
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
// Cada consigna es { id, fam, en, es } con los datos del ítem `d` (unos datos sueltos y uno de sus valores, `v`).
// Una consigna y las falsas comparten los datos.

const lista = d => d.datos.join(', ');

export const CONSIGNAS = [
  { id: 'media', fam: 'media', en: d => `Find the mean of the data ${lista(d)}.`, es: d => `Halla la media de los datos ${lista(d)}.` },
  { id: 'mediana', fam: 'mediana', en: d => `Find the median of the data ${lista(d)}.`, es: d => `Halla la mediana de los datos ${lista(d)}.` },
  { id: 'moda', fam: 'moda', en: d => `Find the mode of the data ${lista(d)}.`, es: d => `Halla la moda de los datos ${lista(d)}.` },
  { id: 'recorrido', fam: 'recorrido', en: d => `Find the range of the data ${lista(d)}.`, es: d => `Halla el recorrido de los datos ${lista(d)}.` },
  { id: 'cuartil', fam: 'cuartil', en: d => `Find the first quartile of the data ${lista(d)}.`, es: d => `Halla el primer cuartil de los datos ${lista(d)}.` },
  { id: 'tabla', fam: 'tabla', en: d => `Make a frequency table of the data ${lista(d)}.`, es: d => `Haz una tabla de frecuencias de los datos ${lista(d)}.` },
  { id: 'barras', fam: 'barras', en: d => `Draw a bar chart of the data ${lista(d)}.`, es: d => `Dibuja un diagrama de barras con los datos ${lista(d)}.` },
  { id: 'sectores', fam: 'sectores', en: d => `Work out the angle of the sector of the value ${d.v} in the data ${lista(d)}.`, es: d => `Calcula el ángulo del sector del valor ${d.v} en los datos ${lista(d)}.` },
  { id: 'relativa', fam: 'relativa', en: d => `Work out the relative frequency of the value ${d.v} in the data ${lista(d)}.`, es: d => `Calcula la frecuencia relativa del valor ${d.v} en los datos ${lista(d)}.` },
  { id: 'acumulada', fam: 'acumulada', en: () => 'Complete the cumulative frequency column of the table.', es: () => 'Completa la columna de frecuencias acumuladas de la tabla.' },
  { id: 'atipico', fam: 'atipico', en: d => `Say whether there is an outlier in the data ${lista(d)}.`, es: d => `Indica si hay algún dato atípico en los datos ${lista(d)}.` },
  { id: 'hoja', fam: 'hoja', en: d => `Use a spreadsheet to find the mean of the data ${lista(d)}.`, es: d => `Usa una hoja de cálculo para hallar la media de los datos ${lista(d)}.` },
];

function datosConsigna(rng) {
  const n = entre(rng, 7, 9);
  const datos = Array.from({ length: n }, () => entre(rng, 1, 12));
  if (new Set(datos).size < 4) return null;
  return { datos, v: rng.elegir(datos) };
}

function generar3Bruto(rng, sesion) {
  const d = datosConsigna(rng);
  if (!d) return null;
  const buena = rng.elegir(CONSIGNAS.filter(c => c.id !== 'hoja' || rng.azar() < 0.5));
  const malas = [];
  const sinBuenaFam = c => c.fam !== buena.fam && !(buena.id === 'hoja' && c.id === 'media') && !(c.id === 'hoja' && buena.id === 'media');
  for (const c of rng.barajar(CONSIGNAS)) {
    if (malas.length === 3) break;
    if (!sinBuenaFam(c) || malas.some(m => m.fam === c.fam)) continue;
    malas.push(c);
  }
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
// Cada frase lleva su palabra buena y tres que no encajan. Las malas se han comprobado una a una (regla de oro): con cada una
// la frase es falsa o no tiene sentido. Ninguna frase lleva «a/an» pegado al hueco (delataría la palabra).

const PALABRAS = {
  mode: 'la moda', median: 'la mediana', mean: 'la media', range: 'el recorrido', quartile: 'el cuartil', outlier: 'el dato atípico',
  sample: 'la muestra', population: 'la población', survey: 'la encuesta', bias: 'el sesgo', table: 'la tabla', midpoint: 'la marca de clase',
  absolute: 'absoluta', relative: 'relativa', cumulative: 'acumulada', qualitative: 'cualitativa', discrete: 'discreta', continuous: 'continua',
  categorical: 'categórica (otra forma de decir cualitativa)', chart: 'el gráfico', angle: 'el ángulo', total: 'el total', 'one hundred': 'cien',
  ten: 'diez', 'one thousand': 'mil', fifty: 'cincuenta', bar: 'de barras', pie: 'de sectores', interval: 'el intervalo', spreadsheet: 'la hoja de cálculo',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const FRASES = [
  { id: 'moda', en: () => 'The ___ of a set of data is the value that appears most often.', ok: 'mode', no: ['mean', 'median', 'range'] },
  { id: 'mediana', en: () => 'To find the ___, we put the data in order and take the middle one.', ok: 'median', no: ['mode', 'range', 'mean'] },
  { id: 'media', en: () => 'To find the ___, we add all the data and divide by how many there are.', ok: 'mean', no: ['mode', 'median', 'range'] },
  { id: 'recorrido', en: () => 'The ___ is the largest value minus the smallest value.', ok: 'range', no: ['mean', 'mode', 'median'] },
  { id: 'cuartil', en: () => 'The first ___ leaves one quarter of the ordered data below it.', ok: 'quartile', no: ['mean', 'mode', 'range'] },
  { id: 'atipico', en: () => 'The word for a value very far from the rest of the data is ___.', ok: 'outlier', no: ['mean', 'mode', 'range'] },
  { id: 'muestra', en: () => 'A ___ is a part of the population that we study.', ok: 'sample', no: ['mode', 'survey', 'outlier'] },
  { id: 'poblacion', en: () => 'The ___ is the whole group of individuals that we want to know about.', ok: 'population', no: ['median', 'table', 'range'] },
  { id: 'absoluta', en: () => 'The ___ frequency of a value is the number of times it appears.', ok: 'absolute', no: ['cumulative', 'relative', 'mean'] },
  { id: 'acumulada', en: () => 'The ___ frequency adds up the frequencies of the values up to a given one.', ok: 'cumulative', no: ['absolute', 'relative', 'population'] },
  { id: 'porcentaje', en: () => 'To get the percentage, we multiply the relative frequency by ___.', ok: 'one hundred', no: ['ten', 'one thousand', 'fifty'] },
  { id: 'cualitativa', en: () => 'If the variable is “eye colour”, it is a ___ variable.', ok: 'qualitative', no: ['discrete', 'continuous', 'numerical'] },
  { id: 'continua', en: () => 'The height of a person can take any value in an interval, so it is a ___ variable.', ok: 'continuous', no: ['qualitative', 'discrete', 'categorical'] },
  { id: 'discreta', en: () => 'The number of siblings can only be 0, 1, 2, 3…, so it is a ___ variable.', ok: 'discrete', no: ['qualitative', 'continuous', 'categorical'] },
  { id: 'marca', en: d => `The class midpoint of the interval from ${d.a} to ${d.a + 10} is ___.`, ok: d => palabras(d.a + 5), no: d => [palabras(d.a), palabras(d.a + 10), palabras(2 * d.a + 10)] },
  { id: 'total', en: () => 'In a frequency table, the sum of all the absolute frequencies is the ___.', ok: 'total', no: ['mean', 'range', 'midpoint'] },
  { id: 'sectores', en: () => 'To draw a pie chart, we work out the ___ of each sector.', ok: 'angle', no: ['range', 'median', 'mode'] },
  { id: 'encuesta', en: () => 'We ask the same questions to a group of people. This is called a ___.', ok: 'survey', no: ['mean', 'table', 'range'] },
  { id: 'sesgo', en: () => 'If the sample does not represent the population, the results have ___.', ok: 'bias', no: ['range', 'mean', 'angle'] },
  { id: 'barras', en: () => 'In a bar ___, the height of each bar shows the frequency.', ok: 'chart', no: ['table', 'sample', 'survey'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const f = rng.elegir(FRASES);
  const d = { a: 10 * entre(rng, 1, 4) };
  const ok = typeof f.ok === 'function' ? f.ok(d) : f.ok;
  const no = typeof f.no === 'function' ? f.no(d) : f.no;
  const opciones = rng.barajar([
    { texto: ok, correcta: true, error: null },
    ...no.map(p => ({ texto: p, correcta: false, error: 'palabra-que-no-encaja' })),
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
