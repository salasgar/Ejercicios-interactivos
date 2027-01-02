// Práctica de 2.º «Porcentajes» (`2e-porcentajes`, ficha 23 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-porcentajes.test.js`. Los generadores devuelven DATOS (enteros); los textos los
// pone `textos.js`. Un porcentaje se guarda en décimas de por ciento (`t`: 125 es 12,5 %); los valores de los errores
// son racionales { n, d } con enteros.
//
//   Ej. 1  tres escrituras: % → decimal, decimal → %, fracción → %. Porcentajes menores que 1 (0,1-0,9), normales (1-99,
//            y 2,5 · 7,5 · 12,5 …), y mayores que 100 (105-300).
//   Ej. 2  interpretar: más de 100 → «f veces lo de antes» (cotas de p por contexto); menos de 1 → «k de cada 1000»
//            (0,1-0,9 %). Cuatro opciones; los distractores son la coma movida mal.
//   Ej. 3  el p % de A, con resultado entero. Cotas por contexto: tienda 200-2000 camisetas · banco 1000-20000 € al 0,5-4 % ·
//            municipio 2000-80000 habitantes (10-35 %) · embalse 100-900 hm³ (5-95 %) · museo 1000-50000 visitas (110-200 %) ·
//            fábrica 500-5000 bicicletas (110-250 %)
//   Ej. 4  qué porcentaje es una cantidad de otra (parte, o más del 100 %) y el total conocidos la parte y el porcentaje.

import { huella } from '../_comun/proporcion.js';
import { deTexto } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'coma-1-izq': { nombre: { es: 'Ha movido la coma un lugar de más hacia la izquierda', en: 'Moved the decimal point one place too far to the left' } },
  'coma-1-der': { nombre: { es: 'Ha movido la coma un lugar de más hacia la derecha', en: 'Moved the decimal point one place too far to the right' } },
  'coma-2-der': { nombre: { es: 'Ha movido la coma dos lugares de más hacia la derecha', en: 'Moved the decimal point two places too far to the right' } },
  'sin-dividir-100': { nombre: { es: 'Ha dejado el número del porcentaje sin dividir entre 100', en: 'Left the percentage number without dividing by 100' } },
  'sin-por-100': { nombre: { es: 'Se ha quedado en el decimal y no ha multiplicado por 100', en: 'Stopped at the decimal and did not multiply by 100' } },
  'fraccion-al-reves': { nombre: { es: 'Ha dividido el denominador entre el numerador', en: 'Divided the denominator by the numerator' } },
  'cociente-al-reves': { nombre: { es: 'Ha dividido al revés', en: 'Divided the wrong way round' } },
  'solo-el-exceso': { nombre: { es: 'Ha calculado solo lo que pasa del 100 %', en: 'Worked out only the part over 100 %' } },
  'el-complementario': { nombre: { es: 'Ha calculado lo que queda, no el porcentaje pedido', en: 'Worked out what is left, not the percentage asked for' } },
  'pct-de-la-parte': { nombre: { es: 'Ha calculado el porcentaje de la parte, no el total', en: 'Worked out the percentage of the part, not the whole' } },
  'olvida-dividir-entre-p': { nombre: { es: 'Ha multiplicado por 100 y no ha dividido entre el porcentaje', en: 'Multiplied by 100 and did not divide by the percentage' } },
  'olvida-por-100': { nombre: { es: 'Ha dividido entre el porcentaje y no ha multiplicado por 100', en: 'Divided by the percentage and did not multiply by 100' } },
};

// --- Racionales con enteros -------------------------------------------------------------

export const rac = (n, d = 1) => ({ n, d });
/** ¿El decimal `v` (lo que tecleó el alumno) vale n/d? */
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
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const rango = (a, b, paso = 1) => { const r = []; for (let x = a; x <= b; x += paso) r.push(x); return r; };
const por = (r, k) => rac(r.n * k.n, r.d * k.d);
const mult10 = r => rac(r.n * 10, r.d);
const div10 = r => rac(r.n, r.d * 10);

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

export const clave1 = it => `${it.tpl}|${it.tpl === 'frac-pct' ? `${it.n}/${it.d}` : it.t}`;
export const clave2 = it => `${it.tpl}|${it.ctx}|${it.t}`;
export const clave3 = it => `${it.ctx}|${it.A}|${it.t}`;
export const clave4 = it => `${it.tpl}|${it.ctx}|${it.a}|${it.T ?? it.p}`;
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

// --- Ejercicio 1: tres escrituras ------------------------------------------------------------

/** Porcentajes en décimas de por ciento, por categoría. */
export const T_MENOR = rango(1, 9);
export const T_ORDINARIO = rango(1, 99).map(p => p * 10);
export const T_MEDIO = [25, 75, 125, 175, 225, 375, 625, 875];
export const T_MAYOR = rango(105, 300, 5).map(p => p * 10);
export const DENOMINADORES = [2, 4, 5, 8, 10, 20, 25, 40, 50];
export const FRACCIONES = [];
for (const d of DENOMINADORES) for (let n = 1; n <= 2 * d; n++) if (n !== d && mcd(n, d) === 1 && (200 * n) % d === 0) FRACCIONES.push({ n, d });
export const TPL1 = ['pct-dec', 'dec-pct', 'frac-pct'];

