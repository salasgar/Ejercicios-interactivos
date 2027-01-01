// Textos de «Porcentajes» de 2.º (ficha 23 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import {
  rac, comoDecimal, respuesta1, respuesta3, respuesta4, valor2, correcta2,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const rotulo = (o, idioma) => (typeof o === 'string' ? o : o[idioma]);
const fracHtml = (a, b) => `<span class="prop-frac"><span class="prop-frac__n">${a}</span><span class="prop-frac__d">${b}</span></span>`;

/** 50 000 (espacio fino desde cinco cifras en la parte entera); coma decimal en español y punto en inglés. */
export function fmt(r, idioma) {
  const v = typeof r === 'number' ? { m: r, k: 0 } : comoDecimal(r);
  if (!v) throw new Error(`no es un decimal exacto: ${JSON.stringify(r)}`);
  const dig = String(Math.abs(v.m)).padStart(v.k + 1, '0');
  let entera = dig.slice(0, dig.length - v.k);
  if (entera.length >= 5) entera = entera.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return entera + (v.k ? (idioma === 'en' ? '.' : ',') + dig.slice(dig.length - v.k) : '');
}
/** Un porcentaje dado en décimas: 125 → «12,5 %» / «12.5%». */
export const pct = (t, idioma) => (idioma === 'en' ? `${fmt(rac(t, 10), idioma)}%` : `${fmt(rac(t, 10), idioma)} %`);
export const conUnidad = (n, u, idioma) => {
  const uu = rotulo(u || '', idioma);
  if (uu === '') return String(n);
  if (uu === '%') return idioma === 'en' ? `${n}%` : `${n} %`;
  return uu === '€' && idioma === 'en' ? `€${n}` : `${n} ${uu}`;
};
const ambos = f => P(f('es'), f('en'));

// --- Ejercicio 1: tres escrituras -----------------------------------------------------------------

export const unidadEj1 = it => (it.tpl === 'pct-dec' ? '' : '%');

export function enunciado1(it, idioma) {
  const instr = P('Escribe solo el número.', 'Write only the number.')[idioma];
  if (it.tpl === 'pct-dec') return `<p class="problema">${P(`Escribe ${pct(it.t, 'es')} como número decimal.`, `Write ${pct(it.t, 'en')} as a decimal number.`)[idioma]}</p><p class="instruccion">${instr}</p>`;
  if (it.tpl === 'dec-pct') return `<p class="problema">${P(`Escribe el número ${fmt(rac(it.t, 1000), 'es')} como porcentaje.`, `Write the number ${fmt(rac(it.t, 1000), 'en')} as a percentage.`)[idioma]}</p><p class="instruccion">${instr}</p>`;
  return `<p class="problema">${P('Escribe la fracción', 'Write the fraction')[idioma]} ${fracHtml(it.n, it.d)} ${P('como porcentaje.', 'as a percentage.')[idioma]}</p><p class="instruccion">${instr}</p>`;
}

export function explica1(it, { tt, idioma }) {
  const a = respuesta1(it);
  const A = fmt(a, idioma);
  if (it.tpl === 'pct-dec') {
    return `${lista([
      tt(P('Un porcentaje es «por cada 100»: se divide entre 100.', 'A percentage is «out of every 100»: you divide by 100.')),
      `${tt(P('Divide entre 100 (mueve la coma dos lugares a la izquierda)', 'Divide by 100 (move the decimal point two places to the left)'))}: ${cuenta(`${fmt(rac(it.t, 10), idioma)} : 100 = ${A}`)}`,
    ])}${final(tt, A)}`;
  }
  if (it.tpl === 'dec-pct') {
    const d = fmt(rac(it.t, 1000), idioma);
    return `${lista([
      tt(P('Para pasar a porcentaje se multiplica por 100.', 'To change to a percentage you multiply by 100.')),
      `${tt(P('Multiplica por 100 (mueve la coma dos lugares a la derecha)', 'Multiply by 100 (move the decimal point two places to the right)'))}: ${cuenta(`${d} · 100 = ${A}`)}`,
    ])}${final(tt, conUnidad(A, '%', idioma))}`;
  }
  const c = fmt(rac(it.n, it.d), idioma);
  return `${lista([
    `${tt(P('Divide el numerador entre el denominador', 'Divide the numerator by the denominator'))}: ${cuenta(`${it.n} : ${it.d} = ${c}`)}`,
    `${tt(P('Multiplica por 100', 'Multiply by 100'))}: ${cuenta(`${c} · 100 = ${A}`)}`,
  ])}${final(tt, conUnidad(A, '%', idioma))}`;
}

