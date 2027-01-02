// «No lo sé» de «Problemas con ecuaciones» (ficha 28): la explicación de cada ítem acaba con la solución que el ejercicio da por
// buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-problemas-ecuaciones/logica.js';
import { explica1, explica2, explica3, explica4, TX, TXT3, LETRAS, enunciado1, enunciado3 } from '../practicas/2e-problemas-ecuaciones/textos.js';
const enunciado = (it, idioma) => enunciado1(it, idioma).replace(/<[^>]+>/g, '');

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación resuelve el ítem y acaba con su solución`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      const { buena } = L.ecuaciones(L.PLANTILLAS[it.pl].familia, it.p);
      assert.ok(html.includes(`x = ${L.respuesta1(it).n}`) || html.includes(`x = €${L.respuesta1(it).n}`), html); // «€41» en inglés (tarea 78)
      assert.ok(html.includes(buena.t), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la cantidad del principio`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(html.includes(`x = ${L.resto2(it)} : `), html);
      assert.ok(html.includes(`= ${L.respuesta2(it).n}</span>`), html);
      assert.ok(html.includes(`${L.respuesta2(it).n} `) || html.includes(`€${L.respuesta2(it).n}<`), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la opción correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(TXT3[L.correcta3(it)][idioma]), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación da la letra de la opción correcta`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${LETRAS[L.correcta4(it)]}</span>`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 78 (revisión del tema ALG): «Llama x al número…» (era «a el»), «¿Con cuántos cromos se queda…?», «Junta los términos
// semejantes» si no hay paréntesis, euros delante en inglés («€164», también en las respuestas), «A rope 89 m long» (era
// «A 89 m rope»), el jardín es «de una casa» (el de 300-900 m de ancho es increíble sin discusión) y en él no se pregunta si la
// longitud es entera.
test('textos revisados en la tarea 78', () => {
  const todos = [[L.generar1, explica1, 781], [L.generar2, explica2, 782], [L.generar3, explica3, 783]];
  for (const [gen, ex, semilla] of todos) for (const it of generarN(gen, semilla, 1500)) {
    const es = ex(it, ctx('es')).replace(/<[^>]+>/g, ''), en = ex(it, ctx('en')).replace(/<[^>]+>/g, '');
    assert.ok(!/ a el /.test(es), es);
    assert.ok(!/\d €|€ (each|in total|left)/.test(en), en);
    if (/Quita los paréntesis/.test(es)) assert.ok(/\(/.test(es.split('Quita los paréntesis')[0]), es);
    if (it.ctx === 'jardin') assert.ok(!/se cuentan personas/.test(es) && !/we count/.test(en), es);
  }
  for (const it of generarN(L.generar1, 784, 3000)) {
    const es = enunciado(it, 'es'), en = enunciado(it, 'en');
    assert.ok(!/¿Cuántos cromos se queda/.test(es), es);
    assert.ok(!/\bA \d+ m rope/.test(en) && !/\d €|€ (each|in total|left)/.test(en), en);
  }
  for (const it of generarN(L.generar3, 785, 3000)) if (it.ctx === 'jardin') assert.ok(/de una casa/.test(enunciado3(it, 'es')) && /of a house/.test(enunciado3(it, 'en')));
});
