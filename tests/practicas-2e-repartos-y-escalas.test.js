// Práctica de 2.º «Repartos, escalas y velocidad» (ficha 55 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (BigInt, comprobaciones inversas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-repartos-y-escalas/reserva.js';
import * as L from '../practicas/2e-repartos-y-escalas/logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback } from '../practicas/2e-repartos-y-escalas/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);
const suma = v => v.reduce((a, b) => a + b, 0);

function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}
test('ej. 1: las partes suman el total, guardan la razón y cumplen las cotas del contexto', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ1[it.ctx];
    const total = L.totalEj1(it);
    assert.ok(total >= c.total[0] && total <= c.total[1], L.clave1(it));
    const buenas = L.respuestaEj1(it).map(d => d.valor());
    assert.equal(suma(buenas), total);
    // segundo camino: cada parte · suma de razones = razón · total
    const s = suma(it.razones);
    buenas.forEach((p, i) => assert.equal(p * s, it.razones[i] * total));
    assert.ok(it.razones.length >= 2 && it.razones.length <= 3 && s <= L.MAX_SUMA_EJ1);
    assert.equal(new Set(it.nombres).size, it.razones.length);
    assert.ok(buenas.every(p => p >= 1 && Number.isInteger(p)));
    assert.ok(!it.razones.every(r => r === it.razones[0]));
    assert.ok(L.esAciertoEj1(it, L.respuestaEj1(it)));
    assert.ok(!L.esAciertoEj1(it, L.respuestaEj1(it).slice(1)));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ1)) assert.ok(items.some(i => i.ctx === c), c);
  assert.ok(items.some(i => i.razones.length === 2) && items.some(i => i.razones.length === 3));
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj1)) {
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 1, L.clave1(it));
    for (const e of errores) {
      assert.ok(!L.esAciertoEj1(it, e.valores), e.id);
      assert.ok(errorValido(e.id) === e.id);
      assert.equal(L.errorEj1(it, e.valores), errores.find(o => o.valores.every((x, i) => x.equals(e.valores[i]))).id);
      vistos.add(e.id);
    }
  }
  assert.ok(vistos.has('reparto-a-partes-iguales') && vistos.has('orden-invertido'));
  const it = { ctx: 'dinero', razones: [2, 3, 5], k: 20, nombres: ['Nora', 'Iker', 'Vera'] };
  assert.equal(L.errorEj1(it, [L.dec(1), L.dec(2), L.dec(3)]), 'otro-error-reparto');
  assert.equal(L.errorEj1(it, [L.dec(100), L.dec(60), L.dec(40)]), 'orden-invertido');
  const dos = { ctx: 'cromos', razones: [1, 3], k: 25, nombres: ['Nora', 'Iker'] };
  assert.equal(L.errorEj1(dos, [L.dec(50), L.dec(50)]), 'reparto-a-partes-iguales');
  assert.equal(L.errorEj1(dos, [L.dec(75), L.dec(25)]), 'orden-invertido');
});

