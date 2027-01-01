// Práctica de 2.º «Coordenadas y funciones» (`2e-coordenadas`, ficha 34 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-coordenadas.test.js`.
//
//   Ej. 1  2E-FUN-01  puntos en los cuatro cuadrantes: tocar el punto dado (variante «tocar») o teclear las coordenadas de uno marcado («leer»).
//   Ej. 2  2E-FUN-02  ¿es una función?: una gráfica, sí o no («grafica»), o cuatro tablas, la única que lo es o la única que no («tablas»).
//   Ej. 3  2E-FUN-03  variables y unidades: la independiente o la dependiente («variable»), o la unidad de la dependiente («unidad»).
//   Ej. 4  2E-FUN-12  tabla de valores de y = mx + n: el hueco de la tabla.
//
// Las figuras salen de `_comun/graficas.js` (`plano`) con los datos del ítem.

import { huella } from '../_comun/proporcion.js';
import { leerNumero } from '../_comun/polinomios.js';
import { plano, leerPar, parATexto, recta, rectaATexto, esFuncion, esFuncionTabla } from '../_comun/graficas.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const MENOS = '−';
export const numeroTexto = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
const nz = (rng, lo, hi) => { for (;;) { const v = rng.entero(lo, hi); if (v !== 0) return v; } };
const barajar = (rng, lista) => rng.barajar(lista.slice());

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'coordenadas-al-reves': { nombre: P('Cambia el orden de las coordenadas', 'Swaps the coordinates') },
  'signo-de-x': { nombre: P('Cambia el signo de la x', 'Changes the sign of x') },
  'signo-de-y': { nombre: P('Cambia el signo de la y', 'Changes the sign of y') },
  'otro-punto': { nombre: P('Da un punto que no es el pedido', 'Gives a point that is not the one asked for') },
  'da-por-funcion-lo-que-no-lo-es': { nombre: P('Da por función una gráfica en la que una x tiene dos y', 'Takes a graph in which one x has two y values for a function') },
  'rechaza-una-funcion': { nombre: P('Dice que no es función una gráfica que sí lo es', 'Says a graph that is a function is not one') },
  'horizontal-no-es-funcion': { nombre: P('Cree que una recta horizontal no es función', 'Thinks a horizontal line is not a function') },
  'no-mira-las-x-repetidas': { nombre: P('No mira si alguna x se repite con distinta y', 'Does not check whether an x is repeated with a different y') },
  'y-repetida-no-es-problema': { nombre: P('Cree que repetir una y impide que sea función', 'Thinks a repeated y stops it from being a function') },
  'independiente-por-dependiente': { nombre: P('Cambia la variable independiente por la dependiente', 'Swaps the independent and the dependent variable') },
  'unidad-de-la-otra-variable': { nombre: P('Da la unidad de la otra variable', 'Gives the unit of the other variable') },
  'unidad-de-otra-magnitud': { nombre: P('Da una unidad que no mide esa variable', 'Gives a unit that does not measure that variable') },
  'x-sin-signo': { nombre: P('Sustituye x sin su signo', 'Substitutes x without its sign') },
  'n-con-signo-cambiado': { nombre: P('Cambia el signo del término independiente', 'Changes the sign of the constant term') },
  'suma-en-vez-de-producto': { nombre: P('Suma la m y la x en vez de multiplicarlas', 'Adds m and x instead of multiplying them') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES1 = ['coordenadas-al-reves', 'signo-de-x', 'signo-de-y', 'otro-punto'];
export const ERRORES2 = ['da-por-funcion-lo-que-no-lo-es', 'rechaza-una-funcion', 'horizontal-no-es-funcion', 'no-mira-las-x-repetidas', 'y-repetida-no-es-problema'];
export const ERRORES3 = ['independiente-por-dependiente', 'unidad-de-la-otra-variable', 'unidad-de-otra-magnitud'];
export const ERRORES4 = ['x-sin-signo', 'n-con-signo-cambiado', 'suma-en-vez-de-producto'];

// --- Cotas ----------------------------------------------------------------------------------

/** Plano de −6 a 6; puntos de coordenadas hasta 5 en valor absoluto; y = mx + n con |m| ≤ 4, |n| ≤ 8 y |y| ≤ 24. */
export const COTAS = { plano: 6, punto: 5, m: 4, n: 8, y: 24, xTabla: 8, yTabla: 9 };
const EJE = { min: -COTAS.plano, max: COTAS.plano, paso: 1 };

// --- Casos reservados -------------------------------------------------------------------

const tablaClave = t => t.map(p => p.join(':')).join(',');
export const clave1 = it => `1|${it.variante}|${it.punto.join(',')}`;
export const clave2 = it => (it.variante === 'grafica'
  ? `2|grafica|${it.forma}|${it.datos.join(',')}`
  : `2|tablas|${it.pregunta}|${it.opciones.map(tablaClave).join('/')}`);
export const clave3 = it => `3|${it.variante}|${it.relacion}|${it.que ?? ''}${it.invertido ? 'i' : ''}|${it.unidades?.join(',') ?? ''}`;
export const clave4 = it => `4|${it.m},${it.n}|${it.xs[0]}|${it.hueco}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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

// --- Ej. 1: puntos en los cuatro cuadrantes ---------------------------------------------------------------

/** it: { ej: 1, variante: 'tocar' | 'leer', punto: [x, y], letra }. Nunca x = y (el orden importa); el 15 % cae en un eje. */
function punto1(rng) {
  for (;;) {
    const enEje = rng.azar() < 0.15;
    const x = enEje && rng.azar() < 0.5 ? 0 : nz(rng, -COTAS.punto, COTAS.punto);
    const y = enEje && x !== 0 ? 0 : (enEje ? nz(rng, -COTAS.punto, COTAS.punto) : nz(rng, -COTAS.punto, COTAS.punto));
    if (x !== y) return [x, y];
  }
}
export const LETRAS1 = ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'];
export const generar1 = sinReservados(1, rng => ({
  ej: 1, variante: rng.azar() < 0.5 ? 'tocar' : 'leer', punto: punto1(rng), letra: rng.elegir(LETRAS1),
}));
export const cuadrante = ([x, y]) => (x === 0 || y === 0 ? null : x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3));

/** El punto que dio el alumno ([x, y] enteros o null): el id del error, o null si acierta. */
export function error1(it, dado) {
  const [x, y] = it.punto;
  if (!dado) return 'otro-punto';
  const [u, v] = dado;
  if (u === x && v === y) return null;
  if (u === y && v === x) return 'coordenadas-al-reves';
  if (u === -x && v === y) return 'signo-de-x';
  if (u === x && v === -y) return 'signo-de-y';
  return 'otro-punto';
}
/** Lo tecleado: { ok, punto: [x, y] enteros } o { ok: false, mensaje }. */
const MSG = {
  par: P('Escribe las coordenadas así: (3, −2).', 'Type the coordinates like this: (3, −2).'),
  numero: P('Escribe un número entero (por ejemplo −3).', 'Type a whole number (for example −3).'),
};
export function leerPunto(texto) {
  const p = leerPar(String(texto ?? ''));
  if (!p || p.some(v => v.den !== 1)) return { ok: false, mensaje: MSG.par };
  return { ok: true, punto: p.map(v => v.num) };
}
export const figura1 = (it, idioma = 'es') => plano({
  x: EJE, y: EJE, idioma,
  elementos: it.variante === 'leer' ? [{ tipo: 'punto', x: it.punto[0], y: it.punto[1], letra: it.letra }] : [],
  oculto: [parATexto(it.punto, 'es'), parATexto(it.punto, 'en')],
});
export const puntoTexto = (p, idioma = 'es') => parATexto(p, idioma);

// --- Ej. 2: ¿es una función? --------------------------------------------------------------------------------

export const FORMAS_FUNCION = ['recta', 'horizontal', 'parabola', 'curva'];
export const FORMAS_NO = ['vertical', 'circunferencia', 'lateral'];

/** El elemento del plano de una forma y sus datos numéricos (lo que entra en la clave). */
function forma2(rng, forma) {
  switch (forma) {
    case 'recta': {
      for (;;) {
        const m = nz(rng, -3, 3), n = rng.entero(-4, 4);
        if (Math.abs(m) > 1 || Math.abs(n) <= 4) return { datos: [m, n], elemento: { tipo: 'recta', m, n } };
      }
    }
    case 'horizontal': { const n = rng.entero(-5, 5); return { datos: [0, n], elemento: { tipo: 'recta', m: 0, n } }; }
    case 'parabola': {
      const a = rng.elegir([-1, 1]), h = rng.entero(-3, 3), k = rng.entero(-3, 3);
      const b = -2 * a * h, c = a * h * h + k;
      return { datos: [a, b, c], elemento: { tipo: 'parabola', a, b, c } };
    }
    case 'curva': {
      const xs = barajar(rng, Array.from({ length: 13 }, (_, i) => i - 6)).slice(0, 5).sort((p, q) => p - q);
      const ys = xs.map(() => rng.entero(-5, 5));
      return { datos: xs.flatMap((x, i) => [x, ys[i]]), elemento: { tipo: 'curva', puntos: xs.map((x, i) => [x, ys[i]]) } };
    }
    case 'vertical': { const x = nz(rng, -5, 5); return { datos: [x], elemento: { tipo: 'vertical', x } }; }
    case 'circunferencia': {
      const r = rng.elegir([2, 3]), tope = COTAS.plano - r;
      const cx = rng.entero(-tope, tope), cy = rng.entero(-tope, tope);
      return { datos: [cx, cy, r], elemento: { tipo: 'circunferencia', centro: [cx, cy], radio: r } };
    }
    case 'lateral': {
      const a = rng.elegir([-1, 1]), h = rng.entero(-2, 2), k = rng.entero(-1, 1);
      const puntos = [-2, -1, 0, 1, 2].map(t => [a * t * t + h + (a > 0 ? 0 : 0), t + k]);
      return { datos: [a, h, k], elemento: { tipo: 'curva', puntos } };
    }
    default: throw new Error(`forma desconocida ${forma}`);
  }
}
export const formaEsFuncion = forma => FORMAS_FUNCION.includes(forma);

function tablaFuncion(rng, { yRepetida }) {
  for (;;) {
    const n = rng.entero(4, 5);
    const xs = barajar(rng, Array.from({ length: 2 * COTAS.xTabla + 1 }, (_, i) => i - COTAS.xTabla)).slice(0, n).sort((a, b) => a - b);
    const ys = xs.map(() => rng.entero(-COTAS.yTabla, COTAS.yTabla));
    if (yRepetida) {
      const i = rng.entero(0, n - 2), j = rng.entero(i + 1, n - 1);
      ys[j] = ys[i];
    }
    const tiene = new Set(ys).size < ys.length;
    if (tiene !== yRepetida) continue;
    return xs.map((x, i) => [x, ys[i]]);
  }
}
function tablaNoFuncion(rng) {
  for (;;) {
    const n = rng.entero(4, 5);
    const xs = barajar(rng, Array.from({ length: 2 * COTAS.xTabla + 1 }, (_, i) => i - COTAS.xTabla)).slice(0, n - 1);
    const k = rng.entero(0, n - 2);
    xs.push(xs[k]);
    xs.sort((a, b) => a - b);
    const pares = xs.map(x => [x, rng.entero(-COTAS.yTabla, COTAS.yTabla)]);
    if (!esFuncionTablaPropia(pares) && !esFuncionTabla(pares)) return pares.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  }
}
/** Segundo camino: ¿alguna x aparece con dos y distintas? */
export function esFuncionTablaPropia(pares) {
  const visto = new Map();
  for (const [x, y] of pares) {
    if (visto.has(x) && visto.get(x) !== y) return false;
    visto.set(x, y);
  }
  return true;
}
export const tieneYRepetida = pares => new Set(pares.map(p => p[1])).size < pares.length;

/**
 * it (gráfica): { ej: 2, variante: 'grafica', forma, datos, elemento }.
 * it (tablas): { ej: 2, variante: 'tablas', pregunta: 'si' | 'no', opciones: [tabla × 4], correcta }; pregunta 'si' = «la única que es
 * función» (una función y tres que no), 'no' = «la única que NO es función» (tres funciones, alguna con y repetida, y una que no).
 */
function ejercicio2(rng) {
  if (rng.azar() < 0.5) {
    const forma = rng.azar() < 0.5 ? rng.elegir(FORMAS_FUNCION) : rng.elegir(FORMAS_NO);
    const { datos, elemento } = forma2(rng, forma);
    return { ej: 2, variante: 'grafica', forma, datos, elemento };
  }
  const pregunta = rng.elegir(['si', 'no']);
  for (let i = 0; i < 500; i++) {
    const unica = pregunta === 'si' ? tablaFuncion(rng, { yRepetida: rng.azar() < 0.4 }) : tablaNoFuncion(rng);
    const otras = Array.from({ length: 3 }, (_, k) => (pregunta === 'si' ? tablaNoFuncion(rng) : tablaFuncion(rng, { yRepetida: k === 0 || rng.azar() < 0.4 })));
    const todas = [unica, ...otras];
    if (new Set(todas.map(tablaClave)).size !== 4) continue;
    const correcta = rng.entero(0, 3);
    const opciones = todas.slice(1);
    opciones.splice(correcta, 0, unica);
    return { ej: 2, variante: 'tablas', pregunta, opciones, correcta };
  }
  throw new Error('No salen cuatro tablas distintas del ej. 2');
}
export const generar2 = sinReservados(2, ejercicio2);

/** ¿Es función? Por la pieza común (un camino) y, en las tablas, también por el segundo camino propio. */
export const esFuncionGrafica = it => esFuncion(it.elemento.tipo === 'curva' ? { tipo: 'curva', puntos: it.elemento.puntos } : it.elemento);
export const correcta2 = it => (it.variante === 'grafica' ? (formaEsFuncion(it.forma) ? 'si' : 'no') : it.correcta);

/** Lo que eligió el alumno: 'si' | 'no' (gráfica) o el índice de la tabla (tablas). null si acierta. */
export function error2(it, elegida) {
  if (it.variante === 'grafica') {
    const buena = correcta2(it);
    if (elegida === buena) return null;
    if (buena === 'no') return 'da-por-funcion-lo-que-no-lo-es';
    return it.forma === 'horizontal' ? 'horizontal-no-es-funcion' : 'rechaza-una-funcion';
  }
  if (elegida === it.correcta) return null;
  const tabla = it.opciones[elegida];
  if (it.pregunta === 'si') return 'no-mira-las-x-repetidas';
  return tieneYRepetida(tabla) ? 'y-repetida-no-es-problema' : 'no-mira-las-x-repetidas';
}
export const figura2 = (it, idioma = 'es') => plano({
  x: EJE, y: EJE, idioma, elementos: [it.elemento],
  alt: P(
    'Plano con los ejes x e y, de −6 a 6, y un dibujo trazado en él.',
    'A plane with the x and y axes, from −6 to 6, and a drawing traced on it.',
  ),
});
/** La x repetida de una tabla que no es función: [x, y1, y2]. */
export function xRepetida(tabla) {
  for (let i = 0; i < tabla.length; i++) for (let j = i + 1; j < tabla.length; j++) if (tabla[i][0] === tabla[j][0] && tabla[i][1] !== tabla[j][1]) return [tabla[i][0], tabla[i][1], tabla[j][1]];
  return null;
}
/** Una x de la gráfica que no es función con dos y (para la explicación): [x, y1, y2]. */
export function cortesVerticales(it) {
  const { forma, datos } = it;
  if (forma === 'vertical') return [datos[0], -2, 3];
  if (forma === 'circunferencia') { const [cx, cy, r] = datos; return [cx, cy + r, cy - r]; }
  if (forma === 'lateral') { const [a, h, k] = datos; const x = a * 4 + h; return [x, 2 + k, -2 + k]; }
  return null;
}

// --- Ej. 3: variables y unidades ------------------------------------------------------------------------------

const U = (id, dim) => ({ id, dim });
export const UNIDADES = [
  U('min', 'tiempo'), U('h', 'tiempo'), U('s', 'tiempo'), U('semanas', 'tiempo'), U('€', 'dinero'), U('kg', 'masa'), U('L', 'volumen'),
  U('km', 'longitud'), U('m', 'longitud'), U('cm', 'longitud'), U('°C', 'temperatura'), U('kWh', 'energía'),
];
const unidadDe = id => UNIDADES.find(u => u.id === id);
const V = (es, en, unidad) => ({ nombre: P(es, en), unidad });
/** Cada relación: la independiente, la dependiente y la frase que dice de cuál depende cuál (sin números). */
export const RELACIONES = [
  { id: 'llamada', indep: V('Duración de la llamada', 'Length of the call', 'min'), dep: V('Precio de la llamada', 'Price of the call', '€'),
    frase: P('El precio de una llamada depende de lo que dura.', 'The price of a phone call depends on how long it lasts.') },
  { id: 'fruta', indep: V('Peso de la fruta', 'Weight of the fruit', 'kg'), dep: V('Precio de la compra', 'Price of the shopping', '€'),
    frase: P('Lo que se paga por la fruta depende de los kilos que se compran.', 'What you pay for fruit depends on how many kilos you buy.') },
  { id: 'deposito', indep: V('Tiempo', 'Time', 'min'), dep: V('Agua en el depósito', 'Water in the tank', 'L'),
    frase: P('El agua que queda en un depósito que se vacía depende del tiempo que lleva abierto el grifo.', 'The water left in a tank that is emptying depends on how long the tap has been open.') },
  { id: 'taxi', indep: V('Distancia recorrida', 'Distance travelled', 'km'), dep: V('Precio del viaje', 'Price of the journey', '€'),
    frase: P('El precio de un viaje en taxi depende de los kilómetros que se recorren.', 'The price of a taxi journey depends on the kilometres travelled.') },
  { id: 'planta', indep: V('Tiempo', 'Time', 'semanas'), dep: V('Altura de la planta', 'Height of the plant', 'cm'),
    frase: P('La altura de una planta depende de las semanas que pasan desde que se siembra.', 'The height of a plant depends on the weeks that pass after sowing.') },
  { id: 'temperatura', indep: V('Hora del día', 'Time of day', 'h'), dep: V('Temperatura', 'Temperature', '°C'),
    frase: P('La temperatura de un pueblo depende de la hora del día.', 'The temperature in a village depends on the time of day.') },
  { id: 'pelota', indep: V('Tiempo', 'Time', 's'), dep: V('Altura de la pelota', 'Height of the ball', 'm'),
    frase: P('La altura de una pelota lanzada hacia arriba depende del tiempo que pasa desde el lanzamiento.', 'The height of a ball thrown upwards depends on the time since it was thrown.') },
  { id: 'luz', indep: V('Consumo de electricidad', 'Electricity used', 'kWh'), dep: V('Importe de la factura', 'Amount of the bill', '€'),
    frase: P('El importe de la factura de la luz depende de los kWh que se consumen.', 'The amount of the electricity bill depends on the kWh used.') },
  { id: 'gasolina', indep: V('Gasolina echada', 'Petrol put in', 'L'), dep: V('Precio pagado', 'Price paid', '€'),
    frase: P('Lo que se paga en la gasolinera depende de los litros que se echan.', 'What you pay at the petrol station depends on the litres you put in.') },
  { id: 'coche', indep: V('Tiempo de viaje', 'Travel time', 'h'), dep: V('Distancia recorrida', 'Distance travelled', 'km'),
    frase: P('Un coche que va siempre a la misma velocidad recorre una distancia que depende del tiempo que lleva viajando.', 'A car that always goes at the same speed covers a distance that depends on how long it has been travelling.') },
];
export const relacion = id => RELACIONES.find(r => r.id === id);
export const etiqueta = (v, idioma) => `${v.nombre[idioma]} (${unidadTexto(v.unidad, idioma)})`;

/** Tres unidades equivocadas para «¿en qué unidad se mide la variable dependiente?»: la de la independiente y dos de magnitudes que no son ninguna de las dos. */
function unidadesMal(rel, rng) {
  const dimD = unidadDe(rel.dep.unidad).dim, dimI = unidadDe(rel.indep.unidad).dim;
  const otras = [];
  const vistas = new Set([dimD, dimI]);
  for (const u of barajar(rng, UNIDADES)) {
    if (vistas.has(u.dim)) continue;
    vistas.add(u.dim);
    otras.push(u.id);
  }
  return [rel.indep.unidad, otras[0], otras[1]];
}

/**
 * it (variable): { ej: 3, variante: 'variable', relacion, que: 'independiente' | 'dependiente' } (dos opciones: las dos variables).
 * it (unidad): { ej: 3, variante: 'unidad', relacion, unidades: [4 unidades], correcta (índice) } (la de la dependiente).
 */
function ejercicio3(rng) {
  const rel = rng.elegir(RELACIONES);
  if (rng.azar() < 0.5) return { ej: 3, variante: 'variable', relacion: rel.id, que: rng.elegir(['independiente', 'dependiente']), invertido: rng.azar() < 0.5 };
  const mal = unidadesMal(rel, rng);
  const correcta = rng.entero(0, 3);
  const unidades = mal.slice();
  unidades.splice(correcta, 0, rel.dep.unidad);
  return { ej: 3, variante: 'unidad', relacion: rel.id, unidades, correcta };
}
export const generar3 = sinReservados(3, ejercicio3);
/** Las dos variables, en el orden [independiente, dependiente] (las opciones de «variable»; el orden lo baraja la clave del ítem). */
export const opciones3 = it => {
  const r = relacion(it.relacion);
  const dos = [{ valor: 'independiente', variable: r.indep }, { valor: 'dependiente', variable: r.dep }];
  return it.invertido ? dos.reverse() : dos;
};
export const unidadTexto = (id, idioma) => (id === 'semanas' && idioma === 'en' ? 'weeks' : id);
export const correcta3 = it => (it.variante === 'variable' ? it.que : it.correcta);
export function error3(it, elegida) {
  if (elegida === correcta3(it)) return null;
  if (it.variante === 'variable') return 'independiente-por-dependiente';
  const r = relacion(it.relacion);
  return it.unidades[elegida] === r.indep.unidad ? 'unidad-de-la-otra-variable' : 'unidad-de-otra-magnitud';
}

// --- Ej. 4: tabla de valores -------------------------------------------------------------------------------------

/** it: { ej: 4, m, n, xs: [4 valores seguidos], hueco, solucion } con y = m·x + n. */
function ejercicio4(rng) {
  for (let i = 0; i < 3000; i++) {
    const m = nz(rng, -COTAS.m, COTAS.m), n = rng.entero(-COTAS.n, COTAS.n);
    const s = rng.entero(-4, 0);
    const xs = [s, s + 1, s + 2, s + 3];
    const hueco = rng.entero(0, 3);
    const ys = xs.map(x => m * x + n);
    if (ys.some(y => Math.abs(y) > COTAS.y)) continue;
    const it = { ej: 4, m, n, xs, hueco, solucion: ys[hueco] };
    if (errores4(it).length >= 2) return it;
  }
  throw new Error('No sale una tabla del ej. 4');
}
export const generar4 = sinReservados(4, ejercicio4);
export const valoresTabla4 = it => it.xs.map(x => it.m * x + it.n);
export const formula4 = (it, idioma = 'es') => rectaATexto(recta(it.m, it.n), idioma);
/** Los errores con nombre y el valor que da cada uno (solo los que difieren de la solución y entre sí). */
export function errores4(it) {
  const x = it.xs[it.hueco];
  const candidatos = {
    'x-sin-signo': it.m * Math.abs(x) + it.n,
    'n-con-signo-cambiado': it.m * x - it.n,
    'suma-en-vez-de-producto': it.m + x + it.n,
  };
  const salida = [];
  for (const id of ERRORES4) {
    const v = candidatos[id];
    if (v === it.solucion || salida.some(s => s.valor === v)) continue;
    salida.push({ id, valor: v });
  }
  return salida;
}
export function error4(it, valor) {
  if (valor === it.solucion) return null;
  return errores4(it).find(e => e.valor === valor)?.id ?? 'otro-error';
}
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^y\s*=\s*/i, '');
  const v = leerNumero(s);
  if (v === null || v.den !== 1) return { ok: false, mensaje: MSG.numero };
  return { ok: true, valor: v.num };
}
