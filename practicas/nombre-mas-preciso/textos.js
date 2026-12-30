// «El nombre más preciso»: textos propios, siempre { es, en }. Producto con «·», nunca «×». Inglés sencillo.
// Las figuras son de `geometria.js` (nunca un SVG escrito aquí). Las preguntas de elegir nombre piden siempre
// «el nombre más preciso» / «the most precise name».

import { paralelogramo, trianguloLados, medidaTexto, NOMBRES_CUADRILATERO, NOMBRES_TRIANGULO } from '../_comun/geometria.js';
import { CLASES, CASILLAS, PROPS, ORDEN_PROPS, fraseDe, valen, errorDeNombre, buenaTrio, claseTrio } from './logica.js';

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const dato = c => `<span class="cuenta">${c}</span>`;

const N = c => NOMBRES_CUADRILATERO[c];
export const nombreDe = (c, idioma) => N(c)[idioma];
const art = (c, idioma) => (idioma === 'es' ? `un ${N(c).es}` : `a ${N(c).en}`);

/** Qué exige cada propiedad, en las dos lenguas. */
export const PROP = Object.freeze({
  lados4: { es: 'cuatro lados iguales', en: 'four equal sides' },
  rectos4: { es: 'cuatro ángulos rectos', en: 'four right angles' },
  paralelos: { es: 'los lados opuestos paralelos', en: 'opposite sides parallel' },
});
const propsTexto = (lista_, idioma) => {
  const t = lista_.map(p => PROP[p][idioma]);
  const y = idioma === 'es' ? ' y ' : ' and ';
  return t.length < 3 ? t.join(y) : `${t.slice(0, -1).join(', ')}${y}${t[t.length - 1]}`;
};
/** Lo que tiene la figura DE MÁS que `elegido` no pide (o lo que le falta). */
const PROPS_FIGURA = Object.freeze({ cuadrado: PROPS.cuadrado, rectangulo: PROPS.rectangulo, rombo: PROPS.rombo, romboide: ['paralelos'], paralelogramo: PROPS.paralelogramo });

export const TX = {
  marcas: {
    nombre: { es: 'Por sus marcas', en: 'By its marks' },
    detalle: { es: 'Mira las marcas de la figura y elige su nombre más preciso', en: 'Look at the marks on the shape and pick its most precise name' },
  },
  propiedades: {
    nombre: { es: 'Por sus propiedades', en: 'By its properties' },
    detalle: { es: 'Lee cómo es la figura y elige su nombre más preciso', en: 'Read what the shape is like and pick its most precise name' },
  },
  vf: {
    nombre: { es: '¿Verdadero o falso?', en: 'True or false?' },
    detalle: { es: 'Decide si la frase sobre cuadriláteros es verdadera', en: 'Decide whether the sentence about quadrilaterals is true' },
    verdadero: { es: 'Verdadero', en: 'True' }, falso: { es: 'Falso', en: 'False' },
  },
  seleccion: {
    nombre: { es: '¿Qué nombres le valen?', en: 'Which names fit?' },
    detalle: { es: 'Marca todos los nombres que valen para la figura', en: 'Mark every name that fits the shape' },
    grupo: { es: 'Nombres', en: 'Names' },
  },
  trio: {
    nombre: { es: '¿Se puede construir?', en: 'Can you make it?' },
    detalle: { es: 'Tres tiras: decide si forman un triángulo, si se quedan planas o si no se cierran', en: 'Three strips: decide whether they make a triangle, lie flat or do not meet' },
    si: { es: 'Sí, sale un triángulo', en: 'Yes, it makes a triangle' },
    plano: { es: 'No: se queda plano', en: 'No: it lies flat (plano)' },
    'no-cierra': { es: 'No: no se cierra', en: 'No: the ends do not meet' },
  },
};

// ─── La figura ─────────────────────────────────────────────────────────────────

export const figuraDe = (it, idioma) => paralelogramo({ tipo: it.clase, ...it.m, giro: it.giro, reflejo: it.reflejo, idioma, esperado: it.clase });
export const figuraHtml = (it, idioma) => `<div class="figura-geo">${figuraDe(it, idioma).svg}</div>`;
export const altDe = (it, idioma) => figuraDe(it, idioma).alt;

// ─── Ejercicio 1: Por sus marcas ───────────────────────────────────────────────

