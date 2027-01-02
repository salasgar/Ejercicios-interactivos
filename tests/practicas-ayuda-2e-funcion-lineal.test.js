// «No lo sé» de «Función lineal y afín» (ficha 37): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js` y no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-funcion-lineal/logica.js';
import { explica1, explica2, explica3, explica4, ETIQUETAS4, TX } from '../practicas/2e-funcion-lineal/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const fin = html => html.slice(html.lastIndexOf('<p>'));
const limpio = html => !/undefined|NaN|\[object|×/.test(html);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con la opción correcta`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(fin(html).includes('ABCD'[it.correcta]), html);
      if (it.modo === 'tabla') assert.ok(fin(html).includes(`(${L.rectaTxt(it, idioma)})`), html);   // tarea 80: «y = x», no «y = 1x»
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la pendiente`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(fin(html).includes(`m = ${L.txt(it.resp, idioma)}`), html);
      if (it.modo !== 'expresion') {
        const [[x1, y1], [x2, y2]] = it.modo === 'grafica' ? it.marcados : it.puntos;
        assert.ok(html.includes(L.par([x1, y1], idioma)) && html.includes(L.par([x2, y2], idioma)), html);
      }
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con n o con los dos puntos`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      if (it.modo === 'dibujar') {
        const [a, b] = L.puntosDeSolucion(it);
        assert.ok(fin(html).includes(L.par(a, idioma)) && fin(html).includes(L.par(b, idioma)), html);
      } else assert.ok(fin(html).includes(`n = ${L.txt(it.resp, idioma)}`), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con el tipo correcto`, () => {
    for (const it of generarN(L.generar4, 104, 1000)) {
      const html = explica4(it, ctx(idioma));
      assert.ok(fin(html).includes(ETIQUETAS4[it.tipo][idioma]), html);
      assert.ok(limpio(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 80 (revisión del tema FUN): en el «No lo sé» del ej. 2, el divisor negativo va entre paréntesis («−1 : (−3)», salía
// «−1 : −3», dos signos seguidos) y los puntos marcados van tras dos puntos («…de la cuadrícula: (−6, 4) y (−4, 3)»).
test('tarea 80: el «No lo sé» del ej. 2 no escribe dos signos seguidos en la división y presenta los puntos con «:»', () => {
  let negativos = 0;
  for (const idioma of ['es', 'en']) {
    const div = idioma === 'en' ? '÷' : ':';
    for (const it of generarN(L.generar2, 8002, 3000)) {
      if (it.modo === 'expresion') continue;
      const html = explica2(it, ctx(idioma)).replace(/<[^>]+>/g, '');
      assert.ok(!html.includes(`${div} −`), html);
      const [[x1], [x2]] = it.modo === 'grafica' ? it.marcados : it.puntos;
      if (x2 - x1 < 0) { negativos++; assert.ok(html.includes(`${div} (−${Math.abs(x2 - x1)})`), html); }
      if (it.modo === 'grafica') assert.match(html, idioma === 'en' ? /grid crossings: \(/ : /cuadrícula: \(/);
    }
  }
  assert.ok(negativos > 0, 'el barrido tiene que pasar por un divisor negativo');
});

// Tarea 80: la solución del ej. 1 (tabla) escribe la función como en el resto de la práctica: «y = x», «y = −x», no «y = 1x».
test('tarea 80: la solución del ej. 1 no escribe «1x»', () => {
  let uno = 0;
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar1, 8011, 3000)) {
      if (it.modo !== 'tabla') continue;
      const f = fin(explica1(it, ctx(idioma))).replace(/<[^>]+>/g, '');
      assert.doesNotMatch(f, /(^|[^\d/])1x\b/, f);
      if (Math.abs(it.opciones[it.correcta].m.valor()) === 1) uno++;
    }
  }
  assert.ok(uno > 0);
});
