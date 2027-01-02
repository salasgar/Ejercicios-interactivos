// Tarea 77 (P2E): barrido de las ocho prácticas del tema PRO con su declaración real (`declaracionDe`), 20 000 ítems por
// ejercicio, semillas fijas. Comprueba por un segundo camino propio (racionales con BigInt y las fórmulas escritas aquí, no
// las de `logica.js`): la respuesta, que la buena sea una sola y que los errores con nombre no valgan lo mismo que ella, las
// cotas de realismo (las de esta revisión, escritas aquí), la variedad y los textos (enunciado y «No lo sé») en los dos idiomas.
//
//   node reparto-app-2eso/salidas/77-revision-pro/barrido.mjs [N]     (desde la raíz del repositorio; N = 20000 por defecto)

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
import { errorValido } from '../../../practicas/_comun/registro.js';
import * as MA from '../../../practicas/2e-magnitudes/logica.js';
import * as PR from '../../../practicas/2e-proporcionalidad/logica.js';
import * as PC from '../../../practicas/2e-porcentajes/logica.js';
import * as VA from '../../../practicas/2e-variaciones/logica.js';
import * as RE from '../../../practicas/2e-repartos-y-escalas/logica.js';
import * as CO from '../../../practicas/2e-compras-y-facturas/logica.js';
import * as LE from '../../../practicas/2e-leelo-pro/logica.js';
import * as ER from '../../../practicas/2e-errores-pro/logica.js';

const N = Number(process.argv[2] ?? 20000);
const ctx = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;| | | /g, ' ').replace(/\s+/g, ' ').trim();

// --- Fallos -------------------------------------------------------------------------------------------------------------
const fallos = new Map();
const muestras = new Map();
function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, typeof detalle === 'string' ? detalle.slice(0, 400) : JSON.stringify(detalle).slice(0, 400));
}
const ok = (cond, donde, motivo, detalle) => { if (!cond) falla(donde, motivo, detalle); };
const rangos = new Map();
function anota(donde, nombre, v) {
  const k = `${donde} · ${nombre}`;
  const r = rangos.get(k) ?? [Infinity, -Infinity];
  rangos.set(k, [Math.min(r[0], v), Math.max(r[1], v)]);
}

// --- Racionales propios (BigInt) ------------------------------------------------------------------------------------------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('división entre 0');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qEq = (a, b) => a.n === b.n && a.d === b.d;
const qNum = a => Number(a.n) / Number(a.d);
const qTxt = a => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);
const esEntero = a => a.d === 1n;
/** Fracción {n,d}, Decimal {m,k}, número o texto → Q. */
function aQ(x) {
  if (x === null || x === undefined) return null;
  if (typeof x === 'number') { if (Number.isInteger(x)) return Q(x); return decQ(String(x)); }
  if (typeof x === 'string') return decQ(x);
  if ('m' in x && 'k' in x) return Q(x.m, 10n ** BigInt(x.k));
  if ('n' in x && 'd' in x) return Q(x.n, x.d);
  throw new Error(`no sé leer ${JSON.stringify(x)}`);
}
function decQ(s) {
  const m = /^(-?)(\d*)(?:[.,](\d+))?$/.exec(String(s).trim().replace(/−/g, '-'));
  if (!m) return null;
  const k = (m[3] ?? '').length;
  const v = BigInt((m[2] || '0') + (m[3] ?? ''));
  return Q(m[1] ? -v : v, 10n ** BigInt(k));
}
/** ¿Tiene como mucho `k` cifras decimales? */
const cifras = (a, k) => (a.n * 10n ** BigInt(k)) % a.d === 0n;

