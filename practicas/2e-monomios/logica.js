// Práctica de 2.º «Valor numérico y monomios» (`2e-monomios`, ficha 57 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-monomios.test.js`. Los generadores devuelven DATOS: un término es
// `{ c, exps }` (coeficiente entero y exponentes por letra); los textos los pone `textos.js`.
//
//   Ej. 1  valor numérico de un polinomio (enteros negativos, dos letras, fracciones): se teclea un número.
//   Ej. 2  coeficiente, parte literal, grado o monomio semejante (una sola pregunta por ítem).
//   Ej. 3  sumar y restar monomios: se teclea el resultado reducido, o «no se puede reducir».
//   Ej. 4  multiplicar y dividir monomios: se teclea el resultado.
//
// Cotas de realismo (son cuentas sin contexto: solo se acota el tamaño para que se haga a mano):
//   ej. 1  valores enteros de −6 a 6 (sin 0) y de −3 a 3 con cubo; fracciones de denominador 2; coeficientes de 1 a 9 con
//          signo; resultado de módulo 200 como mucho.
//   ej. 2  coeficiente de módulo 1 a 9; una a dos letras; exponentes de 1 a 3; grado de 1 a 4.
//   ej. 3  coeficientes de módulo 1 a 9; letras y exponentes como el ej. 2 con grado 3 como mucho; de 2 a 3 términos.
//   ej. 4  coeficientes de módulo 1 a 9 (divisor hasta 6); producto de coeficientes de módulo 48 como mucho; exponentes del
//          resultado hasta 6.

import { huella } from '../_comun/proporcion.js';
import { fraccion } from '../_comun/fracciones.js';
import { monomio, polinomio, leerPolinomio, leerNumero, sumandos, ERRORES_TIPICOS } from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ----------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'potencia-como-producto': { nombre: P('Ha multiplicado la base por el exponente en vez de elevar', 'Multiplied the base by the power instead of raising it') },
  'cuadrado-del-negativo': { nombre: P('Ha dado signo negativo a la potencia par de un número negativo', 'Made an even power of a negative number negative') },
  'coeficiente-dentro-de-la-potencia': { nombre: P('Ha elevado también el coeficiente al exponente', 'Raised the coefficient to the power as well') },
  'pierde-el-signo-del-valor': { nombre: P('Ha usado el valor sin su signo', 'Used the value without its sign') },
  'pierde-el-signo': { nombre: P('Ha olvidado el signo del coeficiente', 'Forgot the sign of the coefficient') },
  'coeficiente-cero-si-no-se-ve': { nombre: P('Cree que si no se ve número el coeficiente es 0', 'Thinks the coefficient is 0 when no number is shown') },
  'coeficiente-es-el-grado': { nombre: P('Ha dado el exponente como coeficiente', 'Gave the power as the coefficient') },
  'incluye-el-coeficiente': { nombre: P('Ha escrito el monomio entero, con su coeficiente', 'Wrote the whole monomial, with its coefficient') },
  'pierde-un-exponente': { nombre: P('Ha escrito las letras sin todos sus exponentes', 'Wrote the letters without all their powers') },
  'cuenta-las-letras': { nombre: P('Ha contado las letras en vez de sumar los exponentes', 'Counted the letters instead of adding the powers') },
  'grado-de-una-letra': { nombre: P('Ha dado solo el exponente de la primera letra', 'Gave only the power of the first letter') },
  'otro-exponente': { nombre: P('Mismas letras, pero con otro exponente: no son semejantes', 'Same letters with a different power: not like terms') },
  'otra-letra': { nombre: P('Otra letra: no son semejantes', 'A different letter: not like terms') },
  'letra-de-mas-o-menos': { nombre: P('Una letra de más o de menos: no son semejantes', 'One letter more or less: not like terms') },
  'ignora-los-signos': { nombre: P('Ha sumado los números sin tener en cuenta los signos', 'Added the numbers ignoring the signs') },
  'no-ve-los-semejantes': { nombre: P('No ha visto que se podía reducir', 'Did not see that it could be simplified') },
  'regla-de-los-signos': { nombre: P('Ha fallado el signo del resultado', 'Got the sign of the result wrong') },
  'restar-coeficientes-al-dividir': { nombre: P('Ha restado los números al dividir en vez de dividirlos', 'Subtracted the numbers instead of dividing them') },
};
const USADOS_TIPICOS = ['sumar-exponentes-al-sumar', 'juntar-no-semejantes', 'multiplicar-exponentes', 'sumar-coeficientes-al-multiplicar', 'dividir-exponentes'];
export const IDS_ERRORES = [...Object.keys(ERRORES_PROPIOS), ...USADOS_TIPICOS];
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Términos y textos -------------------------------------------------------------------------

