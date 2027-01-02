// Textos de «Parábolas» de 2.º (ficha 61 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/graficas.js';
import {
  txt, par, parabolaTxt, VENTANA, nombreError, importe, puntosRed, diferencias, CONTEXTOS4,
  ERRORES1, ERRORES2, ERRORES3, ERRORES4,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const solucion = (tt, t) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(t)}</p>`;
const MENOS = '−';
const neg = (x, idioma) => (x < 0 ? `(${txt(x, idioma)})` : txt(x, idioma));
/** Tarea 80: «a · (x)² ± |b| · (x) ± |c|», sin los términos que valen 0 («+ 0»). */
const sustituida = (a, b, c, x, idioma) => `${txt(a, idioma)} · ${neg(x, idioma)}²${b === 0 ? '' : ` ${b < 0 ? MENOS : '+'} ${txt(Math.abs(b), idioma)} · ${neg(x, idioma)}`}${c === 0 ? '' : ` ${c < 0 ? MENOS : '+'} ${txt(Math.abs(c), idioma)}`}`;

// --- Figuras (ninguna alt dice la solución) -----------------------------------------------------------------

const ALT_CURVA = P('Una curva dibujada sobre unos ejes con cuadrícula, de −6 a 6 en los dos ejes.', 'A curve drawn on axes with a grid, from −6 to 6 on both axes.');
const ALT_VACIO = P('Unos ejes con cuadrícula, de −6 a 6 en los dos ejes, sin ninguna curva todavía.', 'Axes with a grid, from −6 to 6 on both axes, with no curve yet.');
const dibujo = (elementos, alt, idioma) => G.plano({ x: VENTANA.x, y: VENTANA.y, elementos, idioma, alt });

export function figura(it, idioma = 'es') {
  if (it.ej === 1 && it.modo === 'dibujar') return dibujo([], ALT_VACIO, idioma);
  return dibujo([elementoDe(it)], ALT_CURVA, idioma);
}
function elementoDe(it) {
  if (it.f) return it.f.tipo === 'parabola' ? { tipo: 'parabola', a: it.f.a, b: it.f.b, c: it.f.c } : it.f.tipo === 'inversa' ? { tipo: 'inversa', k: it.f.k } : { tipo: 'recta', m: it.f.m, n: it.f.n };
  return { tipo: 'parabola', a: it.a, b: it.b, c: it.c };
}
export function figuraOpcion(it, i, idioma = 'es') {
  const o = it.opciones[i], letra = 'ABCD'[i];
  return G.plano({ x: VENTANA.x, y: VENTANA.y, elementos: [{ tipo: 'parabola', a: o.a, b: o.b, c: o.c }], idioma, alt: P(`Gráfica ${letra}`, `Graph ${letra}`) });
}
/** Los tres cruces con que se resuelve «dibujar»: el vértice y los dos más cercanos. */
export function puntosDeSolucion(it) {
  return puntosRed(it).sort((p, q) => Math.abs(p[0] - it.h) - Math.abs(q[0] - it.h) || p[0] - q[0]).slice(0, 3).sort((p, q) => p[0] - q[0]);
}

// --- Las situaciones del ej. 4 ------------------------------------------------------------------------------

const ETQ = {
  tarifa: { x: P('Minutos', 'Minutes'), y: P('Precio', 'Price') },
  taxi: { x: P('Kilómetros', 'Kilometres'), y: P('Precio', 'Price') },
  valla: { x: P('Lado (m)', 'Side (m)'), y: P('Coste', 'Cost') },
  bici: { x: P('Horas', 'Hours'), y: P('Distancia (km)', 'Distance (km)') },
  suelo: { x: P('Lado (m)', 'Side (m)'), y: P('Coste', 'Cost') },
  hoja: { x: P('Lado (cm)', 'Side (cm)'), y: P('Área (cm²)', 'Area (cm²)') },
  caida: { x: P('Tiempo (s)', 'Time (s)'), y: P('Altura caída (m)', 'Distance fallen (m)') },
  fichas: { x: P('Lado (fichas)', 'Side (counters)'), y: P('Fichas en total', 'Counters in total') },
};
const CUENTA = { tarifa: 'c', taxi: 'c', valla: 'e', suelo: 'e' };
export function formatoY(it, y, idioma) {
  const t = CUENTA[it.ctx];
  return t === 'c' ? importe(y, idioma) : t === 'e' ? `${txt(y, idioma)} €` : txt(y, idioma);
}
const eur = (c, idioma) => importe(c, idioma);
const OBJETO = { piedra: P('una piedra', 'a stone'), bola: P('una bola de hierro', 'an iron ball'), fichas: P('fichas', 'counters'), baldosas: P('baldosas', 'tiles'), cromos: P('cromos', 'cards') };

export function situacion(it, idioma) {
  const d = it.datos, en = idioma === 'en';
  switch (it.ctx) {
    case 'tarifa': return en ? `A phone call costs ${eur(d.c, idioma)} to connect plus ${eur(d.p, idioma)} per minute. The price of the call depends on the minutes.` : `Una llamada cuesta ${eur(d.c, idioma)} por establecerla más ${eur(d.p, idioma)} por cada minuto. El precio de la llamada depende de los minutos.`;
    case 'taxi': return en ? `A taxi charges ${eur(d.c, idioma)} to start plus ${eur(d.p, idioma)} per kilometre. The price depends on the kilometres.` : `Un taxi cobra ${eur(d.c, idioma)} por empezar el viaje más ${eur(d.p, idioma)} por cada kilómetro. El precio depende de los kilómetros.`;
    case 'valla': return en ? `A square garden is fenced all round. The fence costs ${d.p} € per metre. The cost depends on the side of the garden.` : `Se vallan los cuatro lados de un jardín cuadrado. La valla cuesta ${d.p} € cada metro. El coste depende del lado del jardín.`;
    case 'bici': return en ? `A cyclist rides at a constant ${d.v} km/h. The distance depends on the hours.` : `Un ciclista va a ${d.v} km/h constantes. La distancia recorrida depende de las horas.`;
    case 'suelo': return en ? `A square room is tiled. The tiling costs ${d.p} € per square metre. The cost depends on the side of the room.` : `Se embaldosa una habitación cuadrada. El embaldosado cuesta ${d.p} € cada metro cuadrado. El coste depende del lado de la habitación.`;
    case 'hoja': return en ? 'A square sheet of paper. Its area depends on the length of its side.' : 'Una hoja de papel cuadrada. Su área depende de lo que mide el lado.';
    case 'caida': return en ? `${txt1(OBJETO[d.objeto], idioma)} is dropped from a tower. The distance it has fallen depends on the seconds.` : `Se deja caer ${OBJETO[d.objeto].es} desde una torre. La distancia que ha caído depende de los segundos.`;
    default: return en ? `${OBJETO[d.objeto].en[0].toUpperCase()}${OBJETO[d.objeto].en.slice(1)} are laid out in a square, k rows of k. The total depends on the side.` : `Se colocan ${OBJETO[d.objeto].es} formando un cuadrado, k filas de k. El total depende del lado.`;
  }
}
function txt1(o, idioma) { const t = o[idioma]; return t[0].toUpperCase() + t.slice(1); }
const RAZON = {
  tarifa: P('hay una parte fija y otra que crece siempre lo mismo (lo mismo por cada minuto): eso es y = mx + n, una recta', 'there is a fixed part and a part that grows by the same amount each minute: that is y = mx + c, a straight line'),
  taxi: P('hay una parte fija y otra que crece siempre lo mismo (lo mismo por cada kilómetro): eso es y = mx + n, una recta', 'there is a fixed part and a part that grows by the same amount each kilometre: that is y = mx + c, a straight line'),
  valla: P('el coste es el precio del metro por el perímetro, 4 · lado: crece siempre lo mismo al alargar un metro el lado, una recta', 'the cost is the price per metre times the perimeter, 4 · side: it grows by the same amount for each extra metre of side, a straight line'),
  bici: P('la distancia crece siempre lo mismo cada hora (velocidad · tiempo): una recta', 'the distance grows by the same amount every hour (speed · time): a straight line'),
  suelo: P('el coste depende del área, lado · lado, y el lado aparece al cuadrado: y = ax², una parábola', 'the cost depends on the area, side · side, so the side appears squared: y = ax², a parabola'),
  hoja: P('el área es lado · lado, el lado al cuadrado: y = x², una parábola', 'the area is side · side, the side squared: y = x², a parabola'),
  caida: P('la distancia crece cada vez más deprisa (se cae con x²): una parábola', 'the distance grows faster and faster (it depends on x²): a parabola'),
  fichas: P('un cuadrado de k filas de k fichas tiene k · k, el lado al cuadrado: una parábola', 'a square of k rows of k has k · k, the side squared: a parabola'),
};

// --- Enunciados ------------------------------------------------------------------------------------------------

const pregunta = t => `<p class="instruccion">${t}</p>`;
const ecuacion = t => `<p class="ecuacion">${t}</p>`;
const en = idioma => idioma === 'en';

export const enunciado1 = (it, idioma) => {
  const e = ecuacion(parabolaTxt(it, idioma));
  if (it.modo === 'valor') return `${e}${pregunta(en(idioma) ? `What is the value of y when x = ${txt(it.x, idioma)}? Write a number.` : `¿Cuánto vale y cuando x = ${txt(it.x, idioma)}? Escribe un número.`)}`;
  if (it.modo === 'grafica') return `${e}${pregunta(en(idioma) ? 'Which of these graphs is the parabola of this function?' : '¿Cuál de estas gráficas es la parábola de esta función?')}`;
  return `${e}${pregunta(en(idioma) ? 'Draw this parabola: tap three points of the curve on the grid, then press “Check”.' : 'Dibuja esta parábola: toca tres puntos de la curva en la cuadrícula y pulsa «Comprobar».')}`;
};
export const enunciado2 = (it, idioma) => {
  const e = ['vertice-expr', 'eje', 'extremo-expr'].includes(it.modo) ? ecuacion(parabolaTxt(it, idioma)) : '';
  const q = {
    'vertice-expr': P('¿Cuál es el vértice de esta parábola? Escríbelo así: (x, y).', 'What is the vertex of this parabola? Write it like this: (x, y).'),
    'vertice-grafica': P('¿Cuál es el vértice de esta parábola? Escríbelo así: (x, y).', 'What is the vertex of this parabola? Write it like this: (x, y).'),
    eje: P('¿Cuál es el eje de simetría de esta parábola? Escribe el número x de la recta x = …', 'What is the axis of symmetry of this parabola? Write the number x of the line x = …'),
    'extremo-expr': P('El vértice de esta parábola, ¿es un máximo o un mínimo?', 'Is the vertex of this parabola a maximum or a minimum?'),
    'extremo-grafica': P('El vértice de esta parábola, ¿es un máximo o un mínimo?', 'Is the vertex of this parabola a maximum or a minimum?'),
  }[it.modo];
  return `${e}${pregunta(en(idioma) ? q.en : q.es)}`;
};
export const enunciado3 = (it, idioma) => (it.modo === 'expresion'
  ? `${ecuacion(G.funcionATexto(it.f, idioma))}${pregunta(en(idioma) ? 'What kind of function is this?' : '¿Qué tipo de función es esta?')}`
  : pregunta(en(idioma) ? 'What kind of function does this graph show?' : '¿Qué tipo de función representa esta gráfica?'));
export function tablaSituacion(it, idioma) {
  const d = it.datos;
  // Tarea 80: las fichas pueden ser baldosas o cromos; la tabla dice lo mismo que el enunciado («Tiles are laid out…» con
  // «Side (tiles)», no «Side (counters)»).
  const o = it.ctx === 'fichas' ? OBJETO[d.objeto] : null;
  const { x, y } = o ? { x: P(`Lado (${o.es})`, `Side (${o.en})`), y: P(`${txt1(o, 'es')} en total`, `${txt1(o, 'en')} in total`) } : ETQ[it.ctx];
  return `<table class="tabla-valores"><tr><th>${idioma === 'en' ? x.en : x.es}</th>${d.xs.map(v => `<td>${txt(v, idioma)}</td>`).join('')}</tr><tr><th>${idioma === 'en' ? y.en : y.es}</th>${d.ys.map(v => `<td>${formatoY(it, v, idioma)}</td>`).join('')}</tr></table>`;
}
export const enunciado4 = (it, idioma) => {
  const q = pregunta(en(idioma) ? 'Which model fits: linear or quadratic?' : '¿Qué modelo sirve: lineal o cuadrático?');
  if (it.modo === 'enunciado') return `<p class="situacion">${situacion(it, idioma)}</p>${q}`;
  return `${CONTEXTOS4[it.ctx].claro ? '' : `<p class="situacion">${situacion(it, idioma)}</p>`}${tablaSituacion(it, idioma)}${q}`;
};

// --- Explicaciones ---------------------------------------------------------------------------------------------

export function explica1(it, { tt, idioma }) {
  if (it.modo === 'valor') {
    const { a, b, c, x } = it;
    const t2 = `${txt(a, idioma)} · ${neg(x, idioma)}² = ${txt(a, idioma)} · ${txt(x * x, idioma)} = ${txt(a * x * x, idioma)}`;
    const t1 = b === 0 ? null : `${txt(b, idioma)} · ${neg(x, idioma)} = ${txt(b * x, idioma)}`;
    return `${lista([
      `${tt(P('Sustituye x por su valor en la expresión', 'Replace x with its value in the expression'))}: ${cuenta(`y = ${sustituida(a, b, c, x, idioma)}`)}.`,
      `${tt(x < 0 ? P('Primero la potencia (un número negativo al cuadrado da positivo), y luego multiplica', 'First the power (a negative number squared is positive), then multiply') : P('Primero la potencia y luego multiplica', 'First the power, then multiply'))}: ${cuenta(t2)}${t1 ? `; ${cuenta(t1)}` : ''}.`,
      `${tt(P('Suma todo', 'Add everything up'))}: ${cuenta(`${txt(a * x * x, idioma)}${t1 ? ` ${b * x < 0 ? MENOS : '+'} ${txt(Math.abs(b * x), idioma)}` : ''}${c === 0 ? '' : ` ${c < 0 ? MENOS : '+'} ${txt(Math.abs(c), idioma)}`} = ${txt(it.resp, idioma)}`)}.`,
    ])}${solucion(tt, `y = ${txt(it.resp, idioma)}`)}`;
  }
  if (it.modo === 'grafica') {
    const letra = 'ABCD'[it.correcta];
    const [h, k] = [it.h, it.k];
    return `${lista([
      `${tt(P('El signo de a dice hacia dónde se abre', 'The sign of a tells you which way it opens'))}: a = ${txt(it.a, idioma)} ${tt(it.a > 0 ? P('(positivo: se abre hacia arriba)', '(positive: opens upwards)') : P('(negativo: se abre hacia abajo)', '(negative: opens downwards)'))}. ${tt(P('Cuanto mayor es a (sin el signo), más estrecha es la parábola', 'The bigger a is (ignoring the sign), the narrower the parabola'))}.`,
      `${tt(P('Busca el vértice: es el punto más alto o más bajo', 'Find the vertex: the highest or lowest point'))}: x = ${txt(h, idioma)}, y = ${txt(k, idioma)}, ${tt(P('el punto', 'the point'))} ${cuenta(par([h, k], idioma))}.`,
      `${tt(P('Solo una de las cuatro gráficas tiene todo eso a la vez', 'Only one of the four graphs has all of that at once'))}.`,
    ])}${solucion(tt, `${tt(P('la gráfica', 'graph'))} ${letra}`)}`;
  }
  const pts = puntosDeSolucion(it);
  const filas = pts.map(([x, y]) => `x = ${txt(x, idioma)}: ${cuenta(`y = ${sustituida(it.a, it.b, it.c, x, idioma)} = ${txt(y, idioma)}`)} → ${cuenta(par([x, y], idioma))}`).join('; ');
  return `${lista([
    `${tt(P('Haz una tabla de valores: da a x unos valores y calcula y', 'Make a table of values: give x some values and work out y'))}: ${filas}.`,
    `${tt(P('Toca esos puntos en la cuadrícula; todos están en un cruce y caen dentro del plano', 'Tap those points on the grid; all of them sit on a crossing inside the plane'))}.`,
  ])}${solucion(tt, pts.map(p => par(p, idioma)).join('; '))}`;
}

export function explica2(it, { tt, idioma }) {
  const { a, b, c, h, k } = it;
  const conExp = it.modo === 'vertice-expr' || it.modo === 'eje' || it.modo === 'extremo-expr';
  const pasoEje = `${tt(P('El eje de simetría (y la x del vértice) es x = −b : (2a)', 'The axis of symmetry (and the x of the vertex) is x = −b ÷ (2a)'))}: ${cuenta(`x = ${MENOS}${neg(b, idioma)} ${idioma === 'en' ? '÷' : ':'} (2 · ${neg(a, idioma)}) = ${txt(h, idioma)}`)}.`;
  if (it.modo === 'eje') return `${lista([pasoEje])}${solucion(tt, `x = ${txt(h, idioma)}`)}`;
  if (it.modo === 'vertice-expr') {
    return `${lista([
      pasoEje,
      `${tt(P('La y del vértice se calcula poniendo esa x en la expresión', 'The y of the vertex is found by putting that x into the expression'))}: ${cuenta(`y = ${sustituida(a, b, c, h, idioma)} = ${txt(k, idioma)}`)}.`,
    ])}${solucion(tt, par([h, k], idioma))}`;
  }
  if (it.modo === 'vertice-grafica') {
    return `${lista([
      `${tt(P('El vértice es el punto donde la curva cambia de subir a bajar (o al revés): el más alto o el más bajo', 'The vertex is the point where the curve turns from going up to going down (or the other way): the highest or the lowest'))}.`,
      `${tt(P('Lee sus dos coordenadas en la cuadrícula: primero la x y luego la y', 'Read its two coordinates on the grid: first x, then y'))}.`,
    ])}${solucion(tt, par([h, k], idioma))}`;
  }
  const palabra = it.resp === 'maximo' ? P('un máximo', 'a maximum') : P('un mínimo', 'a minimum');
  return `${lista([
    `${tt(conExp ? P('Mira el signo de a, el número que multiplica a x²', 'Look at the sign of a, the number that multiplies x²') : P('Mira hacia dónde se abre la curva', 'Look at which way the curve opens'))}${conExp ? `: a = ${txt(a, idioma)}` : ''}.`,
    // Tarea 80: con la expresión se dice qué significa el signo («a = −1, negativa: se abre hacia abajo»); con la gráfica, lo que se ve.
    `${tt(conExp
      ? (a > 0 ? P('Como a es positiva, se abre hacia arriba: el vértice es el punto más bajo, un mínimo', 'As a is positive, it opens upwards: the vertex is the lowest point, a minimum') : P('Como a es negativa, se abre hacia abajo: el vértice es el punto más alto, un máximo', 'As a is negative, it opens downwards: the vertex is the highest point, a maximum'))
      : (a > 0 ? P('Se abre hacia arriba: el vértice es el punto más bajo, un mínimo', 'It opens upwards: the vertex is the lowest point, a minimum') : P('Se abre hacia abajo: el vértice es el punto más alto, un máximo', 'It opens downwards: the vertex is the highest point, a maximum')))}.`,
  ])}${solucion(tt, tt(palabra))}`;
}

export const ETIQUETAS3 = {
  directa: P('De proporcionalidad directa (y = mx)', 'Direct proportion (y = mx)'),
  afin: P('Afín (y = mx + n, con n ≠ 0)', 'Linear (y = mx + c, with c ≠ 0)'),
  cuadratica: P('Cuadrática (y = ax² + bx + c)', 'Quadratic (y = ax² + bx + c)'),
  inversa: P('De proporcionalidad inversa (y = k/x)', 'Inverse proportion (y = k/x)'),
};
export function explica3(it, { tt }) {
  const t = it.tipo, exp = it.modo === 'expresion';
  const por = {
    directa: exp ? P('Lleva x sola, multiplicada por un número, y nada sumado: y = mx', 'It has x on its own, times a number, and nothing added: y = mx') : P('Es una recta que pasa por el origen (0, 0)', 'It is a straight line through the origin (0, 0)'),
    afin: exp ? P('Lleva x sin elevar y además un número sumado o restado: y = mx + n con n ≠ 0', 'It has x (not squared) and a number added or subtracted: y = mx + c with c ≠ 0') : P('Es una recta que no pasa por el origen', 'It is a straight line that does not go through the origin'),
    cuadratica: exp ? P('Lleva x² (x elevada al cuadrado)', 'It has x² (x squared)') : P('Es una curva con un vértice, una parábola', 'It is a curve with a vertex, a parabola'),
    inversa: exp ? P('La x está dividiendo (en el denominador): y = k/x', 'x is dividing (in the denominator): y = k/x') : P('Son dos ramas que se acercan a los ejes sin tocarlos', 'It has two branches that get close to the axes without touching them'),
  };
  return `${lista([
    `${tt(exp ? P('Mira la expresión: ¿lleva x²? ¿está x dividiendo? ¿lleva un número sumado?', 'Look at the expression: does it have x²? Is x dividing? Is a number added?') : P('Mira la forma de la gráfica: ¿recta o curva? ¿pasa por el origen?', 'Look at the shape of the graph: straight or curved? Does it go through the origin?'))}`,
    `${tt(por[t])}.`,
  ])}${solucion(tt, tt(ETIQUETAS3[t]))}`;
}

export const ETIQUETAS4 = {
  lineal: P('Lineal (una recta: y = mx + n)', 'Linear (a straight line: y = mx + c)'),
  cuadratica: P('Cuadrático (una parábola: y = ax² + bx + c)', 'Quadratic (a parabola: y = ax² + bx + c)'),
};
export function explica4(it, { tt, idioma }) {
  const d = it.datos, dif = diferencias(d.ys);
  const fm = v => formatoY(it, v, idioma);
  const pasoDif = `${tt(P('Mira cuánto cambia y cada vez que x sube lo mismo', 'Look at how much y changes each time x goes up by the same amount'))}: ${cuenta(dif.map(fm).join(', '))}.`;
  const razon = tt(RAZON[it.ctx]);
  const pasos = it.modo === 'tabla'
    ? [pasoDif, `${tt(it.tipo === 'lineal' ? P('Crece siempre lo mismo: es lineal', 'It always grows by the same amount: it is linear') : P('Los aumentos no son iguales (van creciendo): no es una recta, es cuadrático', 'The increases are not equal (they keep getting bigger): it is not a line, it is quadratic'))}.`]
    : [`${tt(P('Piensa cómo depende y de x', 'Think how y depends on x'))}: ${razon}.`];
  return `${lista(pasos)}${solucion(tt, tt(ETIQUETAS4[it.tipo]))}`;
}

// --- Textos generales --------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Tabla y gráfica', 'Table and graph'), detalle: P('Calcula y, elige la gráfica o dibuja la parábola', 'Work out y, choose the graph or draw the parabola') },
    { nombre: P('Vértice y eje', 'Vertex and axis'), detalle: P('Vértice, eje de simetría, máximo o mínimo', 'Vertex, axis of symmetry, maximum or minimum') },
    { nombre: P('¿Qué tipo de función?', 'What kind of function?'), detalle: P('Directa, afín, cuadrática o inversa', 'Direct, linear, quadratic or inverse') },
    { nombre: P('¿Lineal o cuadrática?', 'Linear or quadratic?'), detalle: P('Elige el modelo de una situación', 'Choose the model of a situation') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has marcado', 'You marked'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 2 o −1,5).', 'Type a number (for example 2 or −1.5).'),
    aviso_par: P('Escribe el punto así: (x, y), por ejemplo (2, −3).', 'Type the point like this: (x, y), for example (2, −3).'),
    aviso_puntos: P('Toca tres puntos de la curva (o muévelos con las flechas).', 'Tap three points of the curve (or move them with the arrow keys).'),
    maximo: P('Un máximo', 'A maximum'),
    minimo: P('Un mínimo', 'A minimum'),
  },
  ej1: {
    introduccion: P(
      `<p>Una <strong>función cuadrática</strong> es <strong>y = ax² + bx + c</strong> (con a ≠ 0) y su gráfica es una <strong>parábola</strong>. Para dibujarla se hace una <strong>tabla de valores</strong>: se da un valor a x y se calcula y. Ojo: primero la potencia (el cuadrado de un número negativo es positivo) y luego el producto.</p>
        ${ejemplo('y = x² − 2, x = −3', 'y = (−3)² − 2 = 9 − 2', 'y = 7')}`,
      `<p>A <strong>quadratic function</strong> is <strong>y = ax² + bx + c</strong> (with a ≠ 0) and its graph is a <strong>parabola</strong>. To draw it, make a <strong>table of values</strong>: give x a value and work out y. Careful: power first (a negative number squared is positive), then the product.</p>
        ${ejemplo('y = x² − 2, x = −3', 'y = (−3)² − 2 = 9 − 2', 'y = 7')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>El <strong>vértice</strong> de una parábola es su punto más alto (<strong>máximo</strong>, si a &lt; 0) o más bajo (<strong>mínimo</strong>, si a &gt; 0). La recta vertical que pasa por él es el <strong>eje de simetría</strong>: <strong>x = −b : (2a)</strong>. La y del vértice se calcula poniendo esa x en la expresión.</p>
        ${ejemplo('y = x² − 4x + 1', 'x = −(−4) : (2 · 1) = 2; y = 2² − 4 · 2 + 1 = −3', 'Vértice (2, −3), un mínimo')}`,
      `<p>The <strong>vertex</strong> of a parabola is its highest point (a <strong>maximum</strong>, if a &lt; 0) or its lowest point (a <strong>minimum</strong>, if a &gt; 0). The vertical line through it is the <strong>axis of symmetry</strong>: <strong>x = −b ÷ (2a)</strong>. The y of the vertex is found by putting that x into the expression.</p>
        ${ejemplo('y = x² − 4x + 1', 'x = −(−4) ÷ (2 · 1) = 2; y = 2² − 4 · 2 + 1 = −3', 'Vertex (2, −3), a minimum')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Cuatro tipos de función: <strong>directa</strong> (y = mx, recta por el origen), <strong>afín</strong> (y = mx + n con n ≠ 0, recta que no pasa por el origen), <strong>cuadrática</strong> (lleva x², parábola) e <strong>inversa</strong> (y = k/x, la x divide, dos ramas).</p>
        ${ejemplo('y = x/2 lleva x multiplicada por 1/2', 'y = 2/x lleva la x dividiendo', 'La primera es directa; la segunda, inversa')}`,
      `<p>Four kinds of function: <strong>direct</strong> (y = mx, a line through the origin), <strong>linear</strong> (y = mx + c with c ≠ 0, a line that does not go through the origin), <strong>quadratic</strong> (has x², a parabola) and <strong>inverse</strong> (y = k/x, x divides, two branches).</p>
        ${ejemplo('y = x/2 has x multiplied by 1/2', 'y = 2/x has x dividing', 'The first is direct; the second is inverse')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Un modelo es <strong>lineal</strong> si y crece (o baja) <strong>siempre lo mismo</strong> cuando x sube lo mismo: su gráfica es una recta. Es <strong>cuadrático</strong> si aparece x² (un lado al cuadrado, un área…): los aumentos de y van creciendo.</p>
        ${ejemplo('x = 1, 2, 3, 4 da y = 1, 4, 9, 16', 'Los aumentos son 3, 5, 7: no son iguales', 'Es cuadrático (y = x²)')}`,
      `<p>A model is <strong>linear</strong> if y <strong>always changes by the same amount</strong> when x goes up by the same amount: its graph is a line. It is <strong>quadratic</strong> if x² appears (a side squared, an area…): the increases of y keep growing.</p>
        ${ejemplo('x = 1, 2, 3, 4 gives y = 1, 4, 9, 16', 'The increases are 3, 5, 7: they are not equal', 'It is quadratic (y = x²)')}`,
    ),
  },
  pista: {
    'cuadrado-del-negativo': P('Has tratado (−x)² como negativo: un número negativo al cuadrado da positivo.', 'You treated (−x)² as negative: a negative number squared is positive.'),
    'cuadrado-por-doble': P('x² no es 2x: es x · x (el número multiplicado por sí mismo).', 'x² is not 2x: it is x · x (the number times itself).'),
    'coeficiente-dentro': P('El cuadrado es solo de x: primero x², luego se multiplica por a; (ax)² no es lo mismo que ax².', 'Only x is squared: first x², then multiply by a; (ax)² is not the same as ax².'),
    'abre-al-reves': P('Mira el signo de a: si es positivo la parábola se abre hacia arriba, y si es negativo, hacia abajo.', 'Look at the sign of a: if it is positive the parabola opens upwards, and if it is negative, downwards.'),
    'no-mira-lo-ancha': P('Todas tienen el vértice bien, pero la abertura cambia: cuanto mayor es a (sin el signo), más estrecha es la parábola.', 'They all have the right vertex, but the width changes: the bigger a is (ignoring the sign), the narrower the parabola.'),
    'vertice-signo': P('Casi: la x del vértice tiene el signo cambiado (es −b : (2a), y el −b da el signo contrario al de b).', 'Nearly: the x of the vertex has the wrong sign (it is −b ÷ (2a), so −b has the opposite sign to b).'),
    'vertice-arriba-abajo': P('El vértice está a la altura contraria: mira si la y del vértice es positiva o negativa.', 'The vertex is at the opposite height: check whether the y of the vertex is positive or negative.'),
    'vertice-sin-el-2': P('Te falta el 2 del denominador: la x del vértice es −b : (2a), no −b : a.', 'You missed the 2 in the denominator: the x of the vertex is −b ÷ (2a), not −b ÷ a.'),
    'coordenadas-al-reves': P('Has dado las coordenadas al revés: primero va la x (horizontal) y luego la y (vertical).', 'You gave the coordinates the wrong way round: x (horizontal) comes first, then y (vertical).'),
    'y-del-origen': P('Esa y es la c, donde la parábola corta al eje vertical, no la del vértice: pon la x del vértice en la expresión.', 'That y is c, where the parabola crosses the vertical axis, not the vertex: put the x of the vertex into the expression.'),
    'signo-de-x': P('La x del vértice tiene el signo cambiado: si está a la izquierda del eje vertical, es negativa.', 'The x of the vertex has the wrong sign: if it is to the left of the vertical axis, it is negative.'),
    'signo-de-y': P('La y del vértice tiene el signo cambiado: si está por debajo del eje horizontal, es negativa.', 'The y of the vertex has the wrong sign: if it is below the horizontal axis, it is negative.'),
    'eje-con-la-y': P('Has dado la altura del vértice (su y); el eje de simetría es la recta vertical x = …, con la x del vértice.', 'You gave the height of the vertex (its y); the axis of symmetry is the vertical line x = …, with the x of the vertex.'),
    'maximo-por-minimo': P('Se abre hacia arriba: el vértice es el punto más bajo (mínimo). Si se abre hacia abajo, es el más alto (máximo).', 'It opens upwards: the vertex is the lowest point (minimum). If it opens downwards, it is the highest (maximum).'),
    'directa-con-afin': P('Las dos son rectas; lo que las distingue es si llevan un número sumado: y = mx pasa por el origen, y = mx + n no.', 'Both are straight lines; what tells them apart is an added number: y = mx goes through the origin, y = mx + c does not.'),
    'division-al-reves': P('Cuidado: x/2 (dividir entre 2) es una recta; 2/x (la x dividiendo) es de proporcionalidad inversa.', 'Careful: x/2 (divide by 2) is a line; 2/x (x dividing) is an inverse proportion.'),
    'cuadratica-por-otra': P('No lleva x², así que no es una cuadrática: una cuadrática siempre tiene x al cuadrado.', 'It has no x², so it is not quadratic: a quadratic always has x squared.'),
    'cuadratica-no-vista': P('Fíjate en la x²: una función con x² (o una curva con vértice) es cuadrática.', 'Look at the x²: a function with x² (or a curve with a vertex) is quadratic.'),
    'inversa-por-otra': P('Eso no es y = k/x: en la inversa la x está dividiendo, en el denominador.', 'That is not y = k/x: in an inverse proportion x is dividing, in the denominator.'),
    'otra-por-inversa': P('Mira dónde está la x: en y = k/x la x está dividiendo, y su gráfica son dos ramas.', 'Look where x is: in y = k/x it is dividing, and its graph has two branches.'),
    'cuadratica-por-lineal': P('Aquí y crece siempre lo mismo (no aparece nada al cuadrado): es una recta, lineal.', 'Here y always grows by the same amount (nothing is squared): it is a line, linear.'),
    'lineal-por-cuadratica': P('Aquí los aumentos de y no son iguales: hay un cuadrado (un lado por sí mismo), así que es una parábola.', 'Here the increases of y are not equal: there is a square (a side times itself), so it is a parabola.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = [...new Set([...ERRORES1, ...ERRORES2, ...ERRORES3, ...ERRORES4])];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = puntos ? TX.comunes.tus_puntos : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
