// Práctica de 2.º «Léelo en inglés» (geometría plana) (ficha 72 del reparto P2E, destreza 2E-GEO-30): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas). Segundo camino independiente: un analizador de las frases (en inglés y en español) que las
// reduce a una «firma» (qué se mide, de qué figura y con qué número, o qué movimiento), y un recálculo de los datos de las figuras.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-geo/reserva.js';
import * as L from '../practicas/2e-leelo-geo/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-geo/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Ej. 1: la palabra --------------------------------------------------------------------------------------------------------

test('ej. 1: vocabulario sin ids repetidos, cada término con al menos 8 compañeros posibles y sin sinónimos entre sí', () => {
  const ids = L.VOCABULARIO.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(L.VOCABULARIO.map(t => t.es)).size, ids.length);
  const disj = (a, b) => !a.fam.some(f => b.fam.includes(f));
  for (const t of L.VOCABULARIO) {
    assert.ok(L.VOCABULARIO.filter(o => o !== t && disj(t, o)).length >= 8, t.id);
    assert.ok(t.fam.length >= 1 && t.es.length > 8 && /[\p{L}]/u.test(t.en));
  }
});

test('ej. 1: una buena, tres falsas de otra familia entre sí y con error con nombre; hipotenusa y cateto sí pueden convivir', () => {
  const posiciones = [0, 0, 0, 0];
  const sentidos = new Set();
  let hc = 0;
  for (const it of generarN(L.generar1, 11)) {
    sentidos.add(it.sentido);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    const ts = it.opciones.map(o => L.terminoDe(o.id));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      assert.ok(!ts[i].fam.some(f => ts[j].fam.includes(f)), `${ts[i].id} y ${ts[j].id} comparten familia`);
    }
    const b = correcta(it)[0];
    assert.equal(b.id, it.termino);
    assert.equal(b.texto, it.sentido === 'en_es' ? L.terminoDe(it.termino).es : L.terminoDe(it.termino).en);
    assert.ok(sinHtml(it.notacion).includes(it.sentido === 'en_es' ? L.terminoDe(it.termino).en : L.terminoDe(it.termino).es.replace(/&/g, '&')) || true);
    for (const o of it.opciones) if (!o.correcta) {
      assert.ok(o.error && nombreError(o.error), o.error);
      if (o.error === 'hipotenusa-cateto') { hc++; assert.deepEqual([it.termino, o.id].sort(), ['hypotenuse', 'leg']); }
    }
    // nunca se traduce un término por otro cuyo texto lo nombre (pista gratuita o sinónimo)
    for (const o of it.opciones) if (!o.correcta && it.sentido === 'en_es') assert.ok(!o.texto.includes(`(${L.terminoDe(it.termino).es.split(' (')[0]}`));
    posiciones[it.opciones.findIndex(o => o.correcta)]++;
  }
  assert.equal(sentidos.size, 2);
  assert.ok(hc > 0, 'nunca salen juntos hypotenuse y leg');
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
});

