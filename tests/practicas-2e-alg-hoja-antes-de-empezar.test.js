// Revisión del tema ALG (tarea 78 del reparto P2E): los ejercicios de la hoja de repaso «Before we start» de 2.º
// (`mat/2º ESO/apuntes-2eso-bilingue/Algebra and equations/hojas-de-repaso/antes-de-empezar.tex`) que las prácticas del tema
// podrían sacar tal cual están reservados (`CASOS_HOJA`), y ningún generador los saca. Las ecuaciones de la hoja (ejercicios 6-8)
// no las saca ninguna práctica de 2.º: son de 1.º (un solo paso, la x en los dos miembros) y se buscaron en 30 000 ítems de cada
// ejercicio con ecuaciones (`reparto-app-2eso/salidas/78-revision-alg/hoja.mjs`).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as LA from '../practicas/2e-lenguaje-algebraico/logica.js';
import * as MO from '../practicas/2e-monomios/logica.js';
import * as PE from '../practicas/2e-problemas-ecuaciones/logica.js';

const lineal = (a, b, x) => ({ ej: 1, terms: [{ c: a, exps: { x: 1 } }, { c: b, exps: {} }], vals: { x: [x, 1] } });
// Un ítem de cada caso de la hoja, escrito a mano con la forma que tienen los de la práctica.
const CASOS = [
  [LA, 1, { tpl: 'mas-mult', u: 'x', a: 7, k: 2 }],
  [LA, 1, { tpl: 'mult-suma', u: 'x', a: 5, k: 2 }],
  [LA, 2, { ctx: 'edad-dentro', l: 'x', k: 6 }],
  [LA, 2, { ctx: 'edad-hace', l: 'x', k: 3 }],
  [MO, 1, lineal(4, 3, 5)], [MO, 1, lineal(5, 4, 2)], [MO, 1, lineal(3, 7, -2)], [MO, 1, lineal(-4, 10, -3)], [MO, 1, lineal(-2, 1, -5)],
  [PE, 1, { pl: 'consecutivos', p: { x: 32 }, modo: 'numero' }],
  [PE, 1, { pl: 'consecutivos', p: { x: 32 }, modo: 'ecuacion' }],
];

test('cada caso de la hoja está reservado en su práctica', () => {
  for (const [M, ej, it] of CASOS) assert.ok(M.esReservado(ej, it), JSON.stringify(it));
});

test('ningún generador del tema saca un caso de la hoja', () => {
  const GENERADORES = [[LA, 1, LA.generar1], [LA, 2, LA.generar2], [MO, 1, MO.generarEj1], [PE, 1, PE.generar1]];
  for (const [M, ej, generar] of GENERADORES) {
    const rng = crearRng(7800 + ej);
    for (let i = 0; i < 20000; i++) assert.ok(!M.esReservado(ej, generar(rng)));
  }
});
