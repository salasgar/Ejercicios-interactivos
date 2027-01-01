// Práctica de 2.º «Media, mediana y moda» (ficha 49 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (cuentas hechas a mano con números JS).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as E from '../practicas/_comun/estadistica.js';
import * as L from '../practicas/2e-centralizacion/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-centralizacion/reserva.js';
import { TX, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-centralizacion/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4];
const CLAVE = [null, L.clave1, L.clave2, L.clave3, L.clave4];
const IDIOMAS = ['es', 'en'];
const valor = s => s.valor.num / s.valor.den;

const mediaA = d => d.reduce((a, b) => a + b, 0) / d.length;
const ordenados = d => [...d].sort((a, b) => a - b);
const medianaA = d => { const o = ordenados(d), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
const modaA = d => { const c = new Map(); for (const x of d) c.set(x, (c.get(x) ?? 0) + 1); const m = Math.max(...c.values()); return [...c].filter(([, f]) => f === m).map(([x]) => x); };
// Q1 y Q3 de las hojas de cálculo (CUARTIL.INC): posición (n − 1)·k/4 contando desde 0.
const cuartilA = (d, k) => { const o = ordenados(d), p = (o.length - 1) * k / 4, i = Math.floor(p); return o[i] + (p - i) * ((o[i + 1] ?? o[i]) - o[i]); };
const datosDe = it => (it.datos ?? L.datosDePares(it.pares));

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.2) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la media sale de sumar a mano, es exacta y el texto de la solución la acepta', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 21)) {
    vistos.add(it.tipo);
    const d = datosDe(it), esperado = mediaA(d);
    const s = L.solucion(it);
    assert.ok(Math.abs(valor(s) - esperado) < 1e-9, `${valor(s)} ≠ ${esperado}`);
    assert.ok(Math.abs(esperado * 100 - Math.round(esperado * 100)) < 1e-9, 'la media tiene más de dos decimales');
    assert.ok(new Set(d).size >= 3);
    assert.ok(d.length >= 15 && d.length <= 40);
    if (it.tipo === 'sueltos') assert.ok(d.length <= 25);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
    assert.ok(L.evaluar(it, s.texto('en'), 'en').acierto);
  }
  assert.deepEqual([...vistos].sort(), ['sueltos', 'tabla']);
});

test('ej. 2: moda (única) o mediana (par e impar) de datos sueltos, sin ordenar', () => {
  const items = generarN(L.generar2, 22);
  assert.ok(items.some(i => i.pide === 'moda') && items.some(i => i.pide === 'mediana'));
  assert.ok(items.some(i => i.datos.length % 2 === 0) && items.some(i => i.datos.length % 2 === 1));
  let desordenados = 0;
  for (const it of items) {
    const s = L.solucion(it);
    if (it.pide === 'moda') {
      const m = modaA(it.datos);
      assert.equal(m.length, 1);
      assert.equal(valor(s), m[0]);
    } else {
      assert.equal(valor(s), medianaA(it.datos));
    }
    assert.ok(it.datos.length <= 25);
    if (it.datos.some((x, i) => i && x < it.datos[i - 1])) desordenados++;
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
  assert.ok(desordenados > items.length * 0.9, 'los datos salen casi siempre desordenados');
});

test('ej. 3: moda o mediana de la tabla, con sus acumuladas', () => {
  const items = generarN(L.generar3, 23);
  assert.ok(items.some(i => i.pide === 'moda') && items.some(i => i.pide === 'mediana'));
  for (const it of items) {
    const d = L.datosDePares(it.pares), s = L.solucion(it);
    assert.ok(it.pares.length >= 4 && it.pares.length <= 8);
    if (it.pide === 'moda') {
      const m = modaA(d);
      assert.equal(m.length, 1);
      assert.equal(valor(s), m[0]);
    } else {
      assert.equal(valor(s), medianaA(d));
    }
    let acum = 0;
    const t = L.tablaDe(it);
    for (const [k, [, f]] of it.pares.entries()) { acum += f; assert.equal(t.filas[k].F, acum); }
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
});

test('ej. 4: el cuartil sale de la fórmula de la hoja de cálculo y ninguna otra regla discrepa', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 24)) {
    vistos.add(it.k);
    const s = L.solucion(it), n = it.datos.length;
    assert.equal(n % 2, 1);
    assert.ok(n >= 15 && n <= 25);
    assert.ok(Math.abs(valor(s) - cuartilA(it.datos, it.k)) < 1e-9);
    const otras = E.cuartilesOtrasReglas(it.datos);
    for (const par of Object.values(otras)) {
      const v = par[it.k === 1 ? 0 : 1];
      assert.ok(Math.abs(v.num / v.den - valor(s)) < 1e-9, 'otra regla da otro cuartil');
    }
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
  assert.deepEqual([...vistos].sort(), [1, 3]);
});

