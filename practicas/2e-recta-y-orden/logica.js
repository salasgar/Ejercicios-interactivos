// Práctica de 2.º «Ordenar y situar en la recta» (`2e-recta-y-orden`, ficha 19 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-recta-y-orden.test.js`. Los generadores devuelven DATOS.
//
// Cotas (para que se lea a 375 px y las cuentas se hagan a mano):
//   ej. 1  denominadores de 2 a 12 (de 2 a 8 en la primera, que se amplía por 2 o 3 cuando son iguales); |valor| ≤ 2; numerador ≠ 0;
//          ninguna vale un entero (ni 3/3 ni 8/4).
//   ej. 2  la recta tiene como mucho 8 marcas (7 huecos de 45 px como mínimo): un tramo de 1 unidad con 2 a 7 partes, o de 2
//          unidades con 2 o 3 partes; el tramo empieza entre −3 y 2; el punto no cae en un entero. Decimal solo con 2, 4 o 5 partes.
//   ej. 3  extremos de 0 a 3 cifras decimales, parte entera de 0 a 9 en el primero (también negativos; el segundo puede llegar a 12), separados 1 a 3 unidades de la última cifra.
//   ej. 4  cuatro valores distintos m/20 con m de 1 a 30 (de 0,05 a 1,5), en fracción (denominador 2 a 25), decimal o porcentaje.

import { huella } from '../_comun/proporcion.js';
import {
  fraccion, comparar as cmpFr, compararSoloNumeradores, compararSoloDenominadores, ignoraElSigno,
} from '../_comun/fracciones.js';
import { aDecimal, comparar as cmpDec, aTexto as decTexto, deTexto, entreDos, sumar, restar, Decimal } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const F = x => fraccion(x.n, x.d);
const signo = x => (x > 0 ? 1 : x < 0 ? -1 : 0);

// --- Casos reservados -------------------------------------------------------------

export const clave1 = it => `${it.a.n}/${it.a.d}|${it.b.n}/${it.b.d}`;
export const clave2 = it => `${it.modo}|${it.desde}|${it.hasta}|${it.d}|${it.k}|${it.forma}`;
export const clave3 = it => `${it.a}|${it.b}`;
const cartaClave = c => (c.t === 'frac' ? `${c.n}/${c.d}` : c.t === 'dec' ? c.v : `${c.v}%`);
export const clave4 = it => `${it.creciente ? 'c' : 'd'}|${it.cartas.map(cartaClave).sort().join(',')}`;

const claveDe = (ejercicio, item) => [null, clave1, clave2, clave3, clave4][ejercicio](item);
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);
export const esReservado = (ejercicio, item) => HUELLAS_EXAMEN.has(huellaDe(ejercicio, item))
  || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === claveDe(ejercicio, item));

function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ejercicio 1: comparar dos fracciones ----------------------------------------------

export const SIMBOLOS = ['<', '=', '>'];
const valorSimbolo = s => SIMBOLOS.indexOf(s) - 1;

/** Ítem: { a: { n, d }, b: { n, d } }. Respuesta: '<', '=' o '>' (a respecto de b). */
export const generarEj1 = sinReservados(1, rng => {
  for (;;) {
    const negativo = () => (rng.azar() < 0.4 ? -1 : 1);
    if (rng.azar() < 0.18) {
      const d = rng.entero(2, 8);
      const n = rng.entero(1, 2 * d) * negativo();
      if (n % d === 0) continue; // 3/3 o 8/4 son enteros: no se comparan como fracciones
      const k = rng.entero(2, 3);
      const par = [{ n, d }, { n: n * k, d: d * k }];
      if (rng.azar() < 0.5) par.reverse();
      return { a: par[0], b: par[1] };
    }
    const a = { n: rng.entero(1, 2 * 12) * negativo(), d: rng.entero(2, 12) };
    const b = { n: rng.entero(1, 2 * 12) * negativo(), d: rng.entero(2, 12) };
    if (Math.abs(a.n) > 2 * a.d || Math.abs(b.n) > 2 * b.d) continue;
    if (a.n % a.d === 0 || b.n % b.d === 0) continue;
    if (cmpFr(F(a), F(b)) === 0) continue;
    return { a, b };
  }
});

