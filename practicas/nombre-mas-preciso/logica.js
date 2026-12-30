// «El nombre más preciso» (PU2, tarea 265), unidad 8: la lógica de los cuatro ejercicios (U8-4C-12).
//   1. Por sus marcas         un paralelogramo dibujado y cuatro casillas: cuadrado, rectángulo, rombo, romboide
//   2. Por sus propiedades    una descripción completa (lados y ángulos) y las mismas cuatro casillas
//   3. ¿Verdadero o falso?    frases de inclusión de un banco, con la definición inclusiva
//   4. ¿Qué nombres le valen? una figura y cuatro casillas para marcar todas las que valgan
//   5. ¿Se puede construir?   tres tiras de 2 a 15 cm: triángulo, plano o no se cierra (U8-4C-09; tarea 293, idea D8.9)
// Definición inclusiva (acta, punto l): el cuadrado es rectángulo y rombo, y los cuatro son paralelogramos. Por eso
// toda pregunta de elegir un nombre pide «el nombre más preciso». Se clasifica por las marcas, nunca por la posición.
// Los ítems son JSON plano; la figura la dibuja `geometria.js` desde `{ clase, m, giro, reflejo }`.

import { verticesDe, huellaCaso, nombresQueValen, claseTrianguloPorLados, ERRORES_TIPICOS } from '../_comun/geometria.js';
import { CASOS_HOJA, HUELLAS_EXAMEN, TRIOS_HOJA, HUELLAS_TRIOS_EXAMEN } from './reserva.js';

export const CLASES = Object.freeze(['cuadrado', 'rectangulo', 'rombo', 'romboide']);
export const CASILLAS = Object.freeze(['paralelogramo', 'rectangulo', 'rombo', 'cuadrado']);

/** Lo que exige cada clase (definición inclusiva): la clase B contiene a la A si A cumple todo lo que B exige. */
export const PROPS = Object.freeze({
  cuadrado: ['lados4', 'rectos4', 'paralelos'],
  rectangulo: ['rectos4', 'paralelos'],
  rombo: ['lados4', 'paralelos'],
  paralelogramo: ['paralelos'],
});
export const ORDEN_PROPS = Object.freeze(['lados4', 'rectos4', 'paralelos']);

// ─── Casos reservados (la hoja y el examen del paquete 4) ──────────────────────

export const huellaDe = (clase, m) => huellaCaso('cuadrilatero', { vertices: verticesDe(clase, m) });
export const esReservado = (clase, m) => {
  const h = huellaDe(clase, m);
  return HUELLAS_EXAMEN.has(h) || CASOS_HOJA.some(({ tipo, ...medidas }) => huellaDe(tipo, medidas) === h);
};

// ─── Las figuras: medidas, giro y reflejo ──────────────────────────────────────

const GIROS_RECTOS = [0, 90, 180, 270];
const sinDiagonal45 = rng => { for (;;) { const g = rng.entero(0, 359); if (g % 90 !== 45) return g; } };

/** Medidas enteras que se leen: rectángulos con lados de razón 1,3 a 3,5; rombos y romboides con ángulos a 15° o más de 90°. */
export function medidasDe(rng, clase) {
  if (clase === 'cuadrado') return { lado: rng.entero(3, 8) };
  if (clase === 'rectangulo') {
    for (;;) {
      const base = rng.entero(4, 9), altura = rng.entero(2, 6);
      if (base * 10 >= altura * 13 && base * 2 <= altura * 7) return { base, altura };
    }
  }
  if (clase === 'rombo') {
    for (;;) {
      const D = rng.entero(6, 12), d = rng.entero(2, 8);
      if (D * 10 >= d * 13 && D <= 4 * d) return { D, d };
    }
  }
  for (;;) {
    const base = rng.entero(4, 9), altura = rng.entero(2, 5), desp = rng.entero(1, 4);
    const lado = Math.hypot(desp, altura);
    if (desp * 100 >= altura * 27 && altura * 100 >= desp * 84 && (base / lado >= 1.25 || base / lado <= 0.8)) return { base, altura, desp };
  }
}

/**
 * Un tercio de los cuadrados, apoyados en un vértice (45°); un tercio de los rombos, con una diagonal vertical;
 * un tercio de los rectángulos, inclinados.
 */
export function giroDe(rng, clase) {
  const tercio = rng.azar() < 1 / 3;
  if (clase === 'cuadrado') return tercio ? rng.elegir([45, 135, 225, 315]) : sinDiagonal45(rng);
  if (clase === 'rombo') return tercio ? rng.elegir(GIROS_RECTOS) : sinDiagonal45(rng);
  if (clase === 'rectangulo') return tercio ? rng.entero(15, 75) + 90 * rng.entero(0, 3) : rng.elegir(GIROS_RECTOS);
  return rng.entero(0, 359);
}

