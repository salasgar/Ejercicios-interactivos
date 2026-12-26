// Práctica «Repaso de todo» (2026-12-26): las preguntas de la unidad 4 (Fracciones). Puro. El contrato
// está en `../comun.js`; lo recalcula aparte `tests/practicas-repaso-u4.test.js`.
//
// Todo se hace de cabeza: denominadores hasta 12 y resultados que salen ya irreducibles (así, ninguna
// pregunta tiene dos respuestas). Las falsas salen de los errores típicos de `_comun/fracciones.js` y se
// comparan POR VALOR; la única excepción es `u4-irreducible`, que pide justo esa forma. Sin decimales, sin
// números mixtos y sin negativas. Los casos de las hojas y de los exámenes no salen: se quitan con las
// mismas listas de huellas que usan las prácticas de la unidad.

import { par, pregunta, preguntaNumero } from '../comun.js';
import { fraccion, htmlFraccion, htmlCuenta, htmlRaya, comparar, comunDenominador, evaluar, ERRORES_TIPICOS } from '../../_comun/fracciones.js';
import { mcd, mcm } from '../../_comun/aritmetica.js';
import { esReservadoMismo, esReservadoPasos, esReservadoNaturales, esCasoExamenNaturales, esReservadoQueda, esCasoExamenQueda } from '../../suma-resta/logica.js';
import { huella, huellaMultiplica, huellaDivide, HUELLAS_EXAMEN_MULTIPLICA, HUELLAS_EXAMEN_DIVIDE, PAREJAS_HOJA_MULTIPLICA, PAREJAS_HOJA_DIVIDE } from '../../multiplica-divide/logica.js';
import { esParejaReservada } from '../../compara/logica.js';
import { esTerminoReservado } from '../../equivalentes/logica.js';
import { RESERVADOS as RESERVADOS_DE, esCasoExamenCalculo, esCasoExamenProblema, esReservadoProblema } from '../../fraccion-de/logica.js';
import { esCasoReservado } from '../../combinadas-fracciones/logica.js';

// ─── Ayudas ────────────────────────────────────────────────────────────────────

const F = fraccion;
const H = htmlFraccion;
const C = (...partes) => htmlCuenta(partes);
const nd = f => ({ n: f.num, d: f.den });
const irreducible = f => mcd(f.num, f.den) === 1;
/** Lista de los números de a a b. */
const de = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** Las fracciones irreducibles menores que 1 con esos denominadores. */
const propias = dens => dens.flatMap(d => de(1, d - 1).filter(n => mcd(n, d) === 1).map(n => F(n, d)));
const parejas = (xs, ys = xs) => xs.flatMap(a => ys.map(b => [a, b]));

/**
 * Las falsas que sirven, comparadas por valor: `candidatos` = [[valor o null, error, porque], …]. Se quitan
 * las que no existen, las que valen lo mismo que la buena y las que repiten el valor de otra (queda la primera).
 */
function porValor(buena, candidatos, pintar = H) {
  const vistos = new Set([buena.clave()]);
  const salida = [];
  for (const [valor, error, porque] of candidatos) {
    if (!valor || valor.num <= 0 || vistos.has(valor.clave())) continue;
    vistos.add(valor.clave());
    salida.push({ texto: pintar(valor), error, porque });
  }
  return salida;
}
const tipico = (id, ...args) => ERRORES_TIPICOS[id].fn(...args);

// Cuentas de las hojas y de los exámenes que las listas de las prácticas no cubren, por su huella (nunca en claro: el
// repositorio es público). En una suma o un producto, el orden no importa.
const HUELLAS_PAPEL = new Set([
  '10t58ex', '11ntow8', '12r70kl', '18llxjs', '19e2n3o', '19zqo0s', '1ae00sz', '1c6z5pp', '1d5w1qp', '1dfzt2o', '1e4ojks',
  '1f9l4hr', '1fspb8l', '1h576lb', '1hxnbtx', '1i0paac', '1i7mxiw', '1i9q6rw', '1kcageh', '1n3858a', '1ntetl7', '1ozkqyk',
  '1pgpmfx', '1s4q571', '1sis3yp', '1sr5sfl', '1t6ur9j', '1u4vbwl', '1uo1kui', '1utljx2', '1vyn24', '1w1719h', '1w3eser',
  '1x18kuz', '1yf6lbu', '2n9c0l', '3qxdh8', '3xcn0a', '60ih99', '6jd5hg', '84pxl1', '95y9x1', '9j76ta', 'c1b2m0', 'c48nx7',
  'd12vay', 'df932v', 'k2glzq', 'k39uu1', 'madfji', 'nt8cup', 'o3gcc6', 'plig2l', 'v105eh', 'wxrskr', 'zkpo1f',
]);
const texto = f => (f.den === 1 ? `${f.num}` : `${f.num}/${f.den}`);
const libre = (a, op, b) => !HUELLAS_PAPEL.has(huella('+·'.includes(op) ? `${op}|${[texto(a), texto(b)].sort().join('|')}` : `${texto(a)} ${op} ${texto(b)}`));

const RESULTADO = par('¿Cuál es el resultado?', 'What is the result?');

// ─── Suma y resta ──────────────────────────────────────────────────────────────

/** Qué numeradores había que cambiar al poner el denominador común (el de 5/12 con 12 no cambia). */
function numeradoresQueCambian(a, b) {
  const { fracciones: [x, y] } = comunDenominador(a, b);
  const pares = [[a, x], [b, y]].filter(([f, g]) => f.den !== g.den).map(([f, g]) => C(f, '=', g));
  return pares.length === 1
    ? par(`falta cambiar el numerador: ${pares[0]}`, `you still have to change the numerator: ${pares[0]}`)
    : par(`falta cambiar los numeradores: ${pares.join(' y ')}`, `you still have to change the numerators: ${pares.join(' and ')}`);
}

function falsasSuma(a, b, s) {
  const { mcm: m, fracciones: [x, y] } = comunDenominador(a, b), cambios = numeradoresQueCambian(a, b);
  return porValor(s, [
    [tipico('suma-arriba-y-abajo', a, b), 'suma-arriba-y-abajo', par(
      `Has sumado también los denominadores (${a.den} + ${b.den} = ${a.den + b.den}). No se suman: hace falta un denominador común, ${m}.`,
      `You added the denominators too (${a.den} + ${b.den} = ${a.den + b.den}). You do not add them: you need a common denominator, ${m}.`)],
    [F(a.num + b.num, m), 'suma-solo-cambia-denominador', par(
      `Has puesto ${m} abajo, pero ${cambios.es}.`,
      `You wrote ${m} at the bottom, but ${cambios.en}.`)],
    [F(a.num + b.num, a.den * b.den), 'suma-multiplicando-denominadores', par(
      `Has sumado los numeradores y multiplicado los denominadores (${a.den} · ${b.den}). Primero, las dos con denominador ${m}: ${x.num} + ${y.num} = ${x.num + y.num}.`,
      `You added the numerators and multiplied the denominators (${a.den} · ${b.den}). First, write both with denominator ${m}: ${x.num} + ${y.num} = ${x.num + y.num}.`)],
    [tipico('en-cruz-al-sumar', a, b), 'en-cruz-al-sumar', par(
      `Has multiplicado en cruz (${a.num} · ${b.den} y ${a.den} · ${b.num}), pero eso es para dividir. Para sumar, denominador común.`,
      `You cross-multiplied (${a.num} · ${b.den} and ${a.den} · ${b.num}), but that is for dividing. To add, use a common denominator.`)],
  ]);
}

