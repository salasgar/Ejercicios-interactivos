// Práctica de 2.º «Raíces cuadradas» (`2e-raices`, ficha 15 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-raices.test.js`. Los generadores devuelven DATOS.
//
// Cotas de realismo y de tamaño (para que las cuentas se hagan de cabeza):
//   ej. 1  raíz de 2 a 25 (radicando hasta 625); x² = a con a = r², r de 2 a 15.
//   ej. 2  √(a²) con a de 2 a 15; (√a)² con a de 2 a 99; √(−n) con n de 4 a 100.
//   ej. 3  n entero de 2 a 200 que no es cuadrado perfecto; la aproximación es al redondear a las décimas.
//   ej. 4  raíz del resultado ≤ 500; primos 2, 3, 5, 7 con exponentes pares; productos de cuadrados de 2 a 10; cocientes con b de 2 a 9.
//   ej. 5  lado de un huerto de 2 a 30 m (4 a 900 m²), de una baldosa de 10 a 60 cm (100 a 3600 cm²), de una plaza de 20 a 100 m (400 a 10 000 m²).
//
// Las preguntas de elegir (ej. 2 y 3) llevan sus cuatro opciones en el ítem, con una sola correcta (`null` = «no existe»).

import { huella } from '../_comun/proporcion.js';
import { decimal } from '../_comun/decimales.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Lo común ---------------------------------------------------------------------

/** Raíz entera por defecto, exacta (sin coma flotante): el mayor k con k² ≤ n. */
export function raizEntera(n) {
  let lo = 0;
  let hi = Math.max(1, n);
  while (lo < hi) {
    const m = Math.floor((lo + hi + 1) / 2);
    if (m * m <= n) lo = m; else hi = m - 1;
  }
  return lo;
}
export const esCuadrado = n => Number.isInteger(n) && n >= 0 && raizEntera(n) ** 2 === n;

