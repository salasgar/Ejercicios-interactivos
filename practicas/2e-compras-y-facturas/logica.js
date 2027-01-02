// Práctica de 2.º «Compras, divisas y facturas» (`2e-compras-y-facturas`, ficha 56 del reparto P2E): lógica pura (sin DOM
// ni red), probada por fuerza bruta en `tests/practicas-2e-compras-y-facturas.test.js`. Los generadores devuelven DATOS
// (enteros: euros, céntimos, centésimas); los Decimal de `_comun/decimales.js` se construyen al comparar.
//
// Cotas de realismo:
//   ej. 1  1 € = 1,05-1,20 $ · 0,83-0,90 £ · 0,92-0,98 CHF (centésimas enteras); euros de 20 a 500, múltiplos de 5.
//   ej. 2  IVA 21 %: zapatillas 20-150 €, móvil 100-900 € (de 10 en 10) · IVA 10 %: menú 10-120 €, hotel 40-250 € ·
//          IVA 4 %: libro 5-60 €, fruta y verdura 8-60 €; precio sin IVA siempre en euros enteros.
//   ej. 3  luz: potencia 8-20 €/mes, 80-400 kWh (de 10 en 10) a 10-25 cént/kWh, IVA 21 % · agua: cuota 4-12 €,
//          15-40 m³ a 0,80-2,00 €/m³ (de 5 en 5 cént), IVA 10 % · móvil: tarifa 10-35 €, 1-5 GB extra a 2-5 €/GB,
//          descuento 2-10 €, IVA 21 %. El IVA siempre sale en céntimos exactos.
//   ej. 4  precio por unidad efectivo: yogur 0,20-0,60 € · botella de agua 0,25-0,70 € · lata de atún 0,60-1,30 € ·
//          brik de leche 0,70-1,20 €; tres ofertas, nunca dos con el mismo precio por unidad.

import { decimal } from '../_comun/decimales.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Utilidades --------------------------------------------------------------------------

export const dec = (m, k = 0) => decimal(m, k);
const mismoValor = (a, b) => a.equals(b);
const mcd = (a, b) => (b === 0 ? a : mcd(b, a % b));
/** céntimos → Decimal normalizado en euros */
export const euros = c => dec(c, 2).normalizar();

