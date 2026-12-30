// «¿Hipotenusa o cateto?» (PU2 tarea 262): los tres ejercicios, sus datos exactos y sus figuras. Tarea 293: el ejercicio 4,
// «¿Llega? ¿Cabe?» (Pitágoras para decidir).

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
const [ej1, ej2, ej3, ej4] = practica.ejercicios;
const items = (def, semilla, n = N) => {
  const rng = crearRng(semilla);
  return Array.from({ length: n }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
const ternaDe = t => esTerna(L.deDec(Math.min(t[0], t[1])), L.deDec(Math.max(t[0], t[1])), L.deDec(t[2]));
const sinRestos = (txt, donde) => assert.doesNotMatch(txt, /undefined|NaN|\[object|null|×|∠|trapecio|trapezoid/, donde);

test('hipotenusa-o-cateto · la ficha: cuatro ejercicios (el 4, de la tarea 293) y publicada (296)', () => {
  const ficha = CATALOGO.find(f => f.slug === 'hipotenusa-o-cateto');
  assert.equal(ficha.id, 107);
  assert.equal(ficha.disponible, true);
  assert.equal(practica.ejercicios.length, 4);
  assert.equal(ficha.nEjercicios, 4);
  assert.deepEqual(practica.ejercicios.slice(0, 3).map(e => e.nombre.es), ['Señala la hipotenusa', '¿Se suma o se resta?', 'Elige el planteamiento']);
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
  for (const [def, s] of [[ej1, 7], [ej2, 8], [ej3, 9], [ej4, 11]]) {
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
  for (const it of items(ej4, 10, 800)) assert.ok(!L.esReservado(it.t, it.ctx, it.ctx === 'escalera' ? 1 : 2), L.claveLlega(it));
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
  for (const i of [X.INTRO.senala, X.INTRO.suma, X.INTRO.plantea, X.INTRO.llega]) for (const idioma of IDIOMAS) {
    assert.match(i[idioma], /<svg/);
    sinRestos(i[idioma], 'intro');
  }
  assert.ok(enunciado);
});

// ─── Ejercicio 4: ¿llega?, ¿cabe? (tarea 293) ──────────────────────────────────

/** Decisor independiente, en coma flotante: lo calculado frente a la otra medida (en metros o centímetros). */
function decideLlega(it) {
  const [a, b, c] = it.t.map(x => x / 10);
  const calculado = it.ctx === 'escalera' ? Math.sqrt(c * c - a * a) : Math.sqrt(a * a + b * b);
  const otra = it.objetivo / 10;
  return Math.abs(calculado - otra) < 1e-9 ? 'justo' : otra < calculado ? 'sobra' : 'no';
}

test('hipotenusa-o-cateto · ej. 4: un tercio de cada respuesta, el 40 % escaleras, y la respuesta es la del decisor', () => {
  const its = items(ej4, 12);
  const cuenta = {};
  for (const it of its) {
    assert.equal(L.buenaLlega(it), decideLlega(it), JSON.stringify(it));
    cuenta[L.buenaLlega(it)] = (cuenta[L.buenaLlega(it)] ?? 0) + 1;
  }
  for (const r of L.RESULTADOS) assert.ok(cuenta[r] > N * 0.28 && cuenta[r] < N * 0.39, JSON.stringify(cuenta));
  const esc = its.filter(it => it.ctx === 'escalera').length;
  assert.ok(esc > N * 0.35 && esc < N * 0.45, `escaleras: ${esc}`);
});

test('hipotenusa-o-cateto · ej. 4: realismo de todos los números (escalera de la base, cajas de 12 a 80 cm, ventana y varilla)', () => {
  const escalera = contexto('escalera');
  assert.equal(L.escalerasLibres().length, 2);
  assert.equal(L.CAJAS.length, 7);
  for (const it of items(ej4, 13)) {
    const [a, b, c] = it.t;
    assert.ok(ternaDe(it.t), it.t.join('-'));
    if (it.ctx === 'escalera') {
      assert.ok(dentroDeCota(escalera, { pie: L.deDec(a), altura: L.deDec(b), largo: L.deDec(c) }), it.t.join('-'));
      assert.ok(b >= 2.5 * a, 'lo alto, al menos 2,5 veces el pie');
      // La ventana, de 0,5 m por debajo de donde llega hasta lo que mide la escalera (por encima, se contesta sin calcular).
      assert.ok(it.objetivo >= b - 5 && it.objetivo <= Math.min(b + 5, c), JSON.stringify(it));
      assert.ok(it.objetivo >= 40 && it.objetivo <= 80, `ventana a ${it.objetivo / 10} m`);
    } else {
      for (const x of [a, b]) assert.ok(x % 10 === 0 && x >= 120 && x <= 800, `lado de ${x / 10} cm`);
      assert.ok(a < b && b <= 4 * a, 'el fondo, de 1 : 4 como mucho');
      assert.ok(it.objetivo % 10 === 0 && Math.abs(it.objetivo - c) <= 100, `varilla de ${it.objetivo / 10} cm`);
      assert.ok(it.objetivo >= 100 && it.objetivo <= 1100, `varilla de ${it.objetivo / 10} cm`);
      // La varilla que cabe es más larga que el lado largo: si no, cabe sin calcular la diagonal.
      if (L.buenaLlega(it) === 'sobra') assert.ok(it.objetivo > b, JSON.stringify(it));
    }
  }
});

test('hipotenusa-o-cateto · ej. 4: los errores con nombre (comparar con la escalera o con el lado largo, sumar…) y uno por respuesta mala', () => {
  const esc = (objetivo) => ({ ctx: 'escalera', t: [14, 48, 50], objetivo });
  const caja = (objetivo, t = [300, 400, 500]) => ({ ctx: 'caja', t, objetivo });
  assert.equal(L.errorLlega(esc(50), 'justo'), 'comparar-con-la-escalera');
  assert.equal(L.errorLlega(esc(50), 'sobra'), 'sumar-los-cuadrados');
  assert.equal(L.errorLlega(esc(45), 'no'), 'restar-sin-cuadrados');
  assert.equal(L.errorLlega(esc(48), 'sobra'), 'comparar-con-la-escalera');
  assert.equal(L.errorLlega(esc(45), 'justo'), 'justo-por-sobra');
  assert.equal(L.errorLlega(caja(450), 'no'), 'comparar-con-el-lado-largo');
  assert.equal(L.errorLlega(caja(550), 'sobra'), 'sumar-los-lados');
  assert.equal(L.errorLlega(caja(500), 'sobra'), 'sumar-los-lados');
  assert.equal(L.errorLlega(caja(450), 'sobra'), null);
  for (const it of items(ej4, 14, 800)) {
    const malas = L.RESULTADOS.filter(r => r !== L.buenaLlega(it)).map(r => L.errorLlega(it, r));
    assert.equal(new Set(malas).size, 2, JSON.stringify(it));
    assert.ok(malas.every(e => typeof e === 'string' && e.length > 3));
  }
});

test('hipotenusa-o-cateto · ej. 4: el enunciado da los datos sin la respuesta y la figura de la explicación sale de geometria.js', () => {
  for (const it of items(ej4, 15, 600)) for (const idioma of IDIOMAS) {
    const e = X.enunciadoLlega(it, idioma);
    sinRestos(e, 'enunciado 4');
    assert.doesNotMatch(e, /justo|just |sobra|spare|diagonal|hipotenusa|hypotenuse|x²/i, e);
    const f = L.figuraLlega(it, idioma);
    assert.match(f.svg, /<svg/);
    assert.doesNotMatch(f.alt, /justo|sobra|llega a|reaches/i, f.alt);
  }
});

test('hipotenusa-o-cateto · ej. 4: los ejemplos de la introducción no son casos del papel y se contestan con Pitágoras', () => {
  assert.equal(L.esReservado(X.EJ_LLEGA.t, 'escalera', 1), false);
  assert.equal(L.esReservado(X.EJ_CABE.t, 'caja', 2), false);
  assert.equal(L.buenaLlega(X.EJ_LLEGA), 'no');
  assert.equal(L.buenaLlega(X.EJ_CABE), 'sobra');
  assert.ok(X.EJ_LLEGA.objetivo <= X.EJ_LLEGA.t[2] && X.EJ_CABE.objetivo > X.EJ_CABE.t[1]);
});

test('introducciones del ej. 3 y 4: el número y su unidad con espacio duro donde lo escribe la práctica (a 375 px salía «50» y «cm.» en dos líneas; revisión de la 296)', () => {
  for (const idioma of ['es', 'en']) {
    assert.match(X.INTRO.llega[idioma], /50&nbsp;cm/);
    assert.match(X.INTRO.llega[idioma], /4[,.]8&nbsp;m/);
    assert.match(X.INTRO.plantea[idioma], /5&nbsp;m/);
  }
});

test('reserva: con los 8 casos de repaso del cateto del examen 4 y su cuestionario (cotejo de la 296)', () => {
  assert.equal(HUELLAS_EXAMEN.size, 29);
});
