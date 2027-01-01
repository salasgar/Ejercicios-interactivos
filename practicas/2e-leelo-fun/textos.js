// Textos de «Léelo en inglés» (funciones) de 2.º (ficha 71 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { MENOS, ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const en = t => `<span lang="en">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const nombreError = id => ERRORES_LEELO[id]?.nombre ?? null;

// --- Enunciados ---------------------------------------------------------------------------------------------------------------

const INSTRUCCIONES = {
  palabra_en_es: P('¿Qué significa este término del tema?', 'What does this term of the topic mean?'),
  palabra_es_en: P('¿Cómo se dice en inglés?', 'How do you say it in English?'),
  leer_funcion: P('¿Cómo se lee esta función en inglés?', 'How do you read this function aloud in English?'),
  leer_recta: P('¿Cómo se lee esta recta en inglés?', 'How do you read this line aloud in English?'),
  leer_punto: P('¿Cómo se lee este punto en inglés?', 'How do you read this point aloud in English?'),
  leer_parabola: P('¿Cómo se lee esta parábola en inglés?', 'How do you read this parabola aloud in English?'),
  escribir_funcion: P('Se lee así. ¿Cuál es la función?', 'This is how it is read. Which is the function?'),
  escribir_recta: P('Se lee así. ¿Cuál es la recta?', 'This is how it is read. Which is the line?'),
  escribir_punto: P('Se lee así. ¿Cuál es el punto?', 'This is how it is read. Which is the point?'),
  escribir_parabola: P('Se lee así. ¿Cuál es la parábola?', 'This is how it is read. Which is the parabola?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Las opciones en inglés llevan lang="en" (las lee el lector de pantalla en inglés). */
export const textoOpcion = (it, o) => o.texto;
export const htmlOpcion = (it, o, esc) => {
  const enIngles = it.instruccion === 'palabra_es_en' || it.instruccion.startsWith('leer_') || it.instruccion === 'completa';
  return enIngles ? `<span lang="en">${esc(o.texto)}</span>` : esc(o.texto);
};

// --- Explicaciones ------------------------------------------------------------------------------------------------------------

export function explica1(it, { tt }) {
  const filas = it.opciones.map(o => { const t = terminoDe(o.id); return `<li>${en(t.en)}: ${t.es}</li>`; }).join('');
  const buena = terminoDe(it.termino);
  return `<p>${tt(P('Los cuatro términos de esta pregunta:', 'The four terms of this question:'))}</p><ul>${filas}</ul>
    <p>${en(buena.en)} = ${cuenta(buena.es)}.</p>`;
}

const REGLAS_LECTURA = P(
  `<strong>f of x</strong> es f(x), <strong>plus</strong> es +, <strong>minus</strong> es −, <strong>equals</strong> es =, <strong>squared</strong> es ² y <strong>the point with coordinates</strong> es un punto (x, y). Los números se leen palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
  `<strong>f of x</strong> is f(x), <strong>plus</strong> is +, <strong>minus</strong> is −, <strong>equals</strong> is =, <strong>squared</strong> is ² and <strong>the point with coordinates</strong> is a point (x, y). Numbers are read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
);
export function explica2(it, { tt }) {
  const F = FORMAS[it.forma];
  return `<p>${tt(REGLAS_LECTURA)}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(F.nota(it.tupla))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.opciones[correctaDe(it)].texto)}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('find')} = halla; ${en('write the equation')} = escribe la ecuación; ${en('state')} = indica; ${en('read … from the graph')} = lee en la gráfica</li>
      <li>${en('plot')} = representa un punto; ${en('draw')} = dibuja; ${en('complete the table')} = completa la tabla; ${en('check whether')} = comprueba si</li>
      <li>${en('slope')} = pendiente; ${en('y-intercept')} = ordenada en el origen; ${en('increasing')} = creciente; ${en('decreasing')} = decreciente; ${en('maximum')} = máximo; ${en('vertex')} = vértice</li>
    </ul>
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(buena.texto)}${fin}</p>`;
}

export function explica4(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const frase = it.textoFrase.replace('___', `<strong>${buena.texto}</strong>`);
  return `<p>${cuenta(en(frase))}</p>
    <p>${en(buena.texto)} = ${glosaDe(buena.texto) ?? buena.texto}.</p>
    <p>${tt(P('Con cualquiera de las otras tres palabras la frase es falsa o no tiene sentido.', 'With any of the other three words the sentence is false or makes no sense.'))}</p>`;
}
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback --------------------------------------------------------------------------------------------------------

const PISTAS = {
  'vocabulario-confundido': P('Mira qué palabra del inglés es: cada término tiene un significado propio.', 'Look at which English word it is: each term has its own meaning.'),
  'operador-cambiado': P('«plus» es + y «minus» es −: cuidado con el signo de cada término.', '“plus” is + and “minus” is −: watch the sign of each term.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'signo-cambiado': P('«minus» delante de un número es un signo menos; si no aparece, el número es positivo.', '“minus” before a number is a minus sign; if it does not appear, the number is positive.'),
  'valores-cambiados': P('Se dicen en el orden en que se escriben: primero la x (o la pendiente), después la y (o el número suelto).', 'They are said in the order they are written: first x (or the slope), then y (or the lone number).'),
  'consigna-confundida': P('Busca el verbo de la consigna (find, write, plot, draw, state, check…) y la palabra del tema (slope, intercept, vertex…).', 'Look for the verb of the instruction (find, write, plot, draw, state, check…) and the word of the topic (slope, intercept, vertex…).'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Funciones, rectas, puntos y parábolas en inglés', 'Functions, lines, points and parabolas in English') },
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
        ${ejemplo('slope (o gradient) = la pendiente', 'y-intercept = la ordenada en el origen', 'vertex = el vértice')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('slope (or gradient) = la pendiente', 'y-intercept = la ordenada en el origen', 'vertex = el vértice')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, una función o un punto se leen como una frase: ${REGLAS_LECTURA.es}</p>
        ${ejemplo('f(x) = 2x + 3', 'f of x equals two x plus three')}`,
      `<p>In English, a function or a point is read like a sentence: ${REGLAS_LECTURA.en}</p>
        ${ejemplo('f(x) = 2x + 3', 'f of x equals two x plus three')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en la palabra del tema.</p>
        ${ejemplo('Find the slope of the line.', 'Halla la pendiente de la recta.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at the word of the topic.</p>
        ${ejemplo('Find the slope of the line.', 'Halla la pendiente de la recta.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('The ___ of a line tells us how steep it is.', 'slope (la pendiente)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('The ___ of a line tells us how steep it is.', 'slope')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { MENOS };
