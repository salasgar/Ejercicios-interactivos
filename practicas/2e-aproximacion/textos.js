// Textos propios de «Redondeo y error», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Producto con «·», coma decimal en español y punto en inglés. Las explicaciones («No lo sé» y feedback) son funciones
// puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { aTexto, ORDENES } from '../_comun/decimales.js';
import {
  dec, respuestaEj1, errorAbsoluto, errorRelativo, CONTEXTOS_EJ2, CONTEXTOS_EJ3, cocienteEj3, resultadoEj3,
  estimacion, valorExacto,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const sepDec = idioma => (idioma === 'en' ? '.' : ',');

// --- Escritura de números -----------------------------------------------------------------

/** Un decimal {m, k} en el idioma, con todas sus cifras: 3,40 / 3.40. */
export const decimalDe = (x, idioma) => aTexto(dec(x.m, x.k), idioma, x.k);
/** Un número de JavaScript con hasta `max` decimales, sin ceros de más: 9,1 / 9.1. */
export const numeroTexto = (n, idioma, max = 2) => String(Number(n.toFixed(max))).replace('.', sepDec(idioma));
/** El nombre de un orden por sus cifras decimales: 2 → «centésimas». */
export const nombreOrden = (cifras, idioma) => ORDENES[-cifras][idioma];

// --- Textos ---------------------------------------------------------------------------------

const UNIDAD_EJ2 = { es: { cm: 'cm', g: 'g', personas: 'personas' }, en: { cm: 'cm', g: 'g', personas: 'people' } };
export const unidadEj2 = (ctx, idioma) => UNIDAD_EJ2[idioma][CONTEXTOS_EJ2[ctx].unidad];

export const TX = {
  ejercicios: [
    { nombre: { es: 'Redondea y trunca', en: 'Round and truncate' }, detalle: { es: 'Deja las cifras que te piden', en: 'Keep the digits you are asked for' } },
    { nombre: { es: 'Error absoluto y relativo', en: 'Absolute and relative error' }, detalle: { es: 'Cuánto te equivocas al aproximar', en: 'How far off is an approximation' } },
    { nombre: { es: '¿Con qué precisión?', en: 'How precise?' }, detalle: { es: 'Según lo que mides o cuentas', en: 'Depending on what you measure or count' } },
    { nombre: { es: 'Estima', en: 'Estimate' }, detalle: { es: 'Redondea antes de calcular', en: 'Round before you calculate' } },
  ],
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Mira la <strong>primera cifra que se quita</strong>.</p>
        <ul><li><strong>Redondear</strong>: si esa cifra es 5 o más, la última cifra que dejas sube una; si es menos de 5, se queda igual. 3,4<strong>6</strong>7 a las centésimas es 3,47.</li>
        <li><strong>Truncar</strong>: se cortan las cifras y ya está, sin subir nada. 3,4<strong>6</strong>7 truncado a las décimas es 3,4.</li></ul>
        <p>Escribe el número con las cifras decimales que se piden.</p>`,
      en: `<h2>How it works</h2>
        <p>Look at the <strong>first digit you remove</strong>.</p>
        <ul><li><strong>Round</strong>: if that digit is 5 or more, the last digit you keep goes up by one; if it is less than 5, it stays. 3.4<strong>6</strong>7 to the hundredths is 3.47.</li>
        <li><strong>Truncate</strong>: you just cut off the digits, nothing goes up. 3.4<strong>6</strong>7 truncated to the tenths is 3.4.</li></ul>
        <p>Write the number with the decimal places you are asked for.</p>`,
    },
    redondear: { es: (x, o) => `Redondea ${x} a las ${o}.`, en: (x, o) => `Round ${x} to the nearest ${o}.` },
    truncar: { es: (x, o) => `Trunca ${x} a las ${o} (corta las demás cifras, sin redondear).`, en: (x, o) => `Truncate ${x} to the ${o} (cut off the other digits, do not round).` },
    campo: { es: 'Resultado', en: 'Result' },
    dejamos: { es: (c, o) => `Nos quedamos con ${c} ${c === 1 ? 'cifra decimal' : 'cifras decimales'} (${o}): ${'{}'}`, en: (c, o) => `We keep ${c} decimal ${c === 1 ? 'place' : 'places'} (${o}): ${'{}'}` },
    primera: { es: 'La primera cifra que se quita es', en: 'The first digit we remove is' },
    sube: { es: 'Es 5 o más: la última cifra que dejamos sube una', en: 'It is 5 or more: the last digit we keep goes up by one' },
    igual: { es: 'Es menos de 5: la última cifra que dejamos se queda igual', en: 'It is less than 5: the last digit we keep stays the same' },
    corta: { es: 'Truncar es cortar: las cifras se quitan sin más y nada sube', en: 'Truncating is cutting: the digits are just removed and nothing goes up' },
    sinCifras: { es: 'unidades enteras', en: 'whole units' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Cuando aproximas, te equivocas un poco. Ese fallo se mide de dos formas.</p>
        <ul><li><strong>Error absoluto</strong> = |valor exacto − valor aproximado|. Siempre sale positivo y tiene la unidad del dato.</li>
        <li><strong>Error relativo</strong> = error absoluto : valor exacto. Se suele dar en <strong>%</strong>: multiplica por 100.</li></ul>
        <p>Ejemplo: exacto 200, aproximado 190. Error absoluto = |200 − 190| = 10. Error relativo = 10 : 200 = 0,05 = 5 %.</p>`,
      en: `<h2>How it works</h2>
        <p>When you approximate, you are a little off. That mistake is measured in two ways.</p>
        <ul><li><strong>Absolute error</strong> = |exact value − approximate value|. It is always positive and has the unit of the data.</li>
        <li><strong>Relative error</strong> = absolute error ÷ exact value. It is usually given as a <strong>%</strong>: multiply by 100.</li></ul>
        <p>Example: exact 200, approximate 190. Absolute error = |200 − 190| = 10. Relative error = 10 ÷ 200 = 0.05 = 5%.</p>`,
    },
    mesa: { es: (x, y) => `Una mesa mide exactamente ${x} cm, pero a ojo has calculado que mide ${y} cm.`, en: (x, y) => `A table is exactly ${x} cm long, but you guessed by eye that it is ${y} cm.` },
    paquete: { es: (x, y) => `Un paquete pesa exactamente ${x} g, pero una balanza vieja marca ${y} g.`, en: (x, y) => `A parcel weighs exactly ${x} g, but an old scale shows ${y} g.` },
    concierto: { es: (x, y) => `A un concierto fueron exactamente ${x} personas, pero el periódico escribió ${y}.`, en: (x, y) => `Exactly ${x} people went to a concert, but the newspaper wrote ${y}.` },
    absoluto: { es: '¿Cuál es el error absoluto?', en: 'What is the absolute error?' },
    relativo: { es: '¿Cuál es el error relativo? Escríbelo en %.', en: 'What is the relative error? Write it as a %.' },
    campo: { es: 'Error', en: 'Error' },
    restamos: { es: 'Error absoluto = |valor exacto − valor medido|', en: 'Absolute error = |exact value − measured value|' },
    dividimos: { es: 'Error relativo = error absoluto : valor exacto', en: 'Relative error = absolute error ÷ exact value' },
    porcentaje: { es: 'Para pasarlo a %, multiplicamos por 100', en: 'To turn it into a %, we multiply by 100' },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>La calculadora da muchas cifras, pero no todas sirven. Da el resultado con la <strong>precisión de lo que mides o cuentas</strong>.</p>
        <ul><li>Dinero: el céntimo es lo más pequeño (0,01 €): <strong>centésimas</strong>.</li>
        <li>Una cinta con marcas cada milímetro: 1 mm = 0,001 m: <strong>milésimas</strong> de metro. Cada centímetro (0,01 m): centésimas. Cada 100 g (0,1 kg): décimas de kilo.</li>
        <li>Cosas que no se parten (autobuses, personas): <strong>unidades</strong>.</li></ul>`,
      en: `<h2>How it works</h2>
        <p>A calculator gives many digits, but not all of them are useful. Give the answer with the <strong>precision of what you measure or count</strong>.</p>
        <ul><li>Money: the cent is the smallest amount (0.01): <strong>hundredths</strong>.</li>
        <li>A tape with a mark every millimetre: 1 mm = 0.001 m: <strong>thousandths</strong> of a metre. Every centimetre (0.01 m): hundredths. Every 100 g (0.1 kg): tenths of a kilo.</li>
        <li>Things that cannot be split (buses, people): <strong>units</strong>.</li></ul>`,
    },
    dinero: {
      es: (t, p, v) => `Repartes ${t} € entre ${p} amigos a partes iguales. La calculadora da ${v} € para cada uno. Pagáis con tarjeta, que cobra hasta el céntimo.`,
      en: (t, p, v) => `You share €${t} equally among ${p} friends. The calculator gives €${v} each. You pay by card, which charges down to the cent.`,
    },
    autobuses: {
      es: (t, p, v) => `Hay ${t} personas y cada autobús tiene ${p} plazas. La calculadora da ${v} autobuses. Los autobuses no se pueden partir.`,
      en: (t, p, v) => `There are ${t} people and each bus has ${p} seats. The calculator gives ${v} buses. Buses cannot be split.`,
    },
    tabla: {
      es: (t, p, v) => `Cortas una tabla de ${t} m en ${p} partes iguales. La calculadora da ${v} m por parte. Tu cinta métrica tiene marcas cada milímetro.`,
      en: (t, p, v) => `You cut a ${t} m board into ${p} equal parts. The calculator gives ${v} m per part. Your tape measure has a mark every millimetre.`,
    },
    cuerda: {
      es: (t, p, v) => `Cortas una cuerda de ${t} m en ${p} trozos iguales. La calculadora da ${v} m por trozo. Tu cinta de costura tiene marcas cada centímetro.`,
      en: (t, p, v) => `You cut a ${t} m rope into ${p} equal pieces. The calculator gives ${v} m per piece. Your sewing tape has a mark every centimetre.`,
    },
    bolsas: {
      es: (t, p, v) => `Repartes ${t} kg de patatas en ${p} bolsas iguales. La calculadora da ${v} kg por bolsa. Tu báscula marca de 100 en 100 gramos.`,
      en: (t, p, v) => `You divide ${t} kg of potatoes into ${p} equal bags. The calculator gives ${v} kg per bag. Your scale shows steps of 100 grams.`,
    },
    pregunta: {
      dinero: { es: '¿Con qué precisión das lo que paga cada uno?', en: 'How precisely do you give what each person pays?' },
      autobuses: { es: '¿Con qué precisión das el número de autobuses?', en: 'How precisely do you give the number of buses?' },
      tabla: { es: '¿Con qué precisión das lo que mide cada parte?', en: 'How precisely do you give the length of each part?' },
      cuerda: { es: '¿Con qué precisión das lo que mide cada trozo?', en: 'How precisely do you give the length of each piece?' },
      bolsas: { es: '¿Con qué precisión das lo que pesa cada bolsa?', en: 'How precisely do you give the weight of each bag?' },
    },
    razon: {
      dinero: { es: 'El céntimo es 0,01 €: la cifra más pequeña que se cobra son las centésimas', en: 'A cent is €0.01: the smallest amount charged is the hundredths' },
      autobuses: { es: 'Los autobuses se cuentan de uno en uno: unidades (y hay que pedir uno más si no llegan, porque no cabe todo el mundo)', en: 'Buses are counted one by one: units (and you must order one more if there are not enough, because not everyone fits)' },
      tabla: { es: 'Cada marca de la cinta es 1 mm = 0,001 m: las milésimas de metro', en: 'Each mark on the tape is 1 mm = 0.001 m: the thousandths of a metre' },
      cuerda: { es: 'Cada marca de la cinta es 1 cm = 0,01 m: las centésimas de metro', en: 'Each mark on the tape is 1 cm = 0.01 m: the hundredths of a metre' },
      bolsas: { es: 'Cada paso de la báscula es 100 g = 0,1 kg: las décimas de kilo', en: 'Each step of the scale is 100 g = 0.1 kg: the tenths of a kilo' },
    },
    resultado: { es: 'Redondeamos la calculadora a esa precisión', en: 'We round the calculator’s answer to that precision' },
    a: { es: 'a las', en: 'to the' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para comprobar un cálculo sin calculadora, <strong>redondea cada número a las unidades</strong> y opera con los números redondeados. Sale un resultado parecido al exacto.</p>
        <p>Ejemplo: 19,8 · 4,1 ≈ 20 · 4 = 80 (el exacto es 81,18). Si tu resultado tiene la coma mal colocada, será 10 veces mayor o menor que la estimación.</p>`,
      en: `<h2>How it works</h2>
        <p>To check a calculation without a calculator, <strong>round each number to the nearest whole number</strong> and work with the rounded numbers. The result is close to the exact one.</p>
        <p>Example: 19.8 · 4.1 ≈ 20 · 4 = 80 (the exact answer is 81.18). If your result has the point in the wrong place, it will be 10 times bigger or smaller than the estimate.</p>`,
    },
    compra: {
      es: (a, b) => `Compras dos cosas: una cuesta ${a} € y la otra ${b} €. Redondeando cada precio a las unidades, ¿cuánto estimas que pagarás en total?`,
      en: (a, b) => `You buy two things: one costs €${a} and the other €${b}. Rounding each price to the nearest whole number, about how much will you pay in total?`,
    },
    gasolina: {
      es: (a, b) => `Un litro de gasolina cuesta ${a} € y echas ${b} litros. Redondeando cada número a las unidades, ¿cuánto estimas que pagarás?`,
      en: (a, b) => `A litre of petrol costs €${a} and you put in ${b} litres. Rounding each number to the nearest whole number, about how much will you pay?`,
    },
    viaje: {
      es: (a, b) => `Recorres ${a} km en ${b} horas. Redondeando cada número a las unidades, ¿cuál es tu velocidad media aproximada?`,
      en: (a, b) => `You travel ${a} km in ${b} hours. Rounding each number to the nearest whole number, what is your approximate average speed?`,
    },
    redondeamos: { es: 'Redondeamos cada número a las unidades', en: 'We round each number to the nearest whole number' },
    operamos: { es: 'Operamos con los redondeados', en: 'We work with the rounded numbers' },
    comprobamos: { es: 'Con la calculadora, el resultado exacto es', en: 'With a calculator, the exact result is' },
    lejos: { es: 'Las otras opciones están muy lejos de ese resultado', en: 'The other options are far from that result' },
  },
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    has_elegido: { es: 'Has elegido', en: 'You chose' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
  },
};

