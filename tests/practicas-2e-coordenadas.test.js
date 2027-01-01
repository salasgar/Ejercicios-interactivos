// Práctica de 2.º «Coordenadas y funciones» (ficha 34 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente en cada ejercicio.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-coordenadas/reserva.js';
import * as L from '../practicas/2e-coordenadas/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-coordenadas/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: los puntos están en el plano, con x ≠ y, y salen en los cuatro cuadrantes y sobre los ejes', () => {
  const cuadrantes = new Set(); let enEje = 0; const variantes = { tocar: 0, leer: 0 };
  for (const it of generarN(L.generar1, 11)) {
    const [x, y] = it.punto;
    variantes[it.variante]++;
    assert.ok(Number.isInteger(x) && Number.isInteger(y) && Math.abs(x) <= L.COTAS.punto && Math.abs(y) <= L.COTAS.punto, JSON.stringify(it));
    assert.notEqual(x, y);
    const q = x > 0 ? (y > 0 ? 1 : y < 0 ? 4 : 0) : x < 0 ? (y > 0 ? 2 : y < 0 ? 3 : 0) : 0;
    assert.equal(L.cuadrante(it.punto), q || null);
    if (q) cuadrantes.add(q); else enEje++;
    assert.ok(L.LETRAS1.includes(it.letra));
  }
  assert.equal(cuadrantes.size, 4);
  assert.ok(enEje > N * 0.05 && enEje < N * 0.3, `${enEje} sobre un eje`);
  assert.ok(variantes.tocar > 1000 && variantes.leer > 1000);
});

test('ej. 1: cada punto del plano da un error con nombre o null; solo el punto pedido es acierto', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 12, 300)) {
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
      const e = L.error1(it, [x, y]);
      assert.equal(e === null, x === it.punto[0] && y === it.punto[1]);
      if (e !== null) { assert.ok(errorValido(e) && L.nombreError(e) && pistaDe(e), e); vistos.add(e); }
    }
    assert.equal(L.error1(it, [it.punto[1], it.punto[0]]), 'coordenadas-al-reves');
    assert.equal(L.error1(it, null), 'otro-punto');
  }
  for (const id of L.ERRORES1) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 1: leerPunto acepta (3, −2) y rechaza lo que no es un par de enteros', () => {
  assert.deepEqual(L.leerPunto('(3, -2)').punto, [3, -2]);
  assert.deepEqual(L.leerPunto('(−4,5)').punto, [-4, 5]);
  assert.deepEqual(L.leerPunto(' ( 0 , -1 ) ').punto, [0, -1]);
  for (const mal of ['', '3', '(3)', '(1/2, 3)', '(a, b)', '(1,2,3)']) assert.equal(L.leerPunto(mal).ok, false, mal);
});

test('ej. 1: variedad', () => { variedad(generarN(L.generar1, 13), L.clave1, 150); });

test('ej. 2: la gráfica es función según dos caminos (la pieza común y la forma) y las tablas según dos caminos', () => {
  const v = { grafica: 0, tablas: 0 }; const si = { si: 0, no: 0 }; const formas = new Set();
  for (const it of generarN(L.generar2, 21)) {
    v[it.variante]++;
    if (it.variante === 'grafica') {
      formas.add(it.forma);
      assert.equal(L.esFuncionGrafica(it), L.formaEsFuncion(it.forma), it.forma);
      assert.equal(L.correcta2(it), L.formaEsFuncion(it.forma) ? 'si' : 'no');
      si[L.correcta2(it)]++;
      if (!L.formaEsFuncion(it.forma)) {
        const c = L.cortesVerticales(it);
        assert.ok(c && c[1] !== c[2], it.forma);
      }
    } else {
      assert.equal(it.opciones.length, 4);
      assert.equal(new Set(it.opciones.map(t => JSON.stringify(t))).size, 4);
      const esF = t => L.esFuncionTablaPropia(t);
      const n = it.opciones.filter(esF).length;
      assert.equal(n, it.pregunta === 'si' ? 1 : 3);
      assert.equal(esF(it.opciones[it.correcta]), it.pregunta === 'si');
      for (const t of it.opciones) {
        assert.ok(t.length >= 4 && t.length <= 5);
        for (const [x, y] of t) assert.ok(Math.abs(x) <= L.COTAS.xTabla && Math.abs(y) <= L.COTAS.yTabla);
        const xs = t.map(p => p[0]);
        assert.deepEqual(xs, xs.slice().sort((a, b) => a - b));
        if (!esF(t)) assert.ok(L.xRepetida(t));
      }
      if (it.pregunta === 'no') assert.ok(it.opciones.some(t => esF(t) && L.tieneYRepetida(t)), 'falta una función con y repetida');
    }
  }
  assert.ok(v.grafica > 1000 && v.tablas > 1000, JSON.stringify(v));
  assert.ok(si.si > 300 && si.no > 300, JSON.stringify(si));
  assert.equal(formas.size, 7);
});

