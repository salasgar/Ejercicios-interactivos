// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Léelo en inglés» de PRO (realismo).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-leelo-pro/logica.js';

const muchos = (f, semilla, n = 20000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => f(rng, { idioma: 'es' })); };

test('2e-leelo-pro ej. 3, realismo: nada de «media bici», y las ciudades del mapa a 2 km o más', () => {
  let sc = 0;
  for (const it of muchos(L.generar3, 7791)) {
    const todo = `${it.notacion} ${it.opciones.map(o => o.texto).join(' ')}`;
    assert.doesNotMatch(todo, /half a bike|media bici/);
    if (it.d.tipo === 'SC') { sc++; assert.ok((it.d.N * it.d.c) / 100000 >= 2, JSON.stringify(it.d)); }
  }
  assert.ok(sc > 500);
});

test('2e-leelo-pro ej. 4, realismo: el IVA de cada cosa es el de España (libro 4 %, hotel 10 %, bici 21 %) y el precio, creíble', () => {
  let vistos = 0;
  for (const it of muchos(L.generar4, 7792)) {
    if (it.frase !== 'iva-incluido') continue;
    vistos++;
    const { cosa, r, m } = it.d;
    const cota = { 'A book': [4, 10, 50], 'A night in a hotel': [10, 40, 250], 'A bike': [21, 100, 600] }[cosa];
    assert.ok(cota && r === cota[0] && m >= cota[1] && m <= cota[2], JSON.stringify(it.d));
    assert.ok(it.textoFrase.startsWith(`${cosa} costs €${m} with ${r}% ___ included`), it.textoFrase);
  }
  assert.ok(vistos > 200);
});
