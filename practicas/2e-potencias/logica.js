// Práctica de 2.º «Potencias y sus propiedades» (`2e-potencias`, ficha 14 del reparto P2E): lógica pura (sin DOM
// ni red), probada por fuerza bruta en `tests/practicas-2e-potencias.test.js`. Los generadores devuelven DATOS.
//
// Cotas de realismo (no hay contexto: son cotas de tamaño, para que las cuentas se hagan de cabeza):
//   ej. 1  a de 2 a 9, exponente de 2 a 5 (5 solo hasta a = 6), |valor| ≤ 9999 (cuatro cifras como mucho).
//   ej. 2  base de 2 a 9; producto con m, n de 2 a 7 y m + n ≤ 12; cociente con m de 4 a 12 y m − n ≥ 2.
//   ej. 3  base de 2 a 9, exponentes de 2 a 4; en producto y cociente, la base del resultado ≤ 60.
//   ej. 4  bases 2, 3, 5 y sus potencias (4, 8, 16, 9, 27, 25), exponentes de 2 a 6, exponente del resultado de 2 a 20.
//
// En los ejercicios 2-4 la respuesta son dos casillas (base y exponente) y el enunciado fija una de las dos
// («con la misma base», «de base 2», «de exponente 3»): así la respuesta es única aunque 2⁶, 4³ y 8² valgan lo mismo.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const MAX_RESULTADO = 9999;
export const MAX_EXPONENTE_RESULTADO = 20;

// --- Lo común ---------------------------------------------------------------------

/** ¿Valen lo mismo b1^e1 y b2^e2? Con BigInt: exacto, sin desbordar. */
export function mismoValor(b1, e1, b2, e2) {
  if (![b1, e1, b2, e2].every(x => Number.isInteger(x) && x >= 0 && x <= 999)) return false;
  return BigInt(b1) ** BigInt(e1) === BigInt(b2) ** BigInt(e2);
}

