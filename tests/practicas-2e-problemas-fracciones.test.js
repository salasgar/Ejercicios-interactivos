// Práctica de 2.º «Problemas con fracciones y decimales» (ficha 20 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente: racionales [n, d] con enteros.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-problemas-fracciones/reserva.js';
import * as L from '../practicas/2e-problemas-fracciones/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, barraSVG, barraDe, pistaDe,
} from '../practicas/2e-problemas-fracciones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);

function variedad(items, clave, minimo = 100) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.02, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino: racionales [n, d].
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const red = ([n, d]) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const mul = ([a, b], [c, d]) => red([a * c, b * d]);
const res = ([a, b], [c, d]) => red([a * d - c * b, b * d]);
const div = ([a, b], [c, d]) => red([a * d, b * c]);
const entero = ([n, d]) => (d === 1 ? n : null);

const COTAS = { dinero: [40, 800], litros: [60, 1500], paginas: [120, 640], km: [30, 240], personas: [40, 600] };

function comprobarErrores(it, errores, buena, errorDe, textosPista) {
  assert.ok(errores.length >= 2, `solo ${errores.length} errores con nombre`);
  for (const e of errores) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.ERRORES_PROPIOS[e.id], `sin nombre: ${e.id}`);
    assert.ok(textosPista[e.id], `sin pista: ${e.id}`);
    assert.notEqual(e.n * buena.d, buena.n * e.d, 'un distractor vale lo mismo que la buena');
    assert.ok(e.n > 0);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) {
    assert.notEqual(errores[i].n * errores[j].d, errores[j].n * errores[i].d, 'dos distractores valen lo mismo');
  }
  assert.equal(errorDe(it, buenaADecimal(buena)), null);
}
function buenaADecimal(r) { const d = L.comoDecimal(r); assert.ok(d); return d; }

test('ej. 1: la respuesta coincide con el segundo camino, es entera y cumple las cotas', () => {
  for (const it of generarN(L.generarEj1, 11)) {
    const [mn, mx] = COTAS[it.ctx];
    assert.ok(it.T >= mn && it.T <= mx, `${it.ctx} ${it.T}`);
    const X = mul([it.T, 1], [it.a, it.b]);
    let esperado;
    if (it.tipo === 'de') esperado = X;
    else if (it.tipo === 'dede') esperado = mul(X, [it.c, it.d]);
    else { const R = res([it.T, 1], X); const Y = mul(R, [it.c, it.d]); esperado = it.ask === 'final' ? res(R, Y) : Y; }
    assert.equal(entero(esperado), L.respuestaEj1(it));
    assert.ok(L.respuestaEj1(it) >= 4);
  }
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj1, 12)) {
    const buena = { n: L.respuestaEj1(it), d: 1 };
    comprobarErrores(it, L.erroresEj1(it), buena, L.errorEj1, TX.pista);
    for (const e of L.erroresEj1(it)) { const v = L.comoDecimal(e); if (v) assert.equal(L.errorEj1(it, v), e.id); }
  }
});

test('ej. 2: el total coincide con el segundo camino y cumple las cotas', () => {
  for (const it of generarN(L.generarEj2, 21)) {
    const partes = it.tipo === 'parte' ? it.a : it.b - it.a;
    const T = mul(div([it.v, 1], [partes, 1]), [it.b, 1]);
    assert.equal(entero(T), L.respuestaEj2(it));
    const [mn, mx] = COTAS[it.ctx];
    assert.ok(L.respuestaEj2(it) >= mn && L.respuestaEj2(it) <= mx, `${it.ctx} ${L.respuestaEj2(it)}`);
    assert.ok(it.v >= 4);
  }
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj2, 22)) {
    const buena = { n: L.respuestaEj2(it), d: 1 };
    comprobarErrores(it, L.erroresEj2(it), buena, L.errorEj2, TX.pista);
    for (const e of L.erroresEj2(it)) { const v = L.comoDecimal(e); if (v) assert.equal(L.errorEj2(it, v), e.id); }
  }
});

