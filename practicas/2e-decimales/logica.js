// Práctica de 2.º «Operaciones con decimales» (`2e-decimales`, ficha 18 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-decimales.test.js`. Los generadores devuelven DATOS; un decimal del ítem es
// un texto neutro de idioma con punto ('7.5'), que `deTexto` lee y `aTexto(d, idioma)` escribe.
//
// Cotas de tamaño (para que las cuentas se hagan a mano):
//   ej. 1  divisor de 1 o 2 cifras decimales (0,2 a 9,99, nunca un natural); el cociente es exacto, de 0 a 2 cifras decimales
//          y entre 0,2 y 60; el dividendo tiene 3 cifras decimales como mucho y no pasa de 300.
//   ej. 2  2 o 3 operaciones, sin negativos. En CUALQUIER orden válido de pasos, cada resultado intermedio es un decimal
//          exacto de 3 cifras decimales como mucho, no es 0, no pasa de 300 y tiene al menos dos opciones falsas con nombre.
//   ej. 3  N de 1 a 90 con una cifra decimal como mucho; el número entre 0 y 1 o mayor que 1 (nunca 0 ni 1); el resultado es
//          exacto, de 3 cifras decimales como mucho, y distinto de N.
//   ej. 4  el decimal es 0,5, 0,25, 0,2 o 0,75; el otro número es natural y el resultado no pasa de 1000; en la suma, el otro
//          sumando es un decimal de una cifra.

import { huella } from '../_comun/proporcion.js';
import { crearRng } from '../_comun/rng.js';
import {
  decimal, deTexto, aTexto, sumar, restar, multiplicar, dividir, porPotenciaDe10, comparar, deFraccion, mismoValor,
  alinearDerecha, comaMalPuesta, comaSoloEnDivisor, olvidarComaCociente, ERRORES_TIPICOS,
} from '../_comun/decimales.js';
import {
  ErrorFracciones, analizar, evaluar, pasosPosibles, aplicarPaso, pasoCanonico, valorLiteral, nodoEn, NIVEL, fraccion,
} from '../_comun/fracciones.js';
import { cuentaOperaciones } from '../combinadas-fracciones/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const D = x => (typeof x === 'string' ? deTexto(x) : x);
export const txt = d => aTexto(d.normalizar(), 'en');
const dec = (m, k) => decimal(m, k).normalizar();
const OPERACION = { '+': '+', '-': '−', '*': '·', ':': ':' };

/** Los errores con nombre que salen de una cuenta: se ven en la pista del fallo y en el registro. */
export const ERRORES_PROPIOS = {
  'coma-corrida': {
    nombre: { es: 'Ha movido mal la coma: el resultado es 10 veces mayor o menor', en: 'Moved the decimal point wrongly: the result is 10 times too big or too small' },
  },
  'operacion-contraria': {
    nombre: { es: 'Ha hecho la operación contraria', en: 'Did the opposite operation' },
  },
  'coma-solo-en-dividendo': {
    nombre: { es: 'Ha movido la coma solo en el dividendo: hay que moverla en los dos', en: 'Moved the decimal point in the dividend only: it moves in both' },
  },
  'multiplicar-siempre-agranda': {
    nombre: { es: 'Cree que multiplicar siempre agranda', en: 'Thinks multiplying always makes a number bigger' },
  },
  'dividir-siempre-achica': {
    nombre: { es: 'Cree que dividir siempre achica', en: 'Thinks dividing always makes a number smaller' },
  },
  'dividir-por-mayor-agranda': {
    nombre: { es: 'Cree que dividir entre un número mayor que 1 agranda', en: 'Thinks dividing by a number bigger than 1 makes it bigger' },
  },
  'multiplicar-por-mayor-achica': {
    nombre: { es: 'Cree que multiplicar por un número mayor que 1 achica', en: 'Thinks multiplying by a number bigger than 1 makes it smaller' },
  },
  'equivalencia-equivocada': {
    nombre: { es: 'Ha confundido la fracción con el decimal que vale lo mismo', en: 'Mixed up the fraction with the decimal that is worth the same' },
  },
  'fraccion-como-decimas': {
    nombre: { es: 'Ha escrito la fracción como un decimal que no es', en: 'Wrote the fraction as a decimal that it is not' },
  },
};

const tipico = (id, valor) => (valor ? { id, valor } : null);

