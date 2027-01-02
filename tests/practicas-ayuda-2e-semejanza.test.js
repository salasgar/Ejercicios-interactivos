// «No lo sé» de «Semejanza y Tales» (ficha 41): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-semejanza/logica.js';
import { explica1, explica2, explica3, explica4, explica5, TX } from '../practicas/2e-semejanza/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen, f] of [[1, L.generar1, explica1], [2, L.generar2, explica2], [3, L.generar3, explica3], [4, L.generar4, explica4], [5, L.generar5, explica5]]) {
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

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 81 (revisión del tema GEO): con k < 1 el área no «crece»: se dice que el largo y el ancho se multiplican los dos por k.
test('ej. 5: la razón de las áreas no dice que el área crece', async () => {
  const { crearRng } = await import('../practicas/_comun/rng.js');
  const L = await import('../practicas/2e-semejanza/logica.js');
  const { explica5 } = await import('../practicas/2e-semejanza/textos.js');
  const rng = crearRng(8111);
  let areas = 0;
  for (let i = 0; i < 2000; i++) {
    const it = L.generar5(rng);
    for (const idioma of ['es', 'en']) {
      const t = explica5(it, { idioma, tt: o => o[idioma], esc: x => x });
      assert.ok(!/crece|grows/.test(t), t);
      if (it.tipo === 'razon-areas' && /k²/.test(t)) areas++;
    }
  }
  assert.ok(areas > 100);
});
