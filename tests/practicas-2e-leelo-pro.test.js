// Práctica de 2.º «Léelo en inglés» (proporcionalidad y porcentajes, 2E-PRO-25): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con caminos independientes (un analizador de las lecturas en inglés que
// calcula el VALOR de lo leído, no la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-pro/reserva.js';
import * as L from '../practicas/2e-leelo-pro/logica.js';
import { TX, enunciadoDe, htmlOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-pro/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<[^>]+>/g, '');
const NB = / /g;

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Analizador independiente: notación y lectura -> { valor, nums } -----------------------------------------------------------

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const red = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const UN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DE = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
/** «one hundred and fifty thousand» -> 150000 (acumula: total de los miles y grupo actual). */
function palabraANum(s) {
  let total = 0, actual = 0;
  for (const w of s.split(/[ -]/)) {
    if (w === 'and') continue;
    if (w in UN) actual += UN[w];
    else if (w in DE) actual += DE[w];
    else if (w === 'hundred') actual *= 100;
    else if (w === 'thousand') { total += actual * 1000; actual = 0; }
    else if (w === 'million') { total += actual * 1000000; actual = 0; }
    else return NaN;
  }
  return total + actual;
}
const digitosDe = s => { const ws = s.trim().split(' '); return ws.every(w => w in UN && UN[w] < 10) ? ws.map(w => UN[w]) : null; };
const decimalV = (e, ds) => red(e * 10 ** ds.length + Number(ds.join('')), 10 ** ds.length);

function deNotacion(forma, t, idioma) {
  t = t.replace(NB, ' ');
  let m;
  if (forma === 'razon' && (m = /^(\d+):(\d+)$/.exec(t))) return { valor: red(+m[1], +m[2]), nums: [+m[1], +m[2]] };
  if (forma === 'porcentaje' && (m = /^(\d+) ?%$/.exec(t))) return { valor: red(+m[1], 100), nums: [+m[1]] };
  if (forma === 'pdecimal') {
    m = idioma === 'en' ? /^(\d+)\.(\d+)%$/.exec(t) : /^(\d+),(\d+) %$/.exec(t);
    if (m) { const ds = m[2].split('').map(Number); return { valor: decimalV(+m[1], ds), nums: [+m[1], ...ds] }; }
  }
  if (forma === 'precio') {
    m = idioma === 'en' ? /^€(\d+)\.(\d\d)$/.exec(t) : /^(\d+),(\d\d) €$/.exec(t);
    if (m) return { valor: String(+m[1] * 100 + +m[2]), nums: [+m[1], +m[2]] };
  }
  if (forma === 'velocidad' && (m = /^(\d+) km\/h$/.exec(t))) return { valor: m[1], nums: [+m[1]] };
  if (forma === 'escala') {
    m = idioma === 'en' ? /^1:(\d{1,3}(?:,\d{3})*)$/.exec(t) : /^1:(\d+(?: \d{3})*)$/.exec(t);
    if (m) { const n = Number(m[1].replace(/[ ,]/g, '')); return { valor: String(n), nums: [n] }; }
  }
  return null;
}
function deLectura(forma, t) {
  let m;
  if (forma === 'razon' && (m = /^([a-z -]+) to ([a-z -]+)$/.exec(t))) { const [a, b] = [palabraANum(m[1]), palabraANum(m[2])]; return { valor: red(a, b), nums: [a, b] }; }
  if (forma === 'porcentaje' && (m = /^([a-z -]+) percent$/.exec(t)) && !/point/.test(t)) { const p = palabraANum(m[1]); return { valor: red(p, 100), nums: [p] }; }
  if (forma === 'pdecimal' && (m = /^([a-z -]+) point ([a-z ]+) percent$/.exec(t))) {
    const ds = digitosDe(m[2]); const e = palabraANum(m[1]);
    return ds && { valor: decimalV(e, ds), nums: [e, ...ds] };
  }
  if (forma === 'precio' && (m = /^([a-z -]+) euros? ([a-z -]+)$/.exec(t))) {
    const [e, c] = [palabraANum(m[1]), palabraANum(m[2])];
    if ((e === 1) !== /euro /.test(t + ' ')) return null; // singular/plural mal puesto
    return { valor: String(e * 100 + c), nums: [e, c] };
  }
  if (forma === 'velocidad' && (m = /^([a-z -]+) kilometres per hour$/.exec(t))) { const v = palabraANum(m[1]); return { valor: String(v), nums: [v] }; }
  if (forma === 'escala' && (m = /^one to ([a-z -]+)$/.exec(t))) { const n = palabraANum(m[1]); return { valor: String(n), nums: [n] }; }
  return null;
}

