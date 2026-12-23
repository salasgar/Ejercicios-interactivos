// «Nombra el polígono» (PU2, tarea 264), unidad 8: la lógica de los tres ejercicios (U8-4C-01).
//   1. ¿Cómo se llama?        un polígono de 3 a 10 lados y cuatro nombres
//   2. ¿Cuántos lados tiene?  el nombre y un campo (lados, vértices o ángulos: el mismo número)
//   3. Elige el polígono      cuatro figuras y «¿cuál es un hexágono?»: exactamente una
// Los nombres salen solo del número de lados. Con cuatro lados la buena es «cuadrilátero» y nunca hay un
// «cuadrado», un «rectángulo» o un «rombo» entre las opciones. Los ítems son JSON plano; la figura la dibuja
// `geometria.js` desde `{ n, tipo, semilla }`.

import { nombrePoligono, huellaCaso, ERRORES_TIPICOS, poligono } from '../_comun/geometria.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const NS = Object.freeze([3, 4, 5, 6, 7, 8, 9, 10]);
export const TIPOS = Object.freeze(['regular', 'irregular', 'concavo']);
export const PREGUNTAS = Object.freeze(['lados', 'vertices', 'angulos']);

export const nombreDe = (n, idioma = 'es') => nombrePoligono(n, idioma);
export const tiposValidos = n => (n === 3 ? ['regular', 'irregular'] : [...TIPOS]);

// ─── Casos reservados (la hoja y el examen del paquete 4) ──────────────────────

export const huellaDe = (n, tipo) => huellaCaso('poligono-nombre', { n, tipo });
export const esReservado = (n, tipo) => CASOS_HOJA.some(([m, t]) => m === n && t === tipo) || HUELLAS_EXAMEN.has(huellaDe(n, tipo));

// ─── Errores de contar ─────────────────────────────────────────────────────────

/**
 * El nombre del error de elegir `m` lados cuando son `n`: el de la base si existe (`hexagono-por-heptagono`…),
 * y si no, uno propio por la diferencia (`un-lado-de-mas`, `dos-lados-de-menos`…).
 */
export function errorDeContar(n, m) {
  for (const [id, e] of Object.entries(ERRORES_TIPICOS)) if (/-(por|como)-/.test(id) && id.includes('gono') && e.fn(n) === m) return id;
  const d = Math.abs(m - n);
  return `${['', 'un', 'dos', 'tres'][d]}-${d === 1 ? 'lado' : 'lados'}-de-${m > n ? 'mas' : 'menos'}`;
}

/** Tres números de lados distintos de `n` y entre 3 y 10: primero los de ±1 y ±2, y los de ±3 solo si hacen falta. */
export function falsos(n, rng) {
  const cerca = rng.barajar([n - 2, n - 1, n + 1, n + 2].filter(m => m >= 3 && m <= 10));
  if (cerca.length >= 3) return cerca.slice(0, 3);
  const lejos = rng.barajar([n - 3, n + 3].filter(m => m >= 3 && m <= 10));
  return [...cerca, ...lejos].slice(0, 3);
}

// ─── Datos de la figura ────────────────────────────────────────────────────────

const semilla = rng => rng.entero(1, 999999);
const giroDe = rng => rng.entero(0, 359);