function falsasResta(a, b, r) {
  const { mcm: m, fracciones: [x, y] } = comunDenominador(a, b), cambios = numeradoresQueCambian(a, b);
  return porValor(r, [
    [a.den > b.den ? F(a.num - b.num, a.den - b.den) : null, 'resta-arriba-y-abajo', par(
      `Has restado también los denominadores (${a.den} − ${b.den} = ${a.den - b.den}). No se restan: hace falta un denominador común, ${m}.`,
      `You subtracted the denominators too (${a.den} − ${b.den} = ${a.den - b.den}). You do not subtract them: you need a common denominator, ${m}.`)],
    [F(a.num - b.num, m), 'suma-solo-cambia-denominador', par(
      `Has puesto ${m} abajo, pero ${cambios.es}.`,
      `You wrote ${m} at the bottom, but ${cambios.en}.`)],
    [F(a.num - b.num, a.den * b.den), 'resta-arriba-multiplica-abajo', par(
      `Has restado los numeradores y multiplicado los denominadores (${a.den} · ${b.den}). Primero, las dos con denominador ${m}: ${x.num} − ${y.num} = ${x.num - y.num}.`,
      `You subtracted the numerators and multiplied the denominators (${a.den} · ${b.den}). First, write both with denominator ${m}: ${x.num} − ${y.num} = ${x.num - y.num}.`)],
    [F(x.num + y.num, m), 'suma-en-vez-de-restar', par(
      `Has sumado: ${x.num} + ${y.num} = ${x.num + y.num}. Aquí hay que restar: ${x.num} − ${y.num} = ${x.num - y.num}.`,
      `You added: ${x.num} + ${y.num} = ${x.num + y.num}. Here you have to subtract: ${x.num} − ${y.num} = ${x.num - y.num}.`)],
  ]);
}

const PROPIAS_SUMA = propias([2, 3, 4, 5, 6, 8, 9, 10, 12]);
const DISTINTO = parejas(PROPIAS_SUMA).filter(([a, b]) => a.den !== b.den && mcm(a.den, b.den) <= 12);
const SUMAS = DISTINTO.filter(([a, b]) => libre(a, '+', b) && irreducible(a.sumar(b)) && !esReservadoPasos({ fracs: [nd(a), nd(b)], ops: ['+'] })
  && falsasSuma(a, b, a.sumar(b)).length >= 2);
const RESTAS = DISTINTO.filter(([a, b]) => libre(a, '−', b) && comparar(a, b) > 0 && irreducible(a.restar(b)) && !esReservadoPasos({ fracs: [nd(a), nd(b)], ops: ['-'] })
  && falsasResta(a, b, a.restar(b)).length >= 3);

const distintoDenominador = {
  id: 'u4-suma-distinto-denominador', destreza: 'U4-2C-02', peso: 3,
  generar(rng) {
    const suma = rng.azar() < 0.65;
    const [a, b] = rng.elegir(suma ? SUMAS : RESTAS);
    const r = suma ? a.sumar(b) : a.restar(b);
    const { mcm: m, fracciones: [x, y] } = comunDenominador(a, b);
    const op = suma ? '+' : '-';
    return pregunta(rng, {
      enunciado: RESULTADO, cuenta: C(a, op, b), buena: H(r),
      falsas: suma ? falsasSuma(a, b, r) : falsasResta(a, b, r),
      solucion: par(
        `Primero, el mismo denominador, ${m}; después se ${suma ? 'suman' : 'restan'} solo los numeradores: ${C(a, op, b, '=', x, op, y, '=', r)}.`,
        `First, the same denominator, ${m}; then ${suma ? 'add' : 'subtract'} only the numerators: ${C(a, op, b, '=', x, op, y, '=', r)}.`),
    });
  },
};

// ─── ¿Suma o producto? El mismo denominador ────────────────────────────────────

function mismoDen(a, b, suma) {
  const d = a.den, buena = suma ? a.sumar(b) : a.multiplicar(b);
  const doble = [F(a.num + b.num, 2 * d), 'suma-arriba-y-abajo', par(
    `Has sumado también los denominadores (${d} + ${d} = ${2 * d}). Los denominadores no se suman: se deja el ${d}.`,
    `You added the denominators too (${d} + ${d} = ${2 * d}). You do not add the denominators: keep the ${d}.`)];
  const falsas = porValor(buena, suma ? [
    doble,
    [F(a.num * b.num, d * d), 'multiplica-en-vez-de-sumar', par(
      `Has multiplicado (${a.num} · ${b.num} y ${d} · ${d}), pero la cuenta es una suma: ${a.num} + ${b.num} = ${a.num + b.num}, y abajo sigue el ${d}.`,
      `You multiplied (${a.num} · ${b.num} and ${d} · ${d}), but this is an addition: ${a.num} + ${b.num} = ${a.num + b.num}, and the ${d} stays at the bottom.`)],
    [F(a.num + b.num, d * d), 'suma-multiplicando-denominadores', par(
      `Has multiplicado los denominadores (${d} · ${d} = ${d * d}). Eso es para multiplicar; en una suma se deja el ${d}.`,
      `You multiplied the denominators (${d} · ${d} = ${d * d}). That is for multiplying; in an addition you keep the ${d}.`)],
    [F(a.num * b.num, d), 'multiplica-los-numeradores', par(
      `El ${d} está bien, pero arriba has multiplicado (${a.num} · ${b.num}). En una suma, los numeradores se suman: ${a.num} + ${b.num} = ${a.num + b.num}.`,
      `The ${d} is right, but at the top you multiplied (${a.num} · ${b.num}). In an addition, you add the numerators: ${a.num} + ${b.num} = ${a.num + b.num}.`)],
  ] : [
    [F(a.num * b.num, d), 'producto-denominador-comun', par(
      `Has dejado el ${d} abajo, como en una suma. Al multiplicar, también se multiplican los denominadores: ${d} · ${d} = ${d * d}.`,
      `You kept the ${d} at the bottom, as in an addition. When you multiply, you multiply the denominators too: ${d} · ${d} = ${d * d}.`)],
    [F(a.num + b.num, d), 'suma-en-vez-de-multiplicar', par(
      `Has sumado (${a.num} + ${b.num} = ${a.num + b.num}), pero la cuenta es un producto: ${a.num} · ${b.num} = ${a.num * b.num} y ${d} · ${d} = ${d * d}.`,
      `You added (${a.num} + ${b.num} = ${a.num + b.num}), but this is a multiplication: ${a.num} · ${b.num} = ${a.num * b.num} and ${d} · ${d} = ${d * d}.`)],
    [F(a.num * b.num, 2 * d), 'multiplica-sumando-denominadores', par(
      `Abajo has sumado (${d} + ${d} = ${2 * d}). Los denominadores también se multiplican: ${d} · ${d} = ${d * d}.`,
      `At the bottom you added (${d} + ${d} = ${2 * d}). The denominators are multiplied too: ${d} · ${d} = ${d * d}.`)],
  ]);
  return { buena, falsas };
}

