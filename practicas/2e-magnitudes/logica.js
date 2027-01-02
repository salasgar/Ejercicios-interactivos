// Práctica de 2.º «¿Directa, inversa o ninguna?» (`2e-magnitudes`, ficha 21 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-magnitudes.test.js`. Los generadores devuelven DATOS (enteros); los textos
// los pone `textos.js`. Los valores de los errores son racionales { n, d } con enteros.
//
//   Ej. 1  el término que falta de a/b = c/d       términos enteros de 1 a 150; el que falta, entero
//   Ej. 2  el banco de situaciones de `directa-o-inversa` (1.º), ya revisado: cada una con su condición explícita
//   Ej. 3  tablas de 4 columnas, un hueco o la constante. Cotas de realismo (x de 1.ª fila, y de 2.ª):
//     directas   kilos de fresas 1-12 a 2-6 €/kg · entradas 2-12 a 5-14 € · horas 2-10 a 9-20 €/h ·
//                raciones 2-12 a 60-100 g de pasta por persona · grifo 2-20 min a 4-15 L/min
//     inversas   obreros 2-12 (obra de 24-72 días de uno, de 2 a 36 días) · grifos 2-12 (depósito de 24-48 h-grifo, 2-24 h) ·
//                velocidad 30-120 km/h en un viaje de 120-360 km (1-12 h) · amigos 2-12 con un regalo de 60-240 € (≥ 5 €) ·
//                páginas por día 10-60 con un libro de 120-360 páginas (2-20 días)

import { huella } from '../_comun/proporcion.js';
import { errorDe, generarSituacion, BANCO, CLASES, claseDePar } from '../directa-o-inversa/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export { BANCO, CLASES, claseDePar, errorDe };

export const ERRORES_PROPIOS = {
  'producto-sin-dividir': {
    nombre: { es: 'Ha multiplicado los dos términos y no ha dividido', en: 'Multiplied the two terms and did not divide' },
  },
  'cruzado-mal': {
    nombre: { es: 'Ha cruzado mal los términos', en: 'Crossed the terms the wrong way' },
  },
  'suma-lo-mismo': {
    nombre: { es: 'Ha sumado la misma cantidad en vez de multiplicar', en: 'Added the same amount instead of multiplying' },
  },
  'compensa-con-la-resta': {
    nombre: { es: 'Ha restado lo que la otra cantidad sube', en: 'Subtracted what the other amount goes up by' },
  },
  'usa-la-otra-constante': {
    nombre: { es: 'Ha usado la regla de la otra proporcionalidad', en: 'Used the rule of the other kind of proportion' },
  },
  'opera-al-reves': {
    nombre: { es: 'Ha multiplicado donde había que dividir, o al revés', en: 'Multiplied where it had to divide, or the other way round' },
  },
  'producto-en-vez-de-cociente': {
    nombre: { es: 'Ha multiplicado x por y: en la directa se divide', en: 'Multiplied x by y: in direct proportion you divide' },
  },
  'cociente-en-vez-de-producto': {
    nombre: { es: 'Ha dividido y entre x: en la inversa se multiplica', en: 'Divided y by x: in inverse proportion you multiply' },
  },
  'cociente-al-reves': {
    nombre: { es: 'Ha dividido x entre y, al revés', en: 'Divided x by y, the wrong way round' },
  },
  'suma-de-los-datos': {
    nombre: { es: 'Ha sumado x e y', en: 'Added x and y' },
  },
};

// --- Racionales con enteros -------------------------------------------------------------

