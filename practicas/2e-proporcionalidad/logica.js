// Práctica de 2.º «Problemas de proporcionalidad» (`2e-proporcionalidad`, ficha 22 del reparto P2E): lógica pura (sin DOM
// ni red), probada por fuerza bruta en `tests/practicas-2e-proporcionalidad.test.js`. Los generadores devuelven DATOS
// (enteros); los textos los pone `textos.js`. Los valores de los errores son racionales { n, d } con enteros.
//
//   Ej. 1  directa: a → b, c → x. Cada contexto declara las cantidades posibles y la tasa creíble (b por unidad de a):
//            naranjas 1-3 €/kg · entradas de cine 4-14 € · trabajo 8-20 €/h · harina 50-125 g/persona ·
//            grifo 5-15 L/min · coche 4-9 L/100 km · atleta 1,5-3,3 min/vuelta (90-200 s, regla de Juan Luis del 16-10)
//   Ej. 2  inversa: a → b, c → x con a · b = c · x. Cotas: obreros 2-12 (2-40 días) · grifos 2-10 (1-24 h) ·
//            amigos 2-12 (5-120 €, regalo ≤ 300 €) · velocidad 40-120 km/h (1-12 h, viaje ≤ 1000 km) · lectura 5-60 págs/día (2-30 días, libro ≤ 600) ·
//            pienso 5-60 vacas (2-40 días)
//   Ej. 3  compuesta: dos magnitudes, cada una directa o inversa respecto a la incógnita; respuesta entera y creíble
//            en la situación de antes y en la de después (zanja 3-10 m por obrero y día, obra 2-40 días,
//            impresoras 10-40 págs/min, pienso 15-25 kg por vaca y día, embotelladora 100-300 botellas/máquina y hora)
//   Ej. 4  el método: directa, inversa, compuesta, porcentaje, reparto o escala; cuatro opciones, solo una es el nombre.
//            Si el problema es de porcentaje, reparto o escala NO se ofrece «directa» (también se resolvería con ella).

import { huella } from '../_comun/proporcion.js';
import { deTexto } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'inversa-en-directa': {
    nombre: { es: 'Ha multiplicado los datos en un problema directo', en: 'Multiplied the data in a direct problem' },
  },
  'directa-en-inversa': {
    nombre: { es: 'Ha usado la regla de tres directa en un problema inverso', en: 'Used the direct rule of three in an inverse problem' },
  },
  'suma-lo-mismo': {
    nombre: { es: 'Ha sumado la misma cantidad en vez de multiplicar', en: 'Added the same amount instead of multiplying' },
  },
  'compensa-con-la-resta': {
    nombre: { es: 'Ha restado lo que la otra cantidad sube', en: 'Subtracted what the other amount goes up by' },
  },
  'producto-sin-dividir': {
    nombre: { es: 'Ha multiplicado los datos y no ha dividido', en: 'Multiplied the data and did not divide' },
  },
  'cociente-al-reves': {
    nombre: { es: 'Ha dividido al revés', en: 'Divided the wrong way round' },
  },
  'olvida-dividir': {
    nombre: { es: 'Se ha quedado en el producto y no ha dividido entre la nueva cantidad', en: 'Stopped at the product and did not divide by the new amount' },
  },
  'todas-directas': {
    nombre: { es: 'Ha tratado todas las magnitudes como directas', en: 'Treated every magnitude as direct' },
  },
  'todas-inversas': {
    nombre: { es: 'Ha tratado todas las magnitudes como inversas', en: 'Treated every magnitude as inverse' },
  },
  'olvida-una-magnitud': {
    nombre: { es: 'Solo ha tenido en cuenta una de las dos magnitudes', en: 'Only took one of the two magnitudes into account' },
  },
};

