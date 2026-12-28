// Propiedades de las potencias y última cifra (practicas/propiedades/):
// los exponentes y las cifras se comprueban evaluando con BigInt, no con las
// funciones de logica.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import {
  generarJuntar, generarPotencias, generarUltima, razonNoJunta, exponenteJunto, juntar,
  terminado, resolver, evaluarCadena, ciclo, ultimaCifra, posicionEnCiclo,
  MIN_EXP, MAX_EXP, BASES_ULTIMA, CELDAS,
} from '../practicas/propiedades/logica.js';

const N = 3000;
const B = BigInt;

/** Valor de un término (base^exp)^k con BigInt. */
const valor = t => (B(t.base) ** B(t.exp)) ** B(t.k ?? 1);

/** Valor de la cadena evaluada de izquierda a derecha, con BigInt (la división tiene que ser exacta). */
function valorCadena(terminos, ops) {
  let v = valor(terminos[0]);
  ops.forEach((op, i) => {
    const w = valor(terminos[i + 1]);
    if (op === '·') v *= w;
    else { assert.equal(v % w, 0n, 'cociente no exacto'); v /= w; }
  });
  return v;
}

test('ejercicio 1: lo que queda al juntar todo vale lo mismo que la cadena, por fuerza bruta', () => {
  const rng = crearRng(3301);
  const largos = { 2: 0, 3: 0 };
  let ajenas = 0, cocientes = 0;
  for (let i = 0; i < N; i++) {
    const it = generarJuntar(rng, { aciertos: i % 12 });
    assert.equal(it.tipo, 'juntar');
    const { terminos, operadores } = it;
    assert.equal(operadores.length, terminos.length - 1);
    largos[terminos.length]++;
    // El valor de la cadena (con BigInt) es el de las potencias que quedan, también con BigInt.
    const queda = it.solucion;
    let v = valor({ base: queda[0].base, exp: queda[0].exp });
    const ajena = new Set(terminos.map(t => t.base)).size > 1;
    if (ajena) {
      ajenas++;
      // Con una base distinta la cadena no se reduce a una sola potencia: se comprueba
      // que lo que queda son dos términos y que la ajena sigue ahí.
      assert.equal(queda.length, 2);
      assert.notEqual(queda[0].base, queda[1].base);
      continue;
    }
    assert.equal(queda.length, 1);
    assert.equal(valorCadena(terminos, operadores), v);
    if (operadores.includes(':')) cocientes++;
    // Ningún exponente intermedio ni final sale de [MIN_EXP, MAX_EXP].
    queda.forEach(q => { assert.ok(q.exp >= MIN_EXP && q.exp <= MAX_EXP); });
  }
  assert.ok(largos[2] > 200 && largos[3] > 200, JSON.stringify(largos));
  assert.ok(ajenas > 100, `ajenas: ${ajenas}`);
  assert.ok(cocientes > 300, `cocientes: ${cocientes}`);
});

test('ejercicio 1: cada fusión posible da el exponente que da el valor (BigInt) y nunca hay exponentes negativos', () => {
  const rng = crearRng(3302);
  for (let i = 0; i < N; i++) {
    const { terminos, operadores } = generarJuntar(rng, { aciertos: 10 });
    const recorrer = (t, o) => {
      for (let j = 0; j < t.length - 1; j++) {
        const razon = razonNoJunta(t, o, j);
        if (t[j].base !== t[j + 1].base) { assert.equal(razon, 'bases'); continue; }
        if (j > 0 && o[j - 1] !== '·') { assert.equal(razon, 'orden'); continue; }
        assert.equal(razon, null);
        const e = exponenteJunto(t, o, j);
        assert.ok(e >= 0);
        // Misma operación con BigInt sobre el par.
        const a = valor(t[j]), b = valor(t[j + 1]);
        const par = o[j] === '·' ? a * b : a / b;
        assert.equal(par, B(t[j].base) ** B(e));
        const r = juntar(t, o, j, e);
        assert.equal(r.terminos.length, t.length - 1);
        recorrer(r.terminos, r.ops);
      }
    };
    recorrer(terminos, operadores);
    assert.ok(terminado(...Object.values(resolver(terminos, operadores))));
  }
});

test('ejercicio 1: la trampa de las bases distintas y del orden está presente y bien dicha', () => {
  const t = [{ base: 2, exp: 3, k: 1 }, { base: 3, exp: 2, k: 1 }];
  assert.equal(razonNoJunta(t, ['·'], 0), 'bases');
  const u = [{ base: 2, exp: 5, k: 1 }, { base: 2, exp: 3, k: 1 }, { base: 2, exp: 2, k: 1 }];
  assert.equal(razonNoJunta(u, [':', '·'], 1), 'orden'); // 2⁵ : 2³ · 2² ≠ 2⁵ : 2⁵
  assert.equal(razonNoJunta(u, ['·', ':'], 1), null);    // 2⁵ · 2³ : 2² sí
});

