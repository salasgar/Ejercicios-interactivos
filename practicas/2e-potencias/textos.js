// Textos propios de «Potencias y sus propiedades», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan
// en `api.t`. Producto con «·», nunca «×»; división con «:»; el menos es U+2212. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { MENOS, fmt, fmtPar } from '../_comun/enteros.js';
import { valorEj1, exponenteEj2, respuestaEj3, exponenteEj4, mismoValor, errorEj1, errorEj2, errorEj3, errorEj4 } from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
export const pot = (b, e) => `${b}<sup>${e}</sup>`;
/** Base negativa entre paréntesis, para los HTML de este fichero. */
const potN = (b, e) => `${fmtPar(b)}<sup>${e}</sup>`;

// --- La expresión de cada ítem, en HTML ----------------------------------------------

export function expresion1(it) {
  if (it.tipo === 'con') return potN(-it.a, it.n);
  if (it.tipo === 'sin') return `${fmt(-it.a)}<sup>${it.n}</sup>`;
  return `${MENOS}(${fmt(-it.a)})<sup>${it.n}</sup>`;
}

export function expresion2(it) {
  return `${pot(it.a, it.m)} ${it.op === 'mul' ? '·' : ':'} ${pot(it.a, it.n)}`;
}

export function expresion3(it) {
  if (it.tipo === 'pp') return `(${pot(it.a, it.m)})<sup>${it.n}</sup>`;
  return `${pot(it.a, it.n)} ${it.tipo === 'prod' ? '·' : ':'} ${pot(it.b, it.n)}`;
}

export function expresion4(it) {
  switch (it.tipo) {
    case 'mc': return `(${pot(it.c, it.m)} · ${pot(it.c, it.n)}) : ${pot(it.c, it.k)}`;
    case 'ppm': return `(${pot(it.c, it.m)})<sup>${it.n}</sup> · ${pot(it.c, it.k)}`;
    case 'ppd': return `(${pot(it.c, it.m)})<sup>${it.n}</sup> : ${pot(it.c, it.k)}`;
    case 'bpm': return `${pot(it.c ** it.x, it.m)} · ${pot(it.c ** it.y, it.n)}`;
    default: return `${pot(it.c ** it.x, it.m)} : ${pot(it.c ** it.y, it.n)}`;
  }
}

