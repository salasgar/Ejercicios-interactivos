// Textos de «Caza el error» (estadística) de 2.º (ficha 74 del reparto P2E), siempre { es, en }. Los enunciados y las
// explicaciones son los de las prácticas de origen (`2e-frecuencias`, `2e-centralizacion`), sin el «escribe…».

import { enunciadoDe as enunciadoFR, explica as explicaFR, pistaDe as pistaFR } from '../2e-frecuencias/textos.js';
import { enunciadoDe as enunciadoCE, explica as explicaCE, pistaDe as pistaCE } from '../2e-centralizacion/textos.js';
import { nombreError, textoOpcion, originalDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const sinForma = html => html.replace(/<p class="forma-respuesta">[\s\S]*?<\/p>/, '');
const ELIGE = P('Una de las cuatro respuestas es correcta. ¿Cuál?', 'One of the four answers is correct. Which one?');
const eligeHtml = idioma => `<p class="forma-respuesta">${ELIGE[idioma]}</p>`;

export const enunciadoDe = {
  1: (it, idioma) => sinForma(enunciadoFR(1, originalDe(it), idioma)) + eligeHtml(idioma),
  2: (it, idioma) => sinForma(enunciadoFR(2, originalDe(it), idioma)) + eligeHtml(idioma),
  3: (it, idioma) => sinForma(enunciadoCE(1, originalDe(it), idioma)) + eligeHtml(idioma),
  4: (it, idioma) => sinForma(enunciadoCE(2, originalDe(it), idioma)) + eligeHtml(idioma),
};

export const explicaciones = {
  1: (it, textos) => explicaFR(it, textos),
  2: (it, textos) => explicaFR(it, textos),
  3: (it, textos) => explicaCE(it, textos),
  4: (it, textos) => explicaCE(it, textos),
};

export const pistaDe = error => pistaFR(error) ?? pistaCE(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Frecuencias', 'Frequencies'), detalle: P('Absoluta, relativa o porcentaje', 'Absolute, relative or percentage') },
    { nombre: P('Acumuladas', 'Cumulative'), detalle: P('«Menos de», «o menos» y «más de»', '“Less than”, “or less” and “more than”') },
    { nombre: P('La media', 'The mean'), detalle: P('Datos sueltos o una tabla', 'Loose data or a table') },
    { nombre: P('La mediana', 'The median'), detalle: P('Ordenar y tomar el dato central', 'Put in order and take the middle value') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>La <strong>frecuencia absoluta</strong> (f) es cuántas veces sale un dato; la <strong>relativa</strong> (h) es f : N, y el <strong>porcentaje</strong> es h · 100. Los fallos típicos son dar el valor del dato en vez de su frecuencia, confundir la relativa con el porcentaje o dividir al revés. Tres opciones son esos fallos.</p>
        ${ejemplo('El 2 sale 5 veces entre 20 datos', 'f = 5   h = 5 : 20 = 0,25   porcentaje = 25 %')}`,
      `<p>The <strong>absolute frequency</strong> (f) is how many times a value appears; the <strong>relative</strong> one (h) is f ÷ N, and the <strong>percentage</strong> is h · 100. Typical mistakes are giving the value instead of its frequency, mixing up the relative frequency and the percentage, or dividing the wrong way round. Three options are those mistakes.</p>
        ${ejemplo('The value 2 appears 5 times among 20 data', 'f = 5   h = 5 ÷ 20 = 0.25   percentage = 25%')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>frecuencia acumulada</strong> suma las frecuencias de los valores menores. «<strong>Menos de</strong> 3» no cuenta el 3; «<strong>3 o menos</strong>» sí lo cuenta; «<strong>más de</strong> 3» es el total menos los de «3 o menos». Tres opciones son fallos típicos.</p>
        ${ejemplo('f: 1 → 4, 2 → 6, 3 → 5, 4 → 5 (N = 20)', 'Menos de 3: 4 + 6 = 10')}`,
      `<p>The <strong>cumulative frequency</strong> adds up the frequencies of the smaller values. “<strong>Less than</strong> 3” does not count the 3; “<strong>3 or less</strong>” does; “<strong>more than</strong> 3” is the total minus those “3 or less”. Three options are typical mistakes.</p>
        ${ejemplo('f: 1 → 4, 2 → 6, 3 → 5, 4 → 5 (N = 20)', 'Less than 3: 4 + 6 = 10')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>La <strong>media</strong> es la suma de todos los datos dividida entre <strong>cuántos son</strong>. En una tabla, cada valor se multiplica por su frecuencia y se divide entre el total N. Los fallos típicos son dividir entre otro número, no dividir o usar las filas de la tabla. Tres opciones son esos fallos.</p>
        ${ejemplo('2, 4, 6, 8', '(2 + 4 + 6 + 8) : 4 = 5')}`,
      `<p>The <strong>mean</strong> is the sum of all the data divided by <strong>how many there are</strong>. In a table, each value is multiplied by its frequency and the result is divided by the total N. Typical mistakes are dividing by another number, not dividing, or using the rows of the table. Three options are those mistakes.</p>
        ${ejemplo('2, 4, 6, 8', '(2 + 4 + 6 + 8) ÷ 4 = 5')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>La <strong>mediana</strong> es el dato central <strong>una vez ordenados</strong>. Si hay un número par de datos, es la media de los dos centrales. Los fallos típicos son no ordenar, quedarse con uno solo de los dos centrales o dar la posición en vez del dato. Tres opciones son esos fallos.</p>
        ${ejemplo('7, 2, 9, 4, 5 → ordenados: 2, 4, 5, 7, 9', 'Mediana = 5')}`,
      `<p>The <strong>median</strong> is the middle value <strong>once the data are in order</strong>. If there is an even number of data, it is the mean of the two middle ones. Typical mistakes are not ordering, taking only one of the two middle values or giving the position instead of the value. Three options are those mistakes.</p>
        ${ejemplo('7, 2, 9, 4, 5 → in order: 2, 4, 5, 7, 9', 'Median = 5')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, textoOpcion };
