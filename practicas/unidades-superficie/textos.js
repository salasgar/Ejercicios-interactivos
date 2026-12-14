// Práctica «Unidades de superficie»: textos propios, siempre { es, en }. Reglas: «·» y «:», nunca «×»; solo m², dm², cm²
// y la hectárea (acta de la U8); en superficie cada salto es por 100; cada explicación habla de LOS NÚMEROS DE ESE ÍTEM.

import { aTexto, cantidad, UNIDADES_MEDIDA } from '../_comun/proporcion.js';
import { cuadradoPartido } from '../_comun/geometria.js';
import { Fraccion } from '../_comun/fracciones.js';
import { saltos, baja, razon, ladosFigura, contextoHa, M2_POR_HA, convertir, ESCALON } from './logica.js';

const t = (i, es, en) => (i === 'es' ? es : en);
const c = s => `<span class="cuenta">${s}</span>`;
const pasos = ps => `<ol class="pasos-ayuda">${ps.map(p => `<li>${p}</li>`).join('')}</ol>`;
const ej = (es, en) => ({ es, en });
export const NO_SE_HACERLO = { es: 'No sé hacerlo', en: 'I don’t know how' };
const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const num = x => Number(x.num) / Number(x.den);

const N = (x, i) => aTexto(cantidad(x, null), i);
const M = (x, u, i) => aTexto(cantidad(x, u), i);
const nombre = (u, i) => UNIDADES_MEDIDA[u].nombre[i][1];
const flecha = (de, a) => {
  const l = baja(de, a) ? ESCALON.slice(ESCALON.indexOf(de), ESCALON.indexOf(a) + 1) : ESCALON.slice(ESCALON.indexOf(a), ESCALON.indexOf(de) + 1).reverse();
  return l.join(' → ');
};
const esHa = it => it.de === 'ha' || it.a === 'ha';

// ─── Figura ──────────────────────────────────────────────────────────────────────────────────────

export function figuraHtml(it, i) {
  const [lado, parte] = ladosFigura(it);
  return `<div class="figura-geo">${cuadradoPartido({ n: 10, idioma: i, rotulos: { lado, parte } }).svg}</div>`;
}
const figuraEjemplo = (lado, parte, i) => `<div class="figura-geo">${cuadradoPartido({ n: 10, idioma: i, rotulos: { lado, parte } }).svg}</div>`;

// ─── Enunciados ──────────────────────────────────────────────────────────────────────────────────

export const preguntaRazon = (it, i) => (baja(it.de, it.a)
  ? t(i, `Quieres pasar ${M(it.x, it.de, 'es')} a ${nombre(it.a, 'es')}. ¿Por cuánto se multiplica el número?`,
    `You want to change ${M(it.x, it.de, 'en')} to ${nombre(it.a, 'en')}. What do you multiply the number by?`)
  : t(i, `Quieres pasar ${M(it.x, it.de, 'es')} a ${nombre(it.a, 'es')}. ¿Entre cuánto se divide el número?`,
    `You want to change ${M(it.x, it.de, 'en')} to ${nombre(it.a, 'en')}. What do you divide the number by?`));

export const enunciadoRazon = (it, i) => `${it.figura ? figuraHtml(it, i) : ''}<p class="instruccion">${preguntaRazon(it, i)}</p>`;

export const enunciadoCambio = (it, i) => t(i,
  `Completa: ${M(it.x, it.de, 'es')} = … ${it.a}.`, `Fill in: ${M(it.x, it.de, 'en')} = … ${it.a}.`);

export const recuerdoHa = i => t(i, `Recuerda: ${M(1, 'ha', 'es')} = ${M(M2_POR_HA, 'm²', 'es')}.`, `Remember: ${M(1, 'ha', 'en')} = ${M(M2_POR_HA, 'm²', 'en')}.`);
export function enunciadoHectarea(it, i) {
  const k = contextoHa(it);
  if (!k) return t(i, `Completa: ${M(it.x, it.de, 'es')} = … ${it.a}.`, `Fill in: ${M(it.x, it.de, 'en')} = … ${it.a}.`);
  const frase = k[i][it.verbo];
  return it.de === 'ha'
    ? t(i, `${frase} ${M(it.x, 'ha', 'es')}. ¿Cuántos metros cuadrados son?`, `${frase} ${M(it.x, 'ha', 'en')}. How many square metres is that?`)
    : t(i, `${frase} ${M(it.x, 'm²', 'es')}. ¿Cuántas hectáreas son?`, `${frase} ${M(it.x, 'm²', 'en')}. How many hectares is that?`);
}

