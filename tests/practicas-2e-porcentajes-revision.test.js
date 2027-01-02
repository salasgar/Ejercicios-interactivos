// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Porcentajes».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-porcentajes/logica.js';
import * as X from '../practicas/2e-porcentajes/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });

test('2e-porcentajes, «No lo sé» en inglés: «100%», sin espacio (en español, «100 %»)', () => {
  for (const [gen, explica, semilla] of [[L.generar1, X.explica1, 7761], [L.generar2, X.explica2, 7762], [L.generar3, X.explica3, 7763], [L.generar4, X.explica4, 7764]]) {
    const rng = crearRng(semilla);
    for (let i = 0; i < 3000; i++) {
      const it = gen(rng);
      const en = plano(explica(it, ctx('en')));
      assert.doesNotMatch(en, /\d %/, en);
    }
  }
});
