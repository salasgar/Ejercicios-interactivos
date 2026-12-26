// «Repaso de todo», unidad 4 (Fracciones): recalcula aparte, por fuerza bruta, que la respuesta buena es la
// buena, que cada falsa es falsa (por valor, no por texto) y que los contextos son creíbles. Lee el ítem
// como lo ve el alumno (el texto) y hace las cuentas con enteros propios, sin `_comun/fracciones.js`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS } from '../practicas/repaso/banco/u4.js';

const N = 1500;
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
/** '3/5' o '4' → [n, d] sin simplificar. */
const leer = t => {
  const m = /^(\d+)(?:\/(\d+))?$/.exec(t.trim());
  assert.ok(m, `no es una fracción positiva: «${t}»`);
  assert.notEqual(m[2], '0');
  return [Number(m[1]), Number(m[2] ?? 1)];
};
const igual = ([a, b], [c, d]) => a * d === b * c;
const cmp = ([a, b], [c, d]) => Math.sign(a * d - c * b);
const op = { '+': ([a, b], [c, d]) => [a * d + c * b, b * d], '−': ([a, b], [c, d]) => [a * d - c * b, b * d], '·': ([a, b], [c, d]) => [a * c, b * d], ':': ([a, b], [c, d]) => [a * d, b * c] };
const irreducible = ([a, b]) => mcd(a, b) === 1;
/** El valor de «a op b». */
const calcular = t => { const [x, o, y] = t.split(' '); return op[o](leer(x), leer(y)); };
const es = x => plano(enIdioma(x ?? '', 'es'));
const en = x => plano(enIdioma(x ?? '', 'en'));
const fraccionesDe = t => [...t.matchAll(/\d+\/\d+/g)].map(m => leer(m[0]));

const PRUEBAS = {};
/** Recorre N ítems de una plantilla con el texto en español; `buena` y `falsas`, los textos de las opciones. */
const cada = (id, f) => { PRUEBAS[id] = f; };

/** Todas las opciones valen distinto, la buena vale `valor` y es irreducible. */
function opcionesPorValor({ buena, falsas }, valor, donde) {
  const b = leer(buena), fs = falsas.map(leer);
  assert.ok(igual(b, valor), `${donde}: la buena no es ${buena}`);
  assert.ok(irreducible(b), `${donde}: ${buena} no es irreducible`);
  for (const f of fs) assert.ok(!igual(f, valor), `${donde}: ${f.join('/')} también vale`);
  for (let i = 0; i < fs.length; i++) for (let j = 0; j < i; j++) assert.ok(!igual(fs[i], fs[j]), `${donde}: dos falsas valen lo mismo`);
}

for (const id of ['u4-suma-distinto-denominador', 'u4-mismo-denominador-suma-o-producto', 'u4-natural-y-fraccion', 'u4-producto']) {
  cada(id, x => {
    opcionesPorValor(x, calcular(x.cuenta), x.cuenta);
    const [a, o, b] = x.cuenta.split(' '), dens = [leer(a)[1], leer(b)[1]];
    if (id === 'u4-suma-distinto-denominador') {
      assert.notEqual(dens[0], dens[1]);
      assert.ok(dens[0] * dens[1] / mcd(...dens) <= 12, x.cuenta);
      assert.ok('+−'.includes(o));
    }
    if (id.includes('mismo-denominador')) assert.equal(dens[0], dens[1]);
    if (id === 'u4-natural-y-fraccion') assert.equal(dens[0], 1);
    if (id === 'u4-producto') assert.ok(o === '·' && dens[0] !== dens[1]);
    assert.ok(x.solucion.includes(x.cuenta) && x.solucion.endsWith(`= ${x.buena}.`), x.solucion);
  });
}

for (const id of ['u4-compara-mismo-numerador', 'u4-compara-distinto-denominador']) {
  cada(id, x => {
    const [a, b] = x.cuenta.split(' y '), c = cmp(leer(a), leer(b));
    assert.notEqual(c, 0, x.cuenta);
    const mayor = x.enunciado.includes('mayor');
    assert.ok(mayor || x.enunciado.includes('menor'));
    assert.equal(x.buena, (c > 0) === mayor ? a : b, `${x.enunciado} ${x.cuenta}`);
    assert.deepEqual([...x.falsas].sort(), ['Son iguales', x.buena === a ? b : a].sort());
    const [p, q] = [leer(a), leer(b)];
    if (id === 'u4-compara-mismo-numerador') assert.equal(p[0], q[0]);
    else { assert.notEqual(p[0], q[0]); assert.notEqual(p[1], q[1]); }
  });
}

