// Textos de «Valor numérico y monomios» de 2.º (ficha 57 del reparto P2E), siempre { es, en }. Las explicaciones son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import { aTexto as fTexto } from '../_comun/fracciones.js';
import { superindice } from '../_comun/polinomios.js';
import {
  pol, txt, textoSuma, literalDe, gradoT, sumaDe, respuesta1, respuesta2, respuesta3, respuesta4, sePuedeReducir,
  valorTermino, valorDe, letrasT, nombreError,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const fx = f => fTexto(f);
const mn = n => String(n).replace('-', '−');
const entreParentesis = f => (f.num < 0 || f.den !== 1 ? `(${fx(f)})` : fx(f));

// --- Enunciados --------------------------------------------------------------------------------

export function enunciado1(it, idioma) {
  const valores = Object.keys(it.vals).sort().map(l => `${l} = ${fx(valorDe(it, l))}`).join(', ');
  const q = P(`Calcula el valor de ${cuenta(textoSuma(it.terms))} cuando ${cuenta(valores)}.`, `Work out the value of ${cuenta(textoSuma(it.terms))} when ${cuenta(valores)}.`);
  const ins = P('Escribe un número: entero, decimal o fracción (como 3/4).', 'Type a number: a whole number, a decimal or a fraction (like 3/4).');
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${ins[idioma]}</p>`;
}
export function enunciado2(it, idioma) {
  const m = cuenta(txt(it.m));
  const q = {
    coef: P(`¿Cuál es el coeficiente de ${m}?`, `What is the coefficient of ${m}?`),
    grado: P(`¿Cuál es el grado de ${m}?`, `What is the degree of ${m}?`),
    literal: P(`¿Cuál es la parte literal de ${m}?`, `What is the literal part of ${m}?`),
    semejante: P(`¿Cuál de estos monomios es semejante a ${m}?`, `Which of these monomials is a like term of ${m}?`),
  }[it.kind];
  const ins = it.kind === 'literal'
    ? `<p class="instruccion">${P('Escribe solo las letras con sus exponentes (x² se escribe x^2).', 'Type only the letters with their powers (x² is typed x^2).')[idioma]}</p>`
    : it.kind === 'semejante' ? '' : `<p class="instruccion">${P('Escribe un número.', 'Type a number.')[idioma]}</p>`;
  return `<p class="problema">${q[idioma]}</p>${ins}`;
}
export function enunciado3(it, idioma) {
  const q = P(`Reduce ${cuenta(textoSuma(it.terms))}.`, `Simplify ${cuenta(textoSuma(it.terms))}.`);
  const ins = P('Escribe el resultado (x² se escribe x^2). Si no se puede reducir, pulsa el botón.', 'Type the result (x² is typed x^2). If it cannot be simplified, press the button.');
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${ins[idioma]}</p>`;
}
export const operacion4 = it => `(${txt(it.a)}) ${it.op === 'mul' ? '·' : ':'} (${txt(it.b)})`;
export function enunciado4(it, idioma) {
  const q = P(`Calcula ${cuenta(operacion4(it))}.`, `Work out ${cuenta(operacion4(it))}.`);
  const ins = P('Escribe el resultado como un solo término (como 6x^3).', 'Type the result as a single term (like 6x^3).');
  return `<p class="problema">${q[idioma]}</p><p class="instruccion">${ins[idioma]}</p>`;
}

// --- Explicaciones -------------------------------------------------------------------------------

function sustituido(it, t) {
  const letras = letrasT(t);
  const cuerpo = letras.map(l => `${entreParentesis(valorDe(it, l))}${t.exps[l] > 1 ? superindice(t.exps[l]) : ''}`);
  if (!letras.length) return txt({ ...t, c: Math.abs(t.c) }); // el signo lo pone `explica1` («− 7», no «− −7»: tarea 78)
  const c = Math.abs(t.c) === 1 ? [] : [String(Math.abs(t.c))];
  return [...c, ...cuerpo].join(' · ');
}
export function explica1(it, { tt }) {
  const signo = t => (t.c < 0 ? '−' : '+');
  const linea = it.terms.map((t, i) => `${i === 0 ? (t.c < 0 ? '−' : '') : ` ${signo(t)} `}${sustituido(it, t)}`).join('');
  const valores = it.terms.map(t => valorTermino(it, t, 'bien').simplificar());
  const lineaValores = valores.map((v, i) => `${i === 0 ? '' : ' '}${i === 0 ? '' : '+ '}${entreParentesis(v)}`).join('');
  const pasos = [
    tt(P('Cambia cada letra por su valor, con paréntesis si es negativo o fracción', 'Replace each letter with its value, with brackets if it is negative or a fraction')) + `: ${cuenta(linea)}`,
    (it.terms.some(t => Object.values(t.exps).some(e => e > 1)) ? tt(P('Calcula primero las potencias, luego los productos', 'Work out the powers first, then the products')) : tt(P('Calcula los productos', 'Work out the products'))) + `: ${cuenta(lineaValores)}`,
    tt(P('Suma los resultados', 'Add the results')),
  ];
  return `${lista(pasos)}${final(tt, fx(respuesta1(it)))}`;
}

export function explica2(it, { tt }) {
  const m = it.m;
  const r = respuesta2(it);
  if (it.kind === 'coef') {
    const pasos = [
      tt(P('El coeficiente es el número que multiplica a las letras, con su signo', 'The coefficient is the number that multiplies the letters, with its sign')),
      Math.abs(m.c) === 1 ? tt(P('Si no se ve ningún número, el coeficiente es 1 (o −1 si hay un signo menos)', 'If no number is shown, the coefficient is 1 (or −1 with a minus sign)')) : `${cuenta(txt(m))}: ${cuenta(mn(m.c))}`,
    ];
    return `${lista(pasos)}${final(tt, fx(r))}`;
  }
  if (it.kind === 'grado') {
    const exps = letrasT(m).map(l => m.exps[l]);
    const pasos = [
      tt(P('El grado es la suma de los exponentes de todas las letras (una letra sin exponente vale 1)', 'The degree is the sum of the powers of all the letters (a letter with no power counts as 1)')),
      `${cuenta(exps.join(' + '))} = ${cuenta(String(gradoT(m)))}`,
    ];
    return `${lista(pasos)}${final(tt, fx(r))}`;
  }
  if (it.kind === 'literal') {
    const pasos = [
      tt(P('La parte literal son las letras con sus exponentes, sin el número', 'The literal part is the letters with their powers, without the number')),
      tt(P('Quita el coeficiente y deja lo demás', 'Remove the coefficient and keep the rest')),
    ];
    return `${lista(pasos)}${final(tt, r.aTexto())}`;
  }
  const pasos = [
    tt(P('Dos monomios son semejantes si tienen exactamente la misma parte literal: las mismas letras con los mismos exponentes. El coeficiente puede ser distinto', 'Two monomials are like terms if they have exactly the same letters with the same powers. The coefficients can differ')),
    `${tt(P('La parte literal de', 'The literal part of'))} ${cuenta(txt(m))}: ${cuenta(pol(literalDe(m)).aTexto())}`,
  ];
  return `${lista(pasos)}${final(tt, txt(it.opciones[it.buena].m))}`;
}

export function explica3(it, { tt }) {
  const buena = respuesta3(it);
  const pasos = [tt(P('Solo se suman los términos semejantes (misma parte literal): se suman los coeficientes y la parte literal no cambia', 'Only like terms (same literal part) can be added: add the coefficients and keep the letters'))];
  if (!sePuedeReducir(it)) {
    pasos.push(tt(P('Aquí no hay dos términos semejantes, así que no se puede reducir más', 'There are no two like terms here, so it cannot be simplified')));
    return `${lista(pasos)}${final(tt, buena.aTexto())}`;
  }
  const grupos = new Map();
  for (const t of it.terms) grupos.set(pol(literalDe(t)).clave(), [...(grupos.get(pol(literalDe(t)).clave()) ?? []), t]);
  for (const g of grupos.values()) {
    if (g.length < 2) continue;
    pasos.push(`${cuenta(textoSuma(g))} = ${cuenta(`(${g.map(t => mn(t.c)).join(') + (')}) ${txt({ c: 1, exps: g[0].exps })}`)} = ${cuenta(sumaDe(g).aTexto())}`);
  }
  return `${lista(pasos)}${final(tt, buena.aTexto())}`;
}

/** Los exponentes de cada letra, con la cuenta de ese ítem: «x: 2 + 3 = 5; y: 1 + 1 = 2» o «y: 5 − 3 = 2» (tarea 78). */
function exponentes(it, op) {
  const letras = [...new Set([...Object.keys(it.a.exps), ...Object.keys(it.b.exps)])].sort();
  return letras.map(l => {
    const ea = it.a.exps[l] ?? 0, eb = it.b.exps[l] ?? 0;
    if (!ea || !eb) return `${l}: ${ea || eb}`; // la letra solo está en uno de los dos: se queda con su exponente
    return `${l}: ${ea} ${op} ${eb} = ${op === '+' ? ea + eb : ea - eb}`;
  }).join('; ');
}
export function explica4(it, { tt }) {
  const r = respuesta4(it);
  const pasos = it.op === 'mul'
    ? [
      tt(P('Se multiplican los coeficientes (regla de los signos)', 'Multiply the coefficients (sign rule)')) + `: ${cuenta(`${mn(it.a.c)} · ${it.b.c < 0 ? `(${mn(it.b.c)})` : it.b.c} = ${mn(it.a.c * it.b.c)}`)}`,
      tt(P('De cada letra, se suman los exponentes (x = x¹)', 'For each letter, add the powers (x = x¹)')) + `: ${cuenta(exponentes(it, '+'))}`,
    ]
    : [
      tt(P('Se dividen los coeficientes (regla de los signos)', 'Divide the coefficients (sign rule)')) + `: ${cuenta(`${mn(it.a.c)} : ${it.b.c < 0 ? `(${mn(it.b.c)})` : it.b.c} = ${mn(it.a.c / it.b.c)}`)}`,
      tt(P('De cada letra, se restan los exponentes (si sale 0, la letra desaparece)', 'For each letter, subtract the powers (if it is 0, the letter disappears)')) + `: ${cuenta(exponentes(it, '−'))}`,
    ];
  return `${lista(pasos)}${final(tt, r.aTexto())}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Valor numérico', 'Substitution'), detalle: P('Cambia las letras por números y calcula', 'Replace the letters with numbers and work it out') },
    { nombre: P('Coeficiente, parte literal y grado', 'Coefficient, letters and degree'), detalle: P('Las partes de un monomio y los monomios semejantes', 'The parts of a monomial and like terms') },
    { nombre: P('Suma monomios semejantes', 'Add like terms'), detalle: P('Reduce sumas y restas de monomios', 'Simplify sums and differences of monomials') },
    { nombre: P('Multiplica y divide monomios', 'Multiply and divide monomials'), detalle: P('Coeficientes por un lado, letras por otro', 'Coefficients on one side, letters on the other') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    no_se_reduce: P('No se puede reducir', 'It cannot be simplified'),
    escribe_algo: P('Escribe una respuesta.', 'Type an answer.'),
    numero_no_valido: P('Escribe un número (como 5, −2,5 o 3/4).', 'Type a number (like 5, −2.5 or 3/4).'),
  },
  ej1: {
    introduccion: P(
      `<p>El <strong>valor numérico</strong> de una expresión es lo que vale al cambiar las letras por números. Se pone cada valor <strong>entre paréntesis</strong> y se hace primero la potencia, luego el producto, y al final la suma.</p>
        <p><strong>Para x = −2:  3x² + 1 = 3 · (−2)² + 1 = 3 · 4 + 1 = 13.</strong></p>
        <p>Ojo: (−2)² = 4, porque el exponente afecta al número entero con su signo; y 3x² no es (3x)².</p>`,
      `<p>The <strong>numerical value</strong> of an expression is what it is worth when the letters are replaced by numbers. Put each value <strong>in brackets</strong>, work out the power first, then the product, and the sum last.</p>
        <p><strong>For x = −2:  3x² + 1 = 3 · (−2)² + 1 = 3 · 4 + 1 = 13.</strong></p>
        <p>Careful: (−2)² = 4, because the power applies to the whole number with its sign; and 3x² is not (3x)².</p>`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>monomio</strong> tiene un <strong>coeficiente</strong> (el número, con su signo) y una <strong>parte literal</strong> (las letras con sus exponentes). El <strong>grado</strong> es la suma de los exponentes.</p>
        <p><strong>−5x²y:  coeficiente −5 · parte literal x²y · grado 2 + 1 = 3.</strong></p>
        <p>Dos monomios son <strong>semejantes</strong> si tienen la misma parte literal: −5x²y y 2x²y lo son; x²y y xy² no.</p>`,
      `<p>A <strong>monomial</strong> has a <strong>coefficient</strong> (the number, with its sign) and a <strong>literal part</strong> (the letters with their powers). The <strong>degree</strong> is the sum of the powers.</p>
        <p><strong>−5x²y:  coefficient −5 · literal part x²y · degree 2 + 1 = 3.</strong></p>
        <p>Two monomials are <strong>like terms</strong> if they have the same literal part: −5x²y and 2x²y are; x²y and xy² are not.</p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Solo se pueden sumar o restar los <strong>monomios semejantes</strong>: se suman los coeficientes y la parte literal se queda igual. Los que no son semejantes se dejan como están.</p>
        <p><strong>3x + 5x = 8x   ·   7x² − 2x² = 5x²   ·   3x + 5x² no se puede reducir.</strong></p>`,
      `<p>Only <strong>like terms</strong> can be added or subtracted: add the coefficients and keep the literal part. Terms that are not alike stay as they are.</p>
        <p><strong>3x + 5x = 8x   ·   7x² − 2x² = 5x²   ·   3x + 5x² cannot be simplified.</strong></p>`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Al <strong>multiplicar</strong> monomios se multiplican los coeficientes y se <strong>suman</strong> los exponentes de cada letra. Al <strong>dividir</strong> se dividen los coeficientes y se <strong>restan</strong> los exponentes.</p>
        <p><strong>(3x²) · (−4x³) = −12x⁵   ·   (12x⁵) : (4x²) = 3x³.</strong></p>`,
      `<p>To <strong>multiply</strong> monomials, multiply the coefficients and <strong>add</strong> the powers of each letter. To <strong>divide</strong>, divide the coefficients and <strong>subtract</strong> the powers.</p>
        <p><strong>(3x²) · (−4x³) = −12x⁵   ·   (12x⁵) : (4x²) = 3x³.</strong></p>`,
    ),
  },
  pista: {
    'potencia-como-producto': P('El exponente dice cuántas veces se multiplica el número por sí mismo: 3² = 3 · 3, no 3 · 2.', 'The power says how many times the number is multiplied by itself: 3² = 3 · 3, not 3 · 2.'),
    'cuadrado-del-negativo': P('Un número negativo elevado a un exponente par da positivo: (−2)² = 4.', 'A negative number with an even power gives a positive result: (−2)² = 4.'),
    'coeficiente-dentro-de-la-potencia': P('El exponente solo afecta a la letra, no al número que la acompaña: 3x² = 3 · x².', 'The power only applies to the letter, not to the number in front: 3x² = 3 · x².'),
    'pierde-el-signo-del-valor': P('Cuidado con el signo del valor: si la letra vale un número negativo, hay que usarlo con su signo.', 'Watch the sign of the value: if the letter is worth a negative number, use it with its sign.'),
    'pierde-el-signo': P('El signo forma parte del coeficiente.', 'The sign is part of the coefficient.'),
    'coeficiente-cero-si-no-se-ve': P('Si no se ve ningún número, el coeficiente es 1 (no 0): x = 1x.', 'If no number is shown, the coefficient is 1 (not 0): x = 1x.'),
    'coeficiente-es-el-grado': P('El coeficiente es el número que multiplica, no el exponente.', 'The coefficient is the number that multiplies, not the power.'),
    'incluye-el-coeficiente': P('La parte literal son solo las letras con sus exponentes, sin el número.', 'The literal part is just the letters with their powers, without the number.'),
    'pierde-un-exponente': P('Hay que escribir todas las letras con sus exponentes.', 'Write all the letters with their powers.'),
    'cuenta-las-letras': P('El grado no es el número de letras: se suman los exponentes.', 'The degree is not the number of letters: add up the powers.'),
    'grado-de-una-letra': P('El grado suma los exponentes de todas las letras, no solo los de la primera.', 'The degree adds the powers of all the letters, not just the first one.'),
    'otro-exponente': P('No son semejantes: la letra tiene otro exponente.', 'Not like terms: the letter has a different power.'),
    'otra-letra': P('No son semejantes: las letras son otras.', 'Not like terms: the letters are different.'),
    'letra-de-mas-o-menos': P('No son semejantes: tiene una letra de más o de menos.', 'Not like terms: it has one letter more or less.'),
    'ignora-los-signos': P('Los coeficientes se suman con su signo: −2 + 5 = 3.', 'Coefficients are added with their signs: −2 + 5 = 3.'),
    'no-ve-los-semejantes': P('Sí se puede: hay términos con la misma parte literal.', 'It can: there are terms with the same literal part.'),
    'juntar-no-semejantes': P('Los términos que no son semejantes no se pueden juntar.', 'Terms that are not alike cannot be joined.'),
    'sumar-exponentes-al-sumar': P('Al sumar, los exponentes no cambian: 3x + 2x = 5x, no 5x².', 'When adding, the powers do not change: 3x + 2x = 5x, not 5x².'),
    'multiplicar-exponentes': P('Al multiplicar se suman los exponentes, no se multiplican.', 'When multiplying, the powers are added, not multiplied.'),
    'sumar-coeficientes-al-multiplicar': P('Al multiplicar, los coeficientes se multiplican, no se suman.', 'When multiplying, the coefficients are multiplied, not added.'),
    'dividir-exponentes': P('Al dividir se restan los exponentes, no se dividen.', 'When dividing, the powers are subtracted, not divided.'),
    'restar-coeficientes-al-dividir': P('Al dividir, los coeficientes se dividen, no se restan.', 'When dividing, the coefficients are divided, not subtracted.'),
    'regla-de-los-signos': P('Revisa el signo: más por menos es menos, menos por menos es más (y igual al dividir).', 'Check the sign: plus times minus is minus, minus times minus is plus (and the same when dividing).'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