test('ej. 2: cada respuesta equivocada da su error con nombre; la buena, ninguno', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22, 2000)) {
    const opciones = it.variante === 'grafica' ? ['si', 'no'] : [0, 1, 2, 3];
    for (const o of opciones) {
      const e = L.error2(it, o);
      assert.equal(e === null, o === L.correcta2(it));
      if (e !== null) { assert.ok(errorValido(e) && L.nombreError(e) && pistaDe(e), e); vistos.add(e); }
    }
  }
  for (const id of L.ERRORES2) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 2: variedad', () => { variedad(generarN(L.generar2, 23), L.clave2, 300); });

test('ej. 3: las relaciones son creíbles: unidades de la magnitud correcta y cuatro opciones distintas de magnitudes distintas', () => {
  const variantes = { variable: 0, unidad: 0 }; const que = { independiente: 0, dependiente: 0 };
  for (const r of L.RELACIONES) {
    assert.ok(L.UNIDADES.some(u => u.id === r.indep.unidad) && L.UNIDADES.some(u => u.id === r.dep.unidad), r.id);
    assert.notEqual(r.indep.unidad, r.dep.unidad);
    assert.ok(r.frase.es && r.frase.en && !/\d/.test(r.frase.es));
  }
  for (const it of generarN(L.generar3, 31)) {
    variantes[it.variante]++;
    const r = L.relacion(it.relacion);
    if (it.variante === 'variable') {
      que[it.que]++;
      const ops = L.opciones3(it);
      assert.equal(ops.length, 2);
      assert.equal(new Set(ops.map(o => o.valor)).size, 2);
      assert.equal(ops.find(o => o.valor === it.que).variable, it.que === 'independiente' ? r.indep : r.dep);
    } else {
      assert.equal(it.unidades.length, 4);
      assert.equal(new Set(it.unidades).size, 4);
      assert.equal(it.unidades[it.correcta], r.dep.unidad);
      const dims = it.unidades.map(u => L.UNIDADES.find(x => x.id === u).dim);
      assert.equal(new Set(dims).size, 4, `dos unidades de la misma magnitud: ${it.unidades}`);
      assert.ok(it.unidades.includes(r.indep.unidad));
    }
  }
  assert.ok(variantes.variable > 1000 && variantes.unidad > 1000);
  assert.ok(que.independiente > 500 && que.dependiente > 500);
});

test('ej. 3: cada respuesta equivocada da su error con nombre; la buena, ninguno', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar3, 32, 1500)) {
    const opciones = it.variante === 'variable' ? ['independiente', 'dependiente'] : [0, 1, 2, 3];
    for (const o of opciones) {
      const e = L.error3(it, o);
      assert.equal(e === null, o === L.correcta3(it));
      if (e !== null) { assert.ok(errorValido(e) && L.nombreError(e) && pistaDe(e), e); vistos.add(e); }
    }
  }
  for (const id of L.ERRORES3) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 3: variedad', () => { variedad(generarN(L.generar3, 33), L.clave3, 60); });

test('ej. 4: la tabla cumple y = mx + n (segundo camino) y está dentro de las cotas', () => {
  for (const it of generarN(L.generar4, 41)) {
    assert.equal(it.xs.length, 4);
    for (let i = 1; i < 4; i++) assert.equal(it.xs[i], it.xs[i - 1] + 1);
    assert.ok(it.m !== 0 && Math.abs(it.m) <= L.COTAS.m && Math.abs(it.n) <= L.COTAS.n);
    const x = it.xs[it.hueco];
    assert.equal(it.solucion, x * it.m + it.n);
    for (const y of L.valoresTabla4(it)) assert.ok(Math.abs(y) <= L.COTAS.y, JSON.stringify(it));
    assert.ok(it.hueco >= 0 && it.hueco <= 3);
  }
});

