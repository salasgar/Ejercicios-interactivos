// Práctica de 2.º «Léelo en inglés» (estadística) (ficha 74 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con segundos caminos independientes (un analizador de las lecturas en inglés, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-est/reserva.js';
import * as L from '../practicas/2e-leelo-est/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-est/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<[^>]+>/g, '');

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Analizador independiente de las lecturas en inglés -------------------------------------------------------------------

const UN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DE = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const palabraANum = w => w.split('-').reduce((s, p) => s + (p in UN ? UN[p] : p in DE ? DE[p] : NaN), 0);
const ORD = { third: 3, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, twentieth: 20 };
const MED = { 'x̄': 0, Me: 1, Mo: 2, Q1: 3, Q3: 4 };
const MED_EN = { 'the mean': 0, 'the median': 1, 'the mode': 2, 'Q one': 3, 'Q three': 4 };

function deNotacion(forma, t) {
  let m;
  if (forma === 'porcentaje' && (m = /^(\d+) ?%$/.exec(t))) return [Number(m[1])];
  if (forma === 'decimal' && (m = /^0[.,](\d)(\d)$/.exec(t))) return [Number(m[1]), Number(m[2])];
  if (forma === 'fraccion' && (m = /^(\d+)\/(\d+)$/.exec(t))) return [Number(m[1]), Number(m[2])];
  if (forma === 'medida' && (m = /^(x̄|Me|Mo|Q1|Q3) = (\d+)$/.exec(t))) return [MED[m[1]], Number(m[2])];
  return null;
}
function deLectura(forma, t) {
  let m;
  if (forma === 'porcentaje' && (m = /^([a-z-]+) percent$/.exec(t))) return [palabraANum(m[1])];
  if (forma === 'decimal' && (m = /^zero point ([a-z]+) ([a-z]+)$/.exec(t))) return [palabraANum(m[1]), palabraANum(m[2])];
  if (forma === 'fraccion' && (m = /^([a-z-]+) (third|fifth|sixth|seventh|eighth|ninth|tenth|twentieth)(s?)$/.exec(t))) {
    const n = palabraANum(m[1]);
    if ((n > 1) !== (m[3] === 's')) return null;
    return [n, ORD[m[2]]];
  }
  if (forma === 'medida' && (m = /^(the mean|the median|the mode|Q one|Q three) equals ([a-z-]+)$/.exec(t))) return [MED_EN[m[1]], palabraANum(m[2])];
  return null;
}
const igual = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otra cosa y tienen error con nombre', () => {
  for (const idioma of ['es', 'en']) {
    const errores = new Set();
    const posiciones = [0, 0, 0, 0];
    const formas = new Set();
    for (const it of generarN(L.generar2, 22, N, { idioma })) {
      formas.add(`${it.forma}-${it.sentido}`);
      const txt = sinHtml(it.notacion);
      const vista = it.sentido === 'lee' ? deNotacion(it.forma, txt) : deLectura(it.forma, txt);
      assert.ok(vista, it.notacion);
      assert.deepEqual(vista, it.tupla);
      assert.equal(it.opciones.length, 4);
      assert.equal(correcta(it).length, 1);
      const analiza = o => (it.sentido === 'lee' ? deLectura(it.forma, o.texto) : deNotacion(it.forma, o.texto));
      for (const o of it.opciones) {
        const t = analiza(o);
        assert.ok(t, `no se puede analizar: ${o.texto}`);
        assert.deepEqual(t, o.tupla, o.texto);
        if (o.correcta) assert.ok(igual(t, vista), `la buena no coincide: ${o.texto}`);
        else {
          assert.ok(!igual(t, vista), `la falsa dice lo mismo: ${o.texto}`);
          assert.ok(o.error && nombreError(o.error), o.error);
          errores.add(o.error);
        }
      }
      assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
      assert.equal(new Set(it.opciones.map(o => o.tupla.join(','))).size, 4);
      posiciones[it.opciones.findIndex(o => o.correcta)]++;
      // cotas creíbles: porcentajes 1-99, una fracción propia de las buenas (numerador < denominador), medidas de 1 a 99
      for (const o of it.opciones) {
        if (it.forma === 'porcentaje') assert.ok(o.tupla[0] >= 1 && o.tupla[0] <= 99, o.texto);
        if (it.forma === 'medida') assert.ok(o.tupla[1] >= 1 && o.tupla[1] <= 99, o.texto);
        if (it.forma === 'fraccion' && o.correcta) assert.ok(o.tupla[0] < o.tupla[1], o.texto);
      }
      if (it.sentido === 'lee' && it.forma === 'decimal') assert.ok(idioma === 'en' ? /\./.test(txt) : /,/.test(txt), txt);
    }
    assert.equal(formas.size, 8);
    for (const e of ['teen-ty', 'cifras-cambiadas', 'otro-numero', 'numerador-denominador', 'medida-confundida']) assert.ok(errores.has(e), `${e}: ${[...errores].join()}`);
    assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
  }
});

