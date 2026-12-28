// Textos de «Dos signos seguidos» (unidad 3, tarea 84), siempre { es, en }. Los comunes
// (Comprobar, Siguiente…) llegan en `api.t`. Los feedback son funciones PURAS de (item, ctx)
// con `ctx.tt` (elige el idioma): así se prueban sin navegador y la base los puede dar
// también en el otro idioma. Todos los números son los del ítem.

import { MENOS, fmt } from '../_comun/enteros.js';
import { ver, textoSinParentesis } from './logica.js';

const cuenta = html => `<span class="cuenta">${html}</span>`;
const iguales = (s, t) => s === t;

export const TX = {
  nombres: {
    unsigno: { es: 'Un solo signo', en: 'Just one sign' },
    negativo: { es: 'Sumar o restar un negativo', en: 'Adding or subtracting a negative' },
    quita: { es: 'Quita los paréntesis y calcula', en: 'Remove the brackets and work it out' },
    bien: { es: '¿Cuál está bien escrita?', en: 'Which one is written correctly?' },
  },
  detalles: {
    unsigno: { es: 'Dos signos seguidos se convierten en uno', en: 'Two signs in a row become one' },
    negativo: { es: 'Sumar un negativo es restar; restar un negativo es sumar', en: 'Adding a negative is subtracting; subtracting a negative is adding' },
    quita: { es: 'Reescribe la cuenta sin paréntesis o calcúlala', en: 'Rewrite the calculation without brackets or work it out' },
    bien: { es: 'Los dos signos no van seguidos sin paréntesis', en: 'Two signs never go together without brackets' },
  },
  introduccion: {
    unsigno: {
      es: `<h2>Cómo se hace</h2>
        <p>Cuando hay dos signos seguidos, se convierten en uno solo. Por ejemplo: <strong>7 − (−4) = 7 + 4 = 11</strong>.</p>
        <p>Signos <strong>iguales</strong> dan <strong>+</strong>. Signos <strong>distintos</strong> dan <strong>${MENOS}</strong>.</p>
        <p>Junta los dos signos en uno y escribe el resultado.</p>`,
      en: `<h2>How it works</h2>
        <p>When two signs come one after the other, they become one sign. For example: <strong>7 − (−4) = 7 + 4 = 11</strong>.</p>
        <p><strong>Same</strong> signs give <strong>+</strong>. <strong>Different</strong> signs give <strong>${MENOS}</strong>.</p>
        <p>Turn the two signs into one and write the result.</p>`,
    },
    negativo: {
      es: `<h2>Cómo se hace</h2>
        <p><strong>Sumar</strong> un número negativo es <strong>restar</strong>: 9 + (−6) = 9 − 6 = 3.</p>
        <p><strong>Restar</strong> un número negativo es <strong>sumar</strong>: 9 − (−6) = 9 + 6 = 15.</p>
        <p>Piensa en qué se convierte la cuenta y escribe el resultado.</p>`,
      en: `<h2>How it works</h2>
        <p><strong>Adding</strong> a negative number is <strong>subtracting</strong>: 9 + (−6) = 9 − 6 = 3.</p>
        <p><strong>Subtracting</strong> a negative number is <strong>adding</strong>: 9 − (−6) = 9 + 6 = 15.</p>
        <p>Think about what the calculation becomes and write the result.</p>`,
    },
    quita: {
      es: `<h2>Cómo se hace</h2>
        <p>Quita los paréntesis de cada número y calcula. Por ejemplo:</p>
        <p><strong>(−5) + (+2) − (−7) = −5 + 2 + 7 = 4</strong></p>
        <p>En cada pregunta te pido una de las dos cosas: el signo que queda delante de cada número (con los botones) o el resultado.</p>`,
      en: `<h2>How it works</h2>
        <p>Remove the brackets around each number and work it out. For example:</p>
        <p><strong>(−5) + (+2) − (−7) = −5 + 2 + 7 = 4</strong></p>
        <p>Each question asks for one of the two: the sign in front of each number (with the buttons) or the result.</p>`,
    },
    bien: {
      es: `<h2>Cómo se hace</h2>
        <p>Dos signos <strong>nunca</strong> van seguidos sin paréntesis. El segundo signo va con su número, entre paréntesis.</p>
        <p>Está bien escrito: <strong>8 + (−5)</strong>. No está bien escrito: 8 + −5.</p>
        <p>Aquí no se calcula nada: solo se elige la cuenta bien escrita.</p>`,
      en: `<h2>How it works</h2>
        <p>Two signs <strong>never</strong> go together without brackets. The second sign goes with its number, inside brackets.</p>
        <p>Written correctly: <strong>8 + (−5)</strong>. Not written correctly: 8 + −5.</p>
        <p>You do not work anything out here: you just choose the calculation that is written correctly.</p>`,
    },
  },
  enunciado: {
    // Una sola pregunta por ítem (tarea 283): en el 1 y el 2, el resultado; en el 3, los signos o el resultado.
    unsigno: { es: 'Quita el paréntesis y escribe el resultado.', en: 'Remove the brackets and write the result.' },
    negativo: { es: 'Calcula.', en: 'Work it out.' },
    quita: { es: 'Elige el signo de cada número al quitar el paréntesis.', en: 'Choose the sign of each number when you remove the brackets.' },
    quita_valor: { es: 'Calcula.', en: 'Work it out.' },
    bien: { es: '¿Cuál de estas cuentas está bien escrita?', en: 'Which of these calculations is written correctly?' },
  },
  resultado: { es: 'Resultado', en: 'Result' },
  signo_de: { es: 'Signo del número', en: 'Sign of the number' },
  comprobar_signos: { es: 'Comprobar los signos', en: 'Check the signs' },
};

