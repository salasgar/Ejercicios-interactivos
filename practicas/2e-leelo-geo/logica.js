// Práctica de 2.º «Léelo en inglés» del tema Geometría plana (`2e-leelo-geo`, ficha 72 del reparto P2E, destreza 2E-GEO-30):
// lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-leelo-geo.test.js`.
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término del tema y cuatro significados (o al revés)
//   2. La frase     una frase con una medida o un movimiento y cuatro traducciones (en → es o es → en)
//   3. La figura    una figura (SVG de `_comun/geometria2.js`) y cuatro palabras: ¿cómo se llama lo que se ve?
//   4. Completa     una frase en inglés con un hueco y cuatro palabras
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, idioma } con `opciones` ya barajada: { texto, correcta, error }.
//
// Regla de oro: dos traducciones válidas nunca son opción buena y distractor. En la frase, las cuatro opciones dicen cosas distintas
// (otro papel —lado, perímetro, área…—, otro número, otro movimiento), no la misma cosa con otras palabras; en el vocabulario, dos
// términos solo entran juntos si sus familias son disjuntas (hipotenusa y cateto sí, porque sus definiciones no se parecen).

import { huella } from '../_comun/proporcion.js';
import * as G from '../_comun/geometria2.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: P('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'otra-magnitud': { nombre: P('Ha leído otra magnitud (lado, perímetro, área, diagonal…)', 'Read a different quantity (side, perimeter, area, diagonal…)') },
  'otro-numero': { nombre: P('Ha leído otro número', 'Read a different number') },
  'otro-movimiento': { nombre: P('Ha confundido el movimiento (traslación, simetría o giro)', 'Mixed up the transformation (translation, reflection or rotation)') },
  'otro-desplazamiento': { nombre: P('Ha confundido la dirección o el orden de los números de la traslación', 'Mixed up the direction or the order of the numbers of the translation') },
  'otro-giro': { nombre: P('Ha confundido el ángulo o el sentido del giro', 'Mixed up the angle or the direction of the rotation') },
  'otro-eje': { nombre: P('Ha confundido el eje de la simetría (X o Y)', 'Mixed up the mirror line (x-axis or y-axis)') },
  'semejante-congruente': { nombre: P('Ha confundido figuras semejantes con figuras iguales (congruentes)', 'Mixed up similar shapes with congruent shapes') },
  'hipotenusa-cateto': { nombre: P('Ha cambiado la hipotenusa por un cateto (o al revés)', 'Swapped the hypotenuse and a leg') },
  'palabra-que-no-encaja': { nombre: P('Ha elegido una palabra que no encaja', 'Chose a word that does not fit') },
};
export const nombreDe = id => ERRORES_LEELO[id]?.nombre ?? null;

// --- Reservados ---------------------------------------------------------------------------------

const CLAVES = {};
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return (rng, sesion = {}) => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng, sesion);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng, sesion);
  };
}
const reintentar = f => { for (;;) { const it = f(); if (it) return it; } };
const idiomaDe = sesion => (sesion.idioma === 'en' ? 'en' : 'es');
const entre = (rng, a, b) => a + Math.floor(rng.azar() * (b - a + 1));
const escapa = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const correctaDe = it => it.opciones.findIndex(o => o.correcta);
export const errorDe = (it, i) => it.opciones[i].error;

// --- Ej. 1: la palabra -------------------------------------------------------------------------------------------------------
// Cada término lleva `fam`: dos términos solo entran juntos en un ítem si sus familias son disjuntas (si no, uno describiría al
// otro, o se parecerían demasiado). Hipotenusa y cateto sí pueden ir juntos: sus definiciones no se parecen.