test('ej. 2: el inglés es el mismo en todas las opciones (percent, ordinales, point, equals; cifras con guion)', () => {
  for (const it of generarN(L.generar2, 23, 1500)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) {
      assert.ok(!/[−+=%\d/]/.test(o.texto) && !/twenty one|thirty two|per cent|quarter|fourth|half|over/.test(o.texto), o.texto);
      if (it.forma === 'porcentaje') assert.ok(/ percent$/.test(o.texto), o.texto);
    }
  }
});

// --- Ej. 1 -------------------------------------------------------------------------------------------------------------------

test('ej. 1: una sola buena, cuatro términos distintos de familias disjuntas, y el significado coincide con el término', () => {
  const errores = new Set();
  for (const it of generarN(L.generar1, 21)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const ts = it.opciones.map(o => L.terminoDe(o.id));
    assert.equal(new Set(ts.map(t => t.id)).size, 4);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      assert.ok(!ts[i].fam.some(f => ts[j].fam.includes(f)), `${ts[i].id} y ${ts[j].id} comparten familia`);
    }
    assert.equal(correcta(it)[0].id, it.termino);
    const buena = L.terminoDe(it.termino);
    for (const o of it.opciones) assert.equal(o.texto, it.sentido === 'en_es' ? L.terminoDe(o.id).es : L.terminoDe(o.id).en);
    assert.ok(it.notacion.includes(it.sentido === 'en_es' ? buena.en : buena.es));
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4, 'dos opciones con el mismo texto');
    for (const o of it.opciones) if (!o.correcta) { assert.ok(nombreError(o.error)); errores.add(o.error); }
  }
  assert.ok(errores.has('medida-confundida') && errores.has('vocabulario-confundido'));
});

test('ej. 1: no hay dos términos con el mismo significado y familias distintas (serían dos buenas)', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
  assert.equal(new Set(L.VOCABULARIO.map(t => t.id)).size, L.VOCABULARIO.length);
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  media: /^Find the mean/, mediana: /^Find the median/, moda: /^Find the mode/, recorrido: /^Find the range/, cuartil: /^Find the first quartile/,
  tabla: /^Make a frequency table/, barras: /^Draw a bar chart/, sectores: /^Work out the angle/, relativa: /^Work out the relative frequency/,
  acumulada: /^Complete the cumulative/, atipico: /^Say whether there is an outlier/, hoja: /^Use a spreadsheet/,
};
const DETECTOR_ES = {
  media: /^Halla la media\b/, mediana: /^Halla la mediana/, moda: /^Halla la moda/, recorrido: /^Halla el recorrido/, cuartil: /^Halla el primer cuartil/,
  tabla: /^Haz una tabla de frecuencias/, barras: /^Dibuja un diagrama de barras/, sectores: /^Calcula el ángulo del sector/, relativa: /^Calcula la frecuencia relativa/,
  acumulada: /^Completa la columna/, atipico: /^Indica si hay algún dato atípico/, hoja: /^Usa una hoja de cálculo/,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));

