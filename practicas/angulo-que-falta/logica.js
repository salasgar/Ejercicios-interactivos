// Práctica «El ángulo que falta» (PU2, tarea 259, unidad 8, paquete 1, sesión 2): generadores y comprobaciones
// PUROS, con grados enteros. Las figuras las dibuja `../_comun/geometria.js` desde los datos del ítem; la
// interfaz está en practica.js y los textos en textos.js. Pruebas: tests/practicas-angulo-que-falta.test.js.
//
// Ítem de cada ejercicio (todos llevan `figura`: las opciones de `geometria.js`, y `pide`: dónde está la x):
//   1 cruce      { tipo: 'cruce', ang, dado, pide: 'a'|'b'|'c'|'d', rel: 'opuesto'|'contiguo', respuesta, giro }
//   2 triangulo  { tipo: 'triangulo', A, B, C, x: 'A'|'B'|'C', dados: [g, g], recto, respuesta, giro, reflejo }
//   3 llano      { tipo: 'llano', angulos: [...], x: índice, dados: [...], respuesta }
//   4 paralelas  { tipo: 'paralelas', ang, dado, pide, rel: 'correspondiente'|'alterno'|'contiguo', respuesta, giro }

import { anguloValido, ERRORES_TIPICOS, huellaCaso, sumanAngulos } from '../_comun/geometria.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from './reserva.js';

const ES_VALIDO = g => anguloValido(g);
export const rangoSin90 = (min, max, margen = 5) => {
  const l = [];
  for (let g = min; g <= max; g++) if (Math.abs(g - 90) >= margen) l.push(g);
  return Object.freeze(l);
};
/** Los ángulos que se dibujan: de 20° a 160°, a 5° o más de 90° (el 90° no entra en los cruces ni en las paralelas). */
export const ANGULOS_CRUCE = rangoSin90(20, 160);
/** Entre paralelas: de 35° a 145° y a 15° o más de 90° (si no, no se distingue el agudo del obtuso). */
export const ANGULOS_PARALELAS = rangoSin90(35, 145, 15);

const giroAzar = rng => (rng.azar() < 0.25 ? 0 : rng.entero(3, 34) * 5);

// ─── Lectura de lo que teclea el alumno ────────────────────────────────────────

/** «55», «55°», «55 °», «55º»: los grados como entero, o null. */
export function leerGrados(texto) {
  const t = String(texto ?? '').trim().replace(/[\s  ]+/g, ' ').replace(/ ?[°º˚]$/, '').trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  return Number(t);
}

// ─── Ejercicio 1: dos rectas que se cortan ─────────────────────────────────────

const OPUESTO = { a: 'c', b: 'd', c: 'a', d: 'b' };
const VECINOS = { a: ['b', 'd'], b: ['a', 'c'], c: ['b', 'd'], d: ['a', 'c'] };
export const valoresCruce = ang => ({ a: ang, b: 180 - ang, c: ang, d: 180 - ang });

export function generarCruce(rng) {
  const ang = rng.elegir(ANGULOS_CRUCE);
  const val = valoresCruce(ang);
  const dadoPos = rng.elegir(['a', 'b', 'c', 'd']);
  const rel = rng.azar() < 0.5 ? 'opuesto' : 'contiguo';
  const pide = rel === 'opuesto' ? OPUESTO[dadoPos] : rng.elegir(VECINOS[dadoPos]);
  return {
    tipo: 'cruce', ang, dadoPos, pide, rel, dado: val[dadoPos], respuesta: val[pide], giro: giroAzar(rng),
    figura: { angulo: ang, rotulos: { [dadoPos]: true, [pide]: 'x' } },
  };
}
export const claveCruce = it => `c|${it.dado}|${it.rel}`;
/** Los candidatos con nombre para el ítem, [id, …args]: la respuesta equivocada de cada uno sale de ERRORES_TIPICOS. */
export function candidatosCruce(it) {
  return it.rel === 'opuesto'
    ? [['contiguo-por-opuesto', it.dado], ['restar-de-360', it.dado], ['restar-de-90', it.dado]]
    : [['opuesto-por-contiguo', it.dado], ['restar-de-360', it.dado], ['restar-de-90', it.dado]];
}

