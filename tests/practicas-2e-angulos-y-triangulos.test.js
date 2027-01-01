// Práctica de 2.º «Ángulos de polígonos y triángulos» (ficha 62 del reparto P2E): lógica por fuerza bruta (3000 ítems
// por ejercicio, semillas fijas) con un segundo camino independiente (números normales y trigonometría de JavaScript).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/geometria2.js';
import * as L from '../practicas/2e-angulos-y-triangulos/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-angulos-y-triangulos/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, etiquetaOpcion } from '../practicas/2e-angulos-y-triangulos/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const dif = (a, b) => Math.abs(a - b) < 1e-9;

function variedad(items, clave, minimo, { seguidos: vigilar = true } = {}) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  if (!vigilar) return;   // solo 14 ítems posibles: la base los evita al sortear (`recientes`)
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

// Por otro camino: la desigualdad triangular con números normales.
const formaTriangulo = l => { const [a, b, c] = [...l].sort((x, y) => x - y); return a + b > c; };

test('ej. 1: la solución sale de 180·(n−2) por otro camino, los errores con nombre dan otro valor y el ítem es variado', () => {
  const items = generarN(L.generar1, 11);
  const tipos = new Set();
  for (const it of items) {
    tipos.add(it.tipo);
    const suma = 180 * (it.n - 2);
    const ok = it.tipo === 'suma' ? suma : suma / it.n;
    assert.ok(Number.isInteger(ok), `${it.tipo} ${it.n}: ${ok}`);
    assert.ok(dif(L.solucion1(it), ok));
    assert.equal(L.error1(it, ok), null);
    const cands = L.cands1(it);
    assert.ok(cands.length >= 2);
    const valores = [ok];
    for (const c of cands) {
      assert.ok(!valores.some(v => dif(v, c.valor)), `valor repetido ${c.valor}`);
      valores.push(c.valor);
      assert.equal(L.error1(it, c.valor), c.error);
    }
    assert.equal(L.error1(it, ok + 7), 'otro-error');
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
    assert.ok(!new RegExp(`\\b${ok}\\b`).test(figura(it, 'es').alt));
  }
  assert.equal(tipos.size, 2);
  variedad(items, L.clave1, 13, { seguidos: false });
});

test('lectura de grados', () => {
  assert.equal(L.leerGrados('540'), 540);
  assert.equal(L.leerGrados('540°'), 540);
  assert.equal(L.leerGrados('120 grados'), 120);
  assert.equal(L.leerGrados(' 108 º'), 108);
  assert.equal(L.leerGrados('128,5'), 128.5);
  assert.equal(L.leerGrados(''), null);
  assert.equal(L.leerGrados('abc'), null);
});

test('ej. 2: una sola opción cumple lo que se pide (comprobado con números normales), cotas de las tiras', () => {
  const items = generarN(L.generar2, 21);
  const modos = new Set();
  let degenerados = 0;
  for (const it of items) {
    modos.add(it.modo);
    assert.equal(it.opciones.length, 4);
    const forma = it.opciones.map(o => formaTriangulo(o.lados));
    const buscado = it.modo === 'forma';
    assert.equal(forma.filter(f => f === buscado).length, 1);
    assert.equal(forma.findIndex(f => f === buscado), it.correcta);
    const claves = new Set(it.opciones.map(o => [...o.lados].sort((a, b) => a - b).join(',')));
    assert.equal(claves.size, 4);
    for (const [i, o] of it.opciones.entries()) {
      for (const x of o.lados) assert.ok(Number.isInteger(x) && x >= L.LADO_MIN && x <= L.LADO_MAX, `lado ${x}`);
      assert.equal(G.trio(...o.lados).tipo, o.tipo);
      if (o.tipo === 'degenerado') { degenerados++; const [a, b, c] = [...o.lados].sort((p, q) => p - q); assert.equal(a + b, c); }
      if (i !== it.correcta) assert.ok(L.error2(it, i) !== null);
    }
    assert.equal(L.error2(it, it.correcta), null);
  }
  assert.equal(modos.size, 2);
  assert.ok(degenerados > 500, `degenerados ${degenerados}`);
  variedad(items, L.clave2, 1000);
});

