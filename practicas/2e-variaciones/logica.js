// Práctica de 2.º «Aumentos y disminuciones» (`2e-variaciones`, ficha 24 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-variaciones.test.js`. Los generadores devuelven DATOS (enteros); los
// textos los pone `textos.js`. Los valores de las respuestas y de los errores son racionales { n, d } con enteros.
// `s` es el signo de la variación: +1 aumento, −1 disminución; el índice de variación es (100 + s·p) / 100.
//
//   Ej. 1  en un paso: el índice (× 1,15) o la cantidad final. Cotas por contexto (cantidad y porcentaje, en `CTX1`).
//   Ej. 2  la cantidad inicial conocidas la final y el porcentaje (error típico: aplicar el porcentaje a la final).
//   Ej. 3  el porcentaje de variación conocidas la inicial y la final.
//   Ej. 4  dos variaciones seguidas: el índice total o el porcentaje total de aumento o de disminución.

import { huella } from '../_comun/proporcion.js';
import { deTexto } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'indice-sin-1': { nombre: { es: 'Ha usado solo el porcentaje como índice, sin sumar ni restar al 1', en: 'Used just the percentage as the multiplier, without adding to or taking from 1' } },
  'signo-al-reves': { nombre: { es: 'Ha restado donde había que sumar (o al revés)', en: 'Subtracted where it should add (or the other way round)' } },
  'solo-el-porcentaje': { nombre: { es: 'Ha calculado solo el porcentaje, sin sumarlo o restarlo a la cantidad', en: 'Worked out only the percentage, without adding or taking it away' } },
  'coma-1-izq': { nombre: { es: 'Ha movido la coma un lugar de más hacia la izquierda', en: 'Moved the decimal point one place too far to the left' } },
  'coma-1-der': { nombre: { es: 'Ha movido la coma un lugar de más hacia la derecha', en: 'Moved the decimal point one place too far to the right' } },
  'sin-dividir-100': { nombre: { es: 'Ha dejado el número del porcentaje sin dividir entre 100', en: 'Left the percentage number without dividing by 100' } },
  'aplica-a-la-final': { nombre: { es: 'Ha aplicado el porcentaje a la cantidad final, no a la inicial', en: 'Applied the percentage to the final amount, not the original one' } },
  'multiplica-por-el-indice': { nombre: { es: 'Ha multiplicado por el índice en vez de dividir entre él', en: 'Multiplied by the multiplier instead of dividing by it' } },
  'solo-diferencia': { nombre: { es: 'Ha dado la diferencia, no el porcentaje', en: 'Gave the difference, not the percentage' } },
  'sobre-la-final': { nombre: { es: 'Ha calculado el porcentaje sobre la cantidad final, no sobre la inicial', en: 'Worked out the percentage of the final amount, not the original' } },
  'no-resta-100': { nombre: { es: 'Ha dado el índice como porcentaje, sin quitar el 100 %', en: 'Gave the multiplier as a percentage, without taking off the 100%' } },
  'indice-en-vez-de-variacion': { nombre: { es: 'Ha dado la variación (0,38) donde pedían el índice (1,38), o al revés', en: 'Gave the change (0.38) where the multiplier (1.38) was asked for, or the other way round' } },
  'suma-de-porcentajes': { nombre: { es: 'Ha sumado los porcentajes en vez de multiplicar los índices', en: 'Added the percentages instead of multiplying the multipliers' } },
  'solo-un-indice': { nombre: { es: 'Ha usado solo uno de los dos índices', en: 'Used only one of the two multipliers' } },
};

// --- Racionales con enteros -------------------------------------------------------------

export const rac = (n, d = 1) => ({ n, d });
export const igualA = (v, r) => BigInt(v.m) * BigInt(r.d) === BigInt(r.n) * 10n ** BigInt(v.k);
export const mismoRac = (x, y) => x.n * y.d === y.n * x.d;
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
const rango = (a, b, paso = 1) => { const r = []; for (let x = a; x <= b; x += paso) r.push(x); return r; };
const mult10 = r => rac(r.n * 10, r.d);
const div10 = r => rac(r.n, r.d * 10);
/** El índice de variación (100 + s·p) / 100 como racional. */
export const indice = (s, p) => rac(100 + s * p, 100);

/**
 * Tarea 77: lo que teclea el alumno, como Decimal (o null). Los espacios son separadores de miles («43 750»). «1.200» o
 * «1,200» se leen como decimal (1,2), salvo que así fallen y como miles (1200) acierten: entonces es el separador de miles
 * (como hizo la 76 en 2e-problemas-fracciones). `errorDe(it, v)` es el del ejercicio: null si v es la buena.
 */
