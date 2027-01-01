// Práctica de 2.º «Ecuaciones de segundo grado» (ficha 29 del reparto P2E): fuerza bruta (3000 ítems por ejercicio, semillas
// fijas) con un segundo camino independiente: sustituir las soluciones en la ecuación y, para a, b y c, comparar evaluando.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion, mayorNumero } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-segundo-grado/reserva.js';
import * as L from '../practicas/2e-segundo-grado/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-segundo-grado/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');
const F = (n, d = 1) => new Fraccion(n, d);
const miembros = (it, x) => { const q = leerEcuacion(it.eq).valor; return [q.izqP.evaluar(x), q.derP.evaluar(x)]; };

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function cotasDe(it) {
  assert.ok(mayorNumero(it.eq) <= L.COTAS.c, `número ${mayorNumero(it.eq)} en ${it.eq}`);
  const [a, b, c] = L.coeficientesDe(it);
  assert.ok(a.den === 1 && b.den === 1 && c.den === 1, `coeficientes no enteros en ${it.eq}`);
  assert.ok(Math.abs(a.num) <= L.COTAS.a && Math.abs(b.num) <= L.COTAS.b && Math.abs(c.num) <= L.COTAS.c, `coeficientes fuera de cota en ${it.eq}`);
  for (const s of L.solucionesDe(it)) {
    assert.ok(s.den <= L.COTAS.denominadorSolucion, `denominador ${s.den}`);
    assert.ok(Math.abs(s.valor()) <= L.COTAS.solucion + 1e-9, `solución ${s.valor()}`);
  }
}

/** Segundo camino: las soluciones cumplen la ecuación sustituyendo, y no hay otras (a lo sumo dos raíces: comprobación con Vieta). */
function comprobarDos(it) {
  const s = L.solucionesDe(it);
  assert.equal(s.length, 2, it.eq);
  for (const x of s) { const [i, d] = miembros(it, x); assert.ok(i.equals(d), `x = ${x.clave()} no cumple ${it.eq}`); }
  const [a, b, c] = L.coeficientesDe(it);
  assert.ok(s[0].sumar(s[1]).equals(b.opuesta().dividir(a)), `suma de raíces en ${it.eq}`);
  assert.ok(s[0].multiplicar(s[1]).equals(c.dividir(a)), `producto de raíces en ${it.eq}`);
}

function comprobarErrores(it, minimo) {
  const lista = L.errores(it);
  assert.ok(lista.length >= minimo, `solo ${lista.length} errores con nombre en ${it.eq}`);
  for (const e of lista) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
  }
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) assert.notEqual(lista[i].id, lista[j].id);
}

test('ej. 1: a, b y c leídos por otro camino (evaluando en cuatro puntos) y dentro de las cotas', () => {
  let conCero = 0, ceroB = 0, ceroC = 0;
  for (const it of generarN(L.generar1, 11)) {
    cotasDe(it);
    const q = leerEcuacion(it.eq).valor;
    assert.ok(q.izq && q.der && !/^0$/.test(q.aTexto('es').split(' = ')[1]), `todo en un miembro: ${it.eq}`);
    const [a, b, c] = L.coeficientesDe(it);
    for (const x of [-3, -1, 2, 5]) {
      const X = F(x);
      const izq = a.multiplicar(X).multiplicar(X).sumar(b.multiplicar(X)).sumar(c);
      const [i, d] = miembros(it, X);
      assert.ok(izq.equals(i.restar(d)), `a, b, c mal en ${it.eq} (x = ${x})`);
    }
    assert.ok(a.num !== 0);
    if (b.num === 0) ceroB++;
    if (c.num === 0) ceroC++;
    if (b.num === 0 || c.num === 0) conCero++;
  }
  assert.ok(ceroB > 300 && ceroC > 300, `b = 0 en ${ceroB}, c = 0 en ${ceroC}`);
  assert.ok(conCero < N * 0.6);
});

test('ej. 1: errores con nombre distintos de las formas válidas y entre sí, y reconocidos', () => {
  for (const it of generarN(L.generar1, 12, 1500)) {
    comprobarErrores(it, 2);
    const q = leerEcuacion(it.eq).valor;
    const validas = q.formasValidas().map(f => [f.a, f.b, f.c]);
    for (const v of validas) assert.equal(L.error1(it, v), null, `una forma válida da error en ${it.eq}`);
    for (const e of L.errores(it)) {
      assert.ok(validas.every(v => !v.every((x, i) => x.equals(e.terna[i]))), `${e.id} vale lo mismo que la buena en ${it.eq}`);
      assert.equal(L.error1(it, e.terna), e.id);
    }
    assert.equal(L.error1(it, [F(1000), F(7), F(3)]), 'otro-error');
  }
});