const PREGUNTA = { es: '¿Cuál es el nombre más preciso de esta figura?', en: 'What is the most precise name for this shape?' };
export const preguntaNombre = idioma => `<p class="instruccion instruccion--enunciado">${PREGUNTA[idioma]}</p>`;
export const enunciadoMarcas = (it, idioma) => `${figuraHtml(it, idioma)}${preguntaNombre(idioma)}`;

/** Los dos pasos de mirar la figura: lados y ángulos. */
function pasosFigura(clase, idioma, marcas = true) {
  const es = idioma === 'es';
  const lados = PROPS_FIGURA[clase].includes('lados4');
  const rectos = PROPS_FIGURA[clase].includes('rectos4');
  return [
    es ? `¿Tiene los cuatro lados iguales${marcas ? ' (las mismas rayitas)' : ''}? ${lados ? 'Sí' : 'No'}.` : `Are all four sides equal${marcas ? ' (the same little marks)' : ''}? ${lados ? 'Yes' : 'No'}.`,
    es ? `¿Tiene cuatro ángulos rectos${marcas ? ' (los cuadraditos)' : ''}? ${rectos ? 'Sí' : 'No'}.` : `Does it have four right angles${marcas ? ' (the little squares)' : ''}? ${rectos ? 'Yes' : 'No'}.`,
  ];
}
const CONCLUSION = {
  cuadrado: { es: 'Las dos cosas a la vez: es un cuadrado (también es rectángulo y rombo, pero «cuadrado» es lo más preciso).', en: 'Both at once: it is a square (it is also a rectangle and a rhombus, but “square” is the most precise).' },
  rectangulo: { es: 'Solo los ángulos rectos: es un rectángulo.', en: 'Only the right angles: it is a rectangle.' },
  rombo: { es: 'Solo los lados iguales: es un rombo.', en: 'Only the equal sides: it is a rhombus.' },
  romboide: { es: 'Ninguna de las dos, pero tiene los lados opuestos paralelos: es un romboide.', en: 'Neither, but its opposite sides are parallel: it is a rhomboid.' },
};
export function explicaMarcas(it, idioma) {
  const pasos = [...pasosFigura(it.clase, idioma), CONCLUSION[it.clase][idioma]];
  return `${figuraHtml(it, idioma)}${lista(pasos)}${respuesta(nombreDe(it.clase, idioma), idioma)}`;
}

/** Lo que dice el feedback de elegir `elegido` cuando la figura es `clase`. */
export function motivoNombre(clase, elegido, idioma) {
  const es = idioma === 'es';
  const tiene = PROPS_FIGURA[clase];
  if (elegido === 'romboide') {
    const extra = tiene.filter(p => p !== 'paralelos');
    return es ? `un romboide no tiene los cuatro lados iguales ni ningún ángulo recto, y esta figura tiene ${propsTexto(extra, 'es')}.`
      : `a rhomboid does not have four equal sides or any right angle, and this shape has ${propsTexto(extra, 'en')}.`;
  }
  const pide = PROPS[elegido];
  const falta = pide.filter(p => !tiene.includes(p));
  if (falta.length) {
    return es ? `${art(elegido, 'es')} necesita ${propsTexto(falta, 'es')} y esta figura no lo cumple.`
      : `${art(elegido, 'en')} needs ${propsTexto(falta, 'en')} and this shape does not have that.`;
  }
  const mas = tiene.filter(p => !pide.includes(p) && p !== 'paralelos');
  return es ? `es verdad que cumple lo de ${N(elegido).es}, pero no es el nombre más preciso: tiene además ${propsTexto(mas, 'es')}.`
    : `it is true that it fits “${N(elegido).en}”, but it is not the most precise name: it also has ${propsTexto(mas, 'en')}.`;
}
export function feedbackMarcas(it, elegido, idioma) {
  const es = idioma === 'es';
  return `${es ? `Has elegido ${N(elegido).es}: ` : `You picked ${N(elegido).en}: `}${motivoNombre(it.clase, elegido, idioma)} ${explicaMarcas(it, idioma)}`;
}

// ─── Ejercicio 2: Por sus propiedades ──────────────────────────────────────────

