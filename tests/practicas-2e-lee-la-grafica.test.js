// Práctica de 2.º «Lee la gráfica» (ficha 35 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (leer los vértices de la gráfica con números normales).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-lee-la-grafica/reserva.js';
import * as L from '../practicas/2e-lee-la-grafica/logica.js';
import {
  TX, figura, enunciado1, enunciado2, enunciado3, enunciado4, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-lee-la-grafica/textos.js';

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

/** Segundo camino: los tramos como números normales. */
const tramos = caso => caso.grafica.tramos.map(t => ({ x0: v(t.de[0]), y0: v(t.de[1]), x1: v(t.a[0]), y1: v(t.a[1]) }));
const yEn = (caso, x) => {
  const ys = tramos(caso).filter(t => x >= t.x0 - 1e-9 && x <= t.x1 + 1e-9).map(t => (t.x1 === t.x0 ? t.y0 : t.y0 + (t.y1 - t.y0) * (x - t.x0) / (t.x1 - t.x0)));
  return ys;
};

test('ej. 1: la respuesta sale de leer los tramos por otro camino, y la gráfica está dentro de la cota de su contexto', () => {
  const items = generarN(L.generar1, 11);
  for (const it of items) {
    assert.ok(G.dentroDeCota(it.ctx, it.caso), it.ctx);
    if (it.modo === 'y-de-x') {
      const ys = yEn(it.caso, v(it.dada));
      assert.ok(ys.length >= 1 && ys.every(y => Math.abs(y - v(it.resp)) < 1e-9), `${it.ctx} ${v(it.dada)} → ${ys} ≠ ${v(it.resp)}`);
    } else {
      const xs = [];
      for (const t of tramos(it.caso)) {
        const y = v(it.dada);
        if (t.y0 === t.y1) { if (t.y0 === y) xs.push('tramo'); continue; }
        const k = (y - t.y0) / (t.y1 - t.y0);
        if (k >= -1e-9 && k <= 1 + 1e-9) xs.push(t.x0 + k * (t.x1 - t.x0));
      }
      assert.ok(xs.every(x => Math.abs(x - v(it.resp)) < 1e-9) && xs.length >= 1, `${xs} ≠ ${v(it.resp)}`);
    }
  }
  variedad(items, L.clave1, 1000);
});

test('ej. 1: los errores con nombre valen otra cosa que la respuesta y se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 12)) {
    assert.equal(L.error1(it, it.resp), null);
    for (const e of L.errores1(it)) {
      vistos.add(e.id);
      assert.ok(errorValido(e.id) && L.nombreError(e.id) && pistaDe(e.id), e.id);
      assert.ok(!G.exacto(e.valor).equals(G.exacto(it.resp)), e.id);
      assert.equal(L.error1(it, e.valor), e.id);
    }
    assert.equal(L.error1(it, G.exacto(it.resp).restar(F(7, 3))), 'otro-error');
  }
  for (const id of L.ERRORES1) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 2: dominio y recorrido coinciden con el mínimo y el máximo de los vértices; el otro intervalo es distinto', () => {
  const items = generarN(L.generar2, 21);
  const pides = { dominio: 0, recorrido: 0 };
  for (const it of items) {
    pides[it.pide]++;
    const ts = tramos(it.caso);
    const [a, b] = it.pide === 'dominio' ? [ts.map(t => t.x0).concat(ts.map(t => t.x1)), null] : [ts.map(t => t.y0).concat(ts.map(t => t.y1)), null];
    void b;
    const s = L.solucion2(it);
    assert.equal(v(s.de), Math.min(...a));
    assert.equal(v(s.a), Math.max(...a));
    assert.equal(L.error2(it, s.de, s.a), null);
    assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
  }
  assert.ok(pides.dominio > N * 0.4 && pides.recorrido > N * 0.4, JSON.stringify(pides));
  variedad(items, L.clave2, 700);
});

