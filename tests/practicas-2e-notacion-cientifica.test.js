// Práctica de 2.º «Notación científica» (ficha 52 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) contra BigInt, un segundo camino independiente.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { decimal, deTexto, aTexto } from '../practicas/_comun/decimales.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-notacion-cientifica/reserva.js';
import * as L from '../practicas/2e-notacion-cientifica/logica.js';
import { TX, expresion1, expresion4, carta, explica1, explica2, explica3, explica4, explica5, feedback } from '../practicas/2e-notacion-cientifica/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);

function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}

/** Segundo camino: el número como fracción BigInt num/den con den potencia de 10. */
const fraccion = n => {
  const k = n.e - (n.d.length - 1);
  return k >= 0 ? { num: BigInt(n.d) * 10n ** BigInt(k), den: 1n } : { num: BigInt(n.d), den: 10n ** BigInt(-k) };
};
const igualesFr = (a, b) => a.num * b.den === b.num * a.den;
const menorFr = (a, b) => a.num * b.den < b.num * a.den;
/** El valor en texto con punto decimal, calculado solo con BigInt. */
function textoDecimal(n) {
  const f = fraccion(n);
  if (f.den === 1n) return f.num.toString();
  const den = f.den.toString().length - 1;
  const s = f.num.toString().padStart(den + 1, '0');
  return `${s.slice(0, s.length - den)}.${s.slice(s.length - den)}`;
}
const dec = texto => deTexto(texto);
const mant = n => dec(`${n.d[0]}.${n.d.slice(1) || '0'}`);
const enRango = n => n.d[0] !== '0' && n.d.length >= 1;

// --- Ejercicios 1 y 2 ---------------------------------------------------------------------

for (const [ej, gen, clave, errC, errD, candC, candD, emin, emax, dmin, dmax] of [
  [1, L.generarEj1, L.clave1, L.errorCientEj1, L.errorDecimalEj1, L.candidatosCientEj1, L.candidatosDecimalEj1, 4, 12, 3, 9],
  [2, L.generarEj2, L.clave2, L.errorCientEj2, L.errorDecimalEj2, L.candidatosCientEj2, L.candidatosDecimalEj2, -10, -3, -8, -3],
]) {
  test(`ej. ${ej}: el valor coincide con BigInt y se cumplen las cotas`, () => {
    const items = generarN(gen, 20 + ej);
    for (const it of items) {
      assert.ok(/^[1-9]\d{0,2}$/.test(it.n.d) && !it.n.d.endsWith('0'));
      const [a, b] = it.tipo === 'cient' ? [emin, emax] : [dmin, dmax];
      assert.ok(it.n.e >= a && it.n.e <= b, `${it.tipo} ${it.n.e}`);
      assert.equal(aTexto(L.valorDe(it.n), 'en').replace(/,/g, ''), textoDecimal(it.n));
      assert.ok(L.esAciertoCientifica(it.n, mant(it.n), it.n.e));
      if (it.tipo === 'decimal') assert.ok(L.esAciertoDecimal(it.n, dec(textoDecimal(it.n))));
      assert.equal(L.esReservado(ej, it), false);
    }
    for (const t of ['cient', 'decimal']) assert.ok(items.some(i => i.tipo === t));
    variedad(items, clave);
  });

  test(`ej. ${ej}: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce`, () => {
    for (const it of generarN(gen, 30 + ej)) {
      const buena = fraccion(it.n);
      const cs = candC(it.n);
      assert.ok(cs.length >= 2);
      assert.equal(new Set(cs.map(c => `${c.x.clave()}|${c.n}`)).size, cs.length);
      for (const c of cs) {
        assert.ok(!(c.x.equals(mant(it.n)) && c.n === it.n.e));
        assert.equal(errC(it, c.x, c.n), c.id);
        assert.ok(errorValido(c.id) === c.id, c.id);
      }
      const ds = candD(it.n);
      assert.ok(ds.length >= 2);
      assert.equal(new Set(ds.map(c => c.v.clave())).size, ds.length);
      for (const c of ds) {
        assert.notEqual(c.v.clave(), L.valorDe(it.n).clave());
        assert.equal(errD(it, c.v), c.id);
        assert.ok(errorValido(c.id) === c.id, c.id);
      }
      assert.equal(errC(it, mant(it.n), it.n.e), null);
      assert.equal(errC(it, dec('123456'), 99), 'otro-error-notacion');
      assert.equal(errD(it, dec('123456789.123')), 'otro-error-decimal');
      assert.ok(buena.num > 0n);
    }
  });
}

