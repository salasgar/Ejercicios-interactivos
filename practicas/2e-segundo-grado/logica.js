// Práctica de 2.º «Ecuaciones de segundo grado» (`2e-segundo-grado`, ficha 29 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-segundo-grado.test.js`. Un ítem es `{ ej, eq, … }`: `eq` es la ecuación
// escrita tal cual se muestra (se vuelve a leer con `ecuacionDe`).
//
//   Ej. 1  a, b y c de una ecuación con términos en los dos miembros: se teclean tres números.
//   Ej. 2  ax² + c = 0: se teclean las dos soluciones (o se pulsa «no tiene solución»).
//   Ej. 3  ax² + bx = 0: se teclean las dos soluciones (una es 0).
//   Ej. 4  con la fórmula: se teclean las dos soluciones (discriminante cuadrado perfecto).

import { huella } from '../_comun/proporcion.js';
import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import {
  leerEcuacion, leerSoluciones, generarSegundoGrado, ERRORES_TIPICOS, mismoResultado, COTAS as COTAS_PIEZA,
  resultado, NINGUNA, raizRacional,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  // ej. 1: se teclea (a, b, c)
  'pasar-sin-cambiar-signo': { nombre: P('Pasar términos al otro miembro sin cambiarles el signo', 'Moving terms to the other side without changing their sign') },
  'solo-primer-miembro': { nombre: P('Leer los coeficientes solo del primer miembro', 'Reading the coefficients from the left side only') },
  'signo-perdido': { nombre: P('Olvidar los signos de los coeficientes', 'Forgetting the signs of the coefficients') },
  'falta-es-uno': { nombre: P('Escribir 1 donde falta un término (debe ser 0)', 'Writing 1 where a term is missing (it should be 0)') },
  'sin-numero-es-cero': { nombre: P('Escribir 0 cuando no se ve el número delante de la x', 'Writing 0 when there is no number in front of x') },
  // ej. 2, 3
  'dice-ninguna': { nombre: P('Dice que no tiene solución cuando tiene dos', 'Says there is no solution when there are two') },
  'ninguna-da-raices': { nombre: P('Da dos soluciones cuando no tiene ninguna', 'Gives two solutions when there are none') },
  'solo-cero': { nombre: P('Quedarse solo con x = 0 al sacar factor común', 'Keeping only x = 0 after factorising') },
};
const PROPIOS_NUMERICOS = ['pasar-sin-cambiar-signo', 'solo-primer-miembro', 'signo-perdido', 'falta-es-uno', 'sin-numero-es-cero'];
/** Errores (de la pieza o propios) que pueden salir en cada ejercicio, en el orden en que se ofrecen como candidatos. */
export const USADOS = {
  1: PROPIOS_NUMERICOS,
  2: ['raiz-solo-positiva', 'raiz-sin-dividir-entre-a', 'dice-ninguna', 'ninguna-da-raices'],
  3: ['perder-la-solucion-cero', 'factor-comun-signo', 'solo-cero'],
  4: ['formula-sin-menos-b', 'formula-entre-a', 'formula-entre-2', 'discriminante-mas-4ac'],
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Cotas ----------------------------------------------------------------------------------

/** Cotas de la pieza común: |a| ≤ 6, |b| ≤ 40, |c| ≤ 100, |solución| ≤ 12 (denominador de 2 o 3). */
export const COTAS = { ...COTAS_PIEZA.segundoGrado, denominadorSolucion: 3 };

// --- La ecuación y su solución -----------------------------------------------------------------

export const ecuacionDe = it => leerEcuacion(it.eq).valor;
export const resultadoDe = it => ecuacionDe(it).resolver();
/** Las soluciones, de menor a mayor, como Fraccion (lista vacía si no hay). */
export const solucionesDe = it => resultadoDe(it).soluciones ?? [];
/** «−3, 2» */
export const textoSoluciones = it => solucionesDe(it).map(textoFraccion).join(', ');
export const tipoDe = it => resultadoDe(it).tipo;
/** Los coeficientes a, b y c de la ecuación pasada al primer miembro: [a, b, c] como Fraccion. */
export const coeficientesDe = it => { const { a, b, c } = ecuacionDe(it).formasValidas()[0]; return [a, b, c]; };
export const textoCoeficientes = it => { const [a, b, c] = coeficientesDe(it).map(textoFraccion); return `a = ${a}, b = ${b}, c = ${c}`; };

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.eq}`;
export const clave2 = it => `2|${it.eq}`;
export const clave3 = it => `3|${it.eq}`;
export const clave4 = it => `4|${it.eq}`;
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

// --- Errores de un ítem ------------------------------------------------------------------------

const igualTerna = (t, u) => t.every((v, i) => v.equals(u[i]));
const coefsDe = p => [p.coeficiente({ x: 2 }), p.coeficiente({ x: 1 }), p.terminoIndependiente()];

/** Ej. 1: las ternas equivocadas [a, b, c] (Fracciones), todas distintas de las dos formas válidas y entre sí. */
function errores1(it) {
  const q = ecuacionDe(it);
  const validas = q.formasValidas().map(f => [f.a, f.b, f.c]);
  const buena = validas[0];
  const un = n => buena.map(v => v.equals(n));
  const candidatos = {
    'pasar-sin-cambiar-signo': () => coefsDe(q.izqP.sumar(q.derP)),
    'solo-primer-miembro': () => coefsDe(q.izqP),
    'signo-perdido': () => buena.map(v => (v.num < 0 ? v.opuesta() : v)),
    'falta-es-uno': () => (un(0).some(Boolean) ? buena.map(v => (v.num === 0 ? v.sumar(1) : v)) : null),
    'sin-numero-es-cero': () => (buena.some(v => v.equals(1) || v.equals(-1)) ? buena.map(v => (v.equals(1) || v.equals(-1) ? v.multiplicar(0) : v)) : null),
  };
  const salida = [];
  for (const id of USADOS[1]) {
    const t = candidatos[id]();
    if (!t || validas.some(v => igualTerna(v, t)) || salida.some(s => igualTerna(s.terna, t))) continue;
    salida.push({ id, terna: t });
  }
  return salida;
}

/** Ej. 2, 3 y 4: los errores con nombre: [{ id, valor: Resultado }], todos distintos de la buena y entre sí. */
function errores234(it) {
  const q = ecuacionDe(it);
  const buena = q.resolver();
  const [a, , c] = coeficientesDe(it);
  const propios = {
    'dice-ninguna': () => (buena.tipo === 'dos' ? NINGUNA : null),
    'ninguna-da-raices': () => {
      if (buena.tipo !== 'ninguna') return null;
      const r = raizRacional(c.dividir(a));
      return r && r.num !== 0 ? resultado([r, r.opuesta()]) : null;
    },
    'solo-cero': () => resultado([0]),
  };
  const salida = [];
  for (const id of USADOS[it.ej]) {
    let valor = null;
    if (propios[id]) valor = propios[id]();
    else { try { valor = ERRORES_TIPICOS[id].fn(q); } catch { valor = null; } }
    if (!valor || mismoResultado(valor, buena) || salida.some(s => mismoResultado(s.valor, valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
export const errores = it => (it.ej === 1 ? errores1(it) : errores234(it));

// --- Generadores -------------------------------------------------------------------------------

function desdePieza(rng, opciones, ej, extra = {}) {
  const g = generarSegundoGrado(rng, opciones);
  return { ej, eq: g.ecuacion.aTexto('es'), ...extra };
}
const conErrores = (fabricar, minimo) => rng => {
  for (let i = 0; i < 800; i++) {
    const it = fabricar(rng);
    if (errores(it).length >= minimo) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
};
const fraccionONo = (rng, prob) => (rng.azar() < prob ? 'fracciones' : 'enteras');

/** Ej. 1: siempre con términos en los dos miembros; el 40 % carece de término en x o independiente. */
export const generar1 = sinReservados(1, conErrores(rng => {
  const r = rng.azar();
  const forma = r < 0.6 ? 'completa' : r < 0.8 ? 'sin-b' : 'sin-c';
  return desdePieza(rng, { forma, soluciones: 'enteras', tipo: 'dos', desordenada: true }, 1);
}, 2));

/** Ej. 2: el 25 % no tiene solución (con |c/a| cuadrado perfecto: es lo que tienta a dar dos raíces). */
export const generar2 = sinReservados(2, rng => {
  const tipo = rng.azar() < 0.25 ? 'ninguna' : 'dos';
  for (let i = 0; i < 800; i++) {
    const it = { ...desdePieza(rng, { forma: 'sin-b', soluciones: fraccionONo(rng, 0.3), tipo, desordenada: rng.azar() < 0.4 }, 2), tipo };
    const ids = errores(it).map(e => e.id);
    if (tipo === 'ninguna' ? ids.includes('ninguna-da-raices') : ids.length >= 1) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
});

export const generar3 = sinReservados(3, conErrores(rng => (
  desdePieza(rng, { forma: 'sin-c', soluciones: fraccionONo(rng, 0.3), tipo: 'dos', desordenada: rng.azar() < 0.35 }, 3)
), 2));

export const generar4 = sinReservados(4, conErrores(rng => (
  desdePieza(rng, { forma: 'completa', soluciones: fraccionONo(rng, 0.3), tipo: 'dos', desordenada: rng.azar() < 0.2 }, 4)
), 2));

// --- Lo que teclea el alumno ---------------------------------------------------------------------

const MSG = {
  'no-numero': P('Escribe un solo número (por ejemplo −3 o 5/2).', 'Type a single number (for example −3 or 5/2).'),
};
/** Lee una casilla: { ok, valor: Fraccion } o { ok: false, mensaje: { es, en } }. */
export function leerNumeroCaja(texto) {
  const r = leerSoluciones(String(texto ?? ''));
  if (!r.ok) return r;
  if (r.valor.tipo !== 'una') return { ok: false, motivo: 'no-numero', mensaje: MSG['no-numero'] };
  return { ok: true, valor: r.valor.soluciones[0] };
}

/** Ej. 1. `terna`: [a, b, c] como Fraccion. null si acierta (vale también pasarlo todo al segundo miembro). */
export function error1(it, terna) {
  const q = ecuacionDe(it);
  if (q.formasValidas().some(f => igualTerna([f.a, f.b, f.c], terna))) return null;
  const e = errores1(it).find(x => igualTerna(x.terna, terna));
  return e ? e.id : 'otro-error';
}

/** Ej. 2, 3 y 4. `valores`: lista de Fracciones tecleadas (vacía = «no tiene solución»). */
export function errorSoluciones(it, valores) {
  const dada = valores.length ? resultado(valores) : NINGUNA;
  if (mismoResultado(dada, resultadoDe(it))) return null;
  const e = errores234(it).find(x => mismoResultado(x.valor, dada));
  return e ? e.id : 'otro-error';
}
export const error2 = errorSoluciones;
export const error3 = errorSoluciones;
export const error4 = errorSoluciones;
