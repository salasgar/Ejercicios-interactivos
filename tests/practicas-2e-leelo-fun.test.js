// Práctica de 2.º «Léelo en inglés» (funciones) (ficha 71 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con segundos caminos independientes (un analizador de las lecturas en inglés, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-fun/reserva.js';
import * as L from '../practicas/2e-leelo-fun/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-fun/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);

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
const signo = m => (m ? -1 : 1);
const enteroNota = s => Number(s.replace('−', '-'));
const coefNota = s => (s === '' ? 1 : s === '−' ? -1 : enteroNota(s));
const coefLee = (menos, w) => signo(menos) * (w ? palabraANum(w) : 1);

/** Tupla de la notación (lo escrito). */
function deNotacion(forma, t) {
  let m;
  if (forma === 'funcion' && (m = /^f\(x\) = (−?\d*)x ([+−]) (\d+)$/.exec(t))) return [coefNota(m[1]), (m[2] === '−' ? -1 : 1) * enteroNota(m[3])];
  if (forma === 'recta' && (m = /^y = (−?\d*)x ([+−]) (\d+)$/.exec(t))) return [coefNota(m[1]), (m[2] === '−' ? -1 : 1) * enteroNota(m[3])];
  if (forma === 'punto' && (m = /^\((−?\d+), (−?\d+)\)$/.exec(t))) return [enteroNota(m[1]), enteroNota(m[2])];
  if (forma === 'parabola' && (m = /^y = (\d*)x² ([+−]) (\d*)x ([+−]) (\d+)$/.exec(t))) {
    return [coefNota(m[1]), (m[2] === '−' ? -1 : 1) * coefNota(m[3]), (m[4] === '−' ? -1 : 1) * enteroNota(m[5])];
  }
  return null;
}
/** Tupla de la lectura (lo dicho). */
function deLectura(forma, t) {
  let m;
  if (forma === 'funcion' && (m = /^f of x equals (minus )?(?:([a-z-]+) )?x (plus|minus) ([a-z-]+)$/.exec(t))) return [coefLee(m[1], m[2]), (m[3] === 'minus' ? -1 : 1) * palabraANum(m[4])];
  if (forma === 'recta' && (m = /^y equals (minus )?(?:([a-z-]+) )?x (plus|minus) ([a-z-]+)$/.exec(t))) return [coefLee(m[1], m[2]), (m[3] === 'minus' ? -1 : 1) * palabraANum(m[4])];
  if (forma === 'punto' && (m = /^the point with coordinates (minus )?([a-z-]+), (minus )?([a-z-]+)$/.exec(t))) return [signo(m[1]) * palabraANum(m[2]), signo(m[3]) * palabraANum(m[4])];
  if (forma === 'parabola' && (m = /^y equals (?:([a-z-]+) )?x squared (plus|minus) (?:([a-z-]+) )?x (plus|minus) ([a-z-]+)$/.exec(t))) {
    return [m[1] ? palabraANum(m[1]) : 1, (m[2] === 'minus' ? -1 : 1) * (m[3] ? palabraANum(m[3]) : 1), (m[4] === 'minus' ? -1 : 1) * palabraANum(m[5])];
  }
  return null;
}
const igual = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);
const COTAS = { funcion: [9, 45], recta: [9, 20], punto: [10, 10], parabola: [4, 8, 15] };

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otra cosa y tienen error con nombre', () => {
  const errores = new Set();
  const posiciones = [0, 0, 0, 0];
  const formas = new Set();
  for (const it of generarN(L.generar2, 22)) {
    formas.add(`${it.forma}-${it.sentido}`);
    const vista = it.sentido === 'lee' ? deNotacion(it.forma, it.notacion.replace(/<[^>]+>/g, '')) : deLectura(it.forma, it.notacion.replace(/<[^>]+>/g, ''));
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
    // cotas creíbles (coeficientes pequeños, coordenadas de −10 a 10, parábola con a ≤ 4)
    for (const o of it.opciones) o.tupla.forEach((v, i) => assert.ok(v !== 0 && Math.abs(v) <= COTAS[it.forma][i], `${o.texto}`));
    if (it.forma === 'parabola') for (const o of it.opciones) assert.ok(o.tupla[0] > 0, o.texto);
    assert.deepEqual(L.COTAS, COTAS);
  }
  assert.equal(formas.size, 8);
  for (const e of ['teen-ty', 'operador-cambiado', 'valores-cambiados', 'cifras-cambiadas', 'signo-cambiado', 'otro-numero']) assert.ok(errores.has(e), e);
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
});

test('ej. 2: el inglés es el mismo en todas las opciones (minus, plus, equals, squared; cifras con guion)', () => {
  for (const it of generarN(L.generar2, 23, 1000)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) assert.ok(!/[−+=²\d]/.test(o.texto) && !/twenty one|thirty two|\bnegative\b|to the power|square of|\bsquare\b(?!d)/.test(o.texto), o.texto);
    if (it.forma === 'parabola') for (const o of it.opciones) assert.ok(/ x squared /.test(o.texto), o.texto);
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
    // el enunciado es el término (o su significado) de la buena
    assert.ok(it.notacion.includes(it.sentido === 'en_es' ? buena.en : buena.es));
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4, 'dos opciones con el mismo texto');
    for (const o of it.opciones) if (!o.correcta) { assert.ok(nombreError(o.error)); errores.add(o.error); }
  }
  assert.ok(errores.has('vocabulario-confundido'));
});

