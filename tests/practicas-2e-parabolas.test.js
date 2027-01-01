// Práctica de 2.º «Parábolas» (ficha 61 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por ejercicio,
// semillas fijas) con un segundo camino independiente (números normales en vez de fracciones exactas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/graficas.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-parabolas/reserva.js';
import * as L from '../practicas/2e-parabolas/logica.js';
import {
  TX, figura, figuraOpcion, puntosDeSolucion, enunciado1, enunciado2, enunciado3, enunciado4, feedback, pistaDe,
  ERRORES_CON_PISTA, ETIQUETAS3, ETIQUETAS4, situacion,
} from '../practicas/2e-parabolas/textos.js';

const N = 3000;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const v = f => G.exacto(f).valor();
const cerca = (a, b) => Math.abs(a - b) < 1e-9;
const y2 = (o, x) => o.a * x * x + o.b * x + o.c;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Segundo camino: vértice y cruces de la cuadrícula con números normales. */
const verticeDe = o => { const h = -o.b / (2 * o.a); return [h, y2(o, h)]; };
const crucesParabola = o => { let c = 0; for (let x = -6; x <= 6; x++) if (Math.abs(y2(o, x)) <= 6) c++; return c; };
const tipoPorNumeros = f => {
  if (f.tipo === 'parabola') return 'cuadratica';
  if (f.tipo === 'inversa') return 'inversa';
  return cerca(v(f.n), 0) ? 'directa' : 'afin';
};

test('ej. 1: el valor de y sale por otro camino, los errores con valor se reconocen y la mezcla de modos es pareja', () => {
  const items = generarN(L.generar1, 11);
  const modos = { valor: 0, grafica: 0, dibujar: 0 };
  const vistos = new Set();
  for (const it of items) {
    modos[it.modo]++;
    assert.ok(Math.abs(it.a) <= 2 && it.a !== 0);
    if (it.modo === 'valor') {
      assert.ok(it.x !== 0 && Math.abs(it.x) <= 3);
      assert.ok(cerca(it.resp, it.a * it.x ** 2 + it.b * it.x + it.c));
      assert.equal(L.error1Valor(it, it.resp), null);
      const es = L.errores1Valor(it);
      assert.equal(new Set(es.map(e => e.valor)).size, es.length);
      for (const e of es) { assert.ok(!cerca(e.valor, it.resp)); assert.equal(L.error1Valor(it, e.valor), e.id); vistos.add(e.id); }
      assert.equal(L.error1Valor(it, 12345), 'otro-error');
    } else {
      assert.ok(crucesParabola(it) >= 3);
      assert.ok(cerca(verticeDe(it)[0], it.h) && cerca(verticeDe(it)[1], it.k));
      assert.ok(Math.abs(it.h) <= 3 && Math.abs(it.k) <= 4);
    }
    if (it.modo === 'grafica') {
      assert.equal(it.opciones.length, 4);
      assert.equal(new Set(it.opciones.map(o => `${o.a}/${o.h}/${o.k}`)).size, 4);
      it.opciones.forEach((o, i) => {
        assert.ok(cerca(verticeDe(o)[0], o.h) && cerca(verticeDe(o)[1], o.k));
        const igualQueLaBuena = o.a === it.a && o.h === it.h && o.k === it.k;
        assert.equal(igualQueLaBuena, i === it.correcta);
        const e = L.error1Opcion(it, i);
        if (i === it.correcta) assert.equal(e, null); else { assert.ok(['abre-al-reves', 'no-mira-lo-ancha', 'vertice-signo', 'vertice-arriba-abajo'].includes(e)); vistos.add(e); }
      });
    }
    if (it.modo === 'dibujar') {
      const pts = puntosDeSolucion(it);
      assert.equal(pts.length, 3);
      assert.equal(L.error1Dibujar(it, pts), null);
      assert.ok(pts.every(p => cerca(y2(it, p[0]), p[1]) && Math.abs(p[1]) <= 6));
      assert.equal(L.error1Dibujar(it, [pts[0], pts[0], pts[1]]), 'otro-error');
      assert.equal(L.error1Dibujar(it, [[0, 0], [1, 1], [2, 2]]), 'otro-error');
    }
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.25, JSON.stringify(modos));
  for (const id of ['cuadrado-del-negativo', 'cuadrado-por-doble', 'coeficiente-dentro', 'abre-al-reves', 'no-mira-lo-ancha', 'vertice-signo', 'vertice-arriba-abajo']) assert.ok(vistos.has(id), id);
  variedad(items, L.clave1, 500);
});

