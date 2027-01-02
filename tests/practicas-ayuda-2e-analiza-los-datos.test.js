// «No lo sé» de «Analiza los datos» (ficha 50): la explicación de cada ítem acaba con la solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-analiza-los-datos/logica.js';
import { explica, TX } from '../practicas/2e-analiza-los-datos/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));

for (const idioma of ['es', 'en']) {
  for (const [k, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${k}, ${idioma}: la explicación acaba con la solución`, () => {
      for (const it of generarN(gen, 100 + k, 1000)) {
        const html = explica(it, ctx(idioma));
        const esperado = L.solucion(it).texto(idioma);
        assert.ok(/<ol class="pasos-ayuda">/.test(html) && /Solución|Solution/.test(fin(html)), html);
        assert.ok(!/undefined|NaN|\[object/.test(html), html);
        assert.ok(/<span class="cuenta">/.test(fin(html)), html);
        assert.ok(fin(html).includes(esperado), fin(html));
        assert.ok(html.includes('<li>'), html);
      }
    });
  }
  test(`${idioma}: el feedback de una opción equivocada dice por qué es falsa`, () => {
    for (const it of generarN(L.generar4, 120, 500)) {
      const mala = L.opcionesDe(it).findIndex((_, i) => i !== L.correctaDe(it));
      const html = explica(it, ctx(idioma), mala);
      assert.ok(/chose|elegido/.test(html), html);
      assert.ok(!/undefined|NaN|\[object/.test(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Revisión de la tarea 83 (P2E): con el atípico, el «No lo sé» daba la media en fracción («hasta 67/3») y decía que quedaba
// «lejos del grupo» aunque apenas pasara al dato mayor; al añadir o quitar un dato, la media nueva también salía en fracción.
test('ej. 1 y 2: las medias que no son decimales cortos salen con «≈», y el atípico tira de la media «hacia él»', () => {
  for (const it of [...generarN(L.generar2, 8305, 1500), ...generarN(L.generar1, 8306, 1500)]) {
    for (const idioma of ['es', 'en']) {
      const h = explica(it, ctx(idioma));
      for (const m of h.matchAll(/\d+\/\d+(?! ≈)/g)) assert.fail(`fracción sin aproximar: ${m[0]} en ${h}`);
      assert.doesNotMatch(h, /lejos del grupo|away from the group/, h);
    }
  }
});

// Revisión de la tarea 83 (P2E): en el ej. 4 salía «Has elegido El valor más repetido es 1..» (dos puntos seguidos),
// «Por tanto, «El valor más repetido es 2.» se sigue…» (punto dentro de las comillas) y «…es falsa: La mayor frecuencia…»
// (mayúscula tras los dos puntos).
test('ej. 4: sin punto dentro de las comillas, sin «: La», y «Has elegido …» sin dos puntos seguidos', async () => {
  const { feedback } = await import('../practicas/2e-analiza-los-datos/textos.js');
  for (const it of generarN(L.generar4, 8314, 600)) {
    const buena = L.correctaDe(it), n = L.opcionesDe(it).length;
    for (const idioma of ['es', 'en']) {
      const mala = (buena + 1) % n, html = explica(it, ctx(idioma), mala);
      assert.doesNotMatch(html, /\.[»”]/, html);
      assert.doesNotMatch(html, /(falsa|false): [A-ZÁÉÍÓÚ]/, html);
      const suya = L.etiqueta(it, mala, idioma), fb = feedback(suya, html, ctx(idioma), null, true);
      assert.doesNotMatch(fb, /[.?!](<\/span>)?\.<\/p>/, fb.slice(0, 200));
      assert.match(fb, /<\/span>\.?<\/p>/);
    }
  }
});

// Revisión de la tarea 83 (P2E), segunda pasada de Chrome: con los equipos salía «La mediana de el equipo B…», y tras
// «es falsa.» el dato de los grupos empezaba con minúscula («es falsa. rango: el equipo A = 4…»).
test('ej. 4: «del equipo», nunca «de el»; y tras «es falsa.», mayúscula', () => {
  let goles = 0;
  for (const it of generarN(L.generar4, 8324, 1500)) {
    if (it.ctx === 'goles' && it.modo === 'grupos') goles++;
    const n = L.opcionesDe(it).length, buena = L.correctaDe(it);
    for (let k = 0; k < n; k++) assert.doesNotMatch(L.etiqueta(it, k, 'es'), /\b(de|a) el\b/, L.etiqueta(it, k, 'es'));
    for (const idioma of ['es', 'en']) {
      const html = explica(it, ctx(idioma), (buena + 1) % n);
      assert.doesNotMatch(html, /\b(de|a) el\b/);
      assert.doesNotMatch(html, /(falsa|false)\. [a-záéíóú]/, html);
    }
  }
  assert.ok(goles > 0, 'sin ítems de dos equipos');
});

// Revisión de la tarea 83 (P2E): el paso de la media se leía «… = 88 x̄ = 88 : 26 = 44/13» (dos cuentas pegadas y la
// media en fracción, que hay que comparar con un entero). Ahora «… = 88; x̄ = 88 : 26 = 44/13 ≈ 3,38».
test('ej. 4: la media, separada de la suma y en decimal si es una fracción', () => {
  let vistas = 0;
  for (const it of generarN(L.generar4, 8334, 1500)) {
    if (it.modo !== 'tabla') continue;
    for (const idioma of ['es', 'en']) {
      const html = explica(it, ctx(idioma));
      assert.doesNotMatch(html, /\d x̄/, html);
      for (const m of html.matchAll(/x̄ = \d+ : \d+ = (\d+\/\d+)(.{0,3})/g)) { vistas++; assert.match(m[2], /^ ≈/, html); }
    }
  }
  assert.ok(vistas > 0, 'sin medias en fracción');
});
