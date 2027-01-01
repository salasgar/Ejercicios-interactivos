// «No lo sé» en `2e-magnitudes` (ficha 21 del reparto P2E): la explicación de cada ejercicio acaba en la solución del ítem,
// calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-magnitudes/logica.js';
import * as X from '../practicas/2e-magnitudes/textos.js';
import { CLASE } from '../practicas/directa-o-inversa/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim();

test('2e-magnitudes · ejercicio 1: la explicación acaba en el término que falta', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarEj1, 801)) {
    const html = X.explica1(it, ctx(idioma));
    assert.equal(final(html, idioma), `${L.respuestaEj1(it)}.`);
    assert.ok(limpio(html), html);
  }
});

test('2e-magnitudes · ejercicio 2: la explicación dice la clase que la lógica da por buena', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarEj2, 802)) {
    const html = X.explicaSituacion(it, idioma);
    assert.equal(final(html, idioma).replace(/^:\s*/, ''), `${CLASE[it.clase][idioma] === 'Ninguna de las dos' ? 'ninguna de las dos' : CLASE[it.clase][idioma].toLowerCase()}.`.replace('neither', 'neither'));
    assert.ok(limpio(html), html);
  }
});

test('2e-magnitudes · ejercicio 3: la explicación acaba en el número (con su unidad) que la lógica da por bueno', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generarEj3, 803)) {
    const html = X.explica3(it, ctx(idioma));
    const esperado = X.conUnidad(L.respuestaEj3(it), X.unidadEj3(it), idioma);
    assert.equal(final(html, idioma), `${esperado}.`);
    assert.ok(limpio(html), html);
  }
});
