// Textos de «Semejanza y Tales» de 2.º (ficha 41 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/geometria2.js';
import {
  txt, medida, nombreError, ERRORES_USADOS, contexto4, resultado1, ladosOrig, ladoCopia, lados2, resultado2, vals3, resultado3,
  resultado4, resultado5, unidadRespuesta5, cuad, CONTEXTO5,
} from './logica.js';

const P = (es, en) => ({ es, en });
const Q = x => G.exacto(x);
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucion = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;

// --- Figuras ------------------------------------------------------------------------------------

const NOMBRE_LADO = { triangulo: ['AB', 'BC', 'CA'], rectangulo: ['AB', 'BC', 'CD', 'DA'] };
const nombreLado = (it, j) => NOMBRE_LADO[it.forma][j];
const vacio = it => ladosOrig(it).map(() => null);
const con = (it, ...pares) => { const r = vacio(it); for (const [j, v] of pares) r[j] = v; return r; };
const figuraForma = (it, idioma, original, copia) => G.semejantes({
  forma: it.forma, ...(it.forma === 'triangulo' ? { lados: it.lados } : { base: it.base, altura: it.altura }),
  k: it.k, unidad: it.unidad, idioma, rotulos: { original, copia },
});

export function figura(it, idioma = 'es') {
  const u = it.unidad;
  switch (it.ej) {
    case 1: return figuraForma(it, idioma, con(it, [it.j, true]), con(it, [it.j, true]));
    case 2: {
      const enCopia = it.donde === 'copia';
      return figuraForma(it, idioma, con(it, [it.i, true], [it.j, enCopia ? true : 'x']), con(it, [it.i, true], [it.j, enCopia ? 'x' : true]));
    }
    case 3: {
      if (it.variante === 'rectas') {
        const v = vals3(it).map((x, m) => (m === it.x ? null : x));
        return G.talesRectas({ a1: v[0], a2: v[1], b1: v[2], b2: v[3], unidad: u, idioma });
      }
      const peq = it.variante === 'peq';
      return G.talesTriangulos({ ladoPeq: Q(it.p), tramo: Q(it.t), otroGrande: Q(it.AC), baseGrande: Q(it.B), unidad: u, idioma,
        rotulos: { ladoPeq: true, tramo: true, basePeq: peq ? 'x' : true, baseGrande: peq ? true : 'x' } });
    }
    case 4: {
      const ctx = contexto4(it);
      if (ctx.tipo !== 'sombra') return null;
      const d = it.caso.datos, alt = it.caso.pregunta === 'altura';
      return G.sombras({ h1: d.h1.valor, s1: d.s1.valor, h2: alt ? null : d.h2.valor, s2: alt ? d.s2.valor : null, unidad: 'm', idioma, objetos: [ctx.ref, ctx.objeto] });
    }
    default:
      if (it.tipo.startsWith('razon')) return figuraForma(it, idioma, con(it, [it.j, true]), con(it, [it.j, true]));
      return null;
  }
}

// --- Enunciados -----------------------------------------------------------------------------------

const ENTRADA = P('Escribe la razón como fracción (3/2) o como decimal (1,5).', 'Write the ratio as a fraction (3/2) or as a decimal (1.5).');

export const enunciado1 = (it, idioma) => {
  const es = idioma === 'es', c = it.sentido === 'copia';
  const t = es
    ? `Las dos figuras son semejantes. Halla la razón de semejanza de la figura de la ${c ? 'derecha respecto a la de la izquierda (derecha : izquierda)' : 'izquierda respecto a la de la derecha (izquierda : derecha)'}.`
    : `The two shapes are similar. Find the scale factor of the ${c ? 'right-hand shape compared with the left-hand one (right : left)' : 'left-hand shape compared with the right-hand one (left : right)'}.`;
  return `${problema(t)}${pregunta(ENTRADA[idioma])}`;
};
export const enunciado2 = (it, idioma) => problema(idioma === 'en'
  ? `The two shapes are similar. Find the length of the side marked x${it.donde === 'copia' ? ' (right-hand shape)' : ' (left-hand shape)'}.`
  : `Las dos figuras son semejantes. Halla la longitud del lado marcado con x (figura de la ${it.donde === 'copia' ? 'derecha' : 'izquierda'}).`);
