// Práctica de 2.º «Rectas y modelos» (`2e-rectas-y-modelos`, ficha 38 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-rectas-y-modelos.test.js`. Las rectas salen de `_comun/graficas.js`.
//
//   Ej. 1  2E-FUN-16  escribir m y n de una recta, desde su gráfica o desde dos de sus puntos (dos casillas).
//   Ej. 2  2E-FUN-18  modelizar una tarifa o un depósito con y = mx + n y predecir un valor (un número con su unidad).
//   Ej. 3  2E-FUN-23  elegir, entre cuatro representaciones, la que es de la misma función que la dada.
//
// Todas las rectas van en el plano de −6 a 6 en los dos ejes. Una recta solo se dibuja si se lee sin dudar: pasa por tres
// o más cruces de la cuadrícula dentro del plano.

import * as G from '../_comun/graficas.js';
import { leerNumero } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'pendiente-con-signo-cambiado': { nombre: P('Le cambia el signo a la pendiente', 'Gets the sign of the gradient wrong') },
  'pendiente-invertida': { nombre: P('Divide al revés: lo que avanza entre lo que sube', 'Divides the wrong way round: run over rise') },
  'intercambia-m-y-n': { nombre: P('Pone la pendiente donde iba la ordenada y al revés', 'Swaps the gradient and the y-intercept') },
  'ordenada-con-signo-cambiado': { nombre: P('Le cambia el signo a la ordenada', 'Gets the sign of the y-intercept wrong') },
  'signos-cambiados': { nombre: P('Le cambia el signo a la pendiente y a la ordenada', 'Gets the signs of both the gradient and the y-intercept wrong') },
  'solo-resta-y': { nombre: P('Resta las y pero no divide', 'Subtracts the y-values but does not divide') },
  'pendiente-mal': { nombre: P('La ordenada está bien y la pendiente no', 'The y-intercept is right but the gradient is not') },
  'ordenada-mal': { nombre: P('La pendiente está bien y la ordenada no', 'The gradient is right but the y-intercept is not') },
  'olvida-la-parte-fija': { nombre: P('Olvida la parte fija', 'Forgets the fixed part') },
  'da-lo-gastado': { nombre: P('Da lo que se ha gastado en vez de lo que queda', 'Gives what has gone instead of what is left') },
  'suma-sin-multiplicar': { nombre: P('Suma o resta sin multiplicar por x', 'Adds or subtracts without multiplying by x') },
  'multiplica-todo-por-x': { nombre: P('Multiplica también la parte fija por x', 'Multiplies the fixed part by x as well') },
  'signo-de-la-variacion': { nombre: P('Suma lo que se vacía o se gasta', 'Adds what is being used up') },
  'misma-pendiente-otra-ordenada': { nombre: P('Elige una recta paralela', 'Picks a parallel line') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Números y utilidades ------------------------------------------------------------------

const Q = x => G.exacto(x);
export const igual = (a, b) => Q(a).equals(Q(b));
const signo = x => Math.sign(Q(x).valor());
export const txt = (x, idioma = 'es') => G.numeroTexto(x, idioma);
export const par = (p, idioma = 'es') => G.parATexto(p, idioma);
export const rectaTxt = (it, idioma) => G.rectaATexto(G.recta(it.m, it.n), idioma);
export const rectaDe = (o, idioma) => G.rectaATexto(G.recta(o.m, o.n), idioma);

export const LIM = 6;
export const VENTANA = Object.freeze({ x: { min: -LIM, max: LIM, paso: 1 }, y: { min: -LIM, max: LIM, paso: 1 } });

/** Un número o una fracción; admite «m =», «n =», «y =» delante y la unidad detrás (€, euros, L, litros). */
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[a-zA-Z]+\s*=\s*/, '').replace(/\s*(€|euros?|eur|litros?|l)\s*$/i, '');
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}

