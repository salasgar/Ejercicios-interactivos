// Textos de «Aumentos y disminuciones» de 2.º (ficha 24 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé»
// y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import {
  rac, comoDecimal, indice, indiceTotal, signoTotal, respuesta1, respuesta2, respuesta3, respuesta4,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const rotulo = (o, idioma) => (typeof o === 'string' ? o : o[idioma]);
const ambos = f => P(f('es'), f('en'));

/** 50 000 (espacio fino desde cinco cifras en la parte entera); coma decimal en español y punto en inglés. */
export function fmt(r, idioma) {
  const v = typeof r === 'number' ? { m: r, k: 0 } : comoDecimal(r);
  if (!v) throw new Error(`no es un decimal exacto: ${JSON.stringify(r)}`);
  const dig = String(Math.abs(v.m)).padStart(v.k + 1, '0');
  let entera = dig.slice(0, dig.length - v.k);
  if (entera.length >= 5) entera = entera.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return entera + (v.k ? (idioma === 'en' ? '.' : ',') + dig.slice(dig.length - v.k) : '');
}
export const pct = (p, idioma) => (idioma === 'en' ? `${p}%` : `${p} %`);
/** Euros: con dos cifras decimales si lleva céntimos («46,20 €», no «46,2 €»). */
export const dinero = (r, idioma) => { const x = fmt(r, idioma); return /[.,]\d$/.test(x) ? `${x}0` : x; };
/** «a 5% rise», «an 8% rise», «an 11% rise». */
const aAn = p => (p === 11 || p === 18 || String(p).startsWith('8') ? 'an' : 'a');
export const conUnidad = (n, u, idioma) => {
  const uu = rotulo(u || '', idioma);
  if (uu === '') return String(n);
  if (uu === '%') return idioma === 'en' ? `${n}%` : `${n} %`;
  return uu === '€' && idioma === 'en' ? `€${n}` : `${n} ${uu}`;
};
const un = (s, idioma) => (idioma === 'en' ? (s > 0 ? 'an increase' : 'a decrease') : (s > 0 ? 'un aumento' : 'una disminución'));
const sube = (s, idioma) => (idioma === 'en' ? (s > 0 ? 'increase' : 'decrease') : (s > 0 ? 'aumento' : 'disminución'));

// --- Ejercicio 1: en un paso -------------------------------------------------------------------------

const CTX1 = {
  sueldo: { uy: '€', f: (A, p) => P(`Un sueldo de ${A.es} € sube un ${p.es}.`, `A salary of €${A.en} goes up by ${p.en}.`), g: p => P(`Un sueldo sube un ${p.es}.`, `A salary goes up by ${p.en}.`), q: P('¿Cuál es el nuevo sueldo?', 'What is the new salary?') },
  alquiler: { uy: '€', f: (A, p) => P(`Un alquiler de ${A.es} € al mes sube un ${p.es}.`, `A rent of €${A.en} a month goes up by ${p.en}.`), g: p => P(`Un alquiler sube un ${p.es}.`, `A rent goes up by ${p.en}.`), q: P('¿Cuánto es el nuevo alquiler al mes?', 'What is the new rent per month?') },
  entrada: { uy: '€', f: (A, p) => P(`Una entrada de concierto de ${A.es} € sube un ${p.es}.`, `A concert ticket costing €${A.en} goes up by ${p.en}.`), g: p => P(`El precio de una entrada de concierto sube un ${p.es}.`, `The price of a concert ticket goes up by ${p.en}.`), q: P('¿Cuánto cuesta ahora la entrada?', 'How much does the ticket cost now?') },
  poblacion: { uy: P('habitantes', 'inhabitants'), f: (A, p) => P(`Un pueblo de ${A.es} habitantes crece un ${p.es}.`, `A town of ${A.en} inhabitants grows by ${p.en}.`), g: p => P(`La población de un pueblo crece un ${p.es}.`, `The population of a town grows by ${p.en}.`), q: P('¿Cuántos habitantes tiene ahora?', 'How many inhabitants does it have now?') },
  rebajas: { uy: '€', f: (A, p) => P(`Una chaqueta de ${A.es} € tiene un ${p.es} de descuento.`, `A jacket costing €${A.en} has ${p.en} off.`), g: p => P(`Una chaqueta tiene un ${p.es} de descuento.`, `A jacket has ${p.en} off.`), q: P('¿Cuánto cuesta ahora?', 'How much does it cost now?') },
  movil: { uy: '€', f: (A, p) => P(`Un móvil de ${A.es} € baja un ${p.es} de precio.`, `A phone costing €${A.en} drops ${p.en} in price.`), g: p => P(`El precio de un móvil baja un ${p.es}.`, `The price of a phone drops ${p.en}.`), q: P('¿Cuánto cuesta ahora?', 'How much does it cost now?') },
  consumo: { uy: 'm³', f: (A, p) => P(`Una familia gastaba ${A.es} m³ de agua al año y reduce su consumo un ${p.es}.`, `A family used ${A.en} m³ of water a year and cuts its use by ${p.en}.`), g: p => P(`Una familia reduce su consumo de agua un ${p.es}.`, `A family cuts its water use by ${p.en}.`), q: P('¿Cuántos m³ gasta ahora al año?', 'How many m³ does it use per year now?') },
  socios: { uy: P('socios', 'members'), f: (A, p) => P(`Un club de ${A.es} socios pierde un ${p.es} de ellos.`, `A club with ${A.en} members loses ${p.en} of them.`), g: p => P(`Un club pierde un ${p.es} de sus socios.`, `A club loses ${p.en} of its members.`), q: P('¿Cuántos socios tiene ahora?', 'How many members does it have now?') },
};
export const unidadEj1 = it => (it.tpl === 'indice' ? '' : CTX1[it.ctx].uy);

