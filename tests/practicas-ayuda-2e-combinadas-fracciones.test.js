// «No lo sé» en `2e-combinadas-fracciones` (ficha 17 del reparto P2E): la explicación de cada ejercicio lleva la solución del
// ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto, MENOS } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-combinadas-fracciones/logica.js';
import * as X from '../practicas/2e-combinadas-fracciones/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');
const texto = r => (typeof r === 'number' ? String(r).replace('-', MENOS) : aTexto(r));

const casos = [
  ['ejercicio 1', L.generarEj1, X.explica1, L.respuestaEj1, 701],
  ['ejercicio 2', L.generarEj2, X.explica2, L.respuestaEj2, 702],
  ['ejercicio 3', L.generarEj3, X.explicaPasos, L.respuestaEj3, 703],
  ['ejercicio 4', L.generarEj4, X.explicaPasos, L.respuestaEj4, 704],
];

for (const [nombre, generador, explica, respuesta, semilla] of casos) {
  test(`2e-combinadas-fracciones · ${nombre}: la explicación acaba en la solución que la lógica da por buena`, () => {
    for (const idioma of IDIOMAS) {
      for (const it of generar(generador, semilla)) {
        const html = explica(it, ctx(idioma));
        assert.equal(final(html, idioma), `${texto(respuesta(it))}.`);
        assert.ok(limpio(html), html);
      }
    }
  });
}

// Revisión del tema (tarea 76 del reparto P2E): en «(−2)³ = −8» el menos del resultado es U+2212, no el guion.
test('2e-combinadas-fracciones · ejercicio 1: con base negativa, ningún número lleva el guion como signo menos', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 761, 1500)) {
      const html = X.explica1(it, ctx(idioma));
      assert.ok(!/-\d/.test(plano(html)), plano(html));
    }
  }
});
