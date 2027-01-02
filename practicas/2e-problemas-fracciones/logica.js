// Práctica de 2.º «Problemas con fracciones y decimales» (`2e-problemas-fracciones`, ficha 20 del reparto P2E): lógica pura
// (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-problemas-fracciones.test.js`. Los generadores devuelven
// DATOS (enteros); los textos los pone `textos.js`. Los valores de los errores son racionales { n, d } con enteros.
//
// Cotas de realismo (todo entero donde se cuentan cosas, y cada cantidad del enunciado de 4 o más):
//   dinero    ahorros de 40 a 800 €             depósito  de 60 a 1500 litros     libro    de 120 a 640 páginas
//   ruta      de 30 a 240 km                    instituto de 150 a 600 alumnos (ninguno tiene 40)
//   ej. 3     precios de tienda: cada artículo con su rango (un cuaderno 0,90-3,50 €, el queso 8-18 €/kg…); pago con billete
//             de 10, 20 o 50 €; pesos de 0,15 a 3,5 kg; cinta o cuerda de 2 a 12 m, o tabla de 2 a 5 m (`LARGOS`), cortada en
//             trozos de 0,15 a 0,90 m.

import { huella } from '../_comun/proporcion.js';
import { decimal, comparar, deTexto } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const CONTEXTOS = {
  dinero: { min: 40, max: 800, paso: 10 },
  litros: { min: 60, max: 1500, paso: 10 },
  paginas: { min: 120, max: 640, paso: 10 },
  km: { min: 30, max: 240, paso: 5 },
  personas: { min: 150, max: 600, paso: 10 },
};
export const IDS_CONTEXTO = Object.keys(CONTEXTOS);

export const ERRORES_PROPIOS = {
  'calcula-lo-que-queda': {
    nombre: { es: 'Ha calculado lo que queda en vez de la parte', en: 'Worked out what is left instead of the part' },
  },
  'divide-sin-multiplicar': {
    nombre: { es: 'Ha dividido entre el denominador y no ha multiplicado por el numerador', en: 'Divided by the denominator but did not multiply by the numerator' },
  },
  'fraccion-al-reves': {
    nombre: { es: 'Ha usado la fracción al revés', en: 'Used the fraction upside down' },
  },
  'solo-primer-paso': {
    nombre: { es: 'Se ha quedado en el primer paso', en: 'Stopped after the first step' },
  },
  'fraccion-del-total': {
    nombre: { es: 'Ha aplicado la segunda fracción al total, no a la parte', en: 'Applied the second fraction to the whole, not to the part' },
  },
  'olvida-numeradores': {
    nombre: { es: 'Ha dividido entre los denominadores y se ha olvidado de los numeradores', en: 'Divided by the denominators and forgot the numerators' },
  },
  'queda-en-vez-de-parte': {
    nombre: { es: 'Ha dado lo que queda en vez de lo que se pide', en: 'Gave what is left instead of what was asked' },
  },
  'total-en-vez-de-resto': {
    nombre: { es: 'Ha dado la cantidad de antes de la segunda fracción', en: 'Gave the amount before the second fraction' },
  },
  'fraccion-de-la-parte': {
    nombre: { es: 'Ha calculado la fracción de la parte, cuando la parte es la que se conoce', en: 'Took the fraction of the part when the part is the known amount' },
  },
  'multiplica-por-denominador': {
    nombre: { es: 'Ha multiplicado por el denominador sin dividir entre el numerador', en: 'Multiplied by the denominator without dividing by the numerator' },
  },
  'suma-la-fraccion-al-resto': {
    nombre: { es: 'Ha sumado al resto la fracción de lo que queda', en: 'Added the fraction of what is left to what is left' },
  },
  'olvida-lo-que-queda': {
    nombre: { es: 'Ha usado el denominador como si el resto fuera una parte', en: 'Used the denominator as if what is left were one part' },
  },
  'divide-solo-entre-lo-que-queda': {
    nombre: { es: 'Ha dividido entre las partes que quedan sin multiplicar por el total', en: 'Divided by the parts left without multiplying by the whole' },
  },
  'olvida-un-articulo': {
    nombre: { es: 'Se ha olvidado de uno de los artículos', en: 'Forgot one of the items' },
  },
  'da-el-gasto': {
    nombre: { es: 'Ha dado lo que cuesta, no lo que le devuelven', en: 'Gave the cost, not the change' },
  },
  'coma-corrida': {
    nombre: { es: 'Ha movido mal la coma: el resultado es 10 veces mayor o menor', en: 'Moved the decimal point wrongly: the result is 10 times too big or too small' },
  },
  'no-redondea': {
    nombre: { es: 'No ha redondeado a los céntimos', en: 'Did not round to the cents' },
  },
  'redondea-truncando': {
    nombre: { es: 'Ha cortado en vez de redondear', en: 'Cut the number off instead of rounding it' },
  },
  'redondea-al-alza': {
    nombre: { es: 'Ha redondeado hacia arriba: un trozo incompleto no cuenta', en: 'Rounded up: a piece that is not complete does not count' },
  },
  'redondea-al-mas-cercano': {
    nombre: { es: 'Ha redondeado al más cercano: un trozo incompleto no cuenta', en: 'Rounded to the nearest: a piece that is not complete does not count' },
  },
  'cociente-con-decimales': {
    nombre: { es: 'Ha dado el cociente con decimales: los trozos se cuentan enteros', en: 'Gave the quotient with decimals: pieces are counted whole' },
  },
};

