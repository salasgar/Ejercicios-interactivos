// Práctica de 2.º «Áreas y perímetros» (`2e-areas`, ficha 40 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-areas.test.js`. Números exactos (Fraccion); π = 3,14.
//
//   Ej. 1  2E-GEO-11  perímetro o área de un triángulo o un cuadrilátero dibujado (un campo con unidad)
//   Ej. 2  2E-GEO-12  área de un polígono regular, con la apotema dada o hallada con Pitágoras (un campo con unidad)
//   Ej. 3  2E-GEO-13  circunferencia, arco, círculo, sector y corona (un campo con unidad)
//   Ej. 4  2E-GEO-14  figura compuesta de `geometria2.js` (un campo con unidad)
//
// Todos los resultados son exactos con a lo sumo dos decimales: la respuesta buena es una sola (no hay redondeo).

import * as G from '../_comun/geometria2.js';
import { leerNumero } from '../_comun/polinomios.js';
import { numeroATexto } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const Q = x => G.exacto(x);
const fr = n => Q(String(n).replace('.', ','));
const M = (...xs) => xs.map(Q).reduce((s, x) => s.multiplicar(x).simplificar());
const S = (...xs) => xs.map(Q).reduce((s, x) => s.sumar(x).simplificar());
const D = (a, b) => Q(a).dividir(Q(b)).simplificar();
const igual = (a, b) => Q(a).equals(Q(b));
/** ¿Tiene x a lo sumo dos decimales exactos? (el denominador de la fracción simplificada divide a 100) */
const dosDecimales = x => 100 % Number(Q(x).simplificar().den) === 0;

export const txt = (x, idioma = 'es') => numeroATexto(Q(x), idioma);
export const medida = (x, unidad, idioma = 'es') => G.medidaTexto(Q(x), unidad, idioma);
export const cuad = u => `${u}²`;
export const PI = '3,14';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'perimetro-lado-olvidado': { nombre: P('Suma solo algunos de los lados', 'Adds only some of the sides') },
  'perimetro-con-altura': { nombre: P('Usa la altura como si fuera un lado', 'Uses the height as if it were a side') },
  'lado-por-dos': { nombre: P('Multiplica el lado por 2 en vez de por sí mismo', 'Multiplies the side by 2 instead of by itself') },
  'radio-por-apotema': { nombre: P('Usa el radio en lugar de la apotema', 'Uses the radius instead of the apothem') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? G.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'area-por-perimetro', 'perimetro-por-area', 'triangulo-sin-mitad', 'trapecio-sin-mitad', 'rombo-sin-mitad', 'lado-por-altura',
  'regular-sin-mitad', 'apotema-por-lado', 'radio-por-diametro', 'longitud-por-area', 'area-por-longitud', 'sin-fraccion-de-giro',
  'grados-entre-cien', 'sector-sin-radios', 'corona-restando-radios', 'sumar-en-vez-de-restar', 'restar-en-vez-de-sumar',
  'olvida-pieza', 'perimetro-con-cortes', 'perimetro-de-la-caja',
  'perimetro-lado-olvidado', 'perimetro-con-altura', 'lado-por-dos', 'radio-por-apotema',
];

// --- Lectura de lo que teclea el alumno ---------------------------------------------------

/** { ok: false } | { ok: true, valor: Fraccion }. `unidad`: la del campo (cm o cm²); se admite escrita como cm², cm2 o cm^2. */
export function leerRespuesta(texto, unidad = null, cuadrada = false) {
  let s = String(texto ?? '').replace(/ /g, ' ').trim();
  if (unidad) {
    const re = cuadrada ? `${unidad}\\s*(?:²|\\^2|2)` : unidad;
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
    if (valor === null || Q(valor).num <= 0 || vistos.some(v => igual(v, valor))) continue;
    vistos.push(valor);
    salida.push({ valor, error });
  }
  return salida;
}

// --- Casos reservados -------------------------------------------------------------------

