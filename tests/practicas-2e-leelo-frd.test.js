// Práctica de 2.º «Léelo en inglés» (fracciones y decimales) (ficha 67 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (un analizador de las lecturas en inglés que
// calcula el VALOR de lo leído, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-frd/reserva.js';
import * as L from '../practicas/2e-leelo-frd/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-frd/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<[^>]+>/g, '');
/** Quita las etiquetas pero deja la rayita del periodo (U+0305) tras la cifra que lleva `.periodo`. */
const textoConBarra = t => sinHtml(t.replace(/<span class="periodo">(\d)<\/span>/g, '$1̅'));

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Analizador independiente: notación y lectura -> valor exacto [numerador, denominador] --------------------------------------

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const red = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const UN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DE = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const palabraANum = w => w.split('-').reduce((s, p) => s + (p in UN ? UN[p] : p in DE ? DE[p] : NaN), 0);
// todas las lecturas válidas de un denominador (singular/plural), incluidas las variantes que la práctica no usa
const ORD = { half: [2, 1], halves: [2, 2], third: [3, 1], thirds: [3, 2], quarter: [4, 1], quarters: [4, 2], fourth: [4, 1], fourths: [4, 2], fifth: [5, 1], fifths: [5, 2],
  sixth: [6, 1], sixths: [6, 2], seventh: [7, 1], sevenths: [7, 2], eighth: [8, 1], eighths: [8, 2], ninth: [9, 1], ninths: [9, 2], tenth: [10, 1], tenths: [10, 2],
  eleventh: [11, 1], elevenths: [11, 2], twelfth: [12, 1], twelfths: [12, 2] };
const ORD_RE = Object.keys(ORD).join('|');
const digitosDe = s => { const ws = s.trim().split(' '); return ws.every(w => w in UN && UN[w] < 10) ? ws.map(w => UN[w]) : null; };
/** Valor de un decimal con parte entera e, cifras ds; si `rec`, la última cifra se repite (generatriz: (abc − ab)/(9·10^(k−1))). */
function valorDecimal(e, ds, rec) {
  const k = ds.length, num = Number(ds.join(''));
  if (!rec) return red(e * 10 ** k + num, 10 ** k);
  const pre = k > 1 ? Number(ds.slice(0, -1).join('')) : 0;
  const den = 9 * 10 ** (k - 1);
  return red(e * den + (num - pre), den);
}

