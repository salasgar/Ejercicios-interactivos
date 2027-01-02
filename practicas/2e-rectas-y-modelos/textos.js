// Textos de «Rectas y modelos» de 2.º (ficha 38 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/graficas.js';
import {
  txt, par, rectaTxt, rectaDe, VENTANA, tablaDe, XS_TABLA, nombreError, ERRORES_PROPIOS, puntosPendiente, CONTEXTOS2,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const MENOS = '−';
const Q = x => G.exacto(x);
const solucion = (tt, t) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(t)}</p>`;
/** Tarea 80: una cantidad de dinero con céntimos va con dos cifras («3,50 €», no «3,5 €»); las enteras, sin ellas («25 €»). */
const eur = (x, idioma) => (Q(x).esEntera() ? txt(x, idioma) : Q(x).valor().toFixed(2).replace('.', idioma === 'en' ? '.' : ','));
/** Un número entre paréntesis si es negativo o fracción (para ponerlo detrás de un signo o de un producto). */
const pa = (x, idioma) => (Q(x).valor() < 0 || !Q(x).esEntera() ? `(${txt(x, idioma)})` : txt(x, idioma));

// --- Figuras ------------------------------------------------------------------------------------

const ALT_RECTA = P(
  'Una recta dibujada sobre unos ejes con cuadrícula, de −6 a 6 en los dos ejes.',
  'A straight line drawn on axes with a grid, from −6 to 6 on both axes.',
);
const dibujo = (elementos, alt, idioma) => G.plano({ x: VENTANA.x, y: VENTANA.y, elementos, idioma, alt });
/** La recta del ítem (ej. 1 gráfica, ej. 3 «gráfica → expresión»). */
export const figura = (it, idioma = 'es') => dibujo([{ tipo: 'recta', m: it.m, n: it.n }], ALT_RECTA, idioma);
export function figuraOpcion(it, i, idioma = 'es') {
  const o = it.opciones[i], letra = 'ABCD'[i];
  return G.plano({ x: VENTANA.x, y: VENTANA.y, elementos: [{ tipo: 'recta', m: o.m, n: o.n }], idioma, alt: P(`Gráfica ${letra}`, `Graph ${letra}`) });
}
/** La tabla de la función dada en el ej. 3 (x = −2, −1, 1, 2) como HTML. */
export function tablaHtml(o, idioma = 'es') {
  const ys = tablaDe(o);
  return `<table class="tabla-valores"><tr><th>x</th>${XS_TABLA.map(x => `<td>${txt(x, idioma)}</td>`).join('')}</tr><tr><th>y</th>${ys.map(y => `<td>${txt(y, idioma)}</td>`).join('')}</tr></table>`;
}

// --- Enunciados -----------------------------------------------------------------------------------

const pregunta = t => `<p class="instruccion">${t}</p>`;
const ecuacion = t => `<p class="ecuacion">${t}</p>`;

export const enunciado1 = (it, idioma) => {
  const q = idioma === 'en'
    ? 'Write the gradient m and the y-intercept n of the line y = mx + n. Use numbers or fractions (for example 2 or 3/2).'
    : 'Escribe la pendiente m y la ordenada en el origen n de la recta y = mx + n. Usa números o fracciones (por ejemplo 2 o 3/2).';
  if (it.modo === 'grafica') return pregunta(q);
  const [a, b] = it.puntos;
  return `${ecuacion(idioma === 'en' ? `A line goes through ${par(a, idioma)} and ${par(b, idioma)}.` : `Una recta pasa por ${par(a, idioma)} y ${par(b, idioma)}.`)}${pregunta(q)}`;
};

/** Cómo se escriben las cantidades de cada contexto. */
const TEXTO2 = {
  taxi: (it, i) => (i === 'en'
    ? `A taxi charges ${eur(it.a, i)} € to start and ${eur(it.b, i)} € for every kilometre. How much does a ${txt(it.x, i)} km ride cost?`
    : `Un taxi cobra ${eur(it.a, i)} € de bajada de bandera y ${eur(it.b, i)} € por cada kilómetro. ¿Cuánto cuesta un trayecto de ${txt(it.x, i)} km?`),
  gimnasio: (it, i) => (i === 'en'
    ? `A gym charges a ${eur(it.a, i)} € joining fee and ${eur(it.b, i)} € a month. How much do you pay in total in ${txt(it.x, i)} months?`
    : `Un gimnasio cobra ${eur(it.a, i)} € de matrícula y ${eur(it.b, i)} € al mes. ¿Cuánto se paga en total en ${txt(it.x, i)} meses?`),
  bici: (it, i) => (i === 'en'
    ? `To hire a bike you pay a ${eur(it.a, i)} € fee plus ${eur(it.b, i)} € for every hour. How much does it cost to hire it for ${txt(it.x, i)} hours?`
    : `Para alquilar una bicicleta se paga una cuota de ${eur(it.a, i)} € más ${eur(it.b, i)} € por cada hora. ¿Cuánto cuesta alquilarla ${txt(it.x, i)} horas?`),
  fontanero: (it, i) => (i === 'en'
    ? `A plumber charges ${eur(it.a, i)} € for the call-out and ${eur(it.b, i)} € for every hour of work. How much does a ${txt(it.x, i)}-hour repair cost?`
    : `Un fontanero cobra ${eur(it.a, i)} € por el desplazamiento y ${eur(it.b, i)} € por cada hora de trabajo. ¿Cuánto cuesta una reparación de ${txt(it.x, i)} horas?`),
  deposito: (it, i) => (i === 'en'
    ? `A tank holds ${txt(it.a, i)} litres and empties at ${txt(it.b, i)} litres per minute. How many litres are left after ${txt(it.x, i)} minutes?`
    : `Un depósito tiene ${txt(it.a, i)} litros y se vacía a ${txt(it.b, i)} litros por minuto. ¿Cuántos litros quedan al cabo de ${txt(it.x, i)} minutos?`),
  tarjeta: (it, i) => (i === 'en'
    ? `A bus card has ${eur(it.a, i)} € of credit and every journey costs ${eur(it.b, i)} €. How much credit is left after ${txt(it.x, i)} journeys?`
    : `Una tarjeta de autobús tiene ${eur(it.a, i)} € de saldo y cada viaje cuesta ${eur(it.b, i)} €. ¿Cuánto saldo queda después de ${txt(it.x, i)} viajes?`),
};
export const unidad2 = it => CONTEXTOS2[it.ctx].uy;
export const enunciado2 = (it, idioma) => pregunta(TEXTO2[it.ctx](it, idioma));

export const enunciado3 = (it, idioma) => {
  const es = idioma !== 'en';
  if (it.modo === 'expr-grafica') return `${ecuacion(rectaTxt(it, idioma))}${pregunta(es ? '¿Cuál de estas gráficas representa la misma función?' : 'Which of these graphs shows the same function?')}`;
  if (it.modo === 'grafica-expr') return pregunta(es ? '¿Cuál de estas expresiones representa la misma función que esta gráfica?' : 'Which of these formulas shows the same function as this graph?');
  return pregunta(es ? '¿Cuál de estas expresiones representa la misma función que esta tabla?' : 'Which of these formulas shows the same function as this table?');
};

// --- Explicaciones ---------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const [[x1, y1], [x2, y2]] = puntosPendiente(it);
  const dy = y2 - y1, dx = x2 - x1;
  const div = idioma === 'en' ? '÷' : ':';
  const m = Q(it.m), n = Q(it.n);
  const pasoM = `${tt(P('La pendiente es lo que cambia y dividido entre lo que cambia x', 'The gradient is the change in y divided by the change in x'))}: ${cuenta(`(${txt(y2, idioma)} ${MENOS} ${pa(y1, idioma)}) ${div} (${txt(x2, idioma)} ${MENOS} ${pa(x1, idioma)}) = ${txt(dy, idioma)} ${div} ${txt(dx, idioma)} = ${txt(m, idioma)}`)}.`;
  const pasos = it.modo === 'grafica'
    ? [
      `${tt(P('La ordenada en el origen n es el valor de y donde la recta corta al eje vertical', 'The y-intercept n is the value of y where the line crosses the vertical axis'))}: n = ${txt(n, idioma)}.`,
      `${tt(P('Busca dos puntos de la recta que estén en cruces de la cuadrícula', 'Find two points of the line that sit on grid crossings'))}: ${par([x1, y1], idioma)} ${tt(P('y', 'and'))} ${par([x2, y2], idioma)}.`,
      pasoM,
    ]
    : [
      `${tt(P('Primero la pendiente, con los dos puntos', 'First the gradient, using the two points'))} ${par([x1, y1], idioma)} ${tt(P('y', 'and'))} ${par([x2, y2], idioma)}. ${pasoM}`,
      `${tt(P('Después la ordenada: en y = mx + n se pone uno de los puntos y se despeja n', 'Then the y-intercept: put one of the points into y = mx + n and solve for n'))}: n = y ${MENOS} m · x = ${txt(y1, idioma)} ${MENOS} ${pa(m, idioma)} · ${pa(x1, idioma)} = ${txt(n, idioma)}.`,
    ];
  return `${lista(pasos)}${solucion(tt, `m = ${txt(m, idioma)}, n = ${txt(n, idioma)} (${rectaTxt(it, idioma)})`)}`;
}

/** La cuenta del ej. 2 con los números del ítem, paso a paso. */
export function explica2(it, { tt, idioma }) {
  const c = CONTEXTOS2[it.ctx], crece = c.signo === 1;
  const a = Q(it.a), b = Q(it.b), x = Q(it.x);
  const bx = b.multiplicar(x).simplificar();
  const u = c.uy;
  const fija = crece
    ? tt(P('La parte fija (lo que se paga una sola vez) es n; lo que se paga por cada unidad es la pendiente m', 'The fixed part (paid only once) is n; what you pay for each unit is the gradient m'))
    : tt(P('Lo que hay al principio es n; lo que baja por cada unidad es la pendiente m, y es negativa', 'What there is at the start is n; what goes down for each unit is the gradient m, and it is negative'));
  // Tarea 80: sin «1x» ni «−1x» («y = 1x + 4» → «y = x + 4»).
  const coef = Q(it.m).equals(Q(1)) ? '' : Q(it.m).equals(Q(-1)) ? MENOS : txt(it.m, idioma);
  const formula = `y = ${coef}x ${it.n.valor() < 0 ? MENOS : '+'} ${txt(Q(it.n).valor() < 0 ? Q(it.n).opuesta() : it.n, idioma)}`;
  const cuentaPaso = crece
    ? `${txt(b, idioma)} · ${txt(x, idioma)} + ${txt(a, idioma)} = ${txt(bx, idioma)} + ${txt(a, idioma)} = ${txt(it.resp, idioma)}`
    : `${txt(a, idioma)} ${MENOS} ${txt(b, idioma)} · ${txt(x, idioma)} = ${txt(a, idioma)} ${MENOS} ${txt(bx, idioma)} = ${txt(it.resp, idioma)}`;
  return `${lista([
    `${fija}: ${cuenta(`n = ${txt(a, idioma)}, m = ${txt(it.m, idioma)}`)}.`,
    `${tt(P('La función es', 'The function is'))} ${cuenta(formula)}.`,
    `${tt(P('Se pone x', 'Put in x'))} = ${txt(x, idioma)}: ${cuenta(cuentaPaso)}.`,
  ])}${solucion(tt, `y = ${u === '€' ? eur(it.resp, idioma) : txt(it.resp, idioma)} ${u}`)}`;
}

export function explica3(it, { tt, idioma }) {
  const letra = 'ABCD'[it.correcta], bueno = it.opciones[it.correcta];
  const m = Q(it.m), n = Q(it.n);
  const otras = `${tt(P('Las otras tres tienen otra pendiente o cortan al eje vertical en otro punto', 'The other three have a different gradient or cross the vertical axis somewhere else'))}.`;
  let pasos;
  if (it.modo === 'expr-grafica') {
    pasos = [
      `${tt(P('En y = mx + n, la recta corta al eje vertical en (0, n)', 'In y = mx + n, the line crosses the vertical axis at (0, n)'))}: ${cuenta(par([0, n], idioma))}.`,
      `${tt(P('La pendiente m dice cuánto sube (o baja) y al avanzar una unidad en x', 'The gradient m tells you how much y goes up (or down) when x goes up by one'))}: m = ${txt(m, idioma)}.`,
      otras,
    ];
  } else if (it.modo === 'grafica-expr') {
    const [[x1, y1], [x2, y2]] = puntosPendiente(it);
    const div = idioma === 'en' ? '÷' : ':';
    pasos = [
      `${tt(P('La recta corta al eje vertical en el punto', 'The line crosses the vertical axis at the point'))} ${cuenta(par([0, n], idioma))}: n = ${txt(n, idioma)}.`,
      `${tt(P('Con dos cruces de la cuadrícula', 'With two grid crossings'))}, ${par([x1, y1], idioma)} ${tt(P('y', 'and'))} ${par([x2, y2], idioma)}: m = ${txt(y2 - y1, idioma)} ${div} ${txt(x2 - x1, idioma)} = ${txt(m, idioma)}.`,
      otras,
    ];
  } else {
    const ys = tablaDe(it);
    pasos = [
      `${tt(P('Con dos columnas de la tabla (x = 1 y x = 2) se calcula la pendiente', 'With two columns of the table (x = 1 and x = 2) you find the gradient'))}: m = (${txt(ys[3], idioma)} ${MENOS} ${pa(ys[2], idioma)}) ${idioma === 'en' ? '÷' : ':'} (2 ${MENOS} 1) = ${txt(m, idioma)}.`,
      `${tt(P('Se pone un punto en y = mx + n y se despeja n', 'Put one point into y = mx + n and solve for n'))}: n = ${txt(ys[2], idioma)} ${MENOS} ${pa(m, idioma)} · 1 = ${txt(n, idioma)}.`,
      otras,
    ];
  }
  const fin = it.modo === 'expr-grafica' ? `${tt(P('la gráfica', 'graph'))} ${letra}` : `${tt(P('la expresión', 'formula'))} ${letra}: ${rectaDe(bueno, idioma)}`;
  return `${lista(pasos)}${solucion(tt, fin)}`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('La expresión de la recta', 'The equation of a line'), detalle: P('Halla m y n desde la gráfica o dos puntos', 'Find m and n from a graph or two points') },
    { nombre: P('Modeliza y predice', 'Model and predict'), detalle: P('Tarifas y depósitos con y = mx + n', 'Fees and tanks with y = mx + n') },
    { nombre: P('¿La misma función?', 'The same function?'), detalle: P('Expresión, tabla y gráfica', 'Formula, table and graph') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número o una fracción (por ejemplo 2, −1,5 o 3/2).', 'Type a number or a fraction (for example 2, −1.5 or 3/2).'),
  },
  ej1: {
    introduccion: P(
      `<p>Toda recta (no vertical) es <strong>y = mx + n</strong>. La <strong>pendiente m</strong> es lo que cambia y dividido entre lo que cambia x; la <strong>ordenada n</strong> es el valor de y donde la recta corta al eje vertical (x = 0).</p>
        ${ejemplo('La recta pasa por (0, 3) y (2, 7)', 'n = 3 y m = (7 − 3) : (2 − 0) = 2', 'La recta es y = 2x + 3')}`,
      `<p>Every (non-vertical) line is <strong>y = mx + n</strong>. The <strong>gradient m</strong> is the change in y divided by the change in x; the <strong>y-intercept n</strong> is the value of y where the line crosses the vertical axis (x = 0).</p>
        ${ejemplo('The line goes through (0, 3) and (2, 7)', 'n = 3 and m = (7 − 3) ÷ (2 − 0) = 2', 'The line is y = 2x + 3')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Muchas situaciones son una recta <strong>y = mx + n</strong>: <strong>n</strong> es lo que hay (o se paga) una sola vez y <strong>m</strong> lo que cambia por cada unidad (negativa si baja). Con la fórmula se <strong>predice</strong>: se pone el valor de x.</p>
        ${ejemplo('Un parking cobra 2 € de entrada y 3 € por hora: y = 3x + 2', 'Para 4 horas: 3 · 4 + 2 = 12 + 2', 'Cuesta 14 €')}`,
      `<p>Many situations are a line <strong>y = mx + n</strong>: <strong>n</strong> is what there is (or what you pay) just once and <strong>m</strong> is the change for each unit (negative if it goes down). With the formula you <strong>predict</strong>: put in the value of x.</p>
        ${ejemplo('A car park charges 2 € to get in and 3 € per hour: y = 3x + 2', 'For 4 hours: 3 · 4 + 2 = 12 + 2', 'It costs 14 €')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una misma función puede darse con una <strong>expresión</strong>, una <strong>tabla</strong> o una <strong>gráfica</strong>. Son la misma si tienen la <strong>misma pendiente m</strong> y la <strong>misma ordenada n</strong>: se saca m y n de lo que te dan y se compara.</p>
        ${ejemplo('La tabla: x = 1 da y = 5 y x = 2 da y = 7', 'm = (7 − 5) : (2 − 1) = 2 y n = 5 − 2 · 1 = 3', 'Es la función y = 2x + 3')}`,
      `<p>The same function can be given as a <strong>formula</strong>, a <strong>table</strong> or a <strong>graph</strong>. They are the same if they have the <strong>same gradient m</strong> and the <strong>same y-intercept n</strong>: work out m and n from what you are given and compare.</p>
        ${ejemplo('The table: x = 1 gives y = 5 and x = 2 gives y = 7', 'm = (7 − 5) ÷ (2 − 1) = 2 and n = 5 − 2 · 1 = 3', 'It is the function y = 2x + 3')}`,
    ),
  },
  pista: {
    'pendiente-con-signo-cambiado': P('La pendiente es casi esa, pero con el signo cambiado: mira si la recta sube o baja al ir hacia la derecha.', 'The gradient is nearly that, but with the wrong sign: check whether the line goes up or down as you move right.'),
    'pendiente-invertida': P('Has dividido al revés: la pendiente es lo que cambia y dividido entre lo que cambia x.', 'You divided the wrong way round: the gradient is the change in y divided by the change in x.'),
    'intercambia-m-y-n': P('Has puesto la pendiente donde iba la ordenada y al revés: m es lo que multiplica a x y n es el valor de y cuando x = 0.', 'You swapped the gradient and the y-intercept: m is what multiplies x and n is the value of y when x = 0.'),
    'ordenada-con-signo-cambiado': P('La ordenada es casi esa, pero con el signo cambiado: es el valor de y donde la recta corta al eje vertical.', 'The y-intercept is nearly that, but with the wrong sign: it is the value of y where the line crosses the vertical axis.'),
    'signos-cambiados': P('Tanto la pendiente como la ordenada tienen el signo cambiado.', 'Both the gradient and the y-intercept have the wrong sign.'),
    'solo-resta-y': P('Has restado las y pero te falta dividir entre lo que cambia x.', 'You subtracted the y-values but you still need to divide by the change in x.'),
    'pendiente-mal': P('La ordenada está bien, pero la pendiente no: es lo que cambia y dividido entre lo que cambia x.', 'The y-intercept is right, but the gradient is not: it is the change in y divided by the change in x.'),
    'ordenada-mal': P('La pendiente está bien, pero la ordenada no: es el valor de y cuando x = 0.', 'The gradient is right, but the y-intercept is not: it is the value of y when x = 0.'),
    'olvida-la-parte-fija': P('Te falta la parte fija: además de lo que se paga por cada unidad hay que sumar lo que se paga una sola vez.', 'You forgot the fixed part: besides what you pay for each unit, you must add what you pay just once.'),
    'da-lo-gastado': P('Eso es lo que ya se ha ido; pregunta lo que queda, así que hay que restarlo de lo que había al principio.', 'That is what has already gone; the question asks what is left, so you must take it away from what there was at the start.'),
    'suma-sin-multiplicar': P('Lo de cada unidad hay que multiplicarlo por el número de unidades antes de sumar o restar.', 'What happens per unit must be multiplied by the number of units before you add or subtract.'),
    'multiplica-todo-por-x': P('Solo lo de cada unidad se multiplica por x; la parte fija o lo que había al principio se cuenta una sola vez.', 'Only what happens per unit is multiplied by x; the fixed part, or what there was at the start, counts just once.'),
    'signo-de-la-variacion': P('Aquí la cantidad baja: lo que se gasta se resta de lo que había, no se suma.', 'Here the amount goes down: what is used up is subtracted from what there was, not added.'),
    'misma-pendiente-otra-ordenada': P('Esa recta es paralela (misma pendiente) pero corta al eje vertical en otro punto.', 'That line is parallel (same gradient) but crosses the vertical axis at a different point.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
