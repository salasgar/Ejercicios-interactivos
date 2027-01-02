// Práctica de 2.º «Notación científica» (`2e-notacion-cientifica`, ficha 52 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-notacion-cientifica.test.js`. Los generadores devuelven DATOS.
//
// Un número en notación científica es { d, e }: `d` son sus cifras significativas como texto (sin ceros a la derecha,
// 1 a 4 cifras) y `e` el exponente. Vale d[0],d[1…] · 10^e; la mantisa siempre está entre 1 y 10.
//
// Cotas (no hay contexto: son cifras para que las cuentas se hagan de cabeza y los números se lean a 375 px):
//   ej. 1  exponente de 4 a 12 (escribir en notación científica) o de 3 a 9 (escribir en decimal); 1 a 3 cifras.
//   ej. 2  exponente de −10 a −3 (notación científica) o de −8 a −3 (decimal); 1 a 3 cifras.
//   ej. 3  cuatro números distintos; exponentes de −12 a 12, nunca 0; 1 a 3 cifras.
//   ej. 4  mantisas de 1 o 2 cifras (2 a 9,9); exponentes de −7 a 9 sin el 0; resultado de hasta 4 cifras y |exponente| ≤ 15.
//   ej. 5  pantalla con mantisa de 2 o 3 cifras y exponente de −12 a −5 o de 10 a 15 (donde una calculadora pasa a E).

import { decimal, porPotenciaDe10, multiplicar, comparar, deTexto } from '../_comun/decimales.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Lo común ---------------------------------------------------------------------

/**
 * Lo que teclea el alumno a Decimal: admite espacios de millares y, en inglés, comas de millares. Con `millares`
 * (el campo del número con todas sus cifras), en español también el punto de millares: «600.000» es 600 000, como se
 * escribe en clase, y no 600 (tarea 75: se daba por mal). Solo si empieza por una cifra distinta de 0 y van grupos de
 * tres; «0.002» sigue siendo un decimal. En la mantisa no se aplica: «3.450» es 3,45.
 */
