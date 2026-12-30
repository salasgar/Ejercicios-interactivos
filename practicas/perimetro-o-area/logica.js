// «¿Perímetro o área?» (PU2, tarea 261), unidad 8: la lógica de los tres ejercicios.
//   1. ¿Qué te piden?     una situación sin números: ¿el perímetro (una longitud) o el área (una superficie)?  (U8-2A-03)
//   2. Elige la respuesta  un rectángulo con sus lados y cuatro opciones, con unidad                          (U8-2A-03)
//   3. Calcula lo que piden  el perímetro o el área (uno por ítem, mitad y mitad), con su unidad               (U8-2A-03)
// Solo el rectángulo y el cuadrado, con lados enteros. Los datos y las comprobaciones, exactos (Fraccion);
// la figura sale de `geometria.js`. Los ítems son JSON plano.

import { contexto, generarDatos, exacto, perimetro, area, huellaCaso, ERRORES_TIPICOS } from '../_comun/geometria.js';
import { cantidad, deTexto } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

// ─── Ejercicio 1: el banco de situaciones ──────────────────────────────────────

const S = (id, tipo, es, en) => Object.freeze({ id, tipo, es, en });
/**
 * `tipo`: 'borde' (se recorre o se rodea: perímetro) o 'interior' (se cubre lo de dentro: área). Ninguna situación
 * se puede discutir (no «pintar una valla»); sin números; en inglés, la palabra no matemática aclarada.
 */
export const SITUACIONES = Object.freeze([
  S('valla-huerto', 'borde', 'Poner una valla alrededor de un huerto rectangular.', 'Putting a fence (valla) all around a rectangular vegetable plot.'),
  S('rodapie', 'borde', 'Colocar el rodapié (la tira de madera que va al pie de la pared) en todas las paredes de una habitación.', 'Fitting skirting board (rodapié) along all the walls of a room.'),
  S('marco-cuadro', 'borde', 'Enmarcar un cuadro rectangular con un marco de madera.', 'Putting a wooden frame (marco) round a rectangular painting.'),
  S('cinta-mantel', 'borde', 'Coser una cinta alrededor de un mantel.', 'Sewing a ribbon (cinta) round the edge of a tablecloth (mantel).'),
  S('vuelta-pista', 'borde', 'Dar una vuelta corriendo a la pista de atletismo.', 'Running once round the athletics track (pista).'),
  S('luces-terraza', 'borde', 'Colgar una tira de luces de colores por todo el borde de una terraza.', 'Hanging a string of coloured lights along the whole edge of a terrace (terraza).'),
  S('cuerda-solar', 'borde', 'Rodear un solar con una cuerda para que nadie entre.', 'Putting a rope (cuerda) all the way round a plot of land so nobody goes in.'),
  S('cinta-mesa', 'borde', 'Pegar una cinta adhesiva por todo el borde de una mesa.', 'Sticking tape along the whole edge of a table.'),
  S('valla-piscina', 'borde', 'Poner una valla de seguridad alrededor de una piscina.', 'Putting a safety fence (valla) all around a swimming pool.'),
  S('paseo-campo', 'borde', 'Dar un paseo andando por la línea de fuera de un campo de fútbol.', 'Walking once round the outside line of a football pitch.'),
  S('banderines', 'borde', 'Colgar una tira de banderines alrededor del patio del colegio.', 'Hanging a string of little flags (banderines) all the way round the school playground.'),
  S('cinta-pizarra', 'borde', 'Pegar una tira de cinta por todo el borde de una pizarra.', 'Sticking a strip of tape along the whole edge of a board.'),
  S('encaje', 'borde', 'Coser un borde de encaje alrededor de un pañuelo.', 'Sewing a lace (encaje) edge all round a handkerchief.'),
  S('linea-pista', 'borde', 'Pintar la línea blanca que rodea una pista de baloncesto.', 'Painting the white line that goes round a basketball court.'),
  S('cesped-jardin', 'interior', 'Sembrar césped en un jardín.', 'Sowing lawn (césped) seed in a garden.'),
  S('baldosas-cocina', 'interior', 'Embaldosar el suelo de una cocina.', 'Tiling (embaldosar) the floor of a kitchen.'),
  S('pintar-pared', 'interior', 'Pintar una pared entera.', 'Painting a whole wall.'),
  S('lona-piscina', 'interior', 'Comprar una lona para tapar una piscina.', 'Buying a cover (lona) to cover a swimming pool.'),
  S('cristal-mesa', 'interior', 'Cubrir una mesa con un cristal.', 'Covering a table with a sheet of glass.'),
  S('moqueta', 'interior', 'Poner moqueta en toda una habitación.', 'Laying carpet (moqueta) in a whole room.'),
  S('barniz-gimnasio', 'interior', 'Barnizar el suelo del gimnasio.', 'Varnishing (barnizar) the floor of the gym.'),
  S('forrar-libro', 'interior', 'Forrar con papel la tapa de un libro.', 'Covering the front of a book with paper.'),
  S('pintar-cartel', 'interior', 'Pintar de rojo un cartel entero.', 'Painting a whole poster (cartel) red.'),
  S('abono-campo', 'interior', 'Repartir abono (fertilizante) por un campo de cultivo.', 'Spreading fertiliser (abono) over a field.'),
  S('arena-parque', 'interior', 'Cubrir de arena el suelo de un parque infantil.', 'Covering the ground of a children’s playground with sand.'),
  S('cesped-terraza', 'interior', 'Poner césped artificial en una terraza.', 'Laying artificial grass (césped) on a terrace.'),
  S('linoleo', 'interior', 'Recubrir de linóleo el suelo de un pasillo.', 'Covering the floor of a corridor (pasillo) with linoleum.'),
  S('lona-campo', 'interior', 'Cubrir con una lona un campo de fútbol para protegerlo de la lluvia.', 'Covering a football pitch with a tarpaulin (lona) to protect it from the rain.'),
]);

