// «No lo sé» de «Unidades de superficie» (PU2 tarea 260): la explicación de cada ítem acaba en la solución que el ejercicio da por buena, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { cantidad, aTexto } from '../practicas/_comun/proporcion.js';
import { generarRazon, generarCambioUnidad, generarHectarea, generarComparar, respuestaRazon, respuestaCambio, respuestaHectarea, respuestaComparar } from '../practicas/unidades-superficie/logica.js';
import { explicaRazon, explicaCambio, explicaHectarea, explicaComparar, NO_SE_HACERLO, signoHtml, TX } from '../practicas/unidades-superficie/textos.js';

const N = 1000;
const IDIOMAS = ['es', 'en'];
const texto = h => h.replace(/<[^>]+>/g, '').replace(/[\u202f\u00a0\u2009]/g, ' ');
const lote = (generar, semilla) => { const rng = crearRng(semilla); return Array.from({ length: N }, () => generar(rng)); };
const RESP = { es: 'La respuesta es', en: 'The answer is' };
const bueno = (it, i) => aTexto(cantidad(it.res, it.a), i).replace(/[  ]/g, ' ');

const CASOS = [
  [1, generarRazon, explicaRazon, (it, i) => aTexto(cantidad(respuestaRazon(it), null), i), 81],
  [2, generarCambioUnidad, explicaCambio, bueno, 82],
  [3, generarHectarea, explicaHectarea, bueno, 83],
  [4, generarComparar, explicaComparar, it => signoHtml(respuestaComparar(it)), 84],
];
for (const [n, gen, exp, solucion, sem] of CASOS) {
  test(`ej. ${n}: pasos con cuenta y la solución al final, en es y en`, () => {
    for (const it of lote(gen, sem)) for (const i of IDIOMAS) {
      const h = exp(it, { idioma: i }), x = h.replace(/[  ]/g, ' ');
      assert.ok(h.includes('<ol class="pasos-ayuda">'), x);
      assert.ok(h.includes('<span class="cuenta">'), x);
      const final = `${RESP[i]} ${solucion(it, i).replace(/[  ]/g, ' ')}`;
      assert.ok(x.includes(final), `${final} ∉ ${texto(h)}`);
      assert.ok(!/undefined|NaN|null|×|\[object|km²|mm²|hm²|dam²/.test(texto(h)), texto(h));
    }
  });
}

test('respuestaCambio y respuestaHectarea son la solución del ítem', () => {
  for (const it of lote(generarCambioUnidad, 85).slice(0, 200)) assert.ok(respuestaCambio(it));
  for (const it of lote(generarHectarea, 86).slice(0, 200)) assert.ok(respuestaHectarea(it));
});

test('el texto del botón de los ejercicios de calcular y solo ellos lo llevan', () => {
  assert.deepEqual(NO_SE_HACERLO, { es: 'No sé hacerlo', en: 'I don’t know how' });
  assert.ok(TX.ej1 && TX.ej4);
});

test('ej. 1: con figura, la explicación habla de la figura; sin figura, de las dos medidas', () => {
  for (const it of lote(generarRazon, 87)) {
    const x = texto(explicaRazon(it, { idioma: 'es' }));
    assert.ok(it.figura ? x.includes('En la figura') : x.includes('largo y ancho'), x);
  }
});

test('ej. 2: un paso por salto', () => {
  for (const it of lote(generarCambioUnidad, 88)) {
    const saltos = (it.de === 'm²' && it.a === 'cm²') || (it.de === 'cm²' && it.a === 'm²') ? 2 : 1;
    const pasos = (explicaCambio(it, { idioma: 'es' }).match(/<li/g) ?? []).length;
    assert.equal(pasos, saltos + 2, `${saltos} saltos`);
  }
});

test('ej. 3: la explicación recuerda 1 ha = 10 000 m² con su cuadrado de 100 m de lado', () => {
  for (const it of lote(generarHectarea, 89).slice(0, 300)) {
    const x = texto(explicaHectarea(it, { idioma: 'es' }));
    assert.ok(x.includes('100 m de lado') && x.includes('10 000 m²'), x);
  }
});

test('ej. 4: la explicación pasa a la unidad menor y compara', () => {
  for (const it of lote(generarComparar, 90)) {
    const x = texto(explicaComparar(it, { idioma: 'es' }));
    assert.ok(x.includes('Pasa las dos a la misma unidad') && x.includes('Compara:'), x);
    assert.ok(x.includes(signoHtml(it.relacion)), x);
  }
});
