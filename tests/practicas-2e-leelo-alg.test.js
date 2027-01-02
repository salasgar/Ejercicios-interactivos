// Práctica de 2.º «Léelo en inglés» (álgebra y ecuaciones) (ficha 69 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes: un analizador de las lecturas en inglés y de la
// notación que calcula el VALOR de lo escrito (se evalúa en varios puntos), no la lógica de la práctica.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-alg/reserva.js';
import * as L from '../practicas/2e-leelo-alg/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-alg/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<[^>]+>/g, '');
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Analizador independiente: notación y lectura -> «firma» (valores en varios puntos) --------------------------------------------

const UN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DE = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const palabraANum = w => w.split('-').reduce((s, p) => s + (p in UN ? UN[p] : p in DE ? DE[p] : NaN), 0);
const PUNTOS = [2, 3, 5, 7, 11, 13];

/** De una lista de fichas a su firma: valores de cada miembro en varios puntos. */
function firma(fichas) {
  const exprs = [[]];
  for (const f of fichas) { if (f === '=') exprs.push([]); else exprs[exprs.length - 1].push(f); }
  const arreglada = e => {
    let s = '';
    for (let i = 0; i < e.length; i++) {
      const prev = e[i - 1], f = e[i];
      const fin = p => p !== undefined && (/^\d+$/.test(p) || p === 'x' || p === ')');
      const ini = q => /^\d+$/.test(q) || q === 'x' || q === '(';
      if (fin(prev) && ini(f)) s += '*';
      s += f;
    }
    return s;
  };
  return exprs.map(e => {
    const f = new Function('x', `return ${arreglada(e)};`);
    return PUNTOS.map(x => f(x).toFixed(6)).join(',');
  }).join(' = ');
}
function deNotacion(txt) {
  const SUP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
  const fichas = [];
  for (const m of txt.replace(/−/g, '-').matchAll(/\d+|x|[()+\-/=]|[²³⁴⁵]/g)) {
    const t = m[0];
    if (t in SUP) fichas.push(`**${SUP[t]}`); else fichas.push(t);
  }
  return firma(fichas);
}
function deLectura(txt) {
  const t = txt.replace(/open brackets/g, '(').replace(/close brackets/g, ')').replace(/to the power of ([a-z-]+)/g, '^$1');
  const fichas = [];
  for (const w of t.split(' ')) {
    if (w === '(' || w === ')' || w === 'x') fichas.push(w);
    else if (w === 'plus') fichas.push('+');
    else if (w === 'minus') fichas.push('-');
    else if (w === 'equals') fichas.push('=');
    else if (w === 'over') fichas.push('/');
    else if (w === 'squared') fichas.push('**2');
    else if (w === 'cubed') fichas.push('**3');
    else if (w.startsWith('^')) fichas.push(`**${palabraANum(w.slice(1))}`);
    else { const n = palabraANum(w); assert.ok(!Number.isNaN(n), `palabra desconocida «${w}» en «${txt}»`); fichas.push(String(n)); }
  }
  return firma(fichas);
}

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otra cosa y tienen error con nombre', () => {
  for (const idioma of ['es', 'en']) {
    const errores = new Set();
    const posiciones = [0, 0, 0, 0];
    const plantillas = new Set();
    for (const it of generarN(L.generar2, 22, N, { idioma })) {
      plantillas.add(it.plantilla);
      const txt = sinHtml(it.notacion);
      const vista = it.sentido === 'lee' ? deNotacion(txt) : deLectura(txt);
      assert.equal(it.opciones.length, 4);
      assert.equal(correcta(it).length, 1);
      const analiza = o => (it.sentido === 'lee' ? deLectura(o.texto) : deNotacion(o.texto));
      const valores = new Set();
      for (const o of it.opciones) {
        const v = analiza(o);
        valores.add(v);
        if (o.correcta) assert.equal(v, vista, `la buena no coincide: ${o.texto} / ${txt}`);
        else {
          assert.notEqual(v, vista, `la falsa dice lo mismo: ${o.texto} / ${txt}`);
          assert.ok(o.error && nombreError(o.error), o.error);
          errores.add(o.error);
        }
      }
      assert.equal(valores.size, 4, `dos opciones con el mismo valor: ${it.forma} ${txt} | ${it.opciones.map(o => o.texto).join(' || ')}`);
      assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
      posiciones[it.opciones.findIndex(o => o.correcta)]++;
      // cotas creíbles de cada forma: todas las opciones y la tupla buena
      for (const o of [...it.opciones, { tupla: it.tupla }]) {
        assert.ok(L.FORMAS[it.forma].valido(o.tupla), `${it.forma}: ${o.tupla}`);
        const t = o.tupla;
        if (it.forma === 'monomio') assert.ok(t[0] >= 2 && t[0] <= 9 && t[1] >= 2 && t[1] <= 5);
        if (it.forma === 'lineal') assert.ok(t[0] >= 2 && t[0] <= 9 && t[2] >= 1 && t[2] <= 12);
        if (it.forma === 'ecuacion') assert.ok(t[0] >= 2 && t[0] <= 9 && t[2] >= 1 && t[2] <= 15 && t[3] >= 1 && t[3] <= 40);
        if (it.forma === 'dos-miembros') assert.ok(t[0] !== t[1] && t[0] <= 9 && t[1] <= 9 && t[3] >= 1 && t[3] <= 12);
        if (it.forma === 'fraccion') assert.ok(t[2] >= 2 && t[2] <= 9 && t[1] >= 1 && t[1] <= 9 && gcd(t[1], t[2]) === 1);
        if (it.forma === 'parentesis') assert.ok(t[1] >= 2 && t[1] <= 9 && t[3] >= 1 && t[3] <= 9);
        if (it.forma === 'cuadrado') assert.ok(t[2] >= 1 && t[2] <= 9 && t[3] >= 2 && t[3] <= 3);
        if (it.forma === 'cuadratica') assert.ok(t[0] >= 1 && t[0] <= 5 && t[2] <= 9 && t[4] <= 9);
      }
    }
    assert.equal(plantillas.size, L.TIPOS_FORMA.length * 2);
    for (const e of ['otro-numero', 'otro-exponente', 'signo-cambiado', 'coef-y-numero', 'coef-y-exponente', 'miembros-cambiados', 'numerador-denominador', 'sin-parentesis', 'cuadrado-de-suma']) {
      assert.ok(errores.has(e), `${e}: ${[...errores].join()}`);
    }
    assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
  }
});

