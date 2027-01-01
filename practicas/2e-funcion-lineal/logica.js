// Práctica de 2.º «Función lineal y afín» (`2e-funcion-lineal`, ficha 37 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-funcion-lineal.test.js`. Las rectas salen de `_comun/graficas.js` (ficha 09).
//
//   Ej. 1  2E-FUN-13  elegir, entre cuatro gráficas o cuatro tablas, la de proporcionalidad directa (y = mx).
//   Ej. 2  2E-FUN-14  escribir la pendiente, desde la gráfica, la expresión o dos puntos.
//   Ej. 3  2E-FUN-15  dibujar una recta tocando dos puntos, o escribir su ordenada en el origen (gráfica o expresión).
//   Ej. 4  2E-FUN-17  decidir si es constante, de proporcionalidad directa o afín (expresión o gráfica).
//
// Vocabulario (regla de oro): «lineal» es y = mx en unos libros y y = mx + n en otros, y «linear» en inglés es y = mx + c.
// Por eso las claves son 'constante' (m = 0), 'directa' (n = 0, m ≠ 0) y 'afin' (m ≠ 0, n ≠ 0), y en las opciones cada
// nombre lleva su forma: nunca se ofrece «lineal» junto a «afín».
//
// Todas las rectas van en el mismo plano, de −6 a 6 en los dos ejes, con cuadro de 1. Una recta solo se dibuja si se
// lee sin dudar: pasa por tres o más cruces de la cuadrícula dentro del plano (dos, en el ej. 3 al dibujar).

import * as G from '../_comun/graficas.js';
import { leerNumero } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'afin-por-directa': { nombre: P('Toma una afín por de proporcionalidad directa', 'Takes a y = mx + n function for a direct proportion') },
  'constante-por-directa': { nombre: P('Toma una constante por de proporcionalidad directa', 'Takes a constant function for a direct proportion') },
  'da-la-ordenada': { nombre: P('Da la ordenada en vez de la pendiente', 'Gives the y-intercept instead of the gradient') },
  'pendiente-invertida': { nombre: P('Divide al revés: lo que avanza entre lo que sube', 'Divides the wrong way round: run over rise') },
  'signo-cambiado': { nombre: P('Le cambia el signo', 'Gets the sign wrong') },
  'solo-resta-y': { nombre: P('Resta las y pero no divide', 'Subtracts the y-values but does not divide') },
  'da-la-pendiente': { nombre: P('Da la pendiente en vez de la ordenada', 'Gives the gradient instead of the y-intercept') },
  'corte-con-el-eje-x': { nombre: P('Da el corte con el eje x', 'Gives the x-intercept') },
  'recta-por-el-origen': { nombre: P('Dibuja la recta por el origen', 'Draws the line through the origin') },
  'ordenada-con-signo-cambiado': { nombre: P('Sube la recta donde había que bajarla (o al revés)', 'Moves the line up instead of down (or the other way round)') },
  'constante-con-pendiente': { nombre: P('Dice constante de una recta inclinada', 'Calls a sloping line constant') },
  'pendiente-en-constante': { nombre: P('Dice que una recta horizontal tiene pendiente', 'Says a horizontal line has a gradient') },
  'no-mira-la-ordenada': { nombre: P('No mira si pasa por el origen', 'Does not check whether it goes through the origin') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Números y utilidades ------------------------------------------------------------------

const Q = x => G.exacto(x);
const igual = (a, b) => Q(a).equals(Q(b));
const signo = x => Math.sign(Q(x).valor());
export const txt = (x, idioma = 'es') => G.numeroTexto(x, idioma);
export const par = (p, idioma = 'es') => G.parATexto(p, idioma);
export const recta = (m, n) => G.recta(m, n);
export const rectaTxt = (it, idioma) => G.rectaATexto(G.recta(it.m, it.n), idioma);

export const LIM = 6;
export const VENTANA = Object.freeze({ x: { min: -LIM, max: LIM, paso: 1 }, y: { min: -LIM, max: LIM, paso: 1 } });

export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[a-zA-Z]+\s*=\s*/, '');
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
/** El tipo de la recta: 'constante' (m = 0), 'directa' (n = 0) o 'afin'. */
export const tipoDe = it => G.tipoDeFuncion(G.recta(it.m, it.n));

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

// --- Casos reservados -------------------------------------------------------------------

