// Práctica de 2.º «Caza el error» (sistemas) (ficha 70 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con segundos caminos independientes (sustituir en las ecuaciones, no usar la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-sis/reserva.js';
import * as L from '../practicas/2e-errores-sis/logica.js';
import { TX, enunciadoDe, textoOpcion, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-sis/textos.js';
import { resolver } from '../practicas/2e-problemas-sistemas/logica.js';

const N = 3000;
const F = (n, d = 1) => new Fraccion(n, d);
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** ¿La opción de despeje hace cierta la ecuación para x = 0, 1, 2, 3? (segundo camino: sustituir con fracciones). */
const despejeCierto = (it, o) => [0, 1, 2, 3].every(x => {
  const k = o.forma === 'solo' ? F(o.p) : F(o.p, o.d);
  const y = k.multiplicar(F(x)).sumar(F(o.q, o.d));
  return F(it.a).multiplicar(F(x)).sumar(F(it.b).multiplicar(y)).equals(F(it.c));
});

test('ej. 1: solo la opción buena despeja bien la y; las tres falsas son errores con nombre y distintas entre sí', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    assert.equal(it.opciones.length, 4);
    assert.ok(Math.abs(it.a) <= L.COTAS.coeficiente && [2, 3, 4, 5, -2, -3].includes(it.b) && Math.abs(it.c) <= 12 && it.c !== 0);
    assert.equal(it.opciones.filter(o => despejeCierto(it, o)).length, 1, JSON.stringify(it));
    assert.ok(despejeCierto(it, it.opciones[it.correcta]));
    assert.equal(it.opciones[it.correcta].error, null);
    const textos = it.opciones.map(o => L.textoDespeje(o, 'es'));
    assert.equal(new Set(textos).size, 4, textos.join(' // '));
    assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
    for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
    posiciones[it.correcta]++;
  }
  assert.equal(errores.size, 4, [...errores].join());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

/** Segundo camino del ej. 2: la ecuación «A x = C» que sale de sumar o restar las dos y cuya raíz es la x buena. */
test('ej. 2: solo la opción buena es consecuencia del sistema; las falsas no tienen como raíz la x del sistema', () => {
  const errores = new Set();
  for (const it of generarN(L.generar2, 22)) {
    const [[a1, b1, c1], [a2, b2, c2]] = L.sistemaDe(it);
    assert.ok(a1 * it.x0 + b1 * it.y0 === c1 && a2 * it.x0 + b2 * it.y0 === c2, 'la solución elegida cumple el sistema');
    assert.ok(b1 === -b2 || b1 === b2);
    assert.equal(it.s, b1 === -b2 ? 1 : -1);
    const buenas = it.opciones.filter(o => o.A * it.x0 === o.C);
    assert.equal(buenas.length, 1, JSON.stringify(it));
    assert.equal(buenas[0], it.opciones[it.correcta]);
    assert.equal(it.opciones[it.correcta].error, null);
    for (const o of it.opciones) {
      assert.notEqual(o.A, 0);
      if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
    }
    assert.equal(new Set(it.opciones.map(o => L.textoReduccion(o))).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.error)).size, 4);
    // Se elimina la y: al sumar (o restar) no queda y; comprobación de la buena por el otro camino
    const sumaA = a1 + it.s * a2, sumaB = b1 + it.s * b2, sumaC = c1 + it.s * c2;
    assert.equal(sumaB, 0);
    assert.deepEqual([it.opciones[it.correcta].A, it.opciones[it.correcta].C], [sumaA, sumaC]);
    assert.ok(Math.abs(it.x0) <= 6 && Math.abs(it.y0) <= 6 && Math.abs(a1) <= 5 && Math.abs(a2) <= 5 && Math.abs(b1) <= 5);
  }
  assert.deepEqual([...errores].sort(), [...L.ERRORES2].sort());
});

