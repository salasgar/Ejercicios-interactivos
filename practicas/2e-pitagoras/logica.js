// Práctica de 2.º «Teorema de Pitágoras» (`2e-pitagoras`, ficha 39 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-pitagoras.test.js`. Los cálculos, las figuras y los contextos salen de `_comun/geometria2.js`.
//
//   Ej. 1  2E-GEO-07  ¿cuál de estos cuatro triángulos, dados por sus lados, es rectángulo? (elegir)
//   Ej. 2  2E-GEO-08  hipotenusa o cateto de un triángulo rectángulo dibujado (un campo con unidad)
//   Ej. 3  2E-GEO-09  Pitágoras dentro de una figura: diagonal, altura, lado, apotema (un campo con unidad)
//   Ej. 4  2E-GEO-10  Pitágoras en un contexto (escalera, rampa, pantalla…) (un campo con unidad)
//
// La respuesta de los ejercicios 2 a 4 se escribe: vale el número exacto (10), redondeado a las décimas (7,2), con más
// decimales bien redondeados (7,21) y la raíz sin hacer (√52 o 2√13). Se rechaza (con nombre) cortar en vez de redondear,
// quedarse en x², redondear a unidades y los errores típicos de `ERRORES_TIPICOS`.

import * as G from '../_comun/geometria2.js';
import { leerNumero } from '../_comun/polinomios.js';
import { numeroATexto } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const Q = x => G.exacto(x);
const fr = n => Q(String(n).replace('.', ','));
const igual = (a, b) => Q(a).equals(Q(b));
const num = f => Q(f).valor();
const cmp = (a, b) => Math.sign(Q(a).restar(Q(b)).num);
const cuad = x => Q(x).multiplicar(Q(x)).simplificar();
const suma = (a, b) => Q(a).sumar(Q(b)).simplificar();
const resta = (a, b) => Q(a).restar(Q(b)).simplificar();
const mitad = x => Q(x).dividir(Q(2)).simplificar();
const doble = x => Q(x).multiplicar(Q(2)).simplificar();

export const txt = (x, idioma = 'es') => numeroATexto(Q(x), idioma);
export const medida = (x, unidad, idioma = 'es') => G.medidaTexto(Q(x), unidad, idioma);
export const CIFRAS = 1;

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'menos-cifras': { nombre: P('Redondea a unidades en vez de a las décimas', 'Rounds to whole numbers instead of 1 decimal place') },
  'olvida-doblar': { nombre: P('Da la mitad de la diagonal', 'Gives half the diagonal') },
  'casi-rectangulo-agudo': { nombre: P('Da por rectángulo un triángulo con a² + b² mayor que c²', 'Takes for right-angled a triangle with a² + b² greater than c²') },
  'casi-rectangulo-obtuso': { nombre: P('Da por rectángulo un triángulo con a² + b² menor que c²', 'Takes for right-angled a triangle with a² + b² less than c²') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? G.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'truncar', 'sin-raiz', 'menos-cifras', 'cateto-sumando', 'hipotenusa-restando', 'sumar-lados', 'doble-en-vez-de-cuadrado',
  'mitad-olvidada', 'diagonales-enteras', 'olvida-doblar', 'casi-rectangulo-agudo', 'casi-rectangulo-obtuso',
];

// --- Lectura de lo que teclea el alumno ---------------------------------------------------

const RAIZ_CON_COEFICIENTE = /^([0-9]+)\s*[·*]?\s*√\s*\(?\s*([0-9]+)\s*\)?$/;

