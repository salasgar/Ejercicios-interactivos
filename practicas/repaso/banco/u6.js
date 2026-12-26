// «Repaso de todo», banco de la unidad 6 (Álgebra). El contrato está en `../comun.js`.
//
// Notación de la unidad: 3x sin punto, x y no 1x, la división con letras como fracción (x/2 con raya), 2(x + 3)
// sin punto, «·» y «:» solo entre números. Dos expresiones equivalentes (2x + 3 y 3 + 2x), o dos ecuaciones con
// la misma solución, son la misma respuesta: nunca se enfrentan (tests/practicas-repaso-u6.test.js lo comprueba
// evaluando en varios valores de x). Las ecuaciones reservadas (`es-solucion/reserva.js`, por huella) no salen.
//
// Las cuentas se escriben como texto ('x/2 − 3', '2(x + 5)') y `mat` las pasa a HTML.

import { lineal, terminosATexto, termino, aEcuacion, huella } from '../../_comun/algebra.js';
import { htmlRaya } from '../../_comun/fracciones.js';
import { numeroAEspanol, numeroAIngles } from '../../../src/ejercicios/palabras.js';
import { HUELLAS_ECUACIONES } from '../../es-solucion/reserva.js';
import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';

const MENOS = '−';
const num = n => (n < 0 ? `${MENOS}${-n}` : `${n}`);
/** Un número detrás de una operación: el negativo, entre paréntesis. */
const pz = n => (n < 0 ? `(${num(n)})` : `${n}`);
/** ' + 3' o ' − 3'. */
const mas = n => (n < 0 ? ` ${MENOS} ${-n}` : ` + ${n}`);
/** ax + b como texto: '3x + 2', '−x', '5'. */
const ax = (a, b = 0) => lineal(a, b).aTexto();
/** Una suma sin reducir: suma([5, 'x'], [3], [-2, 'x']) → '5x + 3 − 2x'. */
const suma = (...ts) => terminosATexto(ts.map(([c, l = null]) => termino(c, l)));

/** Una cuenta en HTML: la x en cursiva y las fracciones con raya: 'x/2', '1/4', '(x − 3)/2'. */
const mat = t => t
  .replace(/\(([^()]*)\)\/(\d+)|(\d*x|\d+)\/(\d+)/g, (_, a, b, c, d) => htmlRaya(a ?? c, b ?? d))
  .replace(/x([²³]?)/g, (_, e) => `<i>x</i>${e ? `<sup>${e === '²' ? 2 : 3}</sup>` : ''}`);
/** La cuenta dentro de una frase. */
const c = t => `<span class="cuenta">${mat(t)}</span>`;

const falsa = (texto, error, es, en) => ({ texto: typeof texto === 'string' ? mat(texto) : texto, error, porque: par(es, en) });

const reservada = ec => HUELLAS_ECUACIONES.has(huella(aEcuacion(ec).clave()));
/** Sortea datos hasta que valgan (`no`) y la ecuación (`ec`) no sea de las reservadas. */
function sortear(generar) {
  for (;;) { const d = generar(); if (!d.no && !reservada(d.ec)) return d; }
}

// ─── Expresiones ───────────────────────────────────────────────────────────────────────────────

/** ¿Se puede reducir? 3x + 2 no es 5x; x + x es 2x, no x². */
function noSemejantes(rng) {
  const enunciado = par('Reduce la expresión, si se puede.', 'Simplify the expression, if possible (si se puede).');
  const queda = t => par(`No se puede: se queda ${mat(t)}`, `Not possible: it stays ${mat(t)}`);
  const a = rng.entero(2, 9);
  if (rng.azar() < 0.5) {
    let b;
    do b = rng.elegir([-1, 1]) * rng.entero(2, 9); while (a + b === 0);
    const t = b > 0 && rng.azar() < 0.3 ? suma([b], [a, 'x']) : ax(a, b);
    const n = Math.abs(b);
    return pregunta(rng, {
      enunciado, cuenta: mat(t), buena: queda(t),
      falsas: [
        falsa(ax(a + b), 'suma-no-semejantes', `Has juntado ${c(ax(a))} y ${n}, y no son semejantes: el ${n} no lleva x.`,
          `You put ${c(ax(a))} and ${n} together, but they are not like terms: ${n} has no x.`),
        falsa(num(a + b), 'pierde-la-x', `Has juntado los números y has perdido la x: ${c(ax(a))} y ${n} no son semejantes.`,
          `You put the numbers together and lost the x: ${c(ax(a))} and ${n} are not like terms.`),
        falsa(ax(a * b), 'multiplica-no-semejantes', `Has multiplicado ${a} por ${n}, y ahí hay una ${b > 0 ? 'suma' : 'resta'}.`,
          `You multiplied ${a} by ${n}, but that is ${b > 0 ? 'an addition' : 'a subtraction'}.`),
      ],
      solucion: par(`${c(ax(a))} lleva x y ${n} no: no son semejantes y no se pueden juntar. Se queda ${c(t)}.`,
        `${c(ax(a))} has an x and ${n} does not: they are not like terms, so you cannot put them together. It stays ${c(t)}.`),
    });
  }
  const forma = rng.elegir(['x+x', 'ax+x', 'ax+bx', 'ax-x', 'x-ax']);
  if (forma === 'x+x' || forma === 'ax+x' || forma === 'ax+bx') {
    const veces = rng.elegir([2, 3]);
    const cs = forma === 'x+x' ? Array(veces).fill(1) : forma === 'ax+x' ? rng.barajar([a, 1]) : [a, rng.entero(2, 9)];
    const total = cs.reduce((s, k) => s + k, 0);
    const t = suma(...cs.map(k => [k, 'x']));
    const exp = cs.length === 3 ? '³' : '²';
    const mal = forma === 'x+x' ? `x${exp}` : `${total}x²`;
    return pregunta(rng, {
      enunciado, cuenta: mat(t), buena: mat(ax(total)),
      falsas: [
        falsa(mal, 'suma-da-potencia', `Has escrito una potencia, y eso sale al multiplicar x por x. Aquí se suma: ${c(`${t} = ${ax(total)}`)}.`,
          `You wrote a power, and that comes from multiplying x by x. Here you add: ${c(`${t} = ${ax(total)}`)}.`),
        falsa(num(total), 'pierde-la-x', `Has perdido la x: ${c(t)} son ${total} equis, ${c(ax(total))}.`,
          `You lost the x: ${c(t)} makes ${total} of them, ${c(ax(total))}.`),
        { texto: queda(t), error: 'no-ve-semejantes', porque: par('Sí se puede: todos los términos llevan x, así que son semejantes.', 'It is possible: every term has an x, so they are like terms.') },
        ...(forma === 'ax+x' ? [falsa(ax(a), 'olvida-el-uno', `Has olvidado la x que va sola: x es una equis más, y ${a} + 1 = ${total}.`,
          `You forgot the x on its own: x is one more x, and ${a} + 1 = ${total}.`)] : []),
      ],
      solucion: par(`Todos los términos llevan x: se suman los números de delante (x sola cuenta 1). ${cs.join(' + ')} = ${total}, así que sale ${c(ax(total))}.`,
        `Every term has an x: add the numbers in front (x on its own counts as 1). ${cs.join(' + ')} = ${total}, so you get ${c(ax(total))}.`),
    });
  }
  const k = a + 1; // de 3 a 10: 3x − x = 2x
  const [p, q] = forma === 'ax-x' ? [k, 1] : [1, k];
  const t = suma([p, 'x'], [-q, 'x']), r = p - q;
  return pregunta(rng, {
    enunciado, cuenta: mat(t), buena: mat(ax(r)),
    falsas: [
      forma === 'ax-x'
        ? falsa(num(k), 'quita-la-letra', `Has quitado la letra, y lo que se quita es una equis: de ${k} equis quedan ${k - 1}.`,
          `You took away the letter, but you take away one x: from ${k} of them, ${k - 1} are left.`)
        : falsa(ax(-r), 'signo-perdido', `Has restado al revés: es 1 ${MENOS} ${k} = ${num(r)}, y el resultado lleva el signo menos.`,
          `You subtracted the wrong way round: it is 1 ${MENOS} ${k} = ${num(r)}, so the answer has a minus sign.`),
      falsa(forma === 'ax-x' ? ax(k) : ax(-k), 'olvida-el-uno', `Has olvidado que x es una equis: la cuenta es ${p} ${MENOS} ${q} = ${num(r)}.`,
        `You forgot that x counts as 1: the calculation is ${p} ${MENOS} ${q} = ${num(r)}.`),
      { texto: queda(t), error: 'no-ve-semejantes', porque: par('Sí se puede: los dos términos llevan x, así que son semejantes.', 'It is possible: both terms have an x, so they are like terms.') },
    ],
    solucion: par(`Los dos términos llevan x: se restan los números de delante (x sola cuenta 1). ${p} ${MENOS} ${q} = ${num(r)}, así que sale ${c(ax(r))}.`,
      `Both terms have an x: subtract the numbers in front (x on its own counts as 1). ${p} ${MENOS} ${q} = ${num(r)}, so you get ${c(ax(r))}.`),
  });
}

