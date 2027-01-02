// Práctica de 2.º «Problemas con ecuaciones» (ficha 28 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino: leer los números del enunciado y buscar x a fuerza bruta.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-problemas-ecuaciones/reserva.js';
import * as L from '../practicas/2e-problemas-ecuaciones/logica.js';
import {
  TX, problema, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe, TXT3, textoOpcion4,
} from '../practicas/2e-problemas-ecuaciones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const numeros = t => (t.match(/\d+/g) ?? []).map(Number);

// Cotas de realismo (escritas aquí aparte, no importadas de la lógica).
const COTA1 = {
  edades: { x: [6, 19], d: [2, 8] }, reparto: { x: [10, 80], d: [5, 30] }, cuerda: { x: [6, 40], d: [2, 12] },
  consecutivos: { x: [4, 60] }, patio: { x: [5, 25], d: [2, 10] }, cuadernos: { x: [2, 10], p: [2, 5], q: [1, 5] },
  bocadillos: { x: [2, 9], p: [3, 5], q: [1, 3] }, llaveros: { x: [2, 9], p: [3, 5], q: [1, 3] },
  'padre-hijo': { x: [6, 15], k: [2, 4] }, ahorro: { x: [10, 60], k: [2, 5] }, estanteria: { x: [8, 40], k: [2, 5] },
};
const dentro = (v, [a, b], etiqueta) => assert.ok(v >= a && v <= b, `${etiqueta} = ${v} fuera de ${a}–${b}`);

// Segundo camino: el total que da el enunciado con x, según lo que cuenta cada historia.
const TOTAL = {
  edades: (x, p) => x + (x + p.d), reparto: (x, p) => x + (x + p.d), cuerda: (x, p) => x + (x + p.d),
  consecutivos: x => x + (x + 1) + (x + 2), patio: (x, p) => 2 * x + 2 * (x + p.d),
  cuadernos: (x, p) => p.p * x + p.q, bocadillos: (x, p) => p.p * x + p.q, llaveros: (x, p) => p.p * x + p.q,
  'padre-hijo': (x, p) => x + p.k * x, ahorro: (x, p) => x + p.k * x, estanteria: (x, p) => x + p.k * x,
};
function totalDelTexto(pl, p, nom) {
  const nums = numeros(problema(pl, p, nom, 'es').replace(/¿.*$/, ''));
  return { consecutivos: nums[0] }[pl] ?? nums[PARAMS_ANTES[pl]];
}
// Posición del total en los números del enunciado (antes de la pregunta).
const PARAMS_ANTES = { edades: 1, reparto: 0, cuerda: 0, patio: 0, cuadernos: 2, bocadillos: 2, llaveros: 2, 'padre-hijo': 0, ahorro: 0, estanteria: 0 };
function buscarX(pl, p, total) {
  const soluciones = [];
  for (let x = 1; x <= 2000; x++) if (TOTAL[pl](x, p) === total) soluciones.push(x);
  return soluciones;
}

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la solución sale por otro camino (leyendo el enunciado y buscando x) y cabe en las cotas', () => {
  for (const it of generarN(L.generar1, 1)) {
    const c = COTA1[it.pl];
    for (const [k, r] of Object.entries(c)) dentro(it.p[k], r, `${it.pl}.${k}`);
    if (it.pl === 'padre-hijo') {
      const padre = it.p.k * it.p.x;
      dentro(padre, [25, 56], 'edad del padre');
      assert.ok(padre - it.p.x >= 18, 'diferencia de edad creíble');
    }
    const total = totalDelTexto(it.pl, it.p, it.nom);
    const xs = buscarX(it.pl, it.p, total);
    assert.deepEqual(xs, [it.p.x], `${it.pl} ${JSON.stringify(it.p)}`);
    const r = L.respuesta1(it);
    assert.equal(r.d, 1);
    assert.equal(r.n, it.p.x);
  }
});

