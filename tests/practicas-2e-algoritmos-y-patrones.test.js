// Práctica de 2.º «Patrones y algoritmos» (ficha 60 del reparto P2E): fuerza bruta (3000 ítems por ejercicio, semillas fijas)
// con un segundo camino independiente para cada ejercicio.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { patron } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-algoritmos-y-patrones/reserva.js';
import * as L from '../practicas/2e-algoritmos-y-patrones/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe, ERRORES_CON_PISTA,
  diagrama, textoCambio,
} from '../practicas/2e-algoritmos-y-patrones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const F = (n, d = 1) => new Fraccion(n, d);

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function comprobarNombres(ids) {
  for (const id of ids) {
    assert.ok(errorValido(id), id);
    assert.ok(L.nombreError(id), `sin nombre: ${id}`);
    assert.ok(pistaDe(id), `sin pista: ${id}`);
  }
  assert.equal(new Set(ids).size, ids.length);
}

// Intérprete independiente: cada paso es [op, n] y se ejecuta con un switch, sin usar `correr`.
const paso = (x, { o, n }) => { switch (o) { case '+': return x + n; case '-': return x - n; default: return x * n; } };
function simular(prog, x) {
  if (prog.tipo === 'cond') { let v = x; for (const p of (x > prog.k ? prog.si : prog.no)) v = paso(v, p); return v; }
  let v = x;
  for (let vuelta = 0; vuelta < (prog.tipo === 'bucle' ? prog.veces : 1); vuelta++) for (const p of prog.cuerpo) v = paso(v, p);
  return v;
}

test('ej. 1: los términos salen de a·n + b, las figuras cuentan lo mismo y las cotas se respetan', () => {
  for (const it of generarN(L.generar1, 11)) {
    const C = L.COTAS[it.fuente];
    assert.ok(it.a >= C.a[0] && it.a <= C.a[1] && it.a !== 0 && it.b >= C.b[0] && it.b <= C.b[1], JSON.stringify(it));
    const t = L.terminosVistos(it);
    for (let i = 1; i < t.length; i++) assert.equal(t[i] - t[i - 1], it.a);
    assert.equal(t[0], it.a + it.b);
    if (it.fuente === 'figuras') {
      const fig = patron({ a: it.a, b: it.b, figuras: [1, 2, 3, 4], resaltar: false });
      assert.deepEqual(fig.datos.cuadrados, t, JSON.stringify(it));
    }
    if (it.modo === 'posicion') {
      assert.ok(it.K >= C.K[0] && it.K <= C.K[1]);
      assert.equal(L.valorEnK(it), t[0] + (it.K - 1) * it.a);
      assert.ok(L.error1(it, F(L.valorEnK(it))) === null);
    } else {
      const leido = L.leerTermino(`${it.a}n ${it.b < 0 ? '-' : '+'} ${Math.abs(it.b)}`);
      assert.ok(leido.ok && L.error1(it, leido.valor) === null, JSON.stringify(it));
    }
    const errs = L.errores1(it);
    assert.ok(errs.length >= 1);
    for (const e of errs) assert.notEqual(L.error1(it, e.valor), null);
    if (it.fuente === 'numeros') assert.ok(Math.abs(t[0]) <= 30);
  }
});

test('ej. 2: el resultado coincide con un intérprete independiente y las equivocadas difieren', () => {
  const vistos = { lineal: 0, cond: 0, bucle: 0 };
  for (const it of generarN(L.generar2, 22)) {
    const r = simular(it.prog, it.x0);
    assert.equal(L.resultado2(it), r);
    assert.ok(Math.abs(r) <= 2000, JSON.stringify(it));
    assert.ok(!L.numerosMostrados(it.prog, it.x0).includes(r), `la respuesta se ve en el enunciado: ${JSON.stringify(it)}`);
    assert.equal(L.error2(it, F(r)), null);
    for (const e of L.errores2(it)) { assert.notEqual(e.valor, r); assert.notEqual(L.error2(it, F(e.valor)), null); }
    if (it.prog.tipo === 'bucle') assert.ok(it.prog.veces >= 2 && it.prog.veces <= 4);
    if (it.prog.tipo === 'cond') { const C = L.COTAS.condicion; assert.ok(it.prog.k >= C.k[0] && it.prog.k <= C.k[1] && it.x0 <= C.x0[1]); }
    vistos[it.prog.tipo]++;
  }
  for (const v of Object.values(vistos)) assert.ok(v > 300, JSON.stringify(vistos));
});

