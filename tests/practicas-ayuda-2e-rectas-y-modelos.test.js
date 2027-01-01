// «No lo sé» de «Rectas y modelos» (ficha 38): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js` y no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-rectas-y-modelos/logica.js';
import { explica1, explica2, explica3, unidad2, TX } from '../practicas/2e-rectas-y-modelos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const limpio = html => !/undefined|NaN|\[object|×/.test(html);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con m, n y la expresión`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(fin(html).includes(`m = ${L.txt(it.m, idioma)}`) && fin(html).includes(`n = ${L.txt(it.n, idioma)}`) && fin(html).includes(L.rectaTxt(it, idioma)), html);
      const [a, b] = L.puntosPendiente(it);
      assert.ok(html.includes(L.par(a, idioma)) && html.includes(L.par(b, idioma)), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el valor y su unidad`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(fin(html).includes(`y = ${L.txt(it.resp, idioma)} ${unidad2(it)}`), html);
      assert.ok(html.includes(L.txt(it.x, idioma)) && limpio(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la opción correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(fin(html).includes('ABCD'[it.correcta]), html);
      if (it.modo !== 'expr-grafica') assert.ok(fin(html).includes(L.rectaDe(it.opciones[it.correcta], idioma)), html);
      assert.ok(limpio(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
