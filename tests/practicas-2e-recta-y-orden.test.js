// Práctica de 2.º «Ordenar y situar en la recta» (ficha 19 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente de `logica.js` (enteros a mano).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { deTexto } from '../practicas/_comun/decimales.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-recta-y-orden/reserva.js';
import * as L from '../practicas/2e-recta-y-orden/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, textoCarta,
} from '../practicas/2e-recta-y-orden/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const num = x => Number(x.replace('−', '-'));
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);

function variedad(items, clave, minimo = 20) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
}

const ERRORES = [
  'compara-solo-numeradores', 'compara-solo-denominadores', 'ignora-el-signo', 'no-ve-equivalentes', 'da-por-iguales', 'otro-error',
  'signo-invertido', 'marca-vecina', 'igual-a-un-extremo', 'fuera-del-intervalo', 'orden-invertido', 'compara-solo-las-cifras',
];
const errorBien = e => e === null || (ERRORES.includes(e) && errorValido(e) === e);

// --- Ejercicio 1 ----------------------------------------------------------------------------

test('ej. 1: el símbolo coincide con productos cruzados a mano y solo uno es correcto', () => {
  const items = generarN(L.generarEj1);
  const vistos = new Set();
  for (const it of items) {
    const { a, b } = it;
    assert.ok(a.d >= 2 && a.d <= 24 && b.d >= 2 && b.d <= 24 && a.n !== 0 && b.n !== 0);
    assert.ok(Math.abs(a.n) <= 2 * a.d && Math.abs(b.n) <= 2 * b.d, 'valor de más de 2');
    const c = Math.sign(a.n * b.d - b.n * a.d);
    const bueno = ['<', '=', '>'][c + 1];
    assert.equal(L.respuestaEj1(it), bueno);
    vistos.add(bueno);
    for (const s of L.SIMBOLOS) {
      assert.equal(L.esAciertoEj1(it, s), s === bueno);
      const e = L.errorEj1(it, s);
      assert.ok(errorBien(e), String(e));
      assert.equal(e === null, s === bueno);
    }
  }
  assert.equal(vistos.size, 3);
  assert.ok(items.some(i => i.a.n < 0 && i.b.n < 0) && items.some(i => i.a.n < 0 !== i.b.n < 0));
  variedad(items, L.clave1, 300);
});

test('ej. 1: los errores con nombre dan otro símbolo que el bueno', () => {
  const visto = new Set();
  for (const it of generarN(L.generarEj1)) for (const s of L.SIMBOLOS) { const e = L.errorEj1(it, s); if (e) visto.add(e); }
  for (const e of ['compara-solo-numeradores', 'compara-solo-denominadores', 'ignora-el-signo', 'no-ve-equivalentes', 'da-por-iguales']) {
    assert.ok(visto.has(e), `nunca sale ${e}`);
  }
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: la recta cabe, el punto no cae en un entero y las marcas se cuentan por otro camino', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const w = it.hasta - it.desde;
    assert.ok(w === 1 || w === 2);
    const marcas = L.marcasEj2(it);
    assert.equal(marcas.length, w * it.d + 1);
    assert.ok(marcas.length <= L.MAX_MARCAS && marcas.length >= 3);
    assert.ok(it.desde >= -3 && it.desde <= 2);
    assert.notEqual(it.k % it.d, 0, 'el punto cae en un entero');
    assert.ok(it.k > it.desde * it.d && it.k < it.hasta * it.d);
    marcas.forEach((m, i) => { assert.equal(m.k, it.desde * it.d + i); assert.equal(m.entera, m.k % it.d === 0); });
    assert.equal(marcas.filter(m => m.entera).length, w + 1);
    if (it.forma === 'dec') {
      assert.ok([2, 4, 5].includes(it.d));
      const x = deTexto(L.textoEj2(it, it.k, 'es'));
      assert.equal(x.m * it.d, it.k * 10 ** x.k, 'el decimal no vale k/d');
    }
    assert.ok(limpio(L.textoEj2(it, it.k, 'es')) && limpio(L.textoEj2(it, it.k, 'en')));
    assert.ok(L.esAciertoEj2(it, it.k));
    for (const m of marcas) {
      const e = L.errorEj2(it, m.k);
      assert.ok(errorBien(e));
      assert.equal(e === null, m.k === it.k);
      assert.equal(L.esAciertoEj2(it, m.k), m.k === it.k);
    }
    const alt = TX.ej2[it.modo === 'situar' ? 'alt_situar' : 'alt_leer'];
    for (const idioma of IDIOMAS) {
      const t = alt[idioma](it.d, `${it.desde}`, `${it.hasta}`);
      assert.ok(!t.includes(L.textoEj2(it, it.k, idioma)), 'el texto alternativo da la respuesta');
      assert.ok(limpio(t));
    }
  }
  assert.ok(items.some(i => i.modo === 'situar') && items.some(i => i.modo === 'leer'));
  assert.ok(items.some(i => i.forma === 'dec') && items.some(i => i.forma === 'frac'));
  assert.ok(items.some(i => i.k < 0) && items.some(i => i.k > 0));
  variedad(items, L.clave2, 100);
});

