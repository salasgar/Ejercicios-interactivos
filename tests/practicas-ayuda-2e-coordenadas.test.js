// «No lo sé» de «Coordenadas y funciones» (ficha 34): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-coordenadas/logica.js';
import { explica1, explica2, explica3, explica4, TX } from '../practicas/2e-coordenadas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con el punto y describe sus pasos con sus números`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(html.endsWith(`<span class="cuenta">${it.letra}${L.puntoTexto(it.punto, idioma)}</span>.</p>`), html);
      assert.ok(html.includes(String(Math.abs(it.punto[0]))) || it.punto[0] === 0);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la respuesta correcta`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      if (it.variante === 'grafica') {
        const si = L.correcta2(it) === 'si';
        const fin = si ? { es: 'Sí es una función', en: 'Yes, it is a function' } : { es: 'No es una función', en: 'No, it is not a function' };
        assert.ok(html.endsWith(`<p>${fin[idioma]}.</p>`), html);
      } else {
        assert.ok(html.endsWith(`<span class="cuenta">${it.correcta + 1}</span>.</p>`), html);
        const repetida = it.pregunta === 'no' ? L.xRepetida(it.opciones[it.correcta]) : null;
        if (repetida) assert.ok(html.includes(`x = ${L.numeroTexto(repetida[0])}`), html);
      }
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la variable o la unidad correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      const r = L.relacion(it.relacion);
      const buena = it.variante === 'variable' ? (it.que === 'independiente' ? r.indep : r.dep).nombre[idioma] : L.unidadTexto(r.dep.unidad, idioma);
      assert.ok(html.endsWith(`<span class="cuenta">${buena}</span>.</p>`), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con el hueco y sus pasos son ciertos`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.endsWith(`<span class="cuenta">${L.numeroTexto(it.xs[it.hueco] * it.m + it.n)}</span>.</p>`), html);
      assert.ok(html.includes(`<span class="cuenta">y = ${L.numeroTexto(it.solucion)}</span>`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
