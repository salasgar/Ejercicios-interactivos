// Textos propios de «Ordenar y situar en la recta», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Coma decimal en español y punto en inglés; el menos es U+2212. Las explicaciones («No lo sé» y feedback) son funciones
// puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import { htmlCuenta, aTexto as frTexto, fraccion, MENOS } from '../_comun/fracciones.js';
import { aDecimal, aTexto as decTexto, deTexto } from '../_comun/decimales.js';
import { mcm } from '../_comun/aritmetica.js';
import {
  F, respuestaEj1, valorEj2, textoEj2, ejemploEj3, cifrasParaIntercalar, valorCarta, respuestaEj4,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const P = (es, en) => ({ es, en });
const final = (tt, texto) => `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${texto}.</p>`;
const ENTIDAD = { '<': '&lt;', '=': '=', '>': '&gt;' };

/** Un decimal guardado como texto con punto y menos ASCII, escrito para el idioma. */
export const decEn = (v, idioma, cifras = null) => decTexto(aDecimal(String(v).replace(MENOS, '-')), idioma, cifras);

/** Una carta del ejercicio 4 en texto llano. */
export function textoCarta(c, idioma) {
  if (c.t === 'frac') return `${c.n}/${c.d}`;
  if (c.t === 'dec') return decEn(c.v, idioma);
  return idioma === 'en' ? `${c.v}%` : `${c.v} %`;
}

// --- La expresión de cada ítem, en HTML -----------------------------------------------

export const expresion1 = it => cuenta(htmlCuenta([F(it.a), '?', F(it.b)]));

export const TX = {
  ejercicios: [
    { nombre: P('Compara fracciones', 'Compare fractions'), detalle: P('Elige <, = o > entre dos fracciones, también negativas', 'Choose <, = or > between two fractions, negatives too') },
    { nombre: P('En la recta', 'On the number line'), detalle: P('Sitúa un número o lee el que marca un punto', 'Place a number or read the one a point shows') },
    { nombre: P('Ordena e intercala decimales', 'Order and insert decimals'), detalle: P('Escribe un decimal entre otros dos', 'Write a decimal between two others') },
    { nombre: P('Fracciones, decimales y porcentajes', 'Fractions, decimals and percentages'), detalle: P('Ordena cuatro cantidades escritas de formas distintas', 'Put four amounts written in different ways in order') },
  ],
  comunes: {
    tu_respuesta: P('Tú has elegido', 'You chose'),
    tu_respuesta_escrita: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Para comparar dos fracciones, ponlas con el <strong>mismo denominador</strong> (el m.c.m.) y compara los numeradores: <strong>2/3 = 8/12</strong> y <strong>3/4 = 9/12</strong>, así que <strong>2/3 &lt; 3/4</strong>.</p>
        <p>Si una es <strong>negativa</strong> y la otra positiva, la negativa es menor. Entre dos negativas, es menor la que está <strong>más a la izquierda</strong>: <strong>−3/4 &lt; −2/3</strong>.</p>
        <p>Dos fracciones pueden ser <strong>iguales</strong> aunque se escriban distinto: <strong>2/4 = 3/6</strong>.</p>`,
      `<h2>How it works</h2>
        <p>To compare two fractions, give them the <strong>same denominator</strong> (the LCM) and compare the numerators: <strong>2/3 = 8/12</strong> and <strong>3/4 = 9/12</strong>, so <strong>2/3 &lt; 3/4</strong>.</p>
        <p>If one is <strong>negative</strong> and the other positive, the negative one is smaller. Between two negatives, the smaller is the one <strong>further to the left</strong>: <strong>−3/4 &lt; −2/3</strong>.</p>
        <p>Two fractions can be <strong>equal</strong> even if they are written differently: <strong>2/4 = 3/6</strong>.</p>`,
    ),
    pregunta: P('Elige el signo que va entre las dos fracciones.', 'Choose the sign that goes between the two fractions.'),
    uno_negativo: P('Una es negativa y la otra positiva: la negativa es menor.', 'One is negative and the other positive: the negative one is smaller.'),
    mismo_den: P('Las ponemos con el mismo denominador (el m.c.m.)', 'We give them the same denominator (the LCM)'),
    negativas: P('Con números negativos es menor el que está más a la izquierda en la recta: el de menor numerador.', 'With negative numbers the smaller one is further to the left on the line: the one with the smaller numerator.'),
  },
  ej2: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Entre dos números enteros de la recta, cada unidad está dividida en <strong>partes iguales</strong>. Si hay 4 partes, cada hueco vale <strong>1/4</strong>.</p>
        <p>Para situar <strong>3/4</strong> se cuentan 3 huecos desde el 0 hacia la derecha; para <strong>−3/4</strong>, 3 huecos hacia la izquierda.</p>
        <p>Para leer un punto se hace al revés: se cuentan los huecos desde el 0 y se escribe <strong>huecos/partes</strong>. Un decimal es lo mismo: <strong>0,25 = 1/4</strong>.</p>`,
      `<h2>How it works</h2>
        <p>Between two whole numbers on the line, each unit is divided into <strong>equal parts</strong>. If there are 4 parts, each gap is worth <strong>1/4</strong>.</p>
        <p>To place <strong>3/4</strong> you count 3 gaps from 0 to the right; for <strong>−3/4</strong>, 3 gaps to the left.</p>
        <p>To read a point you do the opposite: count the gaps from 0 and write <strong>gaps/parts</strong>. A decimal is the same thing: <strong>0.25 = 1/4</strong>.</p>`,
    ),
    situar: { es: v => `Toca en la recta la marca de ${v}.`, en: v => `Tap the mark for ${v} on the number line.` },
    leer: P('¿Qué número marca el punto A?', 'Which number does point A show?'),
    alt_situar: { es: (d, a, b) => `Recta numérica de ${a} a ${b}, con cada unidad dividida en ${d} partes.`, en: (d, a, b) => `Number line from ${a} to ${b}, each unit divided into ${d} parts.` },
    alt_leer: { es: (d, a, b) => `Recta numérica de ${a} a ${b}, con cada unidad dividida en ${d} partes y un punto marcado con la letra A.`, en: (d, a, b) => `Number line from ${a} to ${b}, each unit divided into ${d} parts, with a point labelled A.` },
  },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Entre dos decimales siempre hay otros. Escríbelos con <strong>las mismas cifras decimales</strong>: <strong>0,4 = 0,40</strong>, y entre <strong>0,40</strong> y <strong>0,43</strong> caben <strong>0,41</strong> y <strong>0,42</strong>.</p>
        <p>Si no caben, añade una cifra más: entre <strong>0,40</strong> y <strong>0,41</strong> está <strong>0,405</strong>.</p>
        <p>Los dos extremos <strong>no valen</strong>: el número tiene que estar entre ellos. Con negativos es igual: entre <strong>−0,3</strong> y <strong>−0,2</strong> está <strong>−0,25</strong>.</p>`,
      `<h2>How it works</h2>
        <p>There are always more decimals between two decimals. Write them with <strong>the same number of decimal places</strong>: <strong>0.4 = 0.40</strong>, and between <strong>0.40</strong> and <strong>0.43</strong> there are <strong>0.41</strong> and <strong>0.42</strong>.</p>
        <p>If there is no room, add one more place: between <strong>0.40</strong> and <strong>0.41</strong> there is <strong>0.405</strong>.</p>
        <p>The two ends <strong>do not count</strong>: the number has to be between them. With negatives it is the same: between <strong>−0.3</strong> and <strong>−0.2</strong> there is <strong>−0.25</strong>.</p>`,
    ),
    pregunta: { es: (a, b) => `Escribe un número decimal que esté entre ${a} y ${b}.`, en: (a, b) => `Write a decimal number between ${a} and ${b}.` },
    campo: P('Tu decimal', 'Your decimal'),
    igualan: P('Mismas cifras decimales en los dos extremos', 'Same number of decimal places at both ends'),
    mas_cifra: P('Con esas cifras no cabe ninguno: añadimos una cifra decimal más', 'There is no room with those places: we add one more decimal place'),
    no_extremos: P('Los extremos no valen: el número tiene que estar entre los dos.', 'The ends do not count: the number has to be between the two.'),
  },
  ej4: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Para ordenar cantidades escritas de formas distintas, pásalas todas a la <strong>misma forma</strong>. Lo más fácil es el <strong>porcentaje</strong>.</p>
        <p><strong>3/4 = 75 %</strong> (dividimos 3 : 4 = 0,75) · <strong>0,6 = 60 %</strong> (multiplicamos por 100) · <strong>1/5 = 20 %</strong>.</p>
        <p>Después se ordenan los porcentajes. Toca las cuatro cantidades en el orden que se pide.</p>`,
      `<h2>How it works</h2>
        <p>To order amounts written in different ways, turn them all into the <strong>same form</strong>. The easiest is a <strong>percentage</strong>.</p>
        <p><strong>3/4 = 75%</strong> (we divide 3 : 4 = 0.75) · <strong>0.6 = 60%</strong> (we multiply by 100) · <strong>1/5 = 20%</strong>.</p>
        <p>Then you order the percentages. Tap the four amounts in the order you are asked for.</p>`,
    ),
    creciente: P('Ordénalas de menor a mayor: toca primero la más pequeña.', 'Put them in order from smallest to largest: tap the smallest first.'),
    decreciente: P('Ordénalas de mayor a menor: toca primero la más grande.', 'Put them in order from largest to smallest: tap the largest first.'),
    deshacer: P('Quitar la última', 'Remove the last one'),
    a_porcentaje: P('Lo pasamos todo a porcentaje', 'We turn everything into percentages'),
  },
  pista: {
    'compara-solo-numeradores': P('No se comparan solo los numeradores: hay que poner las fracciones con el mismo denominador.', 'You cannot compare just the numerators: the fractions must have the same denominator.'),
    'compara-solo-denominadores': P('Un denominador mayor no hace mayor la fracción: las partes son más pequeñas.', 'A bigger denominator does not make the fraction bigger: the parts are smaller.'),
    'ignora-el-signo': P('Mira el signo: con negativos, el de mayor valor absoluto es el menor.', 'Look at the sign: with negatives, the one with the bigger absolute value is the smaller.'),
    'no-ve-equivalentes': P('Esas dos fracciones valen lo mismo: con el mismo denominador tienen el mismo numerador.', 'Those two fractions are worth the same: with the same denominator they have the same numerator.'),
    'da-por-iguales': P('No son iguales: con el mismo denominador los numeradores son distintos.', 'They are not equal: with the same denominator the numerators are different.'),
    'signo-invertido': P('Mira el signo: el número negativo está a la izquierda del 0.', 'Look at the sign: a negative number is to the left of 0.'),
    'marca-vecina': P('Has contado un hueco de más o de menos: cuenta los huecos, no las marcas.', 'You counted one gap too many or too few: count the gaps, not the marks.'),
    'igual-a-un-extremo': P('Has escrito uno de los extremos: tiene que estar entre los dos.', 'You wrote one of the ends: it has to be between the two.'),
    'fuera-del-intervalo': P('Tu número no está entre los dos: mira cuál es el menor y cuál el mayor, y los negativos.', 'Your number is not between the two: check which is smaller and which is bigger, and the negatives.'),
    'orden-invertido': P('Has puesto el orden al revés.', 'You put the order the wrong way round.'),
    'compara-solo-las-cifras': P('No se ordena por las cifras que se ven: hay que pasarlo todo a la misma forma.', 'You cannot order by the digits you see: turn everything into the same form.'),
  },
  enunciado4: { es: 'Toca las cantidades en orden.', en: 'Tap the amounts in order.' },
};

