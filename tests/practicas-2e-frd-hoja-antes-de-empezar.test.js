// Revisión del tema FRD (tarea 76 del reparto P2E): los ejercicios de la hoja de repaso «Before we start» de 2.º
// (`mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/hojas-de-repaso/antes-de-empezar.tex`) que las prácticas del tema
// podrían sacar tal cual están reservados (`CASOS_HOJA`), y ningún generador los saca.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as SG from '../practicas/2e-fracciones-signo/logica.js';
import * as CF from '../practicas/2e-combinadas-fracciones/logica.js';
import * as DE from '../practicas/2e-decimales/logica.js';
import * as RO from '../practicas/2e-recta-y-orden/logica.js';
import * as AP from '../practicas/2e-aproximacion/logica.js';

// Un ítem de cada caso de la hoja, escrito a mano con la forma que tienen los de la práctica.
const CASOS = [
  [SG, 1, { tipo: 'fracs', a: { n: 4, d: 5 }, op: '-', b: { n: 1, d: 6 } }],
  [SG, 1, { tipo: 'fracs', a: { n: 7, d: 8 }, op: '+', b: { n: 1, d: 12 } }],
  [SG, 1, { tipo: 'fracs', a: { n: 1, d: 3 }, op: '-', b: { n: 5, d: 6 } }],
  [SG, 1, { tipo: 'entero', a: { n: 3, d: 1 }, op: '-', b: { n: 5, d: 4 } }],
  [SG, 2, { a: { n: 2, d: 3 }, op: '*', b: { n: 9, d: 10 } }],
  [SG, 2, { a: { n: -5, d: 6 }, op: ':', b: { n: 10, d: 3 } }],
  [CF, 1, { tipo: 'pos', base: { n: 2, d: 5 }, exp: 2 }],
  [CF, 1, { tipo: 'neg', base: { n: -2, d: 5 }, exp: 2 }],
  [CF, 1, { tipo: 'neg', base: { n: -2, d: 5 }, exp: 3 }],
  [CF, 3, { texto: '5/8 : (1/3 + 1/6)' }],
  [CF, 3, { texto: '5/8 : (1/6 + 1/3)' }],
  [DE, 1, { a: '3.6', b: '0.4' }],
  [RO, 1, { a: { n: 5, d: 6 }, b: { n: 5, d: 8 } }],
  [RO, 1, { a: { n: -3, d: 4 }, b: { n: -3, d: 5 } }],
  [AP, 1, { m: 4726, k: 3, cifras: 1, modo: 'redondear' }],
  [AP, 1, { m: 4726, k: 3, cifras: 2, modo: 'redondear' }],
];

test('cada caso de la hoja está reservado en su práctica', () => {
  for (const [M, ej, it] of CASOS) assert.ok(M.esReservado(ej, it), JSON.stringify(it));
});

test('ningún generador del tema saca un caso de la hoja', () => {
  const GENERADORES = [[SG, 1, SG.generarEj1], [SG, 2, SG.generarEj2], [CF, 1, CF.generarEj1], [CF, 3, CF.generarEj3], [DE, 1, DE.generarEj1],
    [RO, 1, RO.generarEj1], [AP, 1, AP.generarEj1]];
  for (const [M, ej, generar] of GENERADORES) {
    const rng = crearRng(7600 + ej);
    for (let i = 0; i < (ej === 3 ? 1500 : 20000); i++) assert.ok(!M.esReservado(ej, generar(rng)));
  }
});
