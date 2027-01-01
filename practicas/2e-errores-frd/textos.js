// Textos de «Caza el error» (fracciones y decimales) de 2.º (ficha 67 del reparto P2E), siempre { es, en }. Los enunciados y las
// explicaciones son los de las prácticas de origen (`2e-fracciones-signo`, `2e-decimales`, `2e-aproximacion`,
// `2e-decimales-periodicos`), sin el «escribe…». Producto con «·», coma decimal en español y punto en inglés.

import { expresion1 as exprSuma, expresion2 as exprProd, explica1 as explicaFR1, explica2 as explicaFR2 } from '../2e-fracciones-signo/textos.js';
import { expresion1 as exprDiv, explica1 as explicaDE, pistaDe as pistaDE } from '../2e-decimales/textos.js';
import { enunciado1 as enunciadoAP, explica1 as explicaAP } from '../2e-aproximacion/textos.js';
import { periodico, explica3 as explicaPE } from '../2e-decimales-periodicos/textos.js';
import { nombreError, textoOpcion, originalDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const ELIGE = P('Una de las cuatro respuestas es correcta. ¿Cuál?', 'One of the four answers is correct. Which one?');
const eligeHtml = idioma => `<p class="forma-respuesta">${ELIGE[idioma]}</p>`;
const instruccion = t => `<p class="instruccion">${t}</p>`;

const PREG1 = P('Calcula. El resultado es una fracción irreducible.', 'Work it out. The result is a fraction in its simplest form.');
const PREG2 = P('Calcula la división.', 'Work out the division.');
const PREG4 = P('Escribe como fracción irreducible:', 'Write as a fraction in its simplest form:');

const aria = (d, idioma) => periodico(d, idioma).replace(/<[^>]+>/g, m => (m.startsWith('</') ? ')' : '('));

export const enunciadoDe = {
  1: (it, idioma) => {
    const o = originalDe(it);
    return `${instruccion(PREG1[idioma])}<div class="operacion">${it.sub === 1 ? exprSuma(o) : exprProd(o)}</div>${eligeHtml(idioma)}`;
  },
  2: (it, idioma) => `${instruccion(PREG2[idioma])}<div class="operacion">${exprDiv(originalDe(it), idioma)}</div>${eligeHtml(idioma)}`,
  3: (it, idioma) => enunciadoAP(originalDe(it), { tt: o => o[idioma], idioma }) + eligeHtml(idioma),
  4: (it, idioma) => {
    const o = originalDe(it);
    return `${instruccion(PREG4[idioma])}<div class="operacion" role="text" aria-label="${aria(o, idioma)}">${periodico(o, idioma)}</div>${eligeHtml(idioma)}`;
  },
};

export const explicaciones = {
  1: (it, textos) => (it.sub === 1 ? explicaFR1 : explicaFR2)(originalDe(it), textos),
  2: (it, textos) => explicaDE(originalDe(it), textos),
  3: (it, textos) => explicaAP(originalDe(it), textos),
  4: (it, textos) => explicaPE(originalDe(it), textos),
};

const PISTAS = {
  'suma-arriba-y-abajo': P('Para sumar fracciones, primero el mismo denominador: no se suman los denominadores.', 'To add fractions, first get the same denominator: the denominators are not added.'),
  'resta-arriba-y-abajo': P('Para restar fracciones, primero el mismo denominador: no se restan los denominadores.', 'To subtract fractions, first get the same denominator: the denominators are not subtracted.'),
  'signo-perdido': P('Mira el signo del resultado: no puede ser otro.', 'Check the sign of the result: it cannot be the other one.'),
  'signo-del-primero': P('El signo del resultado no es el del primer número: depende de cuál pesa más.', 'The sign of the result is not the sign of the first number: it depends on which one is bigger.'),
  'suma-solo-cambia-denominador': P('Al poner el mismo denominador, el numerador también se multiplica por lo mismo.', 'When you get the same denominator, the numerator is multiplied by the same number too.'),
  'natural-al-numerador': P('Un número entero es una fracción con denominador 1: hay que ponerlo con el mismo denominador.', 'A whole number is a fraction with denominator 1: write it with the same denominator.'),
  'multiplica-en-cruz': P('Multiplicar en cruz es para dividir de otra forma; al multiplicar, arriba con arriba y abajo con abajo.', 'Cross-multiplying is another way to divide; when multiplying, top by top and bottom by bottom.'),
  'multiplica-sumando-denominadores': P('Al multiplicar, los denominadores se multiplican, no se suman.', 'When multiplying, the denominators are multiplied, not added.'),
  'no-invierte': P('Dividir es multiplicar por la inversa de la segunda fracción.', 'Dividing is multiplying by the inverse of the second fraction.'),
  'invierte-la-primera': P('Se da la vuelta a la segunda fracción, no a la primera.', 'You flip the second fraction, not the first one.'),
  'invierte-las-dos': P('Solo se da la vuelta a la segunda fracción.', 'Only the second fraction is flipped.'),
  'trunca-en-vez-de-redondear': P('Redondear es mirar la primera cifra que se quita: si es 5 o más, la última sube.', 'To round, look at the first digit you remove: if it is 5 or more, the last digit goes up.'),
  'redondea-en-vez-de-truncar': P('Truncar es cortar las cifras sin más: nada sube.', 'To truncate is just to cut the digits off: nothing goes up.'),
  'deja-una-cifra-de-mas': P('Cuenta las cifras decimales que se piden: has dejado una de más.', 'Count the decimal places you are asked for: you kept one too many.'),
  'deja-una-cifra-de-menos': P('Cuenta las cifras decimales que se piden: has dejado una de menos.', 'Count the decimal places you are asked for: you kept one too few.'),
  'no-resta-el-anteperiodo': P('El numerador es el número completo menos lo que no se repite.', 'The numerator is the whole number minus the part that does not repeat.'),
  'denominador-sin-ceros': P('Tantos nueves como cifras del periodo y, detrás, tantos ceros como cifras del anteperiodo.', 'One nine for each digit of the repeating part, then one zero for each non-repeating digit.'),
  'periodo-como-decimal-exacto': P('Un decimal periódico no termina nunca: no se escribe con potencias de 10 solamente.', 'A recurring decimal never ends: it is not written with powers of 10 only.'),
  'olvida-la-parte-entera': P('La parte entera también forma parte del numerador.', 'The whole part is part of the numerator too.'),
  'numerador-sin-restar-nada': P('Al numerador hay que restarle el número que forman la parte entera y el anteperiodo.', 'From the numerator you must subtract the number made by the whole part and the non-repeating digits.'),
};
export const pistaDe = error => PISTAS[error] ?? pistaDE(error) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Operar fracciones', 'Fraction operations'), detalle: P('Sumar, restar, multiplicar y dividir', 'Add, subtract, multiply and divide') },
    { nombre: P('Dividir entre un decimal', 'Dividing by a decimal'), detalle: P('La coma en el divisor y en el cociente', 'The decimal point in the divisor and the quotient') },
    { nombre: P('Redondear y truncar', 'Round and truncate'), detalle: P('Las cifras decimales que se piden', 'The decimal places you are asked for') },
    { nombre: P('Decimal periódico a fracción', 'Recurring decimal to fraction'), detalle: P('La fracción generatriz', 'The generating fraction') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Para <strong>sumar o restar</strong> fracciones hace falta el mismo denominador; para <strong>multiplicar</strong>, arriba con arriba y abajo con abajo; para <strong>dividir</strong>, se multiplica por la inversa de la segunda. Los fallos típicos son operar arriba y abajo, no invertir o perder el signo. Tres opciones son esos fallos.</p>
        ${ejemplo('1/2 + 1/3', '3/6 + 2/6 = 5/6')}`,
      `<p>To <strong>add or subtract</strong> fractions you need the same denominator; to <strong>multiply</strong>, top by top and bottom by bottom; to <strong>divide</strong>, you multiply by the inverse of the second one. Typical mistakes are working with the tops and bottoms separately, not flipping, or losing the sign. Three options are those mistakes.</p>
        ${ejemplo('1/2 + 1/3', '3/6 + 2/6 = 5/6')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para <strong>dividir entre un decimal</strong>, se multiplican el dividendo y el divisor por 10, 100… hasta que el divisor sea entero; la coma se mueve en los dos. Los fallos típicos son moverla solo en uno, olvidar la coma del cociente o multiplicar en vez de dividir. Tres opciones son esos fallos.</p>
        ${ejemplo('1,5 : 0,25', '150 : 25 = 6')}`,
      `<p>To <strong>divide by a decimal</strong>, you multiply the dividend and the divisor by 10, 100… until the divisor is a whole number; the decimal point moves in both. Typical mistakes are moving it in only one, forgetting the point in the quotient, or multiplying instead of dividing. Three options are those mistakes.</p>
        ${ejemplo('1.5 ÷ 0.25', '150 ÷ 25 = 6')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Mira la <strong>primera cifra que se quita</strong>. Al <strong>redondear</strong>, si es 5 o más la última cifra que dejas sube una; al <strong>truncar</strong>, se corta sin más. Los fallos típicos son redondear al truncar (o al revés) y dejar una cifra decimal de más o de menos. Tres opciones son esos fallos.</p>
        ${ejemplo('3,467 a las centésimas', 'Redondeado: 3,47 · Truncado: 3,46')}`,
      `<p>Look at the <strong>first digit you remove</strong>. When you <strong>round</strong>, if it is 5 or more the last digit you keep goes up; when you <strong>truncate</strong>, you just cut. Typical mistakes are rounding when truncating (or the other way round) and keeping one decimal place too many or too few. Three options are those mistakes.</p>
        ${ejemplo('3.467 to the hundredths', 'Rounded: 3.47 · Truncated: 3.46')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para hallar la <strong>fracción generatriz</strong> de un decimal periódico: numerador = (número completo sin coma) − (lo que no se repite); denominador = tantos 9 como cifras del periodo y, detrás, tantos 0 como cifras del anteperiodo. Los fallos típicos son no restar, olvidar los ceros o la parte entera. Tres opciones son esos fallos.</p>
        ${ejemplo('2,1<span class="periodo">6</span>', '(216 − 21) : 90 = 195/90 = 13/6')}`,
      `<p>To find the <strong>generating fraction</strong> of a recurring decimal: numerator = (whole number without the point) − (the part that does not repeat); denominator = one 9 for each repeating digit, then one 0 for each non-repeating digit. Typical mistakes are not subtracting, leaving out the zeros or the whole part. Three options are those mistakes.</p>
        ${ejemplo('2.1<span class="periodo">6</span>', '(216 − 21) ÷ 90 = 195/90 = 13/6')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, textoOpcion };
