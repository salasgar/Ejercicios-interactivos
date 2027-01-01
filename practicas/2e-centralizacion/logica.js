// Práctica de 2.º «Media, mediana y moda» (`2e-centralizacion`, ficha 49 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-centralizacion.test.js`. Los datos, las medidas y los errores típicos
// salen de `_comun/estadistica.js`. Todos los ejercicios: un número en un campo de texto.
//
//   Ej. 1  2E-EST-13  media de unos datos sueltos o de una tabla de frecuencias
//   Ej. 2  2E-EST-14  moda o mediana de unos datos sueltos (número par o impar de datos)
//   Ej. 3  2E-EST-15  moda o mediana de una tabla con las frecuencias acumuladas
//   Ej. 4  2E-EST-16  primer o tercer cuartil de unos datos (n impar), con el criterio de la infografía de 2.º

import { Fraccion } from '../_comun/fracciones.js';
import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const flo = q => q.num / q.den;
const igual = (a, b) => a.num * b.den === b.num * a.den;
export const num = (x, idioma) => E.num(x, idioma);

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_USADOS = [
  'media-entre-n-menos-1', 'media-entre-n-mas-1', 'media-sin-dividir',
  'media-entre-filas', 'media-de-los-valores', 'media-de-las-frecuencias', 'media-sin-frecuencias',
  'mediana-sin-ordenar', 'mediana-par-el-de-abajo', 'mediana-par-el-de-arriba', 'mediana-es-la-posicion',
  'mediana-de-los-valores', 'mediana-es-la-media', 'moda-es-la-frecuencia', 'moda-mayor-valor',
  'cuartil-sin-ordenar', 'cuartil-es-la-posicion', 'cuartil-q1-por-q3', 'cuartil-es-la-mediana',
];
export const nombreError = id => E.ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Casos reservados -------------------------------------------------------------------

