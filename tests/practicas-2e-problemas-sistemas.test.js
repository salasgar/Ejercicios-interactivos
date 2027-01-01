// Práctica de 2.º «Problemas con sistemas» (ficha 33 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (buscar la solución probando valores, sin `resolver`).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion, mayorNumero } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-problemas-sistemas/reserva.js';
import * as L from '../practicas/2e-problemas-sistemas/logica.js';
import {
  TX, contexto, enunciado1, enunciado2, enunciado3, feedback, pistaDe, ERRORES_CON_PISTA, textoOpcion3,
} from '../practicas/2e-problemas-sistemas/textos.js';

const N = 3000;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const F = (n, d = 1) => new Fraccion(n, d);

/** Segundo camino: ¿cumple el par la ecuación leída del texto? (sustituye en los dos miembros). */
const cumpleTexto = (texto, x, y) => {
  const q = leerEcuacion(texto).valor;
  return q.izqP.evaluar({ x: F(Math.round(x * 2), 2), y: F(Math.round(y * 2), 2) }).equals(q.derP.evaluar({ x: F(Math.round(x * 2), 2), y: F(Math.round(y * 2), 2) }));
};
/** Busca por fuerza bruta los pares (múltiplos de 0,5 entre −60 y 160) que cumplen las dos ecuaciones. */
const buscar = eqs => {
  const sal = [];
  for (let x2 = -120; x2 <= 320; x2++) for (let y2 = -120; y2 <= 320; y2++) {
    const x = x2 / 2, y = y2 / 2;
    if (eqs.every(([a, b, c]) => a * x + b * y === c)) sal.push([x, y]);
  }
  return sal;
};

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

test('los datos de cada contexto: las ecuaciones las cumple su solución (segundo camino) y está en las cotas de realismo', () => {
  const rng = crearRng(1);
  for (const id of L.CONTEXTOS_IDS) {
    for (const modo of L.MODOS[id]) {
      for (let i = 0; i < 300; i++) {
        const d = L.generarDatos(rng, id, modo);
        const textos = L.textosSistema(d.eqs);
        if (modo === 'sin-solucion') {
          assert.equal(L.resolver(d.eqs), null, textos.join(' | '));
          assert.equal(buscar(d.eqs).length, 0);
        } else {
          assert.ok(textos.every(t => cumpleTexto(t, d.x0, d.y0)), `${id} ${textos.join(' | ')} con ${d.x0}, ${d.y0}`);
          if (i < 20) assert.deepEqual(buscar(d.eqs), [[d.x0, d.y0]], `${id} ${textos.join(' | ')}`);
          assert.ok(L.determinante(d.eqs) !== 0);
          if (modo === 'valida') assert.ok(Number.isInteger(d.x0) && Number.isInteger(d.y0) && d.y0 >= 1 && d.x0 >= 1, id);
          if (modo === 'media') assert.ok(!Number.isInteger(d.x0) && !Number.isInteger(d.y0), id);
          if (modo === 'negativa') assert.ok(d.y0 < 0, id);
        }
        for (const lang of ['es', 'en']) {
          const texto = contexto(d).texto[lang];
          assert.ok(limpio(texto), texto);
          assert.ok(mayorNumero(texto) <= L.COTAS[id].max, `${id}: ${texto}`);
        }
      }
    }
  }
});

test('cotas por contexto: valores creíbles (entradas, billetes, granja, mezcla, edades, rectángulo)', () => {
  const rng = crearRng(2);
  for (let i = 0; i < 1500; i++) {
    const e = L.generarDatos(rng, 'entradas', 'valida');
    assert.ok(e.eqs[0][2] <= 200 && e.eqs[1][0] >= 6 && e.eqs[1][0] <= 12 && e.eqs[1][1] >= 3 && e.eqs[1][1] < e.eqs[1][0], e.eqs.join());
    const b = L.generarDatos(rng, 'billetes', 'valida');
    assert.ok(L.BILLETES.some(([p, q]) => p === b.eqs[1][0] && q === b.eqs[1][1]) && b.eqs[0][2] <= 60);
    const g = L.generarDatos(rng, 'granja', 'valida');
    assert.ok(g.eqs[0][2] <= 80 && g.eqs[1][2] <= 320 && g.eqs[1][2] >= 2 * g.eqs[0][2] && g.eqs[1][2] <= 4 * g.eqs[0][2]);
    const m = L.generarDatos(rng, 'mezcla', 'valida');
    assert.ok(m.eqs[0][2] <= 60 && m.eqs[1][1] <= 20 && m.eqs[1][0] >= 6 && m.eqs[1][0] < m.eqs[1][1]);
    for (const id of ['edades-dif', 'edades-multiplo']) {
      const d = L.generarDatos(rng, id, 'valida');
      assert.ok(d.x0 <= 58 && d.y0 >= 3 && d.y0 <= 18 && d.x0 - d.y0 >= 20 && d.x0 - d.y0 <= 45, `${id} ${d.x0} ${d.y0}`);
    }
    const r = L.generarDatos(rng, 'rectangulo', 'valida');
    assert.ok(r.x0 > r.y0 && r.y0 >= 3 && r.x0 <= 60 && r.eqs[0][2] <= 200);
    const a = L.generarDatos(rng, 'articulos', 'valida');
    const art = L.ARTICULOS[a.par];
    assert.ok(a.x0 >= art.x[0] && a.x0 <= art.x[1] && a.y0 >= art.y[0] && a.y0 <= art.y[1]);
  }
});

