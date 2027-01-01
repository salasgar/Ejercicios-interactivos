// Práctica de 2.º «Gráficos estadísticos» (ficha 48 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (cuentas hechas a mano con números JS).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as E from '../practicas/_comun/estadistica.js';
import * as L from '../practicas/2e-graficos/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-graficos/reserva.js';
import { TX, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-graficos/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4, L.generar5];
const CLAVE = [null, L.clave1, L.clave2, L.clave3, L.clave4, L.clave5];
const IDIOMAS = ['es', 'en'];
const valorDe = s => s.valor.num / s.valor.den;
const total = it => it.pares.reduce((s, p) => s + p[p.length - 1], 0);

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.2) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la solución sale de leer la tabla a mano y el texto de la solución la acepta', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar1, 21)) {
    tipos.add(it.tipo);
    const n = total(it), par = it.pares.find(p => p[0] === it.x);
    assert.ok(par && par[1] >= 1 && par[1] < n);
    assert.ok(n >= 10 && n <= 40, `N = ${n}`);
    const s = L.solucion(it);
    assert.equal(valorDe(s), par[1]);
    if (it.tipo === 'sectores') assert.ok(Math.abs(s.pct.num / s.pct.den - 100 * par[1] / n) < 1e-9);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
    assert.ok(L.evaluar(it, s.texto('en'), 'en').acierto);
    assert.equal(L.evaluar(it, String(n + 1000), 'es').acierto, false);
  }
  assert.deepEqual([...tipos].sort(), ['barras', 'poligono', 'sectores']);
});

test('ej. 1: el porcentaje del sector da un número entero de datos y la figura no lo escribe como respuesta', () => {
  for (const it of generarN(L.generar1, 22, 600).filter(x => x.tipo === 'sectores')) {
    const n = total(it);
    assert.ok(E.N_EXACTOS.includes(n), `N = ${n}`);
    const par = it.pares.find(p => p[0] === it.x);
    assert.ok(Number.isInteger(par[1]));
    assert.ok(limpio(L.figura1(it, 'es').svg));
  }
});

test('ej. 2: el ángulo es f · 360 : N, entero, y los datos del sector se recuperan', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar2, 23)) {
    tipos.add(it.tipo);
    const n = total(it), par = it.pares.find(p => p[0] === it.x);
    const angulo = par[1] * 360 / n;
    assert.ok(angulo > 0 && angulo < 360);
    if (it.tipo !== 'datos-pct') assert.ok(Number.isInteger(angulo), `${angulo}`);
    const s = L.solucion(it);
    assert.equal(valorDe(s), it.tipo === 'angulo' ? angulo : par[1]);
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
    assert.ok(L.evaluar(it, s.texto('en'), 'en').acierto);
  }
  assert.deepEqual([...tipos].sort(), ['angulo', 'datos-angulo', 'datos-pct']);
});

test('ej. 2: los errores típicos del ángulo dan un error con nombre', () => {
  let visto = 0;
  for (const it of generarN(L.generar2, 24, 600).filter(x => x.tipo === 'angulo')) {
    const n = total(it), par = it.pares.find(p => p[0] === it.x);
    const r = L.evaluar(it, String(par[1]), 'es');
    assert.equal(r.acierto, false);
    assert.equal(r.error, 'angulo-es-la-frecuencia');
    const pct = 100 * par[1] / n;
    if (pct !== par[1] * 360 / n && Number.isInteger(pct * 10)) { assert.equal(L.evaluar(it, String(pct), 'es').error, 'angulo-es-el-porcentaje'); visto++; }
  }
  assert.ok(visto > 20);
});

test('ej. 3: la solución sale de sumar las barras a mano', () => {
  const tipos = new Set();
  for (const it of generarN(L.generar3, 25)) {
    tipos.add(it.tipo);
    const fs = it.pares.map(p => p[2]), n = fs.reduce((a, b) => a + b, 0), j = it.i;
    const esperado = it.tipo === 'barra' ? fs[j] : it.tipo === 'desde' ? fs.slice(j).reduce((a, b) => a + b, 0) : fs.slice(0, j + 1).reduce((a, b) => a + b, 0);
    const s = L.solucion(it);
    assert.equal(valorDe(s), esperado);
    assert.ok(esperado >= 1 && (it.tipo === 'barra' || esperado < n), `${it.tipo}: ${esperado} de ${n}`);
    assert.ok(n >= 10 && n <= 40, `N = ${n}`);
    for (let k = 1; k < it.pares.length; k++) assert.equal(it.pares[k][0], it.pares[k - 1][1], 'intervalos pegados');
    assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
  }
  assert.deepEqual([...tipos].sort(), ['barra', 'desde', 'hasta']);
});