test('ej. 1: dibujar la parábola abierta al revés se reconoce, y las figuras no dan la solución', () => {
  for (const it of generarN(L.generar1, 12, 300)) {
    if (it.modo === 'dibujar') {
      const espejo = { a: -it.a, b: -it.b, c: -it.c };
      const pts = [-1, 0, 1].map(x => [x, y2(espejo, x)]);
      assert.equal(L.error1Dibujar(it, pts), 'abre-al-reves');
    }
    for (const idioma of ['es', 'en']) {
      if (it.modo === 'grafica') it.opciones.forEach((o, i) => { const f = figuraOpcion(it, i, idioma); assert.ok(f.svg.startsWith('<svg') && /Gr[aá]ph|Gráfica/.test(f.alt) && !/y =/.test(f.alt)); });
      if (it.modo === 'dibujar') { const f = figura(it, idioma); assert.ok(f.svg.startsWith('<svg') && !/y =/.test(f.alt)); }
      assert.ok(limpio(sinHtml(enunciado1(it, idioma))));
    }
  }
});

test('ej. 2: vértice, eje y extremo salen por otro camino y los errores con nombre se reconocen', () => {
  const items = generarN(L.generar2, 21);
  const modos = Object.fromEntries(L.MODOS2.map(m => [m, 0]));
  const vistos = new Set();
  for (const it of items) {
    modos[it.modo]++;
    const [h, k] = verticeDe(it);
    assert.ok(cerca(h, it.h) && cerca(k, it.k) && Number.isInteger(h) && Number.isInteger(k));
    assert.ok(Math.abs(h) <= 6 && Math.abs(k) <= 6 && crucesParabola(it) >= 3);
    if (['vertice-expr', 'eje', 'extremo-expr'].includes(it.modo)) assert.ok(it.h !== 0);
    if (it.modo.startsWith('vertice')) {
      assert.deepEqual(it.resp, [it.h, it.k]);
      assert.equal(L.error2(it, [G.exacto(h), G.exacto(k)]), null);
      const es = L.errores2Vertice(it);
      const esperado = { 'vertice-signo': [-h, y2(it, -h)], 'vertice-sin-el-2': [2 * h, y2(it, 2 * h)], 'coordenadas-al-reves': [k, h], 'y-del-origen': [h, it.c], 'signo-de-x': [-h, k], 'signo-de-y': [h, -k] };
      for (const e of es) {
        assert.deepEqual(e.valor, esperado[e.id]);
        assert.ok(!(cerca(e.valor[0], h) && cerca(e.valor[1], k)));
        assert.equal(L.error2(it, e.valor.map(z => G.exacto(z))), e.id);
        vistos.add(e.id);
      }
      assert.equal(L.error2(it, [G.exacto(99), G.exacto(99)]), 'otro-error');
    } else if (it.modo === 'eje') {
      assert.equal(L.error2(it, G.exacto(h)), null);
      const esperadoEje = { 'vertice-signo': -h, 'vertice-sin-el-2': 2 * h, 'eje-con-la-y': k };
      for (const e of L.errores2Eje(it)) { assert.ok(cerca(e.valor, esperadoEje[e.id])); assert.ok(!cerca(e.valor, h)); assert.equal(L.error2(it, G.exacto(e.valor)), e.id); vistos.add(e.id); }
    } else {
      assert.equal(it.resp, it.a > 0 ? 'minimo' : 'maximo');
      assert.equal(L.error2(it, it.resp), null);
      assert.equal(L.error2(it, it.resp === 'maximo' ? 'minimo' : 'maximo'), 'maximo-por-minimo');
      vistos.add('maximo-por-minimo');
    }
  }
  for (const k of Object.values(modos)) assert.ok(k > N * 0.12, JSON.stringify(modos));
  for (const id of L.ERRORES2) assert.ok(vistos.has(id), id);
  variedad(items, L.clave2, 150);
});

