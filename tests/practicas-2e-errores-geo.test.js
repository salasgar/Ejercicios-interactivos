// Práctica de 2.º «Caza el error» (Geometría plana) (ficha 72 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (coma flotante sobre los datos del ítem,
// con las fórmulas escritas aquí), sin usar las funciones de las prácticas de origen.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-errores-geo/reserva.js';
import * as L from '../practicas/2e-errores-geo/logica.js';
import { TX, enunciadoDe, pistaDe, feedback, explicaciones } from '../practicas/2e-errores-geo/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const f = x => x.num / x.den;
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

/** Estructura común: cuatro opciones, valores y textos distintos, una buena, tres errores distintos con nombre y pista. */
function estructura(it, errores) {
  assert.equal(it.opciones.length, 4);
  assert.equal(it.opciones.filter(o => o.error === null).length, 1);
  assert.equal(it.opciones[it.correcta].error, null);
  assert.equal(new Set(it.opciones.map(o => L.claveValor(o.valor))).size, 4, JSON.stringify(it.opciones));
  assert.equal(new Set(it.opciones.map(o => L.textoOpcion(it, o, 'es'))).size, 4);
  assert.equal(new Set(it.opciones.map(o => L.textoOpcion(it, o, 'en'))).size, 4);
  assert.equal(new Set(it.opciones.filter(o => o.error).map(o => o.error)).size, 3);
  for (const o of it.opciones) {
    assert.ok(f(o.valor) >= (it.n === 4 && it.orig.ej === 5 ? 0 : 1) && f(o.valor) <= L.COTAS[it.n].max, `fuera de cota: ${f(o.valor)}`);
    if (o.error) { errores.add(o.error); assert.ok(errorValido(o.error) && L.nombreError(o.error) && pistaDe(o.error), o.error); }
  }
}

test('ej. 1: la buena es el lado que falta calculado en coma flotante (redondeado a décimas); las falsas son otro valor', () => {
  const errores = new Set();
  for (const it of generarN(L.generar1, 11)) {
    estructura(it, errores);
    const { a, b, c, inc } = it.orig;
    const v = inc === 'c' ? Math.sqrt(f(a) ** 2 + f(b) ** 2) : Math.sqrt(f(c) ** 2 - f(inc === 'a' ? b : a) ** 2);
    const buena = f(it.opciones[it.correcta].valor);
    assert.ok(cerca(buena, Math.round(v * 10) / 10, 1e-9), `${buena} ≠ ${v}`);
    for (const o of it.opciones) {
      assert.ok(o.error === null || !cerca(f(o.valor), buena), o.error);
      assert.equal(Math.round(f(o.valor) * 10) / 10, f(o.valor), 'más de un decimal');
    }
  }
  assert.ok(errores.size >= 4, [...errores].join());
});

/** Área y perímetro de cada forma con los datos del ítem, escritos aquí. */
function medidas(forma, d) {
  switch (forma) {
    case 'rectangulo': return { area: d.b * d.h, perimetro: 2 * (d.b + d.h) };
    case 'cuadrado': return { area: d.l ** 2, perimetro: 4 * d.l };
    case 'rombo': return { area: d.D * d.d / 2, perimetro: 4 * d.l };
    case 'romboide': return { area: d.b * d.h, perimetro: 2 * (d.b + d.s) };
    case 'trapecio': return { area: (d.B + d.b) * d.h / 2, perimetro: d.B + d.b + 2 * d.s };
    default: return { area: d.a * d.b / 2, perimetro: d.a + d.b + d.c };
  }
}

test('ej. 2: la buena es el área o el perímetro con la fórmula de la forma; las falsas son otro valor', () => {
  const errores = new Set();
  const formas = new Set();
  for (const it of generarN(L.generar2, 22)) {
    estructura(it, errores);
    const { forma, d, pregunta } = it.orig;
    formas.add(forma);
    const esperado = medidas(forma, d)[pregunta];
    const buena = f(it.opciones[it.correcta].valor);
    assert.ok(cerca(buena, esperado), `${forma} ${pregunta}: ${buena} ≠ ${esperado}`);
    for (const o of it.opciones) assert.ok(o.error === null || !cerca(f(o.valor), buena), o.error);
    assert.ok(/²/.test(L.textoOpcion(it, it.opciones[0], 'es')) === (pregunta === 'area'));
  }
  assert.equal(formas.size, 6);
  assert.ok(errores.size >= 8, [...errores].join());
});