// ─── Feedback ──────────────────────────────────────────────────────────────────

const mismosOdistintos = (tt, s, t) => (iguales(s, t)
  ? tt({ es: `los signos son iguales (${ver(s)} y ${ver(t)})`, en: `the signs are the same (${ver(s)} and ${ver(t)})` })
  : tt({ es: `los signos son distintos (${ver(s)} y ${ver(t)})`, en: `the signs are different (${ver(s)} and ${ver(t)})` }));

const queda = (tt, signo) => tt({ es: `se queda ${ver(signo)}`, en: `${ver(signo)} is left` });

/** Ejercicio 1, signo mal elegido. */
export function feedbackSigno(item, ctx) {
  return feedbackUnSigno(item, ctx, false);
}

/** Ejercicio 1, signo bien y resultado mal (o todo bien). */
export function feedbackUnSigno(item, { tt }, acierto) {
  const razon = mismosOdistintos(tt, item.op, item.interno);
  const cab = `${razon.charAt(0).toUpperCase()}${razon.slice(1)}: ${queda(tt, item.signo)}.`;
  const cuentaBuena = cuenta(item.solo ? `${item.texto} = ${fmt(item.valor)}` : `${item.texto} = ${item.reescrita} = ${fmt(item.valor)}`);
  return acierto ? `${cuentaBuena}.` : `${cab} ${tt({ es: 'El resultado es', en: 'The result is' })} ${cuentaBuena}.`;
}

/** Ejercicio 2, la reescritura mal elegida. */
export function feedbackNegativo(item, { tt }) {
  const regla = item.op === '+'
    ? tt({ es: `Sumar ${MENOS}${item.b} es restar ${item.b}`, en: `Adding ${MENOS}${item.b} is subtracting ${item.b}` })
    : tt({ es: `Restar ${MENOS}${item.b} es sumar ${item.b}`, en: `Subtracting ${MENOS}${item.b} is adding ${item.b}` });
  return `${regla}: ${cuenta(`${item.texto} = ${item.reescrita} = ${fmt(item.valor)}`)}.`;
}

/** Ejercicio 2, reescritura bien y resultado mal (o todo bien). */
export function feedbackValorNegativo(item, { tt }, acierto) {
  const buena = cuenta(`${item.texto} = ${item.reescrita} = ${fmt(item.valor)}`);
  return acierto ? `${buena}.` : `${tt({ es: 'Está bien la reescritura; la cuenta es', en: 'The rewriting is right; the calculation is' })} ${buena}.`;
}

/** Ejercicio 3, signos mal elegidos: se señala el primer término mal reescrito. */
export function feedbackQuita(item, { tt }, signosAlumno, indice) {
  const buena = cuenta(`${item.texto} = ${textoSinParentesis(item.terminos.map(t => t.signo), item.terminos)} = ${fmt(item.valor)}`);
  const t = item.terminos[indice];
  const trozo = indice === 0
    ? `(${ver(t.interno)}${t.mag})`
    : `${ver(t.op)} (${ver(t.interno)}${t.mag})`;
  const queda_ = indice === 0 ? `${t.signo === '-' ? MENOS : ''}${t.mag}` : `${ver(t.signo)} ${t.mag}`;
  const razon = indice === 0
    ? tt({ es: `un solo signo: ${ver(t.interno)}`, en: `just one sign: ${ver(t.interno)}` })
    : mismosOdistintos(tt, t.op, t.interno);
  return `${tt({ es: 'Mira', en: 'Look at' })} ${cuenta(`${trozo} → ${queda_}`)} (${razon}). ${tt({ es: 'La cuenta buena', en: 'The right calculation' })}: ${buena}.`;
}

/**
 * Ejercicio 3: los signos bien elegidos (acierto, solo la cuenta) o el resultado pedido (tarea 283): si
 * está mal, se nombra el término mal reescrito cuando el error lo explica.
 */
