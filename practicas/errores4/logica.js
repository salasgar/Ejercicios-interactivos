// Práctica «Caza el error» de la unidad 4 (PU2, tarea 107): lógica pura (sin DOM ni red).
// Los generadores devuelven DATOS: la base vuelve a montar el mismo ítem al cambiar de idioma.
//
// Cada plantilla es un error típico de `ERRORES_TIPICOS` (fracciones.js) con sus números:
//   L0   el enunciado (una expresión que `analizar` entiende: «1/2 + 1/3»)
//   bien el resultado bueno (Fraccion, irreducible)
//   mala las tres líneas del cálculo del compañero y cuál es la mala (`falsa`, 1 o 2): una línea
//        es FALSA cuando su valor no es el de la anterior; solo una lo es. La última línea es
//        el resultado que ve el alumno en los ejercicios 1 y 3.
// Los ejercicios comparten plantillas: el 1 enseña `L0 = último resultado` (verdadero con `bien`,
// falso con el de la línea mala; las comparaciones, `a < b`, solo aquí), el 2 enseña las tres
// líneas y el 3, la igualdad falsa.
//
// Ítem: { tipo: 'bien-mal' | 'linea' | 'arregla', plantilla, params, ... } (ver cada generador).

import { mcd, mcm } from '../_comun/aritmetica.js';
import {
  fraccion, aTexto, analizar, evaluar, html as htmlExpr, htmlFraccion, comparar, ERRORES_TIPICOS,
} from '../_comun/fracciones.js';

const f = fraccion;
const E = ERRORES_TIPICOS;
const err = (id, ...args) => E[id].fn(...args);

// ─── Casos que no se pueden repetir (regla de oro de contenido, punto 9) ──────
// Reabierta del 30-10 (`hechos/reabiertas/107--s-20261030T084305-921ac985-revision.md`): la
// clave es la plantilla y sus parámetros (los mismos en los tres ejercicios, porque todos pasan
// por `conParams`), no el texto: así una sola comprobación cubre ej. 1, 2 y 3 a la vez.
const huella = s => {
  let h = 0x811c9dc5;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
};
/**
 * Clave de una plantilla con sus parámetros. En las sumas (`a/b + c/d`) no importa el orden de los
 * sumandos: se ordenan las dos fracciones, y `3/5 + 1/3` y `1/3 + 3/5` son la misma clave (reabierta
 * del 2-11: los casos de la hoja salían con los sumandos cambiados de sitio).
 */
export const claveParams = (id, params) => {
  let p = params;
  if (id.startsWith('suma-') && params.length === 4) {
    const [a, b] = [[params[0], params[1]], [params[2], params[3]]].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    p = [...a, ...b];
  }
  return `${id}|${p.join(',')}`;
};

// Hoja 2 (en claro: los alumnos ya la tienen en papel). Ej. 8 («Does it make sense?»): 3/5 + 1/3
// = 4/8 y 2/3 + 3/4 = 5/7. Ej. 3 (la respuesta de Ana): 2/5 + 1/4 = 3/9.
export const PARAMS_HOJA = new Set([
  claveParams('suma-arriba-y-abajo', [3, 5, 1, 3]),
  claveParams('suma-arriba-y-abajo', [2, 3, 3, 4]),
  claveParams('suma-arriba-y-abajo', [2, 5, 1, 4]),
]);

// Examen final, modelo 1, caja 5b (por huella: los casos de examen no se escriben en claro, tampoco
// en un comentario): uno de sus pasos es exactamente el error «suma-arriba-y-abajo». Las demás
// cajas del 5b y las de U4-2C-06 y U4-3C-11 no se incluyen: sus denominadores (9 a 12) quedan fuera
// del rango de esta práctica (2, 3, 4, 5, 6 u 8) y no se pueden producir; comprobado a mano.
// La huella es de `claveParams` (sumandos ordenados).
export const HUELLAS_EXAMEN = new Set([
  '1d6bp07',
]);
export { huella };

/**
 * Clave de lo que VE el alumno (reabierta del 6-11), no del id de la plantilla: tres plantillas
 * escriben `p/d · n`, y un caso excluido lo está en todas. Suma y producto sin orden; resta y
 * cociente con orden; potencia por base y exponente.
 */
export const claveVista = l0 => {
  const t = l0.split(' ');
  const fr = s => s.split('/').map(Number);
  if (/^\d+\/\d+$/.test(l0)) return `N|${l0}`;
  if (t.length === 3 && t[1] === '·') return `F|${t[0]}|${t[2]}`;
  const pot = l0.match(/^\((\d+)\/(\d+)\)\^(\d+)$/);
  if (pot) return `P|${pot[1]}/${pot[2]}|${pot[3]}`;
  if (t.length === 3 && ['+', '−', ':'].includes(t[1])) {
    const [a, b] = [t[0], t[2]];
    if (t[1] === '+') return `S|${[a, b].sort((x, y) => fr(x)[0] - fr(y)[0] || fr(x)[1] - fr(y)[1]).join('|')}`;
    return `${t[1] === '−' ? 'R' : 'D'}|${a}|${b}`;
  }
  return null;
};

// Hoja 1 (ej. 5), hoja 2 (ej. 4e, 5a, 9a, 10a, 12c, 13b) y hoja 3 (ej. 12f y «Write in words»), en claro.
export const CLAVES_HOJA = new Set([
  'F|1/3|27', 'F|2/3|27', 'F|5/6|42', 'F|3/8|64', 'F|7/10|90', 'F|3/5|30', 'F|1/3|12',
  'S|3/4|5/6', 'R|1/3|5/6', 'S|1/6|2/3', 'P|2/5|2', 'S|1/4|5/6', 'D|4/5|2/3',
  // Reabierta del 12-11: hoja 1 ej. 5b («a quarter of 52», en palabras) y ej. 8e; hoja 2 ej. 1a y 7b (simplificar).
  'F|1/4|52', 'N|60/84', 'N|24/30', 'N|8/12',
  // Hoja 2, ej. 13a-h (13f-g, «five sixths squared» y «three quarters cubed», en palabras; 13b ya está arriba) y hoja 3, ej. 1c-1f
  // (1f, «four thirds squared», en palabras): potencias de fracciones.
  'P|1/3|2', 'P|3/2|3', 'P|4/7|2', 'P|1/2|4', 'P|5/6|2', 'P|3/4|3', 'P|5/4|2', 'P|3/7|2', 'P|1/4|3', 'P|7/3|2', 'P|4/3|2',
]);

// Exámenes semanales 1 y 3, por huella FNV-1a de `claveVista` (los casos de examen no se escriben en
// claro): todas las variantes de U4-1C-08, U4-1A-01 (fracción y cantidad) y U4-2C-12 (potencia).
export const HUELLAS_VISTA_EXAMEN = new Set([
  '1xhtren', 'za2kwd', 'st3v5i', '1cahdx0', '18kn9fh', '1fzi20y', '81b0bk', '1hqlanv', 'hdepv8', '1hj5fi0', 'm6s49q', '1ncmpir',
  '14s2omh', '1frxyhy', '1t8ktnr', '198awos', 'dbb1ns', 'da4zuu',
  // Reabierta del 12-11: las sumas, restas, cocientes, productos, fracciones sueltas y potencias de los exámenes finales (modelos 1
  // y 2, recuperación, adaptado-A) y de los semanales 1-3 que la práctica puede escribir, leídas del papel con un guion fuera del repo.
  'wllvt8', '1idgaxm', '3lwuul', '12p71o1', '1f728yz', '1jcztig', '18apfs9', 'zafiy8', '1a6ewl0',
  '1etoz1e', '18uon67', 'j0yeaw', '1bqd02w', '1jy2wk5', 'n3y441', 'wmillk', '17wjsdc',
]);

/**
 * Comparaciones: la pareja sin orden y con signo (`C|a|b`, la más pequeña primero por valor absoluto), la misma para
 * todas las plantillas de comparación. Huellas de las comparaciones de U4-1C-17 y U4-1C-19 de los exámenes semanales
 * (`correcta` y `\opciones`).
 */
