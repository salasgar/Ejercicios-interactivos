// Práctica «Caza el error» de la unidad 6: textos de la interfaz. Los nombres de los errores salen de
// `ERRORES_TIPICOS` (algebra.js) y las explicaciones con números, de las plantillas de logica.js.
// Reglas: producto con «·», división «:», una sola letra (x), inglés sencillo, ni % ni x².

import { ERRORES_TIPICOS } from '../_comun/algebra.js';
import { aTexto as fracATexto, htmlFraccion } from '../_comun/fracciones.js';
import { htmlLinea, lineaBuena, lineasBuenas, porque, resultadoBueno } from './logica.js';
import { aEcuacion } from '../_comun/algebra.js';
import { errorEnLinea, LO_CORRECTO, reglaEnNegrita } from '../_comun/procedimiento.js';

/** La regla que rompe cada error, en negrita en el feedback y en el «No lo sé» (JL, 22-11). */
export const REGLAS = {
  'transponer-sin-signo': { es: 'Lo que suma en un miembro pasa al otro restando, y lo que resta pasa sumando.', en: 'What is added on one side moves to the other side subtracted, and what is subtracted moves added.' },
  'mcm-solo-denominadores': { es: 'Al multiplicar por el m.c.m., se multiplican todos los términos de los dos miembros, también los que no tienen denominador.', en: 'When you multiply by the LCM, multiply every term on both sides, also the ones without a denominator.' },
  'olvidar-numerador': { es: 'Al quitar denominadores, cada término queda así: el m.c.m. entre su denominador, por su numerador.', en: 'To remove denominators, each term becomes the LCM divided by its denominator, times its numerator.' },
  'suma-no-semejantes': { es: 'Solo se suman los términos semejantes: los que llevan x con los que llevan x, y los números con los números.', en: 'You can only add like terms: x terms with x terms, and numbers with numbers.' },
  'distribuir-solo-primero': { es: 'El número que multiplica a un paréntesis multiplica a todos los términos de dentro.', en: 'The number in front of a bracket multiplies every term inside.' },
  'signo-solo-primero': { es: 'Un menos delante de un paréntesis cambia el signo de todos los términos de dentro.', en: 'A minus in front of a bracket changes the sign of every term inside.' },
  'pasar-factor-restando': { es: 'Lo que multiplica a la x pasa al otro miembro dividiendo.', en: 'What multiplies x moves to the other side dividing.' },
  'multiplicar-en-vez-de-dividir': { es: 'Lo que multiplica a la x pasa al otro miembro dividiendo.', en: 'What multiplies x moves to the other side dividing.' },
  'invertir-coeficiente': { es: 'Para dejar la x sola, el otro miembro se divide entre el número que multiplica a la x, no al revés.', en: 'To get x alone, divide the other side by the number that multiplies x, not the other way round.' },
  'signo-al-dividir': { es: 'El número que pasa dividiendo conserva su signo.', en: 'The number that moves across dividing keeps its sign.' },
  'signo-de-la-solucion': { es: 'En cada cuenta hay que mirar el signo del resultado.', en: 'In every calculation, check the sign of the result.' },
  'cero-x-como-x': { es: 'Si la x desaparece y queda una igualdad falsa (como 0 = 5), la ecuación no tiene solución.', en: 'If x disappears and a false equality is left (like 0 = 5), the equation has no solution.' },
};

