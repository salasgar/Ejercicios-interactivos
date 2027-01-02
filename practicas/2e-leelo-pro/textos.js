// Textos de «Léelo en inglés» (proporcionalidad y porcentajes) de 2.º (destreza 2E-PRO-25), siempre { es, en }. Las
// explicaciones («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS, CONTEXTOS, CONSIGNAS, consignaEn } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const en = t => `<span lang="en">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const escapa = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

export const nombreError = id => ERRORES_LEELO[id]?.nombre ?? null;

// --- Enunciados ---------------------------------------------------------------------------------------------------------------

const INSTRUCCIONES = {
  palabra_en_es: P('¿Qué significa este término del tema?', 'What does this term of the topic mean?'),
  palabra_es_en: P('¿Cómo se dice en inglés?', 'How do you say it in English?'),
  leer_razon: P('¿Cómo se lee esta razón en inglés?', 'How do you read this ratio aloud in English?'),
  leer_porcentaje: P('¿Cómo se lee este porcentaje en inglés?', 'How do you read this percentage aloud in English?'),
  leer_pdecimal: P('¿Cómo se lee este porcentaje en inglés?', 'How do you read this percentage aloud in English?'),
  leer_precio: P('¿Cómo se lee este precio en inglés?', 'How do you read this price aloud in English?'),
  leer_velocidad: P('¿Cómo se lee esta velocidad en inglés?', 'How do you read this speed aloud in English?'),
  leer_escala: P('¿Cómo se lee esta escala en inglés?', 'How do you read this scale aloud in English?'),
  escribir_razon: P('Se lee así. ¿Cuál es la razón?', 'This is how it is read. Which is the ratio?'),
  escribir_porcentaje: P('Se lee así. ¿Cuál es el porcentaje?', 'This is how it is read. Which is the percentage?'),
  escribir_pdecimal: P('Se lee así. ¿Cuál es el porcentaje?', 'This is how it is read. Which is the percentage?'),
  escribir_precio: P('Se lee así. ¿Cuál es el precio?', 'This is how it is read. Which is the price?'),
  escribir_velocidad: P('Se lee así. ¿Cuál es la velocidad?', 'This is how it is read. Which is the speed?'),
  escribir_escala: P('Se lee así. ¿Cuál es la escala?', 'This is how it is read. Which is the scale?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Las opciones en inglés llevan lang="en". */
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

const REGLAS = {
  razon: P(
    `Una razón se lee con <strong>to</strong> entre los dos números: 3:5 es <strong>three to five</strong>. El orden importa: 5:3 es <strong>five to three</strong>.`,
    `A ratio is read with <strong>to</strong> between the two numbers: 3:5 is <strong>three to five</strong>. The order matters: 5:3 is <strong>five to three</strong>.`,
  ),
  porcentaje: P(
    `<strong>percent</strong> es %. El número se lee palabra por palabra: <strong>thirteen</strong> es 13, <strong>thirty</strong> es 30 y 150 es <strong>one hundred and fifty</strong>.`,
    `<strong>percent</strong> is %. The number is read word by word: <strong>thirteen</strong> is 13, <strong>thirty</strong> is 30 and 150 is <strong>one hundred and fifty</strong>.`,
  ),
  pdecimal: P(
    `<strong>point</strong> es la coma decimal y las cifras de después se dicen una a una: 12,5 % es <strong>twelve point five percent</strong>; 0,75 % es <strong>zero point seven five percent</strong>.`,
    `<strong>point</strong> is the decimal point and the digits after it are said one by one: 12.5% is <strong>twelve point five percent</strong>; 0.75% is <strong>zero point seven five percent</strong>.`,
  ),
  precio: P(
    `Primero los euros y después los céntimos, cada uno como un número: 24,50 € es <strong>twenty-four euros fifty</strong>. Con 1 euro se dice <strong>one euro</strong> (singular).`,
    `First the euros and then the cents, each as a number: €24.50 is <strong>twenty-four euros fifty</strong>. With 1 euro you say <strong>one euro</strong> (singular).`,
  ),
  velocidad: P(
    `<strong>kilometres per hour</strong> es km/h: <strong>per</strong> significa «por» (cada). 60 km/h es <strong>sixty kilometres per hour</strong>.`,
    `<strong>kilometres per hour</strong> is km/h: <strong>per</strong> means “for each”. 60 km/h is <strong>sixty kilometres per hour</strong>.`,
  ),
  escala: P(
    `Una escala se lee como una razón: <strong>one to</strong> y el número. 1:50 000 es <strong>one to fifty thousand</strong>. En inglés, 1 000 es <strong>one thousand</strong>; 1 000 000, <strong>one million</strong>.`,
    `A scale is read like a ratio: <strong>one to</strong> and the number. 1:50,000 is <strong>one to fifty thousand</strong>. In English, 1,000 is <strong>one thousand</strong>; 1,000,000 is <strong>one million</strong>.`,
  ),
};
export function explica2(it, { tt }) {
  const F = FORMAS[it.forma];
  return `<p>${tt(REGLAS[it.forma])}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(F.nota(it.tupla, it.idioma))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.opciones[correctaDe(it)].texto)}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const ctx = CONTEXTOS[it.d.tipo];
  const c = CONSIGNAS.find(x => x.id === it.consigna);
  const traduccion = ctx && !c.sinCtx ? `<p>${tt(P('El texto de antes, en español', 'The text before, in Spanish'))}: ${ctx.es(it.d)}</p>` : '';
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('work out')} = calcula; ${en('find')} = halla; ${en('increase … by')} = aumenta … un; ${en('decrease … by')} = disminuye … un; ${en('convert … into')} = pasa … a; ${en('share … in the ratio')} = reparte … en la razón; ${en('add … to')} = suma … a; ${en('includes')} = incluye; ${en('is worth')} = vale</li>
      <li>${en('percentage')} = porcentaje; ${en('VAT')} = IVA; ${en('unit price')} = precio de una unidad; ${en('offer')} = oferta; ${en('best value')} = la que sale más barata; ${en('pack')} = paquete; ${en('pen')} = bolígrafo; ${en('workers')} = obreros; ${en('exchange rate')} = tipo de cambio; ${en('ratio')} = razón; ${en('share')} = parte o repartir; ${en('real distance')} = distancia real</li>
      <li>${en('twice')} = el doble (de); ${en('half')} = la mitad; ${en('in total')} = en total; ${en('how many times bigger')} = cuántas veces mayor; ${en('the first share')} = la primera parte</li>
    </ul>
    <p>${en(consignaEn(c, it.d))}</p>
    ${traduccion}
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(escapa(buena.texto))}${fin}</p>`;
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
  'razon-invertida': P('En una razón el orden importa: three to five es 3:5 y five to three es 5:3.', 'In a ratio the order matters: three to five is 3:5 and five to three is 5:3.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five.', 'Digits are said in the order they are written: 35 is thirty-five.'),
  'orden-de-magnitud': P('Fíjate en hundred, thousand y million: 15 es fifteen y 150 es one hundred and fifty.', 'Look at hundred, thousand and million: 15 is fifteen and 150 is one hundred and fifty.'),
  'decimales-mal-colocados': P('Después de point se dicen todas las cifras, ceros incluidos: 0,75 es zero point seven five y 0,075 es zero point zero seven five.', 'After point you say every digit, zeros included: 0.75 is zero point seven five and 0.075 is zero point zero seven five.'),
  'euros-y-centimos': P('Primero se dicen los euros y después los céntimos: 24,50 € es twenty-four euros fifty.', 'You say the euros first and then the cents: €24.50 is twenty-four euros fifty.'),
  'consigna-confundida': P('Busca el verbo de la consigna (work out, find, convert…) y lo que hay que hallar.', 'Look for the verb of the instruction (work out, find, convert…) and what you have to find.'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Razones, porcentajes, precios y escalas en inglés', 'Ratios, percentages, prices and scales in English') },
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
        ${ejemplo('discount = el descuento', 'exchange rate = el tipo de cambio', 'unit price = el precio unitario')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('discount = el descuento', 'exchange rate = el tipo de cambio', 'unit price = el precio unitario')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, una razón se lee con <em>to</em>, un porcentaje con <em>percent</em> y un decimal con <em>point</em> y las cifras una a una.</p>
        ${ejemplo('3:5 se lee three to five', '12,5 % se lee twelve point five percent', '1:50 000 se lee one to fifty thousand')}`,
      `<p>In English, a ratio is read with <em>to</em>, a percentage with <em>percent</em> and a decimal with <em>point</em> and the digits one by one.</p>
        ${ejemplo('3:5 is read three to five', '12.5% is read twelve point five percent', '1:50,000 is read one to fifty thousand')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en lo que piden.</p>
        ${ejemplo('Work out 20% of 150.', 'Calcula el 20 % de 150.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at what they ask for.</p>
        ${ejemplo('Work out 20% of 150.', 'Calcula el 20 % de 150.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('A shop gives a 20% ___ on a coat.', 'discount (el descuento)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('A shop gives a 20% ___ on a coat.', 'discount')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
