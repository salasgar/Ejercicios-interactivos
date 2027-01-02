// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Problemas de proporcionalidad».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-proporcionalidad/logica.js';
import { explica1, explica2, explica3, explica4, textoProblema4 } from '../practicas/2e-proporcionalidad/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const muchos = (f, semilla, n = 5000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => f(rng)); };

test('2e-proporcionalidad ej. 1, realismo: una vuelta a la pista son 90-200 s y las naranjas cuestan de 1 a 3 €/kg', () => {
  const vistos = { vueltas: 0, fruta: 0 };
  for (const it of muchos(L.generarDirecta, 7711)) {
    const tasa = it.b / it.a;
    if (it.ctx === 'vueltas') { vistos.vueltas++; assert.ok(tasa >= 1.5 && tasa <= 3.3, `${it.a} vueltas en ${it.b} min`); }
    if (it.ctx === 'fruta') { vistos.fruta++; assert.ok(tasa >= 1 && tasa <= 3, `${it.a} kg por ${it.b} €`); }
    assert.ok(Number.isInteger(L.respuestaDirecta(it)));
  }
  assert.ok(vistos.vueltas > 200 && vistos.fruta > 200);
});

test('2e-proporcionalidad ej. 2, realismo: el viaje en coche es de 1000 km como mucho', () => {
  let vistos = 0;
  for (const it of muchos(L.generarInversa, 7712)) if (it.ctx === 'velocidad') { vistos++; assert.ok(it.a * it.b <= 1000, `${it.a} km/h durante ${it.b} h`); }
  assert.ok(vistos > 200);
});

test('2e-proporcionalidad ej. 4, realismo: dos ciudades del mapa están a 2 km o más, y la lotería no es «un décimo» de 30 a 135 €', () => {
  let mapas = 0, loterias = 0;
  for (const it of muchos(L.generarMetodo, 7714, 20000)) {
    if (it.metodo === 'escala' && it.sub.tpl === 'mapa') { mapas++; assert.ok((it.sub.E * it.sub.d) / 100000 >= 2, JSON.stringify(it.sub)); }
    if (it.metodo === 'reparto' && it.sub.tpl === 'loteria') {
      loterias++;
      assert.doesNotMatch(textoProblema4(it, 'es'), /décimo/);
      assert.doesNotMatch(textoProblema4(it, 'en'), /a lottery ticket/);
    }
  }
  assert.ok(mapas > 100 && loterias > 100);
});

test('2e-proporcionalidad, «No lo sé» en inglés: el euro va delante del número («€12»), como en el enunciado', () => {
  for (const [f, exp] of [[L.generarDirecta, explica1], [L.generarInversa, explica2]]) {
    for (const it of muchos(f, 7715, 3000)) {
      const en = plano(exp(it, ctx('en')));
      assert.doesNotMatch(en, /\d ?€/, en);
    }
  }
});

test('2e-proporcionalidad ej. 3, «No lo sé»: los miles, separados igual a los dos lados de la división', () => {
  for (const it of muchos(L.generarCompuesta, 7716, 3000)) {
    const es = plano(explica3(it, ctx('es')));
    assert.doesNotMatch(es, /\b\d{5,}\b/, es);
  }
});

test('2e-proporcionalidad ej. 3: la tabla de magnitudes tiene tres columnas y la relación va debajo del nombre (a 375 px no cabían cuatro)', async () => {
  const { tablaMagnitudes } = await import('../practicas/2e-proporcionalidad/textos.js');
  const fs = await import('node:fs');
  const css = fs.readFileSync(new URL('../practicas/2e-proporcionalidad/estilos.css', import.meta.url), 'utf8');
  assert.match(css, /\.nombre-magnitud \{[^}]*max-width: 6\.5rem;[^}]*white-space: normal;/);
  assert.match(css, /\.rel-magnitud \{[^}]*display: block;/);
  for (const it of muchos(L.generarCompuesta, 7717, 500)) {
    for (const idioma of ['es', 'en']) {
      const h = tablaMagnitudes(it, ctx(idioma));
      for (const fila of h.match(/<tr>[\s\S]*?<\/tr>/g)) assert.equal((fila.match(/<t[hd]\b/g) ?? []).length, 3, fila);
      assert.equal((h.match(/class="rel-magnitud"/g) ?? []).length, 2);
      assert.match(h, idioma === 'es' ? /rel-magnitud">(directa|inversa)</ : /rel-magnitud">(direct|inverse)</);
    }
  }
});

test('2e-proporcionalidad ej. 4: el «No lo sé» no pone mayúscula tras dos puntos («Lee qué relaciona el problema. La incógnita…»)', () => {
  const vistos = new Set();
  for (const it of muchos(L.generarMetodo, 7793, 3000)) {
    vistos.add(it.metodo);
    for (const idioma of ['es', 'en']) assert.doesNotMatch(plano(explica4(it, ctx(idioma))), /: \p{Lu}/u);
  }
  assert.equal(vistos.size, L.METODOS.length);
});