const rac = (n, d = 1) => ({ n, d });
/** ¿El decimal `v` (lo que tecleó el alumno) vale n/d? */
export const igualA = (v, r) => v.m * r.d === r.n * 10 ** v.k;
const mismoRac = (x, y) => x.n * y.d === y.n * x.d;
export const comoDecimal = r => {
  for (let k = 0; k <= 6; k++) if ((r.n * 10 ** k) % r.d === 0) return { m: (r.n * 10 ** k) / r.d, k };
  return null;
};
function depurar(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (!c || c.d === 0 || c.n <= 0 || mismoRac(c, buena) || salida.some(s => mismoRac(s, c))) continue;
    salida.push(c);
  }
  return salida;
}
function clasificar(v, buena, errores) {
  if (igualA(v, buena)) return null;
  return errores.find(e => igualA(v, e))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `${it.t.join('/')}|${it.falta}`;
export const clave2 = it => it.id;
export const clave3 = it => `${it.ctx}|${it.modo}|${it.K}|${it.xs.join(',')}|${it.col ?? ''}${it.que ?? ''}`;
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

const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

// --- Ejercicio 1: el término que falta ------------------------------------------------------

/** t = [a, b, c, d] con a/b = c/d; `falta` es el índice del término que se pide. */
export const respuestaEj1 = it => it.t[it.falta];
/** El término que comparte producto cruzado con el que falta, y los otros dos. */
export const cruzados1 = it => {
  const k = it.t[[3, 2, 1, 0][it.falta]];
  const otros = it.falta === 0 || it.falta === 3 ? [it.t[1], it.t[2]] : [it.t[0], it.t[3]];
  return { k, o1: otros[0], o2: otros[1] };
};

const base1 = rng => {
  for (let i = 0; i < 20000; i++) {
    const p = rng.entero(1, 9), q = rng.entero(1, 9);
    if (p === q || mcd(p, q) !== 1) continue;
    const m1 = rng.entero(1, 16), m2 = rng.entero(1, 16);
    if (m1 === m2) continue;
    const [a, b, c, d] = [p * m1, q * m1, p * m2, q * m2];
    if (Math.max(a, b, c, d) > 150) continue;
    return { t: [a, b, c, d], falta: rng.entero(0, 3) };
  }
  throw new Error('No se encuentra una proporción válida');
};

export function erroresEj1(it) {
  const [a, b, c, d] = it.t;
  const buena = rac(respuestaEj1(it));
  const { k, o1, o2 } = cruzados1(it);
  const suma = [b - d + c, a + d - c, d - b + a, c + b - a][it.falta];
  return depurar([
    { id: 'producto-sin-dividir', ...rac(o1 * o2) },
    { id: 'cruzado-mal', ...rac(k * o1, o2) },
    { id: 'cruzado-mal', ...rac(k * o2, o1) },
    { id: 'suma-lo-mismo', ...rac(suma) },
  ], buena);
}
export const generarEj1 = sinReservados(1, rng => {
  for (let i = 0; i < 200; i++) { const it = base1(rng); if (erroresEj1(it).length >= 2) return it; }
  throw new Error('No se encuentra una proporción con errores');
});
export const errorEj1 = (it, v) => clasificar(v, rac(respuestaEj1(it)), erroresEj1(it));

// --- Ejercicio 2: una situación, tres botones --------------------------------------------------

export const generarEj2 = sinReservados(2, generarSituacion);
export const errorEj2 = (it, elegida) => (elegida === it.clase ? null : errorDe(it.clase, elegida));

// --- Ejercicio 3: completa la tabla ------------------------------------------------------------

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const DIRECTAS = {
  fruta: { xs: rango(1, 12), K: rango(2, 6) },
  entradas: { xs: rango(2, 12), K: rango(5, 14) },
  trabajo: { xs: rango(2, 10), K: rango(9, 20) },
  raciones: { xs: rango(2, 12), K: [60, 70, 80, 90, 100] },
  grifo: { xs: rango(2, 20), K: rango(4, 15) },
};
export const INVERSAS = {
  obreros: { xs: rango(2, 12), K: [24, 36, 48, 60, 72], ymin: 2, ymax: 36 },
  grifos: { xs: rango(2, 12), K: [24, 36, 48], ymin: 2, ymax: 24 },
  velocidad: { xs: [30, 40, 50, 60, 80, 90, 100, 120], K: [120, 180, 240, 360], ymin: 1, ymax: 12 },
  amigos: { xs: rango(2, 12), K: [60, 120, 180, 240], ymin: 5, ymax: 120 },
  paginas: { xs: [10, 15, 20, 30, 40, 60], K: [120, 180, 240, 360], ymin: 2, ymax: 20 },
};
export const CONTEXTOS3 = { ...DIRECTAS, ...INVERSAS };
export const tipoDe = ctx => (ctx in DIRECTAS ? 'directa' : 'inversa');

export const yDe = (it, x) => (it.tipo === 'directa' ? it.K * x : it.K / x);
export const ys = it => it.xs.map(x => yDe(it, x));
/** La columna completa que se usa de referencia al explicar. */
export const refDe = it => (it.col === 0 ? 1 : 0);
/** El valor que se pide: el hueco o la constante. */
export function respuestaEj3(it) {
  if (it.modo === 'constante') return it.K;
  return it.que === 'x' ? it.xs[it.col] : yDe(it, it.xs[it.col]);
}

const base3 = rng => {
  for (let i = 0; i < 20000; i++) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS3));
    const C = CONTEXTOS3[ctx];
    const tipo = tipoDe(ctx);
    const K = rng.elegir(C.K);
    const pool = tipo === 'directa' ? C.xs : C.xs.filter(x => K % x === 0 && K / x >= C.ymin && K / x <= C.ymax);
    if (pool.length < 4) continue;
    const xs = rng.barajar(pool).slice(0, 4).sort((a, b) => a - b);
    const modo = rng.azar() < 0.3 ? 'constante' : 'hueco';
    if (modo === 'constante') return { ctx, tipo, modo, K, xs };
    return { ctx, tipo, modo, K, xs, col: rng.entero(0, 3), que: rng.elegir(['x', 'y']) };
  }
  throw new Error('No se encuentra una tabla válida');
};

