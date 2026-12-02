// «Problemas de toda la unidad» (PU2 tarea 224): 3000 ítems por ejercicio contra una segunda vía de cálculo, las cotas
// de cada contexto, la inequívoca falsedad de cada opción, la variedad y los textos en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { T } from '../practicas/_comun/textos.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { fraccion, comparar } from '../practicas/_comun/fracciones.js';
import { dentroDeCota, deTexto, cantidad } from '../practicas/_comun/proporcion.js';
import * as L from '../practicas/problemas-proporcion/logica.js';
import * as X from '../practicas/problemas-proporcion/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 3000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/[\s  ]+/g, ' ').trim();
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'problemas-proporcion'));
const [ej1, ej2, ej3, ej4, ej5] = practica.ejercicios;
const items = (def, semilla, n = N) => {
  const rng = crearRng(semilla);
  return Array.from({ length: n }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
const val = s => { const [n, d] = s.split('/').map(Number); return fraccion(n, d); };
const sana = (html, donde) => {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×/, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), /aproximadamente|approximately|veces más|times more|inversa|inverse/i, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), /(?<![\d,.])\d{5,}(?![\d])/, `cinco cifras sin espacio fino — ${donde}: ${plano(html)}`);
  for (const m of plano(html).matchAll(/(\d+[.,]\d+)\s*€|€\s*(\d+[.,]\d+)/g)) assert.match(m[1] ?? m[2], /^\d+[.,]\d\d$/, `dinero sin 2 decimales — ${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}`);
};
const variedad = (lista, tope = 0.1) => {
  const cuenta = new Map();
  for (const k of lista) cuenta.set(k, (cuenta.get(k) ?? 0) + 1);
  assert.ok(Math.max(...cuenta.values()) / lista.length <= tope, `un caso se repite demasiado: ${[...cuenta].sort((a, b) => b[1] - a[1])[0]}`);
};

test('problemas-proporcion: declarada con cinco ejercicios, todos con «No lo sé»', () => {
  assert.equal(practica.ejercicios.length, 5);
  for (const e of practica.ejercicios) assert.equal(typeof e.explicacion, 'function');
});

test('ej. 1: cada tipo lleva sus marcas, está dentro de cota y no es un caso reservado', () => {
  const lista = items(ej1, 1);
  const vistos = new Set();
  for (const item of lista) {
    vistos.add(item.tipo);
    const ctx = L.ctxPorId(item.ctx);
    assert.ok(ctx);
    const datos = L.datosDe(item);
    assert.ok(dentroDeCota(ctx, datos), `fuera de cota: ${item.ctx}`);
    for (const idioma of IDIOMAS) {
      const txt = plano(X.enunciadoTipo(item, idioma));
      sana(X.enunciadoTipo(item, idioma).replace(/%/g, ' por ciento'), `ej1 ${item.ctx}`);
      if (item.tipo === 'porcentaje') assert.match(txt, /%|por cent|percent/i, txt);
      if (item.tipo === 'escala') assert.match(txt, /1\s*:\s*\d|escala|scale/i, txt);
      if (item.tipo === 'directa') assert.doesNotMatch(txt, /%|escala|scale|1\s*:\s*\d|proporcional|proportional|razón|ratio/i, txt);
      if (item.tipo === 'directa' || item.tipo === 'inversa') assert.doesNotMatch(txt, /(?<![\d,.])1 (?!€)[a-zA-Zñ]+ (cuesta|cuestan|cost)/, `un solo ${txt}`);
      if (item.tipo === 'reparto') assert.match(txt, /proporcional|proportional|razón|ratio|reparte|share|divide/i, txt);
    }
    assert.ok(!L.esReservado(...L.casoDe(ctx, datos)));
  }
  assert.deepEqual([...vistos].sort(), [...L.TIPOS].sort());
  variedad(lista.map(i => `${i.ctx}:${Object.values(i.v).join(',')}`));
});

test('ej. 1: las cinco opciones son distintas y solo una es la buena', () => {
  for (const idioma of IDIOMAS) {
    const textos = L.TIPOS.map(t => plano(X.TIPO[t][idioma]));
    assert.equal(new Set(textos).size, 5);
  }
});

