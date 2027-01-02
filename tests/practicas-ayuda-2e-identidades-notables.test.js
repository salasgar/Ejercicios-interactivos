// «No lo sé» de «Identidades notables» (ficha 26): la explicación de cada ítem acaba con la solución que el ejercicio da por
// buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-identidades-notables/logica.js';
import { explica1, explica2, explica3, TX } from '../practicas/2e-identidades-notables/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación resuelve el ítem y acaba con su desarrollo`, () => {
    for (const it of generarN(L.generar1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${L.respuesta1(it).aTexto()}</span>`), html);
      assert.ok(html.includes(`2 · ${L.txt(it.u)} · ${L.txt({ c: Math.abs(it.v.c), l: it.v.l })}`));
    }
  });
  test(`ej. 2, ${idioma}: la explicación resuelve el ítem y acaba con su desarrollo`, () => {
    for (const it of generarN(L.generar2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${L.respuesta2(it).aTexto()}</span>`), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con la solución`, () => {
    for (const it of generarN(L.generar3, 103, 1000)) {
      const html = explica3(it, ctx(idioma));
      assert.ok(html.includes(`<span class="cuenta">${L.solucion3(it)}</span>`), html);
    }
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 78 (revisión del tema ALG): si el binomio usa la a o la b, el «No lo sé» no dice «a = 3a y b = 2b» (confunde las letras de
// la identidad con las del ejercicio) y nunca «m² = m²».
test('ej. 1 y 2: sin «a = …a» ni «b = …b» ni igualdades vacías', () => {
  for (const [gen, ex, semilla] of [[L.generar1, explica1, 7811], [L.generar2, explica2, 7812]]) {
    const rng = crearRng(semilla);
    for (let i = 0; i < 3000; i++) {
      const it = gen(rng);
      for (const idioma of ['es', 'en']) {
        const t = ex(it, { idioma, tt: o => o[idioma], esc: x => x }).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');
        assert.ok(!/(Aquí|Here) +a = \S*a\b|(y|and) +b = \S*b\b/.test(t), t);
        assert.ok(!/: ([^ =:]+) = \1(?![^ ])/.test(t), t);
      }
    }
  }
});

// Tarea 78 (prueba en Chrome): «Tú has escrito (8 − n)²» y no «(8 + −n)²» cuando una casilla es negativa.
test('ej. 3: lo escrito por el alumno se repite sin dos signos seguidos', async () => {
  const { unir } = await import('../practicas/2e-identidades-notables/textos.js');
  assert.equal(unir('8', '+', '−n'), '8 − n');
  assert.equal(unir('2a', '+', '8'), '2a + 8');
  assert.equal(unir('x', '−', '−3'), 'x + 3');
  assert.equal(unir('x', '−', '3'), 'x − 3');
});
