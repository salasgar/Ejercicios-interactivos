// Tarea 78 (P2E): comprobaciones propias de cada práctica del tema ALG, por un segundo camino: las expresiones y ecuaciones
// del ítem se leen con un evaluador propio (`evaluador`, abajo; no `polinomios.js`) y se resuelven por su cuenta.
// Cada entrada de PROPIAS devuelve { [ejercicio]: (it, textos, rng, n) => void } y avisa con `falla`.
import { falla, plano } from './comun.mjs';
import { fraccion } from '../../../practicas/_comun/fracciones.js';

// --- Evaluador propio ----------------------------------------------------------------------------------------------------
// Texto de la app («3(x − 2)² : 4 − x/2 = 5») → f(vars) con números reales. Multiplicación implícita, potencias con ^ o con
// superíndices, división con «/», «:» o «÷», menos «−» o «-», coma o punto decimal.
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
function tokens(t) {
  const s = String(t).replace(/−|–/g, '-').replace(/·|×|\*/g, '*').replace(/÷|:/g, '/').replace(/\s+/g, '');
  const out = [];
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\d/.test(c)) { let j = i; while (j < s.length && /[\d.,]/.test(s[j])) j++; out.push({ n: Number(s.slice(i, j).replace(',', '.')) }); i = j; continue; }
    if (c in SUP) { let j = i, e = ''; while (j < s.length && s[j] in SUP) e += SUP[s[j++]]; out.push({ o: '^' }, { n: Number(e) }); i = j; continue; }
    if (/[a-zA-Z]/.test(c)) { out.push({ v: c }); i++; continue; }
    if ('+-*/^()'.includes(c)) { out.push({ o: c }); i++; continue; }
    throw new Error(`carácter raro «${c}» en «${t}»`);
  }
  return out;
}
export function evaluador(texto) {
  const tk = tokens(texto);
  let i = 0;
  const mira = () => tk[i];
  const es = o => tk[i]?.o === o;
  const empieza = () => { const t = tk[i]; return t && (t.n !== undefined || t.v || t.o === '('); };
  function suma() { let f = producto(); for (;;) { if (es('+')) { i++; const a = f, b = producto(); f = e => a(e) + b(e); } else if (es('-')) { i++; const a = f, b = producto(); f = e => a(e) - b(e); } else return f; } }
  function producto() {
    let f = unario();
    for (;;) {
      if (es('*')) { i++; const a = f, b = unario(); f = e => a(e) * b(e); } else if (es('/')) { i++; const a = f, b = unario(); f = e => a(e) / b(e); } else if (empieza()) { const a = f, b = potencia(); f = e => a(e) * b(e); } else return f;
    }
  }
  function unario() { if (es('-')) { i++; const a = unario(); return e => -a(e); } if (es('+')) { i++; return unario(); } return potencia(); }
  function potencia() { const b = atomo(); if (es('^')) { i++; const x = unario(); return e => b(e) ** x(e); } return b; }
  function atomo() {
    const t = mira();
    if (!t) throw new Error(`se acaba «${texto}»`);
    if (t.n !== undefined) { i++; return () => t.n; }
    if (t.v) { i++; return e => { if (!(t.v in e)) throw new Error(`falta ${t.v}`); return e[t.v]; }; }
    if (t.o === '(') { i++; const f = suma(); if (!es(')')) throw new Error(`falta «)» en «${texto}»`); i++; return f; }
    throw new Error(`no se espera «${t.o}» en «${texto}»`);
  }
  const f = suma();
  if (i !== tk.length) throw new Error(`sobra algo en «${texto}»`);
  return f;
}
/** «izq = der» → g(x) = izq − der. */
export function ecuacion(texto) {
  const [a, b, sobra] = String(texto).split('=');
  if (b === undefined || sobra !== undefined) throw new Error(`no es una ecuación: ${texto}`);
  const izq = evaluador(a), der = evaluador(b);
  return e => izq(e) - der(e);
}
export const casi = (a, b, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const val = f => (typeof f === 'number' ? f : f.num / f.den);
/** Coeficientes de una ecuación en x de grado ≤ 2 (por interpolación en −1, 0, 1) y si lo es de verdad (se mira en 2 y 5). */
export function cuadratica(g) {
  const f0 = g({ x: 0 }), f1 = g({ x: 1 }), fm = g({ x: -1 });
  const c = f0, a = (f1 + fm) / 2 - f0, b = (f1 - fm) / 2;
  const ok = [2, 5, -3].every(x => casi(g({ x }), a * x * x + b * x + c));
  return { a, b, c, ok };
}
/** Las soluciones reales de a x² + b x + c = 0 (a, b, c pueden ser 0): { tipo, xs } con xs ordenadas. */
export function resolver(a, b, c) {
  if (casi(a, 0)) {
    if (casi(b, 0)) return { tipo: casi(c, 0) ? 'infinitas' : 'ninguna', xs: [] };
    return { tipo: 'una', xs: [-c / b] };
  }
  const d = b * b - 4 * a * c;
  if (d < -1e-9) return { tipo: 'ninguna', xs: [] };
  if (casi(d, 0)) return { tipo: 'una', xs: [-b / (2 * a)] };
  return { tipo: 'dos', xs: [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)].sort((p, q) => p - q) };
}
const mismasXs = (p, q) => p.length === q.length && [...p].sort((u, v) => u - v).every((x, k) => casi(x, [...q].sort((u, v) => u - v)[k]));
const textoFr = f => `${f.num < 0 ? '−' : ''}${Math.abs(f.num)}${f.den === 1 ? '' : `/${f.den}`}`;
/** Formas equivalentes de un número que un alumno podría teclear (todas valen). */
function formasDe(f) {
  const { num, den } = f;
  const formas = [textoFr(f), textoFr(f).replace('−', '-'), `x = ${textoFr(f)}`, `x=${textoFr(f).replace('−', '-')}`];
  if (den !== 1) formas.push(`${num * 2}/${den * 2}`.replace('-', '−'));
  let d = den; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
  if (d === 1) { const dec = String(num / den); formas.push(dec.replace('.', ','), dec); }
  return formas;
}
const enTexto = (donde, textos, buscado, que) => { for (const [id, t] of Object.entries(textos)) if (!t.explicacion.replace(/\s/g, '').includes(String(buscado).replace(/\s/g, ''))) falla(donde, `el «No lo sé» no dice ${que} (${id})`, `${buscado} | ${t.explicacion.slice(-250)}`); };

