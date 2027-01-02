// Textos propios de «Decimales periódicos», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Producto con «·», coma decimal en español y punto en inglés. Las explicaciones («No lo sé» y feedback) son funciones
// puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import {
  desarrollo, simplifica, tipoEj1, esReducible, respuestaEj2, respuestaEj3, generatrizSinSimplificar, formasDe,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const sup = (b, e) => (e === 1 ? `${b}` : `${b}<sup>${e}</sup>`);

// --- Escritura de números -----------------------------------------------------------------

const sepDec = idioma => (idioma === 'en' ? '.' : ',');
/** Un número con 0-2 decimales en el idioma: 13,33 / 13.33. */
export const decimalTexto = (x, idioma, cifras = 2) => String(x.toFixed(cifras)).replace('.', sepDec(idioma));

/** Decimal periódico con el arco sobre el periodo: 12,3<span class="periodo">45</span>. */
export function periodico(d, idioma) {
  const marca = d.per === '' ? '' : `<span class="periodo">${d.per}</span>`;
  const resto = `${d.ante}${marca}`;
  return resto === '' ? d.ent : `${d.ent}${sepDec(idioma)}${resto}`;
}
/** El mismo desarrollo, sin arco y con puntos suspensivos: 12,3454545… */
export function extendido(d, idioma, repeticiones = 3) {
  return `${d.ent}${sepDec(idioma)}${d.ante}${d.per.repeat(repeticiones)}…`;
}
const planoPeriodico = (d, idioma) => periodico(d, idioma).replace(/<[^>]+>/g, m => (m.startsWith('</') ? ')' : '('));

/** 60 → «2<sup>2</sup> · 3 · 5». */
export function factorizar(n) {
  const partes = [];
  let d = n;
  for (let p = 2; d > 1; p++) {
    let e = 0;
    while (d % p === 0) { d /= p; e++; }
    if (e) partes.push(sup(p, e));
  }
  return partes.join(' · ') || '1';
}

export const fraccionTexto = (num, den) => `${num}/${den}`;

// --- Textos ---------------------------------------------------------------------------------

const NOMBRE_TIPO = {
  exacto: { es: 'Decimal exacto', en: 'Terminating decimal' },
  puro: { es: 'Periódico puro', en: 'Pure recurring' },
  mixto: { es: 'Periódico mixto', en: 'Mixed recurring' },
};

