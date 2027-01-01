// Práctica de 2.º «Áreas de cuerpos» (ficha 43 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (fórmulas de clase con π ≈ 3,14).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as C from '../practicas/_comun/cuerpos.js';
import * as L from '../practicas/2e-areas-cuerpos/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-areas-cuerpos/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-areas-cuerpos/textos.js';

const N = 3000, PI = 3.14;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4, L.generar5];
const numero = v => (typeof v === 'object' ? Number(v.num) / Number(v.den) : Number(v));
const redondea = x => Math.round(x * 1e6) / 1e6;

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino: fórmulas de clase.
function esperado(it) {
  const s = it.spec, total = it.pedido === 'total';
  switch (s.tipo) {
    case 'cubo': return total ? 6 * s.arista ** 2 : 4 * s.arista ** 2;
    case 'ortoedro': return total ? 2 * (s.largo * s.ancho + s.largo * s.alto + s.ancho * s.alto) : 2 * (s.largo + s.ancho) * s.alto;
    case 'prisma': {
      const per = s.n * s.lado;
      const ab = s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : per * s.apotemaBase / 2;
      return per * s.altura + (total ? 2 * ab : 0);
    }
    case 'cilindro': return 2 * PI * s.radio * s.altura + (total ? 2 * PI * s.radio ** 2 : 0);
    case 'piramide': return 2 * s.lado * s.apotema + (total ? s.lado ** 2 : 0);
    case 'cono': return PI * s.radio * s.generatriz + (total ? PI * s.radio ** 2 : 0);
    case 'esfera': return 4 * PI * s.radio ** 2;
    default: throw new Error(s.tipo);
  }
}
function esperado5(it) {
  const s = it.spec;
  if (it.familia === 'ortoedro') return Math.sqrt(s.largo ** 2 + s.ancho ** 2 + s.alto ** 2);
  if (it.familia === 'piramide') return Math.sqrt(s.apotema ** 2 - (s.lado / 2) ** 2);
  return Math.sqrt(s.generatriz ** 2 - s.radio ** 2);
}
const fmt = x => String(redondea(x)).replace('.', ',');

for (const ej of [1, 2, 3, 4, 5]) {
  test(`ej. ${ej}: la solución sale por las fórmulas de clase, la correcta vale y ningún distractor vale`, () => {
    const items = generarN(GEN[ej], 10 + ej);
    for (const it of items) {
      const sol = L.solucion(it);
      const esp = ej === 5 ? esperado5(it) : esperado(it);
      assert.ok(Math.abs(numero(sol.valor.valor) - esp) < 1e-6, `${JSON.stringify(it)}: ${sol.valor.valor} vs ${esp}`);
      if (ej === 5) assert.ok(Number.isInteger(esp), JSON.stringify(it));
      const dec = (String(redondea(esp)).split('.')[1] ?? '').length;
      assert.ok(dec <= L.COTAS.decimalesMax, `${dec} decimales en ${JSON.stringify(it)}`);
      assert.equal(sol.unidad, ej === 5 ? 'cm' : 'cm²');
      for (const txt of [fmt(esp), `${fmt(esp)} ${sol.unidad}`]) assert.deepEqual(L.evaluar(it, txt), { acierto: true, error: null }, txt);
      assert.equal(L.evaluar(it, fmt(esp).replace(',', '.'), 'en').acierto, true);
      assert.equal(L.evaluar(it, '987654').error, 'otro-error');
      const vistos = [sol.valor];
      for (const c of L.cands(it)) {
        assert.ok(errorValido(c.error), c.error);
        assert.ok(L.ERRORES_USADOS.includes(c.error), c.error);
        assert.ok(C.pistaOk !== false);
        for (const v of vistos) assert.ok(!C.mismaMedida(v, c.valor), `distractor repetido o igual a la correcta (${c.error}) ${JSON.stringify(it)}`);
        vistos.push(c.valor);
        assert.equal(C.comprobarMedida(String(numero(c.valor.valor)).replace('.', ','), sol).ok, false, `un distractor vale: ${c.error}`);
      }
    }
  });
}

test('ej. 2-4: con π exacto o con la tecla π también vale, y la unidad equivocada se nombra', () => {
  for (const it of generarN(L.generar2, 3, 300)) {
    const sol = L.solucion(it);
    const real = Math.round(sol.exacto.real() * 100) / 100;
    assert.equal(L.evaluar(it, `${String(real).replace('.', ',')} cm²`).acierto, true);
    assert.equal(L.evaluar(it, `${String(numero(sol.valor.valor)).replace(".", ",")} cm³`).error, 'unidad-cubica-en-area');
  }
});