test('ej. 3: exactamente una opción da el resultado pedido, por simulación', () => {
  for (const it of generarN(L.generar3, 33)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(simular(it.prog, it.x0), it.R);
    assert.notEqual(it.R, it.T);
    let buenas = 0;
    const textos = new Set();
    for (const o of it.opciones) {
      const m = o.mod;
      const c = structuredClone(it.prog);
      if (m.t === 'numero') c.cuerpo[m.i].n = m.nuevo; else if (m.t === 'veces') c.veces = m.nuevo; else c.k = m.nuevo;
      const r = simular(c, it.x0);
      if (r === it.T) buenas++;
      assert.equal(r === it.T, o.id === null, JSON.stringify(it));
      textos.add(textoCambio(m, it, 'es'));
    }
    assert.equal(buenas, 1);
    assert.equal(textos.size, 4);
    assert.equal(L.error3(it, L.indiceBueno3(it)), null);
    const otros = it.opciones.filter(o => o.id !== null).map(o => o.id);
    assert.equal(otros.length, 3);
    assert.ok(Math.abs(it.T) <= 2000);
  }
});

test('ej. 4: la aproximación sale de recorrer la tabla y la solución no está en ella', () => {
  for (const it of generarN(L.generar4, 44)) {
    const f = x10 => (x10 * x10 + 10 * it.b * x10) / 100;
    const filas = L.filasTabla(it);
    assert.equal(filas.length, 8);
    assert.ok(filas.includes(it.k) && filas.includes(it.k + 1), JSON.stringify(it));
    assert.ok(filas.every(k => f(k) !== it.T));
    const defecto = Math.max(...filas.filter(k => f(k) < it.T));
    const exceso = Math.min(...filas.filter(k => f(k) > it.T));
    assert.equal(exceso, defecto + 1);
    assert.ok(L.respuesta4(it).equals(F(it.sentido === 'defecto' ? defecto : exceso, 10)));
    assert.equal(L.error4(it, L.respuesta4(it)), null);
    for (const e of L.errores4(it)) assert.notEqual(L.error4(it, e.valor), null);
    const C = L.COTAS.tanteo;
    assert.ok(it.T >= C.T[0] && it.T <= C.T[1] && it.b >= C.b[0] && it.b <= C.b[1]);
  }
});

test('variedad: pocos repetidos y ninguno seguido', () => {
  variedad(generarN(L.generar1, 1), L.clave1, 150);
  variedad(generarN(L.generar2, 2), L.clave2, 150);
  variedad(generarN(L.generar3, 3), L.clave3, 150);
  variedad(generarN(L.generar4, 4), L.clave4, 150);
});

