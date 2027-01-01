// Práctica de 2.º «Caza el error» (álgebra y ecuaciones) (ficha 69 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (aritmética de enteros sobre los datos del
// ítem, o la ecuación reducida resuelta con la fórmula en coma flotante), sin usar las funciones de las prácticas de origen.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-alg/reserva.js';
import * as L from '../practicas/2e-errores-alg/logica.js';
import { TX, enunciadoDe, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-alg/textos.js';
import { ecuacionDe as ecuacionEC } from '../practicas/2e-ecuaciones/logica.js';
import { ecuacionDe as ecuacionSG } from '../practicas/2e-segundo-grado/logica.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const valorF = f => f.num / f.den;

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
  assert.equal(new Set(it.opciones.map(o => L.claveValor(it.forma, o.valor))).size, 4, JSON.stringify(it.opciones));
  assert.equal(new Set(it.opciones.map(o => L.textoOpcion(it, o, 'es'))).size, 4);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
}

test('ej. 1: la buena es el desarrollo hecho con enteros (a² ± 2ab + b²); cada error da otro polinomio', () => {
  const errores = new Set();
  const pos = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    estructura(it, errores);
    const { u, v } = it;
    // Segundo camino: coeficientes de u², 2uv y v² con enteros, cada uno en su parte literal.
    const exps = (m, k = 1) => (m.l ? { [m.l]: k } : {});
    const suma = (a, b) => { const r = { ...a }; for (const [l, k] of Object.entries(b)) r[l] = (r[l] ?? 0) + k; return r; };
    const esperados = [];
    const poner = (e, c) => { const i = esperados.findIndex(x => JSON.stringify(x.e) === JSON.stringify(e)); if (i >= 0) esperados[i].c += c; else esperados.push({ e, c }); };
    poner(exps(u, 2), u.c * u.c); poner(exps(v, 2), v.c * v.c); poner(suma(exps(u), exps(v)), 2 * u.c * v.c);
    const buena = it.opciones[it.correcta].valor;
    assert.equal(buena.numeroDeTerminos(), esperados.length, JSON.stringify(it));
    for (const { e, c } of esperados) {
      const f = buena.coeficiente(e);
      assert.ok(f.num === c && f.den === 1, `${JSON.stringify(e)}: ${f.num}/${f.den} ≠ ${c}`);
    }
    for (const o of it.opciones) {
      assert.ok(o.valor.numeroDeTerminos() >= 2 && o.valor.numeroDeTerminos() <= 3);
      for (const t of o.valor.terminos()) assert.ok(Math.abs(t.coef.num) <= 999 && t.coef.den === 1, L.textoOpcion(it, o, 'es'));
      assert.ok(!o.valor.equals(buena) || o.error === null);
    }
    pos[it.correcta]++;
  }
  assert.equal(errores.size, 5, [...errores].join());
  for (const p of pos) assert.ok(p > N * 0.2 && p < N * 0.3, pos.join());
});

/** Ecuación lineal reducida → x = −c/a, con enteros. */
const raizLineal = q => { const r = q.reducida(); const a = r.coeficiente({ x: 1 }), c = r.terminoIndependiente(); return { num: -c.num * a.den, den: c.den * a.num }; };
const igualFr = (f, r) => f.num * r.den === r.num * f.den;

