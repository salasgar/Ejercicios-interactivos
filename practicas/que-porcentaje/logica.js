// «¿Qué porcentaje? ¿De cuánto?» (PU2, tarea 220), unidad 7: la lógica de los cuatro ejercicios.
//   1. ¿Qué porcentaje es?     12 de 80: la parte entre el total, pasada a porcentaje        (U7-3A-02, 3C-06)
//   2. ¿De cuánto?             el 20 % de una cantidad es 30: ¿cuál es la cantidad?           (U7-3A-04, 3C-07)
//                              y, desde el tercer acierto, el total desde los que no          (U7-3A-03)
//   3. ¿Cuál de los tres es?   piden la parte, el porcentaje o el total; sin calcular        (U7-3A-07)
//   4. Problemas               un paso con contexto: porcentaje, total o parte, con su unidad (U7-3A-02, 3A-04, 3C-06, 3C-07)
// Los datos se generan al revés: p entero (1-99) y total múltiplo de 100 : m.c.d.(p, 100), así la parte es natural.
// Nunca un descuento, una rebaja ni un aumento (sesión 12). Los ítems son JSON plano.

import { CONTEXTOS, generarDatos, cantidad, mismoValor, deTexto, numeroATexto, aTexto, huellaCaso } from '../_comun/proporcion.js';
import { fraccion } from '../_comun/fracciones.js';
import { HUELLAS_RESERVADAS } from './reserva.js';

const val = s => { const [n, d] = s.split('/').map(Number); return fraccion(n, d); };
const guarda = f => `${f.num}/${f.den}`;
export const mcd = (a, b) => (b === 0 ? a : mcd(b, a % b));
export const multiploDe = p => 100 / mcd(p, 100);
const enRango = (paso, min, max) => { const r = []; for (let n = Math.ceil(min / paso) * paso; n <= max; n += paso) r.push(n); return r; };

// ─── Casos reservados (la hoja 3 y el examen 3 de la unidad 7) ─────────────────────────────────
/** Huella del caso: p y total por valor (la pregunta no entra: el mismo trío es el mismo caso). */
export function huellasDe(it) {
  const T = it.total !== undefined ? val(it.total) : fraccion(it.N);
  const huellas = [huellaCaso('porcentaje-de', [fraccion(it.p, 100), T])];
  // El del complementario, también con el porcentaje que se ve (el de los que no).
  if (it.comp) huellas.push(huellaCaso('porcentaje-de', [fraccion(it.comp.q, 100), T]));
  return huellas;
}
export const esReservado = it => huellasDe(it).some(h => HUELLAS_RESERVADAS.has(h));
const sinReservados = crear => (rng, sesion) => {
  for (let i = 0; i < 200; i++) { const it = crear(rng, sesion); if (!esReservado(it)) return it; }
  throw new Error('que-porcentaje: todo reservado');
};

/** La parte: p · N : 100, un natural en todos los ítems generados. */
export const parteDe = (p, N) => fraccion(p * N, 100).simplificar();

/** ¿Es un decimal exacto (solo 2 y 5 en el denominador)? */
export function decimalExacto(f) {
  let d = f.simplificar().den;
  for (const k of [2, 5]) while (d % k === 0) d /= k;
  return d === 1;
}

// ─── Ejercicios 1 y 2: el mismo dato (p, N, parte) pedido por dos lados ────────

export const FACILES_P = Object.freeze([5, 10, 20, 25, 40, 50, 60, 75, 80, 90]);
export const FACILES_N = Object.freeze([10, 20, 25, 40, 50, 80, 100, 200]);
export const RANGO_N = Object.freeze([10, 500]);

function generarTrio(rng, sesion, n) {
  const primeros = (sesion?.aciertos ?? 0) < 3;
  for (let i = 0; i < 500; i++) {
    const p = rng.elegir(primeros ? FACILES_P : Array.from({ length: 99 }, (_, k) => k + 1));
    const m = multiploDe(p);
    const N = rng.elegir(primeros ? FACILES_N.filter(x => x % m === 0) : enRango(m, RANGO_N[0], RANGO_N[1]));
    if (N === undefined) continue;
    return { n, p, N, parte: parteDe(p, N).num };
  }
  throw new Error('generarTrio: sin datos');
}
export const generarPorcentaje = sinReservados((rng, sesion) => generarTrio(rng, sesion, 1));
/** Desde el tercer acierto de la sesión, uno de cada tres ítems es el del complementario (tarea 292). */
export const generarTotal = sinReservados((rng, sesion) =>
  ((sesion?.aciertos ?? 0) >= 3 && rng.azar() < 1 / 3 ? generarComplementario(rng) : generarTrio(rng, sesion, 2)));

