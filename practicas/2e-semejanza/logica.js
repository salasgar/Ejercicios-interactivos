// Práctica de 2.º «Semejanza y Tales» (`2e-semejanza`, ficha 41 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-semejanza.test.js`. Números exactos (Fraccion).
//
//   Ej. 1  2E-GEO-19  la razón de semejanza de dos figuras (un campo: entero, decimal o fracción)
//   Ej. 2  2E-GEO-20  el lado que falta en dos figuras semejantes (un campo con unidad)
//   Ej. 3  2E-GEO-21  Tales: dos rectas cortadas por paralelas y triángulos en posición de Tales (un campo con unidad)
//   Ej. 4  2E-GEO-22  sombras, planos, mapas, maquetas y fotos (un campo con unidad)
//   Ej. 5  2E-GEO-23  perímetros (razón k) y áreas (razón k²) de figuras semejantes (un campo)
//
// Todas las respuestas son exactas y con a lo sumo dos decimales (las razones, como número o como fracción).

import * as G from '../_comun/geometria2.js';
import { leerNumero } from '../_comun/polinomios.js';
import { numeroATexto } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const Q = x => G.exacto(x);
const M = (...xs) => xs.map(Q).reduce((s, x) => s.multiplicar(x).simplificar());
const S = (...xs) => xs.map(Q).reduce((s, x) => s.sumar(x).simplificar());
const D = (a, b) => Q(a).dividir(Q(b)).simplificar();
const igual = (a, b) => Q(a).equals(Q(b));
const den = x => Number(Q(x).simplificar().den);
/** ¿Tiene x a lo sumo `n` decimales exactos? */
const decimalesHasta = (x, n) => 10 ** n % den(x) === 0;
const dosDecimales = x => decimalesHasta(x, 2);
const unDecimal = x => decimalesHasta(x, 1);
const abs = x => (Q(x).num < 0 ? M(-1, x) : Q(x));

export const txt = (x, idioma = 'es') => numeroATexto(Q(x), idioma);
export const medida = (x, unidad, idioma = 'es') => G.medidaTexto(Q(x), unidad, idioma);
export const cuad = u => `${u}²`;

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'razon-restando': { nombre: P('Resta los lados en vez de dividirlos', 'Subtracts the sides instead of dividing them') },
  'lado-del-otro': { nombre: P('Da el lado de la otra figura', 'Gives the side of the other shape') },
  'tramo-por-lado': { nombre: P('Usa el tramo B′B como si fuera AB', 'Uses the piece B′B as if it were AB') },
  'cuadrado-por-dos': { nombre: P('Hace k² como 2 · k', 'Does k² as 2 · k') },
  'escala-al-reves': { nombre: P('Divide por la escala en vez de multiplicar', 'Divides by the scale instead of multiplying') },
  'escala-sin-cambiar-unidad': { nombre: P('No cambia de unidad después de usar la escala', 'Does not change the unit after using the scale') },
  'escala-una-vez': { nombre: P('Aplica la escala solo una vez al área', 'Applies the scale only once to the area') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? G.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'razon-al-reves', 'proporcion-al-reves', 'sumar-la-diferencia', 'razon-k-en-areas', 'razon-k2-en-perimetros', 'tales-cruzado',
  'razon-restando', 'lado-del-otro', 'tramo-por-lado', 'cuadrado-por-dos', 'escala-al-reves', 'escala-sin-cambiar-unidad', 'escala-una-vez',
];

// --- Lectura de lo que teclea el alumno ---------------------------------------------------

