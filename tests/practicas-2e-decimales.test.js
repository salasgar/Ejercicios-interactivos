// Práctica de 2.º «Operaciones con decimales» (ficha 18 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente de `logica.js`: racionales [n, d] con enteros y un evaluador
// propio del texto de las combinadas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { pasosPosibles, aplicarPaso, valorLiteral } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-decimales/reserva.js';
import * as L from '../practicas/2e-decimales/logica.js';
import { TX, explica1, explica3, explica4, explicaPasos, feedback, expresion1, expresion3, expresion4 } from '../practicas/2e-decimales/textos.js';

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
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.02, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino: racionales [n, d] con enteros y mcd a mano.
const mcdLento = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const red = ([n, d]) => { if (d < 0) { n = -n; d = -d; } const g = mcdLento(n, d) || 1; return [n / g, d / g]; };
const sum = ([a, b], [c, d]) => red([a * d + c * b, b * d]);
const res = ([a, b], [c, d]) => red([a * d - c * b, b * d]);
const mul = ([a, b], [c, d]) => red([a * c, b * d]);
const div = ([a, b], [c, d]) => red([a * d, b * c]);
const lee = s => { const [e, f = ''] = s.split('.'); return red([Number(e + f), 10 ** f.length]); };
const deDecimal = d => red([d.m, 10 ** d.k]);
const igual = (x, y) => x[0] === y[0] && x[1] === y[1];
const cifras = ([n, d]) => { let k = 0; let x = d; while (x % 10 === 0) { x /= 10; k++; } let dd = d; let c = 0; while (dd % 2 === 0) { dd /= 2; c++; } let f = 0; while (dd % 5 === 0) { dd /= 5; f++; } return dd === 1 ? Math.max(c, f) : null; };

function evaluar(texto) {
  const tokens = texto.match(/\d+(?:\.\d+)?|[−+·:()]/g);
  let i = 0;
  const sig = () => tokens[i++];
  const ver = () => tokens[i];
  function atomo() {
    const t = sig();
    if (t === '(') { const v = expr(); sig(); return v; }
    return lee(t);
  }
  function termino() {
    let v = atomo();
    while (ver() === '·' || ver() === ':') v = sig() === '·' ? mul(v, atomo()) : div(v, atomo());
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

const comprobarErrores = (errores, buena, it, clasifica, vistos) => {
  const claves = [buena];
  for (const e of errores) {
    assert.ok(errorValido(e.id) === e.id, e.id);
    assert.ok(!igual(deDecimal(e.valor), deDecimal(buena)), `${e.id} vale como la buena`);
    assert.ok(!claves.some(c => igual(c, deDecimal(e.valor))), `dos iguales: ${e.id}`);
    claves.push(deDecimal(e.valor));
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    if (clasifica) assert.equal(clasifica(it, e.valor), e.id);
    vistos.add(e.id);
  }
};

// --- Ejercicio 1 ----------------------------------------------------------------------------

test('ej. 1: el cociente coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj1, 11, 4000);
  for (const it of items) {
    const a = lee(it.a), b = lee(it.b);
    const q = div(a, b);
    assert.ok(igual(deDecimal(L.respuestaEj1(it)), q), L.clave1(it));
    const kb = (it.b.split('.')[1] ?? '').length;
    assert.ok(kb >= 1 && kb <= 2 && !it.b.endsWith('0'), `divisor ${it.b}`);
    assert.ok(q[1] === 1 || cifras(q) <= 2, `cociente no exacto ${L.clave1(it)}`);
    assert.ok(q[0] / q[1] >= 0.2 && q[0] / q[1] <= 60);
    assert.ok((it.a.split('.')[1] ?? '').length <= 3 && a[0] / a[1] <= 300);
    assert.ok(b[0] / b[1] > 0 && b[0] / b[1] < 10);
    assert.ok(!L.esReservado(1, it));
  }
  variedad(items, L.clave1, 200);
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj1)) {
    const errores = L.erroresEj1(it);
    assert.ok(errores.length >= 3, L.clave1(it));
    comprobarErrores(errores, deDecimal(L.respuestaEj1(it)), it, L.errorEj1, vistos);
    assert.equal(L.errorEj1(it, L.respuestaEj1(it)), null);
  }
  for (const id of ['coma-solo-en-divisor', 'olvida-coma-cociente', 'operacion-contraria']) assert.ok(vistos.has(id), id);
});

// --- Ejercicio 2 ----------------------------------------------------------------------------

