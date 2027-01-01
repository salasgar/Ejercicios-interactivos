// Práctica de 2.º «Caza el error» del tema Sistemas de ecuaciones (`2e-errores-sis`, ficha 70 del reparto P2E, destreza
// 2E-SIS-16): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-sis.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son los errores típicos del tema,
// con los números del ítem. Nada de «nombra el error».
//
//   Ej. 1  Despeja y en una ecuación con dos incógnitas        (errores de `2e-dos-incognitas`)
//   Ej. 2  La ecuación que sale al reducir                     (errores de `2e-metodos-sistemas` y propios)
//   Ej. 3  El par que es solución del sistema                  (errores de `2e-dos-incognitas`)
//   Ej. 4  El sistema que plantea un problema                  (ej. 1 de `2e-problemas-sistemas`, sin tocarlo)
//
// Un ítem es DATOS: las opciones llevan `error` (id del error típico o null en la buena) y se pintan con los textos.

import { huella } from '../_comun/proporcion.js';
import { nombreError as nombreDos } from '../2e-dos-incognitas/logica.js';
import { nombreError as nombreMetodos } from '../2e-metodos-sistemas/logica.js';
import { nombreError as nombreProblemas, generar1 as generarProblema, clave1 as claveProblema } from '../2e-problemas-sistemas/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'reduccion-solo-la-letra': { nombre: P('Combina bien los números de la x, pero mal los totales', 'Combines the numbers of x correctly but the totals wrongly') },
  'reduccion-solo-el-total': { nombre: P('Combina bien los totales, pero mal los números de la x', 'Combines the totals correctly but the numbers of x wrongly') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? nombreDos(id) ?? nombreMetodos(id) ?? nombreProblemas(id) ?? null;

export const ERRORES1 = ['sin-cambiar-signo', 'sin-dividir', 'divide-solo-un-termino', 'signo-del-coeficiente'];
export const ERRORES2 = ['reduccion-signo-combinar', 'reduccion-solo-la-letra', 'reduccion-solo-el-total'];
export const ERRORES3 = ['x-e-y-cambiadas', 'signo-de-x', 'signo-de-y', 'solo-la-primera', 'solo-la-segunda'];
export const ERRORES4 = ['coeficientes-cambiados', 'totales-cambiados', 'signo-de-y', 'signo-de-x'];

// --- Reservados ---------------------------------------------------------------------------------

export const COTAS = { coeficiente: 6, total: 100, valor: 13 };

const CLAVES = {};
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

// --- Números y ecuaciones -------------------------------------------------------------------------

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const num = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
const coef = (k, l) => (k === 1 ? l : k === -1 ? `${MENOS}${l}` : `${num(k)}${l}`);
/** «a x + b y = c» con a y b distintos de 0. */
export const textoEc = (a, b, c) => `${coef(a, 'x')} ${b < 0 ? MENOS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${num(c)}`;
const suma = (t1, k) => `${t1} ${k < 0 ? MENOS : '+'} ${Math.abs(k)}`;
export const dividido = idioma => (idioma === 'en' ? '÷' : ':');
const entre = (d, idioma) => `${dividido(idioma)} ${d < 0 ? `(${num(d)})` : d}`;

/** Una fracción reducida como clave: «n/d» con d > 0. */
const fr = (n, d) => { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; return `${(s * n) / g}/${(s * d) / g}`; };

/** Elige tres distractores con ids de error distintos y valores distintos entre sí y de la buena. */
function armar(rng, { buena, candidatos, clave, extra = {} }) {
  const vistos = new Set([clave(buena)]);
  const malos = [];
  for (const c of rng.barajar(candidatos)) {
    const k = clave(c);
    if (vistos.has(k) || malos.some(m => m.error === c.error)) continue;
    vistos.add(k);
    malos.push(c);
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ ...buena, error: null }, ...malos]);
  return { ...extra, opciones, correcta: opciones.findIndex(o => o.error === null) };
}
const reintentar = (rng, f) => { for (;;) { const it = f(rng); if (it) return it; } };

// --- Ej. 1: despeja y ---------------------------------------------------------------------------------------------------
// a x + b y = c. Una opción es y = (p x + q) : d (forma «frac») o y = p x + q : d (forma «solo»: solo divide la constante).

const nz = (rng, max) => rng.elegir([...Array(max).keys()].flatMap(i => [i + 1, -(i + 1)]));
export const valorDespeje = o => (o.forma === 'solo' ? { k: fr(o.p, 1), m: fr(o.q, o.d) } : { k: fr(o.p, o.d), m: fr(o.q, o.d) });
const claveDespeje = o => `${valorDespeje(o).k}|${valorDespeje(o).m}`;

export function textoDespeje(o, idioma) {
  const num_ = `${coef(o.p, 'x')} ${o.q < 0 ? MENOS : '+'} ${Math.abs(o.q)}`;
  if (o.d === 1) return `y = ${num_}`;
  if (o.forma === 'solo') return `y = ${num_} ${entre(o.d, idioma)}`;
  return `y = (${num_}) ${entre(o.d, idioma)}`;
}

