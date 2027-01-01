// Textos de «Métodos de resolución» de 2.º (ficha 31 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { exacto } from '../_comun/polinomios.js';
import { aTexto as textoFraccion } from '../_comun/fracciones.js';
import {
  sistemaDe, solucionDe, textoSolucion, textoEc, textoTermino, datosSustitucion, ecuacionSustituida, datosIgualacion, planDe,
  preparadoDe, planReduccion, solucionPlan, correcta4, tieneParentesis, tieneDenominadores, nombreError, NOMBRES_METODO, OPCIONES4,
  ERRORES_PROPIOS,
} from './logica.js';
import { ERRORES_TIPICOS } from '../_comun/polinomios.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const sistemaHtml = (it, idioma) => `<p class="ecuacion">${sistemaDe(it).aHtml(idioma)}</p>`;
const num = q => textoFraccion(exacto(q));
const ent = n => num(n);
const dos = idioma => (idioma === 'en' ? '÷' : ':');

// --- Enunciados --------------------------------------------------------------------------------

const instr = P(
  'Escribe el valor de x y el de y: números enteros o fracciones (por ejemplo −3 o 5/2).',
  'Type the value of x and the value of y: whole numbers or fractions (for example −3 or 5/2).',
);
const enunciadoDeMetodo = nombre => (it, idioma) => `<p class="problema">${P(`Resuelve el sistema por ${nombre.es}.`, `Solve the system by ${nombre.en}.`)[idioma]}</p>${sistemaHtml(it, idioma)}<p class="instruccion">${instr[idioma]}</p>`;
export const enunciado1 = enunciadoDeMetodo(P('sustitución', 'substitution'));
export const enunciado2 = enunciadoDeMetodo(P('igualación', 'equating'));
export const enunciado3 = enunciadoDeMetodo(P('reducción', 'elimination'));
export const enunciado4 = (it, idioma) => `<p class="problema">${P('¿Qué método es el más cómodo para resolver este sistema?', 'Which method is the easiest for solving this system?')[idioma]}</p>${sistemaHtml(it, idioma)}`;
export const enunciado5 = (it, idioma) => `<p class="problema">${P('Prepara el sistema y resuélvelo.', 'Tidy the system up and solve it.')[idioma]}</p>${sistemaHtml(it, idioma)}<p class="instruccion">${instr[idioma]}</p>`;

export const OPCIONES = Object.fromEntries(OPCIONES4.map(m => [m, NOMBRES_METODO[m]]));

// --- Explicaciones -------------------------------------------------------------------------------

const final = (it, tt) => `<p>${tt(P('La solución es', 'The solution is'))} ${cuenta(textoSolucion(it))}.</p>`;
// Tarea 79: con la letra ya sola (número 1) no se escribe «x = −5 → x = −5 : 1 = −5».
const despejeFinal = (A, letra, B, idioma, valor) => (A.num === 1 && A.den === 1
  ? `${letra} = ${num(B)}`
  : `${textoTermino(A, letra)} = ${num(B)} → ${letra} = ${num(B)} ${dos(idioma)} ${A.num < 0 || A.den !== 1 ? `(${num(A)})` : num(A)} = ${num(valor)}`);

export function explica1(it, { tt, idioma }) {
  const d = datosSustitucion(it);
  const { A, B } = ecuacionSustituida(d);
  const sol = solucionDe(it);
  const sustituida = d.otraEcuacion.replace(new RegExp(d.s, 'g'), `(${d.expr})`);
  const pasos = [
    tt(P(`La ${d.s} ya está despejada: ${d.s} = ${d.expr}. Sustituye la ${d.s} por eso (entre paréntesis) en la otra ecuación`, `${d.s} is already isolated: ${d.s} = ${d.expr}. Replace ${d.s} with that (in brackets) in the other equation`)) + `: ${cuenta(sustituida)}`,
    tt(P(`Quita el paréntesis, junta términos y despeja la ${d.o}`, `Remove the bracket, collect terms and solve for ${d.o}`)) + `: ${cuenta(despejeFinal(A, d.o, B, idioma, sol[d.o]))}`,
    tt(P(`Vuelve a ${d.s} = ${d.expr} con ${d.o} = ${num(sol[d.o])}`, `Go back to ${d.s} = ${d.expr} with ${d.o} = ${num(sol[d.o])}`)) + `: ${cuenta(`${d.s} = ${num(sol[d.s])}`)}`,
  ];
  return lista(pasos) + final(it, tt);
}

