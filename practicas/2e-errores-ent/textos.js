// Textos de «Caza el error» (enteros, potencias y raíces) de 2.º (ficha 66 del reparto P2E), siempre { es, en }. Las
// explicaciones («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y
// acaban con su solución.

import { html as htmlExpr, fmt, MENOS } from '../_comun/enteros.js';
import { cadenaHtml } from '../2e-combinadas-enteros/logica.js';
import {
  nombreError, ERRORES_PROPIOS, potencia, exponente3, radicando4, valor1, valor2, sup,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const ec = t => `<p class="ecuacion">${t}</p>`;
const dividido = idioma => (idioma === 'en' ? '÷' : ':');
const num = fmt;
const par = n => (n < 0 ? `(${num(n)})` : `${n}`);
const veces = (x, n) => Array.from({ length: n }, () => x).join(' · ');

// --- Enunciados ------------------------------------------------------------------------------------------------------------

/** La potencia del ej. 2 tal como se ve: (−3)⁴, −3⁴ o −(−3)⁴. */
export const textoPotencia2 = it => {
  const p = `${it.a}${sup(it.n)}`;
  return it.tipo === 'con' ? `(${MENOS}${it.a})${sup(it.n)}` : it.tipo === 'sin' ? `${MENOS}${p}` : `${MENOS}(${MENOS}${it.a})${sup(it.n)}`;
};
export const textoOperacion3 = (it, idioma) => `${potencia(it.a, it.m)} ${it.op === 'mul' ? '·' : dividido(idioma)} ${potencia(it.a, it.n)}`;

export const enunciadoDe = {
  1: (it, idioma) => `<p class="problema">${P('Calcula. ¿Cuál es el resultado correcto?', 'Work it out. Which result is correct?')[idioma]}</p>${ec(htmlExpr(it.expr))}`,
  2: (it, idioma) => `<p class="problema">${P('¿Cuánto vale esta potencia?', 'What is the value of this power?')[idioma]}</p>${ec(textoPotencia2(it))}`,
  3: (it, idioma) => `<p class="problema">${P('Escribe el resultado como una sola potencia. ¿Cuál es correcta?', 'Write the result as a single power. Which one is correct?')[idioma]}</p>${ec(textoOperacion3(it, idioma))}`,
  4: (it, idioma) => (it.tipo === 'raiz'
    ? `<p class="problema">${P('¿Cuánto vale esta raíz cuadrada?', 'What is the value of this square root?')[idioma]}</p>${ec(`√${radicando4(it)}`)}`
    : `<p class="problema">${P('¿Cuáles son todas las soluciones de esta ecuación?', 'What are all the solutions of this equation?')[idioma]}</p>${ec(`x² = ${radicando4(it)}`)}`),
};

export const textoOpcion = {
  1: (it, o) => num(o.valor),
  2: (it, o) => num(o.valor),
  3: (it, o) => potencia(o.base, o.exp),
  4: (it, o, idioma) => (it.tipo === 'raiz'
    ? num(o.valor)
    : [...o.sol].sort((p, q) => q - p).map(s => `x = ${num(s)}`).join(idioma === 'en' ? ' and ' : ' y ')),
};

// --- Explicaciones ---------------------------------------------------------------------------------------------------------

const respuesta = (tt, t) => `<p>${tt(P('La respuesta correcta es', 'The correct answer is'))} ${cuenta(t)}.</p>`;

export function explica1(it, { tt }) {
  // «Un menos delante de un paréntesis…», solo si la cuenta tiene uno (tarea 75: salía también en [12 + (6 − 5) · 4] + 5).
  const menosDelante = new RegExp(`${MENOS}\\s*[([]`).test(it.expr);
  return `${lista([
    tt(P(`Se empieza por el paréntesis de más adentro; después, los corchetes, y al final lo que queda, con los productos antes que las sumas y restas.${menosDelante ? ' Un menos delante de un paréntesis cambia el signo de todo lo de dentro.' : ''}`,
      `Start with the innermost round brackets; then the square brackets, and last what is left, with products before additions and subtractions.${menosDelante ? ' A minus sign in front of brackets changes the sign of everything inside.' : ''}`)),
    cuenta(cadenaHtml(it.expr)),
  ])}${respuesta(tt, num(valor1(it)))}`;
}

export function explica2(it, { tt }) {
  const { a, n } = it;
  const p = a ** n;
  const v = valor2(it);
  const signo = n % 2 === 0 ? P('un exponente par da resultado positivo', 'an even index gives a positive result') : P('un exponente impar deja el signo de la base, que es negativo', 'an odd index keeps the sign of the base, which is negative');
  let pasos;
  if (it.tipo === 'con') {
    pasos = [
      tt(P(`El menos está dentro del paréntesis: es parte de la base, y se multiplica ${n} veces`, `The minus is inside the brackets: it is part of the base, and it is multiplied ${n} times`)),
      `${cuenta(`(${MENOS}${a})${sup(n)} = ${veces(`(${MENOS}${a})`, n)} = ${num(v)}`)} (${tt(signo)})`,
    ];
  } else if (it.tipo === 'sin') {
    pasos = [
      tt(P(`El menos está fuera de la base: solo se eleva el ${a}, y el menos se queda delante`, `The minus is outside the base: only ${a} is raised to the power, and the minus stays in front`)),
      cuenta(`${MENOS}${a}${sup(n)} = ${MENOS}(${veces(a, n)}) = ${num(v)}`),
    ];
  } else {
    const dentro = n % 2 === 0 ? p : -p;
    pasos = [
      tt(P(`Primero la potencia, que tiene el menos dentro: ${cuenta(`(${MENOS}${a})${sup(n)} = ${num(dentro)}`)} (${signo.es})`, `First the power, which has the minus inside: ${cuenta(`(${MENOS}${a})${sup(n)} = ${num(dentro)}`)} (${signo.en})`)),
      `${tt(P('Después, el menos de fuera cambia el signo', 'Then the minus outside changes the sign'))}: ${cuenta(`${MENOS}(${num(dentro)}) = ${num(v)}`)}`,
    ];
  }
  return `${lista(pasos)}${respuesta(tt, num(v))}`;
}

export function explica3(it, { tt, idioma }) {
  const E = exponente3(it);
  const a = it.a;
  const mul = it.op === 'mul';
  const regla = mul
    ? P('Misma base: se deja la base y se SUMAN los exponentes', 'Same base: keep the base and ADD the indices')
    : P('Misma base: se deja la base y se RESTAN los exponentes', 'Same base: keep the base and SUBTRACT the indices');
  const paso = `${textoOperacion3(it, idioma)} = ${a}<sup>${it.m} ${mul ? '+' : MENOS} ${it.n}</sup> = ${potencia(a, E)}`;
  return `${lista([tt(regla), cuenta(paso)])}${respuesta(tt, potencia(a, E))}`;
}

export function explica4(it, { tt, idioma }) {
  const r = it.r;
  const n = radicando4(it);
  if (it.tipo === 'raiz') {
    return `${lista([
      tt(P(`La raíz cuadrada de ${n} es el número positivo que multiplicado por sí mismo da ${n}`, `The square root of ${n} is the positive number that times itself gives ${n}`)),
      cuenta(`${r} · ${r} = ${n}, ${tt(P('así que', 'so'))} √${n} = ${r}`),
    ])}${respuesta(tt, String(r))}`;
  }
  const sols = `x = ${r} ${tt(P('y', 'and'))} x = ${MENOS}${r}`;
  return `${lista([
    tt(P(`x² = ${n} pregunta qué números multiplicados por sí mismos dan ${n}: hay DOS, uno positivo y otro negativo`, `x² = ${n} asks which numbers times themselves give ${n}: there are TWO, a positive one and a negative one`)),
    cuenta(`${r} · ${r} = ${n} ${tt(P('y', 'and'))} (${MENOS}${r}) · (${MENOS}${r}) = ${n}`),
  ])}${respuesta(tt, textoOpcion[4](it, { sol: [r, -r] }, idioma))}`;
}
export const explicaciones = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 };