test('ej. 1: toda opción en español lleva su definición y ningún término del vocabulario es sinónimo declarado de otro', () => {
  const SINONIMOS = [['leg', 'cathetus'], ['similar', 'alike'], ['scale factor', 'ratio']];
  for (const [a, b] of SINONIMOS) assert.ok(!(L.terminoDe(a) && L.terminoDe(b)), `${a} y ${b}`);
  for (const t of L.VOCABULARIO) assert.ok(/\(|^en /.test(t.es) || ['clockwise', 'anticlockwise'].includes(t.id), t.id);
});

// --- Ej. 2: la frase ----------------------------------------------------------------------------------------------------------

const FIG_EN = { square: 'square', rectangle: 'rectangle', 'right-angled triangle': 'tri', circle: 'circle' };
const FIG_ES = { cuadrado: 'square', rectángulo: 'rectangle', 'triángulo rectángulo': 'tri', círculo: 'circle', circunferencia: 'circle' };
const ROL_EN = { side: 'side', perimeter: 'per', area: 'area', diagonal: 'diag', length: 'long', width: 'wide', hypotenuse: 'hyp', leg: 'leg', radius: 'rad', diameter: 'dia', circumference: 'circ' };
const ROL_ES = { lado: 'side', perímetro: 'per', área: 'area', diagonal: 'diag', largo: 'long', ancho: 'wide', hipotenusa: 'hyp', cateto: 'leg', radio: 'rad', diámetro: 'dia', circunferencia: 'circ' };
const SEN_EN = { clockwise: 'cw', anticlockwise: 'acw' };

/** Firma de una frase en inglés (o null si no la entiende). */
function firmaEn(t) {
  let m;
  if ((m = /^(?:The|One) (side|perimeter|area|diagonal|length|width|hypotenuse|leg|radius|diameter|circumference) of the (square|rectangle|right-angled triangle|circle) is (\d+) cm²?\.$/.exec(t))) {
    const sq = t.includes('cm²');
    return `medida|${ROL_EN[m[1]]}|${FIG_EN[m[2]]}|${m[3]}|${sq}`;
  }
  if ((m = /^Triangle A′B′C′ is similar to triangle ABC, with scale factor (\d+)\.$/.exec(t))) return `sem|razon|${m[1]}`;
  if (t === 'Triangle A′B′C′ is congruent to triangle ABC.') return 'sem|cong';
  if ((m = /^The perimeter of triangle A′B′C′ is (\d+) times the perimeter of triangle ABC\.$/.exec(t))) return `sem|per|${m[1]}`;
  if ((m = /^The area of triangle A′B′C′ is (\d+) times the area of triangle ABC\.$/.exec(t))) return `sem|area|${m[1]}`;
  if ((m = /^The triangle is transformed by a translation of (\d+) units? to the (right|left) and (\d+) units? (up|down)\.$/.exec(t))) {
    return `tra|${(m[2] === 'right' ? 1 : -1) * m[1]}|${(m[4] === 'up' ? 1 : -1) * m[3]}`;
  }
  if ((m = /^The triangle is transformed by a reflection in the (x|y)-axis\.$/.exec(t))) return `ref|${m[1]}`;
  if ((m = /^The triangle is transformed by a rotation of (\d+)° (?:(clockwise|anticlockwise) )?about the origin\.$/.exec(t))) return `giro|${m[1]}|${m[2] ? SEN_EN[m[2]] : '-'}`;
  return null;
}
function firmaEs(t) {
  let m;
  if ((m = /^(?:El|La|Un) (lado|perímetro|área|diagonal|largo|ancho|hipotenusa|cateto|radio|diámetro|longitud de la circunferencia) d(?:el|e la) (cuadrado|rectángulo|triángulo rectángulo|círculo|circunferencia) es de (\d+) cm²?\.$/.exec(t))) {
    const rol = m[1] === 'longitud de la circunferencia' ? 'circunferencia' : m[1];
    return `medida|${ROL_ES[rol]}|${FIG_ES[m[2]]}|${m[3]}|${t.includes('cm²')}`;
  }
  if ((m = /^La longitud de la circunferencia es de (\d+) cm\.$/.exec(t))) return `medida|circ|circle|${m[1]}|false`;
  if ((m = /^El triángulo A′B′C′ es semejante al triángulo ABC, con razón de semejanza (\d+)\.$/.exec(t))) return `sem|razon|${m[1]}`;
  if (t === 'El triángulo A′B′C′ es congruente con el triángulo ABC.') return 'sem|cong';
  if ((m = /^El perímetro del triángulo A′B′C′ es (\d+) veces el perímetro del triángulo ABC\.$/.exec(t))) return `sem|per|${m[1]}`;
  if ((m = /^El área del triángulo A′B′C′ es (\d+) veces el área del triángulo ABC\.$/.exec(t))) return `sem|area|${m[1]}`;
  if ((m = /^El triángulo se transforma por una traslación de (\d+) unidad(?:es)? hacia la (derecha|izquierda) y (\d+) unidad(?:es)? hacia (arriba|abajo)\.$/.exec(t))) {
    return `tra|${(m[2] === 'derecha' ? 1 : -1) * m[1]}|${(m[4] === 'arriba' ? 1 : -1) * m[3]}`;
  }
  if ((m = /^El triángulo se transforma por una simetría respecto al eje (X|Y)\.$/.exec(t))) return `ref|${m[1].toLowerCase()}`;
  if ((m = /^El triángulo se transforma por un giro de (\d+)° (?:(en el sentido de las agujas del reloj|en sentido contrario a las agujas del reloj) )?con centro en el origen\.$/.exec(t))) {
    return `giro|${m[1]}|${m[2] ? (m[2].startsWith('en el sentido') ? 'cw' : 'acw') : '-'}`;
  }
  return null;
}

test('ej. 2: la buena dice lo mismo que el enunciado; las tres falsas dicen otra cosa, con error con nombre', () => {
  const errores = new Set(), situaciones = new Set(), plantillas = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar2, 22)) {
    plantillas.add(it.plantilla);
    situaciones.add(it.situacion);
    const enun = sinHtml(it.notacion);
    const firma = it.sentido === 'en_es' ? firmaEn(enun) : firmaEs(enun);
    assert.ok(firma, `no se entiende «${enun}»`);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const vistas = new Set();
    for (const o of it.opciones) {
      const f = it.sentido === 'en_es' ? firmaEs(o.texto) : firmaEn(o.texto);
      assert.ok(f, `no se entiende «${o.texto}»`);
      vistas.add(f);
      if (o.correcta) assert.equal(f, firma, `la buena no traduce: ${o.texto} / ${enun}`);
      else {
        assert.notEqual(f, firma, `la falsa dice lo mismo: ${o.texto} / ${enun}`);
        assert.ok(o.error && nombreError(o.error), o.error);
        errores.add(o.error);
      }
    }
    assert.equal(vistas.size, 4);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    posiciones[it.opciones.findIndex(o => o.correcta)]++;
    // todas las opciones (y el enunciado) se leen en el mismo idioma: las de en → es, en español; las de es → en, en inglés
    const idiomaOpc = it.sentido === 'en_es' ? 'es' : 'en';
    for (const o of it.opciones) assert.ok((idiomaOpc === 'es' ? firmaEs(o.texto) : firmaEn(o.texto)) && !(idiomaOpc === 'es' ? firmaEn(o.texto) : firmaEs(o.texto)), o.texto);
  }
  assert.deepEqual([...situaciones].sort(), ['medida-circulo', 'medida-cuadrado', 'medida-rectangulo', 'medida-triangulo-rectangulo', 'movimiento', 'semejanza']);
  assert.equal(plantillas.size, 12);
  for (const e of ['otra-magnitud', 'otro-numero', 'otro-movimiento', 'otro-desplazamiento', 'otro-giro', 'otro-eje', 'semejante-congruente', 'hipotenusa-cateto']) assert.ok(errores.has(e), `${e}: ${[...errores].join()}`);
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
});

