// Práctica de 2.º «Caza el error» del tema Geometría plana (`2e-errores-geo`, ficha 72 del reparto P2E, destreza
// 2E-GEO-31): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-geo.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son errores típicos del tema,
// con los números del ítem. Nada de «nombra el error» ni «¿quién acierta?».
//
//   Ej. 1  Pitágoras: el lado que falta                (ej. 2 de `2e-pitagoras`; destreza 2E-GEO-08)
//   Ej. 2  Área o perímetro de un triángulo o cuadrilátero   (ej. 1 de `2e-areas`; 2E-GEO-11)
//   Ej. 3  Círculo, circunferencia, arco y sector      (ej. 3 de `2e-areas`; 2E-GEO-13)
//   Ej. 4  Semejanza: el lado que falta o la razón de las áreas   (ej. 2 y 5 de `2e-semejanza`; 2E-GEO-17 y 2E-GEO-19)
//
// Un ítem es DATOS: { n, orig, opciones: [{ valor, error }], correcta }. `orig` es el ítem de la práctica de origen tal cual
// (su figura y su explicación se piden con él); `valor` es una Fraccion exacta y todas las opciones de un ítem van en la
// misma unidad, así que se comparan por valor (un error nunca da el valor de la correcta).
//
// Cotas de realismo (las comprueba el test), además de las de las prácticas de origen: toda opción es positiva, de 1 a 2000
// (ej. 1) o hasta 5000 (ej. 2 y 3), con a lo sumo 2 decimales (3 en el ej. 3); la razón de las áreas, con denominador hasta
// 20 y numerador hasta 100.

import * as G from '../_comun/geometria2.js';
import { huella } from '../_comun/proporcion.js';
import * as PIT from '../2e-pitagoras/logica.js';
import * as AR from '../2e-areas/logica.js';
import * as SEM from '../2e-semejanza/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const Q = x => G.exacto(x);
const M = (...xs) => xs.map(Q).reduce((s, x) => s.multiplicar(x).simplificar());
const D = (a, b) => Q(a).dividir(Q(b)).simplificar();
const S = (...xs) => xs.map(Q).reduce((s, x) => s.sumar(x).simplificar());
const PI = '3,14';

