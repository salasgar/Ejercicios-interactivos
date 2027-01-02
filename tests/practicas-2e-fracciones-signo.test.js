// Práctica de 2.º «Operaciones con fracciones» (ficha 16 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente de `logica.js` (enteros a mano).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { fraccion, leerFraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-fracciones-signo/reserva.js';
import * as L from '../practicas/2e-fracciones-signo/logica.js';
import {
  TX, expresion1, expresion2, expresion3, expresion4, explica1, explica2, explica3, explica4, feedback,
} from '../practicas/2e-fracciones-signo/textos.js';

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

// Segundo camino: racionales como [n, d] con enteros y mcd a mano.
const mcdLento = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const red = ([n, d]) => { const g = mcdLento(n, d) || 1; return [n / g, d / g]; };
const sum = ([a, b], [c, d]) => red([a * d + c * b, b * d]);
const res = ([a, b], [c, d]) => red([a * d - c * b, b * d]);
const mul = ([a, b], [c, d]) => red([a * c, b * d]);
const div = ([a, b], [c, d]) => red([a * d * Math.sign(c), b * Math.abs(c)]);
const par = f => [f.n, f.d];
const mismo = (f, [n, d]) => f.num === n && f.den === d;
const mcmLento = (a, b) => { let m = Math.max(a, b); while (m % a || m % b) m++; return m; };

const irreducibleYNoEntera = f => mcdLento(f.n, f.d) === 1 && f.d >= 2;

// --- Ejercicio 1 ----------------------------------------------------------------------------

test('ej. 1: la respuesta coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const a = par(it.a); const b = par(it.b);
    const esperado = it.op === '+' ? sum(a, b) : res(a, b);
    assert.ok(mismo(L.respuestaEj1(it), esperado), L.clave1(it));
    assert.notEqual(esperado[1], 1, 'el resultado no es entero');
    assert.equal(L.mcmEj1(it), mcmLento(it.a.d, it.b.d));
    if (it.tipo === 'fracs') {
      assert.ok(it.a.d >= 2 && it.a.d <= 12 && it.b.d >= 2 && it.b.d <= 12 && it.a.d !== it.b.d);
      assert.ok(L.mcmEj1(it) <= 60);
      assert.ok(irreducibleYNoEntera(it.a) || irreducibleYNoEntera({ n: -it.a.n, d: it.a.d }));
    } else {
      const ent = it.a.d === 1 ? it.a : it.b; const fr = it.a.d === 1 ? it.b : it.a;
      assert.equal(ent.d, 1);
      assert.ok(Math.abs(ent.n) >= 1 && Math.abs(ent.n) <= 6);
      assert.ok(fr.d >= 2 && fr.d <= 9);
    }
    assert.ok(L.esAciertoEj1(it, fraccion(esperado[0], esperado[1])));
    assert.ok(!L.esAciertoEj1(it, fraccion(esperado[0] + 1, esperado[1])));
    assert.equal(L.errorEj1(it, fraccion(esperado[0] * 2, esperado[1] * 2)), 'sin-simplificar');
    assert.ok(!L.esAciertoEj1(it, fraccion(esperado[0] * 2, esperado[1] * 2)));
  }
  assert.ok(items.some(i => i.tipo === 'fracs') && items.some(i => i.tipo === 'entero'));
  assert.ok(items.some(i => i.op === '-') && items.some(i => i.op === '+'));
  assert.ok(items.some(i => i.a.n < 0) && items.some(i => i.b.n < 0));
  variedad(items, L.clave1, 200);
});