function base1(rng) {
  const tpl = rng.elegir(TPL1);
  if (tpl === 'frac-pct') return { tpl, ...rng.elegir(FRACCIONES) };
  const t = rng.elegir(rng.elegir([T_MENOR, T_ORDINARIO, T_MEDIO, T_MAYOR]));
  return { tpl, t };
}
/** Lo que se pide: el decimal (pct-dec) o el porcentaje (dec-pct, frac-pct). */
export const respuesta1 = it => (it.tpl === 'pct-dec' ? rac(it.t, 1000) : it.tpl === 'dec-pct' ? rac(it.t, 10) : rac(100 * it.n, it.d));
export function errores1(it) {
  const a = respuesta1(it);
  const ids = it.tpl === 'pct-dec'
    ? [['coma-1-der', mult10(a)], ['sin-dividir-100', por(a, rac(100))], ['coma-1-izq', div10(a)]]
    : it.tpl === 'dec-pct'
      ? [['coma-1-izq', div10(a)], ['coma-1-der', mult10(a)], ['sin-por-100', rac(a.n, a.d * 100)]]
      : [['sin-por-100', rac(it.n, it.d)], ['fraccion-al-reves', rac(100 * it.d, it.n)], ['coma-1-izq', div10(a)], ['coma-1-der', mult10(a)]];
  const ok = depurar(ids.map(([id, r]) => ({ id, ...r })), a);
  return ok;
}
export const generar1 = sinReservados(1, conErrores(base1, errores1));
export const error1 = (it, v) => clasificar(v, respuesta1(it), errores1(it));

// --- Ejercicio 2: interpretar ----------------------------------------------------------------
// «más»: p % (p > 100) de lo de antes → f = p/100 veces. «menos»: p % (p < 1) → k = 10·p de cada 1000.
// `pmax`: el mayor porcentaje creíble en el contexto.

export const MAS = {
  socios: { pmax: 250 },
  visitas: { pmax: 300 },
  precio: { pmax: 200 },
  produccion: { pmax: 300 },
  poblacion: { pmax: 250 },
};
export const P_MAS = [110, 120, 125, 130, 140, 150, 175, 180, 200, 220, 250, 300];
export const MENOS = { piezas: {}, huevos: {}, cartas: {}, vuelos: {} };

function base2(rng) {
  const tpl = rng.elegir(['mas', 'menos']);
  if (tpl === 'menos') return { tpl, ctx: rng.elegir(Object.keys(MENOS)), t: rng.elegir(T_MENOR) };
  const ctx = rng.elegir(Object.keys(MAS));
  const t = 10 * rng.elegir(P_MAS.filter(p => p <= MAS[ctx].pmax));
  return { tpl, ctx, t };
}
/** El valor bueno de la opción: f (más) o k (menos), como racional. */
export const valor2 = it => (it.tpl === 'mas' ? rac(it.t, 1000) : rac(it.t, 1));
export function opciones2(it, rng) {
  const a = valor2(it);
  const lista = [
    { r: a, error: null },
    { r: por(a, rac(100)), error: 'coma-2-der' },
    { r: mult10(a), error: 'coma-1-der' },
    { r: div10(a), error: 'coma-1-izq' },
  ];
  return rng.barajar(lista);
}
export const generar2 = sinReservados(2, rng => { const it = base2(rng); return { ...it, opciones: opciones2(it, rng) }; });
export const correcta2 = it => it.opciones.findIndex(o => o.error === null);
export const errorElegido2 = (it, i) => it.opciones[i].error;

// --- Ejercicio 3: el p % de una cantidad --------------------------------------------------------
// `A`: cantidades posibles; `ts`: porcentajes posibles en décimas.

const PCT = ps => ps.map(p => Math.round(p * 10));
export const CTX3 = {
  tienda: { A: rango(200, 2000, 10), t: PCT([2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 45, 60, 75, 80]) },
  banco: { A: rango(1000, 20000, 500), t: PCT([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]) },
  municipio: { A: rango(2000, 80000, 1000), t: PCT([10, 12.5, 15, 17.5, 20, 22.5, 25, 30, 35]) },
  embalse: { A: rango(100, 900, 50), t: PCT(rango(5, 95, 5)) },
  museo: { A: rango(1000, 50000, 1000), t: PCT([110, 115, 120, 125, 130, 140, 150, 160, 175, 180, 200]) },
  fabrica: { A: rango(500, 5000, 100), t: PCT([110, 120, 125, 130, 140, 150, 175, 200, 250]) },
};
export const respuesta3 = it => rac(it.A * it.t, 1000);

