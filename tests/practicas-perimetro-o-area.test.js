// «¿Perímetro o área?» (PU2 tarea 261): exactitud por otro camino, cotas creíbles, opciones sin dos buenas,
// campos del ej. 3 y variedad, con fuerza bruta.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { fraccion } from '../practicas/_comun/fracciones.js';
import { dentroDeCota } from '../practicas/_comun/geometria.js';
import { aTexto } from '../practicas/_comun/proporcion.js';
import * as L from '../practicas/perimetro-o-area/logica.js';
import * as X from '../practicas/perimetro-o-area/textos.js';

const N = 3000;
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'perimetro-o-area'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};
const num = f => f.num / f.den;

test('perimetro-o-area · ej. 1: situaciones equilibradas, sin cifras y con las dos lenguas', () => {
  const its = items(ej1, 1);
  const borde = its.filter(i => L.buenaDe(i) === 'perimetro').length;
  assert.ok(borde > N * 0.4 && borde < N * 0.6, `borde ${borde} de ${N}`);
  assert.equal(new Set(its.map(i => i.id)).size, L.SITUACIONES.length);
  for (const s of L.SITUACIONES) {
    assert.doesNotMatch(s.es + s.en, /\d|×/, s.id);
    assert.ok(s.es.length > 10 && s.en.length > 10);
  }
  assert.equal(L.SITUACIONES.filter(s => s.tipo === 'borde').length, L.SITUACIONES.filter(s => s.tipo === 'interior').length);
});

test('perimetro-o-area · ej. 2: cuatro opciones distintas, una sola buena, cuentas exactas y cotas', () => {
  for (const it of items(ej2, 2)) {
    const P = 2 * (it.b + it.h), A = it.b * it.h;
    assert.notEqual(P, A, `${it.b}x${it.h}`);
    const ops = L.opcionesDe(it);
    assert.equal(ops.length, 4);
    assert.equal(ops.filter(o => o.error === null).length, 1);
    const textos = ops.map(o => aTexto(o.valor, 'es'));
    assert.equal(new Set(textos).size, 4, textos.join(' | '));
    const buena = ops.find(o => o.error === null).valor;
    assert.equal(num(buena.valor), it.pregunta === 'perimetro' ? P : A);
    assert.equal(buena.unidad, it.pregunta === 'perimetro' ? it.u : `${it.u}²`);
    assert.ok(dentroDeCota(L.ctxDe(it), L.datosDe(it)), `${it.ctx} ${it.b}x${it.h}`);
    assert.deepEqual([...it.orden].sort(), [0, 1, 2, 3]);
  }
});

test('perimetro-o-area · ej. 2: la unidad cambiada nunca coincide con la buena', () => {
  for (const it of items(ej2, 3).slice(0, 500)) {
    const buena = L.opcionesDe(it).find(o => o.error === null).valor;
    for (const o of L.opcionesDe(it)) if (o.error !== null) assert.ok(!(num(o.valor.valor) === num(buena.valor) && o.valor.unidad === buena.unidad));
  }
});

test('perimetro-o-area · ej. 3: lados creíbles, un tercio de cuadrados, comprobación de campos', () => {
  const its = items(ej3, 4);
  const cuadrados = its.filter(i => i.cuadrado).length;
  assert.ok(cuadrados > N * 0.25 && cuadrados < N * 0.42, `cuadrados ${cuadrados}`);
  for (const it of its) {
    assert.notEqual(2 * (it.b + it.h), it.b * it.h);
    assert.ok(dentroDeCota(L.ctxDe(it), L.datosDe(it)), `${it.ctx} ${it.b}x${it.h}`);
    const P = fraccion(2 * (it.b + it.h), 1), A = fraccion(it.b * it.h, 1);
    const u = L.unidadesDe(it);
    const bien = L.comprobarCalcula(it, { perimetro: { valor: P, unidad: u.perimetro }, area: { valor: A, unidad: u.area } });
    assert.ok(bien.perimetro.ok && bien.area.ok);
    const cambiadas = L.comprobarCalcula(it, { perimetro: { valor: P, unidad: u.area }, area: { valor: A, unidad: u.perimetro } });
    assert.equal(cambiadas.perimetro.error, 'unidad-cambiada');
    assert.equal(cambiadas.area.error, 'unidad-cambiada');
    const cruzadas = L.comprobarCalcula(it, { perimetro: { valor: A, unidad: u.perimetro }, area: { valor: P, unidad: u.area } });
    assert.equal(cruzadas.perimetro.error, 'perimetro-por-area');
    assert.equal(cruzadas.area.error, 'area-por-perimetro');
  }
});

test('perimetro-o-area · variedad: ítems distintos y contextos repartidos', () => {
  for (const [def, s, min] of [[ej2, 5, 60], [ej3, 6, 40]]) {
    const claves = new Set(items(def, s).map(i => def.clave(i)));
    assert.ok(claves.size >= min, `${claves.size} claves`);
  }
  assert.ok(new Set(items(ej2, 7).map(i => i.ctx)).size >= 6);
});

test('perimetro-o-area · la figura sale de geometria.js y su alt no da la respuesta', () => {
  for (const it of items(ej2, 8).slice(0, 300)) for (const idioma of ['es', 'en']) {
    const f = X.figuraDe(it, idioma);
    assert.match(f.svg, /<svg/);
    const alt = `${f.alt ?? ''}`;
    const P = 2 * (it.b + it.h), A = it.b * it.h;
    assert.ok(!new RegExp(`\\b(${P}|${A})\\b`).test(alt), alt);
  }
});

test('perimetro-o-area · las lecturas de campo aceptan enteros, espacio de millares y coma decimal', () => {
  assert.ok(L.leerNumero('12', 'es').valor.equals(fraccion(12, 1)));
  assert.ok(L.leerNumero('7 140', 'es').valor.equals(fraccion(7140, 1)));
  assert.ok(L.leerNumero('7,5', 'es').valor.equals(fraccion(15, 2)));
  assert.equal(L.leerNumero('doce', 'es'), null);
  assert.equal(L.leerNumero('', 'es'), null);
});
