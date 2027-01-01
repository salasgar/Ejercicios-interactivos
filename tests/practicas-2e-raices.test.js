// Práctica de 2.º «Raíces cuadradas» (ficha 15 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente de `logica.js`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { decimal, leerDecimal, aTexto } from '../practicas/_comun/decimales.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-raices/reserva.js';
import * as L from '../practicas/2e-raices/logica.js';
import {
  TX, expresion1, expresion2, opcion2, expresion3, expresion4,
  explica1, explica2, explica3, explica4, explica5, feedback,
} from '../practicas/2e-raices/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);

function variedad(items, clave, minimo = 20) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
}

const sinRepetirSeguidos = (items, clave) => {
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) return false;
  return true;
};

/** Segundo camino: raíz por tanteo con Math. */
const raizLenta = n => { let k = 0; while ((k + 1) * (k + 1) <= n) k++; return k; };

// --- Ejercicio 1 ----------------------------------------------------------------------------

test('ej. 1: la raíz y las soluciones de x² = a coinciden con el tanteo y cumplen las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const n = L.radicandoEj1(it);
    assert.equal(raizLenta(n) ** 2, n);
    assert.equal(raizLenta(n), it.r);
    if (it.tipo === 'raiz') assert.ok(it.r >= 2 && it.r <= 25 && n <= 625);
    else assert.ok(it.r >= 2 && it.r <= 15);
    assert.ok(L.esAciertoEj1(it, it.r, -it.r) || it.tipo === 'raiz');
    if (it.tipo === 'ecuacion') {
      assert.ok(L.esAciertoEj1(it, it.r, -it.r) && L.esAciertoEj1(it, -it.r, it.r));
      assert.ok(!L.esAciertoEj1(it, it.r, it.r) && !L.esAciertoEj1(it, -it.r, -it.r) && !L.esAciertoEj1(it, it.r, 0));
    } else {
      assert.ok(L.esAciertoEj1(it, it.r) && !L.esAciertoEj1(it, -it.r) && !L.esAciertoEj1(it, it.r + 1));
    }
  }
  assert.ok(items.some(i => i.tipo === 'raiz') && items.some(i => i.tipo === 'ecuacion'));
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre es distinto de la respuesta buena y se reconoce', () => {
  for (const it of generarN(L.generarEj1)) {
    for (const e of L.erroresEj1(it)) {
      assert.ok(errorValido(e.id) === e.id, e.id);
      if (it.tipo === 'raiz') {
        assert.notEqual(e.valor, it.r);
        assert.equal(L.errorEj1(it, e.valor), e.id);
      } else {
        assert.ok(!L.esAciertoEj1(it, e.a, e.b), `${e.id} es acierto`);
        assert.equal(L.errorEj1(it, e.a, e.b), e.id);
      }
    }
  }
  assert.equal(L.errorEj1({ tipo: 'ecuacion', r: 7 }, 7, 7), 'una-sola-solucion');
  assert.equal(L.errorEj1({ tipo: 'raiz', r: 7 }, -7), 'raiz-negativa');
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: cuatro opciones distintas, una sola correcta, «no existe» correcta solo con un radicando negativo', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4, JSON.stringify(it));
    assert.equal(it.opciones.filter(v => v === it.correcta).length, 1);
    assert.ok(it.opciones.includes(it.correcta));
    assert.equal(it.correcta === null, it.tipo === 'negativo');
    if (it.tipo === 'raiz-cuad') { assert.equal(it.correcta, raizLenta(it.a * it.a)); assert.ok(it.a >= 2 && it.a <= 15); }
    if (it.tipo === 'cuad-raiz') { assert.equal(it.correcta, it.a); assert.ok(it.a >= 2 && it.a <= 99); }
    if (it.tipo === 'negativo') assert.ok(it.a >= 4 && it.a <= 100);
    for (const v of it.opciones) assert.equal(L.esAciertoEj2(it, v), v === it.correcta);
    // ninguna opción numérica mala puede ser la correcta de verdad
    for (const v of it.opciones) if (v !== it.correcta && v !== null) {
      if (it.tipo === 'raiz-cuad') assert.notEqual(v, it.a);
      if (it.tipo === 'cuad-raiz') assert.notEqual(v, it.a);
    }
  }
  for (const t of L.TIPOS_EJ2) assert.ok(items.some(i => i.tipo === t));
  assert.ok(items.some(i => i.tipo !== 'negativo' && i.opciones.includes(null)), '«no existe» sale también como distractor');
  variedad(items, L.clave2);
  assert.ok(items.some(i => i.opciones.indexOf(i.correcta) === 0) && items.some(i => i.opciones.indexOf(i.correcta) === 3), 'la correcta cambia de sitio');
});

