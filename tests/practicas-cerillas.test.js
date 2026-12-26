// Las cerillas (tarea 291, D6.4): `practicas/_comun/cerillas.js`, que usan valor-numerico (ej. 4, hacia delante) y
// problemas-ecuaciones (ej. 6, hacia atrás). Por fuerza bruta, con semillas fijas:
//   · el dibujo tiene tantas cerillas como dice (k − 1)n + 1, para cada polígono y n de 1 a 60;
//   · hacia delante: n de 5 a 60, la buena y cada error con su valor y su nombre; el feedback, con las cuentas;
//   · hacia atrás: N de 20 a 300, la mitad sin figura; la figura buena, comprobada a mano; los errores típicos;
//   · realismo: todos los números que salen, contados; nada de la hoja 1 ni de los ejemplos de las introducciones.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as C from '../practicas/_comun/cerillas.js';
import { TX as TXV } from '../practicas/valor-numerico/textos.js';
import { TX as TXP } from '../practicas/problemas-ecuaciones/textos.js';

const N = 3000;
const lote = (fn, semilla) => { const rng = crearRng(semilla); return Array.from({ length: N }, () => fn(rng)); };
const ctx = idioma => ({ idioma, tt: o => o[idioma] });
const plano = html => html.replace(/<[^>]+>/g, '');
const limpio = (html, donde) => {
  assert.doesNotMatch(html, /undefined|NaN|null|\[object|Infinity|×/, donde);
  assert.doesNotMatch(plano(html), / - |\d-\d/, `${donde}: menos del teclado`);
};

test('cerillas: el dibujo de la figura n tiene (k − 1)n + 1 cerillas, y el SVG, una línea por cerilla', () => {
  for (const k of C.LADOS) {
    for (let n = 1; n <= 60; n++) {
      assert.equal(C.segmentos(k, n).length, (k - 1) * n + 1, `k = ${k}, n = ${n}`);
      assert.equal(C.cerillas(k, n), (k - 1) * n + 1);
    }
    for (let n = 1; n <= 3; n++) assert.equal((C.svgFigura(k, n).match(/<line /g) ?? []).length, C.cerillas(k, n));
  }
  assert.deepEqual(C.LADOS.map(k => C.cerillas(k, 1)), [3, 4, 5, 6], 'la figura 1 es un polígono');
});

test('cerillas hacia delante: cotas, los dos modos, ninguno reservado y muchos ítems distintos', () => {
  const items = lote(C.generarDelante, 2914);
  const vistos = new Set();
  let formula = 0;
  for (const it of items) {
    assert.ok(C.LADOS.includes(it.k) && it.n >= C.N_MIN && it.n <= C.N_MAX, JSON.stringify(it));
    assert.ok(!C.RESERVADOS.some(r => r.k === it.k && r.n === it.n), JSON.stringify(it));
    if (it.modo === 'formula') formula++;
    vistos.add(`${it.modo}:${it.k}:${it.n}`);
  }
  assert.ok(Math.abs(formula / N - 2 / 3) < 0.04, `${formula} con fórmula`);
  assert.ok(vistos.size >= 300, `${vistos.size} distintos`);
  // Realismo: la figura más grande, 5 · 60 + 1 = 301 cerillas (hexágonos); la más pequeña, 2 · 5 + 1 = 11.
  assert.equal(Math.max(...items.map(it => C.cerillas(it.k, it.n))), 301);
  assert.equal(Math.min(...items.map(it => C.cerillas(it.k, it.n))), 11);
});

test('cerillas hacia delante: la buena acierta; cada error típico tiene su valor, su nombre y su explicación', () => {
  for (const it of lote(C.generarDelante, 2915).slice(0, 1500)) {
    const buena = C.cerillas(it.k, it.n);
    assert.equal(C.errorDelante(it, buena), null);
    const errores = C.erroresDelante(it);
    assert.ok(errores.length >= 3, JSON.stringify(it));
    for (const [id, v] of errores) {
      assert.notEqual(v, buena);
      assert.equal(C.errorDelante(it, v), id);
      for (const idioma of ['es', 'en']) {
        assert.ok(C.ERRORES_DELANTE[id][idioma]);
        const html = C.feedbackDelante(it, v, ctx(idioma));
        limpio(html, `${id}: ${plano(html)}`);
        assert.ok(plano(html).startsWith(idioma === 'es' ? 'Has ' : 'You '), plano(html));
        assert.ok(plano(html).includes(C.cuentaDelante(it)), plano(html));
      }
    }
    assert.equal(C.errorDelante(it, buena + 1000), 'otra-respuesta');
    for (const idioma of ['es', 'en']) {
      const bien = C.feedbackDelante(it, buena, ctx(idioma));
      assert.ok(plano(bien).includes(C.cuentaDelante(it)));
      const ayuda = C.explicaDelante(it, ctx(idioma));
      limpio(ayuda, plano(ayuda));
      assert.ok(plano(ayuda).includes(`${buena}.`), plano(ayuda));
    }
  }
  // Los errores con nombre del inventario (U6-1C-10 y 1C-11), con los números de las cerillas: 3 · 50 + 1 = 151.
  const it = { k: 4, n: 50, modo: 'formula' };
  assert.equal(C.errorDelante(it, 150), 'olvida-el-uno');
  assert.equal(C.errorDelante(it, 200), 'cada-figura-entera');
  assert.equal(C.errorDelante(it, 153), 'suma-antes-de-multiplicar');
  assert.equal(C.errorDelante(it, 351), 'pega-el-numero');
  assert.equal(C.errorDelante({ ...it, modo: 'patron' }, 154), 'una-vez-de-mas');
  assert.equal(C.errorDelante({ ...it, modo: 'patron' }, 148), 'una-vez-de-menos');
});

test('cerillas hacia atrás: N de 20 a 300, la mitad sin figura, y la figura buena comprobada a mano', () => {
  const items = lote(C.generarAtras, 2916);
  let hay = 0;
  const vistos = new Set();
  for (const it of items) {
    assert.ok(C.LADOS.includes(it.k) && it.N >= C.CERILLAS_MIN && it.N <= C.CERILLAS_MAX, JSON.stringify(it));
    const aMano = [];
    for (let n = 1; n <= 300; n++) if ((it.k - 1) * n + 1 === it.N) aMano.push(n);
    assert.deepEqual(it.n === null ? [] : [it.n], aMano, JSON.stringify(it));
    if (it.n !== null) hay++;
    assert.ok(!C.RESERVADOS.some(r => r.k === it.k && (r.N ?? C.cerillas(r.k, r.n)) === it.N), JSON.stringify(it));
    vistos.add(`${it.k}:${it.N}`);
  }
  assert.ok(Math.abs(hay / N - 0.5) < 0.04, `${hay} con figura`);
  assert.ok(vistos.size >= 400, `${vistos.size} distintos`);
});

test('cerillas hacia atrás: los errores típicos se reconocen y el feedback dice por qué, con sus números', () => {
  for (const it of lote(C.generarAtras, 2917).slice(0, 1500)) {
    assert.equal(C.errorAtras(it, it.n), null);
    if (it.n === null) {
      const q = (it.N - 1) / (it.k - 1);
      assert.equal(C.errorAtras(it, Math.floor(q)), 'figura-que-no-existe');
      assert.equal(C.errorAtras(it, Math.ceil(q)), 'figura-que-no-existe');
    } else {
      assert.equal(C.errorAtras(it, null), 'no-ve-la-figura');
    }
    assert.equal(C.errorAtras(it, C.cerillas(it.k, it.N)), 'sustituye-en-vez-de-resolver');
    for (const idioma of ['es', 'en']) {
      for (const v of [it.n, it.n === null ? Math.floor((it.N - 1) / (it.k - 1)) : null, C.cerillas(it.k, it.N), 7]) {
        const html = C.feedbackAtras(it, v, ctx(idioma));
        limpio(html, plano(html));
        assert.ok(plano(html).includes(`${C.formula(it.k)} = ${it.N}`), plano(html));
        if (it.n === null) assert.ok(plano(html).includes(idioma === 'es' ? `ninguna tiene ${it.N}` : `none has ${it.N}`), plano(html));
        else assert.ok(plano(html).includes(`${it.k - 1} · ${it.n} + 1 = ${it.N}`), plano(html));
      }
      const ayuda = C.explicaAtras(it, ctx(idioma));
      limpio(ayuda, plano(ayuda));
    }
  }
  const it = { k: 4, N: 200, n: null };
  assert.equal(C.errorAtras(it, 66), 'figura-que-no-existe');
  assert.equal(C.errorAtras(it, 601), 'sustituye-en-vez-de-resolver');
  assert.equal(C.errorAtras(it, 50), 'divide-entre-los-lados');
  const it2 = { k: 4, N: 100, n: 33 };
  assert.equal(C.errorAtras(it2, 25), 'divide-entre-los-lados');
  const it3 = { k: 3, N: 41, n: 20 };
  assert.equal(C.errorAtras(it3, 21), 'suma-en-vez-de-restar');
  assert.equal(C.errorAtras({ k: 5, N: 41, n: 10 }, 41 * 4 + 1), 'sustituye-en-vez-de-resolver');
  assert.equal(C.errorAtras({ k: 3, N: 40, n: null }, 20), 'figura-que-no-existe', '40 : 2 sin restar el 1 da la figura 20, que tiene 41');
});

test('cerillas: los ejemplos de las introducciones son los reservados y las cuentas de las introducciones están bien', () => {
  assert.ok(TXV.ej4.introduccion.es.includes('3 · 10 + 1 = 31') && C.cerillas(4, 10) === 31);
  assert.ok(C.RESERVADOS.some(r => r.k === 4 && r.n === 10));
  const intro = TXP.ejercicios[5].introduccion;
  assert.ok(intro.es.includes('61') && intro.es.includes('62') && C.cerillas(4, 20) === 61 && C.figuraDe(4, 62) === null && C.cerillas(4, 21) === 64);
  assert.ok(C.RESERVADOS.some(r => r.k === 4 && r.n === 20) && C.RESERVADOS.some(r => r.k === 4 && r.N === 62));
});
