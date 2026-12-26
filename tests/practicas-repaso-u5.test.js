// «Repaso de todo», banco de la unidad 5 (decimales): se recalcula aparte, a partir SOLO del texto que ve el
// alumno (sin las utilidades de la app), que la buena es la buena y que cada falsa es falsa por valor. Los
// valores son fracciones exactas de BigInt { n, d }, sin coma flotante.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS, COMPRAS, CAMBIOS, REPARTOS } from '../practicas/repaso/banco/u5.js';

const SEMILLAS = 1500;

// ─── Aritmética exacta y lectura de lo que se ve ───────────────────────────────

const Q = (n, d = 1n) => (d < 0n ? { n: -n, d: -d } : { n, d });
const igual = (a, b) => a.n * b.d === b.n * a.d;
const menor = (a, b) => a.n * b.d < b.n * a.d;
const OP = {
  '+': (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d),
  '−': (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d),
  '·': (a, b) => Q(a.n * b.n, a.d * b.d),
  ':': (a, b) => Q(a.n * b.d, a.d * b.n),
};
/** Un número tal como se escribe en el idioma: «2,05», «2.05», «3/4», «2,60 €», «€2.60». */
function leer(texto, idioma) {
  const t = texto.replace(/€/g, '').trim();
  const f = /^(\d+)\/(\d+)$/.exec(t);
  if (f) return Q(BigInt(f[1]), BigInt(f[2]));
  const r = (idioma === 'es' ? /^(\d+)(?:,(\d+))?$/ : /^(\d+)(?:\.(\d+))?$/).exec(t);
  assert.ok(r, `número mal escrito en ${idioma}: «${texto}»`);
  assert.doesNotMatch(r[1], /^0\d/, `cero delante: ${texto}`);
  return Q(BigInt(r[1] + (r[2] ?? '')), 10n ** BigInt((r[2] ?? '').length));
}
/** «8 : 0,4» → 20. */
function calcular(cuenta, idioma) {
  const r = /^(\S+) ([+−·:]) (\S+)$/.exec(cuenta);
  assert.ok(r, `cuenta: «${cuenta}»`);
  return OP[r[2]](leer(r[1], idioma), leer(r[3], idioma));
}
/** Los números que aparecen en una frase, en orden. */
const numeros = (frase, idioma) => (frase.match(idioma === 'es' ? /\d+(?:,\d+)?/g : /\d+(?:\.\d+)?/g) ?? []).map(t => leer(t, idioma));

