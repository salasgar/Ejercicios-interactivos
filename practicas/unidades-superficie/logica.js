// Práctica «Unidades de superficie» (unidad 8, sesión 5; PU2, tarea 260): puro, sin DOM.
// Ejercicios: 1 ¿por cuánto se multiplica?, 2 cambia de unidad (m², dm², cm²), 3 la hectárea, 4 ¿cuál es mayor?
// Destrezas: U8-2C-02 (ejercicios 1, 2 y 4) y U8-2C-03 (ejercicio 3 y las parejas con ha del 4). Todo es exacto con Fraccion.
// Sin km², mm², dam² ni hm² (acta de la U8): la escalera es m² → dm² → cm², y la hectárea aparte.

import { cantidad, deTexto, mismoValor, huella } from '../_comun/proporcion.js';
import { Fraccion } from '../_comun/fracciones.js';

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const num = x => Number(x.num) / Number(x.den);
const signo = x => Math.sign(Number(x.num));

// ─── Las unidades ────────────────────────────────────────────────────────────────────────────────

export const ESCALON = ['m²', 'dm²', 'cm²'];
const POS = { 'm²': 0, 'dm²': 1, 'cm²': 2 };
export const saltos = (de, a) => Math.abs(POS[de] - POS[a]);
export const baja = (de, a) => POS[a] > POS[de];
/** Por cuánto se multiplica (baja) o se divide (sube) el número: 100 por cada salto. */
export const razon = (de, a) => 100 ** saltos(de, a);
export const convertir = (x, de, a) => (baja(de, a) ? x.multiplicar(F(razon(de, a))) : x.dividir(F(razon(de, a)))).simplificar();
export const M2_POR_HA = 10000;

/** Número de decimales de un decimal exacto (12 como tope). */
export function decimales(x) {
  let d = 0, f = x;
  while (!f.esEntera() && d < 12) { f = f.multiplicar(10).simplificar(); d++; }
  return d;
}
const EN = (x, u) => cantidad(x, u);

// ─── Reserva: casos de la hoja (en claro) y del examen (por huella) ──────────────────────────────
// Las cantidades de la hoja 2 del paquete: no sale ninguna cantidad que valga lo mismo (5 m² = 500 dm²), en
// ninguna de las dos posiciones. Los casos de examen, por huella del caso normalizado por valor; al escribirla
// no existía todavía el fichero de casos del examen 2, y la tarea 272 lo coteja.

