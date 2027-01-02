// Práctica de 2.º «Tablas de frecuencias» (`2e-frecuencias`, ficha 47 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-frecuencias.test.js`. Los datos, las tablas y los errores típicos salen
// de `_comun/estadistica.js`; los errores propios de esta práctica están aquí. Todos los ejercicios: un número en un campo.
//
//   Ej. 1  2E-EST-04  frecuencia absoluta, relativa o porcentaje de un valor, a partir de los datos sueltos
//   Ej. 2  2E-EST-05  frecuencia acumulada: «menos de x», «x o menos», «más de x»
//   Ej. 3  2E-EST-06  marca de clase de un intervalo [a, b), o cuántos datos caen en él
//   Ej. 4  2E-EST-07  el hueco de una tabla, deducido de las relaciones entre sus columnas

import { Fraccion } from '../_comun/fracciones.js';
import { exacto } from '../_comun/geometria.js';
import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const flo = q => q.num / q.den;
const igual = (a, b) => a.num * b.den === b.num * a.den;
const NBSP = ' ';
export const num = (x, idioma) => E.num(x, idioma);

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'dice-el-valor': { nombre: P('Da el valor en vez de su frecuencia', 'Gives the value instead of its frequency') },
  'absoluta-por-porcentaje': { nombre: P('Da la frecuencia absoluta cuando se pide el porcentaje', 'Gives the absolute frequency when the percentage is asked') },
  'relativa-por-absoluta': { nombre: P('Da la frecuencia relativa cuando se pide la absoluta', 'Gives the relative frequency when the absolute one is asked') },
  'porcentaje-por-absoluta': { nombre: P('Da el porcentaje cuando se pide la frecuencia absoluta', 'Gives the percentage when the absolute frequency is asked') },
  'mas-de-contando-el-valor': { nombre: P('Cuenta también el valor en «más de»', 'Counts the value itself in “more than”') },
  'suma-de-los-otros': { nombre: P('Da la suma de lo que se ve, sin restarla del total', 'Gives the sum of what is shown, without taking it away from the total') },
  'total-por-hueco': { nombre: P('Da el total en vez del hueco', 'Gives the total instead of the gap') },
  'f-es-h': { nombre: P('Da la frecuencia relativa en vez de la absoluta', 'Gives the relative frequency instead of the absolute one') },
  'f-es-total-entre-h': { nombre: P('Divide el total entre la frecuencia relativa', 'Divides the total by the relative frequency') },
  'total-es-f-por-h': { nombre: P('Multiplica la frecuencia por la relativa para hallar el total', 'Multiplies the frequency by the relative one to find the total') },
  'total-es-la-f': { nombre: P('Da la frecuencia de la fila como total', 'Gives the frequency of the row as the total') },
  'f-es-la-acumulada': { nombre: P('Da la frecuencia acumulada en vez de la absoluta', 'Gives the cumulative frequency instead of the absolute one') },
  'f-es-la-acumulada-anterior': { nombre: P('Da la acumulada de la fila de arriba en vez de la diferencia', 'Gives the cumulative frequency of the row above instead of the difference') },
};
const USADOS_COMUNES = [
  'relativa-al-reves', 'absoluta-por-relativa', 'porcentaje-por-relativa', 'relativa-por-porcentaje',
  'acumulada-sin-sumar', 'menos-de-con-el-valor', 'hasta-sin-el-valor', 'mas-de-con-la-acumulada',
  'marca-extremo-inferior', 'marca-extremo-superior', 'marca-es-la-amplitud', 'marca-sin-dividir', 'limite-en-el-de-abajo',
];
export const ERRORES_USADOS = [...Object.keys(ERRORES_PROPIOS), ...USADOS_COMUNES];
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? E.ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Casos reservados -------------------------------------------------------------------

const huellaDatos = (tipo, xs) => E.huellaCaso(tipo, xs.map(String));
export const clave1 = it => `1|${it.ctx}|${it.pide}|${it.x}|${huellaDatos('d', it.datos)}`;
export const clave2 = it => `2|${it.ctx}|${it.tipo}|${it.x}|${huellaDatos('t', it.pares.map(([x, f]) => `${x}:${f}`))}`;
export const clave3 = it => (it.tipo === 'marca' ? `3|marca|${it.ctx}|${it.a}` : `3|cuenta|${it.ctx}|${it.a}|${huellaDatos('d', it.datos)}`);
export const clave4 = it => `4|${it.tipo}|${it.ctx}|${it.fila}|${it.col ?? ''}|${huellaDatos('t', it.pares.map(([x, f]) => `${x}:${f}`))}`;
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

