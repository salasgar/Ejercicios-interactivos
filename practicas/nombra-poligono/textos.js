// «Nombra el polígono»: textos propios, siempre { es, en }. Producto con «·», nunca «×». Inglés sencillo, con el
// prefijo que decide el nombre aclarado. Las figuras son de `geometria.js` (nunca un SVG escrito aquí).

import { poligono } from '../_comun/geometria.js';
import { nombreDe, errorDeContar } from './logica.js';

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const cuenta = c => `<span class="cuenta">${c}</span>`;

/** El prefijo griego de cada nombre y el número que significa. El 4 es «cuadri-» (cuatro) aunque venga del latín. */
export const PREFIJO = Object.freeze({
  3: { es: 'tri- (tres)', en: 'tri- (three)' }, 4: { es: 'cuadri- (cuatro)', en: 'quadri- (four)' },
  5: { es: 'penta- (cinco)', en: 'penta- (five)' }, 6: { es: 'hexa- (seis)', en: 'hexa- (six)' },
  7: { es: 'hepta- (siete)', en: 'hepta- (seven)' }, 8: { es: 'octo- (ocho)', en: 'octa- (eight)' },
  9: { es: 'enea- (nueve)', en: 'nona- (nine)' }, 10: { es: 'deca- (diez)', en: 'deca- (ten)' },
});
/** Cómo se forma el nombre: prefijo y final («cuadri- + látero» no es «gono»). */
const formacion = (n, idioma) => {
  const es = idioma === 'es';
  const pre = PREFIJO[n][idioma];
  if (n === 3) return es ? `${pre} + «ángulo»` : `${pre} + “angle”`;
  if (n === 4) return es ? `${pre} + «látero» (lado)` : `${pre} + “lateral” (side)`;
  return es ? `${pre} + «gono» (ángulo)` : `${pre} + “gon” (angle)`;
};
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const ladosTexto = (n, idioma) => (idioma === 'es' ? `${n} lados` : `${n} sides`);
const nombreArt = (n, idioma) => {
  const nombre = nombreDe(n, idioma);
  return idioma === 'es' ? `un ${nombre}` : `${/^[aeiou]/.test(nombre) ? 'an' : 'a'} ${nombre}`;
};

export const TX = {
  cual: {
    nombre: { es: '¿Cómo se llama?', en: 'What is it called?' },
    detalle: { es: 'Cuenta los lados y elige el nombre del polígono', en: 'Count the sides and pick the name of the polygon' },
    instruccion: { es: '¿Cómo se llama este polígono?', en: 'What is this polygon called?' },
  },
  cuantos: {
    nombre: { es: '¿Cuántos lados tiene?', en: 'How many sides?' },
    detalle: { es: 'Del nombre al número de lados', en: 'From the name to the number of sides' },
    campo: { es: 'Número', en: 'Number' },
  },
  elige: {
    nombre: { es: 'Elige el polígono', en: 'Pick the polygon' },
    detalle: { es: 'Elige entre cuatro figuras la que tiene ese nombre', en: 'Pick, from four shapes, the one with that name' },
  },
};

// ─── La figura ─────────────────────────────────────────────────────────────────

/** El polígono de un dato `{ n, tipo, semilla, giro }`; con `numerar`, los lados numerados. El alt no da el nombre. */
export function figuraDe(f, idioma, { numerar = false } = {}) {
  return poligono({ n: f.n, tipo: f.tipo, semilla: f.semilla, giro: f.giro, idioma, numerarLados: numerar });
}
export const figuraHtml = (f, idioma, opciones) => `<div class="figura-geo">${figuraDe(f, idioma, opciones).svg}</div>`;
export const LETRAS = Object.freeze(['A', 'B', 'C', 'D']);

// ─── Ejercicio 1: ¿Cómo se llama? ──────────────────────────────────────────────

export const enunciadoCual = (it, idioma) => `${figuraHtml(it, idioma)}<p class="instruccion instruccion--enunciado">${TX.cual.instruccion[idioma]}</p>`;

