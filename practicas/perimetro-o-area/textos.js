// «¿Perímetro o área?»: textos propios, siempre { es, en }. Producto con «·», nunca «×». Inglés sencillo, con la
// palabra no matemática que decide la respuesta aclarada entre paréntesis. Solo el rectángulo y el cuadrado.

import { rectangulo, enunciado, medidaTexto } from '../_comun/geometria.js';
import { aTexto } from '../_comun/proporcion.js';
import { situacionDe, buenaDe, perimetroDe, areaDe, datosDe, ctxDe, opcionesDe, unidadesDe } from './logica.js';

const cuenta = c => `<span class="cuenta">${c}</span>`;
const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const dosPuntos = (a, b) => `${a}: ${b}`;

export const NOMBRE = {
  perimetro: { es: 'el perímetro', en: 'the perimeter' },
  area: { es: 'el área', en: 'the area' },
};
const CAMPO = {
  perimetro: { es: 'Perímetro', en: 'Perimeter' },
  area: { es: 'Área', en: 'Area' },
};
const QUE_ES = {
  perimetro: { es: 'la longitud del borde (se mide en metros, m)', en: 'the length of the edge (measured in metres, m)' },
  area: { es: 'la superficie de dentro (se mide en metros cuadrados, m²)', en: 'the surface inside (measured in square metres, m²)' },
};
const QUE_ES_CM = {
  perimetro: { es: 'la longitud del borde (se mide en centímetros, cm)', en: 'the length of the edge (measured in centimetres, cm)' },
  area: { es: 'la superficie de dentro (se mide en centímetros cuadrados, cm²)', en: 'the surface inside (measured in square centimetres, cm²)' },
};
const queEs = (pide, it, idioma) => (it.u === 'cm' ? QUE_ES_CM : QUE_ES)[pide][idioma];

export const TX = {
  piden: {
    nombre: { es: '¿Qué te piden?', en: 'What are you asked for?' },
    detalle: { es: 'Decide si piden el perímetro o el área', en: 'Decide whether you are asked for the perimeter or the area' },
    instruccion: { es: '¿Qué hay que calcular?', en: 'What do you need to work out?' },
    borde: { es: 'El perímetro (una longitud)', en: 'The perimeter (a length)' },
    interior: { es: 'El área (una superficie)', en: 'The area (a surface)' },
  },
  elige: {
    nombre: { es: 'Elige la respuesta', en: 'Pick the answer' },
    detalle: { es: 'Calcula lo que piden y elige la opción con su unidad', en: 'Work out what is asked and pick the option with its unit' },
  },
  calcula: {
    nombre: { es: 'Calcula las dos', en: 'Work out both' },
    detalle: { es: 'Perímetro y área de la misma figura, cada uno con su unidad', en: 'Perimeter and area of the same shape, each with its unit' },
    campo: { es: 'Resultado', en: 'Result' },
    unidad: { es: 'Unidad', en: 'Unit' },
  },
  no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
};

// ─── La figura ─────────────────────────────────────────────────────────────────

/** El rectángulo (o cuadrado) del ítem, a escala y con sus lados rotulados; el texto alternativo no da la respuesta. */
export function figuraDe(it, idioma) {
  return it.cuadrado
    ? rectangulo({ base: it.b, cuadrado: true, unidad: it.u, idioma, rotulos: { base: true, altura: false } })
    : rectangulo({ base: it.b, altura: it.h, unidad: it.u, idioma, rotulos: { base: true, altura: true } });
}
export const figuraHtml = (it, idioma) => `<div class="figura-geo">${figuraDe(it, idioma).svg}</div>`;

// ─── Enunciados ────────────────────────────────────────────────────────────────

export const enunciadoPiden = (it, idioma) => situacionDe(it.id)[idioma];
export const enunciadoElige = (it, idioma) => enunciado(ctxDe(it), datosDe(it), idioma, it.pregunta);
export const enunciadoCalcula = (it, idioma, pide) => enunciado(ctxDe(it), datosDe(it), idioma, pide);

/** Cada cuenta del ítem con su unidad: perímetro y área, en una línea cada una. */
export function cuentas(it, idioma) {
  const P = aTexto(perimetroDe(it), idioma), A = aTexto(areaDe(it), idioma);
  const u = it.u;
  return {
    perimetro: it.cuadrado ? `4 · ${it.b} = ${P}` : `2 · ${it.b} + 2 · ${it.h} = ${2 * it.b} + ${2 * it.h} = ${P}`,
    area: it.cuadrado ? `${it.b} · ${it.b} = ${A}` : `${it.b} · ${it.h} = ${A}`,
    P, A, u,
  };
}
export const textoRespuesta = (it, idioma) => aTexto(it.pregunta === 'perimetro' ? perimetroDe(it) : areaDe(it), idioma);

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