const limpiar = exps => Object.fromEntries(Object.entries(exps).filter(([, e]) => e > 0));
/** Un término `{ c, exps }` como Polinomio. */
export const pol = t => monomio(t.c, limpiar(t.exps));
export const gradoT = t => Object.values(limpiar(t.exps)).reduce((a, b) => a + b, 0);
export const letrasT = t => Object.keys(limpiar(t.exps)).sort();
const claveT = t => pol(t).clave();
/** Texto de un término con su signo: 3x², −y, 5. */
export const txt = t => pol(t).aTexto();
/** La parte literal `{ c: 1, exps }`. */
export const literalDe = t => ({ c: 1, exps: limpiar(t.exps) });
const mismaParte = (a, b) => claveT(literalDe(a)) === claveT(literalDe(b));
/** El polinomio con los términos sin reducir, y su texto tal como se escriben (el orden se respeta). */
export const sumaDe = ts => ts.reduce((p, t) => p.sumar(pol(t)), polinomio(0));
export function textoSuma(ts) {
  return ts.map((t, i) => {
    const cuerpo = txt({ c: Math.abs(t.c), exps: t.exps });
    if (i === 0) return t.c < 0 ? `−${cuerpo}` : cuerpo;
    return `${t.c < 0 ? '−' : '+'} ${cuerpo}`;
  }).join(' ');
}

// --- Casos reservados -------------------------------------------------------------------------

export const clave1 = it => `${sumaDe(it.terms).clave()}|${Object.keys(it.vals).sort().map(l => `${l}=${it.vals[l].join('/')}`).join(',')}`;
export const clave2 = it => `${it.kind}|${claveT(it.m)}${it.kind === 'semejante' ? `|${it.opciones.map(o => claveT(o.m)).join(',')}` : ''}`;
export const clave3 = it => `${it.kind}|${it.terms.map(claveT).join(',')}`;
export const clave4 = it => `${it.op}|${claveT(it.a)}|${claveT(it.b)}`;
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

const conSigno = (rng, min, max) => rng.elegir([1, -1]) * rng.entero(min, max);
const LETRAS_UNA = ['x', 'a', 'y', 'n', 'm', 't'];
const PAREJAS = [['x', 'y'], ['a', 'b'], ['m', 'n']];

// --- Ejercicio 1: valor numérico -----------------------------------------------------------------

export const COTAS1 = { valor: 6, valorCubo: 3, resultado: 200 };
const ENTEROS = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
const MEDIOS = [[-5, 2], [-3, 2], [-1, 2], [1, 2], [3, 2], [5, 2]];

