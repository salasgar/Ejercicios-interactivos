// Práctica «Léelo en inglés» de la unidad 8 (Geometry): lógica pura (sin DOM ni red).
// Cuatro ejercicios, todos de elegir una opción entre cuatro:
//   1. La palabra   un término y cuatro significados (o al revés); la mitad de los ítems, con figuras de geometria.js
//   2. Léelo        una amplitud, un ángulo con gorro, una medida de superficie, un cuadrado, una raíz, el teorema o π
//                   y cuatro lecturas en inglés; y al revés (cómo se escribe)
//   3. La consigna  una instrucción de examen en inglés y cuatro acciones en español
//   4. Completa     una frase en inglés con un hueco y cuatro palabras (el artículo va dentro de las opciones)
//
// Un ítem es DATOS: { plantilla, instruccion, notacion (html), opciones, solucion, sesion, paquete, idioma }
// con `opciones` ya barajada: { texto, html?, correcta, error, por_que, figura? }.
//
// FILTRO POR FECHA: cada término, objeto, consigna y frase lleva su `paquete` y su `sesion`, y los generadores solo
// sacan lo que ya se ha dado en `sesion.fecha` (por defecto, hoy). Nada de lo que enseñe una práctica del paquete 1
// adelanta una palabra de los paquetes 2-6. Fechas del acta de la 02 de la U8.
//
// Casos reservados: los del papel de la U8 (hojas y exámenes) no salen en los ejercicios con números; los consultan
// TODOS los generadores con `libre(tipo, datos)`. Hojas por clave en claro; exámenes por huella FNV-1a del caso
// normalizado (`huellaCaso`), nunca en claro. Ver `reserva` en la ENTREGA.

import { enPalabras, lecturasValidas, esLecturaValida, cantidad, NBSP, FINO } from '../_comun/proporcion.js';
import { angulo, circulo, claseAngulo, huellaCaso } from '../_comun/geometria.js';

const par = (es, en) => ({ es, en });

// ─── Calendario ───────────────────────────────────────────────────────────────────────────

export const PAQUETES_DESDE = { 1: '2027-04-26', 2: '2027-05-04', 3: '2027-05-10', 4: '2027-05-17', 5: '2027-05-24', 6: '2027-05-31' };

const pad = n => String(n).padStart(2, '0');
export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

/** El último paquete empezado en `fecha` (AAAA-MM-DD); el 1 si la fecha es anterior al 26-4. */
export function paqueteHoy(fecha = hoy()) {
  let p = 1;
  for (const [n, desde] of Object.entries(PAQUETES_DESDE)) if (fecha >= desde) p = Number(n);
  return p;
}
const desdeDe = e => (e.paquete === 1 ? '0000-00-00' : PAQUETES_DESDE[e.paquete]);
export const disponible = (e, fecha) => fecha >= desdeDe(e);
const activos = (lista, fecha) => lista.filter(e => disponible(e, fecha));

// ─── Errores propios de la práctica ───────────────────────────────────────────────────────

export const ERRORES_LEELO = {
  'vocabulario-confundido': { nombre: par('Ha tomado un término por la traducción de otro', 'Mixed up a term with the translation of another one') },
  'confunde-contrarios': { nombre: par('Ha confundido dos palabras contrarias (acute y obtuse, clockwise y anticlockwise…)', 'Mixed up two opposite words (acute and obtuse, clockwise and anticlockwise…)') },
  'confunde-parecidas': { nombre: par('Ha confundido dos palabras que se parecen (complementary y supplementary, corresponding y alternate…)', 'Mixed up two words that look alike (complementary and supplementary, corresponding and alternate…)') },
  'figura-otra-clase': { nombre: par('Ha asociado la palabra a una figura de otra clase', 'Matched the word to a shape of another kind') },
  'cero-de-mas-o-de-menos': { nombre: par('Ha puesto un cero de más o de menos (125 no es 1250)', 'Put one zero too many or too few (125 is not 1250)') },
  'cifras-cambiadas': { nombre: par('Ha cambiado de sitio las cifras (35 no es 53)', 'Swapped the digits (35 is not 53)') },
  'teen-ty': { nombre: par('Ha confundido -teen y -ty (fifteen es 15 y fifty es 50)', 'Mixed up -teen and -ty (fifteen is 15 and fifty is 50)') },
  'otro-numero': { nombre: par('Ha leído otro número', 'Read a different number') },
  'sin-square': { nombre: par('Ha leído una longitud en vez de una superficie (30 cm no es 30 cm²)', 'Read a length instead of a surface (30 cm is not 30 cm²)') },
  'otra-unidad': { nombre: par('Ha cambiado la unidad (cm², m² y ha no son lo mismo)', 'Changed the unit (cm², m² and ha are not the same)') },
  'coma-de-mas': { nombre: par('Ha puesto la coma decimal en otro sitio (3,14 no es 31,4)', 'Put the decimal point in the wrong place (3.14 is not 31.4)') },
  'cuadrado-por-producto': { nombre: par('Ha leído «al cuadrado» como «por dos» (8² no es 8 · 2)', 'Read “squared” as “times two” (8² is not 8 · 2)') },
  'cuadrado-por-cubo': { nombre: par('Ha confundido «squared» y «cubed» (8² no es 8³)', 'Mixed up “squared” and “cubed” (8² is not 8³)') },
  'raiz-por-cuadrado': { nombre: par('Ha confundido la raíz con el cuadrado (√100 no es 100²)', 'Mixed up the square root with the square (√100 is not 100²)') },
  'letra-cambiada': { nombre: par('Ha tomado otra letra: el ángulo A no es el ángulo B', 'Took another letter: angle A is not angle B') },
  'vertice-cambiado': { nombre: par('Ha puesto el vértice en otra letra (en ABC, el vértice es la B, la de en medio)', 'Put the vertex on another letter (in ABC the vertex is B, the middle one)') },
  'teorema-mal': { nombre: par('Ha cambiado una operación o un exponente del teorema (a² + b² = c²)', 'Changed an operation or an exponent of the theorem (a² + b² = c²)') },
  'consigna-confundida': { nombre: par('Ha entendido otra tarea distinta de la que pide la consigna', 'Understood a different task from the one the instruction asks for') },
  'operacion-contraria': { nombre: par('Ha entendido lo contrario de lo que pide (perímetro en vez de área, a la derecha en vez de a la izquierda)', 'Understood the opposite of what is asked (perimeter instead of area, clockwise instead of anticlockwise)') },
  'palabra-que-no-encaja': { nombre: par('Ha elegido una palabra que no encaja en la frase', 'Chose a word that does not fit the sentence') },
  'dato-que-no-encaja': { nombre: par('Ha elegido un número que no corresponde', 'Chose a number that does not fit') },
};
export const nombreDe = id => ERRORES_LEELO[id]?.nombre;
export const ESTA_DEFINIDO = id => Boolean(nombreDe(id));

// ─── Casos reservados ─────────────────────────────────────────────────────────────────────

