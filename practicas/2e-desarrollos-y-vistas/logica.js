// Práctica de 2.º «Desarrollos y vistas» (`2e-desarrollos-y-vistas`, ficha 65 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-desarrollos-y-vistas.test.js`.
//
//   Ej. 1  2E-CUE-05  cuerpos de revolución: qué cuerpo engendra una figura plana al girar (elegir entre cuatro)
//   Ej. 2  2E-CUE-06  ¿cierra el desarrollo? (elegir el que cierra, o el que no, entre cuatro dibujos)
//   Ej. 3  2E-CUE-07  vistas: la planta, el alzado o el perfil de un cuerpo (elegir entre cuatro dibujos)
//
// Toda la geometría sale de `_comun/cuerpos.js` (la ficha 11); aquí solo se sortean los datos, se arman las opciones y se
// nombran los errores. Las medidas de las figuras no se rotulan: lo que se pide es reconocer la forma.

import * as C from '../_comun/cuerpos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const sinRepetir = v => [...new Set(v)];

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  // Ej. 1: «lo que ha contestado» por «lo que era».
  'cono-por-cilindro': { nombre: P('Contesta cono cuando sale un cilindro', 'Answers cone when it is a cylinder') },
  'cilindro-por-cono': { nombre: P('Contesta cilindro cuando sale un cono', 'Answers cylinder when it is a cone') },
  'semiesfera-por-esfera': { nombre: P('Contesta semiesfera cuando sale una esfera', 'Answers hemisphere when it is a sphere') },
  'esfera-por-semiesfera': { nombre: P('Contesta esfera cuando sale una semiesfera', 'Answers sphere when it is a hemisphere') },
  'cono-por-tronco': { nombre: P('Contesta cono cuando sale un tronco de cono', 'Answers cone when it is a frustum') },
  'tronco-por-cono': { nombre: P('Contesta tronco de cono cuando sale un cono', 'Answers frustum when it is a cone') },
  'cono-por-doble-cono': { nombre: P('Contesta cono cuando sale un doble cono', 'Answers cone when it is a double cone') },
  'doble-cono-por-cono': { nombre: P('Contesta doble cono cuando sale un cono', 'Answers double cone when it is a cone') },
  'cilindro-por-hueco': { nombre: P('Contesta cilindro cuando sale un cilindro hueco', 'Answers cylinder when it is a hollow cylinder') },
  'hueco-por-cilindro': { nombre: P('Contesta cilindro hueco cuando sale un cilindro', 'Answers hollow cylinder when it is a cylinder') },
  'cuerpo-de-otra-figura': { nombre: P('Da el cuerpo de otra figura', 'Gives the solid of another shape') },
  // Ej. 2: el defecto del desarrollo que ha elegido.
  'desarrollo-falta-cara': { nombre: P('Elige un desarrollo al que le falta una cara', 'Picks a net with a face missing') },
  'desarrollo-cara-de-mas': { nombre: P('Elige un desarrollo con una cara de más', 'Picks a net with an extra face') },
  'desarrollo-caras-solapadas': { nombre: P('Elige un desarrollo en el que dos caras caen en el mismo sitio', 'Picks a net where two faces land on the same spot') },
  'desarrollo-bases-mismo-lado': { nombre: P('Elige un desarrollo con las dos bases del mismo lado', 'Picks a net with both bases on the same side') },
  'desarrollo-falta-base': { nombre: P('Elige un desarrollo al que le falta una base', 'Picks a net with a base missing') },
  'desarrollo-base-equivocada': { nombre: P('Elige un desarrollo cuya base no encaja con las caras', 'Picks a net whose base does not fit the faces') },
  'desarrollo-triangulos-bajos': { nombre: P('Elige una pirámide con triángulos demasiado bajos', 'Picks a pyramid net with triangles that are too low') },
  'desarrollo-rectangulo-corto': { nombre: P('Elige un cilindro con el rectángulo demasiado corto', 'Picks a cylinder net with a rectangle that is too short') },
  'desarrollo-rectangulo-largo': { nombre: P('Elige un cilindro con el rectángulo demasiado largo', 'Picks a cylinder net with a rectangle that is too long') },
  'desarrollo-circulo-grande': { nombre: P('Elige un desarrollo con un círculo demasiado grande', 'Picks a net with a circle that is too big') },
  'desarrollo-sector-grande': { nombre: P('Elige un cono con el sector demasiado grande', 'Picks a cone net with a sector that is too big') },
  'desarrollo-sector-pequeno': { nombre: P('Elige un cono con el sector demasiado pequeño', 'Picks a cone net with a sector that is too small') },
  'desarrollo-que-si-cierra': { nombre: P('Elige un desarrollo que sí cierra cuando piden el que no', 'Picks a net that does fold when asked for the one that does not') },
  // Ej. 3: la vista que ha elegido por la que pedían.
  'alzado-por-planta': { nombre: P('Da el alzado cuando piden la planta', 'Gives the front view when asked for the plan') },
  'perfil-por-planta': { nombre: P('Da el perfil cuando piden la planta', 'Gives the side view when asked for the plan') },
  'planta-por-alzado': { nombre: P('Da la planta cuando piden el alzado', 'Gives the plan when asked for the front view') },
  'perfil-por-alzado': { nombre: P('Da el perfil cuando piden el alzado', 'Gives the side view when asked for the front view') },
  'planta-por-perfil': { nombre: P('Da la planta cuando piden el perfil', 'Gives the plan when asked for the side view') },
  'alzado-por-perfil': { nombre: P('Da el alzado cuando piden el perfil', 'Gives the front view when asked for the side view') },
  'vista-reflejada': { nombre: P('Da la vista reflejada, como si mirase desde el otro lado', 'Gives the mirror image, as if looking from the other side') },
  'vista-de-otro-cuerpo': { nombre: P('Da una vista que no es de este cuerpo', 'Gives a view that belongs to another solid') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
const DEFECTOS = ['falta-cara', 'cara-de-mas', 'caras-solapadas', 'bases-mismo-lado', 'falta-base', 'base-equivocada', 'triangulos-bajos', 'rectangulo-corto', 'rectangulo-largo', 'circulo-grande', 'sector-grande', 'sector-pequeno'];
export const errorDeDefecto = defecto => `desarrollo-${defecto}`;
export const ERRORES1 = ['cono-por-cilindro', 'cilindro-por-cono', 'semiesfera-por-esfera', 'esfera-por-semiesfera', 'cono-por-tronco', 'tronco-por-cono', 'cono-por-doble-cono', 'doble-cono-por-cono', 'cilindro-por-hueco', 'hueco-por-cilindro', 'cuerpo-de-otra-figura'];
export const ERRORES2 = [...DEFECTOS.map(errorDeDefecto), 'desarrollo-que-si-cierra'];
export const ERRORES3 = ['alzado-por-planta', 'perfil-por-planta', 'planta-por-alzado', 'perfil-por-alzado', 'planta-por-perfil', 'alzado-por-perfil', 'vista-reflejada', 'vista-de-otro-cuerpo'];
export const ERRORES_USADOS = [...ERRORES1, ...ERRORES2, ...ERRORES3];

// --- Casos reservados -------------------------------------------------------------------

const CLAVES = [null, it => clave1(it), it => clave2(it), it => clave3(it)];
export const huellaDe = (ejercicio, item) => C.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Ej. 1: cuerpos de revolución ---------------------------------------------------------------

/** Cotas de las figuras (sin unidades: se reconoce la forma): lados de 1 a 8. */
export const COTAS1 = { min: 1, max: 8 };
const HIPOTENUSAS = [[3, 4], [4, 3], [6, 8], [8, 6]];

/** Las figuras con su eje: cada una da un cuerpo (clave de `revolucion`). */
export const FIGURAS1 = [
  { figura: 'rectangulo', eje: 'lado-vertical', dims: rng => ({ base: rng.entero(2, 5), altura: rng.entero(2, 5) }) },
  { figura: 'rectangulo', eje: 'lado-horizontal', dims: rng => ({ base: rng.entero(2, 5), altura: rng.entero(2, 5) }) },
  { figura: 'rectangulo', eje: 'mediana', dims: rng => ({ base: rng.elegir([2, 4, 6]), altura: rng.entero(2, 5) }) },
  { figura: 'triangulo-rectangulo', eje: 'cateto-vertical', dims: rng => ({ base: rng.entero(2, 5), altura: rng.entero(2, 5) }) },
  { figura: 'triangulo-rectangulo', eje: 'cateto-horizontal', dims: rng => ({ base: rng.entero(2, 5), altura: rng.entero(2, 5) }) },
  { figura: 'triangulo-rectangulo', eje: 'hipotenusa', dims: rng => { const [base, altura] = rng.elegir(HIPOTENUSAS); return { base, altura }; } },
  { figura: 'semicirculo', eje: 'diametro', dims: rng => ({ radio: rng.entero(2, 4) }) },
  { figura: 'cuarto-circulo', eje: 'radio', dims: rng => ({ radio: rng.entero(2, 4) }) },
  { figura: 'triangulo-isosceles', eje: 'altura', dims: rng => ({ base: rng.elegir([2, 4, 6]), altura: rng.entero(2, 5) }) },
  { figura: 'trapecio-rectangulo', eje: 'lado-perpendicular', dims: rng => { const baseMayor = rng.entero(3, 6); return { baseMayor, baseMenor: rng.entero(1, baseMayor - 2), altura: rng.entero(2, 5) }; } },
  { figura: 'rectangulo-separado', eje: 'lado-vertical', dims: rng => ({ separacion: rng.entero(1, 2), base: rng.entero(1, 3), altura: rng.entero(2, 5) }) },
];

/** Los cuerpos que se ofrecen, y la confusión típica de cada uno. */
export const CUERPOS1 = ['cilindro', 'cono', 'esfera', 'semiesfera', 'tronco-cono', 'doble-cono', 'cilindro-hueco'];
const TIPICO = { cilindro: 'cono', cono: 'cilindro', esfera: 'semiesfera', semiesfera: 'esfera', 'tronco-cono': 'cono', 'doble-cono': 'cono', 'cilindro-hueco': 'cilindro' };
const ERROR_PAR = {
  'cono>cilindro': 'cilindro-por-cono', 'cilindro>cono': 'cono-por-cilindro',
  'esfera>semiesfera': 'semiesfera-por-esfera', 'semiesfera>esfera': 'esfera-por-semiesfera',
  'tronco-cono>cono': 'cono-por-tronco', 'cono>tronco-cono': 'tronco-por-cono',
  'doble-cono>cono': 'cono-por-doble-cono', 'cono>doble-cono': 'doble-cono-por-cono',
  'cilindro-hueco>cilindro': 'cilindro-por-hueco', 'cilindro>cilindro-hueco': 'hueco-por-cilindro',
};

/** La figura y su eje: { figura, eje, …medidas }. */
export const solucion1 = it => C.revolucion(it.spec).clave;
export const clave1 = it => `1|${it.spec.figura}|${it.spec.eje}|${Object.values(it.spec).slice(2).join(',')}|${[...it.opciones].sort().join('/')}`;

/** it: { ej: 1, spec, opciones: [4 claves de cuerpo], correcta: índice }. */
function generar1Crudo(rng) {
  const f = rng.elegir(FIGURAS1);
  const spec = { figura: f.figura, eje: f.eje, ...f.dims(rng) };
  const buena = C.revolucion(spec).clave;
  const resto = rng.barajar(CUERPOS1.filter(k => k !== buena && k !== TIPICO[buena] && k !== 'cilindro-hueco'));
  const opciones = rng.barajar([buena, TIPICO[buena], ...resto.slice(0, 2)]);
  return { ej: 1, spec, opciones, correcta: opciones.indexOf(buena) };
}
export const generar1 = sinReservados(1, generar1Crudo);

/** null si acierta; si no, el id del error. */
export function error1(it, elegida) {
  if (elegida === it.correcta) return null;
  return ERROR_PAR[`${it.opciones[it.correcta]}>${it.opciones[elegida]}`] ?? 'cuerpo-de-otra-figura';
}

// --- Ej. 2: ¿cierra el desarrollo? ------------------------------------------------------------------

const CATETOS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];