test('ej. 3: la buena es la fórmula del círculo con π = 3,14 (coma flotante); las falsas son otro valor', () => {
  const errores = new Set();
  const tipos = new Set();
  for (const it of generarN(L.generar3, 33)) {
    estructura(it, errores);
    const { tipo, r, g } = it.orig, R = f(r);
    tipos.add(tipo);
    const esperado = { area: 3.14 * R * R, longitud: 2 * 3.14 * R, arco: 2 * 3.14 * R * g / 360, sector: 3.14 * R * R * g / 360 }[tipo];
    const buena = f(it.opciones[it.correcta].valor);
    assert.ok(cerca(buena, esperado, 1e-7), `${tipo}: ${buena} ≠ ${esperado}`);
    for (const o of it.opciones) {
      assert.ok(o.error === null || !cerca(f(o.valor), buena, 1e-7), o.error);
      assert.ok(cerca(f(o.valor) * 1000, Math.round(f(o.valor) * 1000), 1e-6), 'más de tres decimales');
    }
    assert.ok(/²/.test(L.textoOpcion(it, it.opciones[0], 'es')) === (tipo === 'area' || tipo === 'sector'));
  }
  assert.equal(tipos.size, 4);
  assert.ok(errores.size >= 8, [...errores].join());
});

test('ej. 4: la buena es el lado de la figura semejante (k · lado) o k² (coma flotante); las falsas son otro valor', () => {
  const errores = new Set();
  const tipos = new Set();
  for (const it of generarN(L.generar4, 44)) {
    estructura(it, errores);
    const o = it.orig, k = f(o.k), buena = f(it.opciones[it.correcta].valor);
    tipos.add(o.ej);
    if (o.ej === 5) {
      assert.equal(o.tipo, 'razon-areas');
      assert.ok(cerca(buena, k * k), `${buena} ≠ ${k * k}`);
      for (const op of it.opciones.filter(x => x.error)) { const s = op.valor; assert.ok(s.den <= 20 && s.num <= 100, JSON.stringify(s)); }
    } else {
      // Lados del original en el orden en que la práctica de origen numera i y j: el triángulo empieza por el tercero.
      const L0 = o.forma === 'triangulo' ? [o.lados[2], o.lados[0], o.lados[1]] : [o.base, o.altura, o.base, o.altura];
      const esperado = o.donde === 'copia' ? L0[o.j] * k : L0[o.j];
      assert.ok(cerca(buena, esperado, 1e-9), `${buena} ≠ ${esperado}`);
      assert.ok(/\scm$/.test(L.textoOpcion(it, it.opciones[0], 'es')));
    }
    for (const op of it.opciones) assert.ok(op.error === null || !cerca(f(op.valor), buena), op.error);
  }
  assert.deepEqual([...tipos].sort(), [2, 5]);
  assert.ok(errores.size >= 6, [...errores].join());
});

test('cada error con nombre da otro valor que la correcta, en los 4 ejercicios', () => {
  L.generadores.forEach((g, i) => {
    for (const it of generarN(g, 70 + i, 1500)) {
      const buena = it.opciones[it.correcta].valor;
      for (const o of it.opciones) if (o.error) assert.notEqual(L.claveValor(o.valor), L.claveValor(buena), o.error);
    }
  });
});

