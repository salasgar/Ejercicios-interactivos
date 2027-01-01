// Textos de «Caza el error» (sistemas) de 2.º (ficha 70 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import {
  MENOS, num, textoEc, dividido, textoDespeje, textoReduccion, textoPar, nombreError, ERRORES_PROPIOS, valorDespeje,
} from './logica.js';
import { pistaDe as pistaDos } from '../2e-dos-incognitas/textos.js';
import { pistaDe as pistaProblemas, enunciado1 as enunciadoProblema, explica1 as explicaProblema } from '../2e-problemas-sistemas/textos.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const coef = (k, l) => (k === 1 ? l : k === -1 ? `${MENOS}${l}` : `${num(k)}${l}`);
const signado = (t, k) => `${t} ${k < 0 ? MENOS : '+'} ${Math.abs(k)}`;

// --- Enunciados ----------------------------------------------------------------------------------------------------------

const ec = t => `<p class="ecuacion">${t}</p>`;
/** Un número (o un término) entre paréntesis solo si es negativo: «5x − (−2x)», pero «2x + 4x». */
const entreParentesis = (k, t) => (k < 0 ? `(${t})` : t);
const sistemaHtml = (it, idioma) => `<div class="ecuacion">${[textoEc(it.a1, it.b1, it.c1), textoEc(it.a2, it.b2, it.c2)].map(t => `<div>${t}</div>`).join('')}</div>`;

export const enunciadoDe = {
  1: (it, idioma) => `<p class="problema">${P('Despeja la y en la ecuación. ¿Cuál es el resultado correcto?', 'Make y the subject of the equation. Which result is correct?')[idioma]}</p>${ec(textoEc(it.a, it.b, it.c))}`,
  2: (it, idioma) => `<p class="problema">${P('Resuelve el sistema por reducción. Para eliminar la y, ¿qué ecuación sale?', 'Solve the system by elimination. To eliminate y, which equation do you get?')[idioma]}</p>${sistemaHtml(it, idioma)}`,
  3: (it, idioma) => `<p class="problema">${P('¿Qué par de valores es solución del sistema?', 'Which pair of values is the solution of the system?')[idioma]}</p>${sistemaHtml(it, idioma)}`,
  4: (it, idioma) => enunciadoProblema(it, idioma),
};

export const textoOpcion = {
  1: (it, o, idioma) => textoDespeje(o, idioma),
  2: (it, o) => textoReduccion(o),
  3: (it, o, idioma) => textoPar(o, idioma),
};

// --- Explicaciones ---------------------------------------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const { a, b, c } = it;
  const buena = it.opciones[it.correcta];
  const pasos = [
    `${tt(P(`Pasa el término en x al otro miembro (cambia de signo)`, `Move the x term to the other side (it changes sign)`))}: ${cuenta(`${coef(b, 'y')} = ${signado(coef(-a, 'x'), c)}`)}`,
  ];
  pasos.push(`${tt(P(`Divide todo el otro miembro entre ${num(b)}`, `Divide the whole other side by ${num(b)}`))}: ${cuenta(`y = (${signado(coef(-a, 'x'), c)}) ${dividido(idioma)} ${b < 0 ? `(${num(b)})` : b}`)}`);
  return `${lista(pasos)}<p>${tt(P('El resultado correcto es', 'The correct result is'))} ${cuenta(textoDespeje(buena, idioma))}.</p>`;
}

export function explica2(it, { tt }) {
  const buena = it.opciones[it.correcta];
  const opPasado = it.s === 1 ? P('Suma', 'Add') : P('Resta', 'Subtract');
  const motivo = it.s === 1
    ? P(`El número de la y es ${num(it.b1)} en la 1.ª ecuación y ${num(it.b2)} en la 2.ª: son opuestos, así que se suman las ecuaciones y la y desaparece.`, `The number in front of y is ${num(it.b1)} in the 1st equation and ${num(it.b2)} in the 2nd: they are opposite, so add the equations and y disappears.`)
    : P(`El número de la y es ${num(it.b1)} en la 1.ª ecuación y ${num(it.b2)} en la 2.ª: son iguales, así que se restan las ecuaciones y la y desaparece.`, `The number in front of y is ${num(it.b1)} in the 1st equation and ${num(it.b2)} in the 2nd: they are equal, so subtract the equations and y disappears.`);
  // Tarea 79: antes «Las y son y y y» cuando el número era 1.
  const signo = it.s === 1 ? '+' : MENOS;
  return `${lista([
    tt(motivo),
    `${tt(P(`${opPasado.es} las x`, `${opPasado.en} the x terms`))}: ${cuenta(`${coef(it.a1, 'x')} ${signo} ${entreParentesis(it.a2, coef(it.a2, 'x'))} = ${coef(buena.A, 'x')}`)}`,
    `${tt(P('Los totales', 'The totals'))}: ${cuenta(`${num(it.c1)} ${signo} ${entreParentesis(it.c2, num(it.c2))} = ${num(buena.C)}`)}`,
  ])}<p>${tt(P('La ecuación que sale es', 'The equation you get is'))} ${cuenta(textoReduccion(buena))}.</p>`;
}

