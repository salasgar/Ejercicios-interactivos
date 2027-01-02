// Práctica de 2.º «Combinadas y potencias de fracciones» (ficha 17 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente de `logica.js` (enteros a mano y un
// evaluador propio del texto de las combinadas).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { fraccion, analizar, pasosPosibles, aplicarPaso, pasoCanonico, valorLiteral } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-combinadas-fracciones/reserva.js';
import * as L from '../practicas/2e-combinadas-fracciones/logica.js';
import { cuentaOperaciones } from '../practicas/combinadas-fracciones/logica.js';
import { TX, expresion1, expresion2, explica1, explica2, explicaPasos, feedback } from '../practicas/2e-combinadas-fracciones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);

function variedad(items, clave, minimo = 20) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
}

// Segundo camino: racionales como [n, d] con enteros y mcd a mano.
const mcdLento = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const red = ([n, d]) => { if (d < 0) { n = -n; d = -d; } const g = mcdLento(n, d) || 1; return [n / g, d / g]; };
const sum = ([a, b], [c, d]) => red([a * d + c * b, b * d]);
const res = ([a, b], [c, d]) => red([a * d - c * b, b * d]);
const mul = ([a, b], [c, d]) => red([a * c, b * d]);
const div = ([a, b], [c, d]) => red([a * d, b * c]);
const pot = (f, e) => { let r = [1, 1]; for (let i = 0; i < e; i++) r = mul(r, f); return r; };
const par = f => [f.n ?? f.num, f.d ?? f.den];
const mismo = (f, [n, d]) => f.num === n && f.den === d;
const igual = (x, y) => x[0] === y[0] && x[1] === y[1];

/** Evaluador propio del texto de una combinada: devuelve [n, d]. */
function evaluar(texto) {
  const tokens = texto.match(/\d+|[−+·:()[\]^/]/g);
  let i = 0;
  const sig = () => tokens[i++];
  const ver = () => tokens[i];
  function atomo() {
    let t = sig();
    let v;
    if (t === '(' || t === '[') { v = expr(); sig(); } else {
      v = [Number(t), 1];
      if (ver() === '/') { sig(); v = [Number(t), Number(sig())]; }
    }
    if (ver() === '^') { sig(); v = pot(red(v), Number(sig())); }
    return red(v);
  }
  function unario() {
    if (ver() === '−') { sig(); const [n, d] = unario(); return [-n, d]; }
    return atomo();
  }
  function termino() {
    let v = unario();
    while (ver() === '·' || ver() === ':') v = sig() === '·' ? mul(v, unario()) : div(v, unario());
    return v;
  }
  function expr() {
    let v = termino();
    while (ver() === '+' || ver() === '−') v = sig() === '+' ? sum(v, termino()) : res(v, termino());
    return v;
  }
  const v = expr();
  assert.equal(i, tokens.length, `sin consumir: ${texto}`);
  return v;
}

// --- Ejercicio 1 ----------------------------------------------------------------------------

test('ej. 1: la respuesta coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const base = par(it.base);
    const e = Math.abs(it.exp);
    let esperado = pot(base, e);
    if (it.exp < 0) esperado = red([esperado[1], esperado[0]]);
    assert.ok(mismo(L.respuestaEj1(it), esperado), L.clave1(it));
    assert.ok(it.base.d >= 2 && mcdLento(it.base.n, it.base.d) === 1);
    const tope = e === 2 ? 11 : e === 3 ? 5 : 3;
    assert.ok(Math.abs(it.base.n) <= tope && it.base.d <= tope, `base fuera de cota ${L.clave1(it)}`);
    assert.ok(e >= 2 && e <= 4);
    assert.ok(esperado[1] !== 1 && Math.abs(esperado[0]) <= 1500 && esperado[1] <= 1500);
    assert.equal(it.tipo === 'neg', it.base.n < 0);
    assert.equal(it.tipo === 'expneg', it.exp < 0);
    assert.ok(L.esAciertoEj1(it, fraccion(esperado[0], esperado[1])));
    assert.ok(!L.esAciertoEj1(it, fraccion(esperado[0] + 1, esperado[1])));
    assert.equal(L.errorEj1(it, fraccion(esperado[0] * 2, esperado[1] * 2)), 'sin-simplificar');
  }
  for (const t of L.TIPOS_EJ1) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.tipo === 'neg' && i.exp % 2 === 0) && items.some(i => i.tipo === 'neg' && i.exp % 2 !== 0));
  variedad(items, L.clave1, 60);
});

