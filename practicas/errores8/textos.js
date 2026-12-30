// Práctica «Caza el error» de la unidad 8, Geometría: textos de la interfaz. Los nombres de los errores salen de
// `ERRORES_TIPICOS` (geometria.js) y las explicaciones con números, de las plantillas de logica.js.
// Reglas: producto con «·», división «:», inglés sencillo.

import { ERRORES_TIPICOS } from '../_comun/geometria.js';
import { htmlLinea, lineaBuena, porque, resultadoBueno, textoResultado, esAngulo, LETRAS } from './logica.js';
import { errorEnLinea, LO_CORRECTO, reglaEnNegrita } from '../_comun/procedimiento.js';

const R = (es, en) => ({ es, en });
/** La regla que rompe cada error, en negrita en el feedback y en el «No lo sé». */
export const REGLAS = {
  'restar-de-360': R('Los tres ángulos de un triángulo suman 180°, no 360°.', 'The three angles of a triangle add up to 180°, not 360°.'),
  'sumar-sin-restar': R('Los tres ángulos de un triángulo suman 180°: el que falta es lo que queda al restar de 180° los otros dos.', 'The three angles of a triangle add up to 180°: the missing one is what is left when you take the other two away from 180°.'),
  'restar-solo-uno': R('Para hallar el tercer ángulo hay que restar de 180° los dos ángulos que se conocen, no solo uno.', 'To find the third angle you take both known angles away from 180°, not just one.'),
  'contiguo-por-opuesto': R('Los ángulos opuestos por el vértice son iguales; los de al lado suman 180°.', 'Vertically opposite angles are equal; angles next to each other add up to 180°.'),
  'diametro-como-radio': R('En L = 2 · π · r se usa el radio, que es la mitad del diámetro; con el diámetro, L = π · d.', 'In C = 2 · π · r you use the radius, which is half of the diameter; with the diameter, C = π · d.'),
  'perimetro-por-area': R('El perímetro es la suma de los lados; el área es base por altura.', 'The perimeter is the sum of the sides; the area is base times height.'),
  'area-por-perimetro': R('El área es base por altura; el perímetro es la suma de los lados.', 'The area is base times height; the perimeter is the sum of the sides.'),
  'medio-perimetro': R('Un rectángulo tiene cuatro lados: el perímetro es 2 · (base + altura).', 'A rectangle has four sides: the perimeter is 2 · (base + height).'),
  'lado-por-cuatro': R('Un rectángulo tiene dos lados de cada medida: el perímetro es 2 · base + 2 · altura, no 4 · base.', 'A rectangle has two sides of each length: the perimeter is 2 · base + 2 · height, not 4 · base.'),
  'unidad-cambiada': R('Una longitud (perímetro) se mide en cm, m…; una superficie (área), en cm², m²…', 'A length (perimeter) is measured in cm, m…; a surface (area), in cm², m²…'),
  'olvidar-entre-dos': R('El área de un triángulo es base · altura : 2.', 'The area of a triangle is base · height : 2.'),
  'superficie-por-diez': R('En superficie, cada salto entre unidades es de 100, no de 10.', 'For area, each step between units is 100, not 10.'),
  'sumar-sin-cuadrados': R('En el teorema de Pitágoras se suman los cuadrados de los catetos: x² = a² + b².', 'In Pythagoras’ theorem you add the squares of the legs: x² = a² + b².'),
  'olvidar-la-raiz': R('Al acabar, x² = un número: x es su raíz cuadrada.', 'At the end, x² = a number: x is its square root.'),
  'doble-por-cuadrado': R('Elevar al cuadrado es multiplicar el número por sí mismo: 6² = 6 · 6, no 2 · 6.', 'Squaring is multiplying the number by itself: 6² = 6 · 6, not 2 · 6.'),
  'restar-los-lados': R('Para hallar un cateto: x² = c² − b²; se restan los cuadrados, no los lados.', 'To find a leg: x² = c² − b²; you take away the squares, not the sides.'),
  'pi-por-radio': R('La longitud de la circunferencia es π por el diámetro (o 2 · π · r): con el radio solo, sale la mitad.', 'The length of a circle is π times the diameter (or 2 · π · r): with the radius alone, you get half.'),
  'subir-por-bajar': R('Para pasar a una unidad menor se multiplica: 1 m² = 100 dm², así que el número se hace más grande.', 'To change to a smaller unit, multiply: 1 m² = 100 dm², so the number gets bigger.'),
  'multiplicar-en-vez-de-dividir': R('El radio es la mitad del diámetro: se divide entre 2.', 'The radius is half of the diameter: you divide by 2.'),
};

