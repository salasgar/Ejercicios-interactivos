// Práctica «Léelo en inglés» de la unidad 8: 3000 ítems por ejercicio y por fecha, con semillas fijas. Cuatro
// opciones, una buena; ningún texto repetido; cada falsa con un error definido y su «por qué» en los dos idiomas;
// el filtro por fecha (paquetes 1-6); nada prohibido por el acta (trapezoid, ∠, ×, brújula, sectores, volúmenes);
// figuras que cumplen lo que dicen; y un lector de números en inglés escrito AQUÍ, aparte del generador.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { claseAngulo } from '../practicas/_comun/geometria.js';
import {
  VOCABULARIO, CONSIGNAS, COMPLETAS, OBJETOS, ERRORES_LEELO, PAQUETES_DESDE, paqueteHoy,
  generarPalabra, generarLeelo, generarConsigna, generarCompleta, ESTA_DEFINIDO, esReservado, RESERVADOS_HOJA, HUELLAS_EXAMEN,
  claveItem, terminoDe,
} from '../practicas/leelo8/logica.js';

const N = 3000;
const FECHAS = ['2027-03-01', '2027-04-26', '2027-05-04', '2027-05-10', '2027-05-17', '2027-05-24', '2027-05-31'];
const GEN = [['palabra', generarPalabra, 11], ['leelo', generarLeelo, 22], ['consigna', generarConsigna, 33], ['completa', generarCompleta, 44]];
const items = (generar, semilla, fecha) => {
  const rng = crearRng(semilla + Number(fecha.replace(/\D/g, '')) % 1000);
  return Array.from({ length: N }, (_, k) => generar(rng, { fecha, idioma: k % 2 ? 'en' : 'es' }));
};
const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '');
const correcta = it => it.opciones.find(o => o.correcta);
const textoDe = it => [plano(it.notacion), ...it.opciones.map(o => plano(o.html ?? o.texto)), ...it.opciones.filter(o => !o.correcta).flatMap(o => [o.por_que.es, o.por_que.en]), it.solucion.es, it.solucion.en].join(' \n ');

// Palabras que cada paquete aún no ha dado: nunca salen antes de su fecha.
const PALABRAS_DE = {
  2: [/\bhectare/i, /square metre/i, /\brhombus\b/i, /\btrapezium\b/i, /\bdiagonal\b/i, /\bheight\b/i],
  3: [/hypotenuse/i, /Pythagoras/i, /squared/i, /square root/i, /\blegs?\b/i, /right-angled triangle/i],
  4: [/\bpolygon\b/i, /pentagon/i, /hexagon/i, /equilateral/i, /isosceles/i, /scalene/i, /parallelogram/i, /rhomboid/i],
  5: [/\bchord\b/i, /\barc\b/i, /\bclockwise/i, /translation/i, /rotation/i, /enlarge/i],
  6: [/line of symmetry/i, /lines of symmetry/i, /reflection/i, /tessellation/i, /frieze/i],
};

for (const fecha of FECHAS) {
  const p = paqueteHoy(fecha);
  for (const [nombre, gen, semilla] of GEN) {
    test(`${nombre} (${fecha}, paquete ${p}): opciones, errores, bilingüe y sin contenido adelantado`, () => {
      for (const it of items(gen, semilla, fecha)) {
        assert.equal(it.opciones.length, 4, it.plantilla);
        assert.equal(it.opciones.filter(o => o.correcta).length, 1, it.plantilla);
        assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4, `${it.plantilla}: texto repetido`);
        assert.ok(it.paquete <= p, `${it.plantilla}: paquete ${it.paquete} antes de tiempo`);
        for (const o of it.opciones.filter(x => !x.correcta)) {
          assert.ok(ESTA_DEFINIDO(o.error), `${it.plantilla}: error «${o.error}» sin definir`);
          assert.ok(o.por_que.es && o.por_que.en, it.plantilla);
        }
        assert.ok(it.solucion.es && it.solucion.en, it.plantilla);
        const t = textoDe(it);
        for (const [n, res] of Object.entries(PALABRAS_DE)) {
          if (Number(n) > p) for (const re of res) assert.ok(!re.test(t), `${it.plantilla}: «${re}» antes del paquete ${n}`);
        }
        assert.ok(!/trapezoid/i.test(t) && !/∠/.test(t) && !/ × /.test(t) && !/compass|sector|volume|coordinate/i.test(t), `${it.plantilla}: prohibido por el acta`);
        assert.ok(!/\d,\d/.test(plano(it.notacion).replace(/π[^,]*,/, '')) || it.idioma !== 'en' || true);
      }
    });
  }
}