export const enunciadoComparar = (it, i) => t(i, '¿Qué signo va entre las dos superficies?', 'Which sign goes between the two areas?');
export const textoComparar = (it, i) => `${M(it.izq.x, it.izq.u, i)} … ${M(it.der.x, it.der.u, i)}`;

// ─── Qué ha pasado con cada error ────────────────────────────────────────────────────────────────

export const NOMBRE_ERROR = {
  'superficie-por-diez': { es: 'Has cambiado de 10 en 10', en: 'You changed in steps of 10' },
  'un-solo-salto': { es: 'Te has quedado en un solo salto', en: 'You made only one step' },
  'subir-por-bajar': { es: 'Has multiplicado donde había que dividir (o al revés)', en: 'You multiplied where you had to divide (or the other way round)' },
  'hecto-como-cien': { es: 'Has tomado la hectárea por 100 m²', en: 'You took a hectare as 100 m²' },
  'hectarea-por-mil': { es: 'Has tomado la hectárea por 1000 m²', en: 'You took a hectare as 1000 m²' },
  'mil-en-vez-de-cien': { es: 'Un salto no es por 1000', en: 'One step is not by 1000' },
  'dos-saltos-con-un-escalon': { es: 'Aquí solo hay un salto', en: 'There is only one step here' },
  'diez-con-dos-escalones': { es: 'Hay dos saltos, y cada uno es por 100', en: 'There are two steps, and each one is by 100' },
  'saltos-de-longitud-mal-contados': { es: 'Has contado mal los saltos', en: 'You counted the steps wrongly' },
  'iguales-sin-ver': { es: 'Son la misma superficie', en: 'They are the same area' },
  'signo-al-reves': { es: 'Has puesto el signo al revés', en: 'You put the sign the wrong way round' },
  'otra-respuesta': { es: 'Ese número no sale de ningún camino habitual', en: 'That number does not come from any usual method' },
};

const grande = it => (baja(it.de, it.a) ? it.de : it.a);
const pequena = it => (baja(it.de, it.a) ? it.a : it.de);

export function quePaso(id, it, i) {
  const crece = num(it.res) > num(it.x);
  switch (id) {
    case 'superficie-por-diez':
      return t(i, `En superficie cada salto es por 100, no por 10: ${M(1, grande(it), 'es')} = ${M(100, pequena(it), 'es')}.`,
        `For area each step is by 100, not by 10: ${M(1, grande(it), 'en')} = ${M(100, pequena(it), 'en')}.`);
    case 'un-solo-salto':
      return t(i, `De ${it.de} a ${it.a} hay dos saltos, y cada uno es por 100: 100 · 100 = ${N(10000, 'es')}.`,
        `From ${it.de} to ${it.a} there are two steps, and each one is by 100: 100 · 100 = ${N(10000, 'en')}.`);
    case 'subir-por-bajar':
      return t(i, `De ${it.de} a ${it.a} el número se hace ${crece ? 'más grande' : 'más pequeño'}: se ${crece ? 'multiplica' : 'divide'}, no al revés.`,
        `From ${it.de} to ${it.a} the number gets ${crece ? 'bigger' : 'smaller'}: you ${crece ? 'multiply' : 'divide'}, not the other way round.`);
    case 'hecto-como-cien':
    case 'hectarea-por-mil':
      return t(i, `Una hectárea es un cuadrado de 100 m de lado: 100 · 100 = ${N(M2_POR_HA, 'es')} m², no ${id === 'hecto-como-cien' ? '100' : '1000'} m².`,
        `A hectare is a square of side 100 m: 100 · 100 = ${N(M2_POR_HA, 'en')} m², not ${id === 'hecto-como-cien' ? '100' : '1000'} m².`);
    case 'mil-en-vez-de-cien':
      return t(i, `Cada salto de superficie es por 100 (10 · 10), no por 1000.`, `Each step of area is by 100 (10 · 10), not by 1000.`);
    case 'dos-saltos-con-un-escalon':
      return t(i, `De ${it.de} a ${it.a} solo hay un salto: es por 100, no por ${N(10000, 'es')}.`, `From ${it.de} to ${it.a} there is only one step: it is by 100, not by ${N(10000, 'en')}.`);
    case 'diez-con-dos-escalones':
      return t(i, `De ${it.de} a ${it.a} hay dos saltos, y cada uno es por 100 (no por 10): 100 · 100 = ${N(10000, 'es')}.`,
        `From ${it.de} to ${it.a} there are two steps, and each one is by 100 (not by 10): 100 · 100 = ${N(10000, 'en')}.`);
    case 'saltos-de-longitud-mal-contados':
      return t(i, `Cada salto es por 100, y aquí hay dos: 100 · 100 = ${N(10000, 'es')}, no 1000.`, `Each step is by 100, and there are two here: 100 · 100 = ${N(10000, 'en')}, not 1000.`);
    case 'signo-al-reves':
      return t(i, `Es al revés: pasadas a la misma unidad, la cantidad de la izquierda es la ${it.relacion === '<' ? 'menor' : 'mayor'}.`,
        `It is the other way round: changed to the same unit, the amount on the left is the ${it.relacion === '<' ? 'smaller' : 'larger'} one.`);
    case 'iguales-sin-ver':
      return t(i, 'Pasadas a la misma unidad, las dos cantidades valen lo mismo.', 'Changed to the same unit, both amounts are worth the same.');
    default:
      return t(i, 'Repasa los saltos, uno a uno.', 'Check the steps, one by one.');
  }
}

