// Textos de «Polinomios» de 2.º (ficha 58 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback) son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import { modeloDeAreas } from '../_comun/polinomios.js';
import {
  pol, escribir, respuesta1, respuesta2, respuesta3, celda4, producto4, polinomio5, respuesta5,
  figura4, nombreError, txtTermino,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const fmt = (terminos, l) => escribir(terminos, l);
const figura = html => `<div class="figura-areas">${html}</div>`;
const signado = t => (t.startsWith('−') ? `− ${t.slice(1)}` : `+ ${t}`);
const par = (terminos, l) => `(${fmt(terminos, l)})`;
const kTxt = it => txtTermino(it.k, it.l);

// --- Enunciados --------------------------------------------------------------------------------

const instr = P('Escribe el resultado reducido (x² se escribe x^2).', 'Type the simplified result (x² is typed x^2).');
const instrNum = P('Escribe un número entero.', 'Type a whole number.');
const instrCelda = P('Escribe el monomio que va en la celda con «?» (x² se escribe x^2).', 'Type the term that goes in the cell marked “?” (x² is typed x^2).');
const instrFactor = P('Escribe el factor común y lo que queda en el paréntesis (x² se escribe x^2).', 'Type the common factor and what is left inside the bracket (x² is typed x^2).');

export function enunciado1(it, idioma) {
  const e = cuenta(fmt(it.escrito, it.l));
  const q = it.kind === 'reduce'
    ? P(`Reduce ${e} (junta los términos semejantes).`, `Simplify ${e} (collect the like terms).`)
    : it.kind === 'grado'
      ? P(`¿Cuál es el grado del polinomio ${e}?`, `What is the degree of the polynomial ${e}?`)
      : P(`¿Cuál es el término independiente del polinomio ${e}? (Si no tiene, escribe 0.)`, `What is the constant term of the polynomial ${e}? (If it has none, type 0.)`);
  const ins = it.kind === 'reduce' ? instr : instrNum;
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${ins[idioma]}</p>`;
}
export function enunciado2(it, idioma) {
  const e = cuenta(`${par(it.P, it.l)} ${it.op === '+' ? '+' : '−'} ${par(it.Q, it.l)}`);
  const q = it.op === '+' ? P(`Suma: ${e}.`, `Add: ${e}.`) : P(`Resta: ${e}.`, `Subtract: ${e}.`);
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${instr[idioma]}</p>`;
}
export function enunciado3(it, idioma) {
  const e = cuenta(`${kTxt(it)} · ${par(it.Q, it.l)}`);
  return `<p class="problema">${P(`Multiplica: ${e}.`, `Multiply: ${e}.`)[idioma]}</p><p class="instruccion">${instr[idioma]}</p>`;
}
export function enunciado4(it, idioma) {
  const e = cuenta(`${par(it.A, it.l)}${par(it.B, it.l)}`);
  const fig = figura(figura4(it, idioma).svg);
  if (it.kind === 'celda') {
    return `<p class="problema">${P(`Para multiplicar ${e} se usa esta tabla.`, `To multiply ${e} this table is used.`)[idioma]}</p>${fig}<p class="instruccion">${instrCelda[idioma]}</p>`;
  }
  return `<p class="problema">${P(`Multiplica ${e} (la tabla te ayuda).`, `Multiply ${e} (the table helps).`)[idioma]}</p>${fig}<p class="instruccion">${instr[idioma]}</p>`;
}
export function enunciado5(it, idioma) {
  const e = cuenta(polinomio5(it).aTexto());
  return `<p class="problema">${P(`Saca factor común en ${e}.`, `Take out the common factor in ${e}.`)[idioma]}</p><p class="instruccion">${instrFactor[idioma]}</p>`;
}

// --- Explicaciones -------------------------------------------------------------------------------

export function explica1(it, { tt }) {
  const { l } = it;
  const r = respuesta1(it);
  if (it.kind === 'reduce') {
    const pasos = [
      tt(P('Dos términos son semejantes si llevan la misma letra con el mismo exponente: se suman sus números y el exponente no cambia.', 'Two terms are like terms if they have the same letter with the same power: add their numbers and the power stays the same.')),
      `${tt(P('Términos escritos', 'Terms written'))}: ${cuenta(fmt(it.escrito, l))}`,
      `${tt(P('Tras juntar los semejantes', 'After collecting like terms'))}: ${cuenta(r.aTexto())}`,
    ];
    return `${lista(pasos)}${final(tt, r.aTexto())}`;
  }
  const red = pol(it.escrito, l);
  if (it.kind === 'grado') {
    const pasos = [
      tt(P('El grado es el mayor exponente de la letra entre todos los términos, sin importar el orden en que están escritos.', 'The degree is the largest power of the letter among all the terms, whatever order they are written in.')),
      `${tt(P('Exponentes', 'Powers'))}: ${cuenta(it.escrito.map(([, e]) => e).join(', '))}`,
    ];
    return `${lista(pasos)}${final(tt, String(respuesta1(it)))}`;
  }
  const pasos = [
    tt(P('El término independiente es el que no lleva letra, con su signo. Si no hay ninguno, es 0.', 'The constant term is the one without a letter, with its sign. If there is none, it is 0.')),
    `${tt(P('El polinomio', 'The polynomial'))}: ${cuenta(red.aTexto())}`,
  ];
  return `${lista(pasos)}${final(tt, String(respuesta1(it)).replace('-', '−'))}`; // «−8», no «-8» (tarea 78)
}

export function explica2(it, { tt }) {
  const r = respuesta2(it);
  const pasos = it.op === '+'
    ? [
      tt(P('Quita los paréntesis (al sumar, los signos no cambian) y junta los términos semejantes.', 'Remove the brackets (when adding, the signs do not change) and collect like terms.')),
      `${tt(P('Sin paréntesis', 'Without brackets'))}: ${cuenta(`${fmt(it.P, it.l)} + ${fmt(it.Q, it.l)}`.replace('+ −', '− '))}`, // «− 2 − 3n²», no «− 2 −3n²» (tarea 78)
    ]
    : [
      tt(P('Al restar, cambia el signo de TODOS los términos del segundo paréntesis.', 'When subtracting, change the sign of ALL the terms in the second bracket.')),
      `${tt(P('El opuesto del segundo', 'The opposite of the second'))}: ${cuenta(pol(it.Q, it.l).opuesto().aTexto())}`,
      `${tt(P('Sin paréntesis', 'Without brackets'))}: ${cuenta(`${fmt(it.P, it.l)} ${signado(pol(it.Q, it.l).opuesto().aTexto())}`)}`,
    ];
  pasos.push(`${tt(P('Junta los semejantes', 'Collect like terms'))}: ${cuenta(r.aTexto())}`);
  return `${lista(pasos)}${final(tt, r.aTexto())}`;
}

export function explica3(it, { tt }) {
  const r = respuesta3(it);
  const K = kTxt(it);
  const productos = it.Q.map(t => `${K} · ${txtTermino(t, it.l)} = ${pol([it.k], it.l).multiplicar(pol([t], it.l)).aTexto()}`);
  const pasos = [
    tt(P('Propiedad distributiva: el monomio multiplica a CADA término del paréntesis (con su signo).', 'Distributive property: the term multiplies EACH term in the bracket (with its sign).')),
    tt(P('Se multiplican los números y se suman los exponentes de la letra.', 'Multiply the numbers and add the powers of the letter.')),
    ...productos.map(p => cuenta(p)),
  ];
  return `${lista(pasos)}${final(tt, r.aTexto())}`;
}

export function explica4(it, { tt, idioma }) {
  const { l } = it;
  if (it.kind === 'celda') {
    const a = txtTermino(it.A[it.cell[0]], l), b = txtTermino(it.B[it.cell[1]], l);
    const pasos = [
      tt(P('Cada celda es el producto de lo que hay en su fila por lo que hay en su columna.', 'Each cell is the product of its row label and its column label.')),
      `${tt(P('En esa celda', 'In that cell'))}: ${cuenta(`${a} · ${b} = ${celda4(it).aTexto()}`)}`,
      tt(P('Se multiplican los números (con la regla de los signos) y se suman los exponentes.', 'Multiply the numbers (with the sign rule) and add the powers.')),
    ];
    return `${lista(pasos)}${final(tt, celda4(it).aTexto())}`;
  }
  const celdas = [];
  for (const a of it.A) for (const b of it.B) celdas.push(pol([a], l).multiplicar(pol([b], l)).aTexto());
  let fig = '';
  try { fig = figura(modeloDeAreas({ filas: it.A.map(t => pol([t], l)), columnas: it.B.map(t => pol([t], l)), rotularCeldas: true, idioma }).svg); } catch { /* sin figura */ }
  const pasos = [
    tt(P('Multiplica cada término del primer paréntesis por cada término del segundo (son las celdas de la tabla).', 'Multiply each term of the first bracket by each term of the second (these are the cells of the table).')),
    `${tt(P('Los productos', 'The products'))}: ${cuenta(celdas.join(' ; '))}`,
    `${tt(P('Junta los semejantes', 'Collect like terms'))}: ${cuenta(producto4(it).aTexto())}`,
  ];
  return `${fig}${lista(pasos)}${final(tt, producto4(it).aTexto())}`;
}

export function explica5(it, { tt }) {
  const { factor, cociente } = respuesta5(it);
  const pasos = [
    tt(P('Busca el mayor número que divide a todos los coeficientes y la letra con el menor exponente que está en TODOS los términos.', 'Find the largest number that divides all the coefficients and the letter with the smallest power that is in ALL the terms.')),
    `${tt(P('Factor común', 'Common factor'))}: ${cuenta(factor.aTexto())}`,
    tt(P('Divide cada término entre el factor común: eso es lo que queda dentro del paréntesis.', 'Divide each term by the common factor: that is what is left inside the bracket.')),
  ];
  return `${lista(pasos)}${final(tt, `${factor.aTexto()}(${cociente.aTexto()})`)}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

const figIntro = (filas, columnas, idioma) => {
  try { return figura(modeloDeAreas({ filas, columnas, rotularCeldas: true, idioma }).svg); } catch { return ''; }
};

export const TX = {
  ejercicios: [
    { nombre: P('Reconoce y ordena', 'Recognise and simplify'), detalle: P('Grado, término independiente y reducción', 'Degree, constant term and simplifying') },
    { nombre: P('Suma y resta', 'Add and subtract'), detalle: P('Suma y resta de polinomios', 'Adding and subtracting polynomials') },
    { nombre: P('Monomio por polinomio', 'Term times polynomial'), detalle: P('Propiedad distributiva', 'The distributive property') },
    { nombre: P('Polinomio por polinomio', 'Polynomial times polynomial'), detalle: P('Multiplica con la tabla de áreas', 'Multiply with the area table') },
    { nombre: P('Saca factor común', 'Take out the common factor'), detalle: P('Del polinomio al producto', 'From the polynomial to a product') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    casilla_factor: P('Factor común', 'Common factor'),
    casilla_parentesis: P('Dentro del paréntesis', 'Inside the bracket'),
  },
  ej1: {
    introduccion: P(
      `<p>Un <strong>polinomio</strong> es una suma de términos. El <strong>grado</strong> es el mayor exponente; el <strong>término independiente</strong> es el que no lleva letra. Los términos <strong>semejantes</strong> (misma letra y mismo exponente) se juntan sumando sus números.</p>
        <p><strong>3x + 5 + 2x² − x + 4 = 2x² + 2x + 9.   Grado 2. Término independiente 9.</strong></p>`,
      `<p>A <strong>polynomial</strong> is a sum of terms. The <strong>degree</strong> is the largest power; the <strong>constant term</strong> is the one without a letter. <strong>Like terms</strong> (same letter and same power) are collected by adding their numbers.</p>
        <p><strong>3x + 5 + 2x² − x + 4 = 2x² + 2x + 9.   Degree 2. Constant term 9.</strong></p>`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Al <strong>sumar</strong> se quitan los paréntesis y se juntan los semejantes. Al <strong>restar</strong> cambian de signo <strong>todos</strong> los términos del segundo paréntesis.</p>
        <p><strong>(3x² + 2x) − (x² − 5x + 1) = 3x² + 2x − x² + 5x − 1 = 2x² + 7x − 1.</strong></p>`,
      `<p>When <strong>adding</strong>, remove the brackets and collect like terms. When <strong>subtracting</strong>, the sign of <strong>all</strong> the terms in the second bracket changes.</p>
        <p><strong>(3x² + 2x) − (x² − 5x + 1) = 3x² + 2x − x² + 5x − 1 = 2x² + 7x − 1.</strong></p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Un monomio por un polinomio: <strong>propiedad distributiva</strong>. Se multiplica por cada término; los números se multiplican y los exponentes se suman.</p>
        <p><strong>2x · (x² − 3x + 4) = 2x³ − 6x² + 8x.</strong></p>`,
      `<p>A term times a polynomial: the <strong>distributive property</strong>. Multiply by each term; the numbers are multiplied and the powers are added.</p>
        <p><strong>2x · (x² − 3x + 4) = 2x³ − 6x² + 8x.</strong></p>`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para multiplicar dos polinomios se multiplica <strong>cada término del primero por cada término del segundo</strong>. La tabla de áreas lo ordena: cada celda es fila · columna. Después se juntan los semejantes.</p>${figIntro([monomio1('x', 1), monomio1('x', 0, 2)], [monomio1('x', 1), monomio1('x', 0, -3)], 'es')}
        <p><strong>(x + 2)(x − 3) = x² − 3x + 2x − 6 = x² − x − 6.</strong></p>`,
      `<p>To multiply two polynomials, multiply <strong>each term of the first by each term of the second</strong>. The area table keeps it tidy: each cell is row · column. Then collect like terms.</p>${figIntro([monomio1('x', 1), monomio1('x', 0, 2)], [monomio1('x', 1), monomio1('x', 0, -3)], 'en')}
        <p><strong>(x + 2)(x − 3) = x² − 3x + 2x − 6 = x² − x − 6.</strong></p>`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p><strong>Sacar factor común</strong> es lo contrario de la propiedad distributiva: se busca el mayor número que divide a todos los coeficientes y la letra que está en todos los términos (con su menor exponente), y se divide cada término entre él.</p>
        <p><strong>6x³ + 9x² − 3x = 3x(2x² + 3x − 1).</strong></p>`,
      `<p><strong>Taking out the common factor</strong> is the opposite of the distributive property: find the largest number that divides all the coefficients and the letter that is in every term (with its smallest power), and divide each term by it.</p>
        <p><strong>6x³ + 9x² − 3x = 3x(2x² + 3x − 1).</strong></p>`,
    ),
  },
  pista: {
    'sumar-exponentes-al-sumar': P('Al sumar términos semejantes solo se suman los números; el exponente no cambia.', 'When adding like terms you only add the numbers; the power does not change.'),
    'juntar-no-semejantes': P('Un número y un término con letra no son semejantes: no se pueden juntar.', 'A number and a term with a letter are not like terms: they cannot be combined.'),
    'grado-primer-termino': P('El grado es el mayor exponente de todos, no el del primer término que está escrito.', 'The degree is the largest power of all, not that of the first term written.'),
    'grado-numero-de-terminos': P('El grado no es el número de términos: es el mayor exponente.', 'The degree is not the number of terms: it is the largest power.'),
    'independiente-primer-termino': P('El término independiente es el que no lleva letra, esté donde esté.', 'The constant term is the one without a letter, wherever it is.'),
    'independiente-ultimo-termino': P('El término independiente es el que no lleva letra, no el último que está escrito.', 'The constant term is the one without a letter, not the last one written.'),
    'independiente-signo': P('El signo también es parte del término: −4 no es lo mismo que 4.', 'The sign is part of the term too: −4 is not the same as 4.'),
    'restar-solo-el-primero': P('Al restar, el signo menos afecta a todos los términos del paréntesis, no solo al primero.', 'When subtracting, the minus sign affects every term in the bracket, not just the first.'),
    'restar-sumando': P('Al restar hay que cambiar el signo de los términos del segundo paréntesis, no sumarlos tal cual.', 'When subtracting you must change the signs in the second bracket, not add them as they are.'),
    'distributiva-solo-primero': P('El monomio multiplica a todos los términos del paréntesis, no solo al primero.', 'The term multiplies every term in the bracket, not just the first.'),
    'distributiva-signo': P('Cuidado con los signos: al multiplicar por un número negativo cambian todos.', 'Mind the signs: multiplying by a negative number changes them all.'),
    'sumar-coeficientes-al-multiplicar': P('Al multiplicar, los números se multiplican (no se suman); los exponentes sí se suman.', 'When multiplying, the numbers are multiplied (not added); the powers are added.'),
    'multiplicar-exponentes': P('Al multiplicar potencias de la misma letra, los exponentes se suman (no se multiplican).', 'When multiplying powers of the same letter, the powers are added (not multiplied).'),
    'signo-de-la-celda': P('Revisa la regla de los signos: más por menos da menos, menos por menos da más.', 'Check the sign rule: plus times minus is minus, minus times minus is plus.'),
    'producto-sin-cruzados': P('Faltan los productos cruzados: cada término multiplica a cada término.', 'The cross products are missing: every term multiplies every term.'),
    'signo-del-ultimo': P('Revisa el signo del último producto: es el producto de los dos números, con la regla de los signos.', 'Check the sign of the last product: it is the product of the two numbers, using the sign rule.'),
    'factor-comun-incompleto': P('Aún se puede sacar más: el factor común es el mayor posible (número y letra).', 'More can still be taken out: the common factor is the largest possible (number and letter).'),
    'factor-comun-sin-dividir-letras': P('Si sacas la letra, hay que dividirla también dentro del paréntesis (baja su exponente).', 'If you take out the letter, you must also divide it inside the bracket (lower its power).'),
    'factor-comun-sin-el-uno': P('Si un término es justo el factor común, dentro del paréntesis queda un 1, no desaparece.', 'If a term is exactly the common factor, a 1 is left inside the bracket; it does not vanish.'),
    'factor-sin-sacar': P('Hay que sacar algo: el factor común no puede ser 1.', 'You have to take something out: the common factor cannot be 1.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;

function monomio1(l, e, c = 1) { return pol([[c, e]], l); }

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