test('ej. 2: la parte del primero sale por BigInt, es mayor cuanto menor es su dato y cumple las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ2[it.ctx];
    const total = L.totalEj2(it);
    assert.ok(total >= c.total[0] && total <= c.total[1], L.clave2(it));
    assert.ok(it.a !== it.b && it.a >= 1 && it.b >= 1 && it.a <= c.max && it.b <= c.max);
    assert.ok(it.ctx !== 'tiempo' || (it.a % 5 === 0 && it.b % 5 === 0));
    // partes ∝ 1/a y 1/b: parte1 · a = parte2 · b y suman el total
    const p1 = BigInt(L.respuestaEj2(it).valor());
    const p2 = BigInt(total) - p1;
    assert.equal(p1 * BigInt(it.a), p2 * BigInt(it.b), L.clave2(it));
    assert.ok(p1 > 0n && p2 > 0n);
    assert.equal(it.a < it.b, p1 > p2);
    assert.ok(L.esAciertoEj2(it, L.respuestaEj2(it)));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ2)) assert.ok(items.some(i => i.ctx === c), c);
  assert.ok(items.some(i => i.a < i.b) && items.some(i => i.a > i.b));
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj2)) {
    const buena = L.respuestaEj2(it);
    const errores = L.erroresEj2(it);
    assert.ok(errores.length >= 1, L.clave2(it));
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena) && !L.esAciertoEj2(it, e.valor), e.id);
      assert.equal(L.errorEj2(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
      vistos.add(e.id);
    }
  }
  assert.ok(vistos.has('reparto-directo'));
  const it = { ctx: 'faltas', a: 2, b: 3, k: 20, nombres: ['Nora', 'Iker'] };
  assert.ok(L.respuestaEj2(it).equals(L.dec(60)));
  assert.equal(L.errorEj2(it, L.dec(40)), 'reparto-directo');
  assert.equal(L.errorEj2(it, L.dec(50)), 'reparto-a-partes-iguales');
});

test('ej. 3: la medida real sale por BigInt, vuelve al papel y cumple las cotas de cada contexto', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ3[it.ctx];
    assert.ok(c.escalas.includes(it.n) && it.cm >= c.cm[0] && it.cm <= c.cm[1], L.clave3(it));
    const real = L.realEj3(it);
    assert.ok(real.valor() >= c.real[0] - 1e-9 && real.valor() <= c.real[1] + 1e-9, `${it.ctx} ${real.valor()}`);
    // real (en unidades de f cm) · f = cm · n, con enteros
    assert.equal(BigInt(real.m) * BigInt(c.f), BigInt(it.cm) * BigInt(it.n) * 10n ** BigInt(real.k));
    assert.equal(L.respuestaEj3(it).valor(), it.sentido === 'real' ? real.valor() : it.cm);
    assert.ok(L.esAciertoEj3(it, L.respuestaEj3(it)));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ3)) assert.ok(items.some(i => i.ctx === c), c);
  for (const s of L.SENTIDOS_EJ3) assert.ok(items.some(i => i.sentido === s), s);
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj3)) {
    const buena = L.respuestaEj3(it);
    const errores = L.erroresEj3(it);
    assert.ok(errores.length >= 2, L.clave3(it));
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena) && !L.esAciertoEj3(it, e.valor), e.id);
      assert.ok(L.errorEj3(it, e.valor) === e.id || errores.some(o => o.valor.equals(e.valor) && o.id === L.errorEj3(it, e.valor)));
      assert.ok(errorValido(e.id) === e.id);
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
      vistos.add(e.id);
    }
  }
  assert.ok(vistos.has('sin-cambio-de-unidad') && vistos.has('unidad-mal-convertida'));
  const it = { ctx: 'piso', n: 50, cm: 8, sentido: 'real' };
  assert.ok(L.respuestaEj3(it).equals(L.dec(4)));
  assert.equal(L.errorEj3(it, L.dec(400)), 'sin-cambio-de-unidad');
  assert.equal(L.errorEj3(it, L.dec(40)), 'unidad-mal-convertida');
});

