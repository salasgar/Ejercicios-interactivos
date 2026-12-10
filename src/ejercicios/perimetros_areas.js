// Perímetros y áreas de la unidad 8 (Geometry): rectángulo, cuadrado, triángulo, circunferencia y
// círculo (con π ≈ 3,14), ¿perímetro o área?, cambio de unidad de superficie y hectárea.
// Cada subtipo declara las destrezas del inventario de la unidad 8 que cubre (`items`), como en
// proporcionalidad.js. Todo es entero: las medidas, en unidades; los resultados, en centésimas
// (π = 314/100), y cada opción lleva su valor CON su unidad (40 m y 40 m² son opciones distintas).
// Los contextos y sus cotas de realismo están en contextos_geometria.js.

import { construirOpciones, conReintentos, erroresDe, mcd } from './index.js';
import {
  RECTANGULOS, CUADRADOS, TRIANGULOS, CIRCULOS, PERIMETRO_O_AREA, TERRENOS, PI_CENT,
  dec, conUnidad, entTexto, decEs, decEn,
} from './contextos_geometria.js';

const e = (id, es, en) => [id, { concepto: 'perimetros_areas', es, en }];
export const errores = Object.fromEntries([
  e('confunde_perimetro_area', 'Has calculado la otra magnitud: el perímetro es la longitud del contorno y el área es la superficie de dentro. Revisa qué te piden.', 'You worked out the other quantity: the perimeter is the length around the edge and the area is the surface inside. Check which one you are asked for.'),
  e('pone_unidad_de_superficie', 'El número está bien, pero una longitud (perímetro, circunferencia) se mide en m o cm, no en unidades al cuadrado.', 'The number is right, but a length (perimeter, circumference) is measured in m or cm, not in squared units.'),
  e('pone_unidad_de_longitud', 'El número está bien, pero una superficie (un área) se mide en m² o cm², con la unidad al cuadrado.', 'The number is right, but a surface (an area) is measured in m² or cm², with the unit squared.'),
  e('cuenta_solo_dos_lados', 'El perímetro es la suma de todos los lados de la figura, no solo de dos.', 'The perimeter is the sum of all the sides of the shape, not just two.'),
  e('olvida_un_lado', 'Al rodear la figura hay que sumar los cuatro lados: has sumado solo tres.', 'Going round the shape you have to add all four sides: you added only three.'),
  e('suma_en_vez_de_multiplicar', 'El área se calcula multiplicando, no sumando las medidas.', 'The area is found by multiplying, not by adding the measurements.'),
  e('multiplica_por_dos_en_vez_de_elevar', 'Elevar un número al cuadrado es multiplicarlo por sí mismo, no por 2.', 'Squaring a number means multiplying it by itself, not by 2.'),
  e('olvida_dividir_entre_dos', 'El área del triángulo es base por altura, dividido entre 2: te falta esa división.', 'The area of a triangle is base times height, divided by 2: you are missing that division.'),
  e('usa_diametro_como_radio', 'Has usado el diámetro (el doble del radio) como si fuera el radio.', 'You used the diameter (double the radius) as if it were the radius.'),
  e('olvida_multiplicar_por_dos', 'La longitud de la circunferencia es 2 por π por el radio: te falta multiplicar por 2.', 'The circumference is 2 times π times the radius: you are missing the multiplication by 2.'),
  e('no_eleva_al_cuadrado', 'El área del círculo es π por el radio al cuadrado, no π por el radio.', 'The area of a circle is π times the radius squared, not π times the radius.'),
  e('de_diez_en_diez', 'En las unidades de superficie se va de 100 en 100, no de 10 en 10: cada una es un cuadrado de 10 por 10 de la siguiente más pequeña.', 'With units of area you go up and down by 100, not by 10: each one is a square of 10 by 10 of the next smaller one.'),
  e('se_pasa_de_ceros', 'Revisa los ceros: entre dos unidades consecutivas hay que multiplicar o dividir por 100 (y por 10 000 si se salta una), ni más ni menos.', 'Check the zeros: between two neighbouring units you multiply or divide by 100 (and by 10 000 if you skip one), no more and no less.'),
  e('hecto_como_100', 'Una hectárea son 10 000 m² (un cuadrado de 100 m por 100 m), no 100 m².', 'A hectare is 10 000 m² (a square of 100 m by 100 m), not 100 m².'),
  e('cambia_el_sentido', 'Al pasar a una unidad más pequeña se multiplica y a una más grande se divide: lo has hecho al revés.', 'Going to a smaller unit you multiply and to a bigger one you divide: you did it the other way round.'),
]);
const E = erroresDe(errores);

