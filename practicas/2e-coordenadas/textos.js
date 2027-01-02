// Textos de «Coordenadas y funciones» de 2.º (ficha 34 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import {
  numeroTexto, puntoTexto, cuadrante, relacion, etiqueta, unidadTexto, opciones3, formula4, valoresTabla4,
  xRepetida, cortesVerticales, tieneYRepetida, formaEsFuncion, nombreError, ERRORES_PROPIOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const par = n => (n < 0 ? `(${numeroTexto(n)})` : numeroTexto(n));
const producto = (k, v) => (Math.abs(k) === 1 ? (k === 1 || v === 0 ? par(v) : `−${par(v)}`) : `${numeroTexto(k)}·${par(v)}`);
const suma = (t1, n) => (n === 0 ? t1 : n < 0 ? `${t1} − ${Math.abs(n)}` : `${t1} + ${n}`);

export const tablaHtml = (tabla, clase = 'tabla-valores') => {
  const fila = (cab, celdas) => `<tr><th scope="row">${cab}</th>${celdas.map(c => `<td>${c}</td>`).join('')}</tr>`;
  return `<table class="${clase}">${fila('x', tabla.map(p => numeroTexto(p[0])))}${fila('y', tabla.map(p => numeroTexto(p[1])))}</table>`;
};

const CUADRANTE = {
  1: P('arriba a la derecha (x positiva, y positiva)', 'upper right (x positive, y positive)'),
  2: P('arriba a la izquierda (x negativa, y positiva)', 'upper left (x negative, y positive)'),
  3: P('abajo a la izquierda (x negativa, y negativa)', 'lower left (x negative, y negative)'),
  4: P('abajo a la derecha (x positiva, y negativa)', 'lower right (x positive, y negative)'),
};

// --- Enunciados --------------------------------------------------------------------------------

export function enunciado1(it, idioma) {
  const [x, y] = it.punto;
  if (it.variante === 'tocar') {
    return `<p class="problema">${P(
      `Toca en la cuadrícula el punto <strong>${it.letra}${puntoTexto(it.punto, 'es')}</strong>.`,
      `Tap the point <strong>${it.letra}${puntoTexto(it.punto, 'en')}</strong> on the grid.`,
    )[idioma]}</p><p class="instruccion">${P(
      'Toca un cruce de la cuadrícula (puedes mover el cursor arrastrando o con las flechas) y pulsa «Comprobar».',
      'Tap a grid crossing (you can move the cursor by dragging or with the arrow keys) and press “Check”.',
    )[idioma]}</p>`;
  }
  return `<p class="problema">${P(
    `¿Cuáles son las coordenadas del punto <strong>${it.letra}</strong>?`,
    `What are the coordinates of point <strong>${it.letra}</strong>?`,
  )[idioma]}</p><p class="instruccion">${P(
    'Escríbelas así: (3, −2). Primero la x y luego la y.',
    'Type them like this: (3, −2). First x, then y.',
  )[idioma]}</p>`;
}

export function enunciado2(it, idioma) {
  if (it.variante === 'grafica') {
    return `<p class="problema">${P(
      '¿Es esta gráfica la de una <strong>función</strong>?',
      'Is this graph the graph of a <strong>function</strong>?',
    )[idioma]}</p>`;
  }
  return `<p class="problema">${it.pregunta === 'si'
    ? P('Una sola de estas tablas es una <strong>función</strong> (y depende de x). ¿Cuál?', 'Only one of these tables is a <strong>function</strong> (y depends on x). Which one?')[idioma]
    : P('Una sola de estas tablas <strong>NO</strong> es una función. ¿Cuál?', 'Only one of these tables is <strong>NOT</strong> a function. Which one?')[idioma]}</p>`;
}

