// «No lo sé» de «Problemas con sistemas» (ficha 33): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, y los pasos que enseña son ciertos.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-problemas-sistemas/logica.js';
import { explica1, explica2, explica3, TX, textoOpcion3 } from '../practicas/2e-problemas-sistemas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const cuentas = html => [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación trae el sistema correcto, y solo ese`, () => {
    for (const it of generarN(L.generar1, 101, 800)) {
      const html = explica1(it, ctx(idioma));
      const [e1, e2] = L.textosSistema(it.d.eqs);
      const c = cuentas(html);
      assert.ok(c.includes(e1) && c.includes(e2), html);
      assert.ok(html.includes(L.htmlSistema(it.d.eqs, idioma)), html);
      for (const o of it.opciones) if (o.error !== null) assert.ok(!html.includes(L.htmlSistema(o.eqs, idioma)));
    }
  });
  test(`ej. 2, ${idioma}: la explicación resuelve paso a paso y acaba con x e y`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      const fin = `<span class="cuenta">x = ${L.fmt(it.d.x0, idioma)}, y = ${L.fmt(it.d.y0, idioma)}</span>`;
      assert.ok(html.includes(fin), html);
      assert.ok(html.includes(`y = ${L.fmt(it.d.y0, idioma)}`) && html.includes(`${L.fmt(it.d.x0, idioma)}`), html);
      const red = cuentas(html).find(c => /^(−?\d*)y = −?\d+$/.test(c));
      const [, co, rhs] = /^(−?\d*)y = (−?\d+)$/.exec(red);
      const coef = co === '' ? 1 : co === '−' ? -1 : Number(co.replace('−', '-'));
      assert.equal(coef * it.d.y0, Number(rhs.replace('−', '-')), red);
      assert.ok(html.includes('✓'));
      assert.ok(!/undefined|NaN|\+ ·|· ·/.test(html), html);
      assert.ok(!/por 1 /.test(html) && !/ por 1$/.test(sinHtml(html)), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la respuesta correcta`, () => {
    for (const it of generarN(L.generar3, 103, 1500)) {
      const html = explica3(it, ctx(idioma));
      const buena = textoOpcion3(it, it.opciones[it.correcta], idioma);
      if (it.tipo === 'valida') assert.ok(html.includes(`x = ${L.fmt(it.d.x0, idioma)}, y = ${L.fmt(it.d.y0, idioma)}`), html);
      else assert.ok(html.includes(buena), html);
      if (it.tipo === 'sin-solucion') assert.ok(/0 = \d+/.test(html), html);
      else assert.ok(html.includes('✓'), html);
      assert.ok(!/undefined|NaN|\+ ·/.test(html), html);
    }
  });
}

test('sin-solución: el resto de la explicación es la diferencia de los dos totales', () => {
  for (const it of generarN(L.generar3, 104, 1500).filter(i => i.tipo === 'sin-solucion')) {
    const [e1, e2] = it.d.eqs;
    const menor = e1[0] <= e2[0] ? e1 : e2, mayor = e1[0] <= e2[0] ? e2 : e1;
    const m = mayor[0] / menor[0];
    assert.equal(menor[1] * m, mayor[1]);
    const dif = Math.abs(m * menor[2] - mayor[2]);
    assert.ok(dif > 0);
    assert.ok(explica3(it, ctx('es')).includes(`0 = ${dif}`));
  }
});

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});
