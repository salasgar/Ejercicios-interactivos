// Textos de «Caza el error» (funciones) de 2.º (ficha 71 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.
// Las figuras, los enunciados de lectura y las explicaciones vienen de las prácticas del tema, sin tocarlas.

import { figura1 } from '../2e-coordenadas/logica.js';
import { explica1 as explicaCoordenadas, pistaDe as pistaCoordenadas } from '../2e-coordenadas/textos.js';
import { figura as figuraLee, enunciado1 as enunciadoLee, explica1 as explicaLee, pistaDe as pistaLee } from '../2e-lee-la-grafica/textos.js';
import { figura as figuraPend, explica2 as explicaPend, pistaDe as pistaPend } from '../2e-funcion-lineal/textos.js';
import { figura as figuraParab, explica2 as explicaParab, pistaDe as pistaParab } from '../2e-parabolas/textos.js';
import { par } from '../2e-funcion-lineal/logica.js';
import { puntosDe, parabolaTxt, nombreError, ERRORES_PROPIOS, textoPar, textoValor, textoVertice } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const pregunta = t => `<p class="instruccion">${t}</p>`;
const ecuacion = t => `<p class="ecuacion">${t}</p>`;

// --- Figuras (los alt de las prácticas del tema no dicen la respuesta) --------------------------------------

/** La figura del ítem (o '' si el ejercicio no lleva). */
export function figuraHtml(ej, it, idioma = 'es') {
  if (ej === 1) return `<div class="figura-plano">${figura1(it, idioma).svg}</div>`;
  if (ej === 2) return `<div class="figura-plano">${figuraLee(it, idioma).svg}</div>`;
  if (ej === 3) return it.modo === 'grafica' ? `<div class="figura-plano">${figuraPend(it, idioma).svg}</div>` : '';
  return it.modo === 'vertice-grafica' ? `<div class="figura-plano">${figuraParab(it, idioma).svg}</div>` : '';
}

// --- Enunciados ---------------------------------------------------------------------------------------------------------

export const enunciadoDe = {
  1: (it, idioma) => `<p class="problema">${P(
    `¿Cuáles son las coordenadas del punto <strong>${it.letra}</strong>?`,
    `What are the coordinates of point <strong>${it.letra}</strong>?`,
  )[idioma]}</p>`,
  2: (it, idioma) => enunciadoLee(it, idioma),
  3: (it, idioma) => {
    const [a, b] = puntosDe(it);
    if (it.modo === 'grafica') {
      return pregunta(idioma === 'en'
        ? 'Look at the two marked points. What is the gradient (slope) of the line?'
        : 'Mira los dos puntos marcados. ¿Cuál es la pendiente de la recta?');
    }
    return `${ecuacion(idioma === 'en' ? `A line goes through ${par(a, 'en')} and ${par(b, 'en')}.` : `Una recta pasa por ${par(a, 'es')} y ${par(b, 'es')}.`)}${pregunta(idioma === 'en' ? 'What is its gradient (slope)?' : '¿Cuál es su pendiente?')}`;
  },
  4: (it, idioma) => {
    const q = idioma === 'en' ? 'What is the vertex of this parabola?' : '¿Cuál es el vértice de esta parábola?';
    return it.modo === 'vertice-expr' ? `${ecuacion(parabolaTxt(it, idioma))}${pregunta(q)}` : pregunta(q);
  },
};

export const textoOpcion = {
  1: (it, o, idioma) => textoPar(o, idioma),
  2: (it, o, idioma) => textoValor(o, idioma),
  3: (it, o, idioma) => textoValor(o, idioma),
  4: (it, o, idioma) => textoVertice(o, idioma),
};

// --- Explicaciones ---------------------------------------------------------------------------------------------------------

export const explicaciones = {
  1: (it, t) => explicaCoordenadas(it, t),
  2: (it, t) => explicaLee(it, t),
  3: (it, t) => explicaPend(it, t),
  4: (it, t) => explicaParab(it, t),
};

// --- Pistas y feedback -------------------------------------------------------------------------------------------------------

