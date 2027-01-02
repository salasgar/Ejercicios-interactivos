// Textos de «Ecuaciones de primer grado» de 2.º (ficha 27 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé»
// y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import {
  ecuacionDe, pasosDe, mcmDenominadores, tieneParentesis, menosDelanteDeParentesis, textoAx, textoNumero,
  nombreError, USADOS, ERRORES_PROPIOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ecHtml = (it, idioma) => `<p class="ecuacion">${ecuacionDe(it).aHtml(idioma)}</p>`;
const dos = idioma => (idioma === 'en' ? '÷' : ':');

// --- Enunciados --------------------------------------------------------------------------------

const instr = P(
  'Escribe el valor de x: un número entero o una fracción (por ejemplo −3 o 5/2).',
  'Type the value of x: a whole number or a fraction (for example −3 or 5/2).',
);
const enunciadoResolver = (it, idioma) => `<p class="problema">${P('Resuelve la ecuación.', 'Solve the equation.')[idioma]}</p>${ecHtml(it, idioma)}<p class="instruccion">${instr[idioma]}</p>`;
export const enunciado1 = enunciadoResolver;
export const enunciado2 = enunciadoResolver;
export const enunciado4 = enunciadoResolver;
export const enunciado3 = (it, idioma) => `<p class="problema">${P('¿Cuántas soluciones tiene esta ecuación?', 'How many solutions does this equation have?')[idioma]}</p>${ecHtml(it, idioma)}`;

export const OPCIONES3 = {
  una: P('Una solución', 'One solution'),
  ninguna: P('Ninguna (no tiene solución)', 'None (no solution)'),
  infinitas: P('Infinitas soluciones', 'Infinitely many solutions'),
};

// --- Explicaciones -------------------------------------------------------------------------------

/** Los pasos para resolver el ítem y, al final, su solución (o «ninguna» / «infinitas»). */
export function explica(it, { tt, idioma }) {
  const p = pasosDe(it);
  const pasos = [];
  const div = dos(idioma);
  const m = mcmDenominadores(it);
  const ladoIzq = p.izq.aTexto(), ladoDer = p.der.aTexto();
  if (m > 1) {
    pasos.push(tt(P(
      `Quita los denominadores: multiplica los dos miembros por el m.c.m. de los denominadores, que es ${cuenta(m)}${tieneParentesis(it) ? ', y quita los paréntesis' : ''}`,
      `Clear the fractions: multiply both sides by the LCM of the denominators, which is ${cuenta(m)}${tieneParentesis(it) ? ', and remove the brackets' : ''}`,
    )) + `: ${cuenta(`${ladoIzq} = ${ladoDer}`)}`);
  } else if (it.plantilla === 'notable') {
    pasos.push(tt(P(
      'Desarrolla la identidad notable: (a ± b)² = a² ± 2ab + b²',
      'Expand the special product: (a ± b)² = a² ± 2ab + b²',
    )) + `: ${cuenta(`${ladoIzq} = ${ladoDer}`)}`);
  } else if (tieneParentesis(it)) {
    pasos.push(tt(P(
      `Quita los paréntesis: multiplica el número de fuera por cada término de dentro${menosDelanteDeParentesis(it) ? ' (un signo menos delante cambia el signo de todos los términos de dentro)' : ''}`,
      `Remove the brackets: multiply the number outside by every term inside${menosDelanteDeParentesis(it) ? ' (a minus sign in front changes the sign of every term inside)' : ''}`,
    )) + `: ${cuenta(`${ladoIzq} = ${ladoDer}`)}`);
  } else {
    pasos.push(tt(P('Junta los términos semejantes de cada miembro', 'Collect the like terms on each side')) + `: ${cuenta(`${ladoIzq} = ${ladoDer}`)}`);
  }
  const k = p.c.opuesta();
  if (p.tipo === 'una') {
    // Si ya está como «ax = b» (nada que pasar), no se repite la línea (tarea 78: salía «−10x = 8» dos veces).
    if (!(ladoIzq === textoAx(p.a) && ladoDer === textoNumero(k))) pasos.push(tt(P(
      `${it.plantilla === 'notable' ? 'La x² está en los dos miembros y se cancela. ' : ''}Pasa las x a un miembro y los números al otro (al pasar al otro lado, cambian de signo)`,
      `${it.plantilla === 'notable' ? 'The x² is on both sides and cancels out. ' : ''}Move the x terms to one side and the numbers to the other (they change sign when they cross the equals sign)`,
    )) + `: ${cuenta(`${textoAx(p.a)} = ${textoNumero(k)}`)}`);
    if (!(p.a.num === 1 && p.a.den === 1)) {
      const divisor = p.a.num < 0 || p.a.den !== 1 ? `(${textoNumero(p.a)})` : textoNumero(p.a);
      pasos.push(tt(P('Divide entre el número que acompaña a la x', 'Divide by the number in front of x')) + `: ${cuenta(`x = ${textoNumero(k)} ${div} ${divisor} = ${textoNumero(p.solucion)}`)}`);
    }
    return `${lista(pasos)}<p>${tt(P('La solución es', 'The solution is'))} ${cuenta(`x = ${textoNumero(p.solucion)}`)}.</p>`;
  }
  pasos.push(tt(P(
    'Pasa todo a un miembro: las x se cancelan',
    'Move everything to one side: the x terms cancel out',
  )) + `: ${cuenta(`0x = ${textoNumero(k)}`)}`);
  if (p.tipo === 'ninguna') {
    pasos.push(tt(P(`Ningún número multiplicado por 0 da ${textoNumero(k)}: es imposible`, `No number times 0 gives ${textoNumero(k)}: it is impossible`)));
    return `${lista(pasos)}<p>${tt(P('La ecuación', 'The equation'))} ${cuenta(tt(P('no tiene solución', 'has no solution')))}.</p>`;
  }
  pasos.push(tt(P('Cualquier número multiplicado por 0 da 0: se cumple siempre', 'Any number times 0 gives 0: it is always true')));
  return `${lista(pasos)}<p>${tt(P('La ecuación tiene', 'The equation has'))} ${cuenta(tt(P('infinitas soluciones', 'infinitely many solutions')))}.</p>`;
}
export const explica1 = explica;
export const explica2 = explica;
export const explica4 = explica;
export const explica3 = (it, textos) => {
  const { tt } = textos;
  const p = pasosDe(it);
  const base = explica(it, textos);
  const etiqueta = OPCIONES3[p.tipo];
  const texto = tt(etiqueta);
  return `${base}<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto[0].toLowerCase() + texto.slice(1))}.</p>`;
};