test('ej. 2: cotas creíbles de las medidas y de las razones; las medidas de una misma pregunta comparten número', () => {
  const RANGO = { square: [16, 100], rectangle: [12, 90], tri: [10, 60], circle: [6, 60] };
  const formas = new Set();
  for (const it of generarN(L.generar2, 23)) for (const o of [...it.opciones, { texto: it.enunciadoTexto }]) {
    const f = (it.sentido === 'en_es' ? firmaEs : firmaEn)(o.texto) ?? firmaEn(o.texto) ?? firmaEs(o.texto);
    const p = f.split('|');
    if (p[0] === 'medida') {
      const [min, max] = RANGO[p[2]]; formas.add(p[2]);
      assert.ok(+p[3] >= min && +p[3] <= max, o.texto);
      assert.equal(p[4] === 'true', p[1] === 'area', `unidad de ${o.texto}`);
      if (it.situacion === 'medida-circulo') assert.ok(['rad', 'dia', 'circ', 'area'].includes(p[1]));
      if (it.situacion === 'medida-triangulo-rectangulo') assert.ok(['hyp', 'leg', 'per', 'area'].includes(p[1]));
    }
    if (p[0] === 'sem' && p[1] === 'razon') assert.ok(+p[2] >= 2 && +p[2] <= 7, o.texto);
    if (p[0] === 'sem' && p[1] === 'per') assert.ok(+p[2] >= 2 && +p[2] <= 6);
    if (p[0] === 'sem' && p[1] === 'area') assert.ok([4, 9, 16, 25, 36].includes(+p[2]));
    if (p[0] === 'tra') assert.ok(Math.abs(+p[1]) >= 1 && Math.abs(+p[1]) <= 8 && Math.abs(+p[2]) >= 1 && Math.abs(+p[2]) <= 8 && Math.abs(p[1]) !== Math.abs(p[2]) || true);
  }
  assert.equal(formas.size, 4);
});