// --- Enunciados -----------------------------------------------------------------------------

export const enunciado1 = (it, { tt, idioma }) => {
  const o = nombreOrden(it.cifras, idioma);
  const o1 = idioma === 'en' && it.modo === 'redondear' ? ORDENES[-it.cifras].singular.en : o;
  return `<p class="instruccion">${tt(TX.ej1[it.modo])(cuenta(decimalDe(it, idioma)), o1)}</p>`;
};

export const enunciado2 = (it, { tt, idioma }) => `
  <p class="instruccion">${tt(TX.ej2[it.ctx])(it.exacto, it.aprox)}</p>
  <p class="instruccion">${tt(TX.ej2[it.tipo])}</p>`;

export const enunciado3 = (it, { tt, idioma }) => {
  const v = aTexto(cocienteEj3(it), idioma, 4);
  return `<p class="instruccion">${tt(TX.ej3[it.ctx])(it.total, it.partes, v)}</p><p class="instruccion">${tt(TX.ej3.pregunta[it.ctx])}</p>`;
};

/** El texto de una cantidad de la pregunta 4: un dato con sus cifras en el idioma. */
export const datoEj4 = (x, idioma) => aTexto(dec(x.m, x.k), idioma, x.k);
export const enunciado4 = (it, { tt, idioma }) => `<p class="instruccion">${tt(TX.ej4[it.op])(datoEj4(it.a, idioma), datoEj4(it.b, idioma))}</p>`;

