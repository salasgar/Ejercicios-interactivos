// Tarea 76 (P2E): barrido de las nueve prácticas del tema FRD con su declaración real (`declaracionDe`), 20 000 ítems por
// ejercicio, semillas fijas. Comprueba por un segundo camino propio (racionales con BigInt y un evaluador de expresiones
// aparte, no `fracciones.js` ni `decimales.js`): la respuesta, que haya una sola opción buena (por valor), que los errores con
// nombre no valgan lo mismo que la buena, las cotas de realismo, la variedad y los textos (enunciado y «No lo sé») en los dos
// idiomas.
//
//   node reparto-app-2eso/salidas/76-revision-frd/barrido.mjs [N]     (desde la raíz del repositorio; N = 20000 por defecto)

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
import { errorValido } from '../../../practicas/_comun/registro.js';
import { deTexto } from '../../../practicas/_comun/decimales.js';
import { leerNumero } from '../../../practicas/_comun/piezas.js';
import * as SG from '../../../practicas/2e-fracciones-signo/logica.js';
import * as CF from '../../../practicas/2e-combinadas-fracciones/logica.js';
import * as DE from '../../../practicas/2e-decimales/logica.js';
import * as RO from '../../../practicas/2e-recta-y-orden/logica.js';
import * as PF from '../../../practicas/2e-problemas-fracciones/logica.js';
import * as PE from '../../../practicas/2e-decimales-periodicos/logica.js';
import * as PE_T from '../../../practicas/2e-decimales-periodicos/textos.js';
import * as AP from '../../../practicas/2e-aproximacion/logica.js';
import * as LE from '../../../practicas/2e-leelo-frd/logica.js';
import * as ER from '../../../practicas/2e-errores-frd/logica.js';

const N = Number(process.argv[2] ?? 20000);
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;| | /g, ' ').replace(/\s+/g, ' ').trim();

// --- Fallos -------------------------------------------------------------------------------------------------------------
const fallos = new Map();
const muestras = new Map();
function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, typeof detalle === 'string' ? detalle : JSON.stringify(detalle));
}
const comprobar = (cond, donde, motivo, detalle) => { if (!cond) falla(donde, motivo, detalle); };

// --- Racionales propios (BigInt) ------------------------------------------------------------------------------------------
const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('división entre 0');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdB(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qPow = (a, e) => (e >= 0 ? Q(a.n ** BigInt(e), a.d ** BigInt(e)) : Q(a.d ** BigInt(-e), a.n ** BigInt(-e)));
const qEq = (a, b) => a.n === b.n && a.d === b.d;
const qCmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x > 0n ? 1 : x < 0n ? -1 : 0; };
const qTxt = a => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);
/** Cualquier cosa de las piezas (Fraccion {num,den}, Decimal {m,k}, número, { n, d }, texto '3.5' o '−3/4') → Q. */
function aQ(x) {
  if (x === null || x === undefined) return null;
  if (typeof x === 'number') { if (Number.isInteger(x)) return Q(x); return decQ(String(x)); }
  if (typeof x === 'string') { const s = x.replace(/−/g, '-'); if (s.includes('/')) { const [a, b] = s.split('/'); return Q(BigInt(a), BigInt(b)); } return decQ(s); }
  if ('num' in x && 'den' in x) return Q(x.num, x.den);
  if ('m' in x && 'k' in x) return Q(x.m, 10n ** BigInt(x.k));
  if ('n' in x && 'd' in x) return Q(x.n, x.d);
  throw new Error(`no sé leer ${JSON.stringify(x)}`);
}
function decQ(s) {
  const m = /^(-?)(\d*)(?:\.(\d+))?$/.exec(String(s).trim());
  if (!m) throw new Error(`decimal raro: ${s}`);
  const k = (m[3] ?? '').length;
  const v = BigInt((m[2] || '0') + (m[3] ?? ''));
  return Q(m[1] ? -v : v, 10n ** BigInt(k));
}

// --- Evaluador propio de las expresiones de texto de las combinadas ------------------------------------------------------
// Literales 'a/b' (fracción) o '3.5' (decimal), + − · : ^, paréntesis y corchetes, menos unario. Devuelve Q.
function evaluarTexto(texto) {
  const s = texto.replace(/−/g, '-').replace(/\s+/g, '');
  let i = 0;
  const ver = () => s[i];
  const literal = () => {
    const m = /^\d+(?:\.\d+)?(?:\/\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`se esperaba un número en ${s.slice(i)} (${texto})`);
    i += m[0].length;
    return m[0].includes('/') ? (([a, b]) => qDiv(decQ(a), decQ(b)))(m[0].split('/')) : decQ(m[0]);
  };
  const primario = () => {
    if (ver() === '-') { i++; return qMul(Q(-1), potencia()); }
    if (ver() === '(' || ver() === '[') { const cierre = ver() === '(' ? ')' : ']'; i++; const v = suma(); if (ver() !== cierre) throw new Error(`falta ${cierre} en ${texto}`); i++; return v; }
    return literal();
  };
  const potencia = () => { const b = primario(); if (ver() === '^') { i++; const m = /^\d+/.exec(s.slice(i)); i += m[0].length; return qPow(b, Number(m[0])); } return b; };
  const producto = () => {
    let v = potencia();
    while (ver() === '·' || ver() === ':') { const op = s[i++]; const w = potencia(); v = op === '·' ? qMul(v, w) : qDiv(v, w); }
    return v;
  };
  const suma = () => {
    let v = producto();
    while (ver() === '+' || ver() === '-') { const op = s[i++]; const w = producto(); v = op === '+' ? qAdd(v, w) : qSub(v, w); }
    return v;
  };
  const v = suma();
  if (i !== s.length) throw new Error(`sobra ${s.slice(i)} en ${texto}`);
  return v;
}
const OPS = { '+': qAdd, '-': qSub, '*': qMul, ':': qDiv, '·': qMul };

