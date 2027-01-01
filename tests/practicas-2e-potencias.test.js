// Práctica de 2.º «Potencias y sus propiedades» (ficha 14 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) contra BigInt, un segundo camino independiente de `logica.js`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-potencias/reserva.js';
import * as L from '../practicas/2e-potencias/logica.js';
import { TX, expresion1, expresion2, expresion3, expresion4, explica1, explica2, explica3, explica4, feedbackCasillas } from '../practicas/2e-potencias/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const B = (b, e) => BigInt(b) ** BigInt(e);
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);
const plano = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** Variedad: ningún ítem (por clave) en más del 10 % de los ítems de su ejercicio. */
function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}

// --- Ejercicio 1 ----------------------------------------------------------------------------

/** Segundo camino: multiplicar n veces a mano. */
function valorLento1(it) {
  let p = 1;
  const base = it.tipo === 'sin' ? it.a : -it.a;
  for (let i = 0; i < it.n; i++) p *= base;
  return it.tipo === 'sin' ? -p : it.tipo === 'doble' ? -p : p;
}

test('ej. 1: la solución coincide con multiplicar a mano, |valor| ≤ 9999 y a de 2 a 9', () => {
  for (const it of generarN(L.generarEj1)) {
    assert.ok(it.a >= 2 && it.a <= 9 && it.n >= 2 && it.n <= 5);
    if (it.n === 5) assert.ok(it.a <= 6);
    assert.equal(L.valorEj1(it), valorLento1(it));
    assert.ok(Math.abs(L.valorEj1(it)) <= L.MAX_RESULTADO);
  }
});

test('ej. 1: salen los tres tipos, pares e impares, y los signos del resultado de las dos formas', () => {
  const items = generarN(L.generarEj1);
  for (const tipo of L.TIPOS_EJ1) assert.ok(items.some(i => i.tipo === tipo));
  assert.ok(items.some(i => L.valorEj1(i) > 0) && items.some(i => L.valorEj1(i) < 0));
  assert.ok(items.some(i => i.n % 2 === 0) && items.some(i => i.n % 2 === 1));
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre da otro valor que la respuesta buena, sin repetidos, y se reconoce', () => {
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
});

test('ej. 1: los errores clásicos están donde toca', () => {
  assert.equal(L.valorEj1({ tipo: 'con', a: 3, n: 4 }), 81);
  assert.equal(L.valorEj1({ tipo: 'sin', a: 3, n: 4 }), -81);
  assert.equal(L.valorEj1({ tipo: 'doble', a: 3, n: 4 }), -81);
  assert.equal(L.valorEj1({ tipo: 'doble', a: 3, n: 3 }), 27);
  assert.equal(L.errorEj1({ tipo: 'sin', a: 3, n: 4 }, 81), 'signo-contrario');
  assert.equal(L.errorEj1({ tipo: 'con', a: 3, n: 4 }, -81), 'signo-contrario');
  assert.equal(L.errorEj1({ tipo: 'con', a: 3, n: 3 }, -9), 'base-por-exponente');
  assert.equal(L.errorEj1({ tipo: 'doble', a: 2, n: 4 }, 16), 'signo-contrario');
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: la solución coincide con BigInt (producto y cociente exactos) y cumple las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    assert.ok(it.a >= 2 && it.a <= 9 && it.m >= 2 && it.n >= 2);
    const E = L.exponenteEj2(it);
    if (it.op === 'mul') {
      assert.ok(it.m <= 7 && it.n <= 7 && it.m + it.n <= 12);
      assert.equal(B(it.a, it.m) * B(it.a, it.n), B(it.a, E));
    } else {
      assert.ok(it.m >= 4 && it.m <= 12 && E >= 2);
      assert.equal(B(it.a, it.m) % B(it.a, it.n), 0n);
      assert.equal(B(it.a, it.m) / B(it.a, it.n), B(it.a, E));
    }
    assert.ok(L.esAciertoEj2(it, it.a, E));
    assert.ok(!L.esAciertoEj2(it, it.a, E + 1) && !L.esAciertoEj2(it, it.a * it.a, E));
  }
  assert.ok(items.some(i => i.op === 'mul') && items.some(i => i.op === 'div'));
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, y se reconoce; otra base equivalente no es acierto', () => {
  for (const it of generarN(L.generarEj2)) {
    const E = L.exponenteEj2(it);
    for (const e of L.erroresEj2(it)) {
      assert.ok(B(e.base, e.exp) !== B(it.a, E), `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj2(it, e.base, e.exp));
      assert.equal(L.errorEj2(it, e.base, e.exp), e.id);
    }
    // Una forma equivalente con otra base: 2⁶ y 4³ (si la hay)
    for (const d of [2, 3]) {
      if (E % d === 0 && it.a ** d <= 999 && L.mismoValor(it.a ** d, E / d, it.a, E)) {
        assert.ok(!L.esAciertoEj2(it, it.a ** d, E / d));
        assert.equal(L.errorEj2(it, it.a ** d, E / d), 'otra-forma-equivalente');
      }
    }
  }
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

test('ej. 3: la solución coincide con BigInt en los tres tipos y cumple las cotas', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const r = L.respuestaEj3(it);
    assert.ok(it.n >= 2 && it.n <= 4);
    if (it.tipo === 'pp') {
      assert.ok(it.a >= 2 && it.a <= 9 && it.m >= 2 && it.m <= 4);
      assert.equal(B(B(it.a, it.m), it.n), B(r.base, r.exp));
      assert.equal(r.fija, 'base');
    } else if (it.tipo === 'prod') {
      assert.notEqual(it.a, it.b);
      assert.ok(r.base <= 60);
      assert.equal(B(it.a, it.n) * B(it.b, it.n), B(r.base, r.exp));
      assert.equal(r.fija, 'exp');
    } else {
      assert.equal(it.a % it.b, 0);
      assert.ok(it.a <= 60 && r.base >= 2);
      assert.equal(B(it.a, it.n) / B(it.b, it.n), B(r.base, r.exp));
      assert.equal(B(it.a, it.n) % B(it.b, it.n), 0n);
    }
    assert.ok(Number.isInteger(r.base) && Number.isInteger(r.exp));
    assert.ok(L.esAciertoEj3(it, r.base, r.exp));
    assert.ok(!L.esAciertoEj3(it, r.base, r.exp + 1));
  }
  for (const t of L.TIPOS_EJ3) assert.ok(items.some(i => i.tipo === t));
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre vale distinto que la buena, y se reconoce', () => {
  for (const it of generarN(L.generarEj3)) {
    const r = L.respuestaEj3(it);
    for (const e of L.erroresEj3(it)) {
      assert.ok(B(e.base, e.exp) !== B(r.base, r.exp), `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj3(it, e.base, e.exp));
      assert.equal(L.errorEj3(it, e.base, e.exp), e.id);
    }
  }
});