export const CASOS_HOJA = [
  [6, 1, 'm²'], [19, 2, 'm²'], [27000, 1, 'cm²'], [480, 1, 'dm²'], [5, 1, 'm²'], [8, 1, 'm²'], [3500, 1, 'cm²'],
  [35, 100, 'm²'], [3, 1, 'ha'], [2, 5, 'ha'], [4, 10, 'ha'], [35000, 1, 'm²'], [7700, 1, 'm²'], [77, 100, 'ha'],
  [14, 1, 'm²'], [25, 100, 'm²'],
].map(([n, d, u]) => ({ x: F(n, d), u }));
export const HUELLAS_EXAMEN = new Set([
  '10h6e8c', '10u0kty', '11a8mp7', '11aj8jg', '11jceqc', '120nf9k', '12zjdni', '134c1qa', '135boas', '13tp2hw',
  '14szthp', '14yunkf', '150uc5l', '1534154', '156s3ty', '15b7bnv', '16bq5tq', '16femtu', '16gmicf', '173fzyo',
  '189knk0', '19jcpit', '19z42ea', '1a4mx96', '1b1perh', '1b64hl0', '1buveyv', '1c9i3vn', '1cfvd5q', '1cnv2g6',
  '1csifac', '1cuaarv', '1emu9pg', '1encrlt', '1endc3g', '1eooroo', '1eyysuc', '1f04o39', '1f761xq', '1fbktqo',
  '1gb0nc4', '1gels3t', '1ghanh0', '1ghlg4c', '1gk00mv', '1gl8s1o', '1gzwzpo', '1htuym1', '1hvsdwm', '1hyei4',
  '1idyq6e', '1ig45ns', '1ikc8rx', '1ikoq6k', '1jca0e1', '1jsg7v9', '1jvvc6p', '1k24l6f', '1khckfg', '1kuxcig',
  '1l5bg2z', '1l7vx8e', '1lfopy', '1lizr7c', '1lrk2vc', '1m05tbo', '1m0ymtm', '1mfdj24', '1mlj83r', '1mqlhi4',
  '1n1uds4', '1n4ztxy', '1nlf74g', '1nze446', '1o03rbs', '1o0m1z2', '1ogw7mu', '1ohl1j3', '1p28n7q', '1qips5m',
  '1qtfeqs', '1qtixw4', '1r980fd', '1rmgxp1', '1s7ppys', '1t0e898', '1t1145y', '1th84zc', '1tjaqg4', '1uxzj4m',
  '1v8uag0', '1vcp8qx', '1w9lse6', '1w9uzbq', '1woq2hb', '1wwbqjc', '1x5p0wo', '1xf4ho7', '1xfl9ar', '1xx7a3i',
  '1yged0e', '1yorxyw', '21o0xf', '2boehm', '2ilyii', '2moaai', '2s7pwm', '2v7kw', '3vwid4', '42qjdb', '45sqfi',
  '4851il', '4c14em', '4fww8d', '4ixdte', '4vy1pt', '55vq8e', '5nlu53', '5wuxjr', '64j7q6', '6jioi0', '6rn6ck',
  '71ph18', '73ebyn', '7vahzg', '8kht98', '9299a6', '9p7t5w', 'adb4k9', 'ae14ig', 'asrnja', 'aubepo', 'b13iy9',
  'bqh6ay', 'bypwo6', 'c5yogi', 'cpg78i', 'cw8xac', 'd02ueo', 'd8hxga', 'dgtzwc', 'dlj4cv', 'dmr11s', 'dopc5i',
  'enzi02', 'fp32w6', 'g2anz7', 'g9zyra', 'glia4n', 'hhcck2', 'hk3cii', 'i47j1', 'ifv6s', 'itzkcc', 'j7xeg3', 'jc5wi7',
  'jrj7is', 'k0gmrg', 'kb3sp2', 'kfx0v', 'kul2pm', 'm5gnb8', 'nbkbtk', 'nvdupk', 'ofgmcc', 'p34bka', 'p454g1',
  'p9wpfg', 'pq71o8', 'q2962o', 'r9dbju', 'rl596y', 's3b1j2', 's9hz44', 'stfyb6', 'to7rxy', 'u137md', 'u18skl',
  'uyf7nr', 'uyku5q', 'vq8e5i', 'vrlzng', 'vw45y6', 'wbapfz', 'wt832o', 'xi325x', 'xn9x3g', 'xwsbn3', 'y8z5w',
  'yd8j84', 'ydp9d2', 'yhhfsc', 'yygfdc', 'z5srja', 'z7tqtk',
  // Tarea 295 (30-12-2026): el examen 3, el cuestionario 2 y las cadenas enteras de los finales del bloque A (también el
  // salto de dos escalones), cotejados con todo el papel de la U8; las hojas 3-6 y el final B no traen cambios de unidad.
  '1049hpy', '105x2nn', '10hidxl', '10ixsjm', '11xy51u', '12l64bm', '13dsb4r', '15gvg8b', '17ecg86', '17nvond',
  '17z65o4', '1ar4d5y', '1ax5jsj', '1bcess7', '1c5hpif', '1d2619w', '1e80fn6', '1ez72pc', '1f99954', '1fbhmzk',
  '1hhlewo', '1hl41j8', '1iq42qr', '1iq5yfn', '1jptfty', '1kc50p2', '1khp382', '1kkbja2', '1ktt65p', '1lgrame',
  '1lmhlgo', '1m614m8', '1n9op9a', '1nns27o', '1nqoqkc', '1nt1frq', '1nv95y9', '1os57dl', '1pbqrpk', '1rqby1m',
  '1s2d95w', '1t0mk5u', '1tn54xo', '1v3fu08', '1xjl8kv', '1xw493e', '2bl0au', '35qd2i', '387vye', '3xkspu',
  '424ams', '54jhpa', '5y9ieq', '6okgyu', '6zep5', '75fwba', '7edrkk', '7yn6qs', '7zre22', '90lqtx',
  '9r6blr', '9w9fqa', '9yvimu', 'b0voxm', 'b9u1oh', 'chknk', 'cw96u5', 'dy0yo7', 'eot4k4', 'fz7q3q',
  'gyzqxh', 'hn8478', 'hnl2u6', 'hq0c6j', 'hxmua5', 'ib1z9w', 'ibr92q', 'ifyanb', 'iime9v', 'imbj1g',
  'iqjv6u', 'ji98l5', 'jo2cul', 'lic5tq', 'lpeqxe', 'm0jpi8', 'mnnq9j', 'mqepuh', 'njy02e', 'o30nzp',
  'o8akxw', 'p6yaec', 'qb0ae', 'qcipoc', 'qwwbwm', 'r2cuzf', 'rl7umq', 'so2exd', 'sx57n8', 't0wapw',
  'uwtrry', 'xgg6mp', 'ylp2jy', 'yy911j', 'za8jsd', 'zvxzj7',
]);

