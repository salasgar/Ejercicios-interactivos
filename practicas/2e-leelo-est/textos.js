// Textos de «Léelo en inglés» (estadística) de 2.º (ficha 74 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS } from './logica.js';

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
  leer_fraccion: P('¿Cómo se lee esta fracción en inglés?', 'How do you read this fraction aloud in English?'),
  leer_medida: P('¿Cómo se lee esta medida en inglés?', 'How do you read this measure aloud in English?'),
  escribir_porcentaje: P('Se lee así. ¿Cuál es el porcentaje?', 'This is how it is read. Which is the percentage?'),
  escribir_decimal: P('Se lee así. ¿Cuál es el número decimal?', 'This is how it is read. Which is the decimal number?'),
  escribir_fraccion: P('Se lee así. ¿Cuál es la fracción?', 'This is how it is read. Which is the fraction?'),
  escribir_medida: P('Se lee así. ¿Cuál es la medida?', 'This is how it is read. Which is the measure?'),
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
  `<strong>percent</strong> es %, <strong>point</strong> es la coma decimal (y las cifras de después se dicen una a una), la fracción se lee con un ordinal (<strong>three eighths</strong> es 3/8) y <strong>equals</strong> es =. Los números se leen palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
  `<strong>percent</strong> is %, <strong>point</strong> is the decimal point (and the digits after it are said one by one), a fraction is read with an ordinal (<strong>three eighths</strong> is 3/8) and <strong>equals</strong> is =. Numbers are read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
);
const MEDIDAS_GLOSA = P(
  `<strong>x̄</strong> es la media (<em>mean</em>), <strong>Me</strong> la mediana (<em>median</em>), <strong>Mo</strong> la moda (<em>mode</em>), <strong>Q1</strong> y <strong>Q3</strong> los cuartiles (<em>Q one</em> y <em>Q three</em>).`,
  `<strong>x̄</strong> is the mean, <strong>Me</strong> the median, <strong>Mo</strong> the mode, <strong>Q1</strong> and <strong>Q3</strong> the quartiles (<em>Q one</em> and <em>Q three</em>).`,
);
export function explica2(it, { tt }) {
  const F = FORMAS[it.forma];
  const extra = it.forma === 'medida' ? `<p>${tt(MEDIDAS_GLOSA)}</p>` : '';
  return `<p>${tt(REGLAS_LECTURA)}</p>${extra}
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(F.nota(it.tupla, it.idioma))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.opciones[correctaDe(it)].texto)}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('find')} = halla; ${en('work out')} = calcula; ${en('draw')} = dibuja; ${en('make')} = haz; ${en('complete')} = completa; ${en('say whether')} = indica si; ${en('use')} = usa</li>
      <li>${en('mean')} = media; ${en('median')} = mediana; ${en('mode')} = moda; ${en('range')} = recorrido; ${en('first quartile')} = primer cuartil; ${en('outlier')} = dato atípico</li>
      <li>${en('frequency table')} = tabla de frecuencias; ${en('bar chart')} = diagrama de barras; ${en('angle of the sector')} = ángulo del sector; ${en('relative frequency')} = frecuencia relativa; ${en('cumulative frequency')} = frecuencia acumulada; ${en('spreadsheet')} = hoja de cálculo</li>
    </ul>
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(buena.texto)}${fin}</p>`;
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
  'medida-confundida': P('mean es la media, median la mediana, mode la moda y range el recorrido: cuidado con las que se parecen.', 'mean, median, mode and range are different measures: take care with the ones that look alike.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'numerador-denominador': P('Primero se dice el numerador (three) y después el denominador en ordinal (eighths): 3/8 es three eighths.', 'First the numerator (three), then the denominator as an ordinal (eighths): 3/8 is three eighths.'),
  'consigna-confundida': P('Busca el verbo de la consigna (find, draw, work out, make…) y lo que hay que hallar (mean, median, bar chart…).', 'Look for the verb of the instruction (find, draw, work out, make…) and what you have to find (mean, median, bar chart…).'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Porcentajes, decimales, fracciones y medidas en inglés', 'Percentages, decimals, fractions and measures in English') },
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
        ${ejemplo('data = los datos', 'mean = la media', 'frequency table = la tabla de frecuencias')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('data = los datos', 'mean = la media', 'frequency table = la tabla de frecuencias')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, los números del tema se leen así: ${REGLAS_LECTURA.es}</p>
        ${ejemplo('25 % se lee twenty-five percent', '0,35 se lee zero point three five', '3/8 se lee three eighths')}`,
      `<p>In English, the numbers of the topic are read like this: ${REGLAS_LECTURA.en}</p>
        ${ejemplo('25% is read twenty-five percent', '0.35 is read zero point three five', '3/8 is read three eighths')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en lo que piden.</p>
        ${ejemplo('Find the mean of the data 2, 4, 6.', 'Halla la media de los datos 2, 4, 6.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at what they ask for.</p>
        ${ejemplo('Find the mean of the data 2, 4, 6.', 'Halla la media de los datos 2, 4, 6.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('The ___ is the value that appears most often.', 'mode (la moda)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('The ___ is the value that appears most often.', 'mode')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  // Sin punto detrás si lo elegido ya es una frase con su punto («Has elegido Halla el primer cuartil…, 7.», no «7..»; tarea 83).
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}${/[.?!]$/.test(String(suya).trim()) ? '' : '.'}</p>${pista}${explicacion}`;
}
