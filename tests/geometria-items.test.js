// Subtipos de los cuatro generadores de geometría (ángulos, perímetros y áreas, polígonos y triángulos,
// teorema de Pitágoras) y destrezas del inventario de la unidad 8 que declara cada uno (tarea 278 del
// reparto PU2). Fuerza bruta: 3000 ítems por subtipo con semilla fija, la correcta recalculada aparte
// desde los parámetros del enunciado y con enteros, las cotas de cada contexto (acta de la U8), las
// ternas del acta y la regla de oro: ninguna opción vale lo mismo que otra.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// index.js primero: los generadores importan de él y el ciclo solo se resuelve así.
import { TIPOS, crearRng } from '../src/ejercicios/index.js';
import { preguntaDe } from '../src/textos.js';
import {
  RECTANGULOS, CUADRADOS, TRIANGULOS, CIRCULOS, PERIMETRO_O_AREA, TERRENOS, PITAGORAS, PITAGORAS_DEC,
  TERNAS, TERNAS_DECIMALES, PI_CENT,
} from '../src/ejercicios/contextos_geometria.js';

const ID_U8 = /^U8-[1-6][ABC]-\d{2}$/;
const SEMILLAS = 3000;
const INVENTARIO = (() => {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'docencia', 'rutas.json'), 'utf8'));
    return path.join(cfg.apuntes, '8. Geometry', 'inventario-unidad8.tsv');
  } catch (e) { return null; }
})();

const TIPOS_U8 = ['angulos', 'perimetros_areas', 'poligonos_triangulos', 'teorema_pitagoras'];

for (const id of TIPOS_U8) {
  const tipo = TIPOS[id];
  test(`${id}: cada subtipo declara destrezas con identificador U8-… y el módulo es su unión`, () => {
    assert.ok(tipo.subtipos?.length > 0, `${id}: sin subtipos`);
    const ids = tipo.subtipos.map(s => s.id);
    assert.equal(new Set(ids).size, ids.length, 'ids de subtipo repetidos');
    for (const { id: sid, items } of tipo.subtipos) {
      assert.ok(Array.isArray(items) && items.length > 0, `${sid}: sin items`);
      for (const it of items) assert.match(it, ID_U8, `${sid}: identificador raro «${it}»`);
    }
    assert.deepEqual(tipo.items, [...new Set(tipo.subtipos.flatMap(s => s.items))].sort());
  });

  test(`${id}: todos los ids existen en el inventario de la unidad 8 y ninguno es tipo_test = no (si está el fichero)`, { skip: !(INVENTARIO && fs.existsSync(INVENTARIO)) && 'sin el inventario (carpeta de iCloud)' }, () => {
    const filas = fs.readFileSync(INVENTARIO, 'utf8').normalize('NFC').split('\n').slice(1).filter(Boolean).map(f => f.split('\t'));
    const porId = new Map(filas.map(f => [f[0], f]));
    for (const it of tipo.items) {
      assert.ok(porId.has(it), `${it} no está en el inventario`);
      assert.notEqual(porId.get(it)[8], 'no', `${it} es tipo_test = no`);
    }
  });
}

// --- Lectura de opciones y parámetros ----------------------------------------------------------

/** «12{,}5~\text{m}^{2}» → { cent: 1250, u: 'm', d: 2 };  «45^{\circ}» → { cent: 4500, u: 'deg', d: 1 }. */
function leer(tex) {
  const m = tex.match(/^(-?[\d\\,{}]+)(?:~\\text\{(\w+)\}(\^\{2\})?|\^\{\\circ\})$/);
  assert.ok(m, `opción rara: ${tex}`);
  const n = m[1].replace(/\\,/g, '').replace('{,}', '.');
  return { cent: Math.round(parseFloat(n) * 100), u: m[2] ?? 'deg', d: m[3] ? 2 : 1 };
}
const clave = o => { const v = leer(o.tex); return `${v.cent}|${v.u}|${v.d}`; };
const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
const enRango = (v, [min, max], que) => assert.ok(v >= min && v <= max, `${que} = ${v} fuera de [${min}, ${max}]`);
const ctxDe = (cl, prefijo, lista) => {
  const c = lista.find(x => cl === `${prefijo}_${x.id}`);
  assert.ok(c, `clave sin contexto: ${cl}`);
  return c;
};
const sinRaiz = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };

