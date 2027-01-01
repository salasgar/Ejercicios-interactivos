// Práctica de 2.º «Caza el error» del tema Estadística (`2e-errores-est`, ficha 74 del reparto P2E, destreza 2E-EST-22):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-est.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son los errores típicos del tema,
// con los números del ítem. Nada de «nombra el error».
//
//   Ej. 1  Frecuencia absoluta, relativa o porcentaje de un dato   (ej. 1 de `2e-frecuencias`)
//   Ej. 2  Frecuencia acumulada («menos de», «o menos», «más de»)  (ej. 2 de `2e-frecuencias`)
//   Ej. 3  La media, de datos sueltos o de una tabla               (ej. 1 de `2e-centralizacion`)
//   Ej. 4  La mediana de unos datos                                (ej. 2 de `2e-centralizacion`, solo «mediana»)
//
// Un ítem es DATOS: el ítem original de la práctica de origen (`it.origen`) más las opciones { valor, error }.
// El texto de cada opción se da al pintar: `textoOpcion(it, o, idioma)`.

import * as FR from '../2e-frecuencias/logica.js';
import * as CE from '../2e-centralizacion/logica.js';
import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const NBSP = ' ';
export const nombreError = id => FR.nombreError(id) ?? CE.nombreError(id) ?? null;

// --- Reservados -----------------------------------------------------------------------------------------------------

const CLAVES = {
  1: it => `1|${FR.clave1(it)}`,
  2: it => `2|${FR.clave2(it)}`,
  3: it => `3|${CE.clave1(it)}`,
  4: it => `4|${CE.clave2(it)}`,
};
export const huellaDe = (ejercicio, item) => E.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

// --- Armar el ítem --------------------------------------------------------------------------------------------------

const barajaOpciones = (rng, it, s, cands) => {
  const malos = [];
  for (const c of rng.barajar(cands)) {
    if (c.error == null || malos.some(m => m.error === c.error)) continue;
    malos.push({ valor: c.valor, error: c.error });
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor: s.valor, error: null }, ...malos]);
  return { ...it, opciones, correcta: opciones.findIndex(o => o.error === null), como: s.como };
};

function conOpciones(modulo, bruto, ej, filtro = () => true) {
  return rng => {
    for (let i = 0; i < 500; i++) {
      const it = bruto(rng);
      if (!filtro(it)) continue;
      const res = barajaOpciones(rng, { ...it, ej: ej.origen }, modulo.solucion(it), modulo.candidatosDe(it));
      if (res && !esReservado(ej.n, it)) return { ...res, fuente: ej.fuente, n: ej.n };
    }
    throw new Error(`ej. ${ej.n}: no sale un ítem con tres errores distintos`);
  };
}

export const generar1 = conOpciones(FR, FR.generar1Bruto, { n: 1, fuente: 'frec', origen: 1 });
export const generar2 = conOpciones(FR, FR.generar2Bruto, { n: 2, fuente: 'frec', origen: 2 });
export const generar3 = conOpciones(CE, CE.generar1Bruto, { n: 3, fuente: 'cent', origen: 1 });
export const generar4 = conOpciones(CE, CE.generar2Bruto, { n: 4, fuente: 'cent', origen: 2 }, it => it.pide === 'mediana');

export const clave1 = CLAVES[1];
export const clave2 = CLAVES[2];
export const clave3 = CLAVES[3];
export const clave4 = CLAVES[4];
export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;

/** El ítem tal como lo entienden las funciones del módulo de origen (sin las opciones). */
export const originalDe = it => { const { opciones, correcta, como, fuente, n, ...resto } = it; return resto; };

export const textoOpcion = (it, o, idioma) => (it.como === 'porcentaje' ? `${E.num(o.valor, idioma)}${NBSP}%` : E.num(o.valor, idioma));