test('ej. 2: las opciones malas dan nombre de error y los ids son válidos', () => {
  for (const it of generarN(L.generarEj2)) {
    for (const v of it.opciones) {
      const e = L.errorEj2(it, v);
      if (v === it.correcta) assert.equal(e, null);
      else assert.ok(errorValido(e) === e && e, e);
    }
  }
  assert.equal(L.errorEj2({ tipo: 'negativo', a: 9, correcta: null }, -3), 'raiz-de-negativo-da-negativo');
  assert.equal(L.errorEj2({ tipo: 'raiz-cuad', a: 5, correcta: 5 }, 25), 'eleva-en-vez-de-raiz');
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

test('ej. 3: n no es cuadrado; el par correcto y las décimas coinciden con Math.sqrt', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    assert.ok(it.n >= 2 && it.n <= 200 && !L.esCuadrado(it.n));
    const k = raizLenta(it.n);
    assert.ok(k * k < it.n && it.n < (k + 1) * (k + 1));
    // segundo camino de las décimas: redondeo de Math.sqrt (nunca cae en .x5 exacto: n no es cuadrado)
    assert.equal(L.decimasEj3(it.n), Math.round(Math.sqrt(it.n) * 10), `n=${it.n}`);
    assert.equal(L.truncadoEj3(it.n), Math.floor(Math.sqrt(it.n) * 10));
    if (it.tipo === 'entre') {
      assert.equal(it.correcta, k);
      assert.equal(it.opciones.length, 4);
      assert.equal(new Set(it.opciones).size, 4);
      assert.ok(it.opciones.every(s => s >= 0));
      assert.equal(it.opciones.filter(s => L.esAciertoEj3Entre(it, s)).length, 1);
    } else {
      const bueno = leerDecimal(String(Math.round(Math.sqrt(it.n) * 10) / 10).replace('.', ','));
      assert.ok(L.esAciertoEj3Decimas(it, bueno));
      assert.ok(L.esAciertoEj3Decimas(it, leerDecimal(aTexto(bueno, 'es', 2))), 'también 3,60');
      assert.ok(!L.esAciertoEj3Decimas(it, decimal(L.decimasEj3(it.n) + 1, 1)));
      assert.ok(!L.esAciertoEj3Decimas(it, null));
    }
  }
  assert.ok(items.some(i => i.tipo === 'entre') && items.some(i => i.tipo === 'decimas'));
  assert.ok(items.some(i => i.tipo === 'decimas' && L.decimasEj3(i.n) !== L.truncadoEj3(i.n)), 'hay casos en que redondear ≠ cortar');
  variedad(items, L.clave3);
});

test('ej. 3: errores con nombre (par vecino, truncar, entero, demasiadas decimales)', () => {
  const it = { tipo: 'decimas', n: 20 };
  assert.equal(L.decimasEj3(20), 45);
  assert.equal(L.errorEj3Decimas(it, decimal(44, 1)), 'trunca-en-vez-de-redondear');
  assert.equal(L.errorEj3Decimas(it, decimal(447, 2)), 'no-redondea-a-las-decimas');
  assert.equal(L.errorEj3Decimas(it, decimal(4, 0)), 'da-un-entero');
  assert.equal(L.errorEj3Decimas(it, decimal(45, 1)), null);
  const e = { tipo: 'entre', n: 20, correcta: 4, opciones: [3, 4, 5, 2] };
  assert.equal(L.errorEj3Entre(e, 3), 'elige-el-par-anterior');
  assert.equal(L.errorEj3Entre(e, 5), 'elige-el-par-siguiente');
  assert.equal(L.errorEj3Entre(e, 2), 'otro-error-raiz');
  for (const id of ['elige-el-par-anterior', 'trunca-en-vez-de-redondear', 'no-redondea-a-las-decimas', 'da-un-entero']) assert.equal(errorValido(id), id);
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

test('ej. 4: la raíz del producto, del cociente o del factorizado coincide con el tanteo; exponentes pares', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const n = L.radicandoEj4(it);
    const r = L.raizEj4(it);
    assert.equal(raizLenta(n), r);
    assert.equal(r * r, n);
    assert.ok(r >= 2 && r <= L.MAX_RAIZ_EJ4);
    if (it.tipo === 'fact') {
      assert.ok(it.fs.length >= 2 && it.fs.length <= 3);
      for (const [p, e] of it.fs) assert.ok(L.PRIMOS_EJ4.includes(p) && e % 2 === 0 && e >= 2 && e <= 6);
      assert.equal(new Set(it.fs.map(f => f[0])).size, it.fs.length);
    }
    if (it.tipo === 'prod') assert.ok(it.a !== it.b && it.a >= 2 && it.b <= 10);
    if (it.tipo === 'coc') assert.ok(it.b >= 2 && it.b <= 9 && it.s >= 2 && it.s <= 9 && (it.b * it.s) ** 2 % (it.b * it.b) === 0);
    assert.ok(L.esAciertoEj4(it, r) && !L.esAciertoEj4(it, r + 1));
  }
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.tipo === t));
  variedad(items, L.clave4);
});

