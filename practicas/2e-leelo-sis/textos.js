// Textos de «Léelo en inglés» (sistemas) de 2.º (ficha 70 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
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
  leer_ecuacion: P('¿Cómo se lee esta ecuación en inglés?', 'How do you read this equation aloud in English?'),
  leer_recta: P('¿Cómo se lee esta recta en inglés?', 'How do you read this line aloud in English?'),
  leer_solucion: P('¿Cómo se lee esta solución en inglés?', 'How do you read this solution aloud in English?'),
  escribir_ecuacion: P('Se lee así. ¿Cuál es la ecuación?', 'This is how it is read. Which is the equation?'),
  escribir_recta: P('Se lee así. ¿Cuál es la recta?', 'This is how it is read. Which is the line?'),
  escribir_solucion: P('Se lee así. ¿Cuál es la solución?', 'This is how it is read. Which is the solution?'),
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
  `<strong>plus</strong> es +, <strong>minus</strong> es −, <strong>equals</strong> es =, <strong>and</strong> une las dos partes. Los números se leen palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
  `<strong>plus</strong> is +, <strong>minus</strong> is −, <strong>equals</strong> is =, <strong>and</strong> joins the two parts. Numbers are read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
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
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('solve')} = ${tt(P('resolver', 'solve'))}; ${en('by substitution')} = ${tt(P('por sustitución', 'using the substitution method'))}; ${en('by elimination')} = ${tt(P('por reducción', 'using the elimination method'))}; ${en('by equating')} = ${tt(P('por igualación', 'using the equating method'))}; ${en('graphically')} = ${tt(P('dibujando las rectas', 'by drawing the lines'))}</li>
      <li>${en('find')} = ${tt(P('halla', 'find'))}; ${en('draw')} = ${tt(P('dibuja', 'draw'))}; ${en('complete')} = ${tt(P('completa', 'complete'))}; ${en('check that')} = ${tt(P('comprueba que', 'check that'))}; ${en('make y the subject')} = ${tt(P('despeja la y', 'leave y alone on one side'))}</li>
    </ul>
    <p>${tt(P('La consigna pide', 'The instruction asks you to'))}: ${cuenta(buena.texto)}.</p>`;
}

export function explica4(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const frase = it.textoFrase.replace('___', `<strong>${buena.texto}</strong>`);
  return `<p>${cuenta(en(frase))}</p>
    <p>${en(buena.texto)} = ${glosaDe(buena.texto) ?? buena.texto}.</p>
    <p>${tt(P('Con cualquiera de las otras tres palabras la frase no tiene sentido.', 'With any of the other three words the sentence makes no sense.'))}</p>`;
}
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback --------------------------------------------------------------------------------------------------------

const PISTAS = {
  'vocabulario-confundido': P('Mira qué palabra del inglés es: cada término tiene un significado propio.', 'Look at which English word it is: each term has its own meaning.'),
  'metodo-confundido': P('Sustitución: despejas y pones en la otra. Igualación: despejas lo mismo en las dos e igualas. Reducción: sumas o restas las ecuaciones.', 'Substitution: isolate and put it in the other. Equating: isolate the same letter in both and equate. Elimination: add or subtract the equations.'),
  'operador-cambiado': P('«plus» es + y «minus» es −: cuidado con el signo de cada término.', '“plus” is + and “minus” is −: watch the sign of each term.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'letra-cambiada': P('Fíjate en qué letra va con cada número: «two x» es 2x y «two y» es 2y.', 'Check which letter goes with each number: “two x” is 2x and “two y” is 2y.'),
  'signo-cambiado': P('«minus» delante de un número es un signo menos; si no aparece, el número es positivo.', '“minus” before a number is a minus sign; if it does not appear, the number is positive.'),
  'valores-cambiados': P('El primer número es el de la primera letra que se nombra.', 'The first number goes with the first letter that is named.'),
  'consigna-confundida': P('Busca el verbo de la consigna (solve, draw, find, check…) y el método (by substitution, by elimination…).', 'Look for the verb of the instruction (solve, draw, find, check…) and the method (by substitution, by elimination…).'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Ecuaciones, rectas y soluciones en inglés', 'Equations, lines and solutions in English') },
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
        ${ejemplo('unknown = la incógnita', 'equation = la ecuación', 'simultaneous equations = sistema de ecuaciones')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('unknown = la incógnita', 'equation = la ecuación', 'simultaneous equations = system of equations')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, una ecuación se lee como una frase: ${REGLAS_LECTURA.es}</p>
        ${ejemplo('2x + 3y = 12', 'two x plus three y equals twelve')}`,
      `<p>In English, an equation is read like a sentence: ${REGLAS_LECTURA.en}</p>
        ${ejemplo('2x + 3y = 12', 'two x plus three y equals twelve')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en el método.</p>
        ${ejemplo('Solve the system by substitution.', 'Resuelve el sistema por sustitución.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at the method.</p>
        ${ejemplo('Solve the system by substitution.', 'Resuelve el sistema por sustitución.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('Two parallel lines never ___.', 'cross (cortarse)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('Two parallel lines never ___.', 'cross')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { MENOS };
