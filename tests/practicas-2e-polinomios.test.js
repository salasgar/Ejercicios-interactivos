// Práctica de 2.º «Polinomios» (ficha 58 del reparto P2E): la lógica se prueba por fuerza bruta (semillas fijas)
// con un segundo camino independiente: evaluar en números.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerPolinomio } from '../practicas/_comun/polinomios.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-polinomios/reserva.js';
import * as L from '../practicas/2e-polinomios/logica.js';
import {
  TX, enunciadoDe, explica1, explica2, explica3, explica4, explica5, feedback, pistaDe,
} from '../practicas/2e-polinomios/textos.js';

const N = 2000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const PUNTOS = [{ x: 2, y: -3, a: 5, n: 4, t: 3 }, { x: -7, y: 3, a: 2, n: -1, t: -2 }, { x: 1, y: 1, a: -1, n: 2, t: 6 }];
const valorTerminos = (ts, l, p) => ts.reduce((s, [c, e]) => s + c * p[l] ** e, 0);
const igualValor = (pol, f) => PUNTOS.every(p => pol.evaluar(p).valor() === f(p));
const iguales = (a, b) => (typeof a === 'number' ? a === b : a.equals(b));

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function cotasTerminos(ts, max = L.COTAS.coef) {
  for (const [c, e] of ts) {
    assert.ok(Math.abs(c) >= 1 && Math.abs(c) <= max, `coeficiente ${c}`);
    assert.ok(e >= 0 && e <= L.COTAS.gradoMax + 1, `exponente ${e}`);
  }
}

function comprobarErrores(it, errores, buena, minimo) {
  assert.ok(errores.length >= minimo, `solo ${errores.length} errores con nombre`);
  for (const e of errores) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    assert.ok(!iguales(e.valor, buena), `un distractor vale lo mismo que la buena: ${e.id}`);
    assert.equal(L.error1234(it, e.valor), e.id);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.ok(!iguales(errores[i].valor, errores[j].valor), 'dos errores valen lo mismo');
  assert.equal(L.error1234(it, buena), null);
}

test('ej. 1: la respuesta sale por otro camino (evaluando) y cabe en las cotas', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar1, 11)) {
    tipos.add(it.kind);
    cotasTerminos(it.escrito);
    const r = L.respuesta1(it);
    if (it.kind === 'reduce') {
      assert.ok(it.escrito.length >= 4 && it.escrito.length <= L.COTAS.terminosEscritos);
      assert.ok(igualValor(r, p => valorTerminos(it.escrito, it.l, p)));
      assert.equal(r.numeroDeTerminos(), new Set(r.terminos().map(t => JSON.stringify(t.exps))).size);
    } else if (it.kind === 'grado') {
      assert.equal(r, Math.max(...it.escrito.map(([, e]) => e)));
      assert.ok(it.escrito.length >= 2 && new Set(it.escrito.map(([, e]) => e)).size === it.escrito.length, 'reducido');
    } else {
      assert.equal(r, it.escrito.find(([, e]) => e === 0)?.[0] ?? 0);
    }
  }
  assert.deepEqual([...tipos].sort(), ['grado', 'independiente', 'reduce']);
});

test('ej. 1: hay ítems sin término independiente y con pares que se cancelan', () => {
  const its = generarN(L.generar1, 13);
  assert.ok(its.some(it => it.kind === 'independiente' && L.respuesta1(it) === 0));
  assert.ok(its.some(it => it.kind === 'reduce' && it.escrito.length > L.respuesta1(it).numeroDeTerminos() + 2));
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12, 1000)) comprobarErrores(it, L.errores1(it), L.respuesta1(it), 1);
});

test('ej. 2: suma y resta salen por otro camino (evaluando)', () => {
  const ops = new Set();
  for (const it of generarN(L.generar2, 21)) {
    ops.add(it.op);
    cotasTerminos(it.P); cotasTerminos(it.Q);
    const s = it.op === '+' ? 1 : -1;
    assert.ok(igualValor(L.respuesta2(it), p => valorTerminos(it.P, it.l, p) + s * valorTerminos(it.Q, it.l, p)));
    assert.ok(L.respuesta2(it).grado() <= L.COTAS.gradoMax);
  }
  assert.deepEqual([...ops].sort(), ['+', '-']);
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar2, 22, 1000)) comprobarErrores(it, L.errores2(it), L.respuesta2(it), 2);
});