// --- Ecuaciones de primer grado ---------------------------------------------------------------------------------------
async function ecuaciones() {
  const L = await import('../../../practicas/2e-ecuaciones/logica.js');
  const lineal = ej => (it, textos) => {
    const donde = `2e-ecuaciones ej. ${ej}`;
    const g = ecuacion(it.eq);
    const q = cuadratica(g);
    if (!q.ok) return falla(donde, 'la ecuación no es de grado ≤ 2 (evaluador propio)', it.eq);
    if (!casi(q.a, 0)) falla(donde, 'la x² no se anula', it.eq);
    const r = resolver(0, q.b, q.c);
    if (ej === 3) {
      if (r.tipo !== L.correcta3(it)) falla(donde, 'el tipo no es el del evaluador propio', `${it.eq}: ${r.tipo} ≠ ${L.correcta3(it)}`);
      if (L.error3(it, r.tipo) !== null) falla(donde, 'la buena no se da por buena', it.eq);
      for (const otra of L.OPCIONES3.filter(o => o !== r.tipo)) if (L.error3(it, otra) === null) falla(donde, 'una opción falsa se da por buena', `${it.eq}: ${otra}`);
      return;
    }
    if (r.tipo !== 'una') return falla(donde, 'no tiene una sola solución (evaluador propio)', it.eq);
    const s = L.solucionDe(it);
    if (!casi(val(s), r.xs[0])) return falla(donde, 'la solución no es la del evaluador propio', `${it.eq}: ${textoFr(s)} ≠ ${r.xs[0]}`);
    if (Math.abs(val(s)) > 20 || s.den > 6) falla(donde, 'solución fuera de cota', `${it.eq}: ${textoFr(s)}`);
    for (const forma of formasDe(s)) {
      const lei = L.leerSolucion(forma);
      if (!lei.ok) falla(donde, 'una forma equivalente de la buena no se lee', `${it.eq}: «${forma}»`);
      else if (L.errorNumerico(it, lei.valor) !== null) falla(donde, 'una forma equivalente de la buena se da por mala', `${it.eq}: «${forma}»`);
    }
    for (const e of L.errores(it)) {
      const v = e.valor.soluciones[0];
      if (casi(val(v), r.xs[0])) falla(donde, 'un error con nombre da la solución buena', `${it.eq}: ${e.id}`);
      if (L.errorNumerico(it, v) !== e.id) falla(donde, 'un error con nombre no se reconoce', `${it.eq}: ${e.id}`);
      if (!L.nombreError(e.id)?.es || !L.nombreError(e.id)?.en) falla(donde, 'error sin nombre en los dos idiomas', e.id);
    }
    enTexto(donde, textos, `x = ${textoFr(s)}`, 'la solución');
  };
  return { 1: lineal(1), 2: lineal(2), 3: lineal(3), 4: lineal(4) };
}