// --- Pistas y feedback -------------------------------------------------------------------------------------------------------
// `pistaDe(error, it)`: la frase del error típico, con los números del ítem cuando hace falta.

const PISTAS = {
  'sin-jerarquia': () => P('Has hecho una suma o una resta antes que un producto. Primero los productos; después, las sumas y restas.', 'You did an addition or subtraction before a product. Products first; then additions and subtractions.'),
  'ignora-el-parentesis': () => P('No se pueden saltar los paréntesis y los corchetes: se empieza por los de más adentro.', 'You cannot skip the brackets: start with the innermost ones.'),
  'menos-solo-al-primero': () => P('Un menos delante de un paréntesis o un corchete cambia el signo de TODO lo de dentro, no solo del primer número.', 'A minus sign in front of brackets changes the sign of EVERYTHING inside, not only the first number.'),
  'signo-cambiado': () => P('El número es el bueno, pero con el signo cambiado: revisa los signos.', 'The number is right, but with the wrong sign: check the signs.'),
  'potencia-par-negativa': it => P(`Una base negativa con exponente par (${it.n}) da un resultado positivo.`, `A negative base with an even index (${it.n}) gives a positive result.`),
  'potencia-impar-positiva': it => P(`Una base negativa con exponente impar (${it.n}) da un resultado negativo.`, `A negative base with an odd index (${it.n}) gives a negative result.`),
  'menos-en-la-base': it => P(`El menos de −${it.a}${sup(it.n)} no está dentro de un paréntesis: no es parte de la base. Solo se eleva el ${it.a}.`, `The minus in −${it.a}${sup(it.n)} is not inside brackets: it is not part of the base. Only ${it.a} is raised to the power.`),
  'signos-antes-de-la-potencia': () => P('Primero se hace la potencia y después se cambia el signo: no se juntan los dos menos antes.', 'First work out the power and then change the sign: do not combine the two minus signs first.'),
  'olvida-el-menos-de-fuera': () => P('Después de calcular la potencia, falta el menos de fuera: cambia el signo del resultado.', 'After working out the power, the minus outside is still missing: it changes the sign of the result.'),
  'base-por-exponente': it => P(`${it.a}${sup(it.n)} no es ${it.a} · ${it.n}: el exponente dice cuántas veces se multiplica la base por sí misma.`, `${it.a}${sup(it.n)} is not ${it.a} · ${it.n}: the index says how many times the base is multiplied by itself.`),
  'confunde-base-y-exponente': it => P(`La base es ${it.a} y el exponente es ${it.n}, no al revés.`, `The base is ${it.a} and the index is ${it.n}, not the other way round.`),
  'multiplica-exponentes': it => (it.op === 'mul'
    ? P(`Al multiplicar potencias de la misma base se SUMAN los exponentes (${it.m} + ${it.n}), no se multiplican.`, `When you multiply powers with the same base you ADD the indices (${it.m} + ${it.n}); you do not multiply them.`)
    : P('Al dividir potencias de la misma base se restan los exponentes.', 'When you divide powers with the same base you subtract the indices.')),
  'multiplica-bases': it => P(`La base no cambia: sigue siendo ${it.a}. No se multiplican las bases.`, `The base does not change: it is still ${it.a}. You do not multiply the bases.`),
  'resta-exponentes': it => P(`Es un producto: los exponentes se SUMAN (${it.m} + ${it.n}), no se restan.`, `It is a product: you ADD the indices (${it.m} + ${it.n}); you do not subtract them.`),
  'deja-un-exponente': it => P(`Hay que usar los dos exponentes, ${it.m} y ${it.n}, no solo uno.`, `You have to use both indices, ${it.m} and ${it.n}, not just one.`),
  'suma-exponentes': it => P(`Es un cociente: los exponentes se RESTAN (${it.m} − ${it.n}), no se suman.`, `It is a quotient: you SUBTRACT the indices (${it.m} − ${it.n}); you do not add them.`),
  'divide-exponentes': it => P(`Los exponentes no se dividen: se restan (${it.m} − ${it.n}).`, `You do not divide the indices: you subtract them (${it.m} − ${it.n}).`),
  'divide-bases': it => P(`La base no cambia: sigue siendo ${it.a}. Solo se restan los exponentes.`, `The base does not change: it is still ${it.a}. Only the indices are subtracted.`),
  'raiz-negativa': it => P(`√${radicando4(it)} es el número positivo que multiplicado por sí mismo da ${radicando4(it)}: ${it.r}.`, `√${radicando4(it)} is the positive number that times itself gives ${radicando4(it)}: ${it.r}.`),
  'copia-el-numero': it => (it.tipo === 'raiz'
    ? P(`${radicando4(it)} es el número de dentro de la raíz; la raíz es el que multiplicado por sí mismo da ${radicando4(it)}.`, `${radicando4(it)} is the number inside the root; the root is the one that times itself gives ${radicando4(it)}.`)
    : P(`${radicando4(it)} no es solución: ${radicando4(it)} · ${radicando4(it)} no da ${radicando4(it)}.`, `${radicando4(it)} is not a solution: ${radicando4(it)} · ${radicando4(it)} does not give ${radicando4(it)}.`)),
  'mitad-en-vez-de-raiz': it => P(`La raíz cuadrada no es la mitad: ${radicando4(it) / 2} · ${radicando4(it) / 2} no da ${radicando4(it)}.`, `The square root is not the half: ${radicando4(it) / 2} · ${radicando4(it) / 2} does not give ${radicando4(it)}.`),
  'dobla-en-vez-de-raiz': it => P(`La raíz no es el doble: ${2 * it.r} · ${2 * it.r} no da ${radicando4(it)}.`, `The root is not the double: ${2 * it.r} · ${2 * it.r} does not give ${radicando4(it)}.`),
  'una-sola-solucion': it => P(`x² = ${radicando4(it)} tiene dos soluciones: ${it.r} y ${MENOS}${it.r}, porque los dos al cuadrado dan ${radicando4(it)}.`, `x² = ${radicando4(it)} has two solutions: ${it.r} and ${MENOS}${it.r}, because both squared give ${radicando4(it)}.`),
};
export const pistaDe = (error, it) => PISTAS[error]?.(it ?? { a: 0, n: 0, m: 0, r: 0, tipo: 'raiz', op: 'mul' }) ?? null;