// --- Comprobaciones por familia de clave de pregunta -------------------------------------------
// Cada una recibe los parámetros del enunciado y devuelve la correcta esperada { cent, u, d }.

const FAMILIAS = [
  ['perimetro_rectangulo', RECTANGULOS, (p, c) => { enRango(+p.b, c.b, 'b'); enRango(+p.h, c.h, 'h'); return { cent: 200 * (+p.b + +p.h), u: c.u, d: 1 }; }],
  ['area_rectangulo', RECTANGULOS, (p, c) => { enRango(+p.b, c.b, 'b'); enRango(+p.h, c.h, 'h'); return { cent: 100 * p.b * p.h, u: c.u, d: 2 }; }],
  ['perimetro_cuadrado', CUADRADOS, (p, c) => { enRango(+p.l, c.l, 'l'); return { cent: 400 * p.l, u: c.u, d: 1 }; }],
  ['area_cuadrado', CUADRADOS, (p, c) => { enRango(+p.l, c.l, 'l'); return { cent: 100 * p.l * p.l, u: c.u, d: 2 }; }],
  ['area_triangulo', TRIANGULOS, (p, c) => { enRango(+p.b, c.b, 'b'); enRango(+p.h, c.h, 'h'); assert.equal((p.b * p.h) % 2, 0); return { cent: 50 * p.b * p.h, u: c.u, d: 2 }; }],
  ['longitud_circunferencia', CIRCULOS, (p, c) => { enRango(+p.r, c.r, 'r'); return { cent: 2 * PI_CENT * p.r, u: c.u, d: 1 }; }],
  ['area_circulo', CIRCULOS, (p, c) => { enRango(+p.r, c.r, 'r'); return { cent: PI_CENT * p.r * p.r, u: c.u, d: 2 }; }],
  ['perimetro_o_area', PERIMETRO_O_AREA, (p, c) => {
    enRango(+p.b, c.b, 'b'); enRango(+p.h, c.h, 'h');
    return c.pide === 'per' ? { cent: 200 * (+p.b + +p.h), u: c.u, d: 1 } : { cent: 100 * p.b * p.h, u: c.u, d: 2 };
  }],
  ['hectarea_a_metros', TERRENOS, (p, c) => {
    const ha10 = Math.round(num(p.x) * 10); enRango(ha10, c.ha10, 'ha ×10');
    assert.equal(num(p.x_en), num(p.x));
    return { cent: ha10 * 1000 * 100, u: 'm', d: 2 };
  }],
  ['metros_a_hectarea', TERRENOS, (p, c) => {
    const m2 = num(p.x); assert.equal(m2 % 1000, 0); enRango(m2 / 1000, c.ha10, 'ha ×10');
    return { cent: m2 / 100, u: 'ha', d: 1 };
  }],
];

const ORDEN_UNIDAD = { m: 0, dm: 1, cm: 2 };
function cambioSuperficie(p) {
  const de = p.de.replace('²', ''), a = p.a.replace('²', '');
  const k = ORDEN_UNIDAD[a] - ORDEN_UNIDAD[de];
  assert.notEqual(k, 0);
  const n = num(p.n);
  const cent = k > 0 ? n * 100 ** k * 100 : (n * 100) / 100 ** -k;
  assert.ok(Number.isInteger(cent), `cambio no exacto: ${n} ${de} → ${a}`);
  return { cent, u: a, d: 2 };
}