const formas = ['perimetro_rectangulo', 'area_rectangulo'];
export const preguntas = {
  ...Object.fromEntries(RECTANGULOS.flatMap(c => [
    [`perimetro_rectangulo_${c.id}`, { es: c.per_es, en: c.per_en }],
    [`area_rectangulo_${c.id}`, { es: c.area_es, en: c.area_en }],
  ])),
  ...Object.fromEntries(CUADRADOS.flatMap(c => [
    [`perimetro_cuadrado_${c.id}`, { es: c.per_es, en: c.per_en }],
    [`area_cuadrado_${c.id}`, { es: c.area_es, en: c.area_en }],
  ])),
  ...Object.fromEntries(TRIANGULOS.map(c => [`area_triangulo_${c.id}`, { es: c.es, en: c.en }])),
  ...Object.fromEntries(CIRCULOS.flatMap(c => [
    ...(c.long_es ? [[`longitud_circunferencia_${c.id}`, { es: c.long_es, en: c.long_en }]] : []),
    ...(c.area_es ? [[`area_circulo_${c.id}`, { es: c.area_es, en: c.area_en }]] : []),
  ])),
  ...Object.fromEntries(PERIMETRO_O_AREA.map(c => [`perimetro_o_area_${c.id}`, { es: c.es, en: c.en }])),
  cambio_superficie: { es: '¿Cuántos {a} son {n} {de}?', en: 'How many {a} are there in {n} {de}?' },
  ...Object.fromEntries(TERRENOS.flatMap(c => [
    [`hectarea_a_metros_${c.id}`, { es: c.es_ha, en: c.en_ha }],
    [`metros_a_hectarea_${c.id}`, { es: c.es_m, en: c.en_m }],
  ])),
};
void formas;

// Notas de los pasos de la solución (sin números: los números van en el paso).
export const notas = {
  formula_perimetro_cuadrado: { es: 'El perímetro del cuadrado es 4 veces el lado.', en: 'The perimeter of a square is 4 times the side.' },
  formula_area_cuadrado: { es: 'El área del cuadrado es el lado al cuadrado, y se mide en unidades cuadradas.', en: 'The area of a square is the side squared, and it is measured in square units.' },
  formula_perimetro_rectangulo: { es: 'El perímetro del rectángulo es 2 por la suma de la base y la altura.', en: 'The perimeter of a rectangle is 2 times the sum of the base and the height.' },
  formula_area_rectangulo: { es: 'El área del rectángulo es la base por la altura, en unidades cuadradas.', en: 'The area of a rectangle is the base times the height, in square units.' },
  formula_area_triangulo: { es: 'El área del triángulo es la base por la altura, dividido entre 2.', en: 'The area of a triangle is the base times the height, divided by 2.' },
  formula_longitud_circunferencia: { es: 'La longitud de la circunferencia es 2 por π por el radio (π ≈ 3,14).', en: 'The circumference is 2 times π times the radius (π ≈ 3.14).' },
  formula_area_circulo: { es: 'El área del círculo es π por el radio al cuadrado (π ≈ 3,14), en unidades cuadradas.', en: 'The area of a circle is π times the radius squared (π ≈ 3.14), in square units.' },
  pide_longitud: { es: 'Piden una longitud (el contorno): es un perímetro y va en metros o centímetros.', en: 'It asks for a length (the edge): it is a perimeter and goes in metres or centimetres.' },
  pide_superficie: { es: 'Piden una superficie (lo de dentro): es un área y va en unidades cuadradas.', en: 'It asks for a surface (the inside): it is an area and goes in square units.' },
  superficie_de_cien_en_cien: { es: 'En las unidades de superficie hay que multiplicar o dividir por 100 por cada escalón.', en: 'With units of area you multiply or divide by 100 for each step.' },
  hectarea_diez_mil: { es: 'Una hectárea son 10 000 m².', en: 'One hectare is 10 000 m².' },
};

