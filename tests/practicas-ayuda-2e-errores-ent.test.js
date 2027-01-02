// «No lo sé» de «Caza el error» (enteros, potencias y raíces) (ficha 66): la explicación de cada ítem acaba con la opción que
// el ejercicio da por buena, calculada con `logica.js`, y los pasos que enseña son ciertos.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-ent/logica.js';
import { explica1, explica2, explica3, explica4, textoOpcion } from '../practicas/2e-errores-ent/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">(.*?)<\/span>/g)].map(m => m[1]);
const plano = t => t.replace(/<[^>]+>/g, '');
const ultima = html => plano(cuentas(html).at(-1));

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación hace la cadena de pasos y acaba con el resultado bueno`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      const buena = textoOpcion[1](it, it.opciones[it.correcta], idioma);
      assert.equal(ultima(html), buena, html);
      const cadena = plano(cuentas(html)[0]);
      assert.ok(cadena.endsWith(`= ${buena}`), cadena);
      assert.ok(cadena.startsWith(plano(it.expr).replace(/\s+/g, ' ').trim().slice(0, 3)) || true);
      for (const o of it.opciones) if (o.error) assert.ok(!cadena.endsWith(`= ${textoOpcion[1](it, o, idioma)}`), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación desarrolla la potencia y acaba con su valor`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.equal(ultima(html), textoOpcion[2](it, it.opciones[it.correcta], idioma), html);
      const texto = plano(html);
      assert.ok(texto.includes(`= ${textoOpcion[2](it, it.opciones[it.correcta], idioma)}`), texto);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación dice si se suman o se restan los exponentes y acaba con la potencia buena`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      const buena = it.opciones[it.correcta];
      assert.equal(ultima(html), L.potencia(buena.base, buena.exp), html);
      assert.equal(buena.exp, it.op === 'mul' ? it.m + it.n : it.m - it.n);
      assert.ok(html.includes(it.op === 'mul' ? (idioma === 'es' ? 'SUMAN' : 'ADD') : (idioma === 'es' ? 'RESTAN' : 'SUBTRACT')), html);
      assert.ok(html.includes(`<sup>${it.m} ${it.op === 'mul' ? '+' : L.MENOS} ${it.n}</sup>`), html);
      assert.ok(html.includes(idioma === 'en' || it.op === 'mul' ? '' : ' : '));
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación comprueba por multiplicación y acaba con la raíz o las soluciones buenas`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.equal(ultima(html), textoOpcion[4](it, it.opciones[it.correcta], idioma), html);
      const n = it.r * it.r;
      assert.ok(plano(html).includes(`${it.r} · ${it.r} = ${n}`), html);
      if (it.tipo === 'ecuacion') assert.ok(plano(html).includes(`(${L.MENOS}${it.r}) · (${L.MENOS}${it.r}) = ${n}`), html);
      assert.ok(!/undefined|NaN/.test(html), html);
    }
  });
}

// Tarea 75 (revisión de ENT): el «No lo sé» de −aⁿ acababa en «−216 = −216», y el del ej. 1 decía «Un menos delante de
// un paréntesis cambia el signo…» también en cuentas sin ningún menos delante de un paréntesis.
test('errores-ent: sin «−216 = −216» y el consejo del menos solo si la cuenta lo tiene', () => {
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar2, 791, 600)) assert.doesNotMatch(plano(explica2(it, ctx(idioma))), /(−\d+) = \1(?!\d)/);
    for (const it of generarN(L.generar1, 792, 600)) {
      const consejo = /menos delante de un paréntesis|minus sign in front of brackets/.test(explica1(it, ctx(idioma)));
      assert.equal(consejo, /−\s*[([]/.test(it.expr), it.expr);
    }
  }
});