test('ej. 2: ax² + c = 0, dos soluciones opuestas o ninguna, comprobado sustituyendo', () => {
  const cuenta = { dos: 0, ninguna: 0 };
  let fracciones = 0;
  for (const it of generarN(L.generar2, 21)) {
    cotasDe(it);
    const [, b] = L.coeficientesDe(it);
    assert.equal(b.num, 0, `tiene término en x: ${it.eq}`);
    cuenta[it.tipo]++;
    assert.equal(L.tipoDe(it), it.tipo);
    if (it.tipo === 'dos') {
      comprobarDos(it);
      const [s1, s2] = L.solucionesDe(it);
      assert.ok(s1.equals(s2.opuesta()));
      if (s1.den > 1) fracciones++;
    } else {
      for (const x of [-7, -1, 0, 1, 3, F(1, 2), F(5, 3)]) { const [i, d] = miembros(it, typeof x === 'number' ? F(x) : x); assert.ok(!i.equals(d), `${it.eq} en x = ${x}`); }
    }
  }
  assert.ok(cuenta.ninguna > N * 0.2 && cuenta.ninguna < N * 0.3, `ninguna: ${cuenta.ninguna}`);
  assert.ok(fracciones > 100, `${fracciones} con fracciones`);
});

test('ej. 2: errores con nombre y botón «no tiene solución» (vale solo cuando no la hay)', () => {
  for (const it of generarN(L.generar2, 22, 1500)) {
    comprobarErrores(it, 1);
    const s = L.solucionesDe(it);
    if (it.tipo === 'ninguna') {
      assert.equal(L.error2(it, []), null);
      assert.ok(L.errores(it).some(e => e.id === 'ninguna-da-raices'));
      assert.equal(L.error2(it, [F(5)]), 'otro-error');
    } else {
      assert.equal(L.error2(it, [s[1], s[0]]), null, 'el orden no importa');
      const ning = L.errores(it).find(e => e.valor.soluciones.length === 0);
      assert.equal(L.error2(it, []), ning ? ning.id : 'otro-error');
      assert.equal(L.error2(it, [s[1]]), L.errores(it).find(e => e.valor.soluciones.length === 1 && e.valor.soluciones[0].equals(s[1]))?.id ?? 'otro-error');
    }
    for (const e of L.errores(it)) assert.equal(L.errorSoluciones(it, e.valor.soluciones), e.id);
  }
});

test('ej. 3: ax² + bx = 0, una solución es 0 y la otra se comprueba sustituyendo', () => {
  let fracciones = 0;
  for (const it of generarN(L.generar3, 31)) {
    cotasDe(it);
    const [, , c] = L.coeficientesDe(it);
    assert.equal(c.num, 0, `tiene término independiente: ${it.eq}`);
    comprobarDos(it);
    assert.ok(L.solucionesDe(it).some(s => s.num === 0), it.eq);
    if (L.solucionesDe(it).some(s => s.den > 1)) fracciones++;
  }
  assert.ok(fracciones > 100, `${fracciones} con fracciones`);
});

test('ej. 3: errores con nombre (perder el 0, solo el 0, el signo) distintos de la buena y reconocidos', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar3, 32, 1500)) {
    comprobarErrores(it, 2);
    const s = L.solucionesDe(it);
    assert.equal(L.error3(it, [s[1], s[0]]), null);
    for (const e of L.errores(it)) { vistos.add(e.id); assert.equal(L.errorSoluciones(it, e.valor.soluciones), e.id); }
    assert.equal(L.error3(it, [F(0)]), 'solo-cero');
  }
  assert.deepEqual([...vistos].sort(), ['factor-comun-signo', 'perder-la-solucion-cero', 'solo-cero']);
});

