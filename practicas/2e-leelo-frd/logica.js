// Práctica de 2.º «Léelo en inglés» del tema Fracciones y decimales (`2e-leelo-frd`, ficha 67 del reparto P2E, destreza 2E-FRD-31):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-frd.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        un porcentaje, un decimal, un decimal periódico, una fracción o un número mixto y cuatro lecturas (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro tareas en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada:
// { texto, correcta, error }. Los textos de las instrucciones y los por qué están en `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Aquí todas las opciones de una pregunta de
// lectura usan el mismo estilo («percent», «fifths», «point … recurring») y describen un VALOR distinto (se comparan por valor).
// Convenio de los decimales periódicos (se dice en la introducción): la última cifra que se dice antes de «recurring» es la que
// se repite (0,1666… = «zero point one six recurring»); los periodos de más de una cifra no se preguntan porque la lectura
// inglesa es ambigua.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const NBSP = ' ';
export const BARRA = '̅'; // U+0305: la rayita sobre la cifra que se repite (en pantalla se dibuja con .periodo)

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'numerador-denominador': { nombre: P('Ha cambiado el numerador y el denominador', 'Swapped the numerator and the denominator') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'decimales-mal-colocados': { nombre: P('Ha puesto mal los ceros después de la coma (0,75 no es 0,075)', 'Misplaced the zeros after the point (0.75 is not 0.075)') },
  'sin-periodo': { nombre: P('Ha leído un decimal exacto donde había un periodo (o al revés)', 'Read a terminating decimal where there was a recurring digit (or the other way round)') },
  'entero-y-numerador': { nombre: P('Ha cambiado la parte entera y el numerador del número mixto', 'Swapped the whole part and the numerator of the mixed number') },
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
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const coma = s => String(s).replace('.', ',');

/** La notación con la rayita del periodo como HTML (igual que `2e-decimales-periodicos`). */
export const htmlNota = s => s.replace(new RegExp(`(\\d)${BARRA}`, 'g'), '<span class="periodo">$1</span>');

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
/** Denominadores que sabemos leer: [singular, plural]. */
export const DENOM = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'],
  7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 11: ['eleventh', 'elevenths'],
  12: ['twelfth', 'twelfths'],
};
const DENOMS = Object.keys(DENOM).map(Number);
const ordEn = (n, d) => DENOM[d][n > 1 ? 1 : 0];

// --- Ej. 2: las cinco formas que se leen -----------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, valor, valido, candidatos }: una tupla de enteros, su notación, su lectura, su valor (una
// fracción irreducible «a/b», para comparar por valor) y las tuplas falsas con su error.

const racional = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const enRango = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const sep = idioma => (idioma === 'en' ? '.' : ',');

