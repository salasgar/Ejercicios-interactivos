// «Repaso de todo», banco de la unidad 6: se recalcula APARTE, con un lector propio de expresiones (sin `eval` y sin
// usar `algebra.js`), que la respuesta buena es la buena y que cada falsa es falsa POR VALOR: las expresiones se
// comparan evaluándolas en varios valores de x (2x + 3 y 3 + 2x serían la misma), y las ecuaciones, por su solución.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma } from '../practicas/repaso/comun.js';
import { PREGUNTAS } from '../practicas/repaso/banco/u6.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];

// ─── Leer lo que ve el alumno ─────────────────────────────────────────────────────────────────

/** Del HTML al texto, con la fracción entre paréntesis para no perder qué hay arriba: ((x − 3)/(2)). */
const texto = html => String(html)
  .replace(/<span class="frac[^"]*"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '(($1)/($2))')
  .replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '');

/** Fracciones exactas mínimas: [numerador, denominador] con denominador positivo. */
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { assert.notEqual(d, 0); const g = mcd(n, d) || 1, s = d < 0 ? -1 : 1; return [(s * n) / g + 0, (s * d) / g]; };
const mas = (p, q) => fr(p[0] * q[1] + q[0] * p[1], p[1] * q[1]);
const por = (p, q) => fr(p[0] * q[0], p[1] * q[1]);
const entre = (p, q) => fr(p[0] * q[1], p[1] * q[0]);
const menos = p => fr(-p[0], p[1]);
const igual = (p, q) => p[0] === q[0] && p[1] === q[1];

/** El valor exacto de una expresión con x = v: + − · : / ^, paréntesis y producto sin punto (3x, 2(x + 5)). */
function valor(expr, v) {
  const t = expr.match(/\d+|[x+−·:/^()]/g);
  assert.equal(t.join(''), expr.replace(/\s/g, ''), `no se entiende «${expr}»`);
  let i = 0;
  const atomo = () => {
    let r;
    if (t[i] === '(') { i++; r = sumaDe(); assert.equal(t[i++], ')', expr); } else if (t[i] === 'x') { i++; r = v; } else { assert.match(t[i] ?? '', /^\d+$/, expr); r = fr(Number(t[i++])); }
    if (t[i] === '^') { i++; const e = Number(t[i++]); let p = fr(1); for (let k = 0; k < e; k++) p = por(p, r); r = p; }
    return r;
  };
  const producto = () => {
    let r = atomo();
    for (;;) {
      if (t[i] === '·') { i++; r = por(r, atomo()); } else if (t[i] === ':' || t[i] === '/') { i++; r = entre(r, atomo()); } else if (t[i] === 'x' || t[i] === '(') r = por(r, atomo());
      else return r;
    }
  };
  const sumaDe = () => {
    let r = t[i] === '−' ? (i++, menos(producto())) : producto();
    while (t[i] === '+' || t[i] === '−') r = t[i++] === '+' ? mas(r, producto()) : mas(r, menos(producto()));
    return r;
  };
  const r = sumaDe();
  assert.equal(i, t.length, `sobra algo en «${expr}»`);
  return r;
}

const PRUEBAS = [-7, -2, 0, 1, 2, 3, 5, 11].map(n => fr(n));
/** ¿Dan lo mismo en todos los valores de prueba? */
const equivalentes = (a, b) => PRUEBAS.every(v => igual(valor(a, v), valor(b, v)));

/** La solución de una ecuación de primer grado (comprobando que lo es), o null si no tiene una sola. */
function solucion(ec) {
  const lados = ec.split('=');
  assert.equal(lados.length, 2, ec);
  const f = v => mas(valor(lados[0], fr(v)), menos(valor(lados[1], fr(v))));
  const [f0, f1, f2] = [f(0), f(1), f(2)];
  const a = mas(f1, menos(f0));
  assert.ok(igual(mas(f2, menos(f1)), a), `no es de primer grado: ${ec}`);
  return a[0] === 0 ? null : entre(menos(f0), a);
}