export const TX = {
  nombre: {
    donde: { es: '¿Dónde está el error?', en: 'Where is the mistake?' },
    que: { es: '¿Qué error es?', en: 'What went wrong?' },
    corrige: { es: 'Corrígelo', en: 'Fix it' },
    elige: { es: 'Elige el resultado', en: 'Choose the answer' },
  },
  detalle: {
    donde: { es: 'El mismo problema resuelto de varias formas: toca el error de cada columna mala y di qué error es', en: 'The same problem solved in several ways: tap the mistake in each wrong column and say what it is' },
    que: { es: 'Una resolución con un error: elige cómo se llama', en: 'A solution with a mistake: choose its name' },
    corrige: { es: 'Una resolución con un error: escribe el resultado bien', en: 'A solution with a mistake: write the right answer' },
    elige: { es: 'Un problema de geometría: resuélvelo y elige su resultado', en: 'A geometry problem: solve it and choose its answer' },
  },
  instruccion: {
    donde: { es: 'Varios compañeros han resuelto el mismo problema, cada uno en una columna. Algunas columnas tienen un error. Toca la línea del error en cada columna que esté mal y pulsa «Comprobar».', en: 'Some students solved the same problem, one in each column. Some columns have a mistake. Tap the wrong line in each column that has a mistake and press “Check”.' },
    que: { es: 'Hay un error. ¿Qué ha hecho mal el compañero?', en: 'There is a mistake. What did the student do wrong?' },
    corrige: { es: 'Hay un error. Escribe el resultado bien.', en: 'There is a mistake. Write the right answer.' },
    elige: { es: 'Resuelve el problema y elige el resultado:', en: 'Solve the problem and choose the answer:' },
  },
  introduccion: {
    donde: {
      es: `<p>Verás el mismo problema de geometría resuelto por varios compañeros, cada uno en una columna. Unas columnas están bien y otras tienen <strong>un error</strong>; no se dice cuántas. Hay más de una forma correcta de resolverlo.</p><p><strong>Ejemplo:</strong> un triángulo tiene dos ángulos de 50° y 70°. ¿Cuánto mide el tercero?<br><strong>A:</strong> 50° + 70° = 120°. Después, 180° − 120° = 60°.<br><strong>B:</strong> 50° + 70° = 120°. Después, 360° − 120° = 240°.<br><strong>C:</strong> 180° − 50° = 130°. Después, 130° − 70° = 60°.</p><p>A y C están bien, cada una a su manera. B está mal en «360° − 120° = 240°»: los ángulos de un triángulo suman 180°, no 360°.</p><p>Toca la línea mala de cada columna que esté mal, deja sin tocar las que estén bien y pulsa «Comprobar». Después dirás qué error es.</p>`,
      en: `<p>You will see the same geometry problem solved by several students, one in each column. Some columns are right and some have <strong>a mistake</strong>; you are not told how many. There is more than one right way to solve it.</p><p><strong>Example:</strong> a triangle has two angles of 50° and 70°. How big is the third one?<br><strong>A:</strong> 50° + 70° = 120°. Then 180° − 120° = 60°.<br><strong>B:</strong> 50° + 70° = 120°. Then 360° − 120° = 240°.<br><strong>C:</strong> 180° − 50° = 130°. Then 130° − 70° = 60°.</p><p>A and C are right, each in its own way. B is wrong in “360° − 120° = 240°”: the angles of a triangle add up to 180°, not 360°.</p><p>Tap the wrong line in each column that has a mistake, leave the right ones alone and press “Check”. Then you will say what the mistake is.</p>`,
    },
    que: {
      es: `<p>Verás un problema de geometría resuelto por un compañero con un error. Tienes que elegir <strong>cómo se llama el error</strong>.</p><p><strong>Ejemplo:</strong><br>Un rectángulo mide 8 cm por 5 cm. ¿Cuál es su área?<br>Perímetro = 2 · (8 cm + 5 cm) = 26 cm<br>Respuesta: 26 cm.</p><p>El error es: <em>Ha calculado el perímetro en vez del área</em>.</p><p>Solo un nombre es verdadero; los otros son errores que el compañero no ha cometido.</p>`,
      en: `<p>You will see a geometry problem solved by a student with a mistake. You have to choose <strong>the name of the mistake</strong>.</p><p><strong>Example:</strong><br>A rectangle measures 8 cm by 5 cm. What is its area?<br>Perimeter = 2 · (8 cm + 5 cm) = 26 cm<br>Answer: 26 cm.</p><p>The mistake is: <em>Found the perimeter instead of the area</em>.</p><p>Only one name is true; the others are mistakes that the student did not make.</p>`,
    },
    corrige: {
      es: `<p>Ya sabes cazar errores; ahora toca <strong>arreglarlos</strong>. Verás una resolución con un error y escribirás el resultado bien.</p><p><strong>Ejemplo:</strong> un triángulo tiene dos ángulos de 50° y 70°. ¿Cuánto mide el tercero?<br>180° − 50° = 130°<br>El tercer ángulo mide 130°.</p><p>Falta restar el otro ángulo: 130° − 70° = 60°. Escribe 60.</p><p>Escribe solo el número; si hay unidad, ya está puesta.</p>`,
      en: `<p>You can already spot mistakes; now you have to <strong>fix</strong> them. You will see a solution with a mistake and you will write the right answer.</p><p><strong>Example:</strong> a triangle has two angles of 50° and 70°. How big is the third one?<br>180° − 50° = 130°<br>The third angle is 130°.</p><p>The other angle is still to be taken away: 130° − 70° = 60°. Write 60.</p><p>Write only the number; if there is a unit, it is already there.</p>`,
    },
    elige: {
      es: `<p>Verás un problema de geometría y tres o cuatro resultados. Solo uno está bien; los otros salen de <strong>errores típicos</strong>.</p><p><strong>Ejemplo:</strong> Dos ángulos de un triángulo miden 50° y 70°. ¿Cuánto mide el tercero?<br>a) 120° &nbsp; b) 60° &nbsp; c) 240°</p><p>Bien hecho: 50° + 70° = 120°, y 180° − 120° = <strong>60°</strong>. El 120° sale de sumar y no restar de 180°, y el 240°, de restar de 360° en vez de 180°.</p><p>Resuelve el problema en tu cuaderno antes de elegir.</p>`,
      en: `<p>You will see a geometry problem and three or four answers. Only one is right; the others come from <strong>common mistakes</strong>.</p><p><strong>Example:</strong> Two angles of a triangle are 50° and 70°. How big is the third one?<br>a) 120° &nbsp; b) 60° &nbsp; c) 240°</p><p>Done right: 50° + 70° = 120°, and 180° − 120° = <strong>60°</strong>. The 120° comes from adding but not taking away from 180°, and the 240° from taking away from 360° instead of 180°.</p><p>Solve the problem in your notebook before you choose.</p>`,
    },
  },
  comprobar: { es: 'Comprobar', en: 'Check' },
  col_bien: { es: 'bien', en: 'right' },
  col_mal: { es: 'error', en: 'mistake' },
  columna: { es: 'Columna', en: 'Column' },
  pregunta_col: { es: l => `¿Qué error hay en la columna ${l}?`, en: l => `What is the mistake in column ${l}?` },
  la_linea_es: { es: 'El error está en esta línea:', en: 'The mistake is in this line:' },
  resultado_bien: { es: 'El resultado correcto es:', en: 'The right answer is:' },
  has_escrito: { es: 'Has escrito', en: 'You wrote' },
  repite: { es: 'Es el mismo resultado equivocado.', en: 'That is the same wrong result.' },
  nombre_resultado: { es: 'Resultado', en: 'Answer' },
  en_blanco: { es: 'Escribe un número', en: 'Write a number' },
  sale_del_error: { es: 'Ese resultado sale de este error:', en: 'That answer comes from this mistake:' },
  bien_hecho: { es: 'Bien hecho:', en: 'Done right:' },
};