const datosTxt = d => Object.keys(d).sort().map(k => `${k}=${txt(d[k])}`).join(',');
export const clave1 = it => `1|${it.forma}|${it.pregunta}|${datosTxt(it.d)}|${it.unidad}`;
export const clave2 = it => `2|${it.variante}|${it.n}|${txt(it.lado)}|${it.variante === 'A' ? txt(it.apotema) : txt(it.radio)}|${it.unidad}`;
export const clave3 = it => `3|${it.tipo}|${it.dato}|${txt(it.r)}|${it.R ? txt(it.R) : '-'}|${it.g ?? '-'}|${it.unidad}`;
export const clave4 = it => `4|${it.ctx}|${it.caso.pregunta}|${Object.keys(it.caso.datos).sort().map(k => `${k}=${txt(it.caso.datos[k].valor)}`).join(',')}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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

// --- Ej. 1: triángulos y cuadriláteros ---------------------------------------------------------

export const FORMAS1 = ['rectangulo', 'cuadrado', 'rombo', 'romboide', 'trapecio', 'triangulo'];
// Ternas pitagóricas enteras (lado de 30 o menos): dan lados oblicuos y alturas exactas.
const TERNAS = [];
for (const [a, b, c] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]) {
  for (let k = 1; a * k <= 15 && c * k <= 30; k++) TERNAS.push([a * k, b * k, c * k]);
}
const entre = (rng, a, b) => rng.entero(a, b);
const razonOk = (...xs) => Math.max(...xs) / Math.min(...xs) <= 4;

/** Las medidas de cada forma: rectángulo {b,h}; cuadrado {l}; rombo {D,d,l}; romboide {b,s,h}; trapecio {B,b,s,h}; triángulo {a,b,c}. */
function datos1(forma, rng) {
  const [p, q, c] = rng.elegir(TERNAS);
  const [x, h] = rng.azar() < 0.5 ? [p, q] : [q, p];
  switch (forma) {
    case 'rectangulo': { const b = entre(rng, 4, 30), a = entre(rng, 3, 20); return b === a || !razonOk(b, a) ? null : { b, h: a }; }
    case 'cuadrado': return { l: entre(rng, 3, 25) };
    case 'rombo': return x === h ? null : { D: 2 * x, d: 2 * h, l: c };
    case 'romboide': { const b = entre(rng, 6, 28); return b === c || !razonOk(b, h) ? null : { b, s: c, h }; }
    case 'trapecio': { const b = entre(rng, 3, 16); return !razonOk(b + 2 * x, h) ? null : { B: b + 2 * x, b, s: c, h }; }
    case 'triangulo': return { a: x, b: h, c };
    default: throw new Error(`forma ${forma}`);
  }
}

/** { area, perimetro } exactos (Fraccion), calculados con las fórmulas de cada forma. */
export function medidas1(forma, d) {
  switch (forma) {
    case 'rectangulo': return { area: M(d.b, d.h), perimetro: M(2, S(d.b, d.h)) };
    case 'cuadrado': return { area: M(d.l, d.l), perimetro: M(4, d.l) };
    case 'rombo': return { area: D(M(d.D, d.d), 2), perimetro: M(4, d.l) };
    case 'romboide': return { area: M(d.b, d.h), perimetro: M(2, S(d.b, d.s)) };
    case 'trapecio': return { area: D(M(S(d.B, d.b), d.h), 2), perimetro: S(d.B, d.b, M(2, d.s)) };
    case 'triangulo': return { area: D(M(d.a, d.b), 2), perimetro: S(d.a, d.b, d.c) };
    default: throw new Error(`forma ${forma}`);
  }
}

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const forma = rng.elegir(FORMAS1), d = datos1(forma, rng);
    if (!d) continue;
    return { ej: 1, forma, pregunta: rng.elegir(['area', 'perimetro']), d, unidad: rng.elegir(['cm', 'cm', 'm']) };
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);

export const resultado1 = it => medidas1(it.forma, it.d)[it.pregunta];
export const unidadRespuesta1 = it => (it.pregunta === 'area' ? cuad(it.unidad) : it.unidad);

export function cands1(it) {
  const { forma, d, pregunta } = it, m = medidas1(forma, d), res = m[pregunta];
  if (pregunta === 'area') {
    const por = {
      triangulo: ['triangulo-sin-mitad', d.a, d.b], trapecio: ['trapecio-sin-mitad', d.B, d.b, d.h], rombo: ['rombo-sin-mitad', d.D, d.d],
      romboide: ['lado-por-altura', d.b, d.s, d.h],
    }[forma];
    const fila = [['area-por-perimetro', m.perimetro, m.area]];
    if (por) fila.push(por);
    const malos = G.distractores(fila, res);
    return [...malos, ...propios(forma === 'cuadrado' ? [['lado-por-dos', M(2, d.l)]] : [], res, malos)];
  }
  const malos = G.distractores([['perimetro-por-area', m.area, m.perimetro]], res);
  const otros = {
    rectangulo: () => [['perimetro-lado-olvidado', S(d.b, d.h)]],
    cuadrado: () => [['perimetro-lado-olvidado', M(3, d.l)]],
    rombo: () => [['perimetro-lado-olvidado', M(3, d.l)]],
    romboide: () => [['perimetro-lado-olvidado', S(d.b, d.s)], ['perimetro-con-altura', M(2, S(d.b, d.h))]],
    trapecio: () => [['perimetro-lado-olvidado', S(d.B, d.b, d.s)], ['perimetro-con-altura', S(d.B, d.b, M(2, d.h))]],
    triangulo: () => [['perimetro-lado-olvidado', S(d.a, d.b)]],
  }[forma]();
  return [...malos, ...propios(otros, res, malos)];
}
export function error1(it, lectura) { return clasificar(lectura, resultado1(it), cands1(it)); }

// --- Ej. 2: polígono regular ---------------------------------------------------------------------

/** Variante A: lado y apotema dados. Variante B: octógono de lado 10k y radio 13k; la apotema (12k) sale con Pitágoras. */
export function generar2Bruto(rng) {
  const unidad = rng.elegir(['cm', 'cm', 'm']);
  for (let i = 0; i < 500; i++) {
    if (rng.azar() < 0.25) {
      const k = rng.entero(1, 4);
      return { ej: 2, variante: 'B', n: 8, lado: fr(10 * k), radio: fr(13 * k), apotema: fr(12 * k), unidad };
    }
    const n = rng.elegir([5, 6, 8]), lado = 2 * rng.entero(3, 10);
    let a;
    try { a = G.apotemaRegular(n, lado, 1); } catch { continue; }
    if (!G.apotemaCoherente(n, lado, a.resultado)) continue;
    return { ej: 2, variante: 'A', n, lado: fr(lado), apotema: a.resultado, unidad };
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

export const resultado2 = it => D(M(it.n, it.lado, it.apotema), 2);
export const perimetro2 = it => M(it.n, it.lado);
export function cands2(it) {
  const res = resultado2(it);
  const malos = G.distractores([['regular-sin-mitad', it.n, it.lado, it.apotema], ['apotema-por-lado', it.n, it.lado, it.apotema], ['area-por-perimetro', perimetro2(it), res]], res);
  return [...malos, ...propios(it.variante === 'B' ? [['radio-por-apotema', D(M(it.n, it.lado, it.radio), 2)]] : [], res, malos)];
}
export function error2(it, lectura) { return clasificar(lectura, resultado2(it), cands2(it)); }

// --- Ej. 3: círculo, arco, sector y corona ------------------------------------------------------------

export const TIPOS3 = ['area', 'longitud', 'arco', 'sector', 'perimetro-sector', 'corona'];
const GRADOS3 = [30, 40, 45, 60, 72, 90, 120, 135, 150, 180, 210, 240, 270, 300];

export function calculo3(it) {
  const u = it.unidad;
  switch (it.tipo) {
    case 'area': return G.areaCirculo(it.r, u);
    case 'longitud': return G.longitudCirc(it.r, u);
    case 'arco': return G.longitudArco(it.r, it.g, u);
    case 'sector': return G.areaSector(it.r, it.g, u);
    case 'perimetro-sector': return G.perimetroSector(it.r, it.g, u);
    case 'corona': return G.areaCorona(it.R, it.r, u);
    default: throw new Error(`tipo ${it.tipo}`);
  }
}

export function generar3Bruto(rng) {
  for (let i = 0; i < 1000; i++) {
    const tipo = rng.elegir(TIPOS3), unidad = rng.elegir(['cm', 'cm', 'm']);
    let it;
    if (tipo === 'corona') {
      const R = rng.entero(4, 15), r = rng.entero(Math.ceil(R / 4), Math.floor(R * 0.85));
      if (r >= R) continue;
      it = { ej: 3, tipo, dato: 'radio', r: fr(r), R: fr(R), g: null, unidad };
    } else if (tipo === 'area' || tipo === 'longitud') {
      const dato = rng.azar() < 0.4 ? 'diametro' : 'radio', r = rng.entero(2, 15);
      it = { ej: 3, tipo, dato, r: fr(r), R: null, g: null, unidad };
    } else {
      const g = rng.elegir(GRADOS3), r = rng.entero(2, 15);
      it = { ej: 3, tipo, dato: 'radio', r: fr(r), R: null, g, unidad };
    }
    const v = calculo3(it).resultado.valor;
    if (!dosDecimales(v)) continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 3');
}
export const generar3 = sinReservados(3, generar3Bruto);

export const resultado3 = it => calculo3(it).resultado.valor;
export const unidadRespuesta3 = it => (['area', 'sector', 'corona'].includes(it.tipo) ? cuad(it.unidad) : it.unidad);
/** El dato que se escribe en el enunciado: el diámetro (doble del radio) o el radio. */
export const dato3 = it => (it.dato === 'diametro' ? M(2, it.r) : it.r);
export function cands3(it) {
  const res = resultado3(it), r = it.r;
  let fila;
  switch (it.tipo) {
    case 'area': fila = [['longitud-por-area', r], ...(it.dato === 'diametro' ? [['radio-por-diametro', dato3(it), 'area']] : [])]; break;
    case 'longitud': fila = [['area-por-longitud', r], ...(it.dato === 'diametro' ? [['radio-por-diametro', dato3(it), 'longitud']] : [])]; break;
    case 'arco': fila = [['sin-fraccion-de-giro', r, it.g, 'longitud'], ['grados-entre-cien', r, it.g, 'longitud']]; break;
    case 'sector': fila = [['sin-fraccion-de-giro', r, it.g, 'area'], ['grados-entre-cien', r, it.g, 'area']]; break;
    case 'perimetro-sector': fila = [['sector-sin-radios', r, it.g]]; break;
    case 'corona': fila = [['corona-restando-radios', it.R, r]]; break;
    default: fila = [];
  }
  return G.distractores(fila, res);
}
export function error3(it, lectura) { return clasificar(lectura, resultado3(it), cands3(it)); }

// --- Ej. 4: figura compuesta ------------------------------------------------------------------------

export const CONTEXTOS4 = G.contextosDe('compuesta');

/** Realismo (tarea 81): el hueco de un marco de fotos mide 9 cm o más de lado y no es más del doble de largo que de ancho
 * (la pieza común solo acota el marco por fuera y el borde, y dejaba huecos de 12 × 2 cm). */
export const HUECO_MARCO_MIN = 9;
export function creible4(ctxId, caso) {
  if (ctxId !== 'marco-cuadro') return true;
  const w = Number(Q(caso.datos.w.valor).valor()), h = Number(Q(caso.datos.h.valor).valor());
  return Math.min(w, h) >= HUECO_MARCO_MIN && Math.max(w, h) <= 2 * Math.min(w, h);
}

export function generar4Bruto(rng) {
  for (let i = 0; i < 200; i++) {
    const ctx = rng.elegir(CONTEXTOS4);
    const caso = G.generarCaso(ctx, rng);
    if (!dosDecimales(caso.resultado.valor) || !creible4(ctx.id, caso)) continue;
    return { ej: 4, ctx: ctx.id, caso, unidad: ctx.unidad };
  }
  throw new Error('No sale un ítem del ej. 4');
}
export const generar4 = sinReservados(4, generar4Bruto);

export const contexto4 = it => G.contexto(it.ctx);
export const resultado4 = it => it.caso.resultado.valor;
export const unidadRespuesta4 = it => (it.caso.pregunta === 'area' ? cuad(it.unidad) : it.unidad);
export function cands4(it) {
  const { caso } = it, c = caso.figura, res = resultado4(it);
  const fila = caso.pregunta === 'area'
    ? [['sumar-en-vez-de-restar', c], ['restar-en-vez-de-sumar', c], ['olvida-pieza', c], ...(c.perimetro ? [['area-por-perimetro', c.perimetro.valor, res]] : [])]
    : [['perimetro-con-cortes', c], ['perimetro-de-la-caja', c], ['perimetro-por-area', c.area.valor, res]];
  return G.distractores(fila, res);
}
export function error4(it, lectura) { return clasificar(lectura, resultado4(it), cands4(it)); }