const productoReservado = (a, b) => {
  const p = [a.num, a.den], q = [b.num, b.den];
  const es = (x, y) => Math.abs(x[0]) === Math.abs(y[0]) && x[1] === y[1];
  return HUELLAS_EXAMEN_MULTIPLICA.has(huellaMultiplica(p, q))
    || PAREJAS_HOJA_MULTIPLICA.some(([x, y]) => (es(p, x) && es(q, y)) || (es(p, y) && es(q, x)));
};
const MISMO = de(3, 10).flatMap(d => parejas(propias([d])));
const MISMO_SUMA = MISMO.filter(([a, b]) => libre(a, '+', b) && a.num + b.num < a.den && irreducible(a.sumar(b)) && !esReservadoMismo({ a: nd(a), b: nd(b), op: '+' })
  && mismoDen(a, b, true).falsas.length >= 3);
const MISMO_PRODUCTO = MISMO.filter(([a, b]) => libre(a, '·', b) && irreducible(a.multiplicar(b)) && !productoReservado(a, b)
  && mismoDen(a, b, false).falsas.length === 3);

const sumaOProducto = {
  id: 'u4-mismo-denominador-suma-o-producto', destreza: 'U4-3C-09', peso: 3,
  generar(rng) {
    const suma = rng.azar() < 0.5;
    const [a, b] = rng.elegir(suma ? MISMO_SUMA : MISMO_PRODUCTO);
    const { buena, falsas } = mismoDen(a, b, suma);
    const d = a.den;
    return pregunta(rng, {
      enunciado: RESULTADO, cuenta: C(a, suma ? '+' : '·', b), buena: H(buena), falsas,
      solucion: suma ? par(
        `Es una suma con el mismo denominador: se suman los numeradores y se deja el ${d}. ${C(a, '+', b, '=', buena)}.`,
        `It is an addition with the same denominator: add the numerators and keep the ${d}. ${C(a, '+', b, '=', buena)}.`) : par(
        `Es un producto: arriba por arriba (${a.num} · ${b.num} = ${a.num * b.num}) y abajo por abajo (${d} · ${d} = ${d * d}). ${C(a, '·', b, '=', buena)}.`,
        `It is a multiplication: top by top (${a.num} · ${b.num} = ${a.num * b.num}) and bottom by bottom (${d} · ${d} = ${d * d}). ${C(a, '·', b, '=', buena)}.`),
    });
  },
};

// ─── Un natural y una fracción ─────────────────────────────────────────────────

function conNatural(n, f, suma) {
  const N = F(n), d = f.den, a = f.num, buena = suma ? N.sumar(f) : N.restar(f);
  const enteros = par(`${n} = ${H(F(n * d, d))}`, `${n} = ${H(F(n * d, d))}`);
  const olvida = x => [F(x), 'olvida-el-denominador', par(
    `${x} es solo el numerador. Falta el denominador, ${d}: el resultado es ${H(F(x, d))}.`,
    `${x} is only the numerator. The denominator, ${d}, is missing: the result is ${H(F(x, d))}.`)];
  const falsas = porValor(buena, suma ? [
    [F(n + a, d), 'natural-al-numerador', par(
      `Has sumado ${n} al numerador. Pero ${n} no ${n === 1 ? `es 1 parte de ${d}` : `son ${n} partes de ${d}`}: ${enteros.es}.`,
      `You added ${n} to the numerator. But ${n} is not ${n === 1 ? `1 part out of ${d}` : `${n} parts out of ${d}`}: ${enteros.en}.`)],
    [F(n + a, d + 1), 'suma-arriba-y-abajo', par(
      `Has escrito ${n} como ${H(F(n, 1), { conUno: true })} y has sumado también los denominadores. Hace falta el mismo denominador: ${enteros.es}.`,
      `You wrote ${n} as ${H(F(n, 1), { conUno: true })} and added the denominators too. You need the same denominator: ${enteros.en}.`)],
    [F(n * a, d), 'multiplica-en-vez-de-sumar', par(
      `Has multiplicado ${n} · ${a}, pero la cuenta es una suma. Como ${enteros.es}, arriba queda ${n * d} + ${a}.`,
      `You multiplied ${n} · ${a}, but this is an addition. Since ${enteros.en}, the top is ${n * d} + ${a}.`)],
    olvida(n * d + a),
  ] : [
    [F(Math.abs(n - a), d), 'natural-al-numerador', par(
      `Has hecho la resta con ${n} y ${a}. Pero ${n} no ${n === 1 ? `es 1 parte de ${d}` : `son ${n} partes de ${d}`}: ${enteros.es}.`,
      `You subtracted using ${n} and ${a}. But ${n} is not ${n === 1 ? `1 part out of ${d}` : `${n} parts out of ${d}`}: ${enteros.en}.`)],
    [n > 1 ? F(d - a, d) : null, 'natural-como-uno', par(
      `Has restado desde 1 (${H(F(d, d))}), pero el número es ${n}: ${enteros.es}.`,
      `You subtracted from 1 (${H(F(d, d))}), but the number is ${n}: ${enteros.en}.`)],
    [N.sumar(f), 'suma-en-vez-de-restar', par(
      `Has sumado: ${n * d} + ${a} = ${n * d + a}. Aquí hay que restar: ${n * d} − ${a} = ${n * d - a}.`,
      `You added: ${n * d} + ${a} = ${n * d + a}. Here you have to subtract: ${n * d} − ${a} = ${n * d - a}.`)],
    [n === 1 ? f : null, 'da-lo-que-se-quita', par(
      `${H(f)} es lo que quitas. Quedan las otras ${d - a} partes de ${d}.`,
      `${H(f)} is what you take away. The other ${d - a} parts out of ${d} are left.`)],
    olvida(n * d - a),
  ]);
  return { buena, falsas };
}

const CON_NATURAL = de(1, 4).flatMap(n => propias(de(3, 9)).flatMap(f => [true, false].map(suma => [n, f, suma])))
  .filter(([n, f, suma]) => {
    const item = { tipo: suma ? 'nat+f' : 'nat-f', nat: n, f: nd(f) };
    // «1 − 5/6» no sale: queda una sola parte y el «Quedan las otras 1 partes» no tendría sentido.
    if (!suma && n === 1 && f.den - f.num === 1) return false;
    return libre(F(n), suma ? '+' : '−', f) && !esReservadoNaturales(item) && !esCasoExamenNaturales(item) && conNatural(n, f, suma).falsas.length >= 3;
  });

const naturalYFraccion = {
  id: 'u4-natural-y-fraccion', destreza: 'U4-2C-03', peso: 2,
  generar(rng) {
    const suma = rng.azar() < 0.5;
    const [n, f] = rng.elegir(CON_NATURAL.filter(x => x[2] === suma));
    const { buena, falsas } = conNatural(n, f, suma);
    const op = suma ? '+' : '-', x = F(n * f.den, f.den);
    return pregunta(rng, {
      enunciado: RESULTADO, cuenta: C(n, op, f), buena: H(buena), falsas,
      solucion: par(
        `El ${n} se escribe con denominador ${f.den}: ${n} · ${f.den} = ${n * f.den}. Así, ${C(n, op, f, '=', x, op, f, '=', buena)}.`,
        `Write ${n} with denominator ${f.den}: ${n} · ${f.den} = ${n * f.den}. So ${C(n, op, f, '=', x, op, f, '=', buena)}.`),
    });
  },
};

// ─── Qué parte queda ───────────────────────────────────────────────────────────

