// Práctica de 2.º «Caza el error» del tema Enteros, potencias y raíces (`2e-errores-ent`, ficha 66 del reparto P2E, destreza
// 2E-ENT-27): lógica pura (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-errores-ent.test.js`.
// Formato aprobado por Juan Luis: tipo test; tres de las cuatro opciones son errores típicos del tema, con los números del
// ítem. Nada de «nombra el error».
//
//   Ej. 1  El resultado de una cuenta con paréntesis y corchetes      (2E-ENT-04)
//   Ej. 2  El valor de (−a)ⁿ, −aⁿ o −(−a)ⁿ                           (2E-ENT-07)
//   Ej. 3  Producto o cociente de potencias de la misma base          (2E-ENT-07)
//   Ej. 4  √(r²) o las soluciones de x² = r²                          (2E-ENT-17)
//
// Un ítem es DATOS: las opciones llevan `error` (id del error típico o null en la buena). Cada distractor se compara por
// VALOR con la buena y con los demás (2⁶ y 4³ son la misma opción), así que ninguno es también correcto.
// Cotas de realismo (son de tamaño: no hay contexto): ver COTAS, que el test comprueba.

import { evaluar, ERRORES_TIPICOS, MENOS } from '../_comun/enteros.js';
import { huella } from '../_comun/proporcion.js';
import { generarCorchetes } from '../2e-combinadas-enteros/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export { MENOS };
const P = (es, en) => ({ es, en });

export const COTAS = {
  resultado1: 200,          // |resultado| de la cuenta y de cada paso (lo garantiza generarCorchetes)
  distractor1: 500,         // |distractor| del ej. 1
  potencia: 9999,           // |valor| de las potencias del ej. 2 (y de sus distractores)
  base2: { min: 2, max: 9 },
  exponente2: { min: 2, max: 5 },   // el 5 solo hasta base 6
  base3: { min: 2, max: 9 },
  exponente3: 20,           // exponente de cualquier opción del ej. 3
  raiz4: { min: 3, max: 25 },
  ecuacion4: { min: 3, max: 15 },
};

