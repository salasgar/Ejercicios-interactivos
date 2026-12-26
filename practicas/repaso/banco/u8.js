// «Repaso de todo», unidad 8 (Geometría): el banco de preguntas. Contrato en `../comun.js`; las figuras y las
// comprobaciones exactas, de `../../_comun/geometria.js` (los SVG llevan sus propios atributos: no hace falta CSS).
// Las ocho primeras plantillas son de la medida (8A); las seis últimas, de figuras planas y movimientos (8B).
// Pesos: los errores típicos del inventario de la unidad y de `ERRORES_TIPICOS` (los exámenes aún no se han hecho).
// Pruebas: tests/practicas-repaso-u8.test.js (lo recalcula todo aparte, también desde el SVG).

import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';
import {
  angulosQueSeCortan, trianguloRectangulo, paralelogramo, circulo, movimiento, figuraEjes, letra,
  medidaTexto, nombrePoligono, FIGURAS_ASIMETRICAS,
} from '../../_comun/geometria.js';

/** La figura en los dos idiomas (solo cambian los textos accesibles y los rótulos con decimales). */
const enDos = (dibujar, opciones) => par(dibujar({ ...opciones, idioma: 'es' }).svg, dibujar({ ...opciones, idioma: 'en' }).svg);
const n2 = n => par(medidaTexto(n, null, 'es'), medidaTexto(n, null, 'en'));
const cuad = n => `${n}<sup>2</sup>`;
const falsa = (texto, error, es, en) => ({ texto, error, porque: par(es, en) });

// ─── 8A. Ángulos ───────────────────────────────────────────────────────────────

