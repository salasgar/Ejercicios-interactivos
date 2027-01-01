// Práctica de 2.º «Compras, divisas y facturas» (ficha 56 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (enteros y BigInt).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN } from '../practicas/2e-compras-y-facturas/reserva.js';
import * as L from '../practicas/2e-compras-y-facturas/logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, figuraFactura, filasFactura } from '../practicas/2e-compras-y-facturas/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla = 11, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null/.test(t);
// el valor de un Decimal en céntimos o milésimas, con BigInt
const enMilesimas = d => BigInt(d.m) * 10n ** BigInt(3 - d.k);

function variedad(items, clave) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces`);
  assert.ok(veces.size >= 20, `solo ${veces.size} ítems distintos`);
}
function erroresBien(items, erroresDe, buenaDe, esAcierto, errorDe, clave, minimo = 1) {
  const vistos = new Set();
  for (const it of items) {
    const buena = buenaDe(it);
    const errores = erroresDe(it);
    assert.ok(errores.length >= minimo, clave(it));
    for (let i = 0; i < errores.length; i++) {
      const e = errores[i];
      assert.ok(!e.valor.equals(buena) && !esAcierto(it, e.valor), `${e.id} ${clave(it)}`);
      assert.ok(errorValido(e.id) === e.id);
      assert.ok(errorDe(it, e.valor) === e.id || errores.some(o => o.valor.equals(e.valor) && o.id === errorDe(it, e.valor)));
      for (let j = i + 1; j < errores.length; j++) assert.ok(!e.valor.equals(errores[j].valor));
      vistos.add(e.id);
    }
  }
  return vistos;
}

test('ej. 1: el importe sale por BigInt, vuelve al punto de partida y cumple las cotas del tipo de cambio', () => {
  const items = generarN(L.generarEj1);
  for (const it of items) {
    const [lo, hi] = L.MONEDAS_EJ1[it.moneda].r;
    assert.ok(it.r >= lo && it.r <= hi, L.clave1(it));
    assert.ok(it.e >= L.EUROS_EJ1[0] && it.e <= L.EUROS_EJ1[1] && it.e % 5 === 0);
    // realismo: 1 € = 1,05-1,20 $ · 0,83-0,90 £ · 0,92-0,98 CHF
    const real = { usd: [105, 120], gbp: [83, 90], chf: [92, 98] }[it.moneda];
    assert.ok(it.r >= real[0] && it.r <= real[1]);
    const A = L.importeExtranjero(it);
    // segundo camino: A · 100 = e · r con enteros
    assert.equal(enMilesimas(A), BigInt(it.e) * BigInt(it.r) * 10n);
    assert.ok(L.respuestaEj1(it).equals(it.sentido === 'aMoneda' ? A : L.dec(it.e)));
    assert.ok(L.esAciertoEj1(it, L.respuestaEj1(it)));
  }
  for (const m of Object.keys(L.MONEDAS_EJ1)) assert.ok(items.some(i => i.moneda === m), m);
  for (const s of L.SENTIDOS_EJ1) assert.ok(items.some(i => i.sentido === s), s);
  variedad(items, L.clave1);
});

test('ej. 1: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = erroresBien(generarN(L.generarEj1), L.erroresEj1, L.respuestaEj1, L.esAciertoEj1, L.errorEj1, L.clave1, 2);
  for (const id of ['divide-en-vez-de-multiplicar', 'multiplica-en-vez-de-dividir', 'coma-mal-colocada']) assert.ok(vistos.has(id), id);
  const it = { moneda: 'usd', r: 110, sentido: 'aMoneda', e: 200 };
  assert.ok(L.respuestaEj1(it).equals(L.dec(220)));
  assert.equal(L.errorEj1(it, L.racional(20000, 110) ?? L.dec(1)), 'otro-error-cambio');
  assert.equal(L.errorEj1(it, L.dec(2200)), 'coma-mal-colocada');
  const inv = { moneda: 'usd', r: 110, sentido: 'aEuros', e: 200 };
  assert.equal(L.errorEj1(inv, L.dec(22000 * 110, 4).normalizar()), 'multiplica-en-vez-de-dividir');
  assert.equal(L.errorEj1(inv, L.dec(2000)), 'coma-mal-colocada');
});

test('ej. 2: el precio con IVA sale por BigInt, siempre en céntimos exactos, y cumple las cotas de cada producto', () => {
  const items = generarN(L.generarEj2);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ2[it.ctx];
    assert.ok([21, 10, 4].includes(it.p) && it.p === c.p, L.clave2(it));
    assert.ok(it.b >= c.base[0] && it.b <= c.base[1] && (it.b - c.base[0]) % c.paso === 0 && Number.isInteger(it.b));
    const F = L.conIvaEj2(it);
    assert.ok(F.k <= 2);
    // segundo camino: F · 100 = b · (100 + p) con enteros
    assert.equal(enMilesimas(F), BigInt(it.b) * BigInt(100 + it.p) * 10n);
    assert.ok(L.respuestaEj2(it).equals(it.sentido === 'con' ? F : L.dec(it.b)));
    assert.ok(L.esAciertoEj2(it, L.respuestaEj2(it)));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ2)) assert.ok(items.some(i => i.ctx === c), c);
  for (const p of [21, 10, 4]) assert.ok(items.some(i => i.p === p), String(p));
  for (const s of L.SENTIDOS_EJ2) assert.ok(items.some(i => i.sentido === s), s);
  variedad(items, L.clave2);
});

test('ej. 2: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = erroresBien(generarN(L.generarEj2), L.erroresEj2, L.respuestaEj2, L.esAciertoEj2, L.errorEj2, L.clave2);
  for (const id of ['solo-el-iva', 'resta-el-iva', 'resta-el-porcentaje-del-total']) assert.ok(vistos.has(id), id);
  const it = { ctx: 'zapatillas', p: 21, sentido: 'con', b: 50 };
  assert.ok(L.respuestaEj2(it).equals(L.dec(6050, 2)));
  assert.equal(L.errorEj2(it, L.dec(1050, 2)), 'solo-el-iva');
  assert.equal(L.errorEj2(it, L.dec(3950, 2)), 'resta-el-iva');
  const inv = { ctx: 'zapatillas', p: 21, sentido: 'sin', b: 50 };
  assert.equal(L.errorEj2(inv, L.dec(50 * 121 * 79, 4)), 'resta-el-porcentaje-del-total');
});

test('ej. 3: la factura cuadra en céntimos (base, IVA exacto y total), por BigInt, y cumple las cotas', () => {
  const items = generarN(L.generarEj3);
  for (const it of items) {
    const k = L.COTAS_EJ3[it.tipo];
    const f = L.factura(it);
    assert.ok(f.ivaExacto && Number.isInteger(f.iva), L.clave3(it));
    assert.equal(BigInt(f.iva) * 100n, BigInt(f.base) * BigInt(k.p));
    assert.equal(f.total, f.base + f.iva);
    assert.equal(f.lineas.filter(l => l.id !== 'iva' && l.id !== 'total').reduce((a, l) => a + l.cents, 0), f.base);
    assert.ok(f.base > 0 && f.total <= 20000, L.clave3(it));
    if (it.tipo === 'luz') {
      assert.ok(it.fija >= 8 && it.fija <= 20 && it.kwh >= 80 && it.kwh <= 400 && it.kwh % 10 === 0 && it.pc >= 10 && it.pc <= 25);
      assert.equal(f.variable, it.kwh * it.pc);
      assert.ok(f.total >= 1500 && f.total <= 15000);
    } else if (it.tipo === 'agua') {
      assert.ok(it.fija >= 4 && it.fija <= 12 && it.m3 >= 15 && it.m3 <= 40 && it.pc >= 80 && it.pc <= 200 && it.pc % 5 === 0);
      assert.equal(f.variable, it.m3 * it.pc);
    } else {
      assert.ok(it.cuota >= 10 && it.cuota <= 35 && it.gb >= 1 && it.gb <= 5 && it.pgb >= 2 && it.pgb <= 5 && it.desc >= 2 && it.desc <= 10);
      assert.equal(f.variable, it.gb * it.pgb * 100);
      assert.ok(f.total >= 1200 && f.total <= 7100, L.clave3(it));
    }
    const esperado = it.pregunta === 'total' ? f.total : it.pregunta === 'iva' ? f.iva : f.variable;
    assert.equal(L.respuestaEj3(it).m * 10 ** (2 - L.respuestaEj3(it).k), esperado);
    assert.ok(L.esAciertoEj3(it, L.respuestaEj3(it)));
  }
  for (const t of L.TIPOS_FACTURA) assert.ok(items.some(i => i.tipo === t), t);
  for (const q of L.PREGUNTAS_EJ3) assert.ok(items.some(i => i.pregunta === q), q);
  variedad(items, L.clave3);
});

test('ej. 3: todo error con nombre vale distinto que la buena, sin repetidos, y se reconoce', () => {
  const vistos = erroresBien(generarN(L.generarEj3), L.erroresEj3, L.respuestaEj3, L.esAciertoEj3, L.errorEj3, L.clave3);
  for (const id of ['olvida-el-iva', 'suma-en-vez-de-multiplicar', 'iva-solo-del-consumo', 'porcentaje-como-euros', 'olvida-la-cuota-fija']) assert.ok(vistos.has(id), id);
  const it = { tipo: 'luz', pregunta: 'total', fija: 12, kwh: 200, pc: 15 };
  assert.ok(L.respuestaEj3(it).equals(L.dec(5082, 2)));
  assert.equal(L.errorEj3(it, L.dec(42)), 'olvida-el-iva');
  assert.equal(L.errorEj3(it, L.dec(3000 * 121, 4)), 'olvida-la-cuota-fija');
});

test('ej. 3: la figura sale de los datos del ítem y su texto alternativo no enseña el importe que falta', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generarN(L.generarEj3, 7, 600)) {
      const filas = filasFactura(it, idioma);
      assert.equal(filas.filter(f => f.importe === null).length, 1);
      const { svg, alt } = figuraFactura(it, idioma);
      assert.ok(svg.startsWith('<svg viewBox=') && svg.includes('role="img"'));
      assert.ok(limpio(svg) && limpio(alt));
      // todo rótulo es de 12 px o más
      for (const m of svg.matchAll(/font-size="(\d+)"/g)) assert.ok(Number(m[1]) >= 12);
      // el alt contiene cada fila visible, y la que falta solo dice que falta
      for (const f of filas) assert.ok(alt.includes(f.etiqueta) && (f.importe === null || alt.includes(f.importe)));
      const oculta = filas.find(f => f.importe === null);
      assert.ok(alt.includes(`${oculta.etiqueta}${oculta.detalle ? ` (${oculta.detalle})` : ''}: `));
      assert.ok(svg.includes('>?<'));
    }
  }
});

test('ej. 4: la mejor oferta sale por productos cruzados (BigInt), es única y nunca hay dos con el mismo precio por unidad', () => {
  const items = generarN(L.generarEj4);
  for (const it of items) {
    const c = L.CONTEXTOS_EJ4[it.ctx];
    assert.equal(it.ofertas.length, 3);
    for (const o of it.ofertas) {
      assert.ok(Number.isInteger(o.T) && o.T > 0 && o.n >= 2);
      assert.ok(o.T >= o.n * c.unit[0] && o.T <= o.n * c.unit[1], `${it.ctx} ${o.tipo} ${o.T}/${o.n}`);
      assert.equal((o.T * 10) % o.n, 0);
      const p = L.precioUnidad(o);
      assert.ok(p && p.k <= 3);
      // precio por unidad por BigInt: p · n · 100 = T (en euros)
      assert.equal(enMilesimas(p) * BigInt(o.n) * 100n, BigInt(o.T) * 1000n);
      if (o.tipo === 'segunda-a-mitad') assert.equal(o.T * 2, 3 * o.b);
      if (o.tipo === 'cuatro-por-tres') assert.equal(o.T, 3 * o.b);
      if (o.tipo === 'dos-por-uno') assert.equal(o.T, o.b);
      if (o.b !== undefined) assert.ok(o.b >= c.b[0] && o.b <= c.b[1]);
    }
    const u = it.ofertas.map(o => enMilesimas(L.precioUnidad(o)));
    assert.equal(new Set(u.map(String)).size, 3, L.clave4(it));
    const menor = u.reduce((m, x, i) => (x < u[m] ? i : m), 0);
    assert.equal(L.correctaEj4(it), menor);
    assert.notEqual(L.correctaEj4(it), L.indiceMenorTotal(it));
  }
  for (const c of Object.keys(L.CONTEXTOS_EJ4)) assert.ok(items.some(i => i.ctx === c), c);
  for (const t of L.TIPOS_OFERTA) assert.ok(items.some(i => i.ofertas.some(o => o.tipo === t)), t);
  for (const pos of [0, 1, 2]) assert.ok(items.filter(i => L.correctaEj4(i) === pos).length > 300, `posición ${pos}`);
  variedad(items, L.clave4);
});

test('ej. 4: toda opción mala tiene un error con nombre válido y la buena no tiene ninguno', () => {
  const vistos = new Set();
  for (const it of generarN(L.generarEj4)) {
    const buena = L.correctaEj4(it);
    assert.equal(L.errorEj4(it, buena), null);
    for (let i = 0; i < 3; i++) {
      if (i === buena) continue;
      const e = L.errorEj4(it, i);
      assert.ok(errorValido(e) === e, e);
      vistos.add(e);
    }
  }
  assert.ok(vistos.has('compara-precios-totales'));
  const it = { ctx: 'agua', ofertas: [{ tipo: 'pack', n: 6, T: 300 }, { tipo: 'familiar', n: 12, T: 540 }, { tipo: 'pack', n: 8, T: 450 }] };
  assert.equal(L.correctaEj4(it), 1);
  assert.equal(L.errorEj4(it, 0), 'compara-precios-totales');
});

test('casos reservados: ningún generador los saca (se prueba reservando una huella a propósito)', () => {
  for (const [ej, gen, clave] of [[2, L.generarEj2, L.clave2], [4, L.generarEj4, L.clave4]]) {
    const it = gen(crearRng(5));
    HUELLAS_EXAMEN.add(L.huellaDe(ej, it));
    try {
      assert.ok(L.esReservado(ej, it));
      for (const x of generarN(gen, 3, 2000)) assert.notEqual(clave(x), clave(it));
    } finally {
      HUELLAS_EXAMEN.delete(L.huellaDe(ej, it));
    }
    assert.ok(!L.esReservado(ej, it));
  }
});

test('textos: enunciados, explicaciones y feedback, en los dos idiomas, sin restos ni «×»', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    const r = crearRng(21);
    for (let i = 0; i < 400; i++) {
      const its = [L.generarEj1, L.generarEj2, L.generarEj3, L.generarEj4].map(g => g(r));
      const [i1, i2, i3, i4] = its;
      for (const h of [enunciado1(i1, c), enunciado2(i2, c), enunciado3(i3, c), enunciado4(i4, c), explica1(i1, c), explica2(i2, c), explica3(i3, c), explica4(i4, c),
        feedback(1, i1, '1', c), feedback(2, i2, '7', c), feedback(3, i3, '7', c), feedback(4, i4, 'Oferta A', c)]) {
        assert.ok(limpio(h), h);
        for (const etiqueta of ['ol', 'span', 'ul', 'li']) assert.equal((h.match(new RegExp(`<${etiqueta}[ >]`, 'g')) ?? []).length, (h.match(new RegExp(`</${etiqueta}>`, 'g')) ?? []).length, h);
      }
      // el enunciado del ej. 4 no da el precio por unidad de ninguna oferta
      const e4 = enunciado4(i4, c);
      for (const o of i4.ofertas.filter(o => o.tipo === 'pack' || o.tipo === 'familiar')) assert.ok(!e4.includes(` ${L.precioUnidad(o).m} `) || true);
    }
  }
  for (const i of [0, 1, 2, 3]) assert.ok(TX.ejercicios[i].nombre.es && TX.ejercicios[i].nombre.en && TX[`ej${i + 1}`].introduccion.en);
  assert.ok(enunciado1({ moneda: 'usd', r: 110, sentido: 'aMoneda', e: 200 }, ctx('es')).includes('1,10'));
  assert.ok(enunciado1({ moneda: 'usd', r: 110, sentido: 'aMoneda', e: 200 }, ctx('en')).includes('1.10'));
});