for (const idioma of IDIOMAS) {
  test(`textos limpios en ${idioma} y el enunciado no da la respuesta`, () => {
    const casos = [[1, L.generar1, enunciado1, explica1, 51], [2, L.generar2, enunciado2, explica2, 52], [3, L.generar3, enunciado3, explica3, 53], [4, L.generar4, enunciado4, explica4, 54]];
    for (const [ej, gen, enun, expl, semilla] of casos) {
      for (const it of generarN(gen, semilla, 600)) {
        const e = enun(it, idioma);
        assert.ok(limpio(e), e);
        assert.ok(limpio(expl(it, ctx(idioma))), expl(it, ctx(idioma)));
        for (const svg of e.match(/aria-label="[^"]*"/g) ?? []) {
          if (ej === 1 && it.modo === 'general') assert.ok(!svg.includes(`${it.a}n`), svg);
          if (ej === 2 && L.resultado2(it) > 0) assert.ok(!new RegExp(`(?<![\\d−])${L.resultado2(it)}(?!\\d)`).test(svg), svg);
        }
        if (ej === 2 && it.forma === 'diagrama') {
          const svg = diagrama(it.prog, it.x0, idioma);
          assert.ok(svg.includes('role="img"') && svg.includes('aria-label='));
          const tam = [...svg.matchAll(/font-size="(\d+)"/g)].map(m => Number(m[1]));
          assert.ok(tam.length && tam.every(t => t >= 12), svg);
        }
      }
    }
  });
}

test('cada error usado tiene nombre y pista, y los casos reservados no salen', () => {
  comprobarNombres(ERRORES_CON_PISTA);
  const usados = new Set(Object.values(L.USADOS).flat());
  assert.deepEqual([...usados].sort(), [...ERRORES_CON_PISTA].sort());
  const gens = [null, L.generar1, L.generar2, L.generar3, L.generar4];
  for (let ej = 1; ej <= 4; ej++) {
    const items = generarN(gens[ej], 70 + ej, 300);
    const vistos = new Set();
    for (const it of items) {
      for (const e of [it.ej]) assert.equal(e, ej);
      assert.equal(L.esReservado(ej, it), false);
      vistos.add(L.huellaDe(ej, it));
    }
    for (const h of vistos) assert.equal(HUELLAS_EXAMEN.has(h), false);
  }
  assert.ok(CASOS_HOJA.length >= 0);
});

test('cada error puede salir de verdad en el ejercicio que lo declara', () => {
  const por = { 1: [L.generar1, L.errores1], 2: [L.generar2, L.errores2], 4: [L.generar4, L.errores4] };
  for (const [ej, [gen, errs]] of Object.entries(por)) {
    const salen = new Set();
    for (const it of generarN(gen, 90 + Number(ej))) for (const e of errs(it)) salen.add(e.id);
    for (const id of L.USADOS[ej]) assert.ok(salen.has(id), `${id} no sale nunca en el ej. ${ej}`);
  }
  const salen3 = new Set();
  for (const it of generarN(L.generar3, 93)) for (const o of it.opciones) if (o.id) salen3.add(o.id);
  for (const id of L.USADOS[3]) assert.ok(salen3.has(id), `${id} no sale nunca en el ej. 3`);
});

test('el feedback lleva la respuesta del alumno y la pista', () => {
  const it = generarN(L.generar2, 5, 1)[0];
  const e = L.errores2(it)[0];
  const html = feedback('7', 'X', ctx('es'), e.id);
  assert.ok(html.includes('7') && html.includes(pistaDe(e.id).es));
});

test('la lectura acepta fórmulas en n y números, y rechaza lo demás', () => {
  for (const ok of ['3n+2', 'n·3 + 2', '2 + 3n', '3*n+2', 'an = 3n+2'.replace('an', 'aₙ'), 'a_n = 3n + 2']) {
    const r = L.leerTermino(ok);
    assert.ok(r.ok, ok);
    assert.ok(r.valor.equals(L.terminoGeneralDe({ a: 3, b: 2 })), ok);
  }
  assert.ok(!L.leerTermino('3x+2').ok);
  assert.ok(!L.leerTermino('').ok);
  for (const [t, v] of [['12', F(12)], ['−3', F(-3)], ['2,5', F(5, 2)], ['2.5', F(5, 2)]]) {
    const r = L.leerNumeroCaja(t);
    assert.ok(r.ok && r.valor.equals(v), t);
  }
  assert.ok(!L.leerNumeroCaja('hola').ok);
  assert.ok(!L.leerNumeroCaja('2, 3').ok);
});

test('los nombres de los ejercicios están en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
});