/** 5x + 3 − 2x: las x por un lado y los números por otro. */
function reducir(rng) {
  let a, b, k;
  do {
    a = rng.entero(2, 7); b = rng.elegir([-1, 1]) * rng.entero(1, 9); k = rng.elegir([-4, -3, -2, -1, 1, 2, 3]);
  } while (a + k === 0 || a + k + b === 0 || a === k);
  const t = suma([a, 'x'], [b], [k, 'x']), r = a + k;
  const kx = ax(Math.abs(k));
  return pregunta(rng, {
    enunciado: par('Reduce la expresión.', 'Simplify the expression.'),
    cuenta: mat(t), buena: mat(ax(r, b)),
    falsas: [
      falsa(ax(r + b), 'suma-no-semejantes', `Has juntado el ${Math.abs(b)} con las x: ${c(ax(r))} y ${Math.abs(b)} no son semejantes.`,
        `You put the ${Math.abs(b)} together with the x terms: ${c(ax(r))} and ${Math.abs(b)} are not like terms.`),
      falsa(ax(a - k, b), 'signo-del-termino', `Delante de ${c(kx)} hay un ${k < 0 ? 'menos' : 'más'}: es ${a}${mas(k)} = ${num(r)}.`,
        `There is a ${k < 0 ? 'minus' : 'plus'} sign in front of ${c(kx)}: it is ${a}${mas(k)} = ${num(r)}.`),
      falsa(ax(r, -b), 'signo-del-numero', `Las x están bien, pero has cambiado el signo del ${Math.abs(b)}: delante lleva un ${b < 0 ? 'menos' : 'más'}.`,
        `The x terms are right, but you changed the sign of the ${Math.abs(b)}: it has a ${b < 0 ? 'minus' : 'plus'} sign in front.`),
    ],
    solucion: par(`Se juntan solo las x: ${a}${mas(k)} = ${num(r)}, así que son ${c(ax(r))}. El ${Math.abs(b)} se queda con su signo: ${c(ax(r, b))}.`,
      `Put together only the x terms: ${a}${mas(k)} = ${num(r)}, so they make ${c(ax(r))}. The ${Math.abs(b)} keeps its sign: ${c(ax(r, b))}.`),
  });
}

const cuantoVale = v => par(`¿Cuánto vale la expresión si ${c(`x = ${num(v)}`)}?`, `What is the value of the expression if ${c(`x = ${num(v)}`)}?`);

/** 3x + 2 con x = 4: 3x es 3 · 4, no 34. */
function valorNatural(rng) {
  const a = rng.entero(2, 5), v = rng.entero(a === 2 ? 3 : 2, 6), b = rng.entero(1, 9); // 2 · 2 no, que es igual que 2 + 2
  const forma = rng.elegir(['ax+b', 'ax+b', 'b+ax', 'b+ax', 'ax-b', 'ax-b', 'ax']);
  const signo = forma === 'ax-b' ? -1 : 1;
  const t = forma === 'ax' ? ax(a) : forma === 'b+ax' ? suma([b], [a, 'x']) : ax(a, signo * b);
  const r = a * v + (forma === 'ax' ? 0 : signo * b);
  const cuentas = forma === 'ax' ? `${a} · ${v} = ${r}`
    : forma === 'b+ax' ? `${b} + ${a} · ${v} = ${b} + ${a * v} = ${r}`
      : `${a} · ${v}${mas(signo * b)} = ${a * v}${mas(signo * b)} = ${num(r)}`;
  return preguntaNumero({
    enunciado: cuantoVale(v), cuenta: mat(t), respuesta: r,
    solucion: par(`${c(ax(a))} es ${a} · x; con x = ${v} es ${a} · ${v}, no ${a}${v}. Queda ${c(cuentas)}.`,
      `${c(ax(a))} means ${a} · x; with x = ${v} it is ${a} · ${v}, not ${a}${v}. You get ${c(cuentas)}.`),
  });
}

/** 5 − x con x = −3: el negativo, entre paréntesis. */
function valorNegativo(rng) {
  const forma = rng.elegir(['b-x', 'ax+b', 'ax-b', 'b-ax']);
  let v, b, a;
  do { v = -rng.entero(2, 5); b = rng.entero(1, 9); a = rng.entero(2, 4); } while (b === -v || (forma === 'b-ax' && a === b) || (forma === 'ax+b' && a * v + b === 0));
  if (forma === 'ax-b') b = -b;
  const n = -v;
  let t, r, falsas, cuentas;
  if (forma === 'b-x') {
    t = suma([b], [-1, 'x']); r = b + n;
    cuentas = `${b} ${MENOS} (${num(v)}) = ${b} + ${n} = ${r}`;
    falsas = [
      falsa(num(b - n), 'signo-al-sustituir', `Has restado ${n}, y x es ${num(v)}: ${c(`${b} ${MENOS} (${num(v)})`)} es ${b} + ${n}.`,
        `You subtracted ${n}, but x is ${num(v)}: ${c(`${b} ${MENOS} (${num(v)})`)} is ${b} + ${n}.`),
      falsa(num(-r), 'signo-del-resultado', `El número está bien, pero el signo no: ${b} + ${n} es positivo.`,
        `The number is right but the sign is not: ${b} + ${n} is positive.`),
      falsa(num(n - b), 'resta-al-reves', `Has hecho ${n} ${MENOS} ${b}; al restar un número negativo se suma: ${b} + ${n}.`,
        `You did ${n} ${MENOS} ${b}; subtracting a negative number means adding: ${b} + ${n}.`),
    ];
  } else if (forma === 'ax+b' || forma === 'ax-b') {
    const [luegoEs, luegoEn] = b > 0 ? ['suma', 'add'] : ['resta', 'subtract'], sigue = `${num(a * v)}${mas(b)} = ${num(a * v + b)}`;
    t = ax(a, b); r = a * v + b;
    cuentas = `${a} · (${num(v)})${mas(b)} = ${sigue}`;
    falsas = [
      falsa(num(a * n + b), 'signo-al-sustituir', `Has perdido el signo menos: x es ${num(v)}, y ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`,
        `You lost the minus sign: x is ${num(v)}, and ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`),
      falsa(num(a + v + b), 'suma-en-vez-de-multiplicar', `Has sumado ${a} y ${num(v)}, y ${c(ax(a))} es una multiplicación: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`,
        `You added ${a} and ${num(v)}, but ${c(ax(a))} is a multiplication: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`),
      falsa(num(a * v - b), 'suma-de-enteros', `${c(`${a} · (${num(v)}) = ${num(a * v)}`)} está bien, pero después se ${luegoEs} ${Math.abs(b)}: ${c(sigue)}.`,
        `${c(`${a} · (${num(v)}) = ${num(a * v)}`)} is right, but then you ${luegoEn} ${Math.abs(b)}: ${c(sigue)}.`),
    ];
  } else {
    t = suma([b], [-a, 'x']); r = b + a * n;
    cuentas = `${b} ${MENOS} ${a} · (${num(v)}) = ${b} + ${a * n} = ${r}`;
    falsas = [
      falsa(num(b - a * n), 'signo-al-sustituir', `Has perdido un signo: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}, y restar ${num(a * v)} es sumar ${a * n}.`,
        `You lost a sign: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}, and subtracting ${num(a * v)} means adding ${a * n}.`),
      falsa(num((b - a) * v), 'jerarquia-al-sustituir', `Has hecho antes la resta ${b} ${MENOS} ${a}; primero se multiplica: ${c(`${a} · (${num(v)})`)}.`,
        `You did the subtraction ${b} ${MENOS} ${a} first; you must multiply first: ${c(`${a} · (${num(v)})`)}.`),
      falsa(num(b - a + n), 'suma-en-vez-de-multiplicar', `Has restado ${a} y después ${num(v)}, y ${c(ax(a))} es una multiplicación: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`,
        `You subtracted ${a} and then ${num(v)}, but ${c(ax(a))} is a multiplication: ${c(`${a} · (${num(v)}) = ${num(a * v)}`)}.`),
    ];
  }
  return pregunta(rng, {
    enunciado: cuantoVale(v), cuenta: mat(t), buena: num(r), falsas,
    solucion: par(`Se cambia la x por ${num(v)}, entre paréntesis: ${c(cuentas)}.`, `Replace x with ${num(v)}, in brackets: ${c(cuentas)}.`),
  });
}

// ─── Del enunciado al álgebra ──────────────────────────────────────────────────────────────────

const queExpresion = (es, en, glosa) => par(`¿Qué expresión significa «${es}»?`, `Which expression means “${en}” (${glosa})?`);

