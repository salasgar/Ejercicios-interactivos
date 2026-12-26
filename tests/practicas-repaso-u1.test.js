// «Repaso de todo», banco de la unidad 1: por fuerza bruta, que la respuesta buena es la buena y que cada
// falsa es falsa POR VALOR. Los valores se recalculan aparte, con un evaluador propio que lee el texto que
// ve el alumno, y los problemas, con los números de su enunciado. También, que las igualdades de las
// soluciones y de los «porque» son ciertas y que los números de los contextos son creíbles.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS } from '../practicas/repaso/banco/u1.js';

const SEMILLAS = 1500;
const IDIOMAS = ['es', 'en'];

/** El texto en una línea que entiende `evaluar`: la raya de fracción pasa a (arriba) : (abajo). */
const texto = (t, idioma = 'es') => plano(String(enIdioma(t, idioma))
  .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1) : ($2)'));

/** Evaluador de una expresión: + − · : ÷ ^ √ y paréntesis, con la jerarquía. */
function evaluar(cadena) {
  const f = cadena.match(/\d+|[+−·:÷^√()]/g);
  assert.equal(f?.join(''), cadena.replace(/\s/g, ''), `no se entiende «${cadena}»`);
  let i = 0;
  const atomo = () => {
    const t = f[i++];
    if (t === '(') { const v = suma(); assert.equal(f[i++], ')'); return v; }
    if (t === '√') return Math.sqrt(atomo());
    assert.match(t ?? 'fin', /^\d+$/, cadena);
    return Number(t);
  };
  const potencia = () => { const b = atomo(); return f[i] === '^' ? (i++, b ** atomo()) : b; };
  const producto = () => { let v = potencia(); while ('·:÷'.includes(f[i] ?? 'x')) { const op = f[i++]; const w = potencia(); v = op === '·' ? v * w : v / w; } return v; };
  function suma() { let v = producto(); while ('+−'.includes(f[i] ?? 'x')) v = f[i++] === '+' ? v + producto() : v - producto(); return v; }
  const v = suma();
  assert.equal(i, f.length, cadena);
  return v;
}

const iguales = (a, b) => Math.abs(a - b) < 1e-9;
const numeros = t => (t.match(/\d+/g) ?? []).map(Number);
const buenaDe = item => item.opciones.find(o => o.correcta);
const falsasDe = item => item.opciones.filter(o => !o.correcta);

function recorrer(id, comprobar) {
  const p = PREGUNTAS.find(x => x.id === id);
  assert.ok(p, id);
  for (let s = 1; s <= SEMILLAS; s++) {
    const item = p.generar(crearRng(s));
    comprobar(item, `${id} (${s}): ${texto(item.enunciado)} ${texto(item.cuenta ?? '')}`);
  }
}

/** La buena vale `valor` y ninguna falsa lo vale, en los dos idiomas. */
function porValor(item, valor, donde, leer = t => evaluar(t)) {
  assert.ok(Number.isInteger(valor) && valor >= 0 && valor < 1000, `${donde}: ${valor}`);
  for (const idioma of IDIOMAS) {
    assert.ok(iguales(leer(texto(buenaDe(item).texto, idioma)), valor), `la buena: ${donde}`);
    for (const f of falsasDe(item)) assert.ok(!iguales(leer(texto(f.texto, idioma)), valor), `${texto(f.texto, idioma)} también vale: ${donde}`);
  }
}

test('el evaluador respeta la jerarquía', () => {
  for (const [c, v] of [['2 + 3 · 4', 14], ['2 · 3^2', 18], ['(2 + 3)^2', 25], ['12 : 3 · 2', 8], ['10 − 4 + 3', 9], ['√16 + 9', 13], ['(4 + 6) : (2)', 5], ['7^0', 1]]) assert.equal(evaluar(c), v, c);
});

for (const id of ['u1-exponente-cero-y-uno', 'u1-exponente-solo-su-base', 'u1-cuadrado-de-suma', 'u1-raya-agrupa']) {
  test(`${id}: la buena vale lo que la cuenta y las falsas no`, () => recorrer(id, (item, donde) => {
    // Sin cuenta, la pregunta es «¿Cuál de estas potencias vale 1?»: el valor está en el enunciado.
    const valor = item.cuenta === undefined ? numeros(texto(item.enunciado))[0] : evaluar(texto(item.cuenta));
    porValor(item, valor, donde);
  }));
}

for (const id of ['u1-jerarquia', 'u1-raiz-cuadrada']) {
  test(`${id}: la respuesta es el valor de la cuenta`, () => recorrer(id, (item, donde) => {
    for (const idioma of IDIOMAS) assert.equal(evaluar(texto(item.cuenta, idioma)), item.respuesta, donde);
    assert.ok(item.respuesta >= 0 && item.respuesta <= 60, donde);
  }));
}