function base3(rng) {
  const ctx = rng.elegir(Object.keys(CTX3));
  const C = CTX3[ctx];
  for (let i = 0; i < 5000; i++) {
    const A = rng.elegir(C.A), t = rng.elegir(C.t);
    if ((A * t) % 1000 === 0) return { ctx, A, t };
  }
  throw new Error('No se encuentra un ítem del ej. 3');
}
export function errores3(it) {
  const r = respuesta3(it);
  return depurar([
    { id: 'sin-dividir-100', ...rac(it.A * it.t, 10) },
    { id: 'coma-1-izq', ...div10(r) },
    { id: 'coma-1-der', ...mult10(r) },
    it.t > 1000 ? { id: 'solo-el-exceso', ...rac(it.A * (it.t - 1000), 1000) } : { id: 'el-complementario', ...rac(it.A * 1000 - it.A * it.t, 1000) },
  ], r);
}
export const generar3 = sinReservados(3, conErrores(base3, errores3));
export const error3 = (it, v) => clasificar(v, respuesta3(it), errores3(it));

// --- Ejercicio 4: qué porcentaje, cuál es el total -----------------------------------------------
//   parte  a de T  →  p % = 100·a/T, en medias y entre el 5 y el 95 %
//   comp   B es el p % de A (p > 100)  →  p % = 100·B/A
//   total  a es el p % del total  →  T = 100·a/p

export const PARTE = {
  examen: { T: [20, 25, 40, 50] },
  instituto: { T: [200, 250, 400, 500, 800, 1000] },
  encuesta: { T: [100, 200, 250, 400, 500, 1000] },
};
export const COMP = {
  visitas: { A: rango(1000, 20000, 200), p: [110, 120, 125, 150, 160, 175, 200, 250] },
  bicis: { A: rango(500, 5000, 100), p: [110, 120, 125, 150, 175, 200, 250] },
};
export const TOTAL = {
  alumnos: { T: rango(200, 1500, 10), p: [5, 10, 12, 15, 20, 25, 30, 40, 45, 50, 60, 75, 80] },
  libro: { T: rango(100, 600, 10), p: [10, 15, 20, 25, 30, 40, 50, 60, 75, 80] },
  bici: { T: rango(100, 1500, 10), p: [10, 20, 25, 30, 40, 50, 60, 75, 80] },
  votos: { T: rango(500, 20000, 100), p: [5, 10, 20, 25, 30, 40, 45, 50] },
};

function baseParte(rng) {
  const ctx = rng.elegir(Object.keys(PARTE));
  for (let i = 0; i < 5000; i++) {
    const T = rng.elegir(PARTE[ctx].T), a = rng.entero(1, T - 1);
    if ((200 * a) % T === 0 && 20 * a >= T && 20 * a <= 19 * T) return { tpl: 'parte', ctx, a, T };
  }
  throw new Error('No se encuentra una parte válida');
}
function baseComp(rng) {
  const ctx = rng.elegir(Object.keys(COMP));
  const A = rng.elegir(COMP[ctx].A), p = rng.elegir(COMP[ctx].p);
  return { tpl: 'comp', ctx, a: (A * p) / 100, T: A, p };
}
function baseTotal(rng) {
  const ctx = rng.elegir(Object.keys(TOTAL));
  for (let i = 0; i < 5000; i++) {
    const T = rng.elegir(TOTAL[ctx].T), p = rng.elegir(TOTAL[ctx].p);
    if ((T * p) % 100 === 0) return { tpl: 'total', ctx, a: (T * p) / 100, p, T };
  }
  throw new Error('No se encuentra un total válido');
}
function base4(rng) {
  const tpl = rng.elegir(['parte', 'comp', 'total']);
  return tpl === 'parte' ? baseParte(rng) : tpl === 'comp' ? baseComp(rng) : baseTotal(rng);
}
/** Lo que se pide: un porcentaje (parte, comp) o el total (total). En `comp`, `a` es la cantidad de ahora y `T` la de antes. */
export const respuesta4 = it => (it.tpl === 'total' ? rac(it.T) : rac(100 * it.a, it.T));
export function errores4(it) {
  const r = respuesta4(it);
  const { a } = it;
  if (it.tpl === 'total') {
    return depurar([
      { id: 'pct-de-la-parte', ...rac(a * it.p, 100) },
      { id: 'olvida-dividir-entre-p', ...rac(100 * a) },
      { id: 'olvida-por-100', ...rac(a, it.p) },
    ], r);
  }
  return depurar([
    { id: 'sin-por-100', ...rac(a, it.T) },
    { id: 'cociente-al-reves', ...rac(100 * it.T, a) },
    it.tpl === 'comp' ? { id: 'solo-el-exceso', ...rac(100 * (a - it.T), it.T) } : { id: 'el-complementario', ...rac(100 * (it.T - a), it.T) },
    { id: 'coma-1-izq', ...div10(r) },
  ], r);
}
export const generar4 = sinReservados(4, conErrores(base4, errores4));
export const error4 = (it, v) => clasificar(v, respuesta4(it), errores4(it));
