// Práctica de 2.º «Gráficos estadísticos» (`2e-graficos`, ficha 48 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-graficos.test.js`. Los datos, las tablas, las figuras en SVG, los
// engaños y los errores típicos salen de `_comun/estadistica.js`; los errores propios de esta práctica están aquí.
//
//   Ej. 1  2E-EST-08  leer un diagrama de barras, un polígono de frecuencias o un diagrama de sectores (un campo)
//   Ej. 2  2E-EST-09  el ángulo de un sector, o los datos de un sector (un campo)
//   Ej. 3  2E-EST-10  leer un histograma: una barra, «o más» o «menos de» (un campo)
//   Ej. 4  2E-EST-11  elegir el gráfico adecuado (o el que no sirve): botones
//   Ej. 5  2E-EST-12  qué hace engañoso un gráfico: botones

import { Fraccion } from '../_comun/fracciones.js';
import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const flo = q => q.num / q.den;
const igual = (a, b) => a.num * b.den === b.num * a.den;
const NBSP = ' ';
export const num = (x, idioma) => E.num(x, idioma);

// --- Errores con nombre ------------------------------------------------------------------

const NOMBRE_G = { barras: P('el diagrama de barras', 'the bar chart'), poligono: P('el polígono de frecuencias', 'the frequency polygon'),
  sectores: P('el diagrama de sectores', 'the pie chart'), histograma: P('el histograma', 'the histogram'), lineas: P('el gráfico de líneas', 'the line graph') };
const nombresGrafico = {};
for (const g of Object.keys(NOMBRE_G)) {
  nombresGrafico[`no-vale-${g}`] = { nombre: P(`Elige ${NOMBRE_G[g].es}, que no sirve aquí`, `Chooses ${NOMBRE_G[g].en}, which does not fit here`) };
  nombresGrafico[`si-vale-${g}`] = { nombre: P(`Dice que ${NOMBRE_G[g].es} no sirve, y sí sirve`, `Says ${NOMBRE_G[g].en} does not fit, but it does`) };
}
const nombresEngano = {};
for (const [id, e] of Object.entries(E.ENGANOS)) {
  nombresEngano[`elige-${id}`] = { nombre: P(`Señala otro engaño: ${e.nombre.es}`, `Points to another trick: ${e.nombre.en}`) };
}
export const ERRORES_PROPIOS = {
  'lee-el-de-al-lado': { nombre: P('Lee la barra, el punto o el sector de al lado', 'Reads the neighbouring bar, point or sector') },
  'dice-el-valor': { nombre: P('Da el valor de la variable en vez de su frecuencia', 'Gives the value of the variable instead of its frequency') },
  'total-de-datos': { nombre: P('Da el total de datos', 'Gives the total number of data') },
  'da-los-datos-no-el-porcentaje': { nombre: P('Da el porcentaje del sector en vez de cuántos datos son', 'Gives the percentage of the sector instead of how many data it is') },
  'solo-una-barra': { nombre: P('Cuenta solo una barra del histograma', 'Counts only one bar of the histogram') },
  'sin-la-barra-del-limite': { nombre: P('No cuenta la barra que empieza en el límite', 'Leaves out the bar that starts at the limit') },
  'con-la-barra-de-mas': { nombre: P('Cuenta también la barra siguiente al límite', 'Also counts the bar after the limit') },
  'barras-en-vez-de-datos': { nombre: P('Cuenta las barras en vez de los datos', 'Counts the bars instead of the data') },
  ...nombresGrafico,
  ...nombresEngano,
};
const USADOS_COMUNES = ['angulo-es-el-porcentaje', 'angulo-es-la-frecuencia', 'angulo-sobre-180', 'angulo-por-numero', 'porcentaje-por-numero'];
export const ERRORES_USADOS = [...Object.keys(ERRORES_PROPIOS), ...USADOS_COMUNES];
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? E.ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Casos reservados -------------------------------------------------------------------

