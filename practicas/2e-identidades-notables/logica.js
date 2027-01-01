// Práctica de 2.º «Identidades notables» (`2e-identidades-notables`, ficha 26 del reparto P2E): lógica pura (sin DOM ni
// red), probada por fuerza bruta en `tests/practicas-2e-identidades-notables.test.js`. Los generadores devuelven DATOS:
// un monomio es `{ c, l }` (coeficiente entero y letra, '' si es un número); los textos los pone `textos.js`.
//
//   Ej. 1  desarrollar (u + v)² o (u − v)²: se teclea el desarrollo reducido.
//   Ej. 2  desarrollar (u + v)(u − v): se teclea el desarrollo reducido.
//   Ej. 3  al revés: dado el desarrollo, dos casillas de (□ + □)² o cuatro de (□ + □)(□ − □).

import { huella } from '../_comun/proporcion.js';
import { monomio, leerPolinomio, sumandos, identidadNotable, ERRORES_TIPICOS } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'copia-los-cuadrados': { nombre: P('Ha escrito los cuadrados (x², 9…) en vez de sus raíces (x, 3…)', 'Wrote the squares (x², 9…) instead of their roots (x, 3…)') },
  'signo-del-segundo': { nombre: P('Ha puesto mal el signo del segundo término', 'Got the sign of the second term wrong') },
  'no-conjugados': { nombre: P('Los dos factores no son «suma» y «diferencia» de los mismos términos', 'The two factors are not a sum and a difference of the same two terms') },
};
const USADOS = [
  'cuadrado-sin-doble-producto', 'doble-producto-sin-2', 'signo-doble-producto', 'cuadrado-negativo', 'coeficiente-sin-elevar',
  'suma-por-diferencia-mas', 'suma-por-diferencia-como-cuadrado',
];
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Monomios y textos ---------------------------------------------------------------------

/** El monomio `{ c, l }` como Polinomio. */
export const pol = m => monomio(m.c, m.l ? { [m.l]: 1 } : {});
/** Texto de un monomio con signo propio: 3x, −2y, 5. */
export const txt = m => pol(m).aTexto();
/** «u + v» o «u − v» con el orden y el signo tal como se escriben (no se reordena). */
export function binomio(u, v) {
  const neg = v.c < 0;
  return `${txt(u)} ${neg ? '−' : '+'} ${txt({ c: Math.abs(v.c), l: v.l })}`;
}
/** El mismo binomio en ASCII, para las claves. */
const bin = (u, v) => `${pol(u).clave()}${v.c < 0 ? '-' : '+'}${pol({ c: Math.abs(v.c), l: v.l }).clave()}`;
const cuadrado = (m) => pol(m).potencia(2);

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `(${bin(it.u, it.v)})^2`;
export const clave2 = it => (it.ord === 'sd' ? `(${bin(it.u, it.v)})(${bin(it.u, { c: -it.v.c, l: it.v.l })})` : `(${bin(it.u, { c: -it.v.c, l: it.v.l })})(${bin(it.u, it.v)})`);
export const clave3 = it => (it.kind === 'cuadrado' ? `${it.kind}|${clave1(it)}` : `${it.kind}|${clave2({ ...it, ord: 'sd' })}`);
const CLAVES = [null, clave1, clave2, clave3];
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

// --- Los binomios que se generan -------------------------------------------------------------
// Cotas: coeficientes de 1 a 5 delante de una letra, números de 1 a 12 (de 1 a 9 en el cuadrado de una suma o diferencia), dos letras
// con coeficientes de 1 a 4. Siempre u y v no semejantes (nunca (x + 3x)²).

export const LETRAS = ['x', 'a', 'y', 'n', 'm'];
export const PAREJAS = [['x', 'y'], ['a', 'b'], ['m', 'n']];
export const COTAS = { coefLetra: 5, numero: 12, numeroCuadrado: 9, coefDosLetras: 4, coefNumeroConLetra: 3 };

