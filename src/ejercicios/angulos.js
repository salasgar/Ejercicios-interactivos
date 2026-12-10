// Ángulos (unidad 8): complementario y suplementario, clasificar por la amplitud, el ángulo que falta
// en un triángulo (suma de 180°) y en un cuadrilátero (360°). Sin figura: todo se entiende con una frase.
// Cotas del acta: ángulos de 5° a 175°, a 5° o más de 90° y de 180° salvo que sean exactamente esos;
// el completo (360°) solo aparece al clasificar. Un ángulo negativo nunca es una opción.
// Clasificar da una respuesta en palabras: no lleva CON_PASOS.

import { construirOpciones, conReintentos, erroresDe } from './index.js';

const e = (id, es, en) => [id, { concepto: 'angulos', es, en }];
export const errores = Object.fromEntries([
  e('usa_180', 'Dos ángulos complementarios suman 90°, no 180°: eso es lo que suman los suplementarios.', 'Two complementary angles add up to 90°, not 180°: that is what supplementary angles add up to.'),
  e('usa_90', 'Dos ángulos suplementarios suman 180°, no 90°: eso es lo que suman los complementarios.', 'Two supplementary angles add up to 180°, not 90°: that is what complementary angles add up to.'),
  e('usa_360', 'Has restado de 360°, que es la vuelta completa. Los complementarios suman 90°, los suplementarios 180° y los tres ángulos de un triángulo 180°.', 'You subtracted from 360°, which is the full turn. Complementary angles add up to 90°, supplementary angles to 180° and the three angles of a triangle to 180°.'),
  e('suma_en_vez_de_restar', 'Para hallar el ángulo que falta hay que restar, no sumar.', 'To find the missing angle you have to subtract, not add.'),
  e('resta_solo_uno', 'En el triángulo hay que restar de 180° los dos ángulos que te dan, no solo uno.', 'In a triangle you have to subtract both given angles from 180°, not just one.'),
  e('resta_solo_dos', 'En el cuadrilátero hay que restar de 360° los tres ángulos que te dan, no solo dos.', 'In a quadrilateral you have to subtract all three given angles from 360°, not just two.'),
  e('usa_180_cuadrilatero', 'Los ángulos de un cuadrilátero suman 360°, no 180° (180° es lo que suman los de un triángulo).', 'The angles of a quadrilateral add up to 360°, not 180° (180° is the sum for a triangle).'),
  e('no_es_agudo', 'Un ángulo agudo mide menos de 90°.', 'An acute angle measures less than 90°.'),
  e('no_es_recto', 'Un ángulo recto mide exactamente 90°, ni más ni menos.', 'A right angle measures exactly 90°, no more and no less.'),
  e('no_es_obtuso', 'Un ángulo obtuso mide más de 90° y menos de 180°.', 'An obtuse angle measures more than 90° and less than 180°.'),
  e('no_es_llano', 'Un ángulo llano mide exactamente 180°: es una línea recta.', 'A straight angle measures exactly 180°: it is a straight line.'),
  e('no_es_completo', 'Un ángulo completo mide exactamente 360°: es una vuelta entera.', 'A full angle measures exactly 360°: it is a whole turn.'),
]);
const E = erroresDe(errores);

export const preguntas = {
  complementario: { es: '¿Cuál es el ángulo complementario de {a}°? (los dos suman 90°)', en: 'What is the complementary angle of {a}°? (the two add up to 90°)' },
  suplementario: { es: '¿Cuál es el ángulo suplementario de {a}°? (los dos suman 180°)', en: 'What is the supplementary angle of {a}°? (the two add up to 180°)' },
  clasifica: { es: '¿Cómo se llama un ángulo de {a}°?', en: 'What is an angle of {a}° called?' },
  triangulo_falta: { es: 'Dos ángulos de un triángulo miden {a}° y {b}°. ¿Cuánto mide el tercer ángulo?', en: 'Two angles of a triangle measure {a}° and {b}°. How big is the third angle?' },
  cuadrilatero_falta: { es: 'Tres ángulos de un cuadrilátero miden {a}°, {b}° y {c}°. ¿Cuánto mide el cuarto ángulo?', en: 'Three angles of a quadrilateral measure {a}°, {b}° and {c}°. How big is the fourth angle?' },
};

