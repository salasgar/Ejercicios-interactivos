// Práctica de 2.º «Redondeo y error» (`2e-aproximacion`, ficha 54 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-aproximacion.test.js`. Los generadores devuelven DATOS (números
// enteros o {m, k}: el decimal m·10^-k); los Decimal de `_comun/decimales.js` se construyen al comparar.
//
// Cotas de realismo:
//   ej. 1  parte entera de 1 a 99; de 1 a 4 cifras decimales; se deja de 0 a 3 cifras decimales.
//   ej. 2  longitud: 100-250 cm · paquete: 200-1000 g · asistentes a un concierto: 250-1000 personas;
//          el dato medido se aleja como mucho un 6 % del exacto (y al menos 1 unidad).
//   ej. 3  dinero: 20-200 € entre 3-9 amigos · autobuses: 100-600 personas en autobuses de 35-60 plazas
//          · tabla: 2-5 m en 3-9 partes (una tabla de madera no pasa de 5 m) · cuerda: 5-20 m en 3-9 trozos · bolsas: 10-50 kg en 3-9 bolsas.
//   ej. 4  compra: dos precios de 2 a 60 € · gasolina: 1,10-1,99 €/l por 20-60 l · viaje: velocidad media de
//          20 a 130 km/h (distancia de 60 a 600 km, tiempo de 1,5 a 9,9 h).

import { decimal, redondear } from '../_comun/decimales.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Utilidades --------------------------------------------------------------------------

export const dec = (m, k = 0) => decimal(m, k);
const pot = n => 10 ** n;
const mismoValor = (a, b) => a.equals(b);

/** Quita los candidatos nulos y los de valor repetido (o igual al de la buena). Candidatos: { id, valor: Decimal }. */
function sinRepetidos(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (c === null || mismoValor(c.valor, buena) || salida.some(s => mismoValor(s.valor, c.valor))) continue;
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

// --- Ejercicio 1: redondea y trunca -------------------------------------------------------

export const MODOS_EJ1 = ['redondear', 'truncar'];

/** Ítem: { m, k, cifras, modo }: el decimal m·10^-k, las cifras decimales que se dejan y si se redondea o se trunca. */
export const generarEj1 = sinReservados(1, rng => {
  for (;;) {
    const cifras = rng.entero(0, 3);
    const k = cifras + rng.entero(1, Math.min(2, 4 - cifras));
    const ent = rng.entero(1, 99);
    let frac = rng.entero(0, pot(k) - 1);
    if (frac % 10 === 0) frac += rng.entero(1, 9);
    if (Math.floor(frac / pot(k - cifras - 1)) % 10 === 0) continue;
    const it = { m: ent * pot(k) + frac, k, cifras, modo: rng.elegir(MODOS_EJ1) };
    if (erroresEj1(it).length >= 1) return it;
  }
});
export const clave1 = it => `${it.m}|${it.k}|${it.cifras}|${it.modo}`;

const cortaA = (it, c) => Math.floor(it.m / pot(it.k - c));
const redondeaA = (it, c) => { const p = pot(it.k - c); return Math.floor(it.m / p) + (2 * (it.m % p) >= p ? 1 : 0); };

export const respuestaEj1 = it => dec(it.modo === 'truncar' ? cortaA(it, it.cifras) : redondeaA(it, it.cifras), it.cifras);
export const esAciertoEj1 = (it, valor) => mismoValor(valor, respuestaEj1(it));

/** Errores con nombre: { id, valor: Decimal } con el número que escribiría el alumno. */
export function erroresEj1(it) {
  const f = it.modo === 'truncar' ? cortaA : redondeaA;
  const c = [it.modo === 'truncar'
    ? { id: 'redondea-en-vez-de-truncar', valor: dec(redondeaA(it, it.cifras), it.cifras) }
    : { id: 'trunca-en-vez-de-redondear', valor: dec(cortaA(it, it.cifras), it.cifras) }];
  if (it.cifras + 1 <= it.k) c.push({ id: 'orden-equivocado', valor: dec(f(it, it.cifras + 1), it.cifras + 1) });
  if (it.cifras >= 1) c.push({ id: 'orden-equivocado', valor: dec(f(it, it.cifras - 1), it.cifras - 1) });
  return sinRepetidos(c, respuestaEj1(it));
}
export const errorEj1 = (it, valor) => erroresEj1(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-aproximacion';

// --- Ejercicio 2: error absoluto y relativo -----------------------------------------------

export const CONTEXTOS_EJ2 = {
  mesa: { exactos: [100, 125, 160, 200, 250], unidad: 'cm' },
  paquete: { exactos: [200, 250, 400, 500, 800, 1000], unidad: 'g' },
  concierto: { exactos: [250, 400, 500, 800, 1000], unidad: 'personas' },
};
export const TIPOS_EJ2 = ['absoluto', 'relativo'];
export const MAX_DESVIO_EJ2 = 0.06;

/** Ítem: { ctx, exacto, aprox, tipo }. El error relativo sale con una cifra decimal como mucho (en %). */
export const generarEj2 = sinReservados(2, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ2));
    const exacto = rng.elegir(CONTEXTOS_EJ2[ctx].exactos);
    const e = rng.entero(1, Math.floor(exacto * MAX_DESVIO_EJ2));
    if ((1000 * e) % exacto !== 0) continue;
    return { ctx, exacto, aprox: exacto + (rng.azar() < 0.5 ? e : -e), tipo: rng.elegir(TIPOS_EJ2) };
  }
});
export const clave2 = it => `${it.ctx}|${it.exacto}|${it.aprox}|${it.tipo}`;

