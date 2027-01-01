// Práctica de 2.º «Sistemas gráficos» (`2e-sistema-grafico`, ficha 32 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-sistema-grafico.test.js`.
//
//   Ej. 1  2E-SIS-09  tabla y recta: tocar dos puntos de la recta (variante «recta») o completar un hueco de la tabla (variante «tabla»).
//   Ej. 2  2E-SIS-10  el punto de corte de dos rectas: tocar el cruce.
//   Ej. 3  2E-SIS-11  ¿cuántas soluciones?: por la gráfica o por el 0 = 5 / 0 = 0 de la resolución.
//
// Las figuras salen de `_comun/graficas.js` (`plano`) con los datos del ítem.

import { huella } from '../_comun/proporcion.js';
import { Fraccion, aTexto as textoFraccion } from '../_comun/fracciones.js';
import { leerNumero } from '../_comun/polinomios.js';
import { plano, recta, corteDeRectas, rectaATexto, parATexto } from '../_comun/graficas.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = n => new Fraccion(n, 1);
const MENOS = '−';
export const numeroTexto = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'un-punto-fuera': { nombre: P('Pone un punto que no está en la recta', 'Places a point that is not on the line') },
  'puntos-fuera': { nombre: P('Pone dos puntos que no están en la recta', 'Places two points that are not on the line') },
  'x-e-y-cambiadas': { nombre: P('Cambia el orden de las coordenadas', 'Swaps the coordinates') },
  'signo-de-x': { nombre: P('Cambia el signo de la x', 'Changes the sign of x') },
  'signo-de-y': { nombre: P('Cambia el signo de la y', 'Changes the sign of y') },
  'sustituir-sin-signo': { nombre: P('Pasa el término en x al otro miembro sin cambiarle el signo', 'Moves the x term across the equals sign without changing its sign') },
  'olvida-el-termino-en-x': { nombre: P('Se olvida del término en x', 'Forgets the x term') },
  'corte-con-el-eje-y': { nombre: P('Toca donde una recta corta al eje Y', 'Taps where one line crosses the y-axis') },
  'punto-de-una-recta': { nombre: P('Toca un punto que está en una sola recta', 'Taps a point that is on only one line') },
  'otro-punto': { nombre: P('Toca un punto que no está en ninguna de las dos rectas', 'Taps a point that is on neither line') },
  'paralelas-por-coincidentes': { nombre: P('Confunde rectas paralelas con rectas coincidentes', 'Mixes up parallel lines and coincident lines') },
  'siempre-se-cortan': { nombre: P('Cree que dos rectas siempre se cortan en un punto', 'Thinks two lines always cross at one point') },
  'no-ve-el-corte': { nombre: P('No ve que las rectas se cortan en un punto', 'Does not see that the lines cross at a point') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES1_RECTA = ['un-punto-fuera', 'puntos-fuera', 'x-e-y-cambiadas', 'signo-de-x', 'signo-de-y'];
export const ERRORES1_TABLA = ['signo-de-y', 'sustituir-sin-signo', 'olvida-el-termino-en-x'];
export const ERRORES2 = ['x-e-y-cambiadas', 'signo-de-x', 'signo-de-y', 'corte-con-el-eje-y', 'punto-de-una-recta', 'otro-punto'];
export const ERRORES3 = ['paralelas-por-coincidentes', 'siempre-se-cortan', 'no-ve-el-corte'];

// --- Cotas ----------------------------------------------------------------------------------

/** El plano es de −6 a 6 en los dos ejes (13 × 13 cruces). Coeficientes de las ecuaciones hasta 5, constantes hasta 40. */
export const COTAS = { plano: 6, coeficiente: 5, constante: 40, pendiente: 3, ordenada: 5, corte: 5, tabla: 12 };
const EJE = { min: -COTAS.plano, max: COTAS.plano, paso: 1 };

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => (it.variante === 'recta' ? `1|recta|${it.a},${it.b},${it.c}` : `1|tabla|${it.a},${it.b},${it.c}|${it.xs[0]}|${it.hueco}`);
export const clave2 = it => `2|${it.m1},${it.n1}|${it.m2},${it.n2}`;
export const clave3 = it => (it.variante === 'grafica' ? `3|grafica|${it.tipo}|${it.m1},${it.n1}|${it.m2},${it.n2}` : `3|ecuaciones|${it.tipo}|${it.e1.join(',')}|${it.e2.join(',')}`);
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

// --- Utilidades ---------------------------------------------------------------------------------

const nz = (rng, lo, hi) => { for (;;) { const v = rng.entero(lo, hi); if (v !== 0) return v; } };
const dentro = p => Math.abs(p[0]) <= COTAS.plano && Math.abs(p[1]) <= COTAS.plano;

/** `a x + b y = c` en texto, con los signos cuidados: «2x − 3y = 5», «x + y = 3», «−x + 2y = −4». */
export function ecuacionTexto(a, b, c) {
  const termino = (k, l) => (Math.abs(k) === 1 ? l : `${Math.abs(k)}${l}`);
  const primero = a === 0 ? '' : `${a < 0 ? MENOS : ''}${termino(a, 'x')}`;
  const segundo = b === 0 ? '' : a === 0 ? `${b < 0 ? MENOS : ''}${termino(b, 'y')}` : ` ${b < 0 ? MENOS : '+'} ${termino(b, 'y')}`;
  return `${primero}${segundo} = ${numeroTexto(c)}`;
}
const unaRecta = (m, n) => recta(m, n);
const rectaTexto = (m, n) => rectaATexto(unaRecta(m, n), 'es');
export { rectaTexto };

/** Los puntos de coordenadas enteras de la recta `a x + b y = c` que caen en el plano, de izquierda a derecha. */
export function puntosEnPlano(a, b, c) {
  const lista = [];
  for (let x = -COTAS.plano; x <= COTAS.plano; x++) {
    for (let y = -COTAS.plano; y <= COTAS.plano; y++) if (a * x + b * y === c) lista.push([x, y]);
  }
  return lista;
}
const enLaRecta = (it, p) => it.a * p[0] + it.b * p[1] === it.c;

// --- Ej. 1: tabla y recta ------------------------------------------------------------------------------

/** Una recta `a x + b y = c` con puntos enteros: dirección (dx, dy) primitiva que pasa por (x0, y0); a > 0. */
function recta1(rng, { dxMax }) {
  for (let i = 0; i < 3000; i++) {
    const dx = rng.entero(1, dxMax), dy = nz(rng, -COTAS.pendiente, COTAS.pendiente);
    if (mcd(dx, dy) !== 1) continue;
    const x0 = rng.entero(-4, 4), y0 = rng.entero(-4, 4);
    let a = dy, b = -dx, c = dy * x0 - dx * y0;
    if (a < 0) { a = -a; b = -b; c = -c; }
    if (c === 0 || Math.abs(c) > COTAS.constante || a > COTAS.coeficiente) continue;
    if (puntosEnPlano(a, b, c).length < 3) continue;
    return { a, b, c };
  }
  throw new Error('No sale una recta del ej. 1');
}

/** it (recta): { ej: 1, variante: 'recta', a, b, c }; it (tabla): además { xs, hueco, solucion } con b = ±1. */
function ecuacion1(rng) {
  if (rng.azar() < 0.5) return { ej: 1, variante: 'recta', ...recta1(rng, { dxMax: 3 }) };
  for (let i = 0; i < 500; i++) {
    const { a, b, c } = recta1(rng, { dxMax: 1 });
    const s = rng.entero(-4, 0);
    const xs = [s, s + 1, s + 2, s + 3];
    const hueco = rng.entero(0, 3);
    const solucion = (c - a * xs[hueco]) / b;
    if (!Number.isInteger(solucion) || Math.abs(solucion) > COTAS.tabla) continue;
    if (xs.some(x => Math.abs((c - a * x) / b) > COTAS.tabla)) continue;
    return { ej: 1, variante: 'tabla', a, b, c, xs, hueco, solucion };
  }
  throw new Error('No sale una tabla del ej. 1');
}
export const valoresTabla = it => it.xs.map(x => (it.a === 0 ? null : (it.c - it.a * x) / it.b));

/** Lo que tecleó el alumno (tabla): los errores con nombre, cada uno con su valor entero. */
export function errores1Tabla(it) {
  const { a, b, c } = it;
  const x = it.xs[it.hueco];
  const candidatos = {
    'signo-de-y': -it.solucion,
    'sustituir-sin-signo': (c + a * x) / b,
    'olvida-el-termino-en-x': c / b,
  };
  const salida = [];
  for (const id of ERRORES1_TABLA) {
    const v = candidatos[id];
    if (!Number.isFinite(v) || !Number.isInteger(v) || v === it.solucion || salida.some(s => s.valor === v)) continue;
    salida.push({ id, valor: v });
  }
  return salida;
}
export const generar1 = sinReservados(1, rng => {
  for (let i = 0; i < 500; i++) {
    const it = ecuacion1(rng);
    if (it.variante === 'recta' || errores1Tabla(it).length >= 2) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 1 con errores suficientes');
});

/** Tabla: null si acierta; si no, el id del error o 'otro-error'. */
export function error1Tabla(it, valor) {
  if (valor === it.solucion) return null;
  return errores1Tabla(it).find(e => e.valor === valor)?.id ?? 'otro-error';
}
/** Recta: `puntos` son los que tocó el alumno ([[x, y], …], enteros). null si acierta (dos puntos distintos de la recta). */
export function error1Recta(it, puntos) {
  const [p, q] = puntos;
  if (!p || !q) return 'otro-error';
  const mismos = p[0] === q[0] && p[1] === q[1];
  const buenos = puntos.filter(r => enLaRecta(it, r)).length;
  if (buenos === 2 && !mismos) return null;
  if (buenos === 1) return 'un-punto-fuera';
  const todos = f => puntos.every(r => enLaRecta(it, f(r)));
  if (todos(r => [r[1], r[0]])) return 'x-e-y-cambiadas';
  if (todos(r => [-r[0], r[1]])) return 'signo-de-x';
  if (todos(r => [r[0], -r[1]])) return 'signo-de-y';
  return 'puntos-fuera';
}
export const solucion1Recta = it => puntosEnPlano(it.a, it.b, it.c);
/** Los dos puntos que la explicación pone en la tabla (los que se dibujan): dos de los de la recta, lejos entre sí. */
export function puntosDeLaExplicacion(it) {
  const l = puntosEnPlano(it.a, it.b, it.c);
  return [l[0], l[l.length - 1]];
}
export const figura1 = (it, idioma = 'es') => plano({ x: EJE, y: EJE, elementos: [], idioma });

/** Lee lo tecleado en la tabla: { ok, valor (entero) } o { ok: false, mensaje }. */
const MSG = {
  numero: P('Escribe un número entero (por ejemplo −3).', 'Type a whole number (for example −3).'),
};
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^y\s*=\s*/i, '');
  const v = leerNumero(s);
  if (v === null || v.den !== 1) return { ok: false, motivo: 'no-numero', mensaje: MSG.numero };
  return { ok: true, valor: v.num };
}

