// «No lo sé» de «Caza el error» (funciones) (ficha 71): la explicación de cada ítem acaba con la opción que el ejercicio da por
// buena, calculada con los datos del ítem por otro camino que `logica.js`, y los pasos que enseña son ciertos.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as G from '../practicas/_comun/graficas.js';
import * as L from '../practicas/2e-errores-fun/logica.js';
import { explicaciones, textoOpcion, TX } from '../practicas/2e-errores-fun/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);
const ultima = html => cuentas(html).at(-1);
const v = x => Number(G.exacto(x).valor());
const sinRestos = html => !/undefined|NaN|\[object|null|×/.test(html);
const num = (n, idioma) => G.numeroTexto(n, idioma);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación cuenta la x y la y y acaba con las coordenadas del punto`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explicaciones[1](it, ctx(idioma));
      const [x, y] = it.punto;
      const par = `(${num(x, idioma)}, ${num(y, idioma)})`;
      assert.equal(ultima(html), `${it.letra}${par}`, html);
      assert.equal(textoOpcion[1](it, it.opciones[it.correcta], idioma), par);
      for (const o of it.opciones) if (o.error) assert.notEqual(textoOpcion[1](it, o, idioma), par);
      assert.ok(html.includes(Math.abs(x).toString()) && html.includes(Math.abs(y).toString()));
      assert.ok(sinRestos(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el valor que se lee en la gráfica`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explicaciones[2](it, ctx(idioma));
      const g = it.caso.grafica;
      const leida = it.modo === 'y-de-x' ? G.valorEn(g, it.dada) : G.dondeVale(g, it.dada).puntos[0];
      assert.ok(ultima(html).includes(`= ${num(leida, idioma)}`), `${ultima(html)} / ${num(leida, idioma)}`);
      assert.equal(textoOpcion[2](it, it.opciones[it.correcta], idioma), num(leida, idioma));
      assert.ok(sinRestos(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación resta las coordenadas de los dos puntos y acaba con m`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explicaciones[3](it, ctx(idioma));
      const [[x1, y1], [x2, y2]] = L.puntosDe(it);
      const m = (y2 - y1) / (x2 - x1);
      assert.ok(casiIgual(v(it.m), m));
      assert.equal(ultima(html), `m = ${num(it.resp, idioma)}`, html);
      assert.ok(casiIgual(v(it.resp), m));
      assert.equal(textoOpcion[3](it, it.opciones[it.correcta], idioma), num(it.resp, idioma));
      // Tarea 80: el divisor negativo, entre paréntesis («3 : (−3)»), como en `2e-funcion-lineal`.
      assert.ok(html.includes(`${num(y2 - y1, idioma)} ${idioma === 'en' ? '÷' : ':'} ${x2 - x1 < 0 ? `(${num(x2 - x1, idioma)})` : num(x2 - x1, idioma)}`), html);
      assert.ok(sinRestos(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación calcula −b : 2a y la y, y acaba con el vértice`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explicaciones[4](it, ctx(idioma));
      const h = -it.b / (2 * it.a), k = it.a * h * h + it.b * h + it.c;
      assert.equal(ultima(html), `(${num(h, idioma)}, ${num(k, idioma)})`, html);
      assert.equal(textoOpcion[4](it, it.opciones[it.correcta], idioma), `(${num(h, idioma)}, ${num(k, idioma)})`);
      assert.ok(sinRestos(html), html);
    }
  });
}
const casiIgual = (a, b) => Math.abs(a - b) < 1e-9;

test('el botón «No lo sé» tiene texto en los dos idiomas', () => {
  assert.equal(TX.comunes.no_se_hacerlo.es, 'No sé hacerlo');
  assert.equal(TX.comunes.no_se_hacerlo.en, 'I don’t know how');
});