export function explica3(it, { tt, idioma }) {
  // Tarea 79: «4 − 1·(−5)» y «1·(1) − 4·(6)» → «4·4 + 5», «1 − 4·6»: paréntesis solo en los negativos y sin «1·».
  const por = (k, v) => (k === 1 ? entreParentesis(v, num(v)) : `${num(k)}·${entreParentesis(v, num(v))}`);
  const comprueba = (a, b) => `${a === -1 ? `${MENOS}${entreParentesis(it.x0, num(it.x0))}` : por(a, it.x0)} ${b < 0 ? MENOS : '+'} ${por(Math.abs(b), it.y0)} = ${num(a * it.x0 + b * it.y0)}`;
  return `${lista([
    tt(P('La solución del sistema cumple las dos ecuaciones a la vez: se comprueba sustituyendo el par en cada una.', 'The solution of the system satisfies both equations at once: check it by substituting the pair in each one.')),
    `${tt(P('Primera ecuación', 'First equation'))}: ${cuenta(`${comprueba(it.a1, it.b1, it.c1)} ✓`)}`,
    `${tt(P('Segunda ecuación', 'Second equation'))}: ${cuenta(`${comprueba(it.a2, it.b2, it.c2)} ✓`)}`,
  ])}<p>${tt(P('La solución es', 'The solution is'))} ${cuenta(textoPar(it.opciones[it.correcta], idioma))}.</p>`;
}

export const explica4 = (it, textos) => explicaProblema(it, textos);
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback -------------------------------------------------------------------------------------------------------

const PISTAS_PROPIAS = {
  'reduccion-signo-combinar': P('Se suman las ecuaciones si las y son opuestas y se restan si son iguales; y se hace lo mismo con las x y con los totales.', 'Add the equations if the y terms are opposite and subtract them if they are equal; do the same with the x terms and with the totals.'),
  'reduccion-solo-la-letra': P('La operación (sumar o restar) es la misma para las x y para los totales: no se puede cambiar a mitad.', 'The operation (add or subtract) is the same for the x terms and for the totals: you cannot change halfway.'),
  'reduccion-solo-el-total': P('La operación (sumar o restar) es la misma para los totales y para las x: no se puede cambiar a mitad.', 'The operation (add or subtract) is the same for the totals and for the x terms: you cannot change halfway.'),
};
export const pistaDe = error => PISTAS_PROPIAS[error] ?? pistaDos(error) ?? pistaProblemas(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Despeja', 'Make y the subject'), detalle: P('Un despeje con su error típico', 'A rearrangement and its typical mistakes') },
    { nombre: P('Al reducir', 'When eliminating'), detalle: P('La ecuación que sale al sumar o restar', 'The equation you get by adding or subtracting') },
    { nombre: P('La solución', 'The solution'), detalle: P('El par que cumple las dos ecuaciones', 'The pair that satisfies both equations') },
    { nombre: P('Plantea', 'Set up'), detalle: P('El sistema que dice el problema', 'The system the problem describes') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Al <strong>despejar</strong> hay tres errores muy típicos: pasar un número al otro miembro <strong>sin cambiarle el signo</strong>, <strong>olvidar dividir</strong> entre el número de la y y dividir <strong>solo uno</strong> de los términos. Las tres opciones falsas son esos errores; elige la correcta.</p>
        ${ejemplo('2x + 3y = 12', '3y = 12 − 2x', 'y = (12 − 2x) : 3')}`,
      `<p>When you <strong>make a letter the subject</strong> there are three very typical mistakes: moving a number to the other side <strong>without changing its sign</strong>, <strong>forgetting to divide</strong> by the number in front of y, and dividing <strong>only one</strong> of the terms. The three wrong options are those mistakes; choose the correct one.</p>
        ${ejemplo('2x + 3y = 12', '3y = 12 − 2x', 'y = (12 − 2x) ÷ 3')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para <strong>eliminar</strong> una letra por reducción se <strong>suman</strong> las ecuaciones si los números de esa letra son opuestos y se <strong>restan</strong> si son iguales. La misma operación vale para las x y para los totales.</p>
        ${ejemplo('x + y = 7 y 3x − y = 5: las y son opuestas', 'Se suman: (x + 3x) + (y − y) = 7 + 5', '4x = 12')}`,
      `<p>To <strong>eliminate</strong> a letter by elimination you <strong>add</strong> the equations if the numbers of that letter are opposite and <strong>subtract</strong> them if they are equal. The same operation works for the x terms and for the totals.</p>
        ${ejemplo('x + y = 7 and 3x − y = 5: the y terms are opposite', 'Add them: (x + 3x) + (y − y) = 7 + 5', '4x = 12')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Un par (x, y) es solución del sistema solo si cumple <strong>las dos</strong> ecuaciones. Los fallos típicos son cambiar x por y, cambiar un signo o dar un par que cumple <strong>solo una</strong> ecuación. Tres opciones son esos fallos.</p>
        ${ejemplo('x + y = 5 y x − y = 1', '(3, 2): 3 + 2 = 5 ✓   3 − 2 = 1 ✓', 'Es solución')}`,
      `<p>A pair (x, y) is a solution of the system only if it satisfies <strong>both</strong> equations. Typical mistakes are swapping x and y, changing a sign, or giving a pair that satisfies <strong>only one</strong> equation. Three options are those mistakes.</p>
        ${ejemplo('x + y = 5 and x − y = 1', '(3, 2): 3 + 2 = 5 ✓   3 − 2 = 1 ✓', 'It is a solution')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para <strong>plantear</strong> un problema: di qué es x y qué es y y escribe <strong>una ecuación por cada condición</strong>. Los errores típicos son cambiar los números de x e y, poner los totales al revés o cambiar un signo.</p>
        ${ejemplo('Entre Ana y Luis suman 30 € y Ana tiene 6 € más', 'x + y = 30', 'x − y = 6')}`,
      `<p>To <strong>set up</strong> a problem: say what x and y are and write <strong>one equation for each condition</strong>. Typical mistakes are swapping the numbers of x and y, putting the totals the wrong way round or changing a sign.</p>
        ${ejemplo('Ann and Lou have €30 together and Ann has €6 more', 'x + y = 30', 'x − y = 6')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, ERRORES_PROPIOS, valorDespeje };