/** Ítem: { ej: 1, plantilla, terms, vals: { x: [num, den] } }. */
function base1(rng) {
  const plantilla = rng.elegir(['A', 'A', 'B', 'B', 'C', 'D', 'D', 'E', 'F', 'G', 'G', 'H']);
  const L = rng.elegir(LETRAS_UNA);
  const [p, q] = rng.elegir(PAREJAS);
  const ent = n => rng.elegir(ENTEROS.filter(v => Math.abs(v) <= n));
  switch (plantilla) {
    case 'A': return { plantilla, terms: [{ c: conSigno(rng, 1, 4), exps: { [L]: 2 } }, { c: conSigno(rng, 1, 6), exps: { [L]: 1 } }, { c: conSigno(rng, 1, 9), exps: {} }], vals: { [L]: [ent(4), 1] } };
    case 'B': return { plantilla, terms: [{ c: conSigno(rng, 2, 9), exps: { [L]: 1 } }, { c: conSigno(rng, 1, 9), exps: {} }], vals: { [L]: [ent(6), 1] } };
    case 'C': return { plantilla, terms: [{ c: conSigno(rng, 1, 3), exps: { [L]: 3 } }, { c: conSigno(rng, 1, 5), exps: { [L]: 1 } }], vals: { [L]: [ent(COTAS1.valorCubo), 1] } };
    case 'D': return { plantilla, terms: [{ c: conSigno(rng, 1, 6), exps: { [p]: 1 } }, { c: conSigno(rng, 1, 6), exps: { [q]: 1 } }], vals: { [p]: [ent(5), 1], [q]: [ent(5), 1] } };
    case 'E': return { plantilla, terms: [{ c: conSigno(rng, 1, 4), exps: { [p]: 2 } }, { c: conSigno(rng, 1, 6), exps: { [q]: 1 } }], vals: { [p]: [ent(4), 1], [q]: [ent(5), 1] } };
    case 'F': return { plantilla, terms: [{ c: conSigno(rng, 1, 5), exps: { [p]: 1, [q]: 1 } }, { c: conSigno(rng, 1, 9), exps: {} }], vals: { [p]: [ent(4), 1], [q]: [ent(4), 1] } };
    case 'G': return { plantilla, terms: [{ c: conSigno(rng, 1, 4), exps: { [L]: 2 } }, { c: conSigno(rng, 1, 6), exps: { [L]: 1 } }, { c: conSigno(rng, 1, 9), exps: {} }], vals: { [L]: [...rng.elegir(MEDIOS)] } };
    default: return { plantilla, terms: [{ c: conSigno(rng, 2, 9), exps: { [L]: 1 } }, { c: conSigno(rng, 1, 9), exps: {} }], vals: { [L]: [...rng.elegir(MEDIOS)] } };
  }
}
export const generarEj1 = sinReservados(1, rng => ({ ej: 1, ...base1(rng) }));