/** Quita los candidatos nulos, los que valen como la buena y los repetidos por valor. */
function depurar(candidatos, buena) {
  const salida = [];
  for (const c of candidatos) {
    if (!c || !c.valor || mismoValor(c.valor, buena) || salida.some(s => mismoValor(s.valor, c.valor))) continue;
    salida.push(c);
  }
  return salida;
}

function clasificar(resp, errores, v) {
  if (comparar(v, resp) === 0) return null;
  return errores.find(e => comparar(v, e.valor) === 0)?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------

export const clave1 = it => `${it.a}:${it.b}`;
export const clave2 = it => it.texto;
export const clave3 = it => `${it.n}${it.op}${it.c}`;
export const clave4 = it => `${it.tipo}|${it.a}|${it.b}`;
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

// --- Ejercicio 1: dividir entre un decimal --------------------------------------------

const divisorAzar = rng => {
  for (;;) {
    const k = rng.elegir([1, 1, 1, 2]);
    const m = k === 1 ? rng.entero(2, 99) : rng.entero(11, 99);
    if (m % 10 !== 0) return decimal(m, k);
  }
};

export const generarEj1 = sinReservados(1, rng => {
  for (let i = 0; i < 5000; i++) {
    const b = divisorAzar(rng);
    if (comparar(b, 10) >= 0) continue;
    const kq = b.k === 1 ? rng.elegir([0, 0, 1, 1]) : 0;
    const q = decimal(rng.entero(kq === 0 ? 2 : 3, kq === 0 ? 60 : 300), kq).normalizar();
    if (comparar(q, 60) > 0 || comparar(q, '0.2') < 0 || comparar(q, 1) === 0) continue;
    const a = multiplicar(q, b).normalizar();
    if (a.k > 3 || comparar(a, 300) > 0) continue;
    if (!comaSoloEnDivisor(a, b) || !olvidarComaCociente(a, b)) continue;
    return { a: txt(a), b: txt(b) };
  }
  throw new Error('No se encuentra una división válida');
});

export const respuestaEj1 = it => dividir(D(it.a), D(it.b)).cociente.normalizar();

export function erroresEj1(it) {
  const a = D(it.a), b = D(it.b), q = respuestaEj1(it);
  const c = [
    tipico('coma-solo-en-divisor', comaSoloEnDivisor(a, b)),
    tipico('olvida-coma-cociente', olvidarComaCociente(a, b)),
    tipico('coma-solo-en-dividendo', b.k ? dividir(porPotenciaDe10(a, b.k), b).cociente : null),
    { id: 'coma-corrida', valor: porPotenciaDe10(q, 1) },
    { id: 'coma-corrida', valor: porPotenciaDe10(q, -1) },
    { id: 'operacion-contraria', valor: multiplicar(a, b) },
  ];
  return depurar(c, q);
}
export const errorEj1 = (it, v) => clasificar(respuestaEj1(it), erroresEj1(it), v);

/** Las cuentas de la explicación: a : b pasa a (a·10^k) : (b·10^k). */
export function pasosEj1(it) {
  const a = D(it.a), b = D(it.b);
  const k = b.k;
  const a2 = porPotenciaDe10(a, k), b2 = porPotenciaDe10(b, k);
  return { k, potencia: 10 ** k, a2, b2, q: respuestaEj1(it) };
}

// --- Ejercicio 2: combinada con decimales (paso a paso) -----------------------------------

/** El texto del ítem ('(3.5 + 2.4) · 0.5') pasado a fracciones sin simplificar ('(35/10 + 24/10) · 5/10') para el motor. */
export const aTextoMotor = texto => texto.replace(/\d+(?:\.\d+)?/g, s => {
  const d = deTexto(s);
  return `${d.m}/${10 ** d.k}`;
});
export const arbolDe = texto => analizar(aTextoMotor(texto));

const decimalDe = f => deFraccion(fraccion(f.num, f.den));

const FORMAS2 = [
  '(A + B) · C', 'A + B · C', 'A · B − C', '(A − B) · C', 'A − B : C', '(A + B) : C', 'A : B + C', '(A − B) : C',
  'A · B + C : D', 'A : B − C · D', '(A + B) · C − D', 'A · B : C + D', 'A − B · C : D',
];
const DIVISORES = ['0.2', '0.4', '0.5', '0.25', '0.8', '1.5', '2', '2.5', '3', '4', '5', '0.05', '0.1', '1.2'];

function operandoAzar(rng, papel) {
  if (papel === 'divisor') return rng.elegir(DIVISORES);
  if (papel === 'factor') {
    for (;;) {
      const k = rng.elegir([0, 1, 1]);
      const m = k === 0 ? rng.entero(2, 9) : rng.entero(3, 45);
      if (k === 0 || m % 10 !== 0) return txt(decimal(m, k));
    }
  }
  for (;;) {
    const k = rng.elegir([0, 1, 1, 1, 2]);
    const m = k === 0 ? rng.entero(1, 20) : k === 1 ? rng.entero(1, 150) : rng.entero(1, 400);
    if (k === 0 || m % 10 !== 0) return txt(decimal(m, k));
  }
}

function rellenar(forma, rng) {
  const papel = {};
  forma.replace(/([A-D])/g, (m, l, pos, todo) => {
    const antes = todo.slice(0, pos).trimEnd();
    const despues = todo.slice(pos + 1).trimStart();
    papel[l] = antes.endsWith(':') ? 'divisor'
      : (antes.endsWith('·') || despues.startsWith('·') || despues.startsWith(':') ? 'factor' : 'general');
    return m;
  });
  return forma.replace(/[A-D]/g, l => operandoAzar(rng, papel[l]));
}

const MAX_PASO = 300;

/** Las opciones de un paso: { correcta: Decimal, falsas: [{ valor, error }] }, distintas por valor (máximo 3). */
export function opcionesDePasoDec(arbol, paso, texto = '') {
  const a = decimalDe(paso.a), b = decimalDe(paso.b);
  const bien = decimalDe(paso.valor);
  const rng = crearRng(hash(`${texto}|${paso.ruta}|${paso.operacion}`));
  const c = [{ id: 'coma-corrida', valor: porPotenciaDe10(bien, 1) }, { id: 'coma-corrida', valor: porPotenciaDe10(bien, -1) }];
  if (paso.op === '+') c.push(tipico('alinea-a-la-derecha', alinearDerecha(a, b, '+')), tipico('operacion-contraria', comparar(a, b) >= 0 ? restar(a, b) : null));
  if (paso.op === '-') c.push(tipico('alinea-a-la-derecha', alinearDerecha(a, b, '-')), tipico('operacion-contraria', sumar(a, b)));
  if (paso.op === '*') c.push(tipico('coma-mal-puesta', comaMalPuesta(a, b)), tipico('operacion-contraria', sumar(a, b)));
  if (paso.op === ':') c.push(tipico('coma-solo-en-divisor', comaSoloEnDivisor(a, b)), tipico('olvida-coma-cociente', olvidarComaCociente(a, b)), tipico('operacion-contraria', multiplicar(a, b)));
  const falsas = depurar(rng.barajar(c.filter(Boolean)), bien).filter(f => f.valor.m >= 0 && f.valor.k <= 6).slice(0, 3);
  return { correcta: bien, falsas };
}
const hash = s => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.codePointAt(0)) >>> 0, 7);

