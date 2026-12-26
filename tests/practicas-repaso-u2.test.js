// «Repaso de todo», banco de la unidad 2: recalcula aparte, desde el TEXTO de cada ítem y por fuerza
// bruta (sin las utilidades que usa el banco), que la buena es la buena y que cada falsa es falsa por
// valor, y que los números de los contextos son creíbles. Lo común a todas las unidades (forma,
// longitud, idiomas) está en practicas-repaso.test.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS } from '../practicas/repaso/banco/u2.js';

const SEMILLAS = 1500;
const DE = Object.fromEntries(PREGUNTAS.map(p => [p.id, p]));
const es = t => plano(enIdioma(t, 'es')), en = t => plano(enIdioma(t, 'en'));
const nums = t => (t.match(/\d+/g) ?? []).map(Number);

// Aritmética por definición, contando de uno en uno.
const divisoresDe = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
const elMcd = (a, b) => Math.max(...divisoresDe(a).filter(d => b % d === 0));
const elMcm = (a, b) => { for (let m = b; ; m += b) if (m % a === 0) return m; };
const primo = n => n > 0 && divisoresDe(n).length === 2;
/** «2^3 · 5» → [[2, 3], [5, 1]] y su valor. */
const leer = t => t.split(' · ').map(x => x.split('^').map(Number)).map(([p, e = 1]) => [p, e]);
const valor = f => f.reduce((v, [p, e]) => v * p ** e, 1);
const factorizado = f => f.every(([p]) => primo(p)) && f.every(([p], i) => i === 0 || p > f[i - 1][0]);

/** Pasa `mira(item, donde)` por todos los ítems de una plantilla; los números son los mismos en los dos idiomas. */
function recorre(id, mira) {
  for (let s = 1; s <= SEMILLAS; s++) {
    const item = DE[id].generar(crearRng(s));
    const donde = `${id}, semilla ${s}: ${es(item.enunciado)}`;
    assert.deepEqual(nums(es(item.enunciado)).sort(), nums(en(item.enunciado)).sort(), donde);
    for (const o of item.opciones ?? []) assert.deepEqual(nums(es(o.texto)), nums(en(o.texto)), donde);
    mira(item, donde);
  }
}
const buenaDe = item => item.opciones.find(o => o.correcta);
const falsasDe = item => item.opciones.filter(o => !o.correcta);

test('todas las plantillas del banco se comprueban aquí', () => {
  assert.deepEqual(Object.keys(DE).sort(), [
    'u2-coincidencia', 'u2-con-factorizaciones', 'u2-criterio-3-9', 'u2-cual-es-compuesto', 'u2-cual-es-primo',
    'u2-cuantos-divisores', 'u2-divisor-o-multiplo', 'u2-factorizacion-sin-terminar', 'u2-mcd-dos-numeros',
    'u2-mcd-o-mcm', 'u2-mcm-dos-numeros', 'u2-puede-ser', 'u2-segunda-pregunta', 'u2-uno-y-cero']);
});

test('m.c.d. de dos números: la buena es el m.c.d. y las falsas, no', () => {
  recorre('u2-mcd-dos-numeros', (item, donde) => {
    const [a, b] = nums(es(item.enunciado));
    assert.ok(a < b && b <= 40, donde);
    const g = elMcd(a, b);
    assert.equal(Number(es(buenaDe(item).texto)), g, donde);
    for (const o of falsasDe(item)) {
      const v = Number(es(o.texto));
      assert.notEqual(v, g, donde);
      if (o.error === 'divisor-comun-no-mayor') assert.ok(a % v === 0 && b % v === 0 && v < g, donde);
      if (o.error === 'mcm-por-mcd') assert.equal(v, elMcm(a, b), donde);
      if (o.error === 'el-menor-dato') assert.ok(v === a && b % a !== 0, donde);
      if (o.error === 'mcd-cero') assert.ok(v === 0 && g === 1, donde);
    }
  });
});

test('m.c.m. de dos números: el resultado, de cabeza', () => {
  recorre('u2-mcm-dos-numeros', (item, donde) => {
    const [a, b] = nums(es(item.enunciado));
    assert.equal(item.respuesta, elMcm(a, b), donde);
    assert.ok(item.respuesta <= 60 && b <= 24 && item.respuesta / b <= 9, donde);
  });
});