export const METODOS = Object.freeze(['directa', 'inversa', 'compuesta', 'porcentaje', 'reparto', 'escala']);
export const NOMBRE_METODO = {
  directa: { es: 'proporcionalidad directa', en: 'direct proportion' },
  inversa: { es: 'proporcionalidad inversa', en: 'inverse proportion' },
  compuesta: { es: 'proporcionalidad compuesta', en: 'compound proportion' },
  porcentaje: { es: 'porcentaje', en: 'percentage' },
  reparto: { es: 'reparto proporcional', en: 'proportional sharing' },
  escala: { es: 'escala', en: 'scale' },
};
export const errorMetodo = (real, elegido) => `metodo-${real}-por-${elegido}`;
for (const real of METODOS) {
  for (const otro of METODOS) {
    if (real === otro) continue;
    ERRORES_PROPIOS[errorMetodo(real, otro)] = {
      nombre: {
        es: `Ha tomado un problema de ${NOMBRE_METODO[real].es} por uno de ${NOMBRE_METODO[otro].es}`,
        en: `Took a problem of ${NOMBRE_METODO[real].en} for one of ${NOMBRE_METODO[otro].en}`,
      },
    };
  }
}

// --- Racionales con enteros -------------------------------------------------------------

const rac = (n, d = 1) => ({ n, d });
/** ¿El decimal `v` (lo que tecleó el alumno) vale n/d? */
export const igualA = (v, r) => v.m * r.d === r.n * 10 ** v.k;
const mismoRac = (x, y) => x.n * y.d === y.n * x.d;
export const comoDecimal = r => {
  for (let k = 0; k <= 6; k++) if ((r.n * 10 ** k) % r.d === 0) return { m: (r.n * 10 ** k) / r.d, k };
  return null;
};
function depurar(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (!c || c.d === 0 || c.n <= 0 || mismoRac(c, buena) || salida.some(s => mismoRac(s, c))) continue;
    salida.push(c);
  }
  return salida;
}
function clasificar(v, buena, errores) {
  if (igualA(v, buena)) return null;
  return errores.find(e => igualA(v, e))?.id ?? 'otro-error';
}
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const rango = (a, b, paso = 1) => { const r = []; for (let x = a; x <= b; x += paso) r.push(x); return r; };

/**
 * Tarea 77: lo que teclea el alumno, como Decimal (o null). Los espacios son separadores de miles («43 750»). «1.200» o
 * «1,200» se leen como decimal (1,2), salvo que así fallen y como miles (1200) acierten: entonces es el separador de miles
 * (como hizo la 76 en 2e-problemas-fracciones). `errorDe(it, v)` es el del ejercicio: null si v es la buena.
 */
