// Textos de «Ángulos de polígonos y triángulos» de 2.º (ficha 62 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/geometria2.js';
import { nombreError, ERRORES_USADOS, solucion1 } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const NBSP = ' ';
const cm = (x, idioma) => G.medidaTexto(x, 'cm', idioma);
const grados = (x, idioma) => `${G.medidaTexto(x, null, idioma)}°`;
const nombre = (n, idioma) => G.nombrePoligono(n, idioma);
const articulo = (n, idioma) => (idioma === 'en' ? (/^[aeiou]/.test(nombre(n, 'en')) ? 'an' : 'a') : 'un');
const solucionP = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;

// --- Figuras (ej. 1) ------------------------------------------------------------------------------

export const figura = (it, idioma = 'es') => G.poligonoRegular({ n: it.n, idioma });

// --- Enunciados ---------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => {
  const poli = `${articulo(it.n, idioma)} ${nombre(it.n, idioma)}`;
  if (it.tipo === 'suma') {
    return problema(idioma === 'en' ? `How many degrees do the interior angles of ${poli} add up to?` : `¿Cuántos grados suman los ángulos interiores de ${poli}?`);
  }
  return problema(idioma === 'en' ? `How many degrees does each interior angle of a regular ${nombre(it.n, 'en')} measure?` : `¿Cuántos grados mide cada ángulo interior de un ${nombre(it.n, 'es')} regular?`);
};

export const enunciado2 = (it, idioma) => pregunta(it.modo === 'forma'
  ? (idioma === 'en' ? 'Four sets of three strips are given by their lengths. With which one can you build a triangle?' : 'Se dan cuatro tríos de tiras por sus longitudes. ¿Con cuál se puede construir un triángulo?')
  : (idioma === 'en' ? 'Four sets of three strips are given by their lengths. With which one can you NOT build a triangle?' : 'Se dan cuatro tríos de tiras por sus longitudes. ¿Con cuál NO se puede construir un triángulo?'));

export const enunciado3 = (it, idioma) => pregunta(it.modo === 'datos'
  ? (idioma === 'en' ? 'Which of these data fixes one single triangle? (All the triangles that fit the data are equal.)' : '¿Cuál de estos datos fija un único triángulo? (Todos los triángulos que los cumplen son iguales.)')
  : (idioma === 'en' ? 'Each option gives two triangles by their sides. In which option are the two triangles equal (congruent)?' : 'Cada opción da dos triángulos por sus lados. ¿En cuál de ellas los dos triángulos son iguales (congruentes)?'));

const sep = idioma => (idioma === 'es' ? '; ' : ', ');
const ladosTexto = (l, idioma) => l.map(x => G.medidaTexto(x, null, idioma)).join(idioma === 'es' ? ', ' : ', ');

export const etiquetaTrio = (o, unidad, idioma) => o.lados.map(l => G.medidaTexto(l, unidad, idioma)).join(sep(idioma));