test('la buena cae en cada posición con frecuencia parecida', () => {
  L.generadores.forEach((g, i) => {
    const pos = [0, 0, 0, 0];
    for (const it of generarN(g, 80 + i)) pos[it.correcta]++;
    for (const p of pos) assert.ok(p > N * 0.2 && p < N * 0.3, pos.join());
  });
});

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  for (const [g, clave, sem, minimo] of [[L.generar1, L.clave1, 51, 100], [L.generar2, L.clave2, 52, 100], [L.generar3, L.clave3, 53, 100], [L.generar4, L.clave4, 54, 100]]) {
    variedad(generarN(g, sem), clave, minimo);
  }
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; una figura con texto alternativo; una sola correcta', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 400)) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        assert.equal((enunciado.match(/forma-respuesta/g) ?? []).length, 1, enunciado);
        assert.ok(/Una de las cuatro|One of the four/.test(enunciado), enunciado);
        assert.equal((enunciado.match(/<svg/g) ?? []).length, 1);
        assert.match(enunciado, /viewBox="/);
        assert.match(enunciado, /aria-label="[^"]{5,}"/);
        assert.ok(!/Escribe|Type |Write the/.test(enunciado), enunciado);
        for (const o of it.opciones) assert.ok(limpio(L.textoOpcion(it, o, idioma)));
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html) && html.length > 30, html);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    }
  });
});

test('la figura y su texto alternativo no dan la respuesta', () => {
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    for (const it of generarN(g, 90 + ej, 300)) {
      const alt = enunciadoDe[ej](it, 'es').match(/aria-label="([^"]*)"/)[1];
      const buena = L.textoOpcion(it, it.opciones[it.correcta], 'es');
      if (ej === 4 && it.orig.ej === 5) continue;
      // El valor de la respuesta no aparece como medida «xx unidad» en la alternativa, salvo que sea un dato del ítem.
      const datos = JSON.stringify(it.orig.lados ?? it.orig.d ?? it.orig);
      if (!datos.includes(`:${f(it.opciones[it.correcta].valor)}`) && ej !== 1) assert.ok(!new RegExp(`(^|[^\\d,.])${buena.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(alt), `${alt} da ${buena}`);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    assert.ok(e.nombre.es && e.nombre.en && e.detalle.es && e.detalle.en);
    assert.ok(TX[`ej${i + 1}`].introduccion.es && TX[`ej${i + 1}`].introduccion.en);
    assert.ok(!/×/.test(TX[`ej${i + 1}`].introduccion.es + TX[`ej${i + 1}`].introduccion.en));
  }
  assert.equal(TX.comunes.no_se_hacerlo.en, 'I don’t know how');
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const it2 = L.generar2(crearRng(2));
  assert.equal(L.esReservado(2, it2.orig), false);
  HUELLAS_EXAMEN.add(L.huellaDe(2, it2.orig));
  try {
    assert.equal(L.esReservado(2, it2.orig), true);
    for (const i of generarN(L.generar2, 2, 300)) assert.notEqual(L.clave2(i), L.clave2(it2));
  } finally { HUELLAS_EXAMEN.delete(L.huellaDe(2, it2.orig)); }
  const it4 = L.generar4(crearRng(7944));
  CASOS_HOJA.push({ ejercicio: 4, clave: L.clave4(it4).split('|').slice(1).join('|') });
  try {
    assert.equal(L.esReservado(4, it4.orig), true);
    const rng = crearRng(7944);
    for (let i = 0; i < 300; i++) assert.notEqual(L.clave4(L.generar4(rng)), L.clave4(it4));
  } finally { CASOS_HOJA.length = 0; }
});

// Tarea 81 (revisión del tema GEO): los ej. 1 y 2 salen de los generadores de Pitágoras y Áreas, que ahora reservan casos de la
// hoja «Before we start» del tema: aquí tampoco salen.
test('los casos que reservan Pitágoras y Áreas para la hoja no salen en Caza el error', async () => {
  const PIT = await import('../practicas/2e-pitagoras/logica.js');
  const AR = await import('../practicas/2e-areas/logica.js');
  const rng = crearRng(8121);
  for (let i = 0; i < 20000; i++) {
    const a = L.generar1(rng);
    assert.ok(!PIT.esReservado(2, a.orig), PIT.clave2(a.orig));
    const b = L.generar2(rng);
    assert.ok(!AR.esReservado(1, b.orig), AR.clave1(b.orig));
  }
});
