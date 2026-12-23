// Práctica «Del enunciado al álgebra» (U6): 3000 ítems por ejercicio con semillas fijas.
// Una sola buena, ninguna falsa equivalente a otra ni a la buena (forma canónica), todo error
// con nombre, sin paréntesis ni decimales, y las cotas de realismo de cada contexto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { leerExpresion, huella, lineal } from '../practicas/_comun/algebra.js';
import {
  generarElige, generarEscribe, generarFrase, generarSituacion, corregirEscribe, leerEscrito,
  ESTA_DEFINIDO, COTAS, claveItem, fraseDe, FRASES_S1, CASOS_HOJA, HUELLAS_EXAMEN, reservado, esDe, explicaError,
} from '../practicas/traduce/logica.js';

const N = 3000;
const items = (generar, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, () => generar(rng));
};
const sinTags = h => h.replace(/<[^>]*>/g, '');

function revisaElecciones(its) {
  for (const it of its) {
    assert.equal(it.opciones.length, 4, claveItem(it));
    assert.equal(it.opciones.filter(o => o.correcta).length, 1, claveItem(it));
    assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4, `valores repetidos en ${claveItem(it)}`);
    for (const o of it.opciones) {
      if (o.correcta) continue;
      assert.ok(ESTA_DEFINIDO(o.error), `error sin nombre: ${o.error}`);
      assert.ok(o.por_que.es && o.por_que.en);
    }
    assert.ok(it.solucion.es && it.solucion.en);
  }
}

test('elige la expresión: buena única, sin equivalentes, sin paréntesis', () => {
  const its = items(generarElige, 11);
  revisaElecciones(its);
  for (const it of its) {
    const claves = it.opciones.map(o => leerExpresion(o.texto).valor.clave());
    assert.equal(new Set(claves).size, 4, claveItem(it));
    for (const o of it.opciones) assert.ok(!/[()]/.test(o.texto), o.texto);
  }
  assert.ok(new Set(its.map(i => i.plantilla)).size >= FRASES_S1.length);
});

test('escríbela: la buena se acepta, sus equivalentes también y un error típico se nombra', () => {
  const its = items(generarEscribe, 12);
  for (const it of its) {
    assert.deepEqual(corregirEscribe(it, it.correcta), { valida: true, acierto: true });
    const lee = leerExpresion(it.correcta).valor;
    const alReves = lee.aTexto('es', { constanteDelante: true });
    assert.equal(corregirEscribe(it, alReves).acierto, true, `${it.correcta} / ${alReves}`);
    for (const e of it.errores) {
      const c = corregirEscribe(it, e.texto);
      if (leerExpresion(e.texto).valor.equals(lee)) continue;
      assert.equal(c.acierto, false);
      assert.ok(ESTA_DEFINIDO(c.error), c.error);
    }
  }
  assert.equal(corregirEscribe(its[0], '2x+').valida, false);
  assert.equal(corregirEscribe(its[0], '').valida, false);
});

test('elige la frase: una buena, cuatro frases distintas, expresión sin paréntesis', () => {
  const its = items(generarFrase, 13);
  revisaElecciones(its);
  for (const it of its) {
    assert.equal(new Set(it.opciones.map(o => o.frases.es)).size, 4);
    assert.equal(new Set(it.opciones.map(o => o.frases.en)).size, 4);
    assert.ok(!/[()]/.test(it.texto));
    for (const o of it.opciones) assert.ok(!/\d\.\d|undefined|NaN/.test(o.frases.es + o.frases.en));
  }
});

test('situaciones: una buena, cotas de realismo y valores posibles', () => {
  const its = items(generarSituacion, 14);
  revisaElecciones(its);
  const tipos = new Set(its.map(i => i.tipo));
  assert.deepEqual([...tipos].sort(), ['cantidad', 'expresion', 'valor']);
  for (const it of its) {
    if (it.tipo === 'valor') {
      const [, id, f, p, c] = it.clave.split('|');
      const cot = COTAS[id];
      assert.ok(+f >= cot.f[0] && +f <= cot.f[1] && +p >= cot.p[0] && +p <= cot.p[1] && +c >= cot.c[0] && +c <= cot.c[1]);
      const buena = it.opciones.find(o => o.correcta).numero;
      assert.equal(buena, +f + +p * +c);
      assert.ok(buena <= cot.tope, `${buena} > tope en ${id}`);
      assert.ok(it.opciones.every(o => o.numero > 0 && Number.isInteger(o.numero)));
    }
    if (it.tipo === 'expresion') {
      const [, id, f, p] = it.clave.split('|');
      const cot = COTAS[id];
      assert.ok(+f + +p * cot.c[1] <= cot.tope, `${id}: tope`);
      const buena = leerExpresion(it.opciones.find(o => o.correcta).texto).valor;
      assert.ok(buena.equals(lineal(+p, +f, cot.letra)));
      assert.equal(new Set(it.opciones.map(o => leerExpresion(o.texto).valor.clave())).size, 4);
    }
  }
});

