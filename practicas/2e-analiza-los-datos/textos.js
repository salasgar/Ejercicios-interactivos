// Textos de «Analiza los datos» de 2.º (ficha 50 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import { Fraccion } from '../_comun/fracciones.js';
import * as E from '../_comun/estadistica.js';
import {
  ERRORES_USADOS, nombreError, solucion, num, etiqueta, correctaDe, opcionesDe, datosConHueco, mediaItem1, cambioDe,
  hojaDe, formulaDe, resultadoHoja, preguntaDeItem, afirmacionesDe, textoPregunta, NOMBRES_GRUPOS,
} from './logica.js';

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const figuraHtml = fig => `<div class="figura-estadistica">${fig.svg}</div>`;
const lineaDatos = (xs, idioma) => `<p class="datos-lista">${xs.join(idioma === 'es' && xs.some(x => String(x).includes(',')) ? '; ' : ', ')}</p>`;
const aprox = (v, idioma) => (E.esDecimalCorto(v) ? num(v, idioma) : `${num(v, idioma)} ≈ ${num(new Fraccion(Math.round(v.num / v.den * 100), 100).simplificar(), idioma)}`);
const nums = (xs, idioma) => xs.map(x => num(x, idioma));

function tablaHtml(cabeceras, filas, etiqueta) {
  const fila = celdas => `<tr>${celdas.map((c, i) => `<${i === 0 ? 'th scope="row"' : 'td'}>${c}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`;
  return `<table class="tabla-frec" aria-label="${etiqueta}"><thead><tr>${cabeceras.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${filas.map(fila).join('')}</tbody></table>`;
}
const tablaDe = (datos, idioma, ctx) => {
  const t = E.tablaFrecuencias(datos.map(x => (typeof x === 'number' ? F(x) : x)));
  const en = idioma === 'en';
  return { t, html: tablaHtml(['xᵢ', 'fᵢ'], t.filas.map(r => [ctx && typeof r.x === 'string' ? E.nombreValor(ctx, r.x, idioma) : num(r.x, idioma), String(r.f)]), en ? 'Frequency table' : 'Tabla de frecuencias') };
};

// --- Ej. 1 ---------------------------------------------------------------------------------------------------

const INTRO1 = {
  notas: n => P(`Nora ha hecho ${n} exámenes de mates y estas son sus notas:`, `Nora took ${n} maths tests and these are her marks:`),
  goles: n => P(`Estos son los goles que marcó un equipo en sus últimos ${n} partidos:`, `These are the goals a team scored in its last ${n} matches:`),
  libros: n => P(`Iker anotó los libros que leyó en cada uno de ${n} meses:`, `Iker wrote down the books he read in each of ${n} months:`),
  'dias-deporte': n => P(`Vera anotó los días de deporte que hizo cada semana durante ${n} semanas:`, `Vera noted the days of sport she did each week for ${n} weeks:`),
};
export const enunciado1 = (it, idioma) => {
  const en = idioma === 'en', n = it.datos.length, m = num(mediaItem1(it), idioma);
  const intro = problema(INTRO1[it.ctx](n)[idioma]);
  if (it.modo === 'falta') {
    const xs = datosConHueco(it).map(d => (d === null ? '?' : num(d, idioma)));
    return intro + lineaDatos(xs, idioma)
      + `<p class="problema">${en ? `The mean of the ${n} data is ${m}.` : `La media de los ${n} datos es ${m}.`}</p>`
      + pregunta(en ? 'How much is the missing datum (?)' : '¿Cuánto vale el dato que falta (?)?');
  }
  const accion = it.accion === 'anadir'
    ? (en ? `Now one more datum is added: ${num(it.x, idioma)}.` : `Ahora se añade un dato más: ${num(it.x, idioma)}.`)
    : (en ? `Now the datum ${num(it.x, idioma)} is taken out.` : `Ahora se quita el dato ${num(it.x, idioma)}.`);
  return intro + lineaDatos(nums(it.datos, idioma), idioma)
    + `<p class="problema">${en ? `Their mean is ${m}.` : `Su media es ${m}.`} ${accion}</p>`
    + pregunta(en ? 'What happens to the mean?' : '¿Qué pasa con la media?');
};

// --- Ej. 2 ---------------------------------------------------------------------------------------------------

export const enunciado2 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx);
  const q = pregunta(en ? `Which average represents “${c.variable.en}” best?` : `¿Qué medida representa mejor «${c.variable.es}»?`);
  if (it.modo === 'atipico') return problema(E.enunciado(it.ctx, it.datos.length, idioma)) + lineaDatos(nums(it.datos, idioma), idioma) + q;
  return problema(E.enunciado(it.ctx, it.datos.length, idioma)) + tablaDe(it.datos, idioma, it.ctx).html + q;
};

// --- Ej. 3 ---------------------------------------------------------------------------------------------------

export const enunciado3 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx), { celdas } = hojaDe(it, idioma);
  const intro = problema(en ? `A spreadsheet has these data: “${c.variable.en}”.` : `Una hoja de cálculo tiene estos datos: «${c.variable.es}».`);
  if (it.modo === 'funcion') {
    const q = preguntaDeItem(it).texto[idioma].replace('{x}', String(it.criterio));
    return intro + figuraHtml(E.hojaCalculo({ celdas, idioma })) + problema(`«${q}»`)
      + pregunta(en ? 'Which spreadsheet function answers that question?' : '¿Qué función de la hoja de cálculo responde a esa pregunta?');
  }
  return intro + figuraHtml(E.hojaCalculo({ celdas, formula: formulaDe(it, idioma), idioma }))
    + pregunta(en ? 'Which question does that formula answer?' : '¿Qué pregunta responde esa fórmula?');
};

// --- Ej. 4 ---------------------------------------------------------------------------------------------------

export const enunciado4 = (it, idioma) => {
  const en = idioma === 'en', c = E.contexto(it.ctx);
  if (it.modo === 'tabla') {
    const { t, html } = tablaDe(it.datos, idioma, it.ctx);
    return problema(E.enunciado(it.ctx, t.N, idioma)) + html + pregunta(en ? 'Which conclusion follows from the data?' : '¿Qué conclusión se sigue de los datos?');
  }
  const [A, B] = NOMBRES_GRUPOS[it.ctx], ta = tablaDe(it.datosA, idioma), tb = tablaDe(it.datosB, idioma);
  const cap = (t, n) => `<p class="leyenda-tabla"><strong>${n[idioma]}</strong> · N = ${t.t.N}</p>`;
  return problema(en ? `The same data, “${c.variable.en}”, are collected for ${A.en} and ${B.en}.` : `Se recogen los mismos datos, «${c.variable.es}», en ${A.es} y en ${B.es}.`)
    + cap(ta, A) + ta.html + cap(tb, B) + tb.html
    + pregunta(en ? 'Which conclusion follows from the data?' : '¿Qué conclusión se sigue de los datos?');
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

// --- Explicaciones ---------------------------------------------------------------------------------------------

const filaDe = (tabla, parte) => tabla.filas.find(r => String(r.x.clave?.() ?? r.x) === parte);

/** Lo que hay que mirar en los datos para decidir una conclusión (sin decir si es verdadera). */
function hecho(it, clave, idioma) {
  const en = idioma === 'en', tabla = it.modo === 'tabla' ? E.tablaFrecuencias(it.datos.map(x => F(x))) : null;
  const [k, a, b] = clave.split(':');
  if (it.modo === 'grupos') {
    const ta = E.tablaFrecuencias(it.datosA.map(x => F(x))), tb = E.tablaFrecuencias(it.datosB.map(x => F(x)));
    const [A, B] = NOMBRES_GRUPOS[it.ctx];
    const f = { media: E.media, mediana: E.mediana, rango: E.rango }[k];
    const nm = { media: P('media', 'mean'), mediana: P('mediana', 'median'), rango: P('rango', 'range') }[k][idioma];
    // Con mayúscula: va al principio de un paso o detrás de «es falsa.» (tarea 83).
    return `${nm[0].toUpperCase()}${nm.slice(1)}: ${A[idioma]} = ${aprox(f(ta).valor, idioma)}, ${B[idioma]} = ${aprox(f(tb).valor, idioma)}.`;
  }
  const N = tabla.N;
  if (k === 'moda') return en ? `The biggest frequency is ${Math.max(...tabla.filas.map(r => r.f))}: ${tabla.filas.filter(r => r.f === Math.max(...tabla.filas.map(x => x.f))).map(r => num(r.x, idioma)).join(', ')} is the mode.` : `La mayor frecuencia es ${Math.max(...tabla.filas.map(r => r.f))}: la moda es ${tabla.filas.filter(r => r.f === Math.max(...tabla.filas.map(x => x.f))).map(r => num(r.x, idioma)).join(', ')}.`;
  if (k === 'pct') {
    const r = filaDe(tabla, a);
    return `${r.f} : ${N} · 100 = ${num(r.pct, idioma)} % (${en ? 'value' : 'valor'} ${num(r.x, idioma)}).`;
  }
  if (k === 'mitad') {
    const r = filaDe(tabla, a), c = N - E.acumuladaHasta(tabla, r.x, { estricto: true });
    return en ? `Data equal to ${num(r.x, idioma)} or more: ${c} out of ${N}; half of ${N} is ${num(F(N, 2), idioma)}.` : `Datos que valen ${num(r.x, idioma)} o más: ${c} de ${N}; la mitad de ${N} es ${num(F(N, 2), idioma)}.`;
  }
  if (k.startsWith('media>')) {
    // Los dos pasos, separados («… = 88; x̄ = 88 : 26 = 44/13 ≈ 3,38»: se leía «= 88 x̄ = …»), y la media en decimal para
    // compararla con el número de la frase (tarea 83).
    const m = E.media(tabla), a = aprox(m.valor, idioma);
    const pasos = m.pasos.map(p => p[idioma]).reduce((t, p) => (t ? `${t}${/[.:]$/.test(t) ? ' ' : '; '}${p}` : p), '');
    return `${pasos}${a.includes('≈') ? ` ${a.slice(a.indexOf('≈'))}` : ''}`;
  }
  if (k === 'mediana') return E.mediana(tabla).pasos.map(p => p[idioma]).join(' ');
  if (k.startsWith('ninguno>')) {
    const mayor = tabla.filas.filter(r => r.f > 0).map(r => r.x).reduce((p, q) => (q.num * p.den > p.num * q.den ? q : p));
    return en ? `The greatest datum is ${num(mayor, idioma)}.` : `El dato mayor es ${num(mayor, idioma)}.`;
  }
  return '';
}
const textoDeClave = (it, clave, idioma) => afirmacionesDe(it).find(a => a.clave === clave).texto[idioma];
// Dentro de unas comillas, sin el punto final de la frase («Por tanto, «La moda es 2» se sigue…»; tarea 83).
const citaDeClave = (it, clave, idioma) => textoDeClave(it, clave, idioma).replace(/\.$/, '');

export function explica(it, { tt, idioma }, elegida = null) {
  const en = idioma === 'en', s = solucion(it);
  let pasos;
  if (it.ej === 1 && it.modo === 'falta') pasos = s.medida.pasos.map(p => p[idioma]);
  else if (it.ej === 1) {
    const c = cambioDe(it), m = mediaItem1(it), x = it.x, nx = num(x, idioma), nm = num(m, idioma);
    const rel = c.cambio === 'igual' ? 'igual' : ((c.cambio === 'sube') === (it.accion === 'anadir') ? 'mayor' : 'menor');
    pasos = [
      en ? `The mean is ${nm} and the datum is ${nx}, which is ${{ mayor: 'greater than', menor: 'less than', igual: 'equal to' }[rel]} the mean.`
        : `La media es ${nm} y el dato es ${nx}, que es ${{ mayor: 'mayor que', menor: 'menor que', igual: 'igual que' }[rel]} la media.`,
      it.accion === 'anadir'
        ? (en ? 'Adding a datum above the mean raises it, below lowers it, equal leaves it unchanged.' : 'Añadir un dato mayor que la media la sube, menor la baja, igual la deja como está.')
        : (en ? 'Taking out a datum above the mean lowers it, below raises it, equal leaves it unchanged.' : 'Quitar un dato mayor que la media la baja, menor la sube, igual la deja como está.'),
      en ? `Check: the new mean is ${aprox(c.valor, idioma)} (before, ${nm}).` : `Comprobación: la media nueva es ${aprox(c.valor, idioma)} (antes, ${nm}).`,
    ];
  } else if (it.ej === 2) {
    if (it.modo === 'atipico') {
      const d = it.datos.map(x => F(x)), at = E.datoAtipico(d)[0], med = E.mediana(d).valor, mediaV = E.media(d).valor;
      pasos = [
        en ? `One datum is very far from the rest: ${num(at, idioma)}.` : `Un dato está muy lejos de los demás: ${num(at, idioma)}.`,
        en ? `It drags the mean towards it: the mean is ${aprox(mediaV, idioma)}. The median is ${num(med, idioma)}, in the middle of the group.` : `Arrastra la media hacia él: la media es ${aprox(mediaV, idioma)}. La mediana es ${num(med, idioma)}, en medio del grupo.`,
        en ? 'No value is repeated, so there is no mode.' : 'Ningún valor se repite, así que no hay moda.',
      ];
    } else {
      pasos = [
        en ? 'The data are words (categories): they cannot be added or put in numerical order.' : 'Los datos son palabras (categorías): no se pueden sumar ni ordenar como números.',
        en ? 'So there is no mean or median. The mode, the category that appears most often, does exist.' : 'Así que no hay media ni mediana. La moda, la categoría que más se repite, sí existe.',
      ];
    }
  } else if (it.ej === 3) {
    const p = preguntaDeItem(it), fn = E.FUNCIONES_HOJA[p.funcion], f = formulaDe(it, idioma), r = resultadoHoja(it, idioma);
    const sentido = { promedio: P('calcula la media', 'calculates the mean'), mediana: P('da el dato central', 'gives the middle datum'), moda: P('da el valor que más se repite', 'gives the value that appears most often'), contarSi: P('cuenta los datos que cumplen una condición', 'counts the data that meet a condition') }[p.funcion][idioma];
    pasos = [
      en ? `${fn[idioma]} ${sentido}.` : `${fn[idioma]} ${sentido}.`,
      it.modo === 'funcion' ? (en ? `The question “${preguntaDeItem(it).texto.en.replace('{x}', String(it.criterio))}” is answered with ${f}.` : `La pregunta «${preguntaDeItem(it).texto.es.replace('{x}', String(it.criterio))}» se responde con ${f}.`)
        : (en ? `${f} answers “${textoPregunta(it, p.funcion, 'en')}”.` : `${f} responde a «${textoPregunta(it, p.funcion, 'es')}».`),
      en ? `In this sheet it gives ${num(r, idioma)}.` : `En esta hoja da ${num(r, idioma)}.`,
    ];
  } else {
    const buena = it.correcta;
    pasos = [`${hecho(it, buena, idioma)}`, en ? `So “${citaDeClave(it, buena, idioma)}” follows from the data.` : `Por tanto, «${citaDeClave(it, buena, idioma)}» se sigue de los datos.`];
    if (elegida !== null && opcionesDe(it)[elegida] !== buena) {
      const c = opcionesDe(it)[elegida];
      pasos.push(en ? `The one you chose, “${citaDeClave(it, c, idioma)}”, is false. ${hecho(it, c, idioma)}` : `La que has elegido, «${citaDeClave(it, c, idioma)}», es falsa. ${hecho(it, c, idioma)}`);
    }
  }
  return `${lista(pasos.filter(Boolean))}${solucionHtml(tt, s.texto(idioma))}`;
}

// --- Textos fijos ------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('El dato que falta', 'The missing value'), detalle: P('Hallarlo con la media, o prever cómo cambia la media', 'Find it from the mean, or predict how the mean changes') },
    { nombre: P('¿Qué medida representa mejor?', 'Which average is best?'), detalle: P('Con un dato atípico o con datos que son palabras', 'With an outlier or with data that are words') },
    { nombre: P('Con hoja de cálculo', 'With a spreadsheet'), detalle: P('PROMEDIO, MEDIANA, MODA y CONTAR.SI', 'AVERAGE, MEDIAN, MODE and COUNTIF') },
    { nombre: P('Conclusiones', 'Conclusions'), detalle: P('Lo que se sigue de una tabla o de dos grupos', 'What follows from a table or from two groups') },
  ],
  comunes: {
    tu_respuesta: P('Tu respuesta', 'Your answer'),
    tu_respuesta_fue: P('Has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    aviso: P('No se entiende lo escrito: escribe un número.', 'That is not clear: type a number.'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>Si conoces la <strong>media</strong> de n datos, sabes cuánto suman todos: <strong>media · n</strong>. El dato que falta es esa suma menos los datos que conoces. Y para prever cómo cambia la media: un dato <strong>mayor</strong> que la media, al añadirlo, la <strong>sube</strong>; uno menor, la baja; uno igual, la deja como está. Al quitarlo pasa lo contrario.</p>
        ${ejemplo('Media de 4 datos = 6; conocemos 5, 7 y 8', '6 · 4 = 24 · 5 + 7 + 8 = 20 · 24 − 20 = 4', 'Falta el 4')}`,
      `<p>If you know the <strong>mean</strong> of n data, you know what they add up to: <strong>mean · n</strong>. The missing datum is that total minus the data you know. To predict how the mean changes: a datum <strong>greater</strong> than the mean, when added, <strong>raises</strong> it; a smaller one lowers it; an equal one leaves it unchanged. Taking it out does the opposite.</p>
        ${ejemplo('Mean of 4 data = 6; we know 5, 7 and 8', '6 · 4 = 24 · 5 + 7 + 8 = 20 · 24 − 20 = 4', 'The missing datum is 4')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>media</strong> se deja arrastrar por un <strong>dato atípico</strong> (muy lejos de los demás); la <strong>mediana</strong>, no. Si ningún valor se repite, no hay moda. Cuando los datos son <strong>palabras</strong> (deporte favorito, color…), no hay media ni mediana: solo la <strong>moda</strong>.</p>
        ${ejemplo('Tiempos: 5, 8, 8, 9, 50', 'La media (16) queda lejos del grupo; la mediana (8) está en él', 'Mejor la mediana')}`,
      `<p>The <strong>mean</strong> is pulled by an <strong>outlier</strong> (a datum far from the rest); the <strong>median</strong> is not. If no value is repeated, there is no mode. When the data are <strong>words</strong> (favourite sport, colour…), there is no mean or median: only the <strong>mode</strong>.</p>
        ${ejemplo('Times: 5, 8, 8, 9, 50', 'The mean (16) is far from the group; the median (8) is in it', 'The median is better')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En una hoja de cálculo, cada pregunta sobre unos datos tiene su función: <strong>PROMEDIO</strong> (la media), <strong>MEDIANA</strong> (el dato central), <strong>MODA</strong> (el valor que más se repite) y <strong>CONTAR.SI</strong> (cuántos datos cumplen una condición). Se escriben con un rango de celdas: <strong>=PROMEDIO(A2:A11)</strong>.</p>
        ${ejemplo('«¿Cuántos datos valen 2?»', '=CONTAR.SI(A2:A11;2) cuenta las celdas que valen 2', 'CONTAR.SI')}`,
      `<p>In a spreadsheet, each question about some data has its function: <strong>AVERAGE</strong> (the mean), <strong>MEDIAN</strong> (the middle datum), <strong>MODE</strong> (the value that appears most often) and <strong>COUNTIF</strong> (how many data meet a condition). They are written with a range of cells: <strong>=AVERAGE(A2:A11)</strong>.</p>
        ${ejemplo('“How many data are equal to 2?”', '=COUNTIF(A2:A11,2) counts the cells that are equal to 2', 'COUNTIF')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una <strong>conclusión</strong> solo vale si se <strong>comprueba con los datos</strong>: se calcula la media, la mediana, un porcentaje o un recuento y se compara. Con <strong>dos grupos</strong>, se comparan sus medidas: la de un grupo mayor que la del otro.</p>
        ${ejemplo('Datos: 1, 2, 2, 3 (N = 4)', 'Dos de cuatro valen 2: 2 : 4 · 100 = 50 %', 'El 50 % de los datos vale 2')}`,
      `<p>A <strong>conclusion</strong> is only good if it is <strong>checked against the data</strong>: work out the mean, the median, a percentage or a count and compare. With <strong>two groups</strong>, compare their measures: one group’s greater than the other’s.</p>
        ${ejemplo('Data: 1, 2, 2, 3 (N = 4)', 'Two out of four are 2: 2 : 4 · 100 = 50 %', '50 % of the data are 2')}`,
    ),
  },
  pista: {
    'falta-es-la-media': P('La media no es el dato que falta: multiplícala por cuántos datos hay para saber cuánto suman todos.', 'The mean is not the missing datum: multiply it by how many data there are to find what they all add up to.'),
    'falta-sin-restar': P('Has dado la suma total; al dato que falta le quitas antes lo que suman los que conoces.', 'You gave the total; take away what the known data add up to to get the missing one.'),
    'falta-con-n-menos-1': P('La media es de todos los datos, también del que falta: multiplícala por n, no por uno menos.', 'The mean is of all the data, the missing one too: multiply by n, not by one fewer.'),
    'cambio-elige-sube': P('Compara el dato con la media: si es menor, al añadirlo la baja, y si es mayor, al quitarlo la baja. Solo sube si añades un dato mayor o quitas uno menor.', 'Compare the datum with the mean: a smaller one lowers it when added, and a greater one lowers it when taken out. It only goes up if you add a greater datum or take out a smaller one.'),
    'cambio-elige-baja': P('Compara el dato con la media: solo baja si añades un dato menor o quitas uno mayor.', 'Compare the datum with the mean: it only goes down if you add a smaller datum or take out a greater one.'),
    'cambio-elige-igual': P('La media solo se queda igual si el dato es exactamente igual que ella; si no, cambia.', 'The mean only stays the same if the datum is exactly equal to it; otherwise it changes.'),
    'medida-elige-media': P('La media se deja arrastrar por un dato muy lejano, y con palabras no se puede calcular.', 'The mean is pulled by a far-away datum, and with words it cannot be calculated.'),
    'medida-elige-mediana': P('Con datos que son palabras no se pueden ordenar como números: no hay mediana.', 'Data that are words cannot be put in numerical order: there is no median.'),
    'medida-elige-moda': P('Aquí ningún valor se repite: no hay moda que represente a los datos.', 'Here no value is repeated: there is no mode to represent the data.'),
    'funcion-elige-promedio': P('PROMEDIO calcula la media; esa pregunta pide otra cosa.', 'AVERAGE calculates the mean; that question asks for something else.'),
    'funcion-elige-mediana': P('MEDIANA da el dato central; esa pregunta pide otra cosa.', 'MEDIAN gives the middle datum; that question asks for something else.'),
    'funcion-elige-moda': P('MODA da el valor que más se repite, no cuántos son ni la media.', 'MODE gives the value that appears most often, not how many there are or the mean.'),
    'funcion-elige-contarSi': P('CONTAR.SI cuenta los datos que cumplen una condición; esa pregunta no pide contar.', 'COUNTIF counts the data that meet a condition; that question does not ask to count.'),
    'pregunta-de-promedio': P('Esa fórmula no es PROMEDIO: mira qué función lleva.', 'That formula is not AVERAGE: look at which function it has.'),
    'pregunta-de-mediana': P('Esa fórmula no es MEDIANA: mira qué función lleva.', 'That formula is not MEDIAN: look at which function it has.'),
    'pregunta-de-moda': P('Esa fórmula no es MODA: mira qué función lleva.', 'That formula is not MODE: look at which function it has.'),
    'pregunta-de-contarSi': P('Esa fórmula no es CONTAR.SI: mira qué función lleva.', 'That formula is not COUNTIF: look at which function it has.'),
    'conclusion-falsa-moda': P('La moda es el valor con mayor frecuencia: mira la columna fᵢ.', 'The mode is the value with the greatest frequency: look at the fᵢ column.'),
    'conclusion-falsa-pct': P('El porcentaje de un valor es su frecuencia entre N, por 100.', 'The percentage of a value is its frequency divided by N, times 100.'),
    'conclusion-falsa-mitad': P('Compara cuántos datos cumplen con la mitad de N.', 'Compare how many data meet it with half of N.'),
    'conclusion-falsa-media': P('Calcula la media (Σ xᵢ·fᵢ : N) y compárala con el número.', 'Work out the mean (Σ xᵢ·fᵢ : N) and compare it with the number.'),
    'conclusion-falsa-mediana': P('La mediana es el dato central cuando están ordenados: usa las frecuencias acumuladas.', 'The median is the middle datum when they are in order: use the cumulative frequencies.'),
    'conclusion-falsa-ninguno': P('Mira cuál es el dato mayor de la tabla.', 'Look at which is the greatest datum in the table.'),
    'conclusion-falsa-grupos-media': P('Calcula la media de cada grupo y compáralas.', 'Work out the mean of each group and compare them.'),
    'conclusion-falsa-grupos-mediana': P('Calcula la mediana de cada grupo y compáralas.', 'Work out the median of each group and compare them.'),
    'conclusion-falsa-grupos-rango': P('El rango es el dato mayor menos el menor: calcúlalo en cada grupo.', 'The range is the greatest datum minus the least: work it out in each group.'),
    'otro-error': P('Revisa la cuenta paso a paso.', 'Check the working step by step.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDeError = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export function feedback(suya, explicacion, { tt }, error = null, eleccion = false) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  // Sin punto detrás si lo elegido ya es una frase con su punto («Has elegido La moda es 1.», no «…1..»; tarea 83).
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta_fue)} ${cuenta(suya)}${/[.?!]$/.test(String(suya).trim()) ? '' : '.'}</p>${pista}${explicacion}`;
}
export { etiqueta, correctaDe, opcionesDe };