const DESCRIPCIONES = {
  cuadrado: {
    es: ['Tiene los cuatro lados iguales y los cuatro ángulos rectos.', 'Sus cuatro lados miden lo mismo y todos sus ángulos son rectos.', 'Todos sus lados son iguales, y sus cuatro ángulos miden 90°.'],
    en: ['It has four equal sides and four right angles.', 'All four sides have the same length and all its angles are right angles.', 'All its sides are equal, and its four angles measure 90°.'],
  },
  rectangulo: {
    es: ['Tiene los cuatro ángulos rectos y sus lados no son todos iguales.', 'Sus cuatro ángulos miden 90°, pero hay lados de distinta longitud.', 'Todos sus ángulos son rectos y los lados no miden todos lo mismo.'],
    en: ['It has four right angles and its sides are not all equal.', 'All four angles measure 90°, but some sides have a different length.', 'All its angles are right angles and the sides are not all the same length.'],
  },
  rombo: {
    es: ['Tiene los cuatro lados iguales y ningún ángulo recto.', 'Sus cuatro lados miden lo mismo, pero ninguno de sus ángulos es recto.', 'Todos sus lados son iguales y sus ángulos no miden 90°.'],
    en: ['It has four equal sides and no right angle.', 'All four sides have the same length, but none of its angles is a right angle.', 'All its sides are equal and its angles are not 90°.'],
  },
  romboide: {
    es: ['Tiene los lados opuestos paralelos, sus lados no son todos iguales y no tiene ningún ángulo recto.', 'Sus lados opuestos son paralelos e iguales dos a dos, pero no todos miden lo mismo y ningún ángulo es recto.', 'Los lados opuestos son paralelos; no tiene los cuatro lados iguales ni ángulos rectos.'],
    en: ['Its opposite sides are parallel, its sides are not all equal and it has no right angle.', 'Its opposite sides are parallel and equal in pairs, but not all sides are the same length and no angle is a right angle.', 'Its opposite sides are parallel; it does not have four equal sides or right angles.'],
  },
};
export const descripcionDe = (it, idioma) => DESCRIPCIONES[it.clase][idioma][it.redaccion];
export const enunciadoPropiedades = (it, idioma) => `<p class="descripcion">${descripcionDe(it, idioma)}</p>${preguntaNombre(idioma)}`;
export function explicaPropiedades(it, idioma) {
  const pasos = [...pasosFigura(it.clase, idioma, false), CONCLUSION[it.clase][idioma]];
  return `${lista(pasos)}${respuesta(nombreDe(it.clase, idioma), idioma)}`;
}
export function feedbackPropiedades(it, elegido, idioma) {
  const es = idioma === 'es';
  return `${es ? `Has elegido ${N(elegido).es}: ` : `You picked ${N(elegido).en}: `}${motivoNombre(it.clase, elegido, idioma)} ${explicaPropiedades(it, idioma)}`;
}

// ─── Ejercicio 3: ¿Verdadero o falso? ──────────────────────────────────────────

