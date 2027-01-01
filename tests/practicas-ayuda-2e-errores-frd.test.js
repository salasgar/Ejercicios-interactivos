// «No lo sé» de «Caza el error» (fracciones y decimales) (ficha 67): la explicación de cada ítem da el procedimiento y acaba
// con el valor que el ejercicio da por bueno, en los dos idiomas. La solución se calcula aparte, con aritmética de enteros.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-frd/logica.js';
import { explicaciones } from '../practicas/2e-errores-frd/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));

/** La solución del ítem escrita por otro camino, en el idioma. */
function solucion(ej, it, idioma) {
  const sep = idioma === 'en' ? '.' : ',';
  if (ej === 1) {
    const { a, b, op } = it;
    let n, d;
    if (op === '+' || op === '-') { d = a.d * b.d; n = op === '+' ? a.n * b.d + b.n * a.d : a.n * b.d - b.n * a.d; }
    else if (op === '*') { n = a.n * b.n; d = a.d * b.d; } else { n = a.n * b.d; d = a.d * b.n; }
    const g = mcd(n, d), s = d < 0 ? -1 : 1;
    n = (s * n) / g; d = (s * d) / g;
    return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  }
  if (ej === 2) {
    const kb = it.b.includes('.') ? it.b.split('.')[1].length : 0, ka = it.a.includes('.') ? it.a.split('.')[1].length : 0;
    const A = Math.round(Number(it.a) * 10 ** ka), B = Math.round(Number(it.b) * 10 ** kb);
    const x = (A * 10 ** kb) / (B * 10 ** ka);
    return String(Number(x.toFixed(6))).replace('.', sep);
  }
  if (ej === 3) {
    const p = 10 ** (it.k - it.cifras);
    let q = Math.floor(it.m / p);
    if (it.modo === 'redondear' && (it.m % p) * 2 >= p) q += 1;
    const s = String(q).padStart(it.cifras + 1, '0');
    return `${s.slice(0, s.length - it.cifras)}${sep}${s.slice(s.length - it.cifras)}`;
  }
  const a = it.ante.length, k = it.per.length;
  const den = 10 ** a * (10 ** k - 1);
  const num = Number(it.ent) * den + (a ? Number(it.ante) : 0) * (10 ** k - 1) + Number(it.per);
  const g = mcd(num, den);
  return `${num / g}/${den / g}`;
}

for (const idioma of ['es', 'en']) {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${ej}, ${idioma}: la explicación acaba con la solución calculada aparte y no da las falsas como respuesta`, () => {
      for (const it of generarN(g, 100 + ej, 1000)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const texto = html.replace(/<[^>]+>/g, '');
        assert.ok(!/undefined|NaN|\[object|×/.test(texto), texto);
        const buena = solucion(ej, it, idioma);
        assert.equal(L.textoOpcion(it, it.opciones[it.correcta], idioma), buena, JSON.stringify(it));
        assert.ok(texto.includes(buena), `${buena} no está en: ${texto}`);
        assert.ok(/(La respuesta es|The answer is)[^.]*\.\s*$/.test(texto) || texto.trim().endsWith('.'), texto);
        assert.ok(!/\.\./.test(texto), texto);
      }
    });
  }
}
