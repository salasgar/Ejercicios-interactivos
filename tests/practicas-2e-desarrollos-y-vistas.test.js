// Práctica de 2.º «Desarrollos y vistas» (ficha 65 del reparto P2E): fuerza bruta (3000 ítems por ejercicio, semillas
// fijas) con un segundo camino independiente para cada ejercicio.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as C from '../practicas/_comun/cuerpos.js';
import * as L from '../practicas/2e-desarrollos-y-vistas/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-desarrollos-y-vistas/reserva.js';
import {
  TX, pistaDe, nombreDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, figura1, figuraCuerpo2, figuraOpcion2,
  figuraCuerpo3, figuraOpcion3, etiquetaOpcion1,
} from '../practicas/2e-desarrollos-y-vistas/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

// Tabla escrita a mano (segundo camino del ej. 1): figura|eje → cuerpo.
const TABLA1 = {
  'rectangulo|lado-vertical': 'cilindro', 'rectangulo|lado-horizontal': 'cilindro', 'rectangulo|mediana': 'cilindro',
  'triangulo-rectangulo|cateto-vertical': 'cono', 'triangulo-rectangulo|cateto-horizontal': 'cono', 'triangulo-rectangulo|hipotenusa': 'doble-cono',
  'semicirculo|diametro': 'esfera', 'cuarto-circulo|radio': 'semiesfera', 'triangulo-isosceles|altura': 'cono',
  'trapecio-rectangulo|lado-perpendicular': 'tronco-cono', 'rectangulo-separado|lado-vertical': 'cilindro-hueco',
};

test('ej. 1: el cuerpo sale de una tabla a mano, una sola opción vale y cada error nombra la confusión', () => {
  const items = generarN(L.generar1, 21);
  const cuerpos = new Set(), errores = new Set();
  for (const it of items) {
    const esperado = TABLA1[`${it.spec.figura}|${it.spec.eje}`];
    assert.ok(esperado, JSON.stringify(it.spec));
    assert.equal(L.solucion1(it), esperado);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4, 'opciones repetidas');
    assert.equal(it.opciones.filter(k => k === esperado).length, 1);
    assert.equal(it.opciones[it.correcta], esperado);
    cuerpos.add(esperado);
    assert.equal(L.error1(it, it.correcta), null);
    it.opciones.forEach((_, i) => {
      if (i === it.correcta) return;
      const e = L.error1(it, i);
      assert.ok(L.ERRORES1.includes(e), e);
      errores.add(e);
    });
    for (const v of Object.values(it.spec).slice(2)) assert.ok(v >= L.COTAS1.min && v <= L.COTAS1.max, `cota ${JSON.stringify(it.spec)}`);
    if (it.spec.eje === 'hipotenusa') assert.ok([[3, 4], [4, 3], [6, 8], [8, 6]].some(([b, h]) => b === it.spec.base && h === it.spec.altura));
    assert.ok(limpio(figura1(it, 'es').alt + figura1(it, 'en').alt));
    for (const k of it.opciones) assert.ok(C.NOMBRES_CUERPO[k], k);
  }
  assert.equal(cuerpos.size, 7);
  for (const e of ['cono-por-cilindro', 'cilindro-por-cono', 'semiesfera-por-esfera', 'esfera-por-semiesfera']) assert.ok(errores.has(e), `nunca sale ${e}`);
  variedad(items, L.clave1, 300);
});

test('ej. 2: una sola opción cumple lo que se pide según C.cierra, sin duplicados y con defectos distintos', () => {
  const items = generarN(L.generar2, 22);
  const defectos = new Set(), tipos = new Set(); let noCierra = 0;
  for (const it of items) {
    tipos.add(it.cuerpo.tipo);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones.map(o => o.clave)).size, 4, 'desarrollos repetidos');
    const cierran = it.opciones.map(o => C.cierra(o.d).cierra);
    const cuantos = cierran.filter(Boolean).length;
    if (it.modo === 'cierra') {
      assert.equal(cuantos, 1, 'solo uno cierra');
      assert.equal(cierran[it.correcta], true);
    } else {
      noCierra++;
      assert.equal(it.cuerpo.tipo, 'cubo');
      assert.equal(cuantos, 3);
      assert.equal(cierran[it.correcta], false);
    }
    assert.equal(L.error2(it, it.correcta), null);
    it.opciones.forEach((o, i) => {
      if (i === it.correcta) return;
      const e = L.error2(it, i);
      assert.ok(L.ERRORES2.includes(e), e);
      defectos.add(e);
      if (it.modo === 'cierra') assert.equal(e, `desarrollo-${o.defecto}`);
    });
    if (it.modo === 'cierra') assert.equal(new Set(it.opciones.filter((_, i) => i !== it.correcta).map(o => o.defecto)).size >= 2, true);
    assert.ok(limpio(figuraCuerpo2(it, 'es').alt + figuraOpcion2(it, 0, 'en').alt));
    assert.ok(!/cierra|fold/i.test(figuraOpcion2(it, 0, 'es').alt));
  }
  assert.ok(noCierra > 0 && noCierra < items.length);
  assert.ok(tipos.size >= 6, [...tipos].join());
  variedad(items, L.clave2, 200);
});

