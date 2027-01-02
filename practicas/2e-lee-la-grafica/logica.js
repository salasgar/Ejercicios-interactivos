// Práctica de 2.º «Lee la gráfica» (`2e-lee-la-grafica`, ficha 35 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-lee-la-grafica.test.js`. Las gráficas salen de `_comun/graficas.js` (ficha 09).
//
//   Ej. 1  2E-FUN-04  leer un valor: y para una x dada, o x para una y dada (un campo).
//   Ej. 2  2E-FUN-05  dominio o recorrido de la gráfica (dos casillas: de y a).
//   Ej. 3  2E-FUN-06  ¿continua o discontinua? (dos botones, con su contexto).
//   Ej. 4  2E-FUN-09  tocar en la gráfica los puntos de corte con los ejes.
//
// Un ítem lleva `ctx` (id del contexto de graficas.js) y `caso` (lo que devuelve `generarGrafica`: la gráfica exacta y
// sus ejes). El texto del enunciado sale de ahí y de textos.js, nunca se guarda en el ítem.

import * as G from '../_comun/graficas.js';
import { leerNumero } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
export const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'lee-en-el-otro-eje': { nombre: P('Lee el valor en el otro eje', 'Reads the value off the wrong axis') },
  'cuadros-sin-escala': { nombre: P('Cuenta cuadros sin mirar la escala', 'Counts squares without using the scale') },
  'quita-el-signo': { nombre: P('Se olvida del signo menos', 'Forgets the minus sign') },
  'dominio-por-recorrido': { nombre: P('Confunde el dominio con el recorrido', 'Mixes up domain and range') },
  'extremos-invertidos': { nombre: P('Escribe los extremos al revés', 'Writes the ends the wrong way round') },
  'un-extremo-bien': { nombre: P('Acierta un extremo y falla el otro', 'Gets one end right and the other wrong') },
  'cree-continua': { nombre: P('Dice que es continua y tiene saltos', 'Says it is continuous but it has jumps') },
  'cree-discontinua': { nombre: P('Ve un salto donde no lo hay', 'Sees a jump where there is none') },
  'corte-x-por-corte-y': { nombre: P('Confunde los dos cortes', 'Mixes up the two intercepts') },
  'punto-fuera-de-los-ejes': { nombre: P('Marca un punto que no está en ningún eje', 'Marks a point that is on neither axis') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Números y contextos ------------------------------------------------------------------

export const CTX = ['paseo', 'bici', 'temperatura', 'banera', 'deposito', 'taxi', 'planta'];
export const CTX_DISCONTINUO = 'aparcamiento';

const Q = x => G.exacto(x);
const igual = (a, b) => Q(a).equals(Q(b));
const esEntero = f => Number.isInteger(Q(f).simplificar().valor());
export const txt = (x, idioma = 'es') => G.numeroTexto(x, idioma);
export const par = (p, idioma = 'es') => G.parATexto(p, idioma);
export const intervaloTxt = (i, idioma = 'es') => G.intervaloATexto(i, idioma);
const unidades = (ctx, caso, idioma) => G.ejesDe(ctx, caso, idioma);
export const ejes = unidades;

/** Clave de la gráfica del caso (los vértices, exactos). */
export const claveGrafica = caso => caso.grafica.tramos.map(t => `${txt(t.de[0])},${txt(t.de[1])}-${txt(t.a[0])},${txt(t.a[1])}${t.abiertoDe ? 'o' : ''}${t.abiertoA ? 'o' : ''}`).join(';');

/** Lo que teclea el alumno: { ok, valor: Fraccion } o { ok: false }. */
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[a-zA-Z]+\s*=\s*/, '');
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}

/** ¿Cae (x, y) en un cruce de la cuadrícula del caso? */
export function enCruce(caso, [x, y]) {
  const dx = Q(x).restar(Q(caso.ejes.x.min)).dividir(Q(caso.ejes.x.paso));
  const dy = Q(y).restar(Q(caso.ejes.y.min)).dividir(Q(caso.ejes.y.paso));
  return esEntero(dx) && esEntero(dy);
}

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.ctx}|${claveGrafica(it.caso)}|${it.modo}|${txt(it.dada)}`;
export const clave2 = it => `2|${it.ctx}|${claveGrafica(it.caso)}|${it.pide}`;
export const clave3 = it => `3|${it.ctx}|${claveGrafica(it.caso)}`;
export const clave4 = it => `4|${it.ctx}|${claveGrafica(it.caso)}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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

