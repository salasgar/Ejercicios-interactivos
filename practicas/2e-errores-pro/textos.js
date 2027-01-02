// Textos de «Caza el error» (proporcionalidad y porcentajes) de 2.º (ficha 68 del reparto P2E), siempre { es, en }. Los enunciados
// y las explicaciones son los de las prácticas de origen (`2e-magnitudes`, `2e-proporcionalidad`, `2e-porcentajes`,
// `2e-variaciones`), con «¿Cuál es correcta?» en lugar del «escribe…». Coma decimal en español y punto en inglés.

import * as MA from '../2e-magnitudes/textos.js';
import * as PR from '../2e-proporcionalidad/textos.js';
import * as PC from '../2e-porcentajes/textos.js';
import * as VA from '../2e-variaciones/textos.js';
import { nombreError, originalDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const ELIGE = P('Una de las cuatro respuestas es correcta. ¿Cuál?', 'One of the four answers is correct. Which one?');
const eligeHtml = idioma => `<p class="forma-respuesta">${ELIGE[idioma]}</p>`;
const instruccion = t => `<p class="instruccion">${t}</p>`;
const PREG1 = P('Halla el término que falta.', 'Find the missing term.');

/** El enunciado de origen sin su «Escribe solo el número.». */
const sinEscribe = html => html.replace(/<p class="instruccion">[^<]*<\/p>\s*$/, '');

// Qué práctica de origen aporta cada (ejercicio, subtipo).
const ORIGEN = {
  1: { 1: { enun: MA.enunciado1, expl: MA.explica1, pista: MA.pistaDe, uni: () => '', con: (n, u, i) => String(n) } },
  2: {
    1: { enun: PR.enunciado1, expl: PR.explica1, pista: PR.pistaDe, uni: PR.unidadEj1, con: PR.conUnidad },
    2: { enun: PR.enunciado2, expl: PR.explica2, pista: PR.pistaDe, uni: PR.unidadEj2, con: PR.conUnidad },
  },
  3: {
    1: { enun: PC.enunciado3, expl: PC.explica3, pista: PC.pistaDe, uni: PC.unidadEj3, con: PC.conUnidad },
    2: { enun: VA.enunciado1, expl: VA.explica1, pista: VA.pistaDe, uni: VA.unidadEj1, con: VA.conUnidad },
  },
  4: {
    1: { enun: VA.enunciado2, expl: VA.explica2, pista: VA.pistaDe, uni: VA.unidadEj2, con: VA.conUnidad },
    2: { enun: VA.enunciado3, expl: VA.explica3, pista: VA.pistaDe, uni: VA.unidadEj3, con: VA.conUnidad },
  },
};
const origen = it => ORIGEN[it.ej][it.sub];

/** El texto de una opción: el valor con su unidad, en el idioma pedido. */
export function textoOpcion(it, o, idioma) {
  const O = origen(it);
  return O.con(PC.fmt(o.valor, idioma), O.uni(originalDe(it)), idioma);
}

export const enunciadoDe = {
  1: (it, idioma) => `${instruccion(PREG1[idioma])}${MA.enunciado1(originalDe(it), idioma)}${eligeHtml(idioma)}`,
  2: (it, idioma) => sinEscribe(origen(it).enun(originalDe(it), idioma)) + eligeHtml(idioma),
  3: (it, idioma) => sinEscribe(origen(it).enun(originalDe(it), idioma)) + eligeHtml(idioma),
  4: (it, idioma) => sinEscribe(origen(it).enun(originalDe(it), idioma)) + eligeHtml(idioma),
};

export const explicaciones = {
  1: (it, textos) => origen(it).expl(originalDe(it), textos),
  2: (it, textos) => origen(it).expl(originalDe(it), textos),
  3: (it, textos) => origen(it).expl(originalDe(it), textos),
  4: (it, textos) => origen(it).expl(originalDe(it), textos),
};

export const pistaDe = (it, error) => origen(it).pista(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Proporciones', 'Proportions'), detalle: P('El término que falta', 'The missing term') },
    { nombre: P('Regla de tres', 'Rule of three'), detalle: P('Proporcionalidad directa e inversa', 'Direct and inverse proportion') },
    { nombre: P('Porcentajes y variaciones', 'Percentages and changes'), detalle: P('El p % de una cantidad, aumentos y disminuciones', 'A percentage of an amount, increases and decreases') },
    { nombre: P('Variación porcentual', 'Percentage change'), detalle: P('La cantidad inicial o el porcentaje', 'The starting amount or the percentage') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En una <strong>proporción</strong> a/b = c/d, los productos cruzados son iguales: a · d = b · c. Para hallar el término que falta, se multiplica el producto que no lleva la x y se divide entre el término que la acompaña. Los fallos típicos son no dividir, cruzar mal o sumar en vez de multiplicar. Tres opciones son esos fallos.</p>
        ${ejemplo('2/3 = x/12', 'x = 2 · 12 : 3 = 8')}`,
      `<p>In a <strong>proportion</strong> a/b = c/d, the cross products are equal: a · d = b · c. To find the missing term, multiply the product without x and divide by the term next to x. Typical mistakes are not dividing, crossing the wrong terms or adding instead of multiplying. Three options are those mistakes.</p>
        ${ejemplo('2/3 = x/12', 'x = 2 · 12 ÷ 3 = 8')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En la <strong>regla de tres directa</strong>, más es más: x = b · c : a. En la <strong>inversa</strong>, más es menos: x = a · b : c. Los fallos típicos son usar la inversa en una directa (o al revés), sumar en vez de multiplicar o dividir al revés. Tres opciones son esos fallos.</p>
        ${ejemplo('4 kg cuestan 10 € → 6 kg cuestan x', 'x = 10 · 6 : 4 = 15 €')}`,
      `<p>In the <strong>direct rule of three</strong>, more is more: x = b · c ÷ a. In the <strong>inverse</strong> one, more is less: x = a · b ÷ c. Typical mistakes are using the inverse in a direct problem (or the other way round), adding instead of multiplying, or dividing the wrong way. Three options are those mistakes.</p>
        ${ejemplo('4 kg cost €10 → 6 kg cost x', 'x = 10 · 6 ÷ 4 = €15')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>El <strong>p %</strong> de una cantidad es la cantidad · p : 100. Un <strong>aumento</strong> del p % se multiplica por 1 + p/100; una <strong>disminución</strong>, por 1 − p/100. Los fallos típicos son no dividir entre 100, correr la coma o sumar en vez de restar. Tres opciones son esos fallos.</p>
        ${ejemplo('El 20 % de 150', '150 · 20 : 100 = 30')}`,
      `<p>The <strong>p %</strong> of an amount is the amount · p ÷ 100. An <strong>increase</strong> of p % is multiplied by 1 + p/100; a <strong>decrease</strong>, by 1 − p/100. Typical mistakes are not dividing by 100, moving the decimal point or adding instead of subtracting. Three options are those mistakes.</p>
        ${ejemplo('20% of 150', '150 · 20 ÷ 100 = 30')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para hallar la <strong>cantidad inicial</strong> se divide la final entre el índice de variación (1 + p/100 o 1 − p/100); no se resta el porcentaje a la final. Para hallar el <strong>porcentaje</strong> se compara la variación con la cantidad inicial. Tres opciones son fallos típicos.</p>
        ${ejemplo('Tras subir un 20 %, cuesta 60 €', 'Inicial = 60 : 1,2 = 50 €')}`,
      `<p>To find the <strong>starting amount</strong> you divide the final one by the multiplier (1 + p/100 or 1 − p/100); you do not take the percentage off the final amount. To find the <strong>percentage</strong> you compare the change with the starting amount. Three options are typical mistakes.</p>
        ${ejemplo('After a 20% rise, it costs €60', 'Starting = 60 ÷ 1.2 = €50')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null, it = null) {
  const p = error && it ? pistaDe(it, error) : null;
  const pista = p ? `<p>${tt(p)}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError };
