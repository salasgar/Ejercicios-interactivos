// Práctica de 2.º «Porcentajes» (ficha 23 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-porcentajes/reserva.js';
import * as L from '../practicas/2e-porcentajes/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, feedback2, textoOpcion2, pistaDe,
} from '../practicas/2e-porcentajes/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

const sonIguales = (x, y) => x.n * y.d === y.n * x.d;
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
  assert.equal(errorDe(it, b), null);
  assert.equal(errorDe(it, { m: b.m * 10, k: b.k + 1 }), null, '5 y 5,0 son lo mismo');
}

test('ej. 1: la respuesta sale por otro camino (decimal ↔ porcentaje ↔ fracción)', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 11)) {
    vistos.add(it.tpl);
    const a = L.respuesta1(it);
    if (it.tpl === 'pct-dec') { assert.equal(a.n * 1000, it.t * a.d); assert.ok(it.t >= 1 && it.t <= 3000); }
    if (it.tpl === 'dec-pct') assert.equal(a.n * 10, it.t * a.d);
    if (it.tpl === 'frac-pct') {
      assert.equal(a.n * it.d, 100 * it.n * a.d);
      assert.ok(it.n !== it.d && L.DENOMINADORES.includes(it.d));
    }
    assert.ok(L.comoDecimal(a), 'la respuesta se puede teclear');
  }
  assert.equal(vistos.size, 3);
});

test('ej. 1: hay porcentajes menores que 1 y mayores que 100', () => {
  const its = generarN(L.generar1, 12).filter(i => i.tpl !== 'frac-pct');
  assert.ok(its.some(i => i.t < 10) && its.some(i => i.t > 1000) && its.some(i => i.t % 10 === 5));
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 13)) comprobarErrores(it, L.errores1(it), L.respuesta1(it), L.error1);
});

test('ej. 2: cuatro opciones distintas, una sola correcta, y los porcentajes caben en su contexto', () => {
  const tpls = new Set();
  for (const it of generarN(L.generar2, 21)) {
    tpls.add(it.tpl);
    assert.equal(it.opciones.length, 4);
    const valores = it.opciones.map(o => o.r);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!sonIguales(valores[i], valores[j]), 'dos opciones valen lo mismo');
    assert.equal(it.opciones.filter(o => o.error === null).length, 1);
    const buena = it.opciones[L.correcta2(it)].r;
    assert.ok(sonIguales(buena, L.valor2(it)));
    if (it.tpl === 'mas') {
      assert.ok(it.t > 1000 && it.t / 10 <= L.MAS[it.ctx].pmax, `${it.ctx} ${it.t / 10} %`);
      assert.ok(sonIguales(buena, { n: it.t, d: 1000 })); // p : 100
    } else {
      assert.ok(L.MENOS[it.ctx] && it.t >= 1 && it.t <= 9);
      assert.ok(sonIguales(buena, { n: it.t, d: 1 })); // 0,3 % → 3 de cada 1000
    }
    assert.equal(L.errorElegido2(it, L.correcta2(it)), null);
    for (const o of it.opciones) if (o.error) assert.ok(errorValido(o.error) && L.ERRORES_PROPIOS[o.error] && TX.pista[o.error]);
  }
  assert.equal(tpls.size, 2);
});

test('ej. 2: los textos de las cuatro opciones son distintos en los dos idiomas', () => {
  for (const idioma of IDIOMAS) for (const it of generarN(L.generar2, 22, 600)) {
    const textos = it.opciones.map(o => textoOpcion2(it, o.r, idioma));
    assert.equal(new Set(textos).size, 4, textos.join(' | '));
  }
});

test('ej. 3: el resultado es entero, por otro camino, y el ítem cabe en las cotas de su contexto', () => {
  for (const it of generarN(L.generar3, 31)) {
    const C = L.CTX3[it.ctx];
    assert.ok(C.A.includes(it.A) && C.t.includes(it.t), `${it.ctx} ${it.A} ${it.t}`);
    const r = L.respuesta3(it);
    assert.equal(r.d, 1000);
    assert.equal(r.n % 1000, 0);
    const x = r.n / 1000;
    // segundo camino: el 1 % de A por p
    assert.equal(x * 1000, it.A * it.t);
    assert.equal(x > it.A, it.t > 1000);
  }
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar3, 32)) comprobarErrores(it, L.errores3(it), L.respuesta3(it), L.error3);
});

test('ej. 4: el resultado sale por otro camino y los datos caben en su contexto', () => {
  const tpls = new Set();
  for (const it of generarN(L.generar4, 41)) {
    tpls.add(it.tpl);
    const r = L.respuesta4(it);
    assert.ok(L.comoDecimal(r), 'se puede teclear');
    if (it.tpl === 'total') {
      const C = L.TOTAL[it.ctx];
      assert.ok(C.T.includes(it.T) && C.p.includes(it.p));
      assert.equal(it.a * 100, it.T * it.p); // el p % de T es a
      assert.equal(r.n / r.d, it.T);
    } else if (it.tpl === 'parte') {
      assert.ok(L.PARTE[it.ctx].T.includes(it.T) && it.a > 0 && it.a < it.T);
      const p = r.n / r.d;
      assert.ok(p >= 5 && p <= 95 && Number.isInteger(p * 2), `${it.ctx} ${p}`);
      assert.equal((it.T * p) / 100, it.a);
    } else {
      const C = L.COMP[it.ctx];
      assert.ok(C.A.includes(it.T) && C.p.includes(r.n / r.d));
      assert.equal((it.T * r.n) / r.d / 100, it.a);
      assert.ok(it.a > it.T);
    }
  }
  assert.equal(tpls.size, 3);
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
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 60);
  variedad(generarN(L.generar3, 53), L.clave3, 500);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const it of generarN(L.generar1, 61, 600)) assert.ok(limpio(enunciado1(it, idioma) + explica1(it, c) + feedback('1', explica1(it, c), c, L.errores1(it)[0].id)));
    for (const it of generarN(L.generar2, 62, 600)) {
      const mala = it.opciones.findIndex(o => o.error);
      const t = enunciado2(it, idioma) + explica2(it, c) + feedback2(it, mala, c);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generar3, 63, 600)) assert.ok(limpio(enunciado3(it, idioma) + explica3(it, c) + feedback('1', explica3(it, c), c, L.errores3(it)[0].id)));
    for (const it of generarN(L.generar4, 64, 600)) assert.ok(limpio(enunciado4(it, idioma) + explica4(it, c) + feedback('1', explica4(it, c), c, L.errores4(it)[0].id)));
    assert.ok(limpio(JSON.stringify(TX)));
  }
});

test('los enunciados no dan la solución', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ');
  for (const it of generarN(L.generar3, 71, 400)) {
    const x = L.respuesta3(it).n / 1000;
    if (x !== it.A && it.A !== 100) assert.ok(!new RegExp(`(^|[^\\d.,])${x}([^\\d.,]|$)`).test(plano(enunciado3(it, 'en'))), `${it.ctx} ${it.A} ${it.t}`);
  }
  for (const it of generarN(L.generar4, 72, 400)) {
    if (it.tpl !== 'total') continue;
    assert.ok(!new RegExp(`(^|[^\\d.,])${it.T}([^\\d.,]|$)`).test(plano(enunciado4(it, 'en'))));
  }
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
