// «No lo sé» en `2e-variaciones` (ficha 24 del reparto P2E): la explicación de cada ejercicio acaba en la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-variaciones/logica.js';
import * as X from '../practicas/2e-variaciones/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim();

const CASOS = [
  [1, L.generar1, L.respuesta1, X.explica1, X.unidadEj1],
  [2, L.generar2, L.respuesta2, X.explica2, X.unidadEj2],
  [3, L.generar3, L.respuesta3, X.explica3, X.unidadEj3],
  [4, L.generar4, L.respuesta4, X.explica4, X.unidadEj4],
];
for (const [n, gen, resp, explica, unidad] of CASOS) {
  test(`2e-variaciones · ejercicio ${n}: la explicación acaba en la respuesta`, () => {
    for (const idioma of IDIOMAS) for (const it of generar(gen, 900 + n)) {
      const html = explica(it, ctx(idioma));
      // Tarea 77: los euros, con dos cifras decimales si llevan céntimos («46,20 €»).
      const numero = unidad(it) === '€' ? X.dinero(resp(it), idioma) : X.fmt(resp(it), idioma);
      assert.equal(final(html, idioma), `${X.conUnidad(numero, unidad(it), idioma)}.`);
      assert.ok(limpio(html), html);
    }
  });
}