/** num/den como Decimal normalizado, o null si no es un decimal exacto. */
export function racional(num, den) {
  if (den === 0) return null;
  const g = mcd(Math.abs(num), Math.abs(den)) || 1;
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

// --- Ejercicio 1: cambio de moneda ----------------------------------------------------------

/** `r`: rango del tipo de cambio en centésimas (1 € = r/100 de la moneda). */
export const MONEDAS_EJ1 = {
  usd: { r: [105, 120] },
  gbp: { r: [83, 90] },
  chf: { r: [92, 98] },
};
export const EUROS_EJ1 = [20, 500];
export const SENTIDOS_EJ1 = ['aMoneda', 'aEuros'];

/** Ítem: { moneda, r, sentido, e }: 1 € = r/100 de la moneda; e euros (múltiplo de 5). */
export const generarEj1 = sinReservados(1, rng => {
  const moneda = rng.elegir(Object.keys(MONEDAS_EJ1));
  const [lo, hi] = MONEDAS_EJ1[moneda].r;
  return { moneda, r: rng.entero(lo, hi), sentido: rng.elegir(SENTIDOS_EJ1), e: 5 * rng.entero(EUROS_EJ1[0] / 5, EUROS_EJ1[1] / 5) };
});
export const clave1 = it => `${it.moneda}|${it.r}|${it.sentido}|${it.e}`;
/** Cantidad en la otra moneda: e · r/100, exacta. */
export const importeExtranjero = it => euros(it.e * it.r);
export const respuestaEj1 = it => (it.sentido === 'aMoneda' ? importeExtranjero(it) : dec(it.e));
export const esAciertoEj1 = (it, valor) => mismoValor(valor, respuestaEj1(it));

export function erroresEj1(it) {
  if (it.sentido === 'aMoneda') {
    return sinRepetidos([
      { id: 'divide-en-vez-de-multiplicar', valor: racional(it.e * 100, it.r) },
      { id: 'coma-mal-colocada', valor: euros(it.e * it.r * 10) },
      { id: 'coma-mal-colocada', valor: dec(it.e * it.r, 3).normalizar() },
    ], respuestaEj1(it));
  }
  return sinRepetidos([
    { id: 'multiplica-en-vez-de-dividir', valor: dec(it.e * it.r * it.r, 4).normalizar() },
    { id: 'coma-mal-colocada', valor: dec(it.e * 10) },
    { id: 'coma-mal-colocada', valor: racional(it.e, 10) },
  ], respuestaEj1(it));
}
export const errorEj1 = (it, valor) => erroresEj1(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-cambio';

// --- Ejercicio 2: IVA -----------------------------------------------------------------------

export const CONTEXTOS_EJ2 = {
  zapatillas: { p: 21, base: [20, 150], paso: 1 },
  movil: { p: 21, base: [100, 900], paso: 10 },
  menu: { p: 10, base: [10, 120], paso: 1 },
  hotel: { p: 10, base: [40, 250], paso: 1 },
  libro: { p: 4, base: [5, 60], paso: 1 },
  fruta: { p: 4, base: [8, 60], paso: 1 },
};
export const SENTIDOS_EJ2 = ['con', 'sin'];

/** Ítem: { ctx, p, sentido, b }: b es el precio sin IVA, en euros enteros. */
export const generarEj2 = sinReservados(2, rng => {
  const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ2));
  const c = CONTEXTOS_EJ2[ctx];
  const b = c.base[0] + c.paso * rng.entero(0, Math.floor((c.base[1] - c.base[0]) / c.paso));
  return { ctx, p: c.p, sentido: rng.elegir(SENTIDOS_EJ2), b };
});
export const clave2 = it => `${it.ctx}|${it.sentido}|${it.b}`;
/** Precio con IVA en céntimos: b·(100+p). */
export const conIvaEj2 = it => euros(it.b * (100 + it.p));
export const respuestaEj2 = it => (it.sentido === 'con' ? conIvaEj2(it) : dec(it.b));
export const esAciertoEj2 = (it, valor) => mismoValor(valor, respuestaEj2(it));

export function erroresEj2(it) {
  if (it.sentido === 'con') {
    return sinRepetidos([
      { id: 'solo-el-iva', valor: euros(it.b * it.p) },
      { id: 'resta-el-iva', valor: euros(it.b * (100 - it.p)) },
      { id: 'porcentaje-como-euros', valor: dec(it.b + it.p) },
    ], respuestaEj2(it));
  }
  return sinRepetidos([
    { id: 'resta-el-porcentaje-del-total', valor: dec(it.b * (100 + it.p) * (100 - it.p), 4).normalizar() },
    { id: 'porcentaje-como-euros', valor: euros(it.b * (100 + it.p) - 100 * it.p) },
  ], respuestaEj2(it));
}
export const errorEj2 = (it, valor) => erroresEj2(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-iva';

// --- Ejercicio 3: la factura ------------------------------------------------------------------

export const TIPOS_FACTURA = ['luz', 'agua', 'movil'];
export const PREGUNTAS_EJ3 = ['total', 'linea', 'iva'];
export const COTAS_EJ3 = {
  luz: { fija: [8, 20], kwh: [80, 400], pc: [10, 25], p: 21 },
  agua: { fija: [4, 12], m3: [15, 40], pc: [80, 200], p: 10 },
  movil: { cuota: [10, 35], gb: [1, 5], pgb: [2, 5], desc: [2, 10], p: 21 },
};

/**
 * Ítem: { tipo, pregunta, ...datos }: luz { fija, kwh, pc } · agua { fija, m3, pc } · movil { cuota, gb, pgb, desc }.
 * `fija` y el resto de euros son enteros; `pc` va en céntimos por unidad.
 */
export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_FACTURA);
    const k = COTAS_EJ3[tipo];
    let datos;
    if (tipo === 'luz') datos = { fija: rng.entero(...k.fija), kwh: 10 * rng.entero(k.kwh[0] / 10, k.kwh[1] / 10), pc: rng.entero(...k.pc) };
    else if (tipo === 'agua') datos = { fija: rng.entero(...k.fija), m3: rng.entero(...k.m3), pc: 5 * rng.entero(k.pc[0] / 5, k.pc[1] / 5) };
    else datos = { cuota: rng.entero(...k.cuota), gb: rng.entero(...k.gb), pgb: rng.entero(...k.pgb), desc: rng.entero(...k.desc) };
    const it = { tipo, pregunta: rng.elegir(PREGUNTAS_EJ3), ...datos };
    const f = factura(it);
    if (f.ivaExacto && (tipo !== 'movil' || f.base >= 1000)) return it;
  }
});
export const clave3 = it => `${it.tipo}|${it.pregunta}|${[it.fija, it.kwh, it.m3, it.pc, it.cuota, it.gb, it.pgb, it.desc].filter(x => x !== undefined).join(',')}`;