const TERNAS_INT = new Set(TERNAS.map(t => t.join('-')));
const TERNAS_DEC = new Set(TERNAS_DECIMALES.map(t => t.join('-')));
function pitagoras(ctxs, prefijo, decimal) {
  return item => {
    const cl = item.texto.clave;
    const hip = cl.endsWith('_hip');
    const ctx = ctxs.find(x => cl === `${prefijo}${x.id}_${hip ? 'hip' : 'cat'}`);
    assert.ok(ctx, `clave sin contexto: ${cl}`);
    const f = decimal ? 10 : 1;
    const p = item.texto.params;
    const v = k => Math.round(num(p[k]) * f);
    if (decimal) for (const k of Object.keys(p).filter(k => !k.endsWith('_en'))) assert.equal(num(p[`${k}_en`]), num(p[k]), `${k}_en distinto`);
    const lados = hip ? [v('a'), v('b')] : [v('a')];
    const buscado = hip ? sinRaiz(lados[0] ** 2 + lados[1] ** 2) : sinRaiz(v('c') ** 2 - lados[0] ** 2);
    assert.ok(buscado, `${cl}: raíz inexacta`);
    const [A, B, C] = hip ? [lados[0], lados[1], buscado] : [lados[0], buscado, v('c')];
    assert.ok(A > 0 && B > 0 && C > Math.max(A, B));
    const terna = [A, B, C].sort((x, y) => x - y);
    // Orden de los catetos en la clave de terna: de menor a mayor, la hipotenusa al final.
    assert.ok((decimal ? TERNAS_DEC : TERNAS_INT).has(terna.join('-')), `terna fuera del acta: ${terna}`);
    enRango(C, ctx.hip, 'hipotenusa');
    enRango(A, ctx.cat, 'cateto'); enRango(B, ctx.cat, 'cateto');
    if (ctx.pie) { const pie = Math.min(A, B); enRango(pie, ctx.pie, 'pie'); assert.ok(pie < Math.max(A, B)); }
    return { cent: (hip ? C : B) * 100 / f, u: ctx.u, d: 1 };
  };
}

// --- El test -----------------------------------------------------------------------------------

const SIN_PROHIBIDOS = /\\times|\\angle|\\sqrt\{\}/;

function revisaGenerica(tipoId, sid, item, semilla) {
  const donde = `${tipoId}/${sid} semilla ${semilla}`;
  assert.ok(item, `${donde}: no genera`);
  assert.ok(item.opciones.length >= 2, `${donde}: pocas opciones`);
  assert.equal(item.opciones.filter(o => o.correcta).length, 1, `${donde}: no hay exactamente una correcta`);
  for (const idioma of ['es', 'en']) {
    const t = preguntaDe({ ...item, tipo: tipoId }, idioma);
    assert.ok(t && t !== item.texto.clave && !/\{\w+\}/.test(t), `${donde}: pregunta ${idioma} sin resolver: ${t}`);
  }
  const tex = [...(item.solucion ?? []).map(p => p.tex), ...item.opciones.map(o => o.tex).filter(Boolean),
    ...item.opciones.flatMap(o => (o.pasos ?? []).map(p => p.tex))];
  for (const t of tex) assert.ok(!SIN_PROHIBIDOS.test(t), `${donde}: TeX prohibido en «${t}»`);
  for (const o of item.opciones.filter(o => !o.correcta)) {
    assert.ok(o.error?.id && o.error.id !== 'generico', `${donde}: distractor sin error con nombre`);
  }
}

const MODULOS = {
  angulos: await import('../src/ejercicios/angulos.js'),
  perimetros_areas: await import('../src/ejercicios/perimetros_areas.js'),
  poligonos_triangulos: await import('../src/ejercicios/poligonos_triangulos.js'),
  teorema_pitagoras: await import('../src/ejercicios/teorema_pitagoras.js'),
};

/** Categoría real de un triángulo por sus lados (exclusiva) y por sus ángulos. */
const porLados = ([a, b, c]) => (a === b && b === c ? 'equilatero' : a === b || b === c || a === c ? 'isosceles' : 'escaleno');
const porAngulos = ([a, b, c]) => (Math.max(a, b, c) === 90 ? 'rectangulo' : Math.max(a, b, c) > 90 ? 'obtusangulo' : 'acutangulo');
const NOMBRES = { 3: 'Triángulo', 4: 'Cuadrilátero', 5: 'Pentágono', 6: 'Hexágono', 7: 'Heptágono', 8: 'Octógono', 9: 'Eneágono', 10: 'Decágono' };
const validoAng = v => v >= 5 && v <= 175 && (v === 90 || Math.abs(v - 90) >= 5);