const POSICION = {
  'cuadrado-girado-sigue': { es: 'Un cuadrado apoyado en un vértice sigue siendo un cuadrado.', en: 'A square resting on a corner is still a square.' },
  'rectangulo-inclinado-sigue': { es: 'Un rectángulo inclinado sigue siendo un rectángulo.', en: 'A tilted rectangle is still a rectangle.' },
  'cuadrado-girado-rombo': { es: 'Un cuadrado girado 45° deja de ser un cuadrado y pasa a ser un rombo.', en: 'A square turned 45° stops being a square and becomes a rhombus.' },
  'rectangulo-girado-deja': { es: 'Un rectángulo deja de ser rectángulo si lo giras.', en: 'A rectangle stops being a rectangle if you turn it.' },
};
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const PLURAL_ES = { cuadrado: 'cuadrados', rectangulo: 'rectángulos', rombo: 'rombos', paralelogramo: 'paralelogramos' };
const PLURAL_EN = { cuadrado: 'squares', rectangulo: 'rectangles', rombo: 'rhombuses', paralelogramo: 'parallelograms' };
const pl = (c, idioma) => (idioma === 'es' ? PLURAL_ES[c] : PLURAL_EN[c]);
export function textoFrase(f, idioma) {
  const es = idioma === 'es';
  switch (f.tipo) {
    case 'todo': return es ? `Todo ${N(f.a).es} es ${art(f.b, 'es')}.` : `Every ${N(f.a).en} is ${art(f.b, 'en')}.`;
    case 'algunos': return es ? `Algunos ${pl(f.a, 'es')} son ${pl(f.b, 'es')}.` : `Some ${pl(f.a, 'en')} are ${pl(f.b, 'en')}.`;
    case 'ninguno': return es ? `Ningún ${N(f.a).es} es ${art(f.b, 'es')}.` : `No ${N(f.a).en} is ${art(f.b, 'en')}.`;
    case 'tienen': return es ? `Todos los ${pl(f.a, 'es')} tienen ${PROP[f.p].es}.` : `All ${pl(f.a, 'en')} have ${PROP[f.p].en}.`;
    default: return POSICION[f.id.split(':')[1]][idioma];
  }
}
const CONTRAEJEMPLO = {
  lados4: { es: 'Un rectángulo de 3 cm por 5 cm tiene los lados distintos.', en: 'A rectangle of 3 cm by 5 cm has different sides.' },
  rectos4: { es: 'Un rombo con ángulos de 60° y 120° no tiene ningún ángulo recto.', en: 'A rhombus with angles of 60° and 120° has no right angle.' },
};
export const enunciadoVF = (it, idioma) => `<p class="instruccion">${idioma === 'es' ? 'Decide si la frase es verdadera o falsa:' : 'Decide whether the sentence is true or false:'}</p><p class="frase">${textoFrase(fraseDe(it.id), idioma)}</p>`;
export function explicaVF(it, idioma) {
  const f = fraseDe(it.id);
  const es = idioma === 'es';
  const pasos = [];
  if (f.tipo === 'todo' || f.tipo === 'tienen') {
    const pide = f.tipo === 'todo' ? PROPS[f.b] : [f.p];
    const falta = pide.filter(p => !PROPS[f.a].includes(p));
    pasos.push(es ? `Un ${N(f.a).es} tiene ${propsTexto(PROPS[f.a], 'es')}.` : `A ${N(f.a).en} has ${propsTexto(PROPS[f.a], 'en')}.`);
    if (f.tipo === 'todo') pasos.push(es ? `${mayus(art(f.b, 'es'))} pide ${propsTexto(pide, 'es')}.` : `${mayus(art(f.b, 'en'))} needs ${propsTexto(pide, 'en')}.`);
    if (falta.length) pasos.push(es ? `Le faltan ${propsTexto(falta, 'es')}. ${CONTRAEJEMPLO[falta[0]].es}` : `It lacks ${propsTexto(falta, 'en')}. ${CONTRAEJEMPLO[falta[0]].en}`);
    else pasos.push(es ? 'No le falta nada: lo cumple.' : 'Nothing is missing: it fits.');
  } else if (f.tipo === 'algunos' || f.tipo === 'ninguno') {
    pasos.push(es ? 'Un cuadrado es a la vez rectángulo, rombo y paralelogramo (tiene todas las propiedades).' : 'A square is a rectangle, a rhombus and a parallelogram at the same time (it has all the properties).');
    pasos.push(f.tipo === 'algunos'
      ? (es ? `Un cuadrado es ${N(f.a).es} y también ${N(f.b).es}, así que algunos sí lo son.` : `A square is a ${N(f.a).en} and also a ${N(f.b).en}, so some of them are.`)
      : (es ? `Un cuadrado es ${N(f.a).es} y también ${N(f.b).es}, así que decir «ninguno» es falso.` : `A square is a ${N(f.a).en} and also a ${N(f.b).en}, so saying “none” is false.`));
  } else {
    pasos.push(es ? 'Girar o inclinar una figura no cambia sus lados ni sus ángulos: sigue siendo la misma figura.' : 'Turning or tilting a shape does not change its sides or angles: it is still the same shape.');
  }
  return `${lista(pasos)}${respuesta(fraseDe(it.id).v ? (es ? 'verdadero' : 'true') : (es ? 'falso' : 'false'), idioma)}`;
}
export function feedbackVF(it, contesto, idioma) {
  const es = idioma === 'es';
  return `${es ? `Has dicho «${contesto ? 'verdadero' : 'falso'}»: ` : `You said “${contesto ? 'true' : 'false'}”: `}${es ? `la frase es ${fraseDe(it.id).v ? 'verdadera' : 'falsa'}.` : `the sentence is ${fraseDe(it.id).v ? 'true' : 'false'}.`} ${explicaVF(it, idioma)}`;
}

