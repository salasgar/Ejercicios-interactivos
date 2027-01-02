// «No lo sé» de «Población, muestra y variables» (ficha 46): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-poblacion-y-variables/logica.js';
import { explica, TX } from '../practicas/2e-poblacion-y-variables/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3]]) {
    test(`ej. ${k}, ${idioma}: la explicación acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = explica(it, ctx(idioma));
        const esperado = it.ej === 1 ? L.ESTUDIOS[it.estudio][it.pide][idioma]
          : it.ej === 2 ? L.etiqueta2(L.VARIABLES[it.variable].tipo, idioma)
            : L.etiqueta3(it, it.correcta, idioma);
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
        assert.ok(fin(html).includes(esperado), fin(html));
        assert.ok(html.includes('<li>'), html);
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Revisión de la tarea 83 (P2E): «En este estudio: 0, 1, 2, 3….» (punto tras los puntos suspensivos) y la pregunta vaga
// explicada con «bastante» o «mucho» aunque dijera «con frecuencia» o «¿Qué tal el recreo?».
test('el «No lo sé» no pone punto tras «…» y no cita palabras que la pregunta vaga no tiene', async () => {
  const L = await import('../practicas/2e-poblacion-y-variables/logica.js');
  const { explica } = await import('../practicas/2e-poblacion-y-variables/textos.js');
  const { crearRng } = await import('../practicas/_comun/rng.js');
  const rng = crearRng(8302);
  for (let i = 0; i < 2000; i++) {
    const it = i % 2 ? L.generar1(rng) : L.generar3(rng);
    for (const idioma of ['es', 'en']) {
      const h = explica(it, { idioma, tt: o => o[idioma] });
      assert.doesNotMatch(h, /…\./, h);
      assert.doesNotMatch(h, /«bastante» o «mucho»|“a lot” differently/, h);
    }
  }
});

// Revisión de la tarea 83 (P2E): si lo elegido es una pregunta (ej. 3), «Has elegido ¿Qué tal el recreo?.» llevaba un
// punto de más.
test('ej. 3: «Has elegido …» sin un punto detrás de una pregunta', async () => {
  const { feedback } = await import('../practicas/2e-poblacion-y-variables/textos.js');
  let preguntas = 0;
  for (const it of generarN(L.generar3, 8313, 600)) {
    for (const idioma of ['es', 'en']) {
      for (let k = 0; k < it.opciones.length; k++) {
        const suya = L.etiqueta(it, k, idioma), fb = feedback(suya, '', ctx(idioma));
        if (/\?$/.test(suya)) preguntas++;
        assert.doesNotMatch(fb, /[.?!](<\/span>)?\.<\/p>/, fb);
      }
    }
  }
  assert.ok(preguntas > 0, 'sin ítems con preguntas de opción');
});