// ─── Ejercicio 2, ítem difícil: el total desde el complementario (U7-3A-03; tarea 292) ─────────
// «En una clase, el 20 % no va andando, y sí van andando 16. ¿Cuántos alumnos hay?». El ítem guarda el trío de los
// que sí (p = 100 − q, la parte y el total N), así que la tabla y el camino corto valen igual, y en `comp` el
// contexto y el porcentaje q de los que no, que es el que dice el enunciado.
/** Cotas: la clase, de 20 a 30 alumnos, y la encuesta, de 200 a 1200 de 50 en 50 (las del banco común); q, de 5 en 5
 * entre el 5 y el 90 % (la de los contextos). Primero el total y luego un q que le vaya: al revés, 18 de las 39
 * parejas de la clase serían de una clase de 20. Cota propia de la encuesta: los que no vienen en autobús, el 20 %
 * como poco (que vengan en autobús 1140 de 1200 no es creíble). */
export const COMPLEMENTARIO = Object.freeze({ clase: Object.freeze([20, 30, 1]), encuesta: Object.freeze([200, 1200, 50]) });
export const Q_COMPLEMENTARIO = Object.freeze(enRango(5, 5, 90));
export const Q_MIN_COMPLEMENTARIO = Object.freeze({ clase: 5, encuesta: 20 });
/** Los q que dejan personas enteras en un total T (con la cota del contexto, si se da). */
export const qsDe = (T, ctx = null) => Q_COMPLEMENTARIO.filter(q => (q * T) % 100 === 0 && q >= (Q_MIN_COMPLEMENTARIO[ctx] ?? 5));
export const TOTALES_COMPLEMENTARIO = Object.freeze(Object.fromEntries(Object.entries(COMPLEMENTARIO)
  .map(([ctx, [min, max, paso]]) => [ctx, Object.freeze(enRango(paso, min, max).filter(T => qsDe(T, ctx).length > 0))])));

/** Un ítem del complementario que no sea del papel (se repite aquí, sin volver a echar a suertes si toca este ítem). */
export function generarComplementario(rng) {
  for (let i = 0; i < 200; i++) {
    const ctx = rng.elegir(Object.keys(COMPLEMENTARIO)), N = rng.elegir(TOTALES_COMPLEMENTARIO[ctx]), q = rng.elegir(qsDe(N, ctx));
    const it = { n: 2, p: 100 - q, N, parte: N - (q * N) / 100, comp: { ctx, q } };
    if (!esReservado(it)) return it;
  }
  throw new Error('que-porcentaje: todo reservado');
}

/** Lo que teclea el alumno: con unidad '%', el número suelto es un porcentaje; null si no se entiende. */
export const leerCampo = (texto, idioma, unidad = null) => deTexto(texto, unidad ? { unidad, idioma } : { magnitud: 'numero', idioma });

/**
 * Los errores con nombre de las dos preguntas con sus valores (fracciones exactas, P = el porcentaje, A = la parte,
 * T = el total). `null` si no se aplican, dan lo bueno o no son un decimal exacto (un periódico nunca es opción).
 */
const sinRepetir = (lista, bien) => {
  const vistos = [bien];
  return lista.flatMap(([error, v]) => {
    if (!v || v.num <= 0 || !decimalExacto(v)) return [];
    const s = v.simplificar();
    if (vistos.some(x => x.equals(s))) return [];
    vistos.push(s);
    return [{ error, valor: s }];
  });
};
export const erroresPorcentaje = (P, A, T) => sinRepetir([
  ['decimal-sin-pasar', P.dividir(100)],
  ['dividir-al-reves', T.dividir(A)],
  ['la-parte-como-porcentaje', A],
  ['restar', T.restar(A)],
], P);
export const erroresTotal = (P, A, T) => sinRepetir([
  ['porcentaje-del-dato', P.multiplicar(A).dividir(100)],
  ['multiplicar-por-el-porcentaje', P.multiplicar(A)],
  ['sumar-el-porcentaje', A.sumar(P)],
  ['dividir-sin-el-cien', A.dividir(P)],
], T);
export const erroresParte = (P, A, T) => sinRepetir([
  ['porcentaje-sin-dividir', P.multiplicar(T)],
  ['dividir-entre-el-porcentaje', T.dividir(P)],
  ['restar-el-porcentaje', T.restar(P)],
  ['dar-el-resto', T.restar(A)],
], A);
const ERRORES = { porcentaje: erroresPorcentaje, total: erroresTotal, parte: erroresParte };

/**
 * Los errores con nombre del complementario (q = el porcentaje de los que no, A = los que sí, T = el total): tomar a
 * los que sí como el q %, calcular el q % de los que sí o sumárselo, sumar q a los que sí y dar los que no.
 */
export function erroresComplementario(it) {
  const q = fraccion(it.comp.q), A = fraccion(it.parte), T = fraccion(it.N), deA = A.multiplicar(q).dividir(100);
  return sinRepetir([
    ['complementario-olvidado', A.multiplicar(100).dividir(q)],
    ['porcentaje-de-los-que-si', deA],
    ['sumar-su-porcentaje', A.sumar(deA)],
    ['sumar-el-porcentaje', A.sumar(q)],
    ['dar-los-que-no', T.restar(A)],
  ], T);
}
export const errorComplementario = (it, escrito) =>
  erroresComplementario(it).find(e => mismoValor(escrito, cantidad(e.valor, null)))?.error ?? 'otro';

