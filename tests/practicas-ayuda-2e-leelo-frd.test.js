// «No lo sé» de «Léelo en inglés» (fracciones y decimales) (ficha 67): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena y enseña los pasos ciertos, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-leelo-frd/logica.js';
import { explica1, explica2, explica3, explica4 } from '../practicas/2e-leelo-frd/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">(.*?)<\/span>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
const sinBarra = t => t.replace(/\u0305/g, '');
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
      assert.ok(c.map(sinBarra).includes(sinBarra(L.FORMAS[it.forma].nota(it.tupla, it.idioma).replace(/<[^>]+>/g, ''))), html);
      assert.ok(c.includes(L.FORMAS[it.forma].lee(it.tupla)), html);
      assert.ok(c.map(sinBarra).includes(sinBarra(buena(it).texto)), html);
      const regla = { porcentaje: 'percent', decimal: 'point', periodico: 'recurring', fraccion: 'halves', mixto: 'and' }[it.forma];
      assert.ok(html.includes(regla), `${it.forma}: ${html}`);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la acción buena`, () => {
    for (const it of generarN(L.generar3, 103, 800)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(cuentas(html).includes(buena(it).texto), html);
      assert.ok(html.includes('simplify') && html.includes('numerator') && html.includes('number line'));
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

// Revisión del tema (tarea 76 del reparto P2E): la regla del número mixto decía «the whole part, and and the fraction».
test('ej. 2: la regla del número mixto no repite «and and» ni «y y»', () => {
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar2, 762, 1500, { idioma })) {
      const texto = explica2(it, ctx(idioma)).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
      assert.ok(!/\band and\b|\by y\b/.test(texto), texto);
    }
  }
});