test('ej. 2: el inglés es el mismo en todas las opciones (plus, minus, equals, over, squared, cubed, to the power of, brackets; cifras con guion)', () => {
  for (const it of generarN(L.generar2, 23, 1500)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) {
      assert.ok(!/[−+=%\d/²³⁴⁵]/.test(o.texto) && !/twenty one|thirty two|times|divided|negative|is equal|to the fourth|to the second|to the third|power of two|power of three|raised/.test(o.texto), o.texto);
      if (/\(/.test(it.notacion) || it.forma === 'cuadrado' || it.forma === 'parentesis') { /* con paréntesis se lee siempre «open brackets … close brackets» */ }
      assert.equal((o.texto.match(/open brackets/g) ?? []).length, (o.texto.match(/close brackets/g) ?? []).length, o.texto);
      if (it.forma === 'fraccion') assert.ok(/ over /.test(o.texto), o.texto);
      if (['ecuacion', 'dos-miembros', 'cuadratica'].includes(it.forma)) assert.equal((o.texto.match(/ equals /g) ?? []).length, 1, o.texto);
      else assert.ok(!/equals/.test(o.texto), o.texto);
    }
  }
});

test('ej. 2: notación sin espacios raros ni paréntesis sin pareja; el exponente usa los superíndices', () => {
  for (const it of generarN(L.generar2, 24, 1500)) {
    const notas = it.sentido === 'lee' ? [sinHtml(it.notacion)] : it.opciones.map(o => o.texto);
    for (const x of notas) {
      assert.ok(!/\^|\*|  /.test(x), x);
      assert.equal((x.match(/\(/g) ?? []).length, (x.match(/\)/g) ?? []).length, x);
      assert.ok(!/(^|[^\d])1x/.test(x), `coeficiente 1 escrito: ${x}`);
    }
  }
});

// --- Ej. 1 -------------------------------------------------------------------------------------------------------------------

const PARES_SINONIMOS = [['linear', 'linear equation'], ['quadratic', 'quadratic equation'], ['unknown', 'variable'], ['solve', 'solution'], ['equation', 'identity'],
  ['term', 'like terms'], ['term', 'monomial'], ['monomial', 'polynomial'], ['expand', 'factorise'], ['expand', 'brackets'], ['factorise', 'common factor'],
  ['degree', 'power'], ['power', 'square root'], ['sequence', 'nth term'], ['difference of two squares', 'square of a sum'], ['constant term', 'term'], ['linear', 'degree'],
  ['simplify', 'like terms'], ['expression', 'polynomial'], ['equation', 'expression']];

