// Textos de «Áreas y perímetros» de 2.º (ficha 40 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/geometria2.js';
import {
  txt, medida, nombreError, ERRORES_USADOS, contexto4, medidas1, resultado1, unidadRespuesta1, resultado2, perimetro2, calculo3,
  resultado3, unidadRespuesta3, dato3, resultado4, unidadRespuesta4, cuad, PI,
} from './logica.js';
import { figura1, figura2, figuraCirculo } from './figuras.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const MENOS = '−';
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucion = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const PIT = idioma => (idioma === 'en' ? 'Use π ≈ 3.14.' : 'Usa π ≈ 3,14.');

// --- Figuras ------------------------------------------------------------------------------------

export function figura(it, idioma = 'es', { descomposicion = null } = {}) {
  const u = it.unidad;
  switch (it.ej) {
    case 1: return figura1(it, idioma);
    case 2: return figura2(it, idioma);
    case 3:
      if (it.tipo === 'corona') return G.circular({ tipo: 'corona', R: it.R, r: it.r, unidad: u, idioma });
      if (it.tipo === 'arco') return G.circular({ tipo: 'arco', radio: it.r, grados: it.g, unidad: u, idioma });
      if (it.tipo === 'sector' || it.tipo === 'perimetro-sector') return G.circular({ tipo: 'sector', radio: it.r, grados: it.g, unidad: u, idioma });
      return figuraCirculo(it, idioma);
    default: return G.figuraCompuesta({ plantilla: contexto4(it).plantilla, ...it.caso.params, unidad: u, idioma, descomposicion });
  }
}

// --- Enunciados -----------------------------------------------------------------------------------

const FORMA = {
  rectangulo: P('el rectángulo', 'the rectangle'), cuadrado: P('el cuadrado', 'the square'), rombo: P('el rombo', 'the rhombus'),
  romboide: P('el romboide', 'the parallelogram'), trapecio: P('el trapecio isósceles', 'the isosceles trapezium'),
  triangulo: P('el triángulo rectángulo', 'the right-angled triangle'),
};
export const enunciado1 = (it, idioma) => pregunta(idioma === 'en'
  ? `Find the ${it.pregunta === 'area' ? 'area' : 'perimeter'} of ${FORMA[it.forma].en}. Lengths are in ${it.unidad}.`
  : `Calcula ${it.pregunta === 'area' ? 'el área' : 'el perímetro'} d${FORMA[it.forma].es.replace(/^el /, 'el ')}. Las medidas están en ${it.unidad}.`);

const POLIGONO = { 5: P('pentágono', 'pentagon'), 6: P('hexágono', 'hexagon'), 8: P('octógono', 'octagon') };
export const enunciado2 = (it, idioma) => {
  const nom = POLIGONO[it.n][idioma], m = x => medida(x, it.unidad, idioma);
    if (idioma === 'en') {
    return it.variante === 'A'
      ? problema(`A regular ${nom} has sides of ${m(it.lado)} and an apothem of ${m(it.apotema)}. Find its area.`)
      : problema(`A regular ${nom} has sides of ${m(it.lado)} and a radius of ${m(it.radio)}. First find its apothem using the Pythagorean theorem, then find its area.`);
  }
  return it.variante === 'A'
    ? problema(`Un ${nom} regular tiene ${m(it.lado)} de lado y ${m(it.apotema)} de apotema. Calcula su área.`)
    : problema(`Un ${nom} regular tiene ${m(it.lado)} de lado y ${m(it.radio)} de radio. Halla primero su apotema con el teorema de Pitágoras y calcula después su área.`);
};

