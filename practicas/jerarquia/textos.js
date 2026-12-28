// «¿Qué se hace primero?»: textos propios, siempre { es, en }. Los comunes
// (Comprobar, Siguiente…) llegan a `montar` en `api.t`.

import { cadena, texto, exigidos, lineal } from './logica.js';

const NIVELES = {
  1: { es: '+ y −', en: '+ and −' },
  2: { es: '· y :', en: '· and ÷' },
  3: { es: 'las potencias y las raíces', en: 'powers and roots' },
};

export const TX = {
  nombre1: { es: 'Sin paréntesis', en: 'No brackets' },
  detalle1: { es: 'Toca la operación que se hace primero', en: 'Tap the operation that comes first' },
  nombre2: { es: 'Potencias y raíces', en: 'Powers and roots' },
  detalle2: { es: 'Potencias y raíces antes que · : + −', en: 'Powers and roots before · ÷ + −' },
  nombre3: { es: 'Con paréntesis', en: 'With brackets' },
  detalle3: { es: 'Paréntesis dentro de paréntesis', en: 'Brackets inside brackets' },
  nombre4: { es: 'Agrupadores invisibles', en: 'Hidden brackets' },
  detalle4: { es: 'La raya de fracción y la raíz agrupan', en: 'The fraction line and the root group things' },

  intro1: {
    es: `<h2>Cómo se hace</h2>
      <p>Verás una cuenta con varias operaciones. <strong>Toca la operación que se hace primero</strong> (el signo). La app la calcula y la cuenta se acorta.</p>
      <p>Orden: primero <strong>· y :</strong>, después <strong>+ y −</strong>. Si hay dos <strong>seguidas</strong> del mismo tipo (como 20 : 4 · 5 o 10 − 4 + 3), <strong>de izquierda a derecha</strong>.</p>
      <p>Si dos operaciones no se estorban (como el − y el · en 10 − 4 + 6 · 16), puedes empezar por cualquiera de las dos.</p>`,
    en: `<h2>How it works</h2>
      <p>You will see a calculation with several operations. <strong>Tap the operation that comes first</strong> (the sign). The app works it out and the calculation gets shorter.</p>
      <p>Order: first <strong>· and ÷</strong>, then <strong>+ and −</strong>. If there are two of the same kind <strong>in a row</strong> (like 20 ÷ 4 · 5 or 10 − 4 + 3), go <strong>from left to right</strong>.</p>
      <p>If two operations do not get in each other's way (like the − and the · in 10 − 4 + 6 · 16), you can start with either one.</p>`,
  },
  intro2: {
    es: `<h2>Potencias y raíces</h2>
      <p>Ahora toca el exponente (el número pequeño) o el signo de la raíz √.</p>
      <p>Las <strong>potencias y las raíces</strong> van antes que · : + −. Si hay dos que no se estorban (como 4³ y √324 en 4³ + √324), puedes empezar por cualquiera.</p>`,
    en: `<h2>Powers and roots</h2>
      <p>Now tap the index (the small number) or the root sign √.</p>
      <p><strong>Powers and roots</strong> come before · ÷ + −. If there are two that do not get in each other's way (like 4³ and √324 in 4³ + √324), you can start with either one.</p>`,
  },
  intro3: {
    es: `<h2>Paréntesis</h2>
      <p>Se empieza por <strong>lo de dentro de los paréntesis</strong>, de dentro hacia fuera. Un exponente sobre un paréntesis se toca <strong>después</strong> de resolver el paréntesis.</p>`,
    en: `<h2>Brackets</h2>
      <p>Start with <strong>what is inside the brackets</strong>, from the inside out. An index on a bracket is tapped <strong>after</strong> the bracket is worked out.</p>`,
  },
  intro4: {
    es: `<h2>Agrupadores invisibles</h2>
      <p>La <strong>raya de fracción</strong> y la <strong>raíz</strong> agrupan sin paréntesis. Al escribir la cuenta en una línea hay que ponerlos.</p>
      <p>Toca un grupo para ponerle o quitarle el paréntesis, y pulsa Comprobar.</p>`,
    en: `<h2>Hidden brackets</h2>
      <p>The <strong>fraction line</strong> and the <strong>root</strong> group things without brackets. When you write the calculation on one line you need to add them.</p>
      <p>Tap a group to add or remove its brackets, then press Check.</p>`,
  },

  instruccion: { es: 'Toca una operación que <strong>ya se pueda hacer</strong>.', en: 'Tap an operation you <strong>can already do</strong>.' },
  cuenta_dice: { es: 'La cuenta queda así:', en: 'The calculation now reads:' },
  has_fallado: { es: 'No era esa. La app hace el paso correcto y sigues.', en: 'That was not it. The app does the right step and you carry on.' },

  motivo: {
    parentesis: {
      es: () => 'Primero se hace lo de dentro de los paréntesis (de dentro hacia fuera).',
      en: () => 'First do what is inside the brackets (from the inside out).',
    },
    prioridad: {
      es: (nivel, malo) => `${NIVELES[nivel].es[0].toUpperCase()}${NIVELES[nivel].es.slice(1)} van antes que ${NIVELES[malo].es}.`,
      en: (nivel, malo) => `${NIVELES[nivel].en[0].toUpperCase()}${NIVELES[nivel].en.slice(1)} come before ${NIVELES[malo].en}.`,
    },
    izquierda: {
      es: nivel => `${NIVELES[nivel].es[0].toUpperCase()}${NIVELES[nivel].es.slice(1)} seguidas se hacen de izquierda a derecha: antes va la de la izquierda.`,
      en: nivel => `${NIVELES[nivel].en[0].toUpperCase()}${NIVELES[nivel].en.slice(1)} in a row are done from left to right: the one on the left goes first.`,
    },
  },
  final: { es: 'Resultado', en: 'Result' },

  // Ejercicio 4
  instruccion4: {
    es: 'Escríbela en una línea: toca un grupo para <strong>ponerle o quitarle el paréntesis</strong>.',
    en: 'Write it on one line: tap a group to <strong>add or remove its brackets</strong>.',
  },
  tu_linea: { es: 'En una línea:', en: 'On one line:' },
  explicacion_raya: {
    es: 'La raya de fracción divide el numerador entre todo el denominador.',
    en: 'The fraction line divides the numerator by the whole denominator.',
  },
  explicacion_radical: {
    es: 'La raíz cubre todo lo que hay debajo del signo.',
    en: 'The root covers everything under the sign.',
  },
  falta_num: { es: 'Falta el paréntesis del numerador', en: 'The numerator is missing its brackets' },
  falta_den: { es: 'Falta el paréntesis del denominador', en: 'The denominator is missing its brackets' },
  falta_rad: { es: 'Falta el paréntesis debajo de la raíz', en: 'The part under the root is missing its brackets' },
  porque_num: {
    es: 'Lo de arriba de la raya es una suma o una resta y se hace antes de dividir.',
    en: 'What is above the line is an addition or a subtraction, and it is done before dividing.',
  },
  porque_den: {
    es: 'La raya divide entre todo lo de abajo, no solo entre su primer número.',
    en: 'The line divides by everything below it, not only by its first number.',
  },
  porque_rad: {
    es: 'La raíz cubre todo lo que hay debajo del signo.',
    en: 'The root covers everything under the sign.',
  },
  saldria: { es: n => `Así escrito sale ${n}, y no`, en: n => `Written like that you get ${n}, not` },
  no_da: { es: v => `Así escrito no da ${v}`, en: v => `Written like that it does not give ${v}` },
  sobran: {
    es: g => `Los paréntesis alrededor de ${g} no hacían falta, pero no es un error.`,
    en: g => `The brackets around ${g} were not needed, but that is not a mistake.`,
  },
  correcta: { es: 'La línea correcta es', en: 'The correct line is' },
  bien4: { es: 'Bien', en: 'Good' },
};