test('ej. 1: una opción buena (su solución es la del problema) y tres sistemas distintos con otra solución', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    assert.equal(it.opciones.length, 4);
    const buena = it.opciones[it.correcta];
    assert.deepEqual(buena.eqs, it.d.eqs);
    assert.equal(buena.error, null);
    const claves = it.opciones.map(o => L.textosSistema(o.eqs).join(' & '));
    assert.equal(new Set(claves).size, 4, claves.join(' // '));
    for (const o of it.opciones) {
      if (o.error === null) continue;
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error);
      const otro = L.resolver(o.eqs);
      assert.ok(!otro || !otro.x.equals(F(it.d.x0 * 2, 2)) || !otro.y.equals(F(it.d.y0 * 2, 2)), `${o.error} da la misma solución: ${claves.join(' // ')}`);
      assert.equal(L.error1(it, it.opciones.indexOf(o)), o.error);
    }
    posiciones[it.correcta]++;
  }
  assert.ok(errores.size >= 3, [...errores].join());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

test('ej. 1, 2 y 3: variedad, sin repetidos seguidos, y los contextos salen todos', () => {
  for (const [g, clave, sem] of [[L.generar1, L.clave1, 41], [L.generar2, L.clave2, 42], [L.generar3, L.clave3, 43]]) {
    const items = generarN(g, sem);
    variedad(items, clave, 300);
    assert.equal(new Set(items.map(it => it.d.ctx)).size, L.CONTEXTOS_IDS.filter(c => g === L.generar3 || L.MODOS[c].includes('valida')).length);
  }
});

test('ej. 2: la solución es única y el lector y el error reconocen cada respuesta', () => {
  for (const it of generarN(L.generar2, 21)) {
    const { x, y } = L.solucion2(it);
    assert.ok(x.equals(F(it.d.x0 * 2, 2)) && y.equals(F(it.d.y0 * 2, 2)));
    assert.equal(L.error2(it, x, y), null);
    assert.equal(L.error2(it, y, x), x.equals(y) ? null : 'valores-intercambiados');
    assert.notEqual(L.error2(it, x.sumar(F(1)), y), null);
    assert.equal(L.error2(it, x.sumar(F(1000, 7)), y.sumar(F(1000, 3))), 'otro-error');
  }
  for (const [txt, ok] of [['12', true], ['7,5', true], ['7.5', true], ['−3', true], ['x = 4', true], ['3/2', true], ['', false], ['abc', false], ['1 2', false]]) {
    assert.equal(L.leerValor(txt).ok, ok, txt);
  }
});

test('ej. 2: un par que cumple solo la 1.ª o solo la 2.ª ecuación se nombra así', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar2, 22)) {
    for (const [i, otra] of [[0, 1], [1, 0]]) {
      const [a, b, c] = it.d.eqs[i];
      for (let k = 1; k <= 9; k++) for (const s of [1, -1]) {
        const x = it.d.x0 + s * k;
        if ((c - a * x) % b !== 0) continue;
        const y = (c - a * x) / b;
        const err = L.error2(it, F(x), F(y));
        vistos.add(err);
        const esperado = i === 0 ? 'solo-la-primera-condicion' : 'solo-la-segunda-condicion';
        assert.ok(err === esperado || err === 'valores-intercambiados', `${err} ${L.textosSistema(it.d.eqs)} ${x},${y}`);
        assert.ok(!it.d.eqs[otra] || !L.cumple(it.d.eqs[otra], F(x), F(y)));
      }
    }
  }
  assert.ok(vistos.has('solo-la-primera-condicion') && vistos.has('solo-la-segunda-condicion'));
});

