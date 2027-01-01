// Textos de «¿Directa, inversa o ninguna?» de 2.º (ficha 21 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».
// El ejercicio 2 reutiliza los textos de la práctica de 1.º `directa-o-inversa` (situaciones ya revisadas).

import { TX as TX1, enunciadoSituacion, explicaSituacion, feedbackSituacion } from '../directa-o-inversa/textos.js';
import { respuestaEj1, cruzados1, yDe, ys, refDe, respuestaEj3 } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const num = n => String(n);

export { enunciadoSituacion, explicaSituacion, feedbackSituacion };

// --- Contextos del ejercicio 3 ---------------------------------------------------------------

/** x e y: rótulo de la fila (con unidad), unidad para el campo y el texto «Respuesta»; `intro` pone el dato fijo de las inversas. */
export const CTX = {
  fruta: { x: P('Kilos de naranjas', 'Kilos of oranges'), y: P('Precio (€)', 'Price (€)'), ux: P('kg', 'kg'), uy: '€', intro: null },
  entradas: { x: P('Entradas', 'Tickets'), y: P('Precio (€)', 'Price (€)'), ux: P('entradas', 'tickets'), uy: '€', intro: null },
  trabajo: { x: P('Horas de trabajo', 'Hours of work'), y: P('Cobra (€)', 'Pay (€)'), ux: P('h', 'h'), uy: '€', intro: null },
  raciones: { x: P('Personas', 'People'), y: P('Pasta (g)', 'Pasta (g)'), ux: P('personas', 'people'), uy: 'g', intro: null },
  grifo: { x: P('Minutos abierto', 'Minutes open'), y: P('Agua (L)', 'Water (L)'), ux: P('min', 'min'), uy: 'L', intro: null },
  obreros: {
    x: P('Obreros', 'Workers'), y: P('Días', 'Days'), ux: P('obreros', 'workers'), uy: P('días', 'days'),
    intro: P('Unos obreros, todos al mismo ritmo, hacen una obra.', 'Some workers, all at the same rate, do a job.'),
  },
  grifos: {
    x: P('Grifos', 'Taps'), y: P('Horas', 'Hours'), ux: P('grifos', 'taps'), uy: 'h',
    intro: P('Unos grifos iguales llenan el mismo depósito.', 'Some identical taps fill the same tank.'),
  },
  velocidad: {
    x: P('Velocidad (km/h)', 'Speed (km/h)'), y: P('Horas', 'Hours'), ux: 'km/h', uy: 'h',
    intro: K => P(`Un viaje de ${K} km a velocidad constante.`, `A ${K} km journey at a constant speed.`),
  },
  amigos: {
    x: P('Amigos', 'Friends'), y: P('Cada uno paga (€)', 'Each pays (€)'), ux: P('amigos', 'friends'), uy: '€',
    intro: K => P(`Unos amigos pagan a partes iguales un regalo de ${K} €.`, `Some friends share the cost of a €${K} present equally.`),
  },
  paginas: {
    x: P('Páginas por día', 'Pages a day'), y: P('Días', 'Days'), ux: P('páginas', 'pages'), uy: P('días', 'days'),
    intro: K => P(`Un libro de ${K} páginas, leído todos los días al mismo ritmo.`, `A ${K}-page book, read every day at the same rate.`),
  },
};
const rotulo = (o, idioma) => (typeof o === 'string' ? o : o[idioma]);
const introDe = (it, idioma) => {
  const i = CTX[it.ctx].intro;
  return i === null ? null : rotulo(typeof i === 'function' ? i(it.K) : i, idioma);
};
/** Unidad que va junto al campo: la de la celda que se pide («kg», «€»…), o nada si se pide la constante. */
export const unidadEj3 = it => (it.modo === 'constante' ? '' : CTX[it.ctx][it.que === 'x' ? 'ux' : 'uy']);
/** «6 €» / «€6» / «6 kg». */
export function conUnidad(n, u, idioma) {
  const uu = rotulo(u || '', idioma);
  if (uu === '') return num(n);
  return uu === '€' && idioma === 'en' ? `€${n}` : `${n} ${uu}`;
}
export const unidadTexto = (it, idioma) => rotulo(unidadEj3(it) || '', idioma);

