// Práctica de 2.º «Operaciones con fracciones» (`2e-fracciones-signo`, ficha 16 del reparto P2E): lógica pura (sin DOM
// ni red), probada por fuerza bruta en `tests/practicas-2e-fracciones-signo.test.js`. Los generadores devuelven DATOS.
// Una fracción del ítem es { n, d } (d > 0, el signo en n). La respuesta que se pide siempre es la fracción irreducible.
//
// Cotas de tamaño (para que las cuentas se hagan a mano):
//   ej. 1  denominadores de 2 a 12 distintos entre sí, m.c.m. ≤ 60; o un entero de 1 a 6 y una fracción de denominador 2 a 9.
//   ej. 2  términos de 1 a 12, cada fracción irreducible y no entera, con algo que simplificar; el resultado, no entero.
//   ej. 3  factor común p/q de p 1 a 9 y q 2 a 9; sumandos con denominador 3 a 9; la suma de sumandos, entera (2 a 5) en «resultado».
//   ej. 4  fracciones irreducibles de numerador 1 a 9 y denominador 2 a 9 (la que falta puede ser negativa en «mult»).
//
// Ningún resultado pedido es un entero: la respuesta se escribe siempre en dos casillas.

import { huella } from '../_comun/proporcion.js';
import { mcd, mcm } from '../_comun/aritmetica.js';
import {
  fraccion, ERRORES_TIPICOS,
} from '../_comun/fracciones.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Lo común ---------------------------------------------------------------------

export const F = x => fraccion(x.n, x.d);
export const dato = f => ({ n: f.num, d: f.den });
const irred = f => f.simplificar();
const absMcd = (a, b) => mcd(Math.abs(a), Math.abs(b));

/** Acierto: vale lo mismo que la respuesta y se escribió irreducible. */
const acierta = (resp, v) => v.equals(resp) && v.esIrreducible();

/**
 * Los errores con nombre de un ítem: candidatos `{ id, valor }` sin los null (un error que no aplica),
 * sin los que valen lo mismo que la buena y sin dos que valgan lo mismo (se queda el primero).
 */
function depurar(candidatos, buena) {
  const vistos = new Set([buena.clave()]);
  const salida = [];
  for (const c of candidatos) {
    if (!c.valor) continue;
    const k = c.valor.clave();
    if (vistos.has(k)) continue;
    vistos.add(k);
    salida.push(c);
  }
  return salida;
}

const tipico = (id, ...args) => ({ id, valor: ERRORES_TIPICOS[id].fn(...args) });