cada('u4-irreducible', x => {
  const f = leer(x.cuenta.replace(' = □', '')), b = leer(x.buena);
  assert.ok(x.enunciado.includes('irreducible') && x.enunciadoEn.includes('lowest terms'), 'una equivalente solo es falsa si se pide la irreducible');
  assert.ok(igual(f, b) && irreducible(b) && !irreducible(f));
  assert.ok(f[1] <= 48);
  for (const t of x.falsas) assert.ok(!igual(leer(t), f) || !irreducible(leer(t)), `${x.cuenta}: ${t} también vale`);
  assert.ok(x.falsas.filter(t => igual(leer(t), f)).length <= 1);
});

cada('u4-equivalente-hueco', x => {
  assert.equal(x.item.tipo, 'numero');
  const [a, b] = x.cuenta.split(' = ');
  assert.ok(igual(leer(a), leer(b.replace('□', x.item.respuesta))), x.cuenta);
  assert.ok(x.item.respuesta <= 54);
});

cada('u4-fraccion-de-cantidad', x => {
  const [f, t] = x.cuenta.split(' de '), [n, d] = leer(f), total = Number(t);
  assert.equal(total % d, 0, x.cuenta);
  assert.equal(x.item.respuesta * d, total * n, x.cuenta);
  assert.ok(total <= 60 && n < d);
});

const COTAS_TOTAL = [[/En una clase/, 12, 36], [/de un libro/, 60, 300], [/ahorros/, 10, 2000], [/garrafa/, 5, 50]];
cada('u4-hallar-el-total', x => {
  const [[n, d]] = fraccionesDe(x.enunciado);
  const dato = Number(/(?:son|cuesta|tiene) (\d+)/.exec(x.enunciado)[1]), total = Number(x.buena);
  assert.equal(total * n, dato * d, x.enunciado);
  assert.equal(dato % n, 0);
  const cota = COTAS_TOTAL.find(([r]) => r.test(x.enunciado));
  assert.ok(cota && total >= cota[1] && total <= cota[2], x.enunciado);
  assert.ok(n >= 2 && dato >= 4);
  for (const t of x.falsas) assert.ok(/^\d+$/.test(t) && Number(t) !== total);
});

cada('u4-que-parte-queda', x => {
  const [a, b, ...mas] = fraccionesDe(x.enunciado);
  assert.equal(mas.length, 0);
  const s = op['+'](a, b);
  assert.ok(s[0] < s[1], `las partes pasan del total: ${x.enunciado}`);
  opcionesPorValor(x, [s[1] - s[0], s[1]], x.enunciado);
  if (/pizza/.test(x.enunciado)) assert.ok([a, b].every(f => [2, 3, 4, 6, 8].includes(f[1])), x.enunciado);
  if (/otro/.test(x.enunciado)) assert.equal(b[0], 1, `«otro 2/5»: ${x.enunciado}`);
});

cada('u4-division', x => {
  const valor = calcular(x.cuenta);
  assert.ok(igual(calcular(x.buena), valor), `${x.cuenta} no es ${x.buena}`);
  const vistos = [valor];
  for (const t of x.falsas) {
    const v = calcular(t);
    assert.ok(vistos.every(w => !igual(v, w)), `${x.cuenta}: ${t} repite valor`);
    vistos.push(v);
  }
  assert.equal(x.falsas.length, 3);
});

const COTAS_CABE = [
  // [contexto, cantidad máxima, tamaño mínimo y máximo de cada parte]
  [/zumo/, 10, [1, 5], [1, 2]], [/botellas/, 20, [1, 4], [3, 1]], [/cinta/, 20, [1, 5], [1, 1]], [/nueces/, 10, [1, 5], [1, 1]],
];
cada('u4-cuantas-veces-cabe', x => {
  const [f] = fraccionesDe(x.enunciado);
  const n = Number(/(\d+) (?:litros|metros|kilos)/.exec(x.enunciado)[1]);
  const r = x.item.respuesta;
  assert.equal(r * f[0], n * f[1], x.enunciado);
  assert.ok(n >= 2 && r >= 3 && r <= 30, `${x.enunciado} ${r}`);
  const cota = COTAS_CABE.find(([re]) => re.test(x.enunciado));
  assert.ok(cota && n <= cota[1] && cmp(f, cota[2]) >= 0 && cmp(f, cota[3]) <= 0, x.enunciado);
  assert.doesNotMatch(x.enunciado, /1\/2 de (litro|metro|kilo)/);
});