export const TX = {
  ejercicios: [
    { nombre: { es: '¿Exacto o periódico?', en: 'Terminating or recurring?' }, detalle: { es: 'Mira los factores del denominador', en: 'Look at the factors of the denominator' } },
    { nombre: { es: 'Notación y partes', en: 'Notation and parts' }, detalle: { es: 'Parte entera, anteperiodo y periodo', en: 'Whole part, non-repeating part and repeating part' } },
    { nombre: { es: 'Fracción generatriz', en: 'Fraction from a recurring decimal' }, detalle: { es: 'De decimal periódico a fracción', en: 'From a recurring decimal to a fraction' } },
    { nombre: { es: '¿Qué forma conviene?', en: 'Which form is best?' }, detalle: { es: 'Fracción, decimal o porcentaje', en: 'Fraction, decimal or percentage' } },
  ],
  tipos: NOMBRE_TIPO,
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Primero <strong>simplifica</strong> la fracción y descompón su denominador en factores primos.</p>
        <ul><li>Solo 2 y/o 5: decimal <strong>exacto</strong> (3/8 = 0,375).</li>
        <li>Ni 2 ni 5: periódico <strong>puro</strong> (1/3 = 0,<span class="periodo">3</span>).</li>
        <li>2 o 5 y otro factor más: periódico <strong>mixto</strong> (1/6 = 0,1<span class="periodo">6</span>).</li></ul>
        <p>Ojo: 6/15 = 2/5, y 2/5 = 0,4 es exacto.</p>`,
      en: `<h2>How it works</h2>
        <p>First <strong>simplify</strong> the fraction and write its denominator as a product of prime factors.</p>
        <ul><li>Only 2 and/or 5: <strong>terminating</strong> decimal (3/8 = 0.375).</li>
        <li>Neither 2 nor 5: <strong>pure</strong> recurring (1/3 = 0.<span class="periodo">3</span>).</li>
        <li>2 or 5 and another factor: <strong>mixed</strong> recurring (1/6 = 0.1<span class="periodo">6</span>).</li></ul>
        <p>Careful: 6/15 = 2/5, and 2/5 = 0.4 is terminating.</p>`,
    },
    pregunta: { es: '¿Qué decimal da esta fracción?', en: 'What kind of decimal does this fraction give?' },
    simplifica: { es: (a, b) => `Simplificamos: ${a} = ${b}`, en: (a, b) => `Simplify: ${a} = ${b}` },
    ya_simple: { es: 'La fracción ya es irreducible', en: 'The fraction is already in lowest terms' },
    factores: { es: 'El denominador descompuesto en factores primos', en: 'The denominator as a product of prime factors' },
    exacto: { es: 'Solo hay 2 y/o 5: el decimal es exacto', en: 'There are only 2s and/or 5s: the decimal terminates' },
    puro: { es: 'No hay ni 2 ni 5: el decimal es periódico puro', en: 'There is no 2 or 5: the decimal is pure recurring' },
    mixto: { es: 'Hay 2 o 5 y otro factor: el decimal es periódico mixto', en: 'There is a 2 or a 5 and another factor: the decimal is mixed recurring' },
    comprobacion: { es: 'Al dividir', en: 'Dividing' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>En 12,3<span class="periodo">45</span>, la raya marca lo que se repite.</p>
        <ul><li><strong>Parte entera</strong>: lo que va antes de la coma (12).</li>
        <li><strong>Anteperiodo</strong>: las cifras decimales que no se repiten (3).</li>
        <li><strong>Periodo</strong>: las cifras bajo la raya, que se repiten siempre (45).</li></ul>
        <p>12,3<span class="periodo">45</span> = 12,3454545… Escribe solo las cifras de la parte que se pregunta.</p>`,
      en: `<h2>How it works</h2>
        <p>In 12.3<span class="periodo">45</span>, the bar marks what repeats.</p>
        <ul><li><strong>Whole part</strong>: what comes before the point (12).</li>
        <li><strong>Non-repeating part</strong>: the decimal digits that do not repeat (3).</li>
        <li><strong>Repeating part</strong>: the digits under the bar, which repeat forever (45).</li></ul>
        <p>12.3<span class="periodo">45</span> = 12.3454545… Write only the digits of the part you are asked for.</p>`,
    },
    pregunta: {
      entera: { es: '¿Cuál es la parte entera?', en: 'What is the whole part?' },
      ante: { es: '¿Cuál es el anteperiodo?', en: 'What is the non-repeating part?' },
      periodo: { es: '¿Cuál es el periodo?', en: 'What is the repeating part?' },
    },
    campo: { es: 'Cifras', en: 'Digits' },
    lectura: { es: 'Se lee', en: 'It reads' },
    nombre: {
      entera: { es: 'La parte entera va antes de la coma', en: 'The whole part comes before the point' },
      ante: { es: 'El anteperiodo son las cifras decimales que no se repiten, entre la coma y la raya', en: 'The non-repeating part is the decimal digits between the point and the bar' },
      periodo: { es: 'El periodo son las cifras bajo la raya, las que se repiten', en: 'The repeating part is the digits under the bar, the ones that repeat' },
    },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Llama <em>x</em> al número y multiplica por 10, 100… para que la parte que se repite quede igual; después resta.</p>
        <p>Puro: <em>x</em> = 0,<span class="periodo">27</span>. Entonces 100<em>x</em> = 27,<span class="periodo">27</span>. Restando, 99<em>x</em> = 27, y <em>x</em> = 27/99 = <strong>3/11</strong>.</p>
        <p>Mixto: <em>x</em> = 0,1<span class="periodo">6</span>. Entonces 100<em>x</em> = 16,<span class="periodo">6</span> y 10<em>x</em> = 1,<span class="periodo">6</span>. Restando, 90<em>x</em> = 15, y <em>x</em> = 15/90 = <strong>1/6</strong>.</p>
        <p>Escribe el numerador en la primera casilla y el denominador en la segunda.</p>`,
      en: `<h2>How it works</h2>
        <p>Call the number <em>x</em> and multiply by 10, 100… so the repeating part lines up; then subtract.</p>
        <p>Pure: <em>x</em> = 0.<span class="periodo">27</span>. Then 100<em>x</em> = 27.<span class="periodo">27</span>. Subtracting, 99<em>x</em> = 27, and <em>x</em> = 27/99 = <strong>3/11</strong>.</p>
        <p>Mixed: <em>x</em> = 0.1<span class="periodo">6</span>. Then 100<em>x</em> = 16.<span class="periodo">6</span> and 10<em>x</em> = 1.<span class="periodo">6</span>. Subtracting, 90<em>x</em> = 15, and <em>x</em> = 15/90 = <strong>1/6</strong>.</p>
        <p>Write the numerator in the first box and the denominator in the second.</p>`,
    },
    pregunta: { es: 'Escribe como fracción (simplifícala si puedes):', en: 'Write as a fraction (simplify it if you can):' },
    numerador: { es: 'Numerador', en: 'Numerator' },
    denominador: { es: 'Denominador', en: 'Denominator' },
    multiplica: { es: 'Multiplicamos para alinear el periodo y restamos', en: 'Multiply to line up the repeating part and subtract' },
    despeja: { es: 'Despejamos y simplificamos', en: 'Solve for x and simplify' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Una fracción como 1/3 da un decimal periódico (0,333…): no se puede escribir exacto con pocas cifras. Un decimal (0,33) o un porcentaje (33,3 %) son <strong>redondeos</strong>.</p>
        <p>Si hay que dar el valor <strong>exacto</strong>, la forma que sirve es la <strong>fracción</strong>. Elige la única opción que no está redondeada.</p>`,
      en: `<h2>How it works</h2>
        <p>A fraction such as 1/3 gives a recurring decimal (0.333…): it cannot be written exactly with a few digits. A decimal (0.33) or a percentage (33.3%) is a <strong>rounding</strong>.</p>
        <p>If you must give the <strong>exact</strong> value, the form that works is the <strong>fraction</strong>. Choose the only option that is not rounded.</p>`,
    },
    reparto: {
      es: (n, d) => `Se reparten ${n} € entre ${d} personas a partes iguales. Quieres dar lo que le toca a cada una <strong>exactamente</strong>, sin redondear. ¿Cómo lo escribes?`,
      en: (n, d) => `€${n} is shared equally among ${d} people. You want to give exactly what each person gets, <strong>without rounding</strong>. How do you write it?`,
    },
    tarta: {
      es: (n, d) => `Una tarta se divide en ${d} porciones iguales y te comes ${n}. Quieres decir <strong>exactamente</strong> qué parte de la tarta has comido, sin redondear. ¿Cómo lo escribes?`,
      en: (n, d) => `A cake is cut into ${d} equal slices and you eat ${n}. You want to say exactly what part of the cake you ate, <strong>without rounding</strong>. How do you write it?`,
    },
    carrera: {
      es: (n, d) => `Una carrera tiene ${d} tramos iguales y has corrido ${n}. Quieres dar <strong>exactamente</strong> qué parte de la carrera has corrido, sin redondear. ¿Cómo lo escribes?`,
      en: (n, d) => `A race has ${d} equal stages and you have run ${n}. You want to give exactly what part of the race you have run, <strong>without rounding</strong>. How do you write it?`,
    },
    por_que: {
      es: (n, d, ext) => `${cuenta(`${n}/${d}`)} da un decimal periódico (${cuenta(ext)}): nunca se escribe exacto con un número finito de decimales`,
      en: (n, d, ext) => `${cuenta(`${n}/${d}`)} gives a recurring decimal (${cuenta(ext)}): it can never be written exactly with a finite number of decimals`,
    },
    redondeo: { es: 'Un decimal con pocas cifras o un porcentaje con una cifra decimal son aproximaciones', en: 'A decimal with a few digits or a percentage with one decimal is only an approximation' },
  },
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    has_elegido: { es: 'Has elegido', en: 'You chose' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
  },
};