export const enunciado3 = (it, idioma) => problema(it.variante === 'rectas'
  ? (idioma === 'en' ? 'Two lines are cut by three parallel (dashed) lines. Use Thales’ theorem to find x.' : 'Dos rectas están cortadas por tres rectas paralelas (a trazos). Usa el teorema de Tales para hallar x.')
  : (idioma === 'en' ? 'In triangle ABC, the segment B′C′ is parallel to BC. Use Thales’ theorem to find x.' : 'En el triángulo ABC, el segmento B′C′ es paralelo a BC. Usa el teorema de Tales para hallar x.'));
export const enunciado4 = (it, idioma) => problema(G.enunciado(contexto4(it), it.caso, idioma));
export const enunciado5 = (it, idioma) => {
  const es = idioma === 'es', m = (x, u) => medida(x, u, idioma);
  switch (it.tipo) {
    case 'razon-perimetros':
      return `${problema(es ? 'Las dos figuras son semejantes. ¿En qué razón están sus perímetros (derecha : izquierda)?' : 'The two shapes are similar. What is the ratio of their perimeters (right : left)?')}${pregunta(ENTRADA[idioma])}`;
    case 'razon-areas':
      return `${problema(es ? 'Las dos figuras son semejantes. ¿En qué razón están sus áreas (derecha : izquierda)?' : 'The two shapes are similar. What is the ratio of their areas (right : left)?')}${pregunta(ENTRADA[idioma])}`;
    case 'perimetro':
      return problema(es ? `Una figura tiene un perímetro de ${m(it.valor, it.unidad)}. Otra figura semejante a ella tiene razón de semejanza k = ${txt(it.k, idioma)}. ¿Cuánto mide el perímetro de la segunda?`
        : `A shape has a perimeter of ${m(it.valor, it.unidad)}. Another shape similar to it has a scale factor of k = ${txt(it.k, idioma)}. What is the perimeter of the second shape?`);
    case 'area':
      return problema(es ? `Una figura tiene un área de ${m(it.valor, cuad(it.unidad))}. Otra figura semejante a ella tiene razón de semejanza k = ${txt(it.k, idioma)}. ¿Cuánto mide el área de la segunda?`
        : `A shape has an area of ${m(it.valor, cuad(it.unidad))}. Another shape similar to it has a scale factor of k = ${txt(it.k, idioma)}. What is the area of the second shape?`);
    default: return problema(G.enunciado(CONTEXTO5, it.caso, idioma));
  }
};

// --- Explicaciones ---------------------------------------------------------------------------------

const homologos = (it, j) => P(`Se buscan los lados homólogos (los que se corresponden): ${nombreLado(it, j)} y ${nombreLado(it, j)}′.`, `Find the homologous sides (the ones that match): ${nombreLado(it, j)} and ${nombreLado(it, j)}′.`);
const pasosG = (tt, pasos) => pasos.map(p => cuenta(tt(p)));

export function explica1(it, { tt, idioma }) {
  const t = x => txt(x, idioma), o = ladosOrig(it)[it.j], c = ladoCopia(it, it.j), res = resultado1(it);
  const cuentaK = it.sentido === 'copia' ? `k = ${t(c)} : ${t(o)} = ${t(res)}` : `k = ${t(o)} : ${t(c)} = ${t(res)}`;
  const pasos = [tt(homologos(it, it.j)), cuenta(cuentaK),
    tt(P('La razón de la derecha a la izquierda y la de la izquierda a la derecha son inversas: mira cuál te piden.', 'The ratio from right to left and from left to right are inverses of each other: check which one you are asked for.'))];
  return `${lista(pasos)}${solucion(tt, `k = ${t(res)}`)}`;
}

export function explica2(it, { tt, idioma }) {
  const { oi, ci, oj, cj } = lados2(it), enCopia = it.donde === 'copia';
  const r = G.ladoQueFalta(enCopia ? [oi, oj] : [oi, null], enCopia ? [ci, null] : [ci, cj], { unidad: it.unidad });
  const pasos = [tt(homologos(it, it.i)), ...pasosG(tt, r.pasos)];
  return `${lista(pasos)}${solucion(tt, medida(resultado2(it), it.unidad, idioma))}`;
}