test('ej. 2: las opciones de «leer» son cuatro, distintas por valor, con la correcta y ningún valor repetido', () => {
  for (const it of generarN(L.generarEj2).filter(i => i.modo === 'leer')) {
    assert.equal(it.opciones.length, 4);
    assert.ok(it.opciones.includes(it.k));
    const valores = it.opciones.map(k => `${k / it.d}`);
    assert.equal(new Set(valores).size, 4, 'dos opciones valen lo mismo');
    const textos = it.opciones.map(k => L.textoEj2(it, k, 'es'));
    assert.equal(new Set(textos).size, 4, 'dos opciones se escriben igual');
    for (const k of it.opciones) assert.equal(L.esAciertoEj2(it, k), k === it.k);
  }
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

const escala = x => Math.round(Number(x.replace('−', '-')) * 1e6);

test('ej. 3: a < b, el ejemplo está entre los dos y los extremos o lo de fuera no valen', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const A = escala(it.a), B = escala(it.b);
    assert.ok(A < B, `${it.a} no es menor que ${it.b}`);
    for (const x of [it.a, it.b]) {
      const t = deTexto(x);
      assert.ok(t.k <= 3 && Math.abs(num(x)) < 13);
    }
    const ejemplo = L.ejemploEj3(it);
    const E = Math.round(ejemplo.m * 10 ** (6 - ejemplo.k));
    assert.ok(E > A && E < B);
    assert.ok(L.esAciertoEj3(it, ejemplo));
    for (const malo of [it.a, it.b, '99', '−99']) {
      const t = L.leerEj3(malo);
      assert.ok(!L.esAciertoEj3(it, t));
      assert.ok(errorBien(L.errorEj3(it, t)) && L.errorEj3(it, t) !== null);
    }
    assert.equal(L.errorEj3(it, L.leerEj3(it.a)), 'igual-a-un-extremo');
    assert.equal(L.errorEj3(it, L.leerEj3('99')), 'fuera-del-intervalo');
    assert.equal(L.errorEj3(it, ejemplo), null);
    const c = L.cifrasParaIntercalar(it);
    assert.ok(c >= 0 && c <= 6);
  }
  assert.ok(items.some(i => i.a.startsWith('−')) && items.some(i => !i.a.startsWith('−')));
  assert.ok(items.some(i => num(i.b) - num(i.a) < 0.02));
  variedad(items, L.clave3, 300);
});

test('ej. 3: el lector acepta coma, punto, los dos signos menos y rechaza lo que no es un decimal', () => {
  assert.ok(L.leerEj3('−0,25').equals(L.leerEj3('-0.25')));
  assert.ok(L.leerEj3(' 0,50 ').equals(L.leerEj3('0.5')));
  for (const malo of ['', 'a', '1,2,3', '1/2', '--1']) assert.equal(L.leerEj3(malo), null);
  const it = { a: '0.4', b: '0.41' };
  assert.ok(L.esAciertoEj3(it, L.leerEj3('0,405')));
  assert.ok(L.esAciertoEj3(it, L.leerEj3('0,4050')));
  assert.ok(!L.esAciertoEj3(it, L.leerEj3('0,40')));
  assert.ok(!L.esAciertoEj3(it, L.leerEj3('0,41')));
  const neg = { a: '-0.3', b: '-0.2' };
  assert.ok(L.esAciertoEj3(neg, L.leerEj3('−0,25')));
  assert.ok(!L.esAciertoEj3(neg, L.leerEj3('0,25')));
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

const valor20 = c => (c.t === 'frac' ? (c.n * 20) / c.d : c.t === 'dec' ? Math.round(Number(c.v) * 20) : Number(c.v) / 5);

test('ej. 4: cuatro valores distintos, de las tres formas, ordenados por un segundo camino', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    assert.equal(it.cartas.length, 4);
    const vs = it.cartas.map(valor20);
    assert.equal(new Set(vs).size, 4, 'dos tarjetas valen lo mismo');
    for (const v of vs) assert.ok(Number.isInteger(v) && v >= 1 && v <= 30);
    assert.equal(new Set(it.cartas.map(c => c.t)).size, 3, 'faltan formas');
    for (const c of it.cartas) {
      if (c.t === 'frac') assert.ok(c.d >= 2 && c.d <= 25 && c.n >= 1);
      if (c.t === 'dec') assert.ok((c.v.split('.')[1] ?? '').length <= 2);
      if (c.t === 'pct') assert.equal(Number(c.v) % 5, 0);
    }
    const esperado = [0, 1, 2, 3].sort((i, j) => (it.creciente ? 1 : -1) * (vs[i] - vs[j]));
    assert.deepEqual(L.respuestaEj4(it), esperado);
    assert.ok(L.esAciertoEj4(it, esperado));
    assert.equal(L.errorEj4(it, esperado), null);
    const al_reves = [...esperado].reverse();
    assert.ok(!L.esAciertoEj4(it, al_reves));
    assert.equal(L.errorEj4(it, al_reves), 'orden-invertido');
    assert.ok(!L.esAciertoEj4(it, esperado.slice(0, 3)));
    const otro = [esperado[1], esperado[0], esperado[2], esperado[3]];
    assert.ok(errorBien(L.errorEj4(it, otro)) && L.errorEj4(it, otro) !== null);
    for (const c of it.cartas) for (const idioma of IDIOMAS) assert.ok(limpio(textoCarta(c, idioma)));
  }
  assert.ok(items.some(i => i.creciente) && items.some(i => !i.creciente));
  variedad(items, L.clave4, 500);
});

