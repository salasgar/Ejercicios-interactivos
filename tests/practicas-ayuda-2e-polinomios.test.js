// «No lo sé» de «Polinomios» (ficha 58): la explicación de cada ítem acaba con la solución que el ejercicio da por
// buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-polinomios/logica.js';
import { explica1, explica2, explica3, explica4, explica5, TX } from '../practicas/2e-polinomios/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const acaba = (html, texto) => html.trimEnd().endsWith(`<span class="cuenta">${texto}</span>.</p>`);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con la respuesta`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const r = L.respuesta1(it);
      assert.ok(acaba(explica1(it, ctx(idioma)), typeof r === 'number' ? String(r) : r.aTexto()));
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la respuesta`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) assert.ok(acaba(explica2(it, ctx(idioma)), L.respuesta2(it).aTexto()));
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la respuesta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) assert.ok(acaba(explica3(it, ctx(idioma)), L.respuesta3(it).aTexto()));
  });
  test(`ej. 4, ${idioma}: la explicación acaba con la respuesta`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) assert.ok(acaba(explica4(it, ctx(idioma)), L.respuesta4(it).aTexto()));
  });
  test(`ej. 5, ${idioma}: la explicación acaba con el factor y el paréntesis`, () => {
    for (const it of generarN(L.generar5, 105, 1000)) {
      const { factor, cociente } = L.respuesta5(it);
      assert.ok(acaba(explica5(it, ctx(idioma)), `${factor.aTexto()}(${cociente.aTexto()})`));
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