const huellaDatos = (tipo, xs) => E.huellaCaso(tipo, xs.map(String));
const huellaPares = pares => huellaDatos('t', pares.map(([x, f]) => `${x}:${f}`));
export const clave1 = it => (it.tipo === 'sueltos' ? `1|s|${it.ctx}|${huellaDatos('d', it.datos)}` : `1|t|${it.ctx}|${huellaPares(it.pares)}`);
export const clave2 = it => `2|${it.ctx}|${it.pide}|${huellaDatos('d', it.datos)}`;
export const clave3 = it => `3|${it.ctx}|${it.pide}|${huellaPares(it.pares)}`;
export const clave4 = it => `4|${it.ctx}|${it.k}|${huellaDatos('d', it.datos)}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
export const huellaDe = (ejercicio, item) => E.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Lo común -----------------------------------------------------------------------------

export const CTX_DISCRETOS = ['hermanos', 'libros', 'mascotas', 'goles', 'notas', 'dias-deporte', 'personas-en-casa'];
const valorPlano = x => (x instanceof Fraccion ? flo(x) : x);
const paresDe = tabla => tabla.filas.map(r => [valorPlano(r.x), r.f]);
const rangoN = (ctx, paridad) => {
  const [a, b0] = E.contexto(ctx).n, b = Math.min(b0, 25);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(n => paridad === null || n % 2 === (paridad === 'impar' ? 1 : 0));
};
export const tablaDe = it => E.tablaDeFrecuencias(it.pares);
/** Los datos de la tabla, sueltos y ordenados (números planos). */
export const datosDePares = pares => pares.flatMap(([x, f]) => Array(f).fill(x));

/** Candidatos de error: los comunes (por su id) y los propios; sin null, sin la correcta ni dos iguales. */
const candidatos = (correcta, comunes, opciones) => E.distractores(comunes, correcta, opciones).map(d => ({ valor: d.valor, error: d.error }));

// --- Ej. 1: la media -------------------------------------------------------------------------------------

export function generar1Bruto(rng) {
  const ctx = rng.elegir(CTX_DISCRETOS);
  if (rng.azar() < 0.5) {
    const datos = E.generarDatos(ctx, rng, { ns: rangoN(ctx, null), condicion: d => E.mediaExacta(d) && new Set(d.map(flo)).size >= 3 });
    return { ej: 1, tipo: 'sueltos', ctx, datos: datos.map(valorPlano) };
  }
  const tabla = E.generarTabla(ctx, rng, { condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 8 && E.mediaExacta(t) });
  return { ej: 1, tipo: 'tabla', ctx, pares: paresDe(tabla) };
}
export const generar1 = sinReservados(1, generar1Bruto);
const elemento1 = it => (it.tipo === 'sueltos' ? it.datos : tablaDe(it));

// --- Ej. 2: moda o mediana de datos sueltos --------------------------------------------------------------------

export function generar2Bruto(rng) {
  const ctx = rng.elegir(CTX_DISCRETOS), pide = rng.elegir(['moda', 'mediana']);
  const ns = rangoN(ctx, rng.elegir(['par', 'impar']));
  const datos = E.generarDatos(ctx, rng, {
    ns,
    condicion: d => {
      const v = d.map(flo);
      return new Set(v).size >= 3 && (pide === 'mediana' || (E.moda(v).unica && !E.moda(v).dudosa));
    },
  });
  return { ej: 2, ctx, pide, datos: datos.map(valorPlano) };
}
export const generar2 = sinReservados(2, generar2Bruto);

// --- Ej. 3: moda o mediana de una tabla ------------------------------------------------------------------------

export function generar3Bruto(rng) {
  const ctx = rng.elegir(CTX_DISCRETOS), pide = rng.elegir(['moda', 'mediana']);
  const tabla = E.generarTabla(ctx, rng, {
    condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 8 && (pide === 'mediana' || (E.moda(t).unica && !E.moda(t).dudosa)),
  });
  return { ej: 3, ctx, pide, pares: paresDe(tabla) };
}
export const generar3 = sinReservados(3, generar3Bruto);

// --- Ej. 4: cuartiles ------------------------------------------------------------------------------------------

export function generar4Bruto(rng) {
  const ctx = rng.elegir(CTX_DISCRETOS), k = rng.elegir([1, 3]);
  const ns = rangoN(ctx, 'impar');
  const datos = E.generarDatos(ctx, rng, {
    ns, intentos: 6000,
    condicion: d => new Set(d.map(flo)).size >= 4 && E.cuartiles(d).sencillos && E.cuartilSinDudas(d, k),
  });
  return { ej: 4, ctx, k, datos: datos.map(valorPlano) };
}
export const generar4 = sinReservados(4, generar4Bruto);

// --- Soluciones y candidatos ----------------------------------------------------------------------------------

const palabrasDe = ctx => [...(E.contexto(ctx).palabras ?? []), 'alumnos', 'students', 'datos', 'data'];

function solucion1(it) {
  const e = elemento1(it), m = E.media(e);
  return { valor: m.valor, como: 'numero', unidad: null, texto: idioma => num(m.valor, idioma), palabras: palabrasDe(it.ctx), e, medida: m };
}
function cands1(it) {
  const s = solucion1(it);
  const ids = it.tipo === 'sueltos'
    ? ['media-entre-n-menos-1', 'media-entre-n-mas-1', 'media-sin-dividir']
    : ['media-entre-filas', 'media-de-los-valores', 'media-de-las-frecuencias', 'media-sin-frecuencias', 'media-sin-dividir'];
  return candidatos(s.valor, ids.map(id => [id, s.e]));
}

function medida2(it, e) {
  if (it.pide === 'moda') { const m = E.moda(e); return { valor: m.valores[0], medida: m }; }
  const m = E.mediana(e); return { valor: m.valor, medida: m };
}
function solucion2(it) {
  const e = it.datos, { valor, medida } = medida2(it, e);
  return { valor, como: 'numero', unidad: null, texto: idioma => num(valor, idioma), palabras: palabrasDe(it.ctx), e, medida };
}
function cands2(it) {
  const s = solucion2(it);
  const ids = it.pide === 'moda' ? ['moda-es-la-frecuencia', 'moda-mayor-valor']
    : ['mediana-sin-ordenar', 'mediana-par-el-de-abajo', 'mediana-par-el-de-arriba', 'mediana-es-la-posicion', 'mediana-es-la-media'];
  return candidatos(s.valor, ids.map(id => [id, s.e]));
}

function solucion3(it) {
  const e = tablaDe(it), { valor, medida } = medida2(it, e);
  return { valor, como: 'numero', unidad: null, texto: idioma => num(valor, idioma), palabras: palabrasDe(it.ctx), e, medida };
}
function cands3(it) {
  const s = solucion3(it);
  const ids = it.pide === 'moda' ? ['moda-es-la-frecuencia', 'moda-mayor-valor']
    : ['mediana-de-los-valores', 'mediana-par-el-de-abajo', 'mediana-par-el-de-arriba', 'mediana-es-la-posicion', 'mediana-es-la-media'];
  return candidatos(s.valor, ids.map(id => [id, s.e]));
}

function solucion4(it) {
  const q = E.cuartiles(it.datos), valor = q[`q${it.k}`];
  return { valor, como: 'numero', unidad: null, texto: idioma => num(valor, idioma), palabras: palabrasDe(it.ctx), e: it.datos, cuartiles: q };
}
function cands4(it) {
  const s = solucion4(it);
  const ids = ['cuartil-sin-ordenar', 'cuartil-es-la-posicion', 'cuartil-q1-por-q3', 'cuartil-es-la-mediana'];
  return candidatos(s.valor, ids.map(id => [id, it.datos, it.k]), { cuartil: it.k, datos: it.datos });
}

const SOLUCIONES = [null, solucion1, solucion2, solucion3, solucion4];
const CANDIDATOS = [null, cands1, cands2, cands3, cands4];
export const solucion = it => SOLUCIONES[it.ej](it);
export const candidatosDe = it => CANDIDATOS[it.ej](it);

const mensajeLegible = m => (typeof m === 'string' ? { es: m, en: m } : m);

/** { ok: false, vacio } | { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const s = solucion(it);
  const r = E.leerNumero(t, { idioma, unidad: s.unidad, palabras: s.palabras });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: mensajeLegible(r.mensaje) };
}

/** Corrige lo escrito: { acierto, error } (error = nombre del error típico, 'otro-error' o null si acierta). */
export function evaluar(it, texto, idioma = 'es') {
  const s = solucion(it);
  const opciones = { idioma, unidad: s.unidad, palabras: s.palabras, como: s.como };
  const r = E.comprobarNumero(texto, s.valor, opciones);
  if (r.ok) return { acierto: true, error: null };
  const leido = E.leerNumero(texto, { idioma, unidad: s.unidad, palabras: s.palabras });
  if (leido.ok) {
    const c = candidatosDe(it).find(x => igual(x.valor, leido.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}