export const nombreError = (id, tt) => tt(ERRORES_TIPICOS[id].nombre);
export const cuenta = html => `<span class="cuenta">${html}</span>`;
const linea = (l, idioma) => cuenta(htmlLinea(l, idioma));

/** El nombre del error como frase, sin «Se llama:» delante (JL, 22-11). */
const frase = (id, tt) => `${nombreError(id, tt)}.`;

/** La explicación de los ej. 2 y 3: la línea con ordinal, qué error es, la regla rota en negrita, por qué y lo correcto (JL, 22-11). */
export function explicacion(item, { tt, idioma }, { escrito = null, resultado = null } = {}) {
  const tuyo = escrito !== null ? `${tt(TX.has_escrito)} ${cuenta(textoResultado(escrito, idioma, esAngulo(item)))}. ` : '';
  const aviso = resultado?.error === 'repite-el-error' ? `${tt(TX.repite)} ` : '';
  return `${tuyo}${aviso}${errorEnLinea(item.falsa, idioma)} <span class="linea-mala">${linea(item.lineas[item.falsa], idioma)}</span>`
    + `<br>${frase(item.error, tt)}${reglaEnNegrita(tt(REGLAS[item.error]))}${porque(item, idioma)}`
    + `<br>${tt(LO_CORRECTO)} <span class="linea-mala">${linea(lineaBuena(item), idioma)}</span>`;
}