export const TX = {
  nombre: {
    donde: { es: '¿Dónde está el error?', en: 'Where is the mistake?' },
    que: { es: '¿Qué error es?', en: 'What went wrong?' },
    corrige: { es: 'Corrígelo', en: 'Fix it' },
    elige: { es: 'Elige la solución', en: 'Choose the solution' },
  },
  detalle: {
    donde: { es: 'Una ecuación resuelta paso a paso: toca la línea mala, o «Todo está bien»', en: 'An equation solved step by step: tap the wrong line, or “All correct”' },
    que: { es: 'Una resolución con un error: elige cómo se llama', en: 'A solution with a mistake: choose its name' },
    corrige: { es: 'Una resolución con un error: escribe el valor de x bien', en: 'A solution with a mistake: write the right value of x' },
    elige: { es: 'Una ecuación: resuélvela y elige su solución', en: 'An equation: solve it and choose its solution' },
  },
  instruccion: {
    donde: { es: 'Toca la línea donde está el error. Si todo está bien, toca «Todo está bien».', en: 'Tap the line where the mistake is. If everything is right, tap “All correct”.' },
    que: { es: 'Hay un error. ¿Qué ha hecho mal el compañero?', en: 'There is a mistake. What did the student do wrong?' },
    corrige: { es: 'Hay un error. Escribe el valor de x bien.', en: 'There is a mistake. Write the right value of x.' },
    elige: { es: 'Resuelve la ecuación y elige la solución:', en: 'Solve the equation and choose the solution:' },
  },
  introduccion: {
    donde: {
      es: `<p>Verás una ecuación que ha resuelto un compañero, línea a línea. La primera es el enunciado. A veces tiene un paso mal y a veces está todo bien.</p><p><strong>Ejemplo:</strong><br>2x + 3 = 11<br>2x = 11 + 3<br>2x = 14<br>x = 7</p><p>El error está en la <strong>segunda línea</strong>: el 3 suma, así que al pasar al otro lado cambia de signo y resta: 2x = 11 − 3 = 8, y x = 4.</p><p>Toca la línea mala. Si todo está bien, toca «Todo está bien». Ojo: hay varias formas de resolver una ecuación; si cada línea es igual que la anterior, no hay error.</p>`,
      en: `<p>You will see an equation solved by a student, line by line. The first line is the question. Sometimes one step is wrong and sometimes everything is right.</p><p><strong>Example:</strong><br>2x + 3 = 11<br>2x = 11 + 3<br>2x = 14<br>x = 7</p><p>The mistake is in <strong>the second line</strong>: 3 is added, so it changes sign on the other side and it is subtracted: 2x = 11 − 3 = 8, and x = 4.</p><p>Tap the wrong line. If everything is right, tap “All correct”. Careful: there are several ways to solve an equation; if each line is equal to the one before, there is no mistake.</p>`,
    },
    que: {
      es: `<p>Verás una ecuación resuelta por un compañero con un error. Tienes que elegir <strong>cómo se llama el error</strong>.</p><p><strong>Ejemplo:</strong><br>2x + 3 = 11<br>2x = 11 + 3<br>2x = 14<br>x = 7</p><p>El error es: <em>Ha pasado un término al otro miembro sin cambiarle el signo</em>.</p><p>Solo un nombre es verdadero; los otros son errores que el compañero no ha cometido.</p>`,
      en: `<p>You will see an equation solved by a student with a mistake. You have to choose <strong>the name of the mistake</strong>.</p><p><strong>Example:</strong><br>2x + 3 = 11<br>2x = 11 + 3<br>2x = 14<br>x = 7</p><p>The mistake is: <em>Moved a term to the other side without changing its sign</em>.</p><p>Only one name is true; the others are mistakes that the student did not make.</p>`,
    },
    corrige: {
      es: `<p>Ya sabes cazar errores; ahora toca <strong>arreglarlos</strong>. Verás una resolución con un error y escribirás el valor de x bien.</p><p><strong>Ejemplo:</strong><br>x + 9 = 4<br>x = 4 − 9<br>x = 5</p><p>Se ha perdido el signo: 4 − 9 = −5. Bien hecho: x = −5. Escribe −5.</p><p>Puedes escribir un número entero (−5) o una fracción (3/4).</p>`,
      en: `<p>You can already spot mistakes; now you have to <strong>fix</strong> them. You will see a solution with a mistake and you will write the right value of x.</p><p><strong>Example:</strong><br>x + 9 = 4<br>x = 4 − 9<br>x = 5</p><p>The sign was lost: 4 − 9 = −5. The right way: x = −5. Write −5.</p><p>You can write a whole number (−5) or a fraction (3/4).</p>`,
    },
    elige: {
      es: `<p>Verás una ecuación y tres o cuatro soluciones. Solo una está bien; las otras salen de <strong>errores típicos</strong>.</p><p><strong>Ejemplo:</strong> 2x + 3 = 11<br>a) x = 4 &nbsp; b) x = 7 &nbsp; c) x = 6</p><p>Bien hecho: 2x = 11 − 3, 2x = 8, <strong>x = 4</strong>. El 7 sale de pasar el 3 sin cambiarle el signo (2x = 11 + 3 = 14), y el 6, de pasar el 2 restando (x = 8 − 2) en vez de dividiendo.</p><p>Resuelve la ecuación en tu cuaderno antes de elegir.</p>`,
      en: `<p>You will see an equation and three or four solutions. Only one is right; the others come from <strong>common mistakes</strong>.</p><p><strong>Example:</strong> 2x + 3 = 11<br>a) x = 4 &nbsp; b) x = 7 &nbsp; c) x = 6</p><p>Done right: 2x = 11 − 3, 2x = 8, <strong>x = 4</strong>. The 7 comes from moving the 3 without changing its sign (2x = 11 + 3 = 14), and the 6 from moving the 2 subtracting (x = 8 − 2) instead of dividing.</p><p>Solve the equation in your notebook before you choose.</p>`,
    },
  },
  todo_bien: { es: 'Todo está bien', en: 'All correct' },
  todo_bien_es: { es: 'Está todo bien: cada línea es igual que la anterior.', en: 'Everything is right: each line is equal to the one before.' },
  resultado_bien: { es: 'El valor correcto de x es:', en: 'The right value of x is:' },
  has_escrito: { es: 'Has escrito', en: 'You wrote' },
  repite: { es: 'Es el mismo resultado equivocado.', en: 'That is the same wrong result.' },
  nombre_resultado: { es: 'Valor de x', en: 'Value of x' },
  en_blanco: { es: 'Escribe un número o una fracción', en: 'Write a number or a fraction' },
  sale_del_error: { es: 'Esa solución sale de este error:', en: 'That solution comes from this mistake:' },
  resuelta: { es: 'Bien resuelta:', en: 'Solved right:' },
};