/**
 * La factura completa, en céntimos: { p, lineas: [{ id, cents }], variable (céntimos de la línea de consumo o de datos extra),
 * base, iva, total, ivaExacto }. `lineas` va en el orden en que se dibuja, con el IVA y el total al final.
 */
export function factura(it) {
  const p = COTAS_EJ3[it.tipo].p;
  let lineas;
  let variable;
  if (it.tipo === 'luz') {
    variable = it.kwh * it.pc;
    lineas = [{ id: 'fija', cents: it.fija * 100 }, { id: 'consumo', cents: variable }];
  } else if (it.tipo === 'agua') {
    variable = it.m3 * it.pc;
    lineas = [{ id: 'fija', cents: it.fija * 100 }, { id: 'consumo', cents: variable }];
  } else {
    variable = it.gb * it.pgb * 100;
    lineas = [{ id: 'fija', cents: it.cuota * 100 }, { id: 'consumo', cents: variable }, { id: 'descuento', cents: -it.desc * 100 }];
  }
  const base = lineas.reduce((a, l) => a + l.cents, 0);
  const ivaExacto = (base * p) % 100 === 0;
  const iva = (base * p) / 100;
  return { p, lineas: [...lineas, { id: 'iva', cents: iva }, { id: 'total', cents: base + iva }], variable, base, iva, total: base + iva, ivaExacto };
}
export const respuestaEj3 = it => {
  const f = factura(it);
  return euros(it.pregunta === 'total' ? f.total : it.pregunta === 'iva' ? f.iva : f.variable);
};
export const esAciertoEj3 = (it, valor) => mismoValor(valor, respuestaEj3(it));

