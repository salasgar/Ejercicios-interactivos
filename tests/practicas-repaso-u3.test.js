// «Repaso de todo», unidad 3: la buena es la buena y cada falsa es falsa, recalculado aparte (por valor),
// y los números de los contextos, creíbles. La forma de los ítems la comprueba tests/practicas-repaso.test.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { analizar, bienEscrita, evaluar, pasosPosibles } from '../practicas/_comun/enteros.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS } from '../practicas/repaso/banco/u3.js';

const SEMILLAS = 1500;
const es = t => plano(enIdioma(t ?? '', 'es'));
const en = t => plano(enIdioma(t ?? '', 'en'));

/** Evaluador propio, sin el de la app: JavaScript con el menos y las potencias a mano (−3^2 = −9). */
function valor(texto) {
  let t = texto.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/\s/g, '');
  assert.match(t, /^[-+*/()^\d]+$/, texto);
  t = t.replace(/(\d+|\([^()]*\))\^(\d+)/g, (_, b, e) => `(${Array(Number(e)).fill(b).join('*')})`);
  const v = Function(`return (${t.replace(/--/g, '- -')});`)();
  return v === 0 ? 0 : v;
}

function cadaItem(id, revisar) {
  const p = PREGUNTAS.find(x => x.id === id);
  assert.ok(p, id);
  for (let s = 1; s <= SEMILLAS; s++) {
    const item = p.generar(crearRng(s * 7919));
    revisar({
      item, cuenta: es(item.cuenta), enunciado: es(item.enunciado),
      buena: item.opciones && es(item.opciones.find(o => o.correcta).texto),
      falsas: item.opciones?.filter(o => !o.correcta).map(o => es(o.texto)),
    });
  }
}