export function enunciado3(it, idioma) {
  const r = relacion(it.relacion);
  const frase = `<p class="problema">${r.frase[idioma]}</p>`;
  if (it.variante === 'variable') {
    return `${frase}<p class="problema">${it.que === 'independiente'
      ? P('¿Cuál es la variable <strong>independiente</strong> (la que tú eliges o cambias)?', 'Which is the <strong>independent</strong> variable (the one you choose or change)?')[idioma]
      : P('¿Cuál es la variable <strong>dependiente</strong> (la que resulta de la otra)?', 'Which is the <strong>dependent</strong> variable (the one that results from the other)?')[idioma]}</p>`;
  }
  return `${frase}<p class="problema">${P(
    `¿En qué unidad se mide la variable dependiente, «${r.dep.nombre.es}»?`,
    `In which unit is the dependent variable, “${r.dep.nombre.en}”, measured?`,
  )[idioma]}</p>`;
}

export function enunciado4(it, idioma) {
  const x = it.xs;
  const ys = valoresTabla4(it);
  const fila = (cab, celdas) => `<tr><th scope="row">${cab}</th>${celdas.map(c => `<td>${c}</td>`).join('')}</tr>`;
  const tabla = `<table class="tabla-valores">${fila('x', x.map(numeroTexto))}${fila('y', ys.map((v, i) => (i === it.hueco ? '<strong>?</strong>' : numeroTexto(v))))}</table>`;
  return `<p class="problema">${P(
    'Esta es la tabla de valores de la función. ¿Qué número va en el hueco?',
    'This is the table of values of the function. Which number goes in the gap?',
  )[idioma]}</p><p class="ecuacion">${formula4(it, idioma)}</p>${tabla}<p class="instruccion">${P(
    'Escribe un número entero (por ejemplo −3).', 'Type a whole number (for example −3).',
  )[idioma]}</p>`;
}

// --- Explicaciones -------------------------------------------------------------------------------

/** Ej. 1: la x se cuenta en horizontal (derecha +, izquierda −) y la y en vertical (arriba +, abajo −). */
export function explica1(it, { tt, idioma }) {
  const [x, y] = it.punto;
  const horizontal = x === 0 ? P('La x es 0: te quedas en el eje vertical.', 'x is 0: you stay on the vertical axis.')
    : x > 0 ? P(`La x es ${x}: desde el origen, ${x} a la derecha.`, `x is ${x}: from the origin, ${x} to the right.`)
      : P(`La x es ${numeroTexto(x)}: desde el origen, ${Math.abs(x)} a la izquierda.`, `x is ${numeroTexto(x)}: from the origin, ${Math.abs(x)} to the left.`);
  const vertical = y === 0 ? P('La y es 0: no subes ni bajas.', 'y is 0: you do not go up or down.')
    : y > 0 ? P(`La y es ${y}: ${y} hacia arriba.`, `y is ${y}: ${y} up.`)
      : P(`La y es ${numeroTexto(y)}: ${Math.abs(y)} hacia abajo.`, `y is ${numeroTexto(y)}: ${Math.abs(y)} down.`);
  const q = cuadrante(it.punto);
  const donde = q ? `<li>${tt(P('El punto queda', 'The point is'))} ${tt(CUADRANTE[q])}.</li>` : '';
  const cabecera = it.variante === 'tocar'
    ? tt(P('Empieza en el origen (0, 0). Primero se cuenta la x en horizontal y luego la y en vertical.', 'Start at the origin (0, 0). First count x horizontally and then y vertically.'))
    : tt(P('Desde el origen (0, 0), cuenta cuántos pasos hay hasta el punto en horizontal (x) y en vertical (y).', 'From the origin (0, 0), count how many steps to the point horizontally (x) and vertically (y).'));
  return `<ol class="pasos-ayuda"><li>${cabecera}</li><li>${tt(horizontal)}</li><li>${tt(vertical)}</li>${donde}</ol><p>${tt(P(
    `El punto ${it.letra} es`, `Point ${it.letra} is`,
  ))} ${cuenta(`${it.letra}${puntoTexto(it.punto, idioma)}`)}.</p>`;
}