test('ej. 1: cada ecuación buena se cumple con x y las tres con error dan otro valor, entre sí distintas', () => {
  for (const it of generarN(L.generar1, 2)) {
    const { buena, errores } = L.ecuaciones(L.PLANTILLAS[it.pl].familia, it.p);
    assert.equal(buena.a * it.p.x + buena.b, buena.T);
    assert.equal(errores.length, 3);
    const valores = [L.respuesta1(it), ...errores.map(e => L.solucionEq(e.eq))];
    for (let i = 0; i < valores.length; i++) {
      for (let j = i + 1; j < valores.length; j++) assert.ok(!L.frIgual(valores[i], valores[j]), `${it.pl} ${JSON.stringify(it.p)}: ${i} = ${j}`);
    }
    const textos = [buena.t, ...errores.map(e => e.eq.t)];
    assert.equal(new Set(textos).size, 4, textos.join(' | '));
    for (const e of errores) {
      assert.ok(errorValido(e.id), e.id);
      assert.ok(pistaDe(e.id), `falta la pista de ${e.id}`);
      assert.ok(L.nombreError(e.id), `falta el nombre de ${e.id}`);
      assert.equal(L.error1(it, L.solucionEq(e.eq)), e.id);
    }
    assert.equal(L.error1(it, L.fr(it.p.x)), null);
    assert.equal(L.error1(it, L.fr(123457)), 'otra-respuesta');
    assert.equal(L.errorEc1(it, 'buena'), null);
    assert.equal(new Set(L.opciones1(it).map(o => o.id)).size, 4);
  }
});

test('ej. 1: lo que teclea el alumno se lee como número, también decimales y fracciones', () => {
  assert.ok(L.frIgual(L.leerValor('12'), L.fr(12)));
  assert.ok(L.frIgual(L.leerValor('7,5'), L.fr(15, 2)));
  assert.ok(L.frIgual(L.leerValor('15/2'), L.fr(15, 2)));
  assert.equal(L.leerValor('doce'), null);
  assert.equal(L.leerValor(''), null);
});

test('ej. 2: la cantidad del principio sale por otro camino, todo entero y creíble', () => {
  const cotas = { ahorros: [60, 600], libro: [120, 480], deposito: [200, 1000] };
  for (const it of generarN(L.generar2, 3)) {
    dentro(it.T, cotas[it.ctx], `T ${it.ctx}`);
    const R = L.resto2(it);
    assert.ok(Number.isInteger(R) && R >= 10 && R <= it.T * 0.6, `resto ${R} de ${it.T}`);
    // Segundo camino: restar paso a paso con números.
    let queda = it.T;
    const [a, b] = it.f;
    if (it.tipo === 'resto') queda -= it.T * a[0] / a[1];
    if (it.tipo === 'dos') queda -= it.T * a[0] / a[1] + it.T * b[0] / b[1];
    if (it.tipo === 'delresto') { queda -= it.T * a[0] / a[1]; queda -= queda * b[0] / b[1]; }
    assert.ok(Math.abs(queda - R) < 1e-9, `${queda} vs ${R}`);
    assert.equal(L.respuesta2(it).n, it.T);
    if (it.tipo === 'dos') assert.ok(a[0] / a[1] + b[0] / b[1] <= 5 / 6 + 1e-12);
    const errs = L.errores2(it);
    assert.ok(errs.length >= 3);
    const valores = [L.respuesta2(it), ...errs.map(e => e.valor)];
    for (let i = 0; i < valores.length; i++) {
      for (let j = i + 1; j < valores.length; j++) assert.ok(!L.frIgual(valores[i], valores[j]), `${JSON.stringify(it)}: ${i} = ${j}`);
    }
    for (const e of errs) {
      assert.ok(errorValido(e.id) && pistaDe(e.id) && L.nombreError(e.id), e.id);
      assert.equal(L.error2(it, e.valor), e.id);
    }
    assert.equal(L.error2(it, L.fr(it.T)), null);
  }
});

