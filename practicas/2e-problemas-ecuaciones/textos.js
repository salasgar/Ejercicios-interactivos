// Textos de «Problemas con ecuaciones» de 2.º (ficha 28 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import {
  MENOS, PLANTILLAS, ecuaciones, solucionEq, respuesta1, opciones1, frTexto, quedaFr, resto2, respuesta2, CTX2,
  ecuacion3, solucion3, correcta3, OPCIONES_3, ecuacion4, correcta4, nombreError,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${texto}.</p>`;
const NOMS = [['Marta', 'Pablo'], ['Elena', 'Iván'], ['Carla', 'Hugo'], ['Nuria', 'Raúl']];
const MULT = { 2: P('el doble', 'twice'), 3: P('el triple', 'three times'), 4: P('el cuádruple', 'four times'), 5: P('el quíntuple', 'five times') };
const num = (v, idioma) => String(v).replace('.', idioma === 'es' ? ',' : '.');
const dec = (q, idioma) => `${q.n < 0 ? MENOS : ''}${num(Math.abs(q.n / q.d), idioma)}`;
const co = c => (c === 1 ? 'x' : `${c}x`);
const forma = e => `${co(e.a)}${e.b > 0 ? ` + ${e.b}` : e.b < 0 ? ` ${MENOS} ${-e.b}` : ''} = ${e.T}`;

// --- Enunciados de la familia «ecuación» (ej. 1, 3 y 4) -------------------------------------------------------------

export const UNIDAD = {
  edades: P('años', 'years'), reparto: P('cromos', 'cards'), cuerda: P('m', 'm'), consecutivos: P('', ''), patio: P('m', 'm'),
  cuadernos: P('cuadernos', 'notebooks'), bocadillos: P('bocadillos', 'sandwiches'), llaveros: P('llaveros', 'key rings'),
  'padre-hijo': P('años', 'years'), ahorro: P('€', '€'), estanteria: P('cómics', 'comics'),
};
/** «41 €» en español y «€41» en inglés; el resto de unidades, detrás (tarea 78). */
const conUnidad = (n, u, idioma) => (!u ? `${n}` : u === '€' && idioma === 'en' ? `€${n}` : `${n} ${u}`);
const DEFX = {
  edades: (A, B) => P(`la edad de ${B}`, `${B}’s age`),
  reparto: (A, B) => P(`los cromos de ${B}`, `${B}’s cards`),
  cuerda: () => P('lo que mide el trozo corto (m)', 'the length of the short piece (m)'),
  consecutivos: () => P('el menor de los tres números', 'the smallest of the three numbers'),
  patio: () => P('el ancho del patio (m)', 'the width of the yard (m)'),
  cuadernos: () => P('el número de cuadernos', 'the number of notebooks'),
  bocadillos: () => P('el número de bocadillos', 'the number of sandwiches'),
  llaveros: () => P('el número de llaveros', 'the number of key rings'),
  'padre-hijo': (A, B) => P(`la edad de ${B}`, `${B}’s age`),
  ahorro: (A, B) => P(`los euros de ${B}`, `${B}’s euros`),
  estanteria: () => P('el número de cómics', 'the number of comics'),
};
export const defX = (it, idioma) => DEFX[it.pl](...NOMS[it.nom])[idioma];

/** El enunciado (sin preguntar) de una plantilla con sus números. */
export function problema(pl, p, nom, idioma) {
  const [A, B] = NOMS[nom];
  const { x, d, k, q } = p;
  const pr = p.p;
  const S = ecuaciones(PLANTILLAS[pl].familia, p).buena.T;
  const M = k ? MULT[k] : null;
  const t = {
    edades: P(`${A} tiene ${d} años más que ${B}. Entre los dos suman ${S} años. ¿Cuántos años tiene ${B}?`, `${A} is ${d} years older than ${B}. Together they are ${S} years old. How old is ${B}?`),
    reparto: P(`${A} y ${B} reparten ${S} cromos. ${A} se queda con ${d} cromos más que ${B}. ¿Con cuántos cromos se queda ${B}?`, `${A} and ${B} share ${S} cards. ${A} gets ${d} more cards than ${B}. How many cards does ${B} get?`),
    cuerda: P(`Una cuerda de ${S} m se corta en dos trozos. Un trozo mide ${d} m más que el otro. ¿Cuánto mide el trozo corto?`, `A rope ${S} m long is cut into two pieces. One piece is ${d} m longer than the other. How long is the short piece?`),
    consecutivos: P(`La suma de tres números consecutivos es ${S}. ¿Cuál es el menor?`, `The sum of three consecutive numbers is ${S}. Which is the smallest?`),
    patio: P(`Un patio rectangular tiene un perímetro de ${S} m. El largo mide ${d} m más que el ancho. ¿Cuánto mide el ancho?`, `A rectangular yard has a perimeter of ${S} m. The length is ${d} m more than the width. What is the width?`),
    cuadernos: P(`${A} compra unos cuadernos de ${pr} € cada uno y un bolígrafo de ${q} €. Paga ${S} € en total. ¿Cuántos cuadernos compra?`, `${A} buys some notebooks at €${pr} each and a pen for €${q}. ${A} pays €${S} in total. How many notebooks does ${A} buy?`),
    bocadillos: P(`Un grupo pide bocadillos de ${pr} € cada uno y una botella de agua de ${q} €. La cuenta es de ${S} €. ¿Cuántos bocadillos piden?`, `A group orders sandwiches at €${pr} each and a bottle of water for €${q}. The bill is €${S}. How many sandwiches do they order?`),
    llaveros: P(`${A} compra llaveros a ${pr} € cada uno y paga ${q} € de gastos de envío. En total paga ${S} €. ¿Cuántos llaveros compra?`, `${A} buys key rings at €${pr} each and pays €${q} for postage. ${A} pays €${S} in total. How many key rings does ${A} buy?`),
    'padre-hijo': P(`El padre de ${B} tiene ${M?.es} de la edad de ${B}. Entre los dos suman ${S} años. ¿Cuántos años tiene ${B}?`, `${B}’s father is ${M?.en} as old as ${B}. Together they are ${S} years old. How old is ${B}?`),
    ahorro: P(`${A} ha ahorrado ${M?.es} que ${B}. Entre los dos tienen ${S} €. ¿Cuántos euros tiene ${B}?`, `${A} has saved ${M?.en} as much as ${B}. Together they have €${S}. How many euros does ${B} have?`),
    estanteria: P(`En una estantería hay ${S} libros entre novelas y cómics. De novelas hay ${M?.es} que de cómics. ¿Cuántos cómics hay?`, `A shelf has ${S} books, novels and comics. There are ${M?.en} as many novels as comics. How many comics are there?`),
  }[pl];
  void x;
  return t[idioma];
}

// --- Ej. 1 ---------------------------------------------------------------------------------------------------------------

const instr1 = it => (it.modo === 'numero'
  ? P('Plantea la ecuación y resuélvela. Escribe el valor de x (un número).', 'Write the equation and solve it. Type the value of x (a number).')
  : P('¿Qué ecuación plantea este problema?', 'Which equation sets up this problem?'));
export function enunciado1(it, idioma) {
  return `<p class="problema">${problema(it.pl, it.p, it.nom, idioma)}</p>
    <p class="defx">${idioma === 'es' ? 'Sea' : 'Let'} ${cuenta('x')} = ${defX(it, idioma)}.</p>
    <p class="instruccion">${instr1(it)[idioma]}</p>`;
}
/** Los pasos para resolver a·x + b = T (enteros). */
function pasosResolver(e, tt) {
  const pasos = [];
  const f = forma(e);
  if (e.t !== f) pasos.push(`${tt(e.t.includes('(') ? P('Quita los paréntesis y junta', 'Remove the brackets and combine') : P('Junta los términos semejantes', 'Collect the like terms'))}: ${cuenta(f)}`);
  let r = e.T;
  if (e.b !== 0) {
    r = e.T - e.b;
    pasos.push(`${tt(e.b > 0 ? P(`Resta ${e.b} en los dos lados`, `Subtract ${e.b} from both sides`) : P(`Suma ${-e.b} en los dos lados`, `Add ${-e.b} to both sides`))}: ${cuenta(`${co(e.a)} = ${r}`)}`);
  }
  if (e.a !== 1) pasos.push(`${tt(P(`Divide entre ${e.a}`, `Divide by ${e.a}`))}: ${cuenta(`x = ${r} : ${e.a} = ${r / e.a}`)}`);
  return pasos;
}
export function explica1(it, { tt, idioma }) {
  const e = ecuaciones(PLANTILLAS[it.pl].familia, it.p).buena;
  const sol = solucionEq(e).n;
  const u = UNIDAD[it.pl][idioma];
  const pasos = [
    idioma === 'es' ? `Llama x ${defX(it, idioma).replace(/^el /, 'al ').replace(/^(?!al )/, 'a ')}` : `Let x be ${defX(it, idioma)}`,
    `${tt(P('Traduce el enunciado', 'Translate the statement'))}: ${cuenta(e.t)}`,
    ...pasosResolver(e, tt),
  ];
  const conU = `x = ${conUnidad(sol, u, idioma)}`;
  const ult = it.modo === 'ecuacion' ? `${cuenta(e.t)}` : cuenta(conU);
  return `${lista(pasos)}${final(tt, ult)}${it.modo === 'ecuacion' ? `<p>${tt(P('Resuelta, sale', 'Solved, it gives'))} ${cuenta(conU)}.</p>` : ''}`;
}

// --- Ej. 2 ---------------------------------------------------------------------------------------------------------------

const f2 = ([n, d]) => `${n}/${d}`;
export const UNIDAD2 = { ahorros: P('€', '€'), libro: P('páginas', 'pages'), deposito: P('litros', 'litres') };
export function enunciado2(it, idioma) {
  const [a, b] = it.f.map(f2);
  const R = resto2(it);
  const t = {
    ahorros: {
      resto: P(`Marta se gasta ${a} de sus ahorros y le quedan ${R} €. ¿Cuántos euros tenía al principio?`, `Marta spends ${a} of her savings and has €${R} left. How many euros did she have at the start?`),
      dos: P(`Marta se gasta ${a} de sus ahorros en ropa y ${b} de sus ahorros en un regalo. Le quedan ${R} €. ¿Cuántos euros tenía al principio?`, `Marta spends ${a} of her savings on clothes and ${b} of her savings on a present. She has €${R} left. How many euros did she have at the start?`),
      delresto: P(`Marta se gasta ${a} de sus ahorros en ropa y después ${b} de lo que le quedaba en un regalo. Le quedan ${R} €. ¿Cuántos euros tenía al principio?`, `Marta spends ${a} of her savings on clothes and then ${b} of what was left on a present. She has €${R} left. How many euros did she have at the start?`),
    },
    libro: {
      resto: P(`Hugo ha leído ${a} de un libro y le quedan ${R} páginas. ¿Cuántas páginas tiene el libro?`, `Hugo has read ${a} of a book and has ${R} pages left. How many pages does the book have?`),
      dos: P(`Hugo lee ${a} de un libro el sábado y ${b} del libro el domingo. Le quedan ${R} páginas. ¿Cuántas páginas tiene el libro?`, `Hugo reads ${a} of a book on Saturday and ${b} of the book on Sunday. He has ${R} pages left. How many pages does the book have?`),
      delresto: P(`Hugo lee ${a} de un libro el sábado y el domingo ${b} de lo que le quedaba. Le quedan ${R} páginas. ¿Cuántas páginas tiene el libro?`, `Hugo reads ${a} of a book on Saturday and on Sunday ${b} of what was left. He has ${R} pages left. How many pages does the book have?`),
    },
    deposito: {
      resto: P(`Se usan ${a} del agua de un depósito y quedan ${R} litros. ¿Cuántos litros había al principio?`, `${a} of the water in a tank is used and ${R} litres are left. How many litres were there at the start?`),
      dos: P(`De un depósito se sacan ${a} del agua por la mañana y ${b} del agua por la tarde. Quedan ${R} litros. ¿Cuántos litros había al principio?`, `From a tank, ${a} of the water is taken out in the morning and ${b} of the water in the afternoon. ${R} litres are left. How many litres were there at the start?`),
      delresto: P(`De un depósito se sacan ${a} del agua por la mañana y por la tarde ${b} de lo que quedaba. Quedan ${R} litros. ¿Cuántos litros había al principio?`, `From a tank, ${a} of the water is taken out in the morning and in the afternoon ${b} of what was left. ${R} litres are left. How many litres were there at the start?`),
    },
  }[it.ctx][it.tipo];
  return `<p class="problema">${t[idioma]}</p><p class="instruccion">${idioma === 'es' ? 'Escribe la cantidad del principio (un número).' : 'Type the amount at the start (a number).'}</p>`;
}
export function explica2(it, { tt, idioma }) {
  const [a, b] = it.f.map(f2);
  const R = resto2(it);
  const Q = frTexto(quedaFr(it));
  const u = UNIDAD2[it.ctx][idioma];
  const pasos = [];
  if (it.tipo === 'resto') pasos.push(`${tt(P('Se gasta', 'It is spent'))} ${cuenta(a)}. ${tt(P('Queda', 'What is left is'))} ${cuenta(`1 ${MENOS} ${a} = ${Q}`)} ${tt(P('del total', 'of the whole'))}`);
  if (it.tipo === 'dos') pasos.push(`${tt(P('Se gasta', 'It is spent'))} ${cuenta(`${a} + ${b}`)}. ${tt(P('Queda', 'What is left is'))} ${cuenta(`1 ${MENOS} (${a} + ${b}) = ${Q}`)} ${tt(P('del total', 'of the whole'))}`);
  if (it.tipo === 'delresto') {
    pasos.push(`${tt(P('Tras gastar', 'After spending'))} ${cuenta(a)} ${tt(P('queda', 'what is left is'))} ${cuenta(`1 ${MENOS} ${a}`)} ${tt(P('del total', 'of the whole'))}`);
    pasos.push(`${tt(P(`Luego se gasta ${b} de eso: queda`, `Then ${b} of that is spent: what is left is`))} ${cuenta(`(1 ${MENOS} ${a}) · (1 ${MENOS} ${b}) = ${Q}`)} ${tt(P('del total', 'of the whole'))}`);
  }
  pasos.push(`${cuenta(`${Q} · x = ${R}`)} ${tt(P('(x es lo que había al principio)', '(x is the amount at the start)'))}`);
  pasos.push(`${tt(P('Divide lo que queda entre la fracción', 'Divide what is left by the fraction'))}: ${cuenta(`x = ${R} : ${Q} = ${respuesta2(it).n}`)}`);
  return `${lista(pasos)}${final(tt, cuenta(conUnidad(respuesta2(it).n, u, idioma)))}`;
}

// --- Ej. 3 ---------------------------------------------------------------------------------------------------------------

export function problema3(it, idioma) {
  const [A, B] = NOMS[it.nom];
  const p = it.p;
  const t = {
    edades: P(`${A} tiene ${p.d} años más que ${B}. Entre los dos suman ${p.S} años.`, `${A} is ${p.d} years older than ${B}. Together they are ${p.S} years old.`),
    alumnos: P(`En un aula hay ${p.S} alumnos. Hay ${p.d} chicas más que chicos.`, `A class has ${p.S} students. There are ${p.d} more girls than boys.`),
    mochila: P(`${A} compra unos cuadernos de ${p.p} € cada uno y una mochila de ${p.q} €. Paga ${p.T} € en total.`, `${A} buys some notebooks at €${p.p} each and a backpack for €${p.q}. ${A} pays €${p.T} in total.`),
    jardin: P(`El jardín rectangular de una casa tiene un perímetro de ${p.P} m. El largo mide ${p.d} m más que el ancho.`, `The rectangular garden of a house has a perimeter of ${p.P} m. The length is ${p.d} m more than the width.`),
  }[it.ctx];
  return t[idioma];
}
const X3 = {
  edades: (A, B) => P(`la edad de ${B}`, `${B}’s age`),
  alumnos: () => P('el número de chicos', 'the number of boys'),
  mochila: () => P('el número de cuadernos', 'the number of notebooks'),
  jardin: () => P('el ancho del jardín (m)', 'the width of the garden (m)'),
};
export const TXT3 = {
  vale: P('Vale: es un número entero, positivo y razonable', 'It works: it is a whole number, positive and reasonable'),
  'no-entero': P('No vale: tendría que ser un número entero y sale con decimales', 'It does not work: it has to be a whole number and it has decimals'),
  negativa: P('No vale: sale negativa y aquí no puede ser', 'It does not work: it is negative and that is impossible here'),
  'no-creible': P('No vale: es entera y positiva, pero demasiado grande para este problema', 'It does not work: it is whole and positive, but far too big for this problem'),
};
export function enunciado3(it, idioma) {
  const e = ecuacion3(it);
  const v = solucion3(it);
  const [A, B] = NOMS[it.nom];
  return `<p class="problema">${problema3(it, idioma)}</p>
    <p class="defx">${idioma === 'es' ? 'Sea' : 'Let'} ${cuenta('x')} = ${X3[it.ctx](A, B)[idioma]}. ${idioma === 'es' ? 'La ecuación es' : 'The equation is'} ${cuenta(e.t)}.</p>
    <p class="problema">${idioma === 'es' ? 'Al resolverla sale' : 'Solving it gives'} ${cuenta(`x = ${dec(v, idioma)}`)}. ${idioma === 'es' ? '¿Vale esta solución para el problema?' : 'Does this solution work for the problem?'}</p>`;
}
export function explica3(it, { tt, idioma }) {
  const e = ecuacion3(it);
  const v = solucion3(it);
  const val = v.n / v.d;
  const pasos = [
    `${tt(P('Resuelve la ecuación', 'Solve the equation'))} ${cuenta(e.t)}: ${cuenta(`x = ${dec(v, idioma)}`)}`,
    it.ctx === 'jardin'
      ? tt(P('¿Tiene que ser entero? No: es una longitud, puede tener decimales.', 'Does it have to be a whole number? No: it is a length, it can have decimals.'))
      : `${tt(P('¿Es un número entero? (aquí se cuentan personas, objetos o años enteros)', 'Is it a whole number? (here we count whole people, objects or years)'))} ${tt(v.d === 1 ? P('Sí.', 'Yes.') : P('No.', 'No.'))}`,
    `${tt(P('¿Es positivo?', 'Is it positive?'))} ${tt(val > 0 ? P('Sí.', 'Yes.') : P('No.', 'No.'))}`,
    `${tt(P('¿Es un tamaño razonable para este problema?', 'Is it a reasonable size for this problem?'))} ${tt(correcta3(it) === 'no-creible' ? P('No.', 'No.') : val > 0 && v.d === 1 ? P('Sí.', 'Yes.') : P('No se puede decir: ya falla antes.', 'Cannot say: it already fails before.'))}`,
  ];
  return `${lista(pasos)}${final(tt, `«${tt(TXT3[correcta3(it)])}»`)}`;
}
void OPCIONES_3;

// --- Ej. 4 ---------------------------------------------------------------------------------------------------------------

export const LETRAS = ['A', 'B', 'C', 'D'];
export function enunciado4(it, idioma) {
  const e = ecuacion4(it.dada);
  const intro = idioma === 'es' ? 'Este problema se resuelve con la ecuación' : 'This problem is solved with the equation';
  const preg = idioma === 'es' ? '¿Cuál de estos problemas se resuelve con la misma ecuación?' : 'Which of these problems is solved with the same equation?';
  return `<p class="problema">${problema(it.dada.pl, it.dada.p, it.dada.nom, idioma)}</p>
    <p class="defx">${intro} ${cuenta(e.t)}.</p><p class="instruccion">${preg}</p>`;
}
export const textoOpcion4 = (o, idioma) => problema(o.pl, o.p, o.nom, idioma);
export function explica4(it, { tt, idioma }) {
  const pasos = [
    `${tt(P('El problema del enunciado', 'The problem in the statement'))}: ${cuenta(ecuacion4(it.dada).t)}`,
    ...it.opciones.map((o, i) => `${LETRAS[i]}: ${cuenta(ecuacion4(o).t)}`),
    tt(P('Solo una opción da la misma ecuación: mismo tipo de situación y los mismos números.', 'Only one option gives the same equation: the same kind of situation and the same numbers.')),
  ];
  void idioma;
  return `${lista(pasos)}${final(tt, cuenta(`${LETRAS[correcta4(it)]}`))}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Plantea y resuelve', 'Set up and solve'), detalle: P('De un problema a su ecuación y su solución', 'From a problem to its equation and solution') },
    { nombre: P('Fracciones del total o del resto', 'Fractions of the whole or of what is left'), detalle: P('Averigua la cantidad del principio', 'Find the amount at the start') },
    { nombre: P('¿Vale la solución?', 'Does the solution work?'), detalle: P('Entera, positiva y razonable', 'Whole, positive and reasonable') },
    { nombre: P('El mismo problema', 'The same problem'), detalle: P('Busca el que tiene la misma ecuación', 'Find the one with the same equation') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    has_elegido: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    numero: P('Número', 'Number'),
  },
  ej1: {
    introduccion: P(
      `<p>Para resolver un problema con una <strong>ecuación</strong>: 1) elige qué es <strong>x</strong> (lo que se pregunta); 2) traduce el enunciado a una ecuación; 3) resuélvela; 4) contesta a la pregunta.</p>
        <p>«Dos números que suman 30; uno es 6 más que el otro»: si x es el menor, el otro es x + 6, y <strong>x + (x + 6) = 30</strong>. Queda 2x + 6 = 30, 2x = 24, <strong>x = 12</strong>.</p>`,
      `<p>To solve a problem with an <strong>equation</strong>: 1) decide what <strong>x</strong> is (what you are asked); 2) translate the statement into an equation; 3) solve it; 4) answer the question.</p>
        <p>“Two numbers add up to 30; one is 6 more than the other”: if x is the smaller, the other is x + 6, and <strong>x + (x + 6) = 30</strong>. It becomes 2x + 6 = 30, 2x = 24, <strong>x = 12</strong>.</p>`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Si se gasta <strong>3/4</strong> del total, queda <strong>1 − 3/4 = 1/4</strong>. Si ese <strong>1/4</strong> son 30, el total es 30 : 1/4 = 30 · 4 = <strong>120</strong>.</p>
        <p>Si la segunda fracción es «de lo que queda», se multiplica: se gasta 1/2 y luego 1/3 de lo que queda, quedan <strong>1/2 · 2/3 = 1/3</strong> del total.</p>`,
      `<p>If <strong>3/4</strong> of the total is spent, <strong>1 − 3/4 = 1/4</strong> is left. If that <strong>1/4</strong> is 30, the total is 30 : 1/4 = 30 · 4 = <strong>120</strong>.</p>
        <p>If the second fraction is “of what is left”, multiply: 1/2 is spent and then 1/3 of what is left, so <strong>1/2 · 2/3 = 1/3</strong> of the total is left.</p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Al resolver una ecuación sale un número, pero <strong>no siempre vale</strong> como respuesta: si se cuentan personas u objetos tiene que ser <strong>entero</strong>, una edad o una longitud tiene que ser <strong>positiva</strong> y el tamaño tiene que ser <strong>razonable</strong> (nadie tiene 120 años).</p>`,
      `<p>Solving an equation gives a number, but it <strong>does not always work</strong> as an answer: if you count people or objects it has to be <strong>whole</strong>, an age or a length has to be <strong>positive</strong>, and the size has to be <strong>reasonable</strong> (nobody is 120 years old).</p>`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Problemas de historias distintas pueden tener <strong>la misma ecuación</strong>. Lo que importa es cómo se relacionan las cantidades (una suma con una diferencia, un precio por unidad más un extra, «veces»…) y cuáles son los números.</p>`,
      `<p>Problems with different stories can have <strong>the same equation</strong>. What matters is how the quantities are related (a sum with a difference, a price per unit plus an extra, “times”…) and what the numbers are.</p>`,
    ),
  },
  pista: {
    'olvidar-la-diferencia': P('Falta la diferencia que da el enunciado: uno de los dos es x más esa diferencia.', 'The difference from the statement is missing: one of the two is x plus that difference.'),
    'diferencia-al-reves': P('El que tiene más es x más la diferencia, no x menos la diferencia.', 'The one that has more is x plus the difference, not x minus the difference.'),
    'sumando-suelto': P('Hay dos cantidades que sumar: x y la otra, que es x más la diferencia.', 'There are two quantities to add: x and the other one, which is x plus the difference.'),
    'consecutivos-como-multiplos': P('Consecutivos no son múltiplos: cada número es el anterior más 1 (x, x + 1, x + 2).', 'Consecutive numbers are not multiples: each one is the previous plus 1 (x, x + 1, x + 2).'),
    'repetir-el-siguiente': P('Los tres números son distintos: x, x + 1 y x + 2.', 'The three numbers are different: x, x + 1 and x + 2.'),
    'olvidar-un-sumando': P('Hay que sumar todas las cantidades del enunciado, ninguna puede faltar.', 'You have to add all the quantities in the statement; none can be missing.'),
    'dos-lados': P('El perímetro suma los cuatro lados: dos anchos y dos largos.', 'The perimeter adds the four sides: two widths and two lengths.'),
    'diferencia-una-vez': P('Hay dos largos, y cada uno lleva la diferencia: (x + d) dos veces.', 'There are two lengths, and each one includes the difference: (x + d) twice.'),
    'olvidar-el-extra': P('Falta lo que se paga aparte, que se suma al precio de las unidades.', 'The amount paid separately is missing: it is added to the price of the units.'),
    'restar-en-vez-de-sumar': P('Lo que se paga aparte se suma al precio de las unidades, no se resta.', 'The amount paid separately is added to the price of the units, not subtracted.'),
    'extra-por-unidad': P('Lo que se paga aparte se paga una sola vez, no con cada unidad.', 'The amount paid separately is paid only once, not with each unit.'),
    'veces-como-mas': P('«El triple» no es «3 más»: es 3 veces, 3x.', '“Three times” is not “3 more”: it is 3 times, 3x.'),
    'multiplicador-suelto': P('El número de «veces» multiplica a x: es kx, no x + k.', 'The number of “times” multiplies x: it is kx, not x + k.'),
    'olvidar-el-multiplicador': P('Una de las cantidades es x multiplicada por el número de «veces».', 'One of the quantities is x multiplied by the number of “times”.'),
    'contestar-lo-gastado': P('Eso es lo que se gasta. La pregunta es cuánto había al principio.', 'That is what is spent. The question is how much there was at the start.'),
    'contestar-el-resto': P('Eso es lo que queda, no lo que había al principio.', 'That is what is left, not what there was at the start.'),
    'sumar-en-vez-de-restar': P('Lo que se gasta se quita del total: queda 1 menos la fracción, no 1 más.', 'What is spent is taken from the total: what is left is 1 minus the fraction, not 1 plus.'),
    'solo-una-fraccion': P('Se gastan las dos fracciones: hay que quitar las dos.', 'Both fractions are spent: you have to subtract both.'),
    'solo-la-primera': P('Hay una segunda parte, la de lo que queda: también cuenta.', 'There is a second part, the one of what is left: it counts too.'),
    'fraccion-del-total': P('La segunda fracción es de lo que queda, no del total: se multiplica.', 'The second fraction is of what is left, not of the whole: you multiply.'),
    'otra-respuesta': P('Comprueba la cuenta: con tu número no se cumple el enunciado.', 'Check your working: your number does not fit the statement.'),
    'sentido-bien': P('Mira el resultado con calma: no puede ser la respuesta de este problema.', 'Look at the result carefully: it cannot be the answer to this problem.'),
    'sentido-mal': P('La solución es entera, positiva y razonable: sí puede ser la respuesta.', 'The solution is whole, positive and reasonable: it can be the answer.'),
    'sentido-motivo': P('Es verdad que no vale, pero por otro motivo: mira si es entera, positiva y de tamaño razonable.', 'It is true that it does not work, but for another reason: check whether it is whole, positive and of a reasonable size.'),
    'otra-ecuacion': P('Esa historia lleva otra ecuación: fíjate en cómo se relacionan las cantidades y en los números.', 'That story has a different equation: look at how the quantities are related and at the numbers.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);
void respuesta1; void opciones1; void CTX2;
