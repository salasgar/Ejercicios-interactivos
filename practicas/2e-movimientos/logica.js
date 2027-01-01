// Práctica de 2.º «Movimientos en el plano» (`2e-movimientos`, ficha 64 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-movimientos.test.js` con `graficas.js` como segundo camino.
//
//   Ej. 1  2E-GEO-24  traslación: la imagen de un punto (tocar) o de un vértice de un triángulo (teclear)
//   Ej. 2  2E-GEO-25  simetría respecto del eje X, del eje Y o del origen (tocar o teclear)
//   Ej. 3  2E-GEO-26  giro de 90° o 180° con centro en el origen (tocar o teclear)
//   Ej. 4  2E-GEO-27  ¿qué movimiento lleva la figura a su imagen? (elegir entre cuatro, con sus datos)
//   Ej. 5  2E-GEO-28  ejes de simetría u orden de la simetría de giro de una figura (un campo)
//
// Las cuentas de los ej. 1-3 son de enteros aquí; los tests las recalculan con `_comun/graficas.js`.

import { FIGURAS_ASIMETRICAS, ejesDeSimetria } from '../_comun/geometria.js';
import { huella } from '../_comun/proporcion.js';
import { leerNumero } from '../_comun/polinomios.js';
import { leerPar } from '../_comun/graficas.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const MENOS = '−';
export const numeroTexto = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
const nz = (rng, lo, hi) => { for (;;) { const v = rng.entero(lo, hi); if (v !== 0) return v; } };

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'otro-punto': { nombre: P('Da un punto que no sale de aplicar el movimiento', 'Gives a point that does not come from the movement') },
  'traslacion-restando': { nombre: P('Resta el vector en vez de sumarlo', 'Subtracts the vector instead of adding it') },
  'vector-cambiado': { nombre: P('Cambia el orden de las componentes del vector', 'Swaps the components of the vector') },
  'solo-una-coordenada': { nombre: P('Aplica el vector solo a la x', 'Applies the vector to x only') },
  'eje-cambiado': { nombre: P('Refleja respecto del otro eje', 'Reflects in the other axis') },
  'simetria-de-los-dos': { nombre: P('Cambia el signo de las dos coordenadas en una simetría respecto de un eje', 'Changes the sign of both coordinates in a reflection in an axis') },
  'origen-un-signo': { nombre: P('En la simetría respecto del origen cambia un solo signo', 'In a reflection in the origin changes only one sign') },
  'coordenadas-al-reves': { nombre: P('Cambia el orden de las coordenadas', 'Swaps the coordinates') },
  'giro-sentido': { nombre: P('Gira en el sentido contrario', 'Turns the other way') },
  'giro-cambiar-coordenadas': { nombre: P('Gira 90° solo cambiando el orden de las coordenadas', 'Rotates 90° by just swapping the coordinates') },
  'giro-180-un-signo': { nombre: P('Gira 180° cambiando un solo signo', 'Rotates 180° by changing only one sign') },
  'vector-de-un-vertice': { nombre: P('Da como vector el de un solo vértice, sin comprobar los demás', 'Gives the vector of one corner without checking the others') },
  'tipo-de-movimiento': { nombre: P('Confunde el tipo de movimiento', 'Mixes up the type of movement') },
  'otro-numero': { nombre: P('Da un número que no sale de contar en la figura', 'Gives a number that does not come from counting in the shape') },
  'diagonales-como-ejes': { nombre: P('Cuenta las diagonales como ejes de simetría', 'Counts the diagonals as lines of symmetry') },
  'ejes-a-medias': { nombre: P('Cuenta solo los ejes que pasan por vértices', 'Counts only the lines through corners') },
  'cree-que-tiene-uno': { nombre: P('Cree que toda figura tiene al menos un eje', 'Thinks every shape has at least one line of symmetry') },
  'orden-por-ejes': { nombre: P('Da el número de ejes como orden de giro', 'Gives the number of lines of symmetry as the order of rotation') },
  'sin-simetria-de-giro': { nombre: P('Cree que no tiene simetría de giro (orden 1)', 'Thinks it has no rotational symmetry (order 1)') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES1 = ['traslacion-restando', 'vector-cambiado', 'solo-una-coordenada', 'otro-punto'];
export const ERRORES2 = ['eje-cambiado', 'simetria-de-los-dos', 'origen-un-signo', 'coordenadas-al-reves', 'otro-punto'];
export const ERRORES3 = ['giro-sentido', 'giro-cambiar-coordenadas', 'giro-180-un-signo', 'otro-punto'];
export const ERRORES4 = ['traslacion-restando', 'vector-cambiado', 'vector-de-un-vertice', 'eje-cambiado', 'simetria-de-los-dos', 'giro-sentido', 'tipo-de-movimiento'];
export const ERRORES5 = ['diagonales-como-ejes', 'ejes-a-medias', 'cree-que-tiene-uno', 'orden-por-ejes', 'sin-simetria-de-giro', 'otro-numero'];
export const ERRORES_USADOS = [...new Set([...ERRORES1, ...ERRORES2, ...ERRORES3, ...ERRORES4, ...ERRORES5])];

// --- Cotas ----------------------------------------------------------------------------------

/** Plano de −6 a 6 (12 × 12 cuadros); ej. 1: puntos de coordenadas hasta 3 y vector de componentes hasta 3; ej. 2-3: puntos hasta 5. */
export const COTAS = { plano: 6, punto1: 3, vector1: 3, punto: 5, vector4: 5 };
export const EJE = { min: -COTAS.plano, max: COTAS.plano, paso: 1 };
const dentro = p => p.every(c => Math.abs(c) <= COTAS.plano);

// --- Movimientos con enteros (los tests los recalculan con graficas.js) -------------------------------------

/** mov: { tipo: 'traslacion', vector } | { tipo: 'simetria', eje: 'x' | 'y' | 'origen' } | { tipo: 'giro', angulo: 90 | 180, sentido: 'horario' | 'antihorario' | null }. */
export function aplicar(mov, [x, y]) {
  if (mov.tipo === 'traslacion') return [x + mov.vector[0], y + mov.vector[1]];
  if (mov.tipo === 'simetria') return mov.eje === 'x' ? [x, -y] : mov.eje === 'y' ? [-x, y] : [-x, -y];
  if (mov.angulo === 180) return [-x, -y];
  return mov.sentido === 'antihorario' ? [-y, x] : [y, -x];
}
const cero = v => (Object.is(v, -0) ? 0 : v);
const limpiarPunto = p => p.map(cero);
export const imagenDe = (mov, p) => limpiarPunto(aplicar(mov, p));
const igualP = (a, b) => a[0] === b[0] && a[1] === b[1];

// --- Casos reservados -------------------------------------------------------------------

const textoMov = m => (m.tipo === 'traslacion' ? `T${m.vector.join(',')}` : m.tipo === 'simetria' ? `S${m.eje}` : `G${m.angulo}${m.sentido ?? ''}`);
const textoPts = v => v.map(p => p.join(':')).join(',');
export const clave1 = it => `1|${it.variante}|${textoMov(it.mov)}|${textoPts(it.vertices ?? [it.punto])}`;
export const clave2 = it => `2|${it.variante}|${textoMov(it.mov)}|${textoPts(it.vertices ?? [it.punto])}`;
export const clave3 = it => `3|${it.variante}|${textoMov(it.mov)}|${textoPts(it.vertices ?? [it.punto])}`;
export const clave4 = it => `4|${it.figura}|${textoPts(it.original)}|${textoMov(it.mov)}|${it.opciones.map(o => o.clave).sort().join('/')}`;
export const clave5 = it => `5|${it.pregunta}|${it.figura.id}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ej. 1-3: la imagen de un punto ---------------------------------------------------------------

export const LETRAS_PUNTO = ['P', 'Q', 'R', 'S', 'T', 'M', 'N'];
const cruz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Un punto del que sale una imagen distinguible de las equivocaciones típicas: sin coordenada 0 ni |x| = |y|. */
function puntoLimpio(rng, max) {
  for (;;) {
    const p = [nz(rng, -max, max), nz(rng, -max, max)];
    if (Math.abs(p[0]) !== Math.abs(p[1])) return p;
  }
}

function movimientoEj(ej, rng) {
  if (ej === 1) {
    for (;;) {
      const v = [rng.entero(-COTAS.vector1, COTAS.vector1), rng.entero(-COTAS.vector1, COTAS.vector1)];
      if (v[0] !== 0 || v[1] !== 0) return { tipo: 'traslacion', vector: v };
    }
  }
  if (ej === 2) return { tipo: 'simetria', eje: rng.elegir(['x', 'y', 'origen']) };
  const azar = rng.azar();
  return azar < 0.35 ? { tipo: 'giro', angulo: 90, sentido: 'antihorario' } : azar < 0.7 ? { tipo: 'giro', angulo: 90, sentido: 'horario' } : { tipo: 'giro', angulo: 180, sentido: null };
}

/** it: { ej, variante: 'tocar' | 'teclear', mov, punto, letra, vertices? (teclear: triángulo ABC; punto = A) }. */
function generarPunto(ej, rng) {
  const max = ej === 1 ? COTAS.punto1 : COTAS.punto;
  const mov = movimientoEj(ej, rng);
  const variante = rng.azar() < 0.5 ? 'tocar' : 'teclear';
  if (variante === 'tocar') {
    let punto;
    do punto = ej === 1 ? [rng.entero(-max, max), rng.entero(-max, max)] : puntoLimpio(rng, max); while (ej === 1 && punto[0] === 0 && punto[1] === 0);
    return { ej, variante, mov, punto, letra: rng.elegir(LETRAS_PUNTO) };
  }
  for (;;) {
    const a = ej === 1 ? [rng.entero(-max, max), rng.entero(-max, max)] : puntoLimpio(rng, max);
    const b = [rng.entero(-max, max), rng.entero(-max, max)], c = [rng.entero(-max, max), rng.entero(-max, max)];
    if (cruz(a, b, c) === 0 || igualP(a, b) || igualP(a, c) || igualP(b, c)) continue;
    return { ej, variante, mov, punto: a, vertices: [a, b, c], letra: 'A' };
  }
}
export const generar1 = sinReservados(1, rng => generarPunto(1, rng));
export const generar2 = sinReservados(2, rng => generarPunto(2, rng));
export const generar3 = sinReservados(3, rng => generarPunto(3, rng));

/** La imagen correcta del punto pedido. */
export const solucion = it => imagenDe(it.mov, it.punto);

/** Las equivocaciones típicas: [{ valor: [x, y], error }] distintas de la correcta y entre sí (la primera que coincide manda). */
export function candidatos(it) {
  const [x, y] = it.punto, m = it.mov, ok = solucion(it);
  const cs = [];
  if (m.tipo === 'traslacion') {
    cs.push([[x - m.vector[0], y - m.vector[1]], 'traslacion-restando'], [[x + m.vector[1], y + m.vector[0]], 'vector-cambiado'], [[x + m.vector[0], y], 'solo-una-coordenada']);
  } else if (m.tipo === 'simetria') {
    if (m.eje === 'origen') cs.push([[-x, y], 'origen-un-signo'], [[x, -y], 'origen-un-signo'], [[y, x], 'coordenadas-al-reves']);
    else cs.push([m.eje === 'x' ? [-x, y] : [x, -y], 'eje-cambiado'], [[-x, -y], 'simetria-de-los-dos'], [[y, x], 'coordenadas-al-reves']);
  } else if (m.angulo === 180) {
    cs.push([[-x, y], 'giro-180-un-signo'], [[x, -y], 'giro-180-un-signo'], [[y, x], 'giro-cambiar-coordenadas']);
  } else {
    cs.push([m.sentido === 'antihorario' ? [y, -x] : [-y, x], 'giro-sentido'], [[y, x], 'giro-cambiar-coordenadas']);
  }
  const vistos = [ok];
  const salida = [];
  for (const [valor, error] of cs) {
    const v = limpiarPunto(valor);
    if (vistos.some(w => igualP(w, v))) continue;
    vistos.push(v);
    salida.push({ valor: v, error });
  }
  return salida;
}

/** `dado`: [x, y] enteros o null. null si acierta; si no, el id del error. */
export function errorPunto(it, dado) {
  if (!dado) return 'otro-punto';
  if (igualP(dado, solucion(it))) return null;
  return candidatos(it).find(c => igualP(c.valor, dado))?.error ?? 'otro-punto';
}
export const error1 = errorPunto, error2 = errorPunto, error3 = errorPunto;

/** Lo tecleado: { ok, punto } o { ok: false, mensaje }. */
const MSG = { par: P('Escribe las coordenadas así: (3, −2).', 'Type the coordinates like this: (3, −2).') };
export function leerPunto(texto) {
  const p = leerPar(String(texto ?? ''));
  if (!p || p.some(v => v.num % v.den !== 0)) return { ok: false, mensaje: MSG.par };
  return { ok: true, punto: p.map(v => cero(v.num / v.den)) };
}

// --- Ej. 4: ¿qué movimiento? ------------------------------------------------------------------------

export const FIGURAS4 = FIGURAS_ASIMETRICAS.filter(f => {
  const xs = f.vertices.map(v => v[0]), ys = f.vertices.map(v => v[1]);
  return Math.max(...xs) - Math.min(...xs) <= 4 && Math.max(...ys) - Math.min(...ys) <= 4;
});

const CLAVES_MOV = ['T', 'SX', 'SY', 'G90A', 'G90H', 'G180'];
/** La clave canónica de un movimiento (la simetría respecto del origen ES el giro de 180°; un giro de 270° es el de 90° al revés). */
export function claveMov(m) {
  if (m.tipo === 'traslacion') return `T${m.vector[0]},${m.vector[1]}`;
  if (m.tipo === 'simetria') return m.eje === 'x' ? 'SX' : m.eje === 'y' ? 'SY' : 'G180';
  return m.angulo === 180 ? 'G180' : m.sentido === 'antihorario' ? 'G90A' : 'G90H';
}
const movDeClave = k => {
  if (k[0] === 'T') { const [a, b] = k.slice(1).split(',').map(Number); return { tipo: 'traslacion', vector: [a, b] }; }
  return { SX: { tipo: 'simetria', eje: 'x' }, SY: { tipo: 'simetria', eje: 'y' }, G90A: { tipo: 'giro', angulo: 90, sentido: 'antihorario' }, G90H: { tipo: 'giro', angulo: 90, sentido: 'horario' }, G180: { tipo: 'giro', angulo: 180, sentido: null } }[k];
};
export const movimientoDeClave = movDeClave;
const esTras = k => k[0] === 'T';

/** ¿Lleva la descripción `k` la figura a su imagen? (aplicando el movimiento vértice a vértice). */
export const valeMov = (k, original, imagen) => {
  const m = movDeClave(k);
  return original.every((p, i) => igualP(imagenDe(m, p), imagen[i]));
};

function errorOpcion(correcta, k) {
  if (esTras(correcta) && esTras(k)) {
    const [a, b] = correcta.slice(1).split(',').map(Number), [c, d] = k.slice(1).split(',').map(Number);
    return c === -a && d === -b ? 'traslacion-restando' : 'vector-cambiado';
  }
  if (esTras(k)) return 'vector-de-un-vertice';
  if ((correcta === 'SX' && k === 'SY') || (correcta === 'SY' && k === 'SX')) return 'eje-cambiado';
  if ((correcta === 'SX' || correcta === 'SY') && k === 'G180') return 'simetria-de-los-dos';
  if ((correcta === 'G90A' && k === 'G90H') || (correcta === 'G90H' && k === 'G90A')) return 'giro-sentido';
  return 'tipo-de-movimiento';
}

/** it: { ej: 4, figura, original, imagen, mov, opciones: [{ clave, error }], correcta, vertice }. */
export function generar4Bruto(rng) {
  for (let i = 0; i < 2000; i++) {
    const f = rng.elegir(FIGURAS4);
    const ox = rng.entero(-6, 2), oy = rng.entero(-6, 2);
    const original = f.vertices.map(([x, y]) => [x + ox, y + oy]);
    if (!original.every(dentro)) continue;
    const tipo = rng.elegir(['T', 'T', 'SX', 'SY', 'G90A', 'G90H', 'G180']);
    let mov;
    if (tipo === 'T') {
      const v = [rng.entero(-COTAS.vector4, COTAS.vector4), rng.entero(-COTAS.vector4, COTAS.vector4)];
      if (Math.max(Math.abs(v[0]), Math.abs(v[1])) < 2) continue;
      mov = { tipo: 'traslacion', vector: v };
    } else mov = movDeClave(tipo);
    const imagen = original.map(p => imagenDe(mov, p));
    if (!imagen.every(dentro)) continue;
    const correcta = claveMov(mov);
    const vertice = original.findIndex(([x, y]) => x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y));
    if (vertice < 0 && !esTras(correcta)) continue;
    // Las figuras no pueden solaparse tanto que no se vea qué ha pasado: la imagen no puede ser la propia figura.
    if (imagen.every(([x, y]) => original.some(q => q[0] === x && q[1] === y))) continue;
    const [a, b] = original[0], [a2, b2] = imagen[0];
    const piscina = [];
    const vec = mov.tipo === 'traslacion' ? mov.vector : null;
    if (vec) piscina.push(`T${-vec[0]},${-vec[1]}`, `T${vec[1]},${vec[0]}`);
    else piscina.push(`T${a2 - a},${b2 - b}`);
    piscina.push('SX', 'SY', 'G90A', 'G90H', 'G180');
    const malas = [];
    for (const k of rng.barajar(piscina)) {
      if (k === correcta || valeMov(k, original, imagen) || malas.includes(k) || (esTras(k) && malas.some(esTras))) continue;
      if (esTras(k) && k.slice(1).split(',').every(c => Number(c) === 0)) continue;
      malas.push(k);
      if (malas.length === 3) break;
    }
    if (malas.length < 3) continue;
    const opciones = rng.barajar([correcta, ...malas]).map(clave => ({ clave, error: clave === correcta ? null : errorOpcion(correcta, clave) }));
    return { ej: 4, figura: f.id, original, imagen, mov, opciones, correcta: opciones.findIndex(o => o.clave === correcta), vertice: vertice < 0 ? 0 : vertice };
  }
  throw new Error('No sale un ítem del ej. 4');
}
export const generar4 = sinReservados(4, generar4Bruto);
export const error4 = (it, i) => (i === it.correcta ? null : it.opciones[i].error);

// --- Ej. 5: ejes de simetría y orden de giro --------------------------------------------------------------

const REGULARES = [3, 4, 5, 6, 7, 8];
const GRID5 = [
  { id: 'cuadrado', vertices: [[0, 0], [3, 0], [3, 3], [0, 3]], ejes: 4, orden: 4 },
  { id: 'rectangulo', vertices: [[0, 0], [4, 0], [4, 2], [0, 2]], ejes: 2, orden: 2 },
  { id: 'rombo', vertices: [[0, 2], [3, 0], [6, 2], [3, 4]], ejes: 2, orden: 2 },
  { id: 'paralelogramo', vertices: [[0, 0], [4, 0], [5, 2], [1, 2]], ejes: 0, orden: 2 },
  { id: 'trapecio-isosceles', vertices: [[0, 0], [5, 0], [4, 2], [1, 2]], ejes: 1, orden: 1 },
  { id: 'cometa', vertices: [[0, 2], [2, 0], [4, 2], [2, 5]], ejes: 1, orden: 1 },
  { id: 'triangulo-isosceles', vertices: [[0, 0], [4, 0], [2, 3]], ejes: 1, orden: 1 },
  { id: 'triangulo-escaleno', vertices: [[0, 0], [4, 0], [1, 3]], ejes: 0, orden: 1 },
];
/** Lo que vale cada figura, escrito a mano (el segundo camino de los tests; `ejes` y `orden` de cada una se recalculan con las piezas comunes). */
export const FIGURAS5 = [
  ...REGULARES.map(n => ({ id: `regular-${n}`, regular: n, ejes: n, orden: n })),
  ...GRID5,
  ...FIGURAS_ASIMETRICAS.map(f => ({ id: `asimetrica-${f.id}`, vertices: f.vertices, ejes: 0, orden: 1 })),
];
export const numeroLados5 = f => (f.regular ?? f.vertices.length);

/** it: { ej: 5, pregunta: 'ejes' | 'orden', figura }. */
export function generar5Bruto(rng) {
  const figura = rng.elegir(FIGURAS5);
  const pregunta = figura.orden >= 2 && rng.azar() < 0.5 ? 'orden' : 'ejes';
  return { ej: 5, pregunta, figura };
}
export const generar5 = sinReservados(5, generar5Bruto);

/** El valor correcto, calculado con las piezas comunes (ejes: `ejesDeSimetria`; orden: giros de la figura). */
export function solucion5(it) {
  const f = it.figura;
  if (it.pregunta === 'ejes') return ejesDeSimetria(f.regular ? { regular: f.regular } : f.vertices).numero;
  return f.regular ? f.regular : ordenDeVertices(f.vertices);
}
function ordenDeVertices(v) {
  const n = v.length;
  const c = [v.reduce((s, p) => s + p[0], 0) / n, v.reduce((s, p) => s + p[1], 0) / n];
  const clave = l => l.map(p => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`).sort().join(';');
  const rel = v.map(p => [p[0] - c[0], p[1] - c[1]]);
  const base = clave(rel);
  if (clave(rel.map(([x, y]) => [-y, x])) === base) return 4;
  if (clave(rel.map(([x, y]) => [-x, -y])) === base) return 2;
  return 1;
}

