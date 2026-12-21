// «La fracción de una cantidad» (PU2, tarea 103): lógica pura (sin DOM ni red).
//
// Cuatro ejercicios, cuyos ítems son DATOS; las frases (en los dos idiomas) salen de `textos.js`:
//   1. generarCalculo   { n, d, total, resultado }                    3/5 de 40 (U4-1C-08, 1C-09)
//   2. generarContexto  { ctx, n, d, total, resultado }               la misma cuenta con contexto (U4-1A-01)
//   3. generarParte     { ctx, tipo, parte, total [, otra] }          ¿qué fracción es? (U4-1C-04, 1A-03)
//   4. generarProblema  { variante, esc, total, f1, [f2], [dato],     el problema de cuatro respuestas
//                         opciones }                                  (U4-1A-01, 1A-02, 2A-02, 2A-03)
//   5. generarResto     { sentido, esc, total, f1, f2, gasto1, resto,  «del resto», hacia delante y hacia
//                         gasto2, queda, opciones }                   atrás (U4-3A-03, 3A-04; tarea 254)
//
// Cada contexto lleva su cota creíble (`min`–`max`, de la regla de realismo del 16-10 y del
// acta del 26-10, punto j); la cantidad de la que se toma la fracción es siempre múltiplo del
// denominador, para que el resultado sea un entero. Los distractores salen de errores típicos
// con nombre: los de `_comun/fracciones.js` (`ERRORES_TIPICOS`) y los propios de esta práctica
// (`ERRORES_PROPIOS`). Ninguna opción repite el valor de otra ni el de la correcta, y todas
// caben en la cota del contexto.

import { fraccion, ERRORES_TIPICOS } from '../_comun/fracciones.js';
import { geometriaFigura } from '../_comun/dibujo-fracciones.js';

const DENOMINADORES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
// Para dos fracciones de la misma cantidad: denominadores cuyo m.c.m. no se dispara.
const DEN_DOS = [2, 3, 4, 5, 6, 8, 10, 12];

const mcd = (a, b) => (b === 0 ? a : mcd(b, a % b));
const mcm = (a, b) => (a / mcd(a, b)) * b;

/**
 * Casos que las hojas de la unidad 4 ya han dado a los alumnos y se guardan para el examen
 * (regla 9 del reparto; `RESERVADOS_ANTERIORES` de `comprobar-semana3.py`): la práctica no
 * los saca nunca. Fracción de una cantidad: [numerador, denominador, cantidad].
 */
export const RESERVADOS = {
  fraccionDe: [
    [3, 4, 44], [5, 8, 56], [4, 9, 72],
    [1, 3, 27], [1, 4, 52], [2, 3, 27], [5, 6, 42], [3, 8, 64], [7, 10, 90], [3, 7, 28],
  ],
  parte: [[15, 27], [6, 20], [14, 20]],
  // Ejercicio 4: casos de las hojas (numerador/denominador y el dato de cantidad).
  problema: [
    { f: [5, 8], dato: 35 },
    { f: [5, 12], dato: 21 },
    { f: [1, 5], g: [3, 10], total: 150 },
    { f: [3, 7], dato: 96 },
    { f: [5, 9], dato: 12 },
    { f: [2, 3], dato: 18 },
    { f: [3, 7], dato: 36 },
    { f: [2, 9], g: [1, 6], total: 180 },
  ],
};

/**
 * Los casos de examen NO se escriben en claro en el repositorio (público): se excluyen por
 * su huella (FNV-1a de 32 bits de la clave del ítem), calculadas fuera del repo con un guion
 * de scratchpad que lee `exámenes-semanales/` y `examen-final/` de la carpeta de la unidad.
 */
const huella = s => { let h = 0x811c9dc5; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };

/** Clave de un ítem de los ejercicios 1 y 2: la fracción y el total. */
const claveCalculo = (n, d, total) => `${n}/${d} de ${total}`;
/** Clave de un ítem del ejercicio 3: la pareja (parte, otra parte) sin importar el orden. */
const claveParte = (p, q) => { const a = Math.min(p, q), b = Math.max(p, q); return `${a}/${b}`; };
/** Clave de un ítem del ejercicio 4: la fracción y el dato ('parte'/'restante'), la fracción y el total ('queda'), o las dos fracciones y el total ('dos').
 *  Las huellas de los exámenes cubren, para U4-1A-01, U4-2A-02 y U4-3A-04, cada fracción y cada pareja con cada cantidad del enunciado (de más a menos: si el examen pregunta un paso del mismo problema, también cuenta). */
const claveProblema = item => {
  if (item.variante === 'dos') {
    const a = `${item.f1.n}/${item.f1.d}`, b = `${item.f2.n}/${item.f2.d}`;
    const [x, y] = [a, b].sort();
    return `${x},${y}|${item.total}`;
  }
  if (item.variante === 'queda') return `${item.f1.n}/${item.f1.d}|${item.total}`;
  return `${item.f1.n}/${item.f1.d}|${item.dato}`;
};

const HUELLAS_EJ1 = new Set(["1wz398h","xeq9ne","rwptgl","spv52v","12thsdl","k047pq","xd5png","f5fjky","jcl2bf","1q4purv","nyrqxy","jr8r6p","1171lrz","1kjb3vs"]);
const HUELLAS_EJ3 = new Set(["1t2u34d","1xxmt48","12qzocl","sb9hjg","1ef04bq","3dx1ce","38jwnw","18fnnbp","jiarnq"]);
const HUELLAS_EJ4 = new Set(["btyyk8","1m8cryi","170hiy5","1jbt7d7","ybrv1h","1qo4gwl","1mn9n1s","kzxouh","1i2cfjz","1tft5av","suobzu","1q6lyxk","197lva6","10psh5l","o9q8ak","1mbhofz","zz75hj","10vtxqt","6pbibv","13ho8wh","1grj2xp","jxvauu","3nhrwz","150ccvg","628l7r","33exud","532r3v","c0w1c0","1imzjni","tdgsnf","owdv1c","12nnu13","14zq3pa","154mymg","15vj63f","16bx7bv","17n7nys","1by64a9","1h4f3rc","1id81zh","1lr5ny7","1p8uhit","1q9xmqp","1qj283","1qwv96m","1rmxhqa","1rq9rfk","1udqwwb","1w94clk","251fd2","5lp7u4","9qsvwj","bacvfu","djj877","dpg677","dqb7cz","eswmwa","fsi9mn","j5qby8","kcbs35","o1zmh4","p841ro","pp5b4x","rynz3c","v33hk9","vxbqmd","y2ecg1"]);