export const enunciado3 = (it, idioma) => {
  const m = (x, u = it.unidad) => medida(x, u, idioma), es = idioma === 'es';
  const rd = it.dato === 'diametro' ? (es ? `${m(dato3(it))} de diámetro` : `a diameter of ${m(dato3(it))}`) : (es ? `${m(it.r)} de radio` : `a radius of ${m(it.r)}`);
  let t;
  switch (it.tipo) {
    case 'area': t = es ? `Calcula el área de un círculo de ${rd}.` : `Find the area of a circle with ${rd}.`; break;
    case 'longitud': t = es ? `Calcula la longitud de una circunferencia de ${rd}.` : `Find the circumference of a circle with ${rd}.`; break;
    case 'arco': t = es ? `Calcula la longitud del arco de ${it.g}° de una circunferencia de ${m(it.r)} de radio.` : `Find the length of the ${it.g}° arc of a circle with a radius of ${m(it.r)}.`; break;
    case 'sector': t = es ? `Calcula el área de un sector circular de ${it.g}° y ${m(it.r)} de radio.` : `Find the area of a circular sector of ${it.g}° and a radius of ${m(it.r)}.`; break;
    case 'perimetro-sector': t = es ? `Calcula el perímetro de un sector circular de ${it.g}° y ${m(it.r)} de radio (el arco y los dos radios).` : `Find the perimeter of a circular sector of ${it.g}° and a radius of ${m(it.r)} (the arc and the two radii).`; break;
    default: t = es ? `Calcula el área de una corona circular de radios ${m(it.R)} y ${m(it.r)}.` : `Find the area of an annulus (ring) with radii ${m(it.R)} and ${m(it.r)}.`;
  }
  return `${problema(t)}${pregunta(PIT(idioma))}`;
};

export const enunciado4 = (it, idioma) => problema(G.enunciado(contexto4(it), it.caso, idioma));

// --- Explicaciones ---------------------------------------------------------------------------------

const fin = (tt, it, res, u, idioma) => solucion(tt, medida(res, u, idioma));

export function explica1(it, { tt, idioma }) {
  const { forma, d, pregunta: q } = it, t = x => txt(x, idioma), u = it.unidad, u2 = cuad(u), en = idioma === 'en';
  const res = resultado1(it), m = medidas1(forma, d);
  const F = {
    area: {
      rectangulo: () => [`A = b · h = ${t(d.b)} · ${t(d.h)}`],
      cuadrado: () => [`A = l · l = ${t(d.l)} · ${t(d.l)}`],
      rombo: () => [`A = D · d : 2 = ${t(d.D)} · ${t(d.d)} : 2 = ${t(G.exacto(d.D * d.d))} : 2`],
      romboide: () => [`A = b · h = ${t(d.b)} · ${t(d.h)}`],
      trapecio: () => [`A = (B + b) · h : 2 = (${t(d.B)} + ${t(d.b)}) · ${t(d.h)} : 2 = ${t(G.exacto(d.B + d.b))} · ${t(d.h)} : 2`],
      triangulo: () => [`A = b · h : 2 = ${t(d.a)} · ${t(d.b)} : 2`],
    },
    perimetro: {
      rectangulo: () => [`P = 2 · (b + h) = 2 · (${t(d.b)} + ${t(d.h)})`],
      cuadrado: () => [`P = 4 · l = 4 · ${t(d.l)}`],
      rombo: () => [`P = 4 · l = 4 · ${t(d.l)}`],
      romboide: () => [`P = 2 · (b + l) = 2 · (${t(d.b)} + ${t(d.s)})`],
      trapecio: () => [`P = B + b + 2 · l = ${t(d.B)} + ${t(d.b)} + 2 · ${t(d.s)}`],
      triangulo: () => [`P = a + b + c = ${t(d.a)} + ${t(d.b)} + ${t(d.c)}`],
    },
  }[q][forma]();
  const guias = {
    romboide: P('La altura es el segmento que forma un ángulo recto con la base; el lado inclinado es más largo y no sirve para el área.', 'The height is the segment that makes a right angle with the base; the slanting side is longer and is not used for the area.'),
    trapecio: P('La altura es el segmento perpendicular a las bases; los dos lados inclinados son iguales (es isósceles).', 'The height is the segment perpendicular to the bases; the two slanting sides are equal (it is isosceles).'),
    rombo: P('El rombo tiene cuatro lados iguales; el área sale de las dos diagonales.', 'A rhombus has four equal sides; its area comes from its two diagonals.'),
  };
  const pasos = [];
  if (q === 'area' && guias[forma]) pasos.push(`${tt(guias[forma])}`);
  if (q === 'perimetro' && forma === 'rombo') pasos.push(tt(P('Las diagonales no hacen falta: el perímetro es la suma de los cuatro lados iguales.', 'The diagonals are not needed: the perimeter is the sum of the four equal sides.')));
  if (q === 'perimetro' && ['romboide', 'trapecio'].includes(forma)) pasos.push(tt(P('La altura no es un lado: no se suma.', 'The height is not a side: it is not added.')));
  pasos.push(cuenta(`${F[0]} = ${t(res)} ${q === 'area' ? u2 : u}`));
  void m; void en;
  return `${lista(pasos)}${fin(tt, it, res, unidadRespuesta1(it), idioma)}`;
}

