// «¿Qué movimiento es?»: textos propios, siempre { es, en }. Producto con «·», nunca «×». Inglés sencillo y
// británico (anticlockwise, reflection). Ninguna figura se escribe a mano: salen de `movimiento` y `cuadricula` de
// geometria.js. Ningún texto da una coordenada; el sentido del giro se dice siempre (salvo en 180°).

import { cuadricula, movimiento } from '../_comun/geometria.js';
import { buenaGiro, caja } from './logica.js';

const normalizarFigura = v => { const mx = Math.min(...v.map(p => p[0])), my = Math.min(...v.map(p => p[1])); return v.map(([x, y]) => [x - mx, y - my]); };

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const cuenta = c => `<span class="cuenta">${c}</span>`;

export const LETRAS = Object.freeze(['A', 'B', 'C', 'D']);

export const MOV = Object.freeze({
  traslacion: { es: 'traslación', en: 'translation', art: { es: 'una traslación', en: 'a translation' } },
  giro: { es: 'giro', en: 'rotation', art: { es: 'un giro', en: 'a rotation' } },
  simetria: { es: 'simetría', en: 'reflection', art: { es: 'una simetría', en: 'a reflection' } },
});
export const nombreMov = (t, idioma) => MOV[t][idioma];
export const etiquetaMov = (t, idioma) => { const n = MOV[t][idioma]; return n[0].toUpperCase() + n.slice(1); };

export const GIRO = Object.freeze({
  '90-horario': { es: '90° horario', en: '90° clockwise' },
  '90-antihorario': { es: '90° antihorario', en: '90° anticlockwise' },
  180: { es: '180°', en: '180°' },
});

export const TX = {
  que: {
    nombre: { es: '¿Qué movimiento es?', en: 'Which transformation?' },
    detalle: { es: 'Mira F y F′ y di si es una traslación, un giro o una simetría', en: 'Look at F and F′ and say if it is a translation, a rotation or a reflection' },
    instruccion: {
      es: 'La figura F′ (a trazos) es la imagen de F por un movimiento. ¿Qué movimiento es?',
      en: 'The shape F′ (dashed) is the image of F after a transformation. Which transformation is it?',
    },
  },
  elige: {
    nombre: { es: 'Elige la imagen', en: 'Pick the image' },
    detalle: { es: 'Entre cuatro figuras, la que es la imagen de F por un movimiento', en: 'From four shapes, the one that is the image of F' },
    original: { es: 'Figura F', en: 'Shape F' },
  },
  describe: {
    nombre: { es: 'Descríbelo', en: 'Describe it' },
    detalle: { es: 'Di cuántos cuadros se ha movido F, o cuánto ha girado', en: 'Say how many squares F has moved, or how far it has turned' },
    noLoSe: { es: 'No sé hacerlo', en: 'I don’t know how' },
    rotuloX: { es: 'En horizontal:', en: 'Across:' },
    rotuloY: { es: 'En vertical:', en: 'Up or down:' },
    campoX: { es: 'Cuadros en horizontal', en: 'Squares across' },
    campoY: { es: 'Cuadros en vertical', en: 'Squares up or down' },
    cuadros: { es: 'cuadros', en: 'squares' },
    dirs: {
      derecha: { es: 'Derecha', en: 'Right' }, izquierda: { es: 'Izquierda', en: 'Left' },
      arriba: { es: 'Arriba', en: 'Up' }, abajo: { es: 'Abajo', en: 'Down' },
    },
  },
};

// ─── Las figuras ───────────────────────────────────────────────────────────────

export const figuraHtml = svg => `<div class="figura-geo">${svg}</div>`;
const paramsDe = it => (it.tipo === 'traslacion' ? { dx: it.dx, dy: it.dy }
  : it.tipo === 'giro' ? { centro: it.centro, angulo: it.angulo, sentido: it.sentido } : { eje: it.eje });

/** F y F′ sin ninguna ayuda (ni vector, ni eje, ni centro): lo que ve el alumno al contestar. */
export const dibujoSinAyuda = (it, idioma) => figuraHtml(movimiento({
  tipo: it.tipo, vertices: it.original, ...paramsDe(it), mostrarAyuda: false, ancho: it.ancho, alto: it.alto, idioma,
}).svg);

