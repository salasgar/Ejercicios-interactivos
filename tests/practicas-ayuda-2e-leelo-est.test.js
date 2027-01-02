// «No lo sé» de «Léelo en inglés» (estadística) (ficha 74): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena y enseña los pasos ciertos, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-leelo-est/logica.js';
import { explica1, explica2, explica3, explica4 } from '../practicas/2e-leelo-est/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">(.*?)<\/span>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
const buena = it => it.opciones[L.correctaDe(it)];

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación lista los cuatro términos y acaba con el significado bueno`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      for (const o of it.opciones) assert.ok(html.includes(L.terminoDe(o.id).en) && html.includes(L.terminoDe(o.id).es), html);
      const t = L.terminoDe(it.termino);
      assert.ok(cuentas(html).includes(t.es), html);
      assert.ok(html.trimEnd().endsWith(`${t.es}</span>.</p>`), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación da la notación, su lectura y la respuesta buena`, () => {
    for (const it of generarN(L.generar2, 102, 800, { idioma })) {
      const html = explica2(it, ctx(idioma));
      const c = cuentas(html);
      assert.ok(c.includes(L.FORMAS[it.forma].nota(it.tupla, it.idioma)), html);
      assert.ok(c.includes(L.FORMAS[it.forma].lee(it.tupla)), html);
      assert.ok(c.includes(buena(it).texto), html);
      assert.ok(html.includes('percent') && html.includes('point') && html.includes('equals'));
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la acción buena`, () => {
    for (const it of generarN(L.generar3, 103, 800)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(cuentas(html).includes(buena(it).texto), html);
      assert.ok(html.includes('find') && html.includes('bar chart'));
    }
  });
  test(`ej. 4, ${idioma}: la explicación completa la frase con la palabra buena y da su significado`, () => {
    for (const it of generarN(L.generar4, 104, 800)) {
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
        assert.ok(!/undefined|NaN|\.\./.test(t), t);
      }
    }
  }
});

// Revisión de la tarea 83 (P2E): en el ej. 3 (consignas, que son frases con su punto) salía «Has elegido Halla el primer
// cuartil de los datos 8, 7, 10, 3, 2, 6, 7..», con un punto de más.
test('ej. 3: «Has elegido …» sin dos puntos seguidos cuando la opción ya es una frase', async () => {
  const { feedback, textoOpcion } = await import('../practicas/2e-leelo-est/textos.js');
  let frases = 0;
  for (const it of generarN(L.generar3, 8323, 400)) {
    const idioma = it.idioma ?? 'es';
    for (const o of it.opciones) {
      const suya = textoOpcion(it, o, idioma), fb = feedback(suya, '', ctx(idioma));
      if (/\.$/.test(suya)) frases++;
      assert.doesNotMatch(fb, /[.?!](<\/span>)?\.<\/p>/, fb);
    }
  }
  assert.ok(frases > 0, 'sin opciones que sean frases');
});