const rt = o => `${txt(o.m)}/${txt(o.n)}`;
export const clave1 = it => `1|${it.modo}|${it.opciones.map(rt).join(';')}|${it.correcta}`;
export const clave2 = it => `2|${it.modo}|${rt(it)}|${it.puntos ? it.puntos.map(p => p.join(',')).join(';') : ''}`;
export const clave3 = it => `3|${it.modo}|${rt(it)}`;
export const clave4 = it => `4|${it.modo}|${it.tipo}|${rt(it)}`;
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

/** De una lista de errores posibles { id, valor }: los que dan otra cosa que la respuesta, sin repetir valor. */
function erroresConValor(lista, resp) {
  return lista.filter((e, i) => e.valor !== null && !igual(e.valor, resp) && !lista.slice(0, i).some(o => o.valor !== null && igual(o.valor, e.valor)));
}
const idDe = (lista, v) => lista.find(e => igual(e.valor, v))?.id ?? 'otro-error';

// --- Ej. 1: reconocer la proporcionalidad directa ------------------------------------------

export const MODOS1 = ['grafica', 'tabla'];
export const XS_TABLA = [1, 2, 3, 4];
export const ERRORES1 = ['afin-por-directa', 'constante-por-directa'];
export const tablaDe = o => XS_TABLA.map(x => Q(o.m).multiplicar(Q(x)).sumar(Q(o.n)).simplificar());

export function generar1Bruto(rng) {
  const modo = rng.elegir(MODOS1);
  let buena, malas = [];
  if (modo === 'grafica') {
    buena = unaRecta(rng, PEND, [0], 3);
    const vistas = [buena];
    while (malas.length < 3) {
      const o = { m: Q(rng.elegir([Q(0), ...PEND])), n: Q(rng.elegir([-4, -3, -2, 2, 3, 4])) };
      if (vistas.some(v => igual(v.m, o.m) && igual(v.n, o.n))) continue;
      vistas.push(o); malas.push(o);
    }
  } else {
    buena = { m: Q(rng.elegir(rango(-9, 9, true))), n: Q(0) };
    const vistas = [buena];
    while (malas.length < 3) {
      const m = malas.length === 0 ? buena.m : Q(rng.elegir(rango(-9, 9)));
      const o = { m, n: Q(rng.elegir(rango(-9, 9, true))) };
      if (vistas.some(v => igual(v.m, o.m) && igual(v.n, o.n))) continue;
      vistas.push(o); malas.push(o);
    }
  }
  const todas = rng.barajar([{ ...buena, buena: true }, ...malas.map(o => ({ ...o, buena: false }))]);
  const opciones = todas.map(({ m, n }) => ({ m, n }));
  return { ej: 1, modo, opciones, correcta: todas.findIndex(o => o.buena), m: buena.m, n: buena.n };
}
export const generar1 = sinReservados(1, generar1Bruto);

/** null si acierta; si no, el id del error con nombre. `i`: la opción elegida. */
export function error1(it, i) {
  if (i === it.correcta) return null;
  return signo(it.opciones[i].m) === 0 ? 'constante-por-directa' : 'afin-por-directa';
}

// --- Ej. 2: la pendiente ---------------------------------------------------------------------

export const MODOS2 = ['grafica', 'expresion', 'puntos'];
export const ERRORES2 = ['da-la-ordenada', 'pendiente-invertida', 'signo-cambiado', 'solo-resta-y'];

export function generar2Bruto(rng) {
  const modo = rng.elegir(MODOS2);
  const { m, n } = unaRecta(rng, PEND, modo === 'puntos' ? range0() : ORDENADAS, 3);
  const it = { ej: 2, modo, m, n, resp: m };
  if (modo === 'puntos') {
    const red = puntosRed(m, n);
    for (let i = 0; i < 200; i++) {
      const a = rng.elegir(red), b = rng.elegir(red);
      if (a[0] === b[0] || Math.abs(a[0] - b[0]) > 4) continue;
      it.puntos = [a, b];
      return it;
    }
    throw new Error('No salen dos puntos');
  }
  if (modo === 'grafica') {
    const red = puntosRed(m, n), q = Q(m).simplificar().den;
    const a = red.find(p => red.some(r => r[0] - p[0] === q));
    it.marcados = [a, red.find(r => r[0] - a[0] === q)];
  }
  return it;
}
const range0 = () => rango(-4, 4);
export const generar2 = sinReservados(2, generar2Bruto);

