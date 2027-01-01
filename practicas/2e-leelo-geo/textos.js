// Textos de «Léelo en inglés» (geometría plana) de 2.º (ficha 72 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su respuesta.

import { ERRORES_LEELO, terminoDe, glosaDe, correctaDe, figura } from './logica.js';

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
  frase_en_es: P('¿Cuál es la traducción al español?', 'Which one is the translation into Spanish?'),
  frase_es_en: P('¿Cuál es la traducción al inglés?', 'Which one is the translation into English?'),
  figura_lado: P('En la figura, ¿cómo se llama en inglés el lado marcado con x?', 'In the figure, what is the side marked x called?'),
  figura_semejantes: P('Mira los dos triángulos. ¿Qué palabra en inglés los describe?', 'Look at the two triangles. Which word describes them?'),
  figura_razon: P('Cada lado del triángulo A′B′C′ es la medida del lado correspondiente de ABC multiplicada por un mismo número. ¿Cómo se llama ese número en inglés?', 'Each side of triangle A′B′C′ is the matching side of ABC multiplied by the same number. What is that number called?'),
  completa: P('Completa la frase con la palabra correcta.', 'Complete the sentence with the right word.'),
};
export const enunciado = (it, idioma) => {
  const fig = it.instruccion.startsWith('figura_') ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : '';
  return `<p class="problema">${INSTRUCCIONES[it.instruccion][idioma]}</p>${it.notacion ?? ''}${fig}`;
};
export const enunciadoDe = { 1: enunciado, 2: enunciado, 3: enunciado, 4: enunciado };

/** Las opciones en inglés llevan lang="en". */
export const htmlOpcion = (it, o, esc) => {
  const enIngles = ['palabra_es_en', 'frase_es_en', 'completa'].includes(it.instruccion) || it.instruccion.startsWith('figura_');
  return enIngles ? `<span lang="en">${esc(o.texto)}</span>` : esc(o.texto);
};

// --- Explicaciones ------------------------------------------------------------------------------------------------------------

export function explica1(it, { tt }) {
  const filas = it.opciones.map(o => { const t = terminoDe(o.id); return `<li>${en(escapar(t.en))}: ${escapar(t.es)}</li>`; }).join('');
  const buena = terminoDe(it.termino);
  return `<p>${tt(P('Los cuatro términos de esta pregunta:', 'The four terms of this question:'))}</p><ul>${filas}</ul>
    <p>${en(escapar(buena.en))} = ${cuenta(escapar(buena.es))}.</p>`;
}

const GLOSARIO_FRASE = {
  medida: P(
    'side = lado · perimeter = perímetro · area = área · diagonal = diagonal · hypotenuse = hipotenusa · leg = cateto · length = largo · width = ancho · radius = radio · diameter = diámetro · circumference = longitud de la circunferencia',
    'side · perimeter · area · diagonal · hypotenuse · leg · length · width · radius · diameter · circumference (each one in Spanish: lado, perímetro, área, diagonal, hipotenusa, cateto, largo, ancho, radio, diámetro, circunferencia)',
  ),
  semejanza: P(
    'similar = semejante · scale factor = razón de semejanza · congruent = congruente · perimeter = perímetro · area = área · times = veces',
    'similar · scale factor · congruent · perimeter · area · times (in Spanish: semejante, razón de semejanza, congruente, perímetro, área, veces)',
  ),
  movimiento: P(
    'translation = traslación · reflection = simetría · rotation = giro · clockwise = en el sentido de las agujas del reloj · anticlockwise = en sentido contrario · about the origin = con centro en el origen · right/left/up/down = derecha/izquierda/arriba/abajo',
    'translation · reflection · rotation · clockwise · anticlockwise · about the origin · right/left/up/down (in Spanish: traslación, simetría, giro, en el sentido de las agujas del reloj, en sentido contrario, con centro en el origen, derecha/izquierda/arriba/abajo)',
  ),
};
export function explica2(it, { tt }) {
  const buena = it.opciones[correctaDe(it)];
  const ingles = it.sentido === 'en_es' ? it.enunciadoTexto : buena.texto;
  const espanol = it.sentido === 'en_es' ? buena.texto : it.enunciadoTexto;
  return `<p>${tt(GLOSARIO_FRASE[it.situacion === 'movimiento' ? 'movimiento' : it.situacion === 'semejanza' ? 'semejanza' : 'medida'])}</p>
    ${lista([
      `${tt(P('En inglés', 'In English'))}: ${cuenta(en(escapar(ingles)))}`,
      `${tt(P('En español', 'In Spanish'))}: ${cuenta(escapar(espanol))}`,
    ])}
    <p>${tt(P('La traducción buena es', 'The right translation is'))} ${cuenta(it.sentido === 'en_es' ? escapar(buena.texto) : en(escapar(buena.texto)))}</p>`;
}

