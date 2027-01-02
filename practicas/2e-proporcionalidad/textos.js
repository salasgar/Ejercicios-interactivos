// Textos de «Problemas de proporcionalidad» de 2.º (ficha 22 del reparto P2E), siempre { es, en }. Las explicaciones («No lo
// sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import {
  respuestaDirecta, respuestaInversa, respuestaCompuesta, numDen, COMPUESTAS, NOMBRE_METODO,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const rotulo = (o, idioma) => (typeof o === 'string' ? o : o[idioma]);
/** 50 000 (espacio fino desde cinco cifras); el resto, sin separar. */
export const miles = n => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
export const conUnidad = (n, u, idioma) => {
  const uu = rotulo(u || '', idioma);
  if (uu === '') return String(n);
  return uu === '€' && idioma === 'en' ? `€${n}` : `${n} ${uu}`;
};
const mul = (a, b) => `${a} · ${b}`;
const fracHtml = (a, b) => `<span class="prop-frac"><span class="prop-frac__n">${a}</span><span class="prop-frac__d">${b}</span></span>`;

// --- Contextos del ejercicio 1 (directa) --------------------------------------------------------
// `ux`, `uy`: unidades; `nx`, `ny`: las magnitudes con artículo, para «más … , más …».

export const CTX1 = {
  fruta: {
    ux: 'kg', uy: '€', nx: P('los kilos de naranjas', 'the kilos of oranges'), ny: P('el precio', 'the price'),
    txt: ({ a, b, c }) => P(`${a} kg de naranjas cuestan ${b} €. Todos los kilos cuestan lo mismo. ¿Cuánto cuestan ${c} kg?`,
      `${a} kg of oranges cost €${b}. Every kilo costs the same. How much do ${c} kg cost?`),
  },
  entradas: {
    ux: P('entradas', 'tickets'), uy: '€', nx: P('las entradas', 'the tickets'), ny: P('el precio', 'the price'),
    txt: ({ a, b, c }) => P(`${a} entradas de cine cuestan ${b} €. Todas valen lo mismo. ¿Cuánto cuestan ${c} entradas?`,
      `${a} cinema tickets cost €${b}. They all cost the same. How much do ${c} tickets cost?`),
  },
  trabajo: {
    ux: P('h', 'h'), uy: '€', nx: P('las horas de trabajo', 'the hours of work'), ny: P('lo que se cobra', 'the pay'),
    txt: ({ a, b, c }) => P(`En ${a} horas de trabajo, una persona cobra ${b} €. Cobra lo mismo cada hora. ¿Cuánto cobra en ${c} horas?`,
      `In ${a} hours of work, a person earns €${b}. The pay is the same every hour. How much does the person earn in ${c} hours?`),
  },
  receta: {
    ux: P('personas', 'people'), uy: 'g', nx: P('las personas', 'the people'), ny: P('los gramos de harina', 'the grams of flour'),
    txt: ({ a, b, c }) => P(`Una receta para ${a} personas lleva ${b} g de harina. ¿Cuántos gramos de harina lleva la misma receta para ${c} personas?`,
      `A recipe for ${a} people uses ${b} g of flour. How many grams of flour does the same recipe use for ${c} people?`),
  },
  grifo: {
    ux: 'min', uy: 'L', nx: P('los minutos', 'the minutes'), ny: P('los litros de agua', 'the litres of water'),
    txt: ({ a, b, c }) => P(`Un grifo echa ${b} L de agua en ${a} min. Echa siempre el mismo caudal. ¿Cuántos litros echa en ${c} min?`,
      `A tap gives ${b} L of water in ${a} min. The flow is always the same. How many litres does it give in ${c} min?`),
  },
  coche: {
    ux: 'km', uy: 'L', nx: P('los kilómetros', 'the kilometres'), ny: P('la gasolina gastada', 'the petrol used'),
    txt: ({ a, b, c }) => P(`Un coche gasta ${b} L de gasolina en ${a} km. Gasta lo mismo cada kilómetro. ¿Cuántos litros gasta en ${c} km?`,
      `A car uses ${b} L of petrol in ${a} km. It uses the same amount every kilometre. How many litres does it use in ${c} km?`),
  },
  vueltas: {
    ux: P('vueltas', 'laps'), uy: 'min', nx: P('las vueltas', 'the laps'), ny: P('los minutos', 'the minutes'),
    txt: ({ a, b, c }) => P(`Una atleta tarda ${b} min en dar ${a} vueltas a una pista. Corre siempre al mismo ritmo. ¿Cuántos minutos tarda en dar ${c} vueltas?`,
      `An athlete takes ${b} min to run ${a} laps of a track. She always runs at the same pace. How many minutes does she take to run ${c} laps?`),
  },
};

