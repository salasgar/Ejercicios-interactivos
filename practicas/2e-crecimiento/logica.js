// Práctica de 2.º «Crecimiento, máximos y mínimos» (`2e-crecimiento`, ficha 36 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-crecimiento.test.js`. Las gráficas salen de `_comun/graficas.js` (ficha 09).
//
//   Ej. 1  2E-FUN-07  tocar en el eje los tramos en que la gráfica crece (o decrece).
//   Ej. 2  2E-FUN-08  tocar el máximo o el mínimo de la gráfica.
//   Ej. 3  2E-FUN-10  asociar una gráfica a su situación (cuatro gráficas) o una situación a su gráfica (cuatro textos).
//   Ej. 4  2E-FUN-11  conclusiones de una carrera en bici: quién llegó antes, cuánto tardó, cuántos minutos antes.
//
// Un ítem lleva `ctx` (id del contexto de graficas.js) y `caso` (lo que devuelve `generarGrafica` o `generarCarrera`).
// El texto del enunciado sale de ahí y de textos.js, nunca se guarda en el ítem.

import * as G from '../_comun/graficas.js';
import { crearRng } from '../_comun/rng.js';
import { leerNumero } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'marca-el-contrario': { nombre: P('Marca los tramos contrarios', 'Marks the opposite sections') },
  'incluye-los-planos': { nombre: P('Incluye los tramos horizontales', 'Includes the flat sections') },
  'se-deja-tramos': { nombre: P('Se deja algún tramo', 'Leaves out some sections') },
  'confunde-maximo-y-minimo': { nombre: P('Confunde el máximo con el mínimo', 'Mixes up the maximum and the minimum') },
  'punto-fuera-de-la-grafica': { nombre: P('Marca un punto que no está en la gráfica', 'Marks a point that is not on the graph') },
  'orden-de-las-fases': { nombre: P('Cambia el orden de las fases', 'Swaps the order of the phases') },
  'fase-de-menos': { nombre: P('Elige algo con menos fases', 'Picks one with fewer phases') },
  'fase-de-mas': { nombre: P('Elige algo con más fases', 'Picks one with more phases') },
  'fase-cambiada': { nombre: P('Cambia una fase por otra', 'Swaps one phase for another') },
  'cuadros-sin-escala': { nombre: P('Cuenta cuadros sin mirar la escala', 'Counts squares without using the scale') },
  'lee-el-otro-eje': { nombre: P('Lee el valor en el otro eje', 'Reads the value off the wrong axis') },
  'tiempo-del-otro': { nombre: P('Da el tiempo del otro ciclista', 'Gives the other cyclist’s time') },
  'suma-en-vez-de-resta': { nombre: P('Suma los tiempos en vez de restarlos', 'Adds the times instead of subtracting') },
  'tiempo-del-ganador': { nombre: P('Da el tiempo del que llegó antes', 'Gives the time of the one who arrived first') },
  'se-fija-en-el-principio': { nombre: P('Se fija en quién sale más rápido', 'Looks at who starts faster') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;

// --- Números y utilidades ------------------------------------------------------------------

const Q = x => G.exacto(x);
const igual = (a, b) => Q(a).equals(Q(b));
const esEntero = f => Number.isInteger(Q(f).simplificar().valor());
const signo = m => Math.sign(Q(m).valor());
export const txt = (x, idioma = 'es') => G.numeroTexto(x, idioma);
export const par = (p, idioma = 'es') => G.parATexto(p, idioma);
export const ejes = (ctx, caso, idioma) => G.ejesDe(ctx, caso, idioma);

export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[a-zA-Z]+\s*=\s*/, '');
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}

/** Clave de una gráfica (sus vértices exactos y sus extremos abiertos). */
export const claveG = g => g.tramos.map(t => `${txt(t.de[0])},${txt(t.de[1])}-${txt(t.a[0])},${txt(t.a[1])}${t.abiertoDe ? 'o' : ''}${t.abiertoA ? 'o' : ''}`).join(';');

export function enCruce(caso, [x, y]) {
  const dx = Q(x).restar(Q(caso.ejes.x.min)).dividir(Q(caso.ejes.x.paso));
  const dy = Q(y).restar(Q(caso.ejes.y.min)).dividir(Q(caso.ejes.y.paso));
  return esEntero(dx) && esEntero(dy);
}

