// Práctica de 2.º «Sistemas gráficos» (ficha 32 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (sustituir en la ecuación / en las rectas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-sistema-grafico/reserva.js';
import * as L from '../practicas/2e-sistema-grafico/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-sistema-grafico/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');

/** Segundo camino: ¿cumple (x, y) la ecuación a·x + b·y = c? */
const vale = (a, b, c, x, y) => a * x + b * y === c;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la recta y la tabla cumplen la ecuación (segundo camino) y están dentro de las cotas', () => {
  const variantes = { recta: 0, tabla: 0 };
  for (const it of generarN(L.generar1, 11)) {
    variantes[it.variante]++;
    assert.ok(Math.abs(it.a) <= L.COTAS.coeficiente && Math.abs(it.b) <= L.COTAS.coeficiente && it.a !== 0 && it.b !== 0);
    assert.ok(Math.abs(it.c) <= 40, JSON.stringify(it));
    if (it.variante === 'recta') {
      const pts = L.solucion1Recta(it);
      assert.ok(pts.length >= 3, JSON.stringify(it));
      for (const [x, y] of pts) {
        assert.ok(vale(it.a, it.b, it.c, x, y));
        assert.ok(Math.abs(x) <= L.COTAS.plano && Math.abs(y) <= L.COTAS.plano);
      }
      // nada fuera de la lista vale: se recorre todo el plano
      let n = 0;
      for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (vale(it.a, it.b, it.c, x, y)) n++;
      assert.equal(n, pts.length);
    } else {
      const x = it.xs[it.hueco];
      assert.ok(vale(it.a, it.b, it.c, x, it.solucion), JSON.stringify(it));
      assert.ok(!vale(it.a, it.b, it.c, x, it.solucion + 1));
      assert.ok(Math.abs(it.solucion) <= L.COTAS.tabla);
      assert.equal(it.xs.length, 4);
    }
  }
  assert.ok(variantes.recta > 1000 && variantes.tabla > 1000, JSON.stringify(variantes));
});

test('ej. 1: errores de la tabla con nombre, distintos de la buena y entre sí; cada uno da otro valor', () => {
  for (const it of generarN(L.generar1, 12, 1500).filter(i => i.variante === 'tabla')) {
    const lista = L.errores1Tabla(it);
    assert.ok(lista.length >= 2, JSON.stringify(it));
    assert.equal(new Set(lista.map(e => e.valor)).size, lista.length);
    assert.equal(new Set(lista.map(e => e.id)).size, lista.length);
    for (const e of lista) {
      assert.notEqual(e.valor, it.solucion);
      assert.ok(Number.isInteger(e.valor));
      assert.ok(errorValido(e.id) && L.nombreError(e.id)?.es && L.nombreError(e.id)?.en, e.id);
      assert.ok(ERRORES_CON_PISTA.includes(e.id) && pistaDe(e.id));
      assert.equal(L.error1Tabla(it, e.valor), e.id);
    }
    assert.equal(L.error1Tabla(it, it.solucion), null);
  }
});

test('ej. 1: error1Recta acepta cualquier pareja de puntos distintos de la recta y nombra los fallos', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 13, 1500).filter(i => i.variante === 'recta')) {
    const pts = L.solucion1Recta(it);
    assert.equal(L.error1Recta(it, [pts[0], pts[1]]), null);
    assert.equal(L.error1Recta(it, [pts[pts.length - 1], pts[0]]), null);
    assert.notEqual(L.error1Recta(it, [pts[0], pts[0]]), null, 'el mismo punto dos veces');
    const fuera = [];
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (!vale(it.a, it.b, it.c, x, y)) fuera.push([x, y]);
    const e1 = L.error1Recta(it, [pts[0], fuera[0]]);
    assert.equal(e1, 'un-punto-fuera');
    for (const [p, q] of [[fuera[1], fuera[fuera.length - 1]], [fuera[5], fuera[7]]]) {
      const e = L.error1Recta(it, [p, q]);
      assert.notEqual(e, null);
      assert.ok(e === 'otro-error' || errorValido(e), e);
      vistos.add(e);
    }
    const [x, y] = pts[0], [u, v] = pts[1];
    const e = L.error1Recta(it, [[y, x], [v, u]]);
    if (pts.every(([a, b]) => Math.abs(a) <= 6 && Math.abs(b) <= 6) && !pts.slice(0, 2).every(([a, b]) => vale(it.a, it.b, it.c, a, b) && vale(it.a, it.b, it.c, b, a))) {
      assert.ok(e === 'x-e-y-cambiadas' || e === 'puntos-fuera' || e === 'un-punto-fuera' || e === null, e);
    }
    for (const [p, q] of [[[-x, y], [-u, v]], [[x, -y], [u, -v]]]) {
      const r = L.error1Recta(it, [p, q]);
      assert.ok(r === null || ['signo-de-x', 'signo-de-y', 'puntos-fuera', 'un-punto-fuera', 'x-e-y-cambiadas'].includes(r), r);
    }
  }
  assert.ok(vistos.has('puntos-fuera'));
  for (const id of ['x-e-y-cambiadas', 'signo-de-x', 'signo-de-y', 'un-punto-fuera']) assert.ok(L.nombreError(id), id);
});