function anguloTriangulo(rng) {
  if (rng.azar() < 0.3) {
    const a = rng.elegir([20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);
    return preguntaNumero({
      enunciado: par(`Un triángulo rectángulo tiene un ángulo de ${a}°. ¿Cuántos grados mide el otro ángulo agudo?`,
        `A right-angled triangle has an angle of ${a}°. How many degrees is the other acute angle?`),
      respuesta: 90 - a,
      solucion: par(`Los tres ángulos suman 180° y uno es recto (90°). Quedan 90° para los otros dos: 90° − ${a}° = ${90 - a}°.`,
        `The three angles add up to 180° and one is a right angle (90°). That leaves 90° for the other two: 90° − ${a}° = ${90 - a}°.`),
    });
  }
  let a, b;
  do { a = 10 * rng.entero(3, 11); b = 10 * rng.entero(2, 8); } while (a + b > 150 || a === 90 || b === 90);
  const c = 180 - a - b;
  return preguntaNumero({
    enunciado: par(`Dos ángulos de un triángulo miden ${a}° y ${b}°. ¿Cuántos grados mide el tercero?`,
      `Two angles of a triangle are ${a}° and ${b}°. How many degrees is the third one?`),
    respuesta: c,
    solucion: par(`Los tres ángulos de un triángulo suman 180°. Los dos que sabes suman ${a}° + ${b}° = ${a + b}°, así que el tercero mide 180° − ${a + b}° = ${c}°.`,
      `The three angles of a triangle add up to 180°. The two you know add up to ${a}° + ${b}° = ${a + b}°, so the third one is 180° − ${a + b}° = ${c}°.`),
  });
}

function angulosRelacionados(rng) {
  const tipo = rng.elegir(['opuesto', 'contiguo', 'suplementario', 'complementario']);
  if (tipo === 'complementario') {
    const a = rng.elegir([10, 15, 20, 25, 30, 35, 55, 60, 65, 70, 75, 80]);
    return pregunta(rng, {
      enunciado: par(`¿Cuánto mide el ángulo complementario de uno de ${a}°?`, `Which angle is complementary to an angle of ${a}°?`),
      buena: `${90 - a}°`,
      falsas: [
        falsa(`${180 - a}°`, 'suplementario-por-complementario', `Has restado de 180°: ese es el suplementario. Los complementarios suman 90°.`, `You subtracted from 180°: that is the supplementary angle. Complementary angles add up to 90°.`),
        falsa(`${100 - a}°`, 'restar-de-100', `Has restado de 100°, pero los complementarios suman 90°: ${a}° + ${100 - a}° = 100°.`, `You subtracted from 100°, but complementary angles add up to 90°: ${a}° + ${100 - a}° = 100°.`),
        falsa(`${a}°`, 'copiar-el-dato', `Has repetido el ángulo: ${a}° + ${a}° = ${2 * a}°, y tienen que sumar 90°.`, `You repeated the angle: ${a}° + ${a}° = ${2 * a}°, and they must add up to 90°.`),
      ],
      solucion: par(`Dos ángulos complementarios suman 90° (un ángulo recto): 90° − ${a}° = ${90 - a}°.`, `Two complementary angles add up to 90° (a right angle): 90° − ${a}° = ${90 - a}°.`),
    });
  }
  const a = rng.elegir(tipo === 'suplementario' ? [20, 30, 40, 50, 60, 70, 80, 100, 110, 120, 130, 140, 150] : [40, 50, 60, 65, 70, 75, 105, 110, 115, 120, 130, 140]);
  const de360 = falsa(`${360 - a}°`, 'restar-de-360', `Has restado de 360°, que es la vuelta entera. Un ángulo llano mide 180°.`, `You subtracted from 360°, which is a full turn. A straight angle is 180°.`);
  const de90 = a < 90 ? [falsa(`${90 - a}°`, 'restar-de-90', `Has restado de 90°, que es un ángulo recto. Aquí los dos forman un llano: suman 180°.`, `You subtracted from 90°, which is a right angle. Here the two make a straight angle: they add up to 180°.`)] : [];
  if (tipo === 'suplementario') {
    return pregunta(rng, {
      enunciado: par(`¿Cuánto mide el ángulo suplementario de uno de ${a}°?`, `Which angle is supplementary to an angle of ${a}°?`),
      buena: `${180 - a}°`,
      falsas: [
        ...(a < 90 ? [falsa(`${90 - a}°`, 'complementario-por-suplementario', `Has restado de 90°: ese es el complementario. Los suplementarios suman 180°.`, `You subtracted from 90°: that is the complementary angle. Supplementary angles add up to 180°.`)] : []),
        de360,
        falsa(`${a}°`, 'copiar-el-dato', `Has repetido el ángulo: ${a}° + ${a}° = ${2 * a}°, y tienen que sumar 180°.`, `You repeated the angle: ${a}° + ${a}° = ${2 * a}°, and they must add up to 180°.`),
      ],
      solucion: par(`Dos ángulos suplementarios suman 180° (un ángulo llano): 180° − ${a}° = ${180 - a}°.`, `Two supplementary angles add up to 180° (a straight angle): 180° − ${a}° = ${180 - a}°.`),
    });
  }
  const opuesto = tipo === 'opuesto';
  return pregunta(rng, {
    enunciado: par(`Dos rectas se cortan y uno de los ángulos mide ${a}°. ¿Cuánto mide el ángulo x?`, `Two lines cross and one of the angles is ${a}°. What is angle x?`),
    figura: enDos(angulosQueSeCortan, { angulo: a, rotulos: { a: true, [opuesto ? 'c' : rng.elegir(['b', 'd'])]: 'x' }, giro: rng.elegir([0, 20, 160]), anchoMax: 300 }),
    buena: `${opuesto ? a : 180 - a}°`,
    falsas: opuesto ? [
      falsa(`${180 - a}°`, 'contiguo-por-opuesto', `Eso mide el ángulo de al lado: ${a}° + ${180 - a}° = 180°. El x está enfrente, y los opuestos por el vértice son iguales.`, `That is the angle next to it: ${a}° + ${180 - a}° = 180°. Angle x is opposite, and vertically opposite angles are equal.`),
      falsa(`${360 - a}°`, 'restar-de-360', `Has restado de 360°, pero x está justo enfrente del de ${a}°: los opuestos por el vértice son iguales.`, `You subtracted from 360°, but x is right opposite the ${a}° angle: vertically opposite angles are equal.`),
      ...(a < 90 ? [falsa(`${90 - a}°`, 'restar-de-90', `Has restado de 90°, pero x está justo enfrente del de ${a}°: los opuestos por el vértice son iguales.`, `You subtracted from 90°, but x is right opposite the ${a}° angle: vertically opposite angles are equal.`)] : []),
    ] : [
      falsa(`${a}°`, 'opuesto-por-contiguo', `Eso mide el ángulo de enfrente. El x está al lado del de ${a}°: juntos forman un llano y suman 180°.`, `That is the angle opposite. Angle x is next to the ${a}° angle: together they make a straight angle and add up to 180°.`),
      de360, ...de90,
    ],
    solucion: opuesto
      ? par(`El ángulo x está enfrente del de ${a}°: son opuestos por el vértice y miden lo mismo. x = ${a}°.`, `Angle x is opposite the ${a}° angle: they are vertically opposite, so they are equal. x = ${a}°.`)
      : par(`El ángulo x y el de ${a}° están juntos sobre una recta: suman 180°. x = 180° − ${a}° = ${180 - a}°.`, `Angle x and the ${a}° angle are together on a straight line: they add up to 180°. x = 180° − ${a}° = ${180 - a}°.`),
  });
}

// ─── 8A. Perímetro, área y unidades ────────────────────────────────────────────

/**
 * Situaciones con sus medidas creíbles (largo y ancho en metros). `borde`: se recorre o se rodea (perímetro); si no,
 * se cubre lo de dentro (área). Ninguna pareja da el mismo número de perímetro que de área.
 */
export const SITUACIONES = Object.freeze([
  { id: 'valla', borde: true, medidas: [[20, 10], [30, 10], [30, 20], [40, 20], [50, 20], [40, 30]],
    es: ['Vas a poner una valla alrededor de un huerto', '¿Cuánta valla necesitas?', 'La valla va por el borde'],
    en: ['You are going to put a fence (valla) around a vegetable garden', 'How much fence do you need?', 'The fence goes round the edge'] },
  { id: 'cinta', borde: true, medidas: [[2, 1], [3, 1], [3, 2], [4, 2]],
    es: ['Vas a coser una cinta por todo el borde de un mantel', '¿Cuánta cinta necesitas?', 'La cinta va por el borde'],
    en: ['You are going to sew a ribbon (cinta) all along the edge of a tablecloth (mantel)', 'How much ribbon do you need?', 'The ribbon goes along the edge'] },
  { id: 'campo', borde: true, medidas: [[100, 50], [100, 60], [100, 70], [90, 50], [90, 60]],
    es: ['Das una vuelta andando por el borde de un campo de fútbol', '¿Cuánto andas?', 'La vuelta se da por el borde'],
    en: ['You walk once round the edge (borde) of a football pitch', 'How far do you walk?', 'You walk along the edge'] },
  { id: 'luces', borde: true, medidas: [[5, 3], [6, 4], [8, 5], [7, 3], [10, 4]],
    es: ['Vas a colgar una tira de luces por todo el borde de una terraza', '¿Cuánto tiene que medir la tira?', 'La tira va por el borde'],
    en: ['You are going to hang a string of lights (tira de luces) all along the edge of a terrace', 'How long must the string be?', 'The string goes along the edge'] },
  { id: 'cesped', borde: false, medidas: [[20, 10], [30, 10], [30, 20], [15, 10], [12, 10]],
    es: ['Vas a poner césped en todo un jardín', '¿Cuánto césped necesitas?', 'El césped cubre lo de dentro'],
    en: ['You are going to lay grass (césped) over a whole garden', 'How much grass do you need?', 'The grass covers the inside'] },
  { id: 'moqueta', borde: false, medidas: [[5, 4], [5, 3], [6, 4], [4, 3]],
    es: ['Vas a cubrir de moqueta todo el suelo de una habitación', '¿Cuánta moqueta necesitas?', 'La moqueta cubre lo de dentro'],
    en: ['You are going to cover the whole floor of a room with carpet (moqueta)', 'How much carpet do you need?', 'The carpet covers the inside'] },
  { id: 'lona', borde: false, medidas: [[8, 4], [10, 5], [9, 4], [10, 4]],
    es: ['Vas a tapar una piscina con una lona del mismo tamaño', '¿Cuánta lona necesitas?', 'La lona cubre lo de dentro'],
    en: ['You are going to cover a swimming pool with a sheet (lona) of the same size', 'How much sheet do you need?', 'The sheet covers the inside'] },
  { id: 'pared', borde: false, medidas: [[5, 3], [4, 3], [7, 3], [8, 3]],
    es: ['Vas a pintar entera una pared sin puertas ni ventanas', '¿Cuánta pared vas a pintar?', 'La pintura cubre lo de dentro'],
    en: ['You are going to paint a whole wall with no doors or windows', 'How much wall are you going to paint?', 'The paint covers the inside'] },
].map(Object.freeze));

function perimetroOArea(rng) {
  const s = rng.elegir(SITUACIONES);
  const rect = par('rectangular', 'rectangular');
  if (rng.azar() < 0.4) {
    const O = {
      pm: par('El perímetro, en metros', 'The perimeter, in metres'), am2: par('El área, en metros cuadrados', 'The area, in square metres'),
      pm2: par('El perímetro, en metros cuadrados', 'The perimeter, in square metres'), am: par('El área, en metros', 'The area, in metres'),
    };
    const noP = [`${s.es[2]}, no lo de dentro`, `${s.en[2]}, not the inside`];
    const noA = [`${s.es[2]}, no va por el borde`, `${s.en[2]}, not the edge`];
    const [porEs, porEn] = s.borde ? noP : noA;
    return pregunta(rng, {
      enunciado: par(`${s.es[0]}. ¿Qué tienes que calcular?`, `${s.en[0]}. What do you have to work out?`),
      buena: s.borde ? O.pm : O.am2,
      falsas: s.borde ? [
        falsa(O.am2, 'perimetro-por-area', `${porEs}: se calcula el perímetro.`, `${porEn}: you work out the perimeter.`),
        falsa(O.pm2, 'unidad-cambiada', 'El perímetro es una longitud: se mide en metros. Los metros cuadrados son para el área.', 'The perimeter is a length: it is measured in metres. Square metres are for area.'),
        falsa(O.am, 'perimetro-por-area', `${porEs}. Además, un área nunca se mide en metros, sino en metros cuadrados.`, `${porEn}. Also, an area is never measured in metres, but in square metres.`),
      ] : [
        falsa(O.pm, 'area-por-perimetro', `${porEs}: se calcula el área.`, `${porEn}: you work out the area.`),
        falsa(O.am, 'unidad-cambiada', 'El área es una superficie: se mide en metros cuadrados. Los metros son para longitudes.', 'The area is a surface: it is measured in square metres. Metres are for lengths.'),
        falsa(O.pm2, 'area-por-perimetro', `${porEs}. Además, un perímetro nunca se mide en metros cuadrados, sino en metros.`, `${porEn}. Also, a perimeter is never measured in square metres, but in metres.`),
      ],
      solucion: s.borde
        ? par(`${s.es[2]}: es una longitud. Se calcula el perímetro, en metros.`, `${s.en[2]}: it is a length. You work out the perimeter, in metres.`)
        : par(`${s.es[2]}: es una superficie. Se calcula el área, en metros cuadrados.`, `${s.en[2]}: it is a surface. You work out the area, in square metres.`),
    });
  }
  const [b, h] = rng.elegir(s.medidas);
  const P = 2 * (b + h), A = b * h;
  const suma = `${b} + ${h} + ${b} + ${h} = ${P}`, prod = `${b} · ${h} = ${A}`;
  return pregunta(rng, {
    enunciado: par(`${s.es[0]} ${rect.es} de ${b} m por ${h} m. ${s.es[1]}`, `${s.en[0]}: it is a rectangle, ${b} m by ${h} m. ${s.en[1]}`),
    buena: s.borde ? `${P} m` : `${A} m²`,
    falsas: s.borde ? [
      falsa(`${A} m²`, 'perimetro-por-area', `Has calculado el área: ${prod}. ${s.es[2]}, así que se suman los cuatro lados.`, `You worked out the area: ${prod}. ${s.en[2]}, so you add the four sides.`),
      falsa(`${b + h} m`, 'medio-perimetro', `Has sumado solo dos lados: ${b} + ${h} = ${b + h}. El rectángulo tiene cuatro.`, `You added only two sides: ${b} + ${h} = ${b + h}. A rectangle has four.`),
      falsa(`${P} m²`, 'unidad-cambiada', `El número está bien, pero un perímetro es una longitud: son ${P} m, no metros cuadrados.`, `The number is right, but a perimeter is a length: it is ${P} m, not square metres.`),
    ] : [
      falsa(`${P} m`, 'area-por-perimetro', `Has calculado el perímetro: ${suma}. ${s.es[2]}, así que se multiplica ${b} · ${h}.`, `You worked out the perimeter: ${suma}. ${s.en[2]}, so you multiply ${b} · ${h}.`),
      falsa(`${A} m`, 'unidad-cambiada', `El número está bien, pero un área se mide en unidades cuadradas: son ${A} m².`, `The number is right, but an area is measured in square units: it is ${A} m².`),
      falsa(`${b + h} m²`, 'sumar-base-y-altura', `Has sumado ${b} + ${h}. Para el área se multiplica: ${prod}.`, `You added ${b} + ${h}. For the area you multiply: ${prod}.`),
    ],
    solucion: s.borde
      ? par(`${s.es[2]}: es el perímetro. Se suman los cuatro lados: ${suma} m.`, `${s.en[2]}: it is the perimeter. You add the four sides: ${suma} m.`)
      : par(`${s.es[2]}: es el área. Se multiplica: ${prod} m².`, `${s.en[2]}: it is the area. You multiply: ${prod} m².`),
  });
}

function areaTriangulo(rng) {
  let b, h;
  do { b = rng.entero(4, 12); h = rng.entero(3, 10); } while (b * h % 2 || b * h > 80 || b * h / 2 === b + h);
  const u = rng.elegir(['cm', 'm']), A = b * h / 2;
  return pregunta(rng, {
    enunciado: par(`Un triángulo tiene ${b} ${u} de base y ${h} ${u} de altura. ¿Cuál es su área?`, `A triangle has a base of ${b} ${u} and a height of ${h} ${u}. What is its area?`),
    buena: `${A} ${u}²`,
    falsas: [
      falsa(`${2 * A} ${u}²`, 'olvidar-entre-dos', `Te falta dividir entre 2: ${b} · ${h} = ${2 * A} es el área del rectángulo, y el triángulo es la mitad.`, `You forgot to divide by 2: ${b} · ${h} = ${2 * A} is the area of the rectangle, and the triangle is half of it.`),
      falsa(`${A} ${u}`, 'unidad-cambiada', `El número está bien, pero un área se mide en unidades cuadradas: ${A} ${u}².`, `The number is right, but an area is measured in square units: ${A} ${u}².`),
      falsa(`${b + h} ${u}²`, 'sumar-base-y-altura', `Has sumado ${b} + ${h}. La base y la altura se multiplican, y después se divide entre 2.`, `You added ${b} + ${h}. You multiply the base and the height, and then divide by 2.`),
    ],
    solucion: par(`El área del triángulo es base por altura entre 2: ${b} · ${h} = ${2 * A}, y ${2 * A} : 2 = ${A}. Son ${A} ${u}².`, `The area of a triangle is base times height divided by 2: ${b} · ${h} = ${2 * A}, and ${2 * A} : 2 = ${A}. It is ${A} ${u}².`),
  });
}

function unidadesSuperficie(rng) {
  const [G, P, k] = rng.elegir([['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['m²', 'cm²', 10000]]);
  const n = rng.entero(2, 9), grande = n * k;
  const doble = k === 10000;
  const N = v => n2(v);
  const linea = par(
    doble ? `De m² a cm² hay dos saltos de 100: 1 m² = 100 dm² = ${N(k).es} cm².` : `Las unidades de superficie van de 100 en 100: 1 ${G} = 100 ${P}.`,
    doble ? `From m² to cm² there are two steps of 100: 1 m² = 100 dm² = ${N(k).en} cm².` : `Units of area go in steps of 100: 1 ${G} = 100 ${P}.`);
  const largo = { 'm²': 'm', 'dm²': 'dm', 'cm²': 'cm' };
  const kLong = doble ? 100 : 10;
  const bajar = rng.azar() < 0.65;
  const f = (v, error, es, en) => falsa(N(v), error, es, en);
  const comoLongitud = par(
    `Has cambiado como si fueran longitudes: 1 ${largo[G]} = ${kLong} ${largo[P]}, pero 1 ${G} = ${N(k).es} ${P}.`,
    `You converted as if they were lengths: 1 ${largo[G]} = ${kLong} ${largo[P]}, but 1 ${G} = ${N(k).en} ${P}.`);
  const mil = par(`Has usado ${N(1000).es}, pero 1 ${G} = ${N(k).es} ${P}: en superficie, cada salto es de 100.`, `You used ${N(1000).en}, but 1 ${G} = ${N(k).en} ${P}: for area, each step is 100.`);
  if (bajar) {
    return pregunta(rng, {
      enunciado: par('¿Qué número falta?', 'Which number is missing?'), cuenta: `${n} ${G} = □ ${P}`,
      buena: N(grande),
      falsas: [
        { texto: N(n * kLong), error: 'superficie-por-diez', porque: comoLongitud },
        { texto: N(n * 1000), error: 'superficie-por-mil', porque: mil },
        doble ? f(n * 10, 'superficie-por-diez', `Has multiplicado por 10, pero 1 m² = ${N(k).es} cm²: son dos saltos de 100.`, `You multiplied by 10, but 1 m² = ${N(k).en} cm²: two steps of 100.`)
          : f(n * 10000, 'un-salto-de-mas', `Has dado dos saltos de 100, y de ${G} a ${P} solo hay uno.`, `You made two steps of 100, but from ${G} to ${P} there is only one.`),
      ],
      solucion: par(`${linea.es} Entonces, ${n} ${G} = ${n} · ${N(k).es} = ${N(grande).es} ${P}.`, `${linea.en} So ${n} ${G} = ${n} · ${N(k).en} = ${N(grande).en} ${P}.`),
    });
  }
  return pregunta(rng, {
    enunciado: par('¿Qué número falta?', 'Which number is missing?'), cuenta: par(`${N(grande).es} ${P} = □ ${G}`, `${N(grande).en} ${P} = □ ${G}`),
    buena: N(n),
    falsas: [
      { texto: N(grande / kLong), error: 'superficie-por-diez', porque: comoLongitud },
      f(grande * 10, 'subir-por-bajar', `Has multiplicado, pero el ${G} es más grande que el ${P}: hacen falta menos, así que se divide.`, `You multiplied, but a ${G} is bigger than a ${P}: you need fewer of them, so you divide.`),
      doble ? f(n * 10, 'superficie-por-mil', `Has dividido entre ${N(1000).es}, pero 1 m² = ${N(k).es} cm²: son dos saltos de 100.`, `You divided by ${N(1000).en}, but 1 m² = ${N(k).en} cm²: two steps of 100.`)
        : f(grande * 100, 'subir-por-bajar', `Has multiplicado por 100, pero el ${G} es más grande que el ${P}: se divide entre 100.`, `You multiplied by 100, but a ${G} is bigger than a ${P}: you divide by 100.`),
    ],
    solucion: par(`${linea.es} Para pasar a ${G} se divide: ${N(grande).es} : ${N(k).es} = ${n}.`, `${linea.en} To change to ${G} you divide: ${N(grande).en} : ${N(k).en} = ${n}.`),
  });
}

// ─── 8A. Pitágoras y la circunferencia ─────────────────────────────────────────

function pitagorasCuenta(rng) {
  const [a, b, c] = rng.elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]);
  const [p, q] = rng.barajar([a, b]);
  const inc = rng.elegir(['a', 'b', 'c', 'c']);
  const hip = inc === 'c';
  // Los dos lados que se ven: los catetos, o la hipotenusa y el otro cateto (primero, el mayor).
  const [x, y] = hip ? [Math.max(a, b), Math.min(a, b)] : [c, inc === 'a' ? q : p];
  const bien = hip ? `${cuad(y)} + ${cuad(x)}` : `${cuad(x)} − ${cuad(y)}`;
  const falsas = hip ? [
    falsa(`${cuad(x)} − ${cuad(y)}`, 'restar-buscando-hipotenusa', `La x está enfrente del ángulo recto: es la hipotenusa, el lado mayor. Los cuadrados se suman.`, `x is opposite the right angle: it is the hypotenuse, the longest side. You add the squares.`),
    falsa(`${y} + ${x}`, 'sumar-sin-cuadrados', `Has sumado los lados sin elevarlos al cuadrado: ${cuad(y)} = ${y * y} y ${cuad(x)} = ${x * x}.`, `You added the sides without squaring them: ${cuad(y)} = ${y * y} and ${cuad(x)} = ${x * x}.`),
    // Con catetos que se llevan 2 (6 y 8), 2 · (a + b) = b² − a²: dos falsas con el mismo valor, y sobra una.
    ...(x - y === 2 ? [] : [falsa(`${y} · 2 + ${x} · 2`, 'doble-por-cuadrado', `Has multiplicado por 2, pero ${cuad(y)} es ${y} · ${y}, no ${y} · 2.`, `You multiplied by 2, but ${cuad(y)} is ${y} · ${y}, not ${y} · 2.`)]),
  ] : [
    falsa(`${cuad(x)} + ${cuad(y)}`, 'sumar-buscando-cateto', `La x toca el ángulo recto: es un cateto, más corto que la hipotenusa (${x}). Por eso se resta.`, `x touches the right angle: it is a leg (cateto), shorter than the hypotenuse (${x}). That is why you subtract.`),
    falsa(`${x} − ${y}`, 'restar-los-lados', `Has restado los lados sin elevarlos al cuadrado: ${cuad(x)} = ${x * x} y ${cuad(y)} = ${y * y}.`, `You subtracted the sides without squaring them: ${cuad(x)} = ${x * x} and ${cuad(y)} = ${y * y}.`),
    falsa(`${x} · 2 − ${y} · 2`, 'doble-por-cuadrado', `Has multiplicado por 2, pero ${cuad(x)} es ${x} · ${x}, no ${x} · 2.`, `You multiplied by 2, but ${cuad(x)} is ${x} · ${x}, not ${x} · 2.`),
  ];
  return pregunta(rng, {
    enunciado: par('En este triángulo rectángulo, ¿qué cuenta da x<sup>2</sup>?', 'In this right-angled triangle, which calculation gives x<sup>2</sup>?'),
    figura: enDos(trianguloRectangulo, { a: p, b: q, c, incognita: inc, giro: rng.elegir([0, 90, 180, 270, 30, 200]), reflejo: rng.azar() < 0.5, anchoMax: 270 }),
    buena: bien, falsas,
    solucion: hip
      ? par(`La x está enfrente del ángulo recto: es la hipotenusa. Su cuadrado es la suma de los cuadrados de los catetos: x<sup>2</sup> = ${bien} = ${c * c}.`, `x is opposite the right angle: it is the hypotenuse. Its square is the sum of the squares of the legs (catetos): x<sup>2</sup> = ${bien} = ${c * c}.`)
      : par(`La x toca el ángulo recto: es un cateto. Al cuadrado de la hipotenusa se le resta el del otro cateto: x<sup>2</sup> = ${bien} = ${x * x - y * y}.`, `x touches the right angle: it is a leg (cateto). From the square of the hypotenuse you subtract the square of the other leg: x<sup>2</sup> = ${bien} = ${x * x - y * y}.`),
  });
}

function pitagorasTerna(rng) {
  const [a, b, c] = rng.elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13], [30, 40, 50]]);
  const [u, es, en] = rng.elegir([['cm', 'centímetros', 'centimetres'], ['m', 'metros', 'metres']]);
  if (rng.azar() < 0.5) {
    return preguntaNumero({
      enunciado: par(`Los catetos de un triángulo rectángulo miden ${a} ${u} y ${b} ${u}. ¿Cuántos ${es} mide la hipotenusa?`, `The legs (catetos) of a right-angled triangle are ${a} ${u} and ${b} ${u}. How many ${en} long is the hypotenuse?`),
      respuesta: c,
      solucion: par(`Se suman los cuadrados de los catetos: ${a * a} + ${b * b} = ${c * c}. Y falta la raíz: √${c * c} = ${c}. La hipotenusa mide ${c} ${u}.`, `Add the squares of the legs: ${a * a} + ${b * b} = ${c * c}. Then take the square root: √${c * c} = ${c}. The hypotenuse is ${c} ${u}.`),
    });
  }
  const [dado, otro] = rng.barajar([a, b]);
  return preguntaNumero({
    enunciado: par(`En un triángulo rectángulo, la hipotenusa mide ${c} ${u} y un cateto, ${dado} ${u}. ¿Cuántos ${es} mide el otro cateto?`, `In a right-angled triangle, the hypotenuse is ${c} ${u} and one leg (cateto) is ${dado} ${u}. How many ${en} long is the other leg?`),
    respuesta: otro,
    solucion: par(`Para un cateto se restan los cuadrados: ${c * c} − ${dado * dado} = ${otro * otro}. Y falta la raíz: √${otro * otro} = ${otro}. El otro cateto mide ${otro} ${u}.`, `For a leg you subtract the squares: ${c * c} − ${dado * dado} = ${otro * otro}. Then take the square root: √${otro * otro} = ${otro}. The other leg is ${otro} ${u}.`),
  });
}

