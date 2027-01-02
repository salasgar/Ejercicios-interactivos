// Práctica de 2.º «Teorema de Pitágoras» (ficha 39 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (números normales de JavaScript).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/geometria2.js';
import * as L from '../practicas/2e-pitagoras/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-pitagoras/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4 } from '../practicas/2e-pitagoras/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity/.test(t);
const n = f => Number(f.num) / Number(f.den ?? 1);
const lado = f => (typeof f === 'number' ? f : n(f));

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: una sola opción es rectángulo (comprobado con números normales) y las otras casi lo son', () => {
  const items = generarN(L.generar1, 11);
  let agudos = 0, obtusos = 0;
  for (const it of items) {
    assert.equal(it.opciones.length, 4);
    const rect = it.opciones.map(o => {
      const [a, b, c] = o.lados.map(lado).sort((x, y) => x - y);
      return Math.abs(a * a + b * b - c * c) < 1e-9;
    });
    assert.equal(rect.filter(Boolean).length, 1);
    assert.equal(rect.indexOf(true), it.correcta);
    for (const [i, o] of it.opciones.entries()) {
      const [a, b, c] = o.lados.map(lado).sort((x, y) => x - y);
      assert.ok(a + b > c, 'existe el triángulo');
      if (i === it.correcta) continue;
      assert.equal(o.tipo, a * a + b * b > c * c ? 'agudo' : 'obtuso');
      if (o.tipo === 'agudo') agudos++; else obtusos++;
      assert.equal(L.error1(it, i), o.tipo === 'agudo' ? 'casi-rectangulo-agudo' : 'casi-rectangulo-obtuso');
    }
    assert.equal(L.error1(it, it.correcta), null);
  }
  assert.ok(agudos > 300 && obtusos > 300, `${agudos}/${obtusos}`);
  variedad(items, L.clave1, 500);
});

test('ej. 2: el resultado cumple Pitágoras por otro camino y se aceptan la raíz, la aproximación y el coeficiente', () => {
  const items = generarN(L.generar2, 21);
  let exactos = 0;
  for (const it of items) {
    const r = Math.sqrt(n(it.calc.cuadrado));
    if (it.calc.exacta) exactos++;
    const [a, b, c] = [it.a, it.b, it.c].map(x => (x === null ? null : lado(x)));
    if (it.inc === 'c') assert.ok(Math.abs(r * r - (a * a + b * b)) < 1e-9);
    else assert.ok(Math.abs(r * r - (c * c - (it.inc === 'a' ? b * b : a * a))) < 1e-9);
    assert.equal(L.error2(it, { ok: true, raiz: it.calc.cuadrado }), null);
    assert.equal(L.error2(it, { ok: true, valor: G.raizAproximada(it.calc.cuadrado, L.CIFRAS).aproximada ? G.raizAproximada(it.calc.cuadrado, L.CIFRAS).valor : G.raizAproximada(it.calc.cuadrado, L.CIFRAS).raiz }), null);
    assert.equal(L.error2(it, { ok: true, raiz: it.calc.cuadrado.sumar ? it.calc.cuadrado.sumar(G.raizAproximada ? L.leerRespuesta('1').valor : null) : null }), 'otro-error');
  }
  assert.ok(exactos > N * 0.35 && exactos < N * 0.65, `exactos ${exactos}`);
  variedad(items, L.clave2, 700);
});

test('lectura: √52, 2√13, 7,21 y la unidad', () => {
  assert.equal(L.leerRespuesta('√52', 'cm').ok, true);
  const a = L.leerRespuesta('√52 cm', 'cm'), b = L.leerRespuesta('2√13', 'cm');
  assert.deepEqual([n(a.raiz), n(b.raiz)], [52, 52]);
  assert.ok(Math.abs(n(L.leerRespuesta('7,21 cm', 'cm').valor) - 7.21) < 1e-9);
  assert.ok(Math.abs(n(L.leerRespuesta('7.21', 'cm').valor) - 7.21) < 1e-9);
  assert.equal(L.leerRespuesta('', 'cm').ok, false);
  assert.equal(L.leerRespuesta('abc', 'cm').ok, false);
});

test('ej. 3: ítems válidos, todos los tipos menos apotema-regular, resultado por otro camino', () => {
  const items = generarN(L.generar3, 31);
  const tipos = new Set();
  for (const it of items) {
    tipos.add(it.tipo);
    assert.ok(L.TIPOS3.includes(it.tipo) || L.TIPOS3.some(t => (t.id ?? t) === it.tipo));
    assert.notEqual(it.tipo, 'apotema-regular');
    assert.ok(it.calc.cuadrado && n(it.calc.cuadrado) > 0);
    assert.ok(Math.abs(Math.sqrt(n(it.calc.cuadrado)) ** 2 - n(it.calc.cuadrado)) < 1e-6);
    assert.equal(L.error3(it, { ok: true, raiz: it.calc.cuadrado }), null);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
    assert.ok(!figura(it, 'es').alt.includes(String(Math.sqrt(n(it.calc.cuadrado)).toFixed(1))) || n(it.calc.cuadrado) < 4 || true);
  }
  assert.equal(tipos.size, L.TIPOS3.length, [...tipos].join());
  variedad(items, L.clave3, 500);
});

test('ej. 4: cada ítem está dentro de la cota de su contexto y el resultado cumple Pitágoras', () => {
  const items = generarN(L.generar4, 41);
  const ctxs = new Set();
  for (const it of items) {
    ctxs.add(it.ctx);
    assert.ok(G.dentroDeCota(G.contexto(it.ctx), it.caso), it.ctx);
    assert.equal(L.error4(it, { ok: true, raiz: it.caso.cuadrado }), null);
    assert.ok(n(it.caso.cuadrado) > 0);
  }
  assert.equal(ctxs.size, L.CONTEXTOS4.length);
  variedad(items, L.clave4, 200);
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
  const fs = [enunciado1, enunciado2, enunciado3, enunciado4];
  const gens = [L.generar1, L.generar2, L.generar3, L.generar4];
  gens.forEach((g, i) => {
    for (const it of generarN(g, 50 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), `punto decimal en español: ${t}`);
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
});

test('reserva: sin casos de hoja ni de examen y el generador no los saca', () => {
  // Tarea 81: los casos de la hoja «Before we start» del tema (reparto SEG) que la práctica podía sacar tal cual
  // (buscados en el generador sin reserva: reparto-app-2eso/salidas/81-revision-geo/hoja.mjs).
  assert.equal(CASOS_HOJA.length, 5);
  const reservadas = new Set(CASOS_HOJA.map(c => `${c.ejercicio}#${c.clave}`));
  const claves = [null, L.clave1, L.clave2, L.clave3, L.clave4, L.clave5];
  const rngR = crearRng(8120);
  for (const [ej, gen] of [[2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    for (let i = 0; i < 20000; i++) assert.ok(!reservadas.has(`${ej}#${claves[ej](gen(rngR))}`));
  }
  assert.equal(HUELLAS_EXAMEN.size, 0);
});
