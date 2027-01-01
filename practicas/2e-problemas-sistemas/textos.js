// Textos de «Problemas con sistemas» de 2.º (ficha 33 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { fmt, eur, textosSistema, htmlSistema, nombreError, ERRORES_PROPIOS, MENOS } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const dos = idioma => (idioma === 'en' ? '÷' : ':');

// --- Contextos: enunciado y significado de x e y -----------------------------------------------------

const PAREJAS = [
  { es: ['cuaderno', 'cuadernos'], en: ['notebook', 'notebooks'], es2: ['bolígrafo', 'bolígrafos'], en2: ['pen', 'pens'], un: ['un', 'un'] },
  { es: ['bocadillo', 'bocadillos'], en: ['sandwich', 'sandwiches'], es2: ['refresco', 'refrescos'], en2: ['soft drink', 'soft drinks'], un: ['un', 'un'] },
  { es: ['camiseta', 'camisetas'], en: ['T-shirt', 'T-shirts'], es2: ['gorra', 'gorras'], en2: ['cap', 'caps'], un: ['una', 'una'] },
  { es: ['libro', 'libros'], en: ['book', 'books'], es2: ['revista', 'revistas'], en2: ['magazine', 'magazines'], un: ['un', 'una'] },
];
const uds = (n, [s, p]) => `${n} ${n === 1 ? s : p}`;
const VECES = { 2: P('el doble', 'twice'), 3: P('el triple', 'three times'), 4: P('el cuádruple', 'four times') };