// --- Contextos del ejercicio 2 (inversa) ---------------------------------------------------------

export const CTX2 = {
  obreros: {
    ux: P('obreros', 'workers'), uy: P('días', 'days'), nx: P('los obreros', 'the workers'), ny: P('los días', 'the days'),
    txt: ({ a, b, c }) => P(`${a} obreros, todos al mismo ritmo, hacen una obra en ${b} días. ¿Cuántos días tardan ${c} obreros en hacer la misma obra?`,
      `${a} workers, all at the same rate, do a job in ${b} days. How many days do ${c} workers take to do the same job?`),
  },
  grifos: {
    ux: P('grifos', 'taps'), uy: 'h', nx: P('los grifos', 'the taps'), ny: P('las horas', 'the hours'),
    txt: ({ a, b, c }) => P(`${a} grifos iguales llenan un depósito en ${b} h. ¿Cuántas horas tardan ${c} grifos iguales en llenar el mismo depósito?`,
      `${a} identical taps fill a tank in ${b} h. How many hours do ${c} identical taps take to fill the same tank?`),
  },
  amigos: {
    ux: P('amigos', 'friends'), uy: '€', nx: P('los amigos', 'the friends'), ny: P('lo que paga cada uno', 'what each one pays'),
    txt: ({ a, b, c }) => P(`${a} amigos pagan a partes iguales un regalo y cada uno pone ${b} €. Si en vez de ${a} fueran ${c} amigos, ¿cuánto pondría cada uno?`,
      `${a} friends share the cost of a present equally and each pays €${b}. If there were ${c} friends instead of ${a}, how much would each one pay?`),
  },
  velocidad: {
    ux: 'km/h', uy: 'h', nx: P('la velocidad', 'the speed'), ny: P('las horas de viaje', 'the hours of the journey'),
    txt: ({ a, b, c }) => P(`Un coche tarda ${b} h en hacer un viaje a ${a} km/h. ¿Cuántas horas tardaría en el mismo viaje a ${c} km/h?`,
      `A car takes ${b} h to make a journey at ${a} km/h. How many hours would it take to make the same journey at ${c} km/h?`),
  },
  paginas: {
    ux: P('páginas por día', 'pages a day'), uy: P('días', 'days'), nx: P('las páginas por día', 'the pages a day'), ny: P('los días', 'the days'),
    txt: ({ a, b, c }) => P(`Una persona lee ${a} páginas al día y acaba un libro en ${b} días. ¿Cuántos días tardaría en acabar el mismo libro leyendo ${c} páginas al día?`,
      `A person reads ${a} pages a day and finishes a book in ${b} days. How many days would it take to finish the same book reading ${c} pages a day?`),
  },
  pienso: {
    ux: P('vacas', 'cows'), uy: P('días', 'days'), nx: P('las vacas', 'the cows'), ny: P('los días que dura el pienso', 'the days the feed lasts'),
    txt: ({ a, b, c }) => P(`El pienso de una granja dura ${b} días a ${a} vacas, que comen lo mismo cada día. ¿Cuántos días durará el mismo pienso a ${c} vacas?`,
      `The feed on a farm lasts ${b} days for ${a} cows, which eat the same amount every day. How many days will the same feed last for ${c} cows?`),
  },
};