/** `maxNum`: el mayor número suelto; plantillas: A (x ± n), B (kx ± n), C (n ± kx), D (ax ± by). */
function binomioAzar(rng, maxNum) {
  const plantilla = rng.elegir(['A', 'A', 'B', 'B', 'C', 'D']);
  const L = rng.elegir(LETRAS);
  if (plantilla === 'A') return { plantilla, u: { c: 1, l: L }, v: { c: rng.entero(1, maxNum), l: '' } };
  if (plantilla === 'B') return { plantilla, u: { c: rng.entero(2, 5), l: L }, v: { c: rng.entero(1, Math.min(maxNum, 9)), l: '' } };
  if (plantilla === 'C') return { plantilla, u: { c: rng.entero(2, maxNum), l: '' }, v: { c: rng.entero(1, 3), l: L } };
  const [p, q] = rng.elegir(PAREJAS);
  return { plantilla, u: { c: rng.entero(1, 4), l: p }, v: { c: rng.entero(1, 4), l: q } };
}

// --- Ejercicio 1: el cuadrado de una suma o de una diferencia ------------------------------------

/** El desarrollo que se pide. */
export const respuesta1 = it => pol(it.u).sumar(pol(it.v)).potencia(2);
function base1(rng) {
  const { plantilla, u, v } = binomioAzar(rng, COTAS.numeroCuadrado);
  const s = rng.elegir([1, -1]);
  return { ej: 1, plantilla, u, v: { c: s * v.c, l: v.l } };
}
export function errores1(it) {
  const u = pol(it.u), v = pol(it.v);
  const buena = respuesta1(it);
  const cand = USADOS.slice(0, 5).map(id => ({ id, valor: ERRORES_TIPICOS[id].fn(u, v) }));
  return depurar(cand, buena);
}
export const generar1 = sinReservados(1, rng => {
  for (let i = 0; i < 500; i++) { const it = base1(rng); if (errores1(it).length >= 2) return it; }
  throw new Error('No se encuentra un ítem del ej. 1');
});

// --- Ejercicio 2: suma por diferencia -------------------------------------------------------------

export const respuesta2 = it => cuadrado(it.u).restar(cuadrado(it.v));
function base2(rng) {
  const { plantilla, u, v } = binomioAzar(rng, COTAS.numero);
  return { ej: 2, plantilla, u, v, ord: rng.elegir(['sd', 'ds']) };
}
export function errores2(it) {
  const u = pol(it.u), v = pol(it.v);
  const buena = respuesta2(it);
  const cand = ['suma-por-diferencia-mas', 'suma-por-diferencia-como-cuadrado'].map(id => ({ id, valor: ERRORES_TIPICOS[id].fn(u, v) }));
  return depurar(cand, buena);
}
export const generar2 = sinReservados(2, rng => {
  for (let i = 0; i < 500; i++) { const it = base2(rng); if (errores2(it).length >= 2) return it; }
  throw new Error('No se encuentra un ítem del ej. 2');
});

