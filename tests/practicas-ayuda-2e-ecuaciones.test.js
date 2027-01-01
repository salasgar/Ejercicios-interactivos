// «No lo sé» de «Ecuaciones de primer grado» (ficha 27): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación, y cada paso que enseña es cierto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-ecuaciones/logica.js';
import { leerEcuacion } from '../practicas/_comun/polinomios.js';
import { explica1, explica2, explica3, explica4, TX, OPCIONES3 } from '../practicas/2e-ecuaciones/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  for (const [nombre, gen, ex, semilla] of [['1', L.generar1, explica1, 101], ['2', L.generar2, explica2, 102], ['4', L.generar4, explica4, 104]]) {
    test(`ej. ${nombre}, ${idioma}: la explicación resuelve el ítem y acaba con su solución`, () => {
      for (const it of generarN(gen, semilla, 1000)) {
        const html = ex(it, ctx(idioma));
        assert.ok(html.includes(`<span class="cuenta">x = ${L.textoSolucion(it)}</span>`), html);
        // El paso intermedio «a x = k» es equivalente a la ecuación: tiene la misma solución.
        const m = /<span class="cuenta">([^<=]*) = ([^<]*)<\/span><\/li><li>[^<]*<span class="cuenta">x = /.exec(html);
        if (m) {
          const q = leerEcuacion(`${m[1]} = ${m[2]}`);
          assert.ok(q.ok, html);
          assert.ok(q.valor.resolver().soluciones[0].equals(L.solucionDe(it)), html);
        }
      }
    });
  }
  test(`ej. 3, ${idioma}: la explicación acaba con la clase de solución`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${OPCIONES3[L.correcta3(it)][idioma]}</span>`), html);
      if (it.tipo === 'una') assert.ok(html.includes(`x = ${L.textoSolucion(it)}`));
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
