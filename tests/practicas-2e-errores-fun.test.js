// Práctica de 2.º «Caza el error» (funciones) (ficha 71 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con segundos caminos independientes (recalcular cada error con los datos del ítem, sin usar la
// lógica de la práctica ni la de las prácticas del tema).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-fun/reserva.js';
import * as L from '../practicas/2e-errores-fun/logica.js';
import { TX, enunciadoDe, textoOpcion, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-fun/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const v = f => Number(G.exacto(f).valor());
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const f = (it, x) => it.a * x * x + it.b * x + it.c;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}
/** Las reglas que cumplen todos los ejercicios: cuatro opciones, una buena, tres errores con nombre y pista, valores distintos. */
function comunes(ej, it, errores, valores) {
  assert.equal(it.opciones.length, 4);
  assert.equal(it.opciones.filter(o => o.error === null).length, 1);
  assert.equal(it.opciones[it.correcta].error, null);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  assert.equal(new Set(valores).size, 4, `valores repetidos: ${valores.join(' // ')}`);
  for (const o of it.opciones) if (o.error) {
    errores.add(o.error);
    assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(ej, o.error), o.error);
  }
}

test('ej. 1: solo el par bueno es el del punto; cada falso es el error que dice, recalculado a mano', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    const [x, y] = it.punto;
    assert.ok(Math.abs(x) <= L.COTAS.punto && Math.abs(y) <= L.COTAS.punto && x !== 0 && y !== 0 && x !== y, JSON.stringify(it.punto));
    const buena = it.opciones[it.correcta];
    assert.deepEqual([buena.x, buena.y], [x, y]);
    comunes(1, it, errores, it.opciones.map(o => `${o.x},${o.y}`));
    for (const o of it.opciones) {
      const esperado = { 'coordenadas-al-reves': [y, x], 'signo-de-x': [-x, y], 'signo-de-y': [x, -y], 'signo-de-los-dos': [-x, -y] }[o.error];
      if (o.error) assert.deepEqual([o.x, o.y], esperado, o.error);
      assert.ok(Math.abs(o.x) <= L.COTAS.plano && Math.abs(o.y) <= L.COTAS.plano);
    }
    posiciones[it.correcta]++;
  }
  assert.deepEqual([...errores].sort(), [...L.ERRORES1].sort());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

test('ej. 2: la opción buena es lo que se lee en la gráfica; cada falsa sale del error que dice (otro eje, escala, signo, un cuadro)', () => {
  const errores = new Set();
  for (const it of generarN(L.generar2, 22)) {
    const g = it.caso.grafica;
    const leida = it.modo === 'y-de-x' ? v(G.valorEn(g, it.dada)) : v(G.dondeVale(g, it.dada).puntos[0]);
    const buena = it.opciones[it.correcta];
    assert.ok(casi(v(buena.valor), leida) && casi(v(it.resp), leida), `${v(buena.valor)} ≠ ${leida}`);
    comunes(2, it, errores, it.opciones.map(o => G.exacto(o.valor).clave()));
    const paso = v(it.modo === 'y-de-x' ? it.caso.ejes.y.paso : it.caso.ejes.x.paso);
    const otroEje = it.modo === 'y-de-x'
      ? (() => { const d = G.dondeVale(g, it.dada); return d.intervalos.length === 0 && d.puntos.length === 1 ? v(d.puntos[0]) : null; })()
      : (() => { const r = G.valorEn(g, it.dada); return r === null ? null : v(r); })();
    const cota = Math.max(...['x', 'y'].flatMap(e => [Math.abs(v(it.caso.ejes[e].min)), Math.abs(v(it.caso.ejes[e].max))])) + paso;
    for (const o of it.opciones) {
      const val = v(o.valor);
      assert.ok(Math.abs(val) <= cota + 1e-9, `${val} fuera de ±${cota}`);
      if (o.error === 'lee-en-el-otro-eje') assert.ok(otroEje !== null && casi(val, otroEje));
      if (o.error === 'cuadros-sin-escala') assert.ok(paso !== 1 && casi(val, leida / paso));
      if (o.error === 'quita-el-signo') assert.ok(leida < 0 && casi(val, -leida));
      if (o.error === 'se-pasa-un-cuadro') assert.ok(casi(Math.abs(val - leida), paso));
      if (o.error) assert.ok(!casi(val, leida));
    }
  }
  assert.ok(errores.size === 4 && [...errores].every(e => L.ERRORES2.includes(e)), [...errores].join());
});

test('ej. 3: la buena es (y₂ − y₁) : (x₂ − x₁) de los dos puntos de la recta; cada falsa es su error recalculado', () => {
  const errores = new Set();
  const modos = new Set();
  for (const it of generarN(L.generar3, 33)) {
    modos.add(it.modo);
    const [[x1, y1], [x2, y2]] = L.puntosDe(it);
    const dx = x2 - x1, dy = y2 - y1, m = dy / dx, n = v(it.n);
    assert.ok(dx !== 0 && casi(m, v(it.m)) && casi(y1, m * x1 + n) && casi(y2, m * x2 + n), 'los puntos están en la recta');
    assert.ok([x1, y1, x2, y2].every(c => Math.abs(c) <= L.COTAS.plano));
    assert.ok(casi(v(it.opciones[it.correcta].valor), m));
    comunes(3, it, errores, it.opciones.map(o => G.exacto(o.valor).clave()));
    for (const o of it.opciones) {
      const val = v(o.valor);
      assert.ok(Math.abs(val) <= L.COTAS.pendiente);
      const esperado = { 'pendiente-invertida': dx / dy, 'signo-cambiado': -m, 'solo-resta-y': dy, 'solo-resta-x': dx, 'da-la-ordenada': n }[o.error];
      if (o.error) { assert.ok(casi(val, esperado), `${o.error}: ${val} ≠ ${esperado}`); assert.ok(!casi(val, m)); }
    }
  }
  assert.deepEqual([...modos].sort(), ['grafica', 'puntos']);
  assert.ok(errores.size >= 4 && [...errores].every(e => L.ERRORES3.includes(e)), [...errores].join());
});

