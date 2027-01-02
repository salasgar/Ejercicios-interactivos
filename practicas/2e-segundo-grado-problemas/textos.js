// Textos de «Más segundo grado» de 2.º (ficha 59 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import { MENOS } from '../_comun/polinomios.js';
import {
  coeficientes1, discriminanteDe, cuantasDe, coeficientesDe, solucionesDe, ecuacion3, planteamiento, datosDe,
  solucionDe, descartadaDe, textoSolucion, nombreError, USADOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const num = f => textoFraccion(f);
const n = v => (v < 0 ? `${MENOS}${-v}` : `${v}`);
const entreParentesis = v => (v < 0 ? `(${n(v)})` : n(v));
const termino = (v, cola, primero) => {
  if (v === 0) return '';
  const abs = Math.abs(v), coef = abs === 1 && cola ? '' : String(abs);
  return primero ? `${v < 0 ? MENOS : ''}${coef}${cola}` : ` ${v < 0 ? MENOS : '+'} ${coef}${cola}`;
};
/** «3x² − 2x + 5» con enteros. */
const polinomio2 = (a, b, c) => [termino(a, 'x²', true), termino(b, 'x', !a), termino(c, '', !a && !b)].join('') || '0';
const ecHtml = eq => `<p class="ecuacion">${eq.replace(/\^2/g, '²')}</p>`;

// --- Ej. 1: cuántas soluciones ------------------------------------------------------------------

export const ETIQUETA_N = [P('Ninguna', 'None'), P('Una', 'One'), P('Dos', 'Two')];
const CONCLUSION_N = [P('No tiene solución', 'It has no solution'), P('Tiene una solución', 'It has one solution'), P('Tiene dos soluciones', 'It has two solutions')];

export const enunciado1 = (it, idioma) => `<p class="problema">${P(
  '¿Cuántas soluciones tiene esta ecuación?',
  'How many solutions does this equation have?',
)[idioma]}</p>${ecHtml(it.eq)}<p class="instruccion">${P(
  'Calcula el discriminante y elige.',
  'Work out the discriminant and choose.',
)[idioma]}</p>`;

export function explica1(it, { tt }) {
  const [a, b, c] = coeficientes1(it);
  const d = discriminanteDe(it);
  const k = cuantasDe(it);
  const signo = [
    P(`El discriminante es negativo (${n(d)}): no existe la raíz cuadrada de un número negativo, así que no hay solución`,
      `The discriminant is negative (${n(d)}): a negative number has no square root, so there is no solution`),
    P('El discriminante es 0: la raíz cuadrada de 0 es 0, así que el ± no cambia nada y solo hay una solución',
      'The discriminant is 0: the square root of 0 is 0, so the ± changes nothing and there is only one solution'),
    P(`El discriminante es positivo (${n(d)}): tiene raíz cuadrada y el ± da dos soluciones distintas`,
      `The discriminant is positive (${n(d)}): it has a square root and the ± gives two different solutions`),
  ][k];
  const pasos = [
    tt(P('Identifica los coeficientes (si falta un término, su coeficiente es 0)', 'Identify the coefficients (if a term is missing, its coefficient is 0)'))
      + `: ${cuenta(`a = ${n(a)}, b = ${n(b)}, c = ${n(c)}`)}`,
    tt(P('Calcula el discriminante b² − 4ac', 'Work out the discriminant b² − 4ac'))
      + `: ${cuenta(`${entreParentesis(b)}² ${MENOS} 4 · ${entreParentesis(a)} · ${entreParentesis(c)} = ${n(d)}`)}`,
    tt(signo),
  ];
  return `${lista(pasos)}<p>${cuenta(tt(CONCLUSION_N[k]))}.</p>`;
}

// --- Ej. 2: prepara antes ------------------------------------------------------------------------

const mcd = (x, y) => (y === 0 ? Math.abs(x) : mcd(y, x % y));
const mcm = (x, y) => Math.abs(x * y) / mcd(x, y);

/** a, b y c (Fracciones) pasados a enteros sin factor común. */
function enteros(it) {
  const fr = coeficientesDe(it);
  const den = fr.reduce((m, f) => mcm(m, f.den), 1);
  const v = fr.map(f => (f.num * den) / f.den);
  const g = v.reduce((m, x) => mcd(m, x), 0) || 1;
  return v.map(x => x / g);
}

export const enunciado2 = (it, idioma) => `<p class="problema">${P(
  'Prepara la ecuación y resuélvela.',
  'Tidy the equation up and solve it.',
)[idioma]}</p>${ecHtml(it.eq)}<p class="instruccion">${P(
  'Escribe las dos soluciones, cada una en su casilla: números enteros o fracciones (por ejemplo −3 y 5/2).',
  'Type the two solutions, one in each box: whole numbers or fractions (for example −3 and 5/2).',
)[idioma]}</p>`;

const dosSoluciones = ({ tt }, it) => {
  const [s1, s2] = solucionesDe(it);
  return `<p>${tt(P('Las soluciones son', 'The solutions are'))} ${cuenta(`x = ${num(s1)}`)} ${tt(P('y', 'and'))} ${cuenta(`x = ${num(s2)}`)}.</p>`;
};

export function explica2(it, textos) {
  const { tt } = textos;
  const [a, b, c] = enteros(it);
  const disc = b * b - 4 * a * c;
  const raiz = Math.round(Math.sqrt(disc));
  const den = it.eq.includes('/');
  const par = /[()]/.test(it.eq);
  const notable = /\)²|\)\(/.test(it.eq);
  const pasos = [];
  if (den) pasos.push(tt(P('Quita los denominadores: multiplica los dos miembros por el m.c.m. de los denominadores', 'Clear the denominators: multiply both sides by the LCM of the denominators')));
  if (par) {
    pasos.push(tt(P('Desarrolla los paréntesis', 'Expand the brackets')) + (notable
      ? ` (${tt(P('recuerda', 'remember'))}: (x ± k)² = x² ± 2kx + k² ${tt(P('y', 'and'))} (x + k)(x ${MENOS} k) = x² ${MENOS} k²)`
      : ''));
  }
  pasos.push(tt(P('Pasa todos los términos al primer miembro y reduce', 'Move every term to the left side and collect like terms')) + `: ${cuenta(`${polinomio2(a, b, c)} = 0`)}`);
  pasos.push(tt(P('Identifica los coeficientes y calcula el discriminante', 'Identify the coefficients and work out the discriminant'))
    + `: ${cuenta(`a = ${n(a)}, b = ${n(b)}, c = ${n(c)}`)}; ${cuenta(`${entreParentesis(b)}² ${MENOS} 4 · ${entreParentesis(a)} · ${entreParentesis(c)} = ${n(disc)}`)}`);
  pasos.push(tt(P('Aplica la fórmula x = (−b ± √(b² − 4ac)) / 2a', 'Apply the formula x = (−b ± √(b² − 4ac)) / 2a'))
    + `: ${cuenta(`x = (${n(-b)} ± ${raiz}) / ${entreParentesis(2 * a)}`)}`);
  return `${lista(pasos)}${dosSoluciones(textos, it)}`;
}

