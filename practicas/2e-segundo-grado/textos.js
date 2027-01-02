// Textos de «Ecuaciones de segundo grado» de 2.º (ficha 29 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé»
// y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import { monomio, polinomio, raizRacional, MENOS } from '../_comun/polinomios.js';
import {
  ecuacionDe, coeficientesDe, textoCoeficientes, solucionesDe, nombreError, USADOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ecHtml = (it, idioma) => `<p class="ecuacion">${ecuacionDe(it).aHtml(idioma)}</p>`;
const num = f => textoFraccion(f);
const entreParentesis = f => (f.num < 0 ? `(${num(f)})` : num(f));

// --- Enunciados --------------------------------------------------------------------------------

const instrSoluciones = P(
  'Escribe las dos soluciones, cada una en su casilla: números enteros o fracciones (por ejemplo −3 y 5/2).',
  'Type the two solutions, one in each box: whole numbers or fractions (for example −3 and 5/2).',
);
export const enunciado1 = (it, idioma) => `<p class="problema">${P(
  'Pasa todos los términos al primer miembro, sin simplificar la ecuación, para dejarla en la forma ax² + bx + c = 0. ¿Cuánto valen a, b y c?',
  'Move every term to the left side, without simplifying the equation, to write it as ax² + bx + c = 0. What are a, b and c?',
)[idioma]}</p>${ecHtml(it, idioma)}`;
export const enunciado2 = (it, idioma) => `<p class="problema">${P('Resuelve la ecuación.', 'Solve the equation.')[idioma]}</p>${ecHtml(it, idioma)}<p class="instruccion">${P(
  'Escribe las dos soluciones, cada una en su casilla, o pulsa «No tiene solución».',
  'Type the two solutions, one in each box, or press “No solution”.',
)[idioma]}</p>`;
export const enunciado3 = (it, idioma) => `<p class="problema">${P('Resuelve la ecuación.', 'Solve the equation.')[idioma]}</p>${ecHtml(it, idioma)}<p class="instruccion">${instrSoluciones[idioma]}</p>`;
export const enunciado4 = (it, idioma) => `<p class="problema">${P('Resuelve la ecuación con la fórmula.', 'Solve the equation using the formula.')[idioma]}</p>${ecHtml(it, idioma)}<p class="instruccion">${instrSoluciones[idioma]}</p>`;

// --- Explicaciones -------------------------------------------------------------------------------

/** La ecuación pasada al primer miembro, como texto: «3x² − 2x + 5». */
const reducidaTexto = it => polinomioDe(it).aTexto();
const polinomioDe = it => { const [a, b, c] = coeficientesDe(it); return polinomio(monomio(a, { x: 2 }).sumar(monomio(b, { x: 1 })).sumar(c)); };
const dosSoluciones = ({ tt }, it) => {
  const [s1, s2] = solucionesDe(it);
  return `<p>${tt(P('Las soluciones son', 'The solutions are'))} ${cuenta(`x = ${num(s1)}`)} ${tt(P('y', 'and'))} ${cuenta(`x = ${num(s2)}`)}.</p>`;
};

export function explica1(it, { tt }) {
  const [a, b, c] = coeficientesDe(it);
  const notas = [];
  if (b.num === 0) notas.push(tt(P('no hay término en x: b = 0', 'there is no x term: b = 0')));
  if (c.num === 0) notas.push(tt(P('no hay término sin x: c = 0', 'there is no constant term: c = 0')));
  if (a.equals(1) || a.equals(-1) || b.equals(1) || b.equals(-1)) {
    notas.push(tt(P('si no se ve ningún número delante de x² o de x, el coeficiente es 1, o −1 si hay un signo menos', 'if no number is visible in front of x² or x, the coefficient is 1, or −1 with a minus sign')));
  }
  const pasos = [
    tt(P(
      'Pasa todos los términos al primer miembro (los que cambian de miembro cambian de signo) y reduce los términos semejantes',
      'Move every term to the left side (terms that cross the equals sign change sign) and collect like terms',
    )) + `: ${cuenta(`${reducidaTexto(it)} = 0`)}`,
    tt(P(
      'Compara con ax² + bx + c = 0: a es el número de x², b el de x y c el término sin x',
      'Compare with ax² + bx + c = 0: a is the number of x², b is the number of x and c is the term without x',
    )) + (notas.length ? `. ${notas.map(n => n[0].toUpperCase() + n.slice(1)).join('. ')}` : ''),
  ];
  return `${lista(pasos)}<p>${cuenta(textoCoeficientes(it))}</p>`;
}

/** ax² + c = 0 */
export function explica2(it, textos) {
  const { tt } = textos;
  const [a, , c] = coeficientesDe(it);
  const k = c.opuesta().dividir(a).simplificar();
  const pasos = [
    tt(P('Pasa todos los términos al primer miembro y reduce', 'Move every term to the left side and collect like terms')) + `: ${cuenta(`${reducidaTexto(it)} = 0`)}`,
    tt(P('Pasa el número al otro miembro (cambia de signo)', 'Move the number to the other side (it changes sign)')) + `: ${cuenta(`${monomio(a, { x: 2 }).aTexto()} = ${num(c.opuesta())}`)}`,
  ];
  if (!a.equals(1)) pasos.push(tt(P('Divide entre el número que acompaña a x²', 'Divide by the number in front of x²')) + `: ${cuenta(`x² = ${num(k)}`)}`);
  if (k.num < 0) {
    pasos.push(tt(P(`Un número elevado al cuadrado nunca es negativo, y x² = ${num(k)} es negativo: es imposible`, `A squared number is never negative, and x² = ${num(k)} is negative: it is impossible`)));
    return `${lista(pasos)}<p>${tt(P('La ecuación', 'The equation'))} ${cuenta(tt(P('no tiene solución', 'has no solution')))}.</p>`;
  }
  const r = raizRacional(k);
  pasos.push(tt(P(
    'Haz la raíz cuadrada: hay dos soluciones, una positiva y otra negativa (opuestas)',
    'Take the square root: there are two solutions, a positive one and a negative one (opposites)',
  )) + `: ${cuenta(`x = ±√${/\//.test(num(k)) ? `(${num(k)})` : num(k)} = ±${num(r)}`)}`); // «√(9/4)», no «√9/4» (tarea 78)
  return `${lista(pasos)}${dosSoluciones(textos, it)}`;
}

/** ax² + bx = 0 */
export function explica3(it, textos) {
  const { tt } = textos;
  const [a, b] = coeficientesDe(it);
  const cociente = polinomio(monomio(a, { x: 1 }).sumar(b));
  const [s1, s2] = solucionesDe(it);
  const otra = s1.num === 0 ? s2 : s1;
  const pasos = [
    tt(P('Pasa todos los términos al primer miembro y reduce', 'Move every term to the left side and collect like terms')) + `: ${cuenta(`${reducidaTexto(it)} = 0`)}`,
    tt(P('Saca factor común x', 'Take out the common factor x')) + `: ${cuenta(`x(${cociente.aTexto()}) = 0`)}`,
    tt(P('Un producto vale 0 cuando uno de sus factores vale 0: o bien x = 0, o bien el paréntesis vale 0', 'A product is 0 when one of its factors is 0: either x = 0, or the bracket is 0')) + `: ${cuenta(`${cociente.aTexto()} = 0`)}`,
    tt(P('Despeja x en el paréntesis', 'Solve for x in the bracket')) + `: ${cuenta(`x = ${num(otra)}`)}`,
  ];
  return `${lista(pasos)}${dosSoluciones(textos, it)}`;
}

/** Con la fórmula */
export function explica4(it, textos) {
  const { tt } = textos;
  const [a, b, c] = coeficientesDe(it);
  const disc = b.multiplicar(b).sumar(a.multiplicar(c).multiplicar(-4));
  const r = raizRacional(disc);
  const nb = b.opuesta(), d = a.multiplicar(2);
  const n1 = nb.sumar(r).simplificar(), n2 = nb.restar(r).simplificar();
  const s1 = n1.dividir(d).simplificar(), s2 = n2.dividir(d).simplificar();
  const pasos = [
    tt(P('Pasa todos los términos al primer miembro y reduce', 'Move every term to the left side and collect like terms')) + `: ${cuenta(`${reducidaTexto(it)} = 0`)}`,
    tt(P('Identifica los coeficientes', 'Identify the coefficients')) + `: ${cuenta(textoCoeficientes(it))}`,
    tt(P('Calcula el discriminante b² − 4ac', 'Work out the discriminant b² − 4ac')) + `: ${cuenta(`${entreParentesis(b)}² ${MENOS} 4 · ${entreParentesis(a)} · ${entreParentesis(c)} = ${num(disc)}`)}`,
    tt(P('Su raíz cuadrada es', 'Its square root is')) + ` ${cuenta(`√${num(disc)} = ${num(r)}`)}`,
    tt(P('Aplica la fórmula x = (−b ± √(b² − 4ac)) / 2a', 'Apply the formula x = (−b ± √(b² − 4ac)) / 2a')) + `: ${cuenta(`x = (${num(nb)} ± ${num(r)}) / ${entreParentesis(d)}`)}`,
    `${cuenta(`x = (${num(nb)} + ${num(r)}) / ${entreParentesis(d)} = ${num(n1)} / ${entreParentesis(d)} = ${num(s1)}`)}`,
    `${cuenta(`x = (${num(nb)} ${MENOS} ${num(r)}) / ${entreParentesis(d)} = ${num(n2)} / ${entreParentesis(d)} = ${num(s2)}`)}`,
  ];
  return `${lista(pasos)}${dosSoluciones(textos, it)}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('a, b y c', 'a, b and c'), detalle: P('Pasa la ecuación a ax² + bx + c = 0', 'Write the equation as ax² + bx + c = 0') },
    { nombre: P('ax² + c = 0', 'ax² + c = 0'), detalle: P('Sin término en x', 'No x term') },
    { nombre: P('ax² + bx = 0', 'ax² + bx = 0'), detalle: P('Sin término independiente', 'No constant term') },
    { nombre: P('Con la fórmula', 'Using the formula'), detalle: P('Ecuaciones completas', 'Complete equations') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    sin_solucion: P('No tiene solución', 'No solution'),
  },
  ej1: {
    introduccion: P(
      `<p>Una ecuación de <strong>segundo grado</strong> se escribe <strong>ax² + bx + c = 0</strong>: <strong>a</strong> es el número de x², <strong>b</strong> el de x y <strong>c</strong> el número solo. Si la ecuación tiene términos en los dos miembros, primero se pasan todos al primer miembro (<strong>cambian de signo</strong> al cruzar el =). Si falta un término, su coeficiente es <strong>0</strong>; si no se ve ningún número delante de x² o de x, es <strong>1</strong> (o −1).</p>
        ${ejemplo('x² + 3x = 2x² − 5', 'Pasa todo a la izquierda: x² + 3x − 2x² + 5 = 0', '−x² + 3x + 5 = 0', 'a = −1, b = 3, c = 5')}`,
      `<p>A <strong>quadratic equation</strong> is written <strong>ax² + bx + c = 0</strong>: <strong>a</strong> is the number of x², <strong>b</strong> the number of x and <strong>c</strong> the number on its own. If the equation has terms on both sides, first move them all to the left (they <strong>change sign</strong> when they cross the =). If a term is missing, its coefficient is <strong>0</strong>; if no number is visible in front of x² or x, it is <strong>1</strong> (or −1).</p>
        ${ejemplo('x² + 3x = 2x² − 5', 'Move everything to the left: x² + 3x − 2x² + 5 = 0', '−x² + 3x + 5 = 0', 'a = −1, b = 3, c = 5')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Una ecuación <strong>ax² + c = 0</strong> no tiene término en x. Se pasa c al otro miembro, se divide entre a y se hace la <strong>raíz cuadrada</strong>: hay <strong>dos soluciones opuestas</strong> (una positiva y otra negativa). Si x² tuviera que valer un número <strong>negativo</strong>, <strong>no hay solución</strong>, porque un cuadrado nunca es negativo.</p>
        ${ejemplo('2x² − 50 = 0', '2x² = 50 → x² = 25', 'x = ±√25 = ±5', 'x = 5 y x = −5')}`,
      `<p>An equation <strong>ax² + c = 0</strong> has no x term. Move c to the other side, divide by a and take the <strong>square root</strong>: there are <strong>two opposite solutions</strong> (a positive one and a negative one). If x² would have to equal a <strong>negative</strong> number, there is <strong>no solution</strong>, because a square is never negative.</p>
        ${ejemplo('2x² − 50 = 0', '2x² = 50 → x² = 25', 'x = ±√25 = ±5', 'x = 5 and x = −5')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una ecuación <strong>ax² + bx = 0</strong> no tiene término independiente. Se saca <strong>factor común x</strong>: x(ax + b) = 0. Un producto es 0 cuando un factor es 0, así que <strong>una solución es siempre x = 0</strong> y la otra sale de ax + b = 0. No se divide entre x: se perdería la solución x = 0.</p>
        ${ejemplo('3x² − 12x = 0', 'x(3x − 12) = 0 → x = 0 o 3x − 12 = 0', '3x = 12 → x = 4', 'x = 0 y x = 4')}`,
      `<p>An equation <strong>ax² + bx = 0</strong> has no constant term. Take out the <strong>common factor x</strong>: x(ax + b) = 0. A product is 0 when a factor is 0, so <strong>one solution is always x = 0</strong> and the other comes from ax + b = 0. Do not divide by x: you would lose the solution x = 0.</p>
        ${ejemplo('3x² − 12x = 0', 'x(3x − 12) = 0 → x = 0 or 3x − 12 = 0', '3x = 12 → x = 4', 'x = 0 and x = 4')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una ecuación completa <strong>ax² + bx + c = 0</strong> se resuelve con la <strong>fórmula</strong>: <strong>x = (−b ± √(b² − 4ac)) / 2a</strong>. El signo ± da las <strong>dos soluciones</strong>: una con + y otra con −. Cuidado con el signo de −b y con dividir entre <strong>2a</strong> (no solo entre a).</p>
        ${ejemplo('x² − 5x + 6 = 0 → a = 1, b = −5, c = 6', 'b² − 4ac = 25 − 24 = 1 → √1 = 1', 'x = (5 ± 1) / 2', 'x = 3 y x = 2')}`,
      `<p>A complete equation <strong>ax² + bx + c = 0</strong> is solved with the <strong>formula</strong>: <strong>x = (−b ± √(b² − 4ac)) / 2a</strong>. The ± sign gives the <strong>two solutions</strong>: one with + and one with −. Watch the sign of −b and divide by <strong>2a</strong> (not just a).</p>
        ${ejemplo('x² − 5x + 6 = 0 → a = 1, b = −5, c = 6', 'b² − 4ac = 25 − 24 = 1 → √1 = 1', 'x = (5 ± 1) / 2', 'x = 3 and x = 2')}`,
    ),
  },
  pista: {
    'pasar-sin-cambiar-signo': P('Al pasar un término al otro miembro, cambia de signo.', 'A term that moves to the other side changes sign.'),
    'solo-primer-miembro': P('Hay que pasar también los términos del segundo miembro al primero (con el signo cambiado).', 'You also have to move the terms from the right side to the left (with their sign changed).'),
    'signo-perdido': P('Los coeficientes llevan su signo: −x² significa a = −1.', 'Coefficients keep their sign: −x² means a = −1.'),
    'falta-es-uno': P('Si falta un término, su coeficiente es 0, no 1.', 'If a term is missing, its coefficient is 0, not 1.'),
    'sin-numero-es-cero': P('Si delante de x² o de x no se ve ningún número, el coeficiente es 1 (o −1), no 0.', 'If no number is visible in front of x² or x, the coefficient is 1 (or −1), not 0.'),
    'raiz-solo-positiva': P('La raíz cuadrada da dos soluciones: una positiva y otra negativa.', 'A square root gives two solutions: a positive one and a negative one.'),
    'raiz-sin-dividir-entre-a': P('Antes de hacer la raíz hay que dividir entre el número que acompaña a x².', 'Before taking the root, divide by the number in front of x².'),
    'dice-ninguna': P('Al pasar el número al otro miembro cambia de signo: x² vale un número positivo y sí hay solución.', 'When the number moves to the other side it changes sign: x² equals a positive number, so there is a solution.'),
    'ninguna-da-raices': P('x² tendría que valer un número negativo, y un cuadrado nunca es negativo: no hay solución.', 'x² would have to equal a negative number, and a square is never negative: there is no solution.'),
    'perder-la-solucion-cero': P('No se divide entre x: se pierde la solución x = 0. Se saca factor común.', 'Do not divide by x: you lose the solution x = 0. Take out the common factor.'),
    'factor-comun-signo': P('Al despejar x en el paréntesis, el número cambia de signo al pasar al otro miembro.', 'When solving in the bracket, the number changes sign as it moves to the other side.'),
    'solo-cero': P('Hay dos factores y cada uno puede valer 0: x = 0 y también el paréntesis = 0.', 'There are two factors and each can be 0: x = 0 and also the bracket = 0.'),
    'formula-sin-menos-b': P('La fórmula empieza por −b: si b es −5, −b es 5.', 'The formula starts with −b: if b is −5, then −b is 5.'),
    'formula-entre-a': P('El denominador de la fórmula es 2a, no a.', 'The denominator of the formula is 2a, not a.'),
    'formula-entre-2': P('El denominador de la fórmula es 2a: hay que multiplicar el 2 por a.', 'The denominator of the formula is 2a: multiply 2 by a.'),
    'discriminante-mas-4ac': P('El discriminante es b² − 4ac (con menos), no b² + 4ac.', 'The discriminant is b² − 4ac (with a minus), not b² + 4ac.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = [...new Set(Object.values(USADOS).flat())];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
