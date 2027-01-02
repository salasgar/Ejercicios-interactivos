// Práctica de 2.º «Caza el error» (cuerpos geométricos) (ficha 73 del reparto P2E): la lógica se prueba por fuerza bruta (3000
// ítems por ejercicio, semillas fijas) con segundos caminos independientes: la correcta se recalcula con las fórmulas de clase
// (π ≈ 3,14) a partir de los datos del ítem, sin usar la lógica de la práctica ni la de las prácticas de contenido.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-cue/reserva.js';
import * as L from '../practicas/2e-errores-cue/logica.js';
import { TX, enunciadoDe, textoOpcion, pistaDe, feedback, explicaciones, figuraDe } from '../practicas/2e-errores-cue/textos.js';

const N = 3000, PI = 3.14;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const numero = v => (typeof v === 'object' ? Number(v.num) / Number(v.den) : Number(v));
const valorDe = o => numero(o.valor.valor);
const redondea = x => Math.round(x * 1e6) / 1e6;
const casi = (a, b) => Math.abs(a - b) < 1e-6;
const sinEspacios = t => t.replace(/[\s  ]/g, '');

// --- Segundos caminos: fórmulas de clase, parte a parte --------------------------------------------------------

function area(it, pedido = it.pedido) {
  const s = it.spec, total = pedido === 'total';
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
/** 1 unidad = tantos cm³ (un litro es un dm³, un mililitro es un cm³). */
const CM3 = { 'm³': 1e6, 'dm³': 1e3, 'cm³': 1, L: 1e3, mL: 1 };
const cambio = it => redondea(it.valor * CM3[it.de] / CM3[it.a]);

/** La buena, por el segundo camino: [valor, unidad]. */
function buenaDe(ej, it) {
  if (ej === 1) return [area(it), 'cm²'];
  if (ej === 2 || ej === 3) return [volParte(it.spec), 'cm³'];
  return [cambio(it), it.a];
}
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4];

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Las reglas de todos los ejercicios: cuatro opciones, una buena, tres errores con nombre y pista, valores y dimensiones distintos. */
function comunes(ej, it, errores) {
  assert.equal(it.opciones.length, 4);
  assert.equal(it.opciones.filter(o => o.error === null).length, 1);
  assert.equal(it.opciones[it.correcta].error, null);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  const por = it.opciones.map(o => `${redondea(valorDe(o))} ${o.valor.unidad}`);
  assert.equal(new Set(por).size, 4, `valores repetidos: ${por.join(' // ')}`);
  assert.equal(new Set(it.opciones.map(o => textoOpcion[ej](it, o, 'es'))).size, 4);
  for (const o of it.opciones) if (o.error) {
    errores.add(o.error);
    assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(ej, o.error), o.error);
    assert.ok(L.ERRORES[ej].includes(o.error), `${o.error} no está en ERRORES${ej}`);
  }
}

for (const ej of [1, 2, 3, 4]) {
  test(`ej. ${ej}: la buena sale de las fórmulas de clase; cada falsa tiene su error y no vale lo mismo que la buena`, () => {
    const errores = new Set();
    const posiciones = [0, 0, 0, 0];
    for (const it of generarN(GEN[ej], 10 + ej)) {
      const [esp, unidad] = buenaDe(ej, it);
      const buena = it.opciones[it.correcta];
      assert.ok(casi(valorDe(buena), esp) && buena.valor.unidad === unidad, `${JSON.stringify(it.spec ?? it)}: ${valorDe(buena)} ${buena.valor.unidad} vs ${esp} ${unidad}`);
      comunes(ej, it, errores);
      for (const o of it.opciones) {
        const x = valorDe(o);
        assert.ok(x > 0 && x <= L.COTAS.maximo, `${x} fuera de cota`);
        assert.ok(redondea(x) === Number(x.toFixed(L.COTAS.decimalesMax)) || casi(x, Number(x.toFixed(2))), `demasiados decimales: ${x}`);
        if (!o.error) continue;
        assert.ok(!(casi(x, esp) && o.valor.unidad === unidad), `${o.error} vale lo mismo que la buena`);
        // errores cuyo valor se recalcula a mano
        if (o.error === 'unidad-cubica-en-area') assert.ok(casi(x, esp) && o.valor.unidad === 'cm³');
        if (o.error === 'unidad-cuadrada-en-volumen') assert.ok(casi(x, esp) && o.valor.unidad === 'cm²');
        if (o.error === 'unidad-lineal') assert.ok(casi(x, esp) && o.valor.unidad === 'cm');
        if (ej === 1 && o.error === 'lateral-por-total') assert.ok(casi(x, area(it, 'lateral')));
        if (ej === 1 && o.error === 'total-por-lateral') assert.ok(casi(x, area(it, 'total')));
        if (ej === 1 && o.error === 'una-base') assert.ok(casi(x, area(it, 'lateral') + (area(it, 'total') - area(it, 'lateral')) / 2));
        if (ej === 2 && o.error === 'olvidar-el-tercio') assert.ok(casi(x, esp * 3));
        if (ej === 3 && o.error === 'sumar-el-hueco') assert.ok(casi(x, volParte(it.spec.exterior) + volParte(it.spec.interior)));
        if (ej === 3 && o.error === 'olvidar-el-hueco') assert.ok(casi(x, volParte(it.spec.exterior)));
        if (ej === 4) assert.ok(o.valor.unidad === it.a, 'el cambio de unidad no cambia la unidad de llegada');
        if (o.error === 'cero-de-mas') assert.ok(casi(x, esp * 10));
        if (o.error === 'cero-de-menos') assert.ok(casi(x, esp / 10));
        if (o.error === 'dos-ceros-de-mas') assert.ok(casi(x, esp * 100));
      }
      posiciones[it.correcta]++;
    }
    assert.ok([...errores].every(e => L.ERRORES[ej].includes(e)), [...errores].join());
    assert.ok(errores.size >= 4, [...errores].join());
    for (const p of posiciones) assert.ok(p > N * 0.2 && p < N * 0.3, posiciones.join());
  });
}