/** Contextos: `dens`, los denominadores creíbles en cada uno. */
export const CONTEXTOS_QUEDA = [
  {
    id: 'pizza', dens: [2, 3, 4, 6, 8],
    es: (a, b) => `De una pizza, tú te comes ${a} y tu hermana, ${b}. ¿Qué parte de la pizza queda?`,
    en: (a, b) => `You eat ${a} of a pizza and your sister eats ${b} of it. What fraction of the pizza is left (queda)?`,
  },
  {
    id: 'libro', dens: [2, 3, 4, 5, 6, 10],
    es: (a, b) => `El sábado lees ${a} de un libro y el domingo, otro ${b} del libro. ¿Qué parte del libro te queda por leer?`,
    en: (a, b) => `On Saturday you read ${a} of a book, and on Sunday another ${b} of the book. What fraction of the book is left (queda) to read?`,
    soloUnitaria: true,
  },
  {
    id: 'camino', dens: [2, 3, 4, 5, 6, 8, 10, 12],
    es: (a, b) => `En una excursión, andas ${a} del camino por la mañana y ${b} del camino por la tarde. ¿Qué parte del camino queda?`,
    en: (a, b) => `On a hike (excursión), you walk ${a} of the way in the morning and ${b} of the way in the afternoon. What fraction of the way is left (queda)?`,
  },
  {
    id: 'huerto', dens: [2, 3, 4, 5, 6, 8, 10],
    es: (a, b) => `En un huerto, ${a} está plantado de tomates y ${b}, de lechugas. El resto está vacío. ¿Qué parte del huerto está vacía?`,
    en: (a, b) => `In a garden, ${a} is planted with tomatoes and ${b} with lettuces. The rest is empty (vacío). What fraction of the garden is empty?`,
  },
];

function falsasQueda(a, b, queda) {
  const s = a.sumar(b), uno = F(1), { fracciones: [x, y] } = comunDenominador(a, b);
  const mal = F(a.num + b.num, a.den + b.den);
  return porValor(queda, [
    [s, 'gastado-como-queda', par(
      `Eso es lo que suman las dos partes: ${C(a, '+', b, '=', s)}. Lo que queda es ${C(1, '-', s)}.`,
      `That is the two parts added together: ${C(a, '+', b, '=', s)}. What is left is ${C(1, '-', s)}.`)],
    [uno.restar(a), 'olvida-la-segunda-parte', par(
      `Solo has quitado ${H(a)}. Falta quitar también ${H(b)}.`,
      `You only took away ${H(a)}. You have to take away ${H(b)} too.`)],
    [uno.restar(b), 'olvida-la-primera-parte', par(
      `Solo has quitado ${H(b)}. Falta quitar también ${H(a)}.`,
      `You only took away ${H(b)}. You have to take away ${H(a)} too.`)],
    [uno.restar(mal), 'suma-arriba-y-abajo', par(
      `Has sumado también los denominadores: ${H(mal)}. Las dos partes juntas son ${C(x, '+', y, '=', s)}.`,
      `You added the denominators too: ${H(mal)}. The two parts together are ${C(x, '+', y, '=', s)}.`)],
    [comparar(a, b) > 0 ? a.restar(b) : b.restar(a), 'resta-las-dos-partes', par(
      `Has restado una parte de la otra. Primero se juntan: ${C(a, '+', b, '=', s)}; después se ve cuánto falta para 1.`,
      `You subtracted one part from the other. First put them together: ${C(a, '+', b, '=', s)}; then see how much is missing to make 1.`)],
  ]);
}

const PARTES_QUEDA = Object.fromEntries(CONTEXTOS_QUEDA.map(c => [c.id, parejas(propias(c.dens)).filter(([a, b]) => {
  const m = mcm(a.den, b.den), s = a.sumar(b);
  if (a.den === b.den || m > 12 || s.num >= s.den || !irreducible(s) || (a.num > 1 && b.num > 1) || (c.soloUnitaria && b.num > 1)) return false;
  const item = { a: nd(a), b: nd(b) };
  return !esReservadoQueda(item) && !esCasoExamenQueda(item) && falsasQueda(a, b, F(1).restar(s)).length >= 3;
})]));

const queQueda = {
  id: 'u4-que-parte-queda', destreza: 'U4-2A-01', peso: 2,
  generar(rng) {
    const c = rng.elegir(CONTEXTOS_QUEDA);
    // La mitad de las veces queda bastante (1/3 o más): si no, la buena sería casi siempre la opción más pequeña.
    const bastante = rng.azar() < 0.5;
    const [a, b] = rng.elegir(PARTES_QUEDA[c.id].filter(([x, y]) => (comparar(x.sumar(y), F(2, 3)) <= 0) === bastante));
    const s = a.sumar(b), queda = F(1).restar(s), { fracciones: [x, y] } = comunDenominador(a, b);
    return pregunta(rng, {
      enunciado: par(c.es(H(a), H(b)), c.en(H(a), H(b))), buena: H(queda), falsas: falsasQueda(a, b, queda),
      solucion: par(
        `Las dos partes juntas: ${C(a, '+', b, '=', x, '+', y, '=', s)}. El total es 1, así que queda ${C(1, '-', s, '=', queda)}.`,
        `The two parts together: ${C(a, '+', b, '=', x, '+', y, '=', s)}. The whole is 1, so what is left is ${C(1, '-', s, '=', queda)}.`),
    });
  },
};

// ─── Comparar ──────────────────────────────────────────────────────────────────

const IGUALES = par('Son iguales', 'They are equal');
const MAYOR = par('¿Qué fracción es mayor?', 'Which fraction is greater (mayor)?');
const MENOR = par('¿Qué fracción es menor?', 'Which fraction is smaller (menor)?');
const dosFracciones = (a, b) => par(`${H(a)} y ${H(b)}`, `${H(a)} and ${H(b)}`);

const MISMO_NUMERADOR = de(1, 5).flatMap(n => parejas(de(n + 1, 12).filter(d => mcd(n, d) === 1).map(d => F(n, d))))
  .filter(([a, b]) => a.den !== b.den && !esParejaReservada(a, b));

const comparaMismoNumerador = {
  id: 'u4-compara-mismo-numerador', destreza: 'U4-1C-17', peso: 3,
  generar(rng) {
    const [a, b] = rng.elegir(MISMO_NUMERADOR);
    const mayor = rng.azar() < 0.6;
    const [grande, chica] = a.den < b.den ? [a, b] : [b, a];
    const buena = mayor ? grande : chica, otra = mayor ? chica : grande, n = a.num;
    return pregunta(rng, {
      enunciado: mayor ? MAYOR : MENOR, cuenta: dosFracciones(a, b), buena: H(buena),
      falsas: [
        { texto: H(otra), error: 'compara-solo-denominadores', porque: par(
          `${chica.den} es mayor que ${grande.den}, pero al partir algo en ${chica.den} partes iguales, cada parte es más pequeña que al partirlo en ${grande.den}.`,
          `${chica.den} is greater than ${grande.den}, but when you cut something into ${chica.den} equal parts, each part is smaller than when you cut it into ${grande.den}.`) },
        { texto: IGUALES, error: 'iguales-por-el-numerador', porque: par(
          `Las dos tienen un ${n} arriba, pero las partes no son del mismo tamaño: al partir en ${grande.den} son más grandes que al partir en ${chica.den}.`,
          `Both have ${n} at the top, but the parts are not the same size: they are bigger when you cut into ${grande.den} than when you cut into ${chica.den}.`) },
      ],
      solucion: par(
        `Tienen el mismo numerador, así que es mayor la del denominador más pequeño, porque sus partes son más grandes: ${C(grande, '>', chica)}.`,
        `They have the same numerator, so the greater one has the smaller denominator, because its parts are bigger: ${C(grande, '>', chica)}.`),
    });
  },
};