/** Una operación: el doble, la mitad, tres más que, tres menos que, el siguiente… */
function traduceUna(rng) {
  const n = rng.entero(3, 12), nEs = numeroAEspanol(n), nEn = numeroAIngles(n);
  const forma = rng.elegir(['menos-que', 'menos-que', 'menos-que', 'mas-que', 'mas-que', 'n-menos', 'n-menos', 'doble', 'triple', 'mitad', 'tercio', 'siguiente', 'anterior']);
  const veces = (k, es, en, glosa, potencia, nombre) => ({
    es, en, glosa, buena: ax(k),
    falsas: [
      falsa(ax(1, k), 'por-como-mas', `Eso es «${numeroAEspanol(k)} más que un número»; ${nombre.es} es multiplicar por ${k}.`,
        `That is “${numeroAIngles(k)} more than a number”; ${nombre.en} means multiplying by ${k}.`),
      falsa(`x/${k}`, 'por-como-entre', `Eso es dividir entre ${k}; ${nombre.es} es multiplicar por ${k}.`,
        `That is dividing by ${k}; ${nombre.en} means multiplying by ${k}.`),
      falsa(`x${potencia}`, 'por-como-potencia', `Eso es una potencia; ${nombre.es} es multiplicar por ${k}.`,
        `That is a power; ${nombre.en} means multiplying by ${k}.`),
    ],
    sol: [`${nombre.es[0].toUpperCase()}${nombre.es.slice(1)} de un número se consigue multiplicándolo por ${k}: ${c(ax(k))}.`,
      `“${en[0].toUpperCase()}${en.slice(1)}” means the number multiplied by ${k}: ${c(ax(k))}.`],
  });
  const parte = (k, es, en, glosa) => ({
    es, en, glosa, buena: `x/${k}`,
    falsas: [
      falsa(ax(k), 'entre-como-por', `Eso es multiplicar por ${k}, y aquí se divide entre ${k}.`, `That is multiplying by ${k}, but here you divide by ${k}.`),
      falsa(ax(1, -k), 'entre-como-menos', `Eso es quitarle ${k} al número, y aquí se divide entre ${k}.`, `That takes ${k} away from the number, but here you divide by ${k}.`),
      falsa(ax(1, k), 'entre-como-mas', `Eso es sumarle ${k} al número, y aquí se divide entre ${k}.`, `That adds ${k} to the number, but here you divide by ${k}.`),
    ],
    sol: [`${es[0].toUpperCase()}${es.slice(1)} se calcula dividiéndolo entre ${k}: ${c(`x/${k}`)}.`, `To find ${en} you divide it by ${k}: ${c(`x/${k}`)}.`],
  });
  const F = {
    'menos-que': () => ({
      es: `${nEs} menos que un número`, en: `${nEn} less than a number`, glosa: 'less than: menos que', buena: ax(1, -n),
      falsas: [
        falsa(suma([n], [-1, 'x']), 'menos-que-al-reves', `Has restado al revés: al número se le quitan ${n}, así que la x va delante.`,
          `You subtracted the wrong way round: you take ${n} away from the number, so x goes first.`),
        falsa(ax(1, n), 'menos-como-mas', `Eso es «${nEs} más que un número», y aquí es menos.`, `That is “${nEn} more than a number”, but here it is less.`),
        falsa(ax(n), 'menos-como-por', `Eso es multiplicar el número por ${n}, y aquí se le quitan ${n}.`, `That multiplies the number by ${n}, but here you take ${n} away.`),
      ],
      sol: [`Al número, x, se le quitan ${n}: ${c(ax(1, -n))}. Por ejemplo, ${nEs} menos que 20 es 20 ${MENOS} ${n} = ${20 - n}.`,
        `You take ${n} away from the number, x: ${c(ax(1, -n))}. For example, ${nEn} less than 20 is 20 ${MENOS} ${n} = ${20 - n}.`],
    }),
    'n-menos': () => ({
      es: `${nEs} menos un número`, en: `${nEn} minus a number`, glosa: 'minus: menos', buena: suma([n], [-1, 'x']),
      falsas: [
        falsa(ax(1, -n), 'menos-que-al-reves', `Eso es «${nEs} menos que un número». Aquí se empieza en ${n} y se resta el número.`,
          `That is “${nEn} less than a number”. Here you start at ${n} and subtract the number.`),
        falsa(ax(1, n), 'menos-como-mas', `Has sumado, y aquí se resta el número: ${c(suma([n], [-1, 'x']))}.`, `You added, but here you subtract the number: ${c(suma([n], [-1, 'x']))}.`),
        falsa(ax(-n), 'menos-como-por', `Eso es multiplicar el número por ${num(-n)}, y aquí hay una resta.`, `That multiplies the number by ${num(-n)}, but here there is a subtraction.`),
      ],
      sol: [`Se empieza en ${n} y se le quita el número, x: ${c(suma([n], [-1, 'x']))}.`, `Start at ${n} and take away the number, x: ${c(suma([n], [-1, 'x']))}.`],
    }),
    'mas-que': () => ({
      es: `${nEs} más que un número`, en: `${nEn} more than a number`, glosa: 'more than: más que', buena: ax(1, n),
      falsas: [
        falsa(ax(n), 'mas-como-por', `Eso es «${nEs} veces un número», y aquí se suman ${n}.`, `That is “${nEn} times a number”, but here you add ${n}.`),
        falsa(ax(1, -n), 'mas-como-menos', `Eso es «${nEs} menos que un número», y aquí es más.`, `That is “${nEn} less than a number”, but here it is more.`),
        falsa(suma([n], [-1, 'x']), 'mas-como-menos-al-reves', `Eso es «${nEs} menos un número», y aquí se suman ${n}.`, `That is “${nEn} minus a number”, but here you add ${n}.`),
      ],
      sol: [`Al número, x, se le suman ${n}: ${c(ax(1, n))}.`, `You add ${n} to the number, x: ${c(ax(1, n))}.`],
    }),
    doble: () => veces(2, 'el doble de un número', 'twice a number', 'twice: el doble', '²', { es: 'el doble', en: '“twice”' }),
    triple: () => veces(3, 'el triple de un número', 'three times a number', 'three times: el triple', '³', { es: 'el triple', en: '“three times”' }),
    mitad: () => parte(2, 'la mitad de un número', 'half of a number', 'half: la mitad'),
    tercio: () => parte(3, 'la tercera parte de un número', 'a third of a number', 'a third: la tercera parte'),
    siguiente: () => ({
      es: 'el número siguiente a x', en: 'the number after x', glosa: 'after: después de', buena: ax(1, 1),
      falsas: [
        falsa(ax(1, -1), 'siguiente-y-anterior', 'Ese es el anterior. El siguiente se consigue sumando 1.', 'That is the number before. To get the next one, add 1.'),
        falsa(ax(2), 'siguiente-como-doble', 'Eso es el doble. El siguiente se consigue sumando 1.', 'That is twice x. To get the next number, add 1.'),
      ],
      sol: [`El siguiente se consigue sumando 1, como del 7 al 8: ${c(ax(1, 1))}.`, `To get the next number, add 1, like from 7 to 8: ${c(ax(1, 1))}.`],
    }),
    anterior: () => ({
      es: 'el número anterior a x', en: 'the number before x', glosa: 'before: antes de', buena: ax(1, -1),
      falsas: [
        falsa(ax(1, 1), 'siguiente-y-anterior', 'Ese es el siguiente. El anterior se consigue restando 1.', 'That is the next number. To get the one before, subtract 1.'),
        falsa(suma([1], [-1, 'x']), 'resta-al-reves', 'Has restado al revés: a la x se le quita 1.', 'You subtracted the wrong way round: you take 1 away from x.'),
        falsa('x/2', 'anterior-como-mitad', 'Eso es la mitad. El anterior se consigue restando 1.', 'That is half of x. To get the number before, subtract 1.'),
      ],
      sol: [`El anterior se consigue restando 1, como del 8 al 7: ${c(ax(1, -1))}.`, `To get the number before, subtract 1, like from 8 to 7: ${c(ax(1, -1))}.`],
    }),
  };
  const d = F[forma]();
  return pregunta(rng, { enunciado: queExpresion(d.es, d.en, d.glosa), buena: mat(d.buena), falsas: d.falsas, solucion: par(...d.sol) });
}

