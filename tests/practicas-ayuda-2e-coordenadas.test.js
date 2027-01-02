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

// Tarea 80 (revisión del tema FUN): en el ej. 4, ni una línea repetida cuando no hay nada que multiplicar («y = 0 + 5» dos
// veces), ni «+ 0» cuando n = 0, ni «−0»; en el ej. 2, las dos y de la x repetida no se escriben «y = 1 / 7» (parece una fracción).
test('tarea 80: el «No lo sé» del ej. 4 no repite líneas ni escribe «+ 0» o «−0»; el del ej. 2 no escribe «y = 1 / 7»', () => {
  const sinEtiquetas = h => h.replace(/<[^>]+>/g, '\n');
  for (const idioma of ['es', 'en']) {
    const vistos = { n0: false, m1x0: false };
    for (const it of generarN(L.generar4, 804, 4000)) {
      const html = explica4(it, ctx(idioma));
      const cuentas = [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);
      for (let i = 1; i < cuentas.length; i++) assert.notEqual(cuentas[i], cuentas[i - 1], html);
      assert.doesNotMatch(sinEtiquetas(html), /\+ 0\b|−0\b/, html);
      if (it.n === 0) vistos.n0 = true;
      if (Math.abs(it.m) === 1 && it.xs[it.hueco] === 0) vistos.m1x0 = true;
    }
    assert.ok(vistos.n0 && vistos.m1x0, 'el barrido tiene que pasar por n = 0 y por m = ±1 con x = 0');
    assert.equal(explica4({ ej: 4, m: 1, n: 5, xs: [-1, 0, 1, 2], hueco: 1, solucion: 5 }, ctx(idioma)).match(/class="cuenta"/g).length, 3); // sustituida, suma y el hueco
    for (const it of generarN(L.generar2, 805, 1000)) {
      if (it.variante !== 'tablas') continue;
      assert.doesNotMatch(explica2(it, ctx(idioma)), /y = −?\d+ \/ −?\d+/);
    }
  }
});