/** Quita los candidatos repetidos por valor y los que valen lo mismo que la respuesta buena. */
function depurar(candidatos, clave, buena) {
  const vistos = new Set([clave(buena)]);
  return candidatos.filter(c => {
    const k = clave(c);
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

// --- Casos reservados -------------------------------------------------------------

export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [1, clave1, clave2, clave3, clave4, clave5][ejercicio](item);
}

function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ejercicio 1: raíz exacta y x² = a -----------------------------------------------

/** Ítem: { tipo: 'raiz', r } (√(r²)) o { tipo: 'ecuacion', r } (x² = r²). */
export const generarEj1 = sinReservados(1, rng => (rng.azar() < 0.5
  ? { tipo: 'raiz', r: rng.entero(2, 25) }
  : { tipo: 'ecuacion', r: rng.entero(2, 15) }));
export const clave1 = it => `${it.tipo}|${it.r}`;
export const radicandoEj1 = it => it.r * it.r;

/** Errores con nombre: { id, valor } en 'raiz'; { id, a, b } en 'ecuacion' (las dos casillas). */
export function erroresEj1(it) {
  const n = radicandoEj1(it);
  if (it.tipo === 'raiz') {
    const c = [{ id: 'raiz-negativa', valor: -it.r }, { id: 'copia-el-numero', valor: n }];
    if (n % 2 === 0) c.push({ id: 'mitad-en-vez-de-raiz', valor: n / 2 });
    return depurar(c, x => x.valor, { valor: it.r });
  }
  const c = [
    { id: 'una-sola-solucion', a: it.r, b: it.r },
    { id: 'una-sola-solucion', a: -it.r, b: -it.r },
    { id: 'copia-el-numero', a: n, b: -n },
    { id: 'mitad-en-vez-de-raiz', a: n / 2, b: -n / 2 },
  ];
  return depurar(c, x => [x.a, x.b].sort((p, q) => p - q).join(','), { a: it.r, b: -it.r });
}

/** Acierto: en 'raiz' basta `a`; en 'ecuacion', las dos casillas valen r y −r en cualquier orden. */
export const esAciertoEj1 = (it, a, b) => (it.tipo === 'raiz' ? a === it.r : (a === it.r && b === -it.r) || (a === -it.r && b === it.r));

export function errorEj1(it, a, b) {
  const n = radicandoEj1(it);
  if (it.tipo === 'raiz') return erroresEj1(it).find(e => e.valor === a)?.id ?? 'otro-error-raiz';
  const f = erroresEj1(it).find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  if (f) return f.id;
  if (a === b) return 'una-sola-solucion';
  if (a === n || b === n || a === -n || b === -n) return 'copia-el-numero';
  return 'otro-error-raiz';
}

// --- Ejercicio 2: operaciones inversas ------------------------------------------------

/** 'raiz-cuad': √(a²) · 'cuad-raiz': (√a)² · 'negativo': √(−n). */
export const TIPOS_EJ2 = ['raiz-cuad', 'cuad-raiz', 'negativo'];

/** Ítem: { tipo, a, opciones: [4 valores: número o null = «no existe»], correcta } (`a` es n en 'negativo'). */
export const generarEj2 = sinReservados(2, rng => {
  const tipo = rng.elegir(TIPOS_EJ2);
  let a;
  let correcta;
  let pool;
  if (tipo === 'raiz-cuad') {
    a = rng.entero(2, 15);
    correcta = a;
    pool = [a * a, 2 * a, a + 1, a - 1, null];
  } else if (tipo === 'cuad-raiz') {
    a = rng.entero(2, 99);
    correcta = a;
    pool = [a * a, 2 * a, a + 1, a - 1, null];
  } else {
    a = rng.entero(4, 100);
    correcta = null;
    const r = raizEntera(a);
    pool = [a, -a, r, -r];
  }
  const malas = [];
  for (const v of rng.barajar(pool)) {
    if (v !== correcta && !malas.includes(v)) malas.push(v);
    if (malas.length === 3) break;
  }
  return { tipo, a, opciones: rng.barajar([correcta, ...malas]), correcta };
});
export const clave2 = it => `${it.tipo}|${it.a}`;
export const esAciertoEj2 = (it, valor) => valor === it.correcta;

export function errorEj2(it, valor) {
  if (valor === it.correcta) return null;
  if (valor === null) return 'cree-que-no-existe';
  if (it.tipo === 'negativo') return valor < 0 ? 'raiz-de-negativo-da-negativo' : 'ignora-el-signo';
  if (valor === it.a * it.a) return it.tipo === 'raiz-cuad' ? 'eleva-en-vez-de-raiz' : 'eleva-dos-veces';
  if (valor === 2 * it.a) return 'dobla-en-vez-de-operar';
  return 'otro-error-raiz';
}

// --- Ejercicio 3: entre dos enteros y a las décimas ------------------------------------

/** Ítem: { tipo: 'entre', n, opciones: [4 enteros: el menor de cada par], correcta } o { tipo: 'decimas', n }. */
export const generarEj3 = sinReservados(3, rng => {
  let n;
  do n = rng.entero(2, 200); while (esCuadrado(n));
  if (rng.azar() < 0.5) return { tipo: 'decimas', n };
  const k = raizEntera(n);
  const pool = [k - 2, k - 1, k + 1, k + 2].filter(s => s >= 0);
  return { tipo: 'entre', n, correcta: k, opciones: rng.barajar([k, ...rng.barajar(pool).slice(0, 3)]) };
});
export const clave3 = it => `${it.tipo}|${it.n}`;

/** Décimas de √n redondeando (un entero t: la aproximación es t/10), con enteros exactos. */
export function decimasEj3(n) {
  const t = raizEntera(100 * n);
  return 4 * n * 100 >= (2 * t + 1) ** 2 ? t + 1 : t;
}
export const truncadoEj3 = n => raizEntera(100 * n);

export const esAciertoEj3Entre = (it, inicio) => inicio === it.correcta;
export function errorEj3Entre(it, inicio) {
  if (inicio === it.correcta) return null;
  if (inicio === it.correcta - 1) return 'elige-el-par-anterior';
  if (inicio === it.correcta + 1) return 'elige-el-par-siguiente';
  return 'otro-error-raiz';
}

/** Lo que tecleó el alumno, como `Decimal` (o null): ¿es la aproximación a las décimas buena? */
export function esAciertoEj3Decimas(it, d) {
  const x = d?.conCifras(1);
  return !!x && x.m === decimasEj3(it.n);
}
export function errorEj3Decimas(it, d) {
  if (!d) return 'otro-error-raiz';
  const x = d.conCifras(1);
  if (!x) return 'no-redondea-a-las-decimas';
  const t = decimasEj3(it.n);
  if (x.m === t) return null;
  if (x.m === truncadoEj3(it.n)) return 'trunca-en-vez-de-redondear';
  const k = raizEntera(it.n);
  if (x.m === 10 * k || x.m === 10 * (k + 1)) return 'da-un-entero';
  return 'otro-error-raiz';
}
export const respuestaDecimasEj3 = n => decimal(decimasEj3(n), 1);

// --- Ejercicio 4: raíz de un producto, un cociente o un número factorizado ---------------

export const PRIMOS_EJ4 = [2, 3, 5, 7];
export const MAX_RAIZ_EJ4 = 500;

/** 'fact': √(2⁴ · 3²) · 'prod': √(36 · 25) · 'coc': √(900 : 9). */
export const TIPOS_EJ4 = ['fact', 'prod', 'coc'];

/** Ítem 'fact': { tipo, fs: [[primo, exponente par]…] }; 'prod': { tipo, a, b } (√(a² · b²)); 'coc': { tipo, b, s } (√((b·s)² : b²)). */
export const generarEj4 = sinReservados(4, rng => {
  const tipo = rng.elegir(TIPOS_EJ4);
  if (tipo === 'prod') {
    const a = rng.entero(2, 10);
    let b;
    do b = rng.entero(2, 10); while (b === a);
    return { tipo, a, b };
  }
  if (tipo === 'coc') return { tipo, b: rng.entero(2, 9), s: rng.entero(2, 9) };
  for (;;) {
    const cuantos = rng.azar() < 0.7 ? 2 : 3;
    const primos = rng.barajar(PRIMOS_EJ4).slice(0, cuantos).sort((x, y) => x - y);
    const fs = primos.map(p => [p, cuantos === 3 ? rng.elegir([2, 2, 4]) : rng.elegir([2, 4, 6])]);
    const it = { tipo, fs };
    if (raizEj4(it) <= MAX_RAIZ_EJ4 && fs.some(f => f[1] > 2 || fs.length === 2)) return it;
  }
});
export const clave4 = it => (it.tipo === 'fact' ? `fact|${it.fs.map(f => f.join('^')).join('·')}` : it.tipo === 'prod' ? `prod|${it.a}|${it.b}` : `coc|${it.b}|${it.s}`);

/** El valor de lo que hay dentro de la raíz (en 'coc', el cociente ya hecho). */
export function radicandoEj4(it) {
  if (it.tipo === 'fact') return it.fs.reduce((t, [p, e]) => t * p ** e, 1);
  if (it.tipo === 'prod') return it.a * it.a * it.b * it.b;
  return it.s * it.s;
}

export function raizEj4(it) {
  if (it.tipo === 'fact') return it.fs.reduce((t, [p, e]) => t * p ** (e / 2), 1);
  if (it.tipo === 'prod') return it.a * it.b;
  return it.s;
}

export function erroresEj4(it) {
  let c;
  if (it.tipo === 'fact') {
    c = [
      { id: 'no-divide-los-exponentes', valor: radicandoEj4(it) },
      { id: 'olvida-los-exponentes', valor: it.fs.reduce((t, [p]) => t * p, 1) },
      { id: 'divide-solo-un-exponente', valor: it.fs.reduce((t, [p, e], i) => t * (i === 0 ? p ** (e / 2) : p ** e), 1) },
    ];
  } else if (it.tipo === 'prod') {
    c = [
      { id: 'suma-las-raices', valor: it.a + it.b },
      { id: 'no-extrae-la-raiz', valor: radicandoEj4(it) },
    ];
  } else {
    c = [
      { id: 'resta-las-raices', valor: it.b * it.s - it.b },
      { id: 'no-extrae-la-raiz', valor: it.s * it.s },
      { id: 'raiz-del-numerador-sin-dividir', valor: it.b * it.s },
    ];
  }
  return depurar(c, x => x.valor, { valor: raizEj4(it) });
}
export const esAciertoEj4 = (it, valor) => valor === raizEj4(it);
export const errorEj4 = (it, valor) => erroresEj4(it).find(e => e.valor === valor)?.id ?? 'otro-error-raiz';

// --- Ejercicio 5: la raíz en un contexto --------------------------------------------------

/** Contextos con su cota de lado (el área es el lado al cuadrado): la regla de realismo del 16-10. */
export const CONTEXTOS_EJ5 = Object.freeze([
  { id: 'huerto', min: 2, max: 30, unidad: 'm' },
  { id: 'baldosa', min: 10, max: 60, unidad: 'cm' },
  { id: 'plaza', min: 20, max: 100, unidad: 'm' },
]);

/** Ítem: { ctx, lado } (el enunciado da el área lado²). */
export const generarEj5 = sinReservados(5, rng => {
  const c = rng.elegir(CONTEXTOS_EJ5);
  return { ctx: c.id, lado: rng.entero(c.min, c.max) };
});
export const clave5 = it => `${it.ctx}|${it.lado}`;
export const contextoEj5 = it => CONTEXTOS_EJ5.find(c => c.id === it.ctx);
export const areaEj5 = it => it.lado * it.lado;

export function erroresEj5(it) {
  const A = areaEj5(it);
  const c = [
    { id: 'da-el-area', valor: A },
    { id: 'area-entre-2', valor: A / 2 },
    { id: 'area-entre-4', valor: A / 4 },
  ].filter(x => Number.isInteger(x.valor));
  return depurar(c, x => x.valor, { valor: it.lado });
}
export const esAciertoEj5 = (it, valor) => valor === it.lado;
export const errorEj5 = (it, valor) => erroresEj5(it).find(e => e.valor === valor)?.id ?? 'otro-error-raiz';
