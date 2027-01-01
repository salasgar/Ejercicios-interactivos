// Textos de «Caza el error» (Geometría plana) de 2.º (ficha 72 del reparto P2E), siempre { es, en }. Los enunciados, las
// figuras, las explicaciones y las pistas son los de las prácticas de origen (`2e-pitagoras`, `2e-areas`, `2e-semejanza`),
// sin el «escribe…» y con la pregunta de elegir. Producto con «·».

import * as PT from '../2e-pitagoras/textos.js';
import * as AT from '../2e-areas/textos.js';
import * as ST from '../2e-semejanza/textos.js';
import { nombreError, textoOpcion } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const ELIGE = P('Una de las cuatro respuestas es correcta. ¿Cuál?', 'One of the four answers is correct. Which one?');
const eligeHtml = idioma => `<p class="forma-respuesta">${ELIGE[idioma]}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const conFigura = (fig, idioma) => (fig ? `<div class="figura-plano">${fig(idioma).svg}</div>` : '');

const RAZON_AREAS = P(
  'Las dos figuras son semejantes. ¿En qué razón están sus áreas (derecha : izquierda)?',
  'The two shapes are similar. What is the ratio of their areas (right : left)?');

export const enunciadoDe = {
  1: (it, idioma) => conFigura(i => PT.figura(it.orig, i), idioma)
    + problema(P('Calcula la longitud x del lado que falta del triángulo rectángulo. Si el resultado no es exacto, está redondeado a las décimas.',
      'Find the length x of the missing side of the right-angled triangle. If the result is not exact, it is rounded to 1 decimal place.')[idioma]) + eligeHtml(idioma),
  2: (it, idioma) => conFigura(i => AT.figura(it.orig, i), idioma) + AT.enunciado1(it.orig, idioma).replace('class="instruccion"', 'class="problema"') + eligeHtml(idioma),
  3: (it, idioma) => conFigura(i => AT.figura(it.orig, i), idioma) + AT.enunciado3(it.orig, idioma) + eligeHtml(idioma),
  4: (it, idioma) => conFigura(i => ST.figura(it.orig, i), idioma)
    + (it.orig.ej === 5 ? problema(RAZON_AREAS[idioma]) : ST.enunciado2(it.orig, idioma)) + eligeHtml(idioma),
};

export const explicaciones = {
  1: (it, textos) => PT.explica2(it.orig, textos),
  2: (it, textos) => AT.explica1(it.orig, textos),
  3: (it, textos) => AT.explica3(it.orig, textos),
  4: (it, textos) => (it.orig.ej === 5 ? ST.explica5(it.orig, textos) : ST.explica2(it.orig, textos)),
};

const PISTAS_PROPIAS = {
  'rombo-como-cuadrado': P('Un rombo no es un cuadrado: su área es D · d : 2, con las diagonales, no lado · lado.', 'A rhombus is not a square: its area is D · d : 2, using the diagonals, not side · side.'),
  'hipotenusa-como-altura': P('En un triángulo rectángulo la base y la altura son los catetos; la hipotenusa no es la altura.', 'In a right-angled triangle the base and the height are the legs; the hypotenuse is not the height.'),
  'mitad-de-mas': P('Solo el triángulo, el rombo y el trapecio llevan «: 2». Rectángulo, cuadrado y romboide: base · altura.', 'Only the triangle, the rhombus and the trapezium have “: 2”. Rectangle, square and parallelogram: base · height.'),
  'un-lado-sin-duplicar': P('El perímetro del rectángulo es 2 · b + 2 · h: los dos lados se cuentan dos veces.', 'The perimeter of a rectangle is 2 · b + 2 · h: both sides count twice.'),
  'solo-dos-lados': P('Tiene cuatro lados iguales: el perímetro suma los cuatro.', 'It has four equal sides: the perimeter adds all four.'),
  'triangulo-como-rectangulo': P('Un triángulo tiene tres lados (los dos catetos y la hipotenusa), no cuatro.', 'A triangle has three sides (the two legs and the hypotenuse), not four.'),
  'suma-en-vez-de-producto': P('El área es base · altura: se multiplica, no se suma.', 'The area is base · height: you multiply, you do not add.'),
  'radio-sin-cuadrado': P('El área del círculo es π · r²: el radio se eleva al cuadrado.', 'The area of a circle is π · r²: the radius is squared.'),
  'longitud-sin-el-dos': P('La longitud de la circunferencia es 2 · π · r: falta el 2.', 'The circumference is 2 · π · r: the 2 is missing.'),
  'arco-con-area': P('Eso es el área del sector. La longitud del arco usa 2 · π · r · g : 360.', 'That is the area of the sector. The arc length uses 2 · π · r · g : 360.'),
  'sector-con-longitud': P('Eso es la longitud del arco. El área del sector usa π · r² · g : 360.', 'That is the arc length. The sector area uses π · r² · g : 360.'),
};
export const pistaDe = error => PISTAS_PROPIAS[error] ?? PT.pistaDe(error) ?? AT.pistaDe(error) ?? ST.pistaDe(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Pitágoras: el lado que falta', 'Pythagoras: the missing side'), detalle: P('Hipotenusa o cateto', 'Hypotenuse or leg') },
    { nombre: P('Área y perímetro', 'Area and perimeter'), detalle: P('Cuadriláteros y triángulos', 'Quadrilaterals and triangles') },
    { nombre: P('Círculo y circunferencia', 'Circle and circumference'), detalle: P('Área, longitud, arco y sector', 'Area, length, arc and sector') },
    { nombre: P('Semejanza', 'Similarity'), detalle: P('Lado que falta y razón de las áreas', 'Missing side and ratio of areas') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En un triángulo rectángulo, <strong>hipotenusa² = cateto² + cateto²</strong>. Para la hipotenusa se <strong>suman</strong> los cuadrados; para un cateto se <strong>resta</strong> al cuadrado de la hipotenusa el del otro cateto. Después se hace la raíz (no basta con sumar los lados ni duplicar). Tres opciones son fallos típicos.</p>
        ${ejemplo('catetos 6 y 8: x² = 36 + 64 = 100', 'x = 10')}`,
      `<p>In a right-angled triangle, <strong>hypotenuse² = leg² + leg²</strong>. For the hypotenuse you <strong>add</strong> the squares; for a leg you <strong>subtract</strong> the other leg’s square from the hypotenuse’s square. Then take the square root (adding the sides or doubling is not enough). Three options are typical mistakes.</p>
        ${ejemplo('legs 6 and 8: x² = 36 + 64 = 100', 'x = 10')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Cada figura tiene su fórmula: rectángulo y romboide <strong>b · h</strong>, triángulo <strong>b · h : 2</strong>, rombo <strong>D · d : 2</strong>, trapecio <strong>(B + b) · h : 2</strong>. La altura no es el lado oblicuo, y el perímetro es la suma de <strong>todos</strong> los lados. Tres opciones son fallos típicos.</p>
        ${ejemplo('triángulo de base 6 y altura 4: A = 6 · 4 : 2', 'A = 12')}`,
      `<p>Each shape has its formula: rectangle and parallelogram <strong>b · h</strong>, triangle <strong>b · h : 2</strong>, rhombus <strong>D · d : 2</strong>, trapezium <strong>(B + b) · h : 2</strong>. The height is not the slanting side, and the perimeter is the sum of <strong>all</strong> the sides. Three options are typical mistakes.</p>
        ${ejemplo('triangle with base 6 and height 4: A = 6 · 4 : 2', 'A = 12')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p><strong>Área</strong> del círculo: π · r² (el radio al cuadrado). <strong>Circunferencia</strong>: 2 · π · r. Con el diámetro, primero se halla el radio (la mitad). Un arco o un sector son una fracción <strong>g : 360</strong> de la circunferencia o del círculo. Tres opciones son fallos típicos.</p>
        ${ejemplo('r = 5 cm: A = 3,14 · 5² = 3,14 · 25', 'A = 78,5 cm²')}`,
      `<p><strong>Area</strong> of a circle: π · r² (the radius squared). <strong>Circumference</strong>: 2 · π · r. With the diameter, first find the radius (half of it). An arc or a sector is a fraction <strong>g : 360</strong> of the circumference or of the circle. Three options are typical mistakes.</p>
        ${ejemplo('r = 5 cm: A = 3.14 · 5² = 3.14 · 25', 'A = 78.5 cm²')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>En figuras <strong>semejantes</strong>, los lados se multiplican por la razón <strong>k</strong> (del original a la copia; al revés, se divide). Las <strong>áreas</strong> se multiplican por <strong>k²</strong>. No se suma lo que crece un lado, y k² no es k ni 2k. Tres opciones son fallos típicos.</p>
        ${ejemplo('k = 3: un lado de 4 cm pasa a 4 · 3 = 12 cm', 'el área se multiplica por 3² = 9')}`,
      `<p>In <strong>similar</strong> shapes, sides are multiplied by the scale factor <strong>k</strong> (from the original to the copy; the other way, you divide). <strong>Areas</strong> are multiplied by <strong>k²</strong>. You do not add what one side grows, and k² is not k or 2k. Three options are typical mistakes.</p>
        ${ejemplo('k = 3: a side of 4 cm becomes 4 · 3 = 12 cm', 'the area is multiplied by 3² = 9')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, textoOpcion };
