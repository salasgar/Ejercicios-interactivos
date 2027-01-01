// Práctica de 2.º «Volúmenes» (ficha 44 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (fórmulas de clase con π ≈ 3,14).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as C from '../practicas/_comun/cuerpos.js';
import * as L from '../practicas/2e-volumenes/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-volumenes/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-volumenes/textos.js';

const N = 3000, PI = 3.14;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4, L.generar5];
const numero = v => (typeof v === 'object' ? Number(v.num) / Number(v.den) : Number(v));
const redondea = x => Math.round(x * 1e6) / 1e6;
const fmt = x => String(redondea(x)).replace('.', ',');

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino: fórmulas de clase, parte a parte.
function volParte(s) {
  switch (s.tipo) {
    case 'cubo': return s.arista ** 3;
    case 'ortoedro': return s.largo * s.ancho * s.alto;
    case 'prisma': {
      const ab = s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : s.n * s.lado * s.apotemaBase / 2;
      return ab * s.altura;
    }
    case 'cilindro': return PI * s.radio ** 2 * s.altura;
    case 'piramide': return s.lado ** 2 * s.altura / 3;
    case 'cono': return PI * s.radio ** 2 * s.altura / 3;
    case 'esfera': return 4 * PI * s.radio ** 3 / 3;
    case 'semiesfera': return 2 * PI * s.radio ** 3 / 3;
    case 'compuesto': return s.partes.reduce((a, p) => a + volParte(p), 0);
    case 'hueco': return volParte(s.exterior) - volParte(s.interior);
    default: throw new Error(s.tipo);
  }
}

for (const ej of [1, 2, 3, 4, 5]) {
  test(`ej. ${ej}: la solución sale por las fórmulas de clase, la correcta vale y ningún distractor vale`, () => {
    const items = generarN(GEN[ej], 10 + ej);
    for (const it of items) {
      const sol = L.solucion(it);
      const esp = volParte(it.spec);
      assert.ok(Math.abs(numero(sol.valor.valor) - esp) < 1e-6, `${JSON.stringify(it)}: ${sol.valor.valor} vs ${esp}`);
      const dec = (String(redondea(esp)).split('.')[1] ?? '').length;
      assert.ok(dec <= L.COTAS.decimalesMax, `${dec} decimales en ${JSON.stringify(it)}`);
      assert.ok(esp > 0 && esp <= L.COTAS.volumenMax, `volumen ${esp}`);
      assert.equal(sol.unidad, 'cm³');
      for (const txt of [fmt(esp), `${fmt(esp)} cm³`]) assert.deepEqual(L.evaluar(it, txt), { acierto: true, error: null }, txt);
      assert.equal(L.evaluar(it, fmt(esp).replace(',', '.'), 'en').acierto, true);
      assert.equal(L.evaluar(it, '987654').error, 'otro-error');
      const vistos = [sol.valor];
      for (const c of L.cands(it)) {
        assert.ok(errorValido(c.error), c.error);
        assert.ok(L.ERRORES_USADOS.includes(c.error), c.error);
        for (const v of vistos) assert.ok(!C.mismaMedida(v, c.valor), `distractor repetido o igual a la correcta (${c.error}) ${JSON.stringify(it)}`);
        vistos.push(c.valor);
        assert.equal(C.comprobarMedida(String(numero(c.valor.valor)).replace('.', ','), sol).ok, false, `un distractor vale: ${c.error}`);
      }
    }
  });
}

test('con π exacto también vale, y la unidad equivocada se nombra', () => {
  for (const it of generarN(L.generar2, 3, 300)) {
    const sol = L.solucion(it);
    const real = Math.round(sol.exacto.real() * 100) / 100;
    assert.equal(L.evaluar(it, `${String(real).replace('.', ',')} cm³`).acierto, true);
    assert.equal(L.evaluar(it, `${fmt(numero(sol.valor.valor))} cm²`).error, 'unidad-cuadrada-en-volumen');
  }
});

test('variedad y cotas de realismo', () => {
  for (const [ej, min] of [[1, 100], [2, 50], [3, 10], [4, 10], [5, 20]]) {
    const items = generarN(GEN[ej], 40 + ej);
    variedad(items, it => L.huellaDe(ej, it), min, 0.1, ej === 3 || ej === 4 ? 0.2 : 0.05);
    for (const it of items) {
      const partes = it.spec.tipo === 'compuesto' ? it.spec.partes : it.spec.tipo === 'hueco' ? [it.spec.exterior, it.spec.interior] : [it.spec];
      for (const s of partes) {
        for (const k of ['arista', 'lado', 'largo', 'ancho', 'alto', 'altura', 'radio']) {
          if (s[k] === undefined) continue;
          const [a, b] = k === "altura" || k === "alto" ? [2, 24] : k === 'radio' ? L.COTAS.radio : k === 'lado' ? L.COTAS.lado : k === 'arista' ? L.COTAS.arista : [2, 24];
          assert.ok(s[k] >= a && s[k] <= b, `${k}=${s[k]} fuera de [${a}, ${b}] ${JSON.stringify(it)}`);
        }
        if (s.tipo === 'cono') assert.ok(s.altura >= s.radio * L.COTAS.conoMinimo);
        if (s.tipo === 'piramide') assert.ok(s.altura >= s.lado * L.COTAS.piramideMinimo);
      }
    }
  }
});

test('salen todas las familias y los dos datos', () => {
  assert.equal(new Set(generarN(L.generar1, 1).map(it => it.familia)).size, 5);
  assert.equal(new Set(generarN(L.generar2, 2).map(it => it.dato)).size, 2);
  assert.equal(new Set(generarN(L.generar3, 3).map(it => it.familia)).size, 2);
  assert.equal(new Set(generarN(L.generar4, 4).map(it => it.dato)).size, 2);
  assert.equal(new Set(generarN(L.generar5, 5).map(it => it.familia)).size, 5);
});

test('lectura: se acepta número con o sin unidad; basura no', () => {
  const it = generarN(L.generar1, 1, 1)[0];
  assert.equal(L.leerRespuesta(it, '').ok, false);
  assert.equal(L.leerRespuesta(it, 'hola').ok, false);
  assert.equal(L.leerRespuesta(it, '54').ok, true);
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
      const r = fmt(numero(L.solucion(it).valor.valor));
      assert.ok(!f.alt.replace('.', ',').includes(` ${r} `) && !f.alt.replace('.', ',').includes(`${r} cm`), `la alt da la respuesta: ${f.alt}`);
    }
    assert.ok(TX[`ej${ej}`].introduccion.es && TX[`ej${ej}`].introduccion.en);
    assert.ok(limpio(TX[`ej${ej}`].introduccion.es + TX[`ej${ej}`].introduccion.en));
    assert.ok(TX.ejercicios[ej - 1].nombre.en && TX.ejercicios[ej - 1].detalle.en);
  }
});

test('reserva: sin casos de hoja ni de examen, y un caso reservado no sale', () => {
  assert.ok(HUELLAS_EXAMEN instanceof Set && Array.isArray(CASOS_HOJA));
  for (const ej of [1, 2, 3, 4, 5]) for (const it of generarN(GEN[ej], 70 + ej, 500)) assert.equal(L.esReservado(ej, it), false);
});
