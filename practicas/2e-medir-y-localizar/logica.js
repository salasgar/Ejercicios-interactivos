// Práctica de 2.º «Medir y localizar» (`2e-medir-y-localizar`, ficha 63 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-medir-y-localizar.test.js`.
//
//   Ej. 1  2E-GEO-15  cambiar de unidad de longitud y de superficie (también hectáreas), un campo numérico
//   Ej. 2  2E-GEO-16  qué magnitud se mide, en qué unidad y cuánto es, aproximadamente (elegir)
//   Ej. 3  2E-GEO-17  conjeturas: ¿si el lado se multiplica por k, se multiplica el área por k? (elegir, con su porqué)
//   Ej. 4  2E-GEO-18  con qué precisión se da una medida (elegir)
//   Ej. 5  2E-GEO-29  en un plano con cuadrícula: tocar la casilla o elegir el recorrido (tocar / elegir)
//
// Los números viajan como texto decimal exacto («17.3»): así no hay coma flotante y `G.medidaTexto` los escribe bien.

import * as G from '../_comun/geometria2.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Decimales exactos ---------------------------------------------------------------------

/** El valor m · 10^(−s) como texto decimal sin ceros a la derecha: dec(173, 1) = '17.3'; dec(5, -3) = '5000'. */
export function dec(m, s) {
  const neg = m < 0, t = String(Math.abs(m));
  if (s <= 0) return (neg ? '-' : '') + (m === 0 ? '0' : t + '0'.repeat(-s));
  const r = t.padStart(s + 1, '0');
  const ent = r.slice(0, -s), fr = r.slice(-s).replace(/0+$/, '');
  return (neg ? '-' : '') + ent + (fr ? `.${fr}` : '');
}

