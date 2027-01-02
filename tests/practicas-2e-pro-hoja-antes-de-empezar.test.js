// Revisión del tema PRO (tarea 77 del reparto P2E): los ejercicios de la hoja de repaso «Before we start» de 2.º
// (`mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/hojas-de-repaso/antes-de-empezar.tex`) que las prácticas
// del tema podrían sacar tal cual están reservados (`CASOS_HOJA`), y ningún generador los saca.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as MA from '../practicas/2e-magnitudes/logica.js';
import * as PR from '../practicas/2e-proporcionalidad/logica.js';
import * as PC from '../practicas/2e-porcentajes/logica.js';
import * as VA from '../practicas/2e-variaciones/logica.js';
import * as RE from '../practicas/2e-repartos-y-escalas/logica.js';
import * as ER from '../practicas/2e-errores-pro/logica.js';

// Un ítem de cada caso de la hoja, escrito a mano con la forma que tienen los de la práctica.
const CASOS = [
  [MA, 1, { t: [6, 9, 8, 12], falta: 0 }],
  [MA, 1, { t: [5, 8, 25, 40], falta: 2 }],
  [MA, 1, { t: [6, 10, 9, 15], falta: 1 }],
  [PR, 1, { ctx: 'coche', a: 300, b: 21, c: 500 }],
  [PR, 2, { ctx: 'obreros', a: 4, b: 9, c: 6 }],
  [PC, 3, { ctx: 'tienda', A: 200, t: 150 }],
  [PC, 4, { tpl: 'parte', ctx: 'examen', a: 22, T: 40 }],
  [PC, 4, { tpl: 'parte', ctx: 'examen', a: 19, T: 25 }],
  [PC, 4, { tpl: 'total', ctx: 'alumnos', a: 360, p: 40, T: 900 }],
  [PC, 4, { tpl: 'total', ctx: 'bici', a: 360, p: 40, T: 900 }],
  [VA, 2, { ctx: 'rebajas', s: -1, I: 80, p: 20, F: { n: 6400, d: 100 } }],
  [VA, 4, { tpl: 'variacion', ctx: 'precio', s1: 1, s2: -1, p1: 20, p2: 20 }],
  [VA, 4, { tpl: 'indice', ctx: 'precio', s1: 1, s2: -1, p1: 20, p2: 20 }],
  [RE, 3, { ctx: 'mapa', n: 25000, cm: 9, sentido: 'real' }],
];

test('cada caso de la hoja está reservado en su práctica', () => {
  for (const [M, ej, it] of CASOS) assert.ok(M.esReservado(ej, it), JSON.stringify(it));
});

test('ningún generador del tema saca un caso de la hoja (tampoco «Caza el error», que usa los de las prácticas)', () => {
  const GENERADORES = [
    [MA, 1, MA.generarEj1], [PR, 1, PR.generarDirecta], [PR, 2, PR.generarInversa], [PC, 3, PC.generar3], [PC, 4, PC.generar4],
    [VA, 2, VA.generar2], [VA, 4, VA.generar4], [RE, 3, RE.generarEj3],
  ];
  for (const [M, ej, generar] of GENERADORES) {
    const rng = crearRng(7700 + ej);
    for (let i = 0; i < 20000; i++) assert.ok(!M.esReservado(ej, generar(rng)));
  }
  const origen = { 1: [MA, 1], 2: [PR, null], 4: [VA, null] };
  for (const ej of [1, 2, 4]) {
    const rng = crearRng(7710 + ej);
    for (let i = 0; i < 5000; i++) {
      const it = ER.generadores[ej - 1](rng);
      const o = ER.originalDe(it);
      const [M, fijo] = origen[ej];
      const sub = fijo ?? (ej === 2 ? it.sub : it.sub === 1 ? 2 : 3);
      assert.ok(!M.esReservado(sub, o), JSON.stringify(o));
    }
  }
});