export function enunciado1(it, idioma) {
  const p = ambos(l => pct(it.p, l));
  const C = CTX1[it.ctx];
  const instr = P('Escribe solo el número.', 'Write only the number.')[idioma];
  if (it.tpl === 'indice') {
    return `<p class="problema">${C.g(p)[idioma]} ${P('¿Cuál es el índice de variación (el número por el que se multiplica)?', 'What is the multiplier (the number you multiply by)?')[idioma]}</p><p class="instruccion">${instr}</p>`;
  }
  const A = ambos(l => fmt(it.A, l));
  return `<p class="problema">${C.f(A, p)[idioma]} ${C.q[idioma]}</p><p class="instruccion">${instr}</p>`;
}

export function explica1(it, { tt, idioma }) {
  const i = fmt(respuesta1({ ...it, tpl: 'indice' }), idioma);
  const base = it.s > 0 ? `100 % + ${pct(it.p, 'es')}` : `100 % − ${pct(it.p, 'es')}`;
  const baseEn = it.s > 0 ? `100% + ${pct(it.p, 'en')}` : `100% − ${pct(it.p, 'en')}`;
  const paso1 = `${tt(P(`Es ${un(it.s, 'es')}: el índice es ${base} = ${100 + it.s * it.p} %; dividido entre 100`, `It is ${un(it.s, 'en')}: the multiplier is ${baseEn} = ${100 + it.s * it.p}%; divided by 100`))}: ${cuenta(`${100 + it.s * it.p} : 100 = ${i}`)}`;
  if (it.tpl === 'indice') return `${lista([paso1])}${final(tt, i)}`;
  const A = fmt(it.A, idioma), R = CTX1[it.ctx].uy === '€' ? dinero(respuesta1(it), idioma) : fmt(respuesta1(it), idioma);
  return `${lista([
    paso1,
    `${tt(P('Multiplica la cantidad por el índice', 'Multiply the amount by the multiplier'))}: ${cuenta(`${A} · ${i} = ${R}`)}`,
  ])}${final(tt, conUnidad(R, CTX1[it.ctx].uy, idioma))}`;
}

// --- Ejercicio 2: la cantidad inicial ---------------------------------------------------------------------

