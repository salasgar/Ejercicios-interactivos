// Práctica «Pitágoras en la figura» (PU2, tarea 263): 3000 ítems por ejercicio con semillas fijas. La terna se
// comprueba con la tabla de cuadrados (sin raíces), aparte de los generadores; ningún caso reservado sale; la
// respuesta buena es la única sin error; la variedad no pasa del 10 % por clave; cada contexto tiene sus ternas
// dentro de su cota; ningún texto lleva restos.

import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { TERNAS, esTerna } from '../practicas/_comun/geometria.js';
import {
  generarHipotenusa, generarCateto, generarDiagonal, generarMezcla, claveItem, errorValor, erroresDe, leerMedida,
  esReservado, sinReservados, huellaDe, contextoDe, conocidos, resultadoDe, esValido, cabe, ternasDeContexto, CONTEXTOS_DIAGONAL, cuadrados,
} from '../practicas/pitagoras-figura/logica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/pitagoras-figura/reserva.js';
import { enunciado, feedback, htmlFigura, explicacion } from '../practicas/pitagoras-figura/textos.js';

const N = 3000;
const GENS = { hipotenusa: rng => generarHipotenusa(rng), cateto: rng => generarCateto(rng), diagonal: rng => generarDiagonal(rng), mezcla: generarMezcla };
const lote = (tipo, semilla, n = N) => { const rng = crearRng(semilla); const g = sinReservados(GENS[tipo]); return Array.from({ length: n }, () => g(rng)); };
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const TIPOS = [['hipotenusa', 11], ['cateto', 12], ['diagonal', 13], ['mezcla', 14]];

test('leerMedida admite 10, 10 cm, 2,5, 2.5 m y rechaza lo demás', () => {
  for (const [t, v] of [['10', 10], ['10 cm', 10], ['10cm', 10], ['2,5', 2.5], ['2.5 m', 2.5], [' 100 ', 100], ['0,6', 0.6]]) {
    const l = leerMedida(t);
    assert.ok(l && l.num / l.den === v, t);
  }
  for (const t of ['', 'a', '-5', '0', '1234', '2,5,1', '√100', '10 km', '3/4']) assert.equal(leerMedida(t), null, t);
});

test('cada ítem es una terna del acta, comprobada por cuadrados, con la respuesta del lado que se pide', () => {
  for (const [tipo, semilla] of TIPOS) {
    for (const it of lote(tipo, semilla)) {
      assert.ok(esValido(it), JSON.stringify(it));
      assert.ok(esTerna(it.a, it.b, it.c));
      assert.ok(TERNAS.some(t => [t[0], t[1]].map(f => f.num / f.den).sort((x, y) => x - y).join() === [it.a, it.b].sort((x, y) => x - y).join() && t[2].num / t[2].den === it.c));
      const k = cuadrados(it);
      const lado = k.lado.multiplicar(k.lado).simplificar();
      assert.ok((k.suma ?? k.resta).equals(lado), JSON.stringify(it));
      assert.ok(it.pide === 'c' ? [it.a, it.b].every(v => v < it.c) : it[it.pide] < it.c);
      assert.equal(conocidos(it).length, 2);
      assert.equal(resultadoDe(it), it[it.pide]);
      assert.ok(Math.max(it.a, it.b) / Math.min(it.a, it.b) <= 6);
      if (it.tipo !== 'diagonal' || it.ctx === 'figura') for (const v of [it.a, it.b, it.c]) assert.ok(v >= 2 && v <= 30, `${v} fuera de 2-30 cm`);
    }
  }
});

test('ningún caso reservado sale y ninguna clave pasa del 10 %', () => {
  for (const [tipo, semilla] of TIPOS) {
    const items = lote(tipo, semilla + 10);
    assert.ok(items.every(it => !esReservado(it)), tipo);
    const cuenta = new Map();
    for (const it of items) cuenta.set(claveItem(it), (cuenta.get(claveItem(it)) ?? 0) + 1);
    const max = Math.max(...cuenta.values());
    assert.ok(max / N <= 0.1, `${tipo}: la clave más repetida es el ${(100 * max / N).toFixed(1)} %`);
    assert.ok(cuenta.size >= 20, `${tipo}: ${cuenta.size} claves`);
  }
});