export const respuestaEj1 = it => SIMBOLOS[cmpFr(F(it.a), F(it.b)) + 1];
export const esAciertoEj1 = (it, s) => s === respuestaEj1(it);

/** `null` si acierta; el error con nombre o `otro-error`. */
export function errorEj1(it, s) {
  if (esAciertoEj1(it, s)) return null;
  const c = valorSimbolo(s);
  if (compararSoloNumeradores(F(it.a), F(it.b)) === c) return 'compara-solo-numeradores';
  if (compararSoloDenominadores(F(it.a), F(it.b)) === c) return 'compara-solo-denominadores';
  if (ignoraElSigno(F(it.a), F(it.b)) === c) return 'ignora-el-signo';
  if (respuestaEj1(it) === '=') return 'no-ve-equivalentes';
  if (s === '=') return 'da-por-iguales';
  return 'otro-error';
}

// --- Ejercicio 2: situar un número en la recta o leer el que marca un punto ------------

export const MAX_MARCAS = 8;

/** Ítem: { modo, desde, hasta, d, k, forma, opciones? }. El valor es k/d; la recta va de desde a hasta con d partes por unidad. */
export const generarEj2 = sinReservados(2, rng => {
  for (;;) {
    const w = rng.azar() < 0.55 ? 1 : 2;
    const d = w === 1 ? rng.entero(2, 7) : rng.entero(2, 3);
    const desde = rng.entero(-3, 2);
    const k = rng.entero(desde * d + 1, (desde + w) * d - 1);
    if (k % d === 0) continue;
    const forma = [2, 4, 5].includes(d) && rng.azar() < 0.45 ? 'dec' : 'frac';
    const modo = rng.azar() < 0.5 ? 'situar' : 'leer';
    const it = { modo, desde, hasta: desde + w, d, k, forma };
    if (modo === 'leer') {
      const candidatos = [-k, k + 1, k - 1, k + 2, k - 2, -(k + 1), -(k - 1)];
      const distintos = [];
      for (const c of candidatos) if (c !== k && !distintos.includes(c)) distintos.push(c);
      it.opciones = rng.barajar([k, ...distintos.slice(0, 3)]);
    }
    return it;
  }
});

export const valorEj2 = (it, k = it.k) => fraccion(k, it.d).simplificar();

/** Las marcas de la recta: { i, k, entera } de la primera a la última. */
export const marcasEj2 = it => Array.from({ length: (it.hasta - it.desde) * it.d + 1 }, (_, i) => {
  const k = it.desde * it.d + i;
  return { i, k, entera: k % it.d === 0 };
});

/** El valor de la marca `k` como texto (decimal o fracción, el menos es U+2212). */
export function textoEj2(it, k, idioma = 'es') {
  const v = valorEj2(it, k);
  if (it.forma === 'dec') return decTexto(aDecimal(String(v.num / v.den)), idioma);
  return v.den === 1 ? `${v.num < 0 ? '−' : ''}${Math.abs(v.num)}` : `${v.num < 0 ? '−' : ''}${Math.abs(v.num)}/${v.den}`;
}

export const respuestaEj2 = it => it.k;
export const esAciertoEj2 = (it, k) => k === it.k;

export function errorEj2(it, k) {
  if (k === it.k) return null;
  if (k === -it.k) return 'signo-invertido';
  if (Math.abs(k - it.k) === 1) return 'marca-vecina';
  return 'otro-error';
}

// --- Ejercicio 3: intercalar un decimal -----------------------------------------------

/** Ítem: { a, b } (a < b) como texto con punto y el menos ASCII de `decTexto(…, 'en')`. */
export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const ka = rng.entero(0, 2);
    const kb = rng.azar() < 0.5 ? ka : ka + 1;
    const parteEntera = rng.entero(0, 9);
    const decimales = rng.entero(0, 10 ** ka - 1);
    const signoA = rng.azar() < 0.4 ? -1 : 1;
    const a = new Decimal(signoA * (parteEntera * 10 ** ka + decimales), ka);
    const g = rng.entero(1, 3);
    const b = sumar(a, new Decimal(g, kb)).normalizar();
    const texto = x => decTexto(x.normalizar(), 'en');
    return { a: texto(a), b: texto(b) };
  }
});

