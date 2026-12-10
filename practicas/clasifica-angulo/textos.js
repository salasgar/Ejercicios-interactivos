// Los textos de «Clasifica el ángulo» (PU2, tarea 258): enunciados, introducciones, explicaciones del botón
// «No lo sé» y feedback de cada fallo, en español y en inglés (inglés sencillo).

import { angulo, NOMBRES_ANGULO } from '../_comun/geometria.js';
import { CLASES, claseDe, letraDe } from './logica.js';

const L = (es, en) => ({ es, en });
const ALT = L('Un ángulo, sin su medida.', 'An angle, without its size.');
const lista = (pasos, antes = '') => `${antes}<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
// En inglés, «right» suelto es «correcto»: en las frases va con su sustantivo y su artículo.
const SIN_ARTICULO = { agudo: 'acute angle', recto: 'right angle', obtuso: 'obtuse angle', llano: 'straight angle', completo: 'full turn' };
const CON_ARTICULO = { agudo: 'an acute angle', recto: 'a right angle', obtuso: 'an obtuse angle', llano: 'a straight angle', completo: 'a full turn' };
const nombre = (c, idioma) => (idioma === 'es' ? NOMBRES_ANGULO[c].es : CON_ARTICULO[c]);
const fuerte = (c, idioma) => `<strong>${nombre(c, idioma)}</strong>`;

const cierre = (clase, idioma) => `<p>${idioma === 'es' ? 'La respuesta es' : 'The answer is'} ${fuerte(clase, idioma)}.</p>`;

export const CASILLA = Object.freeze({
  agudo: L('Agudo', 'Acute'), recto: L('Recto', 'Right'), obtuso: L('Obtuso', 'Obtuse'),
  llano: L('Llano', 'Straight'), completo: L('Completo', 'Full turn'),
});

const REGLAS = L(
  'Agudo: menos de 90°. Recto: justo 90°. Obtuso: entre 90° y 180°. Llano: justo 180° (media vuelta). Completo: 360° (una vuelta).',
  'Acute: less than 90°. Right: exactly 90°. Obtuse: between 90° and 180°. Straight: exactly 180° (half a turn). Full turn: 360° (a whole turn).');

/** La figura de un ángulo del ítem, con su medida o sin ella. */
export function figura(a, idioma, conValor, anchoMax = 240) {
  return angulo({ grados: a.g, giro: a.giro, brazos: a.brazos, rotulo: conValor ? true : null, idioma, anchoMax, alt: ALT }).svg;
}

/** Ejercicio 3 con valores: el rótulo va fuera del dibujo, en HTML, para que tenga el mismo cuerpo de letra en las cuatro figuras. */
const figuraSinRotulo = (a, idioma, anchoMax) => angulo({ grados: a.g, giro: a.giro, brazos: a.brazos, rotulo: null, idioma, anchoMax, alt: ALT }).svg;

// ─── Ejercicio 1: por su medida ───────────────────────────────────────────────

const FRASES = [L('Un ángulo mide {g}°.', 'An angle measures {g}°.'), L('El ángulo que hemos dibujado es de {g}°.', 'The angle we drew is {g}°.')];

export function enunciadoMedida(item, idioma) {
  const pregunta = idioma === 'es' ? '¿Cómo es este ángulo?' : 'What kind of angle is it?';
  const dato = item.forma === 'numero'
    ? `<p class="angulo-numero">${item.g}°</p>`
    : `<p class="enunciado">${FRASES[item.frase][idioma].replace('{g}', item.g)}</p>`;
  return `${dato}<p class="instruccion">${pregunta}</p>`;
}

function conclusionMedida(item, idioma) {
  const g = item.g, es = idioma === 'es';
  switch (item.clase) {
    case 'agudo': return es ? `${g}° es menos de 90° (le faltan ${90 - g}° para llegar): es ${fuerte('agudo', idioma)}.`
      : `${g}° is less than 90° (it needs ${90 - g}° more to get there): it is ${fuerte('agudo', idioma)}.`;
    case 'recto': return es ? `${g}° es justo 90°: es ${fuerte('recto', idioma)}.` : `${g}° is exactly 90°: it is ${fuerte('recto', idioma)}.`;
    case 'obtuso': return es ? `${g}° está entre 90° y 180° (pasa de 90° en ${g - 90}° y le faltan ${180 - g}° para 180°): es ${fuerte('obtuso', idioma)}.`
      : `${g}° is between 90° and 180° (it is ${g - 90}° over 90° and ${180 - g}° short of 180°): it is ${fuerte('obtuso', idioma)}.`;
    case 'llano': return es ? `${g}° es justo media vuelta: es ${fuerte('llano', idioma)}, no obtuso.`
      : `${g}° is exactly half a turn: it is ${fuerte('llano', idioma)}, not obtuse.`;
    default: return es ? `${g}° es una vuelta entera: es ${fuerte('completo', idioma)}, no llano.`
      : `${g}° is a whole turn: it is ${fuerte('completo', idioma)}, not straight.`;
  }
}

export function explicaMedida(item, idioma) {
  const es = idioma === 'es';
  return lista([
    es ? `Compara ${item.g}° con 90° y con 180°.` : `Compare ${item.g}° with 90° and with 180°.`,
    conclusionMedida(item, idioma),
  ], `<p class="pequeno">${REGLAS[idioma]}</p>`) + cierre(item.clase, idioma);
}

export function feedbackMedida(item, elegida, idioma) {
  const dicho = idioma === 'es' ? `No es ${nombre(elegida, idioma)}.` : `It is not ${nombre(elegida, idioma)}.`;
  return `<p>${dicho}</p>${explicaMedida(item, idioma)}`;
}

// ─── Ejercicio 2: en la figura ────────────────────────────────────────────────

export function enunciadoFigura(item, idioma) {
  return `<div class="angulo-figura">${figura(item, idioma, false, 260)}</div>
    <p class="instruccion">${idioma === 'es' ? '¿Cómo es este ángulo?' : 'What kind of angle is it?'}</p>`;
}

const CONCLUSION_FIGURA = {
  agudo: L('Se abre menos que la esquina de una hoja (menos de 90°): es {c}.', 'It opens less than the corner of a sheet of paper (less than 90°): it is {c}.'),
  recto: L('Lleva el cuadradito: son 90° justos, como la esquina de una hoja: es {c}.', 'It has the little square: exactly 90°, like the corner of a sheet of paper: it is {c}.'),
  obtuso: L('Se abre más que la esquina de una hoja, pero no llega a ser una línea recta (entre 90° y 180°): es {c}.',
    'It opens more than the corner of a sheet of paper, but it is not a straight line (between 90° and 180°): it is {c}.'),
  llano: L('Sus dos lados forman una línea recta: es media vuelta, 180°: es {c}.', 'Its two arms make a straight line: half a turn, 180°: it is {c}.'),
  completo: L('Los dos lados vuelven a coincidir después de dar una vuelta entera, 360°: es {c}.',
    'The two arms meet again after a whole turn, 360°: it is {c}.'),
};

export function explicaFigura(item, idioma) {
  const es = idioma === 'es';
  return lista([
    es ? 'Compara lo que se abre con la esquina de una hoja (un ángulo recto).' : 'Compare how much it opens with the corner of a sheet of paper (a right angle).',
    CONCLUSION_FIGURA[item.clase][idioma].replace('{c}', fuerte(item.clase, idioma)),
  ], `<p class="pequeno">${REGLAS[idioma]}</p>`) + cierre(item.clase, idioma);
}

export function feedbackFigura(item, elegida, idioma) {
  const dicho = idioma === 'es' ? `No es ${nombre(elegida, idioma)}.` : `It is not ${nombre(elegida, idioma)}.`;
  return `<p>${dicho}</p>${explicaFigura(item, idioma)}`;
}

// ─── Ejercicio 3: ¿cuál es…? ──────────────────────────────────────────────────

export const preguntaCual = (item, idioma) => `<p class="instruccion">${idioma === 'es'
  ? `¿Cuál de estos ángulos es ${fuerte(item.pedido, idioma)}?` : `Which of these is ${fuerte(item.pedido, idioma)}?`}</p>`;

/** El ángulo i con su letra de pie. */
export const opcionCual = (item, i, idioma) =>
  `<span class="opcion-angulo">${figuraSinRotulo(item.angulos[i], idioma, 170)}${item.conValor ? `<span class="valor-angulo">${item.angulos[i].g}°</span>` : ''}<span class="letra-angulo">${letraDe(i)}</span></span>`;

export function enunciadoCual(item, idioma) {
  return `${preguntaCual(item, idioma)}<div class="angulos-fila">${item.angulos.map((_, i) => opcionCual(item, i, idioma)).join('')}</div>`;
}

const REGLA_CLASE = {
  agudo: L('mide menos de 90°', 'it is less than 90°'), recto: L('mide justo 90°', 'it is exactly 90°'),
  obtuso: L('mide entre 90° y 180°', 'it is between 90° and 180°'), llano: L('mide justo 180°, media vuelta', 'it is exactly 180°, half a turn'),
};
const REGLA_FIGURA = {
  agudo: L('se abre menos que la esquina de una hoja', 'opens less than the corner of a sheet of paper'),
  recto: L('lleva el cuadradito: es como la esquina de una hoja', 'has the little square: it is like the corner of a sheet of paper'),
  obtuso: L('se abre más que la esquina de una hoja, sin llegar a una línea recta', 'opens more than the corner of a sheet of paper, but is not a straight line'),
  llano: L('tiene los dos lados en línea recta, media vuelta', 'has its two arms in a straight line, half a turn'),
};

export function explicaCual(item, idioma) {
  const es = idioma === 'es', a = item.angulos[item.correcta];
  const donde = item.conValor
    ? (es ? `El <strong>${letraDe(item.correcta)}</strong> mide ${a.g}°: ${REGLA_CLASE[item.pedido].es}.` : `<strong>${letraDe(item.correcta)}</strong> measures ${a.g}°: ${REGLA_CLASE[item.pedido].en}.`)
    : (es ? `El <strong>${letraDe(item.correcta)}</strong> ${REGLA_FIGURA[item.pedido].es}.` : `<strong>${letraDe(item.correcta)}</strong> ${REGLA_FIGURA[item.pedido].en}.`);
  return lista([
    es ? `Busca el ángulo ${fuerte(item.pedido, idioma)}: ${REGLA_CLASE[item.pedido].es}.` : `Look for ${fuerte(item.pedido, idioma)}: ${REGLA_CLASE[item.pedido].en}.`,
    donde,
  ]) + `<p>${es ? 'La respuesta es el' : 'The answer is'} <strong>${letraDe(item.correcta)}</strong>.</p>`;
}

export function feedbackCual(item, elegida, idioma) {
  const c = claseDe(item.angulos[elegida].g), n = nombre(c, idioma);
  const dicho = idioma === 'es' ? `El <strong>${letraDe(elegida)}</strong> es ${n}, no ${nombre(item.pedido, 'es')}.`
    : `<strong>${letraDe(elegida)}</strong> is ${n}, not ${nombre(item.pedido, 'en')}.`;
  return `<p>${dicho}</p>${explicaCual(item, idioma)}`;
}

// ─── Nombres e introducciones ─────────────────────────────────────────────────

const CUADRO_REGLAS = {
  es: `<h2>Cómo se hace</h2>
    <p>Los ángulos se clasifican por lo que miden, y hay cinco clases:</p>
    <ul><li><strong>agudo</strong>: menos de 90°;</li><li><strong>recto</strong>: justo 90° (la esquina de una hoja);</li><li><strong>obtuso</strong>: entre 90° y 180°;</li><li><strong>llano</strong>: justo 180° (media vuelta, una línea recta);</li><li><strong>completo</strong>: 360° (una vuelta entera).</li></ul>
    <p>Cuidado con los justos: 90° es recto (no agudo ni obtuso) y 180° es llano (no obtuso).</p>`,
  en: `<h2>How it works</h2>
    <p>Angles are sorted by their size, and there are five kinds:</p>
    <ul><li><strong>acute</strong>: less than 90°;</li><li><strong>right</strong>: exactly 90° (the corner of a sheet of paper);</li><li><strong>obtuse</strong>: between 90° and 180°;</li><li><strong>straight</strong>: exactly 180° (half a turn, a straight line);</li><li><strong>full turn</strong>: 360° (a whole turn).</li></ul>
    <p>Be careful with the exact ones: 90° is right (not acute or obtuse) and 180° is straight (not obtuse).</p>`,
};
const intro = (es, en) => L(`${CUADRO_REGLAS.es}<p>${es}</p>`, `${CUADRO_REGLAS.en}<p>${en}</p>`);

export const TX = {
  medida: {
    nombre: L('Por su medida', 'By its size'),
    detalle: L('Dado un número de grados, ¿qué clase de ángulo es?', 'Given a number of degrees, what kind of angle is it?'),
    introduccion: intro('Lee los grados y elige una de las cinco casillas.', 'Read the degrees and choose one of the five boxes.'),
  },
  figura: {
    nombre: L('En la figura', 'In the picture'),
    detalle: L('Mira el dibujo y clasifica el ángulo', 'Look at the drawing and sort the angle'),
    introduccion: intro('Mira cuánto se abre el ángulo, compáralo con la esquina de una hoja y elige una casilla.',
      'Look at how much the angle opens, compare it with the corner of a sheet of paper and choose a box.'),
  },
  cual: {
    nombre: L('¿Cuál es…?', 'Which one is…?'),
    detalle: L('Entre cuatro ángulos, encuentra el que te piden', 'Among four angles, find the one you are asked for'),
    introduccion: intro('Hay cuatro ángulos, A, B, C y D, y solo uno es de la clase que te piden. Toca el que sea.',
      'There are four angles, A, B, C and D, and only one is the kind you are asked for. Tap it.'),
  },
};

export { CLASES };