// ─── «No lo sé»: la explicación de cada ejercicio ───────────────────────────────────

const conExp = s => s.replace(/\^(\d)/g, '<sup>$1</sup>');
const cuenta = h => `<span class="cuenta">${h}</span>`;

/** Ejercicios 1-3: la regla y la cuenta resuelta paso a paso, hasta el resultado. */
function explicaPasos(item, { tt, idioma }, regla) {
  const estados = cadena(item.fichas);
  const pasos = estados.map(e => conExp(texto(e.fichas, idioma))).join(' = ');
  return `<p>${tt(regla)}</p><p>${cuenta(pasos)}</p>`
    + `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(texto(estados.at(-1).fichas, idioma))}.</p>`;
}

export const explicaSinParentesis = (item, ctx) => explicaPasos(item, ctx, {
  es: 'Primero · y :, después + y −. Si hay dos seguidas del mismo tipo, de izquierda a derecha.',
  en: 'First · and ÷, then + and −. If there are two of the same kind in a row, go from left to right.',
});

export const explicaPotenciasRaices = (item, ctx) => explicaPasos(item, ctx, {
  es: 'Primero las potencias y las raíces; después · y :; al final + y −.',
  en: 'First powers and roots; then · and ÷; last + and −.',
});

export const explicaConParentesis = (item, ctx) => explicaPasos(item, ctx, {
  es: 'Primero lo de dentro de los paréntesis, de dentro hacia fuera; un exponente sobre un paréntesis, después de resolverlo.',
  en: 'First what is inside the brackets, from the inside out; an index on a bracket, after working it out.',
});

