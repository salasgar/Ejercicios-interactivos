// Textos propios de «Combinadas con enteros» (2.º ESO), siempre { es, en }. Los comunes (Comprobar, Siguiente…)
// están en `../_comun/textos.js`. Reglas: producto con «·»; el menos que se ve es «−» (U+2212); inglés sencillo;
// y el feedback dice qué pasa con LOS NÚMEROS DE ESE ÍTEM. Los ejemplos de las introducciones no son los de las hojas.

import { fmt, evaluar, html as htmlExpr } from '../_comun/enteros.js';
import { cadenaHtml, CONTEXTOS, efecto, trayectoria, valorProblema, valorFinal, textoSlot, textoCon } from './logica.js';

const cuenta = h => `<span class="cuenta">${h}</span>`;
const pasos = lista => `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>`;
const respuesta = (tt, h) => `<p>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${h}.</p>`;

export const TX = {
  ejercicios: [
    {
      nombre: { es: 'Corchetes, de dentro afuera', en: 'Brackets, from the inside out' },
      detalle: { es: 'Toca lo que va primero y calcúlalo, línea a línea', en: 'Tap what goes first and work it out, line by line' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Se empieza por lo que está <strong>más adentro</strong>: primero el paréntesis, después el corchete y, al final, lo que queda, con los productos antes que las sumas y restas.</p>
          <p>Por ejemplo, <strong>30 − 2 · [4 + (9 − 12)]</strong> = 30 − 2 · [4 + (−3)] = 30 − 2 · 1 = 30 − 2 = <strong>28</strong>.</p>
          <p>Toca el paréntesis que se puede calcular ya y escribe lo que vale. Repite hasta que no queden paréntesis.</p>`,
        en: `<h2>How it works</h2>
          <p>Start with what is <strong>innermost</strong>: first the round brackets, then the square brackets and, at the end, what is left, with products before additions and subtractions.</p>
          <p>For example, <strong>30 − 2 · [4 + (9 − 12)]</strong> = 30 − 2 · [4 + (−3)] = 30 − 2 · 1 = 30 − 2 = <strong>28</strong>.</p>
          <p>Tap the brackets you can work out now and write their value. Repeat until there are no brackets left.</p>`,
      },
    },
    {
      nombre: { es: 'Con potencias y raíces', en: 'With powers and square roots' },
      detalle: { es: 'Calcula cada potencia y cada raíz, y después lo que queda', en: 'Work out each power and each root, then what is left' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Primero, las <strong>potencias y las raíces</strong>; después, los productos, y al final, las sumas y restas.</p>
          <p>Ojo con el signo: <strong>(−3)² = 9</strong>, porque el menos está en la base, pero <strong>−3² = −9</strong>, porque solo se eleva el 3.</p>
          <p>Por ejemplo, <strong>−5² + √36 · 2</strong> = −25 + 6 · 2 = −25 + 12 = <strong>−13</strong>.</p>
          <p>Toca una potencia o una raíz y escribe lo que vale. Cuando no quede ninguna, escribe el resultado.</p>`,
        en: `<h2>How it works</h2>
          <p>First, the <strong>powers and the square roots</strong>; then the products, and last the additions and subtractions.</p>
          <p>Careful with the sign: <strong>(−3)² = 9</strong>, because the minus is in the base, but <strong>−3² = −9</strong>, because only the 3 is squared.</p>
          <p>For example, <strong>−5² + √36 · 2</strong> = −25 + 6 · 2 = −25 + 12 = <strong>−13</strong>.</p>
          <p>Tap a power or a root and write its value. When none is left, write the result.</p>`,
      },
    },
    {
      nombre: { es: 'Problemas con signo', en: 'Problems with signs' },
      detalle: { es: 'Temperaturas, profundidades, saldos y plantas: escribe el resultado con su signo', en: 'Temperatures, depths, balances and floors: write the result with its sign' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Los números negativos sirven para lo que está <strong>por debajo de cero</strong>: temperaturas bajo cero, profundidades, deudas, sótanos.</p>
          <p>Por ejemplo: una cuenta tiene <strong>−120 €</strong>, ingresan 300 € y pagan 2 recibos de 45 €. Calculas −120 + 300 = 180 y 180 − 2 · 45 = 90: quedan <strong>90 €</strong>.</p>
          <p>Escribe el resultado <strong>con su signo</strong>: el signo dice si estás por encima o por debajo de cero.</p>`,
        en: `<h2>How it works</h2>
          <p>Negative numbers are for what is <strong>below zero</strong>: temperatures below zero, depths, debts, basements.</p>
          <p>For example: an account has <strong>−120 €</strong>, 300 € is paid in and 2 bills of 45 € are paid. You work out −120 + 300 = 180 and 180 − 2 · 45 = 90: the balance is <strong>90 €</strong>.</p>
          <p>Write the result <strong>with its sign</strong>: the sign tells you whether you are above or below zero.</p>`,
      },
    },
    {
      nombre: { es: 'Cálculo mental', en: 'Mental maths' },
      detalle: { es: 'Sin papel: descompón, compensa y usa las potencias de 10', en: 'No paper: split, compensate and use powers of 10' },
      introduccion: {
        es: `<h2>Cómo se hace</h2>
          <p>Hay trucos para calcular de cabeza:</p>
          <p><strong>Compensar:</strong> sumar 99 es sumar 100 y quitar 1. <strong>−46 + 99</strong> = −46 + 100 − 1 = 54 − 1 = <strong>53</strong>.</p>
          <p><strong>Descomponer:</strong> <strong>8 · 17</strong> = 8 · 10 + 8 · 7 = 80 + 56 = <strong>136</strong>.</p>
          <p><strong>Potencias de 10:</strong> multiplicar por 100 añade dos ceros; dividir por 100 los quita. <strong>−35 · 100 = −3500</strong>.</p>
          <p>Escribe el resultado. Aquí no hay cronómetro: el tiempo no cuenta.</p>`,
        en: `<h2>How it works</h2>
          <p>There are tricks to work things out in your head:</p>
          <p><strong>Compensate:</strong> adding 99 is adding 100 and taking away 1. <strong>−46 + 99</strong> = −46 + 100 − 1 = 54 − 1 = <strong>53</strong>.</p>
          <p><strong>Split:</strong> <strong>8 · 17</strong> = 8 · 10 + 8 · 7 = 80 + 56 = <strong>136</strong>.</p>
          <p><strong>Powers of 10:</strong> multiplying by 100 adds two zeros; dividing by 100 takes them away. <strong>−35 · 100 = −3500</strong>.</p>
          <p>Write the result. There is no timer: the time does not count.</p>`,
      },
    },
  ],

  paso: {
    toca: { es: 'Toca lo que se calcula primero.', en: 'Tap what is worked out first.' },
    toca_radical: { es: 'Toca una potencia o una raíz.', en: 'Tap a power or a root.' },
    cuanto: { es: '¿Cuánto vale?', en: 'What is it worth?' },
    final: { es: 'Ya no quedan paréntesis. Escribe el resultado.', en: 'There are no brackets left. Write the result.' },
    final_radical: { es: 'Ya no quedan potencias ni raíces. Escribe el resultado.', en: 'There are no powers or roots left. Write the result.' },
    valor_de: { es: 'Valor', en: 'Value' },
    resultado: { es: 'Resultado', en: 'Result' },
    primero_dentro: { es: 'Ese tiene otro paréntesis dentro: empieza por el de más adentro.', en: 'That one has other brackets inside: start with the innermost.' },
    tu_respuesta: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
    una_vez: { es: 'Con las potencias y raíces hechas, queda:', en: 'With the powers and roots done, what is left is:' },
  },
  problema: {
    instruccion: { es: 'Escribe el resultado con su signo.', en: 'Write the result with its sign.' },
    resultado: { es: 'Resultado', en: 'Result' },
    tu_respuesta: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
  },
  mental: {
    instruccion: { es: 'Calcula de cabeza.', en: 'Work it out in your head.' },
    resultado: { es: 'Resultado', en: 'Result' },
    tu_respuesta: { es: v => `Has escrito ${v}`, en: v => `You wrote ${v}` },
  },

  // Un texto por error típico, con su frase; los que llevan números los calcula la pantalla con los del ítem.
  error: {
    'derecha-a-izquierda': { es: 'Parece que has operado de derecha a izquierda.', en: 'It looks like you worked from right to left.' },
    'sin-jerarquia': { es: 'Parece que has sumado o restado antes de multiplicar.', en: 'It looks like you added or subtracted before multiplying.' },
    'signo-cambiado': { es: 'El número es el bueno, pero con el signo cambiado.', en: 'The number is right, but with the wrong sign.' },
    'raiz-mitad': { es: 'La raíz cuadrada no es la mitad: es el número que multiplicado por sí mismo da el de dentro.', en: 'The square root is not half: it is the number that times itself gives the number inside.' },
    'raiz-negativa': { es: 'La raíz cuadrada de un número positivo es positiva (aquí pedimos la positiva).', en: 'The square root of a positive number is positive (here we ask for the positive one).' },
    'base-por-exponente': { es: 'El exponente dice cuántas veces se multiplica la base por sí misma; no se multiplica base por exponente.', en: 'The exponent says how many times the base is multiplied by itself; you do not multiply base by exponent.' },
    'potencia-par-negativa': { es: 'Una base negativa elevada a un exponente par da un resultado positivo.', en: 'A negative base raised to an even exponent gives a positive result.' },
    'potencia-impar-positiva': { es: 'Una base negativa elevada a un exponente impar da un resultado negativo.', en: 'A negative base raised to an odd exponent gives a negative result.' },
    'menos-en-la-base': { es: 'El menos de delante no está en la base: solo se eleva el número, y el menos se queda fuera.', en: 'The minus in front is not in the base: only the number is raised to the power, and the minus stays outside.' },
    'potencia-positiva-negativa': { es: 'Una base positiva da siempre un resultado positivo.', en: 'A positive base always gives a positive result.' },
    'suma-todo': { es: 'Has sumado todos los cambios, y algunos restan.', en: 'You added all the changes, but some of them subtract.' },
    'resta-todo': { es: 'Has restado todos los cambios, y algunos suman.', en: 'You subtracted all the changes, but some of them add.' },
    'olvida-el-inicio': { es: 'Falta el valor de partida.', en: 'The starting value is missing.' },
    'ignora-las-veces': { es: 'Hay que multiplicar la cantidad por las veces que se repite.', en: 'You have to multiply the amount by the number of times it is repeated.' },
    'cambio-al-reves': { es: 'Parece que has cambiado el signo de uno de los cambios: mira cuál sube y cuál baja.', en: 'It looks like you changed the sign of one of the changes: check which goes up and which goes down.' },
    'compensa-al-reves': { es: 'Al compensar, lo que se quita o se pone de más va en sentido contrario al redondeo.', en: 'When compensating, what you take away or add goes in the opposite direction to the rounding.' },
    'olvida-multiplicar': { es: 'Hay que multiplicar también las unidades, no solo las decenas.', en: 'You also have to multiply the units, not only the tens.' },
    'un-cero-de-mas': { es: 'Has puesto un cero de más.', en: 'You put one zero too many.' },
    'un-cero-de-menos': { es: 'Has puesto un cero de menos.', en: 'You put one zero too few.' },
  },
};

// ─── Los problemas (ejercicio 3): el enunciado, en los dos idiomas ──────────────────────

const valorUnidad = (v, ctx) => `${fmt(v)}${CONTEXTOS[ctx].unidad ? ` ${CONTEXTOS[ctx].unidad}` : ''}`;
const plural = (n, uno, varios) => (n === 1 ? uno : varios);

const CONECTORES = { es: ['', 'Después ', 'Más tarde '], en: ['', 'Then ', 'Later '] };
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

const FRASES = {
  temp: {
    inicio: { es: v => `Por la mañana, el termómetro marca ${valorUnidad(v, 'temp')}.`, en: v => `In the morning, the thermometer shows ${valorUnidad(v, 'temp')}.` },
    mas: { es: (c, v) => (v === 1 ? `la temperatura sube ${c} °C.` : `la temperatura sube ${c} °C cada hora durante ${v} horas.`), en: (c, v) => (v === 1 ? `the temperature goes up ${c} °C.` : `the temperature goes up ${c} °C every hour for ${v} hours.`) },
    menos: { es: (c, v) => (v === 1 ? `la temperatura baja ${c} °C.` : `la temperatura baja ${c} °C cada hora durante ${v} horas.`), en: (c, v) => (v === 1 ? `the temperature goes down ${c} °C.` : `the temperature goes down ${c} °C every hour for ${v} hours.`) },
    pregunta: { es: '¿Qué temperatura marca al final?', en: 'What temperature does it show at the end?' },
  },
  submarino: {
    inicio: { es: v => `Un submarino navega a ${valorUnidad(v, 'submarino')} (los negativos son metros bajo el nivel del mar).`, en: v => `A submarine sails at ${valorUnidad(v, 'submarino')} (negative numbers are metres below sea level).` },
    mas: { es: (c, v) => (v === 1 ? `sube ${c} m.` : `sube ${c} m, ${v} veces seguidas.`), en: (c, v) => (v === 1 ? `it goes up ${c} m.` : `it goes up ${c} m, ${v} times in a row.`) },
    menos: { es: (c, v) => (v === 1 ? `baja ${c} m.` : `baja ${c} m, ${v} veces seguidas.`), en: (c, v) => (v === 1 ? `it goes down ${c} m.` : `it goes down ${c} m, ${v} times in a row.`) },
    pregunta: { es: '¿A qué altitud navega al final?', en: 'At what height does it sail at the end?' },
  },
  saldo: {
    inicio: { es: v => `El saldo de una cuenta es de ${valorUnidad(v, 'saldo')}.`, en: v => `The balance of a bank account is ${valorUnidad(v, 'saldo')}.` },
    mas: { es: (c, v) => (v === 1 ? `ingresan ${c} €.` : `ingresan ${c} € cada mes durante ${v} meses.`), en: (c, v) => (v === 1 ? `${c} € is paid in.` : `${c} € is paid in every month for ${v} months.`) },
    menos: { es: (c, v) => (v === 1 ? `pagan un recibo de ${c} €.` : `pagan ${v} recibos de ${c} € cada uno.`), en: (c, v) => (v === 1 ? `a bill of ${c} € is paid.` : `${v} bills of ${c} € each are paid.`) },
    pregunta: { es: '¿Cuál es el saldo al final?', en: 'What is the balance at the end?' },
  },
  ascensor: {
    inicio: { es: v => `Un ascensor está en la planta ${fmt(v)} (las plantas negativas son sótanos).`, en: v => `A lift is on floor ${fmt(v)} (negative floors are basements).` },
    mas: { es: (c, v) => (v === 1 ? `sube ${plural(c, 'una planta', `${c} plantas`)}.` : `sube ${plural(c, 'una planta', `${c} plantas`)}, ${v} veces.`), en: (c, v) => (v === 1 ? `it goes up ${plural(c, 'one floor', `${c} floors`)}.` : `it goes up ${plural(c, 'one floor', `${c} floors`)}, ${v} times.`) },
    menos: { es: (c, v) => (v === 1 ? `baja ${plural(c, 'una planta', `${c} plantas`)}.` : `baja ${plural(c, 'una planta', `${c} plantas`)}, ${v} veces.`), en: (c, v) => (v === 1 ? `it goes down ${plural(c, 'one floor', `${c} floors`)}.` : `it goes down ${plural(c, 'one floor', `${c} floors`)}, ${v} times.`) },
    pregunta: { es: '¿En qué planta está al final?', en: 'Which floor is it on at the end?' },
  },
};

/** El enunciado del problema en un idioma: una frase por cambio y la pregunta. */
export function textoProblema(item, idioma) {
  const F = FRASES[item.ctx];
  const cambios = item.cambios.map((c, i) => {
    const f = (c.s > 0 ? F.mas : F.menos)[idioma](c.c, c.v);
    return `${CONECTORES[idioma][i] ?? ''}${i === 0 ? mayus(f) : f}`;
  });
  return `${F.inicio[idioma](item.inicio)} ${cambios.join(' ')} ${F.pregunta[idioma]}`;
}

/** Qué significa el signo del resultado, con el número del ítem. */
export function significado(item, idioma) {
  const v = valorProblema(item);
  const a = Math.abs(v);
  const tabla = {
    temp: { es: v < 0 ? `${a} °C bajo cero` : `${a} °C sobre cero`, en: v < 0 ? `${a} °C below zero` : `${a} °C above zero` },
    submarino: { es: `${a} m bajo el nivel del mar`, en: `${a} m below sea level` },
    saldo: { es: v < 0 ? `una deuda de ${a} €` : `${a} € a favor`, en: v < 0 ? `a debt of ${a} €` : `${a} € in credit` },
    ascensor: { es: v < 0 ? `el sótano ${a}` : `la planta ${a}`, en: v < 0 ? `basement ${a}` : `floor ${a}` },
  };
  const t = tabla[item.ctx][idioma];
  return idioma === 'es' ? `${v < 0 ? 'Negativo' : 'Positivo'}: ${t}.` : `${v < 0 ? 'Negative' : 'Positive'}: ${t}.`;
}

// ─── «No lo sé»: la explicación de cada ejercicio ───────────────────────────────────────

/** Ejercicio 1: de dentro afuera. */
export function explicaCorchetes(item, { tt }) {
  return `<p>${tt({ es: 'Se empieza por el paréntesis de más adentro; después, los corchetes, y al final lo que queda, con los productos antes que las sumas y restas.', en: 'Start with the innermost round brackets; then the square brackets, and last what is left, with products before additions and subtractions.' })}</p>`
    + `<p>${cuenta(cadenaHtml(item.expr))}</p>${respuesta(tt, cuenta(fmt(evaluar(item.expr))))}`;
}

const lineaSlot = (s, tt) => {
  if (s.tipo === 'raiz') return `${cuenta(`√${s.radicando} = ${s.valor}`)} ${tt({ es: `porque ${s.valor} · ${s.valor} = ${s.radicando}`, en: `because ${s.valor} · ${s.valor} = ${s.radicando}` })}.`;
  const productos = Array.from({ length: s.exp }, () => s.base).join(' · ');
  if (s.forma === 'pos') return `${cuenta(`${htmlExpr(s.texto)} = ${productos} = ${fmt(s.valor)}`)}.`;
  if (s.forma === 'par') return `${cuenta(`${htmlExpr(s.texto)} = ${Array.from({ length: s.exp }, () => `(${fmt(-s.base)})`).join(' · ')} = ${fmt(s.valor)}`)} ${tt({ es: '(el menos está en la base)', en: '(the minus is in the base)' })}.`;
  return `${cuenta(`${htmlExpr(s.texto)} = −(${productos}) = ${fmt(s.valor)}`)} ${tt({ es: '(solo se eleva el número; el menos se queda fuera)', en: '(only the number is raised to the power; the minus stays outside)' })}.`;
};

/** Ejercicio 2: cada potencia y raíz, y la cuenta que queda. */
export function explicaRadicales(item, { tt }) {
  const valores = item.slots.map(s => s.valor);
  const texto = textoCon(item.plantilla, valores);
  return `<p>${tt({ es: 'Primero las potencias y las raíces; después los productos y, al final, las sumas y restas.', en: 'First the powers and the roots; then the products and, at the end, the additions and subtractions.' })}</p>`
    + `${pasos(item.slots.map(s => lineaSlot(s, tt)))}`
    + `<p>${tt(TX.paso.una_vez)} ${cuenta(cadenaHtml(texto))}</p>${respuesta(tt, cuenta(fmt(valorFinal(item))))}`;
}

/** Ejercicio 3: el problema paso a paso y lo que significa el signo. */
export function explicaProblema(item, { tt, idioma }) {
  const tr = trayectoria(item);
  const lineas = item.cambios.map((c, i) => {
    const cant = c.v > 1 ? `${c.v} · ${c.c}` : `${c.c}`;
    return `${cuenta(`${fmt(tr[i])} ${c.s > 0 ? '+' : '−'} ${cant} = ${fmt(tr[i + 1])}`)}`;
  });
  return `<p>${tt({ es: 'Se parte del valor inicial y se aplica cada cambio: los que suben suman y los que bajan restan.', en: 'Start from the initial value and apply each change: the ones that go up add and the ones that go down subtract.' })}</p>`
    + `${pasos(lineas)}<p>${significado(item, idioma)}</p>${respuesta(tt, cuenta(valorUnidad(valorProblema(item), item.ctx)))}`;
}

/** «10² = 100. » delante de la regla, solo si la cuenta trae la potencia (con 100 escrito, «100 = 100» sobra). */
const potenciaEscrita = item => (/^10+$/.test(item.lit) ? '' : `${cuenta(`${item.lit} = ${10 ** item.k}`)}. `);

/** Ejercicio 4: la estrategia, con los números del ítem. */
export function explicaMental(item, { tt }) {
  let cuerpo;
  if (item.tipo === 'compensa') {
    const abajo = item.sd < 0; // c = R − d (se redondea hacia arriba) o c = R + d
    const paso1 = `${fmt(item.a)} ${item.op} ${item.R} = ${fmt(item.a + (item.op === '+' ? item.R : -item.R))}`;
    const signoFinal = (item.op === '+') === abajo ? '−' : '+'; // lo que hay que devolver
    cuerpo = `<p>${tt({
      es: `${item.c} es ${abajo ? `${item.R} − ${item.d}` : `${item.R} + ${item.d}`}: ${item.op === '+' ? 'sumar' : 'restar'} ${item.c} es ${item.op === '+' ? 'sumar' : 'restar'} ${item.R} y ${abajo === (item.op === '+') ? 'quitar' : 'añadir'} ${item.d}.`,
      en: `${item.c} is ${abajo ? `${item.R} − ${item.d}` : `${item.R} + ${item.d}`}: ${item.op === '+' ? 'adding' : 'subtracting'} ${item.c} is ${item.op === '+' ? 'adding' : 'subtracting'} ${item.R} and ${abajo === (item.op === '+') ? 'taking away' : 'adding'} ${item.d}.`,
    })}</p><p>${cuenta(`${fmt(item.a)} ${item.op} ${item.R} ${signoFinal} ${item.d} = ${paso1.split(' = ')[1]} ${signoFinal} ${item.d} = ${fmt(item.valor)}`)}</p>`;
  } else if (item.tipo === 'descompone') {
    const sgn = item.valor < 0 ? '−' : '';
    cuerpo = `<p>${tt({
      es: `Sin el signo, ${item.a} · ${item.b} = ${item.a} · ${item.r} + ${item.a} · ${item.u}. El resultado es ${item.valor < 0 ? 'negativo' : 'positivo'} (${item.valor < 0 ? 'signos distintos' : 'signos iguales'}).`,
      en: `Ignoring the sign, ${item.a} · ${item.b} = ${item.a} · ${item.r} + ${item.a} · ${item.u}. The result is ${item.valor < 0 ? 'negative' : 'positive'} (${item.valor < 0 ? 'different signs' : 'same signs'}).`,
    })}</p><p>${cuenta(`${item.a} · ${item.b} = ${item.a * item.r} + ${item.a * item.u} = ${item.a * item.b}`)} → ${cuenta(`${sgn}${item.a * item.b}`)}</p>`;
  } else if (item.tipo === 'compensa-producto') {
    const abajo = item.sd < 0;
    cuerpo = `<p>${tt({
      es: `${item.c} es ${abajo ? `${item.R} − 1` : `${item.R} + 1`}. Sin el signo, ${item.a} · ${item.c} = ${item.a} · ${item.R} ${abajo ? '−' : '+'} ${item.a} = ${item.a * item.R} ${abajo ? '−' : '+'} ${item.a} = ${item.a * item.c}. El resultado es ${item.valor < 0 ? 'negativo' : 'positivo'}.`,
      en: `${item.c} is ${abajo ? `${item.R} − 1` : `${item.R} + 1`}. Ignoring the sign, ${item.a} · ${item.c} = ${item.a} · ${item.R} ${abajo ? '−' : '+'} ${item.a} = ${item.a * item.R} ${abajo ? '−' : '+'} ${item.a} = ${item.a * item.c}. The result is ${item.valor < 0 ? 'negative' : 'positive'}.`,
    })}</p>`;
  } else if (item.forma === 'pot') {
    cuerpo = `<p>${item.conParen
      ? tt({ es: `El menos está en la base: (−10)${'²³'[item.e - 2]} = ${Array.from({ length: item.e }, () => '(−10)').join(' · ')}. ${item.e % 2 === 0 ? 'Exponente par: positivo.' : 'Exponente impar: negativo.'}`, en: `The minus is in the base: (−10)${'²³'[item.e - 2]} = ${Array.from({ length: item.e }, () => '(−10)').join(' · ')}. ${item.e % 2 === 0 ? 'Even exponent: positive.' : 'Odd exponent: negative.'}` })
      : tt({ es: `Solo se eleva el 10; el menos se queda fuera: −10${'²³'[item.e - 2]} = −(10${'²³'[item.e - 2]}) = −${10 ** item.e}.`, en: `Only the 10 is raised to the power; the minus stays outside: −10${'²³'[item.e - 2]} = −(10${'²³'[item.e - 2]}) = −${10 ** item.e}.` })}</p>`;
  } else if (item.forma === 'por') {
    cuerpo = `<p>${tt({
      es: `${potenciaEscrita(item)}Multiplicar por ${10 ** item.k} es añadir ${item.k} ${plural(item.k, 'cero', 'ceros')}.`,
      en: `${potenciaEscrita(item)}Multiplying by ${10 ** item.k} adds ${item.k} ${plural(item.k, 'zero', 'zeros')}.`,
    })}</p>`;
  } else {
    cuerpo = `<p>${tt({
      es: `${potenciaEscrita(item)}Dividir entre ${10 ** item.k} es quitar ${item.k} ${plural(item.k, 'cero', 'ceros')}.`,
      en: `${potenciaEscrita(item)}Dividing by ${10 ** item.k} takes away ${item.k} ${plural(item.k, 'zero', 'zeros')}.`,
    })}</p>`;
  }
  return `${cuerpo}${respuesta(tt, cuenta(fmt(item.valor)))}`;
}

export { efecto };
