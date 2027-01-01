// Práctica de 2.º «Problemas con sistemas» (`2e-problemas-sistemas`, ficha 33 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-problemas-sistemas.test.js`.
//
//   Ej. 1  2E-SIS-12  elegir el sistema que plantea el problema (cuatro opciones).
//   Ej. 2  2E-SIS-13  resolver el problema: dos campos, uno por incógnita.
//   Ej. 3  2E-SIS-14  interpretar el resultado (no entero, negativo, sin solución) o la solución válida.
//
// Un ítem lleva `d`, los datos del contexto: { ctx, modo, x0, y0, eqs: [[a1, b1, c1], [a2, b2, c2]], …parámetros }, con
// `a·x + b·y = c`. El texto del enunciado sale de `d` y de `CONTEXTOS[d.ctx]` (textos.js), nunca se guarda en el ítem.

import { huella } from '../_comun/proporcion.js';
import { Fraccion } from '../_comun/fracciones.js';
import { leerEcuacion, leerNumero, sistema } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'coeficientes-cambiados': { nombre: P('Intercambia los números de x e y en una ecuación', 'Swaps the numbers of x and y in an equation') },
  'totales-cambiados': { nombre: P('Pone cada total en la ecuación que no es', 'Puts each total in the wrong equation') },
  'signo-de-y': { nombre: P('Cambia el signo de y en la segunda ecuación', 'Changes the sign of y in the second equation') },
  'signo-de-x': { nombre: P('Cambia el signo de x en la segunda ecuación', 'Changes the sign of x in the second equation') },
  'valores-intercambiados': { nombre: P('Da el valor de x a y, y el de y a x', 'Gives x’s value to y and y’s value to x') },
  'solo-la-primera-condicion': { nombre: P('Solo cumple la primera condición del problema', 'Only meets the first condition of the problem') },
  'solo-la-segunda-condicion': { nombre: P('Solo cumple la segunda condición del problema', 'Only meets the second condition of the problem') },
  'un-valor-bien': { nombre: P('Acierta una incógnita y falla la otra', 'Gets one unknown right and the other wrong') },
  'redondea': { nombre: P('Redondea una solución con decimales', 'Rounds a solution with decimals') },
  'acepta-el-decimal': { nombre: P('Da por buena una cantidad con decimales que hay que contar', 'Accepts a decimal for something that must be counted') },
  'acepta-el-negativo': { nombre: P('Da por buena una cantidad negativa', 'Accepts a negative amount') },
  'quita-el-signo': { nombre: P('Se quita el signo menos y sigue', 'Drops the minus sign and carries on') },
  'infinitas-soluciones': { nombre: P('Dice que tiene infinitas soluciones', 'Says there are infinitely many solutions') },
  'solucion-cero': { nombre: P('Da x = 0, y = 0 como solución', 'Gives x = 0, y = 0 as the solution') },
  'otro-metodo': { nombre: P('Cree que otro método daría solución', 'Thinks another method would give a solution') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES1 = ['coeficientes-cambiados', 'totales-cambiados', 'signo-de-y', 'signo-de-x'];
export const ERRORES2 = ['valores-intercambiados', 'solo-la-primera-condicion', 'solo-la-segunda-condicion', 'un-valor-bien'];
export const ERRORES3 = ['valores-intercambiados', 'solo-la-primera-condicion', 'solo-la-segunda-condicion', 'redondea', 'acepta-el-decimal',
  'acepta-el-negativo', 'quita-el-signo', 'infinitas-soluciones', 'solucion-cero', 'otro-metodo'];

// --- Números y ecuaciones -----------------------------------------------------------------------

/** Un número del ítem (entero o con «,5») con el signo «−» y la coma o el punto del idioma. */
export const fmt = (n, idioma = 'es') => {
  const s = Number.isInteger(n) ? String(Math.abs(n)) : Math.abs(n).toFixed(1).replace('.', idioma === 'en' ? '.' : ',');
  return `${n < 0 ? MENOS : ''}${s}`;
};
export const eur = (n, idioma) => (idioma === 'en' ? `€${n}` : `${n} €`);
const aFraccion = v => new Fraccion(Math.round(v * 2), 2);

const terminoEc = (c, v, primero) => {
  if (c === 0) return '';
  const signo = c < 0 ? MENOS : '+';
  const n = Math.abs(c) === 1 ? '' : String(Math.abs(c));
  return primero ? `${c < 0 ? MENOS : ''}${n}${v}` : ` ${signo} ${n}${v}`;
};
const textoEc = ([a, b, c]) => `${a !== 0 ? terminoEc(a, 'x', true) + terminoEc(b, 'y', false) : terminoEc(b, 'y', true)} = ${c < 0 ? MENOS : ''}${Math.abs(c)}`;
export const textosSistema = eqs => eqs.map(textoEc);
export const ecuacionDe = texto => leerEcuacion(texto).valor;
export const htmlSistema = (eqs, idioma) => {
  const [e1, e2] = textosSistema(eqs).map(ecuacionDe);
  return sistema(e1, e2).aHtml(idioma);
};

/** Solución única de { a1 x + b1 y = c1, a2 x + b2 y = c2 } como Fracciones, o null si no hay una sola. */
export function resolver([[a1, b1, c1], [a2, b2, c2]]) {
  const det = a1 * b2 - a2 * b1;
  if (det === 0) return null;
  return { x: new Fraccion(c1 * b2 - c2 * b1, det).simplificar(), y: new Fraccion(a1 * c2 - a2 * c1, det).simplificar() };
}
export const cumple = ([a, b, c], x, y) => new Fraccion(a, 1).multiplicar(x).sumar(new Fraccion(b, 1).multiplicar(y)).equals(new Fraccion(c, 1));
export const determinante = ([[a1, b1], [a2, b2]]) => a1 * b2 - a2 * b1;

// --- Contextos: datos ------------------------------------------------------------------------------

/** Cotas de realismo por contexto: `max` = el mayor número que puede aparecer en el enunciado. */
export const COTAS = {
  'numeros-suma-dif': { max: 100 },
  'numeros-multiplo': { max: 150 },
  'edades-dif': { max: 80, hijoMin: 3, hijoMax: 17, dif: [20, 45], adulta: 58 },
  'edades-multiplo': { max: 80, dif: [20, 45], adulta: 58 },
  'entradas': { max: 2000, entradas: 200, adulto: [6, 12], infantil: [3, 10] },
  'billetes': { max: 2000, billetes: 60 },
  'granja': { max: 320, animales: 80 },
  'mezcla': { max: 1200, kg: 60, precio: [6, 20] },
  'articulos': { max: 150 },
  'rectangulo': { max: 200 },
  'numeros-sin': { max: 400 },
};
export const BILLETES = [[5, 10], [5, 20], [10, 20], [10, 50], [20, 50], [5, 50]];
export const ARTICULOS = [
  { id: 'cuaderno', x: [1, 6], y: [1, 4] },
  { id: 'bocadillo', x: [2, 5], y: [1, 3] },
  { id: 'camiseta', x: [6, 20], y: [4, 15] },
  { id: 'libro', x: [5, 18], y: [2, 6] },
];

const ent = (rng, a, b) => rng.entero(a, b);
const MODOS_SOL = {
  valida: (rng, rx, ry) => [ent(rng, rx[0], rx[1]), ent(rng, ry[0], ry[1])],
  media: (rng, rx, ry) => [ent(rng, rx[0], rx[1] - 1) + 0.5, ent(rng, ry[0], ry[1] - 1) + 0.5],
  negativa: (rng, rx, ry) => [ent(rng, rx[0], rx[1]), -ent(rng, 1, Math.max(3, Math.round(ry[1] / 4)))],
};
const sonEnteros = (...v) => v.every(Number.isInteger);

/** Total N y valor T: x + y = N y p·x + q·y = T. */
function datosTotalYValor(rng, modo, { ctx, pares, rx, ry, maxN, maxT }) {
  for (let i = 0; i < 4000; i++) {
    const [p, q] = pares(rng);
    const [x0, y0] = MODOS_SOL[modo](rng, rx, ry);
    const N = x0 + y0, T = p * x0 + q * y0;
    if (!sonEnteros(N, T) || N < 5 || N > maxN || T <= 0 || T > maxT) continue;
    if (modo !== 'negativa' && (x0 < 1 || y0 < 1)) continue;
    return { ctx, modo, x0, y0, eqs: [[1, 1, N], [p, q, T]] };
  }
  throw new Error(`No salen datos de ${ctx}`);
}
const PARES_ENTRADAS = rng => { const p = ent(rng, COTAS.entradas.adulto[0], COTAS.entradas.adulto[1]); return [p, ent(rng, 3, Math.min(p - 2, COTAS.entradas.infantil[1]))]; };
const PARES_MEZCLA = rng => { const p = ent(rng, 6, 12); return [p, ent(rng, p + 2, Math.min(p + 8, COTAS.mezcla.precio[1]))]; };

export const CONTEXTOS_IDS = Object.keys(COTAS);
/** Los modos que admite cada contexto. */
export const MODOS = {
  'numeros-suma-dif': ['valida', 'media', 'negativa'],
  'numeros-multiplo': ['valida'],
  'edades-dif': ['valida', 'negativa'],
  'edades-multiplo': ['valida'],
  'entradas': ['valida', 'media', 'negativa'],
  'billetes': ['valida', 'media', 'negativa'],
  'granja': ['valida', 'media', 'negativa'],
  'mezcla': ['valida', 'negativa'],
  'articulos': ['valida', 'sin-solucion'],
  'rectangulo': ['valida'],
  'numeros-sin': ['sin-solucion'],
};

const GENERADORES = {
  'numeros-suma-dif': (rng, modo) => {
    for (let i = 0; i < 4000; i++) {
      const [x0, y0] = MODOS_SOL[modo](rng, [2, 60], [1, 40]);
      const S = x0 + y0, D = x0 - y0;
      if (!sonEnteros(S, D) || S < 5 || S > 100 || D < 2 || D > 100 || (modo !== 'negativa' && y0 < 1) || (modo === 'negativa' && (D > 100))) continue;
      return { ctx: 'numeros-suma-dif', modo, x0, y0, eqs: [[1, 1, S], [1, -1, D]] };
    }
    throw new Error('numeros-suma-dif');
  },
  'numeros-multiplo': rng => {
    const k = ent(rng, 2, 6), y0 = ent(rng, 2, Math.min(25, Math.floor(150 / (k + 1))));
    const x0 = k * y0;
    return { ctx: 'numeros-multiplo', modo: 'valida', x0, y0, eqs: [[1, 1, x0 + y0], [1, -k, 0]] };
  },
  'edades-dif': (rng, modo) => {
    for (let i = 0; i < 4000; i++) {
      const [x0, y0] = modo === 'valida'
        ? [0, ent(rng, COTAS['edades-dif'].hijoMin, COTAS['edades-dif'].hijoMax)] : [ent(rng, 24, 50), -ent(rng, 1, 8)];
      const d = modo === 'valida' ? ent(rng, 22, 40) : x0 - y0;
      const madre = modo === 'valida' ? y0 + d : x0, hijo = y0;
      const S = madre + hijo;
      if (modo === 'valida' && madre > COTAS['edades-dif'].adulta) continue;
      if (S < 10 || d > 60) continue;
      return { ctx: 'edades-dif', modo, x0: madre, y0: hijo, eqs: [[1, 1, S], [1, -1, d]] };
    }
    throw new Error('edades-dif');
  },
  'edades-multiplo': rng => {
    for (let i = 0; i < 4000; i++) {
      const k = ent(rng, 2, 5), y0 = ent(rng, 3, 18), x0 = k * y0, d = x0 - y0;
      if (d < COTAS['edades-multiplo'].dif[0] || d > COTAS['edades-multiplo'].dif[1] || x0 > COTAS['edades-multiplo'].adulta) continue;
      return { ctx: 'edades-multiplo', modo: 'valida', x0, y0, eqs: [[1, 1, x0 + y0], [1, -k, 0]] };
    }
    throw new Error('edades-multiplo');
  },
  'entradas': (rng, modo) => datosTotalYValor(rng, modo, { ctx: 'entradas', pares: PARES_ENTRADAS, rx: [8, 120], ry: [5, 80], maxN: 200, maxT: 2000 }),
  'billetes': (rng, modo) => datosTotalYValor(rng, modo, { ctx: 'billetes', pares: r => r.elegir(BILLETES), rx: [2, 40], ry: [2, 40], maxN: 60, maxT: 2000 }),
  'granja': (rng, modo) => datosTotalYValor(rng, modo, { ctx: 'granja', pares: () => [2, 4], rx: [2, 40], ry: [2, 40], maxN: 80, maxT: 320 }),
  'mezcla': (rng, modo) => datosTotalYValor(rng, modo, { ctx: 'mezcla', pares: PARES_MEZCLA, rx: [2, 45], ry: [2, 45], maxN: 60, maxT: 1200 }),
  'articulos': (rng, modo) => {
    for (let i = 0; i < 4000; i++) {
      const art = rng.elegir(ARTICULOS), par = ARTICULOS.indexOf(art);
      const a1 = ent(rng, 1, 5), b1 = ent(rng, 1, 5);
      if (modo === 'sin-solucion') {
        const m = ent(rng, 2, 3);
        if (a1 % 1 !== 0) continue;
        const a2 = ent(rng, 1, 3), b2 = ent(rng, 1, 3);
        const A1 = a2 * m, B1 = b2 * m, c2 = ent(rng, 3, 40), c1 = m * c2 + rng.elegir([-1, 1]) * ent(rng, 1, 9);
        if (A1 > 6 || B1 > 6 || c1 < 3) continue;
        return { ctx: 'articulos', modo, par, m, eqs: [[A1, B1, c1], [a2, b2, c2]] };
      }
      const a2 = ent(rng, 1, 5), b2 = ent(rng, 1, 5);
      if (a1 * b2 - a2 * b1 === 0) continue;
      const x0 = ent(rng, art.x[0], art.x[1]), y0 = ent(rng, art.y[0], art.y[1]);
      const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
      if (c1 > 150 || c2 > 150 || (a1 === a2 && b1 === b2)) continue;
      return { ctx: 'articulos', modo, par, x0, y0, eqs: [[a1, b1, c1], [a2, b2, c2]] };
    }
    throw new Error('articulos');
  },
  'rectangulo': rng => {
    const y0 = ent(rng, 3, 40), x0 = ent(rng, y0 + 2, Math.min(60, y0 + 30));
    return { ctx: 'rectangulo', modo: 'valida', x0, y0, eqs: [[2, 2, 2 * (x0 + y0)], [1, -1, x0 - y0]] };
  },
  'numeros-sin': rng => {
    const k = ent(rng, 2, 4), S = ent(rng, 10, 90);
    const T = k * S + rng.elegir([-1, 1]) * ent(rng, 1, 9);
    return { ctx: 'numeros-sin', modo: 'sin-solucion', k, eqs: [[1, 1, S], [k, k, T]] };
  },
};
export const generarDatos = (rng, ctx, modo) => GENERADORES[ctx](rng, modo);

// --- Casos reservados -------------------------------------------------------------------

const claveDatos = d => `${d.ctx}|${d.par ?? ''}|${d.eqs.map(e => e.join(',')).join(';')}`;
export const clave1 = it => `1|${claveDatos(it.d)}`;
export const clave2 = it => `2|${claveDatos(it.d)}`;
export const clave3 = it => `3|${it.tipo}|${claveDatos(it.d)}`;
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

// --- Ej. 1: elegir el sistema ---------------------------------------------------------------------

const copia = eqs => eqs.map(e => [...e]);
/** Los sistemas equivocados que se le ocurren a un alumno: [{ id, eqs }], sin filtrar. */
function candidatos1(eqs) {
  const [[a1, b1, c1], [a2, b2, c2]] = eqs;
  const lista = [];
  const con = (id, f) => { const e = copia(eqs); f(e); lista.push({ id, eqs: e }); };
  con('coeficientes-cambiados', e => { e[1][0] = b2; e[1][1] = a2; });
  con('coeficientes-cambiados', e => { e[0][0] = b1; e[0][1] = a1; });
  con('totales-cambiados', e => { e[0][2] = c2; e[1][2] = c1; });
  con('signo-de-y', e => { e[1][1] = -b2; });
  con('signo-de-x', e => { e[1][0] = -a2; });
  return lista;
}
const equivalentes = (s1, s2) => {
  const r1 = resolver(s1), r2 = resolver(s2);
  return !!r1 && !!r2 && r1.x.equals(r2.x) && r1.y.equals(r2.y);
};
const claveSistema = eqs => textosSistema(eqs).join(' & ');

/** Tres sistemas equivocados, distintos de la buena y entre sí (por valor: ninguno tiene su solución). */
export function distractores1(eqs, rng) {
  const vistos = new Set([claveSistema(eqs)]);
  const buenos = [];
  const sol = resolver(eqs);
  // Tarea 79: tampoco vale un sistema equivocado que la solución del problema cumpla (p. ej. dos ecuaciones proporcionales).
  const laCumple = c => !!sol && c.eqs.every(e => cumple(e, sol.x, sol.y));
  for (const c of rng.barajar(candidatos1(eqs))) {
    const k = claveSistema(c.eqs);
    if (vistos.has(k) || equivalentes(c.eqs, eqs) || laCumple(c) || buenos.some(b => equivalentes(b.eqs, c.eqs) && b.id === c.id)) continue;
    const otro = resolver(c.eqs);
    if (otro && equivalentes(c.eqs, eqs)) continue;
    vistos.add(k);
    buenos.push(c);
  }
  return buenos;
}

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CONTEXTOS_IDS.filter(c => MODOS[c].includes('valida')));
    const d = generarDatos(rng, ctx, 'valida');
    const mal = distractores1(d.eqs, rng);
    if (mal.length < 3) continue;
    const opciones = rng.barajar([{ eqs: d.eqs, error: null }, ...mal.slice(0, 3).map(m => ({ eqs: m.eqs, error: m.id }))]);
    return { ej: 1, d, opciones, correcta: opciones.findIndex(o => o.error === null) };
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);
export const error1 = (it, i) => it.opciones[i].error;