/** Ej. 2: prueba de la recta vertical (gráfica) o de las x repetidas (tabla). */
export function explica2(it, { tt }) {
  if (it.variante === 'grafica') {
    const si = formaEsFuncion(it.forma);
    if (si) {
      return `<ol class="pasos-ayuda"><li>${tt(P('Una gráfica es de una función si cada x tiene <strong>una sola</strong> y: cualquier recta vertical la corta, como mucho, en un punto.', 'A graph is that of a function if each x has <strong>only one</strong> y: any vertical line crosses it at most once.'))}</li><li>${tt(P('Pasa mentalmente rectas verticales por la gráfica: ninguna la corta en dos puntos.', 'Slide vertical lines across the graph in your mind: none of them crosses it twice.'))}</li></ol><p>${tt(P('Sí es una función', 'Yes, it is a function'))}.</p>`;
    }
    const c = cortesVerticales(it);
    const ejemplo = c ? `<li>${tt(P(`Por ejemplo, la recta vertical x = ${numeroTexto(c[0])} corta la gráfica en dos puntos, con y = ${numeroTexto(c[1])} y con y = ${numeroTexto(c[2])}: a una misma x le tocan dos y.`, `For example, the vertical line x = ${numeroTexto(c[0])} crosses the graph at two points, with y = ${numeroTexto(c[1])} and with y = ${numeroTexto(c[2])}: one x gets two y values.`))}</li>` : '';
    return `<ol class="pasos-ayuda"><li>${tt(P('Una gráfica es de una función si cada x tiene <strong>una sola</strong> y: cualquier recta vertical la corta, como mucho, en un punto.', 'A graph is that of a function if each x has <strong>only one</strong> y: any vertical line crosses it at most once.'))}</li><li>${tt(P('Pasa mentalmente rectas verticales por la gráfica y mira si alguna la corta en dos puntos.', 'Slide vertical lines across the graph in your mind and see whether one crosses it twice.'))}</li>${ejemplo}</ol><p>${tt(P('No es una función', 'No, it is not a function'))}.</p>`;
  }
  const mira = tt(P('Una tabla es una función si cada x aparece <strong>con una sola</strong> y. Que se repita una y no importa.', 'A table is a function if each x appears <strong>with only one</strong> y. A repeated y does not matter.'));
  const pasos = [`<li>${mira}</li>`];
  if (it.pregunta === 'si') {
    const mala = it.opciones.map((t, i) => [t, i]).filter(([, i]) => i !== it.correcta).map(([t]) => xRepetida(t));
    pasos.push(`<li>${tt(P('Mira las x de cada tabla. En las otras tres hay una x repetida con distinta y:', 'Look at the x values of each table. In the other three one x is repeated with a different y:'))} ${mala.map(m => cuenta(`x = ${numeroTexto(m[0])} → y = ${numeroTexto(m[1])} ${tt(P('e', 'and'))} y = ${numeroTexto(m[2])}`)).join('; ')}.</li>`);
    pasos.push(`<li>${tt(P('En la tabla buena todas las x son distintas.', 'In the right table all the x values are different.'))}</li>`);
    return `<ol class="pasos-ayuda">${pasos.join('')}</ol><p>${tt(P('La función es la tabla', 'The function is table'))} ${cuenta(it.correcta + 1)}.</p>`;
  }
  const m = xRepetida(it.opciones[it.correcta]);
  pasos.push(`<li>${tt(P('Mira las x de cada tabla. En la buena hay una x repetida con distinta y:', 'Look at the x values of each table. In the right one an x is repeated with a different y:'))} ${cuenta(`x = ${numeroTexto(m[0])} → y = ${numeroTexto(m[1])} ${tt(P('e', 'and'))} y = ${numeroTexto(m[2])}`)}.</li>`);
  pasos.push(`<li>${tt(P('En las otras tres cada x aparece con una sola y (aunque alguna y se repita).', 'In the other three every x appears with only one y (even if some y is repeated).'))}</li>`);
  return `<ol class="pasos-ayuda">${pasos.join('')}</ol><p>${tt(P('La que no es función es la tabla', 'The table that is not a function is table'))} ${cuenta(it.correcta + 1)}.</p>`;
}