// --- Racionales con enteros -------------------------------------------------------------

const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const rac = (n, d = 1) => ({ n, d });
/** ¿El decimal `v` (lo que tecleó el alumno) vale n/d? */
export const igualA = (v, r) => v.m * r.d === r.n * 10 ** v.k;

/**
 * Lo que teclea el alumno, como Decimal (o null). En los ej. 1 y 2 la respuesta es siempre un entero (litros, páginas…),
 * así que «1.200», «1,200» o «1 200» son el separador de miles: 1200 (leído como decimal sería 1,2, que nunca es la
 * respuesta). En el ej. 3 (euros, trozos) la coma y el punto son siempre la coma decimal.
 */
export function leerRespuesta(texto, ejercicio) {
  const t = String(texto ?? '').trim();
  if (ejercicio !== 3 && /^\d{1,3}[.,\s\u00a0\u202f]\d{3}$/.test(t)) return deTexto(t.replace(/[.,\s\u00a0\u202f]/, ''));
  return deTexto(t);
}
const mismoRac = (x, y) => x.n * y.d === y.n * x.d;
export const comoDecimal = r => {
  for (let k = 0; k <= 6; k++) if ((r.n * 10 ** k) % r.d === 0) return decimal((r.n * 10 ** k) / r.d, k);
  return null;
};