/** El vértice que se rotula «A»: uno que se mueva, para poder seguirlo. */
export function verticeA(it) {
  const i = it.original.findIndex((p, k) => {
    if (it.tipo === 'giro') return p[0] !== it.centro[0] || p[1] !== it.centro[1];
    if (it.tipo === 'simetria') return (it.eje[0] === 'vertical' ? p[0] : p[1]) !== it.eje[1];
    return k === 0;
  });
  return Math.max(0, i);
}

/** F y F′ con la ayuda del movimiento (vector, eje, o centro y flecha) y un vértice rotulado A y A′. */
export function dibujoConAyuda(it, idioma) {
  const a = verticeA(it);
  return figuraHtml(movimiento({
    tipo: it.tipo, vertices: it.original, ...paramsDe(it), mostrarAyuda: true, ancho: it.ancho, alto: it.alto, idioma,
    letras: it.original.map((_, i) => (i === a ? 'A' : null)), rotulos: ['F', 'F′'],
  }).svg);
}

/** Giro con el centro O dibujado pero sin la flecha (que daría el sentido). */
export const dibujoGiro = (it, idioma) => figuraHtml(cuadricula({
  ancho: it.ancho, alto: it.alto, idioma, centro: it.centro, letraCentro: 'O',
  figuras: [{ vertices: it.original, rotulo: 'F' }, { vertices: it.imagen, estilo: 'imagen', relleno: false, rotulo: 'F′' }],
  altTexto: {
    es: 'Cuadrícula con una figura (F), otra igual dibujada a trazos (F′) y un punto O señalado.',
    en: 'Grid with a shape (F), an identical shape drawn with dashes (F′) and a point O marked.',
  },
}).svg);

/** Una figura suelta de la cuadrícula pequeña (las cuatro opciones y el original del ejercicio 2). */
export const figuraSuelta = (vertices, idioma, rotulo = null) => figuraHtml(cuadricula({
  ancho: 6, alto: 6, idioma, figuras: [{ vertices, rotulo }],
  altTexto: { es: 'Cuadrícula de 6 por 6 cuadros con una figura.', en: 'Grid of 6 by 6 squares with one shape.' },
}).svg);

// ─── Desplazamientos ───────────────────────────────────────────────────────────

const cuadros = (n, idioma) => (idioma === 'es' ? `${n} ${n === 1 ? 'cuadro' : 'cuadros'}` : `${n} ${n === 1 ? 'square' : 'squares'}`);
const lado = (d, idioma) => ({
  derecha: idioma === 'es' ? 'a la derecha' : 'to the right', izquierda: idioma === 'es' ? 'a la izquierda' : 'to the left',
  arriba: idioma === 'es' ? 'hacia arriba' : 'up', abajo: idioma === 'es' ? 'hacia abajo' : 'down',
})[d];
export function desplazamiento(dx, dy, idioma) {
  const partes = [];
  if (dx !== 0) partes.push(`${cuenta(cuadros(Math.abs(dx), idioma))} ${lado(dx > 0 ? 'derecha' : 'izquierda', idioma)}`);
  if (dy !== 0) partes.push(`${cuenta(cuadros(Math.abs(dy), idioma))} ${lado(dy > 0 ? 'arriba' : 'abajo', idioma)}`);
  return partes.join(idioma === 'es' ? ' y ' : ' and ');
}

// ─── Ejercicio 1: ¿Qué movimiento es? ──────────────────────────────────────────

export const enunciadoQue = (it, idioma) => `${dibujoSinAyuda(it, idioma)}<p class="instruccion instruccion--enunciado">${TX.que.instruccion[idioma]}</p>`;

const distanciaAlEje = it => Math.abs(it.original[verticeA(it)][it.eje[0] === 'vertical' ? 0 : 1] - it.eje[1]);