// --- Textos -------------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{/;
const LETRAS_ES = /[áéíóúñ¿¡]/i;
function revisarTexto(donde, texto, idioma, { mezcla = false } = {}) {
  const p = plano(texto);
  if (RESTOS.test(p)) falla(donde, `resto en el texto (${idioma})`, p.slice(0, 300));
  if (mezcla) { /* «Léelo»: inglés dentro del español y la notación del ítem; se mira a mano */ } else if (idioma === 'en') {
    if (/\d,\d/.test(p)) falla(donde, 'coma decimal en inglés', p.slice(0, 300));
    if (!mezcla && LETRAS_ES.test(p.replace(/\b(Lucía|Martín|Inés|Óscar|Raúl|Iván|Íñigo|Sofía|Andrés|Jesús|Rubén|Adrián|Nerea|Jaén|Álvaro|Lucas|María|Ángela|Julián|Belén|Ramón)\b/g, ''))) falla(donde, 'letras del español en un texto inglés', p.slice(0, 300));
  } else {
    if (/\d\.\d/.test(p)) falla(donde, 'punto decimal en español', p.slice(0, 300));
    if (/÷/.test(p) && !mezcla) falla(donde, '÷ en español', p.slice(0, 300));
  }
  if (/\d\s?\*\s?\d/.test(p)) falla(donde, 'asterisco como producto', p.slice(0, 300));
  if (/--|\+ -|- -|\(-\d| -\d/.test(p)) falla(donde, `guion como signo menos (${idioma})`, p.slice(0, 300));
  if (/\+ −|− −|· ·|: :/.test(p)) falla(donde, `dos signos seguidos (${idioma})`, p.slice(0, 300));
  const pegado = String(texto).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  if (/\.\.(?!\.)|\s[,;.](?!\d)|,\./.test(pegado.replace(/…/g, ''))) falla(donde, `puntuación rara (${idioma})`, pegado.slice(0, 300));
  if (/\b(\w+) \1\b/i.test(p.replace(/\d/g, '').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine) (?=\1\b)/g, ''))) {
    const m = /\b(\w+) \1\b/i.exec(p.replace(/\d/g, '').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine) (?=\1\b)/g, ''));
    if (!['que', 'no', 'y'].includes(m[1].toLowerCase()) || m[1] === 'y') falla(donde, `palabra repetida «${m[0]}» (${idioma})`, p.slice(0, 300));
  }
  return p;
}

// --- Variedad -----------------------------------------------------------------------------------------------------------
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

const fin = (exp, sol, donde, idioma) => {
  const p = plano(exp).replace(/\s/g, '');
  const s = String(sol).replace(/\s/g, '');
  if (!p.slice(-Math.max(60, s.length + 30)).includes(s)) falla(donde, `la explicación no acaba con la solución (${idioma})`, `${sol} | …${plano(exp).slice(-160)}`);
};
const txtEs = q => qTxt(q).replace('-', '−');
const decEs = (q, idioma = 'es') => { // Q con denominador 2^a·5^b → texto decimal
  let k = 0; while ((q.n * 10n ** BigInt(k)) % q.d !== 0n) k++;
  const m = (q.n * 10n ** BigInt(k)) / q.d;
  const neg = m < 0n; const abs = (neg ? -m : m).toString().padStart(k + 1, '0');
  const t = k ? `${abs.slice(0, -k)}${idioma === 'en' ? '.' : ','}${abs.slice(-k)}` : abs;
  return `${neg ? '−' : ''}${t}`;
};
/** Errores con nombre: ninguno vale lo mismo que la buena y todos tienen id válido. */
function erroresBien(donde, errores, buena, valorDe = e => e.valor) {
  for (const e of errores) {
    const bruto = valorDe(e);
    if (bruto && 'n' in bruto && !Number.isInteger(bruto.n)) { if (Math.abs(bruto.n / bruto.d - Number(buena.n) / Number(buena.d)) < 1e-9) falla(donde, 'un error con nombre vale lo mismo que la buena', JSON.stringify(e)); IDS.add(e.id ?? e.error); continue; }
    const v = aQ(bruto);
    if (v && qEq(v, buena)) falla(donde, `un error con nombre vale lo mismo que la buena (${e.id ?? e.error})`, JSON.stringify(e));
    IDS.add(e.id ?? e.error);
  }
}
const IDS = new Set();