export const pistaDe = error => TX.pista[error] ?? null;

// --- Enunciados -------------------------------------------------------------------------

export const enunciado1 = (it, { tt }) => `<p class="instruccion">${tt(TX.ej1.pregunta)}</p><div class="operacion">${expresion1(it)}</div>`;

export function enunciado2(it, { tt, idioma }) {
  return it.modo === 'situar'
    ? `<p class="instruccion">${tt(TX.ej2.situar)(textoEj2(it, it.k, idioma))}</p>`
    : `<p class="instruccion">${tt(TX.ej2.leer)}</p>`;
}

export const enunciado3 = (it, { tt, idioma }) => `<p class="instruccion">${tt(TX.ej3.pregunta)(decEn(it.a, idioma), decEn(it.b, idioma))}</p>`;

export const enunciado4 = (it, { tt }) => `<p class="instruccion">${tt(it.creciente ? TX.ej4.creciente : TX.ej4.decreciente)}</p>`;

// --- Explicaciones ("No lo sé" y feedback) -------------------------------------------------

export function explica1(it, { tt }) {
  const a = F(it.a), b = F(it.b);
  const s = respuestaEj1(it);
  const pasos = [];
  if ((a.num < 0) !== (b.num < 0)) {
    pasos.push(tt(TX.ej1.uno_negativo));
  } else {
    const m = mcm(a.den, b.den);
    const a2 = a.num * (m / a.den), b2 = b.num * (m / b.den);
    const t = x => frTexto(x, { conUno: true }).replace('−', MENOS);
    pasos.push(`${tt(TX.ej1.mismo_den)}: ${cuenta(`${tt(P('m.c.m.', 'LCM'))}(${a.den}, ${b.den}) = ${m}`)}`);
    pasos.push(cuenta(`${frTexto(a)} = ${t(fraccion(a2, m))}`));
    pasos.push(cuenta(`${frTexto(b)} = ${t(fraccion(b2, m))}`));
    pasos.push(`${cuenta(`${a2} ${ENTIDAD[s]} ${b2}`.replaceAll('-', MENOS))}${a2 < 0 && b2 < 0 ? `. ${tt(TX.ej1.negativas)}` : ''}`);
  }
  return `${lista(pasos)}${final(tt, cuenta(`${frTexto(a)} ${ENTIDAD[s]} ${frTexto(b)}`))}`;
}