/** ¿Esta fracción suelta con este total es un caso (o un paso de un caso) de los problemas de examen? Misma clave que `queda`. */
const esFraccionDeExamen = (n, d, total) => HUELLAS_EJ4.has(huella(`${n}/${d}|${total}`));

/** ¿Es `n/d de total` un caso de examen (ejercicios 1 y 2)? También cuenta si es un paso de un problema de examen (U4-1A-01, 2A-02, 3A-04). */
export const esCasoExamenCalculo = (n, d, total) => HUELLAS_EJ1.has(huella(claveCalculo(n, d, total))) || esFraccionDeExamen(n, d, total);
/** ¿Es la pareja (parte, otra) un caso de examen (ejercicio 3)? */
export const esCasoExamenParte = (p, q) => HUELLAS_EJ3.has(huella(claveParte(p, q)));
/** ¿Es el ítem un caso de examen (ejercicio 4)? */
export const esCasoExamenProblema = item =>
  HUELLAS_EJ4.has(huella(claveProblema(item)))
  // Sobre-excluye a propósito: en `dos`, cada fracción suelta con su total (el primer paso del examen).
  || (item.variante === 'dos' && (esFraccionDeExamen(item.f1.n, item.f1.d, item.total) || esFraccionDeExamen(item.f2.n, item.f2.d, item.total)));

const esReservadoFraccionDe = (n, d, total) => RESERVADOS.fraccionDe.some(([a, b, c]) => a === n && b === d && c === total);
const mismaFraccion = (x, [a, b]) => x.n * b === x.d * a;

/** ¿Es el ítem del ejercicio 4 uno de los casos reservados? */
export function esReservadoProblema(item) {
  if (esReservadoFraccionDe(item.f1.n, item.f1.d, item.total)) return true;
  if (item.f2 && esReservadoFraccionDe(item.f2.n, item.f2.d, item.total)) return true;
  return RESERVADOS.problema.some(r => {
    if (r.g) return item.f2 && item.total === r.total && ((mismaFraccion(item.f1, r.f) && mismaFraccion(item.f2, r.g)) || (mismaFraccion(item.f1, r.g) && mismaFraccion(item.f2, r.f)));
    return item.dato !== undefined && item.dato === r.dato && mismaFraccion(item.f1, r.f);
  });
}

/** La fracción de un ítem ({ n, d } → Fraccion). */
export const F = x => fraccion(x.n, x.d);

/** Errores típicos propios de la práctica (los demás vienen de `_comun/fracciones.js`). */
export const ERRORES_PROPIOS = {
  'multiplica-sin-dividir': {
    nombre: { es: 'Ha multiplicado la cantidad por el numerador sin dividir', en: 'Multiplied the amount by the numerator without dividing' },
  },
  'sin-simplificar': {
    nombre: { es: 'La fracción es la buena, pero no está simplificada', en: 'The fraction is right, but it is not in its simplest form' },
  },
  'da-la-fraccion-en-vez-de-la-cantidad': {
    nombre: { es: 'Ha dado la fracción en vez de la cantidad', en: 'Gave the fraction instead of the amount' },
  },
  'resta-el-numerador': {
    nombre: { es: 'Ha restado el numerador como si fuera la cantidad', en: 'Subtracted the numerator as if it were the amount' },
  },
  'olvida-restar-la-primera': {
    nombre: { es: 'Ha olvidado restar la primera parte', en: 'Forgot to subtract the first part' },
  },
  'olvida-restar-la-segunda': {
    nombre: { es: 'Ha olvidado restar la segunda parte', en: 'Forgot to subtract the second part' },
  },
  'cuenta-una-parte-de-menos': {
    nombre: { es: 'Ha contado una parte de menos', en: 'Counted one part too few' },
  },
  'cuenta-una-parte-de-mas': {
    nombre: { es: 'Ha contado una parte de más', en: 'Counted one part too many' },
  },
  'duplica-el-dato': {
    nombre: { es: 'Ha doblado el dato, como si fuera la mitad', en: 'Doubled the given amount, as if it were half' },
  },
  'multiplica-el-dato-por-el-denominador': {
    nombre: { es: 'Ha multiplicado el dato por el denominador', en: 'Multiplied the given amount by the denominator' },
  },
  'da-el-resto': {
    nombre: { es: 'Ha dado lo que falta en vez del total', en: 'Gave what is missing instead of the whole' },
  },
  'da-la-parte-ya-hecha': {
    nombre: { es: 'Ha dado la parte que ya hay en vez del total', en: 'Gave the part that is already there instead of the whole' },
  },
  // Ejercicio 5 («del resto»; tarea 254).
  'del-resto-como-del-total': {
    nombre: { es: 'Ha calculado la fracción del resto sobre el total', en: 'Worked out the fraction of the rest on the whole' },
  },
  'aplica-la-fraccion-a-lo-que-queda': {
    nombre: { es: 'Ha aplicado la fracción a lo que queda al final', en: 'Applied the fraction to what is left at the end' },
  },
  'olvida-deshacer-la-primera': {
    nombre: { es: 'Ha deshecho solo la segunda compra', en: 'Only undid the second purchase' },
  },
  'da-la-segunda-compra': {
    nombre: { es: 'Ha dado lo que gasta en la segunda compra', en: 'Gave what the second purchase costs' },
  },
  'otro-error': {
    nombre: { es: 'Otro error', en: 'Another mistake' },
  },
};