export function explicaPiden(it, idioma) {
  const buena = buenaDe(it);
  const es = idioma === 'es';
  const pasos = buena === 'perimetro'
    ? [es ? 'Aquí se recorre o se rodea el borde: lo que cuenta es una longitud.' : 'Here you go along or round the edge: what counts is a length.',
      es ? 'Una longitud se mide en metros (m) y es el perímetro.' : 'A length is measured in metres (m) and it is the perimeter.']
    : [es ? 'Aquí se cubre lo de dentro: lo que cuenta es una superficie.' : 'Here you cover the inside: what counts is a surface.',
      es ? 'Una superficie se mide en metros cuadrados (m²) y es el área.' : 'A surface is measured in square metres (m²) and it is the area.'];
  return `${lista(pasos)}${respuesta(TX.piden[buena === 'perimetro' ? 'borde' : 'interior'][idioma].toLowerCase().replace(/^el /, 'el '), idioma)}`;
}
export function feedbackPiden(it, elegida, idioma) {
  const es = idioma === 'es';
  const buena = buenaDe(it);
  const dijo = es
    ? `Has elegido ${NOMBRE[elegida].es}, pero aquí se ${buena === 'perimetro' ? 'recorre el borde' : 'cubre lo de dentro'}.`
    : `You chose ${NOMBRE[elegida].en}, but here you ${buena === 'perimetro' ? 'go along the edge' : 'cover the inside'}.`;
  return `${dijo} ${explicaPiden(it, idioma)}`;
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

export function explicaElige(it, idioma) {
  const c = cuentas(it, idioma);
  const es = idioma === 'es';
  const pide = it.pregunta;
  const otro = pide === 'perimetro' ? 'area' : 'perimetro';
  const nombre = NOMBRE[pide][idioma];
  const pasos = [
    es ? `Piden ${nombre}: ${queEs(pide, it, idioma)}.` : `You are asked for ${nombre}: ${queEs(pide, it, idioma)}.`,
    `${CAMPO[pide][idioma]}: ${cuenta(c[pide])}`,
    es ? `${CAMPO[otro].es} (${cuenta(c[otro])}) es otra cosa: no es lo que piden.` : `${CAMPO[otro].en} (${cuenta(c[otro])}) is something else: it is not what is asked.`,
  ];
  return `${lista(pasos)}${respuesta(textoRespuesta(it, idioma), idioma)}`;
}
export function feedbackElige(it, elegida, error, idioma) {
  const es = idioma === 'es';
  const pide = it.pregunta, otro = pide === 'perimetro' ? 'area' : 'perimetro';
  const x = aTexto(elegida, idioma);
  let motivo;
  if (error === 'unidad-cambiada') {
    motivo = es ? `el número es el bueno, pero la unidad no: ${pide === 'perimetro' ? 'un perímetro es una longitud (m)' : 'un área es una superficie (m²)'}`
      : `the number is right, but the unit is not: ${pide === 'perimetro' ? 'a perimeter is a length (m)' : 'an area is a surface (m²)'}`;
  } else if (error === pide + '-unidad-cambiada' || error.endsWith('-unidad-cambiada')) {
    motivo = es ? `ese número es el ${otro === 'area' ? 'del área' : 'del perímetro'} y, además, la unidad no es la de ${NOMBRE[pide].es.replace('el ', '')}`
      : `that number is the ${otro}’s and the unit is not the ${pide}’s either`;
  } else {
    motivo = es ? `es ${NOMBRE[otro].es} (${queEs(otro, it, idioma).replace(/ \(.*$/, '')}), no ${NOMBRE[pide].es}`
      : `that is ${NOMBRE[otro].en} (${queEs(otro, it, idioma).replace(/ \(.*$/, '')}), not ${NOMBRE[pide].en}`;
  }
  return `${es ? `Has elegido ${x}: ` : `You picked ${x}: `}${motivo}. ${explicaElige(it, idioma)}`;
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

export function explicaCalcula(it, idioma) {
  const c = cuentas(it, idioma);
  const es = idioma === 'es';
  const pasos = [
    `${CAMPO.perimetro[idioma]} (${es ? 'el borde, una longitud' : 'the edge, a length'}): ${cuenta(c.perimetro)}`,
    `${CAMPO.area[idioma]} (${es ? 'lo de dentro, una superficie' : 'the inside, a surface'}): ${cuenta(c.area)}`,
  ];
  return `${lista(pasos)}${respuesta(`${CAMPO.perimetro[idioma].toLowerCase()} ${c.P}; ${CAMPO.area[idioma].toLowerCase()} ${c.A}`, idioma)}`;
}

const MOTIVO = {
  'unidad-cambiada': {
    perimetro: { es: 'el número está bien, pero un perímetro es una longitud: va en {u}', en: 'the number is right, but a perimeter is a length: it goes in {u}' },
    area: { es: 'el número está bien, pero un área es una superficie: va en {u}²', en: 'the number is right, but an area is a surface: it goes in {u}²' },
  },
  'perimetro-por-area': { es: 'ese número es el del área (lo de dentro), y aquí se pide el perímetro (el borde)', en: 'that number is the area (the inside), but the perimeter (the edge) is asked for' },
  'area-por-perimetro': { es: 'ese número es el del perímetro (el borde), y aquí se pide el área (lo de dentro)', en: 'that number is the perimeter (the edge), but the area (the inside) is asked for' },
  'medio-perimetro': { es: 'has sumado solo dos lados: el rectángulo tiene cuatro', en: 'you added only two sides: a rectangle has four' },
  'lado-por-cuatro': { es: 'has multiplicado un lado por 4 como si fuera un cuadrado; este rectángulo tiene dos lados distintos', en: 'you multiplied one side by 4 as if it were a square; this rectangle has two different sides' },
  otro: { es: 'ese número no sale', en: 'that number is not right' },
};

/** Una línea por campo: bien, o qué le pasa y su cuenta. `escrito` = { perimetro: texto, area: texto } ya con unidad. */
export function feedbackCalcula(it, resultado, escrito, idioma) {
  const c = cuentas(it, idioma);
  const es = idioma === 'es';
  const unidad = unidadesDe(it);
  const lineas = ['perimetro', 'area'].map(pide => {
    const r = resultado[pide];
    const bien = pide === 'perimetro' ? c.P : c.A;
    if (r.ok) return `<li>${CAMPO[pide][idioma]}: ${es ? 'bien' : 'right'}, ${bien}.</li>`;
    const m = r.error === 'unidad-cambiada' ? MOTIVO['unidad-cambiada'][pide][idioma].replace('{u}', it.u) : MOTIVO[r.error][idioma];
    return `<li>${CAMPO[pide][idioma]}: ${es ? 'has escrito' : 'you wrote'} ${escrito[pide]}; ${m}. ${es ? 'Sale' : 'It is'} ${cuenta(c[pide])}.</li>`;
  });
  void unidad;
  return `<ol class="pasos-ayuda">${lineas.join('')}</ol>${respuesta(`${CAMPO.perimetro[idioma].toLowerCase()} ${c.P}; ${CAMPO.area[idioma].toLowerCase()} ${c.A}`, idioma)}`;
}

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const EJEMPLO = { b: 12, h: 8, u: 'm', cuadrado: false };
const fig = idioma => figuraHtml(EJEMPLO, idioma);
const introCalculo = idioma => {
  const c = cuentas(EJEMPLO, idioma);
  return `${fig(idioma)}<p>${idioma === 'es' ? 'Perímetro (el borde, en m)' : 'Perimeter (the edge, in m)'}: ${cuenta(c.perimetro)}.</p>
    <p>${idioma === 'es' ? 'Área (lo de dentro, en m²)' : 'Area (the inside, in m²)'}: ${cuenta(c.area)}.</p>`;
};
export const INTRO = {
  piden: {
    es: `<h2>Cómo se hace</h2>
      <p>Se lee la situación y se decide si hay que <strong>recorrer el borde</strong> (perímetro: una longitud, en m) o <strong>cubrir lo de dentro</strong> (área: una superficie, en m²).</p>
      <p>Por ejemplo: <em>poner una valla alrededor de un huerto</em> es el perímetro; <em>sembrar césped en el huerto</em> es el área.</p>
      <p>No hay que calcular nada: solo elegir.</p>`,
    en: `<h2>How it works</h2>
      <p>Read the situation and decide whether you have to <strong>go along the edge</strong> (perimeter: a length, in m) or <strong>cover the inside</strong> (area: a surface, in m²).</p>
      <p>For example: <em>putting a fence (valla) round a vegetable plot</em> is the perimeter; <em>sowing lawn (césped) in the plot</em> is the area.</p>
      <p>You do not have to calculate anything: just choose.</p>`,
  },
  elige: {
    es: `<h2>Cómo se hace</h2><p>Un jardín rectangular mide 12 m por 8 m.</p>${introCalculo('es')}
      <p>Si piden la valla para rodearlo, la respuesta es <strong>40 m</strong>; si piden el césped para cubrirlo, <strong>96 m²</strong>. Fíjate también en la unidad: <strong>40 m²</strong> y <strong>96 m</strong> no valen.</p>`,
    en: `<h2>How it works</h2><p>A rectangular garden is 12 m by 8 m.</p>${introCalculo('en')}
      <p>If you are asked for the fence to go round it, the answer is <strong>40 m</strong>; if you are asked for the lawn to cover it, <strong>96 m²</strong>. Look at the unit too: <strong>40 m²</strong> and <strong>96 m</strong> are wrong.</p>`,
  },
  calcula: {
    es: `<h2>Cómo se hace</h2><p>Un jardín rectangular mide 12 m por 8 m. Hay que calcular las dos cosas.</p>${introCalculo('es')}
      <p>Escribe cada número y elige su unidad con los botones <strong>m</strong> y <strong>m²</strong>.</p>`,
    en: `<h2>How it works</h2><p>A rectangular garden is 12 m by 8 m. You have to work out both things.</p>${introCalculo('en')}
      <p>Write each number and choose its unit with the <strong>m</strong> and <strong>m²</strong> buttons.</p>`,
  },
};

export { opcionesDe, medidaTexto };