test('¿puede ser?: la buena cumple y cada falsa es imposible de verdad', () => {
  recorre('u2-puede-ser', (item, donde) => {
    const [a, b] = nums(es(item.enunciado));
    const mcd = es(item.enunciado).includes('m.c.d.');
    assert.equal(en(item.enunciado).includes('GCD'), mcd, donde);
    const cabe = v => (mcd ? v > 0 && a % v === 0 && b % v === 0 : v % a === 0 && v % b === 0);
    assert.equal(Number(es(buenaDe(item).texto)), (mcd ? elMcd : elMcm)(a, b), donde);
    for (const o of falsasDe(item)) {
      const v = Number(es(o.texto));
      assert.ok(!cabe(v), `${donde} — ${v}`);
      const dice = es(o.porque);
      if (dice.includes('es mayor que')) assert.ok(v > a, donde);
      if (dice.includes('es menor que')) assert.ok(v < b, donde);
      if (o.error === 'no-es-divisor') assert.ok(a % v !== 0 && b % v !== 0, donde);
      if (o.error === 'multiplo-solo-de-uno') assert.ok(v % a === 0 && v % b !== 0, donde);
      if (o.error === 'suma-los-datos') assert.ok(v === a + b && v % a !== 0 && v % b !== 0, donde);
    }
  });
});

// Cota creíble de los ritmos de cada contexto (mínimo y máximo de los dos datos), según una palabra del enunciado.
const RITMOS = [[/autobús/, 4, 20], [/luz/, 4, 20], [/videojuego/, 4, 20], [/planta/, 4, 15], [/piscina/, 4, 15]];

test('coincidencia: la primera vez que coinciden, simulando el tiempo; contextos creíbles', () => {
  const vistos = new Set();
  recorre('u2-coincidencia', (item, donde) => {
    const [a, b] = nums(es(item.enunciado));
    const cota = RITMOS.find(([re]) => re.test(es(item.enunciado)));
    assert.ok(cota && a >= cota[1] && b <= cota[2] && a < b, donde);
    vistos.add(String(cota[0]));
    let t = 1;
    while (t % a || t % b) t++;
    assert.equal(nums(es(buenaDe(item).texto))[0], t, donde);
    assert.ok(t <= 60, donde);
    assert.equal(item.opciones.length, 4, donde);
    for (const o of falsasDe(item)) {
      const [v] = nums(es(o.texto));
      assert.ok(v !== t && (v % a !== 0 || v % b !== 0 || v > t), donde);
      if (o.error === 'suma-los-datos') assert.ok(v % a !== 0 && v % b !== 0, donde);
    }
  });
  assert.equal(vistos.size, RITMOS.length);
});

test('segunda pregunta: repartiendo, cortando y colocando de uno en uno; contextos creíbles', () => {
  const vistos = new Set();
  recorre('u2-segunda-pregunta', (item, donde) => {
    const t = es(item.enunciado);
    const [a, b, g] = nums(t);
    assert.ok(a % g === 0 && b % g === 0, donde);
    assert.equal(elMcd(a, b), g, `los lotes o los trozos son los del m.c.d.: ${donde}`);
    if (t.startsWith('Con ')) {
      vistos.add('lotes');
      const [, x, y] = t.match(/^Con \d+ (\S+) y \d+ (\S+) hacemos/);
      const [, pregunta] = t.match(/¿Cuánt[oa]s (\S+) hay en cada/);
      assert.ok([x, y].includes(pregunta), donde);
      assert.equal(item.respuesta, (pregunta === x ? a : b) / g, donde);
      assert.ok(Math.max(a, b) <= 54 && g >= 4 && item.respuesta >= 2 && a / g + b / g <= 11, donde);
      assert.notEqual(a, b, donde);
    } else if (t.startsWith('Cortamos ')) {
      vistos.add('cortar');
      let trozos = 0;
      for (const largo of [a, b]) for (let queda = largo; queda > 0; queda -= g) trozos++;
      assert.equal(item.respuesta, trozos, donde);
      const cinta = t.includes('cintas');
      assert.ok(cinta ? g >= 6 && a >= 12 && b <= 72 : g >= 3 && a >= 6 && b <= 54, donde);
    } else {
      vistos.add('panel');
      let fotos = 0;
      for (let x = 0; x < a; x += g) for (let y = 0; y < b; y += g) fotos++;
      assert.equal(item.respuesta, fotos, donde);
      assert.ok(a > b && a <= 120 && g >= 10 && g <= 20, donde);
    }
  });
  assert.equal(vistos.size, 3);
});

test('primos y compuestos: contando divisores', () => {
  recorre('u2-cual-es-primo', (item, donde) => {
    assert.ok(primo(Number(es(buenaDe(item).texto))), donde);
    for (const o of falsasDe(item)) {
      const v = Number(es(o.texto));
      assert.ok(!primo(v), `${donde} — ${v}`);
      if (o.error === 'impar-luego-primo') assert.ok(v % 2 === 1 && divisoresDe(v).length > 2, donde);
    }
  });
  let conUno = 0;
  recorre('u2-cual-es-compuesto', (item, donde) => {
    assert.ok(divisoresDe(Number(es(buenaDe(item).texto))).length > 2, donde);
    for (const o of falsasDe(item)) {
      const v = Number(es(o.texto));
      assert.ok(v === 1 || primo(v), `${donde} — ${v}`);
      if (v === 1) conUno++;
    }
  });
  assert.ok(conUno > SEMILLAS / 4 && conUno < SEMILLAS / 2, `el 1 sale en ${conUno} de ${SEMILLAS}`);
});

