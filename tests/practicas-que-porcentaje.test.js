// «¿Qué porcentaje? ¿De cuánto?» (PU2 tarea 220): exactitud por otro camino, equilibrio del ej. 3,
// cotas del ej. 4, errores y variedad, con fuerza bruta sobre miles de ítems.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { fraccion } from '../practicas/_comun/fracciones.js';
import { dentroDeCota, CONTEXTOS } from '../practicas/_comun/proporcion.js';
import * as L from '../practicas/que-porcentaje/logica.js';
import * as X from '../practicas/que-porcentaje/textos.js';

const N = 3000;
const val = s => { const [n, d] = s.split('/').map(Number); return fraccion(n, d); };
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'que-porcentaje'));
const [ej1, ej2, ej3, ej4] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};
const cumple = it => BigInt(it.parte) * 100n === BigInt(it.p) * BigInt(it.N);

for (const [nombre, def, s, errores] of [['ej. 1', ej1, 11, L.erroresPorcentaje], ['ej. 2', ej2, 12, L.erroresTotal]]) {
  test(`que-porcentaje · ${nombre}: p entero 1-99, parte natural menor que el total, exacto`, () => {
    for (const it of items(def, s)) {
      assert.ok(Number.isInteger(it.p) && it.p >= 1 && it.p <= 99, `p=${it.p}`);
      assert.ok(Number.isInteger(it.parte) && it.parte >= 1 && it.parte < it.N, `${it.parte} de ${it.N}`);
      assert.ok(cumple(it), `${it.parte}·100 ≠ ${it.p}·${it.N}`);
      // El del complementario (tarea 292) lleva las cotas de su contexto: la clase, de 20 a 30; la encuesta, hasta 1200.
      if (it.comp) assert.ok(L.TOTALES_COMPLEMENTARIO[it.comp.ctx].includes(it.N), `${it.comp.ctx}: ${it.N}`);
      else assert.ok(it.N >= 10 && it.N <= 500);
      const { P, A, T } = L.trioDe(it);
      const bien = nombre === 'ej. 1' ? P : T;
      for (const e of errores(P, A, T)) {
        assert.ok(!e.valor.equals(bien), `error igual al bueno: ${e.error}`);
        assert.ok(L.decimalExacto(e.valor), `error periódico: ${e.error}`);
      }
    }
  });
}

