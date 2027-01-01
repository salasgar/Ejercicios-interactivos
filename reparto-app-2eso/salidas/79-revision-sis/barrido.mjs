// Tarea 79 (P2E): barrido de las seis prácticas del tema SIS con su declaración real (`declaracionDe`), 20 000 ítems por
// ejercicio, semillas fijas. Comprueba por un segundo camino propio (las ecuaciones se leen con un evaluador aparte, no con
// `polinomios.js`): la respuesta, que haya una sola opción buena (por valor), las cotas de realismo, la variedad y los textos
// (enunciado, opciones, «No lo sé» y el feedback de cada fallo con nombre) en los dos idiomas.
//
//   node reparto-app-2eso/salidas/79-revision-sis/barrido.mjs [N]     (desde la raíz del repositorio; N = 20000 por defecto)

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
import * as DI from '../../../practicas/2e-dos-incognitas/logica.js';
import * as DIT from '../../../practicas/2e-dos-incognitas/textos.js';
import * as ME from '../../../practicas/2e-metodos-sistemas/logica.js';
import * as MET from '../../../practicas/2e-metodos-sistemas/textos.js';
import * as SG from '../../../practicas/2e-sistema-grafico/logica.js';
import * as SGT from '../../../practicas/2e-sistema-grafico/textos.js';
import * as PS from '../../../practicas/2e-problemas-sistemas/logica.js';
import * as PST from '../../../practicas/2e-problemas-sistemas/textos.js';
import * as LE from '../../../practicas/2e-leelo-sis/logica.js';
import * as LET from '../../../practicas/2e-leelo-sis/textos.js';
import * as ER from '../../../practicas/2e-errores-sis/logica.js';
import * as ERT from '../../../practicas/2e-errores-sis/textos.js';
import { errorValido } from '../../../practicas/_comun/registro.js';

const N = Number(process.argv[2] ?? 20000);
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| | /g, ' ').replace(/\s+/g, ' ').trim();

// --- Fallos -----------------------------------------------------------------------------------------------------------
const fallos = new Map();
const muestras = new Map();
function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, detalle);
}

// --- Evaluador propio de ecuaciones en texto ---------------------------------------------------------------------------
/** «2(x − 3) + y/2 = 4» → f(x, y) = izq − der, con multiplicación implícita. Solo para este script (texto generado). */
function aJs(t) {
  let s = String(t).replace(/−/g, '-').replace(/·/g, '*').replace(/ : /g, ' / ').replace(/\s+/g, '');
  s = s.replace(/(\d|\))(?=[xy(])/g, '$1*').replace(/([xy])(?=[(\d])/g, '$1*').replace(/\)(?=\d)/g, ')*');
  return s;
}
function funcionEc(texto) {
  const [i, d] = String(texto).split('=');
  if (d === undefined) throw new Error(`sin igual: ${texto}`);
  // eslint-disable-next-line no-new-func
  return new Function('x', 'y', `return (${aJs(i)}) - (${aJs(d)});`);
}
const casi = (a, b) => Math.abs(a - b) < 1e-9;
/** Coeficientes a x + b y = c leídos del evaluador (la ecuación es lineal). */
function coefs(texto) {
  const f = funcionEc(texto);
  const k = f(0, 0);
  return { a: f(1, 0) - k, b: f(0, 1) - k, c: -k };
}
function resolver2(t1, t2) {
  const p = coefs(t1), q = coefs(t2);
  const det = p.a * q.b - q.a * p.b;
  if (Math.abs(det) < 1e-12) {
    const compatibles = Math.abs(p.a * q.c - q.a * p.c) < 1e-9 && Math.abs(p.b * q.c - q.b * p.c) < 1e-9;
    return { tipo: compatibles ? 'infinitas' : 'ninguna' };
  }
  return { tipo: 'una', x: (p.c * q.b - q.c * p.b) / det, y: (p.a * q.c - q.a * p.c) / det };
}
const cumpleEc = (texto, x, y) => casi(funcionEc(texto)(x, y), 0);
const val = f => (typeof f === 'number' ? f : f.num / f.den);