// --- Ej. 2: el punto de corte -----------------------------------------------------------------------------

/** it: { ej: 2, m1, n1, m2, n2, corte: [x, y] } con y = m1·x + n1 (negra) e y = m2·x + n2 (naranja, a trazos). */
function sistema2(rng) {
  for (let i = 0; i < 3000; i++) {
    const m1 = nz(rng, -COTAS.pendiente, COTAS.pendiente), m2 = nz(rng, -COTAS.pendiente, COTAS.pendiente);
    if (m1 === m2) continue;
    const x0 = rng.entero(-COTAS.corte, COTAS.corte), y0 = rng.entero(-COTAS.corte, COTAS.corte);
    const n1 = y0 - m1 * x0, n2 = y0 - m2 * x0;
    if (Math.abs(n1) > 2 * COTAS.plano || Math.abs(n2) > 2 * COTAS.plano) continue;
    if (n1 === n2) continue;
    return { ej: 2, m1, n1, m2, n2, corte: [x0, y0] };
  }
  throw new Error('No sale un sistema del ej. 2');
}
export const generar2 = sinReservados(2, sistema2);
export const rectasDe = it => [unaRecta(it.m1, it.n1), unaRecta(it.m2, it.n2)];
/** El corte recalculado con la pieza (otro camino que el generador). */
export const corte2 = it => corteDeRectas(...rectasDe(it)).punto.map(v => v.num / v.den);
export const enRecta = (m, n, p) => p[1] === m * p[0] + n;
export function error2(it, p) {
  const [x0, y0] = it.corte;
  if (p[0] === x0 && p[1] === y0) return null;
  if (p[0] === y0 && p[1] === x0) return 'x-e-y-cambiadas';
  if (p[0] === -x0 && p[1] === y0) return 'signo-de-x';
  if (p[0] === x0 && p[1] === -y0) return 'signo-de-y';
  if (p[0] === 0 && (p[1] === it.n1 || p[1] === it.n2)) return 'corte-con-el-eje-y';
  const en1 = enRecta(it.m1, it.n1, p), en2 = enRecta(it.m2, it.n2, p);
  if (en1 !== en2) return 'punto-de-una-recta';
  return 'otro-punto';
}
export const figura2 = (it, idioma = 'es') => plano({
  x: EJE, y: EJE, idioma,
  elementos: [{ tipo: 'recta', m: it.m1, n: it.n1 }, { tipo: 'recta', m: it.m2, n: it.n2, estilo: 'segunda' }],
  oculto: [parATexto(it.corte, 'es'), parATexto(it.corte, 'en')],
});