/** `null` si acierta; `sin-simplificar` si vale lo mismo pero no es irreducible; el error con nombre o `otro-error`. */
function clasificar(resp, errores, v) {
  if (v.equals(resp)) return v.esIrreducible() ? null : 'sin-simplificar';
  return errores.find(e => v.equals(e.valor))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------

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

const txt = f => `${f.n}/${f.d}`;

/** Una fracción irreducible propia (o impropia si `max` > d) de denominador d0..d1 y numerador 1..max. */
function irreducibleAzar(rng, d0, d1, maxNum) {
  for (;;) {
    const d = rng.entero(d0, d1);
    const n = rng.entero(1, maxNum);
    if (d >= 2 && absMcd(n, d) === 1) return { n, d };
  }
}

// --- Ejercicio 1: sumar y restar -----------------------------------------------------

/** 'fracs': dos fracciones de distinto denominador · 'entero': un entero y una fracción (en cualquier orden). */
export const TIPOS_EJ1 = ['fracs', 'entero'];

/** Ítem: { tipo, a, b, op: '+' | '-' }, con a y b { n, d } (un entero es { n, d: 1 }). El resultado no es entero. */
export const generarEj1 = sinReservados(1, rng => {
  for (;;) {
    const op = rng.elegir(['+', '-']);
    let a;
    let b;
    const tipo = rng.azar() < 0.75 ? 'fracs' : 'entero';
    if (tipo === 'fracs') {
      a = irreducibleAzar(rng, 2, 12, 11);
      b = irreducibleAzar(rng, 2, 12, 11);
      if (a.d === b.d || mcm(a.d, b.d) > 60) continue;
      if (rng.azar() < 0.35) a = { n: -a.n, d: a.d };
      else if (rng.azar() < 0.15) b = { n: -b.n, d: b.d };
    } else {
      const entero = { n: rng.entero(1, 6) * (rng.azar() < 0.3 ? -1 : 1), d: 1 };
      let f = irreducibleAzar(rng, 2, 9, 8);
      if (rng.azar() < 0.2) f = { n: -f.n, d: f.d };
      [a, b] = rng.azar() < 0.5 ? [entero, f] : [f, entero];
    }
    const it = { tipo, a, b, op };
    if (resultadoEj1(it).esEntera()) continue;
    return it;
  }
});
export const clave1 = it => `${it.tipo}|${txt(it.a)}|${it.op}|${txt(it.b)}`;

/** El resultado sin simplificar. */
export const resultadoEj1 = it => (it.op === '+' ? F(it.a).sumar(F(it.b)) : F(it.a).restar(F(it.b)));
export const respuestaEj1 = it => irred(resultadoEj1(it));
export const mcmEj1 = it => mcm(it.a.d, it.b.d);

export function erroresEj1(it) {
  const a = F(it.a);
  const b = F(it.b);
  const r = respuestaEj1(it);
  const c = [
    it.op === '+' ? tipico('suma-arriba-y-abajo', a, b) : tipico('resta-arriba-y-abajo', a, b),
    tipico('signo-perdido', r),
    tipico('signo-del-primero', a, b, it.op),
    tipico('suma-solo-cambia-denominador', a, b, it.op),
  ];
  if (it.a.d === 1) c.push(tipico('natural-al-numerador', it.a.n, b, it.op));
  return depurar(c, r);
}
export const esAciertoEj1 = (it, v) => acierta(respuestaEj1(it), v);
export const errorEj1 = (it, v) => clasificar(respuestaEj1(it), erroresEj1(it), v);

// --- Ejercicio 2: multiplicar y dividir ----------------------------------------------

/** Ítem: { a, b, op: '*' | ':' }, fracciones irreducibles no enteras con algo que simplificar antes de operar. */
export const generarEj2 = sinReservados(2, rng => {
  for (;;) {
    const op = rng.azar() < 0.5 ? '*' : ':';
    const a = irreducibleAzar(rng, 2, 12, 12);
    const b = irreducibleAzar(rng, 2, 12, 12);
    const pares = op === '*' ? [[a.n, b.d], [b.n, a.d]] : [[a.n, b.n], [a.d, b.d]];
    if (!pares.some(([x, y]) => mcd(x, y) > 1)) continue;
    const s = rng.azar();
    if (s >= 0.35) {
      if (s < 0.8) { if (rng.azar() < 0.5) a.n = -a.n; else b.n = -b.n; } else { a.n = -a.n; b.n = -b.n; }
    }
    const it = { a, b, op };
    const r = respuestaEj2(it);
    if (r.esEntera() || Math.abs(r.num) > 144 || r.den > 144) continue;
    return it;
  }
});
export const clave2 = it => `${txt(it.a)}|${it.op}|${txt(it.b)}`;

export const resultadoEj2 = it => (it.op === '*' ? F(it.a).multiplicar(F(it.b)) : F(it.a).dividir(F(it.b)));
export const respuestaEj2 = it => irred(resultadoEj2(it));

export function erroresEj2(it) {
  const a = F(it.a);
  const b = F(it.b);
  const r = respuestaEj2(it);
  const c = it.op === '*'
    ? [tipico('multiplica-en-cruz', a, b), tipico('multiplica-sumando-denominadores', a, b), tipico('signo-perdido', r)]
    : [tipico('no-invierte', a, b), tipico('invierte-la-primera', a, b), tipico('invierte-las-dos', a, b), tipico('signo-perdido', r)];
  return depurar(c, r);
}
export const esAciertoEj2 = (it, v) => acierta(respuestaEj2(it), v);
export const errorEj2 = (it, v) => clasificar(respuestaEj2(it), erroresEj2(it), v);

/** Los pares de números (de arriba y de abajo) que se pueden simplificar antes de multiplicar, con su divisor común. */
export function simplificacionesEj2(it) {
  const a = F(it.a);
  const b = it.op === '*' ? F(it.b) : F(it.b).inversa();
  return [[a.num, b.den], [b.num, a.den]]
    .map(([x, y]) => ({ x: Math.abs(x), y, g: absMcd(x, y) }))
    .filter(p => p.g > 1);
}

// --- Ejercicio 3: calcula mejor -------------------------------------------------------

/**
 * 'suma': f·x + f·y = f·□ · 'resta': f·x − f·y = f·□ · 'resultado': f·x + f·y = □ (x + y es un entero).
 * Ítem: { tipo, f, x, y } con f, x, y { n, d }; x e y con el mismo denominador.
 */
export const TIPOS_EJ3 = ['suma', 'resta', 'resultado'];

export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_EJ3);
    const f = irreducibleAzar(rng, 2, 9, 9);
    const d = rng.entero(3, 9);
    let n1;
    let n2;
    if (tipo === 'resultado') {
      const m = rng.entero(2, 5);
      n1 = rng.entero(2, m * d - 2);
      n2 = m * d - n1;
      if (n1 % d === 0 || n2 % d === 0 || m % f.d === 0) continue;
    } else {
      n1 = rng.entero(1, d - 1);
      n2 = rng.entero(1, d - 1);
      if (tipo === 'resta' && n1 <= n2) continue;
      if (tipo === 'suma' && (n1 + n2) % d === 0) continue;
    }
    if (tipo === 'resultado' && (n1 > 3 * d || n2 > 3 * d)) continue;
    return { tipo, f, x: { n: n1, d }, y: { n: n2, d } };
  }
});
export const clave3 = it => `${it.tipo}|${txt(it.f)}|${txt(it.x)}|${txt(it.y)}`;