export function explica2(it, { tt, idioma }) {
  const k = it.k, d = it.d;
  const v = valorEj2(it);
  const texto = textoEj2(it, k, idioma);
  const dir = k > 0 ? P('derecha', 'right') : P('izquierda', 'left');
  const huecos = Math.abs(k);
  const pasos = [tt(P(`Cada unidad está dividida en ${d} partes iguales: cada hueco vale 1/${d}.`, `Each unit is divided into ${d} equal parts: each gap is worth 1/${d}.`))];
  const bruta = `${k < 0 ? MENOS : ''}${huecos}/${d}`;
  if (it.modo === 'situar') {
    if (it.forma === 'dec' || v.den !== d) pasos.push(cuenta(`${texto} = ${bruta}`));
    pasos.push(tt(P(`Contamos ${huecos} hueco${huecos === 1 ? '' : 's'} desde el 0 hacia la ${tt(dir)}.`, `We count ${huecos} gap${huecos === 1 ? '' : 's'} from 0 to the ${tt(dir)}.`)));
    return `${lista(pasos)}${final(tt, tt(P(`la marca de ${cuenta(texto)}`, `the mark at ${cuenta(texto)}`)))}`;
  }
  pasos.push(tt(P(`El punto está a ${huecos} hueco${huecos === 1 ? '' : 's'} del 0, hacia la ${tt(dir)}: vale ${cuenta(bruta)}.`, `The point is ${huecos} gap${huecos === 1 ? '' : 's'} from 0, to the ${tt(dir)}: it is worth ${cuenta(bruta)}.`)));
  if (it.forma === 'dec' || v.den !== d) pasos.push(cuenta(`${bruta} = ${texto}`));
  return `${lista(pasos)}${final(tt, cuenta(texto))}`;
}