// ─── Ejercicio 2: en el triángulo ──────────────────────────────────────────────

export function generarTriangulo(rng) {
  for (let i = 0; i < 2000; i++) {
    let angulos;
    if (rng.azar() < 1 / 3) {
      const a = rng.entero(20, 70);
      if (!ES_VALIDO(a) || !ES_VALIDO(90 - a)) continue;
      angulos = rng.barajar([90, a, 90 - a]);
    } else {
      const a = rng.entero(20, 140), b = rng.entero(20, 160 - a);
      const c = 180 - a - b;
      if (c < 20 || ![a, b, c].every(ES_VALIDO) || [a, b, c].includes(90)) continue;
      angulos = [a, b, c];
    }
    const recto = angulos.includes(90);
    const posibles = ['A', 'B', 'C'].filter((_, k) => angulos[k] !== 90);
    const x = rng.elegir(posibles);
    const [A, B, C] = angulos;
    const val = { A, B, C };
    const dados = ['A', 'B', 'C'].filter(k => k !== x).map(k => val[k]);
    return {
      tipo: 'triangulo', A, B, C, x, dados, recto, respuesta: val[x], giro: rng.azar() < 0.4 ? 0 : rng.entero(1, 71) * 5, reflejo: rng.azar() < 0.5,
      figura: { A, B, C, rotulos: Object.fromEntries(['A', 'B', 'C'].map(k => [k, k === x ? 'x' : (val[k] === 90 ? null : true)])) },
    };
  }
  throw new Error('angulo-que-falta: sin triángulo');
}
export const claveTriangulo = it => `t|${[...it.dados].sort((p, q) => p - q).join('-')}`;
export const candidatosTriangulo = it => {
  const [p, q] = it.dados;
  return [['sumar-sin-restar', p, q], ['restar-de-360', p, q], ['restar-solo-uno', p, q], ['restar-solo-uno', q, p]];
};

// ─── Ejercicio 3: en línea recta ───────────────────────────────────────────────

export function generarLlano(rng) {
  for (let i = 0; i < 2000; i++) {
    const partes = rng.azar() < 0.5 ? 2 : 3;
    let angulos;
    if (partes === 2) {
      const a = rng.entero(20, 160);
      angulos = [a, 180 - a];
    } else {
      const a = rng.entero(20, 120), b = rng.entero(20, 160 - a);
      angulos = [a, b, 180 - a - b];
    }
    if (angulos.some(g => g < 20 || g === 90 || !ES_VALIDO(g))) continue;
    const x = rng.entero(0, partes - 1);
    const dados = angulos.filter((_, k) => k !== x);
    return {
      tipo: 'llano', angulos, x, dados, respuesta: angulos[x], partes, giro: 0,
      figura: { angulos, rotulos: angulos.map((_, k) => (k === x ? 'x' : true)) },
    };
  }
  throw new Error('angulo-que-falta: sin llano');
}
export const claveLlano = it => `l|${[...it.dados].sort((p, q) => p - q).join('-')}`;
export function candidatosLlano(it) {
  const c = [['restar-de-360', ...it.dados], ['restar-de-90', ...it.dados]];
  if (it.dados.length === 1) c.push(['copiar-el-dato', it.dados[0]]);
  else { c.push(['restar-solo-uno', it.dados[0], it.dados[1]], ['restar-solo-uno', it.dados[1], it.dados[0]], ['sumar-sin-restar', ...it.dados]); }
  return c;
}

// ─── Ejercicio 4: entre paralelas ──────────────────────────────────────────────