/** Ej. 3: la independiente es la que se elige (o pasa sola); la dependiente, la que resulta. */
export function explica3(it, { tt, idioma }) {
  const r = relacion(it.relacion);
  const base = `<li>${tt(P('Las dos variables son «dependiente» e «independiente»: la <strong>independiente</strong> es la que eliges o la que cambia por sí sola (x); la <strong>dependiente</strong> es la que resulta de la otra (y).', 'The two variables are “dependent” and “independent”: the <strong>independent</strong> one is the one you choose or that changes by itself (x); the <strong>dependent</strong> one is the one that results from the other (y).'))}</li>`;
  if (it.variante === 'variable') {
    const v = it.que === 'independiente' ? r.indep : r.dep;
    return `<ol class="pasos-ayuda">${base}<li>${tt(P(`La frase dice que «${r.dep.nombre.es}» depende de «${r.indep.nombre.es}».`, `The sentence says that “${r.dep.nombre.en}” depends on “${r.indep.nombre.en}”.`))}</li></ol><p>${tt(it.que === 'independiente' ? P('La variable independiente es', 'The independent variable is') : P('La variable dependiente es', 'The dependent variable is'))} ${cuenta(v.nombre[idioma])}.</p>`;
  }
  return `<ol class="pasos-ayuda"><li>${tt(P(`La variable dependiente es «${r.dep.nombre.es}»: es la que resulta de la otra.`, `The dependent variable is “${r.dep.nombre.en}”: it is the one that results from the other.`))}</li><li>${tt(P(`«${r.indep.nombre.es}» se mide en ${unidadTexto(r.indep.unidad, 'es')}; no es esa.`, `“${r.indep.nombre.en}” is measured in ${unidadTexto(r.indep.unidad, 'en')}; it is not that one.`))}</li></ol><p>${tt(P('La unidad de la variable dependiente es', 'The unit of the dependent variable is'))} ${cuenta(unidadTexto(r.dep.unidad, idioma))}.</p>`;
}

