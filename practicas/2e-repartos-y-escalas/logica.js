// Práctica de 2.º «Repartos, escalas y velocidad» (`2e-repartos-y-escalas`, ficha 55 del reparto P2E): lógica pura
// (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-repartos-y-escalas.test.js`. Los generadores
// devuelven DATOS (enteros); los Decimal de `_comun/decimales.js` se construyen al comparar.
//
// Cotas de realismo:
//   ej. 1  dinero (premio): 60-900 € · cromos: 30-400 · manzanas recogidas: 20-300 kg; 2 o 3 personas, razones de 1 a 8
//          con suma de partes de 3 a 14 (cada parte ≥ 1).
//   ej. 2  dos personas; premio de 60-900 €; faltas de asistencia y errores de 1 a 9; tiempo de 5 a 60 min
//          (múltiplos de 5 o de 10, con sumas de partes de 3 a 11).
//   ej. 3  mapa 1:25 000 a 1:1 000 000 con 1-150 km reales · plano de un salón 1:50 o 1:100 con 2-15 m reales
//          · maqueta de coche 1:18 a 1:50 con 3,4-5,6 m reales · maqueta de torre 1:200 a 1:500 con 20-200 m reales;
//          en el papel, de 2 a 40 cm.
//   ej. 4  a pie 3-6 km/h · bici 10-30 km/h · coche 40-120 km/h · tren 80-300 km/h; tiempos de 30 min a 4 h,
//          en múltiplos de 5 min; distancia siempre entera (a pie ≤ 24 km, bici ≤ 90, coche ≤ 480, tren ≤ 900).

import { decimal } from '../_comun/decimales.js';
import { huella, NOMBRES } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Utilidades --------------------------------------------------------------------------

export const dec = (m, k = 0) => decimal(m, k);
const mismoValor = (a, b) => a.equals(b);
const mcd = (a, b) => (b === 0 ? a : mcd(b, a % b));

/** num/den como Decimal normalizado, o null si no es un decimal exacto (den con factores distintos de 2 y 5). */
export function racional(num, den) {
  if (den === 0) return null;
  const g = mcd(Math.abs(num), den) || 1;
  let n = num / g;
  let d = den / g;
  let dos = 0;
  let cinco = 0;
  while (d % 2 === 0) { d /= 2; dos++; }
  while (d % 5 === 0) { d /= 5; cinco++; }
  if (d !== 1) return null;
  const k = Math.max(dos, cinco);
  if (k > 6) return null;
  n = n * 2 ** (k - dos) * 5 ** (k - cinco);
  return dec(n, k).normalizar();
}

/** Quita los candidatos nulos y los de valor repetido (o igual al de la buena). Candidatos: { id, valor: Decimal }. */
function sinRepetidos(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (c === null || c.valor === null || mismoValor(c.valor, buena) || salida.some(s => mismoValor(s.valor, c.valor))) continue;
    salida.push(c);
  }
  return salida;
}

// --- Casos reservados -------------------------------------------------------------------

export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [null, clave1, clave2, clave3, clave4][ejercicio](item);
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

// --- Ejercicio 1: reparto directo ------------------------------------------------------------

export const CONTEXTOS_EJ1 = {
  dinero: { total: [60, 900] },
  cromos: { total: [30, 400] },
  manzanas: { total: [20, 300] },
};
export const MAX_SUMA_EJ1 = 14;

/** Ítem: { ctx, razones, k, nombres }: las partes valen k·razón y el total es k·suma. */
export const generarEj1 = sinReservados(1, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ1));
    const n = rng.elegir([2, 2, 3]);
    const razones = Array.from({ length: n }, () => rng.entero(1, 8));
    const suma = razones.reduce((a, b) => a + b, 0);
    if (suma > MAX_SUMA_EJ1 || razones.every(r => r === razones[0]) || razones.reduce(mcd) !== 1) continue;
    const [lo, hi] = CONTEXTOS_EJ1[ctx].total;
    const kmin = Math.ceil(lo / suma);
    const kmax = Math.floor(hi / suma);
    if (kmin > kmax) continue;
    return { ctx, razones, k: rng.entero(kmin, kmax), nombres: rng.barajar(NOMBRES).slice(0, n) };
  }
});
export const clave1 = it => `${it.ctx}|${it.razones.join(':')}|${it.k}|${it.nombres.join(',')}`;
export const totalEj1 = it => it.k * it.razones.reduce((a, b) => a + b, 0);
/** Las partes buenas, en orden: Decimal[]. */
export const respuestaEj1 = it => it.razones.map(r => dec(it.k * r));
export const esAciertoEj1 = (it, valores) => valores.length === it.razones.length && valores.every((v, i) => mismoValor(v, respuestaEj1(it)[i]));

