// Práctica «El ángulo que falta» (PU2, tarea 259): textos propios, siempre { es, en }; los enunciados, el feedback y
// las explicaciones del botón «No lo sé» con los números del ítem; y la figura de cada ítem, que sale de
// `../_comun/geometria.js` con los datos del ítem. Todo puro (se prueba sin navegador).

import { angulosQueSeCortan, angulosSobreRecta, paralelasYSecante, trianguloAngulos } from '../_comun/geometria.js';

const dos = (es, en, idioma) => (idioma === 'es' ? es : en);
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const gr = n => `${n}°`;
const resp = (n, idioma) => dos(`La respuesta es ${cuenta(`x = ${gr(n)}`)}.`, `The answer is ${cuenta(`x = ${gr(n)}`)}.`, idioma);
const envolver = svg => `<div class="figura-angulo">${svg}</div>`;

// ─── La figura de cada ítem ────────────────────────────────────────────────────

export function figuraDe(it, idioma) {
  const o = { ...it.figura, idioma, giro: it.giro ?? 0 };
  if (it.tipo === 'cruce') return angulosQueSeCortan(o);
  if (it.tipo === 'triangulo') return trianguloAngulos({ ...o, reflejo: it.reflejo });
  if (it.tipo === 'llano') return angulosSobreRecta(o);
  return paralelasYSecante(o);
}
export const htmlFigura = (it, idioma) => envolver(figuraDe(it, idioma).svg);

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const fig = (f, o, idioma) => envolver(f({ ...o, idioma }).svg);
const intro = (idioma, titulo, cuerpo, figura) => `<h2>${titulo}</h2>${cuerpo}${figura}`;