/** ¿Es `id` un error con nombre (de la base o propio)? */
export const errorConNombre = id => id in ERRORES_TIPICOS || id in ERRORES_PROPIOS;

// ─── Ejercicio 1: calcula ──────────────────────────────────────────────────────

/** Ítem: { n, d, total, resultado }. 1/4 de las veces unitaria; total ≤ 200, múltiplo de d. */
export function generarCalculo(rng) {
  for (;;) {
    const d = rng.elegir(DENOMINADORES);
    const n = rng.azar() < 0.25 ? 1 : rng.entero(1, d - 1);
    const k = rng.entero(2, Math.min(20, Math.floor(200 / d)));
    if (esReservadoFraccionDe(n, d, d * k) || esCasoExamenCalculo(n, d, d * k)) continue;
    return { n, d, total: d * k, resultado: n * k };
  }
}

/** Un numerador de 1 a d − 1 primo con d: la fracción del enunciado sale irreducible. */
const numeradorIrreducible = (rng, d) => rng.elegir(Array.from({ length: d - 1 }, (_, i) => i + 1).filter(n => mcd(n, d) === 1));

/** El paso a paso de la cuenta: { k: lo que vale 1/d, resultado }. */
export const pasos = item => ({ k: item.total / item.d, resultado: item.resultado });

/**
 * Qué error explica un resultado equivocado `v` (el entero que escribió el alumno), con
 * los números del ítem: el nombre del error típico o `otro-error`; `null` si es el bueno.
 */
export function errorDeCalculo(item, v) {
  if (v === item.resultado) return null;
  const f = F(item);
  for (const id of ['fraccion-de-al-reves', 'se-queda-en-la-unitaria', 'multiplica-por-el-denominador']) {
    const r = ERRORES_TIPICOS[id].fn(f, item.total);
    if (r && r.esEntera() && r.aEntero() === v) return id;
  }
  if (item.n > 1 && v === item.total * item.n) return 'multiplica-sin-dividir';
  return 'otro-error';
}

// ─── Ejercicio 2: con contexto ─────────────────────────────────────────────────

/**
 * Cota de cada contexto: la cantidad total `min`–`max` (en pasos de `paso`), los
 * denominadores que admite y la unidad en que se pide. Acta del 26-10, punto j: depósito
 * de coche 20-90 L; garrafa hasta 50 L; botella hasta 3 L; clase 12-36; instituto
 * 200-3000; pizza 3-15 trozos; ahorro hasta 2000 €; a pie o en bici hasta 50 km, en
 * coche hasta 1000 km; una hora son 60 minutos, en medias, cuartos, tercios, sextos y
 * doceavos. Si un contexto lleva `totales`, solo vale una cantidad de esa lista (la
 * botella: 1/5, 1/4, 2/5, 1/2, 3/4, 1, 3/2, 2, 5/2 y 3 L, en mililitros).
 */
export const CONTEXTOS = {
  deposito: { min: 20, max: 90, paso: 1, dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'litros', en: 'litres' } },
  garrafa: { min: 5, max: 50, paso: 1, dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'litros', en: 'litres' } },
  botella: { min: 200, max: 3000, paso: 50, totales: [200, 250, 400, 500, 750, 1000, 1500, 2000, 2500, 3000], dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'mililitros', en: 'millilitres' } },
  clase: { min: 12, max: 36, paso: 1, dens: DENOMINADORES, unidad: { es: 'alumnos', en: 'students' } },
  instituto: { min: 200, max: 3000, paso: 1, dens: DENOMINADORES, unidad: { es: 'alumnos', en: 'students' } },
  pizza: { min: 3, max: 15, paso: 1, dens: [2, 3, 4, 5, 6], unidad: { es: 'trozos', en: 'slices' } },
  ahorro: { min: 100, max: 2000, paso: 10, dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'euros', en: 'euros' } },
  bici: { min: 10, max: 50, paso: 1, dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'kilómetros', en: 'kilometres' } },
  coche: { min: 100, max: 1000, paso: 10, dens: [2, 3, 4, 5, 6, 8, 10], unidad: { es: 'kilómetros', en: 'kilometres' } },
  hora: { min: 60, max: 60, paso: 1, dens: [2, 3, 4, 6, 12], unidad: { es: 'minutos', en: 'minutes' } },
};
export const IDS_CONTEXTO = Object.keys(CONTEXTOS);

/** ¿Es `total` una cantidad creíble en ese contexto (entera, dentro de la cota, en su paso)? */
export const enCota = (cfg, total) => Number.isInteger(total) && total >= cfg.min && total <= cfg.max && total % cfg.paso === 0 && (!cfg.totales || cfg.totales.includes(total));

/** Las cantidades de la cota que son múltiplo de `d` (y de `mult`, si se pide). */
export function totalesPosibles(cfg, d, mult = 1) {
  const paso = mcm(cfg.paso, mcm(d, mult));
  if (cfg.totales) return cfg.totales.filter(t => t % paso === 0);
  const lista = [];
  for (let t = Math.ceil(cfg.min / paso) * paso; t <= cfg.max; t += paso) lista.push(t);
  return lista;
}

/** Ítem: { ctx, n, d, total, resultado }, con el total en la cota del contexto y múltiplo de d. */
export function generarContexto(rng) {
  for (let intento = 0; intento < 500; intento++) {
    const ctx = rng.elegir(IDS_CONTEXTO);
    const cfg = CONTEXTOS[ctx];
    const d = rng.elegir(cfg.dens);
    const posibles = totalesPosibles(cfg, d);
    if (!posibles.length) continue;
    const total = rng.elegir(posibles);
    const n = rng.azar() < 0.25 ? 1 : numeradorIrreducible(rng, d);
    if (esReservadoFraccionDe(n, d, total) || esCasoExamenCalculo(n, d, total)) continue;
    return { ctx, n, d, total, resultado: (total / d) * n };
  }
  throw new Error('generarContexto: sin ítem posible');
}