function dentroDeCota(f) {
  const d = decimalDe(f);
  return d !== null && d.k <= 3 && d.m > 0 && comparar(d, MAX_PASO) <= 0;
}

/** ¿Vale la expresión? Todos los órdenes válidos de pasos dan decimales exactos en cota, con al menos dos opciones falsas. */
export function valida(texto, { minOperaciones = 2, maxOperaciones = 3 } = {}) {
  let arbol;
  try { arbol = arbolDe(texto); evaluar(arbol); } catch (e) { if (e instanceof ErrorFracciones) return false; throw e; }
  const n = cuentaOperaciones(aTextoMotor(texto));
  if (n < minOperaciones || n > maxOperaciones) return false;
  const visto = new Set();
  const explorar = x => {
    const clave = JSON.stringify(x);
    if (visto.has(clave)) return true;
    visto.add(clave);
    if (visto.size > 300) return false;
    if (valorLiteral(x) !== null) return true;
    const pasos = pasosPosibles(x);
    if (!pasos.length) return false;
    return pasos.every(p => dentroDeCota(p.valor) && opcionesDePasoDec(x, p, texto).falsas.length >= 2 && explorar(aplicarPaso(x, p)));
  };
  return explorar(arbol);
}

export const generarEj2 = rng => {
  for (let i = 0; i < 8000; i++) {
    const texto = rellenar(rng.elegir(FORMAS2), rng);
    if ((texto.match(/\d\.\d/g) ?? []).length >= 2 && valida(texto) && !esReservado(2, { texto })) return { texto };
  }
  throw new Error('No se encuentra una expresión válida');
};
export const respuestaEj2 = it => decimalDe(evaluar(arbolDe(it.texto)).simplificar());

