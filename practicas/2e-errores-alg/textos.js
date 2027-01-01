// Textos de «Caza el error» (Álgebra y ecuaciones) de 2.º (ficha 69 del reparto P2E), siempre { es, en }. Las explicaciones
// y las pistas son las de las prácticas de origen (`2e-identidades-notables`, `2e-ecuaciones`, `2e-segundo-grado`);
// los enunciados, los de origen sin el «escribe…». Producto con «·».

import { binomio } from '../2e-identidades-notables/logica.js';
import { explica1 as explicaIN, pistaDe as pistaIN } from '../2e-identidades-notables/textos.js';
import { ecuacionDe as ecuacionEC } from '../2e-ecuaciones/logica.js';
import { explica as explicaEC, pistaDe as pistaEC } from '../2e-ecuaciones/textos.js';
import { ecuacionDe as ecuacionSG } from '../2e-segundo-grado/logica.js';
import { explica4 as explicaSG, pistaDe as pistaSG } from '../2e-segundo-grado/textos.js';
import { nombreError, textoOpcion, originalDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const ELIGE = P('Una de las cuatro respuestas es correcta. ¿Cuál?', 'One of the four answers is correct. Which one?');
const eligeHtml = idioma => `<p class="forma-respuesta">${ELIGE[idioma]}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const ecuacion = (q, idioma) => `<p class="ecuacion">${q.aHtml(idioma)}</p>`;

export const enunciadoDe = {
  1: (it, idioma) => {
    const e = cuenta(`(${binomio(it.u, it.v)})²`);
    return problema(P(`Desarrolla ${e}.`, `Expand ${e}.`)[idioma]) + eligeHtml(idioma);
  },
  2: (it, idioma) => problema(P('Resuelve la ecuación.', 'Solve the equation.')[idioma]) + ecuacion(ecuacionEC(it), idioma) + eligeHtml(idioma),
  3: (it, idioma) => problema(P('Resuelve la ecuación.', 'Solve the equation.')[idioma]) + ecuacion(ecuacionEC(it), idioma) + eligeHtml(idioma),
  4: (it, idioma) => problema(P('Resuelve la ecuación con la fórmula.', 'Solve the equation using the formula.')[idioma]) + ecuacion(ecuacionSG(it), idioma) + eligeHtml(idioma),
};

export const explicaciones = {
  1: (it, textos) => explicaIN(originalDe(it), textos),
  2: (it, textos) => explicaEC(originalDe(it), textos),
  3: (it, textos) => explicaEC(originalDe(it), textos),
  4: (it, textos) => explicaSG(originalDe(it), textos),
};

export const pistaDe = error => pistaIN(error) ?? pistaEC(error) ?? pistaSG(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Cuadrado de una suma o diferencia', 'Square of a sum or a difference'), detalle: P('El doble producto y los signos', 'The middle term and the signs') },
    { nombre: P('Ecuaciones con paréntesis', 'Equations with brackets'), detalle: P('Quitar paréntesis y despejar', 'Remove the brackets and solve') },
    { nombre: P('Ecuaciones con denominadores', 'Equations with fractions'), detalle: P('Quitar denominadores y despejar', 'Clear the fractions and solve') },
    { nombre: P('Segundo grado con la fórmula', 'Quadratics with the formula'), detalle: P('−b, 2a y el discriminante', '−b, 2a and the discriminant') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>cuadrado de una suma</strong> no es la suma de los cuadrados: falta el <strong>doble producto</strong>, y su signo es el del binomio. Los fallos típicos son quitarlo, olvidar el 2, ponerle el signo contrario o no elevar al cuadrado el número que acompaña a la letra. Tres opciones son esos fallos.</p>
        ${ejemplo('(x + 3)² = x² + 2 · x · 3 + 3²', '(x − 3)² = x² − 6x + 9')}`,
      `<p>The <strong>square of a sum</strong> is not the sum of the squares: the <strong>middle term</strong> is missing, and its sign is the sign in the binomial. Typical mistakes are leaving it out, forgetting the 2, using the wrong sign, or not squaring the number in front of the letter. Three options are those mistakes.</p>
        ${ejemplo('(x + 3)² = x² + 2 · x · 3 + 3²', '(x − 3)² = x² − 6x + 9')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Con <strong>paréntesis</strong>, el número de fuera multiplica a <strong>todos</strong> los términos de dentro, y un menos delante cambia todos los signos. Al pasar un término al otro lado del igual, cambia de signo; y el número que acompaña a la x se pasa <strong>dividiendo</strong>. Tres opciones son fallos típicos.</p>
        ${ejemplo('2(x + 3) = 14', '2x + 6 = 14 → 2x = 8', 'x = 4')}`,
      `<p>With <strong>brackets</strong>, the number outside multiplies <strong>every</strong> term inside, and a minus in front changes every sign. A term that crosses the equals sign changes sign; and the number in front of x moves across by <strong>dividing</strong>. Three options are typical mistakes.</p>
        ${ejemplo('2(x + 3) = 14', '2x + 6 = 14 → 2x = 8', 'x = 4')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Con <strong>denominadores</strong>, se multiplican los dos miembros por el <strong>m.c.m.</strong>, y <strong>todos</strong> los términos se multiplican: también los que no tienen denominador y el numerador entero de cada fracción. Tres opciones son fallos típicos.</p>
        ${ejemplo('(x + 1)/2 + 3 = x/3', 'm.c.m.(2, 3) = 6:   3(x + 1) + 18 = 2x', 'x = −21')}`,
      `<p>With <strong>fractions</strong>, multiply both sides by the <strong>LCM</strong>, and multiply <strong>every</strong> term: also the ones with no denominator and the whole numerator of each fraction. Three options are typical mistakes.</p>
        ${ejemplo('(x + 1)/2 + 3 = x/3', 'LCM(2, 3) = 6:   3(x + 1) + 18 = 2x', 'x = −21')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>La <strong>fórmula</strong> es <strong>x = (−b ± √(b² − 4ac)) / 2a</strong>. Cuidado con el signo de −b, con que el denominador es <strong>2a</strong> (no a ni 2) y con que el discriminante lleva un menos. Tres opciones son esos fallos.</p>
        ${ejemplo('x² − 5x + 6 = 0 → a = 1, b = −5, c = 6', 'x = (5 ± √(25 − 24)) / 2', 'x = 3 y x = 2')}`,
      `<p>The <strong>formula</strong> is <strong>x = (−b ± √(b² − 4ac)) / 2a</strong>. Watch the sign of −b, the fact that the denominator is <strong>2a</strong> (not a or 2), and the minus sign in the discriminant. Three options are those mistakes.</p>
        ${ejemplo('x² − 5x + 6 = 0 → a = 1, b = −5, c = 6', 'x = (5 ± √(25 − 24)) / 2', 'x = 3 and x = 2')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, textoOpcion };