test('ej. 3: la clasificación sale por otro camino y cada opción dice algo preciso', () => {
  const credible = { edades: [6, 16], alumnos: [9, 15], mochila: [2, 10], jardin: [5, 25] };
  const increible = { edades: [110, 140], jardin: [300, 900] };
  for (const it of generarN(L.generar3, 4)) {
    const v = L.solucion3(it);
    const val = v.n / v.d;
    const entera = Number.isInteger(val);
    const buena = L.correcta3(it);
    if (it.kind === 'valida') { assert.ok(entera); dentro(val, credible[it.ctx], `x ${it.ctx}`); assert.equal(buena, 'vale'); }
    if (it.kind === 'fraccion') { assert.ok(!entera && val > 0); dentro(Math.floor(val), credible[it.ctx], `x ${it.ctx}`); assert.equal(buena, 'no-entero'); }
    if (it.kind === 'negativa') { assert.ok(entera && val < 0); assert.equal(buena, 'negativa'); }
    if (it.kind === 'increible') { assert.ok(entera); dentro(val, increible[it.ctx], `x ${it.ctx}`); assert.equal(buena, 'no-creible'); }
    // Cada afirmación es verdad solo en su caso.
    const verdad = {
      vale: entera && val > 0 && val <= (credible[it.ctx][1]),
      'no-entero': !entera,
      negativa: val < 0,
      'no-creible': entera && val > 0 && val > credible[it.ctx][1],
    };
    assert.deepEqual(L.OPCIONES_3.filter(o => verdad[o]), [buena], `${JSON.stringify(it)}`);
    for (const o of L.OPCIONES_3.filter(o => o !== buena)) {
      const e = L.error3(it, o);
      assert.ok(errorValido(e) && pistaDe(e) && L.nombreError(e), e);
    }
    assert.equal(L.error3(it, buena), null);
    // la ecuación del enunciado se cumple con la solución (comprobación con fracciones).
    const e = L.ecuacion3(it);
    assert.ok(L.frIgual(L.frMas(L.fr(e.a * v.n, v.d), L.fr(e.b)), L.fr(e.T)));
  }
  for (const o of L.OPCIONES_3) assert.ok(TXT3[o].es && TXT3[o].en);
});

test('ej. 4: una sola opción con la misma ecuación; las demás, ecuaciones y soluciones distintas', () => {
  const misma = (a, b) => L.equivalentes([a.a, a.b, a.T], [b.a, b.b, b.T]);
  for (const it of generarN(L.generar4, 5)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(it.opciones.filter(o => o.correcta).length, 1);
    const dada = L.ecuacion4(it.dada);
    const eqs = it.opciones.map(L.ecuacion4);
    const iguales = eqs.map((e, i) => (misma(e, dada) ? i : -1)).filter(i => i >= 0);
    assert.deepEqual(iguales, [L.correcta4(it)], `${dada.t} vs ${eqs.map(e => e.t).join(' | ')}`);
    assert.equal(it.opciones[L.correcta4(it)].pl === it.dada.pl, false);
    for (let i = 0; i < 4; i++) {
      if (i === L.correcta4(it)) continue;
      assert.ok(!misma(eqs[i], dada));
      // ninguna otra es equivalente a la dada ni siquiera con la variante x + (x − d)
      assert.ok(eqs[i].t !== dada.t);
      assert.equal(L.error4(it, i), 'otra-ecuacion');
    }
    const textos = it.opciones.map(o => textoOpcion4(o, 'es'));
    assert.equal(new Set(textos).size, 4);
    assert.equal(L.error4(it, L.correcta4(it)), null);
    // realismo: los números comunes entran en las cotas de cada historia
    for (const o of [it.dada, ...it.opciones]) {
      const c = L.PLANTILLAS[o.pl].comun;
      for (const [k, r] of Object.entries(c)) if (k !== 'ok') dentro(o.p[k], r, `${o.pl}.${k}`);
    }
    for (const o of [it.dada, ...it.opciones]) {
      if (o.pl === 'padre-hijo') dentro(o.p.k * o.p.x, [25, 56], 'padre');
      if (['edades', 'reparto', 'cuerda'].includes(o.pl)) dentro(o.p.x, [6, 19], 'x');
    }
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 6), L.clave1, 300);
  variedad(generarN(L.generar2, 7), L.clave2, 100);
  variedad(generarN(L.generar3, 8), L.clave3, 100);
  variedad(generarN(L.generar4, 9), L.clave4, 300);
});