test('el analizador independiente lee bien los números en inglés', () => {
  const casos = { 'one hundred and five': 105, 'one thousand and five': 1005, 'one thousand two hundred and fifty': 1250, 'two hundred and fifty thousand': 250000, 'five thousand': 5000,
    'fifty thousand': 50000, 'one million': 1000000, 'twenty-four': 24, 'nineteen': 19, 'ninety': 90, 'one hundred thousand': 100000 };
  for (const [t, v] of Object.entries(casos)) assert.equal(palabraANum(t), v, t);
  for (const n of [0, 7, 13, 40, 99, 100, 101, 150, 999, 1000, 1001, 1500, 25000, 200000, 250000, 999999, 1000000]) assert.equal(palabraANum(L.palabras(n)), n, String(n));
  for (let n = 0; n <= 1000; n++) assert.equal(palabraANum(L.palabras(n)), n, String(n));
});

const COTA = {
  razon: n => n.length === 2 && n.every(x => x >= 1 && x <= 99),
  porcentaje: n => n[0] >= 1 && n[0] <= 500,
  pdecimal: n => n[0] >= 0 && n[0] <= 99 && n.length >= 2 && n.length <= 4 && n[n.length - 1] !== 0,
  precio: n => n[0] >= 1 && n[0] <= 999 && n[1] >= 10 && n[1] <= 99,
  velocidad: n => n[0] >= 10 && n[0] <= 130,
  escala: n => L.ESCALAS.includes(n[0]),
};

test('ej. 2: la buena dice lo mismo que la notación; las tres falsas dicen otro valor y tienen error con nombre', () => {
  for (const idioma of ['es', 'en']) {
    const errores = new Set(), plantillas = new Set(), posiciones = [0, 0, 0, 0];
    let pct100 = 0, dec10 = 0;
    for (const it of generarN(L.generar2, 22, N, { idioma })) {
      plantillas.add(it.plantilla);
      const txt = sinHtml(it.notacion);
      const vista = it.sentido === 'lee' ? deNotacion(it.forma, txt, idioma) : deLectura(it.forma, txt);
      assert.ok(vista, it.notacion);
      assert.equal(it.opciones.length, 4);
      assert.equal(correcta(it).length, 1);
      const valores = new Set();
      for (const o of it.opciones) {
        const v = it.sentido === 'lee' ? deLectura(it.forma, o.texto) : deNotacion(it.forma, o.texto, idioma);
        assert.ok(v, `no se puede analizar: ${o.texto}`);
        valores.add(v.valor);
        assert.ok(COTA[it.forma](v.nums), `fuera de cota: ${o.texto}`);
        if (o.correcta) assert.equal(v.valor, vista.valor, `la buena no coincide: ${o.texto}`);
        else {
          assert.notEqual(v.valor, vista.valor, `la falsa dice lo mismo: ${o.texto}`);
          assert.ok(o.error && nombreError(o.error), o.error);
          errores.add(o.error);
        }
      }
      assert.equal(valores.size, 4, 'dos opciones con el mismo valor');
      assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
      posiciones[it.opciones.findIndex(o => o.correcta)]++;
      // la tupla guardada coincide con lo que se ve, y el estilo es el mismo en las cuatro opciones
      assert.deepEqual(vista.nums, it.sentido === 'lee' ? vista.nums : deNotacion(it.forma, L.FORMAS[it.forma].nota(it.tupla, idioma), idioma).nums);
      if (it.forma === 'porcentaje' && it.tupla[0] > 100) pct100++;
      if (it.forma === 'pdecimal' && it.tupla[0] >= 10) dec10++;
      // cotas de lo que se pregunta
      const b = it.tupla;
      if (it.forma === 'razon') assert.ok(b[0] !== b[1] && b[0] <= 19 && b[1] <= 19);
      if (it.forma === 'porcentaje') assert.ok(b[0] >= 2 && b[0] <= 500 && (b[0] <= 98 || b[0] % 5 === 0));
      if (it.forma === 'pdecimal') assert.ok(b[0] <= 30 && b.length <= 3);
      if (it.forma === 'precio') assert.ok(b[0] >= 1 && b[0] <= 999);
      if (it.forma === 'velocidad') assert.ok(b[0] % 5 === 0 && b[0] >= 10 && b[0] <= 130);
      // separadores del idioma en lo que se escribe
      if (it.sentido === 'escribe') for (const o of it.opciones) {
        const x = o.texto;
        if (it.forma === 'pdecimal') assert.ok(idioma === 'en' ? /^\d+\.\d+%$/.test(x) : /^\d+,\d+\u00a0%$/.test(x), x);
        if (it.forma === 'precio') assert.ok(idioma === 'en' ? /^€\d+\.\d\d$/.test(x) : /^\d+,\d\d\u00a0€$/.test(x), x);
      }
    }
    assert.equal(plantillas.size, 12);
    for (const e of ['razon-invertida', 'otro-numero', 'teen-ty', 'cifras-cambiadas', 'orden-de-magnitud', 'decimales-mal-colocados', 'euros-y-centimos']) assert.ok(errores.has(e), `${e}: ${[...errores].join()}`);
    assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
    assert.ok(pct100 > 20 && dec10 > 20, `${pct100} ${dec10}`);
  }
});