// ─── Ejercicio 1 en columnas (JL, 22-11) ───────────────────────────────────────

/** El enunciado, una sola vez encima de las columnas. */
export const enunciadoColumnas = (item, idioma) => linea(item.enunciado, idioma);
/** Las columnas para `columnasPulsables` y `columnasFijas`: sus pasos, sin el enunciado. */
export const columnasDe = (item, idioma) => item.columnas.map((c, j) => ({ letra: LETRAS[j], lineasHtml: c.lineas.slice(1).map(l => linea(l, idioma)) }));

/** Columna a columna: si está bien (y por qué) o su línea mala, qué error es, la regla en negrita, por qué y lo correcto. */
export function explicacionColumnas(item, { tt, idioma }) {
  return item.columnas.map((c, j) => {
    const cabeza = `<strong>${tt(TX.columna)} ${LETRAS[j]}.</strong>`;
    if (!c.error) return `<p class="columna-explica">${cabeza} ${c.porque[idioma]}</p>`;
    const que = `${frase(c.error, tt)}${reglaEnNegrita(tt(REGLAS[c.error]))}`;
    return `<p class="columna-explica">${cabeza} ${tt(TX.la_linea_es)} <span class="linea-mala">${linea(c.lineas[c.falsa], idioma)}</span>`
      + `<br>${que}${c.porque[idioma]}`
      + `<br>${tt(LO_CORRECTO)} <span class="linea-mala">${linea(c.corregida, idioma)}</span></p>`;
  }).join('');
}