/** Dos operaciones: el doble de un número, más cinco / el doble de la suma de un número y cinco. */
function traduceDos(rng) {
  const k = rng.elegir([2, 3]);
  let n;
  do n = rng.entero(2, 9); while (n === k);
  const nEs = numeroAEspanol(n), nEn = numeroAIngles(n);
  const multEs = k === 2 ? 'el doble' : 'el triple', multEn = k === 2 ? 'twice' : 'three times', glosa = `${multEn}: ${multEs}`;
  const forma = rng.elegir(['mas', 'menos', 'suma', 'suma', 'mitad']);
  if (forma === 'suma') {
    return pregunta(rng, {
      enunciado: queExpresion(`${multEs} de la suma de un número y ${nEs}`, `${multEn} the sum of a number and ${nEn}`, `${glosa}; sum: suma`),
      buena: mat(`${k}(x + ${n})`),
      falsas: [
        falsa(ax(k, n), 'parentesis-olvidado', `Ahí solo se multiplica la x. ${multEs[0].toUpperCase()}${multEs.slice(1)} es de toda la suma, ${c(`x + ${n}`)}: hace falta un paréntesis.`,
          `There only x is multiplied. It is ${multEn} the whole sum, ${c(`x + ${n}`)}: you need brackets.`),
        falsa(ax(k * n), 'suma-no-semejantes', `Has juntado x y ${n} como si fueran ${c(ax(n))}, y ${c(`x + ${n}`)} no se puede juntar.`,
          `You put x and ${n} together as ${c(ax(n))}, but ${c(`x + ${n}`)} cannot be put together.`),
        falsa(suma([1, 'x'], [n], [k]), 'por-como-mas', `Has sumado ${k}, y ${multEs} es multiplicar por ${k}.`, `You added ${k}, but “${multEn}” means multiplying by ${k}.`),
      ],
      solucion: par(`Primero, la suma: ${c(`x + ${n}`)}. ${multEs[0].toUpperCase()}${multEs.slice(1)} de toda la suma lleva paréntesis: ${c(`${k}(x + ${n})`)}.`,
        `First, the sum: ${c(`x + ${n}`)}. To multiply the whole sum by ${k} you need brackets: ${c(`${k}(x + ${n})`)}.`),
    });
  }
  if (forma === 'mitad') {
    return pregunta(rng, {
      enunciado: queExpresion(`la mitad de un número, menos ${nEs}`, `half of a number, minus ${nEn}`, 'half: la mitad'),
      buena: mat(`x/2 ${MENOS} ${n}`),
      falsas: [
        falsa(`(x ${MENOS} ${n})/2`, 'parentesis-de-mas', `Has restado antes de dividir. Primero va la mitad, ${c('x/2')}, y después se quitan ${n}.`,
          `You subtracted before dividing. First take half, ${c('x/2')}, and then take away ${n}.`),
        falsa(ax(2, -n), 'entre-como-por', `Eso es el doble de un número, menos ${nEs}. La mitad es ${c('x/2')}.`, `That is twice a number, minus ${nEn}. Half is ${c('x/2')}.`),
        falsa(`${n} ${MENOS} x/2`, 'resta-al-reves', `Has restado al revés: a la mitad, ${c('x/2')}, se le quitan ${n}.`, `You subtracted the wrong way round: take ${n} away from half of x, ${c('x/2')}.`),
      ],
      solucion: par(`La mitad de un número es ${c('x/2')}, y después se quitan ${n}: ${c(`x/2 ${MENOS} ${n}`)}.`, `Half of a number is ${c('x/2')}, and then you take away ${n}: ${c(`x/2 ${MENOS} ${n}`)}.`),
    });
  }
  const s = forma === 'mas' ? 1 : -1, op = s > 0 ? '+' : MENOS;
  return pregunta(rng, {
    enunciado: queExpresion(`${multEs} de un número, ${s > 0 ? 'más' : 'menos'} ${nEs}`, `${multEn} a number, ${s > 0 ? 'plus' : 'minus'} ${nEn}`, glosa),
    buena: mat(ax(k, s * n)),
    falsas: [
      falsa(`${k}(x ${op} ${n})`, 'parentesis-de-mas', `Con el paréntesis también se multiplica el ${n}, y ${multEs} es solo del número.`,
        `With the brackets the ${n} is multiplied too, but only the number is multiplied by ${k}.`),
      falsa(ax(n, s * k), 'cambia-los-numeros', `Has cambiado los números de sitio: ${multEs} es ${c(ax(k))}, y ${s > 0 ? 'se suman' : 'se restan'} ${n}.`,
        `You swapped the numbers: “${multEn}” is ${c(ax(k))}, and you ${s > 0 ? 'add' : 'subtract'} ${n}.`),
      s > 0
        ? falsa(suma([1, 'x'], [k], [n]), 'por-como-mas', `Has sumado ${k}, y ${multEs} es multiplicar por ${k}: ${c(ax(k))}.`, `You added ${k}, but “${multEn}” means multiplying by ${k}: ${c(ax(k))}.`)
        : falsa(suma([n], [-k, 'x']), 'resta-al-reves', `Has restado al revés: a ${c(ax(k))} se le quitan ${n}.`, `You subtracted the wrong way round: take ${n} away from ${c(ax(k))}.`),
    ],
    solucion: par(`${multEs[0].toUpperCase()}${multEs.slice(1)} de un número es ${c(ax(k))}, y después ${s > 0 ? 'se suman' : 'se restan'} ${n}: ${c(ax(k, s * n))}.`,
      `“${multEn[0].toUpperCase()}${multEn.slice(1)} a number” is ${c(ax(k))}, and then you ${s > 0 ? 'add' : 'subtract'} ${n}: ${c(ax(k, s * n))}.`),
  });
}

// ─── Ecuaciones ────────────────────────────────────────────────────────────────────────────────

/** ¿Es x = v solución? Se sustituye y se mira si se cumple. */
function esSolucion(rng) {
  const d = sortear(() => {
    const forma = rng.elegir(['ax+b', 'ax+b', 'x+b', 'b-x']);
    const s = rng.azar() < 0.65 ? rng.entero(1, 7) : -rng.entero(1, 5);
    const a = rng.entero(2, 5), b = rng.entero(1, 9);
    const izq = forma === 'ax+b' ? ax(a, rng.azar() < 0.5 ? b : -b) : forma === 'x+b' ? ax(1, b) : suma([b], [-1, 'x']);
    const signoB = izq.includes('+') ? b : -b;
    const vale = forma === 'ax+b' ? x => a * x + signoB : forma === 'x+b' ? x => x + b : x => b - x;
    const sustituye = forma === 'ax+b' ? x => `${a} · ${pz(x)}${mas(signoB)}` : forma === 'x+b' ? x => `${num(x)} + ${b}` : x => `${b} ${MENOS} ${pz(x)}`;
    return { ec: `${izq} = ${num(vale(s))}`, s, vale, sustituye };
  });
  const verdad = rng.azar() < 0.5;
  const v = verdad ? d.s : rng.elegir([-d.s, d.s + 1, d.s - 1].filter(x => x !== 0));
  const da = d.vale(v), pide = d.vale(d.s);
  const cuenta = `${d.sustituye(v)} = ${num(da)}`;
  return verdaderoFalso(rng, {
    enunciado: par(`${c(`x = ${num(v)}`)} es solución de esta ecuación.`, `${c(`x = ${num(v)}`)} is a solution of this equation.`),
    cuenta: mat(d.ec), verdad, error: verdad ? 'no-la-da-por-buena' : 'la-da-por-buena',
    solucion: verdad
      ? par(`Se cambia la x por ${num(v)}: ${c(cuenta)}. Da ${num(da)}, como el otro lado: sí es solución.`, `Replace x with ${num(v)}: ${c(cuenta)}. You get ${num(da)}, the same as the other side: it is a solution.`)
      : par(`Se cambia la x por ${num(v)}: ${c(cuenta)}. Da ${num(da)} y tenía que dar ${num(pide)}: no es solución.`, `Replace x with ${num(v)}: ${c(cuenta)}. You get ${num(da)} and it should be ${num(pide)}: it is not a solution.`),
  });
}