test('la reserva: hay huellas de hojas y exámenes y ningún generador las devuelve', () => {
  assert.ok(L.CASOS_HOJA.size >= 230 && L.HUELLAS_EXAMEN.size >= 511, `${L.CASOS_HOJA.size} / ${L.HUELLAS_EXAMEN.size}`);
  assert.equal(L.esReservado('porcentaje', { p: cantidad(50, '%'), c: cantidad(70) }), true, 'el 50 % de 70 es de la hoja 3');
  for (const [def, semilla] of [[ej1, 21], [ej2, 22], [ej3, 23], [ej4, 24], [ej5, 25]]) {
    for (const item of items(def, semilla, 4000)) {
      if (item.ctx && item.v && item.kind !== 'redondeo') assert.ok(!L.esReservado(...L.casoDe(L.ctxPorId(item.ctx), L.datosDe(item))), `reservado: ${item.ctx} ${Object.values(item.v)}`);
      if (item.e) assert.ok(!L.esReservado('oferta', { e: [...item.e].sort((x, y) => x[0] - y[0]) }));
    }
  }
});

test('ej. 2: velocidad: la buena cuadra con d = v · t, salen las tres preguntas y los fallos típicos se reconocen', () => {
  const lista = items(ej2, 2);
  const cuenta = { d: 0, t: 0, v: 0 };
  for (const item of lista) {
    cuenta[item.pregunta]++;
    const ctx = L.ctxPorId(item.ctx);
    assert.equal(ctx.tipo, 'velocidad');
    const d = L.datosDe(item);
    assert.ok(dentroDeCota(ctx, d), `fuera de cota ${item.ctx}`);
    assert.ok(d.v.valor.multiplicar(d.t.valor).dividir(fraccion(60)).simplificar().equals(d.d.valor));
    const bien = L.bienVelocidad(item);
    assert.equal(L.errorVelocidad(item, bien), null);
    assert.equal(L.errorVelocidad(item, cantidad(bien.valor.sumar(fraccion(7)), bien.unidad)), 'otra-respuesta');
    for (const idioma of IDIOMAS) sana(X.enunciadoVelocidad(item, idioma), `ej2 ${item.ctx}`);
  }
  for (const k of ['d', 't', 'v']) assert.ok(cuenta[k] / N > 0.25, `${k}: ${cuenta[k] / N}`);
  variedad(lista.map(i => `${i.ctx}:${i.pregunta}:${Object.values(i.v).join(',')}`));
  const rng = crearRng(99);
  let it;
  do { it = L.generarVelocidad(rng); } while (it.pregunta !== 'd' || val(it.v.t).num % 60 === 0 || val(it.v.t).num < 60);
  const v = val(it.v.v), t = val(it.v.t), h = Math.floor(t.num / 60), m = t.num - 60 * h;
  assert.equal(L.errorVelocidad(it, cantidad(v.multiplicar(fraccion(h * 100 + m, 100)).simplificar(), 'km')), 'hora-decimal');
  assert.equal(L.errorVelocidad(it, cantidad(v.multiplicar(t).simplificar(), 'km')), 'minutos-sin-pasar');
});

test('ej. 2: el tiempo se acepta como minutos o como horas y minutos que valgan lo mismo', () => {
  const rng = crearRng(7);
  let vistos = 0;
  for (let i = 0; i < 400; i++) {
    const it = L.generarVelocidad(rng);
    if (it.pregunta !== 't') continue;
    vistos++;
    const m = val(it.v.t).num;
    assert.equal(L.errorVelocidad(it, cantidad(m, 'min')), null);
    assert.equal(L.errorVelocidad(it, cantidad(Math.floor(m / 60) * 60 + (m % 60), 'min')), null);
    assert.equal(L.errorVelocidad(it, deTexto(`${m / 60} h`, { unidad: 'min' }) ?? cantidad(m, 'min')), null);
  }
  assert.ok(vistos > 50);
});

