// Práctica de 2.º «Problemas de proporcionalidad» (ficha 22 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (reducción a la unidad, producto constante).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-proporcionalidad/reserva.js';
import * as L from '../practicas/2e-proporcionalidad/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciadoMetodo, explica1, explica2, explica3, explica4, feedback, feedback4, pistaDe,
} from '../practicas/2e-proporcionalidad/textos.js';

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
  assert.equal(errorDe(it, { m: buena.n, k: 0 }), null);
  assert.equal(errorDe(it, { m: buena.n * 10, k: 1 }), null, '5 y 5,0 son lo mismo');
}

test('ej. 1: respuesta entera por reducción a la unidad y tasa creíble en cada contexto', () => {
  for (const it of generarN(L.generarDirecta, 11)) {
    const C = L.DIRECTAS[it.ctx];
    assert.ok(C.xs.includes(it.a) && C.xs.includes(it.c) && it.a !== it.c);
    const x = L.respuestaDirecta(it);
    assert.ok(Number.isInteger(x) && x >= 1);
    // segundo camino: precio de una unidad (racional) por c
    assert.equal(x * it.a, it.b * it.c);
    const tasa = L.tasaDirecta(it);
    assert.ok(tasa >= C.r[0] && tasa <= C.r[1], `${it.ctx} tasa ${tasa}`);
    const tasa2 = L.tasaDirecta(it, x, it.c);
    assert.ok(Math.abs(tasa - tasa2) < 1e-9);
  }
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarDirecta, 12)) comprobarErrores(it, L.erroresDirecta(it), { n: L.respuestaDirecta(it), d: 1 }, L.errorDirecta);
});

test('ej. 2: el producto se mantiene, la respuesta es entera y cabe en las cotas del contexto', () => {
  for (const it of generarN(L.generarInversa, 21)) {
    const C = L.INVERSAS[it.ctx];
    assert.ok(C.xs.includes(it.a) && C.xs.includes(it.c) && it.a !== it.c && C.bs.includes(it.b));
    const x = L.respuestaInversa(it);
    assert.ok(Number.isInteger(x));
    assert.equal(it.a * it.b, it.c * x);
    assert.ok(x >= C.y[0] && x <= C.y[1], `${it.ctx} ${x}`);
    if (C.pmax) assert.ok(it.a * it.b <= C.pmax);
    assert.ok((it.a < it.c) === (x < it.b), 'más de una, menos de la otra');
  }
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarInversa, 22)) comprobarErrores(it, L.erroresInversa(it), { n: L.respuestaInversa(it), d: 1 }, L.errorInversa);
});

test('ej. 3: la respuesta es entera, creíble antes y después, y sale de multiplicar las dos razones', () => {
  for (const it of generarN(L.generarCompuesta, 31)) {
    const C = L.COMPUESTAS[it.ctx];
    assert.ok(it.d1[0] !== it.d1[1] && it.d2[0] !== it.d2[1]);
    const x = L.respuestaCompuesta(it);
    assert.ok(Number.isInteger(x) && x >= 1);
    assert.ok(C.cota(it.u0, it.d1[0], it.d2[0]), 'antes fuera de cota');
    assert.ok(C.cota(x, it.d1[1], it.d2[1]), `después fuera de cota: ${it.ctx} ${x}`);
    // segundo camino: un paso por magnitud con fracciones
    let v = it.u0;
    const pasos = [[C.rel[0], it.d1], [C.rel[1], it.d2]];
    let num = v, den = 1;
    for (const [rel, [antes, despues]] of pasos) {
      num *= rel === 'directa' ? despues : antes;
      den *= rel === 'directa' ? antes : despues;
    }
    assert.equal(num % den, 0);
    assert.equal(num / den, x);
  }
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarCompuesta, 32)) comprobarErrores(it, L.erroresCompuesta(it), { n: L.respuestaCompuesta(it), d: 1 }, L.errorCompuesta);
});

test('ej. 4: cuatro opciones distintas, solo una correcta y «directa» nunca es distractor de porcentaje, reparto o escala', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarMetodo, 41)) {
    vistos.add(it.metodo);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.equal(it.opciones.filter(o => o === it.metodo).length, 1);
    assert.ok(it.opciones.every(o => L.METODOS.includes(o)));
    if (['porcentaje', 'reparto', 'escala'].includes(it.metodo)) assert.ok(!it.opciones.includes('directa'), `${it.metodo} con «directa»`);
    assert.equal(L.errorMetodoElegido(it, it.metodo), null);
    for (const o of it.opciones.filter(x => x !== it.metodo)) {
      const e = L.errorMetodoElegido(it, o);
      assert.equal(e, `metodo-${it.metodo}-por-${o}`);
      assert.ok(errorValido(e) && L.ERRORES_PROPIOS[e]);
    }
  }
  assert.equal(vistos.size, 6);
});

