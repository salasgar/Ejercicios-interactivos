// Práctica de 2.º «Ecuaciones de primer grado» (`2e-ecuaciones`, ficha 27 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-ecuaciones.test.js`. Un ítem es `{ ej, eq, plantilla, … }`: `eq` es la
// ecuación escrita tal cual se muestra (se vuelve a leer con `ecuacionDe`).
//
//   Ej. 1  con paréntesis (también con un menos delante): se teclea la solución.
//   Ej. 2  con denominadores (también sobre un binomio): se teclea la solución.
//   Ej. 3  ¿una solución, ninguna o infinitas? tres botones.
//   Ej. 4  paréntesis y denominadores a la vez, o con una identidad notable que se anula: se teclea la solución.

import { huella } from '../_comun/proporcion.js';
import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import {
  leerEcuacion, leerSoluciones, generarPrimerGrado, ERRORES_TIPICOS, mismoResultado, COTAS as COTAS_PIEZA,
  polinomio, monomio,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'una-dice-ninguna': { nombre: P('Dice que no tiene solución cuando tiene una', 'Says there is no solution when there is one') },
  'una-dice-infinitas': { nombre: P('Dice que tiene infinitas soluciones cuando tiene una', 'Says there are infinitely many solutions when there is one') },
  'ninguna-dice-una': { nombre: P('Dice que tiene una solución cuando no tiene ninguna', 'Says there is one solution when there is none') },
  'ninguna-dice-infinitas': { nombre: P('Confunde «sin solución» con «infinitas soluciones»', 'Mixes up “no solution” with “infinitely many solutions”') },
  'infinitas-dice-una': { nombre: P('Dice que tiene una solución cuando tiene infinitas', 'Says there is one solution when there are infinitely many') },
  'infinitas-dice-ninguna': { nombre: P('Confunde «infinitas soluciones» con «sin solución»', 'Mixes up “infinitely many solutions” with “no solution”') },
};
/** Errores típicos de la pieza que se usan, en el orden en que se ofrecen como candidatos. */
export const USADOS = [
  'transponer-numero-sin-signo', 'transponer-letra-sin-signo', 'despejar-al-reves', 'despejar-restando', 'despejar-signo',
  'parentesis-solo-primero', 'menos-parentesis-solo-primero', 'mcm-solo-al-primero', 'sin-multiplicar-enteros',
  'menos-delante-de-fraccion', 'cuadrado-sin-doble-producto', 'doble-producto-sin-2', 'signo-doble-producto',
];
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Cotas ----------------------------------------------------------------------------------

/** Cotas del ejercicio: la solución entera llega a 9, la fracción tiene denominador de 2 a 5 (pieza común), las constantes a 60. */
export const COTAS = { constante: COTAS_PIEZA.primerGrado.constante, solucionEntera: 9, denominadorSolucion: 5, numeroSolucion: 45 };

// --- La ecuación y su solución -----------------------------------------------------------------

export const ecuacionDe = it => leerEcuacion(it.eq).valor;
/** El Resultado de la ecuación del ítem. */
export const resultadoDe = it => ecuacionDe(it).resolver();
/** La solución única, como Fraccion (null si no hay una sola). */
export const solucionDe = it => { const r = resultadoDe(it); return r.tipo === 'una' ? r.soluciones[0] : null; };
/** «−14/3», «2». */
export const textoSolucion = it => textoFraccion(solucionDe(it));
export const tipoDe = it => resultadoDe(it).tipo;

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

/** El desarrollo equivocado de (x ± a)², solo en los ítems de identidad notable. */
const signado = n => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;
const DESARROLLOS_MALOS = {
  'cuadrado-sin-doble-producto': a => `x² + ${a * a}`,
  'doble-producto-sin-2': a => `x² ${signado(a)}x + ${a * a}`,
  'signo-doble-producto': a => `x² ${signado(-2 * a)}x + ${a * a}`,
};
function errorCuadrado(it, id) {
  if (it.plantilla !== 'notable') return null;
  const { a, m, q, lado } = it;
  const izq = DESARROLLOS_MALOS[id](a);
  const der = `x² ${m === 0 ? '' : `${signado(m)}x `}${signado(q)}`.replace(/ +/g, ' ');
  const r = leerEcuacion(lado === 'izq' ? `${izq} = ${der}` : `${der} = ${izq}`);
  return r.ok ? r.valor.resolver() : null;
}

