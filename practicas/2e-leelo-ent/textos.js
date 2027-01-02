// Textos de «Léelo en inglés» (enteros, potencias y raíces) de 2.º (ficha 66 del reparto P2E), siempre { es, en }. Las
// explicaciones («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { MENOS, ERRORES_LEELO, terminoDe, glosaDe, correctaDe, FORMAS, textoDeOpcion } from './logica.js';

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
  leer_potencia: P('¿Cómo se lee esta potencia en inglés?', 'How do you read this power aloud in English?'),
  leer_raiz: P('¿Cómo se lee esto en inglés?', 'How do you read this aloud in English?'),
  leer_cientifica: P('¿Cómo se lee este número en inglés?', 'How do you read this number aloud in English?'),
  escribir_potencia: P('Se lee así. ¿Cuál es la potencia?', 'This is how it is read. Which is the power?'),
  escribir_raiz: P('Se lee así. ¿Qué se escribe?', 'This is how it is read. What is written?'),
  escribir_cientifica: P('Se lee así. ¿Cuál es el número en notación científica?', 'This is how it is read. Which is the number in standard form?'),
  consigna: P('Es la consigna de un ejercicio. ¿Qué te piden?', 'This is the instruction of an exercise. What are you asked to do?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
/** Una notación con «^» para el texto sin HTML. */
const plano = h => h.replace(/<sup>/g, '^').replace(/<\/sup>/g, '');
/** La notación o la lectura que se ve arriba, en el idioma del alumno (la coma decimal cambia). */
const notacionDe = (it, idioma) => {
  if (it.instruccion.startsWith('leer_')) return `<p class="ecuacion">${FORMAS[it.forma].nota(it.tupla, idioma)}</p>`;
  if (it.instruccion.startsWith('escribir_')) return `<p class="texto-en" lang="en">${FORMAS[it.forma].lee(it.tupla)}</p>`;
  return it.notacion;
};
export const enunciado = (it, idioma) => `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${notacionDe(it, idioma)}`;
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Lo que se ve y se guarda de una opción. Las opciones en inglés llevan lang="en" (las lee el lector de pantalla en inglés). */
export const textoOpcion = (it, o, idioma = 'es') => {
  if (it.instruccion.startsWith('escribir_')) return plano(textoDeOpcion(it, o, idioma));
  if (it.instruccion.startsWith('leer_')) return textoDeOpcion(it, o, idioma);
  return plano(o.texto);
};
export const htmlOpcion = (it, o, esc, idioma = 'es') => {
  if (it.instruccion.startsWith('escribir_')) return textoDeOpcion(it, o, idioma);
  if (it.instruccion.startsWith('leer_')) return `<span lang="en">${esc(textoDeOpcion(it, o, idioma))}</span>`;
  if (it.instruccion === 'consigna') return o.texto;
  const enIngles = it.instruccion === 'palabra_es_en' || it.instruccion === 'completa';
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
  `<strong>to the power of</strong> une la base y el exponente (2⁵ es «two to the power of five»); <strong>the square root of</strong> es √; <strong>times</strong> es ·; <strong>point</strong> es la coma decimal; <strong>minus</strong> es −. Los números se leen palabra por palabra: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30.`,
  `<strong>to the power of</strong> joins the base and the index (2⁵ is “two to the power of five”); <strong>the square root of</strong> is √; <strong>times</strong> is ·; <strong>point</strong> is the decimal point; <strong>minus</strong> is −. Numbers are read word by word: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30.`,
);
export function explica2(it, { tt, idioma }) {
  const F = FORMAS[it.forma];
  const idi = idioma === 'en' ? 'en' : 'es';
  const buena = it.opciones[correctaDe(it)];
  return `<p>${tt(REGLAS_LECTURA)}</p>
    ${lista([
      `${tt(P('Se escribe', 'It is written'))}: ${cuenta(F.nota(it.tupla, idi))}`,
      `${tt(P('Se lee', 'It is read'))}: ${cuenta(en(F.lee(it.tupla)))}`,
    ])}
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(it.sentido === 'lee' ? en(F.lee(buena.tupla)) : F.nota(buena.tupla, idi))}.</p>`;
}

export function explica3(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const fin = /[.?]$/.test(buena.texto) ? '' : '.';
  return `<p>${tt(P('Las consignas usan pocas palabras; conviene conocerlas:', 'Instructions use few words; it is worth knowing them:'))}</p>
    <ul>
      <li>${en('work out')} = calcula; ${en('find')} = halla; ${en('write')} = escribe; ${en('put in order, smallest first')} = ordena de menor a mayor</li>
      <li>${en('as a single power')} = como una sola potencia; ${en('in standard form')} = en notación científica; ${en('as an ordinary number')} = como un número normal</li>
      <li>${en('square root')} = raíz cuadrada; ${en('estimate')} = estima; ${en('between two whole numbers')} = entre dos números enteros; ${en('brackets')} = paréntesis</li>
    </ul>
    <p>${tt(P('La consigna pide', 'In Spanish, the instruction says'))}: ${cuenta(buena.texto)}${fin}</p>`;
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
  'base-e-indice': P('Se lee primero la base y después el exponente: «two to the power of five» es 2⁵, no 5².', 'The base is read first and then the index: “two to the power of five” is 2⁵, not 5².'),
  'potencia-como-producto': P('«to the power of» es una potencia; «times» es un producto: 2³ = 2 · 2 · 2, no 2 · 3.', '“to the power of” is a power; “times” is a product: 2³ = 2 · 2 · 2, not 2 · 3.'),
  'raiz-como-cuadrado': P('«the square root of» es √; «squared» es elevar al cuadrado. Son operaciones inversas.', '“the square root of” is √; “squared” means raise to the power 2. They are inverse operations.'),
  'signo-del-exponente': P('«minus» delante del exponente es un exponente negativo; si no aparece, es positivo.', '“minus” before the index is a negative index; if it does not appear, it is positive.'),
  'otro-numero': P('Lee cada número con atención, palabra por palabra.', 'Read each number carefully, word by word.'),
  'teen-ty': P('-teen es de 13 a 19 (fourteen = 14) y -ty son las decenas (forty = 40).', '-teen is 13 to 19 (fourteen = 14) and -ty are the tens (forty = 40).'),
  'cifras-cambiadas': P('Las cifras se dicen en el mismo orden en que se escriben: 35 es thirty-five; 4,5 es «four point five».', 'Digits are said in the order they are written: 35 is thirty-five; 4.5 is “four point five”.'),
  'numero-delante-e-indice': P('Primero se dice el número de delante (con su «point») y después «times ten to the power of» y el exponente.', 'First you say the front number (with its “point”), then “times ten to the power of” and the index.'),
  'consigna-confundida': P('Busca el verbo de la consigna (work out, find, write, estimate…) y lo que se pide (single power, standard form…).', 'Look for the verb of the instruction (work out, find, write, estimate…) and what is asked (single power, standard form…).'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('Léelo', 'Read it'), detalle: P('Potencias, raíces y notación científica en inglés', 'Powers, roots and standard form in English') },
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
        ${ejemplo('power = la potencia', 'base = la base', 'index = el exponente')}`,
      `<p>These are the words of the topic in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('power = la potencia', 'base = la base', 'index = el exponente')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En inglés, una potencia, una raíz o un número en notación científica se leen como una frase: ${REGLAS_LECTURA.es}</p>
        ${ejemplo('3,2 · 10⁵', 'three point two times ten to the power of five')}`,
      `<p>In English, a power, a root or a number in standard form is read like a sentence: ${REGLAS_LECTURA.en}</p>
        ${ejemplo('3.2 · 10⁵', 'three point two times ten to the power of five')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Los exámenes dan las consignas en inglés. Fíjate en el verbo y en lo que se pide.</p>
        ${ejemplo('Work out 2⁴.', 'Calcula 2⁴.')}`,
      `<p>Exams give the instructions in English. Look at the verb and at what is asked.</p>
        ${ejemplo('Work out 2⁴.', 'Calcula 2⁴.')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('In 2⁵, the number 5 is the ___.', 'index (el exponente)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('In 2⁵, the number 5 is the ___.', 'index')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { MENOS };