const redondeado = (x, cifras) => {
  const p = 10n ** BigInt(cifras), q = x.n * p;
  return Q((2n * q + x.d) / (2n * x.d), p);   // floor(x · p + 1/2): los números del ítem son positivos
};
const DIGITOS = ['nought', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const ORDENES = { es: ['décimas', 'centésimas', 'milésimas'], en: ['tenths', 'hundredths', 'thousandths'] };

/** El valor que tiene que tener la respuesta, sacado del enunciado y la cuenta en un idioma. */
const ESPERADO = {
  'u5-suma-y-resta': (e, c, i) => calcular(c, i),
  'u5-natural-menos-decimal': (e, c, i) => {
    if (c) return calcular(c, i);
    const [precio, billete] = numeros(e, i);
    return OP['−'](billete, precio);
  },
  'u5-por-10-100-1000': (e, c, i) => {
    if (c) return calcular(c, i);
    const [v] = numeros(e, i);
    return OP['·'](v, Q(/kg|km/.test(e) ? 1000n : 100n));
  },
  'u5-entre-10-100-1000': (e, c, i) => calcular(c, i),
  'u5-coma-del-producto': (e, c, i) => {
    if (c) return calcular(c, i);
    const [a, b, p, x, y] = numeros(e, i);
    assert.ok(igual(OP['·'](a, b), p), `producto dado: ${e}`);
    return OP['·'](x, y);
  },
  'u5-entre-menor-que-1': (e, c, i) => {
    if (c) return calcular(c, i);
    const [t, x] = numeros(e, i);
    return OP[':'](t, x);
  },
  'u5-fraccion-a-decimal': (e, c, i) => leer(c, i),
  'u5-decimal-a-fraccion': (e, c, i) => numeros(e, i)[0],
  'u5-redondeo': (e, c, i) => redondeado(numeros(e, i)[0], /décima/.test(e) ? 1 : 0),
  'u5-escribe-con-cifras': (e, c, i) => {
    const dicho = /[«“](.*)[»”]/.exec(e)?.[1];
    if (dicho) return leer(dicho.split(' ').map(p => (p === 'point' ? '.' : DIGITOS.indexOf(p))).join(''), 'en');
    const k = ORDENES[i].findIndex(o => new RegExp(` ${o}\\?`).test(e));
    assert.ok(k >= 0, e);
    return OP[':'](numeros(e, i)[0], Q(10n ** BigInt(k + 1)));
  },
};

const recorre = (id, f) => {
  const p = PREGUNTAS.find(x => x.id === id);
  for (let s = 1; s <= SEMILLAS; s++) {
    const item = p.generar(crearRng(s * 97 + 13));
    for (const i of ['es', 'en']) {
      const t = x => plano(enIdioma(x, i));
      f({ item, i, e: t(item.enunciado), c: item.cuenta === undefined ? '' : t(item.cuenta), sol: t(item.solucion),
        opciones: (item.opciones ?? []).map(o => ({ ...o, t: t(o.texto), p: t(o.porque ?? '') })) });
    }
  }
};

for (const [id, esperado] of Object.entries(ESPERADO)) {
  test(`${id}: la buena vale lo que se pide y ninguna falsa vale lo mismo`, () => {
    recorre(id, ({ item, i, e, c, sol, opciones }) => {
      const bien = esperado(e, c, i), donde = `${e} ${c}`;
      if (item.tipo === 'numero') {
        assert.ok(igual(Q(BigInt(item.respuesta)), bien), `${donde} → ${item.respuesta}`);
        assert.ok(item.respuesta > 0 && item.respuesta <= 9999, donde);
        assert.match(sol, new RegExp(`= ${item.respuesta}( |\\.|$)`), donde);
        return;
      }
      const valores = opciones.map(o => leer(o.t, i));
      opciones.forEach((o, k) => assert.equal(igual(valores[k], bien), o.correcta, `${donde}: ${o.t}`));
      valores.forEach((v, k) => valores.forEach((w, j) => assert.ok(j <= k || !igual(v, w), `${donde}: ${opciones[k].t} y ${opciones[j].t} valen lo mismo`)));
      assert.ok(sol.includes(opciones.find(o => o.correcta).t.replace(/€/g, '').trim()), `la solución dice el resultado: ${donde} — ${sol}`);
    });
  });
}

test('las igualdades de las soluciones y de los «porque» son verdad, salvo las que se dan como error', () => {
  for (const { id } of PREGUNTAS) {
    recorre(id, ({ i, sol, opciones, e, c }) => {
      const num = i === 'es' ? '\\d+(?:,\\d+)?' : '\\d+(?:\\.\\d+)?';
      const lado = `(?:€?${num}(?:\\/\\d+)?(?: €)?)`;
      const re = new RegExp(`(?<![\\d,.])(?<!\\d [+−·:] )(${lado}(?: [+−·:] ${lado})?) = (${lado})`, 'g');
      for (const texto of [sol, ...opciones.map(o => o.p)]) {
        for (const [, izq, der] of texto.matchAll(re)) {
          const x = izq.replace(/€/g, '').replace(/ +/g, ' ').trim(), y = der.replace(/€/g, '').trim();
          const v = / [+−·:] /.test(x) ? calcular(x, i) : leer(x, i);
          assert.ok(igual(v, leer(y, i)), `${id} · ${e} ${c}: «${izq} = ${der}» en «${texto}»`);
        }
      }
    });
  }
});

test('u5-mayor-o-menor: la buena es la mayor (o la menor) y las cuatro valen distinto; ni la más larga ni la más corta manda', () => {
  const largo = {};
  let menores = 0, total = 0;
  recorre('u5-mayor-o-menor', ({ i, e, opciones, sol }) => {
    const v = opciones.map(o => leer(o.t, i)), k = opciones.findIndex(o => o.correcta);
    const mayor = /mayor/.test(e);
    v.forEach((w, j) => assert.ok(j === k || (mayor ? menor(w, v[k]) : menor(v[k], w)), `${e} ${opciones.map(o => o.t)}`));
    assert.ok(sol.includes(opciones[k].t));
    assert.equal(opciones.length, 4);
    const n = opciones[k].t.length;
    largo[n] = (largo[n] ?? 0) + 1;
    if (!mayor) menores++;
    total++;
  });
  assert.ok(menores / total > 0.2 && menores / total < 0.5);
  for (const n of [3, 4, 5]) assert.ok(largo[n] / total > 0.12 && largo[n] / total < 0.65, `la buena tiene ${n} caracteres: ${largo[n]} de ${total}`);
});

test('u5-ceros: la frase es verdadera o falsa como dice, y salen unas y otras', () => {
  let verdaderas = 0, total = 0;
  recorre('u5-ceros', ({ i, e, opciones }) => {
    const [a, b] = numeros(e.replace(/\.$/, ''), i);
    const verdad = /mismo|same/.test(e) ? igual(a, b) : /mayor|greater/.test(e) ? menor(b, a) : /menor|less/.test(e) ? menor(a, b) : assert.fail(e);
    assert.equal(opciones.find(o => o.correcta).t, verdad ? { es: 'Verdadero', en: 'True' }[i] : { es: 'Falso', en: 'False' }[i], e);
    verdaderas += verdad; total++;
  });
  assert.ok(verdaderas / total > 0.4 && verdaderas / total < 0.6);
});

test('u5-entre-dos: solo la buena está estrictamente entre los dos, y siempre la hay', () => {
  recorre('u5-entre-dos', ({ i, e, opciones }) => {
    const [a, b] = numeros(e, i);
    assert.ok(menor(a, b), e);
    for (const o of opciones) {
      if (/ningun[oa]/i.test(o.t)) { assert.equal(o.correcta, false); continue; }
      const v = leer(o.t, i);
      assert.equal(menor(a, v) && menor(v, b), o.correcta, `${e} ${o.t}`);
      assert.ok(!igual(v, a) && !igual(v, b), `un extremo como opción: ${e} ${o.t}`);
    }
  });
});

test('u5-da-mas-o-da-menos: solo la buena pasa (o no llega) al número', () => {
  recorre('u5-da-mas-o-da-menos', ({ i, e, opciones }) => {
    const [n] = numeros(e, i), mas = /mayor|greater/.test(e);
    for (const o of opciones) {
      const v = calcular(o.t, i);
      assert.ok(!igual(v, n), `${e} ${o.t}`);
      assert.equal(mas ? menor(n, v) : menor(v, n), o.correcta, `${e} ${o.t}`);
    }
  });
});

test('u5-decimal-a-fraccion: la buena es irreducible', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  recorre('u5-decimal-a-fraccion', ({ opciones }) => {
    const [a, b] = opciones.find(o => o.correcta).t.split('/').map(Number);
    assert.equal(mcd(a, b), 1);
  });
});

