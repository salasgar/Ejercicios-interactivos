// Práctica de 2.º «Áreas y perímetros» (ficha 40 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (números normales de JavaScript).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/geometria2.js';
import * as L from '../practicas/2e-areas/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-areas/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4 } from '../practicas/2e-areas/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity/.test(t);
const n = f => Number(f.num) / Number(f.den ?? 1);
const cerca = (a, b) => Math.abs(a - b) < 1e-9;
const lectura = v => ({ ok: true, valor: G.exacto(String(v)) });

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
  assert.equal(error(it, { ok: true, valor: res }), null);
}

test('ej. 1: área y perímetro por otro camino, datos coherentes y distractores limpios', () => {
  const items = generarN(L.generar1, 11);
  const formas = new Set();
  for (const it of items) {
    formas.add(it.forma);
    const d = Object.fromEntries(Object.entries(it.d).map(([k, v]) => [k, n(G.exacto(v))]));
    const esp = {
      rectangulo: { area: d.b * d.h, perimetro: 2 * (d.b + d.h) },
      cuadrado: { area: d.l * d.l, perimetro: 4 * d.l },
      rombo: { area: d.D * d.d / 2, perimetro: 4 * d.l },
      romboide: { area: d.b * d.h, perimetro: 2 * (d.b + d.s) },
      trapecio: { area: (d.B + d.b) * d.h / 2, perimetro: d.B + d.b + 2 * d.s },
      triangulo: { area: d.a * d.b / 2, perimetro: d.a + d.b + d.c },
    }[it.forma];
    assert.ok(cerca(n(L.resultado1(it)), esp[it.pregunta]), `${it.forma} ${it.pregunta}`);
    if (it.forma === 'rombo') assert.ok(cerca(d.l * d.l, (d.D / 2) ** 2 + (d.d / 2) ** 2));
    if (it.forma === 'romboide') assert.ok(d.s > d.h);
    if (it.forma === 'trapecio') assert.ok(cerca(d.s * d.s, d.h * d.h + ((d.B - d.b) / 2) ** 2));
    if (it.forma === 'triangulo') assert.ok(cerca(d.c * d.c, d.a * d.a + d.b * d.b));
    distractoresLimpios(it, L.cands1(it), L.resultado1(it), L.error1);
    assert.equal(L.unidadRespuesta1(it), it.pregunta === 'area' ? `${it.unidad}²` : it.unidad);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  assert.equal(formas.size, L.FORMAS1.length);
  variedad(items, L.clave1, 300);
});

test('ej. 2: área = P · a : 2, la apotema es coherente y la variante B cumple Pitágoras', () => {
  const items = generarN(L.generar2, 21);
  let b = 0;
  for (const it of items) {
    const lado = n(it.lado), a = n(it.apotema);
    assert.ok(cerca(n(L.resultado2(it)), it.n * lado * a / 2));
    const teorica = lado / (2 * Math.tan(Math.PI / it.n));
    assert.ok(Math.abs(a - teorica) / teorica < 0.015, `apotema ${a} vs ${teorica}`);
    if (it.variante === 'B') {
      b++;
      assert.ok(cerca(n(G.exacto(it.radio)) ** 2, a * a + (lado / 2) ** 2));
    }
    distractoresLimpios(it, L.cands2(it), L.resultado2(it), L.error2);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  assert.ok(b > N * 0.15 && b < N * 0.35, `variante B ${b}`);
  variedad(items, L.clave2, 24);
});

test('ej. 3: fórmulas con π = 3,14 por otro camino, resultado con ≤ 2 decimales y todos los tipos', () => {
  const items = generarN(L.generar3, 31);
  const tipos = new Set();
  for (const it of items) {
    tipos.add(it.tipo);
    const r = n(G.exacto(it.r)), R = it.R ? n(G.exacto(it.R)) : null, g = it.g;
    const esp = {
      area: 3.14 * r * r, longitud: 2 * 3.14 * r, arco: 2 * 3.14 * r * g / 360, sector: 3.14 * r * r * g / 360,
      'perimetro-sector': 2 * 3.14 * r * g / 360 + 2 * r, corona: 3.14 * (R * R - r * r),
    }[it.tipo];
    assert.ok(Math.abs(n(L.resultado3(it)) - esp) < 1e-6, `${it.tipo}: ${n(L.resultado3(it))} vs ${esp}`);
    assert.ok(cerca(Math.round(esp * 100) / 100, esp) || Math.abs(Math.round(esp * 100) / 100 - esp) < 1e-6, `decimales ${esp}`);
    if (it.tipo === 'corona') assert.ok(R > r);
    distractoresLimpios(it, L.cands3(it), L.resultado3(it), L.error3);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  assert.equal(tipos.size, L.TIPOS3.length, [...tipos].join());
  variedad(items, L.clave3, 400);
});

test('ej. 4: cada ítem está dentro de la cota de su contexto, se usan todos y los distractores son limpios', () => {
  const items = generarN(L.generar4, 41);
  const ctxs = new Set();
  for (const it of items) {
    ctxs.add(it.ctx);
    assert.ok(G.dentroDeCota(G.contexto(it.ctx), it.caso), it.ctx);
    assert.ok(n(L.resultado4(it)) > 0);
    assert.ok(cerca(Math.round(n(L.resultado4(it)) * 100) / 100, n(L.resultado4(it))));
    distractoresLimpios(it, L.cands4(it), L.resultado4(it), L.error4);
  }
  assert.equal(ctxs.size, L.CONTEXTOS4.length);
  for (const it of items.slice(0, 300)) {
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  variedad(items, L.clave4, 150);
});

test('lectura: coma, punto, unidad lineal y cuadrada', () => {
  assert.ok(cerca(n(L.leerRespuesta('12,5 cm²', 'cm', true).valor), 12.5));
  assert.ok(cerca(n(L.leerRespuesta('12.5cm2', 'cm', true).valor), 12.5));
  assert.ok(cerca(n(L.leerRespuesta('12,5 cm', 'cm').valor), 12.5));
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
  assert.ok(/3,14/.test(enunciado3(generarN(L.generar3, 7, 1)[0], 'es')));
});

test('reserva: sin casos de hoja ni de examen', () => {
  // Tarea 81: los casos de la hoja «Before we start» del tema (reparto SEG) que la práctica podía sacar tal cual
  // (buscados en el generador sin reserva: reparto-app-2eso/salidas/81-revision-geo/hoja.mjs).
  assert.equal(CASOS_HOJA.length, 8);
  const reservadas = new Set(CASOS_HOJA.map(c => `${c.ejercicio}#${c.clave}`));
  const claves = [null, L.clave1, L.clave2, L.clave3, L.clave4, L.clave5];
  const rngR = crearRng(8120);
  for (const [ej, gen] of [[1, L.generar1], [4, L.generar4]]) {
    for (let i = 0; i < 20000; i++) assert.ok(!reservadas.has(`${ej}#${claves[ej](gen(rngR))}`));
  }
  assert.equal(HUELLAS_EXAMEN.size, 0);
});

// Tarea 81 (revisión del tema GEO): el marco de fotos salía con huecos de 12 × 2 cm (la pieza común solo acota el marco por
// fuera y el borde). Ahora el hueco mide 9 cm o más de lado y no es más del doble de largo que de ancho.
test('ej. 4: el hueco del marco de fotos es el de una foto de verdad', () => {
  const rng = crearRng(8104);
  let marcos = 0;
  for (let i = 0; i < 6000; i++) {
    const it = L.generar4(rng);
    if (it.ctx !== 'marco-cuadro') continue;
    marcos++;
    const v = k => Number(it.caso.datos[k].valor.num) / Number(it.caso.datos[k].valor.den);
    const [w, h] = [v('w'), v('h')];
    assert.ok(Math.min(w, h) >= L.HUECO_MARCO_MIN && Math.max(w, h) <= 2 * Math.min(w, h), JSON.stringify({ W: v('W'), H: v('H'), w, h }));
  }
  assert.ok(marcos > 200, `solo ${marcos} marcos`);
});
