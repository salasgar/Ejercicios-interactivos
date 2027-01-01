// Práctica de 2.º «Parábolas» (`2e-parabolas`, ficha 61 del reparto P2E): lógica pura (sin DOM ni red), probada por fuerza
// bruta en `tests/practicas-2e-parabolas.test.js`. Las curvas se dibujan con `_comun/graficas.js` (ficha 09).
//
//   Ej. 1  2E-FUN-19  valor de y en un x (tabla), elegir la gráfica de una expresión, o dibujar tres puntos de la parábola.
//   Ej. 2  2E-FUN-20  vértice (de la expresión o de la gráfica), eje de simetría, y si el vértice es máximo o mínimo.
//   Ej. 3  2E-FUN-21  reconocer el tipo (de proporcionalidad directa, afín, cuadrática o inversa) por la expresión o la gráfica.
//   Ej. 4  2E-FUN-22  elegir el modelo, lineal (y = mx + n) o cuadrático, de una situación.
//
// Vocabulario (regla de oro): «lineal» es y = mx en unos libros y y = mx + n en otros. En el ej. 3 las claves son 'directa' y
// 'afin' y cada nombre lleva su forma; en el ej. 4 solo hay dos modelos, «lineal (y = mx + n)» y «cuadrático», y la etiqueta
// dice la forma: nunca se ofrecen «lineal» y «afín» juntos.
//
// Todas las curvas van en el mismo plano, de −6 a 6 en los dos ejes, con cuadro de 1. Las parábolas tienen a = ±1 o ±2, el
// vértice en un cruce de la cuadrícula (h de −3 a 3, k de −4 a 4) y se dan como y = ax² + bx + c con b y c pequeños.

import * as G from '../_comun/graficas.js';
import { leerNumero } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'cuadrado-por-doble': { nombre: P('Toma x² como 2x', 'Takes x² as 2x') },
  'coeficiente-dentro': { nombre: P('Eleva al cuadrado también el coeficiente: (ax)² en vez de ax²', 'Squares the coefficient too: (ax)² instead of ax²') },
  'abre-al-reves': { nombre: P('Dibuja la parábola abierta al revés', 'Opens the parabola the wrong way') },
  'no-mira-lo-ancha': { nombre: P('No mira cuánto se abre la parábola (el valor de a)', 'Does not check how wide the parabola is (the value of a)') },
  'vertice-arriba-abajo': { nombre: P('Sube el vértice donde había que bajarlo (o al revés)', 'Moves the vertex up instead of down (or the other way round)') },
  'y-del-origen': { nombre: P('Toma la c como la y del vértice', 'Takes c as the y of the vertex') },
  'eje-con-la-y': { nombre: P('Da la y del vértice como eje de simetría', 'Gives the y of the vertex as the axis of symmetry') },
  'directa-con-afin': { nombre: P('Confunde proporcionalidad directa y afín: no mira si hay un número sumado', 'Mixes up direct proportion and y = mx + n: does not check for an added number') },
  'division-al-reves': { nombre: P('Confunde x/2 con 2/x (dividir entre un número o entre x)', 'Mixes up x/2 and 2/x (dividing by a number or by x)') },
  'cuadratica-por-otra': { nombre: P('Toma por cuadrática una función que no lleva x²', 'Takes for quadratic a function with no x²') },
  'cuadratica-no-vista': { nombre: P('No ve la x² en una cuadrática', 'Does not see the x² in a quadratic function') },
  'inversa-por-otra': { nombre: P('Toma por de proporcionalidad inversa una función que no lo es', 'Takes for inverse proportion a function that is not') },
  'otra-por-inversa': { nombre: P('No reconoce la proporcionalidad inversa (x en el denominador)', 'Does not spot inverse proportion (x in the denominator)') },
  'cuadratica-por-lineal': { nombre: P('Toma por cuadrática una situación lineal', 'Takes a linear situation for a quadratic one') },
  'lineal-por-cuadratica': { nombre: P('Toma por lineal una situación cuadrática', 'Takes a quadratic situation for a linear one') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? G.ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Números y utilidades ------------------------------------------------------------------

const Q = x => G.exacto(x);
const num = x => Q(x).valor();
const cerca = (a, b) => Math.abs(a - b) < 1e-9;
export const txt = (x, idioma = 'es') => G.numeroTexto(x, idioma);
export const par = (p, idioma = 'es') => G.parATexto(p, idioma);
export const parabolaDe = o => G.parabola(o.a, o.b, o.c);
export const parabolaTxt = (o, idioma) => G.parabolaATexto(parabolaDe(o), idioma);
export const yEn = (o, x) => o.a * x * x + o.b * x + o.c;

export const LIM = 6;
export const VENTANA = Object.freeze({ x: { min: -LIM, max: LIM, paso: 1 }, y: { min: -LIM, max: LIM, paso: 1 } });
export const ALTURAS = [1, -1, 2, -2];
const rango = (a, b, sinCero = false) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(k => !(sinCero && k === 0));

export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[a-zA-Z]+\s*=\s*/, '');
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}
export function leerVertice(texto) {
  const p = G.leerPar(String(texto ?? ''));
  return p === null ? { ok: false } : { ok: true, valor: p };
}