test('ej. 3: solo el par bueno cumple las dos ecuaciones; cada falsa falla con su error (la del primero cumple solo la primera…)', () => {
  const errores = new Set();
  const cumple = (it, o) => [it.a1 * o.x + it.b1 * o.y === it.c1, it.a2 * o.x + it.b2 * o.y === it.c2];
  for (const it of generarN(L.generar3, 33)) {
    assert.equal(it.opciones.filter(o => cumple(it, o).every(Boolean)).length, 1, JSON.stringify(it));
    assert.deepEqual(cumple(it, it.opciones[it.correcta]), [true, true]);
    assert.equal(new Set(it.opciones.map(o => `${o.x},${o.y}`)).size, 4);
    for (const o of it.opciones) {
      if (!o.error) continue;
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error);
      const [c1, c2] = cumple(it, o);
      if (o.error === 'solo-la-primera') assert.deepEqual([c1, c2], [true, false]);
      if (o.error === 'solo-la-segunda') assert.deepEqual([c1, c2], [false, true]);
      assert.ok(!(c1 && c2));
      if (o.error === 'x-e-y-cambiadas') assert.deepEqual([o.x, o.y], [it.y0, it.x0]);
      if (o.error === 'signo-de-x') assert.deepEqual([o.x, o.y], [-it.x0, it.y0]);
      if (o.error === 'signo-de-y') assert.deepEqual([o.x, o.y], [it.x0, -it.y0]);
    }
    const s = resolver([[it.a1, it.b1, it.c1], [it.a2, it.b2, it.c2]]);
    assert.ok(s.x.equals(F(it.x0)) && s.y.equals(F(it.y0)), 'solución única');
  }
  assert.ok(errores.size === 5, [...errores].join());
});

test('ej. 4: el sistema bueno es el del problema y los tres falsos tienen otra solución (el ejercicio es el de la práctica de problemas)', () => {
  const errores = new Set();
  for (const it of generarN(L.generar4, 44, 1500)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(it.opciones[it.correcta].error, null);
    for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(L.nombreError(o.error) && pistaDe(o.error), o.error); }
  }
  assert.equal(errores.size, 4);
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 300], [L.generar2, L.clave2, 52, 300], [L.generar3, L.clave3, 53, 300], [L.generar4, L.clave4, 54, 300]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones acaban con la buena', () => {
  const generadores = [L.generar1, L.generar2, L.generar3, L.generar4];
  for (const idioma of ['es', 'en']) {
    generadores.forEach((g, i) => {
      const ej = i + 1;
      for (const it of generarN(g, 60 + ej, 600)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        if (ej < 4) for (const o of it.opciones) assert.ok(limpio(textoOpcion[ej](it, o, idioma)), textoOpcion[ej](it, o, idioma));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    });
  }
});

test('división con «:» en español y «÷» en inglés; el signo menos es «−»', () => {
  for (const it of generarN(L.generar1, 70, 400)) {
    for (const o of it.opciones) {
      const es = L.textoDespeje(o, 'es'), en = L.textoDespeje(o, 'en');
      assert.ok(!es.includes('÷') && !en.includes(':'), `${es} | ${en}`);
      assert.ok(!/-\d|-x|\(-/.test(es), es);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
    assert.ok(TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const it = L.generar1(crearRng(1));
  assert.equal(L.esReservado(1, it), false);
  const it2 = L.generar2(crearRng(2));
  HUELLAS_EXAMEN.add(L.huellaDe(2, it2));
  try {
    assert.equal(L.esReservado(2, it2), true);
    for (const i of generarN(L.generar2, 2, 300)) assert.notEqual(L.clave2(i), L.clave2(it2));
  } finally { HUELLAS_EXAMEN.delete(L.huellaDe(2, it2)); }
  CASOS_HOJA.push({ ejercicio: 3, clave: L.clave3(L.generar3(crearRng(3))) });
  try {
    const c = CASOS_HOJA[0].clave;
    for (const i of generarN(L.generar3, 3, 300)) assert.notEqual(L.clave3(i), c);
  } finally { CASOS_HOJA.length = 0; }
});

test('ej. 4 (tarea 79): también consulta la reserva de esta práctica', () => {
  const it = L.generar4(crearRng(7944));
  CASOS_HOJA.push({ ejercicio: 4, clave: L.clave4(it) });
  try {
    assert.equal(L.esReservado(4, it), true);
    const rng = crearRng(7944);
    for (let i = 0; i < 300; i++) assert.notEqual(L.clave4(L.generar4(rng)), CASOS_HOJA[0].clave);
  } finally { CASOS_HOJA.length = 0; }
});