test('ejercicio 2: potencia de potencia y cadenas coinciden con BigInt; sin exponentes negativos', () => {
  const rng = crearRng(3303);
  const tipos = { potencia: 0, cadena: 0 };
  let conPotPot = 0, de4 = 0;
  for (let i = 0; i < N; i++) {
    const it = generarPotencias(rng, { aciertos: i % 14 });
    tipos[it.tipo]++;
    assert.ok(it.solucion >= MIN_EXP && it.solucion <= MAX_EXP + 12, `solución ${it.solucion}`);
    const v = valorCadena(it.terminos, it.operadores);
    assert.equal(v, B(it.base) ** B(it.solucion), JSON.stringify(it));
    if (it.tipo === 'potencia') {
      assert.equal(it.terminos.length, 1);
      assert.ok(it.terminos[0].k >= 2);
    } else {
      evaluarCadena(it.terminos, it.operadores).parciales.forEach(p => { assert.ok(p >= MIN_EXP && p <= MAX_EXP); });
      if (it.terminos.some(t => t.k > 1)) conPotPot++;
      if (it.terminos.length === 4) de4++;
    }
  }
  assert.ok(tipos.potencia > 400 && tipos.cadena > 400, JSON.stringify(tipos));
  assert.ok(conPotPot > 100, `con potencia de potencia: ${conPotPot}`);
  assert.ok(de4 > 100, `de cuatro potencias: ${de4}`);
});

test('ejercicio 3: el ciclo y la cifra coinciden con BigInt; los ciclos son 4, 2 y 1', () => {
  const rng = crearRng(3304);
  const ciclos = {};
  const bases = new Set();
  for (let i = 0; i < N; i++) {
    const it = generarUltima(rng);
    bases.add(it.base);
    assert.ok(BASES_ULTIMA.includes(it.base));
    assert.ok(it.exponente <= 30 && it.exponente > CELDAS);
    assert.equal(it.tabla.length, CELDAS);
    it.tabla.forEach((d, k) => assert.equal(d, Number((B(it.base) ** B(k + 1)) % 10n)));
    assert.equal(it.solucion, Number((B(it.base) ** B(it.exponente)) % 10n));
    // El ciclo: la menor L con la misma última cifra L potencias después, en todo el rango.
    const L = it.ciclo;
    for (let k = 1; k <= 30 - L; k++) {
      assert.equal(Number((B(it.base) ** B(k)) % 10n), Number((B(it.base) ** B(k + L)) % 10n));
    }
    for (let m = 1; m < L; m++) {
      let igual = true;
      for (let k = 1; k <= 12; k++) if ((B(it.base) ** B(k)) % 10n !== (B(it.base) ** B(k + m)) % 10n) igual = false;
      assert.ok(!igual, `ciclo ${L} no es el menor para ${it.base}`);
    }
    // La potencia del ciclo que acaba igual que la pedida.
    assert.equal(ultimaCifra(it.base, posicionEnCiclo(it.exponente, L)), it.solucion);
    ciclos[L] = (ciclos[L] ?? 0) + 1;
  }
  assert.deepEqual(Object.keys(ciclos).sort(), ['1', '2', '4']);
  assert.equal(bases.size, BASES_ULTIMA.length);
  assert.equal(ciclo(7), 4);
  assert.equal(ciclo(4), 2);
  assert.equal(ciclo(5), 1);
});

test('ninguna cifra o respuesta domina: la solución del ejercicio 3 no es la misma en más del 70 % de los ítems', () => {
  const rng = crearRng(3305);
  const cuenta = {};
  for (let i = 0; i < N; i++) { const s = generarUltima(rng).solucion; cuenta[s] = (cuenta[s] ?? 0) + 1; }
  Math.max(...Object.values(cuenta)) < 0.7 * N || assert.fail(JSON.stringify(cuenta));
});

// --- Reapertura de la tarea 33 (2026-10-08) ------------------------------------------

import { emparentadas } from '../practicas/propiedades/logica.js';
import { TX } from '../practicas/propiedades/textos.js';

test('reapertura: la base ajena nunca es pariente (2/4/8, 3/9) de la otra', () => {
  const pares = [[2, 4], [2, 8], [4, 8], [3, 9]];
  for (const [a, b] of pares) assert.ok(emparentadas(a, b) && emparentadas(b, a), `${a} y ${b}`);
  for (const [a, b] of [[2, 3], [4, 9], [8, 9], [5, 10], [6, 7], [4, 6]]) assert.ok(!emparentadas(a, b), `${a} y ${b}`);
  // Definición independiente: a^m = b^n para algún m, n ≥ 1 hasta 10^6.
  const potencias = n => { const s = new Set(); for (let p = n; p <= 1e6; p *= n) s.add(p); return s; };
  for (const a of [2, 3, 4, 5, 6, 7, 8, 9, 10]) for (const b of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    if (a === b) continue;
    const comun = [...potencias(a)].some(p => potencias(b).has(p));
    assert.equal(emparentadas(a, b), comun, `${a} y ${b}`);
  }
  const rng = crearRng(5);
  let ajenas = 0;
  for (let i = 0; i < 3000; i++) {
    const it = generarJuntar(rng, { aciertos: 6 });
    const bases = [...new Set(it.terminos.map(t => t.base))];
    if (bases.length > 1) { ajenas++; assert.equal(bases.length, 2); assert.ok(!emparentadas(bases[0], bases[1]), JSON.stringify(it.terminos)); }
  }
  assert.ok(ajenas > 100);
});

