// «No lo sé» de «Sistemas gráficos» (ficha 32): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación, y cada paso que enseña es cierto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-sistema-grafico/logica.js';
import { explica1, explica2, explica3, TX, TIPOS } from '../practicas/2e-sistema-grafico/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const par = (p, idioma) => `(${L.numeroTexto(p[0])}, ${L.numeroTexto(p[1])})`;

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con la solución y sus puntos están en la recta`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      if (it.variante === 'tabla') {
        assert.ok(html.includes(`<span class="cuenta">y = ${L.numeroTexto(it.solucion)}</span>.`), html);
      } else {
        const pts = L.puntosDeLaExplicacion(it);
        assert.equal(pts.length, 2);
        for (const p of pts) {
          assert.ok(it.a * p[0] + it.b * p[1] === it.c);
          assert.ok(html.includes(`<span class="cuenta">${par(p, idioma)}</span>`) || html.includes(par(p, idioma)), html);
        }
        assert.notDeepEqual(pts[0], pts[1]);
      }
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el punto de corte y comprueba las dos rectas`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${par(L.corte2(it), idioma)}</span>.`), html);
      assert.equal((html.match(/✓/g) ?? []).length, 2, html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con el número de soluciones correcto`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      const frase = TIPOS[L.solucionesDe(it)].frase[idioma];
      assert.ok(html.endsWith(`<span class="cuenta">${frase}</span>.</p>`), html);
      for (const otro of L.TIPOS3.filter(t => t !== it.tipo)) assert.ok(!html.includes(`<span class="cuenta">${TIPOS[otro].frase[idioma]}</span>`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
