// Textos de «Teorema de Pitágoras» de 2.º (ficha 39 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/geometria2.js';
import {
  txt, medida, nombreError, ERRORES_USADOS, contexto4,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const MENOS = '−';
const Q = x => G.exacto(x);

// --- Figuras ------------------------------------------------------------------------------------

/** La figura del ítem (ej. 2 y 3); el ej. 1 y el 4 no llevan. */
export function figura(it, idioma = 'es') {
  if (it.ej === 2) return G.trianguloPitagoras({ a: it.a, b: it.b, c: it.c, incognita: it.inc, unidad: it.unidad, idioma });
  return G.figuraPitagoras({ tipo: it.tipo, ...it.datos, unidad: it.unidad, idioma });
}

// --- Enunciados -----------------------------------------------------------------------------------

const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const REDONDEA = P('Si el resultado no es exacto, redondéalo a las décimas.', 'If the result is not exact, round it to 1 decimal place.');

const sep = idioma => (idioma === 'es' ? '; ' : ', ');
export const etiquetaLados = (o, unidad, idioma) => o.lados.map(l => medida(l, unidad, idioma)).join(sep(idioma));

export const enunciado1 = (it, idioma) => pregunta(idioma === 'en'
  ? 'Each triangle is given by the lengths of its three sides. Which of them is right-angled?'
  : 'Cada triángulo está dado por las longitudes de sus tres lados. ¿Cuál de ellos es rectángulo?');

export const enunciado2 = (it, idioma) => pregunta(idioma === 'en'
  ? `Find the length x of the missing side of the right-angled triangle. ${REDONDEA.en}`
  : `Calcula la longitud x del lado que falta del triángulo rectángulo. ${REDONDEA.es}`);

const D3 = {
  'diagonal-rectangulo': P(
    'Un rectángulo mide {base} de base y {altura} de altura. ¿Cuánto mide su diagonal?',
    'A rectangle is {base} wide and {altura} tall. How long is its diagonal?'),
  'altura-rectangulo': P(
    'La diagonal de un rectángulo mide {diagonal} y su base, {base}. ¿Cuánto mide su altura?',
    'The diagonal of a rectangle is {diagonal} long and its base is {base}. How tall is it?'),
  'diagonal-cuadrado': P(
    'Un cuadrado tiene {lado} de lado. ¿Cuánto mide su diagonal?',
    'A square has sides of {lado}. How long is its diagonal?'),
  'altura-isosceles': P(
    'Un triángulo isósceles tiene {base} de base y sus lados iguales miden {lado}. ¿Cuánto mide su altura?',
    'An isosceles triangle has a base of {base} and equal sides of {lado}. How tall is it?'),
  'lado-isosceles': P(
    'Un triángulo isósceles tiene {base} de base y {altura} de altura. ¿Cuánto miden sus lados iguales?',
    'An isosceles triangle has a base of {base} and a height of {altura}. How long are its equal sides?'),
  'altura-equilatero': P(
    'Un triángulo equilátero tiene {lado} de lado. ¿Cuánto mide su altura?',
    'An equilateral triangle has sides of {lado}. How tall is it?'),
  'lado-rombo': P(
    'Las diagonales de un rombo miden {D} y {d}. ¿Cuánto mide su lado?',
    'The diagonals of a rhombus are {D} and {d} long. How long is its side?'),
  'diagonal-rombo': P(
    'Un rombo tiene {lado} de lado y una diagonal de {D}. ¿Cuánto mide la otra diagonal?',
    'A rhombus has sides of {lado} and one diagonal of {D}. How long is the other diagonal?'),
  'apotema-hexagono': P(
    'Un hexágono regular tiene {lado} de lado. ¿Cuánto mide su apotema?',
    'A regular hexagon has sides of {lado}. How long is its apothem?'),
  'altura-trapecio': P(
    'Un trapecio isósceles tiene bases de {B} y {b}, y sus lados no paralelos miden {lado}. ¿Cuánto mide su altura?',
    'An isosceles trapezium has bases of {B} and {b}, and its slanting sides are {lado} long. How tall is it?'),
};

export const enunciado3 = (it, idioma) => {
  const texto = D3[it.tipo][idioma].replace(/\{(\w+)\}/g, (_, k) => medida(it.datos[k], it.unidad, idioma));
  return `${problema(texto)}${pregunta(REDONDEA[idioma])}`;
};

export const enunciado4 = (it, idioma) => problema(G.enunciado(contexto4(it), it.caso, idioma));

// --- Explicaciones ---------------------------------------------------------------------------------

const lineaPaso = (p, tt) => tt(p);
const resultadoTexto = (calc, unidad, idioma) => `x ${calc.exacta ? '=' : '≈'} ${medida(calc.resultado.valor, unidad, idioma)}`;
const solucion = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;

export function explica1(it, { tt, idioma }) {
  const filas = it.opciones.map(o => {
    const [a, b, c] = [...o.lados].sort((x, y) => Math.sign(Q(x).restar(Q(y)).num));
    const sa = Q(a).multiplicar(Q(a)).simplificar(), sb = Q(b).multiplicar(Q(b)).simplificar(), sc = Q(c).multiplicar(Q(c)).simplificar();
    const total = sa.sumar(sb).simplificar();
    const rect = o.tipo === 'rectangulo';
    const fin = rect ? tt(P('coinciden: es rectángulo', 'they match: right-angled')) : tt(P('no coinciden: no es rectángulo', 'they do not match: not right-angled'));
    return `${cuenta([a, b, c].map(l => txt(l, idioma)).join(sep(idioma)))}: ${txt(a, idioma)}² + ${txt(b, idioma)}² = ${txt(sa, idioma)} + ${txt(sb, idioma)} = ${txt(total, idioma)}; ${txt(c, idioma)}² = ${txt(sc, idioma)}; ${txt(total, idioma)} ${rect ? '=' : '≠'} ${txt(sc, idioma)} (${fin})`;
  });
  const bueno = [...it.opciones[it.correcta].lados].sort((x, y) => Math.sign(Q(x).restar(Q(y)).num));
  return `<p>${tt(P(
    'El lado mayor es la hipotenusa. Se suman los cuadrados de los otros dos y se compara con el cuadrado del mayor.',
    'The longest side is the hypotenuse. Add the squares of the other two and compare with the square of the longest.'))}</p>${lista(filas)}`
    + solucion(tt, bueno.map(l => txt(l, idioma)).join(sep(idioma)));
}

export function explica2(it, { tt, idioma }) {
  const guia = it.inc === 'c'
    ? P('x es la hipotenusa (el lado opuesto al ángulo recto): x² = a² + b², la suma de los cuadrados de los catetos',
      'x is the hypotenuse (the side opposite the right angle): x² = a² + b², the sum of the squares of the legs')
    : P(`x es un cateto: se resta al cuadrado de la hipotenusa el cuadrado del otro cateto: x² = c² ${MENOS} b²`,
      `x is a leg: subtract the square of the other leg from the square of the hypotenuse: x² = c² ${MENOS} b²`);
  const pasos = [`${tt(guia)}.`, ...it.calc.pasos.map(p => cuenta(lineaPaso(p, tt)))];
  if (!it.calc.exacta) pasos.push(`${tt(P('Se redondea a las décimas', 'Round to 1 decimal place'))}.`);
  return `${lista(pasos)}${solucion(tt, resultadoTexto(it.calc, it.unidad, idioma))}`;
}

const AYUDA3 = {
  'diagonal-rectangulo': P('La diagonal es la hipotenusa de un triángulo rectángulo cuyos catetos son la base y la altura', 'The diagonal is the hypotenuse of a right-angled triangle whose legs are the base and the height'),
  'altura-rectangulo': P('La diagonal es la hipotenusa; la base y la altura son los catetos', 'The diagonal is the hypotenuse; the base and the height are the legs'),
  'diagonal-cuadrado': P('La diagonal es la hipotenusa de un triángulo rectángulo cuyos dos catetos son lados del cuadrado', 'The diagonal is the hypotenuse of a right-angled triangle whose two legs are sides of the square'),
  'altura-isosceles': P('La altura parte la base por la mitad y forma un triángulo rectángulo: la hipotenusa es un lado igual y los catetos, la altura y la mitad de la base', 'The height splits the base in half and makes a right-angled triangle: the hypotenuse is an equal side and the legs are the height and half the base'),
  'lado-isosceles': P('La altura parte la base por la mitad y forma un triángulo rectángulo: los catetos son la altura y la mitad de la base, y la hipotenusa es un lado igual', 'The height splits the base in half and makes a right-angled triangle: the legs are the height and half the base, and the hypotenuse is an equal side'),
  'altura-equilatero': P('La altura parte la base por la mitad y forma un triángulo rectángulo: la hipotenusa es un lado y un cateto es la mitad del lado', 'The height splits the base in half and makes a right-angled triangle: the hypotenuse is a side and one leg is half the side'),
  'lado-rombo': P('Las diagonales de un rombo se cortan en ángulo recto y se parten por la mitad: el lado es la hipotenusa y los catetos son las mitades de las diagonales', 'The diagonals of a rhombus cross at a right angle and cut each other in half: the side is the hypotenuse and the legs are the halves of the diagonals'),
  'diagonal-rombo': P('Las diagonales de un rombo se cortan en ángulo recto y se parten por la mitad: el lado es la hipotenusa y los catetos son las mitades de las diagonales', 'The diagonals of a rhombus cross at a right angle and cut each other in half: the side is the hypotenuse and the legs are the halves of the diagonals'),
  'apotema-hexagono': P('En un hexágono regular el radio mide lo mismo que el lado; la apotema, el radio y medio lado forman un triángulo rectángulo (la hipotenusa es el radio)', 'In a regular hexagon the radius is as long as the side; the apothem, the radius and half a side make a right-angled triangle (the hypotenuse is the radius)'),
  'altura-trapecio': P('Al bajar la altura desde un vértice de arriba queda un triángulo rectángulo: la hipotenusa es el lado, y un cateto vale la mitad de la diferencia de las bases', 'Dropping the height from a top corner leaves a right-angled triangle: the hypotenuse is the slanting side and one leg is half the difference of the bases'),
};

// La pieza común escribe «la mitad de el lado»: aquí se contrae («del lado»).
const contraer = t => t.replace(/\bde el\b/g, 'del');
const MEDIA_DIAGONAL = P('media diagonal', 'half the diagonal');
/** En la diagonal del rombo, x es la diagonal entera: lo que se halla con Pitágoras es la media diagonal, y así se llama. */
function pasoRombo(t, i, tt) {
  if (i < 2) return t.replace(/^x²/, `(${tt(MEDIA_DIAGONAL)})²`);
  return t.replace(/^d = /, 'x = ');
}
/** La pieza común llama siempre «mayor» a la diagonal D; aquí se dice la que es de verdad (D puede ser la menor). */
function diagonalesReales(it, t) {
  if (it.tipo !== 'lado-rombo' && it.tipo !== 'diagonal-rombo') return t;
  const otra = it.tipo === 'lado-rombo' ? it.datos.d : it.calc.resultado.valor;
  if (Number(G.exacto(it.datos.D).restar(G.exacto(otra)).num) > 0) return t;
  const cambio = { 'la diagonal mayor': 'la diagonal menor', 'la diagonal menor': 'la diagonal mayor', 'the long diagonal': 'the short diagonal', 'the short diagonal': 'the long diagonal' };
  return t.replace(/la diagonal (mayor|menor)|the (long|short) diagonal/g, m => cambio[m]);
}
export function explica3(it, { tt, idioma }) {
  const previos = it.calc.pasosPrevios.map(p => cuenta(diagonalesReales(it, contraer(lineaPaso(p, tt)))));
  const propios = it.calc.pasos.map((p, i) => (it.tipo === 'diagonal-rombo' ? pasoRombo(lineaPaso(p, tt), i, tt) : lineaPaso(p, tt)));
  const pasos = [`${tt(AYUDA3[it.tipo])}.`, ...previos, ...propios.map(cuenta)];
  if (!it.calc.exacta) pasos.push(`${tt(P('Se redondea a las décimas', 'Round to 1 decimal place'))}.`);
  return `${lista(pasos)}${solucion(tt, resultadoTexto(it.calc, it.unidad, idioma))}`;
}

export function explica4(it, { tt, idioma }) {
  const ctx = contexto4(it), { caso } = it;
  const guia = caso.pregunta === ctx.roles.c
    ? P('Dibuja el triángulo rectángulo: lo que buscas es la hipotenusa (el lado inclinado, opuesto al ángulo recto): x² = a² + b²', 'Draw the right-angled triangle: you are looking for the hypotenuse (the slanting side, opposite the right angle): x² = a² + b²')
    : P(`Dibuja el triángulo rectángulo: lo que buscas es un cateto, así que se resta: x² = c² ${MENOS} b²`, `Draw the right-angled triangle: you are looking for a leg, so subtract: x² = c² ${MENOS} b²`);
  const pasos = [`${tt(guia)}.`, ...caso.pasos.map(p => cuenta(lineaPaso(p, tt)))];
  if (!caso.exacta) pasos.push(`${tt(caso.cifras === 1 ? P('Se redondea a las décimas', 'Round to 1 decimal place') : P('Se redondea a las centésimas', 'Round to 2 decimal places'))}.`);
  return `${lista(pasos)}${solucion(tt, `x ${caso.exacta ? '=' : '≈'} ${medida(caso.resultado.valor, caso.resultado.unidad, idioma)}`)}`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('¿Es rectángulo?', 'Is it right-angled?'), detalle: P('Comprueba con los lados', 'Check using the sides') },
    { nombre: P('Hipotenusa o cateto', 'Hypotenuse or leg'), detalle: P('El lado que falta', 'The missing side') },
    { nombre: P('Dentro de la figura', 'Inside a shape'), detalle: P('Diagonales, alturas y apotemas', 'Diagonals, heights and apothems') },
    { nombre: P('En un contexto', 'In context'), detalle: P('Escaleras, rampas, pantallas…', 'Ladders, ramps, screens…') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 12 o 7,5).', 'Type a number (for example 12 or 7.5).'),
  },
  ej1: {
    introduccion: P(
      `<p>En un triángulo <strong>rectángulo</strong>, el cuadrado de la hipotenusa (el lado mayor) es la suma de los cuadrados de los catetos: <strong>a² + b² = c²</strong>. Y al revés: si los tres lados cumplen esa igualdad <strong>exacta</strong>, el triángulo es rectángulo.</p>
        ${ejemplo('Lados 6, 8 y 10', '6² + 8² = 36 + 64 = 100 y 10² = 100', 'Es rectángulo')}`,
      `<p>In a <strong>right-angled</strong> triangle, the square of the hypotenuse (the longest side) is the sum of the squares of the legs: <strong>a² + b² = c²</strong>. And the other way round: if the three sides satisfy that equality <strong>exactly</strong>, the triangle is right-angled.</p>
        ${ejemplo('Sides 6, 8 and 10', '6² + 8² = 36 + 64 = 100 and 10² = 100', 'It is right-angled')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Para hallar la <strong>hipotenusa</strong>, se suman los cuadrados de los catetos y se hace la raíz. Para hallar un <strong>cateto</strong>, se resta al cuadrado de la hipotenusa el cuadrado del otro cateto. Si la raíz no es exacta, se redondea a las décimas.</p>
        ${ejemplo('Catetos 6 y 8', 'x² = 6² + 8² = 36 + 64 = 100', 'x = √100 = 10')}
        ${ejemplo('Hipotenusa 13 y un cateto 5', `x² = 13² ${MENOS} 5² = 169 ${MENOS} 25 = 144`, 'x = √144 = 12')}`,
      `<p>To find the <strong>hypotenuse</strong>, add the squares of the legs and take the square root. To find a <strong>leg</strong>, subtract the square of the other leg from the square of the hypotenuse. If the root is not exact, round to 1 decimal place.</p>
        ${ejemplo('Legs 6 and 8', 'x² = 6² + 8² = 36 + 64 = 100', 'x = √100 = 10')}
        ${ejemplo('Hypotenuse 13 and one leg 5', `x² = 13² ${MENOS} 5² = 169 ${MENOS} 25 = 144`, 'x = √144 = 12')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Muchas figuras esconden un <strong>triángulo rectángulo</strong>: la diagonal de un rectángulo o de un cuadrado, la altura de un triángulo isósceles (parte la base por la mitad), las diagonales de un rombo (se cortan en ángulo recto y se parten por la mitad)… Busca el triángulo, decide qué lado es la hipotenusa y aplica Pitágoras. En un hexágono regular, el radio mide lo mismo que el lado.</p>
        ${ejemplo('Cuadrado de lado 5', 'x² = 5² + 5² = 25 + 25 = 50', 'x = √50 ≈ 7,1')}`,
      `<p>Many shapes hide a <strong>right-angled triangle</strong>: the diagonal of a rectangle or a square, the height of an isosceles triangle (it splits the base in half), the diagonals of a rhombus (they cross at a right angle and cut each other in half)… Find the triangle, decide which side is the hypotenuse and use Pythagoras. In a regular hexagon, the radius is as long as the side.</p>
        ${ejemplo('Square with sides of 5', 'x² = 5² + 5² = 25 + 25 = 50', 'x = √50 ≈ 7.1')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Haz un dibujo y busca el <strong>triángulo rectángulo</strong>. El lado inclinado (la escalera, la rampa, el cable, la diagonal) es la <strong>hipotenusa</strong>; si lo que buscas es un cateto, se resta. Redondea como pide el enunciado.</p>
        ${ejemplo('Escalera de 5 m con el pie a 2 m de la pared', `x² = 5² ${MENOS} 2² = 25 ${MENOS} 4 = 21`, 'x = √21 ≈ 4,6 m')}`,
      `<p>Draw a sketch and find the <strong>right-angled triangle</strong>. The slanting side (the ladder, the ramp, the cable, the diagonal) is the <strong>hypotenuse</strong>; if you are looking for a leg, subtract. Round as the question says.</p>
        ${ejemplo('A 5 m ladder with its foot 2 m from the wall', `x² = 5² ${MENOS} 2² = 25 ${MENOS} 4 = 21`, 'x = √21 ≈ 4.6 m')}`,
    ),
  },
  pista: {
    truncar: P('Has cortado los decimales en lugar de redondear: si la cifra siguiente es 5 o más, la anterior sube.', 'You cut off the decimals instead of rounding: if the next digit is 5 or more, the one before goes up.'),
    'sin-raiz': P('Te has quedado en x²: falta hacer la raíz cuadrada.', 'You stopped at x²: the square root is still to do.'),
    'menos-cifras': P('Redondea a las décimas: deja una cifra decimal (no solo unidades).', 'Round to 1 decimal place: keep one decimal digit (not just whole numbers).'),
    'cateto-sumando': P('Para hallar un cateto no se suman los cuadrados: se resta al cuadrado de la hipotenusa el del otro cateto.', 'To find a leg you do not add the squares: subtract the other leg’s square from the hypotenuse’s square.'),
    'hipotenusa-restando': P('Para hallar la hipotenusa se suman los cuadrados de los catetos; no se restan.', 'To find the hypotenuse you add the squares of the legs; you do not subtract them.'),
    'sumar-lados': P('Has sumado (o restado) los lados sin elevarlos al cuadrado: en el teorema van los cuadrados.', 'You added (or subtracted) the sides without squaring them: the theorem uses the squares.'),
    'doble-en-vez-de-cuadrado': P('Has multiplicado por 2 en lugar de elevar al cuadrado: 6² es 6 · 6, no 6 · 2.', 'You multiplied by 2 instead of squaring: 6² is 6 · 6, not 6 · 2.'),
    'mitad-olvidada': P('Has usado el lado entero: en el triángulo rectángulo de la figura solo está la mitad.', 'You used the whole side: the right-angled triangle in the shape has only half of it.'),
    'diagonales-enteras': P('Has usado las diagonales enteras: el lado del rombo une las mitades de las diagonales.', 'You used the whole diagonals: the side of a rhombus joins the halves of the diagonals.'),
    'olvida-doblar': P('Has hallado la mitad de la diagonal: falta multiplicarla por 2 para tener la diagonal entera.', 'You found half the diagonal: multiply it by 2 to get the whole diagonal.'),
    'casi-rectangulo-agudo': P('En ese triángulo a² + b² sale mayor que c²: se parecen, pero no son iguales, así que no es rectángulo.', 'In that triangle a² + b² comes out greater than c²: they are close, but not equal, so it is not right-angled.'),
    'casi-rectangulo-obtuso': P('En ese triángulo a² + b² sale menor que c²: se parecen, pero no son iguales, así que no es rectángulo.', 'In that triangle a² + b² comes out less than c²: they are close, but not equal, so it is not right-angled.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