export function explicaQue(it, idioma) {
  const es = idioma === 'es';
  let pasos;
  if (it.tipo === 'traslacion') {
    pasos = [
      es ? 'F′ mira hacia el mismo lado que F: no está girada ni dada la vuelta, solo se ha movido.'
        : 'F′ faces the same way as F: it is not turned or flipped, it has only moved.',
      es ? `A pasa a A′ moviéndose ${desplazamiento(it.dx, it.dy, 'es')}, y todos los demás puntos se mueven igual.`
        : `A goes to A′ by moving ${desplazamiento(it.dx, it.dy, 'en')}, and every other point moves the same way.`,
    ];
  } else if (it.tipo === 'giro') {
    pasos = [
      es ? 'F′ es F girada: mira hacia otro lado, pero no está dada la vuelta como en un espejo.'
        : 'F′ is F turned: it faces another way, but it is not flipped like in a mirror.',
      it.angulo === 180
        ? (es ? `F da media vuelta alrededor de O (${cuenta('180°')}): A pasa al lado contrario de O.` : `F makes a half turn about O (${cuenta('180°')}): A goes to the opposite side of O.`)
        : (es ? `F gira un cuarto de vuelta alrededor de O: ${cuenta(GIRO[`90-${it.sentido}`].es)}, ${it.sentido === 'horario' ? 'como las agujas del reloj' : 'al revés que las agujas del reloj'}.`
          : `F makes a quarter turn about O: ${cuenta(GIRO[`90-${it.sentido}`].en)}, ${it.sentido === 'horario' ? 'the way the hands of a clock move' : 'the opposite way to the hands of a clock'}.`),
    ];
  } else {
    const d = distanciaAlEje(it);
    pasos = [
      es ? 'F′ está dada la vuelta, como la imagen de F en un espejo: lo que estaba a un lado queda al otro.'
        : 'F′ is flipped, like the image of F in a mirror: what was on one side is now on the other.',
      es ? `El eje (la raya y punto) queda en medio: A está a ${cuenta(cuadros(d, 'es'))} del eje y A′ también, al otro lado.`
        : `The axis (the dash-dot line) is in the middle: A is ${cuenta(cuadros(d, 'en'))} from the axis and so is A′, on the other side.`,
    ];
  }
  return `${dibujoConAyuda(it, idioma)}${lista(pasos)}${respuesta(nombreMov(it.tipo, idioma), idioma)}`;
}

const RAZON_QUE = {
  'traslacion-por-simetria': { es: 'En la traslación la figura no se da la vuelta, y esta sí: está como en un espejo.', en: 'In a translation the shape is not flipped, and this one is: it is like a mirror image.' },
  'simetria-por-giro-180': { es: 'Un giro de 180° deja la figura del revés, pero no como en un espejo: en la simetría la figura se da la vuelta.', en: 'A 180° turn turns the shape upside down, but not as in a mirror: a reflection flips the shape over.' },
  'simetria-por-giro-90': { es: 'Un giro solo gira la figura: en una simetría se daría la vuelta, como en un espejo, y aquí no.', en: 'A rotation only turns the shape: in a reflection it would be flipped, like in a mirror, and here it is not.' },
  'giro-por-simetria': { es: 'Aquí la figura está dada la vuelta, como en un espejo: un giro solo la gira.', en: 'Here the shape is flipped, like in a mirror: a rotation only turns it.' },
  'giro-por-traslacion': { es: 'F′ mira hacia el mismo lado que F: no está girada, solo se ha movido.', en: 'F′ faces the same way as F: it is not turned, it has only moved.' },
  'simetria-por-traslacion': { es: 'F′ no está dada la vuelta: sigue mirando hacia el mismo lado, solo se ha movido.', en: 'F′ is not flipped: it still faces the same way, it has only moved.' },
  'traslacion-por-giro': { es: 'F′ no mira hacia el mismo lado que F: está girada.', en: 'F′ does not face the same way as F: it is turned.' },
};
export function feedbackQue(it, resp, error, idioma) {
  const es = idioma === 'es';
  // Punto y no dos puntos: cada razón es una frase entera, con su mayúscula («Has dicho giro: Aquí…» salía mal).
  return `${es ? `Has dicho ${nombreMov(resp, 'es')}. ` : `You said ${nombreMov(resp, 'en')}. `}${RAZON_QUE[error][idioma]} ${explicaQue(it, idioma)}`;
}

