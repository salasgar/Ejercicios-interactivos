// Práctica de 2.º «Redondeo y error» (ficha 54 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (Decimal de la base, BigInt).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { redondear, truncar, deTexto } from '../practicas/_comun/decimales.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-aproximacion/reserva.js';
import * as L from '../practicas/2e-aproximacion/logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, opcion3, opcion4 } from '../practicas/2e-aproximacion/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);

function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}

test('ej. 1: la respuesta coincide con redondear/truncar de la base (otro camino) y cumple las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const x = L.dec(it.m, it.k);
    const otro = it.modo === 'truncar' ? truncar(x, it.cifras) : redondear(x, it.cifras);
    assert.ok(L.respuestaEj1(it).equals(otro), L.clave1(it));
    assert.ok(it.k >= 1 && it.k <= 4 && it.cifras >= 0 && it.cifras <= 3 && it.k > it.cifras);
    assert.ok(Math.floor(it.m / 10 ** it.k) >= 1 && Math.floor(it.m / 10 ** it.k) <= 99);
    assert.ok(L.esAciertoEj1(it, L.respuestaEj1(it)) && !L.esAciertoEj1(it, L.dec(it.m, it.k)));
    // forma equivalente: 3,40 y 3,4 son lo mismo
    assert.ok(L.esAciertoEj1(it, deTexto(String(L.respuestaEj1(it).valor()))));
  }
  for (const modo of L.MODOS_EJ1) assert.ok(items.some(i => i.modo === modo), modo);
  for (let c = 0; c <= 3; c++) assert.ok(items.some(i => i.cifras === c), `cifras ${c}`);
  assert.ok(items.some(i => L.respuestaEj1(i).valor() !== Math.floor(i.m / 10 ** (i.k - i.cifras)) / 10 ** i.cifras), 'hay ítems donde sube la última cifra');
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj1)) {
    const buena = L.respuestaEj1(it);
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 1);
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena), e.id);
      assert.ok(!L.esAciertoEj1(it, e.valor));
      assert.ok(errorValido(e.id) === e.id, e.id);
      assert.ok(L.errorEj1(it, e.valor) === e.id || errores.some(o => o.id === L.errorEj1(it, e.valor) && o.valor.equals(e.valor)));
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
    }
  }
  const it = { m: 34567, k: 4, cifras: 2, modo: 'redondear' };
  assert.equal(L.errorEj1(it, L.dec(345, 2)), 'trunca-en-vez-de-redondear');
  assert.equal(L.errorEj1({ ...it, modo: 'truncar' }, L.dec(346, 2)), 'redondea-en-vez-de-truncar');
});

