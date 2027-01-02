// Práctica de 2.º «Caza el error» (enteros, potencias y raíces) (ficha 66 del reparto P2E): la lógica se prueba por fuerza
// bruta (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes: un evaluador propio con BigInt para las
// cuentas, potencias por multiplicación repetida y raíces por comprobación (x · x = n), sin usar la lógica de la práctica.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-ent/reserva.js';
import * as L from '../practicas/2e-errores-ent/logica.js';
import { TX, enunciadoDe, textoOpcion, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-ent/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = h => h.replace(/<[^>]+>/g, '');

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}
const uniforme = (posiciones, n) => { for (const p of posiciones) assert.ok(p > n * 0.2 && p < n * 0.3, posiciones.join()); };

// --- Evaluador propio (BigInt): + − · con paréntesis y corchetes; `jerarquia: false` opera de izquierda a derecha ---------

function leer(expr) {
  const t = [...expr.replace(/\s+/g, '')];
  const toks = [];
  for (let i = 0; i < t.length;) {
    if (/\d/.test(t[i])) { let j = i; while (/\d/.test(t[j] ?? '')) j++; toks.push(BigInt(t.slice(i, j).join(''))); i = j; } else toks.push(t[i++]);
  }
  return toks;
}
function evaluarBig(expr, jerarquia = true) {
  const toks = leer(expr);
  let p = 0;
  const factor = () => {
    const x = toks[p++];
    if (typeof x === 'bigint') return x;
    if (x === '−') return -factor();
    if (x === '(' || x === '[') { const v = suma(); p++; return v; }
    throw new Error(`token ${x}`);
  };
  const termino = () => { let v = factor(); while (toks[p] === '·') { p++; v *= factor(); } return v; };
  const suma = () => {
    if (!jerarquia) { // sin jerarquía: todas las operaciones de izquierda a derecha
      let v = factor();
      while (['+', '−', '·'].includes(toks[p])) {
        const op = toks[p++]; const w = factor();
        v = op === '+' ? v + w : op === '−' ? v - w : v * w;
      }
      return v;
    }
    let v = termino();
    while (toks[p] === '+' || toks[p] === '−') {
      const op = toks[p++];
      const w = termino();
      v = op === '+' ? v + w : v - w;
    }
    return v;
  };
  const r = suma();
  assert.equal(p, toks.length, expr);
  return r;
}
const valorOpcion = (o) => BigInt(o.valor);

test('ej. 1: solo la opción buena es el valor de la cuenta; las falsas son errores con nombre y pista, distintas entre sí', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    assert.equal(it.opciones.length, 4);
    const v = evaluarBig(it.expr);
    assert.ok(v !== 0n && v >= -BigInt(L.COTAS.resultado1) && v <= BigInt(L.COTAS.resultado1), it.expr);
    assert.equal(valorOpcion(it.opciones[it.correcta]), v, it.expr);
    assert.equal(it.opciones.filter(o => valorOpcion(o) === v).length, 1);
    assert.equal(it.opciones[it.correcta].error, null);
    assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4);
    assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
    for (const o of it.opciones) {
      if (!o.error) continue;
      errores.add(o.error);
      assert.ok(Math.abs(o.valor) <= L.COTAS.distractor1, it.expr);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error, it), o.error);
      if (o.error === 'signo-cambiado') assert.equal(BigInt(o.valor), -v);
      if (o.error === 'sin-jerarquia') assert.equal(BigInt(o.valor), evaluarBig(it.expr, false), it.expr);
      if (o.error === 'menos-solo-al-primero') assert.equal(BigInt(o.valor), evaluarBig(L.quitaElMenos(it.expr)), it.expr);
    }
    posiciones[it.correcta]++;
  }
  assert.deepEqual([...errores].sort(), [...L.ERRORES1].sort());
  uniforme(posiciones, N);
});

