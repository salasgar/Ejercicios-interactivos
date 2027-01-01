// «No lo sé» en `2e-exponente-negativo` (ficha 51 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { MENOS } from '../practicas/_comun/enteros.js';
import * as L from '../practicas/2e-exponente-negativo/logica.js';
import * as X from '../practicas/2e-exponente-negativo/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-exponente-negativo · ejercicio 1: la explicación acaba en el valor', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 601)) {
      const html = X.explica1(it, ctx(idioma));
      assert.equal(final(html, idioma), `${L.valorEj1(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-exponente-negativo · ejercicio 2: la explicación acaba en la fracción buena', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 602)) {
      const html = X.explica2(it, ctx(idioma));
      const b = L.respuestaEj2(it);
      assert.equal(final(html, idioma), `${b.num < 0 ? MENOS : ''}1/${b.den}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-exponente-negativo · ejercicio 3: la explicación acaba en 1/aᵏ con el k correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 603)) {
      const html = X.explica3(it, ctx(idioma));
      assert.equal(final(html, idioma), `1/${it.a}${L.exponenteEj3(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});
