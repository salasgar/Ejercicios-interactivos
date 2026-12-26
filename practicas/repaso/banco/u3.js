// «Repaso de todo»: las preguntas de la unidad 3 (números enteros). El contrato está en `../comun.js`.
//
// Los pesos salen de los aciertos en los exámenes de la unidad y de los fallos en la app: lo que más se
// falla es el menos delante de un paréntesis o de una potencia, usar la regla de los signos en una resta,
// restar un negativo, las restas con resultado negativo y el producto dentro de una resta.
//
// Donde se puede, las cuatro opciones son dos números y sus opuestos, sea cual sea la buena: así no se
// acierta mirando solo la forma de las opciones.
//
// Lo recalcula todo aparte `tests/practicas-repaso-u3.test.js`.

import { MENOS, fmt, fmtPar } from '../../_comun/enteros.js';
import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';

const RESULTADO = par('¿Cuál es el resultado?', 'What is the result?');
const CALCULA = par('Calcula y escribe el resultado.', 'Work it out and write the result.');

/** Sortea hasta que los números cumplen la condición. */
function sortear(generar, vale) {
  for (;;) { const x = generar(); if (vale(x)) return x; }
}

const elevado = (base, exp) => `${base}<sup>${exp}</sup>`;
/** 2, 3 → '2 · 2 · 2'; −2, 2 → '(−2) · (−2)' */
const factores = (base, exp) => Array(exp).fill(fmtPar(base)).join(' · ');
/** ' + 3' o ' − 3' */
const conSigno = n => (n < 0 ? ` ${MENOS} ${-n}` : ` + ${n}`);
const paridad = n => (n % 2 === 0 ? par('par', 'even (par)') : par('impar', 'odd (impar)'));

// ─── Potencias ─────────────────────────────────────────────────────────────────