const cantidadesDe = it => (it.tipo === 'comparar' ? [EN(it.izq.x, it.izq.u), EN(it.der.x, it.der.u)] : [EN(it.x, it.de)]);
const base = q => q.valorBase();
/** El caso normalizado por valor (y, en las parejas, sin importar el orden). */
export function claveExamen(it) {
  if (it.tipo === 'comparar') {
    const [p, q] = cantidadesDe(it).map(c => `${base(c).num}/${base(c).den}`).sort();
    return `sup|comparar|${p}|${q}`;
  }
  const b = base(EN(it.x, it.de));
  return `sup|${it.tipo}|${it.de}|${it.a}|${b.num}/${b.den}`;
}
export function esReservado(it) {
  if (cantidadesDe(it).some(q => CASOS_HOJA.some(c => mismoValor(q, EN(c.x, c.u))))) return true;
  return HUELLAS_EXAMEN.has(huella(claveExamen(it)));
}

// ─── Leer lo que teclea el alumno ────────────────────────────────────────────────────────────────

export function leerMedida(texto, unidad, idioma) {
  try { return deTexto(texto, { unidad, idioma }); } catch (e) { return null; }
}
const valida = v => v !== null && v !== undefined && v !== false;
const igual = (leido, fr, u) => valida(leido) && mismoValor(leido, EN(fr, u));
/** null si lo leído es la solución; el id del primer candidato con ese valor; si no, 'otra-respuesta'. */
export function clasificar(leido, bueno, candidatos, u) {
  if (!valida(leido)) return 'otra-respuesta';
  if (igual(leido, bueno, u)) return null;
  for (const [id, v] of candidatos) if (v && !v.equals(bueno) && igual(leido, v, u)) return id;
  return 'otra-respuesta';
}
/** ¿Es lo mismo que la solución pero escrito en otra unidad? (ni fallo ni acierto: se avisa). */
export const esOtraUnidad = (leido, bueno, u) => valida(leido) && leido.unidad !== u && igual(leido, bueno, u);

// ─── Datos de un cambio m² · dm² · cm² ───────────────────────────────────────────────────────────

const RES_MAX = 1000000;

