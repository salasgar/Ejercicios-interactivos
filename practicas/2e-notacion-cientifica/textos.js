// Textos propios de «Notación científica» / «Standard form», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan
// en `api.t`. Producto con «·», nunca «×»; el menos es U+2212. Las explicaciones («No lo sé» y feedback) son funciones
// puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { MENOS, fmt } from '../_comun/enteros.js';
import { aTexto, porPotenciaDe10 } from '../_comun/decimales.js';
import { mantisaDe, valorDe, resultadoEj4, exponenteCrudoEj4, ordenBueno, pantallaEj5 } from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const sup = e => `<sup>${fmt(e)}</sup>`;
const entreParentesis = n => (n < 0 ? `(${fmt(n)})` : String(n));

// --- Cómo se escriben los números ------------------------------------------------------

/** La mantisa con la coma (es) o el punto (en): 3,45. */
export const mant = (n, idioma) => aTexto(mantisaDe(n), idioma);

/** 3,45 · 10⁶ */
export const cient = (n, idioma) => `${mant(n, idioma)} · 10${sup(n.e)}`;

const agrupar = (t, idioma) => (t.length >= 5 ? t.replace(/\B(?=(\d{3})+(?!\d))/g, idioma === 'en' ? ',' : ' ') : t);

/** El número entero o decimal, con todas sus cifras: 3 450 000 o 0,00000345. */
export const decimalTexto = (n, idioma) => {
  const t = aTexto(valorDe(n), idioma);
  return n.e >= 0 ? agrupar(t, idioma) : t;
};

/** Una mantisa y un exponente tal como los escribió el alumno. */
export const escrito = (x, e, idioma) => `${aTexto(x, idioma)} · 10${sup(e)}`;

// --- La expresión de cada ítem, en HTML ----------------------------------------------

export const expresion1 = (it, idioma) => (it.tipo === 'cient' ? decimalTexto(it.n, idioma) : cient(it.n, idioma));
export const expresion2 = expresion1;

/** La carta del ejercicio 3. */
export const carta = (n, idioma) => cient(n, idioma);
export const cartaTexto = (n, idioma) => `${mant(n, idioma)} · 10^${fmt(n.e)}`;

export function expresion4(it, idioma) {
  return `(${cient(it.a, idioma)}) ${it.op === 'mul' ? '·' : ':'} (${cient(it.b, idioma)})`;
}

