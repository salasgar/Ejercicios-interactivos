// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Compras, divisas y facturas».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-compras-y-facturas/logica.js';
import * as X from '../practicas/2e-compras-y-facturas/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const muchos = (f, semilla, n = 3000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => f(rng)); };

test('2e-compras-y-facturas, «No lo sé» en inglés: el euro delante del número («€1 = $1.17», «€49.92»)', () => {
  for (const [gen, exp, s] of [[L.generarEj1, X.explica1, 7781], [L.generarEj2, X.explica2, 7782], [L.generarEj4, X.explica4, 7784]]) {
    for (const it of muchos(gen, s)) {
      const en = plano(exp(it, ctx('en')));
      assert.doesNotMatch(en, /\d ?€/, en);
      const es = plano(exp(it, ctx('es')));
      assert.doesNotMatch(es, /€\d/, es);
    }
  }
});

test('2e-compras-y-facturas ej. 2: en inglés, «A fruit and vegetable purchase» (no «shop», que no cuesta 18 €)', () => {
  const its = muchos(L.generarEj2, 7785).filter(it => it.ctx === 'fruta');
  assert.ok(its.length > 100);
  for (const it of its) assert.match(plano(X.enunciado2(it, ctx('en'))), /A fruit and vegetable purchase/);
});

test('2e-compras-y-facturas ej. 3: la comprobación de la factura del móvil nombra el descuento que resta', () => {
  let vistos = 0;
  for (const it of muchos(L.generarEj3, 7786, 6000)) {
    if (it.tipo !== 'movil' || it.pregunta !== 'linea') continue;
    vistos++;
    assert.match(plano(X.explica3(it, ctx('es'))), /Comprobación: tarifa \+ datos extra − descuento \+ IVA: \d+,\d\d \+ \d+,\d\d − \d+,\d\d \+/);
    assert.match(plano(X.explica3(it, ctx('en'))), /Check: monthly plan \+ extra data − discount \+ VAT:/);
  }
  assert.ok(vistos > 200);
});

test('2e-compras-y-facturas ej. 4: las tres ofertas son de tipo o tamaño distintos (no dos «Pack de 3» a precios distintos)', () => {
  for (const it of muchos(L.generarEj4, 7787, 20000)) {
    assert.equal(new Set(it.ofertas.map(o => `${o.tipo}:${o.n}`)).size, 3, L.clave4(it));
  }
});

test('2e-compras-y-facturas, espacio duro de verdad entre la cantidad y «€», «%» o la moneda («12,50 €» no se parte al final de la línea; «const NBSP» era un espacio normal)', () => {
  const gens = [[L.generarEj1, X.enunciado1, X.explica1], [L.generarEj2, X.enunciado2, X.explica2], [L.generarEj3, X.enunciado3, X.explica3], [L.generarEj4, X.enunciado4, X.explica4]];
  for (const [k, [gen, en, ex]] of gens.entries()) {
    for (const it of muchos(gen, 7796 + k, 1500)) {
      const html = en(it, ctx('es')) + ex(it, ctx('es'));
      assert.doesNotMatch(html, /\d (?:€|%|\$|£)/, html);
      assert.match(html, /\d (?:€|%)/);
    }
  }
});

test('2e-compras-y-facturas ej. 3: el «?» de la factura va en el centro de su casilla, no encima del borde', () => {
  for (const it of muchos(L.generarEj3, 7800, 500)) {
    const { svg } = X.figuraFactura(it, 'es');
    const caja = svg.match(/<rect x="([\d.]+)" y="[\d.-]+" width="([\d.]+)"[^>]*stroke-dasharray/);
    const q = svg.match(/<text x="([\d.]+)"[^>]*text-anchor="middle"[^>]*>\?<\/text>/);
    assert.ok(caja && q, svg);
    assert.equal(Number(q[1]), Number(caja[1]) + Number(caja[2]) / 2);
  }
});
