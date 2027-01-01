// Práctica de 2.º «Identidades notables» (ficha 26 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (evaluar en números).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { identidadNotable, leerPolinomio } from '../practicas/_comun/polinomios.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-identidades-notables/reserva.js';
import * as L from '../practicas/2e-identidades-notables/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, pistaDe,
} from '../practicas/2e-identidades-notables/textos.js';

const N = 3000;
const COTA = { coefLetra: 5, numero: 12, numeroCuadrado: 9 };
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const valorMon = (m, v) => m.c * (m.l ? v[m.l] : 1);
const PUNTOS = [{ x: 2, y: -3, a: 5, b: 1, m: -2, n: 4 }, { x: -7, y: 3, a: 2, b: -4, m: 6, n: -1 }, { x: 1, y: 1, a: -1, b: 3, m: 2, n: 2 }];

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function cotas(it, maxNumero) {
  for (const m of [it.u, it.v]) {
    if (m.l) {
      assert.ok(Math.abs(m.c) >= 1 && Math.abs(m.c) <= COTA.coefLetra, `coeficiente ${m.c}`);
      assert.ok(['x', 'a', 'y', 'n', 'm', 'b'].includes(m.l));
    } else assert.ok(Math.abs(m.c) >= 1 && Math.abs(m.c) <= maxNumero, `número ${m.c}`);
  }
  assert.ok(it.u.c > 0, 'el primer término es positivo');
  assert.ok(!(it.u.l && it.u.l === it.v.l), 'términos semejantes');
  assert.ok(it.u.l || it.v.l, 'al menos una letra');
}

function comprobarErrores(it, errores, buena, errorDe) {
  assert.ok(errores.length >= 2, `solo ${errores.length} errores con nombre`);
  for (const e of errores) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    assert.ok(!e.valor.equals(buena), 'un distractor vale lo mismo que la buena');
    assert.equal(errorDe(it, e.valor), e.id);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.ok(!errores[i].valor.equals(errores[j].valor), 'dos errores valen lo mismo');
  assert.equal(errorDe(it, buena), null);
}

test('ej. 1: el desarrollo sale por otro camino (evaluando) y el ítem cabe en las cotas', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 11)) {
    cotas(it, COTA.numeroCuadrado);
    vistos.add(it.plantilla);
    const r = L.respuesta1(it);
    assert.equal(r.grado(), 2);
    assert.equal(r.numeroDeTerminos(), 3, 'tres términos');
    for (const p of PUNTOS) assert.equal(r.evaluar(p).valor(), (valorMon(it.u, p) + valorMon(it.v, p)) ** 2);
    assert.equal(identidadNotable(r).tipo, it.v.c < 0 ? 'cuadrado-diferencia' : 'cuadrado-suma');
  }
  assert.deepEqual([...vistos].sort(), ['A', 'B', 'C', 'D']);
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12, 1000)) comprobarErrores(it, L.errores1(it), L.respuesta1(it), L.error1);
});

test('ej. 2: el desarrollo sale por otro camino (evaluando) y el ítem cabe en las cotas', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 21)) {
    cotas(it, COTA.numero);
    assert.ok(it.v.c > 0);
    vistos.add(`${it.plantilla}${it.ord}`);
    const r = L.respuesta2(it);
    assert.equal(r.numeroDeTerminos(), 2);
    for (const p of PUNTOS) assert.equal(r.evaluar(p).valor() + 0, (valorMon(it.u, p) + valorMon(it.v, p)) * (valorMon(it.u, p) - valorMon(it.v, p)) + 0);
    assert.equal(identidadNotable(r).tipo, 'suma-por-diferencia');
  }
  assert.equal(vistos.size, 8);
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar2, 22, 1000)) comprobarErrores(it, L.errores2(it), L.respuesta2(it), L.error2);
});

test('lo que teclea el alumno: las formas equivalentes valen, y lo sin desarrollar o sin reducir no', () => {
  const it = { ej: 1, u: { c: 2, l: 'x' }, v: { c: -3, l: '' } };
  for (const t of ['4x^2-12x+9', '4x²−12x+9', '9 - 12x + 4x^2', ' 4 x^2 - 12 x + 9 ', '4X^2-12X+9']) {
    const r = L.leerDesarrollo(t, it);
    assert.ok(r.ok, t);
    assert.equal(L.error1(it, r.valor), null, t);
  }
  assert.equal(L.leerDesarrollo('(2x-3)^2', it).motivo, 'sin-parentesis');
  assert.equal(L.leerDesarrollo('(2x-3)(2x-3)', it).motivo, 'sin-parentesis');
  assert.equal(L.leerDesarrollo('4x^2-6x-6x+9', it).motivo, 'sin-reducir');
  assert.equal(L.leerDesarrollo('4y^2-12y+9', it).ok, false, 'otra letra');
  assert.equal(L.leerDesarrollo('', it).ok, false);
  assert.equal(L.error1(it, leerPolinomio('4x^2+9').valor), 'cuadrado-sin-doble-producto');
  assert.equal(L.error1(it, leerPolinomio('4x^2+12x+9').valor), 'signo-doble-producto');
});

