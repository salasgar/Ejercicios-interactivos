// «Elementos de la circunferencia»: textos propios, siempre { es, en }. Inglés sencillo (centre, radius, diameter,
// chord, arc, circumference, circle). Las figuras son de `geometria.js` (nunca un SVG escrito aquí).

import { circulo } from '../_comun/geometria.js';
import {
  nombreDe, NOMBRES_PARTE, angulosQue, elementosQue, angulosFigura, elementosFigura, fraseDe, etiquetas,
} from './logica.js';

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const cuenta = c => `<span class="cuenta">${c}</span>`;
const art = (e, idioma) => (idioma === 'es' ? `${e === 'arco' || e === 'centro' ? 'un' : e === 'cuerda' ? 'una' : 'un'} ${nombreDe(e, 'es')}`
  : `${/^[aeiou]/.test(nombreDe(e, 'en')) ? 'an' : 'a'} ${nombreDe(e, 'en')}`);

export const TX = {
  que: {
    nombre: { es: '¿Qué es lo resaltado?', en: 'What is highlighted?' },
    detalle: { es: 'Centro, radio, diámetro, cuerda o arco', en: 'Centre, radius, diameter, chord or arc' },
    instruccion: { es: '¿Cómo se llama lo que está resaltado?', en: 'What is the highlighted part called?' },
  },
  cual: {
    nombre: { es: '¿Circunferencia o círculo?', en: 'Circumference or circle?' },
    detalle: { es: 'La línea y la superficie no son lo mismo', en: 'The line and the surface are not the same' },
    figura: { es: '¿Qué está resaltado?', en: 'What is highlighted?' },
    frase: { es: '¿De qué hablamos?', en: 'What are we talking about?' },
  },
  elige: {
    nombre: { es: 'Elige en la figura', en: 'Pick it in the picture' },
    detalle: { es: 'Encuentra el elemento que te piden', en: 'Find the part you are asked for' },
  },
};

/** Qué es cada elemento, en una frase (la definición que se repite en las explicaciones). */
export const DEFINICION = {
  centro: { es: 'el punto del medio, a la misma distancia de todos los puntos de la circunferencia', en: 'the point in the middle, at the same distance from every point of the circumference' },
  radio: { es: 'un segmento que va del centro a un punto de la circunferencia', en: 'a segment from the centre to a point of the circumference' },
  diametro: { es: 'un segmento que une dos puntos de la circunferencia pasando por el centro', en: 'a segment joining two points of the circumference through the centre' },
  cuerda: { es: 'un segmento que une dos puntos de la circunferencia', en: 'a segment joining two points of the circumference' },
  arco: { es: 'un trozo de la circunferencia', en: 'a piece of the circumference' },
};
const NO_ES = {
  'senuelo-interior': { es: 'va del centro a un punto de dentro: no llega a la circunferencia, así que no es un radio', en: 'goes from the centre to a point inside: it does not reach the circumference, so it is not a radius' },
  'senuelo-centro': { es: 'pasa por el centro pero no llega a la circunferencia por ninguno de los dos lados: no es un diámetro ni una cuerda', en: 'goes through the centre but does not reach the circumference at either end: it is not a diameter or a chord' },
};

const ALT = { es: 'Circunferencia con una parte resaltada en color y más gruesa.', en: 'A circle with one part highlighted in colour and thicker.' };
// El arco solo se nombra si está dibujado (el ej. 3 no siempre lo lleva).
const alt3 = elementos => (elementos.includes('arco')
  ? { es: 'Circunferencia con su centro O, varios segmentos y un arco, cada punto con su letra.', en: 'A circle with its centre O, several segments and an arc, each point with its letter.' }
  : { es: 'Circunferencia con su centro O y varios segmentos, cada punto con su letra.', en: 'A circle with its centre O and several segments, each point with its letter.' });
const mayuscula = t => t.charAt(0).toUpperCase() + t.slice(1);

export const figuraHtml = svg => `<div class="figura-geo">${svg}</div>`;

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

export function figuraQue(it, idioma) {
  return circulo({
    elementos: elementosQue(it), resaltado: it.elemento, angulos: angulosQue(it), distanciaCuerda: it.distancia ?? 0.6,
    idioma, alt: ALT,
  }).svg;
}
export const enunciadoQue = (it, idioma) => `${figuraHtml(figuraQue(it, idioma))}<p class="instruccion instruccion--enunciado">${TX.que.instruccion[idioma]}</p>`;

