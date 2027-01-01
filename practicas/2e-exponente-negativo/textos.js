// Textos propios de «Exponente cero y negativo», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», nunca «×»; división con «:»; el menos es U+2212. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { MENOS, fmt } from '../_comun/enteros.js';
import { valorEj1, respuestaEj2, exponenteEj3 } from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
export const pot = (b, e) => `${b}<sup>${e}</sup>`;
const neg = n => `${MENOS}${n}`;
/** La fracción num/den en una línea (el numerador puede ser negativo). */
export const fraccion = (num, den) => `${fmt(num)}/${den}`;

// --- La expresión de cada ítem, en HTML ----------------------------------------------

export function expresion1(it) {
  switch (it.tipo) {
    case 'pos': return pot(it.a, 0);
    case 'neg': return `(${neg(it.a)})<sup>0</sup>`;
    case 'prod': return `${it.b} · ${pot(it.a, 0)}`;
    case 'resta': return `${it.b} ${MENOS} ${pot(it.a, 0)}`;
    default: return [it.a, it.b, it.c].filter(x => x !== null).map(x => pot(x, 0)).join(' + ');
  }
}

export function expresion2(it) {
  const e = neg(it.n);
  if (it.tipo === 'pos') return pot(it.a, e);
  if (it.tipo === 'neg') return `(${neg(it.a)})<sup>${e}</sup>`;
  return `${MENOS}${pot(it.a, e)}`;
}

export function expresion3(it) {
  const { a, m, n } = it;
  switch (it.tipo) {
    case 'mm': return `${pot(a, neg(m))} · ${pot(a, neg(n))}`;
    case 'mp': return `${pot(a, neg(m))} · ${pot(a, n)}`;
    case 'dm': return `${pot(a, neg(m))} : ${pot(a, n)}`;
    case 'dn': return `${pot(a, m)} : ${pot(a, n)}`;
    case 'pn': return `(${pot(a, neg(m))})<sup>${n}</sup>`;
    default: return `(${pot(a, m)})<sup>${neg(n)}</sup>`;
  }
}