// --- Textos ---------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: '(−a)ⁿ y −aⁿ', en: '(−a)ⁿ and −aⁿ' }, detalle: { es: 'Calcula la potencia y cuida el signo', en: 'Work out the power and watch the sign' } },
    { nombre: { es: 'Producto y cociente de la misma base', en: 'Multiplying and dividing powers' }, detalle: { es: 'Escribe el resultado como una sola potencia', en: 'Write the result as a single power' } },
    { nombre: { es: 'Potencia de potencia y mismo exponente', en: 'Power of a power and same index' }, detalle: { es: 'Una sola potencia, con base y exponente', en: 'A single power, with base and exponent' } },
    { nombre: { es: 'A una sola potencia', en: 'As a single power' }, detalle: { es: 'Varias propiedades, también con 4 = 2² y 8 = 2³', en: 'Several rules, also with 4 = 2² and 8 = 2³' } },
  ],
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>En <strong>(−3)<sup>4</sup></strong> la base es <strong>−3</strong> (el paréntesis incluye el signo): (−3) · (−3) · (−3) · (−3) = <strong>81</strong>.</p>
        <p>En <strong>−3<sup>4</sup></strong> la base es solo <strong>3</strong>; el menos va delante de la potencia: −(3 · 3 · 3 · 3) = <strong>−81</strong>.</p>
        <p>Con un exponente par, un negativo da positivo; con un exponente impar, da negativo.</p>`,
      en: `<h2>How it works</h2>
        <p>In <strong>(−3)<sup>4</sup></strong> the base is <strong>−3</strong> (the brackets include the sign): (−3) · (−3) · (−3) · (−3) = <strong>81</strong>.</p>
        <p>In <strong>−3<sup>4</sup></strong> the base is only <strong>3</strong>; the minus sign is in front of the power: −(3 · 3 · 3 · 3) = <strong>−81</strong>.</p>
        <p>With an even (par) index a negative base gives a positive result; with an odd (impar) index, a negative one.</p>`,
    },
    pregunta: { es: 'Calcula el valor de la potencia.', en: 'Work out the value of the power.' },
    campo: { es: 'Valor', en: 'Value' },
    base_con: {
      es: (b, n) => `La base es ${cuenta(fmt(b))} (el paréntesis incluye el signo) y se repite ${n} veces`,
      en: (b, n) => `The base is ${cuenta(fmt(b))} (the brackets include the sign) and it is repeated ${n} times`,
    },
    signo: {
      es: (n, par) => (par ? `El exponente ${n} es par: el resultado es positivo` : `El exponente ${n} es impar: el resultado es negativo`),
      en: (n, par) => (par ? `The index ${n} is even (par): the result is positive` : `The index ${n} is odd (impar): the result is negative`),
    },
    sin_base: {
      es: a => `Sin paréntesis, la base es solo ${cuenta(a)}: el menos no se eleva, se queda delante`,
      en: a => `Without brackets the base is only ${cuenta(a)}: the minus sign is not raised, it stays in front`,
    },
    primero_potencia: { es: 'Primero la potencia', en: 'First the power' },
    despues_menos: { es: 'Después el menos de delante', en: 'Then the minus sign in front' },
    doble_pot: {
      es: (b, n) => `Primero la potencia: la base es ${cuenta(fmt(b))} y se repite ${n} veces`,
      en: (b, n) => `First the power: the base is ${cuenta(fmt(b))} and it is repeated ${n} times`,
    },
    doble_menos: { es: 'Después, el menos de delante cambia el signo del resultado', en: 'Then the minus sign in front changes the sign of the result' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Si la base es la misma, <strong>se queda igual</strong> y los exponentes se operan:</p>
        <p>Producto: se <strong>suman</strong>. <strong>2<sup>5</sup> · 2<sup>3</sup> = 2<sup>5+3</sup> = 2<sup>8</sup></strong>.</p>
        <p>Cociente: se <strong>restan</strong>. <strong>2<sup>5</sup> : 2<sup>3</sup> = 2<sup>5−3</sup> = 2<sup>2</sup></strong>.</p>
        <p>Escribe la base en la primera casilla y el exponente en la segunda.</p>`,
      en: `<h2>How it works</h2>
        <p>If the base is the same, it <strong>stays the same</strong> and you work with the indices:</p>
        <p>Product: you <strong>add</strong> them. <strong>2<sup>5</sup> · 2<sup>3</sup> = 2<sup>5+3</sup> = 2<sup>8</sup></strong>.</p>
        <p>Quotient: you <strong>subtract</strong> them. <strong>2<sup>5</sup> : 2<sup>3</sup> = 2<sup>5−3</sup> = 2<sup>2</sup></strong>.</p>
        <p>Write the base in the first box and the index in the second.</p>`,
    },
    pregunta: { es: 'Escribe como una sola potencia, con la misma base:', en: 'Write as a single power, with the same base:' },
    mul: {
      es: (a, m, n, E) => `Es un producto de potencias de la misma base: la base ${cuenta(a)} se queda y los exponentes se suman`,
      en: (a, m, n, E) => `It is a product of powers with the same base: the base ${cuenta(a)} stays and the indices are added`,
    },
    div: {
      es: (a, m, n, E) => `Es un cociente de potencias de la misma base: la base ${cuenta(a)} se queda y los exponentes se restan`,
      en: (a, m, n, E) => `It is a quotient of powers with the same base: the base ${cuenta(a)} stays and the indices are subtracted`,
    },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p><strong>Potencia de potencia:</strong> los exponentes se <strong>multiplican</strong>. (2<sup>3</sup>)<sup>2</sup> = 2<sup>3·2</sup> = <strong>2<sup>6</sup></strong>.</p>
        <p><strong>Mismo exponente:</strong> el exponente se queda y las bases se operan. 2<sup>3</sup> · 5<sup>3</sup> = (2 · 5)<sup>3</sup> = <strong>10<sup>3</sup></strong>; 12<sup>2</sup> : 4<sup>2</sup> = (12 : 4)<sup>2</sup> = <strong>3<sup>2</sup></strong>.</p>
        <p>El enunciado te dice si la base o el exponente ya están fijados.</p>`,
      en: `<h2>How it works</h2>
        <p><strong>Power of a power:</strong> the indices are <strong>multiplied</strong>. (2<sup>3</sup>)<sup>2</sup> = 2<sup>3·2</sup> = <strong>2<sup>6</sup></strong>.</p>
        <p><strong>Same index:</strong> the index stays and the bases are operated. 2<sup>3</sup> · 5<sup>3</sup> = (2 · 5)<sup>3</sup> = <strong>10<sup>3</sup></strong>; 12<sup>2</sup> : 4<sup>2</sup> = (12 : 4)<sup>2</sup> = <strong>3<sup>2</sup></strong>.</p>
        <p>The question tells you whether the base or the index is already fixed.</p>`,
    },
    pregunta_base: { es: a => `Escribe como una sola potencia de base ${a}:`, en: a => `Write as a single power with base ${a}:` },
    pregunta_exp: { es: n => `Escribe como una sola potencia de exponente ${n}:`, en: n => `Write as a single power with index ${n}:` },
    pp: {
      es: 'Es una potencia de potencia: la base se queda y los exponentes se multiplican',
      en: 'It is a power of a power: the base stays and the indices are multiplied',
    },
    prod: {
      es: 'Los dos factores tienen el mismo exponente: el exponente se queda y las bases se multiplican',
      en: 'Both factors have the same index: the index stays and the bases are multiplied',
    },
    coc: {
      es: 'Dividendo y divisor tienen el mismo exponente: el exponente se queda y las bases se dividen',
      en: 'The dividend and the divisor have the same index: the index stays and the bases are divided',
    },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Usa las propiedades una a una, de dentro afuera: potencia de potencia (se multiplican los exponentes), producto (se suman) y cociente (se restan).</p>
        <p>Si las bases son distintas pero una es potencia de otra, primero iguálalas: <strong>4 = 2<sup>2</sup></strong> y <strong>8 = 2<sup>3</sup></strong>.</p>
        <p>Ejemplo: 4<sup>3</sup> · 2<sup>5</sup> = (2<sup>2</sup>)<sup>3</sup> · 2<sup>5</sup> = 2<sup>6</sup> · 2<sup>5</sup> = <strong>2<sup>11</sup></strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Use the rules one by one, from the inside out: power of a power (indices are multiplied), product (added) and quotient (subtracted).</p>
        <p>If the bases are different but one is a power of the other, make them equal first: <strong>4 = 2<sup>2</sup></strong> and <strong>8 = 2<sup>3</sup></strong>.</p>
        <p>Example: 4<sup>3</sup> · 2<sup>5</sup> = (2<sup>2</sup>)<sup>3</sup> · 2<sup>5</sup> = 2<sup>6</sup> · 2<sup>5</sup> = <strong>2<sup>11</sup></strong>.</p>`,
    },
    pregunta: { es: c => `Escribe como una sola potencia de base ${c}:`, en: c => `Write as a single power with base ${c}:` },
    mc: {
      es: 'Primero el producto (se suman los exponentes) y después el cociente (se restan)',
      en: 'First the product (the indices are added) and then the quotient (subtracted)',
    },
    ppm: {
      es: 'Primero la potencia de potencia (se multiplican los exponentes) y después el producto (se suman)',
      en: 'First the power of a power (the indices are multiplied) and then the product (added)',
    },
    ppd: {
      es: 'Primero la potencia de potencia (se multiplican los exponentes) y después el cociente (se restan)',
      en: 'First the power of a power (the indices are multiplied) and then the quotient (subtracted)',
    },
    iguala: {
      es: (c, partes) => `Iguala las bases: ${partes}`,
      en: (c, partes) => `Make the bases equal: ${partes}`,
    },
    bpm: { es: 'Con la misma base, los exponentes se suman', en: 'With the same base, the indices are added' },
    bpd: { es: 'Con la misma base, los exponentes se restan', en: 'With the same base, the indices are subtracted' },
  },
  comunes: {
    base: { es: 'Base', en: 'Base' },
    exponente: { es: 'Exponente', en: 'Index' },
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    otra_forma: {
      es: (b, e, buenaBase, buenaExp, fija) => `${cuenta(pot(b, e))} vale lo mismo, pero el enunciado pide ${fija === 'base' ? `base ${buenaBase}` : `exponente ${buenaExp}`}`,
      en: (b, e, buenaBase, buenaExp, fija) => `${cuenta(pot(b, e))} has the same value, but the question asks for ${fija === 'base' ? `base ${buenaBase}` : `index ${buenaExp}`}`,
    },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
  },
};

