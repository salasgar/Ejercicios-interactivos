// Práctica de 2.º «Rectas y modelos» (ficha 38 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (números normales en vez de fracciones exactas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-rectas-y-modelos/reserva.js';
import * as L from '../practicas/2e-rectas-y-modelos/logica.js';
import {
  TX, figura, figuraOpcion, tablaHtml, unidad2, enunciado1, enunciado2, enunciado3, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-rectas-y-modelos/textos.js';

const N = 3000;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const v = f => G.exacto(f).valor();
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Segundo camino: cuántos cruces de la cuadrícula de −6 a 6 toca la recta, con números normales. */
const cruces = (m, n) => { let c = 0; for (let x = -6; x <= 6; x++) { const y = m * x + n; if (cerca(y, Math.round(y)) && Math.abs(Math.round(y)) <= 6) c++; } return c; };
const enteraEnRed = p => Number.isInteger(p[0]) && Number.isInteger(p[1]);

test('ej. 1: m y n salen de los puntos por otro camino, la recta es legible y se dan por buenas las formas equivalentes', () => {
  const items = generarN(L.generar1, 11);
  const modos = { grafica: 0, puntos: 0 };
  for (const it of items) {
    modos[it.modo]++;
    const m = v(it.m), n = v(it.n);
    assert.ok(m !== 0 && n !== 0 && Math.abs(n) <= 5 && cruces(m, n) >= 3);
    const [[x1, y1], [x2, y2]] = L.puntosPendiente(it);
    assert.ok(enteraEnRed([x1, y1]) && enteraEnRed([x2, y2]) && x1 !== x2);
    assert.ok(L.enLaRecta(it, [x1, y1]) && L.enLaRecta(it, [x2, y2]));
    assert.ok(cerca((y2 - y1) / (x2 - x1), m) && cerca(y1 - m * x1, n));
    if (it.modo === 'puntos') assert.ok(Math.abs(x2 - x1) <= 4);
    assert.equal(L.error1(it, it.m, it.n), null);
    assert.equal(L.error1(it, L.leerValor(`${it.m.num * 2}/${it.m.den * 2}`).valor, L.leerValor(`${it.n.num * 3}/3`).valor), null);
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.4, JSON.stringify(modos));
  variedad(items, L.clave1, 200);
});

test('ej. 1: cada error con nombre vale otra cosa que la recta, no se repite y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 12)) {
    const es = L.errores1(it);
    assert.equal(new Set(es.map(e => `${L.txt(e.m)}/${L.txt(e.n)}`)).size, es.length);
    for (const e of es) {
      assert.ok(!(cerca(v(e.m), v(it.m)) && cerca(v(e.n), v(it.n))));
      assert.equal(L.error1(it, e.m, e.n), e.id);
      vistos.add(e.id);
    }
    assert.equal(L.error1(it, it.m, G.exacto(12345)), 'ordenada-mal');
    assert.equal(L.error1(it, G.exacto(12345), it.n), 'pendiente-mal');
    assert.equal(L.error1(it, G.exacto(12345), G.exacto(54321)), 'otro-error');
  }
  for (const id of L.ERRORES1) assert.ok(vistos.has(id) || ['pendiente-mal', 'ordenada-mal'].includes(id), id);
});

test('ej. 1: la figura sale de los datos del ítem y el alt no da la solución', () => {
  for (const it of generarN(L.generar1, 13, 300).filter(x => x.modo === 'grafica')) {
    for (const idioma of ['es', 'en']) {
      const f = figura(it, idioma);
      assert.ok(f.svg.startsWith('<svg') && limpio(f.alt) && !/y =/.test(f.alt) && !f.alt.includes(L.txt(it.m, idioma)));
    }
  }
});

