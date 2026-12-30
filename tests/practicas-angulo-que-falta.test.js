// Práctica «El ángulo que falta» (PU2, tarea 259): 3000 ítems por ejercicio con semillas fijas, contra comprobaciones
// de suma escritas aquí, aparte de los generadores. Ningún caso reservado sale, la respuesta buena es la única que
// no lleva error y ningún texto lleva restos (NaN, undefined).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import {
  generarCruce, generarTriangulo, generarLlano, generarParalelas, claveCruce, claveTriangulo, claveLlano, claveParalelas,
  errorGrados, erroresDe, leerGrados, esReservado, sinReservados, comprobarSuma,
} from '../practicas/angulo-que-falta/logica.js';
import { enunciado, feedback, htmlFigura } from '../practicas/angulo-que-falta/textos.js';

const N = 3000;
const GENS = { cruce: generarCruce, triangulo: generarTriangulo, llano: generarLlano, paralelas: generarParalelas };
const CLAVES = { cruce: claveCruce, triangulo: claveTriangulo, llano: claveLlano, paralelas: claveParalelas };
const lote = (tipo, semilla) => { const rng = crearRng(semilla); const g = sinReservados(GENS[tipo]); return Array.from({ length: N }, () => g(rng)); };
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('leerGrados admite 55, 55°, 55 ° y 55º, y rechaza lo demás', () => {
  for (const t of ['55', '55°', '55 °', '55º', ' 55 ']) assert.equal(leerGrados(t), 55, t);
  for (const t of ['', 'a', '5,5', '-5', '1234', '55 grados']) assert.equal(leerGrados(t), null, t);
});

test('la respuesta de cada ítem sale de una suma o de una igualdad, y es válida', () => {
  for (const [tipo, semilla] of [['cruce', 11], ['triangulo', 12], ['llano', 13], ['paralelas', 14]]) {
    for (const it of lote(tipo, semilla)) {
      assert.ok(Number.isInteger(it.respuesta) && it.respuesta > 0 && it.respuesta < 180, `${tipo} ${it.respuesta}`);
      assert.ok(comprobarSuma(it), tipo);
      if (tipo === 'triangulo') assert.equal(it.dados.reduce((a, b) => a + b, 0) + it.respuesta, 180);
      if (tipo === 'llano') assert.equal(it.dados.reduce((a, b) => a + b, 0) + it.respuesta, 180);
      if (tipo === 'cruce') assert.equal(it.respuesta, it.rel === 'opuesto' ? it.dado : 180 - it.dado);
      if (tipo === 'paralelas') assert.equal(it.respuesta, it.rel === 'contiguo' ? 180 - it.dado : it.dado);
    }
  }
});

test('ningún caso reservado sale y hay variedad', () => {
  for (const [tipo, semilla] of [['cruce', 21], ['triangulo', 22], ['llano', 23], ['paralelas', 24]]) {
    const items = lote(tipo, semilla);
    assert.ok(items.every(it => !esReservado(it)), tipo);
    assert.ok(new Set(items.map(CLAVES[tipo])).size >= 25, `${tipo}: poca variedad`);
  }
});

test('la buena no lleva error; cada valor de error lleva uno con nombre; el resto es «otro-valor»', () => {
  for (const [tipo, semilla] of [['cruce', 31], ['triangulo', 32], ['llano', 33], ['paralelas', 34]]) {
    for (const it of lote(tipo, semilla).slice(0, 1000)) {
      assert.equal(errorGrados(it, it.respuesta), null);
      const errores = erroresDe(it);
      assert.ok(errores.length >= 1, `${tipo} sin error típico`);
      for (const e of errores) { assert.notEqual(e.valor, it.respuesta); assert.equal(errorGrados(it, e.valor), e.error); }
      const libre = [1, 2, 3, 7, 11].find(v => v !== it.respuesta && !errores.some(e => e.valor === v));
      assert.equal(errorGrados(it, libre), 'otro-valor');
    }
  }
});

test('enunciado, figura y feedback salen limpios en los dos idiomas', () => {
  for (const [tipo, semilla] of [['cruce', 41], ['triangulo', 42], ['llano', 43], ['paralelas', 44]]) {
    for (const it of lote(tipo, semilla).slice(0, 400)) {
      for (const idioma of ['es', 'en']) {
        const html = enunciado(it, { idioma });
        assert.match(html, /<svg/);
        assert.doesNotMatch(plano(html), /NaN|undefined|null|\[object/);
        assert.ok(htmlFigura(it, idioma).includes('<svg'));
        for (const e of [null, ...erroresDe(it).map(x => x.error), 'otro-valor']) {
          const t = plano(feedback(it, e, 7, idioma));
          assert.doesNotMatch(t, /NaN|undefined|null|\[object/);
          assert.ok(t.includes(`x = ${it.respuesta}°`), t);
        }
      }
    }
  }
});

test('restar de 90° o de 360° cuando x mide lo mismo que el dato: el feedback no habla de un llano (revisión de la app, 23-12)', () => {
  for (const [tipo, semilla] of [['cruce', 51], ['paralelas', 52]]) {
    for (const it of lote(tipo, semilla).slice(0, 600)) {
      if (it.rel === 'contiguo') continue;
      for (const e of erroresDe(it).filter(x => x.error === 'restar-de-90' || x.error === 'restar-de-360')) {
        for (const idioma of ['es', 'en']) {
          const t = plano(feedback(it, e.error, e.valor, idioma)).split(/ (El|The) /)[0];
          assert.doesNotMatch(t, /llano|recta|straight/, t);
          assert.match(t, new RegExp(`${it.dado}°`), t);
        }
      }
    }
  }
});

test('reserva (tarea 295, 30-12): con todo el papel de la U8 y nada de ella sale', async () => {
  const { HUELLAS_EXAMEN, CASOS_HOJA } = await import('../practicas/angulo-que-falta/reserva.js');
  const { huellaDe } = await import('../practicas/angulo-que-falta/logica.js');
  assert.equal(CASOS_HOJA.size, 16);
  assert.equal(HUELLAS_EXAMEN.size, 67);
  for (const [tipo, semilla] of [['cruce', 81], ['triangulo', 82], ['llano', 83], ['paralelas', 84]]) {
    for (const it of lote(tipo, semilla)) assert.ok(!HUELLAS_EXAMEN.has(huellaDe(it)) && !CASOS_HOJA.has(huellaDe(it)), tipo);
  }
});

test('«otro-valor» en inglés: «where x and the given angle are» (revisión de la app, 23-12)', () => {
  const it = lote('cruce', 53)[0];
  const t = plano(feedback(it, 'otro-valor', 2, 'en'));
  assert.match(t, /Look at where x and the given angle are\./, t);
});
