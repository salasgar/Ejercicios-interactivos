// Textos de «Tablas de frecuencias» de 2.º (ficha 47 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import * as E from '../_comun/estadistica.js';
import {
  ERRORES_USADOS, nombreError, solucion, num, nombreDe, enElIntervalo3,
} from './logica.js';

const P = (es, en) => ({ es, en });
const NBSP = ' ';
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const suma = (xs, idioma) => xs.map(x => num(x, idioma)).join(' + ');

// --- Las tablas (HTML, con el texto de cada celda ya resuelto) ------------------------------------------------------

const HUECO = '?';
function tablaHtml(cabeceras, filas, pie = null, { etiqueta = '' } = {}) {
  const fila = (celdas, clase = '') => `<tr${clase ? ` class="${clase}"` : ''}>${celdas.map((c, i) => `<${i === 0 ? 'th scope="row"' : 'td'}${c === HUECO ? ' class="hueco"' : ''}>${c}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`;
  return `<table class="tabla-frec" aria-label="${etiqueta}"><thead><tr>${cabeceras.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>`
    + `<tbody>${filas.map(f => fila(f)).join('')}${pie ? fila(pie, 'pie') : ''}</tbody></table>`;
}
const LEYENDA = P('fᵢ: frecuencia absoluta · hᵢ: frecuencia relativa · Fᵢ: frecuencia acumulada', 'fᵢ: absolute frequency · hᵢ: relative frequency · Fᵢ: cumulative frequency');
const leyenda = idioma => `<p class="leyenda-tabla">${LEYENDA[idioma]}</p>`;
const etiquetaFila = (it, x, idioma) => nombreDe(it.ctx, x, idioma);

function tabla2Html(it, idioma) {
  const t = E.tablaDeFrecuencias(it.pares);
  return tablaHtml(['xᵢ', 'fᵢ'], t.filas.map(r => [etiquetaFila(it, valorDe(r.x), idioma), String(r.f)]), null,
    { etiqueta: idioma === 'en' ? 'Frequency table' : 'Tabla de frecuencias' });
}
const valorDe = x => (typeof x === 'object' ? x.num / x.den : x);

function tabla4Html(it, idioma) {
  const s = solucion(it), t = s.t, en = idioma === 'en';
  const etiqueta = en ? 'Frequency table with a gap' : 'Tabla de frecuencias con un hueco';
  const x = r => etiquetaFila(it, valorDe(r.x), idioma);
  const h = r => num(r.h, idioma), pct = r => `${num(r.pct, idioma)}${NBSP}%`;
  const hueco = k => k === it.fila;
  switch (it.tipo) {
    case 'resta':
      return tablaHtml(['xᵢ', 'fᵢ'], t.filas.map((r, k) => [x(r), hueco(k) ? HUECO : String(r.f)]), [en ? 'Total' : 'Total', `N = ${t.N}`], { etiqueta });
    case 'por-h':
      return tablaHtml(['xᵢ', 'fᵢ', 'hᵢ'], t.filas.map((r, k) => [x(r), hueco(k) ? HUECO : String(r.f), h(r)]), ['Total', `N = ${t.N}`, num(1, idioma)], { etiqueta });
    case 'total':
      return tablaHtml(['xᵢ', 'fᵢ', 'hᵢ'], t.filas.map((r, k) => [x(r), String(r.f), hueco(k) ? h(r) : '']), ['Total', HUECO, num(1, idioma)], { etiqueta });
    case 'resto':
      return it.col === 'h'
        ? tablaHtml(['xᵢ', 'hᵢ'], t.filas.map((r, k) => [x(r), hueco(k) ? HUECO : h(r)]), ['Total', num(1, idioma)], { etiqueta })
        : tablaHtml(['xᵢ', '%'], t.filas.map((r, k) => [x(r), hueco(k) ? HUECO : pct(r)]), ['Total', `100${NBSP}%`], { etiqueta });
    default:
      return tablaHtml(['xᵢ', 'fᵢ', 'Fᵢ'], t.filas.map((r, k) => [x(r), hueco(k) ? HUECO : String(r.f), String(r.F)]), null, { etiqueta });
  }
}

// --- Enunciados -----------------------------------------------------------------------------------------------

const datosHtml = (it, idioma) => `<p class="datos-lista">${E.listaDatos(it.datos.map(d => (typeof d === 'number' ? d : d)), idioma).replace(/\b[a-z-]+\b/g, m => m)}</p>`;
const listaDeDatos = (it, idioma) => {
  const textos = it.datos.map(d => nombreDe(it.ctx, d, idioma));
  return `<p class="datos-lista">${textos.join(idioma === 'es' && textos.some(t => t.includes(',')) ? '; ' : ', ')}</p>`;
};
void datosHtml;
const nombreX = (it, idioma) => (typeof it.x === 'number' ? num(it.x, idioma) : nombreDe(it.ctx, it.x, idioma));

const PIDE1 = {
  absoluta: P('la frecuencia absoluta', 'the absolute frequency'),
  relativa: P('la frecuencia relativa', 'the relative frequency'),
  porcentaje: P('el porcentaje', 'the percentage'),
};
const FORMA1 = {
  absoluta: P('Escribe un número.', 'Type a number.'),
  relativa: P('Escríbela como decimal, fracción o porcentaje.', 'Type it as a decimal, a fraction or a percentage.'),
  porcentaje: P('Escríbelo como porcentaje.', 'Type it as a percentage.'),
};
export const enunciado1 = (it, idioma) => {
  const en = idioma === 'en', n = it.datos.length, q = nombreX(it, idioma);
  return problema(E.enunciado(it.ctx, n, idioma)) + listaDeDatos(it, idioma)
    + pregunta(en ? `What is ${PIDE1[it.pide].en} of “${q}”?` : `¿Cuál es ${PIDE1[it.pide].es} de «${q}»?`)
    + `<p class="forma-respuesta">${FORMA1[it.pide][idioma]}</p>`;
};

const PIDE2 = {
  menos: n => P(`¿Cuántos datos son menores que ${n}?`, `How many data are less than ${n}?`),
  hasta: n => P(`¿Cuántos datos valen ${n} o menos?`, `How many data are ${n} or less?`),
  mas: n => P(`¿Cuántos datos son mayores que ${n}?`, `How many data are greater than ${n}?`),
};
export const enunciado2 = (it, idioma) => {
  const N = it.pares.reduce((s, [, f]) => s + f, 0);
  return problema(E.enunciado(it.ctx, N, idioma)) + tabla2Html(it, idioma)
    + pregunta(PIDE2[it.tipo](num(it.x, idioma))[idioma]);
};

const intervaloTexto = (it, idioma) => `[${num(it.a, idioma)}, ${num(it.b, idioma)})`;
export const enunciado3 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx), iv = intervaloTexto(it, idioma);
  if (it.tipo === 'marca') {
    return problema(en ? `The data on “${c.variable.en}” are grouped into intervals. One of them is <strong>${iv}</strong> (in ${c.unidad}).`
      : `Los datos de «${c.variable.es}» se agrupan en intervalos. Uno de ellos es <strong>${iv}</strong> (en ${c.unidad}).`)
      + pregunta(en ? 'What is its class midpoint?' : '¿Cuál es su marca de clase?');
  }
  return problema(E.enunciado(it.ctx, it.datos.length, idioma)) + `<p class="datos-lista">${E.listaDatos(it.datos, idioma)}</p>`
    + pregunta(en ? `How many data fall in the interval <strong>${iv}</strong>?` : `¿Cuántos datos caen en el intervalo <strong>${iv}</strong>?`)
    + `<p class="forma-respuesta">${en ? `The interval includes ${num(it.a, idioma)} and does not include ${num(it.b, idioma)}.` : `El intervalo incluye el ${num(it.a, idioma)} y no incluye el ${num(it.b, idioma)}.`}</p>`;
};

const PREGUNTA4 = {
  resta: P('¿Qué número va en el hueco?', 'What number goes in the gap?'),
  'por-h': P('¿Qué número va en el hueco?', 'What number goes in the gap?'),
  total: P('¿Cuántos datos hay en total (N)?', 'How many data are there in total (N)?'),
  resto: P('¿Qué número va en el hueco?', 'What number goes in the gap?'),
  acum: P('¿Qué número va en el hueco?', 'What number goes in the gap?'),
};
export const enunciado4 = (it, idioma) => {
  const en = idioma === 'en', s = solucion(it);
  const forma = it.tipo === 'resto' ? `<p class="forma-respuesta">${(it.col === 'h' ? FORMA1.relativa : FORMA1.porcentaje)[idioma]}</p>` : '';
  const variable = E.contexto(it.ctx).variable[idioma];
  void s;
  return problema(en ? `Frequency table of “${variable}”. One cell is missing.` : `Tabla de frecuencias de «${variable}». Falta una casilla.`)
    + tabla4Html(it, idioma) + leyenda(idioma) + pregunta(PREGUNTA4[it.tipo][idioma]) + forma;
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

// --- Explicaciones ---------------------------------------------------------------------------------------------

export function explica(it, { tt, idioma }) {
  const en = idioma === 'en', s = solucion(it);
  let pasos;
  if (it.ej === 1) {
    const q = nombreX(it, idioma);
    pasos = [
      en ? `Count how many times “${q}” appears: f = ${s.f}.` : `Cuenta cuántas veces sale «${q}»: f = ${s.f}.`,
      en ? `Count all the data: N = ${s.N}.` : `Cuenta todos los datos: N = ${s.N}.`,
    ];
    if (it.pide !== 'absoluta') {
      pasos.push(en ? `Relative frequency: h = f : N = ${s.f} : ${s.N} = ${num(s.h, idioma)}.` : `Frecuencia relativa: h = f : N = ${s.f} : ${s.N} = ${num(s.h, idioma)}.`);
    }
    if (it.pide === 'porcentaje') {
      pasos.push(en ? `Percentage = h · 100 = ${num(s.h, idioma)} · 100 = ${num(s.pct, idioma)}${NBSP}%.` : `Porcentaje = h · 100 = ${num(s.h, idioma)} · 100 = ${num(s.pct, idioma)}${NBSP}%.`);
    }
  } else if (it.ej === 2) {
    const incluye = r => (it.tipo === 'menos' ? r < it.x : it.tipo === 'hasta' ? r <= it.x : r > it.x);
    const filas = s.t.filas.filter(r => incluye(valorDe(r.x)));
    const x = num(it.x, idioma);
    const regla = {
      menos: P(`«Menos de ${x}» no incluye el ${x}: se suman las frecuencias de los valores menores que ${x}.`, `“Less than ${x}” does not include ${x}: add the frequencies of the values below ${x}.`),
      hasta: P(`«${x} o menos» sí incluye el ${x}: se suman las frecuencias de los valores hasta el ${x}.`, `“${x} or less” does include ${x}: add the frequencies of the values up to ${x}.`),
      mas: P(`«Más de ${x}» no incluye el ${x}: se suman las frecuencias de los valores mayores que ${x}.`, `“More than ${x}” does not include ${x}: add the frequencies of the values above ${x}.`),
    }[it.tipo];
    pasos = [regla[idioma], en ? `Values: ${filas.map(r => num(r.x, idioma)).join(', ')}.` : `Valores: ${filas.map(r => num(r.x, idioma)).join(', ')}.`,
      `${suma(filas.map(r => r.f), idioma)} = ${s.texto(idioma)}.`];
  } else if (it.ej === 3 && it.tipo === 'marca') {
    const a = num(it.a, idioma), b = num(it.b, idioma), total = num(it.a + it.b, idioma);
    pasos = [en ? 'The class midpoint is the middle of the interval: the mean of its two limits.' : 'La marca de clase es el punto medio del intervalo: la media de sus dos extremos.',
      `(${a} + ${b}) : 2 = ${total} : 2 = ${s.texto(idioma)}.`];
  } else if (it.ej === 3) {
    const dentro = enElIntervalo3(it);
    pasos = [en ? `The interval ${intervaloTexto(it, idioma)} includes ${num(it.a, idioma)} and leaves out ${num(it.b, idioma)}: a datum equal to ${num(it.b, idioma)} belongs to the next interval.`
      : `El intervalo ${intervaloTexto(it, idioma)} incluye el ${num(it.a, idioma)} y deja fuera el ${num(it.b, idioma)}: un dato igual a ${num(it.b, idioma)} es del intervalo siguiente.`,
    en ? `Data in the interval: ${E.listaDatos(dentro, idioma)}.` : `Datos del intervalo: ${E.listaDatos(dentro, idioma)}.`,
    en ? `There are ${s.texto(idioma)}.` : `Hay ${s.texto(idioma)}.`];
  } else {
    const r = s.r, t = s.t;
    if (it.tipo === 'resta') {
      const otras = t.filas.filter((_, k) => k !== it.fila).map(x => x.f);
      pasos = [en ? `The frequencies add up to the total: N = ${t.N}.` : `Las frecuencias suman el total: N = ${t.N}.`,
        en ? `The ones you can see add up to ${suma(otras, idioma)} = ${s.otros.num}.` : `Las que se ven suman ${suma(otras, idioma)} = ${s.otros.num}.`,
        `${t.N} − ${s.otros.num} = ${s.texto(idioma)}.`];
    } else if (it.tipo === 'por-h') {
      pasos = [en ? 'Since h = f : N, the frequency is f = h · N.' : 'Como h = f : N, la frecuencia es f = h · N.',
        `f = ${num(r.h, idioma)} · ${t.N} = ${s.texto(idioma)}.`];
    } else if (it.tipo === 'total') {
      pasos = [en ? 'Since h = f : N, the total is N = f : h.' : 'Como h = f : N, el total es N = f : h.',
        `N = ${r.f} : ${num(r.h, idioma)} = ${s.texto(idioma)}.`];
    } else if (it.tipo === 'resto') {
      const pct = it.col === 'pct', otras = t.filas.filter((_, k) => k !== it.fila).map(x => (pct ? x.pct : x.h));
      const sumaOtras = otras.reduce((a, b) => a.sumar(b), otras[0].restar(otras[0])).simplificar();
      const total = pct ? '100' : '1', u = pct ? `${NBSP}%` : '';
      pasos = [en ? `${pct ? 'The percentages' : 'The relative frequencies'} add up to ${total}${u}.` : `${pct ? 'Los porcentajes suman' : 'Las frecuencias relativas suman'} ${total}${u}.`,
        en ? `The ones you can see add up to ${otras.map(o => num(o, idioma)).join(' + ')} = ${num(sumaOtras, idioma)}.` : `Las que se ven suman ${otras.map(o => num(o, idioma)).join(' + ')} = ${num(sumaOtras, idioma)}.`,
        `${total} − ${num(sumaOtras, idioma)} = ${s.texto(idioma)}.`];
    } else {
      const ant = t.filas[it.fila - 1];
      pasos = [en ? 'Each cumulative frequency is the one above plus the frequency of its row, so f = Fᵢ − F of the row above.' : 'Cada acumulada es la de la fila de arriba más la frecuencia de su fila, así que f = Fᵢ − la F de la fila de arriba.',
        `f = ${r.F} − ${ant.F} = ${s.texto(idioma)}.`];
    }
  }
  return `${lista(pasos)}${solucionHtml(tt, s.texto(idioma))}`;
}

// --- Textos fijos ------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Recuento', 'Tally'), detalle: P('Frecuencia absoluta, relativa y porcentaje', 'Absolute and relative frequency, and percentage') },
    { nombre: P('Acumuladas', 'Cumulative frequency'), detalle: P('«Menos de», «o menos» y «más de»', '“Less than”, “or less” and “more than”') },
    { nombre: P('Intervalos y marca de clase', 'Class intervals and midpoint'), detalle: P('Marca de clase y datos de un intervalo', 'Class midpoint and data in an interval') },
    { nombre: P('La tabla con huecos', 'Fill the gaps'), detalle: P('Completar una casilla con las relaciones entre columnas', 'Fill in a cell using the relations between columns') },
  ],
  comunes: {
    tu_respuesta: P('Tu respuesta', 'Your answer'),
    tu_respuesta_fue: P('Has escrito', 'You wrote'),
    aviso: P('No se entiende lo escrito: escribe un número.', 'That is not clear: type a number.'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En una tabla de frecuencias, la <strong>frecuencia absoluta</strong> (f) de un valor es cuántas veces se repite. La <strong>frecuencia relativa</strong> (h) es f : N, donde N es el total de datos; y el <strong>porcentaje</strong> es h · 100.</p>
        ${ejemplo('De 20 alumnos, 7 tienen 1 hermano', 'f = 7 · N = 20 · h = 7 : 20 = 0,35 · porcentaje = 0,35 · 100 = 35 %', 'f = 7 · h = 0,35 · 35 %')}`,
      `<p>In a frequency table, the <strong>absolute frequency</strong> (f) of a value is how many times it appears. The <strong>relative frequency</strong> (h) is f : N, where N is the total number of data; and the <strong>percentage</strong> is h · 100.</p>
        ${ejemplo('Of 20 students, 7 have 1 brother or sister', 'f = 7 · N = 20 · h = 7 : 20 = 0.35 · percentage = 0.35 · 100 = 35%', 'f = 7 · h = 0.35 · 35%')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>frecuencia acumulada</strong> (F) de un valor es la suma de las frecuencias de ese valor y de todos los anteriores. Sirve para contestar «cuántos datos son menores que…». Ojo con lo que se incluye: «menos de 7» no cuenta los 7; «7 o menos» sí los cuenta; «más de 7» no los cuenta.</p>
        ${ejemplo('Notas: 5 sacó 3 alumnos, 6 sacó 4 y 7 sacó 2. ¿Cuántos sacaron menos de 7?', '3 + 4 = 7 (los de 7 no se cuentan)', '7 alumnos')}`,
      `<p>The <strong>cumulative frequency</strong> (F) of a value is the sum of the frequencies of that value and of all the ones before it. It answers “how many data are less than…”. Be careful about what is included: “less than 7” does not count the 7s; “7 or less” does count them; “more than 7” does not count them.</p>
        ${ejemplo('Marks: 3 students got 5, 4 got 6 and 2 got 7. How many got less than 7?', '3 + 4 = 7 (the 7s are not counted)', '7 students')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Cuando los datos se miden (estaturas, tiempos…), se <strong>agrupan en intervalos</strong> de la misma amplitud. El intervalo [150, 160) incluye el 150 y no incluye el 160: el 160 pertenece al intervalo siguiente. La <strong>marca de clase</strong> es el punto medio del intervalo: la media de sus dos extremos.</p>
        ${ejemplo('Marca de clase de [150, 160)', '(150 + 160) : 2 = 310 : 2 = 155', '155 cm')}`,
      `<p>When data are measured (heights, times…), they are <strong>grouped into intervals</strong> of the same width. The interval [150, 160) includes 150 and does not include 160: 160 belongs to the next interval. The <strong>class midpoint</strong> is the middle of the interval: the mean of its two limits.</p>
        ${ejemplo('Class midpoint of [150, 160)', '(150 + 160) : 2 = 310 : 2 = 155', '155 cm')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Las columnas de una tabla se relacionan: las frecuencias absolutas suman el total N; h = f : N, así que f = h · N y N = f : h; las frecuencias relativas suman 1 (los porcentajes, 100 %); y cada acumulada es la de arriba más la f de su fila. Con esas relaciones se deduce la casilla que falta.</p>
        ${ejemplo('N = 20 y las frecuencias que se ven son 7, 6 y 3. ¿Cuánto vale la que falta?', '7 + 6 + 3 = 16 · 20 − 16 = 4', '4')}`,
      `<p>The columns of a table are related: the absolute frequencies add up to the total N; h = f : N, so f = h · N and N = f : h; the relative frequencies add up to 1 (the percentages, to 100%); and each cumulative frequency is the one above plus the f of its row. With these relations you can work out the missing cell.</p>
        ${ejemplo('N = 20 and the frequencies you can see are 7, 6 and 3. What is the missing one?', '7 + 6 + 3 = 16 · 20 − 16 = 4', '4')}`,
    ),
  },
  pista: {
    'relativa-al-reves': P('La frecuencia relativa es f : N (los que son entre el total), no al revés.', 'The relative frequency is f : N (the ones that are out of the total), not the other way round.'),
    'absoluta-por-relativa': P('Eso es la frecuencia absoluta: falta dividirla entre N para tener la relativa.', 'That is the absolute frequency: divide it by N to get the relative one.'),
    'porcentaje-por-relativa': P('Eso es un porcentaje: la frecuencia relativa es f : N, sin multiplicar por 100.', 'That is a percentage: the relative frequency is f : N, without multiplying by 100.'),
    'relativa-por-porcentaje': P('Eso es la frecuencia relativa: para el porcentaje hay que multiplicar por 100.', 'That is the relative frequency: for the percentage you have to multiply by 100.'),
    'dice-el-valor': P('Eso es el valor de la variable, no cuántas veces se repite.', 'That is the value of the variable, not how many times it appears.'),
    'absoluta-por-porcentaje': P('Eso es cuántas veces sale, no el porcentaje: falta dividir entre N y multiplicar por 100.', 'That is how many times it appears, not the percentage: divide by N and multiply by 100.'),
    'relativa-por-absoluta': P('Eso es la frecuencia relativa; aquí se pide cuántas veces sale.', 'That is the relative frequency; here you are asked how many times it appears.'),
    'porcentaje-por-absoluta': P('Eso es un porcentaje; aquí se pide cuántas veces sale.', 'That is a percentage; here you are asked how many times it appears.'),
    'acumulada-sin-sumar': P('Has dado la frecuencia de ese valor; la acumulada suma también las de los valores anteriores.', 'You gave the frequency of that value; the cumulative one also adds those of the values before it.'),
    'menos-de-con-el-valor': P('«Menos de» no incluye el propio valor: no cuentes los que valen justo eso.', '“Less than” does not include the value itself: do not count those that are exactly that.'),
    'hasta-sin-el-valor': P('«O menos» sí incluye el propio valor: cuenta también los que valen justo eso.', '“Or less” does include the value itself: count those that are exactly that too.'),
    'mas-de-con-la-acumulada': P('Eso es cuántos hay hasta ese valor; «más de» son los que quedan por encima.', 'That is how many there are up to that value; “more than” are the ones left above it.'),
    'mas-de-contando-el-valor': P('«Más de» no incluye el propio valor: no cuentes los que valen justo eso.', '“More than” does not include the value itself: do not count those that are exactly that.'),
    'marca-extremo-inferior': P('La marca de clase no es el extremo de abajo, sino el punto medio del intervalo.', 'The class midpoint is not the lower limit but the middle of the interval.'),
    'marca-extremo-superior': P('La marca de clase no es el extremo de arriba, sino el punto medio del intervalo.', 'The class midpoint is not the upper limit but the middle of the interval.'),
    'marca-es-la-amplitud': P('Restar los extremos da la amplitud; la marca de clase es su media: se suman y se divide entre 2.', 'Subtracting the limits gives the width; the midpoint is their mean: add them and divide by 2.'),
    'marca-sin-dividir': P('Has sumado los extremos: falta dividir entre 2 para tener el punto medio.', 'You added the limits: divide by 2 to get the middle.'),
    'limite-en-el-de-abajo': P('El intervalo incluye su extremo de abajo y no el de arriba: un dato igual al extremo de arriba es del intervalo siguiente.', 'The interval includes its lower limit but not the upper one: a datum equal to the upper limit belongs to the next interval.'),
    'suma-de-los-otros': P('Eso es lo que suman las casillas que se ven: la que falta es lo que queda hasta el total.', 'That is what the visible cells add up to: the missing one is what is left up to the total.'),
    'total-por-hueco': P('Ese es el total de todas las casillas; el hueco es solo lo que falta para completarlo.', 'That is the total of all the cells; the gap is only what is missing to complete it.'),
    'f-es-h': P('Eso es la frecuencia relativa; la absoluta es h · N.', 'That is the relative frequency; the absolute one is h · N.'),
    'f-es-total-entre-h': P('Se multiplica, no se divide: f = h · N.', 'You multiply, not divide: f = h · N.'),
    'total-es-f-por-h': P('Como h = f : N, el total es N = f : h: se divide, no se multiplica.', 'Since h = f : N, the total is N = f : h: you divide, not multiply.'),
    'total-es-la-f': P('Esa es solo la frecuencia de una fila; el total se halla con N = f : h.', 'That is only the frequency of one row; the total comes from N = f : h.'),
    'f-es-la-acumulada': P('Eso es la acumulada; la frecuencia de la fila es la diferencia con la acumulada de arriba.', 'That is the cumulative frequency; the frequency of the row is the difference from the cumulative one above.'),
    'f-es-la-acumulada-anterior': P('Eso es la acumulada de la fila de arriba; hay que restarla a la de esta fila.', 'That is the cumulative frequency of the row above; subtract it from the one in this row.'),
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