function depurar(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (!c || !Number.isFinite(c.n / c.d) || c.n <= 0 || mismoRac(c, buena) || salida.some(s => mismoRac(s, c))) continue;
    salida.push(c);
  }
  return salida;
}
function clasificar(v, buena, errores) {
  if (igualA(v, buena)) return null;
  return errores.find(e => igualA(v, e))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `${it.ctx}|${it.tipo}|${it.ask ?? ''}|${it.T}|${it.a}/${it.b}|${it.c ?? 0}/${it.d ?? 0}`;
export const clave2 = it => `${it.ctx}|${it.tipo}|${it.a}/${it.b}|${it.v}`;
export const clave3 = it => {
  if (it.tipo === 'cambio') return `cambio|${it.o1}|${it.n1}|${it.p1}|${it.o2}|${it.n2}|${it.p2}|${it.pago}`;
  if (it.tipo === 'peso') return `peso|${it.prod}|${it.p}|${it.q}`;
  return `trozos|${it.obj}|${it.L}|${it.l}`;
};
const CLAVES = [null, clave1, clave2, clave3];
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

const FRACCIONES = [
  [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8],
  [1, 10], [3, 10], [7, 10], [9, 10],
];
const entero = (x, d) => x % d === 0;
const totalAzar = (rng, ctx) => {
  const { min, max, paso } = CONTEXTOS[ctx];
  return rng.entero(Math.ceil(min / paso), Math.floor(max / paso)) * paso;
};

// --- Ejercicio 1: fracción de, de una fracción y del resto ------------------------------------

export const TIPOS1 = ['de', 'dede', 'resto'];

/** Los pasos del ítem con sus valores enteros: primera parte X, lo que queda R (resto), segunda parte Y. */
export function cantidades1(it) {
  const { T, a, b, c, d } = it;
  const X = (T / b) * a;
  if (it.tipo === 'de') return { X };
  if (it.tipo === 'dede') return { X, Y: (X / d) * c };
  const R = T - X;
  const Y = (R / d) * c;
  return { X, R, Y, F: R - Y };
}

export const respuestaEj1 = it => {
  const q = cantidades1(it);
  if (it.tipo === 'de') return q.X;
  if (it.tipo === 'dede') return q.Y;
  return it.ask === 'final' ? q.F : q.Y;
};

const base1 = rng => {
  for (let i = 0; i < 20000; i++) {
    const ctx = rng.elegir(IDS_CONTEXTO);
    const tipo = rng.elegir(TIPOS1);
    const [a, b] = rng.elegir(FRACCIONES);
    const T = totalAzar(rng, ctx);
    if (!entero(T, b)) continue;
    if (tipo === 'de') {
      if (T / b * a < 4) continue;
      return { ctx, tipo, T, a, b };
    }
    const [c, d] = rng.elegir(FRACCIONES);
    if (tipo === 'dede' && (b === 2 && d === 2)) continue;
    const X = T / b * a;
    if (tipo === 'dede') {
      if (!entero(X, d)) continue;
      const Y = X / d * c;
      if (Y < 4 || X === T) continue;
      return { ctx, tipo, T, a, b, c, d };
    }
    const R = T - X;
    if (!entero(R, d)) continue;
    const Y = R / d * c;
    const F = R - Y;
    if (Y < 4 || F < 4 || X < 4) continue;
    return { ctx, tipo, ask: rng.elegir(['segunda', 'final']), T, a, b, c, d };
  }
  throw new Error('No se encuentra un problema válido');
};
export const generarEj1 = sinReservados(1, rng => {
  for (let i = 0; i < 200; i++) { const it = base1(rng); if (erroresEj1(it).length >= 2) return it; }
  throw new Error('No se encuentra un problema con errores');
});

export function erroresEj1(it) {
  const { T, a, b, c, d } = it;
  const buena = rac(respuestaEj1(it));
  let c1 = [];
  if (it.tipo === 'de') {
    c1 = [
      { id: 'calcula-lo-que-queda', ...rac(T * (b - a), b) },
      { id: 'divide-sin-multiplicar', ...rac(T, b) },
      { id: 'fraccion-al-reves', ...rac(T * b, a) },
    ];
  } else if (it.tipo === 'dede') {
    c1 = [
      { id: 'solo-primer-paso', ...rac(T * a, b) },
      { id: 'fraccion-del-total', ...rac(T * c, d) },
      { id: 'olvida-numeradores', ...rac(T, b * d) },
    ];
  } else if (it.ask === 'final') {
    const q = cantidades1(it);
    c1 = [
      { id: 'queda-en-vez-de-parte', ...rac(q.Y) },
      { id: 'total-en-vez-de-resto', ...rac(q.R) },
      { id: 'fraccion-del-total', ...rac(T - (T * c) / d, 1) },
    ];
  } else {
    const q = cantidades1(it);
    c1 = [
      { id: 'fraccion-del-total', ...rac(T * c, d) },
      { id: 'total-en-vez-de-resto', ...rac(q.R) },
      { id: 'solo-primer-paso', ...rac(q.X) },
      { id: 'queda-en-vez-de-parte', ...rac(q.F) },
    ];
  }
  return depurar(c1, buena);
}
export const errorEj1 = (it, v) => clasificar(v, rac(respuestaEj1(it)), erroresEj1(it));

// --- Ejercicio 2: el total a partir de una parte -----------------------------------------------

export const respuestaEj2 = it => (it.tipo === 'parte' ? (it.v / it.a) * it.b : (it.v / (it.b - it.a)) * it.b);

const base2 = rng => {
  for (let i = 0; i < 20000; i++) {
    const ctx = rng.elegir(IDS_CONTEXTO);
    const tipo = rng.elegir(['parte', 'queda']);
    const [a, b] = rng.elegir(FRACCIONES);
    const T = totalAzar(rng, ctx);
    if (!entero(T, b)) continue;
    const v = tipo === 'parte' ? (T / b) * a : (T / b) * (b - a);
    if (v < 4 || (tipo === 'parte' && a === 1 && rng.azar() < 0.5)) continue;
    return { ctx, tipo, a, b, v };
  }
  throw new Error('No se encuentra un problema válido');
};
export const generarEj2 = sinReservados(2, rng => {
  for (let i = 0; i < 200; i++) { const it = base2(rng); if (erroresEj2(it).length >= 2) return it; }
  throw new Error('No se encuentra un problema con errores');
});

export function erroresEj2(it) {
  const { a, b, v } = it;
  const buena = rac(respuestaEj2(it));
  const c2 = it.tipo === 'parte'
    ? [
      { id: 'fraccion-de-la-parte', ...rac(v * a, b) },
      { id: 'multiplica-por-denominador', ...rac(v * b, 1) },
      { id: 'divide-sin-multiplicar', ...rac(v, a) },
      { id: 'fraccion-al-reves', ...rac(v * b, b - a) },
    ]
    : [
      { id: 'suma-la-fraccion-al-resto', ...rac(v * b + v * a, b) },
      { id: 'fraccion-al-reves', ...rac(v * b, a) },
      { id: 'olvida-lo-que-queda', ...rac(v * b, 1) },
      { id: 'divide-solo-entre-lo-que-queda', ...rac(v, b - a) },
    ];
  return depurar(c2, buena);
}
export const errorEj2 = (it, x) => clasificar(x, rac(respuestaEj2(it)), erroresEj2(it));

// --- Ejercicio 3: varios pasos con decimales ---------------------------------------------------

// Precios en céntimos por unidad. `pMin`/`pMax`, en céntimos; `paso`, el múltiplo de céntimos en que se pone el precio.
export const ARTICULOS = [
  { id: 'cuadernos', pMin: 90, pMax: 350, paso: 5 },
  { id: 'boligrafos', pMin: 40, pMax: 190, paso: 5 },
  { id: 'rotuladores', pMin: 80, pMax: 260, paso: 5 },
  { id: 'lapices', pMin: 30, pMax: 110, paso: 5 },
  { id: 'bocadillos', pMin: 180, pMax: 450, paso: 5 },
  { id: 'zumos', pMin: 90, pMax: 240, paso: 5 },
  { id: 'yogures', pMin: 35, pMax: 95, paso: 5 },
];
// Productos al peso: precio del kilo en céntimos y peso en milésimas de kg.
export const PRODUCTOS = [
  { id: 'manzanas', pMin: 120, pMax: 360, paso: 5, qMin: 500, qMax: 3500, qPaso: 50 },
  { id: 'patatas', pMin: 70, pMax: 220, paso: 5, qMin: 1000, qMax: 3500, qPaso: 50 },
  { id: 'queso', pMin: 800, pMax: 1800, paso: 10, qMin: 150, qMax: 850, qPaso: 5 },
  { id: 'jamon', pMin: 1200, pMax: 2800, paso: 10, qMin: 100, qMax: 500, qPaso: 5 },
  { id: 'merluza', pMin: 600, pMax: 2000, paso: 10, qMin: 300, qMax: 1500, qPaso: 5 },
];
export const CORTES = ['cinta', 'cuerda', 'tabla'];
/** Largo en cm de lo que se corta, por objeto (en el orden de CORTES): una tabla de madera no pasa de 5 m. */
export const LARGOS = [[200, 1200], [200, 1200], [200, 500]];

const enPasos = (rng, min, max, paso) => rng.entero(Math.ceil(min / paso), Math.floor(max / paso)) * paso;

/** Céntimos de un cambio: { gasto, cambio } en céntimos. */
export const cuentaCambio = it => {
  const gasto = it.n1 * it.p1 + it.n2 * it.p2;
  return { gasto, cambio: it.pago * 100 - gasto };
};
/** Precio de un peso en céntimos: exacto n/1000, redondeado y cortado. */
export const cuentaPeso = it => {
  const bruto = it.p * it.q;
  return { bruto, cientos: bruto / 1000, redondeado: Math.floor(bruto / 1000) + (bruto % 1000 >= 500 ? 1 : 0), cortado: Math.floor(bruto / 1000) };
};
/** Trozos: cm de la cinta y del trozo (enteros). */
export const cuentaTrozos = it => ({ enteros: Math.floor(it.L / it.l), resto: it.L % it.l });

export function respuestaEj3(it) {
  if (it.tipo === 'cambio') return decimal(cuentaCambio(it).cambio, 2);
  if (it.tipo === 'peso') return decimal(cuentaPeso(it).redondeado, 2);
  return decimal(cuentaTrozos(it).enteros, 0);
}

export const generarEj3 = sinReservados(3, rng => {
  for (let i = 0; i < 20000; i++) {
    const tipo = rng.elegir(['cambio', 'peso', 'trozos']);
    if (tipo === 'cambio') {
      const o1 = rng.entero(0, ARTICULOS.length - 1);
      let o2 = rng.entero(0, ARTICULOS.length - 1);
      if (o2 === o1) o2 = (o1 + 1) % ARTICULOS.length;
      const A = ARTICULOS[o1], B = ARTICULOS[o2];
      const it = {
        tipo, o1, o2, n1: rng.entero(2, 6), n2: rng.entero(2, 6),
        p1: enPasos(rng, A.pMin, A.pMax, A.paso), p2: enPasos(rng, B.pMin, B.pMax, B.paso), pago: rng.elegir([10, 20, 20, 50]),
      };
      const { gasto, cambio } = cuentaCambio(it);
      if (cambio < 100 || gasto < 500 || (it.p1 % 10 === 0 && it.p2 % 10 === 0)) continue;
      if (it.pago === 50 && gasto < 2500) continue;
      if (it.pago === 20 && gasto < 1000) continue;
      return it;
    }
    if (tipo === 'peso') {
      const prod = rng.entero(0, PRODUCTOS.length - 1);
      const P = PRODUCTOS[prod];
      const it = { tipo, prod, p: enPasos(rng, P.pMin, P.pMax, P.paso), q: enPasos(rng, P.qMin, P.qMax, P.qPaso) };
      const r = it.p * it.q % 1000;
      if (r === 0 || r === 500) continue;
      if (it.p * it.q < 20000 || it.p * it.q > 6000000) continue;
      return it;
    }
    const obj = rng.entero(0, CORTES.length - 1);
    const L = enPasos(rng, LARGOS[obj][0], LARGOS[obj][1], 10);
    const l = enPasos(rng, 15, 90, 5);
    const it = { tipo, obj, L, l };
    const { enteros, resto } = cuentaTrozos(it);
    if (resto === 0 || enteros < 4 || enteros > 40) continue;
    return it;
  }
  throw new Error('No se encuentra un ítem válido');
});

export function erroresEj3(it) {
  const buena = rac(respuestaEj3(it).m, 10 ** respuestaEj3(it).k);
  let c3;
  if (it.tipo === 'cambio') {
    const { gasto, cambio } = cuentaCambio(it);
    c3 = [
      { id: 'olvida-un-articulo', ...rac(it.pago * 100 - it.n1 * it.p1, 100) },
      { id: 'olvida-un-articulo', ...rac(it.pago * 100 - it.n2 * it.p2, 100) },
      { id: 'da-el-gasto', ...rac(gasto, 100) },
      { id: 'coma-corrida', ...rac(cambio, 1000) },
      { id: 'coma-corrida', ...rac(cambio, 10) },
    ];
  } else if (it.tipo === 'peso') {
    const c = cuentaPeso(it);
    c3 = [
      { id: 'no-redondea', ...rac(c.bruto, 100000) },
      { id: 'redondea-truncando', ...rac(c.cortado, 100) },
      { id: 'coma-corrida', ...rac(c.redondeado, 1000) },
      { id: 'coma-corrida', ...rac(c.redondeado, 10) },
    ];
  } else {
    const { enteros } = cuentaTrozos(it);
    c3 = [
      { id: 'redondea-al-alza', ...rac(enteros + 1) },
      { id: 'cociente-con-decimales', ...rac(Math.floor((it.L * 100) / it.l), 100) },
      { id: 'redondea-al-mas-cercano', ...rac(Math.round(it.L / it.l)) },
    ];
  }
  return depurar(c3, buena);
}
export const errorEj3 = (it, v) => clasificar(v, (() => { const b = respuestaEj3(it); return rac(b.m, 10 ** b.k); })(), erroresEj3(it));

export { comparar, mcd };