test('reapertura: el patrón se pregunta por el más corto, en los dos idiomas, y solo el menor es verdad', () => {
  for (const idioma of ['es', 'en']) {
    assert.match(TX.ultima.ciclo_pregunta[idioma], idioma === 'es' ? /más corto/ : /shortest/);
    assert.match(TX.ultima.ciclo_mal[idioma](4), idioma === 'es' ? /más corto tiene 4 cifras/ : /shortest pattern has 4 digits/);
  }
  // Con el patrón «más corto», cada base tiene un único valor correcto entre 1 y 6.
  for (const base of BASES_ULTIMA) {
    const L = ciclo(base);
    const repiten = [1, 2, 3, 4, 5, 6].filter(m => Array.from({ length: 12 }, (_, i) => ultimaCifra(base, i + 1)).every((d, i, a) => i + m >= a.length || a[i + m] === d));
    assert.equal(Math.min(...repiten), L, `base ${base}`);
    const distintas = new Set(Array.from({ length: L }, (_, i) => ultimaCifra(base, i + 1))).size;
    assert.equal(distintas, L, `en el patrón más corto de ${base} no se repite ninguna cifra`);
  }
});

test('reapertura: textos de la potencia de potencia sin la frase dentro de la cuenta', () => {
  assert.equal(TX.potencia.potencia_cuenta.es(8, 6, 4, '8 · 8', 24), '(8<sup>6</sup>)<sup>4</sup> = 8 · 8 = 8<sup>24</sup>');
  assert.equal(TX.potencia.potencia_regla.es(6, 4, 24), 'Se multiplican los exponentes: 6 · 4 = 24.');
  assert.equal(TX.potencia.potencia_regla.en(6, 4, 24), 'Multiply the exponents: 6 · 4 = 24.');
});

test('el exponente sin poner (□, valor 0) nunca es la respuesta: por eso se avisa en vez de contarlo como fallo', async () => {
  const L = await import('../practicas/propiedades/logica.js');
  const rng = crearRng(31);
  for (let i = 0; i < 5000; i++) {
    const sesion = { aciertos: i % 8 };
    assert.ok(L.generarPotencias(rng, sesion).solucion >= 2);
    let { terminos, operadores: ops } = L.generarJuntar(rng, sesion);
    // juntando siempre la primera pareja que se puede, ningún exponente intermedio es 0
    while (!L.terminado(terminos, ops)) {
      const par = ops.findIndex((_, q) => L.razonNoJunta(terminos, ops, q) === null);
      if (par < 0) break;
      const e = L.exponenteJunto(terminos, ops, par);
      assert.ok(e >= 2, `${e}`);
      ({ terminos, ops } = L.juntar(terminos, ops, par, e));
    }
  }
  for (const idioma of ['es', 'en']) {
    assert.ok(TX.juntar.sin_exponente[idioma].length > 10);
  }
});

// Tarea 290: en el ej. 2 el exponente se escribe en un campo (antes, con + y −, hasta 36 toques).
test('ej. 2: el exponente se escribe en un campoNumero, sin el contador + y −, y los textos ya no hablan de + y −', async () => {
  const { readFileSync } = await import('node:fs');
  const practica = readFileSync(new URL('../practicas/propiedades/practica.js', import.meta.url), 'utf8');
  const ej2 = practica.slice(practica.indexOf('function montarPotencias'), practica.indexOf('// ─── Ejercicio 3'));
  assert.match(ej2, /campoNumero\(/);
  assert.doesNotMatch(ej2, /pasos\(/);
  for (const idioma of ['es', 'en']) {
    for (const t of [TX.potencia.introduccion[idioma], TX.potencia.detalle[idioma]]) assert.doesNotMatch(t, /\+<\/strong> (y|and)|con \+ y|with \+ and|elige el exponente|choose the final exponent/, t);
  }
  assert.equal(TX.potencia.sin_exponente, undefined);
  // Las soluciones caben en el campo (2 cifras) y son 2 o más.
  const rng = crearRng(290);
  for (let i = 0; i < 2000; i++) {
    const item = generarPotencias(rng, { aciertos: i % 14 });
    assert.ok(Number.isInteger(item.solucion) && item.solucion >= 2 && item.solucion <= 99, `${item.solucion}`);
  }
});
