// Tarea 75 del reparto P2E (revisión de ENT): los casos de la hoja «Before we start» de Integers, powers and roots (reparto
// SEG) que las prácticas podían sacar tal cual están en su `reserva.js` y ningún generador los saca. Cada clave reservada es
// de verdad un ítem del ejercicio (si el formato de la clave cambia, la reserva dejaría de valer sin que nada avisara).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';

const PRACTICAS = {
  '2e-potencias': { 1: ['generarEj1', 'clave1'], 2: ['generarEj2', 'clave2'], 3: ['generarEj3', 'clave3'] },
  '2e-raices': { 1: ['generarEj1', 'clave1'], 3: ['generarEj3', 'clave3'] },
  '2e-exponente-negativo': { 1: ['generarEj1', 'clave1'] },
  '2e-notacion-cientifica': { 1: ['generarEj1', 'clave1'] },
  '2e-errores-ent': { 2: ['generar2', 'clave2'], 3: ['generar3', 'clave3'], 4: ['generar4', 'clave4'] },
};

for (const [slug, ejercicios] of Object.entries(PRACTICAS)) {
  test(`${slug}: los casos de la hoja de ENT no salen, y sus claves son de ítems que existen`, async () => {
    const L = await import(`../practicas/${slug}/logica.js`);
    const { CASOS_HOJA } = await import(`../practicas/${slug}/reserva.js`);
    assert.ok(CASOS_HOJA.length > 0);
    for (const [ej, [gen, clave]] of Object.entries(ejercicios)) {
      const reservadas = new Set(CASOS_HOJA.filter(c => c.ejercicio === Number(ej)).map(c => c.clave));
      assert.ok(reservadas.size > 0, `ej. ${ej} sin casos`);
      const rng = crearRng(7575 + Number(ej));
      const vistas = new Set();
      for (let i = 0; i < 6000; i++) {
        const it = L[gen](rng, { idioma: 'es' });
        const k = L[clave](it);
        vistas.add(k);
        assert.ok(!reservadas.has(k), `${slug} ej. ${ej}: sale el caso de la hoja ${k}`);
      }
      // Las claves tienen el formato de las que salen (mismo número de campos que alguna vista).
      const campos = new Set([...vistas].map(k => k.split('|').length));
      for (const k of reservadas) assert.ok(campos.has(k.split('|').length), `${slug} ej. ${ej}: la clave ${k} no tiene el formato del ejercicio`);
    }
    for (const c of CASOS_HOJA) assert.ok(PRACTICAS[slug][c.ejercicio], `${slug}: caso de un ejercicio sin comprobar (${c.ejercicio})`);
  });
}