export const TX = {
  cruce: {
    nombre: { es: 'Dos rectas que se cortan', en: 'Two lines that cross' },
    detalle: { es: 'El opuesto y el de al lado', en: 'The opposite angle and the one next to it' },
    introduccion: {
      es: intro('es', 'Cómo se hace',
        `<p>Dos rectas que se cortan forman cuatro ángulos. Los <strong>opuestos por el vértice</strong> (uno enfrente del otro) miden lo mismo. Los que están <strong>uno al lado del otro</strong> forman un llano y suman 180°.</p>
        <p>Si un ángulo mide 70°: su opuesto mide ${cuenta('70°')}; el de al lado, ${cuenta('180° − 70° = 110°')}.</p>
        <p>Se calcula, no se mide.</p>`, fig(angulosQueSeCortan, { angulo: 70, rotulos: { a: true, c: 'x' }, giro: 20 }, 'es')),
      en: intro('en', 'How it works',
        `<p>Two lines that cross make four angles. <strong>Vertically opposite</strong> angles (across from each other) are equal. Angles <strong>next to each other</strong> make a straight line, so they add up to 180°.</p>
        <p>If one angle is 70°: the angle across from it is ${cuenta('70°')}; the one next to it is ${cuenta('180° − 70° = 110°')}.</p>
        <p>Work it out: do not measure it.</p>`, fig(angulosQueSeCortan, { angulo: 70, rotulos: { a: true, c: 'x' }, giro: 20 }, 'en')),
    },
  },
  triangulo: {
    nombre: { es: 'En el triángulo', en: 'In the triangle' },
    detalle: { es: 'Los tres ángulos suman 180°', en: 'The three angles add up to 180°' },
    introduccion: {
      es: intro('es', 'Cómo se hace',
        `<p>Los tres ángulos de un triángulo suman <strong>180°</strong>. El cuadradito es un ángulo de 90°.</p>
        <p>Si dos ángulos miden 50° y 75°: ${cuenta('50° + 75° = 125°')} y ${cuenta('x = 180° − 125° = 55°')}.</p>`, fig(trianguloAngulos, { A: 50, B: 75, C: 55, rotulos: { A: true, B: true, C: 'x' }, giro: 10 }, 'es')),
      en: intro('en', 'How it works',
        `<p>The three angles of a triangle add up to <strong>180°</strong>. The little square is a 90° angle.</p>
        <p>If two angles measure 50° and 75°: ${cuenta('50° + 75° = 125°')} and ${cuenta('x = 180° − 125° = 55°')}.</p>`, fig(trianguloAngulos, { A: 50, B: 75, C: 55, rotulos: { A: true, B: true, C: 'x' }, giro: 10 }, 'en')),
    },
  },
  llano: {
    nombre: { es: 'En línea recta', en: 'On a straight line' },
    detalle: { es: 'Los ángulos de una recta suman 180°', en: 'Angles on a straight line add up to 180°' },
    introduccion: {
      es: intro('es', 'Cómo se hace',
        `<p>Los ángulos que están uno detrás de otro sobre una recta suman <strong>180°</strong> (un llano).</p>
        <p>Si dos de ellos miden 40° y 85°: ${cuenta('40° + 85° = 125°')} y ${cuenta('x = 180° − 125° = 55°')}.</p>`, fig(angulosSobreRecta, { angulos: [40, 85, 55], rotulos: [true, true, 'x'] }, 'es')),
      en: intro('en', 'How it works',
        `<p>Angles that follow each other on a straight line add up to <strong>180°</strong> (a straight angle).</p>
        <p>If two of them measure 40° and 85°: ${cuenta('40° + 85° = 125°')} and ${cuenta('x = 180° − 125° = 55°')}.</p>`, fig(angulosSobreRecta, { angulos: [40, 85, 55], rotulos: [true, true, 'x'] }, 'en')),
    },
  },
  paralelas: {
    nombre: { es: 'Entre paralelas', en: 'Between parallel lines' },
    detalle: { es: 'Iguales o suman 180°', en: 'Equal, or they add up to 180°' },
    introduccion: {
      es: intro('es', 'Cómo se hace',
        `<p>Dos rectas <strong>paralelas</strong> (las de la flecha) cortadas por una secante. Los ángulos <strong>correspondientes</strong> (en el mismo sitio de cada paralela) miden lo mismo; los <strong>alternos internos</strong> (entre las paralelas, a lados distintos de la secante) también.</p>
        <p>Los que están <strong>uno al lado del otro</strong> suman 180°.</p>
        <p>Si un ángulo mide 65°: su correspondiente mide ${cuenta('65°')} y el de al lado, ${cuenta('180° − 65° = 115°')}.</p>`, fig(paralelasYSecante, { angulo: 65, rotulos: { S_ar_der: true, I_ar_der: 'x' }, giro: 0 }, 'es')),
      en: intro('en', 'How it works',
        `<p>Two <strong>parallel</strong> lines (the ones with arrows) are cut by a transversal. <strong>Corresponding</strong> angles (in the same place at each parallel line) are equal; so are <strong>alternate interior</strong> angles (between the parallels, on opposite sides of the transversal).</p>
        <p>Angles <strong>next to each other</strong> add up to 180°.</p>
        <p>If one angle measures 65°: its corresponding angle is ${cuenta('65°')} and the one next to it is ${cuenta('180° − 65° = 115°')}.</p>`, fig(paralelasYSecante, { angulo: 65, rotulos: { S_ar_der: true, I_ar_der: 'x' }, giro: 0 }, 'en')),
    },
  },
  campo: { es: 'Grados del ángulo x', en: 'Degrees of angle x' },
};

// ─── Enunciados (con la figura) ────────────────────────────────────────────────

const ORDEN = {
  cruce: { es: 'Dos rectas se cortan. Calcula el ángulo <strong>x</strong>.', en: 'Two lines cross. Find angle <strong>x</strong>.' },
  triangulo: { es: 'Calcula el ángulo <strong>x</strong> del triángulo.', en: 'Find angle <strong>x</strong> in the triangle.' },
  llano: { es: 'Los ángulos están sobre una recta. Calcula <strong>x</strong>.', en: 'The angles are on a straight line. Find <strong>x</strong>.' },
  paralelas: { es: 'Las rectas con flecha son paralelas. Calcula el ángulo <strong>x</strong>.', en: 'The lines with arrows are parallel. Find angle <strong>x</strong>.' },
};
export const enunciado = (it, { idioma }) => `<p class="instruccion instruccion--enunciado">${ORDEN[it.tipo][idioma]}</p>${htmlFigura(it, idioma)}`;

// ─── Explicaciones («No lo sé»): una por tipo, pura, con la solución al final ───

