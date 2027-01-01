// «No lo sé» de «Crecimiento, máximos y mínimos» (ficha 36): la explicación de cada ítem acaba con la solución que el ejercicio da por buena.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-crecimiento/logica.js';
import { explica1, explica2, explica3, explica4, situacion, TX } from '../practicas/2e-crecimiento/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con todos los tramos correctos`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      const c = L.cortesDe(it.caso.grafica);
      for (const i of L.solucion1(it)) {
        assert.ok(fin(html).includes(L.txt(c[i], idioma)) && fin(html).includes(L.txt(c[i + 1], idioma)), html);
      }
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el punto correcto`, () => {
    for (const it of generarN(L.generar2, 102, 800)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(fin(html).includes(L.par(L.solucion2(it), idioma)), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la respuesta correcta`, () => {
    for (const it of generarN(L.generar3, 103, 800)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(fin(html).includes(it.modo === 'a-grafica' ? 'ABCD'[it.correcta] : situacion(it, it.perfil, idioma)), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con la respuesta correcta`, () => {
    for (const it of generarN(L.generar4, 104, 800)) {
      const html = explica4(it, ctx(idioma));
      if (it.modo === 'antes') {
        const cuenta = [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]).find(c => c.includes('−'));
        const [x, y] = cuenta.split('=')[0].split('−').map(p => Number(p.trim().replace(',', '.')));
        assert.equal(x - y, Number(L.txt(it.resp, 'en')), cuenta);
      }
      assert.ok(fin(html).includes(it.modo === 'quien' ? it.nombres[it.resp] : L.txt(it.resp, idioma)), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