export function leerDec(texto, idioma, { millares = false } = {}) {
  let t = String(texto).trim().replace(/[\s  ]+/g, '');
  if (idioma === 'en' && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  if (millares && idioma === 'es' && /^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return deTexto(t);
}

export const numero = (d, e) => ({ d, e });
/** La mantisa, como Decimal exacto (3,45). */
export const mantisaDe = n => decimal(Number(n.d), n.d.length - 1);
/** El valor entero del número, como Decimal exacto. */
export const valorDe = n => porPotenciaDe10(mantisaDe(n), n.e);

function digitos(rng, largo) {
  let s = String(rng.entero(1, 9));
  for (let i = 1; i < largo; i++) s += String(i === largo - 1 ? rng.entero(1, 9) : rng.entero(0, 9));
  return s;
}

/** N·10^E con N > 0 entero (BigInt) → { d, e } en notación científica. */
function normalizar(N, E) {
  let s = N.toString();
  let ceros = 0;
  while (s.length > 1 && s.endsWith('0')) { s = s.slice(0, -1); ceros++; }
  return { d: s, e: E + ceros + s.length - 1 };
}

/** Quita los candidatos nulos, repetidos o iguales a la buena (por su clave). */
function sinRepetidos(candidatos, claveDe, claveBuena) {
  const vistos = new Set([claveBuena]);
  const salida = [];
  for (const c of candidatos) {
    const k = claveDe(c);
    if (k === null || vistos.has(k)) continue;
    vistos.add(k);
    salida.push(c);
  }
  return salida;
}

// --- Respuesta «mantisa · 10^exponente» (ejercicios 1, 2, 4 y 5) -----------------------

/** ¿Vale x·10^n lo mismo que la mantisa buena por 10^e? Por valor, moviendo la coma de x. */
function mismoValor(x, n, buena) {
  try {
    return porPotenciaDe10(x, n - buena.e).equals(mantisaDe(buena));
  } catch {
    return false;
  }
}

const enRango = x => comparar(x, decimal(1)) >= 0 && comparar(x, decimal(10)) < 0;

/** Acierta: la mantisa (entre 1 y 10) y el exponente son los buenos. Una mantisa fuera de rango no vale. */
export const esAciertoCientifica = (buena, x, n) => Number.isInteger(n) && igual(x, mantisaDe(buena)) && n === buena.e;

/** Candidatos { id, x: Decimal, n } → id del error, 'mantisa-sin-normalizar' si vale lo mismo sin mantisa entre 1 y 10, o 'otro-error-notacion'. */
export function errorCientifica(buena, candidatos, x, n) {
  if (esAciertoCientifica(buena, x, n)) return null;
  const c = candidatos.find(k => igual(k.x, x) && k.n === n);
  if (c) return c.id;
  if (!enRango(x) && mismoValor(x, n, buena)) return 'mantisa-sin-normalizar';
  return 'otro-error-notacion';
}

const entero = d => decimal(Number(d));
const claveCand = c => `${c.x.clave()}|${c.n}`;
const limpiar = (buena, candidatos) => sinRepetidos(candidatos, claveCand, `${mantisaDe(buena).clave()}|${buena.e}`);

// --- Respuesta «número en decimal» (ejercicios 1 y 2) ----------------------------------

/** Igualdad que no falla si un valor tecleado se sale de lo representable: entonces no es igual. */
const igual = (a, b) => {
  try {
    return a.equals(b);
  } catch {
    return false;
  }
};

export const esAciertoDecimal = (n, v) => igual(v, valorDe(n));

/** Candidatos { id, v: Decimal } → id del error o 'otro-error-decimal'. */
export function errorDecimal(n, candidatos, v) {
  if (esAciertoDecimal(n, v)) return null;
  return candidatos.find(c => igual(c.v, v))?.id ?? 'otro-error-decimal';
}
const limpiarDec = (n, candidatos) => sinRepetidos(candidatos, c => c.v.clave(), valorDe(n).clave());

// --- Casos reservados -------------------------------------------------------------

export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [null, clave1, clave2, clave3, clave4, clave5][ejercicio](item);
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

const cl = n => `${n.d}e${n.e}`;

// --- Ejercicio 1: números grandes ----------------------------------------------------

/** 'cient': 3 450 000 → 3,45 · 10⁶ · 'decimal': 3,45 · 10⁶ → 3 450 000. */
export const TIPOS_EJ1 = ['cient', 'decimal'];

export const generarEj1 = sinReservados(1, rng => {
  const tipo = rng.elegir(TIPOS_EJ1);
  const d = digitos(rng, rng.elegir([1, 2, 2, 3]));
  return { tipo, n: numero(d, tipo === 'cient' ? rng.entero(4, 12) : rng.entero(3, 9)) };
});
export const clave1 = it => `${it.tipo}|${cl(it.n)}`;

export function candidatosCientEj1(n) {
  const x = mantisaDe(n);
  const { e } = n;
  const largo = n.d.length;
  return limpiar(n, [
    { id: 'exponente-igual-a-las-cifras', x, n: e + 1 },
    { id: 'cuenta-los-ceros', x, n: e - (largo - 1) },
    { id: 'exponente-de-menos', x, n: e - 1 },
    { id: 'exponente-negativo', x, n: -e },
    { id: 'mantisa-sin-coma', x: entero(n.d), n: e },
  ]);
}
export const errorCientEj1 = (it, x, n) => errorCientifica(it.n, candidatosCientEj1(it.n), x, n);

export function candidatosDecimalEj1(n) {
  const v = valorDe(n);
  return limpiarDec(n, [
    { id: 'un-cero-de-mas', v: porPotenciaDe10(v, 1) },
    { id: 'un-cero-de-menos', v: porPotenciaDe10(v, -1) },
    { id: 'olvida-la-coma', v: porPotenciaDe10(entero(n.d), n.e) },
    { id: 'mantisa-por-exponente', v: multiplicar(mantisaDe(n), decimal(n.e)) },
  ]);
}
export const errorDecimalEj1 = (it, v) => errorDecimal(it.n, candidatosDecimalEj1(it.n), v);

// --- Ejercicio 2: números pequeños ---------------------------------------------------

export const TIPOS_EJ2 = ['cient', 'decimal'];

export const generarEj2 = sinReservados(2, rng => {
  const tipo = rng.elegir(TIPOS_EJ2);
  const d = digitos(rng, rng.elegir([1, 2, 2, 3]));
  return { tipo, n: numero(d, tipo === 'cient' ? rng.entero(-10, -3) : rng.entero(-8, -3)) };
});
export const clave2 = it => `${it.tipo}|${cl(it.n)}`;

export function candidatosCientEj2(n) {
  const x = mantisaDe(n);
  const { e } = n;
  return limpiar(n, [
    { id: 'exponente-positivo', x, n: -e },
    { id: 'cuenta-los-ceros', x, n: e + 1 },
    { id: 'cuenta-los-decimales', x, n: e - (n.d.length - 1) },
    { id: 'cuenta-el-cero-de-delante', x, n: e - 1 },
    { id: 'mantisa-sin-coma', x: entero(n.d), n: e },
  ]);
}
export const errorCientEj2 = (it, x, n) => errorCientifica(it.n, candidatosCientEj2(it.n), x, n);

export function candidatosDecimalEj2(n) {
  const v = valorDe(n);
  return limpiarDec(n, [
    { id: 'un-cero-de-mas', v: porPotenciaDe10(v, -1) },
    { id: 'un-cero-de-menos', v: porPotenciaDe10(v, 1) },
    { id: 'exponente-positivo', v: porPotenciaDe10(mantisaDe(n), -n.e) },
    { id: 'olvida-la-coma', v: porPotenciaDe10(entero(n.d), n.e) },
  ]);
}
export const errorDecimalEj2 = (it, v) => errorDecimal(it.n, candidatosDecimalEj2(it.n), v);

// --- Ejercicio 3: ordenar ------------------------------------------------------------

export const TIPOS_EJ3 = ['distintos-pos', 'distintos-neg', 'distintos-mixto', 'iguales', 'parejas'];

/** −1, 0 o 1 por valor: primero el exponente, después la mantisa (ambas entre 1 y 10). */
export const compararNumeros = (a, b) => (a.e !== b.e ? Math.sign(a.e - b.e) : comparar(mantisaDe(a), mantisaDe(b)));

const mantisasDistintas = (rng, exponentes) => {
  const usados = new Set();
  return exponentes.map(e => {
    for (;;) {
      const n = numero(digitos(rng, rng.elegir([1, 2, 2])), e);
      if (!usados.has(cl(n))) { usados.add(cl(n)); return n; }
    }
  });
};
const sinCero = (a, b) => { const l = []; for (let x = a; x <= b; x++) if (x !== 0) l.push(x); return l; };

/** Ítem: { tipo, creciente, cartas: [{d, e} × 4] } (en el orden en que se enseñan; ninguna del mismo valor). */
export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_EJ3);
    let exps;
    if (tipo === 'distintos-pos') exps = rng.barajar(sinCero(1, 12)).slice(0, 4);
    else if (tipo === 'distintos-neg') exps = rng.barajar(sinCero(-12, -1)).slice(0, 4);
    else if (tipo === 'distintos-mixto') {
      exps = rng.barajar(sinCero(-9, 9)).slice(0, 4);
      if (!(exps.some(x => x < 0) && exps.some(x => x > 0))) continue;
    } else if (tipo === 'iguales') { const e = rng.elegir(sinCero(-9, 12)); exps = [e, e, e, e]; } else {
      const [a, b] = rng.barajar(sinCero(-9, 12));
      exps = [a, a, b, b];
    }
    const cartas = rng.barajar(mantisasDistintas(rng, exps));
    const it = { tipo, creciente: rng.azar() < 0.5, cartas };
    const bueno = ordenBueno(it);
    if (bueno.every((k, i) => k === i)) continue;
    return it;
  }
});
export const clave3 = it => `${it.creciente ? 'c' : 'd'}|${it.cartas.map(cl).join(',')}`;

