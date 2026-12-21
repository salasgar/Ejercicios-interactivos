// Práctica «La recta y el termómetro»: textos propios, { es, en }. Los comunes
// (Comprobar, Siguiente, Borrar…) llegan en `api.t`. Los números se escriben con
// `fmt` (el menos es U+2212), y las expresiones, con `·`, nunca `×`.

import { fmt } from '../_comun/enteros.js';
import { cadenaOrden, cajaDe, escribe } from './logica.js';

const lado = (v, es) => (v < 0 ? (es ? 'izquierda' : 'left') : (es ? 'derecha' : 'right'));
const marcas = (n, es) => (es ? (n === 1 ? '1 marca' : `${n} marcas`) : (n === 1 ? '1 mark' : `${n} marks`));

export const TX = {
  ej1: {
    nombre: { es: 'Coloca el entero', en: 'Place the integer' },
    detalle: { es: 'Toca en la recta el número que te piden', en: 'Tap the number you are asked for on the number line' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>En la recta hay una marca por cada entero, pero solo algunos números están escritos. Los números <strong>negativos</strong> están a la <strong>izquierda del 0</strong>.</p>
        <p>Por ejemplo, para colocar el <strong>−3</strong> cuentas tres marcas hacia la izquierda desde el 0 y la tocas.</p>`,
      en: `<h2>How it works</h2>
        <p>The number line has a mark for each integer, but only some numbers are written. <strong>Negative</strong> numbers are to the <strong>left of 0</strong>.</p>
        <p>For example, to place <strong>−3</strong> you count three marks to the left from 0 and tap it.</p>`,
    },
    pregunta: { es: n => `Toca el número <strong>${fmt(n)}</strong> en la recta.`, en: n => `Tap the number <strong>${fmt(n)}</strong> on the number line.` },
    bien: {
      // «1 unidad», no «1 unidades» (revisión de la app, línea F, 21-12-2026).
      es: (n, paso) => `${fmt(n)} está a ${Math.abs(n)} ${Math.abs(n) === 1 ? 'unidad' : 'unidades'} a la ${lado(n, true)} del 0${paso > 1 ? ` (${marcas(Math.abs(n) / paso, true)}, de ${paso} en ${paso})` : ''}`,
      en: (n, paso) => `${fmt(n)} is ${Math.abs(n)} ${Math.abs(n) === 1 ? 'unit' : 'units'} to the ${lado(n, false)} of 0${paso > 1 ? ` (${marcas(Math.abs(n) / paso, false)}, going up in ${paso}s)` : ''}`,
    },
    simetrico: {
      es: (n, toque) => `Has tocado el ${fmt(toque)}, que es el simétrico: está al otro lado del 0. El ${fmt(n)} está a la ${lado(n, true)}`,
      en: (n, toque) => `You tapped ${fmt(toque)}, its opposite: it is on the other side of 0. ${fmt(n)} is to the ${lado(n, false)}`,
    },
    vecina: {
      es: (n, toque) => `Has tocado el ${fmt(toque)}, que está justo al lado. Cuenta las marcas desde el 0`,
      en: (n, toque) => `You tapped ${fmt(toque)}, right next to it. Count the marks from 0`,
    },
    otra: {
      es: (n, toque) => `Has tocado el ${fmt(toque)}. Cuenta las marcas desde el 0 hacia la ${lado(n, true)}`,
      en: (n, toque) => `You tapped ${fmt(toque)}. Count the marks from 0 towards the ${lado(n, false)}`,
    },
    recta: { es: 'Recta numérica', en: 'Number line' },
  },
  ej2: {
    nombre: { es: '¿Qué temperatura marca?', en: 'What does it show?' },
    detalle: { es: 'Lee el termómetro y escribe el número', en: 'Read the thermometer and write the number' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Mira hasta dónde llega el líquido y escribe el número de esa marca, <strong>con su signo</strong>. Por debajo del 0, la temperatura es negativa.</p>
        <p>Fíjate de cuánto en cuánto va la escala: unos termómetros van de 1 en 1, y otros de 2 en 2 o de 5 en 5. Por ejemplo, dos marcas por debajo del 0, de 5 en 5, son <strong>−10</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Look at where the liquid reaches and write the number of that mark, <strong>with its sign</strong>. Below 0, the temperature is negative.</p>
        <p>Check how the scale goes up: some thermometers go up in 1s, others in 2s or 5s. For example, two marks below 0, going up in 5s, is <strong>−10</strong>.</p>`,
    },
    contexto: {
      ciudad: { es: 'Este termómetro está en una ciudad.', en: 'This thermometer is in a city.' },
      montana: { es: 'Este termómetro está en un pueblo de montaña.', en: 'This thermometer is in a mountain village.' },
    },
    pregunta: { es: 'Escribe la temperatura que marca, en grados.', en: 'Write the temperature it shows, in degrees.' },
    escala: { es: p => `La escala va de ${p} en ${p}.`, en: p => `The scale goes up in ${p}s.` },
    campo: { es: 'Temperatura', en: 'Temperature' },
    bien: {
      es: (v, paso) => `El líquido llega a ${fmt(v)} °C: ${v === 0 ? 'justo en el 0' : `${marcas(Math.abs(v) / paso, true)} ${v < 0 ? 'por debajo' : 'por encima'} del 0${paso > 1 ? `, de ${paso} en ${paso}: <span class="cuenta">${Math.abs(v) / paso} · ${paso} = ${Math.abs(v)}</span>` : ''}`}`,
      en: (v, paso) => `The liquid reaches ${fmt(v)} °C: ${v === 0 ? 'exactly at 0' : `${marcas(Math.abs(v) / paso, false)} ${v < 0 ? 'below' : 'above'} 0${paso > 1 ? `, going up in ${paso}s: <span class="cuenta">${Math.abs(v) / paso} · ${paso} = ${Math.abs(v)}</span>` : ''}`}`,
    },
    signo: {
      es: v => `Has escrito ${fmt(-v)}, pero el líquido está ${v < 0 ? 'por debajo' : 'por encima'} del 0: es ${v < 0 ? 'negativo' : 'positivo'}`,
      en: v => `You wrote ${fmt(-v)}, but the liquid is ${v < 0 ? 'below' : 'above'} 0: it is ${v < 0 ? 'negative' : 'positive'}`,
    },
    marcas: {
      es: (v, r, paso) => `Has contado las marcas (${Math.abs(r)}), pero cada una vale ${paso}`,
      en: (v, r, paso) => `You counted the marks (${Math.abs(r)}), but each one is worth ${paso}`,
    },
    otro: { es: r => `Has escrito ${fmt(r)}`, en: r => `You wrote ${fmt(r)}` },
  },
  ej3: {
    nombre: { es: 'Mayor o menor', en: 'Greater or less' },
    detalle: { es: 'Pon < o > entre dos enteros', en: 'Put < or > between two integers' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Elige el símbolo que va entre los dos números. En la recta, <strong>el que está más a la derecha es el mayor</strong>.</p>
        <p>Por ejemplo, <strong>−5 &lt; −2</strong>, porque −5 está más a la izquierda que −2. Y <strong>0 &gt; −7</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Choose the symbol that goes between the two numbers. On the number line, <strong>the one further to the right is the greater</strong>.</p>
        <p>For example, <strong>−5 &lt; −2</strong>, because −5 is further to the left than −2. And <strong>0 &gt; −7</strong>.</p>`,
    },
    pregunta: { es: 'Elige el símbolo que falta.', en: 'Choose the missing symbol.' },
    bien: {
      es: (a, b) => `${fmt(a)} está más a la ${a < b ? 'izquierda' : 'derecha'} que ${fmt(b)}, así que <span class="cuenta">${fmt(a)} ${a < b ? '&lt;' : '&gt;'} ${fmt(b)}</span>`,
      en: (a, b) => `${fmt(a)} is further to the ${a < b ? 'left' : 'right'} than ${fmt(b)}, so <span class="cuenta">${fmt(a)} ${a < b ? '&lt;' : '&gt;'} ${fmt(b)}</span>`,
    },
    naturales: {
      es: (a, b) => `Entre negativos, el que está más cerca del 0 es el mayor: ${fmt(Math.max(a, b))} es mayor que ${fmt(Math.min(a, b))}, aunque ${Math.abs(Math.max(a, b))} sea menos que ${Math.abs(Math.min(a, b))}`,
      en: (a, b) => `Among negative numbers, the one closer to 0 is the greater: ${fmt(Math.max(a, b))} is greater than ${fmt(Math.min(a, b))}, even though ${Math.abs(Math.max(a, b))} is less than ${Math.abs(Math.min(a, b))}`,
    },
    absoluto: {
      es: (a, b) => `Un número negativo es siempre menor que uno positivo o que el 0, aunque su número sea grande: ${fmt(Math.min(a, b))} está a la izquierda de ${fmt(Math.max(a, b))}`,
      en: (a, b) => `A negative number is always less than a positive number or 0, even if its number is big: ${fmt(Math.min(a, b))} is to the left of ${fmt(Math.max(a, b))}`,
    },
    positivos: {
      es: (a, b) => `Mira la recta: ${fmt(Math.max(a, b))} es mayor que ${fmt(Math.min(a, b))}`,
      en: (a, b) => `Look at the number line: ${fmt(Math.max(a, b))} is greater than ${fmt(Math.min(a, b))}`,
    },
    recta: { es: 'Recta numérica', en: 'Number line' },
  },
  ej4: {
    nombre: { es: 'Ordena', en: 'Put in order' },
    detalle: { es: 'Ordena los números tocándolos', en: 'Put the numbers in order by tapping them' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Toca los números <strong>uno a uno</strong>, en el orden que te piden. Si te equivocas, pulsa «Borrar».</p>
        <p>Por ejemplo, de menor a mayor: 3, −7, 0, −2 se ordenan <strong>−7, −2, 0, 3</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Tap the numbers <strong>one by one</strong>, in the order you are asked for. If you make a mistake, press “Delete”.</p>
        <p>For example, from least to greatest: 3, −7, 0, −2 go <strong>−7, −2, 0, 3</strong>.</p>`,
    },
    pregunta: {
      es: creciente => `Ordena los números de <strong>${creciente ? 'menor a mayor' : 'mayor a menor'}</strong>.`,
      en: creciente => `Put the numbers in order, from <strong>${creciente ? 'least to greatest' : 'greatest to least'}</strong>.`,
    },
    tuOrden: { es: 'Tu orden:', en: 'Your order:' },
    bien: { es: lista => `El orden es <span class="cuenta">${lista}</span>`, en: lista => `The order is <span class="cuenta">${lista}</span>` },
    naturales: {
      es: (a, b) => `Entre negativos, el que está más cerca del 0 es el mayor (${fmt(a)} es mayor que ${fmt(b)})`,
      en: (a, b) => `Among negative numbers, the one closer to 0 is the greater (${fmt(a)} is greater than ${fmt(b)})`,
    },
    reves: { es: 'Lo has puesto al revés', en: 'You put it the other way round' },
    suyo: { es: lista => `Has puesto ${lista}`, en: lista => `You put ${lista}` },
  },
  ej5: {
    nombre: { es: '¿Positivo, negativo o ninguno?', en: 'Positive, negative or neither?' },
    detalle: { es: 'Reparte ocho números en tres cajas', en: 'Sort eight numbers into three boxes' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Toca un número y después la caja donde va. Hay tres cajas: <strong>positivos</strong>, <strong>negativos</strong> y <strong>ni positivo ni negativo</strong>.</p>
        <p>Recuerda: el <strong>0</strong> no es positivo ni negativo, y <strong>+5</strong> es lo mismo que <strong>5</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Tap a number and then the box where it goes. There are three boxes: <strong>positive</strong>, <strong>negative</strong> and <strong>neither positive nor negative</strong>.</p>
        <p>Remember: <strong>0</strong> is neither positive nor negative, and <strong>+5</strong> is the same as <strong>5</strong>.</p>`,
    },
    pregunta: { es: 'Reparte los ocho números en las cajas.', en: 'Sort the eight numbers into the boxes.' },
    cajas: {
      positivo: { es: 'Positivos', en: 'Positive' },
      negativo: { es: 'Negativos', en: 'Negative' },
      ninguno: { es: 'Ni positivo ni negativo', en: 'Neither' },
    },
    cajaTexto: {
      positivo: { es: 'positivo', en: 'positive' },
      negativo: { es: 'negativo', en: 'negative' },
      ninguno: { es: 'ni positivo ni negativo', en: 'neither positive nor negative' },
    },
    bien: { es: 'Todos están en su caja', en: 'Every number is in its box' },
    cero: { es: 'El 0 no es positivo ni negativo', en: '0 is neither positive nor negative' },
    mas: { es: n => `+${n} es lo mismo que ${n}: es positivo`, en: n => `+${n} is the same as ${n}: it is positive` },
    otro: {
      es: (n, caja) => `${fmt(n)} es ${caja}`,
      en: (n, caja) => `${fmt(n)} is ${caja}`,
    },
    sinPoner: { es: 'Falta repartir algún número.', en: 'Some numbers are still not sorted.' },
  },
};

// ─── «No lo sé»: la explicación de cada ejercicio (la regla y la cuenta del ítem) ──

export const NO_SE_HACERLO = { es: 'No sé hacerlo', en: 'I don’t know how' };

/** Ejercicio 1. */
export function explicaColoca(item, { tt }) {
  const regla = tt({
    es: 'Se cuenta desde el 0: hacia la izquierda si el número es negativo y hacia la derecha si es positivo.',
    en: 'Count from 0: to the left if the number is negative and to the right if it is positive.',
  });
  const n = item.objetivo;
  const resp = tt({ es: `La respuesta es la marca del ${fmt(n)}.`, en: `The answer is the mark for ${fmt(n)}.` });
  const d = Math.abs(n);
  const unidades = tt({ es: d === 1 ? '1 unidad' : `${d} unidades`, en: d === 1 ? '1 unit' : `${d} units` });
  const lado = tt({ es: n < 0 ? 'izquierda' : 'derecha', en: n < 0 ? 'left' : 'right' });
  const marcasTxt = item.paso > 1 ? tt({ es: ` (${marcas(d / item.paso, true)}, de ${item.paso} en ${item.paso})`, en: ` (${marcas(d / item.paso, false)}, counting in ${item.paso}s)` }) : '';
  const cuerpo = tt({ es: `${fmt(n)} está a ${unidades} a la ${lado} del 0${marcasTxt}.`, en: `${fmt(n)} is ${unidades} to the ${lado} of 0${marcasTxt}.` });
  return `${regla} ${cuerpo} ${resp}`;
}

/** Ejercicio 2. */
export function explicaTemperatura(item, { tt }) {
  const regla = tt({
    es: 'Cuenta las marcas desde el 0 hasta donde llega el líquido y multiplica por lo que vale cada una; por debajo del 0, la temperatura es negativa.',
    en: 'Count the marks from 0 to where the liquid reaches and multiply by what each one is worth; below 0, the temperature is negative.',
  });
  const { valor: v, paso } = item;
  const k = Math.abs(v) / paso;
  const cuenta = paso > 1 ? `<span class="cuenta">${k} · ${paso} = ${Math.abs(v)}</span>` : '';
  const cuerpo = v === 0
    ? tt({ es: 'El líquido llega justo al 0.', en: 'The liquid reaches exactly 0.' })
    : tt({
      es: `El líquido está ${marcas(k, true)} ${v < 0 ? 'por debajo' : 'por encima'} del 0${paso > 1 ? `, de ${paso} en ${paso}: ${cuenta}` : ''}.`,
      en: `The liquid is ${marcas(k, false)} ${v < 0 ? 'below' : 'above'} 0${paso > 1 ? `, counting in ${paso}s: ${cuenta}` : ''}.`,
    });
  const resp = tt({ es: `La respuesta es ${fmt(v)} °C.`, en: `The answer is ${fmt(v)} °C.` });
  return `${regla} ${cuerpo} ${resp}`;
}

/** Ejercicio 3. */
export function explicaComparar(item, { tt }) {
  const regla = tt({
    es: 'En la recta, el número que está más a la derecha es el mayor.',
    en: 'On the number line, the number further to the right is the greater.',
  });
  const { a, b } = item;
  const [mx, mn] = [Math.max(a, b), Math.min(a, b)];
  const [M, m] = [fmt(mx), fmt(mn)];
  // Una frase por caso, con los números del ítem: por qué el mayor es el mayor.
  const porque = mx < 0
    ? tt({
      es: `Entre negativos, el mayor es el que está más cerca del 0: ${M} es mayor que ${m}, aunque ${-mx} sea menos que ${-mn}.`,
      en: `Among negative numbers, the greater is the one closer to 0: ${M} is greater than ${m}, even though ${-mx} is less than ${-mn}.`,
    })
    : mn < 0 && mx > 0
      ? tt({
        es: `Los negativos están a la izquierda del 0 y los positivos, a la derecha: ${m} es menor que ${M}, aunque ${-mn} sea más que ${mx}.`,
        en: `Negative numbers are to the left of 0 and positive numbers are to the right: ${m} is less than ${M}, even though ${-mn} is bigger than ${mx}.`,
      })
      : mn < 0
        ? tt({ es: `Los negativos están a la izquierda del 0: ${m} es menor que 0.`, en: `Negative numbers are to the left of 0: ${m} is less than 0.` })
        : mn === 0
          ? tt({ es: `Los positivos están a la derecha del 0: ${M} es mayor que 0.`, en: `Positive numbers are to the right of 0: ${M} is greater than 0.` })
          : tt({ es: `${M} está más a la derecha que ${m}: ${M} es mayor que ${m}.`, en: `${M} is further to the right than ${m}: ${M} is greater than ${m}.` });
  const resp = tt({ es: 'La respuesta es', en: 'The answer is' });
  return `${regla} ${porque} ${resp} <span class="cuenta">${fmt(a)} ${a < b ? '&lt;' : '&gt;'} ${fmt(b)}</span>.`;
}

/** Ejercicio 4. */
export function explicaOrden(item, { tt }) {
  // El consejo sigue el sentido que se pide: de mayor a menor, los negativos van al final.
  const cero = item.numeros.includes(0);
  const regla = tt(item.creciente
    ? {
      es: `De menor a mayor se va de izquierda a derecha en la recta: primero los negativos, empezando por el más lejos del 0, y después ${cero ? 'el 0 y ' : ''}los positivos.`,
      en: `From least to greatest, go from left to right on the number line: first the negative numbers, starting with the one furthest from 0, then ${cero ? '0 and ' : ''}the positive numbers.`,
    }
    : {
      es: `De mayor a menor se va de derecha a izquierda en la recta: primero los positivos, después ${cero ? 'el 0 y ' : ''}los negativos, y el más lejos del 0 va el último.`,
      en: `From greatest to least, go from right to left on the number line: first the positive numbers, then ${cero ? '0 and ' : ''}the negative numbers; the one furthest from 0 goes last.`,
    });
  const resp = tt({ es: 'La respuesta es', en: 'The answer is' });
  return `${regla} ${resp} <span class="cuenta">${cadenaOrden(item)}</span>.`;
}

/** Ejercicio 5. */
export function explicaClases(item, { tt }) {
  // El «+5 es lo mismo que 5», con un número del ítem que lleve el más (si hay alguno).
  const conMas = item.numeros.find(n => n.mas && n.valor > 0);
  const mas = conMas ? tt({ es: `, y +${conMas.valor} es lo mismo que ${conMas.valor}`, en: `, and +${conMas.valor} is the same as ${conMas.valor}` }) : '';
  const regla = tt({
    es: `Los positivos son mayores que 0 y los negativos, menores que 0. El 0 no es ni lo uno ni lo otro${mas}.`,
    en: `Positive numbers are greater than 0 and negative numbers are less than 0. 0 is neither${mas}.`,
  });
  const lista = caja => item.numeros.filter(n => cajaDe(n.valor) === caja).map(escribe).join(', ');
  const linea = caja => `<li>${tt(TX.ej5.cajas[caja])}: <span class="cuenta">${lista(caja)}</span></li>`;
  const resp = tt({ es: 'La respuesta es:', en: 'The answer is:' });
  return `${regla} ${resp}<ol class="pasos-ayuda">${['positivo', 'negativo', 'ninguno'].map(linea).join('')}</ol>`;
}