/** { texto, x, y }: el enunciado y lo que es cada incógnita (con artículo), todo { es, en }. */
export function contexto(d) {
  const [[a1, b1, c1], [a2, b2, c2]] = d.eqs;
  const n = fmt;
  switch (d.ctx) {
    case 'numeros-suma-dif': return {
      texto: P(`La suma de dos números naturales es ${n(c1)} y su diferencia es ${n(c2)}.`, `The sum of two natural numbers is ${n(c1, 'en')} and their difference is ${n(c2, 'en')}.`),
      x: P('el número mayor', 'the larger number'), y: P('el número menor', 'the smaller number'),
    };
    case 'numeros-multiplo': return {
      texto: P(`Dos números naturales suman ${n(c1)} y uno de ellos es ${-b2} veces el otro.`, `Two natural numbers add up to ${n(c1, 'en')} and one of them is ${-b2} times the other.`),
      x: P('el número mayor', 'the larger number'), y: P('el número menor', 'the smaller number'),
    };
    case 'edades-dif': return {
      texto: P(`Entre una madre y su hijo suman ${c1} años y ella es ${c2} años mayor que él.`, `A mother and her son are ${c1} years old together, and she is ${c2} years older than him.`),
      x: P('la edad de la madre', 'the mother’s age'), y: P('la edad del hijo', 'the son’s age'),
    };
    case 'edades-multiplo': return {
      texto: P(`Una madre tiene ${-b2} veces la edad de su hijo, y entre los dos suman ${c1} años.`, `A mother is ${-b2} times as old as her son, and together they are ${c1} years old.`),
      x: P('la edad de la madre', 'the mother’s age'), y: P('la edad del hijo', 'the son’s age'),
    };
    case 'entradas': return {
      texto: P(`En un cine se han vendido ${c1} entradas: las de adulto a ${eur(a2, 'es')} y las de niño a ${eur(b2, 'es')}. Se han recaudado ${eur(c2, 'es')}.`,
        `A cinema has sold ${c1} tickets: adult ones at ${eur(a2, 'en')} and children’s ones at ${eur(b2, 'en')}. It has taken ${eur(c2, 'en')}.`),
      x: P('el número de entradas de adulto', 'the number of adult tickets'), y: P('el número de entradas de niño', 'the number of children’s tickets'),
    };
    case 'billetes': return {
      texto: P(`En una caja hay ${c1} billetes, unos de ${eur(a2, 'es')} y otros de ${eur(b2, 'es')}, y en total hay ${eur(c2, 'es')}.`,
        `A box holds ${c1} banknotes, some of ${eur(a2, 'en')} and some of ${eur(b2, 'en')}, ${eur(c2, 'en')} in total.`),
      x: P(`el número de billetes de ${eur(a2, 'es')}`, `the number of ${eur(a2, 'en')} notes`), y: P(`el número de billetes de ${eur(b2, 'es')}`, `the number of ${eur(b2, 'en')} notes`),
    };
    case 'granja': return {
      texto: P(`En una granja hay ${c1} animales entre gallinas y conejos, y se cuentan ${c2} patas en total.`, `On a farm there are ${c1} animals, hens and rabbits, and ${c2} legs in total.`),
      x: P('el número de gallinas', 'the number of hens'), y: P('el número de conejos', 'the number of rabbits'),
    };
    case 'mezcla': return {
      texto: P(`Se mezclan ${c1} kg de dos tipos de café, uno de ${a2} €/kg y otro de ${b2} €/kg, y la mezcla cuesta ${eur(c2, 'es')} en total.`,
        `${c1} kg of two kinds of coffee are mixed, one at €${a2}/kg and one at €${b2}/kg, and the mix costs ${eur(c2, 'en')} in total.`),
      x: P(`los kg del café de ${a2} €/kg`, `the kg of the €${a2}/kg coffee`), y: P(`los kg del café de ${b2} €/kg`, `the kg of the €${b2}/kg coffee`),
    };
    case 'articulos': {
      const A = PAREJAS[d.par];
      const f = (p, q, c, idioma) => {
        const [u1, u2] = idioma === 'en' ? [A.en, A.en2] : [A.es, A.es2];
        return idioma === 'en' ? `${uds(p, u1)} and ${uds(q, u2)} cost ${eur(c, 'en')}` : `${uds(p, u1)} y ${uds(q, u2)} cuestan ${eur(c, 'es')}`;
      };
      return {
        texto: P(`${f(a1, b1, c1, 'es')}, y ${f(a2, b2, c2, 'es')}. ¿Cuánto cuesta cada artículo?`, `${f(a1, b1, c1, 'en')}, and ${f(a2, b2, c2, 'en')}. How much does each item cost?`),
        x: P(`el precio de ${A.un[0]} ${A.es[0]} (en €)`, `the price of a ${A.en[0]} (in €)`), y: P(`el precio de ${A.un[1]} ${A.es2[0]} (en €)`, `the price of a ${A.en2[0]} (in €)`),
      };
    }
    case 'rectangulo': return {
      texto: P(`El perímetro de un rectángulo mide ${c1} cm y el largo es ${c2} cm mayor que el ancho.`, `The perimeter of a rectangle is ${c1} cm and the length is ${c2} cm more than the width.`),
      x: P('el largo (en cm)', 'the length (in cm)'), y: P('el ancho (en cm)', 'the width (in cm)'),
    };
    default: return {
      texto: P(`La suma de dos números es ${c1} y ${VECES[a2].es} de su suma es ${c2}.`, `The sum of two numbers is ${c1} and ${VECES[a2].en} their sum is ${c2}.`),
      x: P('el primer número', 'the first number'), y: P('el segundo número', 'the second number'),
    };
  }
}

const llamar = d => { const c = contexto(d); return P(`Llamamos <strong>x</strong> = ${c.x.es} e <strong>y</strong> = ${c.y.es}.`, `Let <strong>x</strong> = ${c.x.en} and <strong>y</strong> = ${c.y.en}.`); };
const problema = (d, idioma) => `<p class="problema">${contexto(d).texto[idioma]}</p>`;
const sistemaHtml = (eqs, idioma) => `<p class="ecuacion">${htmlSistema(eqs, idioma)}</p>`;

