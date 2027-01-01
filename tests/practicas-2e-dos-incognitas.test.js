// Práctica de 2.º «Ecuaciones con dos incógnitas» (ficha 30 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (sustituir los valores en el texto).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion, leerExpresion, mayorNumero } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-dos-incognitas/reserva.js';
import * as L from '../practicas/2e-dos-incognitas/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-dos-incognitas/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const F = (n, d = 1) => new Fraccion(n, d);

/** Segundo camino: ¿cumple el par la ecuación leída del texto? (sustituye en los dos miembros, sin usar `resolver`). */
const cumple = (texto, x, y) => {
  const q = leerEcuacion(texto).valor;
  return q.izqP.evaluar({ x, y }).equals(q.derP.evaluar({ x, y }));
};

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la solución cumple la ecuación (segundo camino) y está dentro de las cotas', () => {
  const dadas = { x: 0, y: 0 };
  for (const it of generarN(L.generar1, 11)) {
    const s = L.solucion1(it);
    assert.equal(s.den, 1, it.eq);
    assert.equal(s.num, it.solucion, it.eq);
    const [x, y] = it.dada === 'x' ? [it.valor, s.num] : [s.num, it.valor];
    assert.ok(cumple(it.eq, x, y), `${it.eq} con x=${x}, y=${y}`);
    assert.ok(!cumple(it.eq, x + 1, y), `también vale x + 1 en ${it.eq}`);
    assert.ok(mayorNumero(it.eq) <= L.COTAS.constante, it.eq);
    assert.ok(Math.abs(it.valor) <= 9 && Math.abs(s.num) <= L.COTAS.valor);
    assert.ok(Math.abs(it.a) <= L.COTAS.coeficiente && Math.abs(it.b) <= L.COTAS.coeficiente && it.a !== 0 && it.b !== 0);
    dadas[it.dada]++;
  }
  assert.ok(dadas.x > 1000 && dadas.y > 1000, JSON.stringify(dadas));
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12, 1500)) {
    const lista = L.errores1(it);
    assert.ok(lista.length >= 2, it.eq);
    const buena = L.solucion1(it);
    for (const e of lista) {
      assert.ok(errorValido(e.id) && L.nombreError(e.id) && pistaDe(e.id), e.id);
      assert.ok(!e.valor.equals(buena));
      assert.equal(L.error1(it, e.valor), e.id);
    }
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) assert.ok(!lista[i].valor.equals(lista[j].valor));
    assert.equal(L.error1(it, buena), null);
    assert.equal(L.error1(it, buena.sumar(F(1000, 7))), 'otro-error');
  }
});

test('ej. 2: solo una opción cumple las dos ecuaciones (segundo camino) y las otras fallan alguna', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar2, 21)) {
    assert.equal(it.opciones.length, 4);
    const [e1, e2] = it.eqs;
    const buenas = it.opciones.filter(o => cumple(e1, o.x, o.y) && cumple(e2, o.x, o.y));
    assert.equal(buenas.length, 1, it.eqs.join(' | '));
    assert.equal(it.opciones[L.correcta2(it)], buenas[0]);
    assert.equal(buenas[0].error, null);
    const claves = it.opciones.map(o => `${o.x},${o.y}`);
    assert.equal(new Set(claves).size, 4, 'pares repetidos');
    for (const o of it.opciones) {
      if (o.error === null) continue;
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error);
      if (o.error === 'solo-la-primera') assert.ok(cumple(e1, o.x, o.y) && !cumple(e2, o.x, o.y));
      if (o.error === 'solo-la-segunda') assert.ok(!cumple(e1, o.x, o.y) && cumple(e2, o.x, o.y));
      if (o.error === 'x-e-y-cambiadas') assert.deepEqual([o.x, o.y], [buenas[0].y, buenas[0].x]);
      if (o.error === 'signo-de-x') assert.deepEqual([o.x, o.y], [-buenas[0].x, buenas[0].y]);
      if (o.error === 'signo-de-y') assert.deepEqual([o.x, o.y], [buenas[0].x, -buenas[0].y]);
      if (o.error === 'signo-de-los-dos') assert.deepEqual([o.x, o.y], [-buenas[0].x, -buenas[0].y]);
      assert.equal(L.error2(it, it.opciones.indexOf(o)), o.error);
    }
    assert.equal(L.error2(it, L.correcta2(it)), null);
    posiciones[L.correcta2(it)]++;
    for (const e of [e1, e2]) assert.ok(mayorNumero(e) <= L.COTAS.constante, e);
    for (const o of it.opciones) assert.ok(Math.abs(o.x) <= 12 && Math.abs(o.y) <= 12);
  }
  assert.ok(errores.size >= 5, [...errores].join());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