export function figuraNueva(rng, clase) {
  return { clase, m: medidasDe(rng, clase), giro: giroDe(rng, clase), reflejo: clase === 'romboide' && rng.azar() < 0.5 };
}
function figuraLibre(rng, clase) {
  for (let i = 0; i < 500; i++) {
    const f = figuraNueva(rng, clase);
    if (!esReservado(f.clase, f.m)) return f;
  }
  throw new Error('nombre-mas-preciso: sin figura');
}
/** La clave de una figura: la misma, girada o reflejada, es el mismo ítem. */
export const claveFigura = f => `${f.clase}:${Object.entries(f.m).map(([k, v]) => `${k}${v}`).join(',')}`;

// ─── Errores de nombre ─────────────────────────────────────────────────────────

const ERRORES_DE_LA_BASE = ['rombo-por-cuadrado-girado', 'cuadrado-por-rombo', 'rectangulo-por-cuadrado', 'rectangulo-por-romboide'];
/** El nombre del error de elegir `elegido` cuando la figura es `clase`: el de la base si existe; si no, `elegido-por-clase`. */
export function errorDeNombre(clase, elegido) {
  if (clase === elegido) return null;
  return ERRORES_DE_LA_BASE.find(id => ERRORES_TIPICOS[id].fn(clase) === elegido) ?? `${elegido}-por-${clase}`;
}
export const erroresNombre = it => CLASES.map(c => errorDeNombre(it.clase, c));

// ─── Ejercicio 1: Por sus marcas ───────────────────────────────────────────────

/** Una clase al azar y su figura; las cuatro casillas son siempre CLASES, en ese orden. */
export function generarMarcas(rng) { return figuraLibre(rng, rng.elegir(CLASES)); }
export const claveMarcas = it => claveFigura(it);

// ─── Ejercicio 2: Por sus propiedades ──────────────────────────────────────────

export const REDACCIONES = 3;
/** Una descripción por clase y redacción (los textos están en textos.js). */
export function generarPropiedades(rng) { return { clase: rng.elegir(CLASES), redaccion: rng.entero(0, REDACCIONES - 1) }; }
export const clavePropiedades = it => `${it.clase}:${it.redaccion}`;

// ─── Ejercicio 3: ¿Verdadero o falso? ──────────────────────────────────────────

const NOMBRES_BANCO = Object.keys(PROPS);
/**
 * El banco de frases de inclusión. Cada una es una estructura (los textos salen de ella en textos.js):
 *   todo     { a, b }      «Todo a es b»            verdadera si todo lo que exige b lo cumple a
 *   algunos  { a, b }      «Algunos a son b»        verdadera si hay una clase que es a y b a la vez (siempre el cuadrado)
 *   ninguno  { a, b }      «Ningún a es b»          la contraria de «algunos»
 *   tienen   { a, p }      «Todos los a tienen p»   verdadera si p es una de las propiedades de a
 *   posicion { id, v }     frases sobre girar o inclinar una figura, de verdad fija
 * Nada con «romboide» ni con trapecios.
 */
export function construirBanco() {
  const banco = [];
  for (const a of NOMBRES_BANCO) for (const b of NOMBRES_BANCO) if (a !== b) banco.push({ id: `todo:${a}:${b}`, tipo: 'todo', a, b });
  for (const [a, b] of [['rectangulo', 'cuadrado'], ['rombo', 'cuadrado'], ['rectangulo', 'rombo'], ['paralelogramo', 'rectangulo'], ['rombo', 'rectangulo']]) {
    banco.push({ id: `algunos:${a}:${b}`, tipo: 'algunos', a, b });
  }
  for (const [a, b] of [['rectangulo', 'rombo'], ['rombo', 'rectangulo'], ['cuadrado', 'rombo']]) banco.push({ id: `ninguno:${a}:${b}`, tipo: 'ninguno', a, b });
  for (const a of NOMBRES_BANCO) for (const p of ORDEN_PROPS) banco.push({ id: `tienen:${a}:${p}`, tipo: 'tienen', a, p });
  for (const [id, v] of [['cuadrado-girado-sigue', true], ['rectangulo-inclinado-sigue', true], ['cuadrado-girado-rombo', false], ['rectangulo-girado-deja', false]]) {
    banco.push({ id: `posicion:${id}`, tipo: 'posicion', v });
  }
  return banco;
}
export const BANCO = Object.freeze(construirBanco());

/** ¿Es verdadera la frase? (definición inclusiva, clases como conjuntos de propiedades). */
export function esVerdadera(f) {
  const tiene = (c, p) => PROPS[c].includes(p);
  switch (f.tipo) {
    case 'todo': return PROPS[f.b].every(p => tiene(f.a, p));
    case 'algunos': return PROPS.cuadrado.every(p => PROPS[f.a].includes(p) || PROPS[f.b].includes(p)) || NOMBRES_BANCO.some(c => PROPS[f.a].every(p => tiene(c, p)) && PROPS[f.b].every(p => tiene(c, p)));
    case 'ninguno': return !esVerdadera({ tipo: 'algunos', a: f.a, b: f.b });
    case 'tienen': return tiene(f.a, f.p);
    default: return f.v;
  }
}
const frases = BANCO.map(f => ({ ...f, v: esVerdadera(f) }));
const VERDADERAS = frases.filter(f => f.v), FALSAS = frases.filter(f => !f.v);