// ─── «No lo sé»: la explicación de cada ejercicio ───────────────────────────────────────

export const nombreError = (id, tt) => tt(ERRORES_TIPICOS[id].nombre);
export const cuenta = html => `<span class="cuenta">${html}</span>`;
const linea = (l, idioma) => cuenta(htmlLinea(l, idioma));

/** Errores cuyo porqué no lleva números y solo repetiría la regla: con la regla y lo correcto basta. */
export const SOLO_REGLA = new Set(['transponer-sin-signo']);

/** El nombre del error como frase, sin «Se llama:» delante (JL, 22-11). */
const frase = (id, tt) => `${nombreError(id, tt)}.`;

/** La explicación: la línea con ordinal, qué error es, la regla rota en negrita, por qué y lo correcto (JL, 22-11). */
export function explicacion(item, { tt, idioma }, { escrito = null, resultado = null } = {}) {
  if (item.falsa === null) return tt(TX.todo_bien_es);
  const tuyo = escrito !== null ? `${tt(TX.has_escrito)} ${cuenta(fracATexto(escrito))}. ` : '';
  const aviso = resultado?.error === 'repite-el-error' ? `${tt(TX.repite)} ` : '';
  return `${tuyo}${aviso}${errorEnLinea(item.falsa, idioma)} <span class="linea-mala">${linea(item.lineas[item.falsa], idioma)}</span>`
    + `<br>${frase(item.error, tt)}${reglaEnNegrita(tt(REGLAS[item.error]))}${SOLO_REGLA.has(item.error) ? '' : porque(item, idioma)}`
    + `<br>${tt(LO_CORRECTO)} <span class="linea-mala">${linea(lineaBuena(item), idioma)}</span>`;
}

