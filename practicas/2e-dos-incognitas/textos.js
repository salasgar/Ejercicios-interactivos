// Textos de «Ecuaciones con dos incógnitas» de 2.º (ficha 30 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé»
// y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { monomio } from '../_comun/polinomios.js';
import {
  ecuacionDe, sistemaDe, solucion1, partes1, textoSolucion3, textoNumero, numeroTexto, textoPar, nombreError, ERRORES_PROPIOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ecHtml = (ec, idioma) => `<p class="ecuacion">${ec.aHtml(idioma)}</p>`;
const dos = idioma => (idioma === 'en' ? '÷' : ':');
const par = n => (n < 0 ? `(${numeroTexto(n)})` : numeroTexto(n));

// --- Enunciados --------------------------------------------------------------------------------

const instr1 = P('Escribe el valor: un número entero o una fracción (por ejemplo −3 o 5/2).', 'Type the value: a whole number or a fraction (for example −3 or 5/2).');
export const enunciado1 = (it, idioma) => `<p class="problema">${P(
  `En la ecuación siguiente, ¿cuánto vale <strong>${it.otra}</strong> cuando <strong>${it.dada} = ${numeroTexto(it.valor)}</strong>?`,
  `In the equation below, what is <strong>${it.otra}</strong> when <strong>${it.dada} = ${numeroTexto(it.valor)}</strong>?`,
)[idioma]}</p>${ecHtml(ecuacionDe(it.eq), idioma)}<p class="instruccion">${instr1[idioma]}</p>`;

export const enunciado2 = (it, idioma) => `<p class="problema">${P('¿Qué par de valores es solución del sistema?', 'Which pair of values is the solution of the system?')[idioma]}</p><p class="ecuacion">${(() => {
  const [e1, e2] = sistemaDe(it);
  return `<span class="sistema" style="display:inline-block;vertical-align:middle;border-left:2px solid currentColor;border-radius:.6em 0 0 .6em;padding:.15em 0 .15em .5em"><span style="display:block;white-space:nowrap">${e1.aHtml(idioma)}</span><span style="display:block;white-space:nowrap">${e2.aHtml(idioma)}</span></span>`;
})()}</p>`;

export const enunciado3 = (it, idioma) => `<p class="problema">${P(
  `Despeja <strong>${it.letra}</strong> en la ecuación.`,
  `Make <strong>${it.letra}</strong> the subject of the equation.`,
)[idioma]}</p>${ecHtml(ecuacionDe(it.eq), idioma)}<p class="instruccion">${P(
  `Escribe lo que queda al otro lado del igual (por ejemplo 5 − 3x/2 o (10 − 3x)/2).`,
  `Type what is left on the other side of the equals sign (for example 5 − 3x/2 or (10 − 3x)/2).`,
)[idioma]}</p>`;

// --- Explicaciones -------------------------------------------------------------------------------

/** Compone `t1 + t2` con el signo de cada término cuidado (un término que empieza por «−» se resta). */
const suma = (t1, t2) => (t2.startsWith('−') ? `${t1} − ${t2.slice(1)}` : `${t1} + ${t2}`);

/** Ej. 1: sustituye, calcula, pasa al otro miembro y divide. */
export function explica1(it, { tt, idioma }) {
  const { a, b, c, dada, valor, otra } = it;
  const { ad, ab } = partes1(it);
  const k = ad * valor;
  const term = (coef, letra) => (coef === 1 ? letra : coef === -1 ? `−${letra}` : `${numeroTexto(coef)}${letra}`);
  const producto = (coef, v) => (Math.abs(coef) === 1 ? (coef === 1 ? par(v) : `−${par(v)}`) : `${numeroTexto(coef)}·${par(v)}`);
  const sustituida = dada === 'x' ? suma(producto(a, valor), term(b, 'y')) : suma(term(a, 'x'), producto(b, valor));
  const calculada = dada === 'x' ? suma(numeroTexto(k), term(b, 'y')) : suma(term(a, 'x'), numeroTexto(k));
  const rhs = c - k;
  const sol = solucion1(it);
  const pasos = [
    `${tt(P(`Sustituye ${dada} por ${numeroTexto(valor)}`, `Replace ${dada} with ${numeroTexto(valor)}`))}: ${cuenta(`${sustituida} = ${numeroTexto(c)}`)}`,
    // Tarea 79: con «6 + 7y = 55» no hay nada que multiplicar; no se repite la línea.
    ...(calculada === sustituida ? [] : [`${tt(P('Haz la multiplicación', 'Do the multiplication'))}: ${cuenta(`${calculada} = ${numeroTexto(c)}`)}`]),
    `${tt(P('Pasa el número al otro miembro (cambia de signo)', 'Move the number to the other side (it changes sign)'))}: ${cuenta(`${term(ab, otra)} = ${numeroTexto(c)} ${k < 0 ? '+' : '−'} ${Math.abs(k)} = ${numeroTexto(rhs)}`)}`,
  ];
  if (ab !== 1) pasos.push(`${tt(P(`Divide entre ${numeroTexto(ab)}`, `Divide by ${numeroTexto(ab)}`))}: ${cuenta(`${otra} = ${numeroTexto(rhs)} ${dos(idioma)} ${par(ab)} = ${textoNumero(sol)}`)}`);
  return `${lista(pasos)}<p>${tt(P('La solución es', 'The answer is'))} ${cuenta(`${otra} = ${textoNumero(sol)}`)}.</p>`;
}

/** Ej. 2: se prueba cada par en las dos ecuaciones, con los valores de los dos miembros. */
export function explica2(it, { tt }) {
  const ecs = sistemaDe(it);
  const filas = it.opciones.map(o => {
    const v = { x: o.x, y: o.y };
    const partes = ecs.map((e, j) => {
      const l = e.izqP.evaluar(v), r = e.derP.evaluar(v);
      const ok = l.equals(r);
      return `${tt(P(`${j + 1}.ª`, j === 0 ? '1st' : '2nd'))}: ${cuenta(`${textoNumero(l)} ${ok ? '=' : '≠'} ${textoNumero(r)}`)} ${ok ? '✓' : '✗'}`;
    });
    return `<li>${cuenta(textoPar(o))}: ${partes.join(' · ')}</li>`;
  });
  return `<p>${tt(P(
    'Un par es solución del sistema si cumple <strong>las dos</strong> ecuaciones a la vez. Se sustituye cada par y se comparan los dos miembros de cada ecuación:',
    'A pair is a solution of the system if it satisfies <strong>both</strong> equations at once. Substitute each pair and compare the two sides of each equation:',
  ))}</p><ul class="pasos-ayuda">${filas.join('')}</ul><p>${tt(P('Solo cumple las dos', 'Only this pair satisfies both'))}: ${cuenta(textoPar(it.opciones[it.correcta]))}.</p>`;
}

/** Ej. 3: pasa lo demás al otro miembro y divide entre el coeficiente. */
export function explica3(it, { tt, idioma }) {
  const ec = ecuacionDe(it.eq);
  const T = it.letra;
  const enIzq = ec.izqP.coeficiente({ [T]: 1 }).num !== 0;
  const p = enIzq ? ec.izqP.restar(ec.derP) : ec.derP.restar(ec.izqP);
  const alfa = p.coeficiente({ [T]: 1 });
  const resto = p.restar(monomio(alfa, { [T]: 1 }));
  const rhs = resto.opuesto();
  const entre = rhs.terminos().length > 1 ? `(${rhs.aTexto()})` : rhs.aTexto();
  const pasos = [
    `${tt(P(
      `Deja el término con ${T} solo en un miembro: lo demás pasa al otro miembro cambiando de signo`,
      `Leave the ${T} term alone on one side: everything else moves to the other side and changes sign`,
    ))}: ${cuenta(`${monomio(alfa, { [T]: 1 }).aTexto()} = ${rhs.aTexto()}`)}`,
  ];
  const alfaTexto = textoNumero(alfa);
  if (!(alfa.num === 1 && alfa.den === 1)) {
    pasos.push(`${tt(P(
      `Divide <strong>todos</strong> los términos entre ${alfaTexto}, el número que acompaña a ${T}`,
      `Divide <strong>every</strong> term by ${alfaTexto}, the number in front of ${T}`,
    ))}: ${cuenta(`${T} = ${entre} ${dos(idioma)} ${alfa.num < 0 || alfa.den !== 1 ? `(${alfaTexto})` : alfaTexto} = ${textoSolucion3(it)}`)}`);
  }
  return `${lista(pasos)}<p>${tt(P('Queda', 'You get'))} ${cuenta(`${T} = ${textoSolucion3(it)}`)}.</p>`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Soluciones de una ecuación', 'Solutions of an equation'), detalle: P('Halla el valor de una incógnita, dada la otra', 'Find the value of one unknown, given the other') },
    { nombre: P('¿Cuál es solución del sistema?', 'Which pair solves the system?'), detalle: P('El par que cumple las dos ecuaciones', 'The pair that satisfies both equations') },
    { nombre: P('Despeja', 'Make y the subject'), detalle: P('Deja una incógnita sola en un miembro', 'Leave one unknown alone on one side') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    tu_eleccion: P('Has elegido', 'You chose'),
  },
  ej1: {
    introduccion: P(
      `<p>Una ecuación como <strong>2x + y = 7</strong> tiene <strong>dos incógnitas</strong> y muchas soluciones: cada solución es un <strong>par</strong> de valores (x, y) que la cumple. Si te dan el valor de una incógnita, lo <strong>sustituyes</strong> y te queda una ecuación con una sola incógnita.</p>
        ${ejemplo('2x + y = 7, con x = 3', '2·3 + y = 7 → 6 + y = 7', 'y = 7 − 6', 'y = 1')}`,
      `<p>An equation like <strong>2x + y = 7</strong> has <strong>two unknowns</strong> and many solutions: each solution is a <strong>pair</strong> of values (x, y) that satisfies it. If you are given the value of one unknown, <strong>substitute</strong> it and you get an equation with only one unknown.</p>
        ${ejemplo('2x + y = 7, with x = 3', '2·3 + y = 7 → 6 + y = 7', 'y = 7 − 6', 'y = 1')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>sistema</strong> son dos ecuaciones con las mismas incógnitas. Un par (x, y) es solución del sistema si cumple <strong>las dos</strong> ecuaciones: si cumple solo una, no vale. Para comprobarlo se sustituye el par en cada ecuación.</p>
        ${ejemplo('x + y = 5 y x − y = 1, con x = 3 e y = 2', '3 + 2 = 5 ✓   3 − 2 = 1 ✓', 'Cumple las dos', 'Es solución')}`,
      `<p>A <strong>system</strong> is two equations with the same unknowns. A pair (x, y) is a solution of the system if it satisfies <strong>both</strong> equations: if it satisfies only one, it is not a solution. To check, substitute the pair in each equation.</p>
        ${ejemplo('x + y = 5 and x − y = 1, with x = 3 and y = 2', '3 + 2 = 5 ✓   3 − 2 = 1 ✓', 'It satisfies both', 'It is a solution')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p><strong>Despejar</strong> una incógnita es dejarla sola en un miembro. Lo demás pasa al otro miembro <strong>cambiando de signo</strong>, y si la incógnita tiene un número delante, se <strong>divide todo</strong> entre ese número.</p>
        ${ejemplo('2x + 3y = 12, despejamos y', '3y = 12 − 2x', 'y = (12 − 2x) : 3', 'y = 4 − 2x/3')}`,
      `<p>To <strong>make an unknown the subject</strong> is to leave it alone on one side. Everything else moves to the other side and <strong>changes sign</strong>, and if the unknown has a number in front, you <strong>divide everything</strong> by that number.</p>
        ${ejemplo('2x + 3y = 12, make y the subject', '3y = 12 − 2x', 'y = (12 − 2x) ÷ 3', 'y = 4 − 2x/3')}`,
    ),
  },
  pista: {
    'sustituir-sin-signo': P('Al pasar un número al otro miembro, cambia de signo: si suma, pasa restando.', 'A number that moves to the other side changes sign: if it is added, it moves subtracting.'),
    'sin-dividir': P('Falta dividir entre el número que acompaña a la incógnita.', 'You still need to divide by the number in front of the unknown.'),
    'divide-solo-un-termino': P('Hay que dividir todos los términos del otro miembro, no solo uno.', 'Divide every term on the other side, not just one.'),
    'valor-en-la-otra-letra': P('El valor dado es de la otra incógnita: hay que sustituirlo donde corresponde.', 'The given value belongs to the other unknown: substitute it in the right place.'),
    'signo-del-coeficiente': P('Si el número que acompaña a la incógnita es negativo, el signo menos también se pasa al dividir.', 'If the number in front of the unknown is negative, its minus sign comes along when you divide.'),
    'solo-la-primera': P('Ese par cumple la primera ecuación, pero no la segunda: tiene que cumplir las dos.', 'That pair satisfies the first equation but not the second: it must satisfy both.'),
    'solo-la-segunda': P('Ese par cumple la segunda ecuación, pero no la primera: tiene que cumplir las dos.', 'That pair satisfies the second equation but not the first: it must satisfy both.'),
    'x-e-y-cambiadas': P('Ese par tiene los valores de x e y intercambiados: el primero es x y el segundo es y.', 'That pair has the values of x and y swapped: the first is x and the second is y.'),
    'signo-de-x': P('Ese par tiene x con el signo cambiado: al sustituir, alguna ecuación no se cumple.', 'That pair has the sign of x changed: when you substitute, one of the equations fails.'),
    'signo-de-y': P('Ese par tiene y con el signo cambiado: al sustituir, alguna ecuación no se cumple.', 'That pair has the sign of y changed: when you substitute, one of the equations fails.'),
    'signo-de-los-dos': P('Ese par tiene los dos signos cambiados: al sustituir, alguna ecuación no se cumple.', 'That pair has both signs changed: when you substitute, one of the equations fails.'),
    'despeja-la-otra': P('Has despejado la otra incógnita: aquí hay que dejar sola la que dice el enunciado.', 'You made the other unknown the subject: leave alone the one the question asks for.'),
    'sin-cambiar-signo': P('Al pasar los términos al otro miembro cambian de signo.', 'Terms that move to the other side change sign.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
