// Práctica de 2.º «Semejanza y Tales» (ficha 41 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (números normales de JavaScript).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/geometria2.js';
import * as L from '../practicas/2e-semejanza/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-semejanza/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5 } from '../practicas/2e-semejanza/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity/.test(t);
const n = f => Number(f.num) / Number(f.den ?? 1);
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function distractoresLimpios(it, cands, res, error) {
  const vistos = new Set([n(res)]);
  for (const c of cands) {
    assert.ok(!cerca(n(c.valor), n(res)), `un distractor vale lo mismo que la correcta (${c.error})`);
    assert.ok(!vistos.has(n(c.valor)), `distractor repetido (${c.error})`);
    vistos.add(n(c.valor));
    assert.ok(errorValido(c.error), c.error);
    assert.equal(error(it, { ok: true, valor: c.valor }), c.error);
  }
  assert.ok(cands.length > 0, 'ítem sin ningún error con nombre');
  assert.equal(error(it, { ok: true, valor: res }), null);
}

const altOk = it => { const f = figura(it, 'es'), g = figura(it, 'en'); return !f || (limpio(f.alt) && limpio(g.alt)); };

test('ej. 1: la razón sale de lados homólogos por otro camino y el sentido coincide con el enunciado', () => {
  const items = generarN(L.generar1, 11);
  for (const it of items) {
    const o = n(L.ladosOrig(it)[it.j]), c = n(L.ladoCopia(it, it.j));
    assert.ok(cerca(c / o, n(G.exacto(it.k))));
    assert.ok(cerca(n(L.resultado1(it)), it.sentido === 'copia' ? c / o : o / c));
    assert.ok(n(G.exacto(it.k)) >= 0.25 && n(G.exacto(it.k)) <= 4 && !cerca(n(G.exacto(it.k)), 1));
    distractoresLimpios(it, L.cands1(it), L.resultado1(it), L.error1);
    assert.ok(/derecha : izquierda|right : left|izquierda : derecha|left : right/.test(enunciado1(it, 'es') + enunciado1(it, 'en')));
  }
  assert.ok(items.some(it => it.forma === 'triangulo') && items.some(it => it.forma === 'rectangulo'));
  assert.ok(items.some(it => it.sentido === 'copia') && items.some(it => it.sentido === 'original'));
  for (const it of items.slice(0, 300)) assert.ok(altOk(it));
  variedad(items, L.clave1, 150);
});

test('ej. 2: el lado que falta cumple la proporción por otro camino', () => {
  const items = generarN(L.generar2, 21);
  for (const it of items) {
    const { oi, ci, oj, cj } = L.lados2(it);
    assert.ok(cerca(n(ci) / n(oi), n(cj) / n(oj)), 'proporción rota');
    assert.ok(cerca(n(ci) / n(oi), n(G.exacto(it.k))));
    assert.ok(cerca(n(L.resultado2(it)), it.donde === 'copia' ? n(cj) : n(oj)));
    assert.ok(cerca(Math.round(n(L.resultado2(it)) * 100) / 100, n(L.resultado2(it))), 'más de 2 decimales');
    distractoresLimpios(it, L.cands2(it), L.resultado2(it), L.error2);
  }
  for (const it of items.slice(0, 300)) assert.ok(altOk(it));
  variedad(items, L.clave2, 300);
});

test('ej. 3: Tales con rectas y con triángulos por otro camino, y todas las variantes', () => {
  const items = generarN(L.generar3, 31);
  const variantes = new Set();
  for (const it of items) {
    variantes.add(it.variante);
    if (it.variante === 'rectas') {
      const v = L.vals3(it).map(x => n(G.exacto(x)));
      assert.ok(cerca(v[0] * v[3], v[1] * v[2]), 'a1 · b2 ≠ a2 · b1');
    } else {
      const { p, t, b, B } = it;
      assert.ok(cerca(p / (p + t), b / B), 'triángulos no semejantes');
      assert.ok(it.variante === 'peq' ? cerca(n(L.resultado3(it)), b) : cerca(n(L.resultado3(it)), B));
    }
    assert.ok(cerca(Math.round(n(L.resultado3(it)) * 100) / 100, n(L.resultado3(it))), 'más de 2 decimales');
    distractoresLimpios(it, L.cands3(it), L.resultado3(it), L.error3);
  }
  assert.deepEqual([...variantes].sort(), ['grande', 'peq', 'rectas']);
  for (const it of items.slice(0, 400)) assert.ok(altOk(it));
  variedad(items, L.clave3, 300);
});