// ─── Ejercicio 3: ¿qué fracción es? ────────────────────────────────────────────

/**
 * Grupos del ejercicio 3. `total`: el enunciado da la parte y el total («18 de los 30
 * alumnos…»). `partes`: da las dos partes y no el total («6 azules y 18 rojos…»; U4-1A-03),
 * y `min`–`max` acota la suma.
 */
export const GRUPOS = {
  andando: { tipo: 'total', min: 12, max: 36 },
  gafas: { tipo: 'total', min: 12, max: 36 },
  partidos: { tipo: 'total', min: 10, max: 38 },
  pegatinas: { tipo: 'total', min: 20, max: 120 },
  preguntas: { tipo: 'total', min: 10, max: 40 },
  rotuladores: { tipo: 'partes', min: 10, max: 40 },
  equipo: { tipo: 'partes', min: 10, max: 30 },
};
export const IDS_GRUPO = Object.keys(GRUPOS);

/**
 * Ítem: { ctx, tipo, parte, total [, otra] }. El 85 % de las veces la fracción se puede
 * simplificar; si no, la respuesta es la misma fracción del enunciado. En `partes`, la
 * pregunta es por la primera parte y `otra` es la segunda (total = parte + otra).
 */
export function generarParte(rng) {
  const ctx = rng.elegir(IDS_GRUPO);
  const g = GRUPOS[ctx];
  const simplificable = rng.azar() < 0.85;
  // La parte (y la otra parte, si se da) son siempre ≥ 2: con 1 el plural del enunciado no concuerda.
  let parte = 2, total = g.min;
  for (let intento = 0; intento < 500; intento++) {
    total = rng.entero(g.min, g.max);
    parte = rng.entero(2, total - (g.tipo === 'partes' ? 2 : 1));
    const otra = total - parte;
    if (RESERVADOS.parte.some(([p, t]) => p === parte && t === total)) continue;
    if (esCasoExamenParte(parte, otra)) continue;
    if ((mcd(parte, total) > 1) === simplificable) break;
  }
  if (RESERVADOS.parte.some(([p, t]) => p === parte && t === total) || esCasoExamenParte(parte, total - parte)) return generarParte(rng);
  return g.tipo === 'partes' ? { ctx, tipo: 'partes', parte, otra: total - parte, total } : { ctx, tipo: 'total', parte, total };
}

/** La respuesta buena, irreducible. */
export const respuestaParte = item => fraccion(item.parte, item.total).simplificar();

/**
 * Qué error explica la fracción `v` (Fraccion, tal como la escribió el alumno): `null` si es
 * la irreducible buena; `sin-simplificar` si vale lo mismo pero no está simplificada;
 * `parte-entre-el-resto` (8 de 20 → 8/12) o `otro-error`.
 */
export function errorDeParte(item, v) {
  const buena = fraccion(item.parte, item.total);
  if (v.equals(buena)) return v.esIrreducible() ? null : 'sin-simplificar';
  const e = ERRORES_TIPICOS['parte-entre-el-resto'].fn(item.parte, item.total);
  if (e && v.equals(e)) return 'parte-entre-el-resto';
  return 'otro-error';
}

// ─── Ejercicio 4: el problema ──────────────────────────────────────────────────

/**
 * Escenarios de cada variante, con su cota (`min`–`max`, `paso`). Variantes:
 *   queda      una fracción del total; se pregunta por lo que NO es esa parte
 *   dos        dos fracciones del total; se pregunta por el resto
 * `gastoMax`: lo más que puede costar cada compra del escenario (el regalo y la ropa de `ahorro`:
 * con ahorros de 100 a 2000 €, 1/3 de 1440 € en un regalo no se lo cree nadie).
 *   parte      una fracción del total vale `dato`; se pregunta por el total (U4-1A-02)
 *   restante   se ha hecho una fracción y faltan `dato`; se pregunta por el total (U4-2A-03)
 */
export const ESCENARIOS = {
  queda: {
    clase: { min: 12, max: 36, paso: 1, unidad: { es: 'alumnos', en: 'students' } },
    ahorro: { min: 100, max: 2000, paso: 10, gastoMax: 250, unidad: { es: 'euros', en: 'euros' } },
    deposito: { min: 20, max: 90, paso: 1, unidad: { es: 'litros', en: 'litres' } },
    viaje: { min: 100, max: 1000, paso: 10, unidad: { es: 'kilómetros', en: 'kilometres' } },
    pizza: { min: 6, max: 15, paso: 1, unidad: { es: 'trozos', en: 'slices' } },
  },
  dos: {
    clase: { min: 12, max: 36, paso: 1, unidad: { es: 'alumnos', en: 'students' } },
    ahorro: { min: 100, max: 2000, paso: 10, gastoMax: 250, unidad: { es: 'euros', en: 'euros' } },
    viaje: { min: 100, max: 1000, paso: 10, unidad: { es: 'kilómetros', en: 'kilometres' } },
  },
  parte: {
    clase: { min: 12, max: 36, paso: 1, unidad: { es: 'alumnos', en: 'students' } },
    libro: { min: 100, max: 600, paso: 1, unidad: { es: 'páginas', en: 'pages' } },
    // El dato es lo que ha gastado Marcos: con el mismo tope que las compras de `queda` y `dos` (sin él, la
    // mitad de los ítems gastaban más de 250 €, hasta 1000 €; revisión de la app, línea F, 21-12-2026).
    ahorro: { min: 100, max: 2000, paso: 10, gastoMax: 250, unidad: { es: 'euros', en: 'euros' } },
  },
  restante: {
    deposito: { min: 20, max: 90, paso: 1, unidad: { es: 'litros', en: 'litres' } },
    clase: { min: 12, max: 36, paso: 1, unidad: { es: 'alumnos', en: 'students' } },
  },
};
export const VARIANTES = Object.keys(ESCENARIOS);