test('ej. 2: la figura y el alt no dan la solución', () => {
  for (const it of generarN(L.generar2, 23, 300).filter(x => x.modo.endsWith('grafica'))) {
    for (const idioma of ['es', 'en']) {
      const f = figura(it, idioma);
      assert.ok(f.svg.startsWith('<svg') && limpio(f.alt) && !/y =/.test(f.alt) && !f.alt.includes(L.par([it.h, it.k], idioma)));
    }
  }
  for (const it of generarN(L.generar2, 24, 300)) for (const idioma of ['es', 'en']) assert.ok(limpio(sinHtml(enunciado2(it, idioma))));
});

test('ej. 3: el tipo sale de la función por otro camino, hay de los cuatro y son legibles', () => {
  const items = generarN(L.generar3, 31);
  const tipos = { directa: 0, afin: 0, cuadratica: 0, inversa: 0 };
  const modos = { expresion: 0, grafica: 0 };
  const vistos = new Set();
  for (const it of items) {
    tipos[it.tipo]++; modos[it.modo]++;
    assert.equal(tipoPorNumeros(it.f), it.tipo);
    assert.equal(L.tipoDe(it), it.tipo);
    if (it.tipo === 'cuadratica') assert.ok(crucesParabola({ a: v(it.f.a), b: v(it.f.b), c: v(it.f.c) }) >= 3);
    if (it.tipo === 'afin') { assert.ok(Math.abs(v(it.f.n)) <= 5 && L.puntosRedRecta(it.f.m, it.f.n).length >= 3); }
    if (it.tipo === 'directa') assert.ok(L.puntosRedRecta(it.f.m, 0).length >= 3);
    assert.equal(L.error3(it, it.tipo), null);
    for (const t of L.TIPOS3) if (t !== it.tipo) { const e = L.error3(it, t); assert.ok(L.ERRORES3.includes(e), e); vistos.add(e); }
  }
  for (const k of [...Object.values(tipos), ...Object.values(modos)]) assert.ok(k > N * 0.2, JSON.stringify({ tipos, modos }));
  for (const id of L.ERRORES3) assert.ok(vistos.has(id), id);
  variedad(items, L.clave3, 100);
});

test('ej. 3: «lineal» y «afín» no se ofrecen juntos, cada etiqueta lleva su forma, y están x/2 y 2/x', () => {
  for (const idioma of ['es', 'en']) {
    const etiquetas = L.TIPOS3.map(t => ETIQUETAS3[t][idioma]);
    assert.ok(etiquetas.every(e => /y = /.test(e)));
    assert.ok(!(etiquetas.some(e => /^Lineal|^Linear \(y = mx\)/.test(e)) && etiquetas.some(e => /^Afín/.test(e))));
    assert.equal(new Set(etiquetas).size, 4);
  }
  const txts = new Set(generarN(L.generar3, 32).map(it => G.funcionATexto(it.f, 'es')));
  assert.ok([...txts].some(t => /\/x$/.test(t)) && [...txts].some(t => /x\/2$/.test(t)), [...txts].slice(0, 20).join(' | '));
  for (const it of generarN(L.generar3, 33, 300)) for (const idioma of ['es', 'en']) {
    assert.ok(limpio(sinHtml(enunciado3(it, idioma))));
    if (it.modo === 'grafica') { const f = figura(it, idioma); assert.ok(f.svg.startsWith('<svg') && !/y =/.test(f.alt)); }
  }
});

