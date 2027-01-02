// «No lo sé» de «Áreas y perímetros» (ficha 40): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-areas/logica.js';
import { explica1, explica2, explica3, explica4, TX } from '../practicas/2e-areas/textos.js';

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

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 81 (revisión del tema GEO): la notación de la infografía `areas-y-perimetros` de 2.º (A = P · ap : 2, π ≈ 3,14), la raíz
// de la apotema en la variante B (de «ap² = 1296» se pasaba a «a = 36 m» sin decirla) y «A regular octagon» (decía «An regular»).
import { enunciado2, enunciado3 } from '../practicas/2e-areas/textos.js';
test('ej. 2 y 3: «ap» para la apotema, su raíz, «π ≈ 3,14» y «A regular …»', () => {
  for (const it of generarN(L.generar2, 8107, 1500)) {
    for (const idioma of ['es', 'en']) {
      const t = explica2(it, ctx(idioma)).replace(/<[^>]+>/g, '');
      assert.ok(/A = P · ap : 2/.test(t) && !/(^|[^p])a² =|(^|\s)a = /.test(t), t);
      if (it.variante === 'B') assert.ok(/ap = √\d+ = /.test(t), t);
    }
    assert.ok(!/\bAn regular\b/.test(enunciado2(it, 'en')), enunciado2(it, 'en'));
  }
  for (const it of generarN(L.generar3, 8108, 300)) {
    assert.ok(/π ≈ 3,14/.test(enunciado3(it, 'es')) && /π ≈ 3\.14/.test(enunciado3(it, 'en')), enunciado3(it, 'es'));
  }
  assert.ok(/P · ap : 2/.test(TX.ej2.introduccion.es) && /π ≈ 3,14/.test(TX.ej3.introduccion.es));
});