// --- Ej. 3: ¿cuántas soluciones? --------------------------------------------------------------------------------

export const TIPOS3 = ['una', 'ninguna', 'infinitas'];
const K3 = [2, 3, 4];

function grafica3(rng, tipo) {
  const o = () => rng.entero(-COTAS.ordenada, COTAS.ordenada);
  for (let i = 0; i < 3000; i++) {
    const m1 = rng.entero(-2, 2), n1 = o();
    if (tipo === 'infinitas') return { m1, n1, m2: m1, n2: n1 };
    if (tipo === 'ninguna') {
      const n2 = o();
      if (Math.abs(n2 - n1) < 2) continue;
      return { m1, n1, m2: m1, n2 };
    }
    const m2 = rng.entero(-2, 2), n2 = o();
    if (m1 === m2 || Math.abs(m1 - m2) < 1) continue;
    const x = (n2 - n1) / (m1 - m2), y = m1 * x + n1;
    if (Math.abs(x) > COTAS.corte || Math.abs(y) > COTAS.corte) continue;
    return { m1, n1, m2, n2 };
  }
  throw new Error('No sale una gráfica del ej. 3');
}

/** it: { ej: 3, variante: 'grafica', tipo, m1, n1, m2, n2 } o { ej: 3, variante: 'ecuaciones', tipo, e1: [a, b, c], e2: [a, b, c], k, resto }. */
function ejercicio3(rng) {
  const tipo = rng.elegir(TIPOS3);
  if (rng.azar() < 0.5) return { ej: 3, variante: 'grafica', tipo, ...grafica3(rng, tipo) };
  for (let i = 0; i < 3000; i++) {
    const a = nz(rng, -COTAS.coeficiente, COTAS.coeficiente), b = nz(rng, -COTAS.coeficiente, COTAS.coeficiente), c = nz(rng, -9, 9);
    const k = rng.elegir(K3);
    let e2, resto;
    if (tipo === 'una') {
      const d = nz(rng, -3, 3), y0 = nz(rng, -5, 5);
      e2 = [k * a, k * b + d, k * c + d * y0];
      resto = { y: d, r: d * y0 };
    } else {
      const r = tipo === 'infinitas' ? 0 : nz(rng, -9, 9);
      e2 = [k * a, k * b, k * c + r];
      resto = { y: 0, r };
    }
    if (e2.some(v => Math.abs(v) > COTAS.constante)) continue;
    return { ej: 3, variante: 'ecuaciones', tipo, e1: [a, b, c], e2, k, resto };
  }
  throw new Error('No sale un sistema del ej. 3');
}
export const generar3 = sinReservados(3, ejercicio3);