// --- Lo común a los cuatro ejercicios -------------------------------------------------------------------------------

const valorPlano = x => (x instanceof Fraccion ? flo(x) : x);
const paresDe = tabla => tabla.filas.map(r => [valorPlano(r.x), r.f]);
const nombreDe = (ctx, x, idioma) => E.nombreValor(ctx, typeof x === 'number' ? F(x) : x, idioma);

/** Candidatos de error: los comunes (por su id) y los propios ([id, valor]); sin null, sin la correcta ni dos iguales. */
function candidatos(correcta, comunes, propios = []) {
  const out = E.distractores(comunes, correcta).map(d => ({ valor: d.valor, error: d.error }));
  for (const [error, valor] of propios) {
    if (valor === null || valor === undefined) continue;
    const v = valor instanceof Fraccion ? valor.simplificar() : F(valor);
    if (igual(v, correcta) || out.some(o => igual(o.valor, v))) continue;
    out.push({ valor: v, error });
  }
  return out;
}

// --- Ej. 1: el recuento --------------------------------------------------------------------------------------------

export const CTX1 = ['hermanos', 'libros', 'mascotas', 'goles', 'notas', 'dias-deporte', 'personas-en-casa', 'deporte', 'transporte', 'fruta', 'asignatura'];
const PIDE1 = ['absoluta', 'relativa', 'porcentaje'];

export function generar1Bruto(rng) {
  const ctx = rng.elegir(CTX1), c = E.contexto(ctx);
  const ns = E.N_EXACTOS.filter(n => n >= c.n[0] && n <= c.n[1]);
  const pide = rng.elegir(PIDE1);
  for (let i = 0; i < 500; i++) {
    const datos = E.generarDatos(ctx, rng, { ns });
    const t = E.tablaFrecuencias(datos);
    const posibles = t.filas.filter(r => r.f >= 2 && r.f < t.N);
    if (!posibles.length) continue;
    const r = rng.elegir(posibles);
    return { ej: 1, ctx, pide, x: valorPlano(r.x), datos: datos.map(valorPlano) };
  }
  throw new Error(`ej. 1: no sale un caso del contexto ${ctx}`);
}
export const generar1 = sinReservados(1, generar1Bruto);
export const tabla1 = it => E.tablaFrecuencias(it.datos);

function solucion1(it) {
  const t = tabla1(it), r = E.fila(t, it.x);
  const valor = it.pide === 'absoluta' ? F(r.f) : it.pide === 'relativa' ? r.h : r.pct;
  const texto = idioma => (it.pide === 'porcentaje' ? `${num(valor, idioma)}${NBSP}%` : num(valor, idioma));
  return {
    valor, como: it.pide === 'absoluta' ? 'numero' : it.pide, unidad: null, texto, f: r.f, N: t.N, h: r.h, pct: r.pct,
    palabras: [...(E.contexto(it.ctx).palabras ?? []), 'veces', 'times', 'alumnos', 'students'],
  };
}
function cands1(it) {
  const s = solucion1(it), { f, N } = s;
  const valorDato = typeof it.x === 'number' ? ['dice-el-valor', F(it.x)] : null;
  const propios = it.pide === 'relativa' ? [valorDato]
    : it.pide === 'porcentaje' ? [['absoluta-por-porcentaje', F(f)], valorDato]
      : [['relativa-por-absoluta', s.h], ['porcentaje-por-absoluta', s.pct], valorDato];
  const comunes = it.pide === 'relativa' ? [['relativa-al-reves', f, N], ['absoluta-por-relativa', f, N], ['porcentaje-por-relativa', f, N]]
    : it.pide === 'porcentaje' ? [['relativa-por-porcentaje', f, N]] : [];
  return candidatos(s.valor, comunes, propios.filter(Boolean));
}

// --- Ej. 2: las acumuladas -----------------------------------------------------------------------------------------

export const CTX2 = ['hermanos', 'libros', 'mascotas', 'goles', 'notas', 'dias-deporte', 'personas-en-casa'];
export const TIPOS2 = ['menos', 'hasta', 'mas'];

export function generar2Bruto(rng) {
  const ctx = rng.elegir(CTX2), tipo = rng.elegir(TIPOS2);
  for (let i = 0; i < 500; i++) {
    const tabla = E.generarTabla(ctx, rng, { condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 10 });
    const interiores = tabla.filas.filter((r, k) => k > 0 && k < tabla.filas.length - 1 && r.f >= 1
      && E.acumuladaHasta(tabla, r.x, { estricto: true }) > 0 && E.acumuladaHasta(tabla, r.x) < tabla.N);
    if (!interiores.length) continue;
    return { ej: 2, ctx, tipo, x: valorPlano(rng.elegir(interiores).x), pares: paresDe(tabla) };
  }
  throw new Error(`ej. 2: no sale un caso del contexto ${ctx}`);
}
export const generar2 = sinReservados(2, generar2Bruto);
export const tabla2 = it => E.tablaDeFrecuencias(it.pares);