function longitudCircunferencia(rng) {
  const r = rng.elegir([3, 5, 6, 7, 8, 9, 10, 20]), d = 2 * r, u = rng.elegir(['cm', 'm']);
  const conPi = f => par(f('3,14'), f('3.14'));
  const conRadio = rng.azar() < 0.5;
  const area = n => falsa(conPi(p => `${p} · ${cuad(n)}`), 'area-por-longitud', n === r
    ? `Con el radio al cuadrado sale el área del círculo. La longitud del borde es 2 · π · r.`
    : `Elevar al cuadrado es para el área del círculo, y con el radio. La longitud es π por el diámetro.`, n === r
    ? `With the radius squared you get the area of the circle. The length round the edge is 2 · π · r.`
    : `Squaring is for the area of the circle, and with the radius. The circumference is π times the diameter.`);
  const olvida2 = falsa(conPi(p => `${p} · ${r}`), 'olvidar-el-dos', `Has multiplicado π por el radio (${r}). Es π por el diámetro, que es el doble: ${d}.`, `You multiplied π by the radius (${r}). It is π times the diameter, which is double: ${d}.`);
  const diamComoRadio = falsa(conPi(p => `2 · ${p} · ${d}`), 'diametro-como-radio', `Has puesto el diámetro (${d}) donde va el radio (${r}): el 2 ya está en la fórmula.`, `You used the diameter (${d}) where the radius (${r}) goes: the 2 is already in the formula.`);
  const cuenta = conRadio ? conPi(p => `2 · ${p} · ${r}`) : conPi(p => `${p} · ${d}`);
  return pregunta(rng, {
    enunciado: conRadio
      ? par(`Una circunferencia tiene ${r} ${u} de radio. Con π ≈ 3,14, ¿qué cuenta da su longitud?`, `A circle has a radius of ${r} ${u}. With π ≈ 3.14, which calculation gives its circumference (longitud)?`)
      : par(`Una circunferencia tiene ${d} ${u} de diámetro. Con π ≈ 3,14, ¿qué cuenta da su longitud?`, `A circle has a diameter of ${d} ${u}. With π ≈ 3.14, which calculation gives its circumference (longitud)?`),
    buena: cuenta,
    falsas: [area(conRadio ? r : d), olvida2, diamComoRadio],
    solucion: conRadio
      ? par(`La longitud de la circunferencia es 2 · π · r. Con r = ${r} ${u}: ${cuenta.es}.`, `The circumference is 2 · π · r. With r = ${r} ${u}: ${cuenta.en}.`)
      : par(`La longitud de la circunferencia es π por el diámetro (el diámetro ya es 2 · r): ${cuenta.es}.`, `The circumference is π times the diameter (the diameter is already 2 · r): ${cuenta.en}.`),
  });
}