test('ej. 2: el resultado coincide con el segundo camino, y todo paso en cualquier orden está en cota', () => {
  const items = generarN(L.generarEj2, 12, 1500);
  for (const it of items) {
    const v = evaluar(it.texto);
    assert.ok(igual(deDecimal(L.respuestaEj2(it)), v), it.texto);
    assert.ok(v[0] > 0 && cifras(v) !== null && cifras(v) <= 3 && v[0] / v[1] <= 300, it.texto);
    const operaciones = (it.texto.match(/[−+·:]/g) ?? []).length;
    assert.ok(operaciones >= 2 && operaciones <= 3, it.texto);
    assert.ok((it.texto.match(/\d\.\d/g) ?? []).length >= 2, `sin decimales: ${it.texto}`);
    const visto = new Set();
    const explorar = x => {
      const k = JSON.stringify(x);
      if (visto.has(k)) return;
      visto.add(k);
      if (valorLiteral(x) !== null) return;
      const pasos = pasosPosibles(x);
      assert.ok(pasos.length, it.texto);
      for (const p of pasos) {
        const d = p.valor;
        const r = [d.num, d.den];
        assert.ok(cifras(r) !== null && cifras(r) <= 3 && d.num > 0 && d.num / d.den <= 300, `${it.texto}: ${p.operacion}`);
        const o = L.opcionesDePasoDec(x, p, it.texto);
        assert.ok(o.falsas.length >= 2 && o.falsas.length <= 3, `${it.texto}: ${p.operacion}`);
        assert.ok(o.falsas.every(f => f.valor.m >= 0), it.texto);
        explorar(aplicarPaso(x, p));
      }
    };
    explorar(L.arbolDe(it.texto));
    assert.ok(!L.esReservado(2, it));
  }
  variedad(items, L.clave2, 300);
});

test('ej. 2: las opciones de cada paso son distintas por valor, con errores con nombre y pista', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj2, 13, 800)) {
    let x = L.arbolDe(it.texto);
    for (let i = 0; i < 6 && valorLiteral(x) === null; i++) {
      const paso = pasosPosibles(x)[0];
      const o = L.opcionesDePasoDec(x, paso, it.texto);
      const buena = deDecimal(o.correcta);
      assert.ok(igual(buena, red([paso.valor.num, paso.valor.den])));
      comprobarErrores(o.falsas, buena, null, null, vistos);
      const ordenadas = L.opcionesOrdenadas(o);
      assert.equal(ordenadas.length, o.falsas.length + 1);
      // La página marca «mal» la opción elegida si trae `error`: una sola sin él (la buena) y cada falsa con su nombre.
      assert.equal(ordenadas.filter(op => !op.error).length, 1, it.texto);
      assert.ok(igual(deDecimal(ordenadas.find(op => !op.error).valor), buena), it.texto);
      for (const f of o.falsas) assert.equal(ordenadas.find(op => op.valor === f.valor).error, f.id, it.texto);
      x = aplicarPaso(x, paso);
    }
  }
  for (const id of ['coma-corrida', 'alinea-a-la-derecha', 'coma-mal-puesta', 'coma-solo-en-divisor', 'operacion-contraria']) assert.ok(vistos.has(id), id);
});