export function erroresEj3(it) {
  const f = factura(it);
  const p = f.p;
  const buena = respuestaEj3(it);
  const fija = f.lineas[0].cents;
  const c = [];
  if (it.pregunta === 'total') {
    c.push({ id: 'olvida-el-iva', valor: euros(f.base) });
    c.push({ id: 'iva-como-euros', valor: euros(f.base + p * 100) });
    if (it.tipo === 'movil') c.push({ id: 'suma-el-descuento', valor: euros(f.base + 2 * it.desc * 100 + ((f.base + 2 * it.desc * 100) * p) / 100) });
    else c.push({ id: 'olvida-la-cuota-fija', valor: dec(f.variable * (100 + p), 4).normalizar() });
  } else if (it.pregunta === 'linea') {
    const [a, b] = it.tipo === 'luz' ? [it.kwh, it.pc] : it.tipo === 'agua' ? [it.m3, it.pc] : [it.gb, it.pgb * 100];
    c.push({ id: 'suma-en-vez-de-multiplicar', valor: euros(a * 100 + b) });
    c.push({ id: 'coma-mal-colocada', valor: euros(f.variable * 10) });
    c.push({ id: 'coma-mal-colocada', valor: dec(f.variable, 3).normalizar() });
    c.push({ id: 'incluye-la-cuota-fija', valor: euros(f.variable + fija) });
  } else {
    c.push({ id: 'iva-solo-del-consumo', valor: dec(f.variable * p, 4).normalizar() });
    c.push({ id: 'porcentaje-como-euros', valor: dec(p) });
    c.push({ id: 'iva-sobre-el-total', valor: dec(f.total * p, 4).normalizar() });
  }
  return sinRepetidos(c, buena);
}
export const errorEj3 = (it, valor) => erroresEj3(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-factura';

// --- Ejercicio 4: ¿qué oferta sale mejor? ----------------------------------------------------------

/** `unit`: precio efectivo por unidad (cént); `b`: precio de una unidad suelta (cént); `packs` y `fam`: tamaños. */
export const CONTEXTOS_EJ4 = {
  yogur: { unit: [20, 60], b: [30, 80], packs: [2, 4, 6, 8], fam: [12, 16] },
  agua: { unit: [25, 70], b: [35, 80], packs: [6, 8], fam: [12, 24] },
  atun: { unit: [60, 130], b: [80, 160], packs: [3, 4, 6], fam: [8, 12] },
  leche: { unit: [70, 120], b: [85, 140], packs: [3, 6], fam: [12] },
};
export const TIPOS_OFERTA = ['pack', 'familiar', 'segunda-a-mitad', 'cuatro-por-tres', 'dos-por-uno'];
export const N_OFERTAS = 3;

/** Una oferta: { tipo, n, T, b? }: n unidades por T céntimos; b es el precio suelto en las promociones. */
function ofertaAleatoria(rng, c) {
  for (;;) {
    const tipo = rng.elegir(['pack', 'pack', 'familiar', 'segunda-a-mitad', 'cuatro-por-tres', 'dos-por-uno']);
    let o;
    if (tipo === 'pack' || tipo === 'familiar') {
      const n = rng.elegir(tipo === 'pack' ? c.packs : c.fam);
      o = { tipo, n, T: rng.entero(n * c.unit[0], n * c.unit[1]) };
    } else {
      const b = rng.entero(c.b[0], c.b[1]);
      if (tipo === 'segunda-a-mitad') o = { tipo, n: 2, T: (3 * b) / 2, b };
      else if (tipo === 'cuatro-por-tres') o = { tipo, n: 4, T: 3 * b, b };
      else o = { tipo, n: 2, T: b, b };
    }
    if (!Number.isInteger(o.T) || (o.T * 10) % o.n !== 0) continue;
    if (o.T < o.n * c.unit[0] || o.T > o.n * c.unit[1]) continue;
    return o;
  }
}

/** Ítem: { ctx, ofertas: [3 ofertas] }, de tipo o tamaño distintos; el precio por unidad es T/n y nunca coincide entre dos; la más barata por unidad no es la de menor precio total. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ4));
    const ofertas = Array.from({ length: N_OFERTAS }, () => ofertaAleatoria(rng, CONTEXTOS_EJ4[ctx]));
    const it = { ctx, ofertas };
    const u = ofertas.map(o => o.T / o.n);
    if (new Set(u).size !== N_OFERTAS) continue;
    // Dos ofertas del mismo tipo y tamaño (dos «Pack de 3» a precios distintos) no las pone una misma tienda, y una se
    // descartaría mirando solo el total: las tres son distintas.
    if (new Set(ofertas.map(o => `${o.tipo}:${o.n}`)).size !== N_OFERTAS) continue;
    if (correctaEj4(it) === indiceMenorTotal(it)) continue;
    return it;
  }
});
export const clave4 = it => `${it.ctx}|${it.ofertas.map(o => `${o.tipo}:${o.n}:${o.T}`).join('/')}`;
/** Precio por unidad de una oferta, en euros, exacto (hasta tres cifras). */
export const precioUnidad = o => racional(o.T, 100 * o.n);
/** Índice de la oferta con menor precio por unidad (comparando por productos cruzados). */
export const correctaEj4 = it => it.ofertas.reduce((m, o, i) => (o.T * it.ofertas[m].n < it.ofertas[m].T * o.n ? i : m), 0);
export const indiceMenorTotal = it => it.ofertas.reduce((m, o, i) => (o.T < it.ofertas[m].T ? i : m), 0);
export const indiceMasUnidades = it => it.ofertas.reduce((m, o, i) => (o.n > it.ofertas[m].n ? i : m), 0);
export function errorEj4(it, i) {
  if (i === correctaEj4(it)) return null;
  if (i === indiceMenorTotal(it)) return 'compara-precios-totales';
  if (i === indiceMasUnidades(it)) return 'elige-el-pack-mas-grande';
  return 'compara-mal-por-unidad';
}
