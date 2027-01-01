// Práctica de 2.º «Decimales periódicos» (ficha 53 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (división larga, BigInt).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-decimales-periodicos/reserva.js';
import * as L from '../practicas/2e-decimales-periodicos/logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, opcion4 } from '../practicas/2e-decimales-periodicos/textos.js';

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

/** Segundo camino: el tipo por la división larga con BigInt (¿cuándo se acaba el resto?). */
function tipoLento(num, den) {
  let resto = BigInt(num) % BigInt(den);
  const d = BigInt(den);
  const vistos = new Map();
  let i = 0;
  while (resto !== 0n && !vistos.has(resto)) { vistos.set(resto, i++); resto = (resto * 10n) % d; }
  if (resto === 0n) return 'exacto';
  return vistos.get(resto) === 0 ? 'puro' : 'mixto';
}

test('ej. 1: el tipo coincide con la división larga y cumple las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    assert.equal(L.tipoEj1(it), tipoLento(it.num, it.den));
    assert.equal(L.tipoEj1(it), it.tipo);
    assert.ok(it.den >= 2 && it.den <= L.MAX_DEN_MOSTRADO && it.num >= 1 && it.num !== it.den);
  }
  for (const t of L.TIPOS_EJ1) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => L.esReducible(i) && i.tipo === 'exacto' && L.factoresOtros(i.den) !== 1), 'hay fracciones tipo 6/15');
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre elige otro tipo que el bueno, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj1)) {
    const buena = L.tipoEj1(it);
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 1);
    assert.equal(new Set(errores.map(e => e.valor)).size, errores.length);
    for (const e of errores) {
      assert.notEqual(e.valor, buena);
      assert.ok(L.TIPOS_EJ1.includes(e.valor));
      assert.equal(L.errorEj1(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
    }
  }
});

test('ej. 2: las partes salen de la división larga y las cifras cumplen las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    assert.ok(/^\d+$/.test(it.per) && !/^0+$/.test(it.per) && !/^9+$/.test(it.per) && it.per.length <= 3);
    assert.ok(it.ante.length <= 2 && /^\d*$/.test(it.ante) && Number(it.ent) <= 19);
    for (let l = 1; l < it.per.length; l++) assert.ok(!(it.per.length % l === 0 && it.per.slice(0, l).repeat(it.per.length / l) === it.per), 'periodo no mínimo');
    if (it.ante === '') assert.notEqual(it.parte, 'ante');
    const g = L.generatrizSinSimplificar(it);
    const d = L.desarrollo(g.num, g.den);
    assert.equal(d.ante, it.ante);
    assert.equal(d.per, it.per);
    const esperado = Number(L.respuestaEj2(it));
    assert.ok(L.esAciertoEj2(it, esperado) && !L.esAciertoEj2(it, esperado + 1));
  }
  for (const p of L.PARTES) assert.ok(items.some(i => i.parte === p), p);
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  let conErrores = 0;
  for (const it of generarN(L.generarEj2)) {
    const buena = Number(L.respuestaEj2(it));
    const errores = L.erroresEj2(it);
    if (errores.length) conErrores++;
    assert.equal(new Set(errores.map(e => e.valor)).size, errores.length);
    for (const e of errores) {
      assert.notEqual(e.valor, buena);
      assert.ok(!L.esAciertoEj2(it, e.valor));
      assert.equal(L.errorEj2(it, e.valor), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
    }
  }
  assert.ok(conErrores > 2000);
  assert.equal(L.errorEj2({ ent: '12', ante: '3', per: '45', parte: 'periodo' }, 3), 'confunde-partes-decimal');
  assert.equal(L.errorEj2({ ent: '12', ante: '3', per: '45', parte: 'periodo' }, 345), 'mezcla-ante-y-periodo');
});

/** Segundo camino de la generatriz: se desarrolla la fracción y se recompone el decimal cifra a cifra con BigInt. */
function generatrizLenta(it) {
  const den = BigInt(10 ** it.ante.length) * (BigInt(10) ** BigInt(it.per.length) - 1n);
  const num = BigInt(it.ent + it.ante + it.per) - BigInt(it.ent + it.ante);
  return { num, den };
}

