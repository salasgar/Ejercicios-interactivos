// «No lo sé» de «Rectas y modelos» (ficha 38): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js` y no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-rectas-y-modelos/logica.js';
import { explica1, explica2, explica3, enunciado2, unidad2, TX } from '../practicas/2e-rectas-y-modelos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const limpio = html => !/undefined|NaN|\[object|×/.test(html);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con m, n y la expresión`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(fin(html).includes(`m = ${L.txt(it.m, idioma)}`) && fin(html).includes(`n = ${L.txt(it.n, idioma)}`) && fin(html).includes(L.rectaTxt(it, idioma)), html);
      const [a, b] = L.puntosPendiente(it);
      assert.ok(html.includes(L.par(a, idioma)) && html.includes(L.par(b, idioma)), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el valor y su unidad`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      // Tarea 80: el dinero con céntimos, a dos cifras («11,50 €»).
      const valor = unidad2(it) === '€' && !it.resp.esEntera() ? it.resp.valor().toFixed(2).replace('.', idioma === 'en' ? '.' : ',') : L.txt(it.resp, idioma);
      assert.ok(fin(html).includes(`y = ${valor} ${unidad2(it)}`), html);
      assert.ok(html.includes(L.txt(it.x, idioma)) && limpio(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la opción correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(fin(html).includes('ABCD'[it.correcta]), html);
      if (it.modo !== 'expr-grafica') assert.ok(fin(html).includes(L.rectaDe(it.opciones[it.correcta], idioma)), html);
      assert.ok(limpio(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 80 (revisión del tema FUN): en el ej. 2, la función sin «1x» ni «−1x» («y = 1x + 4» → «y = x + 4») y el dinero con
// céntimos con dos cifras («3,50 €», «27,50 €»; salía «3,5 €»), en el enunciado y en la solución.
test('tarea 80: ej. 2 sin «1x» y con el dinero a dos cifras', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ');
  let uno = 0, centimos = 0;
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar2, 8020, 4000)) {
      const e = plano(enunciado2(it, idioma)), x = plano(explica2(it, ctx(idioma)));
      assert.doesNotMatch(x, /(^|[^\d,.])1x\b/, x);
      assert.doesNotMatch(`${e} ${x}`, /\d[,.]\d €/, `${e} | ${x}`);
      if (Math.abs(it.m.valor()) === 1) uno++;
      if (/\d[,.]\d\d €/.test(`${e} ${x}`)) centimos++;
    }
  }
  assert.ok(uno > 0 && centimos > 0, 'el barrido tiene que pasar por m = ±1 y por céntimos');
});
