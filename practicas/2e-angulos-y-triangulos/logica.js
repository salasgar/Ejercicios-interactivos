// Práctica de 2.º «Ángulos de polígonos y triángulos» (`2e-angulos-y-triangulos`, ficha 62 del reparto P2E): lógica pura
// (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-angulos-y-triangulos.test.js`.
//
//   Ej. 1  2E-GEO-03  suma de los ángulos de un polígono o ángulo interior de un regular (un campo en grados)
//   Ej. 2  2E-GEO-05  entre cuatro tríos de longitudes, el único que (no) forma triángulo (elegir)
//   Ej. 3  2E-GEO-06  qué datos determinan un triángulo, o qué pareja de triángulos son iguales (elegir)

import * as G from '../_comun/geometria2.js';
import { leerNumero } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'suma-n-menos-1': { nombre: P('Multiplica 180° por n − 1 en vez de n − 2', 'Multiplies 180° by n − 1 instead of n − 2') },
  'criterio-al-reves': { nombre: P('Da por bueno el trío que sí forma triángulo cuando se pide el que no', 'Picks the trio that does form a triangle when asked for the one that does not') },
  'datos-insuficientes': { nombre: P('Da por suficientes unos datos a los que les falta algo', 'Takes data for enough when something is missing') },
  'misma-forma': { nombre: P('Da por iguales dos triángulos semejantes (misma forma, otro tamaño)', 'Takes two similar triangles (same shape, different size) for equal') },
  'mismo-perimetro': { nombre: P('Da por iguales dos triángulos que solo tienen el mismo perímetro', 'Takes two triangles with just the same perimeter for equal') },
  'dos-lados-iguales': { nombre: P('Da por iguales dos triángulos que solo coinciden en dos lados', 'Takes two triangles that only share two sides for equal') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? G.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'suma-con-n', 'suma-siempre-360', 'suma-n-menos-1', 'suma-por-interior', 'central-por-interior',
  'degenerado-es-triangulo', 'compara-uno-cualquiera', 'criterio-al-reves',
  'tres-angulos-determinan', 'lla-como-lal', 'datos-insuficientes', 'misma-forma', 'mismo-perimetro', 'dos-lados-iguales',
];

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.tipo}|${it.n}`;
export const clave2 = it => `2|${it.modo}|${it.opciones.map(o => [...o.lados].sort((a, b) => a - b).join(',')).sort().join('/')}`;
export const clave3 = it => (it.modo === 'datos'
  ? `3|datos|${it.opciones.map(o => `${o.tipo}:${o.v.join(',')}`).sort().join('/')}`
  : `3|iguales|${it.opciones.map(o => `${[...o.t1].sort((a, b) => a - b).join(',')}+${[...o.t2].sort((a, b) => a - b).join(',')}`).sort().join('/')}`);
const CLAVES = [null, clave1, clave2, clave3];
export const huellaDe = (ejercicio, item) => G.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Ej. 1: ángulos de un polígono ---------------------------------------------------------------

export const N_SUMA = [5, 6, 7, 8, 9, 10, 11, 12];
export const N_INTERIOR = [5, 6, 8, 9, 10, 12];

/** Lo que teclea el alumno: un número de grados (con «°» o «grados» detrás si quiere). */
export function leerGrados(texto) {
  const s = String(texto ?? '').replace(/ /g, ' ').replace(/\s*(°|º|grados|degrees|deg)\s*$/i, '').trim();
  if (!s) return null;
  const v = leerNumero(s);
  return v === null ? null : v.valor();
}

export function generar1Bruto(rng) {
  const tipo = rng.elegir(['suma', 'interior']);
  const n = rng.elegir(tipo === 'suma' ? N_SUMA : N_INTERIOR);
  return { ej: 1, tipo, n };
}
export const generar1 = sinReservados(1, generar1Bruto);

/** El valor correcto, calculado con la pieza común. */
export const solucion1 = it => (it.tipo === 'suma' ? G.sumaAngulos(it.n) : G.anguloInterior(it.n).valor());

/** Lo que salen de los errores con nombre: [{ valor, error }] distintos del correcto y entre sí. */
export function cands1(it) {
  const { n } = it, S = 180 * (n - 2), ok = solucion1(it);
  const cs = it.tipo === 'suma'
    ? [['suma-con-n', 180 * n], ['suma-siempre-360', 360], ['suma-n-menos-1', 180 * (n - 1)]]
    : [['suma-por-interior', S], ['central-por-interior', 360 / n]];
  const vistos = [ok];
  return cs.filter(([, v]) => { if (vistos.includes(v)) return false; vistos.push(v); return true; }).map(([error, valor]) => ({ valor, error }));
}

/** null si acierta; si no, el id del error o 'otro-error'. */
export function error1(it, valor) {
  if (Math.abs(valor - solucion1(it)) < 1e-9) return null;
  return cands1(it).find(c => Math.abs(c.valor - valor) < 1e-9)?.error ?? 'otro-error';
}

// --- Ej. 2: ¿se puede construir? ---------------------------------------------------------------

export const LADO_MIN = 2, LADO_MAX = 25;   // cm: tiras, varillas o palillos
const tipoTrio = l => G.trio(...l).tipo;
const clavesLados = l => [...l].sort((a, b) => a - b).join(',');

function trioDe(rng, tipo) {
  for (let i = 0; i < 200; i++) {
    const a = rng.entero(LADO_MIN, 14), b = rng.entero(a, 16);
    let c;
    if (tipo === 'triangulo') c = rng.entero(Math.max(b, b - a + 1), Math.min(a + b - 1, LADO_MAX));
    else if (tipo === 'degenerado') c = a + b;
    else c = rng.entero(a + b + 1, Math.min(a + b + 8, LADO_MAX + 5));
    if (c < b || c > LADO_MAX || c === undefined || tipoTrio([a, b, c]) !== tipo) continue;
    return rng.barajar([a, b, c]);
  }
  return null;
}

export function generar2Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const modo = rng.elegir(['forma', 'no-forma']);
    const unica = modo === 'forma' ? 'triangulo' : rng.elegir(['degenerado', 'imposible', 'imposible']);
    const vistos = new Set();
    const listas = [];
    const pedir = tipo => { const l = trioDe(rng, tipo); if (l && !vistos.has(clavesLados(l))) { vistos.add(clavesLados(l)); listas.push({ lados: l, tipo }); return true; } return false; };
    if (!pedir(unica)) continue;
    const otros = modo === 'forma'
      ? [rng.elegir(['degenerado', 'imposible']), rng.elegir(['degenerado', 'imposible', 'imposible']), 'imposible']
      : ['triangulo', 'triangulo', 'triangulo'];
    if (modo === 'forma' && !otros.includes('degenerado') && rng.azar() < 0.6) otros[2] = 'degenerado';
    if (!otros.every(pedir)) continue;
    const opciones = rng.barajar(listas);
    return { ej: 2, modo, opciones, correcta: opciones.findIndex(o => o.tipo === unica), unidad: 'cm' };
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

/** null si acierta; si no, el id del error. */
export function error2(it, i) {
  if (i === it.correcta) return null;
  if (it.modo === 'no-forma') return 'criterio-al-reves';
  return it.opciones[i].tipo === 'degenerado' ? 'degenerado-es-triangulo' : 'compara-uno-cualquiera';
}

// --- Ej. 3: qué datos determinan un triángulo / triángulos iguales -------------------------------------

export const TIPOS_BUENOS = ['LLL', 'LAL', 'LA2'];
export const TIPOS_MALOS = ['AAA', 'LLA2', 'LL', 'AA', 'LA'];
const ERROR_DE_TIPO = { AAA: 'tres-angulos-determinan', LLA2: 'lla-como-lal', LL: 'datos-insuficientes', AA: 'datos-insuficientes', LA: 'datos-insuficientes' };

/** Los datos numéricos de cada tipo y lo que dice la pieza común de ellos (el segundo camino de los tests). */
export function datosDeTipo(tipo, rng) {
  switch (tipo) {
    case 'LLL': {
      for (;;) {
        const v = [rng.entero(3, 14), rng.entero(3, 14), rng.entero(3, 14)];
        if (tipoTrio(v) === 'triangulo') return { tipo, v, datos: { a: v[0], b: v[1], c: v[2] } };
      }
    }
    case 'LAL': { const v = [rng.entero(3, 14), rng.entero(3, 14), rng.entero(30, 120)]; return { tipo, v, datos: { a: v[0], b: v[1], C: v[2] } }; }
    case 'LA2': { const A = rng.entero(30, 80), B = rng.entero(30, 80); const v = [rng.entero(3, 14), A, B]; return { tipo, v, datos: { c: v[0], A, B } }; }
    case 'AAA': { const A = rng.entero(30, 80), B = rng.entero(30, 80); const v = [A, B, 180 - A - B]; return { tipo, v, datos: { A: v[0], B: v[1], C: v[2] } }; }
    case 'LLA2': {
      for (;;) {
        const y = rng.entero(6, 15), x = rng.entero(4, y - 1), ang = rng.entero(25, 60);
        const r = G.determinaTriangulo({ a: x, b: y, A: ang });
        if (r.criterio === 'LLA' && r.existe && !r.determina && !r.dudoso) return { tipo, v: [x, y, ang], datos: { a: x, b: y, A: ang } };
      }
    }
    case 'LL': return { tipo, v: [rng.entero(3, 14), rng.entero(3, 14)], datos: { a: 0, b: 0 } };
    case 'AA': { const v = [rng.entero(30, 80), rng.entero(30, 80)]; return { tipo, v, datos: { A: v[0], B: v[1] } }; }
    case 'LA': return { tipo, v: [rng.entero(3, 14), rng.entero(30, 120)], datos: { a: 0, A: 0 } };
    default: throw new Error(`tipo ${tipo}`);
  }
}

/** ¿Determinan esos datos un único triángulo? Segundo camino, con la pieza común. */
export function determina(o) {
  const [x, y, z] = o.v;
  switch (o.tipo) {
    case 'LLL': return G.determinaTriangulo({ a: x, b: y, c: z }).determina;
    case 'LAL': return G.determinaTriangulo({ a: x, b: y, C: z }).determina;
    case 'LA2': return G.determinaTriangulo({ c: x, A: y, B: z }).determina;
    case 'AAA': return G.determinaTriangulo({ A: x, B: y, C: z }).determina;
    case 'LLA2': return G.determinaTriangulo({ a: x, b: y, A: z }).determina;
    case 'LL': return G.determinaTriangulo({ a: x, b: y }).determina;
    case 'AA': return G.determinaTriangulo({ A: x, B: y }).determina;
    case 'LA': return G.determinaTriangulo({ a: x, A: y }).determina;
    default: throw new Error(o.tipo);
  }
}

function generar3Datos(rng) {
  const bueno = datosDeTipo(rng.elegir(TIPOS_BUENOS), rng);
  const malos = rng.barajar(TIPOS_MALOS).slice(0, 3).map(t => datosDeTipo(t, rng));
  const opciones = rng.barajar([bueno, ...malos]);
  return { ej: 3, modo: 'datos', opciones, correcta: opciones.findIndex(o => o === bueno), unidad: 'cm' };
}

function trianguloValido(rng, max = 12) {
  for (;;) {
    const t = [rng.entero(3, max), rng.entero(3, max), rng.entero(3, max)];
    if (tipoTrio(t) === 'triangulo' && new Set(t).size === 3) return t;
  }
}
const perim = t => t[0] + t[1] + t[2];
const mismoPerimetro = (rng, base) => {
  for (let i = 0; i < 400; i++) {
    const t = trianguloValido(rng, 16);
    if (perim(t) === perim(base) && clavesLados(t) !== clavesLados(base)) return t;
  }
  return null;
};

function generar3Iguales(rng) {
  for (let i = 0; i < 500; i++) {
    const base = trianguloValido(rng, 12);
    const permutado = () => rng.barajar(base);
    const dosLados = (() => {
      const k = rng.entero(0, 2), d = rng.elegir([-2, -1, 1, 2]);
      const t = base.map((x, j) => (j === k ? x + d : x));
      return t.every(x => x >= 1) && tipoTrio(t) === 'triangulo' && clavesLados(t) !== clavesLados(base) ? t : null;
    })();
    const perimetro = mismoPerimetro(rng, base);
    if (!dosLados || !perimetro) continue;
    const doble = base.map(x => 2 * x);
    const opciones = rng.barajar([
      { t1: base, t2: permutado(), iguales: true, error: null },
      { t1: base, t2: rng.barajar(dosLados), iguales: false, error: 'dos-lados-iguales' },
      { t1: base, t2: rng.barajar(doble), iguales: false, error: 'misma-forma' },
      { t1: base, t2: rng.barajar(perimetro), iguales: false, error: 'mismo-perimetro' },
    ]);
    if (opciones.some(o => o.iguales !== G.sonIguales(o.t1, o.t2))) continue;
    return { ej: 3, modo: 'iguales', opciones, correcta: opciones.findIndex(o => o.iguales), unidad: 'cm' };
  }
  throw new Error('No sale un ítem del ej. 3 (iguales)');
}

export function generar3Bruto(rng) { return rng.azar() < 0.55 ? generar3Datos(rng) : generar3Iguales(rng); }
export const generar3 = sinReservados(3, generar3Bruto);

/** null si acierta; si no, el id del error. */
export function error3(it, i) {
  if (i === it.correcta) return null;
  return it.modo === 'datos' ? ERROR_DE_TIPO[it.opciones[i].tipo] : it.opciones[i].error;
}