test('ej. 4: la buena es el vértice (−b : 2a, y en esa x); cada falsa es su error recalculado y no es el vértice', () => {
  const errores = new Set();
  const modos = new Set();
  for (const it of generarN(L.generar4, 44)) {
    modos.add(it.modo);
    const h = -it.b / (2 * it.a), k = f(it, h);
    assert.ok(casi(h, it.h) && casi(k, it.k));
    const buena = it.opciones[it.correcta];
    assert.ok(casi(buena.x, h) && casi(buena.y, k));
    comunes(4, it, errores, it.opciones.map(o => `${o.x},${o.y}`));
    // el vértice es el único punto de la parábola con f'(x) = 0: a la izquierda y a la derecha f sube (o baja) a la vez
    assert.ok((f(it, h - 1) - k) * it.a > 0 && (f(it, h + 1) - k) * it.a > 0);
    for (const o of it.opciones) {
      assert.ok(Math.abs(o.x) <= L.COTAS.verticeX && Math.abs(o.y) <= L.COTAS.verticeY);
      if (!o.error) continue;
      const esperado = {
        'vertice-signo': [-h, f(it, -h)], 'vertice-sin-el-2': [2 * h, f(it, 2 * h)], 'coordenadas-al-reves': [k, h],
        'y-del-origen': [h, it.c], 'signo-de-x': [-h, k], 'signo-de-y': [h, -k],
      }[o.error];
      assert.ok(esperado && casi(o.x, esperado[0]) && casi(o.y, esperado[1]), `${o.error}: ${o.x},${o.y}`);
      assert.ok(!(casi(o.x, h) && casi(o.y, k)));
    }
  }
  assert.deepEqual([...modos].sort(), ['vertice-expr', 'vertice-grafica']);
  assert.ok(errores.size >= 5 && [...errores].every(e => L.ERRORES4.includes(e)), [...errores].join());
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 300], [L.generar2, L.clave2, 52, 300], [L.generar3, L.clave3, 53, 300], [L.generar4, L.clave4, 54, 100]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('una sola pregunta por enunciado; ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones se pueden generar', () => {
  for (const idioma of ['es', 'en']) {
    L.generadores.forEach((g, i) => {
      const ej = i + 1;
      for (const it of generarN(g, 60 + ej, 600)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        assert.equal((enunciado.match(/\?/g) ?? []).length, 1, enunciado);
        for (const o of it.opciones) assert.ok(limpio(textoOpcion[ej](it, o, idioma)), textoOpcion[ej](it, o, idioma));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback(ej, 'x', html, ctx(idioma), o.error)));
      }
    });
  }
});

test('coma decimal en español y punto en inglés; el signo menos es «−»', () => {
  for (const it of generarN(L.generar3, 70, 600)) {
    for (const o of it.opciones) {
      const es = textoOpcion[3](it, o, 'es'), en = textoOpcion[3](it, o, 'en');
      assert.ok(!es.includes('.') && !en.includes(','), `${es} | ${en}`);
      assert.ok(!/-\d/.test(es + en), es);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
    assert.ok(TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = L.generar1(crearRng(1));
  assert.equal(L.esReservado(1, it), false);
  const it2 = L.generar2(crearRng(2));
  HUELLAS_EXAMEN.add(L.huellaDe(2, it2));
  try {
    assert.equal(L.esReservado(2, it2), true);
    for (const i of generarN(L.generar2, 2, 300)) assert.notEqual(L.clave2(i), L.clave2(it2));
  } finally { HUELLAS_EXAMEN.delete(L.huellaDe(2, it2)); }
  for (const [ej, gen, clave] of [[3, L.generar3, L.clave3], [4, L.generar4, L.clave4]]) {
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(gen(crearRng(ej))) });
    try {
      const c = CASOS_HOJA[0].clave;
      for (const i of generarN(gen, ej, 300)) assert.notEqual(clave(i), c);
    } finally { CASOS_HOJA.length = 0; }
  }
});

// Tarea 80 (revisión del tema FUN): en el ej. 2, todas las opciones se pueden leer en la cuadrícula (salía «lee en el otro
// eje» con valores como 13,92 o 0,75 entre números redondos, y se descartaba sin pensar).
test('tarea 80: ej. 2, cada opción cae en una línea de la cuadrícula del eje en que se lee', () => {
  const rng = crearRng(8042);
  let otroEje = 0;
  for (let i = 0; i < 3000; i++) {
    const it = L.generar2(rng);
    for (const o of it.opciones) {
      const e = o.error === 'lee-en-el-otro-eje' ? (it.modo === 'y-de-x' ? it.caso.ejes.x : it.caso.ejes.y) : (it.modo === 'y-de-x' ? it.caso.ejes.y : it.caso.ejes.x);
      const k = G.exacto(o.valor).restar(G.exacto(e.min)).dividir(G.exacto(e.paso)).simplificar().valor();
      if (o.error !== 'cuadros-sin-escala') assert.ok(Number.isInteger(k), `${o.error}: ${G.exacto(o.valor).valor()}`);
      if (o.error === 'lee-en-el-otro-eje') otroEje++;
    }
  }
  assert.ok(otroEje > 1000, 'el error «lee en el otro eje» sigue saliendo');
});