test('ej. 2: los pares de un mismo ítem no repiten la solución en ninguna forma equivalente', () => {
  for (const it of generarN(L.generar2, 22, 1000)) {
    const sis = L.sistemaDe(it);
    const s = L.sistemaDe(it);
    assert.equal(s.length, 2);
    const b = it.opciones[L.correcta2(it)];
    assert.ok(sis.every(e => e.esSolucion({ x: F(b.x), y: F(b.y) })));
    for (const o of it.opciones) if (o !== b) assert.ok(!sis.every(e => e.esSolucion({ x: F(o.x), y: F(o.y) })));
  }
});

test('ej. 3: la expresión despejada es equivalente a la ecuación (segundo camino) y está dentro de las cotas', () => {
  const letras = { x: 0, y: 0 };
  const formas = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const T = it.letra, O = T === 'x' ? 'y' : 'x';
    const d = L.solucion3(it);
    assert.ok(!d.letras().includes(T));
    for (const v of [-7, -2, 0, 1, 3, 10]) {
      // al sustituir la otra letra por v y la letra despejada por su expresión, la ecuación se cumple
      const val = d.evaluar({ [O]: F(v) });
      assert.ok(cumple(it.eq, ...(T === 'x' ? [val, F(v)] : [F(v), val])), `${it.eq} con ${O} = ${v}`);
    }
    assert.ok(mayorNumero(it.eq) <= L.COTAS.constante, it.eq);
    letras[T]++;
    formas.add(/=.*[xy]\s*[+−]|^−?\d*[xy] = \d*[xy]/.test(it.eq) ? 'dos-miembros' : 'general');
  }
  assert.ok(letras.x > 1000 && letras.y > 1000, JSON.stringify(letras));
  assert.equal(formas.size, 2, [...formas].join());
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar3, 32, 1500)) {
    const lista = L.errores3(it);
    assert.ok(lista.length >= 2, it.eq);
    const buena = L.solucion3(it);
    for (const e of lista) {
      vistos.add(e.id);
      assert.ok(errorValido(e.id) && L.nombreError(e.id) && pistaDe(e.id), e.id);
      assert.ok(!e.valor.equals(buena), `${e.id} igual a la buena en ${it.eq}`);
      assert.equal(L.error3(it, e.valor), e.id);
    }
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) assert.ok(!lista[i].valor.equals(lista[j].valor));
    assert.equal(L.error3(it, buena), null);
    assert.equal(L.error3(it, buena.sumar(leerExpresion('1000').valor)), 'otro-error');
  }
  assert.ok(vistos.size >= 4, [...vistos].join());
});

test('lo que teclea el alumno en el ej. 1: formas equivalentes valen y lo que no es un número, no', () => {
  const casos = [['5/2', 5, 2], ['2,5', 5, 2], ['2.5', 5, 2], ['y = 5/2', 5, 2], ['10/4', 5, 2], ['-3', -3, 1], ['−3', -3, 1], [' x=−3 ', -3, 1], ['+4', 4, 1]];
  for (const [t, n, d] of casos) {
    const r = L.leerValor(t);
    assert.ok(r.ok, t);
    assert.ok(r.valor.equals(F(n, d)), t);
  }
  for (const t of ['', 'hola', '3, 4', 'x = ', '3/0', '2x']) assert.equal(L.leerValor(t).ok, false, t);
  assert.ok(L.leerValor('hola').mensaje.es);
});

