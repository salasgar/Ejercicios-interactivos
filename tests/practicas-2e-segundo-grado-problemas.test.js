// Práctica de 2.º «Más segundo grado» (ficha 59 del reparto P2E): fuerza bruta (3000 ítems por ejercicio, semillas fijas)
// con un segundo camino independiente para cada ejercicio.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-segundo-grado-problemas/reserva.js';
import * as L from '../practicas/2e-segundo-grado-problemas/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-segundo-grado-problemas/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const F = (n, d = 1) => new Fraccion(n, d);
const miembros = (it, x) => { const q = leerEcuacion(it.eq).valor; return [q.izqP.evaluar(x), q.derP.evaluar(x)]; };

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function comprobarNombres(ids) {
  for (const id of ids) {
    assert.ok(errorValido(id), id);
    assert.ok(L.nombreError(id), `sin nombre: ${id}`);
    assert.ok(pistaDe(id), `sin pista: ${id}`);
  }
  assert.equal(new Set(ids).size, ids.length);
}

test('ej. 1: el discriminante recalculado por otro camino da la cantidad de soluciones', () => {
  const cuentas = [0, 0, 0];
  for (const it of generarN(L.generar1, 21)) {
    const q = leerEcuacion(it.eq).valor;
    // a, b y c por evaluación en tres puntos: q(0) = c, q(1) = a + b + c, q(−1) = a − b + c
    const ev = x => { const X = F(x); const [i, d] = miembros(it, X); return i.restar(d).num; };
    const c = ev(0), a = (ev(1) + ev(-1)) / 2 - c, b = (ev(1) - ev(-1)) / 2;
    assert.ok(a !== 0, it.eq);
    const d = b * b - 4 * a * c;
    const k = L.cuantasDe(it);
    assert.equal(k, d < 0 ? 0 : d === 0 ? 1 : 2, it.eq);
    const raices = q.resolver().soluciones ?? [];
    if (k === 2) assert.equal(raices.length === 2 || raices.length === 0, true, it.eq);
    if (k === 0) assert.equal(raices.length, 0, it.eq);
    if (k === 1) for (const x of raices) { const [i, dd] = miembros(it, x); assert.ok(i.equals(dd), it.eq); }
    assert.ok(Math.abs(a) <= L.COTAS.a && Math.abs(b) <= L.COTAS.b && Math.abs(c) <= L.COTAS.c, it.eq);
    cuentas[k]++;
    // Errores: nombrados, distintos de la buena y entre sí
    const errs = L.errores1(it);
    assert.ok(errs.length >= 1, it.eq);
    for (const e of errs) assert.notEqual(e.n, k);
    assert.equal(new Set(errs.map(e => e.n)).size, errs.length);
    comprobarNombres(errs.map(e => e.id));
    assert.equal(L.error1(it, k), null);
    for (const n of L.CANTIDADES.filter(n => n !== k)) assert.notEqual(L.error1(it, n), null);
  }
  for (const n of cuentas) assert.ok(n > N * 0.25, `reparto desigual: ${cuentas}`);
});

