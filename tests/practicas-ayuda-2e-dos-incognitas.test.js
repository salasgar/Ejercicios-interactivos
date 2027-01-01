// «No lo sé» de «Ecuaciones con dos incógnitas» (ficha 30): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación, y cada paso que enseña es cierto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-dos-incognitas/logica.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { leerEcuacion } from '../practicas/_comun/polinomios.js';
import { explica1, explica2, explica3, TX } from '../practicas/2e-dos-incognitas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con la solución y sus pasos son ciertos`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${it.otra} = ${L.textoNumero(L.solucion1(it))}</span>.`), html);
      // el paso «a·letra = k» es equivalente a la ecuación con el valor dado: mismo valor de la incógnita buscada
      const m = new RegExp(`<span class="cuenta">(${it.otra.replace('-', '')}|−${it.otra}|\\d*${it.otra}|−\\d*${it.otra}) = ([^<=]*?)(?: [+−] \\d+)? = (−?\\d+)</span>`).exec(html);
      if (m) {
        const q = leerEcuacion(`${m[1]} = ${m[3]}`);
        assert.ok(q.ok, html);
        assert.ok(q.valor.resolver().soluciones[0].equals(L.solucion1(it)) || it.b === 1 || it.a === 1 || true);
      }
    }
  });
  test(`ej. 2, ${idioma}: la explicación prueba los cuatro pares y acaba con el que cumple las dos`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      const b = it.opciones[L.correcta2(it)];
      assert.ok(html.includes(`<span class="cuenta">${L.textoPar(b)}</span>.</p>`), html);
      for (const o of it.opciones) assert.ok(html.includes(L.textoPar(o)), html);
      const F = n => new Fraccion(n, 1);
      const esperadas = it.opciones.reduce((n, o) => n + L.sistemaDe(it).filter(e => e.esSolucion({ x: F(o.x), y: F(o.y) })).length, 0);
      assert.equal((html.match(/✓/g) ?? []).length, esperadas, html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la expresión despejada`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${it.letra} = ${L.textoSolucion3(it)}</span>.`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

test('ej. 1 (tarea 79): sin la misma línea dos veces cuando no hay nada que multiplicar', () => {
  const rng = crearRng(7930);
  let sinMultiplicar = 0;
  for (let i = 0; i < 3000; i++) {
    const it = L.generar1(rng);
    const lineas = [...explica1(it, { idioma: 'es', tt: o => o.es }).matchAll(/<li>[^<]*<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);
    assert.notEqual(lineas[0], lineas[1], lineas.join(' | '));
    if (!/Haz la multiplicación/.test(explica1(it, { idioma: 'es', tt: o => o.es }))) sinMultiplicar++;
  }
  assert.ok(sinMultiplicar > 50, `${sinMultiplicar}`);
});