export const TX = {
  ejercicios: [
    { nombre: P('Combinada', 'Mixed calculation'), detalle: P('El resultado de una cuenta con corchetes', 'The result of a calculation with brackets') },
    { nombre: P('Signo de la potencia', 'Sign of the power'), detalle: P('(−a)ⁿ, −aⁿ y −(−a)ⁿ', '(−a)ⁿ, −aⁿ and −(−a)ⁿ') },
    { nombre: P('Misma base', 'Same base'), detalle: P('Producto y cociente de potencias', 'Multiplying and dividing powers') },
    { nombre: P('Raíces', 'Roots'), detalle: P('La raíz cuadrada y las soluciones de x² = a', 'The square root and the solutions of x² = a') },
  ],
  comunes: {
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En una cuenta con paréntesis y corchetes hay errores muy típicos: <strong>sumar o restar antes de multiplicar</strong>, <strong>saltarse un paréntesis</strong>, quitar un paréntesis con un menos delante <strong>sin cambiar todos los signos</strong> o equivocarse de signo. Tres opciones son esos errores; elige la correcta.</p>
        ${ejemplo('10 − [3 + (5 − 2)]', '10 − [3 + 3]', '10 − 6 = 4')}`,
      `<p>In a calculation with round and square brackets there are very typical mistakes: <strong>adding or subtracting before multiplying</strong>, <strong>skipping a bracket</strong>, removing a bracket with a minus in front <strong>without changing all the signs</strong>, or getting a sign wrong. Three options are those mistakes; choose the correct one.</p>
        ${ejemplo('10 − [3 + (5 − 2)]', '10 − [3 + 3]', '10 − 6 = 4')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>El signo de una potencia depende de <strong>dónde está el menos</strong>. En (−3)² el menos está en la base: (−3) · (−3) = 9. En −3² solo se eleva el 3: −(3 · 3) = −9. Los errores típicos son olvidar eso, multiplicar base por exponente o cambiar base y exponente.</p>
        ${ejemplo('(−2)³ = (−2) · (−2) · (−2) = −8', '−2³ = −(2 · 2 · 2) = −8', '(−2)⁴ = 16 y −2⁴ = −16')}`,
      `<p>The sign of a power depends on <strong>where the minus is</strong>. In (−3)² the minus is in the base: (−3) · (−3) = 9. In −3² only 3 is raised to the power: −(3 · 3) = −9. Typical mistakes are forgetting that, multiplying base by index or swapping base and index.</p>
        ${ejemplo('(−2)³ = (−2) · (−2) · (−2) = −8', '−2³ = −(2 · 2 · 2) = −8', '(−2)⁴ = 16 and −2⁴ = −16')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Con la <strong>misma base</strong>, la base no cambia: al <strong>multiplicar</strong> se <strong>suman</strong> los exponentes y al <strong>dividir</strong> se <strong>restan</strong>. Los errores típicos son multiplicar o dividir los exponentes, multiplicar las bases o usar la operación contraria.</p>
        ${ejemplo('2⁴ · 2³ = 2<sup>4 + 3</sup>', '2⁶ : 2² = 2<sup>6 − 2</sup>', '2⁷ y 2⁴')}`,
      `<p>With the <strong>same base</strong>, the base does not change: when you <strong>multiply</strong> you <strong>add</strong> the indices and when you <strong>divide</strong> you <strong>subtract</strong> them. Typical mistakes are multiplying or dividing the indices, multiplying the bases or using the opposite operation.</p>
        ${ejemplo('2⁴ · 2³ = 2<sup>4 + 3</sup>', '2⁶ ÷ 2² = 2<sup>6 − 2</sup>', '2⁷ and 2⁴')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>La <strong>raíz cuadrada</strong> de un número es el número positivo que multiplicado por sí mismo lo da: √49 = 7. En cambio la ecuación <strong>x² = 49</strong> tiene <strong>dos</strong> soluciones, 7 y −7. Los errores típicos son dar la mitad, dar el mismo número, dar el doble o dar una sola solución.</p>
        ${ejemplo('√25 = 5 porque 5 · 5 = 25', 'x² = 25: 5 · 5 = 25 y (−5) · (−5) = 25', 'x = 5 y x = −5')}`,
      `<p>The <strong>square root</strong> of a number is the positive number that times itself gives it: √49 = 7. But the equation <strong>x² = 49</strong> has <strong>two</strong> solutions, 7 and −7. Typical mistakes are giving the half, giving the same number, giving the double or giving only one solution.</p>
        ${ejemplo('√25 = 5 because 5 · 5 = 25', 'x² = 25: 5 · 5 = 25 and (−5) · (−5) = 25', 'x = 5 and x = −5')}`,
    ),
  },
};

export function feedback(suya, explicacion, { tt }, error = null, it = null) {
  const pista = error && pistaDe(error, it) ? `<p>${tt(pistaDe(error, it))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export { nombreError, ERRORES_PROPIOS };