export function explica2(it, { tt, idioma }) {
  const t = x => txt(x, idioma), u = it.unidad, res = resultado2(it), per = perimetro2(it), pasos = [];
  if (it.variante === 'B') {
    const mitad = G.exacto(it.lado).dividir(G.exacto(2)).simplificar();
    pasos.push(tt(P('La apotema, el radio y medio lado forman un triángulo rectángulo: el radio es la hipotenusa.', 'The apothem, the radius and half a side make a right-angled triangle: the radius is the hypotenuse.')));
    pasos.push(cuenta(`ap² = r² ${MENOS} (l : 2)² = ${t(it.radio)}² ${MENOS} ${t(mitad)}² = ${t(G.exacto(it.radio).multiplicar(G.exacto(it.radio)).simplificar())} ${MENOS} ${t(mitad.multiplicar(mitad).simplificar())} = ${t(G.exacto(it.apotema).multiplicar(G.exacto(it.apotema)).simplificar())}`));
    pasos.push(cuenta(`ap = √${t(G.exacto(it.apotema).multiplicar(G.exacto(it.apotema)).simplificar())} = ${medida(it.apotema, u, idioma)}`));
  }
  pasos.push(cuenta(`P = ${it.n} · ${t(it.lado)} = ${medida(per, u, idioma)}`));
  pasos.push(cuenta(`A = P · ap : 2 = ${t(per)} · ${t(it.apotema)} : 2 = ${medida(res, cuad(u), idioma)}`));
  return `${lista(pasos)}${solucion(tt, medida(res, cuad(u), idioma))}`;
}

export function explica3(it, { tt, idioma }) {
  const calc = calculo3(it), pasos = [];
  if (it.dato === 'diametro') pasos.push(cuenta(`r = d : 2 = ${txt(dato3(it), idioma)} : 2 = ${medida(it.r, it.unidad, idioma)}`));
  pasos.push(...calc.pasos.map(p => cuenta(tt(p))));
  return `${lista(pasos)}${solucion(tt, medida(resultado3(it), unidadRespuesta3(it), idioma))}`;
}

