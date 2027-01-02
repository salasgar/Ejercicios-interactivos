// Textos de «Desarrollos y vistas» de 2.º (ficha 65 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import * as C from '../_comun/cuerpos.js';
import {
  nombreError, ERRORES_USADOS, LETRAS, entradaDeVista, solucion1,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const solucionP = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const opcionTexto = (i, idioma) => `${idioma === 'es' ? 'opción' : 'option'} ${LETRAS[i]}`;

// --- Ej. 1: cuerpos de revolución ---------------------------------------------------------------------------

export const nombreCuerpo = (clave, idioma) => C.NOMBRES_CUERPO[clave][idioma];

const FIGURA = {
  rectangulo: P('un rectángulo', 'a rectangle'),
  'triangulo-rectangulo': P('un triángulo rectángulo', 'a right triangle'),
  semicirculo: P('un semicírculo', 'a semicircle'),
  'cuarto-circulo': P('un cuarto de círculo', 'a quarter circle'),
  'triangulo-isosceles': P('un triángulo isósceles', 'an isosceles triangle'),
  'trapecio-rectangulo': P('un trapecio rectángulo', 'a right trapezium'),
  'rectangulo-separado': P('un rectángulo separado del eje', 'a rectangle set apart from the axis'),
};
const EJE = {
  'lado-vertical': P('uno de sus lados verticales (el eje)', 'one of its vertical sides (the axis)'),
  'lado-horizontal': P('uno de sus lados horizontales (el eje)', 'one of its horizontal sides (the axis)'),
  mediana: P('la recta vertical que pasa por su centro (el eje)', 'the vertical line through its centre (the axis)'),
  'cateto-vertical': P('su cateto vertical (el eje)', 'its vertical leg (the axis)'),
  'cateto-horizontal': P('su cateto horizontal (el eje)', 'its horizontal leg (the axis)'),
  hipotenusa: P('su hipotenusa (el eje)', 'its hypotenuse (the axis)'),
  diametro: P('su diámetro (el eje)', 'its diameter (the axis)'),
  radio: P('uno de sus radios rectos (el eje)', 'one of its straight radii (the axis)'),
  altura: P('su altura (el eje)', 'its height (the axis)'),
  'lado-perpendicular': P('el lado perpendicular a las bases (el eje)', 'the side perpendicular to the bases (the axis)'),
};
const POR_QUE = {
  cilindro: P('El lado paralelo al eje dibuja la pared curva, y el lado perpendicular al eje, al girar, dibuja un círculo en cada base.', 'The side parallel to the axis draws the curved wall, and the side perpendicular to the axis draws a circle at each base as it turns.'),
  cono: P('El lado perpendicular al eje dibuja la base (un círculo) y el lado oblicuo dibuja la pared inclinada, que acaba en un punto del eje: la punta.', 'The side perpendicular to the axis draws the base (a circle) and the slanted side draws the sloping wall, which ends at a point on the axis: the tip.'),
  esfera: P('Todos los puntos del borde curvo están a la misma distancia del centro, y al girar llenan una superficie redonda por todas partes.', 'All the points of the curved edge are at the same distance from the centre, and as they turn they fill a surface that is round all over.'),
  semiesfera: P('El arco de circunferencia, al girar, dibuja la mitad de una esfera, y el radio recto dibuja el círculo plano de la base.', 'The arc of the circle, as it turns, draws half a sphere, and the straight radius draws the flat circular base.'),
  'tronco-cono': P('Los dos lados paralelos dibujan dos círculos de distinto tamaño (las bases) y el lado oblicuo dibuja la pared inclinada: es un cono al que le falta la punta.', 'The two parallel sides draw two circles of different sizes (the bases) and the slanted side draws the sloping wall: it is a cone with the tip cut off.'),
  'doble-cono': P('Al girar sobre la hipotenusa, el vértice del ángulo recto dibuja una circunferencia, y cada cateto dibuja un cono: dos conos pegados por la base.', 'Turning about the hypotenuse, the right-angle corner draws a circle, and each leg draws a cone: two cones stuck together at the base.'),
  'cilindro-hueco': P('El rectángulo no toca el eje, así que al girar deja un agujero en el centro: un cilindro con un hueco cilíndrico dentro.', 'The rectangle does not touch the axis, so as it turns it leaves a hole in the middle: a cylinder with a cylindrical hole inside.'),
};

export function figura1(it, idioma = 'es') {
  return C.figuraRevolucion(it.spec, { idioma, alt: P('Una figura plana con un eje de giro y una flecha.', 'A flat shape with an axis of rotation and an arrow.') });
}
export const etiquetaOpcion1 = (it, i, idioma) => nombreCuerpo(it.opciones[i], idioma);

// --- Ej. 2: ¿cierra el desarrollo? ---------------------------------------------------------------------------------

const POL = { 3: P('triangular', 'triangular'), 4: P('cuadrangular', 'square'), 5: P('pentagonal', 'pentagonal'), 6: P('hexagonal', 'hexagonal') };
export function nombreCuerpo2(spec, idioma) {
  const es = idioma === 'es';
  const n = spec.n ? POL[spec.n][idioma] : '';
  switch (spec.tipo) {
    case 'cubo': return es ? 'un cubo' : 'a cube';
    case 'ortoedro': return es ? 'un ortoedro (una caja)' : 'a cuboid (a box)';
    case 'prisma': return es ? `un prisma ${n}` : `a ${n} prism`;
    case 'piramide': return es ? `una pirámide ${n}` : `a ${n} pyramid`;
    case 'cilindro': return es ? 'un cilindro' : 'a cylinder';
    default: return es ? 'un cono' : 'a cone';
  }
}

export const DEFECTO = {
  'falta-cara': P('le falta una cara: al plegarlo queda un hueco', 'a face is missing: folded up it leaves a gap'),
  'cara-de-mas': P('tiene una cara de más: sobra una pieza', 'it has a face too many: a piece is left over'),
  'caras-solapadas': P('dos caras caen en el mismo sitio al plegar y otro sitio se queda sin tapar', 'two faces land on the same spot when folded and another spot stays uncovered'),
  'bases-mismo-lado': P('las dos bases están del mismo lado: al plegar caen una sobre otra y falta la otra tapa', 'both bases are on the same side: folded they land on top of each other and the other end stays open'),
  'falta-base': P('le falta una base: queda abierto por un extremo', 'a base is missing: it stays open at one end'),
  'base-equivocada': P('su base no encaja con las caras laterales (no tiene el mismo número de lados)', 'its base does not fit the side faces (it does not have the same number of sides)'),
  'triangulos-bajos': P('los triángulos son demasiado bajos: no llegan a juntarse en una punta', 'the triangles are too short: they do not reach to meet at a tip'),
  'rectangulo-corto': P('el rectángulo es demasiado corto: no da la vuelta entera al círculo', 'the rectangle is too short: it does not go all the way round the circle'),
  'rectangulo-largo': P('el rectángulo es demasiado largo: sobra al dar la vuelta al círculo', 'the rectangle is too long: it overlaps when it goes round the circle'),
  'circulo-grande': P('el círculo es demasiado grande: no cabe en el borde', 'the circle is too big: it does not fit the edge'),
  'sector-grande': P('el sector es demasiado grande: su arco es más largo que la circunferencia de la base', 'the sector is too big: its arc is longer than the circumference of the base'),
  'sector-pequeno': P('el sector es demasiado pequeño: su arco no da la vuelta a la base', 'the sector is too small: its arc does not go round the base'),
};

export function figuraCuerpo2(it, idioma = 'es') {
  return C.perspectiva(it.cuerpo, { idioma, alt: P('Un cuerpo geométrico dibujado en perspectiva.', 'A solid drawn in perspective.') });
}
export function figuraOpcion2(it, i, idioma = 'es') {
  const L = LETRAS[i];
  return C.desarrollo(it.opciones[i].d, { idioma, alt: P(`Opción ${L}: un desarrollo plano.`, `Option ${L}: a flat net.`) });
}

// --- Ej. 3: vistas -------------------------------------------------------------------------------------------------

export function figuraCuerpo3(it, idioma = 'es') {
  const alt = P('Un cuerpo dibujado en perspectiva.', 'A solid drawn in perspective.');
  return it.ent.alturas ? C.policubo(it.ent.alturas, { idioma, alt }) : C.perspectiva(it.ent.cuerpo, { idioma, alt });
}
export function figuraOpcion3(it, i, idioma = 'es') {
  const L = LETRAS[i], o = it.opciones[i];
  return C.vista(entradaDeVista(o.ent), o.cual, { idioma, alt: P(`Opción ${L}: una vista dibujada en el plano.`, `Option ${L}: a flat view.`) });
}

// --- Enunciados ---------------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => pregunta(idioma === 'es'
  ? 'La figura gira una vuelta entera alrededor del eje (la recta a trazo y punto). ¿Qué cuerpo se forma?'
  : 'The shape turns a full circle about the axis (the dash-dot line). Which solid does it make?');