// ─── Ejercicio 4: ¿Qué nombres le valen? ───────────────────────────────────────

export const enunciadoSeleccion = (it, idioma) => `${figuraHtml(it, idioma)}<p class="instruccion instruccion--enunciado">${idioma === 'es'
  ? 'Marca todos los nombres que valen para esta figura.' : 'Mark every name that fits this shape.'}</p>`;
export function lineaNombre(clase, c, idioma) {
  const es = idioma === 'es';
  const tiene = PROPS_FIGURA[clase];
  const ok = valen(clase).includes(c);
  const pide = c === 'paralelogramo' ? PROPS.paralelogramo : PROPS[c];
  return es ? `${mayus(N(c).es)} pide ${propsTexto(pide, 'es')}: ${ok ? 'lo cumple' : 'no lo cumple'}.` : `${mayus(N(c).en)} needs ${propsTexto(pide, 'en')}: ${ok ? 'it fits' : 'it does not fit'}.`;
}
export function explicaSeleccion(it, idioma) {
  const buenos = valen(it.clase);
  const texto = buenos.map(c => N(c)[idioma]).join(', ');
  return `${figuraHtml(it, idioma)}${lista(CASILLAS.map(c => lineaNombre(it.clase, c, idioma)))}${respuesta(texto, idioma)}`;
}
export function feedbackSeleccion(it, marcados, idioma) {
  const es = idioma === 'es';
  const buenos = valen(it.clase);
  const de_mas = marcados.filter(c => !buenos.includes(c)), de_menos = buenos.filter(c => !marcados.includes(c));
  const nom = l => l.map(c => N(c)[idioma]).join(', ');
  const partes = [];
  if (de_mas.length) partes.push(es ? `no valen: ${nom(de_mas)}` : `do not fit: ${nom(de_mas)}`);
  if (de_menos.length) partes.push(es ? `faltaban: ${nom(de_menos)}` : `missing: ${nom(de_menos)}`);
  return `${partes.join('; ')}. ${explicaSeleccion(it, idioma)}`.replace(/^./, ch => ch.toUpperCase());
}

// ─── Ejercicio 5: ¿Se puede construir? ─────────────────────────────────────────

const cm = (n, idioma) => medidaTexto(n, 'cm', idioma);
const lista3 = (l, idioma) => `${cm(l[0], idioma)}, ${cm(l[1], idioma)} ${idioma === 'es' ? 'y' : 'and'} ${cm(l[2], idioma)}`;
export const enunciadoTrio = (it, idioma) => `<p class="instruccion instruccion--enunciado">${idioma === 'es'
  ? `Tienes tres tiras de cartulina de ${lista3(it.l, 'es')} y las unes por las puntas. ¿Sale un triángulo?`
  : `You have three card strips (tiras) of ${lista3(it.l, 'en')} and you join them at their ends. Do you get a triangle?`}</p>`;