test('ej. 2: solo la opción buena es el valor de la potencia (multiplicación repetida); las falsas son errores con nombre', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  const tipos = new Set();
  for (const it of generarN(L.generar2, 22)) {
    assert.ok(it.a >= 2 && it.a <= 9 && it.n >= 2 && it.n <= 5 && (it.n < 5 || it.a <= 6));
    tipos.add(it.tipo);
    const base = it.tipo === 'sin' ? BigInt(it.a) : BigInt(-it.a);
    let p = 1n;
    for (let i = 0; i < it.n; i++) p *= base;
    const v = it.tipo === 'con' ? p : it.tipo === 'sin' ? -p : -p; // con: (−a)ⁿ; sin: −(aⁿ); doble: −((−a)ⁿ)
    assert.equal(valorOpcion(it.opciones[it.correcta]), v, JSON.stringify(it));
    assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4);
    assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
    for (const o of it.opciones) {
      assert.ok(Math.abs(o.valor) <= L.COTAS.potencia);
      if (!o.error) continue;
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error, it), o.error);
      if (o.error === 'base-por-exponente') assert.equal(Math.abs(o.valor), it.a * it.n);
      if (o.error === 'confunde-base-y-exponente') assert.equal(Math.abs(o.valor), it.n ** it.a);
      if (o.error === 'signo-cambiado') assert.equal(BigInt(o.valor), -v);
    }
    posiciones[it.correcta]++;
  }
  assert.deepEqual([...tipos].sort(), ['con', 'doble', 'sin']);
  assert.deepEqual([...errores].sort(), [...L.ERRORES2].sort());
  uniforme(posiciones, N);
});

test('ej. 3: solo la opción buena vale lo mismo que el producto o cociente; las falsas valen otra cosa (BigInt) y tienen error con nombre', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  const ops = new Set();
  for (const it of generarN(L.generar3, 33)) {
    ops.add(it.op);
    const A = BigInt(it.a);
    const real = it.op === 'mul' ? A ** BigInt(it.m) * A ** BigInt(it.n) : (A ** BigInt(it.m)) / (A ** BigInt(it.n));
    if (it.op === 'div') assert.equal(real * A ** BigInt(it.n), A ** BigInt(it.m));
    if (it.op === 'mul') assert.ok(it.m + it.n <= 12 && it.m >= 2 && it.n >= 2);
    else assert.ok(it.m >= 4 && it.m <= 12 && it.n >= 2 && it.m - it.n >= 2);
    const valor = o => BigInt(o.base) ** BigInt(o.exp);
    const buenas = it.opciones.filter(o => valor(o) === real);
    assert.equal(buenas.length, 1, JSON.stringify(it));
    assert.equal(buenas[0], it.opciones[it.correcta]);
    assert.equal(it.opciones[it.correcta].error, null);
    assert.equal(it.opciones[it.correcta].base, it.a);
    assert.equal(new Set(it.opciones.map(valor)).size, 4);
    assert.equal(new Set(it.opciones.map(o => textoOpcion[3](it, o))).size, 4);
    assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
    for (const o of it.opciones) {
      assert.ok(o.exp >= 0 && o.exp <= L.COTAS.exponente3);
      if (!o.error) continue;
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error, it), o.error);
      if (o.error === 'multiplica-exponentes') assert.deepEqual([o.base, o.exp], [it.a, it.m * it.n]);
      if (o.error === 'multiplica-bases') assert.deepEqual([o.base, o.exp], [it.a * it.a, it.m + it.n]);
      if (o.error === 'suma-exponentes') assert.equal(it.op, 'div');
      if (o.error === 'resta-exponentes') assert.equal(it.op, 'mul');
    }
    posiciones[it.correcta]++;
  }
  assert.deepEqual([...ops].sort(), ['div', 'mul']);
  assert.deepEqual([...errores].sort(), [...L.ERRORES3].sort());
  uniforme(posiciones, N);
});