/** Ejercicio 4: qué grupos necesitan paréntesis y cómo queda la línea. */
export function explicaInvisibles(item, { tt, idioma }) {
  const raya = item.agrupador === 'raya';
  const piden = exigidos(item);
  const linea = texto(lineal(item, piden), idioma);
  const regla = tt(raya ? TX.explicacion_raya : TX.explicacion_radical);
  // Por qué cada grupo lleva (o no) paréntesis, con sus números. Cada grupo tiene como mucho una operación.
  const porque = item.grupos.map((g, i) => {
    if (g.length === 1) return null;
    const G = cuenta(texto(g, idioma)), primero = cuenta(g[0]);
    if (!raya) return tt({
      es: `Por eso ${G} va entre paréntesis; sin ellos, la raíz sería solo de ${primero}.`,
      en: `So ${G} goes in brackets; without them, the root would only be of ${primero}.`,
    });
    if (i === 1) return tt({
      es: `El denominador, ${G}, va entre paréntesis; sin ellos, solo se dividiría entre ${primero}.`,
      en: `The denominator, ${G}, goes in brackets; without them, you would only divide by ${primero}.`,
    });
    if (piden[0]) {
      const suma = g.includes('+');
      return tt({
        es: `El numerador, ${G}, es una ${suma ? 'suma' : 'resta'}: va entre paréntesis para hacerla antes de dividir.`,
        en: `The numerator, ${G}, is ${suma ? 'an addition' : 'a subtraction'}: it goes in brackets so that it is done before dividing.`,
      });
    }
    return tt({
      es: `El numerador, ${G}, no necesita paréntesis: · y : van de izquierda a derecha, así que ya se multiplica antes de dividir.`,
      en: `The numerator, ${G}, does not need brackets: · and ÷ go from left to right, so you already multiply before dividing.`,
    });
  }).filter(Boolean);
  const pasos = cadena(lineal(item, piden)).map(e => texto(e.fichas, idioma)).join(' = ');
  return `<p>${regla} ${porque.join(' ')}</p><p>${cuenta(pasos)}</p>`
    + `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(linea)}.</p>`;
}
