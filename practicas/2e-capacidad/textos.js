// Textos de «Volumen y capacidad» de 2.º (ficha 45 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as C from '../_comun/cuerpos.js';
import {
  nombreError, ERRORES_USADOS, solucion, cuerpo2, medida1, medida4, objeto4, rango4, veces4, textoSituacion3, etiqueta3,
  separaPar, error4, UNIDAD_TIPICA,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');
const med = (valor, unidad, idioma) => C.medidaATexto(C.medida(valor, unidad), idioma);

// --- Figura (solo el ej. 2) -------------------------------------------------------------------------------

export function figura(it, idioma = 'es') {
  return C.perspectiva(cuerpo2(it), { rotulos: { largo: true, ancho: true, alto: true }, idioma, oculto: [solucion(it).texto('es'), solucion(it).texto('en')] });
}
export const figuraHtml = (it, idioma) => (it.ej === 2 ? `<div class="figura-cuerpo">${figura(it, idioma).svg}</div>` : '');

// --- Enunciados -----------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => pregunta(idioma === 'en'
  ? `Write ${C.medidaATexto(medida1(it), 'en')} in ${it.a}.`
  : `Expresa ${C.medidaATexto(medida1(it), 'es')} en ${it.a}.`);

const CONTEXTO2 = {
  acuario: P('Un acuario con forma de ortoedro', 'A cuboid fish tank'),
  hinchable: P('Una piscina hinchable con forma de ortoedro', 'A cuboid inflatable pool'),
  deposito: P('Un depósito con forma de ortoedro', 'A cuboid water tank'),
};
const LLENA2 = {
  acuario: P('con un grifo', 'with a tap'),
  hinchable: P('con una manguera', 'with a hose'),
  deposito: P('con una manguera', 'with a hose'),
};
export const enunciado2 = (it, idioma) => {
  const d = u => med(it[u], it.unidad, idioma);
  const q = `${C.medidaATexto(C.medida(it.caudal, null), idioma)} L/min`;
  return idioma === 'en'
    ? problema(`${CONTEXTO2[it.contexto].en} is ${d('largo')} long, ${d('ancho')} wide and ${d('alto')} high. It is filled completely ${LLENA2[it.contexto].en} that runs at ${q}.`)
      + pregunta('How many minutes does it take to fill?')
    : problema(`${CONTEXTO2[it.contexto].es} mide ${d('largo')} de largo, ${d('ancho')} de ancho y ${d('alto')} de alto. Se llena del todo ${LLENA2[it.contexto].es} que echa ${q}.`)
      + pregunta('¿Cuántos minutos tarda en llenarse?');
};

/** Entre comillas: «…» en español, “…” en inglés. */
const comillas = (t, idioma) => (idioma === 'en' ? `“${t}”` : `«${t}»`);
export const enunciado3 = (it, idioma) => problema(comillas(textoSituacion3(it, idioma), idioma))
  + pregunta(idioma === 'en' ? 'What is measured here, and in which unit is it usually given?' : '¿Qué se mide aquí y en qué unidad se suele dar?');