test('ej. 2: errores con nombre', () => {
  for (const it of generarN(L.generar2, 22, 600)) {
    for (const [i, o] of it.opciones.entries()) {
      if (i === it.correcta) continue;
      const e = L.error2(it, i);
      if (it.modo === 'no-forma') assert.equal(e, 'criterio-al-reves');
      else assert.equal(e, o.tipo === 'degenerado' ? 'degenerado-es-triangulo' : 'compara-uno-cualquiera');
    }
  }
});

// Segundo camino de la congruencia: ley del coseno para los ángulos de LLL; número de triángulos del caso LLA con la ley del seno.
test('ej. 3: solo una opción determina (datos) o son iguales (parejas), comprobado por otro camino', () => {
  const items = generarN(L.generar3, 31);
  const modos = { datos: 0, iguales: 0 };
  const tiposMalos = new Set(), tiposBuenos = new Set();
  for (const it of items) {
    modos[it.modo]++;
    assert.equal(it.opciones.length, 4);
    if (it.modo === 'datos') {
      const det = it.opciones.map(o => L.determina(o));
      assert.equal(det.filter(Boolean).length, 1);
      assert.equal(det.indexOf(true), it.correcta);
      assert.equal(new Set(it.opciones.map(o => o.tipo)).size, 4);
      it.opciones.forEach((o, i) => (i === it.correcta ? tiposBuenos : tiposMalos).add(o.tipo));
      for (const o of it.opciones) {
        const [x, y, z] = o.v;
        if (o.tipo === 'LLL') assert.ok(formaTriangulo(o.v));
        if (o.tipo === 'LA2') assert.ok(y + z < 180);
        if (o.tipo === 'AAA') assert.equal(x + y + z, 180);
        if (o.tipo === 'LLA2') {
          const h = y * Math.sin((z * Math.PI) / 180);
          assert.ok(x > h + 1e-6 && x < y, `LLA ${o.v}: debe dar dos triángulos`);
        }
      }
    } else {
      const ig = it.opciones.map(o => o.t1.slice().sort((a, b) => a - b).join() === o.t2.slice().sort((a, b) => a - b).join());
      assert.equal(ig.filter(Boolean).length, 1);
      assert.equal(ig.indexOf(true), it.correcta);
      for (const o of it.opciones) {
        assert.ok(formaTriangulo(o.t1) && formaTriangulo(o.t2));
        if (o.error === 'mismo-perimetro') assert.equal(o.t1.reduce((s, x) => s + x), o.t2.reduce((s, x) => s + x));
        if (o.error === 'misma-forma') assert.deepEqual(o.t2.slice().sort((a, b) => a - b), o.t1.map(x => 2 * x).sort((a, b) => a - b));
        if (o.error === 'dos-lados-iguales') {
          const a = o.t1.slice().sort((p, q) => p - q), b = o.t2.slice().sort((p, q) => p - q);
          assert.ok(a.filter((x, i) => x === b[i]).length === 2 || a.filter(x => b.includes(x)).length >= 2);
        }
        for (const x of [...o.t1, ...o.t2]) assert.ok(x >= 1 && x <= 24);
      }
    }
    for (const [i] of it.opciones.entries()) {
      const e = L.error3(it, i);
      if (i === it.correcta) assert.equal(e, null); else assert.ok(e && errorValido(e), e);
    }
  }
  assert.ok(modos.datos > 1000 && modos.iguales > 1000, JSON.stringify(modos));
  assert.equal(tiposBuenos.size, 3);
  assert.equal(tiposMalos.size, 5);
  variedad(items, L.clave3, 1500);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id) === id, id);
    assert.ok(L.nombreError(id), id);
    assert.ok(ERRORES_CON_PISTA.includes(id));
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), id);
  }
});

test('los enunciados, las opciones y las introducciones salen limpios en es y en', () => {
  const fs = [enunciado1, enunciado2, enunciado3];
  [L.generar1, L.generar2, L.generar3].forEach((g, i) => {
    for (const it of generarN(g, 50 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), `punto decimal en español: ${t}`);
      if (it.opciones) for (let k = 0; k < it.opciones.length; k++) assert.ok(limpio(etiquetaOpcion(it, k, idioma)), etiquetaOpcion(it, k, idioma));
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en && limpio(TX[k].introduccion.es));
});

test('reserva: sin casos de hoja ni de examen y el generador no los saca', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.equal(L.esReservado(1, { tipo: 'suma', n: 5 }), false);
});