/** Los cuerpos del ej. 2 (datos sin unidades: solo importa la forma; las medidas se eligen para que el dibujo se lea). */
export const COTAS2 = { lado: [2, 4], alturaPrisma: [3, 6], radio: [2, 4], alturaCilindro: [3, 8] };
function cuerpoEj2(rng) {
  const tipo = rng.elegir(['cubo', 'cubo', 'ortoedro', 'prisma', 'prisma', 'piramide', 'piramide', 'cilindro', 'cono']);
  switch (tipo) {
    case 'cubo': return { tipo, arista: rng.entero(2, 5) };
    case 'ortoedro': return { tipo, largo: rng.entero(3, 6), ancho: rng.entero(2, 4), alto: rng.entero(2, 5) };
    case 'prisma': return { tipo, n: rng.entero(3, 6), lado: rng.entero(2, 4), altura: rng.entero(3, 6) };
    case 'piramide': return { tipo, n: rng.entero(3, 6), lado: rng.entero(3, 5), altura: rng.entero(3, 6) };
    case 'cilindro': return { tipo, radio: rng.entero(2, 4), altura: rng.entero(3, 8) };
    default: { const [radio, altura, generatriz] = rng.elegir(CATETOS); return { tipo, radio, altura, generatriz }; }
  }
}
export const cuerpoDe = spec => C.cuerpo(spec);