// --- Textos ---------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: 'a⁰ = 1', en: 'a⁰ = 1' }, detalle: { es: 'Cualquier número elevado a cero vale 1', en: 'Any number to the power of zero is 1' } },
    { nombre: { es: 'a⁻ⁿ = 1/aⁿ', en: 'a⁻ⁿ = 1/aⁿ' }, detalle: { es: 'Un exponente negativo: escribe la fracción', en: 'A negative index: write the fraction' } },
    { nombre: { es: 'Propiedades con negativos', en: 'Laws with negative indices' }, detalle: { es: 'Deja el resultado con exponente positivo', en: 'Give the result with a positive index' } },
  ],
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Cualquier número distinto de 0 elevado a <strong>0</strong> vale <strong>1</strong>: 5<sup>0</sup> = 1, (−7)<sup>0</sup> = 1.</p>
        <p>¿Por qué? Porque un número dividido entre sí mismo es 1: 5<sup>3</sup> : 5<sup>3</sup> = 1, y con la regla del cociente 5<sup>3</sup> : 5<sup>3</sup> = 5<sup>3−3</sup> = 5<sup>0</sup>.</p>
        <p>Si hay más operaciones, primero cada potencia: 4 · 9<sup>0</sup> = 4 · 1 = <strong>4</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Any number other than 0 raised to the power <strong>0</strong> is <strong>1</strong>: 5<sup>0</sup> = 1, (−7)<sup>0</sup> = 1.</p>
        <p>Why? Because a number divided by itself is 1: 5<sup>3</sup> : 5<sup>3</sup> = 1, and with the quotient rule 5<sup>3</sup> : 5<sup>3</sup> = 5<sup>3−3</sup> = 5<sup>0</sup>.</p>
        <p>If there are more operations, work out each power first: 4 · 9<sup>0</sup> = 4 · 1 = <strong>4</strong>.</p>`,
    },
    pregunta: { es: 'Calcula el valor:', en: 'Work out the value:' },
    campo: { es: 'Valor', en: 'Value' },
    porque: {
      es: a => `Un número distinto de 0 elevado a 0 vale 1, porque ${cuenta(`${pot(a, 3)} : ${pot(a, 3)} = 1`)} y también ${cuenta(`${pot(a, 3)} : ${pot(a, 3)} = ${pot(a, '3 − 3')} = ${pot(a, 0)}`)}`,
      en: a => `A number other than 0 raised to the power 0 is 1, because ${cuenta(`${pot(a, 3)} : ${pot(a, 3)} = 1`)} and also ${cuenta(`${pot(a, 3)} : ${pot(a, 3)} = ${pot(a, '3 − 3')} = ${pot(a, 0)}`)}`,
    },
    neg: {
      es: a => `La base ${cuenta(neg(a))} no es 0, así que su potencia de exponente 0 vale 1`,
      en: a => `The base ${cuenta(neg(a))} is not 0, so its power with index 0 is 1`,
    },
    luego: { es: 'Sustituye cada potencia por 1 y haz la operación', en: 'Replace each power by 1 and do the operation' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Un exponente negativo <strong>invierte</strong> la potencia: <strong>a<sup>−n</sup> = 1/a<sup>n</sup></strong>.</p>
        <p>2<sup>−3</sup> = 1/2<sup>3</sup> = <strong>1/8</strong>. El resultado no es negativo por tener un exponente negativo.</p>
        <p>Con base negativa, el signo lo decide el exponente: (−2)<sup>−3</sup> = 1/(−2)<sup>3</sup> = <strong>−1/8</strong>.</p>
        <p>Escribe el numerador en la primera casilla y el denominador en la segunda.</p>`,
      en: `<h2>How it works</h2>
        <p>A negative index <strong>flips</strong> the power: <strong>a<sup>−n</sup> = 1/a<sup>n</sup></strong>.</p>
        <p>2<sup>−3</sup> = 1/2<sup>3</sup> = <strong>1/8</strong>. The result is not negative just because the index is negative.</p>
        <p>With a negative base, the sign is decided by the index: (−2)<sup>−3</sup> = 1/(−2)<sup>3</sup> = <strong>−1/8</strong>.</p>
        <p>Write the numerator in the first box and the denominator in the second.</p>`,
    },
    pregunta: { es: 'Escribe como una fracción:', en: 'Write as a fraction:' },
    numerador: { es: 'Numerador', en: 'Numerator' },
    denominador: { es: 'Denominador', en: 'Denominator' },
    regla: {
      es: 'Un exponente negativo invierte la potencia: a⁻ⁿ = 1/aⁿ',
      en: 'A negative index flips the power: a⁻ⁿ = 1/aⁿ',
    },
    menos_fuera: {
      es: 'El menos de delante no forma parte de la base: se queda delante de la fracción',
      en: 'The minus sign in front is not part of the base: it stays in front of the fraction',
    },
    signo_base: {
      es: (n, par) => (par ? `El exponente ${n} es par: una base negativa da un resultado positivo` : `El exponente ${n} es impar: una base negativa da un resultado negativo`),
      en: (n, par) => (par ? `The index ${n} is even (par): a negative base gives a positive result` : `The index ${n} is odd (impar): a negative base gives a negative result`),
    },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Las propiedades valen también con exponentes negativos: se operan los exponentes <em>con su signo</em>.</p>
        <p>2<sup>−5</sup> · 2<sup>3</sup> = 2<sup>−5+3</sup> = 2<sup>−2</sup> = <strong>1/2<sup>2</sup></strong>. (2<sup>−3</sup>)<sup>2</sup> = 2<sup>−6</sup> = <strong>1/2<sup>6</sup></strong>.</p>
        <p>Acaba siempre con el exponente <strong>positivo</strong>, pasando la potencia al denominador. Escribe solo el exponente.</p>`,
      en: `<h2>How it works</h2>
        <p>The rules also work with negative indices: you operate the indices <em>with their signs</em>.</p>
        <p>2<sup>−5</sup> · 2<sup>3</sup> = 2<sup>−5+3</sup> = 2<sup>−2</sup> = <strong>1/2<sup>2</sup></strong>. (2<sup>−3</sup>)<sup>2</sup> = 2<sup>−6</sup> = <strong>1/2<sup>6</sup></strong>.</p>
        <p>Always finish with a <strong>positive</strong> index, moving the power to the denominator. Write only the index.</p>`,
    },
    pregunta: { es: a => `Escribe como 1/${a}<sup>k</sup>, con k positivo:`, en: a => `Write as 1/${a}<sup>k</sup>, with k positive:` },
    campo: { es: 'Exponente k', en: 'Index k' },
    antes: { es: 'Escribe 1/', en: 'Write 1/' },
    mm: { es: 'Producto de potencias de la misma base: los exponentes se suman, cada uno con su signo', en: 'Product of powers with the same base: the indices are added, each with its sign' },
    mp: { es: 'Producto de potencias de la misma base: los exponentes se suman, cada uno con su signo', en: 'Product of powers with the same base: the indices are added, each with its sign' },
    dm: { es: 'Cociente de potencias de la misma base: los exponentes se restan', en: 'Quotient of powers with the same base: the indices are subtracted' },
    dn: { es: 'Cociente de potencias de la misma base: los exponentes se restan', en: 'Quotient of powers with the same base: the indices are subtracted' },
    pn: { es: 'Potencia de potencia: los exponentes se multiplican, cada uno con su signo', en: 'Power of a power: the indices are multiplied, each with its sign' },
    pp: { es: 'Potencia de potencia: los exponentes se multiplican, cada uno con su signo', en: 'Power of a power: the indices are multiplied, each with its sign' },
    positivo: { es: 'Un exponente negativo pasa la potencia al denominador con el exponente positivo', en: 'A negative index moves the power to the denominator with a positive index' },
  },
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
  },
};

// --- Explicaciones ------------------------------------------------------------------

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

export function explica1(it, { tt }) {
  const v = valorEj1(it);
  const x = TX.ej1;
  const cambio = it.tipo === 'neg' ? tt(x.neg)(it.a) : tt(x.porque)(it.a);
  let cuentaFinal;
  switch (it.tipo) {
    case 'pos': case 'neg': cuentaFinal = `${expresion1(it)} = 1`; break;
    case 'prod': cuentaFinal = `${expresion1(it)} = ${it.b} · 1 = ${v}`; break;
    case 'resta': cuentaFinal = `${expresion1(it)} = ${it.b} ${MENOS} 1 = ${v}`; break;
    default: cuentaFinal = `${expresion1(it)} = ${it.c === null ? '1 + 1' : '1 + 1 + 1'} = ${v}`;
  }
  const pasos = [`${cambio}.`, `${it.tipo === 'pos' || it.tipo === 'neg' ? '' : `${tt(x.luego)}: `}${cuenta(cuentaFinal)}.`];
  return `${lista(pasos)}${final(tt, cuenta(fmt(v)))}`;
}

export function explica2(it, { tt }) {
  const b = respuestaEj2(it);
  const x = TX.ej2;
  const P = it.a ** it.n;
  const E = neg(it.n);
  let pasos;
  if (it.tipo === 'pos') {
    pasos = [`${tt(x.regla)}.`, `${cuenta(`${expresion2(it)} = 1/${pot(it.a, it.n)} = 1/${P}`)}.`];
  } else if (it.tipo === 'neg') {
    pasos = [
      `${tt(x.regla)}.`,
      `${cuenta(`${expresion2(it)} = 1/(${neg(it.a)})<sup>${it.n}</sup>`)}. ${tt(x.signo_base)(it.n, it.n % 2 === 0)}: ${cuenta(`(${neg(it.a)})<sup>${it.n}</sup> = ${fmt(b.num * P)}`)}.`,
      `${cuenta(`${expresion2(it)} = 1/${b.num < 0 ? `(${fmt(b.num * P)})` : P} = ${fraccion(b.num, P)}`)}.`,
    ];
  } else {
    pasos = [
      `${tt(x.regla)}. ${tt(x.menos_fuera)}.`,
      `${cuenta(`${expresion2(it)} = ${MENOS}${pot(it.a, E)} = ${MENOS}1/${pot(it.a, it.n)} = ${MENOS}1/${P}`)}.`,
    ];
  }
  return `${lista(pasos)}${final(tt, cuenta(fraccion(b.num, b.den)))}`;
}

export function explica3(it, { tt }) {
  const { a, m, n } = it;
  const k = exponenteEj3(it);
  const x = TX.ej3;
  const suma = { mm: `${neg(m)} ${MENOS} ${n}`, mp: `${neg(m)} + ${n}`, dm: `${neg(m)} ${MENOS} ${n}`, dn: `${m} ${MENOS} ${n}`, pn: `(${neg(m)}) · ${n}`, pp: `${m} · (${neg(n)})` }[it.tipo];
  const c = `${expresion3(it)} = ${pot(a, suma)} = ${pot(a, neg(k))}`;
  return `${lista([`${tt(x[it.tipo])}: ${cuenta(c)}.`, `${tt(x.positivo)}: ${cuenta(`${pot(a, neg(k))} = 1/${pot(a, k)}`)}.`])}${final(tt, cuenta(`1/${pot(a, k)}`))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------

/** Fallo: lo que escribió el alumno (HTML ya formado, en `escrito`) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, escrito, textos) {
  const explica = { 1: explica1, 2: explica2, 3: explica3 }[ejercicio](it, textos);
  return `<p>${textos.tt(TX.comunes.tu_respuesta)} ${cuenta(escrito)}.</p>${explica}`;
}