test('ej. 4: «compara solo las cifras» sale alguna vez', () => {
  let visto = false;
  for (const it of generarN(L.generarEj4, 5, 500)) {
    const f = it.cartas.map(c => (c.t === 'frac' ? c.n : c.t === 'dec' ? Number(c.v.replace('.', '')) : Number(c.v)));
    const idx = [0, 1, 2, 3].sort((i, j) => (it.creciente ? 1 : -1) * (f[i] - f[j]));
    if (!L.esAciertoEj4(it, idx) && L.errorEj4(it, idx) === 'compara-solo-las-cifras') visto = true;
  }
  assert.ok(visto);
});

// --- Comunes ----------------------------------------------------------------------------------

const EJERCICIOS = [
  ['ej. 1', L.generarEj1, L.clave1, enunciado1, explica1],
  ['ej. 2', L.generarEj2, L.clave2, enunciado2, explica2],
  ['ej. 3', L.generarEj3, L.clave3, enunciado3, explica3],
  ['ej. 4', L.generarEj4, L.clave4, enunciado4, explica4],
];

for (const [nombre, generar, clave, enunciado, explica] of EJERCICIOS) {
  test(`${nombre}: ningún texto de alumno, en los dos idiomas, lleva × NaN undefined [object ni null`, () => {
    for (const idioma of IDIOMAS) {
      for (const it of generarN(generar, 21, 600)) {
        const e = enunciado(it, ctx(idioma));
        const x = explica(it, ctx(idioma));
        assert.ok(limpio(e), e);
        assert.ok(limpio(x), x);
        assert.ok(limpio(feedback('algo', x, ctx(idioma), 'otro-error')));
      }
    }
  });

  test(`${nombre}: los casos reservados no salen`, () => {
    assert.equal(HUELLAS_EXAMEN.size, 0);
    const numero = [L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4].indexOf(generar) + 1;
    const primero = generar(crearRng(99));
    assert.ok(!L.esReservado(numero, primero));
    CASOS_HOJA.push({ ejercicio: numero, clave: clave(primero) });
    try {
      assert.ok(L.esReservado(numero, primero));
      assert.notEqual(clave(generar(crearRng(99))), clave(primero));
      for (const it of generarN(generar, 99, 300)) assert.notEqual(clave(it), clave(primero));
    } finally { CASOS_HOJA.pop(); }
  });

  test(`${nombre}: nunca el mismo ítem (por clave) dos veces seguidas salvo por azar del motor, y los generadores no repiten ítem entre semillas iguales`, () => {
    const a = generarN(generar, 7, 200).map(clave);
    const b = generarN(generar, 7, 200).map(clave);
    assert.deepEqual(a, b);
  });
}

test('todas las pistas de error tienen texto en los dos idiomas', () => {
  for (const [id, t] of Object.entries(TX.pista)) {
    assert.ok(t.es && t.en && limpio(t.es) && limpio(t.en), id);
    assert.equal(errorValido(id), id);
  }
});

// Revisión del tema (tarea 76 del reparto P2E): salían «3/3 ? 9/9», «20/10 ? −5/8» y tarjetas «5/5».
test('ej. 1 y 4: ninguna fracción del enunciado ni de una tarjeta vale un entero', () => {
  const rng = crearRng(765);
  for (let i = 0; i < 4000; i++) {
    const it = L.generarEj1(rng);
    for (const f of [it.a, it.b]) assert.notEqual(f.n % f.d, 0, `${f.n}/${f.d}`);
    const it4 = L.generarEj4(rng);
    for (const c of it4.cartas) if (c.t === 'frac') assert.notEqual(c.n % c.d, 0, `${c.n}/${c.d}`);
    assert.equal(new Set(it4.cartas.map(c => L.valorCarta(c).clave())).size, 4);
  }
});
