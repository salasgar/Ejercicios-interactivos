// Tarea 287 (PU2): seis arreglos de la base común que salieron en la revisión de la app (línea F, 23-12-2026) y
// que Juan Luis aprobó el 26-12. Cada test falla sin su arreglo.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { pegarSignos, pegarEuros } from '../practicas/_comun/piezas.js';
import { sinCorrectoDelante } from '../practicas/_comun/base.js';
import { criterio } from '../practicas/_comun/aritmetica.js';
import * as P from '../practicas/_comun/proporcion.js';
import * as G from '../practicas/_comun/geometria.js';
import { crearRng } from '../practicas/_comun/rng.js';

const NBSP = ' ';

test('287.1 · el «€» va pegado a su número con un espacio duro (no se queda solo en el renglón siguiente)', () => {
  assert.equal(pegarEuros('Tienes 40 € y gastas 12,50 €.'), `Tienes 40${NBSP}€ y gastas 12,50${NBSP}€.`);
  assert.equal(pegarEuros(pegarEuros('40 €')), `40${NBSP}€`, 'idempotente');
  assert.equal(pegarEuros('You have €40.'), 'You have €40.', 'en inglés el «€» va delante y pegado');
  assert.equal(pegarEuros('<strong>40</strong> €'), `<strong>40</strong>${NBSP}€`);
  assert.equal(pegarEuros(' € al banco'), `${NBSP}€ al banco`, 'un nodo de texto que empieza por « €» (detrás de un elemento)');
  // El feedback pasa por pegarSignos: también sin cuentas.
  assert.equal(pegarSignos('<p>Cuesta 3 €.</p>'), `<p>Cuesta 3${NBSP}€.</p>`);
  // Detrás de una cuenta (bloque en línea), el «€» viaja dentro de ella, como el punto.
  const html = pegarSignos('Una parte vale <span class="cuenta">60 : 5 = 12</span> €.');
  assert.match(html, new RegExp(`<span class="cuenta">60 : 5 = 12<span class="signo-cuenta">${NBSP}€\\.</span></span>$`));
  assert.equal(pegarSignos(html), html, 'idempotente con cuentas');
});

test('287.1 · la base vigila toda la página (lo que pinta cada práctica, no solo el feedback)', () => {
  const base = readFileSync(new URL('../practicas/_comun/base.js', import.meta.url), 'utf8');
  assert.match(base, /vigilarEuros\(document\.body\)/);
});

test('287.2 · al acertar, «¡Bien!» / «Correct!» una sola vez: fuera el «Correcto:» del principio del feedback', () => {
  const casos = [
    ['Correcto: cada figura tiene 4 partes.', 'Cada figura tiene 4 partes.'],
    ['Correct: it’s the only false one.', 'It’s the only false one.'],
    ['¡Correcto! Esos son todos los divisores de 12.', 'Esos son todos los divisores de 12.'],
    ['Correct! Those are all the divisors of 12.', 'Those are all the divisors of 12.'],
    ['<p>Correcto: <span class="cuenta">3 · 3 = 9</span> ≤ 10.</p>', '<p><span class="cuenta">3 · 3 = 9</span> ≤ 10.</p>'],
    ['¡Bien! Un porcentaje es una fracción de denominador 100.', 'Un porcentaje es una fracción de denominador 100.'],
  ];
  for (const [antes, despues] of casos) assert.equal(sinCorrectoDelante(antes), despues);
  // Lo que no empieza así, igual.
  for (const igual of ['Es la única falsa.', 'No es correcto del todo: …', 'Correctamente escrito: 2³.', '']) assert.equal(sinCorrectoDelante(igual), igual);
});

test('287.3 · criterio del 11: con una sola cifra en un lado, «la de lugar par es 2», nunca «suman 2»', () => {
  for (let n = 1; n < 100000; n++) {
    const { es, en } = criterio(n, 11).razon;
    assert.doesNotMatch(es, /suman \d(?! \+)/, `${n}: ${es}`);
    assert.doesNotMatch(en, /add up to \d(?! \+)/, `${n}: ${en}`);
  }
  assert.match(criterio(627, 11).razon.es, /^las cifras de lugar impar suman 6 \+ 7 = 13 y la de lugar par es 2;/);
});

/** Todos los enunciados de todos los contextos del banco de proporcionalidad, con muchos datos al azar. */
function* enunciadosDelBanco(n = 1500) {
  const rng = crearRng(287);
  for (const ctx of P.CONTEXTOS) {
    const preguntas = typeof ctx.es === 'string' ? [null] : Object.keys(ctx.es);
    for (let i = 0; i < n; i++) {
      const d = P.generarDatos(ctx, rng);
      for (const q of preguntas) for (const idioma of ['es', 'en']) yield { ctx, d, idioma, texto: P.enunciado(ctx, d, idioma, q) };
    }
  }
}

