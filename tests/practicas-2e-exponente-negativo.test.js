// Práctica de 2.º «Exponente cero y negativo» (ficha 51 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) contra BigInt y contra recalcular a mano, un segundo camino independiente.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-exponente-negativo/reserva.js';
import * as L from '../practicas/2e-exponente-negativo/logica.js';
import { TX, expresion1, expresion2, expresion3, explica1, explica2, explica3, feedback } from '../practicas/2e-exponente-negativo/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);
const plano = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** Variedad: ningún ítem (por clave) en más del 10 % y nunca el mismo dos veces seguidas. */
function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}

// --- Ejercicio 1 ----------------------------------------------------------------------------

/** Segundo camino: a⁰ como el cociente aᵏ : aᵏ, con BigInt. */
const cero = a => { const x = BigInt(a) ** 5n; return Number(x / x); };

function valorLento1(it) {
  switch (it.tipo) {
    case 'pos': return cero(it.a);
    case 'neg': return cero(it.a);
    case 'prod': return it.b * cero(it.a);
    case 'resta': return it.b - cero(it.a);
    default: return cero(it.a) + cero(it.b) + (it.c === null ? 0 : cero(it.c));
  }
}

test('ej. 1: la solución coincide con a⁰ = aᵏ : aᵏ y cumple las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    assert.equal(L.valorEj1(it), valorLento1(it));
    assert.ok(it.a >= 2 && it.a <= (it.tipo === 'pos' ? 99 : it.tipo === 'neg' ? 30 : 20));
    if (it.tipo === 'prod') assert.ok(it.b >= 2 && it.b <= 12);
    if (it.tipo === 'resta') assert.ok(it.b >= 3 && it.b <= 15);
    if (it.tipo === 'suma') {
      const bases = [it.a, it.b, it.c].filter(x => x !== null);
      assert.equal(new Set(bases).size, bases.length);
      assert.ok(bases.every(x => x >= 2 && x <= 20));
    }
  }
  for (const t of L.TIPOS_EJ1) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.tipo === 'suma' && i.c === null) && items.some(i => i.tipo === 'suma' && i.c !== null));
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj1)) {
    const v = L.valorEj1(it);
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 1);
    assert.equal(new Set(errores.map(e => e.valor)).size, errores.length);
    for (const e of errores) {
      assert.notEqual(e.valor, v);
      assert.equal(L.errorEj1(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
    }
    assert.equal(L.errorEj1(it, v + 7777), 'otro-error-potencia');
  }
  assert.equal(L.errorEj1({ tipo: 'pos', a: 7 }, 0), 'cero-es-cero');
  assert.equal(L.errorEj1({ tipo: 'pos', a: 7 }, 7), 'exponente-cero-da-la-base');
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: la fracción buena coincide con BigInt (signo incluido) y cumple las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    assert.ok(it.a >= 2 && it.a <= 10 && it.n >= 1 && it.n <= 4);
    const P = BigInt(it.a) ** BigInt(it.n);
    assert.ok(P <= BigInt(L.MAX_DENOMINADOR));
    const base = it.tipo === 'neg' ? -BigInt(it.a) : BigInt(it.a);
    const Q = base ** BigInt(it.n);
    const b = L.respuestaEj2(it);
    const signo = it.tipo === 'menos' ? -1n : Q < 0n ? -1n : 1n;
    assert.equal(BigInt(b.den), P);
    assert.equal(BigInt(b.num), signo);
    assert.ok(L.esAciertoEj2(it, b.num, b.den));
    assert.ok(L.esAciertoEj2(it, 2 * b.num, 2 * b.den), 'una forma equivalente vale');
    assert.ok(!L.esAciertoEj2(it, -b.num, b.den) && !L.esAciertoEj2(it, b.num, b.den + 1) && !L.esAciertoEj2(it, b.num, 0));
  }
  for (const t of L.TIPOS_EJ2) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => L.respuestaEj2(i).num < 0) && items.some(i => L.respuestaEj2(i).num > 0));
  assert.ok(items.some(i => i.n === 1) && items.some(i => i.n % 2 === 0) && items.some(i => i.n === 3));
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, sin repetidos por valor, y se reconoce', () => {
  for (const it of generarN(L.generarEj2)) {
    const b = L.respuestaEj2(it);
    const errores = L.erroresEj2(it);
    assert.ok(errores.length >= 2);
    const valores = new Set();
    for (const e of errores) {
      assert.ok(e.num * b.den !== b.num * e.den, `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj2(it, e.num, e.den));
      assert.equal(L.errorEj2(it, e.num, e.den), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
      valores.add(e.num / e.den);
    }
    assert.equal(valores.size, errores.length);
  }
  assert.equal(L.errorEj2({ tipo: 'pos', a: 2, n: 3 }, 8, 1), 'no-invierte');
  assert.equal(L.errorEj2({ tipo: 'pos', a: 2, n: 3 }, -8, 1), 'exponente-negativo-da-negativo');
  assert.equal(L.errorEj2({ tipo: 'pos', a: 2, n: 3 }, 1, 2), 'invierte-sin-elevar');
  assert.equal(L.errorEj2({ tipo: 'pos', a: 2, n: 3 }, -6, 1), 'multiplica-base-por-exponente');
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

/** Segundo camino: exponente con signo de la expresión, y el resultado 1/aᵏ con BigInt. */
function exponenteConSigno(it) {
  switch (it.tipo) {
    case 'mm': return -it.m + -it.n;
    case 'mp': return -it.m + it.n;
    case 'dm': return -it.m - it.n;
    case 'dn': return it.m - it.n;
    case 'pn': return -it.m * it.n;
    default: return it.m * -it.n;
  }
}

test('ej. 3: el exponente k es −(exponente con signo) ≥ 1 y cumple las cotas', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const e = exponenteConSigno(it);
    const k = L.exponenteEj3(it);
    assert.equal(k, -e);
    assert.ok(k >= 1 && k <= L.MAX_EXPONENTE_RESULTADO, `k = ${k}`);
    assert.ok(it.a >= 2 && it.a <= 9);
    if (it.tipo === 'mp') assert.ok(it.m > it.n);
    if (it.tipo === 'dn') assert.ok(it.n > it.m);
    assert.ok(L.esAciertoEj3(it, k) && !L.esAciertoEj3(it, -k) && !L.esAciertoEj3(it, k + 1));
  }
  for (const t of L.TIPOS_EJ3) assert.ok(items.some(i => i.tipo === t), t);
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj3)) {
    const k = L.exponenteEj3(it);
    const errores = L.erroresEj3(it);
    assert.ok(errores.some(e => e.id === 'deja-el-exponente-negativo' && e.valor === -k));
    assert.equal(new Set(errores.map(e => e.valor)).size, errores.length);
    for (const e of errores) {
      assert.ok(Number.isInteger(e.valor) && e.valor !== 0 && e.valor !== k);
      assert.ok(!L.esAciertoEj3(it, e.valor));
      assert.equal(L.errorEj3(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
    }
  }
});

// --- Comunes --------------------------------------------------------------------------------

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

test('no repite el mismo ítem dos veces seguidas en la práctica de verdad (el motor lo garantiza; aquí, que hay más de uno)', () => {
  for (const g of [L.generarEj1, L.generarEj2, L.generarEj3]) {
    const items = generarN(g, 9, 200);
    assert.ok(new Set(items.map(i => JSON.stringify(i))).size > 20);
  }
});

test('textos: expresiones, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r);
      for (const h of [expresion1(i1), expresion2(i2), expresion3(i3), explica1(i1, c), explica2(i2, c), explica3(i3, c),
        feedback(1, i1, '7', c), feedback(2, i2, '3/4', c), feedback(3, i3, '1/25', c)]) {
        assert.ok(limpio(h), h);
        assert.equal((h.match(/<ol/g) ?? []).length, (h.match(/<\/ol>/g) ?? []).length);
        assert.equal((h.match(/<sup>/g) ?? []).length, (h.match(/<\/sup>/g) ?? []).length);
      }
    }
  }
  for (const i of [0, 1, 2]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.notEqual(explica1({ tipo: 'pos', a: 3 }, ctx('es')), explica1({ tipo: 'pos', a: 3 }, ctx('en')));
  assert.equal(plano(expresion2({ tipo: 'pos', a: 2, n: 3 })).replace(/\s/g, ''), '2−3');
  assert.equal(plano(expresion2({ tipo: 'menos', a: 2, n: 3 })).replace(/\s/g, ''), '−2−3');
  assert.ok(!/-/.test(plano(expresion3({ tipo: 'mm', a: 2, m: 3, n: 4 }))), 'el menos es U+2212');
});