/** Ejercicio 1: ¿dónde está el error? */
export function explicaDonde(item, ctx) {
  const { tt } = ctx;
  const regla = tt({
    es: 'Mira las líneas de dos en dos: cada una tiene que salir de la anterior haciendo lo mismo a los dos lados (lo que suma pasa restando, lo que multiplica pasa dividiendo).',
    en: 'Look at the lines two at a time: each one must come from the one before by doing the same to both sides (what is added moves across as a subtraction, what multiplies moves across as a division).',
  });
  const consejo = item.falsa === null ? '' : ` ${tt({ es: 'Consejo: en caso de duda, rehaz tú el paso.', en: 'Tip: if you are not sure, do the step yourself.' })}`;
  return `${regla}<br>${sinDosSignos(explicacion(item, ctx))}${consejo}`;
}

// Revisión 191: el porqué de algunos errores (compartido con el feedback) escribe «−4 · −6»; en la tarjeta, «−4 · (−6)».
const sinDosSignos = html => html.replace(/· −(\d+)/g, '· (−$1)');

/** Ejercicio 2: ¿qué error es? */
export function explicaQue(item, ctx) {
  const regla = ctx.tt({
    es: 'Busca la línea que no sale de la anterior y piensa qué se ha hecho distinto de lo correcto: ese es el nombre del error.',
    en: 'Find the line that does not come from the one before and think what was done differently from the right way: that is the name of the mistake.',
  });
  return `${regla}<br>${sinDosSignos(explicacion(item, ctx))}`;
}

/** Ejercicio 3: corrígelo (la explicación acaba en el valor de x). */
export function explicaCorrige(item, ctx) {
  const { tt, idioma } = ctx;
  const regla = tt({
    es: 'Encuentra la línea mala, hazla bien y sigue desde ahí hasta dejar la x sola.',
    en: 'Find the wrong line, do it right and carry on from there until x is alone.',
  });
  // Revisión 191: se enseña cómo se sigue desde la línea buena (antes saltaba de ella a la respuesta),
  // y la solución con raya si es fracción.
  const despues = lineasBuenas(item).slice(item.falsa + 1).filter(l => !l.t);
  const sigue = despues.length
    ? `<br>${tt({ es: 'Desde ahí:', en: 'From there:' })} ${despues.map(l => linea(l, idioma)).join(' → ')}`
    : '';
  const fin = `${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(`<i>x</i> = ${htmlFraccion(resultadoBueno(item))}`)}.`;
  return `${regla}<br>${sinDosSignos(explicacion(item, ctx))}${sigue}<br>${fin}`;
}

// ─── Ejercicio 4: elige la solución (JL, 16-12-2026) ───────────────────────────────────────────────────────

const solucionHtml = texto => aEcuacion(`x = ${texto}`).aHtml();
export const enunciadoElige = (item, { tt, idioma }) =>
  `<p class="instruccion">${tt(TX.instruccion.elige)}</p><p class="igualdad">${linea(item.lineas[0], idioma)}</p>`;
export const opcionElige = o => cuenta(solucionHtml(o.texto));
/** La resolución bien hecha, en una línea: «2x + 3 = 11 → 2x = 8 → x = 4». */
const resolucion = (item, idioma) => item.lineas.filter(l => !l.t).map(l => linea(l, idioma)).join(' → ');

/** El feedback del ejercicio 4: la solución, de qué error sale lo elegido (con su regla) y la resolución bien hecha. */
export function explicacionElige(item, elegido, { tt, idioma }) {
  const op = item.opciones.find(o => o.texto === elegido);
  const error = op?.error ? `<br>${tt(TX.sale_del_error)} «${nombreError(op.error, tt)}».${reglaEnNegrita(tt(REGLAS[op.error]))}` : '<br>';
  return `${cuenta(solucionHtml(item.solucion))}${error}${tt(TX.resuelta)} ${resolucion(item, idioma)}`;
}

/** «No lo sé» del ejercicio 4: cómo se despeja, la resolución con estos números y la respuesta. */
export function explicaElige(item, { tt, idioma }) {
  const regla = tt({
    es: 'Deja la x sola paso a paso: lo que suma pasa restando, lo que resta pasa sumando y lo que multiplica pasa dividiendo.',
    en: 'Get x alone step by step: what is added moves across subtracted, what is subtracted moves across added and what multiplies moves across dividing.',
  });
  return `${regla}<br>${resolucion(item, idioma)}<br>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(solucionHtml(item.solucion))}.`;
}