/** Texto de una opción del ejercicio 3: «a las centésimas». */
export const opcion3 = (o, idioma) => `${TX.ej3.a[idioma]} ${idioma === 'en' ? ORDENES[-o].en : ORDENES[-o].es}`;
/** Texto de una opción del ejercicio 4: «80 €», «20 km/h». */
export function opcion4(it, valor, idioma) {
  const n = numeroTexto(valor, idioma);
  return it.op === 'viaje' ? `${n} km/h` : idioma === 'en' ? `€${n}` : `${n} €`;
}

// --- Explicaciones ------------------------------------------------------------------------

/** «5,0 %» en español y «5.0%» en inglés. */
const pct = idioma => (idioma === 'en' ? '%' : ' %');
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

export function explica1(it, { tt, idioma }) {
  const x = TX.ej1;
  const resp = respuestaEj1(it);
  const orden = nombreOrden(it.cifras, idioma);
  const digito = Math.floor(it.m / 10 ** (it.k - it.cifras - 1)) % 10;
  const conserva = aTexto(dec(Math.floor(it.m / 10 ** (it.k - it.cifras)), it.cifras), idioma, it.cifras);
  const paso1 = tt(x.dejamos)(it.cifras, orden).replace('{}', cuenta(conserva));
  const paso2 = it.modo === 'truncar' ? `${tt(x.corta)}.` : `${tt(x.primera)} ${cuenta(digito)}. ${digito >= 5 ? tt(x.sube) : tt(x.igual)}.`;
  const paso3 = `${cuenta(`${decimalDe(it, idioma)} → ${aTexto(resp, idioma, it.cifras)}`)}.`;
  return `${lista([paso1, paso2, paso3])}${final(tt, cuenta(aTexto(resp, idioma, it.cifras)))}`;
}