for (const [ej, gen, sem] of [[2, L.generar2, 22], [3, L.generar3, 33]]) {
  test(`ej. ${ej}: la buena es la raíz de la ecuación reducida (−c/a con enteros); las falsas no son solución`, () => {
    const errores = new Set();
    for (const it of generarN(gen, sem)) {
      estructura(it, errores);
      const q = ecuacionEC(it);
      const r = raizLineal(q);
      assert.ok(igualFr(it.opciones[it.correcta].valor, r), JSON.stringify(it));
      assert.ok(/\(/.test(it.eq) === (ej === 2) || ej === 3, it.eq);
      if (ej === 3) assert.ok(/\//.test(it.eq), it.eq);
      for (const [i, o] of it.opciones.entries()) {
        assert.equal(q.esSolucion(o.valor), i === it.correcta, `${it.eq} ← ${L.textoOpcion(it, o, 'es')}`);
        assert.ok(o.valor.den >= 1 && o.valor.den <= 20 && Math.abs(o.valor.num) <= 999 && o.valor.den > 0, JSON.stringify(o.valor));
        const es = L.textoOpcion(it, o, 'es'), en = L.textoOpcion(it, o, 'en');
        assert.equal(es, en);
        assert.match(es, /^x = −?\d+(\/\d+)?$/);
      }
    }
    assert.ok(errores.size >= 5, [...errores].join());
  });
}

test('ej. 4: las buenas son las dos raíces de ax² + bx + c = 0 (fórmula en coma flotante); las falsas no son el conjunto de soluciones', () => {
  const errores = new Set();
  for (const it of generarN(L.generar4, 44)) {
    estructura(it, errores);
    const r = ecuacionSG(it).reducida();
    const a = valorF(r.coeficiente({ x: 2 })), b = valorF(r.coeficiente({ x: 1 })), c = valorF(r.terminoIndependiente());
    const d = b * b - 4 * a * c;
    const raices = [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)].sort((x, y) => x - y);
    const buena = it.opciones[it.correcta].valor;
    assert.equal(buena.length, 2);
    buena.forEach((s, i) => assert.ok(Math.abs(valorF(s) - raices[i]) < 1e-9, JSON.stringify(it)));
    assert.ok(Math.abs(a) <= 6 && Math.abs(b) <= 40 && Math.abs(c) <= 100, it.eq);
    for (const [i, o] of it.opciones.entries()) {
      assert.ok(o.valor.length >= 1 && o.valor.length <= 2);
      for (const s of o.valor) assert.ok(s.den >= 1 && s.den <= 12 && Math.abs(s.num) <= 99, JSON.stringify(s));
      const ok = o.valor.length === 2 && o.valor.every((s, k) => Math.abs(valorF(s) - raices[k]) < 1e-9);
      assert.equal(ok, i === it.correcta, `${it.eq} ← ${L.textoOpcion(it, o, 'es')}`);
      assert.ok(!L.textoOpcion(it, o, 'es').includes(' and '));
      if (o.valor.length === 2) assert.ok(L.textoOpcion(it, o, 'en').includes(' and '));
    }
  }
  assert.ok(errores.size >= 4, [...errores].join());
});

test('cada error con nombre da otro valor que la correcta (y solo los errores propios de cada ejercicio)', () => {
  const previstos = {
    1: ['cuadrado-sin-doble-producto', 'doble-producto-sin-2', 'signo-doble-producto', 'cuadrado-negativo', 'coeficiente-sin-elevar'],
    4: ['formula-sin-menos-b', 'formula-entre-a', 'formula-entre-2', 'discriminante-mas-4ac'],
  };
  L.generadores.forEach((g, i) => {
    for (const it of generarN(g, 70 + i, 1500)) {
      const buena = it.opciones[it.correcta].valor;
      for (const o of it.opciones) {
        if (!o.error) continue;
        assert.notEqual(L.claveValor(it.forma, o.valor), L.claveValor(it.forma, buena), `${o.error}: ${it.eq ?? ''}`);
        if (previstos[i + 1]) assert.ok(previstos[i + 1].includes(o.error), o.error);
      }
    }
  });
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 200], [L.generar2, L.clave2, 52, 300], [L.generar3, L.clave3, 53, 300], [L.generar4, L.clave4, 54, 300]]) {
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
    assert.ok(!/×/.test(TX[`ej${i + 1}`].introduccion.es + TX[`ej${i + 1}`].introduccion.en));
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  assert.equal(L.esReservado(1, L.generar1(crearRng(1))), false);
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
