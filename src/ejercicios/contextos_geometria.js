// Banco de contextos de los generadores de geometría (tarea 278 del reparto PU2, unidad 8).
// Cada contexto declara su cota de realismo (acta de la U8, «Cotas de realismo aprobadas») y
// tests/geometria-items.test.js la comprueba en miles de ítems. Todo es entero: las medidas
// con decimales van en décimas o centésimas, y π ≈ 3,14 es 314/100.

export const PI_CENT = 314;

/** Centésimas (entero) → TeX neutro: «62{,}8», con espacio fino desde las cinco cifras de la parte entera. */
export function dec(c) {
  const e = Math.floor(c / 100), d = c % 100;
  let ent = String(e);
  if (ent.length >= 5) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  if (d === 0) return ent;
  return `${ent}{,}${d % 10 === 0 ? d / 10 : String(d).padStart(2, '0')}`;
}

/** Valor en centésimas con su unidad (dimensión 1 = longitud, 2 = superficie): «26~\text{m}» o «12~\text{m}^{2}». */
export const conUnidad = (c, u, d = 1) => `${dec(c)}~\\text{${u}}${d === 2 ? '^{2}' : ''}`;
export const conUnidadEntera = (n, u, d = 1) => conUnidad(n * 100, u, d);

/** Un entero para el texto de un enunciado: separa los millares con espacio duro desde cinco cifras. */
export const entTexto = n => (String(n).length >= 5 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
/** Centésimas → texto: coma en español, punto en inglés (sin ceros de más). */
const decPlano = c => dec(c).replace(/\\,/g, ' ');
export const decEs = c => decPlano(c).replace('{,}', ',');
export const decEn = c => decPlano(c).replace('{,}', '.');

// --- Rectángulos: lados en unidades enteras; b y h distintos --------------------------------
export const RECTANGULOS = [
  { id: 'habitacion', u: 'm', b: [3, 8], h: [2, 7],
    per_es: 'Una habitación rectangular mide {b} m de largo y {h} m de ancho. ¿Cuál es su perímetro?', per_en: 'A rectangular room is {b} m long and {h} m wide. What is its perimeter?',
    area_es: 'Una habitación rectangular mide {b} m de largo y {h} m de ancho. ¿Cuál es su área?', area_en: 'A rectangular room is {b} m long and {h} m wide. What is its area?' },
  { id: 'aula', u: 'm', b: [7, 10], h: [6, 9],
    per_es: 'Un aula rectangular mide {b} m por {h} m. ¿Cuál es su perímetro?', per_en: 'A rectangular classroom measures {b} m by {h} m. What is its perimeter?',
    area_es: 'Un aula rectangular mide {b} m por {h} m. ¿Cuál es su área?', area_en: 'A rectangular classroom measures {b} m by {h} m. What is its area?' },
  { id: 'campo', u: 'm', b: [90, 120], h: [45, 90],
    per_es: 'Un campo de fútbol mide {b} m de largo y {h} m de ancho. ¿Cuál es su perímetro?', per_en: 'A football pitch is {b} m long and {h} m wide. What is its perimeter?',
    area_es: 'Un campo de fútbol mide {b} m de largo y {h} m de ancho. ¿Cuál es su área?', area_en: 'A football pitch is {b} m long and {h} m wide. What is its area?' },
  { id: 'huerto', u: 'm', b: [10, 200], h: [10, 150],
    per_es: 'Un huerto rectangular mide {b} m de largo y {h} m de ancho. ¿Cuál es su perímetro?', per_en: 'A rectangular vegetable garden is {b} m long and {h} m wide. What is its perimeter?',
    area_es: 'Un huerto rectangular mide {b} m de largo y {h} m de ancho. ¿Cuál es su área?', area_en: 'A rectangular vegetable garden is {b} m long and {h} m wide. What is its area?' },
  { id: 'mesa', u: 'cm', b: [100, 200], h: [60, 99],
    per_es: 'Una mesa rectangular mide {b} cm de largo y {h} cm de ancho. ¿Cuál es el perímetro de su tablero?', per_en: 'A rectangular table is {b} cm long and {h} cm wide. What is the perimeter of its top?',
    area_es: 'Una mesa rectangular mide {b} cm de largo y {h} cm de ancho. ¿Cuál es el área de su tablero?', area_en: 'A rectangular table is {b} cm long and {h} cm wide. What is the area of its top?' },
  { id: 'figura', u: 'cm', b: [4, 30], h: [2, 25],
    per_es: '¿Cuál es el perímetro de un rectángulo de {b} cm de base y {h} cm de altura?', per_en: 'What is the perimeter of a rectangle with base {b} cm and height {h} cm?',
    area_es: '¿Cuál es el área de un rectángulo de {b} cm de base y {h} cm de altura?', area_en: 'What is the area of a rectangle with base {b} cm and height {h} cm?' },
];

// --- Cuadrados: lado en unidades enteras --------------------------------------------------
export const CUADRADOS = [
  { id: 'baldosa', u: 'cm', l: [20, 60],
    per_es: 'Una baldosa cuadrada mide {l} cm de lado. ¿Cuál es su perímetro?', per_en: 'A square tile is {l} cm along each side. What is its perimeter?',
    area_es: 'Una baldosa cuadrada mide {l} cm de lado. ¿Cuál es su área?', area_en: 'A square tile is {l} cm along each side. What is its area?' },
  { id: 'patio', u: 'm', l: [10, 200],
    per_es: 'Una parcela cuadrada mide {l} m de lado. ¿Cuál es su perímetro?', per_en: 'A square plot is {l} m along each side. What is its perimeter?',
    area_es: 'Una parcela cuadrada mide {l} m de lado. ¿Cuál es su área?', area_en: 'A square plot is {l} m along each side. What is its area?' },
  { id: 'habitacion', u: 'm', l: [2, 8],
    per_es: 'Una habitación cuadrada mide {l} m de lado. ¿Cuál es su perímetro?', per_en: 'A square room is {l} m along each side. What is its perimeter?',
    area_es: 'Una habitación cuadrada mide {l} m de lado. ¿Cuál es su área?', area_en: 'A square room is {l} m along each side. What is its area?' },
  { id: 'mesa', u: 'cm', l: [60, 120],
    per_es: 'Una mesa cuadrada mide {l} cm de lado. ¿Cuál es el perímetro de su tablero?', per_en: 'A square table is {l} cm along each side. What is the perimeter of its top?',
    area_es: 'Una mesa cuadrada mide {l} cm de lado. ¿Cuál es el área de su tablero?', area_en: 'A square table is {l} cm along each side. What is the area of its top?' },
  { id: 'figura', u: 'cm', l: [2, 30],
    per_es: '¿Cuál es el perímetro de un cuadrado de {l} cm de lado?', per_en: 'What is the perimeter of a square with side {l} cm?',
    area_es: '¿Cuál es el área de un cuadrado de {l} cm de lado?', area_en: 'What is the area of a square with side {l} cm?' },
];

// --- Triángulos: base y altura enteras con base · altura par ------------------------------
export const TRIANGULOS = [
  { id: 'figura', u: 'cm', b: [2, 30], h: [2, 30],
    es: '¿Cuál es el área de un triángulo de {b} cm de base y {h} cm de altura?', en: 'What is the area of a triangle with base {b} cm and height {h} cm?' },
  { id: 'parcela', u: 'm', b: [10, 200], h: [10, 200],
    es: 'Una parcela triangular tiene {b} m de base y {h} m de altura. ¿Cuál es su área?', en: 'A triangular plot has a base of {b} m and a height of {h} m. What is its area?' },
  { id: 'jardin', u: 'm', b: [4, 30], h: [3, 25],
    es: 'Un parterre triangular de un jardín tiene {b} m de base y {h} m de altura. ¿Cuál es su área?', en: 'A triangular flower bed in a garden has a base of {b} m and a height of {h} m. What is its area?' },
];

// --- Círculos: radio entero. `pide`: lo que tiene sentido preguntar en cada contexto -----------
export const CIRCULOS = [
  { id: 'figura', u: 'cm', r: [3, 15], pide: ['long', 'area'],
    long_es: '¿Cuál es la longitud de la circunferencia de un círculo de {r} cm de radio? (usa π ≈ 3,14)', long_en: 'What is the circumference of a circle with radius {r} cm? (use π ≈ 3.14)',
    area_es: '¿Cuál es el área de un círculo de {r} cm de radio? (usa π ≈ 3,14)', area_en: 'What is the area of a circle with radius {r} cm? (use π ≈ 3.14)' },
  { id: 'rueda', u: 'cm', r: [25, 35], pide: ['long'],
    long_es: 'La rueda de una bicicleta tiene {r} cm de radio. ¿Qué distancia recorre en una vuelta completa? (usa π ≈ 3,14)', long_en: 'A bicycle wheel has a radius of {r} cm. How far does it travel in one full turn? (use π ≈ 3.14)' },
  { id: 'pizza', u: 'cm', r: [10, 25], pide: ['long', 'area'],
    long_es: 'Una pizza tiene {r} cm de radio. ¿Cuánto mide su borde? (usa π ≈ 3,14)', long_en: 'A pizza has a radius of {r} cm. How long is its edge? (use π ≈ 3.14)',
    area_es: 'Una pizza tiene {r} cm de radio. ¿Cuál es su área? (usa π ≈ 3,14)', area_en: 'A pizza has a radius of {r} cm. What is its area? (use π ≈ 3.14)' },
  { id: 'rotonda', u: 'm', r: [10, 30], pide: ['long', 'area'],
    long_es: 'Una rotonda circular tiene {r} m de radio. ¿Cuánto mide su borde? (usa π ≈ 3,14)', long_en: 'A circular roundabout has a radius of {r} m. How long is its edge? (use π ≈ 3.14)',
    area_es: 'Una rotonda circular tiene {r} m de radio. ¿Cuál es su área? (usa π ≈ 3,14)', area_en: 'A circular roundabout has a radius of {r} m. What is its area? (use π ≈ 3.14)' },
];

// --- ¿Perímetro o área? Rectángulo en contexto: lo que se pide decide la magnitud ---------------
export const PERIMETRO_O_AREA = [
  { id: 'valla', pide: 'per', u: 'm', b: [12, 40], h: [8, 30],
    es: 'Quieres poner una valla alrededor de un jardín rectangular de {b} m por {h} m. ¿Cuántos metros de valla necesitas?', en: 'You want to put a fence around a rectangular garden measuring {b} m by {h} m. How many metres of fence do you need?' },
  { id: 'cesped', pide: 'area', u: 'm', b: [12, 40], h: [8, 30],
    es: 'Quieres cubrir de césped un jardín rectangular de {b} m por {h} m. ¿Cuántos metros cuadrados de césped necesitas?', en: 'You want to cover a rectangular garden measuring {b} m by {h} m with grass. How many square metres of grass do you need?' },
  { id: 'baldosas', pide: 'area', u: 'm', b: [3, 8], h: [2, 7],
    es: 'Vas a embaldosar el suelo de una cocina rectangular de {b} m por {h} m. ¿Cuántos metros cuadrados de baldosas hacen falta?', en: 'You are going to tile the floor of a rectangular kitchen measuring {b} m by {h} m. How many square metres of tiles do you need?' },
  { id: 'cenefa', pide: 'per', u: 'cm', b: [100, 200], h: [60, 99],
    es: 'Quieres coser una cinta en el borde de un mantel rectangular de {b} cm por {h} cm. ¿Cuántos centímetros de cinta necesitas?', en: 'You want to sew a ribbon along the edge of a rectangular tablecloth measuring {b} cm by {h} cm. How many centimetres of ribbon do you need?' },
];

// --- Cambio de unidad de superficie y hectárea ----------------------------------------------
export const SUPERFICIE_ESCALONES = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
export const TERRENOS = [
  { id: 'finca', ha10: [1, 500], es_ha: 'Una finca tiene {x} ha. ¿Cuántos metros cuadrados son?', en_ha: 'An estate covers {x_en} ha. How many square metres is that?',
    es_m: 'Una finca tiene {x} m². ¿Cuántas hectáreas son?', en_m: 'An estate covers {x} m². How many hectares is that?' },
  { id: 'cultivo', ha10: [1, 300], es_ha: 'Un campo de cultivo mide {x} ha. ¿Cuántos metros cuadrados son?', en_ha: 'A field measures {x_en} ha. How many square metres is that?',
    es_m: 'Un campo de cultivo mide {x} m². ¿Cuántas hectáreas son?', en_m: 'A field measures {x} m². How many hectares is that?' },
  { id: 'parque', ha10: [5, 500], es_ha: 'Un parque ocupa {x} ha. ¿Cuántos metros cuadrados son?', en_ha: 'A park covers {x_en} ha. How many square metres is that?',
    es_m: 'Un parque ocupa {x} m². ¿Cuántas hectáreas son?', en_m: 'A park covers {x} m². How many hectares is that?' },
];

// --- Pitágoras: solo las ternas del acta (3-4-5, 5-12-13, 8-15-17, 7-24-25 y sus múltiplos) ------
// con hipotenusa reconocible: hasta 20, 25 y las decenas redondas 30, 40, 50 y 100.
export const TERNAS = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [24, 32, 40], [30, 40, 50], [60, 80, 100],
  [5, 12, 13], [8, 15, 17], [7, 24, 25], [14, 48, 50], [28, 96, 100],
];
const claveTerna = t => t.join('-');
export const TERNAS_ADMITIDAS = new Set(TERNAS.map(claveTerna));
/** Las ternas (catetos a < b) con la hipotenusa en [hMin, hMax] y los catetos en [cMin, cMax]. */
export const ternasEn = ({ hip, cat }) => TERNAS.filter(([a, b, c]) => c >= hip[0] && c <= hip[1] && a >= cat[0] && b <= cat[1]);

