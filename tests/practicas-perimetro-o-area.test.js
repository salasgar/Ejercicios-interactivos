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
import { CASOS_HOJA } from '../practicas/perimetro-o-area/reserva.js';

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

test('perimetro-o-area · introducciones: el número y su unidad no se separan (a 375 px salía «8» al final de una línea y «m.» en la siguiente; tarea 295)', () => {
  for (const clave of ['elige', 'calcula']) for (const idioma of ['es', 'en']) {
    const t = X.INTRO[clave][idioma].replace(/<[^>]+>/g, '');
    assert.doesNotMatch(t, /\d (?:m|cm)²?(?![a-z])/, `${clave} ${idioma}`);
  }
});

test('perimetro-o-area · ej. 2: ningún ítem pasa del 10 % aunque la reserva aparte muchos casos de un contexto (tarea 295)', () => {
  const rng = crearRng(1701), cuenta = new Map(), n = 20000;
  for (let i = 0; i < n; i++) { const k = L.claveDe(L.generarElige(rng)); cuenta.set(k, (cuenta.get(k) ?? 0) + 1); }
  assert.ok(Math.max(...cuenta.values()) / n <= 0.09, `${Math.max(...cuenta.values())} de ${n}`);
  assert.equal(L.esReservado({ b: 100, h: 100 }), true);   // el cuadrado de 1 m² de la hoja 2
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

test('perimetro-o-area · ej. 3: una sola pregunta por ítem (mitad y mitad), sin casos del papel y con la unidad del ítem', () => {
  const its = items(ej3, 8);
  const peri = its.filter(i => i.pregunta === 'perimetro').length;
  assert.ok(peri > N * 0.45 && peri < N * 0.55, `perímetro ${peri} de ${N}`);
  for (const it of its) {
    assert.ok(L.PIDEN.includes(it.pregunta));
    assert.equal(L.esReservado(it), false, `${it.ctx} ${it.b}x${it.h}`);
    for (const idioma of ['es', 'en']) {
      const texto = X.enunciadoCalcula(it, idioma);
      assert.ok(texto.length > 0);
      const mal = L.errorCampo(it, it.pregunta, fraccion(it.pregunta === 'perimetro' ? 2 * (it.b + it.h) : it.b * it.h, 1), it.pregunta === 'perimetro' ? `${it.u}²` : it.u);
      assert.equal(mal, 'unidad-cambiada');
      const fb = X.feedbackCalcula(it, { ok: false, error: mal }, '0', idioma);
      if (it.u === 'cm') assert.doesNotMatch(fb, /\(m\)|\(m²\)|\bm²/, fb);
    }
  }
});

test('perimetro-o-area · ej. 2: ningún ítem es un caso del papel y el feedback de unidad cambiada usa la unidad del ítem', () => {
  for (const it of items(ej2, 9)) {
    assert.equal(L.esReservado(it), false);
    if (it.u !== 'cm') continue;
    const o = L.opcionesDe(it).find(x => x.error === 'unidad-cambiada');
    assert.doesNotMatch(X.feedbackElige(it, o.valor, o.error, 'es'), /\(m\)|\(m²\)/);
  }
  assert.ok(CASOS_HOJA.length > 0 && L.esReservado({ b: 13, h: 4 }) && L.esReservado({ b: 4, h: 13 }));
});

test('perimetro-o-area · ej. 2: el feedback en inglés no lleva palabras en español (revisión de la app, 23-12)', () => {
  for (const it of items(ej2, 7).slice(0, 400)) {
    for (const o of L.opcionesDe(it)) {
      if (o.error === null) continue;
      const t = X.feedbackElige(it, o.valor, o.error, 'en').replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(t, /perimetro|’s/, t);
    }
  }
});

// Tarea 290: en el ej. 3 el campo no dice qué se pide (antes, «Perímetro» o «Área» le daban la respuesta a medias).
test('perimetro-o-area · ej. 3: el rótulo del campo es neutro, «Resultado», y no cambia con lo que se pide', async () => {
  const { readFileSync } = await import('node:fs');
  const practica = readFileSync(new URL('../practicas/perimetro-o-area/practica.js', import.meta.url), 'utf8');
  const ej3 = practica.slice(practica.indexOf('function montarCalcula'), practica.indexOf('arrancar({'));
  assert.match(ej3, /const nombre = TX\.calcula\.campo;/);
  assert.doesNotMatch(ej3, /'Perímetro'|'Área'|'Perimeter'|'Area'/);
  assert.deepEqual(X.TX.calcula.campo, { es: 'Resultado', en: 'Result' });
});