const explicaCruce = (it, idioma) => {
  const { dado, respuesta: r } = it;
  const pasos = it.rel === 'opuesto'
    ? [dos(`El ángulo de ${gr(dado)} y <strong>x</strong> son opuestos por el vértice: miden lo mismo.`, `The ${gr(dado)} angle and <strong>x</strong> are vertically opposite: they are equal.`, idioma),
      dos(`Entonces ${cuenta(`x = ${gr(dado)}`)}.`, `So ${cuenta(`x = ${gr(dado)}`)}.`, idioma)]
    : [dos(`El ángulo de ${gr(dado)} y <strong>x</strong> están uno al lado del otro y forman un llano: suman 180°.`, `The ${gr(dado)} angle and <strong>x</strong> are next to each other on a straight line: they add up to 180°.`, idioma),
      dos(`Se resta: ${cuenta(`x = 180° − ${gr(dado)} = ${gr(r)}`)}.`, `Subtract: ${cuenta(`x = 180° − ${gr(dado)} = ${gr(r)}`)}.`, idioma)];
  return `${lista(pasos)}${resp(r, idioma)}`;
};

const explicaTriangulo = (it, idioma) => {
  const [p, q] = it.dados, s = p + q;
  const pasos = [
    dos(`Los tres ángulos de un triángulo suman 180°${it.recto ? '; el cuadradito es un ángulo de 90°' : ''}.`, `The three angles of a triangle add up to 180°${it.recto ? '; the little square is a 90° angle' : ''}.`, idioma),
    dos(`Se suman los dos que se ven: ${cuenta(`${gr(p)} + ${gr(q)} = ${gr(s)}`)}.`, `Add the two you can see: ${cuenta(`${gr(p)} + ${gr(q)} = ${gr(s)}`)}.`, idioma),
    dos(`Lo que falta hasta 180°: ${cuenta(`x = 180° − ${gr(s)} = ${gr(it.respuesta)}`)}.`, `What is missing to reach 180°: ${cuenta(`x = 180° − ${gr(s)} = ${gr(it.respuesta)}`)}.`, idioma),
  ];
  return `${lista(pasos)}${resp(it.respuesta, idioma)}`;
};

const explicaLlano = (it, idioma) => {
  const s = it.dados.reduce((a, b) => a + b, 0);
  const pasos = [dos('Los ángulos sobre una recta suman 180°.', 'Angles on a straight line add up to 180°.', idioma)];
  if (it.dados.length > 1) pasos.push(dos(`Se suman los que se ven: ${cuenta(`${it.dados.map(gr).join(' + ')} = ${gr(s)}`)}.`, `Add the ones you can see: ${cuenta(`${it.dados.map(gr).join(' + ')} = ${gr(s)}`)}.`, idioma));
  pasos.push(dos(`Lo que falta hasta 180°: ${cuenta(`x = 180° − ${gr(s)} = ${gr(it.respuesta)}`)}.`, `What is missing to reach 180°: ${cuenta(`x = 180° − ${gr(s)} = ${gr(it.respuesta)}`)}.`, idioma));
  return `${lista(pasos)}${resp(it.respuesta, idioma)}`;
};

const RELACION = {
  correspondiente: { es: 'correspondientes (están en el mismo sitio de cada paralela)', en: 'corresponding angles (in the same place at each parallel line)' },
  alterno: { es: 'alternos internos (entre las paralelas, a lados distintos de la secante)', en: 'alternate interior angles (between the parallels, on opposite sides of the transversal)' },
};
const explicaParalelas = (it, idioma) => {
  const { dado, respuesta: r } = it;
  const pasos = it.rel === 'contiguo'
    ? [dos(`El ángulo de ${gr(dado)} y <strong>x</strong> están uno al lado del otro y forman un llano: suman 180°.`, `The ${gr(dado)} angle and <strong>x</strong> are next to each other on a straight line: they add up to 180°.`, idioma),
      dos(`Se resta: ${cuenta(`x = 180° − ${gr(dado)} = ${gr(r)}`)}.`, `Subtract: ${cuenta(`x = 180° − ${gr(dado)} = ${gr(r)}`)}.`, idioma)]
    : [dos(`El ángulo de ${gr(dado)} y <strong>x</strong> son ${RELACION[it.rel].es}: miden lo mismo.`, `The ${gr(dado)} angle and <strong>x</strong> are ${RELACION[it.rel].en}: they are equal.`, idioma),
      dos(`Entonces ${cuenta(`x = ${gr(dado)}`)}.`, `So ${cuenta(`x = ${gr(dado)}`)}.`, idioma)];
  return `${lista(pasos)}${resp(r, idioma)}`;
};

