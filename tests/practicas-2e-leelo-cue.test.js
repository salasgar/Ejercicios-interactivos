// Práctica de 2.º «Léelo en inglés» (cuerpos geométricos) (ficha 73 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con caminos independientes (un analizador de las lecturas en inglés, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-cue/reserva.js';
import * as L from '../practicas/2e-leelo-cue/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-cue/textos.js';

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
const bajo = w => w.split('-').reduce((s, p) => s + (p in UN ? UN[p] : p in DE ? DE[p] : NaN), 0);
/** «five hundred and ten» → 510; «twenty-one» → 21. */
function numero(t) {
  const m = /^(?:([a-z]+) hundred(?: and )?)?([a-z-]*)$/.exec(t);
  if (!m) return NaN;
  return (m[1] ? UN[m[1]] * 100 : 0) + (m[2] ? bajo(m[2]) : 0);
}
const UNI_EN = { 'square centimetres': 'cm²', 'cubic centimetres': 'cm³', 'square metres': 'm²', 'cubic metres': 'm³', 'cubic decimetres': 'dm³', litres: 'L', millilitres: 'mL' };
/** Lectura de una medida → texto escrito (con coma o punto según el idioma). */
function medidaDeLectura(t, idioma) {
  const m = /^([a-z -]+?) (square centimetres|cubic centimetres|square metres|cubic metres|cubic decimetres|litres|millilitres)$/.exec(t);
  if (!m) return null;
  const partes = m[1].split(' point ');
  if (partes.length > 2) return null;
  const ent = numero(partes[0]);
  if (Number.isNaN(ent)) return null;
  let v = String(ent);
  if (partes.length === 2) { const d = numero(partes[1]); if (!(d >= 1 && d <= 9)) return null; v += (idioma === 'en' ? '.' : ',') + d; }
  return `${v} ${UNI_EN[m[2]]}`;
}
/** Lectura de una fórmula → notación. */
const SUP = { squared: '²', cubed: '³' };
const FRAC = { 'four thirds': '4/3', 'three quarters': '3/4', 'one third': '1/3', 'one half': '1/2' };
function formulaDeLectura(t) {
  let s = t.replace(/ equals /, ' = ');
  for (const [k, v] of Object.entries(FRAC)) s = s.replaceAll(k, v);
  const out = [];
  for (const w of s.split(' ')) {
    if (w in SUP) out[out.length - 1] += SUP[w];
    else if (w === 'times') out.push('·');
    else if (w === 'plus') out.push('+');
    else if (w === 'over') out.push('/');
    else if (w === 'pi') out.push('π');
    else if (w in UN) out.push(String(UN[w]));
    else if (w in DE || /^[a-z]+-[a-z]+$/.test(w)) out.push(String(bajo(w)));
    else out.push(w);
  }
  // un número seguido de una letra se escribe junto («3a»); «times» y las barras, sin espacios
  return out.join(' ').replace(/(\d) ([a-zA-Z])/g, '$1$2').replace(/ ?([·/]) ?/g, '$1').replace(/ /g, '');
}
const sinEspacios = t => t.replace(/ /g, '');

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otra cosa y tienen error con nombre', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  const plantillas = new Set();
  for (const idioma of ['es', 'en']) for (const it of generarN(L.generar2, idioma === 'es' ? 22 : 222, N, { idioma })) {
    plantillas.add(it.plantilla);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const visto = sinHtml(it.notacion);
    const norm = o => (it.tipo === 'medida'
      ? (it.sentido === 'lee' ? o.texto : medidaDeLectura(o.texto, idioma))
      : (it.sentido === 'lee' ? sinEspacios(o.texto) : sinEspacios(formulaDeLectura(o.texto))));
    const propia = o => (it.tipo === 'medida'
      ? (it.sentido === 'lee' ? medidaDeLectura(o.texto, idioma) : o.texto)
      : (it.sentido === 'lee' ? sinEspacios(formulaDeLectura(o.texto)) : sinEspacios(o.texto)));
    // lo escrito de cada opción (se traduce si es una lectura)
    const escrito = o => (it.sentido === 'lee' ? (it.tipo === 'medida' ? medidaDeLectura(o.texto, idioma) : sinEspacios(formulaDeLectura(o.texto))) : (it.tipo === 'medida' ? o.texto : sinEspacios(o.texto)));
    const vistoEscrito = it.sentido === 'lee' ? (it.tipo === 'medida' ? visto : sinEspacios(visto)) : (it.tipo === 'medida' ? medidaDeLectura(visto, idioma) : sinEspacios(formulaDeLectura(visto)));
    assert.ok(vistoEscrito, visto);
    const todas = new Set();
    for (const o of it.opciones) {
      const e = escrito(o);
      assert.ok(e, `no se puede analizar: ${o.texto}`);
      todas.add(e);
      if (o.correcta) assert.equal(e, vistoEscrito, `la buena no coincide: ${o.texto}`);
      else {
        assert.notEqual(e, vistoEscrito, `la falsa dice lo mismo: ${o.texto}`);
        assert.ok(o.error && nombreError(o.error), o.error);
        errores.add(o.error);
      }
    }
    void norm; void propia;
    assert.equal(todas.size, 4, 'dos opciones dicen lo mismo');
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    posiciones[it.opciones.findIndex(o => o.correcta)]++;
    if (it.tipo === 'medida') {
      // cotas creíbles: de 2 a 999, o un decimal de 1,1 a 9,9; nunca una medida de cero
      for (const o of it.opciones) {
        const { q } = o.dato;
        if (q.dec) assert.ok(q.v >= 11 && q.v <= 99 && q.v % 10 !== 0, o.texto);
        else assert.ok(q.v >= 2 && q.v <= 999, o.texto);
      }
    }
  }
  assert.deepEqual([...plantillas].sort(), ['formula-escribe', 'formula-lee', 'medida-escribe', 'medida-lee']);
  for (const e of ['teen-ty', 'cifras-cambiadas', 'coma-decimal', 'unidad-cambiada', 'otro-numero', 'exponente-cambiado', 'formula-cambiada']) assert.ok(errores.has(e), e);
  assert.ok(posiciones.every(p => p > N * 2 * 0.2), posiciones.join());
});

