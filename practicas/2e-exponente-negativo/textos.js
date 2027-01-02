// Textos propios de «Exponente cero y negativo», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», nunca «×»; división con «:»; el menos es U+2212. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { MENOS, fmt } from '../_comun/enteros.js';
import { valorEj1, respuestaEj2, exponenteEj3 } from './logica.js';

const P = (es, en) => ({ es, en });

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
  let pasos;
  // Con n = 1 no se escribe el paso «1/4¹» (el exponente 1 no se escribe): 4⁻¹ = 1/4.
  const uno = it.n === 1;
  if (it.tipo === 'pos') {
    pasos = [`${tt(x.regla)}.`, `${cuenta(uno ? `${expresion2(it)} = 1/${P}` : `${expresion2(it)} = 1/${pot(it.a, it.n)} = 1/${P}`)}.`];
  } else if (it.tipo === 'neg' && uno) {
    pasos = [`${tt(x.regla)}.`, `${cuenta(`${expresion2(it)} = 1/(${neg(it.a)}) = ${fraccion(b.num, P)}`)}.`];
  } else if (it.tipo === 'neg') {
    pasos = [
      `${tt(x.regla)}.`,
      `${cuenta(`${expresion2(it)} = 1/(${neg(it.a)})<sup>${it.n}</sup>`)}. ${tt(x.signo_base)(it.n, it.n % 2 === 0)}: ${cuenta(`(${neg(it.a)})<sup>${it.n}</sup> = ${fmt(b.num * P)}`)}.`,
      `${cuenta(`${expresion2(it)} = 1/${b.num < 0 ? `(${fmt(b.num * P)})` : P} = ${fraccion(b.num, P)}`)}.`,
    ];
  } else {
    // «−4⁻² = −4⁻² = …» repetía la expresión: se empieza ya por la fracción.
    pasos = [
      `${tt(x.regla)}. ${tt(x.menos_fuera)}.`,
      `${cuenta(uno ? `${expresion2(it)} = ${MENOS}1/${P}` : `${expresion2(it)} = ${MENOS}1/${pot(it.a, it.n)} = ${MENOS}1/${P}`)}.`,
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
export function feedback(ejercicio, it, escrito, textos, error = null) {
  const explica = { 1: explica1, 2: explica2, 3: explica3 }[ejercicio](it, textos);
  const f = error ? pistaError(ejercicio, it, error) : null;
  return `<p>${textos.tt(TX.comunes.tu_respuesta)} ${cuenta(escrito)}.</p>${f ? `<p class="pista">${textos.tt(f)}.</p>` : ''}${explica}`;
}

// --- Qué ha pasado: una frase por error con nombre, con los números del ítem -------------------
// Regla 4 de las prácticas: el feedback de un fallo dice qué ha pasado, no solo cómo se hace (tarea 75, revisión de ENT).

/** La frase del error `id` en el ejercicio `ej` con los números del ítem, o null (error sin nombre). */
export function pistaError(ej, it, id) {
  if (ej === 1) {
    const p0 = it.tipo === 'neg' ? `(${neg(it.a)})<sup>0</sup>` : pot(it.a, 0);
    const base = it.tipo === 'neg' ? neg(it.a) : `${it.a}`;
    return {
      'cero-es-cero': P(`Has tomado ${p0} como 0: un número distinto de 0 elevado a 0 vale 1, no 0`, `You took ${p0} as 0: a number other than 0 to the power 0 is 1, not 0`),
      'exponente-cero-da-la-base': P(`Has tomado ${p0} como ${base}: elevado a 0 no da la base, da 1`, `You took ${p0} as ${base}: to the power 0 it does not give the base, it gives 1`),
    }[id] ?? null;
  }
  if (ej === 2) {
    const Pw = it.a ** it.n;
    const b = respuestaEj2(it);
    return {
      'exponente-negativo-da-negativo': P(`Un exponente negativo no da un número negativo: pasa la potencia al denominador, 1/${Pw}`, `A negative index does not give a negative number: it moves the power to the denominator, 1/${Pw}`),
      'multiplica-base-por-exponente': P(`Has multiplicado ${it.a} · (${neg(it.n)}): el exponente no multiplica a la base`, `You multiplied ${it.a} · (${neg(it.n)}): the index does not multiply the base`),
      'invierte-sin-elevar': P(`Has pasado la base al denominador, pero sin elevarla: el denominador es ${pot(it.a, it.n)} = ${Pw}, no ${it.a}`, `You moved the base to the denominator, but you did not raise it to the power: the denominator is ${pot(it.a, it.n)} = ${Pw}, not ${it.a}`),
      'no-invierte': it.n === 1
        ? P(`Falta pasar el ${it.a} al denominador: ${fraccion(b.num, Pw)}`, `You still have to move the ${it.a} to the denominator: ${fraccion(b.num, Pw)}`)
        : P(`Has calculado ${pot(it.a, it.n)} = ${Pw}, pero falta pasarlo al denominador: ${fraccion(b.num, Pw)}`, `You worked out ${pot(it.a, it.n)} = ${Pw}, but you still have to move it to the denominator: ${fraccion(b.num, Pw)}`),
      'signo-contrario': P(`La fracción 1/${Pw} está bien, pero el signo no`, `The fraction 1/${Pw} is right, but the sign is not`),
    }[id] ?? null;
  }
  const k = exponenteEj3(it);
  const m = neg(it.m);
  const n = neg(it.n);
  const cuenta3 = {
    mm: [`(${m}) + (${n})`, 'un producto', 'a product', 'se suman', 'they are added'],
    mp: [`(${m}) + ${it.n}`, 'un producto', 'a product', 'se suman, cada uno con su signo', 'they are added, each with its sign'],
    dm: [`(${m}) − ${it.n}`, 'un cociente', 'a quotient', 'se restan, cada uno con su signo', 'they are subtracted, each with its sign'],
    dn: [`${it.m} − ${it.n}`, 'un cociente', 'a quotient', 'se restan', 'they are subtracted'],
    pn: [`(${m}) · ${it.n}`, 'una potencia de potencia', 'a power of a power', 'se multiplican', 'they are multiplied'],
    pp: [`${it.m} · (${n})`, 'una potencia de potencia', 'a power of a power', 'se multiplican', 'they are multiplied'],
  // «potencia de potencia de la misma base» no se dice: ahí solo hay una base.
  }[it.tipo];
  const [c, es1, en1, es2, en2] = cuenta3;
  const misma = it.tipo === 'pn' || it.tipo === 'pp' ? P('', '') : P(' de la misma base', ' with the same base');
  const regla = P(`en ${es1}${misma.es} los exponentes ${es2}: ${c} = ${neg(k)}`, `in ${en1}${misma.en} ${en2}: ${c} = ${neg(k)}`);
  const quePaso = {
    'resta-exponentes': P(it.tipo === 'dm' ? 'Has restado los exponentes sin sus signos' : 'Has restado los exponentes', it.tipo === 'dm' ? 'You subtracted the indices without their signs' : 'You subtracted the indices'),
    'suma-exponentes': P(it.tipo === 'mp' || it.tipo === 'dn' ? 'Has sumado los exponentes sin sus signos' : 'Has sumado los exponentes', it.tipo === 'mp' || it.tipo === 'dn' ? 'You added the indices without their signs' : 'You added the indices'),
    'multiplica-exponentes': P('Has multiplicado los exponentes', 'You multiplied the indices'),
    'divide-exponentes': P('Has dividido los exponentes', 'You divided the indices'),
    'olvida-un-exponente': P('Has usado solo uno de los exponentes', 'You used only one of the indices'),
  }[id];
  if (id === 'deja-el-exponente-negativo') {
    return P(`${pot(it.a, neg(k))} está bien, pero se pide con el exponente positivo: ${pot(it.a, neg(k))} = 1/${pot(it.a, k)}, así que k = ${k}`, `${pot(it.a, neg(k))} is right, but it has to be written with a positive index: ${pot(it.a, neg(k))} = 1/${pot(it.a, k)}, so k = ${k}`);
  }
  if (!quePaso) return null;
  return P(`${quePaso.es}: ${regla.es}`, `${quePaso.en}: ${regla.en}`);
}
