// Práctica de 2.º «Caza el error» del tema Proporcionalidad y porcentajes (`2e-errores-pro`, ficha 68 del reparto P2E, destreza
// 2E-PRO-26): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-pro.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son errores típicos del tema,
// con los números del ítem. Nada de «nombra el error» ni de «¿quién acierta?».
//
//   Ej. 1  El término que falta de una proporción           (ej. 1 de `2e-magnitudes`)
//   Ej. 2  Regla de tres directa o inversa                   (ej. 1 y 2 de `2e-proporcionalidad`)
//   Ej. 3  El p % de una cantidad, o un aumento o disminución (ej. 3 de `2e-porcentajes` y ej. 1 de `2e-variaciones`)
//   Ej. 4  La cantidad inicial o el porcentaje de variación  (ej. 2 y 3 de `2e-variaciones`)
//
// Un ítem es DATOS: el ítem original de la práctica de origen más `ej`, `sub` y las opciones { valor, error }. El valor es un
// racional { n, d } irreducible con enteros; solo se ofrecen valores que son un decimal exacto de hasta 3 cifras (así se escriben).
//
// Cotas de realismo (las comprueba el test), además de las de las prácticas de origen:
//   toda opción es un decimal exacto de 3 cifras decimales como mucho, positivo y no mayor de 10 000 000 (de 1000 si es un
//   porcentaje: ej. 4, subtipo 2).

import { huella } from '../_comun/proporcion.js';
import * as MA from '../2e-magnitudes/logica.js';
import * as PR from '../2e-proporcionalidad/logica.js';
import * as PC from '../2e-porcentajes/logica.js';
import * as VA from '../2e-variaciones/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Nombres de los errores --------------------------------------------------------------------------------------------

export const nombreError = id => MA.ERRORES_PROPIOS[id]?.nombre ?? PR.ERRORES_PROPIOS[id]?.nombre ?? PC.ERRORES_PROPIOS[id]?.nombre
  ?? VA.ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Reservados -----------------------------------------------------------------------------------------------------------

const CLAVES = {
  1: it => MA.clave1(originalDe(it)),
  2: it => `${it.sub}|${PR.clave1(originalDe(it))}`,
  3: it => `${it.sub}|${it.sub === 1 ? PC.clave3(originalDe(it)) : VA.clave1(originalDe(it))}`,
  4: it => `${it.sub}|${it.sub === 1 ? VA.clave2(originalDe(it)) : VA.clave3(originalDe(it))}`,
};
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

// --- Lo que aporta cada práctica de origen -------------------------------------------------------------------

const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
const rac = (n, d = 1) => { const g = mcd(n, d); return { n: n / g, d: d / g }; };
const clave = r => `${r.n}/${r.d}`;
/** ¿Se escribe como decimal de hasta 3 cifras? */
export const decimalDe = r => {
  for (let k = 0; k <= 3; k++) if ((r.n * 10 ** k) % r.d === 0) return { m: (r.n * 10 ** k) / r.d, k };
  return null;
};
const presentable = c => c.n > 0 && c.d > 0 && decimalDe(rac(c.n, c.d)) !== null && c.n / c.d <= 10_000_000;

const SUBS = {
  1: [{ bruto: rng => MA.generarEj1(rng), correcta: it => rac(MA.respuestaEj1(it)), errores: MA.erroresEj1 }],
  2: [
    { bruto: rng => PR.generarDirecta(rng), correcta: it => rac(PR.respuestaDirecta(it)), errores: PR.erroresDirecta },
    { bruto: rng => PR.generarInversa(rng), correcta: it => rac(PR.respuestaInversa(it)), errores: PR.erroresInversa },
  ],
  3: [
    { bruto: rng => PC.generar3(rng), correcta: it => rac(PC.respuesta3(it).n, PC.respuesta3(it).d), errores: PC.errores3 },
    { bruto: rng => VA.generar1(rng), correcta: it => rac(VA.respuesta1(it).n, VA.respuesta1(it).d), errores: VA.errores1 },
  ],
  4: [
    { bruto: rng => VA.generar2(rng), correcta: it => rac(VA.respuesta2(it).n, VA.respuesta2(it).d), errores: VA.errores2 },
    { bruto: rng => VA.generar3(rng), correcta: it => rac(VA.respuesta3(it).n, VA.respuesta3(it).d), errores: VA.errores3 },
  ],
};

/** Tres errores con nombre, de valores distintos entre sí y de la buena, o null. */
function barajaOpciones(rng, valor, cands, max = 10_000_000) {
  const malos = [];
  for (const c of rng.barajar(cands)) {
    const v = rac(c.n, c.d);
    if (!c.id || !presentable(c) || c.n / c.d > max || clave(v) === clave(valor)) continue;
    if (malos.some(m => m.error === c.id || clave(m.valor) === clave(v))) continue;
    malos.push({ valor: v, error: c.id });
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor, error: null }, ...malos]);
  return { opciones, correcta: opciones.findIndex(o => o.error === null) };
}

function generador(ej) {
  const subs = SUBS[ej];
  return rng => {
    for (let i = 0; i < 1000; i++) {
      const sub = subs.length === 1 ? 1 : 1 + Math.floor(rng.azar() * subs.length);
      const m = subs[sub - 1];
      const it = m.bruto(rng);
      const valor = m.correcta(it);
      if (!presentable(valor)) continue;
      const res = barajaOpciones(rng, valor, m.errores(it), ej === 4 && sub === 2 ? 1000 : undefined);
      if (!res) continue;
      const item = { ...it, ej, sub, ...res };
      if (!esReservado(ej, item)) return item;
    }
    throw new Error(`ej. ${ej}: no sale un ítem con tres errores distintos`);
  };
}

export const generar1 = generador(1);
export const generar2 = generador(2);
export const generar3 = generador(3);
export const generar4 = generador(4);
export const clave1 = CLAVES[1];
export const clave2 = CLAVES[2];
export const clave3 = CLAVES[3];
export const clave4 = CLAVES[4];
export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;

/** El ítem tal como lo entienden las funciones de la práctica de origen (sin las opciones). */
export function originalDe(it) {
  const { opciones, correcta, ej, sub, ...resto } = it;
  return resto;
}