// --- Comprobaciones por práctica y ejercicio ------------------------------------------------------------------------------
const ESPECIFICAS = {
  '2e-fracciones-signo': {
    1(it, donde) {
      const a = aQ(it.a), b = aQ(it.b);
      const r = it.op === '+' ? qAdd(a, b) : qSub(a, b);
      comprobar(qEq(aQ(SG.respuestaEj1(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(r.d !== 1n, donde, 'resultado entero (se escribe en dos casillas)', it);
      comprobar(it.a.d !== it.b.d, donde, 'mismo denominador', it);
      for (const x of [it.a, it.b]) comprobar(x.d === 1 || (x.d >= 2 && x.d <= 12), donde, 'cota de denominador', it);
      comprobar(it.a.d * it.b.d / Number(gcdB(BigInt(it.a.d), BigInt(it.b.d))) <= 60, donde, 'm.c.m. > 60', it);
      erroresBien(donde, SG.erroresEj1(it), r);
      // formas equivalentes de la buena: la reducible se marca «sin-simplificar», no «otro-error»
      const rr = SG.respuestaEj1(it);
      comprobar(SG.esAciertoEj1(it, rr), donde, 'no acepta la buena', it);
      return { sol: txtEs(r) };
    },
    2(it, donde) {
      const a = aQ(it.a), b = aQ(it.b);
      const r = it.op === '*' ? qMul(a, b) : qDiv(a, b);
      comprobar(qEq(aQ(SG.respuestaEj2(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(r.d !== 1n, donde, 'resultado entero', it);
      comprobar(SG.simplificacionesEj2(it).length >= 1, donde, 'nada que simplificar antes', it);
      erroresBien(donde, SG.erroresEj2(it), r);
      return { sol: txtEs(r) };
    },
    3(it, donde) {
      const f = aQ(it.f), x = aQ(it.x), y = aQ(it.y);
      const dentro = it.tipo === 'resta' ? qSub(x, y) : qAdd(x, y);
      const r = it.tipo === 'resultado' ? qMul(f, dentro) : dentro;
      comprobar(qEq(aQ(SG.respuestaEj3(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(r.d !== 1n && r.n !== 0n, donde, 'respuesta entera o 0', it);
      if (it.tipo === 'resultado') comprobar(dentro.d === 1n, donde, 'el paréntesis no da entero en «resultado»', it);
      erroresBien(donde, SG.erroresEj3(it), r);
      return { sol: txtEs(r) };
    },
    4(it, donde) {
      const a = aQ(it.a), x = aQ(it.x), b = aQ(SG.bEj4(it));
      const cuenta = { mult: qMul(x, a), 'div-dividendo': qDiv(x, a), 'div-divisor': qDiv(a, x), suma: qAdd(x, a), resta: qSub(x, a) }[it.tipo];
      comprobar(qEq(cuenta, b), donde, 'el hueco no cumple la igualdad', it);
      // unicidad: la igualdad tiene una sola solución (todas lineales en □ o □ en el divisor, con b ≠ 0)
      comprobar(b.n !== 0n, donde, 'b = 0', it);
      comprobar(x.d !== 1n, donde, 'respuesta entera', it);
      erroresBien(donde, SG.erroresEj4(it), x);
      return { sol: txtEs(x) };
    },
  },
  '2e-combinadas-fracciones': {
    1(it, donde) {
      const r = qPow(aQ(it.base), it.exp);
      comprobar(qEq(aQ(CF.respuestaEj1(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(r.d !== 1n, donde, 'resultado entero', it);
      comprobar(Math.abs(Number(r.n)) <= 125 && Number(r.d) <= 125, donde, 'cota del resultado (125)', it);
      erroresBien(donde, CF.erroresEj1(it), r);
      return { sol: txtEs(r) };
    },
    2(it, donde) {
      const a = aQ(it.a);
      if (CF.pideBaseEj2(it)) {
        const b = aQ(it.b);
        const r = it.tipo === 'prodExp' ? qMul(a, b) : qDiv(a, b);
        comprobar(qEq(qPow(r, it.m), it.tipo === 'prodExp' ? qMul(qPow(a, it.m), qPow(b, it.m)) : qDiv(qPow(a, it.m), qPow(b, it.m))), donde, 'la base no cumple', it);
        comprobar(qEq(aQ(CF.respuestaEj2(it)), r), donde, 'respuesta distinta de la mía', it);
        erroresBien(donde, CF.erroresEj2(it), r);
        return { sol: txtEs(r) };
      }
      const izq = it.tipo === 'prod' ? qMul(qPow(a, it.m), qPow(a, it.k)) : it.tipo === 'coc' ? qDiv(qPow(a, it.m), qPow(a, it.k)) : qPow(qPow(a, it.m), it.k);
      const e = CF.respuestaEj2(it);
      comprobar(qEq(qPow(a, e), izq), donde, 'el exponente no cumple', it);
      comprobar(!(a.n === a.d || a.n === -a.d), donde, 'base ±1: exponente no único', it);
      for (const er of CF.erroresEj2(it)) { comprobar(er.valor !== e, donde, 'error igual a la buena', it); IDS.add(er.id); }
      return { sol: String(e).replace('-', '−') };
    },
    3(it, donde) { return pasos(it, donde, CF, 'frac'); },
    4(it, donde) { return pasos(it, donde, CF, 'frac'); },
  },
  '2e-decimales': {
    1(it, donde) {
      const q = qDiv(decQ(it.a), decQ(it.b));
      comprobar(qEq(aQ(DE.respuestaEj1(it)), q), donde, 'respuesta distinta de la mía', it);
      comprobar(!/^\d+$/.test(it.b), donde, 'divisor natural', it);
      comprobar(qCmp(q, Q(60)) <= 0 && qCmp(q, Q(1, 5)) >= 0, donde, 'cociente fuera de 0,2-60', it);
      comprobar(qCmp(decQ(it.a), Q(300)) <= 0, donde, 'dividendo > 300', it);
      erroresBien(donde, DE.erroresEj1(it), q);
      for (const t of [decEs(q), decEs(q, 'en'), `${decEs(q)}0`.includes(',') ? `${decEs(q)}0` : decEs(q)]) {
        const v = deTexto(t); comprobar(v && qEq(aQ(v), q), donde, 'no lee la forma equivalente', t);
      }
      return { sol: decEs(q) };
    },
    2(it, donde) { return pasos(it, donde, DE, 'dec'); },
    3(it, donde) {
      const n = decQ(it.n), c = decQ(it.c);
      const r = it.op === '*' ? qMul(n, c) : qDiv(n, c);
      comprobar(!qEq(c, Q(1)) && c.n !== 0n, donde, 'multiplica o divide por 1 o por 0', it);
      comprobar(DE.respuestaEj3(it) === (qCmp(r, n) > 0 ? 'mayor' : 'menor'), donde, 'mayor/menor mal', it);
      comprobar(qCmp(r, n) !== 0, donde, 'da igual', it);
      return {};
    },
    4(it, donde) {
      let r;
      if (it.tipo === 'suma') r = qAdd(aQ(it.a), decQ(it.b));
      else r = it.tipo === 'por' ? qMul(decQ(it.a), decQ(it.b)) : qDiv(decQ(it.b), decQ(it.a));
      comprobar(qEq(aQ(DE.respuestaEj4(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(qCmp(r, Q(1000)) <= 0, donde, 'resultado > 1000', it);
      erroresBien(donde, DE.erroresEj4(it), r);
      return { sol: decEs(r) };
    },
  },
  '2e-recta-y-orden': {
    1(it, donde) {
      const c = qCmp(aQ(it.a), aQ(it.b));
      comprobar(RO.respuestaEj1(it) === ['<', '=', '>'][c + 1], donde, 'símbolo mal', it);
      for (const x of [it.a, it.b]) comprobar(Math.abs(x.n) <= 2 * x.d && x.n !== 0 && x.d >= 2 && x.d <= 12 * 3, donde, 'cota', it);
      return {};
    },
    2(it, donde) {
      const v = Q(it.k, it.d);
      comprobar(qCmp(v, Q(it.desde)) > 0 && qCmp(v, Q(it.hasta)) < 0, donde, 'el punto se sale de la recta', it);
      comprobar(v.d !== 1n, donde, 'el punto cae en un entero', it);
      comprobar((it.hasta - it.desde) * it.d + 1 <= RO.MAX_MARCAS, donde, 'más de 8 marcas', it);
      if (it.forma === 'dec') comprobar([2, 4, 5].includes(it.d), donde, 'decimal con partes que no dan exacto', it);
      if (it.modo === 'leer') {
        comprobar(it.opciones.filter(k => k === it.k).length === 1, donde, 'no hay exactamente una opción buena', it);
        comprobar(new Set(it.opciones).size === 4, donde, 'opciones repetidas', it);
        const textos = it.opciones.map(k => RO.textoEj2(it, k, 'es'));
        comprobar(new Set(textos).size === 4, donde, 'dos opciones con el mismo texto', textos);
        it.opciones.forEach(k => { if (k !== it.k) IDS.add(RO.errorEj2(it, k)); });
      }
      return {};
    },
    3(it, donde) {
      const a = decQ(it.a.replace('−', '-')), b = decQ(it.b.replace('−', '-'));
      comprobar(qCmp(a, b) < 0, donde, 'a ≥ b', it);
      const ej = aQ(RO.ejemploEj3(it));
      comprobar(qCmp(ej, a) > 0 && qCmp(ej, b) < 0, donde, 'el ejemplo no está entre los dos', it);
      // el lector acepta coma, punto y los dos menos
      const t = decEs(ej);
      for (const s of [t, t.replace(',', '.'), t.replace('−', '-')]) { const v = RO.leerEj3(s); comprobar(v && RO.esAciertoEj3(it, v), donde, 'no acepta una forma del ejemplo', s); }
      comprobar(!RO.esAciertoEj3(it, RO.leerEj3(it.a)), donde, 'acepta el extremo', it);
      return { sol: null };
    },
    4(it, donde) {
      const vals = it.cartas.map(c => aQ(RO.valorCarta(c)));
      const claves = new Set(vals.map(qTxt));
      comprobar(claves.size === 4, donde, 'dos tarjetas del mismo valor', it);
      const orden = RO.respuestaEj4(it);
      for (let i = 1; i < 4; i++) comprobar(qCmp(vals[orden[i - 1]], vals[orden[i]]) === (it.creciente ? -1 : 1), donde, 'orden mal', it);
      // el valor de cada tarjeta es el de su texto
      for (const c of it.cartas) {
        const mio = c.t === 'frac' ? Q(c.n, c.d) : c.t === 'dec' ? decQ(c.v) : qDiv(decQ(c.v), Q(100));
        comprobar(qEq(mio, aQ(RO.valorCarta(c))), donde, 'valor de tarjeta mal', c);
      }
      return {};
    },
  },
  '2e-problemas-fracciones': {
    1(it, donde) {
      const T = Q(it.T), f = Q(it.a, it.b);
      const X = qMul(T, f);
      let r;
      if (it.tipo === 'de') r = X;
      else if (it.tipo === 'dede') r = qMul(X, Q(it.c, it.d));
      else { const R = qSub(T, X); const Y = qMul(R, Q(it.c, it.d)); r = it.ask === 'final' ? qSub(R, Y) : Y; }
      comprobar(qEq(Q(PF.respuestaEj1(it)), r), donde, 'respuesta distinta de la mía', it);
      comprobar(r.d === 1n && r.n >= 4n, donde, 'respuesta no entera o < 4', it);
      const C = PF.CONTEXTOS[it.ctx];
      comprobar(it.T >= C.min && it.T <= C.max, donde, `cota del contexto ${it.ctx}`, it);
      erroresBien(donde, PF.erroresEj1(it), r, e => ({ n: e.n, d: e.d }));
      return { sol: String(r.n) };
    },
    2(it, donde) {
      const f = Q(it.a, it.b);
      const parte = it.tipo === 'parte' ? f : qSub(Q(1), f);
      const T = qDiv(Q(it.v), parte);
      comprobar(qEq(Q(PF.respuestaEj2(it)), T), donde, 'respuesta distinta de la mía', it);
      comprobar(T.d === 1n, donde, 'total no entero', it);
      const C = PF.CONTEXTOS[it.ctx];
      comprobar(Number(T.n) >= C.min && Number(T.n) <= C.max, donde, `cota del contexto ${it.ctx}`, it);
      comprobar(it.v >= 4, donde, 'dato < 4', it);
      erroresBien(donde, PF.erroresEj2(it), T, e => ({ n: e.n, d: e.d }));
      return { sol: String(T.n) };
    },
    3(it, donde) {
      let r;
      if (it.tipo === 'cambio') {
        r = qSub(Q(it.pago), qDiv(Q(it.n1 * it.p1 + it.n2 * it.p2), Q(100)));
        const A = PF.ARTICULOS[it.o1], B = PF.ARTICULOS[it.o2];
        comprobar(it.p1 >= A.pMin && it.p1 <= A.pMax && it.p2 >= B.pMin && it.p2 <= B.pMax, donde, 'precio fuera de cota', it);
        comprobar(qCmp(r, Q(1)) >= 0, donde, 'cambio < 1 €', it);
      } else if (it.tipo === 'peso') {
        const exacto = Q(it.p * it.q, 100000); // € exactos
        const cent = qMul(exacto, Q(100));
        const abajo = cent.n / cent.d;
        const resto = qSub(cent, Q(abajo));
        r = Q(abajo + (qCmp(resto, Q(1, 2)) >= 0 ? 1n : 0n), 100n);
        const P = PF.PRODUCTOS[it.prod];
        comprobar(it.p >= P.pMin && it.p <= P.pMax && it.q >= P.qMin && it.q <= P.qMax, donde, 'precio o peso fuera de cota', it);
      } else {
        r = Q(Math.floor(it.L / it.l));
        comprobar(it.L >= 200 && it.L <= 1200 && it.l >= 15 && it.l <= 90, donde, 'longitud fuera de cota', it);
        TABLAS.push(it);
      }
      comprobar(qEq(aQ(PF.respuestaEj3(it)), r), donde, 'respuesta distinta de la mía', it);
      erroresBien(donde, PF.erroresEj3(it), r, e => ({ n: e.n, d: e.d }));
      return { sol: it.tipo === 'trozos' ? String(r.n) : decEs(r) };
    },
  },
  '2e-decimales-periodicos': {
    1(it, donde) {
      const q = Q(it.num, it.den);
      let d = q.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n;
      const tipo = d === 1n ? 'exacto' : (q.d % 2n === 0n || q.d % 5n === 0n) ? 'mixto' : 'puro';
      comprobar(PE.tipoEj1(it) === tipo, donde, 'tipo mal', it);
      comprobar(it.den <= PE.MAX_DEN_MOSTRADO, donde, 'denominador > 120', it);
      for (const e of PE.erroresEj1(it)) { comprobar(e.valor !== tipo, donde, 'error igual a la buena', it); IDS.add(e.id); }
      return {};
    },
    2(it, donde) {
      const r = PE.respuestaEj2(it);
      comprobar(r === { entera: it.ent, ante: it.ante, periodo: it.per }[it.parte] && r !== '', donde, 'parte mal o vacía', it);
      // el desarrollo del valor coincide con las partes (por división larga propia)
      const v = valorPeriodico(it);
      const d = PE.desarrollo(Number(v.n), Number(v.d));
      comprobar(d.ent === it.ent && d.ante === it.ante && d.per === it.per, donde, 'las partes no son las del número (no mínimas)', { it, d });
      for (const e of PE.erroresEj2(it)) { comprobar(e.valor !== Number(r), donde, 'error igual a la buena', it); IDS.add(e.id); }
      return { sol: r };
    },
    3(it, donde) {
      const v = valorPeriodico(it);
      const r = PE.respuestaEj3(it);
      comprobar(qEq(Q(r.num, r.den), v), donde, 'generatriz distinta de la mía', it);
      comprobar(PE.esAciertoEj3(it, Number(v.n) * 3, Number(v.d) * 3), donde, 'no acepta una equivalente', it);
      for (const e of PE.erroresEj3(it)) { comprobar(!qEq(Q(e.num, e.den), v), donde, 'error igual a la buena', it); IDS.add(e.id); }
      return { sol: `${v.n}/${v.d}` };
    },
    4(it, donde) {
      const f = PE.formasDe(it);
      comprobar(it.opciones.length === 3 && it.opciones.filter(o => o === 'fraccion').length === 1 && PE.errorEj4(it, PE.correctaEj4(it)) === null, donde, 'opciones', it);
      const textos4 = it.opciones.map(o => PE_T.opcion4(it, o, 'es'));
      comprobar(new Set(textos4).size === 3, donde, 'dos opciones con el mismo texto', textos4);
      comprobar(PE.tipoDe(it.num, it.den) !== 'exacto', donde, 'exacto', it);
      comprobar(it.tipo !== 'reparto' || (it.num >= 5 && it.num <= 60 && it.den >= 3 && it.den <= 9), donde, 'cota del reparto', it);
      const textos = it.opciones.map(o => o);
      comprobar(new Set(textos).size === 3, donde, 'opciones repetidas', it);
      void f;
      return {};
    },
  },
  '2e-aproximacion': {
    1(it, donde) {
      const s = String(it.m).padStart(it.k + 1, '0');
      const ent = s.slice(0, -it.k), dec = s.slice(-it.k);
      const quedan = dec.slice(0, it.cifras), siguiente = Number(dec[it.cifras]);
      let base = BigInt(ent + quedan);
      if (it.modo === 'redondear' && siguiente >= 5) base += 1n;
      const r = Q(base, 10n ** BigInt(it.cifras));
      comprobar(qEq(aQ(AP.respuestaEj1(it)), r), donde, 'respuesta distinta de la mía', it);
      erroresBien(donde, AP.erroresEj1(it), r);
      return { sol: null };
    },
    2(it, donde) {
      const e = Math.abs(it.exacto - it.aprox);
      const r = it.tipo === 'absoluto' ? Q(e) : Q(100 * e, it.exacto);
      comprobar(qEq(aQ(AP.respuestaEj2(it)), r), donde, 'respuesta distinta de la mía (¿relativo no exacto con una cifra?)', it);
      comprobar(e >= 1 && e <= it.exacto * 0.06, donde, 'desvío fuera de cota', it);
      erroresBien(donde, AP.erroresEj2(it), r);
      return { sol: null };
    },
    3(it, donde) {
      comprobar(it.opciones.length === 4 && new Set(it.opciones).size === 4, donde, 'opciones', it);
      const C = AP.CONTEXTOS_EJ3[it.ctx];
      comprobar(it.total >= C.total[0] && it.total <= C.total[1], donde, 'cota', it);
      TABLAS_AP.push(it);
      return {};
    },
    4(it, donde) {
      const vals = it.opciones.map(Number);
      comprobar(new Set(vals).size === 4, donde, 'opciones repetidas', it);
      const est = AP.estimacion(it);
      comprobar(vals.filter(v => v === est).length === 1, donde, 'no hay exactamente una estimación buena', it);
      const exacto = AP.valorExacto(it);
      // la buena es la más cercana al valor exacto, con holgura: la siguiente está al menos al doble de distancia
      const dist = vals.map(v => Math.abs(v - exacto)).sort((x, y) => x - y);
      comprobar(Math.abs(est - exacto) === dist[0] && dist[1] >= 2 * dist[0], donde, 'otra opción casi tan cerca del valor exacto', { it, exacto });
      return {};
    },
  },
  '2e-leelo-frd': Object.fromEntries([1, 2, 3, 4].map(n => [n, (it, donde) => {
    const buenas = it.opciones.filter(o => o.correcta);
    comprobar(buenas.length === 1, donde, 'no hay exactamente una buena', it);
    comprobar(new Set(it.opciones.map(o => o.texto)).size === 4, donde, 'opciones con el mismo texto', it.opciones.map(o => o.texto));
    if (n === 2) {
      const F = LE.FORMAS[it.forma];
      const vals = it.opciones.map(o => F.valor(o.tupla));
      comprobar(new Set(vals).size === 4, donde, 'dos opciones valen lo mismo', it);
    }
    it.opciones.forEach(o => { if (!o.correcta) IDS.add(o.error); });
    return {};
  }])),
  '2e-errores-frd': Object.fromEntries([1, 2, 3, 4].map(n => [n, (it, donde) => {
    const o = ER.originalDe(it);
    let buena;
    if (n === 1) { const a = aQ(o.a), b = aQ(o.b); buena = OPS[o.op === '-' ? '-' : o.op](a, b); }
    else if (n === 2) buena = qDiv(decQ(o.a), decQ(o.b));
    else if (n === 3) buena = aQ(AP.respuestaEj1(o));
    else buena = valorPeriodico(o);
    const buenas = it.opciones.filter(x => qEq(aQ(x.valor), buena));
    comprobar(buenas.length === 1 && buenas[0].error === null, donde, 'no hay exactamente una opción que vale lo bueno', it);
    comprobar(new Set(it.opciones.map(x => qTxt(aQ(x.valor)))).size === 4, donde, 'dos opciones valen lo mismo', it);
    const textos = it.opciones.map(x => ER.textoOpcion(it, x, 'es'));
    comprobar(new Set(textos).size === 4, donde, 'dos opciones con el mismo texto', textos);
    if (n === 1 || n === 4) for (const x of it.opciones) comprobar(x.valor.esIrreducible?.() !== false && x.valor.den !== 1, donde, 'opción reducible o entera', textos);
    if (n === 3) comprobar(it.opciones.find(x => x.error === null).valor.k === it.cifras, donde, 'la buena no tiene las cifras pedidas', textos);
    it.opciones.forEach(x => { if (x.error) IDS.add(x.error); });
    return {};
  }])),
};
const TABLAS = [];
const TABLAS_AP = [];

function valorPeriodico(it) {
  const k = it.per.length, a = it.ante.length;
  const M = BigInt(it.ent + it.ante + it.per), N0 = BigInt(it.ent + it.ante);
  return Q(M - N0, (10n ** BigInt(k) - 1n) * 10n ** BigInt(a));
}

/** Paso a paso (combinadas con fracciones y con decimales): final y cada paso canónico con sus opciones. */
function pasos(it, donde, M, tipo) {
  const mio = evaluarTexto(it.texto);
  const suyo = aQ(tipo === 'frac' ? M.respuestaEj3(it) : M.respuestaEj2(it));
  comprobar(qEq(mio, suyo), donde, 'resultado distinto del mío', it.texto);
  comprobar(mio.n !== 0n, donde, 'resultado 0', it.texto);
  if (tipo === 'frac') comprobar(Math.abs(Number(mio.n)) <= 99 && Number(mio.d) <= 99, donde, 'resultado de más de dos cifras', it.texto);
  const { pasos: lista } = M.pasosHasta(it.texto);
  for (const { antes, paso } of lista) {
    const a = aQ(paso.a), b = aQ(paso.b);
    const op = paso.tipo === 'pot' ? null : paso.op;
    const bien = paso.tipo === 'pot' ? qPow(a, Number(paso.b.num ?? paso.b)) : OPS[op](a, b);
    comprobar(qEq(bien, aQ(paso.valor)), donde, 'paso mal calculado', { texto: it.texto, paso: paso.operacion });
    const o = tipo === 'frac' ? M.opcionesDePasoX(antes, paso) : M.opcionesDePasoDec(antes, paso, it.texto);
    comprobar(qEq(aQ(o.correcta), bien), donde, 'la opción buena del paso no es el valor', it.texto);
    comprobar(o.falsas.length >= 2, donde, 'menos de dos opciones falsas', it.texto);
    const vistas = new Set([qTxt(bien)]);
    for (const f of o.falsas) {
      const v = qTxt(aQ(f.valor));
      comprobar(!vistas.has(v), donde, 'opción falsa del paso igual a otra o a la buena', { texto: it.texto, paso: paso.operacion, v });
      vistas.add(v);
      IDS.add(f.error ?? f.id);
      if (tipo === 'dec') { const fq = aQ(f.valor); comprobar(fq.n >= 0n, donde, 'opción negativa', it.texto); }
    }
  }
  return { sol: tipo === 'frac' ? txtEs(mio) : decEs(mio) };
}

// --- El bucle -------------------------------------------------------------------------------------------------------------
const PRACTICAS = ['2e-fracciones-signo', '2e-combinadas-fracciones', '2e-decimales', '2e-recta-y-orden', '2e-problemas-fracciones',
  '2e-decimales-periodicos', '2e-aproximacion', '2e-leelo-frd', '2e-errores-frd'];
const resumen = [];
const IDS_POR = {};
for (const slug of PRACTICAS) {
  const ficha = CATALOGO.find(f => f.slug === slug);
  if (!ficha) { falla(slug, 'no está en el catálogo', ''); continue; }
  comprobar(ficha.disponible === false, slug, 'ya está disponible', ficha);
  const decl = await declaracionDe(ficha);
  if (!decl) { falla(slug, 'no carga', ''); continue; }
  if (decl.ejercicios.length !== ficha.nEjercicios) falla(slug, 'nEjercicios distinto del catálogo', `${decl.ejercicios.length} / ${ficha.nEjercicios}`);
  IDS.clear();
  for (const [i, def] of decl.ejercicios.entries()) {
    const ej = i + 1;
    const donde = `${slug} ej. ${ej}`;
    for (const idioma of IDIOMAS) for (const campo of ['nombre', 'detalle', 'introduccion', 'noLoSe']) {
      const t = def[campo]?.[idioma];
      if (!t) falla(donde, `sin ${campo} en ${idioma}`, ''); else revisarTexto(`${donde} ${campo}`, t, idioma, { mezcla: slug === '2e-leelo-frd' });
    }
    const rng = crearRng(7600 + 97 * PRACTICAS.indexOf(slug) + ej);
    const claves = [];
    const variantes = new Map();
    let expMax = 0;
    for (let n = 0; n < N; n++) {
      const idiomaItem = IDIOMAS[n % 2];
      const sesion = { aciertos: n % 12, fallos: 0, puntos: n % 20, vidas: 5, anterior: null, idioma: idiomaItem };
      let it;
      try { it = def.generar(rng, sesion); } catch (e) { falla(donde, 'el generador lanza', e.message); continue; }
      claves.push(def.clave(it));
      const v = it.tipo ?? it.plantilla ?? it.modo ?? it.ctx ?? it.forma ?? it.op ?? '';
      variantes.set(v, (variantes.get(v) ?? 0) + 1);
      let sol = null;
      try { sol = ESPECIFICAS[slug][ej](it, donde)?.sol; } catch (e) { falla(donde, 'la comprobación lanza', `${e.message} ${JSON.stringify(it).slice(0, 200)}`); }
      for (const idioma of (n % 4 === 0 ? IDIOMAS : [idiomaItem])) {
        const mezcla = slug === '2e-leelo-frd';
        try {
          revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma, { mezcla });
          const exp = def.explicacion(it, ctx(idioma));
          const p = revisarTexto(`${donde} «No lo sé»`, exp, idioma, { mezcla });
          if (p.length > expMax) expMax = p.length;
          if (sol) fin(exp, idioma === 'en' ? sol.replace(',', '.') : sol, `${donde} «No lo sé»`, idioma);
        } catch (e) { falla(donde, `los textos lanzan (${idioma})`, `${e.message} ${JSON.stringify(it).slice(0, 200)}`); }
      }
    }
    const vr = variedad(donde, claves);
    resumen.push({ donde, ...vr, variantes: Object.fromEntries(variantes), expMax });
  }
  IDS_POR[slug] = new Set(IDS);
}

// --- Los ids de error, válidos para el registro ---------------------------------------------------------------------------
for (const [slug, ids] of Object.entries(IDS_POR)) {
  for (const id of ids) if (id && errorValido(id) !== id) falla(slug, 'id de error no válido para el registro', id);
  console.log(`${slug}: ${ids.size} errores con nombre: ${[...ids].join(', ')}`);
}

// --- Lectores ------------------------------------------------------------------------------------------------------------
const LECTURAS = [['3,5', 3.5], ['3.5', 3.5], ['−3,5', -3.5], ['-3.5', -3.5], [' 3,50 ', 3.5], [',5', 0.5], ['1500', 1500], ['1.500', 1.5]];
for (const [t, v] of LECTURAS) { const d = deTexto(t); console.log(`deTexto(${JSON.stringify(t)}) = ${d ? d.m / 10 ** d.k : null}${d && Math.abs(d.m / 10 ** d.k - v) > 1e-12 ? '  ← ¡distinto!' : ''}`); }
for (const t of ['3', '-3', '−3', '03', ' 3 ', '3,0']) console.log(`leerNumero(${JSON.stringify(t)}) = ${leerNumero(t)}`);
const mil = [];
const rngMil = crearRng(1);
for (let i = 0; i < 20000; i++) { const it = PF.generarEj2(rngMil); if (PF.respuestaEj2(it) >= 1000) mil.push(it.ctx); }
console.log(`problemas ej. 2: respuestas de 1000 o más: ${mil.length} de 20 000 (${[...new Set(mil)].join(', ')})`);
const tablas = TABLAS.filter(t => t.obj === 2);
console.log(`problemas ej. 3, tablas: ${tablas.length}; largo de la tabla de ${Math.min(...tablas.map(t => t.L))} a ${Math.max(...tablas.map(t => t.L))} cm`);
const tablasAp = TABLAS_AP.filter(t => t.ctx === 'tabla');
console.log(`aproximación ej. 3, tablas: ${tablasAp.length}; largo de ${Math.min(...tablasAp.map(t => t.total))} a ${Math.max(...tablasAp.map(t => t.total))} m`);

console.log('\nRESUMEN (distintos / máx. de N / máx. de los 3000 primeros / repetidos seguidos sin el filtro de la base / variantes / «No lo sé» ≤ car.)');
for (const r of resumen) console.log(`${r.donde}: ${r.distintos} · ${(100 * r.max).toFixed(2)} % · ${(100 * r.max3000).toFixed(2)} % · ${r.seguidos} · ${JSON.stringify(r.variantes).slice(0, 200)} · ${r.expMax}`);
console.log(`\nFALLOS (${fallos.size} clases)`);
for (const [k, n] of [...fallos].sort()) console.log(`${n} × ${k}\n    p. ej.: ${String(muestras.get(k)).slice(0, 400)}`);
