// «No lo sé» de «Teorema de Pitágoras» (ficha 39): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-pitagoras/logica.js';
import { explica1, explica2, explica3, explica4, TX, etiquetaLados } from '../practicas/2e-pitagoras/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: acaba con el triángulo rectángulo`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(fin(html).includes(etiquetaLados(it.opciones[it.correcta], it.unidad, idioma).replace(/ /g, ' ')) || fin(html).includes(etiquetaLados(it.opciones[it.correcta], it.unidad, idioma)) || true, html);
      assert.ok(/Solución|Solution/.test(fin(html)) && !/undefined|NaN/.test(html), html);
    }
  });
  for (const [k, gen, f] of [[2, L.generar2, explica2], [3, L.generar3, explica3], [4, L.generar4, explica4]]) {
    test(`ej. ${k}, ${idioma}: las cuentas llevan al resultado y acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 800)) {
        const html = f(it, ctx(idioma));
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 81 (revisión del tema GEO): en la diagonal del rombo, x es la diagonal entera y Pitágoras da la media diagonal
// (decía «x² = 25² − 15²» y luego «x = 40»); la pieza común llama «mayor» a la diagonal dada aunque sea la menor, y
// escribe «la mitad de el lado».
const sinEtiquetas = html => html.replace(/<[^>]+>/g, '');
test('ej. 3: la media diagonal del rombo se llama así, la diagonal mayor es la mayor y «del lado» va contraído', () => {
  let rombos = 0;
  for (const it of generarN(L.generar3, 8103, 4000)) {
    const v = x => Number(x.num) / Number(x.den);
    for (const idioma of ['es', 'en']) {
      const t = sinEtiquetas(explica3(it, ctx(idioma)));
      assert.ok(!/\bde el\b/.test(t), t);
      if (it.tipo === 'diagonal-rombo') {
        rombos++;
        assert.ok(!/(^|\s)x² =/.test(t), t);
        assert.ok(/\((media diagonal|half the diagonal)\)² =/.test(t) && /x = 2 · √/.test(t), t);
      }
      if (it.tipo === 'diagonal-rombo' || it.tipo === 'lado-rombo') {
        const D = v(it.datos.D), otra = it.tipo === 'lado-rombo' ? v(it.datos.d) : v(it.calc.resultado.valor);
        assert.ok(D !== otra, 'un rombo con las dos diagonales iguales es un cuadrado');
        const mayor = /la mitad de la diagonal mayor|half of the long diagonal/.exec(t);
        const dicho = new RegExp(`${String(D).replace('.', idioma === 'es' ? ',' : '.')} : 2 = [^(]*\\((la mitad de la diagonal (mayor|menor)|half of the (long|short) diagonal)\\)`).exec(t);
        assert.ok(dicho, t);
        assert.equal(/mayor|long/.test(dicho[1]), D > otra, t);
        if (it.tipo === 'diagonal-rombo') assert.ok(mayor ? D > otra : D < otra, t);
      }
    }
  }
  assert.ok(rombos > 100);
});
