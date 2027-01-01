// Práctica de 2.º «Lenguaje algebraico» (`2e-lenguaje-algebraico`, ficha 25 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-lenguaje-algebraico.test.js`. Los generadores devuelven DATOS (enteros y
// letras); los textos los pone `textos.js`. Lo que el alumno escribe se lee con `polinomios.js` y se compara por valor:
// 2(x + 5) y 2x + 10 son la misma respuesta.
//
//   Ej. 1  traducir un enunciado con dos o más operaciones (con paréntesis) a una expresión (`TPL1`).
//   Ej. 2  expresar con letras las cantidades de un contexto (`CTX2`, cada contexto con sus cotas).
//   Ej. 3  el papel de la letra: incógnita, variable de una fórmula o número cualquiera (tres botones).
//   Ej. 4  escribir la fórmula de una relación lineal o cuadrática (`CTX4`, cada contexto con sus cotas).

import { polinomio } from '../_comun/polinomios.js';
import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = polinomio;

// --- Errores con nombre ------------------------------------------------------------------

const E = (es, en) => ({ nombre: { es, en } });
export const ERRORES_PROPIOS = {
  'mult-solo-primero': E('Ha multiplicado solo el primer término, no toda la suma o la resta', 'Multiplied only the first term, not the whole sum or difference'),
  'mult-a-todo': E('Ha multiplicado también lo que no había que multiplicar', 'Also multiplied the part that should not be multiplied'),
  'resta-al-reves': E('Ha restado en el orden contrario al del enunciado', 'Subtracted in the opposite order to the statement'),
  'orden-al-reves': E('Ha puesto los dos términos de la resta al revés', 'Put the two terms of the subtraction the wrong way round'),
  'multiplicadores-cambiados': E('Ha cambiado los números que multiplican a cada letra', 'Swapped the numbers that multiply each letter'),
  'fraccion-de-todo': E('Ha dividido toda la suma, y solo había que dividir una parte', 'Divided the whole sum, when only one part should be divided'),
  'division-solo-ultimo': E('Ha dividido solo el último término, y había que dividir toda la suma', 'Divided only the last term, when the whole sum should be divided'),
  'cuadrado-distribuido': E('Ha elevado al cuadrado cada término, en vez de la suma entera', 'Squared each term instead of the whole sum'),
  'suma-al-cuadrado': E('Ha elevado al cuadrado la suma, y había que sumar los cuadrados', 'Squared the sum, when it should be the sum of the squares'),
  'mult-al-cuadrado': E('Ha elevado al cuadrado también el número que multiplica', 'Also squared the number that multiplies'),
  'mult-sin-cuadrado': E('No ha elevado al cuadrado el número que multiplica', 'Did not square the number that multiplies'),
  'edad-al-reves': E('Ha restado años donde había que sumarlos', 'Subtracted years where they should be added'),
  'multiplica-en-vez-de-sumar': E('Ha multiplicado los años en vez de sumarlos', 'Multiplied the years instead of adding them'),
  'suma-en-vez-de-restar': E('Ha sumado donde había que restar', 'Added where it should subtract'),
  'edad-de-la-hija': E('Ha dado la edad de la hija, y se preguntaba por la de la madre', 'Gave the daughter’s age, when the mother’s was asked'),
  'sin-multiplicar': E('Ha olvidado multiplicar por el número de unidades', 'Forgot to multiply by the number of items'),
  'sin-duplicar': E('Ha contado solo la mitad de los lados', 'Counted only half of the sides'),
  'perimetro-como-area': E('Ha multiplicado la base por la altura, y se pedía el perímetro', 'Multiplied base by height, when the perimeter was asked'),
  'sin-sumar-los-saltos': E('Ha olvidado lo que se suma a cada número después del menor', 'Forgot what is added to each number after the smallest'),
  'paso-de-uno': E('Ha sumado de uno en uno, y estos números van de dos en dos', 'Added one at a time, but these numbers go up in twos'),
  'descuento-solo-una': E('Ha descontado solo una vez, y el descuento es en cada unidad', 'Took off the discount only once, but it applies to each item'),
  'parte-fija-por-n': E('Ha multiplicado la parte fija por n, y la que se multiplica es la variable', 'Multiplied the fixed part by n, but it is the variable part that is multiplied'),
  'sin-parte-fija': E('Ha olvidado la parte fija', 'Forgot the fixed part'),
  'fija-dentro': E('Ha multiplicado por n también la parte fija', 'Also multiplied the fixed part by n'),
  'cuadrado-por-dos': E('Ha escrito el doble del lado, y el cuadrado es el lado por sí mismo', 'Wrote twice the side, but the square is the side times itself'),
  'area-como-perimetro': E('Ha dado el perímetro, y se pedía el área', 'Gave the perimeter, when the area was asked'),
  'cuadrado-de-cada-termino': E('Ha elevado al cuadrado cada término, y falta el doble producto', 'Squared each term, and the double product is missing'),
  'cuadrado-solo-de-x': E('Ha elevado al cuadrado solo la letra', 'Squared only the letter'),
  'perimetro-por-dos': E('Ha contado solo dos lados del cuadrado', 'Counted only two sides of the square'),
  'cuatro-solo-al-primero': E('Ha multiplicado por 4 solo el primer término', 'Multiplied only the first term by 4'),
  'x-cuadrado-mas-k': E('Ha elevado al cuadrado la base y ha sumado el número sin multiplicarlo', 'Squared the base and added the number without multiplying it'),
  'area-como-suma': E('Ha sumado los lados, en vez de multiplicar base por altura', 'Added the sides instead of multiplying base by height'),
  'incognita-como-variable': E('Ha tomado la incógnita de una ecuación por la variable de una fórmula', 'Took the unknown of an equation for the variable of a formula'),
  'incognita-como-numero': E('Ha tomado la incógnita de una ecuación por un número cualquiera', 'Took the unknown of an equation for any number'),
  'variable-como-incognita': E('Ha tomado la variable de una fórmula por una incógnita', 'Took the variable of a formula for an unknown'),
  'variable-como-numero': E('Ha tomado la variable de una fórmula por un número cualquiera', 'Took the variable of a formula for any number'),
  'numero-como-incognita': E('Ha tomado un número cualquiera de una identidad por una incógnita', 'Took any number in an identity for an unknown'),
  'numero-como-variable': E('Ha tomado un número cualquiera de una identidad por la variable de una fórmula', 'Took any number in an identity for the variable of a formula'),
};