function deNotacion(forma, t) {
  let m;
  if (forma === 'porcentaje' && (m = /^(\d+) ?%$/.exec(t))) return red(Number(m[1]), 100);
  if (forma === 'decimal' && (m = /^(\d+)[.,](\d+)$/.exec(t))) return valorDecimal(Number(m[1]), m[2].split('').map(Number), false);
  if (forma === 'periodico' && (m = /^(\d+)[.,](\d+)(̅?)$/.exec(t))) return valorDecimal(Number(m[1]), m[2].split('').map(Number), m[3] === '̅');
  if (forma === 'fraccion' && (m = /^(\d+)\/(\d+)$/.exec(t))) return red(Number(m[1]), Number(m[2]));
  if (forma === 'mixto' && (m = /^(\d+) (\d+)\/(\d+)$/.exec(t))) return red(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3]));
  return null;
}
function deLectura(forma, t) {
  let m;
  if (forma === 'porcentaje' && (m = /^([a-z-]+) percent$/.exec(t))) return red(palabraANum(m[1]), 100);
  if (forma === 'decimal' && (m = /^([a-z-]+) point ([a-z ]+)$/.exec(t)) && !/recurring/.test(t)) { const ds = digitosDe(m[2]); return ds && valorDecimal(palabraANum(m[1]), ds, false); }
  if (forma === 'periodico' && (m = /^([a-z-]+) point ([a-z ]+?)( recurring)?$/.exec(t))) { const ds = digitosDe(m[2]); return ds && valorDecimal(palabraANum(m[1]), ds, !!m[3]); }
  if (forma === 'fraccion' && (m = new RegExp(`^([a-z-]+) (${ORD_RE})$`).exec(t))) {
    const n = palabraANum(m[1]), [d, pl] = ORD[m[2]];
    if ((n > 1) !== (pl === 2)) return null; // singular/plural mal puesto: no es una lectura válida
    return red(n, d);
  }
  if (forma === 'mixto' && (m = new RegExp(`^([a-z-]+) and ([a-z-]+) (${ORD_RE})$`).exec(t))) {
    const w = palabraANum(m[1]), n = palabraANum(m[2]), [d, pl] = ORD[m[3]];
    if ((n > 1) !== (pl === 2)) return null;
    return red(w * d + n, d);
  }
  return null;
}

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otro valor y tienen error con nombre', () => {
  for (const idioma of ['es', 'en']) {
    const errores = new Set();
    const posiciones = [0, 0, 0, 0];
    const plantillas = new Set();
    for (const it of generarN(L.generar2, 22, N, { idioma })) {
      plantillas.add(it.plantilla);
      const txt = it.sentido === 'lee' ? textoConBarra(it.notacion) : sinHtml(it.notacion);
      const vista = it.sentido === 'lee' ? deNotacion(it.forma, txt) : deLectura(it.forma, txt);
      assert.ok(vista, it.notacion);
      assert.equal(it.opciones.length, 4);
      assert.equal(correcta(it).length, 1);
      const analiza = o => (it.sentido === 'lee' ? deLectura(it.forma, o.texto) : deNotacion(it.forma, o.texto));
      const valores = new Set();
      for (const o of it.opciones) {
        const v = analiza(o);
        assert.ok(v, `no se puede analizar: ${o.texto}`);
        valores.add(v);
        if (o.correcta) assert.equal(v, vista, `la buena no coincide: ${o.texto}`);
        else {
          assert.notEqual(v, vista, `la falsa dice lo mismo: ${o.texto}`);
          assert.ok(o.error && nombreError(o.error), o.error);
          errores.add(o.error);
        }
      }
      assert.equal(valores.size, 4, 'dos opciones con el mismo valor');
      assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
      posiciones[it.opciones.findIndex(o => o.correcta)]++;
      // cotas creíbles de lo que sale
      const [t0, ...resto] = it.tupla;
      const b = it.tupla;
      for (const o of it.opciones) {
        const t = o.tupla;
        if (it.forma === 'porcentaje') assert.ok(t[0] >= 1 && t[0] <= 99, o.texto);
        if (it.forma === 'fraccion') assert.ok(t[0] >= 1 && t[0] <= 99 && t[1] >= 2 && t[1] <= 12, o.texto);
        if (it.forma === 'mixto') assert.ok(t[0] >= 1 && t[0] <= 99 && t[1] >= 1 && t[1] < t[2] && t[2] >= 2 && t[2] <= 12, o.texto);
        if (it.forma === 'decimal') assert.ok(t.length >= 2 && t.length <= 4 && t[0] >= 0 && t[0] <= 99 && t[t.length - 1] !== 0, o.texto);
        if (it.forma === 'periodico') assert.ok(t.length >= 3 && t.length <= 5 && t[0] >= 0 && t[0] <= 99 && t[t.length - 1] >= 1 && t[t.length - 1] <= 8, o.texto);
      }
      if (it.forma === 'fraccion') assert.ok(b[0] <= 24 && b[1] <= 12 && b[0] !== b[1] && gcdT(b[0], b[1]) === 1, it.plantilla);
      if (it.forma === 'mixto') assert.ok(b[0] <= 9 && gcdT(b[1], b[2]) === 1);
      if (it.forma === 'decimal') assert.ok(b[0] <= 19 && b.length <= 3);
      if (it.forma === 'periodico') assert.ok(b[0] <= 19 && b.length <= 5 && b[1] === 1);
      if (it.forma === 'porcentaje') assert.ok(b[0] >= 2 && b[0] <= 98);
      void t0; void resto;
      if (['decimal', 'periodico'].includes(it.forma)) {
        const textos = it.sentido === 'lee' ? [txt] : it.opciones.map(o => o.texto);
        for (const x of textos) assert.ok(idioma === 'en' ? /\d\.\d/.test(x) && !/,/.test(x) : /\d,\d/.test(x) && !/\./.test(x), x);
      }
    }
    assert.equal(plantillas.size, 10);
    for (const e of ['teen-ty', 'cifras-cambiadas', 'otro-numero', 'numerador-denominador', 'decimales-mal-colocados', 'sin-periodo', 'entero-y-numerador']) assert.ok(errores.has(e), `${e}: ${[...errores].join()}`);
    assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
  }
});
function gcdT(a, b) { return b === 0 ? a : gcdT(b, a % b); }

test('ej. 2: el inglés es el mismo en todas las opciones (ordinales con su plural, point, recurring; cifras con guion)', () => {
  for (const it of generarN(L.generar2, 23, 1500)) {
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) {
      assert.ok(!/[−+=%\d/]/.test(o.texto) && !/twenty one|thirty two|per cent|fourth|over|oh |nought|a half/.test(o.texto), o.texto);
      if (it.forma === 'porcentaje') assert.ok(/ percent$/.test(o.texto), o.texto);
      if (it.forma === 'periodico') assert.ok(/ point [a-z ]+$/.test(o.texto) && /recurring$|^[a-z-]+ point (?!.*recurring)/.test(o.texto), o.texto);
      if (it.forma === 'decimal') assert.ok(!/recurring|\band\b/.test(o.texto), o.texto);
      if (it.forma === 'mixto') assert.ok(/^[a-z-]+ and [a-z-]+ [a-z]+$/.test(o.texto), o.texto);
    }
  }
});