/** De un paso: x + 9 = 4, x − 3 = 5, 3x = 12, −2x = 8, x/2 = 6 y 12x = 3. */
function unPaso(rng) {
  const forma = rng.elegir(['suma', 'suma', 'resta', 'producto', 'producto', 'negativo', 'cociente', 'cociente', 'fraccion']);
  const d = sortear(() => {
    if (forma === 'suma') {
      const a = rng.entero(2, 9); let b;
      do b = rng.entero(1, 12); while (b === a);
      return { ec: `x + ${a} = ${b}`, a, b };
    }
    if (forma === 'resta') {
      const a = rng.entero(2, 9); let b;
      do b = rng.entero(1, 12); while (b === a);
      return { ec: `x ${MENOS} ${a} = ${b}`, a, b };
    }
    if (forma === 'producto') { const a = rng.entero(2, 9), s = rng.entero(a === 2 ? 3 : 2, 9); return { ec: `${a}x = ${a * s}`, a, s, b: a * s }; }
    if (forma === 'negativo') { const a = rng.entero(2, 5), s = rng.elegir([-1, 1]) * rng.entero(2, 6); return { ec: `${ax(-a)} = ${num(-a * s)}`, a, s, b: -a * s }; }
    if (forma === 'cociente') { const n = rng.entero(2, 5); return { ec: `x/${n} = ${rng.entero(n === 2 ? 3 : 2, 9)}`, n }; }
    const b = rng.entero(2, 5), k = rng.entero(2, 5);
    return { ec: `${b * k}x = ${b}`, b, k };
  });
  const X = t => `x = ${t}`;
  let buena, falsas, sol;
  if (forma === 'suma') {
    const { a, b } = d, s = b - a;
    buena = num(s);
    falsas = [
      falsa(X(num(b + a)), 'transponer-sin-signo', `Has sumado el ${a}: lo que suma pasa al otro lado restando, ${b} ${MENOS} ${a}.`, `You added ${a}: what is added moves to the other side as a subtraction, ${b} ${MENOS} ${a}.`),
      falsa(X(num(-s)), 'signo-de-la-solucion', `Has restado al revés: es ${b} ${MENOS} ${a} = ${num(s)}.`, `You subtracted the wrong way round: it is ${b} ${MENOS} ${a} = ${num(s)}.`),
      falsa(X(num(-b - a)), 'suma-y-cambia-signo', `Has sumado ${b} y ${a}, y hay que restar: ${b} ${MENOS} ${a} = ${num(s)}.`, `You added ${b} and ${a}, but you have to subtract: ${b} ${MENOS} ${a} = ${num(s)}.`),
    ];
    sol = [`El ${a} suma, así que pasa restando: ${c(`x = ${b} ${MENOS} ${a} = ${num(s)}`)}. Se comprueba: ${c(`${num(s)} + ${a} = ${b}`)}.`,
      `The ${a} is added, so it moves across as a subtraction: ${c(`x = ${b} ${MENOS} ${a} = ${num(s)}`)}. Check: ${c(`${num(s)} + ${a} = ${b}`)}.`];
  } else if (forma === 'resta') {
    const { a, b } = d, s = b + a;
    buena = num(s);
    falsas = [
      falsa(X(num(b - a)), 'transponer-sin-signo', `Has restado el ${a}: lo que resta pasa al otro lado sumando, ${b} + ${a}.`, `You subtracted ${a}: what is subtracted moves to the other side as an addition, ${b} + ${a}.`),
      falsa(X(num(a - b)), 'resta-al-reves', `Has hecho ${a} ${MENOS} ${b}; el ${a} está restando y pasa sumando: ${b} + ${a}.`, `You did ${a} ${MENOS} ${b}; the ${a} is subtracted, so it moves across as an addition: ${b} + ${a}.`),
      falsa(X(num(-s)), 'signo-de-la-solucion', `El número está bien, pero el signo no: ${b} + ${a} es positivo.`, `The number is right but the sign is not: ${b} + ${a} is positive.`),
    ];
    sol = [`El ${a} resta, así que pasa sumando: ${c(`x = ${b} + ${a} = ${s}`)}. Se comprueba: ${c(`${s} ${MENOS} ${a} = ${b}`)}.`,
      `The ${a} is subtracted, so it moves across as an addition: ${c(`x = ${b} + ${a} = ${s}`)}. Check: ${c(`${s} ${MENOS} ${a} = ${b}`)}.`];
  } else if (forma === 'producto') {
    const { a, s, b } = d;
    buena = num(s);
    falsas = [
      falsa(X(num(b - a)), 'pasar-factor-restando', `Has restado ${a}, pero el ${a} multiplica a la x: pasa dividiendo, ${b} : ${a}.`, `You subtracted ${a}, but ${a} multiplies x: it moves across as a division, ${b} : ${a}.`),
      falsa(X(num(b * a)), 'multiplicar-en-vez-de-dividir', `Has multiplicado por ${a}; el ${a} multiplica a la x y pasa dividiendo, ${b} : ${a}.`, `You multiplied by ${a}; the ${a} multiplies x, so it moves across as a division, ${b} : ${a}.`),
      falsa(X(num(-s)), 'signo-de-mas', `Has cambiado el signo: ${b} : ${a} es positivo.`, `You changed the sign: ${b} : ${a} is positive.`),
    ];
    sol = [`El ${a} multiplica, así que pasa dividiendo: ${c(`x = ${b} : ${a} = ${s}`)}. Se comprueba: ${c(`${a} · ${s} = ${b}`)}.`,
      `The ${a} multiplies, so it moves across as a division: ${c(`x = ${b} : ${a} = ${s}`)}. Check: ${c(`${a} · ${s} = ${b}`)}.`];
  } else if (forma === 'negativo') {
    const { a, s, b } = d;
    buena = num(s);
    falsas = [
      falsa(X(num(-s)), 'signo-al-dividir', `Has dividido entre ${a} y es entre ${num(-a)}: ${c(`${num(b)} : (${num(-a)}) = ${num(s)}`)}.`, `You divided by ${a}, but it is by ${num(-a)}: ${c(`${num(b)} : (${num(-a)}) = ${num(s)}`)}.`),
      falsa(X(num(b + a)), 'pasar-factor-restando', `Has sumado ${a}, pero el ${num(-a)} multiplica a la x: pasa dividiendo.`, `You added ${a}, but ${num(-a)} multiplies x: it moves across as a division.`),
      falsa(X(num(b - a)), 'pasar-factor-restando', `Has restado ${a}, pero el ${num(-a)} multiplica a la x: pasa dividiendo.`, `You subtracted ${a}, but ${num(-a)} multiplies x: it moves across as a division.`),
    ];
    sol = [`El ${num(-a)} multiplica, así que pasa dividiendo, con su signo: ${c(`x = ${num(b)} : (${num(-a)}) = ${num(s)}`)}.`,
      `The ${num(-a)} multiplies, so it moves across as a division, with its sign: ${c(`x = ${num(b)} : (${num(-a)}) = ${num(s)}`)}.`];
  } else if (forma === 'cociente') {
    const n = d.n, r = Number(d.ec.split(' = ')[1]), s = n * r;
    buena = num(s);
    falsas = [
      falsa(X(num(r + n)), 'pasar-divisor-sumando', `Has sumado ${n}, pero el ${n} divide a la x: pasa multiplicando, ${r} · ${n}.`, `You added ${n}, but x is divided by ${n}: it moves across as a multiplication, ${r} · ${n}.`),
      falsa(X(num(r - n)), 'pasar-divisor-restando', `Has restado ${n}, pero el ${n} divide a la x: pasa multiplicando, ${r} · ${n}.`, `You subtracted ${n}, but x is divided by ${n}: it moves across as a multiplication, ${r} · ${n}.`),
      ...(r % n === 0 ? [falsa(X(num(r / n)), 'dividir-en-vez-de-multiplicar', `Has dividido entre ${n} otra vez; el ${n} divide a la x y pasa multiplicando, ${r} · ${n}.`, `You divided by ${n} again; x is divided by ${n}, so it moves across as a multiplication, ${r} · ${n}.`)] : []),
    ];
    sol = [`El ${n} divide, así que pasa multiplicando: ${c(`x = ${r} · ${n} = ${s}`)}. Se comprueba: ${c(`${s} : ${n} = ${r}`)}.`,
      `The ${n} divides, so it moves across as a multiplication: ${c(`x = ${r} · ${n} = ${s}`)}. Check: ${c(`${s} : ${n} = ${r}`)}.`];
  } else {
    const { b, k } = d, a = b * k;
    buena = `1/${k}`;
    falsas = [
      falsa(X(num(k)), 'invertir-coeficiente', `Has dividido al revés: es ${b} entre ${a}, no ${a} entre ${b}.`, `You divided the wrong way round: it is ${b} divided by ${a}, not ${a} divided by ${b}.`),
      falsa(X(num(b - a)), 'pasar-factor-restando', `Has restado ${a}, pero el ${a} multiplica a la x: pasa dividiendo.`, `You subtracted ${a}, but ${a} multiplies x: it moves across as a division.`),
      falsa(X(num(a - b)), 'pasar-factor-restando', `Has hecho ${a} ${MENOS} ${b}, pero el ${a} multiplica a la x: pasa dividiendo.`, `You did ${a} ${MENOS} ${b}, but ${a} multiplies x: it moves across as a division.`),
    ];
    sol = [`El ${a} multiplica, así que pasa dividiendo: ${c(`x = ${b}/${a} = 1/${k}`)}. Se divide entre el número que va con la x, aunque sea el mayor.`,
      `The ${a} multiplies, so it moves across as a division: ${c(`x = ${b}/${a} = 1/${k}`)}. You divide by the number that goes with x, even if it is the bigger one.`];
  }
  return pregunta(rng, { enunciado: par('Resuelve la ecuación.', 'Solve the equation.'), cuenta: mat(d.ec), buena: mat(X(buena)), falsas, solucion: par(...sol) });
}