test('ej. 4: el tipo sale de las diferencias (otro camino), cada contexto está en su cota y hay mezcla', () => {
  const items = generarN(L.generar4, 41);
  const tipos = { lineal: 0, cuadratica: 0 };
  const porCtx = {};
  const vistos = new Set();
  for (const it of items) {
    tipos[it.tipo]++; porCtx[it.ctx] = (porCtx[it.ctx] ?? 0) + 1;
    assert.equal(L.CONTEXTOS4[it.ctx].tipo, it.tipo);
    assert.ok(L.dentroDeCota4(it), `${it.ctx}: ${JSON.stringify(it.datos)}`);
    assert.equal(L.tipoDeTabla(it.datos.ys), it.tipo);
    const d1 = it.datos.ys.slice(1).map((y, i) => y - it.datos.ys[i]);
    if (it.tipo === 'lineal') assert.ok(d1.every(d => d === d1[0]) && d1[0] > 0); else assert.ok(!d1.every(d => d === d1[0]) && d1.every((d, i) => i === 0 || d > d1[i - 1]));
    if (!L.CONTEXTOS4[it.ctx].claro) assert.equal(it.modo, 'tabla');
    assert.ok(it.datos.ys.every(y => Number.isInteger(y) && y > 0 || y === 0));
    assert.equal(L.error4(it, it.tipo), null);
    const otro = it.tipo === 'lineal' ? 'cuadratica' : 'lineal';
    const e = L.error4(it, otro);
    assert.equal(e, it.tipo === 'lineal' ? 'cuadratica-por-lineal' : 'lineal-por-cuadratica');
    vistos.add(e);
  }
  assert.ok(tipos.lineal > N * 0.4 && tipos.cuadratica > N * 0.4, JSON.stringify(tipos));
  for (const id of Object.keys(L.CONTEXTOS4)) assert.ok(porCtx[id] > N * 0.04, `${id}: ${porCtx[id]}`);
  assert.equal(vistos.size, 2);
  variedad(items, L.clave4, 100);
});

test('ej. 4: los números de cada contexto son creíbles (cotas escritas) y los textos salen limpios', () => {
  const c = it => it.datos;
  for (const it of generarN(L.generar4, 42)) {
    const d = c(it);
    const max = Math.max(...d.ys);
    const cotaMax = { tarifa: 300, taxi: 1600, valla: 520, bici: 80, suelo: 3240, hoja: 81, caida: 125, fichas: 64 }[it.ctx];
    assert.ok(max <= cotaMax, `${it.ctx} ${max}`);
    if (it.ctx === 'bici') assert.ok(d.v >= 10 && d.v <= 20);
    if (it.ctx === 'caida') assert.ok(d.xs[3] <= 5);
    if (it.ctx === 'tarifa') assert.ok(d.ys[0] >= 25 && d.ys[3] <= 300);
  }
  for (const it of generarN(L.generar4, 43, 600)) for (const idioma of ['es', 'en']) {
    assert.ok(limpio(sinHtml(enunciado4(it, idioma))), enunciado4(it, idioma));
    assert.ok(limpio(situacion(it, idioma)), situacion(it, idioma));
    assert.ok(!/[{}]/.test(enunciado4(it, idioma)));
  }
  for (const idioma of ['es', 'en']) assert.ok(L.TIPOS3.length === 4 && ETIQUETAS4.lineal[idioma] !== ETIQUETAS4.cuadratica[idioma]);
});

test('los casos reservados no salen nunca', () => {
  const por = [null, L.generar1, L.generar2, L.generar3, L.generar4];
  for (let e = 1; e <= 4; e++) {
    const rng = crearRng(50 + e);
    for (let i = 0; i < 300; i++) assert.ok(!L.esReservado(e, por[e](rng)));
  }
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const it = generarN(L.generar4, 51, 1)[0];
  assert.equal(L.huellaDe(4, it), L.huellaDe(4, { ...it }));
});

test('los errores tienen nombre y pista en los dos idiomas y ids válidos', () => {
  const ids = [...L.ERRORES1, ...L.ERRORES2, ...L.ERRORES3, ...L.ERRORES4];
  assert.deepEqual([...new Set(ids)].sort(), [...ERRORES_CON_PISTA].sort());
  for (const id of ids) {
    assert.ok(errorValido(id), id);
    const n = L.nombreError(id);
    assert.ok(n?.es && n?.en, `sin nombre: ${id}`);
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), `sin pista: ${id}`);
  }
  for (const idioma of ['es', 'en']) {
    const f = feedback('x', '<p>e</p>', ctx(idioma), 'abre-al-reves');
    assert.ok(limpio(f) && f.includes(pistaDe('abre-al-reves')[idioma]));
  }
});

test('los textos de la práctica están en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en && limpio(TX[k].introduccion.es));
  for (const k of Object.keys(TX.comunes)) assert.ok(TX.comunes[k].es && TX.comunes[k].en, k);
  assert.deepEqual(L.leerValor('x = −2,5'), { ok: true, valor: L.leerValor('−2,5').valor });
  assert.equal(L.leerVertice('(2, −3)').ok, true);
  assert.equal(L.leerVertice('dos').ok, false);
});
