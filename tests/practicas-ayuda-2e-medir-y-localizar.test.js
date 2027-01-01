// «No lo sé» de «Medir y localizar» (ficha 63): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-medir-y-localizar/logica.js';
import * as G from '../practicas/_comun/geometria2.js';
import { explica1, explica2, explica3, explica4, explica5, TX, etiquetaOpcion } from '../practicas/2e-medir-y-localizar/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const plano = t => t.replace(/<[^>]*>/g, '').replace(/[  ]/g, ' ');
const solucion = html => plano(fin(html)).replace(/^(Solución|Solution): /, '');
const base = (html) => { assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html); assert.ok(!/undefined|NaN|\[object/.test(html), html); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: las cuentas acaban con la solución calculada por logica.js`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      base(html);
      assert.equal(solucion(html), plano(G.medidaTexto(L.solucion1(it), it.a, idioma)));
      assert.equal((html.match(/<li>/g) ?? []).length, 3);
    }
  });
  const casos = [
    [2, L.generar2, explica2, (it) => plano(it.opciones[it.correcta][idioma]), 102],
    [3, L.generar3, explica3, null, 103],
    [4, L.generar4, explica4, (it) => plano(etiquetaOpcion(4, it, it.correcta, idioma)), 104],
  ];
  for (const [k, gen, f, esperado, semilla] of casos) {
    test(`ej. ${k}, ${idioma}: explica y acaba con la solución`, () => {
      for (const it of generarN(gen, semilla, 1000)) {
        const html = f(it, ctx(idioma));
        base(html);
        if (esperado && it.modo !== 'magnitud' && it.modo !== 'unidad') assert.equal(solucion(html), esperado(it));
        if (k === 2 && it.modo === 'magnitud') assert.equal(solucion(html), plano(it.opciones[it.correcta][idioma]));
        if (k === 2 && it.modo === 'unidad') assert.equal(solucion(html), it.opciones[it.correcta].u);
        if (k === 3) assert.ok(solucion(html).includes(String(it.k ** it.d)), solucion(html));
      }
    });
  }
  test(`ej. 5, ${idioma}: explica y acaba con la casilla o el recorrido`, () => {
    for (const it of generarN(L.generar5, 105, 1000)) {
      const html = explica5(it, ctx(idioma));
      base(html);
      if (it.modo.startsWith('tocar')) assert.equal(solucion(html), L.casillaCorrecta(it));
      else assert.equal(solucion(html), plano(G.recorridoATexto(it.opciones[it.correcta].r, idioma)));
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
