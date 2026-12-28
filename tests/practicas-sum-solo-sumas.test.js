// Tarea 288 (PU2): en inglés, «sum» solo cuando de verdad es una suma. «Cuenta» se traduce por
// «calculation» y, en `parentesis-enteros`, por «expression» («Expression A», «What is it worth?»).
// El primer test recorre todas las prácticas: cada par es/en (`es: …, en: …`, `L(…, …)`, `par(…, …)`…)
// cuyo español habla de una «cuenta» no puede decir «sum» en inglés.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = 'practicas';
const ficheros = fs.readdirSync(RAIZ, { withFileTypes: true }).filter(d => d.isDirectory())
  .flatMap(d => fs.readdirSync(path.join(RAIZ, d.name), { recursive: true })
    .filter(f => f.endsWith('.js')).map(f => path.join(RAIZ, d.name, f)));

const FUNCION = String.raw`(?:(?:\w+|\([^()]*\))\s*=>\s*)?`;
const PARES = [
  new RegExp(String.raw`es:\s*${FUNCION}([\x60'"])([\s\S]*?)\1,\s*en:\s*${FUNCION}([\x60'"])([\s\S]*?)\3`, 'g'),
  /\b(?:L|par|bi|R|ej)\(\s*([\x60'"])([\s\S]*?)\1,\s*([\x60'"])([\s\S]*?)\3/g,
];
// «Cuenta» como nombre; no «tener en cuenta», «darse cuenta» ni «cuenta el signo» (verbo).
const CUENTA = /(?<![{.]|\ben |\bse |\bte )\b[Cc]uentas?\b(?! (?:el|los|las) )/;
const SUM = /\b[Ss]ums?\b/;

test('ninguna «cuenta» se traduce por «sum» en ninguna práctica', () => {
  const malos = [];
  for (const f of ficheros) {
    const t = fs.readFileSync(f, 'utf8');
    for (const re of PARES) for (const m of t.matchAll(re)) {
      if (CUENTA.test(m[2]) && SUM.test(m[4])) malos.push(`${f}: ${m[4].replace(/\s+/g, ' ').slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, []);
});

test('saltos: sus cuentas de sumas y restas son «calculations», no «sums»', async () => {
  // Sus textos en inglés van en un bloque aparte del español: el recorrido de arriba no los empareja.
  assert.doesNotMatch(fs.readFileSync('practicas/saltos/textos.js', 'utf8'), SUM);
  const { NOMBRES, txt } = await import('../practicas/saltos/textos.js');
  assert.equal(NOMBRES[2].detalle.en, 'Calculations with three or four numbers, step by step');
  assert.match(txt('en').intro[0], /You have a calculation like/);
});

test('parentesis-enteros: «Expression A» y «What is it worth?», y la misma palabra en toda la práctica', async () => {
  const { TX } = await import('../practicas/parentesis-enteros/textos.js');
  assert.equal(TX.potencia.cuenta_a.en, 'Expression A');
  assert.equal(TX.potencia.cuenta_b.en, 'Expression B');
  assert.equal(TX.potencia.instruccion_pareja.en, 'Work out both expressions. Look at where the exponent is.');
  assert.equal(TX.corchetes.final.en, 'No brackets left. What is it worth?');
  const t = fs.readFileSync('practicas/parentesis-enteros/textos.js', 'utf8');
  assert.doesNotMatch(t, SUM);
  assert.doesNotMatch(t, /\bcalculations?\b/i);
});

test('las demás: «calculation» donde el español dice «cuenta»', async () => {
  const dos = (await import('../practicas/dos-signos/textos.js')).TX;
  assert.equal(dos.enunciado.bien.en, 'Which of these calculations is written correctly?');
  const jer = (await import('../practicas/jerarquia/textos.js')).TX;
  assert.equal(jer.cuenta_dice.en, 'The calculation now reads:');
  assert.match(jer.intro4.en, /When you write the calculation on one line/);
  for (const [slug, deben] of [
    ['dos-signos', 0], ['jerarquia', 0], ['errores1', 3], ['distributiva', 1], ['suma-resta', 3], ['leelo4', 4],
  ]) {
    const t = fs.readFileSync(`practicas/${slug}/textos.js`, 'utf8');
    // Lo que queda son sumas de verdad: «the sum of b and c», «shared the exponent over the sum», «It is the same sum»…
    assert.equal((t.match(/\b[Ss]ums?\b/g) ?? []).length, deben, slug);
  }
});