// ─── Explicaciones («No lo sé» y feedback) ───────────────────────────────────────────────────────

const dosMedidas = i => t(i, 'En superficie cada salto es por 100: son dos medidas (largo y ancho) y cada una cambia por 10, 10 · 10 = 100.',
  'For area each step is by 100: there are two measures (length and width) and each changes by 10, 10 · 10 = 100.');

export function explicaRazon(it, { idioma: i = 'es' } = {}) {
  const k = saltos(it.de, it.a), r = razon(it.de, it.a), sube = !baja(it.de, it.a);
  const [lado, parte] = ladosFigura(it);
  const primero = it.figura
    ? t(i, `En la figura, en cada lado de ${lado} caben 10 de ${parte}: en el cuadrado caben ${c('10 · 10 = 100')}.`,
      `In the figure, 10 pieces of ${parte} fit along each side of ${lado}: in the square there are ${c('10 · 10 = 100')}.`)
    : dosMedidas(i);
  const cuentaSaltos = k === 1 ? `100` : `100 · 100 = ${N(r, i)}`;
  return pasos([
    primero,
    t(i, `De ${it.de} a ${it.a} hay ${k} ${k === 1 ? 'salto' : 'saltos'} hacia ${sube ? 'arriba' : 'abajo'} (${flecha(it.de, it.a)}): ${c(cuentaSaltos)}.`,
      `From ${it.de} to ${it.a} there ${k === 1 ? 'is 1 step' : 'are 2 steps'} ${sube ? 'up' : 'down'} (${flecha(it.de, it.a)}): ${c(cuentaSaltos)}.`),
    t(i, `La respuesta es ${N(r, 'es')}: se ${sube ? 'divide entre' : 'multiplica por'} ${N(r, 'es')}.`,
      `The answer is ${N(r, 'en')}: you ${sube ? 'divide by' : 'multiply by'} ${N(r, 'en')}.`),
  ]);
}

/** Un cambio m² · dm² · cm², salto a salto. */
export function explicaCambio(it, { idioma: i = 'es' } = {}) {
  const b = baja(it.de, it.a), ps = [dosMedidas(i)];
  const camino = b ? ESCALON.slice(ESCALON.indexOf(it.de), ESCALON.indexOf(it.a) + 1) : ESCALON.slice(ESCALON.indexOf(it.a), ESCALON.indexOf(it.de) + 1).reverse();
  let x = it.x;
  for (let j = 0; j + 1 < camino.length; j++) {
    const u = camino[j], v = camino[j + 1], y = convertir(x, u, v);
    ps.push(t(i, `De ${u} a ${v}, se ${b ? 'multiplica por' : 'divide entre'} 100: ${c(`${N(x, 'es')} ${b ? '·' : ':'} 100 = ${N(y, 'es')} ${v}`)}.`,
      `From ${u} to ${v}, ${b ? 'multiply by' : 'divide by'} 100: ${c(`${N(x, 'en')} ${b ? '·' : ':'} 100 = ${N(y, 'en')} ${v}`)}.`));
    x = y;
  }
  ps.push(t(i, `La respuesta es ${M(it.res, it.a, 'es')}.`, `The answer is ${M(it.res, it.a, 'en')}.`));
  return pasos(ps);
}

