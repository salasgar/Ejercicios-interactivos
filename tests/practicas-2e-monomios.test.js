// Práctica de 2.º «Valor numérico y monomios» (ficha 57 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente hecho con números de JavaScript.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto as fTexto } from '../practicas/_comun/fracciones.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/2e-monomios/reserva.js';
import * as L from '../practicas/2e-monomios/logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe,
} from '../practicas/2e-monomios/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinEtiquetas = t => t.replace(/<[^>]+>/g, ' ');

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
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    assert.ok(!e.valor.equals(buena), 'un distractor vale lo mismo que la buena');
    assert.equal(errorDe(it, e.valor), e.id);
  }
  for (let i = 0; i < errores.length; i++) for (let j = i + 1; j < errores.length; j++) assert.ok(!errores[i].valor.equals(errores[j].valor), 'dos errores valen lo mismo');
  assert.equal(errorDe(it, buena), null);
}
const valorJs = (it, t) => t.c * Object.entries(t.exps).reduce((p, [l, e]) => p * (it.vals[l][0] / it.vals[l][1]) ** e, 1);

test('ej. 1: el valor sale por otro camino y el ítem cabe en las cotas', () => {
  const plantillas = new Set();
  for (const it of generarN(L.generarEj1, 11)) {
    plantillas.add(it.plantilla);
    const esperado = it.terms.reduce((s, t) => s + valorJs(it, t), 0);
    const r = L.respuesta1(it);
    assert.ok(Math.abs(r.valor() - esperado) < 1e-9, `${r.valor()} ≠ ${esperado}`);
    assert.ok(Math.abs(esperado) <= L.COTAS1.resultado, `resultado ${esperado}`);
    for (const t of it.terms) assert.ok(Math.abs(t.c) >= 1 && Math.abs(t.c) <= 9);
    const cubo = it.terms.some(t => Object.values(t.exps).some(e => e >= 3));
    for (const [n, d] of Object.values(it.vals)) {
      assert.ok(d === 1 || d === 2);
      assert.ok(n !== 0);
      assert.ok(Math.abs(n / d) <= (cubo ? L.COTAS1.valorCubo : L.COTAS1.valor), `valor ${n}/${d}`);
      if (d === 2) assert.ok(it.terms.every(t => Object.values(t.exps).reduce((a, b) => a + b, 0) <= 2), 'fracción solo con grado ≤ 2');
    }
  }
  assert.ok(plantillas.size >= 8, `solo ${plantillas.size} plantillas`);
});

test('ej. 1: errores con nombre reconocibles; la respuesta escrita se lee igual', () => {
  let conError = 0;
  for (const it of generarN(L.generarEj1, 12, 1000)) {
    const errores = L.errores1(it);
    if (errores.length) conError++;
    comprobarErrores(it, errores, L.respuesta1(it), L.error1, 0);
    const texto = fTexto(L.respuesta1(it));
    const leido = L.leerNumeroEj(texto.replace('−', '-'));
    assert.ok(leido.ok && L.error1(it, leido.valor) === null, texto);
  }
  assert.ok(conError > 700, `solo ${conError} ítems con algún error con nombre`);
});

test('ej. 2: coeficiente, grado, parte literal y semejante por otro camino', () => {
  const kinds = new Set();
  for (const it of generarN(L.generarEj2, 21)) {
    kinds.add(it.kind);
    const exps = Object.values(it.m.exps);
    assert.ok(Math.abs(it.m.c) >= 1 && Math.abs(it.m.c) <= L.COTAS2.coef);
    assert.ok(exps.length >= 1 && exps.length <= 2);
    assert.ok(exps.every(e => e >= 1 && e <= L.COTAS2.exp));
    assert.ok(exps.reduce((a, b) => a + b, 0) <= L.COTAS2.grado);
    if (it.kind === 'coef') assert.equal(L.respuesta2(it).valor(), it.m.c);
    if (it.kind === 'grado') assert.equal(L.respuesta2(it).valor(), exps.reduce((a, b) => a + b, 0));
    if (it.kind === 'literal') {
      assert.ok(Math.abs(it.m.c) > 1);
      const t = L.respuesta2(it).terminos()[0];
      assert.equal(t.coef.valor(), 1);
      assert.deepEqual({ ...t.exps }, { ...it.m.exps });
    }
    if (it.kind === 'semejante') {
      const lit = o => JSON.stringify(Object.entries(o.exps).sort());
      assert.equal(it.opciones.length, 3);
      assert.equal(it.opciones.filter(o => o.error === null).length, 1);
      assert.equal(it.opciones[it.buena].error, null);
      assert.equal(lit(it.opciones[it.buena].m), lit(it.m));
      assert.notEqual(it.opciones[it.buena].m.c, it.m.c, 'la buena repite el coeficiente');
      for (const [i, o] of it.opciones.entries()) {
        if (i !== it.buena) { assert.notEqual(lit(o.m), lit(it.m), 'un distractor es semejante'); assert.ok(o.error && TX.pista[o.error]); assert.ok(errorValido(o.error)); assert.ok(L.nombreError(o.error)); }
        assert.ok(Math.abs(o.m.c) >= 1 && Math.abs(o.m.c) <= L.COTAS2.coef);
      }
      assert.equal(new Set(it.opciones.map(o => L.clave3({ kind: 'x', terms: [o.m] }))).size, 3, 'opciones repetidas');
    }
  }
  assert.deepEqual([...kinds].sort(), ['coef', 'grado', 'literal', 'semejante']);
});