/** El texto de una opción del ej. 3 (datos o pareja). */
export function etiqueta3(o, it, idioma) {
  if (it.modo === 'iguales') {
    return idioma === 'en'
      ? `Triangle 1: ${ladosTexto(o.t1, 'en')} cm · Triangle 2: ${ladosTexto(o.t2, 'en')} cm`
      : `Triángulo 1: ${ladosTexto(o.t1, 'es')} cm · Triángulo 2: ${ladosTexto(o.t2, 'es')} cm`;
  }
  const [x, y, z] = o.v;
  const es = idioma === 'es';
  const L = v => cm(v, idioma), A = v => grados(v, idioma);
  switch (o.tipo) {
    case 'LLL': return es ? `Los tres lados: ${L(x)}, ${L(y)} y ${L(z)}.` : `The three sides: ${L(x)}, ${L(y)} and ${L(z)}.`;
    case 'LAL': return es ? `Dos lados (${L(x)} y ${L(y)}) y el ángulo que forman (${A(z)}).` : `Two sides (${L(x)} and ${L(y)}) and the angle between them (${A(z)}).`;
    case 'LA2': return es ? `Un lado (${L(x)}) y dos ángulos (${A(y)} y ${A(z)}).` : `One side (${L(x)}) and two angles (${A(y)} and ${A(z)}).`;
    case 'AAA': return es ? `Los tres ángulos: ${A(x)}, ${A(y)} y ${A(z)}.` : `The three angles: ${A(x)}, ${A(y)} and ${A(z)}.`;
    case 'LLA2': return es ? `Dos lados (${L(x)} y ${L(y)}) y un ángulo que no forman: ${A(z)}, enfrente del lado de ${L(x)}.` : `Two sides (${L(x)} and ${L(y)}) and an angle that is not between them: ${A(z)}, opposite the ${L(x)} side.`;
    case 'LL': return es ? `Solo dos lados (${L(x)} y ${L(y)}).` : `Only two sides (${L(x)} and ${L(y)}).`;
    case 'AA': return es ? `Solo dos ángulos (${A(x)} y ${A(y)}).` : `Only two angles (${A(x)} and ${A(y)}).`;
    case 'LA': return es ? `Un lado (${L(x)}) y un ángulo (${A(y)}).` : `One side (${L(x)}) and one angle (${A(y)}).`;
    default: throw new Error(o.tipo);
  }
}
export const etiquetaOpcion = (it, i, idioma) => (it.ej === 2 ? etiquetaTrio(it.opciones[i], it.unidad, idioma) : etiqueta3(it.opciones[i], it, idioma));

// --- Explicaciones ---------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const r = G.angulosPoligono(it.n);
  const part = it.tipo === 'suma' ? r.suma : r.interior;
  const guia = it.tipo === 'suma'
    ? P(`Se parte el polígono en triángulos desde un vértice: salen n − 2 = ${it.n - 2} triángulos y cada uno suma 180°`, `Split the polygon into triangles from one corner: you get n − 2 = ${it.n - 2} triangles and each adds up to 180°`)
    : P('Primero la suma de todos los ángulos (n − 2 triángulos de 180°) y luego se reparte entre los n ángulos iguales', 'First the sum of all the angles (n − 2 triangles of 180°), then share it among the n equal angles');
  const pasos = [`${tt(guia)}.`, ...part.pasos.map(p => cuenta(tt(p)))];
  return `${lista(pasos)}${solucionP(tt, grados(solucion1(it), idioma))}`;
}

export function explica2(it, { tt, idioma }) {
  const filas = it.opciones.map(o => {
    const t = G.trio(...o.lados);
    return `${cuenta(etiquetaTrio(o, it.unidad, idioma))}: ${t.pasos.map(p => tt(p)).join(' → ')}`;
  });
  const guia = P('Un triángulo se puede construir si el lado mayor es menor que la suma de los otros dos (si es igual, quedan tumbados y no hay triángulo).', 'A triangle can be built if the longest side is shorter than the sum of the other two (if it is equal, they lie flat and there is no triangle).');
  return `<p>${tt(guia)}</p>${lista(filas)}${solucionP(tt, etiquetaTrio(it.opciones[it.correcta], it.unidad, idioma))}`;
}

const MOTIVO = {
  LLL: P('los tres lados fijan el triángulo', 'three sides fix the triangle'),
  LAL: P('dos lados y el ángulo que forman lo fijan', 'two sides and the angle between them fix it'),
  LA2: P('con dos ángulos sale el tercero (suman 180°) y el lado fija el tamaño', 'with two angles the third follows (they add up to 180°) and the side fixes the size'),
  AAA: P('con los mismos ángulos hay triángulos de muchos tamaños (semejantes, no iguales)', 'the same angles give triangles of many sizes (similar, not equal)'),
  LLA2: P('el ángulo no está entre los lados y salen dos triángulos distintos', 'the angle is not between the sides and two different triangles fit'),
  LL: P('falta el ángulo (o el tercer lado)', 'the angle (or the third side) is missing'),
  AA: P('falta un lado: sin él no hay tamaño', 'a side is missing: without it there is no size'),
  LA: P('falta algún dato: hay muchos triángulos', 'something is missing: many triangles fit'),
};