test('ej. 3: monomio por polinomio sale por otro camino (evaluando)', () => {
  for (const it of generarN(L.generar3, 31)) {
    assert.ok(Math.abs(it.k[0]) <= L.COTAS.coefMonomio && it.k[1] <= 2 && !(it.k[0] === 1 && it.k[1] === 0));
    cotasTerminos(it.Q);
    assert.ok(igualValor(L.respuesta3(it), p => valorTerminos([it.k], it.l, p) * valorTerminos(it.Q, it.l, p)));
  }
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar3, 32, 1000)) comprobarErrores(it, L.errores3(it), L.respuesta3(it), 2);
});

test('ej. 4: el producto sale por otro camino (evaluando), la celda es fila × columna y la figura cabe', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar4, 41)) {
    tipos.add(it.kind);
    cotasTerminos(it.A); cotasTerminos(it.B);
    assert.ok(igualValor(L.producto4(it), p => valorTerminos(it.A, it.l, p) * valorTerminos(it.B, it.l, p)));
    assert.ok(L.producto4(it).grado() <= L.COTAS.gradoProducto);
    if (it.kind === 'celda') {
      const [i, j] = it.cell;
      assert.ok(igualValor(L.celda4(it), p => it.A[i][0] * p[it.l] ** it.A[i][1] * it.B[j][0] * p[it.l] ** it.B[j][1]));
    }
    for (const idioma of IDIOMAS) assert.ok(/<svg/.test(L.figura4(it, idioma).svg));
  }
  assert.deepEqual([...tipos].sort(), ['celda', 'producto']);
});

test('ej. 4: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar4, 42, 1000)) comprobarErrores(it, L.errores4(it), L.respuesta4(it), 1);
});

test('ej. 5: P = F · C, el factor es el mayor posible y el ítem vale para revisarFactorComun', () => {
  for (const it of generarN(L.generar5, 51)) {
    assert.ok(it.F[0] >= 1 && it.F[0] <= L.COTAS.coefFactorComun && it.F[1] <= 2 && !(it.F[0] === 1 && it.F[1] === 0));
    cotasTerminos(it.C);
    assert.ok(it.C.length >= 2 && it.C.some(([, e]) => e === 0));
    const { factor, cociente } = L.respuesta5(it);
    assert.ok(factor.multiplicar(cociente).equals(L.polinomio5(it)));
    assert.equal(L.error5(it, factor, cociente), null);
    assert.equal(L.error5(it, factor.opuesto(), cociente.opuesto()), null);
    assert.equal(L.error5(it, leerPolinomio('1').valor, L.polinomio5(it)), 'factor-sin-sacar');
    for (const e of L.errores5(it)) {
      assert.ok(errorValido(e.id) && L.nombreError(e.id) && TX.pista[e.id], e.id);
      assert.equal(L.error5(it, e.valor.factor, e.valor.cociente), e.id);
    }
  }
});

test('ej. 5: se ven los tres errores con nombre', () => {
  const ids = new Set();
  for (const it of generarN(L.generar5, 52)) for (const e of L.errores5(it)) ids.add(e.id);
  assert.deepEqual([...ids].sort(), ['factor-comun-incompleto', 'factor-comun-sin-dividir-letras', 'factor-comun-sin-el-uno']);
});