export const valorDe = (it, l) => fraccion(it.vals[l][0], it.vals[l][1]);
/** El valor de un término según cómo se calcule: bien o con un error típico. */
export function valorTermino(it, t, modo) {
  let coef = fraccion(t.c);
  const letras = letrasT(t);
  for (const l of letras) {
    const e = t.exps[l];
    let v = valorDe(it, l);
    if (modo === 'pierde-el-signo-del-valor' && v.num < 0) v = v.opuesta();
    let f;
    if (modo === 'potencia-como-producto') f = v.multiplicar(fraccion(e));
    else if (modo === 'cuadrado-del-negativo' && v.num < 0 && e % 2 === 0) f = v.opuesta().potencia(e).opuesta();
    else if (modo === 'coeficiente-dentro-de-la-potencia' && letras.length === 1 && e >= 2) { coef = fraccion(1); f = coefPot(t.c, v, e); }
    else f = v.potencia(e);
    coef = coef.multiplicar(f);
  }
  return coef;
}
const coefPot = (c, v, e) => fraccion(c).multiplicar(v).potencia(e);
const valorModo = (it, modo) => it.terms.reduce((s, t) => s.sumar(valorTermino(it, t, modo)), fraccion(0));
export const respuesta1 = it => valorModo(it, 'bien').simplificar();
/** Valor alternativo por cada valor de cada término con la letra; los términos que no cambian. */
export function errores1(it) {
  const buena = respuesta1(it);
  const salida = [];
  for (const id of ['potencia-como-producto', 'cuadrado-del-negativo', 'coeficiente-dentro-de-la-potencia', 'pierde-el-signo-del-valor']) {
    const valor = valorModo(it, id).simplificar();
    if (valor.equals(buena) || salida.some(s => s.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
export function error1(it, valor) {
  if (valor.equals(respuesta1(it))) return null;
  return errores1(it).find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}
/** Lo que teclea el alumno: un número (entero, decimal o fracción). */
export function leerNumeroEj(texto) {
  const v = leerNumero(String(texto ?? ''));
  return v === null ? { ok: false } : { ok: true, valor: v };
}

// --- Ejercicio 2: coeficiente, parte literal, grado y semejantes ------------------------------------

export const COTAS2 = { coef: 9, exp: 3, grado: 4 };
const FORMAS_LETRAS = [['x'], ['a'], ['y'], ['n'], ['x', 'y'], ['a', 'b'], ['m', 'n']];
export const KINDS2 = ['coef', 'literal', 'grado', 'semejante'];

function monomioAzar(rng, { sinUno = false } = {}) {
  for (;;) {
    const letras = rng.elegir(FORMAS_LETRAS);
    const exps = Object.fromEntries(letras.map(l => [l, rng.entero(1, COTAS2.exp)]));
    if (Object.values(exps).reduce((a, b) => a + b, 0) > COTAS2.grado) continue;
    const c = rng.azar() < 0.25 && !sinUno ? rng.elegir([1, -1]) : conSigno(rng, 2, COTAS2.coef);
    return { c, exps };
  }
}

/** Los distractores de «semejante»: cada uno con su error. */
function distractor2(rng, m, id) {
  const letras = letrasT(m);
  const c = conSigno(rng, 1, COTAS2.coef);
  const exps = { ...limpiar(m.exps) };
  if (id === 'otro-exponente') {
    const l = rng.elegir(letras);
    exps[l] = exps[l] === 1 ? 2 : exps[l] + rng.elegir([-1, 1]);
    if (letras.length === 1 && exps[l] === m.exps[l]) exps[l] += 1;
    return { m: { c, exps }, error: id };
  }
  if (id === 'otra-letra') {
    const libre = ['x', 'y', 'a', 'b', 'm', 'n', 'z'].find(l => !letras.includes(l) && (letras.length === 1 || letras.length === 2));
    const l = rng.elegir(letras);
    const e = exps[l];
    delete exps[l];
    exps[libre] = e;
    return { m: { c, exps }, error: id };
  }
  // letra de más o de menos
  if (letras.length === 2) delete exps[rng.elegir(letras)];
  else exps[['z', 'y', 'b'].find(l => !letras.includes(l))] = 1;
  return { m: { c, exps }, error: id };
}

/** Ítem: { ej: 2, kind, m, [opciones: [{ m, error }] , buena: índice] }. */
function base2(rng) {
  const kind = rng.elegir(KINDS2);
  const m = monomioAzar(rng, { sinUno: kind === 'literal' });
  if (kind !== 'semejante') return { ej: 2, kind, m };
  const ids = rng.barajar(['otro-exponente', 'otra-letra', 'letra-de-mas-o-menos']).slice(0, 2);
  let c;
  do c = conSigno(rng, 1, COTAS2.coef); while (c === m.c);
  const opciones = rng.barajar([{ m: { c, exps: limpiar(m.exps) }, error: null }, ...ids.map(id => distractor2(rng, m, id))]);
  return { ej: 2, kind, m, opciones, buena: opciones.findIndex(o => o.error === null) };
}
export const generarEj2 = sinReservados(2, base2);

export const gradoDe = m => gradoT(m);
export function respuesta2(it) {
  if (it.kind === 'coef') return fraccion(it.m.c);
  if (it.kind === 'grado') return fraccion(gradoT(it.m));
  if (it.kind === 'literal') return pol(literalDe(it.m));
  return it.buena;
}
/** Lo que teclea el alumno en los ejercicios de campo: un número (coef, grado) o una parte literal. */
export function leerEj2(texto, it) {
  if (it.kind === 'literal') {
    const r = leerPolinomio(String(texto ?? ''), { letras: letrasT(it.m), maxGrado: COTAS2.grado });
    if (!r.ok) return r;
    if (!r.valor.esMonomio()) return { ok: false, motivo: 'no-monomio', mensaje: P('Escribe las letras con sus exponentes (como x^2y).', 'Type the letters with their powers (like x^2y).') };
    return r;
  }
  return leerNumeroEj(texto);
}
/** null si acierta; si no, el id del error o 'otro-error'. */
export function error2(it, valor) {
  const m = it.m;
  if (it.kind === 'coef') {
    if (valor.equals(respuesta2(it))) return null;
    if (valor.equals(fraccion(Math.abs(m.c))) && m.c < 0) return 'pierde-el-signo';
    if (Math.abs(m.c) === 1 && valor.equals(fraccion(0))) return 'coeficiente-cero-si-no-se-ve';
    if (valor.equals(fraccion(gradoT(m)))) return 'coeficiente-es-el-grado';
    return 'otro-error';
  }
  if (it.kind === 'grado') {
    if (valor.equals(respuesta2(it))) return null;
    if (valor.equals(fraccion(letrasT(m).length))) return 'cuenta-las-letras';
    if (valor.equals(fraccion(m.exps[letrasT(m)[0]]))) return 'grado-de-una-letra';
    return 'otro-error';
  }
  if (valor.equals(respuesta2(it))) return null;
  if (valor.equals(pol(m))) return 'incluye-el-coeficiente';
  if (valor.letras().join() === letrasT(m).join()) return 'pierde-un-exponente';
  return 'otro-error';
}
export const errorOpcion2 = (it, i) => it.opciones[i].error;

// --- Ejercicio 3: sumar y restar monomios ------------------------------------------------------------

export const COTAS3 = { coef: 9, grado: 3 };
const LITERALES3 = [{ x: 1 }, { x: 2 }, { x: 3 }, { a: 1 }, { a: 2 }, { y: 1 }, { y: 2 }, { n: 1 }, { n: 2 }, { x: 1, y: 1 }, { a: 1, b: 1 }, { m: 1, n: 1 }, { x: 2, y: 1 }];

function litDistinto(rng, lit) {
  const mismosLetras = Object.keys(lit).join();
  const L = rng.elegir(LITERALES3.filter(o => Object.keys(o).join() === mismosLetras && claveT({ c: 1, exps: o }) !== claveT({ c: 1, exps: lit })).concat(LITERALES3.filter(o => claveT({ c: 1, exps: o }) !== claveT({ c: 1, exps: lit }))));
  return L;
}

export const KINDS3 = ['reducible', 'parcial', 'ninguna'];
/** Ítem: { ej: 3, kind, terms } (en el orden en que se escriben). */
function base3(rng) {
  const kind = rng.elegir(['reducible', 'reducible', 'parcial', 'parcial', 'ninguna', 'ninguna']);
  const lit = rng.elegir(LITERALES3);
  const t = (l, c = conSigno(rng, 1, COTAS3.coef)) => ({ c, exps: { ...l } });
  if (kind === 'reducible') {
    const n = rng.elegir([2, 2, 3]);
    let terms;
    do terms = Array.from({ length: n }, () => t(lit)); while (terms.reduce((s, x) => s + x.c, 0) === 0);
    return { ej: 3, kind, terms };
  }
  if (kind === 'parcial') {
    let a, b;
    do { a = t(lit); b = t(lit); } while (a.c + b.c === 0);
    const otro = t(litDistinto(rng, lit));
    return { ej: 3, kind, terms: rng.barajar([a, b, otro]) };
  }
  const n = rng.elegir([2, 2, 3]);
  const lits = [lit];
  while (lits.length < n) {
    const otro = litDistinto(rng, lit);
    if (!lits.some(o => claveT({ c: 1, exps: o }) === claveT({ c: 1, exps: otro }))) lits.push(otro);
  }
  return { ej: 3, kind, terms: rng.barajar(lits.map(l => t(l))) };
}
export const generarEj3 = sinReservados(3, rng => {
  for (let i = 0; i < 500; i++) { const it = base3(rng); if (errores3(it).length >= 1) return it; }
  throw new Error('No se encuentra un ítem del ej. 3');
});
export const respuesta3 = it => sumaDe(it.terms);
export const sePuedeReducir = it => respuesta3(it).numeroDeTerminos() < it.terms.length;

/** Errores con nombre: el valor que da cada uno (Polinomio), distinto de la buena y entre sí. */
export function errores3(it) {
  const buena = respuesta3(it);
  const cand = [];
  const grupos = new Map();
  for (const t of it.terms) grupos.set(claveT(literalDe(t)), [...(grupos.get(claveT(literalDe(t))) ?? []), t]);
  const todos = it.terms;
  const sumaC = ts => ts.reduce((s, x) => s + x.c, 0);
  if (it.kind === 'ninguna') {
    cand.push(['juntar-no-semejantes', sumaC(todos) === 0 ? null : monomio(sumaC(todos), limpiar(todos[0].exps))]);
    cand.push(['sumar-exponentes-al-sumar', sumaC(todos) === 0 ? null : monomio(sumaC(todos), limpiar(sumarExps(todos)))]);
  } else if (it.kind === 'parcial') {
    const [semej] = [...grupos.values()].filter(g => g.length === 2);
    const resto = todos.filter(t => !semej.includes(t));
    cand.push(['juntar-no-semejantes', sumaC(todos) === 0 ? null : monomio(sumaC(todos), limpiar(semej[0].exps))]);
    cand.push(['sumar-exponentes-al-sumar', monomio(sumaC(semej), limpiar(sumarExps(semej))).sumar(sumaDe(resto))]);
    cand.push(['ignora-los-signos', monomio(semej.reduce((s, x) => s + Math.abs(x.c), 0), limpiar(semej[0].exps)).sumar(sumaDe(resto))]);
  } else {
    cand.push(['sumar-exponentes-al-sumar', monomio(sumaC(todos), limpiar(sumarExps(todos)))]);
    cand.push(['ignora-los-signos', monomio(todos.reduce((s, x) => s + Math.abs(x.c), 0), limpiar(todos[0].exps))]);
  }
  const salida = [];
  for (const [id, valor] of cand) {
    if (!valor || valor.esCero() || valor.equals(buena) || salida.some(s => s.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
function sumarExps(ts) {
  const o = {};
  for (const t of ts) for (const [l, e] of Object.entries(t.exps)) o[l] = (o[l] ?? 0) + e;
  return o;
}
const MSG3 = {
  'sin-operaciones': P('Escribe el resultado, sin paréntesis ni productos: solo sumas y restas de términos.', 'Type the result, without brackets or products: just sums and differences of terms.'),
  'sin-reducir': P('Junta los términos semejantes: no debe quedar ninguno repetido.', 'Collect the like terms: none should be left twice.'),
};
const letrasIt = it => [...new Set(it.terms.flatMap(letrasT))];
export function leerEj3(texto, it) {
  const t = String(texto ?? '');
  if (/[()[\]{}·*×:/÷]/.test(t)) return { ok: false, motivo: 'sin-operaciones', mensaje: MSG3['sin-operaciones'] };
  const r = leerPolinomio(t, { letras: letrasIt(it), maxGrado: COTAS3.grado });
  if (!r.ok) return r;
  if (!r.valor.esCero() && sumandos(r.ast).length !== r.valor.numeroDeTerminos()) return { ok: false, motivo: 'sin-reducir', mensaje: MSG3['sin-reducir'] };
  return r;
}
/** null si acierta; si no, el id. `valor` es un Polinomio, o 'no-se-puede' si pulsa el botón. */
export function error3(it, valor) {
  const buena = respuesta3(it);
  if (valor === 'no-se-puede') return sePuedeReducir(it) ? 'no-ve-los-semejantes' : null;
  if (valor.equals(buena)) return null;
  return errores3(it).find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}

// --- Ejercicio 4: multiplicar y dividir ----------------------------------------------------------------

export const COTAS4 = { coef: 9, coefDivisor: 6, productoCoef: 48, expResultado: 6 };
const FORMAS4 = [['x'], ['a'], ['y'], ['n'], ['x', 'y'], ['a', 'b'], ['m', 'n']];
const sumaExps = (p, q) => { const o = { ...p }; for (const [l, e] of Object.entries(q)) o[l] = (o[l] ?? 0) + e; return o; };
const restaExps = (p, q) => { const o = { ...p }; for (const [l, e] of Object.entries(q)) { o[l] -= e; if (o[l] === 0) delete o[l]; } return o; };

/** Ítem: { ej: 4, op: 'mul' | 'div', a, b } (a · b o a : b). */
function base4(rng) {
  const op = rng.elegir(['mul', 'div']);
  const letras = rng.elegir(FORMAS4);
  const exps = (ls, min = 1, max = 3) => Object.fromEntries(ls.map(l => [l, rng.entero(min, max)]));
  if (op === 'mul') {
    const otras = rng.azar() < 0.35 ? rng.elegir(FORMAS4) : letras;
    return { ej: 4, op, a: { c: conSigno(rng, 1, COTAS4.coef), exps: exps(letras) }, b: { c: conSigno(rng, 1, 6), exps: exps(otras) } };
  }
  // división: a = b · r
  const bLetras = rng.azar() < 0.5 ? letras : [letras[0]];
  const b = { c: conSigno(rng, 1, COTAS4.coefDivisor), exps: exps(bLetras) };
  const rLetras = rng.azar() < 0.2 ? [] : letras;
  const r = { c: conSigno(rng, 1, COTAS4.coef), exps: exps(rLetras, 1, 3) };
  return { ej: 4, op, a: { c: b.c * r.c, exps: sumaExps(b.exps, r.exps) }, b };
}
export const generarEj4 = sinReservados(4, rng => {
  for (let i = 0; i < 500; i++) {
    const it = base4(rng);
    const r = respuesta4(it);
    const t = r.terminos()[0];
    if (Math.abs(it.op === 'mul' ? it.a.c * it.b.c : t.coef.num) > COTAS4.productoCoef) continue;
    if (Object.values(t.exps).some(e => e > COTAS4.expResultado)) continue;
    if (it.op === 'div' && Object.values(it.a.exps).some(e => e > COTAS4.expResultado)) continue;
    if (errores4(it).length >= 1) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 4');
});
export const respuesta4 = it => (it.op === 'mul' ? pol(it.a).multiplicar(pol(it.b)) : pol(it.a).dividirEntreMonomio(pol(it.b)));
export function errores4(it) {
  const buena = respuesta4(it);
  const a = pol(it.a), b = pol(it.b);
  const t = buena.terminos()[0];
  const cand = [];
  if (it.op === 'mul') {
    cand.push(['multiplicar-exponentes', ERRORES_TIPICOS['multiplicar-exponentes'].fn(a, b)]);
    cand.push(['sumar-coeficientes-al-multiplicar', ERRORES_TIPICOS['sumar-coeficientes-al-multiplicar'].fn(a, b)]);
  } else {
    cand.push(['dividir-exponentes', ERRORES_TIPICOS['dividir-exponentes'].fn(a, b)]);
    const d = it.a.c - it.b.c;
    cand.push(['restar-coeficientes-al-dividir', d === 0 ? null : monomio(d, limpiar(restaExps(it.a.exps, it.b.exps)))]);
  }
  cand.push(['regla-de-los-signos', monomio(-t.coef.num, limpiar(t.exps))]);
  const salida = [];
  for (const [id, valor] of cand) {
    if (!valor || valor.esCero() || valor.equals(buena) || salida.some(s => s.valor.equals(valor))) continue;
    salida.push({ id, valor });
  }
  return salida;
}
const MSG4 = {
  'sin-operaciones': P('Escribe el resultado como un solo término (como 6x^3), sin paréntesis, productos ni divisiones.', 'Type the result as a single term (like 6x^3), without brackets, products or divisions.'),
  'no-monomio': P('El resultado es un solo término (como 6x^3 o −4).', 'The result is a single term (like 6x^3 or −4).'),
};
export function leerEj4(texto, it) {
  const t = String(texto ?? '');
  if (/[()[\]{}·*×:/÷]/.test(t)) return { ok: false, motivo: 'sin-operaciones', mensaje: MSG4['sin-operaciones'] };
  const letras = [...new Set([...letrasT(it.a), ...letrasT(it.b)])];
  const r = leerPolinomio(t, { letras, maxGrado: 12 });
  if (!r.ok) return r;
  if (!r.valor.esMonomio()) return { ok: false, motivo: 'no-monomio', mensaje: MSG4['no-monomio'] };
  if (sumandos(r.ast).length !== 1) return { ok: false, motivo: 'no-monomio', mensaje: MSG4['no-monomio'] };
  return r;
}
export function error4(it, valor) {
  if (valor.equals(respuesta4(it))) return null;
  return errores4(it).find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}