test('ej. 4: cada ítem está dentro de la cota de su contexto, se usan todos y los distractores son limpios', () => {
  const items = generarN(L.generar4, 41);
  const ctxs = new Set();
  for (const it of items) {
    ctxs.add(it.ctx);
    assert.ok(G.dentroDeCota(G.contexto(it.ctx), it.caso), it.ctx);
    assert.notEqual(G.contexto(it.ctx).tipo, 'superficie');
    assert.ok(n(L.resultado4(it)) > 0);
    assert.ok(cerca(Math.round(n(L.resultado4(it)) * 100) / 100, n(L.resultado4(it))));
    distractoresLimpios(it, L.cands4(it), L.resultado4(it), L.error4);
  }
  assert.equal(ctxs.size, L.CONTEXTOS4.length);
  for (const it of items.slice(0, 300)) assert.ok(altOk(it));
  variedad(items, L.clave4, 150);
});

test('ej. 5: razones, perímetros y áreas por otro camino, todos los tipos', () => {
  const items = generarN(L.generar5, 51);
  const tipos = new Set();
  for (const it of items) {
    tipos.add(it.tipo);
    const r = n(L.resultado5(it));
    if (it.tipo === 'razon-perimetros') assert.ok(cerca(r, n(G.exacto(it.k))));
    if (it.tipo === 'razon-areas') assert.ok(cerca(r, n(G.exacto(it.k)) ** 2));
    if (it.tipo === 'perimetro') assert.ok(cerca(r, n(G.exacto(it.valor)) * n(G.exacto(it.k))));
    if (it.tipo === 'area') assert.ok(cerca(r, n(G.exacto(it.valor)) * n(G.exacto(it.k)) ** 2));
    if (it.tipo === 'superficie') assert.ok(G.dentroDeCota(L.CONTEXTO5, it.caso));
    if (!it.tipo.startsWith('razon')) assert.ok(cerca(Math.round(r * 100) / 100, r), 'más de 2 decimales');
    const u = L.unidadRespuesta5(it);
    assert.equal(u.endsWith('²'), it.tipo === 'area' || it.tipo === 'superficie');
    assert.equal(u === '', it.tipo.startsWith('razon'));
    distractoresLimpios(it, L.cands5(it), L.resultado5(it), L.error5);
  }
  assert.equal(tipos.size, L.TIPOS5.length, [...tipos].join());
  for (const it of items.slice(0, 300)) assert.ok(altOk(it));
  variedad(items, L.clave5, 200);
});

test('lectura: coma, punto, fracción, unidad lineal y cuadrada, y un 2 final sin unidad no se recorta', () => {
  assert.ok(cerca(n(L.leerRespuesta('12,5 cm²', 'cm', true).valor), 12.5));
  assert.ok(cerca(n(L.leerRespuesta('12.5cm2', 'cm', true).valor), 12.5));
  assert.ok(cerca(n(L.leerRespuesta('12,5 cm', 'cm').valor), 12.5));
  assert.ok(cerca(n(L.leerRespuesta('3/2').valor), 1.5));
  assert.ok(cerca(n(L.leerRespuesta('1,5').valor), 1.5));
  assert.ok(cerca(n(L.leerRespuesta('2').valor), 2));
  assert.equal(L.leerRespuesta('', 'cm').ok, false);
  assert.equal(L.leerRespuesta('abc', 'cm').ok, false);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id), id);
    assert.ok(L.nombreError(id), id);
    assert.ok(ERRORES_CON_PISTA.includes(id));
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), id);
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  const fs = [enunciado1, enunciado2, enunciado3, enunciado4, enunciado5];
  const gens = [L.generar1, L.generar2, L.generar3, L.generar4, L.generar5];
  gens.forEach((g, i) => {
    for (const it of generarN(g, 60 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), `punto decimal en español: ${t}`);
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4', 'ej5']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
});

test('reserva: sin casos de hoja ni de examen', () => {
  // Tarea 81: los casos de la hoja «Before we start» del tema (reparto SEG) que la práctica podía sacar tal cual
  // (buscados en el generador sin reserva: reparto-app-2eso/salidas/81-revision-geo/hoja.mjs).
  assert.equal(CASOS_HOJA.length, 4);
  const reservadas = new Set(CASOS_HOJA.map(c => `${c.ejercicio}#${c.clave}`));
  const claves = [null, L.clave1, L.clave2, L.clave3, L.clave4, L.clave5];
  const rngR = crearRng(8120);
  for (const [ej, gen] of [[4, L.generar4], [5, L.generar5]]) {
    for (let i = 0; i < 20000; i++) assert.ok(!reservadas.has(`${ej}#${claves[ej](gen(rngR))}`));
  }
  assert.equal(HUELLAS_EXAMEN.size, 0);
});
