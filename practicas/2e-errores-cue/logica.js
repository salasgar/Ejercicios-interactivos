// Práctica de 2.º «Caza el error» del tema Cuerpos geométricos (`2e-errores-cue`, ficha 73 del reparto P2E, destreza 2E-CUE-23):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-cue.test.js`.
// Formato aprobado por Juan Luis: tipo test; los tres distractores son los errores típicos del tema, con los números del
// ítem (y, a veces, una unidad que no toca). Una sola pregunta por ejercicio; nada de «nombra el error».
//
//   Ej. 1  Áreas de cuerpos            (ej. 1 a 4 de `2e-areas-cuerpos`, sin tocarlos, y sus errores)
//   Ej. 2  Volúmenes de cuerpos        (ej. 1 a 4 de `2e-volumenes`, sin tocarlos, y sus errores)
//   Ej. 3  Volumen de un compuesto o de un hueco (ej. 5 de `2e-volumenes`)
//   Ej. 4  Litros y cm³                (ej. 1 de `2e-capacidad`: cambio de unidad)
//
// Un ítem es DATOS: { ...ítem de la práctica de contenido, opciones: [{ valor: Medida, error }], correcta }. El `error` es el
// id del error típico (null en la buena) y el texto de cada opción sale de `textoOpcion`. Todo en cm (figuras abstractas).

import * as C from '../_comun/cuerpos.js';
import { huella } from '../_comun/proporcion.js';
import * as A from '../2e-areas-cuerpos/logica.js';
import * as V from '../2e-volumenes/logica.js';
import * as K from '../2e-capacidad/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Errores con nombre ------------------------------------------------------------------

const P = (es, en) => ({ es, en });
/** Errores de esta práctica que las de contenido no tienen: en el cambio de unidad (ej. 4) las de contenido solo dan 0-3
 *  candidatos por ítem (los saltos solo valen entre unidades cúbicas), así que se añaden los «ceros» de más o de menos. */
export const ERRORES_PROPIOS = {
  'cero-de-mas': { nombre: P('Pone un cero de más al cambiar de unidad', 'Puts one zero too many when changing unit') },
  'cero-de-menos': { nombre: P('Se deja un cero al cambiar de unidad', 'Leaves out a zero when changing unit') },
  'dos-ceros-de-mas': { nombre: P('Pone dos ceros de más al cambiar de unidad', 'Puts two zeros too many when changing unit') },
};
/** El nombre del error: cada práctica de contenido conoce los suyos (los ids que coinciden se llaman igual). */
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? A.nombreError(id) ?? V.nombreError(id) ?? K.nombreError(id) ?? null;

export const ERRORES1 = A.ERRORES_USADOS;
export const ERRORES2 = V.ERRORES_USADOS;
export const ERRORES3 = V.ERRORES_USADOS;
export const ERRORES4 = [...K.ERRORES_USADOS, ...Object.keys(ERRORES_PROPIOS)];
export const ERRORES = [null, ERRORES1, ERRORES2, ERRORES3, ERRORES4];

// --- Cotas -------------------------------------------------------------------------------------------

/** Figuras abstractas en cm (las de las prácticas de contenido): las opciones son números de como mucho dos decimales y de
 *  como mucho cinco cifras enteras (en inglés, «451.375» se lee como millares o como decimal). */
export const COTAS = { decimalesMax: 2, maximo: 99999, minimo: 0 };

// --- Reservados ---------------------------------------------------------------------------------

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

// --- Montaje de las opciones ------------------------------------------------------------------------

const numero = v => (typeof v === 'object' ? Number(v.num) / Number(v.den) : Number(v));
const decimales = x => (String(Math.round(x * 1e6) / 1e6).split('.')[1] ?? '').length;
/** ¿Se puede poner de opción? Positivo, de cinco cifras como mucho y con dos decimales como mucho. */
export const valido = m => {
  const x = numero(m.valor.valor);
  return Number.isFinite(x) && x > COTAS.minimo && x <= COTAS.maximo && decimales(x) <= COTAS.decimalesMax;
};
/** El texto de una opción (el mismo número con otra unidad es otra opción: «96 cm²» y «96 cm³»). */
export const textoOpcion = (it, o, idioma) => C.medidaATexto(o.valor, idioma);

