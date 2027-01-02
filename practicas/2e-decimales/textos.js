// Textos propios de «Operaciones con decimales», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Producto con «·», división con «:», coma decimal en español y punto en inglés, el menos es U+2212. Las explicaciones («No lo
// sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta
// es …» en texto llano.

import { aTexto, deFraccion } from '../_comun/decimales.js';
import { fraccion } from '../_comun/fracciones.js';
import {
  D, pasosEj1, respuestaEj3, resultadoEj3, respuestaEj4, pasosHasta, operacionDe, equivalencia,
  fraccionDe,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
export const num = (d, idioma) => aTexto(D(d), idioma);
const SIM = { '*': '·', ':': ':' };

export const TX = {
  ejercicios: [
    { nombre: P('Dividir entre un decimal', 'Dividing by a decimal'), detalle: P('Mueve la coma en los dos números', 'Move the decimal point in both numbers') },
    { nombre: P('Combinada con decimales', 'Mixed calculation with decimals'), detalle: P('Paso a paso, con el orden de las operaciones', 'Step by step, in the right order') },
    { nombre: P('¿Más o menos?', 'Bigger or smaller?'), detalle: P('Multiplicar y dividir por números menores o mayores que 1', 'Multiplying and dividing by numbers smaller or bigger than 1') },
    { nombre: P('Cálculo mental', 'Mental maths'), detalle: P('0,5 · 0,25 · 0,2 · 0,75 y sus fracciones', '0.5 · 0.25 · 0.2 · 0.75 and their fractions') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    cociente: P('Cociente', 'Quotient'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Para dividir entre un decimal, <strong>multiplica el dividendo y el divisor por 10, 100…</strong> hasta que el divisor sea un número natural. La coma se mueve <strong>en los dos números</strong> y el cociente no cambia.</p>
        <p><strong>7,5 : 2,5 = 75 : 25 = 3</strong> (los dos por 10).</p>`,
      `<h2>How it works</h2>
        <p>To divide by a decimal, <strong>multiply the dividend and the divisor by 10, 100…</strong> until the divisor is a whole number. The decimal point moves <strong>in both numbers</strong> and the quotient does not change.</p>
        <p><strong>7.5 : 2.5 = 75 : 25 = 3</strong> (both times 10).</p>`,
    ),
    pregunta: P('Calcula el cociente. Escríbelo con coma si hace falta.', 'Work out the quotient. Write it with a decimal point if needed.'),
  },
  ej2: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Se hace en este orden: <strong>lo de dentro de los paréntesis</strong>, después los <strong>productos y cocientes</strong> y al final las <strong>sumas y restas</strong>. Si hay varias del mismo nivel, de izquierda a derecha.</p>
        <p><strong>(3,5 + 2,5) · 0,5 = 6 · 0,5 = 3</strong></p>
        <p>Toca la operación que va ahora y elige cuánto vale.</p>`,
      `<h2>How it works</h2>
        <p>Follow this order: <strong>what is inside brackets</strong>, then <strong>products and quotients</strong>, and last <strong>additions and subtractions</strong>. If there are several of the same level, go from left to right.</p>
        <p><strong>(3.5 + 2.5) · 0.5 = 6 · 0.5 = 3</strong></p>
        <p>Tap the operation that comes now and choose its value.</p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Multiplicar <strong>por un número menor que 1</strong> achica: 8 · 0,5 = 4. Multiplicar por un número mayor que 1 agranda.</p>
        <p>Dividir <strong>entre un número menor que 1</strong> agranda: 8 : 0,5 = 16. Dividir entre un número mayor que 1 achica.</p>`,
      `<h2>How it works</h2>
        <p>Multiplying <strong>by a number smaller than 1</strong> makes it smaller: 8 · 0.5 = 4. Multiplying by a number bigger than 1 makes it bigger.</p>
        <p>Dividing <strong>by a number smaller than 1</strong> makes it bigger: 8 : 0.5 = 16. Dividing by a number bigger than 1 makes it smaller.</p>`,
    ),
    pregunta: P('¿El resultado es mayor o menor que el primer número?', 'Is the result bigger or smaller than the first number?'),
    mayor: n => P(`mayor que ${n}`, `bigger than ${n}`),
    menor: n => P(`menor que ${n}`, `smaller than ${n}`),
  },
  ej4: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Aprende estas equivalencias: <strong>0,5 = 1/2</strong>, <strong>0,25 = 1/4</strong>, <strong>0,2 = 1/5</strong> y <strong>0,75 = 3/4</strong>.</p>
        <p>Multiplicar por 1/4 es dividir entre 4: <strong>0,25 · 48 = 48 : 4 = 12</strong>. Dividir entre 1/4 es multiplicar por 4: <strong>12 : 0,25 = 12 · 4 = 48</strong>.</p>`,
      `<h2>How it works</h2>
        <p>Learn these equivalences: <strong>0.5 = 1/2</strong>, <strong>0.25 = 1/4</strong>, <strong>0.2 = 1/5</strong> and <strong>0.75 = 3/4</strong>.</p>
        <p>Multiplying by 1/4 is dividing by 4: <strong>0.25 · 48 = 48 : 4 = 12</strong>. Dividing by 1/4 is multiplying by 4: <strong>12 : 0.25 = 12 · 4 = 48</strong>.</p>`,
    ),
    pregunta: P('Calcula de cabeza. Escribe el resultado.', 'Work it out in your head. Write the result.'),
    pregunta_suma: P('Calcula de cabeza. Escribe el resultado como número decimal.', 'Work it out in your head. Write the result as a decimal.'),
  },
  toca: P('Toca la operación que va ahora.', 'Tap the operation that comes now.'),
  orden: P(
    'Primero lo de dentro de los paréntesis, después los productos y cocientes y al final las sumas y restas. Entre las del mismo nivel, de izquierda a derecha.',
    'First what is inside brackets, then products and quotients, and last additions and subtractions. With operations of the same level, from left to right.',
  ),
  cuanto: {
    es: op => `¿Cuánto vale <span class="cuenta">${op}</span>?`,
    en: op => `What is <span class="cuenta">${op}</span>?`,
  },
  mal_jerarquia: {
    es: op => `Ahí no: antes hay que hacer <span class="cuenta">${op}</span>. Primero lo de dentro de los paréntesis, después los productos y cocientes y al final las sumas y restas.`,
    en: op => `Not there: first you have to do <span class="cuenta">${op}</span>. First what is inside brackets, then products and quotients, and last additions and subtractions.`,
  },
  mal_izquierda: {
    es: op => `Ahí no: si hay varias operaciones seguidas del mismo nivel, se hace antes la de la izquierda. Aquí va primero <span class="cuenta">${op}</span>.`,
    en: op => `Not there: when there are several operations of the same level in a row, the one on the left comes first. Here <span class="cuenta">${op}</span> comes first.`,
  },
  mal_resultado: {
    es: (op, bueno) => `<span class="cuenta">${op} = ${bueno}</span>.`,
    en: (op, bueno) => `<span class="cuenta">${op} = ${bueno}</span>.`,
  },
  pista: {
    'coma-solo-en-divisor': P('La coma se mueve en el divisor y también en el dividendo: los dos se multiplican por lo mismo.', 'The decimal point moves in the divisor and also in the dividend: both are multiplied by the same number.'),
    'coma-solo-en-dividendo': P('La coma se mueve en el dividendo y también en el divisor: los dos se multiplican por lo mismo.', 'The decimal point moves in the dividend and also in the divisor: both are multiplied by the same number.'),
    'olvida-coma-cociente': P('Al dividir hay que poner la coma en el cociente cuando bajas la primera cifra decimal.', 'When you divide you must put the decimal point in the quotient.'),
    'coma-corrida': P('Revisa dónde queda la coma: el resultado no puede ser 10 veces mayor ni menor.', 'Check where the decimal point goes: the result cannot be 10 times bigger or smaller.'),
    'operacion-contraria': P('Mira la operación: has hecho la contraria.', 'Look at the operation: you did the opposite one.'),
    'alinea-a-la-derecha': P('Al sumar o restar, coloca coma debajo de coma (no las cifras a la derecha).', 'When you add or subtract, put the decimal points in a column (not the digits on the right).'),
    'coma-mal-puesta': P('En un producto, el resultado lleva tantas cifras decimales como los dos factores juntos.', 'In a product, the result has as many decimal places as the two factors together.'),
    'olvida-coma-cociente-paso': P('Al dividir hay que poner la coma en el cociente.', 'When you divide you must put the decimal point in the quotient.'),
    'multiplicar-siempre-agranda': P('Multiplicar por un número menor que 1 achica: es como tomar una parte.', 'Multiplying by a number smaller than 1 makes it smaller: it is like taking a part.'),
    'dividir-siempre-achica': P('Dividir entre un número menor que 1 agranda: cabe más de una vez.', 'Dividing by a number smaller than 1 makes it bigger: it fits more than once.'),
    'dividir-por-mayor-agranda': P('Dividir entre un número mayor que 1 achica.', 'Dividing by a number bigger than 1 makes it smaller.'),
    'multiplicar-por-mayor-achica': P('Multiplicar por un número mayor que 1 agranda.', 'Multiplying by a number bigger than 1 makes it bigger.'),
    'equivalencia-equivocada': P('Repasa las equivalencias: 0,5 = 1/2, 0,25 = 1/4, 0,2 = 1/5 y 0,75 = 3/4.', 'Go over the equivalences: 0.5 = 1/2, 0.25 = 1/4, 0.2 = 1/5 and 0.75 = 3/4.'),
    'fraccion-como-decimas': P('Primero pasa la fracción a decimal dividiendo: 1/4 = 1 : 4 = 0,25.', 'First change the fraction into a decimal by dividing: 1/4 = 1 : 4 = 0.25.'),
  },
};

const pistaDe = error => TX.pista[error] ?? null;
export { pistaDe };

// --- Enunciados ----------------------------------------------------------------------------

export const expresion1 = (it, idioma) => cuenta(`${num(it.a, idioma)} : ${num(it.b, idioma)} = <span class="hueco-fd">?</span>`);
export const expresion3 = (it, idioma) => cuenta(`${num(it.n, idioma)} ${SIM[it.op]} ${num(it.c, idioma)}`);
export function expresion4(it, idioma) {
  if (it.tipo === 'suma') {
    const { n, m } = fraccionDe(it);
    const f = `<span class="frac-mini"><sup>${n}</sup>⁄<sub>${m}</sub></span>`;
    const d = num(it.b, idioma);
    return cuenta(`${it.orden === 'fd' ? `${f} + ${d}` : `${d} + ${f}`} = <span class="hueco-fd">?</span>`);
  }
  const [x, y] = it.tipo === 'por' ? [num(it.a, idioma), num(it.b, idioma)] : [num(it.b, idioma), num(it.a, idioma)];
  return cuenta(`${x} ${it.tipo === 'por' ? '·' : ':'} ${y} = <span class="hueco-fd">?</span>`);
}

// --- Explicaciones ---------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  const { k, potencia, a2, b2, q } = pasosEj1(it);
  const paso = tt(P(
    `Multiplicamos el dividendo y el divisor por ${potencia} para que el divisor sea un número natural`,
    `We multiply the dividend and the divisor by ${potencia} so the divisor becomes a whole number`,
  ));
  const fila = `${num(it.a, idioma)} : ${num(it.b, idioma)} = ${aTexto(a2, idioma)} : ${aTexto(b2, idioma)}`;
  return `${k ? `<p>${paso}:</p><p>${cuenta(fila)}</p>` : ''}<p>${cuenta(`${aTexto(a2, idioma)} : ${aTexto(b2, idioma)} = ${aTexto(q, idioma)}`)}</p>${final(tt, aTexto(q, idioma))}`;
}

export function explicaPasos(it, { tt, idioma }) {
  const { pasos, final: fin } = pasosHasta(it.texto);
  const filas = pasos.map(({ paso }) => {
    const valor = aTexto(deFraccion(fraccion(paso.valor.num, paso.valor.den)), idioma);
    return `<li>${cuenta(`${operacionDe(paso, idioma)} = ${valor}`)}</li>`;
  });
  const resultado = aTexto(deFraccion(fraccion(fin.valor.num, fin.valor.den)), idioma);
  return `<p>${tt(TX.orden)}</p><ol class="pasos-ayuda">${filas.join('')}</ol>${final(tt, resultado)}`;
}

export function explica3(it, { tt, idioma }) {
  const r = resultadoEj3(it);
  const bien = respuestaEj3(it);
  const n = num(it.n, idioma);
  const regla = it.op === '*'
    ? (bien === 'menor' ? P('Multiplicar por un número menor que 1 achica.', 'Multiplying by a number smaller than 1 makes it smaller.') : P('Multiplicar por un número mayor que 1 agranda.', 'Multiplying by a number bigger than 1 makes it bigger.'))
    : (bien === 'mayor' ? P('Dividir entre un número menor que 1 agranda.', 'Dividing by a number smaller than 1 makes it bigger.') : P('Dividir entre un número mayor que 1 achica.', 'Dividing by a number bigger than 1 makes it smaller.'));
  const cmp = bien === 'mayor' ? '>' : '<';
  return `<p>${tt(regla)}</p><p>${cuenta(`${n} ${SIM[it.op]} ${num(it.c, idioma)} = ${aTexto(r, idioma)} ${cmp} ${n}`)}</p>
    <p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(tt(TX.ej3[bien](n)))}.</p>`;
}

export function explica4(it, { tt, idioma }) {
  const r = aTexto(respuestaEj4(it), idioma);
  if (it.tipo === 'suma') {
    const { n, m } = fraccionDe(it);
    const d = aTexto(deFraccion(fraccion(n, m)), idioma);
    const fila = `${n}/${m} = ${n} : ${m} = ${d}`;
    return `<p>${tt(P('Pasamos la fracción a decimal:', 'We change the fraction into a decimal:'))}</p><p>${cuenta(fila)}</p><p>${cuenta(`${d} + ${num(it.b, idioma)} = ${r}`)}</p>${final(tt, r)}`;
  }
  const e = equivalencia(it.a);
  const fr = `${e.n}/${e.m}`;
  const dec = num(it.a, idioma);
  const nn = num(it.b, idioma);
  const lineas = it.tipo === 'por'
    ? [`${dec} = ${fr}`, e.n === 1 ? `${nn} · ${fr} = ${nn} : ${e.m} = ${r}` : `${nn} · ${fr} = (${nn} : ${e.m}) · ${e.n} = ${r}`]
    : [`${dec} = ${fr}`, e.n === 1 ? `${nn} : ${fr} = ${nn} · ${e.m} = ${r}` : `${nn} : ${fr} = (${nn} : ${e.n}) · ${e.m} = ${r}`];
  return `<p>${tt(P('Usamos la fracción que vale lo mismo:', 'We use the fraction that is worth the same:'))}</p>${lista(lineas.map(cuenta))}${final(tt, r)}`;
}

// --- El feedback de un fallo --------------------------------------------------------------

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