const SUFIJO_UNIDAD = /\s*[a-zµ]{1,4}\s*[²2]?\s*$/i;
/** Lo que teclea el alumno: un número (coma o punto decimal, espacios de millar, con o sin la unidad detrás) → texto normalizado o null. */
export function leerValor(texto) {
  let s = String(texto ?? '').replace(/[  ]/g, ' ').trim();
  s = s.replace(SUFIJO_UNIDAD, '').trim();
  if (!s) return null;
  if (/^\d{1,3}( \d{3})+([.,]\d+)?$/.test(s)) s = s.replace(/ /g, '');
  s = s.replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  let [ent, fr = ''] = s.split('.');
  ent = ent.replace(/^0+(?=\d)/, '');
  fr = fr.replace(/0+$/, '');
  return fr ? `${ent}.${fr}` : ent;
}

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'salto-de-mas': { nombre: P('Da un salto de más al cambiar de unidad', 'Takes one step too many when changing unit') },
  'salto-de-menos': { nombre: P('Da un salto de menos al cambiar de unidad', 'Takes one step too few when changing unit') },
  'sentido-al-reves': { nombre: P('Multiplica cuando había que dividir (o al revés)', 'Multiplies when it should divide (or the other way round)') },
  'superficie-por-diez': { nombre: P('En superficies cambia de 10 en 10 en vez de 100 en 100', 'For areas it goes up and down by 10 instead of by 100') },
  'hectarea-100': { nombre: P('Cree que 1 ha son 100 m² (en vez de 10 000 m²)', 'Thinks 1 ha is 100 m² (instead of 10 000 m²)') },
  'long-como-sup': { nombre: P('Toma una longitud por una superficie', 'Takes a length for an area') },
  'long-como-ang': { nombre: P('Toma una longitud por un ángulo', 'Takes a length for an angle') },
  'sup-como-long': { nombre: P('Toma una superficie por una longitud', 'Takes an area for a length') },
  'sup-como-ang': { nombre: P('Toma una superficie por un ángulo', 'Takes an area for an angle') },
  'ang-como-long': { nombre: P('Toma un ángulo por una longitud', 'Takes an angle for a length') },
  'ang-como-sup': { nombre: P('Toma un ángulo por una superficie', 'Takes an angle for an area') },
  'unidad-otra-magnitud': { nombre: P('Elige una unidad de otra magnitud', 'Chooses a unit of another quantity') },
  'unidad-escala-absurda': { nombre: P('Elige una unidad de un tamaño absurdo para esa medida', 'Chooses a unit of an absurd size for that measurement') },
  'estimacion-demasiado-grande': { nombre: P('Estima un valor mucho mayor que el real', 'Estimates a value far bigger than the real one') },
  'estimacion-demasiado-pequena': { nombre: P('Estima un valor mucho menor que el real', 'Estimates a value far smaller than the real one') },
  'no-cambia': { nombre: P('Cree que la cantidad no cambia al ampliar la figura', 'Thinks the quantity does not change when the figure is enlarged') },
  'proporcional-al-lado': { nombre: P('Cree que crece en la misma proporción que el lado', 'Thinks it grows in the same proportion as the side') },
  'cuadrado-sin-razon': { nombre: P('Eleva la proporción al cuadrado donde no toca', 'Squares the ratio where it does not apply') },
  'cubo-en-figura-plana': { nombre: P('Eleva al cubo en una figura plana', 'Cubes the ratio for a flat figure') },
  'cifras-de-menos': { nombre: P('Da menos precisión que la de la medida', 'Gives less precision than the measurement has') },
  'cifras-de-mas': { nombre: P('Da más cifras decimales de las que tiene la medida', 'Gives more decimal places than the measurement has') },
  'todas-las-cifras': { nombre: P('Copia todas las cifras de la calculadora', 'Copies every digit from the calculator') },
  'letra-y-numero-cambiados': { nombre: P('Cambia la letra y el número de la casilla', 'Swaps the letter and the number of the square') },
  'columna-mal': { nombre: P('Acierta la fila pero no la columna', 'Gets the row right but not the column') },
  'fila-mal': { nombre: P('Acierta la columna pero no la fila', 'Gets the column right but not the row') },
  'este-oeste-cambiados': { nombre: P('Cambia este por oeste', 'Swaps east and west') },
  'norte-sur-cambiados': { nombre: P('Cambia norte por sur', 'Swaps north and south') },
  'recorrido-al-reves': { nombre: P('Da el recorrido de vuelta, no el de ida', 'Gives the way back, not the way there') },
  'cuentas-cambiadas': { nombre: P('Cambia el número de casillas de un sentido por el del otro', 'Swaps the number of squares of one direction with the other') },
  'cuenta-de-mas': { nombre: P('Cuenta una casilla de más (o de menos)', 'Counts one square too many (or too few)') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES_USADOS = Object.keys(ERRORES_PROPIOS);

// --- Casos reservados -------------------------------------------------------------------

const lugaresClave = it => it.lugares.map(l => `${l.id}${l.col},${l.fila}`).join(';');
export const clave1 = it => `1|${it.ctx}|${it.m}|${it.a}`;
export const clave2 = it => `2|${it.modo}|${it.id}|${it.opciones.map(o => o.es).sort().join('/')}`;
export const clave3 = it => `3|${it.q}|${it.k}|${it.dc}`;
export const clave4 = it => (it.modo === 'calculo' ? `4|calculo|${it.dm}` : `4|instrumento|${it.ctx}|${it.m}`);
export const clave5 = it => `5|${it.modo}|${it.columnas}x${it.filas}|${lugaresClave(it)}|${it.objetivo ? `${it.objetivo.col},${it.objetivo.fila}` : `${it.desde}-${it.hasta}`}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
export const huellaDe = (ejercicio, item) => G.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Unidades ----------------------------------------------------------------------------------

/** Exponente (potencia de 10) de cada unidad respecto al metro (longitud) o al metro cuadrado (superficie). */
export const EXP_LONG = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
export const EXP_SUP = { 'km²': 6, ha: 4, 'm²': 0, 'dm²': -2, 'cm²': -4, 'mm²': -6 };
export const ESCALERA_LONG = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
export const ESCALERA_SUP = ['km²', 'ha', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'];
const EXP = { long: EXP_LONG, sup: EXP_SUP };
export const NOMBRE_UNIDAD = {
  km: P('kilómetros', 'kilometres'), m: P('metros', 'metres'), dm: P('decímetros', 'decimetres'), cm: P('centímetros', 'centimetres'), mm: P('milímetros', 'millimetres'),
  'km²': P('kilómetros cuadrados', 'square kilometres'), ha: P('hectáreas', 'hectares'), 'm²': P('metros cuadrados', 'square metres'),
  'dm²': P('decímetros cuadrados', 'square decimetres'), 'cm²': P('centímetros cuadrados', 'square centimetres'), 'mm²': P('milímetros cuadrados', 'square millimetres'),
};

// --- Ej. 1: cambiar de unidad ---------------------------------------------------------------------

// `m` va de `min` a `max` de `paso` en `paso`, con `s` decimales: el valor es m / 10^s en la unidad `de`.
export const CONTEXTOS1 = [
  { id: 'lapiz', mag: 'long', de: 'cm', s: 1, min: 120, max: 200, paso: 1, destinos: ['mm'], es: 'Un lápiz nuevo mide {v}.', en: 'A new pencil is {v} long.' },
  { id: 'mesa', mag: 'long', de: 'm', s: 1, min: 6, max: 24, paso: 1, destinos: ['cm', 'dm', 'mm'], es: 'Una mesa de estudio mide {v} de largo.', en: 'A study desk is {v} long.' },
  { id: 'etapa', mag: 'long', de: 'km', s: 0, min: 2, max: 40, paso: 1, destinos: ['m'], es: 'Una etapa contrarreloj de ciclismo mide {v}.', en: 'A cycling time-trial stage is {v} long.' },
  { id: 'edificio', mag: 'long', de: 'm', s: 0, min: 6, max: 90, paso: 1, destinos: ['cm', 'dm'], es: 'Un edificio tiene {v} de altura.', en: 'A building is {v} high.' },
  { id: 'salto', mag: 'long', de: 'm', s: 1, min: 20, max: 89, paso: 1, destinos: ['cm'], es: 'En una prueba de atletismo, un salto de longitud llega a {v}.', en: 'In an athletics event, a long jump reaches {v}.' },
  { id: 'instituto', mag: 'long', de: 'm', s: 0, min: 120, max: 900, paso: 1, destinos: ['km'], es: 'De casa al instituto hay {v}.', en: 'It is {v} from home to school.' },
  { id: 'libro', mag: 'long', de: 'cm', s: 1, min: 20, max: 60, paso: 1, destinos: ['mm'], es: 'Un libro de texto tiene {v} de grosor.', en: 'A textbook is {v} thick.' },
  { id: 'aula', mag: 'sup', de: 'm²', s: 0, min: 40, max: 80, paso: 1, destinos: ['dm²', 'cm²'], es: 'Un aula tiene una superficie de {v}.', en: 'A classroom has an area of {v}.' },
  { id: 'tableta', mag: 'sup', de: 'cm²', s: 0, min: 200, max: 600, paso: 10, destinos: ['dm²', 'm²'], es: 'La pantalla de una tableta tiene {v}.', en: 'The screen of a tablet has an area of {v}.' },
  { id: 'campo', mag: 'sup', de: 'm²', s: 0, min: 5000, max: 9000, paso: 100, destinos: ['ha'], es: 'Un campo de fútbol ocupa {v}.', en: 'A football pitch covers {v}.' },
  { id: 'finca', mag: 'sup', de: 'ha', s: 0, min: 1, max: 50, paso: 1, destinos: ['m²'], es: 'Una finca agrícola ocupa {v}.', en: 'A farm covers {v}.' },
  { id: 'municipio', mag: 'sup', de: 'km²', s: 0, min: 20, max: 300, paso: 1, destinos: ['ha'], es: 'Un municipio tiene una extensión de {v}.', en: 'A town covers an area of {v}.' },
  { id: 'cartulina', mag: 'sup', de: 'cm²', s: 0, min: 300, max: 1200, paso: 10, destinos: ['dm²'], es: 'Una cartulina tiene {v} de superficie.', en: 'A sheet of card has an area of {v}.' },
  { id: 'lago', mag: 'sup', de: 'ha', s: 0, min: 10, max: 900, paso: 1, destinos: ['km²'], es: 'Un lago ocupa {v}.', en: 'A lake covers {v}.' },
  { id: 'parcela', mag: 'sup', de: 'm²', s: 0, min: 400, max: 2500, paso: 50, destinos: ['ha'], es: 'Una parcela para una casa mide {v}.', en: 'A building plot measures {v}.' },
];
export const contexto1 = id => CONTEXTOS1.find(c => c.id === id);
/** Cotas del resultado (lo que tiene que ser creíble al leerlo). */
export const RESULTADO_MIN = 0.001, RESULTADO_MAX = 1e6;

/** Cuántos escalones (de 10 en 10 en longitud, de 100 en 100 en superficie) hay entre dos unidades, con su signo. */
export const exponente = (mag, de, a) => EXP[mag][de] - EXP[mag][a];

export function generar1Bruto(rng) {
  const c = rng.elegir(CONTEXTOS1);
  const m = c.min + c.paso * rng.entero(0, (c.max - c.min) / c.paso);
  return { ej: 1, ctx: c.id, mag: c.mag, de: c.de, a: rng.elegir(c.destinos), m, s: c.s };
}
export const generar1 = sinReservados(1, generar1Bruto);

export const valor1 = it => dec(it.m, it.s);
export const solucion1 = it => dec(it.m, it.s - exponente(it.mag, it.de, it.a));

/** Lo que dan los errores con nombre: [{ valor, error }] distintos del correcto y entre sí. */
export function cands1(it) {
  const e = exponente(it.mag, it.de, it.a), paso = it.mag === 'long' ? 1 : 2, sig = Math.sign(e);
  const cs = [['salto-de-mas', e + sig * paso], ['salto-de-menos', e - sig * paso], ['sentido-al-reves', -e]];
  if (it.mag === 'sup') {
    cs.push(['superficie-por-diez', e / 2]);
    if (it.de === 'ha' || it.a === 'ha') {
      const alt = { ...EXP_SUP, ha: 2 };
      cs.push(['hectarea-100', alt[it.de] - alt[it.a]]);
    }
  }
  const vistos = [solucion1(it)];
  const out = [];
  for (const [error, ex] of cs) {
    const valor = dec(it.m, it.s - ex);
    if (vistos.includes(valor)) continue;
    vistos.push(valor);
    out.push({ valor, error });
  }
  return out;
}

/** null si acierta; si no, el id del error o 'otro-error'. `valor` es el texto normalizado de `leerValor`. */
export function error1(it, valor) {
  if (valor === solucion1(it)) return null;
  return cands1(it).find(c => c.valor === valor)?.error ?? 'otro-error';
}

// --- Ej. 2: qué se mide, en qué y cuánto ------------------------------------------------------------

export const MAGNITUDES = ['long', 'sup', 'ang'];
export const NOMBRE_MAGNITUD = { long: P('Longitud', 'Length'), sup: P('Superficie', 'Area'), ang: P('Amplitud (ángulo)', 'Angle (amplitude)') };

export const MAGNITUD_BANCO = [
  { id: 'distancia-pueblos', mag: 'long', es: 'qué distancia hay entre dos pueblos', en: 'how far apart two villages are' },
  { id: 'alto-puerta', mag: 'long', es: 'cuánto mide de alto una puerta', en: 'how tall a door is' },
  { id: 'cinta-mesa', mag: 'long', es: 'cuánta cinta hace falta para rodear el borde de una mesa', en: 'how much ribbon is needed to go round the edge of a table' },
  { id: 'alto-arbol', mag: 'long', es: 'cuánto mide de alto un árbol', en: 'how tall a tree is' },
  { id: 'pista', mag: 'long', es: 'cuánto mide de largo una pista de atletismo', en: 'how long an athletics track is' },
  { id: 'pintura-pared', mag: 'sup', es: 'cuánta pintura hace falta para cubrir una pared', en: 'how much paint is needed to cover a wall' },
  { id: 'cesped', mag: 'sup', es: 'cuánto césped hay que sembrar en un jardín', en: 'how much grass seed a garden needs' },
  { id: 'finca', mag: 'sup', es: 'cuánto terreno ocupa una finca', en: 'how much land a farm covers' },
  { id: 'tela-mesa', mag: 'sup', es: 'cuánta tela hace falta para cubrir la parte de arriba de una mesa', en: 'how much cloth is needed to cover the top of a table' },
  { id: 'forrar-libro', mag: 'sup', es: 'cuánto papel hace falta para forrar la tapa de un libro', en: 'how much paper is needed to cover the front of a book' },
  { id: 'abre-puerta', mag: 'ang', es: 'cuánto se abre una puerta', en: 'how far a door opens' },
  { id: 'rampa', mag: 'ang', es: 'cuánto se inclina una rampa', en: 'how much a ramp is tilted' },
  { id: 'noria', mag: 'ang', es: 'cuánto gira una noria mientras una cabina sube de abajo arriba', en: 'how far a Ferris wheel turns while a car goes from the bottom to the top' },
  { id: 'media-vuelta', mag: 'ang', es: 'cuánto gira alguien que da media vuelta', en: 'how far someone turns when they do a half turn' },
  { id: 'minutero', mag: 'ang', es: 'cuánto ha girado el minutero de un reloj en un cuarto de hora', en: 'how far the minute hand of a clock has turned in a quarter of an hour' },
];

/** Unidad conveniente para medir cada cosa: `v` es su valor típico en `u`. */
export const UNIDAD_BANCO = [
  { id: 'lapiz', mag: 'long', u: 'cm', v: 17, es: 'el largo de un lápiz', en: 'the length of a pencil' },
  { id: 'ciudades', mag: 'long', u: 'km', v: 200, es: 'la distancia por carretera entre dos ciudades', en: 'the road distance between two cities' },
  { id: 'puerta', mag: 'long', u: 'm', v: 2, es: 'la altura de una puerta', en: 'the height of a door' },
  { id: 'moneda', mag: 'long', u: 'mm', v: 2, es: 'el grosor de una moneda', en: 'the thickness of a coin' },
  { id: 'pista', mag: 'long', u: 'm', v: 400, es: 'la vuelta a una pista de atletismo', en: 'one lap of an athletics track' },
  { id: 'moneda-sup', mag: 'sup', u: 'cm²', v: 5, es: 'la superficie de una cara de una moneda', en: 'the area of one face of a coin' },
  { id: 'aula', mag: 'sup', u: 'm²', v: 60, es: 'la superficie de un aula', en: 'the area of a classroom' },
  { id: 'finca', mag: 'sup', u: 'ha', v: 20, es: 'la superficie de una finca agrícola', en: 'the area of a farm' },
  { id: 'provincia', mag: 'sup', u: 'km²', v: 8000, es: 'la superficie de una provincia', en: 'the area of a province' },
  { id: 'puerta-abierta', mag: 'ang', u: '°', v: 90, es: 'lo que se abre una puerta', en: 'how far a door opens' },
  { id: 'rampa', mag: 'ang', u: '°', v: 10, es: 'la inclinación de una rampa de un garaje', en: 'the tilt of a garage ramp' },
];
const UNIDADES_OTRAS = { long: ['cm²', 'm²', 'km²', '°', 'dm²'], sup: ['cm', 'm', 'km', '°', 'mm'], ang: ['cm', 'm', 'm²', 'cm²', 'km'] };
export const UNIDAD_V_MIN = 1, UNIDAD_V_MAX = 1e4, LEJOS_MIN = 0.01, LEJOS_MAX = 1e5;

/** Valor de la cosa (típico) si se midiera con otra unidad de la misma magnitud. */
export const valorEn = (c, u) => c.v * 10 ** (EXP[c.mag][c.u] - EXP[c.mag][u]);
/** Las unidades de la misma magnitud que dan un número absurdo (muy pequeño o enorme). */
export const unidadesLejos = c => (c.mag === 'ang' ? [] : Object.keys(EXP[c.mag]).filter(u => u !== c.u && (valorEn(c, u) < LEJOS_MIN || valorEn(c, u) >= LEJOS_MAX)));

export const ESTIMACION_BANCO = [
  { id: 'puerta', es: 'la altura de una puerta de casa', en: 'the height of a house door', u: 'm', m: 2, s: 0, lo: 1.8, hi: 2.4 },
  { id: 'adulto', es: 'la estatura de una persona adulta', en: 'the height of an adult', u: 'm', m: 17, s: 1, lo: 1.4, hi: 2 },
  { id: 'coche', es: 'el largo de un coche', en: 'the length of a car', u: 'm', m: 42, s: 1, lo: 3, hi: 5.5 },
  { id: 'vuelta', es: 'la vuelta a una pista de atletismo', en: 'one lap of an athletics track', u: 'm', m: 400, s: 0, lo: 400, hi: 400 },
  { id: 'lapiz', es: 'el largo de un lápiz nuevo', en: 'the length of a new pencil', u: 'cm', m: 17, s: 0, lo: 12, hi: 20 },
  { id: 'moneda', es: 'el diámetro de una moneda de 1 euro', en: 'the diameter of a 1 euro coin', u: 'mm', m: 23, s: 0, lo: 15, hi: 30 },
  { id: 'carretera', es: 'la distancia por carretera entre Madrid y Barcelona', en: 'the road distance between Madrid and Barcelona', u: 'km', m: 620, s: 0, lo: 500, hi: 650 },
  { id: 'baloncesto', es: 'la superficie de una pista de baloncesto', en: 'the area of a basketball court', u: 'm²', m: 420, s: 0, lo: 260, hi: 450 },
  { id: 'folio', es: 'la superficie de un folio A4', en: 'the area of an A4 sheet', u: 'cm²', m: 624, s: 0, lo: 500, hi: 700 },
  { id: 'futbol', es: 'la superficie de un campo de fútbol', en: 'the area of a football pitch', u: 'm²', m: 7000, s: 0, lo: 4500, hi: 8500 },
  { id: 'aula', es: 'la superficie de un aula', en: 'the area of a classroom', u: 'm²', m: 60, s: 0, lo: 40, hi: 90 },
];
export const FACTORES_ESTIMACION = [[-2, 'estimacion-demasiado-pequena'], [-1, 'estimacion-demasiado-pequena'], [1, 'estimacion-demasiado-grande'], [2, 'estimacion-demasiado-grande']];
export const FUERA_DE_RANGO = 5;
const contextoEstim = id => ESTIMACION_BANCO.find(c => c.id === id);
/** El texto decimal de un candidato de la estimación: el típico por 10^f. */
export const valorEstim = (c, f) => dec(c.m, c.s - f);
export const estimDentro = (c, v) => v >= c.lo / FUERA_DE_RANGO && v <= c.hi * FUERA_DE_RANGO;

function textoOpcion(valor, unidad) { return { es: G.medidaTexto(valor, unidad, 'es'), en: G.medidaTexto(valor, unidad, 'en') }; }

function generar2Magnitud(rng) {
  const c = rng.elegir(MAGNITUD_BANCO);
  const opciones = rng.barajar(MAGNITUDES).map(m => ({ ...NOMBRE_MAGNITUD[m], mag: m }));
  return { ej: 2, modo: 'magnitud', id: c.id, mag: c.mag, opciones, correcta: opciones.findIndex(o => o.mag === c.mag) };
}
function generar2Unidad(rng) {
  const c = rng.elegir(UNIDAD_BANCO);
  const lejos = unidadesLejos(c);
  const nFar = lejos.length && rng.azar() < 0.6 ? 1 : 0;
  const mal = [...rng.barajar(lejos).slice(0, nFar).map(u => ({ u, error: 'unidad-escala-absurda' })),
    ...rng.barajar(UNIDADES_OTRAS[c.mag]).slice(0, 3 - nFar).map(u => ({ u, error: 'unidad-otra-magnitud' }))];
  const todas = rng.barajar([{ u: c.u, error: null }, ...mal]);
  const opciones = todas.map(o => ({ es: o.u, en: o.u, u: o.u, error: o.error }));
  return { ej: 2, modo: 'unidad', id: c.id, mag: c.mag, opciones, correcta: todas.findIndex(o => o.error === null) };
}
function generar2Estim(rng) {
  const c = rng.elegir(ESTIMACION_BANCO);
  const posibles = FACTORES_ESTIMACION.filter(([f]) => !estimDentro(c, Number(valorEstim(c, f))));
  const mal = rng.barajar(posibles).slice(0, 3).map(([f, error]) => ({ valor: valorEstim(c, f), error }));
  const todas = rng.barajar([{ valor: dec(c.m, c.s), error: null }, ...mal]);
  const opciones = todas.map(o => ({ ...textoOpcion(o.valor, c.u), valor: o.valor, error: o.error }));
  return { ej: 2, modo: 'estimacion', id: c.id, u: c.u, opciones, correcta: todas.findIndex(o => o.error === null) };
}
export function generar2Bruto(rng) {
  const r = rng.azar();
  return r < 1 / 3 ? generar2Magnitud(rng) : r < 2 / 3 ? generar2Unidad(rng) : generar2Estim(rng);
}
export const generar2 = sinReservados(2, generar2Bruto);

/** null si acierta; si no, el id del error. */
export function error2(it, i) {
  if (i === it.correcta) return null;
  if (it.modo === 'magnitud') return `${it.mag}-como-${it.opciones[i].mag}`;
  return it.opciones[i].error;
}

// --- Ej. 3: conjeturas sobre medidas ----------------------------------------------------------------

/** `f(t)` es la cantidad cuando las medidas se multiplican por t (en unidades de 10^-s); `d` el grado: f(t) = f(1) · t^d. */
export const CANTIDADES = [
  { id: 'cuad-per', d: 1, s: 0, u: 'cm', f: t => 8 * t, med: t => P(`lado ${2 * t} cm`, `side ${2 * t} cm`),
    acc: k => P(`el lado de un cuadrado se multiplica por ${k}`, `the side of a square is multiplied by ${k}`), cant: P('su perímetro', 'its perimeter'),
    porque: k => P(`el perímetro es la suma de los cuatro lados y todos se multiplican por ${k}`, `the perimeter is the sum of the four sides and all of them are multiplied by ${k}`) },
  { id: 'cuad-area', d: 2, s: 0, u: 'cm²', f: t => 4 * t * t, med: t => P(`lado ${2 * t} cm`, `side ${2 * t} cm`),
    acc: k => P(`el lado de un cuadrado se multiplica por ${k}`, `the side of a square is multiplied by ${k}`), cant: P('su área', 'its area') },
  { id: 'circ-long', d: 1, s: 2, u: 'cm', f: t => 3140 * t, med: t => P(`radio ${5 * t} cm`, `radius ${5 * t} cm`),
    acc: k => P(`el radio de un círculo se multiplica por ${k}`, `the radius of a circle is multiplied by ${k}`), cant: P('la longitud de su circunferencia', 'the length of its circumference'),
    porque: k => P(`la circunferencia es 2 · π · radio y el radio se multiplica por ${k}`, `the circumference is 2 · π · radius and the radius is multiplied by ${k}`) },
  { id: 'circ-area', d: 2, s: 2, u: 'cm²', f: t => 7850 * t * t, med: t => P(`radio ${5 * t} cm`, `radius ${5 * t} cm`),
    acc: k => P(`el radio de un círculo se multiplica por ${k}`, `the radius of a circle is multiplied by ${k}`), cant: P('su área', 'its area') },
  { id: 'rect-per', d: 1, s: 0, u: 'cm', f: t => 10 * t, med: t => P(`base ${3 * t} cm y altura ${2 * t} cm`, `base ${3 * t} cm and height ${2 * t} cm`),
    acc: k => P(`la base y la altura de un rectángulo se multiplican por ${k}`, `the base and the height of a rectangle are multiplied by ${k}`), cant: P('su perímetro', 'its perimeter'),
    porque: k => P(`el perímetro suma las dos bases y las dos alturas, y todas se multiplican por ${k}`, `the perimeter adds the two bases and the two heights, and all of them are multiplied by ${k}`) },
  { id: 'rect-area', d: 2, s: 0, u: 'cm²', f: t => 6 * t * t, med: t => P(`base ${3 * t} cm y altura ${2 * t} cm`, `base ${3 * t} cm and height ${2 * t} cm`),
    acc: k => P(`la base y la altura de un rectángulo se multiplican por ${k}`, `the base and the height of a rectangle are multiplied by ${k}`), cant: P('su área', 'its area') },
  { id: 'rect-base', d: 1, s: 0, u: 'cm²', f: t => 6 * t, med: t => P(`base ${3 * t} cm y altura 2 cm`, `base ${3 * t} cm and height 2 cm`),
    acc: k => P(`la base de un rectángulo se multiplica por ${k} y su altura no cambia`, `the base of a rectangle is multiplied by ${k} and its height stays the same`), cant: P('su área', 'its area'),
    porque: k => P(`el área es base · altura y solo la base se multiplica por ${k}: ${k} · 1 = ${k}`, `the area is base · height and only the base is multiplied by ${k}: ${k} · 1 = ${k}`) },
  { id: 'tri-per', d: 1, s: 0, u: 'cm', f: t => 12 * t, med: t => P(`lado ${4 * t} cm`, `side ${4 * t} cm`),
    acc: k => P(`el lado de un triángulo equilátero se multiplica por ${k}`, `the side of an equilateral triangle is multiplied by ${k}`), cant: P('su perímetro', 'its perimeter'),
    porque: k => P(`el perímetro es la suma de los tres lados y todos se multiplican por ${k}`, `the perimeter is the sum of the three sides and all of them are multiplied by ${k}`) },
];
export const cantidad3 = id => CANTIDADES.find(c => c.id === id);
export const KS = [2, 3, 4];
export const GRADOS = [0, 1, 2, 3];
const ERROR_DE_GRADO = { 0: 'no-cambia', 1: 'proporcional-al-lado', 2: 'cuadrado-sin-razon', 3: 'cubo-en-figura-plana' };

export function generar3Bruto(rng) {
  const q = rng.elegir(CANTIDADES), k = rng.elegir(KS), dc = rng.elegir([1, 2]);
  const opciones = rng.barajar(GRADOS).map(deg => ({ deg }));
  return { ej: 3, q: q.id, k, dc, d: q.d, opciones, correcta: opciones.findIndex(o => o.deg === q.d) };
}
export const generar3 = sinReservados(3, generar3Bruto);

/** null si acierta; si no, el id del error. */
export function error3(it, i) {
  const deg = it.opciones[i].deg;
  return deg === it.d ? null : ERROR_DE_GRADO[deg];
}
/** ¿Es cierta la afirmación del compañero? (segundo camino de los tests: por el grado.) */
export const afirmacionCierta = it => it.dc === it.d;

// --- Ej. 4: con qué precisión --------------------------------------------------------------------

/** `dec`: decimales que da el instrumento en la unidad `u`; `min`/`max`: en unidades de 10^-dec. */
export const INSTRUMENTOS = [
  { id: 'regla', u: 'cm', dec: 1, min: 30, max: 199, inst: P('una regla graduada en milímetros', 'a ruler marked in millimetres'), objeto: P('un lápiz', 'a pencil') },
  { id: 'cinta', u: 'm', dec: 2, min: 60, max: 230, inst: P('una cinta métrica graduada en centímetros', 'a tape measure marked in centimetres'), objeto: P('una mesa', 'a table') },
  { id: 'rueda', u: 'm', dec: 0, min: 91, max: 109, inst: P('una cinta de campo graduada en metros', 'a field tape marked in metres'), objeto: P('un campo de fútbol', 'a football pitch') },
  { id: 'calibre', u: 'mm', dec: 1, min: 31, max: 119, inst: P('un pie de rey graduado en décimas de milímetro', 'a calliper marked in tenths of a millimetre'), objeto: P('un tornillo', 'a screw') },
];
const instrumento = id => INSTRUMENTOS.find(c => c.id === id);
export const DIAMETRO_MIN = 30, DIAMETRO_MAX = 120;   // décimas de cm: de 3,0 a 12,0 cm (la tapa de un bote)

function generar4Instrumento(rng) {
  const c = rng.elegir(INSTRUMENTOS);
  let m;
  do m = rng.entero(c.min, c.max); while (m % 10 === 0);
  const coarse = c.dec === 0 ? dec(Math.round(m / 10) * 10, 0) : dec(Math.round(m / 10), c.dec - 1);
  const mas1 = dec(m * 10 + rng.entero(1, 9), c.dec + 1);
  let ext;
  do ext = rng.entero(11, 99); while (ext % 10 === 0);
  const mas2 = dec(m * 100 + ext, c.dec + 2);
  const todas = rng.barajar([
    { valor: dec(m, c.dec), error: null }, { valor: coarse, error: 'cifras-de-menos' },
    { valor: mas1, error: 'cifras-de-mas' }, { valor: mas2, error: 'cifras-de-mas' },
  ]);
  const opciones = todas.map(o => ({ ...textoOpcion(o.valor, c.u), valor: o.valor, error: o.error }));
  return { ej: 4, modo: 'instrumento', ctx: c.id, m, u: c.u, opciones, correcta: todas.findIndex(o => o.error === null) };
}
/** Longitud de la circunferencia con π = 3,14 de un diámetro dm (décimas de cm): las cuatro formas de darla. */
export function formasCalculo(dm) {
  const p = 314 * dm;   // milésimas de cm
  return { todas: dec(p, 3), centesimas: dec(Math.round(p / 10), 2), decimas: dec(Math.round(p / 100), 1), unidades: dec(Math.round(p / 1000), 0) };
}
function generar4Calculo(rng) {
  let dm, f, p;
  for (;;) {
    dm = rng.entero(DIAMETRO_MIN, DIAMETRO_MAX);
    if (dm % 10 === 0) continue;
    p = 314 * dm;
    f = formasCalculo(dm);
    const x = Math.round(p / 100);
    if (p % 10 === 0 || Math.round(p / 10) % 10 === 0 || x % 10 === 0) continue;
    if (new Set([f.todas, f.centesimas, f.decimas, f.unidades]).size < 4) continue;
    break;
  }
  const todas = rng.barajar([
    { valor: f.decimas, error: null }, { valor: f.unidades, error: 'cifras-de-menos' },
    { valor: f.centesimas, error: 'cifras-de-mas' }, { valor: f.todas, error: 'todas-las-cifras' },
  ]);
  const opciones = todas.map(o => ({ ...textoOpcion(o.valor, 'cm'), valor: o.valor, error: o.error }));
  return { ej: 4, modo: 'calculo', dm, d: dec(dm, 1), u: 'cm', opciones, correcta: todas.findIndex(o => o.error === null) };
}
export function generar4Bruto(rng) { return rng.azar() < 0.6 ? generar4Instrumento(rng) : generar4Calculo(rng); }
export const generar4 = sinReservados(4, generar4Bruto);
export const instrumento4 = it => instrumento(it.ctx);

/** null si acierta; si no, el id del error. */
export function error4(it, i) { return i === it.correcta ? null : it.opciones[i].error; }

// --- Ej. 5: en el plano o el mapa --------------------------------------------------------------------

export const LUGARES = [
  { id: 'hospital', letra: 'H', nombre: P('el hospital', 'the hospital') },
  { id: 'museo', letra: 'M', nombre: P('el museo', 'the museum') },
  { id: 'parque', letra: 'P', nombre: P('el parque', 'the park') },
  { id: 'teatro', letra: 'T', nombre: P('el teatro', 'the theatre') },
  { id: 'super', letra: 'S', nombre: P('el supermercado', 'the supermarket') },
  { id: 'gasolinera', letra: 'G', nombre: P('la gasolinera', 'the petrol station') },
  { id: 'zoo', letra: 'Z', nombre: P('el zoo', 'the zoo') },
  { id: 'restaurante', letra: 'R', nombre: P('el restaurante', 'the restaurant') },
  { id: 'universidad', letra: 'U', nombre: P('la universidad', 'the university') },
];
export const MODOS5 = ['tocar-coord', 'tocar-lugar', 'recorrido', 'leer-camino'];
export const TAMANO_MIN = 4, TAMANO_MAX = 6;

const dirOpuesta = { este: 'oeste', oeste: 'este', norte: 'sur', sur: 'norte' };
export const nombreCelda = c => G.nombreCasilla(c.col, c.fila);
export const celdaDe = (it, i) => ({ col: it.lugares[i].col, fila: it.lugares[i].fila });
const mismaCelda = (a, b) => a.col === b.col && a.fila === b.fila;

function ponerLugares(rng, columnas, filas, n) {
  const ocupadas = [];
  const ids = rng.barajar(LUGARES).slice(0, n);
  return ids.map(l => {
    let c;
    do c = { col: rng.entero(0, columnas - 1), fila: rng.entero(1, filas) }; while (ocupadas.some(o => mismaCelda(o, c)));
    ocupadas.push(c);
    return { id: l.id, letra: l.letra, ...c };
  });
}

/** Las cuatro formas equivocadas de describir el recorrido (y la buena), por valor. */
export function opcionesRecorrido(rng, desde, hasta) {
  const ok = G.recorrido(desde, hasta);
  const [a, b] = ok;
  const malas = [
    { r: [{ ...a, dir: dirOpuesta[a.dir] }, b], error: 'este-oeste-cambiados' },
    { r: [a, { ...b, dir: dirOpuesta[b.dir] }], error: 'norte-sur-cambiados' },
    { r: [{ ...a, dir: dirOpuesta[a.dir] }, { ...b, dir: dirOpuesta[b.dir] }], error: 'recorrido-al-reves' },
    a.casillas !== b.casillas
      ? { r: [{ ...a, casillas: b.casillas }, { ...b, casillas: a.casillas }], error: 'cuentas-cambiadas' }
      : { r: [{ ...a, casillas: a.casillas + 1 }, b], error: 'cuenta-de-mas' },
  ];
  const todas = rng.barajar([{ r: ok, error: null }, ...rng.barajar(malas).slice(0, 3)]);
  return { opciones: todas, correcta: todas.findIndex(o => o.error === null) };
}

export function generar5Bruto(rng) {
  const modo = rng.elegir(MODOS5);
  for (let i = 0; i < 500; i++) {
    const columnas = rng.entero(TAMANO_MIN, TAMANO_MAX), filas = rng.entero(TAMANO_MIN, TAMANO_MAX);
    const lugares = ponerLugares(rng, columnas, filas, rng.entero(3, 4));
    const base = { ej: 5, modo, columnas, filas, lugares };
    if (modo === 'tocar-lugar') {
      const l = rng.elegir(lugares);
      return { ...base, objetivo: { col: l.col, fila: l.fila }, lugarObjetivo: l.id };
    }
    if (modo === 'tocar-coord') {
      const c = { col: rng.entero(0, columnas - 1), fila: rng.entero(1, filas) };
      if (lugares.some(l => mismaCelda(l, c))) continue;
      return { ...base, objetivo: c };
    }
    const pares = [];
    lugares.forEach((p, a) => lugares.forEach((q, b) => { if (a !== b && p.col !== q.col && p.fila !== q.fila) pares.push([a, b]); }));
    if (!pares.length) continue;
    const [desde, hasta] = rng.elegir(pares);
    const { opciones, correcta } = opcionesRecorrido(rng, celdaDe(base, desde), celdaDe(base, hasta));
    return { ...base, desde, hasta, opciones, correcta };
  }
  throw new Error('No sale un ítem del ej. 5');
}
export const generar5 = sinReservados(5, generar5Bruto);

/** La casilla correcta de los ejercicios de tocar. */
export const casillaCorrecta = it => nombreCelda(it.objetivo);

/** null si acierta; si no, el id del error. `tocada`: el nombre de la casilla, como «B4». */
export function error5Tocar(it, tocada) {
  const t = G.leerCasilla(tocada), o = it.objetivo;
  if (!t) return 'otro-error';
  if (t.col === o.col && t.fila === o.fila) return null;
  if (it.modo === 'tocar-coord' && t.col === o.fila - 1 && t.fila === o.col + 1) return 'letra-y-numero-cambiados';
  if (t.col === o.col) return 'fila-mal';
  if (t.fila === o.fila) return 'columna-mal';
  return 'otro-error';
}
/** null si acierta; si no, el id del error. */
export function error5(it, i) { return i === it.correcta ? null : it.opciones[i].error; }

/** Adónde lleva una opción de recorrido. */
export const destinoOpcion = (it, i) => G.aplicarRecorrido(celdaDe(it, it.desde), it.opciones[i].r);
/** El camino a trazos del modo `leer-camino`: de `desde` al este/oeste y luego al norte/sur. */
export function camino5(it) {
  const d = celdaDe(it, it.desde), h = celdaDe(it, it.hasta);
  return [d, { col: h.col, fila: d.fila }, h];
}
