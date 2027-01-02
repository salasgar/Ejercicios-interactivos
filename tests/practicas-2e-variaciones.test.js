// Práctica de 2.º «Aumentos y disminuciones» (ficha 24 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-variaciones/reserva.js';
import * as L from '../practicas/2e-variaciones/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe,
} from '../practicas/2e-variaciones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sonIguales = (x, y) => x.n * y.d === y.n * x.d;
// Segundo camino: con números de coma flotante redondeados a 6 cifras.
const num = r => Math.round((r.n / r.d) * 1e6) / 1e6;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function comprobarErrores(it, errores, buena, errorDe) {
  assert.ok(errores.length >= 2, `solo ${errores.length} errores con nombre`);
  for (const e of errores) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.ERRORES_PROPIOS[e.id], `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    assert.ok(e.n > 0 && !sonIguales(e, buena), 'un distractor vale lo mismo que la buena');
    const v = L.comoDecimal(e);
    if (v) assert.equal(errorDe(it, v), e.id);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.ok(!sonIguales(errores[i], errores[j]), 'dos distractores valen lo mismo');
  const b = L.comoDecimal(buena);
  assert.ok(b, 'la respuesta se puede teclear');
  assert.equal(errorDe(it, b), null);
  assert.equal(errorDe(it, { m: b.m * 10, k: b.k + 1 }), null, '5 y 5,0 son lo mismo');
}

test('ej. 1: la respuesta sale por otro camino y el ítem cabe en las cotas de su contexto', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 11)) {
    vistos.add(it.tpl);
    const C = L.CTX1[it.ctx];
    assert.ok(C.A.includes(it.A) && C.p.includes(it.p) && C.s === it.s, `${it.ctx} ${it.A} ${it.p}`);
    const f = it.s > 0 ? 1 + it.p / 100 : 1 - it.p / 100;
    const r = L.respuesta1(it);
    assert.ok(Math.abs(num(r) - (it.tpl === 'indice' ? f : it.A * f)) < 1e-6);
    if (C.entero) assert.equal(it.A * (100 + it.s * it.p) % 100, 0);
    assert.equal(it.s > 0, num(L.indice(it.s, it.p)) > 1);
  }
  assert.equal(vistos.size, 2);
});
test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12)) comprobarErrores(it, L.errores1(it), L.respuesta1(it), L.error1);
});

test('ej. 2: la inicial sale dividiendo (y rehaciendo la variación vuelve a la final) y cabe en su contexto', () => {
  for (const it of generarN(L.generar2, 21)) {
    const C = L.CTX2[it.ctx];
    assert.ok(C.I.includes(it.I) && C.p.includes(it.p) && C.s === it.s, `${it.ctx} ${it.I} ${it.p}`);
    const I = L.respuesta2(it);
    assert.equal(I.d, 1);
    const f = it.s > 0 ? 1 + it.p / 100 : 1 - it.p / 100;
    assert.ok(Math.abs(num(it.F) / f - I.n) < 1e-6, 'F : índice = I');
    assert.ok(L.comoDecimal(it.F), 'la final se escribe con decimales');
    if (C.ud !== '€') assert.equal(it.F.n % it.F.d, 0, 'personas y entradas son enteras');
  }
});
test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles; el típico es aplicar a la final', () => {
  let tipico = 0;
  for (const it of generarN(L.generar2, 22)) {
    const es = L.errores2(it);
    comprobarErrores(it, es, L.respuesta2(it), L.error2);
    if (es.some(e => e.id === 'aplica-a-la-final')) tipico++;
  }
  assert.equal(tipico, N);
});

test('ej. 3: el porcentaje sale por otro camino y los datos caben en su contexto', () => {
  for (const it of generarN(L.generar3, 31)) {
    const C = L.CTX3[it.ctx];
    assert.ok(C.I.includes(it.I) && C.p.includes(it.p) && C.s === it.s, `${it.ctx} ${it.I} ${it.p}`);
    const F = num(it.F);
    assert.equal(F > it.I, it.s > 0);
    const p = Math.abs(F - it.I) / it.I * 100;
    assert.ok(Math.abs(p - num(L.respuesta3(it))) < 1e-6);
    assert.ok(L.comoDecimal(it.F));
  }
});
test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar3, 32)) comprobarErrores(it, L.errores3(it), L.respuesta3(it), L.error3);
});

test('ej. 4: el resultado sale por otro camino (paso a paso) y los porcentajes caben en su contexto', () => {
  const tpls = new Set();
  for (const it of generarN(L.generar4, 41)) {
    tpls.add(it.tpl);
    const C = L.CTX4[it.ctx];
    assert.ok(C.p.includes(it.p1) && C.p.includes(it.p2), `${it.ctx} ${it.p1} ${it.p2}`);
    assert.ok(C.pares.some(([a, b]) => a === it.s1 && b === it.s2));
    // 100 → primera variación → segunda variación
    const tras1 = 100 + it.s1 * it.p1;
    const tras2 = tras1 * (100 + it.s2 * it.p2) / 100;
    const total = tras2 / 100;
    assert.ok(Math.abs(num(L.indiceTotal(it)) - total) < 1e-6);
    assert.notEqual(tras2, 100, 'el índice total no es 1');
    assert.equal(L.signoTotal(it) > 0, tras2 > 100);
    const esperado = it.tpl === 'indice' ? total : Math.abs(tras2 - 100);
    assert.ok(Math.abs(num(L.respuesta4(it)) - esperado) < 1e-6);
    assert.ok(L.comoDecimal(L.respuesta4(it)));
  }
  assert.equal(tpls.size, 2);
});
test('ej. 4: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar4, 42)) comprobarErrores(it, L.errores4(it), L.respuesta4(it), L.error4);
});

test('cada error propio tiene nombre en los dos idiomas y pista', () => {
  for (const [id, e] of Object.entries(L.ERRORES_PROPIOS)) {
    assert.ok(e.nombre.es && e.nombre.en, id);
    assert.ok(errorValido(id), id);
    assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 300);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  const casos = [
    [L.generar1, enunciado1, explica1, L.errores1], [L.generar2, enunciado2, explica2, L.errores2],
    [L.generar3, enunciado3, explica3, L.errores3], [L.generar4, enunciado4, explica4, L.errores4],
  ];
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    casos.forEach(([gen, enun, exp, errs], i) => {
      for (const it of generarN(gen, 60 + i, 600)) assert.ok(limpio(enun(it, idioma) + exp(it, c) + feedback('1', exp(it, c), c, errs(it)[0].id)));
    });
    assert.ok(limpio(JSON.stringify(TX)));
  }
});

test('los enunciados no dan la solución', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ');
  const sale = (h, x) => new RegExp(`(^|[^\\d.,])${x}([^\\d.,]|$)`).test(plano(h));
  for (const it of generarN(L.generar2, 71, 400)) if (it.I !== it.p) assert.ok(!sale(enunciado2(it, 'en'), it.I), `${it.ctx} ${it.I}`);
  for (const it of generarN(L.generar3, 72, 400)) if (it.p !== it.I) assert.ok(!sale(enunciado3(it, 'en'), it.p), `${it.ctx} ${it.I} ${it.p}`);
});

test('lo reservado para el papel no se genera (los casos de la hoja, en practicas-2e-pro-hoja-antes-de-empezar.test.js)', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const it of generarN(L.generar3, 81, 200)) assert.equal(L.esReservado(3, it), false);
  const item = L.generar3(crearRng(5));
  const guardado = CASOS_HOJA.length;
  CASOS_HOJA.push({ ejercicio: 3, clave: L.clave3(item) });
  assert.equal(L.esReservado(3, item), true);
  for (const it of generarN(L.generar3, 5, 300)) assert.notEqual(L.clave3(it), L.clave3(item));
  CASOS_HOJA.length = guardado;
});