test('lo que teclea el alumno en el ej. 3: toda forma equivalente vale y se compara por igualdad, no por texto', () => {
  const it = { ej: 3, eq: '2x + 3y = 12', letra: 'y' };
  for (const t of ['4 − 2x/3', 'y = 4 − 2x/3', '(12 − 2x)/3', '−2x/3 + 4', '4 − (2/3)x', '(−2x + 12) : 3'.replace(':', '/'), '12/3 − 2x/3', 'y=(12-2x)/3']) {
    const r = L.leerDespeje(t, it);
    assert.ok(r.ok, t);
    assert.equal(L.error3(it, r.valor), null, t);
  }
  for (const t of ['12 − 2x/3', '(12 + 2x)/3', '12 − 2x', '(2x − 12)/3']) assert.notEqual(L.error3(it, L.leerDespeje(t, it).valor), null, t);
  for (const t of ['', 'y = 2y', '4 − 2z', 'x = 3', '4 −', '1/2x']) assert.equal(L.leerDespeje(t, it).ok, false, t);
  for (const t of ['y = 2y', 'x = 3']) assert.ok(L.leerDespeje(t, it).mensaje.es, t);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 300);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, semilla] of [[L.generar1, enunciado1, explica1, 61], [L.generar2, enunciado2, explica2, 62], [L.generar3, enunciado3, explica3, 63]]) {
      for (const it of generarN(gen, semilla, 400)) {
        const t = `${en(it, idioma)} ${ex(it, c)} ${feedback('x = 1', ex(it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
        assert.ok(!/\b([xy])\s*=\s*\1\b/.test(sinHtml(t)));
      }
    }
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    for (const ej of [TX.ej1, TX.ej2, TX.ej3]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]), id);
  }
  assert.ok(!/ [×] /.test(sinHtml(TX.ej1.introduccion.es + TX.ej2.introduccion.es + TX.ej3.introduccion.es)));
});

test('los enunciados no dan la solución', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 71, 500)) {
      const t = sinHtml(enunciado1(it, idioma));
      assert.ok(!new RegExp(`(?<![\\d\\w])${it.otra} = ${L.numeroTexto(it.solucion)}(?!\\d)`).test(t), t);
    }
    for (const it of generarN(L.generar2, 72, 500)) {
      const t = sinHtml(enunciado2(it, idioma));
      assert.ok(!t.includes(L.textoPar(it.opciones[it.correcta])), t);
    }
    for (const it of generarN(L.generar3, 73, 500)) {
      const t = sinHtml(enunciado3(it, idioma));
      assert.ok(!t.includes(L.textoSolucion3(it)), t);
    }
  }
});

test('la ecuación escrita se vuelve a leer igual y se muestra sin signos raros', () => {
  for (const it of generarN(L.generar1, 81, 300)) {
    assert.equal(leerEcuacion(it.eq).valor.aTexto('es'), it.eq);
    assert.ok(!/[*×]/.test(enunciado1(it, 'en')));
  }
  for (const it of generarN(L.generar3, 82, 300)) assert.equal(leerEcuacion(it.eq).valor.aTexto('es'), it.eq);
  for (const it of generarN(L.generar2, 83, 300)) {
    for (const e of it.eqs) assert.equal(leerEcuacion(e).valor.aTexto('es'), e);
    assert.ok(!/<svg/.test(enunciado2(it, 'es')));
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const ej of [1, 2, 3]) {
    const gen = [null, L.generar1, L.generar2, L.generar3][ej];
    const clave = [null, L.clave1, L.clave2, L.clave3][ej];
    const it = generarN(gen, 90 + ej, 1)[0];
    assert.equal(L.esReservado(ej, it), false);
    assert.ok(L.huellaDe(ej, it).length > 3);
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(it) });
    try {
      assert.equal(L.esReservado(ej, it), true);
      for (let i = 0; i < 1500; i++) assert.notEqual(clave(gen(crearRng(1000 + i))), clave(it));
    } finally { CASOS_HOJA.pop(); }
  }
});
