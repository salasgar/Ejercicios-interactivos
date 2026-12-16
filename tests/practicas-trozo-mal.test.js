// «Caza el error»: en el feedback sale en rojo solo lo que está mal de la línea mala (JL, 16-12-2026), en el
// procedimiento y en la explicación. U1 y U3 lo sacan comparando con la cuenta bien hecha (`trozosMalos`); la U2,
// que son frases, con el trozo `malo` de cada plantilla.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { trozosMalos } from '../practicas/_comun/procedimiento.js';
import * as U1 from '../practicas/errores1/logica.js';
import * as T1 from '../practicas/errores1/textos.js';
import * as U2 from '../practicas/errores/logica.js';
import * as T2 from '../practicas/errores/textos.js';

const tt = idioma => obj => obj[idioma];
const sinMarcas = h => h.replace(/<span class="trozo-mal">|<\/span>/g, '');
const N = 3000;

test('trozosMalos: pieza a pieza; entera si no casa ninguna o si están mal todos los números', () => {
  assert.deepEqual(trozosMalos('11 + 7', '−11 + 7'), [['11', true], ['+ 7', false]]);
  assert.deepEqual(trozosMalos('4 · 16', ['4 · 8 · 8', '4 · 64', '256']), [['4 ·', false], ['16', true]]);
  assert.deepEqual(trozosMalos('8 · 6 − 7', ['6 + 12 − 7', '18 − 7', '11']), [['8 · 6', true], ['− 7', false]]);
  assert.deepEqual(trozosMalos('13 − 6', ['13 − 8 − 2', '5 − 2', '3']), [['13 − 6', true]]);
  assert.deepEqual(trozosMalos('(2 · 5)^2', ['2 · 25', '50']), [['(2 · 5)^2', true]]);
  assert.deepEqual(trozosMalos('Escribo: 6 + 4 · 8', []), [['Escribo: 6 + 4 · 8', true]]);
});

test('U1: la línea mala, sin las marcas, es la de siempre, y siempre lleva algo en rojo', () => {
  const rng = crearRng(31);
  let vistos = 0;
  for (let i = 0; i < N; i++) {
    const item = U1.generarHay(rng);
    if (!item.error) continue;
    vistos++;
    for (const idioma of ['es', 'en']) {
      const h = T1.lineaMalaHtml(item, tt(idioma));
      assert.equal(sinMarcas(h), T1.html(item.lineas[item.error.linea][idioma]), `${item.plantilla} ${idioma}`);
      assert.match(h, /<span class="trozo-mal">/, item.plantilla);
    }
  }
  assert.ok(vistos > N / 4);
});

test('U2: el trozo `malo` de cada plantilla sale en su línea mala, en los dos idiomas y con todos los números', () => {
  const conMalo = T2.PLANTILLAS.filter(p => p.malo);
  assert.ok(conMalo.length >= 10);
  for (const p of conMalo) {
    const rng = crearRng(7);
    for (let i = 0; i < 200; i++) {
      const params = p.numeros(rng);
      const linea = p.lineas(params)[p.error.linea];
      for (const idioma of ['es', 'en']) assert.ok(linea[idioma].includes(p.malo(params)[idioma]), `${p.id} ${idioma}: «${p.malo(params)[idioma]}» no está en «${linea[idioma]}»`);
    }
  }
});

test('U2: la línea mala, sin las marcas, es la de siempre, y siempre lleva algo en rojo', () => {
  const rng = crearRng(41);
  for (let i = 0; i < N; i++) {
    const item = U2.generarHay(rng);
    if (!item.error) continue;
    for (const idioma of ['es', 'en']) {
      const h = T2.lineaMalaHtml(item, tt(idioma));
      assert.equal(sinMarcas(h), T2.html(item.lineas[item.error.linea][idioma]), `${item.plantilla} ${idioma}`);
      assert.match(h, /<span class="trozo-mal">/, item.plantilla);
    }
  }
});
