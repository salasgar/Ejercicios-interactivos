// Práctica de 2.º «Decimales periódicos» (`2e-decimales-periodicos`, ficha 53 del reparto P2E): lógica pura (sin DOM ni
// red), probada por fuerza bruta en `tests/practicas-2e-decimales-periodicos.test.js`. Los generadores devuelven DATOS.
//
// Cotas de realismo:
//   ej. 1  denominador irreducible de 2 a 60; fracción mostrada con denominador de hasta 120 (numerador menor que el
//          denominador irreducible multiplicado por k, k de 2 a 4 si se amplía).
//   ej. 2  parte entera de 0 a 19; anteperiodo de 0 a 2 cifras; periodo de 1 a 3 cifras, mínimo (ni «33» ni «1212»).
//   ej. 3  parte entera de 0 a 9; anteperiodo de 0 o 1 cifra; periodo de 1 a 3 cifras (nunca solo nueves: 0,(9) = 1).
//   ej. 4  reparto: de 5 a 60 € entre 3 a 9 personas; tarta y carrera: a de b partes con b de 3 a 12.

import { huella } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const MAX_DEN_MOSTRADO = 120;

// --- Aritmética pequeña ---------------------------------------------------------------

export const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
export const simplifica = (num, den) => { const g = mcd(num, den); return { num: num / g, den: den / g }; };
const mismaFrac = (a, b) => a.num * b.den === b.num * a.den;
const clavedeFraccion = (n, d) => { const f = simplifica(n, d); return `${f.num}/${f.den}`; };

/** ¿Tiene el denominador otros factores primos además de 2 y 5? (después de simplificar) */
export function factoresOtros(den) {
  let d = den;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d;
}
export const tieneFactor = (den, p) => den % p === 0;

/** 'exacto' · 'puro' (ni 2 ni 5 en el denominador irreducible) · 'mixto' (2 o 5 y otro factor). */
export function tipoDe(num, den) {
  const q = simplifica(num, den).den;
  if (factoresOtros(q) === 1) return 'exacto';
  return q % 2 === 0 || q % 5 === 0 ? 'mixto' : 'puro';
}

/** Desarrollo decimal: { ent, ante, per } como cadenas de cifras (per vacío si es exacto). */
export function desarrollo(num, den) {
  const f = simplifica(num, den);
  const ent = Math.floor(f.num / f.den);
  let resto = f.num % f.den;
  const vistos = new Map();
  let cifras = '';
  while (resto !== 0 && !vistos.has(resto)) {
    vistos.set(resto, cifras.length);
    resto *= 10;
    cifras += Math.floor(resto / f.den);
    resto %= f.den;
  }
  if (resto === 0) return { ent: String(ent), ante: cifras, per: '' };
  const i = vistos.get(resto);
  return { ent: String(ent), ante: cifras.slice(0, i), per: cifras.slice(i) };
}

// --- Casos reservados -------------------------------------------------------------