export function explica2(it, { tt, idioma }) {
  const d = datosIgualacion(it);
  const sol = solucionDe(it);
  const A = d.m1.restar(d.m2), B = d.n2.restar(d.n1);
  const pasos = [
    tt(P(`Las dos ecuaciones tienen la ${d.s} despejada: iguala las dos expresiones`, `Both equations have ${d.s} isolated: set the two expressions equal`)) + `: ${cuenta(`${d.expr1} = ${d.expr2}`)}`,
    tt(P(`Pasa las ${d.o} a un miembro y los números al otro, y despeja la ${d.o}`, `Move the ${d.o} terms to one side and the numbers to the other, and solve for ${d.o}`)) + `: ${cuenta(despejeFinal(A, d.o, B, idioma, sol[d.o]))}`,
    tt(P(`Sustituye ${d.o} = ${num(sol[d.o])} en cualquiera de las dos: ${d.s} = ${d.expr1}`, `Substitute ${d.o} = ${num(sol[d.o])} into either one: ${d.s} = ${d.expr1}`)) + `: ${cuenta(`${d.s} = ${num(sol[d.s])}`)}`,
  ];
  return lista(pasos) + final(it, tt);
}

const quien = (p, i) => {
  const en = i === 'en';
  if (p.k2 === 1) return en ? `multiply the 1st equation by ${p.k1} (the 2nd stays as it is)` : `multiplica la 1.ª ecuación por ${p.k1} (la 2.ª se queda igual)`;
  if (p.k1 === 1) return en ? `multiply the 2nd equation by ${p.k2} (the 1st stays as it is)` : `multiplica la 2.ª ecuación por ${p.k2} (la 1.ª se queda igual)`;
  return en ? `multiply the 1st equation by ${p.k1} and the 2nd by ${p.k2}` : `multiplica la 1.ª ecuación por ${p.k1} y la 2.ª por ${p.k2}`;
};

function pasosReduccion(g1, g2, p, { tt, idioma }) {
  const sol = solucionPlan(p);
  const multiplica = (k, g) => textoEc(k * g.a, k * g.b, k * g.c);
  const pasos = [];
  const ecuaciones = (k1, k2) => `${cuenta(multiplica(k1, g1))} ${tt(P('y', 'and'))} ${cuenta(multiplica(k2, g2))}`;
  if (p.k1 > 1 || p.k2 > 1) {
    pasos.push(tt(P(
      `Para eliminar la ${p.elim} hay que igualar sus números (en valor absoluto, el m.c.m. es ${Math.abs(p.ce1) * p.k1}): ${quien(p, 'es')}`,
      `To eliminate ${p.elim}, make its numbers equal (in absolute value, the LCM is ${Math.abs(p.ce1) * p.k1}): ${quien(p, 'en')}`,
    )) + `: ${ecuaciones(p.k1, p.k2)}`);
  } else {
    pasos.push(tt(P(`Los números de la ${p.elim} ya son iguales (o contrarios): no hace falta multiplicar`, `The numbers of ${p.elim} are already equal (or opposite): no need to multiply`)));
  }
  const accion = p.s === -1 ? P('Resta las dos ecuaciones (los números de la letra tienen el mismo signo)', 'Subtract the two equations (the numbers of the letter have the same sign)') : P('Suma las dos ecuaciones (los números de la letra son contrarios)', 'Add the two equations (the numbers of the letter are opposite)');
  pasos.push(`${tt(accion)}: ${cuenta(`${textoTermino(p.A, p.resto)} = ${ent(p.B)}`)}`);
  pasos.push(tt(P(`Despeja la ${p.resto}`, `Solve for ${p.resto}`)) + `: ${cuenta(despejeFinal(exacto(p.A), p.resto, exacto(p.B), idioma, sol.resto))}`);
  pasos.push(tt(P(`Sustituye ${p.resto} = ${num(sol.resto)} en la 1.ª ecuación y despeja la ${p.elim}`, `Substitute ${p.resto} = ${num(sol.resto)} into the 1st equation and solve for ${p.elim}`)) + `: ${cuenta(`${textoTermino(exacto(p.ce1), p.elim)} = ${num(exacto(p.c1).restar(exacto(p.cr1).multiplicar(sol.resto)))}${p.ce1 === 1 ? '' : ` → ${p.elim} = ${num(sol.elim)}`}`)}`);
  return pasos;
}

