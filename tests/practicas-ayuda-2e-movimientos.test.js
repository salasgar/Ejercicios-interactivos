// «No lo sé» de «Movimientos en el plano» (ficha 64): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { parATexto } from '../practicas/_comun/graficas.js';
import * as L from '../practicas/2e-movimientos/logica.js';
import { explica1, explica2, explica3, explica4, explica5, TX, etiquetaOpcion } from '../practicas/2e-movimientos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const plano = t => t.replace(/<[^>]*>/g, '').replace(/ /g, ' ');

for (const idioma of ['es', 'en']) {
  for (const [k, gen, f] of [[1, L.generar1, explica1], [2, L.generar2, explica2], [3, L.generar3, explica3]]) {
    test(`ej. ${k}, ${idioma}: la regla, la sustitución y la solución calculada por logica.js`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = f(it, ctx(idioma));
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(plano(fin(html)).includes(`${it.variante === 'teclear' ? 'A' : it.letra}′ = ${parATexto(L.solucion(it), idioma)}`), html);
        assert.ok(!/undefined|NaN|\[object|×/.test(html), html);
      }
    });
  }
  test(`ej. 4, ${idioma}: acaba con el movimiento correcto`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
      assert.equal(plano(fin(html)).replace(/^(Solución|Solution): /, ''), plano(etiquetaOpcion(it, it.correcta, idioma)));
      assert.ok(!/undefined|NaN|\[object|×/.test(html), html);
    }
  });
  test(`ej. 5, ${idioma}: acaba con el número correcto`, () => {
    for (const it of generarN(L.generar5, 105, 1000)) {
      const html = explica5(it, ctx(idioma));
      assert.ok(/Solución|Solution/.test(fin(html)), html);
      assert.equal(plano(fin(html)).replace(/^(Solución|Solution): /, ''), String(L.solucion5(it)));
      assert.ok(!/undefined|NaN|\[object|×/.test(html), html);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(plano(html)), plano(html));
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 81 (revisión del tema GEO): «x-axis» como en la infografía movimientos-en-el-plano y en «Léelo en inglés» (decía «X axis»),
// y sin repetir el resultado cuando la sustitución ya lo es («(4, −2) → (−4, −2) = (−4, −2)»).
import { enunciado1, enunciado2, enunciado3 } from '../practicas/2e-movimientos/textos.js';
test('ej. 1-4: «x-axis» / «y-axis» en inglés y sin «→ (a, b) = (a, b)»', () => {
  for (const [gen, f, e] of [[L.generar1, explica1, enunciado1], [L.generar2, explica2, enunciado2], [L.generar3, explica3, enunciado3]]) {
    for (const it of generarN(gen, 8109, 800)) {
      for (const idioma of ['es', 'en']) {
        const t = plano(f(it, ctx(idioma)));
        assert.ok(!/→ (\([^)]*\)) = \1/.test(t), t);
        assert.ok(!/\b[XY] axis\b/.test(t + plano(e(it, idioma))), t);
      }
    }
  }
  for (const it of generarN(L.generar4, 8110, 500)) {
    for (let i = 0; i < it.opciones.length; i++) assert.ok(!/\b[XY] axis\b/.test(plano(etiquetaOpcion(it, i, "en"))));
    assert.ok(!/\b[XY] axis\b/.test(plano(explica4(it, ctx('en')))));
  }
  assert.ok(!/\b[XY] axis\b/.test(JSON.stringify(TX)));
});