const huellaPares = pares => E.huellaCaso('t', pares.map(p => p.join(':')));
export const clave1 = it => `1|${it.tipo}|${it.ctx}|${it.x}|${huellaPares(it.pares)}`;
export const clave2 = it => `2|${it.tipo}|${it.ctx}|${it.x}|${huellaPares(it.pares)}`;
export const clave3 = it => `3|${it.tipo}|${it.ctx}|${it.i}|${huellaPares(it.pares)}`;
export const clave4 = it => `4|${it.modo}|${it.ctx ?? it.id}|${it.correcta}`;
export const clave5 = it => `5|${it.engano}|${huellaPares(it.pares)}|${it.desde ?? ''}|${(it.porcentajes ?? []).join(',')}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
export const huellaDe = (ejercicio, item) => E.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Lo común ----------------------------------------------------------------------------------------------------

const valorPlano = x => (x instanceof Fraccion ? flo(x) : x);
const paresDe = tabla => tabla.filas.map(r => [valorPlano(r.x), r.f]);
export const tablaDe = it => E.tablaDeFrecuencias(it.pares);
export const nombreDe = (ctx, x, idioma) => E.nombreValor(ctx, typeof x === 'number' ? F(x) : x, idioma);
const nombresCtx = ctx => (E.contexto(ctx).tipo === 'cualitativa' ? E.nombresDe(ctx) : null);
const nsDe = (ctx, lista) => lista.filter(n => n >= E.contexto(ctx).n[0] && n <= E.contexto(ctx).n[1]);

function candidatos(correcta, propios) {
  const out = [];
  for (const [error, valor] of propios) {
    if (valor === null || valor === undefined) continue;
    const v = valor instanceof Fraccion ? valor.simplificar() : F(valor);
    if (igual(v, correcta) || out.some(o => igual(o.valor, v))) continue;
    out.push({ valor: v, error });
  }
  return out;
}
const vecino = (lista, i) => (i + 1 < lista.length ? lista[i + 1] : lista[i - 1]);

// --- Ej. 1: leer barras, polígono o sectores -----------------------------------------------------------------------

export const CTX1_BARRAS = ['hermanos', 'libros', 'mascotas', 'notas', 'dias-deporte', 'personas-en-casa', 'deporte', 'transporte', 'fruta', 'asignatura'];
export const CTX1_POLIGONO = ['hermanos', 'libros', 'mascotas', 'notas', 'dias-deporte', 'personas-en-casa'];
export const CTX1_SECTORES = ['deporte', 'transporte', 'fruta', 'asignatura'];
export const TIPOS1 = ['barras', 'poligono', 'sectores'];

export function generar1Bruto(rng) {
  const tipo = rng.elegir(TIPOS1);
  const ctx = rng.elegir(tipo === 'barras' ? CTX1_BARRAS : tipo === 'poligono' ? CTX1_POLIGONO : CTX1_SECTORES);
  const ns = tipo === 'sectores' ? nsDe(ctx, E.N_EXACTOS) : null;
  for (let i = 0; i < 500; i++) {
    const tabla = E.generarTabla(ctx, rng, {
      ...(ns ? { ns } : {}),
      condicionTabla: t => t.filas.length >= (tipo === 'sectores' ? 3 : 4) && t.filas.length <= (tipo === 'sectores' ? 6 : 8),
    });
    const posibles = tabla.filas.filter(r => r.f >= 1 && r.f < tabla.N);
    if (!posibles.length) continue;
    const it = { ej: 1, tipo, ctx, x: valorPlano(rng.elegir(posibles).x), pares: paresDe(tabla) };
    try { figura1(it, 'es'); } catch { continue; }
    return it;
  }
  throw new Error(`ej. 1: no sale un caso del contexto ${ctx}`);
}
export const generar1 = sinReservados(1, generar1Bruto);

export function figura1(it, idioma) {
  const t = tablaDe(it), c = E.contexto(it.ctx), nombres = nombresCtx(it.ctx);
  const o = { eje: 'f', idioma, nombres, titulo: c.variable, variable: c.variable };
  if (it.tipo === 'barras') return E.diagramaBarras(t, o);
  if (it.tipo === 'poligono') return E.poligonoFrecuencias(t, o);
  return E.diagramaSectores(t, { idioma, nombres, titulo: c.variable, rotulo: 'pct', resaltar: it.x });
}

function solucion1(it) {
  const t = tablaDe(it), r = E.fila(t, it.x);
  return {
    valor: F(r.f), como: 'numero', unidad: null, f: r.f, N: t.N, pct: r.pct, t, r,
    texto: idioma => num(F(r.f), idioma),
    palabras: ['veces', 'times', 'alumnos', 'students', 'datos', 'data', ...(E.contexto(it.ctx).palabras ?? [])],
  };
}
function cands1(it) {
  const s = solucion1(it), t = s.t, i = t.filas.indexOf(s.r);
  const lado = vecino(t.filas, i);
  const propios = it.tipo === 'sectores'
    ? [['lee-el-de-al-lado', F(lado.f)], ['da-los-datos-no-el-porcentaje', s.pct]]
    : [['lee-el-de-al-lado', F(lado.f)], ['total-de-datos', F(s.N)], typeof it.x === 'number' ? ['dice-el-valor', F(it.x)] : null];
  return candidatos(s.valor, propios.filter(Boolean));
}

// --- Ej. 2: el ángulo de un sector ---------------------------------------------------------------------------------

export const CTX2 = ['deporte', 'transporte', 'fruta', 'asignatura'];
export const TIPOS2 = ['angulo', 'datos-angulo', 'datos-pct'];

export function generar2Bruto(rng) {
  const tipo = rng.elegir(TIPOS2);
  const ctx = rng.elegir(CTX2);
  const ns = nsDe(ctx, tipo === 'datos-pct' ? E.N_EXACTOS : E.N_SECTORES);
  for (let i = 0; i < 500; i++) {
    const tabla = E.generarTabla(ctx, rng, { ns, condicionTabla: t => t.filas.length >= 3 && t.filas.length <= 6 });
    const posibles = tabla.filas.filter(r => r.f >= 2 && r.f < tabla.N);
    if (!posibles.length) continue;
    const it = { ej: 2, tipo, ctx, x: valorPlano(rng.elegir(posibles).x), pares: paresDe(tabla) };
    try { if (tipo !== 'angulo') figura2(it, 'es'); } catch { continue; }
    return it;
  }
  throw new Error(`ej. 2: no sale un caso del contexto ${ctx}`);
}
export const generar2 = sinReservados(2, generar2Bruto);

/** Los ítems que piden los datos de un sector llevan el diagrama; el del ángulo, solo la tabla. */
export function figura2(it, idioma) {
  if (it.tipo === 'angulo') return null;
  const t = tablaDe(it), c = E.contexto(it.ctx);
  return E.diagramaSectores(t, { idioma, nombres: nombresCtx(it.ctx), titulo: c.variable, rotulo: it.tipo === 'datos-pct' ? 'pct' : 'angulo', resaltar: it.x });
}

function solucion2(it) {
  const t = tablaDe(it), r = E.fila(t, it.x), N = t.N;
  const angulo = F(r.f, N).multiplicar(F(360)).simplificar();
  const palabras = ['datos', 'data', 'alumnos', 'students'];
  if (it.tipo === 'angulo') {
    return { valor: angulo, como: 'grados', unidad: null, t, r, N, angulo, palabras: [], texto: idioma => `${num(angulo, idioma)}°` };
  }
  return { valor: F(r.f), como: 'numero', unidad: null, t, r, N, angulo, palabras, texto: idioma => num(F(r.f), idioma) };
}
function cands2(it) {
  const s = solucion2(it), { r, N, angulo } = s;
  if (it.tipo === 'angulo') {
    return candidatos(s.valor, [['angulo-es-el-porcentaje', F(r.f, N).multiplicar(F(100))], ['angulo-es-la-frecuencia', F(r.f)], ['angulo-sobre-180', F(r.f, N).multiplicar(F(180))]]);
  }
  if (it.tipo === 'datos-angulo') return candidatos(s.valor, [['angulo-por-numero', angulo]]);
  return candidatos(s.valor, [['porcentaje-por-numero', r.pct]]);
}

// --- Ej. 3: leer un histograma -------------------------------------------------------------------------------------

export const CTX3 = ['estatura', 'salto', 'carrera-100m', 'mochila', 'minutos', 'temperatura', 'sueno'];
export const TIPOS3 = ['barra', 'desde', 'hasta'];

export function generar3Bruto(rng) {
  const tipo = rng.elegir(TIPOS3);
  for (let i = 0; i < 500; i++) {
    const ctx = rng.elegir(CTX3);
    let tabla;
    try { tabla = E.generarTabla(ctx, rng, { condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 8 }); } catch { continue; }
    const k = tabla.filas.length;
    const indices = tipo === 'barra' ? tabla.filas.map((r, j) => j).filter(j => tabla.filas[j].f >= 1)
      : tipo === 'desde' ? Array.from({ length: k - 2 }, (_, j) => j + 1) : Array.from({ length: k - 2 }, (_, j) => j + 1);
    if (!indices.length) continue;
    const j = rng.elegir(indices);
    const pares = tabla.filas.map(r => [flo(r.intervalo[0]), flo(r.intervalo[1]), r.f]);
    const it = { ej: 3, tipo, ctx, i: j, pares };
    const s = solucion3(it);
    if (tipo !== 'barra' && (flo(s.valor) >= tabla.N || flo(s.valor) < 2)) continue;
    try { figura3(it, 'es'); } catch { continue; }
    return it;
  }
  throw new Error('ej. 3: no sale ningún caso');
}
export const generar3 = sinReservados(3, generar3Bruto);
export const tabla3 = it => E.tablaDeIntervalos(it.pares);

export function figura3(it, idioma) {
  const c = E.contexto(it.ctx);
  return E.histograma(tabla3(it), { eje: 'f', idioma, titulo: c.variable, variable: c.variable });
}

function solucion3(it) {
  const t = tabla3(it), N = t.N, fs = t.filas.map(r => r.f), j = it.i;
  const suma = (a, b) => fs.slice(a, b).reduce((x, y) => x + y, 0);
  const n = it.tipo === 'barra' ? fs[j] : it.tipo === 'desde' ? suma(j, fs.length) : suma(0, j + 1);
  const [a, b] = it.pares[j];
  return { valor: F(n), como: 'numero', unidad: null, t, N, fs, a, b, texto: idioma => num(F(n), idioma), palabras: ['datos', 'data', 'alumnos', 'students'] };
}
function cands3(it) {
  const s = solucion3(it), { fs, N } = s, j = it.i;
  const suma = (a, b) => fs.slice(a, b).reduce((x, y) => x + y, 0);
  if (it.tipo === 'barra') return candidatos(s.valor, [['lee-el-de-al-lado', F(vecino(fs, j))], ['total-de-datos', F(N)]]);
  if (it.tipo === 'desde') {
    return candidatos(s.valor, [['solo-una-barra', F(fs[j])], ['sin-la-barra-del-limite', F(suma(j + 1, fs.length))], ['barras-en-vez-de-datos', F(fs.length - j)], ['total-de-datos', F(N)]]);
  }
  return candidatos(s.valor, [['solo-una-barra', F(fs[j])], ['con-la-barra-de-mas', F(suma(0, j + 2))], ['barras-en-vez-de-datos', F(j + 1)], ['total-de-datos', F(N)]]);
}

// --- Ej. 4: ¿qué gráfico? ------------------------------------------------------------------------------------------

export const CTX4_CUALITATIVAS = ['deporte', 'transporte', 'fruta', 'asignatura'];
export const CTX4_DISCRETAS = ['hermanos', 'libros', 'mascotas', 'notas', 'dias-deporte', 'personas-en-casa'];
export const CTX4_CONTINUAS = ['estatura', 'salto', 'carrera-100m', 'mochila', 'minutos', 'temperatura', 'sueno'];
export const EVOLUCIONES = [
  { id: 'temperatura-meses', frase: P('la temperatura media de una ciudad en cada mes del año', 'the mean temperature of a city in each month of the year') },
  { id: 'peso-bebe', frase: P('el peso de un bebé en cada revisión mensual del primer año', 'the weight of a baby at each monthly check-up in its first year') },
  { id: 'visitas-dia', frase: P('las visitas a una página web en cada hora de un día', 'the visits to a web page at each hour of a day') },
  { id: 'altura-planta', frase: P('la altura de una planta medida cada semana durante un trimestre', 'the height of a plant measured every week for three months') },
  { id: 'saldo-hucha', frase: P('el dinero de una hucha al final de cada semana del curso', 'the money in a piggy bank at the end of each week of the school year') },
  { id: 'llegadas-turistas', frase: P('los turistas que llegan a una ciudad en cada mes del año', 'the tourists arriving in a city in each month of the year') },
];
export const MODOS4 = ['sirve', 'no-sirve', 'evolucion'];

export function generar4Bruto(rng) {
  const modo = rng.elegir(MODOS4);
  if (modo === 'evolucion') {
    const e = rng.elegir(EVOLUCIONES);
    return { ej: 4, modo, id: e.id, correcta: 'lineas', opciones: rng.barajar(['lineas', 'sectores', 'histograma']) };
  }
  if (modo === 'sirve') {
    const ctx = rng.elegir(CTX4_CUALITATIVAS), v = E.graficosQueValen({ tipo: 'cualitativa' });
    const correcta = rng.elegir(v.validos);
    return { ej: 4, modo, ctx, correcta, opciones: rng.barajar([correcta, ...v.noValidos]) };
  }
  const continua = rng.azar() < 0.5;
  const ctx = rng.elegir(continua ? CTX4_CONTINUAS : CTX4_DISCRETAS);
  const v = E.graficosQueValen({ tipo: continua ? 'continua' : 'discreta' });
  const correcta = rng.elegir(v.noValidos);
  return { ej: 4, modo, ctx, correcta, opciones: rng.barajar([correcta, ...v.validos]) };
}
export const generar4 = sinReservados(4, generar4Bruto);
export const evolucion4 = it => EVOLUCIONES.find(e => e.id === it.id);
export const correcta4 = it => it.opciones.indexOf(it.correcta);
export const error4 = (it, i) => {
  const o = it.opciones[i];
  return it.modo === 'no-sirve' ? `si-vale-${o}` : `no-vale-${o}`;
};
export const etiqueta4 = (it, i, idioma) => E.NOMBRES_GRAFICO[it.opciones[i]][idioma];

// --- Ej. 5: gráfico engañoso -----------------------------------------------------------------------------------------

export const ENGANOS_ID = Object.keys(E.ENGANOS);
export const CTX5 = ['hermanos', 'libros', 'mascotas', 'notas', 'dias-deporte', 'deporte', 'transporte', 'fruta', 'asignatura'];

export function generar5Bruto(rng) {
  const engano = rng.elegir(ENGANOS_ID);
  for (let i = 0; i < 800; i++) {
    const ctx = rng.elegir(engano === 'sectores-no-suman-100' ? CTX2 : CTX5);
    const ns = engano === 'sectores-no-suman-100' ? nsDe(ctx, E.N_EXACTOS) : null;
    let tabla;
    try {
      tabla = E.generarTabla(ctx, rng, {
        ...(ns ? { ns } : {}),
        condicionTabla: t => t.filas.length >= 4 && t.filas.length <= 6 && (engano !== 'eje-no-empieza-en-0' || Math.min(...t.filas.map(r => r.f)) >= 4),
      });
    } catch { continue; }
    const it = { ej: 5, ctx, engano, pares: paresDe(tabla), opciones: [] };
    const fs = tabla.filas.map(r => r.f);
    if (engano === 'eje-no-empieza-en-0') it.desde = Math.min(...fs) - rng.entero(0, 2);
    if (engano === 'sectores-no-suman-100') {
      const k = rng.entero(0, tabla.filas.length - 1), delta = rng.elegir([-10, -5, 5, 10, 15]);
      const pcts = tabla.filas.map(r => flo(r.pct));
      if (pcts[k] + delta <= 0) continue;
      pcts[k] += delta;
      it.porcentajes = pcts;
    }
    if (engano === 'escala-irregular') {
      const marcas = [...new Set([0, ...fs])].sort((a, b) => a - b);
      if (marcas.length < 4) continue;
      it.marcas = marcas;
    }
    if (engano === 'barras-de-distinto-ancho') {
      it.anchos = tabla.filas.map(() => rng.elegir([1, 1, 1.5, 2])).map((a, j, xs) => (j === 0 && xs.every(v => v === xs[0]) ? 2 : a));
    }
    try {
      const f = figura5(it, 'es');
      const d = E.defectos(f);
      if (d.length !== 1 || d[0] !== engano) continue;
    } catch { continue; }
    it.opciones = rng.barajar([...ENGANOS_ID]);
    return it;
  }
  throw new Error(`ej. 5: no sale un caso del engaño ${engano}`);
}
export const generar5 = sinReservados(5, generar5Bruto);

export function figura5(it, idioma) {
  const t = tablaDe(it), c = E.contexto(it.ctx), nombres = nombresCtx(it.ctx);
  const base = { idioma, nombres, titulo: c.variable, variable: c.variable };
  if (it.engano === 'sectores-no-suman-100') return E.diagramaSectores(t, { ...base, rotulo: 'pct', porcentajes: it.porcentajes, engano: it.engano });
  if (it.engano === 'eje-no-empieza-en-0') return E.diagramaBarras(t, { ...base, desde: it.desde, engano: it.engano });
  if (it.engano === 'escala-irregular') return E.diagramaBarras(t, { ...base, marcasEje: it.marcas, engano: it.engano });
  return E.diagramaBarras(t, { ...base, anchos: it.anchos, engano: it.engano });
}
export const correcta5 = it => it.opciones.indexOf(it.engano);
export const error5 = (it, i) => `elige-${it.opciones[i]}`;
export const etiqueta5 = (it, i, idioma) => E.ENGANOS[it.opciones[i]].nombre[idioma];

// --- Lo que ven los textos y la interfaz ---------------------------------------------------------------------------

const SOLUCIONES = [null, solucion1, solucion2, solucion3];
const CANDIDATOS = [null, cands1, cands2, cands3];
export const solucion = it => (it.ej <= 3 ? SOLUCIONES[it.ej](it) : { texto: idioma => etiqueta(it, correcta(it), idioma) });
export const candidatosDe = it => CANDIDATOS[it.ej](it);
export const correcta = it => (it.ej === 4 ? correcta4(it) : correcta5(it));
export const errorDe = (it, i) => (it.ej === 4 ? error4(it, i) : error5(it, i));
export const etiqueta = (it, i, idioma) => (it.ej === 4 ? etiqueta4(it, i, idioma) : etiqueta5(it, i, idioma));

const mensajeLegible = m => (typeof m === 'string' ? P(m, m) : m);

/** { ok: false, vacio } | { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? (solo ejercicios 1-3) */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const s = solucion(it);
  const r = E.leerNumero(t, { idioma, unidad: s.unidad, palabras: s.palabras });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: mensajeLegible(r.mensaje) };
}

/** Corrige lo escrito: { acierto, error } (error = nombre del error típico, 'otro-error' o null si acierta). */
export function evaluar(it, texto, idioma = 'es') {
  const s = solucion(it);
  const opciones = { idioma, unidad: s.unidad, palabras: s.palabras, como: s.como };
  const r = E.comprobarNumero(texto, s.valor, opciones);
  if (r.ok) return { acierto: true, error: null };
  if (r.error && ERRORES_USADOS.includes(r.error)) return { acierto: false, error: r.error };
  const leido = E.leerNumero(texto, { idioma, unidad: s.unidad, palabras: s.palabras });
  if (leido.ok) {
    const c = candidatosDe(it).find(x => igual(x.valor, leido.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}