/** Todas las igualdades «cuenta = … = número» de un texto son verdad. */
function igualdades(texto) {
  let n = 0;
  // «restar −6 es sumar 6: −4 − …»: los dos puntos de la frase (sin espacio delante) no son una división.
  for (const trozo of texto.replace(/(\S): /g, '$1; ').match(/[−\d(][−\d\s+·:()^]*(?:=\s*[−\d(][−\d\s+·:()^]*)+/g) ?? []) {
    let partes = trozo.split('=').map(x => x.trim());
    // «(3 · 2 = 6)», entre paréntesis en la frase: se quitan los que quedan sin pareja.
    partes = partes.map(x => {
      while ((x.match(/\(/g) ?? []).length > (x.match(/\)/g) ?? []).length && x.startsWith('(')) x = x.slice(1);
      while ((x.match(/\)/g) ?? []).length > (x.match(/\(/g) ?? []).length && x.endsWith(')')) x = x.slice(0, -1);
      return x.replace(/\s*:$/, '');
    });
    const v = partes.map(valor);
    assert.equal(new Set(v).size, 1, `${trozo} — en «${texto}»`);
    n++;
  }
  return n;
}

test('mi evaluador: la jerarquía y el menos fuera de la base', () => {
  for (const [t, v] of [['−3^2', -9], ['(−3)^2', 9], ['−(−3)^2', -9], ['(−2)^3', -8], ['5 − (−3)', 8], ['7 − 4 · 5', -13], ['10 − 2 · (−3)', 16], ['5 − (2 − 7)', 10], ['−4 + 3 · (−2)^2', 8]]) {
    assert.equal(valor(t), v, t);
    assert.equal(evaluar(t), v, t);
  }
});

test('las plantillas de «¿cuál es el resultado?»: el valor de la cuenta, y ninguna falsa lo tiene', () => {
  for (const id of ['u3-potencia-con-menos', 'u3-resta-o-producto', 'u3-dos-signos', 'u3-producto-y-resta']) {
    cadaItem(id, ({ cuenta, buena, falsas }) => {
      const v = valor(cuenta);
      assert.equal(valor(buena), v, cuenta);
      assert.equal(evaluar(cuenta), v, cuenta);
      assert.equal(falsas.length, 3, cuenta);
      for (const f of falsas) assert.notEqual(valor(f), v, `${cuenta}: ${f}`);
    });
  }
});

test('en tres de ellas, las opciones son dos números y sus opuestos: no se acierta por la forma', () => {
  for (const id of ['u3-potencia-con-menos', 'u3-resta-o-producto', 'u3-dos-signos']) {
    cadaItem(id, ({ cuenta, buena, falsas }) => {
      const v = [buena, ...falsas].map(valor);
      assert.ok(v.every(x => x !== 0 && v.includes(-x)), `${cuenta}: ${v}`);
    });
  }
});

test('las de escribir: la respuesta es el valor de la cuenta, y es pequeña', () => {
  for (const id of ['u3-resta-negativa', 'u3-dentro-del-parentesis']) {
    cadaItem(id, ({ item, cuenta }) => {
      assert.equal(item.respuesta, valor(cuenta), cuenta);
      assert.ok(Math.abs(item.respuesta) <= 90, cuenta);
      if (id === 'u3-resta-negativa') assert.ok(item.respuesta < 0, cuenta);
    });
  }
});

test('quitar el paréntesis: solo la buena vale lo mismo que la cuenta', () => {
  cadaItem('u3-quitar-parentesis', ({ cuenta, buena, falsas }) => {
    for (const o of [buena, ...falsas]) assert.doesNotMatch(o, /\(/);
    assert.equal(valor(buena), valor(cuenta), cuenta);
    for (const f of falsas) assert.notEqual(valor(f), valor(cuenta), `${cuenta}: ${f}`);
  });
});

test('¿qué signo?: solo la buena tiene el signo que se pide', () => {
  cadaItem('u3-que-signo', ({ enunciado, buena, falsas }) => {
    const pide = /negativo/.test(enunciado) ? -1 : 1;
    assert.equal(Math.sign(valor(buena)), pide, buena);
    for (const f of falsas) assert.equal(Math.sign(valor(f)), -pide, f);
  });
});

test('el 0 y la división: 0 entre un número es 0; entre 0 no se puede', () => {
  cadaItem('u3-cero-y-division', ({ cuenta, buena, falsas }) => {
    const [dividendo, divisor] = cuenta.split(' : ').map(valor);
    assert.ok((dividendo === 0) !== (divisor === 0), cuenta);
    assert.equal(buena, divisor === 0 ? 'No se puede hacer' : '0', cuenta);
    assert.deepEqual([...falsas].sort(), [divisor === 0 ? '0' : 'No se puede hacer', cuenta.replace(/^0 : | : 0$/g, '').replace(/[()]/g, '')].sort());
  });
});

test('valor absoluto: verdadero o falso, recalculado', () => {
  const cuantos = { Verdadero: 0, Falso: 0 };
  cadaItem('u3-valor-absoluto', ({ cuenta, buena }) => {
    const [, x, op, y] = cuenta.match(/^(\S+) ([<>=]) (\S+)$/);
    const v = t => (t.startsWith('|') ? Math.abs(valor(t.slice(1, -1))) : valor(t));
    const verdad = op === '=' ? v(x) === v(y) : op === '<' ? v(x) < v(y) : v(x) > v(y);
    assert.equal(buena, verdad ? 'Verdadero' : 'Falso', cuenta);
    if (op !== '=') assert.notEqual(v(x), v(y), cuenta);
    cuantos[buena]++;
  });
  assert.ok(Math.min(...Object.values(cuantos)) > SEMILLAS * 0.4, JSON.stringify(cuantos));
});

test('mayor o menor: el de la lista, y solo uno', () => {
  cadaItem('u3-mayor-o-menor', ({ enunciado, buena, falsas }) => {
    const mayor = /mayor/.test(enunciado);
    for (const f of falsas) assert.ok(mayor ? valor(buena) > valor(f) : valor(buena) < valor(f), `${enunciado} ${buena} / ${f}`);
  });
});

test('¿qué se hace primero?: es la única operación que se puede hacer ya', () => {
  cadaItem('u3-que-primero', ({ cuenta, buena, falsas }) => {
    const compacto = t => t.replace(/[\s()]/g, '');
    const superindice = t => t.replace(/\^2/g, '²');
    const pasos = pasosPosibles(analizar(cuenta)).map(p => compacto(p.operacion));
    assert.deepEqual(pasos, [compacto(superindice(buena))], cuenta);
    for (const f of falsas) {
      assert.ok(!pasos.includes(compacto(superindice(f))), `${cuenta}: ${f}`);
      assert.ok(compacto(cuenta).includes(compacto(f)), `se ve en la cuenta: ${cuenta}: ${f}`);
    }
  });
});

test('variación: la distancia entre los dos números, con números creíbles', () => {
  cadaItem('u3-variacion', ({ item, enunciado, buena, falsas }) => {
    const hotel = /hotel/.test(enunciado);
    const nums = (hotel ? enunciado.match(/planta (−?\d+)/g) : enunciado.match(/(−?\d+) °C/g)).map(t => valor(t.match(/−?\d+/)[0]));
    assert.equal(nums.length, 2, enunciado);
    const [i, f] = nums;
    const d = Math.abs(f - i);
    assert.equal(/sube/.test(enunciado), f > i, enunciado);
    assert.equal(parseInt(buena, 10), d, enunciado);
    for (const x of falsas) assert.notEqual(parseInt(x, 10), d, enunciado);
    assert.equal(/ (up|rise)\b/.test(en(item.enunciado)), f > i, en(item.enunciado));
    if (hotel) assert.ok(Math.min(i, f) >= -4 && Math.max(i, f) <= 10, enunciado);
    else assert.ok(Math.min(i, f) >= -12 && Math.max(i, f) <= 11 && d >= 2 && d <= 20, enunciado);
    for (const o of item.opciones) {
      assert.match(es(o.texto), /^([2-9]|\d\d) (grados|plantas)$/);
      assert.match(en(o.texto), /^([2-9]|\d\d) (degrees|floors)$/);
    }
  });
});

test('la resta en inglés: from, el número del que se quita', () => {
  cadaItem('u3-resta-en-ingles', ({ enunciado, buena, falsas }) => {
    const [, a, b] = enunciado.match(/(?:Subtract|Take) (\d+)(?: away)? from (−?\d+)/);
    const v = valor(b) - valor(a);
    assert.equal(valor(buena), v, enunciado);
    for (const f of falsas) assert.notEqual(valor(f), v, `${enunciado}: ${f}`);
  });
});

test('las cuentas de las soluciones y de los «porque» son verdad, en los dos idiomas', () => {
  let vistas = 0;
  for (const p of PREGUNTAS) {
    for (let s = 1; s <= SEMILLAS; s++) {
      const item = p.generar(crearRng(s * 104729));
      for (const t of [item.solucion, ...(item.opciones ?? []).map(o => o.porque ?? '')]) for (const x of [es(t), en(t)]) vistas += igualdades(x.replace(/\|[^|]*\| = \d+/g, ''));
    }
  }
  assert.ok(vistas > 20000, `${vistas}`);
});

test('las cuentas están bien escritas: nunca dos signos seguidos sin paréntesis', () => {
  for (const p of PREGUNTAS) {
    for (let s = 1; s <= SEMILLAS; s++) {
      const item = p.generar(crearRng(s * 15485863));
      for (const t of [item.cuenta ?? '', ...(item.opciones ?? []).map(o => o.texto)]) {
        const x = es(t);
        if (/^[−\d(][−\d\s+·:()^]*$/.test(x)) assert.ok(bienEscrita(x), `${p.id}: ${x}`);
      }
    }
  }
});