test('ej. 1: no hay dos términos con el mismo significado y familias distintas (serían dos buenas)', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  pendiente: /^Find the slope of the line y =/, pendiente_puntos: /^Find the slope of the line through/,
  ecuacion_puntos: /^Write the equation of the line through/, ecuacion_datos: /^Write the equation of the line with slope/,
  ordenada: /^Read the y-intercept/, corte_x: /^Find the coordinates of the point where/, creciente: /is increasing\.$/, decreciente: /is decreasing\.$/,
  maximo: /^Find the maximum/, vertice: /^Find the vertex/, representa: /^Plot the point/, dibuja: /^Draw the graph/,
  tabla: /^Complete the table/, valor: /^Find f\(/, comprueba: /^Check whether/,
};
const DETECTOR_ES = {
  pendiente: /^Halla la pendiente de la recta y =/, pendiente_puntos: /^Halla la pendiente de la recta que pasa/,
  ecuacion_puntos: /^Escribe la ecuación de la recta que pasa/, ecuacion_datos: /^Escribe la ecuación de la recta con pendiente/,
  ordenada: /^Lee en la gráfica la ordenada/, corte_x: /^Halla las coordenadas del punto/, creciente: /es creciente\.$/, decreciente: /es decreciente\.$/,
  maximo: /^Halla el máximo/, vertice: /^Halla el vértice/, representa: /^Representa el punto/, dibuja: /^Dibuja la gráfica/,
  tabla: /^Completa la tabla/, valor: /^Calcula el valor/, comprueba: /^Comprueba si/,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));

test('ej. 3: solo la acción que dice la consigna la traduce; las otras tres son otras tareas', () => {
  const vistas = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = it.notacion.replace(/<[^>]+>/g, '');
    assert.deepEqual(quien(DETECTOR, ingles), [it.consigna], ingles);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    for (const o of it.opciones) {
      assert.deepEqual(quien(DETECTOR_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
    }
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    // ni dos consignas de la misma familia (pendiente/pendiente_puntos, creciente/decreciente…) en un ítem
    assert.equal(new Set(it.opciones.map(o => L.CONSIGNAS.find(c => c.id === o.id).fam)).size, 4);
    vistas.add(it.consigna);
    // cotas de realismo de los datos
    const { r, p1, p2, par, f, x0 } = it.d;
    assert.ok(Math.abs(r[0]) <= 5 && Math.abs(r[1]) <= 10 && r[0] !== 0 && r[1] !== 0 && Math.abs(r[0]) !== Math.abs(r[1]));
    for (const v of [...p1, ...p2]) assert.ok(v !== 0 && Math.abs(v) <= 8);
    assert.notEqual(p1[0], p2[0]);
    assert.ok(par[0] === 1 && Math.abs(par[1]) <= 8 && Math.abs(par[2]) <= 10 && par[1] !== 0 && par[2] !== 0);
    assert.ok(Math.abs(f[0]) <= 5 && Math.abs(f[1]) <= 10 && Math.abs(x0) <= 5 && x0 !== 0);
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
    assert.equal(correcta(it)[0].texto, f.ok);
    assert.ok(!f.no.includes(f.ok));
    assert.equal(f.no.length, 3);
    for (const o of it.opciones) if (!o.correcta) { assert.ok(f.no.includes(o.texto)); assert.ok(nombreError(o.error)); }
    for (const o of it.opciones) assert.ok(L.glosaDe(o.texto) || o.texto, o.texto);
    assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
    // los dos números del ítem no coinciden (pendiente y ordenada de la recta): «el número 3» no puede ser las dos cosas
    assert.notEqual(Math.abs(it.d.r[0]), Math.abs(it.d.r[1]));
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
});

test('ej. 4: sinónimos y pares válidos nunca son buena y distractor (revisión por frase)', () => {
  // «slope» y «gradient» son la misma palabra en inglés; «intercept» y «y-intercept» también; «vertex» y «maximum» pueden ser la misma cosa
  const par = (a, b) => [[a, b], [b, a]];
  const sinonimos = [...par('slope', 'gradient'), ...par('intercept', 'y-intercept'), ...par('vertex', 'maximum'), ...par('vertex', 'minimum'), ...par('horizontal', 'constant'), ...par('line', 'graph')];
  for (const f of L.frasesDe()) for (const [a, b] of sinonimos) {
    if (f.ok === a) assert.ok(!f.no.includes(b), `${f.id}: «${b}» es sinónimo de la buena «${a}»`);
  }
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
      for (const it of generarN(g, 60 + ej, 600)) {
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

test('el signo menos es «−» y no hay «-» delante de un número en lo que se ve', () => {
  for (const it of generarN(L.generar2, 70, 600)) {
    for (const o of it.opciones) assert.ok(!/(^|[ (=,])-\d|-x|-y/.test(o.texto), o.texto);
  }
  for (const it of generarN(L.generar3, 71, 600)) {
    for (const o of it.opciones) assert.ok(!/(^|[ (=,])-\d|-x|-y/.test(o.texto), o.texto);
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

// Tarea 80 (revisión del tema FUN): en «Completa», «In y = x − 10, the number 1 is the ___» no vale (el 1 no se ve en la
// expresión); el número del que se habla está escrito en la recta.
test('tarea 80: en «Completa», el número de la pendiente o de la ordenada se ve en la expresión', () => {
  const rng = crearRng(8044);
  let vistos = 0;
  for (let i = 0; i < 6000; i++) {
    const it = L.generar4(rng, { idioma: 'es' });
    const m = /In (y = [^,]*), the number (\S+) is/.exec(it.textoFrase);
    if (!m) continue;
    vistos++;
    const recta = m[1].replace(/\s/g, ''), numero = m[2];
    assert.ok(recta.includes(numero.replace(/^−/, '')), it.textoFrase);
    assert.notEqual(Math.abs(it.d.r[0]), 1, it.textoFrase);
  }
  assert.ok(vistos > 100);
});
