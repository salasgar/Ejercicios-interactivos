// «No lo sé» en `2e-compras-y-facturas` (ficha 56 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-compras-y-facturas/logica.js';
import * as X from '../practicas/2e-compras-y-facturas/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-compras-y-facturas · ejercicio 1: la explicación acaba en el importe, calculado con la lógica', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 901)) {
      const html = X.explica1(it, ctx(idioma));
      const r = L.respuestaEj1(it);
      const esperado = it.sentido === 'aMoneda' ? X.extranjero(r, it.moneda, idioma) : X.dinero(r, idioma);
      assert.equal(final(html, idioma), `${esperado.replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-compras-y-facturas · ejercicio 2: la explicación acaba en el precio pedido', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 902)) {
      const html = X.explica2(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.dinero(L.respuestaEj2(it), idioma).replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-compras-y-facturas · ejercicio 3: la explicación acaba en el importe pedido de la factura', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 903)) {
      const html = X.explica3(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.dinero(L.respuestaEj3(it), idioma).replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-compras-y-facturas · ejercicio 4: la explicación da el precio por unidad de cada oferta y acaba en la mejor', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 904)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${X.etiquetaOferta(L.correctaEj4(it), idioma).replace(/\s/g, '')}.`);
      assert.equal((html.match(/<li/g) ?? []).length, 3);
      assert.ok(limpio(html));
    }
  }
});