/** Pasar al otro lado: qué ecuación queda. */
function pasar(rng) {
  const forma = rng.elegir(['suma', 'suma', 'resta', 'resta', 'factor', 'divisor', 'con-x', 'con-x']);
  const d = sortear(() => {
    if (forma === 'factor') { const a = rng.entero(2, 9), r = a * rng.entero(a === 2 ? 3 : 2, 9); return { a, r, ec: `${a}x = ${r}` }; }
    if (forma === 'divisor') { const n = rng.entero(2, 6), r = rng.entero(n === 2 ? 3 : 2, 9); return { n, r, ec: `x/${n} = ${r}`, no: r === n }; }
    if (forma === 'con-x') { const q = rng.entero(2, 5), dif = rng.entero(2, 4), r = dif * rng.entero(2, 6); return { a: q + dif, q, r, ec: `${q + dif}x = ${q}x + ${r}` }; }
    const a = rng.entero(2, 6), s = rng.entero(2, 6), b = rng.entero(2, 9), r = forma === 'suma' ? a * s + b : a * s - b;
    return { a, b, r, ec: `${ax(a, forma === 'suma' ? b : -b)} = ${r}`, no: r < 1 || r === b || a === b };
  });
  let que, buena, falsas, sol;
  if (forma === 'suma' || forma === 'resta') {
    const { a, b, r } = d, mio = forma === 'suma' ? '+' : MENOS, otro = forma === 'suma' ? MENOS : '+';
    const A = ax(a);
    que = [`el ${b}`, `the ${b}`];
    buena = `${A} = ${r} ${otro} ${b}`;
    const regla = forma === 'suma'
      ? ['Lo que suma pasa restando', 'What is added moves across as a subtraction'] : ['Lo que resta pasa sumando', 'What is subtracted moves across as an addition'];
    falsas = [
      falsa(`${A} = ${r} ${mio} ${b}`, 'transponer-sin-signo', `Has pasado el ${b} con el mismo signo. ${regla[0]}: ${r} ${otro} ${b}.`, `You moved ${b} with the same sign. ${regla[1]}: ${r} ${otro} ${b}.`),
      falsa(`${A} = ${b} ${MENOS} ${r}`, 'resta-al-reves', `El ${r} ya estaba al otro lado y no cambia de signo: es ${r} ${otro} ${b}.`, `The ${r} was already on the other side and keeps its sign: it is ${r} ${otro} ${b}.`),
      falsa(`x = ${r} ${otro} ${b}`, 'pierde-el-coeficiente', `Has perdido el ${a} que multiplica a la x: queda ${c(A)}, no x.`, `You lost the ${a} that multiplies x: it is ${c(A)}, not x.`),
    ];
    sol = [`${regla[0]}. El ${b} pasa al otro lado y queda ${c(buena)}.`, `${regla[1]}. The ${b} moves to the other side and you get ${c(buena)}.`];
  } else if (forma === 'factor') {
    const { a, r } = d;
    que = [`el ${a}`, `the ${a}`];
    buena = `x = ${r} : ${a}`;
    falsas = [
      falsa(`x = ${r} ${MENOS} ${a}`, 'pasar-factor-restando', `El ${a} no está sumando, está multiplicando a la x: pasa dividiendo.`, `The ${a} is not added, it multiplies x: it moves across as a division.`),
      falsa(`x = ${r} · ${a}`, 'multiplicar-en-vez-de-dividir', `Has pasado el ${a} multiplicando, igual que estaba. Tiene que pasar dividiendo.`, `You moved ${a} as a multiplication, just as it was. It has to move across as a division.`),
      falsa(`x = ${a} : ${r}`, 'invertir-coeficiente', `Has dividido al revés: es ${r} entre ${a}.`, `You divided the wrong way round: it is ${r} divided by ${a}.`),
    ];
    sol = [`Lo que multiplica pasa dividiendo. El ${a} pasa al otro lado y queda ${c(buena)}.`, `What multiplies moves across as a division. The ${a} moves to the other side and you get ${c(buena)}.`];
  } else if (forma === 'divisor') {
    const { n, r } = d;
    que = [`el ${n}`, `the ${n}`];
    buena = `x = ${r} · ${n}`;
    falsas = [
      falsa(`x = ${r} : ${n}`, 'dividir-en-vez-de-multiplicar', `Has pasado el ${n} dividiendo, igual que estaba. Tiene que pasar multiplicando.`, `You moved ${n} as a division, just as it was. It has to move across as a multiplication.`),
      falsa(`x = ${r} ${MENOS} ${n}`, 'pasar-divisor-restando', `El ${n} no está sumando, está dividiendo a la x: pasa multiplicando.`, `The ${n} is not added, it divides x: it moves across as a multiplication.`),
      falsa(`x = ${r} + ${n}`, 'pasar-divisor-sumando', `El ${n} no está restando, está dividiendo a la x: pasa multiplicando.`, `The ${n} is not subtracted, it divides x: it moves across as a multiplication.`),
    ];
    sol = [`Lo que divide pasa multiplicando. El ${n} pasa al otro lado y queda ${c(buena)}.`, `What divides moves across as a multiplication. The ${n} moves to the other side and you get ${c(buena)}.`];
  } else {
    const { a, q, r } = d, Q = ax(q), A = ax(a);
    que = [c(Q), c(Q)];
    buena = `${A} ${MENOS} ${Q} = ${r}`;
    falsas = [
      falsa(`${A} + ${Q} = ${r}`, 'transponer-sin-signo', `Has pasado ${c(Q)} con el mismo signo. Suma, así que pasa restando.`, `You moved ${c(Q)} with the same sign. It is added, so it moves across as a subtraction.`),
      falsa(`${A} ${MENOS} ${q} = ${r}`, 'pierde-la-x', `Has perdido la x: lo que pasa es ${c(Q)} entero, no solo el ${q}.`, `You lost the x: the whole ${c(Q)} moves across, not just the ${q}.`),
      falsa(`${Q} ${MENOS} ${A} = ${r}`, 'resta-al-reves', `${c(A)} ya estaba en ese lado y no cambia de signo; el que cambia es ${c(Q)}.`, `${c(A)} was already on that side and keeps its sign; the one that changes is ${c(Q)}.`),
    ];
    sol = [`Lo que suma pasa restando, también si lleva x. ${c(Q)} pasa al otro lado y queda ${c(buena)}.`, `What is added moves across as a subtraction, also when it has an x. ${c(Q)} moves to the other side and you get ${c(buena)}.`];
  }
  return pregunta(rng, {
    enunciado: par(`Pasamos ${que[0]} al otro lado. ¿Qué ecuación queda?`, `We move ${que[1]} to the other side. Which equation do we get?`),
    cuenta: mat(d.ec), buena: mat(buena), falsas, solucion: par(...sol),
  });
}

/** De dos pasos: 2x + 1 = 7; y con la x restando: 9 − x = 15. */
function dosPasos(rng) {
  const d = sortear(() => {
    if (rng.azar() < 0.25) {
      const b = rng.entero(2, 12), s = rng.azar() < 0.5 ? rng.entero(1, 8) : -rng.entero(2, 8);
      return { restando: true, b, s, r: b - s, ec: `${suma([b], [-1, 'x'])} = ${num(b - s)}` };
    }
    const a = rng.entero(2, 5), s = rng.azar() < 0.75 ? rng.entero(2, 8) : -rng.entero(1, 5);
    let b;
    do b = rng.elegir([-1, 1]) * rng.entero(1, 9); while (Math.abs(b) === a);
    return { a, b, s, r: a * s + b, ec: `${ax(a, b)} = ${num(a * s + b)}` };
  });
  const { a, b, s, r } = d;
  return preguntaNumero({
    enunciado: par('Resuelve la ecuación. ¿Cuánto vale x?', 'Solve the equation. What is x?'),
    cuenta: mat(d.ec), respuesta: s,
    solucion: d.restando
      ? par(`La x está restando: pasa al otro lado sumando, y el ${num(r)} pasa ${r < 0 ? 'sumando' : 'restando'}. Queda ${c(`x = ${b} ${MENOS} ${pz(r)} = ${num(s)}`)}. Se comprueba: ${c(`${b} ${MENOS} ${pz(s)} = ${num(r)}`)}.`,
        `The x is subtracted: it moves across as an addition, and ${num(r)} moves across as ${r < 0 ? 'an addition' : 'a subtraction'}. You get ${c(`x = ${b} ${MENOS} ${pz(r)} = ${num(s)}`)}. Check: ${c(`${b} ${MENOS} ${pz(s)} = ${num(r)}`)}.`)
      : par(`Primero pasa el ${Math.abs(b)}, ${b > 0 ? 'restando' : 'sumando'}: ${c(`${ax(a)} = ${num(r)}${mas(-b)} = ${num(a * s)}`)}. Después el ${a}, dividiendo: ${c(`x = ${num(a * s)} : ${a} = ${num(s)}`)}.`,
        `First move the ${Math.abs(b)}, as ${b > 0 ? 'a subtraction' : 'an addition'}: ${c(`${ax(a)} = ${num(r)}${mas(-b)} = ${num(a * s)}`)}. Then the ${a}, as a division: ${c(`x = ${num(a * s)} : ${a} = ${num(s)}`)}.`),
  });
}

// ─── Paréntesis y denominadores ────────────────────────────────────────────────────────────────

const quitaParentesis = par('¿Cómo queda al quitar el paréntesis?', 'What do you get when you remove the brackets?');

/** 3(x − 2) = 3x − 6 y −2(x − 3) = −2x + 6. */
function parentesis(rng) {
  const k = rng.azar() < 0.65 ? rng.entero(2, 6) : -rng.entero(2, 4);
  const p = rng.elegir([1, 1, 2, 3]), n = rng.elegir([-1, 1]) * rng.entero(2, 7), m = Math.abs(n);
  const A = k * p, B = k * n;
  const cx = `${num(k)} · ${ax(p)}`;
  const cuentaN = `${num(k)} · ${pz(n)} = ${num(B)}`;
  return pregunta(rng, {
    enunciado: quitaParentesis, cuenta: mat(`${num(k)}(${ax(p, n)})`), buena: mat(ax(A, B)),
    falsas: [
      falsa(ax(A, n), 'distribuir-solo-primero', `Has multiplicado solo la x. El ${m} también está dentro del paréntesis: ${c(cuentaN)}.`, `You multiplied only the x. The ${m} is inside the brackets too: ${c(cuentaN)}.`),
      falsa(ax(A, -B), 'signo-del-segundo', `El segundo signo no está bien: ${c(cuentaN)}.`, `The second sign is not right: ${c(cuentaN)}.`),
      falsa(ax(p, B), 'multiplica-solo-el-numero', `Has multiplicado solo el ${m}. La x también: ${c(`${cx} = ${ax(A)}`)}.`, `You multiplied only the ${m}. The x is multiplied too: ${c(`${cx} = ${ax(A)}`)}.`),
      ...(k > 0 && A + B !== 0 ? [falsa(ax(A + B), 'suma-no-semejantes', `Has juntado ${c(ax(A))} y ${Math.abs(B)}, y no son semejantes.`, `You put ${c(ax(A))} and ${Math.abs(B)} together, but they are not like terms.`)] : []),
    ],
    solucion: par(`El ${num(k)} multiplica a todo lo de dentro: ${c(`${cx} = ${ax(A)}`)} y ${c(cuentaN)}. Queda ${c(ax(A, B))}.`,
      `The ${num(k)} multiplies everything inside: ${c(`${cx} = ${ax(A)}`)} and ${c(cuentaN)}. You get ${c(ax(A, B))}.`),
  });
}