// --- Errores con nombre ----------------------------------------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'rombo-como-cuadrado': { nombre: P('Trata el rombo como un cuadrado: lado · lado', 'Treats the rhombus as a square: side · side') },
  'hipotenusa-como-altura': { nombre: P('Usa la hipotenusa como si fuera la altura del triángulo', 'Uses the hypotenuse as if it were the height of the triangle') },
  'mitad-de-mas': { nombre: P('Divide entre 2 una figura que no lleva «: 2» (es un rectángulo, un cuadrado o un romboide)', 'Divides by 2 a shape that has no “: 2” (it is a rectangle, a square or a parallelogram)') },
  'un-lado-sin-duplicar': { nombre: P('Duplica la base pero no la altura', 'Doubles the base but not the height') },
  'solo-dos-lados': { nombre: P('Suma solo dos lados de la figura', 'Adds only two sides of the shape') },
  'triangulo-como-rectangulo': { nombre: P('Trata el triángulo como un rectángulo: 2 · (a + b)', 'Treats the triangle as a rectangle: 2 · (a + b)') },
  'suma-en-vez-de-producto': { nombre: P('Suma la base y la altura en vez de multiplicarlas', 'Adds the base and the height instead of multiplying them') },
  'radio-sin-cuadrado': { nombre: P('Olvida elevar el radio al cuadrado: π · r', 'Forgets to square the radius: π · r') },
  'arco-con-area': { nombre: P('Usa la fórmula del área del sector para hallar la longitud del arco', 'Uses the sector area formula to find the arc length') },
  'sector-con-longitud': { nombre: P('Usa la fórmula de la longitud del arco para hallar el área del sector', 'Uses the arc length formula to find the sector area') },
  'longitud-sin-el-dos': { nombre: P('Olvida el 2 de la circunferencia: π · r', 'Forgets the 2 in the circumference: π · r') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? PIT.nombreError(id) ?? AR.nombreError(id) ?? SEM.nombreError(id) ?? null;

// --- Lo que aporta cada práctica de origen ---------------------------------------------------------------------------------

const clave4 = o => (o.ej === 2 ? SEM.clave2(o) : SEM.clave5(o));
const enOrden = (...xs) => xs;
const mitad = r => D(r, 2);

function razonAreas(rng) {
  for (let i = 0; i < 300; i++) {
    const it = SEM.generar5Bruto(rng);
    if (it.tipo === 'razon-areas') return it;
  }
  throw new Error('No sale un ítem de razón de áreas');
}

/** Tarea 81: tampoco aquí salen los casos que la práctica de origen reserva para la hoja del tema («Before we start»). */
const sinReservaDe = (M, ej, f) => rng => {
  for (let i = 0; i < 200; i++) {
    const it = f(rng);
    if (!M.esReservado(ej, it)) return it;
  }
  return f(rng);
};

const MODULOS = {
  1: {
    clave: PIT.clave2,
    bruto: sinReservaDe(PIT, 2, rng => PIT.generar2Bruto(rng)),
    correcta: o => o.calc.resultado.valor,
    candidatos: o => PIT.cands2(o),
    dec: 2, max: 2000,
  },
  2: {
    clave: AR.clave1,
    bruto: sinReservaDe(AR, 1, rng => AR.generar1Bruto(rng)),
    correcta: o => AR.resultado1(o),
    candidatos(o) {
      const { forma, d } = o;
      const extra = [];
      if (o.pregunta === 'area') {
        if (forma === 'triangulo') extra.push(['hipotenusa-como-altura', D(M(d.a, d.c), 2)]);
        if (forma === 'trapecio') extra.push(['lado-por-altura', D(M(S(d.B, d.b), d.s), 2)]);
        if (forma === 'rombo') extra.push(['rombo-como-cuadrado', M(d.l, d.l)]);
        if (forma === 'rectangulo') extra.push(['suma-en-vez-de-producto', S(d.b, d.h)], ['mitad-de-mas', D(M(d.b, d.h), 2)]);
        if (forma === 'romboide') extra.push(['mitad-de-mas', D(M(d.b, d.h), 2)]);
        if (forma === 'cuadrado') extra.push(['mitad-de-mas', D(M(d.l, d.l), 2)]);
      } else {
        if (forma === 'rectangulo') extra.push(['un-lado-sin-duplicar', S(M(2, d.b), d.h)]);
        if (forma === 'cuadrado' || forma === 'rombo') extra.push(['solo-dos-lados', M(2, d.l)]);
        if (forma === 'triangulo') extra.push(['triangulo-como-rectangulo', M(2, S(d.a, d.b))]);
      }
      return [...AR.cands1(o), ...extra.map(([error, valor]) => ({ error, valor }))];
    },
    dec: 2, max: 5000,
  },
  3: {
    clave: AR.clave3,
    bruto(rng) {
      for (let i = 0; i < 200; i++) {
        const it = AR.generar3Bruto(rng);
        if (['area', 'longitud', 'arco', 'sector'].includes(it.tipo)) return it;
      }
      throw new Error('No sale un ítem del ej. 3');
    },
    correcta: o => AR.resultado3(o),
    candidatos(o) {
      const extra = [];
      if (o.tipo === 'area') extra.push(['radio-sin-cuadrado', M(PI, o.r)]);
      if (o.tipo === 'longitud') extra.push(['longitud-sin-el-dos', M(PI, o.r)]);
      if (o.tipo === 'arco') extra.push(['arco-con-area', AR.resultado3({ ...o, tipo: 'sector' })]);
      if (o.tipo === 'sector') extra.push(['sector-con-longitud', AR.resultado3({ ...o, tipo: 'arco' })]);
      return [...AR.cands3(o), ...extra.map(([error, valor]) => ({ error, valor }))];
    },
    dec: 3, max: 5000,
  },
  4: {
    clave: clave4,
    bruto: rng => (rng.azar() < 0.5 ? sinReservaDe(SEM, 2, r => SEM.generar2Bruto(r))(rng) : razonAreas(rng)),
    correcta: o => (o.ej === 2 ? SEM.resultado2(o) : SEM.resultado5(o)),
    candidatos: o => (o.ej === 2 ? SEM.cands2(o) : SEM.cands5(o)),
    dec: 2, max: 2000,
  },
};

// --- Reservados ---------------------------------------------------------------------------------------------------------------

export const claveDe = (n, orig) => `${n}|${MODULOS[n].clave(orig)}`;
export const huellaDe = (n, orig) => huella(claveDe(n, orig));
export const esReservado = (n, orig) => {
  const clave = MODULOS[n].clave(orig);
  return HUELLAS_EXAMEN.has(huellaDe(n, orig)) || CASOS_HOJA.some(c => c.ejercicio === n && c.clave === clave);
};

// --- Valores y su texto ---------------------------------------------------------------------------------------------------------

export const claveValor = v => { const s = Q(v).simplificar(); return `${s.num}/${s.den}`; };
const num = v => Number(Q(v).num) / Number(Q(v).den);
const decimalesOk = (v, dec) => (10 ** dec) % Number(Q(v).simplificar().den) === 0;
const esRazon = it => it.orig.ej === 5;

/** Unidad en que van todas las opciones del ítem ('' en la razón de áreas). */
export function unidadDe(it) {
  const o = it.orig;
  switch (it.n) {
    case 1: return o.unidad;
    case 2: return AR.unidadRespuesta1(o);
    case 3: return AR.unidadRespuesta3(o);
    default: return esRazon(it) ? '' : o.unidad;
  }
}

export function textoOpcion(it, opcion, idioma) {
  const v = opcion.valor;
  if (it.n === 4 && esRazon(it)) return SEM.txt(v, idioma);
  return PIT.medida(v, unidadDe(it), idioma);
}

// --- Armar el ítem --------------------------------------------------------------------------------------------------------------

function acepta(n, it, v, correcta) {
  const m = MODULOS[n];
  if (num(v) <= 0 || claveValor(v) === claveValor(correcta)) return false;
  if (n === 4 && it.ej === 5) { const s = Q(v).simplificar(); return Number(s.den) <= 20 && Number(s.num) <= 100; }
  return num(v) >= 1 && num(v) <= m.max && decimalesOk(v, m.dec);
}

function arma(rng, n, orig) {
  const m = MODULOS[n], correcta = m.correcta(orig);
  const malos = [];
  for (const c of rng.barajar(m.candidatos(orig))) {
    if (c.error == null || !acepta(n, orig, c.valor, correcta)) continue;
    if (malos.some(x => x.error === c.error || claveValor(x.valor) === claveValor(c.valor))) continue;
    malos.push({ valor: Q(c.valor).simplificar(), error: c.error });
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor: Q(correcta).simplificar(), error: null }, ...malos]);
  return { n, orig, opciones, correcta: opciones.findIndex(o => o.error === null) };
}

function generador(n) {
  return rng => {
    for (let i = 0; i < 2000; i++) {
      const orig = MODULOS[n].bruto(rng);
      if (esReservado(n, orig)) continue;
      const it = arma(rng, n, orig);
      if (it) return it;
    }
    throw new Error(`ej. ${n}: no sale un ítem con tres errores distintos`);
  };
}

export const generar1 = generador(1);
export const generar2 = generador(2);
export const generar3 = generador(3);
export const generar4 = generador(4);
export const clave1 = it => claveDe(1, it.orig);
export const clave2 = it => claveDe(2, it.orig);
export const clave3 = it => claveDe(3, it.orig);
export const claveDeItem4 = it => claveDe(4, it.orig);
export { claveDeItem4 as clave4 };
export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, claveDeItem4];
export const errorDe = (it, i) => it.opciones[i].error;
export const COTAS = Object.fromEntries(Object.entries(MODULOS).map(([n, m]) => [n, { dec: m.dec, max: m.max }]));
