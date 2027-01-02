// «No lo sé» en `2e-potencias` (ficha 14 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { MENOS } from '../practicas/_comun/enteros.js';
import * as L from '../practicas/2e-potencias/logica.js';
import * as X from '../practicas/2e-potencias/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-potencias · ejercicio 1: la explicación acaba en el valor', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 501)) {
      const html = X.explica1(it, ctx(idioma));
      const v = L.valorEj1(it);
      assert.equal(final(html, idioma), `${v < 0 ? MENOS : ''}${Math.abs(v)}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 2: la explicación acaba en la potencia con el exponente correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 502)) {
      const html = X.explica2(it, ctx(idioma));
      assert.equal(final(html, idioma), `${it.a}${L.exponenteEj2(it)}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 3: la explicación acaba en la base y el exponente correctos', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 503)) {
      const html = X.explica3(it, ctx(idioma));
      const r = L.respuestaEj3(it);
      assert.equal(final(html, idioma), `${r.base}${r.exp}.`);
      assert.ok(limpio(html));
    }
  }
});

test('2e-potencias · ejercicio 4: la explicación acaba en la potencia con el exponente correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 504)) {
      const html = X.explica4(it, ctx(idioma));
      assert.equal(final(html, idioma), `${it.c}${L.exponenteEj4(it)}.`);
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

// Tarea 75 (revisión de ENT): el feedback de un fallo decía «Tú has escrito …» y la explicación, sin decir qué había
// pasado (regla 4 de las prácticas); y el «No lo sé» de −aⁿ acababa en «−125 = −125». Cada error con nombre tiene su
// frase en los dos idiomas, con un número del ítem, y sale en el feedback de ese fallo.
test('2e-potencias · el feedback de cada error con nombre dice qué ha pasado, con los números del ítem', () => {
  const numeros = t => new Set(plano(t).match(/\d+/g) ?? []);
  const casos = [
    [1, L.generarEj1, L.erroresEj1, (it, e) => X.feedback1(it, e.valor, ctx('es')), (it, e) => X.feedback1(it, e.valor, ctx('en'))],
    [2, L.generarEj2, L.erroresEj2, (it, e) => X.feedbackCasillas(2, it, e.base, e.exp, ctx('es')), (it, e) => X.feedbackCasillas(2, it, e.base, e.exp, ctx('en'))],
    [3, L.generarEj3, L.erroresEj3, (it, e) => X.feedbackCasillas(3, it, e.base, e.exp, ctx('es')), (it, e) => X.feedbackCasillas(3, it, e.base, e.exp, ctx('en'))],
    [4, L.generarEj4, L.erroresEj4, (it, e) => X.feedbackCasillas(4, it, e.base, e.exp, ctx('es')), (it, e) => X.feedbackCasillas(4, it, e.base, e.exp, ctx('en'))],
  ];
  for (const [ej, gen, errores, fbEs, fbEn] of casos) {
    for (const it of generar(gen, 750 + ej, 600)) {
      const delItem = numeros([...Object.values(it).filter(v => typeof v === 'number'), ...(ej === 1 ? [L.valorEj1(it)] : [])].join(' '));
      for (const e of errores(it)) {
        const f = X.pistaError(ej, it, e.id);
        assert.ok(f && f.es && f.en, `ej. ${ej}, ${e.id}: sin frase`);
        const derivados = new Set([...delItem, ...[...delItem].flatMap(a => [...delItem].map(b => String(Number(a) ** Number(b))))]);
        assert.ok([...numeros(f.es)].some(n => derivados.has(n)) || e.id === 'olvida-el-menos-de-fuera', `ej. ${ej}, ${e.id}: la frase no lleva números del ítem: ${f.es}`);
        assert.ok(plano(fbEs(it, e)).includes(plano(f.es)), `ej. ${ej}, ${e.id}: la frase no sale en el feedback`);
        assert.ok(plano(fbEn(it, e)).includes(plano(f.en)), `ej. ${ej}, ${e.id}: la frase no sale en el feedback (en)`);
        assert.ok(limpio(fbEs(it, e)) && limpio(fbEn(it, e)) && !/\u0000/.test(f.es + f.en));
      }
    }
  }
  for (const it of generar(L.generarEj1, 760, 300)) for (const idioma of IDIOMAS) assert.doesNotMatch(plano(X.explica1(it, ctx(idioma))), /(−\d+) = \1\b/);
});
