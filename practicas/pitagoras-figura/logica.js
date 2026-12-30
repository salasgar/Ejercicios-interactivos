// Práctica «Pitágoras en la figura» (PU2, tarea 263, unidad 8, paquete 3, sesiones 8-9): generadores y
// comprobaciones PUROS, con ternas exactas del acta (`TERNAS` de ../_comun/geometria.js). Las figuras las dibuja
// geometria.js desde los datos del ítem; la interfaz está en practica.js y los textos en textos.js.
// Pruebas: tests/practicas-pitagoras-figura.test.js.
//
// Ítem (los números son enteros o con un decimal; a y b son los lados que se dibujan horizontal y vertical):
//   hipotenusa  { tipo, a, b, c, pide: 'c', unidad: 'cm', reflejo, giro }
//   cateto      { tipo, a, b, c, pide: 'a'|'b', unidad: 'cm', reflejo, giro }
//   diagonal    { tipo, ctx, a: base, b: altura, c: diagonal, pide: 'c', unidad }
//   lado        { tipo, ctx: 'figura', a: base, b: altura, c: diagonal, pide: 'a'|'b', unidad } (solo en «Mezclados»)
//   Los ejercicios 1-3 llevan `mezcla: false`; el 4 saca cualquiera de los tres con `mezcla: true`.

import { TERNAS, ERRORES_TIPICOS, exacto, normalizarCaso, huella, esTerna } from '../_comun/geometria.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from './reserva.js';

const num = f => f.num / f.den;
const ternaNum = t => t.map(num);
const todas = TERNAS.map(ternaNum);
/** Ternas con los tres lados enteros (14: las del acta hasta 100). */
export const TERNAS_ENTERAS = Object.freeze(todas.filter(t => t.every(Number.isInteger)));
/** Las de las figuras sin contexto (lados de 2 a 30 cm): enteras y con decimales. */
export const FIGURA_ENTERAS = Object.freeze(TERNAS_ENTERAS.filter(t => t[2] <= 30));
export const FIGURA_DECIMALES = Object.freeze(todas.filter(t => !t.every(Number.isInteger) && t[0] >= 2 && t[2] <= 30));

/**
 * Contextos del ejercicio 3 (propios: las cotas son las de realismo del acta, y cada uno tiene tres ternas o más).
 * `lados`: [mín, máx] de cada lado; `razonMin`: el lado corto entre el largo, como mínimo.
 */
export const CONTEXTOS_DIAGONAL = Object.freeze({
  patio: { unidad: 'm', lados: [5, 40], razonMin: 0.25 },
  campo: { unidad: 'm', lados: [15, 100], razonMin: 0.4 },
  figura: { unidad: 'cm', lados: [2, 30], razonMin: 1 / 6 },
});
export const cabe = (ctx, a, b) => {
  const k = CONTEXTOS_DIAGONAL[ctx];
  return [a, b].every(v => v >= k.lados[0] && v <= k.lados[1]) && Math.min(a, b) / Math.max(a, b) >= k.razonMin;
};
export const ternasDeContexto = ctx => TERNAS_ENTERAS
  .filter(([a, b, c]) => cabe(ctx, a, b) && c <= CONTEXTOS_DIAGONAL[ctx].lados[1] * 2);
const PESOS_CTX = ['patio', 'campo', 'figura', 'figura'];

const giroAzar = rng => (rng.azar() < 0.5 ? 0 : rng.elegir([90, 180, 270]));

// ─── Lectura de lo que teclea el alumno ────────────────────────────────────────

/** «10», «10 cm», «2,5», «2.5 m»: la medida como Fraccion, o null. Sin unidad vale igual. */
export function leerMedida(texto) {
  const t = String(texto ?? '').trim().replace(/[\s  ]+/g, ' ').replace(/ ?(cm|m)$/i, '').trim();
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(t)) return null;
  const v = exacto(t);
  return v.num > 0 ? v : null;
}
const mismo = (p, q) => exacto(p).equals(exacto(q));