test('287.4 · proporcion.js: con 1 kg, el verbo en singular («1 kg de fresas cuesta», «How much does 1 kg cost?»)', () => {
  let unos = 0;
  for (const { texto } of enunciadosDelBanco()) {
    assert.doesNotMatch(texto, /(^|[^\d,.])1\s(kg|L|g|mL|km)\b[^.?]*? cuestan\b/, texto);
    assert.doesNotMatch(texto, /¿Cuánto cuestan 1\s/, texto);
    assert.doesNotMatch(texto, /(^|[^\d,.])1\s(kg|L|g|mL|km) of [a-z]+ cost\b/, texto);
    assert.doesNotMatch(texto, /How much do 1\s/, texto);
    assert.doesNotMatch(texto, /How much do(es)? [^?]* costs\b/, texto);
    if (/(^|[^\d,.])1\skg/.test(texto)) unos++;
  }
  assert.ok(unos > 100, `salen ítems con 1 kg (${unos})`);
  const fresas = P.CONTEXTOS.find(c => c.id === 'fruteria-fresas');
  const d = { a: P.cantidad(1, 'kg'), b: P.cantidad('2,40', '€'), c: P.cantidad(3, 'kg') };
  assert.match(P.enunciado(fresas, d, 'es'), /^En el mercado, 1\skg de fresas cuesta 2,40\s€\. ¿Cuánto cuestan 3\skg\?$/);
  assert.match(P.enunciado(fresas, d, 'en'), /^At the market, 1\skg of strawberries costs €2\.40\. How much do 3\skg cost\?/);
  const al = { a: P.cantidad(3, 'kg'), b: P.cantidad('7,20', '€'), c: P.cantidad(1, 'kg') };
  assert.match(P.enunciado(fresas, al, 'es'), /cuestan 7,20\s€\. ¿Cuánto cuesta 1\skg\?$/);
  assert.match(P.enunciado(fresas, al, 'en'), /How much does 1\skg cost\?/);
  // Con 0,5 kg, plural («0,5 kg cuestan»), como con cualquier decimal.
  assert.match(P.concordar('{a} de fresas cuestan {b}.', { a: P.cantidad('0,5', 'kg') }), /cuestan/);
});

test('287.4 · proporcion.js: la tortilla, de 1 a 2 huevos por persona y nunca «N huevos para N personas» (todos los casos)', () => {
  const tortilla = P.CONTEXTOS.find(c => c.id === 'receta-huevos');
  // Todo el espacio de datos del contexto, no una muestra: a, b y c en su rango; d, el que sale.
  const validos = [];
  for (let a = 2; a <= 12; a++) for (let b = 2; b <= 12; b++) for (let c = 2; c <= 12; c++) {
    if ((b * c) % a) continue;
    const datos = { a: P.cantidad(a), b: P.cantidad(b), c: P.cantidad(c), d: P.cantidad(b * c / a) };
    if (P.dentroDeCota(tortilla, datos)) validos.push([a, b, c, b * c / a]);
  }
  for (const [a, b, c, d] of validos) {
    assert.ok(b / a > 1 && b / a <= 2, `${b} huevos para ${a}`);
    assert.ok(d / c > 1 && d / c <= 2, `${d} huevos para ${c}`);
  }
  assert.ok(!validos.some(([a, b]) => a === 3 && b === 12), 'ni 12 huevos para 3');
  assert.ok(!validos.some(([a, b]) => a === 12 && b === 2), 'ni 2 para 12');
  assert.ok(validos.length >= 40, `variedad: ${validos.length} casos`);
  const rng = crearRng(9);
  for (let i = 0; i < 2000; i++) assert.ok(P.dentroDeCota(tortilla, P.generarDatos(tortilla, rng)));
});

test('287.5 · geometria.js: la escalera, con lo alto al menos 2,5 veces el pie (todas las que pueden salir)', () => {
  const esc = G.contexto('escalera');
  const ternas = G.ternasDe(esc);
  assert.ok(ternas.length >= 3, 'el generador pide tres ternas como mínimo');
  for (const [pie, alto, largo] of ternas) {
    assert.ok(alto.dividir(pie).num >= 2.5 * alto.dividir(pie).den, `${pie}-${alto}-${largo}: lo alto, al menos 2,5 veces el pie`);
    assert.ok(largo.num / largo.den <= 8, 'una escalera de mano de 8 m como mucho');
  }
  const rng = crearRng(5);
  for (let i = 0; i < 500; i++) {
    const d = G.generarDatos(esc, rng);
    assert.ok(d.altura.valor.num * d.pie.valor.den >= 2.5 * d.pie.valor.num * d.altura.valor.den, JSON.stringify(d));
  }
});

test('287.6 · cada práctica con estilos.css propio lo carga en su index.html (a problemas-proporcion le faltaba)', () => {
  const raiz = new URL('../practicas/', import.meta.url);
  const sin = [];
  for (const slug of readdirSync(raiz)) {
    const css = new URL(`${slug}/estilos.css`, raiz), index = new URL(`${slug}/index.html`, raiz);
    if (slug === '_comun' || !existsSync(css) || !existsSync(index)) continue;
    if (!/<link rel="stylesheet" href="(\.\/)?estilos\.css">/.test(readFileSync(index, 'utf8'))) sin.push(slug);
  }
  assert.deepEqual(sin, []);
});
