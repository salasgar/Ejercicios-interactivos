// Estadística de 2.º (practicas/_comun/estadistica.js, reparto P2E, tarea 12): casos hechos a mano (los de las
// infografías de 2.º: libros, fruta, notas, minutos, saltos, sectores, estaturas), 3000 casos al azar con semillas
// fijas recalculados por otro camino (coma flotante, recuentos con un Map, la fórmula de CUARTIL.INC), lo que teclea
// el alumno, las figuras (SVG bien formado, rótulos dentro y sin pisarse, 12 px o más a 375 px, texto alternativo
// sin la respuesta, lo que tiene que lanzar, los engaños), la hoja de cálculo, los errores típicos, la huella y los
// contextos con sus cotas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../practicas/_comun/estadistica.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const flo = q => (q instanceof Fraccion ? q.num / q.den : Number(q));
const VECES = 3000;
const cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const eq = (q, x, que = '') => assert.ok(cerca(flo(q), x), `${que}: ${q} ≠ ${x}`);
const sp = s => String(s).replace(/[  ]/g, ' ');
const LIBROS = [2, 1, 0, 3, 2, 1, 1, 4, 0, 2, 2, 1, 3, 1, 0, 2, 1, 2, 3, 1];
const SALTOS = [165, 152, 190, 178, 140, 171, 158, 200, 183];

/** Datos al azar: n de 5 a 40, enteros de 0 a 12 o con un decimal, para el recálculo. */
function datosAlAzar(rng, { decimales = false } = {}) {
  const n = rng.entero(5, 40);
  return Array.from({ length: n }, () => (decimales ? F(rng.entero(100, 250), 10) : F(rng.entero(0, 12))));
}
const ordenFlo = d => d.map(flo).sort((a, b) => a - b);

/** XML bien formado, sin NaN, con viewBox y aria-label; rótulos dentro y sin pisarse; 12 px o más a 375 px. */
function svgBien(r, que) {
  const s = r.svg;
  assert.ok(/^<svg [^>]*viewBox="[-\d. ]+"[^>]*role="img"[^>]*aria-label="[^"]+"/.test(s), `${que}: cabecera`);
  assert.ok(!/NaN|undefined|Infinity|null/.test(s), `${que}: NaN o undefined en el SVG`);
  const pila = [];
  for (const m of s.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(pila.pop(), m[2], `${que}: etiquetas sin cerrar`);
    else pila.push(m[2]);
  }
  assert.equal(pila.length, 0, `${que}: etiquetas sin cerrar`);
  const [x0, y0, W, H] = r.viewBox;
  assert.ok(W <= E.ANCHO + 0.01, `${que}: viewBox de ${W} de ancho`);
  for (const t of r.rotulos) assert.ok(t.x - t.w / 2 >= x0 - 0.5 && t.x + t.w / 2 <= x0 + W + 0.5 && t.y - t.h / 2 >= y0 - 0.5 && t.y + t.h / 2 <= y0 + H + 0.5, `${que}: «${t.texto}» se sale`);
  for (let i = 0; i < r.rotulos.length; i++) for (let j = i + 1; j < r.rotulos.length; j++) {
    const a = r.rotulos[i], b = r.rotulos[j];
    assert.ok(!(Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.5 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 0.5), `${que}: «${a.texto}» y «${b.texto}» se pisan`);
  }
  assert.ok(E.letraPx(r) >= 12 - 1e-9, `${que}: rótulos de ${E.letraPx(r).toFixed(1)} px a 375 px`);
  assert.ok(r.alts.es && r.alts.en, `${que}: sin alt en los dos idiomas`);
}

test('estadística: las tablas de las infografías, a mano', () => {
  const t = E.tablaFrecuencias(LIBROS);
  assert.equal(t.N, 20);
  assert.deepEqual(t.filas.map(r => [flo(r.x), r.f, r.F]), [[0, 3, 3], [1, 7, 10], [2, 6, 16], [3, 3, 19], [4, 1, 20]]);
  assert.deepEqual(t.filas.map(r => flo(r.h)), [0.15, 0.35, 0.3, 0.15, 0.05]);
  assert.deepEqual(t.filas.map(r => flo(r.pct)), [15, 35, 30, 15, 5]);
  assert.ok(E.tablaExacta(t));
  assert.equal(E.acumuladaHasta(t, 2), 16);
  assert.equal(E.acumuladaHasta(t, 2, { estricto: true }), 10);
  assert.deepEqual(E.datosDeTabla(t).map(flo), ordenFlo(LIBROS));
  // La de estaturas en intervalos: [150, 160) tiene el 150, no el 160.
  const est = E.tablaDeIntervalos([[140, 150, 3], [150, 160, 8], [160, 170, 7], [170, 180, 2]]);
  assert.deepEqual(est.filas.map(r => [flo(r.marca), flo(r.pct)]), [[145, 15], [155, 40], [165, 35], [175, 10]]);
  const ti = E.tablaIntervalos([150, 160, 159.9, 149], { inicio: 140, amplitud: 10 });
  assert.deepEqual(ti.filas.map(r => r.f), [1, 2, 1]);
  eq(E.marcaDeClase([150, 160]), 155, 'marca');
  assert.equal(E.acumuladaHasta(est, 160), 11);
  // Cualitativa: sin acumuladas.
  const dep = E.tablaFrecuencias(['futbol', 'tenis', 'futbol', 'natacion']);
  assert.deepEqual(dep.filas.map(r => [r.x, r.f, r.F]), [['futbol', 2, null], ['tenis', 1, null], ['natacion', 1, null]]);
  assert.throws(() => E.acumuladaHasta(dep, 'tenis'), E.ErrorEstadistica);
  // Lo que no cuadra, lanza.
  assert.throws(() => E.tablaDeFrecuencias([[2, 3], [1, 4]]), /menor a mayor/);
  assert.throws(() => E.tablaDeFrecuencias([[1, 3], [1, 4]]), /repetido/);
  assert.throws(() => E.tablaDeIntervalos([[0, 5, 1], [5, 15, 2]]), /amplitud/);
  assert.throws(() => E.tablaDeIntervalos([[0, 5, 1], [6, 11, 2]]), /seguidos/);
  assert.throws(() => E.tablaIntervalos([150, 181], { inicio: 140, amplitud: 10, k: 4 }), /ningún intervalo/);
  assert.throws(() => E.tablaFrecuencias([1, 2], { valores: [1] }), /no está/);
});