test('ej. 3: cuadrados y productos, con su segundo camino y sus errores', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar3, 31)) {
    tipos.add(it.kind);
    cotas(it, it.kind === 'cuadrado' ? COTA.numeroCuadrado : COTA.numero);
    const d = L.desarrollo3(it);
    const id = identidadNotable(d);
    assert.equal(id.tipo, it.kind === 'cuadrado' ? (it.v.c < 0 ? 'cuadrado-diferencia' : 'cuadrado-suma') : 'suma-por-diferencia');
    // La solución que se enseña vale lo mismo que el desarrollo: se lee y se desarrolla por valor.
    const sol = L.solucion3(it);
    for (const p of PUNTOS) {
      const valorSol = it.kind === 'cuadrado'
        ? (() => { const m = /^\((.*)\)²$/.exec(sol); return leerPolinomio(`(${m[1]})^2`).valor.evaluar(p).valor(); })()
        : leerPolinomio(sol.replace(/\)\(/, ')·(')).valor.evaluar(p).valor();
      assert.equal(valorSol + 0, d.evaluar(p).valor() + 0, sol);
    }
    // Acierta con las raíces buenas, con el binomio opuesto y con el orden cambiado.
    const buenas = L.casillasBuenas(it);
    assert.equal(L.error3(it, buenas), null);
    if (it.kind === 'cuadrado') {
      assert.equal(L.error3(it, [buenas[0].opuesto(), buenas[1].opuesto()]), null);
      assert.equal(L.error3(it, [buenas[1], buenas[0]]), null);
    } else {
      assert.equal(L.error3(it, [buenas[1], buenas[0], buenas[0], buenas[1]]), null, '(b + a)(a − b)');
      assert.notEqual(L.error3(it, [buenas[0], buenas[1], buenas[1], buenas[0]]), null, '(a + b)(b − a) es el opuesto');
    }
    // Errores con nombre.
    const cuadrados = [buenas[0].potencia(2), buenas[1].potencia(2)];
    const copia = it.kind === 'cuadrado' ? [cuadrados[0], cuadrados[1]] : [cuadrados[0], cuadrados[1], cuadrados[0], cuadrados[1]];
    assert.equal(L.error3(it, copia), 'copia-los-cuadrados');
    if (it.kind === 'cuadrado') assert.equal(L.error3(it, [buenas[0], buenas[1].opuesto()]), 'signo-del-segundo');
    else assert.notEqual(L.error3(it, [buenas[0], buenas[1], buenas[0], buenas[0]]), null);
    for (const id of ['copia-los-cuadrados', 'signo-del-segundo', 'no-conjugados']) assert.ok(L.ERRORES_PROPIOS[id].nombre.es && TX.pista[id]);
  }
  assert.deepEqual([...tipos].sort(), ['cuadrado', 'producto']);
});

test('las casillas: solo un término, sin 0 y con las letras del ítem', () => {
  const it = { u: { c: 1, l: 'x' }, v: { c: 3, l: '' } };
  assert.ok(L.leerCasilla('x', it).ok && L.leerCasilla('−3', it).ok && L.leerCasilla('-3', it).ok);
  for (const t of ['x+3', '0', 'y', '', '2x+1']) assert.equal(L.leerCasilla(t, it).ok, false, t);
  assert.equal(L.casillas3({ kind: 'cuadrado' }), 2);
  assert.equal(L.casillas3({ kind: 'producto' }), 4);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 41), L.clave1, 150);
  variedad(generarN(L.generar2, 42), L.clave2, 150);
  variedad(generarN(L.generar3, 43), L.clave3, 150);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, semilla] of [[L.generar1, enunciado1, explica1, 51], [L.generar2, enunciado2, explica2, 52], [L.generar3, enunciado3, explica3, 53]]) {
      for (const it of generarN(gen, semilla, 400)) {
        const t = `${en(it, idioma)} ${ex(it, c)} ${feedback('x', ex(it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
      }
    }
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    for (const ej of [TX.ej1, TX.ej2, TX.ej3]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of Object.keys(TX.pista)) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]));
  }
});

test('los enunciados no dan la solución', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 61, 500)) assert.ok(!enunciado1(it, idioma).includes(L.respuesta1(it).aTexto()));
    for (const it of generarN(L.generar2, 62, 500)) assert.ok(!enunciado2(it, idioma).includes(L.respuesta2(it).aTexto()));
    for (const it of generarN(L.generar3, 63, 500)) assert.ok(!enunciado3(it, idioma).includes(L.solucion3(it)));
  }
});

test('las figuras salen de la pieza común con los datos del ítem y su texto alternativo no da el desarrollo', () => {
  let conFigura = 0;
  for (const [gen, ex, resp, semilla] of [[L.generar1, explica1, L.respuesta1, 71], [L.generar2, explica2, L.respuesta2, 72]]) {
    for (const it of generarN(gen, semilla, 500)) {
      const html = ex(it, ctx('es'));
      const svg = /<svg[^>]*aria-label="([^"]*)"/.exec(html);
      assert.ok(svg, 'sin figura');
      conFigura++;
      assert.ok(!svg[1].includes(resp(it).aTexto()), svg[1]);
      assert.ok(svg[1].includes(L.binomio(it.u, it.v)) || svg[1].includes(L.binomio(it.u, { c: -it.v.c, l: it.v.l })), svg[1]);
    }
  }
  assert.equal(conFigura, 1000);
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = generarN(L.generar1, 81, 1)[0];
  assert.equal(L.esReservado(1, it), false);
  assert.ok(L.huellaDe(1, it).length > 3);
  CASOS_HOJA.push({ ejercicio: 1, clave: L.clave1(it) });
  try {
    assert.equal(L.esReservado(1, it), true);
    for (let i = 0; i < 2000; i++) assert.notEqual(L.clave1(L.generar1(crearRng(1000 + i))), L.clave1(it));
  } finally { CASOS_HOJA.pop(); }
});