export const enunciado2 = (it, idioma) => {
  const es = idioma === 'es';
  const nombre = nombreCuerpo2(it.cuerpo, idioma);
  if (it.modo === 'no-cierra') {
    return problema(es
      ? 'Tres de estos desarrollos se pueden plegar para formar un cubo y uno no. ¿Cuál NO forma un cubo?'
      : 'Three of these nets fold up into a cube and one does not. Which one does NOT make a cube?');
  }
  return problema(es
    ? `Este cuerpo es ${nombre}. ¿Cuál de estos desarrollos, al plegarlo, forma exactamente este cuerpo?`
    : `This solid is ${nombre}. Which of these nets folds up into exactly this solid?`);
};

// En la perspectiva del policubo (a 45°) se ven dos caras laterales iguales: se dice cuál es la de delante.
export const enunciado3 = (it, idioma) => problema(idioma === 'es'
  ? `Este es el cuerpo${it.ent.alturas ? '; las caras blancas son las de delante' : ''}. ¿Cuál es ${C.NOMBRE_VISTA[it.cual].es}?`
  : `This is the solid${it.ent.alturas ? '; the white faces are at the front' : ''}. Which one is ${C.NOMBRE_VISTA[it.cual].en}?`);

// --- Explicaciones ------------------------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const k = solucion1(it);
  const es = idioma === 'es';
  const f = tt(FIGURA[it.spec.figura]), e = tt(EJE[it.spec.eje]);
  const pasos = [
    es ? `Se gira ${f} alrededor ${e.startsWith('el ') ? `del ${e.slice(3)}` : `de ${e}`}.` : `${f[0].toUpperCase()}${f.slice(1)} turns about ${e}.`,
    tt(POR_QUE[k]),
  ];
  return `${lista(pasos)}${solucionP(tt, nombreCuerpo(k, idioma))}`;
}