test('ej. 4: con la fórmula, discriminante cuadrado perfecto y soluciones enteras o fracciones sencillas', () => {
  let fracciones = 0, enteras = 0;
  for (const it of generarN(L.generar4, 41)) {
    cotasDe(it);
    comprobarDos(it);
    const [a, b, c] = L.coeficientesDe(it);
    const disc = b.multiplicar(b).restar(a.multiplicar(c).multiplicar(4));
    assert.ok(disc.den === 1 && disc.num > 0 && Number.isInteger(Math.sqrt(disc.num)), `discriminante ${disc.num} en ${it.eq}`);
    assert.ok(b.num !== 0 && c.num !== 0, it.eq);
    if (L.solucionesDe(it).some(s => s.den > 1)) fracciones++; else enteras++;
  }
  assert.ok(fracciones > 500 && enteras > 1500, `${fracciones} con fracciones, ${enteras} enteras`);
});

test('ej. 4: errores con nombre de la fórmula distintos de la buena y reconocidos', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar4, 42, 1500)) {
    comprobarErrores(it, 2);
    for (const e of L.errores(it)) { vistos.add(e.id); assert.equal(L.errorSoluciones(it, e.valor.soluciones), e.id); }
    assert.equal(L.error4(it, L.solucionesDe(it)), null);
  }
  assert.ok(['formula-sin-menos-b', 'formula-entre-a', 'formula-entre-2'].every(id => vistos.has(id)), [...vistos].join());
});

test('lo que teclea el alumno en cada casilla: formas equivalentes valen y lo que no es un número, no', () => {
  const casos = [['5/2', 5, 2], ['2,5', 5, 2], ['2.5', 5, 2], ['10/4', 5, 2], ['-3', -3, 1], ['−3', -3, 1], [' x=−3 ', -3, 1], ['(−6)/2', -3, 1], ['+4', 4, 1], ['0', 0, 1]];
  for (const [t, n, d] of casos) {
    const r = L.leerNumeroCaja(t);
    assert.ok(r.ok, t);
    assert.ok(r.valor.equals(F(n, d)), t);
  }
  for (const t of ['', 'hola', '3, 4', 'no tiene solución', '3/0']) assert.equal(L.leerNumeroCaja(t).ok, false, t);
  assert.ok(L.leerNumeroCaja('3, 4').mensaje.es);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 500);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, semilla] of [[L.generar1, enunciado1, explica1, 61], [L.generar2, enunciado2, explica2, 62], [L.generar3, enunciado3, explica3, 63], [L.generar4, enunciado4, explica4, 64]]) {
      for (const it of generarN(gen, semilla, 400)) {
        const t = `${en(it, idioma)} ${ex(it, c)} ${feedback('x = 1', ex(it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
      }
    }
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    for (const ej of [TX.ej1, TX.ej2, TX.ej3, TX.ej4]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]), id);
  }
});

test('los enunciados no dan la respuesta', () => {
  for (const idioma of IDIOMAS) {
    for (const [gen, en, semilla] of [[L.generar1, enunciado1, 71], [L.generar2, enunciado2, 72], [L.generar3, enunciado3, 73], [L.generar4, enunciado4, 74]]) {
      for (const it of generarN(gen, semilla, 400)) {
        const t = sinHtml(en(it, idioma).replace(/<p class="ecuacion">.*?<\/p>/, ''));
        assert.ok(!/a = |b = |c = /.test(t.replace(/ax² \+ bx \+ c = 0/, '')), t);
        for (const s of L.solucionesDe(it)) assert.ok(!t.includes(`x = ${s.clave()}`));
      }
    }
  }
});

test('la ecuación escrita se lee igual y no hay figuras', () => {
  for (const gen of [L.generar1, L.generar2, L.generar3, L.generar4]) {
    for (const it of generarN(gen, 81, 300)) {
      assert.equal(leerEcuacion(it.eq).valor.aTexto('es'), it.eq);
      assert.ok(!/[*×]/.test(enunciado2(it, 'en')) && !/<svg/.test(enunciado2(it, 'es')));
    }
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const ej of [1, 2, 3, 4]) {
    const gen = [null, L.generar1, L.generar2, L.generar3, L.generar4][ej];
    const clave = [null, L.clave1, L.clave2, L.clave3, L.clave4][ej];
    const it = generarN(gen, 90 + ej, 1)[0];
    assert.equal(L.esReservado(ej, it), false);
    assert.ok(L.huellaDe(ej, it).length > 3);
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(it) });
    try {
      assert.equal(L.esReservado(ej, it), true);
      for (let i = 0; i < 1500; i++) assert.notEqual(clave(gen(crearRng(1000 + i))), clave(it));
    } finally { CASOS_HOJA.pop(); }
  }
});
