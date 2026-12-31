// «Cuenta los ejes»: textos propios, siempre { es, en }. Inglés sencillo (line of symmetry, fold, halves). Las
// figuras son de `geometria.js` (figuraEjes, circulo, letra): nunca un SVG escrito aquí.

import { figuraEjes, circulo, letra, verticesDe } from '../_comun/geometria.js';
import {
  INFINITOS, nombreFig, numeroEjes, ejesFig, paraFiguraEjes, rectaParaDibujar, buenasTres, clasificarVertical,
} from './logica.js';

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
export const figuraHtml = svg => `<div class="figura-geo">${svg}</div>`;

export const numTxt = (v, idioma) => (v === INFINITOS ? (idioma === 'es' ? 'infinitos' : 'infinitely many') : String(v));
const ejesTxt = (n, idioma) => (n === INFINITOS ? (idioma === 'es' ? 'infinitos ejes' : 'infinitely many lines of symmetry')
  : idioma === 'es' ? (n === 1 ? '1 eje' : `${n} ejes`) : (n === 1 ? '1 line of symmetry' : `${n} lines of symmetry`));

export const TX = {
  uno: {
    nombre: { es: '¿Cuántos ejes tiene?', en: 'How many lines of symmetry?' },
    detalle: { es: 'Cuenta las rectas por las que puedes doblar la figura', en: 'Count the lines you can fold the shape along' },
    instruccion: { es: '¿Cuántos ejes de simetría tiene esta figura?', en: 'How many lines of symmetry does this shape have?' },
  },
  dos: {
    nombre: { es: '¿Es un eje de simetría?', en: 'Is it a line of symmetry?' },
    detalle: { es: 'Mira si la recta de trazos parte la figura en dos mitades que coinciden', en: 'Check if the dashed line splits the shape into two halves that match' },
    instruccion: { es: '¿Es la recta de trazos un eje de simetría de esta figura?', en: 'Is the dashed line a line of symmetry of this shape?' },
    si: { es: 'Sí', en: 'Yes' }, no: { es: 'No', en: 'No' },
  },
  tres: {
    nombre: { es: '¿Cuáles tienen eje?', en: 'Which ones have a line of symmetry?' },
    detalle: { es: 'Marca todas las que se pueden doblar y coinciden', en: 'Mark all the ones you can fold so that the halves match' },
    alguno: { es: 'Marca todas las que tienen al menos un eje de simetría.', en: 'Mark all the ones that have at least one line of symmetry.' },
    alguno_letras: { es: 'Marca todas las letras que tienen al menos un eje de simetría.', en: 'Mark all the letters that have at least one line of symmetry.' },
    vertical: { es: 'Marca todas las que tienen un eje de simetría vertical.', en: 'Mark all the ones that have a vertical line of symmetry.' },
    vertical_letras: { es: 'Marca todas las letras que tienen un eje de simetría vertical.', en: 'Mark all the letters that have a vertical line of symmetry.' },
  },
};

// ─── Figuras ───────────────────────────────────────────────────────────────────

const ALT_CIRCULO = { es: 'Un círculo.', en: 'A circle.' };

/** La figura de un ítem. `ejes: true` dibuja sus ejes (solo en las explicaciones). */
export function dibujar(f, idioma, { giro = 0, ejes = false, recta = null } = {}) {
  if (f.tipo === 'letra') return letra({ le: f.le, ejes, idioma }).svg;
  if (f.tipo === 'circulo') {
    return circulo(ejes
      ? { elementos: ['centro', 'diametro'], angulos: { diametro: 25 + giro }, idioma, alt: { es: 'Un círculo con varios ejes: cualquier diámetro.', en: 'A circle with several lines of symmetry: any diameter.' } }
      : { elementos: ['centro'], idioma, alt: ALT_CIRCULO }).svg;
  }
  return figuraEjes({ ...paraFiguraEjes(f), marcas: true, giro, ejes, idioma, ...(recta ? { recta: rectaParaDibujar(recta) } : {}) }).svg;
}