test('ej. 1: variedad', () => {
  variedad(generarN(L.generar1, 14), L.clave1, 300);
});

test('ej. 2: el corte está en las dos rectas (segundo camino), es único y está dentro de las cotas', () => {
  for (const it of generarN(L.generar2, 21)) {
    const [x, y] = it.corte;
    assert.ok(Number.isInteger(x) && Number.isInteger(y));
    assert.equal(y, it.m1 * x + it.n1);
    assert.equal(y, it.m2 * x + it.n2);
    assert.notEqual(it.m1, it.m2);
    assert.notEqual(it.n1, it.n2);
    assert.ok(Math.abs(x) <= L.COTAS.corte && Math.abs(y) <= L.COTAS.corte);
    assert.ok(Math.abs(it.m1) <= L.COTAS.pendiente && Math.abs(it.m2) <= L.COTAS.pendiente && it.m1 !== 0 && it.m2 !== 0);
    // el único punto común: se recorre el plano ampliado
    let n = 0;
    for (let a = -12; a <= 12; a++) for (let b = -40; b <= 40; b++) if (b === it.m1 * a + it.n1 && b === it.m2 * a + it.n2) n++;
    assert.equal(n, 1);
    assert.deepEqual(L.corte2(it), it.corte);
    assert.equal(L.error2(it, it.corte), null);
  }
});

test('ej. 2: cada punto tocado da un error con nombre o null; solo el corte es acierto', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22, 1500)) {
    for (let x = -6; x <= 6; x++) {
      for (let y = -6; y <= 6; y++) {
        const e = L.error2(it, [x, y]);
        const es = x === it.corte[0] && y === it.corte[1];
        assert.equal(e === null, es);
        if (e !== null) { assert.ok(errorValido(e) && L.nombreError(e) && pistaDe(e), e); vistos.add(e); }
      }
    }
  }
  for (const id of L.ERRORES2) assert.ok(vistos.has(id), `no sale ${id}`);
});

test('ej. 2: variedad', () => { variedad(generarN(L.generar2, 23), L.clave2, 200); });

test('ej. 3: el tipo se comprueba por un segundo camino (pendientes / resto de restar)', () => {
  const tipos = { una: 0, ninguna: 0, infinitas: 0 };
  const variantes = { grafica: 0, ecuaciones: 0 };
  for (const it of generarN(L.generar3, 31)) {
    tipos[it.tipo]++; variantes[it.variante]++;
    assert.equal(L.correcta3(it), it.tipo);
    assert.equal(L.solucionesDe(it), it.tipo);
    if (it.variante === 'grafica') {
      const tipo = it.m1 !== it.m2 ? 'una' : it.n1 === it.n2 ? 'infinitas' : 'ninguna';
      assert.equal(tipo, it.tipo);
      if (tipo === 'una') assert.ok(Math.abs((it.n2 - it.n1) / (it.m1 - it.m2)) <= L.COTAS.corte);
      if (tipo === 'ninguna') assert.ok(Math.abs(it.n2 - it.n1) >= 2);
      assert.ok(Math.abs(it.m1) <= 2 && Math.abs(it.n1) <= 5 && Math.abs(it.n2) <= 5);
    } else {
      const [a, b, c] = it.e1, [d, e, f] = it.e2;
      assert.ok(Math.abs(a) <= L.COTAS.coeficiente && Math.abs(b) <= L.COTAS.coeficiente);
      const det = a * e - b * d;
      const tipo = det !== 0 ? 'una' : (a * f - c * d === 0 && b * f - c * e === 0) ? 'infinitas' : 'ninguna';
      assert.equal(tipo, it.tipo, JSON.stringify(it));
      assert.equal(L.restoTexto3(it) === '0 = 0', tipo === 'infinitas');
      assert.equal(/^0 = −?\d+$/.test(L.restoTexto3(it)) && L.restoTexto3(it) !== '0 = 0', tipo === 'ninguna');
      assert.ok(Math.abs(c) <= 40 && Math.abs(f) <= 160);
    }
  }
  for (const t of Object.values(tipos)) assert.ok(t > 600, JSON.stringify(tipos));
  assert.ok(variantes.grafica > 1000 && variantes.ecuaciones > 1000);
});