// --- Contextos del ejercicio 3 (compuesta) -------------------------------------------------------
// `mag`: [incógnita, primera, segunda] con su nombre; `uy`: unidad de la incógnita.

export const CTX3 = {
  zanja: {
    uy: 'm', mag: [P('metros de zanja', 'metres of trench'), P('obreros', 'workers'), P('días', 'days')],
    txt: ({ u0, d1, d2 }) => P(`${d1[0]} obreros, todos al mismo ritmo, abren ${u0} m de zanja en ${d2[0]} días. ¿Cuántos metros abren ${d1[1]} obreros en ${d2[1]} días?`,
      `${d1[0]} workers, all at the same rate, dig ${u0} m of trench in ${d2[0]} days. How many metres do ${d1[1]} workers dig in ${d2[1]} days?`),
  },
  obra: {
    uy: P('días', 'days'), mag: [P('días', 'days'), P('obreros', 'workers'), P('horas al día', 'hours a day')],
    txt: ({ u0, d1, d2 }) => P(`${d1[0]} obreros, trabajando ${d2[0]} horas al día, terminan una obra en ${u0} días. ¿Cuántos días tardan ${d1[1]} obreros, al mismo ritmo, trabajando ${d2[1]} horas al día?`,
      `${d1[0]} workers, working ${d2[0]} hours a day, finish a job in ${u0} days. How many days do ${d1[1]} workers, at the same rate, take working ${d2[1]} hours a day?`),
  },
  impresoras: {
    uy: P('páginas', 'pages'), mag: [P('páginas', 'pages'), P('impresoras', 'printers'), P('minutos', 'minutes')],
    txt: ({ u0, d1, d2 }) => P(`${d1[0]} impresoras iguales imprimen ${miles(u0)} páginas en ${d2[0]} min. ¿Cuántas páginas imprimen ${d1[1]} impresoras en ${d2[1]} min?`,
      `${d1[0]} identical printers print ${miles(u0)} pages in ${d2[0]} min. How many pages do ${d1[1]} printers print in ${d2[1]} min?`),
  },
  pienso: {
    uy: P('días', 'days'), mag: [P('días', 'days'), P('vacas', 'cows'), P('kilos de pienso', 'kilos of feed')],
    txt: ({ u0, d1, d2 }) => P(`${d1[0]} vacas tienen ${miles(d2[0])} kg de pienso para ${u0} días. ¿Para cuántos días les bastarán ${miles(d2[1])} kg de pienso a ${d1[1]} vacas? (Todas comen lo mismo cada día.)`,
      `${d1[0]} cows have ${miles(d2[0])} kg of feed for ${u0} days. How many days will ${miles(d2[1])} kg of feed last for ${d1[1]} cows? (They all eat the same each day.)`),
  },
  embotellado: {
    uy: 'h', mag: [P('horas', 'hours'), P('máquinas', 'machines'), P('botellas', 'bottles')],
    txt: ({ u0, d1, d2 }) => P(`${d1[0]} máquinas iguales embotellan ${miles(d2[0])} botellas en ${u0} h. ¿Cuántas horas tardan ${d1[1]} máquinas en embotellar ${miles(d2[1])} botellas?`,
      `${d1[0]} identical machines bottle ${miles(d2[0])} bottles in ${u0} h. How many hours do ${d1[1]} machines take to bottle ${miles(d2[1])} bottles?`),
  },
};

export const unidadEj1 = it => CTX1[it.ctx].uy;
export const unidadEj2 = it => CTX2[it.ctx].uy;
export const unidadEj3 = it => CTX3[it.ctx].uy;