test('ej. 3: «o más» sin la barra del límite y «menos de» con la barra de más tienen nombre', () => {
  let visto = 0;
  for (const it of generarN(L.generar3, 26, 800)) {
    const fs = it.pares.map(p => p[2]), j = it.i;
    const sinLimite = fs.slice(j + 1).reduce((a, b) => a + b, 0);
    const conDeMas = fs.slice(0, j + 2).reduce((a, b) => a + b, 0);
    if (it.tipo === 'desde') { const r = L.evaluar(it, String(sinLimite), 'es'); if (!r.acierto && sinLimite !== fs[j]) { assert.equal(r.error, 'sin-la-barra-del-limite'); visto++; } }
    if (it.tipo === 'hasta') { const r = L.evaluar(it, String(conDeMas), 'es'); if (!r.acierto && conDeMas !== fs[j] && conDeMas !== total(it)) { assert.equal(r.error, 'con-la-barra-de-mas'); visto++; } }
  }
  assert.ok(visto > 50);
});

test('ej. 4: hay exactamente una opción correcta y los distractores salen de los que no valen (o de los que valen)', () => {
  const modos = new Set();
  for (const it of generarN(L.generar4, 27)) {
    modos.add(it.modo);
    assert.equal(new Set(it.opciones).size, it.opciones.length);
    assert.ok(it.opciones.length >= 3 && it.opciones.length <= 4);
    assert.equal(it.opciones.filter(o => o === it.correcta).length, 1);
    assert.equal(L.correcta(it), it.opciones.indexOf(it.correcta));
    if (it.modo === 'evolucion') { assert.equal(it.correcta, 'lineas'); assert.ok(!it.opciones.includes('barras')); continue; }
    const tipo = E.contexto(it.ctx).tipo;
    const v = E.graficosQueValen({ tipo: tipo === 'cualitativa' ? 'cualitativa' : tipo === 'continua' ? 'continua' : 'discreta' });
    for (const o of it.opciones) assert.ok(!v.dudosos.includes(o), `opción dudosa: ${o}`);
    if (it.modo === 'sirve') { assert.ok(v.validos.includes(it.correcta)); assert.equal(it.opciones.filter(o => v.validos.includes(o)).length, 1); }
    else { assert.ok(v.noValidos.includes(it.correcta)); assert.equal(it.opciones.filter(o => v.noValidos.includes(o)).length, 1); }
  }
  assert.deepEqual([...modos].sort(), ['evolucion', 'no-sirve', 'sirve']);
});

test('ej. 5: la figura tiene exactamente el defecto que se pregunta y la respuesta es única', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar5, 28)) {
    vistos.add(it.engano);
    assert.deepEqual(E.defectos(L.figura5(it, 'es')), [it.engano]);
    assert.deepEqual([...it.opciones].sort(), [...L.ENGANOS_ID].sort());
    assert.equal(it.opciones[L.correcta(it)], it.engano);
  }
  assert.equal(vistos.size, 4);
});

test('ej. 5: una figura sin engaño no tiene defectos', () => {
  for (const it of generarN(L.generar1, 29, 300).filter(x => x.tipo !== 'poligono')) assert.deepEqual(E.defectos(L.figura1(it, 'es')), []);
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  variedad(generarN(L.generar1, 31), L.clave1, 40);
  variedad(generarN(L.generar2, 32), L.clave2, 40);
  variedad(generarN(L.generar3, 33), L.clave3, 40);
  variedad(generarN(L.generar4, 34), L.clave4, 12, 0.1, 0.35);
  variedad(generarN(L.generar5, 35), L.clave5, 40);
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

test('los errores que devuelve evaluar, y los de las opciones, están entre los declarados', () => {
  const conocidos = new Set([...L.ERRORES_USADOS, 'otro-error']);
  for (let k = 1; k <= 3; k++) {
    for (const it of generarN(GEN[k], 40 + k, 300)) {
      for (const c of L.candidatosDe(it)) {
        const r = L.evaluar(it, String(c.valor.num / c.valor.den), 'es');
        if (!r.acierto) assert.ok(conocidos.has(r.error), r.error);
      }
    }
  }
  for (const k of [4, 5]) {
    for (const it of generarN(GEN[k], 45 + k, 300)) {
      it.opciones.forEach((_, i) => { if (i !== L.correcta(it)) assert.ok(conocidos.has(L.errorDe(it, i)), L.errorDe(it, i)); });
    }
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  for (const idioma of IDIOMAS) {
    for (let k = 1; k <= 5; k++) {
      assert.ok(limpio(TX[`ej${k}`].introduccion[idioma]));
      for (const it of generarN(GEN[k], 50 + k, 300)) {
        const t = enunciadoDe(k, it, idioma);
        assert.ok(limpio(t), t.slice(0, 200));
        assert.ok(t.includes('<svg') === (k !== 4 && !(k === 2 && it.tipo === 'angulo')), `${k} ${it.tipo}`);
      }
    }
  }
});

test('el alt de la figura no da la respuesta numérica de las preguntas de lectura', () => {
  for (const it of generarN(L.generar1, 61, 300)) {
    const alt = L.figura1(it, 'es').alt;
    assert.ok(!/\b\d+\s*%/.test(alt) && !/valor|frecuencia de/i.test(alt), alt);
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (let k = 1; k <= 5; k++) for (const it of generarN(GEN[k], 70 + k, 300)) assert.equal(L.esReservado(k, it), false);
});
