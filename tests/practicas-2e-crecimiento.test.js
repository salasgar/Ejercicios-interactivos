// Práctica de 2.º «Crecimiento, máximos y mínimos» (ficha 36 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems
// por ejercicio, semillas fijas) con un segundo camino independiente (leer los vértices de la gráfica con números normales).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-crecimiento/reserva.js';
import * as L from '../practicas/2e-crecimiento/logica.js';
import {
  TX, figura, figuraOpcion, situacion, enunciado1, enunciado2, enunciado3, enunciado4, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-crecimiento/textos.js';

const N = 3000;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const F = (n, d = 1) => new Fraccion(n, d);
const v = f => G.exacto(f).valor();

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Segundo camino: los tramos de una gráfica como números normales. */
const tramosDe = g => g.tramos.map(t => ({ x0: v(t.de[0]), y0: v(t.de[1]), x1: v(t.a[0]), y1: v(t.a[1]) }));
const signoNum = t => Math.sign(Math.round((t.y1 - t.y0) * 1e9));

test('ej. 1: los tramos que crecen o decrecen salen de las alturas de los vértices (otro camino) y hay mezcla', () => {
  const items = generarN(L.generar1, 11);
  const que = { crece: 0, decrece: 0 };
  for (const it of items) {
    que[it.que]++;
    assert.ok(G.dentroDeCota(it.ctx, it.caso), it.ctx);
    const ts = tramosDe(it.caso.grafica);
    const esperados = ts.flatMap((t, i) => (signoNum(t) === (it.que === 'crece' ? 1 : -1) ? [i] : []));
    assert.deepEqual(L.solucion1(it), esperados);
    assert.ok(esperados.length >= 1 && esperados.length < ts.length);
    assert.equal(L.error1(it, esperados), null);
    assert.equal(L.error1(it, [...esperados].reverse()), null);
    assert.ok(ts.length <= L.MAX_TRAMOS1);
  }
  assert.ok(que.crece > N * 0.4 && que.decrece > N * 0.4, JSON.stringify(que));
  variedad(items, L.clave1, 500);
});

test('ej. 1: los errores con nombre se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 12)) {
    const ts = tramosDe(it.caso.grafica), sol = L.solucion1(it);
    const contrario = ts.flatMap((t, i) => (signoNum(t) === (it.que === 'crece' ? -1 : 1) ? [i] : []));
    const planos = ts.flatMap((t, i) => (signoNum(t) === 0 ? [i] : []));
    if (contrario.length) { vistos.add(L.error1(it, contrario)); assert.equal(L.error1(it, contrario), 'marca-el-contrario'); }
    if (planos.length) assert.equal(L.error1(it, [...sol, ...planos]), 'incluye-los-planos');
    if (sol.length > 1) assert.equal(L.error1(it, sol.slice(1)), 'se-deja-tramos');
    assert.equal(L.error1(it, []), 'otro-error');
    for (const id of vistos) assert.ok(errorValido(id));
  }
  for (const id of L.ERRORES1) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 2: el máximo y el mínimo salen de los vértices o de la fórmula de la parábola (otro camino) y están en un cruce', () => {
  const items = generarN(L.generar2, 21);
  const pides = { maximo: 0, minimo: 0 };
  for (const it of items) {
    pides[it.pide]++;
    const s = L.solucion2(it);
    assert.ok(L.enCruce(it.caso, s), `${it.ctx} no cae en un cruce`);
    if (it.caso.funcion) {
      const f = it.caso.funcion, h = -v(f.b) / (2 * v(f.a));
      assert.equal(v(s[0]), h);
      assert.ok(Math.abs(v(s[1]) - (v(f.a) * h * h + v(f.b) * h + v(f.c))) < 1e-9);
      assert.equal(it.pide, 'maximo');
    } else {
      const ts = tramosDe(it.caso.grafica), ys = ts.flatMap(t => [t.y0, t.y1]);
      assert.equal(v(s[1]), it.pide === 'maximo' ? Math.max(...ys) : Math.min(...ys));
      const xs = ts.flatMap(t => [[t.x0, t.y0], [t.x1, t.y1]]).filter(p => p[1] === v(s[1])).map(p => p[0]);
      assert.ok(xs.includes(v(s[0])) && new Set(xs).size === 1, `extremo no único ${xs}`);
    }
    assert.equal(L.error2(it, s), null);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  assert.ok(pides.maximo > N * 0.3 && pides.minimo > N * 0.1, JSON.stringify(pides));
  variedad(items, L.clave2, 300);
});

