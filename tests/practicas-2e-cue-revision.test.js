// Revisión de las prácticas de 2.º del tema CUE (tarea 82 del reparto P2E): un test por arreglo, con semillas fijas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';

const plano = html => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const textos = idioma => ({ idioma, tt: o => o[idioma], t: {}, esc: x => String(x) });
const generarN = (fn, semilla, n, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, (_, i) => fn(rng, { idioma: i % 2 ? 'en' : 'es', ...sesion })); };

// --- 2e-capacidad ---------------------------------------------------------------------------------------------------------

test('2e-capacidad ej. 4: «del depósito», «del aire», «del interior»: nunca «de el»', async () => {
  const L = await import('../practicas/2e-capacidad/logica.js');
  const T = await import('../practicas/2e-capacidad/textos.js');
  const vistos = new Set();
  for (const it of generarN(L.generar4, 8204, 2000)) {
    const e = plano(T.enunciado4(it, 'es'));
    assert.doesNotMatch(e, /\bde el\b/, e);
    if (/^el /.test(L.objeto4(it, 'es'))) { assert.match(e, /\bdel /, e); vistos.add(it.objeto); }
  }
  assert.ok(vistos.size >= 3, `solo ${[...vistos]}`);
});