/** { ok: false } | { ok: true, valor: Fraccion }. `unidad`: la del campo (cm, cm², m…); sin unidad, solo el número o la fracción. */
export function leerRespuesta(texto, unidad = null, cuadrada = false) {
  let s = String(texto ?? '').replace(/ /g, ' ').trim();
  if (unidad) {
    const re = cuadrada ? `${unidad.replace(/²$/, '')}\\s*(?:²|\\^2|2)` : unidad;
    s = s.replace(new RegExp(`\\s*${re}\\s*$`, 'i'), '').trim();
  }
  if (!s) return { ok: false };
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `cands`: [{ valor, error }]. */
export function clasificar(lectura, correcta, cands) {
  const v = lectura.valor;
  if (igual(v, correcta)) return null;
  return cands.find(c => igual(c.valor, v))?.error ?? 'otro-error';
}

/** Candidatos propios: [[id, valor]] sin lo que valga lo mismo que la correcta ni dos iguales. */
function propios(lista, correcta, ya = []) {
  const vistos = [correcta, ...ya.map(c => c.valor)];
  const salida = [];
  for (const [error, valor] of lista) {
    if (valor === null || valor === undefined || Q(valor).num <= 0 || vistos.some(v => igual(v, valor))) continue;
    vistos.push(valor);
    salida.push({ valor, error });
  }
  return salida;
}

// --- Casos reservados -------------------------------------------------------------------

const ldos = it => (it.forma === 'triangulo' ? `t${it.lados.join('-')}` : `r${it.base}x${it.altura}`);
export const clave1 = it => `1|${ldos(it)}|${txt(it.k)}|${it.j}|${it.sentido}`;
export const clave2 = it => `2|${ldos(it)}|${txt(it.k)}|${it.i}${it.j}|${it.donde}`;
export const clave3 = it => (it.variante === 'rectas'
  ? `3|rectas|${[it.a1, it.a2, it.b1, it.b2].map(x => txt(x)).join(',')}|${it.x}|${it.unidad}`
  : `3|${it.variante}|${it.p}-${it.t}-${it.b}-${it.AC}|${it.unidad}`);
export const clave4 = it => `4|${it.ctx}|${it.caso.pregunta}|${Object.keys(it.caso.datos).sort().map(k => `${k}=${txt(it.caso.datos[k].valor)}`).join(',')}|${it.caso.escala ?? '-'}`;
export const clave5 = it => (it.tipo.startsWith('razon')
  ? `5|${it.tipo}|${ldos(it)}|${txt(it.k)}|${it.j}`
  : it.tipo === 'superficie'
    ? `5|superficie|${it.caso.escala}|${txt(it.caso.datos.l1.valor)}|${txt(it.caso.datos.l2.valor)}`
    : `5|${it.tipo}|${txt(it.valor)}|${txt(it.k)}|${it.unidad}`);
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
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

// --- Piezas comunes a los ejercicios 1, 2 y 5: dos figuras semejantes ----------------------------

// Triángulos (lados a, b, c = BC, CA, AB) sin sobrar ni faltar nada: ninguno más de 2 veces otro.
const TRIANGULOS = [[3, 4, 5], [4, 5, 6], [5, 6, 7], [6, 8, 10], [6, 7, 9], [4, 6, 8], [5, 7, 9], [8, 10, 12], [5, 5, 6], [6, 9, 12], [7, 8, 10], [6, 10, 12], [9, 12, 15]];
const RAZONES = ['1/2', '2/3', '3/4', '3/2', '2', '5/2', '3', '4/3', '5/4', '1/3', '4', '1/4', '2/5'].map(Q);
const RAZONES_ENTERAS = ['1/2', '3/2', '2', '5/2', '3', '4', '1/3'].map(Q);

/** Los lados del original en el orden en que los rotula `G.semejantes` (AB, BC, CA; o AB, BC, CD, DA). */
export const ladosOrig = it => (it.forma === 'triangulo' ? [it.lados[2], it.lados[0], it.lados[1]] : [it.base, it.altura, it.base, it.altura]).map(Q);

function figuraBase(rng) {
  if (rng.azar() < 0.55) return { forma: 'triangulo', lados: rng.elegir(TRIANGULOS) };
  for (let i = 0; i < 100; i++) {
    const base = rng.entero(3, 12), altura = rng.entero(3, 12);
    if (base !== altura && Math.max(base, altura) / Math.min(base, altura) <= 2.5) return { forma: 'rectangulo', base, altura };
  }
  return { forma: 'rectangulo', base: 8, altura: 5 };
}

// --- Ej. 1: la razón -----------------------------------------------------------------------------------------------

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const f = figuraBase(rng), k = rng.elegir(RAZONES), j = rng.entero(0, f.forma === 'triangulo' ? 2 : 1);
    const it = { ej: 1, ...f, k, j, sentido: rng.azar() < 0.7 ? 'copia' : 'original', unidad: 'cm' };
    if (!unDecimal(M(ladosOrig(it)[j], k))) continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);