// --- Ej. 2: resolver ----------------------------------------------------------------------------------

export const generar2 = sinReservados(2, rng => {
  const ctx = rng.elegir(CONTEXTOS_IDS.filter(c => MODOS[c].includes('valida')));
  return { ej: 2, d: generarDatos(rng, ctx, 'valida') };
});
export const solucion2 = it => ({ x: aFraccion(it.d.x0), y: aFraccion(it.d.y0) });

const MSG = {
  numero: P('Escribe un número en cada casilla (por ejemplo 12).', 'Type a number in each box (for example 12).'),
};
/** Lee lo tecleado: { ok, valor: Fraccion } o { ok: false, mensaje }. */
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[xy]\s*=\s*/i, '');
  const v = leerNumero(s);
  return v === null ? { ok: false, motivo: 'no-numero', mensaje: MSG.numero } : { ok: true, valor: v };
}

/** null si el par (Fracciones) es la solución; si no, el id del error con nombre o 'otro-error'. */
export function error2(it, x, y) {
  const { x: bx, y: by } = solucion2(it);
  if (x.equals(bx) && y.equals(by)) return null;
  if (x.equals(by) && y.equals(bx)) return 'valores-intercambiados';
  const c1 = cumple(it.d.eqs[0], x, y), c2 = cumple(it.d.eqs[1], x, y);
  if (c1 && !c2) return 'solo-la-primera-condicion';
  if (c2 && !c1) return 'solo-la-segunda-condicion';
  if (x.equals(bx) || y.equals(by)) return 'un-valor-bien';
  return 'otro-error';
}

