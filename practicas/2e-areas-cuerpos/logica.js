// Práctica de 2.º «Áreas de cuerpos» (`2e-areas-cuerpos`, ficha 43 del reparto P2E): lógica pura (sin DOM ni red), probada
// por fuerza bruta en `tests/practicas-2e-areas-cuerpos.test.js`. Todo sale de `_comun/cuerpos.js` (áreas con su paso a
// paso, Pitágoras en el espacio, errores típicos, figuras y desarrollos). Todas las respuestas son un campo con su unidad.
//
//   Ej. 1  2E-CUE-08  área lateral o total de un prisma recto (cubo, ortoedro, base cuadrada, triangular o hexagonal)
//   Ej. 2  2E-CUE-09  área lateral o total de un cilindro (con el radio o con el diámetro)
//   Ej. 3  2E-CUE-10  área lateral o total de una pirámide cuadrangular (con la apotema o con la altura: Pitágoras)
//   Ej. 4  2E-CUE-11  área lateral o total de un cono, o área de una esfera
//   Ej. 5  2E-CUE-12  Pitágoras en el espacio: diagonal de un ortoedro, altura de una pirámide o de un cono
//
// Medidas en cm; π ≈ 3,14 (la pieza común acepta también el resultado en función de π y el de la tecla π).

import * as C from '../_comun/cuerpos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const nombreError = id => C.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'lateral-por-total', 'total-por-lateral', 'una-base', 'perimetro-por-area-base', 'altura-por-apotema',
  'altura-por-generatriz', 'esfera-sin-cuatro', 'diametro-como-radio', 'mitad-del-radio',
  'quedarse-en-d', 'sin-raiz', 'sumar-en-vez-de-restar', 'lado-en-vez-de-mitad', 'sumar-las-medidas',
  'unidad-cubica-en-area', 'unidad-lineal',
];

// --- Casos reservados -------------------------------------------------------------------

const num = x => String(Number(x));
const claveSpec = s => [s.tipo, s.n, s.lado, s.arista, s.largo, s.ancho, s.alto, s.altura, s.radio, s.generatriz, s.apotema, s.apotemaBase, s.alturaBase]
  .filter(v => v !== undefined).join('-');
