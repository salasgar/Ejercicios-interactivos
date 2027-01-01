// Práctica de 2.º «Patrones y algoritmos» (`2e-algoritmos-y-patrones`, ficha 60 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-algoritmos-y-patrones.test.js`.
//
//   Ej. 1  El término general. Ítem `{ ej: 1, modo, fuente, a, b, K? }`: la figura o el término n tiene a·n + b.
//          `modo` 'general': se teclea a·n + b; 'posicion': se teclea el término K. `fuente`: 'figuras' o 'numeros'.
//   Ej. 2  Sigue el algoritmo. Ítem `{ ej: 2, forma, prog, x0 }`; `prog` es lineal, con condición o con repetición.
//   Ej. 3  Cámbialo. Ítem `{ ej: 3, prog, x0, R, T, opciones: [{ mod, id }] }`: una opción (id null) hace que salga T.
//   Ej. 4  Por tanteo. Ítem `{ ej: 4, b, T, sentido, s, k }`: x² + b·x = T con una tabla de valores de décima en décima.

import { huella } from '../_comun/proporcion.js';
import { Fraccion } from '../_comun/fracciones.js';
import { leerPolinomio, leerSoluciones, desdeCoeficientes } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = (n, d = 1) => new Fraccion(n, d);

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'solo-la-diferencia': { nombre: P('Escribir solo a·n y olvidar el término independiente', 'Writing only a·n and forgetting the constant') },
  'primer-termino-como-constante': { nombre: P('Sumar el primer término en lugar de ajustar la constante', 'Adding the first term instead of adjusting the constant') },
  'diferencia-sumada': { nombre: P('Escribir n + d, como si la diferencia se sumara a n', 'Writing n + d, as if the difference were added to n') },
  'sin-b': { nombre: P('Multiplicar la posición por la diferencia y olvidar la constante', 'Multiplying the position by the difference and forgetting the constant') },
  'uno-de-mas': { nombre: P('Sumar una diferencia de más (primer término + K·d)', 'Adding one difference too many (first term + K·d)') },
  'primer-termino-por-posicion': { nombre: P('Multiplicar el primer término por la posición', 'Multiplying the first term by the position') },
  'orden-cambiado': { nombre: P('Hacer los pasos en otro orden', 'Doing the steps in a different order') },
  'olvida-el-ultimo-paso': { nombre: P('Olvidar el último paso', 'Forgetting the last step') },
  'rama-contraria': { nombre: P('Seguir el camino contrario al de la condición', 'Following the opposite branch to the condition') },
  'una-vuelta-de-menos': { nombre: P('Repetir una vez de menos', 'Repeating one time too few') },
  'una-vuelta-de-mas': { nombre: P('Repetir una vez de más', 'Repeating one time too many') },
  'una-sola-vuelta': { nombre: P('Hacer solo una vuelta de la repetición', 'Doing only one round of the repetition') },
  'paso-equivocado': { nombre: P('Poner el número que vale en otro paso', 'Putting the right number in a different step') },
  'casi-el-numero': { nombre: P('Cambiar el paso bueno, pero por un número que se queda cerca', 'Changing the right step, but to a number that is close') },
  'no-cambia-la-rama': { nombre: P('Cambiar la condición sin que cambie el camino', 'Changing the condition without changing the branch') },
  'otro-cambio': { nombre: P('Un cambio que no lleva al resultado pedido', 'A change that does not lead to the wanted result') },
  'defecto-por-exceso': { nombre: P('Confundir el valor por defecto con el valor por exceso', 'Mixing up rounding down and rounding up') },
  'solo-la-parte-entera': { nombre: P('Dar solo la parte entera', 'Giving only the whole part') },
  'valor-de-la-tabla': { nombre: P('Dar el valor de la segunda columna en lugar de x', 'Giving the value of the second column instead of x') },
};
/** Errores que pueden salir en cada ejercicio, en el orden en que se ofrecen como candidatos. */
export const USADOS = {
  1: ['solo-la-diferencia', 'primer-termino-como-constante', 'diferencia-sumada', 'sin-b', 'uno-de-mas', 'primer-termino-por-posicion'],
  2: ['orden-cambiado', 'olvida-el-ultimo-paso', 'rama-contraria', 'una-vuelta-de-menos', 'una-vuelta-de-mas', 'una-sola-vuelta'],
  3: ['paso-equivocado', 'casi-el-numero', 'no-cambia-la-rama', 'otro-cambio'],
  4: ['defecto-por-exceso', 'solo-la-parte-entera', 'valor-de-la-tabla'],
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Cotas de realismo -----------------------------------------------------------------------------

export const COTAS = {
  figuras: { a: [1, 4], b: [0, 5], K: [6, 30], vistos: 4 },
  numeros: { a: [-5, 9], b: [-8, 12], K: [10, 50], vistos: 5, primero: [-10, 30] },
  multiplicar: [2, 5], sumar: [1, 15], restar: [1, 12], x0: [1, 12],
  condicion: { k: [3, 15], x0: [1, 20], multiplicar: [2, 4], sumar: [1, 10] },
  bucle: { veces: [2, 4], x0: [1, 6], multiplicar: [2, 3], sumar: [1, 9], maximo: 2000 },
  resultadoLineal: 1000,
  cambios: { multiplicar: [2, 6], sumar: [1, 20], veces: [1, 6], umbral: [1, 25], maximo: 2000 },
  tanteo: { b: [1, 6], T: [5, 150], k: [10, 95], filas: 8 },
};

// --- Ej. 1: el término general ------------------------------------------------------------------------

const termino1 = (it, n) => it.a * n + it.b;
export const terminosVistos = it => Array.from({ length: COTAS[it.fuente].vistos }, (_, i) => termino1(it, i + 1));
export const terminoGeneralDe = it => desdeCoeficientes([it.a, it.b], 'n');
export const valorEnK = it => termino1(it, it.K);
/** Lo que el ejercicio da por bueno: un Polinomio en n (modo general) o una Fraccion (modo posición). */
export const esperado1 = it => (it.modo === 'general' ? terminoGeneralDe(it) : F(valorEnK(it)));

function fabricar1(rng) {
  for (;;) {
    const fuente = rng.elegir(['figuras', 'numeros']);
    const modo = rng.elegir(['general', 'posicion']);
    const C = COTAS[fuente];
    let a = rng.entero(C.a[0], C.a[1]);
    if (a === 0) a = 2;
    const b = rng.entero(C.b[0], C.b[1]);
    if (a === 1 && b === 0) continue;
    if (fuente === 'numeros' && (a + b < C.primero[0] || a + b > C.primero[1])) continue;
    return modo === 'posicion' ? { ej: 1, modo, fuente, a, b, K: rng.entero(C.K[0], C.K[1]) } : { ej: 1, modo, fuente, a, b };
  }
}

/** Respuestas equivocadas con el error que las explica: [{ id, valor }], todas distintas de la buena y entre sí. */
export function errores1(it) {
  const { a, b, K } = it;
  const buena = esperado1(it);
  const P1 = (p, q) => desdeCoeficientes([p, q], 'n');
  const candidatos = it.modo === 'general'
    ? {
      'solo-la-diferencia': () => P1(a, 0),
      'primer-termino-como-constante': () => P1(a, a + b),
      'diferencia-sumada': () => P1(1, a),
    }
    : {
      'sin-b': () => F(a * K),
      'uno-de-mas': () => F(a * K + a + b),
      'primer-termino-por-posicion': () => F((a + b) * K),
    };
  const salida = [];
  for (const id of USADOS[1]) {
    const valor = candidatos[id]?.();
    if (!valor || valor.equals(buena) || salida.some(e => e.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

/** Ej. 1. `v`: Polinomio (modo general) o Fraccion (posición). null si acierta. */
export function error1(it, v) {
  if (v.equals(esperado1(it))) return null;
  return errores1(it).find(e => e.valor.equals(v))?.id ?? 'otro-error';
}

const MSG = {
  'otra-letra': P('Usa la letra n (la posición).', 'Use the letter n (the position).'),
  'no-numero': P('Escribe un solo número (por ejemplo −3 o 2,5).', 'Type a single number (for example −3 or 2.5).'),
};
/** Lee el término general tecleado: { ok, valor: Polinomio } o { ok: false, mensaje: { es, en } }. Acepta «aₙ = …». */
export function leerTermino(texto) {
  const limpio = String(texto ?? '').toLowerCase().replace(/^\s*[at]\s*(?:_\s*)?n\s*=\s*/, '').replace(/^\s*[at]ₙ\s*=\s*/, '');
  const r = leerPolinomio(limpio);
  if (!r.ok) return r;
  if (r.valor.letras().some(l => l !== 'n')) return { ok: false, motivo: 'otra-letra', mensaje: MSG['otra-letra'] };
  return { ok: true, valor: r.valor };
}
/** Lee una casilla con un solo número (entero, decimal con coma o punto, o fracción). */
export function leerNumeroCaja(texto) {
  const r = leerSoluciones(String(texto ?? ''));
  if (!r.ok) return r;
  if (r.valor.tipo !== 'una') return { ok: false, motivo: 'no-numero', mensaje: MSG['no-numero'] };
  return { ok: true, valor: r.valor.soluciones[0] };
}

// --- Algoritmos (ejs. 2 y 3) -----------------------------------------------------------------------------------
// Un paso: { o: '+' | '-' | '*', n }. Un programa:
//   { tipo: 'lineal', cuerpo: [pasos] }
//   { tipo: 'bucle', veces, cuerpo: [pasos] }        repite el cuerpo `veces` veces
//   { tipo: 'cond', k, si: [paso], no: [paso] }       si x > k hace `si`, si no, `no`

const OPS = { '+': (x, n) => x + n, '-': (x, n) => x - n, '*': (x, n) => x * n };
export const aplicarPaso = (p, x) => OPS[p.o](x, p.n);
export const aplicarCuerpo = (pasos, x) => pasos.reduce((v, p) => aplicarPaso(p, v), x);
export function correr(prog, x) {
  if (prog.tipo === 'cond') return aplicarCuerpo(x > prog.k ? prog.si : prog.no, x);
  let v = x;
  for (let i = 0; i < (prog.veces ?? 1); i++) v = aplicarCuerpo(prog.cuerpo, v);
  return v;
}
/** El camino que sigue el programa con x: 'si' o 'no' (solo en los condicionales). */
export const ramaDe = (prog, x) => (x > prog.k ? 'si' : 'no');
/** Los números que se ven en el enunciado (no pueden ser la respuesta). */
export function numerosMostrados(prog, x0) {
  const lista = [x0];
  if (prog.tipo === 'cond') lista.push(prog.k, prog.si[0].n, prog.no[0].n);
  else { lista.push(...prog.cuerpo.map(p => p.n)); if (prog.veces) lista.push(prog.veces); }
  return lista;
}

function pasoAzar(rng, o, rango) {
  return { o, n: rng.entero(rango[0], rango[1]) };
}
const opAzar = rng => rng.elegir(['+', '-', '*']);
const rangoDe = (o, C) => (o === '*' ? C.multiplicar : o === '+' ? C.sumar : C.restar);

/** Un programa de un tipo dado, con su dato de entrada x0. */
export function fabricarProg(rng, tipo) {
  if (tipo === 'lineal') {
    for (;;) {
      const len = rng.elegir([2, 3]);
      const cuerpo = Array.from({ length: len }, () => { const o = opAzar(rng); return pasoAzar(rng, o, rangoDe(o, COTAS)); });
      if (!cuerpo.some(p => p.o === '*') || cuerpo.every(p => p.o === '*')) continue;
      const x0 = rng.entero(COTAS.x0[0], COTAS.x0[1]);
      const prog = { tipo, cuerpo };
      if (Math.abs(correr(prog, x0)) <= COTAS.resultadoLineal) return { prog, x0 };
    }
  }
  if (tipo === 'cond') {
    const C = COTAS.condicion;
    const o1 = rng.elegir(['*', '+']);
    const o2 = rng.elegir(['+', '-']);
    const prog = {
      tipo, k: rng.entero(C.k[0], C.k[1]),
      si: [pasoAzar(rng, o1, o1 === '*' ? C.multiplicar : C.sumar)],
      no: [pasoAzar(rng, o2, C.sumar)],
    };
    return { prog, x0: rng.entero(C.x0[0], C.x0[1]) };
  }
  const C = COTAS.bucle;
  for (;;) {
    const len = rng.elegir([1, 2]);
    const cuerpo = Array.from({ length: len }, () => { const o = opAzar(rng); return pasoAzar(rng, o, o === '*' ? C.multiplicar : C.sumar); });
    const prog = { tipo, veces: rng.entero(C.veces[0], C.veces[1]), cuerpo };
    const x0 = rng.entero(C.x0[0], C.x0[1]);
    if (Math.abs(correr(prog, x0)) <= C.maximo && correr(prog, x0) !== x0) return { prog, x0 };
  }
}
const tipoAzar = rng => { const r = rng.azar(); return r < 0.4 ? 'lineal' : r < 0.7 ? 'cond' : 'bucle'; };

// --- Ej. 2: sigue el algoritmo ------------------------------------------------------------------------------

export const resultado2 = it => correr(it.prog, it.x0);

function fabricar2(rng) {
  for (;;) {
    const { prog, x0 } = fabricarProg(rng, tipoAzar(rng));
    if (numerosMostrados(prog, x0).includes(correr(prog, x0))) continue;
    return { ej: 2, forma: rng.elegir(['pasos', 'diagrama']), prog, x0 };
  }
}

/** Respuestas equivocadas con su error: [{ id, valor: number }], distintas de la buena y entre sí. */
export function errores2(it) {
  const { prog, x0 } = it;
  const buena = resultado2(it);
  const candidatos = {
    'orden-cambiado': () => (prog.tipo === 'lineal' ? aplicarCuerpo([...prog.cuerpo].reverse(), x0) : null),
    'olvida-el-ultimo-paso': () => (prog.tipo === 'lineal' && prog.cuerpo.length > 1 ? aplicarCuerpo(prog.cuerpo.slice(0, -1), x0)
      : prog.tipo === 'bucle' && prog.cuerpo.length > 1 ? correr({ ...prog, cuerpo: prog.cuerpo.slice(0, -1) }, x0) : null),
    'rama-contraria': () => (prog.tipo === 'cond' ? aplicarCuerpo(ramaDe(prog, x0) === 'si' ? prog.no : prog.si, x0) : null),
    'una-vuelta-de-menos': () => (prog.tipo === 'bucle' ? correr({ ...prog, veces: prog.veces - 1 }, x0) : null),
    'una-vuelta-de-mas': () => (prog.tipo === 'bucle' ? correr({ ...prog, veces: prog.veces + 1 }, x0) : null),
    'una-sola-vuelta': () => (prog.tipo === 'bucle' ? correr({ ...prog, veces: 1 }, x0) : null),
  };
  const salida = [];
  for (const id of USADOS[2]) {
    const valor = candidatos[id]();
    if (valor === null || valor === buena || salida.some(e => e.valor === valor)) continue;
    salida.push({ id, valor });
  }
  return salida;
}

/** Ej. 2. `v`: Fraccion. null si acierta. */
export function error2(it, v) {
  if (v.equals(F(resultado2(it)))) return null;
  return errores2(it).find(e => v.equals(F(e.valor)))?.id ?? 'otro-error';
}

// --- Ej. 3: cámbialo -------------------------------------------------------------------------------------------

/** Aplica un cambio: { t: 'numero', i, nuevo } | { t: 'veces', nuevo } | { t: 'umbral', nuevo }. */
export function aplicarCambio(prog, m) {
  const c = structuredClone(prog);
  if (m.t === 'numero') c.cuerpo[m.i].n = m.nuevo;
  else if (m.t === 'veces') c.veces = m.nuevo;
  else c.k = m.nuevo;
  return c;
}
export const mismoCambio = (p, q) => p.t === q.t && p.i === q.i && p.nuevo === q.nuevo;
/** Todos los cambios posibles de la familia del programa. */
function cambiosPosibles(prog) {
  const C = COTAS.cambios;
  const entre = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (prog.tipo === 'cond') return entre(C.umbral).filter(v => v !== prog.k).map(nuevo => ({ t: 'umbral', nuevo }));
  const lista = [];
  prog.cuerpo.forEach((p, i) => {
    for (const nuevo of entre(p.o === '*' ? C.multiplicar : C.sumar)) if (nuevo !== p.n) lista.push({ t: 'numero', i, nuevo });
  });
  if (prog.tipo === 'bucle') for (const nuevo of entre(C.veces)) if (nuevo !== prog.veces) lista.push({ t: 'veces', nuevo });
  return lista;
}
export const resultadoConCambio = (it, m) => correr(aplicarCambio(it.prog, m), it.x0);
export const cambioBueno = it => it.opciones.find(o => o.id === null).mod;

function clasificar(m, bueno) {
  if (m.t === 'umbral') return 'no-cambia-la-rama';
  if (m.t === 'numero' && bueno.t === 'numero' && m.nuevo === bueno.nuevo && m.i !== bueno.i) return 'paso-equivocado';
  if (m.t === bueno.t && (m.t === 'veces' || m.i === bueno.i) && Math.abs(m.nuevo - bueno.nuevo) === 1) return 'casi-el-numero';
  return 'otro-cambio';
}

function fabricar3(rng) {
  const M = COTAS.cambios.maximo;
  for (let intento = 0; intento < 400; intento++) {
    const { prog, x0 } = fabricarProg(rng, rng.elegir(['lineal', 'lineal', 'bucle', 'bucle', 'cond']));
    const R = correr(prog, x0);
    if (Math.abs(R) > M) continue;
    const todos = cambiosPosibles(prog);
    const valen = todos.filter(m => { const T = correr(aplicarCambio(prog, m), x0); return T !== R && Math.abs(T) <= M; });
    if (!valen.length) continue;
    const bueno = rng.elegir(valen);
    const T = correr(aplicarCambio(prog, bueno), x0);
    const malos = rng.barajar(todos.filter(m => !mismoCambio(m, bueno) && correr(aplicarCambio(prog, m), x0) !== T))
      .map(mod => ({ mod, id: clasificar(mod, bueno) }));
    const elegidos = [];
    for (const id of USADOS[3]) { const m = malos.find(x => x.id === id); if (m && elegidos.length < 3) elegidos.push(m); }
    for (const m of malos) if (elegidos.length < 3 && !elegidos.includes(m)) elegidos.push(m);
    if (elegidos.length < 3) continue;
    return { ej: 3, prog, x0, R, T, opciones: rng.barajar([{ mod: bueno, id: null }, ...elegidos]) };
  }
  throw new Error('No se encuentra un ítem del ejercicio 3');
}

/** Ej. 3. `i`: índice de la opción elegida. null si acierta. */
export function error3(it, i) {
  return it.opciones[i].id;
}
export const indiceBueno3 = it => it.opciones.findIndex(o => o.id === null);

// --- Ej. 4: por tanteo ---------------------------------------------------------------------------------------------
// f(x) = x² + b·x; en décimas k (x = k/10), f vale (k² + 10·b·k)/100: todo en enteros, sin decimales binarios.

export const fCien = (b, k) => k * k + 10 * b * k;
export const DEFECTO = 'defecto', EXCESO = 'exceso';
export const respuesta4 = it => F(it.sentido === DEFECTO ? it.k : it.k + 1, 10);
export const filasTabla = it => Array.from({ length: COTAS.tanteo.filas }, (_, i) => it.s + i);

function fabricar4(rng) {
  const C = COTAS.tanteo;
  for (;;) {
    const b = rng.entero(C.b[0], C.b[1]);
    const T = rng.entero(C.T[0], C.T[1]);
    let k = 0;
    while (fCien(b, k + 1) <= 100 * T) k++;
    if (fCien(b, k) === 100 * T || k < C.k[0] || k > C.k[1]) continue;
    return { ej: 4, b, T, sentido: rng.elegir([DEFECTO, EXCESO]), s: k - rng.entero(2, 5), k };
  }
}

export function errores4(it) {
  const buena = respuesta4(it);
  const otro = F(it.sentido === DEFECTO ? it.k + 1 : it.k, 10);
  const candidatos = {
    'defecto-por-exceso': () => otro,
    'solo-la-parte-entera': () => F(Math.floor((it.sentido === DEFECTO ? it.k : it.k + 1) / 10)),
    'valor-de-la-tabla': () => F(fCien(it.b, it.sentido === DEFECTO ? it.k : it.k + 1), 100),
  };
  const salida = [];
  for (const id of USADOS[4]) {
    const valor = candidatos[id]();
    if (valor.equals(buena) || salida.some(e => e.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
export function error4(it, v) {
  if (v.equals(respuesta4(it))) return null;
  return errores4(it).find(e => e.valor.equals(v))?.id ?? 'otro-error';
}

// --- Casos reservados -----------------------------------------------------------------------------------------------

export const clave1 = it => `1|${it.modo}|${it.fuente}|${it.a}|${it.b}|${it.K ?? ''}`;
export const clave2 = it => `2|${it.forma}|${JSON.stringify(it.prog)}|${it.x0}`;
export const clave3 = it => `3|${JSON.stringify(it.prog)}|${it.x0}|${JSON.stringify(cambioBueno(it))}`;
export const clave4 = it => `4|${it.b}|${it.T}|${it.sentido}|${it.s}`;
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
const conErrores = (fabricar, errores, minimo) => rng => {
  for (let i = 0; i < 800; i++) {
    const it = fabricar(rng);
    if (errores(it).length >= minimo) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
};

export const generar1 = sinReservados(1, conErrores(fabricar1, errores1, 1));
export const generar2 = sinReservados(2, conErrores(fabricar2, errores2, 1));
export const generar3 = sinReservados(3, fabricar3);
export const generar4 = sinReservados(4, conErrores(fabricar4, errores4, 1));