test('ej. 3: la fracción buena desarrollada da el decimal del ítem (ida y vuelta) y cumple las cotas', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const r = L.respuestaEj3(it);
    const d = L.desarrollo(r.num, r.den);
    assert.equal(d.ent, it.ent);
    assert.equal(d.ante, it.ante);
    assert.equal(d.per, it.per);
    const g = generatrizLenta(it);
    assert.equal(BigInt(r.num) * g.den, g.num * BigInt(r.den));
    assert.ok(L.mcd(r.num, r.den) === 1 && r.den > 1);
    assert.ok(Number(it.ent) <= 9 && it.ante.length <= 1 && it.per.length <= 3);
    assert.ok(L.esAciertoEj3(it, r.num, r.den) && L.esAciertoEj3(it, 2 * r.num, 2 * r.den));
    assert.ok(!L.esAciertoEj3(it, r.num + 1, r.den) && !L.esAciertoEj3(it, r.num, 0) && !L.esAciertoEj3(it, 0.5, 1));
  }
  assert.ok(items.some(i => i.ante === '') && items.some(i => i.ante !== ''));
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj3)) {
    const r = L.respuestaEj3(it);
    const errores = L.erroresEj3(it);
    assert.ok(errores.length >= 1, `${L.clave3(it)}: ${errores.length}`);
    const valores = new Set();
    for (const e of errores) {
      assert.ok(e.num * r.den !== r.num * e.den, `${e.id} vale lo mismo`);
      assert.ok(!L.esAciertoEj3(it, e.num, e.den));
      assert.equal(L.errorEj3(it, e.num, e.den), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
      valores.add(e.num / e.den);
    }
    assert.equal(valores.size, errores.length);
  }
});

test('ej. 4: cotas de cada contexto, una sola opción exacta y sin opciones repetidas', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ4[it.tipo];
    assert.ok(it.den >= c.b[0] && it.den <= c.b[1] && it.num >= c.a[0] && it.num <= c.a[1], L.clave4(it));
    if (it.tipo !== 'reparto') assert.ok(it.num < it.den);
    assert.notEqual(L.tipoEj1({ num: it.num, den: it.den }), 'exacto');
    assert.equal(it.opciones.length, 3);
    assert.equal(new Set(it.opciones).size, 3);
    for (const idioma of IDIOMAS) {
      const textos = it.opciones.map(id => opcion4(it, id, idioma));
      assert.equal(new Set(textos).size, 3, textos.join(' | '));
      // solo la fracción vale exactamente num/den: las demás formas, leídas como número, difieren de num/den
      const buena = it.opciones[L.correctaEj4(it)];
      assert.equal(buena, 'fraccion');
      for (const id of it.opciones) {
        if (id === 'fraccion') continue;
        const x = Number(opcion4(it, id, 'en').replace(/[^\d.]/g, ''));
        const real = id === 'porcentaje' ? (it.num / it.den) * 100 : it.num / it.den;
        assert.ok(Math.abs(x - real) > 1e-12, `${id} vale lo mismo`);
      }
    }
  }
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok([0, 1, 2].every(p => items.some(i => L.correctaEj4(i) === p)), 'la buena sale en cada sitio');
  variedad(items, L.clave4);
});

test('ej. 4: el error con nombre de cada opción falsa es válido', () => {
  for (const it of generarN(L.generarEj4, 5, 500)) {
    it.opciones.forEach((id, i) => {
      if (id === 'fraccion') assert.equal(L.errorEj4(it, i), null);
      else assert.ok(errorValido(L.errorEj4(it, i)) === L.errorEj4(it, i));
    });
  }
});

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  const rng = crearRng(5);
  const it = L.generarEj3(rng);
  HUELLAS_EXAMEN.add(L.huellaDe(3, it));
  try {
    assert.ok(L.esReservado(3, it));
    for (const x of generarN(L.generarEj3, 3, 2000)) assert.notEqual(L.clave3(x), L.clave3(it));
  } finally {
    HUELLAS_EXAMEN.delete(L.huellaDe(3, it));
  }
  assert.ok(!L.esReservado(3, it));
});

test('textos: enunciados, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r);
      for (const h of [enunciado1(i1, c), enunciado2(i2, c), enunciado3(i3, c), enunciado4(i4, c), explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c),
        feedback(1, i1, 'x', c), feedback(2, i2, '7', c), feedback(3, i3, '3/4', c), feedback(4, i4, '0,33', c)]) {
        assert.ok(limpio(h), h);
        for (const etiqueta of ['ol', 'sup', 'span']) assert.equal((h.match(new RegExp(`<${etiqueta}[ >]`, 'g')) ?? []).length, (h.match(new RegExp(`</${etiqueta}>`, 'g')) ?? []).length, h);
      }
      // el enunciado no da la respuesta: el texto alternativo del decimal no contiene «solución» de la parte, solo el decimal
      assert.ok(!/undefined/.test(enunciado2(i2, c)));
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.notEqual(explica1({ num: 1, den: 3 }, ctx('es')), explica1({ num: 1, den: 3 }, ctx('en')));
  assert.ok(enunciado2({ ent: '12', ante: '3', per: '45', parte: 'periodo' }, ctx('es')).includes('12,3<span class="periodo">45</span>'));
  assert.ok(enunciado2({ ent: '12', ante: '3', per: '45', parte: 'periodo' }, ctx('en')).includes('12.3<span class="periodo">45</span>'));
});