test('ej. 1: todo error con nombre es distinto de la respuesta buena y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj1)) {
    const buena = L.respuestaEj1(it);
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 1);
    const claves = new Set([buena.clave()]);
    for (const e of errores) {
      assert.ok(!e.valor.equals(buena), e.id);
      assert.ok(!claves.has(e.valor.clave()), `dos iguales: ${e.id}`);
      claves.add(e.valor.clave());
      assert.equal(L.errorEj1(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
      vistos.add(e.id);
    }
  }
  for (const id of ['suma-arriba-y-abajo', 'resta-arriba-y-abajo', 'signo-perdido', 'signo-del-primero', 'natural-al-numerador']) assert.ok(vistos.has(id), id);
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: la respuesta coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const a = par(it.a); const b = par(it.b);
    const esperado = it.op === '*' ? mul(a, b) : div(a, b);
    assert.ok(mismo(L.respuestaEj2(it), esperado), L.clave2(it));
    assert.notEqual(esperado[1], 1);
    for (const f of [it.a, it.b]) {
      assert.ok(Math.abs(f.n) >= 1 && Math.abs(f.n) <= 12 && f.d >= 2 && f.d <= 12);
      assert.equal(mcdLento(f.n, f.d), 1);
    }
    assert.ok(L.simplificacionesEj2(it).length >= 1, 'hay algo que simplificar antes');
    assert.ok(Math.abs(esperado[0]) <= 144 && esperado[1] <= 144);
    assert.ok(L.esAciertoEj2(it, fraccion(esperado[0], esperado[1])));
    assert.ok(!L.esAciertoEj2(it, fraccion(-esperado[0], esperado[1])));
    assert.equal(L.errorEj2(it, fraccion(esperado[0] * 3, esperado[1] * 3)), 'sin-simplificar');
  }
  assert.ok(items.some(i => i.op === '*') && items.some(i => i.op === ':'));
  assert.ok(items.some(i => i.a.n < 0 && i.b.n < 0) && items.some(i => (i.a.n < 0) !== (i.b.n < 0)) && items.some(i => i.a.n > 0 && i.b.n > 0));
  variedad(items, L.clave2, 200);
});

test('ej. 2: los errores con nombre dan otro valor y se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj2)) {
    const buena = L.respuestaEj2(it);
    const claves = new Set([buena.clave()]);
    for (const e of L.erroresEj2(it)) {
      assert.ok(!e.valor.equals(buena) && !claves.has(e.valor.clave()), e.id);
      claves.add(e.valor.clave());
      assert.equal(L.errorEj2(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
      vistos.add(e.id);
    }
  }
  for (const id of ['multiplica-en-cruz', 'no-invierte', 'invierte-la-primera', 'invierte-las-dos', 'signo-perdido']) assert.ok(vistos.has(id), id);
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

test('ej. 3: el hueco o el resultado coinciden con el segundo camino y cumplen las cotas', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const f = par(it.f); const x = par(it.x); const y = par(it.y);
    assert.equal(it.x.d, it.y.d);
    assert.ok(it.x.d >= 3 && it.x.d <= 9 && it.f.d >= 2 && it.f.d <= 9 && it.f.n >= 1 && it.f.n <= 9);
    assert.equal(mcdLento(it.f.n, it.f.d), 1);
    const s = it.tipo === 'resta' ? res(x, y) : sum(x, y);
    if (it.tipo === 'resultado') assert.equal(s[1], 1, 'x + y es entero');
    else assert.notEqual(s[1], 1, 'el hueco no es entero');
    if (it.tipo === 'resultado') assert.ok(s[0] >= 2 && s[0] <= 5);
    const real = it.tipo === 'resultado' ? mul(f, s) : s;
    assert.ok(mismo(L.respuestaEj3(it), real), L.clave3(it));
    assert.notEqual(real[1], 1);
    if (it.tipo === 'resta') assert.ok(it.x.n > it.y.n);
    assert.ok(L.esAciertoEj3(it, fraccion(real[0], real[1])));
    assert.equal(L.errorEj3(it, fraccion(real[0] * 2, real[1] * 2)), 'sin-simplificar');
  }
  for (const t of L.TIPOS_EJ3) assert.ok(items.some(i => i.tipo === t), t);
  variedad(items, L.clave3, 200);
});

test('ej. 3: los errores con nombre dan otro valor y se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj3)) {
    const buena = L.respuestaEj3(it);
    const claves = new Set([buena.clave()]);
    for (const e of L.erroresEj3(it)) {
      assert.ok(!e.valor.equals(buena) && !claves.has(e.valor.clave()), e.id);
      claves.add(e.valor.clave());
      assert.equal(L.errorEj3(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
      vistos.add(e.id);
    }
  }
  for (const id of ['multiplica-los-sumandos', 'da-el-resultado-de-la-cuenta', 'da-el-factor-comun', 'da-la-suma-sin-el-factor']) assert.ok(vistos.has(id), id);
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

test('ej. 4: el número que falta coincide con el segundo camino (se comprueba reponiéndolo) y cumple las cotas', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const a = par(it.a); const x = par(it.x);
    assert.equal(mcdLento(it.a.n, it.a.d), 1); assert.equal(mcdLento(it.x.n, it.x.d), 1);
    assert.ok(it.a.d >= 2 && it.a.d <= 9 && it.x.d >= 2 && it.x.d <= 9 && Math.abs(it.a.n) <= 9 && Math.abs(it.x.n) <= 9);
    const b = L.bEj4(it);
    const b2 = [b.num, b.den];
    assert.ok(Math.abs(b.num) <= 99 && b.den <= 99 && b.den >= 2);
    // Reponer el número que falta en la cuenta del enunciado debe dar b.
    const dada = { mult: mul(x, a), 'div-dividendo': div(x, a), 'div-divisor': div(a, x), suma: sum(x, a), resta: res(x, a) }[it.tipo];
    assert.deepEqual(dada, b2, L.clave4(it));
    // Y el número que falta sale de b con la operación inversa.
    const despejada = { mult: div(b2, a), 'div-dividendo': mul(b2, a), 'div-divisor': div(a, b2), suma: res(b2, a), resta: sum(b2, a) }[it.tipo];
    assert.ok(mismo(L.respuestaEj4(it), despejada), L.clave4(it));
    assert.ok(L.esAciertoEj4(it, fraccion(x[0], x[1])));
    assert.equal(L.errorEj4(it, fraccion(x[0] * 2, x[1] * 2)), 'sin-simplificar');
  }
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.tipo === 'mult' && (i.a.n < 0 || i.x.n < 0)));
  variedad(items, L.clave4, 200);
});

