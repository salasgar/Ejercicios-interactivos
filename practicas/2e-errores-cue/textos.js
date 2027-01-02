// Textos de «Caza el error» (cuerpos geométricos) de 2.º (ficha 73 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su
// solución. Las figuras, los enunciados y las explicaciones vienen de las prácticas de contenido, sin tocarlas.

import { figura as figuraAreas, enunciadoDe as enunciadoAreas, explica as explicaAreas, pistaDe as pistaAreas } from '../2e-areas-cuerpos/textos.js';
import { figura as figuraVol, enunciadoDe as enunciadoVol, explica as explicaVol, pistaDe as pistaVol } from '../2e-volumenes/textos.js';
import { enunciado1 as enunciadoCap, explica as explicaCap, pistaDe as pistaCap } from '../2e-capacidad/textos.js';
import { nombreError, textoOpcion as textoOpcionDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

// --- Figuras (los alt de las prácticas de contenido no dicen la respuesta) ------------------------------------------

/** La figura del ítem ({ svg, alt, … }) o null si el ejercicio no lleva. */
export function figuraDe(ej, it, idioma = 'es') {
  if (ej === 1) return figuraAreas(it, idioma);
  if (ej === 2 || ej === 3) return figuraVol(it, idioma);
  return null;
}
export const figuraHtml = (ej, it, idioma = 'es') => {
  const f = figuraDe(ej, it, idioma);
  return f ? `<div class="figura-cuerpo">${f.svg}</div>` : '';
};

// --- Enunciados ---------------------------------------------------------------------------------------------------------

export const enunciadoDe = {
  1: (it, idioma) => enunciadoAreas(it.ej, it, idioma),
  2: (it, idioma) => enunciadoVol(it.ej, it, idioma),
  3: (it, idioma) => enunciadoVol(it.ej, it, idioma),
  4: (it, idioma) => enunciadoCap(it, idioma),
};

export const textoOpcion = { 1: textoOpcionDe, 2: textoOpcionDe, 3: textoOpcionDe, 4: textoOpcionDe };

// --- Explicaciones ---------------------------------------------------------------------------------------------------------

export const explicaciones = {
  1: (it, t) => explicaAreas(it, t),
  2: (it, t) => explicaVol(it, t),
  3: (it, t) => explicaVol(it, t),
  4: (it, t) => explicaCap(it, t),
};

// --- Pistas y feedback -------------------------------------------------------------------------------------------------------

const PISTAS_PROPIAS = {
  'cero-de-mas': P('Te ha sobrado un cero: tu resultado es 10 veces mayor que el bueno. Cuenta bien: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.', 'You have one zero too many: your answer is 10 times bigger than the right one. Count carefully: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.'),
  'cero-de-menos': P('Te ha faltado un cero: tu resultado es 10 veces menor que el bueno. Cuenta bien: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.', 'You are missing a zero: your answer is 10 times smaller than the right one. Count carefully: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.'),
  'dos-ceros-de-mas': P('Te han sobrado dos ceros: tu resultado es 100 veces mayor que el bueno. Cuenta bien: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.', 'You have two zeros too many: your answer is 100 times bigger than the right one. Count carefully: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.'),
};
const BUSCADORES = { 1: pistaAreas, 2: pistaVol, 3: pistaVol, 4: pistaCap };
/** La pista del error en ese ejercicio (los ids que coinciden entre prácticas tienen pistas distintas). */
export const pistaDe = (ej, error) => PISTAS_PROPIAS[error] ?? BUSCADORES[ej](error);

export const TX = {
  ejercicios: [
    { nombre: P('Áreas', 'Areas'), detalle: P('El área lateral o total de un cuerpo', 'The lateral or total area of a solid') },
    { nombre: P('Volúmenes', 'Volumes'), detalle: P('El volumen de un cuerpo', 'The volume of a solid') },
    { nombre: P('Compuesto o hueco', 'Compound or hollow'), detalle: P('El volumen de un cuerpo compuesto o con un hueco', 'The volume of a compound solid or one with a hole') },
    { nombre: P('Litros y cm³', 'Litres and cm³'), detalle: P('Cambiar de unidad un volumen o una capacidad', 'Changing the unit of a volume or a capacity') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>área</strong> de un cuerpo se mide en <strong>cm²</strong>. El <strong>área lateral</strong> son las caras de los lados y el <strong>área total</strong> suma también las bases. Errores típicos: dar la lateral cuando piden la total (o al revés), contar una sola base, usar el diámetro como si fuera el radio, usar la altura en vez de la apotema o poner cm³ a un área. Tres opciones son esos errores.</p>
        ${ejemplo('Cubo de arista 3 cm, área total', '6 · 3² = 6 · 9 = 54', '54 cm²')}`,
      `<p>The <strong>area</strong> of a solid is measured in <strong>cm²</strong>. The <strong>lateral area</strong> is the side faces and the <strong>total area</strong> also adds the bases. Typical mistakes: giving the lateral area when the total is asked (or the other way round), counting only one base, using the diameter as the radius, using the height instead of the slant height or giving an area in cm³. Three options are those mistakes.</p>
        ${ejemplo('Cube with edge 3 cm, total area', '6 · 3² = 6 · 9 = 54', '54 cm²')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>El <strong>volumen</strong> de un cuerpo se mide en <strong>cm³</strong>: área de la base por la altura (y, en pirámides y conos, <strong>dividido entre 3</strong>). Errores típicos: olvidar el tercio o ponerlo de más, usar la apotema en vez de la altura, multiplicar por 2 en vez de elevar al cuadrado o poner cm² a un volumen. Tres opciones son esos errores.</p>
        ${ejemplo('Pirámide de base cuadrada de lado 6 cm y altura 4 cm', '6² · 4 : 3 = 36 · 4 : 3 = 48', '48 cm³')}`,
      `<p>The <strong>volume</strong> of a solid is measured in <strong>cm³</strong>: area of the base times the height (and, for pyramids and cones, <strong>divided by 3</strong>). Typical mistakes: forgetting the third or adding it by mistake, using the slant height instead of the height, multiplying by 2 instead of squaring or giving a volume in cm². Three options are those mistakes.</p>
        ${ejemplo('Square-based pyramid with side 6 cm and height 4 cm', '6² · 4 ÷ 3 = 36 · 4 ÷ 3 = 48', '48 cm³')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Un cuerpo <strong>compuesto</strong> se parte en cuerpos conocidos y se <strong>suman</strong> sus volúmenes; uno <strong>con un hueco</strong> es el cuerpo entero <strong>menos</strong> el hueco. Errores típicos: olvidar una parte, sumar el hueco en vez de restarlo o dividir entre 3 una parte que no es un cono ni una pirámide. Tres opciones son esos errores.</p>
        ${ejemplo('Un cubo de 4 cm de arista con un hueco de 10 cm³', '4³ − 10 = 64 − 10 = 54', '54 cm³')}`,
      `<p>A <strong>compound</strong> solid is split into known solids and their volumes are <strong>added</strong>; one <strong>with a hole</strong> is the whole solid <strong>minus</strong> the hole. Typical mistakes: forgetting a part, adding the hole instead of subtracting it or dividing by 3 a part that is not a cone or a pyramid. Three options are those mistakes.</p>
        ${ejemplo('A cube with edge 4 cm and a 10 cm³ hole', '4³ − 10 = 64 − 10 = 54', '54 cm³')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para cambiar de unidad: <strong>1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³</strong>; <strong>1 dm³ = 1 L</strong>; <strong>1 cm³ = 1 mL</strong>; 1 L = 1000 mL. Errores típicos: saltar de 10 en 10 (como en las longitudes), multiplicar en vez de dividir o creer que el litro es un cm³ o un m³. Tres opciones son esos errores.</p>
        ${ejemplo('2,5 L en cm³', '2,5 L = 2,5 dm³ = 2,5 · 1000 cm³', '2500 cm³')}`,
      `<p>To change the unit: <strong>1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³</strong>; <strong>1 dm³ = 1 L</strong>; <strong>1 cm³ = 1 mL</strong>; 1 L = 1000 mL. Typical mistakes: jumping by 10s (as with lengths), multiplying instead of dividing or thinking a litre is a cm³ or a m³. Three options are those mistakes.</p>
        ${ejemplo('2.5 L in cm³', '2.5 L = 2.5 dm³ = 2.5 · 1000 cm³', '2500 cm³')}`,
    ),
  },
};

export function feedback(ej, suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(ej, error) ? `<p>${tt(pistaDe(ej, error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError };
