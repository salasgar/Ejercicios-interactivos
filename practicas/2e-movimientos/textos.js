// Textos de «Movimientos en el plano» de 2.º (ficha 64 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { plano, parATexto } from '../_comun/graficas.js';
import { figuraEjes } from '../_comun/geometria.js';
import {
  nombreError, ERRORES_USADOS, EJE, numeroTexto, solucion, solucion5, movimientoDeClave, imagenDe,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const solucionP = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const par = n => (n < 0 ? `(${numeroTexto(n)})` : numeroTexto(n));
const pt = (p, idioma) => parATexto(p, idioma);

// --- Descripción de los movimientos -------------------------------------------------------------------

/** «se traslada con el vector (3, −2)», «se refleja en el eje X»… (lo que se hace al punto, en el enunciado). */
export function accion(m, idioma) {
  const es = idioma === 'es';
  if (m.tipo === 'traslacion') return es ? `se traslada con el vector ${pt(m.vector, idioma)}` : `is translated by the vector ${pt(m.vector, idioma)}`;
  if (m.tipo === 'simetria') {
    if (m.eje === 'origen') return es ? 'se refleja respecto del origen (simetría central)' : 'is reflected in the origin (point reflection)';
    const E = m.eje.toUpperCase();
    return es ? `se refleja respecto del eje ${E} (simetría axial)` : `is reflected in the ${E.toLowerCase()}-axis`;
  }
  if (m.angulo === 180) return es ? 'se gira 180° con centro en el origen' : 'is rotated 180° about the origin';
  return m.sentido === 'antihorario'
    ? (es ? 'se gira 90° en sentido antihorario con centro en el origen' : 'is rotated 90° anticlockwise about the origin')
    : (es ? 'se gira 90° en sentido horario con centro en el origen' : 'is rotated 90° clockwise about the origin');
}

/** La etiqueta de una opción del ej. 4. */
export function etiquetaClave(k, idioma) {
  const es = idioma === 'es';
  if (k[0] === 'T') { const v = k.slice(1).split(',').map(Number); return es ? `Traslación de vector ${pt(v, idioma)}` : `Translation by the vector ${pt(v, idioma)}`; }
  return {
    SX: es ? 'Simetría respecto del eje X' : 'Reflection in the x-axis',
    SY: es ? 'Simetría respecto del eje Y' : 'Reflection in the y-axis',
    G90A: es ? 'Giro de 90° en sentido antihorario, con centro en el origen' : 'Rotation of 90° anticlockwise about the origin',
    G90H: es ? 'Giro de 90° en sentido horario, con centro en el origen' : 'Rotation of 90° clockwise about the origin',
    G180: es ? 'Giro de 180° con centro en el origen' : 'Rotation of 180° about the origin',
  }[k];
}
export const etiquetaOpcion = (it, i, idioma) => etiquetaClave(it.opciones[i].clave, idioma);

// --- Figuras --------------------------------------------------------------------------------------------

/** Ej. 1-3: el punto (tocar) o el triángulo ABC (teclear); nunca la imagen. */
export function figuraPunto(it, idioma = 'es') {
  const oculto = [pt(solucion(it), 'es'), pt(solucion(it), 'en')];
  const elementos = it.variante === 'tocar'
    ? [{ tipo: 'punto', x: it.punto[0], y: it.punto[1], letra: it.letra }]
    : [{ tipo: 'poligono', vertices: it.vertices, letras: ['A', 'B', 'C'], estilo: 'figura' }];
  return plano({ x: EJE, y: EJE, idioma, elementos, oculto });
}

/** Ej. 4: la figura (trazo continuo) y su imagen (a trazos). */
export function figura4(it, idioma = 'es') {
  return plano({
    x: EJE, y: EJE, idioma,
    elementos: [{ tipo: 'poligono', vertices: it.original, estilo: 'figura' }, { tipo: 'poligono', vertices: it.imagen, estilo: 'imagen' }],
  });
}

/** Ej. 5: la figura sola, con un texto alternativo neutro (sin número de lados ni de ejes). */
export function figura5(it, idioma = 'es') {
  const f = it.figura;
  const alt = f.regular ? P('Un polígono regular.', 'A regular polygon.') : P('Una figura plana.', 'A flat shape.');
  return figuraEjes({ ...(f.regular ? { regular: f.regular } : { vertices: f.vertices }), idioma, alt });
}

// --- Enunciados -------------------------------------------------------------------------------------------

const grad = (x, idioma) => String(+x.toFixed(1)).replace('.', idioma === 'es' ? ',' : '.');
const primas = letra => `${letra}′`;

function enunciadoPunto(it, idioma) {
  const es = idioma === 'es';
  const a = accion(it.mov, idioma);
  if (it.variante === 'tocar') {
    const l = it.letra;
    return problema(es
      ? `El punto ${l} = ${pt(it.punto, idioma)} ${a}. Toca la imagen ${primas(l)} en la cuadrícula.`
      : `The point ${l} = ${pt(it.punto, idioma)} ${a}. Tap the image ${primas(l)} on the grid.`);
  }
  return problema(es
    ? `El triángulo ABC, con A = ${pt(it.punto, idioma)}, ${a}. Escribe las coordenadas de ${primas('A')}.`
    : `The triangle ABC, with A = ${pt(it.punto, idioma)}, ${a}. Type the coordinates of ${primas('A')}.`);
}
export const enunciado1 = enunciadoPunto, enunciado2 = enunciadoPunto, enunciado3 = enunciadoPunto;

export const enunciado4 = (it, idioma) => pregunta(idioma === 'es'
  ? 'La figura de trazo continuo se ha movido hasta la figura de trazos. ¿Qué movimiento la lleva hasta su imagen? (Los giros tienen el centro en el origen.)'
  : 'The solid shape has been moved to the dashed shape. Which transformation takes it to its image? (Rotations are about the origin.)');

export const enunciado5 = (it, idioma) => problema(it.pregunta === 'ejes'
  ? (idioma === 'es' ? '¿Cuántos ejes de simetría tiene esta figura?' : 'How many lines of symmetry does this shape have?')
  : (idioma === 'es' ? '¿Cuál es el orden de la simetría de giro de esta figura? (Cuántas veces coincide consigo misma en una vuelta completa, contando la posición de partida.)' : 'What is the order of rotational symmetry of this shape? (How many times it fits onto itself in a full turn, counting the starting position.)'));

// --- Explicaciones ------------------------------------------------------------------------------------------------

const REGLA = {
  x: P('La simetría respecto del eje X deja la x igual y cambia el signo de la y: (x, y) → (x, −y).', 'Reflection in the x-axis keeps x and changes the sign of y: (x, y) → (x, −y).'),
  y: P('La simetría respecto del eje Y cambia el signo de la x y deja la y igual: (x, y) → (−x, y).', 'Reflection in the y-axis changes the sign of x and keeps y: (x, y) → (−x, y).'),
  origen: P('La simetría respecto del origen cambia el signo de las dos coordenadas: (x, y) → (−x, −y).', 'Reflection in the origin changes the sign of both coordinates: (x, y) → (−x, −y).'),
  G180: P('Un giro de 180° con centro en el origen cambia el signo de las dos coordenadas: (x, y) → (−x, −y).', 'A 180° rotation about the origin changes the sign of both coordinates: (x, y) → (−x, −y).'),
  antihorario: P('Un giro de 90° antihorario con centro en el origen: (x, y) → (−y, x) (la x pasa a ser la y, y la y cambia de signo para ser la x).', 'A 90° anticlockwise rotation about the origin: (x, y) → (−y, x).'),
  horario: P('Un giro de 90° horario con centro en el origen: (x, y) → (y, −x).', 'A 90° clockwise rotation about the origin: (x, y) → (y, −x).'),
};

function sustitucion(m, [x, y]) {
  if (m.tipo === 'traslacion') return `(${numeroTexto(x)} + ${par(m.vector[0])}, ${numeroTexto(y)} + ${par(m.vector[1])})`;
  if (m.tipo === 'simetria') {
    if (m.eje === 'x') return `(${numeroTexto(x)}, −${par(y)})`;
    if (m.eje === 'y') return `(−${par(x)}, ${numeroTexto(y)})`;
    return `(−${par(x)}, −${par(y)})`;
  }
  if (m.angulo === 180) return `(−${par(x)}, −${par(y)})`;
  return m.sentido === 'antihorario' ? `(−${par(y)}, ${numeroTexto(x)})` : `(${numeroTexto(y)}, −${par(x)})`;
}

function explicaPunto(it, { tt, idioma }) {
  const m = it.mov, l = primas(it.letra);
  const regla = m.tipo === 'traslacion'
    ? P('Una traslación suma el vector a las coordenadas: (x, y) → (x + a, y + b).', 'A translation adds the vector to the coordinates: (x, y) → (x + a, y + b).')
    : m.tipo === 'simetria' ? REGLA[m.eje] : m.angulo === 180 ? REGLA.G180 : REGLA[m.sentido];
  const img = imagenDe(m, it.punto);
  // Sin «→ (−4, −2) = (−4, −2)»: si la sustitución ya es el resultado, no se repite.
  const sus = sustitucion(m, it.punto), fin = pt(img, idioma);
  const pasos = [tt(regla), `${cuenta(`${it.letra} = ${pt(it.punto, idioma)} → ${sus}${sus === fin ? '' : ` = ${fin}`}`)}`];
  return `${lista(pasos)}${solucionP(tt, `${l} = ${pt(img, idioma)}`)}`;
}
export const explica1 = explicaPunto, explica2 = explicaPunto, explica3 = explicaPunto;

export function explica4(it, { tt, idioma }) {
  const k = it.opciones[it.correcta].clave;
  const o = it.original[it.vertice], i = it.imagen[it.vertice];
  const ej = `${pt(o, idioma)} → ${pt(i, idioma)}`;
  let pasos;
  if (k[0] === 'T') {
    const v = movimientoDeClave(k).vector;
    pasos = [
      P(`Se mira un vértice y su imagen: ${ej}.`, `Look at one corner and its image: ${ej}.`),
      P(`Se ha movido ${numeroTexto(v[0])} en horizontal y ${numeroTexto(v[1])} en vertical, y los demás vértices se han movido igual: todos se desplazan lo mismo.`, `It moved ${numeroTexto(v[0])} horizontally and ${numeroTexto(v[1])} vertically, and the other corners moved the same: they all shift by the same amount.`),
    ];
  } else {
    const nota = {
      SX: P('La x se queda igual y la y cambia de signo: simetría respecto del eje X.', 'x stays the same and y changes sign: reflection in the x-axis.'),
      SY: P('La x cambia de signo y la y se queda igual: simetría respecto del eje Y.', 'x changes sign and y stays the same: reflection in the y-axis.'),
      G90A: P('Las coordenadas cambian de orden y una cambia de signo: (x, y) → (−y, x), un giro de 90° antihorario.', 'The coordinates swap and one changes sign: (x, y) → (−y, x), a 90° anticlockwise rotation.'),
      G90H: P('Las coordenadas cambian de orden y una cambia de signo: (x, y) → (y, −x), un giro de 90° horario.', 'The coordinates swap and one changes sign: (x, y) → (y, −x), a 90° clockwise rotation.'),
      G180: P('Las dos coordenadas cambian de signo: (x, y) → (−x, −y), un giro de 180° (es lo mismo que la simetría respecto del origen).', 'Both coordinates change sign: (x, y) → (−x, −y), a 180° rotation (the same as a reflection in the origin).'),
    }[k];
    pasos = [P(`Se mira un vértice y su imagen: ${ej}.`, `Look at one corner and its image: ${ej}.`), nota];
  }
  return `${lista(pasos.map(p => tt(p)))}${solucionP(tt, etiquetaClave(k, idioma))}`;
}

const FIG5 = {
  cuadrado: [P('un cuadrado: 4 ejes (2 por los puntos medios de los lados y 2 por las diagonales) y gira 90° sobre sí mismo', 'a square: 4 lines (2 through the midpoints of the sides and 2 along the diagonals) and it fits onto itself every 90°')],
  rectangulo: [P('un rectángulo (no cuadrado): 2 ejes, los que pasan por los puntos medios de los lados; las diagonales NO son ejes, y gira 180° sobre sí mismo', 'a rectangle (not a square): 2 lines, through the midpoints of the sides; the diagonals are NOT lines of symmetry, and it fits onto itself every 180°')],
  rombo: [P('un rombo (no cuadrado): 2 ejes, sus diagonales, y gira 180° sobre sí mismo', 'a rhombus (not a square): 2 lines, its diagonals, and it fits onto itself every 180°')],
  paralelogramo: [P('un paralelogramo (ni rectángulo ni rombo): ningún eje (las diagonales no lo son), pero gira 180° sobre sí mismo', 'a parallelogram (not a rectangle or rhombus): no lines of symmetry (the diagonals are not), but it fits onto itself every 180°')],
  'trapecio-isosceles': [P('un trapecio isósceles: 1 eje (pasa por los puntos medios de las bases) y no tiene simetría de giro', 'an isosceles trapezium: 1 line (through the midpoints of the bases) and no rotational symmetry')],
  cometa: [P('una cometa: 1 eje (la diagonal que une los vértices iguales) y no tiene simetría de giro', 'a kite: 1 line (the diagonal joining the equal corners) and no rotational symmetry')],
  'triangulo-isosceles': [P('un triángulo isósceles: 1 eje (la altura sobre el lado desigual) y no tiene simetría de giro', 'an isosceles triangle: 1 line (the height onto the unequal side) and no rotational symmetry')],
  'triangulo-escaleno': [P('un triángulo escaleno: ningún eje y no tiene simetría de giro (orden 1)', 'a scalene triangle: no lines and no rotational symmetry (order 1)')],
};

export function explica5(it, { tt, idioma }) {
  const f = it.figura;
  let motivo;
  if (f.regular) {
    const n = f.regular;
    motivo = idioma === 'es'
      ? `un polígono regular de ${n} lados: tiene ${n} ejes (${n % 2 === 0 ? `${n / 2} por vértices opuestos y ${n / 2} por los puntos medios de lados opuestos` : 'cada uno por un vértice y el punto medio del lado de enfrente'}) y coincide consigo mismo ${n} veces en una vuelta (cada ${grad(360 / n, 'es')}°, contando la posición de partida)`
      : `a regular polygon with ${n} sides: it has ${n} lines (${n % 2 === 0 ? `${n / 2} through opposite corners and ${n / 2} through the midpoints of opposite sides` : 'each through a corner and the midpoint of the opposite side'}) and fits onto itself ${n} times in a full turn (every ${grad(360 / n, 'en')}°, counting the starting position)`;
  } else if (FIG5[f.id]) motivo = tt(FIG5[f.id][0]);
  else motivo = idioma === 'es' ? 'una figura irregular: ningún eje y no tiene simetría de giro (orden 1)' : 'an irregular shape: no lines of symmetry and no rotational symmetry (order 1)';
  const guia = it.pregunta === 'ejes'
    ? P('Un eje de simetría es una recta que divide la figura en dos mitades que coinciden al doblar por ella.', 'A line of symmetry is a line that splits the shape into two halves that match when folded along it.')
    : P('El orden de giro es el número de veces que la figura coincide consigo misma al darle una vuelta completa, contando la posición de partida.', 'The order of rotation is the number of times the shape fits onto itself in a full turn, counting the starting position.');
  return `<p>${tt(guia)}</p><p>${idioma === 'es' ? 'Es' : 'It is'} ${motivo}.</p>${solucionP(tt, String(solucion5(it)))}`;
}

// --- Textos generales -----------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Traslación', 'Translation'), detalle: P('La imagen con un vector', 'The image by a vector') },
    { nombre: P('Simetría', 'Reflection'), detalle: P('Eje X, eje Y u origen', 'x-axis, y-axis or origin') },
    { nombre: P('Giro', 'Rotation'), detalle: P('90° y 180° con centro en el origen', '90° and 180° about the origin') },
    { nombre: P('¿Qué movimiento?', 'Which transformation?'), detalle: P('De la figura a su imagen', 'From a shape to its image') },
    { nombre: P('Ejes y orden de giro', 'Lines of symmetry and order of rotation'), detalle: P('Contar en una figura', 'Counting in a shape') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tu_punto: P('Has tocado', 'You tapped'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso_punto: P('Toca un punto de la cuadrícula.', 'Tap a point on the grid.'),
    aviso_par: P('Escribe las coordenadas así: (3, −2).', 'Type the coordinates like this: (3, −2).'),
    aviso_entero: P('Escribe un número entero (por ejemplo 4).', 'Type a whole number (for example 4).'),
    prima: P('Escribe el punto', 'Type the point'),
  },
  ej1: {
    introduccion: P(
      `<p>Una <strong>traslación</strong> mueve todos los puntos la misma distancia y en la misma dirección, la que marca su <strong>vector</strong> (a, b): a unidades en horizontal (a la derecha si es positivo) y b en vertical (hacia arriba si es positivo). La imagen de (x, y) es <strong>(x + a, y + b)</strong>. La imagen de A se escribe A′.</p>
        ${ejemplo('Punto (2, −1) y vector (3, −2)', '(2 + 3, −1 + (−2)) = (5, −3)')}`,
      `<p>A <strong>translation</strong> moves every point the same distance in the same direction, given by its <strong>vector</strong> (a, b): a units horizontally (to the right if positive) and b vertically (up if positive). The image of (x, y) is <strong>(x + a, y + b)</strong>. The image of A is written A′.</p>
        ${ejemplo('Point (2, −1) and vector (3, −2)', '(2 + 3, −1 + (−2)) = (5, −3)')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Una <strong>simetría</strong> da la vuelta a la figura como un espejo. Respecto del <strong>eje X</strong>: (x, y) → <strong>(x, −y)</strong>. Respecto del <strong>eje Y</strong>: (x, y) → <strong>(−x, y)</strong>. Respecto del <strong>origen</strong>: (x, y) → <strong>(−x, −y)</strong>. Cada punto y su imagen están a la misma distancia del eje (o del origen).</p>
        ${ejemplo('Punto (3, −2) y eje X', '(3, −(−2)) = (3, 2)')}`,
      `<p>A <strong>reflection</strong> flips the shape like a mirror. In the <strong>x-axis</strong>: (x, y) → <strong>(x, −y)</strong>. In the <strong>y-axis</strong>: (x, y) → <strong>(−x, y)</strong>. In the <strong>origin</strong>: (x, y) → <strong>(−x, −y)</strong>. Each point and its image are at the same distance from the axis (or the origin).</p>
        ${ejemplo('Point (3, −2) and the x-axis', '(3, −(−2)) = (3, 2)')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Un <strong>giro</strong> con centro en el origen hace girar el punto sin cambiar su distancia al origen. Giro de <strong>90° antihorario</strong> (al revés que las agujas del reloj): (x, y) → <strong>(−y, x)</strong>. Giro de <strong>90° horario</strong>: (x, y) → <strong>(y, −x)</strong>. Giro de <strong>180°</strong>: (x, y) → <strong>(−x, −y)</strong>.</p>
        ${ejemplo('Punto (3, 1) y giro de 90° antihorario', '(−1, 3)')}`,
      `<p>A <strong>rotation</strong> about the origin turns the point without changing its distance from the origin. <strong>90° anticlockwise</strong>: (x, y) → <strong>(−y, x)</strong>. <strong>90° clockwise</strong>: (x, y) → <strong>(y, −x)</strong>. <strong>180°</strong>: (x, y) → <strong>(−x, −y)</strong>.</p>
        ${ejemplo('Point (3, 1) and a 90° anticlockwise rotation', '(−1, 3)')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para saber qué movimiento es, se mira <strong>un vértice</strong> y su imagen. Si todos se desplazan lo mismo, es una <strong>traslación</strong> (su vector es la diferencia). Si la figura sale dada la vuelta: una coordenada cambia de signo (<strong>simetría</strong> respecto de un eje) o cambian las dos (giro de 180°). Si las coordenadas cambian de orden, es un <strong>giro de 90°</strong>: hay que mirar el sentido.</p>
        ${ejemplo('Vértice (1, 2) → (−2, 1)', '(x, y) → (−y, x): giro de 90° antihorario')}`,
      `<p>To tell which transformation it is, look at <strong>one corner</strong> and its image. If all the corners shift by the same amount, it is a <strong>translation</strong> (its vector is the difference). If the shape comes out flipped: one coordinate changes sign (<strong>reflection</strong> in an axis) or both do (180° rotation). If the coordinates swap, it is a <strong>90° rotation</strong>: check the direction.</p>
        ${ejemplo('Corner (1, 2) → (−2, 1)', '(x, y) → (−y, x): 90° anticlockwise rotation')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Un <strong>eje de simetría</strong> es una recta que divide la figura en dos mitades que coinciden al doblar. El <strong>orden de giro</strong> es el número de veces que la figura coincide consigo misma al girarla una vuelta completa, contando la posición de partida (un rectángulo: 2; un triángulo escaleno: 1). Un polígono regular de n lados tiene n ejes y orden n. <strong>Las diagonales de un rectángulo o de un paralelogramo no son ejes.</strong></p>
        ${ejemplo('Rectángulo no cuadrado', '2 ejes y orden de giro 2')}`,
      `<p>A <strong>line of symmetry</strong> splits a shape into two halves that match when folded. The <strong>order of rotation</strong> is the number of times the shape fits onto itself in a full turn, counting the starting position (a rectangle: 2; a scalene triangle: 1). A regular polygon with n sides has n lines and order n. <strong>The diagonals of a rectangle or a parallelogram are not lines of symmetry.</strong></p>
        ${ejemplo('A rectangle that is not a square', '2 lines and order 2')}`,
    ),
  },
  pista: {
    'traslacion-restando': P('Has restado el vector: hay que sumarlo a las coordenadas.', 'You subtracted the vector: add it to the coordinates.'),
    'vector-cambiado': P('Has cambiado el orden de las componentes del vector: la primera mueve en horizontal y la segunda en vertical.', 'You swapped the components of the vector: the first moves horizontally and the second vertically.'),
    'solo-una-coordenada': P('El vector se aplica a las dos coordenadas: la primera componente a la x y la segunda a la y.', 'The vector applies to both coordinates: the first component to x and the second to y.'),
    'eje-cambiado': P('Has reflejado respecto del otro eje: fíjate en qué coordenada cambia de signo.', 'You reflected in the other axis: check which coordinate changes sign.'),
    'simetria-de-los-dos': P('Respecto de un eje solo cambia de signo una coordenada; si cambian las dos, es respecto del origen (o un giro de 180°).', 'In an axis only one coordinate changes sign; if both do, it is in the origin (or a 180° rotation).'),
    'origen-un-signo': P('Respecto del origen cambian de signo las dos coordenadas, no solo una.', 'In the origin both coordinates change sign, not just one.'),
    'coordenadas-al-reves': P('Has cambiado el orden de las coordenadas: eso no es una simetría respecto de un eje ni del origen.', 'You swapped the coordinates: that is not a reflection in an axis or in the origin.'),
    'giro-sentido': P('Has girado en el sentido contrario: antihorario es al revés que las agujas del reloj.', 'You turned the other way: anticlockwise is against the hands of a clock.'),
    'giro-cambiar-coordenadas': P('Al girar 90° las coordenadas cambian de orden y además una cambia de signo.', 'In a 90° rotation the coordinates swap and one also changes sign.'),
    'giro-180-un-signo': P('Un giro de 180° cambia el signo de las dos coordenadas, no de una sola.', 'A 180° rotation changes the sign of both coordinates, not just one.'),
    'otro-punto': P('Ese punto no sale de aplicar el movimiento: repasa la regla con las coordenadas del punto.', 'That point does not come from the movement: go through the rule with the coordinates of the point.'),
    'vector-de-un-vertice': P('Una traslación mueve todos los vértices igual; aquí la figura sale dada la vuelta, así que no lo es.', 'A translation moves every corner the same; here the shape comes out flipped or turned, so it is not one.'),
    'tipo-de-movimiento': P('Compara un vértice con su imagen: qué coordenadas cambian de signo o de orden te dice el movimiento.', 'Compare a corner with its image: which coordinates change sign or swap tells you the movement.'),
    'diagonales-como-ejes': P('Las diagonales de un rectángulo o de un paralelogramo no son ejes: al doblar por ellas las mitades no coinciden.', 'The diagonals of a rectangle or a parallelogram are not lines of symmetry: folded along them the halves do not match.'),
    'ejes-a-medias': P('Hay ejes por los vértices y ejes por los puntos medios de los lados: cuéntalos todos.', 'There are lines through corners and lines through midpoints of sides: count them all.'),
    'cree-que-tiene-uno': P('No toda figura tiene un eje: hay figuras sin ninguno.', 'Not every shape has a line of symmetry: some have none.'),
    'orden-por-ejes': P('El orden de giro y el número de ejes no siempre coinciden: el paralelogramo tiene orden 2 y ningún eje; el trapecio isósceles, un eje y orden 1.', 'The order of rotation and the number of lines do not always match: a parallelogram has order 2 and no lines; an isosceles trapezium has one line and order 1.'),
    'sin-simetria-de-giro': P('Gira la figura media vuelta: si coincide consigo misma, el orden es al menos 2.', 'Turn the shape half a turn: if it fits onto itself, the order is at least 2.'),
    'otro-numero': P('Cuenta con cuidado: dobla la figura mentalmente por cada recta posible.', 'Count carefully: mentally fold the shape along every possible line.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = error => nombreError(error);
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = eleccion ? TX.comunes.tu_eleccion : puntos ? TX.comunes.tu_punto : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