// --- Textos ---------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: 'Números grandes', en: 'Large numbers' }, detalle: { es: 'Pasa de un número grande a notación científica y al revés', en: 'Change a large number to standard form and back' } },
    { nombre: { es: 'Números pequeños', en: 'Small numbers' }, detalle: { es: 'Lo mismo con un número menor que 1: el exponente es negativo', en: 'The same with a number below 1: the index is negative' } },
    { nombre: { es: 'Ordena', en: 'Put them in order' }, detalle: { es: 'Ordena cuatro números escritos en notación científica', en: 'Put four numbers in standard form in order' } },
    { nombre: { es: 'Multiplica y divide', en: 'Multiply and divide' }, detalle: { es: 'Deja el resultado con la mantisa entre 1 y 10', en: 'Give the answer with the front number between 1 and 10' } },
    { nombre: { es: 'La pantalla de la calculadora', en: 'The calculator display' }, detalle: { es: 'Lee lo que muestra la pantalla: 3.2E-05', en: 'Read what the screen shows: 3.2E-05' } },
  ],
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
    mantisa: { es: 'Mantisa', en: 'Front number' },
    exponente: { es: 'Exponente', en: 'Index' },
    tu_orden: { es: 'Tu orden', en: 'Your order' },
    bien_escrita: {
      es: 'La mantisa tiene que estar entre 1 y 10 para que esté en notación científica',
      en: 'The front number must be between 1 and 10 for it to be in standard form',
    },
  },
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Un número está en <strong>notación científica</strong> si se escribe como <strong>a · 10<sup>n</sup></strong>, con <strong>a entre 1 y 10</strong> (la <em>mantisa</em>) y <strong>n</strong> un número entero (el <em>exponente</em>).</p>
        <p>Para un número grande: pon la coma detrás de la primera cifra y cuenta cuántos lugares la has movido. Eso es el exponente. 45 000 000 → 4,5 y 7 lugares: <strong>4,5 · 10<sup>7</sup></strong>.</p>
        <p>Al revés: el exponente dice cuántos lugares hay que mover la coma a la derecha (y añadir ceros si faltan). 3,2 · 10<sup>5</sup> = <strong>320 000</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>A number is in <strong>standard form</strong> if it is written as <strong>a · 10<sup>n</sup></strong>, with <strong>a between 1 and 10</strong> (the <em>front number</em>) and <strong>n</strong> a whole number (the <em>index</em>).</p>
        <p>For a large number: put the point after the first digit and count how many places you moved it. That is the index. 45,000,000 → 4.5 and 7 places: <strong>4.5 · 10<sup>7</sup></strong>.</p>
        <p>The other way round: the index tells you how many places to move the point to the right (and add zeros if you need them). 3.2 · 10<sup>5</sup> = <strong>320,000</strong>.</p>`,
    },
    cient: { es: 'Escribe en notación científica:', en: 'Write in standard form:' },
    decimal: { es: 'Escribe el número con todas sus cifras:', en: 'Write the number out in full:' },
    campo: { es: 'Número', en: 'Number' },
    coma: {
      es: (g, m) => `Pon la coma detrás de la primera cifra, para que la mantisa esté entre 1 y 10: ${cuenta(`${g} → ${m}`)}`,
      en: (g, m) => `Put the point after the first digit, so the front number is between 1 and 10: ${cuenta(`${g} → ${m}`)}`,
    },
    lugares: {
      es: e => `Has movido la coma ${e} lugares a la izquierda y el número es grande, así que el exponente es positivo: ${cuenta(`10${sup(e)}`)}`,
      en: e => `You moved the point ${e} places to the left and the number is large, so the index is positive: ${cuenta(`10${sup(e)}`)}`,
    },
    mueve: {
      es: e => `El exponente ${e} es positivo: hay que mover la coma ${e} lugares a la derecha, añadiendo los ceros que falten`,
      en: e => `The index ${e} is positive: move the point ${e} places to the right, adding any zeros you need`,
    },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Un número <strong>menor que 1</strong> también se escribe como a · 10<sup>n</sup>, con a entre 1 y 10, pero el exponente es <strong>negativo</strong>.</p>
        <p>Pon la coma detrás de la primera cifra que no es 0 y cuenta los lugares que la has movido <em>hacia la derecha</em>. 0,0006 → 6 y 4 lugares: <strong>6 · 10<sup>−4</sup></strong>.</p>
        <p>Al revés: un exponente negativo mueve la coma hacia la izquierda. 2,5 · 10<sup>−3</sup> = <strong>0,0025</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>A number <strong>below 1</strong> is also written as a · 10<sup>n</sup>, with a between 1 and 10, but the index is <strong>negative</strong>.</p>
        <p>Put the point after the first digit that is not 0 and count how many places you moved it <em>to the right</em>. 0.0006 → 6 and 4 places: <strong>6 · 10<sup>−4</sup></strong>.</p>
        <p>The other way round: a negative index moves the point to the left. 2.5 · 10<sup>−3</sup> = <strong>0.0025</strong>.</p>`,
    },
    cient: { es: 'Escribe en notación científica:', en: 'Write in standard form:' },
    decimal: { es: 'Escribe el número con todas sus cifras:', en: 'Write the number out in full:' },
    campo: { es: 'Número', en: 'Number' },
    coma: {
      es: (g, m) => `Pon la coma detrás de la primera cifra que no es 0: ${cuenta(`${g} → ${m}`)}`,
      en: (g, m) => `Put the point after the first digit that is not 0: ${cuenta(`${g} → ${m}`)}`,
    },
    lugares: {
      es: e => `Has movido la coma ${e} lugares a la derecha y el número es menor que 1, así que el exponente es negativo: ${cuenta(`10${sup(-e)}`)}`,
      en: e => `You moved the point ${e} places to the right and the number is below 1, so the index is negative: ${cuenta(`10${sup(-e)}`)}`,
    },
    mueve: {
      es: e => `El exponente ${MENOS}${e} es negativo: hay que mover la coma ${e} lugares a la izquierda, añadiendo ceros`,
      en: e => `The index ${MENOS}${e} is negative: move the point ${e} places to the left, adding zeros`,
    },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para comparar números en notación científica, mira primero los <strong>exponentes</strong>: el de mayor exponente es el mayor. Con exponentes negativos, recuerda que −2 es mayor que −5, así que 10<sup>−2</sup> es mayor que 10<sup>−5</sup>.</p>
        <p>Si dos números tienen el <strong>mismo exponente</strong>, decide la mantisa: 6,1 · 10<sup>3</sup> es mayor que 2,9 · 10<sup>3</sup>.</p>
        <p>Toca las cuatro tarjetas en el orden pedido.</p>`,
      en: `<h2>How it works</h2>
        <p>To compare numbers in standard form, look at the <strong>indices</strong> first: the one with the bigger index is the bigger number. With negative indices, remember that −2 is greater than −5, so 10<sup>−2</sup> is greater than 10<sup>−5</sup>.</p>
        <p>If two numbers have the <strong>same index</strong>, the front number decides: 6.1 · 10<sup>3</sup> is greater than 2.9 · 10<sup>3</sup>.</p>
        <p>Tap the four cards in the order asked.</p>`,
    },
    creciente: { es: 'Ordénalos de menor a mayor:', en: 'Put them in order, smallest first:' },
    decreciente: { es: 'Ordénalos de mayor a menor:', en: 'Put them in order, largest first:' },
    deshacer: { es: 'Quitar la última', en: 'Undo last' },
    regla: {
      es: 'Compara primero los exponentes (con su signo): a mayor exponente, mayor número. Si empatan, decide la mantisa',
      en: 'Compare the indices first (with their signs): the bigger the index, the bigger the number. If they tie, the front number decides',
    },
    negativos: {
      es: 'Con exponentes negativos, el menor número es el del exponente más negativo: −5 es menor que −2',
      en: 'With negative indices, the smallest number has the most negative index: −5 is less than −2',
    },
    empate: {
      es: 'Los que tienen el mismo exponente se ordenan por su mantisa',
      en: 'Those with the same index are ordered by their front number',
    },
    de_menor: { es: 'De menor a mayor', en: 'Smallest first' },
    de_mayor: { es: 'De mayor a menor', en: 'Largest first' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p><strong>Multiplicar:</strong> se multiplican las mantisas y se <em>suman</em> los exponentes. (2 · 10<sup>3</sup>) · (4 · 10<sup>2</sup>) = 8 · 10<sup>5</sup>.</p>
        <p><strong>Dividir:</strong> se dividen las mantisas y se <em>restan</em> los exponentes. (6 · 10<sup>5</sup>) : (2 · 10<sup>2</sup>) = 3 · 10<sup>3</sup>.</p>
        <p>Si la mantisa que sale no está entre 1 y 10, se ajusta: 12 · 10<sup>4</sup> = 1,2 · 10<sup>5</sup> y 0,6 · 10<sup>4</sup> = 6 · 10<sup>3</sup>. Escribe la mantisa y el exponente del resultado.</p>`,
      en: `<h2>How it works</h2>
        <p><strong>Multiplying:</strong> multiply the front numbers and <em>add</em> the indices. (2 · 10<sup>3</sup>) · (4 · 10<sup>2</sup>) = 8 · 10<sup>5</sup>.</p>
        <p><strong>Dividing:</strong> divide the front numbers and <em>subtract</em> the indices. (6 · 10<sup>5</sup>) : (2 · 10<sup>2</sup>) = 3 · 10<sup>3</sup>.</p>
        <p>If the front number you get is not between 1 and 10, adjust it: 12 · 10<sup>4</sup> = 1.2 · 10<sup>5</sup> and 0.6 · 10<sup>4</sup> = 6 · 10<sup>3</sup>. Write the front number and the index of the answer.</p>`,
    },
    pregunta: { es: 'Calcula y deja el resultado en notación científica (mantisa entre 1 y 10):', en: 'Work it out and give the answer in standard form (front number between 1 and 10):' },
    mul_m: { es: 'Multiplica las mantisas', en: 'Multiply the front numbers' },
    div_m: { es: 'Divide las mantisas', en: 'Divide the front numbers' },
    mul_e: { es: 'Suma los exponentes', en: 'Add the indices' },
    div_e: { es: 'Resta los exponentes', en: 'Subtract the indices' },
    ajusta: {
      es: m => `La mantisa ${m} no está entre 1 y 10: se ajusta moviendo la coma y cambiando el exponente`,
      en: m => `The front number ${m} is not between 1 and 10: adjust it by moving the point and changing the index`,
    },
    sinAjuste: {
      es: 'La mantisa ya está entre 1 y 10: no hay que ajustar nada',
      en: 'The front number is already between 1 and 10: nothing to adjust',
    },
  },
  ej5: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Cuando un resultado no cabe en la pantalla, la calculadora lo escribe con una <strong>E</strong>. La E significa «por 10 elevado a».</p>
        <p><strong>3.2E-05</strong> es 3,2 · 10<sup>−05</sup> = <strong>3,2 · 10<sup>−5</sup></strong>. <strong>4.5E+07</strong> es <strong>4,5 · 10<sup>7</sup></strong>.</p>
        <p>Fíjate en el signo que va detrás de la E: es el signo del exponente. No hace falta calculadora: solo leer la pantalla.</p>`,
      en: `<h2>How it works</h2>
        <p>When an answer does not fit on the screen, the calculator writes it with an <strong>E</strong>. The E means “times 10 to the power of”.</p>
        <p><strong>3.2E-05</strong> is 3.2 · 10<sup>−05</sup> = <strong>3.2 · 10<sup>−5</sup></strong>. <strong>4.5E+07</strong> is <strong>4.5 · 10<sup>7</sup></strong>.</p>
        <p>Look at the sign after the E: it is the sign of the index. You do not need a calculator: just read the screen.</p>`,
    },
    pregunta: { es: 'La pantalla de una calculadora muestra esto. Escribe el número en notación científica:', en: 'A calculator screen shows this. Write the number in standard form:' },
    pantalla: { es: 'Pantalla de la calculadora', en: 'Calculator screen' },
    lee: {
      es: (p, m, e) => `La E significa «por 10 elevado a». Lo que hay detrás de la E es el exponente, con su signo: ${cuenta(`${p} = ${m} · 10${sup(e)}`)}`,
      en: (p, m, e) => `The E means “times 10 to the power of”. What comes after the E is the index, with its sign: ${cuenta(`${p} = ${m} · 10${sup(e)}`)}`,
    },
    // Solo con exponentes de una cifra, que la pantalla escribe con un cero delante (E-05), y con los números del ítem.
    sin_cero: {
      es: e => `El cero de delante del exponente no cambia nada: ${e < 0 ? '−' : ''}0${Math.abs(e)} es ${e < 0 ? '−' : ''}${Math.abs(e)}`,
      en: e => `The zero in front of the index changes nothing: ${e < 0 ? '−' : ''}0${Math.abs(e)} is ${e < 0 ? '−' : ''}${Math.abs(e)}`,
    },
  },
};

// --- Explicaciones ------------------------------------------------------------------

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

function explicaGrandePequeno(it, { idioma, tt }, x) {
  const n = it.n;
  const g = decimalTexto(n, idioma);
  const m = mant(n, idioma);
  if (it.tipo === 'cient') {
    const lugares = x === TX.ej1 ? n.e : -n.e;
    return `${lista([`${tt(x.coma)(g, m)}.`, `${tt(x.lugares)(lugares)}.`])}${final(tt, cuenta(cient(n, idioma)))}`;
  }
  const pasoDecimal = `${cuenta(`${cient(n, idioma)} = ${g}`)}`;
  return `${lista([`${tt(x.mueve)(Math.abs(n.e))}.`, `${pasoDecimal}.`])}${final(tt, cuenta(g))}`;
}

export const explica1 = (it, ctx) => explicaGrandePequeno(it, ctx, TX.ej1);
export const explica2 = (it, ctx) => explicaGrandePequeno(it, ctx, TX.ej2);

export function explica3(it, { idioma, tt }) {
  const x = TX.ej3;
  const orden = ordenBueno(it).map(i => it.cartas[i]);
  const cadena = orden.map(n => cient(n, idioma)).join(it.creciente ? ' &lt; ' : ' &gt; ');
  const pasos = [`${tt(x.regla)}.`];
  if (it.cartas.some(n => n.e < 0)) pasos.push(`${tt(x.negativos)}.`);
  const exps = it.cartas.map(n => n.e);
  if (new Set(exps).size < 4) pasos.push(`${tt(x.empate)}.`);
  pasos.push(`${tt(it.creciente ? x.de_menor : x.de_mayor)}: ${cuenta(cadena)}.`);
  return `${lista(pasos)}${final(tt, cuenta(cadena))}`;
}

export function explica4(it, { idioma, tt }) {
  const x = TX.ej4;
  const r = resultadoEj4(it);
  const crudo = exponenteCrudoEj4(it);
  const bruta = porPotenciaDe10(mantisaDe(r), r.e - crudo);
  const brutaTexto = aTexto(bruta, idioma);
  const ma = mant(it.a, idioma);
  const mb = mant(it.b, idioma);
  const mul = it.op === 'mul';
  const pasos = [
    `${tt(mul ? x.mul_m : x.div_m)}: ${cuenta(`${ma} ${mul ? '·' : ':'} ${mb} = ${brutaTexto}`)}.`,
    `${tt(mul ? x.mul_e : x.div_e)}: ${cuenta(`${fmt(it.a.e)} ${mul ? '+' : MENOS} ${entreParentesis(it.b.e)} = ${fmt(crudo)}`)}.`,
  ];
  pasos.push(crudo === r.e
    ? `${tt(x.sinAjuste)}: ${cuenta(cient(r, idioma))}.`
    : `${tt(x.ajusta)(brutaTexto)}: ${cuenta(`${brutaTexto} · 10${sup(crudo)} = ${cient(r, idioma)}`)}.`);
  return `${lista(pasos)}${final(tt, cuenta(cient(r, idioma)))}`;
}

export function explica5(it, { idioma, tt }) {
  const x = TX.ej5;
  const n = it.n;
  const m = mant(n, idioma);
  const pasos = [`${tt(x.lee)(pantallaEj5(n), m, n.e)}.`, ...(Math.abs(n.e) < 10 ? [`${tt(x.sin_cero)(n.e)}: ${cuenta(`10${sup(n.e)}`)}.`] : [])];
  return `${lista(pasos)}${final(tt, cuenta(cient(n, idioma)))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------

/** Fallo: lo que escribió el alumno (HTML ya formado, en `escrito`) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, textoEscrito, textos, extra = '') {
  const explica = { 1: explica1, 2: explica2, 3: explica3, 4: explica4, 5: explica5 }[ejercicio](it, textos);
  return `<p>${textos.tt(ejercicio === 3 ? TX.comunes.tu_orden : TX.comunes.tu_respuesta)} ${cuenta(textoEscrito)}.</p>${extra}${explica}`;
}
