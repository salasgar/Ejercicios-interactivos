// Textos de «Áreas de cuerpos» de 2.º (ficha 43 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as C from '../_comun/cuerpos.js';
import { ERRORES_USADOS, nombreError, solucion, solucionTexto, cuerpoDe, rotulosDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const tsol = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const CUERPO = {
  cubo: P('un cubo', 'a cube'), ortoedro: P('un ortoedro', 'a cuboid'), cilindro: P('un cilindro', 'a cylinder'),
  cono: P('un cono', 'a cone'), esfera: P('una esfera', 'a sphere'),
};
const LADOS_N = { 3: P('triangular', 'triangular'), 4: P('cuadrangular', 'square'), 6: P('hexagonal', 'hexagonal') };
function nombreCuerpo(spec, idioma) {
  if (spec.tipo === 'prisma') return idioma === 'en' ? `a ${LADOS_N[spec.n].en} prism` : `un prisma ${LADOS_N[spec.n].es}`;
  if (spec.tipo === 'piramide') return idioma === 'en' ? 'a square pyramid' : 'una pirámide cuadrangular';
  return CUERPO[spec.tipo][idioma];
}
const AREA = {
  lateral: P('el área lateral', 'the lateral area'), total: P('el área total', 'the total area'),
};
const AREA_ESFERA = P('el área', 'the area');

// --- Figuras ------------------------------------------------------------------------------------

export function figura(it, idioma = 'es') {
  return C.perspectiva(cuerpoDe(it.spec), { idioma, rotulos: rotulosDe(it) });
}
export const figuraHtml = (it, idioma) => `<div class="figura-cuerpo">${figura(it, idioma).svg}</div>`;

// --- Enunciados -----------------------------------------------------------------------------------

const que = (it, idioma) => (it.spec.tipo === 'esfera' ? AREA_ESFERA[idioma] : AREA[it.pedido][idioma]);
const conPi = it => ['cilindro', 'cono', 'esfera'].includes(it.spec.tipo);
const enunciadoBase = (it, idioma, extra = '') => pregunta(idioma === 'en'
  ? `Calculate ${que(it, idioma)} of ${nombreCuerpo(it.spec, idioma)}. All the measurements are in cm.${conPi(it) ? ' Use π ≈ 3.14.' : ''}${extra}`
  : `Calcula ${que(it, idioma)} de ${nombreCuerpo(it.spec, idioma)}. Todas las medidas están en cm.${conPi(it) ? ' Usa π ≈ 3,14.' : ''}${extra}`);
export const enunciado1 = (it, idioma) => enunciadoBase(it, idioma);
export const enunciado2 = (it, idioma) => enunciadoBase(it, idioma, it.dato === 'diametro'
  ? (idioma === 'en' ? ' Careful with what the figure shows.' : ' Mira bien qué dato da la figura.') : '');
export const enunciado3 = (it, idioma) => enunciadoBase(it, idioma, idioma === 'en'
  ? ` The figure gives the ${it.dato === 'apotema' ? 'slant height (apothem)' : 'height'}.` : ` La figura da ${it.dato === 'apotema' ? 'la apotema' : 'la altura'}.`);
export const enunciado4 = enunciado2;
export const enunciado5 = (it, idioma) => {
  const en = idioma === 'en';
  const que5 = { ortoedro: P('la diagonal D del ortoedro (de una esquina a la opuesta, por dentro)', 'the diagonal D of the cuboid (from one corner to the opposite one, through the inside)'),
    piramide: P('la altura h de la pirámide', 'the height h of the pyramid'), cono: P('la altura h del cono', 'the height h of the cone') }[it.familia][idioma];
  return problema(en ? `Calculate ${que5}. All the measurements are in cm.` : `Calcula ${que5}. Todas las medidas están en cm.`);
};

// --- Explicaciones ------------------------------------------------------------------------------

/** Lo que hay que hallar antes con los datos de la figura: el radio si da el diámetro, la apotema si da la altura. */
function pasosPrevios(it, idioma) {
  const s = it.spec, en = idioma === 'en', cm = x => C.medidaATexto(C.medida(x, 'cm'), idioma);
  if (it.dato === 'diametro') return [en ? `The diameter is ${cm(2 * s.radio)}, so the radius is half of it: ${cm(s.radio)}.` : `El diámetro es ${cm(2 * s.radio)}, así que el radio es la mitad: ${cm(s.radio)}.`];
  if (it.ej === 3 && it.dato === 'altura') {
    const p = C.pitagorasEspacio({ tipo: 'apotema-piramide', lado: s.lado, altura: s.altura, unidad: 'cm' });
    // La pieza llama g a la apotema; en la pirámide es a, como en la introducción (a² = h² + (l/2)²).
    return [en ? 'First the slant height a, with Pythagoras: a² = h² + (l/2)².' : 'Primero la apotema a, con Pitágoras: a² = h² + (l/2)².', ...p.pasos.map(x => x[idioma].replace(/\bg\b/g, 'a'))];
  }
  return [];
}

/** Ej. 1 (2E-CUE-08, «a partir de su desarrollo»): el desarrollo del prisma, con el lado y la altura. */
const desarrolloHtml = (it, idioma) => (it.ej === 1
  ? `<div class="figura-cuerpo">${C.desarrollo(C.desarrolloDe(cuerpoDe(it.spec)), { idioma, rotulos: { lado: true, altura: true, largo: true } }).svg}</div>` : '');

export function explica(it, { tt, idioma }) {
  const r = solucion(it);
  return `${desarrolloHtml(it, idioma)}${lista([...pasosPrevios(it, idioma), ...r.pasos.map(p => p[idioma])])}${tsol(tt, r.texto(idioma))}`;
}
export const explica1 = explica, explica2 = explica, explica3 = explica, explica4 = explica, explica5 = explica;

// --- Textos fijos ----------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Prisma recto', 'Right prism'), detalle: P('Área lateral y total', 'Lateral and total area') },
    { nombre: P('Cilindro', 'Cylinder'), detalle: P('Con el radio o con el diámetro', 'With the radius or the diameter') },
    { nombre: P('Pirámide', 'Pyramid'), detalle: P('Con la apotema o con la altura', 'With the slant height or the height') },
    { nombre: P('Cono y esfera', 'Cone and sphere'), detalle: P('Con π', 'Using π') },
    { nombre: P('Pitágoras en el espacio', 'Pythagoras in 3D'), detalle: P('Diagonal o altura que falta', 'The missing diagonal or height') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número, con su unidad si quieres (por ejemplo 125,6 cm²).', 'Type a number, with its unit if you like (for example 125.6 cm²).'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>área lateral</strong> de un prisma recto es la de sus caras laterales: <strong>perímetro de la base · altura</strong>. El <strong>área total</strong> suma además las dos bases: <strong>A<sub>total</sub> = A<sub>lateral</sub> + 2 · A<sub>base</sub></strong>. El área se mide en cm² (unidades cuadradas).</p>
        ${ejemplo('Cubo de arista 3 cm', 'Cada cara: 3 · 3 = 9 cm²; son 6 caras', '54 cm²')}`,
      `<p>The <strong>lateral area</strong> of a right prism is the area of its lateral faces: <strong>perimeter of the base · height</strong>. The <strong>total area</strong> also adds the two bases: <strong>A<sub>total</sub> = A<sub>lateral</sub> + 2 · A<sub>base</sub></strong>. Area is measured in cm² (square units).</p>
        ${ejemplo('Cube with edge 3 cm', 'Each face: 3 · 3 = 9 cm²; there are 6 faces', '54 cm²')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un cilindro desarrollado es un rectángulo (su cara lateral) y dos círculos. <strong>A<sub>lateral</sub> = 2 · π · r · h</strong> y <strong>A<sub>total</sub> = 2 · π · r · h + 2 · π · r²</strong>. Si te dan el diámetro, el radio es su mitad.</p>
        ${ejemplo('Cilindro con r = 2 cm y h = 5 cm (π ≈ 3,14)', 'A lateral = 2 · 3,14 · 2 · 5 = 62,8', '62,8 cm²')}`,
      `<p>An unrolled cylinder is a rectangle (its lateral face) and two circles. <strong>A<sub>lateral</sub> = 2 · π · r · h</strong> and <strong>A<sub>total</sub> = 2 · π · r · h + 2 · π · r²</strong>. If you are given the diameter, the radius is half of it.</p>
        ${ejemplo('Cylinder with r = 2 cm and h = 5 cm (π ≈ 3.14)', 'Lateral area = 2 · 3.14 · 2 · 5 = 62.8', '62.8 cm²')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una pirámide cuadrangular tiene cuatro triángulos laterales, cada uno de base el lado l y de altura la <strong>apotema</strong> a: <strong>A<sub>lateral</sub> = 4 · l · a / 2</strong>; <strong>A<sub>total</sub> = A<sub>lateral</sub> + l²</strong>. Si te dan la <strong>altura</strong> h, la apotema sale con Pitágoras: <strong>a² = h² + (l/2)²</strong>.</p>
        ${ejemplo('Pirámide con l = 6 cm y a = 5 cm', 'A lateral = 4 · 6 · 5 / 2 = 60', '60 cm²')}`,
      `<p>A square pyramid has four lateral triangles, each with base l (the side) and height the <strong>slant height</strong> a: <strong>A<sub>lateral</sub> = 4 · l · a / 2</strong>; <strong>A<sub>total</sub> = A<sub>lateral</sub> + l²</strong>. If you are given the <strong>height</strong> h, the slant height comes from Pythagoras: <strong>a² = h² + (l/2)²</strong>.</p>
        ${ejemplo('Pyramid with l = 6 cm and a = 5 cm', 'Lateral area = 4 · 6 · 5 / 2 = 60', '60 cm²')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Cono: <strong>A<sub>lateral</sub> = π · r · g</strong> (g es la generatriz, el lado inclinado) y <strong>A<sub>total</sub> = π · r · g + π · r²</strong>. Esfera: <strong>A = 4 · π · r²</strong>. Con π ≈ 3,14.</p>
        ${ejemplo('Esfera de r = 1 cm', '4 · 3,14 · 1² = 12,56', '12,56 cm²')}`,
      `<p>Cone: <strong>A<sub>lateral</sub> = π · r · g</strong> (g is the slant height, the sloping side) and <strong>A<sub>total</sub> = π · r · g + π · r²</strong>. Sphere: <strong>A = 4 · π · r²</strong>. With π ≈ 3.14.</p>
        ${ejemplo('Sphere with r = 1 cm', '4 · 3.14 · 1² = 12.56', '12.56 cm²')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Pitágoras sirve también en el espacio. <strong>Diagonal de un ortoedro:</strong> primero la diagonal de la base, d² = largo² + ancho²; después D² = d² + alto². <strong>Altura de una pirámide:</strong> h² = apotema² − (lado / 2)². <strong>Altura de un cono:</strong> h² = g² − r². Al final hay que hacer la raíz.</p>
        ${ejemplo('Ortoedro 3 × 4 × 12', 'd² = 9 + 16 = 25; D² = 25 + 144 = 169; D = √169', '13 cm')}`,
      `<p>Pythagoras also works in space. <strong>Diagonal of a cuboid:</strong> first the diagonal of the base, d² = length² + width²; then D² = d² + height². <strong>Height of a pyramid:</strong> h² = slant height² − (side / 2)². <strong>Height of a cone:</strong> h² = g² − r². At the end you have to take the square root.</p>
        ${ejemplo('Cuboid 3 × 4 × 12', 'd² = 9 + 16 = 25; D² = 25 + 144 = 169; D = √169', '13 cm')}`,
    ),
  },
  pista: {
    'lateral-por-total': P('Has calculado el área lateral, y se pedía la total: faltan las bases.', 'You calculated the lateral area, but the total was asked for: the bases are missing.'),
    'total-por-lateral': P('Has calculado el área total, y se pedía solo la lateral: sobran las bases.', 'You calculated the total area, but only the lateral was asked for: the bases are extra.'),
    'una-base': P('Hay que sumar las dos bases, no una sola.', 'You have to add both bases, not just one.'),
    'perimetro-por-area-base': P('Has mezclado el perímetro con el área de la base: la base es un círculo de área π · r².', 'You mixed up the perimeter and the area of the base: the base is a circle of area π · r².'),
    'altura-por-apotema': P('La altura no es la apotema: la apotema se calcula con Pitágoras, a² = h² + (l/2)².', 'The height is not the slant height: the slant height comes from Pythagoras, a² = h² + (l/2)².'),
    'altura-por-generatriz': P('La altura no es la generatriz: en la fórmula va la generatriz, el lado inclinado.', 'The height is not the slant height: the formula uses g, the sloping side.'),
    'esfera-sin-cuatro': P('El área de la esfera es 4 · π · r²: te ha faltado el 4.', 'The area of a sphere is 4 · π · r²: you left out the 4.'),
    'diametro-como-radio': P('El dato de la figura es el diámetro: el radio es su mitad.', 'The figure shows the diameter: the radius is half of it.'),
    'mitad-del-radio': P('Has usado la mitad del radio: comprueba qué medida te dan.', 'You used half of the radius: check which measure you are given.'),
    'quedarse-en-d': P('d² es solo la diagonal de la base: falta sumar el cuadrado de la altura.', 'd² is only the diagonal of the base: the square of the height is missing.'),
    'sin-raiz': P('Te has dejado sin hacer la raíz cuadrada del final.', 'You forgot the final square root.'),
    'sumar-en-vez-de-restar': P('Aquí el lado inclinado es el mayor: se resta, h² = g² − r² (o a² − (l/2)²).', 'Here the sloping side is the longest: you subtract, h² = g² − r² (or a² − (l/2)²).'),
    'lado-en-vez-de-mitad': P('En la pirámide se usa la mitad del lado, no el lado entero.', 'In the pyramid you use half of the side, not the whole side.'),
    'sumar-las-medidas': P('La diagonal no es la suma de las medidas: se usa Pitágoras con los cuadrados.', 'The diagonal is not the sum of the measures: use Pythagoras with the squares.'),
    'unidad-cubica-en-area': P('Un área se mide en cm² (unidades cuadradas), no en cm³.', 'An area is measured in cm² (square units), not cm³.'),
    'unidad-lineal': P('Un área se mide en cm² (unidades cuadradas), no en cm.', 'An area is measured in cm² (square units), not cm.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { solucionTexto };
