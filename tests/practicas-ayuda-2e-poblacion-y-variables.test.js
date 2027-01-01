// «No lo sé» de «Población, muestra y variables» (ficha 46): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-poblacion-y-variables/logica.js';
import { explica, TX } from '../practicas/2e-poblacion-y-variables/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3]]) {
    test(`ej. ${k}, ${idioma}: la explicación acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = explica(it, ctx(idioma));
        const esperado = it.ej === 1 ? L.ESTUDIOS[it.estudio][it.pide][idioma]
          : it.ej === 2 ? L.etiqueta2(L.VARIABLES[it.variable].tipo, idioma)
            : L.etiqueta3(it, it.correcta, idioma);
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
        assert.ok(fin(html).includes(esperado), fin(html));
        assert.ok(html.includes('<li>'), html);
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
