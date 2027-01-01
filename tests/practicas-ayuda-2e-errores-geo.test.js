// «No lo sé» de «Caza el error» (Geometría plana) (ficha 72): la explicación de cada ítem resuelve ESE ítem y acaba con la
// solución. La solución se calcula aparte (coma flotante con las fórmulas escritas aquí) y se busca en el texto final.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-geo/logica.js';
import { explicaciones } from '../practicas/2e-errores-geo/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const f = x => x.num / x.den;
/** Lee un número del texto (con coma o punto decimal). */
const leer = s => Number(s.replace(',', '.').replace('−', '-'));

for (const idioma of ['es', 'en']) {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    test(`ej. ${ej}, ${idioma}: la explicación acaba con la solución, calculada aparte, y ninguna falsa es su respuesta`, () => {
      for (const it of generarN(g, 100 + ej, 1000)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const texto = html.replace(/<[^>]+>/g, '');
        assert.ok(!/undefined|NaN|\[object|×/.test(texto), texto);
        const buena = it.opciones[it.correcta];
        const fin = texto.match(/(?:Solución|Solution): (.*)$/);
        assert.ok(fin, `sin «Solución»: ${texto}`);
        const final = fin[1].trim();
        // Segundo camino: el valor esperado según las fórmulas.
        const o = it.orig;
        let esperado;
        if (ej === 1) esperado = o.inc === 'c' ? Math.sqrt(f(o.a) ** 2 + f(o.b) ** 2) : Math.sqrt(f(o.c) ** 2 - f(o.inc === 'a' ? o.b : o.a) ** 2);
        else if (ej === 2) {
          const d = o.d;
          esperado = { rectangulo: [d.b * d.h, 2 * (d.b + d.h)], cuadrado: [d.l ** 2, 4 * d.l], rombo: [d.D * d.d / 2, 4 * d.l], romboide: [d.b * d.h, 2 * (d.b + d.s)],
            trapecio: [(d.B + d.b) * d.h / 2, d.B + d.b + 2 * d.s], triangulo: [d.a * d.b / 2, d.a + d.b + d.c] }[o.forma][o.pregunta === 'area' ? 0 : 1];
        } else if (ej === 3) {
          const R = f(o.r);
          esperado = { area: 3.14 * R * R, longitud: 2 * 3.14 * R, arco: 2 * 3.14 * R * o.g / 360, sector: 3.14 * R * R * o.g / 360 }[o.tipo];
        } else if (o.ej === 5) esperado = f(o.k) ** 2;
        else {
          const L0 = o.forma === 'triangulo' ? [o.lados[2], o.lados[0], o.lados[1]] : [o.base, o.altura, o.base, o.altura];
          esperado = o.donde === 'copia' ? L0[o.j] * f(o.k) : L0[o.j];
        }
        const m = final.match(/^(?:k² = |x ≈ |x = )?(−?[\d.,]+(?:\/[\d.,]+)?)/);
        assert.ok(m, `final raro: ${final}`);
        const [n, dn] = m[1].split('/');
        const mostrado = dn ? leer(n) / leer(dn) : leer(n);
        assert.ok(Math.abs(mostrado - esperado) < (ej === 1 ? 0.051 : 1e-9), `${final} ≠ ${esperado}`);
        assert.ok(final.includes(L.textoOpcion(it, buena, idioma).split(' ')[0]) || ej === 4, `${final} vs ${L.textoOpcion(it, buena, idioma)}`);
        assert.equal(final.replace(/^(k² = |x ≈ |x = )/, ''), L.textoOpcion(it, buena, idioma), 'la solución no es la opción buena');
        for (const op of it.opciones) if (op.error) assert.notEqual(final.replace(/^(k² = |x ≈ |x = )/, ''), L.textoOpcion(it, op, idioma));
        assert.ok(!/\.\./.test(texto), texto);
      }
    });
  }
}
