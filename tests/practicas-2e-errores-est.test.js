// Práctica de 2.º «Caza el error» (estadística) (ficha 74 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (contar, sumar y ordenar los datos del ítem a mano).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-est/reserva.js';
import * as L from '../practicas/2e-errores-est/logica.js';
import { TX, enunciadoDe, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-est/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const val = o => o.valor.num / o.valor.den;
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Estructura común: cuatro opciones, valores distintos, una buena, tres errores distintos con nombre y pista. */
function estructura(it, errores) {
  assert.equal(it.opciones.length, 4);
  assert.equal(it.opciones.filter(o => o.error === null).length, 1);
  assert.equal(it.opciones[it.correcta].error, null);
  assert.equal(new Set(it.opciones.map(o => val(o))).size, 4, JSON.stringify(it.opciones));
  assert.equal(new Set(it.opciones.map(o => L.textoOpcion(it, o, 'es'))).size, 4);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
}

test('ej. 1: la buena es la frecuencia que sale de contar los datos; las falsas son errores con nombre', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    estructura(it, errores);
    const abs = it.datos.filter(d => d === it.x).length;
    const esperado = it.pide === 'absoluta' ? abs : it.pide === 'relativa' ? abs / it.datos.length : (100 * abs) / it.datos.length;
    assert.ok(cerca(val(it.opciones[it.correcta]), esperado), JSON.stringify(it));
    assert.ok(it.datos.length >= 10 && it.datos.length <= 60 && abs >= 1);
    posiciones[it.correcta]++;
  }
  assert.ok(errores.size >= 5, [...errores].join());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

test('ej. 2: la buena es la suma de las frecuencias de los valores mayores que x', () => {
  const errores = new Set();
  for (const it of generarN(L.generar2, 22)) {
    estructura(it, errores);
    assert.equal(it.tipo, 'mas');
    const esperado = it.pares.filter(([v]) => v > it.x).reduce((s, [, f]) => s + f, 0);
    assert.ok(cerca(val(it.opciones[it.correcta]), esperado), JSON.stringify(it));
    assert.ok(esperado > 0);
  }
  assert.ok(errores.size >= 3, [...errores].join());
});

test('ej. 3: la buena es la media (suma entre número de datos, o ponderada en la tabla)', () => {
  const errores = new Set();
  const tipos = new Set();
  for (const it of generarN(L.generar3, 33)) {
    estructura(it, errores);
    tipos.add(it.tipo);
    let esperado;
    if (it.tipo === 'sueltos') esperado = it.datos.reduce((s, d) => s + d, 0) / it.datos.length;
    else esperado = it.pares.reduce((s, [v, f]) => s + v * f, 0) / it.pares.reduce((s, [, f]) => s + f, 0);
    assert.ok(cerca(val(it.opciones[it.correcta]), esperado), JSON.stringify(it));
  }
  assert.deepEqual([...tipos].sort(), ['sueltos', 'tabla']);
  assert.ok(errores.size >= 4, [...errores].join());
});

test('ej. 4: la buena es la mediana de los datos ordenados; las falsas son otros números con error con nombre', () => {
  const errores = new Set();
  for (const it of generarN(L.generar4, 44)) {
    estructura(it, errores);
    assert.equal(it.pide, 'mediana');
    const o = [...it.datos].sort((a, b) => a - b);
    const m = o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2;
    assert.ok(cerca(val(it.opciones[it.correcta]), m), JSON.stringify(it));
  }
  assert.ok(errores.size >= 3, [...errores].join());
});

test('porcentajes con espacio duro y «%»; el resto, sin unidad; coma decimal en español y punto en inglés', () => {
  for (const it of generarN(L.generar1, 12, 600)) {
    for (const o of it.opciones) {
      const es = L.textoOpcion(it, o, 'es'), en = L.textoOpcion(it, o, 'en');
      if (it.como === 'porcentaje') assert.ok(es.endsWith(`${L.NBSP}%`) && en.endsWith(`${L.NBSP}%`), es);
      else assert.ok(!es.includes('%'), es);
      assert.ok(!en.includes(','), en);
    }
  }
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 300], [L.generar2, L.clave2, 52, 300], [L.generar3, L.clave3, 53, 300], [L.generar4, L.clave4, 54, 300]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; el enunciado avisa de que una sola es correcta', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 600)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        assert.equal((enunciado.match(/forma-respuesta/g) ?? []).length, 1, enunciado);
        assert.ok(/Una de las cuatro|One of the four/.test(enunciado), enunciado);
        for (const o of it.opciones) assert.ok(limpio(L.textoOpcion(it, o, idioma)));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html) && html.length > 30, html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    }
  });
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
  const it4 = L.generar4(crearRng(7944));
  CASOS_HOJA.push({ ejercicio: 4, clave: L.clave4(it4) });
  try {
    assert.equal(L.esReservado(4, it4), true);
    const rng = crearRng(7944);
    for (let i = 0; i < 300; i++) assert.notEqual(L.clave4(L.generar4(rng)), CASOS_HOJA[0].clave);
  } finally { CASOS_HOJA.length = 0; }
});