// --- Ejercicio 2: interpretar -----------------------------------------------------------------------
// `txt(p)`: la situación; `op(x)`: la opción con el número x.

const CTX2 = {
  socios: {
    txt: p => P(`Este año, un club tiene el ${p.es} de los socios que tenía el año pasado.`, `This year, a club has ${p.en} of the members it had last year.`),
    op: x => P(`Tiene ${x.es} veces los socios del año pasado`, `It has ${x.en} times last year’s members`),
  },
  visitas: {
    txt: p => P(`Este año, un museo ha recibido el ${p.es} de las visitas del año pasado.`, `This year, a museum has had ${p.en} of last year’s visits.`),
    op: x => P(`Ha recibido ${x.es} veces las visitas del año pasado`, `It has had ${x.en} times last year’s visits`),
  },
  precio: {
    txt: p => P(`Hoy, una entrada cuesta el ${p.es} de lo que costaba hace dos años.`, `Today, a ticket costs ${p.en} of what it cost two years ago.`),
    op: x => P(`Hoy cuesta ${x.es} veces lo que costaba hace dos años`, `Today it costs ${x.en} times what it cost two years ago`),
  },
  produccion: {
    txt: p => P(`Este año, una fábrica hace el ${p.es} de las bicicletas que hizo el año pasado.`, `This year, a factory makes ${p.en} of the bicycles it made last year.`),
    op: x => P(`Hace ${x.es} veces las bicicletas del año pasado`, `It makes ${x.en} times last year’s bicycles`),
  },
  poblacion: {
    txt: p => P(`Hoy, un pueblo tiene el ${p.es} de los habitantes que tenía hace 20 años.`, `Today, a town has ${p.en} of the inhabitants it had 20 years ago.`),
    op: x => P(`Tiene ${x.es} veces los habitantes de hace 20 años`, `It has ${x.en} times the inhabitants it had 20 years ago`),
  },
  piezas: {
    txt: p => P(`El ${p.es} de las piezas que fabrica una máquina sale defectuoso.`, `${p.en} of the parts a machine makes are faulty.`),
    op: x => P(`${x.es} de cada 1000 piezas salen defectuosas`, `${x.en} out of every 1000 parts are faulty`),
  },
  huevos: {
    txt: p => P(`El ${p.es} de los huevos que lleva un camión llega roto.`, `${p.en} of the eggs a lorry carries arrive broken.`),
    op: x => P(`${x.es} de cada 1000 huevos llegan rotos`, `${x.en} out of every 1000 eggs arrive broken`),
  },
  cartas: {
    txt: p => P(`El ${p.es} de las cartas que reparte un servicio de correos se pierde.`, `${p.en} of the letters a postal service delivers get lost.`),
    op: x => P(`${x.es} de cada 1000 cartas se pierden`, `${x.en} out of every 1000 letters get lost`),
  },
  vuelos: {
    txt: p => P(`El ${p.es} de los vuelos de una compañía sale con más de 3 horas de retraso.`, `${p.en} of an airline’s flights leave more than 3 hours late.`),
    op: x => P(`${x.es} de cada 1000 vuelos salen con más de 3 horas de retraso`, `${x.en} out of every 1000 flights leave more than 3 hours late`),
  },
};