export function erroresEj3(it) {
  const buena = rac(respuestaEj3(it));
  const directa = it.tipo === 'directa';
  if (it.modo === 'constante') {
    const x = it.xs[0], y = yDe(it, x);
    return depurar(directa
      ? [{ id: 'producto-en-vez-de-cociente', ...rac(x * y) }, { id: 'cociente-al-reves', ...rac(x, y) }, { id: 'suma-lo-mismo', ...rac(y - x) }]
      : [{ id: 'cociente-en-vez-de-producto', ...rac(y, x) }, { id: 'cociente-al-reves', ...rac(x, y) }, { id: 'suma-de-los-datos', ...rac(x + y) }], buena);
  }
  const r = refDe(it), xr = it.xs[r], yr = yDe(it, xr), xj = it.xs[it.col], yj = yDe(it, xj), K = it.K;
  let c;
  if (it.que === 'y') {
    c = directa
      ? [{ id: 'suma-lo-mismo', ...rac(yr + xj - xr) }, { id: 'usa-la-otra-constante', ...rac(xr * yr, xj) }, { id: 'opera-al-reves', ...rac(xj, K) }]
      : [{ id: 'compensa-con-la-resta', ...rac(yr - (xj - xr)) }, { id: 'usa-la-otra-constante', ...rac(yr * xj, xr) }, { id: 'opera-al-reves', ...rac(K * xj) }];
  } else {
    c = directa
      ? [{ id: 'suma-lo-mismo', ...rac(xr + yj - yr) }, { id: 'usa-la-otra-constante', ...rac(xr * yr, yj) }, { id: 'opera-al-reves', ...rac(yj * K) }]
      : [{ id: 'compensa-con-la-resta', ...rac(xr - (yj - yr)) }, { id: 'usa-la-otra-constante', ...rac(xr * yj, yr) }, { id: 'opera-al-reves', ...rac(K * yj) }];
  }
  return depurar(c, buena);
}
export const generarEj3 = sinReservados(3, rng => {
  for (let i = 0; i < 200; i++) { const it = base3(rng); if (erroresEj3(it).length >= 2) return it; }
  throw new Error('No se encuentra una tabla con errores');
});
export const errorEj3 = (it, v) => clasificar(v, rac(respuestaEj3(it)), erroresEj3(it));

export { mcd };