test('ej. 2: la respuesta sale de m·x + n (otro camino), cada contexto sale y respeta su cota', () => {
  const items = generarN(L.generar2, 21);
  const cuentan = Object.fromEntries(L.IDS2.map(k => [k, 0]));
  for (const it of items) {
    cuentan[it.ctx]++;
    const a = v(it.a), b = v(it.b), x = v(it.x), c = L.CONTEXTOS2[it.ctx];
    const esperado = c.signo === 1 ? b * x + a : a - b * x;
    assert.ok(cerca(esperado, v(it.resp)) && cerca(v(it.m), c.signo * b) && cerca(v(it.n), a));
    assert.ok(c.a.includes(a) && c.b.includes(b) && c.x.includes(x));
    assert.ok(v(it.resp) > 0);
    assert.equal(L.error2(it, it.resp), null);
    assert.equal(unidad2(it), c.uy);
  }
  for (const k of Object.values(cuentan)) assert.ok(k > N * 0.1, JSON.stringify(cuentan));
  variedad(items, L.clave2, 600);
});

test('ej. 2: realismo de cada contexto', () => {
  for (const it of generarN(L.generar2, 22)) {
    const a = v(it.a), b = v(it.b), x = v(it.x), r = v(it.resp);
    switch (it.ctx) {
      case 'taxi': assert.ok(a >= 2 && a <= 4 && b >= 1 && b <= 2 && x >= 3 && x <= 25 && r <= 100); break;
      case 'gimnasio': assert.ok(a >= 10 && a <= 30 && b >= 20 && b <= 40 && x >= 2 && x <= 12); break;
      case 'bici': assert.ok(a >= 2 && a <= 5 && b >= 3 && b <= 6 && x >= 2 && x <= 8); break;
      case 'fontanero': assert.ok(a >= 20 && a <= 40 && b >= 25 && b <= 45 && x >= 1 && x <= 5); break;
      case 'deposito':
        assert.ok(a >= 500 && a <= 5000 && b >= 10 && b <= 100);
        assert.ok(a / b >= 10 && a / b <= 180, `se vacía en ${a / b} min`);
        assert.ok(x >= 5 && x % 5 === 0 && r >= 0.15 * a && r < a);
        break;
      case 'tarjeta': assert.ok(a >= 20 && a <= 50 && b >= 1 && b <= 2 && x >= 2 && x <= 20 && r >= 2 && r < a); break;
      default: assert.fail(it.ctx);
    }
  }
});

test('ej. 2: cada error con nombre vale otra cosa que la respuesta, no se repite y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 23)) {
    const es = L.errores2(it);
    const valores = es.map(e => v(e.valor));
    assert.equal(new Set(valores).size, valores.length);
    for (const e of es) {
      assert.ok(!cerca(v(e.valor), v(it.resp)));
      assert.equal(L.error2(it, e.valor), e.id);
      vistos.add(e.id);
    }
    assert.equal(L.error2(it, G.exacto(123456)), 'otro-error');
  }
  for (const id of L.ERRORES2) assert.ok(vistos.has(id), id);
});

test('ej. 2: la unidad escrita detrás se acepta y el enunciado lleva los números del ítem', () => {
  assert.equal(L.leerValor('14 €').valor.valor(), 14);
  assert.equal(L.leerValor('950 litros').valor.valor(), 950);
  assert.equal(L.leerValor('y = 12,5').valor.valor(), 12.5);
  assert.equal(L.leerValor('doce').ok, false);
  for (const it of generarN(L.generar2, 24, 300)) {
    for (const idioma of ['es', 'en']) {
      const t = sinHtml(enunciado2(it, idioma));
      assert.ok(limpio(t));
      for (const k of [it.a, it.b, it.x]) assert.ok(t.includes(L.txt(k, idioma)), t);
    }
  }
});