test('ej. 2: una lectura usa «squared/cubed/point/times», nunca signos ni cifras; la coma sale según el idioma', () => {
  for (const it of generarN(L.generar2, 23, 1000)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) assert.ok(!/[−+=²³\d·]/.test(o.texto) && !/twenty one|\bto the power|square of/.test(o.texto), o.texto);
  }
  for (const it of generarN(L.generar2, 24, 800, { idioma: 'en' })) if (it.tipo === 'medida' && it.sentido === 'lee') assert.ok(!/,/.test(it.notacion), it.notacion);
  for (const it of generarN(L.generar2, 25, 800, { idioma: 'es' })) if (it.tipo === 'medida' && it.sentido === 'lee') assert.ok(!/\d\.\d/.test(it.notacion), it.notacion);
});

test('ej. 2: las fórmulas están bien escritas y ninguna falsa equivale a la buena', () => {
  for (const f of L.FORMULAS) {
    assert.equal(sinEspacios(formulaDeLectura(f.buena.lee)), sinEspacios(f.buena.nota), f.id);
    assert.equal(f.falsas.length, 4);
    const vistas = new Set([sinEspacios(f.buena.nota)]);
    for (const x of f.falsas) {
      assert.equal(sinEspacios(formulaDeLectura(x.lee)), sinEspacios(x.nota), `${f.id}: ${x.lee}`);
      assert.ok(!vistas.has(sinEspacios(x.nota)), `${f.id}: falsa repetida o igual a la buena: ${x.nota}`);
      vistas.add(sinEspacios(x.nota));
      assert.ok(nombreError(x.error));
    }
  }
});

