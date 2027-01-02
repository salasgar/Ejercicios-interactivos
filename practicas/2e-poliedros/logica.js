// Práctica de 2.º «Poliedros y cuerpos» (`2e-poliedros`, ficha 42 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-poliedros.test.js`. Todo sale de `_comun/cuerpos.js` (recuentos, clasificación
// inclusiva, errores típicos y figuras en perspectiva).
//
//   Ej. 1  2E-CUE-01  contar caras, aristas o vértices de un poliedro dibujado (un campo con el número)
//   Ej. 2  2E-CUE-02  clasificar un cuerpo: su nombre, un nombre que le sirva o si es recto u oblicuo (elegir entre 4 o 2)
//   Ej. 3  2E-CUE-03  fórmula de Euler: el dato que falta (un campo con el número)
//   Ej. 4  2E-CUE-04  poliedros regulares: nombre, número de caras o polígono de las caras (elegir entre 4)
//
// La clasificación es inclusiva (un cubo es un prisma): un distractor nunca está en `validos` del cuerpo.

import * as C from '../_comun/cuerpos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'recto-por-oblicuo': { nombre: P('Dice recto cuando es oblicuo', 'Says right when it is oblique') },
  'oblicuo-por-recto': { nombre: P('Dice oblicuo cuando es recto', 'Says oblique when it is right') },
  'poliedro-por-otro': { nombre: P('Confunde el tipo de cuerpo', 'Mixes up the kind of solid') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? C.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'aristas-solo-de-las-bases', 'caras-sin-bases', 'vertices-de-una-base', 'contar-lo-que-se-ve',
  'euler-sin-el-2', 'euler-2-al-reves',
  'prisma-por-piramide', 'piramide-por-prisma', 'lados-de-mas', 'lados-de-menos', 'cilindro-por-prisma',
  'dodecaedro-por-icosaedro', 'octaedro-por-tetraedro',
  'recto-por-oblicuo', 'oblicuo-por-recto', 'poliedro-por-otro',
];

// --- Lectura de lo que teclea el alumno ---------------------------------------------------

/** { ok: false } | { ok: true, valor: número natural }. Admite «12», «12 aristas», «12 edges». */
export function leerRespuesta(texto) {
  const s = String(texto ?? '').replace(/[   ]/g, ' ').trim()
    .replace(/\s*(?:caras?|aristas?|v[eé]rtices|v[eé]rtice|vertices|vertex|faces?|edges?)\s*$/i, '').trim();
  return /^\d{1,3}$/.test(s) ? { ok: true, valor: Number(s) } : { ok: false };
}

// --- Casos reservados -------------------------------------------------------------------

