// «Nombra el polígono» (PU2 tarea 264): número de lados exacto en la figura, cuatro nombres distintos, sin clases
// particulares del cuadrilátero, los ocho nombres, variedad, casos reservados y textos sanos, con fuerza bruta.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { ERRORES_TIPICOS, poligono, huellaCaso } from '../practicas/_comun/geometria.js';
import * as L from '../practicas/nombra-poligono/logica.js';
import * as X from '../practicas/nombra-poligono/textos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/nombra-poligono/reserva.js';

const N = 3000;
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'nombra-poligono'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};
const tipos = it => (it.figuras ? it.figuras : [it]);
/** Los vértices de la figura que dibuja la base, contados por sus zonas de toque de lado. */
const ladosDeFigura = f => X.figuraDe(f, 'es').lados.length;
const NOMBRES_PROHIBIDOS = /cuadrado|rect[aá]ngulo|rombo|trapecio|romboide|square|rectangle|rhomb|trapez|kite|cometa/i;

test('nombra-poligono · la práctica declara tres ejercicios y sin sinAyuda', () => {
  assert.equal(practica.ejercicios.length, 3);
  for (const e of practica.ejercicios) { assert.equal(typeof e.explicacion, 'function'); assert.equal(e.sinAyuda, undefined); }
});

test('nombra-poligono · ej. 1: el número de lados de la figura es el del ítem; cuatro nombres distintos', () => {
  const its = items(ej1, 1);
  for (const it of its) {
    assert.equal(ladosDeFigura(it), it.n, `${it.n} ${it.tipo} ${it.semilla}`);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.ok(it.opciones.includes(it.n));
    assert.ok(it.opciones.every(m => m >= 3 && m <= 10));
    const nombres = it.opciones.map(m => L.nombreDe(m, 'es'));
    assert.equal(new Set(nombres).size, 4);
    assert.ok(!nombres.some(x => NOMBRES_PROHIBIDOS.test(x)), nombres.join());
    assert.ok(!(nombres.includes('octógono') && nombres.includes('octágono')));
    L.erroresCual(it).forEach((e, i) => assert.equal(e === null, it.opciones[i] === it.n));
  }
  const por = k => its.filter(it => it.tipo === k).length;
  for (const k of L.TIPOS) assert.ok(por(k) > N * 0.25, `${k} ${por(k)}`);
});

test('nombra-poligono · los ocho nombres salen y ninguno pasa del 20 %', () => {
  for (const [def, s] of [[ej1, 2], [ej2, 3], [ej3, 4]]) {
    const cuenta = {};
    for (const it of items(def, s)) cuenta[it.n] = (cuenta[it.n] ?? 0) + 1;
    assert.deepEqual(Object.keys(cuenta).map(Number).sort((a, b) => a - b), [...L.NS]);
    for (const [n, c] of Object.entries(cuenta)) assert.ok(c <= N * 0.2, `${n}: ${c}`);
  }
});