function solucion2(it) {
  const t = tabla2(it), hasta = E.acumuladaHasta(t, it.x), estricto = E.acumuladaHasta(t, it.x, { estricto: true });
  const n = it.tipo === 'menos' ? estricto : it.tipo === 'hasta' ? hasta : t.N - hasta;
  return { valor: F(n), como: 'numero', unidad: null, texto: idioma => num(F(n), idioma), t, hasta, estricto, N: t.N, palabras: ['alumnos', 'students', 'datos', 'data'] };
}
function cands2(it) {
  const s = solucion2(it), t = s.t;
  const comunes = [['acumulada-sin-sumar', t, it.x]];
  if (it.tipo === 'menos') comunes.push(['menos-de-con-el-valor', t, it.x]);
  if (it.tipo === 'hasta') comunes.push(['hasta-sin-el-valor', t, it.x]);
  if (it.tipo === 'mas') comunes.push(['mas-de-con-la-acumulada', t, it.x]);
  return candidatos(s.valor, comunes, it.tipo === 'mas' ? [['mas-de-contando-el-valor', F(s.N - s.estricto)]] : []);
}

// --- Ej. 3: intervalos y marca de clase ------------------------------------------------------------------------------

export const CTX3 = ['estatura', 'salto', 'carrera-100m', 'mochila', 'minutos', 'temperatura', 'sueno'];

export function generar3Bruto(rng) {
  // Con la condición de «cuenta» (un dato justo en b, y no tantos como en a), alguna vez —1 de cada 20 000 en el barrido
  // de la tarea 83, con «salto»— no sale en 6000 intentos y `generarDatos` lanza: el alumno vería «error en el ítem».
  // Se sortea otro ítem (otro contexto y otro intervalo).
  for (let k = 0; k < 20; k++) {
    try { return generar3Intento(rng); } catch (e) { if (!/cumplan la condición/.test(e.message)) throw e; }
  }
  return generar3Intento(rng);
}
function generar3Intento(rng) {
  const ctx = rng.elegir(CTX3), c = E.contexto(ctx);
  const { inicio, amplitud } = c.intervalos;
  if (rng.azar() < 0.5) {
    const kmax = Math.ceil((c.cota[1] - inicio) / amplitud) - 1, a = inicio + rng.entero(0, kmax) * amplitud;
    return { ej: 3, tipo: 'marca', ctx, a, b: a + amplitud };
  }
  const kmin = Math.max(0, Math.ceil((c.tipico[0] - inicio) / amplitud) - 1), kmax = Math.floor((c.tipico[1] - inicio) / amplitud) - 1;
  const a = inicio + rng.entero(kmin, kmax) * amplitud, b = a + amplitud;
  const datos = E.generarDatos(ctx, rng, {
    intentos: 6000,
    condicion: d => {
      const v = d.map(flo);
      const arriba = v.filter(x => x === b).length, abajo = v.filter(x => x === a).length;
      return arriba >= 1 && arriba !== abajo && v.some(x => x > a && x < b);
    },
  });
  return { ej: 3, tipo: 'cuenta', ctx, a, b, datos: datos.map(flo) };
}
export const generar3 = sinReservados(3, generar3Bruto);

export const intervalo3 = it => [F(it.a), F(it.b)];
export const datosFraccion3 = it => it.datos.map(exacto);
export const enElIntervalo3 = it => it.datos.filter(d => E.intervaloDe(exacto(d), [intervalo3(it)]));

function solucion3(it) {
  const c = E.contexto(it.ctx), iv = intervalo3(it);
  if (it.tipo === 'marca') {
    const valor = E.marcaDeClase(iv);
    return { valor, como: 'numero', unidad: c.unidad, texto: idioma => num(valor, idioma), palabras: [], iv };
  }
  const dentro = enElIntervalo3(it);
  return { valor: F(dentro.length), como: 'numero', unidad: null, texto: idioma => num(F(dentro.length), idioma), palabras: ['datos', 'data', 'alumnos', 'students'], iv, dentro };
}
function cands3(it) {
  const s = solucion3(it);
  if (it.tipo === 'marca') {
    return candidatos(s.valor, ['marca-extremo-inferior', 'marca-extremo-superior', 'marca-es-la-amplitud', 'marca-sin-dividir'].map(id => [id, s.iv]));
  }
  return candidatos(s.valor, [['limite-en-el-de-abajo', datosFraccion3(it), s.iv]]);
}