test('ej. 4: los datos de porcentaje, reparto y escala son enteros y el resultado también', () => {
  for (const it of generarN(L.generarMetodo, 42)) {
    const s = it.sub;
    if (it.metodo === 'porcentaje') {
      if (s.tpl === 'descuento') assert.equal((s.p * s.r) % 100, 0, `${s.p} ${s.r}`);
      if (s.tpl === 'alumnos') assert.equal((s.n * s.r) % 100, 0);
      if (s.tpl === 'acierto') assert.equal((s.a * 100) % s.t, 0);
    }
    if (it.metodo === 'reparto') {
      const suma = s.tpl === 'hermanos' ? s.e1 + s.e2 : s.x + s.y + s.z;
      const partes = s.tpl === 'hermanos' ? [s.e1, s.e2] : [s.x, s.y, s.z];
      assert.ok(Number.isInteger(s.T));
      for (const p of partes) assert.equal((s.T * p) % suma, 0, `${s.tpl} ${JSON.stringify(s)}`);
      assert.equal(new Set(partes).size, partes.length);
    }
    if (it.metodo === 'escala') {
      const real = s.d * s.E; // cm
      assert.ok(Number.isInteger(real));
      const m = real / 100;
      if (s.tpl === 'mapa') assert.ok(m >= 500 && m <= 20_000_000);
      if (s.tpl === 'plano') assert.ok(m >= 2 && m <= 20, `${s.tpl} ${m} m`);
      if (s.tpl === 'maqueta') assert.ok(m >= 10 && m <= 300, `${s.tpl} ${m} m`);
    }
  }
});

test('cada error propio tiene nombre en los dos idiomas y pista cuando se usa en ej. 1-3', () => {
  for (const [id, e] of Object.entries(L.ERRORES_PROPIOS)) {
    assert.ok(e.nombre.es && e.nombre.en, id);
    assert.ok(errorValido(id), id);
    if (!id.startsWith('metodo-')) assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generarDirecta, 51), L.clave1, 500);
  variedad(generarN(L.generarInversa, 52), L.clave2, 200);
  variedad(generarN(L.generarCompuesta, 53), L.clave3, 500);
  variedad(generarN(L.generarMetodo, 54), L.clave4, 500);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const it of generarN(L.generarDirecta, 61, 600)) {
      const t = enunciado1(it, idioma) + explica1(it, c) + feedback('1', explica1(it, c), c, L.erroresDirecta(it)[0].id);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarInversa, 62, 600)) {
      const t = enunciado2(it, idioma) + explica2(it, c) + feedback('1', explica2(it, c), c, L.erroresInversa(it)[0].id);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarCompuesta, 63, 600)) {
      const t = enunciado3(it, idioma) + explica3(it, c) + feedback('1', explica3(it, c), c, L.erroresCompuesta(it)[0].id);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarMetodo, 64, 600)) {
      const otro = it.opciones.find(o => o !== it.metodo);
      assert.ok(limpio(enunciadoMetodo(it, idioma) + explica4(it, c) + feedback4(it, otro, c)));
    }
    assert.ok(limpio(JSON.stringify(TX)));
  }
});

test('la tabla del ej. 3 tiene las dos magnitudes y el enunciado del ej. 1 no da la solución', () => {
  for (const it of generarN(L.generarCompuesta, 71, 300)) {
    const html = explica3(it, ctx('es'));
    assert.equal((html.match(/<tr>/g) ?? []).length, 4);
    assert.ok(/directa|inversa/.test(html));
  }
  for (const it of generarN(L.generarDirecta, 72, 300)) {
    const x = L.respuestaDirecta(it);
    if (x !== it.a && x !== it.b && x !== it.c) assert.ok(!new RegExp(`\\b${x}\\b`).test(enunciado1(it, 'es').replace(/<[^>]+>/g, '')), 'el enunciado enseña la solución');
  }
});

test('lo reservado para el papel no se genera (los casos de la hoja, en practicas-2e-pro-hoja-antes-de-empezar.test.js)', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const it of generarN(L.generarDirecta, 81, 200)) assert.equal(L.esReservado(1, it), false);
  const item = L.generarCompuesta(crearRng(5));
  const guardado = CASOS_HOJA.length;
  CASOS_HOJA.push({ ejercicio: 3, clave: L.clave3(item) });
  assert.equal(L.esReservado(3, item), true);
  for (const it of generarN(L.generarCompuesta, 5, 300)) assert.notEqual(L.clave3(it), L.clave3(item));
  CASOS_HOJA.length = guardado;
});