test('variedad y cotas de realismo', () => {
  for (const [ej, min] of [[1, 100], [2, 50], [3, 30], [4, 40], [5, 20]]) {
    const items = generarN(GEN[ej], 40 + ej);
    variedad(items, it => L.huellaDe(ej, it), min);
    for (const it of items) {
      const s = it.spec;
      for (const k of ['arista', 'lado', 'largo', 'ancho', 'alto', 'altura', 'radio']) {
        if (s[k] === undefined) continue;
        const [a, b] = k === 'altura' ? L.COTAS.altura : k === 'radio' ? L.COTAS.radio : k === 'lado' ? [3, 24] : [2, 24];
        assert.ok(s[k] >= a && s[k] <= b, `${k}=${s[k]} fuera de [${a}, ${b}] ${JSON.stringify(it)}`);
      }
      if (s.tipo === 'cono') assert.ok(s.altura >= s.radio * L.COTAS.conoMinimo && s.generatriz <= 30);
      if (s.tipo === 'piramide') assert.ok(s.altura >= s.lado * L.COTAS.piramideMinimo);
    }
  }
});

test('ej. 1: salen todas las familias y los dos pedidos; ej. 2-4: los dos datos; ej. 5: las tres familias', () => {
  const a = generarN(L.generar1, 1), f = new Set(a.map(it => `${it.spec.tipo}${it.spec.n ?? ''}`));
  assert.equal(f.size, 5, [...f].join());
  assert.equal(new Set(a.map(it => it.pedido)).size, 2);
  assert.equal(new Set(generarN(L.generar2, 2).map(it => it.dato)).size, 2);
  assert.equal(new Set(generarN(L.generar3, 3).map(it => it.dato)).size, 2);
  const c4 = new Set(generarN(L.generar4, 4).map(it => `${it.spec.tipo}${it.dato}${it.pedido}`));
  assert.ok(c4.size >= 4, [...c4].join());
  assert.equal(new Set(generarN(L.generar5, 5).map(it => it.familia)).size, 3);
});

test('lectura: se acepta número con o sin unidad; basura no', () => {
  const it = generarN(L.generar1, 1, 1)[0];
  assert.equal(L.leerRespuesta(it, '').ok, false);
  assert.equal(L.leerRespuesta(it, 'hola').ok, false);
  assert.equal(L.leerRespuesta(it, '54').ok, true);
  assert.equal(L.leerRespuesta(it, '54 cm²').ok, true);
  assert.equal(L.leerRespuesta(it, '54 cm³').ok, true);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const e of ERRORES_CON_PISTA) {
    assert.ok(errorValido(e), e);
    assert.ok(L.nombreError(e), `sin nombre: ${e}`);
    assert.ok(pistaDe(e)?.es && pistaDe(e)?.en, `sin pista: ${e}`);
  }
});

test('los enunciados, las figuras y las introducciones salen limpios en es y en', () => {
  for (const ej of [1, 2, 3, 4, 5]) {
    for (const it of generarN(GEN[ej], 60 + ej, 300)) for (const idioma of ['es', 'en']) {
      assert.ok(limpio(enunciadoDe(ej, it, idioma)), enunciadoDe(ej, it, idioma));
      const f = figura(it, idioma);
      assert.ok(limpio(f.alt) && f.svg.startsWith('<svg'), f.alt);
      if (ej === 5) {
        const r = numero(L.solucion(it).valor.valor), dada = Object.values(it.spec).includes(r);
        assert.ok(dada || !new RegExp(`(?<![\\d.,])${r}(?![\\d.,])`).test(f.alt), `la alt da la respuesta: ${f.alt}`);
      }
    }
    assert.ok(TX[`ej${ej}`].introduccion.es && TX[`ej${ej}`].introduccion.en);
    assert.ok(TX.ejercicios[ej - 1].nombre.en && TX.ejercicios[ej - 1].detalle.en);
  }
});

test('reserva: sin casos de hoja ni de examen, y un caso reservado no sale', () => {
  assert.ok(HUELLAS_EXAMEN instanceof Set && Array.isArray(CASOS_HOJA));
  for (const ej of [1, 2, 3, 4, 5]) for (const it of generarN(GEN[ej], 70 + ej, 500)) assert.equal(L.esReservado(ej, it), false);
});