/** x en `de`, con una a tres cifras significativas, para pasarlo a `a`: bajando, resultado entero; subiendo, de dos decimales como mucho. */
function datoCambio(rng, de, a) {
  const k = saltos(de, a);
  if (baja(de, a)) {
    const d = rng.elegir(k === 1 ? [0, 0, 0, 1, 2] : [0, 0, 0, 1]);
    const tope = k === 1 ? 999 : 99;
    const m = d === 0 ? rng.entero(1, tope) : rng.elegir([...Array(88).keys()].map(i => i + 12).filter(v => v % 10 !== 0));
    return F(m, 10 ** d);
  }
  const m = rng.entero(1, rng.elegir([9, 99, 99, 999]));
  return F(k === 1 ? m * rng.elegir([1, 10, 10, 100]) : m * 100);
}

function elegirPareja(rng, k, sentido) {
  const pool = [];
  for (const de of ESCALON) for (const a of ESCALON) if (saltos(de, a) === k && baja(de, a) === (sentido === 'baja')) pool.push([de, a]);
  return rng.elegir(pool);
}

/** Un cambio: 1 o 2 saltos a partes iguales, bajando o subiendo a partes iguales; sin reservar. */
export function generarCambio(rng, { tipo = 'cambio' } = {}) {
  for (let i = 0; i < 4000; i++) {
    const k = rng.azar() < 0.5 ? 1 : 2, sentido = rng.azar() < 0.5 ? 'baja' : 'sube';
    const [de, a] = elegirPareja(rng, k, sentido);
    const x = datoCambio(rng, de, a), res = convertir(x, de, a);
    if (num(res) > RES_MAX || num(res) < 0.01 || decimales(res) > 2 || decimales(x) > 2) continue;
    const it = { tipo, de, a, x, res };
    if (!esReservado(it)) return it;
  }
  throw new Error('generarCambio: sin datos');
}
export const claveCambio = it => `${it.de}|${it.a}|${it.x.num}/${it.x.den}`;
export const respuestaCambio = it => EN(it.res, it.a);

/** Lo que dan los errores típicos de un cambio, en la unidad de llegada (los ids son los de ERRORES_TIPICOS de la base). */
export function fallosCambio(it) {
  const { de, a, x } = it, k = saltos(de, a), sube = !baja(de, a);
  const f = [];
  if (k === 2) f.push(['un-solo-salto', sube ? x.dividir(F(100)).simplificar() : x.multiplicar(F(100))]);
  if (k === 1) f.push(['superficie-por-diez', sube ? x.dividir(F(10)).simplificar() : x.multiplicar(F(10))]);
  f.push(['subir-por-bajar', sube ? x.multiplicar(F(razon(de, a))) : x.dividir(F(razon(de, a))).simplificar()]);
  return f;
}
export function errorCambio(it, texto, idioma = 'es') {
  return clasificar(leerMedida(texto, it.a, idioma), it.res, fallosCambio(it), it.a);
}

// ─── Ejercicio 1: ¿por cuánto se multiplica? ─────────────────────────────────────────────────────

export const OPCIONES_RAZON = [10, 100, 1000, 10000];
const ERROR_RAZON = {
  1: { 10: 'superficie-por-diez', 1000: 'mil-en-vez-de-cien', 10000: 'dos-saltos-con-un-escalon' },
  2: { 10: 'diez-con-dos-escalones', 100: 'un-solo-salto', 1000: 'saltos-de-longitud-mal-contados' },
};
/** Un cambio de uno o dos escalones; con un escalón, casi siempre con la figura del cuadrado partido en 10 por 10. */
export function generarRazon(rng) {
  for (let i = 0; i < 2000; i++) {
    const it = generarCambio(rng, { tipo: 'razon' });
    const un = saltos(it.de, it.a) === 1;
    if (un !== (rng.azar() < 0.55)) continue;
    const figura = un && rng.azar() < 0.9;
    return { ...it, figura, buena: razon(it.de, it.a) };
  }
  throw new Error('generarRazon: sin datos');
}
export const claveRazon = it => `${claveCambio(it)}|${it.figura}`;
export const respuestaRazon = it => it.buena;
export const errorRazon = (it, valor) => (valor === it.buena ? null : ERROR_RAZON[saltos(it.de, it.a)][valor] ?? 'otra-respuesta');
/** Los lados de la figura: el cuadrado de 1 unidad de lado partido en 10 por 10 de la unidad siguiente. */
export const LADOS = { 'm²': ['1 m', '1 dm'], 'dm²': ['1 dm', '1 cm'] };
export const ladosFigura = it => LADOS[baja(it.de, it.a) ? it.de : it.a];