test('ej. 2: el decimal periódico solo lleva la rayita en la última cifra y el resto de decimales no lleva ninguna', () => {
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar2, 24, 1500, { idioma })) {
      if (it.sentido !== 'escribe' && it.forma !== 'periodico') continue;
      const notas = it.sentido === 'lee' ? [textoConBarra(it.notacion)] : it.opciones.map(o => o.texto);
      for (const x of notas) {
        if (it.forma === 'decimal') assert.ok(!/̅/.test(x), x);
        if (it.forma === 'periodico') assert.ok((x.match(/̅/g) ?? []).length <= 1 && (!/̅/.test(x) || /\d̅$/.test(x)), x);
      }
      if (it.forma === 'periodico' && it.sentido === 'lee') assert.ok(/<span class="periodo">\d<\/span>/.test(it.notacion), it.notacion);
    }
  }
});

// --- Ej. 1 -------------------------------------------------------------------------------------------------------------------

const PARES_SINONIMOS = [['simplify', 'lowest terms'], ['round', 'truncate'], ['round', 'approximation'], ['truncate', 'approximation'], ['less than', 'greater than'],
  ['brackets', 'order of operations'], ['absolute error', 'relative error'], ['approximation', 'absolute error'], ['decimal', 'terminating decimal'],
  ['decimal', 'recurring decimal'], ['terminating decimal', 'recurring decimal'], ['numerator', 'reciprocal'], ['denominator', 'common denominator'],
  ['fraction', 'proper fraction'], ['fraction', 'improper fraction'], ['improper fraction', 'proper fraction'], ['mixed number', 'improper fraction']];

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
  assert.ok(errores.has('numerador-denominador') && errores.has('vocabulario-confundido'));
});

test('ej. 1: no hay dos términos con el mismo significado y familias distintas (serían dos buenas)', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
  assert.equal(new Set(L.VOCABULARIO.map(t => t.id)).size, L.VOCABULARIO.length);
  for (const t of L.VOCABULARIO) assert.ok(!/[<>×]/.test(t.es) && !/[<>×]/.test(t.en), t.id);
  // el vocabulario literal de la destreza 2E-FRD-31
  for (const id of ['numerator', 'denominator', 'simplify', 'improper fraction', 'recurring decimal', 'round', 'truncate']) assert.ok(L.terminoDe(id), id);
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  simplifica: /^Simplify /, mixto: /^Write \S+( \S+)? as a mixed number\.$/, inversa: /^Find the reciprocal of /, numerador: /^Write down the numerator of /,
  denominador: /^Write down the denominator of /, clasifica: /^Say whether /, decimal: /^Write .* as a decimal\.$/, impropia: /as an improper fraction\.$/,
  'entero-mas-proximo': /^Round .* to the nearest whole number\.$/, 'parte-entera': /^Write down the whole part of /,
  'redondea-1': /^Round \S+ to one decimal place\.$/, 'redondea-2': /^Round \S+ to two decimal places\.$/, 'redondea-3': /^Round \S+ to three decimal places\.$/,
  'trunca-1': /^Truncate \S+ to one decimal place\.$/, 'trunca-2': /^Truncate \S+ to two decimal places\.$/, 'trunca-3': /^Truncate \S+ to three decimal places\.$/,
  fraccion: /^Write \S+ as a fraction\.$/, porcentaje: /^Write \S+ as a percentage\.$/, ascendente: /from least to greatest:/, descendente: /from greatest to least:/,
  'la-mayor': /^Find the greatest of/, 'la-menor': /^Find the smallest of/, 'denominador-comun': /^Find a common denominator/, suma: /^Add /,
  resta: /^Subtract /, producto: /^Multiply /, cociente: /^Divide /, compara: /^Compare /, 'de-cantidad': /^Work out \d+\/\d+ of \d+\.$/,
  recta: /^Place .* on the number line\.$/, cuadrado: /^Work out the square of /,
};
const DETECTOR_ES = {
  simplifica: /^Simplifica /, mixto: /^Escribe \S+( \S+)? como número mixto\.$/, inversa: /^Halla la fracción inversa de /, numerador: /^Escribe el numerador de /,
  denominador: /^Escribe el denominador de /, clasifica: /^Indica si /, decimal: /^Escribe .* como número decimal\.$/, impropia: /como fracción impropia\.$/,
  'entero-mas-proximo': /^Redondea .* al número entero más próximo\.$/, 'parte-entera': /^Escribe la parte entera de /,
  'redondea-1': /^Redondea \S+ a un decimal\.$/, 'redondea-2': /^Redondea \S+ a dos decimales\.$/, 'redondea-3': /^Redondea \S+ a tres decimales\.$/,
  'trunca-1': /^Trunca \S+ a un decimal\.$/, 'trunca-2': /^Trunca \S+ a dos decimales\.$/, 'trunca-3': /^Trunca \S+ a tres decimales\.$/,
  fraccion: /^Escribe \S+ como fracción\.$/, porcentaje: /^Escribe \S+ como porcentaje\.$/, ascendente: /de menor a mayor:/, descendente: /de mayor a menor:/,
  'la-mayor': /^Halla la mayor de/, 'la-menor': /^Halla la menor de/, 'denominador-comun': /^Halla un denominador común/, suma: /^Suma /,
  resta: /^Resta /, producto: /^Multiplica /, cociente: /^Divide /, compara: /^Compara /, 'de-cantidad': /^Calcula \d+\/\d+ de \d+\.$/,
  recta: /^Sitúa .* en la recta numérica\.$/, cuadrado: /^Calcula el cuadrado de /,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));