// --- Enunciados ----------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => `${problema(it.d, idioma)}<p>${llamar(it.d)[idioma]}</p><p class="instruccion">${P('¿Qué sistema plantea el problema?', 'Which system does the problem give?')[idioma]}</p>`;
export const enunciado2 = (it, idioma) => `${problema(it.d, idioma)}<p>${llamar(it.d)[idioma]}</p><p class="instruccion">${P(
  'Plantea el sistema, resuélvelo y escribe el valor de x y el de y (un número entero o con decimales, por ejemplo 12 o 7,5).',
  'Set up the system, solve it and type the value of x and of y (a whole number or with decimals, for example 12 or 7.5).',
)[idioma]}</p>`;

const OPC3 = {
  imposible: {
    media: P('No es posible: sale un número con decimales y hay que contar unidades enteras', 'Not possible: a decimal comes out and whole units are needed'),
    negativa: P('No es posible: sale un número negativo y no puede ser', 'Not possible: a negative number comes out and that cannot be'),
    'sin-solucion': P('No tiene solución: las dos condiciones se contradicen', 'It has no solution: the two conditions contradict each other'),
  },
  infinitas: P('Tiene infinitas soluciones', 'It has infinitely many solutions'),
  cero: P('Solución: x = 0, y = 0', 'Solution: x = 0, y = 0'),
  'otro-metodo': P('Tiene solución, pero solo sale con otro método', 'It has a solution, but only another method finds it'),
};
export const textoOpcion3 = (it, o, idioma) => {
  if (o.k === 'par') return `x = ${fmt(o.x, idioma)}, y = ${fmt(o.y, idioma)}`;
  if (o.k === 'imposible') return OPC3.imposible[it.tipo][idioma];
  return OPC3[o.k][idioma];
};
export const enunciado3 = (it, idioma) => `${problema(it.d, idioma)}<p>${llamar(it.d)[idioma]}</p><p class="instruccion">${P(
  'Resuelve el sistema que plantea el problema e interpreta el resultado. ¿Qué respuesta es la correcta?',
  'Solve the system the problem gives and interpret the result. Which answer is correct?',
)[idioma]}</p>`;

// --- Explicaciones ---------------------------------------------------------------------------------------------

const ec = e => textosSistema([e])[0];
const textoEc = (a, b, c) => ec([a, b, c]);
const num = n => fmt(n);

/** Los pasos de «plantea y resuelve» para un sistema con solución única: plantea, reduce, sustituye, comprueba. */
function pasosResolver(d, { tt, idioma }) {
  const [[a1, b1, c1], [a2, b2, c2]] = d.eqs;
  const pasos = [
    `${tt(P('Plantea el sistema (una ecuación por cada condición del problema)', 'Set up the system (one equation for each condition of the problem)'))}: ${cuenta(`${ec(d.eqs[0])}`)} · ${cuenta(`${ec(d.eqs[1])}`)}`,
  ];
  const dy = b1 * a2 - b2 * a1;
  const ry = c1 * a2 - c2 * a1;
  let m1 = 1, m2 = 1;
  if (a1 !== a2) {
    m1 = a2; m2 = a1;
    const quien = [m1 !== 1 ? P(`la 1.ª ecuación por ${m1}`, `the 1st equation by ${m1}`) : null, m2 !== 1 ? P(`la 2.ª por ${m2}`, `the 2nd by ${m2}`) : null].filter(Boolean);
    pasos.push(`${tt(P(
      `Reducción: multiplica ${quien.map(q => q.es).join(' y ')} para que x tenga el mismo coeficiente`,
      `Elimination: multiply ${quien.map(q => q.en).join(' and ')} so x has the same coefficient`,
    ))}: ${cuenta(textoEc(a1 * m1, b1 * m1, c1 * m1))} · ${cuenta(textoEc(a2 * m2, b2 * m2, c2 * m2))}`);
  }
  pasos.push(`${tt(P('Resta las dos ecuaciones (desaparece x)', 'Subtract the two equations (x disappears)'))}: ${cuenta(`${dy === 1 ? '' : dy === -1 ? MENOS : num(dy)}y = ${num(ry)}`)} → ${cuenta(`y = ${fmt(d.y0, idioma)}`)}`);
  const resto = c1 - b1 * d.y0;
  const vy = d.y0 < 0 ? `(${fmt(d.y0, idioma)})` : fmt(d.y0, idioma);
  const tx = `${a1 === 1 ? '' : a1}x`;
  pasos.push(`${tt(P('Sustituye y en la 1.ª ecuación', 'Substitute y in the 1st equation'))}: ${cuenta(`${tx} ${b1 < 0 ? '−' : '+'} ${Math.abs(b1) === 1 ? '' : `${Math.abs(b1)}·`}${vy} = ${num(c1)}`)} → ${cuenta(`${tx} = ${fmt(resto, idioma)}`)}${a1 === 1 ? '' : ` → ${cuenta(`x = ${fmt(resto, idioma)} ${dos(idioma)} ${a1} = ${fmt(d.x0, idioma)}`)}`}`);
  const term = (co, v) => `${Math.abs(co) === 1 ? '' : `${Math.abs(co)}·`}${v < 0 ? `(${fmt(v, idioma)})` : fmt(v, idioma)}`;
  pasos.push(`${tt(P('Comprueba en la 2.ª ecuación', 'Check in the 2nd equation'))}: ${cuenta(`${a2 < 0 ? MENOS : ''}${term(a2, d.x0)} ${b2 < 0 ? '−' : '+'} ${term(b2, d.y0)} = ${num(c2)}`)} ✓`);
  return pasos;
}