export function explicacion(it, { idioma }) {
  return { cruce: explicaCruce, triangulo: explicaTriangulo, llano: explicaLlano, paralelas: explicaParalelas }[it.tipo](it, idioma);
}
export const explicaCruceItem = (it, o) => explicacion(it, o);

// ─── Feedback: una frase por error con nombre y, detrás, la misma explicación ──

// Opuestos por el vértice, correspondientes y alternos internos miden lo mismo: no se resta nada (ni de 90° ni de 360°).
const IGUALES = new Set(['opuesto', 'correspondiente', 'alterno']);
const sinRestar = (it, i) => dos(`Aquí no hay que restar: <strong>x</strong> mide lo mismo que el ángulo de ${gr(it.dado)}.`, `There is nothing to subtract here: <strong>x</strong> is equal to the ${gr(it.dado)} angle.`, i);
const APARTE = {
  'contiguo-por-opuesto': (it, m, i) => dos(`${gr(m)} es el ángulo de al lado: el opuesto por el vértice mide lo mismo que el que te dan, ${gr(it.dado)}.`, `${gr(m)} is the angle next to it: the vertically opposite angle is equal to the one you are given, ${gr(it.dado)}.`, i),
  'opuesto-por-contiguo': (it, m, i) => dos(`${gr(m)} es el opuesto, pero <strong>x</strong> está al lado: forman un llano y suman 180°.`, `${gr(m)} is the opposite angle, but <strong>x</strong> is next to it: together they make a straight line and add up to 180°.`, i),
  'restar-de-360': (it, m, i) => (IGUALES.has(it.rel) ? sinRestar(it, i) : dos(it.tipo === 'triangulo' ? 'Los ángulos de un triángulo suman 180°, no 360°.' : 'Los ángulos de un llano suman 180°, no 360°.', it.tipo === 'triangulo' ? 'The angles of a triangle add up to 180°, not 360°.' : 'Angles on a straight line add up to 180°, not 360°.', i)),
  'restar-de-90': (it, m, i) => (IGUALES.has(it.rel) ? sinRestar(it, i)
    : it.tipo === 'llano' ? dos('Se ha restado de 90°, pero un llano son 180°, no 90°.', 'That was taken away from 90°, but a straight angle is 180°, not 90°.', i)
      : dos('Se ha restado de 90°: dos ángulos que forman un llano suman 180°.', 'That was taken away from 90°: two angles on a straight line add up to 180°.', i)),
  'sumar-sin-restar': (it, m, i) => dos(`${gr(m)} es lo que suman los dos ángulos que se ven: falta restarlo de 180°.`, `${gr(m)} is what the two angles you can see add up to: you still have to subtract it from 180°.`, i),
  'restar-solo-uno': (it, m, i) => dos('Hay que restar de 180° todos los ángulos que se ven, no solo uno.', 'You have to subtract all the angles you can see from 180°, not just one.', i),
  'copiar-el-dato': (it, m, i) => dos(`${gr(m)} es el ángulo que ya te dan: <strong>x</strong> es el que falta.`, `${gr(m)} is the angle you are already given: <strong>x</strong> is the one that is missing.`, i),
  'contiguo-por-correspondiente': (it, m, i) => dos(`${gr(m)} es el ángulo de al lado; <strong>x</strong> y el ángulo de ${gr(it.dado)} miden lo mismo.`, `${gr(m)} is the angle next to it; <strong>x</strong> and the ${gr(it.dado)} angle are equal.`, i),
  'correspondiente-por-contiguo': (it, m, i) => dos('Estos dos ángulos están uno al lado del otro: suman 180° y no miden lo mismo.', 'These two angles are next to each other: they add up to 180° and are not equal.', i),
  'otro-valor': (it, m, i) => {
    const varios = (it.dados?.length ?? 1) > 1;
    return dos(`${gr(m)} no es. Mira cómo están colocados <strong>x</strong> y ${varios ? 'los ángulos que te dan' : 'el ángulo que te dan'}.`, `${gr(m)} is not correct. Look at where <strong>x</strong> and ${varios ? 'the given angles are' : 'the given angle is'}.`, i);
  },
};
export function feedback(it, error, mia, idioma) {
  const aparte = error && APARTE[error] ? `<p>${APARTE[error](it, mia, idioma)}</p>` : '';
  return `${aparte}${explicacion(it, { idioma })}`;
}
