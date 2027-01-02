// «No lo sé» de «Crecimiento, máximos y mínimos» (ficha 36): la explicación de cada ítem acaba con la solución que el ejercicio da por buena.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-crecimiento/logica.js';
import { explica1, explica2, explica3, explica4, enunciado4, situacion, TX } from '../practicas/2e-crecimiento/textos.js';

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

// Tarea 80 (revisión del tema FUN): en el ej. 4 el español no concuerda con nombres que no sabe de quién son («Nora y Olga
// salen juntos… cada uno») y la pregunta de «cuánto antes» se lee bien; en inglés, la frase de la solución del ej. 3 va entre
// comillas inglesas; los tramos del ej. 1 se dicen «de 0 a 3 semanas» (era «0 semanas a 3 semanas»).
test('tarea 80: textos del ej. 4 sin «juntos» ni «cada uno», comillas del ej. 3 por idioma y tramos «de … a …» en el ej. 1', () => {
  const sinEtiquetas = h => h.replace(/<[^>]+>/g, ' ');
  for (const it of generarN(L.generar4, 8004, 600)) {
    const es = sinEtiquetas(enunciado4(it, 'es'));
    assert.doesNotMatch(es, /juntos|juntas|cada uno|antes llegó que/);
    if (it.modo === 'antes') assert.match(es, /¿Cuántos minutos antes que \S+ llegó\?/);
  }
  for (const it of generarN(L.generar3, 8003, 600)) {
    if (it.modo !== 'a-situacion') continue;
    assert.match(explica3(it, ctx('en')), /“[^”«»]+”/);
    assert.match(explica3(it, ctx('es')), /«[^»“”]+»/);
  }
  for (const it of generarN(L.generar1, 8001, 300)) {
    const es = sinEtiquetas(explica1(it, ctx('es'))), en = sinEtiquetas(explica1(it, ctx('en')));
    assert.match(es, /(crece|decrece): de \d+ a \d+/);
    assert.match(en, /(increasing|decreasing): from \d+ to \d+/);
  }
});
