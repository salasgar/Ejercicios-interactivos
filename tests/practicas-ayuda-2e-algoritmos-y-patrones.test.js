// «No lo sé» de «Patrones y algoritmos» (ficha 60): la explicación de cada ítem acaba con la solución que el ejercicio da por buena,
// calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-algoritmos-y-patrones/logica.js';
import { explica1, explica2, explica3, explica4, textoCambio, TX } from '../practicas/2e-algoritmos-y-patrones/textos.js';
import * as X from '../practicas/2e-algoritmos-y-patrones/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const num = v => (v < 0 ? `−${-v}` : `${v}`);
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con la fórmula o el término`, () => {
    for (const it of generarN(L.generar1, 201, 1000)) {
      const html = explica1(it, ctx(idioma));
      const fin = it.modo === 'general' ? `aₙ = ${L.terminoGeneralDe(it).aTexto()}` : num(L.valorEnK(it));
      assert.ok(html.endsWith(`<span class="cuenta">${fin}</span>.</p>`), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con el resultado`, () => {
    for (const it of generarN(L.generar2, 202, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(html.endsWith(`<span class="cuenta">${num(L.resultado2(it))}</span>.</p>`), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación prueba las cuatro opciones y acaba con la buena`, () => {
    for (const it of generarN(L.generar3, 203, 1000)) {
      const html = explica3(it, ctx(idioma));
      for (const o of it.opciones) assert.ok(html.includes(textoCambio(o.mod, it, idioma)), html);
      assert.ok(html.endsWith(`<span class="cuenta">${textoCambio(L.cambioBueno(it), it, idioma)}</span>.</p>`), html);
      assert.ok(limpio(html), html);
    }
  });
  test(`ej. 4, ${idioma}: la explicación acaba con la aproximación pedida`, () => {
    for (const it of generarN(L.generar4, 204, 1000)) {
      const html = explica4(it, ctx(idioma));
      const r = L.respuesta4(it);
      const txt = (r.num / r.den).toFixed(1).replace('.', idioma === 'en' ? '.' : ',');
      assert.ok(html.endsWith(`<span class="cuenta">x ≈ ${txt}</span>.</p>`), html);
      assert.ok(limpio(html), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 78 (revisión del tema ALG): en el «No lo sé» del ej. 1, «n» y no «1n», sin «+ 0» y con paréntesis al restar un negativo
// («6 − (−3)», no «6 − −3»); la sucesión con «, » (era « , »); en el ej. 2, la condición como pregunta («¿5 > 7? → no»; decía
// «5 ≤ 7 → no»); en el ej. 3, el signo menos de verdad en el enunciado («da −34», no «-34») y los miles con espacio.
test('textos revisados en la tarea 78', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ');
  for (const idioma of ['es', 'en']) {
    const c = { idioma, tt: o => o[idioma], esc: x => x };
    let rng = crearRng(7801);
    for (let i = 0; i < 3000; i++) {
      const it = L.generar1(rng);
      const t = plano(X.explica1(it, c));
      assert.ok(!/(^|[^\d])1n\b|\+ 0(?![\d,])|− −|\+ −/.test(t), t);
      assert.ok(!/(^|[^\d])1 · /.test(t), t);
      assert.ok(!/ , /.test(plano(X.enunciado1(it, idioma))), X.enunciado1(it, idioma));
    }
    rng = crearRng(7802);
    for (let i = 0; i < 3000; i++) {
      const it = L.generar2(rng);
      const t = plano(X.explica2(it, c));
      assert.ok(!/≤/.test(t), t);
    }
    rng = crearRng(7803);
    for (let i = 0; i < 3000; i++) {
      const it = L.generar3(rng);
      const t = plano(X.enunciado3(it, idioma)) + plano(X.explica3(it, c));
      assert.ok(!/(^|[\s(=])-\d/.test(t) && !/\d{5}/.test(t), t);
    }
  }
});