/** Lo que se gasta en cada compra de un ítem `queda` o `dos` (para comprobar `gastoMax`). */
export const gastosDe = item => [item.f1, item.f2].filter(Boolean).map(f => (item.total / f.d) * f.n);

/** La cota del escenario de un ítem del ejercicio 4. */
export const cotaDe = item => ESCENARIOS[item.variante][item.esc];

/** Una opción de cantidad con su error (null si es la buena). */
const cantidad = (v, error) => ({ tipo: 'cantidad', v, error });
// Siempre irreducible: es una opción de respuesta, como las fracciones del enunciado (hallazgo de la reabierta del 30-10).
const comoFraccion = (f, error) => { const s = f.simplificar(); return { tipo: 'fraccion', n: s.num, d: s.den, error }; };

/** Un número de cantidad válido como opción: entero, ≥ 2, dentro de `tope` y distinto del bueno. */
const valido = (x, tope) => Number.isInteger(x) && x >= 2 && x <= tope;
const entero = fr => (fr && fr.esEntera() ? fr.aEntero() : null);

/**
 * Con la buena y el *pool* de candidatos (ya sin null), baraja el pool y se queda con tres
 * distintas (por valor) entre sí y de la buena. `null` si no salen tres: el llamante saca
 * otro ítem. (Trampa del motor: se baraja ANTES de cortar en tres.)
 */