// --- Textos generales ------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Directa', 'Direct proportion'), detalle: P('Regla de tres directa', 'Direct rule of three') },
    { nombre: P('Inversa', 'Inverse proportion'), detalle: P('Más de una cosa, menos de la otra', 'More of one, less of the other') },
    { nombre: P('Compuesta', 'Compound proportion'), detalle: P('Dos magnitudes que cambian a la vez', 'Two magnitudes that change together') },
    { nombre: P('¿Qué método?', 'Which method?'), detalle: P('Elige el tipo de problema', 'Choose the type of problem') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    has_elegido: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Dos cantidades son <strong>directamente proporcionales</strong> si, al multiplicar una por un número, la otra se multiplica por el mismo número.</p>
        <p>Se ordenan los datos y se hace la <strong>regla de tres</strong>: se multiplica en cruz y se divide entre el dato que queda solo. También puedes <strong>reducir a la unidad</strong>: cuánto vale 1 y después multiplicar.</p>
        <p><strong>4 kg cuestan 10 € → 6 kg cuestan x. x = 10 · 6 : 4 = 60 : 4 = 15 €.</strong></p>`,
      `<h2>How it works</h2>
        <p>Two amounts are <strong>directly proportional</strong> if, when you multiply one by a number, the other is multiplied by the same number.</p>
        <p>Write the data in order and use the <strong>rule of three</strong>: multiply crosswise and divide by the value that is left on its own. You can also <strong>reduce to one unit</strong>: find the value of 1 and then multiply.</p>
        <p><strong>4 kg cost €10 → 6 kg cost x. x = 10 · 6 : 4 = 60 : 4 = €15.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej2: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Dos cantidades son <strong>inversamente proporcionales</strong> si, al multiplicar una por un número, la otra se <strong>divide</strong> entre ese número. Su <strong>producto</strong> es siempre el mismo.</p>
        <p>Se calcula el producto con los datos que se conocen y se divide entre la nueva cantidad.</p>
        <p><strong>4 obreros tardan 6 días → 8 obreros tardan x. 4 · 6 = 24 → x = 24 : 8 = 3 días.</strong></p>`,
      `<h2>How it works</h2>
        <p>Two amounts are <strong>inversely proportional</strong> if, when you multiply one by a number, the other is <strong>divided</strong> by that number. Their <strong>product</strong> is always the same.</p>
        <p>Work out the product with the known data and divide by the new amount.</p>
        <p><strong>4 workers take 6 days → 8 workers take x. 4 · 6 = 24 → x = 24 : 8 = 3 days.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>En una proporcionalidad <strong>compuesta</strong> la incógnita depende de <strong>dos</strong> magnitudes a la vez. Se estudia cada una por separado: si al aumentar la magnitud también aumenta la incógnita, es <strong>directa</strong>; si disminuye, es <strong>inversa</strong>.</p>
        <p>Se parte del dato que ya se sabe y se multiplica por una razón por cada magnitud: <strong>después : antes</strong> si es directa y <strong>antes : después</strong> si es inversa.</p>
        <p><strong>3 obreros abren 60 m en 4 días. ¿Y 6 obreros en 2 días? Obreros: directa (6 : 3). Días: directa (2 : 4). x = 60 · 6/3 · 2/4 = 60.</strong></p>`,
      `<h2>How it works</h2>
        <p>In <strong>compound</strong> proportion the unknown depends on <strong>two</strong> magnitudes at once. Study each one separately: if, when the magnitude goes up, the unknown also goes up, it is <strong>direct</strong>; if it goes down, it is <strong>inverse</strong>.</p>
        <p>Start from the value you already know and multiply by one ratio for each magnitude: <strong>after : before</strong> if it is direct and <strong>before : after</strong> if it is inverse.</p>
        <p><strong>3 workers dig 60 m in 4 days. What about 6 workers in 2 days? Workers: direct (6 : 3). Days: direct (2 : 4). x = 60 · 6/3 · 2/4 = 60.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej4: {
    introduccion: P(
      `<h2>Cómo se reconoce</h2>
        <p>Antes de calcular hay que saber <strong>qué tipo de problema es</strong>. Fíjate en lo que dice el enunciado:</p>
        <ul>
          <li><strong>Directa</strong>: dos cantidades; si una sube, la otra sube en la misma proporción.</li>
          <li><strong>Inversa</strong>: dos cantidades; si una sube, la otra baja (su producto no cambia).</li>
          <li><strong>Compuesta</strong>: la incógnita depende de dos magnitudes a la vez.</li>
          <li><strong>Porcentaje</strong>: aparece un «tanto por ciento» o se pide uno.</li>
          <li><strong>Reparto</strong>: un total se divide en partes proporcionales a unos datos.</li>
          <li><strong>Escala</strong>: se pasa de una medida del mapa, el plano o la maqueta a la real.</li>
        </ul>`,
      `<h2>How to recognise it</h2>
        <p>Before calculating you have to know <strong>what type of problem it is</strong>. Look at what the statement says:</p>
        <ul>
          <li><strong>Direct</strong>: two amounts; if one goes up, the other goes up in the same proportion.</li>
          <li><strong>Inverse</strong>: two amounts; if one goes up, the other goes down (their product does not change).</li>
          <li><strong>Compound</strong>: the unknown depends on two magnitudes at once.</li>
          <li><strong>Percentage</strong>: a «per cent» appears or one is asked for.</li>
          <li><strong>Sharing</strong>: a total is split into parts proportional to some data.</li>
          <li><strong>Scale</strong>: you go from a measurement on the map, plan or model to the real one.</li>
        </ul>`,
    ),
    pregunta: P('¿Qué tipo de problema es?', 'What type of problem is it?'),
  },
  pista: {
    'inversa-en-directa': P('En la directa no se multiplican los dos datos: se multiplica en cruz y se divide.', 'In direct proportion you do not multiply the two data: you multiply crosswise and then divide.'),
    'suma-lo-mismo': P('En una proporción se multiplica, no se suma: si una cantidad se hace el triple, la otra también.', 'In a proportion you multiply, not add: if one amount becomes three times bigger, so does the other.'),
    'compensa-con-la-resta': P('En la inversa no se resta lo que sube la otra: es el producto el que se mantiene.', 'In inverse proportion you do not subtract what the other goes up by: the product is what stays the same.'),
    'producto-sin-dividir': P('Multiplicar no basta: después hay que dividir entre el dato que queda solo.', 'Multiplying is not enough: then you must divide by the value that is left on its own.'),
    'cociente-al-reves': P('Has dividido al revés: pon la incógnita y su dato en el mismo lado antes de dividir.', 'You divided the wrong way round: put the unknown and its value on the same side before dividing.'),
    'directa-en-inversa': P('Aquí, al aumentar una cantidad la otra disminuye: no es la regla de tres directa.', 'Here, when one amount goes up the other goes down: it is not the direct rule of three.'),
    'olvida-dividir': P('Has calculado el producto, pero aún falta dividir entre la nueva cantidad.', 'You worked out the product, but you still have to divide by the new amount.'),
    'todas-directas': P('Piensa en cada magnitud por separado: si al subirla la incógnita baja, es inversa.', 'Think about each magnitude separately: if the unknown goes down when it goes up, it is inverse.'),
    'todas-inversas': P('Piensa en cada magnitud por separado: si al subirla la incógnita también sube, es directa.', 'Think about each magnitude separately: if the unknown also goes up when it goes up, it is direct.'),
    'olvida-una-magnitud': P('En el enunciado cambian dos magnitudes: cada una aporta su razón.', 'Two magnitudes change in the statement: each one contributes its ratio.'),
  },
  metodo: {
    directa: P('Hay dos cantidades y, si una se multiplica por un número, la otra se multiplica por el mismo: es proporcionalidad directa.', 'There are two amounts and, if one is multiplied by a number, the other is multiplied by the same number: it is direct proportion.'),
    inversa: P('Hay dos cantidades y, si una se multiplica por un número, la otra se divide entre él (su producto no cambia): es proporcionalidad inversa.', 'There are two amounts and, if one is multiplied by a number, the other is divided by it (their product does not change): it is inverse proportion.'),
    compuesta: P('La incógnita depende de dos magnitudes a la vez, y hay que ver si cada una es directa o inversa: es proporcionalidad compuesta.', 'The unknown depends on two magnitudes at once, and you have to see whether each one is direct or inverse: it is compound proportion.'),
    porcentaje: P('El problema habla de un «tanto por ciento» (o pide uno): es un problema de porcentajes.', 'The problem talks about a «per cent» (or asks for one): it is a percentage problem.'),
    reparto: P('Hay un total que se divide en partes proporcionales a unos datos: es un reparto proporcional.', 'A total is divided into parts proportional to some data: it is proportional sharing.'),
    escala: P('Se pasa de una medida del mapa, el plano o la maqueta a la real, y la escala dice cuántas veces es mayor: es un problema de escala.', 'You go from a measurement on the map, plan or model to the real one, and the scale says how many times bigger it is: it is a scale problem.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;

// --- Ejercicios 1 y 2: una regla de tres ----------------------------------------------------------

const Ej1 = it => CTX1[it.ctx];
const Ej2 = it => CTX2[it.ctx];
export const enunciado1 = (it, idioma) => `<p class="problema">${Ej1(it).txt(it)[idioma]}</p><p class="instruccion">${TX.ej1.pregunta[idioma]}</p>`;
export const enunciado2 = (it, idioma) => `<p class="problema">${Ej2(it).txt(it)[idioma]}</p><p class="instruccion">${TX.ej2.pregunta[idioma]}</p>`;

export function explica1(it, { tt, idioma }) {
  const C = Ej1(it);
  const x = respuestaDirecta(it);
  const ux = tt(P(rotulo(C.ux, 'es'), rotulo(C.ux, 'en')));
  return `${lista([
    `${tt(P('Ordena los datos', 'Put the data in order'))}: ${cuenta(`${it.a} ${ux} → ${conUnidad(it.b, C.uy, idioma)}`)} ${tt(P('y', 'and'))} ${cuenta(`${it.c} ${ux} → x`)}`,
    tt(P(`Es directa: ${C.nx.es} y ${C.ny.es} aumentan a la vez.`, `It is direct: ${C.nx.en} and ${C.ny.en} go up together.`)),
    `${tt(P('Regla de tres', 'Rule of three'))}: ${cuenta(`x = ${it.b} · ${it.c} : ${it.a} = ${it.b * it.c} : ${it.a} = ${x}`)}`,
  ])}${final(tt, conUnidad(x, C.uy, idioma))}`;
}

export function explica2(it, { tt, idioma }) {
  const C = Ej2(it);
  const x = respuestaInversa(it);
  const ux = tt(P(rotulo(C.ux, 'es'), rotulo(C.ux, 'en')));
  return `${lista([
    `${tt(P('Ordena los datos', 'Put the data in order'))}: ${cuenta(`${it.a} ${ux} → ${conUnidad(it.b, C.uy, idioma)}`)} ${tt(P('y', 'and'))} ${cuenta(`${it.c} ${ux} → x`)}`,
    tt(P(`Es inversa: ${C.nx.es} y ${C.ny.es} van en sentido contrario (si una aumenta, la otra disminuye).`, `It is inverse: ${C.nx.en} and ${C.ny.en} go in opposite directions (when one goes up, the other goes down).`)),
    `${tt(P('El producto no cambia', 'The product does not change'))}: ${cuenta(`${it.a} · ${it.b} = ${it.a * it.b}`)}`,
    `${tt(P('Divide entre la nueva cantidad', 'Divide by the new amount'))}: ${cuenta(`x = ${it.a * it.b} : ${it.c} = ${x}`)}`,
  ])}${final(tt, conUnidad(x, C.uy, idioma))}`;
}

// --- Ejercicio 3: compuesta -------------------------------------------------------------------------

export const enunciado3 = (it, idioma) => `<p class="problema">${CTX3[it.ctx].txt(it)[idioma]}</p><p class="instruccion">${TX.ej3.pregunta[idioma]}</p>`;

const REL = { directa: P('directa', 'direct'), inversa: P('inversa', 'inverse') };
const SENTIDO = {
  directa: P('al aumentar, la incógnita también aumenta', 'when it goes up, the unknown goes up too'),
  inversa: P('al aumentar, la incógnita disminuye', 'when it goes up, the unknown goes down'),
};

/** La tabla de magnitudes (antes, después, relación con la incógnita) del feedback y de «No lo sé». */
export function tablaMagnitudes(it, { tt }) {
  const C = CTX3[it.ctx], rel = COMPUESTAS[it.ctx].rel;
  // Tarea 77: la relación con la incógnita va debajo del nombre de la magnitud (con una cuarta columna, a 375 px no cabía).
  const fila = (nombre, antes, despues, r) => `<tr><th scope="row"><span class="nombre-magnitud">${tt(nombre)}</span>${r ? `<span class="rel-magnitud">${r}</span>` : ''}</th><td>${antes}</td><td>${despues}</td></tr>`;
  return `<div class="tabla-prop-caja"><table class="tabla-prop">
    <tr><th scope="col"></th><th scope="col">${tt(P('Antes', 'Before'))}</th><th scope="col">${tt(P('Después', 'After'))}</th></tr>
    ${fila(C.mag[1], miles(it.d1[0]), miles(it.d1[1]), tt(REL[rel[0]]))}
    ${fila(C.mag[2], miles(it.d2[0]), miles(it.d2[1]), tt(REL[rel[1]]))}
    ${fila(C.mag[0], miles(it.u0), 'x', '')}
  </table></div>`;
}

export function explica3(it, { tt, idioma }) {
  const C = CTX3[it.ctx], rel = COMPUESTAS[it.ctx].rel;
  const x = respuestaCompuesta(it);
  const { n, d } = numDen(it);
  const [r1, r2] = rel.map((r, i) => {
    const [b, a] = i === 0 ? it.d1 : it.d2;
    return r === 'directa' ? [a, b] : [b, a];
  });
  return `${tablaMagnitudes(it, { tt })}${lista([
    `${tt(P('Primera magnitud', 'First magnitude'))} (${tt(C.mag[1])}): ${tt(SENTIDO[rel[0]])} → ${tt(REL[rel[0]])}; ${tt(P('razón', 'ratio'))} ${cuenta(fracHtml(r1[0], r1[1]))}`,
    `${tt(P('Segunda magnitud', 'Second magnitude'))} (${tt(C.mag[2])}): ${tt(SENTIDO[rel[1]])} → ${tt(REL[rel[1]])}; ${tt(P('razón', 'ratio'))} ${cuenta(fracHtml(r2[0], r2[1]))}`,
    `${tt(P('Multiplica el dato por las dos razones', 'Multiply the known value by the two ratios'))}: ${cuenta(`x = ${miles(it.u0)} · ${r1[0]}/${r1[1]} · ${r2[0]}/${r2[1]} = ${miles(it.u0 * n)} : ${miles(d)} = ${miles(x)}`)}`,
  ])}${final(tt, conUnidad(miles(x), C.uy, idioma))}`;
}

// --- Ejercicio 4: ¿qué método? ---------------------------------------------------------------------

const pct = (n, idioma) => (idioma === 'es' ? `${n} %` : `${n}%`);
const eur = (n, idioma) => (idioma === 'es' ? `${miles(n)} €` : `€${miles(n)}`);

const TXT_SUB = {
  descuento: ({ p, r }, i) => P(`Una chaqueta cuesta ${eur(p, 'es')} y tiene un descuento del ${pct(r, 'es')}. ¿Cuánto hay que pagar por ella?`,
    `A jacket costs ${eur(p, 'en')} and has a discount of ${pct(r, 'en')}. How much do you have to pay for it?`),
  alumnos: ({ n, r }) => P(`En un instituto de ${miles(n)} alumnos, el ${pct(r, 'es')} viene en autobús. ¿Cuántos alumnos vienen en autobús?`,
    `In a school with ${miles(n)} students, ${pct(r, 'en')} come by bus. How many students come by bus?`),
  acierto: ({ a, t }) => P(`Una alumna ha acertado ${a} de las ${t} preguntas de un examen. ¿Qué porcentaje de las preguntas ha acertado?`,
    `A student got ${a} of the ${t} questions in a test right. What percentage of the questions did she get right?`),
  loteria: ({ x, y, z, T }) => P(`Tres amigos ponen ${eur(x, 'es')}, ${eur(y, 'es')} y ${eur(z, 'es')} para comprar lotería y ganan ${eur(T, 'es')}. Quieren repartir el premio en partes proporcionales a lo que puso cada uno. ¿Cuánto recibe cada uno?`,
    `Three friends put in ${eur(x, 'en')}, ${eur(y, 'en')} and ${eur(z, 'en')} to buy lottery tickets and win ${eur(T, 'en')}. They want to share the prize in parts proportional to what each one put in. How much does each one get?`),
  hermanos: ({ e1, e2, T }) => P(`Se reparten ${eur(T, 'es')} entre dos hermanos en partes proporcionales a sus edades, ${e1} y ${e2} años. ¿Cuánto recibe cada uno?`,
    `${eur(T, 'en')} are shared between two siblings in parts proportional to their ages, ${e1} and ${e2}. How much does each one get?`),
  socios: ({ x, y, z, T }) => P(`Tres socios invirtieron ${eur(x, 'es')}, ${eur(y, 'es')} y ${eur(z, 'es')} en un negocio y ganaron ${eur(T, 'es')}. Se reparten las ganancias en partes proporcionales a lo invertido. ¿Cuánto le toca a cada uno?`,
    `Three partners invested ${eur(x, 'en')}, ${eur(y, 'en')} and ${eur(z, 'en')} in a business and made a profit of ${eur(T, 'en')}. They share the profit in parts proportional to what they invested. How much does each one get?`),
  mapa: ({ E, d }) => P(`En un mapa a escala 1 : ${miles(E)}, dos ciudades están a ${d} cm. ¿A qué distancia real están?`,
    `On a map with a scale of 1 : ${miles(E)}, two cities are ${d} cm apart. What is the real distance between them?`),
  plano: ({ E, d }) => P(`En el plano de una casa, a escala 1 : ${E}, una pared mide ${d} cm. ¿Cuánto mide la pared en la realidad?`,
    `On the plan of a house, with a scale of 1 : ${E}, a wall measures ${d} cm. How long is the wall in real life?`),
  maqueta: ({ E, d }) => P(`Una maqueta de un edificio, a escala 1 : ${E}, mide ${d} cm de alto. ¿Cuánto mide de alto el edificio?`,
    `A model of a building, with a scale of 1 : ${E}, is ${d} cm tall. How tall is the building?`),
};

export function textoProblema4(it, idioma) {
  const { metodo, sub } = it;
  if (metodo === 'directa') return Ej1(sub).txt(sub)[idioma];
  if (metodo === 'inversa') return Ej2(sub).txt(sub)[idioma];
  if (metodo === 'compuesta') return CTX3[sub.ctx].txt(sub)[idioma];
  return TXT_SUB[sub.tpl](sub)[idioma];
}

export function enunciadoMetodo(it, idioma) {
  return `<p class="problema">${textoProblema4(it, idioma)}</p><p class="instruccion">${TX.ej4.pregunta[idioma]}</p>`;
}

export function explica4(it, { tt }) {
  const nombre = tt(NOMBRE_METODO[it.metodo]);
  return `${lista([
    // Punto y no dos puntos: lo que sigue es una frase con su mayúscula («…el problema. La incógnita…»).
    `${tt(P('Lee qué relaciona el problema', 'Read what the problem relates'))}. ${tt(TX.metodo[it.metodo])}`,
  ])}${final(tt, nombre)}`;
}

export function feedback4(it, elegido, { tt }) {
  return `<p>${tt(TX.comunes.has_elegido)} ${cuenta(tt(NOMBRE_METODO[elegido]))}.</p>${explica4(it, { tt })}`;
}

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
