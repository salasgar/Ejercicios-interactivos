// «No lo sé» de «Métodos de resolución» (ficha 31): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación, y cada paso que enseña es cierto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { leerEcuacion } from '../practicas/_comun/polinomios.js';
import { aTexto } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-metodos-sistemas/logica.js';
import { explica1, explica2, explica3, explica4, explica5, TX } from '../practicas/2e-metodos-sistemas/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  for (const [nombre, gen, ex, semilla] of [['1', L.generar1, explica1, 101], ['2', L.generar2, explica2, 102], ['3', L.generar3, explica3, 103], ['4', L.generar4, explica4, 104], ['5', L.generar5, explica5, 105]]) {
    test(`ej. ${nombre}, ${idioma}: la explicación acaba con la solución y cada valor intermedio es cierto`, () => {
      for (const it of generarN(gen, semilla, 1000)) {
        const html = ex(it, ctx(idioma));
        assert.ok(html.includes(`<span class="cuenta">${L.textoSolucion(it)}</span>`), html);
        const sol = L.solucionDe(it);
        for (const m of html.matchAll(/→ ([xy]) = (−?\d+(?:\/\d+)?)</g)) {
          assert.equal(m[2], aTexto(sol[m[1]]), `${m[1]} = ${m[2]} en ${html}`);
        }
      }
    });
  }
}

test('ej. 1 y 2: la ecuación que se obtiene al sustituir o igualar se cumple con la solución', () => {
  for (const it of generarN(L.generar1, 111, 500)) {
    const html = explica1(it, ctx('es'));
    const m = /otra ecuación: <span class="cuenta">([^<]*)<\/span>/.exec(html);
    const q = leerEcuacion(m[1]);
    assert.ok(q.ok, m[1]);
    const sol = L.solucionDe(it);
    assert.ok(q.valor.esSolucion({ x: sol.x, y: sol.y }) || q.valor.letras().length === 1, m[1]);
    const d = L.datosSustitucion(it);
    assert.ok(q.valor.esSolucion({ [d.o]: sol[d.o] }), m[1]);
  }
  for (const it of generarN(L.generar2, 112, 500)) {
    const html = explica2(it, ctx('es'));
    const m = /iguala las dos expresiones: <span class="cuenta">([^<]*)<\/span>/.exec(html);
    const q = leerEcuacion(m[1]);
    assert.ok(q.ok, m[1]);
    const d = L.datosIgualacion(it);
    assert.ok(q.valor.esSolucion({ [d.o]: L.solucionDe(it)[d.o] }), m[1]);
  }
});

test('ej. 3 y 5: toda ecuación que se enseña (preparada, multiplicada, sumada o restada) se cumple con la solución', () => {
  for (const [gen, ex, semilla] of [[L.generar3, explica3, 113], [L.generar5, explica5, 114]]) {
    let vistas = 0;
    for (const it of generarN(gen, semilla, 500)) {
      const sol = L.solucionDe(it);
      for (const m of ex(it, ctx('es')).matchAll(/<span class="cuenta">([^<→]*)<\/span>/g)) {
        const q = leerEcuacion(m[1]);
        if (!q.ok) continue;
        const ls = q.valor.letras();
        if (!ls.length) continue;
        vistas++;
        assert.ok(q.valor.esSolucion(Object.fromEntries(ls.map(l => [l, sol[l]]))), `${m[1]} no se cumple con ${L.textoSolucion(it)}`);
      }
    }
    assert.ok(vistas > 800, `solo ${vistas} ecuaciones revisadas`);
  }
});

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

test('tarea 79: nada de «: 1» ni «x = 5 → x = 5», «Replace … with» en inglés, y se dice cuándo se simplifica una ecuación', () => {
  let simplificadas = 0;
  for (const [gen, ex, semilla] of [[L.generar1, explica1, 791], [L.generar2, explica2, 792], [L.generar3, explica3, 793], [L.generar5, explica5, 795]]) {
    for (const it of generarN(gen, semilla, 800)) {
      for (const idioma of ['es', 'en']) {
        const t = ex(it, ctx(idioma)).replace(/<[^>]+>/g, '');
        assert.ok(!/[:÷] 1 =/.test(t), t);
        assert.ok(!/(?<![\d−])([xy]) = (−?\d+(?:\/\d+)?) → \1 = \2\b/.test(t), t);
        assert.ok(!/Substitute [xy] by/.test(t), t);
      }
      if (it.ej === 5) {
        const sinDividir = L.sistemaDe(it).formaGeneral();
        const [g1, g2] = L.preparadoDe(it);
        const t = explica5(it, ctx('es'));
        [g1, g2].forEach((g, i) => {
          if (g.entre > 1) { simplificadas++; assert.ok(t.includes(`la ${i + 1}.ª entre ${g.entre}`), t); }
        });
        if (g1.entre === 1 && g2.entre === 1) assert.ok(!t.includes('simplifica'), t);
        assert.ok(sinDividir.length === 2);
      }
    }
  }
  assert.ok(simplificadas > 100, `solo ${simplificadas}`);
});