const POS_PAR = ['ar_der', 'ar_izq', 'ab_izq', 'ab_der'];
export const valoresParalelas = ang => {
  const v = {};
  for (const c of 'SI') Object.assign(v, { [`${c}_ar_der`]: ang, [`${c}_ar_izq`]: 180 - ang, [`${c}_ab_izq`]: ang, [`${c}_ab_der`]: 180 - ang });
  return v;
};
/** Los pares (dado, pedido) de cada relación; los alternos son los internos (entre las dos paralelas). */
const ADYACENTE = { ar_der: ['ar_izq', 'ab_der'], ar_izq: ['ar_der', 'ab_izq'], ab_izq: ['ar_izq', 'ab_der'], ab_der: ['ab_izq', 'ar_der'] };
export const PARES_PARALELAS = (() => {
  const l = [];
  for (const p of POS_PAR) { l.push({ rel: 'correspondiente', dado: `S_${p}`, pide: `I_${p}` }, { rel: 'correspondiente', dado: `I_${p}`, pide: `S_${p}` }); }
  for (const [s, i] of [['ab_izq', 'ar_der'], ['ab_der', 'ar_izq']]) l.push({ rel: 'alterno', dado: `S_${s}`, pide: `I_${i}` }, { rel: 'alterno', dado: `I_${i}`, pide: `S_${s}` });
  for (const c of 'SI') for (const p of POS_PAR) for (const q of ADYACENTE[p]) l.push({ rel: 'contiguo', dado: `${c}_${p}`, pide: `${c}_${q}` });
  return Object.freeze(l);
})();

export function generarParalelas(rng) {
  const ang = rng.elegir(ANGULOS_PARALELAS);
  const val = valoresParalelas(ang);
  const rel = rng.elegir(['correspondiente', 'alterno', 'contiguo']);
  const par = rng.elegir(PARES_PARALELAS.filter(p => p.rel === rel));
  return {
    tipo: 'paralelas', ang, rel, dadoPos: par.dado, pide: par.pide, dado: val[par.dado], respuesta: val[par.pide], giro: giroAzar(rng),
    figura: { angulo: ang, rotulos: { [par.dado]: true, [par.pide]: 'x' } },
  };
}
export const claveParalelas = it => `p|${it.dado}|${it.rel}`;
export function candidatosParalelas(it) {
  return it.rel === 'contiguo'
    ? [['correspondiente-por-contiguo', it.dado], ['restar-de-90', it.dado]]
    : [['contiguo-por-correspondiente', it.dado], ['restar-de-90', it.dado]];
}

// ─── Comprobación: qué error es una respuesta ──────────────────────────────────

const CANDIDATOS = { cruce: candidatosCruce, triangulo: candidatosTriangulo, llano: candidatosLlano, paralelas: candidatosParalelas };
/** El valor de cada error con nombre del ítem: [{ valor, error }], sin lo que valga lo mismo que la respuesta. */
export function erroresDe(it) {
  const salida = [];
  for (const [id, ...args] of CANDIDATOS[it.tipo](it)) {
    const valor = ERRORES_TIPICOS[id].fn(...args);
    if (valor === null || valor === undefined || valor === it.respuesta) continue;
    if (!salida.some(s => s.valor === valor)) salida.push({ valor, error: id });
  }
  return salida;
}
/** null si es la respuesta buena; si no, el nombre del error típico o 'otro-valor'. */
export function errorGrados(it, valor) {
  if (valor === it.respuesta) return null;
  return erroresDe(it).find(e => e.valor === valor)?.error ?? 'otro-valor';
}

// ─── Casos reservados (hoja y examen del paquete) ──────────────────────────────

/** El caso del ítem como lo guardan la hoja y el examen: por valor, sin la figura ni el giro. */
export function huellaDe(it) {
  if (it.tipo === 'cruce') return huellaCaso('angulo-cruce', [it.dado, it.respuesta]);
  if (it.tipo === 'paralelas') return huellaCaso('angulo-paralelas', [it.dado, it.respuesta]);
  if (it.tipo === 'triangulo') return huellaCaso('angulo-triangulo', it.dados);
  return huellaCaso('angulo-llano', it.dados);
}
export const esReservado = it => HUELLAS_EXAMEN.has(huellaDe(it)) || CASOS_HOJA.has(huellaDe(it));

/** Generador que no saca nunca un caso reservado. */
export const sinReservados = generar => rng => {
  for (let i = 0; i < 200; i++) { const it = generar(rng); if (!esReservado(it)) return it; }
  throw new Error('angulo-que-falta: todo reservado');
};

export const comprobarSuma = it => (it.tipo === 'triangulo' ? sumanAngulos([it.A, it.B, it.C], 180) : it.tipo === 'llano' ? sumanAngulos(it.angulos, 180) : true);