test('ej. 1: todo error con nombre es distinto de la respuesta buena y se reconoce', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj1)) {
    const buena = L.respuestaEj1(it);
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 3, L.clave1(it));
    const claves = new Set([buena.clave()]);
    for (const e of errores) {
      assert.ok(errorValido(e.id) === e.id);
      assert.ok(!e.valor.equals(buena), e.id);
      assert.ok(!claves.has(e.valor.clave()), `dos iguales: ${e.id}`);
      claves.add(e.valor.clave());
      assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
      assert.equal(L.errorEj1(it, e.valor), e.id);
      vistos.add(e.id);
    }
  }
  for (const id of ['eleva-solo-el-numerador', 'base-por-exponente', 'potencia-par-negativa', 'signo-perdido', 'no-invierte-exponente-negativo', 'exponente-negativo-da-negativo']) assert.ok(vistos.has(id), id);
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: la respuesta cumple la propiedad (segundo camino) y las cotas', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const a = par(it.a);
    assert.ok(it.a.d >= 2 && mcdLento(it.a.n, it.a.d) === 1 && it.a.n >= 1 && it.a.n <= 9 && it.a.d <= 9);
    const r = L.respuestaEj2(it);
    switch (it.tipo) {
      case 'prod': assert.ok(igual(mul(pot(a, it.m), pot(a, it.k)), pot(a, r))); assert.ok(r >= 4 && r <= 10); break;
      case 'coc': assert.ok(igual(div(pot(a, it.m), pot(a, it.k)), r >= 0 ? pot(a, r) : red([pot(a, -r)[1], pot(a, -r)[0]]))); assert.notEqual(r, 0); assert.ok(it.m <= 6 && it.k <= 6); break;
      case 'pot': assert.ok(igual(pot(pot(a, it.m), it.k), pot(a, r))); assert.ok(!(it.m === 2 && it.k === 2)); break;
      default: {
        const b = par(it.b);
        const x = par(r);
        assert.ok(mcdLento(x[0], x[1]) === 1 && x[1] >= 2 && x[0] <= 99 && x[1] <= 99);
        assert.ok(it.m >= 2 && it.m <= 4);
        if (it.tipo === 'prodExp') assert.ok(igual(mul(pot(a, it.m), pot(b, it.m)), pot(x, it.m)));
        else assert.ok(igual(div(pot(a, it.m), pot(b, it.m)), pot(x, it.m)));
        assert.ok(L.esAciertoEj2(it, r) && !L.esAciertoEj2(it, fraccion(x[0] + 1, x[1])));
      }
    }
    if (!L.pideBaseEj2(it)) assert.ok(L.esAciertoEj2(it, r) && !L.esAciertoEj2(it, r + 1));
  }
  for (const t of L.TIPOS_EJ2) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.tipo === 'coc' && L.respuestaEj2(i) < 0));
  variedad(items, L.clave2, 200);
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generarEj2)) {
    const errores = L.erroresEj2(it);
    assert.ok(errores.length >= 1, L.clave2(it));
    const buena = L.respuestaEj2(it);
    const claves = new Set([L.pideBaseEj2(it) ? buena.clave() : buena]);
    for (const e of errores) {
      const k = L.pideBaseEj2(it) ? e.valor.clave() : e.valor;
      assert.ok(errorValido(e.id) === e.id);
      assert.ok(!claves.has(k), `repetido: ${e.id}`);
      claves.add(k);
      assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
      assert.equal(L.errorEj2(it, e.valor), e.id);
    }
    assert.equal(L.errorEj2(it, L.pideBaseEj2(it) ? fraccion(97, 89) : 9999), 'otro-error');
  }
});

// --- Ejercicios 3 y 4 ----------------------------------------------------------------------

function ejercicioPasos(generar, minOps, maxOps, clave, semilla) {
  const items = generarN(generar, semilla);
  for (const it of items) {
    const arbol = analizar(it.texto);
    const final = evaluar(it.texto);
    assert.ok(mismo(L.respuestaEj3(it), final), `${it.texto}: ${final}`);
    assert.ok(final[0] !== 0 && Math.abs(final[0]) <= 99 && final[1] <= 99, it.texto);
    const ops = cuentaOperaciones(arbol);
    assert.ok(ops >= minOps && ops <= maxOps, it.texto);
    // Camino canónico y un camino al azar: cotas, valores y opciones en cada paso.
    for (const azar of [false, true]) {
      let x = arbol;
      let k = 0;
      while (valorLiteral(x) === null) {
        const pasos = pasosPosibles(x);
        const p = azar ? pasos[(k++ * 7 + it.texto.length) % pasos.length] : pasoCanonico(x);
        assert.ok(p.valor.num !== 0 && Math.abs(p.valor.num) <= L.MAX_PASO && p.valor.den <= L.MAX_PASO, `${it.texto}: paso ${p.operacion}`);
        const o = L.opcionesDePasoX(x, p);
        assert.ok(o.falsas.length >= 2, `${it.texto}: pocas falsas en ${p.operacion}`);
        const vistos = new Set([o.correcta.clave()]);
        for (const f of o.falsas) {
          assert.ok(errorValido(f.error) === f.error);
          assert.ok(!vistos.has(f.valor.clave()), `repetida en ${p.operacion}`);
          vistos.add(f.valor.clave());
        }
        x = aplicarPaso(x, p);
      }
      assert.ok(mismo(valorLiteral(x), final));
    }
  }
  variedad(items, clave, 150);
  return items;
}

