// Textos de «Léelo en inglés» (fracciones y decimales) de 2.º (ficha 67 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS, htmlNota } from './logica.js';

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
  leer_porcentaje: P('¿Cómo se lee este porcentaje en inglés?', 'How do you read this percentage aloud in English?'),
  leer_decimal: P('¿Cómo se lee este número decimal en inglés?', 'How do you read this decimal number aloud in English?'),
  leer_periodico: P('¿Cómo se lee este decimal en inglés?', 'How do you read this decimal aloud in English?'),
  leer_fraccion: P('¿Cómo se lee esta fracción en inglés?', 'How do you read this fraction aloud in English?'),
  leer_mixto: P('¿Cómo se lee este número mixto en inglés?', 'How do you read this mixed number aloud in English?'),
  escribir_porcentaje: P('Se lee así. ¿Cuál es el porcentaje?', 'This is how it is read. Which is the percentage?'),
  escribir_decimal: P('Se lee así. ¿Cuál es el número decimal?', 'This is how it is read. Which is the decimal number?'),
  escribir_periodico: P('Se lee así. ¿Cuál es el decimal?', 'This is how it is read. Which is the decimal?'),
  escribir_fraccion: P('Se lee así. ¿Cuál es la fracción?', 'This is how it is read. Which is the fraction?'),
  escribir_mixto: P('Se lee así. ¿Cuál es el número mixto?', 'This is how it is read. Which is the mixed number?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Las opciones en inglés llevan lang="en"; la rayita del periodo se dibuja con .periodo. */
export const textoOpcion = (it, o) => o.texto;
export const htmlOpcion = (it, o, esc) => {
  const enIngles = it.instruccion === 'palabra_es_en' || it.instruccion.startsWith('leer_') || it.instruccion === 'completa';
  return enIngles ? `<span lang="en">${esc(o.texto)}</span>` : htmlNota(esc(o.texto));
};

// --- Explicaciones ------------------------------------------------------------------------------------------------------------

export function explica1(it, { tt }) {
  const filas = it.opciones.map(o => { const t = terminoDe(o.id); return `<li>${en(t.en)}: ${t.es}</li>`; }).join('');
  const buena = terminoDe(it.termino);
  return `<p>${tt(P('Los cuatro términos de esta pregunta:', 'The four terms of this question:'))}</p><ul>${filas}</ul>
    <p>${en(buena.en)} = ${cuenta(buena.es)}.</p>`;
}

const REGLAS = {
  porcentaje: P(
    `<strong>percent</strong> es %. El número se lee palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
    `<strong>percent</strong> is %. The number is read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
  ),
  decimal: P(
    `<strong>point</strong> es la coma decimal y las cifras de después se dicen una a una: 0,75 es <strong>zero point seven five</strong>, no «seventy-five». La parte entera se lee como un número normal.`,
    `<strong>point</strong> is the decimal point and the digits after it are said one by one: 0.75 is <strong>zero point seven five</strong>, not “seventy-five”. The whole part is read as a normal number.`,
  ),
  periodico: P(
    `Como en un decimal: <strong>point</strong> y las cifras una a una. Al final se añade <strong>recurring</strong> (periódico): la última cifra que se dice es la que se repite. 0,1666… es <strong>zero point one six recurring</strong>; 0,16 (exacto) es <strong>zero point one six</strong>.`,
    `As with any decimal: <strong>point</strong> and the digits one by one. <strong>recurring</strong> goes at the end: the last digit you say is the one that repeats. 0.1666… is <strong>zero point one six recurring</strong>; 0.16 (terminating) is <strong>zero point one six</strong>.`,
  ),
  fraccion: P(
    `Primero el numerador, como número (<strong>three</strong>), y después el denominador como ordinal (<strong>fifths</strong>), en plural si el numerador es mayor que 1: 3/5 es <strong>three fifths</strong>. Casos especiales: 1/2 es <strong>one half</strong> (3/2 es <strong>three halves</strong>) y 3/4 es <strong>three quarters</strong>.`,
    `First the numerator, as a number (<strong>three</strong>), then the denominator as an ordinal (<strong>fifths</strong>), in the plural if the numerator is more than 1: 3/5 is <strong>three fifths</strong>. Special cases: 1/2 is <strong>one half</strong> (3/2 is <strong>three halves</strong>) and 3/4 is <strong>three quarters</strong>.`,
  ),
  mixto: P(
    `Se dice la parte entera, luego <strong>and</strong> y luego la fracción: 2 3/5 es <strong>two and three fifths</strong>. La fracción se lee como siempre: numerador y denominador en ordinal.`,
    `You say the whole part, then <strong>and</strong>, then the fraction: 2 3/5 is <strong>two and three fifths</strong>. The fraction is read as usual: numerator, then the denominator as an ordinal.`,
  ),
};
export function explica2(it, { tt }) {
  const F = FORMAS[it.forma];
  return `<p>${tt(REGLAS[it.forma])}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(htmlNota(F.nota(it.tupla, it.idioma)))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(htmlNota(it.opciones[correctaDe(it)].texto))}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('simplify')} = simplifica; ${en('write … as')} = escribe … como; ${en('find')} = halla; ${en('work out')} = calcula; ${en('round')} = redondea; ${en('truncate')} = trunca; ${en('order')} = ordena; ${en('compare')} = compara; ${en('add')} = suma; ${en('subtract … from')} = resta … de; ${en('multiply … by')} = multiplica … por; ${en('divide … by')} = divide … entre; ${en('place')} = sitúa; ${en('say whether')} = indica si</li>
      <li>${en('numerator')} = numerador; ${en('denominator')} = denominador; ${en('common denominator')} = denominador común; ${en('reciprocal')} = fracción inversa; ${en('mixed number')} = número mixto; ${en('improper fraction')} = fracción impropia; ${en('decimal place')} = orden decimal (un decimal, dos decimales…); ${en('whole part')} = parte entera; ${en('percentage')} = porcentaje; ${en('number line')} = recta numérica</li>
      <li>${en('from least to greatest')} = de menor a mayor; ${en('from greatest to least')} = de mayor a menor; ${en('the greatest')} = la mayor; ${en('the smallest')} = la menor; ${en('the square of')} = el cuadrado de</li>
    </ul>
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(buena.texto.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]))}${fin}</p>`;
}

export function explica4(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const frase = it.textoFrase.replace('___', `<strong>${buena.texto}</strong>`);
  const glosa = glosaDe(buena.texto);
  return `<p>${cuenta(en(frase))}</p>
    ${glosa ? `<p>${en(buena.texto)} = ${glosa}.</p>` : ''}
    <p>${tt(P('Con cualquiera de las otras tres palabras la frase no tiene sentido o es falsa.', 'With any of the other three words the sentence makes no sense or is false.'))}</p>`;
}
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback --------------------------------------------------------------------------------------------------------

const PISTAS = {
  'vocabulario-confundido': P('Mira qué palabra del inglés es: cada término tiene un significado propio.', 'Look at which English word it is: each term has its own meaning.'),
  'numerador-denominador': P('El numerador es el de arriba (three en three fifths) y el denominador el de abajo (fifths): 3/5 es three fifths, no five thirds.', 'The numerator is the top one (three in three fifths) and the denominator the bottom one (fifths): 3/5 is three fifths, not five thirds.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'decimales-mal-colocados': P('Después de point se dicen todas las cifras, ceros incluidos: 0,75 es zero point seven five y 0,075 es zero point zero seven five.', 'After point you say every digit, zeros included: 0.75 is zero point seven five and 0.075 is zero point zero seven five.'),
  'sin-periodo': P('La palabra recurring es la que marca el periodo: sin ella el decimal es exacto.', 'The word recurring is what marks the repeating digit: without it the decimal is terminating.'),
  'entero-y-numerador': P('En un número mixto va primero la parte entera (two) y después la fracción (three fifths).', 'In a mixed number the whole part comes first (two) and then the fraction (three fifths).'),
  'consigna-confundida': P('Busca el verbo de la consigna (simplify, round, truncate, write…) y lo que hay que hallar o escribir.', 'Look for the verb of the instruction (simplify, round, truncate, write…) and what you have to find or write.'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Fracciones, decimales y porcentajes en inglés', 'Fractions, decimals and percentages in English') },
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
        ${ejemplo('numerator = el numerador', 'denominator = el denominador', 'recurring decimal = el decimal periódico')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('numerator = el numerador', 'denominator = el denominador', 'recurring decimal = el decimal periódico')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, las fracciones y los decimales se leen así: la fracción con un ordinal, y el decimal con <em>point</em> y las cifras una a una. En un decimal periódico, la última cifra que se dice antes de <em>recurring</em> es la que se repite.</p>
        ${ejemplo('3/5 se lee three fifths', '0,75 se lee zero point seven five', '0,1666… se lee zero point one six recurring')}`,
      `<p>In English, fractions and decimals are read like this: the fraction with an ordinal, and the decimal with <em>point</em> and the digits one by one. In a recurring decimal, the last digit you say before <em>recurring</em> is the one that repeats.</p>
        ${ejemplo('3/5 is read three fifths', '0.75 is read zero point seven five', '0.1666… is read zero point one six recurring')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en lo que piden.</p>
        ${ejemplo('Simplify 6/8.', 'Simplifica 6/8.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at what they ask for.</p>
        ${ejemplo('Simplify 6/8.', 'Simplifica 6/8.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('The ___ of a fraction is the number at the top.', 'numerator (el numerador)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('The ___ of a fraction is the number at the top.', 'numerator')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