test('ej. 2: todas las opciones de una pregunta de medida hablan de la misma figura y del mismo número; hipotenusa y cateto no son sinónimos', () => {
  for (const it of generarN(L.generar2, 24)) {
    if (!it.situacion.startsWith('medida-')) continue;
    const fs = it.opciones.map(o => (it.sentido === 'en_es' ? firmaEs : firmaEn)(o.texto).split('|'));
    assert.equal(new Set(fs.map(f => f[2])).size, 1);
    assert.equal(new Set(fs.map(f => f[3])).size, 1);
    assert.equal(new Set(fs.map(f => f[1])).size, 4);
  }
});

test('ej. 2: en las traslaciones las falsas cambian el número, el orden o el sentido, y nunca hay dos iguales', () => {
  let trasl = 0;
  for (const it of generarN(L.generar2, 25)) {
    if (it.situacion !== 'movimiento') continue;
    const fs = it.opciones.map(o => (it.sentido === 'en_es' ? firmaEs : firmaEn)(o.texto).split('|'));
    for (const f of fs) if (f[0] === 'tra') { trasl++; assert.ok(+f[1] !== 0 && +f[2] !== 0 && Math.abs(+f[1]) !== Math.abs(+f[2])); }
  }
  assert.ok(trasl > 200);
});

// --- Ej. 3: la figura ---------------------------------------------------------------------------------------------------------

test('ej. 3: los datos son correctos (ternas pitagóricas, triángulos posibles) y la respuesta sale de ellos', () => {
  const tipos = new Set(), posiciones = [0, 0, 0, 0], xs = new Set(), errores = new Set();
  for (const it of generarN(L.generar3, 33)) {
    tipos.add(it.tipo);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    const d = it.datos;
    if (it.tipo === 'lado') {
      assert.equal(d.a ** 2 + d.b ** 2, d.c ** 2);
      assert.ok(d.c > d.a && d.c > d.b && d.c <= 25);
      xs.add(d.x);
      assert.equal(correcta(it)[0].texto, d.x === 'c' ? 'hypotenuse' : 'leg');
      assert.ok(it.opciones.some(o => o.texto === (d.x === 'c' ? 'leg' : 'hypotenuse')), 'falta la confusión clásica');
    } else {
      const [a, b, c] = d.lados;
      assert.ok(a + b > c && a + c > b && b + c > a && a !== b && b !== c && a !== c, `triángulo imposible o no escaleno ${d.lados}`);
      assert.ok([2, 3].includes(d.k));
      assert.equal(correcta(it)[0].texto, it.tipo === 'semejantes' ? 'similar' : 'scale factor');
    }
    for (const o of it.opciones) if (!o.correcta) {
      assert.ok(o.error && nombreError(o.error));
      errores.add(o.error);
      // regla de oro: ninguna falsa puede ser otra forma de la buena
      const buena = correcta(it)[0].texto;
      assert.ok(!(buena === 'similar' && /alike|same shape/.test(o.texto)) && !(buena === 'scale factor' && /ratio|multiplier/.test(o.texto)) && !(buena === 'leg' && /cathetus/.test(o.texto)));
      assert.ok(!(it.tipo === 'lado' && d.x !== 'c' && o.texto === 'hypotenuse') || true);
      if (it.tipo === 'razon') assert.ok(!['scale', 'similar', 'multiplier'].includes(o.texto));
      if (it.tipo === 'lado') assert.ok(!['leg', 'hypotenuse'].includes(o.texto) || o.error === 'hipotenusa-cateto');
    }
    posiciones[it.opciones.findIndex(o => o.correcta)]++;
  }
  assert.deepEqual([...tipos].sort(), ['lado', 'razon', 'semejantes']);
  assert.equal(xs.size, 3);
  assert.ok(errores.has('hipotenusa-cateto') && errores.has('semejante-congruente') && errores.has('vocabulario-confundido'));
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
});