export const PITAGORAS = [
  { id: 'figura', u: 'cm', hip: [5, 30], cat: [2, 30],
    hip_es: 'En un triángulo rectángulo, los catetos miden {a} cm y {b} cm. ¿Cuánto mide la hipotenusa?', hip_en: 'In a right-angled triangle, the legs measure {a} cm and {b} cm. What is the length of the hypotenuse?',
    cat_es: 'En un triángulo rectángulo, la hipotenusa mide {c} cm y un cateto mide {a} cm. ¿Cuánto mide el otro cateto?', cat_en: 'In a right-angled triangle, the hypotenuse measures {c} cm and one leg measures {a} cm. What is the length of the other leg?' },
  { id: 'cable', u: 'm', hip: [5, 20], cat: [3, 20],
    hip_es: 'Un poste de {a} m de altura se sujeta con un cable que llega hasta un punto del suelo a {b} m de su base. ¿Cuántos metros mide el cable?', hip_en: 'A pole {a} m tall is held up by a cable that reaches a point on the ground {b} m from its base. How many metres long is the cable?',
    cat_es: 'Un cable de {c} m sujeta un poste desde un punto del suelo situado a {a} m de su base. ¿Qué altura tiene el poste?', cat_en: 'A {c} m cable holds up a pole from a point on the ground {a} m from its base. How tall is the pole?' },
  { id: 'cometa', u: 'm', hip: [10, 50], cat: [6, 40],
    hip_es: 'Una cometa vuela a {a} m de altura y el niño que la sujeta está a {b} m, en horizontal, justo debajo de ella. ¿Cuántos metros de cuerda tiene suelta?', hip_en: 'A kite flies {a} m high and the child holding it is {b} m away, measured along the ground. How many metres of string are out?',
    cat_es: 'Una cometa tiene suelta una cuerda de {c} m y vuela a {a} m de altura. ¿A qué distancia, en horizontal, está de quien la sujeta?', cat_en: 'A kite has {c} m of string out and flies {a} m high. How far away, along the ground, is it from the person holding it?' },
  { id: 'parcela', u: 'm', hip: [10, 100], cat: [10, 96],
    hip_es: 'Una parcela rectangular mide {a} m por {b} m. ¿Cuántos metros mide su diagonal?', hip_en: 'A rectangular plot measures {a} m by {b} m. How many metres long is its diagonal?',
    cat_es: 'La diagonal de una parcela rectangular mide {c} m y uno de sus lados mide {a} m. ¿Cuánto mide el otro lado?', cat_en: 'The diagonal of a rectangular plot is {c} m long and one of its sides is {a} m. How long is the other side?' },
];