const POTENCIAS = [[3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [2, 3], [2, 3], [3, 3], [10, 3], [2, 4], [2, 4], [3, 4], [2, 5]];

function potenciaConMenos(rng) {
  const [b, n] = rng.elegir(POTENCIAS);
  const forma = rng.elegir(n === 2 ? ['dentro', 'dentro', 'fuera', 'fuera', 'doble'] : ['dentro', 'fuera']);
  const p = b ** n, por = b * n;
  const conParentesis = elevado(fmtPar(-b), n);
  const expresion = { dentro: conParentesis, fuera: `${MENOS}${elevado(b, n)}`, doble: `${MENOS}${conParentesis}` }[forma];
  const v = forma === 'dentro' ? (-b) ** n : -p;

  const deSigno = {
    dentro: {
      error: n % 2 === 0 ? 'potencia-par-negativa' : 'potencia-impar-positiva',
      porque: par(
        `Hay ${n} factores negativos, un número ${paridad(n).es}, así que el resultado es ${v > 0 ? 'positivo' : 'negativo'}: ${factores(-b, n)} = ${fmt(v)}.`,
        `There are ${n} negative factors, an ${paridad(n).en} number, so the result is ${v > 0 ? 'positive' : 'negative'}: ${factores(-b, n)} = ${fmt(v)}.`),
    },
    fuera: n % 2 === 0
      ? {
        error: 'menos-en-la-base',
        porque: par(
          `Has elevado también el menos; pero sin paréntesis la base es ${b} y el menos se queda fuera: ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`,
          `You also raised the minus sign to the power; but with no brackets the base is ${b} and the minus sign stays outside: ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`),
      }
      : {
        error: 'olvida-el-signo',
        porque: par(
          `Has olvidado el menos de delante: ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`,
          `You forgot the minus sign in front: ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`),
      },
    doble: {
      error: 'signos-antes-de-la-potencia',
      porque: par(
        `Has juntado los dos menos antes de hacer la potencia. Primero, la potencia: ${conParentesis} = ${p}. Después, el menos de delante: ${fmt(v)}.`,
        `You joined the two minus signs before working out the power. First, the power: ${conParentesis} = ${p}. Then, the minus sign in front: ${fmt(v)}.`),
    },
  }[forma];
  const deProducto = par(
    `Has multiplicado la base por el exponente (${b} · ${n} = ${por}); pero ${elevado(b, n)} es ${factores(b, n)} = ${p}${v === p ? '' : `, y aquí el resultado es ${fmt(v)}`}.`,
    `You multiplied the base by the exponent (${b} · ${n} = ${por}); but ${elevado(b, n)} is ${factores(b, n)} = ${p}${v === p ? '' : `, and here the result is ${fmt(v)}`}.`);

  return pregunta(rng, {
    enunciado: RESULTADO,
    cuenta: expresion,
    buena: fmt(v),
    falsas: [
      { texto: fmt(-v), ...deSigno },
      { texto: fmt(por), error: 'base-por-exponente', porque: deProducto },
      { texto: fmt(-por), error: 'base-por-exponente', porque: deProducto },
    ],
    solucion: {
      dentro: par(
        `La base es ${fmt(-b)}, porque está entre paréntesis: ${expresion} = ${factores(-b, n)} = ${fmt(v)}.`,
        `The base is ${fmt(-b)}, because it is in brackets: ${expresion} = ${factores(-b, n)} = ${fmt(v)}.`),
      fuera: par(
        `No hay paréntesis: la base es ${b} y el menos se queda fuera. ${expresion} = ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`,
        `There are no brackets: the base is ${b} and the minus sign stays outside. ${expresion} = ${MENOS}(${factores(b, n)}) = ${fmt(v)}.`),
      doble: par(
        `Primero, la potencia: ${conParentesis} = ${p}. Después, el menos de delante: ${expresion} = ${fmt(v)}.`,
        `First, the power: ${conParentesis} = ${p}. Then, the minus sign in front: ${expresion} = ${fmt(v)}.`),
    }[forma],
  });
}

/** Cuentas de las que solo importa el signo: { texto, error (el de quien se equivoca con ella), porque }. */
const CON_SIGNO = {
  'par-dentro': (b, n) => ({
    texto: elevado(fmtPar(-b), 2 * n), error: 'potencia-par-negativa',
    porque: par(
      `${elevado(fmtPar(-b), 2 * n)} es positivo: la base es negativa, pero el exponente, ${2 * n}, es par.`,
      `${elevado(fmtPar(-b), 2 * n)} is positive: the base is negative, but the exponent, ${2 * n}, is even (par).`),
  }),
  'impar-dentro': (b, n) => ({
    texto: elevado(fmtPar(-b), 2 * n + 1), error: 'potencia-impar-positiva',
    porque: par(
      `${elevado(fmtPar(-b), 2 * n + 1)} es negativo: la base es negativa y el exponente, ${2 * n + 1}, es impar.`,
      `${elevado(fmtPar(-b), 2 * n + 1)} is negative: the base is negative and the exponent, ${2 * n + 1}, is odd (impar).`),
  }),
  'base-positiva': (b, n) => ({
    texto: elevado(b, 2 * n + 1), error: 'potencia-positiva-negativa',
    porque: par(
      `${elevado(b, 2 * n + 1)} es positivo: la base, ${b}, es positiva, y entonces el exponente no cambia el signo.`,
      `${elevado(b, 2 * n + 1)} is positive: the base, ${b}, is positive, so the exponent does not change the sign.`),
  }),
  'par-fuera': (b, n) => ({
    texto: `${MENOS}${elevado(b, 2 * n)}`, error: 'menos-en-la-base',
    porque: par(
      `${MENOS}${elevado(b, 2 * n)} es negativo: no hay paréntesis, así que la base es ${b} y el menos se queda fuera.`,
      `${MENOS}${elevado(b, 2 * n)} is negative: there are no brackets, so the base is ${b} and the minus sign stays outside.`),
  }),
};

function productoDeTres(rng, negativos) {
  const signos = rng.barajar([0, 1, 2].map(i => (i < negativos ? -1 : 1)));
  const nums = signos.map(s => s * rng.entero(2, 9));
  const texto = nums.map(fmtPar).join(' · ');
  const positivo = negativos % 2 === 0;
  return {
    texto, error: 'cuenta-mal-los-negativos',
    porque: par(
      `${texto} es ${positivo ? 'positivo' : 'negativo'}: hay ${negativos} factores negativos, un número ${paridad(negativos).es}.`,
      `${texto} is ${positivo ? 'positive' : 'negative'}: there are ${negativos} negative factors, an ${paridad(negativos).en} number.`),
  };
}

function queSigno(rng) {
  const negativo = rng.azar() < 0.5;
  const bases = rng.barajar([2, 3, 4, 5, 6, 7, 8, 9]);
  const potencia = tipo => CON_SIGNO[tipo](bases.pop(), rng.entero(2, 6));
  const positivas = () => [potencia('par-dentro'), potencia('base-positiva'), productoDeTres(rng, 2)];
  const negativas = () => [potencia('impar-dentro'), potencia('par-fuera'), productoDeTres(rng, 3)];
  // La positiva buena nunca es la de base positiva: se vería sin pensar.
  const buena = negativo ? rng.elegir(negativas()) : rng.elegir([potencia('par-dentro'), productoDeTres(rng, 2)]);
  return pregunta(rng, {
    enunciado: negativo
      ? par('¿Cuál de estas cuentas da un resultado negativo? No hace falta calcularlas.', 'Which of these has a negative result? You do not need to work them out.')
      : par('¿Cuál de estas cuentas da un resultado positivo? No hace falta calcularlas.', 'Which of these has a positive result? You do not need to work them out.'),
    buena: buena.texto,
    falsas: negativo ? positivas() : negativas(),
    solucion: buena.porque,
  });
}

// ─── Paréntesis ────────────────────────────────────────────────────────────────

function quitarParentesis(rng) {
  const { a, b, c } = sortear(
    () => ({ a: rng.entero(4, 15), b: rng.entero(2, 9), c: rng.entero(2, 9) }),
    x => x.b !== x.c && x.a !== x.b && x.a !== x.c);
  // Los signos de dentro del paréntesis; al quitarlo cambian los dos.
  const [sb, sc] = rng.elegir([[1, -1], [1, -1], [1, 1], [-1, 1]]);
  const expresion = `${a} ${MENOS} (${fmt(sb * b)}${conSigno(sc * c)})`;
  const sin = (x, y) => `${a}${conSigno(x * b)}${conSigno(y * c)}`;
  const hace = s => (s > 0 ? par('sumar', 'added') : par('restar', 'subtracted'));
  const cambio = sb === sc
    ? par(`el ${b} y el ${c} pasan a ${hace(-sb).es}`, `${b} and ${c} are now ${hace(-sb).en}`)
    : par(`el ${b} pasa a ${hace(-sb).es} y el ${c} pasa a ${hace(-sc).es}`, `${b} is now ${hace(-sb).en} and ${c} is now ${hace(-sc).en}`);
  const uno = (bien, mal) => par(
    `Has cambiado el signo del ${bien}, pero no el del ${mal}. El menos de delante cambia todos los signos de dentro.`,
    `You changed the sign of ${bien}, but not the sign of ${mal}. The minus sign in front changes all the signs inside.`);
  return pregunta(rng, {
    enunciado: par('¿Qué queda al quitar el paréntesis?', 'What do you get when you remove the brackets?'),
    cuenta: expresion,
    buena: sin(-sb, -sc),
    falsas: [
      { texto: sin(-sb, sc), error: 'menos-solo-al-primero', porque: uno(b, c) },
      { texto: sin(sb, -sc), error: 'menos-solo-al-segundo', porque: uno(c, b) },
      {
        texto: sin(sb, sc), error: 'no-cambia-los-signos',
        porque: par(
          `Has dejado el ${b} y el ${c} con los mismos signos; pero delante del paréntesis hay un menos, que los cambia todos.`,
          `You kept the same signs for ${b} and ${c}; but there is a minus sign in front of the brackets, and it changes them all.`),
      },
    ],
    solucion: par(
      `El menos de delante cambia todos los signos de dentro: ${cambio.es}. ${expresion} = ${sin(-sb, -sc)}.`,
      `The minus sign in front changes all the signs inside: ${cambio.en}. ${expresion} = ${sin(-sb, -sc)}.`),
  });
}

function dentroDelParentesis(rng) {
  const resta = rng.azar() < 0.7;
  const { a, b, c } = sortear(
    () => ({ a: rng.entero(2, 12), b: rng.entero(1, 6), c: rng.entero(3, 9) }),
    x => x.c - x.b >= 2 && x.a !== x.c - x.b);
  const k = c - b;
  const respuesta = resta ? a + k : a - k;
  const op = resta ? MENOS : '+';
  const cambiada = `${a} ${op} (${fmt(-k)}) = ${a} ${resta ? '+' : MENOS} ${k} = ${fmt(respuesta)}`;
  return preguntaNumero({
    enunciado: CALCULA,
    cuenta: `${a} ${op} (${b} ${MENOS} ${c})`,
    respuesta,
    solucion: par(
      `Primero, lo de dentro del paréntesis: ${b} ${MENOS} ${c} = ${fmt(-k)}. Después, ${cambiada}.`,
      `First, what is inside the brackets: ${b} ${MENOS} ${c} = ${fmt(-k)}. Then, ${cambiada}.`),
  });
}

// ─── Sumar, restar y multiplicar ───────────────────────────────────────────────

function restaOProducto(rng) {
  const { a, b } = sortear(() => ({ a: rng.entero(2, 9), b: rng.entero(2, 9) }), x => x.a !== x.b);
  const s = a + b, p = a * b;
  const resta = `${fmt(-a)} ${MENOS} ${b}`;
  const producto = `(${fmt(-a)}) · (${fmt(-b)})`;
  if (rng.azar() < 0.6) {
    return pregunta(rng, {
      enunciado: RESULTADO,
      cuenta: resta,
      buena: fmt(-s),
      falsas: [
        {
          texto: fmt(s), error: 'regla-signos-en-suma',
          porque: par(
            `«Menos por menos, más» solo vale para multiplicar y dividir. Aquí bajas ${a} y después bajas ${b} más: ${fmt(-s)}.`,
            `“Two negatives make a positive” only works when you multiply or divide. Here you go down ${a} and then down ${b} more: ${fmt(-s)}.`),
        },
        {
          texto: fmt(p), error: 'multiplica-en-vez-de-restar',
          porque: par(`Eso es ${producto} = ${p}. Aquí no hay ningún producto: ${resta} es una resta.`, `That is ${producto} = ${p}. There is no product here: ${resta} is a subtraction.`),
        },
        {
          texto: fmt(-p), error: 'multiplica-en-vez-de-restar',
          porque: par(`Has multiplicado ${a} · ${b} = ${p}. Aquí no hay ningún producto: ${resta} es una resta.`, `You multiplied ${a} · ${b} = ${p}. There is no product here: ${resta} is a subtraction.`),
        },
      ],
      solucion: par(
        `Los dos llevan un menos: se suman, ${a} + ${b} = ${s}, y se deja el menos. ${resta} = ${fmt(-s)}.`,
        `Both have a minus sign: add them, ${a} + ${b} = ${s}, and keep the minus sign. ${resta} = ${fmt(-s)}.`),
    });
  }
  return pregunta(rng, {
    enunciado: RESULTADO,
    cuenta: producto,
    buena: fmt(p),
    falsas: [
      {
        texto: fmt(-p), error: 'signo-del-producto',
        porque: par(`${a} · ${b} = ${p} está bien, pero los dos factores tienen el mismo signo: el producto es positivo.`, `${a} · ${b} = ${p} is right, but both factors have the same sign: the product is positive.`),
      },
      {
        texto: fmt(-s), error: 'suma-en-vez-de-multiplicar',
        porque: par(`Eso es ${resta} = ${fmt(-s)}. Aquí hay un punto entre los paréntesis: es un producto.`, `That is ${resta} = ${fmt(-s)}. Here there is a dot between the brackets: it is a product.`),
      },
      {
        texto: fmt(s), error: 'suma-en-vez-de-multiplicar',
        porque: par(`Has sumado ${a} + ${b} = ${s}. Aquí hay un punto entre los paréntesis: es un producto.`, `You added ${a} + ${b} = ${s}. Here there is a dot between the brackets: it is a product.`),
      },
    ],
    solucion: par(
      `Es un producto de dos números con el mismo signo: el resultado es positivo. ${producto} = ${p}.`,
      `It is a product of two numbers with the same sign: the result is positive. ${producto} = ${p}.`),
  });
}

function dosSignos(rng) {
  const resta = rng.azar() < 0.7;
  const { a, b } = sortear(() => ({ a: rng.elegir([1, 1, -1]) * rng.entero(2, 12), b: rng.entero(2, 9) }), x => Math.abs(x.a) !== x.b);
  const op = resta ? MENOS : '+', opSimple = resta ? '+' : MENOS, opMala = resta ? MENOS : '+';
  const v = resta ? a + b : a - b;
  const otra = resta ? a - b : a + b;
  const expresion = `${fmt(a)} ${op} (${fmt(-b)})`;
  const simple = `${fmt(a)} ${opSimple} ${b}`;
  const regla = resta
    ? par(`restar ${fmt(-b)} es sumar ${b}`, `subtracting ${fmt(-b)} is adding ${b}`)
    : par(`sumar ${fmt(-b)} es restar ${b}`, `adding ${fmt(-b)} is subtracting ${b}`);
  const Regla = par(regla.es[0].toUpperCase() + regla.es.slice(1), regla.en[0].toUpperCase() + regla.en.slice(1));
  return pregunta(rng, {
    enunciado: RESULTADO,
    cuenta: expresion,
    buena: fmt(v),
    falsas: [
      {
        texto: fmt(otra), error: resta ? 'restar-negativo' : 'sumar-negativo',
        porque: par(`Has hecho ${fmt(a)} ${opMala} ${b}; pero ${regla.es}: ${simple} = ${fmt(v)}.`, `You worked out ${fmt(a)} ${opMala} ${b}; but ${regla.en}: ${simple} = ${fmt(v)}.`),
      },
      {
        texto: fmt(-v), error: 'signo-cambiado',
        porque: par(`El número está bien, pero el signo no: ${simple} = ${fmt(v)}.`, `The number is right, but the sign is not: ${simple} = ${fmt(v)}.`),
      },
      {
        texto: fmt(-otra), error: 'operacion-y-signo',
        porque: par(`No sale ${fmt(-otra)}: ${regla.es}, así que la cuenta es ${simple} = ${fmt(v)}.`, `It is not ${fmt(-otra)}: ${regla.en}, so the calculation is ${simple} = ${fmt(v)}.`),
      },
    ],
    solucion: par(`${Regla.es}: ${expresion} = ${simple} = ${fmt(v)}.`, `${Regla.en}: ${expresion} = ${simple} = ${fmt(v)}.`),
  });
}

function restaNegativa(rng) {
  const { a, b } = rng.azar() < 0.5
    ? sortear(() => ({ a: rng.entero(2, 12), b: rng.entero(5, 20) }), x => x.b - x.a >= 2)
    : sortear(() => ({ a: 5 * rng.entero(2, 12), b: 10 * rng.entero(2, 10) }), x => x.b - x.a >= 10);
  const d = b - a;
  return preguntaNumero({
    enunciado: CALCULA,
    cuenta: `${a} ${MENOS} ${b}`,
    respuesta: -d,
    solucion: par(
      `Restas más de lo que hay, así que el resultado es negativo. ${b} ${MENOS} ${a} = ${d}; por eso, ${a} ${MENOS} ${b} = ${fmt(-d)}.`,
      `You subtract more than you have, so the result is negative. ${b} ${MENOS} ${a} = ${d}, so ${a} ${MENOS} ${b} = ${fmt(-d)}.`),
  });
}

function productoYResta(rng) {
  const negativo = rng.azar() < 0.4;
  const { a, b, c } = sortear(
    () => ({ a: rng.entero(3, 12), b: rng.entero(2, 6), c: rng.entero(2, 6) }),
    ({ a, b, c }) => {
      const v = negativo ? a + b * c : a - b * c;
      const mal = negativo ? [a - b * c, (a - b) * -c, (a - b) * c] : [-v, (a - b) * c, a + b * c];
      return a > b && a !== b * c && (negativo || a < b * c) && new Set([v, ...mal]).size === 4;
    });
  const p = b * c;
  const ANTES = par(`Has hecho primero ${a} ${MENOS} ${b} = ${a - b}; pero el producto va antes que la resta.`, `You worked out ${a} ${MENOS} ${b} = ${a - b} first; but the product goes before the subtraction.`);
  if (negativo) {
    const v = a + p;
    return pregunta(rng, {
      enunciado: RESULTADO,
      cuenta: `${a} ${MENOS} ${b} · (${fmt(-c)})`,
      buena: fmt(v),
      falsas: [
        {
          texto: fmt(a - p), error: 'restar-negativo',
          porque: par(`Has hecho ${a} ${MENOS} ${p}; pero ${b} · (${fmt(-c)}) = ${fmt(-p)}, y restar ${fmt(-p)} es sumar ${p}.`, `You worked out ${a} ${MENOS} ${p}; but ${b} · (${fmt(-c)}) = ${fmt(-p)}, and subtracting ${fmt(-p)} is adding ${p}.`),
        },
        { texto: fmt((a - b) * -c), error: 'sin-jerarquia', porque: ANTES },
        { texto: fmt((a - b) * c), error: 'sin-jerarquia', porque: ANTES },
      ],
      solucion: par(
        `Primero, el producto: ${b} · (${fmt(-c)}) = ${fmt(-p)}. Después, la resta: ${a} ${MENOS} (${fmt(-p)}) = ${a} + ${p} = ${v}.`,
        `First, the product: ${b} · (${fmt(-c)}) = ${fmt(-p)}. Then, the subtraction: ${a} ${MENOS} (${fmt(-p)}) = ${a} + ${p} = ${v}.`),
    });
  }
  const v = a - p;
  return pregunta(rng, {
    enunciado: RESULTADO,
    cuenta: `${a} ${MENOS} ${b} · ${c}`,
    buena: fmt(v),
    falsas: [
      {
        texto: fmt(-v), error: 'olvida-el-signo',
        porque: par(`El producto está bien, ${b} · ${c} = ${p}; pero ${a} ${MENOS} ${p} es negativo: ${fmt(v)}.`, `The product is right, ${b} · ${c} = ${p}; but ${a} ${MENOS} ${p} is negative: ${fmt(v)}.`),
      },
      { texto: fmt((a - b) * c), error: 'sin-jerarquia', porque: ANTES },
      {
        texto: fmt(a + p), error: 'mismo-signo-dos-veces',
        porque: par(`Has sumado ${p}, y hay que restarlo: solo hay un menos. ${a} ${MENOS} ${p} = ${fmt(v)}.`, `You added ${p}, but you have to subtract it: there is only one minus sign. ${a} ${MENOS} ${p} = ${fmt(v)}.`),
      },
    ],
    solucion: par(
      `Primero, el producto: ${b} · ${c} = ${p}. Después, la resta: ${a} ${MENOS} ${p} = ${fmt(v)}.`,
      `First, the product: ${b} · ${c} = ${p}. Then, the subtraction: ${a} ${MENOS} ${p} = ${fmt(v)}.`),
  });
}

function ceroYDivision(rng) {
  const a = rng.elegir([1, -1, -1]) * rng.entero(2, 12);
  const ceroDelante = rng.azar() < 0.5;
  const NO = par('No se puede hacer', 'It cannot be done');
  const cuenta = ceroDelante ? `0 : ${fmtPar(a)}` : `${fmt(a)} : 0`;
  const mismo = {
    texto: fmt(a), error: 'da-el-otro-numero',
    porque: ceroDelante
      ? par(`Comprueba: ${fmt(a)} · ${fmtPar(a)} = ${a * a}, y no 0. El resultado es 0, porque 0 · ${fmtPar(a)} = 0.`, `Check it: ${fmt(a)} · ${fmtPar(a)} = ${a * a}, not 0. The result is 0, because 0 · ${fmtPar(a)} = 0.`)
      : par(`Comprueba: ${fmt(a)} · 0 = 0, y no ${fmt(a)}. Entre 0 no se puede dividir.`, `Check it: ${fmt(a)} · 0 = 0, not ${fmt(a)}. You cannot divide by 0.`),
  };
  return pregunta(rng, {
    enunciado: RESULTADO,
    cuenta,
    buena: ceroDelante ? '0' : NO,
    falsas: [
      mismo,
      ceroDelante
        ? {
          texto: NO, error: 'cero-no-se-divide',
          porque: par(`Lo que no se puede hacer es dividir entre 0. Aquí se divide el 0 entre ${fmt(a)}, y eso da 0.`, `What you cannot do is divide by 0. Here you divide 0 by ${fmt(a)}, and that gives 0.`),
        }
        : {
          texto: '0', error: 'entre-cero-da-cero',
          porque: par(`Comprueba: 0 · 0 = 0, y no ${fmt(a)}. Entre 0 no se puede dividir.`, `Check it: 0 · 0 = 0, not ${fmt(a)}. You cannot divide by 0.`),
        },
    ],
    solucion: ceroDelante
      ? par(`${cuenta} = 0, porque 0 · ${fmtPar(a)} = 0. El 0 sí se puede dividir entre otro número.`, `${cuenta} = 0, because 0 · ${fmtPar(a)} = 0. You can divide 0 by another number.`)
      : par(`Entre 0 no se puede dividir: ningún número multiplicado por 0 da ${fmt(a)}.`, `You cannot divide by 0: no number multiplied by 0 gives ${fmt(a)}.`),
  });
}

// ─── Orden, valor absoluto y qué va primero ────────────────────────────────────

function valorAbsoluto(rng) {
  const enunciado = par('¿Verdadero o falso?', 'True or false?');
  const barras = n => `|${fmt(n)}|`;
  if (rng.azar() < 0.35) {
    const a = rng.entero(2, 20);
    const [n, r] = rng.elegir([[-a, -a], [-a, a], [-a, a], [a, -a]]);
    const verdad = r > 0;
    return verdaderoFalso(rng, {
      enunciado,
      cuenta: `${barras(n)} = ${fmt(r)}`,
      verdad,
      error: 'valor-absoluto-negativo',
      solucion: par(
        `Es ${verdad ? 'verdadero' : 'falso'}. El valor absoluto es la distancia al cero, y ${fmt(n)} está a distancia ${a}: ${barras(n)} = ${a}.`,
        `It is ${verdad ? 'true' : 'false'}. The absolute value is the distance to zero, and ${fmt(n)} is at a distance of ${a}: ${barras(n)} = ${a}.`),
    });
  }
  // Tres de cada cuatro veces, las barras deciden: sin ellas, la comparación saldría al revés.
  const deciden = rng.azar() < 0.75;
  const { a, b, x, y } = sortear(() => {
    const a = rng.entero(2, 20), b = rng.entero(2, 20);
    const [x, y] = rng.elegir([[-a, b], [a, -b], [-a, -b]]);
    return { a, b, x, y };
  }, n => n.a !== n.b && ((n.x > n.y) !== (n.a > n.b)) === deciden);
  const mayor = rng.azar() < 0.5;
  const verdad = mayor ? a > b : a < b;
  return verdaderoFalso(rng, {
    enunciado,
    cuenta: `${barras(x)} ${mayor ? '&gt;' : '&lt;'} ${barras(y)}`,
    verdad,
    error: 'compara-sin-las-barras',
    solucion: par(
      `Es ${verdad ? 'verdadero' : 'falso'}. Se comparan las distancias al cero: ${barras(x)} = ${a} y ${barras(y)} = ${b}, y ${a} es ${a > b ? 'mayor' : 'menor'} que ${b}.`,
      `It is ${verdad ? 'true' : 'false'}. You compare the distances to zero: ${barras(x)} = ${a} and ${barras(y)} = ${b}, and ${a} is ${a > b ? 'greater' : 'less'} than ${b}.`),
  });
}

function mayorOMenor(rng) {
  const negativos = rng.barajar(Array.from({ length: 19 }, (_, i) => -(i + 1)));
  if (rng.azar() < 0.5) {
    const lista = negativos.slice(0, 4);
    const v = Math.max(...lista);
    return pregunta(rng, {
      enunciado: par('¿Cuál de estos números es el mayor?', 'Which of these numbers is the greatest?'),
      buena: fmt(v),
      falsas: lista.filter(n => n !== v).map(n => ({
        texto: fmt(n), error: 'compara-como-naturales',
        porque: par(`${-n} es mayor que ${-v}, pero con los negativos es al revés: ${fmt(n)} está más a la izquierda en la recta, así que es menor que ${fmt(v)}.`, `${-n} is greater than ${-v}, but with negative numbers it is the other way round: ${fmt(n)} is further to the left on the number line, so it is less than ${fmt(v)}.`),
      })),
      solucion: par(`Todos son negativos: el mayor es el que está más cerca del cero, ${fmt(v)}.`, `They are all negative: the greatest is the one closest to zero, ${fmt(v)}.`),
    });
  }
  const [a, b] = negativos.slice(0, 2).sort((x, y) => x - y);
  const p = rng.entero(1, 9);
  return pregunta(rng, {
    enunciado: par('¿Cuál de estos números es el menor?', 'Which of these numbers is the least (el menor)?'),
    buena: fmt(a),
    falsas: [
      {
        texto: fmt(b), error: 'compara-como-naturales',
        porque: par(`${-b} es menor que ${-a}, pero con los negativos es al revés: ${fmt(a)} está más a la izquierda en la recta.`, `${-b} is less than ${-a}, but with negative numbers it is the other way round: ${fmt(a)} is further to the left on the number line.`),
      },
      {
        texto: '0', error: 'cero-es-el-menor',
        porque: par(`Los negativos son menores que 0: ${fmt(a)} está a la izquierda del 0 en la recta.`, `Negative numbers are less than 0: ${fmt(a)} is to the left of 0 on the number line.`),
      },
      {
        texto: fmt(p), error: 'no-mira-el-signo',
        porque: par(`${p} es positivo, y los negativos son menores que los positivos: ${fmt(a)} es menor que ${p}.`, `${p} is positive, and negative numbers are less than positive ones: ${fmt(a)} is less than ${p}.`),
      },
    ],
    solucion: par(`El menor es el que está más a la izquierda en la recta: ${fmt(a)}, el negativo más alejado del cero.`, `The least is the one furthest to the left on the number line: ${fmt(a)}, the negative number furthest from zero.`),
  });
}

function quePrimero(rng) {
  const [a, b, c, d] = rng.barajar([2, 3, 4, 5, 6, 7, 8, 9]);
  const forma = rng.elegir(['potencia', 'parentesis', 'cuadrado', 'producto']);
  const datos = {
    potencia: () => {
      const inicio = fmt(-a), pot = elevado(fmtPar(-c), 2);
      return {
        cuenta: `${inicio} + ${b} · ${pot}`, buena: pot,
        razon: par('No hay operaciones dentro de un paréntesis, así que se empieza por la potencia', 'There is no operation inside brackets, so you start with the power'),
        falsas: [
          [`${inicio} + ${b}`, 'suma-antes', par(`La suma va la última: antes van la potencia, ${pot}, y el producto.`, `The addition goes last: the power, ${pot}, and the product go before it.`)],
          [`${b} · (${fmt(-c)})`, 'producto-antes-que-potencia', par(`El exponente es solo de ${fmt(-c)}: primero se hace ${pot}, y después se multiplica por ${b}.`, `The exponent belongs only to ${fmt(-c)}: first work out ${pot}, then multiply by ${b}.`)],
        ],
      };
    },
    parentesis: () => ({
      cuenta: `${a} ${MENOS} ${b} · (${c} ${MENOS} ${d})`, buena: `${c} ${MENOS} ${d}`,
      razon: par('Se empieza por lo que está dentro del paréntesis', 'You start with what is inside the brackets'),
      falsas: [
        [`${a} ${MENOS} ${b}`, 'resta-antes', par(`El ${b} está multiplicando al paréntesis: esa resta va la última.`, `The ${b} is multiplying the brackets: that subtraction goes last.`)],
        [`${b} · ${c}`, 'ignora-el-parentesis', par(`El ${b} multiplica a todo el paréntesis, no solo al ${c}: antes hay que hacer ${c} ${MENOS} ${d}.`, `The ${b} multiplies everything in the brackets, not only the ${c}: first you have to work out ${c} ${MENOS} ${d}.`)],
      ],
    }),
    cuadrado: () => ({
      cuenta: `${a} ${MENOS} ${elevado(`(${b} ${MENOS} ${c})`, 2)}`, buena: `${b} ${MENOS} ${c}`,
      razon: par('Se empieza por lo que está dentro del paréntesis', 'You start with what is inside the brackets'),
      falsas: [
        [`${a} ${MENOS} ${b}`, 'resta-antes', par(`El ${b} está dentro del paréntesis, y el paréntesis va antes que esa resta.`, `The ${b} is inside the brackets, and the brackets go before that subtraction.`)],
        [elevado(c, 2), 'ignora-el-parentesis', par(`El exponente es de todo el paréntesis, no solo del ${c}: antes hay que hacer ${b} ${MENOS} ${c}.`, `The exponent belongs to everything in the brackets, not only to the ${c}: first you have to work out ${b} ${MENOS} ${c}.`)],
      ],
    }),
    producto: () => ({
      cuenta: `${a} ${MENOS} ${b} · ${c} + ${d}`, buena: `${b} · ${c}`,
      razon: par('No hay paréntesis ni potencias, así que se empieza por el producto', 'There are no brackets or powers, so you start with the product'),
      falsas: [
        [`${a} ${MENOS} ${b}`, 'resta-antes', par(`Está la primera, pero el ${b} está multiplicando al ${c}: el producto va antes que la resta.`, `It comes first when you read, but the ${b} is multiplying the ${c}: the product goes before the subtraction.`)],
        [`${c} + ${d}`, 'suma-antes', par(`El ${c} está multiplicando al ${b}: el producto va antes que la suma.`, `The ${c} is multiplying the ${b}: the product goes before the addition.`)],
      ],
    }),
  }[forma]();
  return pregunta(rng, {
    enunciado: par('¿Qué se hace primero?', 'What do you do first?'),
    cuenta: datos.cuenta,
    buena: datos.buena,
    falsas: datos.falsas.map(([texto, error, porque]) => ({ texto, error, porque })),
    solucion: par(`${datos.razon.es}: ${datos.buena}.`, `${datos.razon.en}: ${datos.buena}.`),
  });
}

// ─── En contexto y en inglés ───────────────────────────────────────────────────

const grados = n => par(`${n} ${n === 1 ? 'grado' : 'grados'}`, `${n} ${n === 1 ? 'degree' : 'degrees'}`);
const plantas = n => par(`${n} ${n === 1 ? 'planta' : 'plantas'}`, `${n} ${n === 1 ? 'floor' : 'floors'}`);

// Cotas: temperaturas de −12 a 11 °C con cambios de 20 grados como mucho; edificio de la planta −4 a la 10.
const CAMBIOS = {
  sube: {
    unidad: grados,
    texto: (i, f) => par(
      `En un pueblo de montaña hay ${fmt(i)} °C al amanecer y ${fmt(f)} °C a mediodía. ¿Cuántos grados sube la temperatura?`,
      `In a mountain village it is ${fmt(i)} °C at dawn (al amanecer) and ${fmt(f)} °C at midday. How many degrees does the temperature rise (sube)?`),
  },
  baja: {
    unidad: grados,
    texto: (i, f) => par(
      `En una ciudad hay ${fmt(i)} °C por la tarde y ${fmt(f)} °C de madrugada. ¿Cuántos grados baja la temperatura?`,
      `In a city it is ${fmt(i)} °C in the afternoon and ${fmt(f)} °C at night. How many degrees does the temperature fall (baja)?`),
  },
  hotel: {
    unidad: plantas,
    texto: (i, f) => (f > i
      ? par(
        `El coche está en la planta ${fmt(i)} de un hotel y tu habitación, en la planta ${fmt(f)}. ¿Cuántas plantas subes del coche a la habitación?`,
        `Your car is on floor ${fmt(i)} of a hotel and your room is on floor ${fmt(f)}. How many floors do you go up from the car to the room?`)
      : par(
        `Tu habitación está en la planta ${fmt(i)} de un hotel y el coche, en la planta ${fmt(f)}. ¿Cuántas plantas bajas de la habitación al coche?`,
        `Your room is on floor ${fmt(i)} of a hotel and your car is on floor ${fmt(f)}. How many floors do you go down from the room to the car?`)),
  },
};

function variacion(rng) {
  const tipo = rng.elegir(['sube', 'baja', 'hotel']);
  const { unidad, texto } = CAMBIOS[tipo];
  const mismoLado = tipo !== 'hotel' && rng.azar() < 0.6;
  // `n`, el extremo de más abajo (−n); `m`, el de arriba (m, o −m si los dos son negativos).
  const { n, m } = sortear(
    () => (mismoLado
      ? { n: rng.entero(4, 12), m: rng.entero(2, 10) }
      : tipo === 'hotel' ? { n: rng.entero(2, 4), m: rng.entero(3, 10) } : { n: rng.entero(2, 9), m: rng.entero(3, 11) }),
    x => Math.abs(x.n - x.m) >= 2 && x.n !== 2 * x.m && x.m !== 2 * x.n && (!mismoLado || x.n > x.m));
  const bajo = -n, alto = mismoLado ? -m : m;
  const [inicial, final] = tipo === 'baja' || (tipo === 'hotel' && rng.azar() < 0.4) ? [alto, bajo] : [bajo, alto];
  const v = alto - bajo;
  const otra = mismoLado ? n + m : Math.abs(m - n);
  const hastaCero = k => par(
    mismoLado
      ? `De ${fmt(-k)} a 0 hay ${k}; pero aquí se va de ${fmt(inicial)} a ${fmt(final)}, sin llegar a 0.`
      : `Entre ${fmt(k === n ? -n : m)} y 0 hay ${k}, pero falta el otro trozo, entre 0 y ${fmt(k === n ? m : -n)}.`,
    mismoLado
      ? `From ${fmt(-k)} to 0 there are ${k}; but here you go from ${fmt(inicial)} to ${fmt(final)}, without reaching 0.`
      : `Between ${fmt(k === n ? -n : m)} and 0 there are ${k}, but the other part is missing, between 0 and ${fmt(k === n ? m : -n)}.`);
  return pregunta(rng, {
    enunciado: texto(inicial, final),
    buena: unidad(v),
    falsas: [
      {
        texto: unidad(otra), error: mismoLado ? 'suma-las-distancias' : 'diferencia-sin-signo',
        porque: mismoLado
          ? par(`Has sumado ${n} y ${m}; pero ${fmt(-n)} y ${fmt(-m)} están al mismo lado del cero: la distancia es ${n} ${MENOS} ${m} = ${v}.`, `You added ${n} and ${m}; but ${fmt(-n)} and ${fmt(-m)} are on the same side of zero: the distance is ${n} ${MENOS} ${m} = ${v}.`)
          : par(`Has restado ${Math.max(n, m)} ${MENOS} ${Math.min(n, m)} sin mirar los signos; pero ${fmt(-n)} y ${m} están a distinto lado del cero: hay ${n} + ${m} = ${v}.`, `You worked out ${Math.max(n, m)} ${MENOS} ${Math.min(n, m)} without looking at the signs; but ${fmt(-n)} and ${m} are on different sides of zero: there are ${n} + ${m} = ${v}.`),
      },
      { texto: unidad(n), error: 'cuenta-solo-hasta-cero', porque: hastaCero(n) },
      { texto: unidad(m), error: 'cuenta-solo-hasta-cero', porque: hastaCero(m) },
    ],
    solucion: mismoLado
      ? par(`${fmt(-n)} y ${fmt(-m)} están al mismo lado del cero. De uno a otro hay ${n} ${MENOS} ${m} = ${v}: ${unidad(v).es}.`, `${fmt(-n)} and ${fmt(-m)} are on the same side of zero. From one to the other there are ${n} ${MENOS} ${m} = ${v}: ${unidad(v).en}.`)
      : par(`Entre ${fmt(-n)} y 0 hay ${n}, y entre 0 y ${m} hay ${m}. En total, ${n} + ${m} = ${v}: ${unidad(v).es}.`, `Between ${fmt(-n)} and 0 there are ${n}, and between 0 and ${m} there are ${m}. In total, ${n} + ${m} = ${v}: ${unidad(v).en}.`),
  });
}

function restaEnIngles(rng) {
  const { a, b } = sortear(() => ({ a: rng.entero(2, 15), b: rng.elegir([1, 1, 1, -1]) * rng.entero(2, 15) }), x => x.a !== Math.abs(x.b) && x.b < x.a + 6);
  const frase = rng.elegir([`Subtract ${a} from ${fmt(b)}`, `Take ${a} away from ${fmt(b)}`]);
  const buena = `${fmt(b)} ${MENOS} ${a}`;
  return pregunta(rng, {
    enunciado: par(`¿Qué cuenta dice esta frase en inglés? «${frase}».`, `Which calculation does this sentence describe? “${frase}”.`),
    buena,
    falsas: [
      {
        texto: `${a} ${MENOS} ${fmtPar(b)}`, error: 'cambia-el-orden',
        porque: par(`Has seguido el orden de las palabras; pero «from ${fmt(b)}» dice de qué número se quita: se empieza en ${fmt(b)} y se le quita ${a}.`, `You followed the order of the words; but “from ${fmt(b)}” tells you which number you take it from: start with ${fmt(b)} and take ${a} away.`),
      },
      {
        texto: `${fmt(b)} + ${a}`, error: 'suma-en-vez-de-restar',
        porque: par(`«${frase.split(' ')[0] === 'Take' ? 'Take away' : 'Subtract'}» es restar, no sumar: a ${fmt(b)} se le quita ${a}.`, `“${frase.split(' ')[0] === 'Take' ? 'Take away' : 'Subtract'}” does not mean add (sumar): you take ${a} away from ${fmt(b)}.`),
      },
    ],
    solucion: par(`«From ${fmt(b)}» dice de qué número se quita: se empieza en ${fmt(b)} y se le quita ${a}. La cuenta es ${buena}.`, `“From ${fmt(b)}” tells you which number you take it from: start with ${fmt(b)} and take ${a} away. The calculation is ${buena}.`),
  });
}

export const PREGUNTAS = [
  { id: 'u3-potencia-con-menos', destreza: 'U3-3C-12', peso: 3, generar: potenciaConMenos },
  { id: 'u3-quitar-parentesis', destreza: 'U3-3C-18', peso: 3, generar: quitarParentesis },
  { id: 'u3-resta-o-producto', destreza: 'U3-2C-21', peso: 3, generar: restaOProducto },
  { id: 'u3-dos-signos', destreza: 'U3-2C-06', peso: 3, generar: dosSignos },
  { id: 'u3-producto-y-resta', destreza: 'U3-3A-01', peso: 3, generar: productoYResta },
  { id: 'u3-resta-negativa', destreza: 'U3-1C-11', peso: 3, generar: restaNegativa },
  { id: 'u3-que-signo', destreza: 'U3-3C-11', peso: 2, generar: queSigno },
  { id: 'u3-dentro-del-parentesis', destreza: 'U3-3C-16', peso: 2, generar: dentroDelParentesis },
  { id: 'u3-cero-y-division', destreza: 'U3-2C-20', peso: 2, generar: ceroYDivision },
  { id: 'u3-valor-absoluto', destreza: 'U3-1C-08', peso: 2, generar: valorAbsoluto },
  { id: 'u3-que-primero', destreza: 'U3-4A-01', peso: 2, generar: quePrimero },
  { id: 'u3-variacion', destreza: 'U3-4C-02', peso: 2, generar: variacion },
  { id: 'u3-resta-en-ingles', destreza: 'U3-2B-01', peso: 2, generar: restaEnIngles },
  { id: 'u3-mayor-o-menor', destreza: 'U3-1C-05', peso: 1, generar: mayorOMenor },
];