// --- Textos -------------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{/;
const NOMBRES_PROPIOS = /Óscar|\((\w+ )?\w+ = [^)]*\)/g; // nombres con tilde y glosas «(tank = depósito)» del banco de 1.º
function revisarTexto(donde, html, idioma, { mezcla = false } = {}) {
  const p = plano(html);
  if (RESTOS.test(p)) falla(donde, `resto en el texto (${idioma})`, p);
  if (/\d\s?\*\s?\d/.test(p)) falla(donde, 'asterisco como producto', p);
  if (/ -\d|\(-\d|= -/.test(p)) falla(donde, `guion como signo menos (${idioma})`, p);
  if (/\b(\w{2,}) \1\b/i.test(p.replace(/\d/g, '').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine)(?= \1\b)/g, ''))) falla(donde, `palabra repetida (${idioma})`, p);
  if (/\s[,;.:](?![\d ])|\.\.(?!\.)|,\./.test(p.replace(/…/g, ''))) falla(donde, `puntuación rara (${idioma})`, p);
  if (mezcla) return p;
  if (idioma === 'en') {
    if (/\d,\d{1,2}(?!\d)|\d,\d{4,}/.test(p)) falla(donde, 'coma decimal en inglés', p);
    if (/[áéíóúñ¿¡]/i.test(p.replace(NOMBRES_PROPIOS, ''))) falla(donde, 'letras del español en un texto inglés', p);
    if (/\d(?:[.,]\d+)? ?€(?!\d)/.test(p)) falla(donde, '«€» detrás del número en inglés', p);
    if (/\d %/.test(p)) falla(donde, '«%» separado del número en inglés', p);
    if (/\ba (8|11|18|8\d)(?![\d])[%\s-]/.test(p)) falla(donde, '«a 8%» (es «an 8%»)', p);
    if (/ : 100 = | : \d/.test('') ) {}
  } else {
    if (/\d\.\d/.test(p)) falla(donde, 'punto decimal en español', p);
    if (/÷/.test(p)) falla(donde, '÷ en español', p);
    if (/\d%/.test(p)) falla(donde, '«%» pegado al número en español', p);
    if (/€\d/.test(p)) falla(donde, '«€» delante del número en español', p);
  }
  // Dinero con una sola cifra decimal («46,2 €», «€46.2»).
  if (/(?<![\d.,])\d+[.,]\d ?€(?!\/)|€\d+\.\d(?!\d)/.test(p)) falla(donde, `euros con una sola cifra decimal (${idioma})`, p);
  return p;
}
/** El número del final del «No lo sé»: «La respuesta es 46,20 €.» → Q(46.2). */
function numeroFinal(html, idioma) {
  const p = plano(html);
  const marca = idioma === 'es' ? 'La respuesta es' : 'The answer is';
  const i = p.lastIndexOf(marca);
  if (i < 0) return { texto: null, valor: null };
  const resto = p.slice(i + marca.length);
  const m = /-?\d[\d ]*(?:[.,]\d+)?/.exec(resto.replace(/(\d) (?=\d{3}\b)/g, '$1'));
  return { texto: resto, valor: m ? decQ(m[0].replace(/ /g, '').replace(',', idioma === 'es' ? '.' : ',').replace(/,(?=\d{3}\b)/g, '')) : null };
}
function finalEs(donde, html, idioma, buena) {
  const { texto, valor } = numeroFinal(html, idioma);
  if (texto === null) return falla(donde, `«No lo sé» sin «La respuesta es» (${idioma})`, plano(html));
  if (buena === null) return;
  if (!valor || !qEq(valor, buena)) falla(donde, `«No lo sé» acaba en otro número (${idioma})`, `${texto} · buena ${qTxt(buena)}`);
}

// --- Variedad -------------------------------------------------------------------------------------------------------------
const variedadRes = [];
function variedad(donde, claves) {
  const veces = new Map();
  for (const c of claves.slice(0, 3000)) veces.set(c, (veces.get(c) ?? 0) + 1);
  const max = Math.max(...veces.values());
  const clave = [...veces.entries()].find(([, v]) => v === max)[0];
  variedadRes.push({ donde, pct: (100 * max) / Math.min(3000, claves.length), distintos: veces.size, clave });
  if (max > 0.1 * Math.min(3000, claves.length)) falla(donde, 'un ítem en más del 10 % de los 3000 primeros', `${clave} · ${max}`);
}

// --- Recorrido genérico -----------------------------------------------------------------------------------------------------
async function recorrer(slug, revisar) {
  const ficha = CATALOGO.find(f => f.slug === slug);
  ok(ficha && ficha.disponible === false, slug, 'no está oculta en el catálogo (disponible: false)', String(ficha?.disponible));
  const decl = await declaracionDe(ficha);
  for (const [i, def] of decl.ejercicios.entries()) {
    const ej = i + 1;
    const donde = `${slug} ej. ${ej}`;
    const rng = crearRng(77000 + 97 * ej + slug.length);
    const claves = [];
    for (let n = 0; n < N; n++) {
      const idioma = n % 2 ? 'en' : 'es';
      const it = def.generar(rng, { aciertos: n % 7, fallos: 0, puntos: n % 11, vidas: 5, anterior: null, idioma });
      claves.push(def.clave(it));
      const textos = n % 4 === 0 ? ['es', 'en'] : [idioma];
      revisar(ej, it, { donde, def, textos, n });
    }
    variedad(donde, claves);
  }
}
const textosDe = (def, it, idiomas, { mezcla = false } = {}) => idiomas.map(idioma => ({
  idioma,
  enunciado: revisarTexto(`${def.__donde ?? ''}`, def.enunciado ? def.enunciado(it, ctx(idioma)) : '', idioma, { mezcla }),
  explicacion: def.explicacion(it, ctx(idioma)),
}));
function textos(donde, def, it, idiomas, buena, opciones = {}) {
  for (const idioma of idiomas) {
    if (def.enunciado) revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma, opciones);
    const ex = def.explicacion(it, ctx(idioma));
    revisarTexto(`${donde} «No lo sé»`, ex, idioma, opciones);
    if (buena !== undefined) finalEs(donde, ex, idioma, buena);
  }
}
void textosDe;
/** Errores con nombre de un ejercicio escrito: ninguno vale lo mismo que la buena, ids válidos, distintos entre sí. */
function errores(donde, lista, buena, valorDe = e => aQ(e)) {
  const vistos = [];
  for (const e of lista) {
    const v = valorDe(e);
    ok(errorValido(e.id) === e.id, donde, 'id de error no válido para el registro', e.id);
    if (v === null) continue;
    ok(!qEq(v, buena), donde, 'un error con nombre vale lo mismo que la buena', `${e.id} = ${qTxt(v)}`);
    ok(!vistos.some(w => qEq(w, v)), donde, 'dos errores con el mismo valor', `${e.id} = ${qTxt(v)}`);
    vistos.push(v);
  }
}
const entre = (v, a, b) => v >= a && v <= b;