// --- Ej. 1: leer un valor -------------------------------------------------------------------

export const ERRORES1 = ['lee-en-el-otro-eje', 'cuadros-sin-escala', 'quita-el-signo'];

/** La respuesta de la pregunta (y de la x dada, o x de la y dada) y la que dan los errores típicos: [{ id, valor }]. */
export function errores1(it) {
  const g = it.caso.grafica, resp = it.resp;
  const sal = [];
  if (it.modo === 'y-de-x') {
    const d = G.dondeVale(g, it.dada);
    if (d.intervalos.length === 0 && d.puntos.length === 1) sal.push({ id: 'lee-en-el-otro-eje', valor: d.puntos[0] });
  } else {
    const v = G.valorEn(g, it.dada);
    if (v !== null) sal.push({ id: 'lee-en-el-otro-eje', valor: v });
  }
  const paso = Q(it.modo === 'y-de-x' ? it.caso.ejes.y.paso : it.caso.ejes.x.paso);
  if (!igual(paso, 1)) sal.push({ id: 'cuadros-sin-escala', valor: Q(resp).dividir(paso).simplificar() });
  if (Q(resp).valor() < 0) sal.push({ id: 'quita-el-signo', valor: Q(resp).opuesta() });
  return sal.filter((e, i) => !igual(e.valor, resp) && !sal.slice(0, i).some(o => igual(o.valor, e.valor)));
}

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX);
    const caso = G.generarGrafica(ctx, rng);
    const [x, y] = rng.elegir(G.puntosLegibles(caso));
    const modo = rng.elegir(['y-de-x', 'x-de-y']);
    if (igual(x, y)) continue;
    if (modo === 'x-de-y') {
      const d = G.dondeVale(caso.grafica, y);
      if (d.intervalos.length || d.puntos.length !== 1 || !igual(d.puntos[0], x)) continue;
    }
    const [dada, resp] = modo === 'y-de-x' ? [x, y] : [y, x];
    return { ej: 1, ctx, caso, nombre: rng.elegir(G.NOMBRES), modo, dada, resp };
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);

/** null si acierta; si no, el id del error con nombre o 'otro-error'. */
export function error1(it, v) {
  if (igual(v, it.resp)) return null;
  return errores1(it).find(e => igual(e.valor, v))?.id ?? 'otro-error';
}

// --- Ej. 2: dominio y recorrido ------------------------------------------------------------

export const ERRORES2 = ['dominio-por-recorrido', 'extremos-invertidos', 'cuadros-sin-escala', 'un-extremo-bien'];
const unico = lista => (lista.length === 1 && lista[0].cerradoDe && lista[0].cerradoA ? lista[0] : null);

export const solucion2 = it => unico(it.pide === 'dominio' ? G.dominio(it.caso.grafica) : G.recorrido(it.caso.grafica));
const otra2 = it => unico(it.pide === 'dominio' ? G.recorrido(it.caso.grafica) : G.dominio(it.caso.grafica));

/**
 * Tarea 80: sin el taxi. Su eje horizontal se llama «Recorrido» en español (`graficas.js`), y «Da el recorrido» pide los
 * valores del eje vertical: el alumno leería el eje que se llama así.
 */
export const CTX2 = CTX.filter(c => c !== 'taxi');

export function generar2Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX2);
    const caso = G.generarGrafica(ctx, rng);
    const pide = rng.elegir(['dominio', 'recorrido']);
    const it = { ej: 2, ctx, caso, nombre: rng.elegir(G.NOMBRES), pide };
    const s = solucion2(it), o = otra2(it);
    if (!s || !o || (igual(s.de, o.de) && igual(s.a, o.a))) continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