test('u1-misma-base: la potencia buena vale lo mismo y las falsas no', () => recorrer('u1-misma-base', (item, donde) => {
  const exacto = c => { const [b, e] = numeros(c); return BigInt(b) ** BigInt(e); };
  const [a, m, , n] = numeros(texto(item.cuenta));
  const valor = texto(item.cuenta).includes('·') ? BigInt(a) ** BigInt(m) * BigInt(a) ** BigInt(n) : BigInt(a) ** BigInt(m) / BigInt(a) ** BigInt(n);
  assert.equal(exacto(texto(buenaDe(item).texto)), valor, donde);
  for (const f of falsasDe(item)) assert.notEqual(exacto(texto(f.texto)), valor, `${texto(f.texto)}: ${donde}`);
}));

test('u1-igualdad-falsa: la elegida es falsa y las otras tres, verdaderas', () => recorrer('u1-igualdad-falsa', (item, donde) => {
  for (const idioma of IDIOMAS) for (const o of item.opciones) {
    const [izq, der] = texto(o.texto, idioma).split(' = ').map(evaluar);
    assert.equal(iguales(izq, der), !o.correcta, `${texto(o.texto, idioma)}: ${donde}`);
    assert.ok(izq >= 0 && Number.isInteger(izq), donde);
  }
}));

test('u1-square-o-square-root: la relación se cumple solo con la buena', () => recorrer('u1-square-o-square-root', (item, donde) => {
  const [x, y] = numeros(item.cuenta);
  if (item.cuenta.includes('…')) {
    // «x is the … of y».
    const cumple = { square: x === y * y, 'square root': x * x === y, double: x === 2 * y, half: 2 * x === y, cube: x === y ** 3 };
    for (const o of item.opciones) assert.equal(cumple[o.texto], o.correcta, `${o.texto}: ${donde}`);
    return;
  }
  porValor(item, item.cuenta.includes('square root') ? Math.sqrt(x) : x * x, donde);
}));

test('u1-raiz-entre-dos: la raíz está solo en el intervalo bueno', () => recorrer('u1-raiz-entre-dos', (item, donde) => {
  const [n] = numeros(texto(item.enunciado));
  assert.ok(!Number.isInteger(Math.sqrt(n)) && n < 100, donde);
  for (const o of item.opciones) {
    const [a, b] = numeros(texto(o.texto));
    assert.equal(a * a < n && n < b * b, o.correcta, `${texto(o.texto)}: ${donde}`);
  }
}));

test('u1-resto-menor-que-divisor: solo la buena es una división bien hecha', () => recorrer('u1-resto-menor-que-divisor', (item, donde) => {
  const [D, d] = numeros(texto(item.cuenta));
  for (const o of item.opciones) {
    const [q, r] = numeros(texto(o.texto));
    assert.equal(d * q + r === D && r < d, o.correcta, `${texto(o.texto)}: ${donde}`);
  }
  assert.ok(D <= 90 && d <= 9, donde);
}));

test('u1-estimar-suma: la buena redondea los dos sumandos; ninguna falsa da lo mismo', () => recorrer('u1-estimar-suma', (item, donde) => {
  const [a, b] = numeros(item.cuenta);
  const orden = texto(item.enunciado).includes('centena') ? 100 : 10;
  assert.equal(orden === 100, item.enunciado.en.includes('nearest hundred'), donde);
  const redondeo = n => Math.floor((n + orden / 2) / orden) * orden;
  porValor(item, redondeo(a) + redondeo(b), donde);
}));

// --- Problemas ----------------------------------------------------------------

test('u1-resto-en-un-problema: el resto se interpreta bien, con números creíbles', () => {
  // Por contexto: [palabra del enunciado, qué pide, tamaños posibles, cuántas cosas como mucho].
  const CONTEXTOS = [
    ['huevos', 'hacen falta', [6], 60], ['comida', 'hacen falta', [4, 6, 8], 70], ['lago', 'hacen falta', [4, 5, 6, 8], 50],
    ['campamento', 'hacen falta', [3, 4, 5], 45], ['fotos', 'hacen falta', [4, 6, 8], 75],
    ['pegatinas', 'completas', [5, 6, 7, 8, 9], 85], ['galletas', 'completas', [4, 5, 6, 8], 75], ['cromos', 'sobran', [4, 5, 6, 7, 8, 9], 85],
  ];
  const vistos = new Set();
  recorrer('u1-resto-en-un-problema', (item, donde) => {
    const t = texto(item.enunciado);
    const [nombre, pide, tamanos, max] = CONTEXTOS.find(c => t.includes(c[0]));
    vistos.add(nombre);
    const [D, d] = numeros(t);
    assert.deepEqual(numeros(texto(item.enunciado, 'en')).slice(0, 2), [D, d], `mismos números en inglés: ${donde}`);
    assert.ok(tamanos.includes(d) && D <= max && D > 2 * d, donde);
    assert.ok(D % d >= 2, `el resto se lee en plural: ${donde}`);
    let llenas = 0;
    let quedan = D;
    while (quedan >= d) { quedan -= d; llenas++; }
    porValor(item, { 'hacen falta': llenas + 1, completas: llenas, sobran: quedan }[pide], donde);
  });
  assert.equal(vistos.size, CONTEXTOS.length);
});