test('la reserva es por lo que se sabe más su contexto (opción A): la hoja y el examen reservan, el mismo triángulo en otro contexto no', () => {
  assert.equal(CASOS_HOJA.size, 6);
  assert.ok(HUELLAS_EXAMEN.size >= 12);
  const hip = { tipo: 'hipotenusa', a: 2.8, b: 9.6, c: 10, pide: 'c', unidad: 'cm' };
  const rect = { tipo: 'diagonal', ctx: 'figura', a: 2.8, b: 9.6, c: 10, pide: 'c', unidad: 'cm' };
  const otroLado = { ...hip, a: 9.6, b: 2.8 };
  const cat = { tipo: 'cateto', a: 3.5, b: 12, c: 12.5, pide: 'b', unidad: 'cm' };
  const catRect = { tipo: 'lado', ctx: 'figura', a: 3.5, b: 12, c: 12.5, pide: 'b', unidad: 'cm' };
  assert.ok(esReservado(hip) && esReservado(otroLado) && esReservado(cat));
  assert.ok(!esReservado(rect) && !esReservado(catRect));
  assert.equal(contextoDe(hip), 'triangulo');
  assert.notEqual(huellaDe(hip), huellaDe(rect));
});

test('los ejercicios 1 a 3 sacan solo su tipo; «Mezclados» saca todos y decimales en torno a un tercio', () => {
  assert.ok(lote('hipotenusa', 21).every(it => it.tipo === 'hipotenusa' && it.pide === 'c'));
  assert.ok(lote('cateto', 22).every(it => it.tipo === 'cateto' && it.pide !== 'c'));
  assert.ok(lote('diagonal', 23).every(it => it.tipo === 'diagonal'));
  const m = lote('mezcla', 24);
  for (const t of ['hipotenusa', 'cateto', 'diagonal', 'lado']) assert.ok(m.filter(it => it.tipo === t).length > 300, t);
  const dec = m.filter(it => ![it.a, it.b, it.c].every(Number.isInteger)).length / N;
  assert.ok(dec > 0.25 && dec < 0.42, `decimales ${dec}`);
  assert.ok(m.filter(it => it.giro).length > 100 && m.filter(it => it.reflejo).length > 100);
});

test('cada contexto del ejercicio 3 tiene tres ternas o más y todo ítem cabe en su cota', () => {
  for (const ctx of Object.keys(CONTEXTOS_DIAGONAL)) assert.ok(ternasDeContexto(ctx).length >= 3, ctx);
  const ctxs = new Set();
  for (const it of lote('diagonal', 31)) {
    ctxs.add(it.ctx);
    assert.ok(cabe(it.ctx, it.a, it.b), JSON.stringify(it));
    assert.equal(it.unidad, CONTEXTOS_DIAGONAL[it.ctx].unidad);
    assert.ok(it.c <= CONTEXTOS_DIAGONAL[it.ctx].lados[1] * 2);
  }
  assert.equal(ctxs.size, 3);
});

test('la buena no lleva error; cada valor de error lleva su nombre; el resto es «otro-valor»', () => {
  for (const [tipo, semilla] of TIPOS) {
    for (const it of lote(tipo, semilla + 20, 1000)) {
      assert.equal(errorValor(it, leerMedida(String(resultadoDe(it)))), null);
      const errores = erroresDe(it);
      assert.ok(errores.length >= 2, `${tipo} con pocos errores`);
      for (const e of errores) {
        assert.notEqual(e.valor.num / e.valor.den, resultadoDe(it));
        assert.equal(errorValor(it, e.valor), e.error);
      }
      const libre = [1.1, 2.3, 7.7, 11.1].find(v => v !== resultadoDe(it) && !errores.some(e => e.valor.num / e.valor.den === v));
      const lib = leerMedida(String(libre));
      assert.equal(errorValor(it, lib), it.pide !== 'c' && libre >= it.c ? 'sumar-buscando-cateto' : 'otro-valor');
    }
  }
});

test('los errores con nombre de la hipotenusa y el cateto salen de las cuentas del enunciado', () => {
  const h = { tipo: 'hipotenusa', a: 6, b: 8, c: 10, pide: 'c', unidad: 'cm' };
  const e = Object.fromEntries(erroresDe(h).map(x => [x.error, x.valor.num / x.valor.den]));
  assert.deepEqual(e, { 'sumar-sin-cuadrados': 14, 'olvidar-la-raiz': 100, 'doble-por-cuadrado': 28 });
  const c = { tipo: 'cateto', a: 5, b: 12, c: 13, pide: 'b', unidad: 'cm' };
  const f = Object.fromEntries(erroresDe(c).map(x => [x.error, x.valor.num / x.valor.den]));
  assert.equal(f['restar-los-lados'], 8);
  assert.equal(f['olvidar-la-raiz'], 144);
  assert.equal(errorValor(c, leerMedida('194')), 'sumar-buscando-cateto');
  const d = { tipo: 'diagonal', ctx: 'campo', a: 80, b: 60, c: 100, pide: 'c', unidad: 'm' };
  const g = Object.fromEntries(erroresDe(d).map(x => [x.error, x.valor.num / x.valor.den]));
  assert.equal(g['sumar-los-lados'], 140);
  assert.equal(g['calcular-el-area'], 4800);
});

