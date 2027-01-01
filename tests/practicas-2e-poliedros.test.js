// Práctica de 2.º «Poliedros y cuerpos» (ficha 42 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (fórmulas de clase y reglas de nombres propias).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as C from '../practicas/_comun/cuerpos.js';
import * as L from '../practicas/2e-poliedros/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-poliedros/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4 } from '../practicas/2e-poliedros/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity/.test(t);

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino: las fórmulas de clase.
const formula = spec => {
  const n = spec.tipo === 'cubo' || spec.tipo === 'ortoedro' ? 4 : spec.n;
  return spec.tipo === 'piramide'
    ? { caras: n + 1, aristas: 2 * n, vertices: n + 1 }
    : { caras: n + 2, aristas: 3 * n, vertices: 2 * n };
};

test('ej. 1: recuento por las fórmulas de clase, Euler, y distractores limpios', () => {
  const items = generarN(L.generar1, 11);
  const pedidos = new Set(), tipos = new Set();
  for (const it of items) {
    pedidos.add(it.pedido); tipos.add(`${it.cuerpo.tipo}${it.cuerpo.n ?? ''}`);
    const esp = formula(it.cuerpo);
    assert.equal(L.resultado1(it), esp[it.pedido], JSON.stringify(it));
    assert.equal(esp.caras + esp.vertices, esp.aristas + 2);
    const cands = L.cands1(it);
    const vistos = new Set([L.resultado1(it)]);
    for (const c of cands) {
      assert.ok(!vistos.has(c.valor), `distractor repetido o igual a la correcta (${c.error})`);
      vistos.add(c.valor);
      assert.ok(errorValido(c.error), c.error);
      assert.equal(L.error1(it, c.valor), c.error);
    }
    assert.equal(L.error1(it, L.resultado1(it)), null);
    assert.equal(L.error1(it, 999), 'otro-error');
  }
  assert.equal(pedidos.size, 3);
  assert.equal(tipos.size, 2 + 6 + 6, [...tipos].join()); // cubo, ortoedro, 6 prismas, 6 pirámides
  variedad(items, L.clave1, 40);
  for (const it of items.slice(0, 300)) assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
});

// Segundo camino de la clasificación: reglas propias (no las de cuerpos.js).
function vale(spec, nombre) {
  const t = spec.tipo, obl = Boolean(spec.oblicuo || spec.oblicua);
  const n = t === 'cubo' || t === 'ortoedro' ? 4 : spec.n;
  const lados = { triangular: 3, cuadrangular: 4, pentagonal: 5, hexagonal: 6, heptagonal: 7, octogonal: 8 };
  const esPrisma = ['cubo', 'ortoedro', 'prisma'].includes(t), esPirami = t === 'piramide';
  let m;
  if (nombre === 'poliedro') return esPrisma || esPirami;
  if (nombre === 'cuerpo-revolucion') return ['cilindro', 'cono', 'esfera'].includes(t);
  if (nombre === 'prisma') return esPrisma;
  if (nombre === 'piramide') return esPirami;
  if (nombre === 'cilindro' || nombre === 'cono' || nombre === 'esfera') return t === nombre;
  if (nombre === 'cubo') return t === 'cubo';
  if (nombre === 'ortoedro') return t === 'cubo' || t === 'ortoedro' || (t === 'prisma' && n === 4 && !obl);
  if (nombre === 'tetraedro') return false; // no sale ningún tetraedro regular en el ej. 2
  if (nombre === 'paralelepipedo') return esPrisma && n === 4;
  if (nombre === 'prisma-recto') return esPrisma && !obl;
  if (nombre === 'prisma-oblicuo') return esPrisma && obl;
  if (nombre === 'piramide-recta') return esPirami && !obl;
  if (nombre === 'piramide-oblicua') return esPirami && obl;
  if ((m = /^prisma-(\w+)$/.exec(nombre))) return esPrisma && lados[m[1]] === n;
  if ((m = /^piramide-(\w+)$/.exec(nombre))) return esPirami && lados[m[1]] === n;
  throw new Error(`nombre sin regla: ${nombre}`);
}

test('ej. 2: la correcta vale, los distractores no valen por otro camino, y salen todos los modos y familias', () => {
  const items = generarN(L.generar2, 21);
  const modos = new Set(), familias = new Set();
  for (const it of items) {
    modos.add(it.modo); familias.add(`${it.cuerpo.tipo}${it.cuerpo.n ?? ''}${it.cuerpo.oblicuo || it.cuerpo.oblicua ? 'o' : ''}`);
    assert.ok(vale(it.cuerpo, it.correcta), `${it.correcta} no vale para ${JSON.stringify(it.cuerpo)}`);
    assert.equal(new Set(it.opciones).size, it.opciones.length);
    assert.equal(it.opciones.length, it.modo === 'oblicuidad' ? 2 : 4);
    assert.equal(it.opciones.filter(o => vale(it.cuerpo, o)).length, 1, `más de una opción vale: ${it.opciones} para ${JSON.stringify(it.cuerpo)}`);
    assert.equal(L.correcta2(it), it.opciones.indexOf(it.correcta));
    it.opciones.forEach((o, i) => {
      if (o === it.correcta) return assert.equal(L.error2(it, i), null);
      assert.ok(errorValido(L.error2(it, i)), L.error2(it, i));
    });
    if (it.modo === 'preciso') assert.equal(it.correcta, L.clases2(it).nombreMasPreciso);
    // Un distractor con error con nombre sale con ese nombre.
    for (const d of it.distractores) assert.equal(L.error2(it, it.opciones.indexOf(d.valor)), d.error);
    assert.ok(C.NOMBRES_CUERPO[it.correcta], it.correcta);
    for (const o of it.opciones) assert.ok(C.NOMBRES_CUERPO[o], o);
  }
  assert.deepEqual([...modos].sort(), ['oblicuidad', 'preciso', 'sirve']);
  assert.equal(familias.size, 5 + 12 + 8, [...familias].join());
  variedad(items, L.clave2, 100, 0.05);
  for (const it of items.slice(0, 300)) assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
});