/** Lo que dan los errores típicos: [{ id, valor }] (solo los que valen otra cosa que la pendiente). */
export function errores2(it) {
  const m = Q(it.m);
  if (it.modo === 'puntos') {
    const [[x1, y1], [x2, y2]] = it.puntos, dx = x2 - x1, dy = y2 - y1;
    return erroresConValor([
      { id: 'pendiente-invertida', valor: Q(dx).dividir(Q(dy)) },
      { id: 'signo-cambiado', valor: m.opuesta() },
      { id: 'solo-resta-y', valor: Q(dy) },
    ], m);
  }
  return erroresConValor([
    { id: 'da-la-ordenada', valor: Q(it.n) },
    { id: 'pendiente-invertida', valor: Q(1).dividir(m) },
    { id: 'signo-cambiado', valor: m.opuesta() },
  ], m);
}
export function error2(it, v) {
  if (igual(v, it.resp)) return null;
  return idDe(errores2(it), v);
}

// --- Ej. 3: la ordenada en el origen ------------------------------------------------------------

export const MODOS3 = ['dibujar', 'leer-grafica', 'leer-expresion'];
export const ERRORES3 = ['da-la-pendiente', 'signo-cambiado', 'corte-con-el-eje-x', 'recta-por-el-origen', 'ordenada-con-signo-cambiado'];

export function generar3Bruto(rng) {
  const modo = rng.elegir(MODOS3);
  const mPool = modo === 'dibujar' ? PEND : [Q(0), ...PEND];
  const { m, n } = unaRecta(rng, mPool, ORDENADAS, modo === 'dibujar' ? 2 : modo === 'leer-grafica' ? 0 : 0);
  return { ej: 3, modo, m, n, resp: n };
}
export const generar3 = sinReservados(3, generar3Bruto);

/** Los dos puntos que enseña la explicación del modo «dibujar»: (0, n) y otro cruce de la recta. */
export function puntosDeSolucion(it) {
  const red = puntosRed(it.m, it.n);
  const otro = red.filter(p => p[0] !== 0).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0];
  return [[0, Q(it.n).valor()], otro];
}

export function errores3Leer(it) {
  const n = Q(it.n), m = Q(it.m);
  return erroresConValor([
    { id: 'da-la-pendiente', valor: m },
    { id: 'signo-cambiado', valor: n.opuesta() },
    { id: 'corte-con-el-eje-x', valor: signo(m) === 0 ? null : n.opuesta().dividir(m) },
  ], n);
}
/** null si acierta. Al leer, `v` es el número escrito; al dibujar, `v` es la lista de los dos puntos tocados. */
export function error3(it, v) {
  if (it.modo !== 'dibujar') return igual(v, it.resp) ? null : idDe(errores3Leer(it), v);
  if (v.length === 2 && v.every(p => enLaRecta(it, p))) return null;
  const sobre = (m, n) => v.every(([x, y]) => igual(G.valor(G.recta(m, n), x), y));
  if (v.length === 2 && sobre(it.m, 0)) return 'recta-por-el-origen';
  if (v.length === 2 && sobre(it.m, Q(it.n).opuesta())) return 'ordenada-con-signo-cambiado';
  return 'otro-error';
}

// --- Ej. 4: constante, directa o afín ---------------------------------------------------------------

export const TIPOS4 = ['constante', 'directa', 'afin'];
export const MODOS4 = ['expresion', 'grafica'];
export const ERRORES4 = ['constante-con-pendiente', 'pendiente-en-constante', 'no-mira-la-ordenada'];

export function generar4Bruto(rng) {
  const modo = rng.elegir(MODOS4), tipo = rng.elegir(TIPOS4);
  const sin0 = rango(-5, 5, true);
  const { m, n } = tipo === 'constante' ? { m: Q(0), n: Q(rng.elegir(sin0)) }
    : unaRecta(rng, PEND, tipo === 'directa' ? [0] : sin0, modo === 'grafica' ? 3 : 0);
  return { ej: 4, modo, tipo, m, n };
}
export const generar4 = sinReservados(4, generar4Bruto);

export function error4(it, elegido) {
  if (elegido === it.tipo) return null;
  if (elegido === 'constante') return 'constante-con-pendiente';
  if (it.tipo === 'constante') return 'pendiente-en-constante';
  return 'no-mira-la-ordenada';
}