// ─── 8B. Circunferencia, polígonos, triángulos y cuadriláteros ─────────────────

const PARTES = {
  centro: par('Centro', 'Centre'), radio: par('Radio', 'Radius'), diametro: par('Diámetro', 'Diameter'),
  cuerda: par('Cuerda', 'Chord'), arco: par('Arco', 'Arc'),
};
const QUE_ES = {
  centro: par('El centro es un punto, no un segmento.', 'The centre is a point, not a segment.'),
  radio: par('Un radio va del centro a la circunferencia: tiene un extremo en el centro.', 'A radius goes from the centre to the circumference: one of its ends is the centre.'),
  diametro: par('Un diámetro une dos puntos de la circunferencia pasando por el centro.', 'A diameter joins two points of the circumference through the centre.'),
  cuerda: par('Una cuerda es un segmento recto que une dos puntos de la circunferencia.', 'A chord is a straight segment that joins two points of the circumference.'),
  arco: par('Un arco es un trozo de la circunferencia, así que es curvo.', 'An arc is a piece of the circumference, so it is curved.'),
};
const DEFINE = {
  radio: par('¿Cómo se llama el segmento que va del centro a un punto de la circunferencia?', 'What do we call the segment from the centre to a point of the circumference?'),
  diametro: par('¿Cómo se llama el segmento que une dos puntos de la circunferencia pasando por el centro?', 'What do we call the segment that joins two points of the circumference through the centre?'),
  cuerda: par('¿Cómo se llama un segmento que une dos puntos de la circunferencia sin pasar por el centro?', 'What do we call a segment that joins two points of the circumference but does not go through the centre?'),
  arco: par('¿Cómo se llama un trozo de la circunferencia entre dos de sus puntos?', 'What do we call a piece of the circumference between two of its points?'),
};