export function explica3(it, { tt, idioma }) {
  const c = cifrasParaIntercalar(it);
  const a = decEn(it.a, idioma), b = decEn(it.b, idioma);
  const ac = decEn(it.a, idioma, c), bc = decEn(it.b, idioma, c);
  const ejemplo = decTexto(ejemploEj3(it), idioma);
  const pasos = [`${tt(TX.ej3.igualan)}: ${cuenta(`${a} = ${ac}`)} · ${cuenta(`${b} = ${bc}`)}`];
  if (deTexto(it.a.replace(MENOS, '-')).k < c && deTexto(it.b.replace(MENOS, '-')).k < c) pasos.push(tt(TX.ej3.mas_cifra));
  pasos.push(tt(TX.ej3.no_extremos));
  return `${lista(pasos)}${final(tt, `${tt(P('cualquier número entre los dos, por ejemplo', 'any number between the two, for example'))} ${cuenta(ejemplo)}`)}`;
}

export function explica4(it, { tt, idioma }) {
  const pct = c => { const v = valorCarta(c); return (v.num * 100) / v.den; };
  const pcto = x => (idioma === 'en' ? `${x}%` : `${x} %`);
  const pasos = it.cartas.map(c => cuenta(`${textoCarta(c, idioma)} = ${pcto(pct(c))}`));
  const orden = respuestaEj4(it).map(i => textoCarta(it.cartas[i], idioma));
  const signo = it.creciente ? '&lt;' : '&gt;';
  return `<p>${tt(TX.ej4.a_porcentaje)}:</p>${lista(pasos)}${final(tt, cuenta(orden.join(` ${signo} `)))}`;
}

// --- Feedback del fallo ---------------------------------------------------------------------

export function feedback(suya, explicacion, { tt }, error = null, escrita = false) {
  const pista = error ? pistaDe(error) : null;
  return `<p>${tt(escrita ? TX.comunes.tu_respuesta_escrita : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista ? `<p>${tt(pista)}</p>` : ''}${explicacion}`;
}
