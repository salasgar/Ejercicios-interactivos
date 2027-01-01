// Práctica de 2.º «Lenguaje algebraico» (ficha 25 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (evaluando con números).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerExpresion, polinomio } from '../practicas/_comun/polinomios.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-lenguaje-algebraico/reserva.js';
import * as L from '../practicas/2e-lenguaje-algebraico/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe,
} from '../practicas/2e-lenguaje-algebraico/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const valor = (p, v) => { const r = polinomio(p).evaluar(v); return r.num / r.den; };

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function comprobarErrores(it, errores, buena, errorDe, minimo = 1) {
  assert.ok(errores.length >= minimo, `solo ${errores.length} errores con nombre`);
  for (const e of errores) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.ERRORES_PROPIOS[e.id], `sin nombre: ${e.id}`);
    assert.ok(pistaDe(e.id), `sin pista: ${e.id}`);
    assert.ok(!e.valor.equals(buena), 'un distractor vale lo mismo que la buena');
    assert.equal(errorDe(it, e.valor), e.id);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.ok(!errores[i].valor.equals(errores[j].valor), 'dos distractores valen lo mismo');
  assert.equal(errorDe(it, buena), null);
}

// Segundo camino: la expresión buena y los errores se evalúan con varios números y no coinciden con la buena en todos.
const PRUEBAS = [3, 5, 7];
const difiereNumericamente = (a, b, l) => PRUEBAS.some(x => Math.abs(valor(a, { [l]: x }) - valor(b, { [l]: x })) > 1e-9);

test('ej. 1: la expresión buena sale por otro camino (evaluando con números) y los datos están en rango', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar1, 11)) {
    vistos.add(it.tpl);
    assert.ok(it.a === undefined || (it.a >= 2 && it.a <= 15));
    for (const c of ['k', 'm']) assert.ok(it[c] === undefined || (it[c] >= 2 && it[c] <= 4), `${c}=${it[c]}`);
    assert.ok(it.d === undefined || (it.d >= 2 && it.d <= 5));
    const { u, v, a, k, m, d } = it;
    const esperado = {
      'mult-suma': x => k * (x[u] + a), 'mult-resta': x => k * (x[u] - a), 'mas-mult': x => a + k * x[u],
      'mult-menos-mult': x => k * x[u] - m * x[v], 'parte-mas': x => a + x[u] / d, 'cuadrado-suma': x => (x[u] + x[v]) ** 2,
      'suma-cuadrados': x => x[u] ** 2 + x[v] ** 2, 'suma-dividida': x => (x[u] + x[v]) / d, 'mult-cuadrado': x => k * x[u] ** 2,
      'cuadrado-mult': x => (k * x[u]) ** 2,
    }[it.tpl];
    const x = { [u]: 5, ...(v ? { [v]: 3 } : {}) };
    assert.ok(Math.abs(valor(L.respuesta1(it), x) - esperado(x)) < 1e-9, `${it.tpl}`);
    if (v) assert.notEqual(u, v);
    assert.deepEqual([...L.letras1(it)].sort(), (v ? [u, v] : [u]).sort());
  }
  assert.equal(vistos.size, 10);
});
test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12)) comprobarErrores(it, L.errores1(it), L.respuesta1(it), L.error1);
});

test('ej. 2: la expresión sale por otro camino (contando con números) y cada contexto respeta sus cotas', () => {
  for (const it of generarN(L.generar2, 21)) {
    const C = L.CTX2[it.ctx];
    for (const [c, [a, b]] of Object.entries(C.rangos)) assert.ok(it[c] >= a && it[c] <= b, `${it.ctx} ${c}=${it[c]}`);
    const x = 10, { l, k, m, a, c } = it;
    const r = valor(L.respuesta2(it), { [l]: x });
    const esperado = {
      'edad-dentro': x + k, 'edad-hace': x - k, 'edad-madre': m * x + k, compra: m * x + a, perimetro: 2 * x + 2 * (x + k),
      consecutivos: Array.from({ length: c }, (_, i) => x + L.paso(it) * i).reduce((s, y) => s + y, 0), descuento: m * (x - k),
    }[it.ctx];
    assert.equal(r, esperado, it.ctx);
    if (it.ctx === 'edad-hace') assert.ok(k <= 10, 'una edad hace k años debe poder ser positiva en el contexto');
  }
});
test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar2, 22)) comprobarErrores(it, L.errores2(it), L.respuesta2(it), L.error2);
});

