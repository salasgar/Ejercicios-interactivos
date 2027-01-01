// «No lo sé» de «Desarrollos y vistas» (ficha 65): la explicación de cada ítem acaba con su solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-desarrollos-y-vistas/logica.js';
import { explica1, explica2, explica3, TX, nombreCuerpo } from '../practicas/2e-desarrollos-y-vistas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const plano = t => t.replace(/<[^>]*>/g, '').replace(/ /g, ' ');

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: acaba con el cuerpo correcto`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
      assert.equal(plano(fin(html)).replace(/^(Solución|Solution): /, ''), nombreCuerpo(L.solucion1(it), idioma));
      assert.ok(!/undefined|NaN|\[object|×/.test(html), html);
    }
  });
  for (const [k, gen, f] of [[2, L.generar2, explica2], [3, L.generar3, explica3]]) {
    test(`ej. ${k}, ${idioma}: acaba con la letra de la opción correcta`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = f(it, ctx(idioma));
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.equal(plano(fin(html)).replace(/^(Solución|Solution): /, ''), `${idioma === 'es' ? 'opción' : 'option'} ${L.LETRAS[it.correcta]}`);
        assert.ok(!/undefined|NaN|\[object|×/.test(html), html);
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
