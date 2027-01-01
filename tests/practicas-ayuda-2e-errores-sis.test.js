// «No lo sé» de «Caza el error» (sistemas) (ficha 70): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena, calculada con `logica.js` (y por otro camino con los datos del ítem), y los pasos que enseña son ciertos.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-sis/logica.js';
import { htmlSistema } from '../practicas/2e-problemas-sistemas/logica.js';
import { explica1, explica2, explica3, explica4, textoOpcion } from '../practicas/2e-errores-sis/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación despeja paso a paso y acaba con el despeje bueno, no con los errores`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      const c = cuentas(html);
      assert.ok(c.includes(L.textoDespeje({ p: -it.a, q: it.c, d: it.b, forma: 'frac' }, idioma)), html);
      assert.ok(c.includes(L.textoDespeje(it.opciones[it.correcta], idioma)));
      assert.ok(c[0].includes(`= ${it.c < 0 ? L.MENOS : ''}`) || c[0].includes(' = '), c[0]);
      for (const o of it.opciones) if (o.error) assert.ok(!c.includes(L.textoDespeje(o, idioma)) || L.textoDespeje(o, idioma) === L.textoDespeje(it.opciones[it.correcta], idioma), html);
      assert.ok(!/undefined|NaN|\+ ·/.test(html), html);
      assert.ok(html.includes(idioma === 'en' ? '÷' : ':'));
    }
  });
  test(`ej. 2, ${idioma}: la explicación dice si se suma o se resta y acaba con la ecuación buena`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      const buena = it.opciones[it.correcta];
      assert.ok(cuentas(html).includes(L.textoReduccion(buena)), html);
      assert.ok(html.includes(it.s === 1 ? (idioma === 'es' ? 'suman' : 'add') : (idioma === 'es' ? 'restan' : 'subtract')), html);
      // segundo camino: sumar o restar los dos miembros da la misma ecuación
      const [[a1, b1, c1], [a2, b2, c2]] = L.sistemaDe(it);
      const s = b1 === -b2 ? 1 : -1;
      assert.deepEqual([a1 + s * a2, c1 + s * c2], [buena.A, buena.C]);
      assert.ok(!/undefined|NaN|\+ ·/.test(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación comprueba las dos ecuaciones con ✓ y da el par bueno`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(cuentas(html).includes(L.textoPar({ x: it.x0, y: it.y0 }, idioma)), html);
      assert.equal(textoOpcion[3](it, it.opciones[it.correcta], idioma), L.textoPar({ x: it.x0, y: it.y0 }, idioma));
      assert.equal((html.match(/✓/g) ?? []).length, 2);
      assert.ok(cuentas(html).some(c => c.includes(`= ${L.num(it.c1)} ✓`)) && cuentas(html).some(c => c.includes(`= ${L.num(it.c2)} ✓`)), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación trae el sistema correcto del problema`, () => {
    for (const it of generarN(L.generar4, 104, 500)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.includes(htmlSistema(it.d.eqs, idioma)), html);
      for (const o of it.opciones) if (o.error) assert.ok(!html.includes(htmlSistema(o.eqs, idioma)));
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
}

test('ej. 2 y 3 (tarea 79): paréntesis solo en los negativos, sin «1·» y sin «y y y»', () => {
  const rng = crearRng(7934);
  for (let i = 0; i < 2000; i++) {
    const it2 = L.generar2(rng), it3 = L.generar3(rng);
    for (const idioma of ['es', 'en']) {
      const t = (explica2(it2, ctx(idioma)) + explica3(it3, ctx(idioma))).replace(/<[^>]+>/g, '');
      assert.ok(!/\((\d+x?)\)/.test(t), t);
      assert.ok(!/(^|[^\d])1·/.test(t), t);
      assert.ok(!/\by y y\b/.test(t), t);
    }
  }
});
