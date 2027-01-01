// Práctica de 2.º «Función lineal y afín» (ficha 37 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (números normales en vez de fracciones exactas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-funcion-lineal/reserva.js';
import * as L from '../practicas/2e-funcion-lineal/logica.js';
import {
  TX, figura, figuraOpcion, tablaHtml, enunciado1, enunciado2, enunciado3, enunciado4, feedback, pistaDe, ERRORES_CON_PISTA, ETIQUETAS4,
} from '../practicas/2e-funcion-lineal/textos.js';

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
const esDirecta = o => cerca(v(o.n), 0) && !cerca(v(o.m), 0);
const proporcional = o => { const ys = L.tablaDe(o).map(v); return ys.every((y, k) => cerca(y / L.XS_TABLA[k], ys[0] / L.XS_TABLA[0])); };

test('ej. 1: solo una opción es de proporcionalidad directa (por dos caminos), las cuatro son distintas y hay mezcla', () => {
  const items = generarN(L.generar1, 11);
  const modos = { grafica: 0, tabla: 0 };
  for (const it of items) {
    modos[it.modo]++;
    assert.equal(it.opciones.length, 4);
    const buenas = it.opciones.flatMap((o, i) => ((it.modo === 'grafica' ? esDirecta(o) : proporcional(o)) ? [i] : []));
    assert.deepEqual(buenas, [it.correcta]);
    if (it.modo === 'tabla') assert.ok(it.opciones.every(o => L.tablaDe(o).every(y => Math.abs(v(y)) <= 99)));
    const claves = new Set(it.opciones.map(o => `${L.txt(o.m)}/${L.txt(o.n)}`));
    assert.equal(claves.size, 4);
    if (it.modo === 'grafica') assert.ok(cruces(v(it.m), 0) >= 3 && it.opciones.every(o => !esDirecta(o) || cruces(v(o.m), 0) >= 3));
    assert.equal(L.error1(it, it.correcta), null);
    it.opciones.forEach((o, i) => { if (i !== it.correcta) assert.equal(L.error1(it, i), cerca(v(o.m), 0) ? 'constante-por-directa' : 'afin-por-directa'); });
  }
  assert.ok(modos.grafica > N * 0.4 && modos.tabla > N * 0.4, JSON.stringify(modos));
  variedad(items, L.clave1, 500);
});

test('ej. 1: las gráficas y las tablas salen de los datos del ítem y el alt no da la solución', () => {
  for (const it of generarN(L.generar1, 12, 300)) {
    for (const idioma of ['es', 'en']) {
      it.opciones.forEach((o, i) => {
        if (it.modo === 'grafica') { const f = figuraOpcion(it, i, idioma); assert.ok(f.svg.startsWith('<svg') && /Gr[aá]ph|Gráfica/.test(f.alt) && !/y =/.test(f.alt)); } else {
          const h = tablaHtml(o, idioma);
          assert.ok(limpio(h) && L.XS_TABLA.every(x => h.includes(`<td>${x}</td>`)));
        }
      });
      assert.ok(limpio(sinHtml(enunciado1(it, idioma))));
    }
  }
});

test('ej. 2: la pendiente sale de dos cruces de la recta (otro camino) y las tres formas del enunciado salen', () => {
  const items = generarN(L.generar2, 21);
  const modos = { grafica: 0, expresion: 0, puntos: 0 };
  for (const it of items) {
    modos[it.modo]++;
    assert.ok(!cerca(v(it.m), 0) && cruces(v(it.m), v(it.n)) >= 3);
    const par2 = it.modo === 'grafica' ? it.marcados : it.modo === 'puntos' ? it.puntos : null;
    if (par2) {
      const [[x1, y1], [x2, y2]] = par2;
      assert.ok(x1 !== x2 && [[x1, y1], [x2, y2]].every(p => L.enLaRecta(it, p)));
      assert.ok(cerca((y2 - y1) / (x2 - x1), v(it.resp)));
    }
    assert.equal(L.error2(it, it.resp), null);
    assert.equal(L.error2(it, L.leerValor(`${it.m.num * 2}/${it.m.den * 2}`).valor), null);
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.25, JSON.stringify(modos));
  variedad(items, L.clave2, 150);
});

test('ej. 2: cada error con nombre vale otra cosa que la pendiente, no se repite y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22)) {
    const es = L.errores2(it);
    const valores = es.map(e => v(e.valor));
    assert.equal(new Set(valores).size, valores.length);
    for (const e of es) {
      assert.ok(!cerca(v(e.valor), v(it.resp)));
      assert.equal(L.error2(it, e.valor), e.id);
      vistos.add(e.id);
    }
    assert.equal(L.error2(it, G.exacto(12345)), 'otro-error');
  }
  for (const id of L.ERRORES2) assert.ok(vistos.has(id), id);
});

test('ej. 2: la figura y el alt no dan la solución', () => {
  for (const it of generarN(L.generar2, 23, 300).filter(x => x.modo === 'grafica')) {
    for (const idioma of ['es', 'en']) {
      const f = figura(it, idioma);
      assert.ok(f.svg.startsWith('<svg') && limpio(f.alt) && !/y =/.test(f.alt) && !f.alt.includes(L.txt(it.m, idioma)));
    }
  }
});