// Tarea 295 (30-12-2026): cotejo final con todo el papel de la U8 (hojas 1-6 con sus versiones y soluciones, exámenes 1-6
// con sus cuestionarios y los finales A y B con todas sus versiones). Se apartan los casos con datos: rectángulos de las
// consignas y de «Completa», complementos y suplementos, radios, triángulos, cambios de m² a cm², lecturas de medidas.
// Las frases sin ningún dato libre (definiciones: «A square has four lines of symmetry») son contenido y no se apartan.
export const HUELLAS_EXAMEN = new Set([
  '1lglz4e',
  '10apkuy', '10pgimu', '122eent', '12ci7z6', '12nlk0h', '12qp99m', '13gs8q0', '15gtw12', '17og9z6', '1971cbs',
  '19g1l5a', '19pqrwh', '1a9afef', '1aisq2i', '1bgglg9', '1bj5tzw', '1f6p58s', '1fm243d', '1g6qltq', '1gbjvpy',
  '1gg5dzh', '1gw5dnx', '1h1bq8s', '1i03av8', '1j1b2bt', '1k9zcl7', '1l2hpuj', '1nq3vv', '1obndw9', '1p4dcxn',
  '1p6lirh', '1qg13zm', '1qyti8m', '1rn124r', '1s2n48d', '1sev2wr', '1sirrtp', '1sml5im', '1soqr5c', '1t9tn9n',
  '1u3r3xg', '1ub44tl', '1v4ismq', '1x2fs93', '1x9cstx', '1xeslwq', '29tar5', '3d019e', '43lmci', '56m059',
  '5n1c5j', '5z1kox', '63h8v4', '69c8w0', '6bd55', '6o74ip', '745g65', '76biis', '9m3niw', 'a24iw6',
  'adri7y', 'adx7q0', 'atjgtz', 'b2511f', 'btubst', 'c3745j', 'ciw5cu', 'dna58w', 'ds8rnx', 'e3kds6',
  'filbox', 'fuczwx', 'g68ezi', 'g94r6g', 'gdvctg', 'gqcy2r', 'hjflc8', 'hlecql', 'kdjgyh', 'kh9mmu',
  'lmmd3w', 'lswx2f', 'mejl29', 'mkf59a', 'mvy25y', 'navob5', 'nd5c2u', 'ocd55m', 'oudr6k', 'p6ghu9',
  'pik34l', 'pnlyo4', 'pog2co', 'q6yxrq', 'qfga8b', 'qhmmfl', 'qp0o92', 'qzz7wn', 'se9en1', 'sfyvzn',
  'trtyqo', 'wuxvk6', 'xbiw6j', 'yf4gaq', 'ywbx2h',
]);
export const RESERVADOS_HOJA = new Set([
  'completa-perimetro-cuenta:7,12',
  ...[75, 160, 25, 100, 40].map(g => `completa-clase-angulo:${g}`),
  'completa-complementarios:25', 'completa-complementarios:35', 'completa-suplementarios:35',
  // Tarea 295: de las hojas 1-6 y del banco (en claro; las consignas, en los dos órdenes de sus datos).
  'completa-isosceles:5,8', 'completa-perimetro-cuenta:5,8', 'completa-perimetro-cuenta:6,8', 'completa-perimetro-cuenta:8,11',
  'consigna-area-rect:10,15', 'consigna-area-rect:11,8', 'consigna-area-rect:15,10', 'consigna-area-rect:5,8',
  'consigna-area-rect:6,8', 'consigna-area-rect:8,11', 'consigna-area-rect:8,5', 'consigna-area-rect:8,6',
  'consigna-area-tri:10,3', 'consigna-area-tri:10,9', 'consigna-area-tri:12,9', 'consigna-area-tri:3,10',
  'consigna-area-tri:4,9', 'consigna-area-tri:5,8', 'consigna-area-tri:6,9', 'consigna-area-tri:7,8',
  'consigna-area-tri:8,5', 'consigna-area-tri:8,7', 'consigna-area-tri:9,10', 'consigna-area-tri:9,12',
  'consigna-area-tri:9,4', 'consigna-area-tri:9,6', 'consigna-baldosas:5,8', 'consigna-baldosas:6,8',
  'consigna-baldosas:8,5', 'consigna-baldosas:8,6', 'consigna-complemento:25', 'consigna-complemento:35',
  'consigna-convertir:5', 'consigna-convertir:6', 'consigna-convertir:8', 'consigna-diagonal:12,9',
  'consigna-diagonal:6,8', 'consigna-diagonal:8,6', 'consigna-diagonal:9,12', 'consigna-dibujar-angulo:125',
  'consigna-hipotenusa:12,9', 'consigna-hipotenusa:9,12', 'consigna-perimetro-rect:10,15', 'consigna-perimetro-rect:11,8',
  'consigna-perimetro-rect:15,10', 'consigna-perimetro-rect:5,8', 'consigna-perimetro-rect:6,8', 'consigna-perimetro-rect:8,11',
  'consigna-perimetro-rect:8,5', 'consigna-perimetro-rect:8,6', 'consigna-valla:10,15', 'consigna-valla:10,16',
  'consigna-valla:12,18', 'consigna-valla:15,10', 'consigna-valla:16,10', 'consigna-valla:18,12',
  'consigna-valla:20,30', 'consigna-valla:21,34', 'consigna-valla:30,20', 'consigna-valla:34,21',
]);
export const claveCaso = (tipo, datos) => `${tipo}:${datos.join(',')}`;
export function esReservado(tipo, datos) {
  try { if (HUELLAS_EXAMEN.has(huellaCaso(tipo, datos))) return true; } catch { /* sin huella */ }
  return RESERVADOS_HOJA.has(claveCaso(tipo, datos));
}

class ItemPobre extends Error {}
const libre = (tipo, datos) => { if (esReservado(tipo, datos)) throw new ItemPobre('reservado'); };

/** Una falsa de cada error primero (al azar), luego las que sobren; sin textos repetidos. */
function elegirFalsas(rng, falsas, n = 3) {
  const vistos = new Set();
  const unicas = [];
  for (const f of rng.barajar(falsas)) {
    if (vistos.has(f.texto)) continue;
    vistos.add(f.texto);
    unicas.push(f);
  }
  const elegidas = [];
  const errores = new Set();
  for (const f of unicas) if (elegidas.length < n && !errores.has(f.error)) { errores.add(f.error); elegidas.push(f); }
  for (const f of unicas) if (elegidas.length < n && !elegidas.includes(f)) elegidas.push(f);
  return elegidas;
}

function armar(rng, { plantilla, instruccion, notacion = '', correcta, falsas, solucion, sesion, paquete, idioma, fijas = [] }) {
  const resto = elegirFalsas(rng, falsas.filter(f => f.texto !== correcta.texto && !fijas.some(x => x.texto === f.texto)), 3 - fijas.length);
  const buenas = [...fijas, ...resto];
  if (buenas.length < 3) throw new ItemPobre(plantilla);
  const opciones = rng.barajar([{ ...correcta, correcta: true, error: null }, ...buenas.map(f => ({ ...f, correcta: false }))]);
  return { plantilla, instruccion, notacion, opciones, solucion, sesion, paquete, idioma };
}

function generarDe(rng, plantillas, sesion) {
  for (let i = 0; i < 80; i++) {
    try { return rng.elegir(plantillas)(rng, sesion); } catch (e) { if (!(e instanceof ItemPobre)) throw e; }
  }
  throw new Error('No se ha podido generar un ítem');
}

const frase = (texto, lang = 'en') => `<p class="texto-en" lang="${lang}">${texto}</p>`;
const entrada = (sesion = {}) => ({ fecha: sesion.fecha ?? hoy(), idioma: sesion.idioma === 'en' ? 'en' : 'es' });
const miles = n => { const s = String(n); return s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, FINO) : s; };
const decimal = (n, idioma) => (idioma === 'en' ? String(n) : String(n).replace('.', ','));

// ─── Ejercicio 1 · La palabra ─────────────────────────────────────────────────────────────
// Cada término lleva `fam`: las familias a las que pertenece. Dos términos solo entran juntos en un ítem si sus
// familias son disjuntas (si no, serían casi sinónimos, o uno contendría al otro). `contrario` es el término con el
// que más se confunde y entra siempre como distractor (si ya se ha dado y no comparte familia).

const T1 = (en, es, paquete, sesion, fam, extra = {}) => ({ id: en, en, es, paquete, sesion, fam: [].concat(fam), ...extra });
const TRI = ['tri', 'tri-eq', 'tri-is', 'tri-es', 'poligono'];
const CUAD = ['cuad', 'poligono'];