// --- Pitágoras con decimales de una terna (por 0,1 y por 0,5): medidas en décimas -------------
/** Ternas en décimas que salen de las del acta por 0,5 o por 0,1 y llevan un decimal. */
export const TERNAS_DECIMALES = [...new Set(TERNAS.flatMap(t => [5, 1].map(f => t.map(x => x * f).join('-'))))]
  .map(t => t.split('-').map(Number))
  .filter(t => t.some(x => x % 10 !== 0));
export const PITAGORAS_DEC = [
  { id: 'figura', u: 'cm', hip: [20, 300], cat: [20, 300],
    hip_es: 'En un triángulo rectángulo, los catetos miden {a} cm y {b} cm. ¿Cuánto mide la hipotenusa?', hip_en: 'In a right-angled triangle, the legs measure {a_en} cm and {b_en} cm. What is the length of the hypotenuse?',
    cat_es: 'En un triángulo rectángulo, la hipotenusa mide {c} cm y un cateto mide {a} cm. ¿Cuánto mide el otro cateto?', cat_en: 'In a right-angled triangle, the hypotenuse measures {c_en} cm and one leg measures {a_en} cm. What is the length of the other leg?' },
  { id: 'escalera', u: 'm', hip: [20, 60], cat: [5, 60], pie: [5, 20], dadoMenor: true,
    hip_es: 'Una escalera de mano tiene el pie a {b} m de la pared y llega a {a} m de altura. ¿Cuántos metros mide la escalera?', hip_en: 'A ladder has its foot {b_en} m from the wall and reaches {a_en} m up. How many metres long is the ladder?',
    cat_es: 'Una escalera de {c} m se apoya en la pared con el pie a {a} m de ella. ¿A qué altura llega?', cat_en: 'A {c_en} m ladder leans against a wall with its foot {a_en} m away. How high does it reach?' },
];

// --- Polígonos por su número de lados (hasta el decágono) ------------------------------------
export const NOMBRE_POLIGONO = {
  3: { es: 'Triángulo', en: 'Triangle' },
  4: { es: 'Cuadrilátero', en: 'Quadrilateral' },
  5: { es: 'Pentágono', en: 'Pentagon' },
  6: { es: 'Hexágono', en: 'Hexagon' },
  7: { es: 'Heptágono', en: 'Heptagon' },
  8: { es: 'Octógono', en: 'Octagon' },
  9: { es: 'Eneágono', en: 'Nonagon' },
  10: { es: 'Decágono', en: 'Decagon' },
};