const PISTAS_PROPIAS = {
  'signo-de-los-dos': P('Has cambiado el signo de las dos coordenadas: mira a qué lado del cero cae cada una, a izquierda o derecha la x y arriba o abajo la y.', 'You changed the sign of both coordinates: check which side of zero each one is on, left or right for x and up or down for y.'),
  'se-pasa-un-cuadro': P('Te has pasado (o te has quedado corto) un cuadro: cuenta desde el eje y fíjate en cuánto vale cada cuadro.', 'You are one square too high or too low: count from the axis and check how much each square is worth.'),
  'solo-resta-x': P('Has restado las x, pero la pendiente es lo que cambia y dividido entre lo que cambia x.', 'You subtracted the x-values, but the gradient is the change in y divided by the change in x.'),
};
const BUSCADORES = {
  1: [pistaCoordenadas],
  2: [pistaLee],
  3: [pistaPend],
  4: [pistaParab],
};
export const pistaDe = (ej, error) => PISTAS_PROPIAS[error] ?? BUSCADORES[ej].map(f => f(error)).find(Boolean) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('El punto', 'The point'), detalle: P('Las coordenadas de un punto del plano', 'The coordinates of a point on the plane') },
    { nombre: P('Lee la gráfica', 'Read the graph'), detalle: P('Un valor leído en la gráfica', 'A value read off the graph') },
    { nombre: P('La pendiente', 'The gradient'), detalle: P('Lo que cambia y entre lo que cambia x', 'The change in y over the change in x') },
    { nombre: P('El vértice', 'The vertex'), detalle: P('El vértice de una parábola', 'The vertex of a parabola') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Las coordenadas de un punto se escriben <strong>(x, y)</strong>: primero la x, que se cuenta en <strong>horizontal</strong> (derecha +, izquierda −), y luego la y, en <strong>vertical</strong> (arriba +, abajo −). Los errores típicos son cambiar el orden o el signo de una coordenada. Tres opciones son esos errores.</p>
        ${ejemplo('Un punto está 3 a la derecha y 2 abajo', 'x = 3 e y = −2', '(3, −2)')}`,
      `<p>The coordinates of a point are written <strong>(x, y)</strong>: first x, counted <strong>horizontally</strong> (right +, left −), and then y, counted <strong>vertically</strong> (up +, down −). Typical mistakes are swapping the order or changing the sign of a coordinate. Three options are those mistakes.</p>
        ${ejemplo('A point is 3 to the right and 2 down', 'x = 3 and y = −2', '(3, −2)')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para <strong>leer un valor</strong> en una gráfica: busca el dato en su eje, ve en línea recta hasta la gráfica y lee el otro eje. Errores típicos: leer en el otro eje, <strong>contar cuadros sin mirar la escala</strong>, olvidar el signo menos o pasarse un cuadro.</p>
        ${ejemplo('Cada cuadro vale 2 y la curva está 3 cuadros por encima del cero', '3 · 2 = 6', 'Vale 6')}`,
      `<p>To <strong>read a value</strong> off a graph: find the given value on its axis, go straight to the graph and read the other axis. Typical mistakes: reading the wrong axis, <strong>counting squares without using the scale</strong>, forgetting the minus sign or being one square out.</p>
        ${ejemplo('Each square is worth 2 and the curve is 3 squares above zero', '3 · 2 = 6', 'It is 6')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>La <strong>pendiente</strong> de una recta es <strong>lo que cambia y dividido entre lo que cambia x</strong>: (y₂ − y₁) : (x₂ − x₁). Errores típicos: dividir al revés, cambiar el signo, restar las y (o las x) y olvidarse de dividir, o dar la ordenada.</p>
        ${ejemplo('Puntos (1, 2) y (3, 8)', '(8 − 2) : (3 − 1) = 6 : 2', 'm = 3')}`,
      `<p>The <strong>gradient</strong> of a line is <strong>the change in y divided by the change in x</strong>: (y₂ − y₁) ÷ (x₂ − x₁). Typical mistakes: dividing the wrong way round, changing the sign, subtracting the y-values (or the x-values) and forgetting to divide, or giving the y-intercept.</p>
        ${ejemplo('Points (1, 2) and (3, 8)', '(8 − 2) ÷ (3 − 1) = 6 ÷ 2', 'm = 3')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>El <strong>vértice</strong> de una parábola es su punto más alto o más bajo. Su x es el eje de simetría, <strong>x = −b : (2a)</strong>, y su y se calcula poniendo esa x en la expresión. Errores típicos: cambiar un signo, olvidar el 2, dar las coordenadas al revés o dar el punto donde corta al eje vertical.</p>
        ${ejemplo('y = x² − 4x + 3', 'x = 4 : 2 = 2;  y = 4 − 8 + 3 = −1', 'Vértice (2, −1)')}`,
      `<p>The <strong>vertex</strong> of a parabola is its highest or lowest point. Its x is the axis of symmetry, <strong>x = −b ÷ (2a)</strong>, and its y is found by putting that x into the expression. Typical mistakes: changing a sign, forgetting the 2, giving the coordinates the wrong way round or giving the point where it crosses the vertical axis.</p>
        ${ejemplo('y = x² − 4x + 3', 'x = 4 ÷ 2 = 2;  y = 4 − 8 + 3 = −1', 'Vertex (2, −1)')}`,
    ),
  },
};

export function feedback(ej, suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(ej, error) ? `<p>${tt(pistaDe(ej, error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, ERRORES_PROPIOS };