/** null si acierta; si no, el id del error con nombre o 'otro-error'. */
export function error2(it, de, a) {
  const s = solucion2(it), o = otra2(it);
  if (igual(de, s.de) && igual(a, s.a)) return null;
  if (igual(de, o.de) && igual(a, o.a)) return 'dominio-por-recorrido';
  if (igual(de, s.a) && igual(a, s.de)) return 'extremos-invertidos';
  const paso = Q(it.pide === 'dominio' ? it.caso.ejes.x.paso : it.caso.ejes.y.paso);
  if (!igual(paso, 1) && igual(de, Q(s.de).dividir(paso)) && igual(a, Q(s.a).dividir(paso))) return 'cuadros-sin-escala';
  if (igual(de, s.de) || igual(a, s.a)) return 'un-extremo-bien';
  return 'otro-error';
}

// --- Ej. 3: continua o discontinua ------------------------------------------------------------

export const OPCIONES3 = ['continua', 'discontinua'];
export const ERRORES3 = ['cree-continua', 'cree-discontinua'];

export function generar3Bruto(rng) {
  const tipo = rng.azar() < 0.5 ? 'discontinua' : 'continua';
  const ctx = tipo === 'discontinua' ? CTX_DISCONTINUO : rng.elegir(CTX);
  const caso = G.generarGrafica(ctx, rng);
  return { ej: 3, ctx, caso, nombre: rng.elegir(G.NOMBRES), tipo, correcta: OPCIONES3.indexOf(tipo) };
}
export const generar3 = sinReservados(3, generar3Bruto);
export const esContinua = it => G.esContinua(it.caso.grafica);
export const error3 = (it, i) => (i === it.correcta ? null : OPCIONES3[i] === 'continua' ? 'cree-continua' : 'cree-discontinua');

// --- Ej. 4: cortes con los ejes ------------------------------------------------------------------

export const ERRORES4 = ['corte-x-por-corte-y', 'punto-fuera-de-los-ejes'];

/** Los puntos de corte exactos de la gráfica con los ejes (sin repetir el origen): [[x, y]…], o null si alguno no está en un cruce. */
export function cortesDe(caso) {
  const g = caso.grafica;
  const c = G.cortes(g);
  if (c.x.intervalos.length || c.y === null) return null;
  const lista = [[Q(0), Q(c.y)]];
  for (const x of c.x.puntos) if (!lista.some(p => igual(p[0], x) && igual(p[1], 0))) lista.push([Q(x), Q(0)]);
  return lista.every(p => enCruce(caso, p)) ? lista : null;
}
export const solucion4 = it => it.cortes;

export function generar4Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX);
    const caso = G.generarGrafica(ctx, rng);
    const cortes = cortesDe(caso);
    if (!cortes || cortes.length > 3) continue;
    return { ej: 4, ctx, caso, nombre: rng.elegir(G.NOMBRES), cortes };
  }
  throw new Error('No sale un ítem del ej. 4');
}
export const generar4 = sinReservados(4, generar4Bruto);

const estaEn = (lista, p) => lista.some(q => igual(q[0], p[0]) && igual(q[1], p[1]));
export const mismosPuntos = (a, b) => a.length === b.length && a.every(p => estaEn(b, p));

/** Los errores típicos de este ítem: [{ id, puntos }] (los puntos que marcaría quien los comete). */
export function errores4(it) {
  const sal = [];
  const y0 = it.cortes[0][1];
  if (!igual(y0, 0)) {
    const mal = it.cortes.map((p, k) => (k === 0 ? [Q(y0), Q(0)] : p));
    const repetido = mal.some((p, i) => mal.slice(0, i).some(q => igual(q[0], p[0]) && igual(q[1], p[1])));
    if (!repetido && !mismosPuntos(mal, it.cortes) && mal.every(p => enCruce(it.caso, p))) sal.push({ id: 'corte-x-por-corte-y', puntos: mal });
  }
  return sal;
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `puestos`: los puntos que marcó el alumno. */
export function error4(it, puestos) {
  if (mismosPuntos(it.cortes, puestos)) return null;
  if (errores4(it).some(e => mismosPuntos(e.puntos, puestos))) return 'corte-x-por-corte-y';
  if (puestos.some(p => !igual(p[0], 0) && !igual(p[1], 0))) return 'punto-fuera-de-los-ejes';
  return 'otro-error';
}