export const VOCABULARIO = [
  // Paquete 1
  T1('line', 'la recta (no tiene extremos)', 1, 1, ['recta', 'transversal', 'paralelas', 'cortan', 'eje']),
  T1('ray', 'la semirrecta (empieza en un punto y no acaba)', 1, 1, ['semirrecta', 'lado-angulo']),
  T1('line segment', 'el segmento (tiene dos extremos)', 1, 1, ['segmento', 'radio', 'diametro', 'lado', 'diagonal', 'cuerda']),
  T1('parallel lines', 'las rectas paralelas (nunca se cortan)', 1, 1, ['paralelas', 'recta']),
  T1('intersecting lines', 'las rectas secantes (se cortan en un punto)', 1, 1, ['cortan', 'recta']),
  T1('perpendicular lines', 'las rectas perpendiculares (se cortan y forman un ángulo recto)', 1, 1, ['cortan', 'recta']),
  T1('angle', 'el ángulo (dos semirrectas que salen del mismo punto)', 1, 1, ['angulo', 'ang-agudo', 'ang-recto', 'ang-obtuso', 'ang-llano', 'ang-completo', 'complementarios', 'suplementarios', 'opuestos', 'correspondientes', 'alternos']),
  T1('vertex', 'el vértice (el punto donde se unen los dos lados de un ángulo)', 1, 1, 'vertice'),
  T1('arm', 'el lado de un ángulo (cada una de sus dos semirrectas)', 1, 1, 'lado-angulo'),
  T1('protractor', 'el transportador (sirve para medir ángulos)', 1, 1, 'transportador'),
  T1('degrees', 'los grados (con ellos se mide un ángulo)', 1, 1, 'grados'),
  T1('acute angle', 'el ángulo agudo (mide menos de 90°)', 1, 1, 'ang-agudo', { contrario: 'obtuse angle', figura: 'agudo' }),
  T1('right angle', 'el ángulo recto (mide 90°)', 1, 1, 'ang-recto', { figura: 'recto' }),
  T1('obtuse angle', 'el ángulo obtuso (mide más de 90° y menos de 180°)', 1, 1, 'ang-obtuso', { contrario: 'acute angle', figura: 'obtuso' }),
  T1('straight angle', 'el ángulo llano (mide 180°)', 1, 1, 'ang-llano', { figura: 'llano' }),
  T1('full turn', 'el ángulo completo (una vuelta entera: 360°)', 1, 1, 'ang-completo', { figura: 'completo' }),
  T1('complementary angles', 'los ángulos complementarios (suman 90°)', 1, 2, 'complementarios', { contrario: 'supplementary angles' }),
  T1('supplementary angles', 'los ángulos suplementarios (suman 180°)', 1, 2, 'suplementarios', { contrario: 'complementary angles' }),
  T1('vertically opposite angles', 'los ángulos opuestos por el vértice (los que se miran frente a frente al cortarse dos rectas)', 1, 2, 'opuestos'),
  T1('transversal', 'la secante (la recta que corta a dos paralelas)', 1, 2, ['transversal', 'recta']),
  T1('corresponding angles', 'los ángulos correspondientes (ocupan el mismo lugar en cada paralela)', 1, 2, 'correspondientes', { contrario: 'alternate interior angles' }),
  T1('alternate interior angles', 'los ángulos alternos internos (entre las paralelas y en lados distintos de la secante)', 1, 2, 'alternos', { contrario: 'corresponding angles' }),
  T1('triangle', 'el triángulo (figura de tres lados)', 1, 2, ['tri-basico', 'tri', 'tri-eq', 'tri-is', 'tri-es']),
  T1('perimeter', 'el perímetro (la suma de las longitudes de todos los lados de una figura)', 1, 3, 'contorno'),
  T1('circumference', 'la circunferencia (la línea redonda, y su longitud)', 1, 3, 'contorno'),
  T1('radius', 'el radio (del centro a la circunferencia)', 1, 3, ['radio', 'segmento'], { contrario: 'diameter' }),
  T1('diameter', 'el diámetro (de un lado a otro de la circunferencia, pasando por el centro)', 1, 3, ['diametro', 'segmento'], { contrario: 'radius' }),
  T1('semicircle', 'el semicírculo (la mitad de un círculo)', 1, 3, 'semicirculo'),
  T1('edge', 'el borde (el contorno de algo)', 1, 3, ['borde', 'contorno']),
  T1('fence', 'la valla (lo que rodea un terreno)', 1, 3, 'valla'),
  // Paquete 2
  T1('area', 'el área (cuánta superficie cubre una figura)', 2, 5, 'area', { contrario: 'perimeter' }),
  T1('square metre', 'el metro cuadrado (unidad de superficie)', 2, 5, ['cuadrado', 'm2']),
  T1('hectare', `la hectárea (10${FINO}000${NBSP}m²)`, 2, 5, 'hectarea'),
  T1('base', 'la base (el lado sobre el que se apoya una figura)', 2, 5, 'base', { contrario: 'height' }),
  T1('height', 'la altura (la distancia perpendicular a la base)', 2, 5, 'altura', { contrario: 'base' }),
  T1('length', 'la longitud (lo largo de algo)', 2, 5, 'longitud', { contrario: 'width' }),
  T1('width', 'la anchura (lo ancho de algo)', 2, 5, 'anchura', { contrario: 'length' }),
  T1('rhombus', 'el rombo (cuatro lados iguales)', 2, 6, CUAD),
  T1('trapezium', 'el trapecio (un solo par de lados paralelos)', 2, 6, CUAD),
  T1('diagonal', 'la diagonal (une dos vértices que no son vecinos)', 2, 6, ['diagonal', 'segmento']),
  // Paquete 3
  T1('right-angled triangle', 'el triángulo rectángulo (tiene un ángulo recto)', 3, 8, TRI),
  T1('hypotenuse', 'la hipotenusa (el lado que está frente al ángulo recto)', 3, 8, 'hipotenusa', { contrario: 'leg' }),
  T1('leg', 'el cateto (cada lado que forma el ángulo recto)', 3, 8, 'cateto', { contrario: 'hypotenuse' }),
  T1('Pythagoras’ theorem', 'el teorema de Pitágoras (a² + b² = c²)', 3, 8, 'pitagoras'),
  T1('squared', 'al cuadrado (el número multiplicado por sí mismo)', 3, 8, ['cuadrado', 'al-cuadrado']),
  T1('square root', 'la raíz cuadrada (el número que, al cuadrado, da el dado)', 3, 8, ['cuadrado', 'raiz']),
  // Paquete 4
  T1('polygon', 'el polígono (figura plana cerrada de lados rectos)', 4, 12, ['poligono', 'tri', 'tri-eq', 'tri-is', 'tri-es', 'cuad', 'pentagono', 'hexagono', 'regular']),
  T1('side', 'el lado (cada segmento del contorno de un polígono)', 4, 12, ['lado', 'segmento']),
  T1('regular', 'regular (todos sus lados y todos sus ángulos son iguales)', 4, 12, ['regular', 'poligono']),
  T1('quadrilateral', 'el cuadrilátero (polígono de cuatro lados)', 4, 12, CUAD),
  T1('pentagon', 'el pentágono (cinco lados)', 4, 12, ['pentagono', 'poligono']),
  T1('hexagon', 'el hexágono (seis lados)', 4, 12, ['hexagono', 'poligono']),
  T1('equilateral triangle', 'el triángulo equilátero (tres lados iguales)', 4, 13, ['tri-eq', 'poligono']),
  T1('isosceles triangle', 'el triángulo isósceles (exactamente dos lados iguales)', 4, 13, ['tri-is', 'poligono']),
  T1('scalene triangle', 'el triángulo escaleno (los tres lados distintos)', 4, 13, ['tri-es', 'poligono']),
  T1('parallelogram', 'el paralelogramo (dos pares de lados paralelos)', 4, 14, CUAD),
  T1('rhomboid', 'el romboide (paralelogramo de lados contiguos distintos y sin ángulos rectos)', 4, 14, CUAD),
  // Paquete 5
  T1('centre', 'el centro (el punto del medio de un círculo)', 5, 16, 'centro'),
  T1('chord', 'la cuerda (une dos puntos de la circunferencia)', 5, 16, ['cuerda', 'diametro', 'segmento']),
  T1('arc', 'el arco (un trozo de circunferencia)', 5, 16, 'arco'),
  T1('similar', 'semejantes (misma forma y distinto tamaño)', 5, 17, 'semejantes'),
  T1('enlarge', 'ampliar (hacer más grande conservando la forma)', 5, 17, 'ampliar'),
  T1('translation', 'la traslación (la figura se desliza sin girar)', 5, 18, 'traslacion'),
  T1('rotation', 'el giro (la figura gira alrededor de un punto)', 5, 18, 'giro'),
  T1('clockwise', 'en el sentido de las agujas del reloj', 5, 18, 'horario', { contrario: 'anticlockwise' }),
  T1('anticlockwise', 'en el sentido contrario a las agujas del reloj', 5, 18, 'antihorario', { contrario: 'clockwise' }),
  // Paquete 6
  T1('reflection', 'la simetría axial (la figura se refleja como en un espejo)', 6, 20, 'reflexion'),
  T1('line of symmetry', 'el eje de simetría (la recta que parte una figura en dos mitades iguales)', 6, 20, ['eje', 'recta']),
  T1('frieze', 'el friso (una franja con un motivo que se repite)', 6, 21, 'friso'),
  T1('tessellation', 'el mosaico (figuras que cubren el plano sin huecos ni solapes)', 6, 21, 'mosaico'),
];
const POR_ID = new Map(VOCABULARIO.map(v => [v.id, v]));
export const terminoDe = id => POR_ID.get(id);

/** Parejas de sinónimos válidos (o de clases que se contienen) que nunca se enfrentan en un ítem. */
export const SINONIMOS = [
  ['right-angled triangle', 'right triangle'], ['centre', 'center'], ['anticlockwise', 'counterclockwise'],
  ['line of symmetry', 'axis of symmetry'], ['line of symmetry', 'mirror line'], ['rotation', 'turn'], ['reflection', 'flip'],
  ['translation', 'slide'], ['height', 'altitude'], ['circumference', 'perimeter of the circle'],
  ['Pythagoras’ theorem', 'Pythagorean theorem'], ['Pythagoras’ theorem', 'Theorem of Pythagoras'], ['rhomboid', 'parallelogram'],
];

const CONTRARIOS_PARECIDOS = new Set(['complementary angles', 'supplementary angles', 'corresponding angles', 'alternate interior angles', 'base', 'height', 'length', 'width']);

// Figuras de geometria.js: en el paquete 1, ángulos por su clase; desde el 5, partes de una circunferencia.
const AMPLITUDES = {
  agudo: [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80],
  recto: [90],
  obtuso: [100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160],
  llano: [180],
  completo: [360],
};
const ALT_ANGULO = par('Un ángulo.', 'An angle.');
const ALT_CIRCULO = par('Una circunferencia con una parte resaltada.', 'A circle with one part highlighted.');

export function figuraAngulo(rng, clase, idioma) {
  const amplitud = rng.elegir(AMPLITUDES[clase]);
  const fig = angulo({ amplitud, rotulo: null, brazos: [3, 3], reflejo: rng.azar() < 0.5, idioma, anchoMax: 150, alt: ALT_ANGULO });
  return { svg: fig.svg, tipo: 'angulo', datos: { amplitud, clase: claseAngulo(amplitud) } };
}
const CIRCULO_PARTES = {
  radius: { elementos: ['centro', 'radio'], resaltado: 'radio' },
  diameter: { elementos: ['centro', 'diametro'], resaltado: 'diametro' },
  arc: { elementos: ['centro', 'arco'], resaltado: 'arco' },
  centre: { elementos: ['centro'], resaltado: 'centro' },
};
export function figuraCirculo(rng, parte, idioma) {
  const p = CIRCULO_PARTES[parte];
  const fig = circulo({ ...p, reflejo: rng.azar() < 0.5, idioma, anchoMax: 150, alt: ALT_CIRCULO, unidad: null });
  return { svg: fig.svg, tipo: 'circulo', datos: { parte } };
}

/** Grupos de términos que se pueden dibujar: [{ clave, terminos: [id], dibujar(rng, id, idioma) }]. */
const GRUPOS_FIGURA = [
  { paquete: 1, terminos: ['acute angle', 'right angle', 'obtuse angle', 'straight angle', 'full turn'],
    dibujar: (rng, id, idioma) => figuraAngulo(rng, terminoDe(id).figura, idioma) },
  { paquete: 5, terminos: ['radius', 'diameter', 'arc', 'centre'], dibujar: (rng, id, idioma) => figuraCirculo(rng, id, idioma) },
];