// --- Ej. 3: problemas ----------------------------------------------------------------------------

const PROBLEMAS = {
  huerto: {
    enunciado: ({ d, area }) => P(
      `Un huerto rectangular mide ${d} m más de largo que de ancho y su superficie es de ${area} m². ¿Cuánto mide de ancho?`,
      `A rectangular vegetable garden is ${d} m longer than it is wide, and its area is ${area} m². How wide is it?`,
    ),
    pide: P('el ancho del huerto, en metros', 'the width of the garden, in metres'),
    razon: P('un ancho no puede ser negativo', 'a width cannot be negative'),
  },
  consecutivos: {
    enunciado: ({ area }) => P(
      `El producto de dos números naturales consecutivos es ${area}. ¿Cuál es el menor?`,
      `The product of two consecutive natural numbers is ${area}. Which is the smaller one?`,
    ),
    pide: P('el menor de los dos números', 'the smaller of the two numbers'),
    razon: P('un número natural no puede ser negativo', 'a natural number cannot be negative'),
  },
  cuadrado: {
    enunciado: ({ d, area }) => P(
      `Se alarga ${d} cm el lado de un cuadrado y su área pasa a ser de ${area} cm². ¿Cuánto medía el lado del cuadrado original?`,
      `The side of a square is made ${d} cm longer and its area becomes ${area} cm². How long was the side of the original square?`,
    ),
    pide: P('el lado del cuadrado original, en centímetros', 'the side of the original square, in centimetres'),
    razon: P('un lado no puede ser negativo', 'a side cannot be negative'),
  },
  piscina: {
    enunciado: ({ a, b, area }) => P(
      `Una piscina rectangular de ${a} m por ${b} m está rodeada por un paseo del mismo ancho en todos sus lados. Entre la piscina y el paseo ocupan ${area} m². ¿Cuánto mide de ancho el paseo?`,
      `A rectangular pool measuring ${a} m by ${b} m is surrounded by a path of the same width on every side. The pool and the path together cover ${area} m². How wide is the path?`,
    ),
    pide: P('el ancho del paseo, en metros', 'the width of the path, in metres'),
    razon: P('un ancho no puede ser negativo', 'a width cannot be negative'),
  },
  'cuadrado-menos': {
    enunciado: ({ d, area }) => P(
      `El cuadrado de un número natural menos ${d} veces ese número es ${area}. ¿Qué número es?`,
      `The square of a natural number minus ${d} times that number is ${area}. What is the number?`,
    ),
    pide: P('el número', 'the number'),
    razon: P('no es un número natural', 'it is not a natural number'),
  },
};