test('ej. 2: tocar la operación que no toca se clasifica', () => {
  let jerarquia = 0;
  for (const it of generarN(L.generarEj2, 14, 500)) {
    const arbol = L.arbolDe(it.texto);
    const buenas = new Set(pasosPosibles(arbol).map(p => p.ruta));
    for (const ruta of ['', 'izq', 'der', 'izq.arg', 'der.izq']) {
      const r = L.clasificarToque(arbol, ruta);
      if (buenas.has(ruta)) assert.ok(r.valido);
      else if (!r.valido) { assert.ok(['jerarquia-olvidada', 'derecha-a-izquierda'].includes(r.error)); jerarquia++; }
    }
  }
  assert.ok(jerarquia > 100);
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

test('ej. 3: la respuesta coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj3);
  const vistas = new Set();
  for (const it of items) {
    const n = lee(it.n), c = lee(it.c);
    const r = it.op === '*' ? mul(n, c) : div(n, c);
    assert.ok(igual(deDecimal(L.resultadoEj3(it)), r), L.clave3(it));
    assert.ok(cifras(r) <= 3 && r[0] / r[1] <= 500);
    const cc = c[0] / c[1];
    assert.ok(cc > 0 && cc !== 1);
    assert.notEqual(r[0] * n[1], n[0] * r[1], 'el resultado igual a N');
    const mayor = r[0] * n[1] > n[0] * r[1];
    assert.equal(L.respuestaEj3(it), mayor ? 'mayor' : 'menor');
    assert.equal(mayor, (it.op === '*') === (cc > 1));
    assert.equal(L.errorEj3(it, L.respuestaEj3(it)), null);
    const mal = L.errorEj3(it, L.OTRA[L.respuestaEj3(it)]);
    assert.ok(errorValido(mal) === mal && TX.pista[mal], mal);
    const esperado = it.op === '*' ? (cc < 1 ? 'multiplicar-siempre-agranda' : 'multiplicar-por-mayor-achica') : (cc < 1 ? 'dividir-siempre-achica' : 'dividir-por-mayor-agranda');
    assert.equal(mal, esperado);
    vistas.add(`${it.op}${cc > 1}${L.respuestaEj3(it)}`);
    assert.ok(!L.esReservado(3, it));
  }
  assert.equal(vistas.size, 4);
  variedad(items, L.clave3, 300);
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

test('ej. 4: el resultado coincide con el segundo camino y cumple las cotas', () => {
  const items = generarN(L.generarEj4);
  const tipos = new Set();
  for (const it of items) {
    tipos.add(it.tipo);
    let esperado;
    if (it.tipo === 'suma') { const [n, m] = it.a.split('/').map(Number); esperado = sum(red([n, m]), lee(it.b)); } else {
      assert.ok(['0.5', '0.25', '0.2', '0.75'].includes(it.a), it.a);
      assert.ok(/^\d+$/.test(it.b));
      esperado = it.tipo === 'por' ? mul(lee(it.a), lee(it.b)) : div(lee(it.b), lee(it.a));
      assert.equal(esperado[1], 1, `resultado no entero: ${L.clave4(it)}`);
      assert.ok(esperado[0] <= 1000 && esperado[0] > 0);
    }
    assert.ok(igual(deDecimal(L.respuestaEj4(it)), esperado), L.clave4(it));
    assert.ok(cifras(esperado) <= 3);
    assert.ok(!L.esReservado(4, it));
  }
  assert.deepEqual([...tipos].sort(), ['entre', 'por', 'suma']);
  variedad(items, L.clave4, 200);
});

test('ej. 4: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj4)) {
    const errores = L.erroresEj4(it);
    assert.ok(errores.length >= 2, L.clave4(it));
    comprobarErrores(errores, deDecimal(L.respuestaEj4(it)), it, L.errorEj4, vistos);
  }
  for (const id of ['equivalencia-equivocada', 'operacion-contraria', 'fraccion-como-decimas', 'coma-corrida']) assert.ok(vistos.has(id), id);
});

// --- Comunes --------------------------------------------------------------------------------

test('los textos, los enunciados y los feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, ex, enun] of [[L.generarEj1, explica1, expresion1], [L.generarEj3, explica3, expresion3], [L.generarEj4, explica4, expresion4]]) {
      for (const it of generarN(gen, 21, 300)) {
        const html = ex(it, c);
        assert.ok(limpio(html) && limpio(enun(it, idioma)), html);
        assert.ok(limpio(feedback('1', html, c, 'coma-corrida')));
      }
    }
    for (const it of generarN(L.generarEj2, 22, 150)) assert.ok(limpio(explicaPasos(it, c)) && limpio(L.htmlDecimal(L.arbolDe(it.texto), idioma, { marcar: true })));
  }
  const dato = JSON.stringify(TX);
  assert.ok(limpio(dato));
});

test('lo reservado para el papel (la hoja «Before we start», tarea 76), y los decimales del texto usan la coma o el punto según el idioma', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.deepEqual(CASOS_HOJA, [{ ejercicio: 1, clave: '3.6:0.4' }]);
  const it = { n: '2.5', op: '*', c: '0.5' };
  assert.match(expresion3(it, 'es'), /2,5 · 0,5/);
  assert.match(expresion3(it, 'en'), /2\.5 · 0\.5/);
  assert.match(L.htmlDecimal(L.arbolDe('(3.5 + 2.5) · 0.5'), 'es'), /\(3,5 \+ 2,5\) · 0,5/);
});

// Revisión del tema (tarea 76 del reparto P2E): en «0,1 + 1/4» el campo solo admite decimales; la consigna lo dice.
test('ej. 4: la suma con una fracción pide el resultado como número decimal', async () => {
  const { declaracionDe } = await import('../practicas/_comun/base.js');
  const { CATALOGO } = await import('../practicas/_comun/catalogo.js');
  const decl = await declaracionDe(CATALOGO.find(f => f.slug === '2e-decimales'));
  const def = decl.ejercicios[3];
  const rng = crearRng(764);
  let sumas = 0;
  for (let i = 0; i < 300; i++) {
    const it = def.generar(rng);
    for (const idioma of ['es', 'en']) {
      const texto = def.enunciado(it, { idioma, tt: o => o[idioma] });
      const pide = idioma === 'es' ? /como número decimal/ : /as a decimal/;
      assert.equal(pide.test(texto), it.tipo === 'suma', texto);
    }
    if (it.tipo === 'suma') sumas++;
  }
  assert.ok(sumas > 20);
});
