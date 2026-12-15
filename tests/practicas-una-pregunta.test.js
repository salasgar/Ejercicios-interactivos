// Tarea 283 (PU2): una sola pregunta por respuesta (regla 10, Juan Luis, 11-12-2026).
// - Los ejercicios arreglados de la U3 y la U4 piden UNA respuesta: los que alternan dos preguntas
//   (`pide`) sacan las dos, más o menos a medias, y un ítem guardado de antes (sin `pide`) sigue
//   funcionando.
// - Sus correcciones y sus errores con nombre siguen casando con una sola respuesta.
// - La lista `VARIOS_PASOS` (los que conservan varios pasos) existe en el catálogo y la versión breve
//   de las tareas no coge ninguno si tiene otros con los que llegar.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearRng } from '../practicas/_comun/rng.js';
import { practicaPorSlug } from '../practicas/_comun/catalogo.js';
import { TAREAS, VARIOS_PASOS, esDeVariosPasos, breveDeTarea, erroresTareas, tareaPara } from '../practicas/_comun/tareas.js';
import * as EQ from '../practicas/equivalentes/logica.js';
import * as SI from '../practicas/simplifica/logica.js';
import * as SA from '../practicas/saltos/logica.js';
import * as DS from '../practicas/dos-signos/logica.js';
import * as OP from '../practicas/opuestos/logica.js';
import * as VA from '../practicas/variacion/logica.js';
import * as PE from '../practicas/potencias-enteros/logica.js';
import * as SP from '../practicas/signos-producto/logica.js';
import { evaluar } from '../practicas/_comun/enteros.js';

const N = 2000;
const generar = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };

/** Los ejercicios que la 283 dejó en una sola pregunta (no pueden estar en VARIOS_PASOS). */
const ARREGLADOS = [
  ['equivalentes', 4], ['simplifica', 3], ['multiplica-divide', 3],
  ['potencias-enteros', 1], ['potencias-enteros', 2], ['potencias-enteros', 3],
  ['saltos', 2], ['saltos', 3], ['saltos', 4], ['saltos', 5],
  ['dos-signos', 1], ['dos-signos', 2], ['dos-signos', 3],
  ['signos-producto', 1], ['signos-producto', 4], ['opuestos', 3], ['variacion', 5],
];

test('VARIOS_PASOS: todo ejercicio existe en el catálogo, sin repetidos, y ninguno de los arreglados está', () => {
  const vistos = new Set();
  for (const [slug, n] of VARIOS_PASOS) {
    const p = practicaPorSlug(slug);
    assert.ok(p, slug);
    assert.ok(Number.isInteger(n) && n >= 1 && n <= p.nEjercicios, `${slug}/${n}`);
    assert.ok(!vistos.has(`${slug}/${n}`), `${slug}/${n} repetido`);
    vistos.add(`${slug}/${n}`);
  }
  for (const [slug, n] of ARREGLADOS) assert.equal(esDeVariosPasos(slug, n), false, `${slug}/${n}`);
  assert.equal(esDeVariosPasos('jerarquia-enteros', 2), true);
});

test('los que alternan sacan las dos preguntas, más o menos a medias; uno de antes (sin «pide») tiene la suya', () => {
  const casos = [
    ['equivalentes 4', EQ.generarComun, EQ.pideComun, ['mcm', 'numeradores']],
    ['simplifica 3', SI.generarDeUnaVez, SI.pideVez, ['mcd', 'fraccion']],
    ['saltos 5', SA.generarProblema, SA.pideProblema, ['cuenta', 'frase']],
    ['dos-signos 3', DS.generarQuita, DS.pideQuita, ['signos', 'valor']],
    ['opuestos 3', OP.generarOpuestoYAbsoluto, OP.pideDoble, ['opuesto', 'absoluto']],
    ['variacion 5', VA.generarCuenta, VA.pideCuenta, ['cuenta', 'resultado']],
  ];
  casos.forEach(([nombre, gen, pide, [a, b]], i) => {
    const items = generar(gen, 2830 + i);
    const cuantos = items.filter(it => pide(it) === a).length;
    assert.ok(items.every(it => [a, b].includes(it.pide)), nombre);
    assert.ok(cuantos > N * 0.35 && cuantos < N * 0.65, `${nombre}: ${cuantos} de ${N} piden «${a}»`);
    const { pide: _, ...antiguo } = items[0];
    assert.ok([a, b].includes(pide(antiguo)), `${nombre}: un ítem sin «pide»`);
  });
});

