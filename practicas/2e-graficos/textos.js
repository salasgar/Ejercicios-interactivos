// Textos de «Gráficos estadísticos» de 2.º (ficha 48 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import * as E from '../_comun/estadistica.js';
import {
  ERRORES_USADOS, nombreError, solucion, num, nombreDe, figura1, figura2, figura3, figura5, tablaDe,
  evolucion4, correcta, etiqueta, ENGANOS_ID,
} from './logica.js';

const P = (es, en) => ({ es, en });
const NBSP = ' ';
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const figuraHtml = fig => `<div class="figura-estadistica">${fig.svg}</div>`;
const suma = (xs, idioma) => xs.map(x => num(x, idioma)).join(' + ');
const nombreX = (it, idioma) => (typeof it.x === 'number' ? num(it.x, idioma) : nombreDe(it.ctx, it.x, idioma));
const totalDe = it => it.pares.reduce((s, p) => s + p[p.length - 1], 0);
const variableDe = (ctx, idioma) => E.contexto(ctx).variable[idioma];
const REGISTRO = P('Los resultados están en este gráfico.', 'The results are in this chart.');

// --- Enunciados --------------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => {
  const en = idioma === 'en', N = totalDe(it), q = nombreX(it, idioma);
  const intro = problema(`${E.enunciado(it.ctx, N, idioma)} ${REGISTRO[idioma]}`);
  const fig = figuraHtml(figura1(it, idioma));
  if (it.tipo === 'sectores') {
    return intro + fig + pregunta(en ? `How many of the ${N} data are “${q}”?` : `¿Cuántos de los ${N} datos son «${q}»?`)
      + `<p class="forma-respuesta">${en ? 'Type a number.' : 'Escribe un número.'}</p>`;
  }
  return intro + fig + pregunta(en ? `What is the frequency of “${q}”? (How many times does it appear?)` : `¿Cuál es la frecuencia de «${q}»? (¿Cuántas veces sale?)`)
    + `<p class="forma-respuesta">${en ? 'Type a number.' : 'Escribe un número.'}</p>`;
};

export const enunciado2 = (it, idioma) => {
  const en = idioma === 'en', N = totalDe(it), q = nombreX(it, idioma);
  if (it.tipo === 'angulo') {
    const t = tablaDe(it);
    const filas = t.filas.map(r => `<tr><th scope="row">${nombreDe(it.ctx, typeof r.x === 'object' ? r.x.num / r.x.den : r.x, idioma)}</th><td>${r.f}</td></tr>`).join('');
    return problema(en ? `A pie chart is going to be drawn with the data of “${variableDe(it.ctx, idioma)}” (${N} data).` : `Se va a dibujar un diagrama de sectores con los datos de «${variableDe(it.ctx, idioma)}» (${N} datos).`)
      + `<table class="tabla-frec" aria-label="${en ? 'Frequency table' : 'Tabla de frecuencias'}"><thead><tr><th scope="col">xᵢ</th><th scope="col">fᵢ</th></tr></thead><tbody>${filas}</tbody></table>`
      + pregunta(en ? `How many degrees does the sector of “${q}” measure?` : `¿Cuántos grados mide el sector de «${q}»?`)
      + `<p class="forma-respuesta">${en ? 'Type the angle in degrees.' : 'Escribe el ángulo en grados.'}</p>`;
  }
  const dado = it.tipo === 'datos-angulo' ? P('Cada sector lleva su ángulo.', 'Each sector shows its angle.') : P('Cada sector lleva su porcentaje.', 'Each sector shows its percentage.');
  return problema(en ? `This pie chart shows the answers of ${N} students to “${variableDe(it.ctx, idioma)}”. ${dado.en}` : `Este diagrama de sectores recoge las respuestas de ${N} alumnos a «${variableDe(it.ctx, idioma)}». ${dado.es}`)
    + figuraHtml(figura2(it, idioma))
    + pregunta(en ? `How many of the ${N} students answered “${q}”?` : `¿Cuántos de los ${N} alumnos contestaron «${q}»?`)
    + `<p class="forma-respuesta">${en ? 'Type a number.' : 'Escribe un número.'}</p>`;
};

