// «No lo sé» de «Problemas con ecuaciones» (ficha 28): la explicación de cada ítem acaba con la solución que el ejercicio da por
// buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-problemas-ecuaciones/logica.js';
import { explica1, explica2, explica3, explica4, TX, TXT3, LETRAS } from '../practicas/2e-problemas-ecuaciones/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación resuelve el ítem y acaba con su solución`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      const { buena } = L.ecuaciones(L.PLANTILLAS[it.pl].familia, it.p);
      assert.ok(html.includes(`x = ${L.respuesta1(it).n}`), html);
      assert.ok(html.includes(buena.t), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la cantidad del principio`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(html.includes(`x = ${L.resto2(it)} : `), html);
      assert.ok(html.includes(`= ${L.respuesta2(it).n}</span>`), html);
      assert.ok(html.includes(`${L.respuesta2(it).n} `), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la opción correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(TXT3[L.correcta3(it)][idioma]), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación da la letra de la opción correcta`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${LETRAS[L.correcta4(it)]}</span>`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