test('ej. 3: cambio de moneda: exacto al céntimo, las dos preguntas y los fallos típicos', () => {
  const lista = items(ej3, 3);
  const cuenta = { otra: 0, euros: 0 };
  for (const item of lista) {
    cuenta[item.pregunta]++;
    const ctx = L.ctxPorId(item.ctx);
    assert.equal(ctx.tipo, 'moneda');
    const d = L.datosDe(item);
    assert.ok(dentroDeCota(ctx, d), `fuera de cota ${item.ctx}`);
    const bien = L.bienMoneda(item);
    assert.ok(d.euros.valor.multiplicar(d.k.valor).simplificar().equals(d.otra.valor));
    assert.ok(bien.valor.multiplicar(fraccion(100)).simplificar().esEntera(), 'exacta al céntimo');
    assert.equal(L.errorMoneda(item, bien), null);
    assert.equal(L.errorMoneda(item, cantidad(bien.valor.sumar(fraccion(1)), bien.unidad)), 'otra-respuesta');
    const contrario = (item.pregunta === 'otra' ? d.euros.valor.dividir(d.k.valor) : d.otra.valor.multiplicar(d.k.valor)).simplificar();
    if (!contrario.equals(bien.valor)) assert.equal(L.errorMoneda(item, cantidad(contrario, bien.unidad)), item.pregunta === 'otra' ? 'divide-en-vez-de-multiplicar' : 'multiplica-en-vez-de-dividir');
    for (const idioma of IDIOMAS) sana(X.enunciadoMoneda(item, idioma), `ej3 ${item.ctx}`);
  }
  for (const k of ['otra', 'euros']) assert.ok(cuenta[k] / N > 0.4, k);
  variedad(lista.map(i => `${i.ctx}:${i.pregunta}:${Object.values(i.v).join(',')}`));
});

test('ej. 4: la mejor oferta sale igual por el precio por unidad y por el producto cruzado', () => {
  const lista = items(ej4, 4);
  let empates = 0, grandeGana = 0, noEmpates = 0;
  for (const item of lista) {
    const [[q1, p1], [q2, p2]] = item.e;
    const u1 = fraccion(p1, q1), u2 = fraccion(p2, q2);
    const c = comparar(u1, u2);
    assert.equal(item.buena, c < 0 ? 0 : c > 0 ? 1 : 2);
    assert.equal(item.buena, L.mejorOferta(item.e));
    assert.notEqual(q1, q2);
    for (const [q, p] of item.e) {
      assert.ok(p % q === 0, 'el precio por unidad es exacto al céntimo');
      const [lo, hi] = L.PRODUCTOS[item.prod].pu;
      assert.ok(p / q >= lo && p / q <= hi, `${item.prod}: ${p / q} cts fuera de cota`);
      assert.ok(p >= 20 && p <= 3000);
    }
    const [pu1, pu2] = item.e.map(([q, p]) => p / q);
    assert.ok(Math.max(pu1, pu2) <= Math.min(pu1, pu2) * 1.3 + 1e-9, `el caro supera en más de un 30 %: ${pu1} / ${pu2}`);
    if (item.buena === 2) empates++;
    else { noEmpates++; const grande = q1 > q2 ? 0 : 1; if (item.buena === grande) grandeGana++; }
    for (const idioma of IDIOMAS) {
      const e = X.enunciadoOferta(item, idioma);
      sana(`${e.texto} ${e.pregunta}`, 'ej4 enunciado');
      const ops = X.opcionesOferta(item, idioma).map(plano);
      assert.equal(new Set(ops).size, 3);
    }
  }
  assert.ok(empates / N > 0.1 && empates / N < 0.2, `empates: ${empates / N}`);
  assert.ok(grandeGana / noEmpates > 0.35 && grandeGana / noEmpates < 0.65, `el grande gana: ${grandeGana / noEmpates}`);
  variedad(lista.map(i => `${i.prod}:${i.e.flat().join(',')}`));
});

