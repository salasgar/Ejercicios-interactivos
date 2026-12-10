// «Clasifica el ángulo» (PU2, tarea 258), unidad 8 (U8-1C-04): la lógica de los tres ejercicios.
//   1. Por su medida   «125°», dentro de una frase o solo el número; cinco casillas fijas
//   2. En la figura    un ángulo sin valor (con su cuadradito, su media vuelta o su vuelta entera)
//   3. ¿Cuál es…?      cuatro ángulos A-D, exactamente uno de la clase pedida
// Los ítems son JSON plano (el contador los guarda con cada fallo).

import { claseAngulo, huellaCaso } from '../_comun/geometria.js';
import { HUELLAS_EXAMEN } from './reserva.js';

/** Las cinco casillas, siempre las mismas y en este orden. */
export const CLASES = Object.freeze(['agudo', 'recto', 'obtuso', 'llano', 'completo']);

/** Los ángulos de la hoja 1, ejercicios 1 y 2 b) (en claro: no hay nada que ocultar). */
export const CASOS_HOJA = Object.freeze([75, 160, 90, 25, 180, 100, 360, 40]);
const UNICOS = new Set([90, 180, 360]);   // la única medida de su clase: no se pueden apartar

const huellaAngulo = g => huellaCaso('angulo', { grados: g });
/** ¿Es un caso de la hoja o del examen? Recto, llano y completo valen siempre (no hay otra medida). */
export const esReservado = g => !UNICOS.has(g) && (CASOS_HOJA.includes(g) || HUELLAS_EXAMEN.has(huellaAngulo(g)));

/** El id del error: la clase de verdad «-por-» la que se ha dicho (llano-por-obtuso: era llano y ha dicho obtuso). */
export function errorDe(real, dicho) {
  if (['agudo', 'obtuso'].includes(real) && ['agudo', 'obtuso'].includes(dicho)) return 'agudo-por-obtuso';
  return `${real}-por-${dicho}`;
}

const rango = (a, b) => Array.from({ length: (b - a) / 5 + 1 }, (_, i) => a + 5 * i);
const ok = lista => lista.filter(g => !esReservado(g));
const MEDIDAS = Object.freeze({
  // [lejos de la frontera, cerca de la frontera]
  1: { agudo: [ok(rango(5, 75)), ok([80, 85])], obtuso: [ok(rango(105, 165)), ok([95, 170, 175])] },
  2: { agudo: [ok(rango(20, 70)), ok(rango(20, 70))], obtuso: [ok(rango(110, 160)), ok(rango(110, 160))] },
});
const FIJAS = { recto: 90, llano: 180, completo: 360 };

/** Una medida de la clase pedida; `valores`: ejercicio 1 (con cerca de la frontera) o 2 (sin valor). */
function medida(rng, clase, valores, cerca = false) {
  if (FIJAS[clase]) return FIJAS[clase];
  const [lejos, frontera] = MEDIDAS[valores][clase];
  return rng.elegir(cerca ? frontera : lejos);
}
function claseAlAzar(rng) {
  const a = rng.azar();
  return a < 0.30 ? 'agudo' : a < 0.60 ? 'obtuso' : a < 0.75 ? 'recto' : a < 0.90 ? 'llano' : 'completo';
}

// ─── Ejercicio 1: por su medida ───────────────────────────────────────────────

export function generarMedida(rng) {
  const clase = claseAlAzar(rng);
  const cerca = (clase === 'agudo' || clase === 'obtuso') && rng.azar() < 1 / 3;
  const g = medida(rng, clase, 1, cerca);
  const frase = rng.elegir([0, 1]);
  const forma = rng.azar() < 0.5 ? 'numero' : 'frase';
  return { n: 1, g, clase, forma, frase: forma === 'frase' ? frase : 0 };
}

// ─── Ejercicio 2: en la figura ────────────────────────────────────────────────

const BRAZOS = [[3, 3], [3, 3], [2, 3], [3, 2], [3, 1.5], [1.5, 3], [2, 2]];
/** Un giro (grados, antihorario) con el que ningún lado queda horizontal; 0 si `horizontal`. */
function girar(rng, g, horizontal) {
  if (horizontal) return 0;
  const libres = rango(15, 345).filter(s => s % 180 !== 0 && (g === 360 || (s + g) % 180 !== 0));
  return rng.elegir(libres);
}
const brazosAlAzar = rng => (rng.azar() < 0.5 ? [3, 3] : rng.elegir(BRAZOS));

export function generarFigura(rng) {
  const clase = claseAlAzar(rng);
  const g = medida(rng, clase, 2);
  const giro = girar(rng, g, rng.azar() < 1 / 3);
  return { n: 2, g, clase, giro, brazos: brazosAlAzar(rng) };
}

// ─── Ejercicio 3: ¿cuál es…? ──────────────────────────────────────────────────

const LETRAS = ['A', 'B', 'C', 'D'];

export function generarCual(rng) {
  const a = rng.azar();
  const pedido = a < 0.30 ? 'agudo' : a < 0.60 ? 'obtuso' : a < 0.80 ? 'recto' : 'llano';
  const conValor = rng.azar() < 1 / 3;
  const valores = conValor ? 1 : 2;
  const otras = CLASES.filter(c => c !== pedido && c !== 'completo');
  for (let intento = 0; intento < 200; intento++) {
    const clases = [pedido, ...Array.from({ length: 3 }, () => (rng.azar() < 0.1 ? 'completo' : rng.elegir(otras)))];
    const angulos = clases.map(c => {
      const g = medida(rng, c, valores, conValor && (c === 'agudo' || c === 'obtuso') && rng.azar() < 1 / 3);
      return { g, giro: girar(rng, g, rng.azar() < 1 / 3), brazos: brazosAlAzar(rng) };
    });
    const medidas = angulos.map(x => x.g);
    if (medidas.some((g, i) => medidas.indexOf(g) !== i)) continue;   // dos iguales: se ve igual
    const orden = rng.barajar([0, 1, 2, 3]);
    const lista = orden.map(i => angulos[i]);
    return { n: 3, pedido, conValor, angulos: lista, correcta: orden.indexOf(0) };
  }
  throw new Error('generarCual: no ha salido un ítem');
}

export const claseDe = g => claseAngulo(g);
export const letraDe = i => LETRAS[i];