/** Ej. 4: se sustituye x en la fórmula y se calcula. */
export function explica4(it, { tt }) {
  const x = it.xs[it.hueco];
  const { m, n, solucion } = it;
  const mult = m * x;
  // Tarea 80: sin repetir una línea cuando no hay nada que multiplicar («y = 0 + 5» → «y = 0 + 5») ni que sumar (n = 0).
  const sustituida = `y = ${suma(producto(m, x), n)}`, multiplicada = `y = ${suma(numeroTexto(mult), n)}`, final = `y = ${numeroTexto(solucion)}`;
  const pasos = [`${tt(P(`Sustituye x por ${numeroTexto(x)}`, `Replace x with ${numeroTexto(x)}`))}: ${cuenta(sustituida)}`];
  if (multiplicada !== sustituida) pasos.push(`${tt(P(n === 0 ? 'Multiplica' : 'Haz la multiplicación', n === 0 ? 'Multiply' : 'Do the multiplication'))}: ${cuenta(multiplicada)}`);
  if (final !== multiplicada) pasos.push(`${tt(P('Suma', 'Add'))}: ${cuenta(final)}`);
  return `${lista(pasos)}<p>${tt(P('El número del hueco es', 'The number in the gap is'))} ${cuenta(numeroTexto(solucion))}.</p>`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Puntos en los cuatro cuadrantes', 'Points in the four quadrants'), detalle: P('Toca un punto o lee sus coordenadas', 'Tap a point or read its coordinates') },
    { nombre: P('¿Es una función?', 'Is it a function?'), detalle: P('Mira si cada x tiene una sola y', 'Check whether each x has only one y') },
    { nombre: P('Variables y unidades', 'Variables and units'), detalle: P('La independiente, la dependiente y su unidad', 'The independent, the dependent and its unit') },
    { nombre: P('Tabla de valores', 'Table of values'), detalle: P('Calcula el hueco de la tabla de una función', 'Work out the gap in the table of a function') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has tocado', 'You tapped'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso_punto: P('Toca un punto de la cuadrícula.', 'Tap a point on the grid.'),
    no_entiendo: P('No entiendo lo que has escrito.', 'I do not understand what you typed.'),
    si: P('Sí', 'Yes'),
    no: P('No', 'No'),
    tabla: P('Tabla', 'Table'),
  },
  ej1: {
    introduccion: P(
      `<p>Un punto del plano se da con dos números, <strong>(x, y)</strong>. La <strong>x</strong> se cuenta en horizontal desde el origen (a la derecha es positiva, a la izquierda negativa) y la <strong>y</strong> en vertical (hacia arriba es positiva, hacia abajo negativa). Los dos ejes dividen el plano en <strong>cuatro cuadrantes</strong>. El orden importa: (3, −2) y (−2, 3) son puntos distintos.</p>
        ${ejemplo('Punto (3, −2)', 'x = 3: 3 a la derecha; y = −2: 2 hacia abajo', 'Queda abajo a la derecha', 'Punto (3, −2) marcado')}`,
      `<p>A point of the plane is given by two numbers, <strong>(x, y)</strong>. <strong>x</strong> is counted horizontally from the origin (to the right it is positive, to the left negative) and <strong>y</strong> vertically (up is positive, down negative). The two axes split the plane into <strong>four quadrants</strong>. The order matters: (3, −2) and (−2, 3) are different points.</p>
        ${ejemplo('Point (3, −2)', 'x = 3: 3 to the right; y = −2: 2 down', 'It is in the lower right', 'Point (3, −2) marked')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Una <strong>función</strong> asigna a cada valor de x <strong>un solo</strong> valor de y. En una gráfica se comprueba con rectas verticales: si alguna recta vertical corta la gráfica en dos puntos, no es una función. En una tabla, una función no puede tener la misma x con dos y distintas (pero sí la misma y con dos x distintas).</p>
        ${ejemplo('Tabla: x = 1, 2, 2; y = 5, 3, 4', 'La x = 2 aparece con y = 3 y con y = 4', 'Una x con dos y', 'No es una función')}`,
      `<p>A <strong>function</strong> gives each value of x <strong>only one</strong> value of y. On a graph you check it with vertical lines: if some vertical line crosses the graph at two points, it is not a function. In a table, a function cannot have the same x with two different y values (but the same y with two different x values is fine).</p>
        ${ejemplo('Table: x = 1, 2, 2; y = 5, 3, 4', 'x = 2 appears with y = 3 and with y = 4', 'One x with two y values', 'Not a function')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En una función, la <strong>variable independiente</strong> (x) es la que eliges o la que cambia por sí sola, y la <strong>variable dependiente</strong> (y) es la que resulta de ella: «y depende de x». Cada variable se mide en una <strong>unidad</strong> (euros, minutos, litros…).</p>
        ${ejemplo('El precio de las patatas depende de los kilos que compras', 'Independiente: kilos (kg); dependiente: precio (€)', 'El precio depende de los kilos', 'Variable dependiente: precio, en €')}`,
      `<p>In a function, the <strong>independent variable</strong> (x) is the one you choose or that changes by itself, and the <strong>dependent variable</strong> (y) is the one that results from it: “y depends on x”. Each variable is measured in a <strong>unit</strong> (euros, minutes, litres…).</p>
        ${ejemplo('The price of potatoes depends on the kilos you buy', 'Independent: kilos (kg); dependent: price (€)', 'The price depends on the kilos', 'Dependent variable: price, in €')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una función como <strong>y = 2x + 1</strong> dice cómo calcular y a partir de x. Una <strong>tabla de valores</strong> recoge varias parejas: se sustituye x por cada número, se multiplica y se suma. Cuidado con los números negativos: 2·(−3) = −6.</p>
        ${ejemplo('y = 2x + 1; x = −3', '2·(−3) + 1 = −6 + 1', 'y = −5', 'Hueco: −5')}`,
      `<p>A function like <strong>y = 2x + 1</strong> tells you how to work out y from x. A <strong>table of values</strong> collects several pairs: you replace x with each number, multiply and add. Be careful with negative numbers: 2·(−3) = −6.</p>
        ${ejemplo('y = 2x + 1; x = −3', '2·(−3) + 1 = −6 + 1', 'y = −5', 'Gap: −5')}`,
    ),
  },
  pista: {
    'coordenadas-al-reves': P('Tienes las coordenadas cambiadas: el primer número es la x (horizontal) y el segundo la y (vertical).', 'The coordinates are swapped: the first number is x (horizontal) and the second is y (vertical).'),
    'signo-de-x': P('La x tiene el signo cambiado: un número negativo está a la izquierda del cero.', 'The sign of x is changed: a negative number is to the left of zero.'),
    'signo-de-y': P('La y tiene el signo cambiado: un número negativo está por debajo del cero.', 'The sign of y is changed: a negative number is below zero.'),
    'otro-punto': P('Ese no es el punto: cuenta la x en horizontal y luego la y en vertical desde el origen.', 'That is not the point: count x horizontally and then y vertically from the origin.'),
    'da-por-funcion-lo-que-no-lo-es': P('Mira las rectas verticales: alguna corta la gráfica en dos puntos, es decir, una x con dos y.', 'Look at the vertical lines: one of them crosses the graph at two points, that is, one x with two y values.'),
    'rechaza-una-funcion': P('Ninguna recta vertical corta esta gráfica en dos puntos: cada x tiene una sola y, así que sí es una función.', 'No vertical line crosses this graph twice: each x has only one y, so it is a function.'),
    'horizontal-no-es-funcion': P('Una recta horizontal sí es una función: cada x tiene una sola y (siempre la misma).', 'A horizontal line is a function: each x has only one y (always the same one).'),
    'no-mira-las-x-repetidas': P('Lo que decide es si una x se repite con distinta y; mira las x de cada tabla.', 'What decides it is whether an x is repeated with a different y; look at the x values of each table.'),
    'y-repetida-no-es-problema': P('Que se repita una y no importa: lo que impide ser función es una x repetida con distinta y.', 'A repeated y does not matter: what stops it from being a function is an x repeated with a different y.'),
    'independiente-por-dependiente': P('Al revés: la independiente es la que eliges o cambia sola, y la dependiente resulta de ella («depende de…»).', 'The other way round: the independent one is the one you choose or that changes by itself, and the dependent one results from it (“depends on…”).'),
    'unidad-de-la-otra-variable': P('Esa es la unidad de la otra variable (la independiente); pregunta por la dependiente.', 'That is the unit of the other variable (the independent one); the question is about the dependent one.'),
    'unidad-de-otra-magnitud': P('Esa unidad no mide lo que pide la variable: piensa si es dinero, tiempo, longitud…', 'That unit does not measure what the variable is: think whether it is money, time, length…'),
    'x-sin-signo': P('Has usado la x sin su signo: si x es negativa, hay que sustituirla con su signo.', 'You used x without its sign: if x is negative you must substitute it with its sign.'),
    'n-con-signo-cambiado': P('El número que se suma o resta al final lleva su signo: no se cambia.', 'The number added or subtracted at the end keeps its sign: you do not change it.'),
    'suma-en-vez-de-producto': P('El número de delante de la x multiplica a la x: no se suma.', 'The number in front of x multiplies x: it is not added.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const que = puntos ? TX.comunes.tus_puntos : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(que)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { etiqueta, opciones3 };