// --- Errores con nombre ------------------------------------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'sin-jerarquia': { nombre: P('Hace las sumas y restas antes que los productos', 'Does additions and subtractions before products') },
  'ignora-el-parentesis': { nombre: P('Se salta los paréntesis y los corchetes', 'Skips the brackets') },
  'menos-solo-al-primero': { nombre: P('Un menos delante de un paréntesis solo cambia el primer signo', 'A minus in front of brackets only changes the first sign') },
  'signo-cambiado': { nombre: P('Número bueno, signo cambiado', 'Right number, wrong sign') },
  'potencia-par-negativa': { nombre: P('Cree que una base negativa con exponente par da negativo', 'Thinks a negative base with an even index gives a negative') },
  'potencia-impar-positiva': { nombre: P('Cree que una base negativa con exponente impar da positivo', 'Thinks a negative base with an odd index gives a positive') },
  'menos-en-la-base': { nombre: P('Mete en la base un menos que está fuera', 'Puts in the base a minus that is outside') },
  'signos-antes-de-la-potencia': { nombre: P('Junta los dos menos antes de hacer la potencia', 'Combines the two minus signs before working out the power') },
  'olvida-el-menos-de-fuera': { nombre: P('Se olvida del menos de fuera', 'Forgets the minus outside') },
  'base-por-exponente': { nombre: P('Multiplica la base por el exponente', 'Multiplies the base by the index') },
  'confunde-base-y-exponente': { nombre: P('Cambia la base y el exponente', 'Swaps the base and the index') },
  'multiplica-exponentes': { nombre: P('Multiplica los exponentes', 'Multiplies the indices') },
  'multiplica-bases': { nombre: P('Multiplica las bases', 'Multiplies the bases') },
  'resta-exponentes': { nombre: P('Resta los exponentes en un producto', 'Subtracts the indices in a product') },
  'deja-un-exponente': { nombre: P('Usa solo uno de los exponentes', 'Uses only one of the indices') },
  'suma-exponentes': { nombre: P('Suma los exponentes en un cociente', 'Adds the indices in a quotient') },
  'divide-exponentes': { nombre: P('Divide los exponentes', 'Divides the indices') },
  'divide-bases': { nombre: P('Divide las bases', 'Divides the bases') },
  'raiz-negativa': { nombre: P('Da la raíz cuadrada como negativa', 'Gives the square root as a negative') },
  'copia-el-numero': { nombre: P('Da el mismo número de dentro', 'Gives the same number inside') },
  'mitad-en-vez-de-raiz': { nombre: P('Da la mitad en vez de la raíz', 'Gives the half instead of the root') },
  'dobla-en-vez-de-raiz': { nombre: P('Da el doble en vez de la raíz', 'Gives the double instead of the root') },
  'una-sola-solucion': { nombre: P('Da una sola solución de x² = a', 'Gives only one solution of x² = a') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

export const ERRORES1 = ['sin-jerarquia', 'ignora-el-parentesis', 'menos-solo-al-primero', 'signo-cambiado'];
export const ERRORES2 = ['potencia-par-negativa', 'potencia-impar-positiva', 'menos-en-la-base', 'signos-antes-de-la-potencia', 'olvida-el-menos-de-fuera', 'base-por-exponente', 'confunde-base-y-exponente', 'signo-cambiado'];
export const ERRORES3 = ['multiplica-exponentes', 'multiplica-bases', 'resta-exponentes', 'deja-un-exponente', 'suma-exponentes', 'divide-exponentes', 'divide-bases'];
export const ERRORES4 = ['raiz-negativa', 'copia-el-numero', 'mitad-en-vez-de-raiz', 'dobla-en-vez-de-raiz', 'una-sola-solucion'];

// --- Reservados --------------------------------------------------------------------------------------------------------------

const CLAVES = {};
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

// --- Números y potencias -----------------------------------------------------------------------------------------------------

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c]).join('');
export const num = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
export const potencia = (base, exp) => `${base}${sup(exp)}`;

/** Elige tres distractores con ids de error distintos y valores distintos entre sí y de la buena. */
function armar(rng, { buena, candidatos, clave, extra = {} }) {
  const vistos = new Set([clave(buena)]);
  const malos = [];
  for (const c of rng.barajar(candidatos)) {
    const k = clave(c);
    if (vistos.has(k) || malos.some(m => m.error === c.error)) continue;
    vistos.add(k);
    malos.push(c);
    if (malos.length === 3) break;
  }
  if (malos.length < 3) return null;
  const opciones = rng.barajar([{ ...buena, error: null }, ...malos]);
  return { ...extra, opciones, correcta: opciones.findIndex(o => o.error === null) };
}
const reintentar = (rng, f) => { for (;;) { const it = f(rng); if (it) return it; } };
const porValor = o => String(o.valor);

// --- Ej. 1: una cuenta con paréntesis y corchetes ---------------------------------------------------------------------------

/**
 * La cuenta con el error «un menos delante de un paréntesis solo cambia el primer signo»: − (a − b) pasa a − a − b.
 * Solo se quitan los grupos con un menos delante que no tienen un producto pegado.
 */
export function quitaElMenos(expr) {
  const toks = [...String(expr).replace(/\s+/g, '')].reduce((acc, c) => {
    if (/\d/.test(c) && /\d/.test(acc.at(-1) ?? '')) acc[acc.length - 1] += c; else acc.push(c);
    return acc;
  }, []);
  const cierre = { '(': ')', '[': ']' };
  const cerrar = (i) => { let prof = 0; for (let j = i; j < toks.length; j++) { if (cierre[toks[j]]) prof++; else if (toks[j] === ')' || toks[j] === ']') { prof--; if (prof === 0) return j; } } return -1; };
  function proceso(desde, hasta) {
    const salida = [];
    for (let i = desde; i < hasta; i++) {
      const t = toks[i];
      if (t === '−' && cierre[toks[i + 1]]) {
        const j = cerrar(i + 1);
        const pegadoDetras = toks[j + 1] === '·', pegadoDelante = toks[i - 1] === '·';
        if (j > 0 && j < hasta && !pegadoDetras && !pegadoDelante) {
          salida.push('−', ...proceso(i + 2, j));
          i = j;
          continue;
        }
      }
      salida.push(t);
    }
    return salida;
  }
  return proceso(0, toks.length).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/\[ /g, '[').replace(/ \]/g, ']');
}