export function cands5(it) {
  const f = it.figura, ok = solucion5(it), cs = [];
  if (it.pregunta === 'ejes') {
    if (f.id === 'rectangulo') cs.push([4, 'diagonales-como-ejes']);
    if (f.id === 'paralelogramo') cs.push([2, 'diagonales-como-ejes']);
    if (f.regular && f.regular % 2 === 0) cs.push([f.regular / 2, 'ejes-a-medias']);
    if (f.ejes === 0) cs.push([1, 'cree-que-tiene-uno']);
    if (f.orden !== f.ejes) cs.push([f.orden, 'orden-por-ejes']);
  } else {
    cs.push([f.ejes, 'orden-por-ejes'], [1, 'sin-simetria-de-giro']);
  }
  const vistos = [ok];
  return cs.filter(([v]) => { if (vistos.includes(v)) return false; vistos.push(v); return true; }).map(([valor, error]) => ({ valor, error }));
}
/** null si acierta; si no, el id del error o 'otro-numero'. */
export function error5(it, v) {
  if (v === solucion5(it)) return null;
  return cands5(it).find(c => c.valor === v)?.error ?? 'otro-numero';
}

/** Un número entero de 0 a 99 (lo que teclea el alumno). */
export function leerEntero(texto) {
  const s = String(texto ?? '').trim();
  if (!s) return null;
  const v = leerNumero(s);
  if (v === null) return null;
  const n = v.valor();
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : null;
}