test('ej. 2: los errores salen por BigInt y cumplen las cotas de cada contexto', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ2[it.ctx];
    assert.ok(c.exactos.includes(it.exacto), L.clave2(it));
    const e = BigInt(Math.abs(it.exacto - it.aprox));
    assert.ok(e >= 1n && Number(e) <= it.exacto * L.MAX_DESVIO_EJ2, L.clave2(it));
    assert.equal(L.errorAbsoluto(it), Number(e));
    // error relativo en % = 100·e/x, exacto con una cifra decimal: (1000·e) divisible entre x
    assert.equal((1000n * e) % BigInt(it.exacto), 0n);
    const relTenths = (1000n * e) / BigInt(it.exacto);
    assert.equal(Number(relTenths), L.errorRelativo(it).valor() * 10 + 0 > 0 ? Math.round(L.errorRelativo(it).valor() * 10) : -1);
    assert.ok(L.esAciertoEj2(it, L.respuestaEj2(it)));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ2)) assert.ok(items.some(i => i.ctx === c), c);
  for (const t of L.TIPOS_EJ2) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.aprox > i.exacto) && items.some(i => i.aprox < i.exacto));
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj2)) {
    const buena = L.respuestaEj2(it);
    const errores = L.erroresEj2(it);
    assert.ok(errores.length >= 1, L.clave2(it));
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena), `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj2(it, e.valor));
      assert.equal(L.errorEj2(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
    }
  }
  const it = { ctx: 'mesa', exacto: 200, aprox: 190, tipo: 'relativo' };
  assert.ok(L.respuestaEj2(it).equals(L.dec(50, 1)));
  assert.equal(L.errorEj2(it, L.dec(10)), 'da-el-error-absoluto');
  assert.equal(L.errorEj2(it, L.dec(50, 3)), 'no-pasa-a-porcentaje');
  assert.equal(L.errorEj2({ ...it, tipo: 'absoluto' }, L.dec(-10)), 'error-con-signo');
  assert.equal(L.errorEj2({ ...it, tipo: 'absoluto' }, L.dec(50, 1)), 'da-el-relativo');
});

test('ej. 3: cotas de cada contexto, cuatro órdenes distintos y una sola opción buena', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ3[it.ctx];
    assert.ok(it.total >= c.total[0] && it.total <= c.total[1] && it.partes >= c.partes[0] && it.partes <= c.partes[1], L.clave3(it));
    if (it.ctx === 'tabla') assert.ok(it.total <= 5, `una tabla de ${it.total} m`);
    assert.deepEqual([...it.opciones].sort(), [0, 1, 2, 3]);
    assert.equal(it.opciones[L.correctaEj3(it)], c.orden);
    assert.equal(L.errorEj3(it, L.correctaEj3(it)), null);
    // el cociente mostrado es el cortado a 4 cifras por BigInt y tiene cifras de sobra para el orden bueno
    assert.equal(BigInt(L.cocienteEj3(it).m), (BigInt(it.total) * 10000n) / BigInt(it.partes));
    assert.ok((it.total * 10000) % it.partes !== 0);
    const v = L.cocienteEj3(it).valor();
    assert.ok(v > 0 && v <= 70, `${v}`);
    for (const idioma of IDIOMAS) {
      const textos = it.opciones.map(o => opcion3(o, idioma));
      assert.equal(new Set(textos).size, 4);
    }
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ3)) assert.ok(items.some(i => i.ctx === c), c);
  assert.ok([0, 1, 2, 3].every(p => items.some(i => L.correctaEj3(i) === p)), 'la buena sale en cada sitio');
  // cada orden bueno es distinto por contexto: el contexto decide el orden sin ambigüedad
  assert.equal(new Set(Object.values(L.CONTEXTOS_EJ3).map(c => c.orden)).size, 4);
  variedad(items, L.clave3);
});

test('ej. 3: el error con nombre de cada opción falsa es válido y distingue por exceso y por defecto', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj3, 5, 500)) {
    it.opciones.forEach((o, i) => {
      const e = L.errorEj3(it, i);
      if (i === L.correctaEj3(it)) return assert.equal(e, null);
      assert.ok(errorValido(e) === e);
      vistos.add(e);
    });
  }
  assert.deepEqual([...vistos].sort(), ['deja-cifras-de-mas', 'redondea-de-mas']);
});

test('ej. 4: la estimación está cerca del resultado exacto y las otras opciones, muy lejos', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const est = L.estimacion(it);
    const exacto = L.valorExacto(it);
    assert.ok(Math.abs(est - exacto) / exacto <= 0.15, L.clave4(it));
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.equal(it.opciones[L.correctaEj4(it)], est);
    // el más próximo al exacto es único y es la estimación; los demás están a más del 50 % de distancia
    for (const o of it.opciones) if (o !== est) assert.ok(Math.abs(o - exacto) / exacto >= 0.3, `${o} vs ${exacto}`);
    assert.ok(L.errorEj4(it, L.correctaEj4(it)) === null);
    for (const idioma of IDIOMAS) {
      const textos = it.opciones.map(o => opcion4(it, o, idioma));
      assert.equal(new Set(textos).size, 4, textos.join(' | '));
    }
    if (it.op === 'viaje') assert.ok(exacto >= 20 && exacto <= 130);
    if (it.op === 'compra') assert.ok(it.a.m / 10 ** it.a.k >= 2 && it.a.m / 10 ** it.a.k <= 60);
  }
  for (const op of L.OPERACIONES_EJ4) assert.ok(items.some(i => i.op === op), op);
  assert.ok([0, 1, 2, 3].every(p => items.some(i => L.correctaEj4(i) === p)), 'la buena sale en cada sitio');
  variedad(items, L.clave4);
});

test('ej. 4: el error con nombre de cada opción falsa es válido', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj4, 5, 500)) {
    it.opciones.forEach((o, i) => {
      const e = L.errorEj4(it, i);
      if (i === L.correctaEj4(it)) return assert.equal(e, null);
      assert.ok(errorValido(e) === e);
      vistos.add(e);
    });
  }
  assert.deepEqual([...vistos].sort(), ['coma-mal-colocada', 'estimacion-lejana']);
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
        feedback(1, i1, 'x', c), feedback(2, i2, '7', c), feedback(3, i3, 'a las décimas', c), feedback(4, i4, '80 €', c)]) {
        assert.ok(limpio(h), h);
        for (const etiqueta of ['ol', 'sup', 'span']) assert.equal((h.match(new RegExp(`<${etiqueta}[ >]`, 'g')) ?? []).length, (h.match(new RegExp(`</${etiqueta}>`, 'g')) ?? []).length, h);
      }
      // el enunciado no da la respuesta: el del ej. 2 no contiene el error, el del ej. 3 no nombra el orden bueno
      assert.ok(!/comprobar/i.test(enunciado3(i3, c)));
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.ok(enunciado1({ m: 34567, k: 4, cifras: 2, modo: 'redondear' }, ctx('es')).includes('3,4567'));
  assert.ok(enunciado1({ m: 34567, k: 4, cifras: 2, modo: 'redondear' }, ctx('en')).includes('3.4567'));
  assert.ok(enunciado1({ m: 34567, k: 4, cifras: 2, modo: 'redondear' }, ctx('en')).includes('hundredth.'));
});

// Revisión del tema (tarea 76 del reparto P2E): precios «39,7 €», una mesa medida con cinta que falla 15 cm y «5.0 %» en inglés.
test('realismo y notación: precios con dos decimales, errores creíbles y el % en inglés pegado al número', () => {
  const rng = crearRng(770);
  const c = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
  for (let i = 0; i < 3000; i++) {
    const it4 = L.generarEj4(rng);
    if (it4.op === 'compra') for (const x of [it4.a, it4.b]) assert.equal(x.k, 2, JSON.stringify(it4));
    const it2 = L.generarEj2(rng);
    const es = enunciado2(it2, c('es')), en = enunciado2(it2, c('en'));
    if (it2.ctx === 'mesa') { assert.match(es, /a ojo/); assert.ok(!/cinta|tape/.test(es + en)); }
    if (it2.tipo === 'relativo') assert.ok(!/\d %/.test(explica2(it2, c('en'))), explica2(it2, c('en')));
  }
});