// --- Explicaciones ------------------------------------------------------------------

const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;
const repetido = (b, n) => Array(n).fill(fmtPar(b)).join(' · ');

export function explica1(it, { tt }) {
  const v = valorEj1(it);
  const par = it.n % 2 === 0;
  const p = it.a ** it.n;
  const x = TX.ej1;
  let pasos;
  if (it.tipo === 'con') {
    pasos = [
      `${tt(x.base_con)(-it.a, it.n)}: ${cuenta(`${expresion1(it)} = ${repetido(-it.a, it.n)}`)}.`,
      `${tt(x.signo)(it.n, par)}: ${cuenta(`${expresion1(it)} = ${fmt(v)}`)}.`,
    ];
  } else if (it.tipo === 'sin') {
    pasos = [
      `${tt(x.sin_base)(it.a)}: ${cuenta(`${expresion1(it)} = ${MENOS}(${repetido(it.a, it.n)})`)}.`,
      `${tt(x.primero_potencia)}: ${cuenta(`${pot(it.a, it.n)} = ${p}`)}. ${tt(x.despues_menos)}: ${cuenta(`${MENOS}(${p}) = ${fmt(v)}`)}.`,
    ];
  } else {
    const q = par ? p : -p;
    pasos = [
      `${tt(x.doble_pot)(-it.a, it.n)}: ${cuenta(`${potN(-it.a, it.n)} = ${repetido(-it.a, it.n)} = ${fmt(q)}`)}. ${tt(x.signo)(it.n, par)}.`,
      `${tt(x.doble_menos)}: ${cuenta(`${MENOS}(${fmt(q)}) = ${fmt(v)}`)}.`,
    ];
  }
  return `${lista(pasos)}${final(tt, cuenta(fmt(v)))}`;
}