export function explica4(it, { tt, idioma }) {
  const { caso } = it, c = caso.figura, modo = c.piezas.sumar ? 'sumar' : 'restar';
  const guia = caso.pregunta === 'area'
    ? (modo === 'sumar' ? P('Se parte la figura en piezas sencillas (líneas a trazos) y se suman sus áreas.', 'Split the shape into simple pieces (dashed lines) and add their areas.')
      : P('Se toma la figura entera y se resta lo que falta (a trazos).', 'Take the whole shape and subtract what is missing (dashed).'))
    : P('El perímetro es solo el borde de la figura: se suman las longitudes de su contorno (los arcos con 2 · π · r · g : 360).', 'The perimeter is just the outline of the shape: add the lengths of its boundary (arcs with 2 · π · r · g : 360).');
  const pasos = [`${tt(guia)}`, ...caso.pasos.map(p => cuenta(tt(p)))];
  const fig = `<div class="figura-plano">${figura(it, idioma, { descomposicion: caso.pregunta === 'area' ? modo : null }).svg}</div>`;
  return `${fig}${lista(pasos)}${solucion(tt, medida(resultado4(it), unidadRespuesta4(it), idioma))}`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Triángulos y cuadriláteros', 'Triangles and quadrilaterals'), detalle: P('Perímetro y área', 'Perimeter and area') },
    { nombre: P('Polígono regular', 'Regular polygon'), detalle: P('Área con la apotema', 'Area using the apothem') },
    { nombre: P('Círculo, arco, sector y corona', 'Circle, arc, sector and annulus'), detalle: P('Con π ≈ 3,14', 'With π ≈ 3.14') },
    { nombre: P('Figura compuesta', 'Compound shape'), detalle: P('Suma o resta de piezas', 'Add or subtract pieces') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 12 o 7,5).', 'Type a number (for example 12 or 7.5).'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>perímetro</strong> es lo que mide el borde (se suman todos los lados) y se da en cm o m. El <strong>área</strong> es lo que ocupa por dentro y se da en cm² o m². Rectángulo: A = b · h. Triángulo: A = b · h : 2. Rombo: A = D · d : 2. Romboide: A = b · h. Trapecio: A = (B + b) · h : 2. La <strong>altura</strong> forma siempre un ángulo recto con la base.</p>
        ${ejemplo('Trapecio de bases 10 y 6 cm y altura 4 cm', 'A = (10 + 6) · 4 : 2 = 16 · 4 : 2 = 32', 'A = 32 cm²')}`,
      `<p>The <strong>perimeter</strong> is the length of the edge (add all the sides) and is given in cm or m. The <strong>area</strong> is how much it covers inside and is given in cm² or m². Rectangle: A = b · h. Triangle: A = b · h : 2. Rhombus: A = D · d : 2. Parallelogram: A = b · h. Trapezium: A = (B + b) · h : 2. The <strong>height</strong> always makes a right angle with the base.</p>
        ${ejemplo('Trapezium with bases 10 and 6 cm and height 4 cm', 'A = (10 + 6) · 4 : 2 = 16 · 4 : 2 = 32', 'A = 32 cm²')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En un polígono <strong>regular</strong> todos los lados son iguales. Su área es <strong>A = P · ap : 2</strong>, donde P es el perímetro (número de lados · lado) y ap es la <strong>apotema</strong> (del centro al punto medio de un lado). Si te dan el radio, la apotema sale con Pitágoras: ap² = r² ${MENOS} (l : 2)².</p>
        ${ejemplo('Hexágono de lado 6 cm y apotema 5,2 cm', 'P = 6 · 6 = 36 y A = 36 · 5,2 : 2 = 93,6', 'A = 93,6 cm²')}`,
      `<p>In a <strong>regular</strong> polygon all sides are equal. Its area is <strong>A = P · ap : 2</strong>, where P is the perimeter (number of sides · side) and ap is the <strong>apothem</strong> (from the centre to the middle of a side). If you are given the radius, the apothem comes from Pythagoras: ap² = r² ${MENOS} (l : 2)².</p>
        ${ejemplo('Hexagon with sides of 6 cm and an apothem of 5.2 cm', 'P = 6 · 6 = 36 and A = 36 · 5.2 : 2 = 93.6', 'A = 93.6 cm²')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Con π ≈ 3,14: <strong>longitud</strong> de la circunferencia L = 2 · π · r; <strong>área</strong> del círculo A = π · r². Un trozo de g grados es la fracción g : 360 del total: arco L = 2 · π · r · g : 360; sector A = π · r² · g : 360. La <strong>corona</strong> es A = π · (R² ${MENOS} r²). El perímetro de un sector es el arco más los dos radios. El radio es la mitad del diámetro.</p>
        ${ejemplo('Sector de 90° y radio 4 cm', 'A = 3,14 · 4² · 90 : 360 = 3,14 · 16 : 4 = 12,56', 'A = 12,56 cm²')}`,
      `<p>With π ≈ 3.14: the <strong>circumference</strong> is L = 2 · π · r; the <strong>area</strong> of the circle is A = π · r². A piece of g degrees is the fraction g : 360 of the whole: arc L = 2 · π · r · g : 360; sector A = π · r² · g : 360. The <strong>annulus</strong> is A = π · (R² ${MENOS} r²). The perimeter of a sector is the arc plus the two radii. The radius is half the diameter.</p>
        ${ejemplo('Sector of 90° with a radius of 4 cm', 'A = 3.14 · 4² · 90 : 360 = 3.14 · 16 : 4 = 12.56', 'A = 12.56 cm²')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una figura <strong>compuesta</strong> se parte en figuras conocidas (rectángulos, triángulos, semicírculos…) y se <strong>suman</strong> sus áreas; o se toma una figura grande y se <strong>resta</strong> lo que falta. El perímetro es solo el borde de fuera (y el del hueco, si lo hay no se pregunta).</p>
        ${ejemplo('Un rectángulo de 10 × 6 m al que le falta un cuadrado de 2 × 2 m en una esquina', 'A = 10 · 6 ' + MENOS + ' 2 · 2 = 60 ' + MENOS + ' 4 = 56', 'A = 56 m²')}`,
      `<p>A <strong>compound</strong> shape is split into known shapes (rectangles, triangles, semicircles…) and their areas are <strong>added</strong>; or you take a big shape and <strong>subtract</strong> what is missing. The perimeter is just the outer edge.</p>
        ${ejemplo('A 10 × 6 m rectangle with a 2 × 2 m square missing from a corner', 'A = 10 · 6 ' + MENOS + ' 2 · 2 = 60 ' + MENOS + ' 4 = 56', 'A = 56 m²')}`,
    ),
  },
  pista: {
    'area-por-perimetro': P('Has calculado el perímetro (lo que mide el borde): el área es lo que ocupa por dentro.', 'You found the perimeter (the length of the edge): the area is how much it covers inside.'),
    'perimetro-por-area': P('Has calculado el área: el perímetro es lo que mide el borde, la suma de los lados.', 'You found the area: the perimeter is the length of the edge, the sum of the sides.'),
    'triangulo-sin-mitad': P('Te ha faltado dividir entre 2: el triángulo es la mitad de un rectángulo.', 'You forgot to divide by 2: a triangle is half a rectangle.'),
    'trapecio-sin-mitad': P('Te ha faltado dividir entre 2: A = (B + b) · h : 2.', 'You forgot to divide by 2: A = (B + b) · h : 2.'),
    'rombo-sin-mitad': P('Te ha faltado dividir entre 2: A = D · d : 2.', 'You forgot to divide by 2: A = D · d : 2.'),
    'lado-por-altura': P('Has multiplicado por el lado inclinado: en el área se usa la altura, que forma ángulo recto con la base.', 'You multiplied by the slanting side: the area uses the height, which makes a right angle with the base.'),
    'regular-sin-mitad': P('Te ha faltado dividir entre 2: A = P · ap : 2.', 'You forgot to divide by 2: A = P · ap : 2.'),
    'apotema-por-lado': P('Has usado el lado en lugar de la apotema: la apotema va del centro al punto medio de un lado.', 'You used the side instead of the apothem: the apothem goes from the centre to the middle of a side.'),
    'radio-por-diametro': P('Has usado el diámetro como si fuera el radio: el radio es la mitad del diámetro.', 'You used the diameter as if it were the radius: the radius is half the diameter.'),
    'longitud-por-area': P('Has calculado la longitud de la circunferencia (2 · π · r): el área es π · r².', 'You found the circumference (2 · π · r): the area is π · r².'),
    'area-por-longitud': P('Has calculado el área: la longitud de la circunferencia es 2 · π · r.', 'You found the area: the circumference is 2 · π · r.'),
    'sin-fraccion-de-giro': P('Has calculado el círculo (o la circunferencia) entero: falta multiplicar por g : 360, la parte que ocupa el trozo.', 'You found the whole circle (or circumference): multiply by g : 360, the part the piece takes up.'),
    'grados-entre-cien': P('Has dividido entre 100: una vuelta entera son 360°.', 'You divided by 100: a full turn is 360°.'),
    'sector-sin-radios': P('El perímetro del sector es el arco más los dos radios.', 'The perimeter of a sector is the arc plus the two radii.'),
    'corona-restando-radios': P('Has restado los radios antes de elevar al cuadrado: se restan los cuadrados, π · (R² − r²).', 'You subtracted the radii before squaring: subtract the squares, π · (R² − r²).'),
    'sumar-en-vez-de-restar': P('Has sumado lo que había que quitar (el hueco o el trozo que falta).', 'You added what had to be taken away (the hole or the missing piece).'),
    'restar-en-vez-de-sumar': P('Has restado una pieza que había que sumar.', 'You subtracted a piece that had to be added.'),
    'olvida-pieza': P('Te has dejado una pieza de la figura.', 'You left out a piece of the shape.'),
    'perimetro-con-cortes': P('Has contado también las líneas que parten la figura: el perímetro es solo el borde.', 'You also counted the lines that split the shape: the perimeter is just the edge.'),
    'perimetro-de-la-caja': P('Has medido el borde del rectángulo que rodea la figura, no el de la figura.', 'You measured the edge of the rectangle around the shape, not the shape itself.'),
    'perimetro-lado-olvidado': P('No has sumado todos los lados: el perímetro es la suma de todos los lados del borde.', 'You did not add all the sides: the perimeter is the sum of every side of the edge.'),
    'perimetro-con-altura': P('La altura no es un lado del borde: no se suma al perímetro.', 'The height is not a side of the edge: it is not added to the perimeter.'),
    'lado-por-dos': P('Un cuadrado de lado l tiene área l · l, no 2 · l.', 'A square with side l has area l · l, not 2 · l.'),
    'radio-por-apotema': P('Has usado el radio en lugar de la apotema: la apotema sale con Pitágoras, ap² = r² − (l : 2)².', 'You used the radius instead of the apothem: the apothem comes from Pythagoras, ap² = r² − (l : 2)².'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
void PI;