// --- Enunciados -----------------------------------------------------------------------------

export const enunciado1 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej1.pregunta)}</p>
  <div class="operacion"><span class="frac-linea">${fraccionTexto(it.num, it.den)}</span></div>`;

export const enunciado2 = (it, { tt, idioma }) => `
  <p class="instruccion">${tt(TX.ej2.pregunta[it.parte])}</p>
  <div class="operacion" role="text" aria-label="${planoPeriodico(it, idioma)}">${periodico(it, idioma)}</div>
  <p class="lectura">${tt(TX.ej2.lectura)} ${extendido(it, idioma)}</p>`;

export const enunciado3 = (it, { tt, idioma }) => `
  <p class="instruccion">${tt(TX.ej3.pregunta)}</p>
  <div class="operacion" role="text" aria-label="${planoPeriodico(it, idioma)}">${periodico(it, idioma)}</div>`;

export const enunciado4 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej4[it.tipo])(it.num, it.den)}</p>`;

/** El texto de cada opción del ejercicio 4, en el idioma. */
export function opcion4(it, id, idioma) {
  const f = formasDe(it);
  const euro = it.tipo === 'reparto';
  if (id === 'fraccion') return `${fraccionTexto(f.fraccion.num, f.fraccion.den)}${euro ? ' €' : ''}`;
  if (id === 'corta' || id === 'redondeada') return `${decimalTexto(f[id], idioma)} €`;
  if (id === 'decimal') return decimalTexto(f.decimal, idioma);
  return `${decimalTexto(f.porcentaje, idioma, 1)} %`;
}