/** Los cruces de la cuadrícula por los que pasa la parábola dentro del plano: [[x, y]…]. */
export function puntosRed(o) {
  const sal = [];
  for (let x = -LIM; x <= LIM; x++) { const y = yEn(o, x); if (Math.abs(y) <= LIM) sal.push([x, y]); }
  return sal;
}
export const enLaParabola = (o, [x, y]) => cerca(num(x), num(x)) && cerca(yEn(o, num(x)), num(y));

/** Una parábola y = a(x − h)² + k desarrollada; null si b o c quedan grandes. */
export function desdeVertice(a, h, k, { bMax = 8, cMax = 15 } = {}) {
  const o = { a, b: -2 * a * h, c: k + a * h * h, h, k };
  return Math.abs(o.b) <= bMax && Math.abs(o.c) <= cMax ? o : null;
}
function unaParabola(rng, { hNoCero = false, minRed = 3 } = {}) {
  for (let i = 0; i < 500; i++) {
    const o = desdeVertice(rng.elegir(ALTURAS), rng.elegir(rango(-3, 3, hNoCero)), rng.elegir(rango(-4, 4)));
    if (o && puntosRed(o).length >= minRed) return o;
  }
  throw new Error('No sale una parábola legible');
}

// --- Casos reservados -------------------------------------------------------------------

const pt = o => `${o.a},${o.b},${o.c}`;
export const clave1 = it => `1|${it.modo}|${pt(it)}|${it.modo === 'valor' ? it.x : it.modo === 'grafica' ? `${it.opciones.map(o => `${o.a}/${o.h}/${o.k}`).join(';')}|${it.correcta}` : ''}`;
export const clave2 = it => `2|${it.modo}|${pt(it)}`;
export const clave3 = it => `3|${it.modo}|${G.funcionATexto(it.f)}`;
export const clave4 = it => `4|${it.modo}|${it.ctx}|${JSON.stringify(it.datos)}`;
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

/** De una lista de errores posibles { id, valor } (valor: número): los que dan otra cosa que la respuesta, sin repetir valor. */
export function erroresConValor(lista, resp) {
  return lista.filter((e, i) => e.valor !== null && !cerca(e.valor, resp) && !lista.slice(0, i).some(o => o.valor !== null && cerca(o.valor, e.valor)));
}
const igualPar = (p, q) => cerca(p[0], q[0]) && cerca(p[1], q[1]);
function erroresPar(lista, resp) {
  return lista.filter((e, i) => e.valor !== null && !igualPar(e.valor, resp) && !lista.slice(0, i).some(o => o.valor !== null && igualPar(o.valor, e.valor)));
}

// --- Ej. 1: tabla y gráfica ---------------------------------------------------------------------