function elementosCircunferencia(rng) {
  const azar = rng.azar();
  if (azar < 0.35) {
    const r = rng.elegir([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), d = 2 * r, u = rng.elegir(['cm', 'm']);
    if (rng.azar() < 0.5) {
      return pregunta(rng, {
        enunciado: par(`El radio de una circunferencia mide ${r} ${u}. ¿Cuánto mide su diámetro?`, `The radius of a circle is ${r} ${u}. How long is its diameter?`),
        buena: `${d} ${u}`,
        falsas: [
          falsa(`${r * r} ${u}`, 'cuadrado-por-doble', `Has hecho ${r} · ${r} = ${r * r}. El diámetro es el doble del radio: 2 · ${r}.`, `You did ${r} · ${r} = ${r * r}. The diameter is twice the radius: 2 · ${r}.`),
          falsa(`${r} ${u}`, 'mismo-que-el-radio', `Eso es el radio. El diámetro cruza la circunferencia entera: son dos radios.`, `That is the radius. The diameter goes right across the circle: it is two radii.`),
          ...(r % 2 ? [] : [falsa(`${r / 2} ${u}`, 'dividir-en-vez-de-multiplicar', `Has dividido entre 2. El diámetro es más largo que el radio: es el doble.`, `You divided by 2. The diameter is longer than the radius: it is double.`)]),
        ],
        solucion: par(`El diámetro son dos radios: 2 · ${r} = ${d}. Mide ${d} ${u}.`, `The diameter is two radii: 2 · ${r} = ${d}. It is ${d} ${u}.`),
      });
    }
    return pregunta(rng, {
      enunciado: par(`El diámetro de una circunferencia mide ${d} ${u}. ¿Cuánto mide su radio?`, `The diameter of a circle is ${d} ${u}. How long is its radius?`),
      buena: `${r} ${u}`,
      falsas: [
        falsa(`${2 * d} ${u}`, 'multiplicar-en-vez-de-dividir', `Has multiplicado por 2. El radio es más corto que el diámetro: es la mitad.`, `You multiplied by 2. The radius is shorter than the diameter: it is half.`),
        falsa(`${d} ${u}`, 'mismo-que-el-diametro', `Eso es el diámetro. El radio llega solo hasta el centro: es la mitad.`, `That is the diameter. The radius only goes to the centre: it is half.`),
      ],
      solucion: par(`El radio es la mitad del diámetro: ${d} : 2 = ${r}. Mide ${r} ${u}.`, `The radius is half the diameter: ${d} : 2 = ${r}. It is ${r} ${u}.`),
    });
  }
  const e = rng.elegir(['radio', 'diametro', 'cuerda', 'cuerda', 'arco']);
  // Un diámetro también es una cuerda: «cuerda» nunca es falsa con un diámetro.
  const malas = ({ radio: ['diametro', 'cuerda', 'arco'], diametro: ['radio', 'arco', 'centro'], cuerda: ['diametro', 'radio', 'arco'], arco: ['cuerda', 'radio', 'diametro'] })[e];
  const falsas = malas.map(m => ({ texto: PARTES[m], error: `${m}-por-${e}`, porque: e === 'cuerda' && m === 'diametro'
    ? par('Este segmento no pasa por el centro, y el diámetro sí.', 'This segment does not go through the centre, and a diameter does.') : QUE_ES[m] }));
  const solucion = {
    radio: par('Va del centro a un punto de la circunferencia: es un radio.', 'It goes from the centre to a point of the circumference: it is a radius.'),
    diametro: par('Une dos puntos de la circunferencia y pasa por el centro: es un diámetro.', 'It joins two points of the circumference and goes through the centre: it is a diameter.'),
    cuerda: par('Une dos puntos de la circunferencia, pero no pasa por el centro: es una cuerda.', 'It joins two points of the circumference, but it does not go through the centre: it is a chord.'),
    arco: par('Es un trozo de la propia circunferencia, no un segmento recto: es un arco.', 'It is a piece of the circumference itself, not a straight segment: it is an arc.'),
  }[e];
  if (azar < 0.55) return pregunta(rng, { enunciado: DEFINE[e], buena: PARTES[e], falsas, solucion });
  const g = 15 * rng.entero(0, 23);
  return pregunta(rng, {
    enunciado: par('¿Cómo se llama lo que está resaltado en azul?', 'What is the part highlighted in blue called?'),
    figura: enDos(circulo, {
      elementos: ['centro', e], resaltado: e, angulos: { [e]: e === 'arco' ? [g, g + rng.elegir([70, 90, 110])] : g }, distanciaCuerda: rng.elegir([0.5, 0.6, 0.7]), anchoMax: 230,
      alt: par('Circunferencia con su centro marcado y una parte resaltada en azul y más gruesa.', 'A circle with its centre marked and one part highlighted in blue and thicker.'),
    }),
    buena: PARTES[e], falsas, solucion,
  });
}

const RAIZ = {
  5: par('«Penta-» es cinco', '“Penta-” means five'), 6: par('«Hexa-» es seis', '“Hexa-” means six'), 7: par('«Hepta-» es siete', '“Hepta-” means seven'),
  8: par('«Octo-» es ocho, como los brazos de un pulpo', '“Octo-” means eight, like the arms of an octopus'),
  9: par('«Enea-» es nueve', '“Nona-” means nine'), 10: par('«Deca-» es diez, como en «década»', '“Deca-” means ten, like in “decade”'),
};
function poligonos(rng) {
  const n = rng.elegir([5, 6, 6, 7, 7, 8, 8, 9, 10]);
  const es = nombrePoligono(n, 'es'), en = nombrePoligono(n, 'en');
  const [q, qe] = rng.elegir([['¿Cuántos lados tiene', 'How many sides does'], ['¿Cuántos vértices tiene', 'How many vertices (vértices) does'], ['¿Cuántos ángulos tiene', 'How many angles does']]);
  return preguntaNumero({
    enunciado: par(`${q} un ${es}?`, `${qe} ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en} have?`),
    respuesta: n,
    solucion: par(`${RAIZ[n].es}: un ${es} tiene ${n} lados, y otros tantos vértices y ángulos.`, `${RAIZ[n].en}: ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en} has ${n} sides, and the same number of vertices and angles.`),
  });
}

const TRI = {
  equilatero: par('Equilátero', 'Equilateral'), isosceles: par('Isósceles', 'Isosceles'), escaleno: par('Escaleno', 'Scalene'),
  acutangulo: par('Acutángulo', 'Acute-angled'), rectangulo: par('Rectángulo', 'Right-angled'), obtusangulo: par('Obtusángulo', 'Obtuse-angled'),
};
function porLados(rng) {
  const clase = rng.elegir(['isosceles', 'isosceles', 'escaleno', 'escaleno', 'equilatero']);
  let l;
  if (clase === 'equilatero') { const a = rng.entero(4, 12); l = [a, a, a]; }
  else if (clase === 'isosceles') { let a, b; do { a = rng.entero(4, 12); b = rng.entero(3, 12); } while (a === b || b >= 2 * a - 1); l = rng.barajar([a, a, b]); }
  else { do { l = [rng.entero(4, 12), rng.entero(4, 12), rng.entero(4, 12)]; } while (new Set(l).size < 3 || 2 * Math.max(...l) + 1 >= l[0] + l[1] + l[2]); }
  const igual = l.find((x, i) => l.indexOf(x) !== i), otro = l.find(x => x !== igual);
  const falsas = clase === 'isosceles' ? [
    falsa(TRI.equilatero, 'equilatero-por-isosceles', `El equilátero tiene los tres lados iguales, y aquí uno mide ${otro} cm y los otros dos, ${igual} cm.`, `An equilateral triangle has three equal sides, and here one is ${otro} cm and the other two are ${igual} cm.`),
    falsa(TRI.escaleno, 'escaleno-por-isosceles', `El escaleno no tiene lados iguales, y aquí hay dos de ${igual} cm.`, `A scalene triangle has no equal sides, and here there are two of ${igual} cm.`),
  ] : clase === 'escaleno' ? [
    falsa(TRI.isosceles, 'isosceles-por-escaleno', `El isósceles tiene dos lados iguales, y aquí los tres son distintos: ${l.join(', ')}.`, `An isosceles triangle has two equal sides, and here all three are different: ${l.join(', ')}.`),
    falsa(TRI.equilatero, 'equilatero-por-escaleno', `El equilátero tiene los tres lados iguales, y aquí los tres son distintos.`, `An equilateral triangle has three equal sides, and here all three are different.`),
  ] : [
    falsa(TRI.escaleno, 'escaleno-por-equilatero', `El escaleno tiene los tres lados distintos, y aquí los tres miden ${l[0]} cm.`, `A scalene triangle has three different sides, and here all three are ${l[0]} cm.`),
    falsa(TRI.rectangulo, 'rectangulo-por-equilatero', `El rectángulo tiene un ángulo de 90°. Con los tres lados iguales, los tres ángulos miden 60°.`, `A right-angled triangle has a 90° angle. With three equal sides, all three angles are 60°.`),
  ];
  return pregunta(rng, {
    enunciado: par(`Los lados de un triángulo miden ${l[0]} cm, ${l[1]} cm y ${l[2]} cm. Según sus lados, ¿cómo es?`, `The sides of a triangle are ${l[0]} cm, ${l[1]} cm and ${l[2]} cm. What type of triangle is it, by its sides?`),
    buena: TRI[clase], falsas,
    solucion: {
      equilatero: par(`Los tres lados son iguales (${l[0]} cm): es equilátero.`, `All three sides are equal (${l[0]} cm): it is equilateral.`),
      isosceles: par(`Tiene justo dos lados iguales, los de ${igual} cm: es isósceles.`, `It has exactly two equal sides, the ones of ${igual} cm: it is isosceles.`),
      escaleno: par(`Los tres lados son distintos: es un triángulo escaleno.`, `All three sides are different: it is a scalene triangle.`),
    }[clase],
  });
}
function porAngulos(rng) {
  const clase = rng.elegir(['acutangulo', 'rectangulo', 'obtusangulo']);
  let g;
  do {
    const a = clase === 'rectangulo' ? 90 : clase === 'obtusangulo' ? 5 * rng.entero(20, 28) : 5 * rng.entero(12, 16);
    const b = 5 * rng.entero(4, 16);
    g = [a, b, 180 - a - b];
  } while (g[2] < 20 || Math.max(...g) !== g[0]);
  const max = g[0], [m1, m2] = [g[1], g[2]];
  const v = rng.barajar(g);
  const agudos = par(`Sí hay dos ángulos agudos (${m1}° y ${m2}°), pero tienen que serlo los tres, y hay uno de ${max}°.`, `There are two acute angles (${m1}° and ${m2}°), but all three must be acute, and one is ${max}°.`);
  const falsas = {
    acutangulo: [
      falsa(TRI.obtusangulo, 'obtusangulo-por-acutangulo', `El obtusángulo tiene un ángulo de más de 90°, y aquí el mayor mide ${max}°.`, `An obtuse-angled triangle has an angle greater than 90°, and here the biggest is ${max}°.`),
      falsa(TRI.rectangulo, 'rectangulo-por-acutangulo', `El rectángulo tiene un ángulo de 90° justos, y aquí el mayor mide ${max}°.`, `A right-angled triangle has an angle of exactly 90°, and here the biggest is ${max}°.`),
    ],
    rectangulo: [
      { texto: TRI.acutangulo, error: 'acutangulo-por-rectangulo', porque: agudos },
      falsa(TRI.obtusangulo, 'obtusangulo-por-rectangulo', `El obtusángulo tiene un ángulo de más de 90°, y aquí el mayor mide 90° justos: es recto.`, `An obtuse-angled triangle has an angle greater than 90°, and here the biggest is exactly 90°: a right angle.`),
    ],
    obtusangulo: [
      { texto: TRI.acutangulo, error: 'acutangulo-por-obtusangulo', porque: agudos },
      falsa(TRI.rectangulo, 'rectangulo-por-obtusangulo', `El rectángulo tiene un ángulo de 90°, y aquí no hay ninguno: el mayor mide ${max}°.`, `A right-angled triangle has a 90° angle, and there is none here: the biggest is ${max}°.`),
    ],
  }[clase];
  return pregunta(rng, {
    enunciado: par(`Los ángulos de un triángulo miden ${v[0]}°, ${v[1]}° y ${v[2]}°. Según sus ángulos, ¿cómo es?`, `The angles of a triangle are ${v[0]}°, ${v[1]}° and ${v[2]}°. What type of triangle is it, by its angles?`),
    buena: TRI[clase], falsas,
    solucion: {
      acutangulo: par(`Los tres ángulos miden menos de 90° (el mayor, ${max}°): es acutángulo.`, `All three angles are less than 90° (the biggest is ${max}°): it is acute-angled.`),
      rectangulo: par(`Tiene un ángulo de 90°, que es un ángulo recto: es un triángulo rectángulo.`, `It has a 90° angle, which is a right angle: it is a right-angled triangle.`),
      obtusangulo: par(`Tiene un ángulo de ${max}°, que es más de 90° (obtuso): es obtusángulo.`, `It has an angle of ${max}°, which is more than 90° (obtuse): it is obtuse-angled.`),
    }[clase],
  });
}
const triangulos = rng => (rng.azar() < 0.5 ? porLados(rng) : porAngulos(rng));

const CUA = { cuadrado: par('Cuadrado', 'Square'), rectangulo: par('Rectángulo', 'Rectangle'), rombo: par('Rombo', 'Rhombus'), romboide: par('Romboide', 'Rhomboid') };
const faltaLados = (es, en) => par(`${es} tiene los cuatro lados iguales, y aquí hay dos largos y dos cortos.`, `${en} has four equal sides, and here there are two long ones and two short ones.`);
const faltaRectos = (es, en) => par(`${es} tiene los cuatro ángulos rectos, y aquí no hay ninguno.`, `${en} has four right angles, and here there are none.`);
const sobraRectos = par('Un romboide no tiene ángulos rectos, y esta figura tiene cuatro (los cuadraditos).', 'A rhomboid has no right angles, and this shape has four (the little squares).');
const MAS_PRECISO = {
  cuadrado: {
    rectangulo: ['rectangulo-por-cuadrado', par('Es verdad que es un rectángulo, pero hay un nombre más preciso: además tiene los cuatro lados iguales.', 'It is true that it is a rectangle, but there is a more precise name: it also has four equal sides.')],
    rombo: ['rombo-por-cuadrado-girado', par('Es verdad que es un rombo, pero hay un nombre más preciso: además tiene los cuatro ángulos rectos.', 'It is true that it is a rhombus, but there is a more precise name: it also has four right angles.')],
    romboide: ['romboide-por-cuadrado', sobraRectos],
  },
  rectangulo: { cuadrado: ['cuadrado-por-rectangulo', faltaLados('Un cuadrado', 'A square')], rombo: ['rombo-por-rectangulo', faltaLados('Un rombo', 'A rhombus')], romboide: ['romboide-por-rectangulo', sobraRectos] },
  rombo: {
    cuadrado: ['cuadrado-por-rombo', faltaRectos('Un cuadrado', 'A square')], rectangulo: ['rectangulo-por-rombo', faltaRectos('Un rectángulo', 'A rectangle')],
    romboide: ['romboide-por-rombo', par('Un romboide tiene dos lados largos y dos cortos, y aquí los cuatro son iguales (la misma rayita).', 'A rhomboid has two long sides and two short ones, and here all four are equal (the same little mark).')],
  },
  romboide: { cuadrado: ['cuadrado-por-romboide', faltaRectos('Un cuadrado', 'A square')], rectangulo: ['rectangulo-por-romboide', faltaRectos('Un rectángulo', 'A rectangle')], rombo: ['rombo-por-romboide', faltaLados('Un rombo', 'A rhombus')] },
};
const POR_QUE_PRECISO = {
  cuadrado: par('Tiene los cuatro lados iguales y los cuatro ángulos rectos: es un cuadrado, esté como esté colocado.', 'It has four equal sides and four right angles: it is a square, whichever way it is turned.'),
  rectangulo: par('Tiene los cuatro ángulos rectos, pero sus lados no son todos iguales: es un rectángulo.', 'It has four right angles, but its sides are not all equal: it is a rectangle.'),
  rombo: par('Tiene los cuatro lados iguales, pero ningún ángulo recto: es un rombo.', 'It has four equal sides, but no right angles: it is a rhombus.'),
  romboide: par('Sus lados opuestos son paralelos, pero no son los cuatro iguales ni hay ángulos rectos: es un romboide.', 'Its opposite sides are parallel, but the four are not equal and there are no right angles: it is a rhomboid.'),
};
/** Frases de verdadero o falso (definición inclusiva): [verdad, es, en, porqué es, porqué en]. */
const V = true, Fa = false;
const FRASES = [
  [V, 'Todos los cuadrados son rectángulos.', 'All squares are rectangles.', 'Para ser rectángulo basta con tener los cuatro ángulos rectos, y el cuadrado los tiene.', 'To be a rectangle a shape only needs four right angles, and a square has them.'],
  [V, 'Todos los cuadrados son rombos.', 'All squares are rhombuses.', 'Para ser rombo basta con tener los cuatro lados iguales, y el cuadrado los tiene.', 'To be a rhombus a shape only needs four equal sides, and a square has them.'],
  [V, 'Todos los cuadrados son paralelogramos.', 'All squares are parallelograms.', 'Un paralelogramo tiene dos pares de lados paralelos, y el cuadrado los tiene.', 'A parallelogram has two pairs of parallel sides, and a square has them.'],
  [V, 'Todos los rectángulos son paralelogramos.', 'All rectangles are parallelograms.', 'Un paralelogramo tiene dos pares de lados paralelos, y el rectángulo los tiene.', 'A parallelogram has two pairs of parallel sides, and a rectangle has them.'],
  [V, 'Todos los rombos son paralelogramos.', 'All rhombuses are parallelograms.', 'Un paralelogramo tiene dos pares de lados paralelos, y el rombo los tiene.', 'A parallelogram has two pairs of parallel sides, and a rhombus has them.'],
  [V, 'Un trapecio tiene solo un par de lados paralelos.', 'A trapezium has only one pair of parallel sides.', 'Un trapecio tiene un par de lados paralelos (las bases) y los otros dos no lo son. Con dos pares sería un paralelogramo.', 'A trapezium has one pair of parallel sides (the bases) and the other two are not parallel. With two pairs it would be a parallelogram.'],
  [Fa, 'Todos los rectángulos son cuadrados.', 'All rectangles are squares.', 'Un rectángulo puede tener dos lados largos y dos cortos, y un cuadrado tiene los cuatro iguales.', 'A rectangle can have two long sides and two short ones, and a square has four equal sides.'],
  [Fa, 'Todos los rombos son cuadrados.', 'All rhombuses are squares.', 'Un rombo puede no tener ángulos rectos, y un cuadrado tiene los cuatro rectos.', 'A rhombus may have no right angles, and a square has four.'],
  [Fa, 'Todos los rectángulos son rombos.', 'All rectangles are rhombuses.', 'Un rombo tiene los cuatro lados iguales, y un rectángulo puede tener dos largos y dos cortos.', 'A rhombus has four equal sides, and a rectangle can have two long ones and two short ones.'],
  [Fa, 'Todos los rombos son rectángulos.', 'All rhombuses are rectangles.', 'Un rectángulo tiene los cuatro ángulos rectos, y un rombo puede no tener ninguno.', 'A rectangle has four right angles, and a rhombus may have none.'],
  [Fa, 'Todos los paralelogramos son rectángulos.', 'All parallelograms are rectangles.', 'Un romboide es un paralelogramo y no tiene ángulos rectos.', 'A rhomboid is a parallelogram and it has no right angles.'],
  [Fa, 'Si giras un cuadrado, deja de ser un cuadrado.', 'If you turn a square, it stops being a square.', 'Al girarlo no cambian sus lados ni sus ángulos: sigue siendo un cuadrado.', 'When you turn it, its sides and angles do not change: it is still a square.'],
];
function cuadrilateros(rng) {
  if (rng.azar() < 0.45) {
    const v = rng.azar() < 0.5;
    const [, es, en, pes, pen] = rng.elegir(FRASES.filter(f => f[0] === v));
    return verdaderoFalso(rng, {
      enunciado: par(`¿Verdadero o falso? ${es}`, `True or false? ${en}`), verdad: v, error: v ? 'creer-que-no-es-verdadera' : 'creer-que-es-verdadera',
      solucion: par(`${v ? 'Es verdadero' : 'Es falso'}. ${pes}`, `It is ${v ? 'true' : 'false'}. ${pen}`),
    });
  }
  const clase = rng.elegir(['cuadrado', 'cuadrado', 'rectangulo', 'rombo', 'romboide']);
  const [m, giro] = {
    cuadrado: () => [{ lado: 4 }, rng.elegir([0, 45, 45, 20])],
    rectangulo: () => [rng.elegir([{ base: 6, altura: 3 }, { base: 5, altura: 3 }, { base: 7, altura: 4 }]), rng.elegir([0, 90, 30, 60])],
    rombo: () => [rng.elegir([{ D: 8, d: 5 }, { D: 6, d: 4 }, { D: 8, d: 6 }]), rng.elegir([0, 90, 20])],
    romboide: () => [rng.elegir([{ base: 6, altura: 3, desp: 2 }, { base: 7, altura: 3, desp: 2 }, { base: 7, altura: 4, desp: 2 }]), rng.elegir([0, 90, 25])],
  }[clase]();
  return pregunta(rng, {
    enunciado: par('Fíjate en las marcas de la figura. ¿Cuál es su nombre más preciso?', 'Look at the marks on the shape. What is its most precise name?'),
    figura: enDos(paralelogramo, { tipo: clase, ...m, giro, reflejo: clase === 'romboide' && rng.azar() < 0.5, anchoMax: 240 }),
    buena: CUA[clase],
    falsas: Object.entries(MAS_PRECISO[clase]).map(([k, [error, porque]]) => ({ texto: CUA[k], error, porque })),
    solucion: POR_QUE_PRECISO[clase],
  });
}

// ─── 8B. Movimientos y simetría ────────────────────────────────────────────────

const ANCHO = 10, ALTO = 6;
const FIGS = FIGURAS_ASIMETRICAS.filter(f => ['L', 'L-larga', 'bandera', 'gancho', 'banderin'].includes(f.id));
const MOV = { traslacion: par('Una traslación', 'A translation'), giro: par('Un giro', 'A rotation'), simetria: par('Una simetría', 'A reflection') };
const caja = v => [Math.min(...v.map(p => p[0])), Math.max(...v.map(p => p[0])), Math.min(...v.map(p => p[1])), Math.max(...v.map(p => p[1]))];
const cuarto = v => v.map(([x, y]) => [-y, x]);
const llevarA = (v, X, Y) => { const [x, , y] = caja(v); return v.map(p => [p[0] - x + X, p[1] - y + Y]); };

const dentroDe = (v, x, y) => v.reduce((d, [x1, y1], i) => { const [x2, y2] = v[(i + 1) % v.length]; return (y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) ? !d : d; }, false);
/** El centro de un cuadro que está entero dentro de la figura: ahí va su letra, sin pisar los lados. */
function cuadroLibre(v) {
  const [x0, x1, y0, y1] = caja(v);
  for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) {
    if ([[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]].every(([a, b]) => dentroDe(v, x + a, y + b))) return [x + 0.5, y + 0.5];
  }
  throw new Error('figura sin un cuadro entero');
}
/** `movimiento` pone la letra en el centro de los vértices, que en una L cae sobre un lado: se lleva a un cuadro de dentro. */
function dibujarMovimiento({ L, vertices, imagen, ...o }) {
  const r = movimiento({ ...o, vertices, ancho: ANCHO, alto: ALTO, mostrarAyuda: false, rotulos: [L, `${L}′`], anchoMax: 360 });
  const poner = (svg, v, texto) => {
    const [x, y] = cuadroLibre(v);
    return svg.replace(new RegExp(`<text x="[^"]*" y="[^"]*"([^>]*)>${texto}</text>`), `<text x="${x * r.escala}" y="${-y * r.escala}"$1>${texto}</text>`);
  };
  return { svg: poner(poner(r.svg, vertices, L), imagen, `${L}′`) };
}