export function feedbackValorQuita(item, { tt }, acierto, error = null) {
  const buena = cuenta(`${item.texto} = ${textoSinParentesis(item.terminos.map(t => t.signo), item.terminos)} = ${fmt(item.valor)}`);
  if (acierto) return `${buena}.`;
  const mal = item.terminos.findIndex((t, i) => i > 0 && t.interno === '-' && error === `${t.op === '-' ? 'restar' : 'sumar'}-negativo`);
  const aviso = mal > 0
    ? `${tt({ es: 'Mira', en: 'Look at' })} ${cuenta(`${ver(item.terminos[mal].op)} (${ver(item.terminos[mal].interno)}${item.terminos[mal].mag}) → ${ver(item.terminos[mal].signo)} ${item.terminos[mal].mag}`)} (${mismosOdistintos(tt, item.terminos[mal].op, item.terminos[mal].interno)}). `
    : '';
  return `${aviso}${tt({ es: 'Sin paréntesis, la cuenta es', en: 'Without brackets, the calculation is' })} ${buena}.`;
}

/** Ejercicio 4. */
export function feedbackBien(item, { tt }, elegida) {
  const buena = cuenta(item.buena);
  if (!elegida || elegida === item.buena) {
    return tt({ es: `${buena}: el signo del número va con su número, entre paréntesis.`, en: `${buena}: the sign of the number goes with its number, inside brackets.` });
  }
  return tt({
    es: `${cuenta(elegida)} tiene dos signos seguidos, sin paréntesis. Bien escrita: ${buena}.`,
    en: `${cuenta(elegida)} has two signs in a row, without brackets. Written correctly: ${buena}.`,
  });
}

// ─── «No lo sé»: la explicación de cada ejercicio (docs/no-lo-se.md) ───────────

TX.no_se_hacerlo = { es: 'No sé hacerlo', en: 'I don’t know how' };

const pasos = lista => `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>`;
const respuesta = (tt, html) => `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${html}.</p>`;

/** Ejercicio 1: el signo que queda y el resultado. */
export function explicaUnSigno(item, { tt }) {
  // Tras los dos puntos, minúscula; «así que» en vez de una coma entre dos frases.
  const razon = mismosOdistintos(tt, item.op, item.interno);
  const paso1 = `${cuenta(item.texto)}: ${razon}, ${tt({ es: 'así que', en: 'so' })} ${queda(tt, item.signo)}.`;
  const paso2 = item.solo
    ? `${cuenta(`${item.texto} = ${item.reescrita}`)}.`
    : `${cuenta(`${item.texto} = ${item.reescrita} = ${fmt(item.valor)}`)}.`;
  return `${pasos([paso1, paso2])}${respuesta(tt, cuenta(fmt(item.valor)))}`;
}

/** Ejercicio 2: la reescritura y el resultado. */
export function explicaNegativo(item, { tt }) {
  const regla = item.op === '+'
    ? tt({ es: `Sumar ${MENOS}${item.b} es restar ${item.b}`, en: `Adding ${MENOS}${item.b} is subtracting ${item.b}` })
    : tt({ es: `Restar ${MENOS}${item.b} es sumar ${item.b}`, en: `Subtracting ${MENOS}${item.b} is adding ${item.b}` });
  return `${pasos([
    `${regla}: ${cuenta(`${item.texto} = ${item.reescrita}`)}.`,
    `${tt({ es: 'Calcula', en: 'Work it out' })}: ${cuenta(`${item.reescrita} = ${fmt(item.valor)}`)}.`,
  ])}${respuesta(tt, cuenta(fmt(item.valor)))}`;
}

/** Ejercicio 3: los signos de cada término y el resultado (la respuesta, la que pida el ítem). */
export function explicaQuita(item, { tt }) {
  const trozos = item.terminos.map((t, i) => {
    const trozo = i === 0 ? `(${ver(t.interno)}${t.mag})` : `${ver(t.op)} (${ver(t.interno)}${t.mag})`;
    const quedaT = i === 0 ? `${t.signo === '-' ? MENOS : ''}${t.mag}` : `${ver(t.signo)} ${t.mag}`;
    return cuenta(`${trozo} → ${quedaT}`);
  }).join('; ');
  return `${pasos([
    tt({
      es: `Junta el signo de delante con el del paréntesis: iguales dan +, distintos dan ${MENOS}. El primer número se queda con su signo: ${trozos}.`,
      en: `Put the sign in front together with the sign in the brackets: same signs give +, different signs give ${MENOS}. The first number keeps its own sign: ${trozos}.`,
    }),
    `${tt({ es: 'Calcula', en: 'Work it out' })}: ${cuenta(`${item.reescrita} = ${fmt(item.valor)}`)}.`,
  ])}${respuesta(tt, item.pide === 'valor' ? cuenta(fmt(item.valor)) : cuenta(item.reescrita))}`;
}

/** Ejercicio 4: la cuenta bien escrita. */
export function explicaBien(item, { tt }) {
  return `<p>${tt({
    es: 'Dos signos nunca van seguidos sin paréntesis: el segundo signo va con su número, entre paréntesis.',
    en: 'Two signs never go together without brackets: the second sign goes with its number, inside brackets.',
  })}</p>${respuesta(tt, cuenta(item.buena))}`;
}