/** Las columnas malas: «la columna B» / «las columnas B y D» (en inglés, «column B» / «columns B and D»). */
function columnasMalas(item, idioma) {
  const l = item.columnas.map((c, j) => (c.error ? LETRAS[j] : null)).filter(Boolean);
  const lista = l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} ${idioma === 'en' ? 'and' : 'y'} ${l.at(-1)}`;
  return idioma === 'en' ? `${l.length > 1 ? 'columns' : 'column'} ${lista}` : `${l.length > 1 ? 'las columnas' : 'la columna'} ${lista}`;
}

/** Ejercicio 1: ¿dónde está el error? (la explicación de cada columna y, al final, cuáles están mal). */
export function explicaDonde(item, ctx) {
  const { tt, idioma } = ctx;
  const regla = tt({
    es: 'Repasa cada columna línea a línea: cada línea tiene que salir de la anterior con una cuenta bien hecha y con sentido para lo que pregunta el problema. Una columna puede estar bien aunque lo haga de otra forma.',
    en: 'Check each column line by line: each line must follow from the one before with a correct calculation that makes sense for what the problem asks. A column can be right even if it does it another way.',
  });
  return `${regla}${explicacionColumnas(item, ctx)}${tt({ es: 'El error está en', en: 'The mistake is in' })} <strong>${columnasMalas(item, idioma)}</strong>.`;
}

/** Ejercicio 2: ¿qué error es? */
export function explicaQue(item, ctx) {
  const regla = ctx.tt({
    es: 'Busca la línea que no sale bien de la anterior y piensa qué se ha hecho distinto de lo correcto: ese es el nombre del error.',
    en: 'Find the line that does not follow correctly from the one before and think what was done differently from the right way: that is the name of the mistake.',
  });
  return `${regla}<br>${explicacion(item, ctx)}`;
}

/** Ejercicio 3: corrígelo (la explicación acaba en el resultado). */
export function explicaCorrige(item, ctx) {
  const { tt, idioma } = ctx;
  const regla = tt({
    es: 'Encuentra la línea mala, hazla bien y sigue desde ahí hasta el resultado.',
    en: 'Find the wrong line, do it right and carry on from there to the answer.',
  });
  const fin = `${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(textoResultado(resultadoBueno(item), idioma, esAngulo(item)))}.`;
  return `${regla}<br>${explicacion(item, ctx)}<br>${fin}`;
}

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ───────────────────────────────────────────────────────

/** El error del ejercicio 4 que no está en `ERRORES_TIPICOS`. */
/** Comillas del nombre del error: españolas en español, inglesas en inglés (la 286 vio «» en el feedback en inglés). */
const COMILLAS = { abre: { es: '«', en: '“' }, cierra: { es: '»', en: '”' } };
const NOMBRES_ELIGE = {
  'pi-por-radio': { es: 'Ha multiplicado π por el radio: la longitud es π por el diámetro', en: 'Multiplied π by the radius: the length is π times the diameter' },
};
const nombreElige = (id, tt) => tt(NOMBRES_ELIGE[id] ?? ERRORES_TIPICOS[id].nombre);
const textoOpcion = (o, idioma) => (idioma === 'en' ? o.en : o.texto);
const solucionElige = (item, idioma) => textoOpcion(item.opciones.find(o => o.error === null), idioma);
const comoElige = (item, idioma) => item.como.map(l => linea(l, idioma)).join(' → ');

export const opcionElige = (o, idioma) => cuenta(textoOpcion(o, idioma));

/** El feedback del ejercicio 4: el resultado, de qué error sale lo elegido (con su regla) y cómo se hace. */
export function explicacionElige(item, elegido, { tt, idioma }) {
  const op = item.opciones.find(o => o.texto === elegido);
  const error = op?.error ? `<br>${tt(TX.sale_del_error)} ${tt(COMILLAS.abre)}${nombreElige(op.error, tt)}${tt(COMILLAS.cierra)}.${reglaEnNegrita(tt(REGLAS[op.error]))}` : '<br>';
  return `${cuenta(solucionElige(item, idioma))}${error}${tt(TX.bien_hecho)} ${comoElige(item, idioma)}`;
}

/** «No lo sé» del ejercicio 4: cómo se hace con estos números y la respuesta. */
export function explicaElige(item, { tt, idioma }) {
  return `${tt(TX.bien_hecho)} ${comoElige(item, idioma)}<br>${tt({ es: 'La respuesta es', en: 'The answer is' })} ${cuenta(solucionElige(item, idioma))}.`;
}