test('ej. 2: lo que se teclea se lee y los errores se reconocen', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj2, 22, 2000)) {
    if (it.kind === 'semejante') continue;
    const r = L.respuesta2(it);
    const texto = it.kind === 'literal' ? r.aTexto() : String(r.valor());
    const leido = L.leerEj2(texto, it);
    assert.ok(leido.ok, texto);
    assert.equal(L.error2(it, leido.valor), null);
    if (it.kind === 'coef' && it.m.c < 0) { assert.equal(L.error2(it, L.leerEj2(String(-it.m.c), it).valor), 'pierde-el-signo'); vistos.add('pierde-el-signo'); }
    if (it.kind === 'grado' && Object.keys(it.m.exps).length === 2 && L.error2(it, L.leerEj2('2', it).valor) === 'cuenta-las-letras') vistos.add('cuenta-las-letras');
    if (it.kind === 'literal') { const e = L.error2(it, L.leerEj2(L.txt(it.m), it).valor); assert.equal(e, 'incluye-el-coeficiente'); vistos.add(e); }
  }
  assert.ok(vistos.size >= 3);
  assert.equal(L.leerEj2('2x', { kind: 'literal', m: { c: 3, exps: { x: 1 } } }).ok, true);
});

test('ej. 3: la reducción sale por otro camino y los ítems son de los tres tipos', () => {
  const kinds = new Set();
  for (const it of generarN(L.generarEj3, 31)) {
    kinds.add(it.kind);
    assert.ok(it.terms.length >= 2 && it.terms.length <= 3);
    for (const t of it.terms) { assert.ok(Math.abs(t.c) >= 1 && Math.abs(t.c) <= L.COTAS3.coef); assert.ok(L.gradoT(t) <= L.COTAS3.grado); }
    const mapa = new Map();
    for (const t of it.terms) { const k = JSON.stringify(Object.entries(t.exps).sort()); mapa.set(k, (mapa.get(k) ?? 0) + t.c); }
    const r = L.respuesta3(it);
    assert.equal(r.numeroDeTerminos(), [...mapa.values()].filter(v => v !== 0).length);
    for (const t of r.terminos()) assert.equal(t.coef.valor(), mapa.get(JSON.stringify(Object.entries(t.exps).sort())));
    assert.equal(L.sePuedeReducir(it), mapa.size < it.terms.length);
    assert.equal(L.sePuedeReducir(it), it.kind !== 'ninguna');
    assert.ok(!r.esCero(), 'resultado 0');
  }
  assert.deepEqual([...kinds].sort(), ['ninguna', 'parcial', 'reducible']);
});

test('ej. 3: errores con nombre, botón y lectura del resultado', () => {
  for (const it of generarN(L.generarEj3, 32, 1000)) {
    const buena = L.respuesta3(it);
    comprobarErrores(it, L.errores3(it), buena, L.error3);
    assert.equal(L.error3(it, 'no-se-puede'), L.sePuedeReducir(it) ? 'no-ve-los-semejantes' : null);
    const leido = L.leerEj3(buena.aTexto(), it);
    assert.ok(leido.ok, buena.aTexto());
    assert.equal(L.error3(it, leido.valor), null);
    const sinReducir = L.leerEj3(L.textoSuma(it.terms), it);
    assert.ok(sinReducir.ok === !L.sePuedeReducir(it) || (!sinReducir.ok && sinReducir.motivo === 'sin-reducir'), 'sin reducir debería rechazarse');
    assert.equal(L.leerEj3(`(${buena.aTexto()})`, it).motivo, 'sin-operaciones');
  }
});