export function explica2(it, { tt }) {
  const E = exponenteEj2(it);
  const signo = it.op === 'mul' ? '+' : '−';
  const paso = tt(TX.ej2[it.op])(it.a, it.m, it.n, E);
  const c = `${expresion2(it)} = ${pot(it.a, `${it.m} ${signo} ${it.n}`)} = ${pot(it.a, E)}`;
  return `${lista([`${paso}.`, `${cuenta(c)}.`])}${final(tt, cuenta(pot(it.a, E)))}`;
}

export function explica3(it, { tt }) {
  const r = respuestaEj3(it);
  let c;
  if (it.tipo === 'pp') c = `${expresion3(it)} = ${pot(it.a, `${it.m} · ${it.n}`)} = ${pot(r.base, r.exp)}`;
  else if (it.tipo === 'prod') c = `${expresion3(it)} = (${it.a} · ${it.b})<sup>${it.n}</sup> = ${pot(r.base, r.exp)}`;
  else c = `${expresion3(it)} = (${it.a} : ${it.b})<sup>${it.n}</sup> = ${pot(r.base, r.exp)}`;
  return `${lista([`${tt(TX.ej3[it.tipo])}.`, `${cuenta(c)}.`])}${final(tt, cuenta(pot(r.base, r.exp)))}`;
}