export function explica3(it, textos) {
  const [g1, g2] = sistemaDe(it).formaGeneral().map(({ a, b, c }) => ({ a: a.valor(), b: b.valor(), c: c.valor() }));
  return lista(pasosReduccion(g1, g2, planDe(it), textos)) + final(it, textos.tt);
}

export function explica4(it, { tt }) {
  const buena = correcta4(it);
  const razon = {
    sustitucion: P('una de las letras ya está despejada: se sustituye en la otra ecuación', 'one letter is already isolated: substitute it into the other equation'),
    igualacion: P('las dos ecuaciones tienen la misma letra despejada: basta igualar las dos expresiones', 'both equations have the same letter isolated: just set the two expressions equal'),
    reduccion: P('los números de una letra son iguales o contrarios: sumando o restando las ecuaciones desaparece', 'the numbers of one letter are equal or opposite: adding or subtracting the equations eliminates it'),
  }[buena];
  return `<p>${tt(P('El más cómodo es', 'The easiest is'))} ${cuenta(tt(NOMBRES_METODO[buena]))}: ${tt(razon)}.</p>${final(it, tt)}`;
}

export function explica5(it, textos) {
  const { tt } = textos;
  const [g1, g2] = preparadoDe(it);
  const pasos = [];
  if (tieneParentesis(it)) pasos.push(tt(P('Quita los paréntesis: el número de fuera multiplica a todos los términos de dentro (un menos delante cambia todos los signos)', 'Remove the brackets: the number outside multiplies every term inside (a minus in front changes all the signs)')));
  if (tieneDenominadores(it)) pasos.push(tt(P('Quita los denominadores: multiplica cada ecuación por el m.c.m. de sus denominadores, sin olvidar ningún término', 'Clear the fractions: multiply each equation by the LCM of its denominators, without missing any term')));
  // Tarea 79: si una ecuación se ha dividido entre un número (−2x − 2y = 8 → −x − y = 4), se dice.
  const divididas = [g1, g2].map((g, i) => [i + 1, g.entre]).filter(([, k]) => k > 1);
  const simplifica = divididas.length ? P(
    `, y simplifica dividiendo ${divididas.map(([n, k]) => `la ${n}.ª entre ${k}`).join(' y ')}`,
    `, and simplify by dividing ${divididas.map(([n, k]) => `the ${n === 1 ? '1st' : '2nd'} by ${k}`).join(' and ')}`,
  ) : P('', '');
  pasos.push(tt(P(`Pasa las letras a la izquierda y los números a la derecha${simplifica.es}`, `Put the letters on the left and the numbers on the right${simplifica.en}`)) + `: ${cuenta(textoEc(g1.a, g1.b, g1.c))} ${tt(P('y', 'and'))} ${cuenta(textoEc(g2.a, g2.b, g2.c))}`);
  pasos.push(...pasosReduccion(g1, g2, planReduccion(g1, g2), textos));
  return lista(pasos) + final(it, tt);
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (linea1, linea2, linea3, linea4) => `<p><strong>${linea1}</strong></p><p>${linea2}</p><p>${linea3}</p><p><strong>${linea4}</strong></p>`;

export const TX = {
  ejercicios: [
    { nombre: P('Sustitución', 'Substitution'), detalle: P('Despeja una letra y sustitúyela', 'Isolate a letter and substitute it') },
    { nombre: P('Igualación', 'Equating'), detalle: P('Iguala las dos expresiones', 'Set the two expressions equal') },
    { nombre: P('Reducción', 'Elimination'), detalle: P('Suma o resta las ecuaciones', 'Add or subtract the equations') },
    { nombre: P('¿Qué método?', 'Which method?'), detalle: P('Elige el método más cómodo', 'Pick the easiest method') },
    { nombre: P('Prepara antes', 'Tidy it up first'), detalle: P('Quita paréntesis o denominadores y resuelve', 'Remove brackets or fractions, then solve') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    tu_eleccion: P('Has elegido', 'You chose'),
  },
  ej1: {
    introduccion: P(
      `<p>En la <strong>sustitución</strong> se usa una letra que ya está despejada: se <strong>sustituye</strong> en la otra ecuación (entre paréntesis), se resuelve esa ecuación y se vuelve a la despejada para hallar la otra letra.</p>
        ${ejemplo('y = 2x − 1 ;  3x + y = 9', '3x + (2x − 1) = 9 → 5x = 10', 'x = 2', 'y = 2·2 − 1 = 3')}`,
      `<p>In <strong>substitution</strong> you use a letter that is already isolated: <strong>substitute</strong> it into the other equation (in brackets), solve that equation, and go back to the isolated one to find the other letter.</p>
        ${ejemplo('y = 2x − 1 ;  3x + y = 9', '3x + (2x − 1) = 9 → 5x = 10', 'x = 2', 'y = 2·2 − 1 = 3')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En la <strong>igualación</strong> las dos ecuaciones tienen la <strong>misma letra despejada</strong>: se igualan las dos expresiones, se resuelve la ecuación que sale y se sustituye en una de las dos para hallar la otra letra.</p>
        ${ejemplo('y = 3x − 2 ;  y = x + 4', '3x − 2 = x + 4 → 2x = 6', 'x = 3', 'y = 3 + 4 = 7')}`,
      `<p>In <strong>equating</strong> both equations have the <strong>same letter isolated</strong>: set the two expressions equal, solve the resulting equation and substitute into one of them to find the other letter.</p>
        ${ejemplo('y = 3x − 2 ;  y = x + 4', '3x − 2 = x + 4 → 2x = 6', 'x = 3', 'y = 3 + 4 = 7')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En la <strong>reducción</strong> se suman o se restan las dos ecuaciones para que una letra <strong>desaparezca</strong>. Si sus números no son iguales ni contrarios, antes se multiplica cada ecuación por lo que haga falta (con el <strong>m.c.m.</strong>). Se multiplican <strong>todos</strong> los términos, también el de la derecha.</p>
        ${ejemplo('2x + 3y = 13 ;  2x − y = 1', 'Restamos (los 2x son iguales): 4y = 12', 'y = 3', 'x = (13 − 9) : 2 = 2')}`,
      `<p>In <strong>elimination</strong> you add or subtract the two equations so that one letter <strong>disappears</strong>. If its numbers are not equal or opposite, first multiply each equation by what is needed (using the <strong>LCM</strong>). Multiply <strong>every</strong> term, also the one on the right.</p>
        ${ejemplo('2x + 3y = 13 ;  2x − y = 1', 'Subtract (the 2x terms are equal): 4y = 12', 'y = 3', 'x = (13 − 9) ÷ 2 = 2')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>El mejor método depende del sistema: si hay una letra <strong>despejada</strong>, sustitución; si las dos ecuaciones tienen la <strong>misma letra despejada</strong>, igualación; si los números de una letra son <strong>iguales o contrarios</strong>, reducción.</p>`,
      `<p>The best method depends on the system: if a letter is <strong>isolated</strong>, substitution; if both equations have the <strong>same letter isolated</strong>, equating; if the numbers of a letter are <strong>equal or opposite</strong>, elimination.</p>`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Si hay <strong>paréntesis</strong> o <strong>denominadores</strong>, primero se preparan las ecuaciones: se quitan los paréntesis (el número de fuera multiplica a todo lo de dentro), se multiplica por el <strong>m.c.m.</strong> para quitar denominadores (todos los términos) y se dejan las letras a la izquierda y los números a la derecha. Después se resuelve con el método que convenga.</p>
        ${ejemplo('2(x + y) = 10 ;  x − y = 1', '2x + 2y = 10 ;  x − y = 1', 'Sumamos (tras multiplicar la 2.ª por 2): 4x = 12', 'x = 3, y = 2')}`,
      `<p>If there are <strong>brackets</strong> or <strong>fractions</strong>, prepare the equations first: remove the brackets (the number outside multiplies everything inside), multiply by the <strong>LCM</strong> to clear the fractions (every term), and leave the letters on the left and the numbers on the right. Then solve with whichever method suits.</p>
        ${ejemplo('2(x + y) = 10 ;  x − y = 1', '2x + 2y = 10 ;  x − y = 1', 'Add (after multiplying the 2nd by 2): 4x = 12', 'x = 3, y = 2')}`,
    ),
  },
  pista: {
    'sustitucion-sin-parentesis': P('Al sustituir hay que poner la expresión entre paréntesis: el número de fuera multiplica a todos sus términos.', 'When substituting, put the expression in brackets: the number outside multiplies every term.'),
    'sustitucion-transponer-sin-signo': P('Un número que pasa al otro lado del = cambia de signo.', 'A number that crosses the = sign changes sign.'),
    'sustitucion-dividir-al-reves': P('Al despejar, el resultado se divide entre el número que acompaña a la letra, no al revés.', 'When isolating, divide the result by the number in front of the letter, not the other way round.'),
    'igualar-sumando-constantes': P('Al pasar un número al otro miembro cambia de signo: se restan los números, no se suman.', 'A number that changes side changes sign: subtract the numbers, do not add them.'),
    'igualar-sumando-coeficientes': P('Al pasar la letra al otro miembro cambia de signo: se restan los números de la letra, no se suman.', 'A letter term that changes side changes sign: subtract the numbers in front of the letter, do not add them.'),
    'igualar-dividir-al-reves': P('Al despejar, el resultado se divide entre el número que acompaña a la letra, no al revés.', 'When isolating, divide the result by the number in front of the letter, not the other way round.'),
    'reduccion-sumar-constantes': P('Si restas las ecuaciones, también se restan los números de la derecha.', 'If you subtract the equations, subtract the numbers on the right too.'),
    'reduccion-sin-multiplicar-c': P('Al multiplicar una ecuación hay que multiplicar todos sus términos, también el de la derecha.', 'When you multiply an equation, multiply every term, also the one on the right.'),
    'reduccion-signo-combinar': P('Si los números de la letra que quieres eliminar tienen el mismo signo se restan las ecuaciones; si son contrarios, se suman. Y lo mismo con la otra letra.', 'If the numbers of the letter you want to eliminate have the same sign, subtract the equations; if they are opposite, add them. Do the same with the other letter.'),
    'reduccion-sustituir-signo': P('Al volver a una ecuación para hallar la otra letra, cuida los signos al pasar los términos.', 'When going back to an equation to find the other letter, watch the signs when moving terms.'),
    'parentesis-solo-primero': P('El número de fuera multiplica a todos los términos del paréntesis, no solo al primero.', 'The number outside multiplies every term in the bracket, not just the first one.'),
    'menos-parentesis-solo-primero': P('Un menos delante del paréntesis cambia el signo de todos los términos de dentro.', 'A minus before the bracket changes the sign of every term inside.'),
    'mcm-solo-al-primero': P('Al quitar denominadores se multiplica todo el numerador, no solo su primer término.', 'When clearing fractions, multiply the whole numerator, not just its first term.'),
    'sin-multiplicar-enteros': P('Al quitar denominadores hay que multiplicar también los términos que no tienen denominador.', 'When clearing fractions, also multiply the terms that have no denominator.'),
    'menos-delante-de-fraccion': P('Un menos delante de una fracción cambia el signo de todo el numerador.', 'A minus before a fraction changes the sign of the whole numerator.'),
    'sustitucion-dice-igualacion': P('Una letra está despejada y la otra ecuación no: no se pueden igualar dos expresiones; se sustituye.', 'One letter is isolated and the other equation is not: there are no two expressions to equate; substitute.'),
    'sustitucion-dice-reduccion': P('Hay una letra ya despejada: sustituir es más directo que preparar las ecuaciones para reducir.', 'A letter is already isolated: substituting is more direct than preparing the equations to eliminate.'),
    'igualacion-dice-sustitucion': P('Las dos ecuaciones tienen la misma letra despejada: basta igualar las dos expresiones.', 'Both equations have the same letter isolated: just set the two expressions equal.'),
    'igualacion-dice-reduccion': P('Las dos ecuaciones tienen la misma letra despejada: igualar es más directo que reducir.', 'Both equations have the same letter isolated: equating is more direct than eliminating.'),
    'reduccion-dice-sustitucion': P('Ninguna letra está despejada; en cambio una letra tiene números iguales o contrarios: sumando o restando desaparece.', 'No letter is isolated; instead one letter has equal or opposite numbers: adding or subtracting eliminates it.'),
    'reduccion-dice-igualacion': P('Ninguna letra está despejada; en cambio una letra tiene números iguales o contrarios: sumando o restando desaparece.', 'No letter is isolated; instead one letter has equal or opposite numbers: adding or subtracting eliminates it.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(TX.pista);
export const ERRORES_CON_NOMBRE = [...Object.keys(ERRORES_PROPIOS), ...Object.keys(ERRORES_TIPICOS)];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);
export const explicaDe = (ej, it, textos) => [null, explica1, explica2, explica3, explica4, explica5][ej](it, textos);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
