// Práctica de 2.º «Caza el error» del tema Álgebra y ecuaciones (`2e-errores-alg`, ficha 69 del reparto P2E, destreza
// 2E-ALG-39): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-alg.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son errores típicos del tema,
// con los números del ítem. Nada de «nombra el error» ni de «¿quién acierta?».
//
//   Ej. 1  Cuadrado de una suma o de una diferencia   (ej. 1 de `2e-identidades-notables`; destreza 2E-ALG-13)
//   Ej. 2  Ecuación con paréntesis                    (ej. 1 de `2e-ecuaciones`; 2E-ALG-18, requisito de la 19)
//   Ej. 3  Ecuación con denominadores                 (ej. 2 de `2e-ecuaciones`; 2E-ALG-19)
//   Ej. 4  Ecuación de segundo grado con la fórmula   (ej. 4 de `2e-segundo-grado`; 2E-ALG-28)
//
// Un ítem es DATOS: el ítem original de la práctica de origen más las opciones { valor, error }. El valor es un Polinomio
// (ej. 1), una Fraccion, la solución de la ecuación (ej. 2 y 3), o una lista de Fraccion, las soluciones (ej. 4).
// `claveValor` los compara por valor (polinomio reducido / fracción irreducible / conjunto de soluciones).
//
// Cotas de realismo (las comprueba el test), además de las de las prácticas de origen:
//   ej. 1  toda opción tiene de 2 a 3 términos y coeficientes enteros de módulo hasta 999.
//   ej. 2 y 3  toda solución con denominador de 1 a 20 y numerador de módulo hasta 999.
//   ej. 4  toda opción tiene una o dos soluciones racionales, con denominador hasta 12 y numerador de módulo hasta 99.

import { huella } from '../_comun/proporcion.js';
import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import * as IN from '../2e-identidades-notables/logica.js';
import * as EC from '../2e-ecuaciones/logica.js';
import * as SG from '../2e-segundo-grado/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const nombreError = id => IN.nombreError(id) ?? EC.nombreError(id) ?? SG.nombreError(id) ?? null;

// --- Reservados -----------------------------------------------------------------------------------------------------------

const CLAVES = { 1: IN.clave1, 2: EC.clave1, 3: EC.clave2, 4: SG.clave4 };
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

// --- Valores y su texto ---------------------------------------------------------------------------------------------------

/** Clave de un valor para compararlo por valor: polinomio reducido, fracción irreducible o conjunto de soluciones. */
export const claveValor = (forma, v) => (forma === 'xs' ? v.map(s => s.clave()).join('|') : v.clave());

export function textoOpcion(it, o, idioma) {
  if (it.forma === 'pol') return o.valor.aTexto();
  if (it.forma === 'x1') return `x = ${textoFraccion(o.valor)}`;
  return o.valor.map(s => `x = ${textoFraccion(s)}`).join(idioma === 'en' ? ' and ' : ' y ');
}

// --- Lo que aporta cada práctica de origen -----------------------------------------------------------------------------

const acotadaFr = (f, den, num) => f.den <= den && Math.abs(f.num) <= num;
const MODULOS = {
  1: {
    forma: 'pol',
    bruto: rng => IN.generar1(rng),
    correcta: it => IN.respuesta1(it),
    candidatos: it => IN.errores1(it).map(e => ({ id: e.id, valor: e.valor })).filter(e => e.valor.terminos().every(t => t.coef.den === 1 && Math.abs(t.coef.num) <= 999)),
  },
  2: {
    forma: 'x1',
    bruto: rng => EC.generar1(rng),
    correcta: it => EC.solucionDe(it).simplificar(),
    candidatos: it => EC.errores(it).map(e => ({ id: e.id, valor: e.valor.soluciones[0].simplificar() })).filter(e => acotadaFr(e.valor, 20, 999)),
  },
  3: {
    forma: 'x1',
    bruto: rng => EC.generar2(rng),
    correcta: it => EC.solucionDe(it).simplificar(),
    candidatos: it => EC.errores(it).map(e => ({ id: e.id, valor: e.valor.soluciones[0].simplificar() })).filter(e => acotadaFr(e.valor, 20, 999)),
  },
  4: {
    forma: 'xs',
    bruto: rng => SG.generar4(rng),
    correcta: it => SG.solucionesDe(it).map(s => s.simplificar()),
    candidatos: it => SG.errores(it)
      .filter(e => !e.valor.irracional && Array.isArray(e.valor.soluciones) && e.valor.soluciones.length >= 1)
      .map(e => ({ id: e.id, valor: e.valor.soluciones.map(s => s.simplificar()) }))
      .filter(e => e.valor.every(s => acotadaFr(s, 12, 99))),
  },
};

// --- Armar el ítem ----------------------------------------------------------------------------------------------------------

function barajaOpciones(rng, it, valor, cands) {
  const malos = [];
  for (const c of rng.barajar(cands)) {
    if (c.id == null || malos.some(m => m.error === c.id) || claveValor(it.forma, c.valor) === claveValor(it.forma, valor)) continue;
    if (malos.some(m => claveValor(it.forma, m.valor) === claveValor(it.forma, c.valor))) continue;
    malos.push({ valor: c.valor, error: c.id });
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor, error: null }, ...malos]);
  return { ...it, opciones, correcta: opciones.findIndex(o => o.error === null) };
}

function generador(n) {
  const m = MODULOS[n];
  return rng => {
    for (let i = 0; i < 1000; i++) {
      const it = m.bruto(rng);
      const res = barajaOpciones(rng, { ...it, n, forma: m.forma }, m.correcta(it), m.candidatos(it));
      if (res && !esReservado(n, it)) return res;
    }
    throw new Error(`ej. ${n}: no sale un ítem con tres errores distintos`);
  };
}

export const generar1 = generador(1);
export const generar2 = generador(2);
export const generar3 = generador(3);
export const generar4 = generador(4);
export const clave1 = CLAVES[1];
export const clave2 = CLAVES[2];
export const clave3 = CLAVES[3];
export const clave4 = CLAVES[4];
export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;

/** El ítem tal como lo entienden las funciones de la práctica de origen (sin las opciones). */
export const originalDe = it => { const { opciones, correcta, n, forma, ...resto } = it; return resto; };
