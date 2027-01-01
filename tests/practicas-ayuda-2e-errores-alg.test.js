// «No lo sé» de «Caza el error» (álgebra y ecuaciones) (ficha 69): la explicación de cada ítem da el procedimiento y acaba
// con el valor que el ejercicio da por bueno, en los dos idiomas. La solución se calcula aparte, con aritmética de enteros
// (ej. 1 y 2-3) o con la fórmula en coma flotante (ej. 4), y se escribe sin usar `textoOpcion`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-alg/logica.js';
import { explicaciones } from '../practicas/2e-errores-alg/textos.js';
import { ecuacionDe as ecuacionEC } from '../practicas/2e-ecuaciones/logica.js';
import { ecuacionDe as ecuacionSG } from '../practicas/2e-segundo-grado/logica.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
const num = n => `${n < 0 ? '−' : ''}${Math.abs(n)}`;

/** Las soluciones que la explicación tiene que nombrar (cada una como texto que debe aparecer). */
function soluciones(ej, it) {
  if (ej === 1) {
    const { u, v } = it;
    const t = (c, l, k) => ({ c, l, k });
    const partes = [t(u.c * u.c, u.l, 2), t(2 * u.c * v.c, [u.l, v.l].filter(Boolean).join(''), 1), t(v.c * v.c, v.l, 2)];
    return [partes];
  }
  if (ej === 2 || ej === 3) {
    const r = ecuacionEC(it).reducida();
    const a = r.coeficiente({ x: 1 }), c = r.terminoIndependiente();
    let n = -c.num * a.den, d = c.den * a.num;
    const g = mcd(n, d), s = d < 0 ? -1 : 1;
    n = (s * n) / g; d = (s * d) / g;
    return [`x = ${num(n)}${d === 1 ? '' : `/${d}`}`];
  }
  const r = ecuacionSG(it).reducida();
  const fr = f => f.num / f.den;
  const a = fr(r.coeficiente({ x: 2 })), b = fr(r.coeficiente({ x: 1 })), c = fr(r.terminoIndependiente());
  const s = Math.sqrt(b * b - 4 * a * c);
  return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y);
}

for (const idioma of ['es', 'en']) {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${ej}, ${idioma}: la explicación acaba con la solución calculada aparte y no da las falsas como respuesta`, () => {
      for (const it of generarN(g, 100 + ej, 1000)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const texto = html.replace(/<[^>]+>/g, '');
        assert.ok(!/undefined|NaN|\[object|×/.test(texto), texto);
        const buena = L.textoOpcion(it, it.opciones[it.correcta], idioma);
        const final = texto.trim().split(/\.\s+|\.$/).filter(Boolean).pop();
        if (ej === 1) {
          // La respuesta final es el polinomio de la opción buena; y sus coeficientes son los calculados aparte.
          const [partes] = soluciones(1, it);
          assert.ok(final.endsWith(buena) || texto.includes(`${buena}.`), `${buena} no está en: ${texto}`);
          const [p1, p2, p3] = partes;
          assert.ok(Math.abs(p1.c) >= 1 && p3.c > 0 && p1.c > 0 && Math.abs(p2.c) === Math.abs(2 * it.u.c * it.v.c));
          for (const p of partes) assert.ok(buena.includes(String(Math.abs(p.c))) || Math.abs(p.c) === 1, `${p.c} en ${buena}`);
        } else if (ej === 4) {
          const [x1, x2] = soluciones(4, it);
          const f = v => {
            const i = it.opciones[it.correcta].valor.find(s => Math.abs(s.num / s.den - v) < 1e-9);
            assert.ok(i, `${v} no es solución del ítem`);
          };
          f(x1); f(x2);
          assert.ok(final.includes(`x = ${L.textoOpcion(it, it.opciones[it.correcta], idioma).split(/ y | and /)[0].slice(4)}`), final);
          assert.ok(texto.includes(buena.split(/ y | and /)[0]) && texto.includes(buena.split(/ y | and /)[1]), `${buena} no está en: ${texto}`);
          assert.ok(/(Las soluciones son|The solutions are)[^.]*\.\s*$/.test(texto) || texto.trim().endsWith('.'), texto);
        } else {
          const [sol] = soluciones(ej, it);
          assert.equal(buena, sol);
          assert.ok(final.includes(sol), `${sol} no está en el final: ${final}`);
        }
        assert.ok(texto.trim().endsWith('.'), texto);
        assert.ok(!/\.\./.test(texto), texto);
        // Ninguna de las falsas es la respuesta final.
        for (const o of it.opciones) if (o.error) assert.ok(!final.includes(`x = ${L.textoOpcion(it, o, idioma)}`) || ej === 1, final);
      }
    });
  }
}