export function explicaHectarea(it, { idioma: i = 'es' } = {}) {
  const b = it.de === 'ha', sig = b ? '·' : ':';
  return pasos([
    t(i, `Una hectárea es un cuadrado de 100 m de lado: ${c(`100 · 100 = ${N(M2_POR_HA, 'es')}`)}, o sea ${M(1, 'ha', 'es')} = ${M(M2_POR_HA, 'm²', 'es')}.`,
      `A hectare is a square of side 100 m: ${c(`100 · 100 = ${N(M2_POR_HA, 'en')}`)}, so ${M(1, 'ha', 'en')} = ${M(M2_POR_HA, 'm²', 'en')}.`),
    t(i, `De ${it.de} a ${it.a} el número se hace ${b ? 'más grande' : 'más pequeño'}: se ${b ? 'multiplica por' : 'divide entre'} ${N(M2_POR_HA, 'es')}: ${c(`${N(it.x, 'es')} ${sig} ${N(M2_POR_HA, 'es')} = ${N(it.res, 'es')}`)}.`,
      `From ${it.de} to ${it.a} the number gets ${b ? 'bigger' : 'smaller'}: you ${b ? 'multiply by' : 'divide by'} ${N(M2_POR_HA, 'en')}: ${c(`${N(it.x, 'en')} ${sig} ${N(M2_POR_HA, 'en')} = ${N(it.res, 'en')}`)}.`),
    t(i, `La respuesta es ${M(it.res, it.a, 'es')}.`, `The answer is ${M(it.res, it.a, 'en')}.`),
  ]);
}

const HTML_SIGNO = { '<': '&lt;', '=': '=', '>': '&gt;' };
export const signoHtml = s => HTML_SIGNO[s];

export function explicaComparar(it, { idioma: i = 'es' } = {}) {
  const { izq, der } = it;
  const menor = UNIDADES_MEDIDA[izq.u].factor.dividir(UNIDADES_MEDIDA[der.u].factor).simplificar();
  const uMenor = num(menor) <= 1 ? izq.u : der.u;
  const q = x => cantidad(x.x, x.u).enUnidad(uMenor).valor;
  const [a, b] = [q(izq), q(der)];
  const otra = izq.u === uMenor ? der : izq;
  const s = signoHtml(it.relacion);
  const conv = esHa(it)
    ? t(i, `${M(1, 'ha', 'es')} = ${M(M2_POR_HA, 'm²', 'es')}: ${c(`${M(otra.x, otra.u, 'es')} = ${M(q(otra), uMenor, 'es')}`)}.`,
      `${M(1, 'ha', 'en')} = ${M(M2_POR_HA, 'm²', 'en')}: ${c(`${M(otra.x, otra.u, 'en')} = ${M(q(otra), uMenor, 'en')}`)}.`)
    : t(i, `Cada salto es por 100: ${c(`${M(otra.x, otra.u, 'es')} = ${M(q(otra), uMenor, 'es')}`)}.`,
      `Each step is by 100: ${c(`${M(otra.x, otra.u, 'en')} = ${M(q(otra), uMenor, 'en')}`)}.`);
  return pasos([
    t(i, `Pasa las dos a la misma unidad, la menor: ${uMenor}.`, `Change both to the same unit, the smaller one: ${uMenor}.`),
    conv,
    t(i, `Compara: ${c(`${M(a, uMenor, 'es')} ${s} ${M(b, uMenor, 'es')}`)}.`, `Compare: ${c(`${M(a, uMenor, 'en')} ${s} ${M(b, uMenor, 'en')}`)}.`),
    t(i, `La respuesta es ${s}.`, `The answer is ${s}.`),
  ]);
}

// ─── Introducciones y nombres ────────────────────────────────────────────────────────────────────

const fig = (lado, parte, i) => figuraEjemplo(lado, parte, i);

