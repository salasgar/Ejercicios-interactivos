// Práctica de 2.º «Movimientos en el plano» (ficha 64 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente: las funciones de `_comun/graficas.js` (fracciones exactas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as Gr from '../practicas/_comun/graficas.js';
import * as L from '../practicas/2e-movimientos/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-movimientos/reserva.js';
import {
  TX, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5,
  figuraPunto, figura4, figura5, etiquetaOpcion,
} from '../practicas/2e-movimientos/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const num = f => (typeof f === 'number' ? f : f.num / f.den);
const aNum = p => p.map(num);

function variedad(items, clave, minimo, { seguidos: vigilar = true } = {}) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  if (!vigilar) return;
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino de los ej. 1-3: graficas.js con fracciones exactas.
const porGraficas = (mov, p) => {
  if (mov.tipo === 'traslacion') return aNum(Gr.trasladarPunto(p, mov.vector));
  if (mov.tipo === 'simetria') return aNum(Gr.simetrico(p, mov.eje));
  return aNum(Gr.girarEnOrigen(p, mov.angulo, mov.sentido ?? 'antihorario'));
};
const enPlano = p => p.every(c => Math.abs(c) <= L.COTAS.plano);

for (const [ej, gen, semilla, errores, cotaPunto] of [
  [1, L.generar1, 11, L.ERRORES1, L.COTAS.punto1],
  [2, L.generar2, 12, L.ERRORES2, L.COTAS.punto],
  [3, L.generar3, 13, L.ERRORES3, L.COTAS.punto],
]) {
  test(`ej. ${ej}: la imagen sale de graficas.js por otro camino, las equivocaciones con nombre dan otro punto y el ítem es variado`, () => {
    const items = generarN(gen, semilla);
    const variantes = new Set(), movs = new Set();
    for (const it of items) {
      variantes.add(it.variante);
      movs.add(it.mov.tipo === 'traslacion' ? 'T' : it.mov.tipo === 'simetria' ? it.mov.eje : `G${it.mov.angulo}${it.mov.sentido ?? ''}`);
      const ok = L.solucion(it);
      const otro = porGraficas(it.mov, it.punto).map(v => (Object.is(v, -0) ? 0 : v));
      assert.deepEqual(ok, otro, `${JSON.stringify(it)}`);
      assert.ok(enPlano(it.punto) && enPlano(ok), 'dentro del plano');
      for (const c of it.vertices ?? [it.punto]) { assert.ok(c.every(v => Math.abs(v) <= cotaPunto), `cota ${c}`); assert.ok(enPlano(porGraficas(it.mov, c))); }
      assert.equal(L.errorPunto(it, ok), null);
      const cands = L.candidatos(it);
      assert.ok(cands.length >= 2, `pocas equivocaciones: ${JSON.stringify(it)}`);
      const vistos = [ok];
      for (const c of cands) {
        assert.ok(!vistos.some(v => v[0] === c.valor[0] && v[1] === c.valor[1]), 'punto repetido');
        vistos.push(c.valor);
        assert.equal(L.errorPunto(it, c.valor), c.error);
        assert.ok(errores.includes(c.error), c.error);
      }
      assert.equal(L.errorPunto(it, [50, 50]), 'otro-punto');
      if (it.mov.tipo === 'simetria' || it.mov.tipo === 'giro') assert.ok(it.punto[0] !== 0 && it.punto[1] !== 0 && Math.abs(it.punto[0]) !== Math.abs(it.punto[1]));
      if (it.variante === 'teclear') {
        assert.equal(it.vertices.length, 3);
        assert.deepEqual(it.vertices[0], it.punto);
      }
      const alt = figuraPunto(it, 'es').alt + figuraPunto(it, 'en').alt;
      assert.ok(limpio(alt));
    }
    assert.equal(variantes.size, 2);
    assert.equal(movs.size, ej === 1 ? 1 : ej === 2 ? 3 : 3);
    variedad(items, L[`clave${ej}`], 500);
  });
}

test('ej. 1: vector de componentes hasta 3 y no nulo; ej. 3: 90° antihorario, 90° horario y 180° salen los tres', () => {
  for (const it of generarN(L.generar1, 14, 1000)) {
    assert.ok(it.mov.vector.every(c => Math.abs(c) <= L.COTAS.vector1));
    assert.ok(it.mov.vector.some(c => c !== 0));
  }
  const tipos = new Set(generarN(L.generar3, 15, 1000).map(it => `${it.mov.angulo}${it.mov.sentido}`));
  assert.deepEqual([...tipos].sort(), ['180null', '90antihorario', '90horario']);
});