/** Lo menos que gira el borde en un vértice (grados): con menos, dos lados casi en línea se ven como uno. */
export const GIRO_MINIMO = 15;
/** Lo menos que gira el borde en alguno de los vértices del polígono de la figura (0° si van en línea). */
export function giroMinimo(f) {
  const v = Object.values(poligono({ n: f.n, tipo: f.tipo, semilla: f.semilla }).puntos), n = v.length;
  let m = 180;
  for (let k = 0; k < n; k++) {
    const [a, b, c] = [v[k], v[(k + 1) % n], v[(k + 2) % n]];
    const u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]];
    m = Math.min(m, Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) * 180 / Math.PI);
  }
  return m;
}
/** La base deja vértices que giran solo 8°: en un decágono irregular, 7 de cada 10 tenían uno así y no se podían contar los lados. */
function figuraNueva(rng, n, tipo) {
  for (let i = 0; i < 200; i++) {
    const f = { n, tipo, semilla: semilla(rng), giro: giroDe(rng) };
    if (tipo === 'regular' || giroMinimo(f) >= GIRO_MINIMO) return f;
  }
  throw new Error('nombra-poligono: sin figura legible');
}
function elegirCaso(rng) {
  for (let i = 0; i < 500; i++) {
    const n = rng.elegir(NS);
    const tipo = rng.elegir(tiposValidos(n));
    if (!esReservado(n, tipo)) return { n, tipo };
  }
  throw new Error('nombra-poligono: sin caso');
}

/** La clave de un ítem: el regular de n lados es siempre la misma figura (girada), los demás, por su semilla. */
export const claveFigura = f => `${f.n}:${f.tipo}:${f.tipo === 'regular' ? 0 : f.semilla}`;

// ─── Ejercicio 1: ¿Cómo se llama? ──────────────────────────────────────────────

/** `opciones`: lista de números de lados en el orden de pantalla; la buena es `n`. */
export function generarCual(rng) {
  const { n, tipo } = elegirCaso(rng);
  return { ...figuraNueva(rng, n, tipo), opciones: rng.barajar([n, ...falsos(n, rng)]) };
}
export const claveCual = it => claveFigura(it);
export const erroresCual = it => it.opciones.map(m => (m === it.n ? null : errorDeContar(it.n, m)));

// ─── Ejercicio 2: ¿Cuántos lados tiene? ────────────────────────────────────────

/** Un tercio pregunta por los vértices y otro por los ángulos (el mismo número que los lados). */
export function generarCuantos(rng) {
  return { n: rng.elegir(NS), pregunta: rng.elegir(PREGUNTAS) };
}
export const claveCuantos = it => `${it.n}:${it.pregunta}`;

/** Lo que teclea el alumno: un número entero, o null si no se entiende. */
export function leerEntero(texto) {
  const t = String(texto ?? '').trim();
  return /^\d{1,3}$/.test(t) ? Number(t) : null;
}
/** El nombre del error de lo escrito (null si está bien). */
export function errorCuantos(it, escrito) {
  if (escrito === it.n) return null;
  return errorDeContar(it.n, escrito);
}

// ─── Ejercicio 3: Elige el polígono ────────────────────────────────────────────

/**
 * Cuatro figuras (A-D): una con `n` lados y tres con otro número cada una. La buena es regular en un tercio de
 * los ítems; cuando no lo es, una de las falsas es regular. `buena` es el índice de la buena.
 */
export function generarElige(rng) {
  for (let i = 0; i < 500; i++) {
    const n = rng.elegir(NS);
    const tipoBuena = rng.elegir(tiposValidos(n));
    if (esReservado(n, tipoBuena)) continue;
    const otros = falsos(n, rng);
    const tipos = otros.map(m => rng.elegir(tiposValidos(m).filter(t => tipoBuena === 'regular' ? t !== 'regular' : true)));
    if (tipoBuena !== 'regular' && !tipos.includes('regular')) tipos[rng.entero(0, 2)] = 'regular';
    const figuras = [figuraNueva(rng, n, tipoBuena), ...otros.map((m, k) => figuraNueva(rng, m, tipos[k]))];
    const orden = rng.barajar([0, 1, 2, 3]);
    return { n, figuras: orden.map(k => figuras[k]), buena: orden.indexOf(0) };
  }
  throw new Error('nombra-poligono: sin ítem');
}
export const claveElige = it => `${it.n}:${it.figuras.map(claveFigura).join('|')}`;
export const erroresElige = it => it.figuras.map((f, i) => (i === it.buena ? null : errorDeContar(it.n, f.n)));
