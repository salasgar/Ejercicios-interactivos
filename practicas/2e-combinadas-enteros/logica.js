// «Combinadas con enteros» (2.º ESO, tarea P2E 13): aquí está toda la aritmética, PURA (sin DOM ni red).
// La pantalla está en practica.js y los textos en textos.js. Se prueba en
// `tests/practicas-2e-combinadas-enteros.test.js`.
//
// Ítems (datos planos: sirven de clave y de registro de fallos):
//   1 corchetes  { expr }                                   [14 − (3 − 8)] · 2 + 5        (2E-ENT-04)
//   2 radicales  { plantilla, slots, expr }                 (−2)³ + √49 · 3               (2E-ENT-21)
//        plantilla: '{0} + {1} · 3'; slots: [{ tipo: 'pot', texto: '(−2)³', valor: −8 } | { tipo: 'raiz', radicando: 49, valor: 7 }]
//   3 problema   { ctx, inicio, cambios: [{ s, c, v }] }    saldo −250 €, ingresa 400 € y paga 3 recibos de 70 €   (2E-ENT-25)
//   4 mental     { tipo, expr, valor, … }                   −37 + 99; 7 · 14; −4200 : 10²  (2E-ENT-23)
// Todo valor, final o intermedio, queda dentro de la cota de su contexto (ver CONTEXTOS).

import { evaluar, fmt, html as htmlExpr, aTexto, nodoEn, ERRORES_TIPICOS, MENOS } from '../_comun/enteros.js';
import { huella } from '../_comun/parentesis-motor.js';
import { enRango, internos, pendientes, valorEn, calculado, errorDe, cadenaHtml } from '../parentesis-enteros/logica.js';
import { HUELLAS_RESERVADAS } from './reserva.js';

export { enRango, internos, pendientes, valorEn, calculado, errorDe, cadenaHtml };

export const TOPE = 200;

const sg = v => (v < 0 ? -1 : 1);
const neg = n => (n < 0 ? `${MENOS}${-n}` : `${n}`);
const conParentesis = n => (n < 0 ? `(${MENOS}${-n})` : `${n}`);

/** Los resultados equivocados de los errores típicos: [{ id, valor }] sin nulos, sin repetidos y sin el bueno. */
function sinRepetir(candidatos, correcto) {
  const vistos = new Set([correcto]);
  const salida = [];
  for (const { id, valor } of candidatos) {
    if (valor === null || valor === undefined || !Number.isInteger(valor) || vistos.has(valor)) continue;
    vistos.add(valor);
    salida.push({ id, valor });
  }
  return salida;
}

/** `ERRORES_TIPICOS[id].fn(...)` sin que una cuenta rara rompa el ejercicio. */
function tipico(id, ...args) {
  try { return { id, valor: ERRORES_TIPICOS[id].fn(...args) }; } catch { return { id, valor: null }; }
}

// ─── Casos reservados ──────────────────────────────────────────────────────────────

/** La huella del caso: el texto plano de la cuenta, sin espacios. */
export const huellaDe = texto => huella(String(texto).replace(/\s+/g, ''));
export const esReservado = it => HUELLAS_RESERVADAS.has(huellaDe(it.expr ?? `${it.ctx}${it.inicio}${JSON.stringify(it.cambios)}`));
function sinReservados(generar) {
  return rng => {
    for (let i = 0; i < 200; i++) { const it = generar(rng); if (!esReservado(it)) return it; }
    throw new Error('sinReservados: todos los casos reservados');
  };
}

// ─── Ejercicio 1: corchetes, de dentro afuera (2E-ENT-04) ───────────────────────────

function generarCorchetesCrudo(rng) {
  const n = () => rng.entero(1, 12);
  const s = () => rng.elegir(['+', MENOS]);
  const k = () => rng.entero(2, 5);
  const primero = () => (rng.azar() < 0.25 ? `${MENOS}${n()}` : `${n()}`);
  const par = () => `(${primero()} ${s()} ${n()})`;
  const cor = () => `[${n()} ${s()} ${par()}]`;
  const forma = rng.entero(1, 6);
  switch (forma) {
    case 1: return `${n()} ${s()} ${cor()}`;
    case 2: return `${k()} · ${cor()}`;
    case 3: return `${cor()} · ${k()} ${s()} ${n()}`;
    case 4: return `${n()} ${s()} ${k()} · ${cor()}`;
    case 5: return `[${par()} ${s()} ${n()}] ${s()} ${par()}`;
    default: return `[${n()} ${s()} ${par()} · ${k()}] ${s()} ${n()}`;
  }
}