for (const id of TIPOS_U8) {
  for (const sub of MODULOS[id].SUBTIPOS) {
    test(`${id}/${sub.id}: ${SEMILLAS} ítems, correcta recalculada, cotas y regla de oro`, () => {
      const vistos = new Set();
      for (let semilla = 1; semilla <= SEMILLAS; semilla++) {
        const item = sub.generar(crearRng(semilla));
        revisaGenerica(id, sub.id, item, semilla);
        const cl = item.texto.clave;
        vistos.add(cl);
        const p = item.texto.params;
        const donde = `${id}/${sub.id} semilla ${semilla}`;

        // Opciones numéricas: nunca dos con el mismo valor y la misma dimensión, y la correcta recalculada.
        if (item.opciones[0].tex) {
          const claves = item.opciones.map(clave);
          assert.equal(new Set(claves).size, claves.length, `${donde}: dos opciones valen lo mismo (${item.opciones.map(o => o.tex)})`);
          for (const o of item.opciones) assert.ok(leer(o.tex).cent > 0, `${donde}: opción no positiva ${o.tex}`);
          for (const o of item.opciones.filter(o => !o.correcta)) {
            assert.ok(o.pasos?.length > 0 && o.pasos.some(s => s.mal), `${donde}: distractor sin paso erróneo`);
          }
        }

        let esperada = null;
        if (id === 'perimetros_areas') {
          if (cl === 'cambio_superficie') esperada = cambioSuperficie(p);
          else {
            const fam = FAMILIAS.find(([pref]) => cl.startsWith(`${pref}_`));
            assert.ok(fam, `${donde}: familia sin comprobación: ${cl}`);
            esperada = fam[2](p, ctxDe(cl, fam[0], fam[1]));
          }
        } else if (id === 'teorema_pitagoras') {
          const dec = cl.startsWith('dec_');
          esperada = pitagoras(dec ? PITAGORAS_DEC : PITAGORAS, dec ? 'dec_' : '', dec)(item);
        } else if (id === 'angulos') {
          const a = +p.a, b = +p.b, c = +p.c;
          if (sub.id === 'complementario') { assert.ok(a >= 5 && a <= 85 && a !== 45); esperada = { cent: (90 - a) * 100, u: 'deg', d: 1 }; }
          else if (sub.id === 'suplementario') { assert.ok(validoAng(a) && a !== 90); esperada = { cent: (180 - a) * 100, u: 'deg', d: 1 }; }
          else if (sub.id === 'triangulo_falta') {
            assert.ok(validoAng(a) && validoAng(b) && validoAng(180 - a - b) && 180 - a - b >= 5, `${donde}: ángulos fuera de cota`);
            esperada = { cent: (180 - a - b) * 100, u: 'deg', d: 1 };
          } else if (sub.id === 'cuadrilatero_falta') {
            assert.ok([a, b, c, 360 - a - b - c].every(validoAng), `${donde}: ángulos fuera de cota`);
            esperada = { cent: (360 - a - b - c) * 100, u: 'deg', d: 1 };
          } else {
            const real = a === 90 ? 'recto' : a === 180 ? 'llano' : a === 360 ? 'completo' : a < 90 ? 'agudo' : 'obtuso';
            if (a < 90) assert.ok(a >= 5 && a <= 85); if (a > 90 && a < 180) assert.ok(a >= 95 && a <= 175);
            const buena = item.opciones.find(o => o.correcta);
            assert.equal(buena.texto.es.toLowerCase(), real, `${donde}: ${a}° no es ${buena.texto.es}`);
            const nombres = item.opciones.map(o => o.texto.es);
            assert.equal(new Set(nombres).size, nombres.length);
            for (const o of item.opciones) assert.ok(o.texto.es && o.texto.en);
          }
        } else if (id === 'poligonos_triangulos') {
          const a = +p.a, b = +p.b, c = +p.c;
          if (sub.id === 'numero_lados') {
            const buena = item.opciones.find(o => o.correcta);
            assert.equal(buena.texto.es, NOMBRES[+p.n], `${donde}: ${p.n} lados`);
            const nombres = item.opciones.map(o => o.texto.es);
            assert.equal(new Set(nombres).size, nombres.length);
            assert.ok(!nombres.includes('Octágono'));
          } else {
            const afirmada = cl.replace(/^(lados|angulos)_/, '');
            let verdadera;
            if (sub.id === 'lados_triangulo') {
              assert.ok(a + b + c - Math.max(a, b, c) > Math.max(a, b, c), `${donde}: el triángulo no existe`);
              for (const l of [a, b, c]) enRango(l, [2, 30], 'lado');
              verdadera = porLados([a, b, c]) === afirmada;
            } else if (sub.id === 'angulos_triangulo') {
              assert.equal(a + b + c, 180);
              assert.ok([a, b, c].every(validoAng), `${donde}: ángulos fuera de cota`);
              verdadera = porAngulos([a, b, c]) === afirmada;
            } else {
              for (const l of [a, b, c]) enRango(l, [2, 30], 'lado');
              verdadera = a + b + c - Math.max(a, b, c) > Math.max(a, b, c);
            }
            const marcada = item.opciones.find(o => o.correcta);
            assert.equal(item.opciones.length, 2);
            const textoCorrecta = JSON.stringify(marcada.texto ?? marcada.tex).toLowerCase();
            assert.equal(/incorrect|falso/.test(textoCorrecta), !verdadera, `${donde}: la opción correcta no corresponde a la verdad`);
          }
        }

        if (esperada) {
          const buena = leer(item.opciones.find(o => o.correcta).tex);
          assert.deepEqual(buena, esperada, `${donde}: correcta ${item.opciones.find(o => o.correcta).tex} ≠ esperada ${JSON.stringify(esperada)}`);
        }
      }
      assert.ok(vistos.size >= 1);
    });
  }
}