// ─── Generadores ───────────────────────────────────────────────────────────────

const terna = (rng, decimalesP) => rng.elegir(rng.azar() < decimalesP ? FIGURA_DECIMALES : FIGURA_ENTERAS);

function triangulo(rng, tipo, mezcla, decimalesP) {
  const [p, q, c] = terna(rng, decimalesP);
  const [a, b] = rng.azar() < 0.5 ? [p, q] : [q, p];
  const pide = tipo === 'hipotenusa' ? 'c' : rng.elegir(['a', 'b']);
  return { tipo, a, b, c, pide, unidad: 'cm', mezcla, reflejo: rng.azar() < 0.5, giro: giroAzar(rng) };
}
export const generarHipotenusa = (rng, mezcla = false, decimalesP = 0.4) => triangulo(rng, 'hipotenusa', mezcla, decimalesP);
export const generarCateto = (rng, mezcla = false, decimalesP = 0.4) => triangulo(rng, 'cateto', mezcla, decimalesP);

export function generarDiagonal(rng, mezcla = false, ctx = null) {
  const id = ctx ?? rng.elegir(PESOS_CTX);
  const [p, q, c] = rng.elegir(mezcla && id === 'figura' && rng.azar() < 1 / 3 ? FIGURA_DECIMALES : ternasDeContexto(id));
  const [a, b] = rng.azar() < 0.5 ? [p, q] : [q, p];
  return { tipo: 'diagonal', ctx: id, a, b, c, pide: 'c', unidad: CONTEXTOS_DIAGONAL[id].unidad, mezcla };
}

/** Un lado del rectángulo del que se conocen la diagonal y el otro lado (solo en «Mezclados»). */
export function generarLado(rng) {
  const [p, q, c] = rng.elegir(rng.azar() < 1 / 3 ? FIGURA_DECIMALES : FIGURA_ENTERAS.filter(t => cabe('figura', t[0], t[1])));
  // Un rectángulo estrecho (el lado corto, menos de la mitad del largo) va siempre tumbado: de pie, el rótulo de la
  // diagonal caía encima del lado largo (revisión de la 296).
  const tumbado = rng.azar() >= 0.5 || Math.min(p, q) * 2 < Math.max(p, q);
  const [a, b] = tumbado ? [Math.max(p, q), Math.min(p, q)] : [Math.min(p, q), Math.max(p, q)];
  return { tipo: 'lado', ctx: 'figura', a, b, c, pide: rng.elegir(['a', 'b']), unidad: 'cm', mezcla: true };
}

export function generarMezcla(rng) {
  const u = rng.azar();
  if (u < 1 / 3) return generarHipotenusa(rng, true, 1 / 3);
  if (u < 2 / 3) return generarCateto(rng, true, 1 / 3);
  return rng.azar() < 0.5 ? generarDiagonal(rng, true, 'figura') : generarLado(rng);
}

const ids = it => `${it.mezcla ? 'm' : it.tipo[0]}|${it.tipo}`;
export const claveItem = it => {
  const [p, q] = [it.a, it.b].sort((x, y) => x - y);
  return it.tipo === 'cateto' || it.tipo === 'lado' ? `${ids(it)}|${p}-${q}-${it.c}|${it.pide === 'a' ? it.b : it.a}` : `${ids(it)}|${it.tipo === 'diagonal' ? it.ctx : ''}|${p}-${q}-${it.c}`;
};

/** Los lados que se ven (los conocidos) del ítem, y el que se pide. */
export const conocidos = it => (it.pide === 'c' ? [it.a, it.b] : [it.c, it.pide === 'a' ? it.b : it.a]);
export const resultadoDe = it => it[it.pide];

// ─── Comprobación: qué error es una respuesta ──────────────────────────────────

