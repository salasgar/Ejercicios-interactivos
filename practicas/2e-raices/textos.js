// Textos propios de «Raíces cuadradas», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en `api.t`.
// Producto con «·», nunca «×»; división con «:»; el menos es U+2212. Las explicaciones («No lo sé» y feedback) son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { MENOS, fmt } from '../_comun/enteros.js';
import { aTexto, decimal } from '../_comun/decimales.js';
import {
  radicandoEj1, raizEntera, decimasEj3, truncadoEj3, raizEj4, radicandoEj4, contextoEj5, areaEj5,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const pot = (b, e) => `${b}<sup>${e}</sup>`;
/** √49 con un número solo (como la infografía y las demás prácticas del tema); √(7²), √(−9) o √(36 · 25) con paréntesis. */
export const raiz = x => (/^\d+$/.test(String(x)) ? `√${x}` : `√(${x})`);
/** 10000 → «10 000» (es) o «10,000» (en); hasta 9999, sin separar. */
const miles = (n, idioma) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, idioma === 'en' ? ',' : ' ') : String(n));

// --- La expresión de cada ítem, en HTML ----------------------------------------------

export function expresion1(it) {
  return it.tipo === 'raiz' ? raiz(radicandoEj1(it)) : `x<sup>2</sup> = ${radicandoEj1(it)}`;
}

export function expresion2(it) {
  if (it.tipo === 'raiz-cuad') return raiz(pot(it.a, 2));
  if (it.tipo === 'cuad-raiz') return `(${raiz(it.a)})<sup>2</sup>`;
  return raiz(`${MENOS}${it.a}`);
}

/** Una opción de ejercicio 2: un número o «no existe». */
export const opcion2 = (valor, { tt }) => (valor === null ? tt(TX.ej2.no_existe) : fmt(valor));

export const expresion3 = it => raiz(it.n);

export const factorizado = fs => fs.map(([p, e]) => pot(p, e)).join(' · ');

export function expresion4(it) {
  if (it.tipo === 'fact') return raiz(factorizado(it.fs));
  if (it.tipo === 'prod') return raiz(`${it.a * it.a} · ${it.b * it.b}`);
  return raiz(`${(it.b * it.s) ** 2} : ${it.b * it.b}`);
}