const opcionesDe = (item, idioma) => item.opciones.map(o => ({ ...o, t: texto(enIdioma(o.texto, idioma)) }));
const cuentaDe = item => texto(enIdioma(item.cuenta, 'es'));
const xDe = item => Number(/x = (−?\d+)/.exec(texto(enIdioma(item.enunciado, 'es')))[1].replace('−', '-'));

/** Recorre N ítems de una plantilla. */
function recorrer(id, revisar) {
  test(`${id}: la buena es la buena y cada falsa es falsa (${N} ítems)`, () => {
    const p = PREGUNTAS.find(q => q.id === id);
    for (let semilla = 1; semilla <= N; semilla++) {
      const item = p.generar(crearRng(semilla));
      if (item.tipo === 'elegir') assert.equal(item.opciones.filter(o => o.correcta).length, 1);
      revisar(item, `${id} #${semilla}: ${texto(enIdioma(item.enunciado, 'es'))} [${item.cuenta ? cuentaDe(item) : ''}]`);
    }
  });
}

/** Las opciones son expresiones: solo la buena equivale a `esperada`, y no hay dos falsas iguales. */
function soloUnaEquivale(opciones, esperada, donde) {
  for (const o of opciones) assert.equal(equivalentes(o.t, esperada), o.correcta, `${donde}: ${o.t}`);
  opciones.forEach((o, i) => opciones.slice(i + 1).forEach(q => assert.ok(!equivalentes(o.t, q.t), `${donde}: ${o.t} y ${q.t}`)));
}
/** Las opciones son ecuaciones: solo la buena tiene la solución `s`. */
function soloUnaSolucion(opciones, s, donde) {
  for (const o of opciones) {
    const suya = solucion(o.t);
    assert.equal(suya !== null && igual(suya, s), o.correcta, `${donde}: ${o.t}`);
  }
}

test('el lector de expresiones del test', () => {
  assert.deepEqual(valor('2(x + 3) − x', fr(4)), [10, 1]);
  assert.deepEqual(valor('((x − 3)/(2))', fr(4)), [1, 2]);
  assert.deepEqual(valor('8x^2', fr(-3)), [72, 1]);
  assert.deepEqual(valor('−x + 2', fr(-3)), [5, 1]);
  assert.deepEqual(solucion('12x = 3'), [1, 4]);
  assert.ok(equivalentes('2x + 3', '3 + 2x') && !equivalentes('3x + 2', '5x'));
});

// ─── Expresiones ───────────────────────────────────────────────────────────────────────────────

recorrer('u6-no-semejantes', (item, donde) => {
  const cuenta = cuentaDe(item);
  const terminos = cuenta.split(/ [+−] /);
  const sePuede = terminos.every(t => t.includes('x'));
  assert.ok(sePuede || terminos.filter(t => t.includes('x')).length === 1, donde);
  for (const [idioma, frase] of [['es', 'No se puede: se queda '], ['en', 'Not possible: it stays ']]) {
    for (const o of opcionesDe(item, idioma)) {
      const deja = o.t.startsWith(frase);
      if (deja) {
        assert.equal(o.t.slice(frase.length), cuenta, donde);
        assert.equal(o.correcta, !sePuede, `${donde}: ${o.t}`);
      } else {
        assert.equal(equivalentes(o.t, cuenta), o.correcta, `${donde}: ${o.t}`);
        if (o.correcta) assert.match(o.t, /^−?\d*x$/, donde);
      }
    }
  }
});

recorrer('u6-reducir', (item, donde) => {
  const os = opcionesDe(item, 'es');
  soloUnaEquivale(os, cuentaDe(item), donde);
  assert.match(os.find(o => o.correcta).t, /^−?\d*x [+−] \d+$/, donde);
});

