// Problema de ingenio de la semana: el calendario, las fichas y lo que se ve cada día.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROBLEMAS, FIN } from '../practicas/ingenio/problemas.js';
import { problemaDe } from '../practicas/ingenio/logica.js';
import { veIngenio } from '../practicas/portada.js';
import { PROFESOR_UID } from '../src/config.js';

const CARPETA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'practicas', 'ingenio');
const [primero, segundo] = PROBLEMAS;
const ultimo = PROBLEMAS[PROBLEMAS.length - 1];

test('las fechas van en orden, sin repetir, y acaban antes del final', () => {
  const fechas = [...PROBLEMAS.map(p => p.desde), FIN.desde, FIN.oculta];
  for (const f of fechas) assert.match(f, /^\d{4}-\d\d-\d\d$/);
  assert.deepEqual(fechas, [...new Set(fechas)].sort());
});

test('desde el segundo, todos los problemas salen en lunes', () => {
  for (const f of [...PROBLEMAS.slice(1).map(p => p.desde), FIN.desde]) {
    assert.equal(new Date(`${f}T12:00:00Z`).getUTCDay(), 1, f);
  }
});

test('cada ficha está completa en los dos idiomas y no se repite', () => {
  assert.equal(new Set(PROBLEMAS.map(p => p.id)).size, PROBLEMAS.length);
  for (const p of PROBLEMAS) {
    for (const campo of ['titulo', 'enunciado', 'pista', 'solucion']) {
      for (const i of ['es', 'en']) assert.ok(p[campo]?.[i]?.trim(), `${p.id}: ${campo}.${i}`);
    }
    assert.ok(['★', '★★', '★★★'].includes(p.nivel), p.id);
    // El producto: «·» en español y «×» en inglés.
    for (const campo of ['enunciado', 'pista', 'solucion']) {
      assert.doesNotMatch(p[campo].es, /×/, `${p.id}: ${campo}.es`);
      assert.doesNotMatch(p[campo].en, /\d · \d/, `${p.id}: ${campo}.en`);
    }
    for (const d of [p.dibujo, p.dibujoSolucion].filter(Boolean)) {
      assert.ok(fs.existsSync(path.join(CARPETA, d.src)), `${p.id}: ${d.src}`);
      assert.ok(d.alt.es && d.alt.en, `${p.id}: alt`);
    }
  }
});

test('antes del primero no se ve nada; con el primero no hay solución anterior', () => {
  assert.equal(problemaDe('2026-12-26'), null);
  assert.deepEqual(problemaDe(primero.desde), { actual: primero, anterior: null });
});

test('cada semana sale el problema nuevo y la solución del anterior, nunca la del actual', () => {
  assert.deepEqual(problemaDe(segundo.desde), { actual: segundo, anterior: primero });
  PROBLEMAS.forEach((p, i) => {
    const { actual, anterior } = problemaDe(p.desde);
    assert.equal(actual, p);
    assert.equal(anterior, PROBLEMAS[i - 1] ?? null);
  });
});

test('al final sale la última solución, sin problema nuevo, y después la sección desaparece', () => {
  assert.deepEqual(problemaDe(FIN.desde), { actual: null, anterior: ultimo });
  assert.equal(problemaDe(FIN.oculta), null);
});

test('la sección la ven los alumnos de Juan Luis y quien entra sin código, no los de otros profesores', () => {
  assert.equal(veIngenio(null), true);
  assert.equal(veIngenio(PROFESOR_UID), true);
  assert.equal(veIngenio('otro'), false);
});