/** Lo que tiene el sistema, recalculado por otro camino que el generador. */
export function solucionesDe(it) {
  if (it.variante === 'grafica') {
    const c = corteDeRectas(...rectasDe(it));
    return c.tipo === 'secantes' ? 'una' : c.tipo === 'paralelas' ? 'ninguna' : 'infinitas';
  }
  const [a1, b1, c1] = it.e1, [a2, b2, c2] = it.e2;
  const det = a1 * b2 - a2 * b1;
  if (det !== 0) return 'una';
  return a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0 ? 'infinitas' : 'ninguna';
}
export const correcta3 = it => it.tipo;
export function error3(it, elegida) {
  if (elegida === it.tipo) return null;
  if (it.tipo === 'una') return 'no-ve-el-corte';
  return elegida === 'una' ? 'siempre-se-cortan' : 'paralelas-por-coincidentes';
}
export const sistemaTexto3 = it => [ecuacionTexto(...it.e1), ecuacionTexto(...it.e2)];
/** Lo que queda al restar a la 2.ª ecuación k veces la 1.ª: «0 = 5», «0 = 0» o «3y = 6». */
export function restoTexto3(it) {
  const { y, r } = it.resto;
  return y === 0 ? `0 = ${numeroTexto(r)}` : `${y === 1 ? '' : y === -1 ? MENOS : numeroTexto(y)}y = ${numeroTexto(r)}`;
}
export const figura3 = (it, idioma = 'es') => plano({
  x: EJE, y: EJE, idioma,
  elementos: [{ tipo: 'recta', m: it.m1, n: it.n1 }, { tipo: 'recta', m: it.m2, n: it.n2, estilo: 'segunda' }],
});
export const rectasTexto = it => [rectaTexto(it.m1, it.n1), rectaTexto(it.m2, it.n2)];

export const textoNumero = f => textoFraccion(f);
export { F };