// --- Textos generales ---------------------------------------------------------------------------------------------

const ejemplo = (linea1, linea2, linea3, linea4) => `<p><strong>${linea1}</strong></p><p>${linea2}</p><p>${linea3}</p><p><strong>${linea4}</strong></p>`;

export const TX = {
  ejercicios: [
    { nombre: P('Con paréntesis', 'With brackets'), detalle: P('Quita los paréntesis y despeja x', 'Remove the brackets and solve for x') },
    { nombre: P('Con denominadores', 'With fractions'), detalle: P('Quita los denominadores y despeja x', 'Clear the fractions and solve for x') },
    { nombre: P('¿Sin solución o infinitas?', 'No solution or infinitely many?'), detalle: P('¿Cuántas soluciones tiene?', 'How many solutions does it have?') },
    { nombre: P('Paréntesis y denominadores', 'Brackets and fractions together'), detalle: P('Las dos cosas a la vez', 'Both at once') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    tu_eleccion: P('Has elegido', 'You chose'),
  },
  ej1: {
    introduccion: P(
      `<p>Para resolver una ecuación con <strong>paréntesis</strong>, primero se quitan: el número de fuera multiplica a <strong>todos</strong> los términos de dentro. Si delante hay un <strong>signo menos</strong>, cambia el signo de todo lo de dentro. Después se pasan las x a un lado y los números al otro, y se divide.</p>
        ${ejemplo('3(x − 2) − (x + 4) = 6', '3x − 6 − x − 4 = 6 → 2x − 10 = 6', '2x = 16', 'x = 16 : 2 = 8')}`,
      `<p>To solve an equation with <strong>brackets</strong>, remove them first: the number outside multiplies <strong>every</strong> term inside. If there is a <strong>minus sign</strong> in front, it changes the sign of everything inside. Then move the x terms to one side and the numbers to the other, and divide.</p>
        ${ejemplo('3(x − 2) − (x + 4) = 6', '3x − 6 − x − 4 = 6 → 2x − 10 = 6', '2x = 16', 'x = 16 ÷ 2 = 8')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Con <strong>denominadores</strong>, se multiplican los dos miembros por el <strong>m.c.m.</strong> de los denominadores, y <strong>todos</strong> los términos se multiplican: también los que no tienen denominador y el numerador entero de cada fracción.</p>
        ${ejemplo('(x + 1)/2 + 3 = x/3', 'm.c.m.(2, 3) = 6:   3(x + 1) + 18 = 2x', '3x + 3 + 18 = 2x → x = −21', 'x = −21')}`,
      `<p>With <strong>fractions</strong>, multiply both sides by the <strong>LCM</strong> of the denominators, and multiply <strong>every</strong> term: also the ones with no denominator and the whole numerator of each fraction.</p>
        ${ejemplo('(x + 1)/2 + 3 = x/3', 'LCM(2, 3) = 6:   3(x + 1) + 18 = 2x', '3x + 3 + 18 = 2x → x = −21', 'x = −21')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Al resolver, las x pueden <strong>desaparecer</strong> y quedar algo como <strong>0x = k</strong>. Si k no es 0 (por ejemplo 0x = 5), es imposible: <strong>no tiene solución</strong>. Si k es 0 (0x = 0), se cumple con cualquier número: tiene <strong>infinitas soluciones</strong>. Si las x no desaparecen, hay <strong>una solución</strong>.</p>
        ${ejemplo('2(x + 3) = 2x + 1', '2x + 6 = 2x + 1', '0x = −5', 'Imposible: no tiene solución')}`,
      `<p>When solving, the x terms can <strong>disappear</strong>, leaving something like <strong>0x = k</strong>. If k is not 0 (for example 0x = 5), it is impossible: <strong>no solution</strong>. If k is 0 (0x = 0), any number works: <strong>infinitely many solutions</strong>. If the x terms do not disappear, there is <strong>one solution</strong>.</p>
        ${ejemplo('2(x + 3) = 2x + 1', '2x + 6 = 2x + 1', '0x = −5', 'Impossible: no solution')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Hay ecuaciones con <strong>paréntesis y denominadores a la vez</strong>, y otras con una <strong>identidad notable</strong> como (x + 3)², en las que la x² aparece en los dos miembros y <strong>se cancela</strong>. Primero se quitan denominadores y paréntesis (y se desarrollan las identidades), y después se resuelve como siempre.</p>
        ${ejemplo('(x + 3)² = x² + 4x + 5', 'x² + 6x + 9 = x² + 4x + 5', '2x = −4', 'x = −2')}`,
      `<p>Some equations have <strong>brackets and fractions together</strong>, and others have a <strong>special product</strong> like (x + 3)², where x² appears on both sides and <strong>cancels out</strong>. First clear the fractions and the brackets (expand the special products), and then solve as usual.</p>
        ${ejemplo('(x + 3)² = x² + 4x + 5', 'x² + 6x + 9 = x² + 4x + 5', '2x = −4', 'x = −2')}`,
    ),
  },
  pista: {
    'transponer-numero-sin-signo': P('Un número que pasa al otro lado del = cambia de signo.', 'A number that crosses the = sign changes sign.'),
    'transponer-letra-sin-signo': P('Un término con x que pasa al otro lado del = también cambia de signo.', 'An x term that crosses the = sign also changes sign.'),
    'despejar-al-reves': P('Al despejar, la x es el resultado entre el número que la acompaña, no al revés.', 'When isolating x, divide the result by the number in front of x, not the other way round.'),
    'despejar-restando': P('El número que multiplica a la x se pasa dividiendo, no restando.', 'The number multiplying x moves across by dividing, not by subtracting.'),
    'despejar-signo': P('Si el número que acompaña a la x es negativo, el signo menos también se pasa al dividir.', 'If the number in front of x is negative, its minus sign comes along when you divide.'),
    'parentesis-solo-primero': P('El número de fuera multiplica a todos los términos del paréntesis, no solo al primero.', 'The number outside multiplies every term in the bracket, not just the first one.'),
    'menos-parentesis-solo-primero': P('Un menos delante del paréntesis cambia el signo de todos los términos de dentro.', 'A minus before the bracket changes the sign of every term inside.'),
    'mcm-solo-al-primero': P('Al quitar denominadores se multiplica todo el numerador, no solo su primer término.', 'When clearing fractions, multiply the whole numerator, not just its first term.'),
    'sin-multiplicar-enteros': P('Al quitar denominadores hay que multiplicar también los términos que no tienen denominador.', 'When clearing fractions, also multiply the terms that have no denominator.'),
    'menos-delante-de-fraccion': P('Un menos delante de una fracción cambia el signo de todo el numerador.', 'A minus before a fraction changes the sign of the whole numerator.'),
    'cuadrado-sin-doble-producto': P('(x + a)² no es x² + a²: falta el doble producto 2ax.', '(x + a)² is not x² + a²: the middle term 2ax is missing.'),
    'doble-producto-sin-2': P('El doble producto de (x + a)² es 2ax, no ax: falta el 2.', 'The middle term of (x + a)² is 2ax, not ax: the 2 is missing.'),
    'signo-doble-producto': P('El doble producto lleva el signo del número dentro del paréntesis: (x − a)² = x² − 2ax + a².', 'The middle term takes the sign of the number in the bracket: (x − a)² = x² − 2ax + a².'),
    'una-dice-ninguna': P('Las x no han desaparecido: al terminar sale un valor para x, así que sí hay solución.', 'The x terms did not disappear: you end up with a value for x, so there is a solution.'),
    'una-dice-infinitas': P('Las x no han desaparecido: sale un único valor de x, no cualquiera.', 'The x terms did not disappear: you get one value of x, not any value.'),
    'ninguna-dice-una': P('Aquí las x se cancelan, así que no se puede despejar ningún valor de x.', 'Here the x terms cancel, so no value of x can be found.'),
    'ninguna-dice-infinitas': P('Queda 0x = k con k distinto de 0: eso es imposible, no se cumple con ningún número.', 'You get 0x = k with k not 0: that is impossible, no number works.'),
    'infinitas-dice-una': P('Aquí las x se cancelan y queda 0x = 0: se cumple con cualquier número.', 'Here the x terms cancel and you get 0x = 0: any number works.'),
    'infinitas-dice-ninguna': P('Queda 0x = 0, que siempre es verdad: cualquier número es solución.', 'You get 0x = 0, which is always true: any number is a solution.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = [...USADOS, ...Object.keys(ERRORES_PROPIOS)];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