// --- Utilidades --------------------------------------------------------------------------------
const paso = (t, nota = null, calculo = null) => ({ tex: t, nota, calculo });
const mal = (t, calculo = null) => ({ tex: t, mal: true, calculo });
const n = x => dec(x * 100);
const entero = (rng, [min, max]) => rng.entero(min, max);
/** Una opción con su valor (centésimas), su unidad y su dimensión: la clave las junta. */
const op = (c, u, d, error, pasos) => ({ tex: conUnidad(c, u, d), clave: `${c}|${u}|${d}`, error, pasos });
const pool = (rng, lista) => rng.barajar(lista.filter(Boolean));
/** Un paso erróneo que termina en la opción. */
const fallo = (calculo, o) => [mal(`${calculo} = ${o.tex}`)];

function perimetroRectangulo(rng) {
  const c = rng.elegir(RECTANGULOS);
  const b = entero(rng, c.b), h = entero(rng, c.h);
  if (b === h) return null;
  const per = 2 * (b + h), area = b * h;
  const correcta = op(per * 100, c.u, 1);
  const dist = (v, d, err, calculo, extra = []) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = [...extra, ...fallo(calculo, o)]; return o; };
  return {
    texto: { clave: `perimetro_rectangulo_${c.id}`, params: { b, h } },
    enunciado: '',
    correcta,
    solucion: [paso(`2 \\cdot (${n(b)} + ${n(h)}) = 2 \\cdot ${n(b + h)} = ${correcta.tex}`, 'formula_perimetro_rectangulo')],
    distractores: pool(rng, [
      dist(area, 2, 'confunde_perimetro_area', `${n(b)} \\cdot ${n(h)}`),
      dist(per, 2, 'pone_unidad_de_superficie', `2 \\cdot (${n(b)} + ${n(h)})`),
      dist(b + h, 1, 'cuenta_solo_dos_lados', `${n(b)} + ${n(h)}`),
      dist(2 * b + h, 1, 'olvida_un_lado', `${n(b)} + ${n(b)} + ${n(h)}`),
    ]),
  };
}

function areaRectangulo(rng) {
  const c = rng.elegir(RECTANGULOS);
  const b = entero(rng, c.b), h = entero(rng, c.h);
  if (b === h) return null;
  const per = 2 * (b + h), area = b * h;
  const correcta = op(area * 100, c.u, 2);
  const dist = (v, d, err, calculo) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  return {
    texto: { clave: `area_rectangulo_${c.id}`, params: { b, h } },
    enunciado: '',
    correcta,
    solucion: [paso(`${n(b)} \\cdot ${n(h)} = ${correcta.tex}`, 'formula_area_rectangulo')],
    distractores: pool(rng, [
      dist(per, 1, 'confunde_perimetro_area', `2 \\cdot (${n(b)} + ${n(h)})`),
      dist(area, 1, 'pone_unidad_de_longitud', `${n(b)} \\cdot ${n(h)}`),
      dist(b + h, 2, 'suma_en_vez_de_multiplicar', `${n(b)} + ${n(h)}`),
      dist(per, 2, 'confunde_perimetro_area', `2 \\cdot (${n(b)} + ${n(h)})`),
    ]),
  };
}

function perimetroCuadrado(rng) {
  const c = rng.elegir(CUADRADOS);
  const l = entero(rng, c.l);
  const correcta = op(4 * l * 100, c.u, 1);
  const dist = (v, d, err, calculo) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  return {
    texto: { clave: `perimetro_cuadrado_${c.id}`, params: { l } },
    enunciado: '',
    correcta,
    solucion: [paso(`4 \\cdot ${n(l)} = ${correcta.tex}`, 'formula_perimetro_cuadrado')],
    distractores: pool(rng, [
      dist(l * l, 2, 'confunde_perimetro_area', `${n(l)} \\cdot ${n(l)}`),
      dist(4 * l, 2, 'pone_unidad_de_superficie', `4 \\cdot ${n(l)}`),
      dist(2 * l, 1, 'cuenta_solo_dos_lados', `${n(l)} + ${n(l)}`),
      dist(3 * l, 1, 'olvida_un_lado', `3 \\cdot ${n(l)}`),
    ]),
  };
}