const mismosIndices = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const ordenados = l => [...l].sort((p, q) => p - q);

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.ctx}|${claveG(it.caso.grafica)}|${it.que}`;
export const clave2 = it => `2|${it.ctx}|${it.caso.grafica ? claveG(it.caso.grafica) : G.funcionATexto(it.caso.funcion)}|${it.pide}`;
export const clave3 = it => `3|${it.ctx}|${it.modo}|${it.perfil}|${claveG(it.opciones[it.correcta].caso.grafica)}`;
export const clave4 = it => `4|${it.ctx}|${it.caso.graficas.map(claveG).join('/')}|${it.modo}|${it.quien}`;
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

// --- Ej. 1: tramos en que crece o decrece ---------------------------------------------------

export const CTX1 = ['paseo', 'bici', 'temperatura', 'banera', 'planta'];
export const MAX_TRAMOS1 = 8;
export const ERRORES1 = ['marca-el-contrario', 'incluye-los-planos', 'se-deja-tramos'];

/** Los valores de x que parten el eje en los tramos de la gráfica. */
export const cortesDe = g => [g.tramos[0].de[0], ...g.tramos.map(t => t.a[0])];
/** El signo de la pendiente de cada tramo: 1 crece, −1 decrece, 0 constante. */
export const signos = g => G.pendientes(g).map(signo);
/** Índices de los tramos en que la gráfica crece (`que = 'crece'`) o decrece. */
export const solucion1 = it => signos(it.caso.grafica).flatMap((s, i) => (s === (it.que === 'crece' ? 1 : -1) ? [i] : []));

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX1);
    const caso = G.generarGrafica(ctx, rng);
    const n = caso.grafica.tramos.length;
    if (n < 2 || n > MAX_TRAMOS1) continue;
    const que = rng.elegir(['crece', 'decrece']);
    const it = { ej: 1, ctx, caso, nombre: rng.elegir(G.NOMBRES), que };
    const sol = solucion1(it);
    if (sol.length === 0 || sol.length === n) continue;
    const pe = G.pendientes(caso.grafica), c = cortesDe(caso.grafica), paso = Q(caso.ejes.x.paso);
    if (pe.some((m, k) => k && igual(m, pe[k - 1]))) continue;
    if (c.some((x, k) => k && Q(x).restar(Q(c[k - 1])).dividir(paso).valor() < 2)) continue;
    return it;
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `sel`: los índices de los tramos marcados. */
export function error1(it, sel) {
  const s = ordenados(sel), sol = solucion1(it), sg = signos(it.caso.grafica);
  if (mismosIndices(s, sol)) return null;
  const contrario = sg.flatMap((v, i) => (v === (it.que === 'crece' ? -1 : 1) ? [i] : []));
  if (s.length && mismosIndices(s, contrario)) return 'marca-el-contrario';
  const extra = s.filter(i => !sol.includes(i));
  if (sol.every(i => s.includes(i)) && extra.length && extra.every(i => sg[i] === 0)) return 'incluye-los-planos';
  if (s.length && s.every(i => sol.includes(i)) && s.length < sol.length) return 'se-deja-tramos';
  return 'otro-error';
}

// --- Ej. 2: máximos y mínimos ------------------------------------------------------------------

export const CTX2 = ['temperatura', 'temperatura', 'temperatura', 'temperatura', 'cohete'];
export const ERRORES2 = ['confunde-maximo-y-minimo', 'punto-fuera-de-la-grafica'];

/** Los puntos extremos exactos del caso: { maximo: [x, y], minimo: [x, y] | null }. */
export function extremosDe(caso) {
  if (caso.funcion) return { maximo: G.vertice(caso.funcion).map(Q), minimo: null };
  const e = G.extremos(caso.grafica);
  const punto = a => (a && a.en.length === 1 && a.intervalos.length === 0 ? [Q(a.en[0]), Q(a.valor)] : null);
  return { maximo: punto(e.maximoAbsoluto), minimo: punto(e.minimoAbsoluto) };
}
export const solucion2 = it => extremosDe(it.caso)[it.pide];
const enLaGrafica = (caso, [x, y]) => {
  const v = caso.funcion ? G.valor(caso.funcion, x) : G.valorEn(caso.grafica, x);
  return v !== null && igual(v, y);
};

export function generar2Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX2);
    const caso = G.generarGrafica(ctx, rng);
    if (caso.grafica && !G.esLegible(caso.grafica)) continue;
    const e = extremosDe(caso);
    const pide = ctx === 'temperatura' ? rng.elegir(['maximo', 'minimo']) : 'maximo';
    if (!e[pide] || (ctx === 'temperatura' && !e.maximo) || !enCruce(caso, e[pide])) continue;
    if (e.minimo && !enCruce(caso, e.minimo)) continue;
    return { ej: 2, ctx, caso, nombre: rng.elegir(G.NOMBRES), pide };
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `p`: el punto marcado. */
export function error2(it, p) {
  const s = solucion2(it);
  if (igual(p[0], s[0]) && igual(p[1], s[1])) return null;
  const e = extremosDe(it.caso);
  const otro = e[it.pide === 'maximo' ? 'minimo' : 'maximo'];
  if (otro && igual(p[0], otro[0]) && igual(p[1], otro[1])) return 'confunde-maximo-y-minimo';
  if (!enLaGrafica(it.caso, p)) return 'punto-fuera-de-la-grafica';
  return 'otro-error';
}

// --- Ej. 3: asociar gráfica y situación --------------------------------------------------------------

// Una «fase» es un tramo: '+' sube, '0' horizontal, '-' baja. Cada contexto tiene su ventana fija (las cuatro gráficas de un
// ítem se dibujan en los mismos ejes) y sus cotas son las de graficas.js: `dentroDeCota` las comprueba en el test.
export const CTX3 = ['paseo', 'bici'];
const VENTANA3 = {
  paseo: { x: [0, 150, 10], y: [0, 6, [1, 2]] },
  bici: { x: [0, 120, 10], y: [0, 24, 2] },
};
const eje3 = ([min, max, paso]) => ({ min: Q(min), max: Q(max), paso: Array.isArray(paso) ? Q(paso[0]).dividir(Q(paso[1])) : Q(paso) });
export const ventana3 = ctx => ({ x: eje3(VENTANA3[ctx].x), y: eje3(VENTANA3[ctx].y) });

/** Celdas del paseo (10 min × 0,5 km) o de la bici (10 min × 2 km): los vértices [t, y], o null si no sale. */
function trazar(ctx, perfil, rng) {
  const v = [[0, 0]];
  let t = 0, y = 0;
  for (let i = 0; i < perfil.length; i++) {
    const f = perfil[i], ultima = i === perfil.length - 1;
    if (f === '0') t += rng.entero(1, ctx === 'paseo' ? 3 : 2);
    else if (f === '+') {
      const k = rng.entero(1, 3), j = rng.entero(k, 2 * k);   // paseo: 3j/k km/h; bici: 12j/k km/h; los dos, k ≤ j ≤ 2k
      t += k; y += j;
    } else {
      if (ctx !== 'paseo') return null;
      const j = ultima ? y : (y >= 2 ? rng.entero(1, y - 1) : 0);
      if (j < 1) return null;
      t += rng.entero(Math.ceil(j / 2), j); y -= j;
    }
    v.push([t, y]);
  }
  const techo = ctx === 'paseo' ? 12 : 12, tmax = ctx === 'paseo' ? 15 : 12;
  const alto = Math.max(...v.map(p => p[1]));
  if (t > tmax || alto > techo || (ctx === 'paseo' && alto < 4)) return null;
  return v;
}

/** La gráfica del perfil como caso de graficas.js: { contexto, grafica, ejes }, o null si no sale. */
export function casoDePerfil(ctx, perfil, rng) {
  const v = trazar(ctx, perfil, rng);
  if (!v) return null;
  const w = v.map(([a, b]) => [a * 10, ctx === 'paseo' ? G.exacto(b).dividir(G.exacto(2)) : b * 2]);
  return { contexto: ctx, grafica: G.poligonal(w), ejes: ventana3(ctx) };
}

// Los perfiles posibles de cada contexto: los que se dibujan con las cotas de graficas.js.
function perfilesDe(ctx) {
  if (ctx === 'bici') return ['+', '+0', '+0+', '+0+0', '+0+0+'];
  const lista = [];
  const rec = s => {
    if (s.length >= 2 && s.endsWith('-')) lista.push(s);
    if (s.length === 5) return;
    for (const f of '+0-') if (f !== s[s.length - 1]) rec(s + f);
  };
  rec('+');
  const rng = crearRng(7);
  return lista.filter(p => Array.from({ length: 300 }).some(() => casoDePerfil('paseo', p, rng)));
}
export const PERFILES = Object.freeze({ paseo: perfilesDe('paseo'), bici: perfilesDe('bici') });

/** ¿En qué se parece el perfil elegido al bueno? El error con nombre. */
export function errorDePerfil(bueno, elegido) {
  if (bueno === elegido) return null;
  const orden = s => [...s].sort().join('');
  if (orden(bueno) === orden(elegido)) return 'orden-de-las-fases';
  if (elegido.length < bueno.length) return 'fase-de-menos';
  if (elegido.length > bueno.length) return 'fase-de-mas';
  return 'fase-cambiada';
}

export function generar3Bruto(rng) {
  const ctx = rng.elegir(CTX3);
  const perfiles = rng.barajar(PERFILES[ctx]).slice(0, 4);
  const opciones = perfiles.map(perfil => {
    for (let i = 0; i < 500; i++) {
      const caso = casoDePerfil(ctx, perfil, rng);
      if (caso) return { perfil, caso };
    }
    throw new Error(`No sale la gráfica del perfil ${perfil}`);
  });
  const correcta = rng.entero(0, 3);
  return { ej: 3, ctx, nombre: rng.elegir(G.NOMBRES), modo: rng.elegir(['a-grafica', 'a-situacion']), opciones, correcta, perfil: opciones[correcta].perfil };
}
export const generar3 = sinReservados(3, generar3Bruto);
export const error3 = (it, i) => (i === it.correcta ? null : errorDePerfil(it.perfil, it.opciones[i].perfil));

// --- Ej. 4: conclusiones de una carrera -------------------------------------------------------------

export const MODOS4 = ['quien', 'cuanto', 'antes'];
export const ERRORES4 = ['se-fija-en-el-principio', 'cuadros-sin-escala', 'lee-el-otro-eje', 'tiempo-del-otro', 'suma-en-vez-de-resta', 'tiempo-del-ganador'];

/** Minutos que tarda en llegar cada gráfica (el final de su último tramo). */
export const tiempos = caso => caso.graficas.map(g => Q(g.tramos[g.tramos.length - 1].a[0]));
export const ganador = caso => { const [a, b] = tiempos(caso); return a.valor() < b.valor() ? 0 : 1; };
export const distancia = caso => Q(caso.graficas[0].tramos[caso.graficas[0].tramos.length - 1].a[1]);

export function generar4Bruto(rng) {
  const caso = G.generarCarrera('bici', rng);
  let n0 = rng.elegir(G.NOMBRES), n1 = rng.elegir(G.NOMBRES);
  while (n1 === n0) n1 = rng.elegir(G.NOMBRES);
  const modo = rng.elegir(MODOS4);
  const quien = modo === 'cuanto' ? rng.entero(0, 1) : ganador(caso);
  const it = { ej: 4, ctx: 'bici', caso, nombres: [n0, n1], modo, quien };
  it.resp = modo === 'quien' ? quien : modo === 'cuanto' ? tiempos(caso)[quien] : Q(tiempos(caso)[1 - quien]).restar(tiempos(caso)[quien]);
  return it;
}
export const generar4 = sinReservados(4, generar4Bruto);

/** Lo que dan los errores típicos de las preguntas con número: [{ id, valor }] (solo los que valen otra cosa que la respuesta). */
export function errores4(it) {
  if (it.modo === 'quien') return [];
  const [ta, tb] = tiempos(it.caso), paso = Q(it.caso.ejes.x.paso), sal = [];
  const mio = tiempos(it.caso)[it.quien];
  if (it.modo === 'cuanto') {
    sal.push({ id: 'cuadros-sin-escala', valor: Q(mio).dividir(paso).simplificar() });
    sal.push({ id: 'lee-el-otro-eje', valor: distancia(it.caso) });
    sal.push({ id: 'tiempo-del-otro', valor: tiempos(it.caso)[1 - it.quien] });
  } else {
    sal.push({ id: 'cuadros-sin-escala', valor: Q(it.resp).dividir(paso).simplificar() });
    sal.push({ id: 'suma-en-vez-de-resta', valor: Q(ta).sumar(tb).simplificar() });
    sal.push({ id: 'tiempo-del-ganador', valor: Q(mio).simplificar() });
  }
  return sal.filter((e, i) => !igual(e.valor, it.resp) && !sal.slice(0, i).some(o => igual(o.valor, e.valor)));
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. Para 'quien', `v` es el índice elegido (0 o 1). */
export function error4(it, v) {
  if (it.modo === 'quien') {
    if (v === it.resp) return null;
    const [a, b] = it.caso.graficas.map(g => Q(G.pendientes(g)[0]).valor());
    return (v === 0 ? a > b : b > a) ? 'se-fija-en-el-principio' : 'otro-error';
  }
  if (igual(v, it.resp)) return null;
  return errores4(it).find(e => igual(e.valor, v))?.id ?? 'otro-error';
}