/** ¿Qué pasa si el alumno toca la operación de `ruta`? { valido: true, paso } o { valido: false, error, canonico }. */
export function clasificarToque(arbol, ruta) {
  const paso = pasosPosibles(arbol).find(p => p.ruta === ruta);
  if (paso) return { valido: true, paso };
  const nodo = nodoEn(arbol, ruta);
  const rutaIzq = ruta ? `${ruta}.izq` : 'izq';
  const cadena = nodo?.tipo === 'op' && nodo.izq.tipo === 'op' && NIVEL[nodo.izq.op] === NIVEL[nodo.op]
    && pasosPosibles(arbol).some(p => p.ruta === rutaIzq);
  return { valido: false, error: cadena ? 'derecha-a-izquierda' : 'jerarquia-olvidada', canonico: pasoCanonico(arbol) };
}

/** Todas las opciones ordenadas de menor a mayor: [{ valor, error }], con error null en la buena. */
export function opcionesOrdenadas(o) {
  // Las falsas traen el nombre del error en `id`; la página decide «mal» por `error`: sin copiarlo, elegir una falsa contaba como acierto.
  return [{ valor: o.correcta, error: null }, ...o.falsas.map(f => ({ ...f, error: f.error ?? f.id }))].sort((x, y) => comparar(x.valor, y.valor));
}

/** Los pasos canónicos hasta un solo número: [{ antes, paso }] y el árbol final. */
export function pasosHasta(texto) {
  let x = arbolDe(texto);
  const pasos = [];
  for (let i = 0; i < 30 && valorLiteral(x) === null; i++) {
    const paso = pasoCanonico(x);
    pasos.push({ antes: x, paso });
    x = aplicarPaso(x, paso);
  }
  return { pasos, final: x };
}

/** La operación de un paso en decimales (idioma): '3,5 + 2,4'. */
export const operacionDe = (paso, idioma) =>
  `${aTexto(decimalDe(paso.a), idioma)} ${OPERACION[paso.op]} ${aTexto(decimalDe(paso.b), idioma)}`;

/** La expresión (un árbol del motor) con los números como decimales; con `marcar`, las operaciones se pueden tocar. */
export function htmlDecimal(arbol, idioma, { marcar = false } = {}) {
  const tocable = (s, ruta) => (marcar ? `<span class="frac-op" data-ruta="${ruta}" role="button" tabindex="0">${s}</span>` : s);
  const hijo = (ruta, k) => (ruta ? `${ruta}.${k}` : k);
  const pinta = (n, ruta) => {
    switch (n.tipo) {
      case 'num': return aTexto(decimalDe(n.valor), idioma);
      case 'par': return `${n.forma === '[' ? '[' : '('}${pinta(n.arg, hijo(ruta, 'arg'))}${n.forma === '[' ? ']' : ')'}`;
      case 'op': return `${pinta(n.izq, hijo(ruta, 'izq'))} ${tocable(OPERACION[n.op], ruta)} ${pinta(n.der, hijo(ruta, 'der'))}`;
      default: throw new ErrorFracciones('sintaxis', `Nodo desconocido: ${n.tipo}`);
    }
  };
  return `<span class="cuenta-dec">${pinta(arbol, '')}</span>`;
}

export const clave2Final = it => txt(respuestaEj2(it));

// --- Ejercicio 3: ¿más o menos? -------------------------------------------------------

const MENORES_QUE_1 = ['0.1', '0.2', '0.25', '0.3', '0.4', '0.5', '0.6', '0.75', '0.8', '0.9', '0.05'];
const MAYORES_QUE_1 = ['1.2', '1.25', '1.5', '2', '2.5', '3', '4', '5', '10'];

export const resultadoEj3 = it => (it.op === '*' ? multiplicar(D(it.n), D(it.c)) : dividir(D(it.n), D(it.c)).cociente).normalizar();
/** 'mayor' o 'menor' que N. */
export const respuestaEj3 = it => (comparar(resultadoEj3(it), D(it.n)) > 0 ? 'mayor' : 'menor');
export const OTRA = { mayor: 'menor', menor: 'mayor' };

