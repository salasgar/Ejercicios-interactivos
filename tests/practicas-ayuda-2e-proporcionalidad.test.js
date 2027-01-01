// «No lo sé» en `2e-proporcionalidad` (ficha 22 del reparto P2E): la explicación de cada ejercicio acaba en la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-proporcionalidad/logica.js';
import * as X from '../practicas/2e-proporcionalidad/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim();

test('2e-proporcionalidad · ejercicio 1: la explicación acaba en el número con su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarDirecta, 901)) {
    const html = X.explica1(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(L.respuestaDirecta(it), X.unidadEj1(it), idioma)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-proporcionalidad · ejercicio 2: la explicación acaba en el número con su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarInversa, 902)) {
    const html = X.explica2(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(L.respuestaInversa(it), X.unidadEj2(it), idioma)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-proporcionalidad · ejercicio 3: la explicación acaba en el número con su unidad y lleva la tabla', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarCompuesta, 903)) {
    const html = X.explica3(it, ctx(idioma));
    assert.equal(final(html, idioma), `${X.conUnidad(X.miles(L.respuestaCompuesta(it)), X.unidadEj3(it), idioma)}.`);
    assert.ok(html.includes('tabla-prop'));
    assert.ok(limpio(html), html);
  }
});

test('2e-proporcionalidad · ejercicio 4: la explicación acaba en el nombre del método bueno', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarMetodo, 904)) {
    const html = X.explica4(it, ctx(idioma));
    assert.equal(final(html, idioma), `${L.NOMBRE_METODO[it.metodo][idioma]}.`);
    assert.ok(limpio(html), html);
  }
});