export const valor1 = it => evaluar(it.expr);
function generar1Bruto(rng) {
  const { expr } = generarCorchetes(rng);
  const v = evaluar(expr);
  const valorDe = f => { try { return f(); } catch { return null; } };
  const malo = (error, valor) => (valor === null || valor === undefined || valor === v || Math.abs(valor) > COTAS.distractor1 ? null : { valor, error });
  const candidatos = [
    malo('sin-jerarquia', valorDe(() => ERRORES_TIPICOS['sin-jerarquia'].fn(expr))),
    malo('ignora-el-parentesis', valorDe(() => ERRORES_TIPICOS['ignora-el-parentesis'].fn(expr))),
    malo('menos-solo-al-primero', valorDe(() => evaluar(quitaElMenos(expr)))),
    malo('signo-cambiado', -v),
  ].filter(Boolean);
  return armar(rng, { buena: { valor: v }, candidatos, clave: porValor, extra: { ej: 1, expr } });
}
CLAVES[1] = it => `1|${it.expr}`;
export const generar1 = sinReservados(1, rng => reintentar(rng, generar1Bruto));
export const clave1 = CLAVES[1];

// --- Ej. 2: el signo de una potencia -----------------------------------------------------------------------------------------

export const TIPOS2 = ['con', 'sin', 'doble'];
/** (−a)ⁿ, −aⁿ o −(−a)ⁿ. */
export function valor2(it) {
  const p = it.a ** it.n;
  const dentro = it.n % 2 === 0 ? p : -p; // (−a)ⁿ
  return it.tipo === 'con' ? dentro : it.tipo === 'sin' ? -p : -dentro;
}
function generar2Bruto(rng) {
  const a = rng.entero(COTAS.base2.min, COTAS.base2.max);
  const n = rng.entero(COTAS.exponente2.min, a <= 6 ? COTAS.exponente2.max : 4);
  const tipo = rng.elegir(TIPOS2);
  const it = { tipo, a, n };
  const v = valor2(it);
  const p = a ** n;
  const par = n % 2 === 0;
  const s = v < 0 ? -1 : 1;
  const c = [{ error: 'signo-cambiado', valor: -v }];
  if (tipo === 'con') c.push(par ? { error: 'potencia-par-negativa', valor: -p } : { error: 'potencia-impar-positiva', valor: p });
  if (tipo === 'sin') {
    if (par) c.push({ error: 'menos-en-la-base', valor: p });
    c.push({ error: 'olvida-el-menos-de-fuera', valor: p });
  }
  if (tipo === 'doble') {
    c.push(par ? { error: 'potencia-par-negativa', valor: p } : { error: 'potencia-impar-positiva', valor: -p });
    c.push({ error: 'olvida-el-menos-de-fuera', valor: -v });
    c.push({ error: 'signos-antes-de-la-potencia', valor: p });
  }
  c.push({ error: 'base-por-exponente', valor: s * a * n });
  c.push({ error: 'confunde-base-y-exponente', valor: s * n ** a });
  const candidatos = c.filter(o => o.valor !== 0 && Math.abs(o.valor) <= COTAS.potencia);
  return armar(rng, { buena: { valor: v }, candidatos, clave: porValor, extra: { ej: 2, ...it } });
}
CLAVES[2] = it => `2|${it.tipo}|${it.a}|${it.n}`;
export const generar2 = sinReservados(2, rng => reintentar(rng, generar2Bruto));
export const clave2 = CLAVES[2];

