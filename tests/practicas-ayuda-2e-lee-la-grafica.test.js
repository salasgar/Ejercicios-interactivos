// «No lo sé» de «Lee la gráfica» (ficha 35): la explicación de cada ítem acaba con la solución que el ejercicio da por buena.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as G from '../practicas/_comun/graficas.js';
import * as L from '../practicas/2e-lee-la-grafica/logica.js';
import { explica1, explica2, explica3, explica4, TX, etiquetaOpcion3 } from '../practicas/2e-lee-la-grafica/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con el valor pedido y con su unidad`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      const e = G.ejesDe(it.ctx, it.caso, idioma)[it.modo === 'y-de-x' ? 'y' : 'x'];
      assert.ok(fin(html).includes(L.txt(it.resp, idioma)), html);
      if (e.unidad) assert.ok(fin(html).includes(e.unidad), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el intervalo correcto`, () => {
    for (const it of generarN(L.generar2, 102, 800)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(cuentas(html).some(c => c.includes(G.intervaloATexto(L.solucion2(it), idioma))), html);
      assert.ok(fin(html).includes(G.intervaloATexto(L.solucion2(it), idioma)), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la respuesta correcta y la discontinua señala el salto`, () => {
    for (const it of generarN(L.generar3, 103, 800)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(fin(html).includes(etiquetaOpcion3(it.correcta, idioma)), html);
      if (it.tipo === 'discontinua') assert.ok(/salto|jump/.test(html) && /=|entre|between/.test(html), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con todos los puntos de corte`, () => {
    for (const it of generarN(L.generar4, 104, 800)) {
      const html = explica4(it, ctx(idioma));
      for (const p of it.cortes) assert.ok(fin(html).includes(L.par(p, idioma)), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