/** ¿A las dos les falta una parte para la unidad (2/3 y 3/4)? */
const faltaUna = (a, b) => a.den - a.num === 1 && b.den - b.num === 1;
const COMPARAR = parejas(propias([2, 3, 4, 5, 6, 8, 9, 10, 12])).filter(([a, b]) => a.den !== b.den && a.num !== b.num && mcm(a.den, b.den) <= 24
  && !esParejaReservada(a, b)
  // Solo parejas en las que engaña mirar los números sueltos: o les falta una parte a las dos, o la de números más grandes es la menor.
  && (faltaUna(a, b) || (mcm(a.den, b.den) === Math.max(a.den, b.den) && comparar(a, b) !== Math.sign(a.num - b.num))));
const COMPARAR_FALTA = COMPARAR.filter(([a, b]) => faltaUna(a, b));
const COMPARAR_RESTO = COMPARAR.filter(([a, b]) => !faltaUna(a, b));

const compara = {
  id: 'u4-compara-distinto-denominador', destreza: 'U4-1C-19', peso: 2,
  generar(rng) {
    const [a, b] = rng.elegir(rng.azar() < 0.35 ? COMPARAR_FALTA : COMPARAR_RESTO);
    const mayor = rng.azar() < 0.6;
    const [grande, chica] = comparar(a, b) > 0 ? [a, b] : [b, a];
    const { mcm: m, fracciones: [x, y] } = comunDenominador(grande, chica);
    const buena = mayor ? grande : chica, otra = mayor ? chica : grande;
    const comoSon = (f, g) => (f.den === g.den ? H(f) : C(f, '=', g));
    return pregunta(rng, {
      enunciado: mayor ? MAYOR : MENOR, cuenta: dosFracciones(a, b), buena: H(buena),
      falsas: [
        { texto: H(otra), error: 'comparar-numeros-sueltos', porque: par(
          `No basta con mirar los números sueltos. Con denominador ${m} se ve bien: arriba quedan ${x.num} y ${y.num}, así que ${H(otra)} es la ${mayor ? 'menor' : 'mayor'}.`,
          `Looking at the separate numbers is not enough. With denominator ${m} it is clear: the tops are ${x.num} and ${y.num}, so ${H(otra)} is the ${mayor ? 'smaller' : 'greater'} one.`) },
        { texto: IGUALES, error: faltaUna(a, b) ? 'iguales-porque-les-falta-una' : 'iguales', porque: faltaUna(a, b) ? par(
          `A las dos les falta una parte para llegar a 1, pero no es la misma: a ${H(grande)} le falta ${H(F(1, grande.den))}, que es menos que ${H(F(1, chica.den))}.`,
          `Both are one part away from 1, but it is not the same part: ${H(grande)} needs ${H(F(1, grande.den))}, which is less than ${H(F(1, chica.den))}.`) : par(
          `Con denominador ${m} se ve que no: arriba quedan ${x.num} y ${y.num}, que son distintos.`,
          `With denominator ${m} you can see they are not: the tops are ${x.num} and ${y.num}, which are different.`) },
      ],
      solucion: par(
        `Con el mismo denominador, ${m}: ${comoSon(grande, x)} y ${comoSon(chica, y)}. Como ${x.num} es mayor que ${y.num}, ${C(grande, '>', chica)}.`,
        `With the same denominator, ${m}: ${comoSon(grande, x)} and ${comoSon(chica, y)}. Since ${x.num} is greater than ${y.num}, ${C(grande, '>', chica)}.`),
    });
  },
};

// ─── Equivalentes ──────────────────────────────────────────────────────────────

const SIMPLIFICABLES = propias(de(2, 7)).flatMap(p => [4, 6, 8, 9, 10, 12].filter(k => p.den * k <= 48).map(k => [p, k]))
  .filter(([p, k]) => !HUELLAS_PAPEL.has(huella(`${p.num * k}/${p.den * k}`)));
const menorPrimo = k => [2, 3, 5, 7].find(q => k % q === 0);

const laIrreducible = {
  id: 'u4-irreducible', destreza: 'U4-1C-14', peso: 2,
  generar(rng) {
    const [p, k] = rng.elegir(SIMPLIFICABLES);
    const f = F(p.num * k, p.den * k), q = menorPrimo(k), medias = F(f.num / q, f.den / q), r = k / q;
    return pregunta(rng, {
      enunciado: par('Simplifica del todo. ¿Cuál es la fracción irreducible?', 'Simplify as much as you can. Which is the fraction in lowest terms (irreducible)?'),
      cuenta: C(f, '=', '□'), buena: H(p),
      falsas: [
        { texto: H(medias), error: 'simplifica-a-medias', porque: par(
          `Has dividido entre ${q}, y está bien, pero no has terminado: ${medias.num} y ${medias.den} todavía se pueden dividir entre ${r}.`,
          `You divided by ${q}, and that is right, but you have not finished: you can still divide ${medias.num} and ${medias.den} by ${r}.`) },
        { texto: H(F(p.num, f.den)), error: 'simplifica-solo-numerador', porque: par(
          `Has dividido solo el numerador entre ${k}. Hay que dividir también el ${f.den}.`,
          `You divided only the numerator by ${k}. You have to divide ${f.den} too.`) },
        { texto: H(F(f.num, p.den)), error: 'simplifica-solo-denominador', porque: par(
          `Has dividido solo el denominador entre ${k}. Hay que dividir también el ${f.num}.`,
          `You divided only the denominator by ${k}. You have to divide ${f.num} too.`) },
      ],
      solucion: par(
        `m.c.d.(${f.num}, ${f.den}) = ${k}. Se dividen los dos números entre ${k}: ${f.num} : ${k} = ${p.num} y ${f.den} : ${k} = ${p.den}. Queda ${C(f, '=', p)}.`,
        `GCD(${f.num}, ${f.den}) = ${k}. Divide both numbers by ${k}: ${f.num} : ${k} = ${p.num} and ${f.den} : ${k} = ${p.den}. So ${C(f, '=', p)}.`),
    });
  },
};

const HUECOS = propias(de(2, 9)).flatMap(f => de(2, 6).map(k => [f, k]))
  .filter(([f, k]) => f.den * k <= 48 && !esTerminoReservado(f, F(f.num * k, f.den * k)));

const hueco = {
  id: 'u4-equivalente-hueco', destreza: 'U4-1C-12', peso: 2,
  generar(rng) {
    const [f, k] = rng.elegir(HUECOS);
    const arriba = rng.azar() < 0.6;
    const [dado, dadoK, otro] = arriba ? [f.den, f.den * k, f.num] : [f.num, f.num * k, f.den];
    return preguntaNumero({
      enunciado: par('Las dos fracciones son equivalentes. ¿Qué número falta?', 'The two fractions are equivalent. What is the missing number?'),
      cuenta: C(f, '=', arriba ? htmlRaya('□', dadoK) : htmlRaya(dadoK, '□')),
      respuesta: otro * k,
      solucion: par(
        `${dado} · ${k} = ${dadoK}, así que el otro número también se multiplica por ${k}: ${otro} · ${k} = ${otro * k}. Se multiplica; no se suma lo mismo arriba y abajo.`,
        `${dado} · ${k} = ${dadoK}, so you multiply the other number by ${k} too: ${otro} · ${k} = ${otro * k}. You multiply; you do not add the same number to the top and the bottom.`),
    });
  },
};

// ─── La fracción de una cantidad ───────────────────────────────────────────────