test('u1-cuenta-del-problema: solo la buena da el resultado, con precios creíbles', () => recorrer('u1-cuenta-del-problema', (item, donde) => {
  const t = texto(item.enunciado);
  const ns = numeros(t);
  assert.deepEqual(numeros(texto(item.enunciado, 'en')), ns, donde);
  const entre = (x, a, b) => assert.ok(x >= a && x <= b, `${x}: ${donde}`);
  let valor;
  if (t.startsWith('Tienes')) {
    const [dinero, n, p] = ns;
    valor = dinero;
    for (let i = 0; i < n; i++) valor -= p;
    assert.ok(valor > 0 && [20, 50].includes(dinero), donde);
    entre(n, 3, 6);
    entre(p, ...(t.includes('cine') ? [6, 8] : t.includes('bocadillos') ? [3, 5] : [2, 4]));
  } else if (t.startsWith('Compras')) {
    const [n, p, m, q] = ns;
    valor = 0;
    for (let i = 0; i < n; i++) valor += p;
    for (let i = 0; i < m; i++) valor += q;
    entre(n, 2, 5); entre(m, 2, 6); entre(p, 3, 5); entre(q, 2, 2);
  } else {
    const [n, p, q] = ns;
    valor = 0;
    for (let i = 0; i < n; i++) valor += p + q;
    entre(n, 3, 6);
    entre(p, ...(t.includes('cine') ? [6, 8] : [5, 9]));
    entre(q, ...(t.includes('cine') ? [3, 5] : [3, 6]));
  }
  porValor(item, valor, donde);
  for (const o of item.opciones) assert.ok(evaluar(texto(o.texto)) >= 0, `ninguna cuenta da negativo: ${donde}`);
}));

// --- Lo que se explica ----------------------------------------------------------

test('las igualdades numéricas de las soluciones y de los «porque» son ciertas', () => {
  let vistas = 0;
  for (const p of PREGUNTAS) for (let s = 1; s <= 400; s++) {
    const item = p.generar(crearRng(s));
    const textos = [item.solucion, ...(item.opciones ?? []).filter(o => !o.correcta).map(o => o.porque)];
    for (const t of textos) for (const idioma of IDIOMAS) {
      // El «:» de puntuación va pegado a lo de antes; el de dividir, entre espacios.
      const frase = texto(t, idioma).replace(/ €|€/g, '').replace(/(\S): /g, '$1; ');
      for (const cadena of frase.match(/[\d(√][\d\s+−·:÷^√()]*(?: = [\d(√][\d\s+−·:÷^√()]*)+/g) ?? []) {
        const valores = cadena.trim().split(' = ').map(evaluar);
        vistas++;
        assert.ok(valores.every(v => iguales(v, valores[0])), `${p.id} (${s}, ${idioma}): «${cadena}» en «${frase}»`);
      }
    }
  }
  assert.ok(vistas > 5000, `solo ${vistas} igualdades`);
});

test('la respuesta buena no se reconoce por su tamaño: ni siempre la mayor ni siempre la menor', () => {
  for (const p of PREGUNTAS) {
    let mayor = 0;
    let menor = 0;
    let total = 0;
    for (let s = 1; s <= 1000; s++) {
      const item = p.generar(crearRng(s));
      if (item.tipo !== 'elegir') continue;
      total++;
      if (!item.opciones.every(o => /^\d+$/.test(texto(o.texto)))) continue;
      const v = item.opciones.map(o => Number(texto(o.texto)));
      const b = Number(texto(buenaDe(item).texto));
      if (b === Math.max(...v)) mayor++;
      if (b === Math.min(...v)) menor++;
    }
    assert.ok(mayor <= 0.6 * total && menor <= 0.6 * total, `${p.id}: la mayor, ${mayor}; la menor, ${menor}, de ${total}`);
  }
});
