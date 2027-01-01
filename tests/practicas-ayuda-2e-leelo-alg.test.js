// «No lo sé» de «Léelo en inglés» (álgebra y ecuaciones) (ficha 69): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena y enseña los pasos ciertos, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-leelo-alg/logica.js';
import { explica1, explica2, explica3, explica4 } from '../practicas/2e-leelo-alg/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">(.*?)<\/span>/g)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
const buena = it => it.opciones[L.correctaDe(it)];

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación lista los cuatro términos y acaba con el significado bueno`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      for (const o of it.opciones) assert.ok(html.includes(L.terminoDe(o.id).en) && html.includes(L.terminoDe(o.id).es), html);
      const t = L.terminoDe(it.termino);
      assert.ok(cuentas(html).includes(t.es), html);
      assert.ok(html.trimEnd().endsWith(`${t.es}</span>.</p>`), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación da la notación, su lectura y la respuesta buena`, () => {
    for (const it of generarN(L.generar2, 102, 1000, { idioma })) {
      const html = explica2(it, ctx(idioma));
      const c = cuentas(html);
      assert.ok(c.includes(L.FORMAS[it.forma].nota(it.tupla)), html);
      assert.ok(c.includes(L.FORMAS[it.forma].lee(it.tupla)), html);
      assert.ok(c.includes(buena(it).texto), html);
      assert.ok(html.trimEnd().endsWith('</span>.</p>'));
      const regla = { monomio: 'squared', lineal: 'plus', ecuacion: 'equals', 'dos-miembros': 'equals', fraccion: 'over', parentesis: 'brackets', cuadrado: 'squared', cuadratica: 'equals zero' }[it.forma];
      assert.ok(html.includes(regla), `${it.forma}: ${html}`);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la acción buena`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(cuentas(html).includes(buena(it).texto), html);
      assert.ok(html.includes('simplify') && html.includes('factorise') && html.includes('nth term') && html.includes('both sides'));
    }
  });
  test(`ej. 4, ${idioma}: la explicación completa la frase con la palabra buena y da su significado`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.includes(`<strong>${buena(it).texto}</strong>`), html);
      assert.ok(!html.includes('___'), html);
      const g = L.glosaDe(buena(it).texto);
      if (g) assert.ok(html.includes(g), html);
      for (const o of it.opciones) if (!o.correcta) assert.ok(!html.includes(`<strong>${o.texto}</strong>`));
    }
  });
}

test('sin huecos, sin «undefined» ni puntos dobles en las explicaciones', () => {
  for (const [g, ex] of [[L.generar1, explica1], [L.generar2, explica2], [L.generar3, explica3], [L.generar4, explica4]]) {
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 7, 500, { idioma })) {
        const t = ex(it, ctx(idioma)).replace(/<[^>]+>/g, '');
        assert.ok(!/undefined|NaN|\.\.(?!\.)|×/.test(t), t);
      }
    }
  }
});
