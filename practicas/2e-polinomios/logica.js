// Práctica de 2.º «Polinomios» (`2e-polinomios`, ficha 58 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-polinomios.test.js`. Los generadores devuelven DATOS: un término es `[coef, exp]`
// (coef entero, exp de 0 a 4) y un polinomio escrito es una lista de términos con su letra `l`; los textos, en `textos.js`.
//
//   Ej. 1  reduce un polinomio (escribirlo), o di su grado o su término independiente (un número).
//   Ej. 2  suma o resta de dos polinomios: se teclea el resultado reducido.
//   Ej. 3  monomio por polinomio: se teclea el desarrollo reducido.
//   Ej. 4  polinomio por polinomio: se teclea el producto reducido, o lo que va en una celda de la tabla.
//   Ej. 5  saca factor común: dos casillas, el factor y el paréntesis.

import { huella } from '../_comun/proporcion.js';
import {
  polinomio, monomio, P0, leerPolinomio, leerNumero, sumandos, revisarFactorComun, mismaRespuesta,
  modeloDeAreas, ERRORES_TIPICOS,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'grado-primer-termino': { nombre: P('Ha dado el exponente del primer término escrito, no el mayor', 'Gave the power of the first term written, not the largest') },
  'grado-numero-de-terminos': { nombre: P('Ha contado los términos en vez de mirar el exponente mayor', 'Counted the terms instead of looking at the largest power') },
  'independiente-primer-termino': { nombre: P('Ha dado el número del primer término escrito', 'Gave the number of the first term written') },
  'independiente-ultimo-termino': { nombre: P('Ha dado el número del último término escrito', 'Gave the number of the last term written') },
  'independiente-signo': { nombre: P('Ha dado el término independiente sin su signo', 'Gave the constant term without its sign') },
  'signo-de-la-celda': { nombre: P('Ha puesto mal el signo del producto de la celda', 'Got the sign of the product in the cell wrong') },
  'signo-del-ultimo': { nombre: P('Ha puesto mal el signo del último producto', 'Got the sign of the last product wrong') },
  'factor-sin-sacar': { nombre: P('Ha dejado el polinomio entero dentro del paréntesis', 'Left the whole polynomial inside the bracket') },
  'factor-comun-incompleto': ERRORES_TIPICOS['factor-comun-incompleto'],
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Polinomios escritos --------------------------------------------------------------------

export const LETRAS = ['x', 'x', 'x', 'x', 'a', 'y', 'n', 't'];
export const COTAS = { coef: 9, coefMonomio: 6, coefFactorComun: 6, gradoMax: 3, gradoProducto: 4, terminosEscritos: 7, coefCruzado: 4 };

const mon = (c, e, l) => monomio(c, e ? { [l]: e } : {});
/** El polinomio (reducido) de una lista de términos `[coef, exp]`. */
export const pol = (terminos, l) => terminos.reduce((s, [c, e]) => s.sumar(mon(c, e, l)), P0);
/** Un término como texto con su signo: 3x, −x², 5. */
export const txtTermino = ([c, e], l) => mon(c, e, l).aTexto();
/** La lista tal como está escrita (sin reducir ni reordenar): 3x − 2 + 5x² − x. */
export const escribir = (terminos, l) => terminos.map(([c, e], i) => (i === 0
  ? txtTermino([c, e], l)
  : `${c < 0 ? '−' : '+'} ${txtTermino([Math.abs(c), e], l)}`)).join(' ');
/** El monomio `[coef, exp]` por un polinomio escrito, con el monomio delante del paréntesis. */
const signoDe = c => (c < 0 ? -1 : 1);

// --- Casos reservados -------------------------------------------------------------------

const lista = t => t.map(([c, e]) => `${c}e${e}`).join(',');
export const clave1 = it => `${it.kind}|${it.l}|${lista(it.escrito)}`;
export const clave2 = it => `${it.op}|${it.l}|${lista(it.P)}|${lista(it.Q)}`;
export const clave3 = it => `${it.l}|${lista([it.k])}|${lista(it.Q)}`;
export const clave4 = it => `${it.kind}|${it.l}|${lista(it.A)}|${lista(it.B)}|${it.cell ? it.cell.join('-') : ''}`;
export const clave5 = it => `${it.l}|${lista([it.F])}|${lista(it.C)}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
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

// --- Azar común ------------------------------------------------------------------------------

const sinCero = (rng, max) => { const v = rng.entero(1, max); return rng.azar() < 0.5 ? -v : v; };
/** Un polinomio reducido con los grados dados (de mayor a menor) y coeficientes de ±1 a `max`. */
const conGrados = (rng, grados, max = COTAS.coef) => grados.map(e => [sinCero(rng, max), e]);
function gradosAzar(rng, gradoMax, n) {
  const todos = Array.from({ length: gradoMax + 1 }, (_, i) => gradoMax - i);
  const resto = rng.barajar(todos.slice(1)).slice(0, n - 1);
  return [gradoMax, ...resto].sort((a, b) => b - a);
}
const igual = (p, q) => p.equals(q);
const siDistinto = (valor, buena) => (valor && !valor.equals(buena) ? valor : null);

// --- Ejercicio 1: reconoce y reduce ------------------------------------------------------------

export const respuesta1 = it => {
  const r = pol(it.escrito, it.l);
  if (it.kind === 'reduce') return r;
  if (it.kind === 'grado') return r.grado();
  return r.terminoIndependiente().valor();
};

function generar1Base(rng) {
  const l = rng.elegir(LETRAS);
  const kind = rng.elegir(['reduce', 'reduce', 'reduce', 'reduce', 'grado', 'grado', 'independiente', 'independiente']);
  if (kind === 'reduce') {
    const g = rng.elegir([2, 2, 3]);
    const reducido = conGrados(rng, gradosAzar(rng, g, 3));
    const escrito = [];
    const partidos = new Set(rng.barajar([0, 1, 2]).slice(0, rng.elegir([1, 2])));
    reducido.forEach(([c, e], i) => {
      if (!partidos.has(i)) { escrito.push([c, e]); return; }
      const c1 = rng.entero(Math.max(-COTAS.coef, c - COTAS.coef), Math.min(COTAS.coef, c + COTAS.coef));
      const c2 = c - c1;
      if (c1 === 0 || c2 === 0 || Math.abs(c2) > COTAS.coef) escrito.push([c, e]);
      else escrito.push([c1, e], [c2, e]);
    });
    if (rng.azar() < 0.3) {
      const libres = [0, 1, 2, 3].filter(e => e <= g && !reducido.some(([, ee]) => ee === e));
      if (libres.length) { const c = sinCero(rng, 6), e = rng.elegir(libres); escrito.push([c, e], [-c, e]); }
    }
    if (escrito.length < 4 || escrito.length > COTAS.terminosEscritos) return null;
    return { ej: 1, kind, l, escrito: rng.barajar(escrito) };
  }
  const g = rng.elegir([1, 2, 3, 3, 4]);
  const n = rng.entero(3, Math.min(4, g + 1));
  let grados = gradosAzar(rng, g, Math.min(n, g + 1));
  if (kind === 'independiente' && rng.azar() < 0.15) grados = grados.filter(e => e > 0);
  else if (kind === 'independiente' && !grados.includes(0)) grados = [...grados.slice(0, -1), 0];
  if (grados.length < 2) return null;
  const escrito = rng.barajar(conGrados(rng, grados));
  return { ej: 1, kind, l, escrito };
}

/** Los errores con nombre de un ítem del ej. 1: { id, valor } (un polinomio o un número). */
export function errores1(it) {
  const buena = respuesta1(it);
  const { l, escrito } = it;
  const lista = [];
  const R = pol(escrito, l);
  if (it.kind === 'reduce') {
    // Sumar los exponentes al juntar semejantes: 3x² + 2x² = 5x⁴.
    const grupos = new Map();
    for (const [c, e] of escrito) grupos.set(e, [...(grupos.get(e) ?? []), c]);
    let mal = P0;
    for (const [e, cs] of grupos) mal = mal.sumar(mon(cs.reduce((a, b) => a + b, 0), e > 0 && cs.length > 1 ? e * cs.length : e, l));
    lista.push({ id: 'sumar-exponentes-al-sumar', valor: siDistinto(mal, buena) });
    lista.push({ id: 'juntar-no-semejantes', valor: juntarNoSemejantes(R, l, buena) });
  } else if (it.kind === 'grado') {
    lista.push({ id: 'grado-primer-termino', valor: escrito[0][1] });
    lista.push({ id: 'grado-numero-de-terminos', valor: escrito.length });
  } else {
    const indep = escrito.find(([, e]) => e === 0);
    lista.push({ id: 'independiente-primer-termino', valor: escrito[0][0] });
    lista.push({ id: 'independiente-ultimo-termino', valor: escrito[escrito.length - 1][0] });
    lista.push({ id: 'independiente-signo', valor: indep ? -indep[0] : null });
  }
  return depurar(lista, buena);
}

/** 2x + 3 = 5x: el número se junta con el término de menor grado que lleva letra. */
function juntarNoSemejantes(R, l, buena) {
  const ts = R.terminos();
  const k = ts.find(t => Object.keys(t.exps).length === 0);
  const conLetra = ts.filter(t => Object.keys(t.exps).length > 0);
  if (!k || !conLetra.length) return null;
  const menor = conLetra[conLetra.length - 1];
  const c = menor.coef.sumar(k.coef);
  if (c.num === 0) return null;
  const resto = ts.filter(t => t !== k && t !== menor).reduce((s, t) => s.sumar(new (R.constructor)([t])), P0);
  return siDistinto(resto.sumar(new (R.constructor)([{ coef: c, exps: menor.exps }])), buena);
}

/** Quita lo que vale lo mismo que la buena y los repetidos. `valor` puede ser un polinomio o un número. */
function depurar(candidatos, buena) {
  const salida = [];
  const mismo = (a, b) => (typeof a === 'number' || typeof b === 'number' ? a === b : a.equals(b));
  for (const { id, valor } of candidatos) {
    if (valor === null || valor === undefined || mismo(valor, buena) || salida.some(s => mismo(s.valor, valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}

export const generar1 = sinReservados(1, rng => {
  for (let i = 0; i < 500; i++) {
    const it = generar1Base(rng);
    if (it && errores1(it).length >= 1 && (it.kind !== 'reduce' || pol(it.escrito, it.l).numeroDeTerminos() >= 2)) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 1');
});

// --- Ejercicio 2: suma y resta -------------------------------------------------------------------

export const respuesta2 = it => (it.op === '+' ? pol(it.P, it.l).sumar(pol(it.Q, it.l)) : pol(it.P, it.l).restar(pol(it.Q, it.l)));

function generar2Base(rng) {
  const l = rng.elegir(LETRAS);
  const g = rng.elegir([2, 2, 3]);
  const nP = rng.entero(2, Math.min(3, g + 1)), nQ = rng.entero(2, Math.min(3, g + 1));
  const Pp = conGrados(rng, gradosAzar(rng, g, nP));
  const Qp = conGrados(rng, gradosAzar(rng, rng.elegir([g, g, g - 1]), nQ));
  const op = rng.elegir(['+', '-']);
  const it = { ej: 2, op, l, P: Pp, Q: Qp };
  const grados = new Set(Pp.map(([, e]) => e));
  if (!Qp.some(([, e]) => grados.has(e))) return null;
  const r = respuesta2(it);
  if (r.numeroDeTerminos() < 2) return null;
  return it;
}

export function errores2(it) {
  const buena = respuesta2(it);
  const { l } = it;
  const A = pol(it.P, l), B = pol(it.Q, l);
  const lista = [];
  if (it.op === '-') {
    lista.push({ id: 'restar-solo-el-primero', valor: ERRORES_TIPICOS['restar-solo-el-primero'].fn(A, B) });
    lista.push({ id: 'restar-sumando', valor: ERRORES_TIPICOS['restar-sumando'].fn(A, B) });
  }
  // Juntar semejantes sumando también los exponentes: 3x² + 2x² = 5x⁴.
  const tA = new Map(it.P.map(([c, e]) => [e, c])), tQ = new Map(it.Q.map(([c, e]) => [e, c]));
  let mal = P0;
  const signoQ = it.op === '-' ? -1 : 1;
  for (const e of new Set([...tA.keys(), ...tQ.keys()])) {
    const c = (tA.get(e) ?? 0) + signoQ * (tQ.get(e) ?? 0);
    mal = mal.sumar(mon(c, e > 0 && tA.has(e) && tQ.has(e) ? 2 * e : e, l));
  }
  lista.push({ id: 'sumar-exponentes-al-sumar', valor: siDistinto(mal, buena) });
  lista.push({ id: 'juntar-no-semejantes', valor: juntarNoSemejantes(buena, l, buena) });
  return depurar(lista, buena);
}
export const generar2 = sinReservados(2, rng => {
  for (let i = 0; i < 500; i++) {
    const it = generar2Base(rng);
    if (it && errores2(it).length >= 2) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 2');
});

// --- Ejercicio 3: monomio por polinomio ------------------------------------------------------------

export const respuesta3 = it => mon(...it.k, it.l).multiplicar(pol(it.Q, it.l));

function generar3Base(rng) {
  const l = rng.elegir(LETRAS);
  const e = rng.elegir([0, 1, 1, 2]);
  const c = sinCero(rng, COTAS.coefMonomio);
  if (c === 1 && e === 0) return null;
  const n = rng.elegir([2, 2, 3]);
  const grados = gradosAzar(rng, rng.elegir([1, 2, 2]), n);
  return { ej: 3, l, k: [c, e], Q: conGrados(rng, grados) };
}

export function errores3(it) {
  const buena = respuesta3(it);
  const { l } = it;
  const K = mon(...it.k, l), Q = pol(it.Q, l);
  const lista = [
    { id: 'distributiva-solo-primero', valor: ERRORES_TIPICOS['distributiva-solo-primero'].fn(K, Q) },
    { id: 'distributiva-signo', valor: ERRORES_TIPICOS['distributiva-signo'].fn(K, Q) },
  ];
  for (const id of ['sumar-coeficientes-al-multiplicar', 'multiplicar-exponentes']) {
    let mal = P0, cambia = false;
    for (const t of Q.monomios()) {
      const v = ERRORES_TIPICOS[id].fn(K, t);
      if (v) cambia = true;
      mal = mal.sumar(v ?? K.multiplicar(t));
    }
    lista.push({ id, valor: cambia ? siDistinto(mal, buena) : null });
  }
  return depurar(lista, buena);
}
export const generar3 = sinReservados(3, rng => {
  for (let i = 0; i < 500; i++) {
    const it = generar3Base(rng);
    if (it && errores3(it).length >= 2) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 3');
});

// --- Ejercicio 4: polinomio por polinomio --------------------------------------------------------

const factorDe = (it, lado) => it[lado].map(t => mon(t[0], t[1], it.l));
/** La figura (o su fallo) con los datos del ítem: se usa para comprobar que cabe y luego en `textos.js`. */
export function figura4(it, idioma) {
  return modeloDeAreas({
    filas: factorDe(it, 'A'), columnas: factorDe(it, 'B'),
    ocultar: it.kind === 'celda' ? [it.cell] : [], rotularCeldas: it.kind === 'celda', idioma,
  });
}
export const producto4 = it => pol(it.A, it.l).multiplicar(pol(it.B, it.l));
export const celda4 = it => mon(...it.A[it.cell[0]], it.l).multiplicar(mon(...it.B[it.cell[1]], it.l));
export const respuesta4 = it => (it.kind === 'celda' ? celda4(it) : producto4(it));

function generar4Base(rng) {
  const l = rng.elegir(LETRAS);
  const forma = rng.elegir(['xx', 'xx', 'px', 'pq', 'tri']);
  const coef = () => sinCero(rng, COTAS.coef);
  const lead = () => rng.elegir([2, 3, 4]);
  let A, B;
  if (forma === 'xx') { A = [[1, 1], [coef(), 0]]; B = [[1, 1], [coef(), 0]]; }
  else if (forma === 'px') { A = [[lead(), 1], [coef(), 0]]; B = [[1, 1], [coef(), 0]]; }
  else if (forma === 'pq') { A = [[lead(), 1], [coef(), 0]]; B = [[rng.elegir([1, 2, 3, 4]), 1], [coef(), 0]]; }
  else { A = [[rng.elegir([1, 1, 2]), 1], [coef(), 0]]; B = [[1, 2], [sinCero(rng, 6), 1], [coef(), 0]]; }
  if (rng.azar() < 0.5) [A, B] = [B, A];
  if (A.length === 2 && B.length === 2) {
    const cruz = A[0][0] * B[1][0] + A[1][0] * B[0][0];
    if (cruz === 0 || (A[0][0] === B[0][0] && A[1][0] === B[1][0])) return null;
  }
  const kind = rng.elegir(['producto', 'producto', 'celda']);
  const it = { ej: 4, kind, l, A, B };
  if (kind === 'celda') it.cell = [rng.entero(0, A.length - 1), rng.entero(0, B.length - 1)];
  if (kind === 'celda') {
    const buena = celda4(it).clave();
    let iguales = 0;
    for (const a of A) for (const b of B) if (mon(...a, l).multiplicar(mon(...b, l)).clave() === buena) iguales++;
    if (iguales > 1) return null;
  }
  try { figura4(it, 'es'); figura4(it, 'en'); } catch { return null; }
  return it;
}

export function errores4(it) {
  const buena = respuesta4(it);
  const lista = [];
  if (it.kind === 'celda') {
    lista.push({ id: 'signo-de-la-celda', valor: buena.opuesto() });
    const [a, b] = [mon(...it.A[it.cell[0]], it.l), mon(...it.B[it.cell[1]], it.l)];
    lista.push({ id: 'sumar-coeficientes-al-multiplicar', valor: ERRORES_TIPICOS['sumar-coeficientes-al-multiplicar'].fn(a, b) });
    lista.push({ id: 'multiplicar-exponentes', valor: ERRORES_TIPICOS['multiplicar-exponentes'].fn(a, b) });
  } else {
    const A = pol(it.A, it.l), B = pol(it.B, it.l);
    lista.push({ id: 'producto-sin-cruzados', valor: ERRORES_TIPICOS['producto-sin-cruzados'].fn(A, B) });
    const ultimo = mon(...it.A[it.A.length - 1], it.l).multiplicar(mon(...it.B[it.B.length - 1], it.l));
    lista.push({ id: 'signo-del-ultimo', valor: buena.restar(ultimo).restar(ultimo) });
  }
  return depurar(lista, buena);
}
export const generar4 = sinReservados(4, rng => {
  for (let i = 0; i < 1000; i++) {
    const it = generar4Base(rng);
    if (it && errores4(it).length >= 1) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 4');
});

// --- Ejercicio 5: saca factor común ---------------------------------------------------------------

const F5 = it => mon(...it.F, it.l);
export const polinomio5 = it => F5(it).multiplicar(pol(it.C, it.l));
/** La factorización que se da por buena: { factor, cociente } (con el factor positivo). */
export const respuesta5 = it => ({ factor: F5(it), cociente: pol(it.C, it.l) });

function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function generar5Base(rng) {
  const l = rng.elegir(LETRAS);
  const k = rng.elegir([1, 2, 2, 3, 3, 4, 5, 6]);
  const m = rng.elegir([0, 1, 1, 2]);
  if (k === 1 && m === 0) return null;
  const n = rng.elegir([2, 2, 3]);
  const grados = [...gradosAzar(rng, rng.elegir([1, 2, 2]), n).slice(0, -1).filter(e => e > 0), 0];
  if (grados.length < 2) return null;
  const C = conGrados(rng, grados);
  if (C.reduce((g, [c]) => mcd(g, c), 0) !== 1) return null;
  return { ej: 5, l, F: [k, m], C };
}

/** Las factorizaciones mal hechas que tienen nombre. */
export function errores5(it) {
  const P5 = polinomio5(it);
  const lista = [];
  for (const id of ['factor-comun-incompleto', 'factor-comun-sin-dividir-letras', 'factor-comun-sin-el-uno']) {
    const v = ERRORES_TIPICOS[id].fn(P5);
    if (v && !mismaRespuesta(v, respuesta5(it))) lista.push({ id, valor: v });
  }
  return lista;
}

/** `factor` y `cociente`: Polinomios leídos. null si acierta; si no, el id del error o 'otro-error'. */
export function error5(it, factor, cociente) {
  const P5 = polinomio5(it);
  const r = revisarFactorComun(P5, factor, cociente);
  if (r.valido && r.completo) return null;
  for (const e of errores5(it)) if (mismaRespuesta({ factor, cociente }, e.valor)) return e.id;
  if (r.valido && polinomio(factor).equals(1)) return 'factor-sin-sacar';
  if (r.valido) return 'factor-comun-incompleto';
  return 'otro-error';
}
export const generar5 = sinReservados(5, rng => {
  for (let i = 0; i < 500; i++) { const it = generar5Base(rng); if (it) return it; }
  throw new Error('No se encuentra un ítem del ej. 5');
});

// --- Lo que teclea el alumno ---------------------------------------------------------------------

const MSG = {
  'sin-parentesis': P('Escribe el resultado sin paréntesis ni productos: solo sumas y restas de términos.', 'Type the result without brackets or products: just sums and differences of terms.'),
  'sin-reducir': P('Junta los términos semejantes: no debe haber dos términos con la misma parte de letra.', 'Collect the like terms: there must not be two terms with the same letter part.'),
  'no-monomio': P('Aquí va un solo término (como 6x o −3x²), distinto de 0.', 'Here goes a single term (like 6x or −3x²), not 0.'),
  'no-entero': P('Escribe un número entero (por ejemplo 3 o −2).', 'Type a whole number (for example 3 or −2).'),
  'factor-no-monomio': P('El factor común es un solo término (como 2x o 3), no una suma.', 'The common factor is a single term (like 2x or 3), not a sum.'),
};
const letrasDe = it => [it.l];

/** Lee un polinomio reducido (ej. 1 reduce, 2, 3 y 4 producto): { ok, valor } o { ok: false, mensaje }. */
export function leerReducido(texto, it) {
  const t = String(texto ?? '');
  if (/[()[\]{}·*×]/.test(t)) return { ok: false, motivo: 'sin-parentesis', mensaje: MSG['sin-parentesis'] };
  const r = leerPolinomio(t, { letras: letrasDe(it), maxGrado: COTAS.gradoProducto });
  if (!r.ok) return r;
  if (sumandos(r.ast).length !== r.valor.numeroDeTerminos() || r.valor.esCero()) return { ok: false, motivo: 'sin-reducir', mensaje: MSG['sin-reducir'] };
  return r;
}
export function leerNumeroEntero(texto) {
  const v = leerNumero(String(texto ?? ''));
  if (!v || v.den !== 1) return { ok: false, motivo: 'no-entero', mensaje: MSG['no-entero'] };
  return { ok: true, valor: v.num };
}
export function leerCelda(texto, it) {
  const r = leerPolinomio(String(texto ?? ''), { letras: letrasDe(it), maxGrado: COTAS.gradoProducto });
  if (!r.ok) return r;
  if (!r.valor.esMonomio() || r.valor.esCero()) return { ok: false, motivo: 'no-monomio', mensaje: MSG['no-monomio'] };
  return r;
}
export function leerFactor(texto, it) {
  const r = leerPolinomio(String(texto ?? ''), { letras: letrasDe(it), maxGrado: COTAS.gradoProducto });
  if (!r.ok) return r;
  if (!r.valor.esMonomio() || r.valor.esCero()) return { ok: false, motivo: 'factor-no-monomio', mensaje: MSG['factor-no-monomio'] };
  return r;
}
export function leerParentesis(texto, it) {
  const t = String(texto ?? '').trim();
  const sin = /^\(.*\)$/.test(t) ? t.slice(1, -1) : t;
  const r = leerPolinomio(sin, { letras: letrasDe(it), maxGrado: COTAS.gradoProducto });
  if (!r.ok) return r;
  if (r.valor.esCero()) return { ok: false, motivo: 'vacio', mensaje: MSG['sin-reducir'] };
  return r;
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. Ej. 1 a 4. */
export function error1234(it, valor) {
  const buena = respuesta(it);
  const igualA = (a, b) => (typeof a === 'number' ? a === b : a.equals(b));
  if (igualA(buena, valor)) return null;
  return errores(it).find(e => igualA(e.valor, valor))?.id ?? 'otro-error';
}
export const respuesta = it => [null, respuesta1, respuesta2, respuesta3, respuesta4][it.ej](it);
export const errores = it => [null, errores1, errores2, errores3, errores4][it.ej](it);