/** Una figura sin simetría y su movimiento, dentro de la cuadrícula y sin que la imagen pise a la original. */
function montarMovimiento(rng, tipo) {
  for (;;) {
    let v = rng.elegir(FIGS).vertices.map(p => [...p]);
    if (rng.azar() < 0.5) v = v.map(([x, y]) => [-x, y]);
    for (let i = rng.entero(0, 3); i > 0; i--) v = cuarto(v);
    v = llevarA(v, rng.entero(0, ANCHO - 2), rng.entero(0, ALTO - 2));
    let img, datos;
    if (tipo === 'traslacion') {
      const dx = rng.entero(-6, 6), dy = rng.entero(-2, 2);
      datos = { dx, dy }; img = v.map(([x, y]) => [x + dx, y + dy]);
    } else if (tipo === 'simetria') {
      const k = rng.entero(3, 7), alto = rng.azar() < 0.25;
      datos = { eje: alto ? ['horizontal', 3] : ['vertical', k] };
      img = v.map(([x, y]) => (alto ? [x, 6 - y] : [2 * k - x, y]));
    } else {
      // Solo de 90°: un giro de 180° también es una simetría (la central), y «una simetría» no sería falsa.
      const [cx, cy] = rng.elegir(v), angulo = 90, sentido = rng.elegir(['horario', 'antihorario']);
      datos = { centro: [cx, cy], angulo, sentido };
      img = v.map(([x, y]) => (sentido === 'horario' ? [cx + y - cy, cy - x + cx] : [cx - y + cy, cy + x - cx]));
    }
    const A = caja(v), B = caja(img);
    const dentro = [A, B].every(c => c[0] >= 0 && c[1] <= ANCHO && c[2] >= 0 && c[3] <= ALTO);
    const separadas = A[1] <= B[0] || B[1] <= A[0] || A[3] <= B[2] || B[3] <= A[2];
    if (dentro && separadas) return { vertices: v, imagen: img, ...datos };
  }
}