// ─── Ejercicio 2: cambia de unidad ───────────────────────────────────────────────────────────────

export const generarCambioUnidad = rng => generarCambio(rng);

// ─── Ejercicio 3: la hectárea ────────────────────────────────────────────────────────────────────
// Cada contexto, con su cota creíble en hectáreas (acta: parcela o huerto, de 0,1 a 50 ha).

export const CONTEXTOS_HA = [
  { id: 'olivar', min: F(1), max: F(50), es: ['Un olivar ocupa', 'Un olivar mide'], en: ['An olive grove covers', 'An olive grove measures'] },
  { id: 'huerto', min: F(1, 10), max: F(3), es: ['Un huerto ocupa', 'Un huerto mide'], en: ['A vegetable garden covers', 'A vegetable garden measures'] },
  { id: 'finca', min: F(5), max: F(50), es: ['Una finca ocupa', 'Una finca mide'], en: ['A farm covers', 'A farm measures'] },
  { id: 'parque', min: F(1, 2), max: F(30), es: ['Un parque ocupa', 'Un parque mide'], en: ['A park covers', 'A park measures'] },
  { id: 'vinedo', min: F(1), max: F(40), es: ['Un viñedo ocupa', 'Un viñedo mide'], en: ['A vineyard covers', 'A vineyard measures'] },
  { id: 'trigo', min: F(2), max: F(50), es: ['Un campo de trigo ocupa', 'Un campo de trigo mide'], en: ['A wheat field covers', 'A wheat field measures'] },
];

/** Hectáreas de 0,1 a 50 con uno o dos decimales como mucho; con `ctx`, dentro de su cota. */
function hectareas(rng, ctx) {
  const lo = ctx ? ctx.min : F(1, 10), hi = ctx ? ctx.max : F(50);
  for (let i = 0; i < 500; i++) {
    const d = rng.elegir([0, 1, 1, 2]);
    const p = 10 ** d, m = rng.entero(Math.ceil(num(lo) * p), Math.floor(num(hi) * p));
    const x = F(m, p);
    if (decimales(x) <= d && !(d > 0 && m % 10 === 0)) return x;
  }
  return F(5, 2);
}

export function generarHectarea(rng) {
  for (let i = 0; i < 2000; i++) {
    const haAM2 = rng.azar() < 0.5, ctx = rng.azar() < 0.5 ? rng.elegir(CONTEXTOS_HA) : null;
    const ha = hectareas(rng, ctx), m2 = ha.multiplicar(F(M2_POR_HA)).simplificar();
    const it = haAM2
      ? { tipo: 'hectarea', de: 'ha', a: 'm²', x: ha, res: m2, ctx: ctx?.id ?? null, verbo: rng.entero(0, 1) }
      : { tipo: 'hectarea', de: 'm²', a: 'ha', x: m2, res: ha, ctx: ctx?.id ?? null, verbo: rng.entero(0, 1) };
    if (!esReservado(it)) return it;
  }
  throw new Error('generarHectarea: sin datos');
}
export const claveHectarea = it => `${it.de}|${it.a}|${it.x.num}/${it.x.den}|${it.ctx}|${it.verbo}`;
export const respuestaHectarea = respuestaCambio;
export const contextoHa = it => CONTEXTOS_HA.find(c => c.id === it.ctx) ?? null;
/** Las hectáreas del ítem, sea cual sea el sentido. */
export const hectareasDe = it => (it.de === 'ha' ? it.x : it.res);