test('u5-redondeo: el número de opciones no dice si se sube o no', () => {
  const vistos = {};   // '2|3': dos cifras decimales y tres opciones
  recorre('u5-redondeo', ({ i, e, opciones }) => {
    if (i !== 'es') return;
    const [x] = numeros(e, i), sube = menor(x, leer(opciones.find(o => o.correcta).t, i));
    const clave = `${/,\d{3}/.test(e) ? 3 : 2}|${opciones.length}`;
    (vistos[clave] ??= new Set()).add(sube);
  });
  assert.deepEqual(Object.keys(vistos).sort(), ['2|3', '3|4']);
  for (const k of ['2|3', '3|4']) assert.equal(vistos[k].size, 2, k);
});

test('contextos creíbles: precios y vuelta, medidas y recipientes', () => {
  const cotas = { llavero: [1, 4], palomitas: [2, 5], helado: [1, 4], cómic: [6, 10], pelota: [3, 9] };
  assert.equal(COMPRAS.length, 5);
  const v = q => Number(q.n) / Number(q.d);
  let compras = 0;
  recorre('u5-natural-menos-decimal', ({ i, e, c, opciones }) => {
    if (c || i !== 'es') return;
    const [precio, billete] = numeros(e, i).map(v);
    const [, [min, max]] = Object.entries(cotas).find(([k]) => e.includes(k));
    assert.ok(precio >= min && precio <= max && [5, 10].includes(billete) && precio < billete, e);
    assert.ok(opciones.every(o => /^\d+,\d0 €$/.test(o.t)), 'el dinero, con dos decimales');
    compras++;
  });
  assert.ok(compras > 300);

  assert.equal(CAMBIOS.length, 4);
  recorre('u5-por-10-100-1000', ({ i, e, c }) => {
    if (c || i !== 'es') return;
    const x = v(numeros(e, i)[0]);
    const [min, max] = /céntimos/.test(e) ? [0.05, 10] : /mesa/.test(e) ? [0.7, 2.5] : /patatas/.test(e) ? [0.5, 5] : /paseo/.test(e) ? [0.5, 6] : assert.fail(e);
    assert.ok(x >= min && x <= max, e);
  });

  assert.equal(REPARTOS.length, 3);
  recorre('u5-entre-menor-que-1', ({ item, i, e, c }) => {
    if (c || i !== 'es') return;
    const [t, x] = numeros(e, i).map(v);
    const [trozos, max] = /botellas/.test(e) ? [[0.25, 0.5], 8] : /vasos/.test(e) ? [[0.2, 0.25], 5] : /cuerda/.test(e) ? [[0.2, 0.25, 0.5], 6] : assert.fail(e);
    assert.ok(trozos.includes(x) && t >= 2 && t <= max && item.respuesta <= 32, e);
  });
});

test('nada que no se haya dado: ni negativos ni porcentajes ni letras como números', () => {
  for (const { id } of PREGUNTAS) {
    recorre(id, ({ e, c, sol, opciones }) => {
      for (const t of [e, c, sol, ...opciones.flatMap(o => [o.t, o.p])]) {
        assert.doesNotMatch(t, /%|(^|[(=] ?)−\d/, `${id}: ${t}`);
        assert.doesNotMatch(t, /\.\.|\s[.,]|undefined/, `${id}: ${t}`);
        assert.doesNotMatch(t, /\b1 (?:céntimos|vasos|botellas|trozos|cifras|lugares|décimas|places|tenths|glasses|bottles|pieces|hundredths)\b/, `${id}: ${t}`);
      }
    });
  }
});