export function leerRespuesta(texto, it, errorDe) {
  const t = String(texto ?? '').trim().replace(/[\s\u00a0\u202f]+/g, '');
  const v = deTexto(t);
  if (/^\d{1,3}([.,]\d{3})+$/.test(t) && (v === null || errorDe(it, v) !== null)) {
    const w = deTexto(t.replace(/[.,]/g, ''));
    if (v === null || errorDe(it, w) === null) return w;
  }
  return v;
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `${it.tpl}|${it.ctx}|${it.tpl === 'final' ? `${it.A}|` : ''}${it.p}`;
export const clave2 = it => `${it.ctx}|${it.I}|${it.p}`;
export const clave3 = it => `${it.ctx}|${it.I}|${it.p}`;
export const clave4 = it => `${it.tpl}|${it.ctx}|${it.p1}|${it.p2}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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
function conErrores(generar, errores, minimo = 2) {
  return rng => {
    for (let i = 0; i < 500; i++) { const it = generar(rng); if (errores(it).length >= minimo) return it; }
    throw new Error('No se encuentra un ítem con errores suficientes');
  };
}

// --- Ejercicio 1: en un paso --------------------------------------------------------------------
// Cada contexto declara su signo `s`, las cantidades `A` y los porcentajes `p` creíbles; `entero`: la cantidad final es un
// número entero (personas, socios).

export const CTX1 = {
  sueldo: { s: 1, A: rango(900, 3000, 50), p: rango(2, 8), entero: false },
  alquiler: { s: 1, A: rango(400, 1500, 10), p: rango(2, 10), entero: false },
  entrada: { s: 1, A: rango(8, 60, 2), p: [5, 10, 15, 20, 25], entero: false }, // entrada de concierto
  poblacion: { s: 1, A: rango(2000, 80000, 1000), p: rango(1, 12), entero: true },
  rebajas: { s: -1, A: rango(20, 300, 5), p: [10, 15, 20, 25, 30, 40, 50], entero: false }, // una chaqueta
  movil: { s: -1, A: rango(150, 900, 10), p: [10, 15, 20, 25, 30, 35, 40], entero: false },
  consumo: { s: -1, A: rango(80, 250, 10), p: [5, 10, 15, 20, 25, 30], entero: false }, // m³ de agua al año de una familia
  socios: { s: -1, A: rango(200, 2000, 50), p: [5, 10, 15, 20, 25, 30], entero: true },
};

function base1(rng) {
  const tpl = rng.elegir(['indice', 'final']);
  const ctx = rng.elegir(Object.keys(CTX1));
  const C = CTX1[ctx];
  for (let i = 0; i < 5000; i++) {
    const A = rng.elegir(C.A), p = rng.elegir(C.p);
    if (!C.entero || (A * (100 + C.s * p)) % 100 === 0) return { tpl, ctx, s: C.s, A, p };
  }
  throw new Error('No se encuentra un ítem del ej. 1');
}
/** Lo que se pide: el índice (`indice`) o la cantidad final (`final`). */
export const respuesta1 = it => (it.tpl === 'indice' ? indice(it.s, it.p) : rac(it.A * (100 + it.s * it.p), 100));
export function errores1(it) {
  const a = respuesta1(it);
  const { s, p, A } = it;
  const cand = it.tpl === 'indice'
    ? [
      { id: 'indice-sin-1', ...rac(p, 100) },
      { id: 'signo-al-reves', ...indice(-s, p) },
      { id: 'coma-1-izq', ...div10(a) },
      { id: 'sin-dividir-100', ...rac(100 + s * p) },
    ]
    : [
      { id: 'solo-el-porcentaje', ...rac(A * p, 100) },
      { id: 'signo-al-reves', ...rac(A * (100 - s * p), 100) },
      { id: 'coma-1-izq', ...div10(a) },
      { id: 'coma-1-der', ...mult10(a) },
    ];
  return depurar(cand, a);
}
export const generar1 = sinReservados(1, conErrores(base1, errores1));
export const error1 = (it, v) => clasificar(v, respuesta1(it), errores1(it));

// --- Ejercicio 2: la cantidad inicial -----------------------------------------------------------
// Se da la final F = I · (100 + s·p) / 100; el alumno halla I.

export const CTX2 = {
  sueldo: { s: 1, I: rango(900, 3000, 100), p: rango(2, 8), ud: '€' },
  entradas: { s: 1, I: rango(200, 2000, 100), p: [5, 10, 15, 20, 25, 30, 40], ud: 'entradas' },
  rebajas: { s: -1, I: rango(30, 200, 10), p: [10, 15, 20, 25, 30, 40, 50], ud: '€' }, // unas zapatillas
  poblacion: { s: -1, I: rango(2000, 80000, 1000), p: rango(1, 10), ud: 'habitantes' },
};
function base2(rng) {
  const ctx = rng.elegir(Object.keys(CTX2));
  const C = CTX2[ctx];
  const I = rng.elegir(C.I), p = rng.elegir(C.p);
  return { ctx, s: C.s, I, p, F: rac(I * (100 + C.s * p), 100) };
}
export const respuesta2 = it => rac(it.I);
export function errores2(it) {
  const { s, p } = it;
  const F = it.F;
  const a = respuesta2(it);
  return depurar([
    { id: 'aplica-a-la-final', n: F.n * (100 - s * p), d: F.d * 100 },
    { id: 'multiplica-por-el-indice', n: F.n * (100 + s * p), d: F.d * 100 },
    { id: 'solo-el-porcentaje', n: F.n * p, d: F.d * 100 },
    { id: 'coma-1-izq', ...div10(a) },
  ], a);
}
export const generar2 = sinReservados(2, conErrores(base2, errores2));
export const error2 = (it, v) => clasificar(v, respuesta2(it), errores2(it));

// --- Ejercicio 3: el porcentaje de variación --------------------------------------------------------
// Se dan la inicial I y la final F; el alumno halla p (siempre positivo: la pregunta dice si sube o baja).

export const CTX3 = {
  precio: { s: 1, I: rango(10, 80, 5), p: rango(5, 40) }, // un juego
  sueldo: { s: 1, I: rango(900, 3000, 100), p: rango(2, 10) },
  visitas: { s: 1, I: rango(1000, 20000, 500), p: rango(10, 60, 5) },
  rebajas: { s: -1, I: rango(10, 60, 5), p: [10, 15, 20, 25, 30, 40, 50] }, // una camiseta
  poblacion: { s: -1, I: rango(5000, 90000, 1000), p: rango(2, 12) },
  consumo: { s: -1, I: rango(80, 250, 10), p: [5, 10, 15, 20, 25, 30] },
};
function base3(rng) {
  const ctx = rng.elegir(Object.keys(CTX3));
  const C = CTX3[ctx];
  const I = rng.elegir(C.I), p = rng.elegir(C.p);
  return { ctx, s: C.s, I, p, F: rac(I * (100 + C.s * p), 100) };
}
export const respuesta3 = it => rac(it.p);
export function errores3(it) {
  const { s, I, p, F } = it;
  const a = respuesta3(it);
  return depurar([
    { id: 'solo-diferencia', n: Math.abs(F.n - I * F.d), d: F.d },
    { id: 'sobre-la-final', n: 100 * Math.abs(F.n - I * F.d), d: F.n },
    { id: 'no-resta-100', ...rac(100 + s * p) },
    { id: 'coma-1-izq', ...div10(a) },
  ], a);
}
export const generar3 = sinReservados(3, conErrores(base3, errores3));
export const error3 = (it, v) => clasificar(v, respuesta3(it), errores3(it));

// --- Ejercicio 4: dos variaciones seguidas --------------------------------------------------------------
// `pares`: los signos [s1, s2] que tienen sentido en el contexto, con los porcentajes creíbles de cada variación.

export const CTX4 = {
  precio: { pares: [[1, -1], [-1, 1], [1, 1]], p: rango(5, 40, 5) },
  sueldo: { pares: [[1, 1]], p: rango(2, 8) },
  poblacion: { pares: [[1, -1], [-1, 1]], p: rango(2, 10) },
  suscriptores: { pares: [[1, -1], [1, 1]], p: rango(10, 50, 5) },
};
function base4(rng) {
  const tpl = rng.elegir(['indice', 'variacion']);
  const ctx = rng.elegir(Object.keys(CTX4));
  const C = CTX4[ctx];
  for (let i = 0; i < 5000; i++) {
    const [s1, s2] = rng.elegir(C.pares);
    const p1 = rng.elegir(C.p), p2 = rng.elegir(C.p);
    if ((100 + s1 * p1) * (100 + s2 * p2) !== 10000) return { tpl, ctx, s1, s2, p1, p2 };
  }
  throw new Error('No se encuentra un ítem del ej. 4');
}
/** El índice total, como racional. */
export const indiceTotal = it => rac((100 + it.s1 * it.p1) * (100 + it.s2 * it.p2), 10000);
/** El signo de la variación total: +1 si el índice total pasa de 1, −1 si queda por debajo. */
export const signoTotal = it => { const t = indiceTotal(it); return t.n > t.d ? 1 : -1; };
/** Lo que se pide: el índice total o el porcentaje de la variación total (positivo). */
export const respuesta4 = it => {
  const t = indiceTotal(it);
  return it.tpl === 'indice' ? t : rac(Math.abs(t.n - t.d) * 100, t.d);
};
export function errores4(it) {
  const t = indiceTotal(it);
  const a = respuesta4(it);
  const { s1, s2, p1, p2 } = it;
  const suma = s1 * p1 + s2 * p2;
  const cand = it.tpl === 'indice'
    ? [
      { id: 'suma-de-porcentajes', ...rac(100 + suma, 100) },
      { id: 'solo-un-indice', ...indice(s1, p1) },
      { id: 'indice-en-vez-de-variacion', ...rac(Math.abs(t.n - t.d), t.d) },
      { id: 'coma-1-izq', ...div10(a) },
    ]
    : [
      { id: 'suma-de-porcentajes', ...rac(Math.abs(suma)) },
      { id: 'no-resta-100', ...rac(t.n * 100, t.d) },
      { id: 'indice-en-vez-de-variacion', ...t },
      { id: 'coma-1-izq', ...div10(a) },
    ];
  return depurar(cand, a);
}
export const generar4 = sinReservados(4, conErrores(base4, errores4));
export const error4 = (it, v) => clasificar(v, respuesta4(it), errores4(it));