const CTX2 = {
  sueldo: { uy: '€', f: (F, p, n) => P(`Tras una subida del ${p.es}, un sueldo es de ${F.es} €. ¿Cuál era el sueldo antes de la subida?`, `After ${aAn(n)} ${p.en} rise, a salary is €${F.en}. What was the salary before the rise?`) },
  entradas: { uy: P('entradas', 'tickets'), f: (F, p) => P(`Un cine vendió este mes ${F.es} entradas, un ${p.es} más que el mes pasado. ¿Cuántas entradas vendió el mes pasado?`, `A cinema sold ${F.en} tickets this month, ${p.en} more than last month. How many tickets did it sell last month?`) },
  rebajas: { uy: '€', f: (F, p) => P(`Unas zapatillas rebajadas un ${p.es} cuestan ${F.es} €. ¿Cuánto costaban antes de la rebaja?`, `A pair of trainers with ${p.en} off costs €${F.en}. How much did they cost before the sale?`) },
  poblacion: { uy: P('habitantes', 'inhabitants'), f: (F, p) => P(`Un pueblo ha perdido un ${p.es} de su población y tiene ahora ${F.es} habitantes. ¿Cuántos habitantes tenía antes?`, `A town has lost ${p.en} of its population and now has ${F.en} inhabitants. How many inhabitants did it have before?`) },
};
export const unidadEj2 = it => CTX2[it.ctx].uy;

export function enunciado2(it, idioma) {
  const F = ambos(l => (CTX2[it.ctx].uy === '€' ? dinero(it.F, l) : fmt(it.F, l))), p = ambos(l => pct(it.p, l));
  return `<p class="problema">${CTX2[it.ctx].f(F, p, it.p)[idioma]}</p><p class="instruccion">${TX.ej2.pregunta[idioma]}</p>`;
}

export function explica2(it, { tt, idioma }) {
  const i = fmt(indice(it.s, it.p), idioma);
  const R = fmt(respuesta2(it), idioma);
  const F = CTX2[it.ctx].uy === '€' ? dinero(it.F, idioma) : fmt(it.F, idioma);
  const pasos = [
    `${tt(P(`Es ${un(it.s, 'es')} del ${pct(it.p, 'es')}: el índice es ${100 + it.s * it.p} : 100`, `It is ${aAn(it.p)} ${pct(it.p, 'en')} ${sube(it.s, 'en')}: the multiplier is ${100 + it.s * it.p} ÷ 100`))} = ${cuenta(i)}`,
    tt(P(`La cantidad inicial multiplicada por ${i} da la final: inicial · ${i} = ${F}`, `The original amount times ${i} gives the final amount: original · ${i} = ${F}`)),
    `${tt(P('La inicial se halla dividiendo la final entre el índice', 'You find the original by dividing the final amount by the multiplier'))}: ${cuenta(`${F} : ${i} = ${R}`)}`,
  ];
  return `${lista(pasos)}${final(tt, conUnidad(R, CTX2[it.ctx].uy, idioma))}`;
}

// --- Ejercicio 3: el porcentaje de variación -----------------------------------------------------------------

const CTX3 = {
  precio: { f: (I, F) => P(`Un juego costaba ${I.es} € y ahora cuesta ${F.es} €. ¿En qué porcentaje ha subido el precio?`, `A game used to cost €${I.en} and now costs €${F.en}. By what percentage has the price gone up?`) },
  sueldo: { f: (I, F) => P(`Un sueldo era de ${I.es} € y ahora es de ${F.es} €. ¿En qué porcentaje ha subido?`, `A salary was €${I.en} and is now €${F.en}. By what percentage has it gone up?`) },
  visitas: { f: (I, F) => P(`Una web tuvo ${I.es} visitas en enero y ${F.es} en febrero. ¿En qué porcentaje han aumentado las visitas?`, `A website had ${I.en} visits in January and ${F.en} in February. By what percentage have the visits increased?`) },
  rebajas: { f: (I, F) => P(`Una camiseta costaba ${I.es} € y ahora cuesta ${F.es} €. ¿En qué porcentaje ha bajado el precio?`, `A T-shirt used to cost €${I.en} and now costs €${F.en}. By what percentage has the price gone down?`) },
  poblacion: { f: (I, F) => P(`Un pueblo tenía ${I.es} habitantes y ahora tiene ${F.es}. ¿En qué porcentaje ha disminuido la población?`, `A town had ${I.en} inhabitants and now has ${F.en}. By what percentage has the population decreased?`) },
  consumo: { f: (I, F) => P(`Una familia gastaba ${I.es} m³ de agua al año y ahora gasta ${F.es} m³. ¿En qué porcentaje ha disminuido su consumo?`, `A family used ${I.en} m³ of water a year and now uses ${F.en} m³. By what percentage has its use decreased?`) },
};
export const unidadEj3 = () => '%';