const compatibles = (a, b) => !a.fam.some(f => b.fam.includes(f));

function palabraConFigura(rng, banco, fecha, idioma) {
  const grupos = GRUPOS_FIGURA.filter(g => g.terminos.every(id => disponible(terminoDe(id), fecha)));
  if (!grupos.length) return null;
  const g = rng.elegir(grupos);
  const t = terminoDe(rng.elegir(g.terminos));
  const sentido = rng.elegir(['palabra-figuras', 'figura-palabras']);
  const otros = rng.barajar(g.terminos.filter(id => id !== t.id)).slice(0, 3).map(terminoDe);
  const razon = v => par(`Esa figura no es «${v.en}»: es «${t.en}».`, `That shape is not “${v.en}”: it is “${t.en}”.`);
  if (sentido === 'figura-palabras') {
    const fig = g.dibujar(rng, t.id, idioma);
    const falsas = otros.map(v => ({
      texto: v.en, error: v.contrario === t.id ? 'confunde-contrarios' : 'vocabulario-confundido',
      por_que: par(`La figura es «${t.en}», no «${v.en}».`, `The shape is “${t.en}”, not “${v.en}”.`),
    }));
    return armar(rng, {
      plantilla: `figura_palabra_${g.paquete}`, instruccion: 'figura_palabras', notacion: fig.svg,
      correcta: { texto: t.en, figura: fig }, falsas, solucion: par(`La figura es «${t.en}»: ${t.es}.`, `The shape is “${t.en}”: ${t.es}.`),
      sesion: t.sesion, paquete: t.paquete, idioma,
    });
  }
  const figs = new Map([[t.id, g.dibujar(rng, t.id, idioma)], ...otros.map(v => [v.id, g.dibujar(rng, v.id, idioma)])]);
  const opcion = v => {
    const f = figs.get(v.id);
    return { texto: `fig:${v.id}:${f.datos.amplitud ?? ''}`, html: f.svg, figura: f, error: 'figura-otra-clase', por_que: razon(v) };
  };
  void banco;
  return armar(rng, {
    plantilla: `palabra_figuras_${g.paquete}`, instruccion: 'palabra_figuras', notacion: frase(t.en),
    correcta: { texto: opcion(t).texto, html: opcion(t).html, figura: opcion(t).figura },
    falsas: otros.map(v => ({ ...opcion(v), por_que: par(`Esa figura es «${v.en}», no «${t.en}».`, `That shape is “${v.en}”, not “${t.en}”.`) })),
    solucion: par(`«${t.en}» significa «${t.es}»: la figura que lo cumple es la buena.`, `“${t.en}” means “${t.es}”: the shape that fits is the correct one.`),
    sesion: t.sesion, paquete: t.paquete, idioma,
  });
}

export function generarPalabra(rng, sesion) {
  const { fecha, idioma } = entrada(sesion);
  const banco = activos(VOCABULARIO, fecha);
  if (rng.azar() < 0.5) {
    const item = palabraConFigura(rng, banco, fecha, idioma);
    if (item) return item;
  }
  const t = rng.elegir(banco);
  const sentido = rng.elegir(['en-es', 'es-en']);
  const opcion = (v, error) => (sentido === 'en-es'
    ? { texto: v.es, error, por_que: par(`«${v.es}» se dice «${v.en}» en inglés, no «${t.en}».`, `“${v.es}” is “${v.en}” in English, not “${t.en}”.`) }
    : { texto: v.en, error, por_que: par(`«${v.en}» significa «${v.es}», no «${t.es}».`, `“${v.en}” means “${v.es}”, not “${t.es}”.`) });
  const usadas = new Set(t.fam);
  const toma = v => { if (v.fam.some(f => usadas.has(f))) return false; v.fam.forEach(f => usadas.add(f)); return true; };
  const contrario = t.contrario ? banco.find(v => v.id === t.contrario) : null;
  const fijas = contrario && compatibles(t, contrario) && toma(contrario)
    ? [opcion(contrario, CONTRARIOS_PARECIDOS.has(t.id) ? 'confunde-parecidas' : 'confunde-contrarios')] : [];
  const otras = [];
  for (const v of rng.barajar(banco)) if (v.id !== t.id && toma(v)) otras.push(opcion(v, 'vocabulario-confundido'));
  const correcta = sentido === 'en-es' ? { texto: t.es } : { texto: t.en };
  const solucion = par(`«${t.en}» significa «${t.es}».`, `“${t.en}” means “${t.es}”.`);
  const notacion = sentido === 'en-es' ? frase(t.en) : frase(t.es, 'es');
  return armar(rng, {
    plantilla: `palabra_${sentido.replace('-', '_')}`, instruccion: `palabra_${sentido.replace('-', '_')}`,
    notacion, correcta, falsas: otras, fijas, solucion, sesion: t.sesion, paquete: t.paquete, idioma,
  });
}

// ─── Ejercicio 2 · Léelo ──────────────────────────────────────────────────────────────────
// Objetos: una amplitud (125°), un ángulo con gorro (Â, ABC), π ≈ 3.14 (paquete 1); una medida de superficie
// (30 cm², 2.5 ha; paquete 2); un cuadrado, una raíz y el teorema (paquete 3). Leer: el objeto y cuatro lecturas en
// inglés. Escribir: la lectura y cuatro notaciones. Las falsas son errores con nombre y nunca otra lectura válida
// ni otra escritura del mismo valor.

const tenty = n => {
  if (n >= 13 && n <= 19) return (n % 10) * 10;
  if (n >= 30 && n <= 90 && n % 10 === 0) return n / 10 + 10;
  return null;
};

/** Otras cifras para n: [{ n, error }] (enteros positivos distintos de n). */
function variantesNumero(n, tope = 1000000) {
  const s = String(n);
  const salida = [];
  const pon = (m, error) => { if (Number.isInteger(m) && m > 0 && m <= tope && m !== n && !salida.some(v => v.n === m)) salida.push({ n: m, error }); };
  pon(n * 10, 'cero-de-mas-o-de-menos');
  if (n % 10 === 0 && n >= 20) pon(n / 10, 'cero-de-mas-o-de-menos');
  if (s.length >= 2 && s[1] !== '0') pon(Number(`${s[0]}0${s.slice(1)}`), 'cero-de-mas-o-de-menos');
  if (s.length === 2 && s[0] !== s[1] && s[1] !== '0') pon(Number(s[1] + s[0]), 'cifras-cambiadas');
  const tt = tenty(n);
  if (tt !== null) pon(tt, 'teen-ty');
  pon(n % 10 === 0 ? n + (n >= 100 ? 100 : 10) : n + 1, 'otro-numero');
  pon(Number(String(Number(s[0]) % 9 + 1) + s.slice(1)), 'otro-numero');
  return salida;
}

const NUMEROS_EN = n => enPalabras(cantidad(n, null), 'en');
const VALIDAS_EN = n => lecturasValidas(cantidad(n, null), 'en');
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const gorro = l => `${l}̂`;
const AMPLITUDES_LEER = [15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 160, 170, 180, 360];
const SUPERFICIES = [
  { u: 'cm²', valores: [3, 5, 8, 12, 13, 15, 16, 18, 20, 24, 25, 30, 36, 40, 50, 60, 75, 90, 120, 150] },
  { u: 'm²', valores: [4, 6, 9, 12, 14, 15, 18, 20, 24, 30, 35, 40, 50, 60, 80, 100, 120, 150] },
  { u: 'mm²', valores: [6, 8, 12, 15, 16, 18, 20, 25, 30, 50, 60, 90] },
  { u: 'km²', valores: [2, 3, 4, 5, 6, 8, 12, 15, 20, 30] },
];
const HECTAREAS = [0.5, 1.5, 2.5, 3.5, 4.5, 12, 15, 20, 25, 30, 40, 50];
const CUADRADOS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 30];
const RAICES = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 225, 400];
const LET = ['a', 'b', 'c'];

const sup = (n, u) => `${miles(n)}${NBSP}${u}`;
const txtSup = (n, u, idioma) => `${decimal(n, idioma).replace(/\B(?=(\d{3})+(?!\d))/g, idioma === 'en' || !String(n).includes('.') ? FINO : '')}${NBSP}${u}`;