/** Mitad verdaderas, mitad falsas; después, una al azar de su grupo. */
export function generarVF(rng) {
  const v = rng.azar() < 0.5;
  return { id: rng.elegir(v ? VERDADERAS : FALSAS).id };
}
export const claveVF = it => it.id;
export const fraseDe = id => frases.find(f => f.id === id);
export const verdaderaVF = it => fraseDe(it.id).v;
/** El nombre del error de contestar mal: «es-verdadera» (la daba por falsa) o «es-falsa» (la daba por verdadera). */
export const errorVF = (it, contesto) => (contesto === verdaderaVF(it) ? null : (verdaderaVF(it) ? 'creer-que-no-es-verdadera' : 'creer-que-es-verdadera'));

// ─── Ejercicio 4: ¿Qué nombres le valen? ───────────────────────────────────────

export function generarSeleccion(rng) { return figuraLibre(rng, rng.elegir(CLASES)); }
export const claveSeleccion = it => claveFigura(it);
/** Los nombres de las cuatro casillas que valen para la clase, en el orden de pantalla. */
export const valen = clase => nombresQueValen(clase, CASILLAS);
const mismoConjunto = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/** El nombre del error de lo marcado (null si es el conjunto exacto). */
export function errorSeleccion(clase, marcados) {
  const buenos = valen(clase);
  if (mismoConjunto(marcados, buenos)) return null;
  if (marcados.some(c => !buenos.includes(c))) return 'nombre-de-mas';
  for (const id of ['exclusiva', 'olvidar-paralelogramo']) {
    const e = ERRORES_TIPICOS[id].fn(clase, CASILLAS);
    if (e && mismoConjunto(marcados, e)) return id;
  }
  return 'nombre-de-menos';
}

// ─── Ejercicio 5: ¿Se puede construir? (tarea 293, idea D8.9) ──────────────────

/** Las tiras miden de 2 a 15 cm, en centímetros enteros (560 tríos: 357 triángulos, 42 planos y 161 que no se cierran). */
export const LADO_MIN = 2, LADO_MAX = 15;
/** Las tres respuestas, en el orden de los botones. Cada una sale un tercio de las veces (al azar, las planas serían 1 de 13). */
export const CASOS_TRIO = Object.freeze(['si', 'plano', 'no-cierra']);
const ordenados = l => [...l].sort((x, y) => x - y);
/** Lo que pasa con tres tiras: el lado mayor frente a la suma de los otros dos. */
export function casoTrio(l) {
  const [a, b, c] = ordenados(l);
  return a + b > c ? 'si' : a + b === c ? 'plano' : 'no-cierra';
}
export const claseTrio = l => claseTrianguloPorLados(...l);

/** Los tríos del papel no salen: la hoja 4 en claro; el examen y el cuestionario de la semana 4, por huella. */
export const huellaTrio = l => huellaCaso('lados', ordenados(l));
export const trioReservado = l => {
  const k = ordenados(l).join('-');
  return TRIOS_HOJA.some(t => ordenados(t).join('-') === k) || HUELLAS_TRIOS_EXAMEN.has(huellaTrio(l));
};

/** Todos los tríos (a ≤ b ≤ c) de cada caso. */
export const TRIOS = Object.freeze((() => {
  const out = Object.fromEntries(CASOS_TRIO.map(k => [k, []]));
  for (let a = LADO_MIN; a <= LADO_MAX; a++) for (let b = a; b <= LADO_MAX; b++) for (let c = b; c <= LADO_MAX; c++) out[casoTrio([a, b, c])].push(Object.freeze([a, b, c]));
  return out;
})());

/** Ítem: { l: [x, y, z] }, las tres longitudes en cm en el orden en que se leen (el lado mayor no va siempre al final). */
export function generarTrio(rng) {
  const caso = rng.elegir(CASOS_TRIO);
  for (let i = 0; i < 500; i++) {
    const t = rng.elegir(TRIOS[caso]);
    if (!trioReservado(t)) return { l: rng.barajar([...t]) };
  }
  throw new Error('nombre-mas-preciso: sin tríos libres');
}
export const claveTrio = it => ordenados(it.l).join('-');
export const buenaTrio = it => casoTrio(it.l);
/**
 * El nombre del error. Decir «sí» cuando no se cierra es comprobar con el lado largo («6 + 11 > 4, así que sí»: el
 * largo más otro siempre pasa del tercero); con las planas, creer que la suma igual ya basta. Lo demás, `elegido-por-bueno`.
 */
export function errorTrio(it, elegido) {
  const buena = buenaTrio(it);
  if (elegido === buena) return null;
  if (elegido === 'si') return buena === 'plano' ? 'igual-cuenta-como-triangulo' : 'comprobar-con-el-largo';
  return `${elegido}-por-${buena}`;
}