test('todos los modos y plantillas salen', () => {
  const its = generarN(L.generar1, 10);
  assert.deepEqual(new Set(its.map(i => i.modo)), new Set(['numero', 'ecuacion']));
  assert.deepEqual(new Set(its.map(i => i.pl)), new Set(L.NOMBRES_PLANTILLA));
  assert.deepEqual(new Set(generarN(L.generar2, 11).map(i => i.tipo)), new Set(['resto', 'dos', 'delresto']));
  assert.deepEqual(new Set(generarN(L.generar2, 11).map(i => i.ctx)), new Set(['ahorros', 'libro', 'deposito']));
  assert.deepEqual(new Set(generarN(L.generar3, 12).map(i => i.kind)), new Set(['valida', 'fraccion', 'negativa', 'increible']));
  assert.deepEqual(new Set(generarN(L.generar4, 13).map(i => i.fam)), new Set(['dif', 'compra', 'veces']));
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  const casos = [
    [L.generar1, enunciado1, explica1], [L.generar2, enunciado2, explica2], [L.generar3, enunciado3, explica3], [L.generar4, enunciado4, explica4],
  ];
  casos.forEach(([g, en, ex], i) => {
    for (const it of generarN(g, 20 + i, 1500)) {
      for (const idioma of IDIOMAS) {
        const t = en(it, idioma) + ex(it, ctx(idioma));
        assert.ok(limpio(t), t);
        assert.ok(feedback('3', ex(it, ctx(idioma)), ctx(idioma), 'otra-respuesta').includes('<p>'));
      }
    }
  });
  for (const idioma of IDIOMAS) {
    for (const k of Object.keys(TX.pista)) assert.ok(TX.pista[k][idioma], k);
  }
});

test('los enunciados del ej. 1 no dan la solución ni la ecuación', () => {
  for (const it of generarN(L.generar1, 30, 500)) {
    const { buena } = L.ecuaciones(L.PLANTILLAS[it.pl].familia, it.p);
    for (const idioma of IDIOMAS) assert.ok(!enunciado1(it, idioma).includes(buena.t));
  }
});

test('reservado para el papel: los dos casos de la hoja «Before we start» (tarea 78), y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 2);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = generarN(L.generar1, 40, 1)[0];
  assert.equal(L.esReservado(1, it), false);
  CASOS_HOJA.push({ ejercicio: 1, clave: L.clave1(it) });
  try {
    assert.equal(L.esReservado(1, it), true);
    for (let i = 0; i < 2000; i++) assert.notEqual(L.clave1(L.generar1(crearRng(5000 + i))), L.clave1(it));
  } finally { CASOS_HOJA.pop(); }
  assert.equal(L.esReservado(1, it), false);
});

// Tarea 78 (revisión del tema ALG): en el ej. 4 ningún distractor tiene la misma solución que el problema dado (salía en uno de
// cada siete ítems: «5x + 3 = 23» junto a «3x + 3 = 15», las dos con x = 4).
test('ej. 4: los distractores tienen otra solución', () => {
  const rng = crearRng(4078);
  for (let i = 0; i < 3000; i++) {
    const it = L.generar4(rng);
    for (const o of it.opciones.filter(o => !o.correcta)) assert.notEqual(o.p.x, it.dada.p.x, JSON.stringify(it));
  }
});