export function explicaCual(it, idioma) {
  const es = idioma === 'es';
  const nombre = nombreDe(it.n, idioma);
  const pasos = [
    es ? `Cuenta los lados, uno por uno (están numerados): hay ${cuenta(it.n)}.` : `Count the sides one by one (they are numbered): there are ${cuenta(it.n)}.`,
    es ? `El nombre sale del número: ${formacion(it.n, 'es')}.` : `The name comes from the number: ${formacion(it.n, 'en')}.`,
  ];
  return `${figuraHtml(it, idioma, { numerar: true })}${lista(pasos)}${respuesta(`${ladosTexto(it.n, idioma)}: ${nombre}`, idioma)}`;
}
export function feedbackCual(it, elegido, idioma) {
  const es = idioma === 'es';
  const mal = nombreDe(elegido, idioma);
  const motivo = es ? `${nombreArt(elegido, 'es')} tiene ${ladosTexto(elegido, idioma)}, y este tiene ${it.n}.` : `${nombreArt(elegido, 'en')} has ${ladosTexto(elegido, idioma)}, and this one has ${it.n}.`;
  return `${es ? `Has elegido ${mal}: ` : `You picked ${mal}: `}${motivo} ${explicaCual(it, idioma)}`;
}

// ─── Ejercicio 2: ¿Cuántos lados tiene? ────────────────────────────────────────

const PIDE = {
  lados: { es: 'lados', en: 'sides' },
  vertices: { es: 'vértices (esquinas)', en: 'vertices (corners)' },
  angulos: { es: 'ángulos', en: 'angles' },
};
const UNO = { lados: { es: 'lado', en: 'side' }, vertices: { es: 'vértice', en: 'vertex' }, angulos: { es: 'ángulo', en: 'angle' } };
export const enunciadoCuantos = (it, idioma) => {
  const nombre = nombreDe(it.n, idioma);
  return `<p class="instruccion instruccion--enunciado">${idioma === 'es'
    ? `¿Cuántos ${PIDE[it.pregunta].es} tiene un ${nombre}?`
    : `How many ${PIDE[it.pregunta].en} does ${nombreArt(it.n, 'en')} have?`}</p>`;
};

export function explicaCuantos(it, idioma) {
  const es = idioma === 'es';
  const nombre = nombreDe(it.n, idioma);
  const pasos = [
    es ? `${mayus(nombre)}: ${formacion(it.n, 'es')}, así que tiene ${cuenta(`${it.n} lados`)}.`
      : `${mayus(nombre)}: ${formacion(it.n, 'en')}, so it has ${cuenta(`${it.n} sides`)}.`,
  ];
  if (it.pregunta !== 'lados') {
    pasos.push(es ? `Un polígono tiene tantos ${PIDE[it.pregunta].es.replace(' (esquinas)', '')} como lados: también ${cuenta(it.n)}.`
      : `A polygon has as many ${PIDE[it.pregunta].en.replace(' (corners)', '')} as sides: also ${cuenta(it.n)}.`);
  }
  return `${lista(pasos)}${respuesta(String(it.n), idioma)}`;
}
export function feedbackCuantos(it, escrito, idioma) {
  const es = idioma === 'es';
  const nombre = nombreDe(it.n, idioma);
  const quien = escrito >= 3 && escrito <= 10 ? nombreDe(escrito, idioma) : null;
  const motivo = quien
    ? (es ? `${escrito} es el número de un ${quien}, no de un ${nombre}.` : `${escrito} is the number for ${nombreArt(escrito, 'en')}, not for ${nombreArt(it.n, 'en')}.`)
    : (es ? `un ${nombre} no tiene ${escrito} ${(escrito === 1 ? UNO : PIDE)[it.pregunta].es.replace(' (esquinas)', '')}.`
      : `${nombreArt(it.n, 'en')} does not have ${escrito} ${(escrito === 1 ? UNO : PIDE)[it.pregunta].en.replace(' (corners)', '')}.`);
  return `${es ? `Has escrito ${escrito}: ` : `You wrote ${escrito}: `}${motivo} ${explicaCuantos(it, idioma)}`;
}

// ─── Ejercicio 3: Elige el polígono ────────────────────────────────────────────