// --- Ej. 4: la tabla con huecos --------------------------------------------------------------------------------------

export const CTX4 = ['hermanos', 'libros', 'mascotas', 'goles', 'personas-en-casa', 'deporte', 'transporte', 'fruta', 'asignatura'];
export const CTX4_ORDENADOS = ['hermanos', 'libros', 'mascotas', 'goles', 'personas-en-casa'];
export const TIPOS4 = ['resta', 'por-h', 'total', 'resto', 'acum'];

export function generar4Bruto(rng) {
  const tipo = rng.elegir(TIPOS4);
  const ctx = rng.elegir(tipo === 'acum' ? CTX4_ORDENADOS : CTX4), c = E.contexto(ctx);
  const ns = E.N_EXACTOS.filter(n => n >= c.n[0] && n <= c.n[1]);
  for (let i = 0; i < 500; i++) {
    const tabla = E.generarTabla(ctx, rng, { ns, condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 6 });
    const filas = tabla.filas.map((r, k) => [r, k]).filter(([r, k]) => r.f >= 1 && (tipo !== 'acum' || k >= 1));
    if (!filas.length) continue;
    const [, fila] = rng.elegir(filas);
    return { ej: 4, ctx, tipo, fila, ...(tipo === 'resto' ? { col: rng.elegir(['h', 'pct']) } : {}), pares: paresDe(tabla) };
  }
  throw new Error(`ej. 4: no sale un caso del contexto ${ctx}`);
}
export const generar4 = sinReservados(4, generar4Bruto);
export const tabla4 = it => E.tablaDeFrecuencias(it.pares);

function solucion4(it) {
  const t = tabla4(it), r = t.filas[it.fila], N = t.N;
  const otros = F(N - r.f), palabras = ['alumnos', 'students', 'datos', 'data'];
  let valor, como = 'numero';
  if (it.tipo === 'total') valor = F(N);
  else if (it.tipo === 'resto') { valor = it.col === 'h' ? r.h : r.pct; como = it.col === 'h' ? 'relativa' : 'porcentaje'; }
  else valor = F(r.f);
  const texto = idioma => (como === 'porcentaje' ? `${num(valor, idioma)}${NBSP}%` : num(valor, idioma));
  return { valor, como, unidad: null, texto, t, r, N, otros, palabras };
}
function cands4(it) {
  const s = solucion4(it), { r, t, N } = s;
  const anterior = it.fila > 0 ? t.filas[it.fila - 1] : null;
  switch (it.tipo) {
    case 'resta': return candidatos(s.valor, [], [['suma-de-los-otros', s.otros], ['total-por-hueco', F(N)]]);
    case 'por-h': return candidatos(s.valor, [], [['f-es-h', r.h], ['f-es-total-entre-h', F(N).dividir(r.h)]]);
    case 'total': return candidatos(s.valor, [], [['total-es-f-por-h', F(r.f).multiplicar(r.h)], ['total-es-la-f', F(r.f)]]);
    case 'resto': {
      const comunes = it.col === 'h' ? [['porcentaje-por-relativa', r.f, N]] : [['relativa-por-porcentaje', r.f, N]];
      const suma = it.col === 'h' ? F(1).restar(r.h) : F(100).restar(r.pct);
      return candidatos(s.valor, comunes, [['suma-de-los-otros', suma]]);
    }
    default: return candidatos(s.valor, [], [['f-es-la-acumulada', F(r.F)], ['f-es-la-acumulada-anterior', anterior ? F(anterior.F) : null]]);
  }
}

// --- Lo que ven los textos y la interfaz ---------------------------------------------------------------------------

const SOLUCIONES = [null, solucion1, solucion2, solucion3, solucion4];
const CANDIDATOS = [null, cands1, cands2, cands3, cands4];
export const solucion = it => SOLUCIONES[it.ej](it);
export const candidatosDe = it => CANDIDATOS[it.ej](it);

const mensajeLegible = m => (typeof m === 'string' ? P(m, m) : m);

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
  if (r.error && ERRORES_USADOS.includes(r.error)) return { acierto: false, error: r.error };
  const leido = E.leerNumero(texto, { idioma, unidad: s.unidad, palabras: s.palabras });
  if (leido.ok) {
    const c = candidatosDe(it).find(x => igual(x.valor, leido.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}

export { nombreDe };