export function explica2(it, { tt, idioma }) {
  const es = idioma === 'es';
  const malos = it.opciones.map((o, i) => [o, i]).filter(([o, i]) => i !== it.correcta && it.modo === 'cierra');
  const pasos = [];
  if (it.modo === 'no-cierra') {
    const o = it.opciones[it.correcta];
    pasos.push(es
      ? 'Un cubo tiene 6 caras cuadradas iguales. Cada desarrollo tiene 6 cuadrados; para que cierre, al plegar cada cuadrado ha de caer en una cara distinta.'
      : 'A cube has 6 equal square faces. Every net has 6 squares; to fold up, each square must land on a different face.');
    pasos.push(es
      ? `En la ${opcionTexto(it.correcta, idioma)} ${tt(DEFECTO[o.defecto])}.`
      : `In ${opcionTexto(it.correcta, idioma)}, ${tt(DEFECTO[o.defecto])}.`);
  } else {
    pasos.push(es ? `Se piensa qué piezas necesita ${nombreCuerpo2(it.cuerpo, idioma)} y cómo se pliegan.` : `Think of the pieces ${nombreCuerpo2(it.cuerpo, idioma)} needs and how they fold.`);
    for (const [o, i] of malos) pasos.push(es ? `La ${opcionTexto(i, idioma)} no sirve: ${tt(DEFECTO[o.defecto])}.` : `${opcionTexto(i, idioma)[0].toUpperCase()}${opcionTexto(i, idioma).slice(1)} does not work: ${tt(DEFECTO[o.defecto])}.`);
  }
  return `${lista(pasos)}${solucionP(tt, opcionTexto(it.correcta, idioma))}`;
}

