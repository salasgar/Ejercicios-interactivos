// «No lo sé» de «Poliedros y cuerpos» (ficha 42): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-poliedros/logica.js';
import { explica1, explica2, explica3, explica4, TX } from '../practicas/2e-poliedros/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen, f] of [[1, L.generar1, explica1], [2, L.generar2, explica2], [3, L.generar3, explica3], [4, L.generar4, explica4]]) {
    test(`ej. ${k}, ${idioma}: las cuentas llevan al resultado y acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 800)) {
        const html = f(it, ctx(idioma));
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
      }
    });
  }
}

test('ej. 1: la solución de la ayuda es el resultado del ítem', () => {
  for (const it of generarN(L.generar1, 9, 500)) {
    assert.ok(fin(explica1(it, ctx('es'))).includes(`>${L.resultado1(it)} `), fin(explica1(it, ctx('es'))));
  }
});

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