function areaCuadrado(rng) {
  const c = rng.elegir(CUADRADOS);
  const l = entero(rng, c.l);
  const correcta = op(l * l * 100, c.u, 2);
  const dist = (v, d, err, calculo) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  return {
    texto: { clave: `area_cuadrado_${c.id}`, params: { l } },
    enunciado: '',
    correcta,
    solucion: [paso(`${n(l)} \\cdot ${n(l)} = ${correcta.tex}`, 'formula_area_cuadrado')],
    distractores: pool(rng, [
      dist(4 * l, 1, 'confunde_perimetro_area', `4 \\cdot ${n(l)}`),
      dist(l * l, 1, 'pone_unidad_de_longitud', `${n(l)} \\cdot ${n(l)}`),
      dist(2 * l, 2, 'multiplica_por_dos_en_vez_de_elevar', `${n(l)} \\cdot 2`),
      dist(4 * l, 2, 'confunde_perimetro_area', `4 \\cdot ${n(l)}`),
    ]),
  };
}

function areaTriangulo(rng) {
  const c = rng.elegir(TRIANGULOS);
  const b = entero(rng, c.b), h = entero(rng, c.h);
  if ((b * h) % 2 !== 0) return null;
  const area = (b * h) / 2;
  const correcta = op(area * 100, c.u, 2);
  const dist = (v, d, err, calculo) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  return {
    texto: { clave: `area_triangulo_${c.id}`, params: { b, h } },
    enunciado: '',
    correcta,
    solucion: [paso(`${n(b)} \\cdot ${n(h)} \\div 2 = ${n(b * h)} \\div 2 = ${correcta.tex}`, 'formula_area_triangulo')],
    distractores: pool(rng, [
      dist(b * h, 2, 'olvida_dividir_entre_dos', `${n(b)} \\cdot ${n(h)}`),
      dist(b + h, 2, 'suma_en_vez_de_multiplicar', `${n(b)} + ${n(h)}`),
      dist(area, 1, 'pone_unidad_de_longitud', `${n(b)} \\cdot ${n(h)} \\div 2`),
      dist(b * h, 1, 'olvida_dividir_entre_dos', `${n(b)} \\cdot ${n(h)}`),
    ]),
  };
}