test('ej. 2: el inglés es el mismo en todas las opciones; la notación del idioma (coma o punto, % y € con su espacio)', () => {
  for (const idioma of ['es', 'en']) {
    for (const it of generarN(L.generar2, 23, 1500, { idioma })) {
      if (it.sentido === 'lee') {
        for (const o of it.opciones) {
          assert.ok(!/[−+=%\d/:€]/.test(o.texto) && !/per cent|nought|oh |twenty one|thirty two|forty one|a hundred|thousand hundred/.test(o.texto), o.texto);
          if (it.forma === 'razon') assert.ok(/^[a-z-]+( [a-z-]+)* to [a-z-]+( [a-z-]+)*$/.test(o.texto), o.texto);
          if (it.forma === 'porcentaje') assert.ok(/ percent$/.test(o.texto) && !/point/.test(o.texto), o.texto);
          if (it.forma === 'pdecimal') assert.ok(/ point [a-z ]+ percent$/.test(o.texto), o.texto);
          if (it.forma === 'precio') assert.ok(/^[a-z -]+ euros? [a-z -]+$/.test(o.texto) && (!/^one euro /.test(o.texto) || !/ euros /.test(o.texto)), o.texto);
          if (it.forma === 'velocidad') assert.ok(/ kilometres per hour$/.test(o.texto), o.texto);
          if (it.forma === 'escala') assert.ok(/^one to [a-z -]+$/.test(o.texto), o.texto);
        }
        const n = sinHtml(it.notacion);
        if (it.forma === 'porcentaje') assert.ok(idioma === 'en' ? /^\d+%$/.test(n) : /^\d+ %$/.test(n), n);
        if (it.forma === 'precio') assert.ok(idioma === 'en' ? /^€\d+\.\d\d$/.test(n) : /^\d+,\d\d €$/.test(n), n);
        if (it.forma === 'escala') assert.ok(idioma === 'en' ? /^1:\d{1,3}(,\d{3})*$/.test(n) : /^1:\d+( \d{3})*$/.test(n) && !/^1:\d{5,}$/.test(n), n);
      } else {
        for (const o of it.opciones) {
          const x = o.texto;
          if (it.forma === 'razon') assert.ok(/^\d+:\d+$/.test(x), x);
          if (it.forma === 'porcentaje') assert.ok(idioma === 'en' ? /^\d+%$/.test(x) : /^\d+\u00a0%$/.test(x), x);
          if (it.forma === 'velocidad') assert.ok(/^\d+\u00a0km\/h$/.test(x), x);
          if (it.forma === 'escala') assert.ok(idioma === 'en' ? /^1:\d{1,3}(,\d{3})*$/.test(x) : /^1:\d+(\u00a0\d{3})*$/.test(x) && !/^1:\d{5,}$/.test(x), x);
        }
      }
    }
  }
});

// --- Ej. 1 -------------------------------------------------------------------------------------------------------------------

const PARES_SINONIMOS = [['percentage', 'percent'], ['tax', 'VAT'], ['rate', 'speed'], ['rate', 'unit price'], ['increase', 'multiplier'], ['discount', 'offer'],
  ['original price', 'final price'], ['ratio', 'proportion'], ['ratio', 'scale'], ['exchange rate', 'convert'], ['percent', 'per'], ['interest', 'profit'], ['best value', 'offer']];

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