test('lectura de un punto tecleado', () => {
  assert.deepEqual(L.leerPunto('(3, -2)'), { ok: true, punto: [3, -2] });
  assert.deepEqual(L.leerPunto('3, −2'), { ok: true, punto: [3, -2] });
  assert.deepEqual(L.leerPunto('(3; -2)'), { ok: true, punto: [3, -2] });
  assert.deepEqual(L.leerPunto('(0, 4)'), { ok: true, punto: [0, 4] });
  assert.equal(L.leerPunto('(1,5; 2)').ok, false);
  assert.equal(L.leerPunto('3').ok, false);
  assert.equal(L.leerPunto('').ok, false);
  assert.equal(L.leerPunto('abc').ok, false);
});

// Ej. 4: exactamente una de las cuatro opciones lleva la figura a su imagen, comprobado con movimientosQueLlevan.
const CLAVE_DE = d => (d.tipo === 'traslacion' ? `T${d.vector.map(v => num(v)).join(',')}`
  : d.tipo === 'simetria' ? (d.centro === 'origen' ? 'G180' : d.eje === 'x' ? 'SX' : 'SY')
    : d.angulo === 180 ? 'G180' : (d.angulo === 90) === (d.sentido === 'antihorario') ? 'G90A' : 'G90H');

test('ej. 4: una sola opción lleva la figura a su imagen (movimientosQueLlevan), sin descripciones equivalentes', () => {
  const items = generarN(L.generar4, 41);
  const correctas = new Set();
  for (const it of items) {
    assert.equal(it.opciones.length, 4);
    const validas = new Set(Gr.movimientosQueLlevan(it.original, it.imagen).map(CLAVE_DE));
    const claves = it.opciones.map(o => o.clave);
    assert.equal(new Set(claves).size, 4);
    assert.equal(claves.filter(k => validas.has(k)).length, 1, `${JSON.stringify(it)}`);
    assert.equal(claves.findIndex(k => validas.has(k)), it.correcta);
    correctas.add(claves[it.correcta][0] === 'T' ? 'T' : claves[it.correcta]);
    // Las descripciones equivalentes (simetría central, giro de 270°) nunca son opciones aparte.
    for (const k of claves) assert.ok(/^(T-?\d+,-?\d+|SX|SY|G90A|G90H|G180)$/.test(k), k);
    assert.ok(claves.filter(k => k[0] === 'T').length <= 2);
    assert.ok(it.original.every(enPlano) && it.imagen.every(enPlano));
    assert.ok(it.imagen.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y)));
    assert.ok(it.imagen.every((p, i) => { const q = porGraficas(it.mov, it.original[i]); return p[0] === q[0] && p[1] === q[1]; }));
    const [x, y] = it.original[it.vertice];
    if (!it.opciones[it.correcta].clave.startsWith('T')) assert.ok(x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y));
    for (const [i, o] of it.opciones.entries()) {
      assert.equal(L.error4(it, i), i === it.correcta ? null : o.error);
      if (i !== it.correcta) assert.ok(L.ERRORES4.includes(o.error), o.error);
    }
  }
  assert.deepEqual([...correctas].sort(), ['G180', 'G90A', 'G90H', 'SX', 'SY', 'T']);
  variedad(items, L.clave4, 1500);
});

test('ej. 4: las figuras son asimétricas (sin eje ni giro) y el error de cada opción sale del tipo de equivocación', () => {
  const vistas = new Set();
  for (const it of generarN(L.generar4, 42, 1500)) {
    vistas.add(it.figura);
    const f = L.FIGURAS4.find(g => g.id === it.figura);
    assert.ok(f);
    const k = it.opciones[it.correcta].clave;
    for (const o of it.opciones) {
      if (o.clave === k) continue;
      if (k[0] === 'T' && o.clave[0] === 'T') assert.ok(['traslacion-restando', 'vector-cambiado'].includes(o.error));
      if (k === 'SX' && o.clave === 'SY') assert.equal(o.error, 'eje-cambiado');
      if (k === 'SX' && o.clave === 'G180') assert.equal(o.error, 'simetria-de-los-dos');
      if (k === 'G90A' && o.clave === 'G90H') assert.equal(o.error, 'giro-sentido');
      if (k[0] !== 'T' && o.clave[0] === 'T') assert.equal(o.error, 'vector-de-un-vertice');
    }
  }
  assert.ok(vistas.size >= 6, `solo ${vistas.size} figuras`);
});

