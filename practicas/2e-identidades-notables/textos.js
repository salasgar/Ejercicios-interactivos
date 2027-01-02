// Textos de «Identidades notables» de 2.º (ficha 26 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import { modeloDeAreas } from '../_comun/polinomios.js';
import {
  pol, txt, binomio, respuesta1, respuesta2, desarrollo3, solucion3, nombreError,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const abs = m => ({ c: Math.abs(m.c), l: m.l });
const cuadr = m => (m.c === 1 && m.l ? `${m.l}²` : `(${txt(m)})²`);
const sq = m => pol(m).potencia(2).aTexto();

/** La figura del producto de dos binomios (modelo de áreas), o '' si no se puede dibujar. */
function figura(filas, columnas, idioma) {
  try {
    return `<div class="figura-areas">${modeloDeAreas({ filas, columnas, idioma }).svg}</div>`;
  } catch {
    return '';
  }
}

// --- Enunciados --------------------------------------------------------------------------------

const instr12 = P('Escribe el desarrollo reducido (x² se escribe x^2).', 'Type the simplified expansion (x² is typed x^2).');
export function enunciado1(it, idioma) {
  const q = P(`Desarrolla ${cuenta(`(${binomio(it.u, it.v)})²`)}.`, `Expand ${cuenta(`(${binomio(it.u, it.v)})²`)}.`);
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${instr12[idioma]}</p>`;
}
const producto2 = it => (it.ord === 'sd'
  ? `(${binomio(it.u, it.v)})(${binomio(it.u, { c: -it.v.c, l: it.v.l })})`
  : `(${binomio(it.u, { c: -it.v.c, l: it.v.l })})(${binomio(it.u, it.v)})`);
export function enunciado2(it, idioma) {
  const q = P(`Desarrolla ${cuenta(producto2(it))}.`, `Expand ${cuenta(producto2(it))}.`);
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${instr12[idioma]}</p>`;
}
/** El desarrollo que se muestra en el ej. 3: el cuadrado ordenado, o u² − v² en ese orden. */
export const textoDesarrollo3 = it => (it.kind === 'cuadrado' ? desarrollo3(it).aTexto() : `${sq(it.u)} − ${sq(it.v)}`);
export function enunciado3(it, idioma) {
  const q = it.kind === 'cuadrado'
    ? P(`Escribe ${cuenta(textoDesarrollo3(it))} como el cuadrado de una suma o de una diferencia.`, `Write ${cuenta(textoDesarrollo3(it))} as the square of a sum or of a difference.`)
    : P(`Escribe ${cuenta(textoDesarrollo3(it))} como el producto de una suma por una diferencia.`, `Write ${cuenta(textoDesarrollo3(it))} as the product of a sum and a difference.`);
  return `<p class="problema">${q[idioma]}</p>`;
}

// --- Explicaciones -------------------------------------------------------------------------------

/** «8 + n», y «8 − n» si el segundo trae su signo («8 + −n» no: tarea 78); `op` es '+' o '−'. Para repetir lo que escribió el alumno. */
export function unir(a, op, b) {
  const neg = /^[−-]/.test(b);
  const resto = neg ? b.replace(/^[−-]\s*/, '') : b;
  return `${a} ${neg === (op === '+') ? '−' : '+'} ${resto}`;
}

/**
 * «Aquí a = 5y y b = 5». Si el binomio ya usa la letra a o la b, se dice con palabras («el primer término es 3a y el segundo,
 * 2b»): «a = 3a y b = 2b» confunde la a de la identidad con la del ejercicio (tarea 78).
 */
function aquí(u, v, tt) {
  if ([u.l, v.l].some(l => /[ab]/.test(l ?? ''))) {
    return tt(P(`Aquí el primer término es ${cuenta(txt(u))} y el segundo, ${cuenta(txt(v))}`, `Here the first term is ${cuenta(txt(u))} and the second is ${cuenta(txt(v))}`));
  }
  return tt(P(`Aquí ${cuenta(`a = ${txt(u)}`)} y ${cuenta(`b = ${txt(v)}`)}`, `Here ${cuenta(`a = ${txt(u)}`)} and ${cuenta(`b = ${txt(v)}`)}`));
}
/** «(2m)² = 4m²», y solo «m²» si no hay nada que calcular (no «m² = m²»). */
const igual = (izq, der) => (izq === der ? der : `${izq} = ${der}`);

export function explica1(it, { tt, idioma }) {
  const { u } = it;
  const v = abs(it.v);
  const resta = it.v.c < 0;
  const a2 = sq(u), ab = pol({ c: 2, l: '' }).multiplicar(pol(u)).multiplicar(pol(v)).aTexto(), b2 = sq(v);
  const pasos = [
    resta
      ? tt(P(`Usa la identidad ${cuenta('(a − b)² = a² − 2ab + b²')}`, `Use the identity ${cuenta('(a − b)² = a² − 2ab + b²')}`))
      : tt(P(`Usa la identidad ${cuenta('(a + b)² = a² + 2ab + b²')}`, `Use the identity ${cuenta('(a + b)² = a² + 2ab + b²')}`)),
    aquí(u, v, tt),
    `${tt(P('El cuadrado del primero', 'The square of the first'))}: ${cuenta(igual(cuadr(u), a2))}`,
    `${tt(P('El doble producto', 'Twice the product'))}: ${cuenta(`2 · ${txt(u)} · ${txt(v)} = ${ab}`)}`,
    `${tt(P('El cuadrado del segundo', 'The square of the second'))}: ${cuenta(igual(cuadr(v), b2))}`,
    `${tt(P('Júntalo', 'Put it together'))}: ${cuenta(`${a2} ${resta ? '−' : '+'} ${ab} + ${b2}`)}`,
  ];
  const fig = figura(binomio(u, it.v), binomio(u, it.v), idioma);
  return `${fig}${lista(pasos)}${final(tt, respuesta1(it).aTexto())}`;
}

export function explica2(it, { tt, idioma }) {
  const { u, v } = it;
  const pasos = [
    tt(P(`Es una suma por una diferencia: ${cuenta('(a + b)(a − b) = a² − b²')}`, `It is a sum times a difference: ${cuenta('(a + b)(a − b) = a² − b²')}`)),
    aquí(u, v, tt),
    `${tt(P('El cuadrado del primero', 'The square of the first'))}: ${cuenta(igual(cuadr(u), sq(u)))}`,
    `${tt(P('El cuadrado del segundo', 'The square of the second'))}: ${cuenta(igual(cuadr(v), sq(v)))}`,
    `${tt(P('Réstalos (no hay término del medio: se cancela)', 'Subtract them (there is no middle term: it cancels)'))}: ${cuenta(`${sq(u)} − ${sq(v)}`)}`,
  ];
  const fig = figura(binomio(u, v), binomio(u, { c: -v.c, l: v.l }), idioma);
  return `${fig}${lista(pasos)}${final(tt, respuesta2(it).aTexto())}`;
}

export function explica3(it, { tt }) {
  const sol = solucion3(it);
  if (it.kind === 'cuadrado') {
    const { u } = it;
    const v = abs(it.v);
    const pasos = [
      tt(P(`Mira el primer y el último término: son cuadrados. ${cuenta(`${sq(u)} = ${cuadr(u)}`)} y ${cuenta(`${sq(v)} = ${cuadr(v)}`)}`, `Look at the first and the last terms: they are squares. ${cuenta(`${sq(u)} = ${cuadr(u)}`)} and ${cuenta(`${sq(v)} = ${cuadr(v)}`)}`)),
      tt(P(`Las raíces son ${cuenta(txt(u))} y ${cuenta(txt(v))}`, `The roots are ${cuenta(txt(u))} and ${cuenta(txt(v))}`)),
      tt(P(`Comprueba el término del medio: ${cuenta(`2 · ${txt(u)} · ${txt(v)} = ${pol({ c: 2, l: '' }).multiplicar(pol(u)).multiplicar(pol(v)).aTexto()}`)}`, `Check the middle term: ${cuenta(`2 · ${txt(u)} · ${txt(v)} = ${pol({ c: 2, l: '' }).multiplicar(pol(u)).multiplicar(pol(v)).aTexto()}`)}`)),
      it.v.c < 0
        ? tt(P('Ese término va con signo menos: es el cuadrado de una diferencia.', 'That term has a minus sign: it is the square of a difference.'))
        : tt(P('Ese término va con signo más: es el cuadrado de una suma.', 'That term has a plus sign: it is the square of a sum.')),
    ];
    return `${lista(pasos)}${final(tt, sol)}`;
  }
  const { u, v } = it;
  const pasos = [
    tt(P('Hay dos términos y se restan: es una diferencia de cuadrados, ' + cuenta('a² − b² = (a + b)(a − b)'), 'There are two terms and they are subtracted: it is a difference of squares, ' + cuenta('a² − b² = (a + b)(a − b)'))),
    tt(P(`Las raíces son ${cuenta(`${sq(u)} → ${txt(u)}`)} y ${cuenta(`${sq(v)} → ${txt(v)}`)}`, `The roots are ${cuenta(`${sq(u)} → ${txt(u)}`)} and ${cuenta(`${sq(v)} → ${txt(v)}`)}`)),
    tt(P('Un factor con la suma de las raíces y otro con su diferencia', 'One factor with the sum of the roots and another with their difference')),
  ];
  return `${lista(pasos)}${final(tt, sol)}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const figIntro = (filas, columnas, idioma) => figura(filas, columnas, idioma);

export const TX = {
  ejercicios: [
    { nombre: P('Cuadrado de una suma o de una diferencia', 'Square of a sum or a difference'), detalle: P('Desarrolla (a + b)² y (a − b)²', 'Expand (a + b)² and (a − b)²') },
    { nombre: P('Suma por diferencia', 'Difference of two squares'), detalle: P('Desarrolla (a + b)(a − b)', 'Expand (a + b)(a − b)') },
    { nombre: P('Al revés', 'The other way round'), detalle: P('Del desarrollo al cuadrado o al producto', 'From the expansion back to the square or the product') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    casilla: P('Casilla', 'Box'),
    comprobar_vacio: P('Rellena todas las casillas.', 'Fill in all the boxes.'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>cuadrado de una suma</strong> no es la suma de los cuadrados: falta el <strong>doble producto</strong>. En el dibujo, el cuadrado de lado x + 3 se parte en cuatro trozos.</p>${figIntro('x + 3', 'x + 3', 'es')}
        <p><strong>(a + b)² = a² + 2ab + b²   ·   (a − b)² = a² − 2ab + b²</strong></p>
        <p><strong>(x + 3)² = x² + 2 · x · 3 + 3² = x² + 6x + 9.   (x − 3)² = x² − 6x + 9.</strong></p>`,
      `<p>The <strong>square of a sum</strong> is not the sum of the squares: the <strong>middle term</strong> is missing. In the picture, the square of side x + 3 is split into four pieces.</p>${figIntro('x + 3', 'x + 3', 'en')}
        <p><strong>(a + b)² = a² + 2ab + b²   ·   (a − b)² = a² − 2ab + b²</strong></p>
        <p><strong>(x + 3)² = x² + 2 · x · 3 + 3² = x² + 6x + 9.   (x − 3)² = x² − 6x + 9.</strong></p>`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Una <strong>suma por una diferencia</strong> de los mismos dos términos da una <strong>diferencia de cuadrados</strong>: los dobles productos se cancelan.</p>${figIntro('x + 5', 'x − 5', 'es')}
        <p><strong>(a + b)(a − b) = a² − b²</strong></p>
        <p><strong>(x + 5)(x − 5) = x² − 5² = x² − 25.</strong></p>`,
      `<p>A <strong>sum times a difference</strong> of the same two terms gives a <strong>difference of squares</strong>: the middle terms cancel out.</p>${figIntro('x + 5', 'x − 5', 'en')}
        <p><strong>(a + b)(a − b) = a² − b²</strong></p>
        <p><strong>(x + 5)(x − 5) = x² − 5² = x² − 25.</strong></p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Para <strong>volver atrás</strong> se mira el desarrollo. Si tiene <strong>tres términos</strong>, con el primero y el último cuadrados y el del medio igual al doble producto de sus raíces, es el cuadrado de un binomio (con el signo del término del medio). Si tiene <strong>dos términos</strong> que se restan y son cuadrados, es una suma por una diferencia.</p>
        <p><strong>x² + 6x + 9 = (x + 3)²   ·   x² − 6x + 9 = (x − 3)²   ·   x² − 25 = (x + 5)(x − 5)</strong></p>`,
      `<p>To <strong>go back</strong>, look at the expansion. If it has <strong>three terms</strong>, with the first and last being squares and the middle one equal to twice the product of their roots, it is the square of a binomial (with the sign of the middle term). If it has <strong>two terms</strong> that are subtracted and are squares, it is a sum times a difference.</p>
        <p><strong>x² + 6x + 9 = (x + 3)²   ·   x² − 6x + 9 = (x − 3)²   ·   x² − 25 = (x + 5)(x − 5)</strong></p>`,
    ),
  },
  pista: {
    'cuadrado-sin-doble-producto': P('Falta el doble producto: (a + b)² no es a² + b².', 'The middle term is missing: (a + b)² is not a² + b².'),
    'doble-producto-sin-2': P('El término del medio es el doble producto: 2ab, no solo ab.', 'The middle term is twice the product: 2ab, not just ab.'),
    'signo-doble-producto': P('El signo del término del medio es el del binomio: más en una suma, menos en una diferencia.', 'The sign of the middle term is the sign in the binomial: plus for a sum, minus for a difference.'),
    'cuadrado-negativo': P('El último término, b², siempre es positivo: un número al cuadrado no es negativo.', 'The last term, b², is always positive: a squared number is never negative.'),
    'coeficiente-sin-elevar': P('Hay que elevar al cuadrado todo el primer término, también el número que acompaña a la letra.', 'You have to square the whole first term, including the number in front of the letter.'),
    'suma-por-diferencia-mas': P('En una suma por diferencia, el segundo cuadrado se resta: a² − b², no a² + b².', 'In a sum times a difference, the second square is subtracted: a² − b², not a² + b².'),
    'suma-por-diferencia-como-cuadrado': P('Una suma por una diferencia no es un cuadrado: no hay término del medio, se cancela.', 'A sum times a difference is not a square: there is no middle term, it cancels out.'),
    'copia-los-cuadrados': P('Dentro del paréntesis van las raíces (x, 3…), no los cuadrados (x², 9…).', 'Inside the brackets go the roots (x, 3…), not the squares (x², 9…).'),
    'signo-del-segundo': P('El signo del segundo término es el del término del medio del desarrollo.', 'The sign of the second term is the sign of the middle term of the expansion.'),
    'no-conjugados': P('Los dos factores llevan los mismos términos: uno con «+» y otro con «−».', 'Both factors have the same two terms: one with “+” and one with “−”.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