const claveCuerpo = s => `${s.tipo}${s.n ?? ''}${s.oblicuo || s.oblicua ? 'o' : ''}`;
export const clave1 = it => `1|${claveCuerpo(it.cuerpo)}|${it.pedido}`;
export const clave2 = it => `2|${it.modo}|${claveCuerpo(it.cuerpo)}|${it.correcta}`;
export const clave3 = it => `3|${it.pedido}|${it.datos.caras}|${it.datos.aristas}|${it.datos.vertices}`;
export const clave4 = it => `4|${it.pregunta}|${it.solido}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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

// --- Cuerpos que salen en los ejercicios 1 y 2 -------------------------------------------------

export const LADOS = [3, 4, 5, 6, 7, 8];

/** La especificación (para `C.cuerpo`) de un cuerpo de los de 1 y 2. `oblicuo`: solo prismas y pirámides de 3 a 6 lados. */
export function especificacion(familia, n, rng, oblicuo = false) {
  switch (familia) {
    case 'cubo': return { tipo: 'cubo', arista: rng.entero(3, 7) };
    case 'ortoedro': {
      const [largo, ancho, alto] = rng.barajar([3, 4, 5, 6, 7, 8]).slice(0, 3);
      return { tipo: 'ortoedro', largo: Math.max(largo, ancho), ancho: Math.min(largo, ancho), alto };
    }
    case 'prisma': {
      const lado = rng.entero(4, 6);
      let altura = rng.entero(5, 9);
      if (n === 4 && altura === lado) altura++;
      return { tipo: 'prisma', n, lado, altura, ...(oblicuo ? { oblicuo: true } : {}) };
    }
    case 'piramide': return { tipo: 'piramide', n, lado: rng.entero(4, 6), altura: rng.entero(5, 8), ...(oblicuo ? { oblicua: true } : {}) };
    case 'cilindro': return { tipo: 'cilindro', radio: rng.entero(2, 4), altura: rng.entero(5, 9) };
    case 'cono': { const [r, h, g] = rng.elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { tipo: 'cono', radio: r, altura: h, generatriz: g }; }
    case 'esfera': return { tipo: 'esfera', radio: rng.entero(2, 5) };
    default: throw new Error(`familia ${familia}`);
  }
}
export const cuerpoDe = spec => C.cuerpo({ unidad: 'cm', ...spec });

// Los cuerpos del ej. 1 (poliedros), con el mismo peso cada uno.
const CUERPOS1 = [['cubo'], ['ortoedro'], ...LADOS.map(n => ['prisma', n]), ...LADOS.map(n => ['piramide', n])];
export const PEDIDOS1 = ['caras', 'aristas', 'vertices'];

// --- Ej. 1: caras, aristas y vértices ---------------------------------------------------------

export function generar1Bruto(rng) {
  const [familia, n] = rng.elegir(CUERPOS1);
  return { ej: 1, cuerpo: especificacion(familia, n, rng), pedido: rng.elegir(PEDIDOS1) };
}
export const generar1 = sinReservados(1, generar1Bruto);

export const resultado1 = it => C.recuento(cuerpoDe(it.cuerpo))[it.pedido];
const ERROR_PROPIO1 = { caras: 'caras-sin-bases', aristas: 'aristas-solo-de-las-bases', vertices: 'vertices-de-una-base' };
export function cands1(it) {
  const c = cuerpoDe(it.cuerpo);
  return C.distractores([[ERROR_PROPIO1[it.pedido], c], ['contar-lo-que-se-ve', c, it.pedido]], resultado1(it));
}
export function error1(it, valor) {
  if (valor === resultado1(it)) return null;
  return cands1(it).find(c => c.valor === valor)?.error ?? 'otro-error';
}

// --- Ej. 2: clasificar ------------------------------------------------------------------------

/** Lo que se sortea: familia, número de lados y si es oblicuo. Pesos parecidos entre poliedros y cuerpos redondos. */
const CUERPOS2 = [
  ['cubo'], ['ortoedro'], ['cilindro'], ['cono'], ['esfera'],
  ...LADOS.map(n => ['prisma', n, false]), ...LADOS.map(n => ['piramide', n, false]),
  ...[3, 4, 5, 6].map(n => ['prisma', n, true]), ...[3, 4, 5, 6].map(n => ['piramide', n, true]),
];
/** Nombres que pueden salir como opción (las demás claves de NOMBRES_CUERPO no se usan). */
export const POOL2 = [
  'poliedro', 'cuerpo-revolucion', 'prisma', 'piramide', 'cilindro', 'cono', 'esfera', 'cubo', 'ortoedro', 'tetraedro',
  'paralelepipedo', 'prisma-recto', 'prisma-oblicuo', 'piramide-recta', 'piramide-oblicua',
  ...['triangular', 'cuadrangular', 'pentagonal', 'hexagonal', 'heptagonal', 'octogonal'].flatMap(a => [`prisma-${a}`, `piramide-${a}`]),
];
/** Nombres generales que se piden en el modo «sirve». */
export const GENERALES2 = ['poliedro', 'cuerpo-revolucion', 'prisma', 'piramide', 'prisma-recto', 'piramide-recta', 'prisma-oblicuo', 'piramide-oblicua', 'paralelepipedo'];

export const clases2 = it => C.clasesCuerpo(cuerpoDe(it.cuerpo));
export const esPrismaOPiramide = spec => spec.tipo === 'prisma' || spec.tipo === 'piramide';

/** Los tres candidatos a distractor (con su error) y el resto del pool, todos no válidos para el cuerpo. */
function distractores2(spec, validos, clave, rng) {
  const nombrados = C.distractores([
    ['prisma-por-piramide', clave], ['piramide-por-prisma', clave], ['lados-de-mas', clave], ['lados-de-menos', clave],
    ['cilindro-por-prisma', clave],
  ], clave).filter(d => !validos.includes(d.valor) && POOL2.includes(d.valor));
  const vistos = new Set(nombrados.map(d => d.valor));
  // Sin medidas a la vista, un ortoedro o un prisma cuadrangular recto se parecen a un cubo: «cubo» no sale de distractor.
  const caja = spec.tipo === 'ortoedro' || (spec.tipo === 'prisma' && spec.n === 4 && !spec.oblicuo);
  const prohibidos = [...(spec.tipo === 'piramide' && spec.n === 3 ? ['tetraedro'] : []), ...(caja ? ['cubo'] : [])];
  const resto = rng.barajar(POOL2.filter(k => !validos.includes(k) && !vistos.has(k) && !prohibidos.includes(k)))
    .map(valor => ({ valor, error: 'poliedro-por-otro' }));
  return [...rng.barajar(nombrados), ...resto].filter(d => !prohibidos.includes(d.valor));
}

export function generar2Bruto(rng) {
  const [familia, n, oblicuo] = rng.elegir(CUERPOS2);
  const spec = especificacion(familia, n, rng, oblicuo);
  const c = cuerpoDe(spec), { nombreMasPreciso, validos } = C.clasesCuerpo(c);
  let modo = rng.elegir(['preciso', 'preciso', 'sirve', 'sirve', 'oblicuidad']);
  if (modo === 'oblicuidad' && !esPrismaOPiramide(spec)) modo = 'preciso';
  if (modo === 'oblicuidad') {
    const fam = spec.tipo;
    const recto = fam === 'prisma' ? 'prisma-recto' : 'piramide-recta', obl = fam === 'prisma' ? 'prisma-oblicuo' : 'piramide-oblicua';
    const correcta = oblicuo ? obl : recto, otra = oblicuo ? recto : obl;
    return {
      ej: 2, modo, cuerpo: spec, correcta, opciones: rng.barajar([correcta, otra]),
      distractores: [{ valor: otra, error: oblicuo ? 'recto-por-oblicuo' : 'oblicuo-por-recto' }],
    };
  }
  let correcta = nombreMasPreciso;
  if (modo === 'sirve') correcta = rng.elegir(validos.filter(v => GENERALES2.includes(v)));
  const malos = distractores2(spec, validos, nombreMasPreciso, rng).slice(0, 3);
  return { ej: 2, modo, cuerpo: spec, correcta, opciones: rng.barajar([correcta, ...malos.map(d => d.valor)]), distractores: malos };
}
export const generar2 = sinReservados(2, generar2Bruto);

export const correcta2 = it => it.opciones.indexOf(it.correcta);
export function error2(it, i) {
  const v = it.opciones[i];
  if (v === it.correcta) return null;
  return it.distractores.find(d => d.valor === v)?.error ?? 'otro-error';
}

// --- Ej. 3: Euler -------------------------------------------------------------------------------

/** Las ternas (caras, aristas, vértices) de los poliedros reales que salen: prismas, pirámides y los regulares. Sin repetir. */
export const POLIEDROS3 = (() => {
  const vistos = new Map();
  const mete = (clave, r) => { const k = `${r.caras}|${r.aristas}|${r.vertices}`; if (!vistos.has(k)) vistos.set(k, { clave, ...r }); };
  for (const n of LADOS) {
    mete(`prisma-${n}`, { caras: n + 2, aristas: 3 * n, vertices: 2 * n });
    mete(`piramide-${n}`, { caras: n + 1, aristas: 2 * n, vertices: n + 1 });
  }
  for (const [k, r] of Object.entries(C.POLIEDROS_REGULARES)) mete(k, { caras: r.caras, aristas: r.aristas, vertices: r.vertices });
  return [...vistos.values()];
})();

export function generar3Bruto(rng) {
  const p = rng.elegir(POLIEDROS3);
  return { ej: 3, solido: p.clave, datos: { caras: p.caras, aristas: p.aristas, vertices: p.vertices }, pedido: rng.elegir(PEDIDOS1) };
}
export const generar3 = sinReservados(3, generar3Bruto);

/** Los dos datos que se dan (y null en el que se pide). */
export const dados3 = it => ({ caras: it.datos.caras, aristas: it.datos.aristas, vertices: it.datos.vertices, [it.pedido]: null });
export const resultado3 = it => C.datoQueFalta(dados3(it)).valor;
export function cands3(it) {
  const r = dados3(it);
  return C.distractores([['euler-sin-el-2', r], ['euler-2-al-reves', r]], resultado3(it));
}
export function error3(it, valor) {
  if (valor === resultado3(it)) return null;
  return cands3(it).find(c => c.valor === valor)?.error ?? 'otro-error';
}

// --- Ej. 4: poliedros regulares -------------------------------------------------------------------

export const SOLIDOS4 = Object.keys(C.POLIEDROS_REGULARES);
export const POLIGONOS4 = ['triangulo', 'cuadrado', 'pentagono', 'hexagono'];
export const PREGUNTAS4 = ['nombre', 'caras', 'poligono'];
const PAREJA = { dodecaedro: 'icosaedro', icosaedro: 'dodecaedro', octaedro: 'tetraedro', tetraedro: 'octaedro' };
const ERROR_PAREJA = { dodecaedro: 'dodecaedro-por-icosaedro', icosaedro: 'dodecaedro-por-icosaedro', octaedro: 'octaedro-por-tetraedro', tetraedro: 'octaedro-por-tetraedro' };

export const carasDe = s => C.POLIEDROS_REGULARES[s].caras;
export const poligonoDe = s => C.POLIEDROS_REGULARES[s].poligono;

/** Tres distractores de `otros`, con la pareja que se confunde (si está) delante el 60 % de las veces. */
function tresDe(otros, pareja, rng) {
  const barajados = rng.barajar(otros);
  if (pareja !== undefined && otros.includes(pareja) && rng.azar() < 0.6) barajados.splice(0, 0, ...barajados.splice(barajados.indexOf(pareja), 1));
  return barajados.slice(0, 3);
}

export function generar4Bruto(rng) {
  const solido = rng.elegir(SOLIDOS4), pregunta = rng.elegir(PREGUNTAS4);
  let correcta, opciones, errores = {};
  if (pregunta === 'nombre') {
    correcta = solido;
    const malos = tresDe(SOLIDOS4.filter(s => s !== solido), PAREJA[solido], rng);
    opciones = rng.barajar([solido, ...malos]);
    for (const m of malos) errores[m] = m === PAREJA[solido] ? ERROR_PAREJA[solido] : 'otro-error';
  } else if (pregunta === 'caras') {
    correcta = String(carasDe(solido));
    const otros = SOLIDOS4.filter(s => s !== solido);
    const malos = tresDe(otros, PAREJA[solido], rng);
    opciones = rng.barajar([correcta, ...malos.map(s => String(carasDe(s)))]);
    for (const m of malos) errores[String(carasDe(m))] = m === PAREJA[solido] ? ERROR_PAREJA[solido] : 'otro-error';
  } else {
    correcta = poligonoDe(solido);
    opciones = rng.barajar(POLIGONOS4);
    for (const p of POLIGONOS4) if (p !== correcta) errores[p] = (solido === 'dodecaedro' && p === 'triangulo') || (solido === 'icosaedro' && p === 'pentagono') ? ERROR_PAREJA[solido] : 'otro-error';
  }
  return { ej: 4, pregunta, solido, correcta, opciones, errores };
}
export const generar4 = sinReservados(4, generar4Bruto);

export const correcta4 = it => it.opciones.indexOf(it.correcta);
export function error4(it, i) {
  const v = it.opciones[i];
  return v === it.correcta ? null : (it.errores[v] ?? 'otro-error');
}