const limites3 = (it, idioma) => ({ a: num(it.pares[it.i][0], idioma), b: num(it.pares[it.i][1], idioma) });
export const enunciado3 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx), N = totalDe(it), { a, b } = limites3(it, idioma);
  const intro = problema(en ? `The histogram shows “${c.variable.en}” (in ${c.unidad}) of ${N} data.` : `El histograma recoge «${c.variable.es}» (en ${c.unidad}) de ${N} datos.`);
  const q = {
    barra: P(`¿Cuántos datos hay en el intervalo <strong>[${a}, ${b})</strong>?`, `How many data are in the interval <strong>[${a}, ${b})</strong>?`),
    desde: P(`¿Cuántos datos valen <strong>${a} ${c.unidad} o más</strong>?`, `How many data are <strong>${a} ${c.unidad} or more</strong>?`),
    hasta: P(`¿Cuántos datos son <strong>menores que ${b} ${c.unidad}</strong>?`, `How many data are <strong>less than ${b} ${c.unidad}</strong>?`),
  }[it.tipo];
  return intro + figuraHtml(figura3(it, idioma)) + pregunta(q[idioma])
    + `<p class="forma-respuesta">${en ? 'Type a number.' : 'Escribe un número.'}</p>`;
};

const TIPO_DATOS = {
  cualitativa: P('son categorías (palabras, no números)', 'they are categories (words, not numbers)'),
  discreta: P('son números enteros que se cuentan, con pocos valores distintos', 'they are whole numbers that are counted, with few different values'),
  continua: P('son medidas que se agrupan en intervalos', 'they are measurements grouped into intervals'),
};
const tipoDatos4 = it => {
  const t = E.contexto(it.ctx).tipo;
  return t === 'cualitativa' ? 'cualitativa' : t === 'continua' ? 'continua' : 'discreta';
};
export const enunciado4 = (it, idioma) => {
  const en = idioma === 'en';
  if (it.modo === 'evolucion') {
    const e = evolucion4(it);
    return problema(en ? `You want to show how ${e.frase.en} changes.` : `Quieres mostrar cómo cambia ${e.frase.es}.`)
      + pregunta(en ? 'Which chart is the best for this?' : '¿Qué gráfico es el más adecuado?');
  }
  const datos = problema(en ? `You have the data of “${variableDe(it.ctx, idioma)}”: ${TIPO_DATOS[tipoDatos4(it)].en}.` : `Tienes los datos de «${variableDe(it.ctx, idioma)}»: ${TIPO_DATOS[tipoDatos4(it)].es}.`);
  return datos + pregunta(it.modo === 'sirve'
    ? (en ? 'Which chart can you use to represent them?' : '¿Qué gráfico puedes usar para representarlos?')
    : (en ? 'Which of these charts is <strong>not</strong> suitable for them?' : '¿Cuál de estos gráficos <strong>no</strong> sirve para ellos?'));
};