test('ej. 4: cada fallo tiene su motivo y ninguna opción distinta de la buena es correcta', () => {
  for (const item of items(ej4, 14, 1000)) {
    for (let i = 0; i < 3; i++) {
      const e = L.errorOferta(item, i);
      if (i === item.buena) assert.equal(e, null);
      else assert.ok(['mas-barato-en-total', 'el-grande-siempre', 'cree-que-cuestan-lo-mismo', 'otro'].includes(e), e);
    }
  }
});

test('ej. 5: un solo defecto como mucho; lo absurdo, absurdo de verdad; el redondeo, exacto y no natural', () => {
  const lista = items(ej5, 5);
  const cuenta = { ok: 0, unidad: 0, redondeo: 0, absurdo: 0 };
  for (const item of lista) {
    cuenta[item.motivo]++;
    const mostrado = val(item.mostrado);
    const bueno = L.valorBueno(item);
    if (item.kind === 'redondeo') {
      const q = fraccion(item.total, item.cap).simplificar();
      assert.ok(!q.esEntera(), 'no hay cociente entero');
      assert.ok(bueno.esEntera() && comparar(bueno, q) > 0 && comparar(bueno, q.sumar(fraccion(1))) < 0);
      if (item.motivo === 'redondeo') assert.ok(mostrado.equals(q) && !mostrado.esEntera());
      else assert.ok(mostrado.equals(bueno));
    } else {
      const ctx = L.ctxPorId(item.ctx);
      assert.ok(dentroDeCota(ctx, L.datosDe(item)), `fuera de cota ${item.ctx}`);
      if (item.motivo === 'ok' || item.motivo === 'unidad') assert.ok(mostrado.equals(bueno), 'el número es el bueno');
      if (item.motivo === 'unidad') assert.ok(item.unidad, 'lleva la otra unidad');
      if (item.motivo === 'absurdo') {
        assert.ok(!mostrado.equals(bueno));
        const d = L.datosDe(item);
        if (item.kind === 'descuento') assert.ok(comparar(mostrado, d.precio.valor) > 0, 'el precio rebajado sube');
        else if (item.kind === 'porcentaje') assert.ok(comparar(mostrado, d.total.valor) > 0);
        else assert.ok(L.muyFuera(mostrado, ctx.datos[L.claveRespuesta(item.kind)].cota), `${item.ctx}: ${item.mostrado}`);
        assert.notEqual(item.kind, 'escala', 'una escala nunca es «absurda»: sería también «la unidad está mal»');
      }
    }
    for (const idioma of IDIOMAS) {
      const e = X.enunciadoSentido(item, idioma);
      sana(`${e.texto} ${e.dado} ${e.pregunta}`.replace(/%/g, ' por ciento'), `ej5 ${item.kind}`);
    }
  }
  const total = lista.length;
  assert.ok(cuenta.ok / total > 0.3 && cuenta.ok / total < 0.37, `buenas: ${cuenta.ok / total}`);
  for (const m of ['unidad', 'redondeo', 'absurdo']) assert.ok(cuenta[m] / total > 0.1, m);
  variedad(lista.map(i => `${i.motivo}:${i.ctx}:${i.mostrado}:${i.total ?? Object.values(i.v).join(',')}`));
});

test('ej. 1: las comillas de la explicación son las del idioma', () => {
  for (const item of items(ej1, 61, 50)) {
    assert.match(X.explicaTipo(item, 'es'), /«.*»/); assert.doesNotMatch(X.explicaTipo(item, 'es'), /[“”]/);
    assert.match(X.explicaTipo(item, 'en'), /“.*”/); assert.doesNotMatch(X.explicaTipo(item, 'en'), /[«»]/);
  }
});

test('ej. 5: las cuatro opciones son distintas en los dos idiomas', () => {
  for (const idioma of IDIOMAS) assert.equal(new Set(L.MOTIVOS.map(m => X.MOTIVO[m][idioma])).size, 4);
});

test('los textos de la práctica están en los dos idiomas', () => {
  for (const clave of ['tipo', 'velocidad', 'moneda', 'oferta', 'sentido']) for (const campo of ['nombre', 'detalle', 'introduccion']) for (const idioma of IDIOMAS) assert.ok(X.TX[clave][campo][idioma], `${clave}.${campo}.${idioma}`);
  assert.ok(textosDe('es').idioma);
});