test('simplifica 3: se corrige solo lo que se pide (el m.c.d. o la fracción)', () => {
  for (const item of generar(SI.generarDeUnaVez, 2840, 400)) {
    const b = SI.irreducibleDe(item);
    const fr = { num: Math.abs(b.num), den: b.den, negativo: b.num < 0 };
    assert.equal(SI.evaluarDeUnaVez(item, { mcd: item.mcd }).acierto, true);
    assert.equal(SI.evaluarDeUnaVez(item, { mcd: item.mcd + 1 }).error, 'mcd-mal');
    assert.equal(SI.evaluarDeUnaVez(item, fr).acierto, true);
    assert.equal(SI.evaluarDeUnaVez(item, { ...fr, negativo: !fr.negativo }).acierto, false);
    assert.equal(SI.respuestaDeUnaVez({ mcd: 6 }), '6');
    assert.equal(SI.respuestaDeUnaVez({ num: 3, den: 4, negativo: true }), '−3/4');
  }
});

test('dos-signos 3 pidiendo el valor: un término mal reescrito se nombra con su error', () => {
  let nombrados = 0;
  for (const item of generar(DS.generarQuita, 2850, 600)) {
    assert.equal(DS.errorDeValorQuita(item, 999), 'otro-error');
    item.terminos.forEach((t, i) => {
      if (i === 0 || t.interno !== '-') return;
      const signos = item.terminos.map((x, k) => (k === i ? (x.signo === '+' ? '-' : '+') : x.signo));
      const v = DS.valorConSignos(item, signos);
      const e = DS.errorDeValorQuita(item, v);
      assert.ok(['restar-negativo', 'sumar-negativo'].includes(e), `${item.texto}: ${v} → ${e}`);
      nombrados++;
    });
  }
  assert.ok(nombrados > 100);
});

test('variacion 5 pidiendo el resultado: el valor de una cuenta equivocada lleva su error', () => {
  let vistos = 0;
  for (const item of generar(VA.generarCuenta, 2860, 600)) {
    assert.equal(VA.errorResultadoCuenta(item, item.r + 1000), null);
    for (const o of item.opciones) {
      if (o.error === null) continue;
      const v = evaluar(o.texto);
      if (v === item.r) continue;
      assert.equal(typeof VA.errorResultadoCuenta(item, v), 'string', `${o.texto} = ${v}`);
      vistos++;
    }
  }
  assert.ok(vistos > 300);
});

test('potencias-enteros 1-3 y signos-producto 1 y 4: los errores se reconocen solo con el valor', () => {
  assert.equal(PE.errorProducto({ factores: [-2, 3, -1, -5] }, 30), 'signo-cambiado');
  assert.equal(PE.errorPotencia({ base: -3, exp: 2 }, -9), 'potencia-par-negativa');
  assert.equal(PE.errorBase({ tipo: 'b', a: 3, exp: 2 }, 9), 'menos-en-la-base');
  for (const item of generar(SP.generarMultiplica, 2870, 300)) {
    if (item.valor !== 0) assert.ok(['signo-cambiado', 'signo-del-mayor-producto'].includes(SP.errorDeValorProducto(item, -item.valor)));
  }
});

test('ya no quedan textos de «segunda pregunta» en las prácticas arregladas', () => {
  const ficheros = ['equivalentes', 'simplifica', 'multiplica-divide', 'potencias-enteros', 'saltos', 'dos-signos', 'signos-producto', 'opuestos', 'variacion']
    .flatMap(s => [`practicas/${s}/textos.js`, `practicas/${s}/practica.js`]);
  for (const f of ficheros) {
    const texto = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(texto, /Ahora (calcula|escribe|comprueba)|Now (work|write|check)|Paso [12]:|Step [12]:|id="paso2"/, f);
  }
});

test('versión breve: no coge ejercicios de varios pasos si tiene otros, y un «breve» declarado con uno es un error', () => {
  const semana2 = TAREAS.find(t => t.id === 2);
  const breve = breveDeTarea(semana2);
  assert.equal(breve.length, 5);
  assert.ok(!breve.some(([s, n]) => esDeVariosPasos(s, n)), JSON.stringify(breve));
  assert.deepEqual(tareaPara(semana2, { breve: true }).estrella, breve);
  for (const t of TAREAS) {
    const candidatos = [...t.estrella, ...t.elegir].filter(([s, n]) => !esDeVariosPasos(s, n));
    const b = breveDeTarea(t);
    const conVarios = b.filter(([s, n]) => esDeVariosPasos(s, n)).length;
    // Solo lleva alguno si no hay bastantes de un paso.
    assert.ok(conVarios === 0 || candidatos.length < b.length, `tarea ${t.id}: ${JSON.stringify(b)}`);
  }
  const mal = { ...semana2, breve: [['criba', 2], ['arbol', 1]] };
  assert.match(erroresTareas([mal], { tareaUnoAntigua: false }).join(' '), /arbol\/1 pide varias respuestas/);
  const bien = { ...semana2, breve: [['criba', 2], ['semaforo', 3]] };
  assert.deepEqual(erroresTareas([bien], { tareaUnoAntigua: false }).filter(e => /breve|varias/.test(e)), []);
  // «evitar» explícito sigue mandando (el editor y los tests de la 281 pueden pasar el suyo).
  assert.deepEqual(breveDeTarea(semana2, { evitar: null }), semana2.estrella.slice(0, 5));
});