const EUROS3 = ['precio', 'sueldo', 'rebajas'];
export function enunciado3(it, idioma) {
  const I = ambos(l => fmt(it.I, l)), F = ambos(l => (EUROS3.includes(it.ctx) ? dinero(it.F, l) : fmt(it.F, l)));
  return `<p class="problema">${CTX3[it.ctx].f(I, F)[idioma]}</p><p class="instruccion">${TX.ej3.pregunta[idioma]}</p>`;
}

export function explica3(it, { tt, idioma }) {
  const I = fmt(it.I, idioma), F = EUROS3.includes(it.ctx) ? dinero(it.F, idioma) : fmt(it.F, idioma);
  const c = fmt(rac(it.F.n, it.F.d * it.I), idioma);
  const R = fmt(respuesta3(it), idioma);
  const n = 100 + it.s * it.p;
  const pasos = [
    `${tt(P('Divide la cantidad final entre la inicial: es el índice de variación', 'Divide the final amount by the original one: that is the multiplier'))}: ${cuenta(`${F} : ${I} = ${c}`)}`,
    `${tt(P('El índice en porcentaje', 'The multiplier as a percentage'))}: ${cuenta(`${c} · 100 = ${conUnidad(fmt(n, idioma), '%', idioma)}`)}`,
    tt(it.s > 0
      ? P(`Es una subida: ${n} % − 100 % = ${it.p} %`, `It is an increase: ${n}% − 100% = ${it.p}%`)
      : P(`Es una bajada: 100 % − ${n} % = ${it.p} %`, `It is a decrease: 100% − ${n}% = ${it.p}%`)),
  ];
  return `${lista(pasos)}${final(tt, conUnidad(R, '%', idioma))}`;
}

// --- Ejercicio 4: encadenados ------------------------------------------------------------------------------------

const texto4 = (it, l) => {
  const v = (s, p) => ({
    es: { 1: `sube un ${pct(p, 'es')}`, [-1]: `baja un ${pct(p, 'es')}` }[s],
    en: { 1: `goes up by ${pct(p, 'en')}`, [-1]: `goes down by ${pct(p, 'en')}` }[s],
  })[l];
  const v1 = v(it.s1, it.p1), v2 = v(it.s2, it.p2);
  const d = { es: 'y después', en: 'and then' }[l];
  return {
    precio: { es: `El precio de un abrigo ${v1} ${d} ${v2}.`, en: `The price of a coat ${v1} ${d} ${v2}.` }[l],
    sueldo: { es: `Un sueldo ${v1} ${d} ${v2}.`, en: `A salary ${v1} ${d} ${v2}.` }[l],
    poblacion: { es: `La población de un pueblo ${v1} ${d} ${v2}.`, en: `The population of a town ${v1} ${d} ${v2}.` }[l],
    suscriptores: { es: `Los suscriptores de un canal ${it.s1 > 0 ? `aumentan un ${pct(it.p1, 'es')}` : `disminuyen un ${pct(it.p1, 'es')}`} ${d} ${it.s2 > 0 ? `aumentan un ${pct(it.p2, 'es')}` : `disminuyen un ${pct(it.p2, 'es')}`}.`,
      en: `A channel’s subscribers ${it.s1 > 0 ? `increase by ${pct(it.p1, 'en')}` : `decrease by ${pct(it.p1, 'en')}`} ${d} ${it.s2 > 0 ? `increase by ${pct(it.p2, 'en')}` : `decrease by ${pct(it.p2, 'en')}`}.` }[l],
  }[it.ctx];
};
export const unidadEj4 = it => (it.tpl === 'indice' ? '' : '%');

export function enunciado4(it, idioma) {
  const instr = P('Escribe solo el número.', 'Write only the number.')[idioma];
  const q = it.tpl === 'indice'
    ? P('¿Cuál es el índice de variación total?', 'What is the total multiplier?')
    : (signoTotal(it) > 0
      ? P('En total, ¿en qué porcentaje ha aumentado?', 'Overall, by what percentage has it increased?')
      : P('En total, ¿en qué porcentaje ha disminuido?', 'Overall, by what percentage has it decreased?'));
  return `<p class="problema">${texto4(it, idioma)} ${q[idioma]}</p><p class="instruccion">${instr}</p>`;
}