test('ej. 2: las soluciones cumplen la ecuación (sustitución y Vieta) y las equivocadas no', () => {
  for (const it of generarN(L.generar2, 22)) {
    const s = L.solucionesDe(it);
    assert.equal(s.length, 2, it.eq);
    for (const x of s) { const [i, d] = miembros(it, x); assert.ok(i.equals(d), `x = ${x.clave()} no cumple ${it.eq}`); }
    const [a, b, c] = L.coeficientesDe(it);
    assert.ok(s[0].sumar(s[1]).equals(b.opuesta().dividir(a)), it.eq);
    assert.ok(s[0].multiplicar(s[1]).equals(c.dividir(a)), it.eq);
    assert.ok(/[()]|\//.test(it.eq), `la ecuación no necesita preparación: ${it.eq}`);
    for (const x of s) assert.ok(x.den <= L.COTAS.denominadorSolucion && Math.abs(x.valor()) <= L.COTAS.solucion + 1e-9, it.eq);
    assert.equal(L.error2(it, [s[0], s[1]]), null);
    assert.equal(L.error2(it, [s[1], s[0]]), null);
    const errs = L.errores2(it);
    assert.ok(errs.length >= 1, it.eq);
    comprobarNombres(errs.map(e => e.id));
    assert.notEqual(L.error2(it, [s[0]]), null);
    assert.notEqual(L.error2(it, [s[0], s[0]]), null);
  }
});

test('ej. 3: la solución que vale se busca por fuerza bruta en la fórmula del contexto', () => {
  const formulas = {
    huerto: ({ k }, x) => x * (x + k),
    consecutivos: (p, x) => x * (x + 1),
    cuadrado: ({ k }, x) => (x + k) * (x + k),
    piscina: ({ a, b }, x) => (a + 2 * x) * (b + 2 * x),
    'cuadrado-menos': ({ k }, x) => x * x - k * x,
  };
  for (const it of generarN(L.generar3, 23)) {
    const { area } = L.datosDe(it);
    const C = L.CONTEXTOS[it.ctx];
    const validas = [];
    for (let x = 1; x <= 60; x++) if (formulas[it.ctx](it.p, x) === area) validas.push(x);
    assert.deepEqual(validas, [it.p.s], `${it.ctx} ${JSON.stringify(it.p)}`);
    assert.ok(L.solucionDe(it).equals(F(it.p.s)));
    assert.ok(L.descartadaDe(it).num < 0, 'la otra solución tiene que ser negativa');
    assert.ok(it.p.s >= C.sol[0] && it.p.s <= C.sol[1] || it.ctx === 'cuadrado-menos', it.ctx);
    if (it.ctx === 'piscina') assert.ok(it.p.a >= C.lados.a[0] && it.p.a <= C.lados.a[1] && it.p.b >= C.lados.b[0] && it.p.b <= C.lados.b[1]);
    if (C.k) assert.ok(it.p.k >= C.k[0] && it.p.k <= C.k[1], `k fuera de cota en ${it.ctx}`);
    if (it.ctx === 'cuadrado-menos') assert.ok(it.p.s > it.p.k);
    const { area: A, d, a: la, b: lb } = L.datosDe(it);
    const TOPE = { huerto: [15, 30], consecutivos: [0, 30], cuadrado: [8, 25], piscina: [0, 3], 'cuadrado-menos': [8, 20] }[it.ctx];
    assert.ok(it.p.s <= TOPE[1] && (it.p.k ?? 0) <= TOPE[0], `fuera de lo creíble: ${it.ctx} ${JSON.stringify(it.p)}`);
    if (it.ctx === 'piscina') assert.ok(la >= 6 && la <= 15 && lb >= 3 && lb <= 8);
    assert.ok(A <= 2000 && (d ?? 0) <= 15, `área ${A}`);
    const errs = L.errores3(it);
    assert.ok(errs.length >= 2, it.ctx);
    assert.ok(errs.some(e => e.id === 'solucion-negativa'));
    comprobarNombres(errs.map(e => e.id));
    for (const e of errs) assert.ok(!e.valor.equals(L.solucionDe(it)));
    assert.equal(L.error3(it, F(it.p.s)), null);
    assert.equal(L.error3(it, L.descartadaDe(it)), 'solucion-negativa');
  }
});

test('variedad: pocos repetidos y ninguno seguido', () => {
  variedad(generarN(L.generar1, 31), L.clave1, 150);
  variedad(generarN(L.generar2, 32), L.clave2, 150);
  variedad(generarN(L.generar3, 33), L.clave3, 150);
  const ctxs = new Set(generarN(L.generar3, 34, 500).map(it => it.ctx));
  assert.equal(ctxs.size, L.IDS_CONTEXTOS.length);
});

test('la ecuación escrita se lee de vuelta y el planteamiento del ej. 3 da las mismas soluciones', () => {
  for (const it of generarN(L.generar1, 41, 500).concat(generarN(L.generar2, 42, 500))) {
    assert.ok(leerEcuacion(it.eq).ok, it.eq);
  }
  for (const it of generarN(L.generar3, 43, 500)) {
    for (const x of L.solucionesEcuacion3(it)) {
      const q = L.ecuacion3(it);
      assert.ok(q.izqP.evaluar(x).equals(q.derP.evaluar(x)), L.planteamiento(it));
    }
  }
});

for (const idioma of IDIOMAS) {
  test(`textos limpios en ${idioma} y el enunciado no da la respuesta`, () => {
    const c = ctx(idioma);
    for (const it of generarN(L.generar1, 51, 500)) {
      assert.ok(limpio(enunciado1(it, idioma)) && limpio(explica1(it, c)));
      assert.ok(!/Tiene|has no|It has/.test(enunciado1(it, idioma)));
      const e = L.errores1(it)[0];
      assert.ok(limpio(feedback('x', explica1(it, c), c, e.id)));
    }
    for (const it of generarN(L.generar2, 52, 500)) {
      assert.ok(limpio(enunciado2(it, idioma)) && limpio(explica2(it, c)));
      for (const s of L.solucionesDe(it)) assert.ok(!new RegExp(`(?<![0-9²])x = ${s.clave()}(?![0-9])`).test(sinHtml(enunciado2(it, idioma).replace(/<p class="ecuacion">.*?<\/p>/, ''))));
    }
    for (const it of generarN(L.generar3, 53, 500)) {
      const en = enunciado3(it, idioma);
      assert.ok(limpio(en) && limpio(explica3(it, c)));
      assert.ok(!sinHtml(en).includes('x ='), en);
    }
    assert.ok(TX.ej1.introduccion[idioma] && TX.ej2.introduccion[idioma] && TX.ej3.introduccion[idioma]);
  });
}

test('cada error usado tiene nombre y pista, y los exámenes reservados no salen', () => {
  comprobarNombres([...new Set(Object.values(L.USADOS).flat())]);
  assert.deepEqual([...ERRORES_CON_PISTA].sort(), [...new Set(Object.values(L.USADOS).flat())].sort());
  for (const fn of [L.generar1, L.generar2, L.generar3]) {
    const n = fn === L.generar1 ? 1 : fn === L.generar2 ? 2 : 3;
    for (const it of generarN(fn, 61, 500)) assert.equal(L.esReservado(n, it), false);
  }
  assert.ok(CASOS_HOJA.length === 0 && HUELLAS_EXAMEN.size === 0);
  const it = generarN(L.generar1, 62, 1)[0];
  assert.equal(L.esReservado(1, it), false);
});

test('la lectura de casillas acepta números y fracciones y rechaza lo demás', () => {
  assert.ok(L.leerNumeroCaja('−3').ok && L.leerNumeroCaja('5/2').ok && L.leerNumeroCaja('-3').ok);
  assert.equal(L.leerNumeroCaja('5/2').valor.equals(F(5, 2)), true);
  for (const t of ['', 'a', '2 y 3', '1,2,3']) assert.equal(L.leerNumeroCaja(t).ok, false, t);
});
