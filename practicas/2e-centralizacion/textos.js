// Textos de «Media, mediana y moda» de 2.º (ficha 49 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import * as E from '../_comun/estadistica.js';
import { ERRORES_USADOS, nombreError, solucion, num, tablaDe } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

// --- Tablas ---------------------------------------------------------------------------------------------------

function tablaHtml(cabeceras, filas, etiqueta) {
  const fila = celdas => `<tr>${celdas.map((c, i) => `<${i === 0 ? 'th scope="row"' : 'td'}>${c}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`;
  return `<table class="tabla-frec" aria-label="${etiqueta}"><thead><tr>${cabeceras.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${filas.map(fila).join('')}</tbody></table>`;
}
const LEYENDA = P('xᵢ: valor · fᵢ: frecuencia absoluta · Fᵢ: frecuencia acumulada', 'xᵢ: value · fᵢ: absolute frequency · Fᵢ: cumulative frequency');
function tablaDeItem(it, idioma, conF) {
  const t = tablaDe(it), en = idioma === 'en';
  const cab = conF ? ['xᵢ', 'fᵢ', 'Fᵢ'] : ['xᵢ', 'fᵢ'];
  const filas = t.filas.map(r => (conF ? [num(r.x, idioma), String(r.f), String(r.F)] : [num(r.x, idioma), String(r.f)]));
  const html = tablaHtml(cab, filas, en ? 'Frequency table' : 'Tabla de frecuencias');
  return conF ? `${html}<p class="leyenda-tabla">${LEYENDA[idioma]}</p>` : html;
}
const listaDeDatos = (it, idioma) => `<p class="datos-lista">${E.listaDatos(it.datos, idioma)}</p>`;

// --- Enunciados -----------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx);
  const n = it.tipo === 'sueltos' ? it.datos.length : tablaDe(it).N;
  const cuerpo = it.tipo === 'sueltos' ? listaDeDatos(it, idioma) : tablaDeItem(it, idioma, false);
  return problema(E.enunciado(it.ctx, n, idioma)) + cuerpo
    + pregunta(en ? `What is the mean of “${c.variable.en}”?` : `¿Cuál es la media de «${c.variable.es}»?`)
    + `<p class="forma-respuesta">${en ? 'Do not round: write the exact value.' : 'No redondees: escribe el valor exacto.'}</p>`;
};

const PIDE = {
  moda: P('la moda (el valor que más se repite)', 'the mode (the value that appears most often)'),
  mediana: P('la mediana (el dato central una vez ordenados)', 'the median (the middle datum once they are in order)'),
};
export const enunciado2 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx);
  return problema(E.enunciado(it.ctx, it.datos.length, idioma)) + listaDeDatos(it, idioma)
    + pregunta(en ? `What is ${PIDE[it.pide].en} of “${c.variable.en}”?` : `¿Cuál es ${PIDE[it.pide].es} de «${c.variable.es}»?`);
};
export const enunciado3 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx), N = tablaDe(it).N;
  return problema(E.enunciado(it.ctx, N, idioma)) + tablaDeItem(it, idioma, true)
    + pregunta(en ? `What is ${PIDE[it.pide].en} of “${c.variable.en}”?` : `¿Cuál es ${PIDE[it.pide].es} de «${c.variable.es}»?`);
};
export const enunciado4 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx), q = `Q${it.k}`;
  const que = it.k === 1 ? P('el primer cuartil', 'the first quartile') : P('el tercer cuartil', 'the third quartile');
  return problema(E.enunciado(it.ctx, it.datos.length, idioma)) + listaDeDatos(it, idioma)
    + pregunta(en ? `What is ${que.en} (${q}) of “${c.variable.en}”?` : `¿Cuál es ${que.es} (${q}) de «${c.variable.es}»?`)
    + `<p class="forma-respuesta">${en ? `Position of Qk: 1 + k · (n − 1) : 4. If it ends in .5, take the mean of the two data beside it.` : `Posición de Qk: 1 + k · (n − 1) : 4. Si acaba en ,5, la media de los dos datos de al lado.`}</p>`;
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

// --- Explicaciones ---------------------------------------------------------------------------------------------

function recuento(datos, idioma) {
  const t = E.tablaFrecuencias(datos), en = idioma === 'en';
  const partes = t.filas.map(r => `${num(r.x, idioma)} → ${r.f}`).join(' · ');
  return en ? `Count how many times each value appears (value → times): ${partes}.` : `Cuenta cuántas veces sale cada valor (valor → veces): ${partes}.`;
}

export function explica(it, { tt, idioma }) {
  const s = solucion(it), linea = p => p[idioma];
  let pasos;
  if (it.ej === 1) pasos = s.medida.pasos.map(linea);
  else if (it.ej === 2) pasos = it.pide === 'moda' ? [recuento(it.datos, idioma), ...s.medida.pasos.map(linea)] : s.medida.pasos.map(linea);
  else if (it.ej === 3) {
    const en = idioma === 'en';
    pasos = it.pide === 'moda'
      ? [en ? 'The mode is the value with the biggest frequency fᵢ.' : 'La moda es el valor con mayor frecuencia fᵢ.', ...s.medida.pasos.map(linea)]
      : [en ? `The total is N = ${s.e.N} (the last Fᵢ). The cumulative frequencies tell where each datum is.` : `El total es N = ${s.e.N} (la última Fᵢ). Las acumuladas dicen dónde está cada dato.`, ...s.medida.pasos.map(linea)];
  } else {
    const ps = s.cuartiles.pasos;
    pasos = [ps[0], ps[1], ps[1 + it.k]].map(linea);
  }
  return `${lista(pasos)}${solucionHtml(tt, s.texto(idioma))}`;
}

// --- Textos fijos ------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Media', 'Mean'), detalle: P('Datos sueltos o una tabla de frecuencias', 'Loose data or a frequency table') },
    { nombre: P('Moda y mediana', 'Mode and median'), detalle: P('Un número par o impar de datos', 'An even or odd number of data') },
    { nombre: P('En una tabla', 'From a table'), detalle: P('Moda y mediana con las frecuencias acumuladas', 'Mode and median with cumulative frequencies') },
    { nombre: P('Cuartiles', 'Quartiles'), detalle: P('Primer y tercer cuartil de unos datos', 'First and third quartile of some data') },
  ],
  comunes: {
    tu_respuesta: P('Tu respuesta', 'Your answer'),
    tu_respuesta_fue: P('Has escrito', 'You wrote'),
    aviso: P('No se entiende lo escrito: escribe un número.', 'That is not clear: type a number.'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>La <strong>media</strong> (x̄) es la suma de todos los datos dividida entre cuántos son. En una tabla, cada valor se multiplica por su frecuencia antes de sumar, y se divide entre el total N. La media no tiene por qué ser uno de los datos y no se redondea.</p>
        ${ejemplo('Datos: 2, 3, 3, 4', '(2 + 3 + 3 + 4) : 4 = 12 : 4 = 3', 'x̄ = 3')}`,
      `<p>The <strong>mean</strong> (x̄) is the sum of all the data divided by how many there are. In a table, each value is multiplied by its frequency before adding, and the sum is divided by the total N. The mean does not have to be one of the data and it is not rounded.</p>
        ${ejemplo('Data: 2, 3, 3, 4', '(2 + 3 + 3 + 4) : 4 = 12 : 4 = 3', 'x̄ = 3')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>moda</strong> es el valor que más se repite. La <strong>mediana</strong> es el dato que queda en el centro cuando los datos están <strong>ordenados</strong> de menor a mayor; si hay un número par de datos, es la media de los dos centrales.</p>
        ${ejemplo('Datos: 5, 2, 4, 2, 3, 6', 'Ordenados: 2, 2, 3, 4, 5, 6 · los centrales son 3 y 4 · (3 + 4) : 2 = 3,5', 'Mo = 2 · Me = 3,5')}`,
      `<p>The <strong>mode</strong> is the value that appears most often. The <strong>median</strong> is the datum left in the middle when the data are put <strong>in order</strong> from least to greatest; if there is an even number of data, it is the mean of the two in the middle.</p>
        ${ejemplo('Data: 5, 2, 4, 2, 3, 6', 'In order: 2, 2, 3, 4, 5, 6 · the middle ones are 3 and 4 · (3 + 4) : 2 = 3.5', 'Mode = 2 · Median = 3.5')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En una tabla, la <strong>moda</strong> es el valor con mayor frecuencia fᵢ. Para la <strong>mediana</strong> se buscan las posiciones centrales (N + 1) : 2, o las dos centrales si N es par, y se miran las frecuencias acumuladas Fᵢ: el dato está en la primera fila cuya Fᵢ llega a esa posición.</p>
        ${ejemplo('xᵢ = 1, 2, 3 con fᵢ = 3, 4, 1 (Fᵢ = 3, 7, 8). N = 8: los datos 4.º y 5.º', 'Fᵢ llega a 4 en la fila del 2 y a 5 también: ambos son 2', 'Mo = 2 · Me = 2')}`,
      `<p>In a table, the <strong>mode</strong> is the value with the biggest frequency fᵢ. For the <strong>median</strong>, find the middle positions (N + 1) : 2, or the two middle ones if N is even, and look at the cumulative frequencies Fᵢ: the datum is in the first row whose Fᵢ reaches that position.</p>
        ${ejemplo('xᵢ = 1, 2, 3 with fᵢ = 3, 4, 1 (Fᵢ = 3, 7, 8). N = 8: data number 4 and 5', 'Fᵢ reaches 4 in the row of 2 and 5 as well: both are 2', 'Mode = 2 · Median = 2')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Los <strong>cuartiles</strong> dividen los datos ordenados en cuatro partes iguales. Con n datos ordenados, hay n − 1 pasos del primero al último, y Qk está en la posición 1 + k · (n − 1) : 4. Si la posición acaba en ,5, el cuartil es la media de los dos datos de al lado. Q2 es la mediana.</p>
        ${ejemplo('Datos ordenados: 1, 2, 4, 5, 7, 8, 9 (n = 7). Cada parte: 6 : 4 = 1,5', 'Q1: posición 1 + 1,5 = 2,5 → la media de 2 y 4 = 3', 'Q1 = 3')}`,
      `<p>The <strong>quartiles</strong> split the ordered data into four equal parts. With n data in order, there are n − 1 steps from the first to the last, and Qk is in position 1 + k · (n − 1) : 4. If the position ends in .5, the quartile is the mean of the two data beside it. Q2 is the median.</p>
        ${ejemplo('Data in order: 1, 2, 4, 5, 7, 8, 9 (n = 7). Each part: 6 : 4 = 1.5', 'Q1: position 1 + 1.5 = 2.5 → the mean of 2 and 4 = 3', 'Q1 = 3')}`,
    ),
  },
  pista: {
    'media-entre-n-menos-1': P('Se divide entre cuántos datos hay, no entre uno menos.', 'Divide by how many data there are, not by one fewer.'),
    'media-entre-n-mas-1': P('Se divide entre cuántos datos hay, no entre uno más.', 'Divide by how many data there are, not by one more.'),
    'media-sin-dividir': P('Eso es la suma: falta dividirla entre cuántos datos hay.', 'That is the sum: divide it by how many data there are.'),
    'media-entre-filas': P('Se divide entre el total de datos N (la suma de las frecuencias), no entre el número de filas.', 'Divide by the total number of data N (the sum of the frequencies), not by the number of rows.'),
    'media-de-los-valores': P('Cada valor cuenta tantas veces como indica su frecuencia: multiplica cada valor por fᵢ antes de sumar.', 'Each value counts as many times as its frequency says: multiply each value by fᵢ before adding.'),
    'media-de-las-frecuencias': P('Has hecho la media de las frecuencias; la media de los datos es Σ xᵢ·fᵢ : N.', 'You averaged the frequencies; the mean of the data is Σ xᵢ·fᵢ : N.'),
    'media-sin-frecuencias': P('Has sumado los valores sin multiplicar por su frecuencia: cada valor cuenta fᵢ veces.', 'You added the values without multiplying by their frequency: each value counts fᵢ times.'),
    'mediana-sin-ordenar': P('Primero hay que ordenar los datos de menor a mayor; la mediana es el central ya ordenado.', 'First put the data in order from least to greatest; the median is the middle one once in order.'),
    'mediana-par-el-de-abajo': P('Con un número par de datos hay dos centrales: la mediana es su media, no uno de los dos.', 'With an even number of data there are two in the middle: the median is their mean, not one of them.'),
    'mediana-par-el-de-arriba': P('Con un número par de datos hay dos centrales: la mediana es su media, no uno de los dos.', 'With an even number of data there are two in the middle: the median is their mean, not one of them.'),
    'mediana-es-la-posicion': P('Eso es el lugar que ocupa el dato central, no el dato: hay que mirar qué valor está en esa posición.', 'That is the place of the middle datum, not the datum: look at which value is in that position.'),
    'mediana-de-los-valores': P('Has buscado el centro de la columna de valores; hay que tener en cuenta las frecuencias (las acumuladas Fᵢ).', 'You found the middle of the column of values; you must take the frequencies into account (the cumulative Fᵢ).'),
    'mediana-es-la-media': P('Eso es la media; la mediana es el dato central una vez ordenados.', 'That is the mean; the median is the middle datum once the data are in order.'),
    'moda-es-la-frecuencia': P('Eso es cuántas veces se repite; la moda es el valor que se repite.', 'That is how many times it appears; the mode is the value that appears.'),
    'moda-mayor-valor': P('La moda no es el valor mayor, sino el que más se repite.', 'The mode is not the greatest value but the one that appears most often.'),
    'cuartil-sin-ordenar': P('Los datos hay que ordenarlos de menor a mayor antes de buscar la posición del cuartil.', 'Put the data in order from least to greatest before looking for the position of the quartile.'),
    'cuartil-es-la-posicion': P('Eso es la posición del cuartil; el cuartil es el dato que ocupa esa posición.', 'That is the position of the quartile; the quartile is the datum in that position.'),
    'cuartil-q1-por-q3': P('Has dado el otro cuartil: Q1 deja abajo la cuarta parte de los datos y Q3 deja arriba la cuarta parte.', 'You gave the other quartile: Q1 has a quarter of the data below and Q3 has a quarter above.'),
    'cuartil-es-la-mediana': P('Eso es la mediana (Q2); Q1 y Q3 están en otras posiciones.', 'That is the median (Q2); Q1 and Q3 are in other positions.'),
    'otro-error': P('Revisa la cuenta paso a paso.', 'Check the working step by step.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDeError = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta_fue)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
