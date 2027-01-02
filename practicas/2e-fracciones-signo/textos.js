// Textos propios de «Operaciones con fracciones», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Producto con «·», nunca «×»; división con «:»; el menos es U+2212. Las explicaciones («No lo sé» y feedback) son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { htmlCuenta, aTexto, fraccion } from '../_comun/fracciones.js';
import {
  F, mcmEj1, resultadoEj1, respuestaEj1, respuestaEj2, simplificacionesEj2, sumandosEj3, respuestaEj3, bEj4, respuestaEj4,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const cc = (...partes) => cuenta(htmlCuenta(partes));

// --- La expresión de cada ítem, en HTML ----------------------------------------------

export const expresion1 = it => htmlCuenta([F(it.a), it.op, F(it.b)]);
export const expresion2 = it => htmlCuenta([F(it.a), it.op === '*' ? '·' : ':', F(it.b)]);

export function expresion3(it) {
  const f = F(it.f);
  const op = it.tipo === 'resta' ? '-' : '+';
  const izquierda = [f, '·', F(it.x), op, f, '·', F(it.y), '='];
  return htmlCuenta(it.tipo === 'resultado' ? [...izquierda, '□'] : [...izquierda, f, '·', '□']);
}

export function expresion4(it) {
  const a = F(it.a);
  const b = bEj4(it);
  switch (it.tipo) {
    case 'mult': return htmlCuenta(['□', '·', a, '=', b]);
    case 'div-dividendo': return htmlCuenta(['□', ':', a, '=', b]);
    case 'div-divisor': return htmlCuenta([a, ':', '□', '=', b]);
    case 'suma': return htmlCuenta(['□', '+', a, '=', b]);
    default: return htmlCuenta(['□', '-', a, '=', b]);
  }
}

// --- Textos ---------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: 'Sumar y restar', en: 'Adding and subtracting' }, detalle: { es: 'Fracciones con distinto denominador, enteros y negativas', en: 'Fractions with different denominators, whole numbers and negatives' } },
    { nombre: { es: 'Multiplicar y dividir', en: 'Multiplying and dividing' }, detalle: { es: 'Simplifica antes de operar', en: 'Simplify before you calculate' } },
    { nombre: { es: 'Calcula mejor', en: 'Work it out the smart way' }, detalle: { es: 'Saca factor común', en: 'Take out the common factor' } },
    { nombre: { es: 'El número que falta', en: 'The missing number' }, detalle: { es: 'Usa la operación inversa', en: 'Use the inverse operation' } },
  ],
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
    arriba: { es: 'Numerador', en: 'Numerator' },
    abajo: { es: 'Denominador', en: 'Denominator' },
    sin_simplificar: {
      es: 'Tu resultado vale lo mismo que el bueno, pero no está simplificado: se pide la fracción irreducible.',
      en: 'Your result is worth the same as the right one, but it is not simplified: the answer must be in its simplest form.',
    },
    simplificamos: { es: 'Simplificamos hasta que sea irreducible', en: 'We simplify until it cannot be simplified any more' },
  },
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para sumar o restar fracciones con <strong>distinto denominador</strong>, se pasan a un denominador común (el m.c.m. de los denominadores) y se operan los numeradores.</p>
        <p>Un número entero es una fracción de denominador 1: <strong>2 = 2/1</strong>. Con negativas, se cuida el signo: <strong>−1/2 + 1/3 = −3/6 + 2/6 = −1/6</strong>.</p>
        <p>El resultado se escribe <strong>irreducible</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>To add or subtract fractions with <strong>different denominators</strong>, you write them with a common denominator (the LCM of the denominators) and then you work with the numerators.</p>
        <p>A whole number is a fraction with denominator 1: <strong>2 = 2/1</strong>. With negatives, mind the sign: <strong>−1/2 + 1/3 = −3/6 + 2/6 = −1/6</strong>.</p>
        <p>Write the result in its <strong>simplest form</strong>.</p>`,
    },
    pregunta: { es: 'Calcula. Escribe el resultado como fracción irreducible.', en: 'Work it out. Write the result as a fraction in its simplest form.' },
    paso_mcm: {
      es: (da, db, m) => `Buscamos un denominador común: el m.c.m. de ${da} y ${db} es ${m}`,
      en: (da, db, m) => `We look for a common denominator: the LCM of ${da} and ${db} is ${m}`,
    },
    paso_mcm_entero: {
      es: (da, db, m) => `Un entero es una fracción de denominador 1. El m.c.m. de ${da} y ${db} es ${m}`,
      en: (da, db, m) => `A whole number is a fraction with denominator 1. The LCM of ${da} and ${db} is ${m}`,
    },
    paso_equivalentes: { es: 'Escribimos fracciones equivalentes con ese denominador', en: 'We write equivalent fractions with that denominator' },
    paso_operar: { es: 'Operamos los numeradores y dejamos el denominador', en: 'We work with the numerators and keep the denominator' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para <strong>multiplicar</strong> fracciones se multiplican los numeradores y los denominadores. Conviene <strong>simplificar antes</strong>: se divide un numerador y un denominador entre un mismo número.</p>
        <p>Para <strong>dividir</strong>, se multiplica por la inversa: <strong>2/3 : 4/9 = 2/3 · 9/4 = 3/2</strong>.</p>
        <p>Signos: si los dos factores tienen el mismo signo, el resultado es positivo; si son distintos, negativo.</p>`,
      en: `<h2>How it works</h2>
        <p>To <strong>multiply</strong> fractions you multiply the numerators and the denominators. It is better to <strong>simplify first</strong>: divide one numerator and one denominator by the same number.</p>
        <p>To <strong>divide</strong>, you multiply by the reciprocal: <strong>2/3 : 4/9 = 2/3 · 9/4 = 3/2</strong>.</p>
        <p>Signs: if both factors have the same sign, the result is positive; if they are different, it is negative.</p>`,
    },
    pregunta: { es: 'Calcula. Escribe el resultado como fracción irreducible.', en: 'Work it out. Write the result as a fraction in its simplest form.' },
    paso_inversa: { es: 'Dividir es multiplicar por la inversa de la segunda fracción', en: 'Dividing is multiplying by the reciprocal of the second fraction' },
    paso_signo_mas: { es: 'Los dos signos son iguales: el resultado es positivo', en: 'Both signs are the same: the result is positive' },
    paso_signo_menos: { es: 'Los signos son distintos: el resultado es negativo', en: 'The signs are different: the result is negative' },
    paso_simplificar: {
      es: lista => `Simplificamos antes de multiplicar: ${lista}`,
      en: lista => `We simplify before multiplying: ${lista}`,
    },
    par: {
      es: (x, y, g) => `${x} y ${y} se dividen entre ${g}`,
      en: (x, y, g) => `${x} and ${y} are divided by ${g}`,
    },
    paso_multiplicar: { es: 'Multiplicamos arriba y abajo', en: 'We multiply the tops and the bottoms' },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Si un mismo factor aparece en todos los sumandos, se puede <strong>sacar factor común</strong> (propiedad distributiva): <strong>3/4 · 5/7 + 3/4 · 2/7 = 3/4 · (5/7 + 2/7) = 3/4 · 1 = 3/4</strong>.</p>
        <p>Así se hacen menos cuentas. Dentro del paréntesis, las fracciones tienen el mismo denominador: solo se suman (o restan) los numeradores.</p>`,
      en: `<h2>How it works</h2>
        <p>If the same factor appears in every term, you can <strong>take out the common factor</strong> (the distributive property): <strong>3/4 · 5/7 + 3/4 · 2/7 = 3/4 · (5/7 + 2/7) = 3/4 · 1 = 3/4</strong>.</p>
        <p>This way you do fewer calculations. Inside the brackets the fractions have the same denominator: you only add (or subtract) the numerators.</p>`,
    },
    pregunta_hueco: { es: 'Escribe el número que falta (fracción irreducible).', en: 'Write the missing number (as a fraction in its simplest form).' },
    pregunta_resultado: { es: 'Calcula sacando factor común. Escribe el resultado como fracción irreducible.', en: 'Work it out by taking out the common factor. Write the result as a fraction in its simplest form.' },
    paso_factor: { es: 'El factor común es el mismo en los dos términos: lo sacamos', en: 'The common factor is the same in both terms: we take it out' },
    paso_hueco: { es: 'El hueco es lo que queda dentro del paréntesis', en: 'The gap is what is left inside the brackets' },
    paso_suma: { es: 'Dentro del paréntesis, el mismo denominador: se operan los numeradores', en: 'Inside the brackets, the same denominator: we work with the numerators' },
    paso_producto: { es: 'Multiplicamos el factor común por el resultado del paréntesis', en: 'We multiply the common factor by the result of the brackets' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para hallar el número que falta se usa la <strong>operación inversa</strong>: la inversa de sumar es restar, y la de multiplicar es dividir.</p>
        <p>Ejemplo: <strong>□ · 3/4 = 9/8</strong> → □ = 9/8 : 3/4 = 9/8 · 4/3 = <strong>3/2</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>To find the missing number you use the <strong>inverse operation</strong>: the inverse of adding is subtracting, and the inverse of multiplying is dividing.</p>
        <p>Example: <strong>□ · 3/4 = 9/8</strong> → □ = 9/8 : 3/4 = 9/8 · 4/3 = <strong>3/2</strong>.</p>`,
    },
    pregunta: { es: 'Escribe el número que falta como fracción irreducible.', en: 'Write the missing number as a fraction in its simplest form.' },
    mult: { es: 'Un factor desconocido se halla dividiendo el producto entre el otro factor', en: 'An unknown factor is found by dividing the product by the other factor' },
    div_dividendo: { es: 'Si □ : a = b, entonces □ = b · a (multiplicar deshace dividir)', en: 'If □ : a = b, then □ = b · a (multiplying undoes dividing)' },
    div_divisor: { es: 'Si a : □ = b, entonces □ = a : b (el divisor se halla dividiendo el dividendo entre el cociente)', en: 'If a : □ = b, then □ = a : b (the divisor is found by dividing the dividend by the quotient)' },
    suma: { es: 'Un sumando desconocido se halla restando: □ = resultado − sumando', en: 'An unknown term is found by subtracting: □ = result − term' },
    resta: { es: 'Si □ − a = b, entonces □ = b + a (sumar deshace restar)', en: 'If □ − a = b, then □ = b + a (adding undoes subtracting)' },
  },
};

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${cuenta(texto)}.</p>`;
const simplificaSiHaceFalta = (res, r, tt) => (res.esIrreducible() ? [] : [`${tt(TX.comunes.simplificamos)}: ${cc(res, '=', r)}.`]);

export function explica1(it, { tt }) {
  const a = F(it.a);
  const b = F(it.b);
  const m = mcmEj1(it);
  const a2 = fraccion(a.num * (m / a.den), m);
  const b2 = fraccion(b.num * (m / b.den), m);
  const res = resultadoEj1(it);
  const r = respuestaEj1(it);
  const x = TX.ej1;
  const paso1 = (it.tipo === 'entero' ? x.paso_mcm_entero : x.paso_mcm);
  return `${lista([
    `${tt(paso1)(it.a.d, it.b.d, m)}.`,
    `${tt(x.paso_equivalentes)}: ${cc(a, '=', a2)} ${tt({ es: 'y', en: 'and' })} ${cc(b, '=', b2)}.`,
    `${tt(x.paso_operar)}: ${cc(a2, it.op, b2, '=', res)}.`,
    ...simplificaSiHaceFalta(res, r, tt),
  ])}${final(tt, aTexto(r))}`;
}

export function explica2(it, { tt }) {
  const a = F(it.a);
  const b = F(it.b);
  const x = TX.ej2;
  const segundo = it.op === '*' ? b : b.inversa();
  const r = respuestaEj2(it);
  const pasos = [];
  if (it.op === ':') pasos.push(`${tt(x.paso_inversa)}: ${cc(a, ':', b, '=', a, '·', segundo)}.`);
  if (a.num < 0 || b.num < 0) pasos.push(`${tt((a.num < 0) === (b.num < 0) ? x.paso_signo_mas : x.paso_signo_menos)}.`);
  const simp = simplificacionesEj2(it).map(p => tt(x.par)(p.x, p.y, p.g));
  if (simp.length) pasos.push(`${tt(x.paso_simplificar)(simp.join(tt({ es: '; ', en: '; ' })))}.`);
  pasos.push(`${tt(x.paso_multiplicar)}: ${cc(a, '·', segundo, '=', r)}.`);
  return `${lista(pasos)}${final(tt, aTexto(r))}`;
}

export function explica3(it, { tt }) {
  const f = F(it.f);
  const x = F(it.x);
  const y = F(it.y);
  const x3 = TX.ej3;
  const op = it.tipo === 'resta' ? '-' : '+';
  const res = sumandosEj3(it);
  const r = respuestaEj3(it);
  const factor = `${tt(x3.paso_factor)}: ${cc(f, '·', x, op, f, '·', y, '=', f, '·', '(', x, op, y, ')')}.`;
  if (it.tipo === 'resultado') {
    const m = res.aEntero();
    return `${lista([
      factor,
      `${tt(x3.paso_suma)}: ${cc(x, '+', y, '=', res, '=', m)}.`,
      `${tt(x3.paso_producto)}: ${cc(f, '·', m, '=', r)}.`,
    ])}${final(tt, aTexto(r))}`;
  }
  return `${lista([
    factor,
    `${tt(x3.paso_hueco)}: ${cc(x, op, y, '=', res)}.`,
    ...simplificaSiHaceFalta(res, r, tt),
  ])}${final(tt, aTexto(r))}`;
}

export function explica4(it, { tt }) {
  const a = F(it.a);
  const b = bEj4(it);
  const r = respuestaEj4(it);
  const x = TX.ej4;
  let frase;
  let hecho;
  switch (it.tipo) {
    case 'mult': frase = x.mult; hecho = cc('□', '=', b, ':', a, '=', b, '·', a.inversa(), '=', r); break;
    case 'div-dividendo': frase = x.div_dividendo; hecho = cc('□', '=', b, '·', a, '=', r); break;
    case 'div-divisor': frase = x.div_divisor; hecho = cc('□', '=', a, ':', b, '=', a, '·', b.inversa(), '=', r); break;
    case 'suma': frase = x.suma; hecho = cc('□', '=', b, '-', a, '=', r); break;
    default: frase = x.resta; hecho = cc('□', '=', b, '+', a, '=', r);
  }
  return `${lista([`${tt(frase)}.`, `${hecho}.`])}${final(tt, aTexto(r))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------

/** Fallo: lo que escribió el alumno (ya formateado), la explicación del ítem y el nombre del error. */
export function feedback(suya, explicacion, { tt }, error = null) {
  const aviso = error === 'sin-simplificar' ? `<p>${tt(TX.comunes.sin_simplificar)}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${aviso}${explicacion}`;
}