test('ej. 4: velocidad, distancia y tiempo cuadran por BigInt y cumplen las cotas de cada vehículo', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const c = L.VEHICULOS_EJ4[it.veh];
    assert.ok(it.v >= c.v[0] && it.v <= c.v[1] && (it.v - c.v[0]) % c.paso === 0, L.clave4(it));
    const TOPE = { pie: 6, bici: 30, coche: 120, tren: 300 };
    assert.ok(it.v <= TOPE[it.veh] && c.v[1] <= TOPE[it.veh], 'velocidad creíble ' + it.veh);
    assert.ok(it.T >= c.tiempo[0] && it.T <= c.tiempo[1] && it.T % 5 === 0);
    assert.equal((BigInt(it.v) * BigInt(it.T)) % 60n, 0n);
    const d = Number((BigInt(it.v) * BigInt(it.T)) / 60n);
    assert.equal(L.distanciaEj4(it), d);
    assert.ok(d >= 2 && d <= c.maxD);
    // las tres respuestas son coherentes entre sí: v·T = 60·d
    const r = L.respuestaEj4(it).valor();
    if (it.tipo === 'distancia') assert.equal(r, d);
    if (it.tipo === 'tiempo') assert.equal(d * 60, it.v * r);
    if (it.tipo === 'velocidad') assert.equal(r * it.T, 60 * d);
    assert.ok(L.esAciertoEj4(it, L.respuestaEj4(it)));
  }
  for (const v of Object.keys(L.VEHICULOS_EJ4)) assert.ok(items.some(i => i.veh === v), v);
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.T % 60 !== 0) && items.some(i => i.T >= 60));
  variedad(items, L.clave4);
});

test('ej. 4: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj4)) {
    const buena = L.respuestaEj4(it);
    const errores = L.erroresEj4(it);
    assert.ok(errores.length >= 1, L.clave4(it));
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena) && !L.esAciertoEj4(it, e.valor), `${e.id} ${L.clave4(it)}`);
      assert.ok(L.errorEj4(it, e.valor) === e.id);
      assert.ok(errorValido(e.id) === e.id);
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
      vistos.add(e.id);
    }
  }
  for (const id of ['hora-decimal-mal', 'olvida-los-minutos', 'no-pasa-a-minutos', 'division-al-reves']) assert.ok(vistos.has(id), id);
  const it = { veh: 'coche', tipo: 'distancia', v: 80, T: 135 };
  assert.ok(L.respuestaEj4(it).equals(L.dec(180)));
  assert.equal(L.errorEj4(it, L.dec(172)), 'hora-decimal-mal');
  assert.equal(L.errorEj4(it, L.dec(160)), 'olvida-los-minutos');
});

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  const rng = crearRng(5);
  const it = L.generarEj2(rng);
  HUELLAS_EXAMEN.add(L.huellaDe(2, it));
  try {
    assert.ok(L.esReservado(2, it));
    for (const x of generarN(L.generarEj2, 3, 2000)) assert.notEqual(L.clave2(x), L.clave2(it));
  } finally {
    HUELLAS_EXAMEN.delete(L.huellaDe(2, it));
  }
  assert.ok(!L.esReservado(2, it));
});

test('textos: enunciados, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r);
      for (const h of [enunciado1(i1, c), enunciado2(i2, c), enunciado3(i3, c), enunciado4(i4, c), explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c),
        feedback(1, i1, '1; 2', c), feedback(2, i2, '7', c), feedback(3, i3, '7', c), feedback(4, i4, '7', c)]) {
        assert.ok(limpio(h), h);
        for (const etiqueta of ['ol', 'span']) assert.equal((h.match(new RegExp(`<${etiqueta}[ >]`, 'g')) ?? []).length, (h.match(new RegExp(`</${etiqueta}>`, 'g')) ?? []).length, h);
      }
      // el enunciado no da la respuesta como número suelto escrito por el generador: el del ej. 4 no lleva la incógnita
      const r4 = L.respuestaEj4(i4).valor();
      if (i4.tipo === 'velocidad') assert.ok(!new RegExp(`(^|[^\\d.,])${r4}[ \u00a0]km/h`).test(enunciado4(i4, c)));
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.ok(enunciado3({ ctx: 'mapa', n: 250000, cm: 8, sentido: 'real' }, ctx('es')).includes('250\u00a0000'));
  assert.ok(enunciado3({ ctx: 'mapa', n: 250000, cm: 8, sentido: 'real' }, ctx('en')).includes('250,000'));
  assert.ok(enunciado4({ veh: 'coche', tipo: 'distancia', v: 80, T: 135 }, ctx('es')).includes('2\u00a0h 15\u00a0min'));
});