export const PIDEN = Object.freeze(['perimetro', 'area']);
export const situacionDe = id => SITUACIONES.find(s => s.id === id);
/** La respuesta buena del ejercicio 1: el perímetro si se recorre el borde, el área si se cubre lo de dentro. */
export const buenaDe = item => (situacionDe(item.id).tipo === 'borde' ? 'perimetro' : 'area');

/** Mitad de cada: primero se sortea qué piden y luego la situación de ese tipo. */
export function generarPiden(rng) {
  const tipo = rng.elegir(['borde', 'interior']);
  return { id: rng.elegir(SITUACIONES.filter(s => s.tipo === tipo)).id };
}

// ─── Datos de los ejercicios 2 y 3 ─────────────────────────────────────────────

/** Contextos de la base que valen: rectángulos con lados enteros y sin precio (el huerto lo lleva; el folio, decimales). */
export const IDS_CONTEXTOS = Object.freeze(['habitacion', 'aula', 'campo-futbol', 'pista-baloncesto', 'jardin', 'baldosa', 'mesa']);
/** En el ejercicio 3 la pista de baloncesto (un solo rectángulo posible) saldría demasiado: se queda fuera. */
export const IDS_CALCULA = Object.freeze(['habitacion', 'aula', 'campo-futbol', 'jardin', 'mesa']);

const num = c => c.valor.num;
export const perimetroDe = it => perimetro({ tipo: 'rectangulo', base: exacto(it.b), altura: exacto(it.h), unidad: it.u });
export const areaDe = it => area({ tipo: 'rectangulo', base: exacto(it.b), altura: exacto(it.h), unidad: it.u });
/** Los datos del ítem como los entiende la base (`Cantidad`), para `dentroDeCota` y `enunciado`. */
export const datosDe = it => ({ base: cantidad(exacto(it.b), it.u), altura: cantidad(exacto(it.h), it.u), ...(it.nombres ? { nombres: it.nombres } : {}) });
export const ctxDe = it => contexto(it.ctx);

/** El perímetro y el área valen el mismo número (4 por 4, 3 por 6): dos opciones se confundirían. */
export const mismoNumero = (b, h) => 2 * (b + h) === b * h;

export const claveDe = it => `${it.ctx}:${it.pregunta ?? 'dos'}:${Math.max(it.b, it.h)}x${Math.min(it.b, it.h)}`;

// ─── Casos reservados (la hoja y el examen del paquete 2) ──────────────────────

export const huellaDe = it => huellaCaso('rectangulo', { base: it.b, altura: it.h });
export const esReservado = it => CASOS_HOJA.some(([b, h]) => (b === it.b && h === it.h) || (b === it.h && h === it.b)) || HUELLAS_EXAMEN.has(huellaDe(it));

