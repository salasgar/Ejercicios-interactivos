// Textos de «Poliedros y cuerpos» de 2.º (ficha 42 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as C from '../_comun/cuerpos.js';
import {
  nombreError, ERRORES_USADOS, cuerpoDe, resultado1, clases2, resultado3, dados3, carasDe, poligonoDe,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucion = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

const NOM = (k, idioma) => C.NOMBRES_CUERPO[k]?.[idioma] ?? k;
const POLIGONOS = {
  triangulo: P('triángulos equiláteros', 'equilateral triangles'), cuadrado: P('cuadrados', 'squares'),
  pentagono: P('pentágonos regulares', 'regular pentagons'),
};
const POLIGONO = {
  triangulo: P('triángulo equilátero', 'equilateral triangle'), cuadrado: P('cuadrado', 'square'),
  pentagono: P('pentágono regular', 'regular pentagon'), hexagono: P('hexágono regular', 'regular hexagon'),
};
const PEDIDO = { caras: P('caras', 'faces'), aristas: P('aristas', 'edges'), vertices: P('vértices', 'vertices') };
const PEDIDO1 = { caras: P('cara', 'face'), aristas: P('arista', 'edge'), vertices: P('vértice', 'vertex') };
const LADOS_N = { 3: 'triangular', 4: 'cuadrangular', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal' };

// --- Figuras ------------------------------------------------------------------------------------

export function figura(it, idioma = 'es') {
  if (it.ej === 3) return null;
  const c = it.ej === 4 ? C.cuerpo({ tipo: it.solido, arista: 4, unidad: 'cm' }) : cuerpoDe(it.cuerpo);
  return C.perspectiva(c, { idioma });
}
const fig = (it, idioma) => { const f = figura(it, idioma); return f ? `<div class="figura-cuerpo">${f.svg}</div>` : ''; };
export const figuraHtml = fig;

// --- Enunciados -----------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => pregunta(idioma === 'en'
  ? `How many ${PEDIDO[it.pedido].en} does this polyhedron have? Count the hidden ones too (the dashed lines).`
  : `¿Cuánt${it.pedido === 'vertices' ? 'os vértices' : `as ${PEDIDO[it.pedido].es}`} tiene este poliedro? Cuenta también ${it.pedido === 'vertices' ? 'los que no se ven' : 'las que no se ven'} (las líneas a trazos).`);

export const enunciado2 = (it, idioma) => {
  const en = idioma === 'en';
  if (it.modo === 'oblicuidad') {
    const prisma = it.cuerpo.tipo === 'prisma';
    return pregunta(en
      ? `Is this ${prisma ? 'prism' : 'pyramid'} right or oblique?`
      : `¿${prisma ? 'Este prisma es recto u oblicuo' : 'Esta pirámide es recta u oblicua'}?`);
  }
  if (it.modo === 'sirve') return pregunta(en ? 'Which of these names fits this solid? (Only one does.)' : '¿Cuál de estos nombres le sirve a este cuerpo? (Solo uno.)');
  return pregunta(en ? 'What is the most exact name of this solid?' : '¿Cuál es el nombre más exacto de este cuerpo?');
};

const DATO = { caras: P('caras', 'faces'), aristas: P('aristas', 'edges'), vertices: P('vértices', 'vertices') };
export const enunciado3 = (it, idioma) => {
  const d = it.datos, p = it.pedido;
  const dos = ['caras', 'aristas', 'vertices'].filter(k => k !== p).map(k => `${d[k]} ${DATO[k][idioma]}`);
  return problema(idioma === 'en'
    ? `A polyhedron has ${dos[0]} and ${dos[1]}. How many ${DATO[p].en} does it have?`
    : `Un poliedro tiene ${dos[0]} y ${dos[1]}. ¿Cuánt${p === 'vertices' ? 'os vértices' : `as ${DATO[p].es}`} tiene?`);
};

export const enunciado4 = (it, idioma) => {
  const en = idioma === 'en';
  if (it.pregunta === 'nombre') return pregunta(en ? 'This is a regular polyhedron. Which one?' : 'Este es un poliedro regular. ¿Cuál es?');
  const nom = NOM(it.solido, idioma);
  if (it.pregunta === 'caras') return problema(en ? `How many faces does a regular ${nom} have?` : `¿Cuántas caras tiene un ${nom}?`);
  return problema(en ? `What polygon are the faces of a ${nom}?` : `¿Qué polígono son las caras de un ${nom}?`);
};

// --- Etiquetas de las opciones -----------------------------------------------------------------

export const etiquetaOpcion2 = (valor, idioma) => NOM(valor, idioma);
export const etiquetaOpcion4 = (it, valor, idioma) => (it.pregunta === 'nombre' ? NOM(valor, idioma) : it.pregunta === 'caras' ? valor : POLIGONO[valor][idioma]);

// --- Explicaciones ------------------------------------------------------------------------------

function cuerpoEs(spec, idioma) {
  const en = idioma === 'en';
  switch (spec.tipo) {
    case 'cubo': return en ? 'a cube' : 'un cubo';
    case 'ortoedro': return en ? 'a cuboid' : 'un ortoedro';
    case 'prisma': return en ? `a ${LADOS_N[spec.n] === 'cuadrangular' ? 'quadrangular' : LADOS_N[spec.n]} prism` : `un prisma ${LADOS_N[spec.n]}`;
    default: return en ? `a ${LADOS_N[spec.n] === 'cuadrangular' ? 'square' : LADOS_N[spec.n]} pyramid` : `una pirámide ${LADOS_N[spec.n]}`;
  }
}

export function explica1(it, { tt, idioma }) {
  const s = it.cuerpo, r = resultado1(it), en = idioma === 'en', q = it.pedido;
  const prisma = s.tipo === 'prisma' || s.tipo === 'cubo' || s.tipo === 'ortoedro';
  const n = s.tipo === 'cubo' || s.tipo === 'ortoedro' ? 4 : s.n;
  const pasos = [];
  const quien = cuerpoEs(s, idioma);
  if (prisma) {
    pasos.push(en ? `It is ${quien}: two bases with ${n} sides and ${n} lateral faces.` : `Es ${quien}: dos bases de ${n} lados y ${n} caras laterales.`);
    if (q === 'caras') pasos.push(`${en ? 'Faces' : 'Caras'} = ${n} + 2 = ${r}`);
    if (q === 'aristas') pasos.push(en ? `Edges: ${n} in each base and ${n} joining them: ${n} + ${n} + ${n} = ${r}` : `Aristas: ${n} en cada base y ${n} que las unen: ${n} + ${n} + ${n} = ${r}`);
    if (q === 'vertices') pasos.push(en ? `Vertices: ${n} in each base: 2 · ${n} = ${r}` : `Vértices: ${n} en cada base: 2 · ${n} = ${r}`);
  } else {
    pasos.push(en ? `It is ${quien}: one base with ${n} sides and ${n} lateral faces (triangles) that meet at the apex.` : `Es ${quien}: una base de ${n} lados y ${n} caras laterales (triángulos) que se juntan en la punta.`);
    if (q === 'caras') pasos.push(`${en ? 'Faces' : 'Caras'} = ${n} + 1 = ${r}`);
    if (q === 'aristas') pasos.push(en ? `Edges: ${n} in the base and ${n} going up to the apex: ${n} + ${n} = ${r}` : `Aristas: ${n} en la base y ${n} que suben a la punta: ${n} + ${n} = ${r}`);
    if (q === 'vertices') pasos.push(en ? `Vertices: ${n} in the base and the apex: ${n} + 1 = ${r}` : `Vértices: ${n} en la base y la punta: ${n} + 1 = ${r}`);
  }
  const c = C.recuento(cuerpoDe(s));
  pasos.push(en ? `Check: F + V = E + 2 → ${c.caras} + ${c.vertices} = ${c.aristas} + 2` : `Comprobación: C + V = A + 2 → ${c.caras} + ${c.vertices} = ${c.aristas} + 2`);
  return `${lista(pasos)}${solucion(tt, `${r} ${PEDIDO[q][idioma]}`)}`;
}

export function explica2(it, { tt, idioma }) {
  const en = idioma === 'en', s = it.cuerpo, { validos } = clases2(it);
  const pasos = [];
  const base = {
    cubo: P('Tiene 6 caras cuadradas iguales: es un cubo (y, por ser un prisma de base cuadrada, también vale «prisma»).', 'It has 6 equal square faces: it is a cube (and, being a prism with a square base, “prism” also fits).'),
    ortoedro: P('Tiene 6 caras rectangulares: es un ortoedro (un prisma recto de base rectangular).', 'It has 6 rectangular faces: it is a cuboid (a right prism with a rectangular base).'),
    cilindro: P('Tiene dos bases circulares y una superficie curva: es un cilindro, un cuerpo de revolución (no es un poliedro).', 'It has two circular bases and a curved surface: it is a cylinder, a solid of revolution (not a polyhedron).'),
    cono: P('Tiene una base circular y acaba en una punta: es un cono, un cuerpo de revolución (no es un poliedro).', 'It has a circular base and ends in a point: it is a cone, a solid of revolution (not a polyhedron).'),
    esfera: P('Todos sus puntos están a la misma distancia del centro: es una esfera, un cuerpo de revolución (no es un poliedro).', 'All its points are the same distance from the centre: it is a sphere, a solid of revolution (not a polyhedron).'),
  }[s.tipo];
  if (base) pasos.push(tt(base));
  else if (s.tipo === 'prisma') pasos.push(en ? `Two equal parallel bases with ${s.n} sides and ${s.oblicuo ? 'slanted' : 'rectangular'} lateral faces: a ${s.oblicuo ? 'oblique' : 'right'} ${LADOS_N[s.n]} prism.` : `Dos bases iguales y paralelas de ${s.n} lados y caras laterales ${s.oblicuo ? 'inclinadas (paralelogramos)' : 'rectangulares'}: un prisma ${LADOS_N[s.n]} ${s.oblicuo ? 'oblicuo' : 'recto'}.`);
  else pasos.push(en ? `One base with ${s.n} sides and triangular lateral faces that meet at the apex: a ${s.oblicua ? 'oblique' : 'right'} ${LADOS_N[s.n]} pyramid.` : `Una base de ${s.n} lados y caras laterales triangulares que se juntan en la punta: una pirámide ${LADOS_N[s.n]} ${s.oblicua ? 'oblicua' : 'recta'}.`);
  if (it.modo === 'oblicuidad') {
    pasos.push(s.tipo === 'prisma'
      ? tt(P('Es recto si las caras laterales quedan «derechas» sobre la base; si se inclinan hacia un lado, es oblicuo.', 'It is right if the lateral faces stand straight above the base; if they lean to one side, it is oblique.'))
      : tt(P('Es recta si la punta queda justo encima del centro de la base; si se desplaza hacia un lado, es oblicua.', 'It is right if the apex is straight above the centre of the base; if it shifts to one side, it is oblique.')));
  }
  if (it.modo === 'sirve') pasos.push(`${tt(P('Le valen, entre otros', 'Names that fit, among others'))}: ${validos.slice(0, 5).map(k => NOM(k, idioma)).join(', ')}.`);
  return `${lista(pasos)}${solucion(tt, NOM(it.correcta, idioma))}`;
}

export function explica3(it, { tt, idioma }) {
  const en = idioma === 'en', p = it.pedido, r = resultado3(it);
  const L = en ? { caras: 'F', aristas: 'E', vertices: 'V' } : { caras: 'C', aristas: 'A', vertices: 'V' };
  const { pasos: todos } = C.datoQueFalta(dados3(it));
  return `${lista([...(p === 'aristas' ? [] : [tt(P('Fórmula de Euler: C + V = A + 2', 'Euler’s formula: F + V = E + 2'))]), ...todos.map(x => x[idioma])])}${solucion(tt, `${L[p]} = ${r}`)}`;
}

export function explica4(it, { tt, idioma }) {
  const en = idioma === 'en', s = it.solido, nom = NOM(s, idioma);
  const base = en
    ? `A ${nom} has ${carasDe(s)} faces, all equal ${POLIGONOS[poligonoDe(s)].en}.`
    : `Un ${nom} tiene ${carasDe(s)} caras, todas ${POLIGONOS[poligonoDe(s)].es} iguales.`;
  const pasos = [base];
  if (it.pregunta === 'nombre') pasos.push(en ? 'The name comes from the number of faces: tetra = 4, hexa = 6, octa = 8, dodeca = 12, icosa = 20.' : 'El nombre viene del número de caras: tetra = 4, hexa = 6 (el cubo), octa = 8, dodeca = 12, icosa = 20.');
  const sol = it.pregunta === 'nombre' ? nom : it.pregunta === 'caras' ? String(carasDe(s)) : POLIGONO[poligonoDe(s)][idioma];
  return `${lista(pasos)}${solucion(tt, sol)}`;
}

// --- Textos fijos ----------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Caras, aristas y vértices', 'Faces, edges and vertices'), detalle: P('Cuenta también las ocultas', 'Count the hidden ones too') },
    { nombre: P('Clasifica el cuerpo', 'Classify the solid'), detalle: P('Prisma, pirámide o cuerpo redondo', 'Prism, pyramid or round solid') },
    { nombre: P('Euler', 'Euler’s formula'), detalle: P('C + V = A + 2', 'F + V = E + 2') },
    { nombre: P('Poliedros regulares', 'Regular polyhedra'), detalle: P('Los cinco sólidos platónicos', 'The five Platonic solids') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número entero (por ejemplo 12).', 'Type a whole number (for example 12).'),
  },
  ej1: {
    introduccion: P(
      `<p>Un <strong>poliedro</strong> está formado solo por polígonos. Sus <strong>caras</strong> son los polígonos, sus <strong>aristas</strong> son los lados donde se juntan dos caras y sus <strong>vértices</strong> son las esquinas. Hay que contar también las que no se ven (se dibujan a trazos). Un prisma de n lados tiene n + 2 caras, 3 · n aristas y 2 · n vértices. Una pirámide de n lados tiene n + 1 caras, 2 · n aristas y n + 1 vértices.</p>
        ${ejemplo('Prisma pentagonal (n = 5)', 'Caras: 5 + 2 = 7; aristas: 3 · 5 = 15; vértices: 2 · 5 = 10', '7 caras, 15 aristas y 10 vértices')}`,
      `<p>A <strong>polyhedron</strong> is made only of polygons. Its <strong>faces</strong> are the polygons, its <strong>edges</strong> are the sides where two faces meet and its <strong>vertices</strong> are the corners. Count the hidden ones too (they are drawn dashed). A prism with n sides has n + 2 faces, 3 · n edges and 2 · n vertices. A pyramid with n sides has n + 1 faces, 2 · n edges and n + 1 vertices.</p>
        ${ejemplo('Pentagonal prism (n = 5)', 'Faces: 5 + 2 = 7; edges: 3 · 5 = 15; vertices: 2 · 5 = 10', '7 faces, 15 edges and 10 vertices')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>prisma</strong> tiene dos bases iguales y paralelas, y caras laterales que son paralelogramos. Una <strong>pirámide</strong> tiene una base y caras laterales triangulares que se juntan en un vértice. Se llaman por el polígono de la base (prisma hexagonal, pirámide cuadrangular…). Son <strong>rectos</strong> si las caras laterales (o la punta) quedan derechas sobre la base y <strong>oblicuos</strong> si se inclinan. El cilindro, el cono y la esfera son <strong>cuerpos de revolución</strong>: no son poliedros. Ojo: un cubo <em>también</em> es un prisma.</p>
        ${ejemplo('Dos bases triangulares iguales y tres caras laterales rectangulares', 'Prisma triangular recto')}`,
      `<p>A <strong>prism</strong> has two equal parallel bases and lateral faces that are parallelograms. A <strong>pyramid</strong> has one base and triangular lateral faces that meet at a vertex. They are named after the polygon of the base (hexagonal prism, square pyramid…). They are <strong>right</strong> if the lateral faces (or the apex) stand straight above the base and <strong>oblique</strong> if they lean. The cylinder, the cone and the sphere are <strong>solids of revolution</strong>: they are not polyhedra. Careful: a cube <em>is also</em> a prism.</p>
        ${ejemplo('Two equal triangular bases and three rectangular lateral faces', 'Right triangular prism')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>En cualquier poliedro convexo se cumple la <strong>fórmula de Euler</strong>: <strong>C + V = A + 2</strong> (caras más vértices es igual a aristas más 2). Si te dan dos datos, despejas el tercero.</p>
        ${ejemplo('Un poliedro tiene 6 caras y 12 aristas. ¿Vértices?', '6 + V = 12 + 2 → V = 14 − 6 = 8', '8 vértices')}`,
      `<p>In any convex polyhedron <strong>Euler’s formula</strong> holds: <strong>F + V = E + 2</strong> (faces plus vertices equals edges plus 2). If you are given two numbers, you solve for the third.</p>
        ${ejemplo('A polyhedron has 6 faces and 12 edges. Vertices?', '6 + V = 12 + 2 → V = 14 − 6 = 8', '8 vertices')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Un poliedro es <strong>regular</strong> si todas sus caras son el mismo polígono regular y en cada vértice se juntan las mismas caras. Solo hay cinco: <strong>tetraedro</strong> (4 triángulos), <strong>cubo</strong> (6 cuadrados), <strong>octaedro</strong> (8 triángulos), <strong>dodecaedro</strong> (12 pentágonos) e <strong>icosaedro</strong> (20 triángulos).</p>
        ${ejemplo('¿Cuántas caras tiene un octaedro?', 'octa = 8', '8 caras')}`,
      `<p>A polyhedron is <strong>regular</strong> if all its faces are the same regular polygon and the same faces meet at every vertex. There are only five: <strong>tetrahedron</strong> (4 triangles), <strong>cube</strong> (6 squares), <strong>octahedron</strong> (8 triangles), <strong>dodecahedron</strong> (12 pentagons) and <strong>icosahedron</strong> (20 triangles).</p>
        ${ejemplo('How many faces does an octahedron have?', 'octa = 8', '8 faces')}`,
    ),
  },
  pista: {
    'caras-sin-bases': P('Has contado solo las caras laterales: las dos bases también son caras.', 'You counted only the lateral faces: the two bases are faces too.'),
    'aristas-solo-de-las-bases': P('Has contado solo las aristas de las bases: faltan las que las unen.', 'You counted only the edges of the bases: the ones joining them are missing.'),
    'vertices-de-una-base': P('Has contado los vértices de una sola base: el prisma tiene dos, y la pirámide, además, la punta.', 'You counted the vertices of one base only: a prism has two, and a pyramid also has the apex.'),
    'contar-lo-que-se-ve': P('Has contado solo lo que se ve: las líneas a trazos también son aristas y ocultan caras y vértices.', 'You counted only what you can see: the dashed lines are edges too, and they hide faces and vertices.'),
    'euler-sin-el-2': P('Te ha faltado el 2: C + V = A + 2.', 'You left out the 2: F + V = E + 2.'),
    'euler-2-al-reves': P('El 2 se suma a las aristas (C + V = A + 2), no a las caras y vértices.', 'The 2 is added to the edges (F + V = E + 2), not to faces and vertices.'),
    'prisma-por-piramide': P('Has cambiado prisma por pirámide: el prisma tiene dos bases iguales; la pirámide, una sola y una punta.', 'You swapped prism and pyramid: a prism has two equal bases; a pyramid has one base and an apex.'),
    'piramide-por-prisma': P('Has cambiado pirámide por prisma: la pirámide tiene una sola base y acaba en una punta.', 'You swapped pyramid and prism: a pyramid has one base and ends in an apex.'),
    'lados-de-mas': P('El nombre lo da el polígono de la base: cuenta bien sus lados.', 'The name comes from the polygon of the base: count its sides carefully.'),
    'lados-de-menos': P('El nombre lo da el polígono de la base: cuenta bien sus lados.', 'The name comes from the polygon of the base: count its sides carefully.'),
    'cilindro-por-prisma': P('Los cuerpos con superficie curva (cilindro, cono, esfera) no son poliedros: no tienen todas las caras planas.', 'Solids with a curved surface (cylinder, cone, sphere) are not polyhedra: not all their faces are flat.'),
    'dodecaedro-por-icosaedro': P('Dodecaedro = 12 caras (pentágonos); icosaedro = 20 caras (triángulos).', 'Dodecahedron = 12 faces (pentagons); icosahedron = 20 faces (triangles).'),
    'octaedro-por-tetraedro': P('Tetraedro = 4 caras; octaedro = 8 caras. Las dos son triángulos.', 'Tetrahedron = 4 faces; octahedron = 8 faces. Both are triangles.'),
    'recto-por-oblicuo': P('Si las caras laterales se inclinan hacia un lado, el cuerpo es oblicuo, no recto.', 'If the lateral faces lean to one side, the solid is oblique, not right.'),
    'oblicuo-por-recto': P('Si las caras laterales quedan derechas sobre la base, el cuerpo es recto, no oblicuo.', 'If the lateral faces stand straight above the base, the solid is right, not oblique.'),
    'poliedro-por-otro': P('Mira la base y las caras laterales: el nombre depende de ellas.', 'Look at the base and the lateral faces: the name depends on them.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
