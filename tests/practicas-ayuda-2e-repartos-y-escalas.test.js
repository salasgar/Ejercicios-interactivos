// «No lo sé» en `2e-repartos-y-escalas` (ficha 55 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-repartos-y-escalas/logica.js';
import * as X from '../practicas/2e-repartos-y-escalas/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-repartos-y-escalas · ejercicio 1: la explicación acaba en cada parte, calculada con la lógica', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 901)) {
      const html = X.explica1(it, ctx(idioma));
      // Tarea 77: en inglés, el euro delante («Leo: €65»).
      const u = X.unidadEj1(it.ctx, idioma), v = i => L.respuestaEj1(it)[i].m;
      const esperado = it.nombres.map((n, i) => `${n}:${u === '€' && idioma === 'en' ? `€${v(i)}` : `${v(i)}${u}`}`).join(';');
      assert.equal(final(html, idioma), `${esperado}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 3);
    }
  }
});

test('2e-repartos-y-escalas · ejercicio 2: la explicación acaba en lo que recibe el primero', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 902)) {
      const html = X.explica2(it, ctx(idioma));
      const esperado = idioma === 'en' ? `€${L.respuestaEj2(it).m}` : `${L.respuestaEj2(it).m}€`;
      assert.equal(final(html, idioma), `${esperado}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-repartos-y-escalas · ejercicio 3: la explicación acaba en la medida pedida, con su unidad', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 903)) {
      const html = X.explica3(it, ctx(idioma));
      const esperado = `${X.num(L.respuestaEj3(it), idioma)}${X.unidadEj3(it, idioma)}`;
      assert.equal(final(html, idioma), `${esperado.replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-repartos-y-escalas · ejercicio 4: la explicación acaba en la respuesta, con su unidad', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 904)) {
      const html = X.explica4(it, ctx(idioma));
      const esperado = `${X.num(L.respuestaEj4(it), idioma)}${X.unidadEj4(it, idioma)}`;
      assert.equal(final(html, idioma), `${esperado.replace(/\s/g, '')}.`);
      assert.ok(limpio(html));
    }
  }
});
