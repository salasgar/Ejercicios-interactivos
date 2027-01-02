// Práctica de 2.º «Más segundo grado» (`2e-segundo-grado-problemas`, ficha 59 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-segundo-grado-problemas.test.js`.
//
//   Ej. 1  ¿Cuántas soluciones? Ítem `{ ej: 1, eq }`: ax² + bx + c = 0; se elige 0, 1 o 2 por el discriminante.
//   Ej. 2  Prepara antes. Ítem `{ ej: 2, eq }`: paréntesis, identidades notables o denominadores; se teclean las soluciones.
//   Ej. 3  Problemas. Ítem `{ ej: 3, ctx, p }`: un contexto y sus números; se teclea la solución que vale.

import { huella } from '../_comun/proporcion.js';
import { Fraccion, aTexto as textoFraccion } from '../_comun/fracciones.js';
import {
  leerEcuacion, leerSoluciones, generarSegundoGrado, ERRORES_TIPICOS, mismoResultado, resultado, desdeCoeficientes,
  ecuacion, COTAS as COTAS_PIEZA, MENOS,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = (n, d = 1) => new Fraccion(n, d);

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  // ej. 1: se elige 0, 1 o 2
  'disc-mas-4ac': { nombre: P('Sumar 4ac en el discriminante', 'Adding 4ac in the discriminant') },
  'disc-sin-el-4': { nombre: P('Olvidar el 4 del discriminante (b² − ac)', 'Forgetting the 4 in the discriminant (b² − ac)') },
  'cuadrado-b-negativo': { nombre: P('Calcular b² con signo negativo cuando b es negativo', 'Working out b² as negative when b is negative') },
  'signos-de-a-y-c': { nombre: P('Ignorar los signos de a y de c', 'Ignoring the signs of a and c') },
  'cero-es-ninguna': { nombre: P('Pensar que discriminante 0 es «ninguna solución»', 'Thinking a discriminant of 0 means “no solution”') },
  'cero-es-dos': { nombre: P('Pensar que discriminante 0 da dos soluciones distintas', 'Thinking a discriminant of 0 gives two different solutions') },
  // ej. 2: a partir de la ecuación mal preparada
  'cuadrado-sin-doble-producto': { nombre: P('Desarrollar (x ± k)² como x² + k²', 'Expanding (x ± k)² as x² + k²') },
  'producto-sin-cruzados': { nombre: P('Multiplicar dos binomios sin los productos cruzados', 'Multiplying two brackets without the cross terms') },
  'suma-por-diferencia-mas': { nombre: P('Desarrollar (x + k)(x − k) como x² + k²', 'Expanding (x + k)(x − k) as x² + k²') },
  // ej. 3
  'solucion-negativa': { nombre: P('Dar la solución negativa, que el contexto descarta', 'Giving the negative solution, which the context rules out') },
  'da-el-largo': { nombre: P('Dar el largo en lugar del ancho', 'Giving the length instead of the width') },
  'da-el-mayor': { nombre: P('Dar el número mayor en lugar del menor', 'Giving the larger number instead of the smaller one') },
  'da-el-lado-nuevo': { nombre: P('Dar el lado ya aumentado en lugar del original', 'Giving the new side instead of the original one') },
  'da-el-otro-factor': { nombre: P('Dar el otro factor, x − k, en lugar del número', 'Giving the other factor, x − k, instead of the number') },
  'da-el-ancho-total': { nombre: P('Dar el ancho total con el paseo en lugar del ancho del paseo', 'Giving the total width with the path instead of the width of the path') },
};
/** Errores (de la pieza o propios) que pueden salir en cada ejercicio, en el orden en que se ofrecen como candidatos. */
export const USADOS = {
  1: ['disc-mas-4ac', 'disc-sin-el-4', 'cuadrado-b-negativo', 'signos-de-a-y-c', 'cero-es-ninguna', 'cero-es-dos'],
  2: ['cuadrado-sin-doble-producto', 'producto-sin-cruzados', 'suma-por-diferencia-mas', 'parentesis-solo-primero', 'menos-parentesis-solo-primero', 'mcm-solo-al-primero', 'sin-multiplicar-enteros', 'menos-delante-de-fraccion'],
  3: ['solucion-negativa', 'da-el-largo', 'da-el-mayor', 'da-el-lado-nuevo', 'da-el-ancho-total', 'da-el-otro-factor'],
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Cotas ----------------------------------------------------------------------------------

/** Ej. 1 y 2: las de la pieza común (|a| ≤ 6, |b| ≤ 40, |c| ≤ 100, |solución| ≤ 12). */
export const COTAS = { ...COTAS_PIEZA.segundoGrado, denominadorSolucion: 4 };

// --- Ej. 1: cuántas soluciones ----------------------------------------------------------------

const cuantas = d => (d < 0 ? 0 : d === 0 ? 1 : 2);
export const CANTIDADES = [0, 1, 2];
export const ecuacion1 = it => leerEcuacion(it.eq).valor;
export const coeficientes1 = it => { const { a, b, c } = ecuacion1(it).coeficientes(); return [a.num, b.num, c.num]; };
export const discriminanteDe = it => { const [a, b, c] = coeficientes1(it); return b * b - 4 * a * c; };
/** Cuántas soluciones reales tiene (0, 1 o 2), por el discriminante. */
export const cuantasDe = it => cuantas(discriminanteDe(it));

const textoEc1 = (a, b, c) => ecuacion(desdeCoeficientes([a, b, c], 'x').aTexto(), 0).aTexto('es');

/** Ej. 1: un tercio con cada cantidad; ninguna y dos con b o c a veces 0; una, con a = k², c = a·m², b = ±2am. */
function fabricar1(rng) {
  const tipo = rng.elegir([0, 1, 2]);
  const signo = () => (rng.azar() < 0.5 ? -1 : 1);
  if (tipo === 1) {
    const a = rng.entero(1, 4), m = rng.entero(1, 3), k = signo();
    return { ej: 1, eq: textoEc1(k * a, k * signo() * 2 * a * m, k * a * m * m) };
  }
  for (;;) {
    const a = signo() * rng.entero(1, 6);
    const b = rng.azar() < 0.2 ? 0 : rng.entero(-12, 12);
    const c = rng.azar() < 0.15 ? 0 : rng.entero(-20, 20);
    if (cuantas(b * b - 4 * a * c) === tipo && (b !== 0 || c !== 0)) return { ej: 1, eq: textoEc1(a, b, c) };
  }
}

/** Ej. 1: las cantidades equivocadas con el error que las explica: [{ id, n }], todas distintas de la buena y entre sí. */
export function errores1(it) {
  const [a, b, c] = coeficientes1(it);
  const buena = cuantas(b * b - 4 * a * c);
  const candidatos = {
    'disc-mas-4ac': () => cuantas(b * b + 4 * a * c),
    'disc-sin-el-4': () => cuantas(b * b - a * c),
    'cuadrado-b-negativo': () => (b < 0 ? cuantas(-b * b - 4 * a * c) : null),
    'signos-de-a-y-c': () => cuantas(b * b - 4 * Math.abs(a * c)),
    'cero-es-ninguna': () => (buena === 1 ? 0 : null),
    'cero-es-dos': () => (buena === 1 ? 2 : null),
  };
  const salida = [];
  for (const id of USADOS[1]) {
    const n = candidatos[id]();
    if (n === null || n === buena || salida.some(s => s.n === n)) continue;
    salida.push({ id, n });
  }
  return salida;
}

/** Ej. 1. `n`: la cantidad elegida. null si acierta. */
export function error1(it, n) {
  if (n === cuantasDe(it)) return null;
  return errores1(it).find(e => e.n === n)?.id ?? 'otro-error';
}

// --- Ej. 2: prepara antes ------------------------------------------------------------------------

export const ecuacion2 = it => leerEcuacion(it.eq).valor;
export const resultadoDe = it => ecuacion2(it).resolver();
/** Las soluciones, de menor a mayor, como Fraccion. */
export const solucionesDe = it => resultadoDe(it).soluciones ?? [];
export const textoSoluciones = it => solucionesDe(it).map(textoFraccion).join(', ');
/** Los coeficientes a, b y c de la ecuación pasada al primer miembro, como Fraccion (no siempre enteros: puede haber denominadores). */
export const coeficientesDe = it => { const { a, b, c } = ecuacion2(it).coeficientes(); return [a, b, c]; };

/** Desarrollos equivocados, escritos sobre el texto de la ecuación: [id, eq => texto de la ecuación mal preparada | null]. */
const DESARROLLOS_MAL = [
  ['cuadrado-sin-doble-producto', eq => { const m = /^\(x [+−] (\d+)\)² = (.+)$/.exec(eq); return m ? `x² + ${m[1] * m[1]} = ${m[2]}` : null; }],
  ['suma-por-diferencia-mas', eq => { const m = /^\(x \+ (\d+)\)\(x − \1\)(.*) = (.+)$/.exec(eq); return m ? `x² + ${m[1] * m[1]}${m[2]} = ${m[3]}` : null; }],
  ['producto-sin-cruzados', eq => {
    const m = /^\(x ([+−]) (\d+)\)\(x ([+−]) (\d+)\) = (.+)$/.exec(eq);
    if (!m) return null;
    const v = (m[1] === '+' ? 1 : -1) * m[2] * (m[3] === '+' ? 1 : -1) * m[4];
    return `x² ${v < 0 ? MENOS : '+'} ${Math.abs(v)} = ${m[5]}`;
  }],
];

const utilizable = r => r && !r.irracional && r.soluciones && (r.tipo === 'una' || r.tipo === 'dos');

/** Ej. 2: los errores con nombre: [{ id, valor: Resultado }], todos distintos de la buena y entre sí. */
export function errores2(it) {
  const q = ecuacion2(it);
  const buena = q.resolver();
  const propios = Object.fromEntries(DESARROLLOS_MAL.map(([id, f]) => [id, () => {
    const t = f(it.eq);
    if (!t) return null;
    const l = leerEcuacion(t);
    return l.ok ? l.valor.resolver() : null;
  }]));
  const salida = [];
  for (const id of USADOS[2]) {
    let valor = null;
    try { valor = propios[id] ? propios[id]() : ERRORES_TIPICOS[id].fn(q); } catch { valor = null; }
    if (!utilizable(valor) || mismoResultado(valor, buena) || salida.some(s => mismoResultado(s.valor, valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

/** Ej. 2. `valores`: lista de Fracciones tecleadas. null si acierta. */
export function error2(it, valores) {
  const dada = resultado(valores);
  if (mismoResultado(dada, resultadoDe(it))) return null;
  return errores2(it).find(e => mismoResultado(e.valor, dada))?.id ?? 'otro-error';
}

function fabricar2(rng) {
  // La pieza da a veces «(x − 3)² = 0 + 9» (uno de cada cien): se descarta, un sumando 0 no se escribe (tarea 78).
  for (let i = 0; i < 50; i++) {
    const g = generarSegundoGrado(rng, { forma: 'preparar', soluciones: 'enteras', tipo: 'dos' });
    const eq = g.ecuacion.aTexto('es');
    if (!SUMANDO_CERO.test(eq)) return { ej: 2, eq };
  }
  throw new Error('No sale una ecuación sin «0 +»');
}
export const SUMANDO_CERO = /(^|= )0 [+−]|[+−] 0( |$)/;

// --- Ej. 3: problemas --------------------------------------------------------------------------------
//
// Cada contexto declara las cotas de sus números (regla de realismo del 16-10) y cómo se plantea: la ecuación en x que
// se le muestra al alumno en la explicación, lo que se pide, la razón de descartar la otra solución y los errores
// propios del contexto.

/** Lo creíble en cada contexto. `sol`: rango de la solución que vale; `k`: el otro número del enunciado. */
export const CONTEXTOS = {
  huerto: { sol: [3, 30], k: [1, 15], unidad: 'm' },
  consecutivos: { sol: [2, 30], k: null, unidad: '' },
  cuadrado: { sol: [3, 25], k: [1, 8], unidad: 'cm' },
  piscina: { sol: [1, 3], k: null, unidad: 'm', lados: { a: [6, 15], b: [3, 8] } },
  'cuadrado-menos': { sol: [4, 20], k: [2, 8], unidad: '' },
};
export const IDS_CONTEXTOS = Object.keys(CONTEXTOS);

/** Ítem de un contexto con solución `s` (la que vale) y sus números `p`. */
function fabricar3(rng) {
  const ctx = rng.elegir(IDS_CONTEXTOS);
  const C = CONTEXTOS[ctx];
  const s = rng.entero(C.sol[0], C.sol[1]);
  if (ctx === 'huerto') return { ej: 3, ctx, p: { s, k: rng.entero(C.k[0], C.k[1]) } };
  if (ctx === 'consecutivos') return { ej: 3, ctx, p: { s } };
  if (ctx === 'cuadrado') return { ej: 3, ctx, p: { s, k: rng.entero(C.k[0], C.k[1]) } };
  if (ctx === 'piscina') return { ej: 3, ctx, p: { s, a: rng.entero(C.lados.a[0], C.lados.a[1]), b: rng.entero(C.lados.b[0], C.lados.b[1]) } };
  const k = rng.entero(C.k[0], C.k[1]);
  return { ej: 3, ctx, p: { s: Math.max(s, k + 1), k } };
}

/** Los números que salen en el enunciado: [datos…]. */
export function datosDe(it) {
  const { s, k, a, b } = it.p;
  switch (it.ctx) {
    case 'huerto': return { d: k, area: s * (s + k) };
    case 'consecutivos': return { area: s * (s + 1) };
    case 'cuadrado': return { d: k, area: (s + k) * (s + k) };
    case 'piscina': return { a, b, area: (a + 2 * s) * (b + 2 * s) };
    default: return { d: k, area: s * (s - k) };
  }
}

/** La ecuación planteada, en x, tal como se muestra en la explicación. */
export function planteamiento(it) {
  const { d, area, a, b } = datosDe(it);
  switch (it.ctx) {
    case 'huerto': return `x(x + ${d}) = ${area}`;
    case 'consecutivos': return `x(x + 1) = ${area}`;
    case 'cuadrado': return `(x + ${d})² = ${area}`;
    case 'piscina': return `(${a} + 2x)(${b} + 2x) = ${area}`;
    default: return `x² ${MENOS} ${d}x = ${area}`;
  }
}
export const ecuacion3 = it => leerEcuacion(planteamiento(it)).valor;
/** Las dos soluciones de la ecuación (menor primero); la que vale es la positiva. */
export const solucionesEcuacion3 = it => ecuacion3(it).resolver().soluciones;
/** La solución que vale en el contexto: la positiva (Fraccion). */
export const solucionDe = it => solucionesEcuacion3(it).find(v => v.num > 0);
export const descartadaDe = it => solucionesEcuacion3(it).find(v => v.num <= 0);
export const textoSolucion = it => `${textoFraccion(solucionDe(it))} ${CONTEXTOS[it.ctx].unidad}`.trim();

/** Ej. 3: las respuestas equivocadas con nombre: [{ id, valor: Fraccion }], distintas de la buena y entre sí. */
export function errores3(it) {
  const buena = solucionDe(it);
  const { s, k, b } = it.p;
  const candidatos = {
    'solucion-negativa': () => descartadaDe(it),
    'da-el-largo': () => (it.ctx === 'huerto' ? F(s + k) : null),
    'da-el-mayor': () => (it.ctx === 'consecutivos' ? F(s + 1) : null),
    'da-el-lado-nuevo': () => (it.ctx === 'cuadrado' ? F(s + k) : null),
    'da-el-ancho-total': () => (it.ctx === 'piscina' ? F(b + 2 * s) : null),
    'da-el-otro-factor': () => (it.ctx === 'cuadrado-menos' ? F(s - k) : null),
  };
  const salida = [];
  for (const id of USADOS[3]) {
    const valor = candidatos[id]();
    if (!valor || valor.equals(buena) || salida.some(e => e.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

/** Ej. 3. `v`: la Fraccion tecleada. null si acierta. */
export function error3(it, v) {
  if (v.equals(solucionDe(it))) return null;
  return errores3(it).find(e => e.valor.equals(v))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.eq}`;
export const clave2 = it => `2|${it.eq}`;
export const clave3 = it => `3|${it.ctx}|${Object.values(it.p).join(',')}`;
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
const conErrores = (fabricar, errores, minimo) => rng => {
  for (let i = 0; i < 800; i++) {
    const it = fabricar(rng);
    if (errores(it).length >= minimo) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
};

export const generar1 = sinReservados(1, conErrores(fabricar1, errores1, 1));
export const generar2 = sinReservados(2, conErrores(fabricar2, errores2, 1));
export const generar3 = sinReservados(3, conErrores(fabricar3, errores3, 2));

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