const FRACCION_DE = propias(de(2, 10)).flatMap(f => de(2, 10).map(k => [f, f.den * k])).filter(([f, t]) => t >= 8 && t <= 60
  && libre(f, 'de', F(t)) && !esCasoExamenCalculo(f.num, f.den, t) && !RESERVADOS_DE.fraccionDe.some(([a, b, c]) => a === f.num && b === f.den && c === t));

const fraccionDe = {
  id: 'u4-fraccion-de-cantidad', destreza: 'U4-1C-08', peso: 2,
  generar(rng) {
    const unitaria = rng.azar() < 0.2;
    const [f, total] = rng.elegir(FRACCION_DE.filter(([x]) => (x.num === 1) === unitaria));
    const uno = total / f.den, r = uno * f.num;
    return preguntaNumero({
      enunciado: par('¿Cuánto es?', 'How much is it?'),
      cuenta: par(`${H(f)} de ${total}`, `${H(f)} of ${total}`),
      respuesta: r,
      solucion: f.num === 1 ? par(
        `Se parte ${total} en ${f.den} partes iguales y se toma una: ${total} : ${f.den} = ${uno}.`,
        `Split ${total} into ${f.den} equal parts and take one: ${total} : ${f.den} = ${uno}.`) : par(
        `Se divide entre el denominador y se multiplica por el numerador: ${total} : ${f.den} = ${uno} (una parte) y ${uno} · ${f.num} = ${r}.`,
        `Divide by the denominator and multiply by the numerator: ${total} : ${f.den} = ${uno} (one part) and ${uno} · ${f.num} = ${r}.`),
    });
  },
};

/** Contextos de «hallar el total»: `min` y `max` son la cota creíble del total. */
export const CONTEXTOS_TOTAL = [
  {
    id: 'clase', min: 15, max: 30, dens: [3, 4, 5, 6],
    es: (f, dato) => `En una clase, ${f} de los alumnos van andando al instituto: son ${dato} alumnos. ¿Cuántos alumnos hay en la clase?`,
    en: (f, dato) => `In a class, ${f} of the students walk to school: that is ${dato} students. How many students are there in the class?`,
  },
  {
    id: 'libro', min: 60, max: 240, dens: [3, 4, 5, 6], paso: 10,
    es: (f, dato) => `Has leído ${f} de un libro: son ${dato} páginas. ¿Cuántas páginas tiene el libro?`,
    en: (f, dato) => `You have read ${f} of a book: that is ${dato} pages. How many pages does the book have?`,
  },
  {
    id: 'ahorros', min: 20, max: 80, dens: [3, 4, 5, 8],
    es: (f, dato) => `Te gastas ${f} de tus ahorros en un regalo que cuesta ${dato} €. ¿Cuántos euros tenías ahorrados?`,
    en: (f, dato) => `You spend ${f} of your savings (ahorros) on a present that costs €${dato}. How many euros did you have?`,
  },
  {
    id: 'garrafa', min: 5, max: 30, dens: [3, 4, 5],
    es: (f, dato) => `Una garrafa está llena hasta ${f} de su capacidad: tiene ${dato} litros. ¿Cuántos litros caben en total?`,
    en: (f, dato) => `A water container (garrafa) is ${f} full: it has ${dato} litres in it. How many litres does it hold when it is full?`,
  },
];

const TOTALES = Object.fromEntries(CONTEXTOS_TOTAL.map(c => [c.id, propias(c.dens).filter(f => f.num >= 2).flatMap(f => de(1, 80)
  .filter(u => u % (c.paso ?? 1) === 0 && u >= 2 && u * f.den >= c.min && u * f.den <= c.max).map(u => [f, u]))
  .filter(([f, u]) => {
    const item = { variante: 'parte', f1: nd(f), dato: u * f.num, total: u * f.den };
    return !esReservadoProblema(item) && !esCasoExamenProblema(item);
  })]));

const elTotal = {
  id: 'u4-hallar-el-total', destreza: 'U4-1A-02', peso: 2,
  generar(rng) {
    const c = rng.elegir(CONTEXTOS_TOTAL);
    const [f, u] = rng.elegir(TOTALES[c.id]);
    const { num: n, den: d } = f, dato = u * n, total = u * d;
    const candidatas = [
      [Number.isInteger(u * n * n / d) ? u * n * n / d : null, 'fraccion-del-dato', par(
        `Has calculado ${H(f)} de ${dato}. Pero ${dato} no es el total: ${dato} ya son ${n} de las ${d} partes.`,
        `You worked out ${H(f)} of ${dato}. But ${dato} is not the whole: ${dato} is already ${n} of the ${d} parts.`)],
      [u, 'se-queda-en-la-unitaria', par(
        `${dato} : ${n} = ${u} es lo que vale una sola parte. El total son ${d} partes.`,
        `${dato} : ${n} = ${u} is just one part. The whole is ${d} parts.`)],
      [dato * d, 'multiplica-el-dato-por-el-denominador', par(
        `Has multiplicado ${dato} · ${d}, pero ${dato} no es una parte: son ${n}. Primero, ${dato} : ${n} = ${u}.`,
        `You multiplied ${dato} · ${d}, but ${dato} is not one part: it is ${n} parts. First, ${dato} : ${n} = ${u}.`)],
      [u * (d - n), 'da-lo-que-falta', par(
        `Eso es lo que falta para el total (${H(F(d - n, d))}). El total son las ${d} partes: ${u} · ${d}.`,
        `That is the part that is missing (${H(F(d - n, d))}). The whole is all ${d} parts: ${u} · ${d}.`)],
    ];
    const deMas = [u * (d + 1), 'cuenta-una-parte-de-mas', par(
      `Has contado ${d + 1} partes de ${u}, pero el total son ${d}: ${u} · ${d}.`,
      `You counted ${d + 1} parts of ${u}, but the whole is ${d} parts: ${u} · ${d}.`)];
    const vistas = new Set([total, null, dato]);
    const sirven = candidatas.filter(([v]) => !vistas.has(v) && vistas.add(v));
    if (sirven.length < 3) sirven.push(deMas);
    const falsas = sirven.map(([v, error, porque]) => ({ texto: `${v}`, error, porque }));
    return pregunta(rng, {
      enunciado: par(c.es(H(f), dato), c.en(H(f), dato)), buena: `${total}`, falsas,
      solucion: par(
        `${n} partes son ${dato}, así que una parte es ${dato} : ${n} = ${u}. El total son ${d} partes: ${u} · ${d} = ${total}.`,
        `${n} parts are ${dato}, so one part is ${dato} : ${n} = ${u}. The whole is ${d} parts: ${u} · ${d} = ${total}.`),
    });
  },
};

// ─── Producto y división ───────────────────────────────────────────────────────