// --- Explicaciones ------------------------------------------------------------------------

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

/** El final del «No lo sé» del ej. 1, con su artículo («The answer is a terminating decimal»). */
const RESPUESTA_TIPO = {
  exacto: { es: 'un decimal exacto', en: 'a terminating decimal' },
  puro: { es: 'un decimal periódico puro', en: 'a pure recurring decimal' },
  mixto: { es: 'un decimal periódico mixto', en: 'a mixed recurring decimal' },
};

export function explica1(it, { tt, idioma }) {
  const x = TX.ej1;
  const tipo = tipoEj1(it);
  const f = simplifica(it.num, it.den);
  const d = desarrollo(it.num, it.den);
  const paso1 = esReducible(it) ? `${tt(x.simplifica)(fraccionTexto(it.num, it.den), fraccionTexto(f.num, f.den))}.` : `${tt(x.ya_simple)}.`;
  const paso2 = `${tt(x.factores)}: ${cuenta(`${f.den} = ${factorizar(f.den)}`)}.`;
  const paso3 = `${tt(x[tipo])}. ${tt(x.comprobacion)}: ${cuenta(`${fraccionTexto(f.num, f.den)} = ${periodico(d, idioma)}`)}.`;
  return `${lista([paso1, paso2, paso3])}${final(tt, cuenta(tt(RESPUESTA_TIPO[tipo])))}`;
}

export function explica2(it, { tt, idioma }) {
  const x = TX.ej2;
  const r = respuestaEj2(it);
  const partes = `${cuenta(periodico(it, idioma))} = ${cuenta(extendido(it, idioma))}`;
  return `${lista([partes, `${tt(x.nombre[it.parte])}.`])}${final(tt, cuenta(r))}`; // el desarrollo acaba en «…»: sin punto detrás
}

export function explica3(it, { tt, idioma }) {
  const x = TX.ej3;
  const k = it.per.length;
  const a = it.ante.length;
  const sub = { num: generatrizSinSimplificar(it).num, den: generatrizSinSimplificar(it).den };
  const r = respuestaEj3(it);
  const m = Number(it.ent + it.ante + it.per);
  const n0 = Number(it.ent + it.ante);
  const sep = sepDec(idioma);
  const arriba = 10 ** (a + k);
  const abajo = 10 ** a;
  const lineaX = `x = ${periodico(it, idioma)}`;
  const grande = `${arriba}x = ${it.ent}${it.ante}${it.per}${sep}<span class="periodo">${it.per}</span>`;
  const cx = n => (n === 1 ? '' : n);
  const pequeno = `${cx(abajo)}x = ${it.ent}${it.ante}${sep}<span class="periodo">${it.per}</span>`;
  const resta = `${arriba}x − ${cx(abajo)}x = ${m} − ${n0}`;
  const simple = sub.num === r.num && sub.den === r.den ? '' : `= ${fraccionTexto(r.num, r.den)}`;
  const pasos = [
    `${cuenta(lineaX)}. ${tt(x.multiplica)}: ${cuenta(grande)}; ${cuenta(pequeno)}.`,
    `${cuenta(resta)} → ${cuenta(`${cx(sub.den)}x = ${sub.num}`)}.`,
    `${tt(x.despeja)}: ${cuenta(`x = ${fraccionTexto(sub.num, sub.den)} ${simple}`.trim())}.`,
  ];
  return `${lista(pasos)}${final(tt, cuenta(fraccionTexto(r.num, r.den)))}`;
}

export function explica4(it, { tt, idioma }) {
  const d = desarrollo(it.num, it.den);
  const x = TX.ej4;
  const ext = extendido(d, idioma, 2);
  const pasos = [`${tt(x.por_que)(it.num, it.den, ext)}.`, `${tt(x.redondeo)}.`];
  return `${lista(pasos)}${final(tt, cuenta(opcion4(it, 'fraccion', idioma)))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------------

/** Fallo: lo que escribió o eligió el alumno (HTML ya formado) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, escrito, textos) {
  const explica = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 }[ejercicio](it, textos);
  const encabezado = ejercicio === 1 || ejercicio === 4 ? TX.comunes.has_elegido : TX.comunes.tu_respuesta;
  return `<p>${textos.tt(encabezado)} ${cuenta(escrito)}.</p>${explica}`;
}
