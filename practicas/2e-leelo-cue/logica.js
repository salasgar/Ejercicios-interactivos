// Práctica de 2.º «Léelo en inglés» del tema Cuerpos geométricos (`2e-leelo-cue`, ficha 73 del reparto P2E, destreza 2E-CUE-22):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-cue.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. Léelo        una medida o una fórmula y cuatro lecturas en inglés (o al revés)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada: { texto, correcta, error }.
// Regla de oro: dos lecturas válidas nunca son opción buena y distractor. Todas las opciones de una pregunta de lectura usan el
// mismo estilo («squared», «cubed», «point») y describen una notación distinta.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'unidad-cambiada': { nombre: P('Ha leído otra unidad (cuadrada por cúbica, o al revés, o una unidad distinta)', 'Read a different unit (square for cubic or the other way round, or another unit)') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'teen-ty': { nombre: P('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'cifras-cambiadas': { nombre: P('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'coma-decimal': { nombre: P('Ha leído mal la coma decimal («three point five» es 3,5, no 35)', 'Misread the decimal point (“three point five” is 3.5, not 35)') },
  'exponente-cambiado': { nombre: P('Ha leído «squared» por «cubed» (o al revés)', 'Read “squared” as “cubed” (or the other way round)') },
  'formula-cambiada': { nombre: P('Ha leído otra fórmula (otro número, otra letra u otra operación)', 'Read a different formula (another number, letter or operation)') },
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
/** 0-999 en inglés, con guion («twenty-one») y «and» tras «hundred». */
export const palabras = n => {
  if (n >= 100) return `${UNIDADES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${palabras(n % 100)}` : ''}`;
  if (n < 20) return UNIDADES[n];
  return DECENAS[Math.floor(n / 10)] + (n % 10 ? `-${UNIDADES[n % 10]}` : '');
};

const teenDe = n => (n >= 13 && n <= 19 ? (n - 10) * 10 : n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : null);
const cifrasDe = n => (n >= 10 && n < 100 && n % 11 !== 0 && n % 10 !== 0 ? Number(String(n).split('').reverse().join('')) : null);

// --- Ej. 2: medidas y fórmulas ---------------------------------------------------------------------------

/** Unidades: cómo se escriben, cómo se leen y con cuáles se confunden (nunca dos del mismo valor, como dm³ y L). */
export const UNIDADES_MEDIDA = {
  cm2: { nota: 'cm²', en: 'square centimetres', vecinas: ['cm3', 'm2'] },
  cm3: { nota: 'cm³', en: 'cubic centimetres', vecinas: ['cm2', 'dm3'] },
  m2: { nota: 'm²', en: 'square metres', vecinas: ['m3', 'cm2'] },
  m3: { nota: 'm³', en: 'cubic metres', vecinas: ['m2', 'dm3'] },
  dm3: { nota: 'dm³', en: 'cubic decimetres', vecinas: ['m3', 'cm3'] },
  L: { nota: 'L', en: 'litres', vecinas: ['mL'] },
  mL: { nota: 'mL', en: 'millilitres', vecinas: ['L'] },
};
export const COTAS_MEDIDA = { entero: [2, 999], decimal10: [11, 99] };

/** Una cantidad es { v, dec }: `v` entero; si `dec`, son décimas (35 → 3,5). */
const cantidadEn = ({ v, dec }) => (dec ? `${palabras(Math.floor(v / 10))} point ${palabras(v % 10)}` : palabras(v));
const cantidadNota = ({ v, dec }, idioma) => (dec ? `${Math.floor(v / 10)}${idioma === 'en' ? '.' : ','}${v % 10}` : String(v));
const generaCantidad = rng => (rng.elegir([false, false, true]) ? { v: rng.elegir([...Array(89).keys()].map(i => i + 11).filter(x => x % 10)), dec: true } : { v: rng.entero(2, 999), dec: false });

function candidatosMedida({ q, u }, rng) {
  const lista = [];
  for (const v of UNIDADES_MEDIDA[u].vecinas) lista.push({ q, u: v, error: 'unidad-cambiada' });
  const cambia = (v, error) => lista.push({ q: { ...q, v }, u, error });
  if (q.dec) {
    cambia(Math.floor(q.v / 10) * 10 + ((q.v % 10) % 9) + 1, 'otro-numero');
    lista.push({ q: { v: q.v, dec: false }, u, error: 'coma-decimal' });
    const inv = Number(String(q.v).split('').reverse().join(''));
    if (inv >= 11 && inv % 10 && inv !== q.v) cambia(inv, 'cifras-cambiadas');
  } else {
    cambia(q.v + rng.elegir([-2, -1, 1, 2, 10, -10]), 'otro-numero');
    if (q.v < 100 && teenDe(q.v)) cambia(teenDe(q.v), 'teen-ty');
    if (cifrasDe(q.v)) cambia(cifrasDe(q.v), 'cifras-cambiadas');
    if (q.v >= 11 && q.v <= 99) lista.push({ q: { v: q.v, dec: true }, u, error: 'coma-decimal' });
  }
  return lista;
}
const claveMedida = ({ q, u }) => `${q.v}|${q.dec ? 'd' : 'e'}|${u}`;
const validaMedida = ({ q }) => (q.dec ? q.v >= 11 && q.v <= 99 && q.v % 10 !== 0 : q.v >= 2 && q.v <= 999);

const medidaNota = ({ q, u }, idioma) => `${cantidadNota(q, idioma)} ${UNIDADES_MEDIDA[u].nota}`;
const medidaLee = ({ q, u }) => `${cantidadEn(q)} ${UNIDADES_MEDIDA[u].en}`;

/** Fórmulas: cada una con su lectura, y falsas escritas a mano (una diferencia real en cada una). */
const F = (nota, lee) => ({ nota, lee });
export const FORMULAS = [
  { id: 'cubo_vol', buena: F('V = a³', 'V equals a cubed'), falsas: [
    { ...F('V = a²', 'V equals a squared'), error: 'exponente-cambiado' },
    { ...F('V = 3a', 'V equals three a'), error: 'formula-cambiada' },
    { ...F('V = 6a²', 'V equals six a squared'), error: 'formula-cambiada' },
    { ...F('V = 2a³', 'V equals two a cubed'), error: 'formula-cambiada' }] },
  { id: 'cubo_area', buena: F('A = 6a²', 'A equals six a squared'), falsas: [
    { ...F('A = 6a³', 'A equals six a cubed'), error: 'exponente-cambiado' },
    { ...F('A = 4a²', 'A equals four a squared'), error: 'formula-cambiada' },
    { ...F('A = 12a', 'A equals twelve a'), error: 'formula-cambiada' },
    { ...F('A = a³', 'A equals a cubed'), error: 'exponente-cambiado' }] },
  { id: 'cilindro_vol', buena: F('V = π·r²·h', 'V equals pi times r squared times h'), falsas: [
    { ...F('V = π·r³·h', 'V equals pi times r cubed times h'), error: 'exponente-cambiado' },
    { ...F('V = 2·π·r·h', 'V equals two times pi times r times h'), error: 'formula-cambiada' },
    { ...F('V = π·r·h²', 'V equals pi times r times h squared'), error: 'formula-cambiada' },
    { ...F('V = π·r²', 'V equals pi times r squared'), error: 'formula-cambiada' }] },
  { id: 'cilindro_lateral', buena: F('A = 2·π·r·h', 'A equals two times pi times r times h'), falsas: [
    { ...F('A = π·r²·h', 'A equals pi times r squared times h'), error: 'formula-cambiada' },
    { ...F('A = 2·π·r²', 'A equals two times pi times r squared'), error: 'formula-cambiada' },
    { ...F('A = 2·π·r³·h', 'A equals two times pi times r cubed times h'), error: 'exponente-cambiado' },
    { ...F('A = 4·π·r·h', 'A equals four times pi times r times h'), error: 'formula-cambiada' }] },
  { id: 'esfera_area', buena: F('A = 4·π·r²', 'A equals four times pi times r squared'), falsas: [
    { ...F('A = 4·π·r³', 'A equals four times pi times r cubed'), error: 'exponente-cambiado' },
    { ...F('A = 2·π·r²', 'A equals two times pi times r squared'), error: 'formula-cambiada' },
    { ...F('A = π·r²', 'A equals pi times r squared'), error: 'formula-cambiada' },
    { ...F('A = 3·π·r²', 'A equals three times pi times r squared'), error: 'formula-cambiada' }] },
  { id: 'esfera_vol', buena: F('V = 4/3·π·r³', 'V equals four thirds times pi times r cubed'), falsas: [
    { ...F('V = 4/3·π·r²', 'V equals four thirds times pi times r squared'), error: 'exponente-cambiado' },
    { ...F('V = 3/4·π·r³', 'V equals three quarters times pi times r cubed'), error: 'formula-cambiada' },
    { ...F('V = 1/3·π·r³', 'V equals one third times pi times r cubed'), error: 'formula-cambiada' },
    { ...F('V = 4·π·r³', 'V equals four times pi times r cubed'), error: 'formula-cambiada' }] },
  { id: 'piramide_vol', buena: F('V = 1/3·A·h', 'V equals one third times A times h'), falsas: [
    { ...F('V = 1/2·A·h', 'V equals one half times A times h'), error: 'formula-cambiada' },
    { ...F('V = 3·A·h', 'V equals three times A times h'), error: 'formula-cambiada' },
    { ...F('V = 1/3·A', 'V equals one third times A'), error: 'formula-cambiada' },
    { ...F('V = 1/3·A²·h', 'V equals one third times A squared times h'), error: 'exponente-cambiado' }] },
  { id: 'prisma_vol', buena: F('V = A·h', 'V equals A times h'), falsas: [
    { ...F('V = A + h', 'V equals A plus h'), error: 'formula-cambiada' },
    { ...F('V = A·h²', 'V equals A times h squared'), error: 'exponente-cambiado' },
    { ...F('V = A/h', 'V equals A over h'), error: 'formula-cambiada' },
    { ...F('V = 2·A·h', 'V equals two times A times h'), error: 'formula-cambiada' }] },
];
const POR_FORMULA = new Map(FORMULAS.map(f => [f.id, f]));
export const formulaDe = id => POR_FORMULA.get(id);

function generar2Bruto(rng, sesion) {
  const sentido = rng.elegir(['lee', 'escribe']);
  const tipo = rng.elegir(['medida', 'medida', 'formula']);
  const idioma = idiomaDe(sesion);
  let buena, malas, nota, lee, forma;
  if (tipo === 'medida') {
    buena = { q: generaCantidad(rng), u: rng.elegir(Object.keys(UNIDADES_MEDIDA)) };
    const vistos = new Set([claveMedida(buena)]);
    const cand = rng.barajar(candidatosMedida(buena, rng).filter(c => validaMedida(c))).filter(c => { const k = claveMedida(c); if (vistos.has(k)) return false; vistos.add(k); return true; });
    malas = [];
    const usados = new Set();
    for (const c of cand) if (malas.length < 3 && !usados.has(c.error)) { usados.add(c.error); malas.push(c); }
    for (const c of cand) if (malas.length < 3 && !malas.includes(c)) malas.push(c);
    if (malas.length < 3) return null;
    nota = m => medidaNota(m, idioma);
    lee = medidaLee;
    forma = 'medida';
  } else {
    const fo = rng.elegir(FORMULAS);
    buena = { ...fo.buena, error: null, id: fo.id };
    malas = rng.barajar(fo.falsas).slice(0, 3);
    nota = m => m.nota;
    lee = m => m.lee;
    forma = fo.id;
  }
  const opcion = (m, error) => ({ texto: sentido === 'lee' ? lee(m) : nota(m), dato: m, error });
  const opciones = rng.barajar([opcion(buena, null), ...malas.map(m => opcion(m, m.error))]).map(o => ({ ...o, correcta: o.error === null }));
  const visto = sentido === 'lee' ? nota(buena) : lee(buena);
  return {
    plantilla: `${tipo}-${sentido}`, tipo, forma, sentido, buena,
    instruccion: `${sentido === 'lee' ? 'leer' : 'escribir'}_${tipo}`,
    notacion: sentido === 'lee' ? `<p class="ecuacion">${visto}</p>` : `<p class="texto-en" lang="en">${visto}</p>`,
    opciones, idioma,
  };
}
CLAVES[2] = it => `2|${it.plantilla}|${it.tipo === 'medida' ? claveMedida(it.buena) : it.forma}|${it.opciones.map(o => o.texto).sort().join('/')}`;
export const generar2 = sinReservados(2, (rng, sesion) => reintentar(() => generar2Bruto(rng, sesion)));
export const clave2 = CLAVES[2];
export { medidaNota, medidaLee };

// --- Ej. 1: la palabra -------------------------------------------------------------------------------------------------------
// Cada término lleva `fam`: dos términos solo entran juntos en un ítem si sus familias son disjuntas (si no, uno podría
// describir al otro, o ser casi un sinónimo).

const T = (en, es, fam) => ({ id: en, en, es, fam: [].concat(fam) });
export const VOCABULARIO = [
  T('face', 'la cara (cada una de las superficies planas de un poliedro)', 'elemento'),
  T('edge', 'la arista (la línea en la que se juntan dos caras de un poliedro)', 'elemento'),
  T('vertex', 'el vértice (el punto en el que se juntan varias aristas)', 'elemento'),
  T('polyhedron', 'el poliedro (un cuerpo cuyas caras son todas polígonos planos)', 'elemento'),
  T('prism', 'el prisma (un poliedro con dos bases iguales y paralelas, unidas por caras laterales que son paralelogramos)', 'prisma'),
  T('cube', 'el cubo (el prisma de seis caras cuadradas iguales)', 'prisma'),
  T('cuboid', 'el ortoedro (el prisma de seis caras rectangulares)', 'prisma'),
  T('pyramid', 'la pirámide (un poliedro con una base poligonal y caras laterales que son triángulos que se juntan en un vértice)', 'punta'),
  T('cone', 'el cono (un cuerpo redondo con una base circular y un vértice)', ['punta', 'revolucion']),
  T('cylinder', 'el cilindro (un cuerpo redondo con dos bases circulares iguales y paralelas)', 'revolucion'),
  T('sphere', 'la esfera (un cuerpo redondo cuyos puntos están todos a la misma distancia del centro)', 'revolucion'),
  T('net', 'el desarrollo plano (la figura plana que, al plegarla, forma el cuerpo)', 'desarrollo'),
  T('volume', 'el volumen (el espacio que ocupa un cuerpo)', 'volumen'),
  T('capacity', 'la capacidad (lo que cabe dentro de un recipiente, como los litros de un depósito)', 'volumen'),
  T('litre', 'el litro (la unidad de capacidad; 1 litro es 1 dm³)', 'volumen'),
  T('surface area', 'el área total (la suma de las áreas de todas las caras de un cuerpo)', 'area'),
  T('lateral area', 'el área lateral (la suma de las áreas de las caras laterales, sin las bases)', 'area'),
  T('base', 'la base (la cara sobre la que se apoya el cuerpo)', 'altura'),
  T('height', 'la altura (la distancia entre las dos bases, o entre la base y el vértice)', 'altura'),
  T('slant height', 'la generatriz o apotema lateral (la altura inclinada de una cara lateral o del cono)', 'altura'),
  T('radius', 'el radio (la distancia del centro de un círculo a su borde)', 'radio'),
  T('diameter', 'el diámetro (la distancia de un borde a otro pasando por el centro; es el doble del radio)', 'radio'),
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
// Cada consigna es { id, fam, en, es } con los datos `d` del ítem. Las falsas son de otra familia: otra tarea.

const cm = n => `${n} cm`;
export const CONSIGNAS = [
  { id: 'area_total_cubo', fam: 'area', en: d => `Work out the total surface area of a cube with edge ${cm(d.a)}.`, es: d => `Calcula el área total de un cubo de arista ${cm(d.a)}.` },
  { id: 'area_lateral_cilindro', fam: 'area', en: d => `Work out the lateral area of a cylinder with radius ${cm(d.r)} and height ${cm(d.h)}.`, es: d => `Calcula el área lateral de un cilindro de radio ${cm(d.r)} y altura ${cm(d.h)}.` },
  { id: 'volumen_prisma', fam: 'volumen', en: d => `Work out the volume of a prism with a square base of side ${cm(d.a)} and height ${cm(d.h)}.`, es: d => `Calcula el volumen de un prisma de base cuadrada de lado ${cm(d.a)} y altura ${cm(d.h)}.` },
  { id: 'capacidad_deposito', fam: 'volumen', en: d => `How many litres does a tank of ${d.lm} m by ${d.wm} m by ${d.hm} m hold?`, es: d => `¿Cuántos litros caben en un depósito de ${d.lm} m por ${d.wm} m por ${d.hm} m?` },
  { id: 'convierte', fam: 'unidad', en: d => `Change ${d.m3} m³ into dm³.`, es: d => `Pasa ${d.m3} m³ a dm³.` },
  { id: 'desarrollo', fam: 'desarrollo', en: d => `Draw the net of a cube with edge ${cm(d.a)}.`, es: d => `Dibuja el desarrollo plano de un cubo de arista ${cm(d.a)}.` },
  { id: 'cuenta', fam: 'cuenta', en: () => 'Count the faces, edges and vertices of the pyramid.', es: () => 'Cuenta las caras, las aristas y los vértices de la pirámide.' },
  { id: 'pitagoras', fam: 'pitagoras', en: d => `Use Pythagoras’ theorem to find the slant height of a cone with radius ${cm(d.r)} and height ${cm(d.h)}.`, es: d => `Usa el teorema de Pitágoras para hallar la generatriz de un cono de radio ${cm(d.r)} y altura ${cm(d.h)}.` },
  { id: 'redondea', fam: 'redondeo', en: () => 'Round your answer to one decimal place.', es: () => 'Redondea tu respuesta a una cifra decimal.' },
  { id: 'hueco', fam: 'hueco', en: d => `A cuboid of ${cm(d.a)} by ${cm(d.a)} by ${cm(d.h)} has a hole in it. Find the volume of the solid that is left.`, es: d => `A un ortoedro de ${cm(d.a)} por ${cm(d.a)} por ${cm(d.h)} se le ha hecho un hueco. Halla el volumen del cuerpo que queda.` },
  { id: 'compara', fam: 'compara', en: () => 'Which of the two solids has the bigger volume?', es: () => '¿Cuál de los dos cuerpos tiene mayor volumen?' },
];
export const COTAS_CONSIGNA = { a: [2, 12], r: [2, 10], h: [3, 20], depositoM: [1, 3], m3: [2, 9] };

function datosConsigna(rng) {
  const a = rng.entero(2, 12);
  const h = rng.entero(3, 20);
  if (a === h) return null;
  return { a, r: rng.entero(2, 10), h, lm: rng.entero(1, 3), wm: rng.entero(1, 3), hm: rng.entero(1, 3), m3: rng.entero(2, 9) };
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
    notacion: `<p class="texto-en" lang="en">${buena.en(d)}</p>`, opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[3] = it => `3|${it.consigna}|${JSON.stringify(it.d)}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar3 = sinReservados(3, (rng, sesion) => reintentar(() => generar3Bruto(rng, sesion)));