recorrer('u6-valor-natural', (item, donde) => {
  const cuenta = cuentaDe(item), x = xDe(item), a = Number(/(\d+)x/.exec(cuenta)[1]);
  assert.ok(x > 0 && igual(valor(cuenta, fr(x)), fr(item.respuesta)), donde);
  // Ni escribir el número pegado (34) ni sumar en vez de multiplicar dan la respuesta buena.
  for (const mal of [cuenta.replace('x', String(x)), cuenta.replace(`${a}x`, `(${a} + ${x})`)]) {
    assert.ok(!igual(valor(mal, fr(0)), fr(item.respuesta)), `${donde}: ${mal}`);
  }
  assert.ok(Math.abs(item.respuesta) <= 40, donde);
});

recorrer('u6-valor-negativo', (item, donde) => {
  const x = xDe(item), bueno = valor(cuentaDe(item), fr(x));
  assert.ok(x < 0, donde);
  for (const o of opcionesDe(item, 'es')) assert.equal(igual(valor(o.t, fr(0)), bueno), o.correcta, `${donde}: ${o.t}`);
  assert.ok(Math.abs(bueno[0]) <= 40, donde);
});

recorrer('u6-parentesis', (item, donde) => {
  const os = opcionesDe(item, 'es');
  soloUnaEquivale(os, cuentaDe(item), donde);
  assert.ok(os.every(o => !o.t.includes('(')), donde);
});

