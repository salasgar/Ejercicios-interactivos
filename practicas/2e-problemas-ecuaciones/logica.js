// Práctica de 2.º «Problemas con ecuaciones» (`2e-problemas-ecuaciones`, ficha 28 del reparto P2E): lógica pura (sin DOM ni
// red), probada por fuerza bruta en `tests/practicas-2e-problemas-ecuaciones.test.js`. Los generadores devuelven DATOS
// (números y el nombre de la plantilla); los textos los pone `textos.js`. Todo es entero o racional exacto.
//
//   Ej. 1  plantear y resolver: se teclea la solución, o se elige la ecuación entre cuatro (`modo`).
//   Ej. 2  fracciones del total o de lo que queda: se teclea la cantidad del principio.
//   Ej. 3  ¿vale la solución?: se elige por qué vale o no vale (entera, positiva, creíble).
//   Ej. 4  el mismo problema: se elige, entre cuatro problemas, el que se resuelve con la misma ecuación.

import { huella } from '../_comun/proporcion.js';
import { leerNumero } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const entero = (rng, [a, b]) => rng.entero(a, b);

// --- Racionales {n, d} (irreducibles, d > 0) ---------------------------------------------------------

export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
export const frIgual = (a, b) => a.n * b.d === b.n * a.d;
export const frMas = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const frMenos = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const frPor = (a, b) => fr(a.n * b.n, a.d * b.d);
export const frEntre = (a, b) => fr(a.n * b.d, a.d * b.n);
export const frTexto = a => (a.d === 1 ? `${a.n < 0 ? MENOS : ''}${Math.abs(a.n)}` : `${a.n < 0 ? MENOS : ''}${Math.abs(a.n)}/${a.d}`);
/** Lo que teclea el alumno como racional, o null. */
export function leerValor(texto) {
  const q = leerNumero(String(texto ?? ''));
  return q ? fr(q.num, q.den) : null;
}