export const errorAbsoluto = it => Math.abs(it.exacto - it.aprox);
/** El error relativo en % con una cifra decimal: Decimal. */
export const errorRelativo = it => dec((1000 * errorAbsoluto(it)) / it.exacto, 1);
export const respuestaEj2 = it => (it.tipo === 'absoluto' ? dec(errorAbsoluto(it)) : errorRelativo(it));
export const esAciertoEj2 = (it, valor) => mismoValor(valor, respuestaEj2(it));

export function erroresEj2(it) {
  const e = errorAbsoluto(it);
  const c = [];
  if (it.tipo === 'absoluto') {
    c.push({ id: 'da-el-relativo', valor: errorRelativo(it) });
    if (it.aprox < it.exacto) c.push({ id: 'error-con-signo', valor: dec(-e) });
    c.push({ id: 'da-el-dato-medido', valor: dec(it.aprox) });
  } else {
    c.push({ id: 'da-el-error-absoluto', valor: dec(e) });
    c.push({ id: 'no-pasa-a-porcentaje', valor: dec((1000 * e) / it.exacto, 3) });
    c.push({ id: 'divide-entre-el-dato-medido', valor: dec(Math.floor((2000 * e + it.aprox) / (2 * it.aprox)), 1) });
  }
  return sinRepetidos(c, respuestaEj2(it));
}
export const errorEj2 = (it, valor) => erroresEj2(it).find(e => mismoValor(e.valor, valor))?.id ?? 'otro-error-aproximacion';

// --- Ejercicio 3: ¿con qué precisión? ------------------------------------------------------

/** `orden`: cifras decimales con las que se da el resultado (0 unidades, 1 décimas, 2 centésimas, 3 milésimas). */
export const CONTEXTOS_EJ3 = {
  dinero: { orden: 2, total: [20, 200], partes: [3, 9] },
  autobuses: { orden: 0, total: [100, 600], partes: [35, 60] },
  tabla: { orden: 3, total: [2, 5], partes: [3, 9] },
  cuerda: { orden: 2, total: [5, 20], partes: [3, 9] },
  bolsas: { orden: 1, total: [10, 50], partes: [3, 9] },
};
export const ORDENES_EJ3 = [0, 1, 2, 3];