export function explica4(it, { tt }) {
  const E = exponenteEj4(it);
  const x = TX.ej4;
  let pasos;
  if (it.tipo === 'mc') {
    const s = it.m + it.n;
    pasos = [
      `${tt(x.mc)}.`,
      `${cuenta(`${expresion4(it)} = ${pot(it.c, `${it.m} + ${it.n}`)} : ${pot(it.c, it.k)} = ${pot(it.c, s)} : ${pot(it.c, it.k)} = ${pot(it.c, `${s} − ${it.k}`)} = ${pot(it.c, E)}`)}.`,
    ];
  } else if (it.tipo === 'ppm' || it.tipo === 'ppd') {
    const P = it.m * it.n;
    const signo = it.tipo === 'ppm' ? '+' : '−';
    pasos = [
      `${tt(it.tipo === 'ppm' ? x.ppm : x.ppd)}.`,
      `${cuenta(`${expresion4(it)} = ${pot(it.c, `${it.m} · ${it.n}`)} ${it.tipo === 'ppm' ? '·' : ':'} ${pot(it.c, it.k)} = ${pot(it.c, P)} ${it.tipo === 'ppm' ? '·' : ':'} ${pot(it.c, it.k)} = ${pot(it.c, `${P} ${signo} ${it.k}`)} = ${pot(it.c, E)}`)}.`,
    ];
  } else {
    const p = it.c ** it.x;
    const q = it.c ** it.y;
    const igualar = [];
    if (it.x > 1) igualar.push(`${p} = ${pot(it.c, it.x)}`);
    if (it.y > 1) igualar.push(`${q} = ${pot(it.c, it.y)}`);
    const bp = it.x > 1 ? `(${pot(it.c, it.x)})<sup>${it.m}</sup>` : pot(it.c, it.m);
    const bq = it.y > 1 ? `(${pot(it.c, it.y)})<sup>${it.n}</sup>` : pot(it.c, it.n);
    const sp = it.x * it.m;
    const sq = it.y * it.n;
    const op = it.tipo === 'bpm' ? '·' : ':';
    const signo = it.tipo === 'bpm' ? '+' : '−';
    pasos = [
      `${tt(x.iguala)(it.c, igualar.map(cuenta).join(', '))}.`,
      `${cuenta(`${expresion4(it)} = ${bp} ${op} ${bq} = ${pot(it.c, sp)} ${op} ${pot(it.c, sq)}`)}. ${tt(it.tipo === 'bpm' ? x.bpm : x.bpd)}: ${cuenta(`${pot(it.c, `${sp} ${signo} ${sq}`)} = ${pot(it.c, E)}`)}.`,
    ];
  }
  return `${lista(pasos)}${final(tt, cuenta(pot(it.c, E)))}`;
}

// --- Qué ha pasado: una frase por error con nombre, con los números del ítem -------------------
// Regla 4 de las prácticas: el feedback de un fallo dice qué ha pasado, no solo cómo se hace (tarea 75, revisión de ENT).
const P = (es, en) => ({ es, en });
const sp = (b, e) => pot(b, e);
const idiomaY = '\u0000';