function movimientos(rng) {
  const tipo = rng.elegir(['traslacion', 'giro', 'giro', 'simetria', 'simetria']);
  const L = rng.elegir(['A', 'B', 'C', 'D', 'F', 'G', 'P', 'Q', 'R', 'T']);
  const datos = montarMovimiento(rng, tipo);
  const noTraslacion = {
    giro: par(`En una traslación la figura no cambia de orientación, y ${L}′ está girada.`, `In a translation the shape keeps its orientation, and ${L}′ has been turned.`),
    simetria: par(`En una traslación la figura no se da la vuelta, y ${L}′ está como en un espejo.`, `In a translation the shape is not flipped, and ${L}′ is like a mirror image.`),
  };
  const falsas = {
    traslacion: [
      falsa(MOV.giro, 'giro-por-traslacion', `${L}′ no está girada: sigue en la misma posición, solo que en otro sitio.`, `${L}′ has not been turned: it is the same way up, just in another place.`),
      falsa(MOV.simetria, 'simetria-por-traslacion', `${L}′ no está como en un espejo: mira hacia el mismo lado que ${L}.`, `${L}′ is not like a mirror image: it faces the same way as ${L}.`),
    ],
    giro: [
      falsa(MOV.simetria, 'simetria-por-giro', `En una simetría la figura queda como en un espejo. Aquí basta con girar ${L}, sin darle la vuelta, para ponerla como ${L}′.`, `A reflection gives a mirror image. Here you only need to turn ${L}, without flipping it, to make it look like ${L}′.`),
      { texto: MOV.traslacion, error: 'traslacion-por-giro', porque: noTraslacion.giro },
    ],
    simetria: [
      { texto: MOV.traslacion, error: 'traslacion-por-simetria', porque: noTraslacion.simetria },
      falsa(MOV.giro, 'giro-por-simetria', `Por mucho que gires ${L}, no se pone como ${L}′: hay que darle la vuelta, como en un espejo.`, `However you turn ${L}, it never looks like ${L}′: you have to flip it, like in a mirror.`),
    ],
  }[tipo];
  return pregunta(rng, {
    enunciado: par(`¿Qué movimiento lleva la figura ${L} a la figura ${L}′ (la de trazos)?`, `Which transformation takes shape ${L} to shape ${L}′ (the dashed one)?`),
    figura: enDos(dibujarMovimiento, { tipo, L, ...datos }),
    buena: MOV[tipo], falsas,
    solucion: {
      traslacion: par(`${L}′ es ${L} movida de sitio, sin girarla ni darle la vuelta: es una traslación.`, `${L}′ is ${L} moved to another place, without turning or flipping it: it is a translation.`),
      giro: par(`${L}′ es ${L} girada 90° alrededor de un punto, sin darle la vuelta: es un giro.`, `${L}′ is ${L} turned 90° about a point, without flipping it: it is a rotation.`),
      simetria: par(`${L}′ es como ${L} vista en un espejo: se le ha dado la vuelta. Es una simetría.`, `${L}′ is like ${L} seen in a mirror: it has been flipped. It is a reflection.`),
    }[tipo],
  });
}

