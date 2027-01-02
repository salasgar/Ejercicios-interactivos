// Textos de «Léelo en inglés» (cuerpos geométricos) de 2.º (ficha 73 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, medidaNota, medidaLee } from './logica.js';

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
  leer_medida: P('¿Cómo se lee esta medida en inglés?', 'How do you read this measurement aloud in English?'),
  leer_formula: P('¿Cómo se lee esta fórmula en inglés?', 'How do you read this formula aloud in English?'),
  escribir_medida: P('Se lee así. ¿Cuál es la medida?', 'This is how it is read. Which is the measurement?'),
  escribir_formula: P('Se lee así. ¿Cuál es la fórmula?', 'This is how it is read. Which is the formula?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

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
  `<strong>squared</strong> es ² (cm² = <em>square centimetres</em>), <strong>cubed</strong> es ³ (cm³ = <em>cubic centimetres</em>), <strong>point</strong> es la coma decimal (3,5 = <em>three point five</em>) y <strong>times</strong> es ·. Los números se leen palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
  `<strong>squared</strong> is ² (cm² = <em>square centimetres</em>), <strong>cubed</strong> is ³ (cm³ = <em>cubic centimetres</em>), <strong>point</strong> is the decimal point (3.5 = <em>three point five</em>) and <strong>times</strong> is ·. Numbers are read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
);
export function explica2(it, { tt, idioma }) {
  const nota = it.tipo === 'medida' ? medidaNota(it.buena, idioma ?? it.idioma) : it.buena.nota;
  const lee = it.tipo === 'medida' ? medidaLee(it.buena) : it.buena.lee;
  return `<p>${tt(REGLAS_LECTURA)}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(nota)}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(lee))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.opciones[correctaDe(it)].texto)}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('work out')} = calcula; ${en('find')} = halla; ${en('draw')} = dibuja; ${en('count')} = cuenta; ${en('round')} = redondea; ${en('change … into')} = pasa … a</li>
      <li>${en('surface area')} = área total; ${en('lateral area')} = área lateral; ${en('volume')} = volumen; ${en('hold')} = caber; ${en('net')} = desarrollo plano; ${en('slant height')} = generatriz</li>
      <li>${en('hole')} = hueco; ${en('left')} = lo que queda; ${en('bigger')} = mayor; ${en('decimal place')} = cifra decimal</li>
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
  'unidad-cambiada': P('«square» es cuadrada (áreas, ²) y «cubic» es cúbica (volúmenes, ³); fíjate también en la unidad: centimetres, metres, decimetres…', '“square” is for areas (²) and “cubic” for volumes (³); also check the unit: centimetres, metres, decimetres…'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'coma-decimal': P('«point» es la coma decimal: three point five es 3,5; thirty-five es 35.', '“point” is the decimal point: three point five is 3.5; thirty-five is 35.'),
  'exponente-cambiado': P('«squared» es ² y «cubed» es ³: cuenta bien el exponente de cada letra.', '“squared” is ² and “cubed” is ³: check the exponent of each letter.'),
  'formula-cambiada': P('Compara la fórmula letra a letra: el número, las letras y las operaciones tienen que coincidir.', 'Compare the formula letter by letter: the number, the letters and the operations must match.'),
  'consigna-confundida': P('Busca el verbo de la consigna (work out, find, draw, count…) y la palabra del tema (area, volume, net…).', 'Look for the verb of the instruction (work out, find, draw, count…) and the word of the topic (area, volume, net…).'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Medidas y fórmulas de cuerpos en inglés', 'Measurements and formulas of solids in English') },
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
        ${ejemplo('face = la cara', 'edge = la arista', 'net = el desarrollo plano')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('face = la cara', 'edge = la arista', 'net = el desarrollo plano')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, una medida o una fórmula se leen como una frase: ${REGLAS_LECTURA.es}</p>
        ${ejemplo('12 cm³', 'twelve cubic centimetres')}`,
      `<p>In English, a measurement or a formula is read like a sentence: ${REGLAS_LECTURA.en}</p>
        ${ejemplo('12 cm³', 'twelve cubic centimetres')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en la palabra del tema.</p>
        ${ejemplo('Work out the volume of the prism.', 'Calcula el volumen del prisma.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at the word of the topic.</p>
        ${ejemplo('Work out the volume of the prism.', 'Calcula el volumen del prisma.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('A cube has six ___.', 'faces (las caras)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('A cube has six ___.', 'faces')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
