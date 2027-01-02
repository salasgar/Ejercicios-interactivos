// «No lo sé» de «Ángulos de polígonos y triángulos» (ficha 62): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-angulos-y-triangulos/logica.js';
import { explica1, explica2, explica3, TX, etiquetaOpcion } from '../practicas/2e-angulos-y-triangulos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const plano = t => t.replace(/<[^>]*>/g, '').replace(/ /g, ' ');

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: las cuentas acaban con la solución calculada por logica.js`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
      assert.ok(plano(fin(html)).includes(`${L.solucion1(it)}°`), html);
      assert.ok(!/undefined|NaN|\[object/.test(html), html);
    }
  });
  for (const [k, gen, f] of [[2, L.generar2, explica2], [3, L.generar3, explica3]]) {
    test(`ej. ${k}, ${idioma}: juzga cada opción y acaba con la opción correcta`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = f(it, ctx(idioma));
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.equal(plano(fin(html)).replace(/^(Solución|Solution): /, ''), plano(etiquetaOpcion(it, it.correcta, idioma)));
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.equal((html.match(/<li>/g) ?? []).length, 4);
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 81 (revisión del tema GEO): «Which set of data fixes…» (decía «Which of these data fixes…»: cada opción es un grupo de datos).
test('ej. 3: el enunciado inglés pregunta por un grupo de datos', async () => {
  const { enunciado3 } = await import('../practicas/2e-angulos-y-triangulos/textos.js');
  const L = await import('../practicas/2e-angulos-y-triangulos/logica.js');
  const { crearRng } = await import('../practicas/_comun/rng.js');
  const rng = crearRng(8112);
  let datos = 0;
  for (let i = 0; i < 300; i++) {
    const it = L.generar3(rng);
    const t = enunciado3(it, 'en');
    assert.ok(!/Which of these data/.test(t), t);
    if (it.modo === 'datos') { datos++; assert.ok(/Which set of data fixes/.test(t), t); }
  }
  assert.ok(datos > 50);
});