const T = (en, es, fam) => ({ id: en, en, es, fam: [].concat(fam) });
export const VOCABULARIO = [
  // semejanza
  T('similar', 'semejante (con la misma forma que otra figura y distinto tamaño: sus lados son proporcionales)', 'sem'),
  T('congruent', 'congruente (con la misma forma y el mismo tamaño que otra figura)', 'sem'),
  T('scale factor', 'la razón de semejanza (el número por el que se multiplican los lados de una figura para obtener otra semejante)', 'sem'),
  T('scale', 'la escala (la razón entre una medida en el plano y la medida real, como 1 : 100)', 'sem'),
  T('Thales’ theorem', 'el teorema de Tales (unas rectas paralelas cortan a otras dos en segmentos proporcionales)', 'sem'),
  // triángulo rectángulo
  T('hypotenuse', 'la hipotenusa (el lado más largo de un triángulo rectángulo, el opuesto al ángulo recto)', 'hip'),
  T('leg', 'el cateto (cada uno de los dos lados de un triángulo rectángulo que forman el ángulo recto)', 'cat'),
  T('right-angled triangle', 'el triángulo rectángulo (el que tiene un ángulo de 90°)', ['hip', 'cat', 'tri', 'ang', 'rtri']),
  T('Pythagoras’ theorem', 'el teorema de Pitágoras (en un triángulo rectángulo, los cuadrados de los catetos suman el cuadrado de la hipotenusa)', ['hip', 'cat', 'tri']),
  // triángulos y ángulos
  T('equilateral triangle', 'el triángulo equilátero (con los tres lados iguales)', ['tri', 'reg']),
  T('isosceles triangle', 'el triángulo isósceles (con dos lados iguales)', 'tri'),
  T('scalene triangle', 'el triángulo escaleno (con los tres lados distintos)', 'tri'),
  T('right angle', 'el ángulo recto (mide 90°)', ['ang', 'rec', 'rtri']),
  T('acute angle', 'el ángulo agudo (mide menos de 90°)', 'ang'),
  T('obtuse angle', 'el ángulo obtuso (mide más de 90° y menos de 180°)', 'ang'),
  // medidas
  T('perimeter', 'el perímetro (la suma de las longitudes de todos los lados de una figura)', ['per', 'uni-l']),
  T('area', 'el área (la superficie que ocupa una figura; se mide en cm², m²…)', ['are', 'uni-a']),
  T('centimetre', 'el centímetro (cm: la unidad para medir longitudes pequeñas)', 'uni-l'),
  T('square centimetre', 'el centímetro cuadrado (cm²: la unidad para medir áreas pequeñas)', 'uni-a'),
  T('compound shape', 'la figura compuesta (la que está formada por varias figuras más sencillas)', 'comp'),
  // elementos de una figura
  T('side', 'el lado (cada uno de los segmentos que forman el contorno de un polígono)', ['lin', 'hip', 'cat']),
  T('vertex', 'el vértice (el punto donde se juntan dos lados)', ['lin']),
  T('diagonal', 'la diagonal (el segmento que une dos vértices no consecutivos)', ['lin']),
  T('base', 'la base (el lado sobre el que se mide la altura)', ['lin', 'hip', 'cat']),
  T('height', 'la altura (la distancia perpendicular de la base al vértice opuesto)', ['lin', 'hip', 'cat']),
  T('length', 'el largo (la dimensión mayor de un rectángulo)', ['lin', 'ancho', 'hip', 'cat']),
  T('width', 'el ancho (la dimensión menor de un rectángulo)', ['lin', 'ancho', 'hip', 'cat']),
  T('parallel lines', 'las rectas paralelas (nunca se cortan)', 'rec'),
  T('perpendicular lines', 'las rectas perpendiculares (se cortan formando ángulos rectos)', ['rec', 'ang']),
  // cuadriláteros y polígonos regulares
  T('rectangle', 'el rectángulo (un cuadrilátero con cuatro ángulos rectos)', ['cuad', 'ang', 'lin']),
  T('square', 'el cuadrado (un cuadrilátero con cuatro lados iguales y cuatro ángulos rectos)', ['cuad', 'ang', 'reg']),
  T('rhombus', 'el rombo (un cuadrilátero con los cuatro lados iguales)', ['cuad', 'reg']),
  T('parallelogram', 'el romboide (un cuadrilátero con los lados opuestos paralelos)', ['cuad', 'rec']),
  T('trapezium', 'el trapecio (un cuadrilátero con un solo par de lados paralelos)', ['cuad', 'rec']),
  T('regular polygon', 'el polígono regular (el que tiene todos los lados iguales y todos los ángulos iguales)', ['reg', 'tri']),
  T('apothem', 'la apotema (la distancia del centro de un polígono regular al punto medio de un lado)', 'apo'),
  // círculo
  T('radius', 'el radio (el segmento del centro a un punto de la circunferencia)', 'circ'),
  T('diameter', 'el diámetro (el segmento que une dos puntos de la circunferencia pasando por el centro)', 'circ'),
  T('circumference', 'la circunferencia (la línea curva cuyos puntos están todos a la misma distancia del centro)', ['circ', 'per']),
  T('circle', 'el círculo (la región que encierra una circunferencia)', ['circ', 'are']),
  T('arc', 'el arco (la parte de una circunferencia entre dos de sus puntos)', 'circ'),
  T('sector', 'el sector circular (la parte de un círculo entre dos radios)', 'circ'),
  // movimientos
  T('translation', 'la traslación (mueve cada punto la misma distancia y en la misma dirección, según un vector)', 'tra'),
  T('vector', 'el vector (la flecha que indica cuánto y hacia dónde se traslada una figura)', 'tra'),
  T('rotation', 'el giro (mueve la figura un cierto ángulo alrededor de un punto fijo)', 'rot'),
  T('centre of rotation', 'el centro de giro (el punto fijo alrededor del que gira la figura)', 'rot'),
  T('clockwise', 'en el sentido de las agujas del reloj', ['rot', 'sen']),
  T('anticlockwise', 'en sentido contrario a las agujas del reloj', ['rot', 'sen']),
  T('reflection', 'la simetría axial (da la vuelta a la figura respecto a una recta, el eje)', 'ref'),
  T('mirror line', 'el espejo o eje de la simetría (la recta respecto a la que se refleja la figura)', 'ref'),
  T('image', 'la imagen (la figura que se obtiene al aplicar un movimiento a la original)', ['mov', 'tra', 'rot', 'ref']),
  T('coordinates', 'las coordenadas (los dos números que dicen dónde está un punto del plano)', 'coo'),
  T('origin', 'el origen (el punto (0, 0) donde se cortan los ejes)', 'coo'),
  T('x-axis', 'el eje X (el eje horizontal del plano)', ['coo', 'ref']),
  T('y-axis', 'el eje Y (el eje vertical del plano)', ['coo', 'ref']),
];
const POR_ID = new Map(VOCABULARIO.map(t => [t.id, t]));
export const terminoDe = id => POR_ID.get(id);
const disjuntas = (a, b) => !a.fam.some(f => b.fam.includes(f));