test('ej. 1 y 2: una mantisa sin normalizar del mismo valor se nombra', () => {
  const n = L.numero('35', 6);
  assert.equal(L.errorCientifica(n, [], dec('35'), 5), 'mantisa-sin-normalizar');
  assert.equal(L.errorCientifica(n, [], dec('0.35'), 7), 'mantisa-sin-normalizar');
  assert.equal(L.errorCientifica(n, [], dec('3.5'), 6), null);
  assert.equal(L.errorCientifica(n, [], dec('35'), 6), 'otro-error-notacion');
});

// --- Ejercicio 3 ----------------------------------------------------------------------------

test('ej. 3: el orden bueno coincide con BigInt, no está ya dado y las cartas son todas distintas', () => {
  const items = generarN(L.generarEj3, 23);
  for (const it of items) {
    assert.equal(it.cartas.length, 4);
    const fr = it.cartas.map(fraccion);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!igualesFr(fr[i], fr[j]));
    const bueno = L.ordenBueno(it);
    for (let k = 0; k < 3; k++) {
      const a = fr[bueno[k]], b = fr[bueno[k + 1]];
      assert.ok(it.creciente ? menorFr(a, b) : menorFr(b, a));
    }
    assert.notDeepEqual(bueno, [0, 1, 2, 3]);
    assert.ok(L.esAciertoEj3(it, bueno));
    assert.ok(it.cartas.every(c => c.e !== 0 && c.e >= -12 && c.e <= 12));
    assert.equal(L.esReservado(3, it), false);
  }
  for (const t of L.TIPOS_EJ3) assert.ok(items.some(i => i.tipo === t), t);
  assert.ok(items.some(i => i.creciente) && items.some(i => !i.creciente));
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre es otro orden, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj3, 24)) {
    const bueno = L.ordenBueno(it);
    const errores = L.erroresEj3(it);
    assert.equal(new Set(errores.map(e => e.orden.join())).size, errores.length);
    for (const e of errores) {
      assert.notDeepEqual(e.orden, bueno);
      assert.equal(e.orden.length, 4);
      assert.equal(new Set(e.orden).size, 4);
      assert.equal(L.errorEj3(it, e.orden), e.id);
      assert.ok(errorValido(e.id) === e.id, e.id);
    }
    assert.equal(L.errorEj3(it, bueno), null);
    assert.equal(L.errorEj3(it, [...bueno].reverse().reverse()), null);
  }
});

// --- Ejercicio 4 ----------------------------------------------------------------------------

test('ej. 4: el resultado coincide con BigInt, es exacto y cumple las cotas', () => {
  const items = generarN(L.generarEj4, 25);
  for (const it of items) {
    const r = L.resultadoEj4(it);
    assert.ok(r);
    const a = fraccion(it.a), b = fraccion(it.b), f = fraccion(r);
    const esperado = it.op === 'mul' ? { num: a.num * b.num, den: a.den * b.den } : { num: a.num * b.den, den: a.den * b.num };
    assert.ok(igualesFr(esperado, f));
    assert.ok(r.d.length <= 4 && r.e !== 0 && Math.abs(r.e) <= 15 && !r.d.endsWith('0'));
    assert.ok(it.a.d !== '1' && it.b.d !== '1');
    assert.ok(L.esAciertoEj4(it, L.mantisaDe(r), r.e));
    assert.equal(L.esReservado(4, it), false);
  }
  for (const t of L.TIPOS_EJ4) assert.ok(items.some(i => i.op === t), t);
  assert.ok(items.some(i => L.exponenteCrudoEj4(i) !== L.resultadoEj4(i).e), 'hay casos en que hay que ajustar');
  assert.ok(items.some(i => L.exponenteCrudoEj4(i) === L.resultadoEj4(i).e), 'hay casos en que no');
  variedad(items, L.clave4);
});

test('ej. 4: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj4, 26)) {
    const r = L.resultadoEj4(it);
    const cs = L.candidatosEj4(it);
    assert.equal(new Set(cs.map(c => `${c.x.clave()}|${c.n}`)).size, cs.length);
    for (const c of cs) {
      assert.ok(!(c.x.equals(L.mantisaDe(r)) && c.n === r.e));
      assert.equal(L.errorEj4(it, c.x, c.n), c.id);
      assert.ok(errorValido(c.id) === c.id, c.id);
    }
    assert.equal(L.errorEj4(it, L.mantisaDe(r), r.e), null);
    assert.equal(L.errorEj4(it, dec('9.99'), 77), 'otro-error-notacion');
  }
});

// --- Ejercicio 5 ----------------------------------------------------------------------------