function falsasProducto(a, b, p) {
  if (a.den === 1) {
    const n = a.num;
    return porValor(p, [
      [tipico('natural-por-ambos', n, b), 'natural-por-ambos', par(
        `Has multiplicado por ${n} también el denominador. Solo se multiplica el numerador: ${n} es ${H(a, { conUno: true })}.`,
        `You multiplied the denominator by ${n} too. Only multiply the numerator: ${n} is ${H(a, { conUno: true })}.`)],
      [F(b.num, n * b.den), 'natural-al-denominador', par(
        `Has multiplicado el ${n} por el denominador. Va con el numerador: ${n} · ${b.num} = ${n * b.num}.`,
        `You multiplied ${n} by the denominator. It goes with the numerator: ${n} · ${b.num} = ${n * b.num}.`)],
      [F(n + b.num, b.den), 'suma-en-vez-de-multiplicar', par(
        `Has sumado ${n} + ${b.num}, pero hay que multiplicar: ${n} · ${b.num} = ${n * b.num}.`,
        `You added ${n} + ${b.num}, but you have to multiply: ${n} · ${b.num} = ${n * b.num}.`)],
    ]);
  }
  return porValor(p, [
    [tipico('multiplica-en-cruz', a, b), 'multiplica-en-cruz', par(
      `Has multiplicado en cruz (${a.num} · ${b.den} y ${a.den} · ${b.num}), pero eso es para dividir. Aquí, arriba por arriba y abajo por abajo.`,
      `You cross-multiplied (${a.num} · ${b.den} and ${a.den} · ${b.num}), but that is for dividing. Here, top by top and bottom by bottom.`)],
    [F(a.num * b.num, a.den + b.den), 'multiplica-sumando-denominadores', par(
      `Abajo has sumado (${a.den} + ${b.den} = ${a.den + b.den}). Los denominadores también se multiplican: ${a.den} · ${b.den} = ${a.den * b.den}.`,
      `At the bottom you added (${a.den} + ${b.den} = ${a.den + b.den}). The denominators are multiplied too: ${a.den} · ${b.den} = ${a.den * b.den}.`)],
    [F(a.num + b.num, a.den * b.den), 'suma-multiplicando-denominadores', par(
      `Arriba has sumado (${a.num} + ${b.num} = ${a.num + b.num}). Los numeradores también se multiplican: ${a.num} · ${b.num} = ${a.num * b.num}.`,
      `At the top you added (${a.num} + ${b.num} = ${a.num + b.num}). The numerators are multiplied too: ${a.num} · ${b.num} = ${a.num * b.num}.`)],
    [F(a.num + b.num, a.den + b.den), 'suma-en-vez-de-multiplicar', par(
      `Has sumado arriba (${a.num} + ${b.num}) y abajo (${a.den} + ${b.den}). Es un producto: ${a.num} · ${b.num} y ${a.den} · ${b.den}.`,
      `You added at the top (${a.num} + ${b.num}) and at the bottom (${a.den} + ${b.den}). It is a multiplication: ${a.num} · ${b.num} and ${a.den} · ${b.den}.`)],
  ]);
}

const PRODUCTOS = parejas(propias(de(2, 9))).filter(([a, b]) => a.den !== b.den && a.den * b.den <= 45);
const NATURAL_POR = parejas(de(2, 6).map(n => F(n)), propias(de(3, 9)));
const sirveProducto = ([a, b]) => libre(a, '·', b) && irreducible(a.multiplicar(b)) && !productoReservado(a, b) && falsasProducto(a, b, a.multiplicar(b)).length >= 3;
const PRODUCTOS_OK = PRODUCTOS.filter(sirveProducto), NATURAL_POR_OK = NATURAL_POR.filter(sirveProducto);

const producto = {
  id: 'u4-producto', destreza: 'U4-2C-09', peso: 2,
  generar(rng) {
    const [a, b] = rng.elegir(rng.azar() < 0.65 ? PRODUCTOS_OK : NATURAL_POR_OK);
    const p = a.multiplicar(b);
    return pregunta(rng, {
      enunciado: RESULTADO, cuenta: C(a, '·', b), buena: H(p), falsas: falsasProducto(a, b, p),
      solucion: a.den === 1 ? par(
        `${a.num} veces ${H(b)}: se multiplica el numerador (${a.num} · ${b.num} = ${p.num}) y el denominador se queda igual. ${C(a, '·', b, '=', p)}.`,
        `${a.num} times ${H(b)}: multiply the numerator (${a.num} · ${b.num} = ${p.num}) and keep the denominator. ${C(a, '·', b, '=', p)}.`) : par(
        `Arriba por arriba (${a.num} · ${b.num} = ${p.num}) y abajo por abajo (${a.den} · ${b.den} = ${p.den}): ${C(a, '·', b, '=', p)}.`,
        `Top by top (${a.num} · ${b.num} = ${p.num}) and bottom by bottom (${a.den} · ${b.den} = ${p.den}): ${C(a, '·', b, '=', p)}.`),
    });
  },
};

const divisionReservada = (a, b) => {
  const p = [a.num, a.den], q = [b.num, b.den];
  const es = (x, y) => Math.abs(x[0]) === Math.abs(y[0]) && x[1] === y[1];
  return HUELLAS_EXAMEN_DIVIDE.has(huellaDivide(p, q)) || PAREJAS_HOJA_DIVIDE.some(([x, y]) => es(p, x) && es(q, y));
};
/** Los cuatro productos que se pueden hacer con a : b, con su valor: el bueno y los tres errores. */
const cuatroProductos = (a, b) => [[a, b.inversa()], [a, b], [a.inversa(), b], [a.inversa(), b.inversa()]].map(([x, y]) => ({ x, y, valor: x.multiplicar(y) }));
const sirveDivision = ([a, b]) => libre(a, ':', b) && !divisionReservada(a, b) && new Set(cuatroProductos(a, b).map(p => p.valor.clave())).size === 4;
const DIVISIONES = parejas(propias(de(2, 9))).filter(([a, b]) => a.den !== b.den && sirveDivision([a, b]));
const ENTRE_NATURAL = parejas(propias(de(2, 9)), de(2, 8).map(n => F(n))).filter(sirveDivision);
const NATURAL_ENTRE = parejas(de(2, 8).map(n => F(n)), propias(de(2, 9))).filter(sirveDivision);

const division = {
  id: 'u4-division', destreza: 'U4-3C-06', peso: 3,
  generar(rng) {
    const s = rng.azar();
    const [a, b] = rng.elegir(s < 0.6 ? DIVISIONES : s < 0.8 ? ENTRE_NATURAL : NATURAL_ENTRE);
    const [bien, sin, primera, dos] = cuatroProductos(a, b).map(({ x, y }) => C(x, '·', y));
    const ib = b.inversa(), r = a.multiplicar(ib);
    return pregunta(rng, {
      enunciado: par('¿Qué multiplicación da lo mismo que esta división?', 'Which multiplication gives the same result as this division?'),
      cuenta: C(a, ':', b), buena: bien,
      falsas: [
        { texto: sin, error: 'no-invierte', porque: par(
          `Has cambiado «:» por «·» sin darle la vuelta a ${H(b)}. Su inversa es ${H(ib)}.`,
          `You changed “:” to “·” but did not turn ${H(b)} upside down. Its reciprocal is ${H(ib)}.`) },
        { texto: primera, error: 'invierte-la-primera', porque: par(
          `Le has dado la vuelta a ${H(a)}, que es el primer número. Se le da la vuelta al segundo: ${H(b)} pasa a ${H(ib)}.`,
          `You turned ${H(a)} upside down, but that is the first number. Turn the second one upside down: ${H(b)} becomes ${H(ib)}.`) },
        { texto: dos, error: 'invierte-las-dos', porque: par(
          `Les has dado la vuelta a los dos números. Solo se le da la vuelta al segundo; ${H(a)} se queda como está.`,
          `You turned both numbers upside down. Only turn the second one; ${H(a)} stays as it is.`) },
      ],
      solucion: par(
        `Dividir entre ${H(b)} es multiplicar por su inversa, ${H(ib)}. El primer número no cambia: ${C(a, ':', b, '=', a, '·', ib, '=', r)}.`,
        `Dividing by ${H(b)} is multiplying by its reciprocal (inversa), ${H(ib)}. The first number does not change: ${C(a, ':', b, '=', a, '·', ib, '=', r)}.`),
    });
  },
};

