// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «¿Directa, inversa o ninguna?».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-magnitudes/logica.js';
import { TX, enunciado3 } from '../practicas/2e-magnitudes/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('2e-magnitudes ej. 3: la tabla de la fruta es de fresas (2-6 €/kg es creíble para fresas, no para naranjas)', () => {
  const rng = crearRng(7701);
  let vistas = 0;
  for (let i = 0; i < 3000; i++) {
    const it = L.generarEj3(rng);
    if (it.ctx !== 'fruta') continue;
    vistas++;
    assert.match(plano(enunciado3(it, 'es')), /Kilos de fresas/);
    assert.match(plano(enunciado3(it, 'en')), /Kilos of strawberries/);
    assert.ok(it.K >= 2 && it.K <= 6, `fresas a ${it.K} €/kg`);
  }
  assert.ok(vistas > 100);
});

test('2e-magnitudes ej. 3: el enunciado de la caja de traducción no dice «Completa la tabla» cuando se pide la constante', () => {
  assert.deepEqual(TX.ej3.pregunta, { es: 'Escribe solo el número.', en: 'Write only the number.' });
});