// ─── Qué dice la explicación de cada figura ────────────────────────────────────

const ORIENTACION = { vertical: { es: 'vertical', en: 'vertical' }, horizontal: { es: 'horizontal', en: 'horizontal' } };

/** Una frase con los ejes de una figura y por qué (con las diagonales, según la figura). */
export function descEjes(f, idioma) {
  const es = idioma === 'es';
  const n = numeroEjes(f);
  const nom = nombreFig(f, idioma);
  switch (f.tipo) {
    case 'rectangulo': return es ? 'El rectángulo tiene 2 ejes: los que pasan por los puntos medios de los lados opuestos. Sus diagonales no son ejes: al doblar por una, las dos partes no coinciden.'
      : 'The rectangle has 2 lines of symmetry: the ones through the midpoints of opposite sides. Its diagonals are not lines of symmetry: if you fold along one, the two parts do not match.';
    case 'cuadrado': return es ? 'El cuadrado tiene 4 ejes: 2 por los puntos medios de los lados opuestos y 2 por las diagonales.'
      : 'The square has 4 lines of symmetry: 2 through the midpoints of opposite sides and 2 along the diagonals.';
    case 'rombo': return es ? 'El rombo tiene 2 ejes: sus dos diagonales. Las rectas por los puntos medios de los lados no lo son.'
      : 'The rhombus has 2 lines of symmetry: its two diagonals. The lines through the midpoints of the sides are not.';
    case 'romboide': return es ? 'El romboide no tiene ningún eje: ni por las diagonales ni por los puntos medios de los lados, las dos partes no coinciden al doblar.'
      : 'The rhomboid has no lines of symmetry: along the diagonals or through the midpoints of the sides, the two parts do not match.';
    case 'trapecio': case 'trapecio-tumbado': return es ? 'El trapecio isósceles tiene 1 eje: el que pasa por los puntos medios de sus dos bases (los lados paralelos).'
      : 'The isosceles trapezium has 1 line of symmetry: the one through the midpoints of its two bases (the parallel sides).';
    case 'trapecio-rectangulo': case 'trapecio-escaleno': return es ? `El ${nom} no tiene ningún eje: sus lados no iguales impiden que las dos partes coincidan.`
      : `The ${nom} has no lines of symmetry: its unequal sides stop the two parts matching.`;
    case 'equilatero': return es ? 'El triángulo equilátero tiene 3 ejes: cada uno pasa por un vértice y por el punto medio del lado de enfrente.'
      : 'The equilateral triangle has 3 lines of symmetry: each goes through a corner and the midpoint of the opposite side.';
    case 'isosceles': case 'isosceles-tumbado': return es ? 'El triángulo isósceles tiene 1 eje: el que va del vértice donde se juntan los dos lados iguales al punto medio del lado desigual.'
      : 'The isosceles triangle has 1 line of symmetry: the one from the corner where the two equal sides meet to the midpoint of the unequal side.';
    case 'escaleno': return es ? 'El triángulo escaleno no tiene ningún eje: sus tres lados son distintos.'
      : 'The scalene triangle has no lines of symmetry: its three sides are different.';
    case 'regular': return es ? `El ${nom} tiene ${n} ejes, tantos como lados${n % 2 === 0 ? `: ${n / 2} por vértices opuestos y ${n / 2} por los puntos medios de lados opuestos` : ': cada uno por un vértice y el punto medio del lado de enfrente'}.`
      : `The ${nom} has ${n} lines of symmetry, as many as sides${n % 2 === 0 ? `: ${n / 2} through opposite corners and ${n / 2} through the midpoints of opposite sides` : ': each through a corner and the midpoint of the opposite side'}.`;
    case 'circulo': return es ? 'El círculo tiene infinitos ejes: cualquier recta que pasa por el centro es un eje.'
      : 'The circle has infinitely many lines of symmetry: any line through the centre is one.';
    case 'letra': {
      const o = ejesFig(f).ejes.map(e => e.orientacion);
      if (n === 0) return es ? `La letra ${f.le} no tiene ningún eje: al doblarla por cualquier recta, las dos partes no coinciden.`
        : `The letter ${f.le} has no lines of symmetry: whichever way you fold it, the two parts do not match.`;
      if (n === 1) return es ? `La letra ${f.le} tiene 1 eje, ${ORIENTACION[o[0]].es}.` : `The letter ${f.le} has 1 line of symmetry, ${ORIENTACION[o[0]].en}.`;
      return es ? `La letra ${f.le} tiene 2 ejes: uno vertical y otro horizontal.` : `The letter ${f.le} has 2 lines of symmetry: one vertical and one horizontal.`;
    }
    default: return '';
  }
}

