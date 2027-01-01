// «No lo sé» en `2e-raices` (ficha 15 del reparto P2E): la explicación de cada ejercicio lleva la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { MENOS } from '../practicas/_comun/enteros.js';
import { aTexto, decimal } from '../practicas/_comun/decimales.js';
import * as L from '../practicas/2e-raices/logica.js';
import * as X from '../practicas/2e-raices/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-raices · ejercicio 1: la explicación acaba en la raíz o en las dos soluciones', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 601)) {
      const html = X.explica1(it, ctx(idioma));
      const esperado = it.tipo === 'raiz' ? `${it.r}.` : `x=${it.r}${idioma === 'es' ? 'o' : 'or'}x=${MENOS}${it.r}.`;
      assert.equal(final(html, idioma), esperado);
      assert.ok(limpio(html));
    }
  }
});

test('2e-raices · ejercicio 2: la explicación acaba en el valor o en «no existe»', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 602)) {
      const html = X.explica2(it, ctx(idioma));
      const esperado = it.correcta === null ? (idioma === 'es' ? 'noexiste.' : 'itdoesnotexist.') : `${it.correcta}.`;
      assert.equal(final(html, idioma), esperado);
      assert.ok(limpio(html));
    }
  }
});

test('2e-raices · ejercicio 3: acaba en el par correcto o en las décimas, con coma o punto según el idioma', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 603)) {
      const html = X.explica3(it, ctx(idioma));
      const k = L.raizEntera(it.n);
      const esperado = it.tipo === 'entre'
        ? (idioma === 'es' ? `entre${k}y${k + 1}.` : `between${k}and${k + 1}.`)
        : `${aTexto(decimal(L.decimasEj3(it.n), 1), idioma)}.`;
      assert.equal(final(html, idioma), esperado);
      assert.ok(limpio(html));
    }
  }
});

test('2e-raices · ejercicio 4: la explicación acaba en la raíz y tiene al menos dos pasos', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 604)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${L.raizEj4(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-raices · ejercicio 5: la explicación acaba en el lado con su unidad', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj5, 605)) {
      const html = X.explica5(it, ctx(idioma));
      assert.equal(final(html, idioma), `${it.lado}${L.contextoEj5(it).unidad}.`);
      assert.ok(limpio(html));
    }
  }
});