const D = x => aDecimal(x.replace('−', '-'));
export const estaEntre = (it, t) => cmpDec(t, D(it.a)) > 0 && cmpDec(t, D(it.b)) < 0;
export const esAciertoEj3 = (it, t) => t !== null && estaEntre(it, t);
export const ejemploEj3 = it => entreDos(D(it.a), D(it.b));
export const leerEj3 = texto => deTexto(String(texto).trim());

export function errorEj3(it, t) {
  if (esAciertoEj3(it, t)) return null;
  if (cmpDec(t, D(it.a)) === 0 || cmpDec(t, D(it.b)) === 0) return 'igual-a-un-extremo';
  return 'fuera-del-intervalo';
}

/** Las cifras decimales con las que se ve que hay hueco entre a y b, y los extremos escritos con ellas. */
export function cifrasParaIntercalar(it) {
  const a = D(it.a), b = D(it.b);
  for (let c = Math.max(a.k, b.k); c <= 6; c++) if (restar(b, a).conCifras(c).m >= 2) return c;
  return 6;
}

// --- Ejercicio 4: ordenar fracciones, decimales y porcentajes -------------------------

const DENOMINADORES = [2, 4, 5, 8, 10, 20, 25];

/** Ítem: { cartas: [{ t: 'frac', n, d } | { t: 'dec', v } | { t: 'pct', v }] ×4, creciente }. Valores m/20, todos distintos. */
export const generarEj4 = sinReservados(4, rng => {
  const ms = [];
  while (ms.length < 4) { const m = rng.entero(1, 30); if (!ms.includes(m)) ms.push(m); }
  const tipos = rng.barajar(['frac', 'dec', 'pct', rng.elegir(['frac', 'dec', 'pct'])]);
  // 20/20 sería una tarjeta «5/5»: el 1 va como decimal o porcentaje (la tarjeta de fracción pasa a otra)
  const i1 = ms.indexOf(20);
  if (i1 >= 0 && tipos[i1] === 'frac') { const j = tipos.findIndex(t => t !== 'frac'); [tipos[i1], tipos[j]] = [tipos[j], tipos[i1]]; }
  const cartas = ms.map((m, i) => {
    if (tipos[i] === 'dec') return { t: 'dec', v: decTexto(new Decimal(5 * m, 2).normalizar(), 'en') };
    if (tipos[i] === 'pct') return { t: 'pct', v: String(5 * m) };
    const d = rng.elegir(DENOMINADORES.filter(x => (m * x) % 20 === 0));
    return { t: 'frac', n: (m * d) / 20, d };
  });
  return { cartas, creciente: rng.azar() < 0.7 };
});

export const valorCarta = c => (c.t === 'frac' ? fraccion(c.n, c.d) : c.t === 'dec' ? fraccion(Math.round(Number(c.v) * 100), 100) : fraccion(Number(c.v), 100));
const cifrasCarta = c => (c.t === 'frac' ? c.n : c.t === 'dec' ? Number(c.v.replace('.', '')) : Number(c.v));

export const respuestaEj4 = it => {
  const idx = it.cartas.map((_, i) => i).sort((i, j) => cmpFr(valorCarta(it.cartas[i]), valorCarta(it.cartas[j])));
  return it.creciente ? idx : idx.reverse();
};
export const esAciertoEj4 = (it, idx) => idx.length === 4 && idx.join() === respuestaEj4(it).join();

export function errorEj4(it, idx) {
  if (esAciertoEj4(it, idx)) return null;
  if (idx.join() === [...respuestaEj4(it)].reverse().join()) return 'orden-invertido';
  const f = idx.map(i => cifrasCarta(it.cartas[i]));
  const bien = f.every((x, i) => i === 0 || (it.creciente ? f[i - 1] <= x : f[i - 1] >= x));
  return bien ? 'compara-solo-las-cifras' : 'otro-error';
}