export const MODOS1 = ['valor', 'grafica', 'dibujar'];
export const ERRORES1 = ['cuadrado-del-negativo', 'cuadrado-por-doble', 'coeficiente-dentro', 'abre-al-reves', 'no-mira-lo-ancha', 'vertice-signo', 'vertice-arriba-abajo'];

export function generar1Bruto(rng) {
  const modo = rng.elegir(MODOS1);
  if (modo === 'valor') {
    const o = { a: rng.elegir(ALTURAS), b: rng.elegir(rango(-4, 4)), c: rng.elegir(rango(-5, 5)) };
    const x = rng.elegir([-3, -2, -1, 1, 2, 3]);
    return { ej: 1, modo, ...o, x, resp: yEn(o, x) };
  }
  if (modo === 'dibujar') {
    const o = unaParabola(rng, { minRed: 3 });
    return { ej: 1, modo, a: o.a, b: o.b, c: o.c, h: o.h, k: o.k };
  }
  const buena = unaParabola(rng);
  const otra = Math.sign(buena.a) * (3 - Math.abs(buena.a));
  const pool = [[-buena.a, buena.h, buena.k], [buena.a, -buena.h, buena.k], [buena.a, buena.h, -buena.k], [otra, buena.h, buena.k], [-buena.a, -buena.h, buena.k], [buena.a, -buena.h, -buena.k], [-buena.a, buena.h, -buena.k], [-otra, buena.h, buena.k], [otra, -buena.h, buena.k]];
  const vistas = [[buena.a, buena.h, buena.k]];
  const malas = [];
  for (const [a, h, k] of rng.barajar(pool)) {
    if (malas.length === 3 || Math.abs(a) > 2 || vistas.some(v => v[0] === a && v[1] === h && v[2] === k)) continue;
    const o = desdeVertice(a, h, k, { bMax: 99, cMax: 99 });
    vistas.push([a, h, k]); malas.push(o);
  }
  if (malas.length < 3) throw new Error('No salen tres gráficas distintas');
  const todas = rng.barajar([{ ...buena, buena: true }, ...malas.map(o => ({ ...o, buena: false }))]);
  return { ej: 1, modo, a: buena.a, b: buena.b, c: buena.c, h: buena.h, k: buena.k, opciones: todas.map(({ a, b, c, h, k }) => ({ a, b, c, h, k })), correcta: todas.findIndex(o => o.buena) };
}
export const generar1 = sinReservados(1, generar1Bruto);

export function errores1Valor(it) {
  const { a, b, c, x } = it;
  return erroresConValor([
    { id: 'cuadrado-del-negativo', valor: x < 0 ? -a * x * x + b * x + c : null },
    { id: 'cuadrado-por-doble', valor: a * 2 * x + b * x + c },
    { id: 'coeficiente-dentro', valor: a * a * x * x + b * x + c },
  ], it.resp);
}
/** Qué se ha confundido al elegir la opción `i` de la gráfica (null si es la buena). */
export function error1Opcion(it, i) {
  if (i === it.correcta) return null;
  const o = it.opciones[i];
  if (o.a * it.a < 0) return 'abre-al-reves';
  if (Math.abs(o.a) !== Math.abs(it.a)) return 'no-mira-lo-ancha';
  return o.h !== it.h ? 'vertice-signo' : 'vertice-arriba-abajo';
}
/** `v`: lo escrito (valor) ; null si acierta. */
export function error1Valor(it, v) {
  if (cerca(num(v), it.resp)) return null;
  return errores1Valor(it).find(e => cerca(e.valor, num(v)))?.id ?? 'otro-error';
}
/** Al dibujar: `puntos` es la lista de los tres cruces tocados ([[x, y]…], números). */
export function error1Dibujar(it, puntos) {
  const distintos = new Set(puntos.map(p => p.join(','))).size === puntos.length;
  if (distintos && puntos.length === 3 && puntos.every(p => enLaParabola(it, p))) return null;
  const espejo = { a: -it.a, b: -it.b, c: -it.c };
  if (distintos && puntos.length === 3 && puntos.every(p => enLaParabola(espejo, p))) return 'abre-al-reves';
  return 'otro-error';
}