export const claveComparacion = ([p, q, r, s]) => {
  const t = (n, d) => `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  return `C|${[[p, q], [r, s]].sort((x, y) => Math.abs(x[0]) - Math.abs(y[0]) || x[1] - y[1]).map(x => t(...x)).join('|')}`;
};
export const HUELLAS_COMPARACION = new Set([
  'fl3bqi', '1d4v11i', '1nw6tc4', '1bua6xn', 'ajdrod', 'a9e5ze', '1g63y1', '19cn1bk', 'wa9uqy',
]);

const prohibidoVista = l0 => {
  const k = claveVista(l0);
  return k !== null && (CLAVES_HOJA.has(k) || HUELLAS_VISTA_EXAMEN.has(huella(k)));
};

const prohibido = (id, params) => {
  if (COMPARACION_POR_ID[id]) return HUELLAS_COMPARACION.has(huella(claveComparacion(params)));
  const k = claveParams(id, params);
  if (PARAMS_HOJA.has(k) || HUELLAS_EXAMEN.has(huella(k))) return true;
  const p = PLANTILLA_POR_ID[id];
  return Boolean(p) && prohibidoVista(p.l0(params));
};

/** HTML de una expresión («1/2 + 1/3»), con raya de fracción. */
export const ex = e => htmlExpr(analizar(e));
/** HTML de una fracción suelta. */
export const fr = x => htmlFraccion(x);
const L = (es, en) => ({ es, en });

/**
 * Grupos de errores. Un error nunca es opción de otro del mismo grupo: en cada grupo hay nombres
 * que podrían describir también el cálculo malo del compañero (`1/2 + 1/3 = 2/6` es «multiplicar
 * los denominadores» y casi «sumar arriba y abajo»). Entre grupos distintos el nombre habla de
 * otra operación y es inequívocamente falso para ese ítem.
 */
export const GRUPOS = {
  suma: ['suma-arriba-y-abajo', 'suma-multiplicando-denominadores'],
  simplificar: ['simplifica-solo-numerador', 'simplifica-solo-denominador'],
  deCantidad: ['se-queda-en-la-unitaria', 'multiplica-por-el-denominador', 'fraccion-de-al-reves'],
  division: ['invierte-la-primera', 'no-invierte', 'invierte-las-dos'],
  potencia: ['eleva-solo-el-numerador'],
  signo: ['signo-perdido', 'ignora-el-signo', 'compara-solo-numeradores', 'compara-solo-denominadores'],
};
export const GRUPO_DE = Object.fromEntries(Object.entries(GRUPOS).flatMap(([g, ids]) => ids.map(id => [id, g])));

// ─── Ayudas para los números ────────────────────────────────────────────────────

const coprimos = (a, b) => mcd(a, b) === 1;
/** Fracción propia irreducible con denominador en `dens` (y numerador ≥ `minNum`). */
function propia(rng, dens, minNum = 1) {
  for (let i = 0; i < 100; i++) {
    const q = rng.elegir(dens), p = rng.entero(minNum, q - 1);
    if (p >= minNum && p < q && coprimos(p, q)) return f(p, q);
  }
  return null;
}
const par = x => `${x.num}/${x.den}`;
/** Dos fracciones de denominadores distintos y su denominador común: { a, b, m, A, B }. */
function dosDistintas(rng, dens = [2, 3, 4, 5, 6, 8]) {
  const a = propia(rng, dens), b = propia(rng, dens);
  if (!a || !b || a.den === b.den) return null;
  const m = mcm(a.den, b.den);
  return { a, b, m, A: a.num * (m / a.den), B: b.num * (m / b.den) };
}
const noEntera = x => x.den !== 1;

// ─── Plantillas ────────────────────────────────────────────────────────────────

const txt = x => aTexto(x);

export const PLANTILLAS = [
  // — Sumas y restas —
  {
    id: 'suma-arriba-y-abajo', error: 'suma-arriba-y-abajo',
    numeros(rng) {
      const d = dosDistintas(rng);
      return d && noEntera(d.a.sumar(d.b).simplificar()) && err('suma-arriba-y-abajo', d.a, d.b) ? [d.a.num, d.a.den, d.b.num, d.b.den] : null;
    },
    l0: ([p, q, r, s]) => `${p}/${q} + ${r}/${s}`,
    bien: ([p, q, r, s]) => f(p, q).sumar(f(r, s)).simplificar(),
    // El alumno que ve solo la igualdad (ejercicios 1 y 3) ve el error sobre las fracciones que se ven
    // (`visible`); en el ejercicio 2, con las tres líneas, el error está en el paso de la línea 2 a la 3.
    mala([p, q, r, s]) {
      const m = mcm(q, s), A = p * (m / q), B = r * (m / s);
      return {
        lineas: [`${p}/${q} + ${r}/${s}`, `${A}/${m} + ${B}/${m}`, txt(err('suma-arriba-y-abajo', f(A, m), f(B, m)))], falsa: 2,
        visible: txt(err('suma-arriba-y-abajo', f(p, q), f(r, s))),
      };
    },
    corregida: p => txt(PLANTILLAS[0].bien(p)),
    porque([p, q, r, s]) {
      const m = mcm(q, s), A = p * (m / q), B = r * (m / s);
      return L(`${ex(`${p}/${q} + ${r}/${s}`)}: no se suma arriba con arriba y abajo con abajo. Se ponen con el mismo denominador, ${ex(`${A}/${m} + ${B}/${m}`)}; el denominador no se suma, se queda en ${m}. Se suman solo los numeradores, ${A} + ${B} = ${A + B}, y sale ${ex(txt(f(A + B, m).simplificar()))}.`,
        `${ex(`${p}/${q} + ${r}/${s}`)}: you do not add top with top and bottom with bottom. Write them with the same denominator, ${ex(`${A}/${m} + ${B}/${m}`)}; the denominator is not added, it stays ${m}. Only the numerators are added, ${A} + ${B} = ${A + B}, and the result is ${ex(txt(f(A + B, m).simplificar()))}.`);
    },
  },
  {
    id: 'signo-perdido', error: 'signo-perdido',
    numeros(rng) {
      const d = dosDistintas(rng);
      return d && comparar(d.a, d.b) < 0 && noEntera(d.a.restar(d.b).simplificar()) ? [d.a.num, d.a.den, d.b.num, d.b.den] : null;
    },
    l0: ([p, q, r, s]) => `${p}/${q} − ${r}/${s}`,
    bien: ([p, q, r, s]) => f(p, q).restar(f(r, s)).simplificar(),
    mala([p, q, r, s]) {
      const m = mcm(q, s), A = p * (m / q), B = r * (m / s);
      return { lineas: [`${p}/${q} − ${r}/${s}`, `${A}/${m} − ${B}/${m}`, txt(err('signo-perdido', f(p, q).restar(f(r, s)).simplificar()))], falsa: 2 };
    },
    corregida: p => txt(PLANTILLAS[1].bien(p)),
    porque([p, q, r, s]) {
      const m = mcm(q, s), A = p * (m / q), B = r * (m / s), d = f(p, q).restar(f(r, s)).simplificar();
      return L(`${ex(`${A}/${m} − ${B}/${m}`)}: ${A} es menor que ${B}, así que el resultado es negativo: ${A} − ${B} = −${B - A}. Sale ${ex(txt(d))}, con el menos delante.`,
        `${ex(`${A}/${m} − ${B}/${m}`)}: ${A} is less than ${B}, so the result is negative: ${A} − ${B} = −${B - A}. It is ${ex(txt(d))}, with the minus sign in front.`);
    },
  },
  {
    id: 'suma-multiplicando-denominadores', error: 'suma-multiplicando-denominadores',
    numeros(rng) {
      const d = dosDistintas(rng, [2, 3, 4, 5, 6]);
      if (!d || !noEntera(d.a.sumar(d.b).simplificar())) return null;
      const mal = err('suma-multiplicando-denominadores', d.a, d.b);
      return mal && !mal.esIrreducible() ? [d.a.num, d.a.den, d.b.num, d.b.den] : null;
    },
    l0: ([p, q, r, s]) => `${p}/${q} + ${r}/${s}`,
    bien: ([p, q, r, s]) => f(p, q).sumar(f(r, s)).simplificar(),
    mala([p, q, r, s]) {
      const mal = err('suma-multiplicando-denominadores', f(p, q), f(r, s));
      return { lineas: [`${p}/${q} + ${r}/${s}`, par(mal), txt(mal.simplificar())], falsa: 1 };
    },
    corregida([p, q, r, s]) { const m = mcm(q, s); return `${p * (m / q)}/${m} + ${r * (m / s)}/${m}`; },
    porque([p, q, r, s]) {
      const m = mcm(q, s), A = p * (m / q), B = r * (m / s);
      const bien = ex(txt(f(p, q).sumar(f(r, s)).simplificar()));
      return L(`${ex(`${p}/${q} + ${r}/${s}`)}: se han multiplicado los denominadores (${q} · ${s} = ${q * s}), pero los numeradores se han sumado sin ampliarlos. Al cambiar el denominador hay que ampliar también el numerador. Con denominador ${m}: ${ex(`${A}/${m} + ${B}/${m}`)} = ${bien}.`,
        `${ex(`${p}/${q} + ${r}/${s}`)}: the denominators were multiplied (${q} · ${s} = ${q * s}), but the numerators were added without being multiplied too. When the denominator changes, the numerator has to change as well. With denominator ${m}: ${ex(`${A}/${m} + ${B}/${m}`)} = ${bien}.`);
    },
  },

  // — Simplificar —
  simplifica('simplifica-solo-numerador', (n, d, p) => err('simplifica-solo-numerador', f(n, d), p), (n, d, p) => `${n / p}/${d}`,
    (n, d, p, mal) => L(`${ex(`${n}/${d}`)}: al simplificar se divide entre ${p} el numerador y también el denominador: ${ex(`${n / p}/${d / p}`)}. Dividir solo uno de los dos cambia la fracción.`,
      `${ex(`${n}/${d}`)}: when you simplify, you divide the numerator and also the denominator by ${p}: ${ex(`${n / p}/${d / p}`)}. Dividing only one of them changes the fraction.`)),
  simplifica('simplifica-solo-denominador', (n, d, p) => err('simplifica-solo-denominador', f(n, d), p), (n, d, p) => `${n}/${d / p}`,
    (n, d, p) => L(`${ex(`${n}/${d}`)}: al simplificar se divide entre ${p} el denominador y también el numerador: ${ex(`${n / p}/${d / p}`)}. Dividir solo uno de los dos cambia la fracción.`,
      `${ex(`${n}/${d}`)}: when you simplify, you divide the denominator and also the numerator by ${p}: ${ex(`${n / p}/${d / p}`)}. Dividing only one of them changes the fraction.`)),

  // — La fracción de una cantidad —
  {
    id: 'se-queda-en-la-unitaria', error: 'se-queda-en-la-unitaria', natural: true,
    numeros(rng) {
      const d = rng.elegir([3, 4, 5, 6, 8, 10]), p = propia2(rng, d);
      return p ? [p, d, d * rng.entero(2, Math.floor(100 / d))] : null;
    },
    l0: ([p, d, n]) => `${p}/${d} · ${n}`,
    bien: ([p, d, n]) => f(p, d).multiplicar(n).simplificar(),
    mala([p, d, n]) { return { lineas: [`${p}/${d} · ${n}`, `${n} : ${d}`, `${n / d}`], falsa: 1 }; },
    corregida: ([p, d, n]) => `${n} : ${d} · ${p}`,
    porque: ([p, d, n]) => L(`${ex(`${p}/${d} · ${n}`)}: primero ${n} : ${d} = ${n / d} (una parte), y hay que tomar ${p} partes: ${n / d} · ${p} = ${n / d * p}. Dividir entre ${d} no basta.`,
      `${ex(`${p}/${d} · ${n}`)}: first ${n} : ${d} = ${n / d} (one part), and you need ${p} parts: ${n / d} · ${p} = ${n / d * p}. Dividing by ${d} is not enough.`),
  },
  {
    id: 'multiplica-por-el-denominador', error: 'multiplica-por-el-denominador', natural: true,
    numeros(rng) { const d = rng.elegir([3, 4, 5, 6, 8, 10]); return [1, d, d * rng.entero(2, Math.floor(60 / d))]; },
    l0: ([p, d, n]) => `${p}/${d} · ${n}`,
    bien: ([p, d, n]) => f(p, d).multiplicar(n).simplificar(),
    mala([p, d, n]) { return { lineas: [`${p}/${d} · ${n}`, `${n} · ${d}`, `${n * d}`], falsa: 1 }; },
    corregida: ([, d, n]) => `${n} : ${d}`,
    porque: ([, d, n]) => L(`${ex(`1/${d} · ${n}`)}: una de las ${d} partes iguales de ${n} es ${n} : ${d} = ${n / d}. Multiplicar por ${d} daría más que el total (${n * d}).`,
      `${ex(`1/${d} · ${n}`)}: one of the ${d} equal parts of ${n} is ${n} : ${d} = ${n / d}. Multiplying by ${d} would give more than the whole (${n * d}).`),
  },
  {
    id: 'fraccion-de-al-reves', error: 'fraccion-de-al-reves', natural: true,
    numeros(rng) {
      const d = rng.elegir([3, 4, 5, 6, 8]), p = propia2(rng, d);
      if (!p) return null;
      const m = mcm(p, d), k = rng.entero(1, Math.floor(120 / m));
      return k >= 1 && m * k >= 2 * d ? [p, d, m * k] : null;
    },
    l0: ([p, d, n]) => `${p}/${d} · ${n}`,
    bien: ([p, d, n]) => f(p, d).multiplicar(n).simplificar(),
    mala([p, d, n]) { return { lineas: [`${p}/${d} · ${n}`, `${n} : ${p} · ${d}`, `${n / p * d}`], falsa: 1 }; },
    corregida: ([p, d, n]) => `${n} : ${d} · ${p}`,
    porque: ([p, d, n]) => L(`${ex(`${p}/${d} · ${n}`)}: se divide entre el denominador y se multiplica por el numerador: ${n} : ${d} · ${p} = ${n / d} · ${p} = ${n / d * p}. Al revés (${n} : ${p} · ${d}) sale ${n / p * d}, más que ${n}.`,
      `${ex(`${p}/${d} · ${n}`)}: you divide by the denominator and multiply by the numerator: ${n} : ${d} · ${p} = ${n / d} · ${p} = ${n / d * p}. The other way round (${n} : ${p} · ${d}) gives ${n / p * d}.`),
  },

  // — Cociente —
  division('invierte-la-primera', (a, b) => a.inversa().multiplicar(b), (a, b) => `${txt(a.inversa())} · ${txt(b)}`,
    (a, b) => L(`${ex(`${txt(a)} : ${txt(b)}`)}: se invierte la segunda fracción, la que divide: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. La primera se queda como está.`,
      `${ex(`${txt(a)} : ${txt(b)}`)}: you turn the second fraction upside down, the one you divide by: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. The first one stays as it is.`)),
  division('no-invierte', (a, b) => a.multiplicar(b), (a, b) => `${txt(a)} · ${txt(b)}`,
    (a, b) => L(`${ex(`${txt(a)} : ${txt(b)}`)}: dividir es multiplicar por la inversa de la segunda: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. Si no se le da la vuelta, es un producto.`,
      `${ex(`${txt(a)} : ${txt(b)}`)}: dividing is multiplying by the reciprocal of the second one: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. If you do not turn it upside down, it is a product.`)),
  division('invierte-las-dos', (a, b) => a.inversa().multiplicar(b.inversa()), (a, b) => `${txt(a.inversa())} · ${txt(b.inversa())}`,
    (a, b) => L(`${ex(`${txt(a)} : ${txt(b)}`)}: solo se invierte la segunda: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. La primera no se toca.`,
      `${ex(`${txt(a)} : ${txt(b)}`)}: only the second one is turned upside down: ${ex(`${txt(a)} · ${txt(b.inversa())}`)}. The first one is not touched.`)),

  // — Potencias de base positiva —
  {
    id: 'eleva-solo-el-numerador', error: 'eleva-solo-el-numerador',
    numeros(rng) {
      const b = propia(rng, [3, 4, 5, 6], 2);
      return b ? [b.num, b.den, rng.azar() < 0.8 ? 2 : 3] : null;
    },
    l0: ([p, q, n]) => `(${p}/${q})^${n}`,
    bien: ([p, q, n]) => f(p, q).potencia(n),
    mala([p, q, n]) { return { lineas: [`(${p}/${q})^${n}`, `${Array(n).fill(p).join(' · ')}/${q}`, txt(err('eleva-solo-el-numerador', f(p, q), n))], falsa: 1 }; },
    corregida: p => txt(PLANTILLAS.find(t => t.id === 'eleva-solo-el-numerador').bien(p)),
    porque: ([p, q, n]) => L(`${ex(`(${p}/${q})^${n}`)}: el exponente afecta al numerador y al denominador: ${ex(Array(n).fill(`${p}/${q}`).join(' · '))} = ${ex(`${p ** n}/${q ** n}`)}. Elevar solo el numerador da ${ex(`${p ** n}/${q}`)}.`,
      `${ex(`(${p}/${q})^${n}`)}: the exponent applies to the numerator and to the denominator: ${ex(Array(n).fill(`${p}/${q}`).join(' · '))} = ${ex(`${p ** n}/${q ** n}`)}. Raising only the numerator gives ${ex(`${p ** n}/${q}`)}.`),
  },
];
export const PLANTILLA_POR_ID = Object.fromEntries(PLANTILLAS.map(p => [p.id, p]));

/** Numerador propio (2 ≤ p < d, coprimo con d) para «la fracción de una cantidad». */
function propia2(rng, d) {
  const ps = [];
  for (let p = 2; p < d; p++) if (coprimos(p, d)) ps.push(p);
  return ps.length ? rng.elegir(ps) : null;
}

/**
 * Plantilla de simplificar: f = n/d con m.c.d. g compuesto (4, 6, 9, 10 o 12) y p el menor primo de g;
 * el compañero divide solo uno de los términos entre p y deja una fracción que aún se puede simplificar.
 */
function simplifica(id, malo, lineaUno, porque) {
  const soloNum = id === 'simplifica-solo-numerador';
  return {
    id, error: id,
    numeros(rng) {
      const g = rng.elegir([4, 6, 9, 10, 12]), p = [2, 3].find(x => g % x === 0);
      const u = rng.entero(1, 7), v = rng.entero(2, 8);
      if (!coprimos(u, v) || u * g > 90 || v * g > 90) return null;
      const n = u * g, d = v * g, mal = malo(n, d, p);
      return mal && !mal.esIrreducible() && noEntera(f(n, d).simplificar()) ? [n, d, p] : null;
    },
    l0: ([n, d]) => `${n}/${d}`,
    bien: ([n, d]) => f(n, d).simplificar(),
    mala([n, d, p]) { const mal = malo(n, d, p); return { lineas: [`${n}/${d}`, par(mal), txt(mal.simplificar())], falsa: 1 }; },
    corregida: ([n, d, p]) => `${n / p}/${d / p}`,
    porque: ([n, d, p]) => porque(n, d, p, soloNum),
  };
}

/** Plantilla de cociente a : b con las dos fracciones propias y de denominadores ≥ 2. */
function division(id, malo, lineaUno, porque) {
  return {
    id, error: id,
    numeros(rng) {
      const a = propia(rng, [2, 3, 4, 5, 6], 1), b = propia(rng, [2, 3, 4, 5, 6], 1);
      if (!a || !b || a.equals(b)) return null;
      const bien = a.dividir(b).simplificar();
      const mal = malo(a, b);
      return noEntera(bien) && noEntera(mal.simplificar()) && !bien.equals(mal) && a.num > 1 && b.num > 1 ? [a.num, a.den, b.num, b.den] : null;
    },
    l0: ([p, q, r, s]) => `${p}/${q} : ${r}/${s}`,
    bien: ([p, q, r, s]) => f(p, q).dividir(f(r, s)).simplificar(),
    mala([p, q, r, s]) {
      const a = f(p, q), b = f(r, s);
      return { lineas: [`${p}/${q} : ${r}/${s}`, lineaUno(a, b), txt(malo(a, b).simplificar())], falsa: 1 };
    },
    corregida: ([p, q, r, s]) => `${p}/${q} · ${s}/${r}`,
    porque: ([p, q, r, s]) => porque(f(p, q), f(r, s)),
  };
}

// ─── Comparaciones (solo ejercicio 1) ──────────────────────────────────────────

export const COMPARACIONES = [
  { id: 'compara-solo-numeradores', numeros(rng) { return par2(rng, [3, 4, 5, 6, 7, 8], false, true); } },
  { id: 'compara-solo-denominadores', numeros(rng) { return par2(rng, [3, 4, 5, 6, 7, 8], false, true); } },
  { id: 'ignora-el-signo', numeros(rng) { return par2(rng, [3, 4, 5, 6, 7], true); } },
].map(c => ({
  ...c, error: c.id, comparacion: true,
  // Solo pares donde el error se nota: si da la misma relación que la buena, no hay nada que cazar.
  numeros(rng) {
    for (let i = 0; i < 60; i++) {
      const params = c.numeros(rng);
      if (params && relacionMala(c.id, params) !== null) return params;
    }
    return null;
  },
}));
export const COMPARACION_POR_ID = Object.fromEntries(COMPARACIONES.map(c => [c.id, c]));
const REL = { '-1': '<', '0': '=', '1': '>' };
const relDe = c => REL[String(c)];

/**
 * Dos fracciones propias [p, q, r, s] (negativas las dos si `neg`) que no valen lo mismo. Con
 * `distintos`, ni el numerador ni el denominador coinciden: si comparten un término, mirar el otro
 * basta (U4-1C-17) y «hay que mirar los dos términos» sería falso.
 */
function par2(rng, dens, neg, distintos = false) {
  const a = propia(rng, dens), b = propia(rng, dens);
  if (!a || !b || a.equals(b)) return null;
  if (distintos && (a.num === b.num || a.den === b.den)) return null;
  return neg ? [-a.num, a.den, -b.num, b.den] : [a.num, a.den, b.num, b.den];
}
const cmpFr = ([p, q, r, s]) => [f(p, q), f(r, s)];

/** La relación equivocada de la comparación (o null si el error da lo mismo que la buena). */
export function relacionMala(id, params) {
  const [a, b] = cmpFr(params);
  const c = err(id, a, b);
  return c === null ? null : relDe(c);
}
export const relacionBuena = params => { const [a, b] = cmpFr(params); return relDe(comparar(a, b)); };

export function porqueComparacion(id, params) {
  const [a, b] = cmpFr(params);
  const T = x => ex(txt(x));
  const bien = comparar(a, b);
  const gana = bien < 0 ? b : a, pierde = bien < 0 ? a : b;
  const comun = a.den === b.den ? null : mcm(a.den, b.den);
  const [A, B] = comun ? [a.num * (comun / a.den), b.num * (comun / b.den)] : [a.num, b.num];
  const enComun = comun ? ex(`${A}/${comun}`) + ' ' + relDe(bien).replace('<', '&lt;').replace('>', '&gt;') + ' ' + ex(`${B}/${comun}`) : '';
  if (id === 'ignora-el-signo') {
    return L(`${T(a)} y ${T(b)} son negativas: ${T(gana)} está más cerca del 0, así que es la mayor. ${enComun ? `Con el mismo denominador: ${enComun}.` : ''}`,
      `${T(a)} and ${T(b)} are negative: ${T(gana)} is closer to 0, so it is greater. ${enComun ? `With the same denominator: ${enComun}.` : ''}`);
  }
  return L(`${T(a)} y ${T(b)}: para comparar hay que mirar los dos términos, no solo uno. ${enComun ? `Con el mismo denominador: ${enComun}.` : ''}`,
    `${T(a)} and ${T(b)}: to compare you have to look at both terms, not only one. ${enComun ? `With the same denominator: ${enComun}.` : ''}`);
}

// ─── Generadores ───────────────────────────────────────────────────────────────

function conParams(plantilla, rng) {
  for (let i = 0; i < 400; i++) {
    const params = plantilla.numeros(rng);
    if (params && !prohibido(plantilla.id, params)) return params;
  }
  throw new Error(`La plantilla «${plantilla.id}» no encuentra números`);
}

/** El último resultado de la línea mala (lo que ve el alumno en la igualdad falsa). */
const ultima = mala => mala.visible ?? mala.lineas.at(-1);

/**
 * Argumentos con los que probar los errores del catálogo sobre un ítem de la plantilla `id`:
 * cada error se aplica a las fracciones que se ven, en todas las formas razonables.
 */
function argumentosDe(id, p) {
  if (GRUPO_DE[id] === 'suma' || GRUPO_DE[id] === 'signo' || GRUPO_DE[id] === 'division') {
    const a = f(p[0], p[1]), b = f(p[2], p[3]);
    return [[a, b], [a, b.opuesta()], [a, b, '-'], [b, a]];
  }
  if (GRUPO_DE[id] === 'simplificar') return [[f(p[0], p[1]), p[2]], [f(p[0], p[1]), 2], [f(p[0], p[1]), 3], [f(p[0], p[1])]];
  if (GRUPO_DE[id] === 'deCantidad') return [[f(p[0], p[1]), p[2]], [p[2], f(p[0], p[1])], [f(p[0], p[1]), f(p[2], 1)]];
  if (GRUPO_DE[id] === 'potencia') return [[f(p[0], p[1]), p[2]]];
  return [];
}

/**
 * Los errores del catálogo que, aplicados a los números de este ítem, dan el valor mostrado
 * `mostrado` (una Fraccion). Esos nombres explican el resultado y no pueden ser opción falsa.
 */
export function erroresQueExplican(plantilla, params, mostrado) {
  const explican = new Set();
  for (const [id, e] of Object.entries(E)) {
    if (e.devuelve === 'comparacion') continue;
    const listas = id === 'signo-perdido' ? [[PLANTILLA_POR_ID['signo-perdido'].bien(params)]] : argumentosDe(plantilla, params);
    for (const args of listas) {
      let r;
      try { r = e.fn(...args); } catch { r = null; }
      if (r === null || r === undefined) continue;
      const v = typeof r === 'number' ? f(r, 1) : r;
      if (v.equals && v.equals(mostrado)) explican.add(id);
    }
  }
  return explican;
}

/**
 * Tres nombres de error: el bueno y dos de otros grupos. Con `item` ({ plantilla, params, mostrado }),
 * se descarta todo nombre que explique también el resultado mostrado con esos números.
 */
export function opcionesDeNombre(rng, error, item = null) {
  const explican = item ? erroresQueExplican(item.plantilla, item.params, item.mostrado) : new Set();
  const posibles = Object.values(GRUPOS).flat().filter(id => GRUPO_DE[id] !== GRUPO_DE[error] && !explican.has(id));
  return rng.barajar([error, ...rng.barajar(posibles).slice(0, 2)]);
}

/** Ejercicio 1: ¿bien o mal? Mitad verdaderas. Comparaciones: una de cada cinco ítems. */
export function generarBienMal(rng) {
  const verdadera = rng.azar() < 0.5;
  if (rng.azar() < 0.2) {
    const c = rng.elegir(COMPARACIONES);
    let params, mal;
    for (let i = 0; i < 400; i++) {
      params = conParams(c, rng);
      mal = relacionMala(c.id, params);
      if (mal !== null) break;
    }
    const [a, b] = cmpFr(params);
    return {
      tipo: 'bien-mal', plantilla: c.id, params, izq: txt(a), der: txt(b),
      rel: verdadera ? relacionBuena(params) : mal, verdadera,
      error: verdadera ? null : c.id, opciones: verdadera ? null : opcionesDeNombre(rng, c.id),
      solucion: verdadera ? 'verdadera' : c.id,
    };
  }
  const p = rng.elegir(PLANTILLAS);
  const params = conParams(p, rng);
  const mala = p.mala(params);
  return {
    tipo: 'bien-mal', plantilla: p.id, params, izq: p.l0(params), rel: '=',
    der: verdadera ? txt(p.bien(params)) : ultima(mala), verdadera,
    error: verdadera ? null : p.error,
    opciones: verdadera ? null : opcionesDeNombre(rng, p.error, { plantilla: p.id, params, mostrado: evaluar(analizar(ultima(mala))) }),
    solucion: verdadera ? 'verdadera' : p.error,
  };
}

// ─── Ejercicio 2 en columnas (JL, 22-11) ────────────────────────────────────────
//
// El mismo cálculo resuelto por varios alumnos, uno por columna: de 2 a 4 columnas, 1 o 2 bien (de formas
// distintas) y 1 o 2 con un error (errores distintos). El alumno toca la línea mala de cada columna que esté mal
// (no se le dice cuántas hay) y después nombra el error de cada una. Antes era un solo cálculo de tres líneas con
// el error casi siempre en la segunda, y se deducía.
//
// Una FAMILIA es una forma de cálculo con sus números (`numeros`) y sus rutas: las buenas (`BUENAS`, con sus líneas
// y su porqué) y las malas, que son las plantillas de arriba (`mala()` da sus líneas; `vale` descarta los números
// con los que la columna sería rara). Todas las columnas empiezan por el enunciado (`l0`).

/** Una ruta mala: una plantilla de arriba, con una condición extra sobre los números de la familia. */
const mal = (id, vale = () => true) => ({ id, vale });
/** Una ruta buena: { id, vale, lineas(params) → [expresiones tras el enunciado], porque(params) → { es, en } }. */
const buena = r => ({ vale: () => true, ...r });
/** Las líneas con el resultado simplificado al final si hace falta (aTexto no simplifica). */
const conSimplificada = (lineas, x) => { const s = aTexto(x.simplificar()); return lineas.at(-1) === s ? lineas : [...lineas, s]; };
const sumaDe = ([p, q, r, s]) => { const m = mcm(q, s); return { m, A: p * (m / q), B: r * (m / s) }; };
const primos = n => { const r = []; for (let k = 2; n > 1; k++) while (n % k === 0) { r.push(k); n /= k; } return r; };
/** «, y se simplifica: …» solo si el resultado aún se simplifica. */
const simplifica2 = (x, es) => { const s = x.simplificar(); return s.equals(x) && x.esIrreducible() ? '' : (es ? `, y se simplifica a ${ex(aTexto(s))}` : `, and it simplifies to ${ex(aTexto(s))}`); };

const SUMA_MCM = buena({
  id: 'suma-con-el-mcm',
  lineas([p, q, r, s]) { const { m, A, B } = sumaDe([p, q, r, s]); return conSimplificada([`${A}/${m} + ${B}/${m}`, aTexto(f(A + B, m))], f(A + B, m)); },
  porque([p, q, r, s]) {
    const { m, A, B } = sumaDe([p, q, r, s]), x = f(A + B, m);
    return L(`Está bien: con denominador ${m} (el m.c.m. de ${q} y ${s}), ${ex(`${A}/${m} + ${B}/${m}`)}; se suman los numeradores, ${A} + ${B} = ${A + B}${simplifica2(x, true)}.`,
      `It is right: with denominator ${m} (the LCM of ${q} and ${s}), ${ex(`${A}/${m} + ${B}/${m}`)}; only the numerators are added, ${A} + ${B} = ${A + B}${simplifica2(x, false)}.`);
  },
});
const SUMA_PRODUCTO = buena({
  id: 'suma-con-el-producto',
  vale: ([, q, , s]) => mcm(q, s) !== q * s,
  lineas([p, q, r, s]) { const x = f(p * s + r * q, q * s); return conSimplificada([`${p * s}/${q * s} + ${r * q}/${q * s}`, aTexto(x)], x); },
  porque([p, q, r, s]) {
    const x = f(p * s + r * q, q * s);
    return L(`Está bien: también vale el denominador ${q} · ${s} = ${q * s}, aunque no sea el m.c.m.: ${ex(`${p * s}/${q * s} + ${r * q}/${q * s}`)}; ${p * s} + ${r * q} = ${p * s + r * q}${simplifica2(x, true)}.`,
      `It is right: the denominator ${q} · ${s} = ${q * s} also works, even if it is not the LCM: ${ex(`${p * s}/${q * s} + ${r * q}/${q * s}`)}; ${p * s} + ${r * q} = ${p * s + r * q}${simplifica2(x, false)}.`);
  },
});
const RESTA_MCM = buena({
  id: 'resta-con-el-mcm',
  lineas([p, q, r, s]) { const { m, A, B } = sumaDe([p, q, r, s]), x = f(A - B, m); return conSimplificada([`${A}/${m} − ${B}/${m}`, aTexto(x)], x); },
  porque([p, q, r, s]) {
    const { m, A, B } = sumaDe([p, q, r, s]), x = f(A - B, m);
    return L(`Está bien: con denominador ${m}, ${ex(`${A}/${m} − ${B}/${m}`)}; ${A} − ${B} = −${B - A}, con el menos delante${simplifica2(x, true)}.`,
      `It is right: with denominator ${m}, ${ex(`${A}/${m} − ${B}/${m}`)}; ${A} − ${B} = −${B - A}, with the minus sign in front${simplifica2(x, false)}.`);
  },
});
const RESTA_PRODUCTO = buena({
  id: 'resta-con-el-producto',
  vale: ([, q, , s]) => mcm(q, s) !== q * s,
  lineas([p, q, r, s]) { const x = f(p * s - r * q, q * s); return conSimplificada([`${p * s}/${q * s} − ${r * q}/${q * s}`, aTexto(x)], x); },
  porque([p, q, r, s]) {
    const x = f(p * s - r * q, q * s);
    return L(`Está bien: también vale el denominador ${q} · ${s} = ${q * s}: ${ex(`${p * s}/${q * s} − ${r * q}/${q * s}`)}; ${p * s} − ${r * q} = −${r * q - p * s}${simplifica2(x, true)}.`,
      `It is right: the denominator ${q} · ${s} = ${q * s} also works: ${ex(`${p * s}/${q * s} − ${r * q}/${q * s}`)}; ${p * s} − ${r * q} = −${r * q - p * s}${simplifica2(x, false)}.`);
  },
});
const SIMPLIFICA_DE_UNA_VEZ = buena({
  id: 'simplifica-de-una-vez',
  lineas: ([n, d]) => [aTexto(f(n, d).simplificar())],
  porque([n, d]) {
    const g = mcd(n, d);
    return L(`Está bien: el m.c.d. de ${n} y ${d} es ${g}; arriba y abajo entre ${g} sale ${ex(aTexto(f(n, d).simplificar()))}, que ya no se simplifica.`,
      `It is right: the GCD of ${n} and ${d} is ${g}; top and bottom divided by ${g} gives ${ex(aTexto(f(n, d).simplificar()))}, which cannot be simplified any more.`);
  },
});
const pasosSimplificar = ([n, d]) => { let k = 1; return primos(mcd(n, d)).map(p => { k *= p; return aTexto(f(n / k, d / k)); }); };
const SIMPLIFICA_POR_PASOS = buena({
  id: 'simplifica-por-pasos',
  lineas: pasosSimplificar,
  porque([n, d]) {
    const ps = primos(mcd(n, d)), pasos = pasosSimplificar([n, d]);
    return L(`Está bien: arriba y abajo entre ${ps.join(', luego entre ')}: ${ex(`${n}/${d}`)} = ${pasos.map(ex).join(' = ')}. La última ya no se simplifica.`,
      `It is right: top and bottom divided by ${ps.join(', then by ')}: ${ex(`${n}/${d}`)} = ${pasos.map(ex).join(' = ')}. The last one cannot be simplified any more.`);
  },
});
const CANTIDAD_DIVIDE_PRIMERO = buena({
  id: 'cantidad-divide-primero',
  lineas: ([p, d, n]) => [`${n} : ${d} · ${p}`, `${n / d} · ${p}`, `${n / d * p}`],
  porque: ([p, d, n]) => L(`Está bien: ${n} : ${d} = ${n / d} (una parte) y se toman ${p} partes: ${n / d} · ${p} = ${n / d * p}.`,
    `It is right: ${n} : ${d} = ${n / d} (one part) and you take ${p} parts: ${n / d} · ${p} = ${n / d * p}.`),
});
const CANTIDAD_MULTIPLICA_PRIMERO = buena({
  id: 'cantidad-multiplica-primero',
  lineas: ([p, d, n]) => [`${n} · ${p} : ${d}`, `${n * p} : ${d}`, `${n * p / d}`],
  porque: ([p, d, n]) => L(`Está bien: el orden da igual con estos números. ${n} · ${p} = ${n * p} y ${n * p} : ${d} = ${n * p / d}.`,
    `It is right: with these numbers the order does not matter. ${n} · ${p} = ${n * p} and ${n * p} : ${d} = ${n * p / d}.`),
});
const UNITARIA_FRACCION = buena({
  id: 'unitaria-como-fraccion',
  lineas: ([, d, n]) => [`${n}/${d}`, `${n / d}`],
  porque: ([, d, n]) => L(`Está bien: ${ex(`1/${d} · ${n}`)} = ${ex(`${n}/${d}`)} = ${n / d}.`, `It is right: ${ex(`1/${d} · ${n}`)} = ${ex(`${n}/${d}`)} = ${n / d}.`),
});
const UNITARIA_DIVIDE = buena({
  id: 'unitaria-dividiendo',
  lineas: ([, d, n]) => [`${n} : ${d}`, `${n / d}`],
  porque: ([, d, n]) => L(`Está bien: una de las ${d} partes iguales de ${n} es ${n} : ${d} = ${n / d}.`,
    `It is right: one of the ${d} equal parts of ${n} is ${n} : ${d} = ${n / d}.`),
});
const DIVISION_INVERSA = buena({
  id: 'division-por-la-inversa',
  lineas([p, q, r, s]) { const x = f(p * s, q * r); return conSimplificada([`${p}/${q} · ${s}/${r}`, aTexto(x)], x); },
  porque([p, q, r, s]) {
    const x = f(p * s, q * r);
    return L(`Está bien: se multiplica por la inversa de la segunda, ${ex(`${p}/${q} · ${s}/${r}`)} = ${ex(aTexto(x))}${simplifica2(x, true)}.`,
      `It is right: you multiply by the reciprocal of the second one, ${ex(`${p}/${q} · ${s}/${r}`)} = ${ex(aTexto(x))}${simplifica2(x, false)}.`);
  },
});
const DIVISION_EN_CRUZ = buena({
  id: 'division-en-cruz',
  lineas([p, q, r, s]) { const x = f(p * s, q * r); return conSimplificada([aTexto(x)], x); },
  porque([p, q, r, s]) {
    const x = f(p * s, q * r);
    return L(`Está bien: en cruz, ${p} · ${s} = ${p * s} arriba y ${q} · ${r} = ${q * r} abajo: ${ex(aTexto(x))}${simplifica2(x, true)}.`,
      `It is right: cross-multiplying, ${p} · ${s} = ${p * s} on top and ${q} · ${r} = ${q * r} on the bottom: ${ex(aTexto(x))}${simplifica2(x, false)}.`);
  },
});
const POTENCIA_DIRECTA = buena({
  id: 'potencia-arriba-y-abajo',
  lineas: ([p, q, n]) => [`${p ** n}/${q ** n}`],
  porque: ([p, q, n]) => L(`Está bien: se elevan los dos términos, ${Array(n).fill(p).join(' · ')} = ${p ** n} y ${Array(n).fill(q).join(' · ')} = ${q ** n}: ${ex(`${p ** n}/${q ** n}`)}.`,
    `It is right: both terms are raised, ${Array(n).fill(p).join(' · ')} = ${p ** n} and ${Array(n).fill(q).join(' · ')} = ${q ** n}: ${ex(`${p ** n}/${q ** n}`)}.`),
});
const POTENCIA_PRODUCTO = buena({
  id: 'potencia-como-producto',
  lineas: ([p, q, n]) => [Array(n).fill(`${p}/${q}`).join(' · '), `${p ** n}/${q ** n}`],
  porque: ([p, q, n]) => L(`Está bien: la potencia es la fracción multiplicada ${n} veces, ${ex(Array(n).fill(`${p}/${q}`).join(' · '))} = ${ex(`${p ** n}/${q ** n}`)}.`,
    `It is right: the power is the fraction multiplied ${n} times, ${ex(Array(n).fill(`${p}/${q}`).join(' · '))} = ${ex(`${p ** n}/${q ** n}`)}.`),
});
const BUENAS = [SUMA_MCM, SUMA_PRODUCTO, RESTA_MCM, RESTA_PRODUCTO, SIMPLIFICA_DE_UNA_VEZ, SIMPLIFICA_POR_PASOS, CANTIDAD_DIVIDE_PRIMERO,
  CANTIDAD_MULTIPLICA_PRIMERO, UNITARIA_FRACCION, UNITARIA_DIVIDE, DIVISION_INVERSA, DIVISION_EN_CRUZ, POTENCIA_DIRECTA, POTENCIA_PRODUCTO];
const BUENA_POR_ID = Object.fromEntries(BUENAS.map(r => [r.id, r]));

const simplificaMal = (id, [n, d, p]) => { const m = err(id, f(n, d), p); return Boolean(m) && !m.esIrreducible(); };
const divisionMal = (id, [p, q, r, s]) => {
  const a = f(p, q), b = f(r, s), malo = err(id, a, b);
  return Boolean(malo) && noEntera(malo.simplificar()) && !malo.equals(a.dividir(b));
};

export const FAMILIAS = [
  {
    id: 'suma',
    numeros(rng) { const d = dosDistintas(rng, [2, 3, 4, 5, 6, 8]); return d && noEntera(d.a.sumar(d.b).simplificar()) ? [d.a.num, d.a.den, d.b.num, d.b.den] : null; },
    enunciado: ([p, q, r, s]) => `${p}/${q} + ${r}/${s}`,
    bien: [SUMA_MCM, SUMA_PRODUCTO],
    mal: [mal('suma-arriba-y-abajo', ([p, q, r, s]) => Boolean(err('suma-arriba-y-abajo', f(p, q), f(r, s)))),
      mal('suma-multiplicando-denominadores', ([p, q, r, s]) => { const m = err('suma-multiplicando-denominadores', f(p, q), f(r, s)); return q <= 6 && s <= 6 && Boolean(m) && !m.esIrreducible(); })],
  },
  {
    id: 'resta',
    numeros(rng) { const d = dosDistintas(rng, [2, 3, 4, 5, 6, 8]); return d && comparar(d.a, d.b) < 0 && noEntera(d.a.restar(d.b).simplificar()) ? [d.a.num, d.a.den, d.b.num, d.b.den] : null; },
    enunciado: ([p, q, r, s]) => `${p}/${q} − ${r}/${s}`,
    bien: [RESTA_MCM, RESTA_PRODUCTO],
    mal: [mal('signo-perdido')],
  },
  {
    id: 'simplificar',
    numeros(rng) {
      const g = rng.elegir([4, 6, 9, 10, 12]), p = [2, 3].find(x => g % x === 0);
      const u = rng.entero(1, 7), v = rng.entero(2, 8);
      return coprimos(u, v) && u * g <= 90 && v * g <= 90 && noEntera(f(u, v)) ? [u * g, v * g, p] : null;
    },
    enunciado: ([n, d]) => `${n}/${d}`,
    bien: [SIMPLIFICA_DE_UNA_VEZ, SIMPLIFICA_POR_PASOS],
    mal: [mal('simplifica-solo-numerador', p => simplificaMal('simplifica-solo-numerador', p)), mal('simplifica-solo-denominador', p => simplificaMal('simplifica-solo-denominador', p))],
  },
  {
    // p/d de n con p ≥ 2; n es múltiplo de d y del m.c.m. de p y d (si no, «al revés» no da un entero)
    id: 'cantidad',
    numeros: rng => PLANTILLA_POR_ID['fraccion-de-al-reves'].numeros(rng),
    enunciado: ([p, d, n]) => `${p}/${d} · ${n}`,
    bien: [CANTIDAD_DIVIDE_PRIMERO, CANTIDAD_MULTIPLICA_PRIMERO],
    mal: [mal('se-queda-en-la-unitaria'), mal('fraccion-de-al-reves')],
  },
  {
    // 1/d de n: el error de la fracción de numerador 1 es multiplicar por el denominador
    id: 'unitaria',
    numeros: rng => PLANTILLA_POR_ID['multiplica-por-el-denominador'].numeros(rng),
    enunciado: ([p, d, n]) => `${p}/${d} · ${n}`,
    bien: [UNITARIA_FRACCION, UNITARIA_DIVIDE],
    mal: [mal('multiplica-por-el-denominador')],
  },
  {
    id: 'division',
    numeros(rng) {
      const a = propia(rng, [2, 3, 4, 5, 6], 1), b = propia(rng, [2, 3, 4, 5, 6], 1);
      return a && b && !a.equals(b) && a.num > 1 && b.num > 1 && noEntera(a.dividir(b).simplificar()) ? [a.num, a.den, b.num, b.den] : null;
    },
    enunciado: ([p, q, r, s]) => `${p}/${q} : ${r}/${s}`,
    bien: [DIVISION_INVERSA, DIVISION_EN_CRUZ],
    mal: ['invierte-la-primera', 'no-invierte', 'invierte-las-dos'].map(id => mal(id, p => divisionMal(id, p))),
  },
  {
    id: 'potencia',
    numeros: rng => PLANTILLA_POR_ID['eleva-solo-el-numerador'].numeros(rng),
    enunciado: ([p, q, n]) => `(${p}/${q})^${n}`,
    bien: [POTENCIA_DIRECTA, POTENCIA_PRODUCTO],
    mal: [mal('eleva-solo-el-numerador')],
  },
];
export const FAMILIA_POR_ID = Object.fromEntries(FAMILIAS.map(fa => [fa.id, fa]));
/** Las familias con más rutas salen más (dan 3 y 4 columnas). */
const PESOS = { suma: 3, resta: 2, simplificar: 2, cantidad: 2, unitaria: 1, division: 3, potencia: 1 };
const SORTEO = FAMILIAS.flatMap(fa => Array(PESOS[fa.id]).fill(fa));

const valorDe = l => evaluar(analizar(l));
/** Las líneas (desde la 1) cuyo valor no es el de la anterior. */
const lineasFalsas = lineas => lineas.map((l, i) => (i && !valorDe(l).equals(valorDe(lineas[i - 1])) ? i : -1)).filter(i => i >= 0);

/**
 * La columna de una ruta con los números de la familia, o null si no vale: { ruta, params, lineas (con el
 * enunciado), falsa (índice o null), error }. Comprueba que, con error, exactamente la línea `falsa` es falsa y,
 * sin error, ninguna.
 */
export function columnaDe(familia, r, params) {
  if (!r.vale(params)) return null;
  const enunciado = familia.enunciado(params);
  const esBuena = Boolean(r.lineas);
  let lineas, falsa = null;
  if (esBuena) lineas = [enunciado, ...r.lineas(params)];
  else {
    const m = PLANTILLA_POR_ID[r.id].mala(params);
    lineas = m.lineas; falsa = m.falsa;
    if (lineas[0] !== enunciado) return null;
  }
  if (lineas.some(l => /null|undefined|NaN/.test(l))) return null;
  if (lineasFalsas(lineas).join() !== (falsa === null ? '' : String(falsa))) return null;
  return { ruta: r.id, params, lineas, falsa, error: esBuena ? null : r.id };
}

/** Las columnas posibles de una familia con unos números: { bien: [...], mal: [...] } (sin dos iguales). */
export function columnasPosibles(familia, params) {
  const vistas = new Set();
  const sinRepetir = c => { if (!c) return false; const k = c.lineas.join('|'); if (vistas.has(k)) return false; vistas.add(k); return true; };
  return {
    bien: familia.bien.map(r => columnaDe(familia, r, params)).filter(sinRepetir),
    mal: familia.mal.map(r => columnaDe(familia, r, params)).filter(sinRepetir),
  };
}

/**
 * El fallo de cuenta (JL, 23-11): un error que no está en el catálogo, así que no tiene nombre y su columna no lleva
 * pregunta tipo test ni regla rota. Es una ruta buena que no sale en el ítem con la última cuenta mal hecha: el
 * numerador del resultado cambia en ±1 o ±2 con el mismo denominador (o el entero, si el resultado lo es), y el valor
 * nunca es el de otra columna, ni el opuesto del bueno, ni el que daría un error con nombre del catálogo.
 */
export const CUENTA = 'fallo-de-cuenta';
const CERCANOS = [1, -1, 2, -2];
const FORMA = /^(−?)(\d+)(?:\/(\d+))?$/;
const OPERANDOS = /^(−?\d+(?:\/\d+)?) ([+−·:]) (−?\d+(?:\/\d+)?)$/;
const lineaDe = (n, d) => `${n < 0 ? '−' : ''}${Math.abs(n)}${d === 1 ? '' : `/${d}`}`;

/** Lo que daría cada error con nombre del catálogo aplicado a los dos operandos de la última cuenta (`a OP b`). */
function conNombre(antes) {
  const valores = [];
  const m = OPERANDOS.exec(antes);
  if (!m) return valores;
  let a, b;
  try { a = valorDe(m[1]); b = valorDe(m[3]); } catch { return valores; }
  const listas = [[a, b], [b, a], [a, b.opuesta()], [a, b, '-'], ...(b.den === 1 ? [[a, b.num]] : []), ...(a.den === 1 ? [[b, a.num]] : [])];
  for (const e of Object.values(E)) {
    if (e.devuelve === 'comparacion') continue;
    for (const args of listas) {
      let r;
      try { r = e.fn(...args); } catch { r = null; }
      if (r === null || r === undefined) continue;
      valores.push(typeof r === 'number' ? f(r, 1) : r);
    }
  }
  return valores;
}

/**
 * Una columna con fallo de cuenta a partir de una ruta buena (`origen`) que no está en el ítem, o null si no hay un
 * valor seguro. `otras` son las columnas que ya están en el ítem; `familia`, la del ítem (para los errores con nombre).
 */
export function columnaDeCuenta(rng, familia, origen, otras) {
  const L0 = origen.lineas;
  let t = -1;
  for (let k = L0.length - 1; k >= 1; k--) if (/ [+−·:] /.test(L0[k - 1]) && FORMA.test(L0[k])) { t = k; break; }
  if (t < 0) return null;
  const m = FORMA.exec(L0[t]), num = (m[1] ? -1 : 1) * Number(m[2]), den = Number(m[3] ?? 1);
  const bien = valorDe(L0[t]);
  const prohibidos = [bien.opuesta(), ...otras.map(c => valorDe(c.lineas.at(-1))), ...conNombre(L0[t - 1])];
  const posibles = CERCANOS.map(k => num + k).filter(x => x !== 0 && (x > 0) === (num > 0)).filter(x => {
    const v = valorDe(lineaDe(x, den));
    return !prohibidos.some(p => p.equals(v)) && !familia.mal.some(r => erroresQueExplican(r.id, origen.params, v).size > 0);
  });
  if (!posibles.length) return null;
  const mal = lineaDe(rng.elegir(posibles), den);
  return { ...origen, lineas: [...L0.slice(0, t), mal], falsa: t, error: CUENTA, cuenta: { antes: L0[t - 1], bien: L0[t], mal } };
}

/** Lo que explica una columna con sus números: { porque: { es, en }, corregida: expresión | null }. */
export function explicaColumna(c) {
  if (c.error === CUENTA) {
    const { antes, bien, mal } = c.cuenta;
    return { porque: L(`${ex(antes)} = ${ex(bien)}, no ${ex(mal)}.`, `${ex(antes)} = ${ex(bien)}, not ${ex(mal)}.`), corregida: bien };
  }
  if (!c.error) return { porque: BUENA_POR_ID[c.ruta].porque(c.params), corregida: null };
  const p = PLANTILLA_POR_ID[c.ruta];
  return { porque: p.porque(c.params), corregida: p.corregida(c.params) };
}

/** Las LETRAS de las columnas. */
export const LETRAS = ['A', 'B', 'C', 'D'];

/**
 * Ejercicio 2: el mismo cálculo en 2-4 columnas, 1-2 bien y 1-2 mal. La respuesta (`solucion`) es, por columna, el
 * índice de la línea mala (contando el enunciado como la 0) o null; después, una pregunta por cada columna mala con
 * el nombre bueno y dos de otro grupo que no expliquen su resultado (`opcionesDeNombre`).
 */
export function generarColumnas(rng) {
  const familia = rng.elegir(SORTEO);
  for (let intento = 0; intento < 500; intento++) {
    const params = familia.numeros(rng);
    if (!params || familia.mal.some(r => prohibido(r.id, params))) continue;
    const { bien, mal: malas } = columnasPosibles(familia, params);
    if (!bien.length || !malas.length) continue;
    const dos = () => (rng.azar() < 0.6 ? 2 : 1);
    const nMal = Math.min(malas.length, dos());
    const buenas = rng.barajar(bien), malasElegidas = rng.barajar(malas).slice(0, nMal);
    let nBien = Math.min(bien.length, dos());
    const elegidas = [...malasElegidas];
    // Con una sola columna mala con nombre, a veces otra con un fallo de cuenta, sacada de una ruta buena que no sale
    // (JL, 23-11); entonces hay una sola columna bien.
    let cuenta = null;
    if (nMal === 1 && buenas.length >= 2 && rng.azar() < 0.5) cuenta = columnaDeCuenta(rng, familia, buenas[1], [buenas[0], ...malasElegidas]);
    if (cuenta) { nBien = 1; elegidas.push(cuenta); }
    elegidas.push(...buenas.slice(0, nBien));
    const columnas = rng.barajar(elegidas);
    // Pregunta tipo test solo para los errores con nombre: el fallo de cuenta no se puede nombrar.
    const preguntas = columnas.map((c, col) => ({ c, col })).filter(({ c }) => c.error && c.error !== CUENTA).map(({ c, col }) => ({
      col, solucion: c.error,
      opciones: opcionesDeNombre(rng, c.error, { plantilla: c.error, params: c.params, mostrado: valorDe(c.lineas.at(-1)) }),
    }));
    return {
      tipo: 'columnas', plantilla: familia.id, params, enunciado: familia.enunciado(params), columnas, preguntas,
      solucion: columnas.map(c => c.falsa),
    };
  }
  throw new Error('generarColumnas: no salen columnas');
}

/** Ejercicio 3: arréglalo. La igualdad falsa y el alumno escribe el resultado bueno. */
export function generarArregla(rng) {
  const p = rng.elegir(PLANTILLAS);
  const params = conParams(p, rng);
  const mala = p.mala(params);
  const bien = p.bien(params);
  return {
    tipo: 'arregla', plantilla: p.id, params, izq: p.l0(params), der: ultima(mala),
    bien: { num: bien.num, den: bien.den }, natural: Boolean(p.natural), error: p.error,
  };
}

/**
 * Corrige lo que escribe el alumno en el ejercicio 3. `respuesta` es una Fraccion (o null).
 * Devuelve { acierto, error } (error: id corto del tipo de fallo, solo si falla).
 */
export function corregirArregla(item, respuesta) {
  const bien = f(item.bien.num, item.bien.den);
  const mala = evaluar(analizar(item.der));
  if (respuesta.equals(bien) && respuesta.esIrreducible()) return { acierto: true, error: null };
  if (respuesta.equals(bien)) return { acierto: false, error: 'sin-simplificar' };
  if (respuesta.equals(mala)) return { acierto: false, error: 'repite-el-error' };
  return { acierto: false, error: 'otro-resultado' };
}

/** Clave para que la base no repita el ítem anterior. */
export const claveItem = item => `${item.plantilla}|${item.params.join(',')}|${item.verdadera ?? ''}`;

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ─────────────────────────────────────────────────────────
// Los ejercicios 1-3 (cazar el error en un cálculo hecho, señalar la línea, arreglarlo) se retiraron: «es mejor
// preguntar directamente las operaciones, con un tipo test cuyos distractores coincidan con los errores que queremos
// corregir». La operación de una familia y 3 o 4 resultados: el bueno, irreducible, y los que dan los errores típicos
// de esa operación (`ERRORES_TIPICOS`) con esos mismos números, también simplificados, para que la forma no delate
// cuál es el bueno. Ninguno vale lo mismo que el bueno (regla de oro), salvo «simplifica a medias», que se enseña sin
// simplificar y solo sale en «Simplifica hasta la fracción irreducible», donde es inequívocamente falso.

/** [error, resultado que da] de cada error típico de la familia, con los números del ítem (null si no sirve). */
const DISTRACTORES = {
  suma: ([p, q, r, s]) => { const a = f(p, q), b = f(r, s); return ['suma-arriba-y-abajo', 'suma-multiplicando-denominadores', 'en-cruz-al-sumar', 'suma-solo-cambia-denominador'].map(id => [id, err(id, a, b)]); },
  resta: ([p, q, r, s]) => {
    const a = f(p, q), b = f(r, s);
    return [['signo-perdido', err('signo-perdido', a.restar(b))], ['resta-arriba-y-abajo', err('resta-arriba-y-abajo', a, b)], ['suma-solo-cambia-denominador', err('suma-solo-cambia-denominador', a, b, '-')]];
  },
  simplificar: ([n, d, k]) => { const x = f(n, d); return [['simplifica-solo-numerador', err('simplifica-solo-numerador', x, k)], ['simplifica-solo-denominador', err('simplifica-solo-denominador', x, k)], ['simplifica-a-medias', err('simplifica-a-medias', x)]]; },
  // Sin «multiplica por el denominador»: es el error de las fracciones de numerador 1; aquí daría miles (5/8 de 80 = 3200).
  cantidad: ([p, d, n]) => { const x = f(p, d); return ['se-queda-en-la-unitaria', 'fraccion-de-al-reves'].map(id => [id, err(id, x, n)]); },
  division: ([p, q, r, s]) => { const a = f(p, q), b = f(r, s); return ['invierte-la-primera', 'no-invierte', 'invierte-las-dos'].map(id => [id, err(id, a, b)]); },
  potencia: ([p, q, n]) => { const x = f(p, q); return ['eleva-solo-el-numerador', 'base-por-exponente'].map(id => [id, err(id, x, n)]); },
};
/** Los que se enseñan tal cual: simplificados serían el bueno (a medias) o la base de la potencia. */
const CRUDOS = new Set(['simplifica-a-medias', 'base-por-exponente']);
const PESOS_ELIGE = { suma: 3, resta: 2, simplificar: 2, cantidad: 2, division: 3, potencia: 1 };
const SORTEO_ELIGE = FAMILIAS.filter(fa => PESOS_ELIGE[fa.id]).flatMap(fa => Array(PESOS_ELIGE[fa.id]).fill(fa));
/** Un error típico de cada familia: su regla rota es la de la operación (`regla` de textos.js). */
export const ERROR_DE_FAMILIA = { suma: 'suma-arriba-y-abajo', resta: 'signo-perdido', simplificar: 'simplifica-solo-numerador', cantidad: 'fraccion-de-al-reves', division: 'no-invierte', potencia: 'eleva-solo-el-numerador' };

/** Los distractores posibles de una familia con unos números: [{ texto, error }], sin repetir y sin el valor bueno. */
export function distractoresElige(familia, params) {
  const bien = valorDe(familia.enunciado(params));
  const vistas = new Set([aTexto(bien.simplificar())]);
  const pool = [];
  for (const [error, r] of DISTRACTORES[familia.id](params)) {
    if (r === null || r === undefined) continue;
    const x = typeof r === 'number' ? f(r, 1) : r;
    const crudo = CRUDOS.has(error);
    // A medias vale lo mismo que el bueno, pero sin terminar de simplificar; todos los demás, otro valor.
    if (error === 'simplifica-a-medias' ? !x.equals(bien) || x.esIrreducible() : x.equals(bien)) continue;
    const texto = aTexto(crudo ? x : x.simplificar());
    if (vistas.has(texto)) continue;
    vistas.add(texto);
    pool.push({ texto, error });
  }
  return pool;
}

/** Ejercicio 4: { tipo: 'elige', familia, plantilla (= familia), params, enunciado, solucion (texto), opciones: [{ texto, error }] }. */
export function generarElige(rng) {
  for (let intento = 0; intento < 500; intento++) {
    const familia = rng.elegir(SORTEO_ELIGE);
    const params = familia.numeros(rng);
    if (!params) continue;
    const enunciado = familia.enunciado(params);
    if (prohibidoVista(enunciado)) continue;
    const pool = distractoresElige(familia, params);
    if (pool.length < 2) continue;
    const solucion = aTexto(valorDe(enunciado).simplificar());
    const opciones = rng.barajar([{ texto: solucion, error: null }, ...rng.barajar(pool).slice(0, 3)]);
    return { tipo: 'elige', familia: familia.id, plantilla: familia.id, params, enunciado, solucion, opciones };
  }
  throw new Error('generarElige: no sale ningún ítem');
}
