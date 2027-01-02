// Práctica de 2.º «Tablas de frecuencias» (ficha 47 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (cuentas hechas a mano con números JS).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as L from '../practicas/2e-frecuencias/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-frecuencias/reserva.js';
import { TX, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-frecuencias/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4];
const CLAVE = [null, L.clave1, L.clave2, L.clave3, L.clave4];
const IDIOMAS = ['es', 'en'];
const cuentaA = (datos, x) => datos.filter(d => d === x).length;

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.2) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la solución sale de contar a mano, y el texto de la solución la acepta', () => {
  for (const it of generarN(L.generar1, 21)) {
    const f = cuentaA(it.datos, it.x), n = it.datos.length;
    assert.ok([10, 20, 25].includes(n));
    assert.ok(f >= 2 && f < n);
    const s = L.solucion(it);
    const esperado = it.pide === 'absoluta' ? f : it.pide === 'relativa' ? f / n : 100 * f / n;
    assert.ok(Math.abs(s.valor.num / s.valor.den - esperado) < 1e-9, `${it.pide}: ${s.valor.num}/${s.valor.den} ≠ ${esperado}`);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
    assert.ok(L.evaluar(it, s.texto('en'), 'en').acierto);
  }
});

test('ej. 1: la relativa se acepta como decimal, fracción o porcentaje; un número suelto mal puesto no vale', () => {
  const it = generarN(L.generar1, 22).find(x => x.pide === 'relativa');
  const f = cuentaA(it.datos, it.x), n = it.datos.length;
  assert.ok(L.evaluar(it, `${f}/${n}`, 'es').acierto);
  assert.ok(L.evaluar(it, `${(f / n * 100).toString().replace('.', ',')} %`, 'es').acierto);
  assert.ok(!L.evaluar(it, String(n - f), 'es').acierto);
});

test('ej. 2: la solución sale de sumar a mano la tabla, y el texto de la solución la acepta', () => {
  for (const it of generarN(L.generar2, 23)) {
    const total = it.pares.reduce((s, [, f]) => s + f, 0);
    const cuenta = it.pares.filter(([v]) => (it.tipo === 'menos' ? v < it.x : it.tipo === 'hasta' ? v <= it.x : v > it.x)).reduce((s, [, f]) => s + f, 0);
    assert.ok(cuenta > 0 && cuenta < total);
    const s = L.solucion(it);
    assert.equal(s.valor.num / s.valor.den, cuenta);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
    assert.ok(it.pares.some(([v]) => v === it.x));
  }
});

test('ej. 2: los errores típicos de «menos de» y «o menos» dan un error con nombre', () => {
  let visto = 0;
  for (const it of generarN(L.generar2, 24, 500)) {
    const conValor = it.pares.filter(([v]) => v <= it.x).reduce((s, [, f]) => s + f, 0);
    const sinValor = it.pares.filter(([v]) => v < it.x).reduce((s, [, f]) => s + f, 0);
    if (it.tipo === 'menos') { const r = L.evaluar(it, String(conValor), 'es'); assert.equal(r.acierto, false); assert.ok(['menos-de-con-el-valor', 'acumulada-sin-sumar'].includes(r.error), r.error); visto++; }
    if (it.tipo === 'hasta') { const r = L.evaluar(it, String(sinValor), 'es'); assert.equal(r.acierto, false); assert.ok(['hasta-sin-el-valor', 'acumulada-sin-sumar'].includes(r.error), r.error); visto++; }
  }
  assert.ok(visto > 100);
});

test('ej. 3: la marca es la media de los extremos; en «cuenta» el dato del límite de arriba no entra', () => {
  const items = generarN(L.generar3, 25);
  assert.ok(items.some(it => it.tipo === 'marca') && items.some(it => it.tipo === 'cuenta'));
  for (const it of items) {
    const s = L.solucion(it);
    assert.ok(it.b > it.a);
    if (it.tipo === 'marca') {
      assert.ok(Math.abs(s.valor.num / s.valor.den - (it.a + it.b) / 2) < 1e-9);
    } else {
      const dentro = it.datos.filter(d => d >= it.a && d < it.b).length;
      assert.equal(s.valor.num / s.valor.den, dentro);
      assert.ok(it.datos.includes(it.b), 'hay un dato en el límite de arriba');
      assert.ok(dentro > 0);
    }
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
});

test('ej. 4: cada tipo se resuelve por un camino distinto escrito a mano', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 26)) {
    vistos.add(it.tipo);
    const total = it.pares.reduce((s, [, f]) => s + f, 0);
    assert.ok([10, 20, 25].includes(total));
    const [, f] = it.pares[it.fila];
    assert.ok(f >= 1);
    const s = L.solucion(it);
    const v = s.valor.num / s.valor.den;
    const esperado = {
      resta: f, 'por-h': f, total, resto: it.col === 'h' ? f / total : 100 * f / total,
      acum: f,
    }[it.tipo];
    assert.ok(Math.abs(v - esperado) < 1e-9, `${it.tipo}: ${v} ≠ ${esperado}`);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
  assert.deepEqual([...vistos].sort(), ['acum', 'por-h', 'resta', 'resto', 'total']);
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  for (let k = 1; k <= 4; k++) variedad(generarN(GEN[k], 30 + k), CLAVE[k], 40);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  assert.ok(ERRORES_CON_PISTA.length >= 20);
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
    for (const it of generarN(GEN[k], 40 + k, 300)) {
      for (const c of L.candidatosDe(it)) {
        const r = L.evaluar(it, String(c.valor.num / c.valor.den), 'es');
        if (!r.acierto) assert.ok(conocidos.has(r.error) || r.error === null, r.error);
      }
    }
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  for (const idioma of IDIOMAS) {
    for (let k = 1; k <= 4; k++) {
      assert.ok(limpio(TX[`ej${k}`].introduccion[idioma]));
      for (const it of generarN(GEN[k], 50 + k, 500)) {
        const t = enunciadoDe(k, it, idioma);
        assert.ok(limpio(t), t);
        assert.ok(!/\{n\}/.test(t), t);
      }
    }
  }
});

test('el enunciado del ej. 4 enseña el hueco y no la respuesta', () => {
  for (const it of generarN(L.generar4, 60, 500)) {
    const t = enunciadoDe(4, it, 'es');
    assert.ok(t.includes('class="hueco"'), t);
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (let k = 1; k <= 4; k++) for (const it of generarN(GEN[k], 70 + k, 300)) assert.equal(L.esReservado(k, it), false);
});

// Revisión de la tarea 83 (P2E): con la semilla del barrido, el ítem 14 360 del ej. 3 («cuenta», contexto «salto») no
// encontraba datos en 6000 intentos y `generarDatos` lanzaba; el alumno habría visto «error en el ítem». Ahora se sortea otro.
test('ej. 3: generar no lanza nunca (la secuencia del barrido de la 83, 20 000 ítems)', () => {
  const rng = crearRng(83_000 + 97 * 1 + 3);
  for (let n = 0; n < 20000; n++) assert.doesNotThrow(() => L.generar3(rng), `ítem ${n}`);
});