export function explica3(it, { tt, idioma }) {
  if (it.modo === 'datos') {
    const filas = it.opciones.map((o, i) => `${cuenta(etiqueta3(o, it, idioma))} ${i === it.correcta ? '✔' : '✘'} ${tt(MOTIVO[o.tipo])}.`);
    return `<p>${tt(P('Un único triángulo queda fijado por: tres lados, dos lados y el ángulo que forman, o un lado y dos ángulos.', 'One single triangle is fixed by: three sides, two sides and the angle between them, or one side and two angles.'))}</p>${lista(filas)}${solucionP(tt, etiqueta3(it.opciones[it.correcta], it, idioma))}`;
  }
  const MOT = {
    null: P('los tres lados coinciden', 'the three sides match'),
    'dos-lados-iguales': P('solo coinciden dos lados: el tercero cambia', 'only two sides match: the third changes'),
    'misma-forma': P('tienen la misma forma pero distinto tamaño (semejantes, no iguales)', 'same shape but different size (similar, not equal)'),
    'mismo-perimetro': P('suman lo mismo, pero los lados no son los mismos', 'they add up the same, but the sides are not the same'),
  };
  const filas = it.opciones.map((o, i) => `${cuenta(etiqueta3(o, it, idioma))} ${i === it.correcta ? '✔' : '✘'} ${tt(MOT[o.error])}.`);
  return `<p>${tt(P('Dos triángulos son iguales si tienen los mismos tres lados (en cualquier orden).', 'Two triangles are equal if they have the same three sides (in any order).'))}</p>${lista(filas)}${solucionP(tt, etiqueta3(it.opciones[it.correcta], it, idioma))}`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Ángulos de un polígono', 'Angles in a polygon'), detalle: P('Suma e interior del regular', 'Sum and regular interior angle') },
    { nombre: P('¿Se puede construir?', 'Can it be built?'), detalle: P('La desigualdad triangular', 'The triangle inequality') },
    { nombre: P('¿Qué datos lo determinan?', 'Which data fix the triangle?'), detalle: P('Y triángulos iguales', 'And equal triangles') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número de grados (por ejemplo 540 o 120).', 'Type a number of degrees (for example 540 or 120).'),
  },
  ej1: {
    introduccion: P(
      `<p>Desde un vértice de un polígono de <strong>n</strong> lados se trazan diagonales y queda partido en <strong>n − 2</strong> triángulos, y cada triángulo suma 180°. Por eso los ángulos interiores suman <strong>180° · (n − 2)</strong>. En un polígono <strong>regular</strong> todos los ángulos son iguales: cada uno mide esa suma entre n.</p>
        ${ejemplo('Pentágono', 'Suma: 180° · (5 − 2) = 180° · 3 = 540°', 'Si es regular, cada ángulo: 540° : 5 = 108°')}`,
      `<p>From one corner of a polygon with <strong>n</strong> sides you can draw diagonals and split it into <strong>n − 2</strong> triangles, each adding up to 180°. So the interior angles add up to <strong>180° · (n − 2)</strong>. In a <strong>regular</strong> polygon all the angles are equal: each one is that sum divided by n.</p>
        ${ejemplo('Pentagon', 'Sum: 180° · (5 − 2) = 180° · 3 = 540°', 'If it is regular, each angle: 540° ÷ 5 = 108°')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Con tres tiras solo se cierra un triángulo si las dos menores, juntas, <strong>sobrepasan</strong> a la mayor. Se compara el lado <strong>mayor</strong> con la suma de los otros dos. Si la suma es igual, las tiras quedan tumbadas sobre la mayor y no hay triángulo; si es menor, no llegan a tocarse.</p>
        ${ejemplo('Tiras de 3, 4 y 6 cm', '3 + 4 = 7 y 7 > 6', 'Sí se puede construir')}
        ${ejemplo('Tiras de 2, 3 y 6 cm', '2 + 3 = 5 y 5 < 6', 'No se puede construir')}`,
      `<p>Three strips only close into a triangle if the two shorter ones together are <strong>longer</strong> than the longest. Compare the <strong>longest</strong> side with the sum of the other two. If the sum is equal, the strips lie flat on the longest one and there is no triangle; if it is less, they cannot touch.</p>
        ${ejemplo('Strips of 3, 4 and 6 cm', '3 + 4 = 7 and 7 > 6', 'It can be built')}
        ${ejemplo('Strips of 2, 3 and 6 cm', '2 + 3 = 5 and 5 < 6', 'It cannot be built')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Dos triángulos son <strong>iguales</strong> (congruentes) si tienen los mismos lados y los mismos ángulos. Un triángulo queda fijado por: <strong>tres lados</strong>; <strong>dos lados y el ángulo que forman</strong>; o <strong>un lado y dos ángulos</strong>. No bastan tres ángulos (salen triángulos de la misma forma y distinto tamaño), ni dos lados y un ángulo que no forman (pueden salir dos triángulos), ni menos datos.</p>
        ${ejemplo('Lados 3, 4 y 5 cm', 'Otro triángulo con lados 5, 3 y 4 cm', 'Es el mismo triángulo: son iguales')}`,
      `<p>Two triangles are <strong>equal</strong> (congruent) if they have the same sides and the same angles. A triangle is fixed by: <strong>three sides</strong>; <strong>two sides and the angle between them</strong>; or <strong>one side and two angles</strong>. Three angles are not enough (you get triangles of the same shape and different size), nor are two sides and an angle that is not between them (two triangles can fit), nor anything with less data.</p>
        ${ejemplo('Sides 3, 4 and 5 cm', 'Another triangle with sides 5, 3 and 4 cm', 'It is the same triangle: they are equal')}`,
    ),
  },
  pista: {
    'suma-con-n': P('Has multiplicado 180° por el número de lados: se multiplica por n − 2, los triángulos en que queda partido.', 'You multiplied 180° by the number of sides: multiply by n − 2, the triangles it splits into.'),
    'suma-siempre-360': P('Has dado 360° como en el cuadrilátero: la suma crece con el número de lados.', 'You gave 360° as for a quadrilateral: the sum grows with the number of sides.'),
    'suma-n-menos-1': P('Desde un vértice no se traza diagonal a los dos vértices de al lado: salen n − 2 triángulos, no n − 1.', 'From one corner you cannot draw a diagonal to the two neighbouring corners: you get n − 2 triangles, not n − 1.'),
    'suma-por-interior': P('Has dado la suma de todos los ángulos: falta repartirla entre los n ángulos iguales.', 'You gave the sum of all the angles: share it among the n equal angles.'),
    'central-por-interior': P('Has dado el ángulo central (360° : n): el interior es lo que falta hasta 180°.', 'You gave the central angle (360° ÷ n): the interior one is what is needed to reach 180°.'),
    'degenerado-es-triangulo': P('Si los dos lados menores suman justo el mayor, quedan tumbados y no hay triángulo: tiene que sumar más.', 'If the two shorter sides add up to exactly the longest, they lie flat and there is no triangle: the sum must be greater.'),
    'compara-uno-cualquiera': P('Hay que comparar el lado mayor con la suma de los otros dos, no un lado cualquiera.', 'Compare the longest side with the sum of the other two, not just any side.'),
    'criterio-al-reves': P('Se pedía el trío que NO forma triángulo: ese es el que tiene el lado mayor igual o mayor que la suma de los otros dos.', 'You were asked for the trio that does NOT form a triangle: the one whose longest side is equal to or longer than the sum of the other two.'),
    'tres-angulos-determinan': P('Con los mismos tres ángulos hay triángulos de muchos tamaños: son semejantes, no iguales.', 'The same three angles give triangles of many sizes: they are similar, not equal.'),
    'lla-como-lal': P('El ángulo no está entre los dos lados, y así pueden encajar dos triángulos distintos.', 'The angle is not between the two sides, so two different triangles can fit.'),
    'datos-insuficientes': P('A esos datos les falta algo: hay muchos triángulos que los cumplen.', 'Something is missing from that data: many triangles fit it.'),
    'misma-forma': P('Un triángulo con los lados el doble de largos tiene la misma forma, pero es más grande: no es igual.', 'A triangle with sides twice as long has the same shape but is bigger: it is not equal.'),
    'mismo-perimetro': P('Tener el mismo perímetro no basta: los tres lados tienen que coincidir.', 'Having the same perimeter is not enough: the three sides must match.'),
    'dos-lados-iguales': P('Coinciden dos lados, pero el tercero no: el triángulo es otro.', 'Two sides match, but not the third: it is a different triangle.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