/** Los errores con nombre de un ítem de respuesta numérica: [{ id, valor: Resultado }], todos distintos de la buena y entre sí. */
export function errores(it) {
  const q = ecuacionDe(it);
  const buena = q.resolver();
  const salida = [];
  for (const id of USADOS) {
    let valor = null;
    if (DESARROLLOS_MALOS[id]) valor = errorCuadrado(it, id);
    else { try { valor = ERRORES_TIPICOS[id].fn(q); } catch { valor = null; } }
    if (!valor || valor.tipo !== 'una') continue;
    if (mismoResultado(valor, buena) || salida.some(s => mismoResultado(s.valor, valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

// --- Generadores -------------------------------------------------------------------------------

function desdePieza(rng, opciones, ej, plantilla) {
  const g = generarPrimerGrado(rng, opciones);
  return { ej, eq: g.ecuacion.aTexto('es'), plantilla: plantilla ?? g.plantilla };
}
const conErrores = (fabricar, minimo = 2) => rng => {
  for (let i = 0; i < 500; i++) {
    const it = fabricar(rng);
    if (errores(it).length >= minimo) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
};
const fraccionONo = (rng, probFraccion) => (rng.azar() < probFraccion ? 'fraccion' : 'entera');

export const generar1 = sinReservados(1, conErrores(rng => desdePieza(rng, { forma: 'parentesis', solucion: fraccionONo(rng, 0.2) }, 1)));
export const generar2 = sinReservados(2, conErrores(rng => desdePieza(rng, { forma: 'denominadores', solucion: fraccionONo(rng, 0.3) }, 2)));

/** (x ± a)² = x² + m·x + q con 2·(±a) ≠ m: la x² se va y queda una ecuación de primer grado con una solución entera. */
function notable(rng) {
  for (let i = 0; i < 2000; i++) {
    const a = rng.entero(1, 6) * rng.elegir([1, -1]);
    const m = rng.entero(-9, 9);
    const s = rng.entero(1, COTAS.solucionEntera) * rng.elegir([1, -1]);
    if (2 * a === m) continue;
    const q = a * a + (2 * a - m) * s;
    if (Math.abs(q) > COTAS.constante || q === 0) continue;
    const lado = rng.elegir(['izq', 'der']);
    const par = `(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})²`;
    const otro = `x² ${m === 0 ? '' : `${m < 0 ? '−' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}x `}${q < 0 ? '−' : '+'} ${Math.abs(q)}`.replace(/ +/g, ' ');
    const r = leerEcuacion(lado === 'izq' ? `${par} = ${otro}` : `${otro} = ${par}`);
    if (!r.ok) continue;
    return { ej: 4, eq: r.valor.aTexto('es'), plantilla: 'notable', a, m, q, lado };
  }
  throw new Error('No sale una ecuación con identidad notable');
}
export const generar4 = sinReservados(4, conErrores(rng => (rng.azar() < 0.3
  ? notable(rng)
  : desdePieza(rng, { forma: 'mixta', solucion: fraccionONo(rng, 0.3) }, 4))));

/** Ej. 3: se reparte por igual entre una, ninguna e infinitas. */
export const generar3 = sinReservados(3, rng => {
  const tipo = rng.elegir(['una', 'ninguna', 'infinitas']);
  const forma = rng.elegir(['simple', 'parentesis', 'denominadores', 'mixta']);
  const it = desdePieza(rng, { forma, solucion: 'entera', tipo }, 3);
  return { ...it, tipo };
});

// --- Lo que teclea el alumno ---------------------------------------------------------------------

const MSG = {
  'no-una': P('Escribe un solo número: el valor de x (por ejemplo −3 o 5/2).', 'Type a single number: the value of x (for example −3 or 5/2).'),
};
/** Lee lo tecleado: { ok, valor: Fraccion } o { ok: false, mensaje: { es, en } }. */
export function leerSolucion(texto) {
  const r = leerSoluciones(String(texto ?? ''));
  if (!r.ok) return r;
  if (r.valor.tipo !== 'una') return { ok: false, motivo: 'no-una', mensaje: MSG['no-una'] };
  return { ok: true, valor: r.valor.soluciones[0] };
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `valor`: Fraccion. */
export function errorNumerico(it, valor) {
  const buena = solucionDe(it);
  if (valor.equals(buena)) return null;
  const e = errores(it).find(x => x.valor.soluciones[0].equals(valor));
  return e ? e.id : 'otro-error';
}
export const error1 = errorNumerico;
export const error2 = errorNumerico;
export const error4 = errorNumerico;

// --- Ejercicio 3: qué clase de ecuación es --------------------------------------------------------

export const OPCIONES3 = ['una', 'ninguna', 'infinitas'];
export const correcta3 = it => tipoDe(it);
/** null si acierta; si no, el id del error con nombre. `elegida`: 'una' | 'ninguna' | 'infinitas'. */
export function error3(it, elegida) {
  const buena = correcta3(it);
  return elegida === buena ? null : `${buena}-dice-${elegida}`;
}

// --- Los pasos de la solución (para el «No lo sé» y el feedback) ---------------------------------------

const mcm = (a, b) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return (a / x) * b; };
/** El mínimo común múltiplo de los denominadores escritos en la ecuación (1 si no hay). */
export function mcmDenominadores(it) {
  return [...it.eq.matchAll(/\/(\d+)/g)].reduce((m, d) => mcm(m, Number(d[1])), 1);
}
export const tieneParentesis = it => /\(/.test(it.eq);
/** Hay un menos delante de un paréntesis o de una fracción con binomio. */
export const menosDelanteDeParentesis = it => /[−-]\s*\d*\s*\(/.test(it.eq);

/**
 * Los pasos de la resolución, como datos: { mcm, izq, der (polinomios ya sin paréntesis ni denominadores), a, c, tipo, solucion }.
 * `a·x + c = 0` es la ecuación reducida, con a y c Fracciones.
 */
export function pasosDe(it) {
  const q = ecuacionDe(it);
  const m = mcmDenominadores(it);
  const izq = q.izqP.porNumero(m), der = q.derP.porNumero(m);
  const red = izq.restar(der);
  const a = red.coeficiente({ x: 1 }), c = red.terminoIndependiente();
  return { mcm: m, izq, der, a, c, tipo: q.resolver().tipo, solucion: q.resolver().tipo === 'una' ? q.resolver().soluciones[0] : null };
}

/** `a·x` como texto («x», «−x», «7x»). */
export const textoAx = a => monomio(a, { x: 1 }).aTexto();
/** La Fraccion como texto de un número («−3», «5/2»). */
export const textoNumero = f => textoFraccion(f);
export const constanteTexto = f => polinomio(f).aTexto();