// --- Ej. 3: interpretar ---------------------------------------------------------------------------------

const TIPOS3 = [['valida', 0.4], ['media', 0.2], ['negativa', 0.15], ['sin-solucion', 0.25]];
const tipo3 = rng => {
  let r = rng.azar();
  for (const [t, p] of TIPOS3) { if ((r -= p) < 0) return t; }
  return 'valida';
};

/** Pares que cumplen solo una de las dos ecuaciones (cerca de la solución): [{ x, y, id }]. */
function soloUna(d) {
  const sal = [];
  const [e1, e2] = d.eqs;
  for (const [id, e, otra] of [['solo-la-primera-condicion', e1, e2], ['solo-la-segunda-condicion', e2, e1]]) {
    const [a, b, c] = e;
    let hallado = null;
    for (let k = 1; k <= 9 && !hallado; k++) {
      for (const s of [1, -1]) {
        const x = d.x0 + s * k;
        const y = (c - a * x) / b;
        if (!Number.isInteger(y) || x < 1 || y < 1 || x > 150 || y > 150) continue;
        if (cumple(e, aFraccion(x), aFraccion(y)) && !cumple(otra, aFraccion(x), aFraccion(y))) { hallado = { x, y, id }; break; }
      }
    }
    if (hallado) sal.push(hallado);
  }
  return sal;
}