test('ej. 3: solo la opción correcta es la vista pedida (C.vistas) y ninguna otra coincide ni se le parece', () => {
  const items = generarN(L.generar3, 23, 1500);
  const errores = new Set(), tipos = new Set(), cuales = new Set();
  for (const it of items) {
    cuales.add(it.cual);
    tipos.add(it.ent.alturas ? 'policubo' : it.ent.cuerpo.tipo);
    if (it.ent.alturas) assert.ok(L.policuboValido(it.ent.alturas), JSON.stringify(it.ent));
    const pedida = C.vistas(L.entradaDeVista(it.ent))[it.cual].clave;
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones.map(o => o.clave)).size, 4, 'vistas repetidas');
    it.opciones.forEach((o, i) => {
      const real = C.vistas(L.entradaDeVista(o.ent))[o.cual].clave;
      assert.equal(real, o.clave);
      assert.equal(o.clave === pedida, i === it.correcta, `la opción ${i} ${JSON.stringify(o.ent)} ${o.cual}`);
    });
    assert.equal(L.error3(it, it.correcta), null);
    it.opciones.forEach((o, i) => { if (i !== it.correcta) { assert.ok(L.ERRORES3.includes(L.error3(it, i))); errores.add(L.error3(it, i)); } });
    assert.ok(limpio(figuraCuerpo3(it, 'es').alt + figuraOpcion3(it, 1, 'en').alt));
  }
  assert.equal(cuales.size, 3);
  assert.ok(tipos.has('policubo') && tipos.size >= 4, [...tipos].join());
  assert.ok(errores.has('vista-de-otro-cuerpo') && errores.has('vista-reflejada') && errores.has('alzado-por-planta'), [...errores].join());
  variedad(items, L.clave3, 200);
});

test('ej. 3: los policubos tienen entre 4 y 10 cubos, una sola pieza y sin filas ni columnas vacías', () => {
  assert.equal(L.policuboValido([[1, 1], [1, 1]]), true);
  assert.equal(L.policuboValido([[1, 0, 1], [0, 0, 0]]), false);
  assert.equal(L.policuboValido([[1, 0], [0, 1]]), false);
  assert.equal(L.policuboValido([[1, 1]]), false);
  assert.equal(L.policuboValido([[4, 1], [1, 1]]), false);
  for (const it of generarN(L.generar3, 24, 500)) {
    if (!it.ent.alturas) continue;
    const n = it.ent.alturas.flat().reduce((s, h) => s + h, 0);
    assert.ok(n >= 4 && n <= 10);
  }
});

test('ej. 2 y 3: la mutación del defecto cambia el resultado (la comprobación no es vacía)', () => {
  const cubo = C.cuerpo({ tipo: 'cubo', arista: 3 });
  const buena = C.desarrolloDe(cubo);
  assert.equal(C.cierra(buena).cierra, true);
  const malos = C.desarrollosQueNoCierran(cubo);
  assert.ok(malos.length >= 3 && malos.every(d => !C.cierra(d).cierra));
  assert.notEqual(C.vistas({ alturas: [[2, 1], [1, 1]] }).planta.clave, C.vistas({ alturas: [[2, 1], [1, 1]] }).alzado.clave);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id) === id, id);
    const n = nombreDe(id);
    assert.ok(n?.es && n?.en, id);
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en, `sin pista: ${id}`);
  }
  assert.deepEqual([...ERRORES_CON_PISTA].sort(), [...L.ERRORES_USADOS].sort());
  assert.equal(new Set(L.ERRORES_USADOS).size, L.ERRORES_USADOS.length);
});

test('los enunciados, las opciones y las introducciones salen limpios en es y en', () => {
  for (const idioma of ['es', 'en']) {
    for (const [f, gen] of [[enunciado1, L.generar1], [enunciado2, L.generar2], [enunciado3, L.generar3]]) {
      for (const it of generarN(gen, 31, 300)) {
        const t = f(it, idioma);
        assert.ok(limpio(t) && t.length > 20, t);
        if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), t);
      }
    }
    for (const it of generarN(L.generar1, 32, 300)) for (let i = 0; i < 4; i++) assert.ok(limpio(etiquetaOpcion1(it, i, idioma)));
    for (const ej of ['ej1', 'ej2', 'ej3']) assert.ok(limpio(TX[ej].introduccion[idioma]) && TX[ej].introduccion[idioma].length > 50);
  }
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
});

test('reserva: sin casos de hoja ni de examen y el generador no los saca', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const [n, gen] of [[1, L.generar1], [2, L.generar2], [3, L.generar3]]) {
    for (const it of generarN(gen, 40 + n, 300)) assert.equal(L.esReservado(n, it), false);
  }
  const it = generarN(L.generar1, 50, 1)[0];
  const h = L.huellaDe(1, it);
  HUELLAS_EXAMEN.add(h);
  assert.equal(L.esReservado(1, it), true);
  HUELLAS_EXAMEN.delete(h);
  CASOS_HOJA.push({ ejercicio: 1, clave: L.clave1(it) });
  assert.equal(L.esReservado(1, it), true);
  CASOS_HOJA.pop();
  assert.equal(L.esReservado(1, it), false);
});