function generar1Bruto(rng, sesion) {
  const sentido = rng.elegir(['en_es', 'es_en']);
  const bueno = rng.elegir(VOCABULARIO);
  const malos = [];
  for (const t of rng.barajar(VOCABULARIO)) {
    if (malos.length === 3) break;
    if (!disjuntas(bueno, t) || malos.some(m => !disjuntas(m, t))) continue;
    malos.push(t);
  }
  if (malos.length < 3) return null;
  const error = t => ((bueno.id === 'hypotenuse' && t.id === 'leg') || (bueno.id === 'leg' && t.id === 'hypotenuse') ? 'hipotenusa-cateto' : 'vocabulario-confundido');
  const opcion = (t, ok) => ({ texto: sentido === 'en_es' ? t.es : t.en, id: t.id, correcta: ok, error: ok ? null : error(t) });
  const opciones = rng.barajar([opcion(bueno, true), ...malos.map(t => opcion(t, false))]);
  return {
    plantilla: `palabra-${sentido}`, sentido, termino: bueno.id,
    instruccion: `palabra_${sentido}`,
    notacion: sentido === 'en_es' ? `<p class="texto-en" lang="en">${escapa(bueno.en)}</p>` : `<p>${escapa(bueno.es)}</p>`,
    opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[1] = it => `1|${it.plantilla}|${it.termino}|${it.opciones.map(o => o.id).sort().join(',')}`;
export const generar1 = sinReservados(1, (rng, sesion) => reintentar(() => generar1Bruto(rng, sesion)));
export const clave1 = CLAVES[1];

// --- Ej. 2: la frase ------------------------------------------------------------------------------------------------------------
// Una «situación» da cuatro afirmaciones distintas { id, tipo, en, es }: la buena y tres que dicen otra cosa (otro papel, otro número,
// otro movimiento). Se traduce la buena: en → es (opciones en español) o es → en (opciones en inglés).

// Cada forma: la cota de `v` (creíble para todos los papeles) y los papeles con su frase.
export const FORMAS_MEDIDA = {
  cuadrado: {
    rango: [16, 100],
    roles: {
      lado: { en: v => `The side of the square is ${v} cm.`, es: v => `El lado del cuadrado es de ${v} cm.` },
      perimetro: { en: v => `The perimeter of the square is ${v} cm.`, es: v => `El perímetro del cuadrado es de ${v} cm.` },
      area: { en: v => `The area of the square is ${v} cm².`, es: v => `El área del cuadrado es de ${v} cm².` },
      diagonal: { en: v => `The diagonal of the square is ${v} cm.`, es: v => `La diagonal del cuadrado es de ${v} cm.` },
    },
  },
  rectangulo: {
    rango: [12, 90],
    roles: {
      largo: { en: v => `The length of the rectangle is ${v} cm.`, es: v => `El largo del rectángulo es de ${v} cm.` },
      ancho: { en: v => `The width of the rectangle is ${v} cm.`, es: v => `El ancho del rectángulo es de ${v} cm.` },
      perimetro: { en: v => `The perimeter of the rectangle is ${v} cm.`, es: v => `El perímetro del rectángulo es de ${v} cm.` },
      area: { en: v => `The area of the rectangle is ${v} cm².`, es: v => `El área del rectángulo es de ${v} cm².` },
      diagonal: { en: v => `The diagonal of the rectangle is ${v} cm.`, es: v => `La diagonal del rectángulo es de ${v} cm.` },
    },
  },
  'triangulo-rectangulo': {
    rango: [10, 60],
    roles: {
      hipotenusa: { en: v => `The hypotenuse of the right-angled triangle is ${v} cm.`, es: v => `La hipotenusa del triángulo rectángulo es de ${v} cm.` },
      cateto: { en: v => `One leg of the right-angled triangle is ${v} cm.`, es: v => `Un cateto del triángulo rectángulo es de ${v} cm.` },
      perimetro: { en: v => `The perimeter of the right-angled triangle is ${v} cm.`, es: v => `El perímetro del triángulo rectángulo es de ${v} cm.` },
      area: { en: v => `The area of the right-angled triangle is ${v} cm².`, es: v => `El área del triángulo rectángulo es de ${v} cm².` },
    },
  },
  circulo: {
    rango: [6, 60],
    roles: {
      radio: { en: v => `The radius of the circle is ${v} cm.`, es: v => `El radio del círculo es de ${v} cm.` },
      diametro: { en: v => `The diameter of the circle is ${v} cm.`, es: v => `El diámetro del círculo es de ${v} cm.` },
      circunferencia: { en: v => `The circumference of the circle is ${v} cm.`, es: v => `La longitud de la circunferencia es de ${v} cm.` },
      area: { en: v => `The area of the circle is ${v} cm².`, es: v => `El área del círculo es de ${v} cm².` },
    },
  },
};
export const FORMAS_MEDIDA_ID = Object.keys(FORMAS_MEDIDA);

function situacionMedida(rng) {
  const forma = rng.elegir(FORMAS_MEDIDA_ID);
  const F = FORMAS_MEDIDA[forma];
  const v = entre(rng, F.rango[0], F.rango[1]);
  const roles = rng.barajar(Object.keys(F.roles)).slice(0, 4);
  const alts = roles.map(r => ({ id: `${forma}:${r}:${v}`, tipo: `medida:${r}`, forma, rol: r, v, en: F.roles[r].en(v), es: F.roles[r].es(v) }));
  return { plantilla: `medida-${forma}`, alts, datos: { forma, v } };
}

const KS = [2, 3, 4, 5, 6];
function situacionSemejanza(rng) {
  const k = rng.elegir(KS);
  const tri = 'triangle A′B′C′', tr = 'triángulo A′B′C′';
  const pool = [
    { id: `sem:f:${k}`, tipo: 'sem:razon', k, en: `Triangle A′B′C′ is similar to triangle ABC, with scale factor ${k}.`, es: `El triángulo A′B′C′ es semejante al triángulo ABC, con razón de semejanza ${k}.` },
    { id: `sem:f:${k + 1}`, tipo: 'sem:razon', k: k + 1, en: `Triangle A′B′C′ is similar to triangle ABC, with scale factor ${k + 1}.`, es: `El triángulo A′B′C′ es semejante al triángulo ABC, con razón de semejanza ${k + 1}.` },
    { id: `sem:f:${k - 1}`, tipo: 'sem:razon', k: k - 1, en: `Triangle A′B′C′ is similar to triangle ABC, with scale factor ${k - 1}.`, es: `El triángulo A′B′C′ es semejante al triángulo ABC, con razón de semejanza ${k - 1}.` },
    { id: 'sem:congruente', tipo: 'sem:congruente', en: 'Triangle A′B′C′ is congruent to triangle ABC.', es: 'El triángulo A′B′C′ es congruente con el triángulo ABC.' },
    { id: `sem:p:${k}`, tipo: 'sem:perimetro', k, en: `The perimeter of ${tri} is ${k} times the perimeter of triangle ABC.`, es: `El perímetro del ${tr} es ${k} veces el perímetro del triángulo ABC.` },
    { id: `sem:a:${k * k}`, tipo: 'sem:area', k: k * k, en: `The area of ${tri} is ${k * k} times the area of triangle ABC.`, es: `El área del ${tr} es ${k * k} veces el área del triángulo ABC.` },
  ].filter(a => a.k === undefined || a.k >= 2 || a.tipo !== 'sem:razon');
  return { plantilla: 'semejanza', alts: rng.barajar(pool).slice(0, 4), datos: { k } };
}

const SENT_EN = { cw: 'clockwise', acw: 'anticlockwise' };
const SENT_ES = { cw: 'en el sentido de las agujas del reloj', acw: 'en sentido contrario a las agujas del reloj' };
/** «1 unidad», «3 unidades» / «1 unit», «3 units». */
const unidades = (n, idioma) => { const m = Math.abs(n); return idioma === 'en' ? `${m} unit${m === 1 ? '' : 's'}` : `${m} unidad${m === 1 ? '' : 'es'}`; };
function situacionMovimiento(rng) {
  let a, b;
  do { a = entre(rng, 1, 8); b = entre(rng, 1, 8); } while (a === b);
  const tr = (id, dx, dy) => ({
    id: `mov:t:${id}`, tipo: 'mov:traslacion', dx, dy,
    en: `The triangle is transformed by a translation of ${unidades(dx, 'en')} to the ${dx > 0 ? 'right' : 'left'} and ${unidades(dy, 'en')} ${dy > 0 ? 'up' : 'down'}.`,
    es: `El triángulo se transforma por una traslación de ${unidades(dx, 'es')} hacia la ${dx > 0 ? 'derecha' : 'izquierda'} y ${unidades(dy, 'es')} hacia ${dy > 0 ? 'arriba' : 'abajo'}.`,
  });
  const sim = eje => ({ id: `mov:s:${eje}`, tipo: 'mov:simetria', eje, en: `The triangle is transformed by a reflection in the ${eje}-axis.`, es: `El triángulo se transforma por una simetría respecto al eje ${eje.toUpperCase()}.` });
  const giro = (g, s) => ({
    id: `mov:g:${g}${s ?? ''}`, tipo: 'mov:giro', g, s,
    en: `The triangle is transformed by a rotation of ${g}° ${s ? `${SENT_EN[s]} ` : ''}about the origin.`,
    es: `El triángulo se transforma por un giro de ${g}° ${s ? `${SENT_ES[s]} ` : ''}con centro en el origen.`,
  });
  const pool = [tr('a', a, b), tr('b', b, a), tr('c', -a, b), tr('d', a, -b), sim('x'), sim('y'), giro(90, 'cw'), giro(90, 'acw'), giro(180)];
  return { plantilla: 'movimiento', alts: rng.barajar(pool).slice(0, 4), datos: { a, b } };
}

/** Error de una opción falsa respecto de la buena. */
function errorEntre(buena, falsa) {
  if (buena.tipo.startsWith('medida:') && falsa.tipo.startsWith('medida:')) return 'otra-magnitud';
  if (buena.tipo === 'sem:congruente' || falsa.tipo === 'sem:congruente') return 'semejante-congruente';
  if (buena.tipo === falsa.tipo) return buena.tipo === 'sem:razon' ? 'otro-numero' : buena.tipo === 'mov:traslacion' ? 'otro-desplazamiento' : buena.tipo === 'mov:giro' ? 'otro-giro' : 'otro-eje';
  if (buena.tipo.startsWith('sem:') && falsa.tipo.startsWith('sem:')) return buena.tipo === 'sem:razon' || falsa.tipo === 'sem:razon' ? 'otra-magnitud' : 'otro-numero';
  return 'otro-movimiento';
}
const enHipCat = (b, f) => (b.rol === 'hipotenusa' && f.rol === 'cateto') || (b.rol === 'cateto' && f.rol === 'hipotenusa');

function generar2Bruto(rng, sesion) {
  const sit = rng.elegir([situacionMedida, situacionMedida, situacionSemejanza, situacionMovimiento])(rng);
  const sentido = rng.elegir(['en_es', 'es_en']);
  const buena = sit.alts[0];
  const idioma = sentido === 'en_es' ? 'es' : 'en';
  const texto = a => a[idioma];
  const opciones = rng.barajar(sit.alts.map((a, i) => ({
    texto: texto(a), id: a.id, tipo: a.tipo, correcta: i === 0,
    error: i === 0 ? null : (enHipCat(buena, a) ? 'hipotenusa-cateto' : errorEntre(buena, a)),
  })));
  return {
    plantilla: `${sit.plantilla}-${sentido}`, situacion: sit.plantilla, sentido, buena: buena.id, enunciadoTexto: sentido === 'en_es' ? buena.en : buena.es,
    datos: sit.datos, instruccion: sentido === 'en_es' ? 'frase_en_es' : 'frase_es_en',
    notacion: sentido === 'en_es' ? `<p class="texto-en" lang="en">${escapa(buena.en)}</p>` : `<p>${escapa(buena.es)}</p>`,
    opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[2] = it => `2|${it.plantilla}|${it.opciones.map(o => o.id).sort().join(',')}|${it.buena}`;
export const generar2 = sinReservados(2, (rng, sesion) => reintentar(() => generar2Bruto(rng, sesion)));
export const clave2 = CLAVES[2];

// --- Ej. 3: la figura ------------------------------------------------------------------------------------------------------------
// Una figura de `geometria2.js` y una pregunta. El texto alternativo no dice cómo se llama lo que se ve.
//   lado       triángulo rectángulo con un lado rotulado x: ¿hypotenuse o leg?
//   semejantes dos triángulos, el original y una copia más grande: ¿cómo son? (similar)
//   razon      los mismos con las medidas: el número por el que se multiplican los lados (scale factor)

export const TERNAS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25]];
export const TRIANGULOS_ESCALENOS = [[4, 5, 6], [3, 4, 5], [5, 6, 7], [6, 7, 8], [5, 7, 9], [4, 6, 7], [6, 8, 10], [7, 8, 9]];
const SOBRAN_LADO = ['perimeter', 'area', 'scale factor', 'rotation', 'reflection', 'translation'];
const SOBRAN_SEM = ['congruent', 'parallel', 'perpendicular'];
const SOBRAN_RAZON = ['perimeter', 'area', 'hypotenuse', 'reflection', 'translation'];

function generar3Bruto(rng, sesion) {
  const tipo = rng.elegir(['lado', 'semejantes', 'razon']);
  const idioma = idiomaDe(sesion);
  let datos, ok, malos, enunciadoId;
  if (tipo === 'lado') {
    let [a, b, c] = rng.elegir(TERNAS);
    if (rng.azar() < 0.5) [a, b] = [b, a];
    const x = rng.elegir(['a', 'b', 'c']);
    datos = { a, b, c, x };
    ok = x === 'c' ? 'hypotenuse' : 'leg';
    malos = [x === 'c' ? 'leg' : 'hypotenuse', ...rng.barajar(SOBRAN_LADO).slice(0, 2)];
    enunciadoId = 'figura_lado';
  } else {
    const lados = rng.elegir(TRIANGULOS_ESCALENOS), k = rng.elegir([2, 3]);
    datos = { lados, k };
    if (tipo === 'semejantes') { ok = 'similar'; malos = SOBRAN_SEM.slice(); enunciadoId = 'figura_semejantes'; }
    else { ok = 'scale factor'; malos = rng.barajar(SOBRAN_RAZON).slice(0, 3); enunciadoId = 'figura_razon'; }
  }
  const opcion = (p, correcta) => ({
    texto: p, correcta,
    error: correcta ? null : (ok === 'hypotenuse' && p === 'leg') || (ok === 'leg' && p === 'hypotenuse') ? 'hipotenusa-cateto' : ok === 'similar' && p === 'congruent' ? 'semejante-congruente' : 'vocabulario-confundido',
  });
  const opciones = rng.barajar([opcion(ok, true), ...malos.map(p => opcion(p, false))]);
  return { plantilla: `figura-${tipo}`, tipo, datos, ok, instruccion: enunciadoId, opciones, idioma };
}
CLAVES[3] = it => `3|${it.tipo}|${JSON.stringify(it.datos)}|${it.opciones.map(o => o.texto).sort().join(',')}`;
export const generar3 = sinReservados(3, (rng, sesion) => reintentar(() => generar3Bruto(rng, sesion)));
export const clave3 = CLAVES[3];

/** La figura del ítem (SVG + texto alternativo en el idioma dado): sale de los datos y no da la respuesta. */
export function figura(it, idioma = 'es') {
  const d = it.datos;
  if (it.tipo === 'lado') {
    return G.trianguloPitagoras({
      a: d.a, b: d.b, c: d.c, rotulos: { [d.x]: 'x' }, unidad: 'cm', idioma,
      alt: P('Triángulo rectángulo con la marca del ángulo recto; dos lados llevan su medida y el tercero lleva la letra x.', 'Right-angled triangle with the right-angle mark; two sides show their lengths and the third one is labelled x.'),
    });
  }
  const conMedidas = it.tipo === 'razon';
  return G.semejantes({
    forma: 'triangulo', lados: d.lados, k: d.k, unidad: 'cm', idioma,
    rotulos: conMedidas ? { original: [true, true, true], copia: [true, true, true] } : { original: [], copia: [] },
    alt: conMedidas
      ? P('Dos triángulos con los lados rotulados con sus medidas, el ABC a la izquierda y el A′B′C′ a la derecha.', 'Two triangles with their sides labelled with lengths, triangle ABC on the left and triangle A′B′C′ on the right.')
      : P('Dos triángulos con los vértices rotulados, el ABC a la izquierda y el A′B′C′ a la derecha.', 'Two triangles with labelled vertices, triangle ABC on the left and triangle A′B′C′ on the right.'),
  });
}

// --- Ej. 4: completa -----------------------------------------------------------------------------------------------------------
// Cada frase lleva su palabra buena y tres que no encajan. Las malas se han comprobado una a una (regla de oro): con cada una la
// frase es falsa o no tiene sentido. Ninguna frase lleva «a/an» pegado al hueco (el test lo comprueba).

const PALABRAS = {
  hypotenuse: 'la hipotenusa', legs: 'los catetos', perimeter: 'el perímetro', area: 'el área', similar: 'semejantes',
  'scale factor': 'la razón de semejanza', translation: 'la traslación', rotation: 'el giro', reflection: 'la simetría axial',
};
export const glosaDe = palabra => PALABRAS[palabra] ?? null;

const terna = rng => { const [a, b, c] = rng.elegir(TERNAS); return { a, b, c }; };
const tri = rng => rng.elegir(TRIANGULOS_ESCALENOS);
const rect = rng => { for (;;) { const a = entre(rng, 4, 30), b = entre(rng, 2, 20); if (a > b && a * b !== 2 * (a + b)) return { a, b }; } };

export const FRASES = [
  { id: 'hipotenusa-dato', datos: terna, en: d => `In a right-angled triangle with sides ${d.a} cm, ${d.b} cm and ${d.c} cm, the ___ is ${d.c} cm.`, ok: 'hypotenuse', no: ['perimeter', 'area', 'rotation'] },
  { id: 'hipotenusa-mayor', en: () => 'In a right-angled triangle, the longest side, opposite the right angle, is the ___.', ok: 'hypotenuse', no: ['perimeter', 'area', 'reflection'] },
  { id: 'pitagoras', datos: terna, en: d => `Since ${d.a}² + ${d.b}² = ${d.c}², the square of the ___ is equal to the sum of the squares of the two legs.`, ok: 'hypotenuse', no: ['perimeter', 'area', 'scale factor'] },
  { id: 'catetos', datos: terna, en: d => `In the right-angled triangle with sides ${d.a} cm, ${d.b} cm and ${d.c} cm, the two shorter sides, ${d.a} cm and ${d.b} cm, are the ___.`, ok: 'legs', no: ['hypotenuses', 'perimeters', 'areas'] },
  { id: 'perimetro-def', en: () => 'The ___ of a shape is the distance all the way round its sides.', ok: 'perimeter', no: ['area', 'hypotenuse', 'scale factor'] },
  { id: 'area-def', en: () => 'The ___ of a shape is the amount of surface inside it, measured in square units such as cm².', ok: 'area', no: ['perimeter', 'hypotenuse', 'rotation'] },
  { id: 'perimetro-dato', datos: rect, en: d => `A rectangle is ${d.a} cm long and ${d.b} cm wide. Its ___ is ${2 * (d.a + d.b)} cm.`, ok: 'perimeter', no: ['area', 'hypotenuse', 'reflection'] },
  { id: 'area-dato', datos: rect, en: d => `A rectangle is ${d.a} cm long and ${d.b} cm wide. Its ___ is ${d.a * d.b} cm².`, ok: 'area', no: ['perimeter', 'hypotenuse', 'translation'] },
  { id: 'semejantes-def', en: () => 'Two shapes with the same shape but different sizes, and with proportional sides, are called ___ shapes.', ok: 'similar', no: ['congruent', 'parallel', 'regular'] },
  { id: 'razon-dato', datos: rng => ({ lados: tri(rng), k: entre(rng, 2, 5) }),
    en: d => `Triangle ABC has sides ${d.lados.join(' cm, ')} cm. Triangle A′B′C′ has sides ${d.lados.map(l => l * d.k).join(' cm, ')} cm. The ___ is ${d.k}.`, ok: 'scale factor', no: ['perimeter', 'area', 'hypotenuse'] },
  { id: 'area-k2', datos: rng => ({ k: entre(rng, 2, 5) }),
    en: d => `When every side of a shape is multiplied by ${d.k}, its perimeter is also multiplied by ${d.k}, but its ___ is multiplied by ${d.k * d.k}.`, ok: 'area', no: ['hypotenuse', 'rotation', 'reflection'] },
  { id: 'traslacion-def', en: () => 'The ___ is the movement that slides every point of a shape the same distance in the same direction.', ok: 'translation', no: ['rotation', 'reflection', 'perimeter'] },
  { id: 'giro-def', en: () => 'The ___ is the movement that turns a shape through an angle about a fixed point, the centre.', ok: 'rotation', no: ['translation', 'reflection', 'area'] },
  { id: 'simetria-def', en: () => 'The ___ is the movement that flips a shape over a mirror line, so that each point and its image are at the same distance from the line.', ok: 'reflection', no: ['translation', 'rotation', 'hypotenuse'] },
];
export const frasesDe = () => FRASES;

function generar4Bruto(rng, sesion) {
  const f = rng.elegir(FRASES);
  const d = f.datos ? f.datos(rng) : {};
  const opciones = rng.barajar([
    { texto: f.ok, correcta: true, error: null },
    ...f.no.map(p => ({ texto: p, correcta: false, error: 'palabra-que-no-encaja' })),
  ]);
  const textoFrase = f.en(d);
  return {
    plantilla: `completa-${f.id}`, frase: f.id, d, instruccion: 'completa',
    notacion: `<p class="texto-en" lang="en">${escapa(textoFrase)}</p>`, textoFrase, opciones, idioma: idiomaDe(sesion),
  };
}
CLAVES[4] = it => `4|${it.frase}|${it.textoFrase}`;
export const generar4 = sinReservados(4, (rng, sesion) => reintentar(() => generar4Bruto(rng, sesion)));
export const clave4 = CLAVES[4];

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