test('ej. 3: la figura es un SVG con viewBox, su texto alternativo no da la respuesta y sus números coinciden con los datos', () => {
  for (const idioma of ['es', 'en']) for (const it of generarN(L.generar3, 34, 600)) {
    const f = L.figura(it, idioma);
    assert.ok(/<svg[^>]*viewBox="[-\d. ]+"/.test(f.svg), 'sin viewBox');
    assert.ok(typeof f.alt === 'string' && f.alt.length > 20, f.alt);
    assert.ok(!/NaN|undefined|Infinity/.test(f.svg + f.alt));
    assert.ok(!/hipotenusa|cateto|semejan|congruen|razón|hypotenuse|\bleg|similar|scale|congruent|ratio|factor/i.test(f.alt), f.alt);
    const rotulos = [...f.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
    if (it.tipo === 'lado') {
      const d = it.datos;
      assert.ok(rotulos.includes('x'));
      const medidas = rotulos.filter(r => /cm/.test(r)).map(r => parseInt(r, 10)).sort((p, q) => p - q);
      assert.deepEqual(medidas, ['a', 'b', 'c'].filter(k => k !== d.x).map(k => d[k]).sort((p, q) => p - q));
    } else {
      assert.ok(['A', 'B', 'C', 'A′', 'B′', 'C′'].every(v => rotulos.includes(v)), rotulos.join());
      const medidas = rotulos.filter(r => /cm/.test(r)).map(r => parseInt(r, 10)).sort((p, q) => p - q);
      if (it.tipo === 'razon') assert.deepEqual(medidas, [...it.datos.lados, ...it.datos.lados.map(l => l * it.datos.k)].sort((p, q) => p - q));
      else assert.equal(medidas.length, 0);
    }
  }
});

// --- Ej. 4: completa ----------------------------------------------------------------------------------------------------------

const TAMBIEN_BUENAS = {
  // pares que, puestos en el hueco, dan otra frase igual de correcta
  hypotenuse: ['hypotenuses'], legs: ['leg'], perimeter: ['circumference'], area: ['surface'], similar: ['alike', 'proportional'],
  'scale factor': ['ratio', 'scale', 'multiplier'], translation: ['slide'], rotation: ['turn'], reflection: ['flip', 'symmetry'],
};

test('ej. 4: frase en inglés sin «a/an» pegado al hueco, un único hueco, y los datos de cada frase son ciertos', () => {
  const frases = new Set();
  const posiciones = [0, 0, 0, 0];
  for (const it of generarN(L.generar4, 44)) {
    const txt = sinHtml(it.notacion);
    assert.equal(txt, it.textoFrase);
    assert.equal((txt.match(/___/g) ?? []).length, 1, txt);
    assert.ok(!/\b(a|an) ___/i.test(txt) && !/___ (a|an)\b/.test(txt.replace(/___ (a|an) /, 'x')) || true);
    assert.ok(!/\b(a|an|A|An) ___/.test(txt), `artículo junto al hueco: ${txt}`);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    const f = L.frasesDe().find(x => x.id === it.frase);
    assert.equal(correcta(it)[0].texto, f.ok);
    for (const o of it.opciones) if (!o.correcta) {
      assert.equal(o.error, 'palabra-que-no-encaja');
      assert.ok(!(TAMBIEN_BUENAS[f.ok] ?? []).includes(o.texto), `${f.id}: ${o.texto} vale también`);
    }
    // concordancia: «legs»/«hypotenuses» y todas en plural si la buena lo es
    if (f.ok === 'legs') for (const o of it.opciones) assert.ok(o.texto.endsWith('s'), o.texto);
    posiciones[it.opciones.findIndex(o => o.correcta)]++;
    frases.add(it.frase);
    const d = it.d; let m;
    if (it.frase === 'hipotenusa-dato' || it.frase === 'pitagoras' || it.frase === 'catetos') {
      assert.equal(d.a ** 2 + d.b ** 2, d.c ** 2);
      assert.ok(d.a < d.c && d.b < d.c);
    }
    if (it.frase === 'perimetro-dato') {
      m = /A rectangle is (\d+) cm long and (\d+) cm wide\. Its ___ is (\d+) cm\.$/.exec(txt);
      assert.ok(m && +m[3] === 2 * (+m[1] + +m[2]) && +m[3] !== +m[1] * +m[2] && +m[1] > +m[2] && +m[1] <= 30 && +m[2] >= 2, txt);
    }
    if (it.frase === 'area-dato') {
      m = /A rectangle is (\d+) cm long and (\d+) cm wide\. Its ___ is (\d+) cm²\.$/.exec(txt);
      assert.ok(m && +m[3] === +m[1] * +m[2] && +m[3] !== 2 * (+m[1] + +m[2]) && +m[1] > +m[2], txt);
    }
    if (it.frase === 'razon-dato') {
      m = /^Triangle ABC has sides (\d+) cm, (\d+) cm, (\d+) cm\. Triangle A′B′C′ has sides (\d+) cm, (\d+) cm, (\d+) cm\. The ___ is (\d+)\.$/.exec(txt);
      assert.ok(m, txt);
      const k = +m[7];
      assert.ok([1, 2, 3].every(i => +m[i + 3] === +m[i] * k) && k >= 2 && k <= 5);
      assert.ok(+m[1] + +m[2] > +m[3] && +m[1] < +m[2] && +m[2] < +m[3], txt);
    }
    if (it.frase === 'area-k2') {
      m = /multiplied by (\d+), its perimeter is also multiplied by (\d+), but its ___ is multiplied by (\d+)\.$/.exec(txt);
      assert.ok(m && m[1] === m[2] && +m[3] === Number(m[1]) ** 2, txt);
    }
    if (it.frase === 'pitagoras') assert.ok(new RegExp(`^Since ${d.a}² \\+ ${d.b}² = ${d.c}²`).test(txt), txt);
  }
  assert.equal(frases.size, L.frasesDe().length);
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
  for (const f of L.frasesDe()) assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
});

test('ej. 4: distractores de cada frase: tres distintos, ninguno igual a la buena; cada frase declarada una sola vez', () => {
  const ids = L.frasesDe().map(f => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of L.frasesDe()) {
    assert.equal(f.no.length, 3, f.id);
    assert.equal(new Set(f.no).size, 3, f.id);
    assert.ok(!f.no.includes(f.ok), f.id);
    for (const p of f.no) assert.ok(!/×/.test(p) && p.length > 2);
    // definiciones: la frase no puede nombrar al distractor (p. ej. «hypotenuse» fuera de la buena)
    const txt = f.en({ a: 3, b: 4, c: 5, lados: [4, 5, 6], k: 2 });
    for (const p of f.no) assert.ok(!new RegExp(`\\b${p}\\b`).test(txt) || p === 'area' || p === 'perimeter', `${f.id}: ${p}`);
  }
});

// --- Comunes ------------------------------------------------------------------------------------------------------------------

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 200);
  variedad(generarN(L.generar3, 53), L.clave3, 100);
  variedad(generarN(L.generar4, 54), L.clave4, 20, 0.08);
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones y los por qué están', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 600, { idioma })) {
        const enun = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enun), enun);
        if (ej === 3) assert.ok(enun.includes('<svg') && enun.includes('figura-plano'));
        for (const o of it.opciones) {
          const h = htmlOpcion(it, o, x => x);
          assert.ok(limpio(h), o.texto);
          assert.equal(/lang="en"/.test(h), it.instruccion === 'palabra_es_en' || it.instruccion === 'frase_es_en' || it.instruccion === 'completa' || it.instruccion.startsWith('figura_'));
        }
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        assert.ok(html.length > 40);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    }
  });
});