test('el alumno puede cambiar de letra al escribir (una sola letra)', () => {
  const r = leerEscrito('2n+3');
  assert.ok(r.ok && r.valor.equals(lineal(2, 3, 'x')));
  assert.equal(leerEscrito('2x+3y').ok, false);
});

test('casos reservados: la clave es la tarea con sus datos y hay 15 de hoja y 8 huellas de examen', () => {
  assert.equal(CASOS_HOJA.size, 15);
  assert.equal(HUELLAS_EXAMEN.size, 8);
  for (const k of CASOS_HOJA) assert.equal(HUELLAS_EXAMEN.has(huella(k)), false, 'una huella de examen repite un caso de la hoja');
  assert.equal(reservado('mas-que:9'), true);
  assert.equal(reservado('mas-que:10'), false);
  assert.equal(reservado(null), false);
  // una huella de examen se reconoce por la clave sin que esta esté escrita en el repositorio
  const k = 'prueba-huella:1';
  HUELLAS_EXAMEN.add(huella(k));
  assert.equal(reservado(k), true);
  HUELLAS_EXAMEN.delete(huella(k));
  assert.equal(reservado(k), false);
});

test('ningún ítem de los cuatro ejercicios (3000 cada uno) es un caso reservado', () => {
  for (const [g, semilla] of [[generarElige, 31], [generarEscribe, 32], [generarFrase, 33], [generarSituacion, 34]]) {
    for (const it of items(g, semilla)) assert.equal(reservado(it.reserva), false, `${g.name}: ${it.reserva}`);
  }
});

test('la reserva es la misma en los dos sentidos y no toca el vocabulario sin número propio', () => {
  const claves = new Set();
  for (const [g, semilla] of [[generarElige, 41], [generarEscribe, 42], [generarFrase, 43]]) {
    for (const it of items(g, semilla)) claves.add(it.reserva);
  }
  for (const k of ['mas-que:3', 'menos-que:3', 'doble-mas:3', 'mitad-menos:3', 'doble-menos:3', 'triple-mas:3']) assert.ok(claves.has(k), k);
  // las construcciones sin número propio no llevan clave
  for (const it of items(generarElige, 44)) {
    if (['doble', 'triple', 'mitad', 'tercio', 'siguiente', 'anterior'].includes(it.plantilla)) assert.equal(it.reserva, null, it.plantilla);
  }
  for (const it of items(generarEscribe, 45)) if (it.plantilla.startsWith('pareja-')) assert.equal(it.reserva, null);
});

test('las plantillas de los ejercicios 1 y 2 siguen saliendo todas', () => {
  for (const [g, semilla] of [[generarElige, 51], [generarEscribe, 52]]) {
    const vistas = new Set(items(g, semilla).map(i => i.plantilla));
    for (const f of FRASES_S1) assert.ok(vistas.has(f.id), `${g.name}: falta ${f.id}`);
  }
});

test('en español, las frases de dos operaciones llevan coma (una sola lectura)', () => {
  const textos = [];
  for (const it of items(generarElige, 61)) textos.push(it.frase.es, it.solucion.es);
  for (const it of items(generarEscribe, 62)) textos.push(it.frase.es, it.solucion.es);
  for (const it of items(generarFrase, 63)) for (const o of it.opciones) textos.push(o.frases.es, o.por_que?.es ?? '');
  assert.ok(textos.length > 9000);
  for (const t of textos) assert.ok(!/un número (más|menos) /.test(t), t);
  assert.equal(esDe(FRASES_S1.find(f => f.id === 'doble-mas'), 7), 'el doble de un número, más siete');
  assert.equal(esDe(FRASES_S1.find(f => f.id === 'mitad-menos'), 4), 'la mitad de un número, menos cuatro');
  assert.equal(esDe(FRASES_S1.find(f => f.id === 'menos-que'), 4), 'cuatro menos que un número');
});

test('realismo: la entrada de la feria, de 3,00 € en adelante', () => {
  assert.ok(COTAS.feria.f[0] >= 3);
  for (const it of items(generarSituacion, 71)) {
    if (!it.clave.startsWith('tarifa|feria|') && !it.clave.startsWith('valor|feria|')) continue;
    assert.ok(+it.clave.split('|')[2] >= 3, it.clave);
  }
});

test('situaciones: la solución de las tarifas lleva € y dos decimales, y no hay «yuxtaponer»', () => {
  for (const it of items(generarSituacion, 72)) {
    if (it.tipo === 'expresion') {
      assert.match(it.solucion.es, /La parte fija es \d+,\d\d € y la que depende de \w es \d+,\d\d € por/, claveItem(it));
      assert.match(it.solucion.en, /The fixed part is €\d+\.\d\d and the part that depends on \w is €\d+\.\d\d times/, claveItem(it));
    }
    for (const o of it.opciones) assert.notEqual(o.error, 'yuxtaponer-al-sustituir');
  }
});

test('frases: sin ambigüedad en lo que lleva dos operaciones', () => {
  assert.equal(fraseDe({ k: '2', n: 3, op: '+' }, 'es'), 'el doble de un número, más tres');
  assert.equal(fraseDe({ k: '2', n: 3, op: '+' }, 'en'), 'twice a number, plus three');
  assert.equal(fraseDe({ k: '1', n: 5, op: 'n-' }, 'es'), 'cinco menos un número');
});