/** La frase del error `id` en el ejercicio `ej` con los números del ítem, o null (error sin nombre). */
export function pistaError(ej, it, id) {
  if (ej === 1) {
    const v = valorEj1(it);
    const base = it.tipo === 'sin' ? `${it.a}` : `${MENOS}${it.a}`;
    return {
      'signo-contrario': P(`El ${Math.abs(v)} está bien, pero el signo no`, `${Math.abs(v)} is right, but the sign is not`),
      'menos-en-la-base': P(`Has elevado también el menos, como si fuera ${potN(-it.a, it.n)}: sin paréntesis solo se eleva el ${it.a}`, `You raised the minus sign too, as if it were ${potN(-it.a, it.n)}: without brackets only the ${it.a} is raised`),
      'menos-fuera-de-la-base': P(`Has dejado el menos fuera, como si fuera ${MENOS}${pot(it.a, it.n)}: con el paréntesis, la base es ${MENOS}${it.a}`, `You left the minus sign outside, as if it were ${MENOS}${pot(it.a, it.n)}: with the brackets, the base is ${MENOS}${it.a}`),
      'olvida-el-menos-de-fuera': P('Te has olvidado del menos de delante del paréntesis', 'You forgot the minus sign in front of the brackets'),
      'pierde-los-signos': P(`Has quitado los dos menos: primero se calcula ${potN(-it.a, it.n)} y después se le cambia el signo`, `You dropped both minus signs: first work out ${potN(-it.a, it.n)} and then change its sign`),
      'base-por-exponente': P(`Has multiplicado ${base} · ${it.n}: el exponente dice cuántas veces se multiplica la base por sí misma`, `You multiplied ${base} · ${it.n}: the index says how many times the base is multiplied by itself`),
    }[id] ?? null;
  }
  if (ej === 2) {
    return {
      'multiplica-exponentes': P(`Has multiplicado los exponentes (${it.m} · ${it.n}): en un producto de la misma base se suman`, `You multiplied the indices (${it.m} · ${it.n}): in a product with the same base they are added`),
      'multiplica-bases': P(`Has multiplicado las bases (${it.a} · ${it.a}): la base se queda igual`, `You multiplied the bases (${it.a} · ${it.a}): the base stays the same`),
      'suma-exponentes': P(`Has sumado los exponentes (${it.m} + ${it.n}): en un cociente se restan`, `You added the indices (${it.m} + ${it.n}): in a quotient they are subtracted`),
      'divide-exponentes': P(`Has dividido los exponentes (${it.m} : ${it.n}): en un cociente se restan`, `You divided the indices (${it.m} : ${it.n}): in a quotient they are subtracted`),
      'divide-bases': P(`Has dividido las bases (${it.a} : ${it.a} = 1): la base se queda igual`, `You divided the bases (${it.a} : ${it.a} = 1): the base stays the same`),
    }[id] ?? null;
  }
  if (ej === 3) {
    if (it.tipo === 'pp') {
      return {
        'suma-exponentes': P(`Has sumado los exponentes (${it.m} + ${it.n}): en una potencia de potencia se multiplican`, `You added the indices (${it.m} + ${it.n}): in a power of a power they are multiplied`),
        'olvida-un-exponente': P(`Has usado solo uno de los exponentes: en una potencia de potencia se multiplican los dos, ${it.m} · ${it.n}`, `You used only one of the indices: in a power of a power both are multiplied, ${it.m} · ${it.n}`),
      }[id] ?? null;
    }
    const op = it.tipo === 'prod' ? '·' : ':';
    return {
      'suma-las-bases': P(`Has sumado las bases (${it.a} + ${it.b}): con el mismo exponente se multiplican, ${it.a} · ${it.b}`, `You added the bases (${it.a} + ${it.b}): with the same index they are multiplied, ${it.a} · ${it.b}`),
      'resta-las-bases': P(`Has restado las bases (${it.a} − ${it.b}): con el mismo exponente se dividen, ${it.a} : ${it.b}`, `You subtracted the bases (${it.a} − ${it.b}): with the same index they are divided, ${it.a} : ${it.b}`),
      'suma-exponentes': P(`La base ${it.a} ${op} ${it.b} está bien, pero el exponente no cambia: es ${it.n}, no ${it.n} + ${it.n}`, `The base ${it.a} ${op} ${it.b} is right, but the index does not change: it is ${it.n}, not ${it.n} + ${it.n}`),
      'multiplica-exponentes': P(`La base ${it.a} ${op} ${it.b} está bien, pero el exponente no cambia: es ${it.n}, no ${it.n} · ${it.n}`, `The base ${it.a} ${op} ${it.b} is right, but the index does not change: it is ${it.n}, not ${it.n} · ${it.n}`),
      'divide-exponentes': P(`La base ${it.a} : ${it.b} está bien, pero el exponente no cambia: es ${it.n}, no ${it.n} : ${it.n} = 1`, `The base ${it.a} : ${it.b} is right, but the index does not change: it is ${it.n}, not ${it.n} : ${it.n} = 1`),
    }[id] ?? null;
  }
  if (it.tipo === 'mc') {
    return {
      'suma-en-el-cociente': P(`Has sumado también el ${it.k}: es el exponente de un cociente, y se resta`, `You added the ${it.k} too: it is the index of a quotient, so it is subtracted`),
      'multiplica-exponentes': P(`Has multiplicado ${it.m} · ${it.n}: dentro del paréntesis hay un producto de la misma base, y los exponentes se suman`, `You multiplied ${it.m} · ${it.n}: inside the brackets there is a product with the same base, so the indices are added`),
    }[id] ?? null;
  }
  if (it.tipo === 'ppm' || it.tipo === 'ppd') {
    return {
      'suma-exponentes': P(`Has sumado ${it.m} + ${it.n}: en la potencia de potencia los exponentes se multiplican`, `You added ${it.m} + ${it.n}: in the power of a power the indices are multiplied`),
      'multiplica-todo': P(`Has multiplicado también el ${it.k}: es el exponente de un producto, y se suma`, `You multiplied the ${it.k} too: it is the index of a product, so it is added`),
      'suma-en-el-cociente': P(`Has sumado el ${it.k}: es el exponente de un cociente, y se resta`, `You added the ${it.k}: it is the index of a quotient, so it is subtracted`),
    }[id] ?? null;
  }
  const p = it.c ** it.x;
  const q = it.c ** it.y;
  const convertidas = [[p, it.x, it.m], [q, it.y, it.n]].filter(([, x]) => x > 1);
  const cambios = convertidas.map(([b, x]) => `${b} = ${sp(it.c, x)}`).join(', ');
  const asi = convertidas.map(([b, x, e]) => `${sp(b, e)} = ${sp(it.c, x * e)}`).join(idiomaY);
  return {
    'no-iguala-las-bases': P(`Has operado los exponentes sin cambiar antes las bases: primero se escribe ${cambios}`, `You worked with the indices without changing the bases first: first write ${cambios}`),
    'olvida-el-exponente-de-la-base': P(`Al cambiar de base, los exponentes se multiplican: ${cambios}, así que ${asi.replaceAll(idiomaY, ' y ')}`, `When you change the base, the indices are multiplied: ${cambios}, so ${asi.replaceAll(idiomaY, ' and ')}`),
  }[id] ?? null;
}