// ─── Ejercicio 2: Elige la imagen ──────────────────────────────────────────────

export function enunciadoElige(it, idioma) {
  const es = idioma === 'es';
  const q = es ? `¿Cuál de estas figuras es la imagen de F por ${MOV[it.pedido].art.es}?` : `Which of these shapes is the image of F after ${MOV[it.pedido].art.en}?`;
  return `<div class="figura-original"><p class="figura-original__rotulo">${TX.elige.original[idioma]}</p>${figuraSuelta(it.original, idioma, 'F')}</div>
    <p class="instruccion instruccion--enunciado">${q}</p>`;
}

export function explicaElige(it, idioma) {
  const es = idioma === 'es';
  const [w, h] = caja(normalizarFigura(it.original));
  const medida = es ? `F ocupa ${cuenta(`${w} cuadros de ancho y ${h} de alto`)}` : `F is ${cuenta(`${w} squares wide and ${h} high`)}`;
  const letra = LETRAS[it.buena];
  const quien = rol => it.candidatos.map((c, i) => (c.rol === rol ? LETRAS[i] : null)).find(Boolean);
  let regla;
  if (it.pedido === 'traslacion') {
    regla = es ? `En una traslación la figura solo se desplaza: no gira ni se da la vuelta. ${medida} y la imagen también, mirando al mismo lado.`
      : `In a translation the shape only slides: it does not turn or flip. ${medida} and the image is too, facing the same way.`;
  } else if (it.pedido === 'giro') {
    regla = it.kGiro === 2
      ? (es ? `En un giro la figura es la misma, pero girada. ${medida}; con media vuelta ocupa lo mismo y queda del revés.` : `In a rotation the shape is the same, but turned. ${medida}; after a half turn it takes up the same space and is upside down.`)
      : (es ? `En un giro la figura es la misma, pero girada. ${medida}; con un cuarto de vuelta ocupa ${cuenta(`${h} cuadros de ancho y ${w} de alto`)}.` : `In a rotation the shape is the same, but turned. ${medida}; after a quarter turn it is ${cuenta(`${h} squares wide and ${w} high`)}.`);
  } else {
    regla = es ? `En una simetría la figura se da la vuelta, como en un espejo: izquierda y derecha (o arriba y abajo) se cambian. ${medida} y la imagen también.`
      : `In a reflection the shape is flipped, like in a mirror: left and right (or up and down) change places. ${medida} and the image is too.`;
  }
  const otras = es
    ? `${LETRAS[it.buena]} es ${it.pedido === 'giro' ? 'el' : 'la'} ${nombreMov(it.pedido, 'es')}. ${['traslacion', 'giro', 'simetria'].filter(r => r !== it.pedido).map(r => `${quien(r)} es ${MOV[r].art.es}`).join(', ')}, y ${quien('otra')} no es igual que F (tiene un lado más largo o más corto).`
    : `${LETRAS[it.buena]} is the ${nombreMov(it.pedido, 'en')}. ${['traslacion', 'giro', 'simetria'].filter(r => r !== it.pedido).map(r => `${quien(r)} is ${MOV[r].art.en}`).join(', ')}, and ${quien('otra')} is not the same as F (it has one side longer or shorter).`;
  return `${lista([regla, otras])}${respuesta(letra, idioma)}`;
}

const NO_IGUAL = { es: 'no es igual que F: tiene un lado más largo o más corto', en: 'it is not the same as F: one side is longer or shorter' };
const POR_ROL = {
  traslacion: { es: 'mira hacia el mismo lado que F: es una traslación', en: 'it faces the same way as F: it is a translation' },
  giro: { es: 'está girada, no dada la vuelta: es un giro', en: 'it is turned, not flipped: it is a rotation' },
  simetria: { es: 'está dada la vuelta, como en un espejo: es una simetría', en: 'it is flipped, like in a mirror: it is a reflection' },
};
const razonElige = (rol, idioma) => (rol === 'otra' ? NO_IGUAL : POR_ROL[rol])[idioma];
export function feedbackElige(it, i, idioma) {
  const es = idioma === 'es';
  const razon = razonElige(it.candidatos[i].rol, idioma);
  return `${es ? `Has elegido la ${LETRAS[i]}: ` : `You picked shape ${LETRAS[i]}: `}${razon}. ${explicaElige(it, idioma)}`;
}

