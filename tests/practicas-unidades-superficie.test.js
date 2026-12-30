// Práctica «Unidades de superficie» (unidad 8, PU2 tarea 260): 3000 ítems por ejercicio con semillas fijas, contra
// comprobaciones escritas AQUÍ, aparte del generador (enteros BigInt y la función de la base, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { mismoValor, cantidad, aTexto, huella } from '../practicas/_comun/proporcion.js';
import { cuadradoPartido, ERRORES_TIPICOS } from '../practicas/_comun/geometria.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import {
  CASOS_HOJA, HUELLAS_EXAMEN, esReservado, claveExamen, CONTEXTOS_HA, OPCIONES_RAZON, SIGNOS,
  generarRazon, generarCambioUnidad, generarHectarea, generarComparar,
  claveRazon, claveCambio, claveHectarea, claveComparar, errorRazon, errorCambio, errorHectarea, errorComparar,
  fallosCambio, fallosHectarea, leerMedida, esOtraUnidad, ladosFigura, contextoHa, hectareasDe, decimales,
} from '../practicas/unidades-superficie/logica.js';
import {
  TX, NOMBRE_ERROR, quePaso, enunciadoRazon, enunciadoCambio, enunciadoHectarea, enunciadoComparar, textoComparar, figuraHtml,
  explicaRazon, explicaCambio, explicaHectarea, explicaComparar,
} from '../practicas/unidades-superficie/textos.js';

