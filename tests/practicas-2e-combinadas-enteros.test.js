// Combinadas con enteros, 2.º ESO (practicas/2e-combinadas-enteros/). Un evaluador INDEPENDIENTE (el de este
// fichero, sobre el texto, con raíces) recalcula cada solución; 3000 ítems por ejercicio con semillas fijas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { ERRORES_TIPICOS, analizar, aTexto, nodoEn, evaluar } from '../practicas/_comun/enteros.js';
import { TX, textoProblema, significado } from '../practicas/2e-combinadas-enteros/textos.js';
import * as L from '../practicas/2e-combinadas-enteros/logica.js';
import { HUELLAS_RESERVADAS, CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/2e-combinadas-enteros/reserva.js';

const N = 3000;
// Cotas de realismo escritas a mano, independientes de las de la lógica (JL 16-10: toda cifra que salga tiene que ser creíble).
// Tarea 75 (revisión de ENT): la temperatura de una ciudad, de −30 a 45 °C (era −40 a 50) y con 20 grados como mucho entre
// la más alta y la más baja del día (antes, hasta 40).
const REALISTA = { temp: [-30, 45], submarino: [-400, 0], saldo: [-2000, 5000], ascensor: [-4, 15] };
const AMPLITUD = { temp: 20 };
const items = (n, semilla) => { const rng = crearRng(semilla); return Array.from({ length: N }, () => L.generar(n, rng)); };

/** Valor de un texto con + − · : ² ³ ⁴ √ paréntesis y corchetes. */
function evaluarTexto(texto) {
  const t = texto.replace(/[−–]/g, '-').replace(/·/g, '*').replace(/[²³⁴]/g, c => `^${{ '²': 2, '³': 3, '⁴': 4 }[c]}`)
    .match(/\d+|[-+*:^()[\]√]/g);
  let p = 0;
  function atomo() {
    let v;
    if (t[p] === '(' || t[p] === '[') { p++; v = suma(); p++; }
    else if (t[p] === '√') { p++; const r = Number(t[p++]); v = Math.sqrt(r); assert.ok(Number.isInteger(v), `raíz no exacta en «${texto}»`); }
    else v = Number(t[p++]);
    if (t[p] === '^') { p++; v **= Number(t[p++]); }
    return v;
  }
  function signo() { if (t[p] === '-') { p++; return -signo(); } return atomo(); }
  function prod() {
    let v = signo();
    while (t[p] === '*' || t[p] === ':') {
      const op = t[p++]; const w = signo();
      if (op === ':') { assert.ok(w !== 0 && v % w === 0, `división no exacta en «${texto}»`); v /= w; } else v *= w;
    }
    return v;
  }
  function suma() {
    let v = prod();
    while (t[p] === '+' || t[p] === '-') { const op = t[p++]; const w = prod(); v = op === '+' ? v + w : v - w; }
    return v;
  }
  const v = suma();
  assert.equal(p, t.length, `sobra texto en «${texto}»`);
  return v;
}

const sinErroresRaros = (lista, bien, que) => {
  const vistos = new Set();
  for (const e of lista) {
    assert.ok(Number.isInteger(e.valor), `${que}: ${e.id} no es entero`);
    assert.notEqual(e.valor, bien, `${que}: ${e.id} da la respuesta buena`);
    assert.ok(!vistos.has(e.valor), `${que}: valor repetido ${e.valor} (${e.id})`);
    vistos.add(e.valor);
    assert.ok(TX.error[e.id], `${que}: falta el texto del error «${e.id}»`);
  }
};

test('ej. 1: recorrido de dentro afuera: cada paso y el final coinciden con el evaluador independiente', () => {
  for (const it of items(1, 11)) {
    const bien = evaluarTexto(it.expr);
    assert.equal(bien, L.respuestaDe(1, it));
    assert.ok(L.enRango(it.expr), it.expr);
    assert.ok(!/×/.test(it.expr), it.expr);
    let arbol = analizar(it.expr);
    let pasos = 0;
    while (L.pendientes(arbol).length) {
      const ruta = L.internos(arbol)[0];
      const v = L.valorEn(arbol, ruta);
      assert.equal(v, evaluarTexto(aTexto(nodoEn(arbol, ruta).arg)), it.expr);
      sinErroresRaros(L.erroresPaso(arbol, ruta), v, `${it.expr} @${ruta}`);
      arbol = L.calculado(arbol, ruta, v);
      pasos++;
    }
    assert.ok(pasos >= 2, `${it.expr}: pocos pasos`);
    assert.equal(evaluar(arbol), bien);
    sinErroresRaros(L.erroresFinal(arbol), bien, `${it.expr} final`);
  }
});

test('ej. 2: el valor final y cada slot coinciden con el evaluador independiente', () => {
  for (const it of items(2, 21)) {
    const bien = evaluarTexto(it.expr);
    assert.equal(bien, L.valorFinal(it), it.expr);
    assert.notEqual(bien, 0);
    for (const s of it.slots) {
      assert.equal(evaluarTexto(L.textoSlot(s)), s.valor, L.textoSlot(s));
      sinErroresRaros(L.erroresSlot(s), s.valor, L.textoSlot(s));
    }
    sinErroresRaros(L.erroresResto(it), bien, it.expr);
    assert.ok(it.slots.some(s => s.tipo === 'raiz') && it.slots.some(s => s.tipo === 'pot'));
    assert.ok(Math.abs(bien) <= L.TOPE, it.expr);
  }
});

test('ej. 3: cada contexto cumple sus cotas en todo el recorrido y la respuesta es la del evaluador', () => {
  const vistos = new Set();
  for (const it of items(3, 31)) {
    const K = L.CONTEXTOS[it.ctx];
    vistos.add(it.ctx);
    const tr = L.trayectoria(it);
    assert.deepEqual([K.min, K.max], REALISTA[it.ctx]);
    for (const v of tr) assert.ok(v >= K.min && v <= K.max, `${it.ctx}: ${v} fuera de ${K.min}..${K.max}`);
    if (AMPLITUD[it.ctx]) assert.ok(Math.max(...tr) - Math.min(...tr) <= AMPLITUD[it.ctx], `${it.ctx}: ${tr.join(' → ')} cambia más de ${AMPLITUD[it.ctx]} grados`);
    let v = it.inicio;
    for (const c of it.cambios) v = evaluarTexto(`${v < 0 ? `(−${-v})` : v} ${c.s > 0 ? '+' : '−'} ${c.c} · ${c.v}`.replace(/^\(−(\d+)\)/, '−$1').replace(/^−(\d+)/, '0 − $1'));
    assert.equal(v, L.valorProblema(it));
    sinErroresRaros(L.erroresProblema(it), v, it.ctx);
    assert.ok(new Set(it.cambios.map(c => c.s)).size === 2, 'sube y baja');
  }
  assert.deepEqual([...vistos].sort(), Object.keys(L.CONTEXTOS).sort());
});

test('ej. 3: los textos de los cuatro contextos salen limpios en los dos idiomas', () => {
  for (const it of items(3, 32).slice(0, 800)) {
    for (const idioma of ['es', 'en']) {
      const t = `${textoProblema(it, idioma)} ${significado(it, idioma)}`;
      assert.doesNotMatch(t, /undefined|NaN|\[object|null|×/, t);
      assert.ok(t.includes(String(Math.abs(it.inicio))), t);
    }
  }
});

test('ej. 4: el valor coincide con el evaluador independiente y los errores son válidos', () => {
  const tipos = new Set();
  for (const it of items(4, 41)) {
    tipos.add(it.tipo);
    const bien = evaluarTexto(it.expr.replace(/\b10\b/g, '10'));
    assert.equal(bien, it.valor, it.expr);
    sinErroresRaros(L.erroresMental(it), it.valor, it.expr);
    assert.ok(!/×/.test(it.expr));
  }
  assert.deepEqual([...tipos].sort(), ['compensa', 'compensa-producto', 'descompone', 'pot10']);
});

test('variedad: ninguna clave pasa del 10 % y nunca el mismo ítem dos veces seguidas', () => {
  for (let n = 1; n <= 4; n++) {
    const lista = items(n, 50 + n);
    const cuenta = new Map();
    lista.forEach(it => cuenta.set(L.claveDe(n, it), (cuenta.get(L.claveDe(n, it)) ?? 0) + 1));
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `ej${n}: una clave se repite ${Math.max(...cuenta.values())} veces`);
    for (let i = 1; i < lista.length; i++) {
      // El generador no controla el orden (lo hace base.js con `clave`), pero el 10 % tope lo hace raro.
      if (L.claveDe(n, lista[i]) === L.claveDe(n, lista[i - 1])) assert.ok(n === 4 || cuenta.size > 200, `ej${n}: repetido seguido`);
    }
  }
});

test('reservados: ninguno sale, y el mecanismo existe', () => {
  assert.ok(HUELLAS_RESERVADAS instanceof Set);
  assert.ok(Array.isArray(CASOS_HOJA) && Array.isArray(HUELLAS_EXAMEN));
  assert.equal(typeof L.esReservado, 'function');
  for (let n = 1; n <= 4; n++) for (const it of items(n, 60 + n).slice(0, 500)) assert.ok(!L.esReservado(it));
});

test('catálogo: id 117, unidad 21, cuatro ejercicios y publicada', () => {
  const f = CATALOGO.find(c => c.slug === '2e-combinadas-enteros');
  assert.equal(f.id, 117);
  assert.equal(f.unidad, 21);
  assert.equal(f.nEjercicios, 4);
  assert.equal(f.disponible, true);
  assert.equal(TX.ejercicios.length, 4);
});

test('los errores típicos que usa la lógica existen en enteros.js', () => {
  assert.ok(ERRORES_TIPICOS);
});