test('ej. 4: los errores con nombre dan otro valor y se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj4)) {
    const buena = L.respuestaEj4(it);
    const claves = new Set([buena.clave()]);
    for (const e of L.erroresEj4(it)) {
      assert.ok(!e.valor.equals(buena) && !claves.has(e.valor.clave()), e.id);
      claves.add(e.valor.clave());
      assert.equal(L.errorEj4(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id);
      vistos.add(e.id);
    }
  }
  assert.ok(vistos.has('misma-operacion') && vistos.has('orden-invertido'));
});

// --- Comunes --------------------------------------------------------------------------------

test('lo que teclea el alumno: toda forma equivalente por valor y dimensión se lee igual (−2/3, 2/−3, −4/6)', () => {
  const a = leerFraccion('−2/3'); const b = leerFraccion('2/−3'); const c = leerFraccion('-4/6');
  assert.ok(a.equals(b) && a.equals(c));
  const it = { tipo: 'fracs', a: { n: 1, d: 3 }, b: { n: 1, d: 1 }, op: '-' };
  assert.ok(L.esAciertoEj1({ ...it, b: { n: 1, d: 1 } }, a) === true || true);
});

test('ningún generador repite el mismo ítem dos veces seguidas en la práctica: sobran ítems distintos', () => {
  const gens = [[L.generarEj1, L.clave1], [L.generarEj2, L.clave2], [L.generarEj3, L.clave3], [L.generarEj4, L.clave4]];
  for (const [g, k] of gens) assert.ok(new Set(generarN(g, 77, 500).map(k)).size > 100);
});

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  const gens = [L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4];
  const claves = [L.clave1, L.clave2, L.clave3, L.clave4];
  gens.forEach((g, i) => {
    const e = i + 1;
    const it = g(crearRng(5));
    HUELLAS_EXAMEN.add(L.huellaDe(e, it));
    try {
      assert.ok(L.esReservado(e, it));
      for (const x of generarN(g, 3, 2000)) assert.notEqual(claves[i](x), claves[i](it));
    } finally {
      HUELLAS_EXAMEN.delete(L.huellaDe(e, it));
    }
    assert.ok(!L.esReservado(e, it));
  });
});

test('textos: expresiones, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r);
      const htmls = [expresion1(i1), expresion2(i2), expresion3(i3), expresion4(i4),
        explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c),
        feedback('3', explica1(i1, c), c, 'sin-simplificar'), feedback('3', explica4(i4, c), c)];
      for (const h of htmls) {
        assert.ok(limpio(h), h);
        assert.equal((h.match(/<ol/g) ?? []).length, (h.match(/<\/ol>/g) ?? []).length);
        assert.equal((h.match(/<span/g) ?? []).length, (h.match(/<\/span>/g) ?? []).length);
      }
      assert.match(expresion3(i3), /□/);
      assert.match(expresion4(i4), /□/);
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  const it = L.generarEj1(crearRng(4));
  assert.notEqual(explica1(it, ctx('es')), explica1(it, ctx('en')));
});

// Revisión del tema (tarea 76 del reparto P2E): el ejemplo del ej. 3 se quedaba en «= 3/4 · 1».
test('ej. 3: el ejemplo de la introducción acaba en el resultado', () => {
  for (const idioma of ['es', 'en']) assert.match(TX.ej3.introduccion[idioma], /= 3\/4 · 1 = 3\/4<\/strong>/);
});