const GIROS_RED = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x], ([x, y]) => [-x, y], ([x, y]) => [y, x], ([x, y]) => [x, -y], ([x, y]) => [-y, -x]];
const llevarAlOrigen = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]); };

/** El desarrollo que cierra: el del cuerpo o, en el cubo, uno de los 11 (girado o reflejado al azar). */
function desarrolloBueno(c, rng) {
  const d = C.desarrolloDe(c);
  if (d.tipo !== 'cubo') return d;
  const red = rng.elegir(C.DESARROLLOS_CUBO);
  const T = rng.elegir(GIROS_RED);
  return Object.freeze({ ...d, celdas: llevarAlOrigen(red.map(T)) });
}

/** Tres desarrollos que no cierran, de defectos distintos (en el cubo, hasta dos con las caras solapadas). */
function malos(c, rng, cuantos) {
  const pool = rng.barajar(C.desarrollosQueNoCierran(c));
  const elegidos = [];
  const cuenta = {};
  for (const d of pool) {
    const tope = d.defecto === 'caras-solapadas' ? 2 : 1;
    if ((cuenta[d.defecto] ?? 0) >= tope) continue;
    if (elegidos.some(e => C.claveDesarrollo(e) === C.claveDesarrollo(d))) continue;
    elegidos.push(d);
    cuenta[d.defecto] = (cuenta[d.defecto] ?? 0) + 1;
    if (elegidos.length === cuantos) break;
  }
  return elegidos;
}