export const notas = {
  restar_de_90: { es: 'Restamos de 90°.', en: 'We subtract from 90°.' },
  restar_de_180: { es: 'Restamos de 180°.', en: 'We subtract from 180°.' },
  triangulo_180: { es: 'Los tres ángulos de un triángulo suman 180°: restamos los dos que conocemos.', en: 'The three angles of a triangle add up to 180°: we subtract the two we know.' },
  cuadrilatero_360: { es: 'Los cuatro ángulos de un cuadrilátero suman 360°: restamos los tres que conocemos.', en: 'The four angles of a quadrilateral add up to 360°: we subtract the three we know.' },
  definicion_agudo: { es: 'Mide menos de 90°: es agudo.', en: 'It measures less than 90°: it is acute.' },
  definicion_recto: { es: 'Mide exactamente 90°: es recto.', en: 'It measures exactly 90°: it is right.' },
  definicion_obtuso: { es: 'Mide más de 90° y menos de 180°: es obtuso.', en: 'It measures more than 90° and less than 180°: it is obtuse.' },
  definicion_llano: { es: 'Mide exactamente 180°: es llano.', en: 'It measures exactly 180°: it is straight.' },
  definicion_completo: { es: 'Mide exactamente 360°: es completo.', en: 'It measures exactly 360°: it is full.' },
};

const gr = v => `${v}^{\\circ}`;
const paso = (tex, nota = null, calculo = null) => ({ tex, nota, calculo });
const mal = (tex, calculo = null) => ({ tex, mal: true, calculo });
const opcion = (v, error, calculo) => ({
  tex: gr(v), clave: v, error,
  ...(calculo ? { pasos: [mal(`${calculo} = ${gr(v)}`)] } : {}),
});
/** Ángulo de la lista de datos: de 5° a 175° y nunca a menos de 5° de 90° salvo que valga justo 90°. */
const valido = v => v >= 5 && v <= 175 && (v === 90 || Math.abs(v - 90) >= 5);
const posible = o => o.clave > 0 && o.clave <= 360;
const sinLaCorrecta = (correcta, lista) => lista.filter(o => o && posible(o) && o.clave !== correcta.clave);

function complementario(rng) {
  const a = rng.entero(5, 85);
  if (a === 45) return null;
  const c = 90 - a;
  const correcta = opcion(c);
  return {
    texto: { clave: 'complementario', params: { a } },
    enunciado: '',
    correcta,
    solucion: [paso(`90 - ${a} = ${gr(c)}`, 'restar_de_90')],
    distractores: rng.barajar(sinLaCorrecta(correcta, [
      opcion(180 - a, E('usa_180'), `180 - ${a}`),
      opcion(90 + a, E('suma_en_vez_de_restar'), `90 + ${a}`),
      opcion(360 - a, E('usa_360'), `360 - ${a}`),
    ])),
  };
}

function suplementario(rng) {
  const a = rng.entero(5, 175);
  if (!valido(a) || a === 90) return null;
  const c = 180 - a;
  const correcta = opcion(c);
  return {
    texto: { clave: 'suplementario', params: { a } },
    enunciado: '',
    correcta,
    solucion: [paso(`180 - ${a} = ${gr(c)}`, 'restar_de_180')],
    distractores: rng.barajar(sinLaCorrecta(correcta, [
      a < 90 ? opcion(90 - a, E('usa_90'), `90 - ${a}`) : opcion(a - 90, E('usa_90'), `${a} - 90`),
      opcion(180 + a, E('suma_en_vez_de_restar'), `180 + ${a}`),
      opcion(360 - a, E('usa_360'), `360 - ${a}`),
    ])),
  };
}

const CATEGORIAS = {
  agudo: { es: 'Agudo', en: 'Acute', nota: 'definicion_agudo', error: 'no_es_agudo', dato: rng => rng.entero(5, 85) },
  recto: { es: 'Recto', en: 'Right', nota: 'definicion_recto', error: 'no_es_recto', dato: () => 90 },
  obtuso: { es: 'Obtuso', en: 'Obtuse', nota: 'definicion_obtuso', error: 'no_es_obtuso', dato: rng => rng.entero(95, 175) },
  llano: { es: 'Llano', en: 'Straight', nota: 'definicion_llano', error: 'no_es_llano', dato: () => 180 },
  completo: { es: 'Completo', en: 'Full', nota: 'definicion_completo', error: 'no_es_completo', dato: () => 360 },
};
const palabra = k => ({ es: CATEGORIAS[k].es, en: CATEGORIAS[k].en });