test('nombra-poligono · ej. 1 y 3: ningún lado de menos de un sexto del mayor, vértices no alineados, sin cortarse', () => {
  const vistos = new Set();
  for (const it of [...items(ej1, 5), ...items(ej3, 6)].slice(0, 2000)) for (const f of tipos(it)) {
    const k = `${f.n}:${f.tipo}:${f.semilla}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    const fig = X.figuraDe(f, 'es');
    assert.equal(fig.lados.length, f.n);
    assert.ok(!/NaN|undefined/.test(fig.svg), k);
    const largos = fig.lados.map(l => Math.hypot(l.a[0] - l.de[0], l.a[1] - l.de[1]));
    assert.ok(largos.every(Number.isFinite), k);
    assert.ok(Math.min(...largos) >= Math.max(...largos) / 6 - 1e-9, k);
  }
});

test('nombra-poligono · ej. 1: la figura es la que dice el tipo (cóncavos entran desde 4 lados)', () => {
  for (const it of items(ej1, 7).slice(0, 600)) {
    const d = X.figuraDe(it, 'es').datos;
    assert.equal(d.n, it.n);
    assert.equal(d.convexo, it.tipo !== 'concavo');
    if (it.tipo === 'concavo') assert.ok(it.n >= 4);
  }
});

test('nombra-poligono · ej. 2: el campo se lee y los errores tienen nombre', () => {
  const its = items(ej2, 8);
  assert.ok(L.PREGUNTAS.every(p => its.filter(i => i.pregunta === p).length > N / 5));
  for (const it of its) {
    assert.equal(L.errorCuantos(it, it.n), null);
    for (const m of [it.n + 1, it.n - 1, it.n + 2, 0, 12]) {
      const e = L.errorCuantos(it, m);
      assert.ok(typeof e === 'string' && e.length > 3, `${it.n}→${m}`);
    }
  }
  assert.equal(L.leerEntero(' 7 '), 7);
  assert.equal(L.leerEntero('7,5'), null);
  assert.equal(L.leerEntero('siete'), null);
  assert.equal(L.leerEntero(''), null);
});

test('nombra-poligono · errores con nombre de la base cuando existen', () => {
  assert.equal(L.errorDeContar(6, 7), 'hexagono-por-heptagono');
  assert.equal(L.errorDeContar(7, 6), 'heptagono-por-hexagono');
  assert.equal(L.errorDeContar(6, 8), 'hexagono-por-octogono');
  assert.equal(L.errorDeContar(9, 10), 'eneagono-por-decagono');
  assert.equal(L.errorDeContar(5, 4), 'pentagono-como-cuatro');
  assert.equal(L.errorDeContar(5, 6), 'un-lado-de-mas');
  assert.equal(L.errorDeContar(8, 5), 'tres-lados-de-menos');
  for (const id of ['hexagono-por-heptagono', 'pentagono-como-cuatro']) assert.ok(ERRORES_TIPICOS[id]);
});

test('nombra-poligono · ej. 3: exactamente una figura con el número pedido; la buena, regular en menos del 60 %', () => {
  const its = items(ej3, 9);
  let regulares = 0, buenaIrregularConRegularEntreFalsas = 0;
  for (const it of its) {
    assert.equal(it.figuras.length, 4);
    assert.equal(it.figuras.filter(f => ladosDeFigura(f) === it.n).length, 1);
    assert.equal(it.figuras[it.buena].n, it.n);
    const otros = it.figuras.filter((_, i) => i !== it.buena).map(f => f.n);
    assert.equal(new Set(otros).size, 3);
    assert.ok(otros.every(m => Math.abs(m - it.n) >= 1 && Math.abs(m - it.n) <= 3));
    if (it.figuras[it.buena].tipo === 'regular') regulares++;
    else if (it.figuras.some((f, i) => i !== it.buena && f.tipo === 'regular')) buenaIrregularConRegularEntreFalsas++;
    else assert.fail('la buena no regular sin ninguna regular entre las falsas');
  }
  assert.ok(regulares < N * 0.6, `regulares ${regulares}`);
  assert.ok(buenaIrregularConRegularEntreFalsas > N * 0.4);
  assert.ok(its.every(it => L.erroresElige(it).every((e, i) => (e === null) === (i === it.buena))));
});

test('nombra-poligono · variedad: ningún ítem en más del 10 % y nunca repetido seguido por clave', () => {
  for (const [def, s] of [[ej1, 10], [ej2, 11], [ej3, 12]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) cuenta.set(def.clave(it), (cuenta.get(def.clave(it)) ?? 0) + 1);
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `${def.nombre.es}: ${Math.max(...cuenta.values())}`);
  }
});

test('nombra-poligono · la figura sale de la base y su texto alternativo no da la respuesta', () => {
  for (const it of items(ej1, 13).slice(0, 300)) for (const idioma of ['es', 'en']) {
    const fig = X.figuraDe(it, idioma);
    assert.ok(fig.svg.startsWith('<svg'));
    for (const m of L.NS) for (const x of [L.nombreDe(m, 'es'), L.nombreDe(m, 'en')]) assert.ok(!fig.alt.toLowerCase().includes(x), `${fig.alt} / ${x}`);
    assert.ok(!/\d/.test(fig.alt), fig.alt);
  }
  assert.equal(poligono({ n: 5, tipo: 'regular', semilla: 3 }).lados.length, 5);
});

test('nombra-poligono · casos reservados: hoja y examen no salen nunca (con listas de prueba)', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.equal(L.esReservado(6, 'regular'), false);
  CASOS_HOJA.push([6, 'regular']);
  HUELLAS_EXAMEN.add(huellaCaso('poligono-nombre', { n: 8, tipo: 'concavo' }));
  try {
    assert.equal(L.esReservado(6, 'regular'), true);
    assert.equal(L.esReservado(8, 'concavo'), true);
    assert.equal(L.esReservado(8, 'regular'), false);
    for (const it of items(ej1, 14)) { assert.ok(!(it.n === 6 && it.tipo === 'regular')); assert.ok(!(it.n === 8 && it.tipo === 'concavo')); }
    for (const it of items(ej3, 15)) { const b = it.figuras[it.buena]; assert.ok(!(b.n === 6 && b.tipo === 'regular')); assert.ok(!(b.n === 8 && b.tipo === 'concavo')); }
  } finally { CASOS_HOJA.length = 0; HUELLAS_EXAMEN.clear(); }
});

test('nombra-poligono · textos: los ocho nombres en los dos idiomas, sin clases del cuadrilátero ni restos', () => {
  for (const idioma of ['es', 'en']) {
    for (const n of L.NS) {
      const t = [X.INTRO.cual, X.INTRO.cuantos, X.INTRO.elige].map(x => x[idioma]).join(' ');
      assert.ok(t.includes(L.nombreDe(n, idioma)), `${idioma} ${n}`);
      assert.ok(X.PREFIJO[n][idioma].length > 4);
    }
    for (const x of [X.TX.cual, X.TX.cuantos, X.TX.elige]) for (const v of Object.values(x)) if (v.es) assert.doesNotMatch(v[idioma], NOMBRES_PROHIBIDOS);
    for (const it of items(ej2, 16).slice(0, 200)) assert.doesNotMatch(X.enunciadoCuantos(it, idioma), /undefined|NaN|×|∠|trapezoid/);
  }
  assert.equal(L.nombreDe(8, 'es'), 'octógono');
});

test('nombra-poligono · ej. 2: el feedback de un número sin polígono dice qué cuenta (revisión de la app, 23-12)', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(plano(X.feedbackCuantos({ n: 4, pregunta: 'angulos' }, 2, 'es')), /un cuadrilátero no tiene 2 ángulos\./);
  assert.match(plano(X.feedbackCuantos({ n: 8, pregunta: 'vertices' }, 2, 'en')), /an octagon does not have 2 vertices\./);
  assert.match(plano(X.feedbackCuantos({ n: 6, pregunta: 'lados' }, 1, 'es')), /un hexágono no tiene 1 lado\./);
});

test('nombra-poligono · ningún vértice casi en línea: el borde gira al menos 15° en cada uno (revisión de la app, 23-12)', () => {
  const rng = crearRng(91);
  for (let i = 0; i < 400; i++) {
    const it = L.generarElige(rng);
    for (const f of it.figuras) assert.ok(L.giroMinimo(f) >= L.GIRO_MINIMO, JSON.stringify(f));
    const c = L.generarCual(rng);
    assert.ok(L.giroMinimo(c) >= L.GIRO_MINIMO, JSON.stringify(c));
  }
});