export function explica3(it, { tt, idioma }) {
  let pasos;
  if (it.variante === 'rectas') {
    const v = vals3(it).map((x, m) => (m === it.x ? null : x));
    pasos = [tt(P('Las paralelas dividen las dos rectas en tramos proporcionales: a1 : a2 = b1 : b2.', 'The parallel lines cut the two lines into proportional pieces: a1 : a2 = b1 : b2.')), ...pasosG(tt, G.tales(...v, { unidad: it.unidad }).pasos)];
  } else {
    const peq = it.variante === 'peq';
    const r = G.talesTriangulo({ ladoPeq: Q(it.p), tramo: Q(it.t), otroPeq: peq ? null : Q(it.b), otroGrande: peq ? Q(it.B) : null, unidad: it.unidad });
    pasos = [tt(P('Los triángulos AB′C′ y ABC son semejantes: el lado grande AB es AB′ + B′B, no solo B′B.', 'Triangles AB′C′ and ABC are similar: the big side AB is AB′ + B′B, not just B′B.')), ...pasosG(tt, r.pasos)];
  }
  return `${lista(pasos)}${solucion(tt, medida(resultado3(it), it.unidad, idioma))}`;
}

export function explica4(it, { tt, idioma }) {
  const { caso } = it, ctx = contexto4(it);
  const guia = ctx.tipo === 'sombra' ? P('A la misma hora, la altura y la sombra de cada objeto están en la misma razón.', 'At the same time of day, the height and the shadow of each object are in the same ratio.')
    : ctx.tipo === 'escala' ? P('Una escala 1 : n dice que 1 cm del dibujo son n cm de verdad: se multiplica por n y se cambia de unidad.', 'A scale of 1 : n means 1 cm on the drawing is n cm in real life: multiply by n and change the unit.')
      : P('La foto ampliada es semejante a la original: todos sus lados se multiplican por la misma razón k.', 'The enlarged photo is similar to the original: all its sides are multiplied by the same ratio k.');
  const fig = figura(it, idioma);
  const f = fig ? `<div class="figura-plano">${fig.svg}</div>` : '';
  return `${f}${lista([tt(guia), ...pasosG(tt, caso.pasos)])}${solucion(tt, medida(resultado4(it), it.unidad, idioma))}`;
}