test('ej. 4: el producto y el cociente salen por otro camino y caben en las cotas', () => {
  const ops = new Set();
  for (const it of generarN(L.generarEj4, 41)) {
    ops.add(it.op);
    assert.ok(Math.abs(it.a.c) >= 1 && Math.abs(it.b.c) >= 1 && Math.abs(it.b.c) <= (it.op === 'div' ? L.COTAS4.coefDivisor : 6));
    const t = L.respuesta4(it).terminos()[0];
    assert.ok(Object.values(t.exps).every(e => e >= 1 && e <= L.COTAS4.expResultado) || Object.keys(t.exps).length === 0);
    if (it.op === 'mul') {
      assert.equal(t.coef.valor(), it.a.c * it.b.c);
      assert.ok(Math.abs(it.a.c * it.b.c) <= L.COTAS4.productoCoef);
      for (const l of new Set([...Object.keys(it.a.exps), ...Object.keys(it.b.exps)])) assert.equal(t.exps[l], (it.a.exps[l] ?? 0) + (it.b.exps[l] ?? 0));
    } else {
      assert.equal(t.coef.valor() * it.b.c, it.a.c);
      for (const l of Object.keys(it.a.exps)) assert.equal((t.exps[l] ?? 0) + (it.b.exps[l] ?? 0), it.a.exps[l]);
      assert.ok(Object.values(t.exps).every(e => e > 0));
    }
  }
  assert.deepEqual([...ops].sort(), ['div', 'mul']);
});

test('ej. 4: errores con nombre, y lectura del resultado', () => {
  for (const it of generarN(L.generarEj4, 42, 1000)) {
    const buena = L.respuesta4(it);
    comprobarErrores(it, L.errores4(it), buena, L.error4);
    const leido = L.leerEj4(buena.aTexto(), it);
    assert.ok(leido.ok, buena.aTexto());
    assert.equal(L.error4(it, leido.valor), null);
    assert.equal(L.leerEj4(`2x + 3x`, it).ok, false);
    assert.equal(L.leerEj4(`2 · 3x`, it).motivo, 'sin-operaciones');
  }
});

test('variedad: ningún ítem pasa del 10 %, sin repeticiones seguidas', () => {
  variedad(generarN(L.generarEj1, 51), L.clave1, 400);
  variedad(generarN(L.generarEj2, 52), L.clave2, 300);
  variedad(generarN(L.generarEj3, 53), L.clave3, 400);
  variedad(generarN(L.generarEj4, 54), L.clave4, 400);
});

test('textos: limpios en español e inglés, el enunciado no da la solución y la explicación acaba con ella', () => {
  const grupos = [[1, L.generarEj1, enunciado1, explica1, L.respuesta1], [2, L.generarEj2, enunciado2, explica2, null], [3, L.generarEj3, enunciado3, explica3, L.respuesta3], [4, L.generarEj4, enunciado4, explica4, L.respuesta4]];
  for (const [ej, gen, enun, expl, resp] of grupos) {
    for (const it of generarN(gen, 60 + ej, 1000)) {
      for (const idioma of IDIOMAS) {
        const e = enun(it, idioma);
        const x = expl(it, ctx(idioma));
        assert.ok(limpio(e), e);
        assert.ok(limpio(x), x);
        assert.ok(/La respuesta es|The answer is/.test(x));
        if (resp) {
          const r = resp(it);
          const sol = r.aTexto ? r.aTexto() : fTexto(r);
          assert.ok(sinEtiquetas(x).includes(sol.replace(/\s+/g, ' ')) || sinEtiquetas(x).includes(sol), `explicación sin la solución «${sol}»`);
          if (idioma === 'es' && (ej === 4 || (ej === 3 && L.sePuedeReducir(it) && r.numeroDeTerminos() >= 2))) assert.ok(!sinEtiquetas(e).replace(/\s+/g, ' ').includes(` ${sol} `), `el enunciado da la solución: ${sinEtiquetas(e)} | ${sol}`);
        }
      }
    }
  }
});

test('textos: cada error con nombre tiene pista en los dos idiomas y la nota aparece en el feedback', () => {
  for (const id of L.IDS_ERRORES) {
    assert.ok(pistaDe(id)?.es && pistaDe(id)?.en, `sin pista: ${id}`);
    assert.ok(errorValido(id));
    assert.ok(L.nombreError(id)?.es && L.nombreError(id)?.en);
  }
  const f = feedback('5', '<p>x</p>', ctx('es'), 'sumar-exponentes-al-sumar');
  assert.ok(limpio(f) && f.includes(TX.pista['sumar-exponentes-al-sumar'].es));
});

test('casos reservados: no salen y la lista está vacía o bien formada', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const it = generarN(L.generarEj4, 70, 1)[0];
  assert.equal(L.esReservado(4, it), false);
  CASOS_HOJA.push({ ejercicio: 4, clave: L.clave4(it) });
  try {
    assert.equal(L.esReservado(4, it), true);
    for (const otro of generarN(L.generarEj4, 71, 500)) assert.notEqual(L.clave4(otro), L.clave4(it));
  } finally { CASOS_HOJA.pop(); }
  const hash = L.huellaDe(4, it);
  HUELLAS_EXAMEN.add(hash);
  try { assert.equal(L.esReservado(4, it), true); } finally { HUELLAS_EXAMEN.delete(hash); }
});