// --- Comunes --------------------------------------------------------------------------------

const rango = (a, b, paso = 1) => { const r = []; for (let x = a; x <= b; x += paso) r.push(x); return r; };
const LETRAS = ['x', 'n', 'm', 't', 'p'];

/** Los errores con nombre de un ítem: [{ id, valor }], sin los que valen lo mismo que la buena o que otro. */
function depurar(candidatos, buena) {
  const salida = [];
  for (const [id, valor] of candidatos) {
    if (!valor || valor.equals(buena) || salida.some(s => s.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
/** null si es la buena; el id del error con nombre si coincide con uno; si no, 'otro-error'. */
function clasificar(v, buena, errores) {
  if (v.equals(buena)) return null;
  return errores.find(e => e.valor.equals(v))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------------

const claveDe = (it, campos) => campos.map(c => it[c] ?? '').join('|');
export const clave1 = it => claveDe(it, ['tpl', 'u', 'v', 'a', 'k', 'm', 'd']);
export const clave2 = it => claveDe(it, ['ctx', 'l', 'k', 'm', 'a', 'c', 'tipo']);
export const clave3 = it => claveDe(it, ['rol', 'tpl', 'l', 'v', 'a', 'b', 's', 'k', 'f']);
export const clave4 = it => claveDe(it, ['ctx', 'l', 'b', 'ct', 'i', 'mes', 'f', 'g', 'c', 'd', 'k', 'lado', 'q']);
const CLAVES = [null, clave1, clave2, clave3, clave4];
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ejercicio 1: traduce ---------------------------------------------------------------------------
// Cada plantilla da la expresión buena (`ok`) y los errores con nombre (`errs`) como texto que lee el lector de la base.
// `L`: las letras que usa. Los números: a (2-15), k y m (2-4), d (2-4 en «la mitad/tercera/cuarta parte», 2-5 al dividir).

export const TPL1 = {
  'mult-suma': { L: 1, ok: i => P(`${i.k}(${i.u}+${i.a})`), errs: i => [['mult-solo-primero', P(`${i.k}${i.u}+${i.a}`)]] },
  'mult-resta': { L: 1, ok: i => P(`${i.k}(${i.u}-${i.a})`), errs: i => [['mult-solo-primero', P(`${i.k}${i.u}-${i.a}`)], ['resta-al-reves', P(`${i.k}(${i.a}-${i.u})`)]] },
  'mas-mult': { L: 1, ok: i => P(`${i.a}+${i.k}${i.u}`), errs: i => [['mult-a-todo', P(`${i.k}(${i.a}+${i.u})`)]] },
  'mult-menos-mult': { L: 2, ok: i => P(`${i.k}${i.u}-${i.m}${i.v}`), errs: i => [['orden-al-reves', P(`${i.m}${i.v}-${i.k}${i.u}`)], ['multiplicadores-cambiados', P(`${i.k}${i.v}-${i.m}${i.u}`)]] },
  'parte-mas': { L: 1, ok: i => P(`${i.a}+${i.u}/${i.d}`), errs: i => [['fraccion-de-todo', P(`(${i.a}+${i.u})/${i.d}`)]] },
  'cuadrado-suma': { L: 2, ok: i => P(`(${i.u}+${i.v})^2`), errs: i => [['cuadrado-distribuido', P(`${i.u}^2+${i.v}^2`)]] },
  'suma-cuadrados': { L: 2, ok: i => P(`${i.u}^2+${i.v}^2`), errs: i => [['suma-al-cuadrado', P(`(${i.u}+${i.v})^2`)]] },
  'suma-dividida': { L: 2, ok: i => P(`(${i.u}+${i.v})/${i.d}`), errs: i => [['division-solo-ultimo', P(`${i.u}+${i.v}/${i.d}`)]] },
  'mult-cuadrado': { L: 1, ok: i => P(`${i.k}${i.u}^2`), errs: i => [['mult-al-cuadrado', P(`(${i.k}${i.u})^2`)]] },
  'cuadrado-mult': { L: 1, ok: i => P(`(${i.k}${i.u})^2`), errs: i => [['mult-sin-cuadrado', P(`${i.k}${i.u}^2`)]] },
};
const DIVISOR1 = { 'parte-mas': [2, 3, 4], 'suma-dividida': [2, 3, 4, 5] };
const usa = { 'mult-suma': 'uak', 'mult-resta': 'uak', 'mas-mult': 'uak', 'mult-menos-mult': 'uvkm', 'parte-mas': 'uad', 'cuadrado-suma': 'uv', 'suma-cuadrados': 'uv', 'suma-dividida': 'uvd', 'mult-cuadrado': 'uk', 'cuadrado-mult': 'uk' };

function base1(rng) {
  const tpl = rng.elegir(Object.keys(TPL1));
  const [u, v] = rng.barajar(LETRAS);
  const it = { tpl, u };
  if (TPL1[tpl].L === 2) it.v = v;
  if (usa[tpl].includes('a')) it.a = rng.entero(2, 15);
  if (usa[tpl].includes('k')) it.k = rng.entero(2, 4);
  if (usa[tpl].includes('m')) it.m = rng.entero(2, 4);
  if (usa[tpl].includes('d')) it.d = rng.elegir(DIVISOR1[tpl]);
  return it;
}
export const respuesta1 = it => TPL1[it.tpl].ok(it);
export const errores1 = it => depurar(TPL1[it.tpl].errs(it), respuesta1(it));
export const letras1 = it => (TPL1[it.tpl].L === 2 ? [it.u, it.v] : [it.u]);
export const generar1 = sinReservados(1, base1);
export const error1 = (it, v) => clasificar(v, respuesta1(it), errores1(it));

// --- Ejercicio 2: expresa con letras ------------------------------------------------------------------
// Las cotas de cada contexto (`rangos`) las comprueba un test; la letra `l` es la cantidad desconocida.

export const CTX2 = {
  'edad-dentro': { rangos: { k: [2, 20] }, ok: i => P(`${i.l}+${i.k}`), errs: i => [['edad-al-reves', P(`${i.l}-${i.k}`)], ['multiplica-en-vez-de-sumar', P(`${i.k}${i.l}`)]] },
  'edad-hace': { rangos: { k: [2, 10] }, ok: i => P(`${i.l}-${i.k}`), errs: i => [['suma-en-vez-de-restar', P(`${i.l}+${i.k}`)], ['resta-al-reves', P(`${i.k}-${i.l}`)]] },
  'edad-madre': { rangos: { m: [3, 4], k: [2, 15] }, ok: i => P(`${i.m}${i.l}+${i.k}`), errs: i => [['mult-a-todo', P(`${i.m}(${i.l}+${i.k})`)], ['edad-de-la-hija', P(`${i.l}+${i.k}`)]] },
  compra: { rangos: { m: [2, 6], a: [1, 5] }, ok: i => P(`${i.m}${i.l}+${i.a}`), errs: i => [['mult-a-todo', P(`${i.m}(${i.l}+${i.a})`)], ['sin-multiplicar', P(`${i.l}+${i.a}`)]] },
  perimetro: { rangos: { k: [1, 10] }, ok: i => P(`4${i.l}+${2 * i.k}`), errs: i => [['sin-duplicar', P(`2${i.l}+${i.k}`)], ['perimetro-como-area', P(`${i.l}(${i.l}+${i.k})`)]] },
  consecutivos: { rangos: { c: [2, 4] }, ok: i => P(`${i.c}${i.l}+${paso(i) * i.c * (i.c - 1) / 2}`), errs: i => [['sin-sumar-los-saltos', P(`${i.c}${i.l}`)], ['paso-de-uno', paso(i) === 2 ? P(`${i.c}${i.l}+${i.c * (i.c - 1) / 2}`) : null]] },
  descuento: { rangos: { m: [2, 5], k: [1, 10] }, ok: i => P(`${i.m}(${i.l}-${i.k})`), errs: i => [['descuento-solo-una', P(`${i.m}${i.l}-${i.k}`)], ['suma-en-vez-de-restar', P(`${i.m}(${i.l}+${i.k})`)]] },
};
/** Lo que se suma de un número consecutivo al siguiente: 1, o 2 si son pares o impares. */
export const paso = it => (it.tipo === 'consecutivos' ? 1 : 2);
const LETRAS2 = ['x', 'n', 'm', 't'];

function base2(rng) {
  const ctx = rng.elegir(Object.keys(CTX2));
  const it = { ctx, l: rng.elegir(LETRAS2) };
  for (const [campo, [a, b]] of Object.entries(CTX2[ctx].rangos)) it[campo] = rng.entero(a, b);
  if (ctx === 'consecutivos') it.tipo = rng.elegir(['consecutivos', 'pares', 'impares']);
  return it;
}
export const respuesta2 = it => CTX2[it.ctx].ok(it);
export const errores2 = it => depurar(CTX2[it.ctx].errs(it), respuesta2(it));
export const generar2 = sinReservados(2, base2);
export const error2 = (it, v) => clasificar(v, respuesta2(it), errores2(it));

// --- Ejercicio 3: ¿para qué es la letra? ---------------------------------------------------------------
// Roles: incognita (una ecuación con una sola solución), variable (una fórmula de un contexto), numero (una identidad).

export const ROLES = ['incognita', 'variable', 'numero'];
/** Fórmulas reales: sus letras (el texto y su contexto están en `textos.js`). */
export const FORMULAS = {
  'area-rectangulo': ['A', 'b', 'h'],
  'perimetro-cuadrado': ['P', 'l'],
  'area-cuadrado': ['A', 'l'],
  'volumen-cubo': ['V', 'l'],
  'area-triangulo': ['A', 'b', 'h'],
  distancia: ['d', 'v', 't'],
  taxi: ['P', 'n'],
  'perimetro-rectangulo': ['P', 'b', 'h'],
};
export const IDENTIDADES = ['distributiva', 'doble', 'suma-por-diferencia', 'conmutativa', 'cuadrado-suma'];

function base3(rng) {
  const rol = rng.elegir(ROLES);
  if (rol === 'incognita') {
    const a = rng.entero(2, 9), b = rng.elegir(rango(-12, 12).filter(x => x !== 0)), s = rng.elegir(rango(-9, 9).filter(x => x !== 0));
    return { rol, tpl: rng.elegir(['ecuacion', 'pienso']), l: rng.elegir(LETRAS), a, b, s };
  }
  if (rol === 'variable') {
    const f = rng.elegir(Object.keys(FORMULAS));
    return { rol, tpl: 'formula', f, l: rng.elegir(FORMULAS[f]) };
  }
  const tpl = rng.elegir(IDENTIDADES);
  const [l, v] = rng.barajar(LETRAS);
  const it = { rol, tpl, l };
  if (tpl === 'distributiva') { it.k = rng.entero(2, 9); it.a = rng.entero(2, 9); }
  if (tpl === 'suma-por-diferencia' || tpl === 'cuadrado-suma') it.a = rng.entero(2, 9);
  if (tpl === 'conmutativa') it.v = v;
  return it;
}
/** Los dos miembros de la igualdad que se enseña (texto que lee el lector de la base); null si es una fórmula. */
export function miembros3(it) {
  const { l, a, b, s, k } = it;
  switch (it.tpl) {
    case 'ecuacion': case 'pienso': return [`${a}${l}${b > 0 ? '+' : '-'}${Math.abs(b)}`, String(a * s + b)];
    case 'distributiva': return [`${k}(${l}+${a})`, `${k}${l}+${k * a}`];
    case 'doble': return [`${l}+${l}`, `2${l}`];
    case 'suma-por-diferencia': return [`(${l}+${a})(${l}-${a})`, `${l}^2-${a * a}`];
    case 'conmutativa': return [`${l}+${it.v}`, `${it.v}+${l}`];
    case 'cuadrado-suma': return [`(${l}+${a})^2`, `${l}^2+${2 * a}${l}+${a * a}`];
    default: return null;
  }
}
export const respuesta3 = it => it.rol;
export const errores3 = it => ROLES.filter(r => r !== it.rol).map(r => ({ id: `${it.rol}-como-${r}`, valor: r }));
export const generar3 = sinReservados(3, base3);
export const error3 = (it, elegida) => (elegida === it.rol ? null : `${it.rol}-como-${elegida}`);

// --- Ejercicio 4: la fórmula de la relación -----------------------------------------------------------------
// La letra `l` es la cantidad que varía (km, meses, GB, invitados, lado). `ct` son décimas de euro.

const lineal = (fija, varia, l) => ({
  ok: P(`${fija}+${varia}${l}`),
  errs: [['parte-fija-por-n', P(`${fija}${l}+${varia}`)], ['sin-parte-fija', P(`${varia}${l}`)], ['fija-dentro', P(`(${fija}+${varia})${l}`)]],
});
const num = x => String(x);
export const CTX4 = {
  taxi: { rangos: { b: [2, 5] }, listas: { ct: [8, 12, 14, 15, 18, 20] }, f: (i) => lineal(num(i.b), num(i.ct / 10), i.l) },
  gimnasio: { rangos: {}, listas: { i: rango(10, 50, 5), mes: rango(15, 45, 5) }, f: (i) => lineal(num(i.i), num(i.mes), i.l) },
  movil: { rangos: { f: [5, 20] }, listas: { g: [5, 15, 20, 30] }, f: (i) => lineal(num(i.f), num(i.g / 10), i.l) },
  fiesta: { rangos: { d: [5, 15] }, listas: { c: rango(50, 300, 10) }, f: (i) => lineal(num(i.c), num(i.d), i.l) },
  cuadrado: {
    rangos: { k: [1, 9] },
    listas: {},
    f: i => {
      const { l, k, lado, q } = i;
      if (q === 'area' && lado === 'x') return { ok: P(`${l}^2`), errs: [['cuadrado-por-dos', P(`2${l}`)], ['area-como-perimetro', P(`4${l}`)]] };
      if (q === 'area') return { ok: P(`(${l}+${k})^2`), errs: [['cuadrado-de-cada-termino', P(`${l}^2+${k * k}`)], ['cuadrado-solo-de-x', P(`${l}^2+${k}`)], ['area-como-perimetro', P(`4(${l}+${k})`)]] };
      if (lado === 'x') return { ok: P(`4${l}`), errs: [['perimetro-como-area', P(`${l}^2`)], ['perimetro-por-dos', P(`2${l}`)]] };
      return { ok: P(`4(${l}+${k})`), errs: [['cuatro-solo-al-primero', P(`4${l}+${k}`)], ['perimetro-como-area', P(`(${l}+${k})^2`)]] };
    },
  },
  rectangulo: { rangos: { k: [1, 10] }, listas: {}, f: i => ({ ok: P(`${i.l}(${i.l}+${i.k})`), errs: [['area-como-perimetro', P(`4${i.l}+${2 * i.k}`)], ['x-cuadrado-mas-k', P(`${i.l}^2+${i.k}`)], ['area-como-suma', P(`2${i.l}+${i.k}`)]] }) },
};
const LETRAS4 = ['x', 'n', 'm', 't'];

function base4(rng) {
  const ctx = rng.elegir(Object.keys(CTX4));
  const C = CTX4[ctx];
  const it = { ctx, l: rng.elegir(LETRAS4) };
  for (const [campo, [a, b]] of Object.entries(C.rangos)) it[campo] = rng.entero(a, b);
  for (const [campo, lista] of Object.entries(C.listas)) it[campo] = rng.elegir(lista);
  if (ctx === 'cuadrado') { it.lado = rng.elegir(['x', 'x+k']); it.q = rng.elegir(['area', 'perimetro']); }
  return it;
}
export const respuesta4 = it => CTX4[it.ctx].f(it).ok;
export const errores4 = it => depurar(CTX4[it.ctx].f(it).errs, respuesta4(it));
export const generar4 = sinReservados(4, base4);
export const error4 = (it, v) => clasificar(v, respuesta4(it), errores4(it));