test('lo que teclea el alumno: formas equivalentes valen; sin reducir, con paréntesis o con otra letra no', () => {
  const it = { ej: 2, op: '+', l: 'x', P: [[3, 2], [1, 0]], Q: [[2, 1], [-4, 0]] };
  for (const t of ['3x^2+2x-3', '3x²+2x−3', '-3+2x+3x^2', ' 3 x^2 + 2 x - 3 ', '3X^2+2X-3']) {
    const r = L.leerReducido(t, it);
    assert.ok(r.ok, t);
    assert.equal(L.error1234(it, r.valor), null, t);
  }
  assert.equal(L.leerReducido('(3x^2+2x-3)', it).motivo, 'sin-parentesis');
  assert.equal(L.leerReducido('3x^2+x+x-3', it).motivo, 'sin-reducir');
  assert.equal(L.leerReducido('3y^2+2y-3', it).ok, false);
  assert.equal(L.leerReducido('', it).ok, false);
  assert.equal(L.error1234(it, leerPolinomio('3x^2+2x+1').valor), 'otro-error');
  assert.equal(L.leerNumeroEntero('-4').valor, -4);
  for (const t of ['1/2', '2.5', 'x', '']) assert.equal(L.leerNumeroEntero(t).ok, false, t);
  const c = { l: 'x' };
  assert.ok(L.leerCelda('-6x^2', c).ok && L.leerCelda('5', c).ok);
  for (const t of ['x+1', '0', '2y']) assert.equal(L.leerCelda(t, c).ok, false, t);
  assert.ok(L.leerFactor('2x', c).ok);
  assert.equal(L.leerFactor('x+2', c).ok, false);
  assert.ok(L.leerParentesis('(x+2)', c).ok && L.leerParentesis('x+2', c).ok);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 61), L.clave1, 150);
  variedad(generarN(L.generar2, 62), L.clave2, 150);
  variedad(generarN(L.generar3, 63), L.clave3, 150);
  variedad(generarN(L.generar4, 64), L.clave4, 100);
  variedad(generarN(L.generar5, 65), L.clave5, 100);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  const gens = [L.generar1, L.generar2, L.generar3, L.generar4, L.generar5];
  const exs = [explica1, explica2, explica3, explica4, explica5];
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    gens.forEach((gen, k) => {
      for (const it of generarN(gen, 71 + k, 400)) {
        const t = `${enunciadoDe(k + 1, it, idioma)} ${exs[k](it, c)} ${feedback('x', exs[k](it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
      }
    });
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    assert.equal(TX.ejercicios.length, 5);
    for (const ej of [TX.ej1, TX.ej2, TX.ej3, TX.ej4, TX.ej5]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of Object.keys(TX.pista)) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]));
  }
});

test('los enunciados no dan la solución y las figuras del ej. 4 no la dibujan', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 81, 500)) if (it.kind === 'reduce') assert.ok(it.escrito.length > L.respuesta1(it).numeroDeTerminos(), 'ya está reducido');
    for (const it of generarN(L.generar2, 82, 500)) assert.ok(!enunciadoDe(2, it, idioma).replace(/<[^>]*>/g, '').includes('='));
    for (const it of generarN(L.generar3, 83, 500)) assert.ok(!enunciadoDe(3, it, idioma).replace(/<[^>]*>/g, '').includes('='));
    for (const it of generarN(L.generar4, 84, 500)) {
      const html = enunciadoDe(4, it, idioma);
      const alt = /<svg[^>]*aria-label="([^"]*)"/.exec(html)?.[1] ?? '';
      assert.ok(!alt.includes(L.producto4(it).aTexto()), alt);
      if (it.kind === 'celda') assert.ok(/interrogación|question mark/.test(alt) && html.includes('>?<') && !html.includes(`fill="#13293d">${L.celda4(it).aTexto()}<`), alt);
    }
    for (const it of generarN(L.generar5, 85, 500)) {
      const { factor, cociente } = L.respuesta5(it);
      assert.ok(!enunciadoDe(5, it, idioma).includes(`${factor.aTexto()}(${cociente.aTexto()})`));
    }
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = generarN(L.generar2, 91, 1)[0];
  assert.equal(L.esReservado(2, it), false);
  assert.ok(L.huellaDe(2, it).length > 3);
  CASOS_HOJA.push({ ejercicio: 2, clave: L.clave2(it) });
  try {
    assert.equal(L.esReservado(2, it), true);
    for (let i = 0; i < 2000; i++) assert.notEqual(L.clave2(L.generar2(crearRng(1000 + i))), L.clave2(it));
  } finally { CASOS_HOJA.pop(); }
});
