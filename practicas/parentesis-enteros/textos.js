// Textos propios de «Paréntesis y corchetes», siempre { es, en }. Los comunes
// (Comprobar, Siguiente…) están en `../_comun/textos.js`.
//
// Reglas (proyecto.md): producto con «·», nunca «×»; el menos que se ve es «−»
// (U+2212); inglés sencillo; el paréntesis «+(» solo existe como (+) delante de un
// paréntesis de agrupación; y el feedback dice qué pasa con LOS NÚMEROS DE ESE ÍTEM.
// Los ejemplos de las introducciones no son los de las hojas ni los de los exámenes.

import { html as htmlExpr, fmt, evaluar, aTexto, cadenaDePasos, quitarParentesisDeNumeros } from '../_comun/enteros.js';
import { arbolQuita, reescritura, signosBuenos, operandoDentro, quitandoParentesis, cadenaHtml, buenas } from './logica.js';

export const TX = {
  ejercicios: [
    {
      nombre: { es: 'Quita el paréntesis', en: 'Remove the brackets' },
      detalle: { es: 'Reescribe sin paréntesis, con los signos que toquen', en: 'Rewrite it without brackets, with the right signs' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Tienes que escribir la cuenta <strong>sin paréntesis</strong>. Lo que cambia depende del signo que hay <strong>delante</strong> del paréntesis:</p>
          <p>Con un <strong>+</strong> delante, los signos de dentro <strong>no cambian</strong>: <strong>7 + (4 − 9) = 7 + 4 − 9</strong>.</p>
          <p>Con un <strong>−</strong> delante, <strong>cambian todos</strong> los signos de dentro: <strong>7 − (4 − 9) = 7 − 4 + 9</strong>.</p>
          <p>Toca el signo de un número para cambiarlo.</p>`,
        en: `<h2>How it works</h2>
          <p>You have to write the expression <strong>without brackets</strong>. What changes depends on the sign <strong>in front of</strong> the brackets:</p>
          <p>With a <strong>+</strong> in front, the signs inside <strong>stay the same</strong>: <strong>7 + (4 − 9) = 7 + 4 − 9</strong>.</p>
          <p>With a <strong>−</strong> in front, <strong>every</strong> sign inside <strong>changes</strong>: <strong>7 − (4 − 9) = 7 − 4 + 9</strong>.</p>
          <p>Tap the sign of a number to change it.</p>`,
      },
    },
    {
      nombre: { es: 'Calcula', en: 'Work it out' },
      detalle: { es: 'Sumas y restas con paréntesis: opera dentro o quítalos', en: 'Additions and subtractions with brackets: work inside or remove them' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Hay dos caminos y los dos dan el mismo resultado. Por ejemplo, <strong>20 − (6 − 11 + 4) + (−3 + 5)</strong>:</p>
          <p><strong>Opero dentro:</strong> 20 − (−1) + 2 = 21 + 2 = 23.</p>
          <p><strong>Quito los paréntesis:</strong> 20 − 6 + 11 − 4 − 3 + 5 = 23.</p>
          <p>Escribe el resultado. Si dudas, los botones de ayuda te enseñan cada camino (cuentan como pista).</p>`,
        en: `<h2>How it works</h2>
          <p>There are two ways and both give the same answer. For example, <strong>20 − (6 − 11 + 4) + (−3 + 5)</strong>:</p>
          <p><strong>Work inside:</strong> 20 − (−1) + 2 = 21 + 2 = 23.</p>
          <p><strong>Remove the brackets:</strong> 20 − 6 + 11 − 4 − 3 + 5 = 23.</p>
          <p>Write the answer. If you are not sure, the help buttons show you each way (they count as a hint).</p>`,
      },
    },
    {
      nombre: { es: '¿Al paréntesis o al número?', en: 'The whole bracket or one number?' },
      detalle: { es: 'La potencia y el producto cerca de un paréntesis', en: 'Powers and products next to brackets' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Mira dónde está la potencia. <strong>2 − (4 + 2)<sup>2</sup></strong> es 2 − 6<sup>2</sup> = 2 − 36 = −34: el exponente es de <strong>todo el paréntesis</strong>.</p>
          <p><strong>2 − (4 + 2<sup>2</sup>)</strong> es 2 − (4 + 4) = 2 − 8 = −6: el exponente es <strong>solo del 2</strong>.</p>
          <p>Calcula cada cuenta y escribe su resultado.</p>`,
        en: `<h2>How it works</h2>
          <p>Look at where the power is. <strong>2 − (4 + 2)<sup>2</sup></strong> is 2 − 6<sup>2</sup> = 2 − 36 = −34: the exponent belongs to <strong>the whole brackets</strong>.</p>
          <p><strong>2 − (4 + 2<sup>2</sup>)</strong> is 2 − (4 + 4) = 2 − 8 = −6: the exponent belongs <strong>only to the 2</strong>.</p>
          <p>Work out each expression and write its answer.</p>`,
      },
    },
    {
      nombre: { es: 'De dentro afuera', en: 'From the inside out' },
      detalle: { es: 'Paréntesis dentro de corchetes: se empieza por el de más adentro', en: 'Brackets inside square brackets: start with the innermost' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Si un paréntesis está dentro de unos corchetes, se calcula <strong>primero el de más adentro</strong>:</p>
          <p><strong>[12 − (9 − 4)] − 3</strong> = [12 − 5] − 3 = 7 − 3 = 4.</p>
          <p>Toca el paréntesis o los corchetes que se calculan primero, escribe cuánto valen y sigue hasta el final.</p>`,
        en: `<h2>How it works</h2>
          <p>If a pair of round brackets is inside square brackets, work out <strong>the innermost first</strong>:</p>
          <p><strong>[12 − (9 − 4)] − 3</strong> = [12 − 5] − 3 = 7 − 3 = 4.</p>
          <p>Tap the brackets to work out first, write what they are worth and go on until the end.</p>`,
      },
    },
    {
      nombre: { es: 'Coloca los paréntesis', en: 'Place the brackets' },
      detalle: { es: 'Pon un par de paréntesis para conseguir el resultado', en: 'Put one pair of brackets to get the result' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Sin paréntesis, <strong>3 + 4 · 5 = 23</strong>. Para que dé <strong>35</strong> hay que poner <strong>(3 + 4) · 5</strong> = 7 · 5 = 35.</p>
          <p>Toca un hueco para poner «(» y otro para poner «)». Vale cualquier colocación que dé el resultado.</p>`,
        en: `<h2>How it works</h2>
          <p>With no brackets, <strong>3 + 4 · 5 = 23</strong>. To get <strong>35</strong> you have to write <strong>(3 + 4) · 5</strong> = 7 · 5 = 35.</p>
          <p>Tap one gap to put «(» and another to put «)». Any place that gives the answer is fine.</p>`,
      },
    },
  ],

  // ─── 1 ───
  quita: {
    instruccion: { es: 'Escribe la cuenta sin paréntesis. Toca el signo de los números de dentro para cambiarlo.', en: 'Write the expression without brackets. Tap the sign of the numbers inside to change it.' },
    fichas: { es: 'Sin paréntesis', en: 'Without brackets' },
    cambiar: { es: 'Cambiar el signo de', en: 'Change the sign of' },
    razon_mas: {
      es: 'Delante del paréntesis hay un +: los signos de dentro no cambian.',
      en: 'There is a + in front of the brackets: the signs inside stay the same.',
    },
    razon_menos: {
      es: 'Delante del paréntesis hay un −: cambian todos los signos de dentro.',
      en: 'There is a − in front of the brackets: every sign inside changes.',
    },
    error: {
      'cambia-con-mas': { es: 'Has cambiado signos, pero con un + delante no cambia ninguno.', en: 'You changed signs, but with a + in front none of them changes.' },
      'ignora-el-menos-de-delante': { es: 'Has dejado los signos como estaban, pero el − de delante los cambia.', en: 'You left the signs as they were, but the − in front changes them.' },
      'menos-solo-al-primero': { es: 'Solo has cambiado el signo del primer número: el − de delante afecta a todos los de dentro.', en: 'You only changed the sign of the first number: the − in front affects every number inside.' },
      'signos-a-medias': { es: 'Faltan signos por cambiar: con un − delante cambian todos los de dentro.', en: 'Some signs are not changed: with a − in front, every sign inside changes.' },
    },
    tuya: { es: 'Lo que has escrito', en: 'What you wrote' },
    original: { es: 'la cuenta original', en: 'the original expression' },
    vale: { es: 'vale', en: 'is worth' },
    bien: { es: 'Bien escrita', en: 'Written correctly' },
  },

  // ─── 2 ───
  calcula: {
    instruccion: { es: 'Calcula. Puedes operar dentro de los paréntesis o quitarlos.', en: 'Work it out. You can work inside the brackets or remove them.' },
    resultado: { es: 'Resultado', en: 'Answer' },
    ayuda_dentro: { es: 'Ayuda: opero dentro', en: 'Help: work inside' },
    ayuda_quito: { es: 'Ayuda: quito los paréntesis', en: 'Help: remove the brackets' },
    camino_dentro: { es: 'Operando dentro', en: 'Working inside' },
    camino_quito: { es: 'Quitando los paréntesis', en: 'Removing the brackets' },
    mismo: { es: 'Los dos caminos dan el mismo resultado.', en: 'Both ways give the same answer.' },
    tuyo: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
    error: {
      'menos-solo-al-primero': { es: 'Parece que al quitar un paréntesis precedido de − solo has cambiado el signo del primer número.', en: 'It looks like, after a −, you only changed the sign of the first number when removing the brackets.' },
      'ignora-el-menos-de-delante': { es: 'Parece que has olvidado el − de delante de un paréntesis.', en: 'It looks like you forgot the − in front of some brackets.' },
      'cambia-con-mas': { es: 'Parece que has cambiado los signos de un paréntesis con un + delante.', en: 'It looks like you changed the signs inside brackets with a + in front.' },
      'restar-negativo': { es: 'Parece que has restado un número negativo como si fuera positivo.', en: 'It looks like you subtracted a negative number as if it were positive.' },
    },
  },

  // ─── 3 ───
  potencia: {
    instruccion_pareja: { es: 'Calcula las dos cuentas. Fíjate en dónde está el exponente.', en: 'Work out both expressions. Look at where the exponent is.' },
    instruccion_sola: { es: 'Calcula. Haz primero lo de dentro del paréntesis.', en: 'Work it out. Do the inside of the brackets first.' },
    cuenta_a: { es: 'Cuenta A', en: 'Expression A' },
    cuenta_b: { es: 'Cuenta B', en: 'Expression B' },
    resultado: { es: 'Resultado', en: 'Answer' },
    // meta de la pareja: { c, a, b, n, o, s }
    nota_par_pot: {
      es: ({ a, b, n, o }) => `En la A, el exponente ${n} es de todo el paréntesis: primero ${a} ${o} ${b}, y después se eleva. En la B, el exponente es solo del ${b}: primero ${b}<sup>${n}</sup> y después se opera dentro.`,
      en: ({ a, b, n, o }) => `In A, the exponent ${n} belongs to the whole brackets: first ${a} ${o} ${b}, then raise it. In B, the exponent belongs only to ${b}: first ${b}<sup>${n}</sup>, then work inside.`,
    },
    nota_prod_neg: {
      es: ({ a, b, n }) => `En la A, el exponente ${n} afecta a todo el paréntesis, con su signo: (−${a} · ${b})<sup>${n}</sup>. En la B, solo afecta a ${b}: −${a} · ${b}<sup>${n}</sup> es −${a} por ${b}<sup>${n}</sup>.`,
      en: ({ a, b, n }) => `In A, the exponent ${n} affects the whole brackets, with its sign: (−${a} · ${b})<sup>${n}</sup>. In B, it only affects ${b}: −${a} · ${b}<sup>${n}</sup> is −${a} times ${b}<sup>${n}</sup>.`,
    },
    error: {
      'confunde-las-dos': { es: 'Has dado el resultado de la otra cuenta: no son iguales.', en: 'You gave the answer of the other expression: they are not the same.' },
      'ignora-el-parentesis': { es: 'Parece que no has tenido en cuenta el paréntesis.', en: 'It looks like you ignored the brackets.' },
      'sin-jerarquia': { es: 'Parece que has sumado o restado antes de multiplicar o elevar.', en: 'It looks like you added or subtracted before multiplying or raising to a power.' },
      'derecha-a-izquierda': { es: 'Parece que has operado de derecha a izquierda.', en: 'It looks like you worked from right to left.' },
    },
    tus_respuestas: { es: (a, b) => `Has escrito ${a} y ${b}`, en: (a, b) => `You wrote ${a} and ${b}` },
    tu_respuesta: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
  },

  // ─── 4 ───
  corchetes: {
    toca: { es: 'Toca el paréntesis o los corchetes que se calculan primero.', en: 'Tap the brackets that are worked out first.' },
    cuanto: { es: '¿Cuánto vale?', en: 'What is it worth?' },
    final: { es: 'Ya no quedan paréntesis. ¿Cuánto vale la cuenta?', en: 'No brackets left. What is it worth?' },
    primero_dentro: { es: 'Ese tiene otro dentro: empieza por el de más adentro.', en: 'That one has another inside: start with the innermost.' },
    valor_de: { es: 'Valor', en: 'Value' },
    historial: { es: 'Hasta ahora', en: 'So far' },
    en_ese: { es: (trozo, bien) => `${trozo} vale ${bien}`, en: (trozo, bien) => `${trozo} is worth ${bien}` },
    error: {
      'derecha-a-izquierda': { es: 'Parece que has operado de derecha a izquierda.', en: 'It looks like you worked from right to left.' },
      'olvida-el-signo': { es: 'Parece que se te ha olvidado el signo menos del resultado.', en: 'It looks like you forgot the minus sign of the answer.' },
      'suma-valores-absolutos': { es: 'Parece que has sumado los números aunque tienen signos distintos.', en: 'It looks like you added the numbers although their signs are different.' },
      'signo-cambiado': { es: 'Tienes bien el número, pero no el signo.', en: 'The number is right, but not the sign.' },
    },
    tu_respuesta: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
  },

  // ─── 5 ───
  colocar: {
    instruccion: { es: 'Pon un par de paréntesis para que la cuenta dé el resultado.', en: 'Put one pair of brackets so that the expression gives the answer.' },
    hueco_abre: { es: 'Abrir paréntesis antes de', en: 'Open bracket before' },
    hueco_cierra: { es: 'Cerrar paréntesis después de', en: 'Close bracket after' },
    borrar: { es: 'Borrar', en: 'Clear' },
    falta: { es: 'Pon un «(» y un «)».', en: 'Put a «(» and a «)».' },
    orden: { es: 'El «(» tiene que ir antes que el «)», con dos números o más dentro.', en: 'The «(» has to come before the «)», with two numbers or more inside.' },
    todo: { es: 'Los paréntesis no pueden rodear toda la cuenta: no cambiarían nada.', en: 'The brackets cannot go around the whole expression: they would change nothing.' },
    tu_colocacion: { es: 'Tu colocación', en: 'Your brackets' },
    da: { es: 'da', en: 'gives' },
    no: { es: 'no', en: 'not' },
    una_vale: { es: 'Una que sirve', en: 'One that works' },
    sin_paren: { es: 'Sin paréntesis', en: 'Without brackets' },
  },
};

// ─── «No lo sé»: la explicación de cada ejercicio (docs/no-lo-se.md) ───────────

const cuenta = h => `<span class="cuenta">${h}</span>`;
const pasos = lista => `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>`;
const respuesta = (tt, h) => `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${h}.</p>`;

/**
 * Una cuenta x resuelta paso a paso, como `cadenaHtml`, pero si el penúltimo paso es una suma o resta con
 * un número entre paréntesis («7 − (−1) + 12», «4 + (−96)»), se enseña también sin él («7 + 1 + 12»):
 * el salto de «7 − (−1) + 12» a «20» es justo lo que no sabe quien pulsa «No lo sé».
 */
export function cadenaConSignos(x) {
  const arboles = cadenaDePasos(x).map(e => e.arbol);
  if (arboles.length >= 2) {
    const penultimo = arboles[arboles.length - 2];
    const sin = quitarParentesisDeNumeros(penultimo);
    if (aTexto(sin) !== aTexto(penultimo)) arboles.splice(arboles.length - 1, 0, sin);
  }
  return arboles.map(a => htmlExpr(a)).join(' = ');
}

/**
 * Ejercicio 1: la regla del signo de delante y la cuenta reescrita. Si el paréntesis va el primero y sin
 * signo («(15 − 7) + 18»), el feedback dice «Delante del paréntesis hay un +», que no es lo que se ve.
 */
export function explicaQuita(item, { tt }) {
  const bien = reescritura(item, signosBuenos(item));
  const regla = item.antes.length === 0 && item.signoPar > 0
    ? tt({ es: 'Delante del paréntesis no hay signo, y eso es como un +: los signos de dentro no cambian.', en: 'There is no sign in front of the brackets, which is like a +: the signs inside stay the same.' })
    : tt(item.signoPar > 0 ? TX.quita.razon_mas : TX.quita.razon_menos);
  return `<p>${regla}</p><p>${cuenta(`${htmlExpr(arbolQuita(item))} = ${htmlExpr(bien)}`)}</p>${respuesta(tt, cuenta(htmlExpr(bien)))}`;
}

/** Ejercicio 2: primero lo de dentro de cada paréntesis y después, de izquierda a derecha. */
export function explicaCalcula(item, { tt }) {
  const valor = evaluar(item.expr);
  const dentro = operandoDentro(item);
  const sin = quitarParentesisDeNumeros(dentro);
  const conPar = aTexto(sin) !== aTexto(dentro);
  const segundo = conPar
    ? `${tt({ es: 'Quito los paréntesis de los números y sumo y resto de izquierda a derecha', en: 'Remove the brackets around the numbers, then add and subtract from left to right' })}: ${cuenta(`${htmlExpr(dentro)} = ${htmlExpr(sin)} = ${fmt(valor)}`)}.`
    : `${tt({ es: 'Sumo y resto de izquierda a derecha', en: 'Add and subtract from left to right' })}: ${cuenta(`${htmlExpr(dentro)} = ${fmt(valor)}`)}.`;
  return `${pasos([
    `${tt({ es: 'Calculo lo de dentro de cada paréntesis', en: 'Work out the inside of each pair of brackets' })}: ${cuenta(`${htmlExpr(item.expr)} = ${htmlExpr(dentro)}`)}.`,
    segundo,
  ])}${respuesta(tt, cuenta(fmt(valor)))}`;
}

const ORDEN = { es: 'Primero, lo de dentro del paréntesis. Dentro y fuera, el orden es el mismo: potencias, productos y, al final, sumas y restas.', en: 'First, the inside of the brackets. Inside and outside, the order is the same: powers, then products, and adding and subtracting last.' };

/** Ejercicio 3: cada cuenta resuelta de dentro afuera y la nota de dónde está el exponente (o el orden, si es una sola). */
export function explicaPotencia(item, { tt }) {
  const pareja = item.exprs.length === 2;
  const lineas = item.exprs.map((e, i) => `${pareja ? `${i ? 'B' : 'A'}: ` : ''}${cuenta(cadenaConSignos(e))}.`);
  const nota = item.tipo === 'par-pot' ? `<p>${tt(TX.potencia.nota_par_pot)(item.meta)}</p>`
    : item.tipo === 'prod-neg' ? `<p>${tt(TX.potencia.nota_prod_neg)(item.meta)}</p>` : '';
  const final = pareja ? `A = ${fmt(item.valores[0])}; B = ${fmt(item.valores[1])}` : fmt(item.valores[0]);
  return `${pareja ? '' : `<p>${tt(ORDEN)}</p>`}${pasos(lineas)}${nota}${respuesta(tt, cuenta(final))}`;
}

/**
 * Ejercicio 4: de dentro afuera. Va por pasos dentro del MISMO ítem (su `generar` no mira `sesion`), así
 * que lleva tarjeta como cualquier otro: la resolución entera, la misma que enseña el feedback al fallar.
 */
export function explicaCorchetes(item, { tt }) {
  return `<p>${tt({ es: 'Se empieza por el paréntesis de más adentro; después, los corchetes, y al final lo que queda, de izquierda a derecha.', en: 'Start with the innermost brackets; then the square brackets, and last what is left, from left to right.' })}</p>`
    + `<p>${cuenta(cadenaConSignos(item.expr))}</p>${respuesta(tt, cuenta(fmt(evaluar(item.expr))))}`;
}

/**
 * Ejercicio 5: cómo buscar la colocación y la que sirve. Varias colocaciones pueden dar el objetivo (y el
 * ejercicio da por buena cualquiera): si hay más de una, salen todas, para no hacer creer que solo vale una.
 */
export function explicaColocar(item, { tt }) {
  const todas = buenas(item);
  const consejo = tt({
    es: `Lo de dentro del paréntesis se hace primero. Prueba a rodear dos números seguidos (o más) y calcula, hasta que salga ${fmt(item.objetivo)}.`,
    en: `The inside of the brackets is worked out first. Try putting them around two or more numbers next to each other and work it out, until you get ${fmt(item.objetivo)}.`,
  });
  const lista = todas.map(b => cuenta(cadenaConSignos(b.texto))).join(tt({ es: ' o ', en: ' or ' }));
  const fin = todas.length === 2 ? tt({ es: '; valen las dos', en: '; both are right' })
    : todas.length > 2 ? tt({ es: `; vale cualquiera de las ${todas.length}`, en: `; any of the ${todas.length} is right` }) : '';
  return `<p>${consejo}</p><p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${lista}${fin}.</p>`;
}