test('situaciones: el dinero siempre con dos decimales y sin «veces más»', () => {
  const its = items(generarSituacion, 21);
  const euros = /(\d+)[,.](\d+) ?€|€(\d+)\.(\d+)/;
  let vistos = 0;
  for (const it of its) {
    const textos = [it.enunciado, it.pregunta, it.solucion].filter(Boolean);
    for (const t of textos) assert.ok(!/veces más/.test(t.es), claveItem(it));
    if (it.tipo === 'cantidad') continue;
    if (it.tipo === 'valor') {
      for (const o of it.opciones) {
        assert.match(o.frases.es, /^\d+,\d\d €$/);
        assert.match(o.frases.en, /^€\d+\.\d\d$/);
        if (!o.correcta) { assert.match(o.por_que.es, /\d+,\d\d/); assert.match(o.por_que.en, /\d+\.\d\d/); }
      }
      assert.match(it.solucion.es, /\d+,\d\d \+ \d+,\d\d · \d+ = \d+,\d\d \+ \d+,\d\d = \d+,\d\d/);
    }
    const intro = it.enunciado;
    assert.match(intro.es, /\d+,\d\d €/, claveItem(it));
    assert.match(intro.en, /€\d+\.\d\d/, claveItem(it));
    assert.ok(euros.test(intro.es + intro.en));
    vistos++;
  }
  assert.ok(vistos > 1000);
});

test('variedad: en ningún ejercicio una misma tarea con sus datos pasa del 10 % de 20000 ítems', () => {
  const M = 20000;
  for (const [g, semilla] of [[generarElige, 1561], [generarEscribe, 1562], [generarFrase, 1563], [generarSituacion, 1564]]) {
    const rng = crearRng(semilla);
    const cuentas = new Map();
    for (let i = 0; i < M; i++) { const it = g(rng); const k = claveItem(it); cuentas.set(k, (cuentas.get(k) ?? 0) + 1); }
    for (const [k, c] of cuentas) assert.ok(c / M <= 0.10, `${g.name}: ${k} sale en el ${(100 * c / M).toFixed(1)} %`);
    if (g === generarElige) {
      const por = new Map();
      for (const [k, c] of cuentas) { const pl = k.split('|')[0]; por.set(pl, (por.get(pl) ?? 0) + c); }
      for (const f of FRASES_S1.filter(f => !['mas-que', 'menos-que', 'doble-mas', 'mitad-menos'].includes(f.id))) {
        const p = (por.get(f.id) ?? 0) / M;
        assert.ok(p > 0.07 && p < 0.10, `${f.id} sin número sale en el ${(100 * p).toFixed(1)} %`);
      }
    }
  }
});

test('la solución de una situación no repite la expresión («E: E»)', () => {
  for (const it of items(generarSituacion, 73)) {
    for (const idioma of ['es', 'en']) {
      const partes = sinTags(it.solucion[idioma]).replace(/\.$/, '').split(': ');
      for (let i = 1; i < partes.length; i++) assert.notEqual(partes[i], partes[i - 1], `${it.clave}: ${it.solucion[idioma]}`);
    }
  }
});

// Revisión de la app (tarea 284, 23-12).
test('la letra de una situación no se confunde con una palabra («te subes a a atracciones», «go on a rides»)', () => {
  for (const cot of Object.values(COTAS)) assert.notEqual(cot.letra, 'a');
  for (const it of items(generarSituacion, 284)) {
    if (!it.pregunta) continue;
    assert.doesNotMatch(it.pregunta.es, /\ba a\b/, it.pregunta.es);
    assert.doesNotMatch(it.pregunta.en, /\bon a\b/, it.pregunta.en);
  }
});

test('la solución de una situación empieza por mayúscula (sale sola en el feedback de un acierto)', () => {
  for (const it of items(generarSituacion, 285)) {
    for (const idioma of ['es', 'en']) {
      const t = sinTags(it.solucion[idioma]);
      assert.ok(!/^[a-záéíóúñ]{2,}/.test(t), `${it.clave}: ${t}`);
    }
  }
});

test('el feedback de un error habla al alumno, con los números del ítem y sin comillas españolas en inglés', () => {
  assert.equal(explicaError('otra-expresion', 'es'), 'Has escrito otra expresión');
  assert.equal(explicaError('otra-expresion', 'en'), 'You wrote a different expression');
  assert.equal(explicaError('menos-que-al-reves', 'es'), 'Has restado al revés');
  for (const g of [generarElige, generarFrase, generarSituacion]) {
    for (const it of items(g, 286)) {
      for (const o of it.opciones) {
        if (o.correcta) continue;
        assert.doesNotMatch(o.por_que.en, /[«»]/, o.por_que.en);
        assert.doesNotMatch(o.por_que.es, /tres menos que un número» es x − 3/, o.por_que.es);
      }
    }
  }
});