// --- Textos generales ----------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('El término que falta', 'The missing term'), detalle: P('Halla la x de una proporción', 'Find the x in a proportion') },
    { nombre: P('¿Qué relación es?', 'What kind of relationship?'), detalle: P('Directa, inversa o ninguna de las dos', 'Direct, inverse or neither') },
    { nombre: P('Completa la tabla', 'Complete the table'), detalle: P('Un hueco o la constante', 'A gap or the constant') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Dos razones forman una <strong>proporción</strong> si valen lo mismo. Entonces los <strong>productos cruzados</strong> son iguales: en a/b = c/d, <strong>a · d = b · c</strong>.</p>
        <p>Para hallar el término que falta, escribe los productos cruzados y despeja la x dividiendo.</p>
        <p><strong>3/4 = x/20 → 4 · x = 3 · 20 → 4 · x = 60 → x = 60 : 4 = 15</strong></p>`,
      `<h2>How it works</h2>
        <p>Two ratios form a <strong>proportion</strong> if they are equal. Then the <strong>cross products</strong> are equal: in a/b = c/d, <strong>a · d = b · c</strong>.</p>
        <p>To find the missing term, write the cross products and solve for x by dividing.</p>
        <p><strong>3/4 = x/20 → 4 · x = 3 · 20 → 4 · x = 60 → x = 60 : 4 = 15</strong></p>`,
    ),
    pregunta: P('Halla el término que falta. Escribe solo el número.', 'Find the missing term. Write only the number.'),
  },
  ej2: { introduccion: TX1.situacion.introduccion },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>En una tabla de <strong>proporcionalidad directa</strong>, <strong>y : x</strong> sale siempre igual: es la <strong>constante</strong>. Si falta un dato, usa una columna completa para hallarla: y = x · constante; x = y : constante.</p>
        <p>En una tabla de <strong>proporcionalidad inversa</strong>, <strong>x · y</strong> sale siempre igual. Si falta un dato: y = constante : x; x = constante : y.</p>
        <p><strong>Directa: 2 → 12 y 5 → ? → constante 12 : 2 = 6 → 5 · 6 = 30.</strong><br><strong>Inversa: 2 → 12 y 6 → ? → constante 2 · 12 = 24 → 24 : 6 = 4.</strong></p>`,
      `<h2>How it works</h2>
        <p>In a table of <strong>direct proportion</strong>, <strong>y : x</strong> is always the same: it is the <strong>constant</strong>. If a value is missing, use a full column to find it: y = x · constant; x = y : constant.</p>
        <p>In a table of <strong>inverse proportion</strong>, <strong>x · y</strong> is always the same. If a value is missing: y = constant : x; x = constant : y.</p>
        <p><strong>Direct: 2 → 12 and 5 → ? → constant 12 : 2 = 6 → 5 · 6 = 30.</strong><br><strong>Inverse: 2 → 12 and 6 → ? → constant 2 · 12 = 24 → 24 : 6 = 4.</strong></p>`,
    ),
    pregunta: P('Completa la tabla. Escribe solo el número.', 'Complete the table. Write only the number.'),
  },
  pista: {
    'producto-sin-dividir': P('Multiplicar los dos términos no basta: después hay que dividir entre el término que queda junto a la x.', 'Multiplying the two terms is not enough: then you must divide by the term next to the x.'),
    'cruzado-mal': P('Cruza bien: el producto cruzado de la x se iguala al producto de los otros dos términos.', 'Cross correctly: the cross product with x equals the product of the other two terms.'),
    'suma-lo-mismo': P('En una proporción se multiplica, no se suma: si un término se hace el triple, el otro también.', 'In a proportion you multiply, not add: if one term is three times bigger, so is the other.'),
    'compensa-con-la-resta': P('En la inversa no se resta lo que sube la otra: el producto x · y es el que se mantiene.', 'In inverse proportion you do not subtract what the other goes up by: the product x · y stays the same.'),
    'usa-la-otra-constante': P('Mira de qué tipo es la tabla: en la directa se usa y : x y en la inversa, x · y.', 'Check which kind of table it is: direct uses y : x and inverse uses x · y.'),
    'opera-al-reves': P('Revisa qué hay que hacer con la constante: multiplicar o dividir según el dato que falta.', 'Check what to do with the constant: multiply or divide depending on the missing value.'),
    'producto-en-vez-de-cociente': P('En la directa la constante es y : x, no x · y.', 'In direct proportion the constant is y : x, not x · y.'),
    'cociente-en-vez-de-producto': P('En la inversa la constante es x · y, no y : x.', 'In inverse proportion the constant is x · y, not y : x.'),
    'cociente-al-reves': P('Has dividido al revés: la constante es y : x, con la y arriba.', 'You divided the wrong way round: the constant is y : x, with y on top.'),
    'suma-de-los-datos': P('La constante de la inversa se halla multiplicando x por y, no sumando.', 'The constant in inverse proportion is found by multiplying x by y, not adding.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;

// --- Ejercicio 1: la proporción ----------------------------------------------------------------

const termino = (it, i) => (i === it.falta ? 'x' : num(it.t[i]));
const fracHtml = (a, b) => `<span class="prop-frac"><span class="prop-frac__n">${a}</span><span class="prop-frac__d">${b}</span></span>`;
/** «a/b = c/d» con la x en su sitio, con raya de fracción; `aria-label` con los cuatro términos. */
export function proporcionHtml(it, idioma) {
  const [a, b, c, d] = [0, 1, 2, 3].map(i => termino(it, i));
  const aria = idioma === 'es' ? `${a} partido por ${b} igual a ${c} partido por ${d}` : `${a} over ${b} equals ${c} over ${d}`;
  return `<p class="proporcion" role="img" aria-label="${aria}">${fracHtml(a, b)} <span class="prop-igual">=</span> ${fracHtml(c, d)}</p>`;
}
export const enunciado1 = (it, idioma) => proporcionHtml(it, idioma);

export function explica1(it, { tt }) {
  const { k, o1, o2 } = cruzados1(it);
  const x = respuestaEj1(it);
  const lado = (i, j) => `${termino(it, i)} · ${termino(it, j)}`;
  return `${lista([
    `${tt(P('Productos cruzados', 'Cross products'))}: ${cuenta(`${lado(0, 3)} = ${lado(1, 2)}`)}`,
    `${tt(P('Calcula el producto que no lleva x', 'Work out the product without x'))}: ${cuenta(`${o1} · ${o2} = ${o1 * o2}`)}`,
    `${tt(P('Divide entre el término que acompaña a la x', 'Divide by the term next to x'))}: ${cuenta(`x = ${o1 * o2} : ${k} = ${x}`)}`,
  ])}${final(tt, num(x))}`;
}

// --- Ejercicio 3: la tabla -----------------------------------------------------------------------

export function enunciado3(it, idioma) {
  const C = CTX[it.ctx];
  const es = idioma === 'es';
  const y = ys(it);
  const celda = (valor, esHueco) => (esHueco ? '<td class="hueco" aria-label="?">?</td>' : `<td>${valor}</td>`);
  const filaX = it.xs.map((x, i) => celda(x, it.modo === 'hueco' && it.col === i && it.que === 'x')).join('');
  const filaY = y.map((v, i) => celda(v, it.modo === 'hueco' && it.col === i && it.que === 'y')).join('');
  const tipo = it.tipo === 'directa'
    ? (es ? 'Las dos cantidades son <strong>directamente proporcionales</strong>.' : 'The two amounts are <strong>directly proportional</strong>.')
    : (es ? 'Las dos cantidades son <strong>inversamente proporcionales</strong>.' : 'The two amounts are <strong>inversely proportional</strong>.');
  const intro = introDe(it, idioma);
  const que = it.modo === 'constante'
    ? (it.tipo === 'directa'
      ? (es ? 'Halla la <strong>constante de proporcionalidad</strong> (y : x).' : 'Find the <strong>constant of proportionality</strong> (y : x).')
      : (es ? 'Halla la <strong>constante de proporcionalidad</strong> (x · y).' : 'Find the <strong>constant of proportionality</strong> (x · y).'))
    : (es ? 'Halla el número que falta.' : 'Find the missing number.');
  return `<p class="instruccion">${tipo}${intro ? ` ${intro}` : ''}</p>
    <div class="tabla-prop-caja"><table class="tabla-prop">
      <tr><th scope="row">${rotulo(C.x, idioma)}</th>${filaX}</tr>
      <tr><th scope="row">${rotulo(C.y, idioma)}</th>${filaY}</tr>
    </table></div>
    <p class="instruccion">${que}</p>`;
}

export function explica3(it, { tt, idioma }) {
  const directa = it.tipo === 'directa';
  const r = refDe(it);
  const xr = it.xs[r], yr = yDe(it, xr);
  const respuesta = respuestaEj3(it);
  const u = unidadEj3(it);
  const fin = final(tt, conUnidad(respuesta, u, idioma));
  const op = directa ? `${yr} : ${xr} = ${it.K}` : `${xr} · ${yr} = ${it.K}`;
  const nombre = directa ? P('Constante (y : x) con una columna completa', 'Constant (y : x) from a full column') : P('Constante (x · y) con una columna completa', 'Constant (x · y) from a full column');
  if (it.modo === 'constante') {
    const x2 = it.xs[1], y2 = yDe(it, x2);
    const comprueba = directa ? `${y2} : ${x2} = ${it.K}` : `${x2} · ${y2} = ${it.K}`;
    return `${lista([
      `${tt(directa ? P('Divide y entre x', 'Divide y by x') : P('Multiplica x por y', 'Multiply x by y'))}: ${cuenta(op)}`,
      `${tt(P('Comprueba con otra columna', 'Check with another column'))}: ${cuenta(comprueba)}`,
    ])}${fin}`;
  }
  const xj = it.xs[it.col], yj = yDe(it, xj);
  let paso2;
  if (it.que === 'y') paso2 = directa ? `y = ${xj} · ${it.K} = ${yj}` : `y = ${it.K} : ${xj} = ${yj}`;
  else paso2 = directa ? `x = ${yj} : ${it.K} = ${xj}` : `x = ${it.K} : ${yj} = ${xj}`;
  return `${lista([
    `${tt(nombre)}: ${cuenta(op)}`,
    `${tt(it.que === 'y' ? P('Halla la y que falta', 'Find the missing y') : P('Halla la x que falta', 'Find the missing x'))}: ${cuenta(paso2)}`,
  ])}${fin}`;
}

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
