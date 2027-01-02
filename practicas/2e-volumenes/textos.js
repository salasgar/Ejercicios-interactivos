// Textos de «Volúmenes» de 2.º (ficha 44 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as C from '../_comun/cuerpos.js';
import { nombreError, ERRORES_USADOS, cuerpoDe, solucion, rotulosDe, altDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const PI_ES = 'Usa π ≈ 3,14 (también vale dejar el resultado con π, por ejemplo 36π).';
const PI_EN = 'Use π ≈ 3.14 (you can also give the answer in terms of π, for example 36π).';
// En el bloque con agujero el resultado con π sería «936 − 28π», que el lector no lee: ahí solo se pide el número.
const PI_SOLO = { es: 'Usa π ≈ 3,14.', en: 'Use π ≈ 3.14.' };
const MEDIDAS = P('Medidas en cm.', 'Measurements in cm.');

// --- Figuras ------------------------------------------------------------------------------------

export function figura(it, idioma = 'es') {
  const c = cuerpoDe(it.spec);
  const alt = it.ej === 5 ? { es: altDe(it, 'es'), en: altDe(it, 'en') } : undefined;
  const oculto = [solucion(it).texto('es'), solucion(it).texto('en')];
  return C.perspectiva(c, { rotulos: rotulosDe(it), idioma, oculto, ...(alt ? { alt } : {}) });
}
export const figuraHtml = (it, idioma) => `<div class="figura-cuerpo">${figura(it, idioma).svg}</div>`;

// --- Enunciados -----------------------------------------------------------------------------------

const NOMBRE1 = {
  cubo: P('este cubo', 'this cube'),
  ortoedro: P('este ortoedro', 'this cuboid'),
  cuadrangular: P('este prisma de base cuadrada', 'this prism with a square base'),
  triangular: P('este prisma de base triangular', 'this prism with a triangular base'),
  hexagonal: P('este prisma de base hexagonal regular', 'this prism with a regular hexagonal base'),
};
export const enunciado1 = (it, idioma) => pregunta(idioma === 'en'
  ? `Find the volume of ${NOMBRE1[it.familia].en}. ${MEDIDAS.en}`
  : `Calcula el volumen de ${NOMBRE1[it.familia].es}. ${MEDIDAS.es}`);

export const enunciado2 = (it, idioma) => pregunta(idioma === 'en'
  ? `Find the volume of this cylinder. ${MEDIDAS.en} ${PI_EN}`
  : `Calcula el volumen de este cilindro. ${MEDIDAS.es} ${PI_ES}`);

export const enunciado3 = (it, idioma) => {
  const piramide = it.familia === 'piramide';
  return pregunta(idioma === 'en'
    ? `Find the volume of this ${piramide ? 'square pyramid' : 'cone'}. ${MEDIDAS.en}${piramide ? '' : ` ${PI_EN}`}`
    : `Calcula el volumen de ${piramide ? 'esta pirámide cuadrangular' : 'este cono'}. ${MEDIDAS.es}${piramide ? '' : ` ${PI_ES}`}`);
};

export const enunciado4 = (it, idioma) => pregunta(idioma === 'en'
  ? `Find the volume of this sphere. ${MEDIDAS.en} ${PI_EN}`
  : `Calcula el volumen de esta esfera. ${MEDIDAS.es} ${PI_ES}`);

const CUERPO5 = {
  'cilindro-cono': P('Calcula el volumen de este cuerpo: un cilindro con un cono encima.', 'Find the volume of this solid: a cylinder with a cone on top.'),
  'cilindro-semiesfera': P('Calcula el volumen de este cuerpo: un cilindro con una semiesfera encima.', 'Find the volume of this solid: a cylinder with a hemisphere on top.'),
  'cubo-piramide': P('Calcula el volumen de este cuerpo: un cubo con una pirámide encima.', 'Find the volume of this solid: a cube with a pyramid on top.'),
  'caja-hueca': P('Este bloque tiene un agujero cilíndrico abierto por arriba. Calcula el volumen del material que queda.', 'This block has a cylindrical hole open at the top. Find the volume of the material that is left.'),
  tubo: P('Este tubo tiene un hueco que lo atraviesa de lado a lado. Calcula el volumen del material que queda.', 'This tube has a hole running all the way through it. Find the volume of the material that is left.'),
};
const CON_PI5 = new Set(['cilindro-cono', 'cilindro-semiesfera', 'caja-hueca', 'tubo']);
export const enunciado5 = (it, idioma) => pregunta(`${CUERPO5[it.familia][idioma]} ${MEDIDAS[idioma]}${CON_PI5.has(it.familia) ? ` ${it.familia === 'caja-hueca' ? PI_SOLO[idioma] : idioma === 'en' ? PI_EN : PI_ES}` : ''}`);
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

// --- Explicaciones ------------------------------------------------------------------------------

const FORMULA = {
  prisma: P('Volumen de un prisma: V = Ab · h (área de la base por la altura).', 'Volume of a prism: V = Ab · h (area of the base times the height).'),
  cilindro: P('Volumen de un cilindro: V = π · r² · h (el área del círculo de la base por la altura).', 'Volume of a cylinder: V = π · r² · h (the area of the circular base times the height).'),
  piramide: P('Volumen de una pirámide: V = Ab · h : 3 (la tercera parte del prisma con la misma base y altura).', 'Volume of a pyramid: V = Ab · h ÷ 3 (one third of the prism with the same base and height).'),
  cono: P('Volumen de un cono: V = π · r² · h : 3 (la tercera parte del cilindro con el mismo radio y altura).', 'Volume of a cone: V = π · r² · h ÷ 3 (one third of the cylinder with the same radius and height).'),
  esfera: P('Volumen de una esfera: V = 4 · π · r³ : 3.', 'Volume of a sphere: V = 4 · π · r³ ÷ 3.'),
  compuesto: P('Se calcula el volumen de cada parte y se suman.', 'Find the volume of each part and add them.'),
  hueco: P('Volumen del material = volumen del cuerpo entero − volumen del hueco.', 'Volume of the material = volume of the whole solid − volume of the hole.'),
};
const claveFormula = s => (['cubo', 'ortoedro', 'prisma'].includes(s.tipo) ? 'prisma' : s.tipo);

export function explica(it, { tt, idioma }) {
  const s = it.spec, r = solucion(it), en = idioma === 'en';
  const pasos = [tt(FORMULA[claveFormula(s)])];
  if (it.ej === 2 && it.dato === 'diametro') pasos.push(en ? `The diameter is ${s.radio * 2}\u00a0cm, so the radius is ${s.radio * 2} : 2 = ${s.radio}\u00a0cm.` : `El diámetro es ${s.radio * 2}\u00a0cm, así que el radio es ${s.radio * 2} : 2 = ${s.radio}\u00a0cm.`);
  if (it.ej === 4 && it.dato === 'diametro') pasos.push(en ? `The diameter is ${C.medidaATexto(C.medida(s.radio * 2, 'cm'), idioma)}, so the radius is half of it: ${C.medidaATexto(C.medida(s.radio, 'cm'), idioma)}.` : `El diámetro es ${C.medidaATexto(C.medida(s.radio * 2, 'cm'), idioma)}, así que el radio es la mitad: ${C.medidaATexto(C.medida(s.radio, 'cm'), idioma)}.`);
  if (it.ej === 3) pasos.push(it.familia === 'piramide'
    ? (en ? `The slant height (${s.apotema}\u00a0cm) is not needed: the volume uses the height (${s.altura}\u00a0cm).` : `La apotema (${s.apotema}\u00a0cm) no hace falta: el volumen usa la altura (${s.altura}\u00a0cm).`)
    : (en ? `The slant height (${s.generatriz}\u00a0cm) is not needed: the volume uses the height (${s.altura}\u00a0cm).` : `La generatriz (${s.generatriz}\u00a0cm) no hace falta: el volumen usa la altura (${s.altura}\u00a0cm).`));
  for (const p of r.pasos) pasos.push(p[idioma]);
  return `${lista(pasos)}${solucionHtml(tt, r.texto(idioma))}`;
}

// --- Textos fijos ----------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Prisma', 'Prism'), detalle: P('Área de la base por la altura', 'Area of the base times the height') },
    { nombre: P('Cilindro', 'Cylinder'), detalle: P('π · r² · h', 'π · r² · h') },
    { nombre: P('Pirámide y cono', 'Pyramid and cone'), detalle: P('La tercera parte', 'One third') },
    { nombre: P('Esfera', 'Sphere'), detalle: P('4 · π · r³ : 3', '4 · π · r³ ÷ 3') },
    { nombre: P('Compuesto o hueco', 'Compound or hollow'), detalle: P('Sumar o restar volúmenes', 'Add or subtract volumes') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 113,04).', 'Type a number (for example 113.04).'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>volumen</strong> es el espacio que ocupa un cuerpo y se mide en unidades cúbicas (cm³, m³…). En un <strong>prisma</strong> (también un cubo o un ortoedro) se multiplica el <strong>área de la base</strong> por la <strong>altura</strong>: <strong>V = Ab · h</strong>. Primero se calcula el área de la base (un rectángulo: largo · ancho; un triángulo: base · altura : 2; un hexágono: perímetro · apotema : 2) y luego se multiplica por la altura del prisma.</p>
        ${ejemplo('Prisma de base rectangular de 5 cm por 3 cm y altura 4 cm', 'Ab = 5 · 3 = 15 cm²; V = 15 · 4 = 60 cm³', '60 cm³')}`,
      `<p>The <strong>volume</strong> is the space a solid takes up and is measured in cubic units (cm³, m³…). For a <strong>prism</strong> (also a cube or a cuboid) you multiply the <strong>area of the base</strong> by the <strong>height</strong>: <strong>V = Ab · h</strong>. First find the area of the base (a rectangle: length · width; a triangle: base · height ÷ 2; a hexagon: perimeter · apothem ÷ 2) and then multiply by the height of the prism.</p>
        ${ejemplo('Prism with a rectangular base of 5 cm by 3 cm and height 4 cm', 'Ab = 5 · 3 = 15 cm²; V = 15 · 4 = 60 cm³', '60 cm³')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>cilindro</strong> es como un prisma con la base redonda: su volumen es el área del círculo de la base por la altura, <strong>V = π · r² · h</strong>. Con π ≈ 3,14. Ojo: si te dan el <strong>diámetro</strong>, el radio es su mitad. El resultado también se puede dejar con π (por ejemplo 36π).</p>
        ${ejemplo('Cilindro de radio 2 cm y altura 5 cm', 'Ab = 3,14 · 2² = 12,56 cm²; V = 12,56 · 5 = 62,8 cm³', '62,8 cm³')}`,
      `<p>A <strong>cylinder</strong> is like a prism with a round base: its volume is the area of the circle of the base times the height, <strong>V = π · r² · h</strong>. With π ≈ 3.14. Careful: if you are given the <strong>diameter</strong>, the radius is half of it. You can also give the answer in terms of π (for example 36π).</p>
        ${ejemplo('Cylinder with radius 2 cm and height 5 cm', 'Ab = 3.14 · 2² = 12.56 cm²; V = 12.56 · 5 = 62.8 cm³', '62.8 cm³')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una <strong>pirámide</strong> ocupa la <strong>tercera parte</strong> del prisma con la misma base y la misma altura; un <strong>cono</strong>, la tercera parte del cilindro: <strong>V = Ab · h : 3</strong>. Usa siempre la <strong>altura</strong> (la que baja de la punta hasta la base, en vertical), no la apotema ni la generatriz, que son las que miden la cara inclinada.</p>
        ${ejemplo('Pirámide de base cuadrada de lado 6 cm y altura 5 cm', 'Ab = 6² = 36 cm²; V = 36 · 5 : 3 = 180 : 3 = 60 cm³', '60 cm³')}`,
      `<p>A <strong>pyramid</strong> takes up <strong>one third</strong> of the prism with the same base and the same height; a <strong>cone</strong>, one third of the cylinder: <strong>V = Ab · h ÷ 3</strong>. Always use the <strong>height</strong> (the one that goes straight down from the apex to the base), not the slant height, which measures the sloping face.</p>
        ${ejemplo('Pyramid with a square base of side 6 cm and height 5 cm', 'Ab = 6² = 36 cm²; V = 36 · 5 ÷ 3 = 180 ÷ 3 = 60 cm³', '60 cm³')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>El volumen de una <strong>esfera</strong> de radio r es <strong>V = 4 · π · r³ : 3</strong>. Ojo: el radio va elevado al <strong>cubo</strong> (r · r · r), no al cuadrado, y si te dan el <strong>diámetro</strong>, el radio es su mitad. Con π ≈ 3,14.</p>
        ${ejemplo('Esfera de radio 3 cm', 'V = 4 · 3,14 · 3³ : 3 = 339,12 : 3 = 113,04 cm³', '113,04 cm³')}`,
      `<p>The volume of a <strong>sphere</strong> of radius r is <strong>V = 4 · π · r³ ÷ 3</strong>. Careful: the radius is <strong>cubed</strong> (r · r · r), not squared, and if you are given the <strong>diameter</strong>, the radius is half of it. With π ≈ 3.14.</p>
        ${ejemplo('Sphere with radius 3 cm', 'V = 4 · 3.14 · 3³ ÷ 3 = 339.12 ÷ 3 = 113.04 cm³', '113.04 cm³')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Un cuerpo <strong>compuesto</strong> está hecho de varias partes: se calcula el volumen de cada una y se <strong>suman</strong>. Un cuerpo <strong>hueco</strong> tiene un agujero: se calcula el volumen del cuerpo entero y se <strong>resta</strong> el del hueco. Ojo con las partes que son un cono o una pirámide: llevan la tercera parte.</p>
        ${ejemplo('Un cubo de 6 cm de arista con una pirámide encima de 4 cm de altura', 'Cubo: 6³ = 216 cm³; pirámide: 6² · 4 : 3 = 48 cm³; V = 216 + 48 = 264 cm³', '264 cm³')}`,
      `<p>A <strong>compound</strong> solid is made of several parts: find the volume of each one and <strong>add</strong> them. A <strong>hollow</strong> solid has a hole: find the volume of the whole solid and <strong>subtract</strong> the volume of the hole. Watch out for the parts that are a cone or a pyramid: they take one third.</p>
        ${ejemplo('A cube with an edge of 6 cm and a pyramid on top with a height of 4 cm', 'Cube: 6³ = 216 cm³; pyramid: 6² · 4 ÷ 3 = 48 cm³; V = 216 + 48 = 264 cm³', '264 cm³')}`,
    ),
  },
  pista: {
    'tercio-de-mas': P('Un prisma o un cilindro ocupa todo el volumen Ab · h: la tercera parte es solo para las pirámides y los conos.', 'A prism or a cylinder takes up the whole volume Ab · h: the third is only for pyramids and cones.'),
    'olvidar-el-tercio': P('Una pirámide o un cono ocupa la tercera parte del prisma o del cilindro: falta dividir entre 3.', 'A pyramid or a cone takes up one third of the prism or the cylinder: you need to divide by 3.'),
    'apotema-en-el-volumen': P('Has usado la apotema o la generatriz como altura. La altura es la que baja en vertical desde la punta hasta la base.', 'You used the slant height as the height. The height is the one that goes straight down from the apex to the base.'),
    'cuadrado-por-doble': P('r² es r · r, no r · 2.', 'r² is r · r, not r · 2.'),
    'esfera-cuadrado': P('En el volumen de la esfera el radio va al cubo (r³ = r · r · r), no al cuadrado.', 'In the volume of a sphere the radius is cubed (r³ = r · r · r), not squared.'),
    'esfera-sin-cuatro-tercios': P('Te falta el 4 : 3: V = 4 · π · r³ : 3.', 'You left out the 4 ÷ 3: V = 4 · π · r³ ÷ 3.'),
    'area-por-volumen': P('Has usado la fórmula del área de la esfera (4 · π · r²). El volumen es 4 · π · r³ : 3.', 'You used the formula for the area of the sphere (4 · π · r²). The volume is 4 · π · r³ ÷ 3.'),
    'sumar-el-hueco': P('El hueco es lo que falta: su volumen se resta, no se suma.', 'The hole is what is missing: its volume is subtracted, not added.'),
    'olvidar-el-hueco': P('Te falta restar el volumen del hueco.', 'You did not subtract the volume of the hole.'),
    'olvidar-una-parte': P('Te ha faltado una de las partes: hay que sumar el volumen de las dos.', 'You left out one of the parts: add the volumes of both.'),
    'unidad-cuadrada-en-volumen': P('Un volumen se mide en unidades cúbicas (cm³), no cuadradas (cm²).', 'A volume is measured in cubic units (cm³), not square units (cm²).'),
    'unidad-lineal': P('Un volumen se mide en unidades cúbicas (cm³), no en cm.', 'A volume is measured in cubic units (cm³), not in cm.'),
    'solo-el-area-de-la-base': P('Has dado el área de la base. Falta multiplicarla por la altura.', 'You gave the area of the base. You still need to multiply it by the height.'),
    'arista-por-tres': P('El volumen del cubo es arista · arista · arista (a³), no 3 · a.', 'The volume of a cube is edge · edge · edge (a³), not 3 · a.'),
    'sumar-las-medidas': P('Las medidas se multiplican, no se suman.', 'The measurements are multiplied, not added.'),
    'base-sin-mitad': P('El área de un triángulo (o de un hexágono: perímetro · apotema) se divide entre 2.', 'The area of a triangle (or of a hexagon: perimeter · apothem) is divided by 2.'),
    'radio-sin-cuadrar': P('El radio va al cuadrado: el área del círculo es π · r², no π · r.', 'The radius is squared: the area of the circle is π · r², not π · r.'),
    'diametro-como-radio': P('Te dan el diámetro: el radio es su mitad.', 'You are given the diameter: the radius is half of it.'),
    'tercio-de-mas-en-una-parte': P('Solo el cono o la pirámide llevan la tercera parte; las otras partes, su volumen entero.', 'Only the cone or the pyramid take one third; the other parts, their whole volume.'),
    'tercio-en-ninguna': P('El cono o la pirámide llevan la tercera parte: falta dividir entre 3 su volumen.', 'The cone or the pyramid take one third: you need to divide their volume by 3.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
