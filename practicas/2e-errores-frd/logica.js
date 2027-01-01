// Práctica de 2.º «Caza el error» del tema Fracciones y decimales (`2e-errores-frd`, ficha 67 del reparto P2E, destreza
// 2E-FRD-32): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-frd.test.js`.
// Formato aprobado por Juan Luis (10-12 y 16-12-2026): tipo test; los tres distractores son errores típicos del tema,
// con los números del ítem. Nada de «nombra el error» ni de «¿quién acierta?».
//
//   Ej. 1  Sumar, restar, multiplicar o dividir fracciones   (ej. 1 y 2 de `2e-fracciones-signo`)
//   Ej. 2  Dividir entre un decimal                          (ej. 1 de `2e-decimales`)
//   Ej. 3  Redondear o truncar un decimal                    (ej. 1 de `2e-aproximacion`)
//   Ej. 4  Fracción generatriz de un decimal periódico       (ej. 3 de `2e-decimales-periodicos`)
//
// Un ítem es DATOS: el ítem original de la práctica de origen más las opciones { valor, error }. El valor es una Fraccion
// (ej. 1 y 4) o un Decimal (ej. 2 y 3), siempre con `.clave()` para compararlos por valor. Texto: `textoOpcion`.
//
// Cotas de realismo (las comprueba el test), además de las de las prácticas de origen:
//   ej. 1  toda opción, de 2 a 999 de denominador y hasta 999 de numerador, y nunca un entero (la buena tampoco lo es).
//   ej. 2  toda opción entre 0,02 y 3000 (dividendo de hasta 300 y divisor de 0,2 a 9,99).
//   ej. 3  el decimal tiene entre 1 y 3 cifras decimales a dejar (nunca 0) y parte entera de 1 a 99; toda opción tiene de
//          1 a 4 cifras decimales.
//   ej. 4  parte entera de 0 a 9; el denominador de la generatriz sin simplificar no pasa de 999 (10 a 999 con anteperiodo
//          de una cifra como mucho); toda opción, con denominador de 2 a 1000 y numerador de 1 a 9999.

import { huella } from '../_comun/proporcion.js';
import { fraccion, ERRORES_TIPICOS as ET_FR } from '../_comun/fracciones.js';
import { aTexto as aTextoDec, ERRORES_TIPICOS as ET_DEC } from '../_comun/decimales.js';
import * as SG from '../2e-fracciones-signo/logica.js';
import * as DE from '../2e-decimales/logica.js';
import * as AP from '../2e-aproximacion/logica.js';
import * as PE from '../2e-decimales-periodicos/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// --- Nombres de los errores --------------------------------------------------------------------------------------------

const P = (es, en) => ({ es, en });
const PROPIOS = {
  'trunca-en-vez-de-redondear': P('Ha cortado las cifras en vez de redondear', 'Cut the digits off instead of rounding'),
  'redondea-en-vez-de-truncar': P('Ha redondeado en vez de cortar las cifras', 'Rounded instead of cutting the digits off'),
  'deja-una-cifra-de-mas': P('Ha dejado una cifra decimal de más', 'Kept one decimal place too many'),
  'deja-una-cifra-de-menos': P('Ha dejado una cifra decimal de menos', 'Kept one decimal place too few'),
  'no-resta-el-anteperiodo': P('No ha restado en el numerador: ha puesto todas las cifras', 'Did not subtract in the numerator: wrote all the digits'),
  'denominador-sin-ceros': P('Ha puesto solo nueves en el denominador, sin los ceros del anteperiodo', 'Used only nines in the denominator, without the zeros for the non-repeating digits'),
  'periodo-como-decimal-exacto': P('Ha tratado el decimal periódico como si fuera exacto', 'Treated the recurring decimal as if it ended'),
  'olvida-la-parte-entera': P('Ha olvidado la parte entera', 'Forgot the whole part'),
  'numerador-sin-restar-nada': P('Ha puesto en el numerador las cifras decimales sin restar', 'Put the decimal digits in the numerator without subtracting'),
};
export const nombreError = id => ET_FR[id]?.nombre ?? ET_DEC[id]?.nombre ?? DE.ERRORES_PROPIOS[id]?.nombre ?? PROPIOS[id] ?? null;

// --- Reservados -----------------------------------------------------------------------------------------------------------

const CLAVES = {
  1: it => `${it.sub}|${it.sub === 1 ? SG.clave1(it) : SG.clave2(it)}`,
  2: it => DE.clave1(it),
  3: it => AP.clave1(it),
  4: it => PE.clave3(it),
};
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