// === 2e-magnitudes =========================================================================================================
// Cotas de esta revisión (ej. 3): fruta (fresas) 2-6 €/kg y 1-12 kg · entradas 5-14 € · trabajo 9-20 €/h · pasta 60-100 g por
// persona · grifo 4-15 L/min · obreros 2-36 días · grifos 2-24 h · velocidad 30-120 km/h y 1-12 h · amigos 5-120 € · 2-20 días.
const COTA_MA3 = {
  fruta: { K: [2, 6], x: [1, 12] }, entradas: { K: [5, 14], x: [2, 12] }, trabajo: { K: [9, 20], x: [2, 10] },
  raciones: { K: [60, 100], x: [2, 12] }, grifo: { K: [4, 15], x: [2, 20] },
  obreros: { y: [2, 36], x: [2, 12] }, grifos: { y: [2, 24], x: [2, 12] }, velocidad: { y: [1, 12], x: [30, 120] },
  amigos: { y: [5, 120], x: [2, 12] }, paginas: { y: [2, 20], x: [10, 60] },
};
async function magnitudes() {
  await recorrer('2e-magnitudes', (ej, it, { donde, def, textos: idiomas }) => {
    if (ej === 1) {
      const [a, b, c, d] = it.t;
      ok(a * d === b * c, donde, 'no es una proporción', it.t);
      ok(it.t.every(x => Number.isInteger(x) && x >= 1 && x <= 150), donde, 'término fuera de 1-150', it.t);
      const buena = Q(it.t[it.falta]);
      ok(qEq(aQ(MA.respuestaEj1(it)), buena), donde, 'respuesta distinta', it);
      const errs = MA.erroresEj1(it);
      ok(errs.length >= 2, donde, 'menos de dos errores con nombre', it);
      errores(donde, errs, buena);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 2) {
      ok(MA.CLASES.includes(it.clase), donde, 'clase desconocida', it);
      for (const c of MA.CLASES) if (c !== it.clase) ok(MA.errorEj2(it, c) !== null, donde, 'una clase falsa no da error', it);
      textos(donde, def, it, idiomas);
    } else {
      const C = COTA_MA3[it.ctx];
      const directa = it.tipo === 'directa';
      ok(directa === ['fruta', 'entradas', 'trabajo', 'raciones', 'grifo'].includes(it.ctx), donde, 'tipo de tabla cambiado', it);
      const ys = it.xs.map(x => (directa ? it.K * x : it.K / x));
      ok(ys.every(Number.isInteger), donde, 'una y no entera', it);
      ok(new Set(it.xs).size === 4 && it.xs.every((x, i) => i === 0 || x > it.xs[i - 1]), donde, 'xs no crecientes o repetidas', it);
      for (const x of it.xs) { ok(entre(x, ...C.x), donde, `realismo: x fuera de cota (${it.ctx})`, it); anota(donde, `${it.ctx} x`, x); }
      if (directa) { ok(entre(it.K, ...C.K), donde, `realismo: constante fuera de cota (${it.ctx})`, it); anota(donde, `${it.ctx} K`, it.K); }
      else for (const y of ys) { ok(entre(y, ...C.y), donde, `realismo: y fuera de cota (${it.ctx})`, it); anota(donde, `${it.ctx} y`, y); }
      const buena = Q(it.modo === 'constante' ? it.K : it.que === 'x' ? it.xs[it.col] : ys[it.col]);
      ok(qEq(aQ(MA.respuestaEj3(it)), buena), donde, 'respuesta distinta', it);
      const errs = MA.erroresEj3(it);
      ok(errs.length >= 2, donde, 'menos de dos errores con nombre', it);
      errores(donde, errs, buena);
      textos(donde, def, it, idiomas, buena);
    }
  });
}