test('ej. 1 a 3: siempre hay un distractor de procedimiento y el de dimensión rellena cuando faltan', () => {
  for (const ej of [1, 2, 3]) {
    let conDim = 0;
    for (const it of generarN(GEN[ej], 20 + ej, 1000)) {
      const dim = it.opciones.filter(o => /^unidad-/.test(o.error ?? '')).length;
      assert.ok(dim <= 2, 'al menos un distractor de procedimiento');
      if (dim) conDim++;
    }
    assert.ok(conDim > 200, `ej. ${ej}: ${conDim} de 1000 con dimensión`);
  }
});

test('cotas de realismo: todas las opciones son ≤ 99999 y con ≤ 2 decimales, en los dos idiomas', () => {
  for (const ej of [1, 2, 3, 4]) {
    for (const it of generarN(GEN[ej], 30 + ej, 1500)) {
      for (const o of it.opciones) {
        const x = valorDe(o);
        assert.ok(x > 0 && x <= 99999, `${x}`);
        assert.ok(((String(redondea(x)).split('.')[1]) ?? '').length <= 2, `${x}`);
        const es = textoOpcion[ej](it, o, 'es'), en = textoOpcion[ej](it, o, 'en');
        assert.ok(!(/\d\.\d/.test(es)) && !(/\d,\d/.test(en.replace(/\d,\d{3}\b/g, ''))), `${es} | ${en}`);
      }
    }
  }
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 300], [L.generar2, L.clave2, 52, 200], [L.generar3, L.clave3, 53, 100], [L.generar4, L.clave4, 54, 150]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones y el feedback se pueden generar', () => {
  for (const idioma of ['es', 'en']) {
    L.generadores.forEach((g, i) => {
      const ej = i + 1;
      for (const it of generarN(g, 60 + ej, 600)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        for (const o of it.opciones) assert.ok(limpio(textoOpcion[ej](it, o, idioma)), textoOpcion[ej](it, o, idioma));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback(ej, 'x', html, ctx(idioma), o.error)));
      }
    });
  }
});

test('el texto alternativo de la figura no dice la solución; el ej. 4 no lleva figura', () => {
  for (const ej of [1, 2, 3]) {
    for (const it of generarN(GEN[ej], 80 + ej, 500)) {
      const f = figuraDe(ej, it, 'es');
      const [esp] = buenaDe(ej, it);
      for (const idioma of ['es', 'en']) {
        const alt = sinEspacios(f.alts[idioma]);
        for (const o of it.opciones) assert.ok(!alt.includes(sinEspacios(textoOpcion[ej](it, o, idioma))), `${f.alts[idioma]} dice ${textoOpcion[ej](it, o, idioma)}`);
        assert.ok(!alt.includes(sinEspacios(String(redondea(esp)).replace('.', idioma === 'es' ? ',' : '.') + 'cm')));
      }
    }
  }
  assert.equal(figuraDe(4, generarN(L.generar4, 1, 1)[0], 'es'), null);
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
    assert.ok(TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
  }
});

test('casos reservados: existen desde el principio y se consultan', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  const it = L.generar1(crearRng(1));
  assert.equal(L.esReservado(1, it), false);
  const it2 = L.generar2(crearRng(2));
  HUELLAS_EXAMEN.add(L.huellaDe(2, it2));
  try {
    assert.equal(L.esReservado(2, it2), true);
    for (const i of generarN(L.generar2, 2, 300)) assert.notEqual(L.clave2(i), L.clave2(it2));
  } finally { HUELLAS_EXAMEN.delete(L.huellaDe(2, it2)); }
  for (const [ej, gen, clave] of [[3, L.generar3, L.clave3], [4, L.generar4, L.clave4]]) {
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(gen(crearRng(ej))) });
    try {
      const c = CASOS_HOJA[0].clave;
      for (const i of generarN(gen, ej, 300)) assert.notEqual(clave(i), c);
    } finally { CASOS_HOJA.length = 0; }
  }
});