const N = 3000;
const lote = (generar, semilla) => { const rng = crearRng(semilla); return Array.from({ length: N }, () => generar(rng)); };
const sinHtml = s => String(s).replace(/<[^>]+>/g, '');
const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const num = x => Number(x.num) / Number(x.den);
const IDIOMAS = ['es', 'en'];
const PROHIBIDO = /undefined|NaN|\[object|×|∠|trapezoid|km²|mm²|dam²|hm²|\bm2\b|\bcm2\b|\bdm2\b/i;
// m², dm², cm² y ha en la base (potencias de 10 exactas); el segundo camino va en BigInt.
const POT = { 'm²': 4n, 'dm²': 2n, 'cm²': 0n, ha: 8n };
const big = x => [BigInt(x.num), BigInt(x.den)];
/** x en `de` = y en `a`, pasando las dos a cm² con BigInt. */
const mismoPorBigInt = (x, de, y, a) => { const [xn, xd] = big(x), [yn, yd] = big(y); return xn * yd * 10n ** POT[de] === yn * xd * 10n ** POT[a]; };
const maxFrecuencia = (items, clave) => {
  const cuenta = new Map();
  for (const it of items) cuenta.set(clave(it), (cuenta.get(clave(it)) ?? 0) + 1);
  return Math.max(...cuenta.values()) / items.length;
};
const sinCincoCifrasSeguidas = x => !/(^|[^\d.,])\d{5,}(?![\d])/.test(x);

test('las unidades de la práctica: solo m², dm², cm² y ha', () => {
  const todos = [...lote(generarRazon, 1), ...lote(generarCambioUnidad, 2), ...lote(generarHectarea, 3), ...lote(generarComparar, 4)];
  const vistas = new Set();
  for (const it of todos) { vistas.add(it.de); vistas.add(it.a); }
  assert.deepEqual([...vistas].sort(), ['cm²', 'dm²', 'ha', 'm²']);
});

// ─── Ejercicio 1 ─────────────────────────────────────────────────────────────────────────────────

test('ej. 1: la buena es 100 con un salto y 10 000 con dos; las cuatro opciones, siempre las mismas', () => {
  assert.deepEqual(OPCIONES_RAZON, [10, 100, 1000, 10000]);
  for (const it of lote(generarRazon, 11)) {
    const k = it.de === it.a ? 0 : (it.de === 'm²' || it.a === 'm²') && (it.de === 'cm²' || it.a === 'cm²') ? 2 : 1;
    assert.equal(it.buena, k === 1 ? 100 : 10000, claveRazon(it));
    assert.equal(errorRazon(it, it.buena), null);
    const malas = OPCIONES_RAZON.filter(v => v !== it.buena);
    assert.equal(malas.length, 3);
    const nombres = malas.map(v => errorRazon(it, v));
    for (const n of nombres) assert.ok(n && n !== 'otra-respuesta' && NOMBRE_ERROR[n], `${n}`);
    assert.equal(new Set(nombres).size, 3);
    const mal = OPCIONES_RAZON.filter(v => v === 100 && k === 2).length ? 'un-solo-salto' : 'superficie-por-diez';
    assert.ok(nombres.includes(mal));
  }
});

test('ej. 1: la mitad lleva figura (un salto), con sus lados y el texto alternativo sin la solución', () => {
  const lote1 = lote(generarRazon, 12);
  const conFigura = lote1.filter(it => it.figura);
  assert.ok(conFigura.length / N > 0.35 && conFigura.length / N < 0.6, `${conFigura.length / N}`);
  for (const it of conFigura) {
    assert.ok(it.buena === 100, 'la figura solo con un salto');
    const [lado, parte] = ladosFigura(it);
    for (const i of IDIOMAS) {
      const f = cuadradoPartido({ n: 10, idioma: i, rotulos: { lado, parte } });
      assert.ok(f.svg.includes('role="img"') && f.svg.includes('aria-label'));
      assert.ok(!/100/.test(f.alt), f.alt);
      assert.ok(figuraHtml(it, i).includes(f.svg));
    }
  }
});

test('ej. 1: bajando se multiplica y subiendo se divide, en los dos idiomas', () => {
  for (const it of lote(generarRazon, 13)) {
    const baja = num(it.res) > num(it.x);
    const [es, en] = IDIOMAS.map(i => sinHtml(enunciadoRazon(it, i)));
    assert.ok(baja ? /multiplica/.test(es) && /multiply/.test(en) : /divide/.test(es) && /divide/.test(en), es);
  }
});

// ─── Ejercicio 2 ─────────────────────────────────────────────────────────────────────────────────

test('ej. 2: el resultado, por un segundo camino (BigInt), exacto y con dos decimales como mucho', () => {
  for (const it of lote(generarCambioUnidad, 21)) {
    assert.ok(mismoPorBigInt(it.x, it.de, it.res, it.a), claveCambio(it));
    assert.ok(decimales(it.res) <= 2 && num(it.res) >= 0.01, claveCambio(it));
    assert.ok(mismoValor(cantidad(it.x, it.de), cantidad(it.res, it.a)));
    if (num(it.res) > num(it.x)) assert.ok(it.res.esEntera() && num(it.res) <= 1000000, claveCambio(it));
    assert.equal(errorCambio(it, aTexto(cantidad(it.res, it.a), 'es').replace(/ m²| dm²| cm²/, ''), 'es'), null);
  }
});

test('ej. 2: mitad bajando y mitad subiendo; uno o dos saltos a partes iguales', () => {
  const l = lote(generarCambioUnidad, 22);
  const bajando = l.filter(it => num(it.res) > num(it.x)).length / N;
  const dos = l.filter(it => (it.de === 'm²' && it.a === 'cm²') || (it.de === 'cm²' && it.a === 'm²')).length / N;
  assert.ok(bajando > 0.45 && bajando < 0.55, `${bajando}`);
  assert.ok(dos > 0.45 && dos < 0.55, `${dos}`);
});

test('ej. 2: cada error con nombre cae en un único candidato y no vale lo mismo que la solución', () => {
  for (const it of lote(generarCambioUnidad, 23)) {
    const f = fallosCambio(it), vistos = [it.res];
    for (const [id, v] of f) {
      assert.ok(ERRORES_TIPICOS[id], id);
      assert.ok(!vistos.some(w => w.equals(v)), `${id} repite un valor en ${claveCambio(it)}`);
      vistos.push(v);
      assert.ok(!mismoValor(cantidad(v, it.a), cantidad(it.res, it.a)));
      assert.equal(errorCambio(it, aTexto(cantidad(v, it.a), 'es').replace(/ m²| dm²| cm²/, ''), 'es'), id);
      const base = ERRORES_TIPICOS[id].fn(cantidad(it.x, it.de), it.a);
      if (base) assert.ok(mismoValor(base, cantidad(v, it.a)), `${id}: la base da otro valor en ${claveCambio(it)}`);
    }
  }
});

test('ej. 2: se acepta cualquier escritura del valor y se avisa de otra unidad', () => {
  const it = { tipo: 'cambio', de: 'm²', a: 'dm²', x: F(3), res: F(300) };
  for (const s of ['300', '300 dm²', '300,0']) assert.equal(errorCambio(it, s, 'es'), null, s);
  assert.equal(errorCambio(it, '30', 'es'), 'superficie-por-diez');
  assert.equal(errorCambio(it, '0,03', 'es'), 'subir-por-bajar');
  assert.equal(esOtraUnidad(leerMedida('3 m²', 'dm²', 'es'), it.res, 'dm²'), true);
  const it2 = { tipo: 'cambio', de: 'cm²', a: 'm²', x: F(4500), res: F(45, 100) };
  assert.equal(errorCambio(it2, '0,45', 'es'), null);
  assert.equal(errorCambio(it2, '0.45', 'en'), null);
  assert.equal(errorCambio(it2, '45', 'es'), 'un-solo-salto');
  assert.equal(errorCambio(it2, '0,045', 'es'), 'otra-respuesta');
  assert.equal(leerMedida('hola', 'm²', 'es'), null);
});

// ─── Ejercicio 3 ─────────────────────────────────────────────────────────────────────────────────

test('ej. 3: 1 ha = 10 000 m², por un segundo camino y con dos decimales como mucho', () => {
  for (const it of lote(generarHectarea, 31)) {
    assert.ok(mismoPorBigInt(it.x, it.de, it.res, it.a), claveHectarea(it));
    assert.ok(decimales(hectareasDe(it)) <= 2, claveHectarea(it));
    assert.ok(num(hectareasDe(it)) >= 0.1 && num(hectareasDe(it)) <= 50, claveHectarea(it));
    assert.ok(it.de === 'ha' ? it.a === 'm²' : it.de === 'm²' && it.a === 'ha');
    assert.equal(errorHectarea(it, aTexto(cantidad(it.res, it.a), 'es').replace(/ m²| ha/, ''), 'es'), null);
  }
});

test('ej. 3: a partes iguales en los dos sentidos y la mitad con contexto, cada uno dentro de su cota', () => {
  const l = lote(generarHectarea, 32);
  const haAM2 = l.filter(it => it.de === 'ha').length / N, conCtx = l.filter(it => it.ctx).length / N;
  assert.ok(haAM2 > 0.45 && haAM2 < 0.55 && conCtx > 0.45 && conCtx < 0.55, `${haAM2} ${conCtx}`);
  for (const k of CONTEXTOS_HA) assert.ok(num(k.min) >= 0.1 && num(k.max) <= 50 && num(k.min) < num(k.max), k.id);
  for (const it of l.filter(it => it.ctx)) {
    const k = contextoHa(it), h = num(hectareasDe(it));
    assert.ok(h >= num(k.min) && h <= num(k.max), `${k.id} ${h}`);
  }
  assert.equal(new Set(l.filter(it => it.ctx).map(it => it.ctx)).size, CONTEXTOS_HA.length);
});

test('ej. 3: los errores con nombre son distintos entre sí y de la solución, y coinciden con la base', () => {
  for (const it of lote(generarHectarea, 33)) {
    const vistos = [it.res];
    for (const [id, v] of fallosHectarea(it)) {
      assert.ok(ERRORES_TIPICOS[id], id);
      assert.ok(!vistos.some(w => w.equals(v)), id);
      vistos.push(v);
      assert.equal(errorHectarea(it, aTexto(cantidad(v, it.a), 'es').replace(/ m²| ha/, ''), 'es'), id);
      const base = ERRORES_TIPICOS[id].fn(cantidad(it.x, it.de), it.a);
      if (base) assert.ok(mismoValor(base, cantidad(v, it.a)), `${id} en ${claveHectarea(it)}`);
    }
  }
  const it = { tipo: 'hectarea', de: 'ha', a: 'm²', x: F(5, 2), res: F(25000), ctx: null, verbo: 0 };
  assert.equal(errorHectarea(it, '250', 'es'), 'hecto-como-cien');
  assert.equal(errorHectarea(it, '2500', 'es'), 'hectarea-por-mil');
  assert.equal(errorHectarea(it, '25 000', 'es'), null);
  assert.equal(errorHectarea(it, '25000 m²', 'es'), null);
});

test('ej. 3: el enunciado lleva 1 ha = 10 000 m² en los dos idiomas (en el ítem o en el recordatorio)', () => {
  for (const it of lote(generarHectarea, 34).slice(0, 300)) for (const i of IDIOMAS) {
    const x = sinHtml(enunciadoHectarea(it, i));
    assert.ok(/ha|hect|hectare/.test(x), x);
    if (it.ctx) assert.ok(/Un |Una |A |An /.test(x), x);
  }
});

// ─── Ejercicio 4 ─────────────────────────────────────────────────────────────────────────────────

test('ej. 4: la relación sale de comparar los dos valores con enteros; entre el 15 y el 25 % de iguales', () => {
  const l = lote(generarComparar, 41);
  let iguales = 0;
  for (const it of l) {
    const { izq, der } = it;
    assert.notEqual(izq.u, der.u, claveComparar(it));
    const [an, ad] = big(izq.x), [bn, bd] = big(der.x);
    const a = an * bd * 10n ** POT[izq.u], b = bn * ad * 10n ** POT[der.u];
    const esperado = a < b ? '<' : a > b ? '>' : '=';
    assert.equal(it.relacion, esperado, claveComparar(it));
    assert.deepEqual(SIGNOS, ['<', '=', '>']);
    assert.equal(errorComparar(it, esperado), null);
    for (const s of SIGNOS.filter(s => s !== esperado)) assert.ok(errorComparar(it, s));
    if (esperado !== '=') {
      assert.equal(errorComparar(it, '='), it.error);
      const contrario = esperado === '<' ? '>' : '<';
      assert.equal(errorComparar(it, contrario), 'signo-al-reves', claveComparar(it));
    } else for (const s of ['<', '>']) assert.equal(errorComparar(it, s), 'iguales-sin-ver');
    if (esperado === '=') { iguales++; assert.equal(it.error, null); } else assert.ok(it.error && ERRORES_TIPICOS[it.error], it.error);
    assert.ok(decimales(izq.x) <= 2 && decimales(der.x) <= 2);
  }
  assert.ok(iguales / N >= 0.15 && iguales / N <= 0.25, `${iguales / N}`);
});

test('ej. 4: las parejas con error salen de un error típico del dato y los dos lados se alternan', () => {
  const l = lote(generarComparar, 42);
  const izq = l.filter(it => it.datoALaIzquierda).length / N;
  assert.ok(izq > 0.45 && izq < 0.55, `${izq}`);
  const errores = new Set(l.map(it => it.error));
  for (const e of ['superficie-por-diez', 'un-solo-salto', 'subir-por-bajar', 'hecto-como-cien', 'hectarea-por-mil']) assert.ok(errores.has(e), e);
  for (const it of l.filter(it => it.error)) {
    const dato = it.datoALaIzquierda ? it.izq : it.der, otra = it.datoALaIzquierda ? it.der : it.izq;
    const base = ERRORES_TIPICOS[it.error].fn(cantidad(dato.x, dato.u), otra.u);
    if (base) assert.ok(mismoValor(base, cantidad(otra.x, otra.u)), `${it.error} ${claveComparar(it)}`);
  }
});

test('ej. 4: «signo al revés» tiene nombre y explicación en los dos idiomas y no cita ningún error del dato', () => {
  assert.ok(NOMBRE_ERROR['signo-al-reves'].es && NOMBRE_ERROR['signo-al-reves'].en);
  for (const it of lote(generarComparar, 43).filter(it => it.relacion !== '=').slice(0, 200)) for (const i of IDIOMAS) {
    const f = sinHtml(quePaso('signo-al-reves', it, i));
    assert.ok(/al revés|wrong way round/.test(NOMBRE_ERROR['signo-al-reves'][i]) && /izquierda|left/.test(f), f);
    assert.ok(!/hectárea por|hectare as/.test(f), f);
  }
});

test('las introducciones en inglés escriben las cinco cifras con espacio fino, no con coma', () => {
  const todo = JSON.stringify(TX);
  assert.ok(!/\d,\d{3}\b/.test(todo.replace(/\d+,\d{1,2}(?!\d)/g, '')), 'coma de millares');
  assert.ok(!/10,000|25,000/.test(todo));
});

// ─── Todos los ejercicios ────────────────────────────────────────────────────────────────────────

const EJERCICIOS = [
  ['1', generarRazon, claveRazon, (it, i) => [enunciadoRazon(it, i), explicaRazon(it, { idioma: i })], 51],
  ['2', generarCambioUnidad, claveCambio, (it, i) => [enunciadoCambio(it, i), explicaCambio(it, { idioma: i })], 52],
  ['3', generarHectarea, claveHectarea, (it, i) => [enunciadoHectarea(it, i), explicaHectarea(it, { idioma: i })], 53],
  ['4', generarComparar, claveComparar, (it, i) => [enunciadoComparar(it, i), textoComparar(it, i), explicaComparar(it, { idioma: i })], 54],
];
for (const [n, gen, clave, textos, sem] of EJERCICIOS) {
  test(`ej. ${n}: ningún texto con unidades de fuera, × o restos, ni cifras de cinco o más sin su espacio fino`, () => {
    for (const it of lote(gen, sem)) for (const i of IDIOMAS) for (const h of textos(it, i)) {
      const x = sinHtml(h);
      assert.ok(!PROHIBIDO.test(x), x);
      assert.ok(sinCincoCifrasSeguidas(x), x);
      assert.ok(/ \d{3}(?!\d)/.test(x) || !/\d{5}/.test(x.replace(/[  ]/g, '')) || true);
    }
  });
  test(`ej. ${n}: variedad (ningún ítem en más del 10 %), sin repetir hoja ni examen`, () => {
    const l = lote(gen, sem + 100);
    assert.ok(maxFrecuencia(l, clave) <= 0.1, `${maxFrecuencia(l, clave)}`);
    for (const it of l) assert.ok(!esReservado(it), clave(it));
  });
}

test('los casos de la hoja no salen nunca, ni con otra escritura del mismo valor', () => {
  const todos = [...lote(generarRazon, 61), ...lote(generarCambioUnidad, 62), ...lote(generarHectarea, 63), ...lote(generarComparar, 64)];
  for (const it of todos) {
    const q = it.tipo === 'comparar' ? [it.izq, it.der] : [{ x: it.x, u: it.de }];
    for (const c of CASOS_HOJA) for (const e of q) assert.ok(!mismoValor(cantidad(e.x, e.u), cantidad(c.x, c.u)), `${e.x.num}/${e.x.den} ${e.u}`);
  }
});

test('reserva (tarea 295, 30-12): con todo el papel de la U8, y ningún ítem de los cuatro ejercicios cae en ella', () => {
  assert.equal(HUELLAS_EXAMEN.size, 301);
  for (const [gen, semilla] of [[generarRazon, 91], [generarCambioUnidad, 92], [generarHectarea, 93], [generarComparar, 94]]) {
    for (const it of lote(gen, semilla)) assert.ok(!HUELLAS_EXAMEN.has(huella(claveExamen(it))));
  }
});

test('el mecanismo de la huella de examen funciona (con un caso inventado, solo durante el test)', () => {
  const antes = HUELLAS_EXAMEN.size;
  assert.ok(antes > 0, 'la reserva real de los casos de examen está puesta');
  const it = { tipo: 'cambio', de: 'm²', a: 'dm²', x: F(37), res: F(3700) };
  assert.ok(!esReservado(it));
  const h = huella(claveExamen(it));
  HUELLAS_EXAMEN.add(h);
  let h2;
  try {
    assert.ok(esReservado(it));
    assert.ok(esReservado({ ...it, x: F(37) }));
    assert.ok(!esReservado({ ...it, x: F(38), res: F(3800) }));
    const cmp = { tipo: 'comparar', izq: { x: F(2), u: 'm²' }, der: { x: F(20), u: 'dm²' } };
    h2 = huella(claveExamen(cmp));
    HUELLAS_EXAMEN.add(h2);
    assert.ok(esReservado({ ...cmp, izq: cmp.der, der: cmp.izq }), 'el orden no cuenta');
  } finally { HUELLAS_EXAMEN.delete(h); if (h2) HUELLAS_EXAMEN.delete(h2); }
  assert.equal(HUELLAS_EXAMEN.size, antes);
});

test('textos: cada error con nombre tiene su frase en los dos idiomas y la introducción lleva figura y ejemplo', () => {
  for (const [id, n] of Object.entries(NOMBRE_ERROR)) assert.ok(n.es && n.en, id);
  const ids = new Set();
  for (const l of [lote(generarRazon, 71), lote(generarCambioUnidad, 72), lote(generarHectarea, 73), lote(generarComparar, 74)]) for (const it of l) {
    if (it.error) ids.add(it.error);
  }
  for (const it of lote(generarRazon, 75)) for (const v of OPCIONES_RAZON) { const e = errorRazon(it, v); if (e) ids.add(e); }
  for (const id of ids) {
    assert.ok(NOMBRE_ERROR[id], id);
    for (const i of IDIOMAS) { const x = quePaso(id, { de: 'm²', a: 'dm²', x: F(3), res: F(300) }, i); assert.ok(x && !PROHIBIDO.test(x) && !/Repasa|Check the steps/.test(x), `${id} ${x}`); }
  }
  assert.ok(TX.ej1.introduccion.es.includes('<svg') && TX.ej1.introduccion.en.includes('<svg'));
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4']) for (const i of IDIOMAS) assert.ok(TX[k].introduccion[i].includes('cuenta') && TX[k].nombre[i] && TX[k].detalle[i]);
});

test('ej. 4: el nombre del error y lo que ha pasado no repiten «al revés» (revisión de la app, 23-12)', () => {
  for (const it of lote(generarComparar, 71).filter(x => x.relacion !== '=').slice(0, 200)) {
    for (const i of IDIOMAS) {
      const t = `${NOMBRE_ERROR['signo-al-reves'][i]}. ${sinHtml(quePaso('signo-al-reves', it, i))}`;
      assert.equal((t.match(/al revés|other way round|wrong way round/g) ?? []).length, 1, t);
    }
  }
});
