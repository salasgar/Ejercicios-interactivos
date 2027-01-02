// Textos de «Función lineal y afín» de 2.º (ficha 37 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/graficas.js';
import {
  txt, par, rectaTxt, VENTANA, tablaDe, XS_TABLA, nombreError, ERRORES_PROPIOS, puntosDeSolucion, tipoDe,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const MENOS = '−';
const Q = x => G.exacto(x);
const solucion = (tt, t) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(t)}</p>`;

// --- Figuras ------------------------------------------------------------------------------------

const ALT_RECTA = P(
  'Una recta dibujada sobre unos ejes con cuadrícula, de −6 a 6 en los dos ejes.',
  'A straight line drawn on axes with a grid, from −6 to 6 on both axes.',
);
const ALT_VACIO = P(
  'Unos ejes con cuadrícula, de −6 a 6 en los dos ejes, sin ninguna recta todavía.',
  'Axes with a grid, from −6 to 6 on both axes, with no line yet.',
);

const dibujo = (elementos, alt, idioma) => G.plano({ x: VENTANA.x, y: VENTANA.y, elementos, idioma, alt });
/** La recta del ítem (ej. 2 gráfica, ej. 3 leer-gráfica, ej. 4 gráfica); en el ej. 2 con los dos cruces marcados. */
export function figura(it, idioma = 'es') {
  if (it.ej === 3 && it.modo === 'dibujar') return dibujo([], ALT_VACIO, idioma);
  const elementos = [{ tipo: 'recta', m: it.m, n: it.n }, ...(it.marcados ?? []).map(([x, y]) => ({ tipo: 'punto', x, y }))];
  return dibujo(elementos, ALT_RECTA, idioma);
}
export function figuraOpcion(it, i, idioma = 'es') {
  const o = it.opciones[i], letra = 'ABCD'[i];
  return G.plano({ x: VENTANA.x, y: VENTANA.y, elementos: [{ tipo: 'recta', m: o.m, n: o.n }], idioma, alt: P(`Gráfica ${letra}`, `Graph ${letra}`) });
}
/** La tabla de una opción del ej. 1 (x = 1, 2, 3, 4) como HTML. */
export function tablaHtml(o, idioma = 'es') {
  const ys = tablaDe(o);
  return `<table class="tabla-valores"><tr><th>x</th>${XS_TABLA.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>y</th>${ys.map(y => `<td>${txt(y, idioma)}</td>`).join('')}</tr></table>`;
}

// --- Enunciados -----------------------------------------------------------------------------------

const pregunta = t => `<p class="instruccion">${t}</p>`;
const ecuacion = t => `<p class="ecuacion">${t}</p>`;

export const enunciado1 = (it, idioma) => (it.modo === 'grafica'
  ? pregunta(idioma === 'en' ? 'Which of these graphs is a direct proportion (y = mx)?' : '¿Cuál de estas gráficas es la de una función de proporcionalidad directa (y = mx)?')
  : pregunta(idioma === 'en' ? 'Which of these tables is a direct proportion (y = mx)?' : '¿Cuál de estas tablas es la de una función de proporcionalidad directa (y = mx)?'));

export const enunciado2 = (it, idioma) => {
  const [a, b] = it.puntos ?? [];
  if (it.modo === 'grafica') return pregunta(idioma === 'en' ? 'What is the gradient (slope) of this line? Use the two marked points. Write a number or a fraction (for example 2 or 3/2).' : '¿Cuál es la pendiente de esta recta? Usa los dos puntos marcados. Escribe un número o una fracción (por ejemplo 2 o 3/2).');
  if (it.modo === 'expresion') return `${ecuacion(rectaTxt(it, idioma))}${pregunta(idioma === 'en' ? 'What is the gradient (slope) of this line? Write a number or a fraction (for example 2 or 3/2).' : '¿Cuál es la pendiente de esta recta? Escribe un número o una fracción (por ejemplo 2 o 3/2).')}`;
  return `${ecuacion(idioma === 'en' ? `A line goes through ${par(a, idioma)} and ${par(b, idioma)}.` : `Una recta pasa por ${par(a, idioma)} y ${par(b, idioma)}.`)}${pregunta(idioma === 'en' ? 'What is its gradient (slope)? Write a number or a fraction (for example 2 or 3/2).' : '¿Cuál es su pendiente? Escribe un número o una fracción (por ejemplo 2 o 3/2).')}`;
};

export const enunciado3 = (it, idioma) => {
  if (it.modo === 'dibujar') return `${ecuacion(rectaTxt(it, idioma))}${pregunta(idioma === 'en' ? 'Draw this line: tap two points of the line on the grid, then press “Check”.' : 'Dibuja esta recta: toca dos puntos de la recta en la cuadrícula y pulsa «Comprobar».')}`;
  const q = pregunta(idioma === 'en' ? 'What is the y-intercept (the value of y where the line crosses the vertical axis)? Write a number.' : '¿Cuál es la ordenada en el origen (el valor de y donde la recta corta al eje vertical)? Escribe un número.');
  return it.modo === 'leer-grafica' ? q : `${ecuacion(rectaTxt(it, idioma))}${q}`;
};

export const enunciado4 = (it, idioma) => (it.modo === 'expresion'
  ? `${ecuacion(rectaTxt(it, idioma))}${pregunta(idioma === 'en' ? 'What kind of function is this?' : '¿Qué tipo de función es esta?')}`
  : pregunta(idioma === 'en' ? 'What kind of function does this graph show?' : '¿Qué tipo de función representa esta gráfica?'));

// --- Explicaciones ---------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const bueno = it.opciones[it.correcta], letra = 'ABCD'[it.correcta];
  if (it.modo === 'grafica') {
    return `${lista([
      `${tt(P('Una función de proporcionalidad directa es y = mx: su gráfica es una recta que pasa por el origen (0, 0)', 'A direct proportion is y = mx: its graph is a straight line through the origin (0, 0)'))}.`,
      `${tt(P('Mira qué recta pasa justo por el origen; las demás cortan el eje vertical en otro punto', 'Look for the line that goes exactly through the origin; the others cross the vertical axis somewhere else'))}.`,
    ])}${solucion(tt, `${tt(P('la gráfica', 'graph'))} ${letra}`)}`;
  }
  const div = idioma === 'en' ? '÷' : ':';
  const ys = tablaDe(bueno);
  const cocientes = XS_TABLA.map((x, k) => `${txt(ys[k], idioma)} ${div} ${x} = ${txt(Q(ys[k]).dividir(Q(x)), idioma)}`).join('; ');
  return `${lista([
    `${tt(P('En una proporcionalidad directa (y = mx) el cociente y : x es siempre el mismo número, m', 'In a direct proportion (y = mx) the quotient y ÷ x is always the same number, m'))}.`,
    `${tt(P('Calcula y : x en cada columna de la tabla buena', 'Work out y ÷ x in each column of the right table'))}: ${cuenta(cocientes)}.`,
    `${tt(P('En las otras tablas el cociente cambia de una columna a otra', 'In the other tables the quotient changes from one column to the next'))}.`,
  ])}${solucion(tt, `${tt(P('la tabla', 'table'))} ${letra} (${rectaTxt(bueno, idioma)})`)}`;   // tarea 80: «y = x», no «y = 1x»
}

export function explica2(it, { tt, idioma }) {
  const div = idioma === 'en' ? '÷' : ':';
  if (it.modo === 'expresion') {
    return `${lista([
      `${tt(P('En y = mx + n, la pendiente es m, el número que multiplica a x', 'In y = mx + n, the gradient is m, the number that multiplies x'))}.`,
      `${tt(P('En', 'In'))} ${cuenta(rectaTxt(it, idioma))}: m = ${txt(it.m, idioma)}.`,
    ])}${solucion(tt, `m = ${txt(it.resp, idioma)}`)}`;
  }
  const [[x1, y1], [x2, y2]] = it.modo === 'grafica' ? it.marcados : it.puntos;
  const dy = y2 - y1, dx = x2 - x1;
  return `${lista([
    `${tt(it.modo === 'grafica' ? P('Fíjate en los dos puntos marcados, que están en cruces de la cuadrícula:', 'Look at the two marked points, which sit on grid crossings:') : P('Los dos puntos de la recta son', 'The two points of the line are'))} ${par([x1, y1], idioma)} ${tt(P('y', 'and'))} ${par([x2, y2], idioma)}.`,
    `${tt(P('La pendiente es lo que cambia y dividido entre lo que cambia x', 'The gradient is the change in y divided by the change in x'))}: ${cuenta(`(${txt(y2, idioma)} ${MENOS} ${y1 < 0 ? `(${txt(y1, idioma)})` : txt(y1, idioma)}) ${div} (${txt(x2, idioma)} ${MENOS} ${x1 < 0 ? `(${txt(x1, idioma)})` : txt(x1, idioma)}) = ${txt(dy, idioma)} ${div} ${dx < 0 ? `(${txt(dx, idioma)})` : txt(dx, idioma)}`)}.`,
  ])}${solucion(tt, `m = ${txt(it.resp, idioma)}`)}`;
}

export function explica3(it, { tt, idioma }) {
  if (it.modo === 'dibujar') {
    const [a, b] = puntosDeSolucion(it);
    return `${lista([
      `${tt(P('La ordenada en el origen n es donde la recta corta al eje vertical: pasa por el punto (0, n)', 'The y-intercept n is where the line crosses the vertical axis: it goes through the point (0, n)'))}. ${tt(P('Aquí', 'Here'))} n = ${txt(it.n, idioma)}: ${cuenta(par(a, idioma))}.`,
      `${tt(P('Busca otro punto dando un valor a x', 'Find another point by giving x a value'))}: x = ${txt(b[0], idioma)} ${tt(P('da', 'gives'))} y = ${txt(b[1], idioma)}, ${tt(P('el punto', 'the point'))} ${cuenta(par(b, idioma))}.`,
    ])}${solucion(tt, `${par(a, idioma)} ${tt(P('y', 'and'))} ${par(b, idioma)}`)}`;
  }
  const pasos = it.modo === 'leer-grafica'
    ? [`${tt(P('La ordenada en el origen es el valor de y donde la recta corta al eje vertical (donde x = 0)', 'The y-intercept is the value of y where the line crosses the vertical axis (where x = 0)'))}.`,
      `${tt(P('Mira en qué punto del eje vertical corta la recta', 'Look at the point of the vertical axis where the line crosses'))}.`]
    : [`${tt(P('En y = mx + n, la ordenada en el origen es n, el número que va solo, sin x', 'In y = mx + n, the y-intercept is n, the number on its own, without x'))}.`,
      `${tt(P('Se ve dando a x el valor 0', 'You can see it by giving x the value 0'))}: y = ${txt(Q(it.m).multiplicar(Q(0)).sumar(Q(it.n)), idioma)}.`];
  return `${lista(pasos)}${solucion(tt, `n = ${txt(it.resp, idioma)}`)}`;
}

export const ETIQUETAS4 = {
  constante: P('Constante (y = n)', 'Constant (y = n)'),
  directa: P('De proporcionalidad directa (y = mx, con m ≠ 0)', 'Direct proportion (y = mx, with m ≠ 0)'),
  afin: P('Afín (y = mx + n, con m ≠ 0 y n ≠ 0)', 'Linear (y = mx + n, with m ≠ 0 and n ≠ 0)'),
};

export function explica4(it, { tt }) {
  const t = tipoDe(it);
  const porExpresion = {
    constante: P('No lleva x: la y vale siempre lo mismo (m = 0)', 'It has no x: y is always the same (m = 0)'),
    directa: P('Lleva x pero ningún número sumado (n = 0)', 'It has x but no number added (n = 0)'),
    afin: P('Lleva x y además un número sumado o restado (m ≠ 0 y n ≠ 0)', 'It has x and also a number added or subtracted (m ≠ 0 and n ≠ 0)'),
  };
  const porGrafica = {
    constante: P('La recta es horizontal: y vale siempre lo mismo (m = 0)', 'The line is horizontal: y is always the same (m = 0)'),
    directa: P('La recta es inclinada y pasa por el origen (0, 0)', 'The line slopes and goes through the origin (0, 0)'),
    afin: P('La recta es inclinada y no pasa por el origen', 'The line slopes and does not go through the origin'),
  };
  return `${lista([
    `${tt(it.modo === 'expresion' ? P('Mira la expresión: ¿lleva x? ¿lleva un número sumado?', 'Look at the expression: does it have x? Is a number added?') : P('Mira la recta: ¿es horizontal? ¿pasa por el origen?', 'Look at the line: is it horizontal? Does it go through the origin?'))}`,
    `${tt((it.modo === 'expresion' ? porExpresion : porGrafica)[t])}.`,
  ])}${solucion(tt, tt(ETIQUETAS4[t]))}`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Proporcionalidad directa', 'Direct proportion'), detalle: P('Reconoce y = mx en gráficas y tablas', 'Spot y = mx in graphs and tables') },
    { nombre: P('La pendiente', 'The gradient'), detalle: P('Calcúlala desde la gráfica, la expresión o dos puntos', 'Find it from a graph, an expression or two points') },
    { nombre: P('Ordenada en el origen', 'The y-intercept'), detalle: P('Dibuja la recta o lee la n de y = mx + n', 'Draw the line or read n in y = mx + n') },
    { nombre: P('Constante, directa o afín', 'Constant, direct or linear'), detalle: P('¿De qué tipo es?', 'What kind is it?') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has marcado', 'You marked'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número o una fracción (por ejemplo 2, −1,5 o 3/2).', 'Type a number or a fraction (for example 2, −1.5 or 3/2).'),
    aviso_puntos: P('Toca dos puntos de la recta (o muévelos con las flechas).', 'Tap two points of the line (or move them with the arrow keys).'),
  },
  ej1: {
    introduccion: P(
      `<p>Una función de <strong>proporcionalidad directa</strong> es <strong>y = mx</strong>. Su gráfica es una <strong>recta que pasa por el origen</strong> y, en su tabla, el cociente <strong>y : x</strong> es siempre el mismo.</p>
        ${ejemplo('y = 3x: x = 1, 2, 3 da y = 3, 6, 9', '3 : 1 = 6 : 2 = 9 : 3 = 3', 'El cociente es siempre 3: es de proporcionalidad directa')}`,
      `<p>A <strong>direct proportion</strong> is <strong>y = mx</strong>. Its graph is a <strong>straight line through the origin</strong> and, in its table, the quotient <strong>y ÷ x</strong> is always the same.</p>
        ${ejemplo('y = 3x: x = 1, 2, 3 gives y = 3, 6, 9', '3 ÷ 1 = 6 ÷ 2 = 9 ÷ 3 = 3', 'The quotient is always 3: it is a direct proportion')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>pendiente</strong> m de una recta dice cuánto sube (o baja) <strong>y</strong> cuando <strong>x</strong> avanza una unidad. Con dos puntos: <strong>m = (y₂ − y₁) : (x₂ − x₁)</strong>. En <strong>y = mx + n</strong> es el número que multiplica a x.</p>
        ${ejemplo('La recta pasa por (1, 2) y (3, 8)', 'm = (8 − 2) : (3 − 1) = 6 : 2', 'La pendiente es 3')}`,
      `<p>The <strong>gradient</strong> m of a line tells you how much <strong>y</strong> goes up (or down) when <strong>x</strong> increases by one. With two points: <strong>m = (y₂ − y₁) ÷ (x₂ − x₁)</strong>. In <strong>y = mx + n</strong> it is the number that multiplies x.</p>
        ${ejemplo('The line goes through (1, 2) and (3, 8)', 'm = (8 − 2) ÷ (3 − 1) = 6 ÷ 2', 'The gradient is 3')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En <strong>y = mx + n</strong>, la <strong>ordenada en el origen</strong> es <strong>n</strong>: el valor de y cuando x = 0, es decir, donde la recta corta al <strong>eje vertical</strong>. Para dibujar la recta, empieza por el punto (0, n).</p>
        ${ejemplo('y = 2x + 3', 'Si x = 0, y = 3: la recta pasa por (0, 3)', 'La ordenada en el origen es 3')}`,
      `<p>In <strong>y = mx + n</strong>, the <strong>y-intercept</strong> is <strong>n</strong>: the value of y when x = 0, that is, where the line crosses the <strong>vertical axis</strong>. To draw the line, start from the point (0, n).</p>
        ${ejemplo('y = 2x + 3', 'If x = 0, y = 3: the line goes through (0, 3)', 'The y-intercept is 3')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Tres tipos de recta: <strong>constante</strong> (y = n, horizontal), de <strong>proporcionalidad directa</strong> (y = mx, inclinada y por el origen) y <strong>afín</strong> (y = mx + n, inclinada y sin pasar por el origen).</p>
        ${ejemplo('y = 2x − 5', 'Lleva x y un número restado: m ≠ 0 y n ≠ 0', 'Es afín')}`,
      `<p>Three kinds of line: <strong>constant</strong> (y = n, horizontal), <strong>direct proportion</strong> (y = mx, sloping and through the origin) and <strong>linear</strong> (y = mx + n, sloping and not through the origin).</p>
        ${ejemplo('y = 2x − 5', 'It has x and a number subtracted: m ≠ 0 and n ≠ 0', 'It is linear (y = mx + n)')}`,
    ),
  },
  pista: {
    'afin-por-directa': P('Esa recta no pasa por el origen: tiene un número sumado o restado (n ≠ 0), así que no es y = mx.', 'That one does not go through the origin: it has a number added or subtracted (n ≠ 0), so it is not y = mx.'),
    'constante-por-directa': P('Esa es constante: y vale siempre lo mismo. En y = mx, y cambia cuando cambia x.', 'That one is constant: y is always the same. In y = mx, y changes when x changes.'),
    'da-la-ordenada': P('Has dado el número que va solo (la ordenada), no el que multiplica a x (la pendiente).', 'You gave the number on its own (the y-intercept), not the one that multiplies x (the gradient).'),
    'pendiente-invertida': P('Has dividido al revés: la pendiente es lo que cambia y dividido entre lo que cambia x.', 'You divided the wrong way round: the gradient is the change in y divided by the change in x.'),
    'signo-cambiado': P('El número es casi ese, pero con el signo cambiado: fíjate en si la recta sube o baja al ir hacia la derecha.', 'The number is nearly that, but with the wrong sign: check whether the line goes up or down as you move right.'),
    'solo-resta-y': P('Has restado las y pero te falta dividir entre lo que cambia x.', 'You subtracted the y-values but you still need to divide by the change in x.'),
    'da-la-pendiente': P('Has dado la pendiente (lo que multiplica a x); la ordenada es el número que va solo, el valor de y cuando x = 0.', 'You gave the gradient (what multiplies x); the y-intercept is the number on its own, the value of y when x = 0.'),
    'corte-con-el-eje-x': P('Has dado el corte con el eje horizontal; la ordenada es donde corta al eje vertical.', 'You gave where it crosses the horizontal axis; the y-intercept is where it crosses the vertical axis.'),
    'recta-por-el-origen': P('Esa recta tiene la misma pendiente pero pasa por el origen: te falta subir o bajar n unidades.', 'That line has the same gradient but goes through the origin: you still need to move it up or down by n.'),
    'ordenada-con-signo-cambiado': P('Esa recta corta al eje vertical en −n en vez de en n.', 'That line crosses the vertical axis at −n instead of n.'),
    'constante-con-pendiente': P('Esa recta está inclinada: una recta constante es horizontal.', 'That line slopes: a constant line is horizontal.'),
    'pendiente-en-constante': P('Esa recta es horizontal: no sube ni baja, así que es constante.', 'That line is horizontal: it does not go up or down, so it is constant.'),
    'no-mira-la-ordenada': P('Las dos están inclinadas; lo que las distingue es si pasan por el origen (n = 0) o no (n ≠ 0).', 'Both slope; what tells them apart is whether they go through the origin (n = 0) or not (n ≠ 0).'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = puntos ? TX.comunes.tus_puntos : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