const MAS_QUE = P('más que antes', 'more than before');
const MENOS_QUE = P('menos que antes', 'less than before');
/** El texto de una opción (un racional) en el idioma dado. */
export function textoOpcion2(it, r, idioma) {
  const x = ambos(l => fmt(r, l));
  const base = CTX2[it.ctx].op(x)[idioma];
  if (it.tpl === 'menos') return base;
  return `${base} (${(r.n > r.d ? MAS_QUE : MENOS_QUE)[idioma]})`;
}

export function enunciado2(it, idioma) {
  const p = ambos(l => pct(it.t, l));
  return `<p class="problema">${CTX2[it.ctx].txt(p)[idioma]}</p><p class="instruccion">${TX.ej2.pregunta[idioma]}</p>`;
}

export function explica2(it, { tt, idioma }) {
  const buena = textoOpcion2(it, it.opciones[correcta2(it)].r, idioma);
  const c = fmt(rac(it.t, 1000), idioma);
  const pasos = it.tpl === 'mas'
    ? [
      `${tt(P('Un porcentaje es «por cada 100»: se divide entre 100', 'A percentage is «out of every 100»: you divide by 100'))}: ${cuenta(`${fmt(rac(it.t, 10), idioma)} : 100 = ${c}`)}`,
      tt(P(`${c} es mayor que 1: hay más que antes, ${c} veces lo de antes.`, `${c} is bigger than 1: there is more than before, ${c} times what there was.`)),
    ]
    : [
      `${tt(P('Un porcentaje es «por cada 100»: se divide entre 100', 'A percentage is «out of every 100»: you divide by 100'))}: ${cuenta(`${fmt(rac(it.t, 10), idioma)} : 100 = ${c}`)}`,
      `${tt(P('Por cada 1000 son', 'Out of every 1000 it is'))}: ${cuenta(`${c} · 1000 = ${fmt(valor2(it), idioma)}`)}`,
    ];
  return `${lista(pasos)}${final(tt, buena)}`;
}

// --- Ejercicio 3: el p % de una cantidad ----------------------------------------------------------------------

const CTX3T = {
  tienda: {
    uy: P('camisetas', 'T-shirts'),
    txt: (A, p) => P(`Una tienda tiene ${A.es} camisetas y el ${p.es} son de la talla M. ¿Cuántas camisetas son de la talla M?`, `A shop has ${A.en} T-shirts and ${p.en} of them are size M. How many T-shirts are size M?`),
  },
  banco: {
    uy: '€',
    txt: (A, p) => P(`Un depósito de ${A.es} € da un interés del ${p.es} al año. ¿Cuántos euros de intereses da en un año?`, `A deposit of €${A.en} pays ${p.en} interest a year. How many euros of interest does it pay in a year?`),
  },
  municipio: {
    uy: P('personas', 'people'),
    txt: (A, p) => P(`El ${p.es} de los ${A.es} habitantes de un municipio tiene más de 65 años. ¿Cuántas personas son?`, `${p.en} of the ${A.en} inhabitants of a town are over 65. How many people is that?`),
  },
  embalse: {
    uy: 'hm³',
    txt: (A, p) => P(`Un embalse tiene una capacidad de ${A.es} hm³ y está lleno al ${p.es}. ¿Cuántos hm³ de agua tiene?`, `A reservoir has a capacity of ${A.en} hm³ and is ${p.en} full. How many hm³ of water does it hold?`),
  },
  museo: {
    uy: P('visitas', 'visits'),
    txt: (A, p) => P(`El año pasado, un museo tuvo ${A.es} visitas. Este año ha tenido el ${p.es} de las visitas del año pasado. ¿Cuántas visitas ha tenido este año?`, `Last year, a museum had ${A.en} visits. This year it has had ${p.en} of last year’s visits. How many visits has it had this year?`),
  },
  fabrica: {
    uy: P('bicicletas', 'bicycles'),
    txt: (A, p) => P(`El año pasado, una fábrica hizo ${A.es} bicicletas. Este año ha hecho el ${p.es} de las bicicletas del año pasado. ¿Cuántas bicicletas ha hecho este año?`, `Last year, a factory made ${A.en} bicycles. This year it has made ${p.en} of last year’s bicycles. How many bicycles has it made this year?`),
  },
};
export const unidadEj3 = it => CTX3T[it.ctx].uy;