test('ej. 1: no hay dos términos con el mismo significado y familias distintas (serían dos buenas)', () => {
  const porEs = new Map();
  for (const t of L.VOCABULARIO) {
    const otros = porEs.get(t.es) ?? [];
    for (const o of otros) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...otros, t]);
  }
  assert.equal(new Set(L.VOCABULARIO.map(t => t.id)).size, L.VOCABULARIO.length);
  assert.ok(L.VOCABULARIO.length >= 25);
  for (const t of L.VOCABULARIO) assert.ok(!/[<>×]/.test(t.es) && !/[<>×]/.test(t.en), t.id);
  for (const id of ['ratio', 'proportion', 'discount', 'VAT', 'exchange rate', 'unit price', 'percentage', 'scale', 'speed', 'best value']) assert.ok(L.terminoDe(id), id);
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DET_EN = {
  calc: /^Work out \d+% of \d+\.$/, aumenta: /^Increase \d+ by \d+%\.$/, disminuye: /^Decrease \d+ by \d+%\.$/, 'total-pct': /Find the number\.$/, 'que-pct': /^What percentage of /,
  iva: /^Find the VAT on /, 'con-iva': /^Add \d+% VAT to /, 'sin-iva': /Find the price without VAT\.$/, 'iva-pagado': /Find the VAT paid\.$/,
  'precio-unitario': /Find the unit price\.$/, 'medio-paquete': /half a pack\.$/, 'dos-paquetes': /price of two packs\.$/, 'tres-paquetes': /price of three packs\.$/,
  'a-dolares': /Find the price of the bike in dollars\.$/, 'medio-a-dolares': /price of half a bike in dollars\.$/, 'un-dolar': /one dollar is worth\.$/, 'doble-a-dolares': /price of two bikes in dollars\.$/,
  'directa-o-inversa': /direct or inverse proportion\?$/, constante: /Find the constant of proportionality\.$/, 'un-obrero': /how many days one worker takes\.$/, 'doble-obreros': /twice as many workers as /,
  'mejor-oferta': /Which offer is the best value\?$/, 'unitario-a': /unit price of offer A\.$/, 'unitario-b': /unit price of offer B\.$/, diferencia: /difference between the two prices\.$/, 'bolis-total': /pens there are in total\.$/,
  'velocidad-media': /Find the average speed\.$/, 'minutos-por-km': /minutes it takes to travel one kilometre\.$/, 'doble-tiempo': /distance travelled in twice the time\.$/, 'tiempo-minutos': /Find the time in minutes\.$/,
  'distancia-real': /Find the real distance\.$/, 'un-centimetro': /one centimetre on the map represents\.$/, 'veces-mayor': /how many times bigger the real distance is/, 'doble-mapa': /twice as far apart on the map\.$/,
  'cada-persona': /how much each person gets\.$/, 'primera-parte': /Find the first share\.$/, 'segunda-parte': /Find the second share\.$/, 'valor-de-una-parte': /Find the value of one part\.$/, 'numero-de-partes': /Find the total number of parts\.$/,
};
const DET_ES = {
  calc: /^Calcula el \d+ % de \d+\.$/, aumenta: /^Aumenta \d+ un \d+ %\.$/, disminuye: /^Disminuye \d+ un \d+ %\.$/, 'total-pct': /Calcula el número\.$/, 'que-pct': /^¿Qué porcentaje de /,
  iva: /^Calcula el IVA de /, 'con-iva': /^Suma a \d+ € un IVA/, 'sin-iva': /Calcula el precio sin IVA\.$/, 'iva-pagado': /Calcula el IVA pagado\.$/,
  'precio-unitario': /^Calcula el precio de cada bolígrafo\.$/, 'medio-paquete': /medio paquete\.$/, 'dos-paquetes': /de dos paquetes\.$/, 'tres-paquetes': /de tres paquetes\.$/,
  'a-dolares': /^Calcula el precio de la bici en dólares\.$/, 'medio-a-dolares': /de media bici en dólares\.$/, 'un-dolar': /vale un dólar\.$/, 'doble-a-dolares': /de dos bicis en dólares\.$/,
  'directa-o-inversa': /directa o inversa\?$/, constante: /constante de proporcionalidad\.$/, 'un-obrero': /tarda un obrero\.$/, 'doble-obreros': /el doble de obreros que /,
  'mejor-oferta': /^¿Qué oferta sale mejor\?$/, 'unitario-a': /de la oferta A\.$/, 'unitario-b': /de la oferta B\.$/, diferencia: /diferencia entre los dos precios\.$/, 'bolis-total': /bolígrafos hay en total\.$/,
  'velocidad-media': /velocidad media\.$/, 'minutos-por-km': /minutos tarda en recorrer un kilómetro\.$/, 'doble-tiempo': /el doble de tiempo\.$/, 'tiempo-minutos': /tiempo en minutos\.$/,
  'distancia-real': /^Calcula la distancia real\.$/, 'un-centimetro': /un centímetro del mapa\.$/, 'veces-mayor': /cuántas veces es mayor/, 'doble-mapa': /el doble de lejos en el mapa\.$/,
  'cada-persona': /cuánto recibe cada persona\.$/, 'primera-parte': /la primera parte\.$/, 'segunda-parte': /la segunda parte\.$/, 'valor-de-una-parte': /valor de una parte\.$/, 'numero-de-partes': /número total de partes\.$/,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));