/** El contexto se sortea una vez y solo se reintentan sus datos: si se volviera a sortear al dar con un caso reservado, los
 *  contextos con más casos apartados cederían su peso a los otros (la pista de baloncesto pasaba del 10 % en el ej. 2). */
function generarRectangulo(rng, ids, pregunta) {
  const ctx = contexto(rng.elegir(ids));
  for (let i = 0; i < 500; i++) {
    const d = generarDatos(ctx, rng);
    const it = { ctx: ctx.id, b: num(d.base), h: num(d.altura), u: d.base.unidad, cuadrado: Boolean(ctx.cuadrado) };
    if (pregunta) it.pregunta = pregunta;
    if (d.nombres) it.nombres = d.nombres;
    if (mismoNumero(it.b, it.h) || esReservado(it)) continue;
    return it;
  }
  throw new Error('perimetro-o-area: sin datos');
}

// ─── Ejercicio 2: elige la respuesta ───────────────────────────────────────────

/**
 * Las cuatro opciones, con su error: el perímetro y el área con su unidad y las dos con la unidad cambiada.
 * El orden en pantalla es `it.orden` (una permutación de 0 a 3 sacada al generar).
 */
export function opcionesDe(it) {
  const E = ERRORES_TIPICOS;
  const pideP = it.pregunta === 'perimetro';
  const buena = pideP ? perimetroDe(it) : areaDe(it);
  const otra = pideP ? E['perimetro-por-area'].fn(it.b, it.h, it.u) : E['area-por-perimetro'].fn(it.b, it.h, it.u);
  const nombreOtra = pideP ? 'perimetro-por-area' : 'area-por-perimetro';
  const lista = [
    { valor: buena, error: null },
    { valor: otra, error: nombreOtra },
    { valor: E['unidad-cambiada'].fn(buena), error: 'unidad-cambiada' },
    { valor: E['unidad-cambiada'].fn(otra), error: `${nombreOtra}-unidad-cambiada` },
  ];
  return it.orden.map(i => lista[i]);
}

export function generarElige(rng) {
  const it = generarRectangulo(rng, IDS_CONTEXTOS, rng.elegir(PIDEN));
  return { ...it, orden: rng.barajar([0, 1, 2, 3]) };
}

// ─── Ejercicio 3: calcula las dos ──────────────────────────────────────────────

/** Un tercio de los ítems es un cuadrado (un solo dato). Cada ítem pide una sola cosa: el perímetro o el área. */
export function generarCalcula(rng) {
  const pregunta = rng.elegir(PIDEN);
  return rng.azar() < 1 / 3 ? generarRectangulo(rng, ['baldosa'], pregunta) : generarRectangulo(rng, IDS_CALCULA, pregunta);
}

/** Lo que teclea el alumno: un número, con coma o punto decimal; null si no se entiende. */
export const leerNumero = (texto, idioma) => deTexto(texto, { magnitud: 'numero', idioma });

/** El nombre del error de un campo (null si está bien): lo escrito (una Fraccion), lo que se pedía y la unidad elegida. */
export function errorCampo(it, pide, v, unidad) {
  const unidadBuena = pide === 'perimetro' ? it.u : `${it.u}²`;
  if (v.equals(pide === 'perimetro' ? perimetroDe(it).valor : areaDe(it).valor)) return unidad === unidadBuena ? null : 'unidad-cambiada';
  const otro = pide === 'perimetro' ? areaDe(it).valor : perimetroDe(it).valor;
  if (v.equals(otro)) return pide === 'perimetro' ? 'perimetro-por-area' : 'area-por-perimetro';
  if (pide === 'perimetro') {
    if (!it.cuadrado && v.equals(exacto(it.b + it.h))) return 'medio-perimetro';
    if (!it.cuadrado && (v.equals(exacto(4 * it.b)) || v.equals(exacto(4 * it.h)))) return 'lado-por-cuatro';
  }
  return 'otro';
}

/** `escrito` = { perimetro: { valor: Fraccion, unidad }, area: { … } } → { perimetro: { ok, error }, area: { ok, error } }. */
export function comprobarCalcula(it, escrito) {
  const salida = {};
  for (const pide of PIDEN) {
    const e = errorCampo(it, pide, escrito[pide].valor, escrito[pide].unidad);
    salida[pide] = { ok: e === null, error: e };
  }
  return salida;
}

export const unidadesDe = it => ({ perimetro: it.u, area: `${it.u}²` });