/** Los índices de las cartas en el orden pedido. */
export function ordenBueno(it) {
  const idx = [0, 1, 2, 3];
  idx.sort((i, j) => (it.creciente ? 1 : -1) * compararNumeros(it.cartas[i], it.cartas[j]));
  return idx;
}
export const esAciertoEj3 = (it, orden) => orden.length === 4 && orden.every((k, i) => k === ordenBueno(it)[i]);

/** Órdenes que sale de un error típico; solo los que difieren del bueno y no tienen empates en su criterio. */
export function erroresEj3(it) {
  const bueno = ordenBueno(it);
  const signo = it.creciente ? 1 : -1;
  const porClave = clave => {
    const idx = [0, 1, 2, 3];
    const ks = idx.map(clave);
    if (new Set(ks).size < 4) return null;
    return idx.sort((i, j) => signo * (ks[i] - ks[j]));
  };
  const c = [
    { id: 'orden-al-reves', orden: [...bueno].reverse() },
    { id: 'ordena-por-la-mantisa', orden: porClave(i => Number(`${it.cartas[i].d[0]}.${it.cartas[i].d.slice(1) || '0'}`)) },
    { id: 'ordena-por-el-exponente-sin-signo', orden: porClave(i => Math.abs(it.cartas[i].e)) },
  ].filter(x => x.orden !== null);
  return sinRepetidos(c, x => x.orden.join(','), bueno.join(','));
}
export const errorEj3 = (it, orden) => (esAciertoEj3(it, orden) ? null
  : erroresEj3(it).find(e => e.orden.join(',') === orden.join(','))?.id ?? 'otro-error-orden');