test('ej. 3: solo la acción que dice la consigna la traduce; las otras tres son otras tareas', () => {
  const vistas = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = sinHtml(it.notacion);
    assert.deepEqual(quien(DETECTOR, ingles), [it.consigna], ingles);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    for (const o of it.opciones) {
      assert.deepEqual(quien(DETECTOR_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
    }
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    assert.equal(new Set(it.opciones.map(o => L.CONSIGNAS.find(c => c.id === o.id).fam)).size, 4);
    // la consigna y la buena comparten datos; el valor pedido es uno de los datos; los datos son creíbles
    assert.ok(it.d.datos.includes(it.d.v));
    assert.ok(it.d.datos.length >= 7 && it.d.datos.length <= 9 && it.d.datos.every(x => x >= 1 && x <= 12));
    assert.ok(new Set(it.d.datos).size >= 4);
    // «media» y «hoja de cálculo» (que también halla la media) no salen juntas si una de las dos es la buena
    const ids = it.opciones.map(o => o.id);
    if (it.consigna === 'hoja') assert.ok(!ids.includes('media'), ids.join());
    if (it.consigna === 'media') assert.ok(!ids.includes('hoja'), ids.join());
    vistas.add(it.consigna);
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
});

// --- Ej. 4 -------------------------------------------------------------------------------------------------------------------

test('ej. 4: cada frase tiene una buena y tres palabras distintas que no encajan; el hueco es uno', () => {
  const frases = new Set();
  for (const it of generarN(L.generar4, 41)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    assert.equal((it.textoFrase.match(/___/g) ?? []).length, 1);
    const f = L.frasesDe().find(x => x.id === it.frase);
    const ok = typeof f.ok === 'function' ? f.ok(it.d) : f.ok;
    const no = typeof f.no === 'function' ? f.no(it.d) : f.no;
    assert.equal(correcta(it)[0].texto, ok);
    assert.ok(!no.includes(ok));
    for (const o of it.opciones) if (!o.correcta) { assert.ok(no.includes(o.texto)); assert.ok(nombreError(o.error)); }
    // ningún «a/an» pegado al hueco: delataría la palabra
    if (/\b(a|an) ___/.test(it.textoFrase)) {
      const art = /\ban ___/.test(it.textoFrase);
      for (const o of it.opciones) assert.equal(/^[aeiou]/i.test(o.texto), art, `${it.textoFrase} / ${o.texto}`);
    }
    // la marca de clase: el punto medio de un intervalo de 10 es a + 5
    if (it.frase === 'marca') assert.equal(correcta(it)[0].texto, L.palabras(it.d.a + 5));
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
  for (const f of L.frasesDe()) {
    const ok = typeof f.ok === 'function' ? f.ok({ a: 10 }) : f.ok;
    if (typeof f.ok !== 'function') assert.ok(L.glosaDe(ok), `falta glosa de ${ok}`);
  }
});

// --- Comunes ------------------------------------------------------------------------------------------------------------------

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 200);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 20, 0.08);
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones y los por qué están', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 600, { idioma })) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        for (const o of it.opciones) assert.ok(limpio(htmlOpcion(it, o, x => x)), o.texto);
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        assert.ok(html.length > 40);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    }
  });
});

test('cada error tiene nombre y pista en los dos idiomas', () => {
  for (const id of Object.keys(L.ERRORES_LEELO)) {
    for (const idioma of ['es', 'en']) {
      assert.ok(nombreError(id)[idioma]?.length > 5, id);
      assert.ok(pistaDe(id)[idioma]?.length > 5, id);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    for (const idioma of ['es', 'en']) {
      assert.ok(e.nombre[idioma] && e.detalle[idioma]);
      assert.ok(TX[`ej${i + 1}`].introduccion[idioma].length > 40);
    }
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const rng = crearRng(99);
  const it = L.generar2(rng);
  assert.equal(typeof L.huellaDe(2, it), 'string');
  assert.equal(L.esReservado(2, it), false);
});

// Revisión de la tarea 83 (P2E): «This is called ___.» pedía un artículo («a survey»); con «a» las cuatro palabras siguen
// encajando en la gramática (ninguna empieza por vocal), así que el artículo no delata la buena.
test('ej. 4: «This is called a ___.» y ninguna opción empieza por vocal', async () => {
  const { frasesDe } = await import('../practicas/2e-leelo-est/logica.js');
  const f = frasesDe().find(x => x.id === 'encuesta');
  assert.equal(f.en({}), 'We ask the same questions to a group of people. This is called a ___.');
  for (const p of [f.ok, ...f.no]) assert.doesNotMatch(p, /^[aeiou]/i, p);
});