test('ej. 2: los errores con nombre se reconocen y el alt no da la solución', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22, 1500)) {
    const e = L.extremosDe(it.caso);
    const s = L.solucion2(it);
    const otro = e[it.pide === 'maximo' ? 'minimo' : 'maximo'];
    if (otro) { vistos.add(L.error2(it, otro)); assert.equal(L.error2(it, otro), 'confunde-maximo-y-minimo'); }
    assert.equal(L.error2(it, [G.exacto(s[0]), G.exacto(s[1]).sumar(F(1000))]), 'punto-fuera-de-la-grafica');
    for (const idioma of ['es', 'en']) assert.ok(!figura(it, idioma).alt.includes(L.par(s, idioma)));
  }
  assert.ok(vistos.has('confunde-maximo-y-minimo'));
  for (const id of L.ERRORES2) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 3: el perfil de cada gráfica sale de sus tramos (otro camino), las cuatro son distintas y solo una es la buena', () => {
  const items = generarN(L.generar3, 31);
  const modos = { 'a-grafica': 0, 'a-situacion': 0 };
  for (const it of items) {
    modos[it.modo]++;
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones.map(o => o.perfil)).size, 4);
    assert.equal(new Set(it.opciones.map(o => situacion(it, o.perfil, 'es'))).size, 4);
    for (const o of it.opciones) {
      assert.ok(G.dentroDeCota(it.ctx, o.caso), `${it.ctx} ${o.perfil}`);
      const perfil = tramosDe(o.caso.grafica).map(t => ['0', '+', '-'][signoNum(t) === 0 ? 0 : signoNum(t) > 0 ? 1 : 2]).join('');
      assert.equal(perfil, o.perfil);
      assert.ok(G.plano({ x: G.ejesDe(it.ctx, o.caso).x, y: G.ejesDe(it.ctx, o.caso).y, elementos: G.elementosDe(o.caso) }).svg.includes('<svg'));
    }
    assert.equal(it.opciones[it.correcta].perfil, it.perfil);
    assert.equal(L.error3(it, it.correcta), null);
    for (let i = 0; i < 4; i++) if (i !== it.correcta) {
      const e = L.error3(it, i);
      assert.ok(['orden-de-las-fases', 'fase-de-menos', 'fase-de-mas', 'fase-cambiada'].includes(e), e);
    }
  }
  assert.ok(modos['a-grafica'] > N * 0.4 && modos['a-situacion'] > N * 0.4, JSON.stringify(modos));
  variedad(items, L.clave3, 100);
  for (const id of ['orden-de-las-fases', 'fase-de-menos', 'fase-de-mas', 'fase-cambiada']) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 3: cada perfil posible es realista en su contexto (cotas de graficas.js)', () => {
  for (const ctxId of L.CTX3) {
    assert.ok(L.PERFILES[ctxId].length >= 4, ctxId);
    const rng = crearRng(33);
    for (const p of L.PERFILES[ctxId]) for (let i = 0; i < 200; i++) {
      const caso = L.casoDePerfil(ctxId, p, rng);
      if (caso) assert.ok(G.dentroDeCota(ctxId, caso), `${ctxId} ${p}`);
    }
  }
});