test('ej. 3: una opción buena, coherente con el tipo, y las demás falsas por valor', () => {
  const errores = new Set();
  const tipos = {};
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar3, 31)) {
    tipos[it.tipo] = (tipos[it.tipo] ?? 0) + 1;
    assert.equal(it.opciones.length, 4);
    const buena = it.opciones[it.correcta];
    assert.equal(buena.error, null);
    assert.equal(it.opciones.filter(o => o.error === null).length, 1);
    const textos = it.opciones.map(o => textoOpcion3(it, o, 'es'));
    assert.equal(new Set(textos).size, 4, textos.join(' // '));
    assert.equal(new Set(it.opciones.map(o => textoOpcion3(it, o, 'en'))).size, 4);
    for (const o of it.opciones) {
      if (o.error !== null) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
      if (o.k === 'par') {
        const cumpleTodo = it.d.eqs.every(e => e[0] * o.x + e[1] * o.y === e[2]);
        assert.equal(cumpleTodo, o.error === null && it.tipo === 'valida' || (o.error === 'acepta-el-decimal' || o.error === 'acepta-el-negativo'), `${it.tipo} ${o.error} ${textoOpcion3(it, o, 'es')}`);
      }
    }
    if (it.tipo === 'valida') {
      assert.equal(buena.k, 'par');
      assert.equal(buena.x, it.d.x0);
      assert.equal(buena.y, it.d.y0);
    } else {
      assert.equal(buena.k, 'imposible');
      if (it.tipo === 'sin-solucion') assert.equal(L.resolver(it.d.eqs), null);
      if (it.tipo === 'media') assert.ok(!Number.isInteger(it.d.x0));
      if (it.tipo === 'negativa') assert.ok(it.d.y0 < 0);
    }
    assert.equal(L.error3(it, it.correcta), null);
    posiciones[it.correcta]++;
  }
  assert.equal(Object.keys(tipos).length, 4, JSON.stringify(tipos));
  assert.ok(errores.size >= 8, [...errores].join());
  for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
});

test('los errores con nombre: todos declarados, con nombre en los dos idiomas y pista', () => {
  for (const id of [...L.ERRORES1, ...L.ERRORES2, ...L.ERRORES3]) {
    assert.ok(errorValido(id), id);
    assert.ok(L.nombreError(id).es && L.nombreError(id).en, id);
    assert.ok(pistaDe(id).es && pistaDe(id).en, id);
  }
  assert.ok(ERRORES_CON_PISTA.length >= 12);
});

for (const idioma of ['es', 'en']) {
  test(`enunciados y feedback limpios (${idioma})`, () => {
    for (const [g, f] of [[L.generar1, enunciado1], [L.generar2, enunciado2], [L.generar3, enunciado3]]) {
      for (const it of generarN(g, 51, 600)) {
        const html = f(it, idioma);
        assert.ok(limpio(html), html);
        assert.ok(!/\s,\s|,,|\.\./.test(sinHtml(html)), sinHtml(html));
      }
    }
    assert.ok(feedback('x = 1', '<p>fin</p>', ctx(idioma), 'valores-intercambiados').includes('fin'));
  });
}

test('reserva: nada reservado sale y los casos de hoja no están en el generador', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  for (const [g, e] of [[L.generar1, 1], [L.generar2, 2], [L.generar3, 3]]) {
    for (const it of generarN(g, 61, 500)) assert.equal(L.esReservado(e, it), false);
  }
  const rng = crearRng(62);
  const it = L.generar2(rng);
  assert.equal(L.esReservado(2, it), false);
  assert.ok(/^[0-9a-f]+$/.test(String(L.huellaDe(2, it))) || L.huellaDe(2, it));
});

test('datos de TX: tres ejercicios con nombre y detalle en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 3);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
});

// --- Tarea 79 (revisión del tema SIS) ---------------------------------------------------------------------------------

test('ej. 1 (tarea 79): ningún sistema equivocado lo cumple la solución del problema (tampoco dos ecuaciones proporcionales)', () => {
  let articulos = 0;
  for (const it of generarN(L.generar1, 791, 20000)) {
    for (const o of it.opciones) {
      if (o.error === null) continue;
      const [t1, t2] = L.textosSistema(o.eqs);
      assert.ok(!(cumpleTexto(t1, it.d.x0, it.d.y0) && cumpleTexto(t2, it.d.x0, it.d.y0)), `${t1} & ${t2} con x = ${it.d.x0}, y = ${it.d.y0}`);
    }
    if (it.d.ctx === 'articulos') articulos++;
  }
  assert.ok(articulos > 1000);
  // El caso que lo destapó: 2x + 4y = 6 y 4x + 2y = 6 (x = y = 1); cambiar los números de la 2.ª repetía la 1.ª.
  const mal = L.distractores1([[2, 4, 6], [4, 2, 6]], crearRng(1));
  assert.ok(mal.every(m => !(L.cumple(m.eqs[0], F(1), F(1)) && L.cumple(m.eqs[1], F(1), F(1)))), JSON.stringify(mal));
});

test('textos (tarea 79): el artículo concuerda con el género y la explicación dice por qué no vale según el caso', async () => {
  const { explica1, explica3 } = await import('../practicas/2e-problemas-sistemas/textos.js');
  for (const it of generarN(L.generar1, 792)) {
    const t = sinHtml(enunciado1(it, 'es') + explica1(it, ctx('es')));
    assert.ok(!/\bun (camiseta|gorra|revista)\b/.test(t), t);
    if (it.d.ctx === 'articulos') assert.match(t, /primera compra/);
  }
  assert.ok(!/se pueden vender media/.test(TX.ej3.introduccion.es));
  for (const it of generarN(L.generar3, 793)) {
    for (const idioma of ['es', 'en']) {
      const t = sinHtml(explica3(it, ctx(idioma)));
      if (it.tipo === 'negativa') assert.ok(!/enteras|whole/.test(t), t);
      if (it.tipo === 'media') assert.match(t, /enteras|whole units/);
    }
  }
});