export function explica3(it, { tt }) {
  const d = it.datos;
  let cuerpo;
  if (it.tipo === 'lado') {
    const v = d[d.x];
    cuerpo = d.x === 'c'
      ? P(`En un triángulo rectángulo, el lado opuesto al ángulo recto es la <strong>hypotenuse</strong> y es el más largo. Aquí x mide ${v} cm, más que los otros dos (${d.a} cm y ${d.b} cm): es la hipotenusa.`,
        `In a right-angled triangle, the side opposite the right angle is the <strong>hypotenuse</strong> and it is the longest. Here x is ${v} cm, longer than the other two (${d.a} cm and ${d.b} cm): it is the hypotenuse.`)
      : P(`En un triángulo rectángulo, los dos lados que forman el ángulo recto son los <strong>legs</strong> (catetos). Aquí x mide ${v} cm y es uno de los dos lados que se juntan en el ángulo recto; la hipotenusa mide ${d.c} cm.`,
        `In a right-angled triangle, the two sides that make the right angle are the <strong>legs</strong>. Here x is ${v} cm and it is one of the two sides that meet at the right angle; the hypotenuse is ${d.c} cm.`);
  } else if (it.tipo === 'semejantes') {
    cuerpo = P('Los dos triángulos tienen la misma forma y distinto tamaño: son <strong>similar</strong> (semejantes). <em>Congruent</em> significaría la misma forma y el mismo tamaño.',
      'The two triangles have the same shape and different sizes: they are <strong>similar</strong>. <em>Congruent</em> would mean the same shape and the same size.');
  } else {
    cuerpo = P(`Los lados de ABC son ${d.lados.join(' cm, ')} cm y los de A′B′C′ son ${d.lados.map(l => l * d.k).join(' cm, ')} cm: cada lado se multiplica por ${d.k}. Ese número es el <strong>scale factor</strong> (la razón de semejanza).`,
      `The sides of ABC are ${d.lados.join(' cm, ')} cm and the sides of A′B′C′ are ${d.lados.map(l => l * d.k).join(' cm, ')} cm: every side is multiplied by ${d.k}. That number is the <strong>scale factor</strong>.`);
  }
  return `<p>${tt(cuerpo)}</p>
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(en(escapar(it.ok)))}.</p>`;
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
  'otra-magnitud': P('Fíjate en la palabra clave: side (lado), perimeter (perímetro), area (área), diagonal, radius (radio)… cada una es una medida distinta, y el área va en cm².', 'Look at the key word: side, perimeter, area, diagonal, radius… each one is a different measure, and the area is in cm².'),
  'otro-numero': P('Lee cada número con atención: sale igual en las dos lenguas.', 'Read each number carefully: it is the same in both languages.'),
  'otro-movimiento': P('translation es trasladar (deslizar), reflection es dar la vuelta respecto a un eje y rotation es girar alrededor de un punto.', 'translation slides, reflection flips over a line and rotation turns about a point.'),
  'otro-desplazamiento': P('En la traslación, mira el orden (primero right/left y luego up/down) y la dirección de cada número.', 'In a translation, look at the order (first right/left and then up/down) and the direction of each number.'),
  'otro-giro': P('Mira el ángulo (90° o 180°) y si dice clockwise (como las agujas del reloj) o anticlockwise (al revés).', 'Look at the angle (90° or 180°) and whether it says clockwise or anticlockwise.'),
  'otro-eje': P('x-axis es el eje horizontal (eje X) e y-axis es el vertical (eje Y).', 'The x-axis is the horizontal one and the y-axis is the vertical one.'),
  'semejante-congruente': P('similar es la misma forma y distinto tamaño; congruent es la misma forma y el mismo tamaño.', 'similar is the same shape and a different size; congruent is the same shape and the same size.'),
  'hipotenusa-cateto': P('La hypotenuse es el lado opuesto al ángulo recto (el más largo); los legs son los dos que forman el ángulo recto.', 'The hypotenuse is the side opposite the right angle (the longest); the legs are the two that make the right angle.'),
  'palabra-que-no-encaja': P('Lee la frase entera: solo una palabra tiene sentido en el hueco.', 'Read the whole sentence: only one word makes sense in the gap.'),
};
export const pistaDe = error => PISTAS[error] ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('La palabra', 'The word'), detalle: P('Un término del tema y su significado', 'A term of the topic and its meaning') },
    { nombre: P('La frase', 'The sentence'), detalle: P('Medidas y movimientos traducidos', 'Measures and transformations translated') },
    { nombre: P('La figura', 'The figure'), detalle: P('Cómo se llama en inglés lo que ves', 'What you see, in English') },
    { nombre: P('Completa', 'Complete'), detalle: P('Una frase del tema con un hueco', 'A sentence of the topic with a gap') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Estas son las palabras de la geometría en inglés. Elige el significado (o la palabra) que corresponde.</p>
        ${ejemplo('hypotenuse = la hipotenusa', 'scale factor = la razón de semejanza', 'reflection = la simetría axial')}`,
      `<p>These are the words of geometry in English. Choose the meaning (or the word) that matches.</p>
        ${ejemplo('hypotenuse = la hipotenusa', 'scale factor = la razón de semejanza', 'reflection = la simetría axial')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Traduce frases sobre medidas y movimientos. Fíjate en la palabra clave (<em>perimeter</em>, <em>area</em>, <em>side</em>, <em>translation</em>…) y en los números.</p>
        ${ejemplo('The perimeter of the square is 24 cm.', 'El perímetro del cuadrado es de 24 cm.')}`,
      `<p>Translate sentences about measures and transformations. Look at the key word (<em>perimeter</em>, <em>area</em>, <em>side</em>, <em>translation</em>…) and at the numbers.</p>
        ${ejemplo('The perimeter of the square is 24 cm.', 'El perímetro del cuadrado es de 24 cm.')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Mira la figura y elige la palabra en inglés que corresponde a lo que ves.</p>
        ${ejemplo('El lado opuesto al ángulo recto = hypotenuse')}`,
      `<p>Look at the figure and choose the English word for what you see.</p>
        ${ejemplo('The side opposite the right angle = hypotenuse')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Lee la frase entera en inglés y elige la palabra que tiene sentido en el hueco.</p>
        ${ejemplo('The ___ of a shape is the distance all the way round its sides.', 'perimeter (perímetro)')}`,
      `<p>Read the whole sentence in English and choose the word that makes sense in the gap.</p>
        ${ejemplo('The ___ of a shape is the distance all the way round its sides.', 'perimeter')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
