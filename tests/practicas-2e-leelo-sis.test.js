// Práctica de 2.º «Léelo en inglés» (sistemas) (ficha 70 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con segundos caminos independientes (un analizador de las lecturas en inglés, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-sis/reserva.js';
import * as L from '../practicas/2e-leelo-sis/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-sis/textos.js';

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
  if (forma === 'ecuacion' && (m = /^(−?\d*)x ([+−]) (\d*)y = (−?\d+)$/.exec(t))) return [coefNota(m[1]), (m[2] === '−' ? -1 : 1) * coefNota(m[3]), enteroNota(m[4])];
  if (forma === 'recta' && (m = /^y = (−?\d*)x ([+−]) (\d+)$/.exec(t))) return [coefNota(m[1]), (m[2] === '−' ? -1 : 1) * enteroNota(m[3])];
  if (forma === 'solucion' && (m = /^x = (−?\d+), y = (−?\d+)$/.exec(t))) return [enteroNota(m[1]), enteroNota(m[2])];
  return null;
}
/** Tupla de la lectura (lo dicho). */
function deLectura(forma, t) {
  let m;
  if (forma === 'ecuacion' && (m = /^(minus )?(?:([a-z-]+) )?x (plus|minus) (?:([a-z-]+) )?y equals (minus )?([a-z-]+)$/.exec(t))) {
    return [coefLee(m[1], m[2]), (m[3] === 'minus' ? -1 : 1) * coefLee(false, m[4]), signo(m[5]) * palabraANum(m[6])];
  }
  if (forma === 'recta' && (m = /^y equals (minus )?(?:([a-z-]+) )?x (plus|minus) ([a-z-]+)$/.exec(t))) {
    return [coefLee(m[1], m[2]), (m[3] === 'minus' ? -1 : 1) * palabraANum(m[4])];
  }
  if (forma === 'solucion' && (m = /^x equals (minus )?([a-z-]+) and y equals (minus )?([a-z-]+)$/.exec(t))) return [signo(m[1]) * palabraANum(m[2]), signo(m[3]) * palabraANum(m[4])];
  return null;
}
const igual = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);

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
    // cotas creíbles: coeficientes 1-9, totales hasta 45, rectas con término independiente hasta 20, soluciones hasta 20
    for (const o of it.opciones) {
      const cota = it.forma === 'solucion' ? [20, 20] : it.forma === 'recta' ? [9, 20] : [9, 9, 45];
      o.tupla.forEach((v, i) => assert.ok(v !== 0 && Math.abs(v) <= cota[i], `${o.texto}`));
    }
  }
  assert.equal(formas.size, 6);
  assert.ok(errores.has('teen-ty') && errores.has('operador-cambiado') && errores.has('valores-cambiados') && errores.has('cifras-cambiadas'), [...errores].join());
  assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
});

test('ej. 2: el inglés es el mismo en todas las opciones (minus, plus, equals; cifras con guion)', () => {
  for (const it of generarN(L.generar2, 23, 1000)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) assert.ok(!/[−+=\d]/.test(o.texto) && !/twenty one|thirty two|\bnegative\b/.test(o.texto), o.texto);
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
  assert.ok(errores.has('metodo-confundido') && errores.has('vocabulario-confundido'));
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
  sustitucion: /by substitution/, reduccion: /by elimination/, igualacion: /by equating/, grafico: /graphically/,
  corte: /^Find the intersection/, dibuja: /^Draw the line/, tabla: /^Complete the table/, comprueba: /^Check that/,
  despeja: /^Make y the subject/, cuantas: /^How many solutions/, plantea: /^Set up a system/,
};
const DETECTOR_ES = {
  sustitucion: /por sustitución/, reduccion: /por reducción/, igualacion: /por igualación/, grafico: /dibujando las dos rectas/,
  corte: /^Halla el punto de corte/, dibuja: /^Dibuja la recta/, tabla: /^Completa la tabla/, comprueba: /^Comprueba que/,
  despeja: /^Despeja la y/, cuantas: /^¿Cuántas soluciones/, plantea: /^Plantea un sistema/,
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
    // las consignas del mismo grupo (métodos de resolución, gráfico…) no aparecen juntas como buena y falsa salvo las que se distinguen por su palabra clave
    assert.equal(new Set(it.opciones.map(o => L.CONSIGNAS.find(c => c.id === o.id).fam)).size, 4);
    vistas.add(it.consigna);
    // datos: el par es la solución del sistema
    const [[a1, b1, c1], [a2, b2, c2]] = it.d.sis;
    assert.equal(a1 * it.d.par[0] + b1 * it.d.par[1], c1);
    assert.equal(a2 * it.d.par[0] + b2 * it.d.par[1], c2);
    assert.ok(a1 * b2 - a2 * b1 !== 0);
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
    for (const o of it.opciones) if (!o.correcta) { assert.ok(f.no.includes(o.texto)); assert.ok(nombreError(o.error)); }
    for (const o of it.opciones) assert.ok(L.glosaDe(o.texto) || o.texto, o.texto);
    assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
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