const numerosEn = t => (t.replace(/,(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) ?? []);
const numerosEs = t => (t.replace(/ /g, '').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g) ?? []);
const tareaEn = t => t.split(/(?<=[.?]) (?=[A-Z])/).filter(x => Object.values(DET_EN).some(r => r.test(x)));

test('ej. 3: solo la tarea que dice la consigna la traduce; las otras tres son otras tareas sobre los mismos datos', () => {
  const vistas = new Set(), tipos = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = sinHtml(it.notacion);
    const tareas = tareaEn(ingles);
    assert.deepEqual(tareas.map(t => quien(DET_EN, t)).flat(), [it.consigna], ingles);
    assert.deepEqual(quien(DET_EN, ingles).length >= 1, true);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const enNums = new Set(numerosEn(ingles));
    for (const o of it.opciones) {
      assert.deepEqual(quien(DET_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
      assert.ok(!/[×]/.test(o.texto));
      for (const x of numerosEs(o.texto)) assert.ok(enNums.has(x), `${o.texto} lleva ${x}, que no está en «${ingles}»`);
    }
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    // las cuatro son del mismo tipo de datos
    const d = it.d;
    for (const o of it.opciones) assert.equal(L.CONSIGNAS.find(c => c.id === o.id).tipo, d.tipo, `${o.id} no es de tipo ${d.tipo}`);
    tipos.add(d.tipo);
    // cotas: datos creíbles en cada clase
    if (d.tipo === 'PQ') assert.ok(d.p >= 5 && d.p <= 95 && d.m >= 100 && d.m <= 600, JSON.stringify(d));
    if (d.tipo === 'VAT') assert.ok([4, 10, 21].includes(d.r) && d.m >= 20 && d.m <= 600, JSON.stringify(d));
    if (d.tipo === 'UP') { const u = Math.round(d.m * 100) / d.n; assert.ok(d.n >= 4 && d.n <= 24 && u >= 25 && u <= 200 && Number(d.m) <= 48 && Math.round(Number(d.m) * 100) === d.mc, JSON.stringify(d)); }
    if (d.tipo === 'EX') { assert.ok(Number(d.r) >= 1.05 && Number(d.r) <= 1.15 && d.m >= 150 && d.m <= 500, JSON.stringify(d)); }
    if (d.tipo === 'DP') assert.ok(d.w1 >= 2 && d.w2 <= 18 && d.w1 * d.t1 === d.w2 * d.t2 && d.t2 >= 1 && d.t1 <= 24 && Number.isInteger(d.t2) && d.w1 !== d.w2, JSON.stringify(d));
    if (d.tipo === 'BV') { assert.notEqual(d.ma / d.na, d.mb / d.nb); assert.ok(d.na >= 3 && d.nb >= 3 && d.na <= 12 && d.nb <= 12 && d.ua !== d.ub && d.ua >= 25 && d.ub <= 200, JSON.stringify(d)); assert.notEqual(Math.round(d.ma * 100), Math.round(d.mb * 100)); }
    if (d.tipo === 'SP') assert.ok(d.v >= 40 && d.v <= 120 && d.t >= 2 && d.t <= 6 && d.dist === d.v * d.t, JSON.stringify(d));
    if (d.tipo === 'SC') assert.ok(d.N >= 10000 && d.N <= 1000000 && d.c >= 2 && d.c <= 20 && (d.N * d.c) / 100000 <= 200, JSON.stringify(d));
    if (d.tipo === 'RM') assert.ok(d.a !== d.b && gcd(d.a, d.b) === 1 && d.m % (d.a + d.b) === 0 && d.m >= 10 && d.m <= 400, JSON.stringify(d));
    vistas.add(it.consigna);
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
  assert.equal(tipos.size, L.TIPOS_DATOS.length);
});

test('ej. 3: cada tipo de datos tiene al menos cuatro tareas y en inglés no hay dos del mismo tipo que pidan lo mismo', () => {
  for (const tipo of L.TIPOS_DATOS) assert.ok(L.CONSIGNAS.filter(c => c.tipo === tipo).length >= 4, tipo);
  assert.equal(new Set(L.CONSIGNAS.map(c => c.id)).size, L.CONSIGNAS.length);
  for (const id of Object.keys(DET_EN)) assert.ok(L.CONSIGNAS.find(c => c.id === id), id);
  assert.equal(Object.keys(DET_EN).length, L.CONSIGNAS.length);
  // los tres pares más peligrosos de la regla de oro se calculan distinto con datos reales
  const d = { p: 20, m: 150, r: 21 };
  const calc = d.m * d.p / 100, aumenta = d.m + calc, disminuye = d.m - calc;
  assert.equal(new Set([calc, aumenta, disminuye]).size, 3);
  const iva = d.m * d.r / 100, con = d.m + iva, sin = d.m / (1 + d.r / 100), pagado = d.m - sin;
  assert.equal(new Set([iva, con, sin, pagado].map(x => x.toFixed(4))).size, 4);
});

// --- Ej. 4 -------------------------------------------------------------------------------------------------------------------

const num = s => Number(s.replace(/,/g, ''));

test('ej. 4: cada frase tiene una buena y tres palabras distintas que no encajan; el hueco es uno; los datos cuadran', () => {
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
    // ningún «a/an» pegado al hueco: delataría la palabra (con «a ___» todas empiezan por consonante)
    const art = /\b(a|an) ___/i.exec(it.textoFrase);
    if (art) for (const o of it.opciones) assert.equal(/^[aeiou]/i.test(o.texto), /^an$/i.test(art[1]), `${it.textoFrase} / ${o.texto}`);
    const t = it.textoFrase;
    let m;
    // datos concretos: se recalculan por otro camino
    if (it.frase === 'descuento' && (m = /(\d+)% ___ on a jacket that costs €(\d+), so you pay €([\d.]+)\./.exec(t))) assert.equal(+m[2] * (100 - +m[1]) / 100, +m[3]);
    if (it.frase === 'precio-original' && (m = /€(\d+)\. After a (\d+)% discount, it costs €([\d.]+)\./.exec(t))) assert.equal(+m[1] * (100 - +m[2]) / 100, +m[3]);
    if (it.frase === 'precio-final' && (m = /A coat costs €(\d+)\. After a (\d+)% discount, the ___ is €([\d.]+)\./.exec(t))) assert.equal(+m[1] * (100 - +m[2]) / 100, +m[3]);
    if (it.frase === 'aumento' && (m = /goes up by (\d+)%, from €(\d+) to €([\d.]+)\./.exec(t))) assert.equal(+m[2] * (100 + +m[1]) / 100, +m[3]);
    if (it.frase === 'cambio' && (m = /€1 = \$([\d.]+)\. With it, €(\d+) is worth \$([\d.]+)\./.exec(t))) { assert.equal(Math.round(+m[1] * +m[2] * 100), Math.round(+m[3] * 100)); assert.ok(+m[1] >= 1.05 && +m[1] <= 1.2); }
    if (it.frase === 'velocidad' && (m = /goes (\d+) km in (\d+) hours\. Its ___ is (\d+) km per hour/.exec(t))) { assert.equal(+m[1] / +m[2], +m[3]); assert.ok(+m[3] >= 40 && +m[3] <= 120); }
    if (it.frase === 'precio-unitario' && (m = /pack of (\d+) bottles costs €([\d.]+)\. The ___ is €([\d.]+) for one bottle/.exec(t))) assert.equal(Math.round(+m[1] * +m[3] * 100), Math.round(+m[2] * 100));
    if (it.frase === 'mejor-compra' && (m = /Pack A: (\d+) bottles for €([\d.]+)\. Pack B: (\d+) bottles for €([\d.]+)\. Pack (\w) is/.exec(t))) {
      const ua = +m[2] / +m[1], ub = +m[4] / +m[3];
      assert.notEqual(ua, ub);
      assert.equal(m[5], ua < ub ? 'A' : 'B');
    }
    if (it.frase === 'porcentaje' && (m = /^(\d+) out of (\d+) students walk to school\. The ___ of students who walk is (\d+)%\./.exec(t))) assert.equal(+m[1] * 100 / +m[2], +m[3]);
    if (it.frase === 'interes' && (m = /pays you (\d+)% ___ every year, so €(\d+) becomes €(\d+) after/.exec(t))) assert.equal(+m[2] * (100 + +m[1]) / 100, +m[3]);
    if (it.frase === 'beneficio' && (m = /buys a bag for €(\d+) and sells it for €(\d+)\. The ___ is €(\d+)\./.exec(t))) { assert.equal(+m[2] - +m[1], +m[3]); assert.ok(+m[3] > 0); }
    if (it.frase === 'total' && (m = /There are (\d+) red pens and (\d+) blue pens\. The ___ number of pens is (\d+)\./.exec(t))) assert.equal(+m[1] + +m[2], +m[3]);
    if (it.frase === 'indice' && (m = /To (increase|decrease) a price by (\d+)%, we multiply it by ([\d.]+)\./.exec(t))) assert.equal(Math.round((100 + (m[1] === 'increase' ? 1 : -1) * +m[2]) * 100), Math.round(+m[3] * 10000));
    if (it.frase === 'escala' && (m = /1 cm is (\d+) m in real life\. The ___ of the map is 1:([\d,]+)\./.exec(t))) { assert.equal(+m[1] * 100, num(m[2])); assert.ok(num(m[2]) >= 10000 && num(m[2]) <= 250000); }
    if (it.frase === 'razon' && (m = /there are (\d+) boys for every (\d+) girls\. The ___ of boys to girls is (\d+) to (\d+)\./.exec(t))) { assert.equal(`${m[1]}/${m[2]}`, `${m[3]}/${m[4]}`); assert.equal(gcd(+m[1], +m[2]), 1); }
    if (it.frase === 'inversa' && (m = /^(\d+) workers paint a fence in (\d+) days and (\d+) workers paint it in (\d+) days\./.exec(t))) { assert.equal(+m[1] * +m[2], +m[3] * +m[4]); assert.ok(+m[3] <= 18); }
    if (it.frase === 'reparte' && (m = /___ €(\d+) in the ratio (\d+):(\d+)/.exec(t))) assert.equal(+m[1] % (+m[2] + +m[3]), 0);
    if (it.frase === 'proporcion' && (m = /like (\d+):(\d+) and (\d+):(\d+), form/.exec(t))) assert.equal(`${m[1] * m[4]}`, `${m[2] * m[3]}`);
    if (it.frase === 'constante' && (m = /y = (\d+)x, the ___ of proportionality is (\d+)\./.exec(t))) assert.equal(m[1], m[2]);
    if (it.frase === 'por-gasolina' && (m = /costs €([\d.]+) ___ litre/.exec(t))) assert.ok(+m[1] >= 1.4 && +m[1] <= 2);
    if (it.frase === 'por-grifo' && (m = /uses (\d+) litres/.exec(t))) assert.ok(+m[1] >= 4 && +m[1] <= 12);
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
  for (const f of L.frasesDe()) assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
});

test('ej. 4: las palabras falsas de cada frase no son la buena ni sinónimos suyos', () => {
  const SIN = { discount: ['reduction', 'rebate'], 'exchange rate': ['conversion rate'], speed: ['velocity'], total: ['sum'], profit: ['gain'], 'unit price': ['price per unit'], increase: ['rise', 'growth'], percentage: ['percent'] };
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

test('cada error tiene nombre y pista en los dos idiomas, y pasa el registro', async () => {
  const { errorValido } = await import('../practicas/_comun/registro.js');
  for (const id of Object.keys(L.ERRORES_LEELO)) {
    assert.ok(errorValido(id), id);
    for (const idioma of ['es', 'en']) {
      assert.ok(nombreError(id)[idioma]?.length > 5, id);
      assert.ok(pistaDe(id)[idioma]?.length > 5, id);
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  assert.equal(TX.comunes.no_se_hacerlo.es, 'No sé hacerlo');
  assert.equal(TX.comunes.no_se_hacerlo.en, 'I don’t know how');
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