test('ej. 3: un paréntesis, sin potencias, resultado y cada paso en cotas', () => {
  const items = ejercicioPasos(L.generarEj3, 2, 3, L.clave3, 13);
  for (const it of items) {
    assert.equal((it.texto.match(/\(/g) ?? []).length - (it.texto.match(/\(−\d+(\/\d+)?\)/g) ?? []).length, 1, it.texto);
    assert.ok(!/\^|\[/.test(it.texto), it.texto);
  }
  assert.ok(items.some(i => /\(−|^−/.test(i.texto)));
});

test('ej. 4: potencias y corchetes, 3-4 operaciones, resultado y cada paso en cotas', () => {
  const items = ejercicioPasos(L.generarEj4, 3, 4, L.clave4, 14);
  assert.ok(items.every(i => /\^/.test(i.texto)) || items.some(i => /\^/.test(i.texto)));
  assert.ok(items.some(i => /\[/.test(i.texto)) && items.some(i => /\^/.test(i.texto)));
});

test('ej. 3 y 4: las opciones de una potencia son falsas y con pista', () => {
  let vistas = 0;
  for (const it of generarN(L.generarEj4, 15, 1000)) {
    let x = analizar(it.texto);
    while (valorLiteral(x) === null) {
      const p = pasoCanonico(x);
      if (p.tipo === 'pot') {
        vistas++;
        for (const f of L.opcionesDePasoX(x, p).falsas) assert.ok(TX.pista[f.error], `sin pista: ${f.error}`);
      }
      x = aplicarPaso(x, p);
    }
  }
  assert.ok(vistas > 200);
});

// --- Reservados y textos -------------------------------------------------------------------

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  const gens = [L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4];
  const claves = [L.clave1, L.clave2, L.clave3, L.clave4];
  gens.forEach((g, i) => {
    const e = i + 1;
    const it = g(crearRng(5));
    HUELLAS_EXAMEN.add(L.huellaDe(e, it));
    try {
      assert.ok(L.esReservado(e, it));
      for (const x of generarN(g, 3, 1500)) assert.notEqual(claves[i](x), claves[i](it));
    } finally {
      HUELLAS_EXAMEN.delete(L.huellaDe(e, it));
    }
    assert.ok(!L.esReservado(e, it));
  });
});

test('textos: expresiones, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 300; i++) {
      const i1 = L.generarEj1(r); const i2 = L.generarEj2(r); const i3 = L.generarEj3(r); const i4 = L.generarEj4(r);
      const htmls = [expresion1(i1), expresion2(i2), explica1(i1, c), explica2(i2, c), explicaPasos(i3, c), explicaPasos(i4, c),
        feedback('3', explica1(i1, c), c, 'sin-simplificar'), feedback('3', explica2(i2, c), c, L.erroresEj2(i2)[0].id)];
      for (const h of htmls) {
        assert.ok(limpio(h), h);
        assert.equal((h.match(/<ol/g) ?? []).length, (h.match(/<\/ol>/g) ?? []).length);
        assert.equal((h.match(/<span/g) ?? []).length, (h.match(/<\/span>/g) ?? []).length);
        assert.equal((h.match(/<sup>/g) ?? []).length, (h.match(/<\/sup>/g) ?? []).length);
      }
      assert.match(expresion2(i2), /□/);
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  const it = L.generarEj1(crearRng(4));
  assert.notEqual(explica1(it, ctx('es')), explica1(it, ctx('en')));
});

test('pantalla: las operaciones que se tocan miden 44 px o más de ancho (con el borde y el relleno)', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../practicas/2e-combinadas-fracciones/estilos.css', import.meta.url), 'utf8');
  const regla = css.match(/(?:^|\n)\.frac-op \{([^}]*)\}/)?.[1] ?? '';
  assert.match(regla, /box-sizing:\s*border-box/, 'sin border-box, 44 px de min-width no cuentan el borde');
  assert.match(regla, /min-width:\s*max\([^;]*\b44px\)/, 'el ancho mínimo tiene que ser de 44 px o más');
});