const fr = s => { const [n, d] = s.split('/').map(Number); return { n, d }; };
const FR_BUENAS = new Set([2, 3, 4, 5, 6, 8, 10, 12]);

test('ej. 3: solo la tarea que dice la consigna la traduce; las otras tres son otras tareas sobre los mismos datos', () => {
  const vistas = new Set(), tipos = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = sinHtml(it.notacion);
    assert.deepEqual(quien(DETECTOR, ingles), [it.consigna], ingles);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    for (const o of it.opciones) {
      assert.deepEqual(quien(DETECTOR_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
      assert.ok(!/[×]/.test(o.texto));
    }
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    // las cuatro tareas llevan los mismos datos que la consigna (si no, se descartarían por los números)
    const d = it.d, datos = d.fs ?? (d.a ? [d.a, d.b] : [d.obj ?? d.x]);
    for (const o of it.opciones) for (const x of datos) assert.ok(o.texto.includes(String(x).replace('.', ',')), `${o.texto} no lleva ${x}`);
    for (const x of datos) assert.ok(ingles.includes(x), `${ingles} no lleva ${x}`);
    if (d.m !== undefined) for (const o of it.opciones.filter(o => o.id === 'de-cantidad')) assert.ok(o.texto.includes(String(d.m)));
    // cotas: datos creíbles en cada clase
    tipos.add(d.tipo);
    if (d.tipo === 'F') { const f = fr(d.obj); assert.ok(f.n > f.d && f.n <= 40 && f.d >= 2 && f.d <= 20 && gcd(f.n, f.d) > 1 && f.n % f.d !== 0, d.obj); }
    if (d.tipo === 'G') { const m = /^(\d) (\d+)\/(\d+)$/.exec(d.obj); assert.ok(m, d.obj); assert.ok(+m[1] >= 1 && +m[2] < +m[3] && +m[3] >= 3 && +m[3] <= 10 && gcd(+m[2], +m[3]) === 1, d.obj); }
    if (d.tipo === 'D4') { assert.ok(/^\d{1,2}\.\d{3}[1-9]$/.test(d.x) && Number(d.x) < 20, d.x); }
    if (d.tipo === 'D2') { assert.ok(/^\d\.\d[1-9]$/.test(d.x), d.x); }
    if (d.tipo === 'L') { assert.equal(d.fs.length, 3); const vs = d.fs.map(fr); assert.equal(new Set(vs.map(f => f.n / f.d)).size, 3); for (const f of vs) assert.ok(f.n < f.d && FR_BUENAS.has(f.d) && gcd(f.n, f.d) === 1, d.fs.join()); }
    if (d.tipo === 'P') { const [a, b] = [fr(d.a), fr(d.b)]; assert.ok(a.n / a.d !== b.n / b.d); for (const f of [a, b]) assert.ok(f.n < f.d && FR_BUENAS.has(f.d) && gcd(f.n, f.d) === 1); }
    if (d.tipo === 'Q') { const f = fr(d.obj); assert.ok(f.n < f.d && gcd(f.n, f.d) === 1 && d.m % f.d === 0 && d.m >= 2 * f.d && d.m <= 120, JSON.stringify(d)); }
    // posibles solo con datos del tipo
    for (const o of it.opciones) assert.ok(L.CONSIGNAS.find(c => c.id === o.id).tipos.includes(d.tipo), `${o.id} no es de tipo ${d.tipo}`);
    vistas.add(it.consigna);
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
  assert.equal(tipos.size, L.TIPOS_DATOS.length);
});

test('ej. 3: cada tipo de datos tiene al menos cuatro tareas distintas y ninguna pareja es la misma tarea dicha de otro modo', () => {
  for (const tipo of L.TIPOS_DATOS) assert.ok(L.CONSIGNAS.filter(c => c.tipos.includes(tipo)).length >= 4, tipo);
  // en inglés no hay dos consignas del mismo tipo que se dirijan a lo mismo (simplify/reduce, as a decimal/as a recurring decimal…)
  const todas = JSON.stringify(L.CONSIGNAS.map(c => c.id));
  assert.ok(!/reduce|recurring|lowest/.test(todas));
  for (const it of generarN(L.generar3, 32, 500, { idioma: 'en' })) assert.ok(!/reduce|lowest terms|recurring/.test(sinHtml(it.notacion)));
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
    // ningún «a/an» pegado al hueco: delataría la palabra
    const art = /\b(a|an) ___/i.exec(it.textoFrase);
    if (art) for (const o of it.opciones) assert.equal(/^[aeiou]/i.test(o.texto), /^an$/i.test(art[1]), `${it.textoFrase} / ${o.texto}`);
    // datos concretos: se recalculan por otro camino
    const d = it.d, ok = correcta(it)[0].texto;
    if (it.frase === 'numerador-dato' || it.frase === 'denominador-dato') {
      assert.ok(d.n >= 2 && d.n <= 12 && d.d >= 2 && d.d <= 12 && d.n !== d.d && gcd(d.n, d.d) === 1);
      const m = /fraction (\d+)\/(\d+), the ___ is (\d+)\./.exec(it.textoFrase);
      assert.ok(m);
      assert.equal(ok, Number(m[3]) === Number(m[1]) ? 'numerator' : 'denominator');
      assert.ok(Number(m[3]) === Number(m[1]) || Number(m[3]) === Number(m[2]));
    }
    if (it.frase === 'mixto') assert.ok(d.n > d.d && d.d >= 2 && d.d <= 9 && d.n <= 27 && gcd(d.n, d.d) === 1 && d.n % d.d !== 0);
    if (it.frase === 'equivalentes') { assert.ok(d.n < d.d && gcd(d.n, d.d) === 1 && d.k >= 2 && d.k <= 4 && d.d * d.k <= 36); assert.equal(d.n * d.d * d.k, d.n * d.k * d.d); }
    if (it.frase === 'inversa') assert.ok(d.n !== d.d && gcd(d.n, d.d) === 1 && d.n >= 2 && d.d >= 2);
    if (it.frase === 'periodico') assert.ok(d.r >= 1 && d.r <= 8);
    if (it.frase === 'exacto') assert.ok(d.a >= 1 && d.b >= 1);
    if (it.frase === 'redondear' || it.frase === 'truncar') {
      const m = /^If we ___ (\d+)\.(\d)(\d) to one decimal place, we get (\d+)\.(\d)\.$/.exec(it.textoFrase);
      assert.ok(m, it.textoFrase);
      const v = Number(m[1]) * 100 + Number(m[2]) * 10 + Number(m[3]);
      const redondeado = Math.floor((v + 5) / 10), truncado = Math.floor(v / 10);
      assert.notEqual(redondeado, truncado, 'redondear y truncar darían lo mismo: dos buenas');
      const dicho = Number(m[4]) * 10 + Number(m[5]);
      assert.equal(ok, dicho === redondeado ? 'round' : dicho === truncado ? 'truncate' : null);
      assert.ok(Number(m[1]) <= 19);
    }
    if (it.frase === 'lugares') assert.ok(d.e <= 19 && d.a >= 1 && d.b >= 1);
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
  for (const f of L.frasesDe()) assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
});

test('ej. 4: las palabras de cada frase no son sinónimos de la buena', () => {
  const SIN = { simplify: ['reduce', 'cancel'], round: ['approximate', 'estimate'], recurring: ['repeating', 'periodic'], terminating: ['exact', 'finite'], numerator: ['top'], denominator: ['bottom'] };
  for (const f of L.frasesDe()) for (const p of f.no) {
    assert.ok(!(SIN[f.ok] ?? []).includes(p), `${f.id}: ${p}`);
    assert.notEqual(p, f.ok);
    assert.ok(!/[×]/.test(p));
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