// ─── Ejercicio 3: Descríbelo ───────────────────────────────────────────────────

export function enunciadoDescribe(it, idioma) {
  const es = idioma === 'es';
  if (it.sub === 'a') {
    return `${dibujoSinAyuda(it, idioma)}<p class="instruccion instruccion--enunciado">${es
      ? 'F′ es la imagen de F por una traslación. ¿Cuántos cuadros se ha movido F y hacia dónde? (Si en un sentido no se mueve, escribe 0.)'
      : 'F′ is the image of F after a translation. How many squares has F moved, and which way? (If it does not move one way, write 0.)'}</p>`;
  }
  return `${dibujoGiro(it, idioma)}<p class="instruccion instruccion--enunciado">${es
    ? 'F′ es la imagen de F por un giro de centro O. ¿Qué giro es? (Horario: como las agujas del reloj; antihorario: al revés.)'
    : 'F′ is the image of F after a rotation about O. Which rotation is it? (Clockwise: the way the hands of a clock move; anticlockwise: the opposite way.)'}</p>`;
}

export function explicaDescribe(it, idioma) {
  const es = idioma === 'es';
  if (it.sub === 'a') {
    const pasos = [
      es ? 'Elige un vértice, A, y mira dónde está su imagen A′.' : 'Pick a corner, A, and look where its image A′ is.',
      it.dx !== 0 ? (es ? `En horizontal, de A a A′ hay ${cuenta(cuadros(Math.abs(it.dx), 'es'))} ${lado(it.dx > 0 ? 'derecha' : 'izquierda', 'es')}.` : `Across, from A to A′ there are ${cuenta(cuadros(Math.abs(it.dx), 'en'))} ${lado(it.dx > 0 ? 'derecha' : 'izquierda', 'en')}.`)
        : (es ? `En horizontal no se mueve: ${cuenta('0 cuadros')}.` : `Across it does not move: ${cuenta('0 squares')}.`),
      it.dy !== 0 ? (es ? `En vertical hay ${cuenta(cuadros(Math.abs(it.dy), 'es'))} ${lado(it.dy > 0 ? 'arriba' : 'abajo', 'es')}.` : `Up or down there are ${cuenta(cuadros(Math.abs(it.dy), 'en'))} ${lado(it.dy > 0 ? 'arriba' : 'abajo', 'en')}.`)
        : (es ? `En vertical no se mueve: ${cuenta('0 cuadros')}.` : `Up or down it does not move: ${cuenta('0 squares')}.`),
    ];
    return `${dibujoConAyuda(it, idioma)}${lista(pasos)}${respuesta(desplazamiento(it.dx, it.dy, idioma), idioma)}`;
  }
  const buena = buenaGiro(it);
  const pasos = [
    es ? 'Compara un lado de F que salga de O con el mismo lado de F′, que también sale de O.' : 'Compare a side of F that starts at O with the same side of F′, which also starts at O.',
    it.angulo === 180
      ? (es ? `Los dos lados quedan en la misma línea pero apuntando al contrario: es media vuelta, ${cuenta('180°')}, y da igual el sentido.` : `The two sides lie on the same line but point opposite ways: it is a half turn, ${cuenta('180°')}, and the direction does not matter.`)
      : (es ? `Los dos lados forman una esquina: es un cuarto de vuelta, ${cuenta(GIRO[`90-${it.sentido}`].es)}: va ${it.sentido === 'horario' ? 'como las agujas del reloj' : 'al revés que las agujas del reloj'}.`
        : `The two sides make a corner: it is a quarter turn, ${cuenta(GIRO[`90-${it.sentido}`].en)}: it goes ${it.sentido === 'horario' ? 'the way the hands of a clock move' : 'the opposite way to the hands of a clock'}.`),
  ];
  return `${dibujoConAyuda(it, idioma)}${lista(pasos)}${respuesta(GIRO[buena][idioma], idioma)}`;
}