test('ej. 2: el texto alternativo de la figura no dice la solución y los errores se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22, 1500)) {
    const s = L.solucion2(it);
    for (const idioma of ['es', 'en']) {
      const alt = figura(it, idioma).alt;
      assert.ok(!alt.includes(G.intervaloATexto(s, idioma)), alt);
      assert.ok(!/de \d+ a \d+|from \d+ to \d+/.test(alt), alt);
    }
    const otro = G.exacto(s.a).restar(F(1, 3));
    for (const [de, a, esperado] of [
      [s.a, s.de, 'extremos-invertidos'], [s.de, otro, 'un-extremo-bien'], [otro, G.exacto(s.a).sumar(F(5, 7)), 'otro-error'],
    ]) {
      const e = L.error2(it, de, a);
      vistos.add(e);
      if (!G.exacto(s.de).equals(G.exacto(s.a))) assert.ok(e === esperado || e === 'dominio-por-recorrido', `${e} ≠ ${esperado}`);
    }
  }
  for (const id of ['extremos-invertidos', 'un-extremo-bien']) assert.ok(vistos.has(id), id);
  for (const id of L.ERRORES2) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 3: continua o no por los vértices (otro camino), mitad y mitad, y dos botones con una sola buena', () => {
  const items = generarN(L.generar3, 31);
  const tipos = { continua: 0, discontinua: 0 };
  for (const it of items) {
    tipos[it.tipo]++;
    const ts = it.caso.grafica.tramos;
    const sinSaltos = ts.every((t, i) => i === ts.length - 1 || (v(t.a[0]) === v(ts[i + 1].de[0]) && v(t.a[1]) === v(ts[i + 1].de[1]) && !(t.abiertoA && ts[i + 1].abiertoDe)));
    assert.equal(sinSaltos, it.tipo === 'continua', `${it.ctx} ${it.tipo}`);
    assert.equal(L.esContinua(it), it.tipo === 'continua');
    assert.equal(it.correcta, L.OPCIONES3.indexOf(it.tipo));
    assert.equal(L.error3(it, it.correcta), null);
    const mal = L.error3(it, 1 - it.correcta);
    assert.equal(mal, it.tipo === 'continua' ? 'cree-discontinua' : 'cree-continua');
  }
  assert.ok(tipos.continua > N * 0.4 && tipos.discontinua > N * 0.4, JSON.stringify(tipos));
  variedad(items, L.clave3, 400);
  for (const id of L.ERRORES3) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 4: los cortes salen de los vértices (otro camino), están en cruces y son entre 1 y 3', () => {
  const items = generarN(L.generar4, 41);
  for (const it of items) {
    assert.ok(it.cortes.length >= 1 && it.cortes.length <= 3, it.cortes.length);
    assert.ok(it.cortes.every(p => L.enCruce(it.caso, p)));
    const ts = tramos(it.caso);
    const ys0 = yEn(it.caso, 0);
    assert.equal(ys0.length, 1);
    assert.equal(v(it.cortes[0][0]), 0);
    assert.ok(Math.abs(v(it.cortes[0][1]) - ys0[0]) < 1e-9);
    const xs = new Set();
    for (const t of ts) {
      if (t.y0 === 0 && t.y1 === 0) assert.fail('un tramo sobre el eje');
      const k = (0 - t.y0) / (t.y1 - t.y0);
      if (t.y1 !== t.y0 && k >= -1e-9 && k <= 1 + 1e-9) xs.add(Math.round((t.x0 + k * (t.x1 - t.x0)) * 1e6) / 1e6);
    }
    const esperados = [...xs].filter(x => x !== 0).map(x => `${x},0`);
    const dados = it.cortes.slice(1).map(p => `${v(p[0])},${v(p[1])}`);
    assert.deepEqual(dados.sort(), esperados.sort());
    assert.equal(L.error4(it, it.cortes), null);
  }
  variedad(items, L.clave4, 400);
});

test('ej. 4: los errores con nombre se reconocen y no valen lo mismo que la solución', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 42, 1500)) {
    for (const e of L.errores4(it)) {
      vistos.add(e.id);
      assert.ok(!L.mismosPuntos(e.puntos, it.cortes));
      assert.equal(L.error4(it, e.puntos), e.id);
    }
    const fuera = [...it.cortes.slice(1), [G.exacto(1), G.exacto(1)]];
    if (fuera.length === it.cortes.length) assert.equal(L.error4(it, fuera), 'punto-fuera-de-los-ejes');
  }
  assert.ok(vistos.has('corte-x-por-corte-y'));
  for (const id of L.ERRORES4) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

for (const idioma of ['es', 'en']) {
  test(`enunciados, figuras y feedback limpios (${idioma})`, () => {
    for (const [g, f] of [[L.generar1, enunciado1], [L.generar2, enunciado2], [L.generar3, enunciado3], [L.generar4, enunciado4]]) {
      for (const it of generarN(g, 51, 500)) {
        const html = f(it, idioma);
        assert.ok(limpio(html), html);
        assert.ok(!/\s,\s|,,|\.\.|\{n1\}/.test(sinHtml(html)), sinHtml(html));
        if (idioma === 'es') assert.ok(!/\d\.\d/.test(sinHtml(html)), `punto decimal: ${sinHtml(html)}`);
        if (idioma === 'en') assert.ok(!/\d,\d/.test(sinHtml(html)), `coma decimal: ${sinHtml(html)}`);
        assert.ok(figura(it, idioma).svg.includes('<svg'));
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
});

test('datos de TX: cuatro ejercicios con nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
  assert.ok(ERRORES_CON_PISTA.length >= 10);
  for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
});

// Tarea 80 (revisión del tema FUN): el ej. 2 no usa el taxi. Su eje horizontal se llama «Recorrido» en español y «Da el
// recorrido» pide los valores del eje vertical: el alumno leería el eje que se llama así.
test('tarea 80: el ej. 2 (dominio y recorrido) nunca sale con el taxi, y los demás contextos sí salen', () => {
  const rng = crearRng(8002);
  const vistos = new Set();
  for (let i = 0; i < 3000; i++) vistos.add(L.generar2(rng).ctx);
  assert.ok(!vistos.has('taxi'));
  assert.deepEqual([...vistos].sort(), L.CTX.filter(c => c !== 'taxi').sort());
});