// Lo que pide cada contexto de «¿qué calculas?», escrito aparte, con su cota: [palabra, qué pide, mínimo, máximo].
const DECIDIR = [
  [/cuerda/, 'm.c.d.', 16, 60], [/cinta/, 'm.c.d.', 16, 60], [/lápices/, 'm.c.d.', 16, 60], [/panel/, 'm.c.d.', 40, 120],
  [/autobús/, 'm.c.m.', 4, 20], [/luz/, 'm.c.m.', 4, 20], [/equipos/, 'm.c.m.', 4, 12], [/cromos/, 'm.c.m.', 4, 12],
];

test('¿m.c.d. o m.c.m.?: la cuenta que responde da lo pedido y las otras tres, no', () => {
  const vistos = new Map();
  recorre('u2-mcd-o-mcm', (item, donde) => {
    const t = es(item.enunciado);
    const [a, b] = nums(t).sort((x, y) => x - y);
    const c = DECIDIR.find(([re]) => re.test(t));
    assert.ok(c && a >= c[2] && b <= c[3], donde);
    vistos.set(String(c[0]), true);
    const pedido = c[1] === 'm.c.d.' ? elMcd(a, b) : elMcm(a, b);
    if (c[1] === 'm.c.d.') assert.ok(pedido >= 4, donde);
    if (t.includes('panel')) assert.ok(pedido <= 30, donde);
    const vale = txt => (txt.includes('m.c.d.') ? elMcd(a, b) : txt.includes('m.c.m.') ? elMcm(a, b) : txt.includes('+') ? a + b : a * b);
    assert.equal(item.opciones.length, 4, donde);
    assert.equal(vale(es(buenaDe(item).texto)), pedido, donde);
    assert.ok(es(buenaDe(item).texto).includes(c[1]), donde);
    assert.ok(en(buenaDe(item).texto).includes(c[1] === 'm.c.d.' ? 'GCD' : 'LCM'), donde);
    for (const o of falsasDe(item)) assert.notEqual(vale(es(o.texto)), pedido, `${donde} — ${es(o.texto)}`);
  });
  assert.equal(vistos.size, DECIDIR.length);
});

test('divisor, múltiplo y divisible: cada frase, por la división, en los dos idiomas', () => {
  const cierta = frase => {
    const [x, y] = nums(frase);
    if (/ es divisor de | is a divisor of /.test(frase)) return y % x === 0;
    assert.match(frase, / es múltiplo de | is a multiple of | es divisible entre | is divisible by /);
    return x % y === 0;
  };
  const buenas = new Set();
  recorre('u2-divisor-o-multiplo', (item, donde) => {
    const [n, d, k] = nums(es(item.enunciado));
    assert.ok(n === d * k && n <= 72 && d !== n, donde);
    for (const o of item.opciones) for (const t of [es(o.texto), en(o.texto)]) assert.equal(cierta(t), o.correcta, `${donde} — ${t}`);
    buenas.add(es(buenaDe(item).texto).replace(/\d+/g, ''));
  });
  assert.equal(buenas.size, 3, 'la buena puede ser de las tres relaciones');
});

test('el 1, el 0 y uno mismo: la verdad de cada frase', () => {
  let verdaderas = 0;
  const vistas = new Set();
  recorre('u2-uno-y-cero', (item, donde) => {
    const t = es(item.enunciado), [x, y] = nums(t);
    const verdad = t.includes('mayor múltiplo') ? false : t.includes('múltiplo de') ? x % y === 0 : x !== 0 && y % x === 0;
    if (!t.includes('mayor múltiplo')) assert.ok(y !== 0, `nunca «múltiplo de 0»: ${donde}`);
    assert.equal(es(buenaDe(item).texto), verdad ? 'Verdadero' : 'Falso', donde);
    assert.ok(es(item.solucion).startsWith(verdad ? 'Verdadero:' : 'Falso:') && en(item.solucion).startsWith(verdad ? 'True:' : 'False:'), donde);
    verdaderas += verdad;
    vistas.add(item.opciones.find(o => !o.correcta).error);
  });
  assert.ok(verdaderas > SEMILLAS * 0.4 && verdaderas < SEMILLAS * 0.6, `${verdaderas} verdaderas`);
  assert.equal(vistas.size, 8);
});

test('cuántos divisores: contados de uno en uno, seis como mucho', () => {
  recorre('u2-cuantos-divisores', (item, donde) => {
    const [n] = nums(es(item.enunciado));
    assert.equal(item.respuesta, divisoresDe(n).length, donde);
    assert.ok(item.respuesta <= 6 && n <= 28, donde);
  });
});