const solucionTexto = (d, idioma) => `x = ${fmt(d.x0, idioma)}, y = ${fmt(d.y0, idioma)}`;

/** Qué dice cada ecuación del sistema (tarea 79: con artículos y con el rectángulo la 1.ª no es «las dos cantidades juntas»). */
const CONDICIONES = {
  general: [
    P('Las dos cantidades juntas (el total)', 'The two amounts together (the total)'),
    P('La otra condición (lo que vale cada una, la diferencia o la relación)', 'The other condition (what each is worth, the difference or the relation)'),
  ],
  articulos: [P('Lo que cuesta la primera compra', 'What the first purchase costs'), P('Lo que cuesta la segunda compra', 'What the second purchase costs')],
  rectangulo: [P('El perímetro: dos veces el largo más dos veces el ancho', 'The perimeter: twice the length plus twice the width'), P('El largo menos el ancho', 'The length minus the width')],
};

/** Ej. 1: cada condición es una ecuación; se dice cuál es cuál. */
export function explica1(it, { tt, idioma }) {
  const [e1, e2] = textosSistema(it.d.eqs);
  const c = contexto(it.d);
  const [r1, r2] = CONDICIONES[it.d.ctx] ?? CONDICIONES.general;
  return `<p>${tt(P('Cada condición del problema es una ecuación con las dos incógnitas:', 'Each condition of the problem is an equation in the two unknowns:'))}</p>${lista([
    `${tt(r1)}: ${cuenta(e1)}`,
    `${tt(r2)}: ${cuenta(e2)}`,
  ])}<p>${tt(P(`Con x = ${c.x.es} e y = ${c.y.es}, el sistema es`, `With x = ${c.x.en} and y = ${c.y.en}, the system is`))}:</p>${sistemaHtml(it.d.eqs, idioma)}`;
}

/** Ej. 2: plantea y resuelve, y da la respuesta con palabras. */
export function explica2(it, textos) {
  const { tt, idioma } = textos;
  const c = contexto(it.d);
  return `${lista(pasosResolver(it.d, textos))}<p>${tt(P('La solución es', 'The solution is'))} ${cuenta(solucionTexto(it.d, idioma))}: ${tt(c.x)} = ${fmt(it.d.x0, idioma)}, ${tt(c.y)} = ${fmt(it.d.y0, idioma)}.</p>`;
}

