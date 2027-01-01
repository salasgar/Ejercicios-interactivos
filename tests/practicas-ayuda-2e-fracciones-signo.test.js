// «No lo sé» en `2e-fracciones-signo` (ficha 16 del reparto P2E): la explicación de cada ejercicio lleva la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-fracciones-signo/logica.js';
import * as X from '../practicas/2e-fracciones-signo/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

const casos = [
  ['ejercicio 1', L.generarEj1, X.explica1, L.respuestaEj1, 701],
  ['ejercicio 2', L.generarEj2, X.explica2, L.respuestaEj2, 702],
  ['ejercicio 3', L.generarEj3, X.explica3, L.respuestaEj3, 703],
  ['ejercicio 4', L.generarEj4, X.explica4, L.respuestaEj4, 704],
];

for (const [nombre, generador, explica, respuesta, semilla] of casos) {
  test(`2e-fracciones-signo · ${nombre}: la explicación acaba en la solución que la lógica da por buena`, () => {
    for (const idioma of IDIOMAS) {
      for (const it of generar(generador, semilla)) {
        const html = explica(it, ctx(idioma));
        assert.equal(final(html, idioma), `${aTexto(respuesta(it))}.`);
        assert.ok(limpio(html), html);
      }
    }
  });
}
