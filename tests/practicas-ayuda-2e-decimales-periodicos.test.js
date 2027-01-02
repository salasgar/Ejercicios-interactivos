// «No lo sé» en `2e-decimales-periodicos` (ficha 53 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-decimales-periodicos/logica.js';
import * as X from '../practicas/2e-decimales-periodicos/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-decimales-periodicos · ejercicio 1: la explicación acaba en el tipo', () => {
  // Revisión del tema (tarea 76 del reparto P2E): con su artículo («The answer is a terminating decimal»).
  const nombre = { exacto: { es: 'undecimalexacto.', en: 'aterminatingdecimal.' }, puro: { es: 'undecimalperiódicopuro.', en: 'apurerecurringdecimal.' }, mixto: { es: 'undecimalperiódicomixto.', en: 'amixedrecurringdecimal.' } };
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 701)) {
      const html = X.explica1(it, ctx(idioma));
      assert.equal(final(html, idioma), nombre[L.tipoEj1(it)][idioma]);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 3);
    }
  }
});

test('2e-decimales-periodicos · ejercicio 2: la explicación acaba en las cifras de la parte', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 702)) {
      const html = X.explica2(it, ctx(idioma));
      assert.equal(final(html, idioma), `${L.respuestaEj2(it)}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-decimales-periodicos · ejercicio 3: la explicación acaba en la fracción irreducible', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 703)) {
      const html = X.explica3(it, ctx(idioma));
      const r = L.respuestaEj3(it);
      assert.equal(final(html, idioma), `${r.num}/${r.den}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 3);
    }
  }
});

test('2e-decimales-periodicos · ejercicio 4: la explicación acaba en la opción exacta', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 704)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.opcion4(it, it.opciones[L.correctaEj4(it)], idioma).replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
    }
  }
});

// Revisión del tema (tarea 76 del reparto P2E): «19,777….», con un punto detrás de los puntos suspensivos.
test('2e-decimales-periodicos · ejercicio 2: ningún punto detrás de «…»', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarEj2, 769)) assert.ok(!/…\./.test(plano(X.explica2(it, ctx(idioma)))), plano(X.explica2(it, ctx(idioma))));
});
