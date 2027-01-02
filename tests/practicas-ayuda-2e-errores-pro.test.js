// «No lo sé» de «Caza el error» (proporcionalidad y porcentajes) (ficha 68): la explicación de cada ítem da el procedimiento y
// acaba con el valor que el ejercicio da por bueno, en los dos idiomas. La solución se calcula aparte, con aritmética de enteros.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-pro/logica.js';
import { explicaciones, textoOpcion } from '../practicas/2e-errores-pro/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

/** La solución como número (n, d enteros), por otro camino. */
function solucion(ej, it) {
  if (ej === 1) {
    const [a, b, c, d] = it.t;
    return [[b * c, d], [a * d, c], [a * d, b], [b * c, a]][it.falta];
  }
  if (ej === 2) return it.sub === 1 ? [it.b * it.c, it.a] : [it.a * it.b, it.c];
  if (ej === 3) {
    if (it.sub === 1) return [it.A * it.t, 1000];
    if (it.tpl === 'indice') return [100 + it.s * it.p, 100];
    return [it.A * (100 + it.s * it.p), 100];
  }
  if (it.sub === 1) return [it.F.n * 100, it.F.d * (100 + it.s * it.p)];
  return [Math.abs(it.F.n * 100 - it.I * 100 * it.F.d), it.F.d * it.I];
}
/** «n/d» como decimal escrito con la coma del idioma, sin ceros de más ni separador de miles. */
function escrito(n, d, idioma) {
  for (let k = 0; k <= 3; k++) if ((n * 10 ** k) % d === 0) {
    const s = String((n * 10 ** k) / d).padStart(k + 1, '0');
    return k ? `${s.slice(0, s.length - k)}${idioma === 'en' ? '.' : ','}${s.slice(s.length - k)}` : s;
  }
  throw new Error(`no es decimal exacto: ${n}/${d}`);
}

for (const idioma of ['es', 'en']) {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${ej}, ${idioma}: la explicación acaba con la solución calculada aparte`, () => {
      for (const it of generarN(g, 100 + ej, 1000)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const texto = html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
        assert.ok(!/undefined|NaN|\[object|×/.test(texto), texto);
        const [n, d] = solucion(ej, it);
        const buena = escrito(n, d, idioma);
        assert.ok(textoOpcion(it, it.opciones[it.correcta], idioma).replace(/\s+/g, '').includes(buena), JSON.stringify(it));
        const fin = texto.slice(-60);
        assert.ok(fin.includes(buena), `${buena} no está al final de: ${texto.slice(-120)}`);
        assert.ok(!/\.\./.test(texto), texto);
      }
    });
  }
}