export const clave1 = it => `1|${claveSpec(it.spec)}|${it.pedido}`;
export const clave2 = it => `2|${claveSpec(it.spec)}|${it.dato}|${it.pedido}`;
export const clave3 = it => `3|${claveSpec(it.spec)}|${it.dato}|${it.pedido}`;
export const clave4 = it => `4|${claveSpec(it.spec)}|${it.dato}|${it.pedido}`;
export const clave5 = it => `5|${it.familia}|${claveSpec(it.spec)}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
export const huellaDe = (ejercicio, item) => C.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Cotas de realismo (todo en cm; figuras abstractas, sin contexto) --------------------------

export const COTAS = {
  arista: [2, 9], lado: [3, 10], altura: [3, 24], radio: [2, 12], diametro: [4, 24], generatriz: [5, 30],
  // Lo plano se evita: un cono con h < r/2 o una pirámide con h < lado/3 apenas se ve.
  conoMinimo: 0.5, piramideMinimo: 1 / 3,
  // Ninguna respuesta con más de dos decimales (en inglés, «451.375» se lee como millares o decimal).
  decimalesMax: 2,
};

export const cuerpoDe = spec => C.cuerpo({ unidad: 'cm', ...spec });
const entero = x => Number.isInteger(Number(x));

// --- Lectura y corrección de lo que teclea el alumno ------------------------------------------

/** El resultado exacto del ítem (`Resultado` de la pieza: exacto con π, unidad, valor, pasos, texto). */
export function solucion(it) {
  switch (it.ej) {
    case 1: case 2: case 3: case 4: return C.areas(cuerpoDe(it.spec))[it.pedido];
    case 5: { const p = C.pitagorasEspacio(casoPitagoras(it)); return C.resultado(p.valor, 'cm', p.pasos); }
    default: throw new Error(`ejercicio ${it.ej}`);
  }
}
/** { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const r = C.leerMedida(t, { unidad: solucion(it).unidad, idioma });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: r.mensaje };
}

/** Los candidatos a distractor del ítem, con su error: [{ valor, error }] distintos de la correcta. */
export function cands(it) {
  const sol = solucion(it).valor;
  if (it.ej === 5) {
    const caso = casoPitagoras(it);
    const ids = { ortoedro: ['quedarse-en-d', 'sin-raiz', 'sumar-las-medidas'], piramide: ['sin-raiz', 'sumar-en-vez-de-restar', 'lado-en-vez-de-mitad'], cono: ['sin-raiz', 'sumar-en-vez-de-restar'] }[it.familia];
    return C.distractores(ids.map(id => [id, caso]), sol);
  }
  const c = cuerpoDe(it.spec), q = it.pedido, total = q === 'total';
  const tamano = it.dato === 'diametro' ? 'diametro-como-radio' : 'mitad-del-radio';
  const cambio = total ? 'lateral-por-total' : 'total-por-lateral';
  let ids;
  switch (it.ej) {
    case 1: ids = [[cambio, c], ...(total ? [['una-base', c]] : [])]; break;
    case 2: ids = [[cambio, c], ...(total ? [['una-base', c], ['perimetro-por-area-base', c]] : []), [tamano, c, q]]; break;
    case 3: ids = [[cambio, c], ...(it.dato === 'altura' ? [['altura-por-apotema', c, q]] : [])]; break;
    case 4:
      ids = it.spec.tipo === 'esfera'
        ? [['esfera-sin-cuatro', c], [tamano, c, q]]
        : [[cambio, c], ['altura-por-generatriz', c, q], ...(total ? [['perimetro-por-area-base', c]] : [])];
      break;
    default: throw new Error(`ejercicio ${it.ej}`);
  }
  return C.distractores(ids, sol);
}

/** Corrige lo escrito: { acierto, error } (error = nombre del error típico, 'otro-error' o null si acierta). */
export function evaluar(it, texto, idioma = 'es') {
  const sol = solucion(it);
  const r = C.comprobarMedida(texto, sol, { idioma });
  if (r.ok) return { acierto: true, error: null };
  if (r.motivo === 'dimension' && ERRORES_USADOS.includes(r.error)) return { acierto: false, error: r.error };
  const leido = C.leerMedida(texto, { unidad: sol.unidad, idioma });
  if (leido.ok) {
    const c = cands(it).find(x => C.mismaMedida(leido.valor, x.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}

// --- Ej. 1: prisma recto ----------------------------------------------------------------------

// Alturas de la base «de clase» (una cifra decimal, como en la pizarra): lado → apotema del hexágono y altura del triángulo.
const APOTEMA_HEXAGONO = { 4: 3.5, 6: 5.2, 8: 6.9, 10: 8.7 };
const ALTURA_TRIANGULO = { 4: 3.5, 6: 5.2, 8: 6.9, 10: 8.7 };
const FAMILIAS1 = ['cubo', 'ortoedro', 'cuadrangular', 'triangular', 'hexagonal'];

export function generar1Bruto(rng) {
  const familia = rng.elegir(FAMILIAS1);
  let spec;
  switch (familia) {
    case 'cubo': spec = { tipo: 'cubo', arista: rng.entero(2, 9) }; break;
    case 'ortoedro': {
      const [a, b, c] = rng.barajar([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 3);
      spec = { tipo: 'ortoedro', largo: Math.max(a, b), ancho: Math.min(a, b), alto: c }; break;
    }
    case 'cuadrangular': { const lado = rng.entero(3, 9); let altura = rng.entero(4, 14); if (altura === lado) altura++; spec = { tipo: 'prisma', n: 4, lado, altura }; break; }
    case 'triangular': { const lado = rng.elegir([4, 6, 8, 10]); spec = { tipo: 'prisma', n: 3, lado, altura: rng.entero(4, 14), alturaBase: ALTURA_TRIANGULO[lado] }; break; }
    default: { const lado = rng.elegir([4, 6, 8, 10]); spec = { tipo: 'prisma', n: 6, lado, altura: rng.entero(4, 14), apotemaBase: APOTEMA_HEXAGONO[lado] }; }
  }
  return { ej: 1, spec, pedido: rng.elegir(['lateral', 'total']) };
}
export const generar1 = sinReservados(1, generar1Bruto);

// --- Ej. 2: cilindro --------------------------------------------------------------------------

export function generar2Bruto(rng) {
  const radio = rng.entero(2, 10), dato = rng.elegir(['radio', 'diametro']);
  return { ej: 2, spec: { tipo: 'cilindro', radio, altura: rng.entero(3, 20) }, dato, pedido: rng.elegir(['lateral', 'total']) };
}
export const generar2 = sinReservados(2, generar2Bruto);

// --- Ej. 3: pirámide cuadrangular ---------------------------------------------------------------

/** Pirámides de base cuadrada con lado, altura y apotema enteros y sin aplastar. */
export const PIRAMIDES = C.ternasCuerpo('piramide', { max: 30 })
  .map(t => ({ lado: Number(t.lado.valueOf ? t.lado.valueOf() : t.lado), altura: Number(t.altura.valueOf ? t.altura.valueOf() : t.altura), apotema: Number(t.apotema.valueOf ? t.apotema.valueOf() : t.apotema) }))
  .filter(t => [t.lado, t.altura, t.apotema].every(entero) && t.altura >= t.lado * COTAS.piramideMinimo && t.lado >= 4 && t.lado <= 24);

export function generar3Bruto(rng) {
  const t = rng.elegir(PIRAMIDES);
  return { ej: 3, spec: { tipo: 'piramide', n: 4, lado: t.lado, altura: t.altura, apotema: t.apotema }, dato: rng.elegir(['apotema', 'altura']), pedido: rng.elegir(['lateral', 'total']) };
}
export const generar3 = sinReservados(3, generar3Bruto);

// --- Ej. 4: cono y esfera -------------------------------------------------------------------------

export const CONOS = C.ternasCuerpo('cono', { max: 30 })
  .map(t => ({ radio: Number(t.radio.valueOf ? t.radio.valueOf() : t.radio), altura: Number(t.altura.valueOf ? t.altura.valueOf() : t.altura), generatriz: Number(t.generatriz.valueOf ? t.generatriz.valueOf() : t.generatriz) }))
  .filter(t => [t.radio, t.altura, t.generatriz].every(entero) && t.altura >= t.radio * COTAS.conoMinimo && t.radio >= 3 && t.radio <= COTAS.radio[1]);

export function generar4Bruto(rng) {
  if (rng.azar() < 0.5) {
    const t = rng.elegir(CONOS);
    return { ej: 4, spec: { tipo: 'cono', radio: t.radio, altura: t.altura, generatriz: t.generatriz }, dato: 'radio', pedido: rng.elegir(['lateral', 'total']) };
  }
  return { ej: 4, spec: { tipo: 'esfera', radio: rng.entero(2, 12) }, dato: rng.elegir(['radio', 'diametro']), pedido: 'total' };
}
export const generar4 = sinReservados(4, generar4Bruto);

// --- Ej. 5: Pitágoras en el espacio ------------------------------------------------------------------

/** Ortoedros con la diagonal de la base y la del cuerpo enteras: [a, b, c, d, D], con D ≤ 40. */
export const ORTOEDROS = C.ORTOEDROS_EXACTOS.filter(x => x[4] <= 40 && x[0] >= 2 && x[0] <= 24 && x[1] <= 24 && x[2] <= 24);
export const FAMILIAS5 = ['ortoedro', 'piramide', 'cono'];

export function generar5Bruto(rng) {
  const familia = rng.elegir(FAMILIAS5);
  if (familia === 'ortoedro') {
    const [a, b, c] = rng.elegir(ORTOEDROS);
    const [largo, ancho] = rng.azar() < 0.5 ? [a, b] : [b, a];
    return { ej: 5, familia, spec: { tipo: 'ortoedro', largo, ancho, alto: c } };
  }
  if (familia === 'piramide') {
    const t = rng.elegir(PIRAMIDES);
    return { ej: 5, familia, spec: { tipo: 'piramide', n: 4, lado: t.lado, altura: t.altura, apotema: t.apotema } };
  }
  const t = rng.elegir(CONOS);
  return { ej: 5, familia, spec: { tipo: 'cono', radio: t.radio, altura: t.altura, generatriz: t.generatriz } };
}
export const generar5 = sinReservados(5, generar5Bruto);

export function casoPitagoras(it) {
  const s = it.spec;
  if (it.familia === 'ortoedro') return { tipo: 'diagonal-ortoedro', largo: s.largo, ancho: s.ancho, alto: s.alto, unidad: 'cm' };
  if (it.familia === 'piramide') return { tipo: 'altura-piramide', lado: s.lado, apotema: s.apotema, unidad: 'cm' };
  return { tipo: 'altura-cono', radio: s.radio, generatriz: s.generatriz, unidad: 'cm' };
}

// --- Lo que se rotula en la figura del enunciado --------------------------------------------------

export function rotulosDe(it) {
  const s = it.spec;
  switch (s.tipo) {
    case 'cubo': return { arista: true };
    case 'ortoedro': return it.ej === 5 ? { largo: true, ancho: true, alto: true, diagonal: 'D' } : { largo: true, ancho: true, alto: true };
    case 'prisma': return { lado: true, altura: true, ...(s.n === 3 ? { alturaBase: true } : {}), ...(s.n === 6 ? { apotemaBase: true } : {}) };
    case 'cilindro': return { [it.dato]: true, altura: true };
    case 'piramide':
      if (it.ej === 5) return { lado: true, apotema: true, altura: 'h' };
      return { lado: true, ...(it.dato === 'apotema' ? { apotema: true } : { altura: true }) };
    case 'cono': return it.ej === 5 ? { radio: true, generatriz: true, altura: 'h' } : { radio: true, altura: true, generatriz: true };
    case 'esfera': return { [it.dato]: true };
    default: throw new Error(s.tipo);
  }
}

/** El texto de un número con su unidad para el ítem (la solución, como se escribe en el idioma). */
export const solucionTexto = (it, idioma) => solucion(it).texto(idioma);
export { P, num };