export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${claveDe(ejercicio, item)}`);

export const esReservado = (ejercicio, item) => {
  const clave = claveDe(ejercicio, item);
  return HUELLAS_EXAMEN.has(huella(`${ejercicio}|${clave}`)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};

function claveDe(ejercicio, item) {
  return [null, clave1, clave2, clave3, clave4][ejercicio](item);
}

function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

/** Quita los candidatos nulos, repetidos (por clave) o iguales a la buena. */
function sinRepetidos(candidatos, claveDeC, claveBuena) {
  const vistos = new Set([claveBuena]);
  const salida = [];
  for (const c of candidatos) {
    const k = claveDeC(c);
    if (k === null || vistos.has(k)) continue;
    vistos.add(k);
    salida.push(c);
  }
  return salida;
}

// --- Ejercicio 1: ¿exacto o periódico? ------------------------------------------------

export const TIPOS_EJ1 = ['exacto', 'puro', 'mixto'];
const DEN_EXACTO = [2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50];
const DEN_PURO = [3, 7, 9, 11, 13, 21, 27, 33, 37, 39, 41, 49, 51, 57];
const DEN_MIXTO = [6, 12, 14, 15, 18, 22, 24, 28, 30, 35, 36, 42, 44, 45, 48, 55, 56, 60];

/** Ítem: { num, den, tipo }. La fracción mostrada puede no ser irreducible (6/15 → 2/5 exacto). */
export const generarEj1 = sinReservados(1, rng => {
  const tipo = rng.elegir(TIPOS_EJ1);
  const q = rng.elegir({ exacto: DEN_EXACTO, puro: DEN_PURO, mixto: DEN_MIXTO }[tipo]);
  let p;
  do { p = rng.entero(1, q * 2 - 1); } while (mcd(p, q) !== 1 || p === q);
  const k = rng.azar() < 0.4 ? rng.entero(2, 4) : 1;
  const den = q * k;
  if (den > MAX_DEN_MOSTRADO) return { num: p, den: q, tipo };
  return { num: p * k, den, tipo };
});
export const clave1 = it => `${it.num}/${it.den}`;
export const tipoEj1 = it => tipoDe(it.num, it.den);
export const esReducible = it => mcd(it.num, it.den) > 1;

/** Errores con nombre: { id, valor } con el tipo que elegiría el alumno. */
export function erroresEj1(it) {
  const buena = tipoEj1(it);
  const q = simplifica(it.num, it.den).den;
  const c = [];
  if (buena === 'exacto' && factoresOtros(it.den) !== 1) c.push({ id: 'no-simplifica-antes', valor: it.den % 2 === 0 || it.den % 5 === 0 ? 'mixto' : 'puro' });
  if (buena === 'exacto') c.push({ id: 'exacto-como-periodico', valor: 'puro' });
  if (buena === 'puro') c.push({ id: 'periodico-como-exacto', valor: 'exacto' }, { id: 'confunde-puro-y-mixto', valor: 'mixto' });
  if (buena === 'mixto') c.push({ id: 'confunde-puro-y-mixto', valor: 'puro' }, { id: 'periodico-como-exacto', valor: q % 2 === 0 || q % 5 === 0 ? 'exacto' : 'puro' });
  return sinRepetidos(c, x => x.valor, buena);
}
export const errorEj1 = (it, valor) => erroresEj1(it).find(e => e.valor === valor)?.id ?? 'otro-error-periodicos';

// --- Ejercicio 2: notación y partes ---------------------------------------------------

export const PARTES = ['entera', 'ante', 'periodo'];

const esMinimo = per => {
  for (let l = 1; l < per.length; l++) if (per.length % l === 0 && per.slice(0, l).repeat(per.length / l) === per) return false;
  return true;
};
const cifraInicialBuena = s => s.length === 1 || s[0] !== '0';
const cifras = (rng, n) => Array.from({ length: n }, () => rng.entero(0, 9)).join('');

function generarDecimal(rng, { maxAnte, maxPer, maxEnt }) {
  for (;;) {
    const ante = rng.azar() < 0.5 ? '' : cifras(rng, rng.entero(1, maxAnte));
    const per = cifras(rng, rng.entero(1, maxPer));
    if (/^0+$/.test(per) || /^9+$/.test(per) || !esMinimo(per) || !cifraInicialBuena(per)) continue;
    if (ante && !cifraInicialBuena(ante)) continue;
    if (ante && ante[ante.length - 1] === per[per.length - 1]) continue;
    return { ent: String(rng.entero(0, maxEnt)), ante, per };
  }
}

/** Ítem: { ent, ante, per, parte } con parte ∈ PARTES; `ante` vacío solo se pregunta si hay anteperiodo. */
export const generarEj2 = sinReservados(2, rng => {
  const d = generarDecimal(rng, { maxAnte: 2, maxPer: 3, maxEnt: 19 });
  const parte = d.ante === '' ? rng.elegir(['entera', 'periodo']) : rng.elegir(PARTES);
  return { ...d, parte };
});
export const clave2 = it => `${it.ent}|${it.ante}|${it.per}|${it.parte}`;
export const respuestaEj2 = it => ({ entera: it.ent, ante: it.ante, periodo: it.per }[it.parte]);
export const esAciertoEj2 = (it, valor) => valor === Number(respuestaEj2(it));

/** Errores con nombre: { id, valor } con el número que escribiría el alumno. */
export function erroresEj2(it) {
  const buena = Number(respuestaEj2(it));
  const otras = { entera: it.ent, ante: it.ante, periodo: it.per };
  const c = [];
  for (const p of PARTES) if (p !== it.parte && otras[p] !== '') c.push({ id: 'confunde-partes-decimal', valor: Number(otras[p]) });
  if (it.ante !== '') c.push({ id: 'mezcla-ante-y-periodo', valor: Number(it.ante + it.per) });
  if (it.parte === 'periodo') c.push({ id: 'periodo-de-mas-cifras', valor: Number((it.ante + it.per).slice(-it.per.length - 1)) });
  return sinRepetidos(c, x => x.valor, buena);
}
export const errorEj2 = (it, valor) => erroresEj2(it).find(e => e.valor === valor)?.id ?? 'otro-error-periodicos';

// --- Ejercicio 3: fracción generatriz ---------------------------------------------------

/** Ítem: { ent, ante, per } (ante puede ser ''). */
export const generarEj3 = sinReservados(3, rng => generarDecimal(rng, { maxAnte: 1, maxPer: rng.azar() < 0.3 ? 3 : 2, maxEnt: 9 }));
export const clave3 = it => `${it.ent}|${it.ante}|${it.per}`;

/** Generatriz como { num, den } sin simplificar: (EAP − EA) / (9…9 0…0). */
export function generatrizSinSimplificar(it) {
  const M = Number(it.ent + it.ante + it.per);
  const N0 = Number(it.ent + it.ante);
  return { num: M - N0, den: (10 ** it.per.length - 1) * 10 ** it.ante.length };
}
export const respuestaEj3 = it => { const g = generatrizSinSimplificar(it); return simplifica(g.num, g.den); };
export const esAciertoEj3 = (it, num, den) => Number.isInteger(num) && Number.isInteger(den) && den > 0 && mismaFrac({ num, den }, respuestaEj3(it));

export function erroresEj3(it) {
  const M = Number(it.ent + it.ante + it.per);
  const k = it.per.length;
  const a = it.ante.length;
  const g = generatrizSinSimplificar(it);
  const buena = respuestaEj3(it);
  const c = [
    { id: 'no-resta-el-anteperiodo', num: M, den: g.den },
    { id: 'denominador-sin-ceros', num: g.num, den: 10 ** k - 1 },
    { id: 'periodo-como-decimal-exacto', num: M, den: 10 ** (a + k) },
    { id: 'olvida-la-parte-entera', num: Number(it.ante + it.per) - Number(it.ante || 0), den: g.den },
    { id: 'numerador-sin-restar-nada', num: Number(it.ante + it.per), den: g.den },
  ];
  return sinRepetidos(c.filter(x => x.num > 0), x => clavedeFraccion(x.num, x.den), `${buena.num}/${buena.den}`);
}
export const errorEj3 = (it, num, den) => {
  if (!Number.isInteger(num) || !Number.isInteger(den) || den <= 0) return 'otro-error-periodicos';
  const kk = clavedeFraccion(num, den);
  return erroresEj3(it).find(e => clavedeFraccion(e.num, e.den) === kk)?.id ?? 'otro-error-periodicos';
};

// --- Ejercicio 4: ¿qué forma conviene? --------------------------------------------------

export const CONTEXTOS_EJ4 = {
  reparto: { a: [5, 60], b: [3, 9] },
  tarta: { a: [1, 11], b: [3, 12] },
  carrera: { a: [1, 11], b: [3, 12] },
};
export const TIPOS_EJ4 = Object.keys(CONTEXTOS_EJ4);

const redondea = (x, cifras) => Math.round(x * 10 ** cifras + 1e-9) / 10 ** cifras;
const corta = (x, cifras) => Math.floor(x * 10 ** cifras + 1e-9) / 10 ** cifras;

/** Formas de escribir la cantidad: 'fraccion' (exacta) y dos aproximaciones distintas entre sí. Devuelve sus datos. */
function formasEj4(tipo, num, den) {
  const x = num / den;
  if (tipo === 'reparto') return { fraccion: { num, den }, corta: corta(x, 2), redondeada: redondea(x, 2) };
  return { fraccion: { num, den }, decimal: redondea(x, 2), porcentaje: redondea(x * 100, 1) };
}

/** Ítem: { tipo, num, den, opciones: [ids en el orden en que salen] }. La buena es siempre 'fraccion'. */
export const generarEj4 = sinReservados(4, rng => {
  for (;;) {
    const tipo = rng.elegir(TIPOS_EJ4);
    const { a, b } = CONTEXTOS_EJ4[tipo];
    const den = rng.entero(b[0], b[1]);
    const num = rng.entero(a[0], tipo === 'reparto' ? a[1] : Math.min(a[1], den - 1));
    if (tipoDe(num, den) === 'exacto') continue;
    if (simplifica(num, den).den !== den) continue;
    if (tipo === 'reparto' && num / den <= 1) continue;
    const f = formasEj4(tipo, num, den);
    if (tipo === 'reparto' && f.corta === f.redondeada) continue;
    const ids = tipo === 'reparto' ? ['fraccion', 'corta', 'redondeada'] : ['fraccion', 'decimal', 'porcentaje'];
    return { tipo, num, den, opciones: rng.barajar(ids) };
  }
});
export const clave4 = it => `${it.tipo}|${it.num}/${it.den}|${it.opciones.join(',')}`;
export const formasDe = it => formasEj4(it.tipo, it.num, it.den);
export const correctaEj4 = it => it.opciones.indexOf('fraccion');
export const errorEj4 = (it, i) => (it.opciones[i] === 'porcentaje' ? 'porcentaje-aproximado' : it.opciones[i] === 'fraccion' ? null : 'decimal-redondeado');