// --- Ejercicio 4: multiplicar y dividir ----------------------------------------------

export const TIPOS_EJ4 = ['mul', 'div'];

const DE_EJ4 = [];
for (let e = -7; e <= 9; e++) if (e !== 0) DE_EJ4.push(e);

/** El resultado exacto { d, e }, o null si el cociente no es exacto. */
export function resultadoEj4(it) {
  const { a, b } = it;
  const ea = a.e - (a.d.length - 1);
  const eb = b.e - (b.d.length - 1);
  if (it.op === 'mul') return normalizar(BigInt(a.d) * BigInt(b.d), ea + eb);
  for (let k = 0; k <= 8; k++) {
    const N = BigInt(a.d) * 10n ** BigInt(k);
    if (N % BigInt(b.d) === 0n) return normalizar(N / BigInt(b.d), ea - eb - k);
  }
  return null;
}

const mantisaEj4 = rng => (rng.azar() < 0.3 ? String(rng.entero(2, 9)) : digitos(rng, 2));

/** Ítem: { op, a: {d, e}, b: {d, e} }. El resultado es exacto, de hasta 4 cifras y con exponente distinto de 0. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const it = { op: rng.elegir(TIPOS_EJ4), a: numero(mantisaEj4(rng), rng.elegir(DE_EJ4)), b: numero(mantisaEj4(rng), rng.elegir(DE_EJ4)) };
    if (it.a.d === '1' || it.b.d === '1') continue;
    const r = resultadoEj4(it);
    if (r && r.d.length <= 4 && r.e !== 0 && Math.abs(r.e) <= 15) return it;
  }
});
export const clave4 = it => `${it.op}|${cl(it.a)}|${cl(it.b)}`;

/** El exponente que sale de operar los exponentes, antes de colocar la coma de la mantisa. */
export const exponenteCrudoEj4 = it => (it.op === 'mul' ? it.a.e + it.b.e : it.a.e - it.b.e);

export function candidatosEj4(it) {
  const r = resultadoEj4(it);
  const x = mantisaDe(r);
  const crudo = exponenteCrudoEj4(it);
  const c = it.op === 'mul'
    ? [
      { id: 'no-ajusta-el-exponente', x, n: crudo },
      { id: 'multiplica-los-exponentes', x, n: it.a.e * it.b.e },
      { id: 'resta-los-exponentes', x, n: it.a.e - it.b.e },
    ]
    : [
      { id: 'no-ajusta-el-exponente', x, n: crudo },
      { id: 'suma-los-exponentes', x, n: it.a.e + it.b.e },
      { id: 'divide-los-exponentes', x, n: it.b.e !== 0 && it.a.e % it.b.e === 0 ? it.a.e / it.b.e : null },
    ];
  return limpiar(r, c.filter(k => k.n !== null));
}
export const errorEj4 = (it, x, n) => errorCientifica(resultadoEj4(it), candidatosEj4(it), x, n);
export const esAciertoEj4 = (it, x, n) => esAciertoCientifica(resultadoEj4(it), x, n);

// --- Ejercicio 5: la pantalla de la calculadora -----------------------------------------

const DE_EJ5 = [];
for (let e = -12; e <= -5; e++) DE_EJ5.push(e);
for (let e = 10; e <= 15; e++) DE_EJ5.push(e);

/** Ítem: { n: {d, e} } con 2 o 3 cifras; la pantalla enseña «3.2E-05». */
export const generarEj5 = sinReservados(5, rng => ({ n: numero(digitos(rng, rng.elegir([2, 2, 3])), rng.elegir(DE_EJ5)) }));
export const clave5 = it => cl(it.n);

/** Lo que muestra la pantalla: mantisa con punto, «E», signo y dos cifras. */
export const pantallaEj5 = n => `${n.d[0]}.${n.d.slice(1)}E${n.e < 0 ? '-' : '+'}${String(Math.abs(n.e)).padStart(2, '0')}`;

export function candidatosEj5(n) {
  const x = mantisaDe(n);
  return limpiar(n, [
    { id: 'ignora-el-signo-del-exponente', x, n: -n.e },
    { id: 'mantisa-sin-coma', x: entero(n.d), n: n.e },
    { id: 'exponente-de-menos', x, n: n.e > 0 ? n.e - 1 : n.e + 1 },
  ]);
}
export const errorEj5 = (it, x, n) => errorCientifica(it.n, candidatosEj5(it.n), x, n);
export const esAciertoEj5 = (it, x, n) => esAciertoCientifica(it.n, x, n);