const opcion2 = d => ({ d, clave: C.claveDesarrollo(d), defecto: d.defecto ?? null, cierra: C.cierra(d).cierra });
export const clave2 = it => `2|${it.modo}|${Object.values(it.cuerpo).join(',')}|${it.opciones.map(o => o.clave).sort().join('/')}`;

/** it: { ej: 2, modo: 'cierra' | 'no-cierra', cuerpo (datos), opciones: [{ d, clave, defecto, cierra }] ×4, correcta }. */
function generar2Crudo(rng) {
  const cuerpo = cuerpoEj2(rng);
  const c = cuerpoDe(cuerpo);
  // Elegir «el que no cierra» solo tiene sentido en el cubo: es el único con varios desarrollos que sí cierran.
  const modo = cuerpo.tipo === 'cubo' && rng.azar() < 0.4 ? 'no-cierra' : 'cierra';
  let opciones, correcta;
  if (modo === 'cierra') {
    const mal = malos(c, rng, 3);
    const lista = rng.barajar([desarrolloBueno(c, rng), ...mal]).map(opcion2);
    opciones = lista; correcta = lista.findIndex(o => o.cierra);
  } else {
    const buenos = [];
    while (buenos.length < 3) {
      const d = desarrolloBueno(c, rng);
      if (!buenos.some(b => C.claveDesarrollo(b) === C.claveDesarrollo(d))) buenos.push(d);
    }
    const pool = C.desarrollosQueNoCierran(c);
    const solapados = pool.filter(d => d.defecto === 'caras-solapadas');
    const malo = rng.azar() < 0.7 ? rng.elegir(solapados) : rng.elegir(pool);
    const lista = rng.barajar([malo, ...buenos]).map(opcion2);
    opciones = lista; correcta = lista.findIndex(o => !o.cierra);
  }
  return { ej: 2, modo, cuerpo, opciones, correcta };
}
export const generar2 = sinReservados(2, generar2Crudo);