/** Contextos de «¿cuántas veces cabe?»: `max`, la cantidad mayor creíble; `partes`, los tamaños creíbles. `de`: «1/4 de litro», pero «1/2 litro». */
export const CONTEXTOS_CABE = [
  {
    id: 'zumo', max: 8, partes: [F(1, 5), F(1, 4), F(1, 3), F(2, 5)],
    es: (n, f, de) => `Tienes ${n} litros de zumo y llenas vasos de ${f} ${de}litro. ¿Cuántos vasos llenas?`,
    en: (n, f) => `You have ${n} litres of juice and you fill ${f}-litre glasses. How many glasses do you fill?`,
  },
  {
    id: 'agua', max: 12, partes: [F(1, 2), F(1, 3), F(3, 4)],
    es: (n, f, de) => `Llenas botellas de ${f} ${de}litro con ${n} litros de agua. ¿Cuántas botellas llenas?`,
    en: (n, f) => `You fill ${f}-litre bottles with ${n} litres of water. How many bottles do you fill?`,
  },
  {
    id: 'cinta', max: 10, partes: [F(1, 4), F(1, 5), F(2, 5), F(2, 3), F(3, 4)],
    es: (n, f, de) => `Cortas una cinta de ${n} metros en trozos de ${f} ${de}metro. ¿Cuántos trozos salen?`,
    en: (n, f) => `You cut a ribbon (cinta) of ${n} metres into ${f}-metre pieces. How many pieces do you get?`,
  },
  {
    id: 'nueces', max: 9, partes: [F(1, 4), F(1, 5), F(2, 5), F(3, 4)],
    es: (n, f, de) => `Repartes ${n} kilos de nueces en bolsas de ${f} ${de}kilo. ¿Cuántas bolsas llenas?`,
    en: (n, f) => `You put ${n} kilos of walnuts (nueces) into ${f}-kilo bags. How many bags do you fill?`,
  },
];
const CABE = Object.fromEntries(CONTEXTOS_CABE.map(c => [c.id, parejas(de(2, c.max).map(n => F(n)), c.partes)
  .filter(([n, f]) => n.num * f.den % f.num === 0 && n.num * f.den / f.num <= 30 && !divisionReservada(n, f))]));

const cuantasVeces = {
  id: 'u4-cuantas-veces-cabe', destreza: 'U4-3C-08', peso: 2,
  generar(rng) {
    const c = rng.elegir(CONTEXTOS_CABE);
    const [N, f] = rng.elegir(CABE[c.id]);
    const n = N.num, r = n * f.den / f.num, x = n * f.den;
    return preguntaNumero({
      enunciado: par(c.es(n, H(f), f.den === 2 ? '' : 'de '), c.en(n, H(f))), respuesta: r,
      solucion: par(
        `Hay que ver cuántas veces cabe ${H(f)} en ${n}: es una división. ${C(n, ':', f, '=', n, '·', f.inversa())}, y ${f.num === 1 ? `${n} · ${f.den} = ${r}` : `${x} : ${f.num} = ${r}`}.`,
        `Find how many times ${H(f)} fits into ${n}: it is a division. ${C(n, ':', f, '=', n, '·', f.inversa())}, and ${f.num === 1 ? `${n} · ${f.den} = ${r}` : `${x} : ${f.num} = ${r}`}.`),
    });
  },
};

// ─── Jerarquía ─────────────────────────────────────────────────────────────────

const NOMBRES_OP = {
  '+': par('La suma', 'The addition'), '-': par('La resta', 'The subtraction'),
  '*': par('La multiplicación', 'The multiplication'), ':': par('La división', 'The division'),
};
const enMinuscula = t => par(t.es.toLowerCase(), t.en.toLowerCase());
// Las formas: tres operaciones distintas; `primera` es la única que se puede hacer ya, con sus dos números.
const FORMAS = ['*', ':'].flatMap(q => [
  { ops: ['+', q, '-'], primera: 1 }, { ops: ['-', q, '+'], primera: 1 }, { ops: [q, '-', '+'], primera: 0 },
  { ops: ['+', q, '-'], primera: 0, parentesis: true }, { ops: ['-', q, '+'], primera: 0, parentesis: true },
  { ops: ['+', q, '-'], primera: 2, parentesis: true }, { ops: ['-', q, '+'], primera: 2, parentesis: true },
  { ops: [q, '+', '-'], primera: 1, parentesis: true }, { ops: [q, '-', '+'], primera: 1, parentesis: true },
]);
const PIEZAS = propias([2, 3, 4, 5, 6]);

const jerarquia = {
  id: 'u4-que-se-hace-primero', destreza: 'U4-3A-01', peso: 3,
  generar(rng) {
    for (;;) {
      const { ops, primera, parentesis = false } = rng.elegir(FORMAS);
      const nums = [0, 1, 2, 3].map(() => rng.elegir(PIEZAS));
      if (new Set(nums.map(x => x.clave())).size < 4) continue;
      const [x, y] = [nums[primera], nums[primera + 1]], op = ops[primera];
      if (op === '-' && comparar(x, y) <= 0) continue;
      const partes = nums.flatMap((f, i) => [
        ...(i ? [ops[i - 1]] : []), ...(parentesis && i === primera ? ['('] : []), f, ...(parentesis && i === primera + 1 ? [')'] : [])]);
      const texto = partes.map(p => (typeof p === 'string' ? p : `${p.num}/${p.den}`)).join(' ');
      const valor = evaluar(texto);
      if (valor.num <= 0 || esCasoReservado(texto)) continue;
      const buena = NOMBRES_OP[op], b = enMinuscula(buena);
      const falsas = ops.filter((_, i) => i !== primera).map(o => {
        const t = enMinuscula(NOMBRES_OP[o]);
        return {
          texto: NOMBRES_OP[o], error: parentesis ? 'olvida-el-parentesis' : 'no-respeta-la-jerarquia',
          porque: parentesis ? par(
            `Aquí hay un paréntesis, y se hace antes que ${t.es}: primero, ${C(x, op, y)}.`,
            `There are brackets here, and they go before ${t.en}: first, ${C(x, op, y)}.`) : par(
            `Sin paréntesis, ${b.es} va antes que ${t.es}, esté donde esté: primero, ${C(x, op, y)}.`,
            `With no brackets, ${b.en} goes before ${t.en}, wherever it is: first, ${C(x, op, y)}.`),
        };
      });
      return pregunta(rng, {
        enunciado: par('¿Qué operación se hace primero?', 'Which operation do you do first?'), cuenta: htmlCuenta(partes), buena, falsas,
        solucion: par(
          `Primero los paréntesis, después multiplicaciones y divisiones, y al final sumas y restas. Aquí ${parentesis ? 'hay un paréntesis' : 'no hay paréntesis'}: se empieza por ${b.es}, ${C(x, op, y)}.`,
          `First brackets, then multiplications and divisions, and last additions and subtractions. Here ${parentesis ? 'there are brackets' : 'there are no brackets'}: start with ${b.en}, ${C(x, op, y)}.`),
      });
    }
  },
};

export const PREGUNTAS = [
  distintoDenominador, sumaOProducto, comparaMismoNumerador, division, jerarquia,
  compara, laIrreducible, hueco, fraccionDe, elTotal, queQueda, naturalYFraccion, producto, cuantasVeces,
];
