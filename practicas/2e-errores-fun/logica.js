// Práctica de 2.º «Caza el error» del tema Funciones (`2e-errores-fun`, ficha 71 del reparto P2E, destreza 2E-FUN-25):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-fun.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son los errores típicos del tema,
// con los números del ítem. Una sola pregunta por ejercicio; nada de «nombra el error».
//
//   Ej. 1  Coordenadas de un punto del plano        (errores de `2e-coordenadas`; su figura y su explicación)
//   Ej. 2  Lee un valor en la gráfica                (ej. 1 de `2e-lee-la-grafica`, sin tocarlo, y sus errores)
//   Ej. 3  La pendiente por dos puntos o por la gráfica (ej. 2 de `2e-funcion-lineal`, sin tocarlo, y sus errores)
//   Ej. 4  El vértice de una parábola                (ej. 2 de `2e-parabolas`, sin tocarlo, y sus errores)
//
// Un ítem es DATOS: las opciones llevan `error` (id del error típico o null en la buena) y se pintan con los textos.
// Las figuras salen de `_comun/graficas.js` a través de las figuras de las prácticas del tema.

import * as G from '../_comun/graficas.js';
import { huella } from '../_comun/proporcion.js';
import { nombreError as nombreCoord } from '../2e-coordenadas/logica.js';
import { generar1 as generarLee, errores1 as erroresLee, clave1 as claveLee, nombreError as nombreLee, txt as txtLee } from '../2e-lee-la-grafica/logica.js';
import { generar2 as generarPend, errores2 as erroresPend, clave2 as clavePend, nombreError as nombrePend } from '../2e-funcion-lineal/logica.js';
import { generar2 as generarVert, errores2Vertice, clave2 as claveVert, nombreError as nombreParab, parabolaTxt } from '../2e-parabolas/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'signo-de-los-dos': { nombre: P('Cambia el signo de las dos coordenadas', 'Changes the sign of both coordinates') },
  'se-pasa-un-cuadro': { nombre: P('Se pasa (o se queda corto) un cuadro al leer', 'Reads one square too many or too few') },
  'solo-resta-x': { nombre: P('Resta las x pero no divide', 'Subtracts the x-values but does not divide') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? nombreCoord(id) ?? nombreLee(id) ?? nombrePend(id) ?? nombreParab(id) ?? null;

export const ERRORES1 = ['coordenadas-al-reves', 'signo-de-x', 'signo-de-y', 'signo-de-los-dos'];
export const ERRORES2 = ['lee-en-el-otro-eje', 'cuadros-sin-escala', 'quita-el-signo', 'se-pasa-un-cuadro'];
export const ERRORES3 = ['pendiente-invertida', 'signo-cambiado', 'solo-resta-y', 'solo-resta-x', 'da-la-ordenada'];
export const ERRORES4 = ['vertice-signo', 'vertice-sin-el-2', 'coordenadas-al-reves', 'y-del-origen', 'signo-de-x', 'signo-de-y'];

// --- Cotas -------------------------------------------------------------------------------------------

/** Puntos con coordenadas de 1 a 5 en valor absoluto (plano de −6 a 6); pendientes: |opción| ≤ 12 (y de −6 a 6 en el plano);
 *  vértice: |x| ≤ 12 y |y| ≤ 30 en todas las opciones. Las cotas del ej. 2 son las de los contextos de `graficas.js`. */
export const COTAS = { punto: 5, plano: 6, pendiente: 12, verticeX: 12, verticeY: 30 };

// --- Reservados ---------------------------------------------------------------------------------

const CLAVES = {};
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

// --- Montaje de las opciones ------------------------------------------------------------------------

/** Elige tres distractores con ids de error distintos y valores distintos entre sí y de la buena (barajando el pool). */
function armar(rng, { buena, candidatos, clave, extra = {} }) {
  const vistos = new Set([clave(buena)]);
  const malos = [];
  for (const c of rng.barajar(candidatos)) {
    const k = clave(c);
    if (vistos.has(k) || malos.some(m => m.error === c.error)) continue;
    vistos.add(k);
    malos.push(c);
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ ...buena, error: null }, ...malos]);
  return { ...extra, opciones, correcta: opciones.findIndex(o => o.error === null) };
}
const reintentar = (rng, f) => { for (;;) { const it = f(rng); if (it) return it; } };
const Q = x => G.exacto(x);
const nz = (rng, lo, hi) => { for (;;) { const v = rng.entero(lo, hi); if (v !== 0) return v; } };

// --- Ej. 1: coordenadas del punto --------------------------------------------------------------------

