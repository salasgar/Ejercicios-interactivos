// «No lo sé» en `2e-lenguaje-algebraico` (ficha 25 del reparto P2E): la explicación de cada ejercicio acaba en la solución
// del ítem. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas. Se lee la expresión final con el lector de la base.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { leerExpresion } from '../practicas/_comun/polinomios.js';
import * as L from '../practicas/2e-lenguaje-algebraico/logica.js';
import * as X from '../practicas/2e-lenguaje-algebraico/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim().replace(/\.$/, '');

const CASOS = [
  [1, L.generar1, L.respuesta1, X.explica1],
  [2, L.generar2, L.respuesta2, X.explica2],
  [4, L.generar4, L.respuesta4, X.explica4],
];
for (const [n, gen, resp, explica] of CASOS) {
  test(`2e-lenguaje-algebraico · ejercicio ${n}: la explicación acaba en la respuesta`, () => {
    for (const idioma of IDIOMAS) for (const it of generar(gen, 900 + n)) {
      const html = explica(it, ctx(idioma));
      const r = leerExpresion(final(html, idioma));
      assert.ok(r.ok, `${final(html, idioma)} no se lee`);
      assert.ok(r.valor.equals(resp(it)), `${final(html, idioma)} ≠ respuesta de ${JSON.stringify(it)}`);
      assert.ok(limpio(html), html);
    }
  });
}

test('2e-lenguaje-algebraico · ejercicio 3: la explicación acaba en el papel de la letra', () => {
  for (const idioma of IDIOMAS) for (const it of generar(L.generar3, 903)) {
    const html = explica3(it, idioma);
    assert.equal(final(html, idioma), plano(X.ROL[L.respuesta3(it)][idioma]));
    assert.ok(limpio(html), html);
  }
});
function explica3(it, idioma) { return X.explica3(it, ctx(idioma)); }

test('2e-lenguaje-algebraico · ejercicio 3: «incógnita» se comprueba con su valor y «número» con dos valores', () => {
  for (const it of generar(L.generar3, 913)) {
    const [izq, der] = L.miembros3(it) ?? [];
    if (!izq) continue;
    const a = leerExpresion(izq).valor, b = leerExpresion(der).valor;
    if (it.rol === 'numero') assert.ok(a.equals(b), `${izq} ≠ ${der}`);
    else assert.ok(!a.equals(b));
  }
});

test('2e-lenguaje-algebraico · las explicaciones de los errores con nombre tienen pista', () => {
  for (const id of Object.keys(L.ERRORES_PROPIOS)) assert.ok(X.pistaDe(id), `falta la pista de ${id}`);
  assert.equal(X.pistaDe('otro-error'), null);
});
