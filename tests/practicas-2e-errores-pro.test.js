// Práctica de 2.º «Caza el error» (proporcionalidad y porcentajes) (ficha 68 del reparto P2E): la lógica se prueba por fuerza
// bruta (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (aritmética con enteros sobre los datos
// del ítem, sin usar las funciones de las prácticas de origen).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-pro/reserva.js';
import * as L from '../practicas/2e-errores-pro/logica.js';
import { TX, enunciadoDe, pistaDe, feedback, explicaciones, textoOpcion } from '../practicas/2e-errores-pro/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
const quebrado = (n, d) => { const g = mcd(n, d); return `${n / g}/${d / g}`; };
const valorTexto = o => quebrado(o.valor.n, o.valor.d);

/** La respuesta buena, «n/d» irreducible, por otro camino: enteros sobre los datos del ítem. */
function buenaDe(ej, it) {
  if (ej === 1) {
    const [a, b, c, d] = it.t;
    return [quebrado(b * c, d), quebrado(a * d, c), quebrado(a * d, b), quebrado(b * c, a)][it.falta];
  }
  if (ej === 2) return it.sub === 1 ? quebrado(it.b * it.c, it.a) : quebrado(it.a * it.b, it.c);
  if (ej === 3) {
    if (it.sub === 1) return quebrado(it.A * it.t, 1000);
    if (it.tpl === 'indice') return quebrado(100 + it.s * it.p, 100);
    return quebrado(it.A * (100 + it.s * it.p), 100);
  }
  if (it.sub === 1) return quebrado(it.F.n * 100, it.F.d * (100 + it.s * it.p));
  // p = |F − I| · 100 : I
  const dif = Math.abs(it.F.n * 100 - it.I * 100 * it.F.d); // |F − I| · 100 · d
  return quebrado(dif, it.F.d * it.I);
}

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function estructura(it, errores) {
  assert.equal(it.opciones.length, 4);
  assert.equal(it.opciones.filter(o => o.error === null).length, 1);
  assert.equal(it.opciones[it.correcta].error, null);
  assert.equal(new Set(it.opciones.map(valorTexto)).size, 4, JSON.stringify(it.opciones));
  assert.equal(new Set(it.opciones.map(o => textoOpcion(it, o, 'es'))).size, 4);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(it, o.error), o.error); }
  for (const o of it.opciones) {
    const { n, d } = o.valor;
    assert.ok(n > 0 && d > 0 && mcd(n, d) === 1 && n / d <= 10_000_000, valorTexto(o));
    const dec = L.decimalDe(o.valor);
    assert.ok(dec && dec.k <= 3, valorTexto(o));
  }
}

for (const ej of [1, 2, 3, 4]) {
  test(`ej. ${ej}: la buena es la cuenta hecha por otro camino; las falsas son errores con nombre, distintos y de otro valor`, () => {
    const errores = new Set();
    const subs = new Set();
    const pos = [0, 0, 0, 0];
    for (const it of generarN(L.generadores[ej - 1], 10 + ej)) {
      estructura(it, errores);
      subs.add(it.sub);
      assert.equal(valorTexto(it.opciones[it.correcta]), buenaDe(ej, it), JSON.stringify(it));
      if (ej === 4 && it.sub === 2) for (const o of it.opciones) assert.ok(o.valor.n / o.valor.d <= 1000);
      pos[it.correcta]++;
    }
    assert.deepEqual([...subs].sort(), ej === 1 ? [1] : [1, 2]);
    assert.ok(errores.size >= 3, [...errores].join());
    for (const p of pos) assert.ok(p > N * 0.2 && p < N * 0.3, pos.join());
  });
}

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
        assert.ok(!/Escribe solo|Write only/.test(enunciado), enunciado);
        assert.ok(/Una de las cuatro|One of the four/.test(enunciado), enunciado);
        for (const o of it.opciones) {
          const t = textoOpcion(it, o, idioma);
          assert.ok(limpio(t));
          if (idioma === 'en') assert.ok(!/\d,\d/.test(t), t);
          else assert.ok(!/\d\.\d/.test(t), t);
        }
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html) && html.length > 30, html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error, it)));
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