test('ej. 3: la respuesta coincide con el segundo camino y cumple las cotas de precios y medidas', () => {
  for (const it of generarN(L.generarEj3, 31)) {
    const r = L.respuestaEj3(it);
    if (it.tipo === 'cambio') {
      const A = L.ARTICULOS[it.o1], B = L.ARTICULOS[it.o2];
      assert.notEqual(it.o1, it.o2);
      assert.ok(it.p1 >= A.pMin && it.p1 <= A.pMax && it.p2 >= B.pMin && it.p2 <= B.pMax);
      const gasto = it.n1 * it.p1 + it.n2 * it.p2;
      assert.ok(gasto < it.pago * 100 && r.k === 2 && r.m === it.pago * 100 - gasto);
      assert.ok(r.m >= 100 && it.n1 <= 6 && it.n2 <= 6);
    } else if (it.tipo === 'peso') {
      const P = L.PRODUCTOS[it.prod];
      assert.ok(it.p >= P.pMin && it.p <= P.pMax && it.q >= P.qMin && it.q <= P.qMax);
      const exacto = it.p * it.q / 1000;
      assert.notEqual(exacto % 1, 0.5);
      assert.equal(r.m, Math.round(exacto));
      assert.equal(r.k, 2);
    } else {
      assert.ok(it.L >= L.LARGOS[it.obj][0] && it.L <= L.LARGOS[it.obj][1] && it.l >= 15 && it.l <= 90);
      if (L.CORTES[it.obj] === 'tabla') assert.ok(it.L <= 500, `una tabla de ${it.L} cm`);
      assert.ok(it.L % it.l !== 0);
      assert.equal(r.m, Math.floor(it.L / it.l));
      assert.ok(r.m >= 4 && r.m <= 40);
    }
  }
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj3, 32)) {
    const b = L.respuestaEj3(it);
    const buena = { n: b.m, d: 10 ** b.k };
    const errores = L.erroresEj3(it);
    assert.ok(errores.length >= 2, `solo ${errores.length}`);
    for (const e of errores) {
      assert.ok(errorValido(e.id) && L.ERRORES_PROPIOS[e.id] && TX.pista[e.id], e.id);
      assert.notEqual(e.n * buena.d, buena.n * e.d);
    }
    for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.notEqual(errores[i].n * errores[j].d, errores[j].n * errores[i].d);
    assert.equal(L.errorEj3(it, b), null);
    for (const e of errores) assert.equal(L.errorEj3(it, L.comoDecimal(e)), e.id);
  }
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generarEj1, 41), L.clave1);
  variedad(generarN(L.generarEj2, 42), L.clave2);
  variedad(generarN(L.generarEj3, 43), L.clave3);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const it of generarN(L.generarEj1, 51, 600)) {
      const t = enunciado1(it, idioma) + explica1(it, c) + feedback('1', explica1(it, c), c, L.erroresEj1(it)[0].id, barraSVG(1, it, idioma));
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarEj2, 52, 600)) {
      const t = enunciado2(it, idioma) + explica2(it, c) + barraSVG(2, it, idioma);
      assert.ok(limpio(t), t);
    }
    for (const it of generarN(L.generarEj3, 53, 600)) {
      const t = enunciado3(it, idioma) + explica3(it, c);
      assert.ok(limpio(t), t);
    }
    assert.ok(limpio(JSON.stringify(TX)));
  }
});

test('las decimales del texto usan la coma en español y el punto en inglés', () => {
  for (const it of generarN(L.generarEj3, 54, 600)) {
    assert.ok(!/\d\.\d/.test(enunciado3(it, 'es')), enunciado3(it, 'es'));
    assert.ok(!/\d,\d/.test(enunciado3(it, 'en')), enunciado3(it, 'en'));
  }
});

test('la figura: el texto alternativo no da la solución y las cifras de la barra se leen', () => {
  for (const it of generarN(L.generarEj1, 55, 300)) {
    for (const idioma of IDIOMAS) {
      const { alt, filas } = barraDe(1, it, idioma);
      // la respuesta no sale en el texto alternativo (salvo si coincide con un número de partes, que sí se dice)
      const r = L.respuestaEj1(it);
      assert.ok(!new RegExp(`(^|\\D)${r}(\\D|$)`).test(alt) || r < 10 || [it.a, it.b, it.c, it.d].includes(r), alt);
      assert.ok(!/\b1 sombreadas\b/.test(alt), alt);
      assert.ok(filas.length === (it.tipo === 'de' ? 1 : 2));
      const svg = barraSVG(1, it, idioma);
      for (const m of svg.matchAll(/font-size="(\d+)"/g)) assert.ok(Number(m[1]) >= 12);
    }
  }
  for (const it of generarN(L.generarEj2, 56, 300)) {
    const { filas } = barraDe(2, it, 'es');
    assert.equal(filas.length, 1);
    assert.ok(filas[0].partes === it.b);
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.equal(CASOS_HOJA.length, 0);
  for (const it of generarN(L.generarEj1, 57, 200)) assert.equal(L.esReservado(1, it), false);
  assert.ok(pistaDe('coma-corrida'));
});

// Revisión del tema (tarea 76 del reparto P2E): «1.200 litros» con el punto de los miles no es 1,2.
test('ej. 1 y 2: el separador de miles (punto, coma o espacio) se lee como miles; en el ej. 3 la coma es decimal', () => {
  for (const ej of [1, 2]) {
    for (const t of ['1.200', '1,200', '1 200', '1 200', '1200', ' 1200 ']) assert.equal(L.leerRespuesta(t, ej).m, 1200, `${t} (ej. ${ej})`);
    assert.equal(L.leerRespuesta('12,5', ej).m / 10, 12.5);
    assert.equal(L.leerRespuesta('abc', ej), null);
  }
  const v = L.leerRespuesta('4,500', 3);
  assert.ok(v.m / 10 ** v.k === 4.5, 'en el ej. 3, 4,500 € son 4,50 €');
  // toda respuesta de 1000 o más del ej. 2, escrita con el punto de los miles, es un acierto
  const rng = crearRng(7620);
  let vistas = 0;
  for (let i = 0; i < 4000; i++) {
    const it = L.generarEj2(rng);
    const r = L.respuestaEj2(it);
    if (r < 1000) continue;
    vistas++;
    const t = `${Math.floor(r / 1000)}.${String(r % 1000).padStart(3, '0')}`;
    assert.equal(L.errorEj2(it, L.leerRespuesta(t, 2)), null, t);
  }
  assert.ok(vistas > 50, `solo ${vistas} respuestas de 1000 o más`);
});