// --- Lo que aporta cada práctica de origen -------------------------------------------------------------------

const simple = f => f.simplificar();
const sinEnteros = c => c.filter(x => simple(x.valor).den !== 1).map(x => ({ id: x.id, valor: simple(x.valor) }));
const acotadosFr = c => c.filter(x => x.valor.den <= 999 && Math.abs(x.valor.num) <= 999);

const MODULOS = {
  1: {
    forma: 'frac',
    bruto: rng => (rng.azar() < 0.5 ? { sub: 1, ...SG.generarEj1(rng) } : { sub: 2, ...SG.generarEj2(rng) }),
    correcta: it => (it.sub === 1 ? SG.respuestaEj1(it) : SG.respuestaEj2(it)),
    candidatos: it => acotadosFr(sinEnteros(it.sub === 1 ? SG.erroresEj1(it) : SG.erroresEj2(it))),
  },
  2: {
    forma: 'dec',
    bruto: rng => DE.generarEj1(rng),
    correcta: it => DE.respuestaEj1(it),
    candidatos: it => DE.erroresEj1(it).map(e => ({ id: e.id, valor: e.valor.normalizar() })),
  },
  3: {
    forma: 'decc',
    bruto: rng => AP.generarEj1(rng),
    correcta: it => AP.respuestaEj1(it),
    candidatos: it => AP.erroresEj1(it).map(e => ({
      id: e.id === 'orden-equivocado' ? (e.valor.k > it.cifras ? 'deja-una-cifra-de-mas' : 'deja-una-cifra-de-menos') : e.id,
      valor: e.valor,
    })),
  },
  4: {
    forma: 'gen',
    bruto: rng => PE.generarEj3(rng),
    correcta: it => { const r = PE.respuestaEj3(it); return fraccion(r.num, r.den); },
    candidatos: it => PE.erroresEj3(it).map(e => ({ id: e.id, valor: simple(fraccion(e.num, e.den)) })).filter(e => e.valor.den !== 1),
  },
};

/** Cotas propias de cada ejercicio para el ítem en bruto (las demás son las de la práctica de origen). */
const FILTROS = {
  1: () => true,
  2: () => true,
  3: it => it.cifras >= 1 && it.k >= it.cifras + 1,
  4: it => PE.generatrizSinSimplificar(it).den <= 999,
};

// --- Armar el ítem ----------------------------------------------------------------------------------------------------------

function barajaOpciones(rng, it, valor, cands) {
  const malos = [];
  for (const c of rng.barajar(cands)) {
    if (c.error == null || malos.some(m => m.error === c.error) || c.valor.clave() === valor.clave()) continue;
    if (malos.some(m => m.valor.clave() === c.valor.clave())) continue;
    malos.push({ valor: c.valor, error: c.error });
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ valor, error: null }, ...malos]);
  return { ...it, opciones, correcta: opciones.findIndex(o => o.error === null) };
}

function generador(n) {
  const m = MODULOS[n];
  return rng => {
    for (let i = 0; i < 1000; i++) {
      const it = m.bruto(rng);
      if (!FILTROS[n](it)) continue;
      const cands = m.candidatos(it).map(c => ({ error: c.id, valor: c.valor }));
      const res = barajaOpciones(rng, { ...it, n, forma: m.forma }, m.correcta(it), cands);
      if (res && !esReservado(n, it)) return res;
    }
    throw new Error(`ej. ${n}: no sale un ítem con tres errores distintos`);
  };
}

export const generar1 = generador(1);
export const generar2 = generador(2);
export const generar3 = generador(3);
export const generar4 = generador(4);
export const clave1 = CLAVES[1];
export const clave2 = CLAVES[2];
export const clave3 = CLAVES[3];
export const clave4 = CLAVES[4];
export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;

/** El ítem tal como lo entienden las funciones de la práctica de origen (sin las opciones). */
export const originalDe = it => { const { opciones, correcta, n, forma, sub, ...resto } = it; return sub ? { ...resto, sub } : resto; };

export function textoOpcion(it, o, idioma) {
  switch (it.forma) {
    case 'frac': return `${o.valor.num < 0 ? '−' : ''}${Math.abs(o.valor.num)}/${o.valor.den}`;
    case 'dec': return aTextoDec(o.valor, idioma);
    case 'decc': return aTextoDec(o.valor, idioma, o.valor.k);
    default: return `${o.valor.num}/${o.valor.den}`;
  }
}