export const generarEj3 = sinReservados(3, rng => {
  for (let i = 0; i < 2000; i++) {
    const k = rng.elegir([0, 1, 1]);
    const n = decimal(k === 0 ? rng.entero(2, 90) : rng.entero(5, 400), k).normalizar();
    const c = rng.elegir(rng.azar() < 0.5 ? MENORES_QUE_1 : MAYORES_QUE_1);
    const op = rng.elegir(['*', ':']);
    const it = { n: txt(n), op, c };
    let r;
    try { r = resultadoEj3(it); } catch (e) { continue; }
    if (op === ':' && !dividir(n, D(c)).exacta) continue;
    if (r.k > 3 || comparar(r, n) === 0 || comparar(r, 500) > 0) continue;
    return it;
  }
  throw new Error('No se encuentra un ítem válido');
});

export function errorEj3(it, elegida) {
  if (elegida === respuestaEj3(it)) return null;
  const menorQue1 = comparar(D(it.c), 1) < 0;
  if (it.op === '*') return menorQue1 ? 'multiplicar-siempre-agranda' : 'multiplicar-por-mayor-achica';
  return menorQue1 ? 'dividir-siempre-achica' : 'dividir-por-mayor-agranda';
}

// --- Ejercicio 4: cálculo mental ---------------------------------------------------------

export const EQUIVALENCIAS = [
  { d: '0.5', n: 1, m: 2 },
  { d: '0.25', n: 1, m: 4 },
  { d: '0.2', n: 1, m: 5 },
  { d: '0.75', n: 3, m: 4 },
];
const FALSA_FRACCION = { '0.5': [1, 5], '0.25': [1, 5], '0.2': [1, 2], '0.75': [1, 3] };
const FRACCION_COMO_DECIMAL = { '1/2': '0.2', '1/4': '0.4', '3/4': '0.34', '1/5': '0.15' };
const SUMANDOS = ['0.1', '0.2', '0.3', '0.5', '0.6', '0.7', '1.5', '2.5', '0.4'];

export const equivalencia = d => EQUIVALENCIAS.find(e => e.d === d);

export const generarEj4 = sinReservados(4, rng => {
  const tipo = rng.elegir(['por', 'por', 'entre', 'entre', 'suma']);
  if (tipo === 'suma') {
    const e = rng.elegir(EQUIVALENCIAS);
    const orden = rng.elegir(['fd', 'df']);
    return { tipo, a: `${e.n}/${e.m}`, b: rng.elegir(SUMANDOS), orden };
  }
  const e = rng.elegir(EQUIVALENCIAS);
  const veces = tipo === 'por' ? rng.entero(1, Math.floor(1000 / e.m)) : rng.entero(1, Math.floor(60 / e.n));
  return { tipo, a: e.d, b: String((tipo === 'por' ? e.m : e.n) * veces) };
});

export function respuestaEj4(it) {
  if (it.tipo === 'suma') {
    const [n, m] = it.a.split('/').map(Number);
    return sumar(deFraccion(fraccion(n, m)), D(it.b)).normalizar();
  }
  return (it.tipo === 'por' ? multiplicar(D(it.a), D(it.b)) : dividir(D(it.b), D(it.a)).cociente).normalizar();
}

export function erroresEj4(it) {
  const bien = respuestaEj4(it);
  if (it.tipo === 'suma') {
    const mal = D(FRACCION_COMO_DECIMAL[it.a]);
    return depurar([tipico('fraccion-como-decimas', sumar(mal, D(it.b))), { id: 'coma-corrida', valor: porPotenciaDe10(bien, 1) }], bien);
  }
  const d = D(it.a), n = D(it.b);
  const [fn, fm] = FALSA_FRACCION[it.a];
  const conFalsa = it.tipo === 'por' ? dividir(multiplicar(n, fn), fm, 3).cociente : dividir(multiplicar(n, fm), fn, 3).cociente;
  return depurar([
    tipico('equivalencia-equivocada', conFalsa),
    tipico('operacion-contraria', it.tipo === 'por' ? dividir(n, d).cociente : multiplicar(n, d)),
    { id: 'coma-corrida', valor: porPotenciaDe10(bien, 1) },
    { id: 'coma-corrida', valor: porPotenciaDe10(bien, -1) },
  ], bien);
}
export const errorEj4 = (it, v) => clasificar(respuestaEj4(it), erroresEj4(it), v);

export const fraccionDe = it => {
  const [n, m] = it.a.split('/').map(Number);
  return { n, m };
};
