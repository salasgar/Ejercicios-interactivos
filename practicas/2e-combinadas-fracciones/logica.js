// Práctica de 2.º «Combinadas y potencias de fracciones» (`2e-combinadas-fracciones`, ficha 17 del reparto P2E): lógica
// pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-combinadas-fracciones.test.js`. Los generadores
// devuelven DATOS. Una fracción del ítem es { n, d } (d > 0, el signo en n).
//
// Cotas de tamaño (para que las cuentas se hagan a mano):
//   ej. 1  base de numerador y denominador ≤ 11 con exponente 2, ≤ 5 con exponente 3 y ≤ 3 con exponente 4; el exponente
//          negativo (−2 a −4) solo con numerador ≥ 2. Resultado: numerador y denominador ≤ 125 (5³), nunca un entero.
//   ej. 2  bases con numerador y denominador de 1 a 9 irreducibles; exponentes de 2 a 6; cuando se pide la base, la fracción
//          pedida ya es irreducible (numerador y denominador ≤ 99) y no es un entero.
//   ej. 3  un paréntesis, 2 o 3 operaciones; operandos de denominador 2 a 8 o un natural de 2 a 4.
//   ej. 4  de 3 a 4 operaciones con potencias y corchetes; bases de las potencias de numerador 1 a 3 y denominador 2 a 5.
//   ej. 3 y 4: en CUALQUIER orden válido de pasos, cada resultado intermedio tiene numerador y denominador ≤ 200 y no es 0;
//   el resultado final es irreducible con numerador y denominador de dos cifras como mucho.

import { huella } from '../_comun/proporcion.js';
import { mcd } from '../_comun/aritmetica.js';
import { crearRng } from '../_comun/rng.js';
import {
  MENOS, ErrorFracciones, fraccion, ERRORES_TIPICOS, analizar, evaluar, aTextoExpresion, pasosPosibles, aplicarPaso,
  pasoCanonico, valorLiteral, nodoEn, NIVEL,
} from '../_comun/fracciones.js';
import { opcionesDePaso, cuentaOperaciones, claveSinOrden } from '../combinadas-fracciones/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const F = x => fraccion(x.n, x.d);
export const dato = f => ({ n: f.num, d: f.den });
export const MAX_PASO = 200;
export const MAX_FINAL = 99;

const depurarCon = (candidatos, buena, iguales) => {
  const salida = [];
  for (const c of candidatos) {
    if (c.valor === null || c.valor === undefined || iguales(c.valor, buena) || salida.some(s => iguales(s.valor, c.valor))) continue;
    salida.push(c);
  }
  return salida;
};
const igualFraccion = (a, b) => a.equals(b);
const depurar = (candidatos, buena) => depurarCon(candidatos, buena, igualFraccion);
const tipico = (id, ...args) => ({ id, valor: ERRORES_TIPICOS[id].fn(...args) });

/** `null` si acierta; `sin-simplificar` si vale lo mismo pero no es irreducible; el error con nombre o `otro-error`. */
function clasificar(resp, errores, v) {
  if (v.equals(resp)) return v.esIrreducible() ? null : 'sin-simplificar';
  return errores.find(e => v.equals(e.valor))?.id ?? 'otro-error';
}

// --- Casos reservados -------------------------------------------------------------

function claveDe(ejercicio, item) {
  return [null, clave1, clave2, clave3, clave4][ejercicio](item);
}
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

/** Una clave que no depende del orden de sumandos y factores para los ej. 3 y 4. */
const claveReserva = (ejercicio, item) => (ejercicio >= 3 ? claveSinOrden(item.texto) : claveDe(ejercicio, item));