// --- Errores con nombre ----------------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'olvidar-la-diferencia': { nombre: P('Ha olvidado la diferencia que da el enunciado', 'Forgot the difference the statement gives') },
  'diferencia-al-reves': { nombre: P('Ha restado la diferencia donde había que sumarla', 'Subtracted the difference where it had to be added') },
  'sumando-suelto': { nombre: P('Ha escrito solo un sumando y la diferencia', 'Wrote only one quantity plus the difference') },
  'consecutivos-como-multiplos': { nombre: P('Ha escrito los números seguidos como x, 2x y 3x', 'Wrote consecutive numbers as x, 2x and 3x') },
  'repetir-el-siguiente': { nombre: P('Ha repetido el mismo número en dos sumandos', 'Used the same number twice in the sum') },
  'olvidar-un-sumando': { nombre: P('Ha olvidado una de las cantidades al sumar', 'Forgot one of the quantities in the sum') },
  'dos-lados': { nombre: P('Ha sumado solo dos lados en el perímetro', 'Added only two sides in the perimeter') },
  'diferencia-una-vez': { nombre: P('Ha sumado la diferencia una sola vez', 'Added the difference only once') },
  'olvidar-el-extra': { nombre: P('Ha olvidado lo que se paga aparte', 'Forgot the amount paid separately') },
  'restar-en-vez-de-sumar': { nombre: P('Ha restado lo que había que sumar', 'Subtracted what had to be added') },
  'extra-por-unidad': { nombre: P('Ha contado lo que se paga aparte con cada unidad', 'Counted the separate amount with every unit') },
  'veces-como-mas': { nombre: P('Ha traducido «veces» como «más»', 'Translated “times” as “more”') },
  'multiplicador-suelto': { nombre: P('Ha sumado el número de veces sin multiplicar por x', 'Added the number of times instead of multiplying by x') },
  'olvidar-el-multiplicador': { nombre: P('Ha olvidado el «veces» del enunciado', 'Forgot the “times” of the statement') },
  'contestar-lo-gastado': { nombre: P('Ha contestado lo que se gasta, no lo que había', 'Answered what is spent, not what there was') },
  'contestar-el-resto': { nombre: P('Ha contestado lo que queda, no lo que había', 'Answered what is left, not what there was') },
  'sumar-en-vez-de-restar': { nombre: P('Ha sumado la fracción que se gasta en vez de restarla', 'Added the fraction that is spent instead of subtracting it') },
  'solo-una-fraccion': { nombre: P('Ha restado solo una de las dos fracciones', 'Subtracted only one of the two fractions') },
  'solo-la-primera': { nombre: P('Ha olvidado la segunda parte, la de lo que queda', 'Forgot the second part, the one of what is left') },
  'fraccion-del-total': { nombre: P('Ha tomado la segunda fracción del total, no de lo que queda', 'Took the second fraction of the whole, not of what is left') },
  'otra-respuesta': { nombre: P('Otra respuesta', 'Another answer') },
  'sentido-bien': { nombre: P('Ha dado por buena una solución que no puede ser', 'Accepted a solution that cannot be') },
  'sentido-mal': { nombre: P('Ha dado por mala una solución que está bien', 'Rejected a solution that is fine') },
  'sentido-motivo': { nombre: P('Ha visto que no vale, pero ha dado un motivo falso', 'Saw it does not work, but gave a false reason') },
  'otra-ecuacion': { nombre: P('Ha elegido un problema con otra ecuación', 'Chose a problem with a different equation') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Las ecuaciones de cada familia de problema: a·x + b = T -----------------------------------------------

const co = c => (c === 1 ? 'x' : `${c}x`);
const eq = (t, a, b, T) => ({ t, a, b, T });
/** La solución de a·x + b = T. */
export const solucionEq = e => fr(e.T - e.b, e.a);

/** { buena, errores: [{ id, eq }] } de una familia con los parámetros `p`. */
export function ecuaciones(familia, p) {
  const { x, d, k, q } = p;
  if (familia === 'dif') {
    const S = 2 * x + d;
    return {
      buena: eq(`x + (x + ${d}) = ${S}`, 2, d, S),
      errores: [
        { id: 'olvidar-la-diferencia', eq: eq(`x + x = ${S}`, 2, 0, S) },
        { id: 'diferencia-al-reves', eq: eq(`x + (x ${MENOS} ${d}) = ${S}`, 2, -d, S) },
        { id: 'sumando-suelto', eq: eq(`x + ${d} = ${S}`, 1, d, S) },
      ],
    };
  }
  if (familia === 'consec') {
    const S = 3 * x + 3;
    return {
      buena: eq(`x + (x + 1) + (x + 2) = ${S}`, 3, 3, S),
      errores: [
        { id: 'consecutivos-como-multiplos', eq: eq(`x + 2x + 3x = ${S}`, 6, 0, S) },
        { id: 'repetir-el-siguiente', eq: eq(`x + (x + 1) + (x + 1) = ${S}`, 3, 2, S) },
        { id: 'olvidar-un-sumando', eq: eq(`x + (x + 1) = ${S}`, 2, 1, S) },
      ],
    };
  }
  if (familia === 'perim') {
    const Pm = 4 * x + 2 * d;
    return {
      buena: eq(`2x + 2(x + ${d}) = ${Pm}`, 4, 2 * d, Pm),
      errores: [
        { id: 'dos-lados', eq: eq(`x + (x + ${d}) = ${Pm}`, 2, d, Pm) },
        { id: 'olvidar-la-diferencia', eq: eq(`2x + 2x = ${Pm}`, 4, 0, Pm) },
        { id: 'diferencia-una-vez', eq: eq(`2x + 2x + ${d} = ${Pm}`, 4, d, Pm) },
      ],
    };
  }
  if (familia === 'compra') {
    const { p: pr } = p;
    const T = pr * x + q;
    return {
      buena: eq(`${co(pr)} + ${q} = ${T}`, pr, q, T),
      errores: [
        { id: 'olvidar-el-extra', eq: eq(`${co(pr)} = ${T}`, pr, 0, T) },
        { id: 'restar-en-vez-de-sumar', eq: eq(`${co(pr)} ${MENOS} ${q} = ${T}`, pr, -q, T) },
        { id: 'extra-por-unidad', eq: eq(`${co(pr + q)} = ${T}`, pr + q, 0, T) },
      ],
    };
  }
  if (familia === 'veces') {
    const S = (k + 1) * x;
    return {
      buena: eq(`x + ${co(k)} = ${S}`, k + 1, 0, S),
      errores: [
        { id: 'veces-como-mas', eq: eq(`x + (x + ${k}) = ${S}`, 2, k, S) },
        { id: 'olvidar-el-multiplicador', eq: eq(`x + x = ${S}`, 2, 0, S) },
        k === 2
          ? { id: 'multiplicador-suelto', eq: eq(`x + ${k} = ${S}`, 1, k, S) }
          : { id: 'olvidar-un-sumando', eq: eq(`${co(k)} = ${S}`, k, 0, S) },
      ],
    };
  }
  throw new Error(`familia desconocida: ${familia}`);
}

/** Las ecuaciones con las que se puede plantear el problema de `familia` (sirven para el ej. 4: que no coincidan). */
export function tuplas(familia, p) {
  const { buena } = ecuaciones(familia, p);
  const lista = [[buena.a, buena.b, buena.T]];
  if (familia === 'dif') lista.push([2, -p.d, buena.T]);
  return lista;
}
/** Dos ecuaciones a·x + b = T son equivalentes si sus tríos son proporcionales. */
export const equivalentes = (u, v) => u[0] * v[1] === v[0] * u[1] && u[0] * v[2] === v[0] * u[2] && u[1] * v[2] === v[1] * u[2];

// --- Plantillas de problema -----------------------------------------------------------------------------
// `ej1`: los rangos del ejercicio 1; `comun`: los rangos que valen en TODAS las plantillas de su familia (ej. 4), para que el
// mismo par de números sea creíble en los tres contextos.

export const PLANTILLAS = {
  edades: { familia: 'dif', ej1: { x: [6, 19], d: [2, 8] }, comun: { x: [6, 19], d: [2, 8] } },
  reparto: { familia: 'dif', ej1: { x: [10, 80], d: [5, 30] }, comun: { x: [6, 19], d: [2, 8] } },
  cuerda: { familia: 'dif', ej1: { x: [6, 40], d: [2, 12] }, comun: { x: [6, 19], d: [2, 8] } },
  consecutivos: { familia: 'consec', ej1: { x: [4, 60] } },
  patio: { familia: 'perim', ej1: { x: [5, 25], d: [2, 10] } },
  cuadernos: { familia: 'compra', ej1: { x: [2, 10], p: [2, 5], q: [1, 5] }, comun: { x: [2, 9], p: [3, 5], q: [1, 3] } },
  bocadillos: { familia: 'compra', ej1: { x: [2, 9], p: [3, 5], q: [1, 3] }, comun: { x: [2, 9], p: [3, 5], q: [1, 3] } },
  llaveros: { familia: 'compra', ej1: { x: [2, 9], p: [3, 5], q: [1, 3] }, comun: { x: [2, 9], p: [3, 5], q: [1, 3] } },
  'padre-hijo': { familia: 'veces', ej1: { x: [6, 15], k: [2, 4], ok: p => p.k * p.x >= 25 && p.k * p.x <= 56 && (p.k - 1) * p.x >= 18 }, comun: { x: [9, 13], k: [3, 4] } },
  ahorro: { familia: 'veces', ej1: { x: [10, 60], k: [2, 5] }, comun: { x: [9, 13], k: [3, 4] } },
  estanteria: { familia: 'veces', ej1: { x: [8, 40], k: [2, 5] }, comun: { x: [9, 13], k: [3, 4] } },
};
export const NOMBRES_PLANTILLA = Object.keys(PLANTILLAS);
export const FAMILIAS = ['dif', 'consec', 'perim', 'compra', 'veces'];
const deFamilia = (familia, ambito) => NOMBRES_PLANTILLA.filter(n => PLANTILLAS[n].familia === familia && PLANTILLAS[n][ambito]);

function parametros(rng, spec) {
  for (let i = 0; i < 500; i++) {
    const p = {};
    for (const [k, r] of Object.entries(spec)) if (k !== 'ok') p[k] = entero(rng, r);
    if (!spec.ok || spec.ok(p)) return p;
  }
  throw new Error('No se encuentran parámetros');
}
/** Lo que el enunciado da como total (la parte derecha de la ecuación buena). */
export const totalDe = (pl, p) => ecuaciones(PLANTILLAS[pl].familia, p).buena.T;

// --- Casos reservados -------------------------------------------------------------------------------

const valores = p => Object.keys(p).sort().map(k => p[k]).join(',');
export const clave1 = it => `${it.pl}|${valores(it.p)}|${it.modo}`;
export const clave2 = it => `${it.ctx}|${it.tipo}|${it.T}|${it.f.map(([n, d]) => `${n}/${d}`).join(',')}`;
export const clave3 = it => `${it.ctx}|${it.kind}|${valores(it.p)}`;
export const clave4 = it => `${it.fam}|${[it.dada, ...it.opciones].map(o => `${o.pl}:${valores(o.p)}`).join(';')}|${it.opciones.findIndex(o => o.correcta)}`;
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

// --- Ejercicio 1: plantea y resuelve ---------------------------------------------------------------------

export const respuesta1 = it => solucionEq(ecuaciones(PLANTILLAS[it.pl].familia, it.p).buena);
/** Ecuaciones (la buena y las tres con error), con su texto, en el orden en que se muestran en el modo «ecuacion». */
export function opciones1(it) {
  const { buena, errores } = ecuaciones(PLANTILLAS[it.pl].familia, it.p);
  const todas = [{ id: 'buena', eq: buena }, ...errores];
  return it.orden.map(i => todas[i]);
}
export const errores1 = it => ecuaciones(PLANTILLAS[it.pl].familia, it.p).errores
  .map(e => ({ id: e.id, valor: solucionEq(e.eq), eq: e.eq }));
export const generar1 = sinReservados(1, rng => {
  for (let i = 0; i < 500; i++) {
    const pl = rng.elegir(NOMBRES_PLANTILLA);
    const p = parametros(rng, PLANTILLAS[pl].ej1);
    const it = { ej: 1, pl, p, nom: rng.entero(0, 3), modo: rng.elegir(['numero', 'ecuacion']), orden: rng.barajar([0, 1, 2, 3]) };
    const vs = [respuesta1(it), ...errores1(it).map(e => e.valor)];
    if (!vs.some((v, a) => vs.some((w, b) => a < b && frIgual(v, w)))) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 1');
});
/** El error de lo tecleado (modo «numero»): null si acierta. */
export function error1(it, valor) {
  if (frIgual(valor, respuesta1(it))) return null;
  return errores1(it).find(e => frIgual(e.valor, valor))?.id ?? 'otra-respuesta';
}
/** El error de la ecuación elegida (modo «ecuacion», `id` = 'buena' o el del error): null si acierta. */
export const errorEc1 = (it, id) => (id === 'buena' ? null : id);

// --- Ejercicio 2: fracciones del total o de lo que queda ------------------------------------------------------

export const CTX2 = {
  ahorros: { min: 60, max: 600, unidad: P('€', '€') },
  libro: { min: 120, max: 480, unidad: P('páginas', 'pages') },
  deposito: { min: 200, max: 1000, unidad: P('litros', 'litres') },
};
export const MIN_RESTO = 10;
const FRACCIONES = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6]];
const fracDe = ([n, d]) => fr(n, d);
const UNO = fr(1);
/** Lo que queda, como fracción del total. */
export function quedaFr(it) {
  if (it.tipo === 'resto') return frMenos(UNO, fracDe(it.f[0]));
  if (it.tipo === 'dos') return frMenos(UNO, frMas(fracDe(it.f[0]), fracDe(it.f[1])));
  return frPor(frMenos(UNO, fracDe(it.f[0])), frMenos(UNO, fracDe(it.f[1])));
}
/** Lo que queda, en unidades. */
export const resto2 = it => { const q = frPor(fr(it.T), quedaFr(it)); return q.n / q.d; };
export const respuesta2 = it => fr(it.T);
export function errores2(it) {
  const R = fr(resto2(it));
  const T = respuesta2(it);
  const a = fracDe(it.f[0]);
  const b = it.f[1] ? fracDe(it.f[1]) : null;
  const gastada = it.tipo === 'resto' ? a : frMas(a, b);
  const lista = [
    { id: 'contestar-lo-gastado', valor: frMenos(T, R) },
    { id: 'contestar-el-resto', valor: R },
    { id: 'sumar-en-vez-de-restar', valor: frEntre(R, frMas(UNO, gastada)) },
  ];
  if (it.tipo === 'dos') lista.push({ id: 'solo-una-fraccion', valor: frEntre(R, frMenos(UNO, a)) });
  if (it.tipo === 'delresto') {
    lista.push({ id: 'solo-la-primera', valor: frEntre(R, frMenos(UNO, a)) });
    const resta = frMenos(UNO, gastada);
    if (resta.n > 0) lista.push({ id: 'fraccion-del-total', valor: frEntre(R, resta) });
  }
  return lista;
}
export const generar2 = sinReservados(2, rng => {
  for (let i = 0; i < 2000; i++) {
    const ctx = rng.elegir(Object.keys(CTX2));
    const tipo = rng.elegir(['resto', 'dos', 'delresto']);
    const f = tipo === 'resto' ? [rng.elegir(FRACCIONES)] : [rng.elegir(FRACCIONES), rng.elegir(FRACCIONES)];
    const base = { ej: 2, ctx, tipo, f };
    if (tipo === 'dos') {
      if (frMas(fracDe(f[0]), fracDe(f[1])).n * 6 > 5 * frMas(fracDe(f[0]), fracDe(f[1])).d) continue;
      if (f[0][0] === f[1][0] && f[0][1] === f[1][1]) continue;
    }
    if (tipo === 'delresto' && f[0][1] === 6 && f[1][1] === 6) continue;
    const M = tipo === 'resto' ? f[0][1] : f[0][1] * f[1][1];
    const { min, max } = CTX2[ctx];
    const ks = [];
    for (let k = Math.ceil(min / M); k * M <= max; k++) ks.push(k);
    if (!ks.length) continue;
    const it = { ...base, T: M * rng.elegir(ks) };
    const R = resto2(it);
    if (!Number.isInteger(R) || R < MIN_RESTO || R * 10 > it.T * 6) continue;
    const vs = [respuesta2(it), ...errores2(it).map(e => e.valor)];
    if (vs.some((v, a) => vs.some((w, b) => a < b && frIgual(v, w)))) continue;
    return it;
  }
  throw new Error('No se encuentra un ítem del ej. 2');
});
export function error2(it, valor) {
  if (frIgual(valor, respuesta2(it))) return null;
  return errores2(it).find(e => frIgual(e.valor, valor))?.id ?? 'otra-respuesta';
}

