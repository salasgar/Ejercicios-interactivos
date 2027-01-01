// Textos de «Sistemas gráficos» de 2.º (ficha 32 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { parATexto } from '../_comun/graficas.js';
import {
  ecuacionTexto, numeroTexto, rectasTexto, rectaTexto, puntosDeLaExplicacion, restoTexto3, sistemaTexto3, valoresTabla,
  nombreError, ERRORES_PROPIOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const par = n => (n < 0 ? `(${numeroTexto(n)})` : numeroTexto(n));
const term = (k, l) => (k === 1 ? l : k === -1 ? `−${l}` : `${numeroTexto(k)}${l}`);
const suma = (t1, t2) => (t2.startsWith('−') ? `${t1} − ${t2.slice(1)}` : `${t1} + ${t2}`);
const producto = (k, v) => (Math.abs(k) === 1 ? (k === 1 ? par(v) : `−${par(v)}`) : `${numeroTexto(k)}·${par(v)}`);
const dos = idioma => (idioma === 'en' ? '÷' : ':');
const ecHtml = t => `<p class="ecuacion">${t}</p>`;

export const TIPOS = {
  una: { boton: P('Una solución', 'One solution'), frase: P('una solución', 'one solution') },
  ninguna: { boton: P('Ninguna solución', 'No solution'), frase: P('ninguna solución', 'no solution') },
  infinitas: { boton: P('Infinitas soluciones', 'Infinitely many solutions'), frase: P('infinitas soluciones', 'infinitely many solutions') },
};

// --- Enunciados --------------------------------------------------------------------------------

export function enunciado1(it, idioma) {
  if (it.variante === 'recta') {
    return `<p class="problema">${P(
      'Dibuja la recta de la ecuación: toca en la cuadrícula <strong>dos puntos</strong> de la recta.',
      'Draw the line of the equation: tap <strong>two points</strong> of the line on the grid.',
    )[idioma]}</p>${ecHtml(ecuacionTexto(it.a, it.b, it.c))}<p class="instruccion">${P(
      'Toca un cruce de la cuadrícula para poner un punto (tócalo otra vez para quitarlo) y pulsa «Comprobar».',
      'Tap a grid crossing to place a point (tap it again to remove it) and press “Check”.',
    )[idioma]}</p>`;
  }
  const ys = valoresTabla(it);
  const fila = (cabecera, celdas) => `<tr><th scope="row">${cabecera}</th>${celdas.map(c => `<td>${c}</td>`).join('')}</tr>`;
  const tabla = `<table class="tabla-valores">${fila('x', it.xs.map(numeroTexto))}${fila('y', ys.map((v, i) => (i === it.hueco ? '<strong>?</strong>' : numeroTexto(v))))}</table>`;
  return `<p class="problema">${P(
    'Esta es la tabla de valores de la recta de la ecuación. ¿Qué número va en el hueco?',
    'This is the table of values of the line of the equation. Which number goes in the gap?',
  )[idioma]}</p>${ecHtml(ecuacionTexto(it.a, it.b, it.c))}${tabla}<p class="instruccion">${P(
    'Escribe un número entero (por ejemplo −3).', 'Type a whole number (for example −3).',
  )[idioma]}</p>`;
}

export const enunciado2 = (it, idioma) => {
  const [r1, r2] = rectasTexto(it);
  return `<p class="problema">${P(
    'Las dos rectas del dibujo son la <strong>negra</strong> y la <strong>naranja a trazos</strong>. Toca el punto donde se cortan.',
    'The two lines in the drawing are the <strong>black</strong> one and the <strong>dashed orange</strong> one. Tap the point where they cross.',
  )[idioma]}</p>${ecHtml(`${P('Negra', 'Black')[idioma]}: ${r1}`)}${ecHtml(`${P('Naranja', 'Orange')[idioma]}: ${r2}`)}<p class="instruccion">${P(
    'Toca un cruce de la cuadrícula (puedes mover el cursor arrastrando o con las flechas) y pulsa «Comprobar».',
    'Tap a grid crossing (you can move the cursor by dragging or with the arrow keys) and press “Check”.',
  )[idioma]}</p>`;
};

export function enunciado3(it, idioma) {
  if (it.variante === 'grafica') {
    return `<p class="problema">${P(
      'Las dos rectas del dibujo (la negra y la naranja a trazos) son las ecuaciones de un sistema. ¿Cuántas soluciones tiene el sistema?',
      'The two lines in the drawing (the black one and the dashed orange one) are the equations of a system. How many solutions does the system have?',
    )[idioma]}</p>`;
  }
  const [e1, e2] = sistemaTexto3(it);
  return `<p class="problema">${P(
    `Al resolver este sistema, restando a la 2.ª ecuación la 1.ª multiplicada por ${it.k}, queda <strong>${restoTexto3(it)}</strong>. ¿Cuántas soluciones tiene el sistema?`,
    `When solving this system, subtracting ${it.k} times the 1st equation from the 2nd, you get <strong>${restoTexto3(it)}</strong>. How many solutions does the system have?`,
  )[idioma]}</p>${ecHtml(`${e1}`)}${ecHtml(`${e2}`)}`;
}

// --- Explicaciones -------------------------------------------------------------------------------

/** Ej. 1 (recta): se hace una tabla con dos valores de x, se marcan los dos puntos y se traza la recta. */
function explica1Recta(it, { tt, idioma }) {
  const { a, b, c } = it;
  const filas = puntosDeLaExplicacion(it).map(([x, y]) => {
    const sustituida = suma(producto(a, x), term(b, 'y'));
    return `${tt(P(`Si x = ${numeroTexto(x)}`, `If x = ${numeroTexto(x)}`))}: ${cuenta(`${sustituida} = ${numeroTexto(c)} → y = ${numeroTexto(y)}`)} → ${tt(P('punto', 'point'))} ${cuenta(parATexto([x, y], idioma))}`;
  });
  return `${lista([
    tt(P('Haz una tabla de valores: elige un valor de x, sustitúyelo en la ecuación y calcula y.', 'Make a table of values: pick a value of x, substitute it into the equation and work out y.')),
    ...filas,
    tt(P('Marca esos puntos en la cuadrícula: la recta pasa por ellos.', 'Mark those points on the grid: the line goes through them.')),
  ])}<p>${tt(P('Vale cualquier pareja de puntos de la recta; por ejemplo', 'Any two points of the line will do; for example'))} ${puntosDeLaExplicacion(it).map(p => cuenta(parATexto(p, idioma))).join(` ${tt(P('y', 'and'))} `)}.</p>`;
}

/** Ej. 1 (tabla): sustituye x, pasa al otro miembro y divide entre el número que acompaña a y. */
function explica1Tabla(it, { tt, idioma }) {
  const { a, b, c, solucion } = it;
  const x = it.xs[it.hueco];
  const k = a * x;
  const sustituida = suma(producto(a, x), term(b, 'y'));
  const resto = c - k;
  const calculada = suma(numeroTexto(k), term(b, 'y'));
  const pasos = [
    `${tt(P(`Sustituye x por ${numeroTexto(x)}`, `Replace x with ${numeroTexto(x)}`))}: ${cuenta(`${sustituida} = ${numeroTexto(c)}`)}`,
    // Tarea 79: con «3 + y = −2» no hay nada que multiplicar; no se repite la línea.
    ...(calculada === sustituida ? [] : [`${tt(P('Haz la multiplicación', 'Do the multiplication'))}: ${cuenta(`${calculada} = ${numeroTexto(c)}`)}`]),
    `${tt(P('Pasa el número al otro miembro (cambia de signo)', 'Move the number to the other side (it changes sign)'))}: ${cuenta(`${term(b, 'y')} = ${numeroTexto(c)} ${k < 0 ? '+' : '−'} ${Math.abs(k)} = ${numeroTexto(resto)}`)}`,
  ];
  if (b !== 1) pasos.push(`${tt(P(`Divide entre ${numeroTexto(b)}`, `Divide by ${numeroTexto(b)}`))}: ${cuenta(`y = ${numeroTexto(resto)} ${dos(idioma)} ${par(b)} = ${numeroTexto(solucion)}`)}`);
  return `${lista(pasos)}<p>${tt(P('El número del hueco es', 'The number in the gap is'))} ${cuenta(`y = ${numeroTexto(solucion)}`)}.</p>`;
}
export const explica1 = (it, ctx) => (it.variante === 'recta' ? explica1Recta(it, ctx) : explica1Tabla(it, ctx));

/** Ej. 2: el punto de corte está en las dos rectas; se comprueba sustituyendo. */
export function explica2(it, { tt, idioma }) {
  const [x0, y0] = it.corte;
  const comprueba = (m, n) => `${n === 0 ? producto(m, x0) : suma(producto(m, x0), numeroTexto(n))} = ${numeroTexto(m * x0 + n)}`;
  return `${lista([
    tt(P('La solución del sistema es el punto donde se cruzan las dos rectas: está en las dos a la vez.', 'The solution of the system is the point where the two lines cross: it is on both at once.')),
    `${tt(P('Mira en el dibujo dónde se cruzan la recta negra y la naranja y lee las coordenadas: primero la x y luego la y.', 'Look at the drawing to see where the black and the orange line cross and read its coordinates: first x, then y.'))}`,
    `${tt(P('Comprueba en la negra', 'Check it on the black line'))}: ${cuenta(comprueba(it.m1, it.n1))} ✓`,
    `${tt(P('Comprueba en la naranja', 'Check it on the orange line'))}: ${cuenta(comprueba(it.m2, it.n2))} ✓`,
  ])}<p>${tt(P('El punto de corte es', 'The crossing point is'))} ${cuenta(parATexto(it.corte, idioma))}.</p>`;
}

/** Ej. 3: por la gráfica (secantes, paralelas, coincidentes) o por el resultado de restar. */
export function explica3(it, { tt }) {
  // Tarea 79: «El sistema no tiene ninguna solución» (no «tiene ninguna»).
  const fin = `<p>${tt(it.tipo === 'ninguna' ? P('El sistema no tiene', 'The system has') : P('El sistema tiene', 'The system has'))} ${cuenta(tt(TIPOS[it.tipo].frase))}.</p>`;
  if (it.variante === 'grafica') {
    const [r1, r2] = rectasTexto(it);
    const caso = {
      una: P('Las dos rectas se cruzan en un punto: ese punto cumple las dos ecuaciones, y solo ese.', 'The two lines cross at one point: that point satisfies both equations, and only that one.'),
      ninguna: P('Las dos rectas son paralelas: nunca se cortan, así que no hay ningún punto que cumpla las dos ecuaciones.', 'The two lines are parallel: they never cross, so no point satisfies both equations.'),
      infinitas: P('Las dos rectas son la misma: todos sus puntos cumplen las dos ecuaciones.', 'The two lines are the same line: all of their points satisfy both equations.'),
    }[it.tipo];
    const detalle = it.tipo === 'una' ? '' : `<li>${tt(P('Lo confirman las ecuaciones', 'The equations confirm it'))}: ${cuenta(r1)} ${tt(P('e', 'and'))} ${cuenta(r2)}</li>`;
    return `<ol class="pasos-ayuda"><li>${tt(P('Mira cómo están las dos rectas en el dibujo.', 'Look at how the two lines are placed in the drawing.'))}</li><li>${tt(caso)}</li>${detalle}</ol>${fin}`;
  }
  const { y } = it.resto;
  const caso = y !== 0
    ? P(`Queda una ecuación con una sola incógnita, ${restoTexto3(it)}, que tiene una solución: el sistema tiene una solución.`, `You get an equation with a single unknown, ${restoTexto3(it)}, which has one solution: the system has one solution.`)
    : it.resto.r === 0
      ? P('0 = 0 es cierto siempre: las dos ecuaciones dicen lo mismo y hay infinitas soluciones.', '0 = 0 is always true: the two equations say the same thing and there are infinitely many solutions.')
      : P(`${restoTexto3(it)} es imposible: no hay ningún par que cumpla las dos ecuaciones.`, `${restoTexto3(it)} is impossible: no pair satisfies both equations.`);
  return `<ol class="pasos-ayuda"><li>${tt(P(`Restando a la 2.ª ecuación la 1.ª multiplicada por ${it.k}`, `Subtracting ${it.k} times the 1st equation from the 2nd`))}: ${cuenta(restoTexto3(it))}</li><li>${tt(caso)}</li></ol>${fin}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Tabla y recta', 'Table and line'), detalle: P('Haz la tabla de valores y dibuja la recta', 'Make the table of values and draw the line') },
    { nombre: P('El punto de corte', 'The intersection'), detalle: P('Toca el punto donde se cortan dos rectas', 'Tap the point where two lines cross') },
    { nombre: P('¿Cuántas soluciones?', 'How many solutions?'), detalle: P('Una, ninguna o infinitas', 'One, none or infinitely many') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has tocado', 'You tapped'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    comprobar_puntos: P('Comprobar', 'Check'),
    aviso_puntos: P('Toca dos puntos de la cuadrícula.', 'Tap two points on the grid.'),
    aviso_punto: P('Toca un punto de la cuadrícula.', 'Tap a point on the grid.'),
    no_entiendo: P('No entiendo lo que has escrito.', 'I do not understand what you typed.'),
  },
  ej1: {
    introduccion: P(
      `<p>Una ecuación con dos incógnitas, como <strong>2x + y = 3</strong>, tiene muchas soluciones: cada una es un punto (x, y) del plano, y todos juntos forman una <strong>recta</strong>. Para dibujarla haces una <strong>tabla de valores</strong>: eliges valores de x, calculas y y marcas los puntos. Con dos puntos basta. Recuerda que un punto (x, y) se busca yendo x en horizontal e y en vertical.</p>
        ${ejemplo('2x + y = 3', 'x = 0 → y = 3 (punto (0, 3)); x = 2 → y = −1 (punto (2, −1))', 'Marcas los dos puntos y pasa por ellos la recta', 'Recta dibujada')}`,
      `<p>An equation with two unknowns, like <strong>2x + y = 3</strong>, has many solutions: each one is a point (x, y) of the plane, and together they form a <strong>line</strong>. To draw it you make a <strong>table of values</strong>: pick values of x, work out y and mark the points. Two points are enough. Remember that a point (x, y) is found by going x horizontally and y vertically.</p>
        ${ejemplo('2x + y = 3', 'x = 0 → y = 3 (point (0, 3)); x = 2 → y = −1 (point (2, −1))', 'You mark the two points and draw the line through them', 'Line drawn')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Resolver un sistema <strong>gráficamente</strong> es dibujar las dos rectas: su <strong>punto de corte</strong> es la solución, porque es el único punto que está en las dos rectas a la vez. Se lee su x y su y en la cuadrícula.</p>
        ${ejemplo('y = x + 1 e y = −x + 5', 'Las rectas se cruzan en el punto (2, 3)', 'Comprobación: 2 + 1 = 3 ✓   −2 + 5 = 3 ✓', 'Solución: x = 2, y = 3')}`,
      `<p>Solving a system <strong>graphically</strong> means drawing the two lines: their <strong>crossing point</strong> is the solution, because it is the only point that is on both lines at once. You read its x and y on the grid.</p>
        ${ejemplo('y = x + 1 and y = −x + 5', 'The lines cross at the point (2, 3)', 'Check: 2 + 1 = 3 ✓   −2 + 5 = 3 ✓', 'Solution: x = 2, y = 3')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Dos rectas pueden estar de tres maneras: si se <strong>cortan</strong> en un punto, el sistema tiene <strong>una solución</strong>; si son <strong>paralelas</strong>, no se cortan y <strong>no tiene solución</strong>; si son <strong>la misma recta</strong>, todos sus puntos valen y tiene <strong>infinitas soluciones</strong>. Al resolver con números pasa lo mismo: si llegas a algo imposible como <strong>0 = 5</strong>, no hay solución; si llegas a algo siempre cierto como <strong>0 = 0</strong>, hay infinitas.</p>
        ${ejemplo('x + y = 3 y x + y = 5', 'Las rectas son paralelas', 'Al restar queda 0 = 2, imposible', 'Ninguna solución')}`,
      `<p>Two lines can be placed in three ways: if they <strong>cross</strong> at a point, the system has <strong>one solution</strong>; if they are <strong>parallel</strong>, they never cross and there is <strong>no solution</strong>; if they are <strong>the same line</strong>, all of its points work and there are <strong>infinitely many solutions</strong>. When you solve with numbers the same thing happens: if you reach something impossible like <strong>0 = 5</strong>, there is no solution; if you reach something always true like <strong>0 = 0</strong>, there are infinitely many.</p>
        ${ejemplo('x + y = 3 and x + y = 5', 'The lines are parallel', 'Subtracting gives 0 = 2, impossible', 'No solution')}`,
    ),
  },
  pista: {
    'un-punto-fuera': P('Uno de los puntos no está en la recta: al sustituir sus coordenadas, la ecuación no se cumple.', 'One of the points is not on the line: when you substitute its coordinates, the equation is not satisfied.'),
    'puntos-fuera': P('Ninguno de los dos puntos está en la recta: comprueba cada uno sustituyendo sus coordenadas en la ecuación.', 'Neither point is on the line: check each one by substituting its coordinates into the equation.'),
    'x-e-y-cambiadas': P('Tienes las coordenadas cambiadas: el primer número es la x (horizontal) y el segundo la y (vertical).', 'The coordinates are swapped: the first number is x (horizontal) and the second is y (vertical).'),
    'signo-de-x': P('La x tiene el signo cambiado: un número negativo está a la izquierda del cero.', 'The sign of x is changed: a negative number is to the left of zero.'),
    'signo-de-y': P('La y tiene el signo cambiado: un número negativo está por debajo del cero.', 'The sign of y is changed: a negative number is below zero.'),
    'sustituir-sin-signo': P('Al pasar el término en x al otro miembro, cambia de signo: si suma, pasa restando.', 'When the x term moves to the other side it changes sign: if it is added, it moves subtracting.'),
    'olvida-el-termino-en-x': P('Hay que tener en cuenta también el término en x, sustituido por su valor.', 'You must also take into account the x term, with x replaced by its value.'),
    'corte-con-el-eje-y': P('Ese punto es donde una recta corta al eje Y, no donde se cortan las dos rectas.', 'That point is where one line crosses the y-axis, not where the two lines cross each other.'),
    'punto-de-una-recta': P('Ese punto está en una sola recta: la solución tiene que estar en las dos.', 'That point is on only one line: the solution has to be on both.'),
    'otro-punto': P('Ese punto no está en ninguna de las dos rectas: busca dónde se cruzan.', 'That point is on neither line: look for where they cross.'),
    'paralelas-por-coincidentes': P('Si las rectas son paralelas no hay solución; si son la misma recta, hay infinitas: no es lo mismo.', 'If the lines are parallel there is no solution; if they are the same line there are infinitely many: they are not the same thing.'),
    'siempre-se-cortan': P('Dos rectas no siempre se cortan en un punto: las paralelas nunca se cortan y las coincidentes se tocan en todos sus puntos.', 'Two lines do not always cross at one point: parallel lines never cross and coincident lines touch at all of their points.'),
    'no-ve-el-corte': P('Estas rectas sí se cortan, en un solo punto, así que hay una única solución.', 'These lines do cross, at a single point, so there is exactly one solution.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const que = puntos ? TX.comunes.tus_puntos : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(que)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { rectaTexto };
