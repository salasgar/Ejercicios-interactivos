// Práctica de 2.º «Exponente cero y negativo» (`2e-exponente-negativo`, ficha 51 del reparto P2E): lógica pura (sin DOM
// ni red), probada por fuerza bruta en `tests/practicas-2e-exponente-negativo.test.js`. Los generadores devuelven DATOS.
//
// Cotas de realismo (no hay contexto: son cotas de tamaño, para que las cuentas se hagan de cabeza):
//   ej. 1  a de 2 a 99 (solo, entre paréntesis con menos hasta 30); factor b de 2 a 12; suma de dos o tres potencias
//          con bases de 2 a 20 distintas; resta b − a⁰ con b de 3 a 15.
//   ej. 2  base de 2 a 10, exponente de 1 a 4, aⁿ ≤ 1000 (el denominador se escribe a mano).
//   ej. 3  base de 2 a 9; el exponente del resultado, de 1 a 12.
//
// En el ejercicio 3 el enunciado fija la base («escribe como 1/2ᵏ»): la respuesta es un solo exponente y es única
// aunque 2⁶, 4³ y 8² valgan lo mismo.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const MAX_EXPONENTE_RESULTADO = 12;
export const MAX_DENOMINADOR = 1000;

// --- Lo común ---------------------------------------------------------------------

/** Quita los errores que dan la respuesta correcta y los repetidos (por valor): { id, valor } o { id, num, den }. */
function sinRepetidos(candidatos, valorDe, valorBueno) {
  const vistos = new Set([valorBueno]);
  const salida = [];
  for (const c of candidatos) {
    const v = valorDe(c);
    if (v === null || vistos.has(v)) continue;
    vistos.add(v);
    salida.push(c);
  }
  return salida;
}

// --- Casos reservados -------------------------------------------------------------

export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [null, clave1, clave2, clave3][ejercicio](item);
}

function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ejercicio 1: a⁰ = 1 ------------------------------------------------------------

/** 'pos': a⁰ · 'neg': (−a)⁰ · 'prod': b · a⁰ · 'suma': a⁰ + c⁰ (+ d⁰) · 'resta': b − a⁰. */
export const TIPOS_EJ1 = ['pos', 'neg', 'prod', 'suma', 'resta'];

/** Ítem: { tipo, a, b?, c? }: `b` es el factor o el minuendo; en 'suma', a y b (y c si hay tres). */
export const generarEj1 = sinReservados(1, rng => {
  const tipo = rng.elegir(TIPOS_EJ1);
  switch (tipo) {
    case 'pos': return { tipo, a: rng.entero(2, 99) };
    case 'neg': return { tipo, a: rng.entero(2, 30) };
    case 'prod': return { tipo, a: rng.entero(2, 20), b: rng.entero(2, 12) };
    case 'resta': return { tipo, a: rng.entero(2, 20), b: rng.entero(3, 15) };
    default: {
      const bases = [];
      while (bases.length < (rng.azar() < 0.5 ? 2 : 3)) {
        const x = rng.entero(2, 20);
        if (!bases.includes(x)) bases.push(x);
      }
      return { tipo, a: bases[0], b: bases[1], c: bases[2] ?? null };
    }
  }
});
export const clave1 = it => `${it.tipo}|${it.a}|${it.b ?? ''}|${it.c ?? ''}`;

export function valorEj1(it) {
  switch (it.tipo) {
    case 'pos': case 'neg': return 1;
    case 'prod': return it.b;
    case 'resta': return it.b - 1;
    default: return it.c === null ? 2 : 3;
  }
}

/** Lo que valdría la expresión si a⁰ fuera 0 (el error más común) o la base misma. */
export function erroresEj1(it) {
  const v = valorEj1(it);
  let c;
  switch (it.tipo) {
    case 'pos': c = [{ id: 'cero-es-cero', valor: 0 }, { id: 'exponente-cero-da-la-base', valor: it.a }]; break;
    case 'neg': c = [{ id: 'cero-es-cero', valor: 0 }, { id: 'exponente-cero-da-la-base', valor: -it.a }]; break;
    case 'prod': c = [{ id: 'cero-es-cero', valor: 0 }, { id: 'exponente-cero-da-la-base', valor: it.a * it.b }]; break;
    case 'resta': c = [{ id: 'cero-es-cero', valor: it.b }, { id: 'exponente-cero-da-la-base', valor: it.b - it.a }]; break;
    default: c = [{ id: 'cero-es-cero', valor: 0 }, { id: 'exponente-cero-da-la-base', valor: it.a + it.b + (it.c ?? 0) }];
  }
  return sinRepetidos(c, x => x.valor, v);
}
export const errorEj1 = (it, valor) => erroresEj1(it).find(e => e.valor === valor)?.id ?? 'otro-error-potencia';

// --- Ejercicio 2: a⁻ⁿ = 1/aⁿ --------------------------------------------------------

/** 'pos': a⁻ⁿ · 'neg': (−a)⁻ⁿ · 'menos': −a⁻ⁿ. */
export const TIPOS_EJ2 = ['pos', 'neg', 'menos'];

const CASOS_EJ2 = [];
for (let a = 2; a <= 10; a++) for (let n = 1; n <= 4; n++) if (a ** n <= MAX_DENOMINADOR) CASOS_EJ2.push({ a, n });

