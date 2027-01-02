// «No lo sé» de «Analiza los datos» (ficha 50): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-analiza-los-datos/logica.js';
import { explica, TX } from '../practicas/2e-analiza-los-datos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${k}, ${idioma}: la explicación acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = explica(it, ctx(idioma));
        const esperado = L.solucion(it).texto(idioma);
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
        assert.ok(fin(html).includes(esperado), fin(html));
        assert.ok(html.includes('<li>'), html);
      }
    });
  }
  test(`${idioma}: el feedback de una opción equivocada dice por qué es falsa`, () => {
    for (const it of generarN(L.generar4, 120, 500)) {
      const mala = L.opcionesDe(it).findIndex((_, i) => i !== L.correctaDe(it));
      const html = explica(it, ctx(idioma), mala);
      assert.ok(/chose|elegido/.test(html), html);
      assert.ok(!/undefined|NaN|\[object/.test(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Revisión de la tarea 83 (P2E): con el atípico, el «No lo sé» daba la media en fracción («hasta 67/3») y decía que quedaba
// «lejos del grupo» aunque apenas pasara al dato mayor; al añadir o quitar un dato, la media nueva también salía en fracción.
test('ej. 1 y 2: las medias que no son decimales cortos salen con «≈», y el atípico tira de la media «hacia él»', () => {
  for (const it of [...generarN(L.generar2, 8305, 1500), ...generarN(L.generar1, 8306, 1500)]) {
    for (const idioma of ['es', 'en']) {
      const h = explica(it, ctx(idioma));
      for (const m of h.matchAll(/\d+\/\d+(?! ≈)/g)) assert.fail(`fracción sin aproximar: ${m[0]} en ${h}`);
      assert.doesNotMatch(h, /lejos del grupo|away from the group/, h);
    }
  }
});