// --- Textos ---------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: 'Raíz exacta y x² = a', en: 'Exact roots and x² = a' }, detalle: { es: 'Calcula la raíz y las soluciones de x² = a', en: 'Work out the root and the solutions of x² = a' } },
    { nombre: { es: 'Operaciones inversas', en: 'Inverse operations' }, detalle: { es: 'Elevar al cuadrado y sacar la raíz se deshacen', en: 'Squaring and taking the root undo each other' } },
    { nombre: { es: 'Entre dos enteros', en: 'Between two whole numbers' }, detalle: { es: 'Raíces que no son exactas', en: 'Roots that are not exact' } },
    { nombre: { es: 'Raíz de un producto', en: 'Root of a product' }, detalle: { es: 'Divide los exponentes entre 2', en: 'Divide the indices by 2' } },
    { nombre: { es: 'La raíz en un contexto', en: 'Roots in context' }, detalle: { es: 'El lado de un cuadrado de área conocida', en: 'The side of a square of known area' } },
  ],
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
  },
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>La <strong>raíz cuadrada</strong> de un número es el número (positivo) que, elevado al cuadrado, da el primero: <strong>√49 = 7</strong>, porque 7<sup>2</sup> = 49.</p>
        <p>La ecuación <strong>x<sup>2</sup> = 49</strong> pide todos los números que al cuadrado dan 49: son <strong>dos</strong>, 7 y −7, porque (−7)<sup>2</sup> = 49 también. Se escribe <strong>x = 7 o x = −7</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>The <strong>square root</strong> of a number is the (positive) number that, squared, gives the first one: <strong>√49 = 7</strong>, because 7<sup>2</sup> = 49.</p>
        <p>The equation <strong>x<sup>2</sup> = 49</strong> asks for all the numbers whose square is 49: there are <strong>two</strong>, 7 and −7, because (−7)<sup>2</sup> = 49 too. You write <strong>x = 7 or x = −7</strong>.</p>`,
    },
    pregunta_raiz: { es: 'Calcula la raíz cuadrada.', en: 'Work out the square root.' },
    pregunta_ecuacion: { es: 'Resuelve la ecuación. Escribe las dos soluciones, en cualquier orden.', en: 'Solve the equation. Write the two solutions, in any order.' },
    campo: { es: 'Raíz', en: 'Root' },
    x1: { es: 'Primera solución', en: 'First solution' },
    x2: { es: 'Segunda solución', en: 'Second solution' },
    o: { es: 'o', en: 'or' },
    paso_raiz: {
      es: (n, r) => `Buscamos el número positivo que elevado al cuadrado da ${cuenta(n)}: ${cuenta(`${r}<sup>2</sup> = ${n}`)}`,
      en: (n, r) => `We look for the positive number whose square is ${cuenta(n)}: ${cuenta(`${r}<sup>2</sup> = ${n}`)}`,
    },
    paso_ecuacion: {
      es: (n, r) => `Buscamos los números que al cuadrado dan ${cuenta(n)}: ${cuenta(`${r}<sup>2</sup> = ${n}`)} y también ${cuenta(`(${MENOS}${r})<sup>2</sup> = ${n}`)}`,
      en: (n, r) => `We look for the numbers whose square is ${cuenta(n)}: ${cuenta(`${r}<sup>2</sup> = ${n}`)} and also ${cuenta(`(${MENOS}${r})<sup>2</sup> = ${n}`)}`,
    },
    dos: { es: 'Son dos soluciones: la positiva y la negativa', en: 'There are two solutions: the positive one and the negative one' },
    solo_positiva: { es: 'La raíz cuadrada (el símbolo √) es siempre la positiva', en: 'The square root (the √ sign) is always the positive one' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Elevar al cuadrado y sacar la raíz cuadrada son <strong>operaciones inversas</strong>: una deshace la otra.</p>
        <p><strong>√(7<sup>2</sup>) = 7</strong> y <strong>(√10)<sup>2</sup> = 10</strong>.</p>
        <p>Un cuadrado nunca es negativo, así que la raíz cuadrada de un número negativo <strong>no existe</strong>: √(−9) no existe.</p>`,
      en: `<h2>How it works</h2>
        <p>Squaring and taking the square root are <strong>inverse operations</strong>: each one undoes the other.</p>
        <p><strong>√(7<sup>2</sup>) = 7</strong> and <strong>(√10)<sup>2</sup> = 10</strong>.</p>
        <p>A square is never negative, so the square root of a negative number <strong>does not exist</strong>: √(−9) does not exist.</p>`,
    },
    pregunta: { es: '¿Cuánto vale?', en: 'What is its value?' },
    no_existe: { es: 'No existe', en: 'It does not exist' },
    raiz_cuad: {
      es: a => `La raíz cuadrada deshace el cuadrado: ${cuenta(`√(${a}<sup>2</sup>) = ${a}`)}`,
      en: a => `The square root undoes the square: ${cuenta(`√(${a}<sup>2</sup>) = ${a}`)}`,
    },
    cuad_raiz: {
      es: a => `El cuadrado deshace la raíz cuadrada: ${cuenta(`(${raiz(a)})<sup>2</sup> = ${a}`)}`,
      en: a => `The square undoes the square root: ${cuenta(`(${raiz(a)})<sup>2</sup> = ${a}`)}`,
    },
    negativo: {
      es: a => `Ningún número elevado al cuadrado da ${cuenta(`${MENOS}${a}`)} (un cuadrado nunca es negativo): la raíz cuadrada de un número negativo no existe`,
      en: a => `No number squared gives ${cuenta(`${MENOS}${a}`)} (a square is never negative): the square root of a negative number does not exist`,
    },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Si un número no es un cuadrado perfecto, su raíz no es exacta, pero se puede situar entre dos enteros consecutivos. Para √20: 4<sup>2</sup> = 16 y 5<sup>2</sup> = 25, y 16 &lt; 20 &lt; 25, así que <strong>4 &lt; √20 &lt; 5</strong>.</p>
        <p>Para <strong>aproximar a las décimas</strong> se prueba con números con una cifra decimal y se <strong>redondea</strong> (no se corta): √20 = 4,47…, y la segunda cifra decimal es 7, así que se sube: √20 ≈ <strong>4,5</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>If a number is not a perfect square, its root is not exact, but you can place it between two consecutive whole numbers. For √20: 4<sup>2</sup> = 16 and 5<sup>2</sup> = 25, and 16 &lt; 20 &lt; 25, so <strong>4 &lt; √20 &lt; 5</strong>.</p>
        <p>To <strong>approximate to the tenths</strong> you try numbers with one decimal place and you <strong>round</strong> (you don’t just cut): √20 = 4.47…, and the second decimal is 7, so you round up: √20 ≈ <strong>4.5</strong>.</p>`,
    },
    pregunta_entre: { es: '¿Entre qué dos enteros consecutivos está la raíz?', en: 'Between which two consecutive whole numbers is the root?' },
    pregunta_decimas: { es: 'Aproxima la raíz a las décimas (redondea, no cortes).', en: 'Approximate the root to the tenths (round, don’t cut).' },
    campo: { es: 'Aproximación', en: 'Approximation' },
    par: { es: (k, k1) => `entre ${k} y ${k1}`, en: (k, k1) => `between ${k} and ${k1}` },
    paso_entre: {
      es: (n, k) => `Buscamos los cuadrados perfectos más cercanos a ${cuenta(n)}: ${cuenta(`${k}<sup>2</sup> = ${k * k}`)} y ${cuenta(`${k + 1}<sup>2</sup> = ${(k + 1) ** 2}`)}. Como ${k * k} &lt; ${n} &lt; ${(k + 1) ** 2}, la raíz está entre ${k} y ${k + 1}`,
      en: (n, k) => `We look for the perfect squares closest to ${cuenta(n)}: ${cuenta(`${k}<sup>2</sup> = ${k * k}`)} and ${cuenta(`${k + 1}<sup>2</sup> = ${(k + 1) ** 2}`)}. Since ${k * k} &lt; ${n} &lt; ${(k + 1) ** 2}, the root is between ${k} and ${k + 1}`,
    },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>La raíz de un producto es el producto de las raíces: <strong>√(36 · 25) = √36 · √25 = 6 · 5 = 30</strong>. Con un cociente, igual: √(100 : 4) = 10 : 2 = 5.</p>
        <p>Si el número está <strong>factorizado</strong> con exponentes pares, la raíz divide cada exponente entre 2: <strong>√(2<sup>4</sup> · 3<sup>2</sup>) = 2<sup>2</sup> · 3 = 12</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>The root of a product is the product of the roots: <strong>√(36 · 25) = √36 · √25 = 6 · 5 = 30</strong>. With a quotient, the same: √(100 : 4) = 10 : 2 = 5.</p>
        <p>If the number is <strong>factorised</strong> with even indices, the root divides each index by 2: <strong>√(2<sup>4</sup> · 3<sup>2</sup>) = 2<sup>2</sup> · 3 = 12</strong>.</p>`,
    },
    pregunta: { es: 'Calcula la raíz.', en: 'Work out the root.' },
    campo: { es: 'Raíz', en: 'Root' },
    fact: {
      es: 'Se divide cada exponente entre 2 (son todos pares) y se multiplica',
      en: 'Divide each index by 2 (they are all even) and multiply',
    },
    prod: {
      es: 'La raíz de un producto es el producto de las raíces',
      en: 'The root of a product is the product of the roots',
    },
    coc: {
      es: 'La raíz de un cociente es el cociente de las raíces',
      en: 'The root of a quotient is the quotient of the roots',
    },
  },
  ej5: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>El área de un cuadrado es <strong>lado · lado = lado<sup>2</sup></strong>. Para hallar el lado a partir del área, se hace la operación inversa: <strong>lado = √(área)</strong>.</p>
        <p>Ejemplo: un cuadrado de 49 m<sup>2</sup> tiene de lado √49 = <strong>7 m</strong>. Fíjate en la unidad: el área va en m<sup>2</sup> y el lado en m.</p>`,
      en: `<h2>How it works</h2>
        <p>The area of a square is <strong>side · side = side<sup>2</sup></strong>. To find the side from the area, you do the inverse operation: <strong>side = √(area)</strong>.</p>
        <p>Example: a square of 49 m<sup>2</sup> has a side of √49 = <strong>7 m</strong>. Look at the unit: the area is in m<sup>2</sup> and the side is in m.</p>`,
    },
    campo: { es: 'Lado', en: 'Side' },
    huerto: {
      es: A => `Un huerto cuadrado tiene ${miles(A, 'es')} m<sup>2</sup> de superficie. ¿Cuánto mide su lado?`,
      en: A => `A square vegetable garden has an area of ${miles(A, 'en')} m<sup>2</sup>. How long is its side?`,
    },
    baldosa: {
      es: A => `Una baldosa cuadrada tiene ${miles(A, 'es')} cm<sup>2</sup> de superficie. ¿Cuánto mide su lado?`,
      en: A => `A square tile has an area of ${miles(A, 'en')} cm<sup>2</sup>. How long is its side?`,
    },
    plaza: {
      es: A => `Una plaza cuadrada tiene ${miles(A, 'es')} m<sup>2</sup> de superficie. ¿Cuánto mide su lado?`,
      en: A => `A square plaza has an area of ${miles(A, 'en')} m<sup>2</sup>. How long is its side?`,
    },
    paso: {
      es: (A, L, u) => `El lado es la raíz cuadrada del área: ${cuenta(`${raiz(A).replace(String(A), miles(A, 'es'))} = ${L}`)}, porque ${cuenta(`${L}<sup>2</sup> = ${miles(A, 'es')}`)}. La unidad del lado es ${u}`,
      en: (A, L, u) => `The side is the square root of the area: ${cuenta(`${raiz(A).replace(String(A), miles(A, 'en'))} = ${L}`)}, because ${cuenta(`${L}<sup>2</sup> = ${miles(A, 'en')}`)}. The unit of the side is ${u}`,
    },
  },
};

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

export function explica1(it, { tt }) {
  const n = radicandoEj1(it);
  const x = TX.ej1;
  if (it.tipo === 'raiz') {
    return `${lista([`${tt(x.paso_raiz)(n, it.r)}.`, `${tt(x.solo_positiva)}.`])}${final(tt, cuenta(it.r))}`;
  }
  return `${lista([`${tt(x.paso_ecuacion)(n, it.r)}.`, `${tt(x.dos)}.`])}${final(tt, cuenta(`x = ${it.r} ${tt(x.o)} x = ${MENOS}${it.r}`))}`;
}

export function explica2(it, { tt }) {
  const x = TX.ej2;
  let paso;
  let res;
  if (it.tipo === 'raiz-cuad') { paso = tt(x.raiz_cuad)(it.a); res = cuenta(it.a); }
  else if (it.tipo === 'cuad-raiz') { paso = tt(x.cuad_raiz)(it.a); res = cuenta(it.a); }
  else { paso = tt(x.negativo)(it.a); res = tt({ es: '«no existe»', en: '“it does not exist”' }); }
  return `${lista([`${paso}.`])}${final(tt, res)}`;
}

export function explica3(it, { tt, idioma }) {
  const x = TX.ej3;
  const k = raizEntera(it.n);
  if (it.tipo === 'entre') {
    return `${lista([`${tt(x.paso_entre)(it.n, k)}.`])}${final(tt, cuenta(tt(x.par)(k, k + 1)))}`;
  }
  const t = decimasEj3(it.n);
  const trunc = truncadoEj3(it.n);
  const sube = t !== trunc;
  const masCerca = tt({
    es: `${it.n} está más cerca de ${aTexto(decimal(sube ? (trunc + 1) ** 2 : trunc * trunc, 2), 'es')}`,
    en: `${it.n} is closer to ${aTexto(decimal(sube ? (trunc + 1) ** 2 : trunc * trunc, 2), 'en')}`,
  });
  const pasos = [
    `${tt({ es: `La raíz está entre ${k} y ${k + 1}`, en: `The root is between ${k} and ${k + 1}` })}.`,
    `${tt({ es: 'Probamos con una cifra decimal', en: 'We try one decimal place' })}: ${cuenta(`${aTexto(decimal(trunc, 1), idioma)}<sup>2</sup> = ${aTexto(decimal(trunc * trunc, 2), idioma)}`)} ${tt({ es: 'y', en: 'and' })} ${cuenta(`${aTexto(decimal(trunc + 1, 1), idioma)}<sup>2</sup> = ${aTexto(decimal((trunc + 1) ** 2, 2), idioma)}`)}. ${masCerca}.`,
  ];
  return `${lista(pasos)}${final(tt, cuenta(aTexto(decimal(t, 1), idioma)))}`;
}

export function explica4(it, { tt }) {
  const x = TX.ej4;
  const r = raizEj4(it);
  let cuentaTxt;
  if (it.tipo === 'fact') {
    const partes = it.fs.map(([p, e]) => (e / 2 === 1 ? `${p}` : pot(p, e / 2)));
    const factores = it.fs.map(([p, e]) => pot(p, e / 2)).join(' · ');
    cuentaTxt = `${expresion4(it)} = ${partes.join(' · ')} = ${r}`;
    if (factores === partes.join(' · ')) cuentaTxt = `${expresion4(it)} = ${factores} = ${r}`;
  } else if (it.tipo === 'prod') {
    cuentaTxt = `${expresion4(it)} = ${raiz(it.a * it.a)} · ${raiz(it.b * it.b)} = ${it.a} · ${it.b} = ${r}`;
  } else {
    cuentaTxt = `${expresion4(it)} = ${raiz((it.b * it.s) ** 2)} : ${raiz(it.b * it.b)} = ${it.b * it.s} : ${it.b} = ${r}`;
  }
  return `${lista([`${tt(x[it.tipo])}.`, `${cuenta(cuentaTxt)}.`])}${final(tt, cuenta(r))}`;
}

export function explica5(it, { tt }) {
  const c = contextoEj5(it);
  return `${lista([`${tt(TX.ej5.paso)(areaEj5(it), it.lado, c.unidad)}.`])}${final(tt, cuenta(`${it.lado} ${c.unidad}`))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------

/** Fallo: lo que escribió el alumno (ya formateado), qué ha pasado (si el error tiene nombre) y la explicación del ítem. */
export function feedback(suya, explicacion, { tt }, pista = null) {
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista ? `<p class="pista">${tt(pista)}.</p>` : ''}${explicacion}`;
}

// --- Qué ha pasado: una frase por error con nombre, con los números del ítem -------------------
// Regla 4 de las prácticas: el feedback de un fallo dice qué ha pasado, no solo cómo se hace (tarea 75, revisión de ENT).
const P = (es, en) => ({ es, en });
const c2 = x => `${x}<sup>2</sup>`;

/** La frase del error `id` en el ejercicio `ej` con los números del ítem, o null (error sin nombre). */
export function pistaError(ej, it, id) {
  if (ej === 1) {
    const n = radicandoEj1(it);
    const r = it.r;
    if (it.tipo === 'raiz') {
      return {
        'raiz-negativa': P(`La raíz cuadrada (el símbolo √) es siempre la positiva: ${raiz(n)} = ${r}, no ${MENOS}${r}`, `The square root (the √ sign) is always the positive one: ${raiz(n)} = ${r}, not ${MENOS}${r}`),
        'copia-el-numero': P(`Has escrito el mismo número de dentro: la raíz es el número que multiplicado por sí mismo da ${n}`, `You wrote the same number that is inside: the root is the number that times itself gives ${n}`),
        'mitad-en-vez-de-raiz': P(`Has calculado la mitad (${n} : 2): la raíz es el número que multiplicado por sí mismo da ${n}`, `You worked out half (${n} : 2): the root is the number that times itself gives ${n}`),
      }[id] ?? null;
    }
    return {
      'una-sola-solucion': P(`Falta una solución: ${c2(r)} = ${n} y también ${c2(`(${MENOS}${r})`)} = ${n}`, `One solution is missing: ${c2(r)} = ${n} and also ${c2(`(${MENOS}${r})`)} = ${n}`),
      'copia-el-numero': P(`${c2('x')} = ${n} no es x = ${n}: x es el número que al cuadrado da ${n}`, `${c2('x')} = ${n} does not mean x = ${n}: x is the number whose square is ${n}`),
      'mitad-en-vez-de-raiz': P(`Has calculado la mitad (${n} : 2): x es el número que al cuadrado da ${n}`, `You worked out half (${n} : 2): x is the number whose square is ${n}`),
    }[id] ?? null;
  }
  if (ej === 2) {
    const a = it.a;
    const x = raizEntera(a);
    return {
      'cree-que-no-existe': it.tipo === 'raiz-cuad'
        ? P(`Sí existe: ${c2(a)} = ${a * a} es positivo, y su raíz es ${a}`, `It does exist: ${c2(a)} = ${a * a} is positive, and its root is ${a}`)
        : P(`Sí existe: ${a} es positivo, así que ${raiz(a)} existe`, `It does exist: ${a} is positive, so ${raiz(a)} exists`),
      'raiz-de-negativo-da-negativo': P(`Un negativo al cuadrado da positivo: ${c2(`(${MENOS}${x})`)} = ${x * x}; ningún número al cuadrado da ${MENOS}${a}`, `A negative number squared is positive: ${c2(`(${MENOS}${x})`)} = ${x * x}; no number squared gives ${MENOS}${a}`),
      'ignora-el-signo': P(`Has quitado el menos: ${raiz(`${MENOS}${a}`)} no es ${raiz(a)}, y ningún número al cuadrado da ${MENOS}${a}`, `You dropped the minus sign: ${raiz(`${MENOS}${a}`)} is not ${raiz(a)}, and no number squared gives ${MENOS}${a}`),
      'eleva-en-vez-de-raiz': P(`Has calculado ${c2(a)} = ${a * a} y no has sacado la raíz: la raíz deshace el cuadrado`, `You worked out ${c2(a)} = ${a * a} and did not take the root: the root undoes the square`),
      'eleva-dos-veces': P(`Has elevado ${a} al cuadrado sin sacar antes la raíz: el cuadrado deshace la raíz`, `You squared ${a} without taking the root first: the square undoes the root`),
      'dobla-en-vez-de-operar': P(`Has multiplicado ${a} · 2: elevar al cuadrado no es multiplicar por 2`, `You multiplied ${a} · 2: squaring is not multiplying by 2`),
    }[id] ?? null;
  }
  if (ej === 3) {
    const n = it.n;
    const k = raizEntera(n);
    return {
      'elige-el-par-anterior': P(`Te has quedado corto: ${c2(k)} = ${k * k} ya es menor que ${n}`, `Too low: ${c2(k)} = ${k * k} is already less than ${n}`),
      'elige-el-par-siguiente': P(`Te has pasado: ${c2(k + 1)} = ${(k + 1) ** 2} ya es mayor que ${n}`, `Too high: ${c2(k + 1)} = ${(k + 1) ** 2} is already greater than ${n}`),
      'no-redondea-a-las-decimas': P(`Se pide con una sola cifra decimal: ${raiz(n)} está entre ${k} y ${k + 1}`, `It asks for one decimal place only: ${raiz(n)} is between ${k} and ${k + 1}`),
      'trunca-en-vez-de-redondear': P(`Has cortado en vez de redondear: la segunda cifra decimal de ${raiz(n)} es 5 o más, así que la primera sube`, `You cut instead of rounding: the second decimal place of ${raiz(n)} is 5 or more, so the first one goes up`),
      'da-un-entero': P(`Se pide a las décimas, con una cifra decimal: ${raiz(n)} está entre ${k} y ${k + 1}`, `It asks for one decimal place: ${raiz(n)} is between ${k} and ${k + 1}`),
    }[id] ?? null;
  }
  if (ej === 4) {
    if (it.tipo === 'fact') {
      return {
        'no-divide-los-exponentes': P(`Has calculado el número de dentro (${radicandoEj4(it)}) sin sacar la raíz: cada exponente se divide entre 2`, `You worked out the number inside (${radicandoEj4(it)}) without taking the root: each index is divided by 2`),
        'olvida-los-exponentes': P(`Has quitado los exponentes: no desaparecen, se dividen entre 2 (${it.fs.map(([p, e]) => `${e} : 2 = ${e / 2}`).join(', ')})`, `You dropped the indices: they do not disappear, they are divided by 2 (${it.fs.map(([p, e]) => `${e} : 2 = ${e / 2}`).join(', ')})`),
        'divide-solo-un-exponente': P(`Has dividido entre 2 solo el exponente del ${it.fs[0][0]}: se dividen todos`, `You divided only the index of ${it.fs[0][0]} by 2: all of them are divided`),
      }[id] ?? null;
    }
    if (it.tipo === 'prod') {
      return {
        'suma-las-raices': P(`Has sumado las raíces (${it.a} + ${it.b}): la raíz de un producto es el producto de las raíces, ${it.a} · ${it.b}`, `You added the roots (${it.a} + ${it.b}): the root of a product is the product of the roots, ${it.a} · ${it.b}`),
        'no-extrae-la-raiz': P(`Has calculado ${it.a * it.a} · ${it.b * it.b} = ${radicandoEj4(it)}, pero falta sacar la raíz`, `You worked out ${it.a * it.a} · ${it.b * it.b} = ${radicandoEj4(it)}, but you still have to take the root`),
      }[id] ?? null;
    }
    const num = it.b * it.s;
    return {
      'resta-las-raices': P(`Has restado las raíces (${num} − ${it.b}): la raíz de un cociente es el cociente de las raíces, ${num} : ${it.b}`, `You subtracted the roots (${num} − ${it.b}): the root of a quotient is the quotient of the roots, ${num} : ${it.b}`),
      'no-extrae-la-raiz': P(`Has hecho la división (${num * num} : ${it.b * it.b} = ${it.s * it.s}), pero falta sacar la raíz`, `You did the division (${num * num} : ${it.b * it.b} = ${it.s * it.s}), but you still have to take the root`),
      'raiz-del-numerador-sin-dividir': P(`${raiz(num * num)} = ${num} está bien, pero falta dividir entre ${raiz(it.b * it.b)} = ${it.b}`, `${raiz(num * num)} = ${num} is right, but you still have to divide by ${raiz(it.b * it.b)} = ${it.b}`),
    }[id] ?? null;
  }
  const A = areaEj5(it);
  return {
    'da-el-area': P(`${A} es el área: el lado es el número que multiplicado por sí mismo da ${A}`, `${A} is the area: the side is the number that times itself gives ${A}`),
    'area-entre-2': P(`Has dividido el área entre 2 (${A} : 2): el lado es la raíz cuadrada del área`, `You divided the area by 2 (${A} : 2): the side is the square root of the area`),
    'area-entre-4': P(`Has dividido el área entre 4 (${A} : 4), como si fuera un perímetro: el lado es la raíz cuadrada del área`, `You divided the area by 4 (${A} : 4), as if it were a perimeter: the side is the square root of the area`),
  }[id] ?? null;
}