/** La respuesta, como se escribe detrás de «La respuesta es:». */
const RESPUESTA_TRIO = {
  si: { es: 'sí, sale un triángulo', en: 'yes, it makes a triangle' },
  plano: { es: 'no, se queda plano', en: 'no, it lies flat' },
  'no-cierra': { es: 'no, no se cierra', en: 'no, the ends do not meet' },
};
const POR_SUS_LADOS = {
  equilatero: { es: 'los tres lados iguales', en: 'all three sides are equal' },
  isosceles: { es: 'dos lados iguales', en: 'two sides are equal' },
  escaleno: { es: 'los tres lados distintos', en: 'all three sides are different' },
};
/** Los pasos: el lado mayor, la suma de los otros dos y qué pasa (con «sí», también cómo es por sus lados). */
export function pasosTrio(it, idioma) {
  const es = idioma === 'es';
  const [a, b, c] = [...it.l].sort((x, y) => x - y);
  const s = a + b;
  const caso = buenaTrio(it);
  const pasos = [
    es ? `El lado más largo mide ${cm(c, 'es')}.` : `The longest side is ${cm(c, 'en')}.`,
    es ? `Los otros dos suman ${dato(`${a} + ${b} = ${s}`)}.` : `The other two add up to ${dato(`${a} + ${b} = ${s}`)}.`,
  ];
  if (caso === 'si') {
    const k = claseTrio(it.l);
    pasos.push(es ? `${s} es más que ${c}: los dos lados cortos se levantan y se juntan por encima del largo. Sí hay triángulo, y es ${NOMBRES_TRIANGULO[k].es} porque tiene ${POR_SUS_LADOS[k].es}.`
      : `${s} is more than ${c}: the two short sides rise and meet above the long one. There is a triangle, and it is ${NOMBRES_TRIANGULO[k].en} because ${POR_SUS_LADOS[k].en}.`);
  } else if (caso === 'plano') {
    pasos.push(es ? `${s} es justo lo mismo que ${c}: los dos lados cortos, tumbados sobre el largo, lo cubren sin levantarse. Se queda plano: no hay triángulo.`
      : `${s} is exactly the same as ${c}: the two short sides lie on the long one and cover it without rising. It stays flat: there is no triangle.`);
  } else {
    pasos.push(es ? `${s} es menos que ${c}: los dos lados cortos no llegan a juntarse. No se cierra: no hay triángulo.`
      : `${s} is less than ${c}: the two short sides cannot meet. The ends do not meet: there is no triangle.`);
  }
  return pasos;
}
export const explicaTrio = (it, idioma) => `${lista(pasosTrio(it, idioma))}${respuesta(RESPUESTA_TRIO[buenaTrio(it)][idioma], idioma)}`;
const MOTIVO_TRIO = {
  'comprobar-con-el-largo': {
    es: 'si sumas el lado más largo con otro, siempre sale más que el tercero, así que esa suma no comprueba nada. Hay que sumar los dos lados cortos y compararlos con el largo.',
    en: 'if you add the longest side to another one, you always get more than the third side, so that sum checks nothing. Add the two short sides and compare them with the longest one.',
  },
  'igual-cuenta-como-triangulo': {
    es: 'si los dos lados cortos suman justo lo mismo que el largo, se quedan tumbados encima de él, sin levantarse, y no hay triángulo.',
    en: 'if the two short sides add up to exactly the longest one, they lie flat on top of it without rising, and there is no triangle.',
  },
};
export function feedbackTrio(it, elegido, error, idioma) {
  const es = idioma === 'es';
  const motivo = MOTIVO_TRIO[error]?.[idioma] ?? (es ? 'mira qué pasa con la suma de los dos lados cortos.' : 'look at what happens with the sum of the two short sides.');
  return `${es ? `Has elegido «${TX.trio[elegido].es}»: ` : `You picked “${TX.trio[elegido].en}”: `}${motivo} ${explicaTrio(it, idioma)}`;
}

// ─── Introducciones ────────────────────────────────────────────────────────────

export const EJEMPLO = { clase: 'rombo', m: { D: 9, d: 5 }, giro: 0, reflejo: false };
const MARCAS = {
  es: `<p>Las <strong>rayitas</strong> iguales marcan lados que miden lo mismo; el <strong>cuadradito</strong> marca un ángulo recto; las <strong>flechas</strong> marcan lados paralelos.</p>
       <p>Se clasifica por las marcas, no por cómo está colocada la figura.</p>`,
  en: `<p>Equal <strong>little marks</strong> show sides with the same length; a <strong>little square</strong> shows a right angle; <strong>arrows</strong> show parallel sides.</p>
       <p>You classify a shape by its marks, not by how it is placed.</p>`,
};
const PRECISO = {
  es: `<p>Aquí valen todos los nombres que cumplen, así que el <strong>cuadrado</strong> también es rectángulo, rombo y paralelogramo. Por eso se pide <strong>el nombre más preciso</strong>: el que dice más de la figura.</p>
       <p><strong>Romboide</strong>: paralelogramo que no es ni rectángulo ni rombo.</p>`,
  en: `<p>Every name that fits is correct, so a <strong>square</strong> is also a rectangle, a rhombus and a parallelogram. That is why we ask for <strong>the most precise name</strong>: the one that says the most about the shape.</p>
       <p><strong>Rhomboid</strong>: a parallelogram that is neither a rectangle nor a rhombus.</p>`,
};
const intro = (clave, es, en) => ({
  es: `<h2>Cómo se hace</h2>${figuraHtml(EJEMPLO, 'es')}${es}${MARCAS.es}${PRECISO.es}`,
  en: `<h2>How it works</h2>${figuraHtml(EJEMPLO, 'en')}${en}${MARCAS.en}${PRECISO.en}`,
});

