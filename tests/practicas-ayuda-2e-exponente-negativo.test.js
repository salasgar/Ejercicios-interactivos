// «No lo sé» en `2e-exponente-negativo` (ficha 51 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { MENOS } from '../practicas/_comun/enteros.js';
import * as L from '../practicas/2e-exponente-negativo/logica.js';
import * as X from '../practicas/2e-exponente-negativo/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-exponente-negativo · ejercicio 1: la explicación acaba en el valor', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 601)) {
      const html = X.explica1(it, ctx(idioma));
      assert.equal(final(html, idioma), `${L.valorEj1(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-exponente-negativo · ejercicio 2: la explicación acaba en la fracción buena', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 602)) {
      const html = X.explica2(it, ctx(idioma));
      const b = L.respuestaEj2(it);
      assert.equal(final(html, idioma), `${b.num < 0 ? MENOS : ''}1/${b.den}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-exponente-negativo · ejercicio 3: la explicación acaba en 1/aᵏ con el k correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 603)) {
      const html = X.explica3(it, ctx(idioma));
      assert.equal(final(html, idioma), `1/${it.a}${L.exponenteEj3(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

// Tarea 75 (revisión de ENT): el feedback de un fallo decía «Tú has escrito …» y la explicación, sin decir qué había
// pasado (regla 4); y el «No lo sé» de −aⁿ repetía la expresión («−4⁻¹ = −4⁻¹ = −1/4¹ = −1/4»). Cada error con nombre
// tiene su frase en los dos idiomas, con números, y sale en el feedback; la explicación no repite ni escribe el exponente 1.
test('2e-exponente-negativo · el feedback de cada error con nombre dice qué ha pasado, y la explicación no se repite', () => {
  const fraccion = (n, d) => `${n < 0 ? MENOS : ''}${Math.abs(n)}/${d}`;
  const casos = [
    [1, L.generarEj1, it => L.erroresEj1(it).map(e => [e.id, String(e.valor)])],
    [2, L.generarEj2, it => L.erroresEj2(it).map(e => [e.id, fraccion(e.num, e.den)])],
    [3, L.generarEj3, it => L.erroresEj3(it).map(e => [e.id, String(e.valor)])],
  ];
  for (const [ej, gen, errores] of casos) {
    for (const it of generar(gen, 770 + ej, 600)) {
      for (const [id, escrito] of errores(it)) {
        const f = X.pistaError(ej, it, id);
        assert.ok(f && f.es && f.en && /\d/.test(f.es) && /\d/.test(f.en), `ej. ${ej}, ${id}: sin frase o sin números`);
        for (const idioma of IDIOMAS) {
          const html = X.feedback(ej, it, escrito, ctx(idioma), id);
          assert.ok(plano(html).includes(plano(f[idioma])) && limpio(html), `ej. ${ej}, ${id} (${idioma})`);
          assert.doesNotMatch(plano(f[idioma]), /potencia de potencia de la misma base/);
        }
      }
    }
  }
  const sup = html => html.replace(/<sup>/g, '^').replace(/<[^>]+>/g, '');
  for (const it of generar(L.generarEj2, 780, 600)) {
    for (const idioma of IDIOMAS) {
      const t = sup(X.explica2(it, ctx(idioma)));
      const expr = sup(X.expresion2(it));
      assert.ok(!t.includes(`${expr} = ${expr}`), t);
      assert.doesNotMatch(t, /\^1(?!\d)/, t);
    }
  }
});