test('enunciado, figura y feedback salen limpios en los dos idiomas, con la x en la figura', () => {
  for (const [tipo, semilla] of TIPOS) {
    for (const it of lote(tipo, semilla + 30, 600)) {
      for (const idioma of ['es', 'en']) {
        const e = enunciado(it, { idioma });
        assert.doesNotMatch(plano(e), /NaN|undefined|null|\[object/);
        assert.ok(htmlFigura(it, idioma).includes('<svg'));
        assert.match(e, /aria-label|<title|role="img"/);
        assert.ok(plano(e).includes('x') || e.includes('>x<'));
        const errores = erroresDe(it);
        for (const f of [null, errores[0]?.error ?? null]) {
          const h = feedback(it, f, errores[0]?.valor ?? leerMedida('9'), idioma);
          assert.doesNotMatch(plano(h), /NaN|undefined|null|\[object|×/);
        }
      }
    }
  }
});

test('el texto alternativo de la figura no da la respuesta', () => {
  for (const [tipo, semilla] of TIPOS) {
    for (const it of lote(tipo, semilla + 40, 300)) {
      const svg = htmlFigura(it, 'es');
      const alt = (svg.match(/<title[^>]*>([^<]*)<\/title>/) ?? [])[1] ?? '';
      if (it.pide === 'c' && it.tipo !== 'lado') assert.ok(!new RegExp(`(^|[^\\d,.])${String(it.c).replace('.', ',')}(?!\\d)`).test(alt) || [it.a, it.b].includes(it.c), alt);
    }
  }
});

test('la figura sale sin la medida pedida: lleva la x', () => {
  for (const [tipo, semilla] of TIPOS) {
    for (const it of lote(tipo, semilla + 50, 100)) {
      const s = htmlFigura(it, 'en');
      const respuesta = String(resultadoDe(it));
      assert.ok(/>x</.test(s), tipo);
      const rotulos = [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replace(/\s*(cm|m)$/, '').replace(/ /g, ''));
      const pedidoVisible = rotulos.filter(r => r === respuesta);
      const otros = [it.a, it.b, it.c].filter((v, i) => ['a', 'b', 'c'][i] !== it.pide && String(v) === respuesta);
      assert.equal(pedidoVisible.length, otros.length, `${tipo} ${JSON.stringify(it)}`);
    }
  }
});

test('explicacion exportada y pura: la misma entrada da lo mismo', () => {
  const it = generarHipotenusa(crearRng(5));
  assert.equal(explicacion(it, { idioma: 'es' }), explicacion(it, { idioma: 'es' }));
});

test('pitagoras-figura · index.html carga su estilos.css (no lo cargaba: revisión de la app, 23-12)', () => {
  const html = readFileSync(new URL('../practicas/pitagoras-figura/index.html', import.meta.url), 'utf8');
  assert.match(html, /<link rel="stylesheet" href="\.\/estilos\.css">/);
});

test('«lado»: un rectángulo estrecho va siempre tumbado (de pie, el rótulo de la diagonal pisaba el lado largo; revisión de la 296)', async () => {
  const { generarLado } = await import('../practicas/pitagoras-figura/logica.js');
  const rng = crearRng(296);
  let estrechos = 0, dePie = 0;
  for (let i = 0; i < 3000; i++) {
    const it = generarLado(rng);
    if (Math.min(it.a, it.b) * 2 < Math.max(it.a, it.b)) { estrechos++; assert.ok(it.a > it.b, `${it.a} × ${it.b} de pie`); } else if (it.a < it.b) dePie++;
  }
  assert.ok(estrechos > 300 && dePie > 300, `${estrechos} estrechos, ${dePie} anchos de pie`);
});

test('introducciones: el número y su unidad con espacio duro (a 375 px se partían; revisión de la 296)', async () => {
  const { TX } = await import('../practicas/pitagoras-figura/textos.js');
  for (const idioma of ['es', 'en']) for (const k of ['hipotenusa', 'cateto', 'diagonal', 'mezcla']) {
    const sinCuentas = TX[k].introduccion[idioma].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<span class="cuenta">[\s\S]*?<\/span>/g, '');
    assert.doesNotMatch(sinCuentas, /\d (?:cm|m)\b/, `${k} ${idioma}`);
  }
});

test('reserva: con los 8 casos de repaso del cateto del examen 4 y su cuestionario (cotejo de la 296)', () => {
  assert.equal(HUELLAS_EXAMEN.size, 22);
});