export const FORMAS = {
  porcentaje: {
    gen: rng => [entre(rng, 2, 98)],
    nota: ([p], idioma) => `${p}${idioma === 'en' ? '' : NBSP}%`,
    lee: ([p]) => `${palabras(p)} percent`,
    valor: ([p]) => racional(p, 100),
    valido: ([p]) => enRango(p, 1, 99),
    candidatos: ([p], rng) => {
      const lista = [
        { t: [masMenos(rng, p, [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [masMenos(rng, p, [-5, -3, 3, 5])], error: 'otro-numero' },
      ];
      if (teenDe(p)) lista.push({ t: [teenDe(p)], error: 'teen-ty' });
      if (cifrasDe(p)) lista.push({ t: [cifrasDe(p)], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  decimal: {
    // [parte entera, ...cifras decimales]; la última cifra no es 0 (0,70 se escribiría 0,7)
    gen: rng => {
      const e = entre(rng, 0, 19), k = entre(rng, 1, 2);
      const ds = Array.from({ length: k }, () => entre(rng, 0, 9));
      return ds[k - 1] === 0 ? null : [e, ...ds];
    },
    nota: ([e, ...ds], idioma) => `${e}${sep(idioma)}${ds.join('')}`,
    lee: ([e, ...ds]) => `${palabras(e)} point ${ds.map(x => UNIDADES[x]).join(' ')}`,
    valor: ([e, ...ds]) => { const den = 10 ** ds.length; return racional(e * den + Number(ds.join('')), den); },
    valido: ([e, ...ds]) => enRango(e, 0, 99) && ds.length >= 1 && ds.length <= 3 && ds.every(x => enRango(x, 0, 9)) && ds[ds.length - 1] !== 0,
    candidatos: ([e, ...ds], rng) => {
      const k = ds.length;
      const lista = [
        { t: [e, ...ds.slice(0, -1), masMenos(rng, ds[k - 1], [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [masMenos(rng, e, [-2, -1, 1, 2]), ...ds], error: 'otro-numero' },
        { t: [e, 0, ...ds], error: 'decimales-mal-colocados' },
      ];
      if (k === 2) {
        lista.push({ t: [e, ds[1], ds[0]], error: 'cifras-cambiadas' });
        lista.push({ t: [e, masMenos(rng, ds[0], [-2, -1, 1, 2]), ds[1]], error: 'otro-numero' });
        if (ds[0] === 0) lista.push({ t: [e, ds[1]], error: 'decimales-mal-colocados' });
      }
      if (teenDe(e)) lista.push({ t: [teenDe(e), ...ds], error: 'teen-ty' });
      if (cifrasDe(e)) lista.push({ t: [cifrasDe(e), ...ds], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  periodico: {
    // [parte entera, 1 si es periódico, ...cifras]; la última cifra se repite y es de 1 a 8 y distinta de la anterior
    gen: rng => {
      const e = entre(rng, 0, 19), k = entre(rng, 1, 3);
      const ds = Array.from({ length: k }, () => entre(rng, 0, 9));
      ds[k - 1] = entre(rng, 1, 8);
      return k > 1 && ds[k - 2] === ds[k - 1] ? null : [e, 1, ...ds];
    },
    nota: ([e, rec, ...ds], idioma) => `${e}${sep(idioma)}${ds.slice(0, -1).join('')}${ds[ds.length - 1]}${rec ? BARRA : ''}`,
    lee: ([e, rec, ...ds]) => `${palabras(e)} point ${ds.map(x => UNIDADES[x]).join(' ')}${rec ? ' recurring' : ''}`,
    valor: ([e, rec, ...ds]) => {
      const k = ds.length;
      if (!rec) { const den = 10 ** k; return racional(e * den + Number(ds.join('')), den); }
      const m = 10 ** (k - 1), A = k > 1 ? Number(ds.slice(0, -1).join('')) : 0, r = ds[k - 1];
      return racional(e * 9 * m + 9 * A + r, 9 * m);
    },
    valido: ([e, rec, ...ds]) => enRango(e, 0, 99) && (rec === 0 || rec === 1) && ds.length >= 1 && ds.length <= 3 && ds.every(x => enRango(x, 0, 9))
      && enRango(ds[ds.length - 1], 1, 8) && (!rec || ds.length === 1 || ds[ds.length - 2] !== ds[ds.length - 1]),
    candidatos: ([e, rec, ...ds], rng) => {
      const k = ds.length;
      const lista = [
        { t: [e, 1, ...ds.slice(0, -1), masMenos(rng, ds[k - 1], [-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [masMenos(rng, e, [-2, -1, 1, 2]), 1, ...ds], error: 'otro-numero' },
        { t: [e, 0, ...ds], error: 'sin-periodo' },
      ];
      if (k >= 2) {
        lista.push({ t: [e, 1, ...ds.slice(0, -2), ds[k - 1], ds[k - 2]], error: 'cifras-cambiadas' });
        lista.push({ t: [e, 1, ...ds.slice(0, -2), masMenos(rng, ds[k - 2], [-2, -1, 1, 2]), ds[k - 1]], error: 'otro-numero' });
      }
      if (teenDe(e)) lista.push({ t: [teenDe(e), 1, ...ds], error: 'teen-ty' });
      if (cifrasDe(e)) lista.push({ t: [cifrasDe(e), 1, ...ds], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  fraccion: {
    gen: rng => {
      const d = rng.elegir(DENOMS);
      const n = rng.azar() < 0.6 ? entre(rng, 1, d - 1) : entre(rng, d + 1, Math.min(24, 2 * d + 4));
      return gcd(n, d) === 1 ? [n, d] : null;
    },
    nota: ([n, d]) => `${n}/${d}`,
    lee: ([n, d]) => `${palabras(n)} ${ordEn(n, d)}`,
    valor: ([n, d]) => racional(n, d),
    valido: ([n, d]) => enRango(n, 1, 99) && n !== d && d in DENOM,
    candidatos: ([n, d], rng) => {
      const lista = [
        { t: [masMenos(rng, n, [-2, -1, 1, 2]), d], error: 'otro-numero' },
        { t: [n, rng.elegir(DENOMS)], error: 'otro-numero' },
        { t: [n, masMenos(rng, d, [-1, 1, 2])], error: 'otro-numero' },
      ];
      if (n in DENOM) lista.push({ t: [d, n], error: 'numerador-denominador' });
      if (teenDe(n)) lista.push({ t: [teenDe(n), d], error: 'teen-ty' });
      if (cifrasDe(n)) lista.push({ t: [cifrasDe(n), d], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  mixto: {
    gen: rng => {
      const d = rng.elegir(DENOMS.filter(x => x >= 3)), n = entre(rng, 1, d - 1), w = entre(rng, 1, 9);
      return gcd(n, d) === 1 ? [w, n, d] : null;
    },
    nota: ([w, n, d]) => `${w} ${n}/${d}`,
    lee: ([w, n, d]) => `${palabras(w)} and ${palabras(n)} ${ordEn(n, d)}`,
    valor: ([w, n, d]) => racional(w * d + n, d),
    valido: ([w, n, d]) => enRango(w, 1, 99) && d in DENOM && enRango(n, 1, d - 1),
    candidatos: ([w, n, d], rng) => [
      { t: [masMenos(rng, w, [-2, -1, 1, 2]), n, d], error: 'otro-numero' },
      { t: [w, masMenos(rng, n, [-2, -1, 1, 2]), d], error: 'otro-numero' },
      { t: [w, n, rng.elegir(DENOMS)], error: 'otro-numero' },
      { t: [w, n, masMenos(rng, d, [-1, 1, 2])], error: 'otro-numero' },
      { t: [n, w, d], error: 'entero-y-numerador' },
    ],
  },
};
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
  const idioma = idiomaDe(sesion);
  const forma = rng.elegir(TIPOS_FORMA);
  const sentido = rng.elegir(['lee', 'escribe']);
  const F = FORMAS[forma];
  const t = F.gen(rng);
  if (!t) return null;
  const malas = falsas(rng, forma, t);
  if (!malas) return null;
  const opcion = (tp, error) => ({ texto: sentido === 'lee' ? F.lee(tp) : F.nota(tp, idioma), tupla: tp, error });
  const opciones = rng.barajar([opcion(t, null), ...malas.map(m => opcion(m.t, m.error))]).map(o => ({ ...o, correcta: o.error === null }));
  return {
    plantilla: `${forma}-${sentido}`, forma, sentido, tupla: t,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${forma}`,
    notacion: sentido === 'lee' ? `<p class="ecuacion">${htmlNota(F.nota(t, idioma))}</p>` : `<p class="texto-en" lang="en">${F.lee(t)}</p>`,
    opciones, idioma,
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
  T('numerator', 'el numerador (el número de arriba de una fracción)', 'num'),
  T('denominator', 'el denominador (el número de abajo de una fracción: en cuántas partes iguales se divide el todo)', 'den'),
  T('common denominator', 'el denominador común (un mismo denominador para varias fracciones)', 'den'),
  T('reciprocal', 'la fracción inversa (la que se obtiene al intercambiar numerador y denominador)', ['num', 'den', 'inversa']),
  T('fraction', 'la fracción (una o varias partes iguales de un todo, escrita como a/b)', 'frac'),
  T('proper fraction', 'la fracción propia (su numerador es menor que su denominador)', 'frac'),
  T('improper fraction', 'la fracción impropia (su numerador es mayor que su denominador)', 'frac'),
  T('mixed number', 'el número mixto (una parte entera y una fracción, como 2 1/3)', 'frac'),
  T('equivalent fractions', 'las fracciones equivalentes (fracciones distintas que valen lo mismo)', 'equiv'),
  T('simplify', 'simplificar (dividir numerador y denominador entre un mismo número)', 'simpl'),
  T('lowest terms', 'irreducible (una fracción que ya no se puede simplificar más)', 'simpl'),
  T('decimal', 'el número decimal (tiene una parte entera y una parte decimal, separadas por la coma)', 'dec'),
  T('terminating decimal', 'el decimal exacto (tiene un número finito de cifras decimales)', 'dec'),
  T('recurring decimal', 'el decimal periódico (una o varias cifras se repiten sin fin)', 'dec'),
  T('decimal place', 'el orden decimal (la posición de una cifra detrás de la coma: décimas, centésimas…)', 'lugar'),
  T('round', 'redondear (cambiar un número por el más cercano que tiene menos cifras)', 'aprox'),
  T('truncate', 'truncar (cortar las cifras que sobran sin cambiar las que se quedan)', 'aprox'),
  T('approximation', 'la aproximación (un valor cercano al valor exacto, pero no igual)', ['aprox', 'error']),
  T('absolute error', 'el error absoluto (la diferencia entre el valor exacto y la aproximación)', 'error'),
  T('relative error', 'el error relativo (el error absoluto dividido entre el valor exacto)', 'error'),
  T('percentage', 'el porcentaje (una fracción con denominador 100)', 'pct'),
  T('integer', 'el número entero (positivo, negativo o cero)', 'entero'),
  T('number line', 'la recta numérica (una recta donde se sitúan los números en orden)', 'recta'),
  T('power', 'la potencia (un número multiplicado por sí mismo varias veces)', 'pot'),
  T('brackets', 'los paréntesis (indican qué operación se hace primero)', 'jer'),
  T('order of operations', 'la jerarquía de las operaciones (el orden en que se hacen las operaciones de un cálculo)', 'jer'),
  T('less than', 'menor que (está más a la izquierda en la recta numérica)', 'orden'),
  T('greater than', 'mayor que (está más a la derecha en la recta numérica)', 'orden'),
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
  const par = (a, b) => ['numerator', 'denominator'].includes(a.id) && ['numerator', 'denominator'].includes(b.id);
  const error = t => (par(bueno, t) ? 'numerador-denominador' : 'vocabulario-confundido');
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
// Cada consigna es { id, tipos, en, es }; `tipos` dice con qué clase de datos tiene sentido. Una consigna y las falsas
// comparten los datos (las cuatro opciones son tareas distintas sobre los mismos números).
//   F fracción impropia reducible (14/6)   G número mixto (2 3/5)   D4 decimal con cuatro cifras (3,4762)
//   D2 decimal con dos cifras (0,35)        L tres fracciones        P dos fracciones      Q fracción propia y una cantidad

const val = d => d.x ?? d.obj;
const valEs = d => coma(val(d));
const lista = d => d.fs.join(', ');

export const CONSIGNAS = [
  { id: 'simplifica', tipos: ['F'], en: d => `Simplify ${d.obj}.`, es: d => `Simplifica ${d.obj}.` },
  { id: 'mixto', tipos: ['F'], en: d => `Write ${d.obj} as a mixed number.`, es: d => `Escribe ${d.obj} como número mixto.` },
  { id: 'inversa', tipos: ['F', 'Q'], en: d => `Find the reciprocal of ${d.obj}.`, es: d => `Halla la fracción inversa de ${d.obj}.` },
  { id: 'numerador', tipos: ['F'], en: d => `Write down the numerator of ${d.obj}.`, es: d => `Escribe el numerador de ${d.obj}.` },
  { id: 'denominador', tipos: ['F'], en: d => `Write down the denominator of ${d.obj}.`, es: d => `Escribe el denominador de ${d.obj}.` },
  { id: 'clasifica', tipos: ['F'], en: d => `Say whether ${d.obj} is a proper or an improper fraction.`, es: d => `Indica si ${d.obj} es una fracción propia o impropia.` },
  { id: 'decimal', tipos: ['F', 'G', 'Q'], en: d => `Write ${d.obj} as a decimal.`, es: d => `Escribe ${d.obj} como número decimal.` },
  { id: 'impropia', tipos: ['G'], en: d => `Write ${d.obj} as an improper fraction.`, es: d => `Escribe ${d.obj} como fracción impropia.` },
  { id: 'entero-mas-proximo', tipos: ['G'], en: d => `Round ${d.obj} to the nearest whole number.`, es: d => `Redondea ${d.obj} al número entero más próximo.` },
  { id: 'parte-entera', tipos: ['G'], en: d => `Write down the whole part of ${d.obj}.`, es: d => `Escribe la parte entera de ${d.obj}.` },
  { id: 'redondea-1', tipos: ['D4', 'D2'], en: d => `Round ${d.x} to one decimal place.`, es: d => `Redondea ${valEs(d)} a un decimal.` },
  { id: 'redondea-2', tipos: ['D4'], en: d => `Round ${d.x} to two decimal places.`, es: d => `Redondea ${valEs(d)} a dos decimales.` },
  { id: 'redondea-3', tipos: ['D4'], en: d => `Round ${d.x} to three decimal places.`, es: d => `Redondea ${valEs(d)} a tres decimales.` },
  { id: 'trunca-1', tipos: ['D4', 'D2'], en: d => `Truncate ${d.x} to one decimal place.`, es: d => `Trunca ${valEs(d)} a un decimal.` },
  { id: 'trunca-2', tipos: ['D4'], en: d => `Truncate ${d.x} to two decimal places.`, es: d => `Trunca ${valEs(d)} a dos decimales.` },
  { id: 'trunca-3', tipos: ['D4'], en: d => `Truncate ${d.x} to three decimal places.`, es: d => `Trunca ${valEs(d)} a tres decimales.` },
  { id: 'fraccion', tipos: ['D2'], en: d => `Write ${d.x} as a fraction.`, es: d => `Escribe ${valEs(d)} como fracción.` },
  { id: 'porcentaje', tipos: ['D2', 'Q'], en: d => `Write ${val(d)} as a percentage.`, es: d => `Escribe ${valEs(d)} como porcentaje.` },
  { id: 'ascendente', tipos: ['L'], en: d => `Order these fractions from least to greatest: ${lista(d)}.`, es: d => `Ordena estas fracciones de menor a mayor: ${lista(d)}.` },
  { id: 'descendente', tipos: ['L'], en: d => `Order these fractions from greatest to least: ${lista(d)}.`, es: d => `Ordena estas fracciones de mayor a menor: ${lista(d)}.` },
  { id: 'la-mayor', tipos: ['L'], en: d => `Find the greatest of these fractions: ${lista(d)}.`, es: d => `Halla la mayor de estas fracciones: ${lista(d)}.` },
  { id: 'la-menor', tipos: ['L'], en: d => `Find the smallest of these fractions: ${lista(d)}.`, es: d => `Halla la menor de estas fracciones: ${lista(d)}.` },
  { id: 'denominador-comun', tipos: ['L', 'P'], en: d => (d.fs ? `Find a common denominator for these fractions: ${lista(d)}.` : `Find a common denominator of ${d.a} and ${d.b}.`), es: d => (d.fs ? `Halla un denominador común de estas fracciones: ${lista(d)}.` : `Halla un denominador común de ${d.a} y ${d.b}.`) },
  { id: 'suma', tipos: ['L', 'P'], en: d => (d.fs ? `Add these fractions: ${lista(d)}.` : `Add ${d.a} and ${d.b}.`), es: d => (d.fs ? `Suma estas fracciones: ${lista(d)}.` : `Suma ${d.a} y ${d.b}.`) },
  { id: 'resta', tipos: ['P'], en: d => `Subtract ${d.b} from ${d.a}.`, es: d => `Resta ${d.b} de ${d.a}.` },
  { id: 'producto', tipos: ['P'], en: d => `Multiply ${d.a} by ${d.b}.`, es: d => `Multiplica ${d.a} por ${d.b}.` },
  { id: 'cociente', tipos: ['P'], en: d => `Divide ${d.a} by ${d.b}.`, es: d => `Divide ${d.a} entre ${d.b}.` },
  { id: 'compara', tipos: ['P'], en: d => `Compare ${d.a} and ${d.b}.`, es: d => `Compara ${d.a} y ${d.b}.` },
  { id: 'de-cantidad', tipos: ['Q'], en: d => `Work out ${d.obj} of ${d.m}.`, es: d => `Calcula ${d.obj} de ${d.m}.` },
  { id: 'recta', tipos: ['Q'], en: d => `Place ${d.obj} on the number line.`, es: d => `Sitúa ${d.obj} en la recta numérica.` },
  { id: 'cuadrado', tipos: ['Q'], en: d => `Work out the square of ${d.obj}.`, es: d => `Calcula el cuadrado de ${d.obj}.` },
];
export const TIPOS_DATOS = ['F', 'G', 'D4', 'D2', 'L', 'P', 'Q'];

const fraccionPropia = (rng, dens) => {
  const d = rng.elegir(dens), n = entre(rng, 1, d - 1);
  return gcd(n, d) === 1 ? { n, d } : null;
};
const txt = f => `${f.n}/${f.d}`;
const DENS_CONSIGNA = [2, 3, 4, 5, 6, 8, 10, 12];

/** Datos de un ítem de la consigna; null si no salen bien (se reintenta). */
function datosConsigna(rng, tipo) {
  if (tipo === 'F') {
    const d0 = entre(rng, 2, 6), n0 = d0 + entre(rng, 1, 2 * d0), k = entre(rng, 2, 3);
    if (gcd(n0, d0) !== 1 || n0 * k > 40) return null;
    return { tipo, obj: `${n0 * k}/${d0 * k}` };
  }
  if (tipo === 'G') {
    const f = fraccionPropia(rng, [3, 4, 5, 6, 7, 8, 9, 10]);
    return f && { tipo, obj: `${entre(rng, 1, 9)} ${txt(f)}` };
  }
  if (tipo === 'D4') {
    const ds = Array.from({ length: 4 }, () => entre(rng, 0, 9));
    if (ds[3] === 0) return null;
    return { tipo, x: `${entre(rng, 0, 19)}.${ds.join('')}` };
  }
  if (tipo === 'D2') {
    const ds = [entre(rng, 0, 9), entre(rng, 1, 9)];
    return { tipo, x: `${entre(rng, 0, 9)}.${ds.join('')}` };
  }
  if (tipo === 'L') {
    const fs = [0, 1, 2].map(() => fraccionPropia(rng, DENS_CONSIGNA));
    if (fs.some(f => !f) || new Set(fs.map(f => f.n / f.d)).size < 3) return null;
    return { tipo, fs: fs.map(txt) };
  }
  if (tipo === 'P') {
    const a = fraccionPropia(rng, DENS_CONSIGNA), b = fraccionPropia(rng, DENS_CONSIGNA);
    return a && b && a.n / a.d !== b.n / b.d ? { tipo, a: txt(a), b: txt(b) } : null;
  }
  const f = fraccionPropia(rng, [2, 3, 4, 5, 6, 8, 10]);
  return f && { tipo, obj: txt(f), m: f.d * entre(rng, 2, 12) };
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
// Cada frase lleva su palabra buena y tres que no encajan. Las malas se han comprobado una a una (regla de oro): con cada una
// la frase es falsa o no tiene sentido. Ninguna frase lleva «a/an» pegado al hueco con palabras que delaten (el test lo comprueba).

const PALABRAS = {
  numerator: 'el numerador', denominator: 'el denominador', simplify: 'simplificar', improper: 'impropia', proper: 'propia', mixed: 'mixto',
  equivalent: 'equivalentes', reciprocal: 'la fracción inversa', recurring: 'periódico', terminating: 'exacto (con un número finito de cifras)',
  round: 'redondear', truncate: 'truncar', decimal: 'decimal', absolute: 'absoluto', relative: 'relativo', percentage: 'el porcentaje',
  lowest: 'el más bajo (irreducible)',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const fraccionDatos = rng => { for (;;) { const n = entre(rng, 2, 12), d = entre(rng, 2, 12); if (n !== d && gcd(n, d) === 1) return { n, d }; } };
const decimalRedondeo = rng => ({ e: entre(rng, 0, 19), a: entre(rng, 0, 8), b: entre(rng, 5, 9) });

const FRASES = [
  { id: 'numerador', en: () => 'The ___ of a fraction is the number at the top.', ok: 'numerator', no: ['denominator', 'percentage', 'power'] },
  { id: 'denominador', en: () => 'The ___ of a fraction is the number at the bottom. It says into how many equal parts the whole is divided.', ok: 'denominator', no: ['numerator', 'decimal', 'percentage'] },
  { id: 'numerador-dato', datos: fraccionDatos, en: d => `In the fraction ${d.n}/${d.d}, the ___ is ${d.n}.`, ok: 'numerator', no: ['denominator', 'reciprocal', 'decimal'] },
  { id: 'denominador-dato', datos: fraccionDatos, en: d => `In the fraction ${d.n}/${d.d}, the ___ is ${d.d}.`, ok: 'denominator', no: ['numerator', 'reciprocal', 'decimal'] },
  { id: 'simplificar', en: () => 'To ___ a fraction, we divide the numerator and the denominator by the same number.', ok: 'simplify', no: ['round', 'truncate', 'compare'] },
  { id: 'impropia', en: () => 'A fraction is ___ if the numerator is greater than the denominator.', ok: 'improper', no: ['proper', 'recurring', 'terminating'] },
  { id: 'propia', en: () => 'A fraction is ___ if the numerator is smaller than the denominator.', ok: 'proper', no: ['improper', 'recurring', 'equivalent'] },
  { id: 'mixto', datos: rng => { for (;;) { const d = entre(rng, 2, 9), n = entre(rng, d + 1, 3 * d); if (gcd(n, d) === 1) return { n, d }; } },
    en: d => `To write ${d.n}/${d.d} as a ___ number, we divide ${d.n} by ${d.d}.`, ok: 'mixed', no: ['whole', 'prime', 'negative'] },
  { id: 'equivalentes', datos: rng => { for (;;) { const d = entre(rng, 3, 9), n = entre(rng, 1, d - 1); if (gcd(n, d) === 1) return { n, d, k: entre(rng, 2, 4) }; } },
    en: d => `The fractions ${d.n}/${d.d} and ${d.n * d.k}/${d.d * d.k} are ___ because they have the same value.`, ok: 'equivalent', no: ['recurring', 'reciprocal', 'mixed'] },
  { id: 'inversa', datos: fraccionDatos, en: d => `The ___ of ${d.n}/${d.d} is ${d.d}/${d.n}.`, ok: 'reciprocal', no: ['numerator', 'denominator', 'decimal'] },
  { id: 'periodico', datos: rng => ({ r: entre(rng, 1, 8) }), en: d => `The decimal 0.${d.r}${d.r}${d.r}… repeats the same digit again and again, so it is a ___ decimal.`, ok: 'recurring', no: ['terminating', 'negative', 'proper'] },
  { id: 'periodico-def', en: () => 'A ___ decimal has a digit, or a group of digits, that repeats for ever.', ok: 'recurring', no: ['terminating', 'negative', 'proper'] },
  { id: 'exacto', datos: rng => ({ a: entre(rng, 1, 9), b: entre(rng, 1, 9) }), en: d => `The decimal 0.${d.a}${d.b} has only two digits after the point, so it is a ___ decimal.`, ok: 'terminating', no: ['recurring', 'negative', 'proper'] },
  { id: 'redondear', datos: decimalRedondeo, en: d => `If we ___ ${d.e}.${d.a}${d.b} to one decimal place, we get ${d.e}.${d.a + 1}.`, ok: 'round', no: ['truncate', 'simplify', 'compare'] },
  { id: 'truncar', datos: decimalRedondeo, en: d => `If we ___ ${d.e}.${d.a}${d.b} to one decimal place, we get ${d.e}.${d.a}.`, ok: 'truncate', no: ['round', 'simplify', 'compare'] },
  { id: 'lugares', datos: rng => ({ e: entre(rng, 0, 19), a: entre(rng, 1, 9), b: entre(rng, 1, 9) }), en: d => `The number ${d.e}.${d.a}${d.b} has two ___ places.`, ok: 'decimal', no: ['recurring', 'improper', 'mixed'] },
  { id: 'absoluto', en: () => 'The ___ error is the difference between the exact value and the approximation.', ok: 'absolute', no: ['relative', 'recurring', 'improper'] },
  { id: 'relativo', en: () => 'The ___ error is the absolute error divided by the exact value.', ok: 'relative', no: ['absolute', 'recurring', 'improper'] },
  { id: 'denominador-comun', en: () => 'To add fractions with different denominators, we first write them with a common ___.', ok: 'denominator', no: ['numerator', 'decimal', 'percentage'] },
  { id: 'porcentaje', en: () => 'A ___ is a fraction with denominator 100.', ok: 'percentage', no: ['numerator', 'power', 'reciprocal'] },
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