const f1 = (n, error, es, en) => ({ texto: String(n), error, porque: par(es, en) });
const soloVertical = f1(1, 'contar-solo-uno', 'Ese es solo uno: prueba a doblar la figura también en otras direcciones.', 'That is only one: try folding the shape in other directions too.');
const ningunoSiHay = f1(0, 'no-ver-los-ejes', 'Sí se puede doblar por la mitad y que las dos partes coincidan.', 'You can fold it in half so that the two parts match.');
const dobles = n => f1(2 * n, 'contar-cada-eje-dos-veces', `Has contado cada eje dos veces: un eje cruza la figura entera, de lado a lado. Son ${n}.`, `You counted each line twice: a line of symmetry goes right across the shape. There are ${n}.`);
const EJES = [
  { es: 'este rectángulo', en: 'this rectangle', n: 2, dib: rng => ({ vertices: rng.elegir([[[0, 0], [6, 0], [6, 3], [0, 3]], [[0, 0], [5, 0], [5, 3], [0, 3]], [[0, 0], [3, 0], [3, 5], [0, 5]]]) }), veces: 2,
    falsas: [f1(4, 'contar-diagonales-rectangulo', 'Has contado también las diagonales. Al doblar un rectángulo por la diagonal, las dos partes no coinciden.', 'You also counted the diagonals. If you fold a rectangle along a diagonal, the two parts do not match.'), soloVertical, ningunoSiHay],
    sol: par('El rectángulo se puede doblar por la mitad a lo largo y a lo ancho: tiene 2 ejes. Las diagonales no lo son.', 'You can fold a rectangle in half lengthways and widthways: it has 2 lines of symmetry. The diagonals are not.') },
  { es: 'este cuadrado', en: 'this square', n: 4, dib: () => ({ vertices: [[0, 0], [4, 0], [4, 4], [0, 4]] }), veces: 2,
    falsas: [f1(2, 'olvidar-diagonales-cuadrado', 'Te faltan las dos diagonales: al doblar un cuadrado por la diagonal, las dos partes sí coinciden.', 'You missed the two diagonals: if you fold a square along a diagonal, the two parts do match.'), soloVertical, dobles(4)],
    sol: par('El cuadrado tiene 4 ejes: el vertical, el horizontal y las dos diagonales.', 'A square has 4 lines of symmetry: the vertical one, the horizontal one and the two diagonals.') },
  { es: 'este rombo', en: 'this rhombus', n: 2, dib: rng => ({ vertices: rng.elegir([[[3, 0], [0, 2], [-3, 0], [0, -2]], [[2, 0], [0, 3], [-2, 0], [0, -3]]]) }),
    falsas: [f1(4, 'contar-ejes-del-cuadrado', 'El cuadrado tiene 4, pero este rombo solo se puede doblar por sus dos diagonales.', 'A square has 4, but you can only fold this rhombus along its two diagonals.'), soloVertical, ningunoSiHay],
    sol: par('Este rombo se puede doblar por sus dos diagonales: tiene 2 ejes.', 'You can fold this rhombus along its two diagonals: it has 2 lines of symmetry.') },
  { es: 'este romboide', en: 'this rhomboid', n: 0, dib: rng => ({ vertices: rng.elegir([[[0, 0], [5, 0], [7, 3], [2, 3]], [[2, 0], [7, 0], [5, 3], [0, 3]]]) }), veces: 2,
    falsas: [f1(2, 'ejes-en-el-romboide', 'Al doblarlo por una diagonal o por la mitad, las dos partes no coinciden: un lado se sale.', 'If you fold it along a diagonal or in half, the two parts do not match: one side sticks out.'),
      f1(1, 'ejes-en-el-romboide', 'Lo dobles por donde lo dobles, las dos partes no coinciden.', 'Wherever you fold it, the two parts do not match.'),
      f1(4, 'lados-por-ejes', 'Has contado los lados. Lo dobles por donde lo dobles, las dos partes no coinciden.', 'You counted the sides. Wherever you fold it, the two parts do not match.')],
    sol: par('El romboide no tiene ningún eje: lo dobles por donde lo dobles, las dos partes no coinciden.', 'A rhomboid has no lines of symmetry: wherever you fold it, the two parts do not match.') },
  { es: 'este triángulo equilátero', en: 'this equilateral triangle', n: 3, dib: () => ({ regular: 3, marcas: true }),
    falsas: [soloVertical, dobles(3), ningunoSiHay],
    sol: par('El triángulo equilátero tiene 3 ejes: uno por cada vértice, hasta la mitad del lado de enfrente.', 'An equilateral triangle has 3 lines of symmetry: one through each vertex, to the middle of the opposite side.') },
  { es: 'este triángulo isósceles', en: 'this isosceles triangle', n: 1, dib: rng => ({ vertices: rng.elegir([[[0, 0], [4, 0], [2, 5]], [[0, 0], [6, 0], [3, 3]], [[0, 0], [0, 4], [5, 2]]]) }),
    falsas: [f1(3, 'lados-por-ejes', 'Tres ejes tiene el equilátero. Este solo tiene dos lados iguales, así que solo hay un eje.', 'The equilateral triangle has three. This one has only two equal sides, so there is only one line.'),
      f1(2, 'contar-lados-iguales', 'Dos son los lados iguales. El eje es uno: el que pasa entre ellos.', 'Two is the number of equal sides. There is one line of symmetry: the one between them.'), ningunoSiHay],
    sol: par('El isósceles solo se puede doblar entre sus dos lados iguales: tiene 1 eje.', 'You can only fold an isosceles triangle between its two equal sides: it has 1 line of symmetry.') },
  ...[[5, 'pentágono', 'pentagon'], [6, 'hexágono', 'hexagon']].map(([n, es, en]) => ({ es: `este ${es} regular`, en: `this regular ${en}`, n, dib: () => ({ regular: n, marcas: true }),
    falsas: [soloVertical, dobles(n), n % 2 ? ningunoSiHay : f1(3, 'la-mitad', 'Hay 3 ejes por los vértices y otros 3 por la mitad de los lados: te falta un grupo.', 'There are 3 lines through the vertices and another 3 through the middle of the sides: you missed one group.')],
    sol: par(`Un polígono regular tiene tantos ejes como lados: el ${es} regular tiene ${n}.`, `A regular polygon has as many lines of symmetry as sides: a regular ${en} has ${n}.`) })),
  ...['A', 'T', 'M', 'E', 'C', 'D'].map(le => ({ es: `esta letra ${le}`, en: `this letter ${le}`, n: 1, letra: le, veces: 0.35,
    falsas: [f1(2, 'eje-de-mas', 'Hay un eje de más: por una de las dos direcciones, las dos partes no coinciden.', 'There is one too many: in one of the two directions, the two parts do not match.'), ningunoSiHay],
    sol: 'AMT'.includes(le) ? par(`La letra ${le} solo se puede doblar por una recta vertical: tiene 1 eje.`, `You can only fold the letter ${le} along a vertical line: it has 1 line of symmetry.`)
      : par(`La letra ${le} solo se puede doblar por una recta horizontal: tiene 1 eje.`, `You can only fold the letter ${le} along a horizontal line: it has 1 line of symmetry.`) })),
  ...['H', 'I', 'X'].map(le => ({ es: `esta letra ${le}`, en: `this letter ${le}`, n: 2, letra: le, veces: 0.35,
    falsas: [soloVertical, ningunoSiHay, f1(4, 'contar-ejes-del-cuadrado', 'Solo valen el vertical y el horizontal: por una recta inclinada, las dos partes no coinciden.', 'Only the vertical and horizontal lines work: along a slanted line, the two parts do not match.')],
    sol: par(`La letra ${le} se puede doblar por una recta vertical y por una horizontal: tiene 2 ejes.`, `You can fold the letter ${le} along a vertical line and along a horizontal one: it has 2 lines of symmetry.`) })),
  ...['S', 'N', 'Z'].map(le => ({ es: `esta letra ${le}`, en: `this letter ${le}`, n: 0, letra: le, veces: 0.35,
    falsas: [f1(2, 'giro-por-eje', `Si giras la ${le} media vuelta queda igual, pero al doblarla las dos partes no coinciden: no tiene ejes.`, `If you turn the ${le} half a turn it looks the same, but when you fold it the two parts do not match: it has no lines of symmetry.`),
      f1(1, 'giro-por-eje', `Al doblar la ${le} por la mitad, las dos partes no coinciden.`, `If you fold the ${le} in half, the two parts do not match.`)],
    sol: par(`La letra ${le} no se puede doblar por ningún sitio de forma que las dos partes coincidan: no tiene ningún eje.`, `Wherever you fold the ${le}, the two parts do not match: it has no lines of symmetry.`) })),
];
function ejesSimetria(rng) {
  let k = rng.azar() * EJES.reduce((s, e) => s + (e.veces ?? 1), 0);
  const e = EJES.find(x => (k -= x.veces ?? 1) < 0) ?? EJES[0];
  return pregunta(rng, {
    enunciado: par(`¿Cuántos ejes de simetría tiene ${e.es}?`, `How many lines of symmetry does ${e.en} have?`),
    figura: e.letra ? enDos(letra, { le: e.letra, anchoMax: 130 }) : enDos(figuraEjes, { ...e.dib(rng), esperado: e.n, anchoMax: 220 }),
    buena: String(e.n), falsas: e.falsas, solucion: e.sol,
  });
}

export const PREGUNTAS = [
  { id: 'u8-angulo-triangulo', destreza: 'U8-1C-08', peso: 2, generar: anguloTriangulo },
  { id: 'u8-angulos-relacionados', destreza: 'U8-1C-07', peso: 1, generar: angulosRelacionados },
  { id: 'u8-perimetro-o-area', destreza: 'U8-2A-03', peso: 3, generar: perimetroOArea },
  { id: 'u8-area-triangulo', destreza: 'U8-2C-07', peso: 3, generar: areaTriangulo },
  { id: 'u8-unidades-superficie', destreza: 'U8-2C-02', peso: 3, generar: unidadesSuperficie },
  { id: 'u8-pitagoras-cuenta', destreza: 'U8-3C-06', peso: 3, generar: pitagorasCuenta },
  { id: 'u8-pitagoras-terna', destreza: 'U8-3C-02', peso: 1, generar: pitagorasTerna },
  { id: 'u8-longitud-circunferencia', destreza: 'U8-1C-11', peso: 2, generar: longitudCircunferencia },
  { id: 'u8-elementos-circunferencia', destreza: 'U8-5C-01', peso: 2, generar: elementosCircunferencia },
  { id: 'u8-poligonos', destreza: 'U8-4C-01', peso: 1, generar: poligonos },
  { id: 'u8-triangulos', destreza: 'U8-4C-06', peso: 2, generar: triangulos },
  { id: 'u8-cuadrilateros', destreza: 'U8-4C-12', peso: 3, generar: cuadrilateros },
  { id: 'u8-movimientos', destreza: 'U8-5C-11', peso: 3, generar: movimientos },
  { id: 'u8-ejes-simetria', destreza: 'U8-6C-03', peso: 3, generar: ejesSimetria },
];
