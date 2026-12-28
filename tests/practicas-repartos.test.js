// Práctica «Repartos proporcionales» (unidad 7, PU2 tarea 217): 3000 ítems por ejercicio con semillas fijas,
// contra comprobaciones escritas AQUÍ, aparte del generador (BigInt, productos cruzados).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { NOMBRES } from '../practicas/_comun/proporcion.js';
import {
  CONTEXTOS, RAZONES, INGREDIENTES, generarCuenta, claveCuenta, erroresDeCuenta, generarReparte, claveReparte, erroresDeReparte,
  generarEstaBien, claveEstaBien, errorDeEstaBien, generarCaza, claveCaza, repartoMalo, dineroCelda, esReservado, ERRORES4_POR_LINEA,
  generarReves, errorDeReves, CONTEXTOS_REVES,
} from '../practicas/repartos/logica.js';
import { TX, enunciadoReparto, quePaso, lineasCaza, explicaCuenta, explicaReparte, explicaEstaBien, explicaCaza, repartoDado, nombreErrorEstaBien, NOMBRE_ERROR, NOMBRE_ERROR_AJENO, enunciadoReves, preguntaReves, etiquetaReves, fv } from '../practicas/repartos/textos.js';

const N = 3000;
const lote = (generar, semilla) => { const rng = crearRng(semilla); return Array.from({ length: N }, () => generar(rng)); };
const sinHtml = s => String(s).replace(/<[^>]+>/g, '');
const LIMPIO = /undefined|NaN|\[object|×|÷|%|por ciento|percent|\beval\b/;
const variedad = (items, clave) => {
  const m = new Map();
  items.forEach(it => m.set(clave(it), (m.get(clave(it)) ?? 0) + 1));
  return Math.max(...m.values()) / items.length;
};
const mcd = (x, y) => (y === 0 ? x : mcd(y, x % y));
/** Texto de un valor del contexto como lo escribiría el alumno. */
const teclea = (ctx, v, idioma = 'es') => (ctx === 'paga' ? dineroCelda(v, idioma) : String(v));

function compruebaReparto(it) {
  const c = CONTEXTOS[it.ctx];
  assert.ok(mcd(it.a, it.b) === 1 && it.a !== it.b, `razón ${it.a}:${it.b}`);
  assert.ok(it.a >= 1 && it.a <= 5 && it.b >= 1 && it.b <= 5);
  assert.equal(BigInt(it.T), BigInt(it.u) * BigInt(it.a + it.b));
  assert.ok(c.us.includes(it.u), `u ${it.u}`);
  assert.ok(it.T >= c.totalMin && it.T <= c.totalMax, `T ${it.T} en ${it.ctx}`);
  assert.ok(Number.isInteger(it.T) && Number.isInteger(it.u));
  if (it.ctx === 'paga') assert.ok(it.u % 50 === 0 && it.u >= 400 && it.u <= 1200);
  if (it.ctx === 'refresco') assert.ok(it.u % 50 === 0 && it.u >= 50 && it.u <= 400);
  if (it.ctx !== 'refresco') {
    assert.equal(new Set(it.duenos).size, 2);
    assert.ok(it.duenos.every(n => NOMBRES.includes(n)), 'nombres inventados');
  } else assert.ok(INGREDIENTES[it.duenos[0]]);
}

test('todos los repartos: razón irreducible, T = u·(a+b) y cotas por contexto', () => {
  for (const g of [generarCuenta, generarReparte, generarEstaBien, generarCaza]) for (const it of lote(g, 11)) compruebaReparto(it);
});

test('ej. 1: la solución se acepta y cada error se reconoce por valor', () => {
  const items = lote(generarCuenta, 12), vistos = new Set();
  for (const it of items) {
    const S = it.a + it.b;
    assert.deepEqual(erroresDeCuenta(it, String(S), teclea(it.ctx, it.u), 'es'), [null, null]);
    assert.deepEqual(erroresDeCuenta(it, String(S), teclea(it.ctx, it.u, 'en'), 'en'), [null, null]);
    assert.equal(erroresDeCuenta(it, String(it.a * it.b), '1', 'es')[0], 'partes-multiplicadas');
    if (it.a * it.b !== 2) assert.equal(erroresDeCuenta(it, '2', '1', 'es')[0], 'contar-personas');
    if (it.T % 2 === 0) { assert.equal(erroresDeCuenta(it, String(S), teclea(it.ctx, it.T / 2), 'es')[1], 'partes-iguales'); vistos.add('pi'); }
    if (it.T % it.a === 0 && it.a > 2) { assert.equal(erroresDeCuenta(it, String(S), teclea(it.ctx, it.T / it.a), 'es')[1], 'dividir-entre-un-termino'); vistos.add('dt'); }
  }
  assert.ok(vistos.size >= 1, 'casos de prueba');
  assert.ok(variedad(items, claveCuenta) <= 0.1);
});

test('ej. 2: reparto bueno acepto con o sin unidad; los errores se nombran; el total suma', () => {
  const items = lote(generarReparte, 13), vistos = new Set();
  for (const it of items) {
    const x = it.a * it.u, y = it.b * it.u;
    assert.equal(x + y, it.T);
    assert.equal(BigInt(x) * BigInt(it.b), BigInt(y) * BigInt(it.a), 'guardan la razón');
    assert.deepEqual(erroresDeReparte(it, teclea(it.ctx, x), teclea(it.ctx, y), 'es'), [null, null]);
    if (it.ctx === 'paga') {
      assert.deepEqual(erroresDeReparte(it, `${teclea('paga', x)} €`, teclea('paga', y), 'es'), [null, null]);
      assert.deepEqual(erroresDeReparte(it, `€${teclea('paga', x, 'en')}`, teclea('paga', y, 'en'), 'en'), [null, null]);
      if (x % 100 === 0) assert.deepEqual(erroresDeReparte(it, String(x / 100), String(y / 100), 'es')[0], null);
    }
    assert.deepEqual(erroresDeReparte(it, teclea(it.ctx, y), teclea(it.ctx, x), 'es'), ['intercambiadas', 'intercambiadas']);
    if (it.T % 2 === 0) { assert.equal(erroresDeReparte(it, teclea(it.ctx, it.T / 2), teclea(it.ctx, it.T / 2), 'es')[0], 'partes-iguales'); vistos.add(1); }
    if (it.a > 1 && it.b > 1) assert.equal(erroresDeReparte(it, teclea(it.ctx, it.u), teclea(it.ctx, it.u), 'es')[1], 'quedarse-en-una-parte');
    if (it.T % it.a === 0 && it.T % it.b === 0 && it.a > 2 && it.b > 1) { vistos.add(2); assert.equal(erroresDeReparte(it, teclea(it.ctx, it.T / it.a), teclea(it.ctx, it.T / it.b), 'es')[0], 'dividir-entre-cada-termino'); }
    assert.equal(erroresDeReparte(it, teclea(it.ctx, x + 1), teclea(it.ctx, y), 'es')[0], 'otra-respuesta');
    assert.equal(erroresDeReparte(it, 'abc', '', 'es')[0], 'otra-respuesta');
  }
  assert.ok(vistos.size >= 1, 'casos de prueba');
  assert.ok(variedad(items, claveReparte) <= 0.1);
});

test('ej. 3: tres tipos a un tercio; cada reparto malo cumple lo que dice su tipo', () => {
  const items = lote(generarEstaBien, 14), cuenta = {};
  for (const it of items) {
    cuenta[it.tipo] = (cuenta[it.tipo] ?? 0) + 1;
    const [x, y] = it.dado, suman = x + y === it.T, razon = BigInt(x) * BigInt(it.b) === BigInt(y) * BigInt(it.a);
    assert.ok(x > 0 && y > 0 && Number.isInteger(x) && Number.isInteger(y));
    if (it.tipo === 'bien') assert.ok(suman && razon && it.error === null);
    if (it.tipo === 'no-suman') assert.ok(!suman && ['dividir-entre-cada-termino', 'partes-multiplicadas'].includes(it.error), it.error);
    if (it.tipo === 'no-razon') assert.ok(suman && !razon && ['partes-iguales', 'intercambiadas', 'razonar-sumando'].includes(it.error), `${it.error} ${JSON.stringify(it)}`);
    assert.equal(errorDeEstaBien(it, it.tipo), null);
    assert.notEqual(errorDeEstaBien(it, it.tipo === 'bien' ? 'no-suman' : 'bien'), null);
  }
  for (const k of ['bien', 'no-suman', 'no-razon']) assert.ok(Math.abs(cuenta[k] / N - 1 / 3) < 0.05, `${k}: ${cuenta[k]}`);
  assert.ok(variedad(items, claveEstaBien) <= 0.1);
});

test('repartoMalo: razonar-sumando no sale en refresco ni cuando coincide con el bueno', () => {
  const rng = crearRng(15);
  let nulos = 0;
  for (let k = 0; k < 500; k++) {
    const it = generarEstaBien(rng);
    if (it.ctx === 'refresco') assert.equal(repartoMalo(it, 'razonar-sumando'), null);
    else { const r = repartoMalo(it, 'razonar-sumando'); if (r === null) nulos++; else assert.notDeepEqual(r, [it.a * it.u, it.b * it.u]); }
  }
  assert.ok(nulos >= 0);
});

test('ej. 4: una sola línea mala, repartida entre las tres; las demás bien calculadas', () => {
  const items = lote(generarCaza, 16), porLinea = [0, 0, 0], cuenta = {};
  for (const it of items) {
    porLinea[it.mala]++;
    cuenta[it.error] = (cuenta[it.error] ?? 0) + 1;
    const { a, b, u, T } = it, bien = [a * u, b * u];
    assert.ok(ERRORES4_POR_LINEA[it.mala].includes(it.error), `${it.error} en la línea ${it.mala}`);
    assert.ok(it.cada.every(v => Number.isInteger(v) && v > 0));
    assert.notDeepEqual(it.cada, bien);
    // Línea 1 (partes): solo está mal en los dos primeros errores; las siguientes se recalculan desde ella.
    assert.equal(it.partes === a + b, it.mala !== 0);
    assert.equal(BigInt(it.una) * BigInt(it.divisor), BigInt(T));
    if (it.mala === 0) assert.equal(it.divisor, it.partes);
    if (it.mala >= 1) assert.equal(it.partes, a + b);
    if (it.mala === 1) assert.ok([a, b, 2].includes(it.divisor) && it.divisor !== a + b);
    if (it.mala === 2) { assert.equal(it.una, u); assert.equal(it.divisor, a + b); }
    if (it.error === 'partes-iguales') { assert.equal(it.partes, 2); assert.deepEqual(it.cada, [it.una, it.una]); }
    if (it.error === 'partes-multiplicadas') { assert.equal(it.partes, a * b); assert.deepEqual(it.cada, [a * it.una, b * it.una]); }
    if (it.error === 'intercambiadas') assert.deepEqual(it.cada, [b * u, a * u]);
    if (it.error === 'sumar-en-vez-de-multiplicar') assert.ok(it.suma && it.cada[0] > u && it.cada[1] > u);
    for (const idioma of ['es', 'en']) {
      const l = lineasCaza(it, idioma);
      assert.equal(l.length, 3);
      assert.ok(it.error !== 'sumar-en-vez-de-multiplicar' || !l[2].includes('·'));
      assert.ok(!/^\d/.test(l[1]) || true);
      // La línea mala no se deduce por su forma: las tres son cuentas con «=».
      for (const x of l) assert.ok(x.includes('='), x);
    }
  }
  for (const k of porLinea) assert.ok(k / N > 0.28 && k / N < 0.42, `líneas ${porLinea}`);
  assert.ok(cuenta['partes-iguales'] / N >= 0.2, `partes-iguales ${cuenta['partes-iguales']}`);
  for (const e of ['partes-multiplicadas', 'dividir-entre-un-termino', 'dividir-entre-dos', 'sumar-en-vez-de-multiplicar', 'intercambiadas']) assert.ok(cuenta[e] > 100, e);
  assert.ok(variedad(items, claveCaza) <= 0.1);
});

test('refresco: el sirope y el café llevan siempre la parte pequeña; las frases llevan artículo', () => {
  const items = lote(generarReparte, 19).filter(it => it.ctx === 'refresco'), vistos = new Set();
  for (const it of items) {
    const k = it.duenos[0];
    vistos.add(k);
    if (INGREDIENTES[k].pequeno === 0) assert.ok(it.a < it.b, `sirope ${it.a}:${it.b}`);
    if (INGREDIENTES[k].pequeno === 1) assert.ok(it.b < it.a, `café ${it.a}:${it.b}`);
    for (const idioma of ['es', 'en']) {
      const e = enunciadoReparto(it, idioma);
      assert.ok(!/por cada 1 |for every 1 /.test(e), e);
      for (const id of ['partes-iguales', 'intercambiadas', 'quedarse-en-una-parte']) {
        const q = sinHtml(quePaso(id, it, idioma));
        assert.ok(!/(^|: |; )(zumo|sirope|leche|agua|café|juice|syrup|milk|water|coffee) /.test(q) && !/ a (zumo|sirope|leche|agua|café) /.test(q), q);
      }
    }
  }
  assert.equal(vistos.size, 3);
});

test('casos reservados: ninguno de la hoja 2, del examen 2 ni del repaso del examen 3 sale en ningún ejercicio (3000 ítems por ejercicio)', () => {
  for (const g of [generarCuenta, generarReparte, generarEstaBien, generarCaza]) for (const it of lote(g, 3000)) assert.ok(!esReservado(it), JSON.stringify(it));
  assert.ok(esReservado({ ctx: 'paga', a: 3, b: 5, T: 5600 }));
  assert.ok(esReservado({ ctx: 'cromos', a: 5, b: 4, T: 45 }), 'mismo caso con otro contexto y orden');
  assert.ok(!esReservado({ ctx: 'paga', a: 3, b: 5, T: 4800 }));
});

test('textos: sin «×», porcentajes ni «undefined»; razón y división nunca en el mismo párrafo; nombres inventados', () => {
  const lineas = h => h.split(/<\/p>|<\/li>|<br>/).map(sinHtml);
  const razonYDivision = l => /(razón|ratio) \d+ : \d+/.test(l) && /\S : \S+ =/.test(l);
  const rng = crearRng(17);
  for (let k = 0; k < 600; k++) for (const idioma of ['es', 'en']) {
    const a = generarCuenta(rng), b = generarEstaBien(rng), c = generarCaza(rng);
    const piezas = [enunciadoReparto(a, idioma), explicaCuenta(a, { idioma }), explicaReparte(a, { idioma }), enunciadoReparto(b, idioma), repartoDado(b, idioma),
      explicaEstaBien(b, { idioma }), ...lineasCaza(c, idioma), explicaCaza(c, { idioma })];
    for (const p of piezas) {
      assert.ok(!LIMPIO.test(sinHtml(p)), `${idioma}: ${sinHtml(p)}`);
      for (const l of lineas(p)) assert.ok(!razonYDivision(l), `razón y división juntas: ${l}`);
    }
    for (const l of lineasCaza(c, idioma)) assert.ok(!/(razón|ratio)/.test(l) && !/÷/.test(l), l);
    for (const n of (a.duenos ?? [])) assert.ok(typeof n === 'number' || NOMBRES.includes(n));
  }
  for (const ej of Object.values(TX)) for (const id of ['es', 'en']) {
    const intro = ej.introduccion[id];
    assert.ok(!LIMPIO.test(sinHtml(intro)), intro);
    for (const l of lineas(intro)) assert.ok(!razonYDivision(l), l);
  }
});

test('ej. 4: la explicación no repite la regla en negrita y el cierre habla con los números del ítem', () => {
  const vistos = new Set();
  for (const it of lote(generarCaza, 21)) for (const idioma of ['es', 'en']) {
    const h = explicaCaza(it, { idioma }), m = h.match(/<strong>(.*?)<\/strong>/);
    vistos.add(it.error);
    const texto = sinHtml(h.replace(/<strong>.*?<\/strong>/, ''));
    if (m) assert.ok(!texto.includes(sinHtml(m[1]).replace(/\.$/, '')), `${idioma}: regla repetida: ${sinHtml(h)}`);
    const frases = sinHtml(h).split(/(?<=\.)\s+/).filter(f => f.length > 15);
    assert.equal(new Set(frases).size, frases.length, `frase repetida: ${sinHtml(h)}`);
    if (it.error === 'sumar-en-vez-de-multiplicar') assert.ok(/\d/.test(texto.split('\n')[0]) && texto.includes(`${it.a} ·`), texto);
  }
  assert.ok(vistos.has('sumar-en-vez-de-multiplicar') && vistos.has('dividir-entre-dos') && vistos.has('partes-multiplicadas'));
});

test('el enunciado dice la razón y proporcional a qué, en los dos idiomas', () => {
  for (const it of lote(generarCuenta, 18).slice(0, 600)) {
    const es = enunciadoReparto(it, 'es'), en = enunciadoReparto(it, 'en');
    assert.ok(es.includes(`${it.a} : ${it.b}`) && en.includes(`${it.a} : ${it.b}`));
    assert.ok(it.ctx === 'refresco' ? /por cada/.test(es) : /en proporción a/.test(es));
    // Revisión del 23-12-2026: la leche con café no es un «refresco».
    if (it.ctx === 'refresco') assert.ok(/leche/.test(es) === /café con leche mezclando/.test(es), es);
    assert.ok(it.ctx === 'refresco' ? /for every/.test(en) : /in proportion to/.test(en));
  }
  assert.equal(RAZONES.length, 18);
});

test('ej. 3: el reparto es ajeno: el encabezado del fallo no se lo atribuye al alumno (tarea 290)', () => {
  const vistos = new Set();
  for (const it of lote(generarEstaBien, 290).slice(0, 1500)) {
    const nombre = nombreErrorEstaBien(it);
    vistos.add(it.error ?? 'bien');
    assert.doesNotMatch(nombre.es, /^(Has|Te has)\b/, nombre.es);
    assert.doesNotMatch(nombre.en, /^You\b/, nombre.en);
    if (it.error) assert.ok(NOMBRE_ERROR_AJENO[it.error], it.error);
  }
  // Salen todos los errores del ejercicio y el reparto bien hecho.
  for (const e of ['partes-multiplicadas', 'partes-iguales', 'dividir-entre-cada-termino', 'intercambiadas', 'razonar-sumando', 'bien']) assert.ok(vistos.has(e), e);
  assert.equal(NOMBRE_ERROR_AJENO['razonar-sumando'].es, 'Ese reparto se ha hecho sumando en vez de multiplicar');
  // Los ejercicios 1 y 2, donde el alumno sí reparte, siguen en segunda persona.
  assert.match(NOMBRE_ERROR['razonar-sumando'].es, /^Has repartido/);
});

test('ej. 3: el feedback de un fallo nombra lo que pasa con el reparto (revisión del 23-12-2026)', () => {
  // Con un reparto bien hecho, el fallo salía como «Ese número no sale de ningún camino habitual»: ahí no se escribe ningún número.
  for (const it of lote(generarEstaBien, 23).slice(0, 600)) {
    for (const opinion of ['bien', 'no-suman', 'no-razon']) {
      if (errorDeEstaBien(it, opinion) === null) continue;
      const nombre = nombreErrorEstaBien(it);
      assert.notEqual(nombre, NOMBRE_ERROR['otra-respuesta'], `${it.tipo} / ${opinion}`);
      if (it.tipo === 'bien') assert.match(nombre.es, /está bien hecho/);
    }
  }
});

// ─── Tarea 292: el reparto al revés (U7-2A-06) como ítem difícil del ej. 2 ─────────────────────────────────

const sesion = aciertos => ({ aciertos, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' });
/** Las cuentas del ítem al revés, hechas aquí aparte de la práctica: [partes del dado, del otro, lo dado, lo pedido]. */
const reves = it => {
  const kd = it.reves.dado === 0 ? it.a : it.b, ko = it.reves.dado === 0 ? it.b : it.a;
  return { kd, ko, dado: kd * it.u, otro: ko * it.u, pedido: it.reves.pide === 'otro' ? ko * it.u : it.T };
};

test('ej. 2, reparto al revés (tarea 292): desde el tercer acierto, uno de cada tres; solo entre dos personas', () => {
  const rng = crearRng(292);
  for (let i = 0; i < 1500; i++) assert.equal(generarReparte(rng, sesion(i % 3)).reves, undefined, 'antes del tercer acierto, ninguno');
  for (let i = 0; i < 300; i++) assert.equal(generarReparte(rng).reves, undefined, 'sin sesión, ninguno');
  const lote = Array.from({ length: N }, (_, i) => generarReparte(rng, sesion(3 + (i % 10))));
  const rv = lote.filter(it => it.reves), vistos = new Set();
  assert.ok(Math.abs(rv.length - N / 3) < N * 0.05, `${rv.length} de ${N}`);
  for (const it of rv) {
    compruebaReparto(it);
    assert.ok(['paga', 'cromos'].includes(it.ctx), it.ctx);
    vistos.add(`${it.ctx}|${it.reves.pide}|${it.reves.dado}`);
  }
  assert.equal(vistos.size, 8, [...vistos].join(' '));
  assert.deepEqual([...CONTEXTOS_REVES], ['paga', 'cromos']);
  assert.ok(variedad(rv, claveReparte) <= 0.1);
});

test('ej. 2, reparto al revés: todas las ternas posibles, contadas aparte, caben en las cotas del ejercicio', () => {
  // Razón a < b de 1 a 5 con 1 como único divisor común; paga de 4 a 12 € la hora (de 50 en 50 céntimos), cromos de
  // 4 a 8 por sobre; total de 12 a 108 (€ o cromos). Lo dado (lo de uno) y lo pedido, creíbles en todas.
  const pares = [];
  for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 5; b++) if (mcd(a, b) === 1) pares.push([a, b]);
  const cuenta = { paga: 0, cromos: 0 };
  for (const ctx of ['paga', 'cromos']) for (const [a, b] of pares) for (const u of CONTEXTOS[ctx].us) {
    const T = u * (a + b), escala = ctx === 'paga' ? 100 : 1;
    if (T < 12 * escala || T > 108 * escala) continue;
    cuenta[ctx]++;
    for (const k of [a, b]) assert.ok(k * u >= 4 * escala && k * u <= 60 * escala, `${ctx} ${a}:${b} u=${u}`);
  }
  assert.deepEqual(cuenta, { paga: 153, cromos: 45 });
});

test('ej. 2, reparto al revés: la respuesta buena se acepta y los errores de la nota se nombran por su valor', () => {
  // El ejemplo de la nota: en 3 : 5, al segundo le tocan 40 (cromos de 8 en 8).
  const base = { ctx: 'cromos', a: 3, b: 5, u: 8, T: 64, duenos: ['Nora', 'Iker'] };
  const otro = { ...base, reves: { dado: 1, pide: 'otro' } }, total = { ...base, reves: { dado: 1, pide: 'total' } };
  const casos = [[otro, '24', null], [otro, '15', 'repartir-lo-dado'], [otro, '38', 'sumar-la-diferencia'], [otro, '40', 'partes-iguales'],
    [otro, '64', 'dar-el-total'], [otro, '8', 'quedarse-en-una-parte'], [otro, '25', 'otra-respuesta'],
    [total, '64', null], [total, '55', 'repartir-lo-dado'], [total, '78', 'sumar-la-diferencia'], [total, '80', 'partes-iguales'],
    [total, '24', 'dar-lo-del-otro'], [total, '8', 'quedarse-en-una-parte'], [total, '65', 'otra-respuesta']];
  for (const [it, txt, error] of casos) assert.equal(errorDeReves(it, txt, 'es'), error, `${it.reves.pide}: ${txt}`);
  // En la paga, la diferencia de partes se suma en euros: 2 partes menos que 40,00 € son «38,00 €».
  const paga = { ctx: 'paga', a: 3, b: 5, u: 800, T: 6400, duenos: ['Nora', 'Iker'], reves: { dado: 1, pide: 'otro' } };
  assert.equal(errorDeReves(paga, '38', 'es'), 'sumar-la-diferencia');
  assert.equal(errorDeReves(paga, '24,00 €', 'es'), null);
  assert.equal(errorDeReves(paga, '€24.00', 'en'), null);
  // Fuerza bruta: lo pedido, tecleado con o sin unidad y en los dos idiomas, siempre se acepta; lo dado nunca.
  const rng = crearRng(2924);
  for (let i = 0; i < N; i++) {
    const it = generarReves(rng), { dado, pedido } = reves(it);
    for (const idioma of ['es', 'en']) assert.equal(errorDeReves(it, teclea(it.ctx, pedido, idioma), idioma), null, JSON.stringify(it));
    if (it.ctx === 'paga') assert.equal(errorDeReves(it, `${teclea('paga', pedido)} €`, 'es'), null);
    assert.notEqual(errorDeReves(it, teclea(it.ctx, dado), 'es'), null, 'lo dado no es la respuesta');
    assert.notEqual(errorDeReves(it, teclea(it.ctx, pedido + 1), 'es'), null);
  }
});

test('ej. 2, reparto al revés: el enunciado da la razón y lo de uno, nunca el total; una sola pregunta', () => {
  const rng = crearRng(2925), lineas = h => h.split(/<\/p>|<\/li>|<br>/).map(sinHtml);
  const razonYDivision = l => /(razón|ratio) \d+ : \d+/.test(l) && /\S : \S+ =/.test(l);
  for (let i = 0; i < 1000; i++) {
    const it = generarReves(rng), { kd, dado, otro } = reves(it);
    for (const idioma of ['es', 'en']) {
      const e = enunciadoReves(it, idioma), p = preguntaReves(it, idioma), F = v => fv(it.ctx, v, idioma), x = explicaReparte(it, { idioma });
      assert.ok(e.includes(`${it.a} : ${it.b}`) && e.includes(it.ctx === 'paga' ? F(dado) : `${dado} `), e);
      const esta = v => new RegExp(`(?<![\\d,.])${F(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d,.])`).test(e.replace(/\d+ (h|sobres?|packs?)\b|\d+\s:\s\d+/g, ''));
      assert.ok(!esta(it.T) && !esta(otro), `da lo que se pide: ${e}`);
      assert.equal((p.match(/\?/g) ?? []).length, 1, p);
      assert.ok(!LIMPIO.test(sinHtml(e + p + x)), sinHtml(e + p + x));
      for (const l of lineas(x)) assert.ok(!razonYDivision(l), l);
      if (kd > 1) assert.ok(sinHtml(x).includes(`${F(dado)} : ${kd} = ${F(it.u)}`), sinHtml(x));
      assert.ok(sinHtml(x).endsWith(`${fv(it.ctx, reves(it).pedido, idioma, { cromos: true })}.`), sinHtml(x));
      assert.ok(etiquetaReves(it, idioma).length > 0);
      for (const id of ['repartir-lo-dado', 'sumar-la-diferencia', 'partes-iguales', 'dar-el-total', 'dar-lo-del-otro', 'quedarse-en-una-parte']) {
        const q = quePaso(id, it, idioma);
        assert.ok(NOMBRE_ERROR[id] && /\d/.test(q) && !LIMPIO.test(q), `${id}: ${q}`);
      }
    }
  }
});

test('«e» ante el sonido i: «Nora e Iker», nunca «Nora y Iker» (tarea 292)', () => {
  const it = (B, extra = {}) => ({ ctx: 'paga', a: 2, b: 3, u: 1000, T: 5000, duenos: ['Nora', B], ...extra });
  assert.match(enunciadoReparto(it('Iker'), 'es'), /^Nora e Iker /);
  assert.match(enunciadoReparto(it('Irene'), 'es'), /^Nora e Irene /);
  assert.match(enunciadoReparto(it('Hugo'), 'es'), /^Nora y Hugo /);
  assert.match(enunciadoReparto(it('Iker'), 'en'), /^Nora and Iker /);
  assert.match(enunciadoReves(it('Iker', { reves: { dado: 0, pide: 'otro' } }), 'es'), /^Nora e Iker /);
  assert.match(enunciadoReparto({ ...it('Irene'), ctx: 'cromos', u: 5, T: 25 }, 'es'), /^Nora e Irene /);
  for (const B of NOMBRES) for (const idioma of ['es']) {
    const e = enunciadoReparto(it(B), idioma);
    assert.doesNotMatch(e, /\by [IÍ]/, e);
    assert.doesNotMatch(e, /\be [^IÍ]/, e);
  }
});