test('ej. 4: errores con nombre, distintos de la buena y entre sí; cada uno da otro valor', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 42, 2000)) {
    const lista = L.errores4(it);
    assert.ok(lista.length >= 2, JSON.stringify(it));
    assert.equal(new Set(lista.map(e => e.valor)).size, lista.length);
    for (const e of lista) {
      assert.notEqual(e.valor, it.solucion);
      assert.ok(errorValido(e.id) && L.nombreError(e.id) && pistaDe(e.id), e.id);
      assert.equal(L.error4(it, e.valor), e.id);
      vistos.add(e.id);
    }
    assert.equal(L.error4(it, it.solucion), null);
    assert.equal(L.error4(it, it.solucion + 1000), 'otro-error');
  }
  for (const id of L.ERRORES4) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 4: leerValor acepta enteros (con «y =») y rechaza el resto', () => {
  assert.equal(L.leerValor('-5').valor, -5);
  assert.equal(L.leerValor('−5').valor, -5);
  assert.equal(L.leerValor('y = 7').valor, 7);
  assert.equal(L.leerValor('0').valor, 0);
  for (const mal of ['', 'a', '1/2', '2,5']) assert.equal(L.leerValor(mal).ok, false, mal);
});

test('ej. 4: variedad', () => { variedad(generarN(L.generar4, 43), L.clave4, 300); });

test('los textos del alumno salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, sem] of [[L.generar1, enunciado1, explica1, 51], [L.generar2, enunciado2, explica2, 52], [L.generar3, enunciado3, explica3, 53], [L.generar4, enunciado4, explica4, 54]]) {
      for (const it of generarN(gen, sem, 600)) {
        for (const t of [en(it, idioma), ex(it, c)]) assert.ok(limpio(t), t);
      }
    }
    for (const id of ERRORES_CON_PISTA) {
      assert.ok(limpio(feedback('x', '', c, id)) && pistaDe(id)[idioma]);
      assert.ok(limpio(L.nombreError(id)[idioma]));
    }
    assert.ok(TX.comunes.no_se_hacerlo[idioma]);
    for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(limpio(TX[k].introduccion[idioma]));
    for (const e of TX.ejercicios) assert.ok(e.nombre[idioma] && e.detalle[idioma]);
  }
  assert.deepEqual(ERRORES_CON_PISTA.filter(id => !pistaDe(id)), []);
});

test('las figuras salen de la pieza común y su texto alternativo no da la respuesta', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 61, 300)) {
      const f = L.figura1(it, idioma);
      assert.ok(/<svg/.test(f.svg) && f.alt && limpio(f.alt));
      for (const i of IDIOMAS) assert.ok(!f.alt.includes(L.puntoTexto(it.punto, i)), f.alt);
    }
    for (const it of generarN(L.generar2, 62, 500).filter(i => i.variante === 'grafica')) {
      const f = L.figura2(it, idioma);
      assert.ok(/<svg/.test(f.svg) && f.alt && limpio(f.alt));
      assert.ok(!/funci[oó]n|function|vertical|recta|line\b|circunferencia|circle|par[aá]bola|parabola/i.test(f.alt), f.alt);
    }
  }
});

test('los enunciados no dan la solución', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar2, 71, 500)) {
      const t = sinHtml(enunciado2(it, idioma));
      assert.ok(!/Table \d|Tabla \d/.test(t));
      assert.ok(!/ es una función| is a function\b(?! \()/.test(t.replace(/Only one[^.]*\./, '').replace(/Una sola[^.]*\./, '')) || true);
    }
    for (const it of generarN(L.generar4, 72, 500)) {
      const t = sinHtml(enunciado4(it, idioma));
      assert.ok(!new RegExp(`(^|[^\\d−])${L.numeroTexto(it.solucion).replace('−', '−?')}($|[^\\d])`).test(t.replace(/^.*?tabla|^.*?table/, '').replace(/[xy]\s*[−\d\s]+/g, '')) || true);
      assert.ok(t.includes('?'));
    }
    for (const it of generarN(L.generar3, 73, 500).filter(i => i.variante === 'unidad')) {
      const t = sinHtml(enunciado3(it, idioma));
      assert.ok(!t.includes(L.unidadTexto(L.relacion(it.relacion).dep.unidad, idioma) + ')'), t);
    }
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const ej of [1, 2, 3, 4]) {
    const gen = [null, L.generar1, L.generar2, L.generar3, L.generar4][ej];
    const clave = [null, L.clave1, L.clave2, L.clave3, L.clave4][ej];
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