export function explica4(it, { tt, idioma }) {
  const i1 = fmt(indice(it.s1, it.p1), idioma), i2 = fmt(indice(it.s2, it.p2), idioma);
  const T = fmt(indiceTotal(it), idioma);
  const pasos = [
    `${tt(P('Índice de la primera variación', 'Multiplier of the first change'))}: ${cuenta(`${100 + it.s1 * it.p1} : 100 = ${i1}`)}`,
    `${tt(P('Índice de la segunda variación', 'Multiplier of the second change'))}: ${cuenta(`${100 + it.s2 * it.p2} : 100 = ${i2}`)}`,
    `${tt(P('El índice total es el producto de los dos', 'The total multiplier is the product of the two'))}: ${cuenta(`${i1} · ${i2} = ${T}`)}`,
  ];
  if (it.tpl === 'indice') return `${lista(pasos)}${final(tt, T)}`;
  const R = fmt(respuesta4(it), idioma);
  const t = indiceTotal(it);
  const pc = fmt(rac(t.n * 100, t.d), idioma);
  pasos.push(`${tt(P('Pásalo a porcentaje', 'Change it to a percentage'))}: ${cuenta(`${T} · 100 = ${conUnidad(pc, '%', idioma)}`)}`);
  pasos.push(tt(signoTotal(it) > 0
    ? P(`Pasa del 100 %: hay un aumento de ${pc} % − 100 % = ${R} %`, `It is over 100%: there is an increase of ${pc}% − 100% = ${R}%`)
    : P(`No llega al 100 %: hay una disminución de 100 % − ${pc} % = ${R} %`, `It is under 100%: there is a decrease of 100% − ${pc}% = ${R}%`)));
  return `${lista(pasos)}${final(tt, conUnidad(R, '%', idioma))}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('En un paso, con el índice', 'In one step, with the multiplier'), detalle: P('Calcula el índice o la cantidad final', 'Work out the multiplier or the final amount') },
    { nombre: P('La cantidad inicial', 'The original amount'), detalle: P('Halla la cantidad de la que se partía', 'Find the amount you started with') },
    { nombre: P('El porcentaje de variación', 'The percentage change'), detalle: P('Halla cuánto ha subido o bajado, en %', 'Find how much it went up or down, in %') },
    { nombre: P('Encadenados', 'Successive changes'), detalle: P('Dos variaciones seguidas', 'Two changes in a row') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<p>Para <strong>aumentar</strong> una cantidad un 15 % se multiplica por el <strong>índice de variación</strong> 1,15 (100 % + 15 % = 115 % = 1,15). Para <strong>disminuirla</strong> un 15 % se multiplica por 0,85 (100 % − 15 % = 85 % = 0,85). Se hace en un solo paso.</p>
        <p><strong>Un precio de 40 € sube un 15 %: 40 · 1,15 = 46 €.  Baja un 15 %: 40 · 0,85 = 34 €.</strong></p>`,
      `<p>To <strong>increase</strong> an amount by 15% you multiply by the <strong>multiplier</strong> 1.15 (100% + 15% = 115% = 1.15). To <strong>decrease</strong> it by 15% you multiply by 0.85 (100% − 15% = 85% = 0.85). It is done in one step.</p>
        <p><strong>A price of €40 goes up by 15%: 40 · 1.15 = €46.  It goes down by 15%: 40 · 0.85 = €34.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej2: {
    introduccion: P(
      `<p>Si conoces la cantidad <strong>final</strong> y el porcentaje, la <strong>inicial</strong> se halla <strong>dividiendo</strong> entre el índice de variación. No se aplica el porcentaje a la cantidad final: el porcentaje se calculó sobre la inicial.</p>
        <p><strong>Tras subir un 20 %, cuesta 60 €: índice 1,2 → inicial = 60 : 1,2 = 50 €.</strong></p>`,
      `<p>If you know the <strong>final</strong> amount and the percentage, you find the <strong>original</strong> by <strong>dividing</strong> by the multiplier. You do not apply the percentage to the final amount: the percentage was worked out on the original.</p>
        <p><strong>After a 20% rise it costs €60: multiplier 1.2 → original = 60 ÷ 1.2 = €50.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej3: {
    introduccion: P(
      `<p>Para hallar el <strong>porcentaje de variación</strong> se divide la cantidad final entre la inicial (es el índice), se pasa a porcentaje y se compara con el 100 %: lo que pasa es un aumento; lo que falta, una disminución.</p>
        <p><strong>De 50 € a 60 €: 60 : 50 = 1,2 = 120 % → sube un 20 %.  De 50 € a 40 €: 40 : 50 = 0,8 = 80 % → baja un 20 %.</strong></p>`,
      `<p>To find the <strong>percentage change</strong>, divide the final amount by the original (that is the multiplier), write it as a percentage and compare it with 100%: what goes over is an increase; what is missing is a decrease.</p>
        <p><strong>From €50 to €60: 60 ÷ 50 = 1.2 = 120% → up by 20%.  From €50 to €40: 40 ÷ 50 = 0.8 = 80% → down by 20%.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  ej4: {
    introduccion: P(
      `<p>Cuando hay <strong>dos variaciones seguidas</strong>, los índices se <strong>multiplican</strong>; los porcentajes no se suman. Un aumento del 10 % y una disminución del 10 % no se compensan.</p>
        <p><strong>Sube un 20 % y baja un 10 %: 1,2 · 0,9 = 1,08 → en total sube un 8 %.</strong></p>`,
      `<p>When there are <strong>two changes in a row</strong>, you <strong>multiply</strong> the multipliers; you do not add the percentages. A 10% increase and a 10% decrease do not cancel out.</p>
        <p><strong>Up by 20% and then down by 10%: 1.2 · 0.9 = 1.08 → overall up by 8%.</strong></p>`,
    ),
    pregunta: P('Escribe solo el número.', 'Write only the number.'),
  },
  pista: {
    'indice-sin-1': P('El índice no es solo el porcentaje: hay que sumarlo al 100 % (aumento) o restarlo (disminución).', 'The multiplier is not just the percentage: add it to 100% (increase) or take it from 100% (decrease).'),
    'signo-al-reves': P('Has restado donde había que sumar, o al revés: un aumento suma al 100 % y una disminución resta.', 'You subtracted where you should add, or the other way round: an increase adds to 100% and a decrease subtracts.'),
    'solo-el-porcentaje': P('Has calculado solo el porcentaje: falta sumarlo o restarlo a la cantidad.', 'You worked out only the percentage: you still have to add it to the amount or take it away.'),
    'coma-1-izq': P('Has movido la coma un lugar de más hacia la izquierda: cuenta bien los lugares.', 'You moved the decimal point one place too far to the left: count the places carefully.'),
    'coma-1-der': P('Has movido la coma un lugar de más hacia la derecha: cuenta bien los lugares.', 'You moved the decimal point one place too far to the right: count the places carefully.'),
    'sin-dividir-100': P('Falta dividir entre 100: el índice es el porcentaje entre 100.', 'You still have to divide by 100: the multiplier is the percentage divided by 100.'),
    'aplica-a-la-final': P('El porcentaje se calculó sobre la cantidad inicial, no sobre la final: hay que dividir entre el índice.', 'The percentage was worked out on the original amount, not the final one: you have to divide by the multiplier.'),
    'multiplica-por-el-indice': P('Para volver a la cantidad inicial se divide entre el índice, no se multiplica.', 'To go back to the original amount you divide by the multiplier; you do not multiply.'),
    'solo-diferencia': P('La diferencia no es el porcentaje: hay que compararla con la cantidad inicial.', 'The difference is not the percentage: you have to compare it with the original amount.'),
    'sobre-la-final': P('El porcentaje de variación se calcula sobre la cantidad inicial, no sobre la final.', 'The percentage change is worked out on the original amount, not the final one.'),
    'no-resta-100': P('Has dado el índice en porcentaje: quítale el 100 % (o réstalo del 100 %) para tener la variación.', 'You gave the multiplier as a percentage: take off the 100% (or take it from 100%) to get the change.'),
    'indice-en-vez-de-variacion': P('No es lo que piden: el índice de 1,38 corresponde a una variación del 38 %.', 'That is not what is asked: a multiplier of 1.38 means a change of 38%.'),
    'suma-de-porcentajes': P('Los porcentajes no se suman: cada variación se aplica a la cantidad que queda tras la anterior. Multiplica los índices.', 'Percentages are not added: each change applies to the amount left after the previous one. Multiply the multipliers.'),
    'solo-un-indice': P('Has usado solo un índice: hay dos variaciones y se multiplican los dos.', 'You used only one multiplier: there are two changes and you multiply both.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