const NOMBRES = { '+': 'La suma', '−': 'La resta', '·': 'La multiplicación', ':': 'La división' };
cada('u4-que-se-hace-primero', x => {
  const piezas = x.cuenta.replace(/([()])/g, ' $1 ').trim().split(/\s+/);
  const abre = piezas.indexOf('('), ops = piezas.filter(p => NOMBRES[p]);
  assert.equal(new Set(ops).size, 3, x.cuenta);
  let primera;
  if (abre >= 0) {
    const dentro = piezas.slice(abre + 1, piezas.indexOf(')')).filter(p => NOMBRES[p]);
    assert.equal(dentro.length, 1);
    [primera] = dentro;
    if (primera === '−') assert.ok(cmp(leer(piezas[abre + 1]), leer(piezas[abre + 3])) > 0, x.cuenta);
  } else {
    const fuertes = ops.filter(o => '·:'.includes(o));
    assert.equal(fuertes.length, 1, `sin paréntesis, una sola operación puede ser la primera: ${x.cuenta}`);
    [primera] = fuertes;
    // La suma y la resta no se pueden adelantar: si no tocan el producto, la de la izquierda se podría hacer ya.
    const i = ops.indexOf(primera);
    assert.ok(i === 1 || (i === 0 && ops[1] === '−'), x.cuenta);
  }
  assert.equal(x.buena, NOMBRES[primera], x.cuenta);
  assert.deepEqual([...x.falsas].sort(), ops.filter(o => o !== primera).map(o => NOMBRES[o]).sort());
  // El resultado de la cuenta es positivo: nada de números que no hagan falta.
  const val = [];
  const nivel = { '+': 1, '−': 1, '·': 2, ':': 2 }, pila = [];
  const reducir = () => { const o = pila.pop(), b = val.pop(), a = val.pop(); val.push(op[o](a, b)); };
  for (const p of piezas) {
    if (p === '(') pila.push(p);
    else if (p === ')') { while (pila.at(-1) !== '(') reducir(); pila.pop(); }
    else if (nivel[p]) { while (pila.length && pila.at(-1) !== '(' && nivel[pila.at(-1)] >= nivel[p]) reducir(); pila.push(p); }
    else val.push(leer(p));
  }
  while (pila.length) reducir();
  assert.ok(val[0][0] * val[0][1] > 0, x.cuenta);
});

test('todas las plantillas de la U4 tienen su comprobación', () => {
  assert.deepEqual(PREGUNTAS.map(p => p.id).sort(), Object.keys(PRUEBAS).sort());
});

for (const p of PREGUNTAS) {
  test(`${p.id}: ${N} semillas, la buena es la buena y las falsas son falsas`, () => {
    for (let s = 1; s <= N; s++) {
      const item = p.generar(crearRng(s * 7919));
      const textos = (item.opciones ?? []).filter(o => !o.correcta).map(o => es(o.texto));
      PRUEBAS[p.id]({
        item, cuenta: es(item.cuenta), enunciado: es(item.enunciado), enunciadoEn: en(item.enunciado), solucion: es(item.solucion),
        buena: es(item.opciones?.find(o => o.correcta).texto), falsas: textos,
      });
      // Los dos idiomas llevan los mismos números en el enunciado, la cuenta, las opciones y la solución.
      const numeros = t => (t.match(/\d+/g) ?? []).sort().join(' ');
      for (const t of [item.enunciado, item.cuenta, item.solucion, ...(item.opciones ?? []).flatMap(o => [o.texto, o.porque])]) {
        assert.equal(numeros(es(t)), numeros(en(t)), `${p.id}: ${es(t)} / ${en(t)}`);
      }
    }
  });

  test(`${p.id}: cada igualdad escrita en la solución y en los «porque» es cierta`, () => {
    const rng = crearRng(4);
    for (let i = 0; i < 600; i++) {
      const item = p.generar(rng);
      for (const t of [item.solucion, ...(item.opciones ?? []).map(o => o.porque)]) {
        for (const [frase] of es(t).matchAll(/\d+(?:\/\d+)?(?: [+−·:=>] \d+(?:\/\d+)?)+/g)) {
          const lados = frase.split(/ [=>] /), signos = frase.match(/ [=>] /g) ?? [];
          const valores = lados.map(l => { const k = l.split(' '); assert.ok(k.length <= 3, frase); return k.length === 3 ? calcular(l) : leer(l); });
          signos.forEach((g, j) => assert.equal(cmp(valores[j], valores[j + 1]), g === ' = ' ? 0 : 1, `${frase} en «${es(t)}»`));
        }
      }
    }
  });
}