const ARTICULO = { centro: 'El', radio: 'El', diametro: 'El', cuerda: 'La', arco: 'El' };
/** «El radio es un segmento…» / «The radius is a segment…»: la definición como frase entera, con mayúscula. */
const frase = (e, idioma) => (idioma === 'es'
  ? `${ARTICULO[e]} ${nombreDe(e, 'es')} es ${DEFINICION[e].es}${e === 'cuerda' ? ', sin pasar por el centro' : ''}.`
  : `The ${nombreDe(e, 'en')} is ${DEFINICION[e].en}${e === 'cuerda' ? ', not through the centre' : ''}.`);

export function explicaQue(it, idioma) {
  const es = idioma === 'es';
  const e = it.elemento;
  const pasos = [
    es ? `Fíjate en lo resaltado: ${e === 'arco' ? 'es un trozo de la circunferencia' : e === 'centro' ? 'es el punto del medio' : 'es un segmento'}.`
      : `Look at the highlighted part: ${e === 'arco' ? 'it is a piece of the circumference' : e === 'centro' ? 'it is the point in the middle' : 'it is a segment'}.`,
    frase(e, idioma),
  ];
  return `${figuraHtml(figuraQue(it, idioma))}${lista(pasos)}${respuesta(nombreDe(e, idioma), idioma)}`;
}
export function feedbackQue(it, elegido, idioma) {
  const es = idioma === 'es';
  const mal = nombreDe(elegido, idioma);
  const motivo = `${frase(elegido, idioma)} ${es ? 'Lo resaltado no es eso.' : 'The highlighted part is not that.'}`;
  return `${es ? `Has elegido ${mal}. ` : `You picked ${mal}. `}${motivo} ${explicaQue(it, idioma)}`;
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

export function figuraCual(it, idioma) {
  return circulo({
    elementos: elementosFigura(it), resaltado: it.parte, angulos: angulosFigura(it), idioma,
    alt: { es: 'Una figura redonda con una parte resaltada en color.', en: 'A round shape with one part highlighted in colour.' },
  }).svg;
}
export const enunciadoCual = (it, idioma) => (it.tipo === 'figura'
  ? `${figuraHtml(figuraCual(it, idioma))}<p class="instruccion instruccion--enunciado">${TX.cual.figura[idioma]}</p>`
  : `<p class="instruccion instruccion--enunciado">${TX.cual.frase[idioma]}</p><p class="frase-grande">${fraseDe(it)[idioma]}</p>`);

const DEF_PARTE = {
  circunferencia: { es: 'la línea del borde (todos los puntos a la misma distancia del centro)', en: 'the line round the edge (all the points at the same distance from the centre)' },
  circulo: { es: 'la superficie: la circunferencia y todo lo de dentro', en: 'the surface: the circumference and everything inside it' },
};
export function explicaCual(it, idioma) {
  const es = idioma === 'es';
  const nombre = NOMBRES_PARTE[idioma][it.parte];
  const pasos = [
    es ? `La circunferencia es ${DEF_PARTE.circunferencia.es}.` : `The circumference is ${DEF_PARTE.circunferencia.en}.`,
    es ? `El círculo es ${DEF_PARTE.circulo.es}.` : `The circle is ${DEF_PARTE.circulo.en}.`,
    it.parte === 'circunferencia'
      ? (es ? 'Aquí solo se habla de una línea, sin lo de dentro.' : 'Here we only talk about a line, not what is inside.')
      : (es ? 'Aquí se habla de la superficie, con lo de dentro.' : 'Here we talk about the surface, with what is inside.'),
  ];
  return `${it.tipo === 'figura' ? figuraHtml(figuraCual(it, idioma)) : ''}${lista(pasos)}${respuesta(nombre, idioma)}`;
}
export function feedbackCual(it, elegida, idioma) {
  const es = idioma === 'es';
  const mal = NOMBRES_PARTE[idioma][elegida];
  // Sin la definición de lo elegido: la explicación de debajo empieza justo por ella (salía dos veces seguidas).
  return `${es ? `Has elegido ${mal}. ` : `You picked ${mal}. `}${explicaCual(it, idioma)}`;
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

export function figuraElige(it, idioma) {
  return circulo({ elementos: ['centro', ...it.elementos], letras: true, angulos: it.angulos, distanciaCuerda: it.distancia, idioma, alt: alt3(it.elementos) }).svg;
}
export const enunciadoElige = (it, idioma) => `${figuraHtml(figuraElige(it, idioma))}<p class="instruccion instruccion--enunciado">${idioma === 'es'
  ? `¿Cuál de ellos es ${it.pregunta === 'cuerda' ? 'una cuerda' : `un ${nombreDe(it.pregunta, 'es')}`}?`
  : `Which of them is ${art(it.pregunta, 'en')}?`}</p>`;

export function explicaElige(it, idioma) {
  const es = idioma === 'es';
  const etq = etiquetas(it, idioma);
  const q = it.pregunta;
  const pasos = [
    es ? `${mayuscula(nombreDe(q, 'es'))}: ${DEFINICION[q].es}${q === 'cuerda' ? ' (un diámetro también lo es, pero aquí no hay)' : ''}.`
      : `${mayuscula(nombreDe(q, 'en'))}: ${DEFINICION[q].en}.`,
    es ? `Mira cada uno: ${it.elementos.map((e, i) => `${etq[i]} es ${QUE_ES[e].es}`).join('; ')}.`
      : `Check each one: ${it.elementos.map((e, i) => `${etq[i]} is ${QUE_ES[e].en}`).join('; ')}.`,
  ];
  return `${figuraHtml(figuraElige(it, idioma))}${lista(pasos)}${respuesta(etq[it.buena], idioma)}`;
}
const QUE_ES = {
  radio: { es: 'un radio', en: 'a radius' }, diametro: { es: 'un diámetro', en: 'a diameter' }, cuerda: { es: 'una cuerda', en: 'a chord' },
  arco: { es: 'un arco', en: 'an arc' },
  'senuelo-interior': { es: 'un segmento que no llega a la circunferencia', en: 'a segment that does not reach the circumference' },
  'senuelo-centro': { es: 'un segmento que no llega a la circunferencia por ninguno de los dos lados', en: 'a segment that does not reach the circumference at either end' },
};
export function feedbackElige(it, elegida, idioma) {
  const es = idioma === 'es';
  const etq = etiquetas(it, idioma);
  const e = it.elementos[elegida];
  const motivo = NO_ES[e]
    ? (es ? `${etq[elegida]} ${NO_ES[e].es}.` : `${etq[elegida]} ${NO_ES[e].en}.`)
    : (es ? `${etq[elegida]} es ${QUE_ES[e].es}, no ${it.pregunta === 'cuerda' ? 'una cuerda' : `un ${nombreDe(it.pregunta, 'es')}`}.` : `${etq[elegida]} is ${QUE_ES[e].en}, not ${art(it.pregunta, 'en')}.`);
  return `${es ? `Has elegido ${etq[elegida]}: ` : `You picked ${etq[elegida]}: `}${motivo} ${explicaElige(it, idioma)}`;
}

// ─── Introducciones ────────────────────────────────────────────────────────────

const TODO = idioma => circulo({ elementos: ['centro', 'radio', 'diametro', 'cuerda', 'arco'], letras: true, idioma,
  alt: { es: 'Circunferencia con centro, radio, diámetro, cuerda y arco.', en: 'A circle with centre, radius, diameter, chord and arc.' } }).svg;
export const INTRO = {
  que: {
    es: `<h2>Cómo se hace</h2>${figuraHtml(TODO('es'))}<ul>
      <li><strong>Centro</strong> (O): el punto del medio.</li><li><strong>Radio</strong> (OA): del centro a la circunferencia.</li>
      <li><strong>Diámetro</strong>: de lado a lado pasando por el centro.</li><li><strong>Cuerda</strong>: une dos puntos de la circunferencia sin pasar por el centro.</li>
      <li><strong>Arco</strong>: un trozo de la circunferencia.</li></ul>`,
    en: `<h2>How it works</h2>${figuraHtml(TODO('en'))}<ul>
      <li><strong>Centre</strong> (O): the point in the middle.</li><li><strong>Radius</strong> (OA): from the centre to the circumference.</li>
      <li><strong>Diameter</strong>: from side to side through the centre.</li><li><strong>Chord</strong>: joins two points of the circumference, not through the centre.</li>
      <li><strong>Arc</strong>: a piece of the circumference.</li></ul>`,
  },
  cual: {
    es: `<h2>Cómo se hace</h2><p>La <strong>circunferencia</strong> es solo la línea del borde, como un aro. El <strong>círculo</strong> es la superficie: la circunferencia y todo lo de dentro, como una moneda entera.</p>`,
    en: `<h2>How it works</h2><p>The <strong>circumference</strong> is only the line round the edge, like a hoop. The <strong>circle</strong> is the surface: the circumference and everything inside, like a whole coin.</p>`,
  },
  elige: {
    es: `<h2>Cómo se hace</h2><p>Cada elemento tiene su nombre con letras: <strong>OA</strong> es del centro O al punto A. Piensa qué tiene que cumplir lo que te piden y mira dónde empieza y dónde acaba cada segmento.</p>`,
    en: `<h2>How it works</h2><p>Each part is named with letters: <strong>OA</strong> goes from the centre O to the point A. Think what the part you are asked for must do, and look where each segment starts and ends.</p>`,
  },
};
