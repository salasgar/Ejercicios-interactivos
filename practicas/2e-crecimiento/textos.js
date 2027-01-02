// Textos de «Crecimiento, máximos y mínimos» de 2.º (ficha 36 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/graficas.js';
import {
  txt, par, ejes, nombreError, ERRORES_PROPIOS, cortesDe, solucion1, solucion2, tiempos, distancia,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const NBSP = ' ';

const eje = (it, cual, idioma) => ejes(it.ctx, it.caso, idioma)[cual];
const conUnidad = (v, e, idioma) => `${txt(v, idioma)}${e.unidad ? `${NBSP}${e.unidad}` : ''}`;

// --- Figuras ------------------------------------------------------------------------------------

const ALT_GENERICA = P(
  'Gráfica dibujada sobre unos ejes con cuadrícula. Hay que recorrerla de izquierda a derecha.',
  'A graph drawn on axes with a grid. Follow it from left to right.',
);

export function figura(it, idioma = 'es') {
  const e = ejes(it.ctx, it.caso, idioma);
  return G.plano({ x: e.x, y: e.y, elementos: G.elementosDe(it.caso), idioma, alt: ALT_GENERICA });
}
/** La gráfica de una opción del ej. 3 (mismos ejes para las cuatro), con su letra como texto alternativo. */
export function figuraOpcion(it, i, idioma = 'es') {
  const caso = it.opciones[i].caso;
  const e = ejes(it.ctx, caso, idioma);
  const letra = 'ABCD'[i];
  return G.plano({ x: e.x, y: e.y, elementos: G.elementosDe(caso), idioma, alt: P(`Gráfica ${letra}`, `Graph ${letra}`) });
}

// --- Situaciones del ej. 3 ----------------------------------------------------------------------

const ORDINALES = { es: ['Primero', 'luego', 'después', 'más tarde', 'por último'], en: ['First', 'then', 'then', 'later', 'finally'] };
const FASES = {
  paseo: {
    '+': [P('se aleja de casa', 'walks away from home'), P('sigue alejándose', 'keeps walking away'), P('vuelve a alejarse', 'walks away again')],
    '0': [P('se para a descansar', 'stops for a rest')],
    '-': [P('vuelve hacia casa', 'walks back towards home'), P('llega a casa', 'gets home')],
  },
  bici: {
    '+': [P('pedalea', 'cycles'), P('vuelve a pedalear', 'starts cycling again')],
    '0': [P('se para a descansar', 'stops for a rest')],
  },
};
/** La frase de la fase i del perfil: el verbo depende de la fase anterior y de si es la última. */
export function fraseFase(ctx, perfil, i) {
  const f = perfil[i], opciones = FASES[ctx][f];
  if (f === '-') return opciones[i === perfil.length - 1 ? 1 : 0];
  if (f === '+') return opciones[i === 0 ? 0 : ctx === 'bici' ? 1 : perfil[i - 1] === '-' ? 2 : 1];
  return opciones[0];
}
/** «Primero se aleja de casa, luego se para a descansar y por último vuelve a casa.» */
export function situacion(it, perfil, idioma) {
  const n = perfil.length, p = ORDINALES[idioma];
  const frases = [...perfil].map((_, i) => fraseFase(it.ctx, perfil, i)[idioma]);
  if (n === 1) return idioma === 'en' ? `${it.nombre} ${frases[0]} without ever stopping.` : `${it.nombre} ${frases[0]} sin pararse nunca.`;
  const ord = i => p[i === 0 ? 0 : i === n - 1 ? 4 : Math.min(i, 3)].toLowerCase();
  const partes = frases.map((f, i) => `${ord(i)} ${f}`);
  const unidas = `${partes.slice(0, -1).join(', ')} ${idioma === 'en' ? 'and' : 'y'} ${partes[n - 1]}`;
  return `${it.nombre} ${unidas}.`;
}
const VERBO_PERFIL = { '+': P('sube', 'goes up'), '0': P('se mantiene horizontal', 'stays level'), '-': P('baja', 'goes down') };
export const perfilTxt = (perfil, idioma) => {
  const v = [...perfil].map(f => VERBO_PERFIL[f][idioma]);
  return v.length === 1 ? v[0] : `${v.slice(0, -1).join(', ')} ${idioma === 'en' ? 'and' : 'y'} ${v[v.length - 1]}`;
};
const CABECERA3 = {
  paseo: P('{n} sale a dar un paseo andando desde su casa. La gráfica muestra a qué distancia de casa está en cada momento.', '{n} goes out for a walk from home. The graph shows how far from home they are at each moment.'),
  bici: P('{n} hace una ruta en bici. La gráfica muestra la distancia recorrida desde la salida.', '{n} goes on a bike ride. The graph shows the distance travelled from the start.'),
};

// --- Enunciados -----------------------------------------------------------------------------------

const historia = (it, idioma) => `<p class="problema">${G.enunciadoGrafica(it.ctx, it.caso, idioma, { nombre: it.nombre })}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;

export const enunciado1 = (it, idioma) => `${historia(it, idioma)}${pregunta(idioma === 'en'
  ? `Tap on the horizontal axis every section where the graph is ${it.que === 'crece' ? 'increasing (going up)' : 'decreasing (going down)'}, then press “Check”.`
  : `Toca en el eje horizontal todos los tramos en los que la gráfica ${it.que === 'crece' ? 'crece (sube)' : 'decrece (baja)'} y pulsa «Comprobar».`)}`;

export const enunciado2 = (it, idioma) => `${historia(it, idioma)}${pregunta(idioma === 'en'
  ? `Tap the ${it.pide === 'maximo' ? 'maximum (the highest point)' : 'minimum (the lowest point)'} of the graph, then press “Check”.`
  : `Toca el ${it.pide === 'maximo' ? 'máximo (el punto más alto)' : 'mínimo (el punto más bajo)'} de la gráfica y pulsa «Comprobar».`)}`;

export const enunciado3 = (it, idioma) => {
  const cab = `<p class="problema">${CABECERA3[it.ctx][idioma].replace('{n}', it.nombre)}</p>`;
  return it.modo === 'a-grafica'
    ? `${cab}<p class="problema">${situacion(it, it.perfil, idioma)}</p>${pregunta(idioma === 'en' ? 'Which graph matches this story?' : '¿Qué gráfica cuenta esta historia?')}`
    : `${cab}${pregunta(idioma === 'en' ? 'Look at the graph. Which sentence tells what happens?' : 'Mira la gráfica. ¿Qué frase cuenta lo que ocurre?')}`;
};

const historia4 = (it, idioma) => {
  const [a, b] = it.nombres;
  return `<p class="problema">${idioma === 'en'
    ? `${a} and ${b} set off together on their bikes from the same place to the same village. The graph shows the distance each one has travelled: ${a} with a solid line and ${b} with a dashed line.`
    : `${a} y ${b} salen a la vez en bici desde el mismo sitio hasta el mismo pueblo. La gráfica muestra la distancia que lleva recorrida cada ciclista: ${a} con línea continua y ${b} con línea discontinua.`}</p>`;
};
export const enunciado4 = (it, idioma) => {
  const yo = it.nombres[it.quien], otro = it.nombres[1 - it.quien];
  const q = it.modo === 'quien'
    ? (idioma === 'en' ? 'Who got to the village first?' : '¿Quién llegó antes al pueblo?')
    : it.modo === 'cuanto'
      ? (idioma === 'en' ? `How many minutes did ${yo} take to get to the village?` : `¿Cuántos minutos tardó ${yo} en llegar al pueblo?`)
      : (idioma === 'en' ? `${yo} arrived first. How many minutes before ${otro} did ${yo} arrive?` : `${yo} llegó antes. ¿Cuántos minutos antes que ${otro} llegó?`);
  return `${historia4(it, idioma)}${pregunta(q)}`;
};

// --- Explicaciones ---------------------------------------------------------------------------------

const intervalosTxt = (it, indices, idioma) => {
  const c = cortesDe(it.caso.grafica), ex = eje(it, 'x', idioma);
  return indices.map(i => `${idioma === 'en' ? 'from' : 'de'} ${txt(c[i], idioma)} ${idioma === 'en' ? 'to' : 'a'} ${conUnidad(c[i + 1], ex, idioma)}`).join('; ');
};

export function explica1(it, { tt, idioma }) {
  const crece = it.que === 'crece';
  const sol = solucion1(it);
  return `${lista([
    `${tt(P('Recorre la gráfica con el dedo de izquierda a derecha, tramo a tramo', 'Trace the graph with your finger from left to right, section by section'))}.`,
    `${tt(crece
      ? P('Crece donde la línea sube al ir hacia la derecha', 'It increases where the line goes up as you move right')
      : P('Decrece donde la línea baja al ir hacia la derecha', 'It decreases where the line goes down as you move right'))}. ${tt(P('Los tramos horizontales ni crecen ni decrecen', 'Flat sections neither increase nor decrease'))}.`,
  ])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(`${tt(crece ? P('crece', 'increasing') : P('decrece', 'decreasing'))}: ${intervalosTxt(it, sol, idioma)}`)}</p>`;
}

export function explica2(it, { tt, idioma }) {
  const s = solucion2(it), max = it.pide === 'maximo';
  const ex = eje(it, 'x', idioma), ey = eje(it, 'y', idioma);
  return `${lista([
    `${tt(max
      ? P('El máximo es el punto más alto de la gráfica: el de mayor valor en el eje vertical', 'The maximum is the highest point of the graph: the one with the greatest value on the vertical axis')
      : P('El mínimo es el punto más bajo de la gráfica: el de menor valor en el eje vertical', 'The minimum is the lowest point of the graph: the one with the least value on the vertical axis'))}.`,
    `${tt(P('Mira en qué valor de los dos ejes está', 'Read its value on both axes'))}: ${cuenta(`${conUnidad(s[0], ex, idioma)}; ${conUnidad(s[1], ey, idioma)}`)}.`,
  ])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(`${tt(max ? P('máximo', 'maximum') : P('mínimo', 'minimum'))} ${par(s, idioma)}`)}</p>`;
}

export function explica3(it, { tt, idioma }) {
  const perfil = it.perfil;
  const lineas = it.modo === 'a-grafica'
    ? [`${tt(P('Lee la historia por fases', 'Read the story phase by phase'))}: ${perfilTxt(perfil, idioma)}.`,
      `${tt(P('Busca la gráfica que, de izquierda a derecha, hace justo eso y en ese orden', 'Look for the graph that, from left to right, does exactly that in that order'))}.`]
    : [`${tt(P('Recorre la gráfica de izquierda a derecha', 'Follow the graph from left to right'))}: ${perfilTxt(perfil, idioma)}.`,
      `${tt(P('Busca la frase que cuenta esas fases, en ese orden', 'Look for the sentence that tells those phases, in that order'))}.`];
  const sol = it.modo === 'a-grafica' ? `${tt(P('la gráfica', 'graph'))} ${'ABCD'[it.correcta]}` : (idioma === 'en' ? `“${situacion(it, it.perfil, idioma)}”` : `«${situacion(it, it.perfil, idioma)}»`);
  return `${lista(lineas)}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(sol)}</p>`;
}

export function explica4(it, { tt, idioma }) {
  const [ta, tb] = tiempos(it.caso), yo = it.nombres[it.quien], otro = it.nombres[1 - it.quien];
  const ex = ejes(it.ctx, it.caso, idioma).x;
  const fin = `${tt(P('La llegada es el final de la línea (la distancia', 'The arrival is the end of the line (the distance'))} ${conUnidad(distancia(it.caso), ejes(it.ctx, it.caso, idioma).y, idioma)})`;
  if (it.modo === 'quien') {
    return `${lista([`${fin}.`, `${tt(P('Llega antes el que alcanza ese punto con menos tiempo, es decir, más a la izquierda', 'The one who gets there with less time arrives first, that is, further to the left'))}.`])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(it.nombres[it.resp])}</p>`;
  }
  const mio = it.quien === 0 ? ta : tb, suyo = it.quien === 0 ? tb : ta;
  if (it.modo === 'cuanto') {
    return `${lista([`${fin}.`, `${tt(P(`Baja desde el final de la línea de ${yo} hasta el eje horizontal y lee el tiempo, mirando la escala`, `From the end of ${yo}’s line go down to the horizontal axis and read the time, using the scale`))}.`])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(conUnidad(it.resp, ex, idioma))}</p>`;
  }
  return `${lista([
    `${tt(P(`Tiempo de ${yo}`, `${yo}’s time`))}: ${cuenta(conUnidad(mio, ex, idioma))}. ${tt(P(`Tiempo de ${otro}`, `${otro}’s time`))}: ${cuenta(conUnidad(suyo, ex, idioma))}.`,
    `${tt(P('La diferencia es lo que uno llegó antes que el otro', 'The difference is how much earlier one arrived than the other'))}: ${cuenta(`${txt(suyo, idioma)} − ${txt(mio, idioma)} = ${txt(it.resp, idioma)}`)}.`,
  ])}<p>${tt(P('Solución', 'Solution'))}: ${cuenta(conUnidad(it.resp, ex, idioma))}</p>`;
}

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Crece y decrece', 'Increasing and decreasing'), detalle: P('¿En qué tramos sube o baja?', 'Where does it go up or down?') },
    { nombre: P('Máximos y mínimos', 'Maximum and minimum'), detalle: P('Toca el punto más alto o más bajo', 'Tap the highest or lowest point') },
    { nombre: P('¿Qué gráfica es?', 'Which graph?'), detalle: P('Une la historia con su gráfica', 'Match the story with its graph') },
    { nombre: P('Conclusiones', 'Conclusions'), detalle: P('Quién llegó antes y cuánto tardó', 'Who arrived first and how long it took') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tus_puntos: P('Has marcado', 'You marked'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 12 o 7,5).', 'Type a number (for example 12 or 7.5).'),
    aviso_tramos: P('Toca cada tramo del eje horizontal; vuelve a tocarlo para quitarlo.', 'Tap each section of the horizontal axis; tap it again to remove it.'),
    aviso_punto: P('Toca el punto en la gráfica (o muévelo con las flechas).', 'Tap the point on the graph (or move it with the arrow keys).'),
    ninguno: P('ningún tramo', 'no sections'),
    minutos: P('min', 'min'),
  },
  ej1: {
    introduccion: P(
      `<p>Una gráfica <strong>crece</strong> donde sube al ir hacia la derecha y <strong>decrece</strong> donde baja. Donde es horizontal, ni crece ni decrece (es <strong>constante</strong>).</p>
        ${ejemplo('Un paseo: sale de casa, se para y vuelve', 'Crece al alejarse · constante al pararse · decrece al volver', 'Tres tramos distintos')}`,
      `<p>A graph is <strong>increasing</strong> where it goes up as you move right and <strong>decreasing</strong> where it goes down. Where it is flat, it is neither (it is <strong>constant</strong>).</p>
        ${ejemplo('A walk: leaves home, stops and comes back', 'Increasing while moving away · constant while stopped · decreasing on the way back', 'Three different sections')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>El <strong>máximo</strong> es el punto más alto de la gráfica y el <strong>mínimo</strong>, el más bajo. Un punto se da con sus dos coordenadas (x, y).</p>
        ${ejemplo('Si la temperatura más alta del día es 20 °C a las 15 h', 'Máximo: (15, 20)', 'El máximo es el punto (15, 20)')}`,
      `<p>The <strong>maximum</strong> is the highest point of the graph and the <strong>minimum</strong> the lowest. A point is given by its two coordinates (x, y).</p>
        ${ejemplo('If the highest temperature of the day is 20 °C at 15:00', 'Maximum: (15, 20)', 'The maximum is the point (15, 20)')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Para unir una <strong>historia</strong> con su <strong>gráfica</strong>, recorre la gráfica de izquierda a derecha: <strong>sube</strong> cuando algo aumenta, <strong>es horizontal</strong> cuando se queda igual y <strong>baja</strong> cuando disminuye. Fíjate en el <strong>orden</strong>.</p>
        ${ejemplo('Se aleja de casa, se para y vuelve', 'sube · horizontal · baja', 'Esa es la forma de la gráfica')}`,
      `<p>To match a <strong>story</strong> with its <strong>graph</strong>, follow the graph from left to right: it <strong>goes up</strong> when something increases, it is <strong>flat</strong> when it stays the same and it <strong>goes down</strong> when it decreases. Mind the <strong>order</strong>.</p>
        ${ejemplo('Walks away from home, stops and comes back', 'up · flat · down', 'That is the shape of the graph')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>En una gráfica de <strong>distancia–tiempo</strong> llega antes la línea que alcanza la meta <strong>más a la izquierda</strong>. El tiempo que tarda se lee en el eje horizontal, <strong>mirando la escala</strong>; para ver cuánto antes llegó, se <strong>resta</strong>.</p>
        ${ejemplo('Uno llega a los 50 min y el otro a los 70 min', '70 − 50 = 20', 'El primero llegó 20 min antes')}`,
      `<p>On a <strong>distance–time</strong> graph, the line that reaches the finish <strong>further to the left</strong> arrives first. The time it takes is read on the horizontal axis, <strong>using the scale</strong>; to see how much earlier, <strong>subtract</strong>.</p>
        ${ejemplo('One arrives at 50 min and the other at 70 min', '70 − 50 = 20', 'The first one arrived 20 min earlier')}`,
    ),
  },
  pista: {
    'marca-el-contrario': P('Has marcado los tramos contrarios: crece donde la línea sube al ir hacia la derecha y decrece donde baja.', 'You marked the opposite sections: it increases where the line goes up as you move right and decreases where it goes down.'),
    'incluye-los-planos': P('Has incluido tramos horizontales: ahí la gráfica es constante, ni crece ni decrece.', 'You included flat sections: there the graph is constant, neither increasing nor decreasing.'),
    'se-deja-tramos': P('Todo lo que has marcado está bien, pero falta algún tramo por marcar.', 'Everything you marked is right, but a section is missing.'),
    'confunde-maximo-y-minimo': P('Has marcado el otro extremo: el máximo es el punto más alto y el mínimo, el más bajo.', 'You marked the other extreme: the maximum is the highest point and the minimum the lowest.'),
    'punto-fuera-de-la-grafica': P('Ese punto no está sobre la gráfica: busca el extremo en la propia línea.', 'That point is not on the graph: look for the extreme on the line itself.'),
    'orden-de-las-fases': P('Tiene las mismas fases pero en otro orden: recorre la gráfica de izquierda a derecha y comprueba el orden.', 'It has the same phases but in a different order: follow the graph from left to right and check the order.'),
    'fase-de-menos': P('A esa opción le falta alguna fase de la historia.', 'That option is missing one of the phases of the story.'),
    'fase-de-mas': P('Esa opción tiene más fases de las que cuenta la historia.', 'That option has more phases than the story tells.'),
    'fase-cambiada': P('Tiene las mismas fases en número, pero alguna es distinta: mira cuándo sube, cuándo es horizontal y cuándo baja.', 'It has the same number of phases, but one is different: check when it goes up, when it is flat and when it goes down.'),
    'cuadros-sin-escala': P('Has contado cuadros sin mirar la escala: cada cuadro puede valer más de 1.', 'You counted squares without using the scale: each square may be worth more than 1.'),
    'lee-el-otro-eje': P('Has leído el otro eje: el tiempo está en el eje horizontal, no en el de las distancias.', 'You read the other axis: time is on the horizontal axis, not on the distance one.'),
    'tiempo-del-otro': P('Ese es el tiempo del otro ciclista.', 'That is the other cyclist’s time.'),
    'suma-en-vez-de-resta': P('Has sumado los dos tiempos: para ver cuánto antes llegó uno, se restan.', 'You added the two times: to find how much earlier one arrived, you subtract.'),
    'tiempo-del-ganador': P('Has dado lo que tardó el que llegó antes; lo que se pide es la diferencia entre los dos tiempos.', 'You gave the time of the one who arrived first; the question asks for the difference between the two times.'),
    'se-fija-en-el-principio': P('Ese sale más rápido, pero no llega antes: lo que cuenta es quién alcanza la meta con menos tiempo.', 'That one starts faster but does not arrive first: what counts is who reaches the finish in less time.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = Object.keys(ERRORES_PROPIOS);

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, puntos = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = puntos ? TX.comunes.tus_puntos : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