test('ej. 2: las unidades parecidas no son la misma cantidad (nada de dm³ frente a L)', () => {
  const VALOR = { cm2: ['area', 1e-4], m2: ['area', 1], cm3: ['vol', 1e-6], dm3: ['vol', 1e-3], m3: ['vol', 1], L: ['vol', 1e-3], mL: ['vol', 1e-6] };
  for (const [u, def] of Object.entries(L.UNIDADES_MEDIDA)) for (const v of def.vecinas) {
    const [k1, f1] = VALOR[u], [k2, f2] = VALOR[v];
    assert.ok(k1 !== k2 || Math.abs(f1 - f2) > 1e-12, `${u} y ${v} son la misma cantidad`);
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
  assert.ok(errores.has('vocabulario-confundido'));
});

test('ej. 1: no hay dos términos con el mismo significado y familias distintas; todas las palabras de la destreza están', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
  const ids = new Set(L.VOCABULARIO.map(t => t.id));
  for (const w of ['face', 'edge', 'vertex', 'prism', 'pyramid', 'cylinder', 'cone', 'sphere', 'net', 'volume', 'capacity']) assert.ok(ids.has(w), w);
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  area_total_cubo: /^Work out the total surface area of a cube/, area_lateral_cilindro: /^Work out the lateral area of a cylinder/,
  volumen_prisma: /^Work out the volume of a prism/, capacidad_deposito: /^How many litres does a tank/, convierte: /^Change \d+ m³ into dm³\.$/,
  desarrollo: /^Draw the net of a cube/, cuenta: /^Count the faces/, pitagoras: /^Use Pythagoras’ theorem/, redondea: /^Round your answer/,
  hueco: /has a hole in it/, compara: /^Which of the two solids/,
};
const DETECTOR_ES = {
  area_total_cubo: /^Calcula el área total de un cubo/, area_lateral_cilindro: /^Calcula el área lateral de un cilindro/,
  volumen_prisma: /^Calcula el volumen de un prisma/, capacidad_deposito: /^¿Cuántos litros caben en un depósito/, convierte: /^Pasa \d+ m³ a dm³\.$/,
  desarrollo: /^Dibuja el desarrollo plano de un cubo/, cuenta: /^Cuenta las caras/, pitagoras: /^Usa el teorema de Pitágoras/, redondea: /^Redondea tu respuesta/,
  hueco: /se le ha hecho un hueco/, compara: /^¿Cuál de los dos cuerpos/,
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
    vistas.add(it.consigna);
    // cotas de realismo: aristas de 2 a 12 cm, radios de 2 a 10 cm, alturas de 3 a 20 cm, depósitos de 1 a 3 m, de 2 a 9 m³
    const { a, r, h, lm, wm, hm, m3 } = it.d;
    assert.ok(a >= 2 && a <= 12 && r >= 2 && r <= 10 && h >= 3 && h <= 20 && a !== h);
    for (const v of [lm, wm, hm]) assert.ok(v >= 1 && v <= 3);
    assert.ok(m3 >= 2 && m3 <= 9);
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
});

// --- Ej. 4 -------------------------------------------------------------------------------------------------------------------

test('ej. 4: cada frase tiene una buena y tres palabras distintas que no encajan; el hueco es uno; sin artículo que delate', () => {
  const frases = new Set();
  for (const it of generarN(L.generar4, 41)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    assert.equal((it.textoFrase.match(/___/g) ?? []).length, 1);
    assert.ok(!/\ban ___/.test(it.textoFrase), it.textoFrase);
    const f = L.frasesDe().find(x => x.id === it.frase);
    assert.equal(correcta(it)[0].texto, f.ok);
    assert.ok(!f.no.includes(f.ok));
    assert.equal(f.no.length, 3);
    for (const o of it.opciones) if (!o.correcta) { assert.ok(f.no.includes(o.texto)); assert.ok(nombreError(o.error)); }
    assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
});

test('ej. 4: «A ___» solo se usa con nombres que empiezan por consonante; sinónimos y pares válidos nunca son buena y distractor', () => {
  const vocal = /^[aeiou]/;
  for (const f of L.frasesDe()) {
    if (/\b[Aa] ___/.test(f.en())) for (const p of [f.ok, ...f.no]) assert.ok(!vocal.test(p), `${f.id}: «a ${p}» necesitaría «an»`);
  }
  const par = (a, b) => [[a, b], [b, a]];
  const sinonimos = [...par('volume', 'capacity'), ...par('litre', 'cubic decimetre'), ...par('face', 'base'), ...par('cube', 'prism'), ...par('cone', 'pyramid'), ...par('faces', 'bases')];
  for (const f of L.frasesDe()) for (const [a, b] of sinonimos) if (f.ok === a) assert.ok(!f.no.includes(b), `${f.id}: «${b}» puede valer como «${a}»`);
});

// --- Comunes ------------------------------------------------------------------------------------------------------------------

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 16, 0.08);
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