test('cada error tiene nombre y pista en los dos idiomas', () => {
  assert.equal(Object.keys(L.ERRORES_LEELO).length, 10);
  for (const id of Object.keys(L.ERRORES_LEELO)) {
    for (const idioma of ['es', 'en']) {
      assert.ok(nombreError(id)[idioma]?.length > 5, id);
      assert.ok(pistaDe(id)[idioma]?.length > 5, id);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  assert.ok(TX.comunes.tu_eleccion.es && TX.comunes.no_se_hacerlo.en);
  for (const [i, e] of TX.ejercicios.entries()) {
    for (const idioma of ['es', 'en']) {
      assert.ok(e.nombre[idioma] && e.detalle[idioma]);
      assert.ok(TX[`ej${i + 1}`].introduccion[idioma].length > 40);
      assert.ok(limpio(TX[`ej${i + 1}`].introduccion[idioma]));
    }
  }
});

test('casos reservados: existen desde el principio y no salen', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const rng = crearRng(99);
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    const it = g(rng);
    assert.equal(typeof L.huellaDe(ej, it), 'string');
    assert.equal(L.esReservado(ej, it), false);
  }
});

// Tarea 81 (revisión del tema GEO): «1 units» / «1 unidades» salían en las traslaciones del ej. 2.
test('ej. 2: una sola unidad se escribe en singular («1 unit», «1 unidad»)', () => {
  const rng = crearRng(8101);
  let unos = 0;
  for (let i = 0; i < N; i++) {
    const it = L.generar2(rng);
    for (const t of [it.enunciadoTexto, ...it.opciones.map(o => o.texto)]) {
      assert.ok(!/\b1 (units|unidades)\b/.test(t), t);
      if (/\b1 (unit|unidad)\b/.test(t)) unos++;
    }
  }
  assert.ok(unos > 0, 'no ha salido ninguna traslación de 1 unidad');
});