// --- Ej. 3: producto y cociente de la misma base -----------------------------------------------------------------------------

export const exponente3 = it => (it.op === 'mul' ? it.m + it.n : it.m - it.n);
const valor3 = o => (BigInt(o.base) ** BigInt(o.exp)).toString();
function generar3Bruto(rng) {
  const a = rng.entero(COTAS.base3.min, COTAS.base3.max);
  const op = rng.elegir(['mul', 'div']);
  let m, n;
  if (op === 'mul') { m = rng.entero(2, 7); n = rng.entero(2, Math.min(7, 12 - m)); } else { m = rng.entero(4, 12); n = rng.entero(2, m - 2); }
  const it = { op, a, m, n };
  const E = exponente3(it);
  const c = [{ error: 'multiplica-exponentes', base: a, exp: m * n }, { error: 'deja-un-exponente', base: a, exp: rng.elegir([m, n]) }];
  if (op === 'mul') {
    c.push({ error: 'multiplica-bases', base: a * a, exp: m + n });
    c.push({ error: 'resta-exponentes', base: a, exp: Math.abs(m - n) });
  } else {
    c.push({ error: 'suma-exponentes', base: a, exp: m + n });
    c.push({ error: 'divide-bases', base: 1, exp: E });
    if (m % n === 0) c.push({ error: 'divide-exponentes', base: a, exp: m / n });
  }
  const candidatos = c.filter(o => o.exp >= 1 && o.exp <= COTAS.exponente3);
  return armar(rng, { buena: { base: a, exp: E }, candidatos, clave: valor3, extra: { ej: 3, ...it } });
}
CLAVES[3] = it => `3|${it.op}|${it.a}|${it.m}|${it.n}`;
export const generar3 = sinReservados(3, rng => reintentar(rng, generar3Bruto));
export const clave3 = CLAVES[3];

// --- Ej. 4: raíz cuadrada y x² = a -------------------------------------------------------------------------------------------

export const TIPOS4 = ['raiz', 'ecuacion'];
export const radicando4 = it => it.r * it.r;
const claveSol = o => [...o.sol].sort((p, q) => p - q).join(',');
function generar4Bruto(rng) {
  const tipo = rng.elegir(TIPOS4);
  const cota = tipo === 'raiz' ? COTAS.raiz4 : COTAS.ecuacion4;
  const r = rng.entero(cota.min, cota.max);
  const n = r * r;
  const it = { tipo, r };
  if (tipo === 'raiz') {
    const c = [
      { error: 'raiz-negativa', valor: -r },
      { error: 'copia-el-numero', valor: n },
      { error: 'dobla-en-vez-de-raiz', valor: 2 * r },
    ];
    if (n % 2 === 0) c.push({ error: 'mitad-en-vez-de-raiz', valor: n / 2 });
    return armar(rng, { buena: { valor: r }, candidatos: c, clave: porValor, extra: { ej: 4, ...it } });
  }
  const c = [
    { error: 'una-sola-solucion', sol: [r] },
    { error: 'copia-el-numero', sol: [n, -n] },
    { error: 'dobla-en-vez-de-raiz', sol: [2 * r, -2 * r] },
  ];
  if (n % 2 === 0) c.push({ error: 'mitad-en-vez-de-raiz', sol: [n / 2, -n / 2] });
  return armar(rng, { buena: { sol: [r, -r] }, candidatos: c, clave: claveSol, extra: { ej: 4, ...it } });
}
CLAVES[4] = it => `4|${it.tipo}|${it.r}`;
export const generar4 = sinReservados(4, rng => reintentar(rng, generar4Bruto));
export const clave4 = CLAVES[4];

// --- Comunes -------------------------------------------------------------------------------------------------------------------

export const generadores = [generar1, generar2, generar3, generar4];
export const claves = [clave1, clave2, clave3, clave4];
export const errorDe = (it, i) => it.opciones[i].error;