function conOpciones(rng, buena, pool) {
  const vistos = new Set([`c${buena.v}`]);
  const elegidas = [];
  for (const o of rng.barajar(pool)) {
    const clave = o.tipo === 'cantidad' ? `c${o.v}` : `f${F(o).clave()}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    elegidas.push(o);
    if (elegidas.length === 3) break;
  }
  return elegidas.length === 3 ? rng.barajar([buena, ...elegidas]) : null;
}

function problemaQueda(rng) {
  const esc = rng.elegir(Object.keys(ESCENARIOS.queda));
  const cfg = ESCENARIOS.queda[esc];
  const d = rng.elegir(DENOMINADORES);
  const posibles = totalesPosibles(cfg, d);
  if (!posibles.length) return null;
  const total = rng.elegir(posibles);
  const n = numeradorIrreducible(rng, d);
  const f = fraccion(n, d), q = fraccion(d - n, d);
  const parte = (total / d) * n, queda = total - parte;
  if (queda < 2 || (cfg.gastoMax && parte > cfg.gastoMax)) return null;
  const tope = total - 1;
  const pool = [
    cantidad(entero(ERRORES_TIPICOS['gastado-como-queda'].fn(f)?.multiplicar(total)), 'gastado-como-queda'),
    cantidad(entero(ERRORES_TIPICOS['se-queda-en-la-unitaria'].fn(q, total)), 'se-queda-en-la-unitaria'),
    cantidad(total - n, 'resta-el-numerador'),
    comoFraccion(q, 'da-la-fraccion-en-vez-de-la-cantidad'),
  ].filter(o => o.tipo === 'fraccion' || valido(o.v, tope));
  const opciones = conOpciones(rng, cantidad(queda, null), pool);
  return opciones && { variante: 'queda', esc, total, f1: { n, d }, opciones };
}

function problemaDos(rng) {
  const esc = rng.elegir(Object.keys(ESCENARIOS.dos));
  const cfg = ESCENARIOS.dos[esc];
  const d1 = rng.elegir(DEN_DOS), d2 = rng.elegir(DEN_DOS);
  if (d1 === d2) return null;
  const posibles = totalesPosibles(cfg, mcm(d1, d2));
  if (!posibles.length) return null;
  const total = rng.elegir(posibles);
  const f1 = fraccion(numeradorIrreducible(rng, d1), d1), f2 = fraccion(numeradorIrreducible(rng, d2), d2);
  const suma = f1.sumar(f2);
  if (suma.num >= suma.den) return null;
  const a = entero(f1.multiplicar(total)), b = entero(f2.multiplicar(total));
  const queda = total - a - b;
  if (queda < 2 || (cfg.gastoMax && (a > cfg.gastoMax || b > cfg.gastoMax))) return null;
  const q = fraccion(1, 1).restar(suma);
  const tope = total - 1;
  const pool = [
    cantidad(entero(ERRORES_TIPICOS['gastado-como-queda'].fn(f1, f2)?.multiplicar(total)), 'gastado-como-queda'),
    cantidad(total - b, 'olvida-restar-la-primera'),
    cantidad(total - a, 'olvida-restar-la-segunda'),
    comoFraccion(q, 'da-la-fraccion-en-vez-de-la-cantidad'),
  ].filter(o => o.tipo === 'fraccion' || valido(o.v, tope));
  const opciones = conOpciones(rng, cantidad(queda, null), pool);
  return opciones && { variante: 'dos', esc, total, f1: { n: f1.num, d: f1.den }, f2: { n: f2.num, d: f2.den }, opciones };
}

/** `parte` (el dato es lo que vale la fracción) y `restante` (el dato es lo que falta). */
function problemaTotal(rng, variante) {
  const esc = rng.elegir(Object.keys(ESCENARIOS[variante]));
  const cfg = ESCENARIOS[variante][esc];
  const d = rng.elegir(variante === 'restante' ? [3, 4, 5, 6, 8, 9, 10, 12] : DENOMINADORES);
  const posibles = totalesPosibles(cfg, d).filter(t => t / d >= 2);
  if (!posibles.length) return null;
  const total = rng.elegir(posibles);
  const k = total / d;
  const n = numeradorIrreducible(rng, d);
  const f = fraccion(n, d);
  const dato = variante === 'parte' ? n * k : (d - n) * k;
  if (dato < 2 || (cfg.gastoMax && dato > cfg.gastoMax)) return null;
  // Se pregunta por el total: toda opción de cantidad está dentro de la cota del escenario y
  // es mayor que el dato (el total es siempre mayor que cualquiera de sus partes).
  const valida = o => o.v >= cfg.min && o.v <= cfg.max && o.v > dato && Number.isInteger(o.v);
  // Los errores que dan menos que el dato (aplicar la fracción al dato, quedarse en una parte)
  // no valen como opción: «3 alumnos» para el total de una clase no se cree nadie. Los que
  // quedan son totales posibles: de más, de menos o de otra forma de contar.
  const comunes = [
    cantidad(dato * d, 'multiplica-el-dato-por-el-denominador'),
    cantidad(total - k, 'cuenta-una-parte-de-menos'),
    cantidad(total + k, 'cuenta-una-parte-de-mas'),
    cantidad(dato * 2, 'duplica-el-dato'),
  ];
  const pool = variante === 'parte'
    ? [cantidad(k * (d - n), 'da-el-resto'), ...comunes]
    : [cantidad(k * n, 'da-la-parte-ya-hecha'), ...comunes];
  const opciones = conOpciones(rng, cantidad(total, null), pool.filter(o => o.v !== null && valida(o)));
  return opciones && { variante, esc, total, f1: { n, d }, dato, opciones };
}

/** Ítem del ejercicio 4 (ver la cabecera). Reintenta hasta que salen las cuatro opciones buenas. */
export function generarProblema(rng) {
  for (let intento = 0; intento < 1000; intento++) {
    const variante = rng.elegir(VARIANTES);
    const item = variante === 'queda' ? problemaQueda(rng) : variante === 'dos' ? problemaDos(rng) : problemaTotal(rng, variante);
    if (item && !esReservadoProblema(item) && !esCasoExamenProblema(item)) return item;
  }
  throw new Error('generarProblema: sin ítem posible');
}

/** La cantidad buena de un ítem del ejercicio 4. */
export const respuestaProblema = item => item.opciones.find(o => o.error === null).v;

// ─── Ejercicio 5: «del resto», hacia delante y hacia atrás (tarea 254) ─────────
//
// Gasta a/b de su dinero en una cosa y c/d DE LO QUE LE QUEDA en otra (U4-3A-03, 3A-04).
//   delante  tenía T €: ¿cuánto le queda al final?          (la respuesta es N)
//   atras    le quedan N €: ¿cuánto tenía al principio?      (la respuesta es T)
// Cotas probadas el 6-12 (`comun/IDEAS-DE-LA-WEB.md`, D4.1, del repositorio de los apuntes): denominadores
// 2, 3, 4, 5, 6, 8 y 10, fracciones irreducibles; T de 20 a 200 € en múltiplos de 10; cada gasto y lo que
// queda, enteros y de 5 € como mínimo. Son 1428 casos (317 parejas de fracciones y 19 totales), antes de
// quitar las parejas de las hojas y de los exámenes de la U4.

const DEN_RESTO = [2, 3, 4, 5, 6, 8, 10];
export const RESTO = { min: 20, max: 200, paso: 10, gastoMin: 5 };

/**
 * Las parejas «del resto» de las hojas de la U4 (semana 3 y su ejemplo): no salen con ninguna cantidad.
 * Clave «a/b>c/d»: primero la fracción del total, después la del resto.
 */
RESERVADOS.delResto = ['1/5>1/4', '3/8>2/5', '1/3>3/4', '2/5>1/2'];

/**
 * Las parejas «del resto» de los exámenes de la U4 (semanales de la semana 3, sus cuestionarios y extras, y
 * los modelos del final), por su huella (clave `resto:a/b>c/d`, irreducibles): no salen con ninguna cantidad.
 */
const HUELLAS_EJ5 = new Set(["159q18f","1b9v8ik","1azvmtl","huyf5f","hkytgg","jiw1b9","s2b023","1ju1tt0","1w28rvr","1k51ghh","1i748mo","189qcbd","u5k660","rzuuh3","84bybv","83pov2","197ltin","18nmm4p","nz5u4c","189hpxz","cwnoq1","tcf3wc"]);

const claveResto = (f1, f2) => `${f1.n}/${f1.d}>${f2.n}/${f2.d}`;
/** ¿Es la pareja (f1 del total, f2 del resto) de un examen? */
export const esCasoExamenResto = (f1, f2) => HUELLAS_EJ5.has(huella(`resto:${claveResto(f1, f2)}`));
/** ¿Es la pareja de una hoja? */
export const esReservadoResto = (f1, f2) => RESERVADOS.delResto.includes(claveResto(f1, f2));

/** Los números de un caso: lo gastado en cada compra, lo que queda tras la primera (resto) y al final (queda). */
export function cuentasResto(f1, f2, total) {
  const gasto1 = (total / f1.d) * f1.n;
  const resto = total - gasto1;
  const gasto2 = (resto / f2.d) * f2.n;
  return { gasto1, resto, gasto2, queda: resto - gasto2 };
}

/** Todos los casos de las cotas: { f1, f2, total, gasto1, resto, gasto2, queda } con todo entero y ≥ 5 €. */
export function casosResto({ sinExcluir = false } = {}) {
  const fracs = [];
  for (const d of DEN_RESTO) for (let n = 1; n < d; n++) if (mcd(n, d) === 1) fracs.push({ n, d });
  const lista = [];
  for (const f1 of fracs) for (const f2 of fracs) {
    if (!sinExcluir && (esReservadoResto(f1, f2) || esCasoExamenResto(f1, f2))) continue;
    for (let total = RESTO.min; total <= RESTO.max; total += RESTO.paso) {
      if (total % f1.d !== 0) continue;
      const c = cuentasResto(f1, f2, total);
      if (c.resto % f2.d !== 0) continue;
      if (c.gasto1 < RESTO.gastoMin || c.gasto2 < RESTO.gastoMin || c.queda < RESTO.gastoMin) continue;
      // Un paso de un problema de examen de la U4 (la fracción suelta con su cantidad) tampoco sale.
      if (!sinExcluir && (esCasoExamenCalculo(f1.n, f1.d, total) || esCasoExamenCalculo(f2.n, f2.d, c.resto))) continue;
      lista.push({ f1, f2, total, ...c });
    }
  }
  return lista;
}

/**
 * Escenarios del ejercicio 5, con su cota del total y, si hace falta, de cada compra (`gasto1Max`, `gasto2Max`).
 * Las frases, en `textos.js` (RESTO_TX). Cumpleaños (ropa y libros): de 20 a 200 €; los libros, 80 € como mucho
 * (sin cota llegaban a 162 €, y eso no se gasta en libros a los 12 años). Paga ahorrada (un regalo
 * para su hermana y el cine con los amigos): de 20 a 200 €; el regalo, 60 € como mucho, y el cine, 30 €. Fiesta
 * de clase (comida y decoración): el fondo, de 60 a 200 €; la comida, 20 € como poco, y la decoración, 60 € como mucho.
 */
export const ESCENARIOS_RESTO = {
  cumple: { min: 20, max: 200, gasto2Max: 80 },
  paga: { min: 20, max: 200, gasto1Max: 60, gasto2Max: 30 },
  fiesta: { min: 60, max: 200, gasto1Min: 20, gasto2Max: 60 },
};
export const IDS_RESTO = Object.keys(ESCENARIOS_RESTO);

/** ¿Cabe el caso en el escenario (total y compras dentro de sus cotas)? */
export const casoEnEscenario = (caso, esc) => {
  const e = ESCENARIOS_RESTO[esc];
  return caso.total >= e.min && caso.total <= e.max
    && (!e.gasto1Min || caso.gasto1 >= e.gasto1Min) && (!e.gasto1Max || caso.gasto1 <= e.gasto1Max)
    && (!e.gasto2Max || caso.gasto2 <= e.gasto2Max);
};

const CASOS_RESTO = casosResto();
const CASOS_POR_ESC = Object.fromEntries(IDS_RESTO.map(esc => [esc, CASOS_RESTO.filter(c => casoEnEscenario(c, esc))]));

/** La fracción que queda al final: (1 − a/b) · (1 − c/d), irreducible. */
export const fraccionQueda = item => fraccion(1, 1).restar(F(item.f1)).multiplicar(fraccion(1, 1).restar(F(item.f2))).simplificar();

/** ¿Es `x` un número entero (con margen para las cuentas en coma flotante)? */
const casiEntero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;

/**
 * El error «aplica la fracción a lo que queda», hacia atrás, con sus pasos: { suma, mas, dos, otro, v }.
 *   suma = N + mas, con mas = c/d de N (la segunda fracción, tomada de lo que queda al final);
 *   dos  true: a eso le suma a/b de sí mismo (otro = a/b de suma; v = suma + otro);
 *        false: deshace bien la primera compra (v = suma : (b − a) · b).
 * Solo si todos los pasos son enteros: con 2,5 € por medio no es un camino que siga un alumno de la U4
 * (los decimales son de la U5). Si no, null.
 */
export function aplicaALoQueQueda(caso) {
  const { f1, f2, queda: N } = caso;
  const mas = (N * f2.n) / f2.d;
  if (!casiEntero(mas)) return null;
  const suma = N + mas;
  const otro = (suma * f1.n) / f1.d;
  if (casiEntero(otro)) return { suma, mas, dos: true, otro, v: suma + otro };
  if (suma % (f1.d - f1.n) === 0) return { suma, mas, dos: false, v: (suma / (f1.d - f1.n)) * f1.d };
  return null;
}

/**
 * Los candidatos a distractor de un caso, con su error, sin filtrar:
 *   delante  del-resto-como-del-total  T − a/b de T − c/d de T (la segunda fracción, sobre el total)
 *            olvida-restar-la-segunda  lo que queda tras la primera compra
 *            gastado-como-queda        lo gastado en las dos compras
 *            da-la-segunda-compra      lo gastado en la segunda
 *            da-la-fraccion-…          la fracción que queda, sin pasar a euros
 *   atras    del-resto-como-del-total  N : (1 − a/b − c/d) (las dos fracciones, del total)
 *            aplica-la-fraccion-a-lo-que-queda   N + c/d de N, y a eso se le suma a/b de sí mismo (o, si no
 *                                      sale entero, se deshace bien la primera compra); ver aplicaALoQueQueda
 *            olvida-deshacer-la-primera  lo que tenía antes de la segunda compra (el resto)
 *            cuenta-una-parte-de-menos / de-mas  con la fracción que queda m/q: una parte de N : m de menos o de más
 *            duplica-el-dato          2 · N, como si lo que queda fuera la mitad
 */
export function candidatosResto(sentido, caso) {
  const { f1, f2, total: T, gasto1, resto, gasto2, queda: N } = caso;
  if (sentido === 'delante') {
    const delTotal = T - gasto1 - (T * f2.n) / f2.d;
    return [
      { tipo: 'cantidad', v: delTotal, error: 'del-resto-como-del-total' },
      { tipo: 'cantidad', v: resto, error: 'olvida-restar-la-segunda' },
      { tipo: 'cantidad', v: gasto1 + gasto2, error: 'gastado-como-queda' },
      { tipo: 'cantidad', v: gasto2, error: 'da-la-segunda-compra' },
      comoFraccion(fraccionQueda(caso), 'da-la-fraccion-en-vez-de-la-cantidad'),
    ];
  }
  const gastadoTotal = f1.n / f1.d + f2.n / f2.d;
  const delTotal = gastadoTotal < 1 ? N / (1 - gastadoTotal) : NaN;
  const aplica = aplicaALoQueQueda(caso);
  const q = fraccionQueda(caso);
  const parte = N / q.num;
  // Una parte de menos o de más, solo si el total tiene como mucho 12 partes (una barra que se puede contar;
  // con 2/5 y 3/10 quedan 21/50, y «49 partes de 1 €» no lo piensa nadie).
  const partes = q.den <= 12
    ? [{ tipo: 'cantidad', v: T - parte, error: 'cuenta-una-parte-de-menos' }, { tipo: 'cantidad', v: T + parte, error: 'cuenta-una-parte-de-mas' }]
    : [];
  return [
    { tipo: 'cantidad', v: delTotal, error: 'del-resto-como-del-total' },
    { tipo: 'cantidad', v: aplica ? aplica.v : NaN, error: 'aplica-la-fraccion-a-lo-que-queda' },
    { tipo: 'cantidad', v: resto, error: 'olvida-deshacer-la-primera' },
    ...partes,
    { tipo: 'cantidad', v: 2 * N, error: 'duplica-el-dato' },
  ];
}

/** Los errores que van siempre que valen (los dos que pide la ficha): el resto, de todo el pool, se baraja. */
const FIJOS_RESTO = ['del-resto-como-del-total', 'aplica-la-fraccion-a-lo-que-queda'];

/**
 * ¿Vale `o` como opción del ejercicio 5? Una cantidad entera; hacia delante, de 2 € al total sin llegar;
 * hacia atrás, mayor que lo que queda y dentro de la cota del escenario (es un total posible). La fracción,
 * propia.
 */
export function opcionRestoValida(sentido, caso, esc, o) {
  if (o.tipo === 'fraccion') return sentido === 'delante' && o.n < o.d;
  if (!casiEntero(o.v)) return false;
  if (sentido === 'delante') return o.v >= 2 && o.v < caso.total;
  const e = ESCENARIOS_RESTO[esc];
  return o.v > caso.queda && o.v >= e.min && o.v <= e.max;
}

/** Una parte de menos y una de más no van juntas: la buena quedaría en medio de las dos y se adivinaría. */
const PAREJA_PARTES = ['cuenta-una-parte-de-menos', 'cuenta-una-parte-de-mas'];

/**
 * Las cuatro opciones de un caso (la buena y tres errores distintos por valor), o null si no salen. Hacia
 * atrás el total es siempre múltiplo de 10: entre los errores barajados van primero los que también lo son,
 * y si ninguno lo es, el caso no vale (la buena sería la única «redonda» y se adivinaría).
 */
function opcionesResto(rng, sentido, caso, esc) {
  const buena = cantidad(sentido === 'delante' ? caso.queda : caso.total, null);
  const validos = candidatosResto(sentido, caso)
    .filter(o => opcionRestoValida(sentido, caso, esc, o))
    .map(o => (o.tipo === 'cantidad' ? { ...o, v: Math.round(o.v) } : o));
  const fijos = validos.filter(o => FIJOS_RESTO.includes(o.error));
  let resto = rng.barajar(validos.filter(o => !FIJOS_RESTO.includes(o.error)));
  if (sentido === 'atras') resto = [...resto.filter(o => o.v % 10 === 0), ...resto.filter(o => o.v % 10 !== 0)];
  const vistos = new Set([`c${buena.v}`]);
  const elegidas = [];
  for (const o of [...fijos, ...resto]) {
    const clave = o.tipo === 'cantidad' ? `c${o.v}` : `f${o.n}/${o.d}`;
    if (vistos.has(clave)) continue;
    if (PAREJA_PARTES.includes(o.error) && elegidas.some(e => PAREJA_PARTES.includes(e.error))) continue;
    vistos.add(clave);
    elegidas.push(o);
    if (elegidas.length === 3) break;
  }
  if (elegidas.length < 3) return null;
  if (sentido === 'atras' && !elegidas.some(o => o.v % 10 === 0)) return null;
  return rng.barajar([buena, ...elegidas]);
}

/**
 * Ítem del ejercicio 5: { sentido, esc, total, f1, f2, gasto1, resto, gasto2, queda, opciones }. La mitad de
 * las veces hacia delante y la otra mitad hacia atrás; reintenta hasta que salen las cuatro opciones.
 */
export function generarResto(rng) {
  // El sentido se elige una vez: si se eligiera en cada intento, los que fallan más (hacia atrás) saldrían menos.
  const sentido = rng.azar() < 0.5 ? 'delante' : 'atras';
  for (let intento = 0; intento < 1000; intento++) {
    const esc = rng.elegir(IDS_RESTO);
    const caso = rng.elegir(CASOS_POR_ESC[esc]);
    const opciones = opcionesResto(rng, sentido, caso, esc);
    if (opciones) return { sentido, esc, ...caso, opciones };
  }
  throw new Error('generarResto: sin ítem posible');
}

/** La cantidad buena de un ítem del ejercicio 5. */
export const respuestaResto = item => item.opciones.find(o => o.error === null).v;

/**
 * La barra del feedback, partida dos veces (la segunda, solo en lo que queda tras la primera compra): las
 * partes de la primera fracción son las de `geometriaFigura` (dibujo-fracciones.js); lo que queda se parte
 * otra vez en `f2.d` trozos iguales. Cada trozo: { x, y, w, h, tipo: 'gasto1' | 'gasto2' | 'queda' }.
 */
export function barraResto(item) {
  const geo = geometriaFigura({ tipo: 'barra', partes: item.f1.d });
  const primeras = geo.partes.slice(0, item.f1.n).map(p => ({ x: p.x, y: p.y, w: p.w, h: p.h, tipo: 'gasto1' }));
  const ultima = geo.partes[geo.partes.length - 1];
  const x0 = geo.partes[item.f1.n].x, x1 = ultima.x + ultima.w;
  const w = (x1 - x0) / item.f2.d;
  const segundas = Array.from({ length: item.f2.d }, (_, j) => ({
    x: x0 + j * w, y: ultima.y, w, h: ultima.h, tipo: j < item.f2.n ? 'gasto2' : 'queda',
  }));
  return { ancho: geo.ancho, alto: geo.alto, trozos: [...primeras, ...segundas] };
}