export const ladoCopia = (it, j) => M(ladosOrig(it)[j], it.k);
export const resultado1 = it => (it.sentido === 'copia' ? Q(it.k) : D(1, it.k));
export function cands1(it) {
  const o = ladosOrig(it)[it.j], c = ladoCopia(it, it.j), res = resultado1(it);
  const fila = it.sentido === 'copia' ? [['razon-al-reves', o, c]] : [['razon-al-reves', c, o]];
  const malos = G.distractores(fila, res);
  return [...malos, ...propios([['razon-restando', abs(S(c, M(-1, o)))]], res, malos)];
}
export function error1(it, lectura) { return clasificar(lectura, resultado1(it), cands1(it)); }

// --- Ej. 2: el lado que falta ----------------------------------------------------------------------------------------

export function generar2Bruto(rng) {
  for (let i = 0; i < 1000; i++) {
    const f = figuraBase(rng), n = f.forma === 'triangulo' ? 3 : 2;
    const idx = rng.barajar([...Array(n).keys()]), [a, b] = idx, k = rng.elegir(RAZONES);
    const it = { ej: 2, ...f, k, i: a, j: b, donde: rng.azar() < 0.6 ? 'copia' : 'original', unidad: 'cm' };
    const L = ladosOrig(it), oi = L[it.i], oj = L[it.j], ci = M(oi, k), cj = M(oj, k);
    if (![oi, oj, ci, cj].every(unDecimal)) continue;
    const res = it.donde === 'copia' ? cj : oj;
    if ([oi, oj, ci].some(v => igual(v, res)) && it.donde === 'copia') continue;
    if ([oi, ci, cj].some(v => igual(v, res)) && it.donde === 'original') continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

/** Los cuatro lados en juego: { oi, ci, oj, cj } (original y copia, lado conocido i y lado j). */
export function lados2(it) {
  const L = ladosOrig(it), oi = L[it.i], oj = L[it.j];
  return { oi, ci: M(oi, it.k), oj, cj: M(oj, it.k) };
}
export const resultado2 = it => { const l = lados2(it); return it.donde === 'copia' ? l.cj : l.oj; };
export function cands2(it) {
  const { oi, ci, oj, cj } = lados2(it), res = resultado2(it);
  const enCopia = it.donde === 'copia';
  const args = enCopia ? [oi, ci, oj] : [ci, oi, cj];
  const malos = G.distractores([['proporcion-al-reves', ...args], ['sumar-la-diferencia', ...args]], res);
  return [...malos, ...propios([['lado-del-otro', enCopia ? oj : cj]], res, malos)];
}
export function error2(it, lectura) { return clasificar(lectura, resultado2(it), cands2(it)); }

// --- Ej. 3: Tales ------------------------------------------------------------------------------------------------------

/** El triángulo grande ABC con B′C′ paralelo a BC: AB′ = p, B′B = t, B′C′ = b y BC = B = b · (p + t) : p; AC solo se dibuja. */
function trianguloTales(rng) {
  for (let i = 0; i < 2000; i++) {
    const p = rng.entero(2, 8), t = rng.entero(1, 8), b = rng.entero(2, 12), g = p + t;
    if (p / g < 0.2 || p / g > 0.8) continue;
    const B = D(M(b, g), p);
    if (den(B) !== 1 || Number(B.num) > 30 || Number(B.num) === b) continue;
    const Bn = Number(B.num), ok = [];
    for (let AC = 3; AC <= 35; AC++) if (AC < Bn + g && Bn < AC + g && g < AC + Bn && [Bn, AC, g].every(s => s < 0.85 * ([Bn, AC, g].reduce((x, y) => x + y) - s))) ok.push(AC);
    if (!ok.length) continue;
    return { p, t, b, B: Bn, AC: rng.elegir(ok) };
  }
  throw new Error('No sale un triángulo de Tales');
}

export function generar3Bruto(rng) {
  const unidad = rng.elegir(['cm', 'cm', 'm']);
  const u = rng.azar();
  if (u < 0.4) {
    for (let i = 0; i < 1000; i++) {
      const a1 = rng.entero(2, 9), a2 = rng.entero(2, 9);
      if (a1 === a2 || Math.max(a1, a2) / Math.min(a1, a2) > 3) continue;
      const r = rng.elegir(RAZONES_ENTERAS), b1 = M(a1, r), b2 = M(a2, r);
      if (![b1, b2].every(unDecimal) || Number(M(b1, 10).num) > 120 || Number(M(b2, 10).num) > 120) continue;
      const vals = [Q(a1), Q(a2), b1, b2], x = rng.entero(0, 3);
      if (vals.some((v, m) => m !== x && igual(v, vals[x]))) continue;
      return { ej: 3, variante: 'rectas', a1: vals[0], a2: vals[1], b1: vals[2], b2: vals[3], x, unidad };
    }
    throw new Error('No sale un ítem del ej. 3');
  }
  const tri = trianguloTales(rng);
  return { ej: 3, variante: u < 0.7 ? 'peq' : 'grande', ...tri, unidad };
}
export const generar3 = sinReservados(3, generar3Bruto);

export const vals3 = it => [it.a1, it.a2, it.b1, it.b2];
export const resultado3 = it => (it.variante === 'rectas' ? Q(vals3(it)[it.x]) : it.variante === 'peq' ? Q(it.b) : Q(it.B));
export function cands3(it) {
  const res = resultado3(it);
  if (it.variante === 'rectas') {
    const [a1, a2, b1, b2] = vals3(it);
    // Cada tramo tiene su homólogo: (0, 2) y (1, 3). Con p → q la pareja conocida y u el homólogo del que falta.
    const [p, q, u] = [[b2, a2, b1], [b1, a1, b2], [a2, b2, a1], [a1, b1, a2]][it.x];
    const cruzado = [[b2, b1, a2], [b1, b2, a1], [a2, a1, b2], [a1, a2, b1]][it.x];
    return G.distractores([['tales-cruzado', ...cruzado], ['proporcion-al-reves', p, q, u], ['sumar-la-diferencia', p, q, u]], res);
  }
  const g = it.p + it.t;
  if (it.variante === 'peq') {
    const malos = G.distractores([['tramo-por-lado', it.p, it.t, it.B], ['proporcion-al-reves', g, it.p, it.B]], res);
    return malos;
  }
  const malos = G.distractores([['proporcion-al-reves', it.p, g, it.b]], res);
  return [...malos, ...propios([['tramo-por-lado', D(M(it.b, it.t), it.p)]], res, malos)];
}
export function error3(it, lectura) { return clasificar(lectura, resultado3(it), cands3(it)); }

// --- Ej. 4: sombras, planos, mapas, maquetas y fotos ---------------------------------------------------------------------

export const CONTEXTOS4 = G.contextosDe('semejanza').filter(c => c.tipo !== 'superficie');

export function generar4Bruto(rng) {
  for (let i = 0; i < 200; i++) {
    const ctx = rng.elegir(CONTEXTOS4);
    const caso = G.generarCaso(ctx, rng);
    if (!dosDecimales(caso.resultado.valor)) continue;
    const it = { ej: 4, ctx: ctx.id, caso, unidad: caso.resultado.unidad };
    if (!cands4(it).length) continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 4');
}
export const generar4 = sinReservados(4, generar4Bruto);

export const contexto4 = it => G.contexto(it.ctx);
export const resultado4 = it => Q(it.caso.resultado.valor);
export const unidadRespuesta4 = it => it.unidad;
export function cands4(it) {
  const { caso } = it, v = k => caso.datos[k].valor, ctx = contexto4(it), res = resultado4(it);
  if (ctx.tipo === 'sombra') {
    const args = caso.pregunta === 'altura' ? [v('s1'), v('h1'), v('s2')] : [v('h1'), v('s1'), v('h2')];
    return G.distractores([['proporcion-al-reves', ...args], ['sumar-la-diferencia', ...args]], res);
  }
  if (ctx.tipo === 'foto') return G.distractores([['proporcion-al-reves', v('w'), v('w2'), v('h')], ['sumar-la-diferencia', v('w'), v('w2'), v('h')]], res);
  const e = caso.escala;
  if (caso.pregunta === 'real') {
    const malos = G.distractores([['escala-al-reves', v('plano'), e]], res);
    return [...malos, ...propios([['escala-sin-cambiar-unidad', M(v('plano'), e)]], res, malos)];
  }
  const cm = M(v('real'), 100);
  return propios([['escala-al-reves', M(cm, e)], ['escala-sin-cambiar-unidad', D(v('real'), e)]], res);
}
export function error4(it, lectura) { return clasificar(lectura, resultado4(it), cands4(it)); }

// --- Ej. 5: perímetros y áreas ---------------------------------------------------------------------------------------------

export const TIPOS5 = ['razon-perimetros', 'razon-areas', 'perimetro', 'area', 'superficie'];
const PESOS5 = ['razon-perimetros', 'razon-perimetros', 'razon-areas', 'razon-areas', 'razon-areas', 'perimetro', 'perimetro', 'area', 'area', 'area', 'superficie', 'superficie'];
const RAZONES5 = ['2', '3', '4', '3/2', '5/2', '1/2', '1/3', '2/3', '3/4'].map(Q);
export const CONTEXTO5 = G.contexto('plano-superficie');

export function generar5Bruto(rng) {
  const tipo = rng.elegir(PESOS5);
  for (let i = 0; i < 1000; i++) {
    if (tipo === 'superficie') {
      const caso = G.generarCaso(CONTEXTO5, rng);
      if (!dosDecimales(caso.resultado.valor)) continue;
      return { ej: 5, tipo, caso, unidad: 'm' };
    }
    if (tipo.startsWith('razon')) {
      const f = figuraBase(rng), k = rng.elegir(RAZONES), j = rng.entero(0, f.forma === 'triangulo' ? 2 : 1);
      const it = { ej: 5, tipo, ...f, k, j, unidad: 'cm' };
      if (!unDecimal(M(ladosOrig(it)[j], k))) continue;
      return it;
    }
    const k = rng.elegir(RAZONES5), unidad = rng.elegir(['cm', 'cm', 'm']);
    const valor = tipo === 'perimetro' ? rng.entero(6, 60) : rng.entero(4, 50);
    const res = tipo === 'perimetro' ? M(valor, k) : M(valor, k, k);
    if (!dosDecimales(res) || Number(res.num) / Number(res.den) > 600 || igual(res, valor)) continue;
    return { ej: 5, tipo, valor: Q(valor), k, unidad };
  }
  throw new Error('No sale un ítem del ej. 5');
}
export const generar5 = sinReservados(5, generar5Bruto);

export const resultado5 = it => {
  switch (it.tipo) {
    case 'razon-perimetros': return Q(it.k);
    case 'razon-areas': return M(it.k, it.k);
    case 'perimetro': return M(it.valor, it.k);
    case 'area': return M(it.valor, it.k, it.k);
    default: return Q(it.caso.resultado.valor);
  }
};
export const unidadRespuesta5 = it => (it.tipo === 'perimetro' ? it.unidad : it.tipo === 'area' ? cuad(it.unidad) : it.tipo === 'superficie' ? 'm²' : '');
export function cands5(it) {
  const res = resultado5(it);
  switch (it.tipo) {
    case 'razon-perimetros': {
      const malos = G.distractores([['razon-k2-en-perimetros', 1, it.k], ['razon-al-reves', ladosOrig(it)[it.j], ladoCopia(it, it.j)]], res);
      return malos;
    }
    case 'razon-areas': {
      const malos = G.distractores([['razon-k-en-areas', 1, it.k]], res);
      return [...malos, ...propios([['razon-al-reves', D(1, res)], ['cuadrado-por-dos', M(2, it.k)]], res, malos)];
    }
    case 'perimetro': return G.distractores([['razon-k2-en-perimetros', it.valor, it.k]], res);
    case 'area': return G.distractores([['razon-k-en-areas', it.valor, it.k]], res);
    default: {
      const { l1, l2 } = it.caso.datos, e = it.caso.escala;
      const cm2 = M(l1.valor, l2.valor);
      return propios([['escala-una-vez', D(M(cm2, e), 10000)], ['escala-sin-cambiar-unidad', M(cm2, e, e)]], res);
    }
  }
}
export function error5(it, lectura) { return clasificar(lectura, resultado5(it), cands5(it)); }