test('ej. 3: solo una opción es la misma función (por dos caminos), las cuatro son distintas y hay mezcla', () => {
  const items = generarN(L.generar3, 31);
  const modos = { 'expr-grafica': 0, 'grafica-expr': 0, 'tabla-expr': 0 };
  const vistos = new Set();
  for (const it of items) {
    modos[it.modo]++;
    const m = v(it.m), n = v(it.n);
    assert.equal(it.opciones.length, 4);
    const buenas = it.opciones.flatMap((o, i) => (cerca(v(o.m), m) && cerca(v(o.n), n) ? [i] : []));
    assert.deepEqual(buenas, [it.correcta]);
    assert.equal(new Set(it.opciones.map(o => `${L.txt(o.m)}/${L.txt(o.n)}`)).size, 4);
    for (const o of it.opciones) assert.ok(Math.abs(v(o.n)) <= 5 && v(o.n) !== 0 && v(o.m) !== 0);
    if (it.modo !== 'tabla-expr') assert.ok(cruces(m, n) >= 3);
    else {
      const ys = L.tablaDe(it).map(v);
      L.XS_TABLA.forEach((x, k) => assert.ok(cerca(ys[k], m * x + n)));
      assert.ok(L.tablaDe(it).every(y => G.exacto(y).den <= 2));
      for (const o of it.opciones) if (o !== it.opciones[it.correcta]) assert.ok(L.XS_TABLA.some((x, k) => !cerca(v(o.m) * x + v(o.n), ys[k])));
    }
    assert.equal(L.error3(it, it.correcta), null);
    it.opciones.forEach((o, i) => { if (i !== it.correcta) { const e = L.error3(it, i); assert.ok(e && L.ERRORES3.concat('otro-error').includes(e), e); vistos.add(e); } });
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.25, JSON.stringify(modos));
  for (const id of L.ERRORES3) assert.ok(vistos.has(id), id);
  variedad(items, L.clave3, 200);
});

test('ej. 3: las figuras y la tabla salen de los datos del ítem y el alt no da la solución', () => {
  for (const it of generarN(L.generar3, 32, 300)) {
    for (const idioma of ['es', 'en']) {
      if (it.modo === 'expr-grafica') it.opciones.forEach((o, i) => { const f = figuraOpcion(it, i, idioma); assert.ok(f.svg.startsWith('<svg') && !/y =/.test(f.alt)); });
      if (it.modo === 'grafica-expr') { const f = figura(it, idioma); assert.ok(f.svg.startsWith('<svg') && !/y =/.test(f.alt) && !f.alt.includes(L.txt(it.m, idioma))); }
      if (it.modo === 'tabla-expr') { const h = tablaHtml(it, idioma); assert.ok(limpio(h) && L.XS_TABLA.every(x => h.includes(`<td>${L.txt(x, idioma)}</td>`))); }
      const t = sinHtml(enunciado3(it, idioma));
      assert.ok(limpio(t));
      if (it.modo === 'expr-grafica') assert.ok(t.includes(L.rectaTxt(it, idioma)));
    }
  }
});

test('errores: todos válidos, con nombre y pista en los dos idiomas', () => {
  for (const id of [...L.ERRORES1, ...L.ERRORES2, ...L.ERRORES3]) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id)?.es && pistaDe(id)?.en, id);
  assert.equal(ERRORES_CON_PISTA.length, 14);
  for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id), id);
});

for (const idioma of ['es', 'en']) {
  test(`textos, ${idioma}: enunciados y feedback limpios`, () => {
    for (const [g, e, f] of [[L.generar1, 1, enunciado1], [L.generar2, 2, enunciado2], [L.generar3, 3, enunciado3]]) {
      for (const it of generarN(g, 50 + e, 400)) assert.ok(limpio(sinHtml(f(it, idioma))));
    }
    assert.ok(feedback('m = 1', '<p>fin</p>', ctx(idioma), 'pendiente-mal').includes('fin'));
  });
}

test('reserva: nada reservado sale y los casos de hoja no están en el generador', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  for (const [g, e] of [[L.generar1, 1], [L.generar2, 2], [L.generar3, 3]]) {
    for (const it of generarN(g, 61, 500)) assert.equal(L.esReservado(e, it), false);
  }
  assert.ok(L.huellaDe(2, L.generar2(crearRng(62))));
  const it2 = L.generar2(crearRng(63)), clave = L.clave2(it2);
  CASOS_HOJA.push({ ejercicio: 2, clave });
  try { assert.equal(L.esReservado(2, it2), true); } finally { CASOS_HOJA.pop(); }
});

test('datos de TX: tres ejercicios con nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 3);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
});