/** Lo escrito en la traslación, dicho con palabras («3 cuadros a la derecha y 2 hacia arriba», «0 cuadros»). */
export const escritoTraslacion = (dxa, dya, idioma) => desplazamiento(dxa, dya, idioma) || (idioma === 'es' ? '0 cuadros' : '0 squares');

const RAZON_TRAS = {
  'izquierda-por-derecha': (it, i) => (i === 'es' ? `Has cambiado izquierda por derecha: F′ está ${lado(it.dx > 0 ? 'derecha' : 'izquierda', 'es')} de F.` : `You mixed up left and right: F′ is ${lado(it.dx > 0 ? 'derecha' : 'izquierda', 'en')} of F.`),
  'arriba-por-abajo': (it, i) => (i === 'es' ? `Has cambiado arriba por abajo: F′ está ${it.dy > 0 ? 'arriba' : 'abajo'} de F.` : `You mixed up up and down: F′ is ${it.dy > 0 ? 'above' : 'below'} F.`),
  'contar-desde-otro-vertice': (it, i) => (i === 'es' ? 'Cuenta siempre desde un vértice de F hasta ese mismo vértice de F′ (A y A′), no hasta otro distinto.' : 'Always count from a corner of F to the same corner of F′ (A and A′), not to a different one.'),
  'otro-valor': (it, i) => (i === 'es' ? 'Cuenta los cuadros entre A y A′, uno por uno.' : 'Count the squares between A and A′, one by one.'),
};
export function feedbackTraslacion(it, dxa, dya, error, idioma) {
  const es = idioma === 'es';
  return `${es ? 'Has escrito' : 'You wrote'}: ${escritoTraslacion(dxa, dya, idioma)}. ${RAZON_TRAS[error](it, idioma)} ${explicaDescribe(it, idioma)}`;
}

const RAZON_GIRO = {
  'sentido-contrario': () => ({ es: 'Es un cuarto de vuelta, sí, pero hacia el otro lado: el horario es el de las agujas del reloj.', en: 'It is a quarter turn, yes, but the other way: clockwise is the way the hands of a clock move.' }),
  '180-por-90': it => ({ es: `Media vuelta (180°) dejaría F del revés; aquí solo ha girado un cuarto de vuelta, ${GIRO[buenaGiro(it)].es}.`, en: `A half turn (180°) would leave F upside down; here it has only made a quarter turn, ${GIRO[buenaGiro(it)].en}.` }),
  '90-horario-por-180': () => RAZON_MEDIA_VUELTA,
  '90-antihorario-por-180': () => RAZON_MEDIA_VUELTA,
};
const RAZON_MEDIA_VUELTA = { es: 'Un cuarto de vuelta deja los lados en esquina; aquí quedan en la misma línea, al revés: es media vuelta, 180°.', en: 'A quarter turn leaves the sides at a corner; here they lie on the same line, opposite ways: it is a half turn, 180°.' };
export function feedbackGiro(it, op, error, idioma) {
  const es = idioma === 'es';
  return `${es ? `Has elegido ${GIRO[op].es}. ` : `You picked ${GIRO[op].en}. `}${RAZON_GIRO[error](it)[idioma]} ${explicaDescribe(it, idioma)}`;
}

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const L = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]];
const mueve = (v, dx, dy) => v.map(([x, y]) => [x + dx, y + dy]);
const ejemplo = (idioma, o) => figuraHtml(movimiento({ idioma, ancho: 10, alto: 7, rotulos: ['F', 'F′'], ...o }).svg);
const EJ = {
  traslacion: idioma => ejemplo(idioma, { tipo: 'traslacion', vertices: mueve(L, 1, 1), dx: 4, dy: 2 }),
  giro: idioma => ejemplo(idioma, { tipo: 'giro', vertices: mueve(L, 2, 3), centro: [2, 3], angulo: 90, sentido: 'horario' }),
  simetria: idioma => ejemplo(idioma, { tipo: 'simetria', vertices: mueve(L, 1, 1), eje: ['vertical', 5] }),
};