// Ej. 5: tabla escrita a mano de lo que vale cada figura.
const TABLA5 = { 'regular-3': [3, 3], 'regular-4': [4, 4], 'regular-5': [5, 5], 'regular-6': [6, 6], 'regular-7': [7, 7], 'regular-8': [8, 8],
  cuadrado: [4, 4], rectangulo: [2, 2], rombo: [2, 2], paralelogramo: [0, 2], 'trapecio-isosceles': [1, 1], cometa: [1, 1],
  'triangulo-isosceles': [1, 1], 'triangulo-escaleno': [0, 1] };

test('ej. 5: los ejes y el orden de cada figura coinciden con una tabla escrita a mano y con las piezas comunes', () => {
  for (const f of L.FIGURAS5) {
    const [ejes, orden] = TABLA5[f.id] ?? [0, 1];
    assert.equal(f.ejes, ejes, f.id);
    assert.equal(f.orden, orden, f.id);
    const fig = f.regular ? { regular: f.regular } : f.vertices;
    assert.equal(Gr.ejesDeSimetria(fig).numero ?? Gr.ejesDeSimetria(fig), ejes, f.id);
    assert.equal(Gr.ordenDeGiro(f.regular ? { regular: f.regular } : f.vertices), orden, f.id);
  }
  const items = generarN(L.generar5, 51);
  const preguntas = { ejes: 0, orden: 0 };
  for (const it of items) {
    preguntas[it.pregunta]++;
    const ok = it.pregunta === 'ejes' ? it.figura.ejes : it.figura.orden;
    assert.equal(L.solucion5(it), ok);
    assert.equal(L.error5(it, ok), null);
    if (it.pregunta === 'orden') assert.ok(it.figura.orden >= 2);
    const vistos = [ok];
    for (const c of L.cands5(it)) {
      assert.ok(!vistos.includes(c.valor), 'valor repetido');
      vistos.push(c.valor);
      assert.equal(L.error5(it, c.valor), c.error);
      assert.ok(L.ERRORES5.includes(c.error));
    }
    assert.equal(L.error5(it, 37), 'otro-numero');
    assert.ok(limpio(figura5(it, 'es').alt + figura5(it, 'en').alt));
    assert.ok(!/\d/.test(figura5(it, 'es').alt), 'el texto alternativo no lleva cifras');
  }
  assert.ok(preguntas.ejes > 1000 && preguntas.orden > 300, JSON.stringify(preguntas));
  variedad(items, L.clave5, 20, { seguidos: false });
});

test('ej. 5: los errores con nombre aparecen donde toca', () => {
  const ve = (id, p, e) => L.cands5({ pregunta: p, figura: L.FIGURAS5.find(f => f.id === id) }).find(c => c.error === e);
  assert.equal(ve('rectangulo', 'ejes', 'diagonales-como-ejes').valor, 4);
  assert.equal(ve('paralelogramo', 'ejes', 'diagonales-como-ejes').valor, 2);
  assert.equal(ve('regular-6', 'ejes', 'ejes-a-medias').valor, 3);
  assert.equal(ve('triangulo-escaleno', 'ejes', 'cree-que-tiene-uno').valor, 1);
  assert.equal(ve('paralelogramo', 'orden', 'orden-por-ejes').valor, 0);
  assert.equal(ve('cuadrado', 'orden', 'sin-simetria-de-giro').valor, 1);
});

test('lectura de un entero', () => {
  assert.equal(L.leerEntero('4'), 4);
  assert.equal(L.leerEntero(' 0 '), 0);
  assert.equal(L.leerEntero('2,5'), null);
  assert.equal(L.leerEntero('-1'), null);
  assert.equal(L.leerEntero(''), null);
  assert.equal(L.leerEntero('abc'), null);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id) === id, id);
    assert.ok(L.nombreError(id)?.es && L.nombreError(id)?.en, `nombre de ${id}`);
    assert.ok(ERRORES_CON_PISTA.includes(id));
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), id);
  }
});

test('los enunciados, las opciones y las introducciones salen limpios en es y en', () => {
  const fs = [enunciado1, enunciado2, enunciado3, enunciado4, enunciado5];
  [L.generar1, L.generar2, L.generar3, L.generar4, L.generar5].forEach((g, i) => {
    for (const it of generarN(g, 60 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), `punto decimal en español: ${t}`);
      if (i === 3) {
        for (let k = 0; k < 4; k++) assert.ok(limpio(etiquetaOpcion(it, k, idioma)));
        assert.ok(limpio(figura4(it, idioma).alt));
      }
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4', 'ej5']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en && limpio(TX[k].introduccion.es) && limpio(TX[k].introduccion.en));
  assert.equal(TX.ejercicios.length, 5);
});

test('reserva: sin casos de hoja ni de examen y el generador no los saca', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.equal(L.esReservado(5, { pregunta: 'ejes', figura: L.FIGURAS5[0] }), false);
});