// --- Textos ------------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{/;
const LETRAS_ES = /[áéíóúñ¿¡]/i;
function revisarTexto(donde, texto, idioma, { mezcla = false } = {}) {
  const p = plano(texto);
  if (RESTOS.test(p)) falla(donde, `resto en el texto (${idioma})`, p.slice(0, 300));
  if (/ {2,}/.test(String(texto).replace(/<[^>]+>/g, ''))) { /* los espacios del HTML no se ven: solo se mira el texto plano */ }
  if (/\s[,.;:]\s/.test(p.replace(/ : /g, ' ÷ ').replace(/\d :/g, ''))) falla(donde, `signo suelto (${idioma})`, p.slice(0, 300));
  if (idioma === 'en') {
    if (/\d,\d/.test(p)) falla(donde, 'coma decimal en inglés', p.slice(0, 300));
    if (!mezcla && LETRAS_ES.test(p)) falla(donde, 'letras del español en un texto inglés', p.slice(0, 300));
    if (/(^|[^\d]) : /.test(p) && !mezcla) falla(donde, '«:» como división en inglés (se usa ÷)', p.slice(0, 300));
  } else {
    if (/\d\.\d/.test(p)) falla(donde, 'punto decimal en español', p.slice(0, 300));
    if (/÷/.test(p) && !mezcla) falla(donde, '÷ en español', p.slice(0, 300));
  }
  if (/\d\s?\*\s?\d/.test(p)) falla(donde, 'asterisco como producto', p.slice(0, 300));
  if (/--|\+ -|- -/.test(p)) falla(donde, `guion como signo menos (${idioma})`, p.slice(0, 300));
  if (/\+ −|− −/.test(p)) falla(donde, `dos signos seguidos (${idioma})`, p.slice(0, 300));
  if (/\b1x\b|\b1y\b|\+ 0x|\+ 0y|\b0x\b|\b0y\b/.test(p)) falla(donde, `coeficiente 1 o 0 escrito (${idioma})`, p.slice(0, 300));
  if (/\d(\d{3}){1,}\b/.test(p) && /\d{5,}/.test(p)) falla(donde, `cinco cifras sin espacio (${idioma})`, p.slice(0, 300));
  return p;
}

// --- Variedad ----------------------------------------------------------------------------------------------------------
function variedad(donde, claves) {
  const veces = new Map();
  let seguidos = 0;
  claves.forEach((k, i) => { veces.set(k, (veces.get(k) ?? 0) + 1); if (i && k === claves[i - 1]) seguidos++; });
  const max = Math.max(...veces.values());
  const primeros = new Map();
  for (const k of claves.slice(0, 3000)) primeros.set(k, (primeros.get(k) ?? 0) + 1);
  const max3000 = Math.max(...primeros.values());
  if (max3000 / Math.min(3000, claves.length) > 0.1) falla(donde, 'un ítem pasa del 10 % de 3000', `${max3000}`);
  return { distintos: veces.size, max: max / claves.length, max3000: max3000 / Math.min(3000, claves.length), seguidos };
}

// --- Comprobaciones por práctica y ejercicio ----------------------------------------------------------------------------
const textoFin = (exp, sol, donde, idioma) => { if (!plano(exp).replace(/\s/g, '').includes(String(sol).replace(/\s/g, ''))) falla(donde, `la explicación no acaba con la solución (${idioma})`, `${sol} | ${plano(exp).slice(-200)}`); };
const fracTexto = f => { const v = typeof f === 'number' ? { num: f, den: 1 } : f; const n = `${v.num < 0 ? '−' : ''}${Math.abs(v.num)}`; return v.den === 1 ? n : `${n}/${v.den}`; };