const CANDIDATOS = {
  hipotenusa: it => [['sumar-sin-cuadrados', it.a, it.b], ['olvidar-la-raiz', it.a, it.b, 'hipotenusa'], ['doble-por-cuadrado', it.a, it.b, 'hipotenusa']],
  cateto: it => { const k = it.pide === 'a' ? it.b : it.a; return [['restar-los-lados', it.c, k], ['olvidar-la-raiz', it.c, k, 'cateto'], ['doble-por-cuadrado', it.c, k, 'cateto']]; },
  lado: it => CANDIDATOS.cateto(it),
  diagonal: it => [['sumar-los-lados', it.a, it.b], ['olvidar-la-raiz', it.a, it.b, 'hipotenusa'], ['doble-por-cuadrado', it.a, it.b, 'hipotenusa'], ['calcular-el-area', it.a, it.b]],
};
/** El valor de cada error con nombre del ítem: [{ valor, error }], sin lo que valga lo mismo que la respuesta. */
export function erroresDe(it) {
  const salida = [];
  for (const [id, ...args] of CANDIDATOS[it.tipo](it)) {
    const r = id === 'calcular-el-area' ? { valor: exacto(args[0]).multiplicar(exacto(args[1])).simplificar() } : ERRORES_TIPICOS[id].fn(...args, null);
    const valor = r?.valor ?? null;
    if (!valor || mismo(valor, resultadoDe(it)) || salida.some(s => mismo(s.valor, valor))) continue;
    salida.push({ valor, error: id });
  }
  return salida;
}
/** null si es la respuesta buena; si no, el nombre del error típico o 'otro-valor'. */
export function errorValor(it, valor) {
  if (mismo(valor, resultadoDe(it))) return null;
  const e = erroresDe(it).find(x => mismo(x.valor, valor));
  if (e) return e.error;
  if ((it.tipo === 'cateto' || it.tipo === 'lado') && valor.num / valor.den >= it.c) return 'sumar-buscando-cateto';
  return 'otro-valor';
}

// ─── Casos reservados (hoja y examen del paquete) ──────────────────────────────

/** El contexto del caso: el triángulo suelto, el rectángulo de la figura, o el patio o el campo. */
export const contextoDe = it => (it.tipo === 'hipotenusa' || it.tipo === 'cateto' ? 'triangulo' : it.ctx);
/** El caso del ítem como lo guardan la hoja y el examen: lo que se sabe más su contexto, sin la figura ni el giro (opción A, Juan Luis, 16-12). */
export function huellaDe(it) {
  const conoc = it.pide === 'c' ? { a: it.a, b: it.b, incognita: 'c' } : { a: it.pide === 'a' ? it.b : it.a, c: it.c, incognita: 'b' };
  return huella(`${normalizarCaso('pitagoras', conoc)}|ctx=${contextoDe(it)}`);
}
export const esReservado = it => HUELLAS_EXAMEN.has(huellaDe(it)) || CASOS_HOJA.has(huellaDe(it));
export const sinReservados = generar => rng => {
  for (let i = 0; i < 200; i++) { const it = generar(rng); if (!esReservado(it)) return it; }
  throw new Error('pitagoras-figura: todo reservado');
};

/** La cuenta por un segundo camino: la tabla de cuadrados, sin raíces. */
export const cuadrados = (it) => {
  const [p, q] = conocidos(it).map(exacto);
  const sq = f => f.multiplicar(f).simplificar();
  return it.pide === 'c' ? { suma: sq(p).sumar(sq(q)).simplificar(), lado: exacto(it.c) } : { resta: sq(p).restar(sq(q)).simplificar(), lado: exacto(resultadoDe(it)) };
};
export const esValido = it => {
  const k = it.pide === 'c' ? [it.a, it.b, it.c] : [it.a, it.b, it.c];
  return esTerna(...k) && exacto(it.a).multiplicar(exacto(it.a)).sumar(exacto(it.b).multiplicar(exacto(it.b))).simplificar().equals(exacto(it.c).multiplicar(exacto(it.c)).simplificar());
};