/** x + y (o x − y en 'resta'), sin simplificar. */
export const sumandosEj3 = it => (it.tipo === 'resta' ? F(it.x).restar(F(it.y)) : F(it.x).sumar(F(it.y)));
export const respuestaEj3 = it => (it.tipo === 'resultado' ? irred(F(it.f).multiplicar(sumandosEj3(it))) : irred(sumandosEj3(it)));

export function erroresEj3(it) {
  const f = F(it.f);
  const x = F(it.x);
  const y = F(it.y);
  const r = respuestaEj3(it);
  let c;
  if (it.tipo === 'resultado') {
    c = [
      { id: 'da-el-factor-comun', valor: f },
      { id: 'da-la-suma-sin-el-factor', valor: irred(sumandosEj3(it)) },
      { id: 'solo-un-producto', valor: f.multiplicar(x) },
    ];
  } else {
    c = [
      { id: 'multiplica-los-sumandos', valor: x.multiplicar(y) },
      { id: 'da-el-resultado-de-la-cuenta', valor: f.multiplicar(sumandosEj3(it)) },
      { id: 'copia-un-sumando', valor: x },
      it.tipo === 'suma' ? tipico('suma-arriba-y-abajo', x, y) : tipico('resta-arriba-y-abajo', x, y),
    ];
  }
  return depurar(c, r);
}
export const esAciertoEj3 = (it, v) => acierta(respuestaEj3(it), v);
export const errorEj3 = (it, v) => clasificar(respuestaEj3(it), erroresEj3(it), v);

// --- Ejercicio 4: el número que falta --------------------------------------------------

/**
 * 'mult': □ · a = b · 'div-dividendo': □ : a = b · 'div-divisor': a : □ = b · 'suma': □ + a = b · 'resta': □ − a = b.
 * Ítem: { tipo, a, x } (a y el que falta, { n, d }); b es lo que da la cuenta.
 */
export const TIPOS_EJ4 = ['mult', 'div-dividendo', 'div-divisor', 'suma', 'resta'];

export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_EJ4);
    const a = irreducibleAzar(rng, 2, 9, 9);
    const x = irreducibleAzar(rng, 2, 9, 9);
    if (tipo === 'mult' && rng.azar() < 0.25) { if (rng.azar() < 0.5) a.n = -a.n; else x.n = -x.n; }
    if (a.n === x.n && a.d === x.d) continue;
    const it = { tipo, a, x };
    const b = resultadoEj4(it).simplificar();
    if (b.esEntera() || Math.abs(b.num) > 99 || b.den > 99) continue;
    if (b.equals(F(x)) || b.equals(F(a))) continue;
    return it;
  }
});
export const clave4 = it => `${it.tipo}|${txt(it.a)}|${txt(it.x)}`;

/** Lo que da la cuenta con el número que falta puesto (b), sin simplificar. */
export function resultadoEj4(it) {
  const a = F(it.a);
  const x = F(it.x);
  switch (it.tipo) {
    case 'mult': return x.multiplicar(a);
    case 'div-dividendo': return x.dividir(a);
    case 'div-divisor': return a.dividir(x);
    case 'suma': return x.sumar(a);
    default: return x.restar(a);
  }
}
export const bEj4 = it => resultadoEj4(it).simplificar();
export const respuestaEj4 = it => irred(F(it.x));

export function erroresEj4(it) {
  const a = F(it.a);
  const b = bEj4(it);
  const r = respuestaEj4(it);
  let mismaOperacion;
  let alReves;
  switch (it.tipo) {
    case 'mult': mismaOperacion = b.multiplicar(a); alReves = a.dividir(b); break;
    case 'div-dividendo': mismaOperacion = b.dividir(a); alReves = a.dividir(b); break;
    case 'div-divisor': mismaOperacion = a.multiplicar(b); alReves = b.dividir(a); break;
    case 'suma': mismaOperacion = b.sumar(a); alReves = a.restar(b); break;
    default: mismaOperacion = b.restar(a); alReves = a.restar(b);
  }
  return depurar([{ id: 'misma-operacion', valor: mismaOperacion }, { id: 'orden-invertido', valor: alReves }], r);
}
export const esAciertoEj4 = (it, v) => acierta(respuestaEj4(it), v);
export const errorEj4 = (it, v) => clasificar(respuestaEj4(it), erroresEj4(it), v);
