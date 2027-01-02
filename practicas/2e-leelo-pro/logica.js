// Práctica de 2.º «Léelo en inglés» del tema Proporcionalidad y porcentajes (`2e-leelo-pro`, destreza 2E-PRO-25):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-pro.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una razón, un porcentaje, un precio, una velocidad o una escala y cuatro lecturas (o al revés)
//   3. La consigna  una instrucción de examen en inglés con datos y cuatro tareas en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada:
// { texto, correcta, error }. Los textos de las instrucciones y los por qué están en `textos.js`.
//
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Todas las opciones de una pregunta de lectura
// usan el mismo estilo y describen un VALOR distinto (se comparan por valor, no por texto). Lecturas que se usan (una sola
// por cada notación, las demás variantes no se ofrecen nunca): «three to five», «thirty-five percent», «twelve point five
// percent», «twenty-four euros fifty», «sixty kilometres per hour», «one to fifty thousand».

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const NBSP = ' ';

// --- Errores con nombre (kebab-case: pasan `errorValido` de _comun/registro.js) -------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'razon-invertida': { nombre: P('Ha dado la vuelta a la razón (3 : 5 no es 5 : 3)', 'Turned the ratio round (3:5 is not 5:3)') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'orden-de-magnitud': { nombre: P('Ha leído un número diez veces mayor o menor (150 no es 15)', 'Read a number ten times bigger or smaller (150 is not 15)') },
  'decimales-mal-colocados': { nombre: P('Ha puesto mal los ceros después de la coma (0,75 no es 0,075)', 'Misplaced the zeros after the point (0.75 is not 0.075)') },
  'euros-y-centimos': { nombre: P('Ha cambiado los euros y los céntimos (24,50 € no es 50,24 €)', 'Swapped the euros and the cents (€24.50 is not €50.24)') },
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
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const esN = s => String(s).replace('.', ',');
/** Dinero en céntimos → «3» o «1.80» (con punto, como se escribe en inglés). */
const dinero = c => (c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(2));
const agrupa = (n, sep) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
/** Miles: en inglés con coma desde 1000; en español con espacio duro desde 10 000 (la RAE no separa los de cuatro cifras). */
export const miles = (n, idioma) => (idioma === 'en' ? (n >= 1000 ? agrupa(n, ',') : String(n)) : (n >= 10000 ? agrupa(n, NBSP) : String(n)));

// --- Cantidades en inglés (0 a 1 000 000) -------------------------------------------------------------------

const UNIDADES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DECENAS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 0-1 000 000 en inglés (británico): «one hundred and five», «two hundred and fifty thousand», «one thousand and five». */
export const palabras = n => {
  if (!Number.isInteger(n) || n < 0 || n > 1000000) throw new RangeError(`palabras(${n})`);
  if (n < 20) return UNIDADES[n];
  if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? `-${UNIDADES[n % 10]}` : '');
  if (n < 1000) { const r = n % 100; return `${UNIDADES[Math.floor(n / 100)]} hundred${r ? ` and ${palabras(r)}` : ''}`; }
  if (n < 1000000) {
    const r = n % 1000;
    return `${palabras(Math.floor(n / 1000))} thousand${r ? (r < 100 ? ` and ${palabras(r)}` : ` ${palabras(r)}`) : ''}`;
  }
  return 'one million';
};
const digitos = ds => ds.map(x => UNIDADES[x]).join(' ');
const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const invertir2 = u => Number(String(u).padStart(2, '0').split('').reverse().join(''));

/** Números falsos parecidos a n, cada uno con su error. El generador los filtra con `valido`. */
function numCands(n, rng) {
  const l = [
    { n: n + rng.elegir([-2, -1, 1, 2]), error: 'otro-numero' },
    { n: n + rng.elegir([-10, -5, -3, 3, 5, 10]), error: 'otro-numero' },
  ];
  const u = n % 100, base = n - u;
  const t = teenDe(u);
  if (t) l.push({ n: base + t, error: 'teen-ty' });
  if (u >= 10 && u % 11 !== 0 && (u % 10 !== 0 || n >= 100)) l.push({ n: base + invertir2(u), error: 'cifras-cambiadas' });
  if (n % 10 === 0 && n <= 50) l.push({ n: n * 10, error: 'orden-de-magnitud' });
  if (n % 10 === 0 && n >= 100) l.push({ n: n / 10, error: 'orden-de-magnitud' });
  return l;
}

// --- Ej. 2: las seis formas que se leen -----------------------------------------------------------------------------
// Una «forma» es { gen, nota, lee, valor, valido, candidatos }: una tupla de enteros, su notación, su lectura, su valor (un
// texto, para comparar por valor) y las tuplas falsas con su error.