export const clave3 = CLAVES[3];

// --- Ej. 4: completa -----------------------------------------------------------------------------------------------------------
// Cada frase lleva su palabra buena y tres que no encajan; se han comprobado una a una (regla de oro): con cada una, la frase es
// falsa o no tiene sentido. Nunca un artículo («a/an») que delate la palabra.

const PALABRAS = {
  faces: 'las caras', edges: 'las aristas', vertices: 'los vértices', cones: 'los conos', cylinder: 'el cilindro', cone: 'el cono', sphere: 'la esfera',
  pyramid: 'la pirámide', prism: 'el prisma', cube: 'el cubo', volume: 'el volumen', capacity: 'la capacidad', net: 'el desarrollo plano',
  face: 'la cara', edge: 'la arista', vertex: 'el vértice', litre: 'el litro', millilitre: 'el mililitro', 'cubic metre': 'el metro cúbico',
  'square metre': 'el metro cuadrado', 'square centimetre': 'el centímetro cuadrado', 'cubic decimetre': 'el decímetro cúbico', litres: 'los litros',
  square: 'cuadrado (de área)', cubic: 'cúbico (de volumen)', round: 'redondo', heavy: 'pesado', radius: 'el radio', height: 'la altura',
  base: 'la base', diameter: 'el diámetro', bases: 'las bases', cylinders: 'los cilindros', spheres: 'las esferas', nets: 'los desarrollos', long: 'largo',
  hundred: 'cien', triangles: 'los triángulos', squares: 'los cuadrados', circles: 'los círculos', rectangles: 'los rectángulos', 'lateral area': 'el área lateral',
  'surface area': 'el área total', cuboid: 'el ortoedro',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const FRASES = [
  { id: 'cubo_caras', en: () => 'A cube has six ___.', ok: 'faces', no: ['edges', 'vertices', 'cones'] },
  { id: 'cubo_aristas', en: () => 'A cube has twelve ___.', ok: 'edges', no: ['faces', 'vertices', 'spheres'] },
  { id: 'cubo_vertices', en: () => 'A cube has eight ___.', ok: 'vertices', no: ['faces', 'edges', 'cylinders'] },
  { id: 'cilindro', en: () => 'A ___ has two circular bases and one curved surface.', ok: 'cylinder', no: ['cone', 'sphere', 'pyramid'] },
  { id: 'cono', en: () => 'A ___ has one circular base and one vertex.', ok: 'cone', no: ['cylinder', 'sphere', 'prism'] },
  { id: 'esfera', en: () => 'A ___ has no edges, no vertices and no flat faces.', ok: 'sphere', no: ['cube', 'pyramid', 'prism'] },
  { id: 'piramide', en: () => 'The side faces of a ___ are triangles that meet at one vertex.', ok: 'pyramid', no: ['prism', 'cylinder', 'sphere'] },
  { id: 'prisma', en: () => 'A ___ has two identical bases joined by rectangles.', ok: 'prism', no: ['pyramid', 'cone', 'sphere'] },
  { id: 'volumen', en: () => 'The ___ is the amount of space inside a solid.', ok: 'volume', no: ['net', 'edge', 'vertex'] },
  { id: 'capacidad', en: () => 'We measure the ___ of a tank in litres.', ok: 'capacity', no: ['vertex', 'edge', 'net'] },
  { id: 'desarrollo', en: () => 'The flat drawing that folds up to make a solid is called the ___.', ok: 'net', no: ['face', 'edge', 'vertex'] },
  { id: 'vertice', en: () => 'The point where three or more edges meet is the ___.', ok: 'vertex', no: ['face', 'net', 'cone'] },
  { id: 'cara', en: () => 'Each flat surface of a polyhedron is called its ___.', ok: 'face', no: ['vertex', 'edge', 'sphere'] },
  { id: 'arista', en: () => 'The line where two faces meet is called the ___.', ok: 'edge', no: ['vertex', 'face', 'volume'] },
  { id: 'dm3', en: () => 'One cubic decimetre is the same as one ___.', ok: 'litre', no: ['millilitre', 'cubic metre', 'square centimetre'] },
  { id: 'cm3', en: () => 'One cubic centimetre is the same as one ___.', ok: 'millilitre', no: ['litre', 'cubic decimetre', 'square metre'] },
  { id: 'area_unidad', en: () => 'The surface area of a solid is measured in ___ centimetres.', ok: 'square', no: ['cubic', 'round', 'heavy'] },
  { id: 'volumen_unidad', en: () => 'The volume of a solid is measured in ___ centimetres.', ok: 'cubic', no: ['square', 'round', 'heavy'] },
  { id: 'radio', en: () => 'The ___ of a circle is half of its diameter.', ok: 'radius', no: ['height', 'volume', 'edge'] },
  { id: 'base_prisma', en: () => 'The volume of a prism is the area of the ___ times the height.', ok: 'base', no: ['net', 'vertex', 'edge'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const f = rng.elegir(FRASES);
  const opciones = rng.barajar([
    { texto: f.ok, correcta: true, error: null },
    ...f.no.map(p => ({ texto: p, correcta: false, error: 'palabra-que-no-encaja' })),
  ]);
  return {
    plantilla: `completa-${f.id}`, frase: f.id, instruccion: 'completa',
    notacion: `<p class="texto-en" lang="en">${f.en()}</p>`, textoFrase: f.en(), opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[4] = it => `4|${it.frase}|${it.opciones.map(o => o.texto).join('/')}`;
export const generar4 = sinReservados(4, (rng, sesion) => reintentar(() => generar4Bruto(rng, sesion)));
export const clave4 = CLAVES[4];

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const correctaDe = it => it.opciones.findIndex(o => o.correcta);
export const errorDe = (it, i) => it.opciones[i].error;