test('ej. 1: premio-tres no sale (escribe el dinero sin decimales)', () => {
  for (const item of items(ej1, 41, 4000)) assert.notEqual(item.ctx, 'premio-tres');
});

test('ej. 2: la explicación pasa el tiempo a horas y no repite «15 min = 15 min»', () => {
  const rng = crearRng(42);
  for (let i = 0; i < 400; i++) {
    const it = L.generarVelocidad(rng);
    for (const idioma of IDIOMAS) {
      const pasos = X.pasosVelocidad(it, idioma).join(' | ');
      assert.ok(!/NaN|undefined/.test(pasos), pasos);
      if (it.pregunta !== 't') assert.ok(!/^(\d+ min) = \1( |$)/.test(pasos), pasos);
    }
  }
});

test('ej. 2: los pasos de la explicación no llevan fracciones, ni pasos triviales, y cada igualdad es cierta con la jerarquía', () => {
  const NBSPS = /[   ]/g;
  const racional = s => {
    const [e, d = ''] = s.replace(',', '.').split('.');
    return [BigInt(e + d), 10n ** BigInt(d.length)];
  };
  const evalua = txt => {
    const toks = txt.match(/\d+(?:[.,]\d+)?|[·:]/g);
    let [n, d] = racional(toks[0]);
    for (let i = 1; i < toks.length; i += 2) {
      const [a, b] = racional(toks[i + 1]);
      if (toks[i] === '·') { n *= a; d *= b; } else { n *= b; d *= a; }
    }
    return [n, d];
  };
  const quitaUnidad = s => s.replace(/\s*(km\/h|km|min|h)\b/g, '').replace(/\s+/g, ' ').trim();
  const evalua2 = p => (/[·:]/.test(p) ? evalua(p) : racional(p));
  let revisados = 0;
  for (const idioma of IDIOMAS) {
    const rng = crearRng(224007);
    for (let i = 0; i < 2500; i++) {
      const it = L.generarVelocidad(rng);
      if (it.pregunta === 't') continue;
      for (const paso of X.pasosVelocidad(it, idioma)) {
        const plano1 = paso.replace(/(\d)[\u00A0\u202F\u2009](\d)/g, '$1$2').replace(NBSPS, ' ');
        assert.doesNotMatch(plano1, /\d+\/\d+/, `fracción en texto plano: ${plano1}`);
        const partes = plano1.split(' = ').map(quitaUnidad);
        assert.ok(partes[0] !== partes[partes.length - 1], `paso trivial: ${plano1}`);
        const valores = partes.filter((p, k) => /[·:]/.test(p) || (k > 0 && /^\d+(?:[.,]\d+)?$/.test(p))).map(evalua2);
        for (const [n, d] of valores) assert.equal(n * valores[0][1], valores[0][0] * d, `igualdad falsa: ${plano1}`);
        revisados++;
      }
    }
  }
  assert.ok(revisados >= 4000, `solo ${revisados}`);
});

test('ej. 2: con los minutos sin decimal exacto de hora, los fallos de la velocidad no mandan pasar a horas', () => {
  const MANDA = /pasar los minutos a horas|change the minutes into hours/i;
  let enMinutos = 0, otros = 0;
  for (const idioma of IDIOMAS) {
    const rng = crearRng(231302);
    for (let i = 0; i < 4000; i++) {
      const it = L.generarVelocidad(rng);
      if (it.pregunta === 't') continue;
      const enModoMinutos = /60 min \(1 h\)/.test(X.explicaVelocidad(it, idioma));
      for (const error of ['minutos-sin-pasar', 'hora-decimal']) {
        const f = X.feedbackVelocidad(it, error, idioma);
        sana(f, `ej2 feedback ${error}`);
        if (enModoMinutos) { assert.doesNotMatch(plano(f), MANDA, plano(f)); enMinutos++; }
        else otros++;
      }
    }
  }
  assert.ok(enMinutos >= 200 && otros >= 200, `${enMinutos} en minutos, ${otros} en horas`);
});