recorrer('u6-parentesis-menos', (item, donde) => {
  const os = opcionesDe(item, 'es');
  assert.match(cuentaDe(item), /−\s?\(/, donde);
  soloUnaEquivale(os, cuentaDe(item), donde);
  assert.ok(os.every(o => !o.t.includes('(')), donde);
});

// ─── Del enunciado al álgebra: lo que dice la frase, calculado con números ───────────────────────

const ES = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
const EN = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const VECES = { 'el doble': 2, 'el triple': 3, twice: 2, 'three times': 3 };
/** [frase, qué hace con el número v]; `m` son los trozos de la frase. */
const FRASES = {
  es: [
    [/^(\w+) menos que un número$/, (m, v) => mas(v, fr(-ES[m[1]]))],
    [/^(\w+) más que un número$/, (m, v) => mas(v, fr(ES[m[1]]))],
    [/^(\w+) menos un número$/, (m, v) => mas(fr(ES[m[1]]), menos(v))],
    [/^(el doble|el triple) de un número$/, (m, v) => por(fr(VECES[m[1]]), v)],
    [/^la mitad de un número$/, (m, v) => entre(v, fr(2))],
    [/^la tercera parte de un número$/, (m, v) => entre(v, fr(3))],
    [/^el número siguiente a x$/, (m, v) => mas(v, fr(1))],
    [/^el número anterior a x$/, (m, v) => mas(v, fr(-1))],
    [/^(el doble|el triple) de la suma de un número y (\w+)$/, (m, v) => por(fr(VECES[m[1]]), mas(v, fr(ES[m[2]])))],
    [/^(el doble|el triple) de un número, (más|menos) (\w+)$/, (m, v) => mas(por(fr(VECES[m[1]]), v), fr((m[2] === 'más' ? 1 : -1) * ES[m[3]]))],
    [/^la mitad de un número, menos (\w+)$/, (m, v) => mas(entre(v, fr(2)), fr(-ES[m[1]]))],
  ],
  en: [
    [/^(\w+) less than a number$/, (m, v) => mas(v, fr(-EN[m[1]]))],
    [/^(\w+) more than a number$/, (m, v) => mas(v, fr(EN[m[1]]))],
    [/^(\w+) minus a number$/, (m, v) => mas(fr(EN[m[1]]), menos(v))],
    [/^(twice|three times) a number$/, (m, v) => por(fr(VECES[m[1]]), v)],
    [/^half of a number$/, (m, v) => entre(v, fr(2))],
    [/^a third of a number$/, (m, v) => entre(v, fr(3))],
    [/^the number after x$/, (m, v) => mas(v, fr(1))],
    [/^the number before x$/, (m, v) => mas(v, fr(-1))],
    [/^(twice|three times) the sum of a number and (\w+)$/, (m, v) => por(fr(VECES[m[1]]), mas(v, fr(EN[m[2]])))],
    [/^(twice|three times) a number, (plus|minus) (\w+)$/, (m, v) => mas(por(fr(VECES[m[1]]), v), fr((m[2] === 'plus' ? 1 : -1) * EN[m[3]]))],
    [/^half of a number, minus (\w+)$/, (m, v) => mas(entre(v, fr(2)), fr(-EN[m[1]]))],
  ],
};
for (const id of ['u6-traduce-una', 'u6-traduce-dos']) {
  recorrer(id, (item, donde) => {
    for (const idioma of IDIOMAS) {
      const frase = /[«“](.*)[»”]/.exec(texto(enIdioma(item.enunciado, idioma)))[1];
      const [patron, f] = FRASES[idioma].find(([re]) => re.test(frase)) ?? assert.fail(`${donde}: ${frase}`);
      const m = patron.exec(frase);
      const os = opcionesDe(item, idioma);
      for (const o of os) assert.equal(PRUEBAS.every(v => igual(valor(o.t, v), f(m, v))), o.correcta, `${donde} (${idioma}): ${o.t}`);
      os.forEach((o, i) => os.slice(i + 1).forEach(q => assert.ok(!equivalentes(o.t, q.t), `${donde}: ${o.t} y ${q.t}`)));
    }
  });
}

// ─── Ecuaciones ────────────────────────────────────────────────────────────────────────────────

let verdaderas = 0;
recorrer('u6-es-solucion', (item, donde) => {
  const x = fr(xDe(item)), [izq, der] = cuentaDe(item).split('=');
  const cumple = igual(valor(izq, x), valor(der, x));
  const buena = item.opciones.find(o => o.correcta).texto.es;
  assert.equal(buena, cumple ? 'Verdadero' : 'Falso', donde);
  verdaderas += cumple;
});
test('u6-es-solucion: más o menos la mitad son verdaderas', () => {
  assert.ok(verdaderas > 0.4 * N && verdaderas < 0.6 * N, `${verdaderas} de ${N}`);
});

recorrer('u6-un-paso', (item, donde) => soloUnaSolucion(opcionesDe(item, 'es'), solucion(cuentaDe(item)), donde));

recorrer('u6-pasar-al-otro-lado', (item, donde) => {
  soloUnaSolucion(opcionesDe(item, 'es'), solucion(cuentaDe(item)), donde);
  // Lo que se pasa sale una sola vez en la ecuación: no hay duda de cuál es.
  const que = /Pasamos (?:el )?(\d+x?) /.exec(texto(enIdioma(item.enunciado, 'es')))[1];
  const trozos = cuentaDe(item).match(que.endsWith('x') ? /\d+x/g : /\d+/g);
  assert.equal(trozos.filter(t => t === que).length, 1, donde);
});

recorrer('u6-dos-pasos', (item, donde) => {
  assert.ok(igual(solucion(cuentaDe(item)), fr(item.respuesta)), donde);
  assert.ok(Math.abs(item.respuesta) <= 12, donde);
});

recorrer('u6-denominadores', (item, donde) => {
  const os = opcionesDe(item, 'es'), cuenta = cuentaDe(item);
  const dens = [...cuenta.matchAll(/\/\((\d+)\)/g)].map(m => Number(m[1]));
  if (dens.length === 2) {
    let m = 1;
    while (dens.some(d => m % d)) m++;
    for (const o of os) assert.equal(Number(o.t) === m, o.correcta, `${donde}: ${o.t}`);
    return;
  }
  const n = Number(/lados por (\d+)/.exec(texto(enIdioma(item.enunciado, 'es')))[1]);
  assert.deepEqual(dens, [n], donde);
  soloUnaSolucion(os, solucion(cuenta), donde);
  // La buena es la ecuación multiplicada por n, lado a lado.
  const lados = cuenta.split('='), buena = os.find(o => o.correcta).t.split('=');
  for (const v of PRUEBAS) for (const k of [0, 1]) assert.ok(igual(valor(buena[k], v), por(fr(n), valor(lados[k], v))), donde);
});

// ─── Problemas: la solución, calculada desde el enunciado, y los números creíbles ───────────────

const CONTEXTOS = [
  { re: /Yo tengo x cromos y mi prima tiene el (doble|triple)\. Entre los dos tenemos (\d+)/, x: m => Number(m[2]) / (m[1] === 'doble' ? 3 : 4), cota: [6, 30] },
  { re: /multiplico por (\d+) y después sumo (\d+)\. Me da (\d+)/, x: m => (m[3] - m[2]) / m[1], cota: [3, 12] },
  { re: /Yo tengo x años y mi hermana tiene (\d+) más que yo\. Entre los dos sumamos (\d+)/, x: m => (m[2] - m[1]) / 2, cota: [11, 15], mas: m => Number(m[1]) >= 2 && Number(m[1]) <= 8 },
  { re: /Dos números consecutivos suman (\d+)\. El menor es x/, x: m => (m[1] - 1) / 2, cota: [5, 40] },
  // Más de un lápiz suelto, y menos de los que hay en una caja.
  { re: /Tengo (\d+) cajas con x lápices cada una y (\d+) lápices sueltos\. En total son (\d+)/, x: m => (m[3] - m[2]) / m[1], cota: [6, 12], mas: m => m[2] >= 2 && m[2] <= 5 && m[1] >= 3 && m[1] <= 6 },
];
const vistos = new Set();
recorrer('u6-problema', (item, donde) => {
  const enun = texto(enIdioma(item.enunciado, 'es'));
  const ctx = CONTEXTOS.find(k => k.re.test(enun)) ?? assert.fail(donde);
  const m = ctx.re.exec(enun), x = ctx.x(m);
  vistos.add(ctx);
  assert.ok(Number.isInteger(x) && x >= ctx.cota[0] && x <= ctx.cota[1] && (!ctx.mas || ctx.mas(m)), `números poco creíbles: ${donde}`);
  soloUnaSolucion(opcionesDe(item, 'es'), fr(x), donde);
  // Los mismos números en los dos idiomas.
  const numeros = t => [...new Set(t.match(/\d+/g))].sort().join();
  assert.equal(numeros(texto(enIdioma(item.enunciado, 'en'))), numeros(enun), donde);
});
test('u6-problema: salen todos los contextos', () => assert.equal(vistos.size, CONTEXTOS.length));

// ─── La notación de la unidad, en todas las plantillas ──────────────────────────────────────────

test('notación: ni 1x, ni 0x, ni «+ −», ni punto delante de la letra en las cuentas y las opciones', () => {
  for (const p of PREGUNTAS) {
    for (let semilla = 1; semilla <= 1000; semilla++) {
      const item = p.generar(crearRng(semilla));
      for (const idioma of IDIOMAS) {
        for (const t of [item.cuenta ?? '', ...(item.opciones ?? []).map(o => o.texto)].map(x => texto(enIdioma(x, idioma)))) {
          assert.doesNotMatch(t, /(^|[^\d])[01]x|[+−·:] −|· ?x|(^|[^\d])0 [+−]|[+−] 0($|[^\d])/, `${p.id} #${semilla}: ${t}`);
        }
        for (const t of [item.solucion, ...(item.opciones ?? []).map(o => o.porque ?? '')].map(x => texto(enIdioma(x, idioma)))) {
          assert.doesNotMatch(t, /(^|[^\d])[01]x|[+−·] −\d|\.\.|\s[.,;]/, `${p.id} #${semilla}: ${t}`);
        }
      }
    }
  }
});