// --- Ej. 2: vértice, eje y máximo o mínimo ------------------------------------------------------------

export const MODOS2 = ['vertice-expr', 'vertice-grafica', 'eje', 'extremo-expr', 'extremo-grafica'];
export const ERRORES2 = ['vertice-signo', 'vertice-sin-el-2', 'coordenadas-al-reves', 'y-del-origen', 'signo-de-x', 'signo-de-y', 'eje-con-la-y', 'maximo-por-minimo'];
const conExpresion = modo => modo === 'vertice-expr' || modo === 'eje' || modo === 'extremo-expr';

export function generar2Bruto(rng) {
  const modo = rng.elegir(MODOS2);
  const o = unaParabola(rng, { hNoCero: conExpresion(modo) });
  const it = { ej: 2, modo, a: o.a, b: o.b, c: o.c, h: o.h, k: o.k };
  it.resp = modo.startsWith('vertice') ? [o.h, o.k] : modo === 'eje' ? o.h : (o.a > 0 ? 'minimo' : 'maximo');
  return it;
}
export const generar2 = sinReservados(2, generar2Bruto);

/** Lo que dan los errores típicos al hallar el vértice: [{ id, valor: [x, y] }]. */
export function errores2Vertice(it) {
  const { a, b, c, h, k } = it, p = { a, b, c };
  if (it.modo === 'vertice-expr') {
    return erroresPar([
      { id: 'vertice-signo', valor: [-h, yEn(p, -h)] },
      { id: 'vertice-sin-el-2', valor: [2 * h, yEn(p, 2 * h)] },
      { id: 'coordenadas-al-reves', valor: [k, h] },
      { id: 'y-del-origen', valor: [h, c] },
    ], [h, k]);
  }
  return erroresPar([
    { id: 'coordenadas-al-reves', valor: [k, h] },
    { id: 'signo-de-x', valor: [-h, k] },
    { id: 'signo-de-y', valor: [h, -k] },
  ], [h, k]);
}
export function errores2Eje(it) {
  const { b, a, h, k } = it;
  return erroresConValor([
    { id: 'vertice-signo', valor: b / (2 * a) },
    { id: 'vertice-sin-el-2', valor: -b / a },
    { id: 'eje-con-la-y', valor: k },
  ], h);
}
/** null si acierta. `v`: el par [x, y] (vértice), el número (eje) o 'maximo'/'minimo'. */
export function error2(it, v) {
  if (it.modo.startsWith('vertice')) {
    const p = [num(v[0]), num(v[1])];
    return igualPar(p, it.resp) ? null : (errores2Vertice(it).find(e => igualPar(e.valor, p))?.id ?? 'otro-error');
  }
  if (it.modo === 'eje') return cerca(num(v), it.h) ? null : (errores2Eje(it).find(e => cerca(e.valor, num(v)))?.id ?? 'otro-error');
  return v === it.resp ? null : 'maximo-por-minimo';
}

// --- Ej. 3: ¿qué tipo de función? -----------------------------------------------------------------------

export const TIPOS3 = ['directa', 'afin', 'cuadratica', 'inversa'];
export const MODOS3 = ['expresion', 'grafica'];
export const ERRORES3 = ['directa-con-afin', 'division-al-reves', 'cuadratica-por-otra', 'cuadratica-no-vista', 'inversa-por-otra', 'otra-por-inversa'];
const PEND = [1, 2, 3, -1, -2, -3, '1/2', '-1/2', '3/2', '-3/2'];
const Ks = [2, 3, 4, 6, -2, -3, -4, -6];

export function puntosRedRecta(m, n) {
  const sal = [];
  for (let x = -LIM; x <= LIM; x++) {
    const y = Q(m).multiplicar(Q(x)).sumar(Q(n)).simplificar();
    if (y.esEntera() && Math.abs(y.valor()) <= LIM) sal.push([x, y.valor()]);
  }
  return sal;
}