// --- Segundo grado ----------------------------------------------------------------------------------------------------
async function segundoGrado() {
  const L = await import('../../../practicas/2e-segundo-grado/logica.js');
  const sol = ej => it => {
    const donde = `2e-segundo-grado ej. ${ej}`;
    const q = cuadratica(ecuacion(it.eq));
    if (!q.ok || casi(q.a, 0)) return falla(donde, 'no es de segundo grado (evaluador propio)', it.eq);
    if (ej === 1) {
      const [a, b, c] = L.coeficientesDe(it).map(val);
      // a, b, c con todo pasado a un miembro: proporcionales a los del evaluador con factor ±1.
      const k = a / q.a;
      if (!(casi(Math.abs(k), 1) && casi(b, k * q.b) && casi(c, k * q.c))) falla(donde, 'a, b y c no son los del evaluador propio', `${it.eq}: ${a}, ${b}, ${c}`);
      const terna = [a, b, c].map(v => fraccion(Math.round(v), 1));
      if (L.error1(it, terna) !== null) falla(donde, 'la terna buena no se da por buena', it.eq);
      const opuesta = [a, b, c].map(v => fraccion(-Math.round(v) || 0, 1));
      if (L.error1(it, opuesta) !== null) falla(donde, 'la terna con todo al otro miembro no se da por buena', it.eq);
      for (const e of L.errores(it)) if (e.terna && [1, -1].some(s => e.terna.every((v, i) => casi(val(v), s * [a, b, c][i])))) falla(donde, 'un error con nombre es la terna buena', `${it.eq}: ${e.id}`);
      return;
    }
    const r = resolver(q.a, q.b, q.c);
    const xs = L.solucionesDe(it).map(val);
    if (!mismasXs(xs, r.xs)) return falla(donde, 'las soluciones no son las del evaluador propio', `${it.eq}: ${xs} ≠ ${r.xs}`);
    if (ej === 2 && it.tipo && ((it.tipo === 'ninguna') !== (r.tipo === 'ninguna'))) falla(donde, 'el tipo del ítem no es el del evaluador', it.eq);
    if (ej === 3 && !casi(q.c, 0)) falla(donde, 'el ej. 3 no es ax² + bx = 0', it.eq);
    if (ej === 2 && !casi(q.b, 0)) falla(donde, 'el ej. 2 no es ax² + c = 0', it.eq);
    const buenas = L.solucionesDe(it);
    if (L.errorSoluciones(it, buenas) !== null) falla(donde, 'las soluciones buenas no se dan por buenas', it.eq);
    if (buenas.length === 2 && L.errorSoluciones(it, [buenas[1], buenas[0]]) !== null) falla(donde, 'en otro orden no se dan por buenas', it.eq);
    if (buenas.length === 1 && L.errorSoluciones(it, [buenas[0], buenas[0]]) !== null) falla(donde, 'la doble escrita dos veces no vale', it.eq);
    for (const e of L.errores(it)) {
      const v = e.valor?.soluciones?.map(val) ?? [];
      if (e.valor && mismasXs(v, r.xs) && (e.valor.tipo === r.tipo || (r.tipo !== 'ninguna' && v.length))) falla(donde, 'un error con nombre da las soluciones buenas', `${it.eq}: ${e.id}`);
    }
  };
  return { 1: sol(1), 2: sol(2), 3: sol(3), 4: sol(4) };
}