const ESPECIFICAS = {
  '2e-dos-incognitas': {
    1(it, donde) {
      // a x + b y = c con el valor dado: el otro, por el evaluador propio.
      const f = funcionEc(it.eq);
      const { a, b, c } = coefs(it.eq);
      const sol = it.dada === 'x' ? (c - a * it.valor) / b : (c - b * it.valor) / a;
      const buena = DI.solucion1(it);
      if (!casi(sol, val(buena))) falla(donde, 'solución distinta del evaluador', it.eq);
      if (!Number.isInteger(sol)) falla(donde, 'solución no entera', it.eq);
      const [x, y] = it.dada === 'x' ? [it.valor, sol] : [sol, it.valor];
      if (!casi(f(x, y), 0)) falla(donde, 'el par no cumple', it.eq);
      if (Math.abs(a) > 9 || Math.abs(b) > 9 || Math.abs(c) > 80 || Math.abs(sol) > 12) falla(donde, 'cota', it.eq);
      for (const e of DI.errores1(it)) {
        if (casi(val(e.valor), sol)) falla(donde, 'error con nombre igual a la buena', `${it.eq} ${e.id}`);
        if (DI.error1(it, e.valor) !== e.id) falla(donde, 'el error no se reconoce', `${it.eq} ${e.id}`);
      }
      if (DI.error1(it, buena) !== null) falla(donde, 'la buena no se acepta', it.eq);
      // formas equivalentes que puede teclear el alumno
      for (const t of [String(sol), `${sol}/1`, `${it.otra} = ${sol}`, String(sol).replace('-', '−'), `${2 * sol}/2`]) {
        const r = DI.leerValor(t);
        if (!r.ok || DI.error1(it, r.valor) !== null) falla(donde, 'forma equivalente no aceptada', `${t} en ${it.eq}`);
      }
      return { sol: `${it.otra} = ${fracTexto(buena)}` };
    },
    2(it, donde) {
      const r = resolver2(...it.eqs);
      if (r.tipo !== 'una') falla(donde, 'el sistema no tiene una solución', it.eqs.join(' & '));
      const buenas = it.opciones.filter(o => it.eqs.every(e => cumpleEc(e, o.x, o.y)));
      if (buenas.length !== 1) falla(donde, `${buenas.length} opciones cumplen el sistema`, JSON.stringify(it));
      if (!it.eqs.every(e => cumpleEc(e, it.opciones[it.correcta].x, it.opciones[it.correcta].y))) falla(donde, 'la marcada no es la buena', JSON.stringify(it));
      const claves = new Set(it.opciones.map(o => `${o.x},${o.y}`));
      if (claves.size !== 4) falla(donde, 'opciones repetidas', JSON.stringify(it.opciones));
      for (const o of it.opciones) {
        if (o.error === 'solo-la-primera' && !(cumpleEc(it.eqs[0], o.x, o.y) && !cumpleEc(it.eqs[1], o.x, o.y))) falla(donde, 'solo-la-primera mal', JSON.stringify(it));
        if (o.error === 'solo-la-segunda' && !(cumpleEc(it.eqs[1], o.x, o.y) && !cumpleEc(it.eqs[0], o.x, o.y))) falla(donde, 'solo-la-segunda mal', JSON.stringify(it));
        if (Math.abs(o.x) > 12 || Math.abs(o.y) > 12) falla(donde, 'par fuera de ±12', JSON.stringify(o));
      }
      for (const e of it.eqs) { const k = coefs(e); if ([k.a, k.b].some(v => Math.abs(v) > 9) || Math.abs(k.c) > 80) falla(donde, 'cota', e); }
      return { sol: DI.textoPar(it.opciones[it.correcta]) };
    },
    3(it, donde) {
      const { a, b, c } = coefs(it.eq);
      const [ct, co] = it.letra === 'x' ? [a, b] : [b, a];
      // buena: letra = (c − co·otra)/ct; se comprueba por valores
      const sol = DI.solucion3(it);
      const O = it.letra === 'x' ? 'y' : 'x';
      for (const v of [-3, 0, 2, 7]) {
        const esperado = (c - co * v) / ct;
        const dado = val(sol.evaluar({ [O]: v }));
        if (!casi(esperado, dado)) falla(donde, 'despeje mal', `${it.eq} ${it.letra}`);
      }
      // formas equivalentes tecleadas
      const g = (p, q) => { let x = Math.abs(p), y = Math.abs(q); while (y) [x, y] = [y, x % y]; return x || 1; };
      const fr = (p, q) => { if (q < 0) { p = -p; q = -q; } const k = g(p, q); p /= k; q /= k; return q === 1 ? `${p}` : `${p}/${q}`; };
      const m0 = fr(-co, ct), n = fr(c, ct);
      const m = m0.includes('/') ? `(${m0})` : m0;
      const mas = (t1, t2) => (t2.startsWith('-') ? `${t1} - ${t2.slice(1)}` : `${t1} + ${t2}`);
      const formas = [
        `(${c} - ${co}${O})/${ct}`.replace(/--/g, '+').replace(/\+-/g, '-').replace(/- -/g, '+ '),
        mas(n, `${m}${O}`),
        mas(`${m}${O}`, n),
        mas(`${m}*${O}`, n),
        mas(`${m}·${O}`, n),
        `${it.letra} = ${mas(`${m}${O}`, n)}`,
      ];
      for (const t of formas) {
        const r = DI.leerDespeje(t, it);
        if (!r.ok) { falla(donde, 'forma equivalente no se lee', `«${t}» en ${it.eq} (despejar ${it.letra})`); continue; }
        if (DI.error3(it, r.valor) !== null) falla(donde, 'forma equivalente leída pero dada por mala', `«${t}» en ${it.eq}`);
      }
      for (const e of DI.errores3(it)) if (e.valor.equals(sol)) falla(donde, 'error igual a la buena', it.eq);
      return { sol: `${it.letra} = ${DI.textoSolucion3(it)}` };
    },
  },
  '2e-metodos-sistemas': Object.fromEntries([1, 2, 3, 4, 5].map(ej => [ej, (it, donde) => {
    const r = resolver2(it.e1, it.e2);
    if (r.tipo !== 'una') { falla(donde, 'sin solución única', `${it.e1} & ${it.e2}`); return {}; }
    for (const e of [it.e1, it.e2]) {
      const k = coefs(e);
      if ([k.a, k.b, k.c].some(v => Math.abs(v) > 80)) falla(donde, 'número grande', e);
    }
    if (Math.abs(r.x) > 7 + 1e-9 || Math.abs(r.y) > 7 + 1e-9) falla(donde, 'solución fuera de ±7', `${it.e1} & ${it.e2}`);
    if (ej === 4) {
      const desp = t => (/^([xy]) = /.exec(t)?.[1] ?? null);
      const [d1, d2] = [desp(it.e1), desp(it.e2)];
      let mio;
      if (d1 && d2) mio = d1 === d2 ? 'igualacion' : null;
      else if (d1 || d2) mio = 'sustitucion';
      else {
        const p = coefs(it.e1), q = coefs(it.e2);
        const unos = [p.a, p.b, q.a, q.b].some(v => Math.abs(v) === 1);
        mio = !unos && (Math.abs(p.a) === Math.abs(q.a) || Math.abs(p.b) === Math.abs(q.b)) ? 'reduccion' : null;
      }
      if (mio !== ME.correcta4(it)) falla(donde, 'método distinto del mío', `${it.e1} & ${it.e2}: ${mio} / ${ME.correcta4(it)}`);
      // ¿hay un coeficiente ±1 en la ecuación general de un sistema de sustitución? (también se podría igualar)
      return { sol: ME.NOMBRES_METODO[ME.correcta4(it)].es };
    }
    const s = ME.solucionDe(it);
    if (!casi(val(s.x), r.x) || !casi(val(s.y), r.y)) falla(donde, 'solución distinta del evaluador', `${it.e1} & ${it.e2}`);
    for (const e of ME.errores(it)) {
      if (casi(val(e.valor.x), r.x) && casi(val(e.valor.y), r.y)) falla(donde, 'error igual a la buena', e.id);
      if (ME.errorPar(it, e.valor) !== e.id) falla(donde, 'error no reconocido', e.id);
    }
    if (ME.errorPar(it, s) !== null) falla(donde, 'la buena no se acepta', `${it.e1} & ${it.e2}`);
    if (ej === 1 && !/^[xy] = /.test(it.e1) && !/^[xy] = /.test(it.e2)) falla(donde, 'sustitución sin letra despejada', `${it.e1} & ${it.e2}`);
    if (ej === 2 && !(/^([xy]) = /.exec(it.e1)?.[1] && /^([xy]) = /.exec(it.e1)?.[1] === /^([xy]) = /.exec(it.e2)?.[1])) falla(donde, 'igualación sin la misma letra despejada', `${it.e1} & ${it.e2}`);
    if (ej === 5 && !/[(/]/.test(it.e1 + it.e2)) falla(donde, 'prepara antes sin paréntesis ni denominadores', `${it.e1} & ${it.e2}`);
    if (ej === 5 && /\/\d/.test(it.e1 + it.e2) && [...(it.e1 + it.e2).matchAll(/\/(\d+)/g)].some(m => Number(m[1]) > 5)) falla(donde, 'denominador > 5', `${it.e1} & ${it.e2}`);
    for (const t of [`${Math.round(r.x)}`, `${Math.round(r.x)}`.replace('-', '−')]) { const v = ME.leerValor(t, 'x'); if (!v.ok || !casi(val(v.valor), r.x)) falla(donde, 'no lee el número', t); }
    return { sol: `x = ${fracTexto(s.x)}` };
  }])),
  '2e-sistema-grafico': {
    1(it, donde) {
      const eq = SG.ecuacionTexto(it.a, it.b, it.c);
      const k = coefs(eq);
      if (!casi(k.a, it.a) || !casi(k.b, it.b) || !casi(k.c, it.c)) falla(donde, 'texto de la ecuación distinto de los datos', eq);
      if (Math.abs(it.a) > 5 || Math.abs(it.b) > 5 || Math.abs(it.c) > 40) falla(donde, 'cota', eq);
      if (it.variante === 'recta') {
        const pts = [];
        for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (cumpleEc(eq, x, y)) pts.push([x, y]);
        if (pts.length < 3) falla(donde, 'menos de 3 puntos enteros en el plano', eq);
        if (SG.error1Recta(it, [pts[0], pts[1]]) !== null) falla(donde, 'dos puntos buenos no se aceptan', eq);
        if (SG.error1Recta(it, [pts[0], pts[0]]) === null) falla(donde, 'el mismo punto dos veces se acepta', eq);
        const [p, q] = SG.puntosDeLaExplicacion(it);
        if (!cumpleEc(eq, ...p) || !cumpleEc(eq, ...q)) falla(donde, 'la explicación da puntos fuera', eq);
        return { sol: '' };
      }
      const ys = SG.valoresTabla(it);
      it.xs.forEach((x, i) => { if (!cumpleEc(eq, x, ys[i])) falla(donde, 'la tabla no cumple la ecuación', eq); if (Math.abs(ys[i]) > 12) falla(donde, 'valor de la tabla > 12', eq); });
      const sol = (it.c - it.a * it.xs[it.hueco]) / it.b;
      if (sol !== it.solucion) falla(donde, 'hueco mal', eq);
      for (const e of SG.errores1Tabla(it)) if (e.valor === sol) falla(donde, 'error igual a la buena', eq);
      return { sol: `y = ${fracTexto(sol)}` };
    },
    2(it, donde) {
      const [x0, y0] = it.corte;
      const e1 = `y = ${it.m1}x + ${it.n1}`, e2 = `y = ${it.m2}x + ${it.n2}`;
      const r = resolver2(e1, e2);
      if (r.tipo !== 'una' || !casi(r.x, x0) || !casi(r.y, y0)) falla(donde, 'corte distinto', JSON.stringify(it));
      if (Math.abs(x0) > 5 || Math.abs(y0) > 5) falla(donde, 'corte fuera de ±5', JSON.stringify(it));
      if (SG.error2(it, [x0, y0]) !== null) falla(donde, 'la buena no se acepta', JSON.stringify(it));
      // texto de las rectas (lo que ve el alumno) = los datos
      const [t1, t2] = SG.rectasTexto(it);
      if (!cumpleEc(t1, x0, y0) || !cumpleEc(t2, x0, y0) || !casi(coefs(t1).a, -it.m1) && !casi(coefs(t1).a, it.m1)) falla(donde, 'texto de la recta distinto', `${t1} | ${t2}`);
      // ¿algún otro cruce de la cuadrícula está en las dos? (no puede: secantes)
      return { sol: `(${fracTexto(x0)}, ${fracTexto(y0)})` };
    },
    3(it, donde) {
      let mio;
      if (it.variante === 'grafica') {
        mio = it.m1 !== it.m2 ? 'una' : it.n1 === it.n2 ? 'infinitas' : 'ninguna';
        if (mio === 'una') { const x = (it.n2 - it.n1) / (it.m1 - it.m2), y = it.m1 * x + it.n1; if (Math.abs(x) > 5 || Math.abs(y) > 5) falla(donde, 'corte no visible', JSON.stringify(it)); }
        if (mio === 'ninguna' && Math.abs(it.n1 - it.n2) < 2) falla(donde, 'paralelas demasiado juntas', JSON.stringify(it));
      } else {
        const [t1, t2] = SG.sistemaTexto3(it);
        mio = resolver2(t1, t2).tipo;
        // lo que queda al restar k veces la 1.ª a la 2.ª
        const p = coefs(t1), q = coefs(t2);
        const ra = q.a - it.k * p.a, rb = q.b - it.k * p.b, rc = q.c - it.k * p.c;
        if (!casi(ra, 0) || !casi(rb, it.resto.y) || !casi(rc, it.resto.r)) falla(donde, 'el resto del enunciado no es el de la resta', `${t1} & ${t2} k=${it.k}`);
        for (const t of [t1, t2]) { const k = coefs(t); if ([k.a, k.b, k.c].some(v => Math.abs(v) > 40)) falla(donde, 'cota', t); }
      }
      if (mio !== it.tipo) falla(donde, 'tipo distinto del mío', JSON.stringify(it));
      return { sol: SGT.TIPOS[it.tipo].frase.es };
    },
  },
  '2e-problemas-sistemas': {
    1(it, donde) { return comunProblema(it, donde, 1); },
    2(it, donde) { return comunProblema(it, donde, 2); },
    3(it, donde) { return comunProblema(it, donde, 3); },
  },
  '2e-leelo-sis': Object.fromEntries([1, 2, 3, 4].map(ej => [ej, (it, donde) => {
    const textos = it.opciones.map(o => o.texto ?? JSON.stringify(o));
    if (new Set(textos).size !== textos.length) falla(donde, 'opciones repetidas', textos.join(' | '));
    if (it.opciones.filter(o => o.error === null).length !== 1) falla(donde, 'no hay exactamente una buena', textos.join(' | '));
    if (LE.correctaDe(it) !== it.opciones.findIndex(o => o.error === null)) falla(donde, 'correcta mal marcada', textos.join(' | '));
    return { sol: null };
  }])),
  '2e-errores-sis': {
    1(it, donde) {
      const { a, b, c } = it;
      const bien = it.opciones.filter(o => { const v = ER.valorDespeje(o); return despejeIgual(v, -a, b, c, b); });
      if (bien.length !== 1 || it.opciones[it.correcta].error !== null) falla(donde, `${bien.length} opciones valen`, JSON.stringify(it));
      return { sol: null };
    },
    2(it, donde) {
      const x0 = it.x0;
      // la buena: una ecuación en x sola, con la y eliminada, equivalente a lo que da sumar o restar; todas las opciones en x
      const bien = it.opciones.filter(o => o.A !== 0 && casi(o.C / o.A, x0) && (o.A === it.a1 + it.s * it.a2 || o.A === -(it.a1 + it.s * it.a2)));
      if (bien.length !== 1 || it.opciones[it.correcta].error !== null) falla(donde, `${bien.length} opciones valen`, JSON.stringify(it));
      const equivalentes = it.opciones.filter(o => o.A !== 0 && casi(o.C / o.A, x0));
      if (equivalentes.length !== 1) falla(donde, 'un distractor da la misma x', JSON.stringify(it));
      if (it.b1 !== -it.s * it.b2 && it.b2 !== -it.s * it.b1) falla(donde, 'la y no se elimina', JSON.stringify(it));
      return { sol: null };
    },
    3(it, donde) {
      const S = ER.sistemaDe(it);
      const bien = it.opciones.filter(o => S.every(([a, b, c]) => a * o.x + b * o.y === c));
      if (bien.length !== 1 || it.opciones[it.correcta].error !== null) falla(donde, `${bien.length} opciones valen`, JSON.stringify(it));
      return { sol: null };
    },
    4(it, donde) { return comunProblema(it, donde, 1); },
  },
};

/** y = k x + m (valores «n/d») contra y = (p x + q)/d. */
function despejeIgual(v, p, d, q) {
  const f = s => { const [n, dd] = s.split('/').map(Number); return n / dd; };
  return casi(f(v.k), p / d) && casi(f(v.m), q / d);
}

const RANGOS = {
  'numeros-suma-dif': d => d.eqs[0][2] <= 100 && d.eqs[1][2] <= 100,
  'numeros-multiplo': d => d.eqs[0][2] <= 150,
  'edades-dif': d => (d.modo !== 'valida' || (d.x0 <= 58 && d.y0 >= 3 && d.y0 <= 17 && d.x0 - d.y0 >= 20 && d.x0 - d.y0 <= 45)),
  'edades-multiplo': d => d.x0 <= 58 && d.x0 - d.y0 >= 20 && d.x0 - d.y0 <= 45,
  'entradas': d => d.eqs[0][2] <= 200 && d.eqs[1][0] >= 6 && d.eqs[1][0] <= 12 && d.eqs[1][1] >= 3 && d.eqs[1][1] < d.eqs[1][0],
  'billetes': d => d.eqs[0][2] <= 60,
  'granja': d => d.eqs[0][2] <= 80,
  'mezcla': d => d.eqs[0][2] <= 60 && d.eqs[1][0] >= 6 && d.eqs[1][1] <= 20,
  'articulos': () => true,
  'rectangulo': d => d.eqs[0][2] <= 200,
  'numeros-sin': () => true,
};
function comunProblema(it, donde, ej) {
  const d = it.d ?? it;
  const [e1, e2] = PS.textosSistema(d.eqs);
  const r = resolver2(e1, e2);
  if (!RANGOS[d.ctx](d)) falla(donde, `cota de ${d.ctx}`, JSON.stringify(d));
  const maxTexto = Math.max(...plano(PST.contexto(d).texto.es).match(/\d+(,\d+)?/g).map(s => Number(s.replace(',', '.'))));
  if (maxTexto > PS.COTAS[d.ctx].max) falla(donde, `número del enunciado > max de ${d.ctx}`, PST.contexto(d).texto.es);
  if (d.modo === 'valida') {
    if (r.tipo !== 'una' || !casi(r.x, d.x0) || !casi(r.y, d.y0)) falla(donde, 'la solución no es la de los datos', JSON.stringify(d));
    if (!(Number.isInteger(d.x0) && Number.isInteger(d.y0) && d.x0 > 0 && d.y0 > 0)) falla(donde, 'solución válida no natural', JSON.stringify(d));
  }
  if (ej === 1) {
    const buena = it.opciones[it.correcta];
    if (buena.error !== null || JSON.stringify(buena.eqs) !== JSON.stringify(d.eqs)) falla(donde, 'la marcada no es el sistema', JSON.stringify(it));
    for (const o of it.opciones) {
      if (o.error === null) continue;
      const [t1, t2] = PS.textosSistema(o.eqs);
      const ro = resolver2(t1, t2);
      if (ro.tipo === 'una' && casi(ro.x, d.x0) && casi(ro.y, d.y0)) falla(donde, 'un distractor tiene la misma solución', JSON.stringify(o));
      if (ro.tipo === 'infinitas') falla(donde, 'un distractor indeterminado', JSON.stringify(o));
    }
    const ks = new Set(it.opciones.map(o => PS.textosSistema(o.eqs).join('&')));
    if (ks.size !== 4) falla(donde, 'sistemas repetidos', JSON.stringify(it.opciones));
    return { sol: null };
  }
  if (ej === 2) return { sol: `${fracTexto({ num: d.x0, den: 1 })}` };
  // ej. 3
  const tipo = it.tipo;
  if (tipo === 'media' && !(r.tipo === 'una' && !Number.isInteger(r.x) && ['entradas', 'billetes', 'granja', 'numeros-suma-dif'].includes(d.ctx))) falla(donde, 'media mal', JSON.stringify(d));
  if (tipo === 'negativa' && !(r.tipo === 'una' && (r.x < 0 || r.y < 0))) falla(donde, 'negativa mal', JSON.stringify(d));
  if (tipo === 'sin-solucion' && r.tipo !== 'ninguna') falla(donde, 'sin-solución mal', JSON.stringify(d));
  if (tipo === 'valida') {
    const buenas = it.opciones.filter(o => o.k === 'par' && cumpleEc(e1, o.x, o.y) && cumpleEc(e2, o.x, o.y));
    if (buenas.length !== 1 || buenas[0].error !== null) falla(donde, 'válida: no hay una sola buena', JSON.stringify(it));
  } else {
    for (const o of it.opciones) if (o.k === 'par' && o.error !== 'acepta-el-decimal' && o.error !== 'acepta-el-negativo' && cumpleEc(e1, o.x, o.y) && cumpleEc(e2, o.x, o.y)) falla(donde, 'un par falso cumple el sistema', JSON.stringify(o));
  }
  return { sol: null };
}

// --- Bucle ---------------------------------------------------------------------------------------------------------------
const PRACTICAS = ['2e-dos-incognitas', '2e-metodos-sistemas', '2e-sistema-grafico', '2e-problemas-sistemas', '2e-leelo-sis', '2e-errores-sis'];
const FEEDBACK = {
  '2e-dos-incognitas': { 1: it => DI.errores1(it).map(e => e.id), 2: it => it.opciones.filter(o => o.error).map(o => o.error), 3: it => DI.errores3(it).map(e => e.id) },
};
const resumen = [];
const IDS = Object.fromEntries(['2e-dos-incognitas', '2e-metodos-sistemas', '2e-sistema-grafico', '2e-problemas-sistemas', '2e-leelo-sis', '2e-errores-sis'].map(p => [p, new Set()]));
const idsDe = (slug, ej, it) => {
  const de = [];
  if (Array.isArray(it.opciones)) de.push(...it.opciones.map(o => o.error).filter(Boolean));
  if (slug === '2e-dos-incognitas' && ej === 1) de.push(...DI.errores1(it).map(e => e.id));
  if (slug === '2e-dos-incognitas' && ej === 3) de.push(...DI.errores3(it).map(e => e.id));
  if (slug === '2e-metodos-sistemas' && ej !== 4) de.push(...ME.errores(it).map(e => e.id));
  if (slug === '2e-metodos-sistemas' && ej === 4) de.push(...ME.OPCIONES4.map(o => ME.error4(it, o)).filter(Boolean));
  if (slug === '2e-sistema-grafico') de.push(...(ej === 1 ? [...SG.ERRORES1_RECTA, ...SG.ERRORES1_TABLA] : ej === 2 ? SG.ERRORES2 : SG.ERRORES3));
  if (slug === '2e-problemas-sistemas' && ej === 2) de.push(...PS.ERRORES2);
  return de;
};
for (const slug of PRACTICAS) {
  const ficha = CATALOGO.find(f => f.slug === slug);
  const decl = await declaracionDe(ficha);
  if (!decl) { falla(slug, 'no carga', ''); continue; }
  if (decl.ejercicios.length !== ficha.nEjercicios) falla(slug, 'nEjercicios distinto del catálogo', `${decl.ejercicios.length} / ${ficha.nEjercicios}`);
  for (const [i, def] of decl.ejercicios.entries()) {
    const ej = i + 1;
    const donde = `${slug} ej. ${ej}`;
    const rng = crearRng(7900 + 97 * PRACTICAS.indexOf(slug) + ej);
    const claves = [];
    const variantes = new Map();
    let errMax = 0;
    for (let n = 0; n < N; n++) {
      const idiomaItem = IDIOMAS[n % 2];
      const sesion = { aciertos: n % 12, fallos: 0, puntos: n % 20, vidas: 5, anterior: null, idioma: idiomaItem };
      let it;
      try { it = def.generar(rng, sesion); } catch (e) { falla(donde, 'el generador lanza', e.message); continue; }
      claves.push(def.clave(it));
      for (const id of idsDe(slug, ej, it)) IDS[slug].add(id);
      const v = it.variante ?? it.tipo ?? it.forma ?? it.d?.ctx ?? '';
      variantes.set(v, (variantes.get(v) ?? 0) + 1);
      let sol = null;
      try { sol = ESPECIFICAS[slug][ej](it, donde)?.sol; } catch (e) { falla(donde, 'la comprobación lanza', `${e.message} ${JSON.stringify(it).slice(0, 200)}`); }
      // textos: 1 de cada 4 ítems en los dos idiomas (todos en el idioma del ítem)
      for (const idioma of (n % 4 === 0 ? IDIOMAS : [idiomaItem])) {
        const mezcla = slug === '2e-leelo-sis';
        try {
          revisarTexto(`${donde} enunciado`, def.enunciado(it, { idioma }), idioma, { mezcla });
          const exp = def.explicacion(it, ctx(idioma));
          const p = revisarTexto(`${donde} «No lo sé»`, exp, idioma, { mezcla });
          if (p.length > errMax) errMax = p.length;
          if (sol && idioma === 'es') textoFin(exp, sol, `${donde} «No lo sé»`, idioma);
        } catch (e) { falla(donde, `los textos lanzan (${idioma})`, `${e.message} ${JSON.stringify(it).slice(0, 200)}`); }
      }
    }
    const vr = variedad(donde, claves);
    resumen.push({ donde, ...vr, variantes: Object.fromEntries(variantes), explicacionMax: errMax });
  }
}

const PISTAS = { '2e-dos-incognitas': [DIT.pistaDe, DI.nombreError], '2e-metodos-sistemas': [MET.pistaDe, ME.nombreError], '2e-sistema-grafico': [SGT.pistaDe, SG.nombreError],
  '2e-problemas-sistemas': [PST.pistaDe, PS.nombreError], '2e-leelo-sis': [LET.pistaDe, LE.nombreDe], '2e-errores-sis': [ERT.pistaDe, ER.nombreError] };
for (const [slug, ids] of Object.entries(IDS)) {
  const [pista, nombre] = PISTAS[slug];
  for (const id of ids) {
    if (errorValido(id) !== id) falla(slug, 'id de error no válido para el registro', id);
    const p = pista(id), n = nombre(id);
    if (!p?.es || !p?.en) falla(slug, 'error sin pista en los dos idiomas', id);
    if (!n?.es || !n?.en) falla(slug, 'error sin nombre en los dos idiomas', id);
    for (const idioma of IDIOMAS) { if (p?.[idioma]) revisarTexto(`${slug} pista ${id}`, p[idioma], idioma); if (n?.[idioma]) revisarTexto(`${slug} nombre ${id}`, n[idioma], idioma); }
  }
  console.log(`${slug}: ${ids.size} errores con nombre: ${[...ids].join(', ')}`);
}
console.log('RESUMEN (distintos / máx. de 20 000 / máx. de los 3000 primeros / repetidos seguidos sin el filtro de la base)');
for (const r of resumen) console.log(`${r.donde}: ${r.distintos} · ${(100 * r.max).toFixed(2)} % · ${(100 * r.max3000).toFixed(2)} % · ${r.seguidos} · ${JSON.stringify(r.variantes).slice(0, 160)} · explicación ≤ ${r.explicacionMax} car.`);
console.log(`\nFALLOS (${fallos.size} clases)`);
for (const [k, n] of [...fallos].sort()) console.log(`${n} × ${k}\n    p. ej.: ${String(muestras.get(k)).slice(0, 400)}`);