test('criterios del 3 y del 9: dividiendo de verdad', () => {
  let acabaIgual = 0;
  recorre('u2-criterio-3-9', (item, donde) => {
    const [d] = nums(es(item.enunciado));
    assert.ok([3, 9].includes(d) && item.opciones.length === 4, donde);
    for (const o of item.opciones) {
      const v = Number(es(o.texto));
      assert.equal(v % d === 0, o.correcta, `${donde} — ${v}`);
      if (o.error === 'criterio-del-3-por-el-9') assert.ok(v % 3 === 0, donde);
      if (o.error === 'mira-la-ultima-cifra') assert.ok((v % 10) % d === 0, donde);
    }
    if ((Number(es(buenaDe(item).texto)) % 10) % d === 0) acabaIgual++;
  });
  assert.ok(acabaIgual > SEMILLAS * 0.05 && acabaIgual < SEMILLAS * 0.5, 'la buena también acaba a veces en 3, 6 o 9');
});

test('factorización en primos: la buena vale n y todo es primo; las falsas, o no valen n o tienen un compuesto', () => {
  recorre('u2-factorizacion-sin-terminar', (item, donde) => {
    const [n] = nums(es(item.enunciado));
    assert.ok(n <= 100, donde);
    const buena = leer(es(buenaDe(item).texto));
    assert.ok(factorizado(buena) && valor(buena) === n, donde);
    for (const o of falsasDe(item)) {
      const f = leer(es(o.texto));
      if (o.error === 'factorizacion-sin-terminar') assert.ok(valor(f) === n && f.some(([p]) => !primo(p)), `${donde} — ${es(o.texto)}`);
      else assert.ok(o.error === 'falta-un-primo' && valor(f) !== n && f.every(([p]) => primo(p)), `${donde} — ${es(o.texto)}`);
      // El compuesto que señala el porqué está de verdad en la opción, y su descomposición es buena.
      const m = es(o.porque).match(/: (\d+) no es primo, (\d+) = (\d+) · (\d+)\./);
      if (m) assert.ok(f.some(([p]) => p === Number(m[1])) && Number(m[3]) * Number(m[4]) === Number(m[1]), donde);
    }
  });
});

test('m.c.d. y m.c.m. con las factorizaciones dadas: por valor', () => {
  recorre('u2-con-factorizaciones', (item, donde) => {
    const [a, b] = nums(es(item.enunciado));
    const [, izq, der] = es(item.cuenta).match(/^\d+ = (.*) y \d+ = (.*)$/);
    for (const [n, t] of [[a, izq], [b, der]]) assert.ok(factorizado(leer(t)) && valor(leer(t)) === n, donde);
    const bueno = es(item.enunciado).includes('m.c.d.') ? elMcd(a, b) : elMcm(a, b);
    assert.equal(valor(leer(es(buenaDe(item).texto))), bueno, donde);
    assert.equal(item.opciones.length, 4, donde);
    for (const o of falsasDe(item)) assert.notEqual(valor(leer(es(o.texto))), bueno, `${donde} — ${es(o.texto)}`);
  });
});

test('la buena no se adivina por ser la mayor o la menor', () => {
  for (const id of ['u2-mcd-dos-numeros', 'u2-coincidencia', 'u2-cual-es-compuesto', 'u2-cual-es-primo', 'u2-criterio-3-9']) {
    let mayor = 0, menor = 0;
    recorre(id, item => {
      const v = nums(es(buenaDe(item).texto))[0], todos = item.opciones.map(o => nums(es(o.texto))[0]);
      if (v === Math.max(...todos)) mayor++;
      if (v === Math.min(...todos)) menor++;
    });
    assert.ok(mayor < SEMILLAS * 0.6 && menor < SEMILLAS * 0.6, `${id}: la mayor en ${mayor} y la menor en ${menor} de ${SEMILLAS}`);
  }
});

test('singular y plural: nunca «1 grupos», ni «Sobra» con varios', () => {
  for (const p of PREGUNTAS) {
    recorre(p.id, (item, donde) => {
      for (const t of [item.enunciado, item.solucion, ...(item.opciones ?? []).flatMap(o => [o.texto, o.porque ?? ''])]) {
        assert.doesNotMatch(es(t), /(^|[^\d·:=] ?)\b1 (trozos|fotos|bolsas|cajas|cestas|filas|divisores|minutos|segundos|días)\b/, donde);
        assert.doesNotMatch(en(t), /(^|[^\d·:=] ?)\b1 (pieces|photos|bags|boxes|baskets|rows|divisors|minutes|seconds|days)\b/, donde);
        assert.doesNotMatch(es(t), /(Sobra|Falta) el \d+ y /, donde);
      }
    });
  }
});