/** { ok: false } | { ok: true, valor: Fraccion } | { ok: true, raiz: Fraccion } (el radicando; «2√13» da 52). */
export function leerRespuesta(texto, unidad = null) {
  let s = String(texto ?? '').replace(/ /g, ' ').trim();
  if (unidad) s = s.replace(new RegExp(`\\s*${unidad}\\s*$`, 'i'), '').trim();
  if (!s) return { ok: false };
  const q = G.leerRaiz(s);
  if (q !== null) return { ok: true, raiz: q };
  const m = RAIZ_CON_COEFICIENTE.exec(s);
  if (m) return { ok: true, raiz: fr(Number(m[1]) ** 2 * Number(m[2])) };
  const v = leerNumero(s);
  return v === null ? { ok: false } : { ok: true, valor: v };
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `cands`: [{ valor, error }] de los errores de ese ítem. */
export function clasificar(lectura, cuadrado, cands, cifras = CIFRAS) {
  if (lectura.raiz) return igual(lectura.raiz, cuadrado) ? null : 'otro-error';
  const v = lectura.valor;
  const val = G.valorarAproximacion(v, cuadrado, cifras);
  if (G.ACEPTABLES.includes(val)) return null;
  if (val === 'truncada') return 'truncar';
  if (val === 'sin-raiz') return 'sin-raiz';
  if (val === 'menos-cifras') return 'menos-cifras';
  return cands.find(c => igual(c.valor, v))?.error ?? 'otro-error';
}

/** Lo que sale si se usan mal las dos medidas de un triángulo rectángulo (hipotenusa desconocida o cateto desconocido). */
function candidatosTriangulo(tri, cifras, correcta) {
  const [x, y] = tri.catetos;
  const cs = tri.hipotenusa === null
    ? [['hipotenusa-restando', x, y, cifras], ['sumar-lados', x, y, 'hipotenusa'], ['doble-en-vez-de-cuadrado', x, y, 'hipotenusa', cifras]]
    : [['cateto-sumando', tri.hipotenusa, y, cifras], ['sumar-lados', tri.hipotenusa, y, 'cateto'], ['doble-en-vez-de-cuadrado', tri.hipotenusa, y, 'cateto', cifras]];
  return G.distractores(cs, correcta);
}

const redondeada = (q, cifras = CIFRAS) => { const r = G.raizAproximada(q, cifras); return r.aproximada ? r.valor : r.raiz; };
const hipDe = (a, b) => redondeada(suma(cuad(a), cuad(b)));
const catDe = (c, b) => (cmp(c, b) > 0 ? redondeada(resta(cuad(c), cuad(b))) : null);

// --- Casos reservados -------------------------------------------------------------------

const lista = (...xs) => xs.map(x => txt(x)).join(',');
export const clave1 = it => `1|${it.opciones.map(o => lista(...o.lados)).sort().join('/')}`;
export const clave2 = it => `2|${it.inc}|${it.a ? txt(it.a) : '-'}|${it.b ? txt(it.b) : '-'}|${it.c ? txt(it.c) : '-'}|${it.unidad}`;
export const clave3 = it => `3|${it.tipo}|${Object.keys(it.datos).sort().map(k => `${k}=${txt(it.datos[k])}`).join(',')}|${it.unidad}`;
export const clave4 = it => `4|${it.ctx}|${it.caso.pregunta}|${Object.keys(it.caso.datos).sort().map(k => `${k}=${txt(it.caso.datos[k].valor)}`).join(',')}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
export const huellaDe = (ejercicio, item) => G.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Ej. 1: ¿cuál es rectángulo? --------------------------------------------------------------

const TERNAS1 = G.TERNAS.filter(t => num(t[0]) >= 1 && num(t[2]) >= 3 && num(t[2]) <= 30);
const esEnteraTerna = t => t.every(x => Q(x).simplificar().esEntera());
const enterasDe = lista => lista.filter(esEnteraTerna);
/** Una terna al azar: las de lados enteros el 60 % de las veces (las decimales cuestan más cuentas). */
const ternaDe = (rng, lista) => (rng.azar() < 0.6 ? rng.elegir(enterasDe(lista)) : rng.elegir(lista));

/** 'agudo' si a² + b² > c², 'obtuso' si es menor, 'rectangulo' si es igual (a ≤ b ≤ c). */
export function clase1(lados) {
  const [a, b, c] = [...lados].sort(cmp);
  const d = cmp(suma(cuad(a), cuad(b)), cuad(c));
  return d === 0 ? 'rectangulo' : d > 0 ? 'agudo' : 'obtuso';
}

export function generar1Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const t = ternaDe(rng, TERNAS1);
    const enteros = esEnteraTerna(t);
    const paso = enteros ? 1 : 0.1;
    const vistos = new Set([lista(...[...t].sort(cmp))]);
    const malos = [];
    for (let j = 0; j < 60 && malos.length < 3; j++) {
      const base = rng.elegir(TERNAS1.filter(u => esEnteraTerna(u) === enteros)).map(x => Q(x));
      const k = rng.entero(0, 2), d = rng.elegir([-2, -1, 1, 2]) * paso;
      const nuevo = base.map((x, n) => (n === k ? suma(x, fr(Math.round(d * 10) / 10)) : x));
      if (nuevo.some(x => cmp(x, 0) <= 0) || !G.existeTriangulo(...nuevo) || G.esRectangulo(...nuevo)) continue;
      const ordenado = [...nuevo].sort(cmp);
      if (num(ordenado[2]) > 35) continue;
      const clave = lista(...ordenado);
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      malos.push({ lados: rng.barajar(nuevo), tipo: clase1(nuevo) });
    }
    if (malos.length < 3) continue;
    const opciones = rng.barajar([{ lados: rng.barajar(t.map(x => Q(x))), tipo: 'rectangulo' }, ...malos]);
    return { ej: 1, opciones, correcta: opciones.findIndex(o => o.tipo === 'rectangulo'), unidad: rng.elegir(['cm', 'cm', 'm']) };
  }
  throw new Error('No sale un ítem del ej. 1');
}
export const generar1 = sinReservados(1, generar1Bruto);

/** null si acierta; si no, el id del error. */
export function error1(it, i) {
  if (i === it.correcta) return null;
  return it.opciones[i].tipo === 'agudo' ? 'casi-rectangulo-agudo' : 'casi-rectangulo-obtuso';
}

// --- Ej. 2: hipotenusa o cateto de un triángulo dibujado -------------------------------------------

const TERNAS2 = G.TERNAS.filter(t => num(t[2]) >= 3 && num(t[2]) <= 30 && num(t[0]) >= 1);
const esCuadradoPerfecto = q => G.raizExacta(Q(q)) !== null;

function triangulo2(it) {
  return it.inc === 'c' ? { catetos: [it.a, it.b], hipotenusa: null } : { catetos: [null, it.inc === 'a' ? it.b : it.a], hipotenusa: it.c };
}

export function generar2Bruto(rng) {
  for (let i = 0; i < 1000; i++) {
    const inc = rng.elegir(['c', 'c', 'a', 'b']);
    const exacto = rng.azar() < 0.5;
    const unidad = rng.elegir(['cm', 'cm', 'm']);
    let a = null, b = null, c = null;
    if (exacto) {
      const [p, q, r] = ternaDe(rng, TERNAS2).map(x => Q(x));
      [a, b] = rng.azar() < 0.5 ? [p, q] : [q, p];
      c = r;
    } else if (inc === 'c') {
      [a, b] = [fr(rng.entero(2, 20)), fr(rng.entero(2, 20))];
      if (igual(a, b)) continue;
    } else {
      c = fr(rng.entero(5, 25));
      const k = fr(rng.entero(2, num(c) - 1));
      [a, b] = inc === 'a' ? [null, k] : [k, null];
    }
    const datos = { a, b, c };
    datos[inc] = null;
    let calc;
    try {
      calc = G.pitagoras({ ...datos, incognita: inc, cifras: CIFRAS, unidad });
      G.trianguloPitagoras({ ...datos, incognita: inc, unidad, idioma: 'es' });
    } catch { continue; }
    if (calc.exacta !== exacto) continue;
    if ([datos.a, datos.b, datos.c].some(x => x !== null && igual(x, calc.resultado.valor))) continue;
    return { ej: 2, inc, a: datos.a, b: datos.b, c: datos.c, unidad, calc };
  }
  throw new Error('No sale un ítem del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);

export const cuadrado2 = it => it.calc.cuadrado;
export function cands2(it) { return candidatosTriangulo(triangulo2(it), CIFRAS, it.calc.resultado.valor); }
export function error2(it, lectura) { return clasificar(lectura, it.calc.cuadrado, cands2(it)); }

// --- Ej. 3: Pitágoras dentro de una figura ---------------------------------------------------------------

export const TIPOS3 = [
  'diagonal-rectangulo', 'altura-rectangulo', 'diagonal-cuadrado', 'altura-isosceles', 'lado-isosceles', 'altura-equilatero',
  'lado-rombo', 'diagonal-rombo', 'apotema-hexagono', 'altura-trapecio',
];
const E = n => fr(n);
const par = (rng, a, b) => E(rng.entero(a, b));
const parDoble = (rng, a, b) => E(2 * rng.entero(Math.ceil(a / 2), Math.floor(b / 2)));

/** Los datos del tipo con una terna (resultado exacto) o al azar (lo normal es un resultado no exacto). */
function datos3(tipo, rng, exacto) {
  const [p, q, r] = ternaDe(rng, TERNAS2).map(x => Q(x));
  const [m, h] = rng.azar() < 0.5 ? [p, q] : [q, p];
  const t = exacto;
  switch (tipo) {
    case 'diagonal-rectangulo': return t ? { base: m, altura: h } : { base: par(rng, 3, 18), altura: par(rng, 3, 18) };
    case 'altura-rectangulo': { if (t) return { diagonal: r, base: m }; const d = rng.entero(6, 25); return { diagonal: E(d), base: E(rng.entero(3, d - 1)) }; }
    case 'diagonal-cuadrado': return { lado: par(rng, 3, 20) };
    case 'altura-isosceles': { if (t) return { base: doble(m), lado: r }; const b = parDoble(rng, 4, 20); return { base: b, lado: E(rng.entero(num(b) / 2 + 1, 20)) }; }
    case 'lado-isosceles': return t ? { base: doble(m), altura: h } : { base: parDoble(rng, 4, 20), altura: par(rng, 3, 20) };
    case 'altura-equilatero': return { lado: parDoble(rng, 4, 24) };
    case 'lado-rombo': return t ? { D: doble(m), d: doble(h) } : { D: parDoble(rng, 4, 24), d: parDoble(rng, 4, 24) };
    case 'diagonal-rombo': { if (t) return { lado: r, D: doble(m) }; const D = parDoble(rng, 4, 24); return { lado: E(rng.entero(num(D) / 2 + 1, 20)), D }; }
    case 'apotema-hexagono': return { lado: parDoble(rng, 4, 24) };
    case 'altura-trapecio': {
      const b = rng.entero(3, 12);
      if (t) return { B: suma(E(b), doble(m)), b: E(b), lado: r };
      const k = rng.entero(1, 6);
      return { B: E(b + 2 * k), b: E(b), lado: E(rng.entero(k + 1, 20)) };
    }
    default: throw new Error(`tipo ${tipo}`);
  }
}

export function generar3Bruto(rng) {
  for (let i = 0; i < 1000; i++) {
    const tipo = rng.elegir(TIPOS3);
    const unidad = rng.elegir(['cm', 'cm', 'm']);
    const datos = datos3(tipo, rng, rng.azar() < 0.5);
    let calc;
    try {
      calc = G.pitagorasEnFigura(tipo, datos, { cifras: CIFRAS, unidad });
      G.figuraPitagoras({ tipo, ...datos, unidad, idioma: 'es' });
    } catch { continue; }
    if (calc.ambiguo) continue;
    // Con las dos diagonales iguales, el «rombo» es un cuadrado.
    if (tipo === 'lado-rombo' && igual(datos.D, datos.d)) continue;
    if (Object.values(datos).some(x => igual(x, calc.resultado.valor))) continue;
    return { ej: 3, tipo, datos, unidad, calc };
  }
  throw new Error('No sale un ítem del ej. 3');
}
export const generar3 = sinReservados(3, generar3Bruto);

export const cuadrado3 = it => it.calc.cuadrado;
export function cands3(it) {
  const { tipo, datos: d, calc } = it;
  const malos = [...candidatosTriangulo(calc.triangulo, CIFRAS, calc.resultado.valor)];
  const extra = [];
  switch (tipo) {
    case 'altura-isosceles': extra.push(['mitad-olvidada', catDe(d.lado, d.base)]); break;
    case 'lado-isosceles': extra.push(['mitad-olvidada', hipDe(d.base, d.altura)]); break;
    case 'lado-rombo': extra.push(['diagonales-enteras', hipDe(d.D, d.d)]); break;
    case 'diagonal-rombo': {
      const media = catDe(d.lado, mitad(d.D));
      extra.push(['olvida-doblar', media], ['mitad-olvidada', catDe(d.lado, d.D)]);
      break;
    }
    case 'altura-trapecio': extra.push(['mitad-olvidada', catDe(d.lado, resta(d.B, d.b))]); break;
    default: break;
  }
  for (const [error, valor] of extra) {
    if (valor === null || cmp(valor, 0) <= 0 || igual(valor, calc.resultado.valor) || malos.some(m => igual(m.valor, valor))) continue;
    malos.unshift({ valor, error });
  }
  return malos;
}
export function error3(it, lectura) { return clasificar(lectura, it.calc.cuadrado, cands3(it)); }

// --- Ej. 4: Pitágoras en un contexto ------------------------------------------------------------------

export const CONTEXTOS4 = G.contextosDe('pitagoras');

export function generar4Bruto(rng) {
  const ctx = rng.elegir(CONTEXTOS4);
  const caso = G.generarCaso(ctx, rng);
  return { ej: 4, ctx: ctx.id, caso, unidad: ctx.unidad };
}
export const generar4 = sinReservados(4, generar4Bruto);

export const contexto4 = it => G.contexto(it.ctx);
export function cands4(it) {
  const ctx = contexto4(it), r = ctx.roles, { caso } = it;
  const v = k => caso.datos[k].valor;
  const [x, y] = r.catetos;
  const tri = caso.pregunta === r.c
    ? { catetos: [v(x), v(y)], hipotenusa: null }
    : { catetos: [null, v(caso.pregunta === x ? y : x)], hipotenusa: v(r.c) };
  return candidatosTriangulo(tri, caso.cifras, caso.resultado.valor);
}
export function error4(it, lectura) { return clasificar(lectura, it.caso.cuadrado, cands4(it), it.caso.cifras); }