export const INTRO = {
  que: {
    es: `<h2>Cómo se hace</h2>
      <p>Hay tres movimientos. Mira cómo está F′ respecto de F:</p>
      ${EJ.traslacion('es')}<p><strong>Traslación</strong>: F′ mira hacia el mismo lado; solo se ha desplazado (aquí, ${desplazamiento(4, 2, 'es')}).</p>
      ${EJ.giro('es')}<p><strong>Giro</strong>: F′ está girada alrededor del punto O (aquí, ${cuenta('90° horario')}, como las agujas del reloj).</p>
      ${EJ.simetria('es')}<p><strong>Simetría</strong>: F′ está dada la vuelta, como en un espejo; el eje es la raya y punto.</p>
      <p>Ojo: en la tarea no verás el vector, el centro ni el eje: tendrás que mirar cómo está F′.</p>`,
    en: `<h2>How it works</h2>
      <p>There are three transformations. Look at how F′ is placed compared with F:</p>
      ${EJ.traslacion('en')}<p><strong>Translation</strong>: F′ faces the same way; it has only slid (here, ${desplazamiento(4, 2, 'en')}).</p>
      ${EJ.giro('en')}<p><strong>Rotation</strong>: F′ is turned about the point O (here, ${cuenta('90° clockwise')}, the way the hands of a clock move).</p>
      ${EJ.simetria('en')}<p><strong>Reflection</strong>: F′ is flipped, like in a mirror; the axis is the dash-dot line.</p>
      <p>Careful: in the task you will not see the vector, the centre or the axis: you have to look at how F′ is placed.</p>`,
  },
  elige: {
    es: `<h2>Cómo se hace</h2>
      <p>Mira F y piensa qué haría el movimiento:</p>
      <ul><li><strong>Traslación</strong>: F se desplaza y mira hacia el mismo lado.</li>
      <li><strong>Giro</strong>: F es la misma, pero girada.</li>
      <li><strong>Simetría</strong>: F está dada la vuelta, como en un espejo.</li></ul>
      <p>Una de las cuatro no es igual que F: tiene un lado más largo o más corto. Esa no vale nunca.</p>
      ${EJ.simetria('es')}<p>Ejemplo: F′ es la imagen de F por una simetría: está dada la vuelta.</p>`,
    en: `<h2>How it works</h2>
      <p>Look at F and think what the transformation would do:</p>
      <ul><li><strong>Translation</strong>: F slides and faces the same way.</li>
      <li><strong>Rotation</strong>: F is the same, but turned.</li>
      <li><strong>Reflection</strong>: F is flipped, like in a mirror.</li></ul>
      <p>One of the four is not the same as F: one side is longer or shorter. That one is never right.</p>
      ${EJ.simetria('en')}<p>Example: F′ is the image of F after a reflection: it is flipped.</p>`,
  },
  describe: {
    es: `<h2>Cómo se hace</h2>
      <p><strong>Traslación</strong>: cuenta los cuadros de un vértice de F a ese mismo vértice de F′, primero en horizontal y luego en vertical.</p>
      ${EJ.traslacion('es')}<p>Aquí: ${desplazamiento(4, 2, 'es')}. Si en un sentido no se mueve, escribe ${cuenta('0')}.</p>
      <p><strong>Giro</strong>: compara un lado de F con el mismo lado de F′. Si forman una esquina, es ${cuenta('90° horario')} (si va como las agujas del reloj) o ${cuenta('90° antihorario')} (si va al revés); si están en línea y al revés, es ${cuenta('180°')}.</p>`,
    en: `<h2>How it works</h2>
      <p><strong>Translation</strong>: count the squares from a corner of F to the same corner of F′, first across and then up or down.</p>
      ${EJ.traslacion('en')}<p>Here: ${desplazamiento(4, 2, 'en')}. If it does not move one way, write ${cuenta('0')}.</p>
      <p><strong>Rotation</strong>: compare a side of F with the same side of F′. If they make a corner, it is ${cuenta('90° clockwise')} (if it goes the way the hands of a clock move) or ${cuenta('90° anticlockwise')} (if it goes the opposite way); if they lie on a line, opposite ways, it is ${cuenta('180°')}.</p>`,
  },
};
