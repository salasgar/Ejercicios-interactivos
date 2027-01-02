// «No lo sé» de «Ecuaciones de segundo grado» (ficha 29): la explicación de cada ítem acaba con la solución que el ejercicio
// da por buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-segundo-grado/logica.js';
import { explica1, explica2, explica3, explica4, TX } from '../practicas/2e-segundo-grado/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con a, b y c`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${L.textoCoeficientes(it)}</span>`), html);
    }
  });
  for (const [nombre, gen, ex, semilla] of [['2', L.generar2, explica2, 102], ['3', L.generar3, explica3, 103], ['4', L.generar4, explica4, 104]]) {
    test(`ej. ${nombre}, ${idioma}: la explicación resuelve el ítem y da sus soluciones`, () => {
      for (const it of generarN(gen, semilla, 1000)) {
        const html = ex(it, ctx(idioma));
        if (L.tipoDe(it) === 'ninguna') {
          assert.ok(html.includes(`<span class="cuenta">${TX.ej2 && (idioma === 'es' ? 'no tiene solución' : 'has no solution')}</span>`), html);
        } else {
          for (const s of L.solucionesDe(it)) assert.ok(html.includes(`<span class="cuenta">x = ${aTexto(s)}</span>`), `${it.eq}: ${html}`);
        }
      }
    });
  }
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 78 (revisión del tema ALG): la raíz de una fracción lleva paréntesis en el «No lo sé» del ej. 2 («x = ±√(25/4)»; decía
// «±√25/4», que se lee como √25 entre 4).
test('ej. 2: la raíz de una fracción, con paréntesis', () => {
  const rng = crearRng(2078);
  for (let i = 0; i < 3000; i++) {
    const it = L.generar2(rng);
    for (const idioma of ['es', 'en']) {
      const html = explica2(it, { idioma, tt: o => o[idioma], esc: x => x });
      assert.ok(!/√\d+\//.test(html), html);
    }
  }
});