export const esReservado = (ejercicio, item) => {
  const clave = claveReserva(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || HUELLAS_EXAMEN.has(huellaDe(ejercicio, item))
    || CASOS_HOJA.some(c => c.ejercicio === ejercicio && (c.clave === clave || c.clave === claveDe(ejercicio, item)));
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

const txt = f => `${f.n}/${f.d}`;

/** Una fracción irreducible de denominador 2..tope y numerador 1..tope. */
function irreducibleAzar(rng, tope, topeNum = tope) {
  for (;;) {
    const d = rng.entero(2, tope);
    const n = rng.entero(1, topeNum);
    if (mcd(n, d) === 1) return { n, d };
  }
}

// --- Ejercicio 1: potencia de una fracción ----------------------------------------------

/** 'pos' (a/b)ⁿ · 'neg' (−a/b)ⁿ · 'expneg' (a/b)⁻ⁿ. */
export const TIPOS_EJ1 = ['pos', 'neg', 'expneg'];

/** Ítem: { tipo, base: { n, d }, exp } con exp entero (negativo en 'expneg'). Respuesta: una fracción irreducible. */
export const generarEj1 = sinReservados(1, rng => {
  for (;;) {
    const tipo = rng.elegir(['pos', 'pos', 'neg', 'neg', 'expneg']);
    const e = rng.elegir([2, 2, 3, 3, 4]);
    const tope = e === 2 ? 11 : e === 3 ? 5 : 3;
    const d = rng.entero(2, tope);
    const n = rng.entero(tipo === 'expneg' ? 2 : 1, tope);
    if (mcd(n, d) !== 1) continue;
    return { tipo, base: { n: tipo === 'neg' ? -n : n, d }, exp: tipo === 'expneg' ? -e : e };
  }
});
export const clave1 = it => `${it.tipo}|${txt(it.base)}|${it.exp}`;

export function respuestaEj1(it) {
  const p = F(it.base).potencia(Math.abs(it.exp));
  return it.exp < 0 ? p.inversa() : p;
}

export function erroresEj1(it) {
  const n = Math.abs(it.exp);
  const b = it.exp < 0 ? F(it.base).inversa() : F(it.base);
  const r = respuestaEj1(it);
  const c = [
    tipico('eleva-solo-el-numerador', b, n),
    tipico('base-por-exponente', b, n),
    { id: 'eleva-solo-el-denominador', valor: fraccion(b.num, b.den ** n) },
    { id: 'multiplica-solo-el-numerador', valor: fraccion(b.num * n, b.den ** n) },
    { id: 'suma-el-exponente', valor: fraccion(b.num + n, b.den + n) },
  ];
  if (it.exp > 0) c.push({ id: 'da-la-vuelta-sin-motivo', valor: b.inversa().potencia(n) });
  if (it.tipo === 'neg') c.push({ id: n % 2 === 0 ? 'potencia-par-negativa' : 'signo-perdido', valor: r.opuesta() });
  if (it.exp < 0) {
    c.push({ id: 'no-invierte-exponente-negativo', valor: F(it.base).potencia(n) });
    c.push({ id: 'exponente-negativo-da-negativo', valor: r.opuesta() });
    c.push({ id: 'invierte-sin-elevar', valor: b });
  }
  return depurar(c, r);
}
export const esAciertoEj1 = (it, v) => v.equals(respuestaEj1(it)) && v.esIrreducible();
export const errorEj1 = (it, v) => clasificar(respuestaEj1(it), erroresEj1(it), v);

// --- Ejercicio 2: propiedades de las potencias con fracciones ---------------------------------

/**
 * 'prod' aᵐ · aᵏ · 'coc' aᵐ : aᵏ · 'pot' (aᵐ)ᵏ  → se pide el exponente (un entero);
 * 'prodExp' aⁿ · bⁿ · 'cocExp' aⁿ : bⁿ          → se pide la base (una fracción irreducible).
 */
export const TIPOS_EJ2 = ['prod', 'coc', 'pot', 'prodExp', 'cocExp'];
export const pideBaseEj2 = it => it.tipo === 'prodExp' || it.tipo === 'cocExp';

/** Ítem: { tipo, a, m, k?, b? } (en prodExp y cocExp, m es el exponente común). */
export const generarEj2 = sinReservados(2, rng => {
  for (;;) {
    const tipo = rng.elegir(['prod', 'coc', 'pot', 'prodExp', 'cocExp']);
    const a = irreducibleAzar(rng, 9);
    let it;
    if (tipo === 'prod') it = { tipo, a, m: rng.entero(2, 5), k: rng.entero(2, 5) };
    else if (tipo === 'coc') {
      const m = rng.entero(2, 6);
      const k = rng.entero(2, 6);
      if (m === k || (m < k && rng.azar() < 0.4)) continue;
      it = { tipo, a, m, k };
    } else if (tipo === 'pot') it = { tipo, a, m: rng.entero(2, 4), k: rng.entero(2, 4) };
    else it = { tipo, a, b: irreducibleAzar(rng, 9), m: rng.entero(2, 4) };
    if (tipo === 'pot' && it.m === 2 && it.k === 2) continue;
    if (pideBaseEj2(it)) {
      const r = respuestaEj2(it);
      if (!r.esIrreducible() || r.esEntera() || r.num > MAX_FINAL || r.den > MAX_FINAL) continue;
      const crudo = it.tipo === 'prodExp' ? F(it.a).multiplicar(F(it.b)) : F(it.a).dividir(F(it.b));
      if (crudo.num !== r.num || crudo.den !== r.den) continue;
    }
    if (erroresEj2(it).length < 1) continue;
    return it;
  }
});
export const clave2 = it => `${it.tipo}|${txt(it.a)}|${it.b ? txt(it.b) : ''}|${it.m}|${it.k ?? ''}`;

export function respuestaEj2(it) {
  switch (it.tipo) {
    case 'prod': return it.m + it.k;
    case 'coc': return it.m - it.k;
    case 'pot': return it.m * it.k;
    case 'prodExp': return F(it.a).multiplicar(F(it.b));
    default: return F(it.a).dividir(F(it.b));
  }
}

export function erroresEj2(it) {
  const { m, k } = it;
  const r = respuestaEj2(it);
  switch (it.tipo) {
    case 'prod':
      return depurarCon([{ id: 'multiplica-exponentes', valor: m * k }, { id: 'resta-exponentes', valor: m - k }], r, (x, y) => x === y);
    case 'coc':
      return depurarCon([{ id: 'suma-exponentes', valor: m + k }, { id: 'exponentes-al-reves', valor: k - m }, { id: 'multiplica-exponentes', valor: m * k }], r, (x, y) => x === y);
    case 'pot':
      return depurarCon([{ id: 'suma-exponentes', valor: m + k }, { id: 'eleva-exponentes', valor: m ** k }], r, (x, y) => x === y);
    case 'prodExp':
      return depurar([tipico('suma-arriba-y-abajo', F(it.a), F(it.b)), { id: 'divide-en-vez-de-multiplicar', valor: F(it.a).dividir(F(it.b)) }], r);
    default:
      return depurar([
        { id: 'multiplica-en-vez-de-dividir', valor: F(it.a).multiplicar(F(it.b)) },
        tipico('invierte-la-primera', F(it.a), F(it.b)),
        tipico('invierte-las-dos', F(it.a), F(it.b)),
        tipico('resta-arriba-y-abajo', F(it.a), F(it.b)),
      ], r);
  }
}
/** `v`: un entero (exponente) o una Fraccion (base), según lo que se pida. */
export const esAciertoEj2 = (it, v) => (pideBaseEj2(it) ? v.equals(respuestaEj2(it)) : v === respuestaEj2(it));
export function errorEj2(it, v) {
  if (esAciertoEj2(it, v)) return null;
  const hallado = erroresEj2(it).find(e => (pideBaseEj2(it) ? v.equals(e.valor) : v === e.valor));
  return hallado?.id ?? 'otro-error';
}

// --- Ejercicios 3 y 4: combinadas paso a paso ------------------------------------------------

/** Formas con un paréntesis y sin potencias (ej. 3); A-E son operandos. */
export const FORMAS3 = [
  '(A + B) · C', '(A − B) · C', '(A + B) : C', '(A − B) : C', 'A : (B + C)', 'A · (B − C)',
  '(A + B) · C − D', '(A − B) : C + D', 'A · (B + C) − D', 'A − B · (C + D)', 'A : (B + C) − D', 'A + (B − C) : D',
];
/** Formas con potencias y corchetes (ej. 4): `X^2` es el operando X elevado a 2 (o la agrupación). */
export const FORMAS4 = [
  'A − B^2 : C', 'A^2 + B · C', 'A · B^2 − C', '(A + B)^2 : C', '(A − B)^2 + C · D', '[A − (B + C)^2] : D',
  'A · [B + (C − D)^2]', '[(A + B)^2 − C] : D', 'A + [B − (C − D)] : E', 'A : [B − (C + D)] + E',
];

function operandoAzar(rng, { esBase }) {
  const r = rng.azar();
  if (r < (esBase ? 0.1 : 0.12)) return { n: rng.entero(esBase ? 2 : 2, esBase ? 3 : 4), d: 1 };
  return esBase ? irreducibleAzar(rng, 5, 3) : irreducibleAzar(rng, rng.elegir([4, 5, 6, 8]), 7);
}

/** Pone operandos a una forma; un operando sin potencia puede ir negado si va el primero, después de · o : , o primero de un paréntesis. */
function rellenar(forma, rng) {
  const potencia = new Set([...forma.matchAll(/([A-E])\^/g)].map(m => m[1]));
  const datos = {};
  for (const l of new Set(forma.match(/[A-E]/g))) datos[l] = operandoAzar(rng, { esBase: potencia.has(l) });
  const negables = [];
  forma.replace(/([A-E])(\^\d)?/g, (m, l, p, pos, todo) => {
    const antes = todo.slice(0, pos);
    if (!p && !potencia.has(l) && (pos === 0 || /[·:] $|[(\[]$/.test(antes))) negables.push(pos);
    return m;
  });
  const negar = negables.length && rng.azar() < 0.3 ? rng.elegir(negables) : -1;
  return forma.replace(/([A-E])(?:\^(\d))?/g, (m, l, p, pos, todo) => {
    const x = datos[l];
    const base = x.d === 1 ? `${x.n}` : `${x.n}/${x.d}`;
    if (p) return x.d === 1 ? `${base}^${p}` : `(${base})^${p}`;
    if (pos !== negar) return base;
    return /[·:] $/.test(todo.slice(0, pos)) ? `(${MENOS}${base})` : `${MENOS}${base}`;
  });
}

const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);

/** Las opciones al preguntar cuánto vale un paso (una potencia incluida): { correcta, falsas: [{ valor, error }] }, distintas por valor. */
export function opcionesDePasoX(arbol, paso) {
  if (paso.tipo !== 'pot') return opcionesDePaso(arbol, paso);
  const a = paso.a;
  const n = paso.b;
  const correcta = paso.valor;
  const rng = crearRng(hash(`${aTextoExpresion(arbol)}|${paso.ruta}`));
  const c = a.den === 1
    ? [['base-por-exponente', fraccion(a.num * n, 1)], ['ignora-el-exponente', a], ['suma-base-y-exponente', fraccion(a.num + n, 1)]]
    : [['eleva-solo-el-numerador', ERRORES_TIPICOS['eleva-solo-el-numerador'].fn(a, n)],
      ['base-por-exponente', ERRORES_TIPICOS['base-por-exponente'].fn(a, n)],
      ['eleva-solo-el-denominador', fraccion(a.num, a.den ** n)]];
  if (a.num < 0) c.push([n % 2 === 0 ? 'potencia-par-negativa' : 'signo-perdido', correcta.opuesta()]);
  const vistas = new Set([correcta.clave()]);
  const falsas = [];
  for (const [error, v] of rng.barajar(c)) {
    if (!v) continue;
    const valor = v.simplificar();
    if (vistas.has(valor.clave()) || Math.abs(valor.num) > 2000 || valor.den > 2000) continue;
    vistas.add(valor.clave());
    falsas.push({ valor, error });
  }
  return { correcta, falsas: falsas.slice(0, 3) };
}

const dentroDeCota = f => Math.abs(f.num) <= MAX_PASO && f.den <= MAX_PASO;

/**
 * ¿Vale la expresión? Se calcula sin error, el resultado final es irreducible de dos cifras como mucho y no es 0, y en TODOS los
 * órdenes válidos de pasos cada resultado está en cota, no es 0 y tiene al menos dos opciones falsas con nombre.
 */
export function valida(texto, { minOperaciones = 2, maxOperaciones = 3 } = {}) {
  let arbol;
  let final;
  try { arbol = analizar(texto); final = evaluar(arbol).simplificar(); } catch (e) { if (e instanceof ErrorFracciones) return false; throw e; }
  if (final.num === 0 || final.den > MAX_FINAL || Math.abs(final.num) > MAX_FINAL) return false;
  const operaciones = cuentaOperaciones(arbol);
  if (operaciones < minOperaciones || operaciones > maxOperaciones) return false;
  const visto = new Set();
  const explorar = x => {
    const clave = aTextoExpresion(x);
    if (visto.has(clave)) return true;
    visto.add(clave);
    if (visto.size > 300) return false;
    if (valorLiteral(x) !== null) return true;
    const pasos = pasosPosibles(x);
    if (!pasos.length) return false;
    return pasos.every(p => p.valor.num !== 0 && dentroDeCota(p.valor)
      && opcionesDePasoX(x, p).falsas.length >= 2 && explorar(aplicarPaso(x, p)));
  };
  return explorar(arbol);
}

function hastaQueValga(rng, ejercicio, formas, opciones) {
  for (let i = 0; i < 6000; i++) {
    const texto = rellenar(rng.elegir(formas), rng);
    if (valida(texto, opciones) && !esReservado(ejercicio, { texto })) return { texto };
  }
  throw new Error('No se encuentra una expresión válida');
}

export const generarEj3 = rng => hastaQueValga(rng, 3, FORMAS3, { minOperaciones: 2, maxOperaciones: 3 });
export const generarEj4 = rng => hastaQueValga(rng, 4, FORMAS4, { minOperaciones: 3, maxOperaciones: 4 });
export const clave3 = it => it.texto;
export const clave4 = it => it.texto;
export const respuestaEj3 = it => evaluar(analizar(it.texto)).simplificar();
export const respuestaEj4 = respuestaEj3;

export const arbolDe = texto => analizar(texto);

/**
 * ¿Qué pasa si el alumno toca la operación de `ruta`? { valido: true, paso } o { valido: false, error, canonico }:
 * 'derecha-a-izquierda' (tocó la segunda de una cadena del mismo nivel) o 'jerarquia-olvidada'.
 */
export function clasificarToque(arbol, ruta) {
  const paso = pasosPosibles(arbol).find(p => p.ruta === ruta);
  if (paso) return { valido: true, paso };
  const nodo = nodoEn(arbol, ruta);
  const rutaIzq = ruta ? `${ruta}.izq` : 'izq';
  const cadena = nodo?.tipo === 'op' && nodo.izq.tipo === 'op' && NIVEL[nodo.izq.op] === NIVEL[nodo.op]
    && pasosPosibles(arbol).some(p => p.ruta === rutaIzq);
  return { valido: false, error: cadena ? 'derecha-a-izquierda' : 'jerarquia-olvidada', canonico: pasoCanonico(arbol) };
}

/** Todas las opciones ordenadas de menor a mayor por valor: [{ valor, error }] con error null en la buena. */
export function opcionesOrdenadas(opciones) {
  const comparar = (x, y) => x.valor.num * y.valor.den - y.valor.num * x.valor.den;
  return [{ valor: opciones.correcta, error: null }, ...opciones.falsas].sort(comparar);
}

/** Los pasos canónicos hasta un solo número: [{ antes (árbol), paso }, …] y el árbol final. */
export function pasosHasta(texto) {
  let x = analizar(texto);
  const pasos = [];
  for (let i = 0; i < 30 && valorLiteral(x) === null; i++) {
    const paso = pasoCanonico(x);
    pasos.push({ antes: x, paso });
    x = aplicarPaso(x, paso);
  }
  return { pasos, final: x };
}