export function generarCorchetes(rng) {
  for (let i = 0; i < 400; i++) {
    const expr = generarCorchetesCrudo(rng);
    try {
      if (!enRango(expr)) continue;
      // El paréntesis de dentro no vale 0 (un paso sin gracia) y el resultado no es 0.
      if (pendientes(expr).some(r => valorEn(expr, r) === 0) || evaluar(expr) === 0) continue;
      return { expr };
    } catch { /* cuenta mal escrita: se sortea otra */ }
  }
  throw new Error('generarCorchetes: no sale ningún ítem');
}

/** Los resultados equivocados al calcular el paréntesis `ruta` de la cuenta `x`. */
export function erroresPaso(x, ruta) {
  const dentro = aTexto(nodoEn(x, ruta).arg);
  const bien = evaluar(dentro);
  return sinRepetir([
    tipico('derecha-a-izquierda', dentro),
    tipico('sin-jerarquia', dentro),
    { id: 'signo-cambiado', valor: -bien },
  ], bien);
}

/** Los resultados equivocados del último paso, cuando ya no quedan paréntesis. */
export function erroresFinal(x) {
  const bien = evaluar(x);
  return sinRepetir([
    tipico('derecha-a-izquierda', x),
    tipico('sin-jerarquia', x),
    { id: 'signo-cambiado', valor: -bien },
  ], bien);
}

// ─── Ejercicio 2: potencias y raíces (2E-ENT-21) ────────────────────────────────────

const SUP = { 2: '²', 3: '³', 4: '⁴' };
const CUADRADOS = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121];

function generarSlot(rng, alPrincipio) {
  const r = rng.azar();
  if (r < 0.4) {
    const radicando = rng.elegir(CUADRADOS);
    return { tipo: 'raiz', radicando, valor: Math.sqrt(radicando) };
  }
  const exp = rng.elegir([2, 2, 2, 3, 3, 4]);
  const maxBase = { 2: 9, 3: 5, 4: 3 }[exp];
  const base = rng.entero(2, maxBase);
  const forma = rng.elegir(alPrincipio ? ['pos', 'par', 'par', 'menos'] : ['pos', 'par', 'par']);
  const texto = forma === 'pos' ? `${base}${SUP[exp]}` : forma === 'par' ? `(${MENOS}${base})${SUP[exp]}` : `${MENOS}${base}${SUP[exp]}`;
  const valor = forma === 'par' ? (-base) ** exp : forma === 'menos' ? -(base ** exp) : base ** exp;
  return { tipo: 'pot', texto, base, exp, forma, valor };
}

/** El texto del slot tal como se ve: `√49` o `(−2)³`. */
export const textoSlot = s => (s.tipo === 'raiz' ? `√${s.radicando}` : s.texto);

/** La plantilla con los slots por su texto (para la clave y la huella). */
export const exprDe = (plantilla, slots) => plantilla.replace(/\{(\d)\}/g, (_, i) => textoSlot(slots[Number(i)]));

/**
 * La cuenta con los valores de los slots ya calculados (`valores[i]` = número o null si falta): se puede
 * analizar con enteros.js. Un slot negativo que no va el primero lleva paréntesis.
 */
export function textoCon(plantilla, valores) {
  return plantilla.replace(/\{(\d)\}/g, (m, i, pos) => {
    const v = valores[Number(i)];
    return pos === 0 ? neg(v) : conParentesis(v);
  });
}