export const enunciadoElige = (it, idioma) => `<p class="instruccion instruccion--enunciado">${idioma === 'es'
  ? `¿Cuál de estas figuras es un ${nombreDe(it.n, 'es')}?`
  : `Which of these shapes is ${nombreArt(it.n, 'en')}?`}</p>`;

export function explicaElige(it, idioma) {
  const es = idioma === 'es';
  const nombre = nombreDe(it.n, idioma);
  const pasos = [
    es ? `${mayus(nombre)}: ${formacion(it.n, 'es')}, así que tiene ${cuenta(`${it.n} lados`)}.` : `${mayus(nombre)}: ${formacion(it.n, 'en')}, so it has ${cuenta(`${it.n} sides`)}.`,
    es ? `Cuenta los lados de cada figura: ${it.figuras.map((f, i) => `${LETRAS[i]}: ${cuenta(f.n)}`).join(', ')}.`
      : `Count the sides of each shape: ${it.figuras.map((f, i) => `${LETRAS[i]}: ${cuenta(f.n)}`).join(', ')}.`,
  ];
  return `${lista(pasos)}${respuesta(LETRAS[it.buena], idioma)}`;
}
export function feedbackElige(it, elegida, idioma) {
  const es = idioma === 'es';
  const f = it.figuras[elegida];
  const motivo = es ? `la ${LETRAS[elegida]} tiene ${ladosTexto(f.n, idioma)}: es un ${nombreDe(f.n, idioma)}.` : `shape ${LETRAS[elegida]} has ${ladosTexto(f.n, idioma)}: it is ${nombreArt(f.n, 'en')}.`;
  return `${es ? `Has elegido la ${LETRAS[elegida]}: ` : `You picked shape ${LETRAS[elegida]}: `}${motivo} ${explicaElige(it, idioma)}`;
}

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const EJEMPLO = { n: 6, tipo: 'irregular', semilla: 20, giro: 20 };
const tabla = idioma => `<p>${[3, 4, 5, 6, 7, 8, 9, 10].map(n => `${n}: <strong>${nombreDe(n, idioma)}</strong>`).join('; ')}.</p>`;
export const INTRO = {
  cual: {
    es: `<h2>Cómo se hace</h2>${figuraHtml(EJEMPLO, 'es', { numerar: true })}
      <p>Cuenta los lados, uno por uno. Este tiene ${cuenta(6)}: es un <strong>hexágono</strong> (hexa- es seis). Da igual que sea regular o no, y que esté girado.</p>${tabla('es')}`,
    en: `<h2>How it works</h2>${figuraHtml(EJEMPLO, 'en', { numerar: true })}
      <p>Count the sides, one by one. This one has ${cuenta(6)}: it is a <strong>hexagon</strong> (hexa- is six). It does not matter whether it is regular or not, or turned.</p>${tabla('en')}`,
  },
  cuantos: {
    es: `<h2>Cómo se hace</h2><p>El nombre te dice el número: <strong>hepta-</strong> es siete, así que un heptágono tiene ${cuenta(7)} lados.</p>
      <p>Un polígono tiene tantos lados como vértices (esquinas) y como ángulos.</p>${tabla('es')}`,
    en: `<h2>How it works</h2><p>The name tells you the number: <strong>hepta-</strong> is seven, so a heptagon has ${cuenta(7)} sides.</p>
      <p>A polygon has as many sides as vertices (corners) and as angles.</p>${tabla('en')}`,
  },
  elige: {
    es: `<h2>Cómo se hace</h2><p>Mira el nombre, piensa cuántos lados tiene (<strong>hexa-</strong> es seis) y cuenta los de cada figura. Solo una tiene ${cuenta(6)} lados.</p>
      <p>Cuidado: la figura regular no es siempre la buena.</p>${tabla('es')}`,
    en: `<h2>How it works</h2><p>Look at the name, think how many sides it has (<strong>hexa-</strong> is six) and count the sides of each shape. Only one has ${cuenta(6)} sides.</p>
      <p>Careful: the regular shape is not always the right one.</p>${tabla('en')}`,
  },
};

export { errorDeContar };