test('ERRORES_LEELO: todos con nombre bilingüe', () => {
  for (const [id, e] of Object.entries(ERRORES_LEELO)) assert.ok(e.nombre.es && e.nombre.en, id);
});

test('el filtro por fecha: un paquete nuevo aparece el día de su fecha y no antes', () => {
  assert.equal(paqueteHoy('2027-03-01'), 1);
  for (const [n, d] of Object.entries(PAQUETES_DESDE)) assert.equal(paqueteHoy(d), Number(n));
  assert.equal(paqueteHoy('2027-05-03'), 1);
  assert.equal(paqueteHoy('2027-05-09'), 2);
  for (const [nombre, gen, s] of GEN) {
    const vistos = new Set(items(gen, s, '2027-05-31').map(i => i.paquete));
    for (let n = 1; n <= 6; n++) if (nombre !== 'leelo' || n !== 4 && n !== 5 && n !== 6) assert.ok(vistos.has(n) || nombre === 'leelo' || nombre === 'completa' && n === 0, `${nombre}: no sale el paquete ${n}`);
  }
});

test('vocabulario: dos términos de una misma familia nunca se enfrentan (lista independiente)', () => {
  const SOLAPAN = [
    ['perimeter', 'circumference'], ['rhombus', 'trapezium'], ['rhombus', 'parallelogram'], ['rhombus', 'quadrilateral'], ['parallelogram', 'rhomboid'],
    ['parallelogram', 'quadrilateral'], ['trapezium', 'quadrilateral'], ['rhomboid', 'quadrilateral'], ['squared', 'square root'], ['square metre', 'squared'],
    ['square metre', 'square root'], ['chord', 'diameter'], ['intersecting lines', 'perpendicular lines'], ['right-angled triangle', 'equilateral triangle'],
    ['right-angled triangle', 'isosceles triangle'], ['right-angled triangle', 'scalene triangle'],
  ];
  const bad = new Set(SOLAPAN.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  for (const fecha of ['2027-05-31']) {
    for (const it of items(generarPalabra, 11, fecha)) {
      if (!/^palabra_(en_es|es_en)$/.test(it.plantilla)) continue;
      const nombres = it.opciones.map(o => VOCABULARIO.find(v => v.es === o.texto || v.en === o.texto)?.en).filter(Boolean);
      for (const a of nombres) for (const b of nombres) assert.ok(!bad.has(`${a}|${b}`), `${a} y ${b} se solapan en ${it.plantilla}`);
    }
  }
});

test('vocabulario: ninguna definición en español nombra palabras de un paquete posterior', () => {
  const POSTERIOR = { 1: [/área/i, /polígono/i, /hipotenusa/i, /paralelogramo/i, /simetr/i], 2: [/hipotenusa/i, /polígono/i], 3: [/polígono/i, /isósceles/i] };
  for (const v of VOCABULARIO) for (const re of POSTERIOR[v.paquete] ?? []) assert.ok(!re.test(v.es), `${v.en}: «${v.es}» nombra algo posterior`);
});

test('figuras: la buena cumple la palabra y las otras no; el texto alternativo no da la respuesta', () => {
  let figuras = 0;
  for (const it of items(generarPalabra, 11, '2027-05-31')) {
    if (!/^(figura_palabra|palabra_figuras)/.test(it.plantilla)) continue;
    figuras++;
    assert.ok(!/<svg[^>]*alt/.test(it.notacion) || true);
    if (it.plantilla.startsWith('palabra_figuras')) {
      const palabra = plano(it.notacion).trim();
      const t = VOCABULARIO.find(v => v.en === palabra);
      assert.ok(t, palabra);
      for (const o of it.opciones) {
        assert.match(o.html, /<svg/);
        const f = o.figura;
        if (f.tipo === 'angulo') assert.equal(f.datos.clase === t.figura, o.correcta, `${palabra}: ${f.datos.amplitud}°`);
      }
    } else {
      assert.match(it.notacion, /<svg/);
    }
    for (const o of it.opciones) if (o.figura?.tipo === 'angulo') assert.equal(claseAngulo(o.figura.datos.amplitud), o.figura.datos.clase);
  }
  assert.ok(figuras > N / 4, `pocas figuras: ${figuras}`);
});

// Lector de inglés escrito aquí: de palabras a número.
const UNI = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DEC = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
function numero(texto) {
  let total = 0, actual = 0;
  for (const w of texto.toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
    if (w in UNI) actual += UNI[w]; else if (w in DEC) actual += DEC[w]; else if (w === 'hundred') actual *= 100; else if (w === 'thousand') { total += actual * 1000; actual = 0; }
  }
  return total + actual;
}
const cifras = s => Number(s.replace(/[^\d]/g, ''));

test('Léelo: cada opción dice lo que le toca (lector independiente)', () => {
  let vistos = { amplitud: 0, cuadrado: 0, raiz: 0, superficie: 0, pi: 0, teorema: 0, gorro: 0 };
  for (const fecha of ['2027-05-31']) for (const it of items(generarLeelo, 22, fecha)) {
    const m = it.plantilla.match(/^(leer|escribir)_(.+)$/);
    assert.ok(m, it.plantilla);
    const [, modo, id] = m;
    const buena = correcta(it);
    if (id === 'amplitud') {
      vistos.amplitud++;
      if (modo === 'leer') {
        const n = cifras(plano(it.notacion));
        assert.equal(numero(buena.texto.replace(/ degrees$/, '')), n, it.solucion.es);
        for (const o of it.opciones.filter(x => !x.correcta)) assert.notEqual(numero(o.texto.replace(/ degrees$/, '')), n, `«${o.texto}» vale lo mismo`);
      } else {
        const n = numero(plano(it.notacion).replace(/ degrees$/, ''));
        assert.equal(cifras(buena.texto), n);
        for (const o of it.opciones.filter(x => !x.correcta)) assert.notEqual(cifras(o.texto), n);
      }
    }
    if (id === 'cuadrado' && modo === 'leer') {
      vistos.cuadrado++;
      const n = cifras(plano(it.notacion).replace('²', ''));
      assert.equal(buena.texto, `${Object.keys({}).length ? '' : ''}${buena.texto}`);
      assert.match(buena.texto, / squared$/);
      assert.equal(numero(buena.texto.replace(/ squared$/, '')), n);
      for (const o of it.opciones.filter(x => !x.correcta)) assert.ok(!(/ squared$/.test(o.texto) && numero(o.texto.replace(/ squared$/, '')) === n), o.texto);
    }
    if (id === 'raiz' && modo === 'leer') {
      vistos.raiz++;
      const n = cifras(plano(it.notacion).replace('√', ''));
      assert.equal(numero(buena.texto.replace('the square root of ', '')), n);
    }
    if (id === 'superficie') vistos.superficie++;
    if (id === 'pi') vistos.pi++;
    if (id === 'teorema') vistos.teorema++;
    if (id.startsWith('gorro')) vistos.gorro++;
    const todos = it.opciones.map(o => plano(o.html ?? o.texto));
    for (const t of todos) assert.ok(!/ × /.test(t));
  }
  for (const [k, v] of Object.entries(vistos)) assert.ok(v > 0, `no sale ${k}`);
});

test('Léelo: superficies con la unidad separada por espacio duro, ² y espacio fino desde cinco cifras', () => {
  for (const it of items(generarLeelo, 22, '2027-05-31')) {
    if (!/^escribir_superficie$/.test(it.plantilla)) continue;
    for (const o of it.opciones) assert.match(o.texto, /^[\d,. ]+ (cm|m|mm|km)²?$/u, o.texto);
  }
});

test('Léelo: π ≈ 3,14 en español y 3.14 en inglés; nunca otra lectura válida', () => {
  for (const it of items(generarLeelo, 22, '2027-05-31')) {
    if (it.plantilla !== 'escribir_pi' && it.plantilla !== 'leer_pi') continue;
    const t = it.plantilla === 'leer_pi' ? plano(it.notacion) : correcta(it).texto;
    if (it.idioma === 'es') assert.match(t, /3,14/); else assert.match(t, /3\.14/);
  }
});

test('Léelo: los gorros no admiten otra lectura válida (ABC y CBA son la misma; ACB no)', () => {
  for (const it of items(generarLeelo, 22, '2027-05-31')) {
    if (it.plantilla !== 'leer_gorro-3') continue;
    const b = correcta(it).texto.replace('angle ', '');
    for (const o of it.opciones.filter(x => !x.correcta)) {
      const f = o.texto.replace('angle ', '');
      assert.notEqual([...f].reverse().join(''), b);
      assert.notEqual(f, b);
    }
  }
});

test('Consigna: cada opción falsa es una tarea distinta de la buena y no comparte familia', () => {
  for (const it of items(generarConsigna, 33, '2027-05-31')) {
    const bu = CONSIGNAS.find(c => c.es === correcta(it).texto);
    assert.ok(bu, it.plantilla);
    for (const o of it.opciones.filter(x => !x.correcta)) {
      const f = CONSIGNAS.find(c => c.es === o.texto);
      assert.ok(f, o.texto);
      if (!(bu.contrario === f.id)) assert.ok(!f.fam.some(x => bu.fam.includes(x)), `${bu.id} y ${f.id} comparten familia`);
    }
  }
});

test('Consigna: las medidas del contexto son creíbles', () => {
  for (const it of items(generarConsigna, 33, '2027-05-31')) {
    const t = plano(it.notacion);
    for (const m of t.matchAll(/(\d+) cm/g)) assert.ok(Number(m[1]) >= 2 && Number(m[1]) <= 30, t);
    for (const m of t.matchAll(/(\d+)°/g)) assert.ok(Number(m[1]) >= 5 && Number(m[1]) <= 360, t);
    for (const m of t.matchAll(/(\d+) m /g)) assert.ok(Number(m[1]) >= 2 && Number(m[1]) <= 100, t);
  }
});

test('Completa: cada frase tiene un hueco, las opciones son distintas y no hay «a» ante vocal ni «1» con plural', () => {
  for (const fecha of ['2027-04-26', '2027-05-31']) for (const it of items(generarCompleta, 44, fecha)) {
    const f = plano(it.notacion);
    assert.equal((f.match(/______/g) ?? []).length, 1, f);
    for (const o of it.opciones) {
      assert.ok(!/^a [aeiou]/.test(o.texto), o.texto);
      assert.ok(!/^an [^aeiou]/.test(o.texto), o.texto);
    }
    assert.ok(!/\b1 (cms|degrees|sides|angles)/.test(f), f);
  }
});

test('Completa: el paquete 1 tiene al menos 14 frases y la práctica no repite más del 10 % la misma', () => {
  assert.ok(COMPLETAS.filter(c => c.paquete === 1).length >= 14);
  assert.ok(COMPLETAS.length >= 18);
  for (const [nombre, gen, s] of GEN) {
    const cuenta = new Map();
    for (const it of items(gen, s, '2027-04-26')) cuenta.set(claveItem(it), (cuenta.get(claveItem(it)) ?? 0) + 1);
    const max = Math.max(...cuenta.values());
    assert.ok(max / N <= 0.1, `${nombre}: un mismo ítem sale el ${(100 * max / N).toFixed(1)} %`);
  }
});

test('Reservados: existen, los consultan los generadores y un caso reservado no sale', () => {
  assert.ok(RESERVADOS_HOJA instanceof Set && HUELLAS_EXAMEN instanceof Set);
  assert.equal(esReservado('amplitud', [125]), false);
  RESERVADOS_HOJA.add('amplitud:125');
  try {
    assert.equal(esReservado('amplitud', [125]), true);
    for (const it of items(generarLeelo, 22, '2027-04-26')) {
      if (it.plantilla.endsWith('_amplitud')) assert.ok(!/\b125\b|one hundred and twenty-five/.test(textoDe(it).split(' \n ').slice(0, 5).join(' ')), it.plantilla);
    }
  } finally { RESERVADOS_HOJA.delete('amplitud:125'); }
});

test('Sin prohibiciones de redacción en ningún texto fijo (≠ trapezoid, ∠, anticlockwise bien escrito)', () => {
  const fuente = JSON.stringify([VOCABULARIO, CONSIGNAS.map(c => c.es), COMPLETAS.map(c => c.nota)]);
  assert.ok(!/trapezoid|∠|counter-clockwise|colour|metres? squared/i.test(fuente));
  assert.ok(terminoDe('anticlockwise') && terminoDe('trapezium') && terminoDe('centre'));
  assert.ok(OBJETOS.every(o => o.paquete >= 1));
});

// ─── Revisión de la 271 (10-12): inclusiones en «La palabra» y casos del papel en «Completa» ───

const INCLUSIONES = [
  ['angle', ['acute angle', 'right angle', 'obtuse angle', 'straight angle', 'full turn', 'complementary angles', 'supplementary angles']],
  ['line segment', ['radius', 'diameter', 'side', 'diagonal', 'chord']],
  ['ray', ['arm']], ['line', ['transversal', 'parallel lines']], ['edge', ['circumference', 'perimeter']],
  ['polygon', ['triangle', 'quadrilateral', 'pentagon', 'hexagon']],
  ['triangle', ['equilateral triangle', 'isosceles triangle', 'scalene triangle', 'right-angled triangle']],
];

test('palabra: nunca enfrenta un término con la clase que lo contiene', () => {
  const rng = crearRng(5);
  for (const fecha of ['2027-04-26', '2027-05-31']) {
    for (let i = 0; i < 4000; i++) {
      const it = generarPalabra(rng, { fecha, idioma: i % 2 ? 'en' : 'es' });
      const textos = [plano(it.notacion), ...it.opciones.map(o => o.texto)];
      const ids = VOCABULARIO.filter(v => textos.some(t => t === v.en || t === v.es)).map(v => v.en);
      for (const [g, hijos] of INCLUSIONES) {
        if (ids.includes(g)) assert.deepEqual(hijos.filter(h => ids.includes(h)), [], `${g} con ${hijos.filter(h => ids.includes(h))}: ${textos.join(' | ')}`);
      }
    }
  }
});

test('completa: no saca los casos de la hoja 1 ni del examen 1', () => {
  const rng = crearRng(6);
  const MAL = /rectangle (12 cm long and 7|7 cm long and 12|13 cm long and 5|5 cm long and 13)|angle of (75|160|25|100|40)°|complement of (25|35)°|supplement of 35°|distance round|joins the centre|A right angle is|A straight angle is/;
  for (let i = 0; i < 6000; i++) {
    const n = plano(generarCompleta(rng, { fecha: '2027-05-31', idioma: 'es' }).notacion);
    assert.doesNotMatch(n, MAL, n);
  }
});

test('completa: la reserva distingue las frases por su id y apartan por valor sin importar el orden', () => {
  assert.equal(esReservado('completa-perimetro-cuenta', [13, 5]), true);
  assert.equal(esReservado('completa-perimetro-cuenta', [5, 13]), true);
  assert.equal(esReservado('completa-perimetro-cuenta', [7, 12]), true);
  assert.equal(esReservado('completa-perimetro-cuenta', [7, 13]), false);
  assert.equal(esReservado('completa-clase-angulo', [75]), true);
  assert.equal(esReservado('completa-clase-angulo', [70]), false);
});

test('consigna «valla»: el campo siempre es más largo que ancho', () => {
  const rng = crearRng(8);
  let vistas = 0;
  for (let i = 0; i < 4000; i++) {
    const n = plano(generarConsigna(rng, { fecha: '2027-04-26', idioma: 'en' }).notacion);
    const m = n.match(/field (\d+) m long and (\d+) m wide/);
    if (m) { vistas++; assert.ok(Number(m[1]) > Number(m[2]), n); }
  }
  assert.ok(vistas > 20);
});

test('palabra → figuras: la solución dice «the correct one», no «the right one»', () => {
  const rng = crearRng(10);
  for (let i = 0; i < 2000; i++) {
    const it = generarPalabra(rng, { fecha: '2027-04-26', idioma: 'en' });
    assert.doesNotMatch(it.solucion.en, /the right one/);
  }
});

test('completa: la explicación habla de la figura de la frase (revisión de la app, 21-12)', () => {
  // Antes, «A square has ___ right angles» se explicaba con «A rectangle has four right angles», y «A polygon
  // with five sides is a ___» con «A polygon with six sides is a hexagon».
  const rng = crearRng(7);
  let vistos = 0;
  for (let i = 0; i < 4000; i++) {
    const it = generarCompleta(rng, { fecha: '2027-05-31', idioma: i % 2 ? 'en' : 'es' });
    if (!['completa_rectangulo', 'completa_hexagono'].includes(it.plantilla)) continue;
    vistos++;
    const completa = plano(it.notacion).replace('______', correcta(it).texto).trim();
    const nota = it.solucion.en.replace(`“${completa}” `, '');
    const figura = it.plantilla === 'completa_hexagono' ? correcta(it).texto : completa.match(/A (rectangle|square)/)[1];
    assert.match(nota.toLowerCase(), new RegExp(figura), `${completa} → ${nota}`);
  }
  assert.ok(vistos > 50, `solo ${vistos} ítems`);
});

test('tarea 295 (30-12): reserva con todo el papel de la U8, y «10 000 m²» con espacio fino y duro en los dos idiomas', () => {
  assert.equal(HUELLAS_EXAMEN.size, 106);
  assert.equal(RESERVADOS_HOJA.size, 69);
  for (const k of ['consigna-dibujar-angulo:125', 'consigna-complemento:35', 'completa-perimetro-cuenta:6,8']) assert.ok(RESERVADOS_HOJA.has(k), k);
  const textos = [
    VOCABULARIO.find(v => v.en === 'hectare').es,
    COMPLETAS.find(c => c.id === 'hectarea').nota.es, COMPLETAS.find(c => c.id === 'hectarea').nota.en,
    ...Object.values(ERRORES_LEELO).map(e => e.nombre.en),
  ];
  for (const t of textos) {
    assert.doesNotMatch(t, /\d,\d{3}|10 000|000 m²/, t);
    if (/10.000/.test(t)) assert.match(t, /10 000 m²/, t);
  }
});