/** Los cruces de la cuadrícula por los que pasa y = mx + n dentro del plano: [[x, y]…] con enteros. */
export function puntosRed(m, n) {
  const sal = [];
  for (let x = -LIM; x <= LIM; x++) {
    const y = Q(m).multiplicar(Q(x)).sumar(Q(n)).simplificar();
    if (!y.esEntera()) continue;
    const v = y.valor();
    if (v >= -LIM && v <= LIM) sal.push([x, v]);
  }
  return sal;
}
export const enLaRecta = (it, [x, y]) => igual(G.valor(G.recta(it.m, it.n), x), y);

const PEND = [[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [1, 3], [2, 3]].flatMap(([p, q]) => [Q(p).dividir(Q(q)), Q(-p).dividir(Q(q))]);
const rango = (a, b, sinCero = false) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(k => !(sinCero && k === 0));
const ORDENADAS = rango(-5, 5, true);

function unaRecta(rng, mPool, nPool, minRed = 3) {
  for (let i = 0; i < 500; i++) {
    const m = Q(rng.elegir(mPool)), n = Q(rng.elegir(nPool));
    if (puntosRed(m, n).length >= minRed) return { m, n };
  }
  throw new Error('No sale una recta legible');
}

/** Los dos cruces consecutivos de la cuadrícula con los que se lee la pendiente (los dos puntos del ítem, si los hay). */
export function puntosPendiente(it) {
  if (it.puntos) return it.puntos;
  const red = puntosRed(it.m, it.n), q = Q(it.m).simplificar().den;
  const a = red.find(p => red.some(r => r[0] - p[0] === q));
  return [a, red.find(r => r[0] - a[0] === q)];
}

// --- Casos reservados -------------------------------------------------------------------

const rt = o => `${txt(o.m)}/${txt(o.n)}`;
export const clave1 = it => `1|${it.modo}|${rt(it)}|${it.puntos ? it.puntos.map(p => p.join(',')).join(';') : ''}`;
export const clave2 = it => `2|${it.ctx}|${txt(it.a)}|${txt(it.b)}|${txt(it.x)}`;
export const clave3 = it => `3|${it.modo}|${it.opciones.map(rt).join(';')}|${it.correcta}`;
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

/** De una lista de errores posibles { id, …valores }: los que no son la respuesta ni repiten otro, por valor. */
function distintos(lista, mismo) {
  return lista.filter((e, i) => !mismo(e) && !lista.slice(0, i).some(o => igual(o.m, e.m) && igual(o.n, e.n)));
}

// --- Ej. 1: la expresión de la recta (m y n) ---------------------------------------------------

export const MODOS1 = ['grafica', 'puntos'];
export const ERRORES1 = ['pendiente-con-signo-cambiado', 'pendiente-invertida', 'intercambia-m-y-n', 'ordenada-con-signo-cambiado', 'signos-cambiados', 'solo-resta-y', 'pendiente-mal', 'ordenada-mal'];

export function generar1Bruto(rng) {
  const modo = rng.elegir(MODOS1);
  const { m, n } = unaRecta(rng, PEND, ORDENADAS, 3);
  const it = { ej: 1, modo, m, n };
  if (modo === 'puntos') {
    const red = puntosRed(m, n);
    for (let i = 0; i < 200; i++) {
      const a = rng.elegir(red), b = rng.elegir(red);
      if (a[0] === b[0] || Math.abs(a[0] - b[0]) > 4) continue;
      it.puntos = a[0] < b[0] ? [a, b] : [b, a];
      return it;
    }
    throw new Error('No salen dos puntos');
  }
  return it;
}
export const generar1 = sinReservados(1, generar1Bruto);

/** Lo que dan los errores típicos: [{ id, m, n }] (solo los que valen otra cosa que la recta y no se repiten). */
export function errores1(it) {
  const m = Q(it.m), n = Q(it.n);
  const lista = [
    { id: 'pendiente-con-signo-cambiado', m: m.opuesta(), n },
    { id: 'pendiente-invertida', m: Q(1).dividir(m), n },
    { id: 'intercambia-m-y-n', m: n, n: m },
    { id: 'ordenada-con-signo-cambiado', m, n: n.opuesta() },
    { id: 'signos-cambiados', m: m.opuesta(), n: n.opuesta() },
  ];
  if (it.modo === 'puntos') {
    const [[x1, y1], [x2, y2]] = it.puntos;
    lista.push({ id: 'solo-resta-y', m: Q(y2 - y1), n });
  }
  return distintos(lista, e => igual(e.m, m) && igual(e.n, n));
}
/** null si acierta; si no, el id del error con nombre. `mv` y `nv`: los dos números escritos. */
export function error1(it, mv, nv) {
  const okM = igual(mv, it.m), okN = igual(nv, it.n);
  if (okM && okN) return null;
  const e = errores1(it).find(x => igual(x.m, mv) && igual(x.n, nv));
  if (e) return e.id;
  if (okN) return 'pendiente-mal';
  if (okM) return 'ordenada-mal';
  return 'otro-error';
}

// --- Ej. 2: modeliza y predice ---------------------------------------------------------------------

const N = (...v) => v.map(Q);
const caben = (V, r) => V / r >= 10 && V / r <= 180;

/**
 * Los contextos y su cota de realismo. `signo` 1: y = b·x + a (se paga); −1: y = a − b·x (se vacía o se gasta).
 * `gen(rng)` da { a, b, x }.
 */
export const CONTEXTOS2 = {
  taxi: { signo: 1, ux: 'km', uy: '€', a: [2, 2.5, 3, 3.5, 4], b: [1, 1.5, 2], x: rango(3, 25) },
  gimnasio: { signo: 1, ux: 'meses', uy: '€', a: [10, 15, 20, 25, 30], b: [20, 25, 30, 35, 40], x: rango(2, 12) },
  bici: { signo: 1, ux: 'h', uy: '€', a: [2, 3, 4, 5], b: [3, 4, 5, 6], x: rango(2, 8) },
  fontanero: { signo: 1, ux: 'h', uy: '€', a: [20, 25, 30, 35, 40], b: [25, 30, 35, 40, 45], x: rango(1, 5) },
  deposito: {
    signo: -1, ux: 'min', uy: 'L',
    a: [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000], b: [10, 20, 25, 40, 50, 100], x: rango(5, 170),
    vale: ({ a, b, x }) => caben(a, b) && x % 5 === 0 && x <= 0.85 * (a / b),
  },
  tarjeta: { signo: -1, ux: 'viajes', uy: '€', a: [20, 25, 30, 40, 50], b: [1, 1.5, 2], x: rango(2, 20), vale: ({ a, b, x }) => a - b * x >= 2 },
};
export const IDS2 = Object.keys(CONTEXTOS2);

export function generar2Bruto(rng) {
  const ctx = rng.elegir(IDS2), c = CONTEXTOS2[ctx];
  for (let i = 0; i < 2000; i++) {
    const v = { a: rng.elegir(c.a), b: rng.elegir(c.b), x: rng.elegir(c.x) };
    if (c.vale && !c.vale(v)) continue;
    const [a, b, x] = N(v.a, v.b, v.x);
    const m = c.signo === 1 ? b : b.opuesta();
    return { ej: 2, ctx, a, b, x, m, n: a, resp: m.multiplicar(x).sumar(a).simplificar() };
  }
  throw new Error('No sale un ítem');
}
export const generar2 = sinReservados(2, generar2Bruto);
export const ERRORES2 = ['olvida-la-parte-fija', 'da-lo-gastado', 'suma-sin-multiplicar', 'multiplica-todo-por-x', 'signo-de-la-variacion'];

/** Lo que dan los errores típicos: [{ id, valor }] (solo los que valen otra cosa que la respuesta, sin repetirse). */
export function errores2(it) {
  const a = Q(it.a), b = Q(it.b), x = Q(it.x), m = Q(it.m);
  const crece = CONTEXTOS2[it.ctx].signo === 1;
  const lista = [
    crece ? { id: 'olvida-la-parte-fija', valor: b.multiplicar(x) } : { id: 'da-lo-gastado', valor: b.multiplicar(x) },
    { id: 'suma-sin-multiplicar', valor: a.sumar(m) },
    { id: 'multiplica-todo-por-x', valor: a.sumar(m).multiplicar(x) },
    ...(crece ? [] : [{ id: 'signo-de-la-variacion', valor: a.sumar(b.multiplicar(x)) }]),
  ].map(e => ({ ...e, valor: e.valor.simplificar() }));
  return lista.filter((e, i) => !igual(e.valor, it.resp) && !lista.slice(0, i).some(o => igual(o.valor, e.valor)));
}
export function error2(it, v) {
  if (igual(v, it.resp)) return null;
  return errores2(it).find(e => igual(e.valor, v))?.id ?? 'otro-error';
}

// --- Ej. 3: ¿la misma función? ---------------------------------------------------------------------------

export const MODOS3 = ['expr-grafica', 'grafica-expr', 'tabla-expr'];
export const XS_TABLA = [-2, -1, 1, 2];
export const ERRORES3 = ['ordenada-con-signo-cambiado', 'misma-pendiente-otra-ordenada', 'pendiente-con-signo-cambiado', 'intercambia-m-y-n', 'signos-cambiados'];
export const tablaDe = o => XS_TABLA.map(x => Q(o.m).multiplicar(Q(x)).sumar(Q(o.n)).simplificar());

export function generar3Bruto(rng) {
  const modo = rng.elegir(MODOS3);
  const tabla = modo === 'tabla-expr';
  const { m, n } = unaRecta(rng, tabla ? PEND.filter(q => q.den <= 2) : PEND, ORDENADAS, tabla ? 0 : 3);
  const cand = [
    { m, n: n.opuesta() }, { m: m.opuesta(), n }, { m: m.opuesta(), n: n.opuesta() },
    { m, n: Q(n).sumar(Q(2)) }, { m, n: Q(n).sumar(Q(-2)) },
    ...(m.esEntera() && Math.abs(m.valor()) <= LIM - 1 ? [{ m: n, n: m }] : []),
  ].filter(o => Math.abs(o.n.valor()) <= LIM - 1 && !(o.n.valor() === 0));
  const malas = rng.barajar(distintos([{ m, n }, ...cand], () => false).filter(o => !(igual(o.m, m) && igual(o.n, n)))).slice(0, 3);
  const todas = rng.barajar([{ m, n, buena: true }, ...malas.map(o => ({ ...o, buena: false }))]);
  return { ej: 3, modo, m, n, opciones: todas.map(({ m: mm, n: nn }) => ({ m: mm, n: nn })), correcta: todas.findIndex(o => o.buena) };
}
export const generar3 = sinReservados(3, generar3Bruto);

/** null si acierta; si no, el id del error con nombre. `i`: la opción elegida. */
export function error3(it, i) {
  if (i === it.correcta) return null;
  const o = it.opciones[i], m = Q(it.m), n = Q(it.n);
  if (igual(o.m, m.opuesta()) && igual(o.n, n.opuesta())) return 'signos-cambiados';
  if (igual(o.m, m.opuesta()) && igual(o.n, n)) return 'pendiente-con-signo-cambiado';
  if (igual(o.m, m) && igual(o.n, n.opuesta())) return 'ordenada-con-signo-cambiado';
  if (igual(o.m, n) && igual(o.n, m)) return 'intercambia-m-y-n';
  if (igual(o.m, m)) return 'misma-pendiente-otra-ordenada';
  return 'otro-error';
}