test('ej. 3: el caso de la revisión de la 04, (2ⁿ)² con el exponente a la base, no es acierto y se nombra', () => {
  const it = { tipo: 'pp', a: 2, m: 3, n: 2 };
  assert.ok(L.esAciertoEj3(it, 2, 6));
  assert.ok(!L.esAciertoEj3(it, 4, 3));
  assert.equal(L.errorEj3(it, 4, 3), 'otra-forma-equivalente');
  assert.ok(L.mismoValor(4, 3, 2, 6));
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

/** Segundo camino: el valor de la expresión como número exacto. */
function valorExpresion4(it) {
  const c = it.c;
  switch (it.tipo) {
    case 'mc': return (B(c, it.m) * B(c, it.n)) / B(c, it.k);
    case 'ppm': return B(B(c, it.m), it.n) * B(c, it.k);
    case 'ppd': return B(B(c, it.m), it.n) / B(c, it.k);
    case 'bpm': return B(c ** it.x, it.m) * B(c ** it.y, it.n);
    default: return B(c ** it.x, it.m) / B(c ** it.y, it.n);
  }
}

test('ej. 4: la solución coincide con BigInt en los cinco tipos; divisiones exactas; exponente del resultado de 2 a 20', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const E = L.exponenteEj4(it);
    assert.ok(E >= 2 && E <= L.MAX_EXPONENTE_RESULTADO);
    assert.equal(valorExpresion4(it), B(it.c, E));
    if (it.tipo === 'mc') assert.equal((B(it.c, it.m) * B(it.c, it.n)) % B(it.c, it.k), 0n);
    if (it.tipo === 'ppd') assert.equal(B(B(it.c, it.m), it.n) % B(it.c, it.k), 0n);
    if (it.tipo === 'bpd') assert.equal(B(it.c ** it.x, it.m) % B(it.c ** it.y, it.n), 0n);
    if (it.tipo === 'bpm' || it.tipo === 'bpd') {
      assert.ok([2, 3, 5].includes(it.c));
      assert.notEqual(it.x, it.y);
      assert.ok(it.x > 1 || it.y > 1);
      assert.ok(it.m >= 2 && it.m <= 5 && it.n >= 2 && it.n <= 5);
    } else {
      assert.ok(it.c >= 2 && it.c <= 9);
    }
    assert.ok(L.esAciertoEj4(it, it.c, E));
    assert.ok(!L.esAciertoEj4(it, it.c, E - 1));
  }
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.c === 2 && i.tipo === 'bpm' && (i.x === 2 || i.y === 2)), 'salen 4 = 2²');
  assert.ok(items.some(i => i.c === 2 && (i.x === 3 || i.y === 3)), 'salen 8 = 2³');
  variedad(items, L.clave4);
});

test('ej. 4: todo error con nombre vale distinto que la buena, y se reconoce', () => {
  for (const it of generarN(L.generarEj4)) {
    const E = L.exponenteEj4(it);
    for (const e of L.erroresEj4(it)) {
      assert.ok(B(e.base, e.exp) !== B(it.c, E), `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj4(it, e.base, e.exp));
      assert.equal(L.errorEj4(it, e.base, e.exp), e.id);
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

test('textos: expresiones, explicaciones y feedback, en los dos idiomas, sin restos ni «×» ni «:» mal puestos', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r);
      for (const h of [expresion1(i1), expresion2(i2), expresion3(i3), expresion4(i4), explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c),
        feedbackCasillas(2, i2, 3, 4, c), feedbackCasillas(3, i3, 3, 4, c), feedbackCasillas(4, i4, 3, 4, c)]) {
        assert.ok(limpio(h), h);
        assert.equal((h.match(/<ol/g) ?? []).length, (h.match(/<\/ol>/g) ?? []).length);
        assert.equal((h.match(/<sup>/g) ?? []).length, (h.match(/<\/sup>/g) ?? []).length);
      }
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.notEqual(explica1({ tipo: 'con', a: 3, n: 4 }, ctx('es')), explica1({ tipo: 'con', a: 3, n: 4 }, ctx('en')));
  assert.ok(plano(expresion1({ tipo: 'sin', a: 3, n: 4 })).replace(/\s/g, '') === '−34');
  assert.ok(plano(expresion1({ tipo: 'doble', a: 3, n: 4 })).replace(/\s/g, '') === '−(−3)4');
});