const MOTIVO_UNO = {
  'contar-diagonales-rectangulo': { es: 'Las diagonales de un rectángulo no son ejes: al doblar por una, las dos partes no coinciden.', en: 'The diagonals of a rectangle are not lines of symmetry: if you fold along one, the two parts do not match.' },
  'olvidar-diagonales-cuadrado': { es: 'En el cuadrado, las diagonales sí son ejes: hay que contarlas.', en: 'In a square, the diagonals are lines of symmetry: count them.' },
  'ejes-en-el-romboide': { es: 'El romboide no tiene ejes: al doblarlo por cualquier recta, las dos partes no coinciden.', en: 'A rhomboid has no lines of symmetry: whichever way you fold it, the two parts do not match.' },
  'lados-por-ejes': { es: 'Has contado los lados, pero hay que contar los ejes: las rectas por las que doblas y las dos partes coinciden.', en: 'You counted the sides, but you have to count the lines of symmetry: the lines you fold along so that the two parts match.' },
  'la-mitad': { es: 'Has contado solo una clase de ejes (los que pasan por vértices o los que pasan por lados): hay que contar las dos.', en: 'You counted only one kind of line (through corners, or through sides): count both kinds.' },
  'contar-dos-veces': { es: 'Cada eje se cuenta una sola vez, aunque toque la figura por dos sitios.', en: 'Count each line once, even if it touches the shape in two places.' },
  'n-menos-o-mas-uno': { es: 'Te has equivocado en uno: dobla la figura por cada recta posible y cuenta las que coinciden.', en: 'You are one out: fold the shape along each possible line and count the ones that match.' },
  'solo-uno': { es: 'Mira otra vez: no todas las figuras tienen un solo eje.', en: 'Look again: not every shape has just one line of symmetry.' },
  'ninguno-por-alguno': { es: 'Esta figura sí tiene ejes: busca rectas por las que, al doblar, una parte cae justo sobre la otra.', en: 'This shape does have lines of symmetry: look for lines where one part falls exactly on the other when you fold.' },
  'ejes-a-ojo': { es: 'Cuenta solo las rectas por las que, al doblar, las dos partes coinciden.', en: 'Count only the lines where the two parts match when you fold.' },
  'numero-finito-en-el-circulo': { es: 'En un círculo, cualquier recta por el centro es un eje: no se pueden contar.', en: 'In a circle, any line through the centre is a line of symmetry: you cannot count them.' },
  'infinitos-por-muchos-lados': { es: 'Un polígono regular, aunque tenga muchos lados, tiene tantos ejes como lados.', en: 'A regular polygon, even with many sides, has as many lines of symmetry as sides.' },
};

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

export const enunciadoUno = (it, idioma) => `${figuraHtml(dibujar(it.fig, idioma, { giro: it.giro }))}<p class="instruccion instruccion--enunciado">${TX.uno.instruccion[idioma]}</p>`;

