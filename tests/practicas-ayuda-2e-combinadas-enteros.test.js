// «No lo sé» en 2e-combinadas-enteros: cada explicación acaba con la respuesta que el ejercicio da por buena,
// calculada aquí con el módulo de lógica y no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { fmt } from '../practicas/_comun/enteros.js';
import * as L from '../practicas/2e-combinadas-enteros/logica.js';
import * as X from '../practicas/2e-combinadas-enteros/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, t: T[idioma], tt: obj => obj[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const N = 1000;
const FIN = { es: 'La respuesta es', en: 'The answer is' };
const EXPLICA = [X.explicaCorchetes, X.explicaRadicales, X.explicaProblema, X.explicaMental];

function final(html, idioma, que) {
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×/, `${que}: ${plano(html)}`);
  const m = html.match(new RegExp(`${FIN[idioma]} <span class="cuenta">(.*?)</span>\\.</p>$`));
  assert.ok(m, `${que}: no acaba con la respuesta — ${plano(html)}`);
  return plano(m[1]);
}

for (let n = 1; n <= 4; n++) {
  test(`ej. ${n}: la explicación acaba con la respuesta de la lógica, en es y en en`, () => {
    const rng = crearRng(700 + n);
    for (let i = 0; i < N; i++) {
      const item = L.generar(n, rng);
      const bien = L.respuestaDe(n, item);
      for (const idioma of IDIOMAS) {
        const r = final(EXPLICA[n - 1](item, ctx(idioma)), idioma, `ej${n} ${idioma}`);
        const esperado = n === 3 ? `${fmt(bien)}${L.CONTEXTOS[item.ctx].unidad ? ` ${L.CONTEXTOS[item.ctx].unidad}` : ''}` : fmt(bien);
        assert.equal(r, esperado, `ej${n} ${idioma}: ${plano(EXPLICA[n - 1](item, ctx(idioma)))}`);
      }
    }
  });
}

test('ej. 3: el enunciado y el significado del signo salen limpios en los dos idiomas', () => {
  const rng = crearRng(99);
  for (let i = 0; i < N; i++) {
    const item = L.generar(3, rng);
    for (const idioma of IDIOMAS) {
      const t = `${X.textoProblema(item, idioma)} ${X.significado(item, idioma)}`;
      assert.doesNotMatch(t, /undefined|NaN|\[object|null|×/, t);
    }
  }
});