/** Ej. 3: resuelve (o intenta) y luego interpreta. */
export function explica3(it, textos) {
  const { tt, idioma } = textos;
  const d = it.d;
  const c = contexto(d);
  const correcta = textoOpcion3(it, it.opciones[it.correcta], idioma);
  if (it.tipo === 'sin-solucion') {
    const [e1, e2] = d.eqs;
    const menor = e1[0] <= e2[0] ? 0 : 1;
    const A = d.eqs[menor], B = d.eqs[1 - menor];
    const m = B[0] / A[0];
    const dif = Math.abs(m * A[2] - B[2]);
    return `${lista([
      `${tt(P('Plantea el sistema', 'Set up the system'))}: ${cuenta(ec(e1))} · ${cuenta(ec(e2))}`,
      `${tt(P(`Multiplica la ecuación ${menor + 1}.ª por ${m} para que x e y tengan los mismos coeficientes en las dos`, `Multiply equation ${menor + 1} by ${m} so that x and y have the same coefficients in both`))}: ${cuenta(textoEc(A[0] * m, A[1] * m, A[2] * m))}`,
      `${tt(P('Los dos primeros miembros son iguales, pero los segundos no', 'The left sides are equal, but the right sides are not'))}: ${cuenta(`${num(A[2] * m)} ≠ ${num(B[2])}`)}`,
      `${tt(P('Al restar sale algo imposible', 'Subtracting gives something impossible'))}: ${cuenta(`0 = ${num(dif)}`)}`,
    ])}<p>${tt(P('Conclusión', 'Conclusion'))}: <strong>${correcta}</strong>.</p>`;
  }
  const fin = it.tipo === 'valida'
    ? `<p>${tt(P('La solución es', 'The solution is'))} ${cuenta(solucionTexto(d, idioma))}: ${tt(c.x)} = ${fmt(d.x0, idioma)}, ${tt(c.y)} = ${fmt(d.y0, idioma)}.</p>`
    : `<p>${tt(P('La solución matemática es', 'The mathematical solution is'))} ${cuenta(solucionTexto(d, idioma))}, ${tt(it.tipo === 'media'
      ? P('pero no vale para este problema porque hay que contar unidades enteras.', 'but it does not fit this problem because we count whole units.')
      : P('pero no vale para este problema porque esa cantidad no puede ser negativa.', 'but it does not fit this problem because that amount cannot be negative.'))} <strong>${correcta}</strong>.</p>`;
  return `${lista(pasosResolver(d, textos))}${fin}`;
}