export const LETRAS1 = ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'];
export const clavePar = o => `${o.x},${o.y}`;
function generar1Bruto(rng) {
  const x = nz(rng, -COTAS.punto, COTAS.punto), y = nz(rng, -COTAS.punto, COTAS.punto);
  if (x === y) return null;
  const candidatos = [
    { x: y, y: x, error: 'coordenadas-al-reves' },
    { x: -x, y, error: 'signo-de-x' },
    { x, y: -y, error: 'signo-de-y' },
    { x: -x, y: -y, error: 'signo-de-los-dos' },
  ];
  return armar(rng, { buena: { x, y }, candidatos, clave: clavePar, extra: { ej: 1, variante: 'leer', punto: [x, y], letra: rng.elegir(LETRAS1) } });
}
CLAVES[1] = it => `1|${it.punto.join(',')}|${it.letra}`;
export const generar1 = sinReservados(1, rng => reintentar(rng, generar1Bruto));
export const clave1 = CLAVES[1];
export const textoPar = (o, idioma) => G.parATexto([o.x, o.y], idioma);

// --- Ej. 2: leer un valor en la gráfica --------------------------------------------------------------------

export const claveValor = o => Q(o.valor).clave();
/** El paso del eje en que se lee la respuesta (el mismo que usa `errores1` de `2e-lee-la-grafica`). */
export const pasoLectura = it => Q(it.modo === 'y-de-x' ? it.caso.ejes.y.paso : it.caso.ejes.x.paso);
function generar2Bruto(rng) {
  const base = generarLee(rng);
  const paso = pasoLectura(base);
  // Tarea 80: «lee en el otro eje» solo si da un valor que se lee en la cuadrícula del eje en que acaba leyendo (si no, salía
  // «13,92» o «0,75» entre números redondos, y se descartaba sin pensar).
  const otro = base.modo === 'y-de-x' ? base.caso.ejes.x : base.caso.ejes.y;
  const legible = v => Number.isInteger(Q(v).restar(Q(otro.min)).dividir(Q(otro.paso)).simplificar().valor());
  const candidatos = [
    ...erroresLee(base).filter(e => e.id !== 'lee-en-el-otro-eje' || legible(e.valor)).map(e => ({ valor: e.valor, error: e.id })),
    { valor: Q(base.resp).sumar(paso).simplificar(), error: 'se-pasa-un-cuadro' },
    { valor: Q(base.resp).restar(paso).simplificar(), error: 'se-pasa-un-cuadro' },
  ];
  return armar(rng, { buena: { valor: Q(base.resp).simplificar() }, candidatos, clave: claveValor, extra: base });
}
CLAVES[2] = it => `2|${claveLee(it)}`;
export const generar2 = sinReservados(2, rng => reintentar(rng, generar2Bruto));
export const clave2 = CLAVES[2];
export const textoValor = (o, idioma) => txtLee(o.valor, idioma);

// --- Ej. 3: la pendiente ------------------------------------------------------------------------------------------

/** Los dos puntos con los que se calcula la pendiente: los dados (modo «puntos») o los marcados (modo «grafica»). */
export const puntosDe = it => (it.modo === 'grafica' ? it.marcados : it.puntos);
function generar3Bruto(rng) {
  const base = generarPend(rng);
  if (base.modo === 'expresion') return null;
  const [[x1, y1], [x2, y2]] = puntosDe(base), dx = x2 - x1, dy = y2 - y1, m = Q(base.m);
  const candidatos = [
    ...erroresPend(base).map(e => ({ valor: e.valor, error: e.id })),
    { valor: Q(dx), error: 'solo-resta-x' },
    { valor: Q(dy), error: 'solo-resta-y' },
    { valor: Q(dx).dividir(Q(dy)), error: 'pendiente-invertida' },
    { valor: m.opuesta(), error: 'signo-cambiado' },
  ].filter(c => Math.abs(Q(c.valor).valor()) <= COTAS.pendiente);
  return armar(rng, { buena: { valor: m.simplificar() }, candidatos, clave: claveValor, extra: base });
}
CLAVES[3] = it => `3|${clavePend(it)}`;
export const generar3 = sinReservados(3, rng => reintentar(rng, generar3Bruto));
export const clave3 = CLAVES[3];

// --- Ej. 4: el vértice --------------------------------------------------------------------------------------------------

function generar4Bruto(rng) {
  const base = generarVert(rng);
  if (!base.modo.startsWith('vertice')) return null;
  const candidatos = errores2Vertice(base)
    .filter(e => Math.abs(e.valor[0]) <= COTAS.verticeX && Math.abs(e.valor[1]) <= COTAS.verticeY)
    .map(e => ({ x: e.valor[0], y: e.valor[1], error: e.id }));
  return armar(rng, { buena: { x: base.h, y: base.k }, candidatos, clave: clavePar, extra: base });
}
CLAVES[4] = it => `4|${claveVert(it)}`;
export const generar4 = sinReservados(4, rng => reintentar(rng, generar4Bruto));
export const clave4 = CLAVES[4];
export const textoVertice = (o, idioma) => G.parATexto([o.x, o.y], idioma);
export { parabolaTxt };

// --- Comunes ------------------------------------------------------------------------------------------------------------------

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;