test('estadística: las medidas de las infografías, a mano', () => {
  const t = E.tablaFrecuencias(LIBROS);
  eq(E.media(t).valor, 1.6, 'media libros');
  assert.equal(sp(E.media(t).pasos.at(-1).es), 'x̄ = 32 : 20 = 1,6');
  assert.equal(sp(E.media(t).pasos.at(-1).en), 'x̄ = 32 : 20 = 1.6');
  eq(E.mediana(t).valor, 1.5, 'mediana libros');
  assert.deepEqual(E.mediana(t).posiciones, [10, 11]);
  assert.deepEqual(E.moda(t).valores.map(flo), [1]);
  eq(E.media([2, 5, 3, 6, 4]).valor, 4, 'fruta');
  eq(E.mediana([6, 9, 4, 8, 5, 7, 7]).valor, 7, 'notas');
  eq(E.mediana([3, 6, 2, 5, 1, 4]).valor, 3.5, 'deporte');
  assert.deepEqual(E.moda([6, 9, 4, 8, 5, 7, 7]).valores.map(flo), [7]);
  const min = [5, 8, 8, 9, 50];
  eq(E.media(min).valor, 16, 'minutos'); eq(E.mediana(min).valor, 8, 'minutos'); assert.deepEqual(E.moda(min).valores.map(flo), [8]);
  assert.deepEqual(E.datoAtipico(min).map(flo), [50]);
  assert.deepEqual(E.medidaRepresentativa(min), { validas: ['mediana', 'moda'], noValidas: ['media'], atipicos: [F(50)], motivo: 'atipico' });
  assert.deepEqual(E.medidaRepresentativa(['futbol', 'tenis', 'futbol']).validas, ['moda']);
  assert.equal(E.medidaRepresentativa([1, 2, 3, 4, 5]), null);
  // Moda con empate y moda dudosa (todas igual de repetidas).
  assert.deepEqual(E.moda([1, 1, 2, 2, 3]).valores.map(flo), [1, 2]);
  assert.equal(E.moda([1, 1, 2, 2, 3]).unica, false);
  assert.equal(E.moda([1, 2, 3]).dudosa, true);
  eq(E.rango([165, 152, 190]).valor, 38, 'rango');
  // Media en intervalos, con las marcas; la mediana agrupada no es de 2.º.
  const est = E.tablaDeIntervalos([[140, 150, 3], [150, 160, 8], [160, 170, 7], [170, 180, 2]]);
  eq(E.media(est).valor, (145 * 3 + 155 * 8 + 165 * 7 + 175 * 2) / 20, 'media agrupada');
  assert.deepEqual(E.moda(est).intervalo.map(flo), [150, 160]);
  assert.throws(() => E.mediana(est), E.ErrorEstadistica);
  assert.throws(() => E.media(['futbol']), /solo tiene moda/);
  // El dato que falta y la media al añadir o quitar.
  eq(E.datoQueFalta([4, 6, null, 8], 6).valor, 6, 'falta');
  eq(E.datoQueFalta([7, null, 5], F(13, 2)).valor, 7.5, 'falta');
  assert.equal(E.mediaCon([2, 5, 3, 6, 4], { anadir: [10] }).cambio, 'sube');
  assert.equal(E.mediaCon([2, 5, 3, 6, 4], { anadir: [4] }).cambio, 'igual');
  assert.equal(E.mediaCon([2, 5, 3, 6, 4], { quitar: [6] }).cambio, 'baja');
  assert.throws(() => E.mediaCon([1, 2], { quitar: [7] }), E.ErrorEstadistica);
});