export function explica2(it, { tt, idioma }) {
  const x = TX.ej2;
  const e = errorAbsoluto(it);
  const u = unidadEj2(it.ctx, idioma);
  const abs = `${cuenta(`|${it.exacto} − ${it.aprox}| = ${e}`)} ${u}`;
  if (it.tipo === 'absoluto') return `${lista([`${tt(x.restamos)}.`, `${abs}.`])}${final(tt, cuenta(`${e} ${u}`))}`;
  const r = errorRelativo(it);
  const dec3 = aTexto(dec((1000 * e) / it.exacto, 3), idioma, 3);
  const pasos = [
    `${tt(x.restamos)}: ${abs}.`,
    `${tt(x.dividimos)}: ${cuenta(`${e} : ${it.exacto} = ${dec3}`)}.`,
    `${tt(x.porcentaje)}: ${cuenta(`${dec3} · 100 = ${aTexto(r, idioma, 1)}${pct(idioma)}`)}.`,
  ];
  return `${lista(pasos)}${final(tt, cuenta(`${aTexto(r, idioma, 1)}${pct(idioma)}`))}`;
}

export function explica3(it, { tt, idioma }) {
  const x = TX.ej3;
  const buena = CONTEXTOS_EJ3[it.ctx].orden;
  const res = resultadoEj3(it);
  const pasos = [
    `${tt(x.razon[it.ctx])}.`,
    `${tt(x.resultado)}: ${cuenta(`${aTexto(cocienteEj3(it), idioma, 4)} → ${aTexto(res, idioma, buena)}`)}.`,
  ];
  if (it.ctx === 'autobuses') pasos.push(`${idioma === 'en' ? 'So you order' : 'Por tanto, se piden'} ${cuenta(Math.ceil(it.total / it.partes))} ${idioma === 'en' ? 'buses' : 'autobuses'}.`);
  else pasos.push(`${idioma === 'en' ? 'Digits kept' : 'Cifras decimales que se dejan'}: ${cuenta(buena)}.`);
  return `${lista(pasos)}${final(tt, cuenta(opcion3(buena, idioma)))}`;
}