// --- Ejercicio 3: ¿vale la solución? --------------------------------------------------------------------------
// `v2`: el doble de la solución (entero): así la solución puede ser un entero o acabar en ,5.

export const OPCIONES_3 = ['vale', 'no-entero', 'negativa', 'no-creible'];
export const CORRECTA_3 = { valida: 'vale', fraccion: 'no-entero', negativa: 'negativa', increible: 'no-creible' };
export const CTX3 = {
  edades: { familia: 'dif', kinds: ['valida', 'negativa', 'increible'] },
  alumnos: { familia: 'dif', kinds: ['valida', 'fraccion', 'negativa'] },
  mochila: { familia: 'compra', kinds: ['valida', 'fraccion', 'negativa'] },
  jardin: { familia: 'perim', kinds: ['valida', 'negativa', 'increible'] },
};
/** Lo que es creíble (y entero y positivo) en cada contexto: la solución de un ítem `valida` cae aquí. */
export const CREIBLE3 = { edades: [6, 16], alumnos: [9, 15], mochila: [2, 10], jardin: [5, 25] };
export const INCREIBLE3 = { edades: [110, 140], jardin: [300, 900] };
/** Los parámetros de la ecuación (familia `CTX3[ctx].familia`) que dan `x` (doble: v2). */
export function ecuacion3(it) {
  const { ctx, p } = it;
  const fam = CTX3[ctx].familia;
  if (fam === 'dif') return eq(`x + (x + ${p.d}) = ${p.S}`, 2, p.d, p.S);
  if (fam === 'compra') return eq(`${co(p.p)} + ${p.q} = ${p.T}`, p.p, p.q, p.T);
  return eq(`2x + 2(x + ${p.d}) = ${p.P}`, 4, 2 * p.d, p.P);
}
export const solucion3 = it => solucionEq(ecuacion3(it));
export const valor3 = it => { const s = solucion3(it); return s.n / s.d; };
export function generar3Base(rng, ctx, kind) {
  const fam = CTX3[ctx].familia;
  if (fam === 'dif') {
    if (ctx === 'edades') {
      const d = rng.entero(20, 32);
      if (kind === 'valida') return { d, S: 2 * rng.entero(...CREIBLE3.edades) + d };
      if (kind === 'negativa') return { d, S: d - 2 * rng.entero(2, 9) };
      return { d, S: 2 * rng.entero(...INCREIBLE3.edades) + d };
    }
    if (kind === 'valida') { const d = rng.entero(2, 8); return { d, S: 2 * rng.entero(...CREIBLE3.alumnos) + d }; }
    if (kind === 'fraccion') { const d = rng.entero(2, 8); return { d, S: 2 * rng.entero(9, 15) + d + 1 }; }
    const S = rng.entero(20, 30);
    return { S, d: S + 2 * rng.entero(1, 4) };
  }
  if (fam === 'compra') {
    if (kind === 'valida') { const pr = rng.entero(2, 5), q = rng.entero(12, 30); return { p: pr, q, T: pr * rng.entero(...CREIBLE3.mochila) + q }; }
    if (kind === 'fraccion') { const q = rng.entero(12, 30); return { p: 2, q, T: 2 * rng.entero(2, 10) + 1 + q }; }
    const pr = rng.entero(2, 5), q = rng.entero(18, 30);
    return { p: pr, q, T: q - pr * rng.entero(1, 3) };
  }
  if (kind === 'valida') { const d = rng.entero(2, 10); return { d, P: 4 * rng.entero(...CREIBLE3.jardin) + 2 * d }; }
  if (kind === 'negativa') { const d = rng.entero(16, 24); return { d, P: 2 * d - 4 * rng.entero(1, 3) }; }
  const d = rng.entero(2, 10);
  return { d, P: 4 * rng.entero(...INCREIBLE3.jardin) + 2 * d };
}
export const generar3 = sinReservados(3, rng => {
  const ctx = rng.elegir(Object.keys(CTX3));
  const kind = rng.elegir(CTX3[ctx].kinds);
  return { ej: 3, ctx, kind, p: generar3Base(rng, ctx, kind), nom: rng.entero(0, 3) };
});
export const correcta3 = it => CORRECTA_3[it.kind];
export function error3(it, opcion) {
  const buena = correcta3(it);
  if (opcion === buena) return null;
  if (opcion === 'vale') return 'sentido-bien';
  return it.kind === 'valida' ? 'sentido-mal' : 'sentido-motivo';
}
/** Lo que se sabe de la solución, para los textos: entera, positiva y en rango creíble. */
export function propiedades3(it) {
  const v = solucion3(it);
  const valor = v.n / v.d;
  return { entera: v.d === 1, positiva: valor > 0, valor };
}