function generar1Bruto(rng) {
  const a = nz(rng, COTAS.coeficiente);
  const b = rng.elegir([2, 3, 4, 5, -2, -3]);
  const c = nz(rng, 12);
  const buena = { p: -a, q: c, d: b, forma: 'frac' };
  const candidatos = [
    { p: a, q: c, d: b, forma: 'frac', error: 'sin-cambiar-signo' },
    { p: -a, q: c, d: 1, forma: 'frac', error: 'sin-dividir' },
    { p: -a, q: c, d: b, forma: 'solo', error: 'divide-solo-un-termino' },
  ];
  if (b < 0) candidatos.push({ p: -a, q: c, d: -b, forma: 'frac', error: 'signo-del-coeficiente' });
  const it = armar(rng, { buena, candidatos, clave: claveDespeje, extra: { ej: 1, a, b, c } });
  return it;
}
CLAVES[1] = it => `1|${it.a},${it.b},${it.c}`;
export const generar1 = sinReservados(1, rng => reintentar(rng, generar1Bruto));
export const clave1 = CLAVES[1];

// --- Ej. 2: la ecuación que sale al reducir -----------------------------------------------------------------------------
// a1 x + b y = c1 y a2 x ± b y = c2: se suma si las y son opuestas y se resta si son iguales, para quitar la y.

const claveRed = o => `${o.A}|${o.C}`;
function generar2Bruto(rng) {
  const x0 = nz(rng, 6), y0 = nz(rng, 6);
  const a1 = nz(rng, 5), a2 = nz(rng, 5), b1 = nz(rng, 5);
  const s = rng.elegir([1, -1]);
  const b2 = -s * b1;
  const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
  const A = a1 + s * a2, C = c1 + s * c2;
  const A2 = a1 - s * a2, C2 = c1 - s * c2;
  if (A === 0 || A2 === 0 || c1 === 0 || c2 === 0 || Math.abs(a1) === Math.abs(a2)) return null;
  const buena = { A, C };
  const candidatos = [
    { A: A2, C: C2, error: 'reduccion-signo-combinar' },
    { A, C: C2, error: 'reduccion-solo-la-letra' },
    { A: A2, C, error: 'reduccion-solo-el-total' },
  ];
  return armar(rng, { buena, candidatos, clave: claveRed, extra: { ej: 2, a1, b1, c1, a2, b2, c2, s, x0, y0 } });
}
CLAVES[2] = it => `2|${it.a1},${it.b1},${it.c1}|${it.a2},${it.b2},${it.c2}`;
export const generar2 = sinReservados(2, rng => reintentar(rng, generar2Bruto));
export const clave2 = CLAVES[2];
export const textoReduccion = o => `${coef(o.A, 'x')} = ${num(o.C)}`;
export const sistemaDe = it => [[it.a1, it.b1, it.c1], [it.a2, it.b2, it.c2]];

// --- Ej. 3: el par que es solución -------------------------------------------------------------------------------------------

const clavePar = o => `${o.x},${o.y}`;
function generar3Bruto(rng) {
  const x0 = nz(rng, 7), y0 = nz(rng, 7);
  const a1 = nz(rng, 5), b1 = nz(rng, 5), a2 = nz(rng, 5), b2 = nz(rng, 5);
  if (a1 * b2 - a2 * b1 === 0 || x0 === y0 || x0 === -y0) return null;
  const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
  if (c1 === 0 || c2 === 0) return null;
  const buena = { x: x0, y: y0 };
  const candidatos = [
    { x: y0, y: x0, error: 'x-e-y-cambiadas' },
    { x: -x0, y: y0, error: 'signo-de-x' },
    { x: x0, y: -y0, error: 'signo-de-y' },
    { x: x0 + b1, y: y0 - a1, error: 'solo-la-primera' },
    { x: x0 + b2, y: y0 - a2, error: 'solo-la-segunda' },
  ].filter(o => Math.abs(o.x) <= COTAS.valor + 5 && Math.abs(o.y) <= COTAS.valor + 5);
  return armar(rng, { buena, candidatos, clave: clavePar, extra: { ej: 3, a1, b1, c1, a2, b2, c2, x0, y0 } });
}
CLAVES[3] = it => `3|${it.a1},${it.b1},${it.c1}|${it.a2},${it.b2},${it.c2}`;
export const generar3 = sinReservados(3, rng => reintentar(rng, generar3Bruto));
export const clave3 = CLAVES[3];
export const textoPar = (o, idioma) => `x = ${num(o.x)}, y = ${num(o.y)}`;

// --- Ej. 4: plantea el sistema (el de `2e-problemas-sistemas`) ---------------------------------------------------------------

// Tarea 79: también consulta la reserva de esta práctica (regla 10), con la misma clave que enseña `clave4`.
CLAVES[4] = it => `4|${claveProblema(it)}`;
export const generar4 = sinReservados(4, rng => generarProblema(rng));
export const clave4 = CLAVES[4];

// --- Comunes --------------------------------------------------------------------------------------------------------------------

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;