test('que-porcentaje · ej. 1 y 2: los primeros aciertos usan porcentajes y totales fáciles', () => {
  const rng = crearRng(5);
  for (let i = 0; i < 500; i++) for (const def of [ej1, ej2]) {
    const it = def.generar(rng, { aciertos: i % 3, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' });
    assert.ok(L.FACILES_P.includes(it.p), `p=${it.p}`);
  }
});

test('que-porcentaje · ej. 3: las tres preguntas equilibradas y el enunciado no da el dato que pide', () => {
  const cuenta = { parte: 0, porcentaje: 0, total: 0 };
  for (const [i, it] of items(ej3, 13).entries()) {
    cuenta[it.pregunta]++;
    const idioma = i % 2 ? 'en' : 'es';
    const texto = X.enunciadoTipo(it, idioma);
    const pedido = X.textoRespuesta(it, idioma);
    assert.ok(!new RegExp(`(?<![\\d,.])${pedido.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(texto), `${pedido} en «${texto}»`);
  }
  for (const k of Object.keys(cuenta)) assert.ok(Math.abs(cuenta[k] - N / 3) < N * 0.05, `${k}: ${cuenta[k]}`);
});

test('que-porcentaje · ej. 4: cotas del contexto, personas enteras, dos decimales en dinero, sin precios', () => {
  let tipos = { parte: 0, porcentaje: 0, total: 0 };
  for (const it of items(ej4, 14)) {
    tipos[it.pregunta]++;
    const ctx = L.ctxDe(it.ctx);
    assert.ok(ctx && ctx.tipo === 'porcentaje' && L.IDS_CONTEXTOS.includes(ctx.id), it.ctx);
    const d = L.datosDe(it);
    assert.ok(it.p >= L.P_CONTEXTOS[0] && it.p <= L.P_CONTEXTOS[1], `p=${it.p}`);
    assert.ok(dentroDeCota(ctx, d), `${it.ctx} ${it.total} ${it.p}`);
    const A = val(it.parte), T = val(it.total);
    assert.ok(A.multiplicar(100).equals(T.multiplicar(it.p)), 'parte·100 = p·total');
    assert.ok(A.num * T.den < T.num * A.den, 'parte menor que el total');
    for (const [clave, f] of [['parte', A], ['total', T]]) {
      const spec = ctx.datos[clave];
      if (spec.etiqueta) assert.equal(f.den, 1, `${clave} partido`);
      else assert.ok(L.decimalExacto(f), `${clave} periódico`);
    }
    assert.ok(L.aciertaProblema(it, L.leerCampo(X.textoRespuesta(it, 'es').replace(/\s*[^\d,.\s%€\u00a0].*$/, ''), 'es', L.unidadLectura(it))), 'acierta con lo que se lee');
  }
  assert.ok(tipos.porcentaje > tipos.total && tipos.total > tipos.parte, JSON.stringify(tipos));
});

test('que-porcentaje · errorDe nombra los fallos de «¿qué porcentaje es 12 de 80?» y deja «otro» para lo demás', () => {
  const P = fraccion(15), A = fraccion(12), T = fraccion(80);
  const lee = s => L.leerCampo(s, 'es', '%');
  assert.equal(L.errorDe('porcentaje', P, A, T, lee('15'), '%'), 'otro');
  assert.equal(L.errorDe('porcentaje', P, A, T, lee('12'), '%'), 'la-parte-como-porcentaje');
  assert.equal(L.errorDe('porcentaje', P, A, T, lee('77'), '%'), 'otro');
});

test('que-porcentaje · variedad: ningún ítem se repite más del 10 %', () => {
  for (const [def, s] of [[ej1, 21], [ej2, 22], [ej3, 23], [ej4, 24]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) { const k = JSON.stringify([it.p, it.N, it.ctx, it.total, it.pregunta]); cuenta.set(k, (cuenta.get(k) ?? 0) + 1); }
    assert.ok(Math.max(...cuenta.values()) <= N / 10);
    assert.ok(cuenta.size > 30, `${cuenta.size} ítems distintos`);
  }
});

test('que-porcentaje · textos: sin × ni palabras de otras unidades', () => {
  const prohibidas = /descuent|rebaj|aument|IVA|discount|sale price|increase|×/i;
  for (const [def, s] of [[ej1, 41], [ej2, 42], [ej3, 43], [ej4, 44]]) for (const it of items(def, s).slice(0, 300)) for (const idioma of ['es', 'en']) {
    const t = def.enunciado(it, { idioma }) + def.explicacion(it, { idioma, t: {}, tt: o => o[idioma], esc: x => x });
    assert.doesNotMatch(t, prohibidas, t);
  }
});

test('que-porcentaje · casos reservados: ningún ítem de la hoja 3 ni del examen 3 (3000 por ejercicio, también los fáciles)', async () => {
  const { HUELLAS_RESERVADAS } = await import('../practicas/que-porcentaje/reserva.js');
  assert.ok(HUELLAS_RESERVADAS.size >= 80);
  for (const [def, s] of [[ej1, 51], [ej2, 52], [ej3, 53], [ej4, 54]]) {
    for (const it of items(def, s)) assert.ok(!L.huellasDe(it).some(h => HUELLAS_RESERVADAS.has(h)), `${def.nombre.es}: ${JSON.stringify(it)}`);
    const rng = crearRng(s + 10);
    for (let i = 0; i < N; i++) { const it = def.generar(rng, { aciertos: i % 3, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' }); assert.ok(!L.esReservado(it)); }
  }
  assert.ok(L.esReservado({ p: 75, N: 40 }), 'el 75 % de 40 es de la hoja');
});

test('que-porcentaje · los ejemplos de las introducciones no son casos del papel', () => {
  for (const [p, N] of [[15, 80], [20, 150], [20, 30]]) assert.ok(!L.esReservado({ p, N }), `${p} % de ${N}`);
});

test('que-porcentaje · ahorros: el regalo cuesta como mucho 60,00 € (cota propia, sin tocar proporcion.js)', () => {
  let n = 0;
  for (const def of [ej3, ej4]) for (const it of items(def, 61)) {
    if (it.ctx !== 'ahorros') continue;
    n++;
    const A = val(it.parte);
    assert.ok(A.num <= L.REGALO_MAX * A.den, `regalo ${it.parte}`);
  }
  assert.ok(n > 100, `${n} ítems de ahorros`);
});

test('ej. 3: la solución en inglés no lleva comillas españolas (revisión del 23-12-2026)', () => {
  // Salía «The answer is: «It asks for the total».».
  const rng = crearRng(323);
  for (let i = 0; i < 300; i++) {
    const it = L.generarTipo(rng);
    assert.doesNotMatch(X.explicaTipo(it, 'en'), /[«»]/);
    assert.match(X.explicaTipo(it, 'es'), /«/);
  }
});

// ─── Tarea 292: el total desde el complementario («los que no…», U7-3A-03) en el ej. 2 ───────────────

const sesion = aciertos => ({ aciertos, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' });

test('ej. 2, complementario (tarea 292): desde el tercer acierto, uno de cada tres; cotas de la clase y de la encuesta', () => {
  const rng = crearRng(292);
  for (let i = 0; i < 1500; i++) assert.equal(ej2.generar(rng, sesion(i % 3)).comp, undefined, 'antes del tercer acierto, ninguno');
  const lote = Array.from({ length: N }, () => ej2.generar(rng, sesion(3 + (N % 7))));
  const comp = lote.filter(it => it.comp), porTotal = new Map();
  assert.ok(Math.abs(comp.length - N / 3) < N * 0.05, `${comp.length} de ${N}`);
  for (const it of comp) {
    const { ctx, q } = it.comp, [min, max, paso] = { clase: [20, 30, 1], encuesta: [200, 1200, 50] }[ctx];
    assert.ok(it.N >= min && it.N <= max && it.N % paso === 0, `${ctx}: ${it.N}`);
    assert.ok(q >= (ctx === 'encuesta' ? 20 : 5) && q <= 90 && q % 5 === 0, `${ctx}: q=${q}`);
    assert.equal(it.p, 100 - q);
    assert.equal(BigInt(it.N - it.parte) * 100n, BigInt(q) * BigInt(it.N), 'los que no, enteros');
    assert.ok(it.parte >= 1 && it.parte < it.N);
    if (ctx === 'clase') porTotal.set(it.N, (porTotal.get(it.N) ?? 0) + 1);
  }
  // Primero el total y luego el porcentaje: la clase de 20 no se come a las demás (al revés serían 18 de 39).
  const clase = [...porTotal.values()].reduce((x, y) => x + y, 0);
  // Quitados los casos del papel, a la clase de 22 y a la de 25 no les queda ninguna pareja: salen las otras cinco.
  assert.deepEqual([...porTotal.keys()].sort((x, y) => x - y), [20, 24, 26, 28, 30]);
  assert.ok(porTotal.get(20) < clase * 0.25, `${porTotal.get(20)} de ${clase} con 20 alumnos`);
  assert.ok(comp.some(it => it.comp.ctx === 'clase') && comp.some(it => it.comp.ctx === 'encuesta'));
});

test('ej. 2, complementario: todas las parejas posibles, contadas aparte, son las de la nota (39 en la clase y 288 en la encuesta)', () => {
  const cuenta = (min, max, paso, qMin = 5) => {
    let n = 0;
    for (let T = min; T <= max; T += paso) for (let q = qMin; q <= 90; q += 5) if ((q * T) % 100 === 0) n++;
    return n;
  };
  assert.equal(cuenta(20, 30, 1), 39);
  assert.equal(cuenta(200, 1200, 50), 288);
  assert.equal(L.TOTALES_COMPLEMENTARIO.clase.reduce((s, T) => s + L.qsDe(T).length, 0), 39);
  assert.equal(L.TOTALES_COMPLEMENTARIO.encuesta.reduce((s, T) => s + L.qsDe(T).length, 0), 288);
  // Con la cota propia de la encuesta (los que no vienen en autobús, del 20 % arriba) quedan menos, contadas igual.
  assert.equal(L.TOTALES_COMPLEMENTARIO.encuesta.reduce((s, T) => s + L.qsDe(T, 'encuesta').length, 0), cuenta(200, 1200, 50, 20));
});

test('ej. 2, complementario: el enunciado da el porcentaje de los que no y los que sí, nunca el total', () => {
  const rng = crearRng(2921);
  for (let i = 0; i < 600; i++) {
    const it = L.generarComplementario(rng);
    for (const idioma of ['es', 'en']) {
      const t = X.enunciadoTotal(it, idioma).replace(/ /g, ' ');
      assert.ok(t.includes(idioma === 'es' ? `el ${it.comp.q} %` : `${it.comp.q}%`), t);
      assert.match(t, idioma === 'es' ? / no / : / not /, t);
      assert.ok(t.includes(` ${it.parte}`), t);
      const sinPorcentaje = t.replace(idioma === 'es' ? `el ${it.comp.q} %` : `${it.comp.q}%`, '');
      assert.ok(!new RegExp(`(?<![\\d,.])${it.N}(?![\\d,.])`).test(sinPorcentaje), `da el total: ${t}`);
      assert.doesNotMatch(t, /undefined|NaN|×/);
    }
    assert.equal(X.unidadTotal(it, 'es'), 'alumnos');
  }
  assert.equal(X.unidadTotal({ n: 2, p: 20, N: 150, parte: 30 }, 'es'), '');
});

test('ej. 2, complementario: los errores de la nota se nombran por su valor (el 20 % no va andando; van andando 16)', () => {
  const it = { n: 2, p: 80, N: 20, parte: 16, comp: { ctx: 'clase', q: 20 } };
  const lee = s => L.leerCampo(s, 'es');
  assert.equal(L.errorComplementario(it, lee('80')), 'complementario-olvidado');   // 16 como si fuera el 20 %
  assert.equal(L.errorComplementario(it, lee('3,2')), 'porcentaje-de-los-que-si'); // el 20 % de 16
  assert.equal(L.errorComplementario(it, lee('19,2')), 'sumar-su-porcentaje');     // 16 + su 20 %
  assert.equal(L.errorComplementario(it, lee('36')), 'sumar-el-porcentaje');       // 16 + 20
  assert.equal(L.errorComplementario(it, lee('4')), 'dar-los-que-no');
  assert.equal(L.errorComplementario(it, lee('21')), 'otro');
  const fb = X.feedbackTotal(it, { escrito: '80', error: 'complementario-olvidado' }, 'es');
  assert.match(fb, /Has tomado 16 como el 20.%/);
  assert.match(fb, /100.% − 20.% = 80.%/);
  // Fuerza bruta: ningún error con nombre da el total, y todos son decimales exactos.
  const rng = crearRng(2922);
  for (let i = 0; i < N; i++) {
    const c = L.generarComplementario(rng);
    for (const e of L.erroresComplementario(c)) {
      assert.ok(!e.valor.equals(fraccion(c.N)), `${e.error} da el total`);
      assert.ok(L.decimalExacto(e.valor), e.error);
      assert.ok(e.error.length <= 40, e.error);
    }
  }
});

test('ej. 2, complementario: los casos del papel tampoco salen con el porcentaje de los que no', () => {
  const rng = crearRng(2923);
  for (let i = 0; i < N; i++) {
    const it = ej2.generar(rng, sesion(5));
    assert.ok(!L.esReservado(it), JSON.stringify(it));
    if (it.comp) assert.equal(L.huellasDe(it).length, 2);
  }
  // El ejemplo de la introducción (el 25 % no; el 75 % sí) no da ningún total: no es un caso.
  assert.match(ej2.introduccion.es, /los que no/);
  assert.match(ej2.introduccion.en, /do not/);
});