async function segundoGradoProblemas() {
  const L = await import('../../../practicas/2e-segundo-grado-problemas/logica.js');
  return {
    1(it) {
      const donde = '2e-segundo-grado-problemas ej. 1';
      const q = cuadratica(ecuacion(it.eq));
      if (!q.ok || casi(q.a, 0)) return falla(donde, 'no es de segundo grado', it.eq);
      const n = resolver(q.a, q.b, q.c).tipo === 'dos' ? 2 : resolver(q.a, q.b, q.c).tipo === 'una' ? 1 : 0;
      if (n !== L.cuantasDe(it)) falla(donde, 'el número de soluciones no es el del evaluador propio', `${it.eq}: ${n} ≠ ${L.cuantasDe(it)}`);
      if (L.error1(it, n) !== null) falla(donde, 'la buena no se da por buena', it.eq);
      for (const m of [0, 1, 2].filter(m => m !== n)) if (L.error1(it, m) === null) falla(donde, 'una falsa se da por buena', it.eq);
    },
    2(it) {
      const donde = '2e-segundo-grado-problemas ej. 2';
      const q = cuadratica(ecuacion(it.eq));
      if (!q.ok || casi(q.a, 0)) return falla(donde, 'no es de segundo grado', it.eq);
      const r = resolver(q.a, q.b, q.c);
      const buenas = L.solucionesDe(it);
      if (!mismasXs(buenas.map(val), r.xs)) return falla(donde, 'las soluciones no son las del evaluador propio', it.eq);
      if (L.error2(it, buenas) !== null) falla(donde, 'las buenas no se dan por buenas', it.eq);
      if (buenas.length === 2 && L.error2(it, [buenas[1], buenas[0]]) !== null) falla(donde, 'en otro orden no se dan por buenas', it.eq);
      for (const e of L.errores2(it)) if (mismasXs((e.valor.soluciones ?? []).map(val), r.xs)) falla(donde, 'un error con nombre da las buenas', `${it.eq}: ${e.id}`);
    },
    3(it, textos) {
      const donde = '2e-segundo-grado-problemas ej. 3';
      const pl = L.planteamiento(it);
      const q = cuadratica(ecuacion(pl));
      const r = resolver(q.a, q.b, q.c);
      const s = L.solucionDe(it);
      if (!s || !r.xs.some(x => casi(x, val(s)))) return falla(donde, 'la solución no resuelve el planteamiento', `${pl}: ${s && textoFr(s)}`);
      if (r.xs.filter(x => x > 0).length !== 1) falla(donde, 'no hay exactamente una solución positiva', `${pl}: ${r.xs}`);
      if (L.error3(it, s) !== null) falla(donde, 'la buena no se da por buena', pl);
      for (const e of L.errores3(it)) if (casi(val(e.valor), val(s))) falla(donde, 'un error con nombre da la buena', `${pl}: ${e.id}`);
      const C = L.CONTEXTOS[it.ctx];
      if (!C?.sol || val(s) < C.sol[0] || val(s) > C.sol[1]) falla(donde, 'solución fuera de la cota del contexto', `${it.ctx}: ${textoFr(s)}`);
      enTexto(donde, textos, textoFr(s), 'la solución');
    },
  };
}

// --- Caza el error (ALG) ----------------------------------------------------------------------------------------------
async function erroresAlg() {
  const L = await import('../../../practicas/2e-errores-alg/logica.js');
  const unaBuena = (donde, it, esBuena) => {
    const buenas = it.opciones.filter(esBuena);
    if (buenas.length !== 1) falla(donde, `${buenas.length} opciones buenas por valor`, JSON.stringify(it).slice(0, 300));
    const marcada = it.opciones[it.correcta ?? it.opciones.findIndex(o => o.error === null)];
    if (!esBuena(marcada)) falla(donde, 'la marcada como buena no lo es', JSON.stringify(it).slice(0, 300));
    if (L.errorDe(it, it.opciones.indexOf(marcada)) !== null) falla(donde, 'la buena no se da por buena', JSON.stringify(it).slice(0, 200));
    it.opciones.forEach((o, k) => { if (o !== marcada && L.errorDe(it, k) === null) falla(donde, 'una falsa se da por buena', JSON.stringify(it).slice(0, 200)); });
  };
  return {
    2(it) {
      const g = ecuacion(it.eq); const q = cuadratica(g); const x = -q.c / q.b;
      unaBuena('2e-errores-alg ej. 2', it, o => casi(val(o.valor), x));
    },
    3(it) {
      const g = ecuacion(it.eq); const q = cuadratica(g); const x = -q.c / q.b;
      unaBuena('2e-errores-alg ej. 3', it, o => casi(val(o.valor), x));
    },
    4(it) {
      const q = cuadratica(ecuacion(it.eq)); const r = resolver(q.a, q.b, q.c);
      unaBuena('2e-errores-alg ej. 4', it, o => mismasXs(o.valor.map(val), r.xs));
    },
  };
}