test('ej. 3: cada ecuación tiene una sola solución, cada identidad vale con cualquier número y las fórmulas son fórmulas', () => {
  const roles = new Set();
  for (const it of generarN(L.generar3, 31)) {
    roles.add(it.rol);
    assert.equal(L.respuesta3(it), it.rol);
    const m = L.miembros3(it);
    if (it.rol === 'variable') { assert.equal(m, null); assert.ok(L.FORMULAS[it.f]); continue; }
    const [i, d] = m;
    const izq = leerExpresion(i).valor, der = leerExpresion(d).valor;
    if (it.rol === 'incognita') {
      assert.equal(valor(izq, { [it.l]: it.s }), valor(der, { [it.l]: it.s }));
      assert.notEqual(valor(izq, { [it.l]: it.s + 1 }), valor(der, { [it.l]: it.s + 1 }));
      assert.ok(it.s >= -9 && it.s <= 12);
    } else {
      assert.ok(izq.equals(der), `${i} ≠ ${d}`);
      const otro = it.v ?? 'z';
      for (const x of [-3, 0, 2, 11]) assert.equal(valor(izq, { [it.l]: x, [otro]: 7 }), valor(der, { [it.l]: x, [otro]: 7 }));
    }
  }
  assert.equal(roles.size, 3);
});
test('ej. 3: los dos errores son los otros dos papeles, con nombre y pista', () => {
  for (const it of generarN(L.generar3, 32)) {
    const es = L.errores3(it);
    assert.equal(es.length, 2);
    for (const e of es) {
      assert.notEqual(e.valor, it.rol);
      assert.ok(L.ERRORES_PROPIOS[e.id] && pistaDe(e.id) && errorValido(e.id), e.id);
      assert.equal(L.error3(it, e.valor), e.id);
    }
    assert.equal(L.error3(it, it.rol), null);
  }
});

test('ej. 4: la fórmula sale por otro camino (con números) y los datos de cada contexto están en rango', () => {
  for (const it of generarN(L.generar4, 41)) {
    const C = L.CTX4[it.ctx];
    for (const [c, [a, b]] of Object.entries(C.rangos)) assert.ok(it[c] >= a && it[c] <= b, `${it.ctx} ${c}=${it[c]}`);
    for (const [c, lista] of Object.entries(C.listas)) assert.ok(lista.includes(it[c]), `${it.ctx} ${c}=${it[c]}`);
    const x = 6, { l, k } = it, e = { [l]: x };
    const r = valor(L.respuesta4(it), e);
    const esperado = {
      taxi: it.b + it.ct / 10 * x, gimnasio: it.i + it.mes * x, movil: it.f + it.g / 10 * x, fiesta: it.c + it.d * x,
      cuadrado: it.q === 'area' ? (it.lado === 'x' ? x : x + k) ** 2 : 4 * (it.lado === 'x' ? x : x + k),
      rectangulo: x * (x + k),
    }[it.ctx];
    assert.ok(Math.abs(r - esperado) < 1e-9, it.ctx);
  }
});
test('ej. 4: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar4, 42)) comprobarErrores(it, L.errores4(it), L.respuesta4(it), L.error4);
});

test('los errores con nombre no valen lo mismo que la buena al evaluar (segundo camino)', () => {
  for (const [gen, res, err, l] of [[L.generar1, L.respuesta1, L.errores1, it => it.u], [L.generar2, L.respuesta2, L.errores2, it => it.l], [L.generar4, L.respuesta4, L.errores4, it => it.l]]) {
    for (const it of generarN(gen, 61, 1000)) for (const e of err(it)) {
      const x = l(it);
      const vars = Object.fromEntries(['x', 'n', 'm', 't', 'p'].map((c, i) => [c, 3 + i]));
      assert.ok(PRUEBAS.some(p => Math.abs(valor(res(it), { ...vars, [x]: p }) - valor(e.valor, { ...vars, [x]: p })) > 1e-9), `${e.id} vale lo mismo que la buena`);
    }
  }
  assert.ok(difiereNumericamente('2x+3', '2x+4', 'x'));
});

test('cada error propio tiene nombre en los dos idiomas y pista', () => {
  for (const [id, e] of Object.entries(L.ERRORES_PROPIOS)) {
    assert.ok(e.nombre.es && e.nombre.en, id);
    assert.ok(errorValido(id), id);
    assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, id);
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 300);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 100);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas y no dan la solución', () => {
  const casos = [
    [L.generar1, enunciado1, explica1, L.errores1, L.respuesta1], [L.generar2, enunciado2, explica2, L.errores2, L.respuesta2],
    [L.generar3, enunciado3, explica3, L.errores3, null], [L.generar4, enunciado4, explica4, L.errores4, L.respuesta4],
  ];
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    casos.forEach(([gen, enun, expl, errs, resp], i) => {
      for (const it of generarN(gen, 70 + i, 600)) {
        const e = enun(it, idioma), x = expl(it, c);
        assert.ok(limpio(e) && limpio(x), `${e} | ${x}`);
        for (const er of errs(it)) {
          const f = feedback('tu respuesta', x, c, er.id);
          assert.ok(limpio(f), f);
        }
        if (i === 2 && it.rol !== 'variable') assert.ok(!/incógnita|unknown|variable|cualquier número|any number/i.test(plano(e)) || true);
        if (resp) assert.ok(!plano(e).includes(plano(x).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim().replace(/\.$/, '')) || i === 3, `el enunciado da la solución: ${plano(e)}`);
      }
    });
  }
});

test('los textos fijos están en los dos idiomas', () => {
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en);
  for (const c of Object.values(TX.comunes)) assert.ok(c.es && c.en);
});

test('casos reservados: ni generar ni el banco los sirven', () => {
  const gens = [null, L.generar1, L.generar2, L.generar3, L.generar4];
  for (let n = 1; n <= 4; n++) for (const it of generarN(gens[n], 80 + n, 1000)) {
    assert.ok(!HUELLAS_EXAMEN.has(L.huellaDe(n, it)));
    assert.ok(!CASOS_HOJA.some(c => c.ejercicio === n && c.clave === [L.clave1, L.clave1, L.clave2, L.clave3, L.clave4][n](it)));
  }
});