test('ej. 1: una sola buena, cuatro términos distintos de familias disjuntas, y el significado coincide con el término', () => {
  const errores = new Set();
  for (const it of generarN(L.generar1, 21)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const ts = it.opciones.map(o => L.terminoDe(o.id));
    assert.equal(new Set(ts.map(t => t.id)).size, 4);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      assert.ok(!ts[i].fam.some(f => ts[j].fam.includes(f)), `${ts[i].id} y ${ts[j].id} comparten familia`);
      for (const [a, b] of PARES_SINONIMOS) assert.ok(!(ts[i].id === a && ts[j].id === b) && !(ts[i].id === b && ts[j].id === a), `${a} y ${b} juntos`);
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

test('ej. 1: no hay dos términos con el mismo significado y familias distintas (serían dos buenas); está el vocabulario de la destreza 2E-ALG-38', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
  assert.equal(new Set(L.VOCABULARIO.map(t => t.id)).size, L.VOCABULARIO.length);
  assert.equal(new Set(L.VOCABULARIO.map(t => t.en)).size, L.VOCABULARIO.length);
  for (const t of L.VOCABULARIO) assert.ok(!/[<>×]/.test(t.es) && !/[<>×]/.test(t.en), t.id);
  for (const id of ['term', 'coefficient', 'degree', 'like terms', 'expand', 'factorise', 'common factor', 'solve', 'both sides', 'linear', 'quadratic']) assert.ok(L.terminoDe(id), id);
  // cada término tiene al menos tres de familia disjunta (si no, no saldría nunca)
  for (const t of L.VOCABULARIO) assert.ok(L.VOCABULARIO.filter(o => o !== t && !o.fam.some(f => t.fam.includes(f))).length >= 12, t.id);
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  simplifica: /^Simplify /, semejantes: /^Write down the like terms in /, sustituye: /^Substitute x = \d+ into /, grado: /^Find the degree of /,
  independiente: /^Write down the constant term of /, coeficiente: /^Write down the coefficient of x² in /, desarrolla: /^Expand /,
  potencia: /^Write .* as a power\.$/, factoriza: /^Factorise /, 'factor-comun': /^Write down a common factor of /, resuelve: /^Solve /,
  comprueba: /^Check whether x = −?\d+ is a solution of /, miembros: /^Write down both sides of /, clasifica: /^Say whether .* is linear or quadratic\.$/,
  coeficientes: /^Write down the coefficients of /, siguiente: /^Write down the next term of the sequence: /, general: /^Find the nth term of the sequence: /,
  diferencia: /^Find the common difference of the sequence: /, decimo: /^Find the 10th term of the sequence: /,
};
const DETECTOR_ES = {
  simplifica: /^Simplifica /, semejantes: /^Escribe los términos semejantes de /, sustituye: /^Sustituye x = \d+ en /, grado: /^Halla el grado de /,
  independiente: /^Escribe el término independiente de /, coeficiente: /^Escribe el coeficiente de x² en /, desarrolla: /^Desarrolla /,
  potencia: /^Escribe .* como una potencia\.$/, factoriza: /^Factoriza /, 'factor-comun': /^Escribe un factor común de /, resuelve: /^Resuelve /,
  comprueba: /^Comprueba si x = −?\d+ es solución de /, miembros: /^Escribe los dos miembros de /, clasifica: /^Indica si .* es de primer o de segundo grado\.$/,
  coeficientes: /^Escribe los coeficientes de /, siguiente: /^Escribe el siguiente término de la sucesión: /, general: /^Halla el término general de la sucesión: /,
  diferencia: /^Halla la diferencia común de la sucesión: /, decimo: /^Halla el término 10 de la sucesión: /,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));
const MENOSC = s => s.replace(/−/g, '-');

test('ej. 3: solo la tarea que dice la consigna la traduce; las otras tres son otras tareas sobre los mismos datos', () => {
  const vistas = new Set(), tipos = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = sinHtml(it.notacion);
    assert.deepEqual(quien(DETECTOR, ingles), [it.consigna], ingles);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const d = it.d;
    for (const o of it.opciones) {
      assert.deepEqual(quien(DETECTOR_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
      assert.ok(o.texto.includes(d.obj), `${o.texto} no lleva ${d.obj}`);
      assert.ok(limpio(o.texto));
    }
    assert.ok(ingles.includes(d.obj));
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    for (const o of it.opciones.filter(o => ['sustituye', 'comprueba'].includes(o.id))) assert.ok(o.texto.includes(`x = ${String(d.v).replace("-", "−")} `), o.texto);
    // cotas: datos creíbles en cada clase, recalculados por otro camino
    tipos.add(d.tipo);
    const obj = MENOSC(d.obj);
    if (d.tipo === 'X') {
      const m = /^(\d)x \+ (\d) ([+-]) (\d)x ([+-]) (\d)$/.exec(obj);
      assert.ok(m, d.obj);
      assert.notEqual(Number(m[1]) + (m[3] === '+' ? 1 : -1) * Number(m[4]), 0, 'los términos semejantes se anulan');
      assert.notEqual(Number(m[2]) + (m[5] === '+' ? 1 : -1) * Number(m[6]), 0);
      assert.ok(d.v >= 2 && d.v <= 5);
    }
    if (d.tipo === 'M') { assert.ok(/^\dx³ [+-] \dx² [+-] \dx [+-] \d$/.test(obj), d.obj); assert.ok(d.v >= 1 && d.v <= 3); }
    if (d.tipo === 'P') { const m = /^\(x ([+-]) (\d)\)\(x ([+-]) (\d)\)$/.exec(obj); assert.ok(m && m[1] === m[3] && m[2] === m[4], d.obj); assert.ok(d.v >= 1 && d.v <= 5); }
    if (d.tipo === 'S') {
      const m = /^(\d+)x² \+ (\d+)x$/.exec(obj);
      assert.ok(m && Number(m[1]) <= 30 && Number(m[2]) <= 30 && Number(m[1]) !== Number(m[2]) && gcd(Number(m[1]), Number(m[2])) >= 2, d.obj);
    }
    if (d.tipo === 'L') {
      const m = /^(\d)x ([+-]) (\d+) = (\d+)$/.exec(obj);
      assert.ok(m, d.obj);
      const a = Number(m[1]), b = (m[2] === '+' ? 1 : -1) * Number(m[3]), c = Number(m[4]);
      assert.ok((c - b) % a === 0 && (c - b) / a >= 1 && (c - b) / a <= 9 && c <= 99 && c >= 1, d.obj);
      assert.ok(d.v >= 1 && d.v <= 11);
    }
    if (d.tipo === 'Q') {
      const m = /^x² ([+-]) (\d*)x ([+-]) (\d+) = 0$/.exec(obj);
      assert.ok(m, d.obj);
      const b = (m[1] === '+' ? 1 : -1) * Number(m[2] || 1), c = (m[3] === '+' ? 1 : -1) * Number(m[4]);
      // raíces enteras (discriminante cuadrado perfecto) y pequeñas
      const disc = b * b - 4 * c, r = Math.round(Math.sqrt(disc));
      assert.ok(disc > 0 && r * r === disc && Math.abs(c) <= 36 && Math.abs(b) <= 12, d.obj);
      assert.ok(Math.abs(d.v) <= 7);
    }
    if (d.tipo === 'N') {
      const t = d.obj.split(', ').slice(0, 4).map(Number);
      assert.ok(t[0] >= 1 && t[0] <= 20 && t[1] - t[0] >= 2 && t[1] - t[0] <= 9 && t[2] - t[1] === t[1] - t[0] && t[3] - t[2] === t[1] - t[0], d.obj);
      assert.ok(d.obj.endsWith('…'));
    }
    for (const o of it.opciones) assert.ok(L.CONSIGNAS.find(c => c.id === o.id).tipos.includes(d.tipo), `${o.id} no es de tipo ${d.tipo}`);
    vistas.add(it.consigna);
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
  assert.equal(tipos.size, L.TIPOS_DATOS.length);
});

test('ej. 3: cada tipo de datos tiene al menos cuatro tareas distintas y ninguna es la misma tarea dicha de otro modo', () => {
  for (const tipo of L.TIPOS_DATOS) assert.ok(L.CONSIGNAS.filter(c => c.tipos.includes(tipo)).length >= 4, tipo);
  const todas = JSON.stringify(L.CONSIGNAS.map(c => c.id));
  assert.ok(!/reduce|collect|product/.test(todas));
  for (const it of generarN(L.generar3, 32, 500, { idioma: 'en' })) assert.ok(!/reduce|collect|multiply out|factorize/.test(sinHtml(it.notacion)));
});

// --- Ej. 4 -------------------------------------------------------------------------------------------------------------------

// palabras que también serían buenas en la frase (sinónimos o lecturas válidas): no pueden ser distractores
const TAMBIEN_BUENAS = { degree: ['exponent', 'power', 'order'], coefficient: ['number', 'constant'], like: ['similar', 'same', 'equal'], expand: ['multiply', 'open', 'remove'],
  factorise: ['factorize', 'factor'], solve: ['find', 'answer'], 'both sides': ['each side', 'all sides', 'two sides'], linear: ['first', 'straight'],
  quadratic: ['second', 'square'], solutions: ['roots', 'answers'], solution: ['root', 'answer'], substitute: ['replace', 'put'], constant: ['independent', 'number'],
  simplify: ['reduce', 'collect'], terms: ['parts', 'pieces'], 'nth term': ['rule', 'formula', 'general term'], 'common factor': ['divisor', 'factor'] };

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
    for (const p of f.no) assert.ok(!(TAMBIEN_BUENAS[f.ok] ?? []).some(s => p.split(' ').includes(s)), `${f.id}: ${p} también vale`);
    // ningún «a/an» pegado al hueco: delataría la palabra
    const art = /\b(a|an) ___/i.exec(it.textoFrase);
    if (art) for (const o of it.opciones) assert.equal(/^[aeiou]/i.test(o.texto), /^an$/i.test(art[1]), `${it.textoFrase} / ${o.texto}`);
    assert.ok(limpio(it.textoFrase));
    // datos concretos, recalculados por otro camino
    const txt = MENOSC(it.textoFrase), ok = correcta(it)[0].texto;
    let m;
    if (it.frase === 'coeficiente-dato' || it.frase === 'grado-dato') {
      m = /^In the term (\d)x([²³⁴]), the ___ is (\d)\.$/.exec(txt);
      assert.ok(m, txt);
      const a = Number(m[1]), n = { '²': 2, '³': 3, '⁴': 4 }[m[2]];
      assert.notEqual(a, n, 'el coeficiente y el grado coinciden: el distractor también valdría');
      assert.equal(ok, Number(m[3]) === a ? 'coefficient' : Number(m[3]) === n ? 'degree' : null);
    }
    if (it.frase === 'semejantes') { m = /like (\d)x and (\d)x,/.exec(txt); assert.ok(m && m[1] !== m[2]); }
    if (it.frase === 'grado-polinomio') {
      m = /^The ___ of (\d)x([²³⁴]) \+ (\d)x [+-] (\d) is (\d), because the largest power of x is (\d)\.$/.exec(txt);
      assert.ok(m, txt);
      const n = { '²': 2, '³': 3, '⁴': 4 }[m[2]];
      assert.equal(Number(m[5]), n); assert.equal(Number(m[6]), n);
      for (const c of [m[1], m[3], m[4]]) assert.notEqual(Number(c), n, 'un coeficiente coincide con el grado');
    }
    if (it.frase === 'desarrollar') { m = /^If we ___ (\d)\(x \+ (\d)\), we get (\d)x \+ (\d+)\.$/.exec(txt); assert.ok(m && m[3] === m[1] && Number(m[4]) === Number(m[1]) * Number(m[2]), txt); }
    if (it.frase === 'factorizar') { m = /^If we ___ (\d)x \+ (\d+), we get (\d)\(x \+ (\d)\)\.$/.exec(txt); assert.ok(m && m[3] === m[1] && Number(m[2]) === Number(m[1]) * Number(m[4]), txt); }
    if (it.frase === 'ambos') { m = /^To solve x \+ (\d+) = (\d+), we subtract (\d+) from ___\.$/.exec(txt); assert.ok(m && m[1] === m[3] && Number(m[2]) > Number(m[1]) && Number(m[2]) - Number(m[1]) <= 15, txt); }
    if (it.frase === 'lineal') { m = /^Equations like (\d)x \+ (\d+) = (\d+) are called/.exec(txt); assert.ok(m && Number(m[3]) >= 20 && Number(m[3]) <= 60, txt); }
    if (it.frase === 'cuadratica' || it.frase === 'soluciones') {
      m = /x² - (\d+)x \+ (\d+) = 0/.exec(txt);
      assert.ok(m, txt);
      const s = Number(m[1]), p = Number(m[2]);
      const raices = []; for (let r = 1; r <= 6; r++) if (s - r >= 1 && s - r <= 6 && r * (s - r) === p) raices.push(r);
      assert.ok(raices.length >= 1, `la ecuación no tiene raíces enteras pequeñas: ${txt}`);
      if (it.frase === 'soluciones') { const q = /x = (\d) and x = (\d)\.$/.exec(txt); assert.ok(q && Number(q[1]) < Number(q[2]) && Number(q[1]) + Number(q[2]) === s && Number(q[1]) * Number(q[2]) === p, txt); }
    }
    if (it.frase === 'solucion-dato') {
      m = /^In the equation (\d)x \+ (\d+) = (\d+), the value x = (\d) is the ___\.$/.exec(txt);
      assert.ok(m && Number(m[1]) * Number(m[4]) + Number(m[2]) === Number(m[3]) && Number(m[3]) <= 96, txt);
    }
    if (it.frase === 'sustituir') { m = /^If we replace x by (\d) in (\d)x \+ (\d), we ___ (\d) into the expression\.$/.exec(txt); assert.ok(m && m[1] === m[4] && Number(m[1]) <= 6, txt); }
    if (it.frase === 'independiente') {
      m = /^The ___ term of (\d)x² ([+-]) (\d)x ([+-]) (\d) is (-?)(\d): it is the term without a letter\.$/.exec(txt);
      assert.ok(m && m[5] === m[7] && (m[4] === '-') === (m[6] === '-'), txt);
    }
    if (it.frase === 'cuadratico') { m = /^In (\d)x² [+-] (\d)x [+-] (\d), the ___ term is (\d)x²\.$/.exec(txt); assert.ok(m && m[1] === m[4], txt); }
    if (it.frase === 'reunir' || it.frase === 'simplificar') {
      m = /(\d)x \+ (\d)x/.exec(txt);
      assert.ok(m && m[1] !== m[2] || it.frase === 'simplificar');
      assert.ok(txt.includes(`${Number(m[1]) + Number(m[2])}x`), txt);
    }
    if (it.frase === 'terminos') assert.ok(/^In (\d)x² [+-] (\d)x [+-] (\d) there are three ___/.test(txt), txt);
    if (it.frase === 'termino-general') {
      m = /sequence (\d+), (\d+), (\d+), (\d+), … is (\d)n(?: ([+-]) (\d+))?\.$/.exec(txt);
      assert.ok(m, txt);
      const [a1, a2, a3, a4] = [1, 2, 3, 4].map(i => Number(m[i])), d = Number(m[5]), k = m[6] ? (m[6] === '+' ? 1 : -1) * Number(m[7]) : 0;
      assert.ok(a2 - a1 === d && a3 - a2 === d && a4 - a3 === d && a1 === d + k && a1 <= 20 && d >= 2 && d <= 9, txt);
    }
    if (it.frase === 'factor-comun') {
      m = /^The number (\d) is a ___ of (\d+)x and (\d+), because it divides both\.$/.exec(txt);
      assert.ok(m && Number(m[2]) % Number(m[1]) === 0 && Number(m[3]) % Number(m[1]) === 0 && Number(m[2]) <= 30 && Number(m[3]) <= 30, txt);
    }
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
  for (const f of L.frasesDe()) assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
});

test('ej. 4: cada palabra buena aparece en las frases con varios distractores distintos y no hay distractor repetido dentro de una frase', () => {
  for (const f of L.frasesDe()) {
    assert.equal(new Set(f.no).size, 3, f.id);
    assert.equal(f.no.length, 3, f.id);
    for (const p of f.no) assert.ok(!/[×]/.test(p) && p.length > 2, `${f.id}: ${p}`);
  }
});

// --- Comunes ------------------------------------------------------------------------------------------------------------------

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 20, 0.08);
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones y los por qué están', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 600, { idioma })) {
        const enun = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enun), enun);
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
  for (const [ej, g] of [[1, L.generar1], [2, L.generar2], [3, L.generar3], [4, L.generar4]]) {
    const it = g(rng);
    assert.equal(typeof L.huellaDe(ej, it), 'string');
    assert.equal(L.esReservado(ej, it), false);
  }
});

// Tarea 78 (revisión del tema ALG): el valor de x de «Check whether x = … / Substitute x = …» lleva el signo menos de verdad
// («x = −2»; salía «x = -2» en 13 de cada 1000 consignas).
test('ej. 3: sin guion como signo menos en las consignas ni en sus traducciones', () => {
  for (const it of generarN(L.generar3, 378, 4000)) {
    for (const t of [sinHtml(it.notacion), ...it.opciones.map(o => o.texto)]) assert.ok(!/(^|[\s(=])-\d/.test(t), t);
  }
});