const circulos = pide => rng => {
  const c = rng.elegir(CIRCULOS.filter(x => x.pide.includes(pide)));
  const r = entero(rng, c.r);
  const pi = dec(PI_CENT);
  const long = 2 * PI_CENT * r, area = PI_CENT * r * r;
  const dist = (v, d, err, calculo) => { const o = op(v, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  if (pide === 'long') {
    const correcta = op(long, c.u, 1);
    return {
      texto: { clave: `longitud_circunferencia_${c.id}`, params: { r } },
      enunciado: '',
      correcta,
      solucion: [paso(`2 \\cdot ${pi} \\cdot ${n(r)} = ${correcta.tex}`, 'formula_longitud_circunferencia')],
      distractores: pool(rng, [
        dist(area, 2, 'confunde_perimetro_area', `${pi} \\cdot ${n(r)}^{2}`),
        dist(2 * PI_CENT * 2 * r, 1, 'usa_diametro_como_radio', `2 \\cdot ${pi} \\cdot ${n(2 * r)}`),
        dist(PI_CENT * r, 1, 'olvida_multiplicar_por_dos', `${pi} \\cdot ${n(r)}`),
        dist(long, 2, 'pone_unidad_de_superficie', `2 \\cdot ${pi} \\cdot ${n(r)}`),
      ]),
    };
  }
  const correcta = op(area, c.u, 2);
  return {
    texto: { clave: `area_circulo_${c.id}`, params: { r } },
    enunciado: '',
    correcta,
    solucion: [paso(`${pi} \\cdot ${n(r)}^{2} = ${pi} \\cdot ${n(r * r)} = ${correcta.tex}`, 'formula_area_circulo')],
    distractores: pool(rng, [
      dist(long, 1, 'confunde_perimetro_area', `2 \\cdot ${pi} \\cdot ${n(r)}`),
      dist(PI_CENT * 4 * r * r, 2, 'usa_diametro_como_radio', `${pi} \\cdot ${n(2 * r)}^{2}`),
      dist(PI_CENT * r, 2, 'no_eleva_al_cuadrado', `${pi} \\cdot ${n(r)}`),
      dist(2 * PI_CENT * r, 2, 'multiplica_por_dos_en_vez_de_elevar', `${pi} \\cdot ${n(r)} \\cdot 2`),
      dist(area, 1, 'pone_unidad_de_longitud', `${pi} \\cdot ${n(r)}^{2}`),
    ]),
  };
};

function perimetroOArea(rng) {
  const c = rng.elegir(PERIMETRO_O_AREA);
  const b = entero(rng, c.b), h = entero(rng, c.h);
  if (b === h) return null;
  const per = 2 * (b + h), area = b * h;
  const pidePer = c.pide === 'per';
  const buena = pidePer ? per : area, otra = pidePer ? area : per;
  const dBuena = pidePer ? 1 : 2, dOtra = pidePer ? 2 : 1;
  const correcta = op(buena * 100, c.u, dBuena);
  const calc = pidePer ? `2 \\cdot (${n(b)} + ${n(h)})` : `${n(b)} \\cdot ${n(h)}`;
  const calcOtra = pidePer ? `${n(b)} \\cdot ${n(h)}` : `2 \\cdot (${n(b)} + ${n(h)})`;
  const dist = (v, d, err, calculo) => { const o = op(v * 100, c.u, d, E(err)); o.pasos = fallo(calculo, o); return o; };
  return {
    texto: { clave: `perimetro_o_area_${c.id}`, params: { b, h } },
    enunciado: '',
    correcta,
    solucion: [
      paso(`${pidePer ? '\\text{P}' : '\\text{A}'}`, pidePer ? 'pide_longitud' : 'pide_superficie'),
      paso(`${calc} = ${correcta.tex}`, pidePer ? 'formula_perimetro_rectangulo' : 'formula_area_rectangulo'),
    ],
    distractores: pool(rng, [
      dist(otra, dOtra, 'confunde_perimetro_area', calcOtra),
      dist(buena, dOtra, pidePer ? 'pone_unidad_de_superficie' : 'pone_unidad_de_longitud', calc),
      dist(otra, dBuena, 'confunde_perimetro_area', calcOtra),
      pidePer
        ? dist(b + h, 1, 'cuenta_solo_dos_lados', `${n(b)} + ${n(h)}`)
        : dist(b + h, 2, 'suma_en_vez_de_multiplicar', `${n(b)} + ${n(h)}`),
    ]),
  };
}

const ESCALON = { 'm-dm': 1, 'dm-cm': 1, 'm-cm': 2 };
const PARES = [['m', 'dm'], ['dm', 'cm'], ['m', 'cm']];
function cambioSuperficie(rng) {
  const [grande, pequena] = rng.elegir(PARES);
  const k = ESCALON[`${grande}-${pequena}`];
  const f = 100 ** k;
  const baja = rng.moneda();
  const N = rng.entero(2, 60);
  const de = baja ? grande : pequena, a = baja ? pequena : grande;
  const dado = baja ? N : N * f;
  const resultado = baja ? N * f : N;
  const u = a;
  const correcta = op(resultado * 100, u, 2);
  const unidad = x => `${x}~\\text{${x === de ? de : a}}^{2}`;
  void unidad;
  const dist = (omega, err) => {
    const cent = baja ? N * omega * 100 : (dado * 100) / omega;
    if (!Number.isInteger(cent) || cent <= 0 || cent === resultado * 100) return null;
    const o = op(cent, u, 2, E(err));
    o.pasos = [mal(baja ? `${n(N)} \\cdot ${n(omega)} = ${o.tex}` : `${n(dado)} \\div ${n(omega)} = ${o.tex}`)];
    return o;
  };
  const inverso = baja
    ? (dado * 100) % f === 0 ? (() => { const o = op((dado * 100) / f, u, 2, E('cambia_el_sentido')); o.pasos = [mal(`${n(dado)} \\div ${n(f)} = ${o.tex}`)]; return o; })() : null
    : (resultado * f * f <= 1e7 ? (() => { const o = op(dado * f * 100, u, 2, E('cambia_el_sentido')); o.pasos = [mal(`${n(dado)} \\cdot ${n(f)} = ${o.tex}`)]; return o; })() : null);
  return {
    texto: { clave: 'cambio_superficie', params: { n: entTexto(dado), de: `${de}²`, a: `${a}²` } },
    enunciado: '',
    correcta,
    solucion: [paso(baja ? `${n(N)} \\cdot ${n(f)} = ${correcta.tex}` : `${n(dado)} \\div ${n(f)} = ${correcta.tex}`, 'superficie_de_cien_en_cien')],
    distractores: pool(rng, [
      dist(10 ** k, 'de_diez_en_diez'),
      dist(f * 10, 'se_pasa_de_ceros'),
      dist(f / 10, 'se_pasa_de_ceros'),
      inverso,
    ]),
  };
}

function hectarea(rng) {
  const c = rng.elegir(TERRENOS);
  const ha10 = entero(rng, c.ha10);
  const aHa = rng.moneda();
  const metros = ha10 * 1000;
  const x = ha10 * 10;
  if (aHa) {
    const correcta = op(metros * 100, 'm', 2);
    const dist = (omega, err) => {
      const cent = ha10 * omega * 10;
      const o = op(cent, 'm', 2, E(err));
      o.pasos = [mal(`${dec(x)} \\cdot ${n(omega)} = ${o.tex}`)];
      return o;
    };
    return {
      texto: { clave: `hectarea_a_metros_${c.id}`, params: { x: decEs(x), x_en: decEn(x) } },
      enunciado: '',
      correcta,
      solucion: [paso(`${dec(x)} \\cdot ${n(10000)} = ${correcta.tex}`, 'hectarea_diez_mil')],
      distractores: pool(rng, [dist(100, 'hecto_como_100'), dist(1000, 'se_pasa_de_ceros'), dist(100000, 'se_pasa_de_ceros'), dist(10, 'se_pasa_de_ceros')]),
    };
  }
  const correcta = op(x, 'ha', 1);
  const dist = (omega, err) => {
    const cent = (metros * 100) / omega;
    if (!Number.isInteger(cent)) return null;
    const o = op(cent, 'ha', 1, E(err));
    o.pasos = [mal(`${n(metros)} \\div ${n(omega)} = ${o.tex}`)];
    return o;
  };
  return {
    texto: { clave: `metros_a_hectarea_${c.id}`, params: { x: entTexto(metros) } },
    enunciado: '',
    correcta,
    solucion: [paso(`${n(metros)} \\div ${n(10000)} = ${correcta.tex}`, 'hectarea_diez_mil')],
    distractores: pool(rng, [dist(100, 'hecto_como_100'), dist(1000, 'se_pasa_de_ceros'), dist(100000, 'se_pasa_de_ceros'), dist(10, 'se_pasa_de_ceros')]),
  };
}
void mcd;

export const SUBTIPOS = [
  { id: 'perimetro_rectangulo', items: ['U8-1C-10'], forma: perimetroRectangulo },
  { id: 'perimetro_cuadrado', items: ['U8-1C-10'], forma: perimetroCuadrado },
  { id: 'area_rectangulo', items: ['U8-2C-05'], forma: areaRectangulo },
  { id: 'area_cuadrado', items: ['U8-2C-05'], forma: areaCuadrado },
  { id: 'area_triangulo', items: ['U8-2C-07'], forma: areaTriangulo },
  { id: 'longitud_circunferencia', items: ['U8-1C-11'], forma: circulos('long') },
  { id: 'area_circulo', items: ['U8-2C-11'], forma: circulos('area') },
  { id: 'perimetro_o_area', items: ['U8-2A-03'], forma: perimetroOArea },
  { id: 'cambio_superficie', items: ['U8-2C-02'], forma: cambioSuperficie },
  { id: 'hectarea', items: ['U8-2C-03'], forma: hectarea },
].map(s => ({
  ...s,
  generar: conReintentos(rng => {
    const datos = s.forma(rng);
    if (!datos) return null;
    const opciones = construirOpciones(rng, datos.correcta, datos.distractores);
    return opciones && { texto: datos.texto, enunciado: datos.enunciado, solucion: datos.solucion, opciones };
  }),
}));

export default {
  id: 'perimetros_areas',
  nombre: { es: 'Perímetros y áreas', en: 'Perimeters and areas' },
  curso: 1,
  concepto: 'perimetros_areas',
  items: [...new Set(SUBTIPOS.flatMap(s => s.items))].sort(),
  subtipos: SUBTIPOS.map(({ id, items }) => ({ id, items })),
  preguntas,
  errores,
  notas,
  generar: rng => rng.elegir(SUBTIPOS).generar(rng),
};