export function leerRespuesta(texto, it, errorDe) {
  const t = String(texto ?? '').trim().replace(/[\s\u00a0\u202f]+/g, '');
  const v = deTexto(t);
  if (/^\d{1,3}([.,]\d{3})+$/.test(t) && (v === null || errorDe(it, v) !== null)) {
    const w = deTexto(t.replace(/[.,]/g, ''));
    if (v === null || errorDe(it, w) === null) return w;
  }
  return v;
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `${it.ctx}|${it.a}|${it.b}|${it.c}`;
export const clave2 = clave1;
export const clave3 = it => `${it.ctx}|${it.u0}|${it.d1.join('/')}|${it.d2.join('/')}`;
export const clave4 = it => `${it.metodo}|${Object.values(it.sub).join(',')}`;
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

// --- Ejercicio 1: directa ------------------------------------------------------------------
// `per`: la tasa se mide por `per` unidades de a (coche: litros por 100 km). `r`: tasa mínima y máxima.

export const DIRECTAS = {
  fruta: { xs: rango(2, 15), per: 1, r: [1, 3] },
  entradas: { xs: rango(2, 15), per: 1, r: [4, 14] },
  trabajo: { xs: rango(2, 12), per: 1, r: [8, 20] },
  receta: { xs: rango(2, 12), per: 1, r: [50, 125] },
  grifo: { xs: rango(2, 30), per: 1, r: [5, 15] },
  coche: { xs: rango(50, 600, 10), per: 100, r: [4, 9] },
  vueltas: { xs: rango(2, 20), per: 1, r: [1.5, 3.3] },
};
/** El dato que se pide: b · c : a, entero. */
export const respuestaDirecta = it => (it.b * it.c) / it.a;
export const tasaDirecta = (it, v = it.b, x = it.a) => (v * DIRECTAS[it.ctx].per) / x;

export function baseDirecta(rng, ctx = rng.elegir(Object.keys(DIRECTAS))) {
  const C = DIRECTAS[ctx];
  for (let i = 0; i < 20000; i++) {
    const a = rng.elegir(C.xs), c = rng.elegir(C.xs);
    if (a === c) continue;
    const lo = Math.ceil((C.r[0] * a) / C.per), hi = Math.floor((C.r[1] * a) / C.per);
    const g = a / mcd(a, c);
    const k0 = Math.ceil(lo / g), k1 = Math.floor(hi / g);
    if (k0 > k1) continue;
    return { ctx, a, b: g * rng.entero(k0, k1), c };
  }
  throw new Error('No se encuentra un problema directo válido');
}

export function erroresDirecta(it) {
  const { a, b, c } = it;
  return depurar([
    { id: 'inversa-en-directa', ...rac(a * b, c) },
    { id: 'suma-lo-mismo', ...rac(b + c - a) },
    { id: 'producto-sin-dividir', ...rac(b * c) },
    { id: 'cociente-al-reves', ...rac(a * c, b) },
  ], rac(respuestaDirecta(it)));
}
export const generarDirecta = sinReservados(1, rng => {
  for (let i = 0; i < 200; i++) { const it = baseDirecta(rng); if (erroresDirecta(it).length >= 2) return it; }
  throw new Error('No se encuentra un problema directo con errores');
});
export const errorDirecta = (it, v) => clasificar(v, rac(respuestaDirecta(it)), erroresDirecta(it));

// --- Ejercicio 2: inversa ------------------------------------------------------------------

export const INVERSAS = {
  obreros: { xs: rango(2, 12), bs: rango(2, 40), y: [2, 40] },
  grifos: { xs: rango(2, 10), bs: rango(1, 24), y: [1, 24] },
  amigos: { xs: rango(2, 12), bs: rango(5, 120), y: [5, 120], pmax: 300 },
  velocidad: { xs: rango(40, 120, 10), bs: rango(1, 12), y: [1, 12], pmax: 1000 },
  paginas: { xs: rango(5, 60, 5), bs: rango(2, 30), y: [2, 30], pmax: 600 },
  pienso: { xs: rango(5, 60, 5), bs: rango(2, 40), y: [2, 40] },
};
/** El dato que se pide: a · b : c, entero. */
export const respuestaInversa = it => (it.a * it.b) / it.c;

export function baseInversa(rng, ctx = rng.elegir(Object.keys(INVERSAS))) {
  const C = INVERSAS[ctx];
  for (let i = 0; i < 20000; i++) {
    const a = rng.elegir(C.xs), c = rng.elegir(C.xs), b = rng.elegir(C.bs);
    if (a === c || (a * b) % c) continue;
    const x = (a * b) / c;
    if (x < C.y[0] || x > C.y[1] || (C.pmax && a * b > C.pmax)) continue;
    return { ctx, a, b, c };
  }
  throw new Error('No se encuentra un problema inverso válido');
}

export function erroresInversa(it) {
  const { a, b, c } = it;
  return depurar([
    { id: 'directa-en-inversa', ...rac(b * c, a) },
    { id: 'compensa-con-la-resta', ...rac(b - (c - a)) },
    { id: 'olvida-dividir', ...rac(a * b) },
    { id: 'cociente-al-reves', ...rac(a * c, b) },
  ], rac(respuestaInversa(it)));
}
export const generarInversa = sinReservados(2, rng => {
  for (let i = 0; i < 200; i++) { const it = baseInversa(rng); if (erroresInversa(it).length >= 2) return it; }
  throw new Error('No se encuentra un problema inverso con errores');
});
export const errorInversa = (it, v) => clasificar(v, rac(respuestaInversa(it)), erroresInversa(it));

// --- Ejercicio 3: compuesta ----------------------------------------------------------------
// `rel`: cómo depende la incógnita de cada magnitud. `cota(u, x1, x2)` se comprueba en la situación de antes y en la de después.

export const COMPUESTAS = {
  zanja: {
    rel: ['directa', 'directa'], v1: rango(2, 12), v2: rango(2, 12), u: rango(20, 1000),
    cota: (u, x, y) => u >= 3 * x * y && u <= 10 * x * y && u <= 1200,
  },
  obra: {
    rel: ['inversa', 'inversa'], v1: rango(2, 12), v2: rango(3, 10), u: rango(2, 40),
    cota: u => u >= 2 && u <= 40,
  },
  impresoras: {
    rel: ['directa', 'directa'], v1: rango(2, 8), v2: rango(5, 60, 5), u: rango(100, 5000, 50),
    cota: (u, x, y) => u >= 10 * x * y && u <= 40 * x * y && u <= 6000,
  },
  pienso: {
    rel: ['inversa', 'directa'], v1: rango(5, 40, 5), v2: rango(600, 3000, 100), u: rango(2, 60),
    cota: (u, vacas, kg) => u >= 2 && u <= 60 && kg >= 15 * vacas * u && kg <= 25 * vacas * u,
  },
  embotellado: {
    rel: ['inversa', 'directa'], v1: rango(2, 8), v2: rango(200, 3000, 100), u: rango(1, 12),
    cota: (u, maq, bot) => u >= 1 && u <= 12 && bot >= 100 * maq * u && bot <= 300 * maq * u,
  },
};
const razon = (rel, b, a) => (rel === 'directa' ? rac(a, b) : rac(b, a));
/** d1 = [antes, después] de la primera magnitud, d2 = de la segunda; u0 = la incógnita «antes». */
export const numDen = it => {
  const [r1, r2] = COMPUESTAS[it.ctx].rel;
  const f1 = razon(r1, it.d1[0], it.d1[1]), f2 = razon(r2, it.d2[0], it.d2[1]);
  return { n: f1.n * f2.n, d: f1.d * f2.d };
};
export const respuestaCompuesta = it => { const { n, d } = numDen(it); return (it.u0 * n) / d; };

export function baseCompuesta(rng, ctx = rng.elegir(Object.keys(COMPUESTAS))) {
  const C = COMPUESTAS[ctx];
  for (let i = 0; i < 100000; i++) {
    const d1 = [rng.elegir(C.v1), rng.elegir(C.v1)], d2 = [rng.elegir(C.v2), rng.elegir(C.v2)];
    if (d1[0] === d1[1] || d2[0] === d2[1]) continue;
    const u0 = rng.elegir(C.u);
    const it = { ctx, u0, d1, d2 };
    const { n, d } = numDen(it);
    if ((u0 * n) % d) continue;
    if (!C.cota(u0, d1[0], d2[0]) || !C.cota((u0 * n) / d, d1[1], d2[1])) continue;
    return it;
  }
  throw new Error(`No se encuentra un problema compuesto válido (${ctx})`);
}

export function erroresCompuesta(it) {
  const [r1, r2] = COMPUESTAS[it.ctx].rel;
  const f = (rel, b, a) => razon(rel, b, a);
  const dir1 = f('directa', ...it.d1), dir2 = f('directa', ...it.d2), inv1 = f('inversa', ...it.d1), inv2 = f('inversa', ...it.d2);
  const real1 = f(r1, ...it.d1), real2 = f(r2, ...it.d2);
  const u = it.u0;
  return depurar([
    { id: 'todas-directas', ...rac(u * dir1.n * dir2.n, dir1.d * dir2.d) },
    { id: 'todas-inversas', ...rac(u * inv1.n * inv2.n, inv1.d * inv2.d) },
    { id: 'olvida-una-magnitud', ...rac(u * real1.n, real1.d) },
    { id: 'olvida-una-magnitud', ...rac(u * real2.n, real2.d) },
  ], rac(respuestaCompuesta(it)));
}
export const generarCompuesta = sinReservados(3, rng => {
  for (let i = 0; i < 200; i++) { const it = baseCompuesta(rng); if (erroresCompuesta(it).length >= 2) return it; }
  throw new Error('No se encuentra un problema compuesto con errores');
});
export const errorCompuesta = (it, v) => clasificar(v, rac(respuestaCompuesta(it)), erroresCompuesta(it));

// --- Ejercicio 4: ¿qué método? -------------------------------------------------------------------------

export const PORCENTAJES = {
  descuento: { precios: [20, 40, 50, 60, 80, 100, 120, 150, 200], rs: [10, 15, 20, 25, 30, 40, 50] },
  alumnos: { ns: rango(200, 1000, 50), rs: rango(5, 60, 5) },
  acierto: { ts: [20, 25, 40, 50, 80, 100] },
};
export const REPARTOS = {
  loteria: { xs: rango(5, 50, 5), ms: rango(5, 30) },
  hermanos: { es: rango(5, 18), ms: rango(2, 15) },
  socios: { xs: rango(100, 900, 100), ks: [25, 50, 75, 100, 150] },
};
export const ESCALAS = {
  mapa: { combos: [[100000, rango(2, 20)], [200000, rango(2, 15)], [500000, rango(2, 15)], [1000000, rango(2, 15)]] },
  plano: { combos: [[50, rango(4, 12)], [100, rango(2, 8)], [200, rango(2, 4)]] },
  maqueta: { combos: [[100, rango(10, 60)], [200, rango(10, 50)], [500, rango(10, 30)]] },
};

function subPorcentaje(rng) {
  const tpl = rng.elegir(Object.keys(PORCENTAJES)), C = PORCENTAJES[tpl];
  if (tpl === 'descuento' || tpl === 'alumnos') {
    for (let i = 0; i < 1000; i++) {
      const x = rng.elegir(tpl === 'descuento' ? C.precios : C.ns), r = rng.elegir(C.rs);
      if ((x * r) % 100 === 0) return tpl === 'descuento' ? { tpl, p: x, r } : { tpl, n: x, r };
    }
    throw new Error('sin ítem de porcentaje');
  }
  for (let i = 0; i < 1000; i++) {
    const t = rng.elegir(C.ts), a = rng.entero(Math.ceil(0.3 * t), t - 1);
    if ((a * 100) % t === 0) return { tpl, a, t };
  }
  throw new Error('sin ítem de porcentaje');
}
function subReparto(rng) {
  const tpl = rng.elegir(Object.keys(REPARTOS)), C = REPARTOS[tpl];
  if (tpl === 'hermanos') {
    const e = rng.barajar(C.es).slice(0, 2).sort((p, q) => p - q);
    return { tpl, e1: e[0], e2: e[1], T: (e[0] + e[1]) * rng.elegir(C.ms) };
  }
  const x = rng.barajar(C.xs).slice(0, 3).sort((p, q) => p - q);
  const T = tpl === 'loteria' ? (x[0] + x[1] + x[2]) * rng.elegir(C.ms) : ((x[0] + x[1] + x[2]) / 100) * rng.elegir(C.ks);
  return { tpl, x: x[0], y: x[1], z: x[2], T };
}
function subEscala(rng) {
  const tpl = rng.elegir(Object.keys(ESCALAS));
  const [E, ds] = rng.elegir(ESCALAS[tpl].combos);
  return { tpl, E, d: rng.elegir(ds) };
}

/** Los métodos que se pueden ofrecer como distractor: porcentaje, reparto y escala se resuelven también como directa. */
export const distractoresPosibles = metodo => METODOS.filter(m => m !== metodo
  && !(m === 'directa' && ['porcentaje', 'reparto', 'escala'].includes(metodo)));

export const generarMetodo = sinReservados(4, rng => {
  const metodo = rng.elegir(METODOS);
  let sub;
  if (metodo === 'directa') sub = generarDirecta(rng);
  else if (metodo === 'inversa') sub = baseInversa(rng);
  else if (metodo === 'compuesta') sub = generarCompuesta(rng);
  else if (metodo === 'porcentaje') sub = subPorcentaje(rng);
  else if (metodo === 'reparto') sub = subReparto(rng);
  else sub = subEscala(rng);
  const opciones = rng.barajar([metodo, ...rng.barajar(distractoresPosibles(metodo)).slice(0, 3)]);
  return { metodo, sub, opciones };
});
export const errorMetodoElegido = (it, elegido) => (elegido === it.metodo ? null : errorMetodo(it.metodo, elegido));

export { mcd };