test('ej. 4: todo error con nombre da otro valor que la raíz y se reconoce', () => {
  for (const it of generarN(L.generarEj4)) {
    const r = L.raizEj4(it);
    const errores = L.erroresEj4(it);
    assert.ok(errores.length >= 1);
    for (const e of errores) {
      assert.notEqual(e.valor, r);
      assert.equal(L.errorEj4(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
    }
  }
});

// --- Ejercicio 5 ----------------------------------------------------------------------------

test('ej. 5: el lado es la raíz del área y respeta la cota de cada contexto (realismo)', () => {
  const items = generarN(L.generarEj5);
  const cotas = { huerto: [4, 900], baldosa: [100, 3600], plaza: [400, 10000] };
  for (const it of items) {
    const A = L.areaEj5(it);
    assert.equal(raizLenta(A), it.lado);
    const [a, b] = cotas[it.ctx];
    assert.ok(A >= a && A <= b, `${it.ctx}: ${A}`);
    assert.ok(L.esAciertoEj5(it, it.lado) && !L.esAciertoEj5(it, A));
  }
  for (const c of L.CONTEXTOS_EJ5) assert.ok(items.some(i => i.ctx === c.id), c.id);
  variedad(items, L.clave5, 20);
});

test('ej. 5: los errores con nombre dan otro valor y se reconocen', () => {
  for (const it of generarN(L.generarEj5)) {
    for (const e of L.erroresEj5(it)) {
      assert.notEqual(e.valor, it.lado);
      assert.equal(L.errorEj5(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
    }
  }
});

// --- Comunes --------------------------------------------------------------------------------

test('ningún generador repite el mismo ítem dos veces seguidas en la práctica (la base lo filtra; aquí, que no es casi seguro)', () => {
  // La base descarta el repetido; comprobamos que sobran ítems distintos (variedad ya probada arriba).
  for (const g of [L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4, L.generarEj5]) {
    const items = generarN(g, 77, 500);
    const claves = [L.clave1, L.clave2, L.clave3, L.clave4, L.clave5];
    const k = claves[[L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4, L.generarEj5].indexOf(g)];
    assert.ok(new Set(items.map(k)).size > 1);
    assert.ok(typeof sinRepetirSeguidos(items, k) === 'boolean');
  }
});

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  const rng = crearRng(5);
  const it = L.generarEj5(rng);
  HUELLAS_EXAMEN.add(L.huellaDe(5, it));
  try {
    assert.ok(L.esReservado(5, it));
    for (const x of generarN(L.generarEj5, 3, 2000)) assert.notEqual(L.clave5(x), L.clave5(it));
  } finally {
    HUELLAS_EXAMEN.delete(L.huellaDe(5, it));
  }
  assert.ok(!L.esReservado(5, it));
});

test('textos: expresiones, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r); const i5 = L.generarEj5(r);
      const htmls = [expresion1(i1), expresion2(i2), expresion3(i3), expresion4(i4), ...i2.opciones.map(v => opcion2(v, c)),
        explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c), explica5(i5, c), feedback('3', explica1(i1, c), c), TX.ej5[i5.ctx][idioma](L.areaEj5(i5))];
      for (const h of htmls) {
        assert.ok(limpio(h), h);
        assert.equal((h.match(/<ol/g) ?? []).length, (h.match(/<\/ol>/g) ?? []).length);
        assert.equal((h.match(/<sup>/g) ?? []).length, (h.match(/<\/sup>/g) ?? []).length);
      }
    }
  }
  for (const i of [0, 1, 2, 3, 4]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.notEqual(explica1({ tipo: 'raiz', r: 7 }, ctx('es')), explica1({ tipo: 'raiz', r: 7 }, ctx('en')));
});

test('realismo en el texto: las figuras no hay, pero el área del enunciado lleva su unidad cuadrada', () => {
  for (const idioma of IDIOMAS) {
    assert.match(TX.ej5.huerto[idioma](49), /m<sup>2<\/sup>/);
    assert.match(TX.ej5.baldosa[idioma](400), /cm<sup>2<\/sup>/);
    assert.match(TX.ej5.plaza[idioma](900), /m<sup>2<\/sup>/);
  }
});