test('ej. 5: la pantalla se lee con su signo y se cumplen las cotas', () => {
  const items = generarN(L.generarEj5, 27);
  for (const it of items) {
    const p = L.pantallaEj5(it.n);
    const m = /^(\d\.\d{1,2})E([+-])(\d\d)$/.exec(p);
    assert.ok(m, p);
    const e = (m[2] === '-' ? -1 : 1) * Number(m[3]);
    assert.equal(e, it.n.e);
    assert.ok(L.esAciertoEj5(it, dec(m[1]), e));
    assert.ok(Math.abs(e) >= 5 && Math.abs(e) <= 15);
    assert.ok(it.n.d.length >= 2 && it.n.d.length <= 3);
    assert.equal(L.esReservado(5, it), false);
  }
  assert.ok(items.some(i => i.n.e < 0) && items.some(i => i.n.e > 0));
  variedad(items, L.clave5);
});

test('ej. 5: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  for (const it of generarN(L.generarEj5, 28)) {
    const cs = L.candidatosEj5(it.n);
    assert.ok(cs.length >= 2);
    assert.equal(new Set(cs.map(c => `${c.x.clave()}|${c.n}`)).size, cs.length);
    for (const c of cs) {
      assert.ok(!(c.x.equals(L.mantisaDe(it.n)) && c.n === it.n.e));
      assert.equal(L.errorEj5(it, c.x, c.n), c.id);
      assert.ok(errorValido(c.id) === c.id, c.id);
    }
    assert.equal(L.errorEj5(it, L.mantisaDe(it.n), it.n.e), null);
  }
});

// --- Textos y reservas --------------------------------------------------------------------------

test('los enunciados y explicaciones no tienen restos y los dos idiomas tienen los mismos textos', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const it of generarN(L.generarEj1, 41, 200)) assert.ok(limpio(expresion1(it, idioma)) && limpio(explica1(it, c)));
    for (const it of generarN(L.generarEj2, 42, 200)) assert.ok(limpio(expresion1(it, idioma)) && limpio(explica2(it, c)));
    for (const it of generarN(L.generarEj3, 43, 200)) assert.ok(it.cartas.every(n => limpio(carta(n, idioma))) && limpio(explica3(it, c)));
    for (const it of generarN(L.generarEj4, 44, 200)) assert.ok(limpio(expresion4(it, idioma)) && limpio(explica4(it, c)));
    for (const it of generarN(L.generarEj5, 45, 200)) assert.ok(limpio(explica5(it, c)) && limpio(feedback(5, it, 'x', c)));
  }
  assert.equal(TX.ejercicios.length, 5);
  for (const e of TX.ejercicios) assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
  for (let i = 1; i <= 5; i++) assert.ok(TX[`ej${i}`].introduccion.es && TX[`ej${i}`].introduccion.en);
});

test('la reserva está vacía y el detector de reservados funciona con las huellas', () => {
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = { tipo: 'cient', n: L.numero('35', 6) };
  assert.equal(L.esReservado(1, it), false);
  assert.equal(typeof L.huellaDe(1, it), typeof L.huellaDe(2, it));
  assert.notEqual(L.huellaDe(1, it), L.huellaDe(2, it));
});

void decimal; void enRango;

// Tarea 75 (revisión de ENT): «600.000» en español (punto de millares, como se escribe en clase) se leía como 600 y se
// daba por mal en «Escribe el número con todas sus cifras». Con `millares` se lee 600 000; «0.002» sigue siendo un
// decimal, y en la mantisa (sin `millares`) «3.450» es 3,45.
test('lector: el punto de millares en español vale en el número con todas sus cifras, no en la mantisa', () => {
  const v = (t, idioma, o) => L.leerDec(t, idioma, o)?.clave() ?? null;
  assert.equal(v('600.000', 'es', { millares: true }), v('600000', 'es'));
  assert.equal(v('3.450.000', 'es', { millares: true }), v('3450000', 'es'));
  assert.equal(v('16 000', 'es', { millares: true }), v('16000', 'es'));
  assert.equal(v('0.002', 'es', { millares: true }), v('0,002', 'es'));
  assert.equal(v('2.5', 'es', { millares: true }), v('2,5', 'es'));
  assert.equal(v('3.450', 'es'), v('3,45', 'es'));
  assert.equal(v('7,510,000', 'en', { millares: true }), v('7510000', 'en'));
  assert.equal(v('600.000', 'en', { millares: true }), v('600', 'en'));
  for (const it of generarN(L.generarEj1, 46, 400)) {
    if (it.tipo !== 'decimal') continue;
    const s = L.valorDe(it.n).clave().replace(/\D.*$/, '');
    const conPuntos = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    assert.ok(L.esAciertoDecimal(it.n, L.leerDec(conPuntos, 'es', { millares: true })), conPuntos);
  }
});