export function explicaUno(it, idioma) {
  const es = idioma === 'es';
  const pasos = [
    es ? 'Un eje de simetría es una recta por la que doblas la figura y las dos mitades coinciden.' : 'A line of symmetry is a line you can fold the shape along so that the two halves match.',
    descEjes(it.fig, idioma),
  ];
  return `${figuraHtml(dibujar(it.fig, idioma, { giro: it.giro, ejes: true }))}${lista(pasos)}${respuesta(numTxt(it.n, idioma), idioma)}`;
}
export function feedbackUno(it, i, idioma) {
  const es = idioma === 'es';
  const elegido = numTxt(it.opciones[i], idioma);
  const motivo = MOTIVO_UNO[it.errores[i]]?.[idioma] ?? '';
  return `${es ? `Has elegido ${elegido}. ` : `You picked ${elegido}. `}${motivo} ${explicaUno(it, idioma)}`;
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

export const figuraDos = (it, idioma) => dibujar(it.fig, idioma, { recta: it.recta });
export const enunciadoDos = (it, idioma) => `${figuraHtml(figuraDos(it, idioma))}<p class="instruccion instruccion--enunciado">${TX.dos.instruccion[idioma]}</p>`;

const MOTIVO_NO = {
  'diagonal-rectangulo': { es: 'La recta es una diagonal. Al doblar el rectángulo por una diagonal, las dos partes no coinciden: no es un eje.', en: 'The line is a diagonal. If you fold the rectangle along a diagonal, the two parts do not match: it is not a line of symmetry.' },
  'paralela-desplazada': { es: 'La recta es paralela a un eje, pero no pasa por el centro: una parte queda más grande que la otra y no coinciden al doblar.', en: 'The line is parallel to a line of symmetry, but it does not go through the middle: one part is bigger than the other, so they do not match.' },
  'puntos-medios-rombo': { es: 'La recta pasa por los puntos medios de dos lados opuestos. Parte el rombo en dos mitades iguales, pero al doblar no coinciden: no es un eje.', en: 'The line goes through the midpoints of two opposite sides. It cuts the rhombus into two equal halves, but they do not match when you fold: it is not a line of symmetry.' },
  'puntos-medios-romboide': { es: 'La recta pasa por los puntos medios de dos lados opuestos. Parte el romboide en dos mitades iguales, pero al doblar no coinciden: no es un eje.', en: 'The line goes through the midpoints of two opposite sides. It cuts the rhomboid into two equal halves, but they do not match when you fold: it is not a line of symmetry.' },
  'diagonal-romboide': { es: 'La recta es una diagonal. El romboide no tiene ejes: al doblar por una diagonal, las dos partes no coinciden.', en: 'The line is a diagonal. The rhomboid has no lines of symmetry: if you fold along a diagonal, the two parts do not match.' },
  'diagonal-trapecio': { es: 'La recta es una diagonal. Al doblar el trapecio por ella, las dos partes no coinciden: su único eje pasa por los puntos medios de las bases.', en: 'The line is a diagonal. If you fold the trapezium along it, the two parts do not match: its only line of symmetry goes through the midpoints of the bases.' },
  'mediana-escaleno': { es: 'La recta va de un vértice al punto medio del lado de enfrente. El triángulo escaleno no tiene ejes: al doblar, las dos partes no coinciden.', en: 'The line goes from a corner to the midpoint of the opposite side. The scalene triangle has no lines of symmetry: the two parts do not match.' },
  'mediana-isosceles': { es: 'La recta sale de un vértice de la base. En el triángulo isósceles solo es eje la que sale del vértice de los dos lados iguales.', en: 'The line starts at a corner of the base. In the isosceles triangle, only the line from the corner of the two equal sides is a line of symmetry.' },
};
const MOTIVO_SI = {
  'eje-vertical': { es: 'La recta pasa por el medio de la figura: al doblar, una mitad cae justo sobre la otra.', en: 'The line goes through the middle of the shape: if you fold, one half falls exactly on the other.' },
  'eje-horizontal': { es: 'La recta pasa por el medio de la figura: al doblar, una mitad cae justo sobre la otra.', en: 'The line goes through the middle of the shape: if you fold, one half falls exactly on the other.' },
  'diagonal-cuadrado': { es: 'Es una diagonal del cuadrado, y en el cuadrado las diagonales sí son ejes: al doblar, las dos mitades coinciden.', en: 'It is a diagonal of the square, and in a square the diagonals are lines of symmetry: the two halves match.' },
  'diagonal-rombo': { es: 'Es una diagonal del rombo, y en el rombo las diagonales sí son ejes: al doblar, las dos mitades coinciden.', en: 'It is a diagonal of the rhombus, and in a rhombus the diagonals are lines of symmetry: the two halves match.' },
  'eje-equilatero': { es: 'La recta pasa por un vértice y por el punto medio del lado de enfrente: al doblar, las dos mitades coinciden.', en: 'The line goes through a corner and the midpoint of the opposite side: if you fold, the two halves match.' },
};
const SI_NO = { si: { es: 'sí', en: 'yes' }, no: { es: 'no', en: 'no' } };
export const motivoDos = (it, idioma) => (it.esEje ? MOTIVO_SI : MOTIVO_NO)[it.recta.id][idioma];

export function explicaDos(it, idioma) {
  const es = idioma === 'es';
  const pasos = [
    es ? 'Imagina que doblas la figura por la recta de trazos.' : 'Imagine you fold the shape along the dashed line.',
    es ? 'Mira si una mitad cae justo encima de la otra.' : 'See if one half falls exactly on top of the other.',
    motivoDos(it, idioma),
  ];
  return `${figuraHtml(figuraDos(it, idioma))}${lista(pasos)}${respuesta(SI_NO[it.esEje ? 'si' : 'no'][idioma], idioma)}`;
}
export function feedbackDos(it, elegida, idioma) {
  const es = idioma === 'es';
  return `${es ? `Has dicho «${SI_NO[elegida].es}». ` : `You said “${SI_NO[elegida].en}”. `}${explicaDos(it, idioma)}`;
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

export const tarjetaTres = (it, i, idioma) => dibujar(it.figuras[i], idioma, { giro: it.giros[i] });
export const instruccionTres = (it, idioma) => TX.tres[it.tipo === 'letras' ? `${it.pregunta}_letras` : it.pregunta][idioma];
export const enunciadoTres = (it, idioma) => `<p class="instruccion instruccion--enunciado">${instruccionTres(it, idioma)}</p>`;

// Las figuras, con su artículo («Has marcado el círculo», «the circle»); todos sus nombres son masculinos. Las
// letras, también («la Q», «the letter Q»), como en la introducción («la A tiene un eje vertical»).
const refTres = (f, idioma) => (f.tipo === 'letra' ? `${idioma === 'es' ? 'la' : 'the letter'} ${f.le}`
  : `${idioma === 'es' ? 'el' : 'the'} ${nombreFig(f, idioma)}`);
const mayuscula = t => t.charAt(0).toUpperCase() + t.slice(1);
/** Qué ejes tiene cada figura, en la frase que lleva la explicación (según la pregunta). */
export function cortaEjes(f, pregunta, idioma) {
  const es = idioma === 'es';
  const n = numeroEjes(f);
  if (pregunta === 'vertical') {
    const c = clasificarVertical(f);
    if (c === 'vertical') return es ? 'tiene un eje vertical' : 'has a vertical line of symmetry';
    if (c === 'ninguno') return es ? 'no tiene ningún eje' : 'has no lines of symmetry';
    return es ? 'solo tiene un eje horizontal, no vertical' : 'has only a horizontal line of symmetry, not a vertical one';
  }
  if (n === 0) return es ? 'no tiene ningún eje' : 'has no lines of symmetry';
  return es ? `tiene ${ejesTxt(n, idioma)}` : `has ${ejesTxt(n, idioma)}`;
}

export function explicaTres(it, idioma) {
  const es = idioma === 'es';
  const buenas = buenasTres(it);
  // Se dibujan los ejes de toda figura que tenga alguno, también de las que no valen («solo tiene un eje horizontal»).
  const cuadros = it.figuras.map((f, i) => `<div class="tarjeta tarjeta--explica">${dibujar(f, idioma, { giro: it.giros[i], ejes: numeroEjes(f) !== 0 })}</div>`).join('');
  const pasos = [
    es ? 'Imagina que doblas cada figura por una recta y miras si las dos partes coinciden.' : 'Imagine you fold each shape along a line and see if the two parts match.',
    mayuscula(`${it.figuras.map(f => `${refTres(f, idioma)} ${cortaEjes(f, it.pregunta, idioma)}`).join('; ')}.`),
  ];
  const buenasNombres = it.figuras.filter((f, i) => buenas[i]).map(f => refTres(f, idioma));
  return `<div class="tarjetas tarjetas--explica">${cuadros}</div>${lista(pasos)}${respuesta(buenasNombres.join(es ? ', ' : ', '), idioma)}`;
}
export function feedbackTres(it, marcadas, idioma) {
  const es = idioma === 'es';
  const buenas = buenasTres(it);
  const frases = [];
  it.figuras.forEach((f, i) => {
    const marca = marcadas.includes(i);
    if (marca && !buenas[i]) frases.push(es ? `Has marcado ${refTres(f, idioma)}, pero ${cortaEjes(f, it.pregunta, idioma)}.` : `You marked ${refTres(f, idioma)}, but it ${cortaEjes(f, it.pregunta, idioma)}.`);
    if (!marca && buenas[i]) frases.push(es ? `Te has dejado ${refTres(f, idioma)}: ${cortaEjes(f, it.pregunta, idioma)}.` : `You missed ${refTres(f, idioma)}: it ${cortaEjes(f, it.pregunta, idioma)}.`);
  });
  return `${frases.join(' ')} ${explicaTres(it, idioma)}`;
}

// ─── Introducciones ────────────────────────────────────────────────────────────

const rect = verticesDe('rectangulo', { base: 7, altura: 3 });
const EJEMPLO1 = idioma => figuraEjes({ vertices: rect, marcas: true, ejes: true, idioma }).svg;
const EJEMPLO2 = idioma => figuraEjes({ vertices: rect, marcas: true, idioma, recta: { punto: [3.5, 1.5], direccion: [0, 1] } }).svg;
const EJEMPLO3 = idioma => letra({ le: 'A', ejes: true, idioma }).svg;
export const INTRO = {
  uno: {
    es: `<h2>Cómo se hace</h2>${figuraHtml(EJEMPLO1('es'))}<p>Un <strong>eje de simetría</strong> es una recta por la que doblas la figura y las dos mitades coinciden. Ejemplo: el rectángulo tiene <strong>2 ejes</strong>. Sus diagonales no lo son.</p>`,
    en: `<h2>How it works</h2>${figuraHtml(EJEMPLO1('en'))}<p>A <strong>line of symmetry</strong> is a line you fold the shape along so that the two halves match. Example: the rectangle has <strong>2 lines of symmetry</strong>. Its diagonals are not.</p>`,
  },
  dos: {
    es: `<h2>Cómo se hace</h2>${figuraHtml(EJEMPLO2('es'))}<p>Imagina que doblas la figura por la recta de trazos. Si una mitad cae justo sobre la otra, <strong>sí</strong> es un eje. Ejemplo: esta recta pasa por el medio del rectángulo y es un eje.</p>`,
    en: `<h2>How it works</h2>${figuraHtml(EJEMPLO2('en'))}<p>Imagine you fold the shape along the dashed line. If one half falls exactly on the other, it <strong>is</strong> a line of symmetry. Example: this line goes through the middle of the rectangle and is a line of symmetry.</p>`,
  },
  tres: {
    es: `<h2>Cómo se hace</h2>${figuraHtml(EJEMPLO3('es'))}<p>Toca todas las figuras que tengan algún eje de simetría y pulsa «Comprobar». Ejemplo: la A tiene un eje vertical.</p>`,
    en: `<h2>How it works</h2>${figuraHtml(EJEMPLO3('en'))}<p>Tap all the shapes that have a line of symmetry and press “Check”. Example: the A has a vertical line of symmetry.</p>`,
  },
};