/** Ítem: { ctx, total, partes, opciones } con opciones = los órdenes barajados; el cociente se muestra cortado a 4 cifras. */
export const generarEj3 = sinReservados(3, rng => {
  for (;;) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS_EJ3));
    const c = CONTEXTOS_EJ3[ctx];
    const total = rng.entero(c.total[0], c.total[1]);
    const partes = rng.entero(c.partes[0], c.partes[1]);
    if ((total * 10000) % partes === 0) continue;
    return { ctx, total, partes, opciones: rng.barajar(ORDENES_EJ3) };
  }
});
export const clave3 = it => `${it.ctx}|${it.total}|${it.partes}|${it.opciones.join('')}`;
/** El cociente que saca la calculadora, cortado a 4 cifras decimales: Decimal. */
export const cocienteEj3 = it => dec(Math.floor((it.total * 10000) / it.partes), 4);
export const correctaEj3 = it => it.opciones.indexOf(CONTEXTOS_EJ3[it.ctx].orden);
/** El error con nombre de elegir la opción i (null si es la buena). */
export function errorEj3(it, i) {
  const o = it.opciones[i];
  const buena = CONTEXTOS_EJ3[it.ctx].orden;
  return o === buena ? null : o < buena ? 'redondea-de-mas' : 'deja-cifras-de-mas';
}
/** El resultado ya redondeado al orden bueno (lo usa la explicación). */
export const resultadoEj3 = it => redondear(cocienteEj3(it), CONTEXTOS_EJ3[it.ctx].orden);

// --- Ejercicio 4: estima --------------------------------------------------------------------

export const OPERACIONES_EJ4 = ['compra', 'gasolina', 'viaje'];
const redondeaEntero = (m, k) => Math.floor((2 * m + pot(k)) / (2 * pot(k)));

/** Ítem: { op, a: {m,k}, b: {m,k}, opciones: [valores enteros o {m,k}] }; los datos se redondean a las unidades. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const op = rng.elegir(OPERACIONES_EJ4);
    const mk = (lo, hi, k) => ({ m: rng.entero(lo * pot(k), hi * pot(k)), k });
    let a, b;
    if (op === 'compra') { a = mk(2, 60, 2); b = mk(2, 60, 2); } // un precio lleva siempre dos decimales (39,70 €)
    else if (op === 'gasolina') { a = { m: rng.entero(110, 199), k: 2 }; b = mk(20, 60, 1); }
    else { a = mk(60, 600, 1); b = mk(1.5, 9.9, 1); }
    if (a.m % pot(a.k) === 0 || b.m % pot(b.k) === 0) continue;
    const ra = redondeaEntero(a.m, a.k);
    const rb = redondeaEntero(b.m, b.k);
    if (ra < 2 || rb < 2) continue;
    if (op === 'viaje' && ra % rb !== 0) continue;
    const est = estimacion({ op, a, b });
    const exacto = valorExacto({ op, a, b });
    if (Math.abs(est - exacto) / exacto > 0.15) continue;
    if (op === 'viaje' && (exacto < 20 || exacto > 130)) continue;
    const otro = rng.azar() < 0.5 ? est * 2 : est / 2;
    const opciones = rng.barajar([est, est * 10, est / 10, otro]);
    return { op, a, b, opciones };
  }
});
export const clave4 = it => `${it.op}|${it.a.m}/${it.a.k}|${it.b.m}/${it.b.k}|${it.opciones.join(',')}`;
const valorDe = x => x.m / pot(x.k);
/** El resultado exacto, solo para comprobar que la estimación es buena (nunca se enseña como opción). */
export const valorExacto = it => (it.op === 'compra' ? valorDe(it.a) + valorDe(it.b) : it.op === 'gasolina' ? valorDe(it.a) * valorDe(it.b) : valorDe(it.a) / valorDe(it.b));
/** Estimación redondeando cada dato a las unidades. */
export function estimacion(it) {
  const ra = redondeaEntero(it.a.m, it.a.k);
  const rb = redondeaEntero(it.b.m, it.b.k);
  return it.op === 'compra' ? ra + rb : it.op === 'gasolina' ? ra * rb : ra / rb;
}
export const correctaEj4 = it => it.opciones.indexOf(estimacion(it));
export function errorEj4(it, i) {
  const est = estimacion(it);
  const o = it.opciones[i];
  if (o === est) return null;
  return o === est * 10 || o === est / 10 ? 'coma-mal-colocada' : 'estimacion-lejana';
}