test('ej. 3: al dibujar vale cualquier par de puntos de la recta; al leer, n sale de y(0) (otro camino)', () => {
  const items = generarN(L.generar3, 31);
  const modos = { dibujar: 0, 'leer-grafica': 0, 'leer-expresion': 0 };
  for (const it of items) {
    modos[it.modo]++;
    assert.ok(!cerca(v(it.n), 0) && Math.abs(v(it.n)) <= 5);
    assert.ok(cerca(v(G.valor(G.recta(it.m, it.n), 0)), v(it.resp)));
    if (it.modo === 'dibujar') {
      const red = L.puntosRed(it.m, it.n);
      assert.ok(red.length >= 2 && cruces(v(it.m), v(it.n)) === red.length && !cerca(v(it.m), 0));
      const [a, b] = L.puntosDeSolucion(it);
      assert.deepEqual(a, [0, v(it.n)]);
      assert.ok(L.enLaRecta(it, a) && L.enLaRecta(it, b) && b[0] !== 0);
      for (const otro of [red[0], red[red.length - 1]]) if (otro[0] !== red[1][0]) assert.equal(L.error3(it, [red[1], otro]), null);
      assert.equal(L.error3(it, [red[0]]), 'otro-error');
    } else {
      assert.equal(L.error3(it, it.resp), null);
    }
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.25, JSON.stringify(modos));
  variedad(items, L.clave3, 100);
});

test('ej. 3: los errores con nombre se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar3, 32)) {
    if (it.modo === 'dibujar') {
      const origen = L.puntosRed(it.m, 0), baja = L.puntosRed(it.m, G.exacto(-v(it.n)));
      if (origen.length >= 2) { assert.equal(L.error3(it, origen.slice(0, 2)), 'recta-por-el-origen'); vistos.add('recta-por-el-origen'); }
      if (baja.length >= 2) { assert.equal(L.error3(it, baja.slice(0, 2)), 'ordenada-con-signo-cambiado'); vistos.add('ordenada-con-signo-cambiado'); }
    } else {
      const es = L.errores3Leer(it);
      for (const e of es) { assert.ok(!cerca(v(e.valor), v(it.resp))); assert.equal(L.error3(it, e.valor), e.id); vistos.add(e.id); }
    }
  }
  for (const id of L.ERRORES3) assert.ok(vistos.has(id), id);
  for (const id of [...L.ERRORES1, ...L.ERRORES2, ...L.ERRORES3, ...L.ERRORES4]) assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
});

test('ej. 4: el tipo sale de m y n (otro camino), salen los tres y cada error se reconoce', () => {
  const items = generarN(L.generar4, 41);
  const tipos = { constante: 0, directa: 0, afin: 0 };
  for (const it of items) {
    tipos[it.tipo]++;
    const m = v(it.m), n = v(it.n);
    assert.equal(it.tipo, cerca(m, 0) ? 'constante' : cerca(n, 0) ? 'directa' : 'afin');
    assert.equal(L.tipoDe(it), it.tipo);
    if (it.tipo === 'constante') assert.ok(!cerca(n, 0));
    if (it.modo === 'grafica') assert.ok(it.tipo === 'constante' || cruces(m, n) >= 3);
    for (const t of L.TIPOS4) assert.equal(L.error4(it, t) === null, t === it.tipo);
    if (it.tipo === 'constante') assert.equal(L.error4(it, 'directa'), 'pendiente-en-constante');
    else assert.equal(L.error4(it, 'constante'), 'constante-con-pendiente');
    if (it.tipo === 'directa') assert.equal(L.error4(it, 'afin'), 'no-mira-la-ordenada');
  }
  for (const k of Object.values(tipos)) assert.ok(k > N * 0.25, JSON.stringify(tipos));
  variedad(items, L.clave4, 100);
});

test('ej. 4: las tres etiquetas llevan su forma, ninguna dice «lineal» a secas y la recta constante no es y = 0', () => {
  for (const t of L.TIPOS4) for (const idioma of ['es', 'en']) assert.ok(/y = /.test(ETIQUETAS4[t][idioma]));
  assert.ok(!/lineal/i.test(ETIQUETAS4.afin.es) && !/lineal/i.test(ETIQUETAS4.directa.es));
  assert.ok(!generarN(L.generar4, 42, 1000).some(it => it.tipo === 'constante' && cerca(v(it.n), 0)));
});

for (const idioma of ['es', 'en']) {
  test(`textos, ${idioma}: enunciados y feedback limpios; el alt no contiene la ecuación`, () => {
    for (const [g, e, f] of [[L.generar1, 1, enunciado1], [L.generar2, 2, enunciado2], [L.generar3, 3, enunciado3], [L.generar4, 4, enunciado4]]) {
      for (const it of generarN(g, 50 + e, 400)) {
        const t = sinHtml(f(it, idioma));
        assert.ok(limpio(t), t);
        if (e >= 2 && it.modo !== 'leer-grafica' && it.modo !== 'grafica' && it.modo !== 'puntos' && it.modo !== 'dibujar') assert.ok(t.includes(L.rectaTxt(it, idioma)), t);
        if (e === 3 && it.modo === 'dibujar') assert.ok(t.includes(L.rectaTxt(it, idioma)) && !figura(it, idioma).alt.includes('y ='));
      }
    }
    assert.ok(feedback('m = 1', '<p>fin</p>', ctx(idioma), 'signo-cambiado').includes('fin'));
  });
}

test('reserva: nada reservado sale y los casos de hoja no están en el generador', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  for (const [g, e] of [[L.generar1, 1], [L.generar2, 2], [L.generar3, 3], [L.generar4, 4]]) {
    for (const it of generarN(g, 61, 500)) assert.equal(L.esReservado(e, it), false);
  }
  assert.ok(L.huellaDe(2, L.generar2(crearRng(62))));
  const it4 = L.generar4(crearRng(63)), clave = L.clave4(it4);
  CASOS_HOJA.push({ ejercicio: 4, clave });
  try { assert.equal(L.esReservado(4, it4), true); } finally { CASOS_HOJA.pop(); }
});

test('datos de TX: cuatro ejercicios con nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
  assert.equal(ERRORES_CON_PISTA.length, 13);
  for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
});
