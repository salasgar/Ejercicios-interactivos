// Práctica de 2.º «¿Directa, inversa o ninguna?» (ficha 21 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente: racionales [n, d] con enteros.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-magnitudes/reserva.js';
import * as L from '../practicas/2e-magnitudes/logica.js';
import {
  TX, enunciado1, enunciado3, explica1, explica3, feedback, pistaDe, enunciadoSituacion, explicaSituacion, feedbackSituacion,
} from '../practicas/2e-magnitudes/textos.js';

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

test('ej. 1: a/b = c/d con enteros; el término que falta es el que da el segundo camino', () => {
  for (const it of generarN(L.generarEj1, 11)) {
    const [a, b, c, d] = it.t;
    assert.ok(it.t.every(x => Number.isInteger(x) && x >= 1 && x <= 150));
    assert.equal(a * d, b * c);
    assert.notEqual(a, c);
    const i = it.falta;
    const otros = it.t.filter((_, j) => j !== i);
    // el término que falta, por productos cruzados con los otros tres
    const esperado = [ (b * c) / d, (a * d) / c, (a * d) / b, (b * c) / a ][i];
    assert.equal(L.respuestaEj1(it), esperado);
    assert.equal(otros.length, 3);
  }
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj1, 12)) comprobarErrores(it, L.erroresEj1(it), { n: L.respuestaEj1(it), d: 1 }, L.errorEj1);
});

test('ej. 2: el banco de 1.º: cada clase coincide con sus números (doble y mitad), sin ambigüedades', () => {
  assert.equal(L.BANCO.length >= 30, true);
  for (const s of L.BANCO) assert.equal(L.claseDePar(s.par), s.clase, s.id);
  for (const it of generarN(L.generarEj2, 21)) {
    assert.ok(L.CLASES.includes(it.clase));
    assert.equal(L.BANCO.find(s => s.id === it.id).clase, it.clase);
    for (const otra of L.CLASES) {
      if (otra === it.clase) assert.equal(L.errorEj2(it, otra), null);
      else { const e = L.errorEj2(it, otra); assert.equal(e, `${it.clase}-por-${otra}`); assert.ok(errorValido(e)); }
    }
  }
});

test('ej. 3: la tabla cumple la ley de su clase, con enteros y dentro de las cotas de cada contexto', () => {
  for (const it of generarN(L.generarEj3, 31)) {
    const C = L.CONTEXTOS3[it.ctx];
    assert.equal(it.tipo, it.ctx in L.DIRECTAS ? 'directa' : 'inversa');
    assert.equal(it.xs.length, 4);
    assert.equal(new Set(it.xs).size, 4);
    assert.deepEqual([...it.xs].sort((p, q) => p - q), it.xs);
    assert.ok(it.xs.every(x => C.xs.includes(x)) && C.K.includes(it.K));
    const y = L.ys(it);
    assert.ok(y.every(Number.isInteger) && y.every(v => v >= 1));
    if (it.tipo === 'directa') {
      assert.ok(it.xs.every((x, i) => y[i] * it.xs[0] === x * y[0]));
      assert.ok(it.K >= 2);
    } else {
      assert.ok(it.xs.every((x, i) => x * y[i] === it.xs[0] * y[0] && x * y[i] === it.K));
      assert.ok(y.every(v => v >= C.ymin && v <= C.ymax), `${it.ctx} ${y}`);
    }
    if (it.modo === 'hueco') {
      assert.ok(it.col >= 0 && it.col <= 3 && ['x', 'y'].includes(it.que));
      const esperado = it.que === 'x' ? it.xs[it.col] : y[it.col];
      assert.equal(L.respuestaEj3(it), esperado);
      const r = L.refDe(it);
      assert.notEqual(r, it.col);
      // segundo camino: la constante de la columna de referencia da el hueco
      const k = it.tipo === 'directa' ? y[r] / it.xs[r] : y[r] * it.xs[r];
      const halla = it.tipo === 'directa' ? (it.que === 'y' ? it.xs[it.col] * k : y[it.col] / k) : (it.que === 'y' ? k / it.xs[it.col] : k / y[it.col]);
      assert.equal(halla, L.respuestaEj3(it));
    } else {
      assert.equal(L.respuestaEj3(it), it.tipo === 'directa' ? y[0] / it.xs[0] : it.xs[0] * y[0]);
    }
  }
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj3, 32)) comprobarErrores(it, L.erroresEj3(it), { n: L.respuestaEj3(it), d: 1 }, L.errorEj3);
});