test('los distractores: distintos de la correcta y entre sí, y cada error con nombre da otro valor', () => {
  for (let k = 1; k <= 4; k++) {
    let con = 0;
    for (const it of generarN(GEN[k], 30 + k, 600)) {
      const s = L.solucion(it), cs = L.candidatosDe(it);
      const vs = cs.map(c => c.valor.num / c.valor.den);
      assert.ok(vs.every(v => Math.abs(v - valor(s)) > 1e-9), 'un distractor vale lo mismo que la correcta');
      assert.equal(new Set(vs.map(v => v.toFixed(9))).size, vs.length, 'dos distractores iguales');
      for (const c of cs) {
        assert.ok(ERRORES_CON_PISTA.includes(c.error), c.error);
        const r = L.evaluar(it, `${c.valor.num}/${c.valor.den}`, 'es');
        assert.equal(r.acierto, false);
        assert.equal(r.error, c.error);
      }
      if (cs.length) con++;
    }
    assert.ok(con > 500, `ej. ${k}: pocos ítems con errores`);
  }
});

test('cada error de cada ejercicio sale alguna vez', () => {
  const vistos = new Set();
  for (let k = 1; k <= 4; k++) for (const it of generarN(GEN[k], 35 + k, 1500)) for (const c of L.candidatosDe(it)) vistos.add(c.error);
  for (const e of L.ERRORES_USADOS) assert.ok(vistos.has(e), `no sale nunca: ${e}`);
});

test('cotas de realismo: los datos caben en su contexto', () => {
  for (let k = 1; k <= 4; k++) {
    for (const it of generarN(GEN[k], 40 + k, 1000)) {
      assert.ok(L.CTX_DISCRETOS.includes(it.ctx));
      const d = datosDe(it);
      assert.ok(E.dentroDeCota(it.ctx, d), `${it.ctx}: ${d}`);
    }
  }
});

test('las respuestas se leen en los dos idiomas (coma, punto y fracción)', () => {
  const it = generarN(L.generar2, 45, 500).find(x => x.pide === 'mediana' && x.datos.length % 2 === 0 && Number.isInteger(medianaA(x.datos) * 2) && !Number.isInteger(medianaA(x.datos)));
  const m = medianaA(it.datos);
  assert.ok(L.evaluar(it, String(m).replace('.', ','), 'es').acierto);
  assert.ok(L.evaluar(it, String(m), 'en').acierto);
  assert.ok(L.evaluar(it, `${m * 2}/2`, 'es').acierto);
  assert.equal(L.leerRespuesta(it, 'abc', 'es').ok, false);
  assert.equal(L.leerRespuesta(it, '', 'es').vacio, true);
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  for (let k = 1; k <= 4; k++) variedad(generarN(GEN[k], 50 + k, N), CLAVE[k], 40);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  assert.equal(ERRORES_CON_PISTA.length, 19);
  for (const e of ERRORES_CON_PISTA) {
    assert.ok(errorValido(e), e);
    const n = L.nombreError(e);
    assert.ok(n?.es && n?.en, `sin nombre: ${e}`);
    const p = pistaDe(e);
    assert.ok(p?.es && p?.en, `sin pista: ${e}`);
    assert.ok(limpio(p.es) && limpio(p.en));
  }
});

test('los errores que devuelve evaluar están entre los declarados', () => {
  const conocidos = new Set([...L.ERRORES_USADOS, 'otro-error']);
  for (let k = 1; k <= 4; k++) {
    for (const it of generarN(GEN[k], 60 + k, 300)) {
      const r = L.evaluar(it, '987654', 'es');
      assert.equal(r.acierto, false);
      assert.ok(conocidos.has(r.error), r.error);
    }
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  for (const idioma of IDIOMAS) {
    for (let k = 1; k <= 4; k++) {
      assert.ok(limpio(TX[`ej${k}`].introduccion[idioma]));
      for (const it of generarN(GEN[k], 70 + k, 500)) {
        const t = enunciadoDe(k, it, idioma);
        assert.ok(limpio(t), t);
        assert.ok(!/\{n\}/.test(t), t);
      }
    }
  }
});

test('el enunciado no da la respuesta: ni la tabla del ej. 3 trae la mediana escrita', () => {
  for (const it of generarN(L.generar3, 80, 300)) {
    const t = enunciadoDe(3, it, 'es');
    assert.ok(!/Mo =|Me =|mediana =/.test(t), t);
    assert.ok(t.includes('<table'));
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (let k = 1; k <= 4; k++) for (const it of generarN(GEN[k], 90 + k, 300)) assert.equal(L.esReservado(k, it), false);
});