export function explica4(it, { tt, idioma }) {
  const x = TX.ej4;
  const est = estimacion(it);
  const ra = Math.floor((2 * it.a.m + 10 ** it.a.k) / (2 * 10 ** it.a.k));
  const rb = Math.floor((2 * it.b.m + 10 ** it.b.k) / (2 * 10 ** it.b.k));
  const signo = it.op === 'compra' ? '+' : it.op === 'gasolina' ? '·' : ':';
  const pasos = [
    `${tt(x.redondeamos)}: ${cuenta(`${datoEj4(it.a, idioma)} ≈ ${ra}`)} ${idioma === 'en' ? 'and' : 'y'} ${cuenta(`${datoEj4(it.b, idioma)} ≈ ${rb}`)}.`,
    `${tt(x.operamos)}: ${cuenta(`${ra} ${signo} ${rb} = ${numeroTexto(est, idioma)}`)}.`,
    `${tt(x.comprobamos)} ${cuenta(numeroTexto(valorExacto(it), idioma))}. ${tt(x.lejos)}.`,
  ];
  return `${lista(pasos)}${final(tt, cuenta(opcion4(it, est, idioma)))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------------

/** Fallo: lo que escribió o eligió el alumno (HTML ya formado) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, escrito, textos) {
  const explica = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 }[ejercicio](it, textos);
  const encabezado = ejercicio === 1 || ejercicio === 2 ? TX.comunes.tu_respuesta : TX.comunes.has_elegido;
  return `<p>${textos.tt(encabezado)} ${cuenta(escrito)}.</p>${explica}`;
}