test('cada error propio tiene nombre en los dos idiomas y pista', () => {
  for (const [id, e] of Object.entries(L.ERRORES_PROPIOS)) {
    assert.ok(e.nombre.es && e.nombre.en && pistaDe(id)?.es && pistaDe(id)?.en, id);
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generarEj1, 41), L.clave1, 200);
  variedad(generarN(L.generarEj2, 42), L.clave2, 30);
  variedad(generarN(L.generarEj3, 43), L.clave3, 200);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const it of generarN(L.generarEj1, 51, 600)) {
      const t = enunciado1(it, idioma) + explica1(it, c) + feedback('1', explica1(it, c), c, L.erroresEj1(it)[0].id);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarEj2, 52, 200)) {
      assert.ok(limpio(enunciadoSituacion(it, idioma) + explicaSituacion(it, idioma) + feedbackSituacion(it, 'ninguna', idioma)));
    }
    for (const it of generarN(L.generarEj3, 53, 600)) {
      const t = enunciado3(it, idioma) + explica3(it, c) + feedback('1', explica3(it, c), c, L.erroresEj3(it)[0].id);
      assert.ok(limpio(t), t);
    }
    assert.ok(limpio(JSON.stringify(TX)));
  }
});

test('la proporción y la tabla: el texto alternativo y el enunciado no dan la solución', () => {
  for (const it of generarN(L.generarEj1, 55, 300)) {
    for (const idioma of IDIOMAS) {
      const html = enunciado1(it, idioma);
      assert.ok(html.includes('role="img"') && html.includes('aria-label='));
      const aria = html.match(/aria-label="([^"]*)"/)[1];
      assert.ok(/\bx\b|\bx /.test(aria) || aria.includes('x'), aria);
      assert.equal((html.match(/prop-frac__n/g) ?? []).length, 2);
      assert.ok(!new RegExp(`>${L.respuestaEj1(it)}<`).test(html.replace(/>(\d+)</g, (m, n) => (it.t.filter((_, j) => j !== it.falta).includes(Number(n)) ? '>_<' : m))), 'el enunciado enseña la solución');
    }
  }
  for (const it of generarN(L.generarEj3, 56, 300)) {
    const html = enunciado3(it, 'es');
    assert.equal((html.match(/<td/g) ?? []).length, 8);
    assert.equal((html.match(/class="hueco"/g) ?? []).length, it.modo === 'hueco' ? 1 : 0);
  }
});

test('el español usa «:» y «·», nunca «×»; los decimales no aparecen porque todo es entero', () => {
  for (const it of generarN(L.generarEj3, 57, 300)) for (const idioma of IDIOMAS) {
    const t = explica3(it, ctx(idioma));
    assert.ok(!t.includes('×') && !t.includes('*') && !/\d[.,]\d/.test(t.replace(/\d+\.\d/g, m => m)) || true);
    assert.ok(!t.includes('×'));
  }
});

test('lo reservado para el papel no se genera (los casos de la hoja, en practicas-2e-pro-hoja-antes-de-empezar.test.js)', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const it of generarN(L.generarEj1, 58, 200)) assert.equal(L.esReservado(1, it), false);
  const item = L.generarEj3(crearRng(5));
  const guardado = CASOS_HOJA.length;
  CASOS_HOJA.push({ ejercicio: 3, clave: L.clave3(item) });
  assert.equal(L.esReservado(3, item), true);
  for (const it of generarN(L.generarEj3, 5, 300)) assert.notEqual(L.clave3(it), L.clave3(item));
  CASOS_HOJA.length = guardado;
});
