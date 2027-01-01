// «No lo sé» en `2e-aproximacion` (ficha 54 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/decimales.js';
import * as L from '../practicas/2e-aproximacion/logica.js';
import * as X from '../practicas/2e-aproximacion/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-aproximacion · ejercicio 1: la explicación acaba en el resultado, con las cifras pedidas', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 801)) {
      const html = X.explica1(it, ctx(idioma));
      assert.equal(final(html, idioma), `${aTexto(L.respuestaEj1(it), idioma, it.cifras)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 3);
    }
  }
});

test('2e-aproximacion · ejercicio 2: la explicación acaba en el error con su unidad', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 802)) {
      const html = X.explica2(it, ctx(idioma));
      const esperado = it.tipo === 'absoluto'
        ? `${L.errorAbsoluto(it)}${X.unidadEj2(it.ctx, idioma)}`
        : `${aTexto(L.errorRelativo(it), idioma, 1)}%`;
      assert.equal(final(html, idioma), `${esperado.replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= (it.tipo === 'absoluto' ? 2 : 3));
    }
  }
});

test('2e-aproximacion · ejercicio 3: la explicación acaba en la precisión buena', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 803)) {
      const html = X.explica3(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.opcion3(L.CONTEXTOS_EJ3[it.ctx].orden, idioma).replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-aproximacion · ejercicio 4: la explicación acaba en la estimación, calculada con la lógica', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 804)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.opcion4(it, L.estimacion(it), idioma).replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.equal(it.opciones[L.correctaEj4(it)], L.estimacion(it));
    }
  }
});
