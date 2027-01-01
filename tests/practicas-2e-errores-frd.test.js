// Práctica de 2.º «Caza el error» (fracciones y decimales) (ficha 67 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (aritmética con enteros sobre los datos
// del ítem, sin usar las funciones de las prácticas de origen).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-frd/reserva.js';
import * as L from '../practicas/2e-errores-frd/logica.js';
import { TX, enunciadoDe, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-frd/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
const quebrado = (n, d) => { const g = mcd(n, d); const s = d < 0 ? -1 : 1; return `${(s * n) / g}/${(s * d) / g}`; };

/** Valor de una opción como fracción irreducible «n/d», calculado sin `.clave()`: Fraccion {num, den} o Decimal {m, k}. */
const valorTexto = v => (v.m !== undefined ? quebrado(v.m, 10 ** v.k) : quebrado(v.num, v.den));
const enFrac = (it, o) => valorTexto(o.valor);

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
  assert.equal(new Set(it.opciones.map(o => enFrac(it, o))).size, 4, JSON.stringify(it.opciones));
  assert.equal(new Set(it.opciones.map(o => L.textoOpcion(it, o, 'es'))).size, 4);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  for (const o of it.opciones) if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
}
const conDen = (it, o) => { const [n, d] = enFrac(it, o).split('/').map(Number); return { n, d }; };

test('ej. 1: la buena es la cuenta hecha con enteros (mcm) y simplificada; las falsas son errores con nombre', () => {
  const errores = new Set();
  const subs = new Set();
  const pos = [0, 0, 0, 0];
  for (const it of generarN(L.generar1, 11)) {
    estructura(it, errores);
    subs.add(it.sub);
    const { a, b, op } = it;
    let n, d;
    if (op === '+' || op === '-') {
      d = a.d * b.d; n = op === '+' ? a.n * b.d + b.n * a.d : a.n * b.d - b.n * a.d;
    } else if (op === '*') { n = a.n * b.n; d = a.d * b.d; } else { n = a.n * b.d; d = a.d * b.n; }
    assert.equal(enFrac(it, it.opciones[it.correcta]), quebrado(n, d), JSON.stringify(it));
    for (const o of it.opciones) {
      const { n: x, d: y } = conDen(it, o);
      assert.ok(y >= 2 && y <= 999 && Math.abs(x) >= 1 && Math.abs(x) <= 999, enFrac(it, o));
      assert.ok(mcd(x, y) === 1, 'se enseña irreducible');
    }
    pos[it.correcta]++;
  }
  assert.deepEqual([...subs].sort(), [1, 2]);
  assert.ok(errores.size >= 6, [...errores].join());
  for (const p of pos) assert.ok(p > N * 0.2 && p < N * 0.3, pos.join());
});

test('ej. 2: la buena es el cociente exacto (comprobado multiplicando por el divisor); coma desplazada o cifras de más son falsas', () => {
  const errores = new Set();
  for (const it of generarN(L.generar2, 22)) {
    estructura(it, errores);
    const cifras = s => (s.includes('.') ? s.split('.')[1].length : 0);
    const ka = cifras(it.a), kb = cifras(it.b);
    const A = Math.round(Number(it.a) * 10 ** ka), B = Math.round(Number(it.b) * 10 ** kb);
    // a/b = (A/10^ka)/(B/10^kb) = A·10^kb / (B·10^ka)
    assert.equal(enFrac(it, it.opciones[it.correcta]), quebrado(A * 10 ** kb, B * 10 ** ka), JSON.stringify(it));
    assert.ok(Number(it.b) >= 0.2 && Number(it.b) < 10 && kb >= 1 && Number(it.a) <= 300);
    for (const o of it.opciones) {
      const x = o.valor.m / 10 ** o.valor.k;
      assert.ok(x >= 0.02 && x <= 3000, String(x));
      const es = L.textoOpcion(it, o, 'es'), en = L.textoOpcion(it, o, 'en');
      assert.ok(!en.includes(','), en);
      assert.ok(!es.includes('.'), es);
    }
  }
  // La práctica de origen solo da tres errores distintos por valor en este ejercicio: coma-corrida y coma-solo-en-dividendo valen lo mismo que alguno de ellos.
  assert.ok(errores.size >= 3, [...errores].join());
});

test('ej. 3: la buena sale de cortar o redondear con enteros; las falsas son de otro orden o del otro modo', () => {
  const errores = new Set();
  for (const it of generarN(L.generar3, 33)) {
    estructura(it, errores);
    const { m, k, cifras, modo } = it;
    const p = 10 ** (k - cifras);
    let q = Math.floor(m / p);
    if (modo === 'redondear' && (m % p) * 2 >= p) q += 1;
    const bueno = it.opciones[it.correcta];
    assert.equal(enFrac(it, bueno), quebrado(q, 10 ** cifras), JSON.stringify(it));
    assert.equal(L.textoOpcion(it, bueno, 'en').split('.')[1]?.length ?? 0, cifras);
    assert.ok(cifras >= 1 && cifras <= 3 && Math.floor(m / 10 ** k) >= 1 && Math.floor(m / 10 ** k) <= 99);
    for (const o of it.opciones) {
      assert.ok(o.valor.k >= 0 && o.valor.k <= 4, JSON.stringify(o));
      if (o.error === 'deja-una-cifra-de-mas') assert.equal(o.valor.k, cifras + 1);
      if (o.error === 'deja-una-cifra-de-menos') assert.equal(o.valor.k, cifras - 1);
      if (o.error === 'trunca-en-vez-de-redondear') assert.equal(modo, 'redondear');
      if (o.error === 'redondea-en-vez-de-truncar') assert.equal(modo, 'truncar');
    }
  }
  assert.ok(errores.size >= 4, [...errores].join());
});

test('ej. 4: la buena es la generatriz: x = 0,… con el periodo pasado a fracción sumando por partes', () => {
  const errores = new Set();
  for (const it of generarN(L.generar4, 44)) {
    estructura(it, errores);
    // Segundo camino: ent + ante/10^a + (per/(10^k − 1))/10^a, con enteros
    const a = it.ante.length, k = it.per.length;
    const den = 10 ** a * (10 ** k - 1);
    const num = Number(it.ent) * den + (a ? Number(it.ante) : 0) * (10 ** k - 1) + Number(it.per);
    assert.equal(enFrac(it, it.opciones[it.correcta]), quebrado(num, den), JSON.stringify(it));
    assert.ok(den <= 999 && Number(it.ent) <= 9 && a <= 1 && k <= 3);
    for (const o of it.opciones) {
      const { n, d } = conDen(it, o);
      assert.ok(d >= 2 && d <= 1000 && n >= 1 && n <= 9999, enFrac(it, o));
      assert.equal(L.textoOpcion(it, o, 'es'), `${n}/${d}`);
    }
  }
  assert.ok(errores.size >= 4, [...errores].join());
});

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