test('ej. 3: cada opción equivocada da su error con nombre; la buena, ninguno', () => {
  for (const it of generarN(L.generar3, 32, 1500)) {
    const malos = L.TIPOS3.filter(t => t !== it.tipo);
    assert.equal(malos.length, 2);
    for (const t of malos) {
      const e = L.error3(it, t);
      assert.ok(errorValido(e) && L.nombreError(e) && pistaDe(e), e);
      const esperado = it.tipo === 'una' ? 'no-ve-el-corte' : t === 'una' ? 'siempre-se-cortan' : 'paralelas-por-coincidentes';
      assert.equal(e, esperado);
    }
  }
});

test('ej. 3: variedad', () => { variedad(generarN(L.generar3, 33), L.clave3, 150); });

test('los textos del alumno salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, sem] of [[L.generar1, enunciado1, explica1, 41], [L.generar2, enunciado2, explica2, 42], [L.generar3, enunciado3, explica3, 43]]) {
      for (const it of generarN(gen, sem, 600)) {
        for (const t of [en(it, idioma), ex(it, c)]) assert.ok(limpio(t), t);
      }
    }
    for (const id of ERRORES_CON_PISTA) {
      assert.ok(limpio(feedback('x', '', c, id)) && pistaDe(id)[idioma]);
      assert.ok(limpio(L.nombreError(id)[idioma]));
    }
    assert.ok(TX.comunes.no_se_hacerlo[idioma]);
    for (const k of ['ej1', 'ej2', 'ej3']) assert.ok(limpio(TX[k].introduccion[idioma]));
  }
});

test('las figuras salen de la pieza común y su texto alternativo no da la respuesta', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 51, 300)) {
      const f = L.figura1(it, idioma);
      assert.ok(/<svg/.test(f.svg) && f.alt);
    }
    for (const it of generarN(L.generar2, 52, 500)) {
      const f = L.figura2(it, idioma);
      assert.ok(/<svg/.test(f.svg) && f.alt && limpio(f.alt));
      for (const i of IDIOMAS) assert.ok(!f.alt.includes(`(${L.numeroTexto(it.corte[0])}, ${L.numeroTexto(it.corte[1])})`), f.alt);
    }
    for (const it of generarN(L.generar3, 53, 500).filter(i => i.variante === 'grafica')) {
      const f = L.figura3(it, idioma);
      assert.ok(/<svg/.test(f.svg) && f.alt && limpio(f.alt));
      assert.ok(!/paralel|parallel|coincid|misma|same|cruz|cross|infinit|ninguna|none|una solución|one solution/i.test(f.alt), f.alt);
    }
  }
});

test('los enunciados no dan la solución', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generar1, 61, 500).filter(i => i.variante === 'tabla')) {
      const t = sinHtml(enunciado1(it, idioma).replace(/<p class="ecuacion">.*?<\/p>/, ''));
      assert.ok(!new RegExp(`y = ${L.numeroTexto(it.solucion)}(?!\\d)`).test(t), t);
    }
    for (const it of generarN(L.generar2, 62, 500)) {
      const t = sinHtml(enunciado2(it, idioma));
      assert.ok(!t.includes(`(${L.numeroTexto(it.corte[0])}, ${L.numeroTexto(it.corte[1])})`), t);
    }
    for (const it of generarN(L.generar3, 63, 500)) {
      const t = enunciado3(it, idioma);
      assert.ok(!/<strong>(una|ninguna|infinitas|one|no|infinitely)/i.test(t), t);
    }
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