// Cada objeto: crear(rng) → d; datos(d); lectura(d) → texto en inglés (la buena); validas(d) → lecturas válidas;
// escribir(d, idioma) → { texto, html }; variantes(d) → [{ d, error, soloEscribir?, soloLeer? }]; igual(d, e).
export const OBJETOS = [
  {
    id: 'amplitud', paquete: 1, sesion: 1, tipo: 'amplitud', peso: 5,
    crear: rng => ({ n: rng.elegir(AMPLITUDES_LEER) }),
    datos: d => [d.n],
    lectura: d => `${NUMEROS_EN(d.n)} degrees`,
    validas: d => VALIDAS_EN(d.n).map(l => `${l} degrees`),
    escribir: d => { const t = `${d.n}°`; return { texto: t, html: t }; },
    variantes: d => variantesNumero(d.n, 360).filter(v => v.n <= 360).map(v => ({ d: { n: v.n }, error: v.error })),
    igual: (d, e) => d.n === e.n,
  },
  {
    id: 'gorro-1', paquete: 1, sesion: 1, tipo: 'gorro', peso: 2,
    crear: rng => ({ l: rng.elegir(LETRAS) }),
    datos: d => [d.l],
    lectura: d => `angle ${d.l}`,
    validas: d => [`angle ${d.l}`],
    escribir: d => { const t = gorro(d.l); return { texto: t, html: t }; },
    variantes: d => LETRAS.filter(l => l !== d.l).map(l => ({ d: { l }, error: 'letra-cambiada' })),
    igual: (d, e) => d.l === e.l,
  },
  {
    id: 'gorro-3', paquete: 1, sesion: 1, tipo: 'gorro3', peso: 2,
    crear: rng => { const [x, y, z] = rng.barajar(LETRAS).slice(0, 3); return { x, y, z }; },
    datos: d => [d.x + d.y + d.z],
    lectura: d => `angle ${d.x}${d.y}${d.z}`,
    validas: d => [`angle ${d.x}${d.y}${d.z}`, `angle ${d.z}${d.y}${d.x}`],
    escribir: d => { const t = `${d.x}${gorro(d.y)}${d.z}`; return { texto: t, html: t }; },
    variantes: d => [
      { d: { x: d.y, y: d.x, z: d.z }, error: 'vertice-cambiado' },
      { d: { x: d.x, y: d.z, z: d.y }, error: 'vertice-cambiado' },
      ...LETRAS.filter(l => ![d.x, d.y, d.z].includes(l)).slice(0, 3).map(l => ({ d: { x: d.x, y: d.y, z: l }, error: 'letra-cambiada' })),
    ],
    igual: (d, e) => e.y === d.y && ((e.x === d.x && e.z === d.z) || (e.x === d.z && e.z === d.x)),
  },
  {
    id: 'pi', paquete: 1, sesion: 3, tipo: 'pi', peso: 1,
    crear: () => ({ v: '3.14' }),
    datos: () => ['3.14'],
    lectura: () => 'pi is approximately three point one four',
    validas: () => ['pi is approximately three point one four', 'pi is about three point one four'],
    escribir: (d, idioma) => { const t = `π${NBSP}≈${NBSP}${decimal(d.v, idioma)}`; return { texto: t, html: t }; },
    variantes: () => [
      { d: { v: '3.41' }, error: 'cifras-cambiadas' },
      { d: { v: '31.4' }, error: 'coma-de-mas' },
      { d: { v: '314' }, error: 'coma-de-mas' },
      { d: { v: '3.1' }, error: 'otro-numero' },
      { d: { v: '3.4' }, error: 'otro-numero' },
    ],
    leerVariante: d => ({
      '3.41': 'pi is approximately three point four one', '31.4': 'pi is approximately thirty-one point four',
      '314': 'pi is approximately three hundred and fourteen', '3.1': 'pi is approximately three point one', '3.4': 'pi is approximately three point four',
    })[d.v],
    igual: (d, e) => d.v === e.v,
  },
  {
    id: 'superficie', paquete: 2, sesion: 5, tipo: 'superficie', peso: 3,
    crear: rng => { const s = rng.elegir(SUPERFICIES); return { n: rng.elegir(s.valores), u: s.u }; },
    datos: d => [d.n, d.u],
    lectura: d => enPalabras(cantidad(d.n, d.u), 'en'),
    validas: d => [enPalabras(cantidad(d.n, d.u), 'en')],
    escribir: (d, idioma) => { const t = txtSup(d.n, d.u, idioma); return { texto: t, html: t }; },
    variantes: d => [
      { d: { n: d.n, u: d.u.replace('²', '') }, error: 'sin-square' },
      { d: { n: d.n, u: d.u.replace('²', '') }, error: 'sin-square' },
      ...['cm²', 'm²', 'km²'].filter(u => u !== d.u).map(u => ({ d: { n: d.n, u }, error: 'otra-unidad' })),
      ...variantesNumero(d.n, 1000).map(v => ({ d: { n: v.n, u: d.u }, error: v.error })),
    ],
    igual: (d, e) => d.n === e.n && d.u === e.u,
  },
  {
    id: 'hectarea', paquete: 2, sesion: 5, tipo: 'hectarea', peso: 1,
    crear: rng => ({ n: rng.elegir(HECTAREAS) }),
    datos: d => [d.n, 'ha'],
    lectura: d => enPalabras(cantidad(decimal(d.n, 'es'), 'ha'), 'en'),
    validas: d => [enPalabras(cantidad(decimal(d.n, 'es'), 'ha'), 'en')],
    escribir: (d, idioma) => { const t = `${decimal(d.n, idioma)}${NBSP}ha`; return { texto: t, html: t }; },
    variantes: d => [
      ...(Number.isInteger(d.n) ? variantesNumero(d.n, 1000).map(v => ({ d: { n: v.n }, error: v.error })) : [
        { d: { n: d.n * 10 }, error: 'coma-de-mas' }, { d: { n: d.n * 100 }, error: 'coma-de-mas' }, { d: { n: Math.round(d.n + 1) }, error: 'otro-numero' },
      ]),
    ],
    igual: (d, e) => d.n === e.n,
  },
  {
    id: 'cuadrado', paquete: 3, sesion: 8, tipo: 'cuadrado', peso: 3,
    crear: rng => ({ n: rng.elegir(CUADRADOS) }),
    datos: d => [d.n],
    lectura: d => `${NUMEROS_EN(d.n)} squared`,
    validas: d => VALIDAS_EN(d.n).flatMap(l => [`${l} squared`, `${l} to the power of two`, `${l} to the second power`]),
    escribir: d => { const t = `${d.n}²`; return { texto: t, html: t }; },
    variantes: d => [
      { d: { n: d.n, tipo: 'por-dos' }, error: 'cuadrado-por-producto' },
      { d: { n: d.n, tipo: 'cubo' }, error: 'cuadrado-por-cubo' },
      ...variantesNumero(d.n, 1000).map(v => ({ d: { n: v.n }, error: v.error })),
    ],
    leerVariante: d => (d.tipo === 'por-dos' ? `${NUMEROS_EN(d.n)} times two` : d.tipo === 'cubo' ? `${NUMEROS_EN(d.n)} cubed` : `${NUMEROS_EN(d.n)} squared`),
    escribirVariante: d => (d.tipo === 'por-dos' ? `${d.n}${NBSP}·${NBSP}2` : d.tipo === 'cubo' ? `${d.n}³` : `${d.n}²`),
    igual: (d, e) => d.n === e.n && !e.tipo,
  },
  {
    id: 'raiz', paquete: 3, sesion: 8, tipo: 'raiz', peso: 3,
    crear: rng => ({ n: rng.elegir(RAICES) }),
    datos: d => [d.n],
    lectura: d => `the square root of ${NUMEROS_EN(d.n)}`,
    validas: d => VALIDAS_EN(d.n).map(l => `the square root of ${l}`),
    escribir: d => { const t = `√${d.n}`; return { texto: t, html: t }; },
    variantes: d => [
      { d: { n: d.n, tipo: 'cuadrado' }, error: 'raiz-por-cuadrado' },
      ...variantesNumero(d.n, 1000).map(v => ({ d: { n: v.n }, error: v.error })),
    ],
    leerVariante: d => (d.tipo === 'cuadrado' ? `${NUMEROS_EN(d.n)} squared` : `the square root of ${NUMEROS_EN(d.n)}`),
    escribirVariante: d => (d.tipo === 'cuadrado' ? `${d.n}²` : `√${d.n}`),
    igual: (d, e) => d.n === e.n && !e.tipo,
  },
  {
    id: 'teorema', paquete: 3, sesion: 8, tipo: 'teorema', peso: 1,
    crear: () => ({ v: 'ok' }),
    datos: () => ['teorema'],
    lectura: () => 'a squared plus b squared equals c squared',
    validas: () => ['a squared plus b squared equals c squared', 'a squared plus b squared is equal to c squared'],
    escribir: () => { const t = `a²${NBSP}+${NBSP}b²${NBSP}=${NBSP}c²`; return { texto: t, html: t }; },
    variantes: () => [
      { d: { v: 'menos' }, error: 'teorema-mal' }, { d: { v: 'por' }, error: 'teorema-mal' },
      { d: { v: 'sin-c' }, error: 'teorema-mal' }, { d: { v: 'cubo' }, error: 'teorema-mal' }, { d: { v: 'sin-b' }, error: 'teorema-mal' },
    ],
    leerVariante: d => ({
      menos: 'a squared minus b squared equals c squared', por: 'a squared times b squared equals c squared',
      'sin-c': 'a squared plus b squared equals c', cubo: 'a squared plus b squared equals c cubed', 'sin-b': 'a squared plus b equals c squared',
    })[d.v],
    escribirVariante: d => ({
      menos: `a²${NBSP}−${NBSP}b²${NBSP}=${NBSP}c²`, por: `a²${NBSP}·${NBSP}b²${NBSP}=${NBSP}c²`,
      'sin-c': `a²${NBSP}+${NBSP}b²${NBSP}=${NBSP}c`, cubo: `a²${NBSP}+${NBSP}b²${NBSP}=${NBSP}c³`, 'sin-b': `a²${NBSP}+${NBSP}b${NBSP}=${NBSP}c²`,
    })[d.v],
    igual: (d, e) => !e.v || e.v === 'ok',
  },
];