export const enunciado5 = (it, idioma) => {
  const en = idioma === 'en';
  return problema(en ? 'This chart has one defect that can mislead the reader.' : 'Este gráfico tiene un defecto que puede engañar a quien lo lee.')
    + figuraHtml(figura5(it, idioma))
    + pregunta(en ? 'What is wrong with it?' : '¿Qué le pasa?');
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

// --- Explicaciones ------------------------------------------------------------------------------------------------

const SIRVE = {
  barras: P('el diagrama de barras sirve para comparar categorías o valores sueltos', 'the bar chart is for comparing categories or single values'),
  sectores: P('el diagrama de sectores sirve para ver cómo se reparte un total entre categorías', 'the pie chart is for seeing how a total is shared among categories'),
  poligono: P('el polígono de frecuencias sirve para ver la forma de los datos numéricos', 'the frequency polygon is for seeing the shape of numerical data'),
  histograma: P('el histograma sirve para datos medidos y agrupados en intervalos', 'the histogram is for measured data grouped into intervals'),
  lineas: P('el gráfico de líneas sirve para ver cómo cambia algo con el tiempo', 'the line graph is for seeing how something changes over time'),
};

export function explica(it, { tt, idioma }) {
  const en = idioma === 'en', s = solucion(it);
  let pasos;
  if (it.ej === 1) {
    const q = nombreX(it, idioma);
    pasos = it.tipo === 'sectores'
      ? [en ? `Read the percentage of the sector “${q}”: ${num(s.pct, idioma)}${NBSP}%.` : `Lee el porcentaje del sector «${q}»: ${num(s.pct, idioma)}${NBSP}%.`,
        en ? `The total is N = ${s.N}, so f = ${num(s.pct, idioma)} : 100 · ${s.N} = ${s.texto(idioma)}.` : `El total es N = ${s.N}, así que f = ${num(s.pct, idioma)} : 100 · ${s.N} = ${s.texto(idioma)}.`]
      : [en ? `Find “${q}” on the horizontal axis.` : `Busca «${q}» en el eje horizontal.`,
        en ? `Go up to the bar (or the point) and read its height on the vertical axis: ${s.texto(idioma)}.` : `Sube hasta la barra (o el punto) y lee su altura en el eje vertical: ${s.texto(idioma)}.`];
  } else if (it.ej === 2) {
    const q = nombreX(it, idioma);
    if (it.tipo === 'angulo') {
      pasos = [en ? 'The full circle is 360° and it is shared out among all the data.' : 'La circunferencia entera son 360° y se reparte entre todos los datos.',
        en ? `Angle = f · 360° : N = ${s.r.f} · 360° : ${s.N} = ${s.texto(idioma)}.` : `Ángulo = f · 360° : N = ${s.r.f} · 360° : ${s.N} = ${s.texto(idioma)}.`];
    } else if (it.tipo === 'datos-angulo') {
      pasos = [en ? `The sector of “${q}” measures ${num(s.angulo, idioma)}° out of 360°.` : `El sector de «${q}» mide ${num(s.angulo, idioma)}° de 360°.`,
        en ? `f = ${num(s.angulo, idioma)} : 360 · ${s.N} = ${s.texto(idioma)}.` : `f = ${num(s.angulo, idioma)} : 360 · ${s.N} = ${s.texto(idioma)}.`];
    } else {
      pasos = [en ? `The sector of “${q}” is ${num(s.r.pct, idioma)}${NBSP}% of the total.` : `El sector de «${q}» es el ${num(s.r.pct, idioma)}${NBSP}% del total.`,
        en ? `f = ${num(s.r.pct, idioma)} : 100 · ${s.N} = ${s.texto(idioma)}.` : `f = ${num(s.r.pct, idioma)} : 100 · ${s.N} = ${s.texto(idioma)}.`];
    }
  } else if (it.ej === 3) {
    const { a, b } = limites3(it, idioma);
    const fs = s.fs.map(f => num(f, idioma));
    if (it.tipo === 'barra') {
      pasos = [en ? `Find the bar that starts at ${a} and ends at ${b}.` : `Busca la barra que empieza en ${a} y acaba en ${b}.`,
        en ? `Read its height: ${s.texto(idioma)}.` : `Lee su altura: ${s.texto(idioma)}.`];
    } else if (it.tipo === 'desde') {
      pasos = [en ? `“${a} or more” includes the bar that starts at ${a} and all the bars to its right.` : `«${a} o más» incluye la barra que empieza en ${a} y todas las de su derecha.`,
        `${fs.slice(it.i).join(' + ')} = ${s.texto(idioma)}.`];
    } else {
      pasos = [en ? `“Less than ${b}” includes the bar that ends at ${b} and all the bars to its left.` : `«Menos de ${b}» incluye la barra que acaba en ${b} y todas las de su izquierda.`,
        `${fs.slice(0, it.i + 1).join(' + ')} = ${s.texto(idioma)}.`];
    }
  } else if (it.ej === 4) {
    const buena = it.correcta;
    if (it.modo === 'evolucion') {
      pasos = [en ? 'It is a quantity that changes over time: what matters is how it goes up and down.' : 'Es una cantidad que cambia con el tiempo: importa cómo sube y baja.',
        `${SIRVE.lineas[idioma][0].toUpperCase()}${SIRVE.lineas[idioma].slice(1)}.`];
    } else if (it.modo === 'sirve') {
      pasos = [en ? `The data ${TIPO_DATOS.cualitativa.en.replace(/^they /, '')}.` : `Los datos ${TIPO_DATOS.cualitativa.es}.`,
        `${SIRVE[buena][idioma][0].toUpperCase()}${SIRVE[buena][idioma].slice(1)}.`];
    } else {
      const tipo = tipoDatos4(it);
      pasos = [en ? `The data ${TIPO_DATOS[tipo].en.replace(/^they /, '')}.` : `Los datos ${TIPO_DATOS[tipo].es}.`,
        `${SIRVE[buena][idioma][0].toUpperCase()}${SIRVE[buena][idioma].slice(1)}: ${en ? 'it does not fit these data.' : 'no encaja con estos datos.'}`];
    }
  } else {
    const e = E.ENGANOS[it.engano];
    pasos = [en ? `Look at the chart: ${e.nombre.en}.` : `Fíjate en el gráfico: ${e.nombre.es}.`, e.explicacion[idioma]];
  }
  return `${lista(pasos)}${solucionHtml(tt, s.texto(idioma))}`;
}

// --- Textos fijos --------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Lee el gráfico', 'Read the chart'), detalle: P('Barras, polígono o sectores', 'Bars, polygon or pie chart') },
    { nombre: P('El ángulo de un sector', 'The angle of a sector'), detalle: P('De los datos al ángulo y al revés', 'From the data to the angle and back') },
    { nombre: P('Lee el histograma', 'Read the histogram'), detalle: P('Una barra, «o más» y «menos de»', 'One bar, “or more” and “less than”') },
    { nombre: P('¿Qué gráfico uso?', 'Which chart do I use?'), detalle: P('Elegir el gráfico adecuado', 'Choosing the right chart') },
    { nombre: P('Gráficos que engañan', 'Misleading charts'), detalle: P('Reconocer el defecto', 'Spotting the defect') },
  ],
  comunes: {
    tu_respuesta: P('Tu respuesta', 'Your answer'),
    tu_respuesta_fue: P('Has escrito', 'You wrote'),
    tu_eleccion: P('Tú has elegido', 'You chose'),
    aviso: P('No se entiende lo escrito: escribe un número.', 'That is not clear: type a number.'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En un <strong>diagrama de barras</strong> (y en un polígono de frecuencias) la <strong>altura</strong> es la frecuencia: sube desde el eje horizontal hasta la barra y lee el número en el eje vertical. En un <strong>diagrama de sectores</strong> cada sector es una parte del total: el porcentaje de un sector, aplicado al total, da cuántos datos son.</p>
        ${ejemplo('Un sector marca 25 % y hay 20 datos en total', '25 : 100 · 20 = 5', '5 datos')}`,
      `<p>In a <strong>bar chart</strong> (and in a frequency polygon) the <strong>height</strong> is the frequency: go up from the horizontal axis to the bar and read the number on the vertical axis. In a <strong>pie chart</strong> each sector is a part of the total: the percentage of a sector, applied to the total, gives how many data it is.</p>
        ${ejemplo('A sector shows 25% and there are 20 data in total', '25 : 100 · 20 = 5', '5 data')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En un diagrama de sectores, la circunferencia entera (<strong>360°</strong>) se reparte entre todos los datos. El ángulo de un sector es <strong>f · 360° : N</strong>. Al revés, si conoces el ángulo, los datos del sector son ángulo : 360 · N.</p>
        ${ejemplo('De 20 alumnos, 5 eligen natación. ¿Cuánto mide su sector?', '5 · 360° : 20 = 1 800° : 20 = 90°', '90°')}`,
      `<p>In a pie chart, the whole circle (<strong>360°</strong>) is shared out among all the data. The angle of a sector is <strong>f · 360° : N</strong>. The other way round, if you know the angle, the data in the sector are angle : 360 · N.</p>
        ${ejemplo('Of 20 students, 5 choose swimming. How big is its sector?', '5 · 360° : 20 = 1,800° : 20 = 90°', '90°')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En un <strong>histograma</strong> las barras van pegadas y cada una es un intervalo [a, b) (incluye a y no incluye b). La altura es la frecuencia. «<strong>a o más</strong>» suma la barra que empieza en a y todas las de su derecha; «<strong>menos de b</strong>» suma la barra que acaba en b y todas las de su izquierda.</p>
        ${ejemplo('Barras [150, 160), [160, 170) y [170, 180) con 4, 7 y 3 datos. ¿Cuántos miden menos de 170?', '4 + 7 = 11', '11 datos')}`,
      `<p>In a <strong>histogram</strong> the bars touch each other and each one is an interval [a, b) (it includes a and does not include b). The height is the frequency. “<strong>a or more</strong>” adds the bar that starts at a and all the bars to its right; “<strong>less than b</strong>” adds the bar that ends at b and all the bars to its left.</p>
        ${ejemplo('Bars [150, 160), [160, 170) and [170, 180) with 4, 7 and 3 data. How many are less than 170?', '4 + 7 = 11', '11 data')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Cada gráfico sirve para un tipo de datos: el <strong>diagrama de barras</strong> para categorías o pocos valores enteros; el <strong>diagrama de sectores</strong> para repartir un total entre categorías; el <strong>histograma</strong> para datos medidos agrupados en intervalos; el <strong>polígono de frecuencias</strong> para ver la forma de datos numéricos; y el <strong>gráfico de líneas</strong> para ver cómo cambia algo con el tiempo.</p>
        ${ejemplo('Quieres mostrar la temperatura de cada mes del año', 'Cambia con el tiempo', 'Gráfico de líneas')}`,
      `<p>Each chart fits one kind of data: the <strong>bar chart</strong> for categories or a few whole values; the <strong>pie chart</strong> for sharing a total among categories; the <strong>histogram</strong> for measured data grouped into intervals; the <strong>frequency polygon</strong> for seeing the shape of numerical data; and the <strong>line graph</strong> for seeing how something changes over time.</p>
        ${ejemplo('You want to show the temperature in each month of the year', 'It changes over time', 'Line graph')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Un gráfico puede <strong>engañar</strong> sin tener datos falsos. Fíjate en cuatro trucos: un <strong>eje que no empieza en 0</strong> (las barras parecen muy distintas), unas <strong>marcas del eje que no van de igual en igual</strong>, <strong>barras de distinto ancho</strong> (la más ancha parece más importante) y un diagrama de sectores cuyos <strong>porcentajes no suman 100 %</strong>.</p>
        ${ejemplo('Un eje vertical que empieza en 40 y no en 0', 'Las barras parecen muy distintas aunque casi sean iguales', 'El eje no empieza en 0')}`,
      `<p>A chart can <strong>mislead</strong> even with true data. Watch for four tricks: an <strong>axis that does not start at 0</strong> (the bars look very different), <strong>axis marks that are not evenly spaced</strong>, <strong>bars of different widths</strong> (the widest looks more important) and a pie chart whose <strong>percentages do not add up to 100%</strong>.</p>
        ${ejemplo('A vertical axis that starts at 40 and not at 0', 'The bars look very different although they are almost equal', 'The axis does not start at 0')}`,
    ),
  },
  pista: {
    'lee-el-de-al-lado': P('Has leído la barra, el punto o el sector de al lado: mira bien cuál es el que se pide.', 'You read the neighbouring bar, point or sector: check which one is asked for.'),
    'dice-el-valor': P('Eso es el valor de la variable (lo que hay en el eje horizontal), no su frecuencia.', 'That is the value of the variable (on the horizontal axis), not its frequency.'),
    'total-de-datos': P('Ese es el total de datos; se pide solo lo que corresponde a lo que se señala.', 'That is the total number of data; only the part that is pointed out is asked for.'),
    'da-los-datos-no-el-porcentaje': P('Eso es el porcentaje del sector; para saber cuántos datos son hay que aplicarlo al total.', 'That is the percentage of the sector; to get how many data it is, apply it to the total.'),
    'angulo-es-el-porcentaje': P('Eso es el porcentaje; el ángulo es f · 360° : N.', 'That is the percentage; the angle is f · 360° : N.'),
    'angulo-es-la-frecuencia': P('Eso es la frecuencia: falta multiplicar por 360° y dividir entre N.', 'That is the frequency: multiply by 360° and divide by N.'),
    'angulo-sobre-180': P('La circunferencia entera son 360°, no 180°.', 'The whole circle is 360°, not 180°.'),
    'angulo-por-numero': P('Eso es el ángulo del sector; se piden los datos: ángulo : 360 · N.', 'That is the angle of the sector; the data are asked for: angle : 360 · N.'),
    'porcentaje-por-numero': P('Eso es el porcentaje del sector; se piden los datos: porcentaje : 100 · N.', 'That is the percentage of the sector; the data are asked for: percentage : 100 · N.'),
    'solo-una-barra': P('Has contado una sola barra; faltan las demás que entran en lo que se pide.', 'You counted only one bar; the other bars that are included are missing.'),
    'sin-la-barra-del-limite': P('«O más» incluye la barra que empieza en ese valor: no la dejes fuera.', '“Or more” includes the bar that starts at that value: do not leave it out.'),
    'con-la-barra-de-mas': P('«Menos de» no llega a la barra siguiente: la que empieza en ese valor ya no cuenta.', '“Less than” does not reach the next bar: the one starting at that value is not counted.'),
    'barras-en-vez-de-datos': P('Has contado barras; la altura de cada barra dice cuántos datos son.', 'You counted bars; the height of each bar says how many data it holds.'),
    ...Object.fromEntries(['barras', 'poligono', 'sectores', 'histograma', 'lineas'].flatMap(g => [
      [`no-vale-${g}`, P('Ese gráfico no encaja con este tipo de datos.', 'That chart does not fit this kind of data.')],
      [`si-vale-${g}`, P('Ese gráfico sí sirve para estos datos; se pregunta por el que no sirve.', 'That chart does suit these data; the one that does not is asked for.')],
    ])),
    ...Object.fromEntries(ENGANOS_ID.map(id => [`elige-${id}`, P('Ese no es el defecto de este gráfico: mira con calma el eje, las marcas, las barras y los porcentajes.', 'That is not the defect of this chart: look carefully at the axis, the marks, the bars and the percentages.')])),
    'otro-error': P('Revisa la lectura del gráfico paso a paso.', 'Check how you read the chart, step by step.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDeError = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;
export { correcta, etiqueta };

export function feedback(suya, explicacion, { tt }, error = null, eleccion = false) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta_fue)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