export function enunciado3(it, idioma) {
  const A = ambos(l => fmt(it.A, l)), p = ambos(l => pct(it.t, l));
  return `<p class="problema">${CTX3T[it.ctx].txt(A, p)[idioma]}</p><p class="instruccion">${TX.ej3.pregunta[idioma]}</p>`;
}

export function explica3(it, { tt, idioma }) {
  const r = respuesta3(it);
  const c = fmt(rac(it.t, 1000), idioma);
  const pasos = [
    `${tt(P('Escribe el porcentaje como decimal', 'Write the percentage as a decimal'))}: ${cuenta(`${fmt(rac(it.t, 10), idioma)} : 100 = ${c}`)}`,
    `${tt(P('Multiplica la cantidad por ese decimal', 'Multiply the amount by that decimal'))}: ${cuenta(`${fmt(it.A, idioma)} · ${c} = ${fmt(r, idioma)}`)}`,
  ];
  if (it.t > 1000) pasos.push(tt(P('Como es más del 100 %, el resultado es mayor que la cantidad.', 'Since it is more than 100 %, the result is bigger than the amount.')));
  return `${lista(pasos)}${final(tt, conUnidad(fmt(r, idioma), CTX3T[it.ctx].uy, idioma))}`;
}

// --- Ejercicio 4: qué porcentaje, cuál es el total -----------------------------------------------------------------

const CTX4 = {
  examen: {
    txt: it => ({ a: ambos(l => fmt(it.a, l)), T: ambos(l => fmt(it.T, l)) }),
    f: ({ a, T }) => P(`Una alumna ha acertado ${a.es} de las ${T.es} preguntas de un examen. ¿Qué porcentaje de las preguntas ha acertado?`, `A student has got ${a.en} of the ${T.en} questions in a test right. What percentage of the questions did she get right?`),
  },
  instituto: {
    txt: it => ({ a: ambos(l => fmt(it.a, l)), T: ambos(l => fmt(it.T, l)) }),
    f: ({ a, T }) => P(`De los ${T.es} alumnos de un instituto, ${a.es} se han apuntado a una excursión. ¿Qué porcentaje de los alumnos se ha apuntado?`, `Of the ${T.en} students in a school, ${a.en} have signed up for a trip. What percentage of the students signed up?`),
  },
  encuesta: {
    txt: it => ({ a: ambos(l => fmt(it.a, l)), T: ambos(l => fmt(it.T, l)) }),
    f: ({ a, T }) => P(`En una encuesta a ${T.es} personas, ${a.es} dicen que prefieren el cine al teatro. ¿Qué porcentaje prefiere el cine?`, `In a survey of ${T.en} people, ${a.en} say they prefer the cinema to the theatre. What percentage prefer the cinema?`),
  },
  visitas: {
    txt: it => ({ a: ambos(l => fmt(it.a, l)), T: ambos(l => fmt(it.T, l)) }),
    f: ({ a, T }) => P(`El año pasado, un museo tuvo ${T.es} visitas y este año ha tenido ${a.es}. ¿Qué porcentaje de las visitas del año pasado son las de este año?`, `Last year, a museum had ${T.en} visits and this year it has had ${a.en}. What percentage of last year’s visits are this year’s visits?`),
  },
  bicis: {
    txt: it => ({ a: ambos(l => fmt(it.a, l)), T: ambos(l => fmt(it.T, l)) }),
    f: ({ a, T }) => P(`El año pasado, una fábrica hizo ${T.es} bicicletas y este año ha hecho ${a.es}. ¿Qué porcentaje de las bicicletas del año pasado son las de este año?`, `Last year, a factory made ${T.en} bicycles and this year it has made ${a.en}. What percentage of last year’s bicycles are this year’s bicycles?`),
  },
  alumnos: {
    uy: P('alumnos', 'students'),
    txt: it => ({ a: ambos(l => fmt(it.a, l)), p: ambos(l => pct(it.p * 10, l)) }),
    f: ({ a, p }) => P(`Los ${a.es} alumnos que van en autobús son el ${p.es} de los alumnos de un instituto. ¿Cuántos alumnos tiene el instituto?`, `The ${a.en} students who come by bus are ${p.en} of the students in a school. How many students does the school have?`),
  },
  libro: {
    uy: P('páginas', 'pages'),
    txt: it => ({ a: ambos(l => fmt(it.a, l)), p: ambos(l => pct(it.p * 10, l)) }),
    f: ({ a, p }) => P(`Una lectora ha leído ${a.es} páginas de un libro, que son el ${p.es} del libro. ¿Cuántas páginas tiene el libro?`, `A reader has read ${a.en} pages of a book, which is ${p.en} of the book. How many pages does the book have?`),
  },
  bici: {
    uy: '€',
    txt: it => ({ a: ambos(l => fmt(it.a, l)), p: ambos(l => pct(it.p * 10, l)) }),
    f: ({ a, p }) => P(`Un chico ha ahorrado ${a.es} €, que son el ${p.es} del precio de una bicicleta. ¿Cuánto cuesta la bicicleta?`, `A boy has saved €${a.en}, which is ${p.en} of the price of a bicycle. How much does the bicycle cost?`),
  },
  votos: {
    uy: P('votos', 'votes'),
    txt: it => ({ a: ambos(l => fmt(it.a, l)), p: ambos(l => pct(it.p * 10, l)) }),
    f: ({ a, p }) => P(`Una candidata ha obtenido ${a.es} votos, que son el ${p.es} de los votos emitidos. ¿Cuántos votos se han emitido?`, `A candidate got ${a.en} votes, which is ${p.en} of the votes cast. How many votes were cast?`),
  },
};
export const unidadEj4 = it => (it.tpl === 'total' ? CTX4[it.ctx].uy : '%');