export const TX = {
  ej1: {
    nombre: ej('¿Por cuánto se multiplica?', 'What do you multiply by?'),
    detalle: ej('Cuánto vale cada salto entre m², dm² y cm²', 'How big each step is between m², dm² and cm²'),
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Los escalones de la superficie: ${c('m² → dm² → cm²')}. <strong>Cada salto es por 100</strong>, no por 10: son dos medidas (largo y ancho).</p>
        ${fig('1 m', '1 dm', 'es')}
        <p>En cada lado de 1 m caben 10 dm; en el cuadrado, ${c('10 · 10 = 100')} cuadraditos de 1 dm². Con dos saltos: ${c('100 · 100 = 10 000')}.</p>
        <p>Hacia abajo se <strong>multiplica</strong>; hacia arriba se <strong>divide</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>The steps of area: ${c('m² → dm² → cm²')}. <strong>Each step is by 100</strong>, not by 10: there are two measures (length and width).</p>
        ${fig('1 m', '1 dm', 'en')}
        <p>Along each side of 1 m there are 10 dm; in the square, ${c('10 · 10 = 100')} small squares of 1 dm². With two steps: ${c('100 · 100 = 10 000')}.</p>
        <p>Going down you <strong>multiply</strong>; going up you <strong>divide</strong>.</p>`,
    },
  },
  ej2: {
    nombre: ej('Cambia de unidad', 'Convert'),
    detalle: ej('De m², dm² y cm² a otra de ellas, de 100 en 100', 'Between m², dm² and cm², in steps of 100'),
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Cada salto es por 100: hacia abajo se <strong>multiplica</strong> y hacia arriba se <strong>divide</strong>.</p>
        <p>Ejemplo: ${c('3 m²')} a dm². Un salto hacia abajo: ${c('3 · 100 = 300')}. Son ${c('300 dm²')}.</p>
        <p>Ejemplo: ${c('4500 cm²')} a m². Dos saltos hacia arriba: ${c('4500 : 100 = 45')} dm², y ${c('45 : 100 = 0,45')}. Son ${c('0,45 m²')}.</p>`,
      en: `<h2>How it works</h2>
        <p>Each step is by 100: going down you <strong>multiply</strong> and going up you <strong>divide</strong>.</p>
        <p>Example: ${c('3 m²')} to dm². One step down: ${c('3 · 100 = 300')}. It is ${c('300 dm²')}.</p>
        <p>Example: ${c('4500 cm²')} to m². Two steps up: ${c('4500 : 100 = 45')} dm², and ${c('45 : 100 = 0.45')}. It is ${c('0.45 m²')}.</p>`,
    },
    instruccion: ej('Escribe el número (si quieres, con la unidad).', 'Write the number (you can add the unit).'),
  },
  ej3: {
    nombre: ej('La hectárea', 'The hectare'),
    detalle: ej('De hectáreas a m² y de m² a hectáreas', 'From hectares to m² and from m² to hectares'),
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>La <strong>hectárea</strong> (ha) mide los terrenos grandes: ${c('1 ha = 10 000 m²')}. Es un cuadrado de 100 m de lado: ${c('100 · 100 = 10 000')}.</p>
        <p>Ejemplo: ${c('2,5 ha')} a m². El número se hace más grande: ${c('2,5 · 10 000 = 25 000')}. Son ${c('25 000 m²')}.</p>
        <p>Ejemplo: ${c('8000 m²')} a ha. El número se hace más pequeño: ${c('8000 : 10 000 = 0,8')}. Son ${c('0,8 ha')}.</p>`,
      en: `<h2>How it works</h2>
        <p>The <strong>hectare</strong> (ha) measures large pieces of land: ${c('1 ha = 10 000 m²')}. It is a square of side 100 m: ${c('100 · 100 = 10 000')}.</p>
        <p>Example: ${c('2.5 ha')} to m². The number gets bigger: ${c('2.5 · 10 000 = 25 000')}. It is ${c('25 000 m²')}.</p>
        <p>Example: ${c('8000 m²')} to ha. The number gets smaller: ${c('8000 : 10 000 = 0.8')}. It is ${c('0.8 ha')}.</p>`,
    },
    instruccion: ej('Escribe el número (si quieres, con la unidad).', 'Write the number (you can add the unit).'),
  },
  ej4: {
    nombre: ej('¿Cuál es mayor?', 'Which is bigger?'),
    detalle: ej('Elige <, = o > entre dos superficies en unidades distintas', 'Choose <, = or > between two areas in different units'),
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p><strong>Pasa las dos a la misma unidad</strong> y compara los números. Cada salto es por 100; ${c('1 ha = 10 000 m²')}.</p>
        <p>Ejemplo: ${c('3 m²')} y ${c('30 dm²')}. ${c('3 m² = 300 dm²')}, y ${c('300 dm² &gt; 30 dm²')}: gana ${c('3 m²')}.</p>
        <p>Ejemplo: ${c('3 m²')} y ${c('300 dm²')}: son la misma superficie, ${c('=')}.</p>`,
      en: `<h2>How it works</h2>
        <p><strong>Change both to the same unit</strong> and compare the numbers. Each step is by 100; ${c('1 ha = 10 000 m²')}.</p>
        <p>Example: ${c('3 m²')} and ${c('30 dm²')}. ${c('3 m² = 300 dm²')}, and ${c('300 dm² &gt; 30 dm²')}: ${c('3 m²')} is bigger.</p>
        <p>Example: ${c('3 m²')} and ${c('300 dm²')}: they are the same area, ${c('=')}.</p>`,
    },
  },
};