/** Errores con nombre: { id, valores: Decimal[] } con lo que escribiría el alumno. */
export function erroresEj1(it) {
  const buena = respuestaEj1(it);
  const total = totalEj1(it);
  const n = it.razones.length;
  const candidatos = [
    { id: 'reparto-a-partes-iguales', valores: it.razones.map(() => racional(total, n)) },
    { id: 'orden-invertido', valores: [...it.razones].reverse().map(r => dec(it.k * r)) },
    { id: 'da-el-valor-de-una-parte', valores: it.razones.map(() => dec(it.k)) },
    { id: 'unidad-mal-calculada', valores: it.razones.map(r => racional(total * r, n)) },
  ];
  const salida = [];
  for (const c of candidatos) {
    if (c.valores.some(v => v === null)) continue;
    const igual = v => v.every((x, i) => mismoValor(x, buena[i]));
    if (igual(c.valores) || salida.some(s => s.valores.every((x, i) => mismoValor(x, c.valores[i])))) continue;
    salida.push(c);
  }
  return salida;
}
export const errorEj1 = (it, valores) =>
  erroresEj1(it).find(e => e.valores.length === valores.length && e.valores.every((x, i) => mismoValor(x, valores[i])))?.id ?? 'otro-error-reparto';

// --- Ejercicio 2: reparto inverso -------------------------------------------------------------

/** `g`: el dato es g·p (p de 1 a 6 o 9); la unidad del dato (días, errores, minutos). */
export const CONTEXTOS_EJ2 = {
  faltas: { g: [1], max: 9, total: [60, 900] },
  errores: { g: [1], max: 9, total: [60, 900] },
  tiempo: { g: [5, 10], max: 60, total: [60, 900] },
};

/** Ítem: { ctx, a, b, k, nombres }: se reparte k·(p+q), con p = a/g y q = b/g; al primero le toca k·q. */
export const generarEj2 = sinReservados(2, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ2));
    const c = CONTEXTOS_EJ2[ctx];
    const g = rng.elegir(c.g);
    const p = rng.entero(1, Math.floor(c.max / g));
    const q = rng.entero(1, Math.floor(c.max / g));
    if (p === q || mcd(p, q) !== 1 || p + q > 11) continue;
    const kmin = Math.ceil(c.total[0] / (p + q));
    const kmax = Math.floor(c.total[1] / (p + q));
    if (kmin > kmax) continue;
    return { ctx, a: g * p, b: g * q, k: rng.entero(kmin, kmax), nombres: rng.barajar(NOMBRES).slice(0, 2) };
  }
});
export const clave2 = it => `${it.ctx}|${it.a}|${it.b}|${it.k}|${it.nombres.join(',')}`;
export const unidadDe = it => mcd(it.a, it.b);
export const sumaEj2 = it => (it.a + it.b) / unidadDe(it);
export const totalEj2 = it => it.k * sumaEj2(it);
/** Lo que le toca al primero: k · (b/g). */
export const respuestaEj2 = it => dec((it.k * it.b) / unidadDe(it));
export const esAciertoEj2 = (it, valor) => mismoValor(valor, respuestaEj2(it));

export function erroresEj2(it) {
  const total = totalEj2(it);
  const g = unidadDe(it);
  return sinRepetidos([
    { id: 'reparto-directo', valor: dec((it.k * it.a) / g) },
    { id: 'reparto-a-partes-iguales', valor: racional(total, 2) },
    { id: 'divide-el-total-entre-el-dato', valor: racional(total, it.a) },
  ], respuestaEj2(it));
}
export const errorEj2 = (it, valor) => erroresEj2(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-reparto';

// --- Ejercicio 3: escalas --------------------------------------------------------------------

/** `f`: cuántos cm de la realidad tiene la unidad de la respuesta (100 para m, 100 000 para km). */
export const CONTEXTOS_EJ3 = {
  mapa: { unidad: 'km', f: 100000, escalas: [25000, 50000, 100000, 200000, 250000, 500000, 1000000], cm: [2, 40], real: [1, 150] },
  piso: { unidad: 'm', f: 100, escalas: [50, 100], cm: [2, 30], real: [3, 9] }, // el largo de un salón
  coche: { unidad: 'm', f: 100, escalas: [18, 24, 32, 43, 50], cm: [6, 32], real: [3.4, 5.6] },
  torre: { unidad: 'm', f: 100, escalas: [200, 250, 500], cm: [8, 40], real: [20, 200] },
};
export const SENTIDOS_EJ3 = ['real', 'plano'];

/** Ítem: { ctx, n, cm, sentido }: escala 1:n; `cm` son los del papel y `sentido` dice qué se pregunta. */
export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ3));
    const c = CONTEXTOS_EJ3[ctx];
    const n = rng.elegir(c.escalas);
    const cm = rng.entero(c.cm[0], c.cm[1]);
    const real = (cm * n) / c.f;
    if (real < c.real[0] || real > c.real[1]) continue;
    return { ctx, n, cm, sentido: rng.elegir(SENTIDOS_EJ3) };
  }
});
export const clave3 = it => `${it.ctx}|${it.n}|${it.cm}|${it.sentido}`;
/** La medida real, en la unidad del contexto: Decimal exacto. */
export const realEj3 = it => racional(it.cm * it.n, CONTEXTOS_EJ3[it.ctx].f);
export const respuestaEj3 = it => (it.sentido === 'real' ? realEj3(it) : dec(it.cm));
export const esAciertoEj3 = (it, valor) => mismoValor(valor, respuestaEj3(it));

