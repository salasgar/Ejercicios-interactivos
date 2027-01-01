// Textos de «Lee la gráfica» de 2.º (ficha 35 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/graficas.js';
import {
  txt, par, intervaloTxt, ejes, nombreError, ERRORES_PROPIOS, solucion2,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const NBSP = ' ';

const eje = (it, cual, idioma) => ejes(it.ctx, it.caso, idioma)[cual];
const conUnidad = (v, e, idioma) => `${txt(v, idioma)}${e.unidad ? `${NBSP}${e.unidad}` : ''}`;
const nombreEje = e => e.nombre.toLowerCase();

// --- Figuras ------------------------------------------------------------------------------------

const ALT2 = P(
  'Gráfica dibujada sobre unos ejes con cuadrícula. Hay que mirar hasta dónde llega a lo ancho y a lo alto.',
  'A graph drawn on axes with a grid. Look at how far it reaches across and up.',
);

/** El plano del ítem (el alt del ej. 2 no dice los intervalos de los ejes, que son la respuesta). */
export function figura(it, idioma = 'es') {
  const e = ejes(it.ctx, it.caso, idioma);
  return G.plano({
    x: e.x, y: e.y, elementos: G.elementosDe(it.caso), idioma,
    ...(it.ej === 2 ? { alt: ALT2 } : {}),
  });
}

// --- Enunciados -----------------------------------------------------------------------------------

const historia = (it, idioma) => `<p class="problema">${G.enunciadoGrafica(it.ctx, it.caso, idioma, { nombre: it.nombre })}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;

export function enunciado1(it, idioma) {
  const ex = eje(it, 'x', idioma), ey = eje(it, 'y', idioma);
  const [dado, pedido] = it.modo === 'y-de-x' ? [ex, ey] : [ey, ex];
  return `${historia(it, idioma)}${pregunta(idioma === 'en'
    ? `Look at the graph. When “${nombreEje(dado)}” is ${conUnidad(it.dada, dado, idioma)}, what is the value of “${nombreEje(pedido)}”?`
    : `Mira la gráfica. Cuando «${nombreEje(dado)}» es ${conUnidad(it.dada, dado, idioma)}, ¿cuánto vale «${nombreEje(pedido)}»?`)}`;
}
export const enunciado2 = (it, idioma) => `${historia(it, idioma)}${pregunta(idioma === 'en'
  ? (it.pide === 'dominio'
    ? 'Give the domain: between which values of the horizontal axis is the graph drawn? Type the two ends.'
    : 'Give the range: between which values of the vertical axis is the graph drawn? Type the two ends.')
  : (it.pide === 'dominio'
    ? 'Da el dominio: ¿entre qué valores del eje horizontal está dibujada la gráfica? Escribe los dos extremos.'
    : 'Da el recorrido: ¿entre qué valores del eje vertical está dibujada la gráfica? Escribe los dos extremos.'))}`;
export const enunciado3 = (it, idioma) => `${historia(it, idioma)}${pregunta(idioma === 'en'
  ? 'Is this graph continuous (can you draw it without lifting the pencil) or not?'
  : '¿Es continua esta gráfica (se puede dibujar sin levantar el lápiz) o no?')}`;
export const enunciado4 = (it, idioma) => `${historia(it, idioma)}${pregunta(idioma === 'en'
  ? `Tap the ${it.cortes.length === 1 ? 'point' : `${it.cortes.length} points`} where the graph crosses the axes, then press “Check”.`
  : `Toca ${it.cortes.length === 1 ? 'el punto en el que' : `los ${it.cortes.length} puntos en los que`} la gráfica corta a los ejes y pulsa «Comprobar».`)}`;

export const etiquetaOpcion3 = (i, idioma) => [P('Continua', 'Continuous'), P('Discontinua', 'Not continuous')][i][idioma];

// --- Explicaciones ---------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const ex = eje(it, 'x', idioma), ey = eje(it, 'y', idioma);
  const [dado, pedido, ejeDado, ejePedido] = it.modo === 'y-de-x'
    ? [ex, ey, P('horizontal', 'horizontal'), P('vertical', 'vertical')]
    : [ey, ex, P('vertical', 'vertical'), P('horizontal', 'horizontal')];
  const vert = it.modo === 'y-de-x';
  const paso = G.exacto(it.modo === 'y-de-x' ? it.caso.ejes.y.paso : it.caso.ejes.x.paso);
  const escala = paso.equals(G.exacto(1)) ? '' : ` ${tt(P(
    `Ojo a la escala: cada cuadro vale ${txt(paso, 'es')}, no 1.`, `Mind the scale: each square is worth ${txt(paso, 'en')}, not 1.`))}`;
  return `${lista([
    `${tt(P(`Busca ${conUnidad(it.dada, dado, 'es')} en el eje ${ejeDado.es}`, `Find ${conUnidad(it.dada, dado, 'en')} on the ${ejeDado.en} axis`))}.`,
    `${tt(vert
      ? P('Sube (o baja) en vertical hasta tocar la gráfica', 'Go up (or down) in a straight line until you reach the graph')
      : P('Ve en horizontal hasta tocar la gráfica', 'Go across in a straight line until you reach the graph'))}.`,
    `${tt(vert
      ? P('Desde ese punto ve en horizontal hasta el eje vertical y lee el valor', 'From that point go across to the vertical axis and read the value')
      : P('Desde ese punto baja (o sube) en vertical hasta el eje horizontal y lee el valor', 'From that point go down (or up) to the horizontal axis and read the value'))}.${escala}`,
  ])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(`${tt(P(`${pedido.nombre} = `, `${pedido.nombre} = `))}${conUnidad(it.resp, pedido, idioma)}`)}</p>`;
}

export function explica2(it, { tt, idioma }) {
  const s = solucion2(it);
  const horiz = it.pide === 'dominio';
  const e = horiz ? eje(it, 'x', idioma) : eje(it, 'y', idioma);
  const nom = horiz ? P('dominio', 'domain') : P('recorrido', 'range');
  return `${lista([
    `${tt(horiz
      ? P('El dominio son los valores del eje horizontal (x) en los que hay gráfica: mira dónde empieza y dónde acaba de izquierda a derecha', 'The domain is the set of horizontal-axis (x) values where there is graph: see where it starts and ends, left to right')
      : P('El recorrido son los valores del eje vertical (y) que alcanza la gráfica: mira el punto más bajo y el más alto', 'The range is the set of vertical-axis (y) values the graph reaches: see its lowest and highest points'))}.`,
    `${tt(P('Lee los dos extremos en el eje, mirando la escala', 'Read both ends on the axis, using the scale'))}: ${cuenta(`${txt(s.de, idioma)}${e.unidad ? `${NBSP}${e.unidad}` : ''}`)} ${tt(P('y', 'and'))} ${cuenta(`${txt(s.a, idioma)}${e.unidad ? `${NBSP}${e.unidad}` : ''}`)}.`,
  ])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(`${tt(nom)} = ${intervaloTxt(s, idioma)}`)}</p>`;
}

/** El primer salto de la gráfica (x donde hay que levantar el lápiz), o null. */
function primerSalto(g) {
  const ts = g.tramos;
  for (let i = 0; i < ts.length - 1; i++) {
    const t = ts[i], u = ts[i + 1];
    const mismoX = G.exacto(t.a[0]).equals(G.exacto(u.de[0]));
    const mismoY = G.exacto(t.a[1]).equals(G.exacto(u.de[1]));
    if (!mismoX || !mismoY || t.abiertoA || u.abiertoDe) return { x: t.a[0], entre: mismoX ? null : u.de[0] };
  }
  return null;
}

export function explica3(it, { tt, idioma }) {
  const ex = eje(it, 'x', idioma);
  const fin = it.tipo === 'continua'
    ? `${tt(P('Recorre la gráfica con el dedo de izquierda a derecha: no hay saltos ni huecos, se dibuja de un trazo', 'Trace the graph with your finger from left to right: there are no jumps or gaps, it is drawn in one stroke'))}.`
    : (() => {
      const s = primerSalto(it.caso.grafica);
      const donde = !s ? '' : s.entre
        ? ` ${tt(P(`entre ${conUnidad(s.x, ex, 'es')} y ${conUnidad(s.entre, ex, 'es')}`, `between ${conUnidad(s.x, ex, 'en')} and ${conUnidad(s.entre, ex, 'en')}`))}`
        : ` ${tt(P(`en ${nombreEje(ex)} = ${conUnidad(s.x, ex, 'es')}`, `at ${nombreEje(ex)} = ${conUnidad(s.x, ex, 'en')}`))}`;
      return `${tt(P('Recorre la gráfica con el dedo de izquierda a derecha: hay un salto', 'Trace the graph with your finger from left to right: there is a jump'))}${donde}${tt(P(' y hay que levantar el lápiz', ' and you have to lift the pencil'))}.`;
    })();
  return `<p>${fin}</p><p>${tt(P('Solución', 'Solution'))}: ${cuenta(etiquetaOpcion3(it.correcta, idioma))}</p>`;
}

export function explica4(it, { tt, idioma }) {
  const [primero, ...resto] = it.cortes;
  const lineas = [
    `${tt(P('Con el eje vertical: la gráfica lo corta donde x = 0', 'With the vertical axis: the graph crosses it where x = 0'))}: ${cuenta(par(primero, idioma))}.`,
    resto.length
      ? `${tt(P('Con el eje horizontal: lo corta donde y = 0', 'With the horizontal axis: it crosses it where y = 0'))}: ${resto.map(p => cuenta(par(p, idioma))).join(', ')}.`
      : `${tt(P('La gráfica no corta al eje horizontal en ningún otro punto', 'The graph does not cross the horizontal axis anywhere else'))}.`,
  ];
  return `${lista(lineas)}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(it.cortes.map(p => par(p, idioma)).join('  '))}</p>`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Valores', 'Values'), detalle: P('Lee un valor en la gráfica', 'Read a value off the graph') },
    { nombre: P('Dominio y recorrido', 'Domain and range'), detalle: P('¿Hasta dónde llega la gráfica?', 'How far does the graph reach?') },
    { nombre: P('¿Continua o discontinua?', 'Continuous or not?'), detalle: P('¿Se dibuja sin levantar el lápiz?', 'Can it be drawn without lifting the pencil?') },
    { nombre: P('Cortes con los ejes', 'Where it crosses the axes'), detalle: P('Toca los puntos de corte', 'Tap the crossing points') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has marcado', 'You marked'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 12 o 7,5).', 'Type a number (for example 12 or 7.5).'),
    aviso_puntos: P('Toca la gráfica para poner cada punto; vuelve a tocar un punto para quitarlo.', 'Tap the graph to place each point; tap a point again to remove it.'),
    de: P('de', 'from'),
    a: P('a', 'to'),
  },
  ej1: {
    introduccion: P(
      `<p>Para <strong>leer un valor</strong> en una gráfica: busca el dato que te dan en su eje, ve en línea recta hasta la gráfica y desde ahí al otro eje. <strong>Mira la escala</strong>: un cuadro no siempre vale 1.</p>
        ${ejemplo('Si cada cuadro del eje vertical vale 2 y la gráfica está 3 cuadros por encima del 0', '3 · 2 = 6', 'El valor es 6')}`,
      `<p>To <strong>read a value</strong> off a graph: find the given number on its axis, go straight to the graph and from there to the other axis. <strong>Check the scale</strong>: a square is not always worth 1.</p>
        ${ejemplo('If each square on the vertical axis is worth 2 and the graph is 3 squares above 0', '3 · 2 = 6', 'The value is 6')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>El <strong>dominio</strong> son los valores del eje horizontal en los que hay gráfica; el <strong>recorrido</strong>, los del eje vertical que la gráfica alcanza. Se escriben como el menor y el mayor.</p>
        ${ejemplo('Una gráfica empieza en x = 0 y acaba en x = 8, y va de y = 2 a y = 10', 'Dominio: de 0 a 8 · Recorrido: de 2 a 10', 'Dominio [0, 8]')}`,
      `<p>The <strong>domain</strong> is the set of horizontal-axis values where there is graph; the <strong>range</strong>, the vertical-axis values it reaches. We write them as the smallest and the largest.</p>
        ${ejemplo('A graph starts at x = 0 and ends at x = 8, and goes from y = 2 to y = 10', 'Domain: from 0 to 8 · Range: from 2 to 10', 'Domain [0, 8]')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una gráfica es <strong>continua</strong> si se puede dibujar <strong>sin levantar el lápiz</strong>. Si hay un salto o un hueco, es <strong>discontinua</strong>.</p>
        ${ejemplo('Hay un trozo que acaba arriba y otro que empieza más abajo', 'Hay que levantar el lápiz', 'Discontinua')}`,
      `<p>A graph is <strong>continuous</strong> if you can draw it <strong>without lifting the pencil</strong>. If there is a jump or a gap, it is <strong>not continuous</strong>.</p>
        ${ejemplo('One piece ends high and the next starts lower', 'You have to lift the pencil', 'Not continuous')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una gráfica <strong>corta al eje vertical</strong> donde <strong>x = 0</strong> y <strong>corta al eje horizontal</strong> donde <strong>y = 0</strong>. Son puntos del tipo (0, y) y (x, 0).</p>
        ${ejemplo('Corta al eje vertical en y = 5 y al horizontal en x = 3', '(0, 5) y (3, 0)', 'Dos puntos de corte')}`,
      `<p>A graph <strong>crosses the vertical axis</strong> where <strong>x = 0</strong> and <strong>crosses the horizontal axis</strong> where <strong>y = 0</strong>. They are points like (0, y) and (x, 0).</p>
        ${ejemplo('It crosses the vertical axis at y = 5 and the horizontal one at x = 3', '(0, 5) and (3, 0)', 'Two crossing points')}`,
    ),
  },
  pista: {
    'lee-en-el-otro-eje': P('Has leído el valor en el otro eje: el dato que te dan va en un eje y la respuesta se lee en el contrario.', 'You read the value on the other axis: the given number goes on one axis and the answer is read on the other.'),
    'cuadros-sin-escala': P('Has contado cuadros sin mirar la escala: cada cuadro puede valer más (o menos) que 1.', 'You counted squares without using the scale: each square may be worth more (or less) than 1.'),
    'quita-el-signo': P('Se te ha olvidado el signo menos: el punto está por debajo del cero o a su izquierda.', 'You forgot the minus sign: the point is below zero or to its left.'),
    'dominio-por-recorrido': P('Has dado el otro intervalo: el dominio se lee en el eje horizontal y el recorrido en el vertical.', 'You gave the other interval: the domain is read on the horizontal axis and the range on the vertical one.'),
    'extremos-invertidos': P('Has puesto los extremos al revés: primero el menor y después el mayor.', 'You wrote the ends the wrong way round: the smaller first, then the larger.'),
    'un-extremo-bien': P('Uno de los extremos está bien; revisa el otro mirando dónde acaba la gráfica.', 'One end is right; check the other by looking at where the graph ends.'),
    'cree-continua': P('Fíjate bien: hay un salto, así que no se puede dibujar sin levantar el lápiz.', 'Look closely: there is a jump, so it cannot be drawn without lifting the pencil.'),
    'cree-discontinua': P('No hay ningún salto: se puede recorrer entera sin levantar el lápiz.', 'There is no jump: you can follow it all the way without lifting the pencil.'),
    'corte-x-por-corte-y': P('Has cambiado las coordenadas: el corte con el eje vertical es (0, y) y el del horizontal es (x, 0).', 'You swapped the coordinates: the vertical-axis crossing is (0, y) and the horizontal one is (x, 0).'),
    'punto-fuera-de-los-ejes': P('Has marcado un punto que no está sobre ningún eje: en un corte, x o y valen 0.', 'You marked a point that is on neither axis: at a crossing, x or y is 0.'),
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
