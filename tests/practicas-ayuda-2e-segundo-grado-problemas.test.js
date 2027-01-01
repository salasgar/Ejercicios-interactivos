// «No lo sé» de «Más segundo grado» (ficha 59): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-segundo-grado-problemas/logica.js';
import { explica1, explica2, explica3, TX } from '../practicas/2e-segundo-grado-problemas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con el número de soluciones`, () => {
    for (const it of generarN(L.generar1, 201, 1000)) {
      const html = explica1(it, ctx(idioma));
      const d = L.discriminanteDe(it);
      assert.ok(html.includes(` = ${d < 0 ? `−${-d}` : d}</span>`), html);
      const fin = idioma === 'es' ? ['No tiene solución', 'Tiene una solución', 'Tiene dos soluciones'] : ['It has no solution', 'It has one solution', 'It has two solutions'];
      assert.ok(html.endsWith(`<span class="cuenta">${fin[L.cuantasDe(it)]}</span>.</p>`), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación da las dos soluciones`, () => {
    for (const it of generarN(L.generar2, 202, 1000)) {
      const html = explica2(it, ctx(idioma));
      for (const s of L.solucionesDe(it)) assert.ok(html.includes(`<span class="cuenta">x = ${aTexto(s)}</span>`), `${it.eq}: ${html}`);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la solución y descarta la otra`, () => {
    for (const it of generarN(L.generar3, 203, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">x = ${L.textoSolucion(it)}</span>`), html);
      assert.ok(html.includes(`x₂ = ${aTexto(L.descartadaDe(it))}`), html);
      assert.ok(!/NaN|undefined|\[object/.test(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