function opciones3(rng, tipo, d) {
  const ok = { k: 'imposible', error: null };
  if (tipo === 'valida') {
    const pool = [];
    if (d.x0 !== d.y0) pool.push({ k: 'par', x: d.y0, y: d.x0, error: 'valores-intercambiados' });
    for (const s of soloUna(d)) pool.push({ k: 'par', x: s.x, y: s.y, error: s.id });
    const vistos = new Set([`${d.x0},${d.y0}`]);
    const mal = pool.filter(o => { const k = `${o.x},${o.y}`; if (vistos.has(k)) return false; vistos.add(k); return !d.eqs.every(e => cumple(e, aFraccion(o.x), aFraccion(o.y))); });
    if (mal.length < 3) return null;
    return [{ k: 'par', x: d.x0, y: d.y0, error: null }, ...mal.slice(0, 3)];
  }
  if (tipo === 'media') {
    return [ok,
      { k: 'par', x: d.x0 + 0.5, y: d.y0 - 0.5, error: 'redondea' },
      { k: 'par', x: d.x0, y: d.y0, error: 'acepta-el-decimal' },
      { k: 'infinitas', error: 'infinitas-soluciones' }];
  }
  if (tipo === 'negativa') {
    return [ok,
      { k: 'par', x: d.x0, y: d.y0, error: 'acepta-el-negativo' },
      { k: 'par', x: d.x0, y: -d.y0, error: 'quita-el-signo' },
      { k: 'infinitas', error: 'infinitas-soluciones' }];
  }
  return [ok, { k: 'infinitas', error: 'infinitas-soluciones' }, { k: 'cero', error: 'solucion-cero' }, { k: 'otro-metodo', error: 'otro-metodo' }];
}

export function generar3Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const tipo = tipo3(rng);
    const ctx = rng.elegir(CONTEXTOS_IDS.filter(c => MODOS[c].includes(tipo)));
    const d = generarDatos(rng, ctx, tipo);
    const ops = opciones3(rng, tipo, d);
    if (!ops) continue;
    const opciones = rng.barajar(ops);
    return { ej: 3, tipo, d, opciones, correcta: opciones.findIndex(o => o.error === null) };
  }
  throw new Error('No sale un ítem del ej. 3');
}
export const generar3 = sinReservados(3, generar3Bruto);
export const error3 = (it, i) => it.opciones[i].error;