export const enunciado3 = (it, idioma) => `<p class="problema">${PROBLEMAS[it.ctx].enunciado(datosDe(it))[idioma]}</p><p class="instruccion">${P(
  'Escribe solo la solución que vale en este problema.',
  'Type only the solution that makes sense in this problem.',
)[idioma]}</p>`;

export function explica3(it, { tt, idioma }) {
  const { a, b, c } = ecuacion3(it).coeficientes();
  const [A, B, C] = [a.num, b.num, c.num];
  const disc = B * B - 4 * A * C;
  const raiz = Math.round(Math.sqrt(disc));
  const buena = solucionDe(it), mala = descartadaDe(it);
  const sols = `${cuenta(`x₁ = ${num(buena)}`)} ${tt(P('y', 'and'))} ${cuenta(`x₂ = ${num(mala)}`)}`;
  const pasos = [
    idioma === 'es' ? `Llama x ${tt(PROBLEMAS[it.ctx].pide).replace(/^el /, 'al ').replace(/^(?!al )/, 'a ')}` : `Let x be ${tt(PROBLEMAS[it.ctx].pide)}`,
    tt(P('Plantea la ecuación', 'Set up the equation')) + `: ${cuenta(planteamiento(it))}`,
    tt(P('Desarrolla y pasa todo al primer miembro', 'Expand and move everything to the left side')) + `: ${cuenta(`${polinomio2(A, B, C)} = 0`)}`,
    tt(P('Calcula el discriminante', 'Work out the discriminant')) + `: ${cuenta(`${entreParentesis(B)}² ${MENOS} 4 · ${entreParentesis(A)} · ${entreParentesis(C)} = ${n(disc)}`)}`,
    tt(P('Aplica la fórmula', 'Apply the formula')) + `: ${cuenta(`x = (${n(-B)} ± ${raiz}) / ${entreParentesis(2 * A)}`)}; ${sols}`,
    tt(P(`La solución x = ${num(mala)} no vale: ${PROBLEMAS[it.ctx].razon.es}`, `The solution x = ${num(mala)} is not valid: ${PROBLEMAS[it.ctx].razon.en}`)),
  ];
  return `${lista(pasos)}<p>${tt(P('Solución:', 'Answer:'))} ${cuenta(`x = ${textoSolucion(it)}`)}.</p>`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('¿Cuántas soluciones?', 'How many solutions?'), detalle: P('Por el discriminante', 'Using the discriminant') },
    { nombre: P('Prepara antes', 'Tidy it up first'), detalle: P('Paréntesis, identidades notables y denominadores', 'Brackets, special products and denominators') },
    { nombre: P('Problemas', 'Problems'), detalle: P('Descarta la solución que no vale', 'Rule out the solution that does not fit') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    has_elegido: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Solución', 'Answer'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>discriminante</strong> de ax² + bx + c = 0 es <strong>b² − 4ac</strong>. Sin resolver la ecuación, dice cuántas soluciones tiene: si es <strong>positivo</strong>, hay <strong>dos</strong>; si es <strong>0</strong>, hay <strong>una</strong>; si es <strong>negativo</strong>, <strong>ninguna</strong>, porque no existe la raíz cuadrada de un número negativo. Cuidado con los signos: si b es negativo, b² es positivo.</p>
        ${ejemplo('x² − 4x + 5 = 0 → a = 1, b = −4, c = 5', 'b² − 4ac = (−4)² − 4 · 1 · 5 = 16 − 20 = −4', 'Es negativo: no tiene solución')}`,
      `<p>The <strong>discriminant</strong> of ax² + bx + c = 0 is <strong>b² − 4ac</strong>. Without solving the equation, it tells you how many solutions it has: if it is <strong>positive</strong>, there are <strong>two</strong>; if it is <strong>0</strong>, there is <strong>one</strong>; if it is <strong>negative</strong>, there are <strong>none</strong>, because a negative number has no square root. Watch the signs: if b is negative, b² is positive.</p>
        ${ejemplo('x² − 4x + 5 = 0 → a = 1, b = −4, c = 5', 'b² − 4ac = (−4)² − 4 · 1 · 5 = 16 − 20 = −4', 'It is negative: no solution')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Algunas ecuaciones no vienen en la forma ax² + bx + c = 0: hay que <strong>prepararlas</strong> antes. Se <strong>desarrollan los paréntesis</strong> (con las identidades notables: (x ± k)² = x² ± 2kx + k², y (x + k)(x − k) = x² − k²), se <strong>quitan los denominadores</strong> multiplicando por el m.c.m., se pasa todo al primer miembro y se reducen los términos semejantes. Después se resuelve con la fórmula.</p>
        ${ejemplo('(x − 2)² = 6x − 5', 'x² − 4x + 4 = 6x − 5 → x² − 10x + 9 = 0', 'x = (10 ± 8) / 2', 'x = 9 y x = 1')}`,
      `<p>Some equations do not come in the form ax² + bx + c = 0: you have to <strong>tidy them up</strong> first. <strong>Expand the brackets</strong> (using the special products: (x ± k)² = x² ± 2kx + k², and (x + k)(x − k) = x² − k²), <strong>clear the denominators</strong> by multiplying by the LCM, move everything to the left side and collect like terms. Then solve with the formula.</p>
        ${ejemplo('(x − 2)² = 6x − 5', 'x² − 4x + 4 = 6x − 5 → x² − 10x + 9 = 0', 'x = (10 ± 8) / 2', 'x = 9 and x = 1')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Para resolver un problema: <strong>1)</strong> llama x a lo que piden; <strong>2)</strong> plantea la ecuación; <strong>3)</strong> resuélvela; <strong>4)</strong> <strong>comprueba cada solución en el problema</strong>. Una ecuación de segundo grado suele dar <strong>dos soluciones</strong>, pero a veces una <strong>no vale</strong>: una longitud no puede ser negativa, ni un número natural.</p>
        ${ejemplo('El producto de dos números naturales consecutivos es 30. ¿Cuál es el menor?', 'x(x + 1) = 30 → x² + x − 30 = 0 → x = 5 o x = −6', 'x = −6 no es natural: se descarta', 'El menor es 5')}`,
      `<p>To solve a problem: <strong>1)</strong> let x be what you are asked for; <strong>2)</strong> set up the equation; <strong>3)</strong> solve it; <strong>4)</strong> <strong>check each solution in the problem</strong>. A quadratic equation usually has <strong>two solutions</strong>, but sometimes one of them <strong>does not fit</strong>: a length cannot be negative, and neither can a natural number.</p>
        ${ejemplo('The product of two consecutive natural numbers is 30. Which is the smaller one?', 'x(x + 1) = 30 → x² + x − 30 = 0 → x = 5 or x = −6', 'x = −6 is not natural: rule it out', 'The smaller one is 5')}`,
    ),
  },
  pista: {
    'disc-mas-4ac': P('El discriminante es b² − 4ac (con menos), no b² + 4ac.', 'The discriminant is b² − 4ac (with a minus), not b² + 4ac.'),
    'disc-sin-el-4': P('El discriminante es b² − 4ac: el producto ac se multiplica por 4.', 'The discriminant is b² − 4ac: the product ac is multiplied by 4.'),
    'cuadrado-b-negativo': P('b² es siempre positivo (o 0): (−4)² = 16, no −16.', 'b² is never negative: (−4)² = 16, not −16.'),
    'signos-de-a-y-c': P('a y c llevan su signo: si uno es negativo, 4ac es negativo y −4ac suma.', 'a and c keep their signs: if one is negative, 4ac is negative and −4ac adds.'),
    'cero-es-ninguna': P('Con discriminante 0 sí hay solución: una sola, x = −b / 2a.', 'With a discriminant of 0 there is a solution: just one, x = −b / 2a.'),
    'cero-es-dos': P('Con discriminante 0 la raíz vale 0 y las dos soluciones coinciden: es una sola.', 'With a discriminant of 0 the root is 0 and the two solutions coincide: it is just one.'),
    'cuadrado-sin-doble-producto': P('(x ± k)² no es x² + k²: falta el doble producto ±2kx.', '(x ± k)² is not x² + k²: the middle term ±2kx is missing.'),
    'producto-sin-cruzados': P('Al multiplicar dos binomios hay cuatro productos: también los cruzados (con x).', 'Multiplying two brackets gives four products, including the cross terms (with x).'),
    'suma-por-diferencia-mas': P('(x + k)(x − k) = x² − k²: los productos cruzados se anulan y el número lleva signo menos.', '(x + k)(x − k) = x² − k²: the cross terms cancel and the number has a minus sign.'),
    'parentesis-solo-primero': P('El número de fuera multiplica a todos los términos del paréntesis.', 'The number outside multiplies every term inside the bracket.'),
    'menos-parentesis-solo-primero': P('Un menos delante del paréntesis cambia el signo de todos los términos de dentro.', 'A minus in front of a bracket changes the sign of every term inside.'),
    'mcm-solo-al-primero': P('Al quitar denominadores, el m.c.m. multiplica a todo el numerador, no solo a su primer término.', 'When clearing denominators, the LCM multiplies the whole numerator, not only its first term.'),
    'sin-multiplicar-enteros': P('Al quitar denominadores, el m.c.m. multiplica también a los términos sin denominador.', 'When clearing denominators, the LCM also multiplies the terms without a denominator.'),
    'menos-delante-de-fraccion': P('Un menos delante de una fracción cambia el signo de todo el numerador.', 'A minus in front of a fraction changes the sign of the whole numerator.'),
    'solucion-negativa': P('Comprueba la solución en el problema: una longitud o un número natural no puede ser negativo.', 'Check the solution in the problem: a length or a natural number cannot be negative.'),
    'da-el-largo': P('Te piden el ancho, no el largo: el largo es el ancho más la diferencia.', 'You are asked for the width, not the length: the length is the width plus the difference.'),
    'da-el-mayor': P('Te piden el menor de los dos números, no el mayor.', 'You are asked for the smaller number, not the larger one.'),
    'da-el-lado-nuevo': P('Te piden el lado original, antes de alargarlo.', 'You are asked for the original side, before it was made longer.'),
    'da-el-otro-factor': P('x − k es solo el otro factor: te piden el número x.', 'x − k is only the other factor: you are asked for the number x.'),
    'da-el-ancho-total': P('Te piden el ancho del paseo, no el de la piscina más el paseo.', 'You are asked for the width of the path, not the width of the pool plus the path.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = [...new Set(Object.values(USADOS).flat())];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