function depurar(candidatos, buena) {
  const salida = [];
  for (const { id, valor } of candidatos) {
    if (!valor || valor.equals(buena) || salida.some(s => s.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

// --- Lo que teclea el alumno (ejercicios 1 y 2) ------------------------------------------------

const MSG = {
  'sin-parentesis': P('Escribe el desarrollo, sin paréntesis ni productos: solo sumas y restas de términos.', 'Type the expansion, without brackets or products: just sums and differences of terms.'),
  'sin-reducir': P('Junta los términos semejantes: no debe haber dos términos iguales en la letra.', 'Collect the like terms: there must not be two terms with the same letter part.'),
};
const letrasDe = it => [...new Set([it.u.l, it.v.l].filter(Boolean))];

/** Lee lo tecleado: { ok, valor } o { ok: false, mensaje: { es, en } }. */
export function leerDesarrollo(texto, it) {
  const t = String(texto ?? '');
  if (/[()[\]{}·*×]/.test(t)) return { ok: false, motivo: 'sin-parentesis', mensaje: MSG['sin-parentesis'] };
  const r = leerPolinomio(t, { letras: letrasDe(it), maxGrado: 2 });
  if (!r.ok) return r;
  if (sumandos(r.ast).length !== r.valor.numeroDeTerminos() || r.valor.esCero()) return { ok: false, motivo: 'sin-reducir', mensaje: MSG['sin-reducir'] };
  return r;
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. */
export function error12(it, valor) {
  const buena = it.ej === 1 ? respuesta1(it) : respuesta2(it);
  if (valor.equals(buena)) return null;
  const lista = it.ej === 1 ? errores1(it) : errores2(it);
  return lista.find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}
export const error1 = (it, valor) => error12(it, valor);
export const error2 = (it, valor) => error12(it, valor);

// --- Ejercicio 3: al revés ---------------------------------------------------------------------

/** El desarrollo que se muestra: el cuadrado, o u² − v² en ese orden. */
export const desarrollo3 = it => (it.kind === 'cuadrado' ? respuesta1(it) : respuesta2(it));
export function base3(rng) {
  const kind = rng.elegir(['cuadrado', 'producto']);
  if (kind === 'cuadrado') {
    const { plantilla, u, v } = binomioAzar(rng, COTAS.numeroCuadrado);
    return { ej: 3, kind, plantilla, u, v: { c: rng.elegir([1, -1]) * v.c, l: v.l } };
  }
  const { plantilla, u, v } = binomioAzar(rng, COTAS.numero);
  return { ej: 3, kind, plantilla, u, v };
}
export const generar3 = sinReservados(3, rng => {
  for (let i = 0; i < 500; i++) {
    const it = base3(rng);
    if (it.kind === 'cuadrado' && errores1({ ...it, ej: 1 }).length < 2) continue;
    return it;
  }
  throw new Error('No se encuentra un ítem del ej. 3');
});
/** Cuántas casillas tiene: 2 para (□ + □)², 4 para (□ + □)(□ − □). */
export const casillas3 = it => (it.kind === 'cuadrado' ? 2 : 4);

/** Lee una casilla: un monomio no nulo, con las letras del ítem. */
export function leerCasilla(texto, it) {
  const r = leerPolinomio(String(texto ?? ''), { letras: letrasDe(it), maxGrado: 1 });
  if (!r.ok) return r;
  if (!r.valor.esMonomio() || r.valor.esCero()) return { ok: false, motivo: 'no-monomio', mensaje: P('En cada casilla va un solo término (como 2x o −3), distinto de 0.', 'Each box takes a single term (like 2x or −3), not 0.') };
  return r;
}
const mismoConSigno = (p, q) => p.equals(q) || p.equals(q.opuesto());

/** `c`: los polinomios de las casillas. null si acierta; si no, el id del error o 'otro-error'. */
export function error3(it, c) {
  if (it.kind === 'cuadrado') {
    const [a, b] = c;
    if (a.sumar(b).potencia(2).equals(desarrollo3(it))) return null;
    const cuadrados = [cuadrado(it.u), cuadrado(it.v)];
    if ((mismoConSigno(a, cuadrados[0]) && mismoConSigno(b, cuadrados[1])) || (mismoConSigno(a, cuadrados[1]) && mismoConSigno(b, cuadrados[0]))) return 'copia-los-cuadrados';
    const contrario = pol(it.u).restar(pol(it.v));
    if (a.sumar(b).potencia(2).equals(contrario.potencia(2))) return 'signo-del-segundo';
    return 'otro-error';
  }
  const [a, b, cc, d] = c;
  const buena = desarrollo3(it);
  if (a.sumar(b).multiplicar(cc.restar(d)).equals(buena) && ((a.equals(cc) && b.equals(d)) || (a.equals(d) && b.equals(cc)))) return null;
  const cuadrados = [cuadrado(it.u), cuadrado(it.v)];
  if ([a, b, cc, d].some(m => cuadrados.some(q => mismoConSigno(m, q)))) return 'copia-los-cuadrados';
  if (a.sumar(b).multiplicar(cc.restar(d)).equals(buena)) return 'no-conjugados';
  return 'otro-error';
}

/** La solución que se enseña, (x − 3)² o (x + 5)(x − 5). */
export function solucion3(it) {
  if (it.kind === 'cuadrado') return identidadNotable(desarrollo3(it)).texto;
  return `(${txt(it.u)} + ${txt(it.v)})(${txt(it.u)} − ${txt(it.v)})`;
}

/** Las formas correctas, para los tests: las casillas de una respuesta buena. */
export function casillasBuenas(it) {
  return it.kind === 'cuadrado' ? [pol(it.u), pol(it.v)] : [pol(it.u), pol(it.v), pol(it.u), pol(it.v)];
}
