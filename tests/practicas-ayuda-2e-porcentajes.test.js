// «No lo sé» en `2e-porcentajes` (ficha 23 del reparto P2E): la explicación de cada ejercicio acaba en la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-porcentajes/logica.js';
import * as X from '../practicas/2e-porcentajes/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim();

test('2e-porcentajes · ejercicio 1: la explicación acaba en la respuesta', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generar1, 901)) {
    const html = X.explica1(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(X.fmt(L.respuesta1(it), idioma), X.unidadEj1(it), idioma)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-porcentajes · ejercicio 2: la explicación acaba en la frase verdadera', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generar2, 902)) {
    const html = X.explica2(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.textoOpcion2(it, { n: L.valor2(it).n, d: L.valor2(it).d }, idioma)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-porcentajes · ejercicio 3: la explicación acaba en el número con su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generar3, 903)) {
    const html = X.explica3(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(X.fmt(L.respuesta3(it), idioma), X.unidadEj3(it), idioma)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-porcentajes · ejercicio 4: la explicación acaba en el número con su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generar4, 904)) {
    const html = X.explica4(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(X.fmt(L.respuesta4(it), idioma), X.unidadEj4(it), idioma)}.`);
    assert.ok(limpio(html), html);
  }
});
