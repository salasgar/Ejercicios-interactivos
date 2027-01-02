// «No lo sé» de «Gráficos estadísticos» (ficha 48): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-graficos/logica.js';
import { explica, TX } from '../practicas/2e-graficos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4], [5, L.generar5]]) {
    test(`ej. ${k}, ${idioma}: la explicación acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = explica(it, ctx(idioma));
        const esperado = L.solucion(it).texto(idioma);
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

// Revisión de la tarea 83 (P2E): el «No lo sé» del ej. 4 en inglés decía «The data they are categories».
test('ej. 4, en: «The data are …», sin «The data they»', () => {
  for (const it of generarN(L.generar4, 8303, 1000)) {
    const h = explica(it, ctx('en'));
    assert.doesNotMatch(h, /The data they/, h);
    if (it.modo !== 'evolucion') assert.match(h, /The data are /, h);
  }
});