export function enunciado4(it, idioma) {
  const C = CTX4[it.ctx];
  return `<p class="problema">${C.f(C.txt(it))[idioma]}</p><p class="instruccion">${TX.ej4.pregunta[idioma]}</p>`;
}

export function explica4(it, { tt, idioma }) {
  const r = respuesta4(it);
  const R = fmt(r, idioma);
  const a = fmt(it.a, idioma), T = fmt(it.T, idioma);
  if (it.tpl === 'total') {
    const c = fmt(rac(it.p, 100), idioma);
    return `${lista([
      `${tt(P('Escribe el porcentaje como decimal', 'Write the percentage as a decimal'))}: ${cuenta(`${it.p} : 100 = ${c}`)}`,
      `${tt(P(`${a} es el ${it.p} % del total: total · ${c} = ${a}`, `${a} is ${it.p}% of the total: total · ${c} = ${a}`))}`,
      `${tt(P('Divide la parte entre el decimal', 'Divide the part by the decimal'))}: ${cuenta(`${a} : ${c} = ${R}`)}`,
    ])}${final(tt, conUnidad(R, CTX4[it.ctx].uy, idioma))}`;
  }
  const c = fmt(rac(it.a, it.T), idioma);
  const pasos = it.tpl === 'comp'
    ? [
      tt(P('La cantidad del año pasado es el total, el 100 %.', 'Last year’s amount is the whole, 100 %.')),
      `${tt(P('Divide la cantidad de este año entre la del año pasado', 'Divide this year’s amount by last year’s'))}: ${cuenta(`${a} : ${T} = ${c}`)}`,
      `${tt(P('Multiplica por 100', 'Multiply by 100'))}: ${cuenta(`${c} · 100 = ${R}`)}`,
      tt(P('Pasa del 100 %: hay más que el año pasado.', 'It is over 100 %: there is more than last year.')),
    ]
    : [
      `${tt(P('Divide la parte entre el total', 'Divide the part by the whole'))}: ${cuenta(`${a} : ${T} = ${c}`)}`,
      `${tt(P('Multiplica por 100', 'Multiply by 100'))}: ${cuenta(`${c} · 100 = ${R}`)}`,
    ];
  return `${lista(pasos)}${final(tt, conUnidad(R, '%', idioma))}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Porcentaje, fracción y decimal', 'Percentage, fraction and decimal'), detalle: P('Pasa de una escritura a otra', 'Change from one form to another') },
    { nombre: P('Más de 100, menos de 1', 'Over 100, under 1'), detalle: P('Qué significa un porcentaje raro', 'What an unusual percentage means') },
    { nombre: P('El tanto por ciento de una cantidad', 'Percentage of an amount'), detalle: P('Calcula el porcentaje de una cantidad', 'Work out a percentage of an amount') },
    { nombre: P('¿Qué porcentaje? ¿Cuál es el total?', 'What percentage? What is the whole?'), detalle: P('Halla el porcentaje o el total', 'Find the percentage or the whole') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    has_elegido: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<p>Un <strong>porcentaje</strong> es una fracción de denominador 100: 35 % significa «35 de cada 100».</p>
        <p>Para pasar de porcentaje a <strong>decimal</strong> se divide entre 100 (la coma se mueve dos lugares a la izquierda); para pasar de decimal a porcentaje se multiplica por 100. Una <strong>fracción</strong> se divide primero y después se multiplica por 100. También hay porcentajes mayores que 100 y menores que 1.</p>
        <p><strong>150 % = 150 : 100 = 1,5.  0,5 % = 0,5 : 100 = 0,005.  3/4 = 0,75 = 75 %.</strong></p>`,
      `<p>A <strong>percentage</strong> is a fraction with denominator 100: 35% means «35 out of every 100».</p>
        <p>To change a percentage into a <strong>decimal</strong> you divide by 100 (the decimal point moves two places to the left); to change a decimal into a percentage you multiply by 100. For a <strong>fraction</strong>, first divide and then multiply by 100. There are also percentages over 100 and under 1.</p>
        <p><strong>150% = 150 ÷ 100 = 1.5.  0.5% = 0.5 ÷ 100 = 0.005.  3/4 = 0.75 = 75%.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej2: {
    introduccion: P(
      `<p>Un porcentaje <strong>mayor que 100 %</strong> significa que hay <strong>más</strong> que antes: el 120 % de lo de antes son 1,2 veces lo de antes.</p>
        <p>Un porcentaje <strong>menor que 1 %</strong> es muy pequeño: el 0,3 % es 0,003 de lo total, es decir, 3 de cada 1000.</p>
        <p><strong>Se divide entre 100: 120 % → 1,2.  0,3 % → 0,003 → 0,003 · 1000 = 3 de cada 1000.</strong></p>`,
      `<p>A percentage <strong>over 100%</strong> means there is <strong>more</strong> than before: 120% of what there was is 1.2 times what there was.</p>
        <p>A percentage <strong>under 1%</strong> is very small: 0.3% is 0.003 of the whole, that is, 3 out of every 1000.</p>
        <p><strong>Divide by 100: 120% → 1.2.  0.3% → 0.003 → 0.003 · 1000 = 3 out of every 1000.</strong></p>`,
    ),
    pregunta: P('¿Cuál de estas frases es verdadera?', 'Which of these sentences is true?'),
  },
  ej3: {
    introduccion: P(
      `<p>Para calcular el <strong>tanto por ciento de una cantidad</strong> se escribe el porcentaje como decimal (se divide entre 100) y se multiplica por la cantidad. Sirve también con porcentajes con decimales o mayores que 100.</p>
        <p><strong>El 15 % de 240 € → 15 : 100 = 0,15 → 240 · 0,15 = 36 €.</strong></p>`,
      `<p>To find a <strong>percentage of an amount</strong>, write the percentage as a decimal (divide by 100) and multiply by the amount. It also works with percentages with decimals or over 100.</p>
        <p><strong>15% of €240 → 15 ÷ 100 = 0.15 → 240 · 0.15 = €36.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej4: {
    introduccion: P(
      `<p>Para saber <strong>qué porcentaje</strong> es una cantidad de otra, se divide la parte entre el total y se multiplica por 100. Si la cantidad es mayor que el total, sale más del 100 %.</p>
        <p>Para hallar <strong>el total</strong> cuando se conocen la parte y el porcentaje, se divide la parte entre el porcentaje escrito como decimal.</p>
        <p><strong>12 de 40 → 12 : 40 = 0,3 → 30 %.  18 es el 20 % del total → 18 : 0,2 = 90.</strong></p>`,
      `<p>To find <strong>what percentage</strong> one amount is of another, divide the part by the whole and multiply by 100. If the amount is bigger than the whole, you get more than 100%.</p>
        <p>To find <strong>the whole</strong> when you know the part and the percentage, divide the part by the percentage written as a decimal.</p>
        <p><strong>12 out of 40 → 12 ÷ 40 = 0.3 → 30%.  18 is 20% of the whole → 18 ÷ 0.2 = 90.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  pista: {
    'coma-1-izq': P('Has movido la coma un lugar de más hacia la izquierda: cuenta bien los lugares.', 'You moved the decimal point one place too far to the left: count the places carefully.'),
    'coma-1-der': P('Has movido la coma un lugar de más hacia la derecha: cuenta bien los lugares.', 'You moved the decimal point one place too far to the right: count the places carefully.'),
    'coma-2-der': P('Un porcentaje no es «tantas veces»: hay que dividir entre 100 antes de leerlo así.', 'A percentage is not «so many times»: you have to divide by 100 before reading it that way.'),
    'sin-dividir-100': P('Falta dividir entre 100: un porcentaje es «por cada 100».', 'You still have to divide by 100: a percentage is «out of every 100».'),
    'sin-por-100': P('Has dejado el resultado como decimal: para que sea porcentaje, multiplícalo por 100.', 'You left the result as a decimal: to make it a percentage, multiply by 100.'),
    'fraccion-al-reves': P('En una fracción se divide el numerador (arriba) entre el denominador (abajo).', 'In a fraction you divide the numerator (top) by the denominator (bottom).'),
    'cociente-al-reves': P('Has dividido al revés: se divide la parte entre el total, no el total entre la parte.', 'You divided the wrong way round: divide the part by the whole, not the whole by the part.'),
    'solo-el-exceso': P('Te piden el porcentaje completo, no solo lo que pasa del 100 %.', 'You are asked for the whole percentage, not just the part over 100%.'),
    'el-complementario': P('Has calculado lo que queda, no lo que piden.', 'You worked out what is left, not what you were asked for.'),
    'pct-de-la-parte': P('El porcentaje es del total, no de la parte que te dan.', 'The percentage is of the whole, not of the part you are given.'),
    'olvida-dividir-entre-p': P('Has multiplicado por 100, pero falta dividir entre el porcentaje.', 'You multiplied by 100, but you still have to divide by the percentage.'),
    'olvida-por-100': P('Has dividido entre el porcentaje, pero falta multiplicar por 100.', 'You divided by the percentage, but you still have to multiply by 100.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}

export function feedback2(it, elegida, { tt, idioma }) {
  const o = it.opciones[elegida];
  const pista = o.error && pistaDe(o.error) ? `<p>${tt(pistaDe(o.error))}</p>` : '';
  return `<p>${tt(TX.comunes.has_elegido)} ${cuenta(textoOpcion2(it, o.r, idioma))}.</p>${pista}${explica2(it, { tt, idioma })}`;
}