/** 7 − (x − 3) = 7 − x + 3: el menos cambia todos los signos de dentro. */
function parentesisMenos(rng) {
  const p = rng.elegir([1, 1, 2, 3]), n = rng.elegir([-1, 1]) * rng.entero(2, 9), m = Math.abs(n);
  const b = rng.azar() < 0.3 ? null : rng.entero(2, 9);
  const forma = (q, r) => suma(...(b === null ? [] : [[b]]), [q, 'x'], [r]);
  const P = ax(p);
  return pregunta(rng, {
    enunciado: quitaParentesis, cuenta: mat(`${b === null ? MENOS : `${b} ${MENOS} `}(${ax(p, n)})`), buena: mat(forma(-p, -n)),
    falsas: [
      falsa(forma(-p, n), 'signo-solo-primero', `Has cambiado solo el signo de ${c(P)}. El menos de delante cambia también el del ${m}.`, `You changed only the sign of ${c(P)}. The minus in front changes the sign of the ${m} too.`),
      falsa(forma(p, -n), 'signo-solo-segundo', `Has cambiado solo el signo del ${m}. El menos de delante cambia también el de ${c(P)}.`, `You changed only the sign of the ${m}. The minus in front changes the sign of ${c(P)} too.`),
      falsa(forma(p, n), 'olvida-el-menos', 'Has quitado el paréntesis como si delante hubiera un más. Hay un menos, y cambia todos los signos de dentro.', 'You removed the brackets as if there were a plus in front. There is a minus, and it changes every sign inside.'),
    ],
    solucion: par(`Con un menos delante cambian todos los signos de dentro: ${c(ax(p, n))} pasa a ${c(ax(-p, -n))}. Queda ${c(forma(-p, -n))}.`,
      `A minus in front changes every sign inside: ${c(ax(p, n))} becomes ${c(ax(-p, -n))}. You get ${c(forma(-p, -n))}.`),
  });
}

const PAREJAS = [[2, 3], [2, 5], [3, 4], [3, 5], [2, 4], [3, 6], [2, 6], [2, 8], [4, 6], [6, 9], [4, 10], [6, 8]];
const mcm = (a, b) => { let m = Math.max(a, b); while (m % a || m % b) m++; return m; };

/** Quitar denominadores: por qué número se multiplica, o qué queda al multiplicar todo. */
function denominadores(rng) {
  if (rng.azar() < 0.5) {
    const d = sortear(() => {
      const [a, b] = rng.barajar(rng.elegir(PAREJAS)), m = mcm(a, b);
      return { a, b, m, ec: `x/${a} + x/${b} = ${(m / a + m / b) * rng.entero(1, 2)}` };
    });
    const { a, b, m } = d, mayor = Math.max(a, b), menor = Math.min(a, b);
    const noVale = (t, q) => [`Con ${t} no se quitan los dos denominadores: ${t} no es múltiplo de ${q}. El menor que vale es ${m}.`,
      `${t} does not clear both denominators: ${t} is not a multiple of ${q}. The smallest one that works is ${m}.`];
    const falsas = [falsa(num(a + b), 'suma-los-denominadores', ...(q => [`Has sumado los denominadores. ${noVale(a + b, q)[0]}`, `You added the denominators. ${noVale(a + b, q)[1]}`])((a + b) % a ? a : b))];
    falsas.push(falsa(num(menor), 'un-solo-denominador', ...noVale(menor, mayor)));
    if (m !== mayor) falsas.push(falsa(num(mayor), 'un-solo-denominador', ...noVale(mayor, menor)));
    if (m !== a * b) {
      falsas.push(falsa(num(a * b), 'producto-no-es-el-menor', `Con ${a * b} también se quitan, pero no es el menor: basta con ${m}, el m.c.m. de ${a} y ${b}.`,
        `${a * b} works too, but it is not the smallest: ${m}, the LCM of ${a} and ${b}, is enough.`));
    }
    return pregunta(rng, {
      enunciado: par('Queremos quitar los denominadores. ¿Cuál es el menor número por el que podemos multiplicar los dos lados?', 'We want to clear the denominators. What is the smallest number we can multiply both sides by?'),
      cuenta: mat(d.ec), buena: num(m), falsas,
      solucion: par(`Se multiplica por el m.c.m. de los denominadores. El m.c.m. de ${a} y ${b} es ${m}.`, `You multiply by the LCM of the denominators. The LCM of ${a} and ${b} is ${m}.`),
    });
  }
  const d = sortear(() => {
    const n = rng.entero(2, 6), b = rng.elegir([-1, 1]) * rng.entero(1, 6);
    let r;
    do r = rng.entero(2, 9); while (r === Math.abs(b) || r === n);
    return { n, b, r, ec: `x/${n}${mas(b)} = ${r}` };
  });
  const { n, b, r } = d, m = Math.abs(b);
  return pregunta(rng, {
    enunciado: par(`Multiplicamos los dos lados por ${n}. ¿Qué ecuación queda?`, `We multiply both sides by ${n}. Which equation do we get?`),
    cuenta: mat(d.ec), buena: mat(`x${mas(n * b)} = ${n * r}`),
    falsas: [
      falsa(`x${mas(b)} = ${n * r}`, 'mcm-solo-denominadores', `El ${m} no tiene denominador, pero también se multiplica: ${n} · ${m} = ${n * m}.`, `The ${m} has no denominator, but it is multiplied too: ${n} · ${m} = ${n * m}.`),
      falsa(`x${mas(n * b)} = ${r}`, 'multiplica-un-solo-lado', `Has multiplicado solo un lado. El ${r} también se multiplica: ${n} · ${r} = ${n * r}.`, `You multiplied only one side. The ${r} is multiplied too: ${n} · ${r} = ${n * r}.`),
      falsa(`x${mas(b)} = ${r}`, 'borra-el-denominador', `Has borrado el denominador sin multiplicar lo demás: ${n} · ${m} = ${n * m} y ${n} · ${r} = ${n * r}.`, `You just deleted the denominator. The rest is multiplied too: ${n} · ${m} = ${n * m} and ${n} · ${r} = ${n * r}.`),
    ],
    solucion: par(`Se multiplican por ${n} todos los términos: ${c(`x/${n}`)} pasa a x, el ${m} pasa a ${n * m} y el ${r} pasa a ${n * r}. Queda ${c(`x${mas(n * b)} = ${n * r}`)}.`,
      `Every term is multiplied by ${n}: ${c(`x/${n}`)} becomes x, ${m} becomes ${n * m} and ${r} becomes ${n * r}. You get ${c(`x${mas(n * b)} = ${n * r}`)}.`),
  });
}

// ─── Problemas ─────────────────────────────────────────────────────────────────────────────────

const VECES = { 2: ['el doble', 'twice', 'el doble'], 3: ['el triple', 'three times', 'el triple'] };