export function generar3Bruto(rng) {
  const modo = rng.elegir(MODOS3), tipo = rng.elegir(TIPOS3);
  let f;
  if (tipo === 'directa') {
    for (;;) { const m = Q(rng.elegir(PEND)); if (puntosRedRecta(m, 0).length >= 3) { f = G.recta(m, 0); break; } }
  } else if (tipo === 'afin') {
    for (;;) { const m = Q(rng.elegir(PEND)), n = Q(rng.elegir(rango(-5, 5, true))); if (puntosRedRecta(m, n).length >= 3) { f = G.recta(m, n); break; } }
  } else if (tipo === 'cuadratica') {
    const o = unaParabola(rng);
    f = G.parabola(o.a, o.b, o.c);
  } else f = G.inversa(rng.elegir(Ks));
  return { ej: 3, modo, tipo, f };
}
export const generar3 = sinReservados(3, generar3Bruto);
export const tipoDe = it => G.tipoDeFuncion(it.f);

export function error3(it, elegido) {
  const t = it.tipo;
  if (elegido === t) return null;
  const rectas = x => x === 'directa' || x === 'afin';
  if (rectas(elegido) && rectas(t)) return 'directa-con-afin';
  if ((elegido === 'inversa' && t === 'directa') || (elegido === 'directa' && t === 'inversa')) return 'division-al-reves';
  if (elegido === 'cuadratica') return 'cuadratica-por-otra';
  if (t === 'cuadratica') return 'cuadratica-no-vista';
  if (elegido === 'inversa') return 'inversa-por-otra';
  return 'otra-por-inversa';
}

// --- Ej. 4: lineal o cuadrática ---------------------------------------------------------------------------------
// Cada contexto declara su cota creíble (`cota(datos)`, que recalcula por otro camino que el generador) y si el enunciado
// basta para decidir (`claro`) o hace falta la tabla de valores. Los importes en céntimos o euros enteros.