/** Los ejemplos de la introducción del ej. 5 (ninguno es un trío del papel: lo comprueba el test). */
export const EJEMPLOS_TRIO = Object.freeze({ si: [4, 6, 8], plano: [4, 7, 11], 'no-cierra': [3, 4, 10] });
const figuraTrio = idioma => `<div class="figura-geo">${trianguloLados({ a: 8, b: 6, c: 4, idioma, anchoMax: 260 }).svg}</div>`;
export const INTRO = {
  marcas: intro('marcas',
    `<p>Esta figura tiene los cuatro lados iguales (rayitas) y ningún ángulo recto: es un <strong>rombo</strong>.</p>`,
    `<p>This shape has four equal sides (little marks) and no right angle: it is a <strong>rhombus</strong>.</p>`),
  propiedades: intro('propiedades',
    `<p>Pregúntate dos cosas: ¿los cuatro lados son iguales? ¿hay ángulos rectos? Este ejemplo tiene lados iguales y ningún ángulo recto: es un <strong>rombo</strong>.</p>`,
    `<p>Ask yourself two things: are all four sides equal? Are there right angles? This example has equal sides and no right angle: it is a <strong>rhombus</strong>.</p>`),
  vf: intro('vf',
    `<p>Piensa qué pide cada nombre: un cuadrado cumple todo, así que «todo cuadrado es rectángulo» es <strong>verdadero</strong>, pero «todo rectángulo es cuadrado» es <strong>falso</strong>.</p>`,
    `<p>Think about what each name needs: a square has everything, so “every square is a rectangle” is <strong>true</strong>, but “every rectangle is a square” is <strong>false</strong>.</p>`),
  seleccion: intro('seleccion',
    `<p>Marca todos los nombres que valen. Para este rombo: <strong>paralelogramo</strong> y <strong>rombo</strong>.</p>`,
    `<p>Mark every name that fits. For this rhombus: <strong>parallelogram</strong> and <strong>rhombus</strong>.</p>`),
  trio: {
    es: `<h2>Cómo se hace</h2>
      <p>Busca el <strong>lado más largo</strong> y suma los <strong>otros dos</strong>.</p>
      <p>Si la suma es <strong>mayor</strong> que el lado largo, sí hay triángulo: con 4&nbsp;cm, 6&nbsp;cm y 8&nbsp;cm, ${dato('4 + 6 = 10')}, más que 8.</p>
      ${figuraTrio('es')}
      <p>Si la suma es <strong>igual</strong>, los dos lados cortos se quedan tumbados sobre el largo: con 4&nbsp;cm, 7&nbsp;cm y 11&nbsp;cm, ${dato('4 + 7 = 11')}, se queda <strong>plano</strong>.</p>
      <p>Si la suma es <strong>menor</strong>, no llegan a juntarse: con 3&nbsp;cm, 4&nbsp;cm y 10&nbsp;cm, ${dato('3 + 4 = 7')}, menos que 10: <strong>no se cierra</strong>.</p>
      <p>Ojo: sumar el lado largo con otro no sirve, porque siempre sale más que el tercero.</p>`,
    en: `<h2>How it works</h2>
      <p>Find the <strong>longest side</strong> and add the <strong>other two</strong>.</p>
      <p>If the sum is <strong>more</strong> than the longest side, there is a triangle: with 4&nbsp;cm, 6&nbsp;cm and 8&nbsp;cm, ${dato('4 + 6 = 10')}, more than 8.</p>
      ${figuraTrio('en')}
      <p>If the sum is <strong>the same</strong>, the two short sides lie flat on the long one: with 4&nbsp;cm, 7&nbsp;cm and 11&nbsp;cm, ${dato('4 + 7 = 11')}, it is <strong>flat</strong> (plano).</p>
      <p>If the sum is <strong>less</strong>, they cannot meet: with 3&nbsp;cm, 4&nbsp;cm and 10&nbsp;cm, ${dato('3 + 4 = 7')}, less than 10: <strong>the ends do not meet</strong>.</p>
      <p>Careful: adding the longest side to another one does not help, because it always gives more than the third side.</p>`,
  },
};

export { errorDeNombre, CLASES, CASILLAS, ORDEN_PROPS };