// --- Textos generales -----------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Plantea el sistema', 'Set up the system'), detalle: P('Elige el sistema que dice el problema', 'Choose the system the problem describes') },
    { nombre: P('Resuelve el problema', 'Solve the problem'), detalle: P('Plantea, resuelve y da x e y', 'Set up, solve and give x and y') },
    { nombre: P('Interpreta el resultado', 'Interpret the result'), detalle: P('¿Vale la solución? ¿Hay solución?', 'Is the solution valid? Is there one?') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número en cada casilla (por ejemplo 12 o 7,5).', 'Type a number in each box (for example 12 or 7.5).'),
  },
  ej1: {
    introduccion: P(
      `<p>Para <strong>plantear</strong> un problema con dos incógnitas: (1) di qué es <strong>x</strong> y qué es <strong>y</strong>; (2) escribe <strong>una ecuación por cada condición</strong> del problema.</p>
        ${ejemplo('Entre Ana y Luis suman 30 € y Ana tiene 6 € más', 'x + y = 30', 'x − y = 6', 'Ese es el sistema')}`,
      `<p>To <strong>set up</strong> a problem with two unknowns: (1) say what <strong>x</strong> and <strong>y</strong> are; (2) write <strong>one equation for each condition</strong> of the problem.</p>
        ${ejemplo('Ann and Lou have €30 together and Ann has €6 more', 'x + y = 30', 'x − y = 6', 'That is the system')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para <strong>resolver</strong> el problema: plantea el sistema, resuélvelo (por reducción o por sustitución) y da <strong>los dos valores</strong>.</p>
        ${ejemplo('x + y = 30 y x − y = 6', 'Sumando: 2x = 36 → x = 18', 'y = 30 − 18 = 12', 'x = 18, y = 12')}`,
      `<p>To <strong>solve</strong> the problem: set up the system, solve it (by elimination or substitution) and give <strong>both values</strong>.</p>
        ${ejemplo('x + y = 30 and x − y = 6', 'Adding: 2x = 36 → x = 18', 'y = 30 − 18 = 12', 'x = 18, y = 12')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una solución matemática no siempre vale para el problema: si son <strong>personas, entradas o billetes</strong>, no puede ser decimal ni negativa. Y a veces el sistema <strong>no tiene solución</strong>: al reducir sale algo imposible como 0 = 5.</p>
        ${ejemplo('Sale x = 4,5 entradas', 'No se puede vender media entrada', 'No es posible')}`,
      `<p>A mathematical solution does not always fit the problem: if we count <strong>people, tickets or banknotes</strong>, it cannot be decimal or negative. And sometimes the system <strong>has no solution</strong>: solving it gives something impossible, like 0 = 5.</p>
        ${ejemplo('We get x = 4.5 tickets', 'You cannot sell half a ticket', 'Not possible')}`,
    ),
  },
  pista: {
    'coeficientes-cambiados': P('Los números de x y de y están cambiados en una ecuación: comprueba a qué corresponde cada uno.', 'The numbers of x and y are swapped in one equation: check which is which.'),
    'totales-cambiados': P('Cada total va en su ecuación: el total de cantidades y el total del valor o de la diferencia no se intercambian.', 'Each total goes in its own equation: the total number and the total value or difference are not swapped.'),
    'signo-de-y': P('Revisa el signo de y en la segunda ecuación: ¿se suma o se resta?', 'Check the sign of y in the second equation: is it added or subtracted?'),
    'signo-de-x': P('Revisa el signo de x en la segunda ecuación: ¿se suma o se resta?', 'Check the sign of x in the second equation: is it added or subtracted?'),
    'valores-intercambiados': P('Has dado el valor de x a y y el de y a x: comprueba qué incógnita es cada una.', 'You gave x’s value to y and y’s to x: check which unknown is which.'),
    'solo-la-primera-condicion': P('Esos valores cumplen la primera condición, pero no la segunda: tienen que cumplir las dos.', 'Those values meet the first condition but not the second: they must meet both.'),
    'solo-la-segunda-condicion': P('Esos valores cumplen la segunda condición, pero no la primera: tienen que cumplir las dos.', 'Those values meet the second condition but not the first: they must meet both.'),
    'un-valor-bien': P('Uno de los dos valores está bien: revisa el otro sustituyendo en las dos ecuaciones.', 'One of the two values is right: check the other by substituting in both equations.'),
    'redondea': P('No se puede redondear para forzar una solución: si salen decimales donde hay que contar, no hay solución válida.', 'You cannot round to force a solution: if decimals come out where we count, there is no valid solution.'),
    'acepta-el-decimal': P('Es la solución del sistema, pero no vale para el problema: no se pueden contar medias unidades.', 'It solves the system, but not the problem: you cannot count half units.'),
    'acepta-el-negativo': P('Es la solución del sistema, pero no vale para el problema: una cantidad así no puede ser negativa.', 'It solves the system, but not the problem: such an amount cannot be negative.'),
    'quita-el-signo': P('No se puede quitar el signo menos: al cambiarlo, los valores ya no cumplen las ecuaciones.', 'You cannot drop the minus sign: without it the values no longer satisfy the equations.'),
    'infinitas-soluciones': P('Infinitas soluciones se da cuando las dos ecuaciones son la misma; aquí no lo son.', 'Infinitely many solutions happen when both equations are the same; here they are not.'),
    'solucion-cero': P('x = 0, y = 0 no cumple las ecuaciones: al sustituir sale 0 = un número distinto de 0.', 'x = 0, y = 0 does not satisfy the equations: substituting gives 0 = a non-zero number.'),
    'otro-metodo': P('El método no cambia el resultado: si por reducción sale algo imposible, por sustitución también.', 'The method does not change the result: if elimination gives something impossible, so does substitution.'),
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