/** «de» + lo que sigue, con «de el» contraído («del depósito de gasolina de un coche»). */
const deEl = t => (t.startsWith('el ') ? `del ${t.slice(3)}` : `de ${t}`);
export const enunciado4 = (it, idioma) => {
  const cap = it.escala === 'capacidad';
  return pregunta(idioma === 'en'
    ? `Which of these is the most realistic ${cap ? 'capacity' : 'volume'} of ${objeto4(it, 'en')}?`
    : `¿Cuál de estas cantidades es más creíble como ${cap ? 'capacidad' : 'volumen'} ${deEl(objeto4(it, 'es'))}?`);
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export const etiqueta4 = (o, idioma) => C.medidaATexto(medida4(o), idioma);

// --- Explicaciones ---------------------------------------------------------------------------------------------

const QUE_ES = {
  longitud: P('es una longitud: cuánto mide de largo (mm, cm, m, km)', 'is a length: how long something is (mm, cm, m, km)'),
  superficie: P('es una superficie: cuánto espacio plano cubre (cm², m², ha, km²)', 'is an area: how much flat space it covers (cm², m², ha, km²)'),
  volumen: P('es un volumen: cuánto espacio ocupa un cuerpo (cm³, dm³, m³)', 'is a volume: how much space a solid takes up (cm³, dm³, m³)'),
  capacidad: P('es una capacidad: cuánto cabe dentro de un recipiente (mL, cL, L, hL)', 'is a capacity: how much a container holds (mL, cL, L, hL)'),
  masa: P('es una masa: cuánto pesa (g, kg, t)', 'is a mass: how heavy it is (g, kg, t)'),
};

export function explica(it, { tt, idioma }) {
  const en = idioma === 'en', r = solucion(it);
  let pasos;
  if (it.ej === 1) {
    pasos = [en ? 'Remember: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.' : 'Recuerda: 1 m³ = 1000 dm³ = 1\u202f000\u202f000 cm³; 1 dm³ = 1 L; 1 cm³ = 1 mL; 1 L = 1000 mL.', ...r.pasos.map(p => p[idioma])];
  } else if (it.ej === 2) {
    pasos = [
      en ? 'Volume of a cuboid: V = length · width · height. The flow rate is in litres per minute, so the volume must be in litres (1 dm³ = 1 L; 1 m³ = 1000 L).' : 'Volumen de un ortoedro: V = largo · ancho · alto. El caudal está en litros por minuto, así que el volumen tiene que estar en litros (1 dm³ = 1 L; 1 m³ = 1000 L).',
      ...r.pasos.map(p => p[idioma]),
    ];
  } else if (it.ej === 3) {
    const { magnitud, unidad } = separaPar(it.correcta);
    pasos = [
      `${comillas(textoSituacion3(it, idioma), idioma)} ${QUE_ES[magnitud][idioma]}.`,
      en ? `The usual unit here is ${unidad}.` : `La unidad que se usa aquí es ${unidad}.`,
    ];
  } else {
    const ok = etiqueta4(it.correcta, idioma), ref = objeto4(it, idioma);
    pasos = [en ? `A realistic value for ${ref} is about ${ok}.` : `Lo creíble para ${ref} es aproximadamente ${ok}.`];
    it.opciones.forEach((o, i) => {
      if (medida4(o).valorBase().num === medida4(it.correcta).valorBase().num && medida4(o).valorBase().den === medida4(it.correcta).valorBase().den) return;
      const grande = error4(it, i) === 'demasiado-grande', n = veces4(it, i);
      pasos.push(en
        ? `${etiqueta4(o, 'en')} is about ${n} times ${grande ? 'more' : 'less'} than that: not realistic.`
        : `${etiqueta4(o, 'es')} es unas ${n} veces ${grande ? 'más' : 'menos'} que eso: no es creíble.`);
    });
  }
  return `${lista(pasos)}${solucionHtml(tt, r.texto(idioma))}`;
}

// --- Textos fijos ------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Unidades', 'Units'), detalle: P('m³, dm³, cm³, L y mL', 'm³, dm³, cm³, L and mL') },
    { nombre: P('Problemas de capacidad', 'Capacity problems'), detalle: P('Litros y tiempo de llenado', 'Litres and filling time') },
    { nombre: P('¿Qué se mide?', 'What is being measured?'), detalle: P('La magnitud y su unidad', 'The quantity and its unit') },
    { nombre: P('¿Es creíble?', 'Is it realistic?'), detalle: P('Estimar cantidades', 'Estimating quantities') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Tú has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 2500).', 'Type a number (for example 2500).'),
  },
  ej1: {
    introduccion: P(
      `<p>Entre las unidades de <strong>volumen</strong> cada escalón vale <strong>1000</strong> (no 10 ni 100): 1 m³ = 1000 dm³ y 1 dm³ = 1000 cm³. Y la <strong>capacidad</strong> se relaciona con ellas: <strong>1 dm³ = 1 L</strong> y <strong>1 cm³ = 1 mL</strong>. Si pasas a una unidad más pequeña, el número crece (se multiplica); si pasas a una más grande, disminuye (se divide).</p>
        ${ejemplo('Pasa 2,5 m³ a litros', '2,5 m³ → dm³: 2,5 · 1000 = 2500 dm³; y 1 dm³ = 1 L', '2500 L')}`,
      `<p>Between <strong>volume</strong> units each step is <strong>1000</strong> (not 10 or 100): 1 m³ = 1000 dm³ and 1 dm³ = 1000 cm³. And <strong>capacity</strong> is linked to them: <strong>1 dm³ = 1 L</strong> and <strong>1 cm³ = 1 mL</strong>. If you go to a smaller unit the number gets bigger (you multiply); to a bigger unit it gets smaller (you divide).</p>
        ${ejemplo('Change 2.5 m³ into litres', '2.5 m³ → dm³: 2.5 · 1000 = 2500 dm³; and 1 dm³ = 1 L', '2500 L')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para saber <strong>cuántos litros caben</strong> en un recipiente con forma de ortoedro se calcula su volumen (<strong>V = largo · ancho · alto</strong>) y se pasa a litros (1 dm³ = 1 L; 1 m³ = 1000 L). El <strong>tiempo de llenado</strong> es los litros entre el caudal: <strong>t = litros : (litros por minuto)</strong>.</p>
        ${ejemplo('Una pecera de 5 dm × 4 dm × 3 dm con un grifo de 10 L/min', 'V = 5 · 4 · 3 = 60 dm³ = 60 L; t = 60 : 10 = 6 min', '6 min')}`,
      `<p>To find <strong>how many litres fit</strong> in a cuboid container, find its volume (<strong>V = length · width · height</strong>) and change it into litres (1 dm³ = 1 L; 1 m³ = 1000 L). The <strong>filling time</strong> is the litres divided by the flow rate: <strong>t = litres ÷ (litres per minute)</strong>.</p>
        ${ejemplo('A fish tank of 5 dm × 4 dm × 3 dm with a tap of 10 L/min', 'V = 5 · 4 · 3 = 60 dm³ = 60 L; t = 60 ÷ 10 = 6 min', '6 min')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Antes de elegir la unidad hay que saber <strong>qué se mide</strong>: una <strong>longitud</strong> (cuánto mide de largo: m, km), una <strong>superficie</strong> (cuánto espacio plano cubre: m², cm²), un <strong>volumen</strong> (cuánto espacio ocupa: m³, dm³), una <strong>capacidad</strong> (cuánto cabe dentro de un recipiente: L, mL) o una <strong>masa</strong> (cuánto pesa: g, kg, t).</p>
        ${ejemplo('«La leche que cabe en un cartón»', 'Cuánto cabe dentro de un recipiente: es una capacidad', 'Capacidad (L)')}`,
      `<p>Before choosing the unit you must know <strong>what is being measured</strong>: a <strong>length</strong> (how long: m, km), an <strong>area</strong> (how much flat space it covers: m², cm²), a <strong>volume</strong> (how much space it takes up: m³, dm³), a <strong>capacity</strong> (how much a container holds: L, mL) or a <strong>mass</strong> (how heavy: g, kg, t).</p>
        ${ejemplo('“The milk a carton holds”', 'How much a container holds: it is a capacity', 'Capacity (L)')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Para saber si una cantidad es <strong>creíble</strong>, compárala con algo que conozcas: un vaso de agua son unos 250 mL, una botella grande 1,5 L, una bañera llena unos 200 L y una piscina municipal unos 1000 m³. Si la cantidad es unas 10, 100 o 1000 veces mayor o menor, no puede ser.</p>
        ${ejemplo('¿Cuánto cabe en un vaso de agua: 2,5 mL, 250 mL o 25 L?', '2,5 mL es una gota; 25 L es más que un cubo', '250 mL')}`,
      `<p>To decide whether a quantity is <strong>realistic</strong>, compare it with something you know: a glass of water is about 250 mL, a large bottle 1.5 L, a full bath about 200 L and a public swimming pool about 1000 m³. If the quantity is about 10, 100 or 1000 times bigger or smaller, it cannot be right.</p>
        ${ejemplo('How much does a glass of water hold: 2.5 mL, 250 mL or 25 L?', '2.5 mL is a drop; 25 L is more than a bucket', '250 mL')}`,
    ),
  },
  pista: {
    'saltos-de-10': P('Cada escalón entre unidades de volumen vale 1000, no 10.', 'Each step between volume units is 1000, not 10.'),
    'saltos-de-100': P('Cada escalón entre unidades de volumen vale 1000, no 100 (eso es en las superficies).', 'Each step between volume units is 1000, not 100 (that is for areas).'),
    'subir-por-bajar': P('Al pasar a una unidad más pequeña el número crece (se multiplica); a una más grande, disminuye (se divide).', 'Going to a smaller unit the number grows (multiply); to a bigger unit it shrinks (divide).'),
    'litro-es-cm3': P('1 L = 1 dm³ = 1000 cm³. Es 1 mL el que equivale a 1 cm³.', '1 L = 1 dm³ = 1000 cm³. It is 1 mL that equals 1 cm³.'),
    'litro-es-m3': P('1 m³ = 1000 dm³ = 1000 L: un metro cúbico no es un litro.', '1 m³ = 1000 dm³ = 1000 L: a cubic metre is not a litre.'),
    'multiplicar-por-caudal': P('Más caudal, menos tiempo: hay que dividir los litros entre el caudal.', 'More flow, less time: divide the litres by the flow rate.'),
    'caudal-entre-volumen': P('Hay que dividir los litros entre el caudal, no al revés.', 'Divide the litres by the flow rate, not the other way round.'),
    'sin-pasar-a-litros': P('El caudal está en litros por minuto: pasa antes el volumen de m³ a litros (1 m³ = 1000 L).', 'The flow rate is in litres per minute: first change the volume from m³ into litres (1 m³ = 1000 L).'),
    'confunde-longitud': P('Aquí no se mide cuánto mide de largo, sino otra cosa.', 'This is not about how long something is.'),
    'confunde-superficie': P('Aquí no se mide un espacio plano (m²), sino otra magnitud.', 'This is not about flat space (m²), it is another quantity.'),
    'confunde-volumen': P('Piensa si se mide el espacio que ocupa un cuerpo o lo que cabe dentro, o si es otra magnitud.', 'Think about whether it is the space a solid takes up, what fits inside, or another quantity.'),
    'confunde-capacidad': P('La capacidad es lo que cabe dentro de un recipiente; aquí se mide otra cosa.', 'Capacity is what a container holds; here something else is measured.'),
    'confunde-masa': P('La masa es cuánto pesa; aquí se mide otra cosa.', 'Mass is how heavy something is; here something else is measured.'),
    'demasiado-grande': P('Compara con algo que conozcas (una botella grande son 1,5 L, una bañera unos 200 L): esa cantidad es demasiado grande.', 'Compare with something you know (a large bottle is 1.5 L, a bath about 200 L): that quantity is far too big.'),
    'demasiado-pequeno': P('Compara con algo que conozcas (un vaso son 250 mL, una botella grande 1,5 L): esa cantidad es demasiado pequeña.', 'Compare with something you know (a glass is 250 mL, a large bottle 1.5 L): that quantity is far too small.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}

export { etiqueta3, UNIDAD_TIPICA, rango4 };
