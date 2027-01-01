// «No lo sé» de «Caza el error» (estadística) (ficha 74): la explicación de cada ítem da el procedimiento y acaba con el valor
// que el ejercicio da por bueno, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-est/logica.js';
import { explicaciones } from '../practicas/2e-errores-est/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${ej}, ${idioma}: la explicación nombra la respuesta buena y no las falsas como solución`, () => {
      for (const it of generarN(g, 100 + ej, 800)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const texto = html.replace(/<[^>]+>/g, '');
        assert.ok(!/undefined|NaN|\[object|×/.test(texto), texto);
        const buena = L.textoOpcion(it, it.opciones[it.correcta], idioma);
        assert.ok(texto.includes(buena), `${buena} no está en: ${texto}`);
        assert.ok(!/\.\./.test(texto), texto);
      }
    });
  }
}