function generarObjeto(rng, sesion) {
  const { fecha, idioma } = entrada(sesion);
  const banco = activos(OBJETOS, fecha);
  const obj = rng.elegir(banco.flatMap(o => Array(o.peso).fill(o)));
  const d = obj.crear(rng);
  libre(obj.tipo, obj.datos(d));
  const modo = rng.elegir(['leer', 'escribir']);
  const validas = new Set(obj.validas(d));
  const buenaLect = obj.lectura(d);
  const buenaEs = obj.escribir(d, 'es'), buenaEn = obj.escribir(d, 'en'), buenaNota = obj.escribir(d, idioma);
  const falsas = [];
  for (const v of obj.variantes(d)) {
    if (obj.igual(d, v.d)) continue;
    let lect;
    try { lect = obj.leerVariante ? obj.leerVariante(v.d) : obj.lectura(v.d); } catch { continue; }
    if (!lect || validas.has(lect)) continue;
    const fEs = obj.escribir(v.d, 'es'), fEn = obj.escribir(v.d, 'en');
    const notaF = obj.escribirVariante ? obj.escribirVariante(v.d) : obj.escribir(v.d, idioma).texto;
    const esF = obj.escribirVariante ? notaF : fEs.html, enF = obj.escribirVariante ? notaF : fEn.html;
    if (modo === 'leer') {
      falsas.push({
        texto: lect, error: v.error,
        por_que: par(`«${lect}» se escribe ${esF}, no ${buenaEs.html}.`, `“${lect}” is written ${enF}, not ${buenaEn.html}.`),
      });
    } else {
      if (notaF === buenaNota.texto) continue;
      falsas.push({
        texto: notaF, html: notaF, error: v.error,
        por_que: par(`${esF} se lee «${lect}», no «${buenaLect}».`, `${enF} is read “${lect}”, not “${buenaLect}”.`),
      });
    }
  }
  const correcta = modo === 'leer' ? { texto: buenaLect } : { texto: buenaNota.texto, html: buenaNota.html };
  const solucion = modo === 'leer'
    ? par(`${buenaEs.html} se lee «${buenaLect}».`, `${buenaEn.html} is read “${buenaLect}”.`)
    : par(`«${buenaLect}» se escribe ${buenaEs.html}.`, `“${buenaLect}” is written ${buenaEn.html}.`);
  const notacion = modo === 'leer' ? `<p class="operacion">${buenaNota.html}</p>` : frase(buenaLect);
  return armar(rng, {
    plantilla: `${modo}_${obj.id}`, instruccion: `${modo}_${obj.tipo}`, notacion, correcta, falsas, solucion,
    sesion: obj.sesion, paquete: obj.paquete, idioma,
  });
}

export const PLANTILLAS_LEELO = [generarObjeto];
export const generarLeelo = (rng, sesion) => generarDe(rng, PLANTILLAS_LEELO, sesion);

// ─── Ejercicio 3 · La consigna ────────────────────────────────────────────────────────────
// La instrucción en inglés (con números del generador) y cuatro acciones en español. Las falsas son de otra
// familia (nunca una acción que también valga) y entra el contrario cuando existe.

const medidas = (rng, ...rangos) => rangos.map(r => rng.elegir(r));
const C = (id, paquete, sesion, fam, es, crear, extra = {}) => ({ id, paquete, sesion, fam: [].concat(fam), es, crear, ...extra });
const lado = rng => rng.entero(3, 15);

export const CONSIGNAS = [
  C('clasificar', 1, 1, ['clasificar', 'nombre'], 'Di si el ángulo es agudo, recto, obtuso o llano.',
    rng => ({ datos: [rng.elegir(AMPLITUDES_LEER)], en: rng.elegir(['Classify the angle.', 'Classify the angle: acute, right, obtuse or straight?']) })),
  C('medir', 1, 1, 'medir', 'Mide el ángulo con el transportador.',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['Measure the angle with a protractor.', 'Use a protractor to measure the angle.']) })),
  C('dibujar-angulo', 1, 1, 'dibujar-angulo', 'Dibuja un ángulo de la medida dada con el transportador.',
    rng => { const g = rng.elegir([35, 40, 55, 65, 70, 110, 125, 140]); return { datos: [g], en: `Draw an angle of ${g}° with a protractor.` }; }),
  C('nombrar', 1, 1, ['nombrar', 'nombre'], 'Escribe el nombre del ángulo con su letra y el gorro.',
    rng => { const [x, y, z] = rng.barajar(LETRAS).slice(0, 3); return { datos: [x + y + z], en: rng.elegir([`Name the angle with the vertex ${y}.`, `Name the angle: the vertex is ${y}.`]) }; }),
  C('falta', 1, 2, ['falta', 'calc-angulo'], 'Calcula la amplitud del ángulo que falta.',
    rng => { const [a, b] = rng.elegir([[35, 85], [40, 70], [50, 60], [25, 65], [30, 100]]); return { datos: [a, b], en: `Find the missing angle: ${a}°, ${b}° and x are the angles of a triangle.` }; }),
  C('complemento', 1, 2, 'complemento', 'Calcula el ángulo que suma 90° con el dado.',
    rng => { const a = rng.elegir([20, 25, 35, 40, 55, 65, 70]); return { datos: [a], en: `Find the complement of ${a}°.` }; }, { contrario: 'suplemento' }),
  C('suplemento', 1, 2, 'suplemento', 'Calcula el ángulo que suma 180° con el dado.',
    rng => { const a = rng.elegir([20, 25, 35, 40, 55, 65, 70, 110, 125]); return { datos: [a], en: `Find the supplement of ${a}°.` }; }, { contrario: 'complemento' }),
  C('opuestos', 1, 2, ['opuestos', 'calc-angulo'], 'Di cuánto mide el ángulo opuesto por el vértice y explica por qué.',
    rng => { const a = rng.elegir([30, 40, 55, 65, 110, 125]); return { datos: [a], en: `Two lines intersect. One angle is ${a}°. Find the vertically opposite angle and explain why.` }; }),
  C('perimetro-rect', 1, 3, ['perimetro', 'longitud'], 'Calcula la longitud de todo el contorno del rectángulo.',
    rng => { const [a, b] = [lado(rng), lado(rng)]; if (a === b) throw new ItemPobre('igual'); return { datos: [a, b], en: `Find the perimeter of the rectangle: ${a} cm long and ${b} cm wide.` }; }, { contrario: 'area-rect' }),
  C('circunferencia', 1, 3, ['circunferencia', 'perimetro', 'longitud'], 'Calcula la longitud de la circunferencia (con π ≈ 3,14).',
    rng => { const r = rng.elegir([2, 3, 4, 5, 6, 8, 10]); return { datos: [r], en: `Find the circumference of a circle with radius ${r} cm. Use π ≈ 3.14.` }; }),
  C('valla', 1, 3, ['valla', 'perimetro', 'longitud'], 'Calcula cuántos metros de valla hacen falta para rodear el terreno.',
    rng => { const [a, b] = [rng.entero(10, 60), rng.entero(10, 60)].sort((x, y) => y - x); if (a === b) throw new ItemPobre('igual'); return { datos: [a, b], en: `How much fence (valla) is needed to go round a field ${a} m long and ${b} m wide?` }; }),
  C('area-rect', 2, 5, ['area', 'superficie'], 'Calcula cuánta superficie cubre el rectángulo.',
    rng => { const [a, b] = [lado(rng), lado(rng)]; if (a === b) throw new ItemPobre('igual'); return { datos: [a, b], en: `Find the area of the rectangle: ${a} cm long and ${b} cm wide.` }; }, { contrario: 'perimetro-rect' }),
  C('area-tri', 2, 5, ['area-tri', 'area', 'superficie'], 'Calcula cuánta superficie cubre el triángulo.',
    rng => { const [b, h] = [rng.elegir([4, 6, 8, 10, 12]), rng.elegir([3, 5, 7, 9])]; return { datos: [b, h], en: `Find the area of the triangle: base ${b} cm and height ${h} cm.` }; }),
  C('convertir', 2, 5, 'convertir', 'Pasa la medida de una unidad de superficie a otra.',
    rng => { const m = rng.entero(2, 9); return { datos: [m], en: `Convert ${m} m² to cm².` }; }),
  C('baldosas', 2, 6, ['baldosas', 'area', 'superficie'], 'Calcula cuántos metros cuadrados de baldosas hacen falta para cubrir el suelo.',
    rng => { const [a, b] = [rng.entero(3, 8), rng.entero(2, 6)]; if (a === b) throw new ItemPobre('igual'); return { datos: [a, b], en: `A room is ${a} m long and ${b} m wide. How many square metres of floor tiles (baldosas) are needed?` }; }),
  C('hipotenusa', 3, 8, ['hipotenusa', 'pit'], 'Calcula la longitud del lado más largo del triángulo rectángulo.',
    rng => { const [a, b] = rng.elegir([[3, 4], [6, 8], [5, 12], [9, 12], [8, 15]]); return { datos: [a, b], en: `Find the length of the hypotenuse. The legs measure ${a} cm and ${b} cm.` }; }, { contrario: 'cateto' }),
  C('cateto', 3, 9, ['cateto', 'pit'], 'Calcula la longitud de uno de los lados que forman el ángulo recto.',
    rng => { const [a, c] = rng.elegir([[3, 5], [6, 10], [5, 13], [9, 15], [8, 17]]); return { datos: [a, c], en: `Find the length of the missing leg. One leg is ${a} cm and the hypotenuse is ${c} cm.` }; }, { contrario: 'hipotenusa' }),
  C('es-rectangulo', 3, 8, 'es-rectangulo', 'Comprueba si el triángulo tiene un ángulo recto.',
    rng => { const [a, b, c] = rng.elegir([[6, 8, 10], [5, 12, 13], [7, 9, 11], [8, 15, 17], [4, 5, 7]]); return { datos: [a, b, c], en: `Is the triangle right-angled? The sides are ${a} cm, ${b} cm and ${c} cm.` }; }),
  C('diagonal', 3, 9, ['diagonal', 'pit'], 'Calcula la longitud de la diagonal de la figura.',
    rng => { const [a, b] = rng.elegir([[6, 8], [5, 12], [9, 12], [15, 20]]); return { datos: [a, b], en: `Find the length of the diagonal of a rectangle that is ${a} cm long and ${b} cm wide.` }; }),
  C('nombrar-poligono', 4, 12, ['poligono', 'nombre'], 'Di cómo se llama el polígono por su número de lados.',
    rng => ({ datos: [rng.entero(5, 6)], en: rng.elegir(['Name the polygon.', 'What is the name of this polygon?']) })),
  C('mas-preciso', 4, 14, ['preciso', 'nombre'], 'Da el nombre que describe mejor la figura (el más exacto).',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['Give the most precise name for the quadrilateral.', 'Write the most precise name for the shape.']) })),
  C('clasificar-tri', 4, 13, ['tri-lados', 'nombre', 'clasificar'], 'Clasifica el triángulo según la longitud de sus lados.',
    rng => { const [a, b, c] = rng.elegir([[5, 5, 5], [6, 6, 9], [4, 5, 7], [8, 8, 10]]); return { datos: [a, b, c], en: `Classify the triangle by its sides: ${a} cm, ${b} cm and ${c} cm.` }; }),
  C('nombrar-parte', 5, 16, ['parte', 'nombre'], 'Di cómo se llama la parte resaltada de la circunferencia.',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['Name the highlighted part of the circle.', 'What is the highlighted part of the circle called?']) })),
  C('traslacion', 5, 18, 'traslacion', 'Describe cuántos cuadros y en qué dirección se ha trasladado la figura.',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['Describe the translation.', 'Describe the translation of the shape.']) })),
  C('giro-horario', 5, 18, 'giro-h', 'Gira la figura 90° en el sentido de las agujas del reloj.',
    rng => { const g = rng.elegir([90, 180]); return { datos: [g, 0], en: `Rotate the shape ${g}° clockwise.` }; }, { contrario: 'giro-antihorario' }),
  C('giro-antihorario', 5, 18, 'giro-a', 'Gira la figura 90° en el sentido contrario a las agujas del reloj.',
    rng => { const g = rng.elegir([90, 180]); return { datos: [g, 1], en: `Rotate the shape ${g}° anticlockwise.` }; }, { contrario: 'giro-horario' }),
  C('ejes', 6, 20, ['ejes', 'simetria'], 'Cuenta cuántos ejes de simetría tiene la figura.',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['How many lines of symmetry does it have?', 'How many lines of symmetry does the shape have?']) })),
  C('reflejo', 6, 20, ['reflejo', 'simetria'], 'Dibuja la figura simétrica respecto del eje.',
    rng => ({ datos: [rng.entero(1, 9)], en: rng.elegir(['Draw the reflection.', 'Draw the reflection of the shape in the line.']) })),
];

