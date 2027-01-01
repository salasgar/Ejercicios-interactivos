// «No lo sé» de «Léelo en inglés» (funciones) (ficha 71): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena y enseña los pasos ciertos, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-leelo-fun/logica.js';
import { explica1, explica2, explica3, explica4 } from '../practicas/2e-leelo-fun/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">(.*?)<\/span>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
const buena = it => it.opciones[L.correctaDe(it)];

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación lista los cuatro términos y acaba con el significado bueno`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      for (const o of it.opciones) assert.ok(html.includes(L.terminoDe(o.id).en) && html.includes(L.terminoDe(o.id).es), html);
      const t = L.terminoDe(it.termino);
      assert.ok(cuentas(html).includes(t.es), html);
      assert.ok(html.endsWith(`${t.es}</span>.</p>`), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación da la notación, su lectura y la respuesta buena`, () => {
    for (const it of generarN(L.generar2, 102, 800)) {
      const html = explica2(it, ctx(idioma));
      const c = cuentas(html);
      assert.ok(c.includes(L.FORMAS[it.forma].nota(it.tupla)), html);
      assert.ok(c.includes(L.FORMAS[it.forma].lee(it.tupla)), html);
      assert.ok(c.includes(buena(it).texto), html);
      assert.ok(html.includes('plus') && html.includes('minus') && html.includes('equals') && html.includes('squared'));
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la acción buena`, () => {
    for (const it of generarN(L.generar3, 103, 800)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(cuentas(html).includes(buena(it).texto), html);
      assert.ok(html.includes('find') && html.includes('slope') && html.includes('vertex'));
    }
  });
  test(`ej. 4, ${idioma}: la explicación completa la frase con la palabra buena y da su significado`, () => {
    for (const it of generarN(L.generar4, 104, 800)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.includes(`<strong>${buena(it).texto}</strong>`), html);
      assert.ok(!html.includes('___'), html);
      assert.ok(html.includes(L.glosaDe(buena(it).texto)), html);
      for (const o of it.opciones) if (!o.correcta) assert.ok(!html.includes(`<strong>${o.texto}</strong>`));
    }
  });
}

test('ej. 3 (tarea 79 de 1.º): el glosario traduce al castellano también en inglés y no hay punto doble', () => {
  const rng = crearRng(7933);
  for (let i = 0; i < 1500; i++) {
    const idioma = i % 2 ? 'en' : 'es';
    const it = L.generar3(rng, { idioma, aciertos: 0, fallos: 0, puntos: 0, vidas: 5, anterior: null });
    const t = explica3(it, ctx(idioma)).replace(/<[^>]+>/g, '');
    assert.ok(!/[.?]\.\s*$/.test(t.trim()), t);
    assert.ok(!/\bfind = find\b/.test(t), t);
    assert.match(t, /find = halla/);
  }
});
