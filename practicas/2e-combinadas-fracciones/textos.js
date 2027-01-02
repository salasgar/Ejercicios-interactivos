// Textos propios de «Combinadas y potencias de fracciones», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», división con «:», el menos es U+2212. Las explicaciones («No lo sé» y feedback) son funciones
// puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es a/b» en texto llano.

import {
  htmlCuenta, htmlFraccion, html as htmlExp, aTexto, fraccion, valorLiteral, MENOS,
} from '../_comun/fracciones.js';
import { TX as TX1, pistaDe as pistaDe1 } from '../combinadas-fracciones/textos.js';
import { F, respuestaEj1, respuestaEj2, pideBaseEj2, pasosHasta } from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(texto)}.</p>`;

/** Una potencia a mano: la base entre paréntesis y el exponente arriba. */
export const potHtml = (base, e, { hueco = false } = {}) => {
  const b = hueco ? '□' : (typeof base === 'string' ? base : htmlFraccion(base));
  return `<span class="pot">(${b})<sup>${e < 0 ? `${MENOS}${-e}` : e}</sup></span>`;
};
const op = s => ` ${s} `;

// --- La expresión de cada ítem, en HTML --------------------------------------------------

export const expresion1 = it => cuenta(potHtml(F(it.base), it.exp));

export function expresion2(it) {
  const a = F(it.a);
  switch (it.tipo) {
    case 'prod': return cuenta(`${potHtml(a, it.m)}${op('·')}${potHtml(a, it.k)} = ${potHtml(a, '□')}`);
    case 'coc': return cuenta(`${potHtml(a, it.m)}${op(':')}${potHtml(a, it.k)} = ${potHtml(a, '□')}`);
    case 'pot': return cuenta(`<span class="pot">(${potHtml(a, it.m)})<sup>${it.k}</sup></span> = ${potHtml(a, '□')}`);
    case 'prodExp': return cuenta(`${potHtml(a, it.m)}${op('·')}${potHtml(F(it.b), it.m)} = ${potHtml('', it.m, { hueco: true })}`);
    default: return cuenta(`${potHtml(a, it.m)}${op(':')}${potHtml(F(it.b), it.m)} = ${potHtml('', it.m, { hueco: true })}`);
  }
}

// --- Textos ---------------------------------------------------------------------------------

const P = (es, en) => ({ es, en });

export const TX = {
  ejercicios: [
    { nombre: P('Potencia de una fracción', 'Power of a fraction'), detalle: P('Base negativa y exponente negativo', 'Negative base and negative exponent') },
    { nombre: P('Propiedades con fracciones', 'Laws of indices with fractions'), detalle: P('Producto, cociente y potencia de potencias', 'Products, quotients and power of a power') },
    { nombre: P('Combinada con un paréntesis', 'Mixed calculation with brackets'), detalle: P('Paso a paso, con el orden de las operaciones', 'Step by step, in the right order') },
    { nombre: P('Combinada larga', 'Long mixed calculation'), detalle: P('Potencias, paréntesis y corchetes', 'Powers, brackets and square brackets') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    arriba: P('Numerador', 'Numerator'),
    abajo: P('Denominador', 'Denominator'),
    exponente: P('Exponente', 'Exponent'),
    sin_simplificar: P(
      'Tu resultado vale lo mismo que el bueno, pero no está simplificado: se pide la fracción irreducible.',
      'Your result is worth the same as the right one, but it is not simplified: the answer must be in its simplest form.',
    ),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Elevar una fracción a un exponente es elevar <strong>el numerador y el denominador</strong>: <strong>(2/3)<sup>3</sup> = 2<sup>3</sup>/3<sup>3</sup> = 8/27</strong>.</p>
        <p>Si la base es <strong>negativa</strong>: con exponente par el resultado es positivo y con exponente impar es negativo.</p>
        <p>Un <strong>exponente negativo</strong> da la vuelta a la fracción: <strong>(2/3)<sup>−2</sup> = (3/2)<sup>2</sup> = 9/4</strong>.</p>`,
      `<h2>How it works</h2>
        <p>To raise a fraction to a power, you raise <strong>the numerator and the denominator</strong>: <strong>(2/3)<sup>3</sup> = 2<sup>3</sup>/3<sup>3</sup> = 8/27</strong>.</p>
        <p>If the base is <strong>negative</strong>: with an even exponent the result is positive, with an odd exponent it is negative.</p>
        <p>A <strong>negative exponent</strong> turns the fraction upside down: <strong>(2/3)<sup>−2</sup> = (3/2)<sup>2</sup> = 9/4</strong>.</p>`,
    ),
    pregunta: P('Calcula la potencia. Escribe el resultado como fracción irreducible.', 'Work out the power. Write the result as a fraction in its simplest form.'),
    paso_inversa: P('El exponente es negativo: damos la vuelta a la fracción y el exponente pasa a positivo', 'The exponent is negative: we turn the fraction upside down and the exponent becomes positive'),
    paso_elevar: P('Elevamos el numerador y el denominador al exponente', 'We raise the numerator and the denominator to the exponent'),
    paso_par: P('La base es negativa y el exponente es par: el resultado es positivo', 'The base is negative and the exponent is even: the result is positive'),
    paso_impar: P('La base es negativa y el exponente es impar: el resultado es negativo', 'The base is negative and the exponent is odd: the result is negative'),
  },
  ej2: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Con la <strong>misma base</strong>: al multiplicar se <strong>suman</strong> los exponentes, al dividir se <strong>restan</strong>, y en una potencia de una potencia se <strong>multiplican</strong>.</p>
        <p><strong>(2/3)<sup>2</sup> · (2/3)<sup>3</sup> = (2/3)<sup>5</sup></strong> · <strong>(2/3)<sup>5</sup> : (2/3)<sup>2</sup> = (2/3)<sup>3</sup></strong> · <strong>((2/3)<sup>2</sup>)<sup>3</sup> = (2/3)<sup>6</sup></strong></p>
        <p>Con el <strong>mismo exponente</strong>: <strong>(2/3)<sup>2</sup> · (1/5)<sup>2</sup> = (2/3 · 1/5)<sup>2</sup> = (2/15)<sup>2</sup></strong>; y con un cociente, se divide la base.</p>`,
      `<h2>How it works</h2>
        <p>With the <strong>same base</strong>: when you multiply you <strong>add</strong> the exponents, when you divide you <strong>subtract</strong> them, and for a power of a power you <strong>multiply</strong> them.</p>
        <p><strong>(2/3)<sup>2</sup> · (2/3)<sup>3</sup> = (2/3)<sup>5</sup></strong> · <strong>(2/3)<sup>5</sup> : (2/3)<sup>2</sup> = (2/3)<sup>3</sup></strong> · <strong>((2/3)<sup>2</sup>)<sup>3</sup> = (2/3)<sup>6</sup></strong></p>
        <p>With the <strong>same exponent</strong>: <strong>(2/3)<sup>2</sup> · (1/5)<sup>2</sup> = (2/3 · 1/5)<sup>2</sup> = (2/15)<sup>2</sup></strong>; with a quotient, you divide the bases.</p>`,
    ),
    pide_exponente: P('Escribe el exponente que falta.', 'Write the missing exponent.'),
    pide_base: P('Escribe la fracción que falta (irreducible).', 'Write the missing fraction (in its simplest form).'),
    prod: P('Misma base: al multiplicar se suman los exponentes', 'Same base: when multiplying, the exponents are added'),
    coc: P('Misma base: al dividir se restan los exponentes', 'Same base: when dividing, the exponents are subtracted'),
    pot: P('Potencia de una potencia: se multiplican los exponentes', 'Power of a power: the exponents are multiplied'),
    prodExp: P('Mismo exponente: al multiplicar, se multiplican las bases', 'Same exponent: when multiplying, the bases are multiplied'),
    cocExp: P('Mismo exponente: al dividir, se dividen las bases (multiplicando por la inversa)', 'Same exponent: when dividing, the bases are divided (multiplying by the reciprocal)'),
  },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Primero se hace <strong>lo de dentro del paréntesis</strong>; después los <strong>productos y cocientes</strong>; y al final las <strong>sumas y restas</strong>. Entre operaciones del mismo nivel, de izquierda a derecha.</p>
        <p>Toca la operación que va ahora y elige cuánto vale.</p>`,
      `<h2>How it works</h2>
        <p>First do <strong>what is inside the brackets</strong>; then <strong>products and quotients</strong>; and last <strong>additions and subtractions</strong>. With operations of the same level, go from left to right.</p>
        <p>Tap the operation that comes now and choose its value.</p>`,
    ),
  },
  ej4: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>El orden: primero lo de dentro de los <strong>paréntesis y corchetes</strong> (de dentro a fuera); después las <strong>potencias</strong>; luego los <strong>productos y cocientes</strong>; y al final las <strong>sumas y restas</strong>.</p>
        <p>Toca la operación que va ahora (también una potencia) y elige cuánto vale.</p>`,
      `<h2>How it works</h2>
        <p>The order: first what is inside <strong>brackets and square brackets</strong> (from the inside out); then <strong>powers</strong>; then <strong>products and quotients</strong>; and last <strong>additions and subtractions</strong>.</p>
        <p>Tap the operation that comes now (a power too) and choose its value.</p>`,
    ),
  },
  toca: P('Toca la operación que va ahora.', 'Tap the operation that comes now.'),
  orden_potencias: P(
    'Primero lo de dentro de los paréntesis y corchetes, de dentro a fuera; después las potencias; luego los productos y cocientes; al final las sumas y restas. Entre las del mismo nivel, de izquierda a derecha.',
    'First what is inside brackets and square brackets, from the inside out; then powers; then products and quotients; last, additions and subtractions. With operations of the same level, from left to right.',
  ),
  mal_jerarquia: {
    es: o => `Ahí no: antes hay que hacer <span class="cuenta">${o}</span>. Primero lo de dentro de los paréntesis y corchetes, después las potencias, luego los productos y cocientes y al final las sumas y restas.`,
    en: o => `Not there: first you have to do <span class="cuenta">${o}</span>. First what is inside brackets and square brackets, then powers, then products and quotients, and last additions and subtractions.`,
  },
  // Pistas de los errores con nombre que no están en las de 1.º (o que en una potencia dicen otra cosa).
  pista: {
    'eleva-solo-el-numerador': P('El exponente afecta a todo el paréntesis: se elevan el numerador y también el denominador.', 'The exponent applies to everything in the brackets: raise the numerator and the denominator too.'),
    'eleva-solo-el-denominador': P('El exponente afecta a todo el paréntesis: se elevan el numerador y también el denominador.', 'The exponent applies to everything in the brackets: raise the numerator and the denominator too.'),
    'multiplica-solo-el-numerador': P('El exponente no multiplica: (2/3)² no es 2 · 2/3², sino 2²/3².', 'The exponent does not multiply: (2/3)² is not 2 · 2/3², it is 2²/3².'),
    'suma-el-exponente': P('El exponente no se suma a la base: indica cuántas veces se multiplica la fracción por sí misma.', 'The exponent is not added to the base: it says how many times the fraction is multiplied by itself.'),
    'da-la-vuelta-sin-motivo': P('Solo se da la vuelta a la fracción cuando el exponente es negativo.', 'You turn the fraction upside down only when the exponent is negative.'),
    'base-por-exponente': P('Una potencia no es un producto: (2/3)² no es 2/3 · 2, sino 2/3 · 2/3.', 'A power is not a product: (2/3)² is not 2/3 · 2, it is 2/3 · 2/3.'),
    'ignora-el-exponente': P('El exponente hay que aplicarlo: la base se multiplica por sí misma.', 'You have to use the exponent: the base is multiplied by itself.'),
    'suma-base-y-exponente': P('Una potencia no es una suma: la base se multiplica por sí misma.', 'A power is not an addition: the base is multiplied by itself.'),
    'potencia-par-negativa': P('Con exponente par, el resultado es positivo: (−2)² = (−2) · (−2) = 4.', 'With an even exponent the result is positive: (−2)² = (−2) · (−2) = 4.'),
    'signo-perdido': P('Mira el signo: con exponente impar la base negativa da un resultado negativo.', 'Look at the sign: with an odd exponent a negative base gives a negative result.'),
    'no-invierte-exponente-negativo': P('Un exponente negativo da la vuelta a la fracción.', 'A negative exponent turns the fraction upside down.'),
    'exponente-negativo-da-negativo': P('Un exponente negativo no cambia el signo del resultado: da la vuelta a la fracción.', 'A negative exponent does not change the sign of the result: it turns the fraction upside down.'),
    'invierte-sin-elevar': P('Después de dar la vuelta, hay que elevar al exponente.', 'After turning it upside down, you still have to raise it to the power.'),
    'multiplica-exponentes': P('Mira qué propiedad toca: solo en una potencia de una potencia se multiplican los exponentes.', 'Check which law it is: exponents are multiplied only for a power of a power.'),
    'resta-exponentes': P('Al multiplicar potencias de la misma base se suman los exponentes.', 'When you multiply powers with the same base, you add the exponents.'),
    'suma-exponentes': P('Al dividir se restan; en una potencia de una potencia se multiplican. Solo al multiplicar se suman.', 'When dividing you subtract; for a power of a power you multiply. You add only when multiplying.'),
    'exponentes-al-reves': P('Se resta el exponente del divisor al del dividendo, no al revés.', 'You subtract the divisor’s exponent from the dividend’s, not the other way round.'),
    'eleva-exponentes': P('Los exponentes no se elevan uno a otro: se multiplican.', 'Exponents are not raised to each other: they are multiplied.'),
    'suma-arriba-y-abajo': P('Con el mismo exponente se multiplican las bases: arriba con arriba y abajo con abajo.', 'With the same exponent you multiply the bases: top by top and bottom by bottom.'),
    'divide-en-vez-de-multiplicar': P('Fíjate en el signo: aquí se multiplica.', 'Look at the sign: here you multiply.'),
    'multiplica-en-vez-de-dividir': P('Fíjate en el signo: aquí se divide, es decir, se multiplica por la inversa.', 'Look at the sign: here you divide, that is, you multiply by the reciprocal.'),
    'invierte-la-primera': P('Dividir es multiplicar por la inversa de la segunda fracción, no de la primera.', 'Dividing is multiplying by the reciprocal of the second fraction, not of the first one.'),
    'invierte-las-dos': P('Solo se da la vuelta a la segunda fracción, la que divide.', 'You turn only the second fraction upside down, the one you divide by.'),
    'resta-arriba-y-abajo': P('Dividir fracciones no es restar numeradores y denominadores: se multiplica por la inversa.', 'Dividing fractions is not subtracting numerators and denominators: you multiply by the reciprocal.'),
  },
};

const PISTAS_POTENCIA = new Set(['eleva-solo-el-numerador', 'eleva-solo-el-denominador', 'base-por-exponente', 'ignora-el-exponente', 'suma-base-y-exponente', 'potencia-par-negativa', 'signo-perdido']);

/** La pista de un error; en un paso que es una potencia mandan las propias. */
export function pistaDe(error, operacion = '') {
  const texto = String(operacion).replace(/<[^>]*>/g, '');
  if (TX.pista[error] && (/\^/.test(texto) ? PISTAS_POTENCIA.has(error) : !TX1.pista[error])) return TX.pista[error];
  return pistaDe1(error, operacion);
}
const pistaSimple = error => TX.pista[error] ?? null;

// --- Explicaciones de los ejercicios 1 y 2 --------------------------------------------------

export function explica1(it, { tt }) {
  const b = F(it.base);
  const n = Math.abs(it.exp);
  const x = TX.ej1;
  const pasos = [];
  let base = b;
  if (it.exp < 0) {
    base = b.inversa();
    pasos.push(`${tt(x.paso_inversa)}: ${cuenta(`${potHtml(b, it.exp)} = ${potHtml(base, n)}`)}.`);
  }
  const r = respuestaEj1(it);
  const arriba = base.num < 0 ? `(${MENOS}${-base.num})` : `${base.num}`;
  pasos.push(`${tt(x.paso_elevar)}: ${cuenta(`${potHtml(base, n)} = ${htmlFraccion(fraccion(base.num ** n, base.den ** n))}`)}.`);
  if (base.num < 0) pasos.push(`${tt(n % 2 === 0 ? x.paso_par : x.paso_impar)}: ${cuenta(`${arriba}<sup>${n}</sup> = ${String(base.num ** n).replace('-', MENOS)}`)}.`);
  return `${lista(pasos)}${final(tt, aTexto(r))}`;
}

export function explica2(it, { tt }) {
  const x = TX.ej2;
  const a = F(it.a);
  const r = respuestaEj2(it);
  const regla = tt(x[it.tipo]);
  let cuentaHecha;
  switch (it.tipo) {
    case 'prod': cuentaHecha = `${it.m} + ${it.k} = ${r}`; break;
    case 'coc': cuentaHecha = `${it.m} ${MENOS} ${it.k} = ${r < 0 ? `${MENOS}${-r}` : r}`; break;
    case 'pot': cuentaHecha = `${it.m} · ${it.k} = ${r}`; break;
    case 'prodExp': cuentaHecha = htmlCuenta([a, '·', F(it.b), '=', r]); break;
    default: cuentaHecha = htmlCuenta([a, ':', F(it.b), '=', a, '·', F(it.b).inversa(), '=', r]);
  }
  return `${lista([`${regla}.`, `${cuenta(cuentaHecha)}.`])}${final(tt, pideBaseEj2(it) ? aTexto(r) : String(r).replace('-', MENOS))}`;
}

/** Fallo: lo que escribió el alumno (ya formateado), la explicación del ítem y la pista del error. */
export function feedback(suya, explicacion, { tt }, error = null) {
  const aviso = error === 'sin-simplificar' ? `<p>${tt(TX.comunes.sin_simplificar)}</p>` : '';
  const pista = error && error !== 'sin-simplificar' && pistaSimple(error) ? `<p>${tt(pistaSimple(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${aviso}${pista}${explicacion}`;
}

// --- Explicación de los ejercicios 3 y 4 (paso a paso) ---------------------------------------------

export function explicaPasos(item, { tt }) {
  const { pasos, final: fin } = pasosHasta(item.texto);
  const filas = pasos.map(({ paso }) => `<li>${cuenta(`${htmlExp(paso.operacion)} = ${htmlFraccion(paso.valor)}`)}</li>`);
  const resultado = valorLiteral(fin);
  return `<p>${tt(TX.orden_potencias)}</p><ol class="pasos-ayuda">${filas.join('')}</ol>${final(tt, aTexto(resultado))}`;
}