// --- Ejercicio 4: el mismo problema -------------------------------------------------------------------------------

const otrasPlantillas = (pl) => deFamilia(PLANTILLAS[pl].familia, 'comun').filter(n => n !== pl);
export function generar4Base(rng) {
  const fam = rng.elegir(['dif', 'compra', 'veces']);
  const candidatas = deFamilia(fam, 'comun');
  const plDada = rng.elegir(candidatas);
  const p = parametros(rng, PLANTILLAS[plDada].comun);
  const tuplasDada = tuplas(fam, p);
  const plBuena = rng.elegir(otrasPlantillas(plDada));
  const opciones = [{ pl: plBuena, p: { ...p }, correcta: true }];
  // un distractor de cada otra familia (con otros números) y uno de la misma familia con otros números
  const usadas = [...tuplasDada];
  const otras = ['dif', 'compra', 'veces'].filter(f => f !== fam);
  const destinos = [...otras, fam];
  for (const f of destinos) {
    for (let i = 0; i < 200; i++) {
      const pl = rng.elegir(deFamilia(f, 'comun').filter(n => f !== fam || n !== plDada));
      const q = parametros(rng, PLANTILLAS[pl].comun);
      const t = tuplas(f, q);
      if (t.some(x => usadas.some(u => equivalentes(x, u)))) continue;
      if (opciones.some(o => o.pl === pl)) continue;
      // ni la misma solución: quien resuelve cada problema para comparar no debe encontrar dos con la misma x (tarea 78)
      if (q.x === p.x) continue;
      usadas.push(...t);
      opciones.push({ pl, p: q, correcta: false });
      break;
    }
  }
  return { fam, dada: { pl: plDada, p, nom: rng.entero(0, 3) }, opciones: rng.barajar(opciones).map(o => ({ ...o, nom: rng.entero(0, 3) })) };
}
export const generar4 = sinReservados(4, rng => {
  for (let i = 0; i < 100; i++) {
    const it = { ej: 4, ...generar4Base(rng) };
    if (it.opciones.length === 4) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 4');
});
export const correcta4 = it => it.opciones.findIndex(o => o.correcta);
export const error4 = (it, i) => (it.opciones[i].correcta ? null : 'otra-ecuacion');
export const ecuacion4 = o => ecuaciones(PLANTILLAS[o.pl].familia, o.p).buena;