function consigna(rng, sesion) {
  const { fecha, idioma } = entrada(sesion);
  const banco = activos(CONSIGNAS, fecha);
  const c = rng.elegir(banco);
  const { datos, en } = c.crear(rng);
  libre(`consigna-${c.id}`, datos);
  const opcion = (v, error) => ({
    texto: v.es, error,
    por_que: par(`«${v.es}» es otra tarea: la consigna pide «${c.es.replace(/\.$/, '')}».`, `“${v.es}” is a different task: the instruction asks for “${c.es.replace(/\.$/, '')}”.`),
  });
  const usadas = new Set(c.fam);
  const toma = v => { if (v.fam.some(f => usadas.has(f))) return false; v.fam.forEach(f => usadas.add(f)); return true; };
  const contrario = c.contrario ? banco.find(v => v.id === c.contrario) : null;
  const fijas = contrario && toma(contrario) ? [opcion(contrario, 'operacion-contraria')] : [];
  const otras = [];
  for (const v of rng.barajar(banco)) if (v.id !== c.id && toma(v)) otras.push(opcion(v, 'consigna-confundida'));
  const solucion = par(`«${en}» pide: ${c.es.charAt(0).toLowerCase()}${c.es.slice(1)}`, `“${en}” asks you to do this: ${c.es.charAt(0).toLowerCase()}${c.es.slice(1)}`);
  return armar(rng, {
    plantilla: `consigna_${c.id}`, instruccion: 'consigna', notacion: frase(en), correcta: { texto: c.es },
    falsas: otras, fijas, solucion, sesion: c.sesion, paquete: c.paquete, idioma,
  });
}

export const generarConsigna = (rng, sesion) => generarDe(rng, [consigna], sesion);

// ─── Ejercicio 4 · Completa ───────────────────────────────────────────────────────────────
// Una frase en inglés con un hueco y cuatro opciones. El artículo va DENTRO de la opción cuando el hueco lo
// necesita («is ___ angle» con «an obtuse», «a right»…), para que la gramática no delate. Cada frase es verdadera
// con una sola de las cuatro (con la definición inclusiva: nunca «A square is a ___»).

const HUECO = '______';
const P = (id, paquete, sesion, nota, crear) => ({ id, paquete, sesion, nota, crear });
const CLASES_ANGULO = { agudo: 'an acute', recto: 'a right', obtuso: 'an obtuse', llano: 'a straight' };

