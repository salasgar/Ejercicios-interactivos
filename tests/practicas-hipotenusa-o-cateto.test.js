// «¿Hipotenusa o cateto?» (PU2 tarea 262): los tres ejercicios, sus datos exactos y sus figuras.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { esTerna, contexto, dentroDeCota, enunciado } from '../practicas/_comun/geometria.js';
import * as L from '../practicas/hipotenusa-o-cateto/logica.js';
import * as X from '../practicas/hipotenusa-o-cateto/textos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/hipotenusa-o-cateto/reserva.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'hipotenusa-o-cateto'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla, n = N) => {
  const rng = crearRng(semilla);
  return Array.from({ length: n }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
const ternaDe = t => esTerna(L.deDec(Math.min(t[0], t[1])), L.deDec(Math.max(t[0], t[1])), L.deDec(t[2]));
const sinRestos = (txt, donde) => assert.doesNotMatch(txt, /undefined|NaN|\[object|null|×|∠|trapecio|trapezoid/, donde);

test('hipotenusa-o-cateto · la ficha: tres ejercicios y sin publicar', () => {
  const ficha = CATALOGO.find(f => f.slug === 'hipotenusa-o-cateto');
  assert.equal(ficha.id, 107);
  assert.equal(ficha.disponible, false);
  assert.equal(practica.ejercicios.length, 3);
});

test('hipotenusa-o-cateto · ej. 1: una cuarta parte sin ángulo recto, ternas del acta y letras permitidas', () => {
  const its = items(ej1, 1);
  const no = its.filter(i => i.tipo === 'no').length;
  assert.ok(no > N * 0.2 && no < N * 0.3, `sin ángulo recto: ${no} de ${N}`);
  for (const it of its) {
    assert.equal(new Set(it.letras).size, 3);
    for (const l of it.letras) assert.ok(L.LETRAS.includes(l) && !/^[abchx]$/.test(l), l);
    if (it.tipo === 'rect') {
      assert.ok(ternaDe(it.t), it.t.join('-'));
      assert.ok(L.POSICIONES.includes(it.pos));
      assert.equal(L.buenaSenala(it), it.letras[2]);
    } else {
      const [a, b, c] = it.t.map(x => x / 10);
      assert.notEqual(a * a + b * b, c * c);
      assert.ok(a + b > c);
      assert.ok(L.sinAngulosCasiRectos(...it.t), it.t.join('-'));
      assert.equal(L.buenaSenala(it), L.NINGUNO);
    }
  }
});

test('hipotenusa-o-cateto · ej. 1: las posiciones se reparten y cada opción mala tiene su error', () => {
  const its = items(ej1, 2);
  for (const p of L.POSICIONES) assert.ok(its.filter(i => i.pos === p).length > N * 0.1, p);
  const errores = new Set();
  for (const it of its) {
    const ops = L.opcionesSenala(it);
    assert.equal(ops.length, 4);
    assert.equal(ops.filter(o => L.errorSenala(it, o) === null).length, 1);
    for (const o of ops) errores.add(L.errorSenala(it, o));
  }
  for (const e of ['el-lado-de-abajo', 'cateto-por-hipotenusa', 'no-ve-el-angulo-recto', 'el-mas-largo-sin-angulo-recto', 'lado-sin-angulo-recto']) assert.ok(errores.has(e), e);
});

test('hipotenusa-o-cateto · ej. 1: la figura sale de geometria.js y su alt no dice cuál es la hipotenusa', () => {
  for (const it of items(ej1, 3).slice(0, 500)) for (const idioma of IDIOMAS) {
    const f = L.figuraSenala(it, idioma);
    assert.match(f.svg, /<svg/);
    assert.doesNotMatch(f.alt, /hipotenusa|hypotenuse|recto|right/i, f.alt);
    for (const l of it.letras) assert.ok(f.svg.includes(`>${l}<`), `${l} en el SVG`);
  }
});

test('hipotenusa-o-cateto · ej. 2: mitad hipotenusa, mitad cateto; la operación buena y su error', () => {
  const its = items(ej2, 4);
  const hip = its.filter(i => i.pregunta === 'c').length;
  assert.ok(hip > N * 0.45 && hip < N * 0.55, `hipotenusa ${hip}`);
  const ctx = contexto('figura');
  for (const it of its) {
    assert.ok(ternaDe([it.t.a, it.t.b, it.t.c]));
    assert.equal(L.buenaSuma(it), it.pregunta === 'c' ? 'suma' : 'resta');
    assert.equal(L.errorSuma(it, L.buenaSuma(it)), null);
    assert.equal(L.errorSuma(it, L.buenaSuma(it) === 'suma' ? 'resta' : 'suma'), it.pregunta === 'c' ? 'restar-buscando-hipotenusa' : 'sumar-buscando-cateto');
    assert.ok(dentroDeCota(ctx, L.datosSuma(it)));
    for (const idioma of IDIOMAS) {
      const f = L.figuraSuma(it, idioma);
      assert.match(f.svg, /<svg/);
      assert.ok(f.svg.includes('>x<'));
      assert.doesNotMatch(f.alt, /\d/, f.alt);
      sinRestos(X.enunciadoSuma(it, idioma), 'enunciado ej2');
    }
  }
});

test('hipotenusa-o-cateto · ej. 3: cinco contextos, hipotenusa y cateto, cuatro planteamientos distintos y uno solo bueno', () => {
  const its = items(ej3, 5);
  assert.equal(new Set(its.map(i => i.ctx)).size, L.IDS_PLANTEA.length);
  const hip = its.filter(L.pideHipotenusa).length;
  assert.ok(hip > N * 0.4 && hip < N * 0.6, `hipotenusa ${hip}`);
  for (const it of its) {
    assert.ok(L.cotaPlantea(it), `${it.ctx} ${JSON.stringify(it.d)}`);
    const [x, y] = L.ladosConocidos(it);
    assert.ok(x.num > 0 && y.num > 0);
    for (const idioma of IDIOMAS) {
      const ops = L.opcionesPlantea(it, idioma);
      assert.equal(ops.length, 4);
      assert.equal(new Set(ops.map(o => o.texto)).size, 4, ops.map(o => o.texto).join(' | '));
      assert.equal(ops.filter(o => o.error === null).length, 1);
      const buenas = L.buenasPlantea(it, idioma);
      for (const o of ops) assert.equal(buenas.includes(o.texto), o.error === null, `${o.texto} (${o.error})`);
      sinRestos(X.enunciadoPlantea(it, idioma), 'enunciado ej3');
      assert.match(L.figuraPlantea(it, idioma).svg, />x</);
    }
    assert.deepEqual([...it.orden].sort(), [0, 1, 2, 3]);
  }
});

test('hipotenusa-o-cateto · ej. 3: los números van en el mismo orden en las cuatro opciones', () => {
  for (const it of items(ej3, 6).slice(0, 500)) {
    const nums = ops => ops.map(o => o.texto.match(/\d+(?:,\d+)?/g).join(' '));
    const [primero, ...resto] = nums(L.opcionesPlantea(it, 'es'));
    for (const r of resto) assert.equal(r, primero);
  }
});

test('hipotenusa-o-cateto · variedad: ningún ítem pasa del 10 %', () => {
  for (const [def, s] of [[ej1, 7], [ej2, 8], [ej3, 9]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) cuenta.set(def.clave(it), (cuenta.get(def.clave(it)) ?? 0) + 1);
    assert.ok(cuenta.size >= 40, `${cuenta.size} claves`);
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `máximo ${Math.max(...cuenta.values())}`);
  }
});

test('hipotenusa-o-cateto · casos reservados por lo que se sabe y su contexto (opción A): ni la hoja ni el examen salen', () => {
  assert.equal(CASOS_HOJA.size, 7);
  assert.ok(HUELLAS_EXAMEN.size >= 20);
  const tri = L.huellaDe([28, 96, 100], 'triangulo', 2);
  assert.ok(CASOS_HOJA.has(tri) && L.esReservado([96, 28, 100], 'triangulo', 2));
  assert.ok(!L.esReservado([28, 96, 100], 'rampa', 2) && !L.esReservado([28, 96, 100], 'triangulo', 0));
  assert.notEqual(L.huellaDe([14, 48, 50], 'cometa', 1), L.huellaDe([14, 48, 50], 'cable-poste', 1));
  assert.ok(L.esReservado([140, 480, 500], 'cometa', 1) && !L.esReservado([140, 480, 500], 'escalera', 1));
  for (const def of [ej1, ej2, ej3]) for (const it of items(def, 10, 800)) {
    const t = it.t?.a !== undefined ? [it.t.a, it.t.b, it.t.c] : it.t;
    if (def === ej1 && it.tipo === 'rect') assert.ok(!L.esReservado(it.t, 'triangulo', null));
    if (def === ej2) assert.ok(!L.esReservado(t, 'triangulo', it.pregunta === 'c' ? 2 : 0));
    if (def === ej3) {
      const ctx = L.ctxPlantea(it), hip = ctx.roles.c, cat = ctx.roles.catetos ?? [ctx.roles.menor, ctx.roles.mayor];
      assert.ok(!L.esReservado([it.d[cat[0]], it.d[cat[1]], it.d[hip]], ctx.id, it.pregunta === hip ? 2 : cat.indexOf(it.pregunta)));
    }
  }
});

test('hipotenusa-o-cateto · las introducciones llevan figura y los dos idiomas sin restos', () => {
  for (const i of [X.INTRO.senala, X.INTRO.suma, X.INTRO.plantea]) for (const idioma of IDIOMAS) {
    assert.match(i[idioma], /<svg/);
    sinRestos(i[idioma], 'intro');
  }
  assert.ok(enunciado);
});
