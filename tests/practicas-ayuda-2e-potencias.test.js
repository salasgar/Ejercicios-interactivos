// «No lo sé» en `2e-potencias` (ficha 14 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { MENOS } from '../practicas/_comun/enteros.js';
import * as L from '../practicas/2e-potencias/logica.js';
import * as X from '../practicas/2e-potencias/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-potencias · ejercicio 1: la explicación acaba en el valor', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 501)) {
      const html = X.explica1(it, ctx(idioma));
      const v = L.valorEj1(it);
      assert.equal(final(html, idioma), `${v < 0 ? MENOS : ''}${Math.abs(v)}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 2: la explicación acaba en la potencia con el exponente correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 502)) {
      const html = X.explica2(it, ctx(idioma));
      assert.equal(final(html, idioma), `${it.a}${L.exponenteEj2(it)}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 3: la explicación acaba en la base y el exponente correctos', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 503)) {
      const html = X.explica3(it, ctx(idioma));
      const r = L.respuestaEj3(it);
      assert.equal(final(html, idioma), `${r.base}${r.exp}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 4: la explicación acaba en la potencia con el exponente correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 504)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${it.c}${L.exponenteEj4(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});