test('geometría: cada contexto declarado sale al menos una vez en su subtipo', () => {
  const salen = new Set();
  for (const id of ['perimetros_areas', 'teorema_pitagoras']) {
    for (const sub of MODULOS[id].SUBTIPOS) {
      for (let semilla = 1; semilla <= SEMILLAS; semilla++) salen.add(sub.generar(crearRng(semilla)).texto.clave);
    }
  }
  const esperados = [
    ...RECTANGULOS.flatMap(c => [`perimetro_rectangulo_${c.id}`, `area_rectangulo_${c.id}`]),
    ...CUADRADOS.flatMap(c => [`perimetro_cuadrado_${c.id}`, `area_cuadrado_${c.id}`]),
    ...TRIANGULOS.map(c => `area_triangulo_${c.id}`),
    ...PERIMETRO_O_AREA.map(c => `perimetro_o_area_${c.id}`),
    ...TERRENOS.flatMap(c => [`hectarea_a_metros_${c.id}`, `metros_a_hectarea_${c.id}`]),
    ...PITAGORAS.flatMap(c => [`${c.id}_hip`, `${c.id}_cat`]),
    ...PITAGORAS_DEC.flatMap(c => [`dec_${c.id}_hip`, `dec_${c.id}_cat`]),
  ];
  for (const clave of esperados) assert.ok(salen.has(clave), `no sale nunca: ${clave}`);
});

test('geometría: las ternas del acta son pitagóricas y cada contexto de Pitágoras tiene alguna que le cabe', () => {
  for (const [a, b, c] of TERNAS) assert.equal(a * a + b * b, c * c);
  for (const [a, b, c] of TERNAS_DECIMALES) assert.equal(a * a + b * b, c * c);
  for (const ctx of PITAGORAS) {
    assert.ok(TERNAS.some(([a, b, c]) => c >= ctx.hip[0] && c <= ctx.hip[1] && a >= ctx.cat[0] && b <= ctx.cat[1]), `${ctx.id}: ninguna terna cabe`);
  }
  for (const ctx of PITAGORAS_DEC) {
    assert.ok(TERNAS_DECIMALES.some(([a, b, c]) => c >= ctx.hip[0] && c <= ctx.hip[1] && a >= ctx.cat[0] && b <= ctx.cat[1]
      && (!ctx.pie || (a >= ctx.pie[0] && a <= ctx.pie[1]))), `${ctx.id}: ninguna terna decimal cabe`);
  }
});

test('geometría: errores y notas con los dos idiomas completos', () => {
  for (const id of TIPOS_U8) {
    const t = TIPOS[id];
    for (const [eid, e] of Object.entries(t.errores)) assert.ok(e.es?.length > 10 && e.en?.length > 10, `${id}/${eid}`);
    for (const [nid, n] of Object.entries(t.notas ?? {})) assert.ok(n.es?.length > 5 && n.en?.length > 5, `${id}/${nid}`);
    for (const [pid, q] of Object.entries(t.preguntas)) assert.ok(q.es && q.en, `${id}/${pid}`);
  }
});