export const COMPLETAS = [
  // Paquete 1
  P('clase-angulo', 1, 1, par('Un ángulo se clasifica por lo que mide: agudo (menos de 90°), recto (90°), obtuso (entre 90° y 180°) o llano (180°).', 'An angle is classified by its size: acute (less than 90°), right (90°), obtuse (between 90° and 180°) or straight (180°).'),
    rng => { const clase = rng.elegir(['agudo', 'recto', 'obtuso', 'llano']); const g = rng.elegir(AMPLITUDES[clase]); return { datos: [g], frase: `An angle of ${g}° is ${HUECO} angle.`, correcta: CLASES_ANGULO[clase], falsas: Object.entries(CLASES_ANGULO).filter(([k]) => k !== clase).map(([, v]) => v) }; }),
  P('suma-triangulo', 1, 2, par('Los tres ángulos de un triángulo suman siempre 180°.', 'The three angles of a triangle always add up to 180°.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`The angles in a triangle add up to ${HUECO} degrees.`, `The three angles of a triangle add up to ${HUECO} degrees.`]), correcta: '180', falsas: ['90', '360', '270'] })),
  P('extremos', 1, 1, par('El segmento tiene dos extremos; la semirrecta, uno; la recta, ninguno.', 'A line segment has two end points; a ray has one; a line has none.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`A ${HUECO} has two end points and a fixed length.`, `A ${HUECO} starts and ends: it has two end points.`]), correcta: 'line segment', falsas: ['ray', 'line', 'vertex'] })),
  P('perpendicular', 1, 1, par('Dos rectas que se cortan formando un ángulo recto son perpendiculares.', 'Two lines that meet at a right angle are perpendicular.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`Two lines that meet at a right angle are ${HUECO}.`, `Two ${HUECO} lines meet at 90°.`]), correcta: 'perpendicular', falsas: ['parallel', 'equal', 'acute'] })),
  P('paralelas', 1, 1, par('Las rectas paralelas nunca se cortan: están siempre a la misma distancia.', 'Parallel lines never meet: they are always the same distance apart.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`Two lines that never meet are ${HUECO}.`, `Lines that are always the same distance apart are ${HUECO}.`]), correcta: 'parallel', falsas: ['perpendicular', 'equal', 'obtuse'] })),
  P('transportador', 1, 1, par('El transportador mide ángulos; la regla mide longitudes.', 'A protractor measures angles; a ruler measures lengths.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`You use a ${HUECO} to measure an angle.`, `To measure an angle you need a ${HUECO}.`]), correcta: 'protractor', falsas: ['ruler', 'calculator', 'thermometer'] })),
  P('vertice', 1, 1, par('El vértice es el punto donde se unen los dos lados del ángulo.', 'The vertex is the point where the two arms of the angle meet.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`The point where the two arms of an angle meet is the ${HUECO}.`, `The two arms of an angle meet at the ${HUECO}.`]), correcta: 'vertex', falsas: ['protractor', 'degree', 'perimeter'] })),
  P('vuelta', 1, 1, par('Una vuelta entera mide 360°.', 'A full turn is 360°.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`A full turn is ${HUECO} degrees.`, `One whole turn is ${HUECO} degrees.`]), correcta: '360', falsas: ['90', '180', '270'] })),
  P('perimetro', 1, 3, par('El perímetro es la suma de las longitudes de todos los lados.', 'The perimeter is the sum of the lengths of all the sides.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`The ${HUECO} of a shape is the total length of all its sides.`, `The ${HUECO} is what you get by adding up all the sides of a shape.`]), correcta: 'perimeter', falsas: ['vertex', 'angle', 'degree'] })),
  P('circunferencia', 1, 3, par('La longitud de la línea redonda del círculo es la circunferencia.', 'The length of the round line of a circle is the circumference.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `The ${HUECO} of a circle is the length of its round line.`, correcta: 'circumference', falsas: ['vertex', 'protractor', 'degree'] })),
  P('rectangulo', 1, 3, par('Los rectángulos y los cuadrados tienen cuatro ángulos rectos.', 'Rectangles and squares have four right angles.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`A rectangle has ${HUECO} right angles.`, `A square has ${HUECO} right angles.`]), correcta: 'four', falsas: ['two', 'three', 'five'] })),
  P('perimetro-cuenta', 1, 3, par('El perímetro de un rectángulo es el doble de la suma de su largo y su ancho.', 'The perimeter of a rectangle is twice the sum of its length and its width.'),
    rng => { const a = rng.entero(3, 14), b = rng.entero(3, 14); if (a === b) throw new ItemPobre('igual'); const c = 2 * (a + b); const falsas = [a + b, 2 * a + b, a + 2 * b].filter(x => x !== c); return { datos: [a, b], frase: `A rectangle ${a} cm long and ${b} cm wide has a perimeter of ${HUECO} cm.`, correcta: String(c), falsas: falsas.map(String) }; }),
  P('radio', 1, 3, par('El diámetro mide el doble que el radio.', 'The diameter is twice as long as the radius.'),
    rng => { const r = rng.elegir([2, 3, 4, 5, 6, 8, 10]); return { datos: [r], frase: `A circle with radius ${r} cm has a diameter of ${HUECO} cm.`, correcta: String(2 * r), falsas: [String(r), String(r + 2), String(4 * r)] }; }),
  P('complementarios', 1, 2, par('Dos ángulos complementarios suman 90°.', 'Two complementary angles add up to 90°.'),
    rng => { const a = rng.elegir([20, 25, 30, 35, 40, 55, 65, 70]); return { datos: [a], frase: `The complement of ${a}° is ${HUECO} degrees.`, correcta: String(90 - a), falsas: [String(180 - a), String(a), String(a + 10)].filter(x => x !== String(90 - a)) }; }),
  P('suplementarios', 1, 2, par('Dos ángulos suplementarios suman 180°.', 'Two supplementary angles add up to 180°.'),
    rng => { const a = rng.elegir([20, 35, 40, 55, 65, 110, 125]); return { datos: [a], frase: `The supplement of ${a}° is ${HUECO} degrees.`, correcta: String(180 - a), falsas: [String(90 - a > 0 ? 90 - a : a + 5), String(a), String(360 - a)].filter(x => x !== String(180 - a)) }; }),
  P('opuestos', 1, 2, par('Los ángulos opuestos por el vértice son iguales.', 'Vertically opposite angles are equal.'),
    rng => { const a = rng.elegir([30, 40, 55, 65, 110, 125]); return { datos: [a], frase: `Two lines intersect. One angle is ${a}°, so the vertically opposite angle is ${HUECO} degrees.`, correcta: String(a), falsas: [String(180 - a), String(90 - a > 0 ? 90 - a : a + 20), String(360 - a)] }; }),
  // Paquete 2
  P('area', 2, 5, par('El área es la superficie que cubre una figura; se mide en unidades cuadradas.', 'The area is the surface a shape covers; it is measured in square units.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: rng.elegir([`The ${HUECO} of a shape is the amount of surface it covers.`, `We use square metres to measure ${HUECO}.`]), correcta: 'area', falsas: ['perimeter', 'angle', 'vertex'] })),
  P('altura', 2, 5, par('La altura se mide en perpendicular a la base.', 'The height is measured at a right angle to the base.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `The ${HUECO} of a triangle is measured perpendicular to its base.`, correcta: 'height', falsas: ['perimeter', 'vertex', 'angle'] })),
  P('hectarea', 2, 5, par(`Una hectárea son 10${FINO}000${NBSP}m².`, `A hectare is 10${FINO}000${NBSP}m².`),
    rng => ({ datos: [rng.entero(1, 2)], frase: `A large field is measured in ${HUECO}.`, correcta: 'hectares', falsas: ['degrees', 'litres', 'seconds'] })),
  P('rombo', 2, 6, par('El rombo tiene cuatro lados iguales.', 'A rhombus has four equal sides.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `A ${HUECO} has four equal sides and its opposite sides are parallel.`, correcta: 'rhombus', falsas: ['triangle', 'circle', 'semicircle'] })),
  // Paquete 3
  P('hipotenusa', 3, 8, par('La hipotenusa es el lado más largo del triángulo rectángulo.', 'The hypotenuse is the longest side of a right-angled triangle.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `The longest side of a right-angled triangle is the ${HUECO}.`, correcta: 'hypotenuse', falsas: ['leg', 'vertex', 'diameter'] })),
  P('cateto', 3, 8, par('Los catetos son los lados que forman el ángulo recto.', 'The legs are the sides that make the right angle.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `The two sides that make the right angle of a right-angled triangle are the ${HUECO}.`, correcta: 'legs', falsas: ['hypotenuses', 'vertices', 'diameters'] })),
  P('raiz', 3, 8, par('La raíz cuadrada de un cuadrado perfecto es el número que, elevado al cuadrado, lo da.', 'The square root of a perfect square is the number that, squared, gives it.'),
    rng => { const n = rng.elegir([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]); return { datos: [n], frase: `The square root of ${n * n} is ${HUECO}.`, correcta: String(n), falsas: [String(n * 2), String(n + 1), String(n * n / 2 === Math.floor(n * n / 2) ? n * n / 2 : n + 2)].filter(x => x !== String(n)) }; }),
  // Paquete 4
  P('hexagono', 4, 12, par('Un polígono de cinco lados es un pentágono; uno de seis, un hexágono.', 'A polygon with five sides is a pentagon; one with six sides is a hexagon.'),
    rng => { const [n, nombre, otros] = rng.elegir([[5, 'pentagon', ['hexagon', 'triangle', 'quadrilateral']], [6, 'hexagon', ['pentagon', 'triangle', 'quadrilateral']]]); return { datos: [n], frase: `A polygon with ${n === 5 ? 'five' : 'six'} sides is ${n === 5 ? 'a' : 'a'} ${HUECO}.`, correcta: nombre, falsas: otros }; }),
  P('isosceles', 4, 13, par('El triángulo isósceles tiene exactamente dos lados iguales.', 'An isosceles triangle has exactly two equal sides.'),
    rng => { const [a, b] = rng.elegir([[5, 8], [6, 9], [7, 4], [8, 10]]); return { datos: [a, b], frase: `A triangle with sides ${a} cm, ${a} cm and ${b} cm is ${HUECO} triangle.`, correcta: 'an isosceles', falsas: ['an equilateral', 'a scalene', 'a right-angled'] }; }),
  // Paquete 5
  P('arco', 5, 16, par('Un arco es un trozo de la circunferencia.', 'An arc is a part of the circumference.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `A part of the circumference of a circle is called ${HUECO}.`, correcta: 'an arc', falsas: ['a radius', 'a chord', 'a vertex'] })),
  P('antihorario', 5, 18, par('Anticlockwise es el sentido contrario a las agujas del reloj.', 'Anticlockwise is the opposite direction to the hands of a clock.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `The hands of a clock turn ${HUECO}.`, correcta: 'clockwise', falsas: ['anticlockwise', 'upwards', 'sideways'] })),
  // Paquete 6
  P('ejes', 6, 20, par('Un cuadrado tiene cuatro ejes de simetría.', 'A square has four lines of symmetry.'),
    rng => ({ datos: [rng.entero(1, 2)], frase: `A square has four ${HUECO} of symmetry.`, correcta: 'lines', falsas: ['angles', 'vertices', 'degrees'] })),
];

export function generarCompleta(rng, sesion) {
  const { fecha, idioma } = entrada(sesion);
  const banco = activos(COMPLETAS, fecha);
  for (let i = 0; i < 80; i++) {
    const c = rng.elegir(banco);
    try {
      const m = c.crear(rng);
      libre(`completa-${c.id}`, [...m.datos].sort((x, y) => x - y));
      const falsas = m.falsas.map(f => ({
        texto: f, error: 'palabra-que-no-encaja',
        por_que: par(`«${f}» no encaja en la frase: aquí va «${m.correcta}».`, `“${f}” does not fit the sentence: “${m.correcta}” goes here.`),
      }));
      const completa = m.frase.replace(HUECO, m.correcta);
      const solucion = par(`«${completa}» ${c.nota.es}`, `“${completa}” ${c.nota.en}`);
      return armar(rng, {
        plantilla: `completa_${c.id}`, instruccion: 'completa', notacion: frase(m.frase),
        correcta: { texto: m.correcta }, falsas, solucion, sesion: c.sesion, paquete: c.paquete, idioma,
      });
    } catch (e) { if (!(e instanceof ItemPobre)) throw e; }
  }
  throw new Error('No se ha podido generar un ítem');
}

export const claveItem = item => `${item.plantilla}|${item.notacion ?? ''}|${item.solucion?.es ?? ''}`;
void esLecturaValida;