// === 2e-proporcionalidad ====================================================================================================
// Cotas de esta revisión: naranjas 1-3 €/kg (2-15 kg) · cine 4-14 € · trabajo 8-20 €/h · harina 50-125 g por persona ·
// grifo 5-15 L/min · coche 4-9 L/100 km · atleta 1,5-3,3 min por vuelta (90-200 s, regla del 16-10).
const COTA_PR1 = {
  fruta: [1, 3], entradas: [4, 14], trabajo: [8, 20], receta: [50, 125], grifo: [5, 15], coche: [4, 9], vueltas: [1.5, 10 / 3],
};
const PER1 = { coche: 100 };
const COTA_PR2 = { obreros: [2, 40], grifos: [1, 24], amigos: [5, 120], velocidad: [1, 12], paginas: [2, 30], pienso: [2, 40] };
const REL3 = { zanja: ['d', 'd'], obra: ['i', 'i'], impresoras: ['d', 'd'], pienso: ['i', 'd'], embotellado: ['i', 'd'] };
async function proporcionalidad() {
  await recorrer('2e-proporcionalidad', (ej, it, { donde, def, textos: idiomas }) => {
    if (ej === 1) {
      const buena = qDiv(Q(it.b * it.c), Q(it.a));
      ok(esEntero(buena), donde, 'respuesta no entera', it);
      ok(qEq(aQ(PR.respuestaDirecta(it)), buena), donde, 'respuesta distinta', it);
      const tasa = (it.b * (PER1[it.ctx] ?? 1)) / it.a;
      ok(entre(tasa, ...COTA_PR1[it.ctx]), donde, `realismo: tasa fuera de cota (${it.ctx})`, `${JSON.stringify(it)} tasa ${tasa}`);
      anota(donde, `${it.ctx} tasa`, tasa);
      ok(it.a !== it.c, donde, 'a = c', it);
      errores(donde, PR.erroresDirecta(it), buena);
      ok(PR.erroresDirecta(it).length >= 2, donde, 'menos de dos errores', it);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 2) {
      const buena = qDiv(Q(it.a * it.b), Q(it.c));
      ok(esEntero(buena), donde, 'respuesta no entera', it);
      ok(qEq(aQ(PR.respuestaInversa(it)), buena), donde, 'respuesta distinta', it);
      const C = COTA_PR2[it.ctx];
      ok(entre(it.b, ...C) && entre(qNum(buena), ...C), donde, `realismo: fuera de cota (${it.ctx})`, it);
      if (it.ctx === 'amigos') ok(it.a * it.b <= 300, donde, 'realismo: regalo de más de 300 €', it);
      if (it.ctx === 'paginas') ok(it.a * it.b <= 600, donde, 'realismo: libro de más de 600 páginas', it);
      if (it.ctx === 'velocidad') { anota(donde, 'viaje km', it.a * it.b); ok(it.a * it.b <= 1200, donde, 'realismo: viaje de más de 1200 km', it); }
      errores(donde, PR.erroresInversa(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 3) {
      const [r1, r2] = REL3[it.ctx];
      const f = (r, [antes, despues]) => (r === 'd' ? Q(despues, antes) : Q(antes, despues));
      const buena = qMul(qMul(Q(it.u0), f(r1, it.d1)), f(r2, it.d2));
      ok(esEntero(buena), donde, 'respuesta no entera', it);
      ok(qEq(aQ(PR.respuestaCompuesta(it)), buena), donde, 'respuesta distinta', it);
      const x = qNum(buena);
      // Ritmos de antes y de después.
      const ritmo = (u, a, b) => ({
        zanja: u / (a * b), obra: null, impresoras: u / (a * b), pienso: b / (a * u), embotellado: b / (a * u),
      })[it.ctx];
      const COTA = { zanja: [3, 10], impresoras: [10, 40], pienso: [15, 25], embotellado: [100, 300] }[it.ctx];
      if (COTA) {
        for (const [u, a, b] of [[it.u0, it.d1[0], it.d2[0]], [x, it.d1[1], it.d2[1]]]) {
          const rt = ritmo(u, a, b);
          ok(entre(rt, ...COTA), donde, `realismo: ritmo fuera de cota (${it.ctx})`, `${JSON.stringify(it)} ritmo ${rt}`);
          anota(donde, `${it.ctx} ritmo`, rt);
        }
      }
      if (it.ctx === 'obra') { ok(entre(it.u0, 2, 40) && entre(x, 2, 40), donde, 'realismo: obra fuera de 2-40 días', it); anota(donde, 'obra días', x); }
      if (it.ctx === 'pienso' || it.ctx === 'embotellado') anota(donde, `${it.ctx} incógnita`, x);
      errores(donde, PR.erroresCompuesta(it), buena);
      ok(PR.erroresCompuesta(it).length >= 2, donde, 'menos de dos errores', it);
      textos(donde, def, it, idiomas, buena);
    } else {
      ok(it.opciones.length === 4 && new Set(it.opciones).size === 4, donde, 'no son cuatro opciones distintas', it);
      ok(it.opciones.filter(o => o === it.metodo).length === 1, donde, 'la buena no está una vez', it);
      if (['porcentaje', 'reparto', 'escala'].includes(it.metodo)) ok(!it.opciones.includes('directa'), donde, '«directa» ofrecida en un problema que también se resuelve con ella', it);
      for (const o of it.opciones) if (o !== it.metodo) ok(PR.errorMetodoElegido(it, o) !== null && errorValido(PR.errorMetodoElegido(it, o)), donde, 'error del método no válido', o);
      const s = it.sub;
      if (it.metodo === 'escala' && s.tpl === 'mapa') { const km = (s.E * s.d) / 100000; anota(donde, 'mapa km', km); ok(km >= 2, donde, 'realismo: dos ciudades a menos de 2 km', s); }
      if (it.metodo === 'reparto' && s.tpl === 'loteria') ok(!/décimo/.test(plano(def.enunciado(it, ctx('es')))), donde, 'realismo: «un décimo» con lo que ponen tres amigos', s);
      textos(donde, def, it, idiomas);
    }
  });
}
// Aviso de la lotería: solo una vez, no por ítem (el texto se arregla aparte).
const yaLoteria = new Set();

// === 2e-porcentajes ===========================================================================================================
async function porcentajes() {
  await recorrer('2e-porcentajes', (ej, it, { donde, def, textos: idiomas }) => {
    if (ej === 1) {
      const buena = it.tpl === 'pct-dec' ? Q(it.t, 1000) : it.tpl === 'dec-pct' ? Q(it.t, 10) : Q(100 * it.n, it.d);
      ok(qEq(aQ(PC.respuesta1(it)), buena), donde, 'respuesta distinta', it);
      ok(cifras(buena, 4), donde, 'respuesta con más de 4 decimales', it);
      errores(donde, PC.errores1(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 2) {
      const buena = it.tpl === 'mas' ? Q(it.t, 1000) : Q(it.t);
      const buenas = it.opciones.filter(o => o.error === null);
      ok(buenas.length === 1 && qEq(aQ(buenas[0].r), buena), donde, 'la opción buena no es una o no vale lo que debe', it);
      const vals = it.opciones.map(o => aQ(o.r));
      ok(vals.every((v, i) => vals.every((w, j) => i === j || !qEq(v, w))), donde, 'dos opciones con el mismo valor', it);
      if (it.tpl === 'menos') ok(entre(it.t, 1, 9), donde, 'menos de 1: fuera de 0,1-0,9 %', it);
      else ok(it.t > 1000 && it.t <= 3000, donde, 'más de 100: fuera de cota', it);
      for (const idioma of idiomas) {
        revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma);
        revisarTexto(`${donde} «No lo sé»`, def.explicacion(it, ctx(idioma)), idioma);
      }
    } else if (ej === 3) {
      const buena = Q(it.A * it.t, 1000);
      ok(esEntero(buena), donde, 'respuesta no entera', it);
      ok(qEq(aQ(PC.respuesta3(it)), buena), donde, 'respuesta distinta', it);
      const p = it.t / 10;
      const COTA = { tienda: [200, 2000, 2.5, 80], banco: [1000, 20000, 0.5, 4], municipio: [2000, 80000, 10, 35], embalse: [100, 900, 5, 95], museo: [1000, 50000, 110, 200], fabrica: [500, 5000, 110, 250] }[it.ctx];
      ok(entre(it.A, COTA[0], COTA[1]) && entre(p, COTA[2], COTA[3]), donde, `realismo: fuera de cota (${it.ctx})`, it);
      errores(donde, PC.errores3(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else {
      const buena = it.tpl === 'total' ? qDiv(Q(it.a * 100), Q(it.p)) : Q(100 * it.a, it.T);
      ok(qEq(aQ(PC.respuesta4(it)), buena), donde, 'respuesta distinta', it);
      if (it.tpl === 'total') ok(qEq(buena, Q(it.T)), donde, 'el total no es T', it);
      ok(cifras(buena, 1), donde, 'respuesta con más de una cifra decimal', it);
      if (it.tpl === 'parte') ok(entre(qNum(buena), 5, 95), donde, 'parte fuera de 5-95 %', it);
      if (it.ctx === 'bici') { anota(donde, 'bici €', it.T); ok(entre(it.T, 100, 1500), donde, 'realismo: bici', it); }
      errores(donde, PC.errores4(it), buena);
      textos(donde, def, it, idiomas, buena);
    }
  });
}

// === 2e-variaciones ============================================================================================================
// Cotas de esta revisión por el objeto que nombra el enunciado (lo que cuesta de verdad).
const COTA_VA1 = { sueldo: [900, 3000], alquiler: [400, 1500], entrada: [8, 60], poblacion: [2000, 80000], rebajas: [20, 300], movil: [150, 900], consumo: [80, 250], socios: [200, 2000] };
const COTA_VA2 = { sueldo: [900, 3000], entradas: [200, 2000], rebajas: [30, 200], poblacion: [2000, 80000] };
const COTA_VA3 = { precio: [10, 80], sueldo: [900, 3000], visitas: [1000, 20000], rebajas: [10, 60], poblacion: [5000, 90000], consumo: [80, 250] };
async function variaciones() {
  await recorrer('2e-variaciones', (ej, it, { donde, def, textos: idiomas }) => {
    const idx = (s, p) => Q(100 + s * p, 100);
    if (ej === 1) {
      const buena = it.tpl === 'indice' ? idx(it.s, it.p) : qMul(Q(it.A), idx(it.s, it.p));
      ok(qEq(aQ(VA.respuesta1(it)), buena), donde, 'respuesta distinta', it);
      if (it.tpl === 'final') {
        ok(entre(it.A, ...COTA_VA1[it.ctx]), donde, `realismo: cantidad fuera de cota (${it.ctx})`, it);
        anota(donde, `${it.ctx} A`, it.A);
        if (['poblacion', 'socios'].includes(it.ctx)) ok(esEntero(buena), donde, 'personas no enteras', it);
        ok(cifras(buena, 2), donde, 'más de dos decimales', it);
      }
      errores(donde, VA.errores1(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 2) {
      const F = qMul(Q(it.I), idx(it.s, it.p));
      ok(qEq(aQ(it.F), F), donde, 'la final no es I · índice', it);
      const buena = qDiv(F, idx(it.s, it.p));
      ok(qEq(buena, Q(it.I)), donde, 'la inicial no sale', it);
      ok(entre(it.I, ...COTA_VA2[it.ctx]), donde, `realismo: inicial fuera de cota (${it.ctx})`, it);
      anota(donde, `${it.ctx} I`, it.I);
      if (it.ctx !== 'sueldo' && it.ctx !== 'rebajas') ok(esEntero(F), donde, 'personas o entradas no enteras', it);
      ok(cifras(F, 2), donde, 'final con más de dos decimales', it);
      errores(donde, VA.errores2(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 3) {
      const F = qMul(Q(it.I), idx(it.s, it.p));
      ok(qEq(aQ(it.F), F), donde, 'la final no es I · índice', it);
      const buena = Q(it.p);
      const recal = qMul(Q(100), it.s > 0 ? qSub(qDiv(F, Q(it.I)), Q(1)) : qSub(Q(1), qDiv(F, Q(it.I))));
      ok(qEq(recal, buena), donde, 'el porcentaje no sale de I y F', it);
      ok(entre(it.I, ...COTA_VA3[it.ctx]), donde, `realismo: inicial fuera de cota (${it.ctx})`, it);
      anota(donde, `${it.ctx} I`, it.I);
      if (['visitas', 'poblacion'].includes(it.ctx)) ok(esEntero(F), donde, 'visitas o personas no enteras', it);
      errores(donde, VA.errores3(it), buena);
      textos(donde, def, it, idiomas, buena);
    } else {
      const t = qMul(idx(it.s1, it.p1), idx(it.s2, it.p2));
      const buena = it.tpl === 'indice' ? t : qMul(Q(100), t.n > t.d ? qSub(t, Q(1)) : qSub(Q(1), t));
      ok(qEq(aQ(VA.respuesta4(it)), buena), donde, 'respuesta distinta', it);
      ok(!qEq(t, Q(1)), donde, 'índice total 1', it);
      errores(donde, VA.errores4(it), buena);
      textos(donde, def, it, idiomas, buena);
    }
  });
}

// === 2e-repartos-y-escalas ======================================================================================================
const MUJERES = new Set(['Nora', 'Vera', 'Alma', 'Irene', 'Olga', 'Elsa', 'Rita', 'Maya']);
const COTA_RE3 = { mapa: [1, 150], piso: [3, 9], coche: [3.4, 5.6], torre: [20, 200] };
async function repartos() {
  await recorrer('2e-repartos-y-escalas', (ej, it, { donde, def, textos: idiomas }) => {
    if (ej === 1) {
      const total = it.k * it.razones.reduce((a, b) => a + b, 0);
      const partes = it.razones.map(r => Q(it.k * r));
      ok(RE.respuestaEj1(it).every((v, i) => qEq(aQ(v), partes[i])), donde, 'partes distintas', it);
      ok(RE.esAciertoEj1(it, RE.respuestaEj1(it)), donde, 'la buena no es acierto', it);
      for (const e of RE.erroresEj1(it)) {
        ok(!RE.esAciertoEj1(it, e.valores), donde, 'un error con nombre es acierto', e.id);
        ok(errorValido(e.id) === e.id, donde, 'id de error no válido', e.id);
      }
      ok(entre(total, ...RE.CONTEXTOS_EJ1[it.ctx].total), donde, 'total fuera de cota', it);
      anota(donde, `${it.ctx} total`, total);
      if (it.nombres.every(n => MUJERES.has(n))) {
        const es = plano(def.enunciado(it, ctx('es')));
        ok(!/cada uno\b/.test(es), donde, '«cada uno» con todas las personas mujeres', es);
      }
      for (const idioma of idiomas) {
        revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma);
        const ex = def.explicacion(it, ctx(idioma));
        revisarTexto(`${donde} «No lo sé»`, ex, idioma);
        const p = plano(ex);
        for (const [i, v] of partes.entries()) ok(p.includes(`${it.nombres[i]}: ${v.n}`) || p.includes(`${it.nombres[i]}: €${v.n}`), donde, `el «No lo sé» no da la parte de ${i + 1} (${idioma})`, p);
      }
    } else if (ej === 2) {
      // Inversa: a cada uno le toca T · (1/a) / (1/a + 1/b) = T · b / (a + b).
      const total = RE.totalEj2(it);
      const buena = qDiv(Q(total * it.b), Q(it.a + it.b));
      ok(qEq(aQ(RE.respuestaEj2(it)), buena), donde, 'respuesta distinta', it);
      ok(entre(total, 60, 900), donde, 'total fuera de cota', it);
      if (it.ctx === 'tiempo') ok(entre(it.a, 5, 60) && entre(it.b, 5, 60), donde, 'realismo: tiempos fuera de 5-60 min', it);
      errores(donde, RE.erroresEj2(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 3) {
      const C = RE.CONTEXTOS_EJ3[it.ctx];
      const real = qDiv(Q(it.cm * it.n), Q(C.f));
      ok(entre(qNum(real), ...COTA_RE3[it.ctx]), donde, `realismo: medida real fuera de cota (${it.ctx})`, `${JSON.stringify(it)} real ${qNum(real)}`);
      anota(donde, `${it.ctx} real`, qNum(real));
      const buena = it.sentido === 'real' ? real : Q(it.cm);
      ok(qEq(aQ(RE.respuestaEj3(it)), buena), donde, 'respuesta distinta', it);
      errores(donde, RE.erroresEj3(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    } else {
      const d = Q(it.v * it.T, 60);
      ok(esEntero(d), donde, 'distancia no entera', it);
      const buena = it.tipo === 'distancia' ? d : it.tipo === 'tiempo' ? Q(it.T) : Q(it.v);
      ok(qEq(aQ(RE.respuestaEj4(it)), buena), donde, 'respuesta distinta', it);
      const V = RE.VEHICULOS_EJ4[it.veh];
      ok(entre(it.v, ...V.v) && qNum(d) <= V.maxD, donde, `realismo: fuera de cota (${it.veh})`, it);
      anota(donde, `${it.veh} min`, it.T);
      errores(donde, RE.erroresEj4(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    }
  });
}

// === 2e-compras-y-facturas ======================================================================================================
const gapsEj4 = [];
async function compras() {
  await recorrer('2e-compras-y-facturas', (ej, it, { donde, def, textos: idiomas }) => {
    if (ej === 1) {
      const ext = Q(it.e * it.r, 100);
      const buena = it.sentido === 'aMoneda' ? ext : Q(it.e);
      ok(qEq(aQ(CO.respuestaEj1(it)), buena), donde, 'respuesta distinta', it);
      ok(entre(it.r, ...CO.MONEDAS_EJ1[it.moneda].r), donde, 'tipo de cambio fuera de cota', it);
      errores(donde, CO.erroresEj1(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 2) {
      const con = Q(it.b * (100 + it.p), 100);
      const buena = it.sentido === 'con' ? con : Q(it.b);
      ok(qEq(aQ(CO.respuestaEj2(it)), buena), donde, 'respuesta distinta', it);
      const IVA = { zapatillas: 21, movil: 21, menu: 10, hotel: 10, libro: 4, fruta: 4 }[it.ctx];
      ok(it.p === IVA, donde, 'IVA que no es el de España para ese producto', it);
      errores(donde, CO.erroresEj2(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    } else if (ej === 3) {
      const p = { luz: 21, agua: 10, movil: 21 }[it.tipo];
      const variable = it.tipo === 'luz' ? it.kwh * it.pc : it.tipo === 'agua' ? it.m3 * it.pc : it.gb * it.pgb * 100;
      const base = (it.tipo === 'movil' ? it.cuota * 100 - it.desc * 100 : it.fija * 100) + variable;
      const iva = Q(base * p, 100);
      ok(esEntero(iva), donde, 'IVA no exacto en céntimos', it);
      const total = qAdd(Q(base), iva);
      const buena = qDiv(it.pregunta === 'total' ? total : it.pregunta === 'iva' ? iva : Q(variable), Q(100));
      ok(qEq(aQ(CO.respuestaEj3(it)), buena), donde, 'respuesta distinta', it);
      ok(base > 0, donde, 'base no positiva', it);
      anota(donde, `${it.tipo} total €`, qNum(total) / 100);
      errores(donde, CO.erroresEj3(it), buena, e => aQ(e.valor));
      textos(donde, def, it, idiomas, buena);
    } else {
      const u = it.ofertas.map(o => Q(o.T, o.n));
      const min = u.reduce((m, x, i) => (qNum(x) < qNum(u[m]) ? i : m), 0);
      ok(u.filter(x => qEq(x, u[min])).length === 1, donde, 'dos ofertas con el precio por unidad más bajo', it);
      ok(CO.correctaEj4(it) === min, donde, 'la buena no es la más barata por unidad', it);
      const orden = u.map(qNum).sort((a, b) => a - b);
      gapsEj4.push({ cent: orden[1] - orden[0], rel: (orden[1] - orden[0]) / orden[0] });
      for (const o of it.ofertas) anota(donde, `${it.ctx} unidad cént.`, o.T / o.n);
      for (const idioma of idiomas) {
        revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma);
        revisarTexto(`${donde} «No lo sé»`, def.explicacion(it, ctx(idioma)), idioma);
      }
    }
  });
}

// === 2e-leelo-pro y 2e-errores-pro ===============================================================================================
async function leelo() {
  await recorrer('2e-leelo-pro', (ej, it, { donde, def, textos: idiomas }) => {
    ok(it.opciones.length === 4, donde, 'no son cuatro opciones', it);
    ok(it.opciones.filter(o => o.correcta).length === 1, donde, 'no hay una sola buena', it);
    ok(new Set(it.opciones.map(o => o.texto)).size === 4, donde, 'dos opciones con el mismo texto', it);
    for (const o of it.opciones) if (!o.correcta) ok(errorValido(o.error) === o.error, donde, 'error no válido', o.error);
    if (ej === 2) {
      const F = LE.FORMAS[it.forma];
      const vals = it.opciones.map(o => F.valor(o.tupla));
      ok(new Set(vals).size === 4, donde, 'dos opciones con el mismo valor', it);
      ok(F.valor(it.opciones.find(o => o.correcta).tupla) === F.valor(it.tupla), donde, 'la buena no es la del ítem', it);
    }
    if (ej === 3 && it.d.tipo === 'SC') {
      const km = (it.d.N * it.d.c) / 100000;
      anota(donde, 'SC km', km);
      ok(km >= 2, donde, 'realismo: dos ciudades a menos de 2 km', it.d);
    }
    if (ej === 3) ok(!/half a bike|media bici/.test(it.opciones.map(o => o.texto).join(' ') + it.notacion), donde, 'realismo: «media bici»', it.consigna);
    if (ej === 4) {
      const f = plano(it.textoFrase);
      if (it.frase === 'iva-incluido') ok(/^A book/.test(f) ? it.d.r === 4 && it.d.m <= 60 : true, donde, 'realismo: un libro con IVA que no es el 4 % o de más de 60 €', f);
    }
    for (const idioma of idiomas) {
      revisarTexto(`${donde} enunciado`, def.enunciado(it, ctx(idioma)), idioma, { mezcla: true });
      revisarTexto(`${donde} «No lo sé»`, def.explicacion(it, ctx(idioma)), idioma, { mezcla: true });
    }
  });
}
async function errores_pro() {
  await recorrer('2e-errores-pro', (ej, it, { donde, def, textos: idiomas }) => {
    const buenas = it.opciones.filter(o => o.error === null);
    ok(buenas.length === 1 && it.opciones[it.correcta].error === null, donde, 'no hay una sola buena', it);
    const vals = it.opciones.map(o => aQ(o.valor));
    ok(vals.every((v, i) => vals.every((w, j) => i === j || !qEq(v, w))), donde, 'dos opciones con el mismo valor', it);
    ok(new Set(it.opciones.map(o => o.error)).size === 4, donde, 'dos errores iguales', it);
    for (const v of vals) ok(cifras(v, 3), donde, 'opción con más de 3 decimales', it);
    // La buena, por el camino propio de la práctica de origen.
    const o = ER.originalDe(it);
    let buena;
    if (ej === 1) buena = Q(o.t[o.falta]);
    else if (ej === 2) buena = it.sub === 1 ? Q(o.b * o.c, o.a) : Q(o.a * o.b, o.c);
    else if (ej === 3) buena = it.sub === 1 ? Q(o.A * o.t, 1000) : o.tpl === 'indice' ? Q(100 + o.s * o.p, 100) : Q(o.A * (100 + o.s * o.p), 100);
    else buena = it.sub === 1 ? Q(o.I) : Q(o.p);
    ok(qEq(vals[it.correcta], buena), donde, 'la buena no vale lo que debe', it);
    for (const op of it.opciones) if (op.error) ok(errorValido(op.error) === op.error && ER.nombreError(op.error), donde, 'error sin nombre', op.error);
    textos(donde, def, it, idiomas, buena);
  });
}

const t0 = Date.now();
await magnitudes();
await proporcionalidad();
await porcentajes();
await variaciones();
await repartos();
await compras();
await leelo();
await errores_pro();
void yaLoteria;

console.log(`Barrido P2E 77: ${N} ítems por ejercicio (31 ejercicios), ${(Date.now() - t0) / 1000} s`);
const lista = [...fallos.entries()].sort((a, b) => b[1] - a[1]);
console.log(`\nFALLOS: ${lista.length} tipos, ${lista.reduce((s, [, n]) => s + n, 0)} casos`);
for (const [k, n] of lista) console.log(`- ${k}: ${n}\n    p. ej. ${muestras.get(k)}`);
console.log('\nVARIEDAD (ítem más repetido en los 3000 primeros):');
for (const v of variedadRes) console.log(`- ${v.donde}: ${v.pct.toFixed(1)} % (${v.distintos} distintos)`);
console.log('\nRANGOS vistos:');
for (const [k, [a, b]] of rangos) console.log(`- ${k}: ${Math.round(a * 1000) / 1000} – ${Math.round(b * 1000) / 1000}`);
if (gapsEj4.length) {
  const g = gapsEj4.map(x => x.cent).sort((a, b) => a - b);
  const r = gapsEj4.map(x => x.rel).sort((a, b) => a - b);
  const pct = q => g[Math.floor(q * (g.length - 1))];
  console.log(`\nOfertas (ej. 4): diferencia entre la más barata por unidad y la siguiente, en céntimos: mínimo ${g[0].toFixed(2)}, p5 ${pct(0.05).toFixed(2)}, mediana ${pct(0.5).toFixed(2)}; relativa mínima ${(100 * r[0]).toFixed(2)} %; menos de 1 céntimo en ${g.filter(x => x < 1).length} de ${g.length}`);
}
process.exitCode = lista.length ? 1 : 0;