const PLANTILLAS = [
  n => `{0} + {1} · ${n.k}`,
  n => `${n.a} − {0} + {1}`,
  n => `${n.a} − {0} · ${n.k}`,
  n => `{0} · ${n.k} − {1}`,
  n => `{0} − {1} + {2}`,
  n => `{0} + {1} · ${n.k} − {2}`,
  n => `${n.a} + {0} · {1}`,
  n => `{0} − ${n.a} · {1}`,
];

export function generarRadicales(rng) {
  for (let i = 0; i < 600; i++) {
    const p = rng.elegir(PLANTILLAS)({ k: rng.entero(2, 6), a: rng.entero(2, 30) });
    const nSlots = (p.match(/\{/g) ?? []).length;
    // Siempre al menos una raíz y una potencia, y la mayoría de las veces una con signo que despista.
    const slots = Array.from({ length: nSlots }, (_, k) => generarSlot(rng, p.startsWith('{0}') && k === 0));
    if (!slots.some(s => s.tipo === 'raiz') || !slots.some(s => s.tipo === 'pot')) continue;
    if (new Set(slots.map(textoSlot)).size < slots.length) continue;
    const texto = textoCon(p, slots.map(s => s.valor));
    try {
      if (!enRango(texto)) continue;
      const r = evaluar(texto);
      if (r === 0) continue;
    } catch { continue; }
    return { plantilla: p, slots, expr: exprDe(p, slots) };
  }
  throw new Error('generarRadicales: no sale ningún ítem');
}

export const valorFinal = item => evaluar(textoCon(item.plantilla, item.slots.map(s => s.valor)));

/** Los resultados equivocados de un slot (potencia o raíz). */
export function erroresSlot(slot) {
  if (slot.tipo === 'raiz') {
    return sinRepetir([
      { id: 'raiz-mitad', valor: slot.radicando % 2 === 0 ? slot.radicando / 2 : null },
      { id: 'raiz-negativa', valor: -slot.valor },
    ], slot.valor);
  }
  const b = slot.forma === 'par' ? -slot.base : slot.base;
  return sinRepetir([
    tipico('base-por-exponente', b, slot.exp),
    slot.forma === 'par' ? tipico('potencia-par-negativa', b, slot.exp) : null,
    slot.forma === 'par' ? tipico('potencia-impar-positiva', b, slot.exp) : null,
    slot.forma === 'menos' ? tipico('menos-en-la-base', slot.base, slot.exp) : null,
    slot.forma === 'pos' ? tipico('potencia-positiva-negativa', b, slot.exp) : null,
  ].filter(Boolean), slot.valor);
}

/** Los resultados equivocados del último paso (ya sin potencias ni raíces). */
export const erroresResto = item => erroresFinal(textoCon(item.plantilla, item.slots.map(s => s.valor)));

// ─── Ejercicio 3: problemas con signo (2E-ENT-25) ───────────────────────────────────

/**
 * Cada contexto, con la cota de TODO valor que puede salir (el de partida, los intermedios y el final) y los
 * rangos de su generador. Un test comprueba las cotas con los 3000 ítems.
 */
export const CONTEXTOS = {
  // Temperatura de una ciudad en un día (regla orientativa de 1.º, reparto PU2): de −30 a 45 °C y, entre la más alta y la
  // más baja del día, 20 grados como mucho (tarea 75: salían −40 y 50 °C y 40 grados de diferencia).
  temp: { unidad: '°C', min: -30, max: 45, amplitud: 20, inicio: [-15, 20], cambio: [2, 15], cambioVeces: [2, 4], veces: [2, 5] },
  submarino: { unidad: 'm', min: -400, max: 0, inicio: [-300, -50], cambio: [20, 120], cambioVeces: [10, 50], veces: [2, 3] },
  saldo: { unidad: '€', min: -2000, max: 5000, inicio: [-500, 1500], cambio: [50, 900], cambioVeces: [20, 150], veces: [2, 4] },
  ascensor: { unidad: '', min: -4, max: 15, inicio: [-3, 10], cambio: [1, 9], cambioVeces: [1, 4], veces: [2, 3] },
};

/** El valor de un cambio: signo · cantidad · veces. */
export const efecto = c => c.s * c.c * c.v;

/** Todos los valores por los que pasa el problema: el de partida y cada paso. */
export function trayectoria(item) {
  const vs = [item.inicio];
  for (const c of item.cambios) vs.push(vs[vs.length - 1] + efecto(c));
  return vs;
}
export const valorProblema = item => trayectoria(item).at(-1);

export function generarProblema(rng) {
  for (let i = 0; i < 1000; i++) {
    const ctx = rng.elegir(Object.keys(CONTEXTOS));
    const K = CONTEXTOS[ctx];
    const n = rng.elegir([2, 3, 3]);
    const cambios = Array.from({ length: n }, () => {
      const conVeces = rng.azar() < 0.3;
      const [lo, hi] = conVeces ? K.cambioVeces : K.cambio;
      const c = K.unidad === '€' || K.unidad === 'm' ? Math.round(rng.entero(lo, hi) / 10) * 10 || lo : rng.entero(lo, hi);
      return { s: rng.elegir([1, -1]), c, v: conVeces ? rng.entero(...K.veces) : 1 };
    });
    if (new Set(cambios.map(c => c.s)).size < 2) continue;
    const item = { ctx, inicio: K.unidad === '€' || K.unidad === 'm' ? Math.round(rng.entero(...K.inicio) / 10) * 10 : rng.entero(...K.inicio), cambios };
    const tr = trayectoria(item);
    if (tr.some(v => v < K.min || v > K.max)) continue;
    if (K.amplitud && Math.max(...tr) - Math.min(...tr) > K.amplitud) continue;
    if (tr.at(-1) === 0 || tr.at(-1) === item.inicio) continue;
    // Que el resultado no sea obvio: al menos un paso cruza el 0 o el signo final no es el de partida.
    return item;
  }
  throw new Error('generarProblema: no sale ningún ítem');
}

/** Los resultados equivocados del problema. */
export function erroresProblema(item) {
  const bien = valorProblema(item);
  const suma = item.cambios.reduce((s, c) => s + c.c * c.v, 0);
  const sinVeces = item.inicio + item.cambios.reduce((s, c) => s + c.s * c.c, 0);
  const alReves = item.inicio + item.cambios.reduce((s, c, i) => s + (i === 0 ? -1 : 1) * efecto(c), 0);
  return sinRepetir([
    { id: 'signo-cambiado', valor: -bien },
    { id: 'suma-todo', valor: item.inicio + suma },
    { id: 'resta-todo', valor: item.inicio - suma },
    { id: 'olvida-el-inicio', valor: bien - item.inicio },
    { id: 'ignora-las-veces', valor: item.cambios.some(c => c.v > 1) ? sinVeces : null },
    { id: 'cambio-al-reves', valor: alReves },
  ], bien);
}

// ─── Ejercicio 4: cálculo mental (2E-ENT-23) ────────────────────────────────────────

const POT10 = { 1: '10', 2: '10²', 3: '10³' };

function mentalCompensaSuma(rng) {
  const R = rng.elegir([10, 20, 30, 100, 100]);
  const d = rng.elegir([1, 1, 2]);
  const sd = rng.elegir([-1, 1]);
  const c = R + sd * d;
  const op = rng.elegir(['+', MENOS]);
  const a = rng.entero(-120, 120);
  if (Math.abs(a) < 10) return mentalCompensaSuma(rng);
  const valor = a + (op === '+' ? c : -c);
  return { tipo: 'compensa', expr: `${neg(a)} ${op} ${c}`, a, c, R, d, sd, op, valor };
}

function mentalDescompone(rng) {
  const a = rng.entero(2, 9);
  const b = rng.elegir([12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35]);
  const sa = rng.elegir([1, 1, -1]);
  const sb = sa === -1 ? rng.elegir([1, 1, -1]) : rng.elegir([1, -1]);
  const x = sa * a, y = sb * b;
  const r = Math.floor(b / 10) * 10;
  return { tipo: 'descompone', expr: `${neg(x)} · ${conParentesis(y)}`, a, b, x, y, r, u: b - r, valor: x * y };
}

function mentalCompensaProducto(rng) {
  const a = rng.entero(2, 9);
  const R = rng.elegir([10, 100]);
  const sd = rng.elegir([-1, 1]);
  const c = R + sd;
  const sa = rng.elegir([1, 1, -1]);
  const x = sa * a;
  const primero = rng.azar() < 0.5;
  return { tipo: 'compensa-producto', expr: primero ? `${neg(x)} · ${c}` : `${c} · ${conParentesis(x)}`, a, x, c, R, sd, valor: x * c };
}

function mentalPotencia10(rng) {
  const forma = rng.elegir(['por', 'por', 'entre', 'entre', 'pot']);
  if (forma === 'pot') {
    const e = rng.elegir([2, 3]);
    const conParen = rng.elegir([true, false]);
    const valor = conParen ? (-10) ** e : -(10 ** e);
    return { tipo: 'pot10', forma, e, conParen, expr: conParen ? `(${MENOS}10)${SUP[e]}` : `${MENOS}10${SUP[e]}`, valor };
  }
  const k = rng.elegir([1, 2, 2, 3]);
  const lit = rng.azar() < 0.5 ? String(10 ** k) : POT10[k];
  const m = (k === 3 ? rng.entero(2, 9) : k === 2 ? rng.entero(2, 99) : rng.entero(11, 99)) * rng.elegir([1, -1]);
  if (forma === 'por') return { tipo: 'pot10', forma, k, lit, m, expr: `${neg(m)} · ${lit}`, valor: m * 10 ** k };
  return { tipo: 'pot10', forma, k, lit, m, expr: `${neg(m * 10 ** k)} : ${lit}`, valor: m };
}

export function generarMental(rng) {
  const r = rng.azar();
  return r < 0.28 ? mentalCompensaSuma(rng) : r < 0.52 ? mentalDescompone(rng) : r < 0.74 ? mentalCompensaProducto(rng) : mentalPotencia10(rng);
}

/** Los resultados equivocados del cálculo mental, con los números del ítem. */
export function erroresMental(item) {
  const v = item.valor;
  switch (item.tipo) {
    case 'compensa':
      return sinRepetir([
        { id: 'compensa-al-reves', valor: item.a + (item.op === '+' ? 1 : -1) * (item.R - item.sd * item.d) },
        { id: 'signo-cambiado', valor: -v },
      ], v);
    case 'descompone': {
      const s = sg(v);
      return sinRepetir([
        { id: 'olvida-multiplicar', valor: s * (item.a * item.r + item.u) },
        { id: 'signo-cambiado', valor: -v },
      ], v);
    }
    case 'compensa-producto':
      return sinRepetir([
        { id: 'compensa-al-reves', valor: item.x * (item.R - item.sd) },
        { id: 'signo-cambiado', valor: -v },
      ], v);
    default: // pot10
      return sinRepetir(item.forma === 'pot' ? [
        tipico(item.conParen ? 'potencia-par-negativa' : 'menos-en-la-base', item.conParen ? -10 : 10, item.e),
        tipico('base-por-exponente', -10, item.e),
        { id: 'signo-cambiado', valor: -v },
      ] : [
        { id: 'un-cero-de-mas', valor: v * 10 },
        { id: 'un-cero-de-menos', valor: v % 10 === 0 ? v / 10 : null },
        { id: 'signo-cambiado', valor: -v },
      ], v);
  }
}

// ─── El generador de cada ejercicio ─────────────────────────────────────────────────

const GENERADORES = [generarCorchetes, generarRadicales, generarProblema, generarMental].map(sinReservados);

/** Ítem del ejercicio `n` (1 a 4). */
export const generar = (n, rng) => GENERADORES[n - 1](rng);

/** La cuenta del ítem como texto plano, para claves, registros y pruebas. */
export const claveDe = (n, item) => (n === 3 ? `${item.ctx}|${item.inicio}|${item.cambios.map(c => `${c.s}${c.c}x${c.v}`).join(',')}` : item.expr);

/** La respuesta que el ejercicio da por buena. */
export function respuestaDe(n, item) {
  return n === 1 ? evaluar(item.expr) : n === 2 ? valorFinal(item) : n === 3 ? valorProblema(item) : item.valor;
}

export { htmlExpr, fmt };