const REGLA3 = {
  planta: P('La planta es lo que se ve mirando el cuerpo desde arriba: el contorno de su base, sin alturas.', 'The plan is what you see looking at the solid from above: the outline of its base, with no heights.'),
  alzado: P('El alzado es lo que se ve de frente: de cada columna solo se ve lo más alto que llega, a lo ancho del cuerpo.', 'The front elevation is what you see from the front: of each column you only see how high it reaches, across the width of the solid.'),
  perfil: P('El perfil es lo que se ve desde la izquierda: de cada fila, de delante atrás, solo se ve lo más alto que llega.', 'The side elevation is what you see from the left: of each row you only see how high it reaches, across the depth of the solid.'),
};

/** En un policubo, lo que se ve de ESE cuerpo: cuántos cuadrados en la planta o a qué altura llega cada columna o fila. */
function pasoPolicubo(it, es) {
  const A = it.ent.alturas;
  const enumera = xs => xs.join(', ').replace(/, (\d+)$/, es ? ' y $1' : ' and $1');
  if (it.cual === 'planta') {
    const n = A.flat().filter(h => h > 0).length;
    return es ? `Desde arriba se ve un cuadrado por cada montón de cubos: ${n} cuadrados, con la fila de delante abajo.` : `From above you see one square for each stack of cubes: ${n} squares, with the front row at the bottom.`;
  }
  if (it.cual === 'alzado') {
    const h = A[0].map((_, x) => Math.max(...A.map(f => f[x])));
    return es ? `De frente (las caras blancas), de izquierda a derecha, las columnas llegan a ${enumera(h)} cubos de alto.` : `From the front (the white faces), from left to right, the columns are ${enumera(h)} cubes high.`;
  }
  const h = [...A].reverse().map(f => Math.max(...f));
  return es ? `Desde la izquierda, la fila de delante queda a la derecha; de izquierda a derecha, las filas llegan a ${enumera(h)} cubos de alto.` : `From the left, the front row is on the right; from left to right, the rows are ${enumera(h)} cubes high.`;
}

export function explica3(it, { tt, idioma }) {
  const es = idioma === 'es';
  const pasos = [
    tt(REGLA3[it.cual]),
    ...(it.ent.alturas ? [pasoPolicubo(it, es)] : []),
    es ? 'Las demás opciones son otra vista del mismo cuerpo, la imagen en espejo o una vista de otro cuerpo.' : 'The other options are another view of the same solid, a mirror image, or a view of a different solid.',
  ];
  return `${lista(pasos)}${solucionP(tt, opcionTexto(it.correcta, idioma))}`;
}