test('ej. 4: la raíz buena es el número positivo que multiplicado por sí mismo da el radicando; x² = a tiene exactamente dos soluciones', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  const tipos = new Set();
  for (const it of generarN(L.generar4, 44)) {
    tipos.add(it.tipo);
    const n = it.r * it.r;
    assert.equal(it.opciones.length, 4);
    assert.equal(it.opciones[it.correcta].error, null);
    assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
    if (it.tipo === 'raiz') {
      assert.ok(it.r >= L.COTAS.raiz4.min && it.r <= L.COTAS.raiz4.max);
      const buenas = it.opciones.filter(o => o.valor > 0 && o.valor * o.valor === n);
      assert.deepEqual(buenas, [it.opciones[it.correcta]], JSON.stringify(it));
      assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4);
    } else {
      assert.ok(it.r >= L.COTAS.ecuacion4.min && it.r <= L.COTAS.ecuacion4.max);
      // conjunto de soluciones: los enteros x con x · x = n
      const solucion = []; for (let x = -n; x <= n; x++) if (x * x === n) solucion.push(x);
      assert.equal(solucion.length, 2);
      const conjunto = o => [...o.sol].sort((p, q) => p - q).join(',');
      const buenas = it.opciones.filter(o => conjunto(o) === solucion.join(','));
      assert.deepEqual(buenas, [it.opciones[it.correcta]], JSON.stringify(it));
      assert.equal(new Set(it.opciones.map(conjunto)).size, 4);
      for (const o of it.opciones) if (o.error) assert.ok(!(o.sol.length === 2 && o.sol.every(s => s * s === n)));
    }
    assert.equal(new Set(it.opciones.map(o => textoOpcion[4](it, o, 'es'))).size, 4);
    for (const o of it.opciones) if (o.error) {
      errores.add(o.error);
      assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error, it), o.error);
    }
    posiciones[it.correcta]++;
  }
  assert.deepEqual([...tipos].sort(), ['ecuacion', 'raiz']);
  assert.deepEqual([...errores].sort(), [...L.ERRORES4].sort());
  uniforme(posiciones, N);
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 300], [L.generar2, L.clave2, 52, 40], [L.generar3, L.clave3, 53, 300], [L.generar4, L.clave4, 54, 30]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones acaban con la buena', () => {
  for (const idioma of ['es', 'en']) {
    L.generadores.forEach((g, i) => {
      const ej = i + 1;
      for (const it of generarN(g, 60 + ej, 600)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        for (const o of it.opciones) assert.ok(limpio(textoOpcion[ej](it, o, idioma)), textoOpcion[ej](it, o, idioma));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        for (const o of it.opciones) if (o.error) {
          const f = feedback('x', html, ctx(idioma), o.error, it);
          assert.ok(limpio(f), f);
          const pista = ctx(idioma).tt(pistaDe(o.error, it));
          assert.ok(pista && limpio(pista), o.error);
        }
      }
    });
  }
});

test('división con «:» en español y «÷» en inglés; el signo menos es «−»', () => {
  for (const it of generarN(L.generar3, 70, 400)) {
    if (it.op !== 'div') continue;
    const es = plano(enunciadoDe[3](it, 'es')), en = plano(enunciadoDe[3](it, 'en'));
    assert.ok(es.includes(' : ') && !es.includes('÷'), es);
    assert.ok(en.includes(' ÷ ') && !en.includes(' : '), en);
  }
  for (const [g, ej] of [[L.generar1, 1], [L.generar2, 2]]) {
    for (const it of generarN(g, 71, 400)) {
      const t = plano(enunciadoDe[ej](it, 'es')) + it.opciones.map(o => textoOpcion[ej](it, o)).join(' ');
      assert.ok(!/-\d|\(-/.test(t), t);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
    assert.ok(TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  // Tarea 75: los diez casos de la hoja «Before we start» de ENT (los comprueba practicas-2e-ent-hoja.test.js).
  const deLaHoja = CASOS_HOJA.length;
  assert.equal(deLaHoja, 10);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = L.generar1(crearRng(1));
  assert.equal(L.esReservado(1, it), false);
  const it2 = L.generar2(crearRng(2));
  HUELLAS_EXAMEN.add(L.huellaDe(2, it2));
  try {
    assert.equal(L.esReservado(2, it2), true);
    for (const i of generarN(L.generar2, 2, 300)) assert.notEqual(L.clave2(i), L.clave2(it2));
  } finally { HUELLAS_EXAMEN.delete(L.huellaDe(2, it2)); }
  for (const [ej, g, cl] of [[3, L.generar3, L.clave3], [4, L.generar4, L.clave4], [1, L.generar1, L.clave1]]) {
    const caso = g(crearRng(ej));
    CASOS_HOJA.push({ ejercicio: ej, clave: cl(caso) });
    try {
      assert.equal(L.esReservado(ej, caso), true);
      for (const i of generarN(g, ej, 300)) assert.notEqual(cl(i), CASOS_HOJA.at(-1).clave);
    } finally { CASOS_HOJA.length = deLaHoja; }
  }
});