// --- Problemas con ecuaciones ----------------------------------------------------------------------------------------
/** Dos ecuaciones lineales en x son la misma (una es la otra multiplicada por un número). */
function equivalentes(t1, t2) {
  const p = cuadratica(ecuacion(t1)), q = cuadratica(ecuacion(t2));
  if (!p.ok || !q.ok) return false;
  const k = casi(q.b, 0) ? (casi(q.c, 0) ? 1 : p.c / q.c) : p.b / q.b;
  return casi(p.a, k * q.a) && casi(p.b, k * q.b) && casi(p.c, k * q.c);
}
async function problemasEcuaciones() {
  const L = await import('../../../practicas/2e-problemas-ecuaciones/logica.js');
  const donde = ej => `2e-problemas-ecuaciones ej. ${ej}`;
  return {
    1(it, textos) {
      const { buena } = L.ecuaciones(L.PLANTILLAS[it.pl].familia, it.p);
      const q = cuadratica(ecuacion(buena.t));
      const x = -q.c / q.b;
      if (!casi(x, L.respuesta1(it).n)) falla(donde(1), 'la solución no es la del evaluador propio', `${buena.t}: ${L.respuesta1(it).n}`);
      if (!Number.isInteger(Math.round(x * 1e6) / 1e6) || x <= 0) falla(donde(1), 'solución no entera o no positiva', buena.t);
      if (it.modo === 'ecuacion') {
        const ops = L.opciones1(it);
        const buenas = ops.filter(o => equivalentes(o.eq.t, buena.t));
        if (buenas.length !== 1) falla(donde(1), `${buenas.length} ecuaciones equivalentes a la buena entre las opciones`, ops.map(o => o.eq.t).join(' | '));
        if (new Set(ops.map(o => o.eq.t)).size !== ops.length) falla(donde(1), 'opciones repetidas', ops.map(o => o.eq.t).join(' | '));
      }
      void textos;
    },
    4(it) {
      const meta = L.ecuacion4(it.dada).t;
      // «La misma ecuación» es la misma escrita igual (dos lineales con la misma solución son siempre equivalentes: eso no cuenta).
      const buenas = it.opciones.filter(o => L.ecuacion4(o).t.replace(/\s/g, '') === meta.replace(/\s/g, ''));
      if (buenas.length !== 1 || !buenas[0].correcta) falla(donde(4), `${buenas.length} opciones con la misma ecuación`, `${meta} · ${it.opciones.map(o => L.ecuacion4(o).t).join(' | ')}`);
      const mismaSol = it.opciones.filter(o => !o.correcta && equivalentes(L.ecuacion4(o).t, meta)).length;
      if (mismaSol) OBSERVA.set('ej4-distractor-misma-solucion', (OBSERVA.get('ej4-distractor-misma-solucion') ?? 0) + 1);
      if (it.opciones.filter(o => o.correcta).length !== 1) falla(donde(4), 'no hay una sola marcada como buena', JSON.stringify(it.opciones));
      if (it.opciones.some(o => o.correcta && o.pl === it.dada.pl)) falla(donde(4), 'la buena es el mismo contexto que el enunciado', it.dada.pl);
    },
  };
}

/** Lo que no es fallo pero se cuenta para la ENTREGA. */
export const OBSERVA = new Map();

export const PROPIAS = {
  '2e-problemas-ecuaciones': problemasEcuaciones,
  '2e-ecuaciones': ecuaciones,
  '2e-segundo-grado': segundoGrado,
  '2e-segundo-grado-problemas': segundoGradoProblemas,
  '2e-errores-alg': erroresAlg,
};
void plano;