// --- Textos generales -----------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Cuerpos de revolución', 'Solids of revolution'), detalle: P('Qué cuerpo sale al girar una figura', 'Which solid a shape makes when it turns') },
    { nombre: P('¿Cierra el desarrollo?', 'Does the net fold up?'), detalle: P('Elegir el desarrollo que se pliega bien', 'Pick the net that folds up correctly') },
    { nombre: P('Vistas', 'Views'), detalle: P('Planta, alzado y perfil', 'Plan, front and side views') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Un <strong>cuerpo de revolución</strong> se forma al girar una figura plana una vuelta entera alrededor de un <strong>eje</strong>. Un <strong>rectángulo</strong> sobre un lado da un <strong>cilindro</strong>; un <strong>triángulo rectángulo</strong> sobre un cateto, un <strong>cono</strong>; un <strong>semicírculo</strong> sobre su diámetro, una <strong>esfera</strong>. Si la figura no toca el eje, el cuerpo queda <strong>hueco</strong>; si el triángulo gira sobre la hipotenusa salen <strong>dos conos</strong>.</p>
        ${ejemplo('Rectángulo girando sobre un lado', 'cilindro')}`,
      `<p>A <strong>solid of revolution</strong> is made by turning a flat shape a full circle about an <strong>axis</strong>. A <strong>rectangle</strong> about one side makes a <strong>cylinder</strong>; a <strong>right triangle</strong> about a leg, a <strong>cone</strong>; a <strong>semicircle</strong> about its diameter, a <strong>sphere</strong>. If the shape does not touch the axis the solid is <strong>hollow</strong>; if the triangle turns about its hypotenuse you get <strong>two cones</strong>.</p>
        ${ejemplo('Rectangle turning about a side', 'cylinder')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>desarrollo</strong> es el cuerpo abierto y aplastado sobre el plano. Para que <strong>cierre</strong> hacen falta todas las caras, ninguna de más, y que al plegar no caigan dos en el mismo sitio. El <strong>cilindro</strong> necesita un rectángulo (tan largo como la circunferencia de la base) y dos círculos, uno a cada lado; el <strong>cono</strong>, un círculo y un sector; la <strong>pirámide</strong>, su base y un triángulo por lado.</p>
        ${ejemplo('Una cruz de 6 cuadrados', 'se pliega y forma un cubo')}`,
      `<p>A <strong>net</strong> is the solid opened up and laid flat. To <strong>fold up</strong> it needs every face, none extra, and no two faces landing on the same spot when folded. A <strong>cylinder</strong> needs a rectangle (as long as the circumference of the base) and two circles, one on each side; a <strong>cone</strong>, a circle and a sector; a <strong>pyramid</strong>, its base and one triangle per side.</p>
        ${ejemplo('A cross of 6 squares', 'folds into a cube')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Las <strong>vistas</strong> son el cuerpo visto de lado, sin perspectiva. La <strong>planta</strong> se ve desde arriba, el <strong>alzado</strong> de frente y el <strong>perfil</strong> desde la izquierda. De cada dirección solo se ve lo que queda delante: lo que está detrás de otra pieza se tapa.</p>
        ${ejemplo('Un cilindro de pie', 'planta: un círculo; alzado y perfil: un rectángulo')}`,
      `<p><strong>Views</strong> show the solid from one side, with no perspective. The <strong>plan</strong> is seen from above, the <strong>front elevation</strong> from the front and the <strong>side elevation</strong> from the left. From each direction you only see what is in front: whatever is behind another piece is hidden.</p>
        ${ejemplo('A cylinder standing up', 'plan: a circle; front and side: a rectangle')}`,
    ),
  },
  pista: {
    'cono-por-cilindro': P('Un cilindro tiene dos bases iguales; un cono acaba en punta.', 'A cylinder has two equal bases; a cone ends in a point.'),
    'cilindro-por-cono': P('Si la figura acaba en punta sobre el eje, el cuerpo acaba en punta: es un cono, no un cilindro.', 'If the shape ends in a point on the axis, the solid ends in a point: it is a cone, not a cylinder.'),
    'semiesfera-por-esfera': P('Un semicírculo sobre su diámetro da la esfera entera, no la mitad.', 'A semicircle about its diameter gives the whole sphere, not half.'),
    'esfera-por-semiesfera': P('Un cuarto de círculo sobre un radio da solo media esfera.', 'A quarter circle about a radius gives only half a sphere.'),
    'cono-por-tronco': P('Si la figura es un trapecio, al girar queda truncada: una base arriba y otra abajo.', 'If the shape is a trapezium, turning leaves it cut off: one base on top and another below.'),
    'tronco-por-cono': P('Un triángulo tiene una punta, y al girar el cuerpo también: no está cortado.', 'A triangle has a tip, and the solid has one too: it is not cut off.'),
    'cono-por-doble-cono': P('Al girar sobre la hipotenusa, los dos catetos dibujan un cono cada uno.', 'Turning about the hypotenuse, each of the two legs draws a cone.'),
    'doble-cono-por-cono': P('Si el eje es un cateto, solo el otro cateto y la hipotenusa barren el cuerpo: es un solo cono.', 'If the axis is a leg, only the other leg and the hypotenuse sweep the solid: it is a single cone.'),
    'cilindro-por-hueco': P('Si la figura no toca el eje, al girar deja un hueco en el centro.', 'If the shape does not touch the axis, turning it leaves a hole in the middle.'),
    'hueco-por-cilindro': P('Si un lado de la figura está sobre el eje, el cuerpo es macizo, sin hueco.', 'If one side of the shape lies on the axis, the solid is full, with no hole.'),
    'cuerpo-de-otra-figura': P('Fíjate en la figura y en el eje: cada lado, al girar, dibuja una parte distinta del cuerpo.', 'Look at the shape and the axis: each side draws a different part of the solid as it turns.'),
    'desarrollo-falta-cara': P('Cuenta las caras del cuerpo: al desarrollo le falta una.', 'Count the faces of the solid: this net is missing one.'),
    'desarrollo-cara-de-mas': P('Cuenta las caras del cuerpo: este desarrollo tiene una de más.', 'Count the faces of the solid: this net has an extra one.'),
    'desarrollo-caras-solapadas': P('No basta con contar las caras: al plegar, cada una tiene que caer en un sitio distinto.', 'Counting faces is not enough: when folded, each one must land on a different spot.'),
    'desarrollo-bases-mismo-lado': P('Las dos bases han de estar en lados opuestos de la pared.', 'The two bases must be on opposite sides of the wall.'),
    'desarrollo-falta-base': P('Un prisma o un cilindro necesita sus dos bases.', 'A prism or a cylinder needs both of its bases.'),
    'desarrollo-base-equivocada': P('La base ha de tener tantos lados como caras laterales.', 'The base must have as many sides as there are side faces.'),
    'desarrollo-triangulos-bajos': P('Las caras de una pirámide tienen que ser lo bastante altas para llegar a la punta.', 'The faces of a pyramid must be tall enough to reach the tip.'),
    'desarrollo-rectangulo-corto': P('El rectángulo ha de medir de largo lo mismo que la circunferencia de la base.', 'The rectangle must be as long as the circumference of the base.'),
    'desarrollo-rectangulo-largo': P('El rectángulo ha de medir de largo lo mismo que la circunferencia de la base, ni más ni menos.', 'The rectangle must be exactly as long as the circumference of the base.'),
    'desarrollo-circulo-grande': P('Los círculos han de tener el mismo radio que la base del cuerpo.', 'The circles must have the same radius as the base of the solid.'),
    'desarrollo-sector-grande': P('El arco del sector ha de medir lo mismo que la circunferencia de la base.', 'The arc of the sector must be as long as the circumference of the base.'),
    'desarrollo-sector-pequeno': P('El arco del sector ha de medir lo mismo que la circunferencia de la base.', 'The arc of the sector must be as long as the circumference of the base.'),
    'desarrollo-que-si-cierra': P('Esa opción sí se pliega formando un cubo; se pedía la que no.', 'That option does fold into a cube; the question asked for the one that does not.'),
    'alzado-por-planta': P('Has dado lo que se ve de frente; la planta se ve desde arriba.', 'You gave what is seen from the front; the plan is seen from above.'),
    'perfil-por-planta': P('Has dado lo que se ve desde la izquierda; la planta se ve desde arriba.', 'You gave what is seen from the left; the plan is seen from above.'),
    'planta-por-alzado': P('Has dado lo que se ve desde arriba; el alzado se ve de frente.', 'You gave what is seen from above; the front elevation is seen from the front.'),
    'perfil-por-alzado': P('Has dado lo que se ve desde la izquierda; el alzado se ve de frente.', 'You gave what is seen from the left; the front elevation is seen from the front.'),
    'planta-por-perfil': P('Has dado lo que se ve desde arriba; el perfil se ve desde la izquierda.', 'You gave what is seen from above; the side elevation is seen from the left.'),
    'alzado-por-perfil': P('Has dado lo que se ve de frente; el perfil se ve desde la izquierda.', 'You gave what is seen from the front; the side elevation is seen from the left.'),
    'vista-reflejada': P('Esa vista está al revés, como en un espejo: mira desde el lado que piden.', 'That view is the mirror image: look from the side they ask for.'),
    'vista-de-otro-cuerpo': P('Esa vista no sale de este cuerpo: compara la altura de cada columna.', 'That view does not come from this solid: compare the height of each column.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = error => nombreError(error);
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