const pistaHtml = (ej, it, id, tt) => { const f = id ? pistaError(ej, it, id) : null; return f ? `<p class="pista">${tt(f)}.</p>` : ''; };

/** Fallo en el ej. 1: lo que escribió el alumno, qué ha pasado y la explicación. */
export function feedback1(it, valor, textos) {
  const { tt } = textos;
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(fmt(valor))}.</p>${pistaHtml(1, it, errorEj1(it, valor), tt)}${explica1(it, textos)}`;
}

// --- Feedback de un fallo en los ejercicios de casillas ---------------------------------

/** Fallo en las casillas: lo que escribió el alumno (y, si vale lo mismo, por qué no se acepta) y la explicación. */
export function feedbackCasillas(ejercicio, it, base, exp, textos) {
  const { tt } = textos;
  const explica = { 2: explica2, 3: explica3, 4: explica4 }[ejercicio](it, textos);
  const suya = `${tt(TX.comunes.tu_respuesta)} ${cuenta(pot(base, exp))}.`;
  const buena = { 2: { base: it.a, exp: exponenteEj2(it), fija: 'base' }, 3: respuestaEj3(it), 4: { base: it.c, exp: exponenteEj4(it), fija: 'base' } }[ejercicio];
  const equiv = mismoValor(base, exp, buena.base, buena.exp) ? `<p>${tt(TX.comunes.otra_forma)(base, exp, buena.base, buena.exp, buena.fija)}.</p>` : '';
  const error = { 2: errorEj2, 3: errorEj3, 4: errorEj4 }[ejercicio](it, base, exp);
  return `<p>${suya}</p>${equiv}${pistaHtml(ejercicio, it, error, tt)}${explica}`;
}

