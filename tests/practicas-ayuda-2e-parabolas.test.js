// «No lo sé» de «Parábolas» (ficha 61): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js` y no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-parabolas/logica.js';
import { explica1, explica2, explica3, explica4, ETIQUETAS3, ETIQUETAS4, TX, puntosDeSolucion, tablaSituacion } from '../practicas/2e-parabolas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const limpio = html => !/undefined|NaN|\[object|×/.test(html);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con el valor, la gráfica o los tres puntos`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      if (it.modo === 'valor') assert.ok(fin(html).includes(`y = ${L.txt(it.resp, idioma)}`), html);
      else if (it.modo === 'grafica') assert.ok(fin(html).includes('ABCD'[it.correcta]), html);
      else for (const p of puntosDeSolucion(it)) assert.ok(fin(html).includes(L.par(p, idioma)), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el vértice, el eje o máximo/mínimo`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      if (it.modo.startsWith('vertice')) assert.ok(fin(html).includes(L.par(it.resp, idioma)), html);
      else if (it.modo === 'eje') assert.ok(fin(html).includes(`x = ${L.txt(it.resp, idioma)}`), html);
      else assert.ok(fin(html).includes(it.resp === 'maximo' ? (idioma === 'es' ? 'un máximo' : 'a maximum') : (idioma === 'es' ? 'un mínimo' : 'a minimum')), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con el tipo correcto`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(fin(html).includes(ETIQUETAS3[it.tipo][idioma]), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con el modelo correcto`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(fin(html).includes(ETIQUETAS4[it.tipo][idioma]), html);
      assert.ok(limpio(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 80 (revisión del tema FUN): sin «+ 0» al sustituir (vértice de y = 2x² − 4x), sin « ; » con espacio delante, el aviso
// de «un número negativo al cuadrado» solo con x negativa, la tabla de «dibujar» con sus cuentas, la del ej. 4 con el objeto
// del enunciado («Tiles…» con «Side (tiles)», no «counters») y, en inglés, siempre «y = mx + n», como la infografía y el resto del tema.
test('tarea 80: textos del «No lo sé» y de la tabla del ej. 4', () => {
  const plano = h => h.replace(/<[^>]+>/g, '');
  for (const idioma of ['es', 'en']) {
    let c0 = 0;
    for (const it of generarN(L.generar1, 8101, 2000)) {
      const x = plano(explica1(it, ctx(idioma)));
      assert.doesNotMatch(x, /\+ 0\b| ;/, x);
      if (it.modo === 'valor') assert.equal(/negativ/.test(x), it.x < 0, x);
      if (it.modo === 'dibujar') for (const [px, py] of puntosDeSolucion(it)) assert.ok(x.includes(`x = ${L.txt(px, idioma)}: y = `) && x.includes(L.par([px, py], idioma)), x);
    }
    for (const it of generarN(L.generar2, 8102, 2000)) {
      const x = plano(explica2(it, ctx(idioma)));
      assert.doesNotMatch(x, /\+ 0\b/, x);
      if (it.modo === 'vertice-expr' && it.c === 0) c0++;
    }
    assert.ok(c0 > 0, 'el barrido tiene que pasar por un vértice con c = 0');
    for (const it of generarN(L.generar4, 8104, 2000)) {
      if (it.ctx !== 'fichas' || it.modo !== 'tabla') continue;
      const t = plano(tablaSituacion(it, idioma)).toLowerCase();
      const nombre = { fichas: { es: 'fichas', en: 'counters' }, baldosas: { es: 'baldosas', en: 'tiles' }, cromos: { es: 'cromos', en: 'cards' } }[it.datos.objeto][idioma];
      assert.ok(t.includes(nombre), `${it.datos.objeto}: ${t}`);
    }
  }
  for (const it of [...generarN(L.generar3, 8103, 800), ...generarN(L.generar4, 8105, 800)]) {
    const x = plano((it.ej === 3 ? explica3 : explica4)(it, ctx('en')));
    assert.doesNotMatch(x, /mx \+ c/, x);
  }
});