export function error2(it, elegida) {
  if (elegida === it.correcta) return null;
  if (it.modo === 'no-cierra') return 'desarrollo-que-si-cierra';
  return errorDeDefecto(it.opciones[elegida].defecto);
}

// --- Ej. 3: vistas -----------------------------------------------------------------------------------------

export const VISTAS = ['planta', 'alzado', 'perfil'];
const conexa = A => {
  const celdas = []; A.forEach((f, y) => f.forEach((h, x) => { if (h > 0) celdas.push(`${x},${y}`); }));
  const vistos = new Set([celdas[0]]); const pila = [celdas[0]];
  while (pila.length) {
    const [x, y] = pila.pop().split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (celdas.includes(k) && !vistos.has(k)) { vistos.add(k); pila.push(k); }
    }
  }
  return vistos.size === celdas.length;
};
/** Un policubo: de 2 × 2 a 3 × 3 casillas, de 0 a 3 cubos por casilla, de 4 a 10 cubos, sin casillas vacías en el borde y de una pieza. */
export const COTAS3 = { cubosMin: 4, cubosMax: 10, alturaMax: 3 };
export function policuboValido(A) {
  const n = A.flat().reduce((s, h) => s + h, 0);
  if (n < COTAS3.cubosMin || n > COTAS3.cubosMax || A.flat().some(h => h < 0 || h > COTAS3.alturaMax)) return false;
  if (A.some(f => f.every(h => h === 0)) || A[0].some((_, x) => A.every(f => f[x] === 0))) return false;
  return conexa(A);
}
const clavesDe = ent => C.vistas(ent);
const entradaDe = ent => (ent.alturas ? { alturas: ent.alturas } : C.cuerpo(ent.cuerpo));
export const entradaDeVista = entradaDe;

function policuboAlAzar(rng) {
  for (;;) {
    const filas = rng.entero(2, 3), cols = rng.entero(2, 3);
    const A = Array.from({ length: filas }, () => Array.from({ length: cols }, () => (rng.azar() < 0.25 ? 0 : rng.entero(1, COTAS3.alturaMax))));
    if (!policuboValido(A)) continue;
    const v = clavesDe({ alturas: A });
    if (new Set(VISTAS.map(k => v[k].clave)).size < 3) continue;
    return A;
  }
}

/** Una de estas razones por las que dos vistas se confundirían al mirarlas: mismo número de trazos y casi la misma proporción. */
function cajaDe(v) {
  const pts = [];
  for (const p of v.primitivas ?? []) { if (p.tipo === 'seg') pts.push(p.de, p.a); else if (p.tipo === 'punto') pts.push(p.p); }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return { n: v.primitivas?.length ?? 0, r: (Math.max(...xs) - Math.min(...xs) || 1) / (Math.max(...ys) - Math.min(...ys) || 1) };
}
export function seParecen(a, b) {
  if (a.celdas || b.celdas) return false;
  const A = cajaDe(a), B = cajaDe(b);
  return A.n === B.n && Math.max(A.r / B.r, B.r / A.r) < 1.3;
}

const SOLIDOS3 = ['ortoedro', 'cilindro', 'cono', 'piramide'];
function solidoEj3(rng) {
  for (;;) {
    const tipo = rng.elegir(SOLIDOS3);
    let spec;
    if (tipo === 'ortoedro') spec = { tipo, largo: rng.entero(3, 6), ancho: rng.entero(2, 5), alto: rng.entero(2, 5) };
    else if (tipo === 'cilindro' || tipo === 'cono') spec = { tipo, radio: rng.entero(2, 3), altura: rng.entero(3, 6) };
    else spec = { tipo, n: 4, lado: rng.entero(3, 6), altura: rng.entero(3, 6) };
    const v = clavesDe(C.cuerpo(spec));
    // Las tres vistas han de distinguirse a simple vista: pares sin parecido en forma.
    const vs = VISTAS.map(k => v[k]);
    const distintas = vs.every((a, i) => vs.every((b, j) => i === j || (a.clave !== b.clave && !seParecen(a, b))));
    if (tipo === 'ortoedro' ? distintas : true) return spec;
  }
}