export function erroresEj3(it) {
  const f = CONTEXTOS_EJ3[it.ctx].f;
  const c = [];
  if (it.sentido === 'real') {
    c.push({ id: 'sin-cambio-de-unidad', valor: dec(it.cm * it.n) });
    c.push({ id: 'divide-en-vez-de-multiplicar', valor: racional(it.cm, it.n * f) });
    c.push({ id: 'unidad-mal-convertida', valor: racional(it.cm * it.n, f * 10) });
    c.push({ id: 'unidad-mal-convertida', valor: racional(it.cm * it.n * 10, f) });
  } else {
    const r = realEj3(it);
    c.push({ id: 'sin-cambio-de-unidad', valor: racional(r.m, 10 ** r.k * it.n) });
    c.push({ id: 'multiplica-en-vez-de-dividir', valor: dec(r.m * it.n, r.k).normalizar() });
    c.push({ id: 'unidad-mal-convertida', valor: racional(r.m * f * 10, 10 ** r.k * it.n) });
    c.push({ id: 'unidad-mal-convertida', valor: racional(r.m * f, 10 ** r.k * it.n * 10) });
  }
  return sinRepetidos(c, respuestaEj3(it));
}
export const errorEj3 = (it, valor) => erroresEj3(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-escala';

// --- Ejercicio 4: velocidad, distancia y tiempo ---------------------------------------------------

export const VEHICULOS_EJ4 = {
  pie: { v: [3, 6], paso: 1, tiempo: [30, 240], maxD: 24 },
  bici: { v: [10, 30], paso: 1, tiempo: [30, 180], maxD: 90 },
  coche: { v: [40, 120], paso: 5, tiempo: [30, 240], maxD: 480 },
  tren: { v: [80, 300], paso: 10, tiempo: [30, 180], maxD: 900 },
};
export const TIPOS_EJ4 = ['distancia', 'tiempo', 'velocidad'];

/** Ítem: { veh, tipo, v, T }: velocidad en km/h y tiempo T en minutos; la distancia v·T/60 es siempre un entero. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const veh = rng.elegir(Object.keys(VEHICULOS_EJ4));
    const c = VEHICULOS_EJ4[veh];
    const v = c.v[0] + c.paso * rng.entero(0, Math.floor((c.v[1] - c.v[0]) / c.paso));
    const T = 5 * rng.entero(c.tiempo[0] / 5, c.tiempo[1] / 5);
    const d = (v * T) / 60;
    if (!Number.isInteger(d) || d < 2 || d > c.maxD) continue;
    const it = { veh, tipo: rng.elegir(TIPOS_EJ4), v, T };
    if (erroresEj4(it).length >= 1) return it;
  }
});
export const clave4 = it => `${it.veh}|${it.tipo}|${it.v}|${it.T}`;
export const distanciaEj4 = it => (it.v * it.T) / 60;
export const horasMinutos = T => ({ h: Math.floor(T / 60), m: T % 60 });
export const respuestaEj4 = it => dec(it.tipo === 'distancia' ? distanciaEj4(it) : it.tipo === 'tiempo' ? it.T : it.v);
export const esAciertoEj4 = (it, valor) => mismoValor(valor, respuestaEj4(it));

export function erroresEj4(it) {
  const d = distanciaEj4(it);
  const { h, m } = horasMinutos(it.T);
  const c = [];
  if (it.tipo === 'distancia') {
    c.push({ id: 'hora-decimal-mal', valor: racional(it.v * (100 * h + m), 100) });
    if (h >= 1) c.push({ id: 'olvida-los-minutos', valor: dec(it.v * h) });
    c.push({ id: 'minutos-como-horas', valor: dec(it.v * it.T) });
  } else if (it.tipo === 'tiempo') {
    c.push({ id: 'no-pasa-a-minutos', valor: racional(d, it.v) });
    c.push({ id: 'hora-decimal-mal', valor: racional(100 * d, it.v) });
    c.push({ id: 'division-al-reves', valor: racional(60 * it.v, d) });
  } else {
    c.push({ id: 'hora-decimal-mal', valor: racional(100 * d, 100 * h + m) });
    if (h >= 1) c.push({ id: 'olvida-los-minutos', valor: racional(d, h) });
    c.push({ id: 'minutos-como-horas', valor: racional(d, it.T) });
    c.push({ id: 'division-al-reves', valor: racional(it.T, d) });
  }
  return sinRepetidos(c, respuestaEj4(it));
}
export const errorEj4 = (it, valor) => erroresEj4(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-velocidad';