function clasifica(rng) {
  const categoria = rng.elegir(Object.keys(CATEGORIAS));
  const a = CATEGORIAS[categoria].dato(rng);
  return {
    texto: { clave: 'clasifica', params: { a } },
    enunciado: '',
    correcta: { texto: palabra(categoria), clave: categoria },
    solucion: [paso(gr(a), CATEGORIAS[categoria].nota)],
    distractores: rng.barajar(Object.keys(CATEGORIAS).filter(k => k !== categoria))
      .map(k => ({ texto: palabra(k), clave: k, error: E(CATEGORIAS[k].error) })),
  };
}

function trianguloFalta(rng) {
  const a = rng.entero(20, 100), b = rng.entero(20, 100);
  const c = 180 - a - b;
  if (a === b || ![a, b, c].every(valido) || c < 20 || a === c || b === c) return null;
  const correcta = opcion(c);
  return {
    texto: { clave: 'triangulo_falta', params: { a, b } },
    enunciado: '',
    correcta,
    solucion: [paso(`180 - ${a} - ${b} = ${180 - a} - ${b} = ${gr(c)}`, 'triangulo_180')],
    distractores: rng.barajar(sinLaCorrecta(correcta, [
      opcion(360 - a - b, E('usa_360'), `360 - ${a} - ${b}`),
      opcion(a + b, E('suma_en_vez_de_restar'), `${a} + ${b}`),
      opcion(180 - a, E('resta_solo_uno'), `180 - ${a}`),
      opcion(180 - b, E('resta_solo_uno'), `180 - ${b}`),
    ])),
  };
}

function cuadrilateroFalta(rng) {
  const a = rng.entero(50, 140), b = rng.entero(50, 140), c = rng.entero(50, 140);
  const d = 360 - a - b - c;
  if (![a, b, c, d].every(valido) || d < 20 || new Set([a, b, c, d]).size < 4) return null;
  const s = a + b + c;
  const correcta = opcion(d);
  return {
    texto: { clave: 'cuadrilatero_falta', params: { a, b, c } },
    enunciado: '',
    correcta,
    solucion: [paso(`360 - ${a} - ${b} - ${c} = ${360 - a} - ${b} - ${c} = ${360 - a - b} - ${c} = ${gr(d)}`, 'cuadrilatero_360')],
    distractores: rng.barajar(sinLaCorrecta(correcta, [
      opcion(s, E('suma_en_vez_de_restar'), `${a} + ${b} + ${c}`),
      opcion(360 - a - b, E('resta_solo_dos'), `360 - ${a} - ${b}`),
      opcion(360 - b - c, E('resta_solo_dos'), `360 - ${b} - ${c}`),
      opcion(s - 180, E('usa_180_cuadrilatero'), `${a} + ${b} + ${c} - 180`),
    ])),
  };
}

export const SUBTIPOS = [
  { id: 'complementario', items: ['U8-1C-06'], forma: complementario },
  { id: 'suplementario', items: ['U8-1C-06'], forma: suplementario },
  { id: 'clasifica', items: ['U8-1C-04'], forma: clasifica },
  { id: 'triangulo_falta', items: ['U8-1C-08'], forma: trianguloFalta },
  { id: 'cuadrilatero_falta', items: ['U8-4C-14'], forma: cuadrilateroFalta },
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
  id: 'angulos',
  nombre: { es: 'Ángulos', en: 'Angles' },
  curso: 1,
  concepto: 'angulos',
  items: [...new Set(SUBTIPOS.flatMap(s => s.items))].sort(),
  subtipos: SUBTIPOS.map(({ id, items }) => ({ id, items })),
  preguntas,
  errores,
  notas,
  generar: rng => rng.elegir(SUBTIPOS).generar(rng),
};