export function explica5(it, { tt, idioma }) {
  const t = x => txt(x, idioma), res = resultado5(it), u = unidadRespuesta5(it);
  const fin = it.tipo.startsWith('razon') ? `${it.tipo === 'razon-areas' ? 'k² = ' : 'k = '}${t(res)}` : medida(res, u, idioma);
  let pasos;
  switch (it.tipo) {
    case 'razon-perimetros': {
      const o = ladosOrig(it)[it.j], c = ladoCopia(it, it.j);
      pasos = [tt(homologos(it, it.j)), cuenta(`k = ${t(c)} : ${t(o)} = ${t(it.k)}`), tt(P('Los perímetros están en la misma razón que los lados: k.', 'Perimeters are in the same ratio as the sides: k.'))];
      break;
    }
    case 'razon-areas': {
      const o = ladosOrig(it)[it.j], c = ladoCopia(it, it.j);
      pasos = [tt(homologos(it, it.j)), cuenta(`k = ${t(c)} : ${t(o)} = ${t(it.k)}`), tt(P('Las áreas están en razón k²: el largo y el ancho se multiplican los dos por k.', 'Areas are in the ratio k²: the length and the width are both multiplied by k.')), cuenta(`k² = ${t(it.k)}² = ${t(res)}`)];
      break;
    }
    case 'perimetro': pasos = [tt(P('Los perímetros están en razón k: P′ = P · k.', 'Perimeters are in the ratio k: P′ = P · k.')), cuenta(`P′ = ${t(it.valor)} · ${t(it.k)} = ${medida(res, u, idioma)}`)]; break;
    case 'area': pasos = [tt(P('Las áreas están en razón k²: A′ = A · k².', 'Areas are in the ratio k²: A′ = A · k².')), cuenta(`k² = ${t(it.k)}² = ${t(M2(it.k))}`), cuenta(`A′ = ${t(it.valor)} · ${t(M2(it.k))} = ${medida(res, u, idioma)}`)]; break;
    default: pasos = [tt(P('Cada medida del plano se multiplica por la escala y se pasa a metros; el área real es el producto de las dos medidas reales.', 'Each measurement on the plan is multiplied by the scale and changed to metres; the real area is the product of the two real measurements.')), ...pasosG(tt, it.caso.pasos)];
  }
  return `${lista(pasos)}${solucion(tt, fin)}`;
}
const M2 = k => Q(k).multiplicar(Q(k)).simplificar();

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('¿Semejantes? La razón', 'Similar? The scale factor'), detalle: P('Razón de semejanza de dos figuras', 'Scale factor of two shapes') },
    { nombre: P('El lado que falta', 'The missing side'), detalle: P('Lado de una figura semejante', 'Side of a similar shape') },
    { nombre: P('Tales', 'Thales'), detalle: P('Rectas y triángulos en posición de Tales', 'Lines and triangles in Thales position') },
    { nombre: P('Sombras, planos y maquetas', 'Shadows, plans and models'), detalle: P('Proporciones y escalas de la vida real', 'Real-life proportions and scales') },
    { nombre: P('Perímetros y áreas', 'Perimeters and areas'), detalle: P('Razón k para perímetros, k² para áreas', 'Ratio k for perimeters, k² for areas') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número o una fracción (por ejemplo 12, 7,5 o 3/2).', 'Type a number or a fraction (for example 12, 7.5 or 3/2).'),
  },
  ej1: {
    introduccion: P(
      `<p>Dos figuras son <strong>semejantes</strong> si tienen la misma forma: sus ángulos son iguales y sus lados <strong>homólogos</strong> (los que se corresponden) son proporcionales. La <strong>razón de semejanza</strong> es k = lado de la copia : lado del original, la misma para todos los lados. Si k > 1 la figura se amplía; si k < 1, se reduce. La razón de B a A y la de A a B son inversas.</p>
        ${ejemplo('Un lado de 4 cm se convierte en otro de 6 cm', 'k = 6 : 4 = 3/2 = 1,5', 'k = 1,5')}`,
      `<p>Two shapes are <strong>similar</strong> if they have the same shape: their angles are equal and their <strong>homologous</strong> sides (the ones that match) are proportional. The <strong>scale factor</strong> is k = side of the copy : side of the original, the same for every side. If k > 1 the shape gets bigger; if k < 1, smaller. The ratio from B to A and from A to B are inverses.</p>
        ${ejemplo('A side of 4 cm becomes one of 6 cm', 'k = 6 : 4 = 3/2 = 1.5', 'k = 1.5')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>En dos figuras semejantes, todos los lados se multiplican por la misma razón k. Primero se halla k con una pareja de lados homólogos conocidos; después se usa para el lado que falta: del original a la copia se multiplica por k, y de la copia al original se divide entre k.</p>
        ${ejemplo('Los lados de 4 y 6 cm se corresponden; el lado de 10 cm del original, ¿cuánto mide en la copia?', 'k = 6 : 4 = 1,5 y x = 10 · 1,5 = 15', 'x = 15 cm')}`,
      `<p>In two similar shapes, every side is multiplied by the same ratio k. First find k from a pair of known homologous sides; then use it for the missing side: from the original to the copy you multiply by k, and from the copy to the original you divide by k.</p>
        ${ejemplo('The sides of 4 and 6 cm match; the 10 cm side of the original, how long is it in the copy?', 'k = 6 : 4 = 1.5 and x = 10 · 1.5 = 15', 'x = 15 cm')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p><strong>Teorema de Tales:</strong> si varias rectas paralelas cortan a otras dos rectas, los tramos que determinan son proporcionales: a1 : a2 = b1 : b2. Un segmento paralelo a un lado de un triángulo forma otro triángulo <strong>semejante</strong> al grande: cuidado, el lado grande es el tramo pequeño <strong>más</strong> el que queda hasta el vértice (AB = AB′ + B′B).</p>
        ${ejemplo('a1 = 2, a2 = 3, b1 = 4 y b2 = x', '2 : 3 = 4 : x, luego x = 3 · 4 : 2 = 6', 'x = 6')}`,
      `<p><strong>Thales’ theorem:</strong> when parallel lines cut two other lines, the pieces they make are proportional: a1 : a2 = b1 : b2. A segment parallel to one side of a triangle makes a smaller triangle that is <strong>similar</strong> to the big one: be careful, the big side is the small piece <strong>plus</strong> the rest up to the vertex (AB = AB′ + B′B).</p>
        ${ejemplo('a1 = 2, a2 = 3, b1 = 4 and b2 = x', '2 : 3 = 4 : x, so x = 3 · 4 : 2 = 6', 'x = 6')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Dos situaciones <strong>semejantes</strong> se resuelven con una proporción. A la misma hora, la altura y la sombra de cada objeto están en la misma razón. En un plano, un mapa o una maqueta a escala 1 : n, cada medida real es n veces la del dibujo: se multiplica por n y se cambia de unidad (100 cm = 1 m; 100 000 cm = 1 km).</p>
        ${ejemplo('Un poste de 2 m da 3 m de sombra; un árbol da 18 m', 'altura : sombra = 2 : 3 = x : 18, luego x = 18 · 2 : 3 = 12', 'x = 12 m')}`,
      `<p>Similar situations are solved with a proportion. At the same time of day, the height and the shadow of each object are in the same ratio. On a plan, a map or a model at a scale of 1 : n, every real measurement is n times the one on the drawing: multiply by n and change the unit (100 cm = 1 m; 100 000 cm = 1 km).</p>
        ${ejemplo('A post 2 m tall has a 3 m shadow; a tree has an 18 m shadow', 'height : shadow = 2 : 3 = x : 18, so x = 18 · 2 : 3 = 12', 'x = 12 m')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>Si dos figuras son semejantes con razón k: sus <strong>longitudes</strong> (lados y perímetros) están en razón <strong>k</strong> y sus <strong>áreas</strong> están en razón <strong>k²</strong>. Si una figura tiene el doble de lados, su perímetro se duplica pero su área se multiplica por 4.</p>
        ${ejemplo('Figura de perímetro 10 cm y área 6 cm²; la semejante de razón k = 3', 'P′ = 10 · 3 = 30 cm y A′ = 6 · 3² = 6 · 9 = 54 cm²', 'P′ = 30 cm y A′ = 54 cm²')}`,
      `<p>If two shapes are similar with ratio k: their <strong>lengths</strong> (sides and perimeters) are in the ratio <strong>k</strong> and their <strong>areas</strong> are in the ratio <strong>k²</strong>. If a shape is twice as big in every length, its perimeter doubles but its area is multiplied by 4.</p>
        ${ejemplo('Shape with perimeter 10 cm and area 6 cm²; the similar one with k = 3', 'P′ = 10 · 3 = 30 cm and A′ = 6 · 3² = 6 · 9 = 54 cm²', 'P′ = 30 cm and A′ = 54 cm²')}`,
    ),
  },
  pista: {
    'razon-al-reves': P('Has dividido al revés: la razón es lado de la copia entre lado del original (o al revés si te piden el otro sentido).', 'You divided the wrong way round: the ratio is the side of the copy over the side of the original (or the other way if they ask for the other direction).'),
    'razon-restando': P('La razón no se halla restando los lados: se dividen.', 'The ratio is not found by subtracting the sides: you divide them.'),
    'proporcion-al-reves': P('Has puesto la proporción al revés: si la copia es mayor, el lado que buscas tiene que salir mayor.', 'You set up the proportion the wrong way round: if the copy is bigger, the side you want has to come out bigger.'),
    'sumar-la-diferencia': P('Has sumado lo que crece un lado: en las figuras semejantes se multiplica por k.', 'You added the amount one side grows: in similar shapes you multiply by k.'),
    'lado-del-otro': P('Ese es el lado de la otra figura: falta multiplicar (o dividir) por k.', 'That is the side of the other shape: you still have to multiply (or divide) by k.'),
    'tales-cruzado': P('Has emparejado tramos que no se corresponden: a1 va con b1 y a2 con b2.', 'You matched pieces that do not correspond: a1 goes with b1 and a2 with b2.'),
    'tramo-por-lado': P('Has usado el tramo B′B como si fuera el lado AB: AB = AB′ + B′B.', 'You used the piece B′B as if it were side AB: AB = AB′ + B′B.'),
    'escala-al-reves': P('Has dividido por la escala: del plano a la realidad se multiplica (y de la realidad al plano, se divide).', 'You divided by the scale: from the plan to real life you multiply (and from real life to the plan, you divide).'),
    'escala-sin-cambiar-unidad': P('Has usado bien la escala pero no has cambiado de unidad: 100 cm = 1 m.', 'You used the scale correctly but did not change the unit: 100 cm = 1 m.'),
    'escala-una-vez': P('Has aplicado la escala una sola vez: en un área hay dos medidas, y cada una se multiplica por la escala.', 'You applied the scale only once: an area has two measurements, and each one is multiplied by the scale.'),
    'razon-k-en-areas': P('Has multiplicado por k: las áreas van por k².', 'You multiplied by k: areas go by k².'),
    'razon-k2-en-perimetros': P('Has multiplicado por k²: los perímetros van por k.', 'You multiplied by k²: perimeters go by k.'),
    'cuadrado-por-dos': P('k² es k · k, no 2 · k.', 'k² is k · k, not 2 · k.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