test('estadística: cuartiles con la regla de la infografía (y las otras reglas, aparte)', () => {
  const c = E.cuartiles(SALTOS);
  assert.deepEqual([c.q1, c.q2, c.q3].map(flo), [158, 171, 183]);
  assert.deepEqual(c.posiciones.map(flo), [3, 5, 7]);
  assert.equal(c.sencillos, true);
  assert.equal(sp(c.pasos[2].es), 'Q1: posición 1 + 2 = 3 → Q1 = 158');
  // La infografía: «algunas calculadoras dan 155 y 186,5».
  const o = E.cuartilesOtrasReglas(SALTOS);
  assert.deepEqual(o.mitades.map(flo), [155, 186.5]);
  assert.equal(E.cuartilSinDudas(SALTOS, 1), false);
  assert.equal(E.cuartilSinDudas(SALTOS, 2), true);
  // n = 7: posiciones 2,5 y 5,5 (media de los dos de al lado); n = 8: 2,75 (interpolando, como CUARTIL).
  const c7 = E.cuartiles([1, 3, 5, 7, 9, 11, 13]);
  assert.deepEqual([c7.q1, c7.q3].map(flo), [4, 10]);
  assert.equal(c7.sencillos, true);
  const c8 = E.cuartiles([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual([c8.q1, c8.q2, c8.q3].map(flo), [2.75, 4.5, 6.25]);
  assert.equal(c8.sencillos, false);
  assert.throws(() => E.cuartiles([1, 2, 3]), E.ErrorEstadistica);
  // Datos con empates en el sitio de los cuartiles: todas las reglas dan lo mismo.
  const emp = [2, 3, 3, 3, 5, 7, 7, 7, 9];
  assert.ok(E.cuartilSinDudas(emp, 1) && E.cuartilSinDudas(emp, 3));
});

test('estadística: 3000 al azar, tablas y medidas = recuento y coma flotante', () => {
  const rng = crearRng(12);
  for (let i = 0; i < VECES; i++) {
    const d = datosAlAzar(rng, { decimales: i % 3 === 0 });
    const n = d.length, o = ordenFlo(d);
    const cuenta = new Map();
    for (const x of d) cuenta.set(flo(x), (cuenta.get(flo(x)) ?? 0) + 1);
    const t = E.tablaFrecuencias(d);
    assert.equal(t.N, n);
    assert.equal(t.filas.length, cuenta.size);
    let acum = 0;
    for (const r of t.filas) {
      acum += cuenta.get(flo(r.x));
      assert.equal(r.f, cuenta.get(flo(r.x)));
      eq(r.h, r.f / n, 'h'); eq(r.pct, (100 * r.f) / n, '%'); assert.equal(r.F, acum); eq(r.H, acum / n, 'H');
    }
    eq(t.filas.reduce((s, r) => s.sumar(r.h), F(0)), 1, 'Σh');
    const m = o.reduce((s, x) => s + x, 0) / n;
    eq(E.media(d).valor, m, 'media'); eq(E.media(t).valor, m, 'media de la tabla');
    const me = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2;
    eq(E.mediana(d).valor, me, 'mediana'); eq(E.mediana(t).valor, me, 'mediana de la tabla');
    const max = Math.max(...cuenta.values());
    assert.deepEqual(E.moda(d).valores.map(flo).sort((a, b) => a - b), [...cuenta].filter(([, f]) => f === max).map(([x]) => x).sort((a, b) => a - b));
    eq(E.rango(d).valor, o[n - 1] - o[0], 'rango');
    // CUARTIL.INC: posición (n − 1)·k/4 contando desde 0, interpolando.
    const q = k => { const p = ((n - 1) * k) / 4, j = Math.floor(p); return j + 1 < n ? o[j] + (p - j) * (o[j + 1] - o[j]) : o[j]; };
    const c = E.cuartiles(d);
    eq(c.q1, q(1), 'Q1'); eq(c.q2, q(2), 'Q2'); eq(c.q3, q(3), 'Q3'); eq(c.q2, me, 'Q2 = Me');
    assert.equal(c.sencillos, n % 2 === 1);
    // Las mitades, por otro camino.
    const h = Math.floor(n / 2), med = a => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
    const ot = E.cuartilesOtrasReglas(d);
    eq(ot.mitades[0], med(o.slice(0, h)), 'mitades Q1'); eq(ot.mitades[1], med(o.slice(n - h)), 'mitades Q3');
    assert.equal(E.cuartilSinDudas(d, 1), Object.values(ot).every(p => cerca(flo(p[0]), q(1))));
    // El dato que falta: quitar uno y recuperarlo con la media.
    const k = rng.entero(0, n - 1), conHueco = d.map((x, j) => (j === k ? null : x));
    eq(E.datoQueFalta(conHueco, E.media(d).valor).valor, flo(d[k]), 'dato que falta');
    // Intervalos: cada dato en uno y solo uno.
    const ti = E.tablaIntervalos(d, { inicio: Math.floor(o[0]), amplitud: 2 });
    assert.equal(ti.filas.reduce((s, r) => s + r.f, 0), n);
    for (const r of ti.filas) assert.equal(r.f, o.filter(x => x >= flo(r.intervalo[0]) && x < flo(r.intervalo[1])).length);
  }
});

test('estadística: lo que teclea el alumno', () => {
  const ok = (t, c, o) => assert.equal(E.comprobarNumero(t, c, o).ok, true, `«${t}» tendría que valer`);
  const no = (t, c, o, error = null) => { const r = E.comprobarNumero(t, c, o); assert.equal(r.ok, false, `«${t}» no tendría que valer`); if (error) assert.equal(r.error, error); };
  for (const t of ['1,6', '1.6', '8/5', '1,60', ' 1,6 ']) ok(t, F(8, 5));
  no('1,5', F(8, 5)); no('16 %', F(8, 5));
  for (const t of ['0,35', '0.35', '7/20', '35 %', '35%']) ok(t, F(7, 20), { como: 'relativa' });
  no('35', F(7, 20), { como: 'relativa' }, 'porcentaje-por-relativa');
  for (const t of ['35', '35 %', '35%']) ok(t, 35, { como: 'porcentaje' });
  no('0,35', 35, { como: 'porcentaje' }, 'relativa-por-porcentaje');
  for (const t of ['144', '144°', '144 º', '144 grados', '144 degrees']) ok(t, 144, { como: 'grados' });
  no('144°', 144);
  for (const t of ['158', '158 cm', '158cm']) ok(t, 158, { unidad: 'cm' });
  no('158 m', 158, { unidad: 'cm' });
  for (const t of ['4', '4 libros', '4 books']) ok(t, 4, { palabras: ['libros', 'books'] });
  ok('25 °C', 25, { unidad: '°C' });
  ok('25°', 25, { unidad: '°C' });
  const r = E.leerNumero('2 + 3');
  assert.equal(r.ok, false);
  assert.equal(E.leerNumero('').motivo, 'vacio');
  assert.equal(E.leerNumero('hola').ok, false);
});

test('estadística: figuras de las infografías (SVG, rótulos, 375 px, alt sin la respuesta)', () => {
  const t = E.tablaFrecuencias(LIBROS);
  const barras = E.diagramaBarras(t, { variable: { es: 'libros', en: 'books' }, oculto: ['7 ', '6 '] });
  svgBien(barras, 'barras');
  assert.deepEqual(barras.datos.valores.map(v => flo(v.v)), [3, 7, 6, 3, 1]);
  assert.equal(flo(barras.datos.paso), 1);
  assert.deepEqual(E.defectos(barras), []);
  svgBien(E.diagramaBarras(t, { eje: 'pct', valores: true, titulo: { es: 'Libros leídos', en: 'Books read' }, idioma: 'en' }), 'barras %');
  svgBien(E.poligonoFrecuencias(t), 'polígono');
  assert.throws(() => E.poligonoFrecuencias(t, { cerrar: true }), /agrupados/);
  assert.equal(flo(E.diagramaBarras(t, { eje: 'pct' }).datos.paso), 5, 'el % de 5 en 5');
  svgBien(E.poligonoFrecuencias(t, { acumulado: true }), 'polígono acumulado');
  const est = E.tablaDeIntervalos([[140, 150, 3], [150, 160, 8], [160, 170, 7], [170, 180, 2]]);
  const h = E.histograma(est, { variable: { es: 'estatura (cm)', en: 'height (cm)' } });
  svgBien(h, 'histograma');
  svgBien(E.histograma(est, { poligono: true, resaltar: [150, 160] }), 'histograma con polígono');
  svgBien(E.poligonoFrecuencias(est), 'polígono de intervalos');
  svgBien(E.poligonoFrecuencias(est, { cerrar: true }), 'polígono cerrado');
  assert.deepEqual(E.nombreVariable('estatura'), { es: 'estatura (cm)', en: 'height (cm)' });
  // Sectores de la infografía: 40 %, 25 %, 20 % y 15 % = 144°, 90°, 72° y 54°.
  const dep = E.tablaDeFrecuencias([['futbol', 8], ['baloncesto', 5], ['natacion', 4], ['tenis', 3]]);
  assert.deepEqual(E.angulosSectores(dep).map(a => flo(a.angulo)), [144, 90, 72, 54]);
  assert.equal(sp(E.angulosSectores(dep)[0].pasos[1].es), 'ángulo = 0,4 · 360° = 144°');
  const nombres = E.nombresDe('deporte');
  for (const rotulo of ['pct', 'angulo', 'f', 'ninguno']) for (const idioma of ['es', 'en']) svgBien(E.diagramaSectores(dep, { nombres, rotulo, idioma }), `sectores ${rotulo} ${idioma}`);
  const s = E.diagramaSectores(dep, { nombres, rotulo: 'angulo', oculto: ['144', '90°'] });
  assert.deepEqual(E.defectos(s), []);
  // El alt no dice los valores: con `oculto` lanza si los dijera.
  assert.throws(() => E.diagramaBarras(t, { oculto: ['barras'] }), /texto alternativo/);
  // Valores que no se leen exactos en ninguna cuadrícula, lanzan.
  assert.throws(() => E.diagramaBarras(E.tablaDeFrecuencias([[1, 13], [2, 97]])), /cuadrícula/);
  assert.throws(() => E.diagramaBarras(est), /histograma/);
  assert.throws(() => E.histograma(t), /intervalos/);
  assert.throws(() => E.poligonoFrecuencias(dep), /cuantitativas/);
  // Sectores que no salen con un decimal (N = 7) no se rotulan con el %.
  assert.throws(() => E.diagramaSectores(E.tablaDeFrecuencias([['a', 1], ['b', 6]]), { rotulo: 'pct' }), /cifra decimal/);
});

test('estadística: engaños controlados (cada figura engañosa tiene exactamente el suyo)', () => {
  const votos = E.tablaDeFrecuencias([['A', 52], ['B', 48]]);
  // Sin pedirlo, no se dibuja un engaño.
  assert.throws(() => E.diagramaBarras(votos, { desde: 46 }), /a propósito/);
  assert.throws(() => E.diagramaBarras(votos, { anchos: [1, 2] }), /engaño/);
  assert.throws(() => E.diagramaBarras(votos, { marcasEje: [0, 48, 52] }), /engaño/);
  assert.throws(() => E.diagramaSectores(votos, { porcentajes: [60, 50] }), /engaño/);
  assert.throws(() => E.diagramaSectores(votos, { porcentajes: [52, 48], engano: 'sectores-no-suman-100' }), /suman 100/);
  const casos = [
    ['eje-no-empieza-en-0', E.diagramaBarras(votos, { desde: 46, paso: 2, engano: 'eje-no-empieza-en-0' })],
    ['escala-irregular', E.diagramaBarras(votos, { marcasEje: [0, 10, 48, 50, 52], engano: 'escala-irregular' })],
    ['barras-de-distinto-ancho', E.diagramaBarras(E.tablaDeFrecuencias([['A', 15], ['B', 12]]), { anchos: [3, 1], engano: 'barras-de-distinto-ancho' })],
    ['sectores-no-suman-100', E.diagramaSectores(E.tablaDeFrecuencias([['futbol', 8], ['baloncesto', 5], ['natacion', 4], ['tenis', 3]]), { porcentajes: [50, 30, 25, 15], engano: 'sectores-no-suman-100', nombres: E.nombresDe('deporte') })],
  ];
  for (const [id, fig] of casos) {
    svgBien(fig, id);
    assert.deepEqual(E.defectos(fig), [id], id);
    assert.equal(fig.engano, id);
    assert.ok(E.ENGANOS[id].nombre.es && E.ENGANOS[id].nombre.en);
  }
  assert.equal(Object.keys(E.ENGANOS).length, casos.length);
  // ¿Qué gráfico? Nunca un mismo gráfico en dos listas; los distractores salen de noValidos.
  for (const caso of [{ tipo: 'cualitativa' }, { tipo: 'cualitativa', objetivo: 'partes-del-todo' }, { tipo: 'discreta' }, { tipo: 'continua' }, { tipo: 'discreta', agrupada: true }, { tipo: 'continua', objetivo: 'evolucion' }]) {
    const g = E.graficosQueValen(caso);
    const todos = [...g.validos, ...g.dudosos, ...g.noValidos];
    assert.equal(new Set(todos).size, todos.length, JSON.stringify(caso));
    for (const k of todos) assert.ok(E.NOMBRES_GRAFICO[k]);
    assert.ok(g.validos.length >= 1 && g.noValidos.length >= 1);
  }
  assert.ok(E.graficosQueValen({ tipo: 'continua' }).noValidos.includes('barras'));
  assert.ok(E.graficosQueValen({ tipo: 'cualitativa' }).noValidos.includes('histograma'));
});

test('estadística: 200 figuras al azar por contexto (se leen exactas y caben)', () => {
  const rng = crearRng(1212);
  for (const ctx of E.CONTEXTOS) for (let i = 0; i < 200; i++) {
    const t = E.generarTabla(ctx, rng);
    const idioma = i % 2 ? 'en' : 'es', nombres = E.nombresDe(ctx), variable = ctx.variable;
    const valores = t.filas.map(r => r.f);
    if (t.tipo === 'intervalos') {
      const h = E.histograma(t, { idioma, variable, poligono: i % 3 === 0 });
      svgBien(h, `${ctx.id} histograma`);
      assert.deepEqual(h.datos.valores.map(v => flo(v.v)), valores);
      assert.ok(valores.every(v => cerca(v % flo(h.datos.paso), 0)), `${ctx.id}: valores fuera de la cuadrícula`);
    } else {
      const b = E.diagramaBarras(t, { idioma, nombres, variable });
      svgBien(b, `${ctx.id} barras`);
      assert.deepEqual(b.datos.valores.map(v => flo(v.v)), valores);
      assert.ok(valores.every(v => cerca(v % flo(b.datos.paso), 0)));
      if (t.tipo === 'discreta') svgBien(E.poligonoFrecuencias(t, { idioma, variable }), `${ctx.id} polígono`);
      if (t.tipo === 'cualitativa') {
        const s = E.diagramaSectores(t, { idioma, nombres, rotulo: E.N_SECTORES.includes(t.N) ? 'angulo' : 'f' });
        svgBien(s, `${ctx.id} sectores`);
        eq(s.datos.sectores.reduce((a, x) => a + flo(x.angulo), 0), 360, 'sectores');
      }
    }
  }
});

test('estadística: hoja de cálculo (fórmulas = medidas, en los dos idiomas)', () => {
  const h = E.hojaDeDatos([5, 8, 8, 9, 50], { encabezado: { es: 'Minutos', en: 'Minutes' } });
  assert.equal(h.rango, 'A2:A6');
  assert.equal(E.formula('promedio', h.rango, 'es'), '=PROMEDIO(A2:A6)');
  assert.equal(E.formula('promedio', h.rango, 'en'), '=AVERAGE(A2:A6)');
  assert.equal(E.formula('contarSi', h.rango, 'es', 8), '=CONTAR.SI(A2:A6;8)');
  assert.equal(E.formula('contarSi', h.rango, 'en', '>8'), '=COUNTIF(A2:A6,">8")');
  const v = f => flo(E.evaluarFormula(h.celdas, f));
  assert.deepEqual(['=PROMEDIO(A2:A6)', '=AVERAGE(A2:A6)', '=MEDIANA(A2:A6)', '=MODE(A2:A6)', '=CONTAR.SI(A2:A6;8)', '=COUNTIF(A2:A6,">8")', '=CONTAR(A2:A6)', '=SUMA(A2:A6)', '=MAX(A2:A6)', '=MIN(A2:A6)'].map(v), [16, 16, 8, 8, 2, 2, 5, 80, 50, 5]);
  assert.deepEqual([1, 2, 3].map(k => v(`=CUARTIL(A1:I1;${k})`.replace('A1:I1', 'A2:A6'))), [8, 8, 9]);
  // La de la infografía de cuartiles: los saltos en A1:I1, sin ordenar.
  const fila = [SALTOS.map(x => F(x))];
  assert.deepEqual([1, 2, 3].map(k => flo(E.evaluarFormula(fila, `=QUARTILE(A1:I1,${k})`))), [158, 171, 183]);
  const dep = E.hojaDeDatos(['futbol', 'tenis', 'futbol'], { encabezado: 'Deporte' });
  assert.equal(flo(E.evaluarFormula(dep.celdas, '=CONTAR.SI(A2:A4;"fútbol")')), 2);
  assert.throws(() => E.evaluarFormula(h.celdas, '=MODA(A2:A3)'), /ningún valor se repite/);
  assert.throws(() => E.evaluarFormula(h.celdas, 'PROMEDIO(A2:A6)'), E.ErrorEstadistica);
  const fig = E.hojaCalculo({ celdas: h.celdas, formula: '=PROMEDIO(A2:A6)', celda: 'C2', resultado: true });
  svgBien(fig, 'hoja');
  assert.ok(fig.svg.includes('>16<'));
  const sinF = E.hojaCalculo({ celdas: h.celdas, celda: 'C2', oculto: ['PROMEDIO', 'MEDIANA'] });
  svgBien(sinF, 'hoja sin fórmula');
  // 3000 al azar: las fórmulas dan lo mismo que las medidas de la pieza.
  const rng = crearRng(19);
  for (let i = 0; i < VECES; i++) {
    const d = datosAlAzar(rng).slice(0, 30);
    if (d.length < 4) continue;
    const hd = E.hojaDeDatos(d), idioma = i % 2 ? 'en' : 'es';
    const val = fn => E.evaluarFormula(hd.celdas, E.formula(fn, hd.rango, idioma));
    assert.ok(val('promedio').equals(E.media(d).valor));
    assert.ok(val('mediana').equals(E.mediana(d).valor));
    const x = d[rng.entero(0, d.length - 1)];
    assert.equal(flo(E.evaluarFormula(hd.celdas, E.formula('contarSi', hd.rango, idioma, x))), d.filter(y => y.equals(x)).length);
    const mo = E.moda(d);
    if (mo.unica && mo.frecuencia > 1) assert.ok(val('moda').equals(mo.valores[0]));
    if (i < 300) svgBien(E.hojaCalculo({ celdas: hd.celdas, formula: E.formula('promedio', hd.rango, idioma), celda: `${'ABCD'[hd.celdas[0].length]}2`, idioma }), 'hoja al azar');
  }
  for (const p of E.PREGUNTAS_HOJA) assert.ok(E.FUNCIONES_HOJA[p.funcion] && p.texto.es && p.texto.en);
});

test('estadística: errores típicos (otro valor o null) y distractores', () => {
  for (const [id, e] of Object.entries(E.ERRORES_TIPICOS)) assert.ok(e.nombre.es && e.nombre.en && e.ejemplo, id);
  const rng = crearRng(22);
  const usados = new Set();
  const nunca = (id, args, correcta) => {
    const v = E.ERRORES_TIPICOS[id].fn(...args);
    if (v === null) return;
    usados.add(id);
    assert.ok(!(v instanceof Fraccion && correcta instanceof Fraccion ? v.equals(correcta) : v === correcta), `${id} da lo mismo que la buena (${correcta})`);
  };
  for (let i = 0; i < VECES; i++) {
    const d = datosAlAzar(rng), t = E.tablaFrecuencias(d), r = t.filas[rng.entero(0, t.filas.length - 1)];
    for (const id of ['relativa-al-reves', 'absoluta-por-relativa', 'porcentaje-por-relativa']) nunca(id, [r.f, t.N], r.h);
    nunca('relativa-por-porcentaje', [r.f, t.N], r.pct);
    nunca('acumulada-sin-sumar', [t, r.x], F(r.F));
    nunca('hasta-sin-el-valor', [t, r.x], F(r.F));
    nunca('menos-de-con-el-valor', [t, r.x], F(E.acumuladaHasta(t, r.x, { estricto: true })));
    nunca('mas-de-con-la-acumulada', [t, r.x], F(t.N - r.F));
    for (const id of ['angulo-es-el-porcentaje', 'angulo-es-la-frecuencia', 'angulo-sobre-180']) nunca(id, [r.f, t.N], r.h.multiplicar(360).simplificar());
    nunca('porcentaje-por-numero', [r.pct, t.N], F(r.f));
    nunca('angulo-por-numero', [r.h.multiplicar(360).simplificar(), t.N], F(r.f));
    const a = rng.entero(0, 40) * 5, amp = rng.elegir([2, 5, 10]);
    for (const id of ['marca-extremo-inferior', 'marca-extremo-superior', 'marca-es-la-amplitud', 'marca-sin-dividir']) nunca(id, [[a, a + amp]], E.marcaDeClase([a, a + amp]));
    nunca('limite-en-el-de-abajo', [d, [r.x, r.x.sumar(2)]], F(d.filter(x => flo(x) >= flo(r.x) && flo(x) < flo(r.x) + 2).length));
    for (const e of [d, t]) {
      for (const id of ['media-entre-n-menos-1', 'media-entre-n-mas-1', 'media-sin-dividir', 'media-entre-filas', 'media-de-los-valores', 'media-de-las-frecuencias', 'media-sin-frecuencias']) nunca(id, [e], E.media(e).valor);
      for (const id of ['mediana-sin-ordenar', 'mediana-par-el-de-abajo', 'mediana-par-el-de-arriba', 'mediana-es-la-posicion', 'mediana-de-los-valores', 'mediana-es-la-media']) nunca(id, [e], E.mediana(e).valor);
      const mo = E.moda(e);
      if (mo.unica) for (const id of ['moda-es-la-frecuencia', 'moda-mayor-valor']) nunca(id, [e], mo.valores[0]);
    }
    if (d.length >= 4) for (const k of [1, 3]) for (const id of ['cuartil-sin-ordenar', 'cuartil-es-la-posicion', 'cuartil-q1-por-q3', 'cuartil-es-la-mediana']) nunca(id, [d, k], E.cuartiles(d)[`q${k}`]);
    const hueco = d.map((x, j) => (j === 0 ? null : x)), m = E.media(d).valor;
    for (const id of ['falta-es-la-media', 'falta-sin-restar', 'falta-con-n-menos-1']) nunca(id, [hueco, m], d[0]);
    for (const id of ['rango-suma', 'rango-sin-ordenar']) nunca(id, [d], E.rango(d).valor);
    // distractores: nunca la correcta, nunca dos iguales; en cuartiles, nunca el valor de otra regla.
    if (d.length >= 4) {
      const k = rng.elegir([1, 3]), q = E.cuartiles(d)[`q${k}`];
      const ds = E.distractores(['cuartil-sin-ordenar', 'cuartil-es-la-posicion', 'cuartil-q1-por-q3', 'cuartil-es-la-mediana'].map(id => [id, d, k]), q, { cuartil: k, datos: d });
      const otras = Object.values(E.cuartilesOtrasReglas(d)).map(p => p[k === 1 ? 0 : 1]);
      for (const x of ds) { assert.ok(!x.valor.equals(q)); assert.ok(!otras.some(o => o.equals(x.valor)), 'un valor de otra regla como distractor'); }
      assert.equal(new Set(ds.map(x => x.valor.clave())).size, ds.length);
    }
    const ds = E.distractores([['media-entre-n-menos-1', t], ['media-entre-filas', t], ['media-de-los-valores', t], ['media-sin-dividir', t], ['mediana-es-la-media', t]], E.media(t).valor);
    assert.ok(ds.every(x => !x.valor.equals(E.media(t).valor)));
    assert.equal(new Set(ds.map(x => x.valor.clave())).size, ds.length);
  }
  // Todos los errores salen alguna vez (si no, no sirven de nada).
  for (const id of Object.keys(E.ERRORES_TIPICOS)) assert.ok(usados.has(id), `«${id}» no sale nunca`);
  // Los ejemplos de la infografía.
  assert.equal(flo(E.ERRORES_TIPICOS['mediana-sin-ordenar'].fn([6, 9, 4, 8, 5, 7, 7])), 8);
  assert.equal(flo(E.ERRORES_TIPICOS['media-entre-filas'].fn(E.tablaFrecuencias(LIBROS))), 6.4);
  assert.equal(flo(E.ERRORES_TIPICOS['cuartil-sin-ordenar'].fn(SALTOS, 1)), 190);
  assert.equal(flo(E.ERRORES_TIPICOS['cuartil-es-la-posicion'].fn(SALTOS, 1)), 3);
  assert.throws(() => E.distractores([['no-existe']], 1), E.ErrorEstadistica);
});

test('estadística: huella del caso (el orden de los datos no cambia el caso)', () => {
  assert.equal(E.huellaCaso('media', [2, 5, 3, 6, 4]), E.huellaCaso('media', [6, 5, 4, 3, 2]));
  assert.equal(E.huellaCaso('media', [2, 5, 3]), E.huellaCaso('media', ['2', F(5), 3]));
  assert.notEqual(E.huellaCaso('media', [2, 5, 3]), E.huellaCaso('mediana', [2, 5, 3]));
  assert.notEqual(E.huellaCaso('media', [2, 5, 3]), E.huellaCaso('media', [2, 5, 4]));
  assert.equal(E.huellaCaso('falta', { datos: [4, null, 8], media: 6 }), E.huellaCaso('falta', { media: 6, datos: [8, 4, null] }));
  assert.equal(E.huellaCaso('tabla', E.tablaFrecuencias(LIBROS)), E.huellaCaso('tabla', E.tablaFrecuencias([...LIBROS].reverse())));
  assert.equal(E.huellaCaso('moda', ['tenis', 'futbol']), E.huellaCaso('moda', ['futbol', 'tenis']));
});

test('estadística: contextos, 3000 por contexto dentro de su cota (comprobada por otro camino)', () => {
  const rng = crearRng(2027);
  const ids = new Set();
  for (const ctx of E.CONTEXTOS) {
    assert.ok(!ids.has(ctx.id)); ids.add(ctx.id);
    assert.ok(ctx.variable.es && ctx.variable.en && ctx.enunciado.es.includes('{n}') && ctx.enunciado.en.includes('{n}') && ctx.porque, ctx.id);
    assert.ok(ctx.n[0] >= 5 && ctx.n[1] <= 40, `${ctx.id}: n de ${ctx.n}`);
    if (ctx.tipo === 'cualitativa') assert.ok(ctx.categorias.every(c => ctx.nombres[c].es && ctx.nombres[c].en));
    if (ctx.tipo !== 'continua') assert.equal(ctx.pesos.length, ctx.tipo === 'cualitativa' ? ctx.categorias.length : ctx.valores[1] - ctx.valores[0] + 1, ctx.id);
    for (let i = 0; i < VECES; i++) {
      const d = E.generarDatos(ctx, rng);
      assert.ok(E.dentroDeCota(ctx, d), ctx.id);
      // Por otro camino: los números en coma flotante contra la cota escrita.
      assert.ok(d.length >= ctx.n[0] && d.length <= ctx.n[1]);
      for (const x of d) {
        if (ctx.tipo === 'cualitativa') { assert.ok(ctx.categorias.includes(x)); continue; }
        const v = flo(x), [a, b] = ctx.tipo === 'discreta' ? ctx.valores : ctx.cota;
        assert.ok(v >= a && v <= b, `${ctx.id}: ${v} fuera de [${a}, ${b}]`);
        assert.ok(cerca(Math.round(v * 10 ** (ctx.cifras ?? 0)), v * 10 ** (ctx.cifras ?? 0)), `${ctx.id}: ${v} con más cifras`);
      }
      if (i < 300) {
        const t = E.tablaDeContexto(ctx, d);
        assert.equal(t.N, d.length);
        if (t.tipo === 'intervalos') assert.ok(t.filas[0].f > 0, `${ctx.id}: intervalo vacío delante`);
      }
    }
    const nn = ctx.n[0] <= 20 && 20 <= ctx.n[1] ? 20 : ctx.n[0];
    const t = E.generarTabla(ctx, rng, { ns: [nn], condicionTabla: tb => tb.filas.length >= 3 });
    assert.equal(t.N, nn);
    assert.ok(t.filas.length >= 3);
    assert.ok(E.enunciado(ctx, 20, 'es').includes('20') && E.enunciado(ctx, 20, 'en').includes('20'));
  }
  // Cotas rotas a mano: fuera.
  // Discreta: la tabla del contexto lleva también los valores intermedios que no salen (f = 0).
  const hueco = E.tablaDeContexto('hermanos', [0, 0, 1, 1, 1, 4, 2, 0, 1, 2, 1, 0, 4, 1, 0].map(x => F(x)));
  assert.deepEqual(hueco.filas.map(r => [flo(r.x), r.f]), [[0, 5], [1, 6], [2, 2], [3, 0], [4, 2]]);
  assert.ok(!E.afirmaciones(hueco, 'hermanos').some(a => a.texto.es.startsWith('El 0')), 'un 0 % como frase');
  assert.equal(E.dentroDeCota('hermanos', Array(20).fill(F(9))), false);
  assert.equal(E.dentroDeCota('estatura', Array(20).fill(F(210))), false);
  assert.equal(E.dentroDeCota('estatura', Array(20).fill(F(1605, 10))), false);
  assert.equal(E.dentroDeCota('deporte', Array(20).fill('ajedrez')), false);
  assert.equal(E.dentroDeCota('hermanos', Array(3).fill(F(1))), false);
  assert.equal(E.dentroDeCota('temperatura', Array(29).fill(F(20))), false);
  // El atípico de los minutos: uno solo, claro, y la media deja de representar.
  for (let i = 0; i < 300; i++) {
    const d = E.generarDatos('minutos', rng, { conAtipico: true });
    assert.ok(d.length >= 5 && d.length <= 9);
    const at = E.datoAtipico(d);
    assert.equal(at.length, 1);
    assert.ok(flo(at[0]) >= 45 && flo(at[0]) <= 60);
    const m = E.medidaRepresentativa(d);
    assert.deepEqual(m.noValidas, ['media']);
    assert.ok(m.validas.includes('mediana') && !m.validas.includes('media'));
    const o = ordenFlo(d), media = o.reduce((s, x) => s + x, 0) / o.length;
    assert.ok(media > o[Math.floor((o.length - 1) * 3 / 4)], 'la media tendría que quedar por encima de Q3');
  }
  assert.throws(() => E.generarDatos('hermanos', rng, { conAtipico: true }), /atípico/);
  assert.throws(() => E.generarDatos('hermanos', rng, { condicion: () => false, intentos: 10 }), /condición/);
});

test('estadística: variables, estudios y conclusiones', () => {
  const textos = E.VARIABLES.map(v => v.texto.es);
  assert.equal(new Set(textos).size, textos.length);
  for (const v of E.VARIABLES) { assert.ok(E.NOMBRES_TIPO_VARIABLE[v.tipo]); assert.ok(v.texto.en); }
  for (const t of ['cualitativa', 'discreta', 'continua']) assert.ok(E.VARIABLES.filter(v => v.tipo === t).length >= 8, t);
  for (const dud of E.VARIABLES_DUDOSAS) assert.ok(!textos.some(t => t.includes(dud.replace(/^(la|el) /, ''))), `«${dud}» está entre las variables`);
  for (const e of E.ESTUDIOS) for (const k of ['poblacion', 'muestra', 'individuo', 'variable', 'valores']) assert.ok(e[k].es && e[k].en, k);
  // Conclusiones: su verdad, por otro camino; nunca «más de la mitad» con la mitad justa.
  const rng = crearRng(20);
  for (let i = 0; i < VECES; i++) {
    const ctx = rng.elegir(E.CONTEXTOS.filter(c => c.tipo !== 'continua'));
    const t = E.generarTabla(ctx, rng);
    const d = t.tipo === 'discreta' ? E.datosDeTabla(t).map(flo) : null;
    for (const a of E.afirmaciones(t, ctx)) {
      assert.ok(a.texto.es && a.texto.en);
      const [tipo, x] = a.clave.split(':');
      if (tipo === 'mitad') {
        const c = d.filter(v => v >= Number(x.split('/')[0]) / Number(x.split('/')[1] ?? 1)).length;
        assert.notEqual(2 * c, d.length, 'mitad justa');
        assert.equal(a.verdadera, 2 * c > d.length, a.texto.es);
      }
      if (tipo.startsWith('media>')) assert.equal(a.verdadera, d.reduce((s, v) => s + v, 0) / d.length > Number(tipo.slice(6)), a.texto.es);
    }
    const verdaderas = E.afirmaciones(t, ctx).filter(a => a.verdadera).map(a => a.texto.es);
    assert.equal(new Set(verdaderas).size, verdaderas.length);
  }
  const A = E.tablaFrecuencias([1, 2, 3, 4, 5]), B = E.tablaFrecuencias([2, 3, 3, 3, 4]);
  const cmpAB = E.compararGrupos(A, B);
  assert.ok(cmpAB.find(a => a.clave === 'rango:A').verdadera);
  assert.ok(!cmpAB.some(a => a.clave.startsWith('media')), 'con medias iguales no hay frase de medias');
  assert.ok(E.NOMBRES.length >= 10);
});