const enRango = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const sep = idioma => (idioma === 'en' ? '.' : ',');
const racional = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const CENTIMOS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99];
/** Escalas creíbles: planos (1:50 a 1:1000) y mapas (1:5000 a 1:1 000 000). */
export const ESCALAS = [50, 100, 200, 250, 500, 1000, 5000, 10000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000];
export const COTAS = { razon: [1, 99], porcentaje: [1, 500], velocidad: [10, 130], euros: [1, 999], centimos: [10, 99] };

export const FORMAS = {
  razon: {
    gen: rng => { const t = rng.azar() < 0.8 ? 10 : 19; const a = entre(rng, 1, t), b = entre(rng, 1, t); return a === b ? null : [a, b]; },
    nota: ([a, b]) => `${a}:${b}`,
    lee: ([a, b]) => `${palabras(a)} to ${palabras(b)}`,
    valor: ([a, b]) => racional(a, b),
    valido: ([a, b]) => enRango(a, 1, 99) && enRango(b, 1, 99) && a !== b,
    candidatos: ([a, b], rng) => [
      { t: [b, a], error: 'razon-invertida' },
      ...numCands(a, rng).map(c => ({ t: [c.n, b], error: c.error })),
      ...numCands(b, rng).map(c => ({ t: [a, c.n], error: c.error })),
    ],
  },
  porcentaje: {
    // 2 a 98 (70 %) o de 105 a 500 de cinco en cinco
    gen: rng => [rng.azar() < 0.7 ? entre(rng, 2, 98) : 5 * entre(rng, 21, 100)],
    nota: ([p], idioma) => `${p}${idioma === 'en' ? '' : NBSP}%`,
    lee: ([p]) => `${palabras(p)} percent`,
    valor: ([p]) => String(p),
    valido: ([p]) => enRango(p, 1, 500),
    candidatos: ([p], rng) => numCands(p, rng).map(c => ({ t: [c.n], error: c.error })),
  },
  pdecimal: {
    // [parte entera, ...cifras decimales]: 0,5 %, 12,5 %, 3,75 %; la última cifra no es 0
    gen: rng => {
      const e = entre(rng, 0, 30), k = entre(rng, 1, 2);
      const ds = Array.from({ length: k }, () => entre(rng, 0, 9));
      return ds[k - 1] === 0 ? null : [e, ...ds];
    },
    nota: ([e, ...ds], idioma) => `${e}${sep(idioma)}${ds.join('')}${idioma === 'en' ? '' : NBSP}%`,
    lee: ([e, ...ds]) => `${palabras(e)} point ${digitos(ds)} percent`,
    valor: ([e, ...ds]) => { const den = 10 ** ds.length; return racional(e * den + Number(ds.join('')), den); },
    valido: ([e, ...ds]) => enRango(e, 0, 99) && ds.length >= 1 && ds.length <= 3 && ds.every(x => enRango(x, 0, 9)) && ds[ds.length - 1] !== 0,
    candidatos: ([e, ...ds], rng) => {
      const k = ds.length;
      const lista = [
        { t: [e, ...ds.slice(0, -1), ds[k - 1] + rng.elegir([-2, -1, 1, 2])], error: 'otro-numero' },
        { t: [e + rng.elegir([-2, -1, 1, 2]), ...ds], error: 'otro-numero' },
        { t: [e, 0, ...ds], error: 'decimales-mal-colocados' },
      ];
      if (k === 2) {
        lista.push({ t: [e, ds[1], ds[0]], error: 'cifras-cambiadas' });
        lista.push({ t: [e, ds[0] + rng.elegir([-2, -1, 1, 2]), ds[1]], error: 'otro-numero' });
        if (ds[0] === 0) lista.push({ t: [e, ds[1]], error: 'decimales-mal-colocados' });
      }
      const t = teenDe(e);
      if (t) lista.push({ t: [t, ...ds], error: 'teen-ty' });
      if (e >= 10 && e % 11 !== 0 && e % 10 !== 0) lista.push({ t: [invertir2(e), ...ds], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  precio: {
    // [euros, céntimos]: 24,50 € se lee «twenty-four euros fifty»
    gen: rng => [rng.azar() < 0.75 ? entre(rng, 1, 99) : entre(rng, 100, 999), rng.elegir(CENTIMOS)],
    nota: ([e, c], idioma) => (idioma === 'en' ? `€${e}.${c}` : `${e},${c}${NBSP}€`),
    lee: ([e, c]) => `${palabras(e)} ${e === 1 ? 'euro' : 'euros'} ${palabras(c)}`,
    valor: ([e, c]) => String(e * 100 + c),
    valido: ([e, c]) => enRango(e, 1, 999) && enRango(c, 10, 99),
    candidatos: ([e, c], rng) => {
      const lista = [
        { t: [c, e], error: 'euros-y-centimos' },
        ...numCands(e, rng).map(x => ({ t: [x.n, c], error: x.error })),
        { t: [e, c + rng.elegir([-10, -5, -1, 1, 5, 10])], error: 'otro-numero' },
      ];
      const t = teenDe(c);
      if (t) lista.push({ t: [e, t], error: 'teen-ty' });
      if (c % 11 !== 0 && c % 10 !== 0) lista.push({ t: [e, invertir2(c)], error: 'cifras-cambiadas' });
      return lista;
    },
  },
  velocidad: {
    gen: rng => [5 * entre(rng, 2, 26)],
    nota: ([v]) => `${v}${NBSP}km/h`,
    lee: ([v]) => `${palabras(v)} kilometres per hour`,
    valor: ([v]) => String(v),
    valido: ([v]) => enRango(v, 10, 130),
    candidatos: ([v], rng) => numCands(v, rng).map(c => ({ t: [c.n], error: c.error })),
  },
  escala: {
    gen: rng => [rng.elegir(ESCALAS)],
    nota: ([n], idioma) => `1:${miles(n, idioma)}`,
    lee: ([n]) => `one to ${palabras(n)}`,
    valor: ([n]) => String(n),
    valido: ([n]) => ESCALAS.includes(n),
    candidatos: ([n], rng) => [
      { t: [n * 10], error: 'orden-de-magnitud' },
      { t: [n / 10], error: 'orden-de-magnitud' },
      ...rng.barajar(ESCALAS.filter(x => x !== n)).slice(0, 4).map(x => ({ t: [x], error: x / n === 10 || n / x === 10 ? 'orden-de-magnitud' : 'otro-numero' })),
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

const T = (en, es, fam) => ({ id: en, en, es, fam: [].concat(fam) });
export const VOCABULARIO = [
  T('ratio', 'la razón (compara dos cantidades: 3 : 5)', 'razon'),
  T('proportion', 'la proporción (una igualdad entre dos razones: 2/3 = 4/6)', ['razon', 'prop']),
  T('directly proportional', 'directamente proporcional (si una magnitud se multiplica por 2, la otra también)', 'prop'),
  T('inversely proportional', 'inversamente proporcional (si una magnitud se multiplica por 2, la otra se divide entre 2)', 'prop'),
  T('constant of proportionality', 'la constante de proporcionalidad (el cociente que no cambia entre dos magnitudes directamente proporcionales)', ['prop', 'razon']),
  T('rate', 'la tasa (una cantidad por cada unidad de otra, como euros por kilo o km por hora)', 'tasa'),
  T('speed', 'la velocidad (la distancia que se recorre en cada unidad de tiempo)', 'tasa'),
  T('unit price', 'el precio unitario (lo que cuesta una sola unidad)', ['tasa', 'precio']),
  T('exchange rate', 'el tipo de cambio (cuántas unidades de una moneda se dan por una de otra)', ['tasa', 'cambio']),
  T('convert', 'convertir (pasar una cantidad a otra unidad o a otra moneda)', 'cambio'),
  T('percentage', 'el porcentaje (una cantidad expresada como partes de cada 100)', 'pct'),
  T('percent', 'por ciento (se escribe %: «35 percent» es el 35 %)', 'pct'),
  T('increase', 'el aumento (una cantidad que sube)', 'var'),
  T('decrease', 'la disminución (una cantidad que baja)', 'var'),
  T('discount', 'el descuento (lo que se rebaja del precio)', ['var', 'precio']),
  T('multiplier', 'el índice de variación (el número por el que se multiplica una cantidad: 1,15 si sube un 15 %)', ['var', 'pct']),
  T('original price', 'el precio original (el precio antes de cambiarlo)', ['precio', 'var']),
  T('final price', 'el precio final (el precio después de cambiarlo)', ['precio', 'var']),
  T('VAT', 'el IVA (el impuesto que se paga al comprar)', ['impuesto', 'precio']),
  T('tax', 'el impuesto (dinero que se paga al Estado)', 'impuesto'),
  T('scale', 'la escala (la razón entre una medida en el plano y la medida real)', ['escala', 'razon']),
  T('best value', 'la mejor compra (la oferta que sale más barata por unidad)', ['precio', 'oferta']),
  T('offer', 'la oferta (una manera de vender algo a un precio especial)', ['oferta', 'precio']),
  T('bill', 'la factura (el papel que dice cuánto hay que pagar)', 'precio'),
  T('interest', 'el interés (dinero que se gana por guardar dinero, o se paga por pedirlo prestado)', 'interes'),
  T('profit', 'el beneficio (lo que se gana: el precio de venta menos lo que costó)', ['interes', 'precio']),
  T('total', 'el total (la cantidad completa, el 100 %)', 'total'),
  T('share', 'repartir (dividir una cantidad en partes)', 'reparto'),
  T('per', 'por (en «kilómetros por hora» o «euros por kilo»)', ['tasa', 'pct']),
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
// Cada tipo de datos tiene un contexto (lo que se dice antes de la tarea) y varias tareas. Las cuatro opciones son tareas
// distintas de un mismo tipo: el alumno ve en inglés el contexto y UNA tarea, y elige cuál es en español. Todos los números
// de una opción están en el contexto o en la tarea en inglés (una tarea falsa con un número que no aparece se descartaría
// por los números). `es` da solo la tarea (sin contexto); `sinCtx` marca las tareas que se dicen enteras, sin contexto.
//   PQ porcentaje de una cantidad   VAT IVA   UP precio de un paquete   EX cambio de moneda   DP directa o inversa
//   BV dos ofertas                  SP coche  SC escala de un mapa       RM reparto en una razón

const PQ = d => ({ p: d.p, m: d.m });
export const CONTEXTOS = {
  PQ: null,
  VAT: null,
  UP: { en: d => `A pack of ${d.n} pens costs €${d.m}.`, es: d => `Un paquete de ${d.n} bolígrafos cuesta ${esN(d.m)} €.` },
  EX: { en: d => `The exchange rate is €1 = $${d.r}. A bike costs €${d.m}.`, es: d => `El tipo de cambio es 1 € = ${esN(d.r)} $. Una bici cuesta ${d.m} €.` },
  DP: { en: d => `${d.w1} workers paint a fence in ${d.t1} days. ${d.w2} workers paint it in ${d.t2} days.`, es: d => `${d.w1} obreros pintan una valla en ${d.t1} días. ${d.w2} obreros la pintan en ${d.t2} días.` },
  BV: { en: d => `Offer A: ${d.na} pens for €${d.ma}. Offer B: ${d.nb} pens for €${d.mb}.`, es: d => `Oferta A: ${d.na} bolígrafos por ${esN(d.ma)} €. Oferta B: ${d.nb} bolígrafos por ${esN(d.mb)} €.` },
  SP: { en: d => `A car travels ${d.dist} km in ${d.t} hours.`, es: d => `Un coche recorre ${d.dist} km en ${d.t} horas.` },
  SC: { en: d => `On a map with scale 1:${miles(d.N, 'en')}, two towns are ${d.c} cm apart.`, es: d => `En un mapa de escala 1:${miles(d.N, 'es')}, dos ciudades están a ${d.c} cm.` },
  RM: { en: d => `€${d.m} is shared between two people in the ratio ${d.a}:${d.b}.`, es: d => `${d.m} € se reparten entre dos personas en la razón ${d.a} : ${d.b}.` },
};
void PQ;

export const CONSIGNAS = [
  { id: 'calc', tipo: 'PQ', sinCtx: true, en: d => `Work out ${d.p}% of ${d.m}.`, es: d => `Calcula el ${d.p} % de ${d.m}.` },
  { id: 'aumenta', tipo: 'PQ', sinCtx: true, en: d => `Increase ${d.m} by ${d.p}%.`, es: d => `Aumenta ${d.m} un ${d.p} %.` },
  { id: 'disminuye', tipo: 'PQ', sinCtx: true, en: d => `Decrease ${d.m} by ${d.p}%.`, es: d => `Disminuye ${d.m} un ${d.p} %.` },
  { id: 'total-pct', tipo: 'PQ', sinCtx: true, en: d => `${d.p}% of a number is ${d.m}. Find the number.`, es: d => `El ${d.p} % de un número es ${d.m}. Calcula el número.` },
  { id: 'que-pct', tipo: 'PQ', sinCtx: true, en: d => `What percentage of ${d.m} is ${d.p}?`, es: d => `¿Qué porcentaje de ${d.m} es ${d.p}?` },

  { id: 'iva', tipo: 'VAT', sinCtx: true, en: d => `Find the VAT on €${d.m} at ${d.r}%.`, es: d => `Calcula el IVA de ${d.m} € al ${d.r} %.` },
  { id: 'con-iva', tipo: 'VAT', sinCtx: true, en: d => `Add ${d.r}% VAT to €${d.m}.`, es: d => `Suma a ${d.m} € un IVA del ${d.r} %.` },
  { id: 'sin-iva', tipo: 'VAT', sinCtx: true, en: d => `€${d.m} includes ${d.r}% VAT. Find the price without VAT.`, es: d => `${d.m} € incluye un ${d.r} % de IVA. Calcula el precio sin IVA.` },
  { id: 'iva-pagado', tipo: 'VAT', sinCtx: true, en: d => `€${d.m} includes ${d.r}% VAT. Find the VAT paid.`, es: d => `${d.m} € incluye un ${d.r} % de IVA. Calcula el IVA pagado.` },

  { id: 'precio-unitario', tipo: 'UP', en: () => 'Find the unit price.', es: () => 'Calcula el precio de cada bolígrafo.' },
  { id: 'medio-paquete', tipo: 'UP', en: () => 'Find the price of half a pack.', es: () => 'Calcula el precio de medio paquete.' },
  { id: 'dos-paquetes', tipo: 'UP', en: () => 'Find the price of two packs.', es: () => 'Calcula el precio de dos paquetes.' },
  { id: 'tres-paquetes', tipo: 'UP', en: () => 'Find the price of three packs.', es: () => 'Calcula el precio de tres paquetes.' },

  { id: 'a-dolares', tipo: 'EX', en: () => 'Find the price of the bike in dollars.', es: () => 'Calcula el precio de la bici en dólares.' },
  { id: 'tres-a-dolares', tipo: 'EX', en: () => 'Find the price of three bikes in dollars.', es: () => 'Calcula el precio de tres bicis en dólares.' },
  { id: 'un-dolar', tipo: 'EX', en: () => 'Find how many euros one dollar is worth.', es: () => 'Calcula cuántos euros vale un dólar.' },
  { id: 'doble-a-dolares', tipo: 'EX', en: () => 'Find the price of two bikes in dollars.', es: () => 'Calcula el precio de dos bicis en dólares.' },

  { id: 'directa-o-inversa', tipo: 'DP', en: () => 'Is this direct or inverse proportion?', es: () => '¿Es proporcionalidad directa o inversa?' },
  { id: 'constante', tipo: 'DP', en: () => 'Find the constant of proportionality.', es: () => 'Calcula la constante de proporcionalidad.' },
  { id: 'un-obrero', tipo: 'DP', en: () => 'Find how many days one worker takes.', es: () => 'Calcula cuántos días tarda un obrero.' },
  { id: 'doble-obreros', tipo: 'DP', en: d => `Find how many days twice as many workers as ${d.w2} take.`, es: d => `Calcula cuántos días tardan el doble de obreros que ${d.w2}.` },

  { id: 'mejor-oferta', tipo: 'BV', en: () => 'Which offer is the best value?', es: () => '¿Qué oferta sale mejor?' },
  { id: 'unitario-a', tipo: 'BV', en: () => 'Find the unit price of offer A.', es: () => 'Calcula el precio de cada bolígrafo de la oferta A.' },
  { id: 'unitario-b', tipo: 'BV', en: () => 'Find the unit price of offer B.', es: () => 'Calcula el precio de cada bolígrafo de la oferta B.' },
  { id: 'diferencia', tipo: 'BV', en: () => 'Find the difference between the two prices.', es: () => 'Calcula la diferencia entre los dos precios.' },
  { id: 'bolis-total', tipo: 'BV', en: () => 'Find how many pens there are in total.', es: () => 'Calcula cuántos bolígrafos hay en total.' },

  { id: 'velocidad-media', tipo: 'SP', en: () => 'Find the average speed.', es: () => 'Calcula la velocidad media.' },
  { id: 'minutos-por-km', tipo: 'SP', en: () => 'Find how many minutes it takes to travel one kilometre.', es: () => 'Calcula cuántos minutos tarda en recorrer un kilómetro.' },
  { id: 'doble-tiempo', tipo: 'SP', en: () => 'Find the distance travelled in twice the time.', es: () => 'Calcula la distancia recorrida en el doble de tiempo.' },
  { id: 'tiempo-minutos', tipo: 'SP', en: () => 'Find the time in minutes.', es: () => 'Calcula el tiempo en minutos.' },

  { id: 'distancia-real', tipo: 'SC', en: () => 'Find the real distance.', es: () => 'Calcula la distancia real.' },
  { id: 'un-centimetro', tipo: 'SC', en: () => 'Find the real distance that one centimetre on the map represents.', es: () => 'Calcula la distancia real que representa un centímetro del mapa.' },
  { id: 'veces-mayor', tipo: 'SC', en: () => 'Find how many times bigger the real distance is than the distance on the map.', es: () => 'Calcula cuántas veces es mayor la distancia real que la distancia en el mapa.' },
  { id: 'doble-mapa', tipo: 'SC', en: () => 'Find the real distance if the towns were twice as far apart on the map.', es: () => 'Calcula la distancia real si las ciudades estuvieran el doble de lejos en el mapa.' },

  { id: 'cada-persona', tipo: 'RM', en: () => 'Find how much each person gets.', es: () => 'Calcula cuánto recibe cada persona.' },
  { id: 'primera-parte', tipo: 'RM', en: () => 'Find the first share.', es: () => 'Calcula la primera parte.' },
  { id: 'segunda-parte', tipo: 'RM', en: () => 'Find the second share.', es: () => 'Calcula la segunda parte.' },
  { id: 'valor-de-una-parte', tipo: 'RM', en: () => 'Find the value of one part.', es: () => 'Calcula el valor de una parte.' },
  { id: 'numero-de-partes', tipo: 'RM', en: () => 'Find the total number of parts.', es: () => 'Calcula el número total de partes.' },
];
export const TIPOS_DATOS = ['PQ', 'VAT', 'UP', 'EX', 'DP', 'BV', 'SP', 'SC', 'RM'];
/** La instrucción entera en inglés y la tarea entera en español (con contexto si lo lleva). */
export const consignaEn = (c, d) => (c.sinCtx || !CONTEXTOS[c.tipo] ? c.en(d) : `${CONTEXTOS[c.tipo].en(d)} ${c.en(d)}`);
export const consignaEs = (c, d) => (c.sinCtx || !CONTEXTOS[c.tipo] ? c.es(d) : `${CONTEXTOS[c.tipo].es(d)} ${c.es(d)}`);

const CENT_UNIT = [25, 30, 40, 50, 60, 75, 80, 90, 100, 120, 150, 200]; // céntimos por bolígrafo
const BOLIS = [3, 4, 5, 6, 8, 10, 12];
const TASAS = ['1.05', '1.08', '1.10', '1.12', '1.15'];
const coprimos = (a, b) => a !== b && gcd(a, b) === 1;

/** Datos de un ítem de la consigna; null si no salen bien (se reintenta). */
function datosConsigna(rng, tipo) {
  if (tipo === 'PQ') return { tipo, p: 5 * entre(rng, 1, 19), m: 10 * entre(rng, 10, 60) };
  if (tipo === 'VAT') return { tipo, m: 5 * entre(rng, 4, 120), r: rng.elegir([4, 10, 21]) };
  if (tipo === 'UP') { const n = rng.elegir([4, 6, 8, 10, 12, 20, 24]), u = rng.elegir(CENT_UNIT); return { tipo, n, m: dinero(n * u), mc: n * u }; }
  if (tipo === 'EX') return { tipo, r: rng.elegir(TASAS), m: rng.elegir([150, 200, 250, 300, 400, 500]) };
  if (tipo === 'DP') {
    const w1 = entre(rng, 2, 6), k = rng.elegir([2, 3]), t1 = k * entre(rng, 2, 8);
    return { tipo, w1, t1, w2: w1 * k, t2: t1 / k };
  }
  if (tipo === 'BV') {
    const na = rng.elegir(BOLIS), nb = rng.elegir(BOLIS), ua = rng.elegir(CENT_UNIT), ub = rng.elegir(CENT_UNIT);
    if (ua === ub || na * ua === nb * ub) return null;
    return { tipo, na, ma: dinero(na * ua), nb, mb: dinero(nb * ub), ua, ub };
  }
  if (tipo === 'SP') { const v = 10 * entre(rng, 4, 12), t = entre(rng, 2, 6); return { tipo, v, t, dist: v * t }; }
  // Dos ciudades a 2 km como poco: desde 1:100 000 (a 1:10 000, 2 cm eran 200 m).
  if (tipo === 'SC') return { tipo, N: rng.elegir([100000, 200000, 250000, 500000, 1000000]), c: rng.elegir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) };
  const a = entre(rng, 1, 7), b = entre(rng, 1, 7);
  if (!coprimos(a, b)) return null;
  return { tipo, a, b, m: (a + b) * rng.elegir([5, 10, 12, 15, 20, 25, 30]) };
}

function generar3Bruto(rng, sesion) {
  const tipo = rng.elegir(TIPOS_DATOS);
  const d = datosConsigna(rng, tipo);
  if (!d) return null;
  const posibles = CONSIGNAS.filter(c => c.tipo === tipo);
  const buena = rng.elegir(posibles);
  const malas = rng.barajar(posibles.filter(c => c !== buena)).slice(0, 3);
  if (malas.length < 3) return null;
  const opcion = (c, ok) => ({ texto: c.es(d), id: c.id, correcta: ok, error: ok ? null : 'consigna-confundida' });
  const opciones = rng.barajar([opcion(buena, true), ...malas.map(c => opcion(c, false))]);
  return {
    plantilla: `consigna-${buena.id}`, consigna: buena.id, d, instruccion: 'consigna',
    notacion: `<p class="texto-en" lang="en">${consignaEn(buena, d)}</p>`, opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[3] = it => `3|${it.consigna}|${JSON.stringify(it.d)}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar3 = sinReservados(3, (rng, sesion) => reintentar(() => generar3Bruto(rng, sesion)));
export const clave3 = CLAVES[3];

// --- Ej. 4: completa -----------------------------------------------------------------------------------------------------------
// Cada frase lleva su palabra buena y tres que no encajan. Las malas se han comprobado una a una (regla de oro): con cada una
// la frase es falsa o no tiene sentido. Ninguna frase lleva «a/an» pegado al hueco, salvo «a ___» con todas las opciones
// empezando por consonante (el test lo comprueba).

const PALABRAS = {
  ratio: 'la razón', directly: 'directamente', inversely: 'inversamente', discount: 'el descuento', increase: 'el aumento', VAT: 'el IVA',
  'exchange rate': 'el tipo de cambio', speed: 'la velocidad', scale: 'la escala', 'unit price': 'el precio unitario', 'best value': 'la mejor compra',
  percentage: 'el porcentaje', constant: 'la constante', 'original price': 'el precio original', 'final price': 'el precio final',
  interest: 'el interés', profit: 'el beneficio', total: 'el total', share: 'repartir', convert: 'convertir', per: 'por', rates: 'las tasas',
  multiplier: 'el índice de variación', proportion: 'la proporción',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const fmt2 = n => n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
const OFERTAS = rng => {
  for (;;) {
    const na = rng.elegir(BOLIS), nb = rng.elegir(BOLIS), ua = rng.elegir(CENT_UNIT), ub = rng.elegir(CENT_UNIT);
    if (ua !== ub && na * ua !== nb * ub) return { na, nb, ua, ub, ma: dinero(na * ua), mb: dinero(nb * ub), mejor: ua < ub ? 'A' : 'B' };
  }
};
const DESCUENTO = rng => { const p = rng.elegir([10, 20, 25, 30, 40, 50]), m = 20 * entre(rng, 2, 10); return { p, m, f: m * (100 - p) / 100 }; };
const OTRAS = { aumento: ['decrease', 'discount', 'scale'] };

const FRASES = [
  { id: 'razon', datos: rng => { for (;;) { const a = entre(rng, 1, 9), b = entre(rng, 1, 9); if (coprimos(a, b)) return { a, b }; } },
    en: d => `In a class there are ${d.a} boys for every ${d.b} girls. The ___ of boys to girls is ${d.a} to ${d.b}.`, ok: 'ratio', no: ['discount', 'VAT', 'interest'] },
  { id: 'directa', en: () => 'If you buy twice as many pens, you pay twice as much. The number of pens and the price are ___ proportional.', ok: 'directly', no: ['inversely', 'originally', 'finally'] },
  { id: 'inversa', datos: rng => { const w1 = entre(rng, 2, 6), k = rng.elegir([2, 3]), t1 = k * entre(rng, 2, 8); return { w1, t1, w2: w1 * k, t2: t1 / k }; },
    en: d => `${d.w1} workers paint a fence in ${d.t1} days and ${d.w2} workers paint it in ${d.t2} days. The number of workers and the time are ___ proportional.`, ok: 'inversely', no: ['directly', 'originally', 'finally'] },
  { id: 'descuento', datos: DESCUENTO, en: d => `A shop gives a ${d.p}% ___ on a jacket that costs €${d.m}, so you pay €${d.f}.`, ok: 'discount', no: ['increase', 'profit', 'interest'] },
  { id: 'aumento', datos: rng => { const a = 20 * entre(rng, 1, 10), p = rng.elegir([10, 20, 25, 50]); return { a, p, b: a + a * p / 100 }; },
    en: d => `The price goes up by ${d.p}%, from €${d.a} to €${d.b}. This is a ${d.p}% ___.`, ok: 'increase', no: OTRAS.aumento },
  { id: 'iva-def', en: () => 'In Spain, ___ is a tax we pay when we buy things. It can be 4%, 10% or 21%.', ok: 'VAT', no: ['speed', 'scale', 'profit'] },
  // Cada tipo de IVA con algo que lo lleva en España y un precio creíble: un libro (4 %), una noche de hotel (10 %), una bici (21 %).
  { id: 'iva-incluido', datos: rng => rng.elegir([
    { cosa: 'A book', r: 4, m: 5 * entre(rng, 2, 10) },
    { cosa: 'A night in a hotel', r: 10, m: 5 * entre(rng, 8, 50) },
    { cosa: 'A bike', r: 21, m: 5 * entre(rng, 20, 120) },
  ]),
    en: d => `${d.cosa} costs €${d.m} with ${d.r}% ___ included, so the tax is already in the price.`, ok: 'VAT', no: ['speed', 'scale', 'exchange rate'] },
  { id: 'cambio', datos: rng => { const rc = rng.elegir([105, 108, 110, 120]), m = rng.elegir([100, 200, 300, 500]); return { r: (rc / 100).toFixed(2), m, usd: m * rc / 100 }; },
    en: d => `Today, the ___ is €1 = $${d.r}. With it, €${d.m} is worth $${d.usd}.`, ok: 'exchange rate', no: ['discount', 'speed', 'interest'] },
  { id: 'velocidad', datos: rng => { const v = 10 * entre(rng, 4, 12), t = entre(rng, 2, 6); return { v, t, dist: v * t }; },
    en: d => `A car goes ${d.dist} km in ${d.t} hours. Its ___ is ${d.v} km per hour.`, ok: 'speed', no: ['scale', 'VAT', 'discount'] },
  { id: 'escala', datos: rng => { const N = rng.elegir([10000, 25000, 50000, 100000, 200000, 250000]); return { N, mts: N / 100 }; },
    en: d => `On a map, 1 cm is ${d.mts} m in real life. The ___ of the map is 1:${miles(d.N, 'en')}.`, ok: 'scale', no: ['discount', 'VAT', 'speed'] },
  { id: 'precio-unitario', datos: rng => { const n = rng.elegir([4, 6, 8, 10, 12]), u = rng.elegir(CENT_UNIT); return { n, u: dinero(u), m: dinero(n * u) }; },
    en: d => `A pack of ${d.n} bottles costs €${d.m}. The ___ is €${d.u} for one bottle.`, ok: 'unit price', no: ['speed', 'scale', 'exchange rate'] },
  { id: 'mejor-compra', datos: OFERTAS,
    en: d => `Pack A: ${d.na} bottles for €${d.ma}. Pack B: ${d.nb} bottles for €${d.mb}. Pack ${d.mejor} is the ___ because each bottle costs less.`, ok: 'best value', no: ['worst value', 'exchange rate', 'scale'] },
  { id: 'porcentaje', datos: rng => { for (;;) { const n = rng.elegir([20, 25, 40, 50, 200]), p = 5 * entre(rng, 1, 19); if ((p * n) % 100 === 0) return { n, p, k: p * n / 100 }; } },
    en: d => `${d.k} out of ${d.n} students walk to school. The ___ of students who walk is ${d.p}%.`, ok: 'percentage', no: ['discount', 'scale', 'exchange rate'] },
  { id: 'constante', datos: rng => ({ k: entre(rng, 2, 9) }), en: d => `If y = ${d.k}x, the ___ of proportionality is ${d.k}.`, ok: 'constant', no: ['speed', 'interest', 'profit'] },
  { id: 'precio-original', datos: DESCUENTO, en: d => `The ___ of a coat is €${d.m}. After a ${d.p}% discount, it costs €${d.f}.`, ok: 'original price', no: ['final price', 'discount', 'interest'] },
  { id: 'precio-final', datos: DESCUENTO, en: d => `A coat costs €${d.m}. After a ${d.p}% discount, the ___ is €${d.f}.`, ok: 'final price', no: ['original price', 'discount', 'exchange rate'] },
  { id: 'interes', datos: rng => { const m = rng.elegir([500, 1000, 2000]), i = entre(rng, 1, 5); return { m, i, m2: m + m * i / 100 }; },
    en: d => `The bank pays you ${d.i}% ___ every year, so €${d.m} becomes €${d.m2} after one year.`, ok: 'interest', no: ['discount', 'VAT', 'speed'] },
  { id: 'beneficio', datos: rng => { const c = 5 * entre(rng, 2, 40), g = 5 * entre(rng, 1, 20); return { c, v: c + g, g }; },
    en: d => `A shop buys a bag for €${d.c} and sells it for €${d.v}. The ___ is €${d.g}.`, ok: 'profit', no: ['speed', 'scale', 'exchange rate'] },
  { id: 'total', datos: rng => { const a = entre(rng, 2, 15), b = entre(rng, 2, 15); return { a, b, s: a + b }; },
    en: d => `There are ${d.a} red pens and ${d.b} blue pens. The ___ number of pens is ${d.s}.`, ok: 'total', no: ['discount', 'scale', 'speed'] },
  { id: 'reparte', datos: rng => { for (;;) { const a = entre(rng, 1, 7), b = entre(rng, 1, 7); if (coprimos(a, b)) return { a, b, m: (a + b) * rng.elegir([5, 10, 12, 20]) }; } },
    en: d => `Eva and Leo ___ €${d.m} in the ratio ${d.a}:${d.b}.`, ok: 'share', no: ['paint', 'draw', 'measure'] },
  { id: 'convertir', en: () => 'To ___ euros into dollars, we use the exchange rate.', ok: 'convert', no: ['share', 'paint', 'measure'] },
  { id: 'por-gasolina', datos: rng => ({ u: dinero(rng.elegir([140, 150, 160, 170, 180, 190, 200])) }), en: d => `Petrol costs €${d.u} ___ litre.`, ok: 'per', no: ['of', 'with', 'than'] },
  { id: 'por-grifo', datos: rng => ({ l: rng.elegir([4, 5, 6, 8, 10, 12]) }), en: d => `A tap uses ${d.l} litres ___ minute.`, ok: 'per', no: ['of', 'with', 'than'] },
  { id: 'tasas', en: () => 'Kilometres per hour and euros per kilo are examples of ___.', ok: 'rates', no: ['discounts', 'scales', 'profits'] },
  { id: 'indice', datos: rng => { const p = rng.elegir([5, 10, 15, 20, 25, 30, 40, 50]), sube = rng.azar() < 0.5; return { p, sube, M: String((sube ? 100 + p : 100 - p) / 100) }; },
    en: d => `To ${d.sube ? 'increase' : 'decrease'} a price by ${d.p}%, we multiply it by ${d.M}. The number ${d.M} is the ___.`, ok: 'multiplier', no: ['profit', 'speed', 'scale'] },
  { id: 'proporcion', datos: rng => { for (;;) { const a = entre(rng, 1, 8), b = entre(rng, 2, 9); if (a < b && coprimos(a, b)) return { a, b, k: entre(rng, 2, 4) }; } },
    en: d => `Two equal ratios, like ${d.a}:${d.b} and ${d.a * d.k}:${d.b * d.k}, form a ___.`, ok: 'proportion', no: ['discount', 'scale', 'speed'] },
];
export const frasesDe = () => FRASES;
void fmt2;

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