/** Qué ecuación cuenta lo que dice un problema corto. Cotas de cada contexto, en el test. */
function problema(rng) {
  const forma = rng.elegir(['reparto', 'reparto', 'pienso', 'edades', 'consecutivos', 'cajas']);
  const d = sortear(() => {
    if (forma === 'reparto') {
      const k = rng.elegir([2, 3]), s = rng.entero(6, 30), T = (k + 1) * s, [vEs, vEn, glosa] = VECES[k];
      return {
        ec: `x + ${k}x = ${T}`,
        es: `Yo tengo ${c('x')} cromos y mi prima tiene ${vEs}. Entre los dos tenemos ${T}.`,
        en: `I have ${c('x')} stickers and my cousin has ${vEn} as many (${glosa}). Altogether (en total) we have ${T}.`,
        falsas: [
          falsa(`${k}x = ${T}`, 'olvida-una-parte', `${c(`${k}x`)} son solo los cromos de mi prima: faltan los míos, x.`, `${c(`${k}x`)} is only my cousin’s stickers: mine, x, are missing.`),
          falsa(`x + ${k} = ${T}`, 'olvida-una-parte', `Has puesto ${k} en vez de los cromos de mi prima: ${vEs} de x es ${c(`${k}x`)}.`, `You wrote ${k} instead of my cousin’s stickers: ${vEn} x is ${c(`${k}x`)}.`),
          falsa(`x + x + ${k} = ${T}`, 'por-como-mas', `${c(`x + ${k}`)} serían ${k} cromos más que yo; ${vEs} es ${c(`${k}x`)}.`, `${c(`x + ${k}`)} would be ${k} more than me; ${vEn} as many is ${c(`${k}x`)}.`),
        ],
        sol: [`Yo tengo x, y mi prima, ${c(`${k}x`)}. Entre los dos: ${c(`x + ${k}x = ${T}`)}.`, `I have x, and my cousin has ${c(`${k}x`)}. Altogether: ${c(`x + ${k}x = ${T}`)}.`],
      };
    }
    if (forma === 'pienso') {
      const a = rng.entero(2, 5), s = rng.entero(3, 12);
      let b;
      do b = rng.entero(2, 9); while (b === a);
      const T = a * s + b;
      return {
        ec: `${a}x + ${b} = ${T}`,
        es: `Pienso un número, ${c('x')}. Lo multiplico por ${a} y después sumo ${b}. Me da ${T}.`,
        en: `I think of a number, ${c('x')}. I multiply it by ${a} and then I add ${b}. The result is ${T}.`,
        falsas: [
          falsa(`${a}(x + ${b}) = ${T}`, 'parentesis-de-mas', `Ahí se suma ${b} antes de multiplicar. Primero se multiplica: ${c(`${a}x`)}.`, `There you add ${b} before multiplying. You multiply first: ${c(`${a}x`)}.`),
          falsa(`${b}x + ${a} = ${T}`, 'cambia-los-numeros', `Has cambiado los números de sitio: se multiplica por ${a} y se suma ${b}.`, `You swapped the numbers: you multiply by ${a} and add ${b}.`),
          falsa(`x + ${a} + ${b} = ${T}`, 'por-como-mas', `Has sumado ${a}, y el número se multiplica por ${a}: ${c(`${a}x`)}.`, `You added ${a}, but the number is multiplied by ${a}: ${c(`${a}x`)}.`),
        ],
        sol: [`Al multiplicar x por ${a} sale ${c(`${a}x`)}, y al sumar ${b}, ${c(`${a}x + ${b}`)}. Eso es igual a ${T}: ${c(`${a}x + ${b} = ${T}`)}.`,
          `Multiplying x by ${a} gives ${c(`${a}x`)}, and adding ${b} gives ${c(`${a}x + ${b}`)}. That is equal to ${T}: ${c(`${a}x + ${b} = ${T}`)}.`],
      };
    }
    if (forma === 'edades') {
      const s = rng.entero(11, 15), n = rng.entero(2, 8), T = 2 * s + n;
      return {
        ec: `x + x + ${n} = ${T}`,
        es: `Yo tengo ${c('x')} años y mi hermana tiene ${n} más que yo. Entre los dos sumamos ${T} años.`,
        en: `I am ${c('x')} years old and my sister is ${n} years older than me (${n} años mayor que yo). Our ages add up to (suman) ${T}.`,
        falsas: [
          falsa(`x + ${n} = ${T}`, 'olvida-una-parte', `${c(`x + ${n}`)} es solo la edad de mi hermana: falta la mía, x.`, `${c(`x + ${n}`)} is only my sister’s age: my age, x, is missing.`),
          falsa(`x + ${n}x = ${T}`, 'mas-como-por', `${c(`${n}x`)} sería ${n} veces mi edad; ${n} años más es ${c(`x + ${n}`)}.`, `${c(`${n}x`)} would be ${n} times my age; ${n} years older is ${c(`x + ${n}`)}.`),
          falsa(`x + x ${MENOS} ${n} = ${T}`, 'mas-como-menos', `${c(`x ${MENOS} ${n}`)} sería si mi hermana fuera menor; tiene ${n} años más: ${c(`x + ${n}`)}.`, `${c(`x ${MENOS} ${n}`)} would be a younger sister; she is ${n} years older: ${c(`x + ${n}`)}.`),
        ],
        sol: [`Yo tengo x, y mi hermana, ${c(`x + ${n}`)}. Las dos edades suman ${T}: ${c(`x + x + ${n} = ${T}`)}.`, `I am x, and my sister is ${c(`x + ${n}`)}. The two ages add up to ${T}: ${c(`x + x + ${n} = ${T}`)}.`],
      };
    }
    if (forma === 'consecutivos') {
      const s = rng.entero(5, 40), T = 2 * s + 1;
      return {
        ec: `x + x + 1 = ${T}`,
        es: `Dos números consecutivos suman ${T}. El menor es ${c('x')}.`,
        en: `Two consecutive (consecutivos, seguidos) numbers add up to (suman) ${T}. The smaller one is ${c('x')}.`,
        falsas: [
          falsa(`x + 2x = ${T}`, 'siguiente-como-doble', `${c('2x')} es el doble de x; el siguiente es ${c('x + 1')}.`, `${c('2x')} is twice x; the next number is ${c('x + 1')}.`),
          falsa(`x + 1 = ${T}`, 'olvida-una-parte', `${c('x + 1')} es solo el número mayor: falta sumarle el menor, x.`, `${c('x + 1')} is only the bigger number: the smaller one, x, is missing.`),
          falsa(`x + x ${MENOS} 1 = ${T}`, 'siguiente-y-anterior', `${c(`x ${MENOS} 1`)} es el anterior, y x es el menor: el otro es ${c('x + 1')}.`, `${c(`x ${MENOS} 1`)} is the number before, but x is the smaller one: the other is ${c('x + 1')}.`),
        ],
        sol: [`El menor es x y el siguiente es ${c('x + 1')}. Los dos suman ${T}: ${c(`x + x + 1 = ${T}`)}.`, `The smaller one is x and the next one is ${c('x + 1')}. They add up to ${T}: ${c(`x + x + 1 = ${T}`)}.`],
      };
    }
    const k = rng.entero(3, 6), s = rng.entero(6, 12);
    let n;
    do n = rng.entero(2, 5); while (n === k);
    const T = k * s + n;
    return {
      ec: `${k}x + ${n} = ${T}`,
      es: `Tengo ${k} cajas con ${c('x')} lápices cada una y ${n} lápices sueltos. En total son ${T} lápices.`,
      en: `I have ${k} boxes with ${c('x')} pencils each (cada una) and ${n} loose (sueltos) pencils. That is ${T} pencils altogether (en total).`,
      falsas: [
        falsa(`${k + n}x = ${T}`, 'suma-no-semejantes', `Has juntado ${k} y ${n}, pero los ${n} lápices sueltos no son cajas: ${c(`${k}x + ${n}`)}.`, `You put ${k} and ${n} together, but the ${n} loose pencils are not boxes: ${c(`${k}x + ${n}`)}.`),
        falsa(`${n}x + ${k} = ${T}`, 'cambia-los-numeros', `Has cambiado los números de sitio: hay ${k} cajas y ${n} lápices sueltos.`, `You swapped the numbers: there are ${k} boxes and ${n} loose pencils.`),
        falsa(`x + ${n} = ${T}`, 'olvida-una-parte', `Ahí solo cuentas una caja, y hay ${k}: ${c(`${k}x`)}.`, `There you count only one box, but there are ${k}: ${c(`${k}x`)}.`),
      ],
      sol: [`En ${k} cajas hay ${c(`${k}x`)} lápices, y con los ${n} sueltos son ${T}: ${c(`${k}x + ${n} = ${T}`)}.`, `In ${k} boxes there are ${c(`${k}x`)} pencils, and with the ${n} loose ones that makes ${T}: ${c(`${k}x + ${n} = ${T}`)}.`],
    };
  });
  return pregunta(rng, {
    enunciado: par(`${d.es} ¿Qué ecuación es?`, `${d.en} Which equation is it?`),
    buena: mat(d.ec), falsas: d.falsas, solucion: par(...d.sol),
  });
}

export const PREGUNTAS = [
  { id: 'u6-no-semejantes', destreza: 'U6-1C-15', peso: 3, generar: noSemejantes },
  { id: 'u6-reducir', destreza: 'U6-1C-14', peso: 2, generar: reducir },
  { id: 'u6-valor-natural', destreza: 'U6-1C-05', peso: 2, generar: valorNatural },
  { id: 'u6-valor-negativo', destreza: 'U6-1C-06', peso: 3, generar: valorNegativo },
  { id: 'u6-traduce-una', destreza: 'U6-1A-01', peso: 3, generar: traduceUna },
  { id: 'u6-traduce-dos', destreza: 'U6-1A-02', peso: 2, generar: traduceDos },
  { id: 'u6-es-solucion', destreza: 'U6-2C-02', peso: 1, generar: esSolucion },
  { id: 'u6-un-paso', destreza: 'U6-2C-08', peso: 2, generar: unPaso },
  { id: 'u6-pasar-al-otro-lado', destreza: 'U6-2C-09', peso: 3, generar: pasar },
  { id: 'u6-dos-pasos', destreza: 'U6-2C-09', peso: 2, generar: dosPasos },
  { id: 'u6-parentesis', destreza: 'U6-3C-06', peso: 3, generar: parentesis },
  { id: 'u6-parentesis-menos', destreza: 'U6-3C-07', peso: 3, generar: parentesisMenos },
  { id: 'u6-denominadores', destreza: 'U6-3C-12', peso: 2, generar: denominadores },
  { id: 'u6-problema', destreza: 'U6-4C-01', peso: 2, generar: problema },
];
