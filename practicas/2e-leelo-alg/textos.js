// Textos de «Léelo en inglés» (álgebra y ecuaciones) de 2.º (ficha 69 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const en = t => `<span lang="en">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const escapar = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

export const nombreError = id => ERRORES_LEELO[id]?.nombre ?? null;

// --- Enunciados ---------------------------------------------------------------------------------------------------------------

const INSTRUCCIONES = {
  palabra_en_es: P('¿Qué significa este término del tema?', 'What does this term of the topic mean?'),
  palabra_es_en: P('¿Cómo se dice en inglés?', 'How do you say it in English?'),
  leer_expresion: P('¿Cómo se lee esta expresión en inglés?', 'How do you read this expression aloud in English?'),
  leer_ecuacion: P('¿Cómo se lee esta ecuación en inglés?', 'How do you read this equation aloud in English?'),
  escribir_expresion: P('Se lee así. ¿Cuál es la expresión?', 'This is how it is read. Which is the expression?'),
  escribir_ecuacion: P('Se lee así. ¿Cuál es la ecuación?', 'This is how it is read. Which is the equation?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Las opciones en inglés llevan lang="en". */
export const htmlOpcion = (it, o, esc) => {
  const enIngles = it.instruccion === 'palabra_es_en' || it.instruccion === 'leer_expresion' || it.instruccion === 'leer_ecuacion' || it.instruccion === 'completa';
  return enIngles ? `<span lang="en">${esc(o.texto)}</span>` : esc(o.texto);
};

// --- Explicaciones ------------------------------------------------------------------------------------------------------------

export function explica1(it, { tt }) {
  const filas = it.opciones.map(o => { const t = terminoDe(o.id); return `<li>${en(t.en)}: ${t.es}</li>`; }).join('');
  const buena = terminoDe(it.termino);
  return `<p>${tt(P('Los cuatro términos de esta pregunta:', 'The four terms of this question:'))}</p><ul>${filas}</ul>
    <p>${en(buena.en)} = ${cuenta(buena.es)}.</p>`;
}

const REGLAS = {
  monomio: P(
    `El número se dice primero y después la <strong>x</strong>. El exponente va al final: 3x² es <strong>three x squared</strong>, 3x³ es <strong>three x cubed</strong> y, desde el 4, <strong>to the power of</strong>: 3x⁴ es <strong>three x to the power of four</strong>.`,
    `The number comes first and then the <strong>x</strong>. The power goes at the end: 3x² is <strong>three x squared</strong>, 3x³ is <strong>three x cubed</strong> and, from 4 on, <strong>to the power of</strong>: 3x⁴ is <strong>three x to the power of four</strong>.`,
  ),
  lineal: P(
    `Se lee de izquierda a derecha: el número, <strong>x</strong> y lo que sigue. + es <strong>plus</strong> y − es <strong>minus</strong>: 3x + 5 es <strong>three x plus five</strong>.`,
    `Read it from left to right: the number, <strong>x</strong> and what follows. + is <strong>plus</strong> and − is <strong>minus</strong>: 3x + 5 is <strong>three x plus five</strong>.`,
  ),
  ecuacion: P(
    `Igual que una expresión, y el signo = se lee <strong>equals</strong>: 3x + 5 = 20 es <strong>three x plus five equals twenty</strong>.`,
    `Like an expression, and the sign = is read <strong>equals</strong>: 3x + 5 = 20 is <strong>three x plus five equals twenty</strong>.`,
  ),
  'dos-miembros': P(
    `Se lee el miembro de la izquierda, <strong>equals</strong> y el miembro de la derecha. Una x sin número es solo <strong>x</strong>: 5x = x + 6 es <strong>five x equals x plus six</strong>.`,
    `Read the left side, <strong>equals</strong> and the right side. An x with no number is just <strong>x</strong>: 5x = x + 6 is <strong>five x equals x plus six</strong>.`,
  ),
  fraccion: P(
    `La raya de fracción se lee <strong>over</strong>: primero lo de arriba y después lo de abajo. 3x/4 es <strong>three x over four</strong> y 4/x es <strong>four over x</strong>.`,
    `The fraction bar is read <strong>over</strong>: first the top and then the bottom. 3x/4 is <strong>three x over four</strong> and 4/x is <strong>four over x</strong>.`,
  ),
  parentesis: P(
    `Los paréntesis se leen <strong>open brackets</strong> y <strong>close brackets</strong>, y se dicen todos. 2(x + 3) es <strong>two open brackets x plus three close brackets</strong>; sin paréntesis, 2x + 3 es <strong>two x plus three</strong>, que es otra expresión.`,
    `Brackets are read <strong>open brackets</strong> and <strong>close brackets</strong>, and you say both. 2(x + 3) is <strong>two open brackets x plus three close brackets</strong>; without brackets, 2x + 3 is <strong>two x plus three</strong>, which is a different expression.`,
  ),
  cuadrado: P(
    `Un exponente después de un paréntesis afecta a todo el paréntesis: (x + 3)² es <strong>open brackets x plus three close brackets squared</strong>. No es lo mismo que x² + 9, que es <strong>x squared plus nine</strong>.`,
    `A power after a bracket applies to the whole bracket: (x + 3)² is <strong>open brackets x plus three close brackets squared</strong>. It is not the same as x² + 9, which is <strong>x squared plus nine</strong>.`,
  ),
  cuadratica: P(
    `Los términos se dicen en el orden en que están escritos: x² es <strong>x squared</strong>, y el final es <strong>equals zero</strong>: 2x² − 5x + 3 = 0 es <strong>two x squared minus five x plus three equals zero</strong>.`,
    `Terms are said in the order they are written: x² is <strong>x squared</strong>, and the end is <strong>equals zero</strong>: 2x² − 5x + 3 = 0 is <strong>two x squared minus five x plus three equals zero</strong>.`,
  ),
};
export function explica2(it, { tt }) {
  const F = FORMAS[it.forma];
  return `<p>${tt(REGLAS[it.forma])}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(escapar(F.nota(it.tupla)))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.sentido === 'lee' ? en(it.opciones[correctaDe(it)].texto) : escapar(it.opciones[correctaDe(it)].texto))}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.…]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('simplify')} = simplifica; ${en('expand')} = desarrolla; ${en('factorise')} = factoriza; ${en('solve')} = resuelve; ${en('substitute … into')} = sustituye … en; ${en('check whether')} = comprueba si; ${en('find')} = halla; ${en('write down')} = escribe; ${en('say whether')} = indica si; ${en('write … as a power')} = escribe … como una potencia</li>
      <li>${en('degree')} = grado; ${en('coefficient')} = coeficiente; ${en('constant term')} = término independiente; ${en('like terms')} = términos semejantes; ${en('common factor')} = factor común; ${en('both sides')} = los dos miembros; ${en('linear')} = de primer grado; ${en('quadratic')} = de segundo grado; ${en('solution')} = solución</li>
      <li>${en('sequence')} = sucesión; ${en('next term')} = siguiente término; ${en('nth term')} = término general; ${en('common difference')} = diferencia común; ${en('10th term')} = término 10</li>
    </ul>
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(escapar(buena.texto))}${fin}</p>`;
}

export function explica4(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const frase = escapar(it.textoFrase).replace('___', `<strong>${buena.texto}</strong>`);
  const glosa = glosaDe(buena.texto);
  return `<p>${cuenta(en(frase))}</p>
    ${glosa ? `<p>${en(buena.texto)} = ${glosa}.</p>` : ''}
    <p>${tt(P('Con cualquiera de las otras tres palabras la frase no tiene sentido o es falsa.', 'With any of the other three words the sentence makes no sense or is false.'))}</p>`;
}
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback --------------------------------------------------------------------------------------------------------

const PISTAS = {
  'vocabulario-confundido': P('Mira qué palabra del inglés es: cada término tiene su significado propio.', 'Look at which English word it is: each term has its own meaning.'),
  'otro-numero': P('Lee cada número con atención, en el orden en que está escrito.', 'Read each number carefully, in the order it is written.'),
  'otro-exponente': P('El exponente se lee al final: squared es ², cubed es ³ y desde el 4, to the power of.', 'The power is read at the end: squared is ², cubed is ³ and from 4 on, to the power of.'),
  'signo-cambiado': P('plus es + y minus es −: fíjate en el signo de cada término.', 'plus is + and minus is −: look at the sign of each term.'),
  'coef-y-numero': P('El número que acompaña a la x se dice antes que la x: three x plus five es 3x + 5, y five x plus three es 5x + 3.', 'The number with the x is said before the x: three x plus five is 3x + 5, and five x plus three is 5x + 3.'),
  'coef-y-exponente': P('Primero se dice el coeficiente y al final el exponente: three x squared es 3x², y two x cubed es 2x³.', 'The coefficient is said first and the power last: three x squared is 3x², and two x cubed is 2x³.'),
  'miembros-cambiados': P('Se lee primero el miembro de la izquierda y después, tras equals, el de la derecha.', 'You read the left side first and then, after equals, the right side.'),
  'numerador-denominador': P('Antes de over va lo de arriba y después lo de abajo: three over x es 3/x y x over three es x/3.', 'Before over comes the top and after it the bottom: three over x is 3/x and x over three is x/3.'),
  'sin-parentesis': P('Los paréntesis se leen: open brackets … close brackets. Si no se dicen, es otra expresión.', 'Brackets are read: open brackets … close brackets. If they are not said, it is a different expression.'),
  'cuadrado-de-suma': P('(x + 3)² es todo el paréntesis al cuadrado, no x² + 9: se lee open brackets … close brackets squared.', '(x + 3)² is the whole bracket squared, not x² + 9: it is read open brackets … close brackets squared.'),
  'consigna-confundida': P('Busca el verbo de la consigna (simplify, expand, factorise, solve…) y lo que hay que hallar o escribir.', 'Look for the verb of the instruction (simplify, expand, factorise, solve…) and what you have to find or write.'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Expresiones y ecuaciones en inglés', 'Expressions and equations in English') },
    { nombre: P('La consigna', 'The instruction'), detalle: P('Qué te piden en inglés', 'What you are asked in English') },
    { nombre: P('Completa', 'Complete'), detalle: P('Una frase del tema con un hueco', 'A sentence of the topic with a gap') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Estas son las palabras del tema en inglés. Elige el significado (o la palabra) que corresponde.</p>
        ${ejemplo('coefficient = el coeficiente', 'like terms = los términos semejantes', 'expand = desarrollar')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('coefficient = el coeficiente', 'like terms = los términos semejantes', 'expand = desarrollar')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, las expresiones y las ecuaciones se leen de izquierda a derecha: <em>plus</em>, <em>minus</em>, <em>equals</em>, <em>over</em> para la raya de fracción, <em>squared</em> y <em>cubed</em> para los exponentes 2 y 3, y <em>open brackets … close brackets</em> para los paréntesis.</p>
        ${ejemplo('3x + 5 se lee three x plus five', 'x² − 4 se lee x squared minus four', '3x + 5 = 20 se lee three x plus five equals twenty')}`,
      `<p>In English, expressions and equations are read from left to right: <em>plus</em>, <em>minus</em>, <em>equals</em>, <em>over</em> for the fraction bar, <em>squared</em> and <em>cubed</em> for powers 2 and 3, and <em>open brackets … close brackets</em> for brackets.</p>
        ${ejemplo('3x + 5 is read three x plus five', 'x² − 4 is read x squared minus four', '3x + 5 = 20 is read three x plus five equals twenty')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en lo que piden.</p>
        ${ejemplo('Expand 2(x + 3).', 'Desarrolla 2(x + 3).')}`,
      `<p>Exams give the instructions in English. Look at the verb and at what they ask for.</p>
        ${ejemplo('Expand 2(x + 3).', 'Desarrolla 2(x + 3).')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('To ___ an equation, we find the value of x that makes it true.', 'solve (resolver)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('To ___ an equation, we find the value of x that makes it true.', 'solve')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