/** Otros cuerpos con una vista distinta: policubos con una casilla cambiada, o cuerpos de otro tipo. */
function otrosCuerpos(ent, rng) {
  if (ent.alturas) {
    const A = ent.alturas, salida = [];
    for (const [y, x] of rng.barajar(A.flatMap((f, yy) => f.map((_, xx) => [yy, xx])))) for (const d of rng.barajar([1, -1])) {
      const B = A.map(f => [...f]); B[y][x] += d;
      if (policuboValido(B)) salida.push({ alturas: B });
    }
    return salida;
  }
  return rng.barajar([
    { cuerpo: { tipo: 'cilindro', radio: 2, altura: 5 } }, { cuerpo: { tipo: 'cono', radio: 2, altura: 5 } },
    { cuerpo: { tipo: 'piramide', n: 4, lado: 4, altura: 5 } }, { cuerpo: { tipo: 'ortoedro', largo: 5, ancho: 3, alto: 2 } },
    { cuerpo: { tipo: 'ortoedro', largo: 3, ancho: 3, alto: 5 } }, { cuerpo: { tipo: 'esfera', radio: 2 } },
  ]);
}

function reflejadaDe(ent, cual) {
  if (!ent.alturas || cual === 'planta') return null;
  const A = cual === 'perfil' ? [...ent.alturas].reverse().map(f => [...f]) : ent.alturas.map(f => [...f].reverse());
  return { alturas: A };
}

export const claveVista = (ent, cual) => clavesDe(entradaDe(ent))[cual].clave;
export const clave3 = it => `3|${it.cual}|${JSON.stringify(it.ent)}|${it.opciones.map(o => `${o.cual}:${o.clave}`).sort().join('/')}`;

/** it: { ej: 3, cual, ent: { alturas } | { cuerpo }, opciones: [{ ent, cual, clave, error }] ×4, correcta }. */
function generar3Crudo(rng) {
  const ent = rng.azar() < 0.65 ? { alturas: policuboAlAzar(rng) } : { cuerpo: solidoEj3(rng) };
  const cual = rng.elegir(VISTAS);
  const v = clavesDe(entradaDe(ent));
  const buena = { ent, cual, clave: v[cual].clave, error: null };
  const elegidas = [buena];
  const vista = o => clavesDe(entradaDe(o.ent))[o.cual];
  const admite = o => !elegidas.some(e => e.clave === o.clave || seParecen(vista(e), vista(o)));
  const intenta = o => { if (o && admite(o)) { elegidas.push(o); return true; } return false; };
  const tipicas = [];
  for (const otra of VISTAS.filter(k => k !== cual)) tipicas.push({ ent, cual: otra, clave: v[otra].clave, error: `${otra}-por-${cual}` });
  const refl = reflejadaDe(ent, cual);
  if (refl) tipicas.push({ ent: refl, cual, clave: claveVista(refl, cual), error: 'vista-reflejada' });
  for (const t of rng.barajar(tipicas)) { if (elegidas.length < 4) intenta(t); }
  for (const otro of otrosCuerpos(ent, rng)) {
    if (elegidas.length === 4) break;
    intenta({ ent: otro, cual, clave: claveVista(otro, cual), error: 'vista-de-otro-cuerpo' });
  }
  if (elegidas.length < 4) return generar3Crudo(rng);
  const opciones = rng.barajar(elegidas);
  return { ej: 3, cual, ent, opciones, correcta: opciones.findIndex(o => o.error === null) };
}
export const generar3 = sinReservados(3, generar3Crudo);

export function error3(it, elegida) {
  if (elegida === it.correcta) return null;
  return it.opciones[elegida].error;
}

export const LETRAS = ['A', 'B', 'C', 'D'];
export const sinRepeticiones = sinRepetir;