/** Elige tres distractores con ids de error distintos y valores (y dimensión) distintos entre sí y de la buena. Prioriza los
 *  errores de procedimiento; con 1/3 de probabilidad mete uno de dimensión, y rellena con los de dimensión si faltan.
 *  Baraja el pool (el motor se planta en tres). */
function armar(rng, { sol, candidatos, dimension, extra }) {
  const buenos = c => valido(c);
  const proc = rng.barajar(candidatos.filter(buenos));
  const dim = rng.barajar(dimension.filter(buenos));
  const malos = [];
  const admite = c => !C.mismaMedida(c.valor, sol) && malos.every(m => m.error !== c.error && !C.mismaMedida(m.valor, c.valor) && textoOpcion(null, m, 'es') !== textoOpcion(null, c, 'es'));
  const toma = lista => { for (const c of lista) { if (malos.length === 3) return; if (admite(c)) malos.push(c); } };
  if (rng.azar() < 1 / 3) toma(dim.slice(0, 1).filter(admite));
  toma(proc);
  toma(dim);
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor: sol, error: null }, ...malos.map(m => ({ valor: m.valor, error: m.error }))]);
  return { ...extra, opciones, correcta: opciones.findIndex(o => o.error === null) };
}
const reintentar = (rng, f) => { for (;;) { const it = f(rng); if (it) return it; } };

// --- Ej. 1: áreas ---------------------------------------------------------------------------------------------

const BASE1 = [A.generar1, A.generar2, A.generar3, A.generar4];
function generar1Bruto(rng) {
  const base = rng.elegir(BASE1)(rng);
  const sol = A.solucion(base).valor;
  return armar(rng, {
    sol, candidatos: A.cands(base), extra: base,
    dimension: C.distractores([['unidad-cubica-en-area', sol], ['unidad-lineal', sol]], sol),
  });
}
const CLAVES_A = [null, A.clave1, A.clave2, A.clave3, A.clave4];
CLAVES[1] = it => `1|${CLAVES_A[it.ej](it)}`;
export const generar1 = sinReservados(1, rng => reintentar(rng, generar1Bruto));
export const clave1 = CLAVES[1];

// --- Ej. 2: volúmenes --------------------------------------------------------------------------------------------

const BASE2 = [V.generar1, V.generar2, V.generar3, V.generar4];
const CLAVES_V = [null, V.clave1, V.clave2, V.clave3, V.clave4, V.clave5];
const dimensionVolumen = sol => C.distractores([['unidad-cuadrada-en-volumen', sol], ['unidad-lineal', sol]], sol);
function generar2Bruto(rng) {
  const base = rng.elegir(BASE2)(rng);
  const sol = V.solucion(base).valor;
  return armar(rng, { sol, candidatos: V.cands(base), extra: base, dimension: dimensionVolumen(sol) });
}
CLAVES[2] = it => `2|${CLAVES_V[it.ej](it)}`;
export const generar2 = sinReservados(2, rng => reintentar(rng, generar2Bruto));
export const clave2 = CLAVES[2];

// --- Ej. 3: compuesto o hueco --------------------------------------------------------------------------------------------

function generar3Bruto(rng) {
  const base = V.generar5(rng);
  const sol = V.solucion(base).valor;
  return armar(rng, { sol, candidatos: V.cands(base), extra: base, dimension: dimensionVolumen(sol) });
}
CLAVES[3] = it => `3|${V.clave5(it)}`;
export const generar3 = sinReservados(3, rng => reintentar(rng, generar3Bruto));
export const clave3 = CLAVES[3];

// --- Ej. 4: litros y cm³ (cambio de unidad) -------------------------------------------------------------------------------

function generar4Bruto(rng) {
  const base = K.generar1(rng);
  const sol = K.solucion(base).valor, x = K.aNumero(sol.valor);
  const propios = [['cero-de-mas', x * 10], ['cero-de-menos', x / 10], ['dos-ceros-de-mas', x * 100]]
    .map(([error, v]) => ({ error, valor: C.medida(K.F(v), base.a) }));
  return armar(rng, { sol, candidatos: [...K.cands(base), ...propios], extra: base, dimension: [] });
}
CLAVES[4] = it => `4|${K.clave1(it)}`;
export const generar4 = sinReservados(4, rng => reintentar(rng, generar4Bruto));
export const clave4 = CLAVES[4];

// --- Comunes ------------------------------------------------------------------------------------------------------------------

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;
export { A as areas, V as volumenes, K as capacidad };