/** Ítem: { tipo, a, n }. */
export const generarEj2 = sinReservados(2, rng => ({ tipo: rng.elegir(TIPOS_EJ2), ...rng.elegir(CASOS_EJ2) }));
export const clave2 = it => `${it.tipo}|${it.a}|${it.n}`;

/** La respuesta buena como fracción { num, den } con den > 0. */
export function respuestaEj2(it) {
  const den = it.a ** it.n;
  const negativo = it.tipo === 'menos' || (it.tipo === 'neg' && it.n % 2 === 1);
  return { num: negativo ? -1 : 1, den };
}

/** ¿Valen lo mismo num/den y la respuesta buena? Por valor: 2/16 también vale. */
export const mismaFraccion = (num, den, buena) => Number.isInteger(num) && Number.isInteger(den) && den > 0 && num * buena.den === buena.num * den;

export const esAciertoEj2 = (it, num, den) => mismaFraccion(num, den, respuestaEj2(it));

const clavedeFraccion = (num, den) => {
  const g = (x, y) => (y === 0 ? Math.abs(x) : g(y, x % y));
  const d = g(num, den);
  return `${num / d}/${den / d}`;
};

export function erroresEj2(it) {
  const b = respuestaEj2(it);
  const P = it.a ** it.n;
  const signoBuena = b.num;
  const c = [
    { id: 'exponente-negativo-da-negativo', num: -P, den: 1 },
    { id: 'multiplica-base-por-exponente', num: -it.a * it.n, den: 1 },
    { id: 'invierte-sin-elevar', num: signoBuena, den: it.a },
    { id: 'no-invierte', num: P * signoBuena, den: 1 },
    { id: 'signo-contrario', num: -signoBuena, den: P },
  ];
  return sinRepetidos(c, x => clavedeFraccion(x.num, x.den), clavedeFraccion(b.num, b.den));
}

export function errorEj2(it, num, den) {
  if (den <= 0 || !Number.isInteger(num) || !Number.isInteger(den)) return 'otro-error-potencia';
  const k = clavedeFraccion(num, den);
  return erroresEj2(it).find(e => clavedeFraccion(e.num, e.den) === k)?.id ?? 'otro-error-potencia';
}

// --- Ejercicio 3: propiedades con exponentes negativos --------------------------------

/**
 * 'mm': a⁻ᵐ · a⁻ⁿ · 'mp': a⁻ᵐ · aⁿ (m > n) · 'dm': a⁻ᵐ : aⁿ · 'dn': aᵐ : aⁿ (n > m) ·
 * 'pn': (a⁻ᵐ)ⁿ · 'pp': (aᵐ)⁻ⁿ. El resultado siempre es 1/aᵏ con k ≥ 1.
 */
export const TIPOS_EJ3 = ['mm', 'mp', 'dm', 'dn', 'pn', 'pp'];

/** Ítem: { tipo, a, m, n }. */
export const generarEj3 = sinReservados(3, rng => {
  const tipo = rng.elegir(TIPOS_EJ3);
  const a = rng.entero(2, 9);
  switch (tipo) {
    case 'mm': case 'dm': return { tipo, a, m: rng.entero(1, 5), n: rng.entero(1, 5) };
    case 'mp': { const m = rng.entero(2, 7); return { tipo, a, m, n: rng.entero(1, m - 1) }; }
    case 'dn': { const m = rng.entero(1, 4); return { tipo, a, m, n: rng.entero(m + 1, m + 6) }; }
    default: return { tipo, a, m: rng.entero(1, 3), n: rng.entero(2, 4) };
  }
});
export const clave3 = it => `${it.tipo}|${it.a}|${it.m}|${it.n}`;

/** El exponente positivo k de 1/aᵏ. */
export function exponenteEj3(it) {
  switch (it.tipo) {
    case 'mm': case 'dm': return it.m + it.n;
    case 'mp': return it.m - it.n;
    case 'dn': return it.n - it.m;
    default: return it.m * it.n;
  }
}

/** Errores con nombre: { id, valor } con el exponente que escribiría el alumno. */
export function erroresEj3(it) {
  const k = exponenteEj3(it);
  let c;
  switch (it.tipo) {
    case 'mm': c = [{ id: 'resta-exponentes', valor: Math.abs(it.m - it.n) }, { id: 'multiplica-exponentes', valor: it.m * it.n }]; break;
    case 'mp': c = [{ id: 'suma-exponentes', valor: it.m + it.n }, { id: 'multiplica-exponentes', valor: it.m * it.n }]; break;
    case 'dm': c = [{ id: 'resta-exponentes', valor: Math.abs(it.m - it.n) }, { id: 'divide-exponentes', valor: it.m % it.n === 0 ? it.m / it.n : null }]; break;
    case 'dn': c = [{ id: 'suma-exponentes', valor: it.m + it.n }, { id: 'multiplica-exponentes', valor: it.m * it.n }]; break;
    default: c = [{ id: 'suma-exponentes', valor: it.m + it.n }, { id: 'olvida-un-exponente', valor: it.m }, { id: 'olvida-un-exponente', valor: it.n }];
  }
  c.push({ id: 'deja-el-exponente-negativo', valor: -k });
  return sinRepetidos(c.filter(x => x.valor !== 0), x => x.valor, k);
}
export const esAciertoEj3 = (it, k) => k === exponenteEj3(it);
export const errorEj3 = (it, k) => erroresEj3(it).find(e => e.valor === k)?.id ?? 'otro-error-potencia';