const euros = c => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}`;
export const importe = (c, idioma = 'es') => `${idioma === 'en' ? euros(c).replace(',', '.') : euros(c)} €`;

export const CONTEXTOS4 = {
  tarifa: {
    tipo: 'lineal', claro: true,
    gen: rng => { const c = rng.elegir([20, 30, 50]), p = rng.elegir([5, 8, 10, 12]), xs = [5, 10, 15, 20]; return { c, p, xs, ys: xs.map(x => c + p * x) }; },
    cota: d => [20, 30, 50].includes(d.c) && [5, 8, 10, 12].includes(d.p) && d.xs[3] <= 20 && d.ys.every((y, i) => y === d.c + d.p * d.xs[i]) && d.ys[3] <= 300,
  },
  taxi: {
    tipo: 'lineal', claro: true,
    gen: rng => { const c = rng.elegir([200, 250, 300, 350, 400]), p = rng.elegir([100, 110, 120, 130, 140, 150]), xs = [2, 4, 6, 8]; return { c, p, xs, ys: xs.map(x => c + p * x) }; },
    cota: d => d.c >= 200 && d.c <= 400 && d.p >= 100 && d.p <= 150 && d.xs[3] <= 8 && d.ys[3] === d.c + d.p * 8 && d.ys[3] <= 1600,
  },
  valla: {
    tipo: 'lineal', claro: true,
    gen: rng => { const l0 = rng.entero(5, 10), p = rng.elegir([3, 4, 5, 6, 8, 10]), xs = [0, 1, 2, 3].map(i => l0 + i); return { p, xs, ys: xs.map(l => 4 * p * l) }; },
    cota: d => d.xs[0] >= 5 && d.xs[3] <= 13 && d.p >= 3 && d.p <= 10 && d.ys[3] === d.p * (4 * d.xs[3]) && d.ys[3] <= 520,
  },
  bici: {
    tipo: 'lineal', claro: true,
    gen: rng => { const v = rng.elegir([10, 12, 15, 18, 20]), xs = [1, 2, 3, 4]; return { v, xs, ys: xs.map(t => v * t) }; },
    cota: d => d.v >= 10 && d.v <= 20 && d.xs[3] <= 4 && d.ys[3] === 4 * d.v && d.ys[3] <= 80,
  },
  suelo: {
    tipo: 'cuadratica', claro: true,
    gen: rng => { const l0 = rng.entero(3, 6), p = rng.elegir([15, 20, 25, 30, 35, 40]), xs = [0, 1, 2, 3].map(i => l0 + i); return { p, xs, ys: xs.map(l => p * l * l) }; },
    cota: d => d.xs[0] >= 3 && d.xs[3] <= 9 && d.p >= 15 && d.p <= 40 && d.ys[3] === d.p * d.xs[3] ** 2 && d.ys[3] <= 3240,
  },
  hoja: {
    tipo: 'cuadratica', claro: true,
    gen: rng => { const l0 = rng.entero(2, 6), xs = [0, 1, 2, 3].map(i => l0 + i); return { xs, ys: xs.map(l => l * l) }; },
    cota: d => d.xs[0] >= 2 && d.xs[3] <= 9 && d.ys[3] === d.xs[3] ** 2 && d.ys[3] <= 81,
  },
  caida: {
    tipo: 'cuadratica', claro: false,
    gen: rng => { const t0 = rng.elegir([1, 2]), objeto = rng.elegir(['piedra', 'bola']), xs = [0, 1, 2, 3].map(i => t0 + i); return { objeto, xs, ys: xs.map(t => 5 * t * t) }; },
    cota: d => d.xs[0] >= 1 && d.xs[3] <= 5 && d.ys[3] === 5 * d.xs[3] ** 2 && d.ys[3] <= 125,
  },
  fichas: {
    tipo: 'cuadratica', claro: false,
    gen: rng => { const k0 = rng.entero(1, 5), objeto = rng.elegir(['fichas', 'baldosas', 'cromos']), xs = [0, 1, 2, 3].map(i => k0 + i); return { objeto, xs, ys: xs.map(k => k * k) }; },
    cota: d => d.xs[0] >= 1 && d.xs[3] <= 8 && d.ys[3] === d.xs[3] ** 2 && d.ys[3] <= 64,
  },
};
export const IDS4 = { lineal: ['tarifa', 'taxi', 'valla', 'bici'], cuadratica: ['suelo', 'hoja', 'caida', 'fichas'] };
export const MODOS4 = ['enunciado', 'tabla'];
export const ERRORES4 = ['cuadratica-por-lineal', 'lineal-por-cuadratica'];

export function generar4Bruto(rng) {
  const tipo = rng.elegir(['lineal', 'cuadratica']), ctx = rng.elegir(IDS4[tipo]);
  const c = CONTEXTOS4[ctx];
  const modo = c.claro ? rng.elegir(MODOS4) : 'tabla';
  return { ej: 4, modo, tipo, ctx, datos: c.gen(rng) };
}
export const generar4 = sinReservados(4, generar4Bruto);
export const dentroDeCota4 = it => CONTEXTOS4[it.ctx].cota(it.datos);
/** Las diferencias entre valores seguidos de y, y entre esas diferencias. */
export const diferencias = ys => ys.slice(1).map((y, i) => y - ys[i]);
export const tipoDeTabla = ys => {
  const d = diferencias(ys);
  return d.every(x => x === d[0]) ? 'lineal' : diferencias(d).every(x => x === diferencias(d)[0]) ? 'cuadratica' : null;
};
export const ETIQUETAS4_ORDEN = ['lineal', 'cuadratica'];
export function error4(it, elegido) {
  if (elegido === it.tipo) return null;
  return elegido === 'cuadratica' ? 'cuadratica-por-lineal' : 'lineal-por-cuadratica';
}