/** El nombre del error de lo escrito (una Cantidad), o 'otro'. `unidad` es la de la respuesta ('%', '€', null…). */
export function errorDe(pregunta, P, A, T, escrito, unidad = null) {
  return ERRORES[pregunta](P, A, T).find(e => mismoValor(escrito, cantidad(e.valor, unidad)))?.error ?? 'otro';
}

const aFraccion = x => (typeof x === 'string' ? val(x) : fraccion(x));
export const trioDe = it => ({ P: fraccion(it.p), A: aFraccion(it.parte), T: aFraccion(it.total ?? it.N) });

// ─── Los contextos (ejercicios 3 y 4) ──────────────────────────────────────────

/** Los contextos de porcentaje del banco de proporcion.js (nunca uno de precio) y la cota propia de p. */
export const IDS_CONTEXTOS = Object.freeze(['clase', 'encuesta', 'club', 'tiros', 'test', 'ahorros']);
export const P_CONTEXTOS = Object.freeze([5, 90]);
/** Cota propia de `ahorros`: un regalo, como mucho 60,00 € (el banco deja hasta 475,00 € con 500,00 € ahorrados). */
export const REGALO_MAX = 60;
export const PREGUNTAS = Object.freeze(['parte', 'porcentaje', 'total']);
export const ctxDe = id => CONTEXTOS.find(c => c.id === id && c.tipo === 'porcentaje');

function generarContexto1(rng, n, pregunta) {
  for (let i = 0; i < 2000; i++) {
    const ctx = ctxDe(rng.elegir(IDS_CONTEXTOS));
    const d = generarDatos(ctx, rng);
    const p = d.p.valor.num;
    if (d.p.valor.den !== 1 || p < P_CONTEXTOS[0] || p > P_CONTEXTOS[1]) continue;
    if (ctx.id === 'ahorros' && d.parte.valor.num > REGALO_MAX * d.parte.valor.den) continue;
    return { n, ctx: ctx.id, pregunta, total: guarda(d.total.valor), p, parte: guarda(d.parte.valor), nombres: d.nombres };
  }
  throw new Error('generarContexto: sin datos');
}

const generarContexto = (rng, n, pregunta) => {
  for (let i = 0; i < 200; i++) { const it = generarContexto1(rng, n, pregunta); if (!esReservado(it)) return it; }
  throw new Error('que-porcentaje: todo reservado');
};

/** Ejercicio 3: un tercio de cada pregunta (parte, porcentaje, total). */
export const generarTipo = rng => generarContexto(rng, 3, rng.elegir(PREGUNTAS));

/** Ejercicio 4: la mitad piden el porcentaje, un tercio el total y el resto la parte. */
export function generarProblema(rng) {
  const k = rng.entero(0, 5);
  return generarContexto(rng, 4, k < 3 ? 'porcentaje' : k < 5 ? 'total' : 'parte');
}

/** Las cantidades del ítem con la unidad de su contexto. */
export function datosDe(item) {
  const ctx = ctxDe(item.ctx);
  return {
    total: cantidad(val(item.total), ctx.datos.total.unidad ?? null),
    p: cantidad(item.p, '%'),
    parte: cantidad(val(item.parte), ctx.datos.parte.unidad ?? null),
    nombres: item.nombres,
  };
}

/** La Cantidad que se pide. */
export const respuestaDe = item => {
  const d = datosDe(item);
  return item.pregunta === 'porcentaje' ? d.p : item.pregunta === 'total' ? d.total : d.parte;
};

/** La unidad de lectura de lo que se pide ('%', '€' o null si son personas, tiros, preguntas). */
export const unidadLectura = item => (item.pregunta === 'porcentaje' ? '%' : ctxDe(item.ctx).datos[item.pregunta].unidad ?? null);

/** Lo que va tras el campo: '%', '€', 'alumnos'… */
export function unidadDeCampo(item, idioma) {
  if (item.pregunta === 'porcentaje') return '%';
  const spec = ctxDe(item.ctx).datos[item.pregunta];
  return spec.etiqueta ? spec.etiqueta[idioma][1] : spec.unidad;
}

/** Un dato ('total' o 'parte') como texto con su unidad: «25 alumnos», «12,00 €». */
export function textoDato(item, clave, idioma) {
  const spec = ctxDe(item.ctx).datos[clave];
  const v = val(item[clave]);
  if (spec.etiqueta) return `${numeroATexto(v, idioma)} ${spec.etiqueta[idioma][v.equals(fraccion(1)) ? 0 : 1]}`;
  return aTexto(cantidad(v, spec.unidad), idioma);
}

export const aciertaProblema = (item, escrito) => mismoValor(escrito, respuestaDe(item));

export function errorProblema(item, escrito) {
  const { P, A, T } = { P: fraccion(item.p), A: val(item.parte), T: val(item.total) };
  return errorDe(item.pregunta, P, A, T, escrito, unidadLectura(item));
}