test('ej. 4: los tiempos, el ganador y la diferencia salen de los vértices (otro camino) y las dos respuestas se distinguen', () => {
  const items = generarN(L.generar4, 41);
  const modos = { quien: 0, cuanto: 0, antes: 0 };
  for (const it of items) {
    modos[it.modo]++;
    const [a, b] = it.caso.graficas.map(g => { const ts = tramosDe(g); return ts[ts.length - 1].x1; });
    assert.ok(a !== b);
    const ganador = a < b ? 0 : 1;
    if (it.modo === 'quien') { assert.equal(it.resp, ganador); assert.equal(L.error4(it, ganador), null); assert.notEqual(L.error4(it, 1 - ganador), null); }
    else if (it.modo === 'cuanto') { assert.equal(v(it.resp), it.quien === 0 ? a : b); assert.equal(L.error4(it, it.resp), null); }
    else { assert.equal(it.quien, ganador); assert.equal(v(it.resp), Math.abs(a - b)); assert.equal(L.error4(it, it.resp), null); }
    assert.ok(G.dentroDeCota('bici', { contexto: 'bici', grafica: it.caso.graficas[0], ejes: it.caso.ejes }));
    assert.equal(new Set(it.nombres).size, 2);
  }
  for (const k of Object.keys(modos)) assert.ok(modos[k] > N * 0.2, JSON.stringify(modos));
  variedad(items, L.clave4, 300);
});

test('ej. 4: los errores con nombre valen otra cosa que la respuesta y se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 42, 1500)) {
    for (const e of L.errores4(it)) {
      vistos.add(e.id);
      assert.ok(!G.exacto(e.valor).equals(G.exacto(it.resp)), e.id);
      assert.equal(L.error4(it, e.valor), e.id);
    }
    if (it.modo !== 'quien') assert.equal(L.error4(it, G.exacto(it.resp).sumar(F(1, 3))), 'otro-error');
  }
  for (const id of ['cuadros-sin-escala', 'lee-el-otro-eje', 'tiempo-del-otro', 'suma-en-vez-de-resta', 'tiempo-del-ganador']) assert.ok(vistos.has(id), `no sale ${id}`);
  for (const id of L.ERRORES4) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

for (const idioma of ['es', 'en']) {
  test(`enunciados, figuras y feedback limpios (${idioma})`, () => {
    for (const [g, f] of [[L.generar1, enunciado1], [L.generar2, enunciado2], [L.generar3, enunciado3], [L.generar4, enunciado4]]) {
      for (const it of generarN(g, 51, 500)) {
        const html = f(it, idioma);
        assert.ok(limpio(html), html);
        assert.ok(!/\s,\s|,,|\.\.|\{n\}|\{n1\}/.test(sinHtml(html)), sinHtml(html));
        if (idioma === 'es') assert.ok(!/\d\.\d/.test(sinHtml(html)), `punto decimal: ${sinHtml(html)}`);
        if (idioma === 'en') assert.ok(!/\d,\d/.test(sinHtml(html)), `coma decimal: ${sinHtml(html)}`);
        if (it.ej === 3) for (let i = 0; i < 4; i++) { assert.ok(figuraOpcion(it, i, idioma).svg.includes('<svg')); assert.ok(limpio(situacion(it, it.opciones[i].perfil, idioma))); }
        else assert.ok(figura(it, idioma).svg.includes('<svg'));
      }
    }
    assert.ok(feedback('x = 1', '<p>fin</p>', ctx(idioma), 'cuadros-sin-escala').includes('fin'));
  });
}

test('reserva: nada reservado sale y los casos de hoja no están en el generador', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  for (const [g, e] of [[L.generar1, 1], [L.generar2, 2], [L.generar3, 3], [L.generar4, 4]]) {
    for (const it of generarN(g, 61, 500)) assert.equal(L.esReservado(e, it), false);
  }
  const it = L.generar2(crearRng(62));
  assert.ok(L.huellaDe(2, it));
  const it4 = L.generar4(crearRng(63)), clave = L.clave4(it4);
  CASOS_HOJA.push({ ejercicio: 4, clave });
  try { assert.equal(L.esReservado(4, it4), true); } finally { CASOS_HOJA.pop(); }
});

test('datos de TX: cuatro ejercicios con nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
  assert.ok(ERRORES_CON_PISTA.length >= 10);
  for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
});