/** Quita de la lista de errores los que darían la respuesta correcta y los repetidos: { id, base, exp }. */
function depurar(candidatos, baseBuena, expBuena) {
  const vistos = new Set([`${baseBuena}^${expBuena}`]);
  const salida = [];
  for (const c of candidatos) {
    if (!Number.isInteger(c.exp) || c.exp < 1 || !Number.isInteger(c.base) || c.base < 1) continue;
    if (mismoValor(c.base, c.exp, baseBuena, expBuena)) continue;
    const k = `${c.base}^${c.exp}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    salida.push(c);
  }
  return salida;
}

/** Id del error de quien escribió base^exp en un ejercicio de casillas (o un id genérico). */
function errorCasillas(candidatos, baseBuena, expBuena, base, exp) {
  const f = candidatos.find(c => c.base === base && c.exp === exp);
  if (f) return f.id;
  if (mismoValor(base, exp, baseBuena, expBuena)) return 'otra-forma-equivalente';
  return 'otro-error-potencia';
}

// --- Casos reservados -------------------------------------------------------------

/** Huella del ítem (FNV-1a de su clave): así el examen nunca va en claro. */
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [1, clave1, clave2, clave3, clave4][ejercicio](item);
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

// --- Ejercicio 1: (−a)ⁿ y −aⁿ -----------------------------------------------------

/** tipo 'con': (−a)ⁿ · 'sin': −aⁿ · 'doble': −(−a)ⁿ. */
export const TIPOS_EJ1 = ['con', 'sin', 'doble'];

const PARES_EJ1 = [];
for (let a = 2; a <= 9; a++) for (let n = 2; n <= 5; n++) if (n < 5 || a <= 6) PARES_EJ1.push({ a, n });
const CASOS_EJ1 = TIPOS_EJ1.flatMap(tipo => PARES_EJ1.map(p => ({ tipo, ...p })));

/** Ítem: { tipo, a, n }. */
export const generarEj1 = sinReservados(1, rng => ({ ...rng.elegir(CASOS_EJ1) }));
export const clave1 = it => `${it.tipo}|${it.a}|${it.n}`;

export function valorEj1(it) {
  const p = it.a ** it.n;
  const conMenos = it.n % 2 === 0 ? p : -p; // (−a)ⁿ
  if (it.tipo === 'con') return conMenos;
  if (it.tipo === 'sin') return -p;
  return -conMenos;
}

/** Los errores con nombre: { id, valor }, ninguno igual a la respuesta buena ni repetidos. */
export function erroresEj1(it) {
  const v = valorEj1(it);
  const p = it.a ** it.n;
  const conMenos = it.n % 2 === 0 ? p : -p;
  const c = [{ id: 'signo-contrario', valor: -v }];
  if (it.tipo === 'sin') c.push({ id: 'menos-en-la-base', valor: conMenos });
  if (it.tipo === 'con') c.push({ id: 'menos-fuera-de-la-base', valor: -p });
  if (it.tipo === 'doble') c.push({ id: 'olvida-el-menos-de-fuera', valor: conMenos }, { id: 'pierde-los-signos', valor: -p });
  c.push({ id: 'base-por-exponente', valor: -it.a * it.n }, { id: 'base-por-exponente', valor: it.a * it.n });
  const vistos = new Set([v]);
  return c.filter(x => { if (vistos.has(x.valor)) return false; vistos.add(x.valor); return true; });
}

export const errorEj1 = (it, valor) => erroresEj1(it).find(e => e.valor === valor)?.id ?? 'otro-error-potencia';

// --- Ejercicio 2: producto y cociente de la misma base ------------------------------

/** Ítem: { op: 'mul' | 'div', a, m, n }: aᵐ · aⁿ o aᵐ : aⁿ. */
export const generarEj2 = sinReservados(2, rng => {
  const a = rng.entero(2, 9);
  if (rng.azar() < 0.5) {
    for (;;) {
      const m = rng.entero(2, 7);
      const n = rng.entero(2, 7);
      if (m + n <= 12) return { op: 'mul', a, m, n };
    }
  }
  const m = rng.entero(4, 12);
  return { op: 'div', a, m, n: rng.entero(2, m - 2) };
});
export const clave2 = it => `${it.op}|${it.a}|${it.m}|${it.n}`;
export const exponenteEj2 = it => (it.op === 'mul' ? it.m + it.n : it.m - it.n);

export function erroresEj2(it) {
  const E = exponenteEj2(it);
  const c = it.op === 'mul'
    ? [
      { id: 'multiplica-exponentes', base: it.a, exp: it.m * it.n },
      { id: 'multiplica-bases', base: it.a * it.a, exp: it.m + it.n },
    ]
    : [
      { id: 'suma-exponentes', base: it.a, exp: it.m + it.n },
      { id: 'divide-exponentes', base: it.a, exp: it.m % it.n === 0 ? it.m / it.n : NaN },
      { id: 'divide-bases', base: 1, exp: it.m - it.n },
    ];
  return depurar(c, it.a, E);
}
export const esAciertoEj2 = (it, base, exp) => base === it.a && exp === exponenteEj2(it);
export const errorEj2 = (it, base, exp) => errorCasillas(erroresEj2(it), it.a, exponenteEj2(it), base, exp);

// --- Ejercicio 3: potencia de potencia y mismo exponente ----------------------------

/** 'pp': (aᵐ)ⁿ · 'prod': aⁿ · bⁿ · 'coc': aⁿ : bⁿ (a múltiplo de b). */
export const TIPOS_EJ3 = ['pp', 'prod', 'coc'];

/** Ítem: { tipo, a, m, n } ('pp') o { tipo, a, b, n } ('prod' y 'coc'). */
export const generarEj3 = sinReservados(3, rng => {
  const tipo = rng.elegir(TIPOS_EJ3);
  if (tipo === 'pp') return { tipo, a: rng.entero(2, 9), m: rng.entero(2, 4), n: rng.entero(2, 4) };
  const n = rng.entero(2, 4);
  if (tipo === 'prod') {
    for (;;) {
      const a = rng.entero(2, 9);
      const b = rng.entero(2, 9);
      if (a !== b && a * b <= 60) return { tipo, a, b, n };
    }
  }
  for (;;) {
    const b = rng.entero(2, 9);
    const q = rng.entero(2, 9);
    if (b * q <= 60) return { tipo, a: b * q, b, n };
  }
});
export const clave3 = it => `${it.tipo}|${it.a}|${it.b ?? it.m}|${it.n}`;

/** La respuesta buena { base, exp } y cuál de las dos casillas fija el enunciado ('base' o 'exp'). */
export function respuestaEj3(it) {
  if (it.tipo === 'pp') return { base: it.a, exp: it.m * it.n, fija: 'base' };
  if (it.tipo === 'prod') return { base: it.a * it.b, exp: it.n, fija: 'exp' };
  return { base: it.a / it.b, exp: it.n, fija: 'exp' };
}

export function erroresEj3(it) {
  const r = respuestaEj3(it);
  let c;
  if (it.tipo === 'pp') {
    c = [
      { id: 'suma-exponentes', base: it.a, exp: it.m + it.n },
      { id: 'olvida-un-exponente', base: it.a, exp: it.m },
      { id: 'olvida-un-exponente', base: it.a, exp: it.n },
    ];
  } else if (it.tipo === 'prod') {
    c = [
      { id: 'suma-las-bases', base: it.a + it.b, exp: it.n },
      { id: 'suma-exponentes', base: r.base, exp: 2 * it.n },
      { id: 'multiplica-exponentes', base: r.base, exp: it.n * it.n },
    ];
  } else {
    c = [
      { id: 'resta-las-bases', base: it.a - it.b, exp: it.n },
      { id: 'divide-exponentes', base: r.base, exp: 1 },
    ];
  }
  return depurar(c, r.base, r.exp);
}

/** ¿Acierta? La casilla que fija el enunciado tiene que valer lo que dice, y la potencia, lo mismo que la buena. */
export function esAciertoEj3(it, base, exp) {
  const r = respuestaEj3(it);
  return base === r.base && exp === r.exp;
}
export const errorEj3 = (it, base, exp) => {
  const r = respuestaEj3(it);
  return errorCasillas(erroresEj3(it), r.base, r.exp, base, exp);
};

// --- Ejercicio 4: a una sola potencia -------------------------------------------------

/** Potencias que salen como base: c → lista de exponentes x con cˣ como base (c¹ también). */
export const BASES_EJ4 = { 2: [1, 2, 3, 4], 3: [1, 2, 3], 5: [1, 2] };

/** 'mc': (aᵐ · aⁿ) : aᵏ · 'ppm': (aᵐ)ⁿ · aᵏ · 'ppd': (aᵐ)ⁿ : aᵏ · 'bpm': pᵐ · qⁿ · 'bpd': pᵐ : qⁿ (p = cˣ, q = cʸ). */
export const TIPOS_EJ4 = ['mc', 'ppm', 'ppd', 'bpm', 'bpd'];

/** Ítem: { tipo, c, … }. Siempre el exponente del resultado entre 2 y 20. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_EJ4);
    let it;
    if (tipo === 'mc') {
      it = { tipo, c: rng.entero(2, 9), m: rng.entero(2, 7), n: rng.entero(2, 7), k: rng.entero(2, 8) };
    } else if (tipo === 'ppm' || tipo === 'ppd') {
      it = { tipo, c: rng.entero(2, 9), m: rng.entero(2, 4), n: rng.entero(2, 4), k: rng.entero(2, 6) };
    } else {
      const c = rng.elegir([2, 2, 3, 3, 5]);
      const xs = BASES_EJ4[c];
      const x = rng.elegir(xs);
      const y = rng.elegir(xs.filter(v => v !== x));
      if (x === 1 && y === 1) continue;
      it = { tipo, c, x, y, m: rng.entero(2, 5), n: rng.entero(2, 5) };
    }
    const E = exponenteEj4(it);
    if (E >= 2 && E <= MAX_EXPONENTE_RESULTADO && (it.tipo !== 'mc' || it.m + it.n <= 12)) return it;
  }
});
export const clave4 = it => [it.tipo, it.c, it.x ?? '', it.y ?? '', it.m, it.n, it.k ?? ''].join('|');

export function exponenteEj4(it) {
  switch (it.tipo) {
    case 'mc': return it.m + it.n - it.k;
    case 'ppm': return it.m * it.n + it.k;
    case 'ppd': return it.m * it.n - it.k;
    case 'bpm': return it.x * it.m + it.y * it.n;
    default: return it.x * it.m - it.y * it.n;
  }
}

export function erroresEj4(it) {
  const E = exponenteEj4(it);
  let c;
  if (it.tipo === 'mc') {
    c = [
      { id: 'suma-en-el-cociente', base: it.c, exp: it.m + it.n + it.k },
      { id: 'multiplica-exponentes', base: it.c, exp: it.m * it.n - it.k },
    ];
  } else if (it.tipo === 'ppm') {
    c = [
      { id: 'suma-exponentes', base: it.c, exp: it.m + it.n + it.k },
      { id: 'multiplica-todo', base: it.c, exp: it.m * it.n * it.k },
    ];
  } else if (it.tipo === 'ppd') {
    c = [
      { id: 'suma-exponentes', base: it.c, exp: it.m + it.n - it.k },
      { id: 'suma-en-el-cociente', base: it.c, exp: it.m * it.n + it.k },
    ];
  } else {
    const op = it.tipo === 'bpm' ? 1 : -1;
    c = [
      { id: 'no-iguala-las-bases', base: it.c, exp: it.m + op * it.n },
      { id: 'olvida-el-exponente-de-la-base', base: it.c, exp: it.x * it.m + op * it.n },
      { id: 'olvida-el-exponente-de-la-base', base: it.c, exp: it.m + op * it.y * it.n },
    ];
  }
  return depurar(c, it.c, E);
}
export const esAciertoEj4 = (it, base, exp) => base === it.c && exp === exponenteEj4(it);
export const errorEj4 = (it, base, exp) => errorCasillas(erroresEj4(it), it.c, exponenteEj4(it), base, exp);