export function fallosHectarea(it) {
  const { x } = it, haAM2 = it.de === 'ha';
  const por = n => (haAM2 ? x.multiplicar(F(n)) : x.dividir(F(n)).simplificar());
  return [
    ['hecto-como-cien', por(100)],
    ['hectarea-por-mil', por(1000)],
    ['subir-por-bajar', haAM2 ? x.dividir(F(M2_POR_HA)).simplificar() : x.multiplicar(F(M2_POR_HA))],
  ];
}
export function errorHectarea(it, texto, idioma = 'es') {
  return clasificar(leerMedida(texto, it.a, idioma), it.res, fallosHectarea(it), it.a);
}

// ─── Ejercicio 4: ¿cuál es mayor? ────────────────────────────────────────────────────────────────

const PAREJAS = [['m²', 'dm²'], ['dm²', 'cm²'], ['m²', 'cm²'], ['ha', 'm²']];
export const SIGNOS = ['<', '=', '>'];

export function generarComparar(rng) {
  const igualQue = rng.azar() < 0.2;
  for (let i = 0; i < 4000; i++) {
    const [p, q] = rng.elegir(PAREJAS), dir = rng.azar() < 0.5;
    const [de, a] = dir ? [p, q] : [q, p];
    const x = de === 'ha' ? hectareas(rng, null) : de === 'm²' && a === 'ha' ? hectareas(rng, null).multiplicar(F(M2_POR_HA)).simplificar() : datoCambio(rng, de, a);
    const base0 = { tipo: 'comparar', de, a, x, res: de === 'ha' || a === 'ha' ? (de === 'ha' ? x.multiplicar(F(M2_POR_HA)).simplificar() : x.dividir(F(M2_POR_HA)).simplificar()) : convertir(x, de, a) };
    let y, error = null;
    if (igualQue) y = base0.res;
    else {
      const pool = (de === 'ha' || a === 'ha' ? fallosHectarea({ x, de, a }) : fallosCambio({ x, de, a })).filter(([, v]) => v && !v.equals(base0.res));
      if (!pool.length) continue;
      [error, y] = rng.elegir(pool);
    }
    if (num(y) > RES_MAX || num(y) < 0.01 || decimales(y) > 2 || decimales(x) > 2 || num(x) > RES_MAX) continue;
    const dato = { x, u: de }, otra = { x: y, u: a };
    const datoALaIzquierda = rng.azar() < 0.5;
    const [izq, der] = datoALaIzquierda ? [dato, otra] : [otra, dato];
    const it = { tipo: 'comparar', de, a, x, res: base0.res, y, error, izq, der, datoALaIzquierda };
    it.relacion = relacion(it);
    if (!esReservado(it)) return it;
  }
  throw new Error('generarComparar: sin datos');
}
/** '<', '=' o '>' según valgan las dos cantidades (en la base, con Fraccion). */
export function relacion(it) {
  const s = signo(base(EN(it.izq.x, it.izq.u)).restar(base(EN(it.der.x, it.der.u))).simplificar());
  return s < 0 ? '<' : s > 0 ? '>' : '=';
}
export const claveComparar = it => `${it.izq.u}|${it.izq.x.num}/${it.izq.x.den}|${it.der.u}|${it.der.x.num}/${it.der.x.den}`;
export const respuestaComparar = it => it.relacion;
export const errorComparar = (it, signoElegido) => {
  if (signoElegido === it.relacion) return null;
  if (signoElegido === '=') return it.error ?? 'iguales-sin-ver';
  return it.relacion === '=' ? 'iguales-sin-ver' : 'signo-al-reves';
};