test('ej. 2: un cubo se puede llamar prisma', () => {
  const { validos } = L.clases2({ ej: 2, modo: 'sirve', cuerpo: { tipo: 'cubo', arista: 3 } });
  for (const k of ['prisma', 'prisma-recto', 'paralelepipedo', 'poliedro', 'ortoedro']) assert.ok(validos.includes(k), k);
});

test('ej. 3: Euler por otro camino, datos de poliedros reales y distractores limpios', () => {
  const items = generarN(L.generar3, 31);
  const pedidos = new Set(), solidos = new Set();
  for (const it of items) {
    pedidos.add(it.pedido); solidos.add(it.solido);
    const { caras, aristas, vertices } = it.datos;
    assert.equal(caras + vertices, aristas + 2);
    assert.equal(L.resultado3(it), it.datos[it.pedido]);
    const dado = L.dados3(it);
    assert.equal(dado[it.pedido], null);
    assert.equal(Object.values(dado).filter(x => x === null).length, 1);
    const vistos = new Set([L.resultado3(it)]);
    for (const c of L.cands3(it)) {
      assert.ok(!vistos.has(c.valor), `distractor repetido (${c.error})`);
      vistos.add(c.valor);
      assert.ok(errorValido(c.error), c.error);
      assert.equal(L.error3(it, c.valor), c.error);
    }
    assert.equal(L.error3(it, L.resultado3(it)), null);
  }
  assert.equal(pedidos.size, 3);
  assert.equal(solidos.size, L.POLIEDROS3.length);
  variedad(items, L.clave3, 3 * L.POLIEDROS3.length, 0.1, 0.1); // espacio pequeño: el motor evita los repetidos seguidos
});

test('ej. 4: los cinco poliedros regulares, con sus caras y polígonos, y distractores falsos', () => {
  const datos = { tetraedro: [4, 'triangulo'], cubo: [6, 'cuadrado'], octaedro: [8, 'triangulo'], dodecaedro: [12, 'pentagono'], icosaedro: [20, 'triangulo'] };
  const items = generarN(L.generar4, 41);
  const preguntas = new Set(), solidos = new Set();
  for (const it of items) {
    preguntas.add(it.pregunta); solidos.add(it.solido);
    const [caras, poligono] = datos[it.solido];
    const esperada = { nombre: it.solido, caras: String(caras), poligono }[it.pregunta];
    assert.equal(it.correcta, esperada);
    assert.equal(new Set(it.opciones).size, 4);
    assert.equal(it.opciones.filter(o => o === esperada).length, 1);
    assert.equal(L.correcta4(it), it.opciones.indexOf(esperada));
    it.opciones.forEach((o, i) => {
      if (o === esperada) return assert.equal(L.error4(it, i), null);
      assert.ok(errorValido(L.error4(it, i)), L.error4(it, i));
      if (it.pregunta === 'caras') assert.notEqual(Number(o), caras);
    });
  }
  assert.equal(preguntas.size, 3);
  assert.equal(solidos.size, 5);
  variedad(items, L.clave4, 15, 0.15, 0.12);
  for (const it of items.slice(0, 100)) assert.ok(limpio(figura(it, 'es').alt) && limpio(figura(it, 'en').alt));
});

test('lectura: solo números enteros, con o sin la palabra', () => {
  assert.deepEqual(L.leerRespuesta('12'), { ok: true, valor: 12 });
  assert.deepEqual(L.leerRespuesta(' 12 aristas '), { ok: true, valor: 12 });
  assert.deepEqual(L.leerRespuesta('8 vertices'), { ok: true, valor: 8 });
  assert.deepEqual(L.leerRespuesta('6 faces'), { ok: true, valor: 6 });
  for (const malo of ['', 'abc', '1,5', '12.5', '-3', '1e3']) assert.equal(L.leerRespuesta(malo).ok, false, malo);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id), id);
    assert.ok(L.nombreError(id), id);
    assert.ok(ERRORES_CON_PISTA.includes(id));
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), id);
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  const fs = [enunciado1, enunciado2, enunciado3, enunciado4];
  [L.generar1, L.generar2, L.generar3, L.generar4].forEach((g, i) => {
    for (const it of generarN(g, 50 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
  const v = { ej: 1, cuerpo: { tipo: 'cubo', arista: 3 }, pedido: 'vertices' };
  assert.ok(/Cuántos vértices/.test(enunciado1(v, 'es')));
  assert.ok(/Cuántas aristas/.test(enunciado1({ ...v, pedido: 'aristas' }, 'es')));
  assert.ok(/Cuántas caras/.test(enunciado1({ ...v, pedido: 'caras' }, 'es')));
});

test('reserva: sin casos de hoja ni de examen, y un caso reservado no sale', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = generarN(L.generar1, 3, 1)[0];
  assert.equal(L.esReservado(1, it), false);
  CASOS_HOJA.push({ ejercicio: 1, clave: L.clave1(it) });
  try {
    assert.equal(L.esReservado(1, it), true);
    for (const x of generarN(L.generar1, 3, 500)) assert.notEqual(L.clave1(x), L.clave1(it));
  } finally { CASOS_HOJA.length = 0; }
  HUELLAS_EXAMEN.add(L.huellaDe(1, it));
  try { assert.equal(L.esReservado(1, it), true); } finally { HUELLAS_EXAMEN.clear(); }
});
